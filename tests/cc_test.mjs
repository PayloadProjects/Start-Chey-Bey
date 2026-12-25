// Only demo Gmail receives these approvals.
import assert from "node:assert/strict";
import { start } from "./chrome.mjs";

const { ev, until, go, done, errors } = await start({ port: 8281 });
const doc = 'document.getElementById("app").contentDocument';
const view = async name => ev(`
  const f = document.getElementById("app");
  const loaded = new Promise(resolve => f.addEventListener("load", resolve, {once:true}));
  f.src = "app/?view=${name}";
  await loaded;
`);
const cc = doc + '.querySelector(".jc-reply [name=cc]")';
await go("/?demo");
await until(cc);
assert.equal(await ev(`return ${cc}.disabled`), true);
await view("settings");
await ev(`
  const p = ${doc}.getElementById("preferences").elements;
  p.chat_contacts.value = "Ravi = ravi@chat.example";
  p.default_cc.value = "email@example.com,lead@example.com";
  p.test_mode.checked = false;
  p.send_enabled.checked = true;
  p.default_cc.form.requestSubmit();
`);
await until(doc + '?.querySelector("[name=default_cc]")?.defaultValue === "email@example.com, lead@example.com"');
await view("review");
assert.equal(await ev(`return ${cc}.value`), "email@example.com,lead@example.com");
const submit = async value => ev(`
  const w = document.getElementById("app").contentWindow;
  const field = ${cc};
  field.value = ${JSON.stringify(value)};
  field.dispatchEvent(new Event("input"));
  const response = await w.fetch(field.form.action, {method:"POST", body:new FormData(field.form), headers:{"X-Requested-With":"fetch"}});
  return [response.status, (await import("./js/demo.js")).gmail.sent.at(-1)?.cc];
`);
assert.deepEqual(await submit("override@example.com"), [200, "override@example.com"]);
for (const [by, sender, expected, override] of [
  ["Ravi", "", "ravi@chat.example", "ravi@example.com"],
  ["Sam <sam@chat.example>", "", "sam@chat.example", ""],
  ["Max", "max@example.com", "max@example.com", null],
]) {
  await ev(`
    const w = document.getElementById("app").contentWindow;
    const body = new FormData();
    body.set("text", "Java Developer role in Dallas. Backup extra@vendor.com. Contact recruiter@vendor.com for job ${by.length}-${sender.length} ${sender}");
    body.set("sender_email", ${JSON.stringify(sender)});
    body.set("shared_by", ${JSON.stringify(by)});
    const res = await w.fetch("chat/add", {method:"POST", body, headers:{"X-Requested-With":"fetch"}});
    if (!res.ok) throw Error(await res.text());
  `);
  await view("chat");
  await until(cc);
  assert.equal(await ev(`return ${cc}.value`), expected);
  if (override !== null) {
    assert.deepEqual(await submit(override), [200, override]);
  } else {
    await ev("const b = " + cc + ".form.querySelector('.add-cc'); b.click(); b.click()");
    assert.equal(await ev("return " + cc + ".value"), "max@example.com,extra@vendor.com");
    // Use the real Apply button, including its six-second undo window.
    await ev(`${cc}.closest(".jc").querySelector(".jc-act .primary").click()`);
    await until(doc + '?.querySelector("#undo.on")');
    await until('(await import("./js/demo.js")).gmail.sent.length === 4');
    const delivered = await ev('const m = (await import("./js/demo.js")).gmail.sent.at(-1); return [m.to, m.cc, m.send]');
    assert.deepEqual(delivered, ["recruiter@vendor.com", "max@example.com, extra@vendor.com", true]);
  }
}
await view("sent");
assert.ok(await ev(`return ${doc}.body.textContent.includes("Cc override@example.com")`));
assert.deepEqual(errors, []);
console.log("Email and Chat Cc defaults, overrides, clearing and history passed.");
await done(0);
