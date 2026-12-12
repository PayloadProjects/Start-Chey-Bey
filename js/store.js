// Where your jobs are kept: a database inside this browser, one for each Gmail account. Only the job or list that changed is
// written, so a save takes a few milliseconds however many jobs there are. backup.js copies it to a folder you pick. Nothing is uploaded anywhere.
import { apart, hasTexts, newDb, together } from "./pipeline.js";
import { now } from "./py.js";

// ---------- A small drawer in this browser: the list of your accounts, and the folders you picked ----------
const open = () => new Promise((ok, fail) => {
  const r = indexedDB.open("job-replies", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error);
});
async function kv(mode, act) {
  const d = await open();
  try {
    return await new Promise((ok, fail) => {
      const t = d.transaction("kv", mode), q = act(t.objectStore("kv"));
      t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => fail(t.error);
    });
  } finally { d.close(); }
}
export const recall = key => kv("readonly", s => s.get(key));
export const remember = (key, value) => kv("readwrite", s => value === undefined ? s.delete(key) : s.put(value, key));

// ---------- Your accounts: each has its own jobs ----------
// A list of {file, address, name, folder, backup, old, at}, the last one used first. file: the name of its database. folder: its
// resumes folder. backup: its backup folder. old: its jobs file from before the database (December 2026), which is never written again.
export const files = async () => await recall("files") || [];
let turn = Promise.resolve();  // one change to the list at a time
const change = fn => turn = turn.catch(() => {}).then(async () => {
  const list = await files();
  await remember("files", fn(list) || list);
});
export const find = async file => (await files()).find(x => x.file === file);
/** Puts an account at the top of the list, with what is new about it. */
export const keep = (file, values = {}) => change(list => [{ ...list.find(x => x.file === file), ...values, file, at: now() }, ...list.filter(x => x.file !== file)]);
export const forget = file => change(list => list.filter(x => x.file !== file));
export const newName = () => "copy-" + crypto.randomUUID();
/** The list from when each account was one file on the computer: every file gets a name for its database, and is copied in when it's opened. */
export async function upgrade() {
  const list = await files();
  let file = await recall("file");
  if (!list.some(x => typeof x.file !== "string") && (!file || typeof file === "string")) return;
  const next = [];
  for (const x of list) {
    if (typeof x.file === "string") { next.push(x); continue; }
    const name = newName();
    if (file && typeof file !== "string" && await x.file.isSameEntry(file)) file = name;
    next.push({ ...x, file: name, old: x.file });
  }
  if (file && typeof file !== "string") { const name = newName(); next.unshift({ file: name, old: file, name: file.name, at: now() }); file = name; }
  await kv("readwrite", s => { s.put(next, "files"); return file ? s.put(file, "file") : s.delete("file"); });  // both or neither
}

export const canUseFiles = "showOpenFilePicker" in window && "showDirectoryPicker" in window;
export const pickExisting = async () => (await showOpenFilePicker({ id: "jobs", types: [{ description: "Start-Chey-Bey jobs file", accept: { "application/json": [".json"] } }] }))[0];
/** Whether the browser lets us use a remembered file or folder. ask: true shows its question, and needs a click. */
export async function allowed(handle, mode, ask = false) {
  if (await handle.queryPermission({ mode }) === "granted") return true;
  return ask && await handle.requestPermission({ mode }) === "granted";
}

// ---------- The database ----------
// jobs: every job without its long texts. texts: those, by the same id. lists: everything else, a kind at a time. todo: what the
// backup folder doesn't have yet, written together with the change itself, so it isn't forgotten when the tab closes. backup: what the folder has.
const STORES = ["jobs", "texts", "lists", "todo", "backup"];
const LISTS = ["settings", "submissions", "notes", "resumes"];
/** Everything that isn't a job, by kind: {settings, submissions, notes, resumes, templates, vendors, read-emails, more}. */
function listsOf(db) {
  const { emails, bodies, gmail_seen, kv: { templates, vendors, ...kv }, saved, ...rest } = db, out = { "read-emails": gmail_seen, templates, vendors };
  for (const k of LISTS) { out[k] = rest[k]; delete rest[k]; }
  return { ...out, more: { ...rest, kv } };
}
export const KINDS = ["settings", "submissions", "notes", "resumes", "templates", "vendors", "read-emails", "more"];
/** The other way round. Jobs are added by the caller. */
export function fromLists({ templates, vendors, more = {}, "read-emails": gmail_seen, ...lists }) {
  for (const k of Object.keys(lists)) if (lists[k] === undefined) delete lists[k];
  return { ...newDb(), ...more, ...lists, ...(gmail_seen && { gmail_seen }), kv: { ...more.kv, ...(templates && { templates }), ...(vendors && { vendors }) }, emails: {}, bodies: {} };
}
const result = q => new Promise((ok, fail) => { q.onsuccess = () => ok(q.result); q.onerror = () => fail(q.error); });

