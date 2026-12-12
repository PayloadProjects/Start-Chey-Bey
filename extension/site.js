// Runs in the Start-Chey-Bey tab. When the page says it's ready for jobs, wake the extension so it hands over any that wait.
// It carries no job and takes no orders: the extension decides what goes where.
addEventListener("jr-ready", () => { if (chrome.runtime?.id) chrome.runtime.sendMessage("ready").catch(() => {}); });
