// Keeps the holes found in the December 2026 security check closed: node tests/security_test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { zip, docxText } from "../js/docx.js";
import { Checker, Gmail, WrongAccount, toEmail } from "../js/gmail.js";
import { Pipeline, hasData, newDb, readDb, sameAccount } from "../js/pipeline.js";
import { Routes } from "../js/routes.js";

const site = new URL("../", import.meta.url), host = { seq: () => 0, nonce: () => "n".repeat(20), pageInfo: () => ({ folder: { name: "", ignored: [] }, resume_rows: [], account: "", store_info: "" }) };
const EVIL = `<img src=x onerror=alert(1)>'"><script>alert(1)</script>`;
const email = (over = {}) => ({ id: "a".repeat(16), from: "Joe <joe@vendor.com>", reply_to: "", subject: "Java Developer - Dallas, TX", date: "Tue, 8 Dec 2026 10:00:00 -0600",
  message_id_header: "<a@v>", references: "", body: "Job Title: Java Developer\nLocation: Dallas, TX\nSkills: Java, AWS", ...over });
const file = change => { const d = newDb(); d.settings.test_recipient = "me@example.com"; change(d); return readDb(JSON.stringify(d)); };
const page = async (app, query) => (await new Routes(app, host, "/B", "").handle({ method: "GET", path: "/", query: new URLSearchParams(query) })).body;

// Test mode is on unless the file clearly says otherwise, and a test address is one plain address.
for (const v of [0, null, "", "false", undefined]) assert.equal(new Pipeline(file(d => { d.settings.test_mode = v; })).recipient("rec@vendor.com"), "me@example.com");
for (const v of ["me@example.com,thief@evil.com", "<thief@evil.com>", "me@example.com\r\nBcc: thief@evil.com", 5]) assert.equal(file(d => { d.settings.test_recipient = v; }).settings.test_recipient, "");
assert.equal(file(d => { d.settings.send_enabled = "yes"; }).settings.send_enabled, false);