export class Jobs {
  constructor(name) { this.name = name; this.lists = {}; }
  about = canUseFiles ? "Kept in this browser on your computer, a moment after every change." : "Kept inside this browser. Clearing the browser's data deletes it, so use Save a copy often. Chrome and Edge can also keep a backup folder by themselves.";
  get db() {
    return this.opening ||= new Promise((ok, fail) => {
      const r = indexedDB.open("jobs-" + this.name, 1);
      r.onupgradeneeded = () => STORES.forEach(s => r.result.createObjectStore(s));
      r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error);
    });
  }
  /** Runs fn(stores) as one step: all of it is kept, or none. */
  async step(mode, fn) {
    const t = (await this.db).transaction(STORES, mode), s = Object.fromEntries(STORES.map(k => [k, t.objectStore(k)]));
    const end = new Promise((ok, fail) => { t.oncomplete = ok; t.onerror = t.onabort = () => fail(t.error || new Error("The browser stopped the save.")); });
    end.catch(() => {});
    let out;
    try { out = await fn(s); } catch (e) { try { t.abort(); } catch { /* it ended already */ } throw e; }
    await end;
    return out;
  }
  /** {db, todo, state}, with the long texts of waiting jobs only. null when nothing was ever kept here. */
  load() {
    return this.step("readonly", async s => {
      const [kinds, values] = await Promise.all([result(s.lists.getAllKeys()), result(s.lists.getAll())]);
      if (!kinds.includes("settings")) return null;
      const db = fromLists(Object.fromEntries(kinds.map((k, i) => [k, values[i]]))), waiting = [];
      for (let after; ;) {
        const range = after && IDBKeyRange.lowerBound(after, true), [ids, rows] = await Promise.all([result(s.jobs.getAllKeys(range, 2000)), result(s.jobs.getAll(range, 2000))]);
        if (!ids.length) break;
        ids.forEach((id, i) => { db.emails[id] = rows[i]; if (rows[i].status === "pending_review") waiting.push(id); });
        after = ids.at(-1);
      }
      const texts = await Promise.all(waiting.map(id => result(s.texts.get(id))));
      waiting.forEach((id, i) => this.join(db, id, together(db.emails[id], texts[i])));
      for (const [k, v] of Object.entries(listsOf(db))) this.lists[k] = JSON.stringify(v);
      return { db, ...await this.backupMarks(s) };
    });
  }
  async backupMarks(s) {
    const [todo, state, next] = await Promise.all([result(s.todo.getAllKeys()), result(s.backup.get("state")), result(s.backup.get("next"))]);
    return { todo, state: state || null, next: next || null };
  }
  marks() { return this.step("readonly", s => this.backupMarks(s)); }
  async has() { return await this.step("readonly", s => result(s.lists.count("settings"))) > 0; }
  join(db, id, { body, ...row }) { db.emails[id] = row; if (body !== undefined) db.bodies[id] = body; }
  texts(ids) { return this.step("readonly", s => Promise.all(ids.map(id => result(s.texts.get(id))))); }
  /** Jobs as they are kept now, with every text: {id: job}. */
  async jobs(ids) {
    const [rows, texts] = await this.step("readonly", s => Promise.all(["jobs", "texts"].map(k => Promise.all(ids.map(id => result(s[k].get(id)))))));
    return Object.fromEntries(ids.map((id, i) => [id, rows[i] && together(rows[i], texts[i])]).filter(x => x[1]));
  }
  list(kind) { return this.step("readonly", s => result(s.lists.get(kind))); }
  /** Everything, as one jobs file holds it. */
  async all() {
    const db = fromLists(Object.fromEntries(await Promise.all(KINDS.map(async k => [k, await this.list(k)])))), ids = await this.step("readonly", s => result(s.jobs.getAllKeys()));
    for (let i = 0; i < ids.length; i += 2000) for (const [id, row] of Object.entries(await this.jobs(ids.slice(i, i + 2000)))) this.join(db, id, row);
    return { ...db, saved: now() };
  }
  put(s, id, row, body) {
    const [short, texts] = apart(row, body);
    s.jobs.put(short, id);
    if (hasTexts(row)) s.texts.put(texts, id);  // without them it's a job whose texts are only in here: they stay as they are
  }
  /** Writes the jobs and lists that changed. Returns what the backup folder now misses. */
  async save(ids, db) {
    const lists = {}, todo = ids.map(id => "job:" + id);
    for (const [k, v] of Object.entries(listsOf(db))) {
      const text = JSON.stringify(v);
      if (text !== this.lists[k] && (text || this.lists[k])) { lists[k] = [v, text]; todo.push("list:" + k); }
    }
    await this.step("readwrite", s => {
      for (const id of ids) if (Object.hasOwn(db.emails, id)) this.put(s, id, db.emails[id], db.bodies[id]); else { s.jobs.delete(id); s.texts.delete(id); }
      for (const [k, [v]] of Object.entries(lists)) if (v === undefined) s.lists.delete(k); else s.lists.put(v, k);
      for (const k of todo) s.todo.put(1, k);
    });
    for (const [k, [, text]] of Object.entries(lists)) this.lists[k] = text;
    return todo;
  }
  /** Puts a whole jobs file in here, in one step, then reads it back and compares every job. state: the backup it came from. */
  async fill(db, state = null) {
    await this.step("readwrite", s => {
      for (const k of STORES) s[k].clear();
      for (const [id, row] of Object.entries(db.emails)) this.put(s, id, row, db.bodies[id]);
      for (const [k, v] of Object.entries(listsOf(db))) if (v !== undefined) s.lists.put(v, k);
      if (state) s.backup.put(state, "state");
    });
    this.lists = {};
    const bad = what => { throw new Error(`${what} couldn't be copied into this browser correctly. The file or folder it came from wasn't changed.`); };
    const ids = Object.keys(db.emails), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    if (await this.step("readonly", s => result(s.jobs.count())) !== ids.length) bad("Your jobs");
    for (let i = 0; i < ids.length; i += 1000) {
      const part = ids.slice(i, i + 1000), kept = await this.jobs(part);
      for (const id of part) if (!kept[id] || !same(apart(db.emails[id], db.bodies[id]), apart(...(({ body, ...row }) => [row, body])(kept[id])))) bad("A job");
    }
    for (const [k, v] of Object.entries(listsOf(db))) if (!same(await this.list(k), v)) bad("Your " + k);
  }
  /** Remembers what the backup folder has. done: what it no longer misses. */
  backedUp(values, done = []) {
    return this.step("readwrite", s => { for (const [k, v] of Object.entries(values)) if (v) s.backup.put(v, k); else s.backup.delete(k); for (const k of done) s.todo.delete(k); });
  }
  async remove() { (await this.db).close(); this.opening = null; await result(indexedDB.deleteDatabase("jobs-" + this.name)); }
}
/** The demo: nothing is kept. */
export class NoStore {
  about = "This is the demo. Nothing you do here is saved.";
  async save() { return []; }
}

