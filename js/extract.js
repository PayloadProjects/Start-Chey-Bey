// Reads a recruiter email: title, client, location, rate, recruiter... No AI.
// The browser version of app/extract.py. The word lists and patterns come from that file (js/gen/data.js), so a new
// label added there works here after `python web/build.py`. tests/parity.test.mjs checks both give the same answers.
import { FIELD_LABELS, JD_HEADINGS, KEEP_CAPS, COMPANY_ENDINGS, GENERIC_MAILBOXES, NOT_A_NAME, RX } from "./gen/data.js";
import { capitalize, esc, finditer, match, matchAt, parseaddr, splitlines, strip, test, title as titleCase, words } from "./py.js";

const X = n => RX["extract_" + n];
export const SYMBOLS = X("SYMBOLS");
const PHONE = X("PHONE"), EMAIL = X("EMAIL"), ROLE_WORDS = X("ROLE_WORDS"), SIGNOFF = X("SIGNOFF");
const RE_FWD = /^\s*((re|fw|fwd)\s*:\s*)+/i;

export const FIELDS = ["is_job_opportunity", "skip_reason", "recruiter_name", "recruiter_company", "recruiter_email", "recruiter_phone",
  "end_client", "job_title", "location", "work_mode", "employment_type", "duration", "pay_rate", "visa_requirements", "experience",
  "job_description", "forwarded", "edited"];
export function blankJob(values = {}) {
  const job = {};
  for (const f of FIELDS) job[f] = f === "edited" ? [] : f === "is_job_opportunity" || f === "forwarded" ? false : "";
  return Object.assign(job, values);
}

/** Your own addresses (never the recruiter). Set by the app from Settings and the signed-in account. */
let own = new Set();
export const setOwnAddresses = list => { own = new Set(list.filter(Boolean).map(a => a.toLowerCase())); };
export const ownAddresses = () => own;

/** Reading takes longer and longer on a huge email, or one with thousands of blank lines, and one made that way on purpose
    could freeze the tab. No real job email is this long. */
export const tame = (t, max = 50000) => t.replace(/\s{200,}/g, r => r.slice(0, 200)).slice(0, max).toWellFormed();
const plain = t => t.replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(SYMBOLS, "");
export const clean = v => strip(v.replace(SYMBOLS, "").replace(/\s+/g, " "), " \t:-–*•⦁|").slice(0, 200);

/** If the email was forwarded: the original message and its sender. */
function unforward(body, sender) {
  const m = X("FORWARD_MARKERS").exec(body);
  if (!m) return [body, sender, false];
  const rest = body.slice(m.index + m[0].length);
  const header = /(?<![^\n])From:\s*([^\n]+)(?![^\n])/i.exec(rest.slice(0, 1500));
  const end = /(?<![^\n])(?:Subject|To|Cc|Date):[^\n]*\n\s*\n/i.exec(rest.slice(0, 3000));
  return [end ? rest.slice(end.index + end[0].length) : rest, header ? header[1].trim() : sender, true];
}

