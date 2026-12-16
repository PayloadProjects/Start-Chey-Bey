// Sends jobs from a pretend Google Chat to the site in real Chrome (no window opens), with the extension exactly as people download it:
//   node tests/extension_test.mjs
// The site's and Google Chat's real addresses are answered by this computer; nothing goes online. Not covered: the real Google Chat page,
// and pressing the shortcut itself (the test calls what the shortcut calls). Needs Chrome on a Mac, and port 8443 free.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:https";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { UNLOCK } from "./chrome.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), tmp = mkdtempSync(tmpdir() + "/extension-"), EXT = tmp + "/ext";
const SITE = "https://payloadprojects.github.io/Start-Chey-Bey/", CHAT = "https://chat.google.com/room";
execFileSync("unzip", ["-q", ROOT + "start-chey-bey-extension.zip", "-d", EXT]);
assert.deepEqual(readdirSync(EXT).sort(), readdirSync(ROOT + "extension").filter(f => f[0] !== ".").sort());
for (const f of readdirSync(EXT)) assert.equal(readFileSync(`${EXT}/${f}`, "utf8"), readFileSync(`${ROOT}extension/${f}`, "utf8"), `${f}: the download is older than extension/, see README`);

// ---------- Pretend internet ----------
const jd = n => `Java Developer ${n}\nLocation: Dallas, TX\nSkills: Java, AWS, Spring Boot\nSend resumes to joe${n}@vendor.com`;
const post = n => `<div data-name="Ravi Kumar">Ravi Kumar</div><pre id="j${n}">${jd(n)}</pre>`;
const TYPES = { html: "text/html", js: "text/javascript", css: "text/css", zip: "application/zip" };
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=test", "-keyout", tmp + "/key", "-out", tmp + "/cert"], { stdio: "ignore" });
let oldSite = false;  // true: the version from before the extension
const web = createServer({ key: readFileSync(tmp + "/key"), cert: readFileSync(tmp + "/cert") }, (q, a) => {
  const u = new URL(q.url, "https://" + q.headers.host), send = (body, type = "html") => a.writeHead(200, { "Content-Type": TYPES[type] || "text/plain", "Cache-Control": "no-store" }).end(body);
  if (u.host === "accounts.google.com") return send("", "js");
  if (u.host === "chat.google.com") return send([1, 2, 3, 4, 5].map(post).join("") + '<pre id="short">hi</pre>');
  if (u.host !== "payloadprojects.github.io" || !u.pathname.startsWith("/Start-Chey-Bey/")) return send("another site");
  const path = u.pathname.slice(16).replace(/(^|\/)$/, "$1index.html");
  try { let body = readFileSync(ROOT + path); if (oldSite && path === "js/main.js") body = String(body).replace("async fromChat(", "async before("); send(body, path.split(".").pop()); }
  catch { a.writeHead(404).end(); }
}).listen(8443, "127.0.0.1");

