// Picks the best resume for a job the way a screening tool ranks resumes. No AI.
// The browser version of app/matching.py, which explains the scoring (skills 65, role 15, focus 10, wrong side -10).
import { COMMON, RIVALS, CLOUDS, MATCHER_VERSION, ROLE_FIT, COVERED_BY, RX } from "./gen/data.js";
import { count, match, pyRound, pySum, splitlines, test } from "./py.js";
import * as ts from "./techstack.js";

export const VERSION = MATCHER_VERSION;
const X = n => RX["matching_" + n];
const TITLE_WEIGHT = 3, NICE_WEIGHT = 0.4, COMMON_WEIGHT = 0.5, TIE = 0.5;

export function roleOf(title) {
  title = title || "";
  if (test(X("FULL"), title)) return "full stack";
  const front = test(X("FRONT"), title), back = test(X("BACK"), title);
  return front && back ? "full stack" : front ? "frontend" : back ? "backend" : null;
}

/** [headline, summary, two most recent jobs] */
function sections(lines) {
  const headline = (lines.slice(0, 6).find(l => l.trim() && !match(X("CONTACT_LINE"), l) && l.trim().length <= 80) || "").trim();
  const summ = lines.findIndex(l => match(X("SUMMARY_HEAD"), l) && l.length < 60);
  const exp = lines.findIndex(l => match(X("EXPERIENCE_HEAD"), l) && l.trim().length <= 40);
  const summary = summ >= 0 && exp > 0 && exp > summ ? lines.slice(summ + 1, exp) : lines.slice(0, Math.max(10, Math.floor(lines.length / 5)));
  const starts = lines.map((l, i) => i).filter(i => (exp < 0 || i > exp) && test(X("DATES"), lines[i]));
  const from = Math.max(exp, 0);
  const recent = starts.length >= 3 ? lines.slice(starts[0], starts[2]) : starts.length ? lines.slice(starts[0])
    : lines.slice(from, from + Math.max(30, Math.floor(lines.length / 3)));
  return [headline, summary.join("\n"), recent.join("\n")];
}

export const profile = ts.remember(text => {
  const clean = ts.cleanResume(text), lines = splitlines(clean);
  const [headline, summary, recent] = sections(lines.filter(l => l.trim()));
  const head = lines.some(l => match(X("EXPERIENCE_HEAD"), l) && l.trim().length <= 40);
  const top = clean.slice(0, 1500), contact = test(X("EMAIL"), top) || test(X("PHONE"), top);
  const why_not = head || (contact && count(X("DATES"), clean) >= 2) ? "" : "no work experience section" + (contact ? "" : " or contact details");
  return { headline, is_resume: !why_not, why_not, full: clean, top: headline + "\n" + summary, recent, role: roleOf(headline), counts: new Map() };
});

const countAll = (names, text) => names.reduce((n, x) => n + count(ts.pattern(x), text), 0);
/** [times the resume names the skill, in the headline/summary, in the two latest jobs] */
function evidence(p, name) {
  if (!p.counts.has(name)) {
    const names = [name, ...(COVERED_BY[name] || [])];
    p.counts.set(name, [countAll(names, p.full), countAll(names, p.top) > 0, countAll(names, p.recent) > 0]);
  }
  return p.counts.get(name);
}
function strength(p, name) {
  if (name.includes("/") && !ts.isKnown(name)) {
    const each = name.split("/").map(n => strength(p, n));
    return 0.7 * Math.max(...each) + 0.3 * each.reduce((a, b) => a + b, 0) / each.length;
  }
  const [n, top, recent] = evidence(p, name);
  return n ? 0.55 + 0.20 * n / (n + 3) + 0.15 * top + 0.10 * recent : 0;
}

function wants(stack, title, jd) {
  const t = ts.cleanText(title), d = ts.cleanText(jd);
  let out = [];
  for (const [cat, names] of Object.entries(stack)) {
    if (cat === ts.SOFT) continue;
    for (const name of names) {
      const rx = ts.pattern(name), in_title = test(rx, t);
      let w = cat === ts.NICE ? NICE_WEIGHT : 1;
      w *= 1 + 0.25 * Math.min(Math.max(count(rx, d) - 1, 0), 4);
      if (in_title) w *= TITLE_WEIGHT;
      if (COMMON.includes(name) && !in_title) w *= COMMON_WEIGHT;
      out.push({ name, weight: w, in_title, nice: cat === ts.NICE });
    }
  }
  for (const group of RIVALS) {  // "AWS, Azure or GCP" counts as one skill
    const m = out.filter(w => group.includes(w.name) && !w.in_title);
    if (m.length < 2) continue;
    out = [...out.filter(w => !m.includes(w)), { name: m.map(w => w.name).join("/"), weight: Math.max(...m.map(w => w.weight)) * 1.5,
      in_title: false, nice: m.every(w => w.nice) }];
  }
  return out;
}

