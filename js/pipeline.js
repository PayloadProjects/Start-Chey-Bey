// What happens to each job: an email becomes a job to review, you approve or skip it, and so on.
// The browser version of app/pipeline.py and app/store.py. Everything lives in `db`, a plain object that store.js fills from
// this browser's database and saves back, one changed job at a time. Nothing here touches the page, Gmail or the disk directly.
import { DEFAULT_SUB_COLUMNS, EDITABLE, RX } from "./gen/data.js";
import * as ex from "./extract.js";
import * as ts from "./techstack.js";
import { rank } from "./matching.js";
import { noEmoji, render, tailorPrompt, Templates } from "./reply.js";
import { formatEmailDate, hex, match, now, strip, splitlines, words } from "./py.js";

export const DB_VERSION = 1;
export const DEFAULT_SETTINGS = { gmail_address: "", candidate_name: "", candidate_phone: "", candidate_email: "",
  default_cc: "", chat_contacts: "", test_mode: true, test_recipient: "", send_enabled: false, days_back: 30, auto_check: true, auto_check_seconds: 60 };
/** An empty jobs file. address: the Gmail account it is for, when that's known already. */
export const newDb = (address = "") => ({ app: "job-replies", version: DB_VERSION, saved: "",
  settings: { ...DEFAULT_SETTINGS, gmail_address: address, candidate_email: address, test_recipient: address },
  emails: {}, submissions: [], notes: [], kv: {}, resumes: {}, gmail_seen: {}, bodies: {} });
