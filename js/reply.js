// The reply's wording: fills a template with the job's details. The browser version of app/reply.py,
// app/reply_templates.py and app/tailor_prompt.py. The built-in templates come from there (js/gen/data.js).
import { BUILT_INS, PLACEHOLDERS, TAILOR_PROMPT } from "./gen/data.js";
import { SYMBOLS, firstName, nameFromAddress, ownAddresses, tidyTitle } from "./extract.js";
import { words } from "./py.js";
import * as ts from "./techstack.js";

export const ROTATE = "rotate";
export { PLACEHOLDERS };

/** Take emoji out of what you send. */
export const noEmoji = t => t.replace(SYMBOLS, "").replace(/[ \t]+(?=\n|$)/g, "").replace(/[ \t]{2,}/g, " ");

export function roleLine(job) {
  const title = (job.job_title ? tidyTitle(job.job_title) : "").replace(/\s+(?:position|role|opening|opportunity)$/i, "");
  const client = (job.end_client || "").split(/\s+[-–—|]\s+|\s*[(,]/)[0].trim();
  return title + (title && client ? ` with ${client}` : "");
}
export function greetingName(job) {
  const name = firstName(job.recruiter_name), addr = (job.recruiter_email || "").toLowerCase();
  return !name && addr.includes("@") && !ownAddresses().has(addr) ? firstName(nameFromAddress(addr)) : name;
}
const fill = (text, values) => text.replace(/\{\{|\}\}|\{(\w+)\}/g, (m, k) => k ? String(values[k] ?? "") : m[0]);

/** [subject, body]. legacy: the wording from before names and titles were tidied, only used to recognise an unedited reply. */
export function render(subject, job, template, me, legacy = false) {
  const values = { ...Object.fromEntries(Object.entries(job).map(([k, v]) => [k, typeof v === "string" ? noEmoji(v) : v])),
    candidate_name: me.candidate_name, candidate_phone: me.candidate_phone, candidate_email: me.candidate_email };
  if (legacy) {
    values.recruiter_first_name = words(job.recruiter_name)[0] || "there";
    values.role_line = job.job_title + (job.end_client ? ` with ${job.end_client}` : "");
  } else {
    values.recruiter_first_name = greetingName(job);
    values.role_line = roleLine(job);
    values.job_title = job.job_title ? tidyTitle(job.job_title) : "";
  }
  let body = noEmoji(fill(template, values));
  if (!legacy) {
    body = body.replace(/^(Dear)[ \t]+,/gm, "$1 Hiring Manager,").replace(/^(?:Hi|Hello|Hey)[ \t]+,/gm, "Hello,");
    body = body.replace(/\bthe[ \t]+(position|role|opportunity)\b/g, "the $1");
  }
  body = body.replace(/\n{3,}/g, "\n\n").trim() + "\n";
  return ["Re: " + noEmoji(subject.replace(/^\s*((re|fw|fwd)\s*:\s*)+/i, "")).trim(), body];
}

// ---------- Templates: the built-in ones plus yours (saved in the jobs file) ----------
export class Templates {
  constructor(db) { this.db = db; }
  get data() { return this.db.kv.templates ||= { custom: [], default: "standard", turn: 0 }; }
  all() { return [...BUILT_INS.map(t => ({ ...t, builtin: true })), ...this.data.custom.map(t => ({ ...t, builtin: false }))]; }
  get(id) { return this.all().find(t => t.id === id) || null; }
  defaultId() { const d = this.data.default; return d === ROTATE || this.get(d) ? d : "standard"; }
  setDefault(id) {
    if (id !== ROTATE && !this.get(id)) throw new Error("That template doesn't exist.");
    this.data.default = id;
  }
  pickForNewEmail() {
    const d = this.defaultId();
    if (d !== ROTATE) return this.get(d);
    const all = this.all();
    return all[this.data.turn++ % all.length];
  }
  check(name, body) {
    name = (name || "").trim(); body = (body || "").replace(/\r\n/g, "\n").trim() + "\n";
    if (!name || !body.trim()) throw new Error("A template needs a name and some text.");
    const unknown = [...new Set([...body.matchAll(/\{(\w+)\}/g)].map(m => m[1]))].filter(k => !(k in PLACEHOLDERS)).sort();
    if (unknown.length) throw new Error("Unknown placeholder: " + unknown.map(u => `{${u}}`).join(", "));
    return { name, body };
  }
  add(name, body) { this.data.custom.push({ id: "my-" + crypto.randomUUID().slice(0, 8), ...this.check(name, body) }); }
  update(id, name, body) {
    const next = this.check(name, body), t = this.data.custom.find(x => x.id === id);
    if (!t) throw new Error("Built-in templates can't be changed. Duplicate it to make your own version.");
    Object.assign(t, next);
  }
  delete(id) {
    this.data.custom = this.data.custom.filter(t => t.id !== id);
    if (this.data.default === id) this.data.default = "standard";
  }
}

/** The prompt you paste into Claude to tailor your resume to a job. */
export function tailorPrompt(job, stack, resumeText) {
  const none = "(not stated)", [, missing] = ts.coverage(stack, resumeText);
  return fill(TAILOR_PROMPT, {
    job_title: job.job_title || none, end_client: job.end_client || none, location: job.location || none,
    experience: job.experience || none, visa: job.visa_requirements || none, tech_stack: ts.asText(stack) || "(none detected)",
    stack_inline: Object.values(stack).flatMap(n => n.slice(0, 3)).join(", ") || "the JD's main skills",
    missing: missing.join(", ") || "none", job_description: job.job_description,
    resume_text: resumeText || "(resume file not found; attach it to the chat)",
  });
}
