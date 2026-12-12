// The long lists (From email, Sent, Not applying) hold only the jobs on screen: node tests/pages_test.mjs
// Checks that chips, dates, sort, search, ⌘K and bulk actions still work on all of them, in real Chrome. Uses ports 8157 and 9357.
import assert from "node:assert/strict";
import { sleep, start } from "./chrome.mjs";

const { ev, until, click, go, done, errors } = await start({ port: 8157, before: "delete window.showOpenFilePicker" });
const D = `document.getElementById("app").contentDocument`, W = `document.getElementById("app").contentWindow`;
const inApp = code => ev(`const D=${D}, W=${W}; ${code}`), shown = () => inApp(`return [...D.querySelectorAll(".jc:not([hidden])")].length`);
const view = async v => { await ev(`const f=document.getElementById("app"); const l=new Promise(r=>f.addEventListener("load",r,{once:true})); f.src="app/?view=${v}&x="+Math.random(); await l`); await sleep(400); };

await go("/config.js");
await ev(`const { Pipeline, newDb } = await import("/js/pipeline.js"), st = await import("/js/store.js"), db = newDb("me@example.com"), p = new Pipeline(db);
  for (let i = 0; i < 330; i++) await p.addEmail({ from: "Rec" + i + " <r" + i + "@vendor" + i + ".com>", reply_to: "", subject: "Java Developer " + i + " - Dallas, TX", date: new Date(Date.now() - i * 36e5).toUTCString(),
    message_id_header: "<" + i + "@v>", references: "", body: "Job Title: Java Developer " + i + "\\nLocation: Dallas, TX\\nSkills: Java, AWS\\nPhone: 469-555-" + String(1000 + i) });
  const rows = Object.values(db.emails);
  rows.slice(130, 260).forEach(r => { r.status = "sent"; r.replied_at = r.updated; }); rows.slice(260).forEach(r => { r.status = "rejected"; });
  await st.remember("copy", JSON.stringify(db)); await st.remember("file", "browser");`);
await go("/"); await click("Start without"); await until(`${D}?.querySelector("nav")`);

await view("review");
// the header keeps still whatever the Gmail status says, 4-digit counts fit the sidebar, and with sending off nothing claims to send
const spots = () => inApp(`return [".chatbtn",".kopen",".topbar form button"].map(q=>Math.round(D.querySelector(q).getBoundingClientRect().left)).join()`), still = await spots();
for (const t of ["", "Checking Gmail…", "Last checked 59m ago", "Check failed, retry in 30s"]) { await inApp(`const l=D.getElementById("live"); l.hidden=${!t}; l.lastChild.textContent=${JSON.stringify(t)}`); assert.equal(await spots(), still, t);
  assert.ok(await inApp(`const s=D.getElementById("live").lastChild; return s.scrollWidth <= s.clientWidth`), "cut off: " + t); }
await inApp(`D.querySelector(".topbar form button").textContent="Checking…"`); assert.equal(await spots(), still);
assert.ok(await inApp(`const a=D.querySelector(".nav a"), n=[...a.querySelectorAll(".ucount,.count")]; n.forEach(x=>x.textContent="8888"); return n[1].getBoundingClientRect().right <= a.getBoundingClientRect().right - 9 && n.every(x=>x.scrollWidth <= x.clientWidth)`), "counts are cut off");
assert.match(await inApp(`return D.querySelector(".sidebar-foot").textContent`), /Drafts are addressed[^]*Sending off/); await view("review");
// the steps for the Chat shortcut are offered to people who are already in the app, until they close them; Settings keeps them
const offered = () => inApp(`const c=D.getElementById("shortcut"); return !c.hidden && c.offsetHeight > 0 && c.querySelector("a").href`);
assert.match(await offered(), /\/extension\.html$/); await view("chat"); assert.ok(await offered());
await inApp(`[...D.querySelectorAll("#shortcut button")][0].click()`); assert.equal(await offered(), false);
await view("settings"); assert.ok(await inApp(`return [...D.querySelectorAll("a")].some(a=>a.href.endsWith("/extension.html") && a.textContent.includes("steps") && a.offsetHeight)`));
await view("review"); assert.equal(await offered(), false);
assert.equal(await shown(), 50); assert.match(await inApp(`return D.getElementById("more").textContent`), /50 more of 80/);
assert.match(await inApp(`return D.querySelector('[data-f="all"]').textContent`), /All 130/);
await inApp(`D.getElementById("more").click()`); await until(`${D}.querySelectorAll(".jc").length === 100`); console.log("1 only 50 cards at first, more on a click");

