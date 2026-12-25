// The page that stays open. It holds the jobs, the resumes folder and the Gmail sign-in, and answers the app's
// pages (shown in the frame) through the service worker, the way app/web.py answers them on the Mac.
import { protect, unlockCopy, copyPassword } from "./copies.js";
import { CLIENT_ID } from "../config.js";
import { Auth, Checker, Gmail } from "./gmail.js";
import { Pipeline, checkDb, hasData, newDb, readDb, sameAccount } from "./pipeline.js";
import { Backup, ChangedOutside, NotAllowed, WrongFolder } from "./backup.js";
import { Routes } from "./routes.js";
import { xlsx } from "./docx.js";
import { hex } from "./py.js";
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
const says = { save: "", gmail: "", backup: "", folder: "", progress: "", note: "", remind: "" };  // most urgent first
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
  $("strip").className = ["save", "backup"].includes(kind) || (kind === "note" && noteBad) ? "bad" : "";
  $("strip-text").textContent = kind === "save" ? "Couldn't save your jobs: " + says.save : says[kind];
  const act = { gmail: CLIENT_ID && [auth.address ? (auth.ok ? "Stay signed in" : "Reconnect Gmail") : "Sign in to Gmail", () => signIn()], folder: ["Allow the folder", allowFolder], save: ["Save a copy", JRdownload],
    backup: S.blocked ? ["Allow the backup folder", allowBackup] : ["Pick a backup folder", pickBackup], remind: ["Pick a backup folder", pickBackup] }[kind];
  go.hidden = !act;
  if (act) { go.textContent = act[0]; go.onclick = act[1]; }
  $("strip-x").hidden = !["note", "remind"].includes(kind);
}
const note = (text, bad = false) => { says.note = text; noteBad = bad; strip(); };
$("strip-x").onclick = () => { if (!says.note) says.remind = ""; note(""); };  // the reminder comes back the next time the app is opened

// ---------- Gmail: each account has its own jobs ----------
/** other: show Google's list of accounts, instead of asking for the one these jobs belong to. */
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
/** True when the open jobs are this account's, or had no owner and is now locked to it. If not, offers the ways on; the two never mix. */
async function belongs(address) {
  const owner = S.app.owner, has = hasData(S.app.db);
  if (sameAccount(owner, address)) return true;
  const known = (await st.files()).find(x => sameAccount(x.address, address));
  if (!owner && !has && !known) return lock(address);
  const theirs = known ? [["known", `Open ${address}'s jobs`]] : [["new", `Start new jobs for ${address}`], ...(st.canUseFiles ? [["folder", `Open ${address}'s backup folder`]] : []), ["open", `Open a jobs file ${address} saved`]];
  const answer = owner
    ? await choose(`These jobs belong to ${owner}`, `You signed in as ${address}. Each Gmail account has its own jobs, so their jobs, replies and settings never mix.\n\nNothing was read from ${address}, and nothing here changed.`,
      [...theirs, ["back", `Sign in as ${owner} instead`], ["stay", auth.ok ? `Stay with ${owner}` : "Stay signed out"]], "stay")
    : has ? await choose("Whose jobs are these?", `There are jobs or notes here already, but they don't say which Gmail account they belong to. You signed in as ${address}.\n\nOnly say yes if they are all from ${address}. They are then locked to that account, and this can't be changed later.`,
      [["stay", "I'm not sure, leave it as it is"], ["lock", `Yes, they are ${address}'s`], ...theirs], "stay")
    : await choose(`${address} already has jobs here`, "What is open now is new and empty. Open the jobs you have, or use this new start from now on.", [...theirs, ["lock", "Use this new one"], ["stay", "Stay signed out"]], "stay");
  if (answer === "lock") return lock(address);
  if (answer === "back") return "again";
  if (answer === "known") await leaveFor(known.file);
  else if (answer === "new") await startFor(address);
  else if (answer === "open" || answer === "folder") await openFor(address, answer === "folder");
  else note(owner ? `${address} was not connected. These jobs stay with ${owner}.` : `${address} was not connected, and nothing here changed.`);
  return false;
}
function lock(address) {
  S.app.claim(address);
  keep({ address });
  return true;
}
/** What the list of accounts remembers about the open one. */
const keep = values => DEMO ? null : st.keep(S.file, values).catch(e => console.error(e));

