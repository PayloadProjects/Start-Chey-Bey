// The skills a job asks for, grouped by type, and how much of them a resume covers. No AI.
// The browser version of app/techstack.py; the skill list itself comes from there (js/gen/data.js).
import { STACK, COVERED_BY, SOFT_ORDER, GENERIC, BULLET, RX } from "./gen/data.js";
import { esc, lstrip, match, pyRound, splitlines, test, unescapeHtml, words } from "./py.js";

export const NICE = "Nice to have", SOFT = "Soft skills";
const WEIGHT = { [NICE]: 0.5, [SOFT]: 0 };
const X = n => RX["techstack_" + n];
const BY_NAME = {};
for (const techs of Object.values(STACK)) for (const [name, rx] of Object.entries(techs)) BY_NAME[name.toLowerCase()] = rx;
export const isKnown = name => Object.hasOwn(BY_NAME, name.toLowerCase());

const HASHTAG = /(?<![\w&#])#[A-Za-z][\w]*/g, BULLETS = new Set(BULLET);
/** Decode &amp; and friends, drop hashtags, and turn emoji / check-mark bullets into line breaks. */
export function cleanText(text) {
  return unescapeHtml(unescapeHtml(text || "")).replace(HASHTAG, " ").replace(/[^\x00-\x7f]/gu, ch =>
    BULLETS.has(ch) || /[\p{So}\p{Cs}]/u.test(ch) ? "\n" : /[\p{Mn}\p{Cf}]/u.test(ch) ? "" : ch);
}
/** Remembers the last answers of a slow function (like lru_cache). */
export function remember(fn, max = 64) {
  const seen = new Map();
  return key => {
    if (seen.has(key)) return seen.get(key);
    if (seen.size >= max) seen.delete(seen.keys().next().value);
    const v = fn(key);
    seen.set(key, v);
    return v;
  };
}
export const cleanResume = remember(cleanText);

function heading(line) {
  const s = line.trim();
  if (!s || s.length > 60 || /[.,]$/.test(s)) return false;
  return s.replace(/[* ]+$/, "").endsWith(":") || (s.startsWith("*") && s.endsWith("*")) || (words(s).length <= 5 && test(X("HEAD_WORDS"), s));
}
/** [required text, nice-to-have text] */
export function splitOptional(text) {
  const required = [], optional = [], lines = splitlines(cleanText(text));
  let inNice = false, start = 0;
  lines.forEach((raw, i) => {
    const line = lstrip(raw.trim(), "-*·– ").trim();
    if (!line) {
      if (inNice && lines.slice(start, i).some(l => l.trim())) {
        const next = lines.slice(i + 1).find(l => l.trim()) || "";
        if (!/^[-*·•\d]/.test(next.trim())) inNice = false;
      }
      return;
    }
    if (match(X("NICE_HEAD"), line)) { inNice = true; start = i + 1; optional.push(line); return; }
    if (inNice && heading(raw)) inNice = false;
    if (inNice) { optional.push(line); return; }
    for (const s of line.split(/(?<=[.;!?])\s+/)) (test(X("NICE_INLINE"), s) && !match(X("MUST"), s.trim()) ? optional : required).push(s);
  });
  return [required.join("\n"), optional.join("\n")];
}

export function find(text) {
  const found = {};
  for (const [cat, techs] of Object.entries(STACK)) {
    const hits = Object.entries(techs).filter(([, rx]) => test(rx, text)).map(([n]) => n);
    if (hits.length) found[cat] = hits;
  }
  return found;
}

/** {type: [skills]}; nice-to-have and soft skills come last */
export function detect(text) {
  const [req, opt] = splitOptional(text), found = find(req), extra = find(opt);
  const soft = new Set([...(found[SOFT] || []), ...(extra[SOFT] || [])]);
  delete found[SOFT]; delete extra[SOFT];
  const have = new Set(Object.values(found).flat()), nice = Object.values(extra).flat().filter(n => !have.has(n));
  if (nice.length) found[NICE] = nice;
  const every = new Set(Object.values(found).flat());
  for (const cat of Object.keys(found)) {  // "Cloud" is left out when the job also names AWS
    found[cat] = found[cat].filter(n => !(GENERIC.includes(n) && COVERED_BY[n].some(x => every.has(x))));
    if (!found[cat].length) delete found[cat];
  }
  if (soft.size) found[SOFT] = SOFT_ORDER.filter(n => soft.has(n));
  return found;
}

export const asText = (stack, sep = "\n") => Object.entries(stack).map(([c, n]) => `${c}: ${n.join(", ")}`).join(sep);

const own = new Map();
/** The pattern for a skill; one you added yourself is matched by its name. */
export function pattern(name) {
  const key = name.toLowerCase();
  if (Object.hasOwn(BY_NAME, key)) return BY_NAME[key];
  if (!own.has(key)) own.set(key, new RegExp("(?<![\\w.])" + esc(name) + "(?![\\w])", "i"));
  return own.get(key);
}
const covered = remember(() => new Map(), 64);  // per resume: skill -> does it mention it
export function covers(name, resume) {
  const seen = covered(resume);
  if (!seen.has(name)) seen.set(name, [name, ...(COVERED_BY[name] || [])].some(n => test(pattern(n), resume)));
  return seen.get(name);
}
/** [match %, skills the resume doesn't mention] */
export function coverage(stack, resumeText) {
  const resume = cleanResume(resumeText), missing = [];
  let total = 0, got = 0;
  for (const [cat, names] of Object.entries(stack)) {
    const w = WEIGHT[cat] ?? 1;
    if (!w) continue;
    for (const name of names) { total += w; covers(name, resume) ? got += w : missing.push(name); }
  }
  return [total ? pyRound(100 * got / total) : 0, missing];
}
/** [type, name] for a skill you type in: "k8s" -> DevOps / CI-CD, Kubernetes */
export function place(name) {
  name = words(name).join(" ");
  for (const [cat, names] of Object.entries(find(cleanText(name)))) return [cat, names[0]];
  return ["Other", name];
}
