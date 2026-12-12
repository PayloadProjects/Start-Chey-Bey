// What the generated templates (js/gen/templates.js) need to behave like Jinja: escaping, filters and "is it empty?".
import { T } from "./gen/templates.js";
import { parseEmailDate, pyRound, words } from "./py.js";

class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }  // HTML that is already escaped
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&#34;" };
export const escapeHtml = s => String(s).replace(/[&<>'"]/g, c => ESC[c]);
const text = v => v === undefined || v === null ? "" : String(v);
const truth = v => !(v === undefined || v === null || v === false || v === "" || v === 0 || (v instanceof Safe && !v.s)
  || (Array.isArray(v) && !v.length) || (v instanceof Set && !v.size) || (typeof v === "object" && v.constructor === Object && !Object.keys(v).length));
const list = v => v === undefined || v === null ? [] : Array.isArray(v) ? v : v instanceof Set ? [...v] : typeof v === "string" ? [...v] : Object.keys(v);
const own = (o, k) => o === undefined || o === null ? undefined : Object.hasOwn(Object(o), k) ? o[k] : undefined;

/** The first date that reads, in milliseconds, for the date filter. "" if none does. */
export function epochMs(...values) {
  for (let v of values) {
    v = (v || "").trim();
    if (!v) continue;
    const d = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v);
    if (d) return Date.UTC(+d[3], d[1] - 1, +d[2], 17);
    if (/^\d{4}-\d{2}-\d{2}/.test(v)) { const t = Date.parse(v); if (!isNaN(t)) return t; continue; }
    const e = parseEmailDate(v);
    if (e) return e.ms;
  }
  return "";
}

const METHODS = {  // the Python methods the templates call
  items: o => Object.entries(o || {}), get: (o, k, d) => own(o, k) ?? d,
  split: (s, sep) => sep === undefined ? words(s) : s.split(sep),
};
const f = {
  length: v => list(v).length, lower: v => text(v).toLowerCase(), upper: v => text(v).toUpperCase(),
  first: v => list(v)[0], list, join: (v, sep = "") => list(v).map(text).join(sep),
  map: (v, name) => list(v).map(x => f[name](x)),
  max: v => Math.max(...v), int: v => Math.trunc(Number(v)) || 0, round: v => pyRound(Number(v)),
  select: v => list(v).filter(truth),
  rejectattr: (v, a) => list(v).filter(x => !truth(own(x, a))),
  selectattr: (v, a, test, arg) => list(v).filter(x => {
    const y = own(x, a);
    if (test === undefined) return truth(y);
    if (test === "ge") return y >= arg;
    if (test === "equalto") return y === arg;
    throw new Error("selectattr test " + test);
  }),
  sort: (v, { attribute, reverse }) => [...v].sort((a, b) => (reverse ? -1 : 1) * (a[attribute] - b[attribute])),  // keeps the order of ties
  urlencode: v => encodeURIComponent(text(v).toWellFormed()).replace(/[!'()*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%2F/g, "/"),
  safe: v => new Safe(text(v)),
  tojson: v => new Safe(JSON.stringify(v).replace(/[<>&'\u2028\u2029]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))),
  hue: v => [...(v || "x")].reduce((n, c) => n + c.codePointAt(0), 0) * 37 % 360,
  epoch_ms: epochMs, default: (v, d) => v === undefined ? d : v,
};
const R = {
  f, truth, list, get: own,
  and: (a, b) => truth(a) ? b() : a, or: (a, b) => truth(a) ? a : b(),
  cat: (...a) => a.map(text).join(""), add: (a, b) => Array.isArray(a) ? [...a, ...b] : a + b,
  has: (box, x) => typeof box === "string" ? box.includes(x) : box instanceof Set ? box.has(x) : list(box).includes(x),
  slice: (v, a, b) => typeof v === "string" ? [...v].slice(a, b).join("") : list(v).slice(a, b),
  method: (o, name, ...args) => { if (!METHODS[name]) throw new Error("template method " + name); return METHODS[name](o, ...args); },
  out: v => v instanceof Safe ? v.s : escapeHtml(text(v)),
  loop: (i, n) => ({ index: i + 1, index0: i, first: i === 0, last: i === n - 1, length: n }),
};

/** A page as HTML. base: the app's address on this site ("/Start-Chey-Bey/app"); origin: the full address before it. */
export function renderPage(name, context, base = "", origin = "") {
  return T[name](context, R).replaceAll("\x01\x01", origin + base).replaceAll("\x01", base);
}
