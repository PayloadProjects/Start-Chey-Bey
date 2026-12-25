// Gmail from the browser: sign-in with Google, reading new emails, saving drafts and sending.
// The browser version of app/mail.py and app/poller.py. Google gives this tab a key that lasts about an hour. It is
// kept in memory only: never with the jobs, never on disk. It can read emails and write drafts or send; not delete.
import { automatedSender, tame } from "./extract.js";
import { unescapeHtml } from "./py.js";
import { RX } from "./gen/data.js";
import { checkedCc, emailId, sameAccount } from "./pipeline.js";

const API = "https://gmail.googleapis.com/gmail/v1/users/me/";
export const SCOPES = ["https://www.googleapis.com/auth/gmail.readonly", "https://www.googleapis.com/auth/gmail.compose"];
export class SignInNeeded extends Error { constructor() { super("Gmail is signed out. Click Reconnect Gmail at the top."); } }
export class WrongAccount extends Error { constructor(owner) { super(`Stopped: the open jobs belong to ${owner || "no Gmail account yet"}, not to the account that is signed in.`); } }

// ---------- Sign in ----------
export class Auth {
  constructor(clientId, onChange) { this.clientId = clientId; this.onChange = onChange; this.token = ""; this.until = 0; this.address = ""; }
  get ok() { return !!this.token && Date.now() < this.until; }
  get endsSoon() { return !!this.address && Date.now() > this.until - 10 * 60000; }  // renewed at your next click
  async load() {  // Google's own sign-in script
    if (window.google?.accounts?.oauth2) return;
    await (this.loading ||= new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client"; s.onload = ok;
      s.onerror = () => { this.loading = null; fail(new Error("Couldn't load Google's sign-in. Check your connection or ad blocker.")); };
      document.head.append(s);
    }));
  }
  /** Opens Google's window. Must be called from a click, and load() must be done already, or the browser blocks it.
   *  hint: the account to sign in with. Without one, Google shows the list of accounts to pick from. */
  signIn(hint = "") {
    if (this.waiting) return this.waiting;
    return this.waiting = new Promise((ok, fail) => {
      if (!window.google?.accounts?.oauth2) throw new Error("Google's sign-in hasn't loaded yet. Try again in a moment.");
      google.accounts.oauth2.initTokenClient({
        client_id: this.clientId, scope: SCOPES.join(" "), prompt: hint ? "" : "select_account", login_hint: hint || undefined,
        callback: async r => {
          try {
            if (r.error) throw new Error("Google said: " + (r.error_description || r.error));
            if (!google.accounts.oauth2.hasGrantedAllScopes(r, ...SCOPES)) throw new Error("Both Gmail boxes must be ticked on Google's screen: reading emails, and writing drafts. Sign in again and tick both.");
            const res = await fetch(API + "profile", { headers: { Authorization: "Bearer " + r.access_token } });
            if (!res.ok) throw new Error(await problem(res));
            const address = (await res.json()).emailAddress;
            ok({ token: r.access_token, until: Date.now() + (Number(r.expires_in) - 60) * 1000, address });
          } catch (e) { fail(e); }
        },
        error_callback: e => fail(new Error(e.type === "popup_failed_to_open" ? "Your browser blocked Google's window. Allow pop-ups for this site, then try again."
          : e.type === "popup_closed" ? "The Google window was closed before signing in." : "Google sign-in didn't finish. Try again.")),
      }).requestAccessToken();
    }).finally(() => { this.waiting = null; });
  }
  use({ token, until, address }) { Object.assign(this, { token, until, address }); this.onChange(); }
  drop() { this.token = ""; this.until = 0; this.onChange(); }
  signOut() {
    if (this.token) window.google?.accounts?.oauth2?.revoke(this.token);
    this.address = ""; this.drop();
  }
}

// ---------- Calls ----------
async function problem(res) {
  const e = (await res.json().catch(() => ({}))).error || {}, reason = e.errors?.[0]?.reason || e.details?.[0]?.reason || "";
  if (/accessNotConfigured|SERVICE_DISABLED/.test(reason)) return "The Gmail API isn't turned on for this client ID. Turn it on in Google Cloud, then try again.";
  return `Gmail said: ${e.message || res.status}`;
}
const limited = async res => res.status === 429 || (res.status === 403 && /rate|quota/i.test(await res.clone().text()));