// A jobs file can't bring in code or links of its own.
const row = { status: "sent", job: { edited: [] } };
for (const id of ["x'),alert(1),('", "__proto__", "<b>"]) assert.throws(() => readDb(JSON.stringify({ ...newDb(), emails: {} }).replace('"emails":{}', `"emails":{${JSON.stringify(id)}:{}}`)), /wasn't opened/);
for (const k of ["emails", "kv", "notes", "submissions"]) assert.throws(() => file(d => { d[k] = null; }), /wasn't opened/);
assert.equal(file(d => { d.emails["b".repeat(16)] = { ...row, gmail_link: "javascript:alert(1)" }; }).emails["b".repeat(16)].gmail_link, "");
assert.equal({}.name, undefined);

// Text from an email is never part of the page's code, every script carries the password, and no code sits inside a tag.
const app = new Pipeline(file(() => {}));
await app.addEmail(email({ from: `"${EVIL}" <joe@constructor>`, subject: `Java Developer ${EVIL} - Dallas, TX`, body: email().body + `\nClient: ${EVIL}\nRate: ${EVIL}` }));
app.addNote(EVIL, EVIL);
for (const view of ["review", "chat", "sent", "submissions", "notes", "templates", "resumes", "skipped", "vendors", "settings"]) {
  const body = await page(app, "view=" + view);
  assert.ok(!body.includes("<img src=x"), view);
  for (const [tag] of body.matchAll(/<script\b[^>]*>/g)) assert.match(tag, /nonce="n{20}"|type="application\/json"/, view);
  assert.doesNotMatch(body.replace(/<script\b[^]*?<\/script>/g, ""), /<[a-z][^<>]*\son[a-z]+="/, view);
}

// An email made to be slow to read can't freeze the tab.
for (const type of ["text/plain", "text/html"]) for (const s of ["\n ", "\r", " ", "<", "<script", "<style>", "GC/"]) {
  const body = { data: Buffer.from(email().body + s.repeat(3e6 / s.length)).toString("base64url") }, start = Date.now();
  await new Pipeline(newDb()).addEmail({ ...email(), body: toEmail({ payload: { mimeType: type, headers: [], body } }).body });
  assert.ok(Date.now() - start < 10000, `${type} ${JSON.stringify(s)} took ${Date.now() - start} ms`);
}
const wide = zip({ "word/document.xml": '<w:document><w:body><w:tbl><w:tr><w:tc><w:tcPr><w:gridSpan w:val="999999999"/></w:tcPr><w:p><w:r><w:t>Java</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>' });
assert.match(await docxText(await wide.arrayBuffer()), /^Java/);

// The service worker: only the app's own pages can change anything, and pages run only their own scripts.
const on = {}, asked = [], ROOT = "https://site.example/App/";
class Channel { constructor() { this.port1 = {}; this.port2 = { reply: data => this.port1.onmessage({ data }) }; } }
const tab = { url: ROOT, postMessage(m, [port]) { asked.push(m); port.reply(m.method === "POST" ? { location: "/?view=settings" } : { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" }, body: "page", nonce: tab.nonce }); } };
const self = { location: ROOT + "sw.js", addEventListener: (k, f) => { on[k] = f; }, clients: { matchAll: async () => [tab] } };
vm.runInNewContext(readFileSync(new URL("sw.js", site), "utf8"), { self, URL, Response, MessageChannel: Channel, setTimeout, clearTimeout, fetch });
const visit = (path, method, referrer) => new Promise((ok, no) => on.fetch({ respondWith: p => p.then(ok, no), request: { url: ROOT + "app" + path, method, referrer, mode: "navigate", headers: new Headers({ "Content-Type": "application/x-www-form-urlencoded" }), formData: async () => new FormData(), text: async () => "" } }));
for (const from of ["", "https://evil.example/", "https://site.example/Other/", "https://site.example.evil.com/App/"]) assert.equal((await visit("/settings", "POST", from)).status, 403, from);
assert.equal(asked.length, 0);
assert.equal((await visit("/settings", "POST", ROOT + "app/?view=settings")).status, 303);
tab.nonce = "abcdefabcdefabcdef";
const csp = (await visit("/", "GET", "")).headers.get("Content-Security-Policy");
assert.match(csp, /script-src 'nonce-abcdefabcdefabcdef';/);
assert.match(csp, /frame-ancestors 'self'/);
tab.nonce = undefined;
assert.equal((await visit("/", "GET", "")).status, 503, "a tab from before an update is asked to reload");

// Each jobs file belongs to one Gmail account, and no other account's mail can get into it.
assert.ok(sameAccount("Jo.Hn+jobs@GoogleMail.com", "john@gmail.com"));
for (const [a, b] of [["abc@gmail.com", "123@gmail.com"], ["a.b@work.com", "ab@work.com"], ["", ""], [undefined, "a@b.com"], ["abc@gmail.com", "abc@gmail.com.evil.com"], ["abc@gmail.com", "abc@gmail.com@evil.com"]]) assert.ok(!sameAccount(a, b), `${a} ${b}`);
for (const v of ["abc", "<abc@gmail.com>", "a@b.com, c@d.com", "abc@gmail.com\r\nx", 5, null]) assert.equal(file(d => { d.settings.gmail_address = v; }).settings.gmail_address, "");
const ABC = "abc@gmail.com", OTHER = "123@gmail.com", mine = new Pipeline(newDb());
assert.throws(() => mine.claim(""), /which account/);
mine.claim(ABC); mine.claim("A.B.C@gmail.com");
assert.equal(mine.owner, ABC);
assert.throws(() => mine.claim(OTHER), /belongs to abc@gmail.com/);
assert.throws(() => mine.saveSettings({ gmail_address: OTHER }), /stays with/);
await new Routes(mine, { ...host, settingsChanged() {} }, "/B", "").handle({ method: "POST", path: "/settings", form: { gmail_address: OTHER, test_mode: "1", test_recipient: ABC } });
assert.equal(mine.owner, ABC, "the Settings form can't change the owner");
assert.deepEqual([newDb(OTHER).settings.gmail_address, newDb(OTHER).settings.test_mode, hasData(newDb(OTHER))], [OTHER, true, false]);
for (const change of [d => { d.emails["a".repeat(16)] = { status: "skipped" }; }, d => { d.gmail_seen.x = 1; }, d => d.notes.push({ id: 1 }), d => d.submissions.push({})]) assert.ok(hasData(file(change)));

const auth = { ok: true, token: "t", address: OTHER, drop() { this.ok = false; } }, before = JSON.stringify(mine.db);
let calls = 0, during = () => {};
globalThis.fetch = async url => { calls++; during(String(url)); return new Response(JSON.stringify(/messages\?/.test(url) ? { messages: [{ id: "m1" }, { id: "m2" }] }
  : { id: "m", payload: { mimeType: "text/plain", headers: [{ name: "From", value: "Joe <joe@vendor.com>" }, { name: "Subject", value: "Java Developer - Dallas, TX" }, { name: "Message-ID", value: "<" + url.split("messages/")[1].slice(0, 2) + ">" }], body: { data: btoa(email().body) } } })); };
const gmail = new Gmail(auth, () => mine.owner), checker = new Checker(mine, gmail), message = { to: ABC, subject: "x", body: "x", original: {}, resume: { id: "r.docx", bytes: async () => new Uint8Array(1) } };
await checker.check(true);
await assert.rejects(gmail.deliver(message, true), WrongAccount);
await assert.rejects(new Gmail(auth, () => "").list(30), WrongAccount, "nothing is read before a file has an owner");
assert.equal(calls, 0, "the wrong account is never even asked");
for (const at of [/messages\?/, /format=metadata/, /format=full/]) {  // the account changes while an answer is on its way
  auth.address = ABC; auth.ok = true; during = url => { if (at.test(url)) auth.address = OTHER; };
  await checker.check(true);
  assert.equal(JSON.stringify(mine.db), before, "nothing that was being read lands in the file: " + at);
}
auth.address = ABC; during = () => {};
await checker.check(true); checker.stop();
assert.equal(mine.byStatus("pending_review").length, 2, "its own account still works");

// After the page starts moving to another account, nothing more is written: not the jobs, not the backup.
globalThis.window = {};
const { Saver } = await import("../js/store.js"), wrote = [];
let finish;
const saver = new Saver({ save: () => new Promise(ok => { finish = () => ok(["list:notes"]); }) }, newDb(), { folder: { write: async () => { wrote.push("backup"); } } });
saver.changed();
const saving = saver.now(), copying = saver.backup();
await new Promise(r => setTimeout(r, 5));
saver.stopped = true; finish(); await saving; saver.store.save = async () => { wrote.push("jobs"); return []; };
saver.changed(); await saver.now(); await copying; await saver.backup();
assert.deepEqual(wrote, []);
console.log("The security checks pass.");
process.exit(0);