// ---------- Chrome ----------
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-pipe", "--enable-unsafe-extension-debugging", "--user-data-dir=" + tmp + "/profile",
  "--no-first-run", "--ignore-certificate-errors", "--host-resolver-rules=MAP * 127.0.0.1:8443", "about:blank"], { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
const done = code => { chrome.kill(); web.close(); process.exit(code); };
for (const k of ["uncaughtException", "unhandledRejection"]) process.on(k, e => { console.error(e); done(1); });
const answers = new Map(), errors = [];
let n = 0, rest = "";
chrome.stdio[4].on("data", d => {
  const parts = (rest + d).split("\0"); rest = parts.pop();
  for (const m of parts.map(p => JSON.parse(p))) {
    if (m.id) answers.get(m.id)(m);
    else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === "Page.javascriptDialogOpening") cdp("Page.handleJavaScriptDialog", { accept: true }, m.sessionId);
  }
});
const cdp = (method, params = {}, sessionId) => new Promise((ok, no) => {
  answers.set(++n, m => m.error ? no(Error(method + ": " + m.error.message)) : ok(m.result));
  chrome.stdio[3].write(JSON.stringify({ id: n, method, params, sessionId }) + "\0");
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function run(session, code) {
  const r = await cdp("Runtime.evaluate", { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }, session);
  if (r.exceptionDetails) throw Error(code + "\n" + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
}
async function until(session, test) {
  for (let i = 0; i < 100; i++) { if (await run(session, `return !!(${test})`).catch(() => false)) return; await sleep(100); }
  throw Error(`never: ${test}\n${await run(session, "return location.href+'\\n'+document.body.innerText+'\\n'+(document.getElementById('app')?.contentDocument?.body?.innerText||'')").catch(e => e)}\n${errors.join("\n")}`);
}
const targets = async () => (await cdp("Target.getTargets")).targetInfos;
const attach = async id => { const { sessionId } = await cdp("Target.attachToTarget", { targetId: id, flatten: true }); await cdp("Runtime.enable", {}, sessionId); return sessionId; };
const nofiles = UNLOCK + "delete window.showOpenFilePicker";  // jobs kept inside the browser: no file question to answer
async function open(url) {
  const { targetId } = await cdp("Target.createTarget", { url: "about:blank" }), s = await attach(targetId);
  await cdp("Page.enable", {}, s);
  await cdp("Page.addScriptToEvaluateOnNewDocument", { source: nofiles }, s);
  await cdp("Page.navigate", { url }, s);
  await until(s, `location.href.startsWith(${JSON.stringify(url)}) && document.readyState==="complete"`);
  return Object.assign(new String(s), { target: targetId });
}
const close = async t => { await cdp("Target.closeTarget", { targetId: t.target }); await sleep(300); };
const reload = async t => { await cdp("Page.reload", {}, t + ""); await sleep(500); };
const page = t => t + "";

const chat = await open(CHAT);
const { id: extension } = await cdp("Extensions.loadUnpacked", { path: EXT });
let worker;
for (let i = 0; i < 50 && !worker; i++) { await sleep(100); worker = (await targets()).find(t => t.type === "service_worker" && t.url.includes(extension)); }
const ext = await attach(worker.targetId);
const inExt = code => run(ext, code);
/** Selects post n in Google Chat and does what the shortcut does. Says which tab is in front afterwards. */
async function press(id) {
  await cdp("Target.activateTarget", { targetId: chat.target });
  await run(page(chat), `document.getElementById("job-replies-toast")?.remove(); getSelection().removeAllRanges(); ${id ? `getSelection().selectAllChildren(document.getElementById("${id}"))` : ""}`);
  await inExt(`const [t]=await chrome.tabs.query({url:"${CHAT}*"}); await send(t,"")`);
  await sleep(300);
  return inExt("const [t]=await chrome.tabs.query({active:true,lastFocusedWindow:true}); return t?.url || t?.pendingUrl");
}
const toast = () => run(page(chat), `return document.getElementById("job-replies-toast")?.textContent || ""`);
const queued = () => inExt("return (await waiting()).length");
const app = `document.getElementById("app").contentDocument`;
const click = async (t, text) => { const b = `[...document.querySelectorAll("button")].find(b=>!b.disabled&&b.offsetParent&&b.textContent.includes("${text}"))`; await until(page(t), b); await run(page(t), b + ".click()"); };
const has = (t, n) => until(page(t), `${app}?.body?.innerText.includes("Java Developer ${n}") && ${app}.defaultView.location.hash.startsWith("#job-chat-")`);
/** What is in the jobs file, saved inside the browser. */
const saved = t => run(page(t), `await new Promise(r=>setTimeout(r,1500)); const st=await import(location.origin+"/Start-Chey-Bey/js/store.js"); return new st.Jobs(await st.recall("file")).all()`);

// ---------- Checks ----------
assert.equal(await press(""), CHAT); assert.match(await toast(), /Select the job description first/); console.log("1 nothing selected: stays in Chat and says so");

assert.ok((await press("j1")).startsWith(SITE)); assert.equal(await queued(), 1);  // no site tab: it opens one
const auto = (await targets()).find(t => t.type === "page" && t.url.startsWith(SITE));
assert.ok(auto); await cdp("Target.closeTarget", { targetId: auto.targetId }); await sleep(300);
const site = await open(SITE);
await until(page(site), `!document.getElementById("start-job").hidden`); assert.equal(await queued(), 1);
await click(site, "Start new jobs"); await click(site, "Start without resumes");
await has(site, 1); await sleep(300); assert.equal(await queued(), 0); console.log("2 site closed: it opens, the job waits, and is added once the jobs file is open");

const card = () => run(page(site), `const f=document.getElementById("app"), l=new Promise(r=>f.addEventListener("load",r,{once:true})); f.src="app/?view=chat&x="+Math.random(); await l; return !f.contentDocument.getElementById("shortcut").hidden`);
assert.equal(await card(), false);  // it works, so the steps aren't offered any more
assert.equal(await press("j2"), SITE); await has(site, 2); console.log("3 site open: switches there and opens the job");
assert.equal(await press("j2"), CHAT); assert.match(await toast(), /already/i); console.log("4 a repeat: stays in Chat and says so");
assert.equal(await press("short"), CHAT); assert.match(await toast(), /too short/); console.log("5 an error: stays in Chat and says so");

const second = await open(SITE), demo = await open(SITE + "?demo"), setup = await open(SITE + "extension.html"), other = await open("https://payloadprojects.github.io/PayloadFormatter/");
for (const t of [second, demo]) await until(page(t), `document.getElementById("start-error").textContent.includes("already open")`);  // the demo too: it would answer for the real one
assert.equal(await press("j3"), SITE); await has(site, 3);
console.log("6 second tab, demo, setup page and other projects are passed over");
for (const t of [second, demo, setup, other]) await close(t);

await reload(site); await until(page(site), `document.querySelector('[data-do="go"]')`);
assert.equal(await press("j4"), SITE); assert.equal(await queued(), 1); await press("j4"); assert.equal(await queued(), 1);
await click(site, "Start without resumes"); await has(site, 4); console.log("7 start screen: the job waits for your click, and only once");

oldSite = true; await reload(site);
assert.equal(await press("j5"), SITE); await until(page(site), `document.getElementById("job-replies-toast")?.textContent.includes("Reload this page")`); assert.equal(await queued(), 1);
oldSite = false; await reload(site); await click(site, "Start without resumes"); await has(site, 5); console.log("8 an older open page asks for a reload, then the job is added");

const db = await saved(site), jobs = Object.values(db.emails);
assert.equal(jobs.length, 5); assert.ok(jobs.every(d => d.source === "chat" && d.shared_by === "Ravi Kumar" && d.status === "pending_review")); assert.equal(db.settings.test_mode, true);
console.log("9 five jobs saved once each, with who shared them, and test mode still on");

// Another website: it holds the site's window, but can't reach in, and a message does nothing
const evil = await open("https://evil.example/");
await cdp("Runtime.evaluate", { expression: `window.w=open(${JSON.stringify(SITE)})`, userGesture: true }, page(evil)); await sleep(1500);
assert.equal(await run(page(evil), `try { w.JR.fromChat({text:"x".repeat(99)}); return "in" } catch (e) { return e.name }`), "SecurityError");
assert.equal(await run(page(evil), `return typeof chrome.runtime?.sendMessage`), "undefined");
await run(page(site), `for (const m of ["ready",{jr:"add",text:"x".repeat(99)},{jr:"request",method:"POST",path:"/chat/add",form:{text:"x".repeat(99)}}]) postMessage(m,"*")`);
assert.equal(Object.keys((await saved(site)).emails).length, 5); console.log("10 another website can't add a job");

assert.deepEqual(errors.filter(e => !/already open in another tab/.test(e)), []);
console.log("The extension works with the site.");
done(0);
