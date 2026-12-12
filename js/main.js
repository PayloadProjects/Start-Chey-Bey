// The page that stays open. It holds the jobs file, the resumes folder and the Gmail sign-in, and answers the app's
// pages (shown in the frame) through the service worker, the way app/web.py answers them on the Mac.
import { CLIENT_ID } from "../config.js";
import { Auth, Checker, Gmail } from "./gmail.js";
import { Pipeline, hasData, newDb, readDb, sameAccount } from "./pipeline.js";
import { Routes } from "./routes.js";
import { xlsx } from "./docx.js";
import * as st from "./store.js";
import { Folder } from "./folder.js";
import * as ts from "./techstack.js";

const $ = id => document.getElementById(id);
const DEMO = new URLSearchParams(location.search).has("demo");
const APP = new URL("./app", location.href.split(/[?#]/)[0]);
const VIEW = DEMO ? "demo-view" : "view";
const S = { app: null, saver: null, store: null, file: null, folder: null, routes: null, gmail: null, checker: null, busy: 0 };
const auth = new Auth(CLIENT_ID, () => { S.checker?.schedule(auth.ok ? 1 : undefined); strip(); });

// ---------- Questions ----------
let asking = Promise.resolve();
/** Asks with a button for each answer: [[answer, label], …], the first one suggested. Closing it gives `closed`, the safe answer. One question at a time. */
const choose = (title, text, answers, closed) => asking = asking.catch(() => {}).then(() => new Promise(done => {
  const box = $("ask");
  $("ask-title").textContent = title; $("ask-text").textContent = text;
  $("ask-buttons").replaceChildren(...answers.map(([value, label], i) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = label; b.className = i ? "" : "primary";
    b.onclick = () => { box.returnValue = value; box.close(value); };
    return b;
  }));
  box.returnValue = "";
  box.onclose = () => done(box.returnValue || closed);
  box.showModal();
}));

// ---------- The bar on top ----------
const says = { save: "", gmail: "", folder: "", progress: "", note: "" };  // most urgent first
let noteBad = false;
function strip() {
  if (!S.app) return;
  const left = Math.ceil((auth.until - Date.now()) / 60000);
  says.gmail = DEMO ? "" : !CLIENT_ID ? "Gmail isn't set up yet: add your Google client ID to config.js (see README)."
    : !auth.address ? `Gmail isn't connected${S.app.owner ? ` for ${S.app.owner}` : ""}, so new job emails aren't coming in.` : !auth.ok ? "Your Google sign-in ended. Reconnect to keep checking for jobs."
    : auth.endsSoon ? `Your Google sign-in ends in ${left} minute${left === 1 ? "" : "s"}.` : "";
  const kind = Object.keys(says).find(k => says[k]), go = $("strip-go");
  $("strip").hidden = !kind;
  if (!kind) return;
  $("strip").className = kind === "save" || (kind === "note" && noteBad) ? "bad" : "";
  $("strip-text").textContent = kind === "save" ? "Couldn't save your jobs file: " + says.save : says[kind];
  const act = { gmail: CLIENT_ID && [auth.address ? (auth.ok ? "Stay signed in" : "Reconnect Gmail") : "Sign in to Gmail", () => signIn()], folder: ["Allow the folder", allowFolder], save: ["Save a copy", JRdownload] }[kind];
  go.hidden = !act;
  if (act) { go.textContent = act[0]; go.onclick = act[1]; }
  $("strip-x").hidden = kind !== "note";
}
const note = (text, bad = false) => { says.note = text; noteBad = bad; strip(); };
$("strip-x").onclick = () => note("");

// ---------- Gmail: one account for each jobs file ----------
/** other: show Google's list of accounts, instead of asking for the one this file belongs to. */
async function signIn(other = false) {
  if (S.signingIn || S.leaving) return;
  S.signingIn = true;
  let again = false;
  try {
    const got = await auth.signIn(other ? "" : S.app.owner);
    const answer = await belongs(got.address);
    again = answer === "again";
    if (answer !== true) return;  // the other account's key is dropped here: nothing was read with it
    const s = S.app.settings;
    auth.use(got);
    if (!s.candidate_name) note("Connected. Add your name and phone in Settings, so your replies are signed.");
    else if (!S.folder) note("Connected. Pick your resumes folder on the Resumes page, so each job gets its best match.");
    else note("");
    reloadIf("settings");
  } catch (e) { if (e.name !== "AbortError") note(e.message, true); }
  finally { S.signingIn = false; if (again) signIn(true); }
}
/** True when the open jobs file is this account's, or had no owner and is now locked to it. If not, offers the ways on; the two never mix. */
async function belongs(address) {
  const owner = S.app.owner, has = hasData(S.app.db);
  if (sameAccount(owner, address)) return true;
  const known = (await st.files()).find(x => sameAccount(x.address, address));
  if (!owner && !has && !known) return lock(address);
  const theirs = known ? [["known", `Open ${address}'s jobs file`]] : [["new", `Start a new jobs file for ${address}`], ["open", `Open a jobs file ${address} already has`]];
  const answer = owner
    ? await choose(`This jobs file belongs to ${owner}`, `You signed in as ${address}. Each Gmail account has its own jobs file, so their jobs, replies and settings never mix.\n\nNothing was read from ${address}, and nothing in this file changed.`,
      [...theirs, ["back", `Sign in as ${owner} instead`], ["stay", auth.ok ? `Stay with ${owner}` : "Stay signed out"]], "stay")
    : has ? await choose("Whose jobs are in this file?", `It already has jobs or notes, but doesn't say which Gmail account they belong to. You signed in as ${address}.\n\nOnly say yes if they are all from ${address}. The file is then locked to that account, and this can't be changed later.`,
      [["stay", "I'm not sure, leave it as it is"], ["lock", `Yes, they are ${address}'s`], ...theirs], "stay")
    : await choose(`${address} already has a jobs file`, "The file open now is new and empty. Open the one with your jobs, or use this new one from now on.", [...theirs, ["lock", "Use this new file"], ["stay", "Stay signed out"]], "stay");
  if (answer === "lock") return lock(address);
  if (answer === "back") return "again";
  if (answer === "known") await leaveFor(known.file);
  else if (answer === "new") await startFor(address);
  else if (answer === "open") await openFor(address);
  else note(owner ? `${address} was not connected. This jobs file stays with ${owner}.` : `${address} was not connected, and this jobs file wasn't changed.`);
  return false;
}
function lock(address) {
  S.app.claim(address);
  keep({ address });
  return true;
}
/** What the list of jobs files remembers about the open one. */
const keep = values => DEMO ? null : st.keep(S.file, values).catch(e => console.error(e));

// Going to another jobs file always loads the page again, so a Gmail check, a save or a reply still running here can't reach the new file.
const replying = () => S.busy || frame.contentDocument?.querySelector("#undo.on");
async function leaveFor(file) {
  if (DEMO) return location.assign(location.pathname);
  const wait = () => note("A reply is still on its way to Gmail. Try again in a moment.", true);
  if (replying()) return wait();
  S.checker.stop();
  await S.saver.now().catch(() => {});
  if ((S.saver.dirty || S.saver.stopped) && await choose("Your last changes aren't saved", "The jobs file couldn't be written. If you leave now, those changes are lost.", [["leave", "Leave without saving"], ["stay", "Stay here"]], "stay") !== "leave") return S.checker.schedule();
  if (replying()) { S.checker.schedule(); return wait(); }
  S.leaving = S.saver.stopped = true;  // from here on nothing more is answered or saved by this page
  auth.drop();
  await st.remember("file", file);
  try { sessionStorage.removeItem(VIEW); } catch { /* private window */ }
  location.reload();
}
async function startFor(address) {
  await leaveFor((await newFile(address)).file);
}
async function openFor(address) {
  const r = await pickFile();
  if (!r) return;
  const owner = r.db.settings.gmail_address;
  if (owner && !sameAccount(owner, address)) return note(`That jobs file belongs to ${owner}, not to ${address}, so it wasn't opened.`, true);
  startSafe(r);
  if (typeof r.file === "string") await r.store.write(JSON.stringify(r.db));
  await st.keep(r.file, { address: owner, name: r.name, picked: true });
  await leaveFor(r.file);
}

// ---------- Resumes ----------
async function useFolder(source) {
  S.folder = new Folder(source);
  if (!Array.isArray(source)) await keep({ folder: source });  // each jobs file has its own resumes folder
  await scan();
}
async function scan() {
  const list = await S.folder.scan(S.app.db.resumes), moved = S.app.setResumes(list);
  says.folder = "";
  S.app.changed(); strip();
  return moved;
}
async function pickFolder() {
  if (!st.canUseFiles) return $("pick-folder").click();
  try { await useFolder(await showDirectoryPicker({ id: "resumes", mode: "read" })); reload(); }
  catch (e) { if (e.name !== "AbortError") note("Couldn't read that folder: " + e.message, true); }
}
$("pick-folder").onchange = async e => { const files = [...e.target.files]; e.target.value = ""; if (!files.length) return; if (S.app) { await useFolder(files); reload(); } else { S.pickedFolder = files; drawStart(); } };
async function allowFolder() {
  const h = (await st.find(S.file))?.folder;
  if (h && await st.allowed(h, "read", true)) { await useFolder(h); reload(); }
}

// ---------- What the app's pages need from this one (see Routes) ----------
const resume = id => S.app.resumes.find(r => r.id === id);
const host = {
  nonce: () => crypto.randomUUID(),
  seq: () => S.checker.seq,
  status: since => S.checker.status(since),
  checkGmail() {
    if (!auth.ok && !DEMO) throw new Error("Gmail isn't connected. Use the sign-in button at the top of the page.");
    S.checker.check(true);
    return "Checking Gmail now. New jobs show up here as they're found.";
  },
  async deliver(message, send) { S.busy++; try { await S.gmail.deliver(message, send); } finally { S.busy--; } },
  async saveNow() { await S.saver.now().catch(() => {}); },  // a failed save is shown on top and tried again
  settingsChanged() { S.checker.schedule(); strip(); },
  pageInfo: () => ({ folder: { name: S.folder?.name || "", ignored: S.folder?.ignored || [] }, resume_rows: S.folder ? S.folder.rows : [], account: auth.address, owner: S.app.owner, store_info: S.store.about }),
  renameResume(id, name) {
    name = (name || "").replace(/\s+/g, " ").trim();
    if (!name || !Object.hasOwn(S.app.db.resumes, id)) throw new Error("Type a name for the resume.");
    S.app.db.resumes[id].name = name;
    for (const r of [resume(id), S.folder.rows.find(r => r.id === id)]) if (r) r.name = name;
    S.app.scores.clear(); S.app.changed();
  },
  forgetResume(id) { delete S.app.db.resumes[id]; if (S.folder) S.folder.rows = S.folder.rows.filter(r => r.id !== id); S.app.changed(); },
  async resumeFile(id) {
    const r = resume(id);
    return r && { status: 200, headers: { "Content-Type": "application/octet-stream" }, body: new Blob([await r.bytes()]), name: id.split("/").pop() };
  },
  async resumeView(id) {
    const r = resume(id);
    let body;
    try { body = r && await r.page(r.name); } catch (e) { body = "Couldn't show this file. Use Download instead."; }
    return r && { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" }, body };
  },
  excel() {
    const a = S.app, date = s => (s || "").replace("T", " ").replace(/\+00:00$/, " UTC");
    const cols = ["Received", "Status", "Job Title", "End Client", "Location", "Work Mode", "Employment Type", "Duration", "Pay Rate", "Recruiter Name", "Recruiter Company", "Recruiter Email", "Recruiter Phone",
      "Tech Stack", "Resume Coverage %", "Not In Resume", "Replied At", "Gmail Link", "Message ID", "Resume Sent", "Source", "Shared By"];
    const status = d => d.source === "linkedin" ? "Replied on LinkedIn" : { pending_review: "Pending review", drafted: "Draft saved", sent: d.source === "chat" ? "Applied by email" : "Replied", rejected: "Not applying" }[d.status];
    const rows = a.byStatus("pending_review", "drafted", "sent", "rejected").map(d => {
      const j = d.job || {}, done = ["drafted", "sent"].includes(d.status), r = done && a.resumeFor(d);
      return [d.received, status(d), j.job_title, j.end_client, j.location, j.work_mode, j.employment_type, j.duration, j.pay_rate, j.recruiter_name, j.recruiter_company, d.reply_to || j.recruiter_email, j.recruiter_phone,
        ts.asText(d.tech_stack || {}, "; "), d.coverage || 0, (d.missing || []).join(", "), date(d.replied_at), d.gmail_link, d.message_id, r ? r.name : "", { chat: "Chat", linkedin: "LinkedIn" }[d.source] || "Email", d.shared_by];
    });
    const layout = a.layout();
    const subs = a.submissions().map((r, i) => layout.map(c => c.key === "sno" ? i + 1 : r[c.key] || ""));
    const body = xlsx([{ name: "Applications", columns: cols.map(label => ({ label, hidden: label === "Message ID" })), rows },
      { name: "Submissions", columns: layout.map(c => ({ label: c.label, hidden: c.hidden, width: c.width ? c.width / 7 : 18 })), rows: subs }]);
    return { status: 200, headers: { "Content-Type": body.type }, body, name: "applications.xlsx" };
  },
};

// ---------- Saving files for you ----------
function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function JRdownload() { download(new Blob([JSON.stringify(S.app.db, null, 1)], { type: "application/json" }), `job-replies-${S.app.owner ? S.app.owner.split("@")[0].replace(/[^\w.-]/g, "") + "-" : ""}${new Date().toISOString().slice(0, 10)}.json`); }

// ---------- The app's frame ----------
const frame = $("app"), shown = () => frame.contentWindow?.location;
const reload = () => { if (!frame.hidden) shown().reload(); };
const reloadIf = view => { if (!frame.hidden && new URLSearchParams(shown().search).get("view") === view) reload(); };
frame.addEventListener("load", () => {
  const doc = frame.contentDocument, at = shown();
  if (!at || !at.href.startsWith(APP.href)) return;
  document.title = doc.title;
  if (doc.querySelector("title")) new MutationObserver(() => { document.title = doc.title; }).observe(doc.querySelector("title"), { childList: true });
  const q = new URLSearchParams(at.search);
  for (const k of ["info", "error", "only"]) q.delete(k);
  try { sessionStorage.setItem(VIEW, "?" + q); } catch { /* private window */ }
  doc.addEventListener("click", async e => {  // a download link doesn't reach the service worker in every browser
    const a = e.target.closest?.("a[href]"), path = a && a.origin === location.origin && a.pathname.startsWith(APP.pathname + "/") ? a.pathname.slice(APP.pathname.length) : "";
    if (path !== "/export.xlsx" && !/^\/resumes\/.+\/file$/.test(path)) return;
    e.preventDefault();
    const r = await S.routes.handle({ method: "GET", path, query: new URLSearchParams() });
    if (r.name) download(r.body, r.name); else note("That resume isn't in your folder right now.", true);
  });
  doc.addEventListener("submit", e => {  // Check Gmail while signed out: sign in first (Google's window needs your click)
    if (DEMO || auth.ok || !new URL(e.target.action).pathname.endsWith("/process") || !CLIENT_ID) return;
    e.preventDefault(); signIn();
  });
});
navigator.serviceWorker?.addEventListener("message", async e => {
  const m = e.data, line = e.ports[0];
  if (m?.jr !== "request" || !line || !S.routes || S.leaving) return;  // a tab that doesn't hold the jobs file stays quiet
  line.postMessage("working");
  let r;
  try { r = await S.routes.handle({ ...m, query: new URLSearchParams(m.search) }); }
  catch (err) {
    console.error(err);
    r = m.fetch ? { status: 500, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: String(err.message || err) }) }
      : { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" }, body: "Something went wrong: " + (err.message || err) };
  }
  line.postMessage(r);
});
addEventListener("beforeunload", e => {
  if (!DEMO && ((!S.leaving && (S.saver?.dirty || S.saver?.running)) || replying())) { S.saver?.now().catch(() => {}); e.preventDefault(); }
});
document.addEventListener("visibilitychange", async () => {  // back from editing a resume in Word: read it again
  if (document.hidden) return S.saver?.now().catch(() => {});
  strip();
  if (S.folder && !DEMO && !says.folder) { try { if (await S.folder.changed()) { await scan(); note("Your resumes folder changed, so it was read again."); } } catch { /* shown when it's used */ } }
});

// ---------- Buttons on the app's Settings and Resumes pages ----------
window.JR = {
  signIn: () => signIn(), otherAccount: () => signIn(true), signOut() { auth.signOut(); S.checker.stop(); reloadIf("settings"); },
  pickResumes: pickFolder,
  async rescan() {
    try { if (Array.isArray(S.folder.source)) return $("pick-folder").click(); const n = await scan(); note(n ? `Folder read again. ${n} waiting job(s) now have a better match.` : "Folder read again."); reload(); }
    catch (e) { note("Couldn't read the folder: " + e.message, true); }
  },
  downloadDb: JRdownload,
  switchDb: () => leaveFor(),
  /** A job from the Chrome extension (extension/background.js), for the jobs file that is open. The extension calls this itself, so there
      is no message to listen for and another website has no way in. It can only add a job: never reply, or change a setting. */
  async fromChat({ text, by, waited }) {
    if (DEMO || S.elsewhere) return { type: "elsewhere" };
    if (!S.routes || S.leaving || S.saver.stopped) { $("start-job").hidden = false; return { type: "waiting" }; }
    const { ok, id, title, info, error } = JSON.parse((await S.routes.addFromChat({ text: String(text), shared_by: String(by || "") }, true)).body);
    if (!ok) { if (waited) note(error, true); return { type: "refused", info: error }; }
    const page = frame.contentWindow;
    if (page.jrShow) page.jrShow({ type: "added", id, title, info });
    else frame.src = `${APP.href}/?${new URLSearchParams({ info, view: "chat" })}#job-${id}`;  // the app's first page is still loading
    return { type: "added", info };
  },
};
/** Tells the extension, if it's installed, to hand over the jobs that wait for this page (extension/site.js). */
const askForJobs = () => dispatchEvent(new Event("jr-ready"));

// ---------- Start ----------
let ready = null;  // the jobs file picked on the start screen: {store, db, file, name}
async function begin() {
  const { store, db } = ready;
  S.store = store; S.file = ready.file;
  await keep({ address: db.settings.gmail_address, name: ready.name });
  S.saver = new st.Saver(store, db, {
    onError: e => { says.save = e; strip(); },
    onConflict: async () => {
      let there = "";
      try { there = readDb(await store.peek()).settings.gmail_address; } catch { /* empty or damaged: ask */ }
      if (there && !sameAccount(there, S.app.owner)) {  // never write over another account's jobs
        S.checker.stop(); auth.drop();
        says.save = `it now holds ${there}'s jobs, so nothing more is saved there. Use Save a copy to keep what is in this tab, then reload the page.`; strip();
        return false;
      }
      if (await choose("Your jobs file was changed outside this tab", "Maybe on another computer. Which version do you want to keep?",
        [["mine", "Keep this tab's version and replace the file"], ["load", "Load that version (the last change made here is lost)"]], "load") === "mine") return true;
      says.save = "another version was loaded. Reload the page."; strip();
      S.leaving = true; location.reload();
      return false;
    },
  });
  S.app = new Pipeline(db, S.saver.changed);
  S.gmail ||= new Gmail(auth, () => S.app.owner);
  S.checker = new Checker(S.app, S.gmail, { onProgress: t => { says.progress = t; strip(); }, onDone: (t, bad) => note(t, bad) });
  if (S.pickedFolder) await useFolder(S.pickedFolder);
  S.app.refresh();
  S.routes = new Routes(S.app, host, APP.pathname, location.origin);
  $("start").hidden = true; frame.hidden = false;
  let at = "";
  try { at = sessionStorage.getItem(VIEW) || ""; } catch { /* private window */ }
  frame.src = APP.href + "/" + (at || (S.folder ? "" : "?view=resumes"));
  if (ready.fresh) S.app.changed();
  if (ready.picked) S.saver.now().then(() => keep({ picked: false }), () => {});  // once test mode is saved as on
  strip(); setInterval(strip, 30000);
  askForJobs();
}
function fail(e) { if (e?.name === "AbortError") return; $("start-error").textContent = e.message || e; $("start-error").hidden = false; }
const act = fn => async arg => { $("start-error").hidden = true; try { await fn(arg); } catch (e) { fail(e); } };

/** A jobs file you pick by hand may come from somewhere else, so it always starts in test mode. Turn it off in Settings. */
function startSafe(r) { r.picked = true; if (!r.db.settings.test_mode) { r.db.settings.test_mode = true; r.fresh = true; } }
const store = file => typeof file === "string" ? new st.BrowserStore(file) : new st.FileStore(file);
const nameOf = file => typeof file === "string" ? "Inside this browser" : file.name;
async function openFile(file) {
  const from = store(file), text = await from.read(), known = await st.find(file);
  ready = { store: from, db: readDb(text || (typeof file === "string" ? JSON.stringify(newDb()) : "")), file, name: known?.name || nameOf(file) };
  if (known?.picked) startSafe(ready);  // picked by hand, and the page was loaded again before it was used
  await st.remember("file", file);
}
/** A new, empty jobs file: a real file where the browser can write one, otherwise its own place inside this browser. */
async function newFile(address = "") {
  const db = newDb(address), first = address ? address.split("@")[0].replace(/[^\w.-]/g, "") : "";
  const file = st.canUseFiles ? await st.pickNew(`job-replies${first && "-" + first}.json`) : st.newCopy(), to = store(file);
  if (S.store?.handle && typeof file !== "string" && await file.isSameEntry(S.store.handle)) {  // picking a file to save as empties it: put the open jobs back
    await S.store.write(JSON.stringify(S.app.db));
    throw new Error("That is the jobs file that is open now, so it was kept as it is. Use another name for the new one.");
  }
  await to.write(JSON.stringify(db));
  await st.keep(file, { address, name: nameOf(file) });
  return { store: to, db, file, name: nameOf(file), fresh: true };
}
/** A jobs file you pick by hand. Nothing is kept or changed yet. */
async function pickFile() {
  if (st.canUseFiles) { const file = await st.pickExisting(), from = store(file); return { store: from, db: readDb(await from.read()), file, name: file.name }; }
  const f = await new Promise(done => { const box = $("pick-db"); box.value = ""; box.onchange = () => done(box.files[0]); box.oncancel = () => done(null); box.click(); });
  if (!f) return null;
  const file = st.newCopy();  // its own place, so it can't replace another account's jobs
  return { store: store(file), db: readDb(await f.text()), file, name: f.name };
}
/** Opens a jobs file used before, with its resumes folder. Must come from a click: the browser may ask for your OK. */
async function openKnown(file) {
  const folder = (await st.find(file))?.folder;
  if (typeof file !== "string" && !await st.allowed(file, "readwrite", true)) throw new Error("The browser wasn't allowed to use your jobs file. Try again and choose Allow.");
  try { await openFile(file); }
  catch (e) {
    if (e.name !== "NotFoundError") throw e;
    await st.forget(file); await drawStart();
    throw new Error("That jobs file was moved or deleted. Open it again from its new place.");
  }
  if (folder && !S.pickedFolder) { if (await st.allowed(folder, "read", true).catch(() => false)) S.pickedFolder = folder; else says.folder = "Your resumes folder needs your OK again."; }
  await begin();
}
const start = {
  new: act(async () => { ready = await newFile(); await st.remember("file", ready.file); await drawStart(); }),
  open: act(async () => {
    const r = await pickFile();
    if (!r) return;
    startSafe(r);
    if (typeof r.file === "string") await r.store.write(JSON.stringify(r.db));
    ready = r;
    await st.keep(r.file, { address: r.db.settings.gmail_address, name: r.name, picked: true });
    await st.remember("file", r.file); await drawStart();
  }),
  folder: act(async () => {
    if (!st.canUseFiles) return $("pick-folder").click();
    S.pickedFolder = await showDirectoryPicker({ id: "resumes", mode: "read" }); await drawStart();
  }),
  go: act(begin),
  known: act(async i => openKnown(listed[i].file)),
  resume: act(async () => openKnown(await st.recall("file"))),  // coming back: one click lets the browser use the same file and folder
  other: act(async () => { await st.remember("file"); await drawStart(); }),
};

let listed = [];  // the jobs files shown on the start screen
async function drawStart() {
  if (S.app) return;
  listed = ready ? [] : await st.files();
  const has = ready && Object.values(ready.db.emails).filter(d => d.status !== "skipped").length, name = ready?.name, owner = ready?.db.settings.gmail_address;
  const folder = S.pickedFolder && (Array.isArray(S.pickedFolder) ? "picked" : S.pickedFolder.name);
  $("start-body").innerHTML = `
    <div class="step ${ready ? "done" : ""}"><span class="num">${ready ? "✓" : 1}</span><div><b>Your jobs file</b>
      <p id="file-says"></p>${listed.length ? '<div class="files" id="file-list"></div>' : ""}
      <div class="btns">${ready ? "" : '<button class="primary" data-do="new">Start a new jobs file</button>'}<button data-do="open">${ready ? "Open another one" : "Open my jobs file"}</button></div></div></div>
    <div class="step ${folder ? "done" : ""}"><span class="num">${folder ? "✓" : 2}</span><div><b>Your resumes folder</b>
      <p id="folder-says"></p>
      <div class="btns"><button data-do="folder">${folder ? "Pick another folder" : "Pick the folder"}</button></div></div></div>
    <div class="start-go"><button class="primary" data-do="go" ${ready ? "" : "disabled"}>${folder ? "Start" : "Start without resumes for now"}</button></div>`;
  $("file-list")?.replaceChildren(...listed.map((x, i) => {  // names and addresses are only ever shown as text
    const b = document.createElement("button"), more = document.createElement("span");
    b.dataset.do = "known"; b.dataset.at = i; b.textContent = x.address || "No Gmail account yet";
    more.className = "muted"; more.textContent = `${x.name || ""} · last opened ${(x.at || "").slice(0, 10)}`;
    b.append(more);
    return b;
  }));
  $("file-says").textContent = listed.length ? "Each Gmail account has its own jobs file, so their jobs never mix. Pick the account to work with, or start a new file for another one." : ready ? `${name}: ${has ? has + " jobs" : "ready, no jobs yet"}${owner ? `, for ${owner}` : ""}.` + (ready.picked ? ` Test mode is on: replies go only to ${ready.db.settings.test_recipient || "your own address"}.` : "")
    : st.canUseFiles ? "One file on your computer that holds your jobs, replies and notes. It saves itself." : "Chrome and Edge can save to a file by themselves. This browser keeps the jobs inside itself, and you save a copy from Settings.";
  $("folder-says").textContent = folder ? `Folder: ${folder}.` : "The folder with your Word resumes. They're read here and never uploaded; only the one you approve goes out, attached to your reply.";
}
$("start-body").addEventListener("click", e => { const b = e.target.closest("[data-do]"); if (b) start[b.dataset.do](b.dataset.at); });

async function init() {
  if (window.top !== window.self) throw new Error("Start-Chey-Bey can't be used inside another website's page. Open it in its own tab.");
  if (!navigator.serviceWorker || !window.isSecureContext) throw new Error("This browser window can't run Start-Chey-Bey. Use Chrome or Edge, in a normal window (not private), at an https address or localhost.");
  // One open tab at a time, the demo too: sw.js asks every open tab, so a second one would answer and change things for the first
  if (!await new Promise(ok => navigator.locks.request("job-replies", { ifAvailable: true }, lock => { ok(!!lock); return lock ? new Promise(() => {}) : null; }))) {
    S.elsewhere = true;
    throw new Error("Start-Chey-Bey is already open in another tab. Use that one, or close it and reload this page.");
  }
  askForJobs();  // none can be added yet, but the start screen then says that one waits
  await navigator.serviceWorker.register("sw.js", { scope: "./app/" });
  const reg = await navigator.serviceWorker.getRegistration("./app/"), worker = reg.active || reg.waiting || reg.installing;
  if (worker.state !== "activated") await new Promise(ok => worker.addEventListener("statechange", () => worker.state === "activated" && ok()));
  if (CLIENT_ID && !DEMO) auth.load().catch(e => note(e.message, true));  // ready before you click, or the browser blocks the window
  if (DEMO) {
    const demo = await import("./demo.js");
    S.gmail = demo.gmail; S.pickedFolder = demo.folder; ready = { store: new st.NoStore(), db: await demo.db() };
    auth.use({ token: "demo", until: Infinity, address: demo.ME });
    await begin();
    return S.checker.check();
  }
  const file = await st.recall("file"), before = await st.recall("folder");
  if (before) {  // from when there was one jobs file and one resumes folder
    if (file) await st.keep(file, { folder: before, name: nameOf(file) });
    await st.remember("folder");
  }
  if (typeof file === "string") { await openFile(file); return drawStart(); }
  const folder = file && (await st.find(file))?.folder;
  if (file && await st.allowed(file, "readwrite") && (!folder || await st.allowed(folder, "read"))) {
    await openFile(file);
    S.pickedFolder = folder;
    return begin();
  }
  if (!file) return drawStart();
  $("start-body").innerHTML = `<p>Welcome back. Your browser asks once before it lets a page use your files again.</p>
    <div class="start-go"><button data-do="other">Use another jobs file</button><button class="primary" data-do="resume">Continue</button></div>`;
}
init().catch(e => { $("start-body").innerHTML = ""; fail(e); if (!S.app && ready === null && e.name === "NotFoundError") { $("start-error").textContent = "Your jobs file was moved or deleted. Open it again from its new place."; st.recall("file").then(async f => { if (f) await st.forget(f); await st.remember("file"); await drawStart(); }); } });