const ALL_LABELS = new Set([...Object.values(FIELD_LABELS).flat(), ...JD_HEADINGS]);
function looksLikeLabel(line) {
  const bare = line.replace(/[\s*_•\-:]+/g, " ").trim().toLowerCase();
  return ALL_LABELS.has(bare) || /^[\s*_•\-]*[A-Za-z][A-Za-z /&()'.]{1,40}[\s*_]*:/.test(line);
}

// ---------- "No C2C", "cannot sponsor": words that rule something out ----------
/** Whether text.slice(start, end) is said in the negative. lists = false: the "no" must be about this very word. */
export function ruledOut(text, start, end, lists = true) {
  if (matchAt(X("SAID_YES"), text, end)) return false;
  if (matchAt(X("SAID_NO"), text, end)) return true;
  let before = text.slice(Math.max(0, start - 90), start).split(/[.;!?|()•]|\n\s*\n|\n\s*[*-]/).pop();
  let earlier = before.split("\n");
  const last = earlier.pop();
  if (earlier.length && earlier[earlier.length - 1].length < 45) earlier = [];  // a short line ended there; a long one is only wrapped
  before = [...earlier, last].join(" ");
  const found = finditer(X("NEGATION"), before), no = found[found.length - 1];
  if (!no) return false;
  const between = before.slice(no.index + no[0].length);
  return !test(X("NEGATION_ENDS"), between) && (lists || !/[,/&]|\b(?:or|and)\b/.test(between));
}
/** The contract types the email offers ("W2, C2C"), leaving out the ones it says no to. */
function employment(text) {
  const found = [], no = new Set();
  for (const m of finditer(X("EMPLOYMENT"), text)) {
    const v = m[1].toUpperCase().replace(/ /g, "-");
    if (ruledOut(text, m.index, m.index + m[0].length, ["C2C", "CORP-TO-CORP", "1099"].includes(v))) no.add(v);
    else if (!found.includes(v)) found.push(v);
  }
  if (no.has("C2C") || no.has("CORP-TO-CORP")) no.add("C2C").add("CORP-TO-CORP");
  return found.filter(v => !no.has(v)).slice(0, 3).join(", ");
}
/** How long the job lasts ("6-month contract"), never years of experience ("10+ years of Java"). */
function duration(text) {
  for (const m of finditer(X("DURATION"), text)) {
    const years = m.groups.years, before = text.slice(Math.max(0, m.index - 40), m.index);
    const after = m.index + (years ? m[0].indexOf(years) + years.length : m[0].length);
    if (test(X("NOT_DURATION_BEFORE"), before) || matchAt(X("NOT_DURATION_AFTER"), text, after)) continue;
    if (years && !(matchAt(X("YEARS_AFTER"), text, after) || test(X("YEARS_BEFORE"), before))) continue;
    return clean(m[1]);
  }
  return "";
}
/** Who can apply, when there is no "Visa:" line: "USC or GC only", "No sponsorship, No OPT". */
function visa(text) {
  const only = X("VISA_ONLY").exec(text), parts = only ? [clean(only[1] || only[2]) + " only"] : [];
  for (const m of finditer(X("VISA_NO"), text)) {
    const what = "No " + (m.groups.sponsor ? "sponsorship" : m.groups.status);
    if (!parts.includes(what) && ruledOut(text, m.index, m.index + m[0].length)) parts.push(what);
  }
  return parts.join(", ");
}

const LABELLED = Object.fromEntries(Object.entries(FIELD_LABELS).map(([field, labels]) => [field, new RegExp(
  `^[\\s*_•\\-]*(?:${labels.map(esc).join("|")})[ *_]*(?:\\([^)]*\\))?[ *_]*`
  + `(?:(?:[:\\-–]|\\t)[ \\t]*([^\\n]*)|(?<=[*_])[ \\t]*(\\S[^\\n]*))?[ \\t]*$`, "gim")]));
/** The value after a label, on the same line or the one below it. */
function labelled(body, field) {
  for (const m of body.matchAll(LABELLED[field])) {
    const value = clean(m[1] || m[2] || "");
    if (value) return value;
    const next = /^[ \t]*\n(?:[ \t]*\n){0,3}[ \t]*(\S[^\n]*)/.exec(body.slice(m.index + m[0].length));
    if (next && !looksLikeLabel(next[1]) && clean(next[1])) return clean(next[1]);
  }
  return "";
}

const HEADS = JD_HEADINGS.map(esc).join("|");
const JD_START = new RegExp(`(?<![^\\n])[\\s*•\\-]*(?:${HEADS})(?:\\s*[:\\-–]?\\s*(?![^\\n])|\\s*:)`, "i");
function jobDescription(body) {
  const m = JD_START.exec(body);
  let text = m ? body.slice(m.index) : body;
  const sig = finditer(SIGNOFF, text);
  if (sig.length) text = text.slice(0, sig[sig.length - 1].index);
  return text.trim().slice(0, 20000);
}

/** The company on a signature line ("Technical Recruiter | 1 Point System LLC"), "" for a job title or a slogan. */
function companyIn(line) {
  const at = /(?:\bat|@)\s+([A-Z][\w&.' -]{1,40})$/.exec(clean(line));
  if (at && test(X("PERSON_TITLE"), line.slice(0, line.lastIndexOf(at[1])))) return clean(at[1]);
  for (const piece of line.split(/\s*\|\s*/)) {
    const part = clean(piece), bare = part.replace(/\([^)]*\)/g, "");
    if (/^[\p{Lu}\d]/u.test(part) && part.length <= 60 && test(X("COMPANY_LINE"), bare) && !test(X("PERSON_TITLE"), part)
        && !/[$:]/.test(part) && (line.length <= 60 || test(X("LEGAL_NAME"), part))) return part;
  }
  return "";
}
/** Name, company and phone from the lines after the last sign-off. */
function signature(body) {
  const signoffs = finditer(SIGNOFF, body), last = signoffs[signoffs.length - 1];
  const block = last ? body.slice(last.index + last[0].length) : body.slice(-800);
  const lines = splitlines(block.trim()).filter(l => l.trim()).map(l => strip(l, " \t|")).slice(0, 8);
  let name = "", company = "";
  for (const line of lines) {
    if (test(PHONE, line) || test(EMAIL, line) || /https?:\/\/|www\./i.test(line)) continue;
    const n = words(line).length;
    if (!name && n >= 1 && n <= 4 && /^[A-Z][A-Za-z.'-]+(?: [A-Z][A-Za-z.'-]*)*$/.test(line)) name = line;
    else if (name && !company) company = companyIn(line);
  }
  const phone = PHONE.exec(block) || PHONE.exec(body);
  return [name, company, phone ? phone[0].trim() : ""];
}

/** A phone number on the same line as the address, or within two lines of it. */
export function phoneNear(text, addr) {
  const lines = splitlines(text), at = addr ? lines.findIndex(l => l.toLowerCase().includes(addr)) : -1;
  if (at < 0) return "";
  const near = [];
  for (let i = Math.max(0, at - 2); i < Math.min(lines.length, at + 3); i++) near.push(i);
  near.sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
  for (const i of near) { const m = PHONE.exec(lines[i]); if (m) return m[0].trim(); }
  return "";
}

// ---------- Titles and locations ----------
const cityState = text => { const m = X("CITY_STATE").exec(text); return m ? `${m[1]}, ${m[2]}` : ""; };
function bodyLocation(body) {
  for (const m of finditer(X("CITY_STATE"), body)) {
    const before = body.slice(Math.max(0, m.index - 60), m.index).replace(/\n/g, " ");
    if (test(X("LOCATION_PHRASE"), before)) return `${m[1]}, ${m[2]}`;
  }
  return "";
}
const tidyLocation = v => clean(v.replace(/\s*\([^)]*\)/g, " ")) || v;
function stripLocation(title, location) {
  const city = location.split(",")[0].trim();
  if (city && title.length > city.length)
    title = title.replace(new RegExp(`\\s*(?:::|[-|–@,]|\\b(?:at|in)\\b)?\\s*${esc(city)}\\b[^\\n]*$`, "i"), "");
  return clean(title);
}