const builtFor = ts.remember(text => {
  const found = ts.find(ts.cleanText(text));
  delete found[ts.SOFT];
  return new Set(Object.values(found).flat());
}, 256);
const byCode = (a, b) => a < b ? -1 : a > b ? 1 : 0;

function score(stack, ws, text, title, name) {
  const p = profile(text), sum = pySum;
  const total = sum(ws.map(w => w.weight)), skill = total ? sum(ws.map(w => w.weight * strength(p, w.name))) / total : 0;
  const job = roleOf(title), role = job && p.role ? ROLE_FIT[`${p.role}|${job}`] ?? 0.6 : 0.6;
  const asked = new Set(Object.entries(stack).filter(([c]) => c !== ts.SOFT).flatMap(([, n]) => n));
  let off = 0;
  const why = [];
  for (const group of RIVALS) {
    const want = group.filter(x => asked.has(x)), other = group.filter(x => !asked.has(x));
    if (!want.length || !other.length) continue;
    const on = sum(want.map(x => evidence(p, x)[0])), bad = sum(other.map(x => evidence(p, x)[0]));
    if (on + bad && bad > on) {
      off += bad / (on + bad);
      why.push(`built around ${other.filter(x => evidence(p, x)[0]).join(", ")} but the job asks for ${want.join(", ")}`);
    }
  }
  const built = builtFor(`${p.headline}\n${name}`), inTitle = new Set(ws.filter(w => w.in_title).flatMap(w => w.name.split("/")));
  const hits = [...built].filter(b => asked.has(b) || [...asked].some(a => (COVERED_BY[a] || []).includes(b)));
  const extra = [...built].filter(b => !hits.includes(b)).sort(byCode);
  let focus = 0.5 + 0.25 * (hits.length + hits.filter(h => inTitle.has(h)).length) - sum(extra.map(b => CLOUDS.includes(b) ? 0.1 : 0.3));
  focus = built.size ? Math.max(0, Math.min(1, focus)) : 0.5;
  if (extra.length && asked.size) why.unshift(`built for ${extra.join(", ")}, which this job doesn't ask for`);
  return { fit: pyRound(65 * skill + 15 * role + 10 * focus + 10 - 10 * Math.min(off, 1), 1), role: p.role, off: why, profile: p, wants: ws,
    hits: hits.sort(byCode), built };
}

function explain(s, title, shared) {
  const p = s.profile, out = [], job = roleOf(title), str = w => strength(p, w.name), names = l => l.map(w => w.name).join(", ");
  if (p.headline) out.push(`headline "${p.headline}"` + (job && p.role === job ? ` fits a ${job} role` : ""));
  const titled = s.wants.filter(w => w.in_title), key = titled.length ? titled : [...s.wants].sort((a, b) => b.weight - a.weight).slice(0, 3);
  const strong = key.filter(w => str(w) >= 0.8), weak = key.filter(w => str(w) > 0 && str(w) < 0.8), gone = key.filter(w => !str(w));
  if (strong.length) out.push(`strong on ${names(strong)} (named up front and in recent jobs)`);
  if (weak.length) out.push(`mentions ${names(weak)} only lightly`);
  if (gone.length) out.push(`doesn't mention ${names(gone)}`);
  const hits = s.hits.filter(b => !shared.has(b));
  if (hits.length) out.splice(1, 0, `built for ${hits.join(", ")}, which the job asks for`);
  return [...out, ...s.off];
}

/** Every resume for one job, best first. resumes: [{id, name, text}] */
export function rank(stack, resumes, title = "", jd = "") {
  stack = stack || {};
  const ws = wants(stack, title, jd);
  let rows = resumes.map((r, order) => {
    const s = score(stack, ws, r.text, title, r.name), [cov, missing] = ts.coverage(stack, r.text);
    return { id: r.id, name: r.name, fit: s.fit, coverage: cov, missing, order, usable: s.profile.is_resume, why_not: s.profile.why_not, s };
  });
  const usable = rows.filter(x => x.usable).map(x => x.s.built);
  const shared = usable.length > 1 ? new Set([...usable[0]].filter(n => usable.every(b => b.has(n)))) : new Set();
  for (const x of rows) x.why = explain(x.s, title, shared);
  rows.sort((a, b) => a.usable !== b.usable ? (a.usable ? -1 : 1) : b.fit - a.fit || a.order - b.order);
  if (rows.length && rows[0].usable) {
    const top = rows[0].fit, tied = rows.filter(x => x.usable && top - x.fit < TIE), job = roleOf(title);
    if (tied.length > 1) {
      const off = x => job && x.s.role === job ? 0 : 1;
      tied.sort((a, b) => a.missing.length - b.missing.length || off(a) - off(b) || b.fit - a.fit || a.order - b.order);
      rows = [...tied, ...rows.filter(x => !tied.includes(x))];
    }
  }
  rows.forEach((x, i) => { x.best = i === 0; delete x.s; });
  if (rows.length > 1) rows[0].runner_up = { name: rows[1].name, fit: rows[1].fit, gap: pyRound(rows[0].fit - rows[1].fit, 1) };
  return rows;
}
