// Nothing opens without the passcode: node tests/lock_test.mjs     (PASSCODE=… in front also checks the right one)
// Uses ports 8217 and 9417.
import assert from "node:assert/strict";
import { sleep, start } from "./chrome.mjs";

const { ev, until, go, done, errors } = await start({ port: 8217, before: "delete window.showOpenFilePicker", locked: true });
const type = code => ev(`document.getElementById("lock-code").value = ${JSON.stringify(code)}; document.querySelector("#lock button").click()`);
const closed = async page => {
  assert.equal(await ev(`return document.querySelector("main").offsetParent === null && !window.JR && !performance.getEntriesByType("resource").some(r => r.name.endsWith("main.js"))`), true, page);
  assert.equal(await ev(`return (await navigator.serviceWorker.getRegistrations()).length`), 0, page);
};
for (const page of ["/", "/?demo", "/extension.html"]) {
  await go(page); await until(`document.getElementById("lock")`); await sleep(500); await closed(page);
  await type("wrong"); await until(`document.querySelector("#lock .err").textContent`); await sleep(500); await closed(page);
}
await go("/app/?view=settings"); assert.match(await ev("return document.body.innerText"), /Open Start-Chey-Bey first/);
console.log("1 every page stays closed, also after a wrong passcode");

if (process.env.PASSCODE) {
  await go("/extension.html"); await until(`document.getElementById("lock")`); await type(process.env.PASSCODE);
  await until(`!document.getElementById("lock") && document.querySelector("main").offsetParent`);
  await go("/"); await until(`document.getElementById("start-body").innerText.includes("Your jobs")`);
  assert.equal(await ev(`return !!document.getElementById("lock")`), false);
  console.log("2 the right passcode opens it, and it isn't asked again");
} else console.log("2 skipped: the right passcode (set PASSCODE)");
assert.deepEqual(errors, []);
await done(0);
