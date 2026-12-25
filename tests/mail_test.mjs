// The browser version's side of tests/mail_test.py.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { Checker, Gmail, SignInNeeded, buildMime, toEmail } from "../js/gmail.js";
import { xlsx } from "../js/docx.js";
import { Pipeline, emailId, newDb } from "../js/pipeline.js";

const dir = process.argv[2], mails = JSON.parse(readFileSync(dir + "/in.json", "utf8")), emails = [];
for (const m of mails) { const e = toEmail(m); emails.push({ ...e, id: await emailId(e) }); }
const file = Uint8Array.from({ length: 256 * 40 }, (_, i) => i % 256);
const mime = buildMime({ cc: "copy@example.com", from: "me@example.com", to: "tester@example.com\r\nBcc: evil@example.com", subject: "Re: Java Developer – Dallas 日本語 and a subject long enough to need more than one line ✓",
  body: "Hi Priya,\n\nThanks – Sam ✓\n", original: emails[0], file, filename: "Sam Résumé.docx" });
writeFileSync(dir + "/out.xlsx", Buffer.from(await xlsx([{ name: "One & two", columns: [{ label: "A" }, { label: "B" }], rows: [["=1+1 <x>", 5]] }]).arrayBuffer()));
writeFileSync(dir + "/out.json", JSON.stringify({ emails, mime }));

for (const cc of ["a@example.com,bad", "x@y.com\r\nBcc: theft@test.com", "invalid", "a@example.com;"]) {
  assert.throws(() => buildMime({ cc }), /valid Cc/);
}

// ---------- A pretend Gmail ----------
const timer = globalThis.setTimeout;
globalThis.setTimeout = (f, ms) => timer(f, Math.min(ms, 5));  // no real waiting
let calls = [], answer;
globalThis.fetch = async (url, init = {}) => { calls.push({ url: String(url).split("/me/")[1], ...init }); return answer(calls[calls.length - 1], calls.length); };
const res = (status, data) => new Response(JSON.stringify(data), { status });
const auth = () => ({ ok: true, token: "t", address: "me@example.com", drop() { this.ok = false; } });
const message = { to: "tester@example.com", subject: "Re: Java Developer – Dallas, TX", body: "x", original: { ...emails[0] }, resume: { id: "a/Resume.docx", bytes: async () => file } };
const fresh = a => { calls = []; answer = a; return new Gmail(auth(), () => "me@example.com"); };

let g = fresh(() => { throw new TypeError("network"); });
await assert.rejects(g.deliver(message, true), /Check Drafts and Sent/);
assert.equal(calls.length, 1, "an email is never sent again after an unclear failure");
g = fresh(() => res(500, { error: { message: "Backend" } }));
await assert.rejects(g.deliver(message, true), /Backend/);
assert.equal(calls.length, 1);
g = fresh((c, n) => n === 1 ? res(404, { error: { message: "Requested entity was not found." } }) : res(200, { id: "d" }));
await g.deliver(message, false);
assert.deepEqual(calls.map(c => [c.url, "threadId" in JSON.parse(c.body).message]), [["drafts", true], ["drafts", false]]);
g = fresh(() => res(200, {}));
await g.deliver({ ...message, subject: "Something else" }, false);
assert.equal("threadId" in JSON.parse(calls[0].body).message, false, "a new subject starts a new conversation");
g = fresh((c, n) => n < 3 ? res(403, { error: { message: "Quota", errors: [{ reason: "rateLimitExceeded" }] } }) : res(200, { messages: [{ id: "1" }] }));
assert.deepEqual(await g.list(30), ["1"]);
g = fresh(() => res(401, {}));
await assert.rejects(g.list(30), SignInNeeded);
assert.equal(g.auth.ok, false);
g = fresh(() => res(403, { error: { message: "x", errors: [{ reason: "accessNotConfigured" }] } }));
await assert.rejects(g.list(30), /isn't turned on/);
assert.equal(calls.length, 1);

// ---------- Checking: every email once, and test mode always wins ----------
const db = newDb();
Object.assign(db.settings, { gmail_address: "me@example.com", test_recipient: "tester@example.com", candidate_name: "Sam Example", auto_check: false });
const app = new Pipeline(db);
app.setResumes([{ id: "Resume.docx", name: "Resume", text: "Senior Java Developer\nJava, Spring Boot, AWS", bytes: async () => file }]);
const job = { id: "j", threadId: "t", internalDate: "0", payload: { mimeType: "text/plain", headers: [{ name: "From", value: "Priya Rao <priya@vendor.com>" }, { name: "Subject", value: "Java Developer - Dallas, TX" }, { name: "Message-ID", value: "<j@v>" }, { name: "Date", value: "Tue, 8 Dec 2026 10:00:00 -0600" }],
  body: { data: btoa("Job Title: Java Developer\nLocation: Dallas, TX\nSkills: Java, AWS") } } };
let broken = true;
g = fresh(c => c.url.startsWith("messages?") ? res(200, { messages: [{ id: "bad" }, { id: "j" }] }) : /^messages\/bad/.test(c.url) ? (broken ? res(400, { error: { message: "odd" } }) : res(404, { error: {} })) : res(200, job));
const said = [], checker = new Checker(app, g, { onDone: (t, bad) => said.push([t, !!bad]) });
await checker.check(true);
assert.deepEqual(said.pop(), ["Gmail said: odd", true]);
broken = false;
await checker.check(true);
assert.equal(app.byStatus("pending_review").length, 1);
assert.deepEqual(Object.keys(db.gmail_seen).sort(), ["bad", "j"]);
calls = [];
await checker.check(true);
assert.equal(calls.length, 1, "emails already read aren't fetched again");

const [item] = app.byStatus("pending_review"), sent = [];
const go = to => app.approve(item.message_id, item.reply_subject, item.reply_body, to, async m => { sent.push(m.to); });
db.settings.test_recipient = "";
await assert.rejects(go(item.reply_to), /test address/);
db.settings.test_recipient = "tester@example.com";
await assert.rejects(go("a@b.com, c@d.com"), /valid email/);
await Promise.allSettled([go(item.reply_to), go(item.reply_to)]);  // a double click
assert.deepEqual(sent, ["tester@example.com"]);
assert.equal(item.status, "drafted");
assert.equal(item.reply_to, "priya@vendor.com");
checker.stop();


// Parse both API payload shapes. Test mode must strip even a forged Cc submitted by a client.
for (const send of [false, true]) {
  for (const test of [false, true]) {
    const p = new Pipeline(newDb("me@example.com"));
    p.setResumes([message.resume].map(r => ({ ...r, name: "Resume", text: "Java Developer" })));
    const id = await p.addFromChat("Java Developer in Dallas. Apply to jobs@example.com with resume.");
    p.settings.send_enabled = send;
    p.settings.test_mode = test;
    const api = fresh(() => res(200, {}));
    await p.approve(id, "Application", "Hello", "jobs@example.com", (m, live) => api.deliver(m, live), "copy@example.com,second@example.com");
    const request = JSON.parse(calls[0].body);
    const headers = Buffer.from((send ? request : request.message).raw, "base64url").toString().split("\r\n\r\n")[0];
    assert.equal(calls[0].url, send ? "messages/send" : "drafts");
    assert.ok(headers.includes(test ? "To: me@example.com" : "To: jobs@example.com"));
    assert.equal(/^Cc:/m.test(headers), !test);
    if (!test) assert.ok(headers.includes("Cc: copy@example.com, second@example.com"));
    assert.equal(p.get(id).reply_cc, test ? "" : "copy@example.com, second@example.com");
  }
}
