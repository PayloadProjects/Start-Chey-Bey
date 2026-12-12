// Who sent each job (vendor company -> recruiters) and where the jobs are. The browser version of app/vendors.py.
import { STATES, REGIONS, FREE_MAIL, VENDOR_ENDINGS, RX } from "./gen/data.js";
import { ownAddresses } from "./extract.js";
import { capitalize, parseEmailDate, strip, test, title as titleCase, words } from "./py.js";

const X = n => RX["vendors_" + n];
const BY_NAME = Object.fromEntries(Object.entries(STATES).map(([c, n]) => [n.toLowerCase(), c]));
const STATE_END = new RegExp("^(.*?)\\s+(" + Object.keys(BY_NAME).sort((a, b) => b.length - a.length).join("|") + ")$", "i");
const all = rx => new RegExp(rx.source, rx.flags + "g");
const BRACKETS = all(X("BRACKETS")), NOISE = all(X("NOISE")), SPLIT = X("SPLIT");

export function splitTitle(title) {
  title = title || "";
  const m = X("TITLE_LOC").exec(title);
  return m ? [strip(title.slice(0, m.index), " -–|,"), m[1].trim()] : [title.trim(), ""];
}
function stateOf(token) {
  const t = strip(token, " .").toLowerCase();
  return t.length === 2 && STATES[t.toUpperCase()] ? t.toUpperCase() : Object.hasOwn(BY_NAME, t) ? BY_NAME[t] : "";
}
/** "Columbus, OH", "Pittsburgh PA", "Dallas, Austin, TX" -> [[city, state]] */
function part(text) {
  const out = [];
  let city = "", waiting = 0;
  for (const tok of text.split(",").map(t => strip(t, " .,-–")).filter(Boolean)) {
    const low = tok.toLowerCase();
    if (Object.hasOwn(REGIONS, low)) {
      if (city) out.push([city, ""]);
      out.push([...REGIONS[low]]); city = ""; waiting = 0;
      continue;
    }
    let st = stateOf(tok);
    if (!st) {
      let m = /^(.*?)[\s.]+([A-Za-z]{2})$/.exec(tok);
      if (m && STATES[m[2]]) { city = strip(m[1], " ."); st = m[2]; }
      else if ((m = STATE_END.exec(tok)) && m[1]) { city = m[1].trim(); st = BY_NAME[m[2].toLowerCase()]; }
    }
    if (st) {
      for (let i = out.length - waiting; i < out.length; i++) out[i][1] = st;
      out.push([city && city === city.toLowerCase() ? titleCase(city) : city, st]); city = ""; waiting = 0;
    } else {
      if (city) { out.push([city, ""]); waiting++; }
      city = tok;
    }
  }
  if (city) out.push([city, ""]);
  return out;
}
export function parseLocation(text) {
  text = text || "";
  const mode = test(X("HYBRID"), text) ? "Hybrid" : test(X("ONSITE"), text) ? "Onsite" : test(X("REMOTE"), text) ? "Remote" : "";
  const places = [], seen = new Set();
  const clean = text.replace(BRACKETS, " ").replace(/\bwashington,?\s*d\.?\s?c\b\.?/gi, "Washington DC").replace(NOISE, " ");
  for (let chunk of clean.split(SPLIT)) {
    chunk = strip(chunk.replace(/\s+/g, " "), " .,-–:");
    if (!/[A-Za-z]{2}/.test(chunk)) continue;
    for (const [city, state] of part(chunk)) {
      if (city.length > 40 || (city && !state && words(city).length > 3)) continue;  // a sentence, not a place
      const key = city.toLowerCase() + "|" + state;
      if (!seen.has(key)) { seen.add(key); places.push({ city, state }); }
    }
  }
  return { places, remote: test(X("REMOTE"), text), mode };
}

const squash = s => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const cleanName = n => strip((n || "").split("_")[0].replace(/\s+/g, " "), " -|,");
function prettyDomain(domain) {
  let stem = domain.split(".")[0].replace(/[-_]/g, " ");
  for (const end of VENDOR_ENDINGS)
    if (!stem.includes(" ") && stem.endsWith(end) && stem.length > end.length + 2) { stem = `${stem.slice(0, -end.length)} ${end}`; break; }
  return words(stem).map(w => /^\d/.test(w) ? w : capitalize(w)).join(" ");
}
function vendorKey(addr, company, name) {
  if (addr.includes("@")) {
    const domain = addr.split("@").pop();
    return FREE_MAIL.includes(domain.split(".")[0]) ? "addr:" + addr : domain;
  }
  const label = squash(company) || squash(name);
  return label ? "name:" + label : "unknown";
}