function subjectParts(subject) {
  const s = subject.replace(RE_FWD, ""), location = cityState(s);
  let parts = s.split(/\s*(?:::|\||\s[-–—]\s)\s*/).filter(p => p.trim());
  if (location) {
    const left = parts.filter(p => !p.trim().startsWith(location.split(",")[0]));
    if (left.length) parts = left;
  }
  let t = roleFromPhrase(parts.find(p => test(ROLE_WORDS, p)) ?? parts[0] ?? "");
  t = t.split(/\s(?:@|at|in)\s|,|\(/)[0];
  t = location ? stripLocation(t, location) : clean(t);
  return [tidyTitle(t), location];
}
function roleFromPhrase(text) {
  for (const m of finditer(X("ROLE_INTRO"), text).reverse()) {
    const rest = text.slice(m.index + m[0].length);
    if (test(ROLE_WORDS, rest)) return rest;
  }
  return text;
}
const normalCase = t => t.replace(/\b[A-Z]{4,}\b/g, w => KEEP_CAPS.includes(w) ? w : capitalize(w));

/** "Ready for your next role as a Senior Full Stack Java Developer?" -> "Senior Full Stack Java Developer" */
export function tidyTitle(title) {
  let t = clean(roleFromPhrase(clean(title)));
  t = t.replace(/\s+(?:is|are)\s+(?:open|available|hiring)\b[^\n]*$/i, "");
  t = t.replace(/[?!.]+$/, "").trim();
  t = t.replace(X("LEADING_NOISE"), "").replace(X("TRAILING_NOISE"), "");
  t = t.replace(/\bspring\s?boot\b/gi, "Spring Boot");
  t = t.replace(/(\w)-\s+(?=\w)/g, "$1 - ");
  t = t.replace(/(?<=\S)\/\s+(?=\S)|(?<=\S)\s+\/(?=\S)/g, "/");
  const letters = t.replace(/[^A-Za-z]/g, "");
  if ((letters && letters.replace(/[^A-Z]/g, "").length / letters.length > 0.6) || /\b[A-Z]{4,}\b/.test(t)) t = normalCase(t);
  t = clean(t);
  return test(ROLE_WORDS, t) || !test(ROLE_WORDS, title) ? t : clean(title);
}

/** A title that names no actual role: empty, generic, or cut off ("... for"). */
export function weakTitle(title) {
  const t = clean(title);
  return !t || /\b(for|of|to|in|at|with|and|the|a|an|on)$/i.test(t) || !!match(X("GENERIC_SUBJECT"), t);
}

function bodyTitle(body) {
  for (const raw of splitlines(body).slice(0, 80)) {
    const line = clean(raw);
    if (line.length < 3 || line.length > 90 || words(line).length > 10 || raw.includes(":") || raw.includes("\t")) continue;
    if (/[.?!,]$/.test(line) || looksLikeLabel(line) || test(EMAIL, line) || test(PHONE, line)) continue;
    if (/^(hi|hello|dear|hey|thanks|thank|regards|best)\b/i.test(line) || /^[\s*_]*[A-Za-z /]{2,30}[*_]+\s/.test(raw)) continue;
    if (test(ROLE_WORDS, line) && !weakTitle(line)) return line;
  }
  return "";
}

/** pacerstaffing.com -> "Pacer Staffing"; free mail like gmail.com, or a relay like reply.linkedin.com -> "" */
export function companyFromDomain(addr) {
  if (isRelay(addr)) return "";
  const domain = addr.split("@").pop().toLowerCase(), stem = domain.split(".")[0];
  if (!domain || ["gmail", "yahoo", "outlook", "hotmail", "icloud", "aol", "live", "msn", "proton", "protonmail"].includes(stem)) return "";
  let name = stem.replace(/-/g, " ");
  for (const end of COMPANY_ENDINGS)
    if (!name.includes(" ") && name.endsWith(end) && name.length > end.length + 2) { name = `${name.slice(0, -end.length)} ${end}`; break; }
  return titleCase(name);
}

// ---------- Who to reply to ----------
/** True when the email is LinkedIn telling you about a message there, not the recruiter's own email. */
export const fromLinkedin = sender => /@(?:[\w-]+\.)*linkedin\.com$/i.test(parseaddr(sender)[1]);
/** The link to the conversation on LinkedIn, from the notification's text. */
export const linkedinThread = body => X("LINKEDIN_THREAD").exec(body)?.[0] || "";
/** True for an address that isn't the recruiter's own: "cf13c5e8-…@reply.linkedin.com", "noreply@vendor.com". */
export const isRelay = addr => !!addr && (test(X("RELAY"), addr.trim()) || automatedSender(addr));
/** The recruiter's own address in an email that came through a relay, or "". */
function ownAddressOf(person, body) {
  const found = addressesIn(body).filter(a => !isRelay(a)), names = (person.match(/[A-Za-z]{3,}/g) || []).map(w => w.toLowerCase());
  const offs = finditer(SIGNOFF, body), last = offs[offs.length - 1];
  const sign = last ? splitlines(body.slice(last.index + last[0].length).trim()).slice(0, 12).join("\n").toLowerCase() : "";
  for (const good of [a => names.some(n => a.split("@")[0].includes(n)), a => sign.includes(a), a => asked(body, a)]) {
    const pick = found.find(good);
    if (pick) return pick;
  }
  return "";
}
function asked(text, addr) {
  const line = splitlines(text).find(l => l.toLowerCase().includes(addr)) || "";
  return test(X("ASK_WORDS"), line.toLowerCase().replaceAll(addr, ""));
}
/** Every address in the text that isn't yours, best guess first. */
export function addressesIn(text) {
  const found = [], low = text.toLowerCase();
  for (const m of finditer(EMAIL, text)) {
    const a = m[0].replace(/[.,;:)]+$/, "").toLowerCase();
    if (!own.has(a) && !found.includes(a) && !/\.(png|jpg|gif)$/.test(a) && !/\.(?:png|jpe?g|gif)@/.test(a) && !match(X("UNSUBSCRIBE_BOX"), a)) found.push(a);
  }
  const score = new Map(found.map(a => [a, [asked(text, a) ? 1 : 0, low.lastIndexOf(a)]]));
  return found.sort((a, b) => score.get(b)[0] - score.get(a)[0] || score.get(b)[1] - score.get(a)[1]);
}