/** Saves shortly after a change, one save at a time, and says when it can't. Every few minutes it has the backup folder brought up to date. */
export class Saver {
  constructor(store, db, { todo = [], folder = null, minutes = 3, onError = () => {}, onBackup = () => {} } = {}) {
    Object.assign(this, { store, db, folder, minutes, onError, onBackup, dirty: false, timer: 0, running: null, ids: new Set(), todo: new Set(todo), backupTimer: 0, copying: null });
  }
  changed = id => {
    this.dirty = true;
    if (id) this.ids.add(id);
    this.timer ||= setTimeout(() => this.now().catch(() => {}), 1000);
  };
  async now() {
    clearTimeout(this.timer); this.timer = 0;
    while (this.running) await this.running.catch(() => {});
    if (!this.dirty || this.stopped) return;
    this.running = (async () => {
      const ids = [...this.ids];
      this.dirty = false; this.ids.clear();
      try {
        for (const k of await this.store.save(ids, this.db)) this.todo.add(k);
        this.onError("");
      } catch (e) {
        this.dirty = true; for (const id of ids) this.ids.add(id);
        this.onError(e.message || String(e));
        this.timer ||= setTimeout(() => this.now().catch(() => {}), 10000);
        throw e;
      }
      for (const id of ids) this.lighten(id);
    })();
    try { await this.running; } finally { this.running = null; }
    if (this.todo.size) this.later();
  }
  /** A job that isn't waiting any more gives its long texts back: they are safe in the database, and read when it's shown. */
  lighten(id) {
    const row = this.db.emails[id];
    if (!row || row.status === "pending_review" || this.ids.has(id) || this.store instanceof NoStore) return;
    delete row.original; delete row.reply_body; delete this.db.bodies[id];
    if (row.job) { const { job_description, ...job } = row.job; row.job = job; }
  }
  later() { if (this.folder) this.backupTimer ||= setTimeout(() => this.backup(), this.minutes * 60000); }
  /** Brings the backup folder up to date. Never throws: onBackup(error) says how it went. Returns whether it's done. */
  async backup() {
    clearTimeout(this.backupTimer); this.backupTimer = 0;
    while (this.copying) await this.copying;
    if (!this.folder || this.stopped) return false;
    this.copying = (async () => {
      const folder = this.folder;
      try {
        await this.now();
        if (this.stopped) return false;
        const todo = [...this.todo];
        this.todo.clear();  // what changes from here on is for the next time
        try { await folder.write(this.db.settings.gmail_address, this.db.emails, todo, () => [...todo].filter(k => !this.todo.has(k))); }
        catch (e) { for (const k of todo) this.todo.add(k); throw e; }
        this.onBackup(null);
        return true;
      } catch (e) {
        if (folder === this.folder) this.onBackup(e);
        return false;
      }
    })();
    const ok = await this.copying;
    this.copying = null;
    if (!ok || this.todo.size) this.later();
    return ok;
  }
}
