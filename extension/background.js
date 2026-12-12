// "Send to Start-Chey-Bey": takes the text you selected in Google Chat (and who sent it), gives it to your open
// Start-Chey-Bey tab, then switches there and shows the job. Control+Shift+D ("add-job"), Option+J, the toolbar button and
// right-click all do the same. The job goes from one tab to the other inside your browser, never over the internet.
const SITE = "https://payloadprojects.github.io/Start-Chey-Bey/";

chrome.runtime.onInstalled.addListener(async () => {
  chrome.contextMenus.create({ id: "send", title: "Send to Start-Chey-Bey", contexts: ["selection"] });
  // A tab that was already open has no site.js yet, so it couldn't say when it's ready
  for (const t of await siteTabs()) chrome.scripting.executeScript({ target: { tabId: t.id }, files: ["site.js"] }).catch(() => {});
});
chrome.action.onClicked.addListener(tab => send(tab, ""));
chrome.contextMenus.onClicked.addListener((info, tab) => send(tab, info.selectionText || ""));
chrome.commands.onCommand.addListener((command, tab) => { if (command === "add-job") return send(tab, ""); });
chrome.runtime.onMessage.addListener(message => { if (message === "ready") handOver(); });  // only this extension's own site.js can send this

// Runs inside the Google Chat page: the selected text and the sender's name shown above it.
function readSelection() {
  const s = getSelection(), text = s.toString();
  let by = "";
  try {
    const a = s.getRangeAt(0).startContainer;
    const els = [...document.querySelectorAll("[data-member-id],[data-name],[data-hovercard-id]")]
      .filter(e => e.contains(a) || (a.compareDocumentPosition(e) & 2));
    for (let i = els.length - 1; i >= 0; i--) {
      const n = (els[i].getAttribute("data-name") || els[i].textContent || "").trim();
      if (n && n.length < 60 && !n.includes("@") && /[A-Za-z]/.test(n)) { by = n; break; }
    }
  } catch (e) {}
  return { text, by };
}

async function selected(tab, fallbackText) {
  let text = fallbackText, by = "";
  try {
    const results = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: readSelection });
    for (const r of results) {
      const v = r.result || {};
      if ((v.text || "").trim().length > text.trim().length) { text = v.text; by = v.by || by; }
      else if (!by && v.by && v.text && v.text.trim() === text.trim()) by = v.by;
    }
  } catch (e) { /* pages we can't read: use the right-click selection */ }
  return { text: text.trim(), by };
}

// Give the job to the site, then go there. If nothing new was added (you already have this job, or nothing is selected),
// stay here and say why on the page. If the site isn't open yet, keep the job and open it.
async function send(tab, fallbackText) {
  const job = await selected(tab, fallbackText);
  if (!job.text) return refuse(tab, "?", "Select the job description first, then try again.");
  const r = await give(job);
  if (r.type === "added") { flash("✓", r.info); return show(r.tab); }
  if (r.type !== "waiting") return refuse(tab, "!", r.info);
  await keep(job);
  flash("…", "The job is waiting for Start-Chey-Bey to open.");
  if (!r.tab) return chrome.tabs.create({ url: SITE });
  await show(r.tab);
  if (r.old) await toast(r.tab, "Start-Chey-Bey was updated. Reload this page and your job is added.");
  await handOver();  // in case the page got ready in between
}

/** The tabs that can hold the jobs file: the site's main page, not the demo, the setup page or another project's page. */
async function siteTabs() {
  return (await chrome.tabs.query({ url: SITE + "*" })).filter(t => {
    const u = new URL(t.url);
    return [SITE, SITE + "index.html"].includes(u.origin + u.pathname) && !u.searchParams.has("demo");
  });
}

/** Hands one job to the site (JR.fromChat in js/main.js). "waiting": no tab has a jobs file open yet; `tab` is where to open it. */
async function give(job) {
  let waits = { type: "waiting", tab: null }, second = null;
  for (const tab of await siteTabs()) {
    let r = { type: "waiting" };
    if (!tab.discarded) {  // a tab Chrome put to sleep wakes up, and says it's ready, when it's shown
      try {
        const [got] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, world: "MAIN", args: [job],
          func: j => window.JR ? window.JR.fromChat ? window.JR.fromChat(j) : { type: "waiting", old: true } : { type: "waiting" } });
        r = got.result || r;
      } catch (e) { /* the page is loading again: it says when it's ready */ }
    }
    if (r.type === "elsewhere") { second ||= tab; continue; }  // a second tab, which can't open the jobs file
    if (r.type !== "waiting") return { ...r, tab };
    if (!waits.tab) waits = { ...r, tab };
  }
  return waits.tab ? waits : { ...waits, tab: second };  // only a second tab: the demo is open, and that tab says to close it
}

// ---------- Jobs waiting for the site to open ----------
// Kept in the browser's memory (gone when Chrome closes), because Chrome stops this script whenever it's idle.
const inTurn = fn => navigator.locks.request("jobs", fn);
const waiting = async () => (await chrome.storage.session.get("jobs")).jobs || [];
const keep = job => inTurn(async () => {
  const jobs = await waiting();
  if (!jobs.some(j => j.text === job.text)) await chrome.storage.session.set({ jobs: [...jobs, job] });
});
const handOver = () => inTurn(async () => {
  for (let jobs = await waiting(); jobs.length; jobs = jobs.slice(1)) {
    const r = await give({ ...jobs[0], waited: true });  // waited: you're looking at the site, so it says there what happened
    if (r.type === "waiting") return;
    await chrome.storage.session.set({ jobs: jobs.slice(1) });
  }
});

// ---------- Telling you ----------
async function show(tab) {
  await chrome.tabs.update(tab.id, { active: true });
  await chrome.windows.update(tab.windowId, { focused: true });
}
async function refuse(tab, badge, text) { flash(badge, text); await toast(tab, text); }

// A note in the corner of a page. Pages we can't write to only get the badge on the button.
async function toast(tab, text) {
  try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: drawToast, args: [text] }); } catch (e) {}
}

// Runs inside the page. Built without innerHTML, which Google's pages block.
function drawToast(text) {
  const ID = "job-replies-toast", old = document.getElementById(ID);
  if (old) old.remove();
  const box = document.createElement("div");
  box.id = ID; box.textContent = text;
  box.setAttribute("role", "status");
  Object.assign(box.style, { position: "fixed", right: "20px", bottom: "20px", zIndex: "2147483647", maxWidth: "360px",
    padding: "12px 16px", borderRadius: "10px", background: "#991b1b", color: "#fff",
    font: "14px/1.4 system-ui, sans-serif", boxShadow: "0 6px 24px rgba(0,0,0,.3)" });
  (document.body || document.documentElement).append(box);
  setTimeout(() => box.remove(), 6000);
}

function flash(badge, title) {
  chrome.action.setBadgeText({ text: badge });
  chrome.action.setBadgeBackgroundColor({ color: badge === "✓" ? "#16a34a" : badge === "…" ? "#4f46e5" : "#dc2626" });
  chrome.action.setTitle({ title: title || "Send the selected job to Start-Chey-Bey" });
  setTimeout(() => chrome.action.setBadgeText({ text: "" }), 4000);
}