// "Back to top" shows only after scrolling down, stays clear of messages, and goes to the top
const topShown = () => inApp(`return D.getElementById("totop").offsetHeight > 0`);
assert.equal(await topShown(), false); await inApp(`W.scrollTo(0, 3000)`); await until(`${D}.getElementById("totop").offsetHeight > 0`);
assert.ok(await inApp(`W.toast("hi"); const t=D.querySelector(".toast"), ok=t.getBoundingClientRect().bottom <= D.getElementById("totop").getBoundingClientRect().top; t.remove(); return ok`));
await inApp(`D.getElementById("totop").click()`); await until(`${W}.scrollY === 0`); await until(`${D}.getElementById("totop").offsetHeight === 0`); console.log("1b back to top");

// Every page comes back where you left it, with the jobs you had loaded; after "Back to top", at the top
const at = () => ev(`return Math.round(${W}.scrollY)`), topJob = () => inApp(`return [...D.querySelectorAll(".jc")].find(c=>c.getBoundingClientRect().bottom > 80)?.id`);
const nav = async v => { await ev(`const f=document.getElementById("app"); const l=new Promise(r=>f.addEventListener("load",r,{once:true})); ${D}.querySelector('.nav a[href*="view=${v}"]' + (${JSON.stringify(v)} ? "" : ', .nav a')).click(); await l`); await sleep(500); };
await inApp(`D.querySelectorAll(".jc")[80].scrollIntoView()`); const y = await at(), job = await topJob(); assert.ok(y > 3000);
await nav("sent"); assert.equal(await at(), 0); await inApp(`W.scrollTo(0, 1500)`); await nav("vendors"); await inApp(`D.querySelector(".vd-more").click(); D.getElementById("vdList").scrollTop = 4000; W.scrollTo(0, 60)`); const vy = await at();
await nav(""); assert.equal(await shown(), 100); assert.equal(await topJob(), job); assert.ok(Math.abs(await at() - y) < 3); assert.ok(await topShown());
await inApp(`D.getElementById("totop").click()`); await until(`${W}.scrollY === 0`);
await nav("sent"); assert.equal(await at(), 1500); await nav("vendors"); assert.equal(await inApp(`return D.getElementById("vdList").scrollTop`), 4000); assert.equal(await at(), vy);
await nav(""); assert.equal(await at(), 0);
for (const v of ["submissions", "notes", "resumes", "templates", "skipped", "settings", "chat"]) {
  await nav(v); await inApp(`W.scrollTo(0, 1e6)`); const end = await at(); await nav("sent"); await nav(v); assert.equal(await at(), end, v); if (["skipped", "settings", "templates"].includes(v)) assert.ok(end > 50, v); }
// a search and a chip come back too, and a click on the page you're on starts it fresh
await nav("sent"); await inApp(`const s=D.getElementById("search"); s.value="Developer 14"; s.dispatchEvent(new Event("input"))`); await until(`${D}.querySelectorAll(".jc").length === 11 || ${D}.querySelectorAll(".jc").length === 10`);
await nav("vendors"); await nav("sent"); assert.equal(await inApp(`return D.getElementById("search").value`), "Developer 14"); assert.ok(await shown() < 12);
await nav("sent"); assert.equal(await inApp(`return D.getElementById("search").value`), ""); assert.equal(await shown(), 50); assert.equal(await at(), 0);
await view("review"); await inApp(`D.getElementById("more").click()`); await until(`${D}.querySelectorAll(".jc").length === 100`); console.log("1c every page comes back where you left it");

