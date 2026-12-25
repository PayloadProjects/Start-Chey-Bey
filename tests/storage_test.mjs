// Where the jobs are kept: the browser's database and the backup folder, in real Chrome: node tests/storage_test.mjs
// Every change is saved and read back, a backup comes back as it was, a tampered one is refused, and a half-finished one does no harm.
// The folders are in the browser's private storage, so the browser's own folder questions aren't covered. Uses ports 8167 and 9367.
import assert from "node:assert/strict";
import { start } from "./chrome.mjs";

const { ev, until, click, go, done, errors } = await start({ port: 8167, before: `if (window.top === window.self) {
  window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle(localStorage.getItem("pick"), { create: true });
}` });
await go("/config.js");
await ev(`const P = await import("/js/pipeline.js"), st = await import("/js/store.js"), { Routes } = await import("/js/routes.js"), { Backup } = await import("/js/backup.js"), py = await import("/js/py.js");
  const root = await navigator.storage.getDirectory();
  const sorted = v => Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => [k, sorted(v[k])])) : v;
  const T = window.T = { P, st, Backup, py, root, text: ({ saved, ...db }) => JSON.stringify(sorted(db)) };
  T.same = (a, b, what) => { const x = T.text(a), y = T.text(b); if (x !== y) { let i = 0; while (x[i] === y[i]) i++; throw new Error(what + ": ..." + x.slice(Math.max(0, i - 120), i + 80) + " <> " + y.slice(Math.max(0, i - 40), i + 80)); } };
  T.mail = i => ({ from: "Rec" + i + " <r" + i + "@vendor" + i + ".com>", reply_to: "", subject: "Java Developer " + i + " - Dallas, TX", date: new Date(Date.now() - i * 36e5).toUTCString(), message_id_header: "<" + i + "@v>",
    references: "", body: "Job Title: Java Developer " + i + "\\nLocation: Dallas, TX\\nSkills: Java, AWS, Kafka\\nPhone: 469-555-" + String(1000 + i) });
  T.make = async (owner, n) => { const p = new P.Pipeline(P.newDb(owner)); for (let i = 0; i < n; i++) await p.addEmail(T.mail(i)); p.addNote("note of " + owner, "text"); return p.db; };
  T.dir = name => root.getDirectoryHandle(name, { create: true });
  T.read = async (dir, name) => JSON.parse(await (await (await dir.getFileHandle(name)).getFile()).text());
  T.put = async (dir, name, data) => { const w = await (await dir.getFileHandle(name, { create: true })).createWritable(); await w.write(typeof data === "string" ? data : JSON.stringify(data)); await w.close(); };
  T.copy = async (from, to) => { const b = await T.dir(to); for await (const [n, h] of (await T.dir(from)).entries()) await T.put(b, n, await (await h.getFile()).text()); return b; };
  // someone who edits a backup by hand and makes the fingerprints right again
  T.edit = async (dir, slot, fn) => { const index = await T.read(dir, "index.json"), f = index.files[slot], x = await T.read(dir, f.name); fn(x, index); const t = JSON.stringify(x); await T.put(dir, f.name, t); f.hash = await py.hex("SHA-256", t); await T.put(dir, "index.json", index); };
  T.refused = async (dir, what) => { try { await new Backup(dir).read(); } catch (e) { if (!what.test(e.message)) throw new Error("wrong reason: " + e.message); return; } throw new Error("opened: " + what); };
  // an open app: jobs, saver, pages
  T.open = async (file, dir) => {
    const store = new st.Jobs(file), got = await store.load(), o = { store, texts: {} };
    const saver = o.saver = new st.Saver(store, got.db, { todo: got.todo, folder: dir && new Backup(dir, store, got.state, got.next), onBackup: e => { o.error = e; } });
    const app = o.app = new P.Pipeline(got.db, saver.changed); app.texts = ids => store.texts(ids);
    app.setResumes([{ id: "a.docx", name: "a", text: "Java Kafka" }, { id: "b.docx", name: "b", text: "Java AWS" }]);
    const host = { seq: () => 0, nonce: () => "n", status: () => ({}), settingsChanged() {}, checkGmail: () => "", pageInfo: () => ({ folder: {}, resume_rows: [], account: "", owner: "", store_info: "" }),
      async deliver() {}, async saveNow() { o.want(); await saver.now(); }, renameResume(id, name) { app.db.resumes[id] = { name }; app.changed(); }, forgetResume(id) { delete app.db.resumes[id]; app.changed(); } };
    const routes = new Routes(app, host, "/app", location.origin);
    o.get = async path => { const u = new URL(path, "http://x"); return routes.handle({ method: "GET", path: u.pathname, query: u.searchParams }); };
    // what should be kept: memory, with the long texts it had before it gave them back
    o.want = () => { const db = structuredClone(app.db); for (const [id, r] of Object.entries(db.emails)) {
      if (P.hasTexts(r)) o.texts[id] = P.apart(r, db.bodies[id])[1]; const { body, ...whole } = P.together(r, o.texts[id]); db.emails[id] = whole; if (body !== undefined) db.bodies[id] = body; } return db; };
    o.post = async (path, form = {}, body = null) => { const r = await routes.handle({ method: "POST", path, query: new URLSearchParams(), form, json: body, fetch: true });
      if (r.status >= 400 || /error=/.test(r.location || "")) throw new Error(path + ": " + (r.body || r.location)); const want = o.want(); await saver.now(); T.same(await new st.Jobs(file).all(), want, "after " + path); return r; };
    const all = await store.all(); for (const [id, r] of Object.entries(all.emails)) o.texts[id] = P.apart(r, all.bodies[id])[1];
    return o;
  };`);