/** Gmail allows 6,000 points a minute for each person. Waits its turn so a first check of a full month doesn't hit that:
 *  the points saved up for a quick start (max) and a minute's worth together stay at 6,000. */
class Pace {
  constructor(perMinute) { this.rate = perMinute / 60000; this.max = perMinute / 9; this.points = this.max; this.at = Date.now(); }
  async take(n) {
    const t = Date.now();
    this.points = Math.min(this.max, this.points + (t - this.at) * this.rate) - n; this.at = t;
    if (this.points < 0) await new Promise(r => setTimeout(r, -this.points / this.rate));
  }
}

export class Gmail {
  /** owner(): the account the open jobs file belongs to. Nothing is read or written for any other account. */
  constructor(auth, owner) { this.auth = auth; this.owner = owner; this.pace = new Pace(5400); }
  /** Stops unless the account signed in right now is the one the open jobs file belongs to. */
  check() {
    if (!this.auth.address) throw new SignInNeeded();
    if (!sameAccount(this.auth.address, this.owner())) throw new WrongAccount(this.owner());
  }
  /** once: for drafts and sending, never repeated after an unclear failure, so nothing goes out twice. */
  async call(path, points, init = {}, once = false) {
    for (let attempt = 0; ; attempt++) {
      if (!this.auth.ok) { this.auth.drop(); throw new SignInNeeded(); }
      await this.pace.take(points);
      this.check();  // right before every request, after any waiting
      let res;
      try { res = await fetch(API + path, { ...init, headers: { ...init.headers, Authorization: "Bearer " + this.auth.token } }); }
      catch {
        if (once) throw new Error("The connection dropped. Check Drafts and Sent in Gmail before trying again, in case it went through.");
        if (attempt < 3) { await wait(attempt); continue; }
        throw new Error("Couldn't reach Gmail. Check your connection.");
      }
      if (res.ok) {
        const data = await res.json();
        if (!once) this.check();  // and before anything that was read is used. A reply that went out is always recorded
        return data;
      }
      if (res.status === 401) { this.auth.drop(); throw new SignInNeeded(); }
      const busy = await limited(res);
      if (attempt < 6 && (busy || (res.status >= 500 && !once))) { await wait(attempt + (busy ? 2 : 0)); continue; }
      const e = new Error(await problem(res));
      e.status = res.status;
      throw e;
    }
  }

  /** The ids of the emails from the last `days` days that you didn't send, newest first. search: only those that match it. */
  async list(days, search = "", limit = 3000) {
    const ids = [];
    let page = "";
    do {
      const q = new URLSearchParams({ q: `newer_than:${days}d -from:me -in:drafts ${search}`.trim(), maxResults: "500", ...(page && { pageToken: page }) });
      const r = await this.call("messages?" + q, 5);
      ids.push(...(r.messages || []).map(m => m.id));
      page = r.nextPageToken || "";
    } while (page && ids.length < limit);
    return ids.slice(0, limit);
  }
  headers(id) {
    const q = new URLSearchParams({ format: "metadata" });
    for (const h of ["Message-ID", "From", "Reply-To", "Subject", "Date", "References"]) q.append("metadataHeaders", h);
    return this.call(`messages/${id}?${q}`, 20);
  }
  full(id) { return this.call(`messages/${id}?format=full`, 60); }

  async deliver({ to, cc, subject, body, original, resume }, send) {
    const raw = buildMime({ from: this.auth.address, to, cc, subject, body, original, file: await resume.bytes(), filename: resume.id.split("/").pop() });
    const message = { raw, ...(original.thread_id && sameSubject(subject, original.subject) && { threadId: original.thread_id }) };
    const post = (path, data, points) => this.call(path, points, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }, true);
    const go = m => send ? post("messages/send", m, 100) : post("drafts", { message: m }, 10);
    try { return await go(message); }
    catch (e) {  // the conversation was deleted since: write it as a new email instead
      if (e.status === 404 && message.threadId) return go({ raw });
      throw e;
    }
  }
}
const wait = n => new Promise(r => setTimeout(r, Math.min(32000, 1000 * 2 ** n) + Math.random() * 500));
const bareSubject = s => s.replace(/^\s*((re|fw|fwd)\s*:\s*)+/i, "").replace(/\s+/g, " ").trim().toLowerCase();
const sameSubject = (a, b) => bareSubject(a) === bareSubject(b || "");