/** The first name to greet someone by, or "" when it isn't a real person's first name. */
export function firstName(full) {
  if (!full || test(X("COMPANY_WORDS"), full) || full.includes("@")) return "";
  for (const word of words(full.replace(/,/g, " "))) {
    let w = strip(word, ".'\"()");
    if (w.length <= 1) continue;
    if (!/^[A-Za-z][A-Za-z'-]*$/.test(w) || NOT_A_NAME.includes(w.toLowerCase())) return "";
    if (w === w.toUpperCase()) {
      if (w.length <= 3) return "";
      w = capitalize(w);
    }
    return w[0].toUpperCase() + w.slice(1);
  }
  return "";
}
/** priya.r@x.com -> "Priya"; jobs@x.com -> "" */
export function nameFromAddress(addr) {
  const first = addr ? addr.split("@")[0].split(/[._\-+\d]/)[0] : "";
  return /^\p{L}+$/u.test(first) && first.length >= 3 && !GENERIC_MAILBOXES.includes(first.toLowerCase()) ? titleCase(first) : "";
}

// ---------- Is it a job? ----------
export function automatedSender(sender) {
  const addr = parseaddr(sender)[1] || sender;
  return !!addr && test(X("AUTOMATED_SENDER"), addr.trim());
}
export function notAJobReason(subject, body, sender) {
  if (automatedSender(sender)) return "automated sender (no-reply, alerts, LinkedIn notifications)";
  if (test(X("NOTIFICATION_TEXT"), subject)) return "social-network notification";
  if (test(X("NOT_JOB"), `${subject}\n${body}`) || test(X("NOT_JOB_SUBJECT"), subject)) return "receipt, rejection, password or timesheet mail";
  return "";
}

/** One email {from, reply_to, subject, body} -> everything the app knows about the job in it. */
export function parseEmail(msg) {
  const [originalBody, sender, forwarded] = unforward(msg.body || "", msg.reply_to || msg.from || "");
  const body = plain(originalBody), subject = (msg.subject || "").replace(RE_FWD, ""), text = `${subject}\n${body}`;
  const job = blankJob({ forwarded });
  for (const field of Object.keys(FIELD_LABELS)) job[field] = labelled(body, field);
  if (!/\d|\b(senior|junior|mid|entry|lead)\b/i.test(job.experience)) job.experience = "";

  const [subjectTitle, subjectLocation] = subjectParts(subject);
  const signoffs = finditer(SIGNOFF, body);
  const above = signoffs.length ? body.slice(0, signoffs[signoffs.length - 1].index) : body;
  const rawLocation = job.location || subjectLocation || bodyLocation(above);
  job.location = rawLocation ? tidyLocation(rawLocation) : "";
  if (!job.job_title) job.job_title = !weakTitle(subjectTitle) ? subjectTitle : bodyTitle(body) || subjectTitle;
  if (job.location) job.job_title = stripLocation(job.job_title, job.location);
  job.job_title = tidyTitle(job.job_title);
  if (!job.pay_rate) { const m = X("RATE").exec(text); job.pay_rate = m ? clean(m[0]) : ""; }
  if (!job.work_mode) { const m = X("MODE").exec(rawLocation + " " + text); job.work_mode = m ? titleCase(m[1]) : ""; }
  if (!test(X("EMPLOYMENT"), job.employment_type)) job.employment_type = employment(text) || job.employment_type;
  job.duration ||= duration(text);
  job.visa_requirements ||= visa(text);

  const [name, company, phone] = signature(body), [display, addr] = parseaddr(sender);
  job.recruiter_email = addr;
  job.recruiter_name = name || strip(display, '"');
  job.recruiter_company = company || companyFromDomain(addr);
  job.recruiter_phone = phone;
  const mine = !addr || own.has(addr.toLowerCase());  // a JD you sent or forwarded to yourself: the recruiter is in the text
  if (mine || forwarded) {
    const found = addressesIn(body), pick = found.length && (mine || asked(body, found[0])) ? found[0] : "";
    if (pick && pick !== addr.toLowerCase()) {
      job.recruiter_email = pick;
      job.recruiter_name = nameFromAddress(pick) || (mine ? "" : name);
      job.recruiter_company = companyFromDomain(pick) || (mine ? "" : company);
      job.recruiter_phone = phoneNear(body, pick) || (mine ? "" : phone);
    } else if (mine) job.recruiter_name = name;
  }
  if (isRelay(job.recruiter_email)) {  // LinkedIn and job boards: write to the recruiter, not the relay
    const pick = ownAddressOf(job.recruiter_name || display, body);
    if (pick) {
      job.recruiter_email = pick;
      job.recruiter_company = company || companyFromDomain(pick);
      job.recruiter_phone = phoneNear(body, pick) || phone;
    }
  }
  job.job_description = jobDescription(originalBody);

  const signals = new Set(finditer(X("JOB_WORDS"), text).map(m => m[0].toLowerCase())).size;
  let reason = notAJobReason(subject, body, sender);
  if (!reason && !(signals >= 3 || (job.job_title && job.location))) reason = "no job details (fewer than 3 job words, and no title with a location)";
  job.is_job_opportunity = !reason;
  job.skip_reason = reason;
  return job;
}