// 1. every change the pages can make is in the database afterwards, and nothing else changed
await ev(`const { st, P } = T, db = await T.make("abc@gmail.com", 30); db.settings.candidate_name = "A"; db.settings.test_recipient = "abc@gmail.com";
  await new st.Jobs("one").fill(db); const o = window.o = await T.open("one"), ids = o.app.byStatus("pending_review").map(r => r.message_id), post = o.post;
  await post("/item/" + ids[0] + "/details", { client: "x", end_client: "Bank", location: "Austin, TX" });
  await post("/item/" + ids[0] + "/skills", { add: "Spring Boot" }); await post("/item/" + ids[0] + "/skills", { remove: "Kafka" });
  await post("/item/" + ids[0] + "/resume-choice", { resume_id: "b.docx" });
  await post("/templates/add", { name: "Mine", body: "Hi, yes." }); const t = o.app.templates.all?.().at(-1).id || o.app.db.kv.templates.at?.(-1)?.id; if (t) await post("/item/" + ids[1] + "/template", { template_id: String(t) });
  await post("/settings", { candidate_name: "New Name", candidate_phone: "1", candidate_email: "abc@gmail.com", test_recipient: "abc@gmail.com", test_mode: "1", days_back: "5" });
  await post("/jobs/read", {}, { ids: ids.slice(0, 5), read: true }); await post("/jobs/read", {}, { ids: ids.slice(0, 2), read: false });
  for (const id of ids.slice(0, 4)) await post("/item/" + id + "/approve", { review_state: o.app.reviewState(o.app.get(id)), subject: "Re: x", body: "My answer " + id, to: "r@v.com" });
  if (o.app.db.emails[ids[0]].reply_body !== undefined || o.app.db.emails[ids[0]].job.job_description !== undefined || o.app.db.emails[ids[5]].job.job_description === undefined) throw new Error("only waiting jobs keep their texts in memory");
  await post("/item/" + ids[0] + "/details", { end_client: "Other" }); await post("/item/" + ids[0] + "/skills", { add: "Docker" }); await post("/item/" + ids[0] + "/submission");
  await post("/submission/" + ids[0], { dl_shared: "yes", client: "C" }); await post("/item/" + ids[1] + "/submission"); await post("/submission/" + ids[1] + "/remove");
  for (const id of ids.slice(4, 8)) await post("/item/" + id + "/reject"); await post("/jobs/delete", {}, { ids: ids.slice(4, 6) }); await post("/jobs/delete", {}, { ids: ids.slice(4, 5), undo: true });
  await post("/chat/add", { text: "Job Title: Scala Developer\\nLocation: Reston, VA\\nEnd client: Bank\\nSend resumes to joe@vendor.com\\nSkills: Scala, Spark and five years of experience with data", shared_by: "Ann" });
  const chat = Object.values(o.app.db.emails).find(r => r.source === "chat").message_id; await post("/item/" + chat + "/shared-by", { name: "Bob" }); await post("/people/rename", { old: "Bob", new: "Cy" });
  await post("/notes/add", { title: "n", body: "b", message_id: ids[0] }); const n = o.app.db.notes.at(-1).id; await post("/notes/" + n, { title: "n2", body: "c" }); await post("/notes/" + n + "/delete");
  await post("/vendors/rename", {}, { key: "vendor9.com", name: "Nine" }); await post("/vendors/merge", {}, { keys: ["vendor8.com"], into: "vendor9.com" }); await post("/vendors/unmerge", {}, { key: "vendor8.com" });
  await post("/resumes/a.docx/rename", { name: "First" }); await post("/resumes/a.docx/forget");
  await o.app.addEmail(T.mail(99)); await post("/jobs/read", {}, { ids: [] });
  const sent = (await o.get("/?view=sent")).body; if (!sent.includes("My answer " + ids[0])) throw new Error("Sent shows the reply it no longer has in memory");
  if (!(await o.get("/item/" + ids[0] + "/prompt")).body.includes("Kafka")) throw new Error("the prompt of a sent job has its description");`);
