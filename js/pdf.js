// Only load PDF.js when the folder actually contains a PDF. No document URLs or remote assets.
import { escapeHtml } from "./view.js";

export async function pdfText(buffer) {
  const pdf = await import("../vendor/pdfjs-6.5.438/build/pdf.min.mjs");
  pdf.GlobalWorkerOptions.workerSrc = new URL("../vendor/pdfjs-6.5.438/build/pdf.worker.min.mjs", import.meta.url).href;
  const task = pdf.getDocument({ data: new Uint8Array(buffer), useWasm: false, disableFontFace: true });
  try {
    const doc = await task.promise;
    if (doc.numPages > 40) throw Error("Please use a resume of 40 pages or fewer.");
    let text = "";
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const { items } = await page.getTextContent();
      for (const item of items) {
        text += item.str + (item.hasEOL ? "\n" : " ");
        if (text.length > 500000) throw Error("Too much text for a resume.");
      }
      page.cleanup();
      text += "\n";
    }
    if (!text.trim()) throw Error("No selectable text. Run OCR or use the original Word file.");
    return text.trim();
  } catch (e) {
    if (e.name === "PasswordException") throw Error("Save an unlocked PDF first.");
    throw e;
  } finally { await task.destroy(); }
}

export function pdfPage(text, name) {
  return `<!doctype html><meta charset="utf-8"><title>${escapeHtml(name)}</title>
    <style>body{font:16px/1.6 system-ui;max-width:760px;margin:24px auto;padding:0 24px}article{white-space:pre-wrap;overflow-wrap:anywhere}</style>
    <h2>${escapeHtml(name)}</h2><p>Text used for matching. Download to see the original PDF layout.</p><article>${escapeHtml(text)}</article>`;
}
