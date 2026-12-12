// Clicks through every way of changing Gmail accounts in real Chrome (no window opens), with a pretend Google and pretend emails:
//   node tests/accounts_test.mjs            jobs files on the computer (Chrome, Edge)
//   node tests/accounts_test.mjs nofiles    jobs kept inside the browser (Firefox, Safari)
// Not covered: Google's real window and the browser's own file and permission questions. Needs Chrome on a Mac, and ports 8137 and 9337 free.
import { spawn } from "node:child_process"; import assert from "node:assert/strict"; import { mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { fileURLToPath } from "node:url";
const SITE=fileURLToPath(new URL("..",import.meta.url)), prof=mkdtempSync(tmpdir()+"/accounts-"), NOFILES=process.argv[2]==="nofiles";
const web=spawn("python3",["-m","http.server","8137","--bind","127.0.0.1","--directory",SITE],{stdio:"ignore"});
const chrome=spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",["--headless=new","--remote-debugging-port=9337","--user-data-dir="+prof,"--no-first-run","--window-size=1280,900","about:blank"],{stdio:"ignore"});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const done=async c=>{web.kill();const x=new Promise(r=>chrome.on("exit",r));chrome.kill();await Promise.race([x,sleep(5000)]);process.exit(c)};
process.on("uncaughtException",e=>{console.error(e);done(1)}); process.on("unhandledRejection",e=>{console.error(e);done(1)});
let t; for(let i=0;i<60&&!t;i++){await sleep(250);try{t=(await (await fetch("http://127.0.0.1:9337/json")).json()).find(x=>x.type==="page")}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r); let n=0; const wait={},errors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id)wait[m.id](m); else if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text); else if(m.method==="Page.javascriptDialogOpening"){errors.push("DIALOG "+m.params.type+m.params.message);send("Page.handleJavaScriptDialog",{accept:true})}};
const send=(method,params={})=>new Promise(r=>{wait[++n]=r;ws.send(JSON.stringify({id:n,method,params}))});
const ev=async x=>{const r=await send("Runtime.evaluate",{expression:`(async()=>{${x}})()`,awaitPromise:true,returnByValue:true}); if(r.result?.exceptionDetails)throw Error(x+"\n"+(r.result.exceptionDetails.exception?.description)); return r.result?.result?.value};
const until=async(x,why=x)=>{for(let i=0;i<80;i++){try{if(await ev(`return !!(${x})`))return}catch{}await sleep(100)}throw Error("never: "+why+"\n"+await ev("return document.body.innerText")+"\n"+errors.join("\n"))};
await send("Page.enable");await send("Runtime.enable");
const stub=`if(window.top===window.self){
 const g=k=>JSON.parse(localStorage.getItem("T"+k)||"null");
 ${NOFILES?"delete window.showSaveFilePicker;delete window.showOpenFilePicker;":`
 const h=async()=>(await navigator.storage.getDirectory()).getFileHandle(g("pick"),{create:true});
 window.showSaveFilePicker=async o=>{window.suggested=o.suggestedName;const f=await h();const w=await f.createWritable();await w.close();return f};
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
await send("Page.addScriptToEvaluateOnNewDocument",{source:stub});
const set=o=>ev(Object.entries(o).map(([k,v])=>`localStorage.setItem("T${k}",${JSON.stringify(JSON.stringify(v))})`).join(";"));
const go=async()=>{await send("Page.navigate",{url:"http://localhost:8137/"});await sleep(400)};
const click=async text=>{await until(`[...document.querySelectorAll("button")].some(b=>!b.disabled&&b.offsetParent&&b.textContent.includes(${JSON.stringify(text)}))`,"button "+text);await ev(`[...document.querySelectorAll("button")].find(b=>!b.disabled&&b.offsetParent&&b.textContent.includes(${JSON.stringify(text)})).click()`)};
const file=async name=>JSON.parse(await ev(`const d=await navigator.storage.getDirectory();return (await (await d.getFileHandle(${JSON.stringify(name)})).getFile()).text()`)||"null");
const slots=()=>ev(`const d=await new Promise(r=>{const q=indexedDB.open("job-replies");q.onsuccess=()=>r(q.result)});const s=d.transaction("kv").objectStore("kv");const p=q=>new Promise(r=>q.onsuccess=()=>r(q.result));const ks=await p(s.getAllKeys()),o={};for(const k of ks)if(/^copy/.test(k))o[k]=JSON.parse(await p(s.get(k)));d.close();return o`);
const ids=db=>JSON.stringify(db.emails).match(/Java Developer (\w+?)\d/g)||[];
const pure=(db,k,other)=>{assert.equal(db.settings.gmail_address,k+"@gmail.com");assert.ok(ids(db).length>0,"has jobs");assert.ok(!JSON.stringify(db).includes(other),`no trace of ${other}`);assert.equal(db.settings.test_mode,true)};
const ask=()=>until(`document.getElementById("ask").open`,"question");const askText=()=>ev(`return document.getElementById("ask").innerText`);
const inApp=()=>until(`!document.getElementById("app").hidden && document.getElementById("app").contentDocument?.querySelector("h1,h2,nav,aside")`,"app");
if (NOFILES) {
await go(); await set({as:"abc@gmail.com",slow:0});
// what a Firefox user has today: one "browser" copy, owner abc
await ev(`const {newDb}=await import("/js/pipeline.js"),st=await import("/js/store.js");const d=newDb("abc@gmail.com");await st.remember("copy",JSON.stringify(d));await st.remember("file","browser")`);
await go(); await click("Start without"); await inApp(); await click("Sign in to Gmail"); await sleep(2500);
let s=await slots(); assert.deepEqual(Object.keys(s),["copy"]); pure(s.copy,"abc","123"); console.log("1 today's browser copy still opens");
await set({as:"123@gmail.com"}); await ev(`JR.otherAccount()`); await ask(); await click("Start a new jobs file for 123"); await sleep(1500); await click("Start without"); await inApp(); await click("Sign in to Gmail"); await sleep(2500);
s=await slots(); const k=Object.keys(s).find(x=>x!=="copy"); pure(s.copy,"abc","123"); pure(s[k],"123","abc"); console.log("2 two copies, each pure");
await set({as:"abc@gmail.com"}); await ev(`JR.otherAccount()`); await ask(); await click("Open abc@"); await sleep(1500); await click("Start without"); await inApp(); await click("Sign in to Gmail"); await sleep(1500); s=await slots(); pure(s.copy,"abc","123"); assert.equal(Object.keys(s).length,2); console.log("3 back to the first copy");
await ev(`location.href="/?demo"`); await sleep(6000); assert.ok(await ev(`return document.getElementById("app").contentDocument.body.innerText.includes("Senior Java Full Stack Developer")`)); console.log("4 demo works");
} else {
await go(); await set({pick:"abc.json",as:"abc@gmail.com",slow:0}); await go();
await click("Start a new jobs file"); await click("Start without resumes"); await inApp();
await click("Sign in to Gmail"); await sleep(2500);
let a=await file("abc.json"); pure(a,"abc","123"); assert.equal(ids(a).length>0,true); console.log("1 new file locked to first account");
// mismatch mid-session, with a slow check running
await set({as:"123@gmail.com",pick:"123.json"}); const before=JSON.stringify((await file("abc.json")).emails);
await ev(`window.calls.length=0; JR.otherAccount()`); await ask(); 
assert.deepEqual(await ev("return window.calls"),[["123@gmail.com","profile"]]); assert.deepEqual(await ev("return window.asked.at(-1)"),["select_account",""]);
await click("Stay with abc"); await sleep(1500); assert.equal(JSON.stringify((await file("abc.json")).emails),before); console.log("2 mismatch, stay: file untouched");
// choosing the right account after all
await ev(`window.n=window.asked.length; JR.otherAccount()`); await ask(); await set({as:"abc@gmail.com"}); await click("Sign in as abc@gmail.com instead"); await until(`window.asked.length===window.n+2&&!document.getElementById("ask").open`); await sleep(800); assert.equal(JSON.stringify((await file("abc.json")).emails),before); await set({as:"123@gmail.com"});
// Escape is the safe answer
await ev(`JR.otherAccount()`); await ask(); await ev(`document.getElementById("ask").close()`); await sleep(300); assert.equal((await file("abc.json")).settings.gmail_address,"abc@gmail.com");
// picking the open file for the new one
await set({pick:"abc.json"}); await ev(`JR.otherAccount()`); await ask(); await click("Start a new jobs file for 123"); await until(`document.getElementById("strip-text").textContent.includes("kept as it is")`); assert.equal(JSON.stringify((await file("abc.json")).emails),before); console.log("3 can't overwrite the open file");
// opening abc's file for 123
await ev(`JR.otherAccount()`); await ask(); await click("already has"); await until(`document.getElementById("strip-text").textContent.includes("belongs to abc")`); console.log("4 can't open abc's file for 123");
// real switch, while a slow check of abc is in flight
await set({pick:"123.json",slow:700}); await ev(`delete 0; const f=document.getElementById("app").contentWindow; const r=await f.fetch(new URL("app/process",location.href),{method:"POST",headers:{"X-Requested-With":"fetch"}}); return r.status`);
await ev(`JR.otherAccount()`); await ask(); await click("Start a new jobs file for 123"); await sleep(1500); await inApp();
assert.equal((await file("123.json")).settings.gmail_address,"123@gmail.com"); await set({slow:0}); await click("Sign in to Gmail"); await sleep(2500);
assert.deepEqual(await ev("return window.asked.at(-1)"),["","123@gmail.com"]); pure(await file("123.json"),"123","abc"); pure(await file("abc.json"),"abc","123"); console.log("5 switched; both files pure");
// back through the known list in the question
await set({as:"abc@gmail.com"}); await ev(`JR.otherAccount()`); await ask(); await click("Open abc@gmail.com's jobs file"); await sleep(1500); await inApp(); await click("Sign in to Gmail"); await sleep(2000); pure(await file("abc.json"),"abc","123"); pure(await file("123.json"),"123","abc"); console.log("6 back to abc");
// wrong account at a plain reconnect
// disk file replaced by the other account's
await ev(`const d=await navigator.storage.getDirectory();const t=await(await(await d.getFileHandle("123.json")).getFile()).text();const w=await(await d.getFileHandle("abc.json")).createWritable();await w.write(t);await w.close()`);
const f=new URLSearchParams({title:"t",body:"b"}).toString();
await ev(`const w=document.getElementById("app").contentWindow;await w.fetch(new URL("app/notes/add",location.href),{method:"POST",headers:{"X-Requested-With":"fetch","Content-Type":"application/x-www-form-urlencoded"},body:${JSON.stringify(f)}})`);
await until(`document.getElementById("strip-text").textContent.includes("now holds 123@gmail.com")`); await sleep(1500); pure(await file("abc.json"),"123","abc"); console.log("7 never writes over another account's file");
// start screen list
await ev(`JR.switchDb()`); await ask(); await click("Leave without"); await sleep(1200); await until(`document.getElementById("file-list")`); 
// ownerless file with jobs
await ev(`const d=await navigator.storage.getDirectory();const j=JSON.parse(await(await(await d.getFileHandle("123.json")).getFile()).text());j.settings.gmail_address="";j.settings.test_mode=false;const w=await(await d.getFileHandle("old.json",{create:true})).createWritable();await w.write(JSON.stringify(j));await w.close()`);
await set({pick:"old.json",as:"new@gmail.com"}); await click("Open my jobs file"); await sleep(500); await go(); await sleep(800);
await inApp(); await sleep(1800); assert.equal((await file("old.json")).settings.test_mode,true); console.log("8 picked file stays in test mode even after a reload");
await click("Sign in to Gmail"); await ask();  await click("not sure"); await sleep(500); assert.equal((await file("old.json")).settings.gmail_address,"");
await click("Sign in to Gmail"); await ask(); await click("Yes, they are"); await sleep(2500); assert.equal((await file("old.json")).settings.gmail_address,"new@gmail.com"); console.log("9 ownerless file asks first");
await ev(`document.getElementById("app").src="app/?view=settings"`); await sleep(1500);
// new empty file, for an account that already has one
await set({pick:"extra.json",as:"new@gmail.com"}); await ev(`JR.switchDb()`); await sleep(1200); await click("Start a new jobs file"); await click("Start without"); await inApp(); await click("Sign in to Gmail"); await ask();  await click("Open new@"); await sleep(1500); await inApp(); console.log("10 empty file points to the one that exists");
}
assert.deepEqual(errors, []);
console.log("Accounts never mix" + (NOFILES ? " (jobs kept inside the browser)." : " (jobs files on the computer)."));
await done(0);
