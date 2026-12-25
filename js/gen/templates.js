// Made by tools/build.py from templates/. Don't edit this file; change the template and build again.
export const T = {};
T["queue.html"] = (c, R) => { let o = "";
let v_cur, v_datefilter, v_sub_w, v_titles;
o += ("<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>");
o += R.out(R.get(({["review"]: "From email", ["chat"]: "From chat", ["sent"]: "Sent", ["submissions"]: "Submissions", ["notes"]: "Notes", ["resumes"]: "Resumes", ["templates"]: "Templates", ["skipped"]: "Not applying", ["vendors"]: "Vendors", ["settings"]: "Settings"}), c.view));
o += (" \u00b7 Start-Chey-Bey</title>\n<link rel=\"stylesheet\" href=\"\u0001/static/app.css?v=");
o += R.out((R.truth((c.css_version !== undefined)) ? c.css_version() : 1));
o += ("\">\n<script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">\nwindow.ON = {};\n{\n  const kinds = [\"change\", \"click\", \"dblclick\", \"input\", \"keydown\", \"mousedown\", \"pointerenter\", \"submit\"], any = kinds.map(k => `[data-on-${k}]`).join();\n  const bind = el => { for (const k of kinds) { const id = el.getAttribute(\"data-on-\" + k); if (id && Object.hasOwn(ON, id)) { el[\"on\" + k] = ON[id]; el.removeAttribute(\"data-on-\" + k); } } };\n  const look = el => { if (el.nodeType === 1) { if (el.matches(any)) bind(el); el.querySelectorAll(any).forEach(bind); } };\n  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(look))).observe(document, {childList: true, subtree: true});\n}\nON[\"04958c9572\"] = function (event) { toggleTheme() };\nON[\"095ab98961\"] = function (event) { localStorage.setItem('chatShortcut', 'closed'); document.getElementById('shortcut').hidden = true };\nON[\"1077d44ab9\"] = function (event) { selectAll(this.checked) };\nON[\"118fc6cad9\"] = function (event) { selectAll(false) };\nON[\"1ab90f352b\"] = function (event) { skipJob(this.closest('.jc')) };\nON[\"1b12977566\"] = function (event) { event.preventDefault(); changeSkills(this.dataset.submitArg, this.elements.add.value, '', this) };\nON[\"1f19104e84\"] = function (event) { loadPrompt(this.dataset.pointerenterArg) };\nON[\"2878e0f8ba\"] = function (event) { replyOnLinkedIn(this) };\nON[\"2fe721abcc\"] = function (event) { toggleAddSkill(this) };\nON[\"325651e187\"] = function (event) { skipMany(selectedCards()) };\nON[\"33918a1c32\"] = function (event) { toggleSkills(this) };\nON[\"35200d41a1\"] = function (event) { setSharer(this.dataset.changeArg, this) };\nON[\"35d9c208a8\"] = function (event) { if (!event.target.closest('button, input, a, label')) toggleJob(this.parentNode) };\nON[\"36f5de5bf8\"] = function (event) { addCc(this) };\nON[\"3ee1f10496\"] = function (event) { subSelCount() };\nON[\"41d7c554dd\"] = function (event) { event.stopPropagation(); editDetail(this, 'location') };\nON[\"4507e11631\"] = function (event) { sizeResume(null) };\nON[\"4546eba70c\"] = function (event) { document.querySelectorAll('.skipsel').forEach(b => b.checked = this.checked); skipSel() };\nON[\"4c8277a262\"] = function (event) { if (event.target === this) closePal() };\nON[\"50e8990625\"] = function (event) { saveDetails(event, this.dataset.submitArg) };\nON[\"538f5ac0d8\"] = function (event) { closeDetails(this.closest('.jc'), true) };\nON[\"55555e27b2\"] = function (event) { openChat() };\nON[\"57bcc4b103\"] = function (event) { emailInstead(this.closest('.jc')) };\nON[\"5dbfb30c79\"] = function (event) { event.preventDefault(); setRecipient(this) };\nON[\"5f591f1eac\"] = function (event) { changeSkills(this.dataset.clickArg, '', this.parentNode.firstChild.nodeValue, this) };\nON[\"62005edb4c\"] = function (event) { delJobs([this.closest('tr')]) };\nON[\"63a56e0edf\"] = function (event) { event.preventDefault(); toast('Drag this button to your bookmarks bar, then use it in Google Chat.') };\nON[\"6658762121\"] = function (event) { return confirm('Remove this submission? The job stays on the Sent tab.') };\nON[\"68816bb105\"] = function (event) { dragResume(event) };\nON[\"69771cb49f\"] = function (event) { this.querySelector('button').textContent='Checking\u2026' };\nON[\"77524c6702\"] = function (event) { useTemplate(this.dataset.changeArg, this) };\nON[\"7777a092a8\"] = function (event) { delJobs([...document.querySelectorAll('.skipsel:checked')].map(b => b.closest('tr'))) };\nON[\"784cc8fff4\"] = function (event) { applyMany(selectedCards()) };\nON[\"79d0cb1869\"] = function (event) { setDate('custom') };\nON[\"7c27f967f4\"] = function (event) { showMore() };\nON[\"7cac5a0918\"] = function (event) { updateBulk() };\nON[\"87de6f070d\"] = function (event) { toggleSidebar() };\nON[\"89a29907ba\"] = function (event) { repliedOnLinkedIn(this.closest('.jc'), this) };\nON[\"8e77989550\"] = function (event) { return confirm('Delete this template?') };\nON[\"8fa63494cf\"] = function (event) { window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}) };\nON[\"93fb322352\"] = function (event) { setSort(this.value) };\nON[\"a4f533537a\"] = function (event) { markRead(selectedCards(), true) };\nON[\"a936042a42\"] = function (event) { return confirm('Delete this note?') };\nON[\"a945402d25\"] = function (event) { filterRows(this.value); subSelCount() };\nON[\"b33459c35f\"] = function (event) { addSubColumn(this.name.value); return false };\nON[\"b44ce07fd4\"] = function (event) { this.querySelector('button.primary').textContent = 'Adding\u2026' };\nON[\"b4ccb487b9\"] = function (event) { showTo(this) };\nON[\"b8c621bf2f\"] = function (event) { subSelectAll(this.checked) };\nON[\"bfd045722a\"] = function (event) { undoPending() };\nON[\"c0db24e58f\"] = function (event) { showCc(this) };\nON[\"c158269721\"] = function (event) { event.stopPropagation(); editDetail(this, 'pay_rate') };\nON[\"c867f8bc8c\"] = function (event) { openPal() };\nON[\"cbe8fe07c0\"] = function (event) { copySubs() };\nON[\"cd33a2382d\"] = function (event) { return confirm('Unmark this submission? It will be removed from the Submissions tab.') };\nON[\"cf35383e1f\"] = function (event) { resetSubLayout(); return false };\nON[\"d0c07be47e\"] = function (event) { if (event.key === 'Escape') { event.stopPropagation(); toggleAddSkill(this.parentNode.querySelector('.addb')); } };\nON[\"d1d632e711\"] = function (event) { toggleRead(this.closest('.jc')) };\nON[\"d4b6fcdb1a\"] = function (event) { groupSkills(this) };\nON[\"d5797d2951\"] = function (event) { filterRows(this.value) };\nON[\"d590bc52e1\"] = function (event) { setDate(this.value) };\nON[\"d5c65db41a\"] = function (event) { if (!event.target.closest('button, input, a, form')) toggleJob(this.parentNode) };\nON[\"da74f0a45f\"] = function (event) { closeChat() };\nON[\"dda1b59c66\"] = function (event) { setDate('all'); return false };\nON[\"e5623b26ce\"] = function (event) { if (event.target === this) closeChat() };\nON[\"e7536f40fd\"] = function (event) { markRead(selectedCards(), false) };\nON[\"e9bbb2c76e\"] = function (event) { subSelectAll(false); return false };\nON[\"ec65daff6d\"] = function (event) { copyText(document.querySelector('.chat-tip .bm').getAttribute('href'), this, 'Copied') };\nON[\"edb240a5bb\"] = function (event) { applyMany([this.closest('.jc')]) };\nON[\"edd972aef5\"] = function (event) { skipSel() };\nON[\"f421cde3b9\"] = function (event) { closeResume() };\nON[\"f485601edf\"] = function (event) { this.form.submit() };\nON[\"f4d08b789d\"] = function (event) { document.querySelectorAll('.skipsel, #skipall').forEach(b => b.checked = false); skipSel() };\nON[\"fb79a100b6\"] = function (event) { copyPrompt(this.dataset.clickArg, this) };\n</script>\n<script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">if (localStorage.getItem(\"sideCollapsed\") === \"1\") document.documentElement.classList.add(\"side-collapsed\");</script>\n<script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">if (localStorage.getItem(\"theme\")) document.documentElement.dataset.theme = localStorage.getItem(\"theme\");  // Light/Dark button, before first paint</script>\n</head>\n<body>\n");
v_titles = ({["review"]: ["From email", "Job emails from recruiters waiting for your reply"], ["chat"]: ["From chat", (R.truth(R.and(c.by, () => ((c.by !== c.nobody)))) ? R.cat("Jobs shared by ", c.by) : "Jobs your colleagues shared in Google Chat")], ["sent"]: [(R.truth(R.get(c.settings, "send_enabled")) ? "Sent" : "Sent / drafted"), (R.truth(R.get(c.settings, "send_enabled")) ? "Every job you replied to" : "Every job you replied to or saved a draft for")], ["submissions"]: ["Submissions", "Jobs a vendor submitted you for"], ["notes"]: ["Notes", "Call notes and anything else to remember"], ["resumes"]: ["Resumes", "Read from the folder you picked; each job gets the best match"], ["templates"]: ["Reply templates", "Wording for your replies"], ["skipped"]: ["Not applying", "Jobs you passed on"], ["settings"]: ["Settings", "Your details, test mode, Gmail and your backup"], ["vendors"]: ["Vendors", "Vendor companies, their recruiters, and the jobs and places you applied for with them"]});
o += ("\n<div class=\"app\">\n  <aside class=\"sidebar\">\n    <div class=\"brand\"><span class=\"logo\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m22 2-7 20-4-9-9-4Z\"/><path d=\"M22 2 11 13\"/></svg></span><span class=\"nl\">Start-Chey-Bey</span></div>\n    <nav class=\"nav\">\n      <a href=\"\u0001/\" class=\"");
o += R.out((R.truth(((c.view === "review"))) ? "on" : undefined));
o += ("\" data-tip=\"From email\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 12h-6l-2 3h-4l-2-3H2\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/></svg> <span class=\"nl\">From email</span> <span class=\"ucount\" title=\"Unread\" ");
o += R.out((R.truth(!R.truth(R.get(c.unread, "review"))) ? "hidden" : undefined));
o += (">");
o += R.out(R.get(c.unread, "review"));
o += ("</span><span class=\"count\">");
o += R.out(R.get(c.counts, "review"));
o += ("</span></a>\n      <a href=\"\u0001/?view=chat\" class=\"");
o += R.out((R.truth(((c.view === "chat"))) ? "on" : undefined));
o += ("\" data-tip=\"From chat\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/></svg> <span class=\"nl\">From chat</span> <span class=\"ucount\" title=\"Unread\" ");
o += R.out((R.truth(!R.truth(R.get(c.unread, "chat"))) ? "hidden" : undefined));
o += (">");
o += R.out(R.get(c.unread, "chat"));
o += ("</span><span class=\"count\">");
o += R.out(R.get(c.counts, "chat"));
o += ("</span></a>\n      <a href=\"\u0001/?view=sent\" class=\"");
o += R.out((R.truth(((c.view === "sent"))) ? "on" : undefined));
o += ("\" data-tip=\"");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "Sent" : "Sent / drafted"));
o += ("\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m22 2-7 20-4-9-9-4Z\"/><path d=\"M22 2 11 13\"/></svg> <span class=\"nl\">");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "Sent" : "Sent / drafted"));
o += ("</span> <span class=\"count\">");
o += R.out(R.get(c.counts, "sent"));
o += ("</span></a>\n      <a href=\"\u0001/?view=submissions\" class=\"");
o += R.out((R.truth(((c.view === "submissions"))) ? "on" : undefined));
o += ("\" data-tip=\"Submissions\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 11.08V12a10 10 0 1 1-5.93-9.14\"/><path d=\"m9 11 3 3L22 4\"/></svg> <span class=\"nl\">Submissions</span> <span class=\"count\">");
o += R.out(R.get(c.counts, "submissions"));
o += ("</span></a>\n      <a href=\"\u0001/?view=vendors\" class=\"");
o += R.out((R.truth(((c.view === "vendors"))) ? "on" : undefined));
o += ("\" data-tip=\"Vendors\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 21h18\"/><path d=\"M5 21V7l7-4 7 4v14\"/><path d=\"M9 10h1M14 10h1M9 14h1M14 14h1M10 21v-3h4v3\"/></svg> <span class=\"nl\">Vendors</span></a>\n      <a href=\"\u0001/?view=notes\" class=\"");
o += R.out((R.truth(((c.view === "notes"))) ? "on" : undefined));
o += ("\" data-tip=\"Notes\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6M16 13H8M16 17H8M10 9H8\"/></svg> <span class=\"nl\">Notes</span> <span class=\"count\">");
o += R.out(R.f.length(c.notes));
o += ("</span></a>\n      <div class=\"navlabel\"><span class=\"nl\">Setup</span></div>\n      <a href=\"\u0001/?view=resumes\" class=\"");
o += R.out((R.truth(((c.view === "resumes"))) ? "on" : undefined));
o += ("\" data-tip=\"Resumes\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"2\" width=\"16\" height=\"20\" rx=\"2\"/><path d=\"M9 7h6M9 11h6M9 15h4\"/></svg> <span class=\"nl\">Resumes</span> <span class=\"count\">");
o += R.out(R.f.length(c.resumes));
o += ("</span></a>\n      <a href=\"\u0001/?view=templates\" class=\"");
o += R.out((R.truth(((c.view === "templates"))) ? "on" : undefined));
o += ("\" data-tip=\"Templates\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"m3 7 9 6 9-6\"/></svg> <span class=\"nl\">Templates</span> <span class=\"count\">");
o += R.out(R.f.length(c.templates));
o += ("</span></a>\n      <a href=\"\u0001/?view=skipped\" class=\"");
o += R.out((R.truth(((c.view === "skipped"))) ? "on" : undefined));
o += ("\" data-tip=\"Not applying\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m15 9-6 6M9 9l6 6\"/></svg> <span class=\"nl\">Not applying</span> <span class=\"count\">");
o += R.out(R.get(c.counts, "skipped"));
o += ("</span></a>\n      <a href=\"\u0001/?view=settings\" class=\"");
o += R.out((R.truth(((c.view === "settings"))) ? "on" : undefined));
o += ("\" data-tip=\"Settings\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4\"/><circle cx=\"16\" cy=\"6\" r=\"2\"/><circle cx=\"8\" cy=\"12\" r=\"2\"/><circle cx=\"14\" cy=\"18\" r=\"2\"/></svg> <span class=\"nl\">Settings</span></a>\n    </nav>\n    ");
o += ("\n    <script id=\"nav-stamps\" type=\"application/json\">");
o += R.out(R.f.tojson(c.nav_stamps));
o += ("</script>\n    <div class=\"sidebar-foot\">\n      ");
if (R.truth(R.get(c.settings, "test_recipient"))) {
o += ("\n      <div class=\"mode\" data-tip=\"Test mode: ");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "replies go" : "drafts are addressed"));
o += (" only to ");
o += R.out(R.get(c.settings, "test_recipient"));
o += ("\"><span class=\"dot\" style=\"background:#f79009\"></span><div class=\"nl\"><b>Test mode</b>");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "Replies go" : "Drafts are addressed"));
o += (" only to <span class=\"addr\" title=\"");
o += R.out(R.get(c.settings, "test_recipient"));
o += ("\">");
o += R.out(R.get(c.settings, "test_recipient"));
o += ("</span></div></div>\n      ");
} else {
o += ("\n      <div class=\"mode\" data-tip=\"Live: ");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "replies go" : "drafts are addressed"));
o += (" to recruiters\"><span class=\"dot\" style=\"background:#12b76a\"></span><div class=\"nl\"><b>Live</b>");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "Replies go" : "Drafts are addressed"));
o += (" to recruiters</div></div>\n      ");
}
o += ("\n      <div class=\"mode\" data-tip=\"");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "Sending on: Approve sends the email" : "Sending off: Approve saves a Gmail draft"));
o += ("\"><span class=\"dot\" style=\"background:");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "#12b76a" : "#98a2b3"));
o += ("\"></span><div class=\"nl\"><b>");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "Sending on" : "Sending off"));
o += ("</b>");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "Approve sends the email" : "Approve saves a Gmail draft"));
o += ("</div></div>\n      <button type=\"button\" class=\"theme-toggle\" data-on-click=\"04958c9572\" aria-pressed=\"false\" data-tip=\"Dark mode\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z\"/></svg><span class=\"nl\">Dark mode</span></button>\n      <button type=\"button\" class=\"side-toggle\" data-on-click=\"87de6f070d\" aria-label=\"Collapse sidebar\" data-tip=\"Expand sidebar (\u2318\\)\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m16 15-3-3 3-3\"/></svg><span class=\"nl\">Collapse</span><kbd class=\"nl\">\u2318\\</kbd></button>\n    </div>\n  </aside>\n  <div class=\"content\">\n    <header class=\"topbar\">\n      <div class=\"titles\"><h1>");
o += R.out(R.get(R.get(v_titles, c.view), 0));
o += ("</h1><div class=\"sub\">");
o += R.out(R.get(R.get(v_titles, c.view), 1));
o += ("</div></div>\n      <button type=\"button\" class=\"chatbtn\" data-on-click=\"55555e27b2\" title=\"Paste a job description someone shared in Google Chat\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/><path d=\"M12 8v6M9 11h6\"/></svg>Add from chat</button>\n      <button type=\"button\" class=\"kopen\" data-on-click=\"c867f8bc8c\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m21 21-4.3-4.3\"/></svg>Find a job, recruiter or phone<kbd>\u2318K</kbd></button>\n      <span class=\"live\" id=\"live\" hidden><span class=\"dot\"></span><span></span></span>\n      <form method=\"post\" action=\"\u0001/process\" data-on-submit=\"69771cb49f\"><button><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 12a9 9 0 1 1-3-6.7L21 8\"/><path d=\"M21 3v5h-5\"/></svg> Check Gmail</button></form>\n    </header>\n<main class=\"");
o += R.out((R.truth((R.has(["submissions", "sent", "review", "chat", "vendors"], c.view))) ? "wide" : undefined));
o += ("\">\n  ");
o += ("\n  ");
v_datefilter = () => { let o = "";
o += ("<span class=\"dfilter\">\n    <select id=\"dsel\" aria-label=\"Show jobs from\" title=\"Show only jobs from these days\" data-on-change=\"d590bc52e1\">\n      <option value=\"all\">Any date</option><option value=\"today\">Today</option><option value=\"yesterday\">Yesterday</option>\n      <option value=\"7\">Last 7 days</option><option value=\"30\">Last 30 days</option><option value=\"custom\">Pick dates\u2026</option>\n    </select>\n    <span id=\"drange\" hidden><input type=\"date\" id=\"dfrom\" aria-label=\"From\" data-on-change=\"79d0cb1869\"> to <input type=\"date\" id=\"dto\" aria-label=\"To\" data-on-change=\"79d0cb1869\"></span>\n    <span id=\"dnone\" class=\"muted\" hidden>Nothing from these days. <a href=\"#\" data-on-click=\"dda1b59c66\">Show every date</a></span>\n  </span>");
return R.f.safe(o); };
o += ("\n  ");
if (R.truth(((c.view === "vendors")))) {
o += T["_vendors.html"](c, R);
}
o += ("\n  ");
if (R.truth((R.has(["review", "chat"], c.view)))) {
o += ("\n  ");
o += ("\n  <div class=\"card\" id=\"shortcut\" hidden>\n    <b>Add jobs from Google Chat with one shortcut</b>\n    <p class=\"muted\">Select a job in Chat, press the keys, and it opens here with a reply ready to check. Setting it up takes about 2 minutes, once.</p>\n    <div class=\"row\">\n      <a class=\"btn\" href=\"../extension.html\" target=\"_blank\">Show me the steps</a>\n      <button type=\"button\" class=\"ghost\" data-on-click=\"095ab98961\">Not now</button>\n      <span class=\"muted\">You can always find the steps in Settings.</span>\n    </div>\n  </div>\n  <script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">document.getElementById(\"shortcut\").hidden = !!localStorage.getItem(\"chatShortcut\") || !/Chrome\\//.test(navigator.userAgent) || /Mobi|Android/.test(navigator.userAgent);</script>\n  ");
if (R.truth(R.and(((c.view === "chat")), () => c.people))) {
o += ("\n  <div class=\"people\">\n    <a href=\"\u0001/?view=chat\" class=\"person ");
o += R.out((R.truth(!R.truth(c.by)) ? "on" : undefined));
o += ("\"><span class=\"pav all\">All</span><span><b>Everyone</b><small>");
o += R.out(R.get(c.counts, "chat"));
o += (" waiting</small></span></a>\n    ");
{
const l1 = R.list(c.people);
for (let i1 = 0; i1 < l1.length; i1++) {
const v_p = l1[i1], v_loop = R.loop(i1, l1.length);
o += ("\n    <a href=\"\u0001/?view=chat&by=");
o += R.out(R.f.urlencode(R.get(v_p, "name")));
o += ("\" class=\"person ");
o += R.out((R.truth(((c.by === R.get(v_p, "name")))) ? "on" : undefined));
o += (" ");
o += R.out((R.truth(!R.truth(R.get(v_p, "pending"))) ? "idle" : undefined));
o += ("\" title=\"");
o += R.out(R.get(v_p, "name"));
o += (": ");
o += R.out(R.get(v_p, "pending"));
o += (" waiting, ");
o += R.out(R.get(v_p, "applied"));
o += (" applied, ");
o += R.out(R.get(v_p, "skipped"));
o += (" not applying\">\n      <span class=\"pav ");
o += R.out((R.truth(((R.get(v_p, "name") === c.nobody))) ? "none" : undefined));
o += ("\" style=\"--h: ");
o += R.out(R.f.hue(R.get(v_p, "name")));
o += ("\">");
o += R.out((R.truth(((R.get(v_p, "name") === c.nobody))) ? "?" : R.f.upper(R.slice(R.f.join(R.f.map(R.method(R.get(v_p, "name"), "split"), "first")), undefined, 2))));
o += ("</span>\n      <span><b>");
o += R.out(R.get(v_p, "name"));
o += ("</b><small>");
o += R.out(R.get(v_p, "pending"));
o += (" waiting");
o += R.out((R.truth(R.get(v_p, "applied")) ? R.cat(" \u00b7 ", R.get(v_p, "applied"), " applied") : undefined));
o += ("</small></span>\n    </a>");
}
}
o += ("\n  </div>\n  ");
if (R.truth(c.by)) {
o += ("\n  <form method=\"post\" action=\"\u0001/people/rename\" class=\"rename\">\n    <input type=\"hidden\" name=\"old\" value=\"");
o += R.out(c.by);
o += ("\">\n    ");
if (R.truth(((c.by === c.nobody)))) {
o += ("Give all of these jobs a sender:");
} else {
o += ("Same person under two names? Rename <b>");
o += R.out(c.by);
o += ("</b> to");
}
o += ("\n    <input name=\"new\" list=\"sharers\" required placeholder=\"");
o += R.out((R.truth(((c.by === c.nobody))) ? "Name" : "e.g. Ravi Kumar"));
o += ("\">\n    <button class=\"small-btn\">");
o += R.out((R.truth(((c.by === c.nobody))) ? "Save" : "Rename / merge"));
o += ("</button>\n    <span class=\"muted\">");
if (R.truth(((c.by !== c.nobody)))) {
o += ("Picking a name that's already in the list merges the two.");
}
o += ("</span>\n  </form>\n  ");
}
o += ("\n  ");
}
o += ("\n  ");
if (R.truth(c.any)) {
o += ("\n  <div class=\"filters\">\n    <button type=\"button\" class=\"fchip on\" data-f=\"all\">All ");
o += R.out(R.get(c.chips, "all"));
o += ("</button>\n    <button type=\"button\" class=\"fchip\" data-f=\"unread\">Unread ");
o += R.out(R.get(c.chips, "unread"));
o += ("</button>\n    <button type=\"button\" class=\"fchip\" data-f=\"strong\">90%+ ");
o += R.out(R.get(c.chips, "strong"));
o += ("</button>\n    <button type=\"button\" class=\"fchip\" data-f=\"tailor\">Needs tailoring ");
o += R.out(R.get(c.chips, "tailor"));
o += ("</button>\n    ");
o += R.out(v_datefilter());
o += ("\n    <span class=\"spacer\"></span>\n    <label class=\"selall\" title=\"Ticks the jobs shown below\"><input type=\"checkbox\" id=\"selall\" data-on-change=\"1077d44ab9\"> Select all</label>\n    <label class=\"dfilter\">Sort <select id=\"ssel\" title=\"The order of the jobs below\" data-on-change=\"93fb322352\">\n      <option value=\"match\">Best match</option><option value=\"newest\">Newest first</option>\n    </select></label>\n  </div>\n  ");
}
o += ("\n\n  <div class=\"jobs\" data-any=\"");
o += R.out(c.any);
o += ("\" data-total=\"");
o += R.out(c.total);
o += ("\">\n  ");
{
const l2 = R.list(c.pending);
for (let i2 = 0; i2 < l2.length; i2++) {
const v_item = l2[i2], v_loop = R.loop(i2, l2.length);
let v_chips, v_co, v_fields, v_found, v_job, v_keep, v_pct, v_sk, v_tone, v_top;
o += ("\n  ");
v_job = R.get(v_item, "job");
o += ("\n  ");
v_co = R.or(R.or(R.get(v_job, "recruiter_company"), () => R.get(v_job, "recruiter_name")), () => "?");
o += ("\n  ");
v_pct = R.or(R.get(v_item, "coverage"), () => 0);
o += ("\n  ");
v_tone = (R.truth(!R.truth(R.get(v_item, "tech_stack"))) ? "t-none" : (R.truth(((v_pct >= 90))) ? "t-good" : (R.truth(((v_pct >= 60))) ? "t-ok" : "t-low")));
o += ("\n  <article class=\"jc ");
o += R.out(v_tone);
o += (" ");
o += R.out((R.truth(!R.truth(R.get(v_item, "read_at"))) ? "unread" : undefined));
o += ("\" id=\"job-");
o += R.out(R.get(v_item, "message_id"));
o += ("\" data-id=\"");
o += R.out(R.get(v_item, "message_id"));
o += ("\" data-pct=\"");
o += R.out(R.get(v_item, "coverage_sort"));
o += ("\" data-ts=\"");
o += R.out(R.f.epoch_ms(R.get(v_item, "received"), R.get(v_item, "updated")));
o += ("\"\n           data-strong=\"");
o += R.out((R.truth(R.and(((R.get(v_item, "coverage_sort") >= 90)), () => R.get(v_item, "reply_to"))) ? 1 : 0));
o += ("\" data-tailor=\"");
o += R.out((R.truth(R.get(v_item, "missing")) ? 1 : 0));
o += ("\"");
if (R.truth(R.get(v_item, "linkedin"))) {
o += (" data-linkedin=\"1\"");
}
o += ("\n           data-title=\"");
o += R.out(R.or(R.get(v_job, "job_title"), () => R.get(v_item, "subject")));
o += ("\">\n    <div class=\"jc-head\" data-on-click=\"35d9c208a8\">\n      <label class=\"jc-check\" title=\"Select\"><input type=\"checkbox\" class=\"sel\" data-on-change=\"7cac5a0918\"></label>\n      <div class=\"jc-match\">");
if (R.truth(R.get(v_item, "tech_stack"))) {
o += ("<b>");
o += R.out(v_pct);
o += ("%</b><i style=\"--w: ");
o += R.out(v_pct);
o += ("%\"></i><span>match</span>");
} else {
o += ("<b class=\"na\">\u2014</b><span>no skills found</span>");
}
o += ("</div>\n      <div class=\"jc-av\" style=\"--h: ");
o += R.out(R.f.hue(v_co));
o += ("\">");
o += R.out(R.f.upper(R.slice(R.f.join(R.f.map(R.method(v_co, "split"), "first")), undefined, 2)));
o += ("</div>\n      <div class=\"jc-title\">\n        <b>");
o += R.out(R.or(R.get(v_job, "job_title"), () => R.get(v_item, "subject")));
o += ("</b>\n        <span>");
if (R.truth(((R.get(v_item, "source") === "chat")))) {
o += ("<em class=\"from ");
o += R.out((R.truth(!R.truth(R.get(v_item, "shared_by"))) ? "none" : undefined));
o += ("\" style=\"--h: ");
o += R.out(R.f.hue(R.or(R.get(v_item, "shared_by"), () => "")));
o += ("\">");
o += R.out((R.truth(R.get(v_item, "shared_by")) ? R.cat("From ", R.get(v_item, "shared_by")) : "Sender not set"));
o += ("</em>");
} else if (R.truth(R.get(v_item, "linkedin"))) {
o += ("<em class=\"src linkedin\" title=\"This came from a LinkedIn message, not a regular job email\">LinkedIn message</em>");
} else {
o += ("<em class=\"src email\">Email</em>");
}
o += R.out(R.or(R.get(v_job, "recruiter_company"), () => "Company not given"));
o += R.out((R.truth(R.get(v_job, "end_client")) ? R.cat(" \u00b7 for ", R.get(v_job, "end_client")) : undefined));
o += ("<i class=\"when\"></i></span>\n        <span class=\"jc-to ");
o += R.out((R.truth(!R.truth(R.get(v_item, "reply_to"))) ? "none" : undefined));
o += ("\" title=\"");
o += R.out((R.truth(R.get(v_item, "reply_to")) ? R.cat("Your reply goes to ", (R.truth(R.get(v_job, "recruiter_name")) ? R.cat(R.get(v_job, "recruiter_name"), " ") : ""), "<", R.get(v_item, "reply_to"), ">") : "Type the address in the To field"));
o += ("\">");
if (R.truth(R.get(v_item, "reply_to"))) {
o += ("To <b>");
o += R.out(R.or(R.get(v_job, "recruiter_name"), () => R.get(R.method(R.get(v_item, "reply_to"), "split", "@"), 0)));
o += ("</b> \u00b7 <i>");
o += R.out(R.get(v_item, "reply_to"));
o += ("</i>");
} else {
o += ("No email address to send to yet");
}
o += ("</span>\n        <span class=\"jc-cc\" ");
if (R.truth(R.or(!R.truth(R.get(v_item, "reply_cc")), () => R.get(c.settings, "test_recipient")))) {
o += ("hidden");
}
o += (">Cc ");
o += R.out(R.get(v_item, "reply_cc"));
o += ("</span>\n      </div>\n      <div class=\"jc-cell ");
o += R.out((R.truth(!R.truth(R.get(v_job, "location"))) ? "unset" : undefined));
o += ("\" data-show=\"location\" ");
if (R.truth(!R.truth(R.get(v_job, "location")))) {
o += ("data-on-click=\"41d7c554dd\" title=\"Click to add the location\"");
}
o += (">");
o += R.out(R.or(R.get(v_job, "location"), () => "+ Add location"));
if (R.truth(R.and(R.get(v_job, "work_mode"), () => (!R.has(R.f.lower(R.or(R.get(v_job, "location"), () => "")), R.f.lower(R.get(v_job, "work_mode"))))))) {
o += ("<small>");
o += R.out(R.get(v_job, "work_mode"));
o += ("</small>");
}
o += ("</div>\n      <div class=\"jc-cell ");
o += R.out((R.truth(!R.truth(R.get(v_job, "pay_rate"))) ? "unset" : undefined));
o += ("\" data-show=\"pay_rate\" ");
if (R.truth(!R.truth(R.get(v_job, "pay_rate")))) {
o += ("data-on-click=\"c158269721\" title=\"Click to add the rate\"");
}
o += (">");
o += R.out(R.or(R.get(v_job, "pay_rate"), () => "+ Add rate"));
if (R.truth(R.get(v_job, "duration"))) {
o += ("<small>");
o += R.out(R.get(v_job, "duration"));
o += ("</small>");
}
o += ("</div>\n      <div class=\"jc-resume\">\n        <span class=\"rname\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6\"/></svg>");
o += R.out((R.truth(R.get(v_item, "resume")) ? R.get(R.get(v_item, "resume"), "name") : "No resume"));
o += ("</span>\n        ");
if (R.truth(R.get(v_item, "missing"))) {
o += ("<span class=\"miss\">Missing ");
o += R.out(R.f.join(R.get(v_item, "missing"), ", "));
o += ("</span>");
} else if (R.truth(R.get(v_item, "tech_stack"))) {
o += ("<span class=\"ok\">Covers every skill</span>");
}
o += ("\n        ");
if (R.truth(R.get(v_item, "tailor_prompt"))) {
o += ("<button type=\"button\" class=\"ai\" data-on-click=\"fb79a100b6\" data-click-arg=\"");
o += R.out(R.get(v_item, "message_id"));
o += ("\" data-on-pointerenter=\"1f19104e84\" data-pointerenter-arg=\"");
o += R.out(R.get(v_item, "message_id"));
o += ("\" title=\"Copies a prompt for Claude that tailors your resume to this job. Paste it into Claude, then save the new version in your resumes folder.\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z\"/></svg>Tailor with AI</button>");
}
o += ("\n      </div>\n      <div class=\"jc-act\">\n        <button type=\"button\" class=\"icon readbtn\" title=\"");
o += R.out((R.truth(!R.truth(R.get(v_item, "read_at"))) ? "Mark as read" : "Mark as unread"));
o += ("\" data-on-click=\"d1d632e711\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"m3 7 9 6 9-6\"/></svg></button>\n        <button type=\"button\" class=\"icon\" title=\"Not applying\" data-on-click=\"1ab90f352b\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M18 6 6 18M6 6l12 12\"/></svg></button>\n        <button type=\"button\" class=\"primary\" data-on-click=\"edb240a5bb\"");
if (R.truth(R.get(v_item, "linkedin"))) {
o += (" title=\"Opens the job so you can choose LinkedIn or email. Nothing goes out yet.\"");
}
o += ("><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"m22 2-7 20-4-9-9-4Z\"/><path d=\"M22 2 11 13\"/></svg>");
o += R.out((R.truth(R.get(v_item, "linkedin")) ? "LinkedIn\u2026" : (R.truth(R.get(c.settings, "send_enabled")) ? "Apply" : "Draft")));
o += ("</button>\n        <span class=\"chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"m6 9 6 6 6-6\"/></svg></span>\n      </div>\n    </div>\n\n    <div class=\"jc-body fit\">\n      <form method=\"post\" action=\"\u0001/item/");
o += R.out(R.get(v_item, "message_id"));
o += ("/approve\" id=\"approve-");
o += R.out(R.get(v_item, "message_id"));
o += ("\" class=\"jc-reply\">\n        <input type=\"hidden\" name=\"review_state\" value=\"");
o += R.out(R.get(v_item, "review_state"));
o += ("\">\n        ");
if (R.truth(R.get(v_item, "linkedin"))) {
o += ("\n        <div class=\"li-note\" role=\"note\">\n          <b>This is a LinkedIn message, not a regular job email</b>\n          <p>");
o += R.out(R.or(R.get(v_job, "recruiter_name"), () => "The recruiter"));
o += (" wrote to you on LinkedIn, so they may expect the answer there. Choose how to reply:</p>\n          <div class=\"li-btns\">\n            <a class=\"btn primary\" href=\"");
o += R.out(R.get(v_item, "linkedin"));
o += ("\" target=\"_blank\" rel=\"noopener\" data-on-click=\"2878e0f8ba\" title=\"Copies your reply and opens the conversation, so you can paste it\">Copy reply and open LinkedIn \u2197</a>\n            <button type=\"button\" data-on-click=\"57bcc4b103\">");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "Send by email instead" : "Draft an email instead"));
o += ("</button>\n            <button type=\"button\" class=\"li-done\" data-on-click=\"89a29907ba\" title=\"Moves this job to Sent. Nothing is emailed.\">I replied on LinkedIn</button>\n          </div>\n          <small>LinkedIn replies don't include your resume, so attach it there yourself.</small>\n        </div>\n        ");
}
o += ("\n        <div class=\"jc-label\">Your reply</div>\n        <div class=\"fields\">\n          <span class=\"label\">To</span><span>\n            <input type=\"text\" name=\"to\" value=\"");
o += R.out(R.get(v_item, "reply_to"));
o += ("\" list=\"to-");
o += R.out(R.get(v_item, "message_id"));
o += ("\" placeholder=\"Type the email address to apply to\" data-on-input=\"b4ccb487b9\">\n            ");
v_found = R.or(R.get(v_item, "others"), () => []);
o += ("\n            <datalist id=\"to-");
o += R.out(R.get(v_item, "message_id"));
o += ("\">");
{
const l3 = R.list(v_found);
for (let i3 = 0; i3 < l3.length; i3++) {
const v_a = l3[i3], v_loop = R.loop(i3, l3.length);
o += ("<option value=\"");
o += R.out(v_a);
o += ("\">");
}
}
o += ("</datalist>\n            ");
if (R.truth(R.and(((R.get(v_item, "source") === "chat")), () => !R.truth(R.get(v_item, "reply_to"))))) {
o += ("<span class=\"note flag\">No email address in this job description. Type the one to apply to.</span>\n            ");
} else if (R.truth(v_found)) {
o += ("<span class=\"others\">Also in the description: ");
{
const l4 = R.list(R.list(v_found).filter((v_a) => R.truth(((v_a !== R.get(v_item, "reply_to"))))));
for (let i4 = 0; i4 < l4.length; i4++) {
const v_a = l4[i4], v_loop = R.loop(i4, l4.length);
o += ("<a href=\"#\" data-on-click=\"5dbfb30c79\">");
o += R.out(v_a);
o += ("</a> <button type=\"button\" class=\"add-cc\" data-on-click=\"36f5de5bf8\" aria-label=\"CC ");
o += R.out(v_a);
o += ("\" style=\"padding:1px 6px;font-size:12px\" ");
if (R.truth(R.get(c.settings, "test_recipient"))) {
o += ("disabled");
}
o += (">+ CC</button>");
o += R.out((R.truth(!R.truth(R.get(v_loop, "last"))) ? ", " : undefined));
}
}
o += ("</span>");
}
o += ("\n          </span>\n          <label class=\"label\" for=\"cc-");
o += R.out(R.get(v_item, "message_id"));
o += ("\">Cc</label><span>\n            <input type=\"email\" id=\"cc-");
o += R.out(R.get(v_item, "message_id"));
o += ("\" name=\"cc\" value=\"");
o += R.out(R.get(v_item, "reply_cc"));
o += ("\" multiple\n              placeholder=\"");
o += R.out((R.truth(((R.get(v_item, "source") === "chat"))) ? R.cat("Email for ", R.or(R.get(v_item, "shared_by"), () => "the person who shared this job")) : "Optional \u00b7 separate addresses with commas"));
o += ("\" autocomplete=\"off\" data-on-input=\"c0db24e58f\" ");
if (R.truth(R.get(c.settings, "test_recipient"))) {
o += ("disabled");
}
o += (">\n            ");
if (R.truth(R.get(c.settings, "test_recipient"))) {
o += ("<small class=\"muted\">Cc is off in test mode.</small>");
}
o += ("\n          </span>\n          <span class=\"label\">Subject</span><input type=\"text\" name=\"subject\" value=\"");
o += R.out(R.get(v_item, "reply_subject"));
o += ("\">\n          <span class=\"label\">Template</span>\n          <span class=\"row\" style=\"margin:0\">\n            <select id=\"t-");
o += R.out(R.get(v_item, "message_id"));
o += ("\" data-on-change=\"77524c6702\" data-change-arg=\"");
o += R.out(R.get(v_item, "message_id"));
o += ("\">\n              ");
{
const l5 = R.list(c.templates);
for (let i5 = 0; i5 < l5.length; i5++) {
const v_t = l5[i5], v_loop = R.loop(i5, l5.length);
o += ("<option value=\"");
o += R.out(R.get(v_t, "id"));
o += ("\" ");
o += R.out((R.truth(((R.get(v_t, "id") === R.get(v_item, "template_id")))) ? "selected" : undefined));
o += (">");
o += R.out(R.get(v_t, "name"));
o += ("</option>");
}
}
o += ("\n              ");
if (R.truth(!R.truth(R.get(v_item, "template_id")))) {
o += ("<option value=\"\" selected>(as written)</option>");
}
o += ("\n            </select><span class=\"muted\" id=\"ts-");
o += R.out(R.get(v_item, "message_id"));
o += ("\"></span>\n          </span>\n        </div>\n        <textarea name=\"body\" id=\"b-");
o += R.out(R.get(v_item, "message_id"));
o += ("\">");
o += R.out(R.get(v_item, "reply_body"));
o += ("</textarea>\n        ");
if (R.truth(R.get(v_job, "forwarded"))) {
o += ("<div class=\"note flag\">This email was forwarded. Check that the To address is the recruiter.</div>");
}
o += ("\n      </form>\n      <div class=\"jc-side\">\n        ");
o += ("\n        ");
v_top = (R.truth(R.get(v_item, "resume_scores")) ? R.get(R.get(v_item, "resume_scores"), 0) : null);
o += ("\n        <section class=\"sp\">\n          <div class=\"sp-h\"><b>Resume</b>\n            ");
o += ("\n            ");
{
const l6 = R.list(R.list(R.get(v_item, "resume_scores")).filter((v_r) => R.truth(R.and(R.get(v_item, "resume"), () => ((R.get(R.get(v_item, "resume"), "id") === R.get(v_r, "id")))))));
for (let i6 = 0; i6 < l6.length; i6++) {
const v_r = l6[i6], v_loop = R.loop(i6, l6.length);
o += ("<span class=\"muted\">fit ");
o += R.out(R.f.int(R.f.round(R.get(v_r, "fit"))));
o += (" \u00b7 ");
o += R.out(R.get(v_r, "coverage"));
o += ("% of skills");
o += R.out((R.truth(R.get(v_r, "best")) ? " \u00b7 best match" : undefined));
o += ("</span>");
}
}
o += ("\n            ");
if (R.truth(R.and(R.and(v_top, () => R.get(v_item, "resume")), () => ((R.get(R.get(v_item, "resume"), "id") !== R.get(v_top, "id")))))) {
o += ("<span class=\"warn\" title=\"");
o += R.out(R.get(v_top, "name"));
o += (" fits this job better\">Best fit is ");
o += R.out(R.get(v_top, "name"));
o += ("</span>");
}
o += ("\n          </div>\n          <form method=\"post\" action=\"\u0001/item/");
o += R.out(R.get(v_item, "message_id"));
o += ("/resume-choice\" class=\"sp-pick\">\n            <select name=\"resume_id\" aria-label=\"Resume to attach\" data-on-change=\"f485601edf\">\n              ");
{
const l7 = R.list(R.get(v_item, "resume_scores"));
for (let i7 = 0; i7 < l7.length; i7++) {
const v_r = l7[i7], v_loop = R.loop(i7, l7.length);
o += ("<option value=\"");
o += R.out(R.get(v_r, "id"));
o += ("\" ");
o += R.out((R.truth(R.and(R.get(v_item, "resume"), () => ((R.get(R.get(v_item, "resume"), "id") === R.get(v_r, "id"))))) ? "selected" : undefined));
o += (">");
o += R.out(R.get(v_r, "name"));
o += (" \u00b7 fit ");
o += R.out(R.f.int(R.f.round(R.get(v_r, "fit"))));
o += (" \u00b7 ");
o += R.out(R.get(v_r, "coverage"));
o += ("% of skills");
o += R.out((R.truth(R.get(v_r, "best")) ? " \u00b7 best match" : undefined));
o += R.out((R.truth(!R.truth(R.get(v_r, "usable"))) ? " \u00b7 not a full resume" : undefined));
o += ("</option>");
}
}
o += ("\n              ");
if (R.truth(R.or(!R.truth(R.get(v_item, "resume")), () => R.get(R.get(v_item, "resume"), "missing")))) {
o += ("<option value=\"\" selected disabled>(file not found, pick one)</option>");
}
o += ("\n            </select>\n            ");
if (R.truth(R.and(R.get(v_item, "resume"), () => !R.truth(R.get(R.get(v_item, "resume"), "missing"))))) {
o += ("<a class=\"resume-link btn\" data-id=\"");
o += R.out(R.get(R.get(v_item, "resume"), "id"));
o += ("\" data-name=\"");
o += R.out(R.get(R.get(v_item, "resume"), "name"));
o += ("\">View</a>");
}
o += ("\n          </form>\n          <div class=\"why-line\">\n          ");
if (R.truth(R.and(v_top, () => R.get(v_item, "tech_stack")))) {
o += ("\n          <details class=\"why\">\n            <summary>");
o += R.out((R.truth(R.and(R.get(v_item, "resume"), () => ((R.get(R.get(v_item, "resume"), "id") === R.get(v_top, "id"))))) ? "Why this resume" : R.cat("Why ", R.get(v_top, "name"), " fits better")));
o += ("</summary>\n            <p>Fit ");
o += R.out(R.f.int(R.f.round(R.get(v_top, "fit"))));
o += ("/100: ");
o += R.out(R.f.join(R.get(v_top, "why"), "; "));
o += (".</p>\n            ");
if (R.truth(R.get(v_top, "runner_up"))) {
o += ("<p class=\"muted\">Runner-up: ");
o += R.out(R.get(R.get(v_top, "runner_up"), "name"));
o += (", fit ");
o += R.out(R.f.int(R.f.round(R.get(R.get(v_top, "runner_up"), "fit"))));
if (R.truth(((R.get(R.get(v_top, "runner_up"), "gap") < 1)))) {
o += (" (nearly the same, either works)");
}
o += (".</p>");
}
o += ("\n            ");
if (R.truth(R.get(v_item, "missing"))) {
o += ("<p class=\"flag\">This resume doesn't mention ");
o += R.out(R.f.join(R.get(v_item, "missing"), ", "));
o += (". Copy the prompt into Claude to tailor it, then save the new version in your resumes folder.</p>");
}
o += ("\n          </details>\n          ");
}
o += ("\n          ");
if (R.truth(R.get(v_item, "tailor_prompt"))) {
o += ("\n          <button type=\"button\" class=\"ai\" title=\"Copy the resume prompt for Claude, paste it into Claude to tailor your resume, then save the new version in your resumes folder\" data-on-click=\"fb79a100b6\" data-click-arg=\"");
o += R.out(R.get(v_item, "message_id"));
o += ("\" data-on-pointerenter=\"1f19104e84\" data-pointerenter-arg=\"");
o += R.out(R.get(v_item, "message_id"));
o += ("\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z\"/></svg>Copy resume prompt</button>\n          ");
}
o += ("\n          </div>\n        </section>\n        ");
o += ("\n        ");
v_sk = ({miss: [], have: [], nice: [], soft: []});
o += ("\n        ");
{
const l8 = R.list(R.method(R.or(R.get(v_item, "tech_stack"), () => ({})), "items"));
for (let i8 = 0; i8 < l8.length; i8++) {
const [v_cat, v_names] = l8[i8], v_loop = R.loop(i8, l8.length);
{
const l9 = R.list(v_names);
for (let i9 = 0; i9 < l9.length; i9++) {
const v_n = l9[i9], v_loop = R.loop(i9, l9.length);
o += ("\n          ");
if (R.truth((R.has(R.get(v_item, "missing"), v_n)))) {
v_sk.miss = R.add(R.get(v_sk, "miss"), [[v_n, "miss", R.cat(v_cat, " \u00b7 not in your resume"), v_cat]]);
o += ("\n          ");
} else if (R.truth(((v_cat === "Soft skills")))) {
v_sk.soft = R.add(R.get(v_sk, "soft"), [[v_n, "soft", R.cat(v_cat, " \u00b7 doesn't change the match"), v_cat]]);
o += ("\n          ");
} else if (R.truth(((v_cat === "Nice to have")))) {
v_sk.nice = R.add(R.get(v_sk, "nice"), [[v_n, "nice", v_cat, v_cat]]);
o += ("\n          ");
} else {
v_sk.have = R.add(R.get(v_sk, "have"), [[v_n, "", v_cat, v_cat]]);
}
o += ("\n        ");
}
}
}
}
o += ("\n        ");
v_chips = R.add(R.add(R.add(R.get(v_sk, "miss"), R.get(v_sk, "have")), R.get(v_sk, "nice")), R.get(v_sk, "soft"));
o += ("\n        ");
v_keep = (R.truth(((R.f.length(v_chips) <= 14))) ? R.f.length(v_chips) : R.f.max([12, R.f.length(R.get(v_sk, "miss"))]));
o += ("\n        <section class=\"sp\">\n          <div class=\"sp-h\"><b>Skills</b>\n            <span class=\"sk-count\">");
if (R.truth(R.get(v_sk, "miss"))) {
o += ("<em title=\"Red = not in your resume\">");
o += R.out(R.f.length(R.get(v_sk, "miss")));
o += (" missing</em> \u00b7 ");
}
if (R.truth(v_chips)) {
o += R.out(R.add(R.f.length(R.get(v_sk, "have")), R.f.length(R.get(v_sk, "nice"))));
o += (" matched");
}
o += ("</span>\n            ");
if (R.truth(v_chips)) {
o += ("<button type=\"button\" class=\"sp-link\" aria-pressed=\"false\" title=\"Group the skills by type: Backend, Cloud, Database\u2026\" data-on-click=\"d4b6fcdb1a\">By type</button>");
}
o += ("\n            <button type=\"button\" class=\"sp-link addb\" aria-expanded=\"false\" data-on-click=\"2fe721abcc\">+ Add</button>\n          </div>\n          <form class=\"add-skill\" hidden data-on-submit=\"1b12977566\" data-submit-arg=\"");
o += R.out(R.get(v_item, "message_id"));
o += ("\"\n                data-on-keydown=\"d0c07be47e\">\n            <input name=\"add\" aria-label=\"Add a skill this job asks for\" placeholder=\"Add a skill, e.g. Terraform\" autocomplete=\"off\">\n            <button class=\"small-btn\">Add</button>\n          </form>\n          <div class=\"skills-list techs\">\n            ");
{
const l10 = R.list(v_chips);
for (let i10 = 0; i10 < l10.length; i10++) {
const [v_n, v_kind, v_tip, v_cat] = l10[i10], v_loop = R.loop(i10, l10.length);
o += ("<span class=\"tech ");
o += R.out(v_kind);
o += R.out((R.truth(((R.get(v_loop, "index0") >= v_keep))) ? " xtra" : undefined));
o += ("\" title=\"");
o += R.out(v_tip);
o += ("\" data-cat=\"");
o += R.out(v_cat);
o += ("\">");
o += R.out(v_n);
o += ("<button type=\"button\" title=\"Remove ");
o += R.out(v_n);
o += ("\" aria-label=\"Remove ");
o += R.out(v_n);
o += ("\" data-on-click=\"5f591f1eac\" data-click-arg=\"");
o += R.out(R.get(v_item, "message_id"));
o += ("\">\u00d7</button></span>");
}
if (!l10.length) {
o += ("<span class=\"muted\">No skills found. Add the ones this job asks for.</span>");
}
}
o += ("\n            ");
if (R.truth(((R.f.length(v_chips) > v_keep)))) {
o += ("<button type=\"button\" class=\"sk-more\" data-n=\"");
o += R.out((R.f.length(v_chips) - v_keep));
o += ("\" data-on-click=\"33918a1c32\">+");
o += R.out((R.f.length(v_chips) - v_keep));
o += (" more</button>");
}
o += ("\n          </div>\n        </section>\n        ");
if (R.truth(((R.get(v_item, "source") === "chat")))) {
o += ("\n        <section class=\"sp sp-row\">\n          <b>Shared by</b>\n          <input class=\"sharedby\" value=\"");
o += R.out(R.or(R.get(v_item, "shared_by"), () => ""));
o += ("\" list=\"sharers\" aria-label=\"Shared with you by\" placeholder=\"Name or email for Cc\"\n                 data-on-change=\"35200d41a1\" data-change-arg=\"");
o += R.out(R.get(v_item, "message_id"));
o += ("\">\n        </section>\n        ");
}
o += ("\n        ");
v_fields = [["job_title", "Role", "e.g. Senior Java Developer"], ["location", "Location", "e.g. Dallas, TX"], ["work_mode", "Work mode", "Remote, Hybrid or Onsite"], ["pay_rate", "Rate", "e.g. $65/hr C2C"], ["duration", "Duration", "e.g. 12 months"], ["employment_type", "Type", "C2C, W2, Full-time\u2026"], ["visa_requirements", "Visa", "e.g. GC, USC, H1B"], ["experience", "Experience", "e.g. 10+ years"], ["end_client", "Client", "e.g. Capital One"], ["recruiter_name", "Recruiter", "Name"], ["recruiter_company", "Company", "Recruiter's company"], ["recruiter_phone", "Phone", "Recruiter's phone"]];
o += ("\n        <details class=\"jdetails sp\">\n          <summary><b>Job details</b> <span class=\"muted nblank\"></span><span class=\"jd-chev\">Show</span></summary>\n          <form class=\"details-form\" data-on-submit=\"50e8990625\" data-submit-arg=\"");
o += R.out(R.get(v_item, "message_id"));
o += ("\">\n            ");
{
const l11 = R.list(v_fields);
for (let i11 = 0; i11 < l11.length; i11++) {
const [v_key, v_label, v_ph] = l11[i11], v_loop = R.loop(i11, l11.length);
o += ("\n            <label class=\"");
o += R.out((R.truth(!R.truth(R.get(v_job, v_key))) ? "blank" : undefined));
o += ("\" data-k=\"");
o += R.out(v_key);
o += ("\"><span>");
o += R.out(v_label);
o += ("</span><input name=\"");
o += R.out(v_key);
o += ("\" value=\"");
o += R.out(R.or(R.get(v_job, v_key), () => ""));
o += ("\" placeholder=\"");
o += R.out(v_ph);
o += ("\"></label>\n            ");
}
}
o += ("\n            <div class=\"dbtns\"><button class=\"small-btn primary\" disabled>Save details</button>\n              <button type=\"button\" class=\"small-btn ghost\" data-on-click=\"538f5ac0d8\">Cancel</button>\n              ");
if (R.truth(R.get(v_item, "gmail_link"))) {
o += ("<a class=\"orig\" href=\"");
o += R.out(R.get(v_item, "gmail_link"));
o += ("\" target=\"_blank\">Open original email \u2197</a>");
}
o += ("</div>\n          </form>\n        </details>\n      </div>\n    </div>\n  </article>\n  ");
}
}
o += ("\n  </div>\n  <button type=\"button\" class=\"more\" id=\"more\" data-on-click=\"7c27f967f4\" hidden></button>\n  <div class=\"empty\" id=\"empty\" ");
o += R.out((R.truth(c.any) ? "hidden" : undefined));
o += (">\n    <div class=\"icon\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M20 6 9 17l-5-5\"/></svg></div>\n    <b>You're all caught up</b>\n    ");
if (R.truth(((c.view === "chat")))) {
o += ("When someone shares a job in Google Chat, send it here with <b style=\"display:inline\">Add from chat</b>.");
} else {
o += ("Click <b style=\"display:inline\">Check Gmail</b> to pull in new recruiter emails.");
}
o += ("\n  </div>\n\n  <div class=\"bulk\" id=\"bulk\">\n    <span><b id=\"nsel\">0</b> selected</span>\n    <button type=\"button\" data-on-click=\"118fc6cad9\">Clear</button>\n    <button type=\"button\" data-on-click=\"a4f533537a\">Mark read</button>\n    <button type=\"button\" data-on-click=\"e7536f40fd\">Mark unread</button>\n    <button type=\"button\" data-on-click=\"325651e187\">Not applying</button>\n    <button type=\"button\" class=\"primary\" data-on-click=\"784cc8fff4\">");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "Apply" : "Draft"));
o += (" to selected</button>\n  </div>\n\n  ");
if (R.truth(R.and(c.errors, () => ((c.view === "review"))))) {
o += ("\n  <h3 style=\"margin-top:28px\">Emails that couldn't be read</h3>\n  <table>");
{
const l12 = R.list(c.errors);
for (let i12 = 0; i12 < l12.length; i12++) {
const v_e = l12[i12], v_loop = R.loop(i12, l12.length);
o += ("<tr><td class=\"muted\">");
o += R.out(R.or(R.get(v_e, "subject"), () => R.get(v_e, "message_id")));
o += ("</td><td>");
o += R.out(R.get(v_e, "error"));
o += ("</td></tr>");
}
}
o += ("</table>\n  ");
}
o += ("\n  ");
}
o += ("\n\n  ");
if (R.truth(((c.view === "sent")))) {
o += ("\n  ");
if (R.truth(c.any)) {
o += ("\n  <input class=\"search\" id=\"search\" type=\"search\" autofocus placeholder=\"Search by recruiter, phone number, email, company, client, job title, location or rate\u2026\" data-on-input=\"d5797d2951\">\n  <div class=\"filters\">");
o += R.out(v_datefilter());
o += ("<span class=\"muted\" id=\"search-count\"></span></div>\n  <div class=\"sentlist\" data-any=\"");
o += R.out(c.any);
o += ("\" data-total=\"");
o += R.out(c.total);
o += ("\">\n  ");
{
const l13 = R.list(c.sent);
for (let i13 = 0; i13 < l13.length; i13++) {
const v_d = l13[i13], v_loop = R.loop(i13, l13.length);
let v_co, v_is_sub, v_job;
v_job = R.get(v_d, "job");
v_is_sub = (R.has(c.submitted_ids, R.get(v_d, "message_id")));
o += ("\n  ");
v_co = R.or(R.or(R.get(v_job, "recruiter_company"), () => R.get(v_job, "recruiter_name")), () => "?");
o += ("\n  <article class=\"jc sent-card ");
o += R.out((R.truth(v_is_sub) ? "t-good" : (R.truth(((R.get(v_d, "status") === "sent"))) ? "t-sent" : "t-ok")));
o += (" hit\" id=\"sent-");
o += R.out(R.get(v_d, "message_id"));
o += ("\" data-ts=\"");
o += R.out(R.f.epoch_ms(R.get(v_d, "updated")));
o += ("\">\n    <div class=\"jc-head s\" data-on-click=\"d5c65db41a\">\n      <div class=\"jc-date\"><span class=\"localtime short\" data-iso=\"");
o += R.out(R.get(v_d, "updated"));
o += ("\">");
o += R.out(R.slice(R.get(v_d, "updated"), undefined, 10));
o += ("</span>\n        <span class=\"st ");
o += R.out((R.truth(v_is_sub) ? "sub" : R.get(v_d, "status")));
o += ("\">");
o += R.out((R.truth(v_is_sub) ? "Submitted" : (R.truth(((R.get(v_d, "status") === "sent"))) ? "Sent" : "Draft")));
o += ("</span></div>\n      <div class=\"jc-av\" style=\"--h: ");
o += R.out(R.f.hue(v_co));
o += ("\">");
o += R.out(R.f.upper(R.slice(R.f.join(R.f.map(R.method(v_co, "split"), "first")), undefined, 2)));
o += ("</div>\n      <div class=\"jc-title\">\n        <b>");
o += R.out(R.or(R.get(v_job, "job_title"), () => R.get(v_d, "subject")));
o += ("</b>\n        <span><em class=\"src ");
o += R.out(R.or(R.get(v_d, "source"), () => "email"));
o += ("\">");
o += R.out(R.method(({["chat"]: "Chat", ["linkedin"]: "LinkedIn"}), "get", R.get(v_d, "source"), "Email"));
o += ("</em>");
o += R.out(R.or(R.get(v_job, "recruiter_name"), () => "\u2014"));
o += R.out((R.truth(R.get(v_job, "recruiter_company")) ? R.cat(" \u00b7 ", R.get(v_job, "recruiter_company")) : undefined));
o += R.out((R.truth(R.get(v_job, "end_client")) ? R.cat(" \u00b7 for ", R.get(v_job, "end_client")) : undefined));
o += R.out((R.truth(R.get(v_d, "shared_by")) ? R.cat(" \u00b7 shared by ", R.get(v_d, "shared_by")) : undefined));
o += ("</span>\n      </div>\n      <div class=\"jc-cell\">");
o += R.out(R.or(R.get(v_d, "reply_to"), () => "\u2014"));
if (R.truth(R.get(v_d, "reply_cc"))) {
o += ("<small>Cc ");
o += R.out(R.get(v_d, "reply_cc"));
o += ("</small>");
}
if (R.truth(R.get(v_job, "recruiter_phone"))) {
o += ("<small>");
o += R.out(R.get(v_job, "recruiter_phone"));
o += ("</small>");
}
o += ("</div>\n      <div class=\"jc-cell\">");
o += R.out(R.or(R.get(v_job, "location"), () => "Location not given"));
o += ("<small>");
o += R.out(R.or(R.get(v_job, "pay_rate"), () => "Rate not given"));
o += ("</small></div>\n      <div class=\"jc-resume\">\n        ");
if (R.truth(R.get(v_d, "resume"))) {
o += ("<a class=\"resume-link rname\" data-id=\"");
o += R.out(R.get(R.get(v_d, "resume"), "id"));
o += ("\" data-name=\"");
o += R.out(R.get(R.get(v_d, "resume"), "name"));
o += ("\" title=\"Open the resume you sent\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6\"/></svg>");
o += R.out(R.get(R.get(v_d, "resume"), "name"));
o += ("</a>");
} else {
o += ("<span class=\"muted\">No resume</span>");
}
o += ("\n        ");
if (R.truth(R.get(v_d, "gmail_link"))) {
o += ("<a href=\"");
o += R.out(R.get(v_d, "gmail_link"));
o += ("\" target=\"_blank\" class=\"muted\">Open email \u2197</a>");
}
o += ("\n      </div>\n      <div class=\"jc-act\">\n        ");
if (R.truth(v_is_sub)) {
o += ("\n        <form method=\"post\" action=\"\u0001/item/");
o += R.out(R.get(v_d, "message_id"));
o += ("/unsubmission\" data-on-submit=\"cd33a2382d\"><button>Unmark</button></form>\n        ");
} else {
o += ("<form method=\"post\" action=\"\u0001/item/");
o += R.out(R.get(v_d, "message_id"));
o += ("/submission\"><button class=\"green\">Mark as submission</button></form>");
}
o += ("\n        <span class=\"chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"m6 9 6 6 6-6\"/></svg></span>\n      </div>\n    </div>\n    <div class=\"jc-body\">\n      <div>\n        <div class=\"jc-label\">Your reply");
if (R.truth(R.get(v_d, "reply_subject"))) {
o += (" \u00b7 <span style=\"text-transform:none;letter-spacing:0\">");
o += R.out(R.get(v_d, "reply_subject"));
o += ("</span>");
}
o += ("</div>\n        <pre class=\"box pre\">");
o += R.out(R.or(R.get(v_d, "reply_body"), () => "\u2014"));
o += ("</pre>\n        <div class=\"jc-label\" style=\"margin-top:16px\">Job description</div>\n        <pre class=\"box pre\">");
o += R.out(R.or(R.get(v_job, "job_description"), () => "\u2014"));
o += ("</pre>\n      </div>\n      <div class=\"jc-side\">\n        <div class=\"jc-label\">Details</div>\n        <div class=\"box facts\">\n          <div><span>Client</span>");
o += R.out(R.or(R.get(v_job, "end_client"), () => "\u2014"));
o += ("</div>\n          <div><span>Location</span>");
o += R.out(R.or(R.get(v_job, "location"), () => "\u2014"));
if (R.truth(R.and(R.get(v_job, "work_mode"), () => (!R.has(R.f.lower(R.or(R.get(v_job, "location"), () => "")), R.f.lower(R.get(v_job, "work_mode"))))))) {
o += (" \u00b7 ");
o += R.out(R.get(v_job, "work_mode"));
}
o += ("</div>\n          <div><span>Rate / type</span>");
o += R.out(R.or(R.get(v_job, "pay_rate"), () => "\u2014"));
if (R.truth(R.and(R.get(v_job, "employment_type"), () => (!R.has(R.f.lower(R.or(R.get(v_job, "pay_rate"), () => "")), R.f.lower(R.get(v_job, "employment_type"))))))) {
o += (" \u00b7 ");
o += R.out(R.get(v_job, "employment_type"));
}
o += ("</div>\n          <div><span>Duration</span>");
o += R.out(R.or(R.get(v_job, "duration"), () => "\u2014"));
o += ("</div>\n          <div><span>Visa</span>");
o += R.out(R.or(R.get(v_job, "visa_requirements"), () => "\u2014"));
o += ("</div>\n          <div><span>Experience</span>");
o += R.out(R.or(R.get(v_job, "experience"), () => "\u2014"));
o += ("</div>\n          <div><span>Email</span>");
o += R.out(R.or(R.or(R.get(v_job, "recruiter_email"), () => R.get(v_d, "reply_to")), () => "\u2014"));
o += ("</div>\n        </div>\n        ");
if (R.truth(R.get(v_d, "tech_stack"))) {
o += ("<div class=\"jc-label\">Skills</div>\n        <div class=\"box\">");
{
const l14 = R.list(R.method(R.get(v_d, "tech_stack"), "items"));
for (let i14 = 0; i14 < l14.length; i14++) {
const [v_cat, v_names] = l14[i14], v_loop = R.loop(i14, l14.length);
o += ("<div class=\"techcat\">");
o += R.out(v_cat);
o += ("</div><div class=\"techs\">");
{
const l15 = R.list(v_names);
for (let i15 = 0; i15 < l15.length; i15++) {
const v_n = l15[i15], v_loop = R.loop(i15, l15.length);
o += ("<span class=\"tech\">");
o += R.out(v_n);
o += ("</span>");
}
}
o += ("</div>");
}
}
o += ("</div>");
}
o += ("\n        <div class=\"jc-label\">Notes <a href=\"\u0001/?view=notes&job=");
o += R.out(R.get(v_d, "message_id"));
o += ("\" style=\"text-transform:none;letter-spacing:0;font-weight:500;margin-left:6px\">+ Add a note</a></div>\n        <div class=\"box\">\n          ");
{
const l16 = R.list(R.get(v_d, "notes"));
for (let i16 = 0; i16 < l16.length; i16++) {
const v_n = l16[i16], v_loop = R.loop(i16, l16.length);
o += ("<div class=\"snote\"><b>");
o += R.out(R.get(v_n, "title"));
o += ("</b> <span class=\"muted localtime short\" data-iso=\"");
o += R.out(R.get(v_n, "updated"));
o += ("\">");
o += R.out(R.slice(R.get(v_n, "updated"), undefined, 10));
o += ("</span><pre>");
o += R.out(R.get(v_n, "body"));
o += ("</pre></div>\n          ");
}
if (!l16.length) {
o += ("<span class=\"muted\">No notes yet. Add one after a call, so it's here next time they ring.</span>");
}
}
o += ("\n        </div>\n      </div>\n    </div>\n  </article>\n  ");
}
}
o += ("\n  </div>\n  <button type=\"button\" class=\"more\" id=\"more\" data-on-click=\"7c27f967f4\" hidden></button>\n  ");
} else {
o += ("\n  <div class=\"empty\"><b>No replies yet</b>Apply to a job on the From email or From chat page and it shows up here.</div>\n  ");
}
o += ("\n  ");
}
o += ("\n\n  ");
if (R.truth(((c.view === "submissions")))) {
o += ("\n  <p class=\"muted\">Edit any cell, then click Save on that row. <a href=\"\u0001/export.xlsx\" download=\"applications.xlsx\">Download everything as Excel</a> (Applications and Submissions sheets).</p>\n  ");
if (R.truth(c.submissions)) {
o += ("\n  ");
v_sub_w = ({["sno"]: 64, ["date"]: 112, ["dl_shared"]: 136, ["recruiter"]: 170, ["job_id_location"]: 200, ["client"]: 160, ["vendor_company"]: 170, ["vendor_name"]: 170, ["email"]: 230, ["phone"]: 140});
o += ("\n  <input class=\"search\" id=\"search\" type=\"search\" autofocus placeholder=\"Search by recruiter, phone number, email, vendor, client or job\u2026\" data-on-input=\"a945402d25\">\n  <div class=\"subs-bar\">\n    <button type=\"button\" class=\"primary\" id=\"copy-xl\" data-on-click=\"cbe8fe07c0\" title=\"Copies the rows you see (or the ticked rows) with a header row, in this column order. Paste into Excel or Google Sheets.\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg><span>Copy for Excel</span></button>\n    ");
o += R.out(v_datefilter());
o += ("\n    <a class=\"muted\" id=\"sel-clear\" href=\"#\" hidden data-on-click=\"e9bbb2c76e\">Clear selection</a>\n    <details class=\"colmenu\" id=\"colmenu\">\n      <summary class=\"btn\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M9 3v18M15 3v18\"/></svg> Columns</summary>\n      <div class=\"pop\">\n        <p class=\"muted\">Tick to show. Drag \u283f to reorder (or drag a column header). Drag a header's right edge to resize.</p>\n        <ul id=\"col-list\"></ul>\n        <form class=\"col-add\" data-on-submit=\"b33459c35f\">\n          <input name=\"name\" placeholder=\"New column name, e.g. Rate\" maxlength=\"60\" required>\n          <button class=\"primary\">Add column</button>\n        </form>\n        <a href=\"#\" class=\"muted\" data-on-click=\"cf35383e1f\">Reset to the default columns</a>\n      </div>\n    </details>\n    <span class=\"muted\" id=\"search-count\"></span>\n  </div>\n  <datalist id=\"dl-states\">");
{
const l17 = R.list(c.dl_choices);
for (let i17 = 0; i17 < l17.length; i17++) {
const [v_v, v_label] = l17[i17], v_loop = R.loop(i17, l17.length);
o += ("<option value=\"");
o += R.out(v_v);
o += ("\">");
o += R.out(v_label);
o += ("</option>");
}
}
o += ("</datalist>\n  <div class=\"subs-wrap\">\n  <table class=\"subs\" id=\"subs\">\n    <thead><tr>\n      <th class=\"sel\"><input type=\"checkbox\" id=\"sel-all\" title=\"Select all rows shown\" data-on-change=\"b8c621bf2f\"></th>\n      ");
{
const l18 = R.list(c.sub_layout);
for (let i18 = 0; i18 < l18.length; i18++) {
const v_c = l18[i18], v_loop = R.loop(i18, l18.length);
o += ("<th data-col=\"");
o += R.out(R.get(v_c, "key"));
o += ("\" draggable=\"true\" style=\"width: ");
o += R.out(R.or(R.get(v_c, "width"), () => R.method(v_sub_w, "get", R.get(v_c, "key"), 170)));
o += ("px\"");
o += R.out((R.truth(R.get(v_c, "hidden")) ? " hidden" : undefined));
o += ("><span class=\"lbl\">");
o += R.out(R.get(v_c, "label"));
o += ("</span><span class=\"rz\" title=\"Drag to resize, double-click to reset\"></span></th>");
}
}
o += ("\n      <th class=\"act\"></th>\n    </tr></thead>\n    <tbody>\n    ");
{
const l19 = R.list(c.submissions);
for (let i19 = 0; i19 < l19.length; i19++) {
const v_r = l19[i19], v_loop = R.loop(i19, l19.length);
let v_f, v_rn;
v_f = R.cat("s-", R.get(v_loop, "index"));
v_rn = R.get(v_loop, "index");
o += ("\n    <tr class=\"hit\" data-ts=\"");
o += R.out(R.f.epoch_ms(R.get(v_r, "date"), R.get(v_r, "created")));
o += ("\">\n      <td class=\"sel\"><input type=\"checkbox\" class=\"rowsel\" data-on-change=\"3ee1f10496\"><form id=\"");
o += R.out(v_f);
o += ("\" method=\"post\" action=\"\u0001/submission/");
o += R.out(R.get(v_r, "message_id"));
o += ("\"></form></td>\n      ");
{
const l20 = R.list(c.sub_layout);
for (let i20 = 0; i20 < l20.length; i20++) {
const v_c = l20[i20], v_loop = R.loop(i20, l20.length);
o += ("<td data-col=\"");
o += R.out(R.get(v_c, "key"));
o += ("\"");
o += R.out((R.truth(R.get(v_c, "hidden")) ? " hidden" : undefined));
o += R.out((R.truth(((R.get(v_c, "key") === "sno"))) ? R.f.safe(" class=\"n\"") : undefined));
o += (">");
if (R.truth(((R.get(v_c, "key") === "sno")))) {
o += R.out(v_rn);
} else if (R.truth(((R.get(v_c, "key") === "dl_shared")))) {
o += ("<input form=\"");
o += R.out(v_f);
o += ("\" name=\"dl_shared\" list=\"dl-states\" value=\"");
o += R.out(R.or(R.get(v_r, "dl_shared"), () => ""));
o += ("\" placeholder=\"Type a state\" class=\"dl\" title=\"");
o += R.out(R.or(R.get(v_r, "dl_shared"), () => "Which state's driver's license you shared: pick No, or type a state like TX or Texas"));
o += ("\">");
} else {
o += ("<input form=\"");
o += R.out(v_f);
o += ("\" name=\"");
o += R.out(R.get(v_c, "key"));
o += ("\" value=\"");
o += R.out(R.or(R.get(v_r, R.get(v_c, "key")), () => ""));
o += ("\" title=\"");
o += R.out(R.or(R.get(v_r, R.get(v_c, "key")), () => ""));
o += ("\">");
}
o += ("</td>");
}
}
o += ("\n      <td class=\"act\">\n        <button form=\"");
o += R.out(v_f);
o += ("\" class=\"primary\">Save</button>\n        <form method=\"post\" action=\"\u0001/submission/");
o += R.out(R.get(v_r, "message_id"));
o += ("/remove\" style=\"display:inline\" data-on-submit=\"6658762121\"><button>Remove</button></form>\n      </td>\n    </tr>\n    ");
}
}
o += ("\n    </tbody>\n  </table>\n  </div>\n  <script id=\"sub-layout\" type=\"application/json\">");
o += R.out(R.f.tojson(({["columns"]: c.sub_layout, ["widths"]: v_sub_w})));
o += ("</script>\n  ");
} else {
o += ("\n  <p>No submissions yet. On the Sent tab, click \"Mark as submission\" next to a job.</p>\n  ");
}
o += ("\n  ");
}
o += ("\n\n  ");
if (R.truth(((c.view === "notes")))) {
o += ("\n  ");
v_cur = (R.truth(c.note_id) ? R.f.first(R.f.selectattr(c.notes, "id", "equalto", c.note_id)) : null);
o += ("\n  <div class=\"notes\">\n    <aside class=\"nlist\">\n      <div class=\"nbar\">\n        <input class=\"nsearch\" id=\"search\" type=\"search\" placeholder=\"Search notes\" data-on-input=\"d5797d2951\">\n        <a class=\"nnew\" href=\"\u0001/?view=notes&note=new\" title=\"New note\">+ New</a>\n      </div>\n      <p class=\"muted\" id=\"search-count\" style=\"margin:0 10px\"></p>\n      ");
{
const l21 = R.list(c.notes);
for (let i21 = 0; i21 < l21.length; i21++) {
const v_n = l21[i21], v_loop = R.loop(i21, l21.length);
o += ("\n      <a class=\"nitem hit ");
o += R.out((R.truth(R.and(v_cur, () => ((R.get(v_cur, "id") === R.get(v_n, "id"))))) ? "on" : undefined));
o += ("\" href=\"\u0001/?view=notes&note=");
o += R.out(R.get(v_n, "id"));
o += ("\" data-search=\"");
o += R.out(R.get(v_n, "title"));
o += (" | ");
o += R.out(R.get(v_n, "body"));
o += (" | ");
o += R.out(R.method(c.job_names, "get", R.get(v_n, "message_id"), ""));
o += ("\">\n        <span class=\"nt\" ");
if (R.truth(R.and(v_cur, () => ((R.get(v_cur, "id") === R.get(v_n, "id")))))) {
o += ("id=\"list-title\"");
}
o += (">");
o += R.out(R.get(v_n, "title"));
o += ("</span>\n        <span class=\"nm\"><span class=\"localtime short\" data-iso=\"");
o += R.out(R.get(v_n, "updated"));
o += ("\">");
o += R.out(R.slice(R.get(v_n, "updated"), undefined, 10));
o += ("</span>");
if (R.truth(R.get(v_n, "message_id"))) {
o += (" \u00b7 ");
o += R.out(R.slice(R.method(c.job_names, "get", R.get(v_n, "message_id"), "job"), undefined, 34));
}
o += ("</span>\n        <span class=\"ns\">");
o += R.out(R.slice(R.get(v_n, "body"), undefined, 80));
o += ("</span>\n      </a>\n      ");
}
if (!l21.length) {
o += ("\n      <p class=\"muted\" style=\"padding:10px\">No notes yet.</p>\n      ");
}
}
o += ("\n    </aside>\n    <section class=\"neditor\">\n      ");
if (R.truth(R.or(R.or(R.or(v_cur, () => ((c.note_id === "new"))), () => !R.truth(c.notes)), () => c.note_job))) {
o += ("\n      <form id=\"note-form\" method=\"post\" action=\"");
o += R.out((R.truth(v_cur) ? R.cat("\u0001/notes/", R.get(v_cur, "id")) : "\u0001/notes/add"));
o += ("\">\n        <input class=\"ntitle\" name=\"title\" placeholder=\"Title\" value=\"");
o += R.out((R.truth(v_cur) ? R.get(v_cur, "title") : ""));
o += ("\" autofocus>\n        <div class=\"nmeta\">\n          <select name=\"message_id\" title=\"Link this note to a job you replied to\">\n            <option value=\"\">Not linked to a job</option>\n            ");
{
const l22 = R.list(R.method(c.job_names, "items"));
for (let i22 = 0; i22 < l22.length; i22++) {
const [v_mid, v_label] = l22[i22], v_loop = R.loop(i22, l22.length);
o += ("<option value=\"");
o += R.out(v_mid);
o += ("\" ");
o += R.out((R.truth(R.or(R.and(v_cur, () => ((v_mid === R.get(v_cur, "message_id")))), () => R.and(!R.truth(v_cur), () => ((v_mid === c.note_job))))) ? "selected" : undefined));
o += (">");
o += R.out(v_label);
o += ("</option>");
}
}
o += ("\n          </select>\n          <span class=\"nstatus\" id=\"note-status\">");
if (R.truth(v_cur)) {
o += ("Saved <span class=\"localtime\" data-iso=\"");
o += R.out(R.get(v_cur, "updated"));
o += ("\"></span>");
} else {
o += ("New note");
}
o += ("</span>\n          <button class=\"primary small-btn\" id=\"note-save\">Save</button>\n          ");
if (R.truth(v_cur)) {
o += ("<button class=\"small-btn\" form=\"note-delete\">Delete</button>");
}
o += ("\n        </div>\n        <textarea class=\"nbody\" name=\"body\" placeholder=\"Paste a call transcript, or write anything you want to remember\u2026\">");
o += R.out((R.truth(v_cur) ? R.get(v_cur, "body") : ""));
o += ("</textarea>\n      </form>\n      ");
if (R.truth(v_cur)) {
o += ("<form id=\"note-delete\" method=\"post\" action=\"\u0001/notes/");
o += R.out(R.get(v_cur, "id"));
o += ("/delete\" data-on-submit=\"a936042a42\"></form>");
}
o += ("\n      ");
} else {
o += ("\n      <p class=\"muted\" style=\"padding:24px\">Pick a note on the left, or click <b>+ New</b>.</p>\n      ");
}
o += ("\n    </section>\n  </div>\n  ");
}
o += ("\n\n");
if (R.truth(((c.view === "resumes")))) {
o += T["web_resumes.html"](c, R);
}
o += ("\n");
if (R.truth(((c.view === "settings")))) {
o += T["web_settings.html"](c, R);
}
o += ("\n  ");
if (R.truth(((c.view === "templates")))) {
o += ("\n  <div class=\"card\">\n    <form method=\"post\" action=\"\u0001/templates/default\" class=\"row\">\n      <label class=\"small\">New job emails use</label>\n      <select name=\"template_id\" class=\"jump\" data-on-change=\"f485601edf\">\n        ");
{
const l23 = R.list(c.templates);
for (let i23 = 0; i23 < l23.length; i23++) {
const v_t = l23[i23], v_loop = R.loop(i23, l23.length);
o += ("<option value=\"");
o += R.out(R.get(v_t, "id"));
o += ("\" ");
o += R.out((R.truth(((R.get(v_t, "id") === c.default_template))) ? "selected" : undefined));
o += (">");
o += R.out(R.get(v_t, "name"));
o += ("</option>");
}
}
o += ("\n        <option value=\"rotate\" ");
o += R.out((R.truth(((c.default_template === "rotate"))) ? "selected" : undefined));
o += (">Rotate through all templates (each new email gets the next one)</option>\n      </select>\n    </form>\n    <p class=\"muted\">You can also switch the template on any job card before you send. Placeholders you can use:\n      ");
{
const l24 = R.list(R.method(c.placeholders, "items"));
for (let i24 = 0; i24 < l24.length; i24++) {
const [v_k, v_v] = l24[i24], v_loop = R.loop(i24, l24.length);
o += ("<code>");
o += R.out(R.cat("{", v_k, "}"));
o += ("</code> ");
o += R.out(v_v);
o += R.out((R.truth(!R.truth(R.get(v_loop, "last"))) ? "; " : undefined));
}
}
o += ("</p>\n  </div>\n\n  <div class=\"card tpl\">\n    <h4>Add your own template</h4>\n    <form method=\"post\" action=\"\u0001/templates/add\">\n      <div class=\"row\"><input type=\"text\" name=\"name\" placeholder=\"Template name, e.g. Short with rate\" required></div>\n      <div class=\"row\"><textarea name=\"body\" required>Hi {recruiter_first_name},\n\nI'm interested in the {role_line} role. My resume is attached.\n\nThanks,\n{candidate_name}\n{candidate_phone}\n{candidate_email}</textarea></div>\n      <div class=\"row\"><button class=\"primary\">Add template</button></div>\n    </form>\n  </div>\n\n  ");
{
const l25 = R.list(c.templates);
for (let i25 = 0; i25 < l25.length; i25++) {
const v_t = l25[i25], v_loop = R.loop(i25, l25.length);
o += ("\n  <div class=\"card tpl\" id=\"tpl-");
o += R.out(R.get(v_t, "id"));
o += ("\">\n    ");
if (R.truth(R.get(v_t, "builtin"))) {
o += ("\n    <h4>");
o += R.out(R.get(v_t, "name"));
o += (" <span class=\"pill good\">built-in</span>");
if (R.truth(((R.get(v_t, "id") === c.default_template)))) {
o += ("<span class=\"pill good\">default</span>");
}
o += ("</h4>\n    <div class=\"row\"><textarea readonly>");
o += R.out(R.get(v_t, "body"));
o += ("</textarea></div>\n    <div class=\"row\"><form method=\"post\" action=\"\u0001/templates/");
o += R.out(R.get(v_t, "id"));
o += ("/duplicate\"><button>Duplicate to edit</button></form></div>\n    ");
} else {
o += ("\n    <h4>");
o += R.out(R.get(v_t, "name"));
o += (" <span class=\"pill warn\">yours</span>");
if (R.truth(((R.get(v_t, "id") === c.default_template)))) {
o += ("<span class=\"pill good\">default</span>");
}
o += ("</h4>\n    <form method=\"post\" action=\"\u0001/templates/");
o += R.out(R.get(v_t, "id"));
o += ("\">\n      <div class=\"row\"><input type=\"text\" name=\"name\" value=\"");
o += R.out(R.get(v_t, "name"));
o += ("\" required></div>\n      <div class=\"row\"><textarea name=\"body\" required>");
o += R.out(R.get(v_t, "body"));
o += ("</textarea></div>\n      <div class=\"row\"><button class=\"primary\">Save</button></div>\n    </form>\n    <div class=\"row\">\n      <form method=\"post\" action=\"\u0001/templates/");
o += R.out(R.get(v_t, "id"));
o += ("/duplicate\"><button>Duplicate</button></form>\n      <form method=\"post\" action=\"\u0001/templates/");
o += R.out(R.get(v_t, "id"));
o += ("/delete\" data-on-submit=\"8e77989550\"><button>Delete</button></form>\n    </div>\n    ");
}
o += ("\n  </div>\n  ");
}
}
o += ("\n  ");
}
o += ("\n\n  ");
if (R.truth(((c.view === "skipped")))) {
o += ("\n  <table id=\"skiptab\">\n    <tr><th style=\"width:34px\"><input type=\"checkbox\" id=\"skipall\" title=\"Select all\" data-on-change=\"4546eba70c\"></th><th>Job</th><th>Client</th><th>Recruiter</th><th style=\"width:90px\"></th></tr>\n    ");
{
const l26 = R.list(c.not_applying);
for (let i26 = 0; i26 < l26.length; i26++) {
const v_d = l26[i26], v_loop = R.loop(i26, l26.length);
o += ("\n    <tr data-id=\"");
o += R.out(R.get(v_d, "message_id"));
o += ("\" data-title=\"");
o += R.out(R.or(R.get(R.get(v_d, "job"), "job_title"), () => R.get(v_d, "subject")));
o += ("\"><td><input type=\"checkbox\" class=\"skipsel\" data-on-change=\"edd972aef5\"></td><td>");
o += R.out(R.or(R.get(R.get(v_d, "job"), "job_title"), () => R.get(v_d, "subject")));
o += ("</td><td>");
o += R.out(R.or(R.get(R.get(v_d, "job"), "end_client"), () => "\u2014"));
o += ("</td><td>");
o += R.out(R.get(R.get(v_d, "job"), "recruiter_name"));
o += (" ");
if (R.truth(R.get(R.get(v_d, "job"), "recruiter_company"))) {
o += ("(");
o += R.out(R.get(R.get(v_d, "job"), "recruiter_company"));
o += (")");
}
o += ("</td>\n      <td><button type=\"button\" class=\"del\" title=\"Delete it from the app. A deleted email won't be imported again; a deleted chat job can be pasted again.\" data-on-click=\"62005edb4c\">Delete</button></td></tr>\n    ");
}
}
o += ("\n    <tr id=\"skipnone\" ");
o += R.out((R.truth(R.get(c.counts, "skipped")) ? "hidden" : undefined));
o += ("><td colspan=\"5\">None yet.</td></tr>\n  </table>\n  ");
if (R.truth(((R.get(c.counts, "skipped") > R.f.length(c.not_applying))))) {
o += ("<a class=\"btn more\" href=\"\u0001/?view=skipped&n=");
o += R.out(R.add(R.f.length(c.not_applying), 200));
o += ("\">Show more (");
o += R.out((R.get(c.counts, "skipped") - R.f.length(c.not_applying)));
o += (" older)</a>");
}
o += ("\n  <div class=\"bulk\" id=\"skipbulk\">\n    <span><b id=\"nskip\">0</b> selected</span>\n    <button type=\"button\" data-on-click=\"f4d08b789d\">Clear</button>\n    <button type=\"button\" class=\"danger\" data-on-click=\"7777a092a8\">Delete selected</button>\n  </div>\n  <script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">\n  // Delete from Not applying: gone at once, with an Undo in the toast that puts them back.\n  function skipSel() {\n    const n = document.querySelectorAll(\".skipsel:checked\").length;\n    document.getElementById(\"nskip\").textContent = n; document.getElementById(\"skipbulk\").classList.toggle(\"on\", n > 0);\n  }\n  const skipAll = ");
o += R.out(R.get(c.counts, "skipped"));
o += (";\n  function skipCount() {\n    const left = skipAll - document.querySelectorAll(\"#skiptab tr[data-id][hidden]\").length;\n    document.getElementById(\"skipnone\").hidden = left > 0;\n    const n = document.querySelector('.nav a[href=\"\u0001/?view=skipped\"] .count'); if (n) n.textContent = left;\n  }\n  async function postDelete(ids, undo) {\n    const r = await fetch(\"\u0001/jobs/delete\", {method: \"POST\", headers: {\"Content-Type\": \"application/json\"}, body: JSON.stringify({ids, undo})});\n    if (!r.ok) throw new Error(\"the server said \" + r.status);\n    return (await r.json()).done;\n  }\n  async function delJobs(rows) {\n    rows = rows.filter(Boolean); if (!rows.length) return;\n    let done;\n    try { done = await postDelete(rows.map(r => r.dataset.id), false); } catch (e) { return toast(\"Couldn't delete: \" + e.message, true); }\n    const gone = rows.filter(r => done.includes(r.dataset.id));\n    gone.forEach(r => { r.hidden = true; r.querySelector(\".skipsel\").checked = false; });\n    document.getElementById(\"skipall\").checked = false; skipSel(); skipCount();\n    const t = document.createElement(\"div\"); t.className = \"toast\";\n    t.innerHTML = \"<span></span> <a href='#'>Undo</a> <button aria-label='Close'>\u2715</button>\";\n    t.firstChild.textContent = \"Deleted \" + (gone.length === 1 ? gone[0].dataset.title : gone.length + \" jobs\") + \".\";\n    t.querySelector(\"a\").onclick = async ev => {\n      ev.preventDefault(); t.remove();\n      try { await postDelete(gone.map(r => r.dataset.id), true); gone.forEach(r => r.hidden = false); skipCount(); toast(\"Undone. Back in Not applying.\"); }\n      catch (e) { toast(\"Couldn't undo: \" + e.message, true); }\n    };\n    t.lastChild.onclick = () => t.remove(); document.getElementById(\"toasts\").appendChild(t);\n    setTimeout(() => t.remove(), 10000);\n  }\n  </script>\n  ");
}
o += ("\n</main>\n  </div>\n</div>\n<div id=\"toasts\"><button type=\"button\" id=\"totop\" data-on-click=\"8fa63494cf\" hidden>\u2191 Back to top</button></div>\n<div class=\"pal-bg\" id=\"palBg\" hidden data-on-click=\"4c8277a262\">\n  <div class=\"pal\">\n    <input id=\"palIn\" placeholder=\"Type a company, recruiter, phone number or a command\u2026\" autocomplete=\"off\">\n    <div class=\"pal-list\" id=\"palList\">\n      <div class=\"pal-grp\">Actions</div>\n      <a class=\"pal-it\" data-t=\"add chat google paste job description jd new\" data-run=\"chat\">Add a job from chat (paste the description)</a>\n      <a class=\"pal-it\" data-t=\"check gmail refresh new\" data-run=\"gmail\">Check Gmail for new jobs</a>\n      ");
if (R.truth((R.has(["review", "chat"], c.view)))) {
o += ("<a class=\"pal-it\" data-t=\"apply send all 90 strong bulk\" data-run=\"strong\">");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "Apply" : "Draft"));
o += (" to every job with 90%+ match</a>");
}
o += ("\n      <a class=\"pal-it\" data-t=\"note call transcript write\" href=\"\u0001/?view=notes&note=new\">Write a new note</a>\n      <a class=\"pal-it\" data-t=\"upload resume\" href=\"\u0001/?view=resumes\">See your resumes</a>\n      <div class=\"pal-grp\">Go to</div>\n      ");
{
const l27 = R.list([["", "From email"], ["chat", "From chat"], ["sent", "Sent"], ["submissions", "Submissions"], ["notes", "Notes"], ["resumes", "Resumes"], ["templates", "Reply templates"], ["skipped", "Not applying"], ["settings", "Settings"]]);
for (let i27 = 0; i27 < l27.length; i27++) {
const [v_v, v_label] = l27[i27], v_loop = R.loop(i27, l27.length);
o += ("\n      <a class=\"pal-it\" data-t=\"go ");
o += R.out(R.f.lower(v_label));
o += ("\" href=\"\u0001/");
o += R.out((R.truth(v_v) ? R.cat("?view=", v_v) : undefined));
o += ("\">");
o += R.out(v_label);
o += ("</a>");
}
}
o += ("\n      <div class=\"pal-none\" id=\"palNone\" hidden>Nothing matches.</div>\n    </div>\n    <div class=\"pal-ft\"><span><kbd>\u2191</kbd> <kbd>\u2193</kbd> move</span><span><kbd>\u21b5</kbd> open</span><span><kbd>esc</kbd> close</span></div>\n  </div>\n</div>\n<div class=\"pal-bg\" id=\"chatBg\" hidden data-on-click=\"e5623b26ce\">\n  <form class=\"chatbox\" method=\"post\" action=\"\u0001/chat/add\" data-on-submit=\"b44ce07fd4\">\n    <div class=\"chat-h\"><b>Add a job from chat</b><span class=\"muted\">Paste the whole job description. The app finds the details and the email address to apply to, picks your best resume and writes the email.</span></div>\n    <textarea name=\"text\" id=\"chatText\" required placeholder=\"Paste the job description here\u2026\"></textarea>\n    <div class=\"row\" style=\"margin-top:10px\">\n      <input type=\"text\" name=\"shared_by\" id=\"chatBy\" list=\"sharers\" placeholder=\"Shared by (name or email for Cc)\" style=\"max-width:300px\">\n      <datalist id=\"sharers\">");
{
const l28 = R.list(c.sharers);
for (let i28 = 0; i28 < l28.length; i28++) {
const v_n = l28[i28], v_loop = R.loop(i28, l28.length);
o += ("<option value=\"");
o += R.out(v_n);
o += ("\">");
}
}
o += ("</datalist>\n      <span class=\"spacer\"></span>\n      <button type=\"button\" class=\"ghost\" data-on-click=\"da74f0a45f\">Cancel</button>\n      <button class=\"primary\">Add to review</button>\n    </div>\n    <div class=\"chat-tip\">\n      <b>Faster:</b> drag this button to your bookmarks bar\n      <a class=\"bm\" href=\"javascript:(()=&gt;{let t=&#x27;&#x27;,d=null,by=&#x27;&#x27;;const g=w=&gt;{try{const s=w.getSelection(),x=s.toString();if(x.trim().length&gt;t.length){t=x;d={w,s}}}catch(e){}};g(window);document.querySelectorAll(&#x27;iframe&#x27;).forEach(f=&gt;{try{g(f.contentWindow)}catch(e){}});try{const a=d.s.getRangeAt(0).startContainer,els=[...d.w.document.querySelectorAll(&#x27;[data-member-id],[data-name],[data-hovercard-id]&#x27;)].filter(e=&gt;e.contains(a)||(a.compareDocumentPosition(e)&amp;2));for(let i=els.length-1;i&gt;=0;i--){const n=(els[i].getAttribute(&#x27;data-name&#x27;)||els[i].textContent||&#x27;&#x27;).trim();if(n&amp;&amp;n.length&lt;60&amp;&amp;!n.includes(&#x27;@&#x27;)&amp;&amp;/[A-Za-z]/.test(n)){by=n;break}}}catch(e){}window.open(&#x27;\u0001\u0001/chat/quick#chat=&#x27;+encodeURIComponent(t.trim())+&#x27;&amp;by=&#x27;+encodeURIComponent(by),&#x27;jobreplies_add&#x27;,&#x27;width=440,height=230,left=&#x27;+(screen.availWidth-470)+&#x27;,top=80&#x27;)})()\" data-on-click=\"63a56e0edf\">Send to Start-Chey-Bey</a>\n      Then in Google Chat, select the job description and click it. This box opens with the text already filled in.\n      <div class=\"bm-alt\">Keep this tab open while you use it: the jobs are saved from here.</div>\n      <div class=\"bm-alt\">Quicker: <a href=\"../extension.html\" target=\"_blank\">get the Chrome extension</a> and add a job with one shortcut.</div>\n      <div class=\"bm-alt\">Dragging doesn't work? <button type=\"button\" class=\"small-btn\" data-on-click=\"ec65daff6d\">Copy bookmark</button>\n        then right-click the bookmarks bar, choose <b>Add page\u2026</b>, name it <b>Send to Start-Chey-Bey</b>, paste into <b>URL</b> and click <b>Save</b>.</div>\n    </div>\n  </form>\n</div>\n<div class=\"undo\" id=\"undo\"><span id=\"undoMsg\"></span><button type=\"button\" data-on-click=\"bfd045722a\">Undo</button><i id=\"undoBar\"></i></div>\n<form id=\"gmail-form\" method=\"post\" action=\"\u0001/process\" hidden></form>\n<div id=\"rpanel\" hidden>\n  <div class=\"grip\" title=\"Drag to resize\" data-on-mousedown=\"68816bb105\" data-on-dblclick=\"4507e11631\"></div>\n  <div class=\"bar\"><b id=\"rpanel-name\"></b><a id=\"rpanel-download\" class=\"muted\" href=\"#\">Download</a><button type=\"button\" data-on-click=\"f421cde3b9\">\u2715 Close</button></div>\n  <iframe id=\"rpanel-frame\" title=\"Resume\"></iframe>\n</div>\n<script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">\n// Resumes page: upload many files or a whole folder (picker or drag-and-drop), one at a time with progress.\n(function () {\n  const drop = document.getElementById(\"rs-drop\");\n  if (!drop) return;\n  const OK = /\\.(docx|pdf)$/i;\n  const hidden = path => path.split(\"/\").some(part => part.startsWith(\".\") || part.startsWith(\"~$\") || part === \"__MACOSX\");\n  // Walk a dropped folder (and its subfolders) into a flat list of {file, path}.\n  async function walk(entry, out) {\n    if (entry.isFile) {\n      out.push(await new Promise(res => entry.file(f => res({file: f, path: entry.fullPath.replace(/^\\//, \"\")}), () => res(null))));\n    } else if (entry.isDirectory) {\n      const reader = entry.createReader();\n      for (;;) {\n        const batch = await new Promise(res => reader.readEntries(res, () => res([])));\n        if (!batch.length) break;\n        for (const e of batch) await walk(e, out);\n      }\n    }\n  }\n  async function upload(items) {\n    items = items.filter(Boolean);\n    const use = items.filter(i => OK.test(i.path) && !hidden(i.path));\n    let ignored = items.length - use.length;\n    const name = document.getElementById(\"rs-name\").value.trim();\n    const box = document.getElementById(\"rs-progress\"), fill = document.getElementById(\"rs-bar-fill\"),\n          status = document.getElementById(\"rs-status\"), log = document.getElementById(\"rs-log\");\n    if (!use.length) { toast(\"No .docx or .pdf files found\" + (ignored ? \" (\" + ignored + \" other file(s) skipped).\" : \".\"), true); return; }\n    box.hidden = false; log.innerHTML = \"\"; fill.style.width = \"0\";\n    let added = 0, skipped = 0, failed = 0;\n    for (let i = 0; i < use.length; i++) {\n      status.textContent = \"Uploading \" + (i + 1) + \" of \" + use.length + \": \" + use[i].path;\n      const fd = new FormData();\n      fd.append(\"file\", use[i].file, use[i].file.name);\n      if (use.length === 1 && name) fd.append(\"name\", name);\n      let r;\n      try { r = await (await fetch(\"\u0001/resumes/upload-one\", {method: \"POST\", body: fd})).json(); }\n      catch (e) { r = {status: \"failed\", reason: \"couldn't reach the app\"}; }\n      if (r.status === \"added\") added++; else if (r.status === \"skipped\") skipped++; else failed++;\n      const li = document.createElement(\"li\"); li.className = r.status;\n      li.textContent = (r.status === \"added\" ? \"Added \" + r.name : (r.status === \"skipped\" ? \"Skipped \" : \"Failed \") + use[i].path + \": \" + r.reason);\n      log.appendChild(li);\n      fill.style.width = Math.round((i + 1) / use.length * 100) + \"%\";\n    }\n    let changed = 0;\n    if (added) {\n      status.textContent = \"Re-checking waiting jobs against all resumes\u2026\";\n      try { changed = (await (await fetch(\"\u0001/resumes/rescore\", {method: \"POST\"})).json()).changed || 0; } catch (e) {}\n    }\n    const parts = [added + \" added\"];\n    if (skipped + ignored) parts.push((skipped + ignored) + \" skipped\");\n    if (failed) parts.push(failed + \" failed\");\n    let summary = parts.join(\", \") + \".\" + (changed ? \" \" + changed + \" waiting job(s) now use a better resume.\" : \"\");\n    status.textContent = summary;\n    if (added) setTimeout(() => { location.href = \"\u0001/?\" + new URLSearchParams({view: \"resumes\", info: summary}); }, failed || skipped ? 2500 : 600);\n  }\n  const fromInput = input => upload([...input.files].map(f => ({file: f, path: f.webkitRelativePath || f.name})));\n  document.getElementById(\"rs-files\").onchange = e => fromInput(e.target);\n  document.getElementById(\"rs-folder\").onchange = e => fromInput(e.target);\n  [\"dragenter\", \"dragover\"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add(\"over\"); }));\n  [\"dragleave\", \"drop\"].forEach(t => drop.addEventListener(t, () => drop.classList.remove(\"over\")));\n  drop.addEventListener(\"drop\", async e => {\n    e.preventDefault();\n    const entries = [...e.dataTransfer.items].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);\n    const out = [];\n    if (entries.length) { for (const en of entries) await walk(en, out); }\n    else [...e.dataTransfer.files].forEach(f => out.push({file: f, path: f.name}));\n    upload(out);\n  });\n})();\n// Messages after an action show as a toast in the corner instead of a banner, then the address is tidied.\n(function () {\n  const q = new URLSearchParams(location.search), box = document.getElementById(\"toasts\");\n  function toast(text, err) {\n    const t = document.createElement(\"div\"); t.className = \"toast\" + (err ? \" err\" : \"\");\n    t.innerHTML = \"<span></span><button aria-label='Close'>\u2715</button>\"; t.firstChild.textContent = text;\n    t.lastChild.onclick = () => t.remove(); box.appendChild(t);\n    if (!err) setTimeout(() => t.remove(), 6000);\n  }\n  window.toast = toast;\n  if (q.get(\"info\")) toast(q.get(\"info\"));\n  if (q.get(\"error\")) toast(q.get(\"error\"), true);\n  if (q.has(\"info\") || q.has(\"error\")) { q.delete(\"info\"); q.delete(\"error\"); history.replaceState(null, \"\", location.pathname + (q.toString() ? \"?\" + q : \"\") + location.hash); }\n})();\n// \"Back to top\" shows once the page is scrolled down.\n{\n  const b = document.getElementById(\"totop\"), look = () => { b.hidden = scrollY < 400; };\n  addEventListener(\"scroll\", look, {passive: true}); look();\n}\n// Dark mode: follows the computer's setting until the Light/Dark button is used, then remembers the choice (colours: light-dark() in app.css).\nconst isDark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === \"dark\" : matchMedia(\"(prefers-color-scheme: dark)\").matches;\nfunction toggleTheme() {\n  const theme = isDark() ? \"light\" : \"dark\";\n  localStorage.setItem(\"theme\", theme);\n  document.documentElement.dataset.theme = parent.document.documentElement.dataset.theme = theme;  // the bar above the app too\n  document.querySelector(\".theme-toggle\").setAttribute(\"aria-pressed\", String(isDark()));\n}\ndocument.querySelector(\".theme-toggle\").setAttribute(\"aria-pressed\", String(isDark()));\n// Sidebar collapses to an icon rail (toggle at its bottom, or \u2318\\ / Ctrl+\\ / [). The choice is remembered.\nfunction toggleSidebar(force) {\n  const html = document.documentElement;\n  const on = html.classList.toggle(\"side-collapsed\", force);\n  localStorage.setItem(\"sideCollapsed\", on ? \"1\" : \"0\");\n  const b = document.querySelector(\".side-toggle\");\n  b.setAttribute(\"aria-label\", on ? \"Expand sidebar\" : \"Collapse sidebar\");\n  b.setAttribute(\"aria-expanded\", String(!on));\n}\ndocument.addEventListener(\"keydown\", e => {\n  const typing = e.target.closest && e.target.closest(\"input, textarea, select, [contenteditable]\");\n  if ((e.metaKey || e.ctrlKey) && e.key === \"\\\\\") { e.preventDefault(); toggleSidebar(); }\n  else if (e.key === \"[\" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) toggleSidebar();\n});\ndocument.querySelector(\".side-toggle\").setAttribute(\"aria-expanded\", String(!document.documentElement.classList.contains(\"side-collapsed\")));\n// Resumes open in a panel on the right, so the job stays visible on the left. Drag its left edge to resize\n// (double-click resets); the width is remembered. The job cards reflow to whatever width is left.\nfunction sizeResume(px) {\n  const root = document.documentElement.style;\n  if (!px) { root.removeProperty(\"--rpanel-w\"); localStorage.removeItem(\"rpanelW\"); return; }\n  px = Math.round(Math.max(320, Math.min(px, innerWidth - document.querySelector(\".sidebar\").offsetWidth - 380)));\n  root.setProperty(\"--rpanel-w\", px + \"px\"); localStorage.setItem(\"rpanelW\", px);\n}\nif (localStorage.getItem(\"rpanelW\")) sizeResume(+localStorage.getItem(\"rpanelW\"));\nfunction dragResume(e) {\n  e.preventDefault(); document.body.classList.add(\"resizing\");\n  const move = ev => sizeResume(innerWidth - ev.clientX);\n  addEventListener(\"mousemove\", move);\n  addEventListener(\"mouseup\", () => { removeEventListener(\"mousemove\", move); document.body.classList.remove(\"resizing\"); }, { once: true });\n}\nfunction openResume(id, name) {\n  const enc = encodeURIComponent(id);\n  document.getElementById(\"rpanel-name\").textContent = name;\n  document.getElementById(\"rpanel-download\").href = \"\u0001/resumes/\" + enc + \"/file\";\n  document.getElementById(\"rpanel-frame\").src = \"\u0001/resumes/\" + enc + \"/view\";\n  document.getElementById(\"rpanel\").hidden = false;\n  document.body.classList.add(\"split\");\n}\nfunction closeResume() {\n  document.getElementById(\"rpanel\").hidden = true;\n  document.getElementById(\"rpanel-frame\").src = \"about:blank\";\n  document.body.classList.remove(\"split\");\n}\ndocument.addEventListener(\"click\", e => {\n  const a = e.target.closest(\"a.resume-link\");\n  if (a) { e.preventDefault(); openResume(a.dataset.id, a.dataset.name); }\n});\ndocument.addEventListener(\"keydown\", e => { if (e.key === \"Escape\") closeResume(); });\n// Excel and Google Sheets run a pasted cell that starts with = + - or @ as a formula. A recruiter could hide one in a name\n// or a job title, so those cells get a ' in front, which means \"this is text\". Phone numbers like +1 (469) 555-0142 stay as they are.\nconst asCell = v => /^\\s*[=+@-]/.test(v) && !/^\\s*[+-]?[\\d\\s().-]+$/.test(v) ? \"'\" + v : v;\n// Instant search. Phone numbers match on digits only, so \"(469) 555-0142\" is found by typing 4695550142.\nfunction rowText(el) {\n  if (el.dataset.search !== undefined) return el.dataset.search;\n  return [...el.querySelectorAll(\"input:not([type=checkbox]), select\")].map(i => i.value).join(\" | \");\n}\nlet searchTimer;\nfunction filterRows(q) {\n  if (LIST) { clearTimeout(searchTimer); searchTimer = setTimeout(relist, 150); return; }  // Sent: the app looks through every reply, also the ones not shown\n  q = q.trim().toLowerCase();\n  const qDigits = q.replace(/\\D/g, \"\");\n  const words = q.split(/\\s+/).filter(Boolean);\n  let shown = 0, total = 0;\n  document.querySelectorAll(\".hit\").forEach(el => {\n    const out = el.classList.contains(\"dout\");  // outside the date filter: not counted\n    if (!out) total++;\n    const text = rowText(el).toLowerCase();\n    const digits = text.split(\"|\").map(x => x.replace(/\\D/g, \"\")).join(\"|\");\n    const ok = !q || words.every(w => text.includes(w)) || (qDigits.length >= 3 && qDigits.length === q.replace(/[\\s().+-]/g, \"\").length && digits.includes(qDigits));\n    el.hidden = !ok;\n    if (ok && !out) shown++;\n  });\n  const c = document.getElementById(\"search-count\");\n  if (c) c.textContent = q ? `${shown} of ${total} match` : \"\";\n}\n// ---------- Submissions: copy for Excel, pick rows, and arrange columns ----------\n// The column layout (order, names, hidden, widths) is saved on the server, which also rewrites the Excel sheet\n// in that order. Hiding, moving and resizing happen in place; adding, renaming or removing a column reloads.\nconst SUB = (() => {\n  const el = document.getElementById(\"sub-layout\");\n  return el ? JSON.parse(el.textContent) : null;\n})();\nlet subDirty = false;\nfunction subTable() { return document.getElementById(\"subs\"); }\nfunction subCols(visibleOnly) { return SUB.columns.filter(c => !visibleOnly || !c.hidden); }\nfunction subWidth(c) { return c.width || SUB.widths[c.key] || 170; }\nfunction applySubLayout() {\n  const t = subTable(); if (!t) return;\n  for (const tr of t.rows) {\n    const cells = Object.fromEntries([...tr.cells].filter(td => td.dataset.col).map(td => [td.dataset.col, td]));\n    const last = tr.cells[tr.cells.length - 1];\n    for (const c of SUB.columns) {\n      const td = cells[c.key]; if (!td) continue;\n      tr.insertBefore(td, last); td.hidden = c.hidden;\n      if (td.tagName === \"TH\") { td.style.width = subWidth(c) + \"px\"; td.querySelector(\".lbl\").textContent = c.label; }\n    }\n  }\n  t.style.width = (36 + 170 + subCols(true).reduce((n, c) => n + subWidth(c), 0)) + \"px\";\n  renderColList();\n}\nlet subSaveTimer;\nfunction saveSubLayout(reload) {\n  clearTimeout(subSaveTimer);\n  const go = async () => {\n    try {\n      const r = await fetch(\"\u0001/submissions/layout\", {method: \"POST\", headers: {\"Content-Type\": \"application/json\"},\n                                                   body: JSON.stringify({columns: SUB.columns})});\n      const res = await r.json();\n      if (!r.ok) throw new Error(res.error || \"Couldn't save the columns\");\n      SUB.columns = res.columns;\n      if (reload) location.reload();\n    } catch (e) { toast(e.message, true); }\n  };\n  if (reload) return go();\n  subSaveTimer = setTimeout(go, 400);  // resizing and dragging send one save, not dozens\n}\nfunction needsReload() {\n  return !subDirty || confirm(\"You have unsaved edits in the table. Changing columns reloads the page and loses them. Continue?\");\n}\nfunction moveSubCol(key, beforeKey) {\n  if (key === beforeKey) return;\n  const cols = SUB.columns, from = cols.findIndex(c => c.key === key);\n  const [col] = cols.splice(from, 1);\n  const to = beforeKey ? cols.findIndex(c => c.key === beforeKey) : cols.length;\n  cols.splice(to < 0 ? cols.length : to, 0, col);\n  applySubLayout(); saveSubLayout();\n}\nfunction renderColList() {\n  const ul = document.getElementById(\"col-list\"); if (!ul) return;\n  ul.innerHTML = \"\";\n  for (const c of SUB.columns) {\n    const li = document.createElement(\"li\");\n    li.draggable = true; li.dataset.key = c.key;\n    li.innerHTML = '<span class=\"grip\" title=\"Drag to reorder\">\u283f</span><input type=\"checkbox\"><span class=\"cname\"></span>';\n    const box = li.querySelector(\"input\"); box.checked = !c.hidden;\n    box.title = c.hidden ? \"Show this column\" : \"Hide this column\";\n    box.onchange = () => { c.hidden = !box.checked; applySubLayout(); saveSubLayout(); };\n    const name = li.querySelector(\".cname\");\n    if (c.custom) {\n      name.innerHTML = '<input class=\"rename\"><button type=\"button\" class=\"del\" title=\"Remove this column and its values\">\u2715</button>';\n      const inp = name.querySelector(\"input\"); inp.value = c.label;\n      inp.onchange = () => { const v = inp.value.trim(); if (!v) { inp.value = c.label; return; } c.label = v; applySubLayout(); saveSubLayout(); };\n      name.querySelector(\".del\").onclick = () => {\n        if (!confirm(`Remove the \"${c.label}\" column? Its values in every row are deleted too.`) || !needsReload()) return;\n        SUB.columns = SUB.columns.filter(x => x.key !== c.key); saveSubLayout(true);\n      };\n    } else name.textContent = c.label;\n    ul.appendChild(li);\n  }\n}\nfunction addSubColumn(label) {\n  label = label.trim(); if (!label || !needsReload()) return;\n  const key = \"c_\" + [...crypto.getRandomValues(new Uint8Array(4))].map(b => b.toString(16).padStart(2, \"0\")).join(\"\");\n  SUB.columns.push({key, label, custom: true, hidden: false, width: null});\n  saveSubLayout(true);\n}\nfunction resetSubLayout() {\n  const custom = SUB.columns.filter(c => c.custom);\n  if (custom.length && !confirm(`Reset removes your ${custom.length} added column(s) and their values. Continue?`)) return;\n  if (!needsReload()) return;\n  SUB.columns = []; saveSubLayout(true);  // the server puts the ten default columns back\n}\n// Drag and drop: column headers, and the list in the Columns menu.\n(function () {\n  if (!SUB) return;\n  let dragKey = null;\n  const dropKey = (e, sel) => {\n    const target = e.target.closest(sel); if (!target || !dragKey) return undefined;\n    const r = target.getBoundingClientRect();\n    const after = sel === \"li\" ? e.clientY > r.top + r.height / 2 : e.clientX > r.left + r.width / 2;\n    const keys = SUB.columns.map(c => c.key), i = keys.indexOf(target.dataset.key || target.dataset.col);\n    return after ? keys[i + 1] || null : keys[i];\n  };\n  for (const [root, sel] of [[subTable().tHead, \"th[data-col]\"], [document.getElementById(\"col-list\"), \"li\"]]) {\n    root.addEventListener(\"dragstart\", e => {\n      const it = e.target.closest(sel); if (!it) return;\n      dragKey = it.dataset.key || it.dataset.col; it.classList.add(\"dragging\");\n      e.dataTransfer.effectAllowed = \"move\"; e.dataTransfer.setData(\"text/plain\", dragKey);\n    });\n    root.addEventListener(\"dragover\", e => { if (dragKey && e.target.closest(sel)) e.preventDefault(); });\n    root.addEventListener(\"drop\", e => {\n      const before = dropKey(e, sel); if (before === undefined) return;\n      e.preventDefault(); moveSubCol(dragKey, before);\n    });\n    root.addEventListener(\"dragend\", () => { dragKey = null; root.querySelectorAll(\".dragging\").forEach(x => x.classList.remove(\"dragging\")); });\n  }\n  // Resize: drag a header's right edge; double-click it to go back to the default width.\n  subTable().tHead.addEventListener(\"mousedown\", e => {\n    if (!e.target.classList.contains(\"rz\")) return;\n    e.preventDefault();\n    const th = e.target.parentNode, c = SUB.columns.find(x => x.key === th.dataset.col);\n    const x0 = e.clientX, w0 = th.getBoundingClientRect().width;\n    th.draggable = false; document.body.classList.add(\"resizing\");\n    const move = ev => { c.width = Math.round(Math.max(60, Math.min(900, w0 + ev.clientX - x0))); applySubLayout(); };\n    addEventListener(\"mousemove\", move);\n    addEventListener(\"mouseup\", () => {\n      removeEventListener(\"mousemove\", move); th.draggable = true; document.body.classList.remove(\"resizing\"); saveSubLayout();\n    }, {once: true});\n  });\n  subTable().tHead.addEventListener(\"dblclick\", e => {\n    if (!e.target.classList.contains(\"rz\")) return;\n    SUB.columns.find(x => x.key === e.target.parentNode.dataset.col).width = null; applySubLayout(); saveSubLayout();\n  });\n  // Long values: the full text shows on hover, and edits mark the page as having unsaved changes.\n  subTable().addEventListener(\"input\", e => {\n    if (e.target.matches(\"input:not([type=checkbox])\")) { e.target.title = e.target.value; subDirty = true; }\n  });\n  subTable().addEventListener(\"submit\", () => { subDirty = false; }, true);\n  document.addEventListener(\"click\", e => {  // close the Columns menu on a click outside it\n    const m = document.getElementById(\"colmenu\"); if (m.open && !m.contains(e.target)) m.open = false;\n  });\n  applySubLayout();\n})();\nfunction subRowsSelected() { return [...document.querySelectorAll(\"#subs tbody tr\")].filter(tr => tr.querySelector(\".rowsel\").checked); }\nfunction subSelectAll(on) {\n  document.querySelectorAll(\"#subs tbody tr\").forEach(tr => { if (vis(tr) || !on) tr.querySelector(\".rowsel\").checked = on; });\n  subSelCount();\n}\nfunction subSelCount() {\n  const btn = document.getElementById(\"copy-xl\"); if (!btn) return;\n  const n = subRowsSelected().length, shown = [...document.querySelectorAll(\"#subs tbody tr\")].filter(vis);\n  btn.querySelector(\"span\").textContent = n ? `Copy ${n} selected for Excel` : \"Copy for Excel\";\n  document.getElementById(\"sel-clear\").hidden = !n;\n  const all = document.getElementById(\"sel-all\");\n  all.checked = shown.length > 0 && shown.every(tr => tr.querySelector(\".rowsel\").checked);\n  all.indeterminate = !all.checked && shown.some(tr => tr.querySelector(\".rowsel\").checked);\n}\n// Copy as tab-separated text with a header row, plus an HTML table. Excel and Google Sheets use the HTML one\n// (a value with line breaks stays in one cell, and numbers like phone numbers or IDs stay as typed);\n// plain-text editors get the TSV, where tabs, line breaks and quotes are quoted the way Excel expects.\nfunction subCellValue(tr, key) {\n  const td = tr.querySelector(`td[data-col=\"${key}\"]`); if (!td) return \"\";\n  const inp = td.querySelector(\"input\");\n  return (inp ? inp.value : td.textContent).trim();\n}\nasync function copySubs() {\n  let rows = subRowsSelected();\n  const picked = rows.length > 0;\n  if (!picked) rows = [...document.querySelectorAll(\"#subs tbody tr\")].filter(vis);\n  if (!rows.length) { toast(\"No rows to copy. Clear the search or the date filter to see them.\", true); return; }\n  const cols = subCols(true);\n  const grid = [cols.map(c => c.label), ...rows.map(tr => cols.map(c => asCell(subCellValue(tr, c.key))))];\n  const tsvCell = v => { v = v.replace(/\\r\\n?/g, \"\\n\"); return /[\\t\\n\"]/.test(v) ? '\"' + v.replace(/\"/g, '\"\"') + '\"' : v; };\n  const tsv = grid.map(r => r.map(tsvCell).join(\"\\t\")).join(\"\\r\\n\");\n  const esc = v => v.replace(/&/g, \"&amp;\").replace(/</g, \"&lt;\").replace(/>/g, \"&gt;\").replace(/\\n/g, '<br style=\"mso-data-placement:same-cell\">');\n  const text = c => c.key === \"date\" ? \"\" : ' style=\"mso-number-format:\\'\\\\@\\'\"';\n  const html = '<meta charset=\"utf-8\"><table><thead><tr>' + grid[0].map(h => `<th>${esc(h)}</th>`).join(\"\") + \"</tr></thead><tbody>\"\n    + grid.slice(1).map(r => \"<tr>\" + r.map((v, i) => `<td${text(cols[i])}>${esc(v)}</td>`).join(\"\") + \"</tr>\").join(\"\") + \"</tbody></table>\";\n  try {\n    if (window.ClipboardItem) {\n      await navigator.clipboard.write([new ClipboardItem({\"text/plain\": new Blob([tsv], {type: \"text/plain\"}),\n                                                          \"text/html\": new Blob([html], {type: \"text/html\"})})]);\n    } else await navigator.clipboard.writeText(tsv);\n  } catch (e) {\n    const ta = document.createElement(\"textarea\"); ta.value = tsv; document.body.appendChild(ta); ta.select();\n    const ok = document.execCommand(\"copy\"); ta.remove();\n    if (!ok) { toast(\"Couldn't reach the clipboard: \" + e.message, true); return; }\n  }\n  toast(`Copied ${rows.length} ${picked ? \"selected \" : \"\"}row${rows.length > 1 ? \"s\" : \"\"} \u00d7 ${cols.length} columns with headers. Paste into Excel or Google Sheets.`);\n}\n// Notes autosave: a second after you stop typing, the note is saved without reloading the page.\n(function () {\n  const box = document.querySelector(\".notes\");  // fill the window below the header, whatever its height\n  if (box) {\n    const fit = () => { box.style.height = Math.max(380, innerHeight - box.getBoundingClientRect().top - window.scrollY - 16) + \"px\"; };\n    fit(); addEventListener(\"resize\", fit);\n  }\n  const form = document.getElementById(\"note-form\");\n  if (!form) return;\n  const status = document.getElementById(\"note-status\");\n  let timer = null, saving = false, again = false;\n  async function save() {\n    if (saving) { again = true; return; }\n    const data = new FormData(form);\n    if (!data.get(\"title\").trim() && !data.get(\"body\").trim()) { status.textContent = \"New note\"; return; }\n    saving = true; status.textContent = \"Saving\u2026\";\n    try {\n      const r = await fetch(form.action, {method: \"POST\", body: new URLSearchParams(data), headers: {\"X-Requested-With\": \"fetch\"}});\n      const res = await r.json();\n      if (!r.ok) throw new Error(res.error || \"Couldn't save\");\n      if (!form.action.match(/\\/notes\\/\\d+$/)) {  // first save of a new note\n        form.action = \"\u0001/notes/\" + res.id;\n        history.replaceState(null, \"\", \"\u0001/?view=notes&note=\" + res.id);\n        const item = document.createElement(\"a\");\n        item.className = \"nitem hit on\"; item.href = \"\u0001/?view=notes&note=\" + res.id;\n        item.innerHTML = '<span class=\"nt\" id=\"list-title\"></span><span class=\"nm\">Just now</span><span class=\"ns\"></span>';\n        document.querySelectorAll(\".nitem.on\").forEach(x => x.classList.remove(\"on\"));\n        document.querySelector(\".nbar\").after(item);\n      }\n      const t = document.getElementById(\"list-title\");\n      if (t) { t.textContent = data.get(\"title\").trim() || \"Untitled note\"; t.parentElement.querySelector(\".ns\").textContent = data.get(\"body\").slice(0, 80); }\n      status.textContent = \"Saved \" + new Date().toLocaleTimeString([], {hour: \"numeric\", minute: \"2-digit\"});\n    } catch (e) { status.textContent = \"Not saved: \" + e.message; }\n    saving = false;\n    if (again) { again = false; save(); }\n  }\n  form.addEventListener(\"input\", () => { status.textContent = \"Unsaved changes\"; clearTimeout(timer); timer = setTimeout(save, 1000); });\n  form.addEventListener(\"change\", () => { clearTimeout(timer); save(); });\n  form.addEventListener(\"submit\", e => { e.preventDefault(); clearTimeout(timer); save(); });\n  window.addEventListener(\"beforeunload\", e => { if (status.textContent === \"Unsaved changes\") { save(); } });\n  document.addEventListener(\"keydown\", e => { if ((e.metaKey || e.ctrlKey) && e.key === \"s\") { e.preventDefault(); clearTimeout(timer); save(); } });\n})();\nfunction toggleDetails(a) {\n  const row = a.closest(\"tbody\").querySelector(\"tr.details\");\n  row.hidden = !row.hidden;\n  a.textContent = row.hidden ? \"\u25b8 Show details\" : \"\u25be Hide details\";\n}\ndocument.addEventListener(\"keydown\", e => {\n  const s = document.getElementById(\"search\");\n  if (s && e.key === \"/\" && ![\"INPUT\", \"TEXTAREA\", \"SELECT\"].includes(document.activeElement.tagName)) { e.preventDefault(); s.focus(); }\n});\nasync function useTemplate(id, sel) {\n  const status = document.getElementById(\"ts-\" + id);\n  status.textContent = \"Updating\u2026\";\n  const r = await fetch(\"\u0001/item/\" + id + \"/template\", {method: \"POST\", body: new URLSearchParams({template_id: sel.value})});\n  const data = await r.json();\n  if (r.ok) { document.getElementById(\"b-\" + id).value = data.body; autoSize(document.getElementById(\"b-\" + id)); status.textContent = \"Reply updated\"; }\n  else { status.textContent = data.error || \"Could not switch template\"; }\n  setTimeout(() => status.textContent = \"\", 2000);\n}\nfunction paintTimes(box) {\n  box.querySelectorAll(\".localtime\").forEach(el => {\n    const d = new Date(el.dataset.iso);\n    if (!isNaN(d)) el.textContent = el.classList.contains(\"short\") ? d.toLocaleDateString([], {month: \"short\", day: \"numeric\"}) : d.toLocaleString([], {dateStyle: \"medium\", timeStyle: \"short\"});\n  });\n}\npaintTimes(document);\n// The tailor prompt holds your whole resume, so it isn't put in every card (that made the page several MB).\n// It's fetched when the pointer reaches the button, so the click can copy it right away.\nconst prompts = {}, promptText = {};\nfunction loadPrompt(id) {\n  return prompts[id] || (prompts[id] = fetch(\"\u0001/item/\" + id + \"/prompt\").then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })\n    .then(t => promptText[id] = t, e => { delete prompts[id]; throw e; }));\n}\nfunction copyPrompt(id, btn) {\n  if (promptText[id] != null) return copyText(promptText[id], btn, \"Prompt copied\");  // usually already here\n  const text = loadPrompt(id), done = () => { const t = btn.innerHTML; btn.textContent = \"Prompt copied\"; setTimeout(() => btn.innerHTML = t, 1500); };\n  // ClipboardItem with a promise keeps Safari happy while the text is still loading; otherwise copy once it arrives.\n  const viaItem = window.ClipboardItem && navigator.clipboard.write\n    ? navigator.clipboard.write([new ClipboardItem({\"text/plain\": text.then(t => new Blob([t], {type: \"text/plain\"}))})])\n    : Promise.reject();\n  viaItem.catch(() => text.then(t => navigator.clipboard.writeText(t))).then(done, () => toast(\"Couldn't copy the prompt. Try again.\", true));\n}\nfunction copyText(text, btn, done) {\n  navigator.clipboard.writeText(text).then(() => {\n    const t = btn.innerHTML; btn.textContent = done || \"Copied\"; setTimeout(() => btn.innerHTML = t, 1500);\n  });\n}\n// ---------- Add from chat ----------\nfunction openChat(text) { chatBg.hidden = false; chatText.value = text || chatText.value; chatText.focus(); }\nfunction closeChat() { chatBg.hidden = true; }\ndocument.addEventListener(\"keydown\", e => { if (e.key === \"Escape\" && !chatBg.hidden) closeChat(); });\n// The bookmark adds a job in a small window and announces it here, so this tab shows it without a new tab.\nconst jrChannel = new BroadcastChannel(\"jobreplies\");\njrChannel.onmessage = e => {\n  const m = e.data || {};\n  if (m.type !== \"added\" && m.type !== \"exists\") return;\n  jrChannel.postMessage({type: \"here\"});\n  jrShow(m);\n};\n// Also called by the \"Send to Start-Chey-Bey\" Chrome button after it switches to this tab.\nwindow.jrShow = m => {\n  const view = m.status === \"rejected\" ? \"skipped\" : (m.status === \"sent\" || m.status === \"drafted\") ? \"sent\" : \"\";\n  const go = () => { location.href = \"\u0001/?\" + new URLSearchParams({info: m.info, view: view || \"chat\"}) + (m.id && !view ? \"#job-\" + m.id : \"\"); };\n  // Reload straight away unless you're in the middle of something here; then just offer a link.\n  const busy = document.querySelector(\"#chatBg:not([hidden]), .jc.open textarea:focus, .jc.open input:focus, #undo.on\")\n            || ![\"chat\", null].includes(new URLSearchParams(location.search).get(\"view\"));\n  if (m.type === \"added\" && !busy) return go();\n  const t = document.createElement(\"div\"); t.className = \"toast\" + (m.type === \"exists\" ? \" err\" : \"\");\n  t.innerHTML = \"<span></span> <a href='#'>Show</a> <button aria-label='Close'>\u2715</button>\";\n  t.firstChild.textContent = m.type === \"added\" ? \"New job from chat: \" + (m.title || \"added\") + \".\" : m.info;\n  t.querySelector(\"a\").onclick = ev => { ev.preventDefault(); go(); };\n  t.lastChild.onclick = () => t.remove(); document.getElementById(\"toasts\").appendChild(t);\n};\n// Job details: collapsed under a \"Job details\" dropdown so the open card fits on a laptop screen.\n// Open it (or click \"+ Add location\" / \"+ Add rate\" up top) to fill in or fix a field. Saved in the app and Excel.\nfunction editDetails(card, key) {\n  openJob(card);\n  card.querySelector(\".jdetails\").open = true;\n  const input = card.querySelector('.details-form [name=\"' + (key || \"job_title\") + '\"]');\n  setTimeout(() => { input.scrollIntoView({block: \"nearest\"}); input.focus(); }, 60);\n}\nfunction closeDetails(card, reset) {\n  const f = card.querySelector(\".details-form\");\n  if (reset) { f.reset(); f.querySelector(\"button\").disabled = true; }\n  card.querySelector(\".jdetails\").open = false;\n}\nconst editDetail = (cell, key) => editDetails(cell.closest(\".jc\"), key);\n// The \"To\" line on the card's header follows the To field, so you always see who the reply goes to before Apply.\nfunction setRecipient(link) {\n  const field = link.closest(\"form\").elements.to;\n  field.value = link.textContent;\n  showTo(field);\n}\nfunction addCc(button) {\n  const { cc, to } = button.form.elements, email = button.previousElementSibling.textContent;\n  const addresses = cc.value.split(\",\").map(a => a.trim()).filter(Boolean);\n  if (![to.value.trim(), ...addresses].some(a => a.toLowerCase() === email.toLowerCase())) {\n    cc.value = [...addresses, email].join(\", \");\n    showCc(cc);\n  }\n  cc.focus();\n}\nfunction showCc(input) {\n  const label = input.closest(\".jc\").querySelector(\".jc-cc\");\n  label.hidden = input.disabled || !input.value.trim();\n  label.textContent = \"Cc \" + input.value.trim();\n}\nfunction showTo(input) {\n  const card = input.closest(\".jc\"), el = card.querySelector(\".jc-to\"), addr = input.value.trim();\n  const name = (card.querySelector('.details-form [name=\"recruiter_name\"]') || {}).value || addr.split(\"@\")[0];\n  el.classList.toggle(\"none\", !addr);\n  el.title = addr ? \"Your reply goes to \" + name + \" <\" + addr + \">\" : \"Type the address in the To field\";\n  el.innerHTML = addr ? \"To <b></b> \u00b7 <i></i>\" : \"No email address to send to yet\";\n  if (addr) { el.querySelector(\"b\").textContent = name; el.querySelector(\"i\").textContent = addr; }\n}\nfunction countBlanks(card) {\n  const n = card.querySelectorAll(\".details-form label.blank\").length, el = card.querySelector(\".nblank\");\n  if (el) el.textContent = n ? \"\u00b7 \" + n + \" not given\" : \"\";\n}\nfunction dressDetails(card) {\n  const d = card.querySelector(\".jdetails\"); if (!d) return;\n  countBlanks(card);\n  d.addEventListener(\"toggle\", () => {\n    d.querySelector(\".jd-chev\").textContent = d.open ? \"Hide\" : \"Show\";\n    if (d.open) setTimeout(() => d.scrollIntoView({block: \"nearest\", behavior: \"smooth\"}), 30);\n  });\n  const f = card.querySelector(\".details-form\"); f.addEventListener(\"input\", () => f.querySelector(\"button\").disabled = false);\n}\ndocument.querySelectorAll(\".jc\").forEach(dressDetails);\nasync function saveDetails(e, id) {\n  e.preventDefault();\n  const f = e.target, btn = f.querySelector(\"button\"), card = f.closest(\".jc\");\n  btn.disabled = true; btn.textContent = \"Saving\u2026\";\n  const r = await fetch(\"\u0001/item/\" + id + \"/details\", {method: \"POST\", body: new FormData(f), headers: {\"X-Requested-With\": \"fetch\"}});\n  const data = await r.json().catch(() => ({}));\n  btn.textContent = \"Save details\";\n  if (!r.ok) { btn.disabled = false; return toast(data.error || \"Couldn't save.\", true); }\n  const v = k => f.elements[k].value.trim();\n  f.querySelectorAll(\"label\").forEach(l => l.classList.toggle(\"blank\", !l.querySelector(\"input\").value.trim()));\n  // make the typed values the form's new starting point (so Cancel goes back to them)\n  f.querySelectorAll(\"input\").forEach(i => i.defaultValue = i.value);\n  countBlanks(card); closeDetails(card);\n  // show the new values on the card straight away\n  card.querySelector(\".jc-title b\").textContent = v(\"job_title\") || card.dataset.title;\n  card.dataset.title = v(\"job_title\") || card.dataset.title;\n  for (const [k, empty] of [[\"location\", \"+ Add location\"], [\"pay_rate\", \"+ Add rate\"]]) {\n    const cell = card.querySelector('[data-show=\"' + k + '\"]');\n    cell.firstChild.nodeValue = v(k) || empty; cell.classList.toggle(\"unset\", !v(k));\n    cell.onclick = v(k) ? null : ev => { ev.stopPropagation(); editDetail(cell, k); };\n  }\n  const form = card.querySelector(\".jc-reply\");\n  showTo(form.elements.to);\n  if (data.body) { form.elements.body.value = data.body; autoSize(form.elements.body); }\n  if (data.subject) form.elements.subject.value = data.subject;\n  toast(\"Details saved\" + (data.body ? \", and the email was updated to match.\" : \". Your email wording was left as you wrote it.\"));\n}\n// The skill chips in the open card: missing first, then the ones you have, nice-to-have, soft skills last.\n// Same order and cut-off as the template above. A long list shows 12 (and always every missing one) plus \"+N more\".\nfunction skillChips(card, id, d, esc) {\n  const list = card.querySelector(\".skills-list\"), g = {miss: [], have: [], nice: [], soft: []};\n  for (const [cat, names] of Object.entries(d.stack)) for (const n of names) {\n    const k = d.missing.includes(n) ? \"miss\" : cat === \"Soft skills\" ? \"soft\" : cat === \"Nice to have\" ? \"nice\" : \"have\";\n    g[k].push([n, k, cat + (k === \"miss\" ? \" \u00b7 not in your resume\" : k === \"soft\" ? \" \u00b7 doesn't change the match\" : \"\"), cat]);\n  }\n  const all = [...g.miss, ...g.have, ...g.nice, ...g.soft], keep = all.length <= 14 ? all.length : Math.max(12, g.miss.length), more = all.length - keep;\n  list.innerHTML = all.map(([n, k, tip, cat], i) => `<span class=\"tech ${k === \"have\" ? \"\" : k}${i >= keep ? \" xtra\" : \"\"}\" title=\"${esc(tip)}\" data-cat=\"${esc(cat)}\">${esc(n)}<button type=\"button\" title=\"Remove ${esc(n)}\" aria-label=\"Remove ${esc(n)}\">\u00d7</button></span>`).join(\"\")\n    + (more ? `<button type=\"button\" class=\"sk-more\" data-n=\"${more}\" data-on-click=\"33918a1c32\">${list.classList.contains(\"all\") ? \"Show less\" : \"+\" + more + \" more\"}</button>` : \"\")\n    || '<span class=\"muted\">No skills yet. Add the ones this job asks for.</span>';\n  list.querySelectorAll(\".tech button\").forEach(b => b.onclick = () => changeSkills(id, \"\", b.parentNode.firstChild.nodeValue, b));\n  if (list.classList.contains(\"bycat\")) layByCategory(list);\n  card.querySelector(\".sk-count\").innerHTML = (g.miss.length ? `<em title=\"Red = not in your resume\">${g.miss.length} missing</em> \u00b7 ` : \"\") + (all.length ? g.have.length + g.nice.length + \" matched\" : \"\");\n}\n// \"By type\" shows every skill under its type (Backend, Cloud\u2026); click again for the short row.\nfunction layByCategory(list) {\n  const groups = new Map();\n  list.flat = [...list.children];\n  list.flat.filter(c => c.matches(\".tech\")).forEach(c => groups.set(c.dataset.cat, [...(groups.get(c.dataset.cat) || []), c]));\n  if (!groups.size) return;\n  list.replaceChildren(...[...groups].map(([cat, chips]) => {\n    const row = document.createElement(\"div\"), label = document.createElement(\"span\");\n    row.className = \"catrow\"; label.className = \"techcat\"; label.textContent = cat;\n    row.append(label, ...chips); return row;\n  }));\n}\nfunction groupSkills(btn) {\n  const list = btn.closest(\".sp\").querySelector(\".skills-list\"), on = list.classList.toggle(\"bycat\");\n  btn.textContent = on ? \"Short list\" : \"By type\"; btn.setAttribute(\"aria-pressed\", String(on));\n  on ? layByCategory(list) : list.replaceChildren(...list.flat);\n}\nfunction toggleSkills(btn) {\n  const on = btn.parentNode.classList.toggle(\"all\");\n  btn.textContent = on ? \"Show less\" : \"+\" + btn.dataset.n + \" more\";\n}\nfunction toggleAddSkill(btn) {\n  const f = btn.closest(\".sp\").querySelector(\".add-skill\"); f.hidden = !f.hidden;\n  btn.textContent = f.hidden ? \"+ Add\" : \"Done\"; btn.setAttribute(\"aria-expanded\", String(!f.hidden));\n  f.hidden ? btn.focus() : f.elements.add.focus();\n}\n// Skills: add one the app didn't pick up, or remove a wrong one (\u00d7). The match % and Claude prompt follow.\nasync function changeSkills(id, add, remove, el) {\n  if (!add.trim() && !remove) return;\n  const body = new FormData(); body.append(\"add\", add); body.append(\"remove\", remove);\n  const r = await fetch(\"\u0001/item/\" + id + \"/skills\", {method: \"POST\", body, headers: {\"X-Requested-With\": \"fetch\"}});\n  const d = await r.json().catch(() => ({}));\n  if (!r.ok) return toast(d.error || \"Couldn't change the skills.\", true);\n  const card = document.getElementById(\"job-\" + id);\n  const esc = t => t.replace(/[&<>\"']/g, c => ({\"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\"}[c]));\n  skillChips(card, id, d, esc);\n  // the match %, the missing line on the card, and the Claude prompt\n  const pct = d.coverage, has = Object.keys(d.stack).length;\n  card.querySelector(\".jc-match\").innerHTML = has ? `<b>${pct}%</b><i style=\"--w: ${pct}%\"></i><span>match</span>` : '<b class=\"na\">\u2014</b><span>no skills found</span>';\n  card.classList.remove(\"t-good\", \"t-ok\", \"t-low\", \"t-none\");\n  card.classList.add(!has ? \"t-none\" : pct >= 90 ? \"t-good\" : pct >= 60 ? \"t-ok\" : \"t-low\");\n  card.dataset.pct = has ? pct : 0; card.dataset.tailor = d.missing.length ? 1 : 0;\n  card.dataset.strong = has && pct >= 90 && card.querySelector('.jc-reply [name=\"to\"]').value.trim() ? 1 : 0;\n  const miss = card.querySelector(\".jc-resume .miss, .jc-resume .ok\");\n  const line = d.missing.length ? \"Missing \" + d.missing.join(\", \") : has ? \"Covers every skill\" : \"\";\n  if (miss) { miss.className = d.missing.length ? \"miss\" : \"ok\"; miss.textContent = line; }\n  else if (line) card.querySelector(\".jc-resume .rname\").insertAdjacentHTML(\"afterend\", `<span class=\"${d.missing.length ? \"miss\" : \"ok\"}\">${esc(line)}</span>`);\n  const p = document.getElementById(\"p-\" + id); if (p) p.value = d.prompt;\n  if (add) { el.elements.add.value = \"\"; el.elements.add.focus(); }\n  toast(add ? (d.missing.length ? \"Added. Match is now \" + pct + \"%.\" : \"Added. Your resume covers every skill.\") : \"Removed. Match is now \" + pct + \"%.\");\n}\nfunction setSharer(id, input) {  // who shared a chat job; saved straight away\n  const body = new FormData(); body.append(\"name\", input.value);\n  fetch(\"\u0001/item/\" + id + \"/shared-by\", {method: \"POST\", body, headers: {\"X-Requested-With\": \"fetch\"}})\n    .then(async r => {\n      if (!r.ok) throw Error();\n      const data = await r.json(), field = input.closest(\".jc\").querySelector('[name=\"cc\"]');\n      if (input.value !== body.get(\"name\")) return;\n      if (field.value === field.defaultValue) {\n        field.defaultValue = field.value = data.cc || \"\";\n        showCc(field);\n      }\n      toast(\"Saved. It shows under \" + (input.value || \"Not set\") + \" next time the page loads.\");\n    }).catch(() => toast(\"Couldn't save that.\", true));\n}\nfunction chatFromHash() {  // opened by the \"Send to Start-Chey-Bey\" bookmark\n  if (!location.hash.startsWith(\"#chat=\")) return;\n  let [text, by] = location.hash.slice(6).split(\"&by=\");\n  try { text = decodeURIComponent(text); by = decodeURIComponent(by || \"\"); } catch (e) {}\n  history.replaceState(null, \"\", location.pathname + location.search);\n  if (by) chatBy.value = by;  // the sender's name, read from Google Chat by the bookmark\n  openChat(text);\n}\nchatFromHash();\nwindow.addEventListener(\"hashchange\", chatFromHash);\n// ---------- Command palette (Cmd+K or Ctrl+K): find any job, recruiter or phone number, or run an action ----------\nlet palSel = 0;\nconst palItems = () => [...document.querySelectorAll(\"#palList .pal-it\")].filter(x => !x.hidden);\nfunction palPaint() { palItems().forEach((x, i) => x.classList.toggle(\"on\", i === palSel)); const on = palItems()[palSel]; if (on) on.scrollIntoView({block: \"nearest\"}); }\nfunction openPal() { palBg.hidden = false; palIn.value = \"\"; palFilter(); palFind(); palIn.focus(); }\n// Jobs aren't in the page: the app looks through all of them and answers with the first few that match.\nlet palSeq = 0;\nasync function palFind() {\n  const my = ++palSeq, box = document.getElementById(\"palList\");\n  let found;\n  try { found = await (await fetch(\"\u0001/api/find?\" + new URLSearchParams({q: palIn.value}))).json(); } catch (e) { return; }\n  if (my !== palSeq) return;\n  box.querySelectorAll(\".found\").forEach(x => x.remove());\n  for (const [title, rows] of [[\"Waiting for you\", found.waiting], [\"Sent\", found.sent]]) {\n    if (!rows.length) continue;\n    const g = document.createElement(\"div\"); g.className = \"pal-grp found\"; g.textContent = title; palNone.before(g);\n    for (const x of rows) {\n      const a = document.createElement(\"a\"), side = document.createElement(\"span\"); a.className = \"pal-it found\"; a.textContent = x.title; side.textContent = x.side; a.append(side);\n      if (x.view === \"sent\") a.href = \"\u0001/?view=sent#q=\" + encodeURIComponent(x.q);\n      else { a.dataset.job = x.id; a.dataset.view = x.view; a.href = \"\u0001/?view=\" + x.view + \"#job-\" + x.id; }\n      palNone.before(a);\n    }\n  }\n  palNone.hidden = palItems().length > 0; palPaint();\n}\nfunction closePal() { palBg.hidden = true; }\nfunction palFilter() {\n  const q = palIn.value.trim().toLowerCase(), digits = q.replace(/\\D/g, \"\"), words = q.split(/\\s+/).filter(Boolean);\n  document.querySelectorAll(\"#palList .pal-it:not(.found)\").forEach(x => {\n    const text = (x.dataset.t + \" \" + x.textContent).toLowerCase();\n    x.hidden = !(!q || words.every(w => text.includes(w)) || (digits.length >= 3 && text.replace(/\\D/g, \"\").includes(digits)));\n  });\n  document.querySelectorAll(\"#palList .pal-grp\").forEach(g => {  // hide a heading when nothing under it matches\n    let n = g.nextElementSibling, any = false;\n    while (n && !n.classList.contains(\"pal-grp\")) { if (n.classList.contains(\"pal-it\") && !n.hidden) any = true; n = n.nextElementSibling; }\n    g.hidden = !any;\n  });\n  palNone.hidden = palItems().length > 0; palSel = 0; palPaint();\n}\nfunction palRun(it) {\n  closePal();\n  if (it.dataset.run === \"chat\") return openChat();\n  if (it.dataset.run === \"gmail\") return document.getElementById(\"gmail-form\").submit();\n  if (it.dataset.run === \"strong\") return applyStrong();\n  if (LIST && it.dataset.job && it.dataset.view === listQuery().get(\"view\")) return showCard(it.dataset.job);\n  location.href = it.getAttribute(\"href\");\n}\nlet palTimer;\npalIn.addEventListener(\"input\", () => { palFilter(); clearTimeout(palTimer); palTimer = setTimeout(palFind, 100); });\npalIn.addEventListener(\"keydown\", e => {\n  const n = palItems().length;\n  if (e.key === \"ArrowDown\") { palSel = (palSel + 1) % n; palPaint(); e.preventDefault(); }\n  if (e.key === \"ArrowUp\") { palSel = (palSel - 1 + n) % n; palPaint(); e.preventDefault(); }\n  if (e.key === \"Enter\" && palItems()[palSel]) { e.preventDefault(); palRun(palItems()[palSel]); }\n});\ndocument.getElementById(\"palList\").addEventListener(\"click\", e => { const it = e.target.closest(\".pal-it\"); if (it) { e.preventDefault(); palRun(it); } });\ndocument.addEventListener(\"keydown\", e => {\n  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === \"k\") { e.preventDefault(); palBg.hidden ? openPal() : closePal(); }\n  if (e.key === \"Escape\" && !palBg.hidden) closePal();\n});\n// ---------- Long lists: only the cards on screen are in the page ----------\n// From email, From chat and Sent can hold thousands of jobs. The app filters, sorts and searches all of them and answers with\n// the ids to show (/api/list); this page fetches just the cards it doesn't have yet, STEP at a time.\nconst LIST = document.querySelector(\".jobs, .sentlist\"), STEP = 50, PRE = LIST && LIST.matches(\".sentlist\") ? \"sent-\" : \"job-\";\nlet listMax = STEP, listSeq = 0, listAny = LIST ? +LIST.dataset.any : 0;\nconst cardOf = id => document.getElementById(PRE + id);\nconst savedDate = () => { try { return JSON.parse(sessionStorage.getItem(DKEY)) || {v: \"all\"}; } catch (e) { return {v: \"all\"}; } };\nfunction listQuery(n = listMax) {\n  const here = new URLSearchParams(location.search), q = new URLSearchParams({view: here.get(\"view\") || \"review\", n}), d = savedDate(), r = dateRange(d.v, d.from || \"\", d.to || \"\");\n  const chip = document.querySelector(\".fchip.on\"), sort = document.getElementById(\"ssel\"), s = document.getElementById(\"search\");\n  if (here.get(\"by\")) q.set(\"by\", here.get(\"by\"));\n  if (chip) q.set(\"f\", chip.dataset.f);\n  if (sort) q.set(\"sort\", sort.value);\n  if (s && s.value.trim()) q.set(\"q\", s.value);\n  if (r && isFinite(r[0])) q.set(\"from\", r[0]);\n  if (r && isFinite(r[1])) q.set(\"to\", r[1]);\n  return q;\n}\nasync function fetchCards(ids) {\n  const out = new Map();\n  for (let i = 0; i < ids.length; i += 100) {\n    const q = new URLSearchParams(location.search); q.set(\"only\", ids.slice(i, i + 100).join(\",\"));\n    const r = await fetch(location.pathname + \"?\" + q); if (!r.ok) throw new Error(\"the app said \" + r.status);\n    new DOMParser().parseFromString(await r.text(), \"text/html\").querySelectorAll(\".jobs > .jc, .sentlist > .jc\").forEach(c => out.set(c.id.slice(PRE.length), document.importNode(c, true)));\n  }\n  return out;\n}\nfunction dress(c) { dressDetails(c); paintWhen([c]); paintTimes(c); }\nconst edited = c => [...c.querySelectorAll(\"textarea, input[type=text], .details-form input\")].some(x => x.value !== x.defaultValue);\n/** Shows what matches the chip, dates, sort and search now. A card you have open or typed in is never thrown away. */\nasync function relist(max) {\n  if (!LIST) return false;\n  listMax = typeof max === \"number\" ? max : STEP;\n  const my = ++listSeq;\n  let r, made;\n  try {\n    r = await (await fetch(\"\u0001/api/list?\" + listQuery())).json();\n    made = await fetchCards(r.ids.filter(id => !cardOf(id)));\n  } catch (e) { if (my === listSeq) toast(\"Couldn't load the jobs: \" + e.message, true); return false; }\n  if (my !== listSeq) return false;  // you picked something else meanwhile\n  const want = new Set(r.ids.map(id => PRE + id));\n  for (const c of [...LIST.children]) {\n    if (want.has(c.id) || c.matches(\".gone, .open\")) continue;\n    if (edited(c)) { c.hidden = true; const box = c.querySelector(\".sel\"); if (box) box.checked = false; } else c.remove();\n  }\n  let at = LIST.firstElementChild;\n  for (const id of r.ids) {\n    while (at && !want.has(at.id)) at = at.nextElementSibling;\n    const old = cardOf(id), c = old || made.get(id); if (!c) continue;\n    c.hidden = false;\n    if (c === at) at = at.nextElementSibling; else LIST.insertBefore(c, at);\n    if (!old) dress(c);\n  }\n  paintList(r); updateBulk();\n  return true;\n}\nfunction paintList(r) {\n  listAny = r.any;\n  const put = (f, t) => { const c = document.querySelector('.fchip[data-f=\"' + f + '\"]'); if (c) c.textContent = t + \" \" + r.chips[f]; };\n  put(\"all\", \"All\"); put(\"unread\", \"Unread\"); put(\"strong\", \"90%+\"); put(\"tailor\", \"Needs tailoring\");  // the numbers count only the days you picked\n  const none = document.getElementById(\"dnone\"); if (none) none.hidden = !r.any || r.chips.all > 0;\n  const s = document.getElementById(\"search\"), n = document.getElementById(\"search-count\");\n  if (n) n.textContent = s && s.value.trim() ? r.total + \" of \" + r.chips.all + \" match\" : \"\";\n  paintMore(r.total); refreshEmpty();\n}\nfunction paintMore(total) {\n  const b = document.getElementById(\"more\"), left = total - listMax; if (!b) return;\n  b.hidden = left <= 0; b.textContent = \"Show \" + Math.min(STEP, left) + \" more of \" + left;\n}\nfunction showMore() { relist(listMax + STEP); }\nasync function recount() { try { paintList(await (await fetch(\"\u0001/api/list?\" + listQuery(0))).json()); } catch (e) { /* the numbers catch up later */ } }\n/** Opens a job that may not be on the page yet. */\nasync function showCard(id) {\n  let c = cardOf(id);\n  if (!c) {\n    try { c = (await fetchCards([id])).get(id); } catch (e) { return; }\n    if (!c) return;\n    if (cardOf(id)) c = cardOf(id); else { LIST.prepend(c); dress(c); }\n  }\n  openJob(c);\n}\nasync function applyStrong() {  // every one of them, so all are loaded first\n  pickChip(\"strong\");\n  if (await relist(1e6)) applyMany(strongCards());\n}\n\n// ---------- From email / From chat: job cards ----------\nconst cards = () => [...document.querySelectorAll(\".jobs .jc, .sentlist .jc\")].filter(c => !c.classList.contains(\"gone\"));\nfunction toggleJob(card) { card.classList.contains(\"open\") ? card.classList.remove(\"open\") : openJob(card); }\nfunction openJob(card) {  // one job open at a time, so it's always clear which reply belongs to which job\n  const was = card.classList.contains(\"open\");\n  document.querySelectorAll(\".jc.open\").forEach(c => c !== card && c.classList.remove(\"open\"));\n  card.hidden = false; card.classList.remove(\"dout\"); card.classList.add(\"open\"); fitCard(card);\n  if (card.classList.contains(\"unread\")) markRead([card], true);  // opening a job marks it read, like an email\n  if (!was) setTimeout(() => card.scrollIntoView({behavior: \"smooth\", block: \"start\"}), 30);\n}\n// Size the open card's body to the window, so the reply, resume, skills and details all show without scrolling the page.\n// Only the right-hand column scrolls if it still doesn't fit. Phones/narrow windows (one column) are left alone.\nfunction fitCard(card) {\n  const body = card && card.querySelector(\".jc-body.fit\"); if (!body) return;\n  const top = document.querySelector(\".topbar\").offsetHeight, head = card.querySelector(\".jc-head\").offsetHeight;\n  body.style.setProperty(\"--fit-h\", Math.max(440, innerHeight - top - head - 26) + \"px\");\n  autoSize(body.querySelector(\".jc-reply textarea\"));\n  document.documentElement.style.setProperty(\"--topbar-h\", top + \"px\");  // the open card's header (with Apply) sticks below it\n}\naddEventListener(\"resize\", () => fitCard(document.querySelector(\".jc.open\")));\n// The reply box grows to fit the text, never shrinks below what you dragged it to, and scrolls only past ~70% of the window.\nfunction autoSize(ta) {\n  if (!ta || !ta.offsetParent) return;\n  const cap = innerHeight * .7;\n  ta.style.overflowY = \"hidden\";\n  if (ta.scrollHeight > ta.clientHeight) ta.style.height = Math.min(ta.scrollHeight + 2, cap) + \"px\";\n  if (ta.scrollHeight > cap) ta.style.overflowY = \"auto\";\n}\ndocument.addEventListener(\"input\", e => { if (e.target.matches(\".jc-body.fit .jc-reply textarea\")) autoSize(e.target); });\nconst strongCards = () => cards().filter(c => c.dataset.strong === \"1\" && vis(c));\nconst selectedCards = () => cards().filter(c => c.querySelector(\".sel\")?.checked);\nfunction updateBulk() {\n  const n = selectedCards().length, b = document.getElementById(\"bulk\");\n  if (!b) return;\n  document.getElementById(\"nsel\").textContent = n; b.classList.toggle(\"on\", n > 0);\n  cards().forEach(c => c.classList.toggle(\"picked\", c.querySelector(\".sel\").checked));\n}\nfunction selectAll(on) { cards().forEach(c => { if (vis(c)) c.querySelector(\".sel\").checked = on; }); const a = document.getElementById(\"selall\"); if (a) a.checked = on; updateBulk(); }\nconst pickChip = f => document.querySelectorAll(\".fchip\").forEach(x => x.classList.toggle(\"on\", x.dataset.f === f));\ndocument.querySelectorAll(\".fchip\").forEach(b => b.onclick = () => { pickChip(b.dataset.f); relist(); });\n// Read / unread, like an email: a new job is unread (bold, blue dot) until you open it.\n// Mark as unread (envelope on the card, or the bar when cards are selected) brings it back.\n// A card you read while the Unread filter is on stays in view until you pick a filter again.\nfunction setReadLook(card, read) {\n  card.classList.toggle(\"unread\", !read);\n  const b = card.querySelector(\".readbtn\"); if (b) b.title = read ? \"Mark as unread\" : \"Mark as read\";\n}\nfunction paintUnread(ids, read) {  // the blue numbers next to From email / From chat: count only the dates picked\n  const set = new Set(ids);\n  [\"review\", \"chat\"].forEach(k => (NAV[k] || []).forEach(x => { if (set.has(x[0])) x[2] = read ? 0 : 1; }));\n  paintNav();\n}\nasync function markRead(list, read) {\n  list = list.filter(c => c && c.classList.contains(\"unread\") === read);\n  if (!list.length) return;\n  list.forEach(c => { setReadLook(c, read); if (!read) c.classList.remove(\"open\"); });\n  try {\n    const r = await fetch(\"\u0001/jobs/read\", {method: \"POST\", headers: {\"Content-Type\": \"application/json\"},\n                                         body: JSON.stringify({ids: list.map(c => c.dataset.id), read})});\n    if (!r.ok) throw new Error(r.status);\n    paintUnread(list.map(c => c.dataset.id), read); recount();\n  } catch (e) {\n    list.forEach(c => setReadLook(c, !read));\n    toast(\"Couldn't save that. Is the app still running?\", true);\n  }\n}\nconst toggleRead = card => markRead([card], card.classList.contains(\"unread\"));\n\n// ---------- Date filter (From email, From chat, Sent, Submissions) ----------\n// Every row carries data-ts: when the job came in (From email / From chat; a chat job \"comes in\" when you add it),\n// when your reply went out (Sent), or its Date column (Submissions). Days follow this computer's clock, so\n// \"Today\" starts at your midnight. Rows outside the dates get the \"dout\" class, while the chips and the search\n// use .hidden, so all three combine: e.g. Today + 90%+ shows only today's strong matches, and\n// \"Apply to all 90%+\" and Select all only take the jobs you can see. One choice for the whole app (pick Today on\n// From email and Sent opens on Today too); it lasts until you close the tab. The sidebar badges count the same dates.\nfunction vis(el) { return !el.hidden && !el.classList.contains(\"dout\"); }\n// Sidebar badge data (see \"Sidebar badges follow the date filter\" below), set up before anything paints.\nconst NAV = (() => { try { return JSON.parse(document.getElementById(\"nav-stamps\").textContent); } catch (e) { return {}; } })();\nconst navGone = new Set();  // jobs you just applied to or skipped (they leave the badge at once, back on Undo)\nconst DLABEL = {today: \"today\", yesterday: \"yesterday\", 7: \"the last 7 days\", 30: \"the last 30 days\", custom: \"the dates you picked\"};\nconst dateRows = () => [...document.querySelectorAll(\"#subs tbody tr\")];  // the other pages ask the app (relist)\nconst DKEY = \"dateFilter\";\nconst dayStart = (y, m, d) => new Date(y, m, d).getTime();  // local midnight (handles the DST change days)\nfunction dateRange(v, f, t) {\n  const n = new Date(), [y, m, d] = [n.getFullYear(), n.getMonth(), n.getDate()];\n  if (v === \"today\") return [dayStart(y, m, d), dayStart(y, m, d + 1)];\n  if (v === \"yesterday\") return [dayStart(y, m, d - 1), dayStart(y, m, d)];\n  if (v === \"7\" || v === \"30\") return [dayStart(y, m, d + 1 - Number(v)), dayStart(y, m, d + 1)];\n  if (v === \"custom\") {\n    const day = (s, add) => { const [a, b, c] = s.split(\"-\").map(Number); return dayStart(a, b - 1, c + add); };\n    return [f ? day(f, 0) : -Infinity, t ? day(t, 1) : Infinity];  // both days included\n  }\n  return null;  // Any date\n}\nfunction setDate(v) {\n  const sel = document.getElementById(\"dsel\"); if (!sel) return;\n  sel.value = v; sel.classList.toggle(\"on\", v !== \"all\");\n  document.getElementById(\"drange\").hidden = v !== \"custom\";\n  const r = dateRange(v, document.getElementById(\"dfrom\").value, document.getElementById(\"dto\").value);\n  try { sessionStorage.setItem(DKEY, JSON.stringify({v, from: document.getElementById(\"dfrom\").value, to: document.getElementById(\"dto\").value})); } catch (e) {}\n  if (LIST) { paintNav(); return relist(); }\n  dateRows().forEach(el => {\n    const ts = +el.dataset.ts, out = !!r && !(ts >= r[0] && ts < r[1]);\n    el.classList.toggle(\"dout\", out);\n    const box = out && el.querySelector(\".sel, .rowsel\"); if (box) box.checked = false;  // nothing hidden stays selected\n  });\n  const rows = dateRows().filter(el => !el.classList.contains(\"gone\")), shown = rows.filter(el => !el.classList.contains(\"dout\"));\n  document.getElementById(\"dnone\").hidden = !rows.length || shown.length > 0;\n  const s = document.getElementById(\"search\"); if (s) filterRows(s.value);\n  if (document.getElementById(\"subs\")) subSelCount();\n  paintNav();\n}\n// ---------- Sort: Best match or Newest first (From email, From chat) ----------\n// The app sorts (see find in js/routes.js). Remembered like the date filter: one choice for both pages, until you close the tab.\n// Sent is always newest first, and Submissions keeps its S NO order.\nconst SKEY = \"jobSort\";\nfunction setSort(v) {\n  const sel = document.getElementById(\"ssel\"); if (!sel) return;\n  sel.value = v === \"newest\" ? v : \"match\"; sel.classList.toggle(\"on\", sel.value !== \"match\");\n  try { sessionStorage.setItem(SKEY, sel.value); } catch (e) {}\n  return relist();\n}\n// ---------- Sidebar badges follow the date filter ----------\n// The page gets, for every badge, when each item came in (#nav-stamps: From email / From chat jobs with their unread\n// flag, Sent replies, Submissions rows). The badges show only the items inside the dates picked above, on every page,\n// even ones without the date menu. With \"Any date\" they show everything, as before. Counting a few hundred numbers is instant.\nfunction paintNav() {\n  let d = null; try { d = JSON.parse(sessionStorage.getItem(DKEY)); } catch (e) {}\n  d = d || {v: \"all\"};\n  const r = dateRange(d.v, d.from || \"\", d.to || \"\"), inR = ts => !r || (ts >= r[0] && ts < r[1]);\n  const tip = n => r ? n + \" from \" + DLABEL[d.v] + \" (date filter)\" : \"\";\n  const put = (href, n, unread) => {\n    const a = document.querySelector('.nav a[href=\"' + href + '\"]'); if (!a) return;\n    const c = a.querySelector(\".count\"); if (c) { c.textContent = n; c.title = tip(n); }\n    const u = a.querySelector(\".ucount\"); if (u && unread != null) { u.textContent = unread; u.hidden = !unread; u.title = r ? unread + \" unread from \" + DLABEL[d.v] : \"Unread\"; }\n  };\n  [[\"\u0001/\", \"review\"], [\"\u0001/?view=chat\", \"chat\"]].forEach(([href, k]) => {\n    if (!NAV[k]) return;\n    const rows = NAV[k].filter(x => !navGone.has(x[0]) && inR(x[1]));\n    put(href, rows.length, rows.filter(x => x[2]).length);\n  });\n  if (NAV.sent) put(\"\u0001/?view=sent\", NAV.sent.filter(inR).length);\n  if (NAV.subs) put(\"\u0001/?view=submissions\", NAV.subs.filter(inR).length);\n}\n// \"Today 9:41 AM\", \"Yesterday 6:56 PM\" or \"Dec 8\" on each job card, so you can see when it came in.\nfunction paintWhen(list) {\n  const today = dayStart(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());\n  list.forEach(c => {\n    const el = c.querySelector(\".when\"), ts = +c.dataset.ts; if (!el || !ts) return;\n    const t = new Date(ts), time = t.toLocaleTimeString([], {hour: \"numeric\", minute: \"2-digit\"});\n    el.textContent = ts >= today ? \"Today \" + time : ts >= today - 864e5 ? \"Yesterday \" + time : t.toLocaleDateString([], {month: \"short\", day: \"numeric\"});\n    el.title = t.toLocaleString([], {dateStyle: \"medium\", timeStyle: \"short\"});\n  });\n}\npaintWhen([...document.querySelectorAll(\".jobs .jc\")]);\n// The page arrives with the best matches from any date. Put back the dates, the order and the search you picked before.\nlet listReady = Promise.resolve();\n// Each page remembers where you were: how far down, the search, the chip and how many jobs were loaded. The page around this one\n// keeps it (JR.places in js/main.js). A link to one job (#job-\u2026) goes to that job instead.\nconst PLACES = parent.JR?.places || {}, PLACE = [\"view\", \"by\"].map(k => new URLSearchParams(location.search).get(k) || (k === \"view\" ? \"review\" : \"\")).join(\"|\");\nconst was = LIST && location.hash ? {} : PLACES[PLACE] || {};\n{\n  const d = savedDate(), sort = document.getElementById(\"ssel\"), s = document.getElementById(\"search\"), dates = document.getElementById(\"dsel\") && d.v !== \"all\";\n  let order = null, again = false; try { order = sessionStorage.getItem(SKEY); } catch (e) {}\n  if (sort) { sort.value = order === \"newest\" ? order : \"match\"; sort.classList.toggle(\"on\", order === \"newest\"); again = order === \"newest\"; }  // Firefox keeps the old menu choice on reload\n  if (LIST && s && location.hash.startsWith(\"#q=\")) { s.value = decodeURIComponent(location.hash.slice(3)); again = true; }  // Sent, opened from the palette\n  if (was.f && was.f !== \"all\") { pickChip(was.f); again = true; }\n  if (s && was.q) { s.value = was.q; if (LIST) again = true; else filterRows(was.q); }\n  if (dates) { document.getElementById(\"dfrom\").value = d.from || \"\"; document.getElementById(\"dto\").value = d.to || \"\"; listReady = Promise.resolve(setDate(d.v)); }\n  else if (again) listReady = relist();\n  const more = LIST && was.n > STEP; if (more) listReady = relist(was.n);\n  if (LIST && (dates || again || more)) { LIST.style.visibility = \"hidden\"; listReady.finally(() => { LIST.style.visibility = \"\"; }); }\n  if (LIST) paintMore(+LIST.dataset.total);\n}\npaintNav();\nlistReady.then(() => {\n  const at = /^#(?:job|sent)-([\\w-]+)$/.exec(location.hash), shown = LIST ? cards() : [];\n  if (LIST && at) showCard(at[1]);\n  else if (location.hash.startsWith(\"#q=\") && shown.length === 1) openJob(shown[0]);  // one match: open it straight away\n});\n{\n  const box = document.querySelector(\".nlist, .vd-list\"), bar = () => document.querySelector(\".topbar\").getBoundingClientRect().bottom;\n  let forget = false;\n  if (was.y || was.box) {\n    history.scrollRestoration = \"manual\";\n    document.querySelector(\"[autofocus]\")?.focus({preventScroll: true});  // or the browser does it later, and jumps to the top\n    if (box) box.scrollTop = was.box;\n    listReady.then(() => {  // the same job in the same spot, also when new ones came in above it\n      const c = was.id && cardOf(was.id);\n      scrollTo(0, c ? scrollY + c.getBoundingClientRect().top - was.top : was.y);\n    });\n  }\n  // Vendors keeps its filters, and Not applying how many it shows, in the address: links there lead back to the same one\n  for (const href of [\"\u0001/?view=vendors\", \"\u0001/?view=skipped\"]) {\n    const url = PLACES[href.split(\"=\")[1] + \"|\"]?.url;\n    if (url) document.querySelectorAll('a[href=\"' + href + '\"]:not(.on)').forEach(a => { a.href = url; });\n  }\n  document.querySelector(\".nav a.on\")?.addEventListener(\"click\", () => { forget = true; });  // the page you're on already: start it fresh\n  addEventListener(\"pagehide\", () => {\n    if (forget) { delete PLACES[PLACE]; return; }\n    const top = bar(), c = LIST && scrollY > 0 && cards().find(x => x.getBoundingClientRect().bottom > top);\n    PLACES[PLACE] = {y: scrollY, box: box?.scrollTop, n: listMax, f: document.querySelector(\".fchip.on\")?.dataset.f, q: document.getElementById(\"search\")?.value, url: location.href,\n      id: c && c.id.slice(PRE.length), top: c && (c.matches(\".open\") ? top + 10 : c.getBoundingClientRect().top)};  // an open job is closed when you're back, so its top goes in view\n  });\n}\n\n// Send and skip wait a few seconds first, so Undo can stop them before anything leaves.\nconst DELAY = 6;\nlet pending = null;\nfunction refreshEmpty() {\n  const e = document.getElementById(\"empty\");\n  if (e) e.hidden = listAny > document.querySelectorAll(\".jobs .jc.gone\").length;\n  document.querySelectorAll(\".jobs .jc\").forEach(c => c.classList.contains(\"gone\") ? navGone.add(c.dataset.id) : navGone.delete(c.dataset.id));  // the sidebar drops applied/skipped jobs at once, and takes them back on Undo\n  paintNav();\n}\nconst toOf = c => c.querySelector(\".jc-reply\").to.value.trim();\nfunction queueAction(list, kind) {\n  list = list.filter(Boolean);\n  if (kind === \"apply\") {  // a LinkedIn message is never emailed by Apply or a bulk action: you choose on its card\n    const li = list.filter(c => c.dataset.linkedin && !c.byEmail), only = li.length && list.length === 1;\n    if (li.length) {\n      list = list.filter(c => !li.includes(c));\n      if (only) { openJob(li[0]); li[0].querySelector(\".li-btns a\").focus(); }\n      else toast((li.length === 1 ? li[0].dataset.title + \" came\" : li.length + \" jobs came\") + \" from LinkedIn and \" + (li.length === 1 ? \"was\" : \"were\") + \" left out. Open the card to choose how to reply.\", true);\n    }\n  }\n  if (kind === \"apply\") {  // a job from chat may have no address yet: open it so you can type one\n    const noTo = list.filter(c => !toOf(c));\n    if (noTo.length) {\n      openJob(noTo[0]); noTo[0].querySelector(\".jc-reply\").to.focus();\n      toast((noTo.length === 1 ? \"Add an email address for \" + noTo[0].dataset.title : noTo.length + \" jobs have no email address\") + \", then apply.\", true);\n      list = list.filter(c => toOf(c));\n    }\n  }\n  if (!list.length) return;\n  if (kind === \"apply\") {\n    const invalid = list.map(c => c.querySelector('[name=\"cc\"]')).find(input => !input.checkValidity());\n    if (invalid) { openJob(invalid.closest(\".jc\")); invalid.reportValidity(); return; }\n  }\n  if (pending) flushPending();  // a new action sends the previous one straight away\n  list.forEach(c => { c.classList.add(\"gone\"); c.classList.remove(\"open\"); c.querySelector(\".sel\").checked = false; });\n  updateBulk(); refreshEmpty();\n  const send = ");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "true" : "false"));
o += (";\n  const what = kind === \"skip\" ? (list.length === 1 ? \"Skipped \" + list[0].dataset.title : \"Skipped \" + list.length + \" jobs\")\n    : send ? \"Sending \" + (list.length === 1 ? \"reply to \" + toOf(list[0]) : list.length + \" replies\")\n    : \"Saving \" + (list.length === 1 ? \"a Gmail draft to \" + toOf(list[0]) : list.length + \" Gmail drafts\");\n  document.getElementById(\"undoMsg\").textContent = what;\n  const u = document.getElementById(\"undo\"); u.classList.remove(\"on\"); void u.offsetWidth; u.classList.add(\"on\");\n  pending = {list, kind, timer: setTimeout(flushPending, DELAY * 1000)};\n}\nfunction emailInstead(card) { card.byEmail = true; applyMany([card]); card.byEmail = false; }\nfunction replyOnLinkedIn(a) {  // the link itself opens the conversation\n  const text = a.closest(\".jc-reply\").body.value;\n  navigator.clipboard.writeText(text).then(() => toast(\"Reply copied. Paste it into LinkedIn, then click \u201cI replied on LinkedIn\u201d.\"),\n                                           () => toast(\"Couldn't copy the reply. Copy it from the box on the card.\", true));\n}\nasync function repliedOnLinkedIn(card, btn) {\n  btn.disabled = true;\n  try {\n    const r = await fetch(\"\u0001/item/\" + card.dataset.id + \"/linkedin-replied\", {method: \"POST\", headers: {\"X-Requested-With\": \"fetch\"}});\n    const data = await r.json(); if (!r.ok) throw new Error(data.error || \"failed\");\n    navGone.add(card.dataset.id); card.remove(); relist(listMax); toast(\"Moved to Sent. Nothing was emailed.\");\n  } catch (err) { btn.disabled = false; toast(\"Could not finish: \" + err.message, true); }\n}\nconst applyMany = list => queueAction(list, \"apply\");\nconst skipJob = card => queueAction([card], \"skip\");\nconst skipMany = list => queueAction(list, \"skip\");\nfunction undoPending() {\n  if (!pending) return;\n  clearTimeout(pending.timer);\n  pending.list.forEach(c => c.classList.remove(\"gone\"));\n  pending = null; document.getElementById(\"undo\").classList.remove(\"on\"); refreshEmpty();\n  toast(\"Undone. Nothing was sent.\");\n}\nfunction bodyFor(card, kind) {\n  return kind === \"skip\" ? new FormData() : new FormData(card.querySelector(\".jc-reply\"));\n}\nfunction urlFor(card, kind) { return \"\u0001/item/\" + card.dataset.id + (kind === \"skip\" ? \"/reject\" : \"/approve\"); }\nasync function flushPending() {\n  if (!pending) return;\n  const {list, kind, timer} = pending; pending = null; clearTimeout(timer);\n  document.getElementById(\"undo\").classList.remove(\"on\");\n  let ok = 0;\n  for (const c of list) {\n    try {\n      const r = await fetch(urlFor(c, kind), {method: \"POST\", body: bodyFor(c, kind), headers: {\"X-Requested-With\": \"fetch\"}});\n      const data = await r.json();\n      if (!r.ok) throw new Error(data.error || \"failed\");\n      ok++; c.remove(); navGone.add(c.dataset.id);\n    } catch (err) {\n      c.classList.remove(\"gone\"); refreshEmpty();\n      toast(\"Could not finish \" + c.dataset.title + \": \" + err.message, true);\n    }\n  }\n  relist(listMax);  // the next jobs take their place\n  if (kind === \"apply\" && ok) toast(");
o += R.out((R.truth(R.get(c.settings, "send_enabled")) ? "true" : "false"));
o += (" ? \"Sent \" + ok + (ok === 1 ? \" reply.\" : \" replies.\") : \"Saved \" + ok + (ok === 1 ? \" Gmail draft.\" : \" Gmail drafts.\") + \" Nothing was sent.\");\n}\n// Leaving the page while a send is waiting: send it now rather than lose it.\nwindow.addEventListener(\"pagehide\", () => {\n  if (!pending) return;\n  pending.list.forEach(c => navigator.sendBeacon(urlFor(c, pending.kind), bodyFor(c, pending.kind)));\n  pending = null;\n});\n// Gmail is checked on its own by the server every AUTO_CHECK_SECONDS. Every few seconds the page asks what's new:\n// the \"Last checked\" line stays current, sidebar counts update, and new email jobs slide into the list\n// (nothing else on the page is touched, so a reply you're typing stays as it is).\n(function () {\n  const el = document.getElementById(\"live\"); if (!el) return;\n  let seq = ");
o += R.out(R.f.default(c.live_seq, 0));
o += (", rev = \"\", st = null, skew = 0, excelShown = \"\";\n  const onReview = () => { const v = new URLSearchParams(location.search).get(\"view\"); return !v || v === \"review\"; };\n  const ago = s => (s = Math.max(0, Math.round(s))) < 60 ? s + \"s ago\" : s < 3600 ? Math.floor(s / 60) + \"m ago\" : Math.floor(s / 3600) + \"h ago\";\n  function paint() {\n    if (!st) return;\n    const last = st.last_checked ? \"Last checked \" + ago(Date.now() / 1000 - skew - st.last_checked) : \"Not checked yet\";\n    el.hidden = false; el.classList.toggle(\"err\", !!st.error); el.classList.toggle(\"off\", !st.on);\n    el.title = st.error || (st.on ? \"Gmail is checked on its own every \" + st.interval + \" seconds. Only while this tab is open. It only reads emails; nothing is sent.\"\n                                  : \"Not checking by itself. Sign in to Gmail, or turn it on in Settings.\");\n    el.lastChild.textContent = st.checking ? \"Checking Gmail\u2026\" : st.error ? \"Check failed, retry\" + (st.next_in != null ? \" in \" + ago(st.next_in).replace(\" ago\", \"\") : \"\")\n                             : st.on ? last : \"Auto-check off\";\n  }\n  async function addCards(ids) {  // the new cards go in their place for the sort, chip and dates you picked\n    const had = new Set(ids.filter(cardOf));\n    if (await relist(listMax + ids.length)) ids.forEach(id => { const c = cardOf(id); if (c && !had.has(id)) c.classList.add(\"fresh\"); });\n  }\n  function announce(news) {\n    news.slice(0, 3).forEach(e => {\n      const t = document.createElement(\"div\"); t.className = \"toast\";\n      t.innerHTML = \"<span></span> <a href='#'>Show</a> <button aria-label='Close'>\u2715</button>\";\n      t.firstChild.textContent = \"New job from \" + (e.from || \"Gmail\") + \": \" + e.title;\n      t.querySelector(\"a\").onclick = ev => { ev.preventDefault(); t.remove(); onReview() ? showCard(e.id) : location.href = \"\u0001/#job-\" + e.id; };\n      t.lastChild.onclick = () => t.remove(); document.getElementById(\"toasts\").appendChild(t);\n      setTimeout(() => t.remove(), 12000);\n    });\n    if (news.length > 3) toast(\"And \" + (news.length - 3) + \" more new jobs on From email.\");\n  }\n  async function poll() {\n    try {\n      const r = await fetch(\"\u0001/api/live?since=\" + seq + \"&rev=\" + rev); if (!r.ok) throw new Error(r.status);\n      st = await r.json(); skew = Date.now() / 1000 - st.now;\n      if (st.excel && st.excel !== excelShown) toast(st.excel + \" Your changes are kept and saved once it's closed.\", true);\n      excelShown = st.excel;\n      if (st.new.length) {\n        seq = Math.max(seq, ...st.new.map(e => e.seq));\n        if (onReview() && document.querySelector(\".jobs\")) { try { await addCards(st.new.map(e => e.id)); } catch (e) {} }\n        announce(st.new);\n      }\n      if (st.stamps) { rev = st.rev; NAV.review = st.stamps.review; NAV.chat = st.stamps.chat; paintNav(); }  // new jobs, reads in other tabs\n    } catch (e) { /* the app may be restarting; try again on the next tick */ }\n    paint();\n  }\n  // Ask every 5 s while the tab is in front. In a background tab nothing is asked or redrawn (the server keeps\n  // checking Gmail on its own), and coming back to the tab catches up at once.\n  let pollTimer = null, paintTimer = null;\n  function start() { if (pollTimer) return; poll(); pollTimer = setInterval(poll, 5000); paintTimer = setInterval(paint, 1000); }\n  function stop() { clearInterval(pollTimer); clearInterval(paintTimer); pollTimer = paintTimer = null; }\n  document.addEventListener(\"visibilitychange\", () => document.hidden ? stop() : start());\n  if (!document.hidden) start();\n})();\n</script>\n</body>\n</html>");
return o; };
T["_vendors.html"] = (c, R) => { let o = "";
o += ("\n<div class=\"vd\" id=\"vd\">\n  <div class=\"vd-bar\">\n    <div class=\"vd-tabs\" role=\"tablist\">\n      <button type=\"button\" data-mode=\"companies\" class=\"on\">Companies</button>\n      <button type=\"button\" data-mode=\"recruiters\">Recruiters</button>\n      <button type=\"button\" data-mode=\"locations\">Locations</button>\n    </div>\n    <input class=\"search vd-q\" id=\"vdQ\" type=\"search\" placeholder=\"Search vendor, recruiter, email, phone, job or client\u2026\">\n    <select id=\"vdSort\" title=\"Sort the list\">\n      <option value=\"recent\">Most recent</option>\n      <option value=\"jobs\">Most jobs</option>\n      <option value=\"az\">A to Z</option>\n    </select>\n    <button type=\"button\" id=\"vdCopy\" title=\"Copies the jobs that match your filters, ready to paste into Excel\">Copy for Excel</button>\n  </div>\n  <div class=\"vd-filters\">\n    <span class=\"vd-lbl\">Status</span>\n    <span class=\"vd-chips\" id=\"vdStatus\">\n      <button type=\"button\" class=\"vd-chip on\" data-s=\"\">All</button>\n      <button type=\"button\" class=\"vd-chip\" data-s=\"applied\">Applied</button>\n      <button type=\"button\" class=\"vd-chip\" data-s=\"submitted\">Submitted</button>\n      <button type=\"button\" class=\"vd-chip\" data-s=\"waiting\">Waiting</button>\n      <button type=\"button\" class=\"vd-chip\" data-s=\"not_applying\">Not applying</button>\n    </span>\n    <span class=\"vd-lbl\">State</span>\n    <select id=\"vdState\"><option value=\"\">Add a state\u2026</option></select>\n    <span class=\"vd-lbl\">City</span>\n    <select id=\"vdCity\"><option value=\"\">Add a city\u2026</option></select>\n    <span class=\"vd-picked\" id=\"vdPicked\"></span>\n    <button type=\"button\" class=\"vd-clear\" id=\"vdClear\" hidden>Clear filters</button>\n  </div>\n  <div class=\"vd-stats\" id=\"vdStats\"></div>\n  <div class=\"vd-split\">\n    <aside class=\"vd-list\" id=\"vdList\"></aside>\n    <section class=\"vd-detail\" id=\"vdDetail\"></section>\n  </div>\n</div>\n<script id=\"vdData\" type=\"application/json\">");
o += R.out(R.f.tojson(c.vendor_data));
o += ("</script>\n<script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">\n(function () {\n  const D = JSON.parse(document.getElementById(\"vdData\").textContent);\n  const CO = Object.fromEntries(D.companies.map(c => [c.key, c]));\n  const ST_LABEL = {applied: \"Applied\", submitted: \"Submitted\", waiting: \"Waiting\", not_applying: \"Not applying\"};\n  const PAGE = 60;\n  // Filters live in the address (#mode=\u2026&st=TX,MI\u2026), so Back and refresh keep them.\n  const F = {mode: \"companies\", q: \"\", status: \"\", states: [], cities: [], sort: \"recent\", sel: \"\", shown: PAGE};\n  const $ = id => document.getElementById(id);\n  const esc = s => String(s ?? \"\").replace(/[&<>\"']/g, c => ({\"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\"})[c]);\n  const hue = t => [...(t || \"x\")].reduce((a, c) => a + c.charCodeAt(0), 0) * 37 % 360;\n  const initials = t => (t || \"?\").split(/\\s+/).map(w => w[0]).join(\"\").slice(0, 2).toUpperCase();\n  const cityKey = p => p.city + \"|\" + p.state;\n  const placeText = p => p.city && p.state ? p.city + \", \" + p.state : p.city || p.state;\n  const day = iso => { if (!iso) return \"\u2014\"; const d = new Date(iso + \"T12:00:00\"); return d.toLocaleDateString(undefined, {month: \"short\", day: \"numeric\"}); };\n  for (const j of D.jobs) {  // one lower-case string per job for the search box\n    const c = CO[j.vendor] || {};\n    j.hay = [c.name, (c.domains || []).join(\" \"), j.recruiter, j.email, j.phone, j.title, j.client, j.location].join(\" | \").toLowerCase();\n    j.jobStates = [...new Set(j.places.map(p => p.state).filter(Boolean))];\n    if (j.remote && !j.places.length) j.jobStates = [\"Remote\"];\n  }\n\n  function readHash() {\n    const h = new URLSearchParams(location.hash.slice(1));\n    F.mode = [\"companies\", \"recruiters\", \"locations\"].includes(h.get(\"mode\")) ? h.get(\"mode\") : \"companies\";\n    F.q = h.get(\"q\") || \"\"; F.status = h.get(\"status\") || \"\"; F.sort = h.get(\"sort\") || \"recent\"; F.sel = h.get(\"sel\") || \"\";\n    F.states = (h.get(\"st\") || \"\").split(\",\").filter(Boolean); F.cities = (h.get(\"city\") || \"\").split(\"~\").filter(Boolean); F.shown = +h.get(\"n\") || PAGE;\n  }\n  function writeHash() {\n    const h = new URLSearchParams();\n    if (F.mode !== \"companies\") h.set(\"mode\", F.mode);\n    if (F.q) h.set(\"q\", F.q); if (F.status) h.set(\"status\", F.status); if (F.sort !== \"recent\") h.set(\"sort\", F.sort);\n    if (F.states.length) h.set(\"st\", F.states.join(\",\")); if (F.cities.length) h.set(\"city\", F.cities.join(\"~\"));\n    if (F.sel) h.set(\"sel\", F.sel); if (F.shown > PAGE) h.set(\"n\", F.shown);\n    history.replaceState(null, \"\", location.pathname + location.search + (h.toString() ? \"#\" + h : \"\"));\n  }\n\n  // A job matches when it passes every filter; a state or city filter matches any of the job's places.\n  function matches(j, skip) {\n    if (F.status && j.status !== F.status && !(F.status === \"applied\" && j.status === \"submitted\")) return false;  // submitted jobs were applied too\n    if (F.q && !F.q.toLowerCase().split(/\\s+/).every(w => j.hay.includes(w))) return false;\n    if (skip !== \"place\") {\n      if (F.cities.length && !j.places.some(p => F.cities.includes(cityKey(p)))) return false;\n      if (F.states.length && !j.jobStates.some(s => F.states.includes(s))) return false;\n    }\n    return true;\n  }\n\n  // Groups for the left list: companies, recruiters (one per email address) or states.\n  function groups(jobs) {\n    const g = new Map(), add = (key, j, make) => { if (!g.has(key)) g.set(key, {...make(), key, jobs: []}); g.get(key).jobs.push(j); };\n    for (const j of jobs) {\n      if (F.mode === \"companies\") add(j.vendor, j, () => ({kind: \"company\", name: (CO[j.vendor] || {}).name || \"Unknown vendor\"}));\n      else if (F.mode === \"recruiters\") add(\"r:\" + (j.email || j.recruiter || \"?\") + \"|\" + j.vendor, j,\n        () => ({kind: \"recruiter\", name: j.recruiter || j.email || \"Unknown recruiter\", email: j.email, vendor: j.vendor}));\n      else for (const s of (j.jobStates.length ? j.jobStates : [\"Not given\"]))\n        if (!F.states.length || F.states.includes(s)) add(\"s:\" + s, j, () => ({kind: \"state\", name: s === \"Remote\" || s === \"Not given\" ? s : (D.states[s] || s), code: s}));\n    }\n    const list = [...g.values()];\n    for (const x of list) { x.last = x.jobs.reduce((m, j) => j.date > m ? j.date : m, \"\"); }\n    const by = {recent: (a, b) => b.last.localeCompare(a.last), jobs: (a, b) => b.jobs.length - a.jobs.length || b.last.localeCompare(a.last),\n                az: (a, b) => a.name.localeCompare(b.name)}[F.sort] || ((a, b) => 0);\n    return list.sort(by);\n  }\n  const statesOf = jobs => { const c = {}; jobs.forEach(j => j.jobStates.forEach(s => c[s] = (c[s] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]); };\n  const count = (jobs, s) => jobs.filter(j => j.status === s).length;\n\n  function render() {\n    writeHash();\n    document.querySelectorAll(\".vd-tabs button\").forEach(b => b.classList.toggle(\"on\", b.dataset.mode === F.mode));\n    document.querySelectorAll(\"#vdStatus .vd-chip\").forEach(b => b.classList.toggle(\"on\", b.dataset.s === F.status));\n    $(\"vdQ\").value = F.q; $(\"vdSort\").value = F.sort;\n    const jobs = D.jobs.filter(j => matches(j));\n    fillPlaceMenus();\n    $(\"vdPicked\").innerHTML = [...F.states.map(s => [\"st\", s, s === \"Remote\" ? \"Remote\" : s]), ...F.cities.map(c => [\"city\", c, c.split(\"|\")[0] + (c.split(\"|\")[1] ? \", \" + c.split(\"|\")[1] : \"\")])]\n      .map(([k, v, t]) => `<button type=\"button\" class=\"vd-pick\" data-k=\"${k}\" data-v=\"${esc(v)}\" title=\"Remove this filter\">${esc(t)} \u2715</button>`).join(\"\");\n    $(\"vdClear\").hidden = !(F.q || F.status || F.states.length || F.cities.length);\n    const vendors = new Set(jobs.map(j => j.vendor)), people = new Set(jobs.map(j => j.email || j.recruiter)), sts = new Set(jobs.flatMap(j => j.jobStates).filter(s => s !== \"Remote\"));\n    $(\"vdStats\").innerHTML = [[vendors.size, \"vendor companies\"], [people.size, \"recruiters\"], [jobs.length, \"jobs\"],\n      [count(jobs, \"applied\") + count(jobs, \"submitted\"), \"applied\"], [count(jobs, \"submitted\"), \"submitted\"], [sts.size, \"states\"]]\n      .map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join(\"\");\n    const list = groups(jobs);\n    if (!list.some(x => x.key === F.sel)) F.sel = list[0] ? list[0].key : \"\";\n    $(\"vdList\").innerHTML = list.length ? list.slice(0, F.shown).map(row).join(\"\") +\n      (list.length > F.shown ? `<button type=\"button\" class=\"vd-more\">Show ${Math.min(PAGE, list.length - F.shown)} more of ${list.length - F.shown}</button>` : \"\")\n      : `<div class=\"vd-none\">Nothing matches these filters.</div>`;\n    const cur = list.find(x => x.key === F.sel);\n    $(\"vdDetail\").innerHTML = cur ? detail(cur) : `<div class=\"empty\"><b>No vendors yet</b>Jobs you reply to show up here, grouped by vendor company.</div>`;\n    writeHash();\n  }\n\n  function row(x) {\n    const sts = statesOf(x.jobs), co = CO[x.vendor || x.key] || {};\n    const sub = x.kind === \"company\" ? `${(co.domains || []).join(\", \") || (co.personal ? \"personal email\" : \"no email\")} \u00b7 ${new Set(x.jobs.map(j => j.email || j.recruiter)).size} recruiter${new Set(x.jobs.map(j => j.email || j.recruiter)).size === 1 ? \"\" : \"s\"}`\n      : x.kind === \"recruiter\" ? `${esc(co.name || \"\")}${x.email ? \" \u00b7 \" + x.email : \"\"}`\n      : (n => `${n} vendor${n === 1 ? \"\" : \"s\"}`)(new Set(x.jobs.map(j => j.vendor)).size);\n    const pills = x.kind === \"state\" ? \"\" : sts.slice(0, 3).map(([s]) => `<i>${esc(s)}</i>`).join(\"\") + (sts.length > 3 ? `<i>+${sts.length - 3}</i>` : \"\");\n    const av = x.kind === \"state\" ? `<span class=\"vd-av st\">${esc(x.code === \"Remote\" ? \"RM\" : x.code === \"Not given\" ? \"?\" : x.code)}</span>`\n      : `<span class=\"vd-av ${x.kind === \"recruiter\" ? \"round\" : \"\"}\" style=\"--h:${hue(x.kind === \"company\" ? x.name : co.name)}\">${esc(initials(x.name))}</span>`;\n    return `<button type=\"button\" class=\"vd-row ${x.key === F.sel ? \"on\" : \"\"}\" data-key=\"${esc(x.key)}\">${av}\n      <span class=\"vd-main\"><b>${esc(x.name)}</b><small>${esc(sub)}</small></span>\n      <span class=\"vd-side\"><b>${x.jobs.length}</b><small>${x.jobs.length === 1 ? \"job\" : \"jobs\"} \u00b7 ${day(x.last)}</small><span class=\"vd-pills\">${pills}</span></span></button>`;\n  }\n\n  function placesBox(jobs) {\n    const st = {};\n    for (const j of jobs) {\n      if (!j.places.length) { const k = j.remote ? \"Remote\" : \"Not given\"; (st[k] = st[k] || {n: 0, cities: {}}).n++; continue; }\n      const seenSt = new Set();\n      for (const p of j.places) {\n        const k = p.state || \"Not given\"; st[k] = st[k] || {n: 0, cities: {}};\n        if (!seenSt.has(k)) { st[k].n++; seenSt.add(k); }\n        if (p.city) st[k].cities[p.city] = (st[k].cities[p.city] || 0) + 1;\n      }\n    }\n    const rows = Object.entries(st).sort((a, b) => b[1].n - a[1].n), max = Math.max(1, ...rows.map(r => r[1].n));\n    return `<div class=\"vd-h\">Where the jobs are</div><div class=\"vd-geo\">` + rows.map(([s, v]) =>\n      `<button type=\"button\" class=\"vd-geo-row\" data-state=\"${esc(s)}\" title=\"Filter to ${esc(D.states[s] || s)}\"><span class=\"vd-geo-st\">${esc(s)}</span>\n       <span class=\"vd-geo-bar\"><i style=\"width:${Math.round(v.n / max * 100)}%\"></i></span><span class=\"vd-geo-n\">${v.n}</span>\n       <span class=\"vd-geo-c\">${esc(Object.keys(v.cities).join(\", \") || (D.states[s] ? \"City not given\" : \"\"))}</span></button>`).join(\"\") + `</div>`;\n  }\n\n  // One row per job, used under each recruiter.\n  function jobRows(jobs) {\n    return `<table class=\"vd-t vd-jobs\"><tr><th>Date</th><th>Job</th><th>Client</th><th>Location</th><th>Status</th><th>Resume sent</th></tr>` +\n      jobs.map(j => `<tr data-open=\"${esc(j.id)}\" data-status=\"${j.status}\" data-source=\"${esc(j.source)}\" title=\"Open this job\">\n        <td class=\"nw\">${day(j.date)}</td><td><b>${esc(j.title)}</b>${j.rate ? `<small>${esc(j.rate)}</small>` : \"\"}</td><td>${esc(j.client || \"\u2014\")}</td>\n        <td>${j.places.length ? j.places.map(p => `<i class=\"vd-loc\">${esc(placeText(p))}</i>`).join(\"\") : `<i class=\"vd-loc ${j.remote ? \"rm\" : \"none\"}\">${j.remote ? \"Remote\" : \"Not given\"}</i>`}${j.mode && !(j.remote && !j.places.length) ? `<small>${esc(j.mode)}</small>` : \"\"}</td>\n        <td><span class=\"vd-st ${j.status}\">${ST_LABEL[j.status]}</span></td><td>${esc(j.resume || \"\u2014\")}</td></tr>`).join(\"\") + `</table>`;\n  }\n  // Recruiter -> their jobs. Each recruiter gets a header (name, email, phone, where their jobs are) and their jobs below.\n  function byRecruiter(jobs) {\n    const g = new Map();\n    for (const j of jobs) { const k = j.email || j.recruiter || \"?\"; if (!g.has(k)) g.set(k, []); g.get(k).push(j); }\n    return [...g.values()].sort((a, b) => b[0].date.localeCompare(a[0].date)).map(js => {\n      const j0 = js[0], phone = js.map(j => j.phone).find(Boolean), name = js.map(j => j.recruiter).find(Boolean) || j0.email || \"Recruiter not known\";\n      const sts = statesOf(js).map(([s]) => `<i>${esc(s)}</i>`).join(\"\");\n      return `<div class=\"vd-rec\"><div class=\"vd-rec-h\"><span class=\"vd-av round sm\" style=\"--h:${hue((CO[j0.vendor] || {}).name)}\">${esc(initials(name))}</span>\n        <span class=\"vd-rec-who\"><b>${esc(name)}</b><small>${j0.email ? `<a href=\"mailto:${esc(j0.email)}\">${esc(j0.email)}</a> <button type=\"button\" class=\"vd-cp\" data-copy=\"${esc(j0.email)}\">Copy</button>` : \"no email\"}${phone ? ` \u00b7 ${esc(phone)} <button type=\"button\" class=\"vd-cp\" data-copy=\"${esc(phone)}\">Copy</button>` : \"\"}</small></span>\n        <span class=\"vd-pills\">${sts}</span><span class=\"vd-rec-n\">${js.length} job${js.length === 1 ? \"\" : \"s\"}</span></div>${jobRows(js)}</div>`;\n    }).join(\"\");\n  }\n  // Company -> recruiters -> jobs (the Locations view).\n  function byCompany(jobs) {\n    const g = new Map();\n    for (const j of jobs) { if (!g.has(j.vendor)) g.set(j.vendor, []); g.get(j.vendor).push(j); }\n    return [...g.entries()].sort((a, b) => b[1].length - a[1].length).map(([k, js]) => {\n      const c = CO[k] || {}, people = new Set(js.map(j => j.email || j.recruiter)).size;\n      return `<div class=\"vd-co\"><div class=\"vd-co-h vd-goco\" data-key=\"${esc(k)}\" title=\"Open this vendor company\"><span class=\"vd-av\" style=\"--h:${hue(c.name)}\">${esc(initials(c.name))}</span>\n        <span class=\"vd-rec-who\"><b>${esc(c.name || \"Unknown vendor\")}</b><small>${esc((c.domains || []).join(\", \"))} \u00b7 ${people} recruiter${people === 1 ? \"\" : \"s\"} \u00b7 ${js.length} job${js.length === 1 ? \"\" : \"s\"}</small></span><span class=\"vd-open\">Open \u203a</span></div>${byRecruiter(js)}</div>`;\n    }).join(\"\");\n  }\n  const filterNote = (shown, total) => total > shown ? `<span class=\"vd-filtered\">${shown} of ${total} match your filters</span>` : \"\";\n  const copyBtn = `<button type=\"button\" class=\"small-btn vd-copyone\">Copy for Excel</button>`;\n\n  function tiles(jobs) {\n    const last = jobs.reduce((m, j) => j.date > m ? j.date : m, \"\");\n    return `<div class=\"vd-tiles\">` + [[jobs.length, \"Jobs\"], [count(jobs, \"applied\") + count(jobs, \"submitted\"), \"Applied\"], [count(jobs, \"submitted\"), \"Submitted\"],\n      [count(jobs, \"waiting\"), \"Waiting\"], [day(last), \"Last job\"]].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join(\"\") + `</div>`;\n  }\n\n  function detail(x) {\n    if (x.kind === \"company\") {\n      const c = CO[x.key] || {};\n      const everyJob = D.jobs.filter(j => j.vendor === x.key);\n      const others = D.companies.filter(o => o.key !== x.key && D.jobs.some(j => j.vendor === o.key)).sort((a, b) => a.name.localeCompare(b.name));\n      return `<div class=\"vd-card\"><div class=\"vd-head\"><span class=\"vd-av big\" style=\"--h:${hue(c.name)}\">${esc(initials(c.name))}</span>\n        <div class=\"vd-title\"><h2>${esc(c.name)}</h2><small>${esc((c.domains || []).join(\", \") || (c.personal ? \"Personal email address\" : \"No email address\"))}${c.renamed ? ` \u00b7 found as \u201c${esc(c.auto_name)}\u201d` : \"\"}</small></div>\n        <button type=\"button\" class=\"small-btn vd-rename\" data-key=\"${esc(c.key)}\" data-name=\"${esc(c.name)}\">Rename</button>\n        <select class=\"vd-merge\" data-key=\"${esc(c.key)}\" title=\"Same company under another email domain? Merge it into this one\"><option value=\"\">Merge another into this\u2026</option>${others.map(o => `<option value=\"${esc(o.key)}\">${esc(o.name)}</option>`).join(\"\")}</select></div>\n        ${c.merged && c.merged.length ? `<div class=\"vd-mergedlist\">Merged in: ${c.merged.map(k => `${esc(k.replace(/^addr:|^name:/, \"\"))} <button type=\"button\" class=\"vd-unmerge\" data-key=\"${esc(k)}\">Undo</button>`).join(\" \u00b7 \")}</div>` : \"\"}\n        ${tiles(everyJob)}</div>\n        <div class=\"vd-card\">${placesBox(everyJob)}</div>\n        <div class=\"vd-card\"><div class=\"vd-h\">Recruiters and the jobs you applied for with them <span>${new Set(x.jobs.map(j => j.email || j.recruiter)).size}</span>${filterNote(x.jobs.length, everyJob.length)}${copyBtn}</div>${byRecruiter(x.jobs)}</div>`;\n    }\n    if (x.kind === \"recruiter\") {\n      const c = CO[x.vendor] || {}, every = D.jobs.filter(j => (j.email || j.recruiter) === (x.email || x.name) && j.vendor === x.vendor);\n      const phone = every.map(j => j.phone).find(Boolean);\n      return `<div class=\"vd-card\"><div class=\"vd-head\"><span class=\"vd-av big round\" style=\"--h:${hue(c.name)}\">${esc(initials(x.name))}</span>\n        <div class=\"vd-title\"><h2>${esc(x.name)}</h2><small>${x.email ? `<a href=\"mailto:${esc(x.email)}\">${esc(x.email)}</a>` : \"No email\"}${phone ? \" \u00b7 \" + esc(phone) : \"\"} \u00b7 at <a href=\"#\" class=\"vd-goco\" data-key=\"${esc(x.vendor)}\">${esc(c.name || \"?\")}</a></small></div>\n        ${x.email ? `<button type=\"button\" class=\"small-btn vd-cp\" data-copy=\"${esc(x.email)}\">Copy email</button>` : \"\"}</div>${tiles(every)}</div>\n        <div class=\"vd-card\">${placesBox(every)}</div>\n        <div class=\"vd-card\"><div class=\"vd-h\">Jobs you applied for through ${esc(x.name)} <span>${x.jobs.length}</span>${filterNote(x.jobs.length, every.length)}${copyBtn}</div>${jobRows(x.jobs)}</div>`;\n    }\n    // a state: which vendors have jobs there, by city\n    const vend = new Map();\n    for (const j of x.jobs) { const v = vend.get(j.vendor) || {n: 0, cities: new Set()}; v.n++; j.places.filter(p => p.state === x.code && p.city).forEach(p => v.cities.add(p.city)); vend.set(j.vendor, v); }\n    const cities = {}; x.jobs.forEach(j => j.places.filter(p => p.state === x.code && p.city).forEach(p => cities[p.city] = (cities[p.city] || 0) + 1));\n    return `<div class=\"vd-card\"><div class=\"vd-head\"><span class=\"vd-av big st\">${esc(x.code === \"Remote\" ? \"RM\" : x.code === \"Not given\" ? \"?\" : x.code)}</span>\n      <div class=\"vd-title\"><h2>${esc(x.name)}</h2><small>${x.jobs.length} jobs from ${vend.size} vendor${vend.size === 1 ? \"\" : \"s\"}</small></div></div>\n      ${Object.keys(cities).length ? `<div class=\"vd-citychips\">${Object.entries(cities).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<button type=\"button\" class=\"vd-chip\" data-city=\"${esc(c + \"|\" + x.code)}\">${esc(c)} <b>${n}</b></button>`).join(\"\")}</div>` : \"\"}</div>\n      <div class=\"vd-card\"><div class=\"vd-h\">Vendor companies here, their recruiters and jobs <span>${vend.size}</span>${copyBtn}</div>${byCompany(x.jobs)}</div>`;\n  }\n\n  // State and City menus list only places that still have jobs once the other filters are applied.\n  function fillPlaceMenus() {\n    const pool = D.jobs.filter(j => matches(j, \"place\")), st = {}, ci = {};\n    for (const j of pool) {\n      j.jobStates.forEach(s => st[s] = (st[s] || 0) + 1);\n      j.places.forEach(p => { if (p.city && (!F.states.length || F.states.includes(p.state))) ci[cityKey(p)] = (ci[cityKey(p)] || 0) + 1; });\n    }\n    $(\"vdState\").innerHTML = `<option value=\"\">Add a state\u2026</option>` + Object.entries(st).filter(([s]) => !F.states.includes(s))\n      .sort((a, b) => (D.states[a[0]] || a[0]).localeCompare(D.states[b[0]] || b[0]))\n      .map(([s, n]) => `<option value=\"${esc(s)}\">${esc(s === \"Remote\" ? \"Remote\" : s + \" \u00b7 \" + (D.states[s] || \"\"))} (${n})</option>`).join(\"\");\n    $(\"vdCity\").innerHTML = `<option value=\"\">Add a city\u2026</option>` + Object.entries(ci).filter(([c]) => !F.cities.includes(c))\n      .sort((a, b) => a[0].localeCompare(b[0])).map(([c, n]) => `<option value=\"${esc(c)}\">${esc(c.replace(\"|\", \", \"))} (${n})</option>`).join(\"\");\n  }\n\n  function tsv(jobs) {\n    const head = [\"Date\", \"Vendor Company\", \"Recruiter\", \"Email\", \"Phone\", \"Job\", \"Client\", \"City\", \"State\", \"Work mode\", \"Status\", \"Resume sent\"];\n    const cell = v => asCell(String(v ?? \"\").replace(/[\\t\\r\\n]+/g, \" \"));\n    return [head, ...jobs.map(j => [j.date, (CO[j.vendor] || {}).name, j.recruiter, j.email, j.phone, j.title, j.client,\n      j.places.map(p => p.city).filter(Boolean).join(\" / \"), j.jobStates.join(\" / \"), j.mode, ST_LABEL[j.status], j.resume])].map(r => r.map(cell).join(\"\\t\")).join(\"\\n\");\n  }\n  function copy(text, btn) { (window.copyText || ((t) => navigator.clipboard.writeText(t)))(text, btn, \"Copied\"); }\n  async function post(url, body) {\n    const r = await fetch(url, {method: \"POST\", headers: {\"Content-Type\": \"application/json\", \"Accept\": \"application/json\"}, body: JSON.stringify(body)});\n    if (!r.ok) { (window.toast || alert)(\"Couldn't save that. Is the app still running?\", true); return false; }\n    return true;\n  }\n\n  // ---------- events ----------\n  document.querySelectorAll(\".vd-tabs button\").forEach(b => b.onclick = () => { F.mode = b.dataset.mode; F.sel = \"\"; F.shown = PAGE; render(); });\n  document.querySelectorAll(\"#vdStatus .vd-chip\").forEach(b => b.onclick = () => { F.status = b.dataset.s; F.shown = PAGE; render(); });\n  let qt; $(\"vdQ\").oninput = e => { clearTimeout(qt); qt = setTimeout(() => { F.q = e.target.value.trim(); F.shown = PAGE; render(); }, 120); };\n  $(\"vdSort\").onchange = e => { F.sort = e.target.value; render(); };\n  $(\"vdState\").onchange = e => { if (e.target.value) F.states.push(e.target.value); F.shown = PAGE; render(); };\n  $(\"vdCity\").onchange = e => { if (e.target.value) F.cities.push(e.target.value); F.shown = PAGE; render(); };\n  $(\"vdClear\").onclick = () => { F.q = \"\"; F.status = \"\"; F.states = []; F.cities = []; render(); };\n  $(\"vdCopy\").onclick = e => copy(tsv(D.jobs.filter(j => matches(j))), e.currentTarget);\n  $(\"vdPicked\").onclick = e => { const b = e.target.closest(\".vd-pick\"); if (!b) return;\n    const k = b.dataset.k === \"st\" ? \"states\" : \"cities\"; F[k] = F[k].filter(v => v !== b.dataset.v); render(); };\n  $(\"vdList\").onclick = e => {\n    if (e.target.closest(\".vd-more\")) { F.shown += PAGE; render(); return; }\n    const r = e.target.closest(\".vd-row\"); if (!r) return;\n    F.sel = r.dataset.key; render();\n    if (innerWidth < 1000) $(\"vdDetail\").scrollIntoView({behavior: \"smooth\"});\n  };\n  $(\"vdDetail\").onclick = async e => {\n    const t = e.target;\n    const cp = t.closest(\".vd-cp\"); if (cp) { copy(cp.dataset.copy, cp); return; }\n    if (t.closest(\".vd-copyone\")) { const tr = [...t.closest(\".vd-card\").querySelectorAll(\"tr[data-open]\")].map(r => D.jobs.find(j => j.id === r.dataset.open)); copy(tsv(tr), t.closest(\"button\")); return; }\n    const geo = t.closest(\".vd-geo-row\"); if (geo) { const s = geo.dataset.state; if (s !== \"Not given\" && !F.states.includes(s)) F.states.push(s); render(); return; }\n    const city = t.closest(\"[data-city]\"); if (city) { if (!F.cities.includes(city.dataset.city)) F.cities.push(city.dataset.city); render(); return; }\n    const go = t.closest(\".vd-goco, .vd-goco-row\"); if (go) { e.preventDefault(); F.mode = \"companies\"; F.sel = go.dataset.key; render(); return; }\n    if (t.closest(\"a\")) return;\n    const ren = t.closest(\".vd-rename\");\n    if (ren) { const n = prompt(\"Vendor company name (leave empty to use the name found in the emails):\", ren.dataset.name); if (n === null) return;\n      if (await post(\"\u0001/vendors/rename\", {key: ren.dataset.key, name: n})) location.reload(); return; }\n    const un = t.closest(\".vd-unmerge\"); if (un) { if (await post(\"\u0001/vendors/unmerge\", {key: un.dataset.key})) location.reload(); return; }\n    const tr = t.closest(\"tr[data-open]\");\n    if (tr) {  // applied and submitted jobs open on Sent, waiting ones where you review them, passed ones on Not applying\n      const id = tr.dataset.open, s = tr.dataset.status;\n      location.href = s === \"waiting\" ? (tr.dataset.source === \"chat\" ? \"\u0001/?view=chat#job-\" : \"\u0001/#job-\") + id : s === \"not_applying\" ? \"\u0001/?view=skipped\" : \"\u0001/?view=sent#sent-\" + id;\n    }\n  };\n  $(\"vdDetail\").onchange = async e => {\n    const m = e.target.closest(\".vd-merge\"); if (!m || !m.value) return;\n    const from = CO[m.value];\n    if (!confirm(`Show ${from.name} as part of ${CO[m.dataset.key].name}? Their recruiters and jobs move here. You can undo this.`)) { m.value = \"\"; return; }\n    if (await post(\"\u0001/vendors/merge\", {keys: [m.value], into: m.dataset.key})) location.reload();\n  };\n  window.addEventListener(\"hashchange\", () => { readHash(); render(); });\n  readHash(); render();\n})();\n</script>");
return o; };
T["chat_quick.html"] = (c, R) => { let o = "";
o += ("<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<title>Start-Chey-Bey</title>\n<link rel=\"stylesheet\" href=\"\u0001/static/app.css?v=");
o += R.out((R.truth((c.css_version !== undefined)) ? c.css_version() : 1));
o += ("\">\n<script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">if (localStorage.getItem(\"theme\")) document.documentElement.dataset.theme = localStorage.getItem(\"theme\");</script>\n<style>\n  body { display: block; padding: 18px 20px; background: var(--bg, #f7f8fa); }\n  .q { font-size: 14px; line-height: 1.45; }\n  .q b { display: block; font-size: 15px; margin-bottom: 4px; }\n  .q.ok b { color: var(--green); } .q.err b { color: var(--red); }\n  .q .acts { margin-top: 12px; display: flex; gap: 8px; }\n  .q .muted { color: #6b7280; font-size: 12.5px; }\n</style>\n</head>\n<body>\n<!-- Opened by the \"Send to Start-Chey-Bey\" bookmark from Google Chat. It adds the job, tells the open app tab\n     to show it, and closes itself, so you stay in Chat and no new tab piles up. -->\n<div class=\"q\" id=\"q\"><b>Adding the job\u2026</b></div>\n<script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">\nconst q = document.getElementById(\"q\");\nconst channel = new BroadcastChannel(\"jobreplies\");\nfunction show(cls, title, text, actions) {\n  q.className = \"q \" + cls; q.innerHTML = \"<b></b><div></div><div class='acts'></div>\";\n  q.children[0].textContent = title; q.children[1].textContent = text;\n  (actions || []).forEach(([label, fn]) => { const b = document.createElement(\"button\"); b.className = \"small-btn\";\n    b.textContent = label; b.onclick = fn; q.children[2].appendChild(b); });\n}\n// If the app is not open in any tab, open it on this job (this window becomes that tab).\nfunction openInApp(id) { location.href = \"\u0001/?view=chat\" + (id ? \"#job-\" + id : \"\"); }\n(async () => {\n  let [text, by] = location.hash.slice(6).split(\"&by=\");\n  try { text = decodeURIComponent(text || \"\"); by = decodeURIComponent(by || \"\"); } catch (e) {}\n  history.replaceState(null, \"\", location.pathname);\n  if (!text.trim()) { show(\"err\", \"Nothing was selected\", \"Highlight the job description in Google Chat first, then click the bookmark.\", [[\"Close\", () => close()]]); return; }\n  const body = new FormData(); body.append(\"text\", text); body.append(\"shared_by\", by);\n  let res, data;\n  try { res = await fetch(\"\u0001/chat/add\", {method: \"POST\", body, headers: {\"X-Requested-With\": \"fetch\"}}); data = await res.json(); }\n  catch (e) { show(\"err\", \"Couldn't add it\", \"Is the app still running?\", [[\"Close\", () => close()]]); return; }\n  // Is the app open in another tab? It answers on the shared channel.\n  let appOpen = false; channel.onmessage = e => { if (e.data && e.data.type === \"here\") appOpen = true; };\n  channel.postMessage({type: data.ok ? \"added\" : \"exists\", id: data.id, info: data.ok ? data.info : data.error, title: data.title || \"\", status: data.status || \"\"});\n  await new Promise(r => setTimeout(r, 300));\n  if (data.ok) {\n    show(\"ok\", \"\u2713 Added to From chat\", (data.title ? data.title + \". \" : \"\") + (data.shared_by ? \"Shared by \" + data.shared_by + \". \" : \"\")\n         + (data.to ? \"Will email \" + data.to + \".\" : \"No email address found; add one before applying.\"),\n         [[\"Open it\", () => openInApp(data.id)], [\"Close\", () => close()]]);\n    if (appOpen) setTimeout(() => close(), 2500);\n  } else {\n    show(\"err\", data.error || \"Couldn't add it\", data.id ? \"\" : \"\", data.id ? [[\"Open it\", () => openInApp(data.status === \"pending_review\" ? data.id : \"\")], [\"Close\", () => close()]] : [[\"Close\", () => close()]]);\n  }\n  if (!data.ok) return;\n  const p = document.createElement(\"div\"); p.className = \"muted\"; p.style.marginTop = \"10px\";\n  p.textContent = appOpen ? \"It's in your Start-Chey-Bey tab. This window closes by itself.\" : \"Start-Chey-Bey isn't open in a tab, so click Open it to review it.\";\n  q.appendChild(p);\n})();\n</script>\n</body>\n</html>");
return o; };
T["web_resumes.html"] = (c, R) => { let o = "";
o += ("<script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">ON[\"9ce680b47c\"] = function (event) { parent.JR.rescan() };\nON[\"abe96dd937\"] = function (event) { parent.JR.pickResumes() };\n</script>\n");
o += ("\n<div class=\"card\">\n  <div class=\"row\" style=\"margin:0;align-items:center\">\n    <b>");
o += R.out((R.truth(R.get(c.folder, "name")) ? R.cat("Folder: ", R.get(c.folder, "name")) : "No folder picked yet"));
o += ("</b>\n    <span class=\"spacer\"></span>\n    ");
if (R.truth(R.get(c.folder, "name"))) {
o += ("<button type=\"button\" data-on-click=\"9ce680b47c\">Check the folder again</button>");
}
o += ("\n    <button type=\"button\" class=\"");
o += R.out((R.truth(!R.truth(R.get(c.folder, "name"))) ? "primary" : undefined));
o += ("\" data-on-click=\"abe96dd937\">");
o += R.out((R.truth(R.get(c.folder, "name")) ? "Pick another folder" : "Pick your resumes folder"));
o += ("</button>\n  </div>\n  <p class=\"muted\">Keep your resumes as Word files (.docx) or PDFs with selectable text in one folder on your computer. They are read in this tab each time you open the app, and they never leave your computer except as the attachment of a reply you approve. For every job, the app checks each resume against the job's skills, picks the best match and tells you what's missing. To add, change or remove a resume, do it in the folder, then click <b>Check the folder again</b>.</p>\n  ");
if (R.truth(R.get(c.folder, "ignored"))) {
o += ("<p class=\"muted\">Left out: ");
{
const l1 = R.list(R.get(c.folder, "ignored"));
for (let i1 = 0; i1 < l1.length; i1++) {
const v_x = l1[i1], v_loop = R.loop(i1, l1.length);
o += R.out(R.get(v_x, "file"));
o += (" (");
o += R.out(R.get(v_x, "why"));
o += (")");
o += R.out((R.truth(!R.truth(R.get(v_loop, "last"))) ? "; " : undefined));
}
}
o += (".</p>");
}
o += ("\n</div>\n");
if (R.truth(c.resume_rows)) {
o += ("\n<table>\n  <tr><th>Name</th><th>File</th><th>Status</th><th></th></tr>\n  ");
{
const l2 = R.list(c.resume_rows);
for (let i2 = 0; i2 < l2.length; i2++) {
const v_r = l2[i2], v_loop = R.loop(i2, l2.length);
o += ("\n  <tr>\n    <td>");
if (R.truth(((R.get(v_r, "status") === "missing")))) {
o += R.out(R.get(v_r, "name"));
} else {
o += ("<form method=\"post\" action=\"\u0001/resumes/");
o += R.out(R.f.urlencode(R.get(v_r, "id")));
o += ("/rename\" class=\"row\" style=\"margin:0\">\n      <input type=\"text\" name=\"name\" value=\"");
o += R.out(R.get(v_r, "name"));
o += ("\" required style=\"max-width:300px\"><button>Rename</button></form>");
}
o += ("</td>\n    <td>");
o += R.out(R.get(v_r, "id"));
o += ("</td>\n    <td>");
if (R.truth(((R.get(v_r, "status") === "missing")))) {
o += ("<span class=\"pill warn\">not in the folder</span>");
} else if (R.truth(((R.get(v_r, "status") === "changed")))) {
o += ("<span class=\"pill good\">updated</span>");
} else if (R.truth(((R.get(v_r, "status") === "new")))) {
o += ("<span class=\"pill good\">new</span>");
} else {
o += ("<span class=\"muted\">ready</span>");
}
o += ("</td>\n    <td style=\"white-space:nowrap\">");
if (R.truth(((R.get(v_r, "status") === "missing")))) {
o += ("<form method=\"post\" action=\"\u0001/resumes/");
o += R.out(R.f.urlencode(R.get(v_r, "id")));
o += ("/forget\" style=\"display:inline\"><button title=\"Take it off this list\">Forget</button></form>");
} else {
o += ("<a class=\"resume-link\" data-id=\"");
o += R.out(R.get(v_r, "id"));
o += ("\" data-name=\"");
o += R.out(R.get(v_r, "name"));
o += ("\">View</a>");
}
o += ("</td>\n  </tr>\n  ");
}
}
o += ("\n</table>\n");
} else {
o += ("\n<div class=\"empty\"><b>No resumes yet</b>Pick the folder that holds your Word or PDF resumes.</div>\n");
}
return o; };
T["web_settings.html"] = (c, R) => { let o = "";
o += ("<script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">ON[\"1f990d8aa5\"] = function (event) { parent.JR.otherAccount() };\nON[\"28714ae0d7\"] = function (event) { parent.JR.switchDb() };\nON[\"38cbcf1492\"] = function (event) { parent.JR.signIn() };\nON[\"432be59faf\"] = function (event) { parent.JR.downloadProtected() };\nON[\"6d9c9c89b3\"] = function (event) { parent.JR.downloadDb() };\nON[\"a6d5c77c14\"] = function (event) { parent.JR.lockNow() };\nON[\"c93cf41a9a\"] = function (event) { parent.JR.pickBackup() };\nON[\"f263694d34\"] = function (event) { parent.JR.signOut() };\n</script>\n");
o += ("\n<form id=\"preferences\" method=\"post\" action=\"\u0001/settings\" class=\"card\" style=\"max-width:760px\">\n  <h3>Your details</h3>\n  <p class=\"muted\">Used at the end of every reply.</p>\n  <div class=\"row\"><input type=\"text\" name=\"candidate_name\" value=\"");
o += R.out(R.get(c.config, "candidate_name"));
o += ("\" placeholder=\"Your name\" aria-label=\"Your name\"></div>\n  <div class=\"row\"><input type=\"text\" name=\"candidate_phone\" value=\"");
o += R.out(R.get(c.config, "candidate_phone"));
o += ("\" placeholder=\"Your phone\" aria-label=\"Your phone\"></div>\n  <div class=\"row\"><input type=\"text\" name=\"candidate_email\" value=\"");
o += R.out(R.get(c.config, "candidate_email"));
o += ("\" placeholder=\"Your email\" aria-label=\"Your email\"></div>\n\n  <h3 style=\"margin-top:22px\">Default Cc</h3>\n  <p class=\"muted\">Separate email addresses with commas. You can change or clear Cc on each job. Test mode always omits Cc.</p>\n  <div class=\"row\"><label for=\"default-cc\">Email jobs</label>\n    <input id=\"default-cc\" type=\"email\" name=\"default_cc\" value=\"");
o += R.out(R.get(c.config, "default_cc"));
o += ("\" multiple placeholder=\"team@example.com, manager@example.com\"></div>\n  <h3 style=\"margin-top:22px\">Chat contacts</h3>\n  <p class=\"muted\">Chat jobs copy the sharer\u2019s email when available. For names only, enter one matching name and email per line. Email job defaults do not apply.</p>\n  <textarea name=\"chat_contacts\" aria-label=\"Chat contacts\" rows=\"4\" style=\"width:100%\" placeholder=\"Ravi Kumar = ravi@example.com\">");
o += R.out(R.get(c.config, "chat_contacts"));
o += ("</textarea>\n\n  <h3 style=\"margin-top:22px\">Test mode</h3>\n  <div class=\"row\"><label><input type=\"checkbox\" name=\"test_mode\" value=\"1\" ");
o += R.out((R.truth(R.get(c.config, "test_mode")) ? "checked" : undefined));
o += ("> Replies go only to my test address, never to a recruiter</label></div>\n  <div class=\"row\"><input type=\"text\" inputmode=\"email\" name=\"test_recipient\" value=\"");
o += R.out(R.get(c.config, "test_recipient"));
o += ("\" placeholder=\"Test address, e.g. your own email\" aria-label=\"Test address\"></div>\n  <div class=\"row\"><label><input type=\"checkbox\" name=\"send_enabled\" value=\"1\" ");
o += R.out((R.truth(R.get(c.config, "send_enabled")) ? "checked" : undefined));
o += ("> Approving sends the email (off: it saves a draft in Gmail)</label></div>\n\n  <p id=\"delivery-preview\" role=\"status\" class=\"note\"></p>\n  <script nonce=\"");
o += R.out(c.csp_nonce);
o += ("\">\n  (() => {\n    const form = document.getElementById(\"preferences\");\n    const preview = document.getElementById(\"delivery-preview\");\n    function describeDelivery() {\n      const { test_mode, test_recipient, send_enabled } = form.elements;\n      const recipient = test_mode.checked ? test_recipient.value.trim() : \"the recipient on each job\";\n      preview.classList.toggle(\"flag\", send_enabled.checked && !test_mode.checked);\n      preview.textContent = !recipient ? \"Enter a test address to save these settings.\"\n        : send_enabled.checked ? \"After saving, approval sends email to \" + recipient + \".\"\n        : \"After saving, approval creates a Gmail draft addressed to \" + recipient + \". Nothing is sent.\";\n    }\n    form.addEventListener(\"input\", describeDelivery);\n    describeDelivery();\n  })();\n  </script>\n  <h3 style=\"margin-top:22px\">Checking Gmail</h3>\n  <div class=\"row\"><label>Look at emails from the last <input type=\"number\" name=\"days_back\" min=\"1\" max=\"90\" value=\"");
o += R.out(R.get(c.config, "days_back"));
o += ("\" style=\"width:80px;font:inherit;padding:6px 8px;border:1px solid var(--border-strong);border-radius:7px\"> days</label></div>\n  <div class=\"row\"><label><input type=\"checkbox\" name=\"auto_check\" value=\"1\" ");
o += R.out((R.truth(R.get(c.config, "auto_check")) ? "checked" : undefined));
o += ("> Check by itself every</label> <input type=\"number\" name=\"auto_check_seconds\" min=\"30\" max=\"3600\" value=\"");
o += R.out(R.get(c.config, "auto_check_seconds"));
o += ("\" style=\"width:80px;font:inherit;padding:6px 8px;border:1px solid var(--border-strong);border-radius:7px\" aria-label=\"Seconds between checks\"> seconds while this tab is open</div>\n  <div class=\"row\"><button class=\"primary\">Save settings</button></div>\n</form>\n\n<div class=\"card\" style=\"max-width:760px\">\n  <h3>Gmail</h3>\n  <p class=\"muted\">");
o += R.out((R.truth(c.account) ? R.cat("Signed in as ", c.account, ".") : "Not signed in."));
o += (" ");
if (R.truth(c.owner)) {
o += ("These jobs belong to <b>");
o += R.out(c.owner);
o += ("</b>, and no other account can be used with them. Another Gmail account gets its own, so they never mix.");
} else {
o += ("The first account you sign in with becomes the owner of these jobs.");
}
o += (" Google ends each sign-in after about an hour; the app asks you to reconnect when that happens.</p>\n  <div class=\"row\">\n    <button type=\"button\" data-on-click=\"38cbcf1492\">");
o += R.out((R.truth(c.account) ? "Sign in again" : "Sign in to Gmail"));
o += ("</button>\n    <button type=\"button\" data-on-click=\"1f990d8aa5\">Use another Gmail account</button>\n    ");
if (R.truth(c.account)) {
o += ("<button type=\"button\" data-on-click=\"f263694d34\">Sign out</button>");
}
o += ("\n  </div>\n</div>\n\n<div class=\"card\" style=\"max-width:760px\">\n  <h3>Google Chat shortcut</h3>\n  <p class=\"muted\">Select a job in Google Chat, press the keys, and it opens here. It's a small extension for Chrome and Edge on a computer.</p>\n  <div class=\"row\"><a class=\"btn\" href=\"../extension.html\" target=\"_blank\">Show me the steps</a></div>\n</div>\n\n<div class=\"card\" style=\"max-width:760px\">\n  <h3>Your jobs</h3>\n  <p class=\"muted\">");
o += R.out(c.store_info);
o += (" Only encrypted copies require a password. Browser data, automatic backups and Excel files remain unencrypted.</p>\n  <div class=\"row\">\n    ");
if (R.truth(c.can_backup)) {
o += ("<button type=\"button\" data-on-click=\"c93cf41a9a\">");
o += R.out((R.truth(c.has_backup) ? "Use another backup folder" : "Pick a backup folder"));
o += ("</button>");
}
o += ("\n    <button type=\"button\" data-on-click=\"432be59faf\">Save encrypted copy</button>\n    <button type=\"button\" data-on-click=\"6d9c9c89b3\">Save a copy (plain JSON)</button>\n    <a class=\"btn\" href=\"\u0001/export.xlsx\" download=\"applications.xlsx\">Download as Excel</a>\n    <button type=\"button\" data-on-click=\"a6d5c77c14\">Lock this tab</button>\n    <button type=\"button\" data-on-click=\"28714ae0d7\">Use another account's jobs</button>\n  </div>\n</div>");
return o; };