// What you change by hand: a company's name, and companies you merged. Saved in the jobs file.
export const overrides = db => db.kv.vendors ||= { names: {}, merge: {} };
export function rename(db, key, name) {
  name = words(name || "").join(" ").slice(0, 80);
  if (name) overrides(db).names[key] = name; else delete overrides(db).names[key];
}
export function merge(db, keys, into) {
  const m = overrides(db).merge;
  for (const k of keys) if (k !== into) m[k] = into;
  for (const [k, v] of Object.entries(m)) if (keys.includes(v) && v !== into) m[k] = into;
}
export const unmerge = (db, key) => { delete overrides(db).merge[key]; };

const STATUS = { sent: "applied", drafted: "applied", pending_review: "waiting", rejected: "not_applying" };
const mostCommon = counts => [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);

/** Every job with a vendor, grouped into companies. app: the Pipeline (for rows, submissions and resume names). */
export function build(app) {
  const subs = new Map(app.submissions().map(r => [r.message_id, r])), own = ownAddresses(), o = overrides(app.db);
  const jobs = [], companies = new Map();
  for (const d of app.byStatus(...Object.keys(STATUS))) {
    const j = d.job || {}, sub = subs.get(d.message_id) || {};
    let addr = (sub.email || j.recruiter_email || d.reply_to || "").trim().toLowerCase();
    let name = cleanName(sub.vendor_name || j.recruiter_name || "");
    if (own.has(addr)) {  // a job you sent yourself: don't list you as the vendor
      addr = "";
      const me = [...[...own].map(a => squash(a.split("@")[0])), squash(app.settings.candidate_name)].filter(Boolean), n = squash(name);
      if (n && me.some(m => n.includes(m) || m.includes(n))) name = "";
    }
    const company = (sub.vendor_company || j.recruiter_company || "").trim();
    let key = vendorKey(addr, company, name);
    key = Object.hasOwn(o.merge, key) ? o.merge[key] : key;
    const [title, titleLoc] = splitTitle(j.job_title || d.subject), locText = j.location || titleLoc, loc = parseLocation(locText);
    const status = subs.has(d.message_id) ? "submitted" : STATUS[d.status];
    const resume = status === "applied" || status === "submitted" ? app.resumeFor(d) : null;
    const when = parseEmailDate(d.received);
    jobs.push({ id: d.message_id, date: when ? when.iso : (d.updated || "").slice(0, 10), title: title || "(no title)",
      client: j.end_client || sub.client || "", location: locText, places: loc.places, remote: loc.remote, mode: loc.mode || j.work_mode || "",
      status, source: d.source || "email", vendor: key, recruiter: name, email: addr, phone: (sub.phone || j.recruiter_phone || "").trim(),
      resume: resume ? resume.name : "", rate: j.pay_rate || "" });
    if (!companies.has(key)) companies.set(key, { names: new Map(), domains: new Set(), personal: key.startsWith("addr:") });
    const c = companies.get(key);
    if (addr.includes("@")) c.domains.add(addr.split("@").pop());
    if (company) c.names.set(company, (c.names.get(company) || 0) + 1);
  }
  const out = [];
  for (const [key, c] of companies) {
    const domains = [...c.domains].sort(), stems = new Set(domains.map(d => squash(d.split(".")[0]))), names = mostCommon(c.names);
    const good = names.find(n => stems.has(squash(n)) && (n.trim().includes(" ") || n.slice(1) !== n.slice(1).toLowerCase()));
    const auto = c.personal ? names[0] || (jobs.find(j => j.vendor === key && j.recruiter) || {}).recruiter || "Personal email"
      : good || (domains[0] && prettyDomain(domains[0])) || names[0] || "Unknown vendor";
    out.push({ key, name: Object.hasOwn(o.names, key) ? o.names[key] : auto, auto_name: auto, renamed: Object.hasOwn(o.names, key), domains, personal: c.personal,
      merged: Object.keys(o.merge).filter(k => o.merge[k] === key).sort() });
  }
  jobs.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  return { companies: out, jobs, states: STATES };
}
