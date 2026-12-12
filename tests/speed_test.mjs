// How long a first check of 893 emails takes, on a pretend clock, against a pretend Gmail with Google's real limits
// (6,000 points a minute; a search costs 5, an email's headers 20, a whole email 60). The mix of emails is made up.
//   node tests/speed_test.mjs
import assert from "node:assert/strict";
import { Checker, Gmail } from "../js/gmail.js";
import { Pipeline, newDb } from "../js/pipeline.js";

// ---------- A pretend clock: waiting takes no real time ----------
const real = globalThis.setTimeout, timers = [];
let clock = 1e12;
Date.now = () => clock;
globalThis.setTimeout = (f, ms = 0) => { const t = { at: clock + ms, f }; timers.push(t); return t; };
globalThis.clearTimeout = t => { const i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); };
async function finish(work) {
  let over = false, bad;
  work.then(() => { over = true; }, e => { over = true; bad = e; });
  while (!over) {
    await new Promise(r => real(r, 1));  // let everything that can run now, run
    if (over || !timers.length) continue;
    timers.sort((a, b) => a.at - b.at);
    const t = timers.shift();
    clock = Math.max(clock, t.at); t.f();
  }
  if (bad) throw bad;
}

// ---------- A pretend inbox, newest first ----------
const JOB = "Hi,\nPlease find the job description below.\nJob Title: Java Developer\nLocation: Dallas, TX (Hybrid)\nDuration: 12 months contract\nRate: $60/hr on C2C\nRegards,\nPriya Rao\nVendor Inc";
const kinds = { auto: ["Alerts <noreply@shop.com>", "Your order shipped", "Your parcel is on its way."], job: ["Priya <priya@vendor.com>", "Java Developer - Dallas, TX", JOB],
  news: ["Sam <sam@letters.com>", "Weekend reading", "Ten recipes for the holidays, and a story about the sea."], tricky: ["Ann <ann@staff.com>", "Scrum Master - Austin, TX", "Are you free to talk today?"] };
const inbox = Array.from({ length: 893 }, (_, i) => ({ id: "m" + i, kind: i % 100 === 99 ? "tricky" : i % 4 === 0 ? "auto" : i % 5 === 1 ? "job" : "news" }));
const b64 = s => btoa(s).replace(/\+/g, "-").replace(/\//g, "_"), spent = [], wholes = {};
let refused = 0;
globalThis.fetch = async url => {
  const u = new URL(url), id = /messages\/(\w+)/.exec(u.pathname)?.[1], full = u.searchParams.get("format") === "full", cost = !id ? 5 : full ? 60 : 20;
  await new Promise(r => setTimeout(r, 150));
  while (spent.length && spent[0].at <= clock - 60000) spent.shift();
  if (spent.reduce((n, s) => n + s.cost, 0) + cost > 6000) { refused++; return new Response(JSON.stringify({ error: { message: "User rate limit exceeded", errors: [{ reason: "userRateLimitExceeded" }] } }), { status: 403 }); }
  spent.push({ at: clock, cost });
  if (!id) {
    const q = u.searchParams.get("q").replace(/^newer_than:30d -from:me -in:drafts ?/, ""), from = /^from:\((.*)\)$/.exec(q)?.[1].split(" OR ").map(s => s.replaceAll('"', ""));
    const hit = ([sender, ...text]) => !q || (from ? from.some(w => sender.toLowerCase().includes(w)) : new RegExp(`\\b${q.replaceAll('"', "")}\\b`, "i").test(text.join("\n")));
    const all = inbox.filter(m => hit(kinds[m.kind])), at = Number(u.searchParams.get("pageToken") || 0);
    return new Response(JSON.stringify({ messages: all.slice(at, at + 500).map(m => ({ id: m.id })), ...(all.length > at + 500 && { nextPageToken: String(at + 500) }) }));
  }
  const [from, subject, body] = kinds[inbox[id.slice(1)].kind];
  if (full) wholes[id] = 1;
  return new Response(JSON.stringify({ id, threadId: id, payload: { mimeType: "text/plain", headers: [["From", from], ["Subject", subject], ["Message-ID", `<${id}@x>`]].map(([name, value]) => ({ name, value })), ...(full && { body: { data: b64(body) } }) } }));
};

/** Runs one check. known: the jobs file already has every email, but not which Gmail ids they are (an older file). */
async function run(db = newDb("me@example.com")) {
  const app = new Pipeline(db), began = clock, jobsAt = [], add = app.addEmail.bind(app);
  app.addEmail = async e => { const r = await add(e); if (r.outcome === "queued") jobsAt.push({ at: (clock - began) / 60000, subject: e.subject }); return r; };
  spent.length = 0; refused = 0; for (const k in wholes) delete wholes[k];
  const c = new Checker(app, new Gmail({ ok: true, token: "t", address: "me@example.com", drop() {} }, () => "me@example.com"));
  let counts;
  await finish(c.run().then(r => { counts = r; }));
  const clear = jobsAt.filter(j => /Java/.test(j.subject));
  return { db, counts, minutes: (clock - began) / 60000, half: clear[clear.length >> 1]?.at, jobs: clear.at(-1)?.at, refused };
}
const n = k => inbox.filter(m => m.kind === k).length, first = await run(), show = x => x?.toFixed(1);
console.log(`First check: half the job emails in ${show(first.half)} min, all of them in ${show(first.jobs)} min, every email in ${show(first.minutes)} min. Gmail said "too fast" ${first.refused} times.`);
assert.equal(first.counts.queued, n("job") + n("tricky"), "every job is found, also one without job words");
assert.equal(Object.keys(first.db.gmail_seen).length, 893, "every email was looked at");
if (!process.argv.includes("--measure")) {
  assert.equal(first.refused, 0, "stays inside Google's limit");
  assert.ok(first.jobs < 3, "the job emails come first");
  assert.equal(inbox.filter(m => m.kind === "auto" && wholes[m.id]).length, 0, "no-reply senders are never read whole");
  const again = await run(first.db);
  assert.equal(again.counts.already, 893); assert.ok(again.minutes < 0.1, "a later check only asks for the list");
  first.db.gmail_seen = {};
  const older = await run(first.db);
  assert.equal(older.counts.already, 893); assert.equal(Object.keys(wholes).length, 0, "emails already in the jobs file aren't read whole again");
  console.log("Speed checks passed.");
}
process.exit(0);
