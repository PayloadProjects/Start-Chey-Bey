// Opens the app with files that belong together. GitHub Pages lets a browser keep each file for 10 minutes, so after an update some
// files could be new and others old, also after quitting the browser. Each one is checked first; one that didn't change isn't downloaded again.
import "./lock.js";  // the passcode first: nothing below runs until it was typed
const FILES = ["js/main.js", "js/backup.js", "js/demo.js", "js/docx.js", "js/extract.js", "js/folder.js", "js/gmail.js", "js/lock.js", "js/matching.js", "js/pipeline.js", "js/py.js", "js/reply.js",
  "js/routes.js", "js/store.js", "js/techstack.js", "js/theme.js", "js/vendors.js", "js/view.js", "js/gen/data.js", "js/gen/templates.js", "static/app.css"];
await Promise.allSettled(FILES.map(async f => (await fetch(f, { cache: "no-cache", signal: AbortSignal.timeout(5000) })).arrayBuffer()));  // offline or slow: what the browser has will do
await import("./main.js");