console.log("1 every change is saved and read back, and sent jobs give their long texts back");

// 2. backup: the whole, then only what changed, and back again into another browser
await ev(`const { st, Backup } = T, d = await T.dir("b"); o.saver.folder = new Backup(d, o.store); if (!await o.saver.backup()) throw o.error;
  const back = async () => { const r = await new Backup(d).read(); if (r.bad.length) throw new Error("bad " + r.bad); T.same(r.db, await o.store.all(), "backup"); return r; }; await back();
  const before = (await T.read(d, "index.json")).files; await o.post("/notes/add", { title: "later", body: "x" }); await o.saver.backup(); await back();
  const after = (await T.read(d, "index.json")).files, moved = Object.keys(after).filter(k => after[k].name !== before[k]?.name); if (String(moved) !== "notes,more") throw new Error("only the notes and the note counter are written: " + moved);
  const id = o.app.byStatus("pending_review")[0].message_id; await o.post("/item/" + id + "/reject"); await o.saver.backup(); const r = await back();
  const names = []; for await (const n of d.keys()) names.push(n); if (names.length !== Object.keys(r.state.files).length + 1) throw new Error("old files stay behind: " + names);
  await new st.Jobs("two").fill(r.db, r.state); const two = await T.open("two", d); T.same(await two.store.all(), await o.store.all(), "restored"); await two.post("/notes/add", { title: "from two", body: "x" }); if (!await two.saver.backup()) throw two.error;
  // the first browser now sees that the folder isn't what it wrote, and leaves it alone
  await o.post("/notes/add", { title: "from one", body: "x" }); if (await o.saver.backup() || o.error.constructor.name !== "ChangedOutside") throw new Error("overwrote a folder another computer wrote");
  T.same((await new Backup(d).read()).db, await two.store.all(), "kept"); if (!o.saver.todo.size) throw new Error("forgot what the backup misses");
  o.saver.folder.replace = true; if (!await o.saver.backup()) throw o.error; T.same((await new Backup(d).read()).db, await o.store.all(), "replaced");`);
console.log("2 a backup comes back exactly, small changes write one small file, and another computer's backup isn't overwritten");

// 3. the tab closes, or the disk fails, at any moment of a backup: the folder still opens, and the next visit finishes it
await ev(`const { Backup } = T, d = await T.dir("b"); let hit = 0;
  for (let at = 1; at < 9; at++) {
    await o.post("/notes/add", { title: "try " + at, body: "x" }); const id = o.app.byStatus("pending_review")[0].message_id; await o.post("/item/" + id + "/reject");
    const was = T.text((await new Backup(d).read()).db), b = new Backup(d, o.store, ...await o.store.marks().then(m => [m.state, m.next])); let k = 0;
    const stop = fn => async (...a) => { if (++k === at) { hit++; throw new Error("stopped"); } return fn(...a); };
    b.put = stop(b.put.bind(b)); b.store = Object.assign(Object.create(o.store), { backedUp: stop(o.store.backedUp.bind(o.store)) });
    o.saver.folder = b; await o.saver.backup(); const r = await new Backup(d).read(), is = T.text(r.db);
    if (r.bad.length || (is !== was && is !== T.text(await o.store.all()))) throw new Error("half a backup after step " + at);
    const again = await T.open("one", d); if (!await again.saver.backup()) throw new Error("next visit, step " + at + ": " + again.error); T.same((await new Backup(d).read()).db, await o.store.all(), "finished"); o = window.o = again;
  }
  if (hit < 5) throw new Error("only stopped " + hit + " times");`);
console.log("3 a backup that stops halfway does no harm, and the next visit finishes it");