// ---------- Reading a message ----------
const b64bytes = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
function decodeText(bytes, charset) {
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { /* an older encoding */ }
  try { return new TextDecoder(charset || "windows-1252").decode(bytes); } catch { return new TextDecoder().decode(bytes); }
}
/** "=?UTF-8?B?…?=" in a subject or name -> plain text */
export function decodeHeader(v) {
  return v.replace(/(=\?[^?\s]+\?[bq]\?[^?]*\?=)\s+(?==\?)/gi, "$1").replace(/=\?([^?\s*]+)(?:\*[^?]*)?\?([bq])\?([^?]*)\?=/gi, (all, charset, kind, data) => {
    try {
      const bytes = /b/i.test(kind) ? b64bytes(data)
        : Uint8Array.from(data.replace(/_/g, " ").replace(/=([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))), c => c.charCodeAt(0));
      return new TextDecoder(charset).decode(bytes);
    } catch { return all; }
  }).split(/\s+/).filter(Boolean).join(" ");
}
/** An email that only has a formatted version, as plain text (table cells stay apart with a tab). */
export function htmlToText(html) {
  html = tame(html, 1e6);
  const end = html.lastIndexOf(">") + 1;  // a "<" after the last ">" isn't a tag; looking for its end again and again is slow
  return unescapeHtml((noTags(withoutCode(html.slice(0, end))) + html.slice(end)).replace(/\n\s*\n+/g, "\n\n").replace(/[ \t]+\n/g, "\n"));
}
const noTags = html => html
  .replace(/<br\s*\/?>|<\/p>|<\/div>|<\/tr>|<\/li>|<\/h\d>/gi, "\n").replace(/<\/t[dh]>/gi, "\t").replace(/<[^>]+>/g, "");
/** Without its <script> and <style> parts. */
function withoutCode(html) {
  const open = /<(script|style)/gi, never = new Set();
  let out = "", at = 0;
  for (let m; (m = open.exec(html));) {
    const kind = m[1].toLowerCase(), close = new RegExp(`</${kind}>`, "gi");
    if (never.has(kind)) continue;
    close.lastIndex = open.lastIndex;
    if (!close.exec(html)) { never.add(kind); continue; }
    out += html.slice(at, m.index);
    at = open.lastIndex = close.lastIndex;
  }
  return out + html.slice(at);
}

/** A Gmail API message -> the fields the app uses (the same ones app/mail.py makes). */
export function toEmail(msg) {
  const head = {}, plain = [], html = [];
  for (const h of msg.payload?.headers || []) head[h.name.toLowerCase()] ??= decodeHeader(h.value);
  (function walk(p) {
    if (!p) return;
    (p.parts || []).forEach(walk);
    if (p.filename || !p.body?.data || !["text/plain", "text/html"].includes(p.mimeType)) return;
    const type = (p.headers || []).find(h => h.name.toLowerCase() === "content-type")?.value || "";
    const text = decodeText(b64bytes(p.body.data), /charset="?([^";\s]+)/i.exec(type)?.[1]);
    (p.mimeType === "text/plain" ? plain : html).push(text);
  })(msg.payload);
  const short = k => tame(head[k] || "", 1000);
  return { from: short("from"), reply_to: short("reply-to"), subject: short("subject"), message_id_header: head["message-id"] || "",
    references: head.references || "", date: head.date || new Date(Number(msg.internalDate) || Date.now()).toUTCString(),
    thread_id: msg.threadId || "", body: tame(plain.length ? plain.join("\n") : htmlToText(html.join("\n"))) };
}

