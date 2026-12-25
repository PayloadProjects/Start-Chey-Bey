// Real Chrome for a test, with no window: start() serves the site, opens it and gives back what a test needs. Needs Chrome on a Mac.
import { execSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

export const sleep = ms => new Promise(r => setTimeout(r, ms));
/** Runs before each page: the passcode screen (js/lock.js) counts as passed. */
export const UNLOCK = `try { localStorage.setItem("lock", "${readFileSync(new URL("../js/lock.js", import.meta.url), "utf8").match(/HASH = "(\w+)"/)[1]}"); } catch {}\n`;
export async function start({ port, before = "", locked = false }) {
  const site = fileURLToPath(new URL("..", import.meta.url)), profile = mkdtempSync(tmpdir() + "/pages-"), errors = [], wait = {};
  const web = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", site], { stdio: "ignore" });
  const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--remote-debugging-port=${port + 1200}`, "--user-data-dir=" + profile, "--no-first-run", "--window-size=1280,900", "about:blank"], { stdio: "ignore" });
  const done = async code => { web.kill(); const gone = new Promise(r => chrome.on("exit", r)); chrome.kill(); await Promise.race([gone, sleep(5000)]); process.exit(code); };
  for (const k of ["uncaughtException", "unhandledRejection"]) process.on(k, e => { console.error(e, errors.join("\n")); done(1); });
  let tab, n = 0;
  for (let i = 0; i < 60 && !tab; i++) { await sleep(250); try { tab = (await (await fetch(`http://127.0.0.1:${port + 1200}/json`)).json()).find(x => x.type === "page"); } catch { /* not up yet */ } }
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(r => { ws.onopen = r; });
  const send = (method, params = {}) => new Promise(r => { wait[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) wait[m.id](m);
    else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === "Page.javascriptDialogOpening") send("Page.handleJavaScriptDialog", { accept: true });
  };
  const ev = async code => {
    const r = await send("Runtime.evaluate", { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.result?.exceptionDetails) throw Error(code.slice(0, 500) + "\n" + r.result.exceptionDetails.exception?.description);
    return r.result?.result?.value;
  };
  const until = async (test, tries = 150) => {
    for (let i = 0; i < tries; i++) { if (await ev(`return !!(${test})`).catch(() => false)) return; await sleep(100); }
    throw Error(`never: ${test}\n${await ev("return document.body.innerText + '\\n---\\n' + (document.getElementById('app')?.contentDocument?.body?.innerText || '').slice(0, 1500)")}`);
  };
  const button = text => `[...document.querySelectorAll("button")].find(b => !b.disabled && b.offsetParent && b.textContent.includes(${JSON.stringify(text)}))`;
  const click = async text => { await until(button(text)); await ev(button(text) + ".click()"); };
  const go = async path => { await send("Page.navigate", { url: "about:blank" }); await sleep(200); await send("Page.navigate", { url: `http://localhost:${port}${path}` }); await until(`location.port === "${port}" && document.readyState === "complete"`); };
  const processMB = () => Math.round(Math.max(...execSync("ps -axo rss,command").toString().split("\n").filter(l => l.includes(profile) && l.includes("--type=renderer")).map(l => parseInt(l, 10) / 1024)));
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: (locked ? "" : UNLOCK) + before });
  return { send, ev, until, click, go, done, errors, processMB };
}