// Going to another account's jobs always loads the page again, so a Gmail check, a save or a reply still running here can't reach the new ones.
const replying = () => S.busy || frame.contentDocument?.querySelector("#undo.on");
async function leaveFor(file, lock = false) {
  if (DEMO) {
    if (lock) localStorage.removeItem("lock");
    return location.assign(location.pathname);
  }
  const wait = () => note("A reply is still on its way to Gmail. Try again in a moment.", true);
  if (replying()) return wait();
  S.checker.stop();
  await S.saver.now().catch(() => {});
  if ((S.saver.dirty || S.saver.stopped) && await choose("Your last changes aren't saved", "The browser couldn't save them. If you leave now, those changes are lost.", [["leave", "Leave without saving"], ["stay", "Stay here"]], "stay") !== "leave") return S.checker.schedule();
  await S.saver.backup();
  if (replying()) { S.checker.schedule(); return wait(); }
  if (lock) {
    try { localStorage.removeItem("lock"); }
    catch { S.checker.schedule(); return note("Browser storage is unavailable. Close the tab to end this session.", true); }
  }
  S.leaving = S.saver.stopped = true;  // from here on nothing more is answered or saved by this page
  auth.drop();
  if (!lock) await st.remember("file", file);
  try { sessionStorage.removeItem(VIEW); } catch { /* private window */ }
  location.reload();
}
async function startFor(address) {
  await leaveFor((await newFile(address)).file);
}
async function openFor(address, folder) {
  const r = await (folder ? pickFolderBackup() : pickFile());
  if (!r) return;
  const owner = r.db ? r.db.settings.gmail_address : r.known.address;
  if (owner && !sameAccount(owner, address)) return note(`Those jobs belong to ${owner}, not to ${address}, so they weren't opened.`, true);
  await leaveFor((await bringIn(r)).file);
}

// ---------- The backup folder (see backup.js) ----------
/** What to say after each backup, and what to do when it couldn't be made. The jobs themselves are safe in the browser either way. */
async function backedUp(e) {
  S.blocked = e instanceof NotAllowed;
  if (e instanceof ChangedOutside) {
    const answer = await choose("Your backup folder was changed outside this browser", `Maybe by another computer, or an older copy was put back. It was saved ${String(e.index.saved || "").slice(0, 16).replace("T", " at ")} (UTC). Which jobs do you want to keep?`,
      [["mine", "Keep this browser's jobs and replace the backup"], ["load", "Load the jobs from the backup folder (the jobs in this browser are replaced)"], ["wait", "Decide later, and leave both as they are"]], "wait");
    if (answer === "mine") { S.saver.folder.replace = true; S.saver.backup(); return; }
    if (answer === "load") { try { return await loadBackup(); } catch (err) { e = err; } }
    else e = new Error("the folder was changed outside this browser, so it's left alone until you reload the page.");
    S.saver.folder = null;
  }
  if (e instanceof WrongFolder) S.saver.folder = null;  // never written to again
  says.backup = !e ? "" : S.blocked ? e.message : e instanceof WrongFolder ? e.message : `Your jobs are saved in this browser, but the backup folder isn't up to date: ${e.name === "NotFoundError" ? "it was moved or deleted." : e.message || e}`;
  strip();
}
/** Takes over what the backup folder holds, after you said so. */
async function loadBackup() {
  const { db, state, bad } = await S.saver.folder.read(), mine = S.app.settings;
  if (bad.length) throw new Error(`${bad.join(", ")} in the backup folder is missing or damaged, so this browser's jobs were kept.`);
  if (!sameAccount(db.settings.gmail_address, mine.gmail_address) && (db.settings.gmail_address || mine.gmail_address)) throw new WrongFolder(`That backup folder holds ${db.settings.gmail_address || "nobody"}'s jobs, so it wasn't loaded.`);
  if (S.busy) throw new Error("a reply is still on its way to Gmail. Reload the page in a moment.");
  // a folder can be changed by anyone who can reach it, so it can't turn off what keeps replies from going out
  if (mine.test_mode) Object.assign(db.settings, { test_mode: true, test_recipient: mine.test_recipient });
  if (!mine.send_enabled) db.settings.send_enabled = false;
  S.checker.stop();
  // An externally changed folder must not silently add recipients.
  db.settings.default_cc = mine.default_cc;
  db.settings.chat_contacts = mine.chat_contacts;
  S.leaving = S.saver.stopped = true;
  while (S.saver.running) await S.saver.running.catch(() => {});
  await S.store.fill(db, state);
  location.reload();
}
/** An empty folder you pick, for a new backup. Must come from a click. own: the backup there may be this one. */
async function emptyFolder(own) {
  const dir = await showDirectoryPicker({ id: "backup", mode: "readwrite" }), folder = new Backup(dir), names = await folder.names();
  if (!names.length) return dir;
  const index = names.includes("index.json") ? await folder.index().catch(() => null) : null;
  if (index && own?.mine(index)) return dir;  // the same folder, moved
  throw new Error(index ? `That folder already holds ${index.account || "another"}${index.account ? "'s" : ""} backup, so it was kept as it is. Make a new, empty folder and pick that.` : "That folder has other files in it. Make a new, empty folder for the backup, so nothing gets mixed up.");
}
async function pickBackup() {
  if (DEMO) return;
  try {
    const { state, next } = await S.store.marks(), own = new Backup(null, S.store, state, next), dir = await emptyFolder(own);
    while (S.saver.copying) await S.saver.copying;
    S.saver.folder = new Backup(dir, S.store, own.state, own.next);
    await keep({ backup: dir });
    says.remind = says.backup = "";
    if (await S.saver.backup()) note(`Backup made in ${dir.name}. It's kept up to date every few minutes while the app is open.`);
    reloadIf("settings");
  } catch (e) { if (e.name !== "AbortError") note(e.message, true); }
}
async function allowBackup() { if (await st.allowed(S.saver.folder.dir, "readwrite", true)) { says.backup = ""; S.saver.backup(); } }

