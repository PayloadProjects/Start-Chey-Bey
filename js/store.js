// Where your jobs are kept: one file on your computer (Chrome and Edge), or a copy inside this browser that you save as a
// file (Firefox and Safari, which don't let a page write to a file). Nothing is uploaded anywhere.
import { now } from "./py.js";

// ---------- A small drawer in this browser: remembers which file and folder you picked ----------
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

// ---------- Your jobs files: one for each Gmail account ----------
// A list of {file, address, name, folder, at}, the last one used first. file: the file on your computer (a handle the browser
// gives), or the name of a copy kept inside this browser. folder: the resumes folder used with it.
const sameFile = async (a, b) => typeof a === "string" || typeof b === "string" ? a === b : await a.isSameEntry(b);
export const files = async () => await recall("files") || [];
let turn = Promise.resolve();  // one change to the list at a time
const change = fn => turn = turn.catch(() => {}).then(async () => {
  const list = await files();
  await remember("files", await fn(list) || list);
});
export async function find(file) {
  for (const x of await files()) if (await sameFile(x.file, file)) return x;
}
/** Puts a jobs file at the top of the list, with what is new about it. */
export const keep = (file, values = {}) => change(async list => {
  const rest = [];
  let old = {};
  for (const x of list) { if (await sameFile(x.file, file)) old = x; else rest.push(x); }
  return [{ ...old, ...values, file, at: now() }, ...rest];
});
export const forget = file => change(async list => {
  const rest = [];
  for (const x of list) if (!await sameFile(x.file, file)) rest.push(x);
  return rest;
});
/** A new place inside this browser for a jobs file, so one account's copy never replaces another's. */
export const newCopy = () => "copy-" + crypto.randomUUID();

export const canUseFiles = "showSaveFilePicker" in window && "showDirectoryPicker" in window;
const TYPES = [{ description: "Start-Chey-Bey jobs file", accept: { "application/json": [".json"] } }];
export const pickNew = name => showSaveFilePicker({ id: "jobs", suggestedName: name, types: TYPES });
export const pickExisting = async () => (await showOpenFilePicker({ id: "jobs", types: TYPES }))[0];
/** Whether the browser lets us use a remembered file or folder. ask: true shows its question, and needs a click. */
export async function allowed(handle, mode, ask = false) {
  if (await handle.queryPermission({ mode }) === "granted") return true;
  return ask && await handle.requestPermission({ mode }) === "granted";
}

/** The jobs file on your computer. */
export class FileStore {
  constructor(handle) { this.handle = handle; this.seen = 0; }
  get about() { return `Saved as ${this.handle.name} on your computer, a moment after every change. Back it up like any other file.`; }
  async read() {
    const f = await this.handle.getFile();
    this.seen = f.lastModified;
    return f.text();
  }
  /** What the file holds now, without taking it as the version this tab knows. */
  async peek() { return (await this.handle.getFile()).text(); }
  /** Something else changed the file since we last read or wrote it, e.g. another computer sharing the folder. */
  async changedOutside() { return this.seen && (await this.handle.getFile()).lastModified !== this.seen; }
  async write(text) {
    const w = await this.handle.createWritable();  // goes to a spare file that replaces the real one only when complete
    try { await w.write(text); await w.close(); } catch (e) { await w.abort().catch(() => {}); throw e; }
    this.seen = (await this.handle.getFile()).lastModified;
  }
}
/** A copy inside this browser. */
export class BrowserStore {
  about = "Kept inside this browser. Clearing the browser's data deletes it, so use Save a copy often. In Chrome or Edge it can be a real file that saves itself.";
  constructor(key) { this.key = key === "browser" ? "copy" : key; }  // "browser": from when there was only one
  read() { return recall(this.key); }
  async changedOutside() { return false; }
  write(text) { return remember(this.key, text); }
}
/** The demo: nothing is kept. */
export class NoStore {
  about = "This is the demo. Nothing you do here is saved.";
  async changedOutside() { return false; }
  async write() {}
}

/** Saves shortly after a change, one save at a time, and says when it can't. */
export class Saver {
  constructor(store, db, { onError = () => {}, onConflict = async () => true } = {}) { Object.assign(this, { store, db, onError, onConflict, dirty: false, timer: 0, running: null }); }
  changed = () => {
    this.dirty = true;
    this.timer ||= setTimeout(() => this.now().catch(() => {}), 1000);
  };
  async now() {
    clearTimeout(this.timer); this.timer = 0;
    if (this.running) await this.running.catch(() => {});
    if (!this.dirty || this.stopped) return;
    this.running = (async () => {
      if (await this.store.changedOutside() && !await this.onConflict()) this.stopped = true;
      if (this.stopped) return;  // also when it was stopped while that was being asked
      this.dirty = false;
      this.db.saved = now();
      try { await this.store.write(JSON.stringify(this.db)); this.onError(""); }
      catch (e) {
        this.dirty = true; this.onError(e.message || String(e));
        this.timer ||= setTimeout(() => this.now().catch(() => {}), 10000);
        throw e;
      }
    })();
    try { await this.running; } finally { this.running = null; }
  }
}
