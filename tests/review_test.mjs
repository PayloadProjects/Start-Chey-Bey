import assert from "node:assert/strict";
import { Pipeline, newDb, checkedCc } from "../js/pipeline.js";
import { Routes } from "../js/routes.js";
import { protect, unlockCopy } from "../js/copies.js";

const password = "example long passphrase", plain = JSON.stringify({ note: "नमस्ते".repeat(20000) });
const copy = await protect(plain, password);
assert.notEqual(copy, await protect(plain, password));
assert.equal(await unlockCopy(copy, () => password), plain);
assert.equal(await unlockCopy(plain, assert.fail), plain);
await assert.rejects(unlockCopy(copy, () => "incorrect password"), /Incorrect password/);
await assert.rejects(unlockCopy(copy, () => null), { name: "AbortError" });
await assert.rejects(protect(plain, "short"), /12 characters/);
const damaged = JSON.parse(copy);
damaged.data = (damaged.data[0] === "A" ? "B" : "A") + damaged.data.slice(1);
await assert.rejects(unlockCopy(JSON.stringify(damaged), () => password), /damaged/);

const app = new Pipeline(newDb("test@example.com"));
const resume = (id, text, sha256) => ({ id, text, sha256, name: id });
assert.throws(() => new Routes(app, {}).saveSettings({ default_cc: "a@x.com,bad" }), /valid Cc/);
assert.equal(checkedCc("a@x.com,B@y.com, A@x.com, jobs@z.com", "jobs@z.com"), "a@x.com, B@y.com");
app.settings.chat_contacts = "Ravi Kumar = ravi@example.com";
assert.equal(app.defaultCc({source:"chat", shared_by:"ravi kumar"}), "ravi@example.com");
app.settings.default_cc = "recruiter@example.com";
assert.equal(app.defaultCc({ source: "email", reply_to: "Recruiter@example.com" }), "");
assert.equal(app.defaultCc({ source: "chat", shared_by: "Ravi" }), "");
const java = resume("java/me.docx", "Java Developer\nExperience\nJava Spring Boot AWS", "one");
const web = resume("web/me.docx", "Frontend Developer\nExperience\nReact JavaScript Angular", "two");
app.setResumes([web, java]);
const chats = new Pipeline(newDb("owner@example.com"));
chats.settings.chat_contacts = app.settings.chat_contacts;
for (const [header, expected] of [["Ravi Kumar, 10:32 AM", "ravi@example.com"], ["Ravi Kumar <actual@example.com>, 10:32 AM", "actual@example.com"]]) {
  const chat = chats.get(await chats.addFromChat(header + "\nJava Developer in Dallas. Send resume to jobs@example.com"));
  assert.equal(chat.reply_to, "jobs@example.com");
  assert.equal(chats.defaultCc(chat), expected);
}
const id = await app.addFromChat("Java Developer\nRequired Java Spring Boot AWS\nApply to jobs@example.com");
const item = app.get(id);
assert.equal(item.resume_path, java.id);
app.chooseResume(id, java.id);
const state = () => app.reviewState(app.get(id));
let deliveries = 0;
const routes = new Routes(app, { deliver: async () => deliveries++, saveNow: async () => {} });
const submit = review_state => routes.handle({ method: "POST", path: "/item/" + id + "/approve", fetch: true,
  query: new URLSearchParams(), form: { review_state, to: "jobs@example.com", subject: "Application", body: "Hello" } });
const initial = state();
app.setResumes([web]);
assert.equal(app.resumeFor(app.get(id)).missing, true);
assert.equal((await submit(initial)).status, 400);
app.setResumes([web, { ...java, sha256: "changed" }]);
assert.equal((await submit(initial)).status, 400);
const draft = state();
app.settings.send_enabled = true;
assert.equal((await submit(draft)).status, 400);
assert.equal(deliveries, 0);
assert.equal((await submit(state())).status, 200);
assert.equal(deliveries, 1);
console.log("Encrypted copies, ranking, missing files and stale approvals pass.");

const retry = "Senior developer in Florida. Send your resume to recruiter@example.com";
const pendingId = await chats.addFromChat(retry);
chats.save(pendingId, { reply_subject: "Keep my edit" });
assert.equal(await chats.addFromChat(retry, "Alex", "alex@example.org"), pendingId);
assert.equal(chats.defaultCc(chats.get(pendingId)), "alex@example.org");
assert.equal(chats.get(pendingId).reply_subject, "Keep my edit");
await assert.rejects(chats.addFromChat(retry, "Pat", "pat@example.org"));
assert.equal(chats.defaultCc(chats.get(pendingId)), "alex@example.org");