// ---------- Writing a message ----------
function b64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
}
const utf8 = s => new TextEncoder().encode(s);
const lines76 = s => s.replace(/.{76}/g, "$&\r\n");
const oneLine = s => String(s || "").replace(/[\x00-\x1f\x7f\s]+/g, " ").trim();  // a header can't hold a line break
function encodeHeader(s) {
  s = oneLine(s);
  if (/^[\x20-\x7e]*$/.test(s)) return s;
  const out = [];
  let part = "";
  for (const ch of s) {  // at most 45 bytes each, never splitting a character
    if (utf8(part + ch).length > 45) { out.push(part); part = ""; }
    part += ch;
  }
  return [...out, part].map(p => `=?UTF-8?B?${b64(utf8(p))}?=`).join("\r\n ");
}
const TYPES = { pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
/** The whole email with the resume attached, ready for Gmail (base64url). */
export function buildMime({ from, to, cc, subject, body, original = {}, file, filename }) {
  const mark = "jobreplies_" + crypto.randomUUID().replace(/-/g, ""), name = oneLine(filename).replace(/["\\]/g, "");
  const ascii = name.replace(/[^\x20-\x7e]/g, "_"), id = oneLine(original.message_id_header);
  const copy = checkedCc(cc, to);
  const head = [`From: ${oneLine(from)}`, `To: ${oneLine(to)}`];
  if (copy) head.push(`Cc: ${copy}`);
  head.push(`Subject: ${encodeHeader(subject)}`);
  if (id) head.push(`In-Reply-To: ${id}`, `References: ${[...oneLine(original.references).split(" ").filter(Boolean), id].join("\r\n ")}`);
  const mime = [...head, "MIME-Version: 1.0", `Content-Type: multipart/mixed; boundary="${mark}"`, "",
    `--${mark}`, 'Content-Type: text/plain; charset="utf-8"', "Content-Transfer-Encoding: base64", "", lines76(b64(utf8(body.replace(/\r?\n/g, "\r\n")))),
    `--${mark}`, `Content-Type: ${TYPES[name.split(".").pop().toLowerCase()] || "application/octet-stream"}`,
    "Content-Disposition: attachment; " + (ascii === name ? `filename="${name}"` : `filename*=UTF-8''${encodeURIComponent(name).replace(/['()*]/g, c => "%" + c.charCodeAt(0).toString(16))}`),
    "Content-Transfer-Encoding: base64", "", lines76(b64(file)), `--${mark}--`, ""].join("\r\n");
  return b64(utf8(mime)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// ---------- Checking for new jobs ----------
const JOB_WORDS = /\((.*)\)/.exec(RX.extract_JOB_WORDS.source)[1].split("|");
// Roughly extract.js's automatedSender. Gmail's search is loose, so this only decides what is read last.
const AUTOMATED = 'from:(noreply OR "no-reply" OR donotreply OR "do-not-reply" OR notification OR notifications OR notify OR alert OR alerts OR jobalerts OR "mailer-daemon" OR postmaster OR newsletter OR newsletters OR digest OR invitation OR invitations OR news OR enews)';
/** Does the work for each item, a few at a time. */
const each = (items, work) => {
  let at = 0;
  return Promise.all(Array.from({ length: 6 }, async () => { while (at < items.length) await work(items[at++]); }));
};
/** Checks Gmail when asked and every so often while the tab is open. It only reads; it never sends or drafts. */
export class Checker {
  constructor(app, gmail, { onProgress = () => {}, onDone = () => {} } = {}) {
    Object.assign(this, { app, gmail, onProgress, onDone, seq: 0, events: [], checking: false, error: "", last: null, next: null, failures: 0, timer: 0 });
  }
  get on() { return this.app.settings.auto_check && this.gmail.auth.ok; }
  schedule(seconds = this.app.settings.auto_check_seconds) {
    clearTimeout(this.timer); this.next = null;
    if (!this.on) return;
    this.next = Date.now() + seconds * 1000;
    this.timer = setTimeout(() => this.check().catch(() => {}), seconds * 1000);
  }
  stop() { clearTimeout(this.timer); this.next = null; this.stopped = true; }
  async check(byHand = false) {
    if (this.checking) return;
    this.checking = true; this.stopped = false; clearTimeout(this.timer);
    let counts;
    try {
      counts = await this.run();
      this.error = ""; this.failures = 0; this.last = Date.now();
    } catch (e) {
      this.failures++; this.error = e instanceof SignInNeeded ? "" : e.message;
      if (byHand) this.onDone(e.message, true);
    } finally {
      this.checking = false; this.onProgress("");
      if (!this.stopped) this.schedule(this.failures ? Math.min(900, this.app.settings.auto_check_seconds * 2 ** this.failures) : undefined);
    }
    if (counts && byHand) this.onDone(summary(counts, this.app.settings.days_back));
  }
  /** The order to read a lot of emails in: likely jobs first (3 job words, as parseEmail wants), no-reply senders last.
   *  A search costs 5 points for 500 emails and reading one costs 60. Every email is still read, so a wrong guess loses nothing. */
  async plan(fresh) {
    const days = this.app.settings.days_back, words = new Map(), automated = new Set();
    this.onProgress(`Found ${fresh.length} new emails. Picking out the likely jobs to read first…`);
    await each([AUTOMATED, ...JOB_WORDS.map(w => `"${w}"`)], async search => {
      if (this.stopped) return;
      for (const id of await this.gmail.list(days, search)) if (search === AUTOMATED) automated.add(id); else words.set(id, (words.get(id) || 0) + 1);
    });
    const likely = [], rest = [], last = [];
    for (const id of fresh) (automated.has(id) ? last : words.get(id) >= 3 ? likely : rest).push(id);
    return { order: [...likely, ...rest, ...last], likely: likely.length, automated };
  }
  async run() {
    const { app, gmail } = this, seen = app.db.gmail_seen, c = { in_window: 0, already: 0, queued: 0, skipped: 0, errors: 0, reasons: {} };
    const ids = await gmail.list(app.settings.days_back), fresh = ids.filter(id => !Object.hasOwn(seen, id));
    c.in_window = ids.length; c.already = ids.length - fresh.length;
    const { order, likely, automated } = fresh.length > 100 ? await this.plan(fresh) : { order: fresh, likely: 0 };
    // Asking for the headers first only pays off when the email probably needn't be read whole: a no-reply sender, or one
    // the jobs file has already (an older file knows its emails, but not their Gmail ids).
    const known = Object.keys(app.db.emails).length - Object.keys(seen).length > fresh.length / 3;
    let done = 0, failed = null;
    const one = async id => {
      const headFirst = !automated || known || automated.has(id);
      const head = toEmail(await (headFirst ? gmail.headers(id) : gmail.full(id))), key = await emailId(head);
      if (app.get(key)) c.already++;
      else {
        // no-reply and alert senders are never a job, so the whole email isn't fetched
        const email = !headFirst || automatedSender(head.from) ? head : toEmail(await gmail.full(id)), r = await app.addEmail({ ...email, id: key });
        if (r.outcome === "queued") { c.queued++; this.events.push({ seq: ++this.seq, ...r.job }); this.events.splice(0, this.events.length - 200); }
        else if (r.outcome === "skipped") { c.skipped++; c.reasons[r.reason] = (c.reasons[r.reason] || 0) + 1; }
        else if (r.outcome === "error") c.errors++;
        else c.already++;
      }
      seen[id] = 1; app.changed();
      done++;
      if (done < likely) this.onProgress(`Reading your likely job emails first: ${done} of ${likely}. New jobs show up as they're found.`);
      else if (likely) this.onProgress(`Your likely job emails are in. Checking the rest, in case one was missed: ${done - likely} of ${fresh.length - likely}.`);
      else if (fresh.length > 5) this.onProgress(`Reading your emails: ${done} of ${fresh.length}. New jobs show up as they're found.`);
    };
    await each(order, async id => {
      if (failed || this.stopped) return;
      try { await one(id); } catch (e) { if (e.status === 404) seen[id] = 1; else failed ||= e; }
    });
    if (failed) throw failed;
    return c;
  }
  status(since) {
    const t = Date.now();
    return { on: this.on, interval: this.app.settings.auto_check_seconds, now: t / 1000, last_checked: this.last && this.last / 1000,
      next_in: this.next ? Math.max(0, Math.round((this.next - t) / 1000)) : null, checking: this.checking, error: this.error,
      seq: this.seq, new: this.events.filter(e => e.seq > since) };
  }
}
function summary(c, days) {
  const reasons = Object.entries(c.reasons).sort((a, b) => b[1] - a[1]).map(([why, n]) => `${n} ${why}`);
  return `Read ${c.in_window} emails from the last ${days} days: ${c.queued} new job emails, ${c.skipped} skipped as not jobs, ${c.already} already in the app, ${c.errors} errors.`
    + (reasons.length ? ` Skipped: ${reasons.join("; ")}.` : "");
}
