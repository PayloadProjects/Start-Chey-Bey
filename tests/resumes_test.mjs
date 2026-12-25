import assert from "node:assert/strict";
import { start } from "./chrome.mjs";

const { ev, go, send, done, errors } = await start({ port: 8241 });
await go("/");
await ev('document.body.textContent = "Java Developer AWS Kafka <script> example";');
const { result } = await send("Page.printToPDF", {});
const report = await ev(`
  const { Folder } = await import("./js/folder.js");
  const data = Uint8Array.from(atob("${result.data}"), c => c.charCodeAt(0));
  let current = new File([data], "Test.PDF", {lastModified: 123});
  const source = { async *values() {
    yield {name: current.name, kind: "file", getFile: () => current};
    yield {name: "broken.pdf", kind: "file", getFile: () => new File(["broken"], "broken.pdf")};
  }};
  const folder = new Folder(source), known = {};
  const [r] = await folder.scan(known);
  if (!r) return {ignored: folder.ignored};
  const preview = await r.page("<unsafe>");
  const bytes = await r.bytes();
  current = new File([new Uint8Array(data.length)], current.name, {lastModified: 123});
  const changed = await r.bytes().then(() => false, e => e.message);
  return {text: r.text, preview, original: bytes.length === data.length && bytes.every((b,i) => b === data[i]),
    changed, ignored: folder.ignored, rescanned: (await folder.scan(known, true)).length};
`);
assert.match(report.text || "", /Java Developer AWS Kafka/, JSON.stringify(report.ignored));
assert.doesNotMatch(report.preview, /<script>|<unsafe>/);
assert.equal(report.original, true);
assert.match(report.changed, /resume changed/);
assert.equal(report.ignored.length, 1);
assert.equal(report.rescanned, 0);
assert.deepEqual(errors, []);
console.log("PDF parsing, preview escaping, original attachment, corrupt files and changed files pass.");
await done(0);