// ---------- Resumes ----------
async function useFolder(source) {
  S.folder = new Folder(source);
  if (!Array.isArray(source)) await keep({ folder: source });  // each account has its own resumes folder
  await scan();
}
async function scan(force = false) {
  const list = await S.folder.scan(S.app.db.resumes, force), moved = S.app.setResumes(list);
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
  pageInfo: () => ({ folder: { name: S.folder?.name || "", ignored: S.folder?.ignored || [] }, resume_rows: S.folder ? S.folder.rows : [], account: auth.address, owner: S.app.owner, store_info: S.store.about + (S.saver.folder ? ` A copy goes to your backup folder "${S.saver.folder.dir.name}" every few minutes and when you leave the tab.` : ""), can_backup: st.canUseFiles && !DEMO, has_backup: !!S.saver.folder }),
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
    try { body = r && await r.page(r.name); } catch (e) { body = "Couldn't show this file. Check the resumes folder again."; }
    return r && { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" }, body };
  },
  excel() {
    const a = S.app, date = s => (s || "").replace("T", " ").replace(/\+00:00$/, " UTC");
    const cols = ["Received", "Status", "Job Title", "End Client", "Location", "Work Mode", "Employment Type", "Duration", "Pay Rate", "Recruiter Name", "Recruiter Company", "Recruiter Email", "Recruiter Phone",
      "Tech Stack", "Resume Coverage %", "Not In Resume", "Replied At", "Gmail Link", "Message ID", "Resume Sent", "Source", "Shared By", "Cc"];
    const status = d => d.source === "linkedin" ? "Replied on LinkedIn" : { pending_review: "Pending review", drafted: "Draft saved", sent: d.source === "chat" ? "Applied by email" : "Replied", rejected: "Not applying" }[d.status];
    const rows = a.byStatus("pending_review", "drafted", "sent", "rejected").map(d => {
      const j = d.job || {}, done = ["drafted", "sent"].includes(d.status), r = done && a.resumeFor(d);
      return [d.received, status(d), j.job_title, j.end_client, j.location, j.work_mode, j.employment_type, j.duration, j.pay_rate, j.recruiter_name, j.recruiter_company, d.reply_to || j.recruiter_email, j.recruiter_phone,
        ts.asText(d.tech_stack || {}, "; "), d.coverage || 0, (d.missing || []).join(", "), date(d.replied_at), d.gmail_link, d.message_id, r ? r.name : "", { chat: "Chat", linkedin: "LinkedIn" }[d.source] || "Email", d.shared_by, d.reply_cc || ""];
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
async function JRdownload(encrypted = false) {
  const password = encrypted === true ? await copyPassword(true) : null;
  if (encrypted === true && !password) return;
  let db = S.app.db;
  if (!DEMO) { try { await S.saver.now(); db = await S.store.all(); } catch (e) { return note("Couldn't read everything for the copy: " + e.message, true); } }
  const text = JSON.stringify(db);
  const content = password ? await protect(text, password) : text;
  download(new Blob([content], { type: "application/json" }), `job-replies-${password ? "encrypted-" : S.app.owner ? S.app.owner.split("@")[0].replace(/[^\w.-]/g, "") + "-" : ""}${new Date().toISOString().slice(0, 10)}.json`);
}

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
    try {
      const r = await S.routes.handle({ method: "GET", path, query: new URLSearchParams() });
      if (r.name) download(r.body, r.name); else note("That resume isn't in your folder right now.", true);
    } catch (error) { note("Download failed. " + error.message, true); }
  });
  doc.addEventListener("submit", e => {  // Check Gmail while signed out: sign in first (Google's window needs your click)
    if (DEMO || auth.ok || !new URL(e.target.action).pathname.endsWith("/process") || !CLIENT_ID) return;
    e.preventDefault(); signIn();
  });
});
navigator.serviceWorker?.addEventListener("message", async e => {
  const m = e.data, line = e.ports[0];
  if (m?.jr !== "request" || !line || !S.routes || S.leaving) return;  // a tab that doesn't hold the jobs stays quiet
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
  if (document.hidden) return S.saver?.now().then(() => S.saver.todo.size && S.saver.backup(), () => {});
  strip();
  if (S.folder && !DEMO && !says.folder) { try { if (await S.folder.changed()) { await scan(); note("Your resumes folder changed, so it was read again."); } } catch { /* shown when it's used */ } }
});