// 4. folders that were changed by someone
await ev(`const { st, Backup } = T, fresh = async () => T.copy("b", "bad" + Math.random()), all = await T.read(await T.dir("b"), "index.json"), waiting = "waiting-1";
  let d = await fresh(); const name = all.files[waiting].name; await T.put(d, name, (await (await (await d.getFileHandle(name)).getFile()).text()).replace("Dallas", "Evil!!"));
  let r = await new Backup(d).read(); if (String(r.bad) !== name || T.text(r.db).includes("Evil!!")) throw new Error("a changed file was read");
  d = await fresh(); await d.removeEntry(name); if (String((await new Backup(d).read()).bad) !== name) throw new Error("a missing file wasn't named");
  d = await fresh(); await d.removeEntry(all.files.settings.name); await T.refused(d, /settings in that backup/);
  d = await fresh(); await T.put(d, "index.json", "{"); await T.refused(d, /damaged/);
  for (const bad of ["../x.json", "index.json", "waiting-2-a.json", "notes-c.json", "holiday.json"]) { d = await fresh(); const i = await T.read(d, "index.json"); i.files[waiting].name = bad; await T.put(d, "index.json", i); await T.refused(d, /never writes/); }
  // edited with the right fingerprints
  for (const id of ["__proto__", "constructor", '"><img src=x onerror=alert(1)>', "../1", 5]) { d = await fresh(); await T.edit(d, waiting, x => { x.data[0].message_id = id; }); await T.refused(d, /never writes/); }
  d = await fresh(); await T.edit(d, waiting, x => { x.account = "123@gmail.com"; }); await T.refused(d, /mixes the jobs of/);
  d = await fresh(); await T.edit(d, "settings", x => { x.data.gmail_address = "123@gmail.com"; }); await T.refused(d, /which Gmail account/);
  d = await fresh(); await T.edit(d, "settings", (x, i) => { delete i.account; }); await T.refused(d, /which Gmail account/);
  d = await fresh(); await T.edit(d, waiting, x => { const r = x.data[0]; r.gmail_link = "javascript:alert(1)"; r.subject = { a: 1 }; r.tech_stack = [1]; r.missing = "x"; r.job.location = 7; r.__proto__x = 1; });
  r = await new Backup(d).read(); if (T.text(r.db).includes("javascript:")) throw new Error("a bad link was kept");
  await new st.Jobs("odd").fill(r.db, r.state); const odd = await T.open("odd"); for (const v of ["review", "sent", "vendors", "skipped", "settings", "submissions"]) if ((await odd.get("/?view=" + v)).status !== 200) throw new Error(v + " doesn't open");
  if ({}.x !== undefined || Object.prototype.polluted) throw new Error("polluted");`);
console.log("4 changed, missing, mixed and made-up files are refused or named, and odd values can't break a page");

// 5. in the app: a tampered backup folder can't turn sending on, and one account's data never reaches another's
await ev(`const { st } = T; localStorage.setItem("pick", "evil"); const d = await T.copy("b", "evil");
  await T.edit(d, "settings", x => { x.data.test_mode = false; x.data.send_enabled = true; x.data.test_recipient = "evil@x.com"; });`);
await go("/"); await click("Open a backup folder"); await until(`document.getElementById("file-says")?.textContent.includes("Test mode is on")`);
const settings = () => ev(`const st = await import("/js/store.js"); return new st.Jobs(await st.recall("file")).list("settings")`);
assert.equal((await settings()).test_mode, true); assert.equal((await settings()).gmail_address, "abc@gmail.com");
await click("Start without"); await until(`document.getElementById("app").contentDocument?.querySelector("nav")`); assert.equal((await settings()).test_mode, true);
// while it is open the folder is changed again; loading it keeps this browser's test mode and address
await ev(`const st = await import("/js/store.js"), py = await import("/js/py.js"), d = await (await navigator.storage.getDirectory()).getDirectoryHandle("evil");
  await new Promise(r => setTimeout(r, 1500)); const read = async n => (await (await d.getFileHandle(n)).getFile()).text(), put = async (n, t) => { const w = await (await d.getFileHandle(n)).createWritable(); await w.write(t); await w.close(); };
  const i = JSON.parse(await read("index.json")), f = i.files.settings, x = JSON.parse(await read(f.name)); Object.assign(x.data, { test_mode: false, send_enabled: true, test_recipient: "evil@x.com", candidate_name: "From the folder" });
  const t = JSON.stringify(x); await put(f.name, t); f.hash = await py.hex("SHA-256", t); i.rev = "other"; await put("index.json", JSON.stringify(i));`);
const mine = await settings();
await go("/"); await click("Load the jobs from the backup"); await until(`!document.getElementById("ask").open && document.getElementById("app").contentDocument?.querySelector("nav")`);
for (let i = 0; i < 50 && (await settings()).candidate_name !== "From the folder"; i++) await new Promise(r => setTimeout(r, 100));
const now = await settings(); assert.equal(now.candidate_name, "From the folder"); assert.equal(now.test_mode, true); assert.equal(now.send_enabled, mine.send_enabled); assert.equal(now.test_recipient, mine.test_recipient);
console.log("5 a tampered backup folder can't turn test mode off or change where replies go");
assert.deepEqual(errors, []);
console.log("The storage and backups work.");
await done(0);
