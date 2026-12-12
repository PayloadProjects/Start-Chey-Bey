// Runs between the app's pages and the network. Every request under app/ ("app/?view=sent", "app/item/…/approve") is
// answered by the Start-Chey-Bey tab itself, so the pages work as if there were a server. Nothing under app/ leaves the browser.
const ROOT = new URL("./", self.location).href, APP = ROOT + "app/";
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'self' blob:; form-action 'self'; base-uri 'none'";
const VIEW_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:";  // a resume: text only, no scripts

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (!url.href.startsWith(APP)) return;
  const path = url.pathname.slice(new URL(APP).pathname.length - 1);
  e.respondWith(path.startsWith("/static/") ? fetch(ROOT + path.slice(1)) : answer(e.request, path, url.search));
});

async function answer(request, path, search) {
  const fetched = (request.headers.get("X-Requested-With") || "") === "fetch", msg = { jr: "request", method: request.method, path, search, fetch: fetched };
  if (request.method === "POST") {
    const type = request.headers.get("Content-Type") || "";
    if (/form/i.test(type)) msg.form = Object.fromEntries([...await request.formData()].filter(([, v]) => typeof v === "string"));
    else { try { msg.json = JSON.parse(await request.text()); } catch { msg.json = {}; } }
  }
  const r = await ask(msg);
  if (!r) return closed(request);
  if (r.location) return Response.redirect(APP + r.location.slice(1), 303);
  return new Response(r.body, { status: r.status, headers: { ...r.headers, "Cache-Control": "no-store", "Content-Security-Policy": /\/view$/.test(path) ? VIEW_CSP : CSP } });
}

/** Asks the open Start-Chey-Bey tab. null when there is none (a tab that isn't in charge of the jobs file stays quiet). */
async function ask(msg) {
  const tabs = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(c => !c.url.startsWith(APP) && c.url.startsWith(ROOT));
  if (!tabs.length) return null;
  return new Promise(done => {
    const none = setTimeout(() => done(null), 8000);
    for (const tab of tabs) {
      const line = new MessageChannel();
      line.port1.onmessage = e => { clearTimeout(none); if (e.data !== "working") done(e.data); };  // "working": it has it; an email with a resume can take a while
      tab.postMessage(msg, [line.port2]);
    }
  });
}

function closed(request) {
  const text = "Open Start-Chey-Bey first: your jobs file is read by that tab.";
  if (request.mode !== "navigate") return new Response(JSON.stringify({ error: text }), { status: 503, headers: { "Content-Type": "application/json" } });
  return new Response(`<!doctype html><meta charset="utf-8"><title>Start-Chey-Bey</title><body style="font:15px/1.5 system-ui;margin:60px auto;max-width:420px;text-align:center">
<p>${text}</p><p><a href="${ROOT}" target="_top">Open Start-Chey-Bey</a></p>`, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
}
