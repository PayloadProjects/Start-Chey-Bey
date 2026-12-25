// Exercise the real review form, mock Gmail delivery and the password dialogs in Chrome.
import assert from "node:assert/strict";
import { start } from "./chrome.mjs";

const { go, until, ev, done, errors } = await start({ port: 8251 });
await go("/?demo");
const frame = 'document.getElementById("app").contentDocument';
await until(frame + '?.querySelector(".jc-reply")');
const response = await ev(`
  const form = ${frame}.querySelector(".jc-reply");
  const res = await document.getElementById("app").contentWindow.fetch(form.action, { method: "POST", body: new FormData(form), headers: {"X-Requested-With":"fetch"} });
  return [res.status, await res.text()];
`);
assert.equal(response[0], 200, response[1]);
await ev(`
  window.saved = null;
  URL.createObjectURL = blob => { window.copyBlob = blob; return "blob:test"; };
  HTMLAnchorElement.prototype.click = async function() {
    if (this.download) window.saved = [this.download, await window.copyBlob.text()];
  };
  JR.downloadProtected();
`);
const box = 'document.getElementById("copy-password")';
await until(box + ".open");
const password = "test long password 123";
const fill = confirm => ev(`
  const f = ${box}.querySelector("form");
  f.elements.password.value = "${password}";
  f.elements.confirmPassword.value = "${confirm}";
  f.elements.password.dispatchEvent(new Event("input"));
  f.requestSubmit(f.querySelector(".primary"));
`);
await fill("mismatch");
assert.equal(await ev("return " + box + ".open"), true);
await fill(password);
await until("window.saved");
assert.equal(await ev(`return saved[0].startsWith("job-replies-encrypted-") && !saved[1].includes("sam.example")`), true);
await ev(`
  const { unlockCopy, copyPassword } = await import("./js/copies.js");
  const { readDb } = await import("./js/pipeline.js");
  unlockCopy(saved[1], copyPassword).then(t => window.restored = readDb(t));
`);
await until(box + ".open");
await fill("");
await until("window.restored");
assert.equal(await ev("return restored.settings.gmail_address"), "sam.example@example.com");
assert.equal(await ev("return " + box + '.querySelector("input").value'), "");
assert.deepEqual(errors, []);
console.log("Demo approval, protected export and restore passed.");
await done(0);
