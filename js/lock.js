// The passcode screen. js/start.js and extension.html wait for it, so nothing else runs or shows before the right code is typed.
// shortcut: the check runs in the browser, so it keeps casual visitors out, not someone who reads this code. Real protection needs a server.
const HASH = "dd130a849d7b29e5541b05d2f7f86a4acd4f1ec598c1c9438783f56bc4f0ff80";  // SHA-256 of the passcode; README says how to change it
const main = document.querySelector("main");
let kept = null;
try { kept = localStorage.getItem("lock"); } catch { /* storage is blocked: asks at every visit */ }
if (kept !== HASH) await new Promise(open => {  // a new passcode has another hash, so every browser is asked again
  const form = document.createElement("form");
  form.id = "lock"; form.className = "card";
  form.innerHTML = `<h1>Start-Chey-Bey</h1><label for="lock-code">Enter the passcode to continue</label>
    <input type="password" aria-label="Passcode" id="lock-code" autocomplete="current-password" required autofocus>
    <p class="err" role="alert"></p><button class="primary">Open</button>`;
  const code = form.querySelector("input"), error = form.querySelector(".err");
  form.onsubmit = async e => {
    e.preventDefault();
    const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code.value)));
    if ([...bytes].map(b => b.toString(16).padStart(2, "0")).join("") !== HASH) { error.textContent = "That passcode isn't right. Try again."; return code.select(); }
    try { localStorage.setItem("lock", HASH); } catch { /* storage is blocked */ }
    form.remove(); open();
  };
  document.body.prepend(form); code.focus();
});
main.hidden = false;