await inApp(`const t=D.querySelector(".jc textarea"); t.closest(".jc").id="job-"+t.closest(".jc").dataset.id; W.openJob(t.closest(".jc")); t.value="typed"; W.kept=t`);
await inApp(`W.setSort("newest")`); await sleep(500);
assert.equal(await inApp(`return W.kept.isConnected && W.kept.value`), "typed");
const ts = await inApp(`return [...D.querySelectorAll(".jc:not(.open)")].map(c=>+c.dataset.ts)`); assert.deepEqual(ts, [...ts].sort((a, b) => b - a)); console.log("2 sort keeps a reply you are typing");

await inApp(`W.setDate("today")`); await sleep(500);
const all = await inApp(`return D.querySelector('[data-f="all"]').textContent`), today = await ev(`const n=new Date(); n.setHours(0,0,0,0); return Math.min(130, Math.floor((Date.now()-n)/36e5)+1)`);
assert.equal(all, "All " + today); await inApp(`W.setDate("all")`); await sleep(500);
await inApp(`D.querySelector('[data-f="unread"]').click()`); await sleep(500);
assert.equal(await inApp(`return D.querySelector('[data-f="unread"]').textContent`), "Unread 129"); console.log("3 chips and dates count every job");  // opening one read it
await inApp(`D.querySelector('[data-f="all"]').click()`); await sleep(300);

await inApp(`W.openPal(); D.getElementById("palIn").value="java developer 129"; D.getElementById("palIn").dispatchEvent(new Event("input"))`); await until(`${D}.querySelectorAll(".pal-it.found").length === 1`);
await inApp(`D.querySelector(".pal-it.found").click()`); await until(`${D}.querySelector(".jc.open")?.dataset.title.includes("129")`); console.log("4 ⌘K finds and opens a job that isn't on the page");
assert.equal(await inApp(`const c=D.querySelector(".jc.open"); c.querySelector(".details-form [name=duration]").dispatchEvent(new Event("input",{bubbles:true})); return c.querySelector(".details-form button").disabled`), false);

await inApp(`D.getElementById("selall").click(); [...D.querySelectorAll("#bulk button")].find(b=>b.textContent==="Not applying").click()`); await sleep(9000);  // it waits 6 seconds for Undo
const left = await inApp(`return +D.querySelector('[data-f="all"]').textContent.slice(4)`); assert.ok(left < 100); assert.equal(await shown(), Math.min(left, 50)); console.log("5 the next jobs take the place of skipped ones");

await view("sent"); assert.equal(await shown(), 50);
await inApp(`const s=D.getElementById("search"); s.value="(469) 555-1140"; s.dispatchEvent(new Event("input"))`); await until(`${D}.querySelectorAll(".jc").length === 1`);
assert.match(await inApp(`return D.querySelector(".jc").textContent`), /Java Developer 140/); assert.match(await inApp(`return D.querySelector(".jc pre").textContent`), /Rec140|Hi|Hello/); console.log("6 Sent search looks through every reply");

const skipped = `+${D}.querySelector('.nav a[href$="view=skipped"] .count').textContent`;
await view("skipped"); const n = await ev(`return ${skipped}`);
await inApp(`D.querySelector("#skiptab .del").click()`); await until(`${skipped} === ${n - 1}`); console.log("7 Not applying deletes and counts");
for (const v of ["submissions", "vendors", "notes", "templates", "resumes", "settings", "chat"]) await view(v);
assert.deepEqual(errors, []);
console.log("The pages pass.");
await done(0);
