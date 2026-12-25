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
async function readSelection() {
  const s = getSelection(), text = s.toString();
  let by = "", senderEmail = "";
  if (!text.trim() || !["chat.google.com", "mail.google.com"].includes(location.hostname))
    return { text, by, senderEmail };
  try {
    const range = s.getRangeAt(0), start = range.startContainer;
    const el = start.nodeType === 1 ? start : start.parentElement;
    const selector = "[data-message-id],[data-message-group-id],[role=listitem],[data-is-message]";
    let message = el.closest(selector), author;
    // Chat uses a level-three heading inside the sender's message group.
    const headings = 'h3,[role="heading"][aria-level="3"]';
    for (let group = el; group && group !== document.body; group = group.parentElement) {
      const labels = [...group.querySelectorAll(headings)];
      if (!labels.length) continue;
      if (labels.length !== 1 || !group.contains(range.endContainer)) break;
      const label = labels[0];
      if (label.closest("blockquote,pre,[data-mention],[data-message-text]") ||
          !(label.compareDocumentPosition(start) & Node.DOCUMENT_POSITION_FOLLOWING)) break;
      if (message && !message.contains(label) && group.querySelectorAll(selector).length > 1) break;
      message = group;
      author = label;
      break;
    }
    // Never take an address from another message, a mentioned person or the selected job text.
    if (message && !message.contains(range.endContainer)) return { text, by, senderEmail };
    const root = message || el.parentElement;
    const bodySelector = "[data-message-text],[data-message-body],[data-message-content],[data-mention],[data-mention-id],blockquote,pre";
    const isMention = node => node.closest(bodySelector) || /^@/.test(node.textContent.trim());
    const candidates = [...root.querySelectorAll("[data-member-id],[data-name],[data-hovercard-id],[data-sender-email],[data-email],[email]")]
      .filter(node => (node.compareDocumentPosition(start) & Node.DOCUMENT_POSITION_FOLLOWING)
        && !node.contains(start) && !isMention(node) && (!message || node.closest(selector) === message));
    const headers = candidates.filter(node => node.hasAttribute("data-name") || node.hasAttribute("data-member-id") || node.hasAttribute("data-sender-email"));
    // A quoted or forwarded message can expose several people's contact cards.
    if (message && !author && headers.length > 1) return { text, by, senderEmail };
    const header = author || (message ? headers[0] : headers.at(-1));
    if (header) {
      const name = (author?.innerText || header.getAttribute("data-name") || header.textContent || "").trim();
      if (name && name.length < 100 && !name.includes("@")) by = name;
    }
    if (message) {
      const addresses = new Set();
      const collect = (node, attrs) => {
        for (const attr of attrs) {
          const value = node.getAttribute(attr)?.trim();
          if (value && /^[^@<>:,;\s]+@[^@<>:,;\s]+\.[^@<>:,;\s]+$/.test(value)) addresses.add(value.toLowerCase());
        }
      };
      collect(message, ["data-sender-email", "data-author-email", "data-member-id"]);
      if (header) {
        const attrs = ["data-sender-email", "data-member-id", "data-hovercard-id", "data-email", "email"];
        collect(header, attrs);
        if (author) {
          for (const node of candidates) {
            if (node.contains(author) || author.contains(node) || node.getAttribute("data-name") === by)
              collect(node, attrs);
          }
        }
        for (const child of header.querySelectorAll("[data-hovercard-id],[data-email],[email]")) if (!isMention(child)) collect(child, attrs);
      }
      if (addresses.size === 1) senderEmail = [...addresses][0];
      if (!addresses.size && header && by) {
        // Trigger only the selected author's hover card. Ignore cards already open.
        const cards = '[role="dialog"],[role="tooltip"],[data-profile-card],[data-hovercard],iframe';
        const visible = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden"
          && !node.closest('[aria-hidden="true"]');
        const shown = () => [...document.querySelectorAll(cards)].filter(visible);
        const before = new Set(shown());
        const normalize = value => value.trim().replace(/\s+/g, " ").toLowerCase();
        const target = header.querySelector("[data-hovercard-id],[data-member-id],[data-name]") || header.querySelector("span") || header;
        const rect = target.getBoundingClientRect();
        const fire = type => {
          const EventType = type.startsWith("pointer") ? PointerEvent : MouseEvent;
          target.dispatchEvent(new EventType(type, { bubbles: !/enter|leave/.test(type), view: window,
            clientX: rect.x + rect.width / 2, clientY: rect.y + rect.height / 2, pointerType: "mouse" }));
        };
        try {
          for (const type of ["pointerover", "pointerenter", "mouseover", "mouseenter", "mousemove"]) fire(type);
          const deadline = performance.now() + 1800;
          let previous = "";
          while (performance.now() < deadline && header.isConnected) {
            await new Promise(resolve => setTimeout(resolve, 100));
            const found = new Set();
            for (const panel of shown()) {
              if (before.has(panel) || panel.contains(message) || panel.closest(bodySelector)) continue;
              const card = panel.tagName === "IFRAME" ? panel.contentDocument?.body : panel;
              if (!card) continue;
              const lines = card.innerText.split(/\r?\n/).map(normalize);
              const names = [card.getAttribute("aria-label"), card.getAttribute("data-name"), ...lines];
              if (!names.some(n => n && normalize(n) === normalize(by))) continue;
              const values = [...lines];
              for (const node of card.querySelectorAll('a[href^="mailto:"],[data-email],[email]')) {
                if (!visible(node)) continue;
                values.push(node.getAttribute("data-email"), node.getAttribute("email"),
                  node.getAttribute("href")?.match(/^mailto:([^?]+)/i)?.[1]);
              }
              for (const value of values) {
                if (value && /^[^@<>:,;\s]+@[^@<>:,;\s]+\.[^@<>:,;\s]+$/.test(value.trim())) found.add(normalize(value));
              }
            }
            if (found.size > 1) break;
            const email = [...found][0];
            if (email && email === previous) { senderEmail = email; break; }
            previous = email;
          }
        } finally {
          for (const type of ["pointerout", "pointerleave", "mouseout", "mouseleave"]) fire(type);
        }
      }
    }
  } catch { /* The user can enter a sender manually. */ }
  return { text, by, senderEmail };
}

async function selected(tab, fallbackText) {
  let job = { text: fallbackText, by: "", senderEmail: "" };
  try {
    const results = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: readSelection });
    for (const { result: v } of results) {
      if (!v?.text?.trim()) continue;
      if (v.text.trim().length > job.text.trim().length ||
          (v.text.trim() === job.text.trim() && !job.by && !job.senderEmail)) job = v;
    }
  } catch { /* pages we can't read: use the right-click selection */ }
  return { ...job, text: job.text.trim() };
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
