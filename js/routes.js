// The app's addresses ("/?view=sent", "/item/…/approve"), answered in the browser instead of by a server.
// The browser version of app/web.py. `handle(request)` gets {method, path, query, form, json, fetch} and returns
// {status, headers, body}; the pages are drawn from the same templates as the Mac app (see view.js).
import { STATES } from "./gen/data.js";
import { PLACEHOLDERS } from "./reply.js";
import { ADDRESS, AlreadyAdded } from "./pipeline.js";
import { epochMs, renderPage } from "./view.js";
import { now } from "./py.js";
import * as vendors from "./vendors.js";

const NOBODY = "Not set";
const VIEWS = ["review", "chat", "sent", "submissions", "notes", "templates", "resumes", "skipped", "vendors", "settings"];
const html = (body, nonce) => ({ status: 200, headers: { "Content-Type": "text/html; charset=utf-8" }, body, nonce });
const json = (data, status = 200) => ({ status, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
const go = (query, hash = "") => ({ status: 303, location: "/" + (query ? "?" + new URLSearchParams(query) : "") + hash });
const notFound = () => ({ status: 404, headers: { "Content-Type": "text/plain" }, body: "Not found" });
const short = e => String(e.message || e).slice(0, 300);
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;

/** "tx", "Texas" or "Yes TX" -> "Yes – TX"; "no" -> "No"; anything else stays as typed */
export function normalDl(text) {
  const t = text.trim(), bare = t.replace(/^yes\b/i, "").replace(/^[ –\-:,]+|[ –\-:,]+$/g, "");
  if (!t || ["no", "n"].includes(t.toLowerCase())) return t && "No";
  const code = STATES[bare.toUpperCase()] ? bare.toUpperCase() : Object.keys(STATES).find(c => STATES[c].toLowerCase() === bare.toLowerCase());
  return code ? `Yes – ${code}` : t;
}
function dlChoices(subs) {
  const recent = [...new Set(subs.map(r => r.dl_shared || "").filter(v => v.startsWith("Yes – ")).reverse())];
  const every = Object.entries(STATES).map(([c, n]) => [`Yes – ${c}`, n]), names = Object.fromEntries(every);
  return [["No", "Not shared"], ...recent.map(v => [v, (names[v] || "") + " · used before"]), ...every.filter(([v]) => !recent.includes(v))];
}
const jobLabel = d => {
  const j = d.job, who = j.recruiter_company || j.recruiter_name || "";
  return (j.job_title || d.subject || "Job").slice(0, 60) + (who ? ` · ${who}` : "");
};
const jobUrl = item => go(item.source === "chat" ? { view: "chat" } : null, `#job-${item.message_id}`);

export class Routes {
  /** app: the Pipeline. host: what only the page can do (Gmail, files): see main.js. base/origin: the app's address. */
  constructor(app, host, base = "", origin = "") { Object.assign(this, { app, host, base, origin }); }

  /** A page, with a new one-time password for its own scripts (sw.js tells the browser to run no others). */
  draw(name, context) {
    const nonce = this.host.nonce?.() || "";
    return html(renderPage(name, { ...context, csp_nonce: nonce }, this.base, this.origin), nonce);
  }

  async handle(req) {
    const path = req.path, file = /^\/resumes\/(.+)\/(\w+)$/.exec(path);  // a resume in a subfolder has "/" in its id
    const parts = file ? ["resumes", decodeURIComponent(file[1]), file[2]] : path.split("/").slice(1).map(decodeURIComponent);
    if (req.method === "GET") {
      if (path === "/" || path === "") return this.page(req.query);
      if (path === "/api/live") return json(this.live(Number(req.query.get("since")) || 0));
      if (path === "/chat/quick") return this.draw("chat_quick.html", {});
      if (path === "/export.xlsx") return this.host.excel();
      if (parts[0] === "item" && parts[2] === "prompt") return this.app.get(parts[1]) ? { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" }, body: this.app.prompt(parts[1]) } : notFound();
      if (parts[0] === "resumes" && parts[2] === "file") return await this.host.resumeFile(parts[1]) || notFound();
      if (parts[0] === "resumes" && parts[2] === "view") return await this.host.resumeView(parts[1]) || notFound();
      return notFound();
    }
    return await this.post(path, parts, req) || notFound();
  }

  async post(path, parts, req) {
    const { app } = this, form = req.form || {}, body = req.json || {}, id = parts[1];
    const back = (view, fn) => { try { fn(); } catch (e) { return go({ view, error: short(e) }); } return go({ view }); };
    const asJson = fn => { try { return json({ ok: true, ...fn() }); } catch (e) { return json({ error: short(e) }, 400); } };
    const ids = () => (body.ids || []).map(String).filter(Boolean).slice(0, 500);

    if (path === "/process") {
      try { return go({ info: this.host.checkGmail() }); } catch (e) { return go({ error: short(e) }); }
    }
    if (path === "/chat/add") return this.addFromChat(form, req.fetch);
    if (path === "/jobs/read") { app.setRead(ids(), body.read !== false); return json({ ok: true, unread: this.unread() }); }
    if (path === "/jobs/delete") return json({ ok: true, done: app.setDeleted(ids(), !body.undo) });
    if (path === "/settings") return back("settings", () => this.saveSettings(form));
    if (path === "/people/rename") return this.renamePerson(form);
    if (path === "/submissions/layout") {
      try { return json({ ok: true, columns: app.saveLayout(body.columns) }); } catch (e) { return json({ error: short(e) }, 400); }
    }
    if (parts[0] === "vendors") {
      const key = String(body.key || "");
      if (id === "rename") vendors.rename(app.db, key, body.name);
      else if (id === "unmerge") vendors.unmerge(app.db, key);
      else if (id === "merge") {
        if (!body.into || !(body.keys || []).length) return json({ error: "Pick a company to merge" }, 400);
        vendors.merge(app.db, body.keys.map(String), String(body.into));
      } else return null;
      app.changed();
      return json({ ok: true });
    }
    if (parts[0] === "submission") {
      if (parts[2] === "remove") return back("submissions", () => app.unmarkSubmission(id));
      const fields = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, String(v).trim()]));
      if ("dl_shared" in fields) fields.dl_shared = normalDl(fields.dl_shared);
      return back("submissions", () => app.updateSubmission(id, fields));
    }
    if (parts[0] === "templates") {
      const t = app.templates, act = fn => back("templates", () => { fn(); app.changed(); });
      if (id === "add" && !parts[2]) return act(() => t.add(form.name, form.body));
      if (id === "default" && !parts[2]) return act(() => t.setDefault(form.template_id));
      if (parts[2] === "duplicate") return act(() => {
        const x = t.get(id);
        if (!x) throw new Error("That template doesn't exist.");
        t.add(`${x.name} (my copy)`, x.body);
      });
      if (parts[2] === "delete") return act(() => t.delete(id));
      return act(() => t.update(id, form.name, form.body));
    }
    if (parts[0] === "resumes" && parts[2] === "rename") return back("resumes", () => this.host.renameResume(id, form.name));
    if (parts[0] === "resumes" && parts[2] === "forget") return back("resumes", () => this.host.forgetResume(id));
    if (parts[0] === "notes") return this.note(parts, form, req.fetch);
    if (parts[0] !== "item") return null;

    switch (parts[2]) {
      case "approve":
        try { await app.approve(id, form.subject || "", form.body || "", form.to || "", (m, send) => this.host.deliver(m, send)); }
        catch (e) { return req.fetch ? json({ error: short(e) }, 400) : go({ error: short(e) }); }
        await this.host.saveNow();
        return req.fetch ? json({ ok: true }) : go();
      case "reject": {
        const r = asJson(() => app.reject(id));
        return req.fetch ? r : go();
      }
      case "linkedin-replied": return asJson(() => app.repliedOnLinkedin(id));
      case "submission": return back("sent", () => app.markSubmission(id));
      case "unsubmission": return back("sent", () => app.unmarkSubmission(id));
      case "template": return asJson(() => ({ body: app.useTemplate(id, form.template_id) }));
      case "details": return asJson(() => app.updateDetails(id, form));
      case "skills": return asJson(() => app.changeSkills(id, form.add, form.remove));
      case "shared-by": return asJson(() => app.setSharedBy(id, form.name || ""));
      case "resume-choice":
        try { app.chooseResume(id, form.resume_id); } catch (e) { return go({ error: short(e) }); }
        return jobUrl(app.get(id));
    }
    return null;
  }

  async addFromChat(form, fetched) {
    const { app } = this;
    let id;
    try { id = await app.addFromChat(form.text, form.shared_by); }
    catch (e) {
      if (!(e instanceof AlreadyAdded)) return fetched ? json({ error: short(e) }, 400) : go({ error: short(e) });
      if (fetched) return json({ error: e.message, id: e.id, status: e.status }, 409);
      if (e.status === "pending_review") return go({ view: "chat", info: e.message }, `#job-${e.id}`);
      return go({ view: ["sent", "drafted"].includes(e.status) ? "sent" : "skipped", error: e.message });
    }
    const item = app.get(id), info = "Added from chat." + (item.reply_to ? "" : " No email address was found in it, so type one in To.");
    return fetched ? json({ ok: true, id, info, to: item.reply_to, title: item.job.job_title || item.subject, shared_by: item.shared_by })
      : go({ view: "chat", info }, `#job-${id}`);
  }

  saveSettings(form) {
    const s = { test_mode: !!form.test_mode, send_enabled: !!form.send_enabled, auto_check: !!form.auto_check };
    for (const k of ["candidate_name", "candidate_phone", "candidate_email", "test_recipient"]) s[k] = String(form[k] || "").replace(/\s+/g, " ").trim();
    if (s.test_recipient && !ADDRESS.test(s.test_recipient)) throw new Error("The test address isn't a valid email address. Nothing was saved.");
    if (s.test_mode && !s.test_recipient) throw new Error("Test mode needs a test address. Nothing was saved.");
    s.days_back = Math.max(1, Math.min(90, Math.trunc(form.days_back) || 30));
    s.auto_check_seconds = Math.max(30, Math.min(3600, Math.trunc(form.auto_check_seconds) || 60));
    this.app.saveSettings(s);
    this.host.settingsChanged();
  }

  renamePerson({ old = "", new: name = "" }) {
    name = name.trim();
    if (!name || name === NOBODY) return go({ view: "chat", by: old, error: "Type the new name." });
    const merged = this.people().some(p => p.name === name), n = this.app.renameSharer(old === NOBODY ? "" : old, name);
    return go({ view: "chat", by: name, info: merged ? `Moved ${n} job(s) to ${name}.` : `Renamed to ${name} on ${n} job(s).` });
  }

  note(parts, form, fetched) {
    const { app } = this, title = (form.title || "").trim(), text = (form.body || "").replace(/\r\n/g, "\n");
    let id = Number(parts[1]);
    if (parts[2] === "delete") { app.deleteNote(id); return go({ view: "notes" }); }
    try {
      if (parts[1] === "add") {
        if (!title && !text.trim()) throw new Error("Write a title or some text first.");
        id = app.addNote(title || "Untitled note", text, form.message_id);
      } else app.updateNote(id, title || "Untitled note", text, form.message_id);
    } catch (e) { return fetched ? json({ error: short(e) }, 400) : go({ view: "notes", error: short(e) }); }
    return fetched ? json({ id, saved: now() }) : go({ view: "notes", note: id });
  }

  people() {
    const people = new Map();
    for (const r of this.app.byStatus("pending_review", "sent", "drafted", "rejected")) {
      if (r.source !== "chat") continue;
      const name = r.shared_by || NOBODY;
      if (!people.has(name)) people.set(name, { name, pending: 0, applied: 0, skipped: 0 });
      people.get(name)[{ pending_review: "pending", rejected: "skipped" }[r.status] || "applied"]++;
    }
    return [...people.values()].sort((a, b) => (a.name === NOBODY) - (b.name === NOBODY) || b.pending - a.pending || cmp(a.name.toLowerCase(), b.name.toLowerCase()));
  }

  stamps() {  // for the sidebar badges: [id, when it came in, unread]
    const out = { review: [], chat: [] };
    for (const r of this.app.byStatus("pending_review"))
      out[r.source === "chat" ? "chat" : "review"].push([r.message_id, epochMs(r.received, r.updated) || 0, r.read_at ? 0 : 1]);
    return out;
  }
  unread(stamps = this.stamps()) { return Object.fromEntries(Object.entries(stamps).map(([k, v]) => [k, v.reduce((n, x) => n + x[2], 0)])); }
  live(since) {
    const stamps = this.stamps();
    return { ...this.host.status(since), excel: "", stamps, counts: { review: stamps.review.length, chat: stamps.chat.length }, unread: this.unread(stamps) };
  }

  page(query) {
    const { app } = this, q = k => query.get(k) || "", s = app.settings;
    const view = VIEWS.includes(q("view")) ? q("view") : "review", by = q("by");
    const when = new Map(app.byStatus("pending_review").map(i => [i, epochMs(i.received, i.updated) || 0]));
    const allPending = [...when.keys()].sort((a, b) => when.get(b) - when.get(a));
    const chat = allPending.filter(i => i.source === "chat"), email = allPending.filter(i => i.source !== "chat");
    const only = new Set(q("only").split(",").filter(Boolean));
    let pending = view === "chat" ? chat.filter(i => !by || (i.shared_by || NOBODY) === by) : email;
    pending = pending.map(i => {
      const row = { ...i, coverage_sort: Object.keys(i.tech_stack || {}).length ? i.coverage || 0 : 0, tailor_prompt: true };
      if (["review", "chat"].includes(view) && (!only.size || only.has(i.message_id))) {
        const r = app.resumeFor(i);
        row.linkedin = app.linkedinLink(i);
        row.resume_scores = app.scoresFor(i);
        row.resume = r && r.missing ? { ...r, name: r.name + " (not in your folder)" } : r;
      }
      return row;
    });
    const notes = app.notes(), byJob = {};
    for (const n of notes) if (n.message_id) (byJob[n.message_id] ||= []).push(n);
    const sent = app.byStatus("sent", "drafted").sort((a, b) => cmp(b.updated, a.updated))
      .map(d => ({ ...d, resume: app.resumeFor(d), notes: byJob[d.message_id] || [] }));
    const job = q("job"), note = q("note");
    let noteId = /^\d+$/.test(note) ? Number(note) : note === "new" || job ? "new" : null;
    if (noteId === null && notes.length) noteId = notes[0].id;
    const subs = app.submissions(), stamps = this.stamps(), shared = app.byStatus("pending_review", "sent", "drafted", "rejected");
    const test = s.test_mode ? s.test_recipient || "nobody yet: add a test address in Settings" : "";
    return this.draw("queue.html", {
      view, by, nobody: NOBODY, pending, all_pending: [...when.keys()], only: only.size ? only : null,
      counts: { review: email.length, chat: chat.length }, unread: this.unread(stamps), people: this.people(), sent, notes,
      nav_stamps: { ...stamps, sent: sent.map(d => epochMs(d.updated) || 0), subs: subs.map(r => epochMs(r.date, r.created) || 0) },
      resumes: app.resumes, job_names: Object.fromEntries(sent.map(d => [d.message_id, jobLabel(d)])), note_job: job, note_id: noteId,
      not_applying: app.byStatus("rejected"), submissions: subs, sub_layout: app.layout(), dl_choices: dlChoices(subs),
      sharers: [...new Set(shared.sort((a, b) => cmp(b.updated, a.updated)).map(r => r.shared_by).filter(Boolean))],
      submitted_ids: new Set(subs.map(r => r.message_id)), templates: app.templates.all(), default_template: app.templates.defaultId(),
      placeholders: PLACEHOLDERS, errors: app.byStatus("error").slice(0, 20), live_seq: this.host.seq(),
      settings: { send_enabled: s.send_enabled, test_recipient: test }, vendor_data: view === "vendors" ? vendors.build(app) : null,
      config: s, ...(["resumes", "settings"].includes(view) ? this.host.pageInfo() : {}),
    });
  }
}
