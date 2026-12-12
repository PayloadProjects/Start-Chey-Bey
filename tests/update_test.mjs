// After an update, the next visit shows the new version, though the browser may keep every file for 10 minutes: node tests/update_test.mjs
// Uses ports 8207, 8208 and 9407.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { sleep, start } from "./chrome.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), TYPES = { html: "text/html", js: "text/javascript", css: "text/css" };
const files = ["js", "js/gen"].flatMap(d => readdirSync(ROOT + d).filter(f => f.endsWith(".js")).map(f => `${d}/${f}`)).filter(f => f !== "js/start.js");
const listed = readFileSync(ROOT + "js/start.js", "utf8").match(/"(?:js|static)\/[^"]+"/g).map(x => x.slice(1, -1));
assert.deepEqual(listed.sort(), [...files, "static/app.css"].sort());  // a new file has to be added to js/start.js

let old = true, direct = false, full = 0;
createServer((q, a) => {  // like GitHub Pages: keep it 10 minutes, with a fingerprint to check it by
  const path = new URL(q.url, "http://x").pathname.slice(1) || "index.html";
  let body;
  try { body = readFileSync(ROOT + path, "utf8"); } catch { return a.writeHead(404).end(); }
  if (path === "js/gen/templates.js" && old) body = body.replaceAll("Google Chat shortcut", "The old version");
  if (path === "index.html" && direct) body = body.replace("js/start.js", "js/main.js");
  const head = { "Content-Type": TYPES[path.split(".").pop()] || "text/plain", "Cache-Control": "max-age=600", ETag: `"${createHash("sha1").update(body).digest("hex")}"` };
  if (q.headers["if-none-match"] === head.ETag) return a.writeHead(304, head).end();
  if (path.startsWith("js/")) full++;
  a.writeHead(200, head).end(body);
}).listen(8208, "127.0.0.1");

const { send, ev, until, click, done, errors } = await start({ port: 8207, before: "delete window.showOpenFilePicker" });
const app = `document.getElementById("app").contentDocument`;
const visit = async page => {  // a new visit, not a reload: the browser may use what it kept
  await send("Page.navigate", { url: "about:blank" }); await sleep(300);
  await send("Page.navigate", { url: "http://localhost:8208/" + page });
  await until(`[...document.querySelectorAll("button")].some(b => /Start new jobs|Start without/.test(b.textContent))`);
  if (await ev(`return [...document.querySelectorAll("button")].some(b => b.textContent.includes("Start new jobs"))`)) await click("Start new jobs");
  await click("Start without"); await until(`${app}?.querySelector("nav")`);
  await ev(`document.getElementById("app").src = "app/?view=settings"`); await until(`${app}?.body?.innerText.includes("Your jobs")`);
  return ev(`return ${app}.body.innerText.includes("Google Chat shortcut") ? "new" : "old"`);
};
direct = true;
assert.equal(await visit("?1"), "old"); old = false;
assert.equal(await visit("?2"), "old"); console.log("1 without the check, the old version stays after an update");
direct = false; full = 0;
assert.equal(await visit("?3"), "new"); assert.equal(full, 3);  // start.js and the demo for the first time, and the changed pages
console.log("2 with it the next visit is the new version, and only what changed is downloaded");
full = 0; assert.equal(await visit("?4"), "new"); assert.equal(full, 0);
assert.deepEqual(errors, []);
console.log("Updates show up right away.");
await done(0);
