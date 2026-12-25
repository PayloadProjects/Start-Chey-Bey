// The app's addresses ("/?view=sent", "/item/…/approve"), answered in the browser instead of by a server.
// The browser version of app/web.py. `handle(request)` gets {method, path, query, form, json, fetch} and returns
// {status, headers, body}; the pages are drawn from the same templates as the Mac app (see view.js).
import { STATES } from "./gen/data.js";
import { PLACEHOLDERS } from "./reply.js";
import { addressesIn } from "./extract.js";
import { ADDRESS, AlreadyAdded, checkedCc, chatContacts, sameAccount } from "./pipeline.js";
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
const PAGE = 50, SKIPPED = 200;  // how many a list shows at first. PAGE is STEP in templates/queue.html
const DONE = ["sent", "drafted"];
/** Whether a text matches what was typed. Phone numbers match on digits only, so "(469) 555-0142" is found by typing 4695550142. */
function matcher(typed) {
  const q = typed.trim().toLowerCase(), digits = q.replace(/\D/g, ""), words = q.split(/\s+/).filter(Boolean);
  const number = digits.length >= 3 && digits.length === q.replace(/[\s().+-]/g, "").length;
  return parts => {
    if (!q) return true;
    const text = parts.filter(Boolean).join(" | ").toLowerCase();
    return words.every(w => text.includes(w)) || (number && text.split("|").map(x => x.replace(/\D/g, "")).join("|").includes(digits));
  };
}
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
      if (path === "/api/live") return json(this.live(Number(req.query.get("since")) || 0, req.query.get("rev")));
      if (path === "/api/list") { const { rows, ...r } = this.find(req.query); return json({ ...r, ids: rows.map(x => x.message_id) }); }
      if (path === "/api/find") return json(this.search(req.query.get("q") || ""));
      if (path === "/chat/quick") return this.draw("chat_quick.html", {});
      if (path === "/export.xlsx") return this.host.excel();
      if (parts[0] === "item" && parts[2] === "prompt") {
        const [item] = await this.app.whole([parts[1]]);
        return item?.job ? { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" }, body: this.app.prompt(parts[1], item) } : notFound();
      }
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
        try {
          if (form.review_state !== app.reviewState(app.need(id, "pending_review")))
            throw Error("The attachment or delivery settings changed. Reload and review this job again.");
          await app.approve(id, form.subject || "", form.body || "", form.to || "", (m, send) => this.host.deliver(m, send), form.cc);
        } catch (e) { return req.fetch ? json({ error: short(e) }, 400) : go({ error: short(e) }); }
        await this.host.saveNow();
        return req.fetch ? json({ ok: true }) : go();
      case "reject": {
        const r = asJson(() => app.reject(id));
        return req.fetch ? r : go();
      }
      case "linkedin-replied": return asJson(() => app.repliedOnLinkedin(id));
      case "submission": {
        const [item] = await app.whole([id]);
        return back("sent", () => app.markSubmission(id, item?.job?.job_description));
      }
      case "unsubmission": return back("sent", () => app.unmarkSubmission(id));
      case "template": return asJson(() => ({ body: app.useTemplate(id, form.template_id) }));
      case "details": return asJson(() => app.updateDetails(id, form));
      case "skills": return asJson(() => app.changeSkills(id, form.add, form.remove));
      case "shared-by": return asJson(() => {
        app.setSharedBy(id, form.name || "");
        return { cc: app.defaultCc(app.need(id)) };
      });
      case "resume-choice":
        try { app.chooseResume(id, form.resume_id); } catch (e) { return go({ error: short(e) }); }
        return jobUrl(app.get(id));
    }
    return null;
  }

  async addFromChat(form, fetched) {
    const { app } = this;
    let id;
    try { id = await app.addFromChat(form.text, form.shared_by, form.sender_email); }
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
    s.default_cc = checkedCc(form.default_cc);
    s.chat_contacts = form.chat_contacts || "";
    chatContacts(s.chat_contacts);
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
  live(since, seen) {  // asked every 5 seconds, so the long part is only sent after a change
    const rev = String(this.app.rev);
    if (seen === rev) return { ...this.host.status(since), excel: "" };
    const stamps = this.stamps();
    return { ...this.host.status(since), excel: "", rev, stamps, counts: { review: stamps.review.length, chat: stamps.chat.length }, unread: this.unread(stamps) };
  }

  /** The jobs a list page shows: rows, after the chip (f), days (from, to), search (q) and sort, the first n. total: how many match.
   *  chips: the numbers on the chips, for those days. any: how many there are on this page without any filter. */
  find(query) {
    const { app } = this, q = k => query.get(k) || "", view = q("view") || "review", by = q("by"), n = query.has("n") ? Number(q("n")) || 0 : PAGE;
    const from = query.has("from") ? Number(q("from")) : -Infinity, to = query.has("to") ? Number(q("to")) : Infinity;
    let rows;
    if (view === "sent") rows = app.byStatus(...DONE).map(r => ({ r, ts: epochMs(r.updated) || 0 }));
    else rows = app.byStatus("pending_review").filter(r => view === "chat" ? r.source === "chat" && (!by || (r.shared_by || NOBODY) === by) : r.source !== "chat")
      .map(r => ({ r, ts: epochMs(r.received, r.updated) || 0, pct: Object.keys(r.tech_stack || {}).length ? r.coverage || 0 : 0 }));
    const any = rows.length;
    rows = rows.filter(x => x.ts >= from && x.ts < to);
    const count = test => rows.reduce((k, x) => k + (test(x) ? 1 : 0), 0);
    const chips = { all: rows.length, unread: count(x => !x.r.read_at), strong: count(x => x.pct >= 90), tailor: count(x => x.r.missing?.length) };
    const keep = { unread: x => !x.r.read_at, strong: x => x.pct >= 90 && x.r.reply_to, tailor: x => x.r.missing?.length }[q("f")];
    if (keep) rows = rows.filter(keep);
    if (view === "sent") {
      if (q("q").trim()) {
        const hit = matcher(q("q")), notes = new Map();
        for (const x of app.notes()) if (x.message_id) notes.set(x.message_id, [...(notes.get(x.message_id) || []), x.title + " " + x.body]);
        rows = rows.filter(({ r }) => { const j = r.job; return hit([j.recruiter_name, j.recruiter_phone, j.recruiter_email, r.reply_to, r.reply_cc, j.recruiter_company, j.end_client, j.job_title, r.subject, j.location,
          j.work_mode, j.pay_rate, j.employment_type, app.resumeFor(r)?.name, r.shared_by, r.source || "email", ...(notes.get(r.message_id) || [])]); });
      }
      rows.sort((a, b) => cmp(b.r.updated, a.r.updated));
    } else rows.sort(q("sort") === "newest" ? (a, b) => b.ts - a.ts || b.pct - a.pct : (a, b) => b.pct - a.pct || b.ts - a.ts);
    return { rows: rows.slice(0, n).map(x => x.r), total: rows.length, chips, any };
  }
  /** For the ⌘K box: the first few waiting and sent jobs that match. */
  search(typed) {
    const { app } = this, hit = matcher(typed), top = (rows, show) => {
      const out = [];
      for (const r of rows) {
        const j = r.job;
        if (hit([j.job_title, r.subject, j.recruiter_company, j.recruiter_name, j.recruiter_phone, r.reply_to, j.end_client, j.location, r.shared_by]) && out.push(show(r, j)) === 20) break;
      }
      return out;
    };
    const newest = app.byStatus("pending_review").map(r => [epochMs(r.received, r.updated) || 0, r]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    return {
      waiting: top(newest, (r, j) => ({ id: r.message_id, view: r.source === "chat" ? "chat" : "review", title: j.job_title || r.subject, side: (r.shared_by ? `from ${r.shared_by} · ` : "") + (j.recruiter_company || j.recruiter_name || "") })),
      sent: top(app.byStatus(...DONE).sort((a, b) => cmp(b.updated, a.updated)), (r, j) => ({ id: r.message_id, view: "sent", q: j.recruiter_name || j.recruiter_company || j.job_title || "", title: j.job_title || r.subject,
        side: (j.recruiter_name || j.recruiter_company || "") + (j.recruiter_phone ? ` · ${j.recruiter_phone}` : "") })) };
  }

  async page(query) {
    const { app } = this, q = k => query.get(k) || "", s = app.settings;
    const view = VIEWS.includes(q("view")) ? q("view") : "review", by = q("by"), list = ["review", "chat", "sent"].includes(view);
    const only = q("only").split(",").filter(Boolean).slice(0, 500), found = list ? this.find(new URLSearchParams({ view, by })) : { rows: [], total: 0, any: 0, chips: {} };
    if (only.length) found.rows = only.map(id => app.get(id)).filter(r => r && (view === "sent" ? DONE : ["pending_review"]).includes(r.status));
    const pending = view === "sent" ? [] : found.rows.map(i => {
      const r = app.resumeFor(i);
      const addresses = i.original?.emails_found || addressesIn(app.db.bodies[i.message_id] || i.job.job_description || "");
      const others = addresses.filter(a => ADDRESS.test(a) && !sameAccount(a, i.reply_to));
      return { ...i, others, review_state: app.reviewState(i), reply_cc: app.defaultCc(i), coverage_sort: Object.keys(i.tech_stack || {}).length ? i.coverage || 0 : 0, tailor_prompt: true, linkedin: app.linkedinLink(i), resume_scores: app.scoresFor(i),
        resume: r && r.missing ? { ...r, name: r.name + " (not in your folder)" } : r };
    });
    const notes = app.notes(), byJob = {};
    for (const n of notes) if (n.message_id) (byJob[n.message_id] ||= []).push(n);
    const done = app.byStatus(...DONE).sort((a, b) => cmp(b.updated, a.updated)), skipped = app.byStatus("rejected");
    const sent = (view === "sent" ? await app.whole(found.rows.map(r => r.message_id)) : []).map(d => ({ ...d, resume: app.resumeFor(d), notes: byJob[d.message_id] || [] }));
    const job = q("job"), note = q("note");
    let noteId = /^\d+$/.test(note) ? Number(note) : note === "new" || job ? "new" : null;
    if (noteId === null && notes.length) noteId = notes[0].id;
    const subs = app.submissions(), stamps = this.stamps(), shared = app.byStatus("pending_review", "sent", "drafted", "rejected");
    const test = s.test_mode ? s.test_recipient || "nobody yet: add a test address in Settings" : "";
    return this.draw("queue.html", {
      view, by, nobody: NOBODY, pending, any: found.any, total: found.total, chips: found.chips,
      counts: { review: stamps.review.length, chat: stamps.chat.length, sent: done.length, submissions: subs.length, skipped: skipped.length }, unread: this.unread(stamps), people: this.people(), sent, notes,
      nav_stamps: { ...stamps, sent: done.map(d => epochMs(d.updated) || 0), subs: subs.map(r => epochMs(r.date, r.created) || 0) },
      resumes: app.resumes, job_names: view === "notes" ? Object.fromEntries(done.map(d => [d.message_id, jobLabel(d)])) : {}, note_job: job, note_id: noteId,
      not_applying: view === "skipped" ? skipped.slice(0, Number(q("n")) || SKIPPED) : [], submissions: subs, sub_layout: app.layout(), dl_choices: dlChoices(subs),
      sharers: [...new Set(shared.sort((a, b) => cmp(b.updated, a.updated)).map(r => r.shared_by).filter(Boolean))],
      submitted_ids: new Set(subs.map(r => r.message_id)), templates: app.templates.all(), default_template: app.templates.defaultId(),
      placeholders: PLACEHOLDERS, errors: app.byStatus("error").slice(0, 20), live_seq: this.host.seq(),
      settings: { send_enabled: s.send_enabled, test_recipient: test }, vendor_data: view === "vendors" ? vendors.build(app) : null,
      config: s, ...(["resumes", "settings"].includes(view) ? this.host.pageInfo() : {}),
    });
  }
}
