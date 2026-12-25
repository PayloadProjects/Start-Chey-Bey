// Clicks through every way of changing Gmail accounts in real Chrome (no window opens), with a pretend Google and pretend emails:
//   node tests/accounts_test.mjs            with backup folders (Chrome, Edge)
//   node tests/accounts_test.mjs nofiles    without (Firefox, Safari)
// Not covered: Google's real window and the browser's own file and permission questions. Needs Chrome on a Mac, and ports 8147 and 9347 free.
import { spawn } from "node:child_process"; import assert from "node:assert/strict"; import { mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { fileURLToPath } from "node:url"; import { UNLOCK } from "./chrome.mjs";
const SITE=fileURLToPath(new URL("..",import.meta.url)), prof=mkdtempSync(tmpdir()+"/accounts-"), NOFILES=process.argv[2]==="nofiles";
const web=spawn("python3",["-m","http.server","8147","--bind","127.0.0.1","--directory",SITE],{stdio:"ignore"});
let over; web.on("exit",()=>{if(!over){console.error("Port 8147 is in use, so this would test another site.");done(1)}});
const chrome=spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",["--headless=new","--remote-debugging-port=9347","--user-data-dir="+prof,"--no-first-run","--window-size=1280,900","about:blank"],{stdio:"ignore"});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const done=async c=>{over=true;web.kill();const x=new Promise(r=>chrome.on("exit",r));chrome.kill();await Promise.race([x,sleep(5000)]);process.exit(c)};
process.on("uncaughtException",e=>{console.error(e);done(1)}); process.on("unhandledRejection",e=>{console.error(e);done(1)});
let t; for(let i=0;i<60&&!t;i++){await sleep(250);try{t=(await (await fetch("http://127.0.0.1:9347/json")).json()).find(x=>x.type==="page")}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r); let n=0; const wait={},errors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id)wait[m.id](m); else if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text); else if(m.method==="Page.javascriptDialogOpening"){errors.push("DIALOG "+m.params.type+m.params.message);send("Page.handleJavaScriptDialog",{accept:true})}};
const send=(method,params={})=>new Promise(r=>{wait[++n]=r;ws.send(JSON.stringify({id:n,method,params}))});
const ev=async x=>{const r=await send("Runtime.evaluate",{expression:`(async()=>{${x}})()`,awaitPromise:true,returnByValue:true}); if(r.result?.exceptionDetails)throw Error(x+"\n"+(r.result.exceptionDetails.exception?.description)); return r.result?.result?.value};
const until=async(x,why=x)=>{for(let i=0;i<80;i++){try{if(await ev(`return !!(${x})`))return}catch{}await sleep(100)}throw Error("never: "+why+"\n"+await ev("return document.body.innerText")+"\n"+errors.join("\n"))};
await send("Page.enable");await send("Runtime.enable");
const stub=`if(window.top===window.self){
 const g=k=>JSON.parse(localStorage.getItem("T"+k)||"null");
 ${NOFILES?"delete window.showOpenFilePicker;":`
 const h=async()=>(await navigator.storage.getDirectory()).getFileHandle(g("pick"),{create:true});
 window.showDirectoryPicker=async()=>(await navigator.storage.getDirectory()).getDirectoryHandle(g("pick"),{create:true});
 window.showOpenFilePicker=async()=>[await h()];`}
 window.asked=[];
 window.google={accounts:{oauth2:{hasGrantedAllScopes:()=>true,revoke(){},initTokenClient:o=>({requestAccessToken(){window.asked.push([o.prompt,o.login_hint||""]);setTimeout(()=>o.callback({access_token:g("as"),expires_in:3600}),20)}})}}};
 const real=window.fetch; window.calls=[];
 window.fetch=async(u,i={})=>{u=String(u); if(!u.includes("gmail.googleapis"))return real(u,i);
  const who=i.headers.Authorization.slice(7); window.calls.push([who,u.split("/me/")[1].split("?")[0]]);
  const j=d=>new Response(JSON.stringify(d)); if(u.endsWith("/profile"))return j({emailAddress:who});
  await new Promise(r=>setTimeout(r,g("slow")||0));
  const k=who.split("@")[0]; if(/messages\\?/.test(u))return j({messages:[1,2,3].map(x=>({id:k+x}))});
  const id=/messages\\/(\\w+)/.exec(u)[1];
  return j({id,threadId:id,payload:{mimeType:"text/plain",headers:[{name:"From",value:"Joe <joe@vendor.com>"},{name:"Subject",value:"Java Developer "+id+" - Dallas, TX"},{name:"Message-ID",value:"<"+id+"@v>"},{name:"Date",value:"Tue, 8 Dec 2026 10:00:00 -0600"}],body:{data:btoa("Job Title: Java Developer "+id+"\\nLocation: Dallas, TX\\nSkills: Java, AWS")}}})};
}`;
await send("Page.addScriptToEvaluateOnNewDocument",{source:UNLOCK+stub});
const set=o=>ev(Object.entries(o).map(([k,v])=>`localStorage.setItem("T${k}",${JSON.stringify(JSON.stringify(v))})`).join(";"));
const go=async()=>{await send("Page.navigate",{url:"http://localhost:8147/"});await sleep(400)};
const click=async text=>{await until(`[...document.querySelectorAll("button")].some(b=>!b.disabled&&b.offsetParent&&b.textContent.includes(${JSON.stringify(text)}))`,"button "+text);await ev(`[...document.querySelectorAll("button")].find(b=>!b.disabled&&b.offsetParent&&b.textContent.includes(${JSON.stringify(text)})).click()`)};
const file=async name=>JSON.parse(await ev(`const d=await navigator.storage.getDirectory();return (await (await d.getFileHandle(${JSON.stringify(name)})).getFile()).text()`)||"null");
// every account's database in this browser, by the account it says it's for: {abc: {…}, "": {…}}
const slots=()=>ev(`const st=await import("/js/store.js"),o={};for(const x of await st.files()){const j=new st.Jobs(x.file);if(await j.has()){const d=await j.all();o[d.settings.gmail_address.split("@")[0]]=d}(await j.db).close()}return o`);
const folder=async name=>{const r=await ev(`const {Backup}=await import("/js/backup.js");const d=await navigator.storage.getDirectory();return new Backup(await d.getDirectoryHandle(${JSON.stringify(name)})).read()`);assert.deepEqual(r.bad,[]);return r.db};
const ids=db=>JSON.stringify(db.emails).match(/Java Developer (\w+?)\d/g)||[];
const pure = (db, k, other) => {
  assert.equal(db.settings.gmail_address, k + "@gmail.com");
  assert.ok(ids(db).length > 0, "has jobs");
  // The shared parser fingerprint is random-looking hex and can contain "abc" or "123".
  const { rules, ...kv } = db.kv;
  if (rules) assert.match(rules, /^[a-f0-9]{64}$/);
  assert.ok(!JSON.stringify({ ...db, kv }).includes(other), `no trace of ${other}`);
  assert.equal(db.settings.test_mode, true);
};
const ask=()=>until(`document.getElementById("ask").open`,"question");const askText=()=>ev(`return document.getElementById("ask").innerText`);
const inApp=()=>until(`!document.getElementById("app").hidden && document.getElementById("app").contentDocument?.querySelector("h1,h2,nav,aside")`,"app");
const inAs=async(who,wait=2500)=>{await set({as:who+"@gmail.com"});await click("Sign in to Gmail");await sleep(wait)};
if (NOFILES) {
await go(); await set({as:"abc@gmail.com",slow:0});
// what a Firefox user had before the database: one "browser" copy, owner abc
await ev(`const {newDb}=await import("/js/pipeline.js"),st=await import("/js/store.js");const d=newDb("abc@gmail.com");d.notes.push({id:1,title:"kept",body:"b",updated:"2026",message_id:null});await st.remember("copy",JSON.stringify(d));await st.remember("file","browser");window.was=JSON.stringify(d);localStorage.setItem("was",window.was)`);
await go(); await click("Start without"); await inApp(); await inAs("abc");
let s=await slots(); assert.deepEqual(Object.keys(s),["abc"]); pure(s.abc,"abc","123"); assert.equal(s.abc.notes[0].title,"kept");
assert.ok(await ev(`const st=await import("/js/store.js");return await st.recall("copy")===localStorage.getItem("was")`)); console.log("1 the old browser copy is taken over, and kept as it was");
await set({as:"123@gmail.com"}); await ev(`JR.otherAccount()`); await ask(); await click("Start new jobs for 123"); await sleep(1500); await click("Start without"); await inApp(); await inAs("123");
s=await slots(); pure(s.abc,"abc","123"); pure(s["123"],"123","abc"); console.log("2 two databases, each pure");
await set({as:"abc@gmail.com"}); await ev(`JR.otherAccount()`); await ask(); await click("Open abc@"); await sleep(1500); await click("Start without"); await inApp(); await inAs("abc",1500); s=await slots(); pure(s.abc,"abc","123"); assert.equal(Object.keys(s).length,2); console.log("3 back to the first account");
await ev(`location.href="/?demo"`); await sleep(6000); assert.ok(await ev(`return document.getElementById("app").contentDocument.body.innerText.includes("Senior Java Full Stack Developer")`)); console.log("4 demo works");
} else {
const strip=t=>until(`document.getElementById("strip-text").textContent.includes(${JSON.stringify(t)})`);
const backup=()=>ev(`Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"));delete document.hidden`).then(()=>sleep(900));
await go(); await set({pick:"abc",as:"abc@gmail.com",slow:0}); await go();
await click("Start new jobs"); await click("Pick an empty folder"); await until(`document.getElementById("backup-says")?.textContent.includes("abc")`); await click("Start without resumes"); await inApp(); await inAs("abc"); await backup();
let s=await slots(); pure(s.abc,"abc","123"); pure(await folder("abc"),"abc","123"); assert.deepEqual((await folder("abc")).emails,s.abc.emails); console.log("1 new jobs and their backup are locked to the first account");
// another account, mid-session
const before=JSON.stringify(s.abc.emails), still=async()=>assert.equal(JSON.stringify((await slots()).abc.emails),before);
await set({as:"123@gmail.com",pick:"123"}); await ev(`window.calls.length=0; JR.otherAccount()`); await ask();
assert.deepEqual(await ev("return window.calls"),[["123@gmail.com","profile"]]); assert.deepEqual(await ev("return window.asked.at(-1)"),["select_account",""]);
await click("Stay with abc"); await sleep(1500); await still(); console.log("2 mismatch, stay: nothing changed");
await ev(`window.n=window.asked.length; JR.otherAccount()`); await ask(); await set({as:"abc@gmail.com"}); await click("Sign in as abc@gmail.com instead"); await until(`window.asked.length===window.n+2&&!document.getElementById("ask").open`); await sleep(800); await still(); await set({as:"123@gmail.com"});
await ev(`JR.otherAccount()`); await ask(); await ev(`document.getElementById("ask").close()`); await sleep(300); assert.equal((await slots()).abc.settings.gmail_address,"abc@gmail.com");
// abc's folder can't be used for anyone else
await set({pick:"abc"}); await ev(`JR.otherAccount()`); await ask(); await click("Open 123@gmail.com's backup folder"); await strip("belong to abc"); await still(); console.log("3 can't open abc's backup for 123");
// real switch, while a slow check of abc is in flight
await set({slow:700}); await ev(`const f=document.getElementById("app").contentWindow; const r=await f.fetch(new URL("app/process",location.href),{method:"POST",headers:{"X-Requested-With":"fetch"}}); return r.status`);
await ev(`JR.otherAccount()`); await ask(); await click("Start new jobs for 123"); await sleep(1500); await inApp(); await set({slow:0}); await inAs("123");
await ev(`document.getElementById("strip-x").click()`); await sleep(300); await strip("only in this browser");  // no backup folder yet: it keeps saying so
assert.deepEqual(await ev("return window.asked.at(-1)"),["","123@gmail.com"]); s=await slots(); pure(s["123"],"123","abc"); pure(s.abc,"abc","123"); console.log("4 switched; both pure");
await ev(`JR.pickBackup()`); await strip("already holds abc@gmail.com's backup"); pure(await folder("abc"),"abc","123"); await ev(`document.getElementById("strip-x").click()`);
await set({pick:"123"}); await ev(`JR.pickBackup()`); await strip("Backup made in 123"); pure(await folder("123"),"123","abc"); console.log("5 123 can't back up into abc's folder, and gets its own");
await set({as:"abc@gmail.com"}); await ev(`JR.otherAccount()`); await ask(); await click("Open abc@gmail.com's jobs"); await sleep(1500); await inApp(); await inAs("abc",2000); s=await slots(); pure(s.abc,"abc","123"); pure(s["123"],"123","abc"); console.log("6 back to abc");
// the folder on disk is replaced by the other account's
await ev(`const d=await navigator.storage.getDirectory(),a=await d.getDirectoryHandle("abc"),b=await d.getDirectoryHandle("123");for await(const n of a.keys())await a.removeEntry(n);for await(const [n,h] of b.entries()){const w=await(await a.getFileHandle(n,{create:true})).createWritable();await w.write(await(await h.getFile()).text());await w.close()}`);
const note=t=>ev(`const w=document.getElementById("app").contentWindow;await w.fetch(new URL("app/notes/add",location.href),{method:"POST",headers:{"X-Requested-With":"fetch","Content-Type":"application/x-www-form-urlencoded"},body:"title=${"${t}"}&body=b"})`.replace("${t}",t));
await note("t"); await sleep(1300); await backup(); await strip("holds 123@gmail.com's jobs"); pure(await folder("abc"),"123","abc"); assert.equal((await slots()).abc.notes[0].title,"t"); console.log("7 never writes over another account's backup; abc's jobs are still saved");
// a jobs file from before the database, without an owner and with test mode off
await ev(`const st=await import("/js/store.js");const x=(await st.files()).find(x=>x.address==="123@gmail.com");const db=await new st.Jobs(x.file).all();db.settings.gmail_address="";db.settings.test_mode=false;const t=JSON.stringify(db);localStorage.setItem("old",t);const d=await navigator.storage.getDirectory();const w=await(await d.getFileHandle("old.json",{create:true})).createWritable();await w.write(t);await w.close()`);
await ev(`JR.switchDb()`); await sleep(1500); await set({pick:"old.json",as:"new@gmail.com"}); await click("Open a saved jobs file"); await sleep(500); await go(); await sleep(800);
await inApp(); await sleep(1800); s=await slots(); assert.equal(s[""].settings.test_mode,true); assert.ok(Object.keys(s[""].emails).length); console.log("8 a file picked by hand stays in test mode even after a reload");
await click("Sign in to Gmail"); await ask(); await click("not sure"); await sleep(500); assert.ok((await slots())[""]);
await click("Sign in to Gmail"); await ask(); await click("Yes, they are"); await sleep(2500); assert.ok((await slots()).new); assert.ok(await ev(`const d=await navigator.storage.getDirectory();return await(await(await d.getFileHandle("old.json")).getFile()).text()===localStorage.getItem("old")`)); console.log("9 ownerless jobs ask first, and the file itself is never written");
await ev(`JR.switchDb()`); await sleep(1200); await click("Start new jobs"); await click("Start without"); await inApp(); await click("Sign in to Gmail"); await ask(); await click("Open new@"); await sleep(1500); await inApp(); console.log("10 an empty start points to the jobs that exist");
}
assert.deepEqual(errors, []);
console.log("Accounts never mix" + (NOFILES ? " (without backup folders)." : " (with backup folders)."));
await done(0);
