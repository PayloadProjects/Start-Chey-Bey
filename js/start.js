// Opens the app with files that belong together. GitHub Pages lets a browser keep each file for 10 minutes, so after an update some
// files could be new and others old, also after quitting the browser. Each one is checked first; one that didn't change isn't downloaded again.
import "./lock.js";  // the passcode first: nothing below runs until it was typed
const FILES = ["js/main.js", "js/backup.js", "js/copies.js", "js/demo.js", "js/docx.js", "js/extract.js", "js/folder.js", "js/gmail.js", "js/lock.js", "js/matching.js", "js/pipeline.js", "js/pdf.js", "js/py.js", "js/reply.js",
  "js/routes.js", "js/store.js", "js/techstack.js", "js/theme.js", "js/vendors.js", "js/view.js", "js/gen/data.js", "js/gen/templates.js", "static/app.css"];
// Bound concurrent requests on small static servers. A failed refresh can still use cached modules.
const pending = [...FILES], timeout = AbortSignal.timeout(5000);
async function refresh() {
  while (pending.length && !timeout.aborted) {
    const path = pending.shift();
    try {
      const response = await fetch(path, { cache: "no-cache", signal: timeout });
      await response.arrayBuffer();
    } catch { /* Offline or slow. Try the cached app below. */ }
  }
}
await Promise.all(Array.from({ length: 4 }, refresh));
try {
  await import("./main.js");
} catch (error) {
  console.error(error);
  const retry = document.createElement("button");
  retry.type = "button";
  retry.textContent = "Reload";
  retry.onclick = () => location.reload();
  document.getElementById("start-body").replaceChildren(retry);
  const message = document.getElementById("start-error");
  message.textContent = "Could not load the app. Check your connection and reload this page.";
  message.hidden = false;
}