/** Validate one mailbox at a time. */
export const ADDRESS = /^[^\s@<>,;:"\x00-\x1f\x7f]+@[^\s@<>,;:"\x00-\x1f\x7f]+\.[^\s@<>,;:"\x00-\x1f\x7f]+$/;
function singleMailbox(value) {
  if (typeof value !== "string" || /[\r\n]/.test(value) || !ADDRESS.test(value.trim()) ||
      value.trim().length > 254 || /[():;"\\[\]]/.test(value)) throw Error("Enter valid Cc addresses separated by commas.");
  return value.trim();
}

export function checkedCc(value = "", to = "") {
  if (typeof value !== "string" || /[\r\n]/.test(value)) throw Error("Enter valid Cc addresses separated by commas.");
  if (!value.trim()) return "";
  const seen = new Set([account(to)]);
  return value.split(",").map(singleMailbox).filter(email => {
    const key = account(email);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).join(", ");
}

export function chatContacts(text = "") {
  const contacts = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const split = line.indexOf("="), name = line.slice(0, split).trim().toLowerCase();
    if (split < 1 || !name || contacts.has(name)) throw Error("Use one unique name per line, e.g. Ravi = ravi@example.com.");
    contacts.set(name, singleMailbox(line.slice(split + 1)));
  }
  return contacts;
}
/** One spelling for each Gmail account. Google ignores capitals, and at gmail.com also dots and anything after a "+". */
export function account(address) {
  const [, name, host] = /^([^@]+)@([^@]+)$/.exec(String(address || "").trim().toLowerCase()) || [];
  if (!host) return "";
  return /^(gmail|googlemail)\.com$/.test(host) ? name.split("+")[0].replace(/\./g, "") + "@gmail.com" : `${name}@${host}`;
}
export const sameAccount = (a, b) => !!account(a) && account(a) === account(b);
/** Whether a jobs file holds anything that came from a person's email or was typed in. */
export const hasData = db => [db.emails, db.gmail_seen, db.submissions, db.notes].some(x => Object.keys(x).length > 0);
export const JOB_ID = /^(?:chat-)?[0-9a-f]{16}$/;  // every id the app makes looks like this
const isObject = v => !!v && typeof v === "object" && !Array.isArray(v);
const WORDS = ["job_title", "end_client", "location", "work_mode", "employment_type", "duration", "pay_rate", "visa_requirements", "experience", "recruiter_name", "recruiter_company", "recruiter_email", "recruiter_phone", "job_description"];
const ROW_WORDS = ["status", "subject", "sender", "received", "updated", "reply_to", "reply_cc", "reply_subject", "reply_body", "resume_path", "shared_by", "source", "replied_at", "template_id", "error"];
const strings = v => Array.isArray(v) ? v.filter(x => typeof x === "string") : [];
/** Makes sure every part of a job is the kind of value the pages expect, so a damaged or edited file can't stop the app from opening. */
function tidy(row, odd) {
  for (const k of ROW_WORDS) if (row[k] != null && typeof row[k] !== "string") row[k] = "";
  if (["pending_review", "sent", "drafted", "rejected"].includes(row.status) && !isObject(row.job)) odd("a job");
  if (row.original !== undefined && !isObject(row.original)) row.original = {};
  if (row.original?.emails_found) row.original.emails_found = strings(row.original.emails_found);
  if (row.tech_stack) row.tech_stack = isObject(row.tech_stack) ? Object.fromEntries(Object.entries(row.tech_stack).map(([k, v]) => [k, strings(v)])) : {};
  if (row.missing) row.missing = strings(row.missing);
  if (row.coverage != null && typeof row.coverage !== "number") row.coverage = 0;
  const e = row.skill_edits;
  if (e) row.skill_edits = { added: Array.isArray(e.added) ? e.added.filter(x => strings(x).length === 2) : [], removed: strings(e.removed) };
  if (!isObject(row.job)) return delete row.job;
  for (const k of WORDS) if (row.job[k] != null && typeof row.job[k] !== "string") row.job[k] = "";
  row.job.edited = strings(row.job.edited);
}
// The long texts of a job are most of its size. The database keeps them apart (store.js), and once a job isn't waiting any more
// they are only read when it is shown.
const TEXTS = ["original", "reply_body"];
export const hasTexts = row => TEXTS.some(k => k in row) || (!!row.job && "job_description" in row.job);
/** A job without its long texts, and those texts. */
export function apart(row, body) {
  const { original, reply_body, ...short } = row, texts = { original, reply_body, body };
  if (row.job) ({ job_description: texts.job_description, ...short.job } = row.job);
  return [short, texts];
}
/** The whole job again. Its email's body comes back as `body`. */
export function together(short, texts = {}) {
  const row = { ...short };
  for (const k of [...TEXTS, "body"]) if (texts[k] !== undefined) row[k] = texts[k];
  if (row.job && texts.job_description !== undefined) row.job = { ...row.job, job_description: texts.job_description };
  return row;
}
/** A jobs file or backup may come from someone else. Test mode is off only if the file clearly says so, and links only go where the app puts them. */
function checked(db) {
  const odd = what => { throw new Error(`That jobs file has ${what} this app never writes, so it wasn't opened. Use a copy you saved yourself.`); };
  for (const k of ["emails", "kv", "resumes", "gmail_seen", "bodies", "settings"]) if (!isObject(db[k])) odd(`a "${k}" part`);
  for (const k of ["submissions", "notes"]) if (!Array.isArray(db[k]) || !db[k].every(isObject)) odd(`a "${k}" part`);
  for (const [id, row] of Object.entries(db.emails)) {
    if (!JOB_ID.test(id) || !isObject(row)) odd("a job");
    row.message_id = id; tidy(row, odd);
    if (row.gmail_link && !String(row.gmail_link).startsWith("https://mail.google.com/")) row.gmail_link = "";
  }
  for (const [id, body] of Object.entries(db.bodies)) db.bodies[id] = ex.tame(String(body));
  const s = db.settings, between = (v, low, high, or) => Math.max(low, Math.min(high, Math.trunc(v) || or));
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) if (typeof v === "string" && typeof s[k] !== "string") s[k] = v;
  s.test_mode = s.test_mode !== false; s.send_enabled = s.send_enabled === true; s.auto_check = s.auto_check !== false;
  try { s.default_cc = checkedCc(s.default_cc); } catch { s.default_cc = ""; }
  try { chatContacts(s.chat_contacts); } catch { s.chat_contacts = ""; }
  if (!ADDRESS.test(s.test_recipient)) s.test_recipient = "";
  s.gmail_address = s.gmail_address.trim();
  if (!ADDRESS.test(s.gmail_address)) s.gmail_address = "";  // no owner: the app asks before it is used with an account
  s.days_back = between(s.days_back, 1, 90, 30); s.auto_check_seconds = between(s.auto_check_seconds, 30, 3600, 60);
  return db;
}
/** Everything a jobs file should have, checked, with what an older version didn't have filled in. */
export const checkDb = db => checked({ ...newDb(), ...db, settings: { ...DEFAULT_SETTINGS, ...db.settings } });
/** Checks a file you opened is a jobs file, and fills in anything an older version didn't have. */
export function readDb(text) {
  let db;
  try { db = JSON.parse(text); } catch { throw new Error("That file isn't a Start-Chey-Bey jobs file (it isn't readable JSON)."); }
  if (db?.app === "job-replies-backup") throw new Error("That is one file of a backup folder. Use Open a backup folder instead, and pick the whole folder.");
  if (!db || db.app !== "job-replies" || typeof db.emails !== "object") throw new Error("That file isn't a Start-Chey-Bey jobs file.");
  if (db.version > DB_VERSION) throw new Error("That jobs file was made by a newer version of the app. Reload this page to update it.");
  return checkDb(db);
}

const SUB_FIELDS = ["date", "dl_shared", "recruiter", "job_id_location", "client", "vendor_company", "vendor_name", "email", "phone"];
const CUSTOM_KEY = /^c_[0-9a-f]{6,12}$/;
const REFRESHABLE = ["job_title", "end_client", "location", "work_mode", "employment_type", "duration", "pay_rate", "visa_requirements", "experience"];
export const TYPED = { pending_review: "This job is already in your list.", sent: "You already applied to this job.",
  drafted: "You already applied to this job.", rejected: "You marked this job as not applying." };
export class AlreadyAdded extends Error {
  constructor(id, status) { super(TYPED[status] || "This job was already added."); this.id = id; this.status = status; }
}
const CORRECTABLE = ["employment_type", "duration"];  // a re-read of the whole email may also correct these
const gmailLink = id => "https://mail.google.com/mail/u/0/#search/" + encodeURIComponent("rfc822msgid:" + strip(id, "<>"));
export const emailId = async e => (await hex("SHA-1", e.message_id_header || e.from + e.subject + e.date)).slice(0, 16);

export class Pipeline {
  /** changed: called after every change, so it gets saved. Told which job, when it was one. */
  constructor(db, changed = () => {}) {
    this.db = db; this.rev = 0; this.changed = id => { this.rev++; changed(id); }; this.templates = new Templates(db);
    this.texts = null;  // reads the long texts of jobs that aren't waiting any more: async ids => [texts]. null: they are all in db
    this.resumes = [];  // read from your folder: {id, name, text}
    this.scores = new Map();
    this.updateOwn();
  }
  get settings() { return this.db.settings; }
  /** The one Gmail account this jobs file belongs to, or "" until the first sign-in. */
  get owner() { return this.settings.gmail_address; }
  /** Locks the jobs file to a Gmail account. It can be done once: a file never moves to another account. */
  claim(address) {
    if (sameAccount(this.owner, address)) return;
    if (this.owner) throw new Error(`This belongs to ${this.owner}, so it can't be used with ${address}.`);
    if (!ADDRESS.test(address)) throw new Error("Google didn't say which account this is. Sign in again.");
    const s = this.settings;
    s.gmail_address = address;
    this.saveSettings({ test_recipient: s.test_recipient || address, candidate_email: s.candidate_email || address });
  }
  updateOwn() { const s = this.settings; ex.setOwnAddresses([s.gmail_address, s.candidate_email, s.test_recipient]); }

  // ---------- rows ----------
  get(id) { return Object.hasOwn(this.db.emails, id) ? this.db.emails[id] : null; }
  /** These jobs with their long texts, which `db` only keeps for waiting jobs. */
  async whole(ids) {
    const texts = this.texts ? await this.texts(ids) : [];
    return ids.map((id, i) => { const row = this.get(id); return row && (hasTexts(row) || !texts[i] ? row : together(row, texts[i])); });
  }
  save(id, values) {
    const row = this.db.emails[id] ||= { message_id: id };
    Object.assign(row, values, { updated: now() });
    this.changed(id);
    return row;
  }
  byStatus(...statuses) {  // in the order the Mac app's database gives them
    return Object.values(this.db.emails).filter(r => statuses.includes(r.status))
      .sort((a, b) => (b.received || "") > (a.received || "") ? 1 : (b.received || "") < (a.received || "") ? -1 : 0);
  }
  need(id, status) {
    const item = this.get(id);
    if (!item || (status && item.status !== status)) throw new Error(status ? "This email is not waiting for review." : "Job not found.");
    return item;
  }

  // ---------- resumes ----------
  /** The resumes found in the folder. Waiting jobs get the one that fits best now. Returns how many changed. */
  setResumes(list) {
    this.resumes = list; this.scores.clear();
    return this.rescorePending();
  }
  resumeFor(item) {
    if (!item.resume_path) return null;
    const file = item.resume_path.split("/").pop();
    const r = this.resumes.find(r => r.id === item.resume_path);
    if (r) return r;
    const known = this.db.resumes[item.resume_path];
    return { id: item.resume_path, name: (known && known.name) || file.replace(/\.\w+$/, ""), missing: true };
  }
  scoreAll(stack, title = "", jd = "", key = "") {
    if (!key) return rank(stack, this.resumes, title, jd);
    const sig = JSON.stringify([stack, title, jd]), hit = this.scores.get(key);  // remembered per job: the page asks on every redraw
    if (hit && hit.sig === sig) return hit.rows;
    const rows = rank(stack, this.resumes, title, jd);
    this.scores.set(key, { sig, rows });
    return rows;
  }
  scoresFor(item) { const j = item.job || {}; return this.scoreAll(item.tech_stack || {}, j.job_title, j.job_description, item.message_id); }
  /** The match %, the missing skills and the attached resume for a job. */
  withResume(stack, r) {
    const [coverage, missing] = ts.coverage(stack, r && !r.missing ? r.text : "");
    return { resume_path: r ? r.id : "", coverage, missing };
  }
  rescorePending() {
    let n = 0;
    if (!this.resumes.length) return 0;
    for (const item of this.byStatus("pending_review")) {
      const current = this.resumeFor(item);
      // Never replace an explicitly chosen attachment just because its file disappeared.
      if (item.resume_manual && current?.missing) continue;
      const keep = current && item.resume_manual;
      const best = keep ? current : this.resumes.find(r => r.id === this.scoresFor(item)[0].id);
      const next = this.withResume(item.tech_stack || {}, best);
      if (next.resume_path !== item.resume_path || next.coverage !== item.coverage || String(next.missing) !== String(item.missing)) {
        if (next.resume_path !== item.resume_path) n++;
        this.save(item.message_id, { ...next, resume_manual: keep ? item.resume_manual : "" });
      }
    }
    return n;
  }
  chooseResume(id, resumeId) {
    const item = this.need(id, "pending_review"), r = this.resumes.find(x => x.id === resumeId);
    if (!r) throw new Error("That resume isn't in your folder.");
    this.save(id, { ...this.withResume(item.tech_stack, r), resume_manual: "1" });
  }
  prompt(id, item = this.need(id)) {
    const r = this.resumeFor(item);
    return tailorPrompt(item.job, item.tech_stack || {}, r && !r.missing ? r.text : "");
  }

  // ---------- new jobs ----------
  /** One email from Gmail. Returns {outcome: "queued" | "skipped" | "seen" | "error", reason, job}. */
  async addEmail(email) {
    const id = email.id || await emailId(email);
    if (this.get(id)) return { outcome: "seen" };
    try {
      const job = ex.parseEmail(email);
      if (!job.is_job_opportunity) {  // only the id and the reason are kept, so the file stays small
        this.save(id, { status: "skipped", error: "Skipped: " + job.skip_reason });
        return { outcome: "skipped", reason: job.skip_reason };
      }
      this.queue(id, email, job);
      return { outcome: "queued", job: { id, title: job.job_title || email.subject,
        from: job.recruiter_company || job.recruiter_name || email.from.replace(/\s*<.*/, "") } };
    } catch (e) {
      console.error(e);
      this.save(id, { status: "error", subject: email.subject, received: email.date, error: String(e.message).slice(0, 2000) });
      return { outcome: "error" };
    }
  }
  queue(id, email, job, source = "email", sharedBy = "") {
    const chat = source === "chat", template = chat ? this.templates.get("apply") : this.templates.pickForNewEmail();
    const [subject, reply] = render(email.subject, job, template.body, this.settings);
    const stack = ts.detect(`${job.job_title}\n${job.job_description}`);
    const best = this.resumes.length ? this.resumes.find(r => r.id === this.scoreAll(stack, job.job_title, job.job_description)[0].id) : null;
    const { body, id: _, ...original } = email;
    if (!chat) this.db.bodies[id] = body || "";  // the whole text, while the job waits, so better rules can read it again
    this.save(id, { gmail_link: email.message_id_header ? gmailLink(email.message_id_header) : "", received: email.date, sender: email.from,
      subject: email.subject, status: "pending_review", original, job, reply_to: chat ? email.to_guess : job.recruiter_email,
      reply_subject: chat ? this.newSubject(job) : subject, reply_body: reply, template_id: template.id, tech_stack: stack,
      ...this.withResume(stack, best), source, shared_by: sharedBy, read_at: null });
  }
  newSubject(job) {
    const me = this.settings.candidate_name;
    return `Application for ${job.job_title || "the open role"}` + (me ? ` – ${me}` : "");
  }
  /** A job description pasted from Google Chat. Returns its id. */
  async addFromChat(text, sharedBy = "", senderEmail = "") {
    text = ex.tame((text || "").replace(/\r\n/g, "\n").trim());
    if (text.length < 40) throw new Error("Paste the whole job description (it looks too short).");
    if (!sharedBy.trim()) {
      // Only accept an inline address in a timestamped sender header.
      const header = /^([^\n<>]+?)\s*<([^<>\s]+@[^<>\s]+)>/.exec(text);
      const m = match(RX.pipeline_CHAT_HEADER, header ? header[1] + text.slice(header[0].length) : text);
      sharedBy = m ? m[1] : "";
      if (m && header && !senderEmail) senderEmail = header[2];
    }
    const sender = senderEmail || sharedBy.trim().match(/<([^<>]+)>$/)?.[1] || sharedBy.trim();
    let mailbox = "";
    try { mailbox = singleMailbox(sender); } catch { /* A name alone is not a mailbox. */ }
    const id = "chat-" + (await hex("SHA-1", text.replace(/\s+/g, " ").toLowerCase())).slice(0, 16), old = this.get(id);
    if (old && old.status === "deleted") delete this.db.emails[id];
    else if (old) {
      // A later extension import can supply missing sender data for the exact same pending post.
      const name = sharedBy.trim();
      if (old.source === "chat" && old.status === "pending_review" && senderEmail && mailbox && name &&
          !old.original?.sender_email && (!old.shared_by || old.shared_by === name) &&
          (!old.original?.shared_by || old.original.shared_by === name) && !sameAccount(old.reply_to, mailbox)) {
        this.save(id, { shared_by: name, original: { ...old.original, shared_by: name, sender_email: mailbox } });
        return id;
      }
      throw new AlreadyAdded(id, old.status);
    }
    const sharer = mailbox || chatContacts(this.settings.chat_contacts).get(sharedBy.trim().toLowerCase());
    const first = splitlines(text).map(l => strip(l, " *#:-")).find(Boolean) || "", addrs = ex.addressesIn(text).filter(a => !sameAccount(a, sharer)), to = addrs[0] || "";
    const email = { id, from: "", reply_to: "", subject: first.slice(0, 150), date: formatEmailDate(), body: text, message_id_header: "",
      references: "", to_guess: to, emails_found: addrs, shared_by: sharedBy.trim(), sender_email: mailbox };
    const job = ex.parseEmail(email);
    job.recruiter_email = to;
    job.recruiter_name = ex.nameFromAddress(to);
    job.recruiter_company = ex.companyFromDomain(to) || job.recruiter_company;
    job.recruiter_phone = ex.phoneNear(text, to);
    this.queue(id, email, job, "chat", sharedBy.trim());
    return id;
  }

  defaultCc(item) {
    const s = this.settings;
    if (item.source !== "chat") return checkedCc(s.default_cc, item.reply_to);
    // Only use a mailbox explicitly supplied as the sharer. Never guess from the job text.
    const by = (item.shared_by || "").trim();
    const email = by.match(/<([^<>]+)>$/)?.[1] || by;
    try {
      if (email && ADDRESS.test(email)) return checkedCc(email, item.reply_to);
    } catch { /* A display name may contain punctuation. */ }
    if (item.original?.shared_by === by && item.original.sender_email) {
      try { return checkedCc(singleMailbox(item.original.sender_email), item.reply_to); } catch { return ""; }
    }
    return checkedCc(chatContacts(s.chat_contacts).get(by.toLowerCase()), item.reply_to);
  }

  // A rendered card can outlive a folder rescan or a settings change.
  reviewState(item) {
    const r = this.resumeFor(item), s = this.settings;
    return JSON.stringify([item.message_id, r?.id, r?.sha256, !!r?.missing, this.owner,
      s.send_enabled, s.test_mode, s.test_recipient, item.source === "chat" ? s.chat_contacts : s.default_cc]);
  }

  // ---------- replying ----------
  /** Where a reply really goes: your test address in test mode. Throws when test mode has no address yet. */
  recipient(to) {
    const s = this.settings;
    if (s.test_mode === false) return to;
    if (!ADDRESS.test(s.test_recipient)) throw new Error("Test mode is on but has no test address. Add one in Settings.");
    return s.test_recipient;
  }
  /** Approve a reply: deliver(message, send) puts it in Gmail Drafts, or sends it when sending is on. */
  async approve(id, subject, body, to, deliver, cc = "") {
    const item = this.need(id, "pending_review"), r = this.resumeFor(item);
    if (this.busy?.has(id)) throw new Error("This reply is already on its way.");
    if (!r) throw new Error("No resume is attached. Pick your resumes folder on the Resumes page.");
    if (r.missing) throw new Error(`The resume "${r.name}" isn't in your folder right now. Pick another one, or check the Resumes page.`);
    to = (to || "").trim();
    if (!ADDRESS.test(to)) throw new Error("Type a valid email address in To.");
    subject = noEmoji(subject).replace(/\s+/g, " ").trim(); body = noEmoji(body.replace(/\r\n/g, "\n"));
    const copy = this.settings.test_mode === false ? checkedCc(cc, to) : "";
    const send = this.settings.send_enabled, message = { to: this.recipient(to), cc: copy, subject, body, original: item.original, resume: r };
    (this.busy ||= new Set()).add(id);
    try { await deliver(message, send); } finally { this.busy.delete(id); }
    delete this.db.bodies[id];
    this.save(id, { status: send ? "sent" : "drafted", reply_to: to, reply_cc: copy, reply_subject: subject, reply_body: body, replied_at: send ? now() : "" });
  }
  reject(id) { this.need(id); delete this.db.bodies[id]; this.save(id, { status: "rejected" }); }
  /** Where to answer a waiting job that came from a LinkedIn message: the conversation there, or the email. "" for other jobs. */
  linkedinLink(item) {
    if (item.source === "chat" || !ex.fromLinkedin(item.sender || "")) return "";
    return ex.linkedinThread(this.db.bodies[item.message_id] || "") || item.gmail_link || "https://www.linkedin.com/messaging/";
  }
  /** You answered on LinkedIn yourself: move the job to Sent. Nothing is emailed. */
  repliedOnLinkedin(id) {
    const item = this.get(id);
    if (!item || item.status !== "pending_review") throw new Error("This job is not waiting for a reply.");
    if (!this.linkedinLink(item)) throw new Error("This job didn't come from LinkedIn.");
    delete this.db.bodies[id];
    this.save(id, { status: "sent", source: "linkedin", reply_to: "", resume_path: "", replied_at: now() });
  }
  setDeleted(ids, on) {
    const [from, to] = on ? ["rejected", "deleted"] : ["deleted", "rejected"];
    return ids.filter(id => this.get(id)?.status === from && this.save(id, { status: to }));
  }
  setRead(ids, read) {
    for (const id of ids) { const r = this.get(id); if (r && !r.read_at === read) { r.read_at = read ? now() : null; this.changed(id); } }
  }

  // ---------- changing a job ----------
  useTemplate(id, templateId) {
    const item = this.need(id, "pending_review"), t = this.templates.get(templateId);
    if (!t) throw new Error("That template doesn't exist.");
    const body = render(item.subject, item.job, t.body, this.settings)[1];
    this.save(id, { reply_body: body, template_id: templateId });
    return body;
  }
  appWritten(item, job, t, me = this.settings) {  // the reply is still exactly as the app wrote it, so it may be rewritten
    const body = (item.reply_body || "").trim();
    return [false, true].some(legacy => render(item.subject, job, t.body, me, legacy)[1].trim() === body);
  }
  updateDetails(id, fields, byHand = true) {
    const item = this.need(id), old = item.job, clean = {};
    for (const [k, v] of Object.entries(fields)) if (EDITABLE.includes(k)) clean[k] = words(String(v)).join(" ");
    const job = { ...old, ...clean }, changed = {}, row = { job }, t = this.templates.get(item.template_id);
    if (byHand) job.edited = [...new Set([...old.edited, ...Object.keys(clean).filter(k => clean[k] !== old[k])])];
    if (item.status === "pending_review" && t) {
      if (this.appWritten(item, old, t)) row.reply_body = changed.body = render(item.subject, job, t.body, this.settings)[1];
      if (item.source === "chat" && item.reply_subject === this.newSubject(old)) row.reply_subject = changed.subject = this.newSubject(job);
    }
    this.save(id, row);
    return changed;
  }
  changeSkills(id, add = "", remove = "") {
    const item = this.need(id), same = (a, b) => a.toLowerCase() === b.toLowerCase();
    let stack = structuredClone(item.tech_stack || {});
    const edits = structuredClone(item.skill_edits || { added: [], removed: [] });
    if (add.trim()) {
      const [cat, name] = ts.place(add);
      if (!Object.values(stack).flat().some(n => same(n, name))) (stack[cat] ||= []).push(name);
      edits.removed = edits.removed.filter(n => !same(n, name));
      if (!edits.added.some(([, n]) => same(n, name))) edits.added.push([cat, name]);
    }
    if (remove) {
      stack = Object.fromEntries(Object.entries(stack).map(([c, n]) => [c, n.filter(x => x !== remove)]).filter(([, n]) => n.length));
      edits.added = edits.added.filter(([, n]) => n !== remove);
      if (!edits.removed.includes(remove)) edits.removed.push(remove);
    }
    const { coverage, missing } = this.withResume(stack, this.resumeFor(item));
    this.save(id, { tech_stack: stack, coverage, missing, skill_edits: edits });
    return { stack, coverage, missing, prompt: this.prompt(id) };
  }
  /** Saves Settings. Waiting replies you haven't edited are written again with the new name, phone and email. */
  saveSettings(values) {
    if ("gmail_address" in values) throw new Error("A jobs file stays with its Gmail account.");  // see claim()
    const before = { ...this.settings };
    Object.assign(this.settings, values);
    this.updateOwn();
    for (const item of this.byStatus("pending_review")) {
      const t = this.templates.get(item.template_id);
      if (!t || !this.appWritten(item, item.job, t, before)) continue;
      item.reply_body = render(item.subject, item.job, t.body, this.settings)[1];
      this.changed(item.message_id);
      if (item.source === "chat" && before.candidate_name !== this.settings.candidate_name
          && item.reply_subject.startsWith(`Application for ${item.job.job_title || "the open role"}`)) item.reply_subject = this.newSubject(item.job);
    }
    this.changed();
  }

  // ---------- people who share jobs in chat ----------
  setSharedBy(id, name) { const r = this.need(id); r.shared_by = name.trim(); this.changed(id); }
  renameSharer(old, name) {
    const rows = Object.values(this.db.emails).filter(r => r.source === "chat" && (r.shared_by || "") === old);
    rows.forEach(r => { r.shared_by = name.trim(); this.changed(r.message_id); });
    return rows.length;
  }

  // ---------- submissions ----------
  submissions() { return this.db.submissions.map(({ extra, ...r }) => ({ ...r, ...extra })); }
  /** text: the job description, which a sent job no longer holds itself (see whole). */
  markSubmission(id, text = this.get(id)?.job?.job_description || "") {
    const item = this.get(id);
    if (!item || !["sent", "drafted"].includes(item.status)) throw new Error("Only a job you replied to can be marked as a submission.");
    if (this.db.submissions.some(r => r.message_id === id)) return;
    const j = item.job, m = RX.pipeline_JOB_ID.exec(`${item.subject}\n${text}`), d = new Date();
    this.db.submissions.push({ message_id: id, date: [d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("/") + "/" + d.getFullYear(),
      dl_shared: "", recruiter: j.recruiter_name, job_id_location: [m ? m[1] : "", j.location].filter(Boolean).join(" / "), client: j.end_client,
      vendor_company: j.recruiter_company, vendor_name: j.recruiter_name, email: j.recruiter_email || item.reply_to || "", phone: j.recruiter_phone,
      created: now() });
    this.changed();
  }
  unmarkSubmission(id) { this.db.submissions = this.db.submissions.filter(r => r.message_id !== id); this.changed(); }
  updateSubmission(id, fields) {
    const r = this.db.submissions.find(x => x.message_id === id);
    if (!r) throw new Error("That submission is gone.");
    for (const [k, v] of Object.entries(fields)) {
      if (SUB_FIELDS.includes(k)) r[k] = v;
      else if (CUSTOM_KEY.test(k)) (r.extra ||= {})[k] = v;
    }
    this.changed();
  }
  layout(cols = this.db.kv.submission_layout) {
    const builtin = Object.fromEntries(DEFAULT_SUB_COLUMNS), out = [], seen = new Set();
    for (const c of Array.isArray(cols) ? cols : []) {
      const key = String(c?.key ?? "");
      if (seen.has(key) || !(Object.hasOwn(builtin, key) || CUSTOM_KEY.test(key))) continue;
      seen.add(key);
      out.push({ key, label: builtin[key] || words(String(c.label || "")).join(" ").slice(0, 60) || "New column", custom: !builtin[key],
        hidden: !!c.hidden, width: Number(c.width) ? Math.max(60, Math.min(Math.trunc(c.width), 900)) : null });
    }
    DEFAULT_SUB_COLUMNS.forEach(([key, label], i) => {  // a built-in column can't be lost
      if (!seen.has(key)) out.splice(Math.min(i, out.length), 0, { key, label, custom: false, hidden: false, width: null });
    });
    return out;
  }
  saveLayout(cols) {
    const layout = this.db.kv.submission_layout = this.layout(cols), kept = new Set(layout.filter(c => c.custom).map(c => c.key));
    for (const r of this.db.submissions) for (const k of Object.keys(r.extra || {})) if (!kept.has(k)) delete r.extra[k];
    this.changed();
    return layout;
  }

  // ---------- notes ----------
  notes() { return [...this.db.notes].sort((a, b) => a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : b.id - a.id); }
  addNote(title, body, messageId) {
    const id = this.db.kv.last_note = Math.max(this.db.kv.last_note || 0, ...this.db.notes.map(n => n.id)) + 1, t = now();
    this.db.notes.push({ id, title, body, message_id: messageId || null, created: t, updated: t });
    this.changed();
    return id;
  }
  updateNote(id, title, body, messageId) {
    const n = this.db.notes.find(x => x.id === id);
    if (!n) throw new Error("That note is gone.");
    Object.assign(n, { title, body, message_id: messageId || null, updated: now() });
    this.changed();
  }
  deleteNote(id) { this.db.notes = this.db.notes.filter(n => n.id !== id); this.changed(); }

  // ---------- after an update to the rules ----------
  /** Reads the waiting jobs again with the current rules: fills empty details, finds skills again. Your own edits stay. */
  refresh() {
    for (const item of this.byStatus("pending_review")) {
      const job = item.job, o = item.original || {};
      if (item.source !== "chat" && !job.edited.length && ex.notAJobReason(item.subject || "", job.job_description || "", item.sender || "")) {
        delete this.db.bodies[item.message_id];
        this.save(item.message_id, { status: "skipped" });
        continue;
      }
      const whole = this.db.bodies[item.message_id] || "", fields = {};
      const fresh = ex.parseEmail({ subject: o.subject || item.subject || "", body: whole || job.job_description, from: item.sender || "", reply_to: whole ? o.reply_to : "" });
      for (const k of REFRESHABLE) {
        const fix = whole && CORRECTABLE.includes(k);
        if (!job.edited.includes(k) && fresh[k] !== job[k] && (fix || (fresh[k] && !job[k]))) fields[k] = fresh[k];
      }
      if (Object.keys(fields).length) this.updateDetails(item.message_id, fields, false);
      const edits = item.skill_edits || { added: [], removed: [] }, gone = new Set(edits.removed.map(n => n.toLowerCase()));
      const stack = Object.fromEntries(Object.entries(ts.detect(`${item.job.job_title}\n${item.job.job_description}`))
        .map(([c, n]) => [c, n.filter(x => !gone.has(x.toLowerCase()))]).filter(([, n]) => n.length));
      for (const [c, n] of edits.added) if (!Object.values(stack).flat().some(x => x.toLowerCase() === n.toLowerCase())) (stack[c] ||= []).push(n);
      if (JSON.stringify(stack) !== JSON.stringify(item.tech_stack)) this.save(item.message_id, { tech_stack: stack });
    }
    this.rescorePending();
  }
}
