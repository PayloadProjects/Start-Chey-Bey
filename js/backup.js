// The backup folder: a copy of the browser's database in a folder on your computer, as plain JSON files. Each kind of data has its
// own file (notes, templates, vendors…), and jobs are spread over numbered files (sent-1, sent-2…), so a small change rewrites a small file.
//
// index.json says which files belong to the backup, with a fingerprint of each. A changed file is written next to the old one (-a and
// -b take turns), then the index moves over in one step, and only then the old one goes. So the folder always holds one complete backup,
// also when the tab closes halfway.
import { JOB_ID, checkDb, sameAccount } from "./pipeline.js";
import { hex, now } from "./py.js";
import { KINDS, allowed, fromLists } from "./store.js";

const INDEX = "index.json", APP = "job-replies-backup", VERSION = 1, PER_FILE = 400;  // jobs in one file: about 5 MB
const JOBS = ["waiting", "sent", "not-applying", "other"];
const kindOf = row => ({ pending_review: "waiting", sent: "sent", drafted: "sent", rejected: "not-applying" })[row.status] || "other";
const FILE = new RegExp(`^((?:${JOBS.join("|")})-[1-9]\\d{0,5}|${KINDS.join("|")})-[ab]\\.json$`);  // nothing else in the folder is ever read, written or removed

export class NotAllowed extends Error { constructor() { super("Your browser needs your OK again to use the backup folder."); } }
export class WrongFolder extends Error {}
/** The folder was written by something else since: another computer, or an older copy was put back. */
export class ChangedOutside extends Error { constructor(index) { super("The backup folder was changed outside this browser."); this.index = index; } }

