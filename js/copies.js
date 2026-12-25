// Version 1 fixes the KDF and its cost. Imported files cannot choose algorithms or work factors.
const format = "job-replies-encrypted";
const utf8 = new TextEncoder();
function encode(bytes) {
  const pieces = [];
  for (let i = 0; i < bytes.length; i += 32766)
    pieces.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 32766))));
  return pieces.join("");
}
const decode = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));

async function keyFor(password, salt) {
  const base = await crypto.subtle.importKey("raw", utf8.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

export async function protect(text, password) {
  if (password.length < 12) throw Error("Use at least 12 characters.");
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const bytes = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFor(password, salt), utf8.encode(text));
  return JSON.stringify({ app: format, version: 1, salt: encode(salt), iv: encode(iv), data: encode(new Uint8Array(bytes)) });
}

export async function unlockCopy(text, ask) {
  let copy;
  try { copy = JSON.parse(text); } catch { return text; } // readDb handles malformed plain files
  if (copy?.app !== format) return text;
  if (copy.version !== 1) throw Error("Unsupported encrypted copy version.");
  if (copy.salt?.length !== 24 || copy.iv?.length !== 16 || typeof copy.data !== "string")
    throw Error("Incomplete encrypted copy.");
  const password = await ask();
  if (!password) throw new DOMException("Cancelled", "AbortError");
  try {
    const salt = decode(copy.salt), iv = decode(copy.iv);
    if (salt.length !== 16 || iv.length !== 12) throw Error();
    const bytes = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await keyFor(password, salt), decode(copy.data));
    return new TextDecoder().decode(bytes);
  } catch { throw Error("Incorrect password or damaged copy. Please open the file again."); }
}

// Keep the password out of the URL, storage and dialog returnValue.
export function copyPassword(create = false) {
  const box = document.getElementById("copy-password");
  const { password, confirmPassword } = box.querySelector("form").elements;
  box.querySelector("h2").textContent = create ? "Save an encrypted copy" : "Open encrypted copy";
  box.querySelector("p").textContent = create
    ? "Use at least 12 characters. Keep the password somewhere safe. It cannot be recovered."
    : "Enter the password you chose when saving this copy.";
  password.autocomplete = create ? "new-password" : "current-password";
  confirmPassword.disabled = confirmPassword.parentElement.hidden = !create;
  const validate = () => confirmPassword.setCustomValidity(create && password.value !== confirmPassword.value ? "Passwords must match." : "");
  password.oninput = confirmPassword.oninput = validate;
  box.returnValue = "";
  validate();
  return new Promise(resolve => {
    box.onclose = () => {
      const value = box.returnValue === "ok" ? password.value : null;
      box.querySelector("form").reset();
      resolve(value);
    };
    box.showModal();
  });
}
