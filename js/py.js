// Small helpers that behave exactly like the Python ones the Mac app uses, so both give the same answers.
import { ENTITIES } from "./gen/data.js";

/** Python's round(): halves go to the even number (62.5 -> 62, 63.5 -> 64). */
export function pyRound(x, digits = 0) {
  if (digits) {  // toFixed works on the exact value too, but takes an exact half up: 22.25 -> 22.3, where Python says 22.2
    const up = x.toFixed(digits), exact = /^-?\d+\.(\d+)$/.exec(x.toFixed(60))[1];
    if (/^50*$/.test(exact.slice(digits)) && Number(up.at(-1)) % 2) return Number(x.toFixed(60).slice(0, digits - 60));
    return Number(up);
  }
  const f = Math.floor(x), d = x - f;
  return d > 0.5 ? f + 1 : d < 0.5 ? f : f % 2 ? f + 1 : f;
}

/** Python's sum() of decimals, which keeps track of what each addition rounds off. */
export function pySum(list) {
  let s = 0, lost = 0;
  for (const x of list) {
    const t = s + x;
    lost += Math.abs(s) >= Math.abs(x) ? (s - t) + x : (x - t) + s;
    s = t;
  }
  return s + lost;
}

/** "farmington HILLS" -> "Farmington Hills" (str.title) */
export const title = s => s.replace(/[A-Za-zÀ-ɏ]+/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase());
/** "SENIOR" -> "Senior" (str.capitalize) */
export const capitalize = s => s && s[0].toUpperCase() + s.slice(1).toLowerCase();
/** str.split() with no argument: words, no empty ones */
export const words = s => s.split(/\s+/).filter(Boolean);
/** str.strip(chars) */
export function strip(s, chars) {
  if (chars === undefined) return s.trim();
  let a = 0, b = s.length;
  while (a < b && chars.includes(s[a])) a++;
  while (b > a && chars.includes(s[b - 1])) b--;
  return s.slice(a, b);
}
export const lstrip = (s, chars) => { let a = 0; while (a < s.length && chars.includes(s[a])) a++; return s.slice(a); };
export const esc = s => s.replace(/[.*+?^${}()|[\]\\\-\/]/g, "\\$&");  // re.escape
/** str.splitlines() */
export function splitlines(s) {
  const out = s.split(/\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/);
  if (out[out.length - 1] === "") out.pop();
  return out;
}

const global = new WeakMap();
/** The same pattern with the "g" flag, for matchAll / counting. */
export function g(rx) {
  if (rx.global) return rx;
  let r = global.get(rx);
  if (!r) global.set(rx, r = new RegExp(rx.source, rx.flags + "g"));
  return r;
}
export const finditer = (rx, s) => [...s.matchAll(g(rx))];
export function count(rx, s) { let n = 0; for (const _ of s.matchAll(g(rx))) n++; return n; }
export const test = (rx, s) => { rx.lastIndex = 0; return rx.test(s); };
/** re.match: a match that starts at the very beginning */
/** Python's rx.match(s, at): the pattern has to start exactly at that position. */
const stuck = new Map();
export function matchAt(rx, s, at) {
  let y = stuck.get(rx);
  if (!y) stuck.set(rx, y = new RegExp(rx.source, rx.flags.replace(/[gy]/g, "") + "y"));
  y.lastIndex = at;
  return y.exec(s);
}
export const match = (rx, s) => { rx.lastIndex = 0; const m = rx.exec(s); return m && m.index === 0 ? m : null; };

// ---------- html.unescape ----------
const BAD = { 0x00: "�", 0x0d: "\r" };
"€\x81‚ƒ„…†‡ˆ‰Š‹Œ\x8dŽ\x8f\x90‘’“”•–—˜™š›œ\x9džŸ"
  .split("").forEach((c, i) => { BAD[0x80 + i] = c; });
export function unescapeHtml(s) {
  if (!s.includes("&")) return s;
  return s.replace(/&(#[0-9]+;?|#[xX][0-9a-fA-F]+;?|[^\t\n\f <&#;]{1,32};?)/g, (whole, x) => {
    if (x[0] === "#") {
      const n = /[xX]/.test(x[1]) ? parseInt(x.slice(2), 16) : parseInt(x.slice(1), 10);
      if (n in BAD) return BAD[n];
      if ((n >= 0xd800 && n <= 0xdfff) || n > 0x10ffff) return "�";
      if ((n < 0x20 && ![9, 10, 12].includes(n)) || n === 0x7f || n === 0xb) return "";
      return String.fromCodePoint(n);
    }
    if (Object.hasOwn(ENTITIES, x)) return ENTITIES[x];
    for (let i = x.length - 1; i > 1; i--) if (Object.hasOwn(ENTITIES, x.slice(0, i))) return ENTITIES[x.slice(0, i)] + x.slice(i);
    return whole;
  });
}

// ---------- Addresses and dates ----------
/** email.utils.parseaddr: '"Priya R" <priya@x.com>' -> ["Priya R", "priya@x.com"] */
export function parseaddr(s) {
  s = (s || "").trim();
  const m = s.match(/^(.*?)\s*<([^<>]*)>/);
  if (m) return [m[1].trim().replace(/^"(.*)"$/, "$1").replace(/\\(.)/g, "$1"), m[2].replace(/\s+/g, "")];
  const bare = s.match(/^([^\s,;<>()]+@[^\s,;<>()]+)\s*(?:\((.*)\))?$/);
  if (bare) return [bare[2] || "", bare[1]];
  return ["", s.split(/[\s,]/)[0] || ""];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ZONES = { UT: 0, UTC: 0, GMT: 0, Z: 0, EST: -5, EDT: -4, CST: -6, CDT: -5, MST: -7, MDT: -6, PST: -8, PDT: -7 };
/** An email date -> {ms, iso}, where iso is the date as the sender wrote it; null when it can't be read. */
export function parseEmailDate(s) {
  const m = (s || "").match(/(\d{1,2})[\s-]+([A-Za-z]{3})[a-z]*[\s-]+(\d{2,4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([+-]\d{4}|[A-Za-z]{1,3})?/);
  if (!m) return null;
  const mon = MONTHS.indexOf(capitalize(m[2]));
  if (mon < 0) return null;
  let y = +m[3];
  if (y < 100) y += y < 69 ? 2000 : 1900;
  let off = 0;
  if (m[7] && /^[+-]/.test(m[7])) off = (m[7][0] === "-" ? -1 : 1) * (+m[7].slice(1, 3) * 60 + +m[7].slice(3));
  else if (m[7]) off = (ZONES[m[7].toUpperCase()] || 0) * 60;
  const local = Date.UTC(y, mon, +m[1], +m[4], +m[5], +(m[6] || 0));
  return { ms: local - off * 60000, iso: new Date(local).toISOString().slice(0, 10) };
}
const two = n => String(n).padStart(2, "0");
/** email.utils.formatdate(localtime=True) */
export function formatEmailDate(d = new Date()) {
  const o = -d.getTimezoneOffset(), a = Math.abs(o);
  return `${DAYS[d.getDay()]}, ${two(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())} ${o < 0 ? "-" : "+"}${two(Math.floor(a / 60))}${two(a % 60)}`;
}
/** The time now as it's stored: "2026-12-10T15:34:15+00:00" */
export const now = () => new Date().toISOString().slice(0, 19) + "+00:00";

export async function hex(algo, data) {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  return [...new Uint8Array(await crypto.subtle.digest(algo, bytes))].map(b => b.toString(16).padStart(2, "0")).join("");
}