export class Backup {
  /** store: the database it copies. state: {rev, files, at} of the last backup. next: one that may have been finished just before the tab closed. */
  constructor(dir, store = null, state = null, next = null) { Object.assign(this, { dir, store, state, next }); }
  async text(name) { return (await (await this.dir.getFileHandle(name)).getFile()).text(); }
  async put(name, data) {
    const text = JSON.stringify(data), w = await (await this.dir.getFileHandle(name, { create: true })).createWritable();
    try { await w.write(text); await w.close(); } catch (e) { await w.abort().catch(() => {}); throw e; }
    return hex("SHA-256", text);
  }
  async names() { const out = []; for await (const n of this.dir.keys()) if (n[0] !== ".") out.push(n); return out; }
  /** The folder's index, or null when it has none. */
  async index() {
    let text;
    try { text = await this.text(INDEX); } catch (e) { if (e.name === "NotFoundError" && await this.names()) return null; throw e; }
    let x;
    try { x = JSON.parse(text); } catch { throw new WrongFolder("The index.json in that folder is damaged."); }
    if (x?.app !== APP || typeof x.files !== "object" || !x.files) throw new WrongFolder("That folder isn't a Start-Chey-Bey backup.");
    if (x.version > VERSION) throw new WrongFolder("That backup was made by a newer version of the app. Reload this page to update it.");
    for (const [slot, f] of Object.entries(x.files)) if (FILE.exec(f?.name)?.[1] !== slot || !/^[0-9a-f]{64}$/.test(f.hash)) throw new WrongFolder("That backup's index lists a file this app never writes, so it wasn't opened.");
    return x;
  }
  /** Whether an index is the one this browser wrote last. */
  mine(index) {
    if (this.next && index?.rev === this.next.rev) { this.state = this.next; this.next = null; }
    return !!index && !!this.state && index.rev === this.state.rev;
  }
  /** Copies what changed. todo: "job:<id>" and "list:<kind>". done(): which of those didn't change again meanwhile.
   *  replace: write everything over a folder that was changed outside, after you said so. */
  async write(owner, jobs, todo, done = () => todo) {
    if (!await allowed(this.dir, "readwrite")) throw new NotAllowed();
    const index = await this.index();
    if (index?.account && owner && !sameAccount(index.account, owner)) throw new WrongFolder(`That backup folder holds ${index.account}'s jobs, so nothing of ${owner} is written there. Pick another folder.`);
    const ours = this.mine(index);
    if (index && !ours && !this.replace) throw new ChangedOutside(index);
    const whole = !ours, at = whole ? {} : { ...this.state.at }, names = new Set(await this.names());
    const change = new Set(whole ? KINDS : todo.filter(k => k.startsWith("list:")).map(k => k.slice(5)));
    const count = {}, first = {};
    for (const slot of Object.values(at)) count[slot] = (count[slot] || 0) + 1;
    const leave = id => { change.add(at[id]); count[at[id]]--; first[at[id].replace(/-\d+$/, "")] = 1; delete at[id]; };
    for (const id of whole ? Object.keys(jobs) : todo.filter(k => k.startsWith("job:")).map(k => k.slice(4))) {
      const kind = Object.hasOwn(jobs, id) ? kindOf(jobs[id]) : "", old = at[id];
      if (old && old.replace(/-\d+$/, "") === kind) { change.add(old); continue; }
      if (old) leave(id);
      if (!kind) continue;
      let n = first[kind] || 1;
      while ((count[`${kind}-${n}`] || 0) >= PER_FILE) n++;
      first[kind] = n; at[id] = `${kind}-${n}`; count[at[id]] = (count[at[id]] || 0) + 1; change.add(at[id]);
    }
    const files = whole ? {} : { ...this.state.files };
    for (const [slot, f] of Object.entries(files)) if (!names.has(f.name)) change.add(slot);  // someone removed it
    if (!change.size) return;
    const ids = {};
    for (const [id, slot] of Object.entries(at)) if (change.has(slot)) (ids[slot] ||= []).push(id);
    for (const slot of change) {
      const list = KINDS.includes(slot), data = list ? await this.store.list(slot) : ids[slot] && Object.values(await this.store.jobs(ids[slot]));
      if (data === undefined) { delete files[slot]; continue; }
      const name = `${slot}-${index?.files[slot]?.name.endsWith("-a.json") ? "b" : "a"}.json`;
      files[slot] = { name, hash: await this.put(name, { app: APP, account: owner, kind: slot, data }) };
    }
    this.next = { rev: crypto.randomUUID(), files, at };
    await this.store.backedUp({ next: this.next });
    await this.put(INDEX, { app: APP, version: VERSION, account: owner, saved: now(), rev: this.next.rev, files });
    this.state = this.next; this.next = null; this.replace = false;
    await this.store.backedUp({ state: this.state, next: null }, done());
    const used = new Set(Object.values(files).map(f => f.name));
    for (const f of Object.values(index?.files || {})) if (!used.has(f.name)) await this.dir.removeEntry(f.name).catch(() => {});
  }
  /** Reads a backup back: {db, state, bad}. Everything in it is checked like a jobs file from someone else. bad: files that are gone or
   *  aren't what was written; their data isn't in db. */
  async read() {
    const index = await this.index();
    if (!index) throw new WrongFolder("That folder isn't a Start-Chey-Bey backup: it has no index.json.");
    const lists = {}, rows = new Map(), at = {}, bad = [];
    for (const [slot, { name, hash }] of Object.entries(index.files)) {
      let x;
      try { const text = await this.text(name); if (await hex("SHA-256", text) === hash) x = JSON.parse(text); } catch (e) { if (e.name !== "NotFoundError" && !(e instanceof SyntaxError)) throw e; }
      if (!x || x.app !== APP || x.kind !== slot) { bad.push(name); continue; }
      if (x.account && index.account && !sameAccount(x.account, index.account)) throw new WrongFolder(`That backup mixes the jobs of ${index.account} and ${x.account}, so it wasn't opened.`);
      if (KINDS.includes(slot)) { lists[slot] = x.data; continue; }
      for (const row of Array.isArray(x.data) ? x.data : []) {
        if (!row || !JOB_ID.test(row.message_id)) throw new WrongFolder("That backup has a job this app never writes, so it wasn't opened.");
        rows.set(row.message_id, row); at[row.message_id] = slot;
      }
    }
    if (!lists.settings || typeof lists.settings !== "object" || (lists.more && typeof lists.more !== "object")) throw new WrongFolder("The settings in that backup are missing or damaged, so it can't say whose jobs these are. It wasn't opened.");
    let db = fromLists(lists);
    for (const [id, { body, ...row }] of rows) { db.emails[id] = row; if (body !== undefined) db.bodies[id] = body; }
    db = checkDb(db);
    const owner = db.settings.gmail_address;
    if ((owner || index.account) && !sameAccount(owner, index.account)) throw new WrongFolder("That backup doesn't clearly say which Gmail account it belongs to, so it wasn't opened.");
    return { db, state: { rev: index.rev, files: index.files, at }, bad };
  }
}