// ---------- Buttons on the app's Settings and Resumes pages ----------
window.JR = {
  places: {},  // where you were on each page (see "Each page remembers" in templates/queue.html). Gone when this page loads again, so accounts never share it
  signIn: () => signIn(), otherAccount: () => signIn(true), signOut() { auth.signOut(); S.checker.stop(); reloadIf("settings"); },
  pickResumes: pickFolder,
  async rescan() {
    try { if (Array.isArray(S.folder.source)) return $("pick-folder").click(); const n = await scan(true); note(n ? `Folder read again. ${n} waiting job(s) now have a better match.` : "Folder read again."); reload(); }
    catch (e) { note("Couldn't read the folder: " + e.message, true); }
  },
  downloadDb: () => JRdownload(), pickBackup,
  downloadProtected: () => JRdownload(true).catch(e => note("Could not encrypt this copy: " + e.message, true)),
  switchDb: () => leaveFor(),
  lockNow: () => leaveFor(S.file, true),
  /** A job from the Chrome extension (extension/background.js), for the jobs that are open. The extension calls this itself, so there
      is no message to listen for and another website has no way in. It can only add a job: never reply, or change a setting. */
  async fromChat({ text, by, senderEmail, waited }) {
    if (DEMO || S.elsewhere) return { type: "elsewhere" };
    try { localStorage.setItem("chatShortcut", "used"); } catch { /* private window */ }  // it's installed: the card with the steps can go
    if (!S.routes || S.leaving || S.saver.stopped) { $("start-job").hidden = false; return { type: "waiting" }; }
    const { ok, id, title, info, error } = JSON.parse((await S.routes.addFromChat({ text: String(text), shared_by: String(by || ""), sender_email: String(senderEmail || "") }, true)).body);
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
/** A fingerprint of the files that read jobs. The waiting jobs are only read again when these changed, which takes a second or two with thousands of them. */
async function rulesNow() {
  try { return await hex("SHA-256", (await Promise.all(["gen/data", "extract", "techstack", "pipeline", "py"].map(async f => { const r = await fetch(`js/${f}.js`); if (!r.ok) throw new Error(r.status); return r.text(); }))).join("")); }
  catch { return ""; }  // can't tell: read them again
}
let ready = null;  // the jobs picked on the start screen: {store, db, file, name, todo, state, next}
async function begin() {
  const { store, db } = ready, known = DEMO ? null : await st.find(ready.file);
  S.store = store; S.file = ready.file;
  await keep({ address: db.settings.gmail_address, name: ready.name });
  if (!DEMO) navigator.storage?.persist?.().catch(() => {});  // asks the browser not to clear the jobs when the disk gets full
  S.saver = new st.Saver(store, db, { todo: ready.todo, folder: known?.backup && new Backup(known.backup, store, ready.state, ready.next), onError: e => { says.save = e; strip(); }, onBackup: backedUp });
  S.app = new Pipeline(db, S.saver.changed);
  if (!DEMO) S.app.texts = ids => store.texts(ids);
  S.gmail ||= new Gmail(auth, () => S.app.owner);
  S.checker = new Checker(S.app, S.gmail, { onProgress: t => { says.progress = t; strip(); }, onDone: (t, bad) => note(t, bad) });
  if (S.pickedFolder) await useFolder(S.pickedFolder);
  const rules = await rulesNow();
  if (!rules || db.kv.rules !== rules) { S.app.refresh(); db.kv.rules = rules; S.app.changed(); }
  S.routes = new Routes(S.app, host, APP.pathname, location.origin);
  $("start").hidden = true; frame.hidden = false;
  let at = "";
  try { at = sessionStorage.getItem(VIEW) || ""; } catch { /* private window */ }
  frame.src = APP.href + "/" + (at || (S.folder ? "" : "?view=resumes"));
  if (S.saver.folder) S.saver.backup();  // finishes what the last visit couldn't, and notices a folder changed by another computer
  else if (st.canUseFiles && !DEMO) says.remind = known?.old && !known.backup ? `Your jobs moved into this browser, so saving is faster. Your old file ${known.old.name} is kept as it was. Pick an empty folder for the new backup.`
    : "Your jobs are only in this browser. Pick an empty folder for a backup, so you can't lose them.";
  strip(); setInterval(strip, 30000);
  askForJobs();
}
function fail(e) { if (e?.name === "AbortError") return; $("start-error").textContent = e.message || e; $("start-error").hidden = false; }
const act = fn => async arg => { $("start-error").hidden = true; try { await fn(arg); } catch (e) { fail(e); } };

/** Jobs you pick by hand may come from somewhere else, so they always start in test mode. Turn it off in Settings. */
function startSafe(db) { db.settings.test_mode = true; return db; }
/** Copies a whole jobs file into a database of its own. It's opened only once every job in it was checked. */
async function fill(file, db, state) {
  const jobs = new st.Jobs(file);
  try { await jobs.fill(db, state); } catch (e) { await jobs.remove().catch(() => {}); throw e; }
}
async function openFile(file) {
  const known = await st.find(file), store = new st.Jobs(file);
  let got = await store.load();
  if (!got) {  // from before the database: copied in once. The old file, or the old copy in the browser, stays as it is
    let db = null, state = null;
    const copy = known?.old ? null : await st.recall(file === "browser" ? "copy" : file);
    if (known?.old) {
      if (!await st.allowed(known.old, "read")) throw new Error("The browser wasn't allowed to read your jobs file. Try again and choose Allow.");
      db = readDb(await (await known.old.getFile()).text());
    } else if (copy) db = readDb(copy);
    else if (known?.backup) {  // the browser lost its data, but not the list
      if (!await st.allowed(known.backup, "readwrite")) throw new NotAllowed();
      const r = await new Backup(known.backup).read();
      if (r.bad.length) throw new Error(`${r.bad.join(", ")} in your backup folder is missing or damaged. Use Open a backup folder to open the rest.`);
      db = startSafe(r.db); state = r.state;
    }
    if (known?.picked && db) startSafe(db);  // picked by hand just before the database came
    await fill(file, db || newDb(known?.address || ""), state);
    if (known?.picked) await st.keep(file, { picked: false });
    got = await new st.Jobs(file).load();
  }
  await st.remember("file", file);
  ready = { ...got, store, db: checkDb(got.db), file, name: known?.name || "Inside this browser" };
  return ready;
}
/** New, empty jobs, in a database of their own. */
async function newFile(address = "") {
  const file = st.newName();
  await fill(file, newDb(address));
  await st.keep(file, { address, name: "New" });
  return { file };
}
/** A jobs file you pick by hand: {db, name}, or {known} when it was copied in before. Nothing is kept or changed yet. */
async function importCopy(file) {
  const text = await unlockCopy(await file.text(), copyPassword);
  return { db: readDb(text), name: file.name };
}
async function pickFile() {
  if (st.canUseFiles) {
    const old = await st.pickExisting();
    for (const x of await st.files()) if (x.old && await x.old.isSameEntry(old)) return { known: x };
    return importCopy(await old.getFile());
  }
  const f = await new Promise(done => { const box = $("pick-db"); box.value = ""; box.onchange = () => done(box.files[0]); box.oncancel = () => done(null); box.click(); });
  return f && importCopy(f);
}
/** The same for a backup folder: on a new computer, or after the browser's data was cleared. */
async function pickFolderBackup() {
  const dir = await showDirectoryPicker({ id: "backup", mode: "readwrite" });
  for (const x of await st.files()) if (x.backup && await x.backup.isSameEntry(dir)) return { known: x };
  const { db, state, bad } = await new Backup(dir).read();
  if (bad.length && await choose("Part of this backup can't be read", `${bad.join(", ")} ${bad.length > 1 ? "are" : "is"} missing, or not what the app wrote.\n\nYou can open the rest. The folder is then left as it is, and you pick a new one for the next backup.`,
    [["no", "Don't open it"], ["rest", "Open the rest"]], "no") !== "rest") return null;
  return { db, name: dir.name, ...(!bad.length && { state, backup: dir }) };
}
/** Keeps what was picked by hand, in test mode. */
async function bringIn(r) {
  if (r.known) {
    await openFile(r.known.file);  // what is here is newer than the file; a backup folder that differs asks once it's open
    startSafe(ready.db); await ready.store.save([], ready.db);
    return { file: r.known.file };
  }
  const file = st.newName();
  await fill(file, startSafe(r.db), r.state);
  if (r.state) await new st.Jobs(file).step("readwrite", s => { s.todo.put(1, "list:settings"); });  // test mode may be new to the backup
  await st.keep(file, { address: r.db.settings.gmail_address, name: r.name, ...(r.backup && { backup: r.backup }) });
  return { file };
}
/** Opens an account used before, with its folders. Must come from a click: the browser may ask for your OK. */
async function openKnown(file) {
  const { folder, backup, old } = await st.find(file) || {}, inside = await new st.Jobs(file).has();
  if (old && !inside && !await st.allowed(old, "read", true)) throw new Error("The browser wasn't allowed to read your jobs file. Try again and choose Allow.");
  if (backup) await st.allowed(backup, "readwrite", true).catch(() => false);  // without it the app still opens, and says the backup waits
  try { await openFile(file); }
  catch (e) {
    if (e.name !== "NotFoundError" || inside) throw e;
    await st.forget(file); await drawStart();
    throw new Error("That jobs file was moved or deleted. Open it again from its new place.");
  }
  if (folder && !S.pickedFolder) { if (await st.allowed(folder, "read", true).catch(() => false)) S.pickedFolder = folder; else says.folder = "Your resumes folder needs your OK again."; }
  await begin();
}
/** Opens what was picked by hand on the start screen. */
async function opened(r) { if (!r) return; const { file } = await bringIn(r); await openFile(file); await drawStart(); }
const start = {
  new: act(async () => { await openFile((await newFile()).file); await drawStart(); }),
  restore: act(async () => opened(await pickFolderBackup())),
  backup: act(async () => {
    const dir = await emptyFolder();
    await st.keep(ready.file, { backup: dir }); S.pickedBackup = dir.name; await drawStart();
  }),
  open: act(async () => opened(await pickFile())),
  folder: act(async () => {
    if (!st.canUseFiles) return $("pick-folder").click();
    S.pickedFolder = await showDirectoryPicker({ id: "resumes", mode: "read" }); await drawStart();
  }),
  go: act(begin),
  known: act(async i => openKnown(listed[i].file)),
  resume: act(async () => openKnown(await st.recall("file"))),  // coming back: one click lets the browser use the same folders
  other: act(async () => { await st.remember("file"); await drawStart(); }),
};

let listed = [];  // the accounts shown on the start screen
async function drawStart() {
  if (S.app) return;
  listed = ready ? [] : await st.files();
  const has = ready && Object.values(ready.db.emails).filter(d => d.status !== "skipped").length, name = ready?.name, owner = ready?.db.settings.gmail_address;
  const saved = ready && !S.pickedBackup && (await st.find(ready.file))?.backup?.name;
  const folder = S.pickedFolder && (Array.isArray(S.pickedFolder) ? "picked" : S.pickedFolder.name);
  const step = (n, ok, title, id, buttons) => `<div class="step ${ok ? "done" : ""}"><span class="num">${ok ? "✓" : n}</span><div><b>${title}</b><p id="${id}"></p>${buttons}</div></div>`;
  $("start-body").innerHTML = step(1, ready, "Your jobs", "file-says", `${listed.length ? '<div class="files" id="file-list"></div>' : ""}
      <div class="btns">${ready ? "" : '<button class="primary" data-do="new">Start new jobs</button>'}${st.canUseFiles ? '<button data-do="restore">Open a backup folder</button>' : ""}<button data-do="open">Open a saved jobs file</button></div>`)
    + (st.canUseFiles && ready ? step(2, S.pickedBackup || saved, "Your backup folder", "backup-says", `<div class="btns">${saved ? "" : `<button data-do="backup">${S.pickedBackup ? "Pick another folder" : "Pick an empty folder"}</button>`}</div>`) : "")
    + step(st.canUseFiles && ready ? 3 : 2, folder, "Your resumes folder", "folder-says", `<div class="btns"><button data-do="folder">${folder ? "Pick another folder" : "Pick the folder"}</button></div>`)
    + `<div class="start-go"><button class="primary" data-do="go" ${ready ? "" : "disabled"}>${folder ? "Start" : "Start without resumes for now"}</button></div>`;
  $("file-list")?.replaceChildren(...listed.map((x, i) => {  // names and addresses are only ever shown as text
    const b = document.createElement("button"), more = document.createElement("span");
    b.dataset.do = "known"; b.dataset.at = i; b.textContent = x.address || "No Gmail account yet";
    more.className = "muted"; more.textContent = `${x.name || ""} · last opened ${(x.at || "").slice(0, 10)}`;
    b.append(more);
    return b;
  }));
  $("file-says").textContent = listed.length ? "Each Gmail account has its own jobs, so they never mix. Pick the account to work with, or start new jobs for another one." : ready ? `${name}: ${has ? has + " jobs" : "ready, no jobs yet"}${owner ? `, for ${owner}` : ""}.` + (ready.db.settings.test_mode ? ` Test mode is on: replies go only to ${ready.db.settings.test_recipient || "your own address"}.` : "")
    : st.canUseFiles ? "Your jobs, replies and notes are kept in this browser, on your computer. They save themselves." : "This browser keeps the jobs inside itself, and you save a copy from Settings. Chrome and Edge can also keep a backup folder by themselves.";
  if ($("backup-says")) $("backup-says").textContent = saved || S.pickedBackup ? `Folder: ${saved || S.pickedBackup}.` : "Make a new, empty folder, e.g. \"Start-Chey-Bey backup\". The app fills it by itself, and you can open it again on another computer.";
  $("folder-says").textContent = folder ? `Folder: ${folder}.` : "The folder with your Word (.docx) and PDF resumes. They're read here and never uploaded; only the one you approve goes out, attached to your reply.";
}
$("start-body").addEventListener("click", e => { const b = e.target.closest("[data-do]"); if (b) start[b.dataset.do](b.dataset.at); });

async function init() {
  if (window.top !== window.self) throw new Error("Start-Chey-Bey can't be used inside another website's page. Open it in its own tab.");
  if (!navigator.serviceWorker || !navigator.locks || !window.isSecureContext) throw new Error("This browser window can't run Start-Chey-Bey. Use Chrome or Edge, in a normal window (not private), at an https address or localhost.");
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
  await st.upgrade();
  const file = await st.recall("file"), before = await st.recall("folder");
  if (before) {  // from when there was one jobs file and one resumes folder
    if (file) await st.keep(file, { folder: before });
    await st.remember("folder");
  }
  const { folder, backup, old } = (file && await st.find(file)) || {}, inside = file && await new st.Jobs(file).has();
  if (file && !st.canUseFiles) { await openFile(file); return drawStart(); }
  const granted = async (h, mode) => !h || await st.allowed(h, mode);
  if (file && await granted(inside ? null : old, "read") && await granted(backup, "readwrite") && await granted(folder, "read")) {
    await openFile(file);
    S.pickedFolder = folder;
    return begin();
  }
  if (!file) return drawStart();
  $("start-body").innerHTML = `<p>Welcome back. Your browser asks once before it lets a page use your folders again.</p>
    <div class="start-go"><button data-do="other">Use another account's jobs</button><button class="primary" data-do="resume">Continue</button></div>`;
}
init().catch(e => { $("start-body").innerHTML = ""; fail(e); if (!S.app && ready === null && e.name === "NotFoundError") { $("start-error").textContent = "Your jobs file was moved or deleted. Open it again from its new place."; st.recall("file").then(async f => { if (f) await st.forget(f); await st.remember("file"); await drawStart(); }); } });
