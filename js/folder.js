// Your resumes: read from a folder on your computer each time you open the app. The browser version of app/resumes.py.
// The jobs file only remembers each one's name, size, fingerprint and skills, never the resume itself.
import { docxPage, docxText } from "./docx.js";
import { hex } from "./py.js";
import * as ts from "./techstack.js";

const nameOf = path => path.split("/").pop().replace(/\.\w+$/, "").replace(/[_\s]+/g, " ").trim();
const WHY = { pdf: "PDFs can't be read yet, save it as a Word .docx", doc: "old Word format, save it as .docx", pages: "save it as a Word .docx", rtf: "save it as a Word .docx", odt: "save it as a Word .docx" };

/** Every file in the folder and its subfolders: [{path, get()}]. source: a folder handle, or the files a file box gave. */
async function walk(source, base = "") {
  if (Array.isArray(source)) return source.map(f => ({ path: f.webkitRelativePath.split("/").slice(1).join("/") || f.name, get: async () => f }));
  const out = [];
  for await (const h of source.values()) {
    if (/^[.~]|^__MACOSX$/.test(h.name)) continue;
    if (h.kind === "directory") out.push(...await walk(h, base + h.name + "/"));
    else out.push({ path: base + h.name, get: () => h.getFile() });
  }
  return out;
}

export class Folder {
  constructor(source) { this.source = source; this.read = new Map(); this.rows = []; this.ignored = []; this.mark = ""; }
  get name() { return Array.isArray(this.source) ? this.source[0]?.webkitRelativePath.split("/")[0] || "your files" : this.source.name; }
  async files() {
    const out = [];
    for (const f of await walk(this.source)) {
      if (/(^|\/)[.~]/.test(f.path)) continue;
      const ext = f.path.split(".").pop().toLowerCase();
      if (ext === "docx") { const file = await f.get(); out.push({ ...f, size: file.size, mtime: file.lastModified }); }
      else if (WHY[ext]) out.push({ ...f, why: WHY[ext] });
    }
    return out;
  }
  /** True when a file was added, removed or changed since the last scan. */
  async changed() { return this.mark !== sign(await this.files()); }
  /** Reads what's new and returns the resumes, oldest first. Updates `known` (the jobs file's list of resumes). */
  async scan(known) {
    const files = await this.files(), bySha = new Map(), resumes = [];
    this.mark = sign(files); this.rows = []; this.ignored = files.filter(f => f.why).map(f => ({ file: f.path, why: f.why }));
    const good = files.filter(f => !f.why).sort((a, b) => a.mtime - b.mtime || (a.path < b.path ? -1 : 1));
    for (const f of good) {
      const key = `${f.path}|${f.size}|${f.mtime}`;
      let r = this.read.get(key);
      if (!r) {
        try {
          const data = await (await f.get()).arrayBuffer();
          r = { sha: await hex("SHA-256", new Uint8Array(data)), text: await docxText(data) };
          this.read.set(key, r);
        } catch (e) { this.ignored.push({ file: f.path, why: "couldn't be read: " + e.message }); continue; }
      }
      if (bySha.has(r.sha)) { this.ignored.push({ file: f.path, why: "same as " + bySha.get(r.sha) }); continue; }
      bySha.set(r.sha, f.path);
      const was = !known[f.path] && Object.keys(known).find(p => known[p].sha256 === r.sha && !good.some(x => x.path === p));
      if (was) { known[f.path] = known[was]; delete known[was]; }  // the file was renamed or moved: it keeps its name here
      const old = known[f.path], status = !old ? "new" : old.sha256 && old.sha256 !== r.sha ? "changed" : "ready";
      if (!old || old.sha256 !== r.sha)
        known[f.path] = { name: old?.name || nameOf(f.path), size: f.size, mtime: f.mtime, sha256: r.sha, skills: Object.values(ts.detect(r.text)).flat() };
      this.rows.push({ id: f.path, name: known[f.path].name, status });
      resumes.push({ id: f.path, name: known[f.path].name, text: r.text, bytes: async () => new Uint8Array(await (await f.get()).arrayBuffer()), page: async n => docxPage(await (await f.get()).arrayBuffer(), n) });
    }
    for (const [path, k] of Object.entries(known)) if (!this.rows.some(r => r.id === path)) this.rows.push({ id: path, name: k.name, status: "missing" });
    return resumes;
  }
}
const sign = files => files.map(f => `${f.path}|${f.size}|${f.mtime}`).sort().join("\n");
