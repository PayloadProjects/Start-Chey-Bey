// The page that stays open. It holds the jobs file, the resumes folder and the Gmail sign-in, and answers the app's
// pages (shown in the frame) through the service worker, the way app/web.py answers them on the Mac.
import { CLIENT_ID } from "../config.js";
import { Auth, Checker, Gmail } from "./gmail.js";
import { DEFAULT_SETTINGS, Pipeline, newDb, readDb } from "./pipeline.js";
import { Routes } from "./routes.js";
import { xlsx } from "./docx.js";
import * as st from "./store.js";
import { Folder } from "./folder.js";
import * as ts from "./techstack.js";

const $ = id => document.getElementById(id);
const DEMO = new URLSearchParams(location.search).has("demo");
const APP = new URL("./app", location.href.split(/[?#]/)[0]);
const VIEW = DEMO ? "demo-view" : "view";
const S = { app: null, saver: null, store: null, folder: null, routes: null, gmail: null, checker: null, busy: 0 };
const auth = new Auth(CLIENT_ID, () => { S.checker?.schedule(auth.ok ? 1 : undefined); strip(); });

// ---------- The bar on top ----------
const says = { save: "", gmail: "", folder: "", progress: "", note: "" };  // most urgent first
let noteBad = false;
function strip() {
  if (!S.app) return;
  const left = Math.ceil((auth.until - Date.now()) / 60000);
  says.gmail = DEMO ? "" : !CLIENT_ID ? "Gmail isn't set up yet: add your Google client ID to config.js (see README)."
    : !auth.address ? "Gmail isn't connected, so new job emails aren't coming in." : !auth.ok ? "Your Google sign-in ended. Reconnect to keep checking for jobs."
    : auth.endsSoon ? `Your Google sign-in ends in ${left} minute${left === 1 ? "" : "s"}.` : "";
  const kind = Object.keys(says).find(k => says[k]), go = $("strip-go");
  $("strip").hidden = !kind;
  if (!kind) return;
  $("strip").className = kind === "save" || (kind === "note" && noteBad) ? "bad" : "";
  $("strip-text").textContent = kind === "save" ? "Couldn't save your jobs file: " + says.save : says[kind];
  const act = { gmail: CLIENT_ID && [auth.address ? (auth.ok ? "Stay signed in" : "Reconnect Gmail") : "Sign in to Gmail", signIn], folder: ["Allow the folder", allowFolder], save: ["Save a copy", JRdownload] }[kind];
  go.hidden = !act;
  if (act) { go.textContent = act[0]; go.onclick = act[1]; }
  $("strip-x").hidden = kind !== "note";
}
const note = (text, bad = false) => { says.note = text; noteBad = bad; strip(); };
$("strip-x").onclick = () => note("");

// ---------- Gmail ----------
async function signIn() {
  try {
    const got = await auth.signIn(auth.address || S.app.settings.gmail_address), s = S.app.settings, have = s.gmail_address;
    if (have && have.toLowerCase() !== got.address.toLowerCase()) {
      if (!confirm(`This jobs file belongs to ${have}, but you signed in as ${got.address}.\n\nUse ${got.address} with this file from now on?`)) return note(`Not connected. Sign in as ${have}, or open another jobs file in Settings.`);
      S.app.db.gmail_seen = {};
    }
    if (have !== got.address) {
      S.app.saveSettings({ gmail_address: got.address, test_recipient: s.test_recipient || got.address, candidate_email: s.candidate_email || got.address });
    }
    auth.use(got);
    if (!s.candidate_name) note("Connected. Add your name and phone in Settings, so your replies are signed.");
    else if (!S.folder) note("Connected. Pick your resumes folder on the Resumes page, so each job gets its best match.");
    else note("");
    reloadIf("settings");
  } catch (e) { note(e.message, true); }
}

// ---------- Resumes ----------
async function useFolder(source) {
  S.folder = new Folder(source);
  if (!Array.isArray(source) && !DEMO) await st.remember("folder", source);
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
  const h = await st.recall("folder");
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
  pageInfo: () => ({ folder: { name: S.folder?.name || "", ignored: S.folder?.ignored || [] }, resume_rows: S.folder ? S.folder.rows : [], account: auth.address, store_info: S.store.about }),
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
function JRdownload() { download(new Blob([JSON.stringify(S.app.db, null, 1)], { type: "application/json" }), `job-replies-${new Date().toISOString().slice(0, 10)}.json`); }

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
  if (m?.jr !== "request" || !line || !S.routes) return;  // a tab that doesn't hold the jobs file stays quiet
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
  const undo = frame.contentDocument?.querySelector("#undo.on");
  if (!DEMO && (S.saver?.dirty || S.saver?.running || S.busy || undo)) { S.saver?.now().catch(() => {}); e.preventDefault(); }
});
document.addEventListener("visibilitychange", async () => {  // back from editing a resume in Word: read it again
  if (document.hidden) return S.saver?.now().catch(() => {});
  strip();
  if (S.folder && !DEMO && !says.folder) { try { if (await S.folder.changed()) { await scan(); note("Your resumes folder changed, so it was read again."); } } catch { /* shown when it's used */ } }
});

// ---------- Buttons on the app's Settings and Resumes pages ----------
window.JR = {
  signIn, signOut() { auth.signOut(); S.checker.stop(); reloadIf("settings"); },
  pickResumes: pickFolder,
  async rescan() {
    try { if (Array.isArray(S.folder.source)) return $("pick-folder").click(); const n = await scan(); note(n ? `Folder read again. ${n} waiting job(s) now have a better match.` : "Folder read again."); reload(); }
    catch (e) { note("Couldn't read the folder: " + e.message, true); }
  },
  downloadDb: JRdownload,
  async switchDb() { await S.saver.now().catch(() => {}); if (!S.saver.dirty || confirm("Your last changes couldn't be saved. Leave anyway?")) { S.saver.dirty = false; await st.remember("file"); sessionStorage.removeItem(VIEW); location.reload(); } },
};

// ---------- Start ----------
let ready = null;  // the jobs file picked on the start screen: {store, db}
async function begin() {
  const { store, db } = ready;
  S.store = store;
  S.saver = new st.Saver(store, db, {
    onError: e => { says.save = e; strip(); },
    onConflict: async () => {
      if (confirm("Your jobs file was changed outside this tab, maybe on another computer.\n\nOK: load that version (the last change made here is lost).\nCancel: keep this tab's version and replace the file.")) { S.saver.dirty = false; location.reload(); return false; }
      return true;
    },
  });
  S.app = new Pipeline(db, S.saver.changed);
  S.gmail ||= new Gmail(auth);
  S.checker = new Checker(S.app, S.gmail, { onProgress: t => { says.progress = t; strip(); }, onDone: (t, bad) => note(t, bad) });
  if (S.pickedFolder) await useFolder(S.pickedFolder);
  S.app.refresh();
  S.routes = new Routes(S.app, host, APP.pathname, location.origin);
  $("start").hidden = true; frame.hidden = false;
  let at = "";
  try { at = sessionStorage.getItem(VIEW) || ""; } catch { /* private window */ }
  frame.src = APP.href + "/" + (at || (S.folder ? "" : "?view=resumes"));
  if (ready.fresh) S.app.changed();
  strip(); setInterval(strip, 30000);
}
function fail(e) { if (e?.name === "AbortError") return; $("start-error").textContent = e.message || e; $("start-error").hidden = false; }
const act = fn => async () => { $("start-error").hidden = true; try { await fn(); } catch (e) { fail(e); } };

/** A jobs file you pick by hand may come from somewhere else, so it always starts in test mode. Turn it off in Settings. */
function startSafe(r) { r.picked = true; if (!r.db.settings.test_mode) { r.db.settings.test_mode = true; r.fresh = true; } }
async function openFile(handle) {
  const store = new st.FileStore(handle);
  ready = { store, db: readDb(await store.read()) };
  await st.remember("file", handle);
}
const start = {
  new: act(async () => {
    const db = newDb();
    if (st.canUseFiles) { const h = await st.pickNew(); ready = { store: new st.FileStore(h), db, fresh: true }; await ready.store.write(JSON.stringify(db)); await st.remember("file", h); }
    else { ready = { store: new st.BrowserStore(), db, fresh: true }; await st.remember("file", "browser"); await ready.store.write(JSON.stringify(db)); }
    drawStart();
  }),
  open: act(async () => {
    if (!st.canUseFiles) return $("pick-db").click();
    await openFile(await st.pickExisting()); startSafe(ready); drawStart();
  }),
  folder: act(async () => {
    if (!st.canUseFiles) return $("pick-folder").click();
    S.pickedFolder = await showDirectoryPicker({ id: "resumes", mode: "read" }); drawStart();
  }),
  go: act(begin),
  resume: act(async () => {  // coming back: one click lets the browser use the same file and folder
    const file = await st.recall("file"), folder = await st.recall("folder");
    if (!await st.allowed(file, "readwrite", true)) throw new Error("The browser wasn't allowed to use your jobs file. Click Continue again and choose Allow.");
    await openFile(file);
    if (folder) { if (await st.allowed(folder, "read", true).catch(() => false)) S.pickedFolder = folder; else says.folder = "Your resumes folder needs your OK again."; }
    await begin();
  }),
  other: act(async () => { await st.remember("file"); drawStart(); }),
};
$("pick-db").onchange = act(async () => {
  const f = $("pick-db").files[0];
  $("pick-db").value = "";
  if (!f) return;
  const db = readDb(await f.text());
  ready = { store: new st.BrowserStore(), db }; startSafe(ready); await ready.store.write(JSON.stringify(db)); await st.remember("file", "browser"); drawStart();
});

function drawStart() {
  if (S.app) return;
  const has = ready && Object.values(ready.db.emails).filter(d => d.status !== "skipped").length, name = ready?.store.handle?.name || "inside this browser";
  const folder = S.pickedFolder && (Array.isArray(S.pickedFolder) ? "picked" : S.pickedFolder.name);
  $("start-body").innerHTML = `
    <div class="step ${ready ? "done" : ""}"><span class="num">${ready ? "✓" : 1}</span><div><b>Your jobs file</b>
      <p id="file-says"></p>
      <div class="btns">${ready ? "" : '<button class="primary" data-do="new">Start a new jobs file</button>'}<button data-do="open">${ready ? "Open another one" : "Open my jobs file"}</button></div></div></div>
    <div class="step ${folder ? "done" : ""}"><span class="num">${folder ? "✓" : 2}</span><div><b>Your resumes folder</b>
      <p id="folder-says"></p>
      <div class="btns"><button data-do="folder">${folder ? "Pick another folder" : "Pick the folder"}</button></div></div></div>
    <div class="start-go"><button class="primary" data-do="go" ${ready ? "" : "disabled"}>${folder ? "Start" : "Start without resumes for now"}</button></div>`;
  $("file-says").textContent = ready ? `${name}: ${has ? has + " jobs" : "ready, no jobs yet"}.` + (ready.picked ? ` Test mode is on: replies go only to ${ready.db.settings.test_recipient || "your own address"}.` : "")
    : st.canUseFiles ? "One file on your computer that holds your jobs, replies and notes. It saves itself." : "Chrome and Edge can save to a file by themselves. This browser keeps the jobs inside itself, and you save a copy from Settings.";
  $("folder-says").textContent = folder ? `Folder: ${folder}.` : "The folder with your Word resumes. They're read here and never uploaded; only the one you approve goes out, attached to your reply.";
}
$("start-body").addEventListener("click", e => { const b = e.target.closest("[data-do]"); if (b) start[b.dataset.do](); });

async function init() {
  if (window.top !== window.self) throw new Error("Start-Chey-Bey can't be used inside another website's page. Open it in its own tab.");
  if (!navigator.serviceWorker || !window.isSecureContext) throw new Error("This browser window can't run Start-Chey-Bey. Use Chrome or Edge, in a normal window (not private), at an https address or localhost.");
  if (!DEMO && !await new Promise(ok => navigator.locks.request("job-replies", { ifAvailable: true }, lock => { ok(!!lock); return lock ? new Promise(() => {}) : null; })))
    throw new Error("Start-Chey-Bey is already open in another tab. Use that one, or close it and reload this page.");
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
  const file = await st.recall("file"), folder = await st.recall("folder");
  if (file === "browser") {
    ready = { store: new st.BrowserStore(), db: readDb(await st.recall("copy") || JSON.stringify(newDb())) };
    return drawStart();
  }
  if (file && await st.allowed(file, "readwrite") && (!folder || await st.allowed(folder, "read"))) {
    S.pickedFolder = folder;
    await openFile(file);
    return begin();
  }
  if (!file) return drawStart();
  $("start-body").innerHTML = `<p>Welcome back. Your browser asks once before it lets a page use your files again.</p>
    <div class="start-go"><button data-do="other">Use another jobs file</button><button class="primary" data-do="resume">Continue</button></div>`;
}
init().catch(e => { $("start-body").innerHTML = ""; fail(e); if (!S.app && ready === null && e.name === "NotFoundError") { st.remember("file"); $("start-error").textContent = "Your jobs file was moved or deleted. Open it again from its new place."; drawStart(); } });
