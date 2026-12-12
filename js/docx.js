// Reads Word files (.docx) in the browser with no library: the text for matching (the same text, in the same order,
// the Mac app reads) and a simple page for the View button. Also writes the Excel download.
const dec = new TextDecoder();

// ---------- Zip (a .docx or .xlsx is a zip of XML files) ----------
const MAX = 50e6;  // a small zip can unpack to gigabytes, whatever size it claims
async function inflate(bytes) {
  const parts = [];
  let size = 0;
  for await (const p of new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))) {
    if ((size += p.length) > MAX) throw new Error("too big to read");
    parts.push(p);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
/** One file out of a zip, as text. "" when it isn't there. */
export async function unzip(buffer, wanted) {
  const b = new Uint8Array(buffer), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let end = b.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("not a Word file");
  let p = v.getUint32(end + 16, true);
  for (let n = v.getUint16(end + 10, true); n > 0; n--) {
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), full = v.getUint32(p + 24, true), len = v.getUint16(p + 28, true);
    if (dec.decode(b.subarray(p + 46, p + 46 + len)) === wanted) {
      if (full > MAX) throw new Error("too big to read");
      const at = v.getUint32(p + 42, true), start = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true);
      const data = b.subarray(start, start + size);
      return dec.decode(method ? await inflate(data) : data);
    }
    p += 46 + len + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return "";
}

// ---------- XML, just enough for Word's document.xml ----------
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const unxml = s => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (m, h, d, n) => h ? String.fromCodePoint(parseInt(h, 16)) : d ? String.fromCodePoint(+d) : ENT[n] ?? m);
function parseXml(xml) {
  const root = { tag: "", kids: [], attrs: "" }, stack = [root];
  for (const m of xml.matchAll(/<(\/)?([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/)?>|<[?!][^>]*>|([^<]+)/g)) {
    const top = stack[stack.length - 1];
    if (m[5] !== undefined) top.kids.push(unxml(m[5]));
    else if (!m[2]) continue;
    else if (m[1]) { if (stack.length > 1) stack.pop(); }
    else { const n = { tag: m[2], attrs: m[3] || "", kids: [] }; top.kids.push(n); if (!m[4]) stack.push(n); }
  }
  return root;
}
const kids = (n, tag) => n ? n.kids.filter(k => k.tag === tag) : [];
const kid = (n, tag) => kids(n, tag)[0];
const attr = (n, name) => n ? (new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)`).exec(n.attrs) || [])[1] : undefined;

const runsOf = p => p.kids.flatMap(k => k.tag === "w:r" ? [k] : k.tag === "w:hyperlink" ? kids(k, "w:r") : []);
const runText = r => r.kids.map(k => k.tag === "w:t" ? k.kids.join("") : k.tag === "w:tab" || k.tag === "w:ptab" ? "\t" : k.tag === "w:cr" ? "\n"
  : k.tag === "w:br" ? (["page", "column"].includes(attr(k, "w:type")) ? "" : "\n") : k.tag === "w:noBreakHyphen" ? "-" : "").join("");
const paraText = p => runsOf(p).map(runText).join("");
/** A table's cells in order; merged cells repeat, as they do in the Mac app. */
function rowsOf(table) {
  let above = [];
  return kids(table, "w:tr").map(tr => {
    const row = [];
    for (const tc of kids(tr, "w:tc")) {
      const pr = kid(tc, "w:tcPr"), merge = kid(pr, "w:vMerge"), cell = merge && attr(merge, "w:val") !== "restart" ? above[row.length] || tc : tc;
      for (let i = Math.min(63, Number(attr(kid(pr, "w:gridSpan"), "w:val")) || 1); i > 0; i--) row.push(cell);
    }
    return above = row;
  });
}
const bodyOf = async buffer => {
  const xml = await unzip(buffer, "word/document.xml");
  if (!xml) throw new Error("not a Word file");
  return kid(kid(parseXml(xml), "w:document"), "w:body");
};

/** The resume's text: paragraphs first, then table cells. */
export async function docxText(buffer) {
  const body = await bodyOf(buffer);
  return [...kids(body, "w:p").map(paraText), ...kids(body, "w:tbl").flatMap(t => rowsOf(t).flat().map(c => kids(c, "w:p").map(paraText).join("\n")))]
    .filter(t => t.trim()).join("\n");
}

// ---------- The View panel ----------
const html = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const on = (pr, tag) => { const n = kid(pr, tag); return n && !["0", "false", "none"].includes(attr(n, "w:val")); };
function paraHtml(p) {
  const pr = kid(p, "w:pPr"), style = attr(kid(pr, "w:pStyle"), "w:val") || "";
  const text = runsOf(p).map(r => {
    const rp = kid(r, "w:rPr");
    let t = html(runText(r)).replace(/\n/g, "<br>").replace(/\t/g, " &emsp;");
    if (on(rp, "w:b")) t = `<b>${t}</b>`;
    if (on(rp, "w:i")) t = `<i>${t}</i>`;
    if (on(rp, "w:u")) t = `<u>${t}</u>`;
    return t;
  }).join("");
  if (!text.trim()) return "";
  const head = /^(?:Heading|Title)(\d)?/i.exec(style);
  if (head) return `<h${Math.min(4, Number(head[1]) || 1)}>${text}</h${Math.min(4, Number(head[1]) || 1)}>`;
  if (kid(pr, "w:numPr") || /^List/i.test(style)) return `<li>${text}</li>`;
  return `<p${attr(kid(pr, "w:jc"), "w:val") === "center" ? ' class="c"' : ""}>${text}</p>`;
}
const blocks = n => n.kids.map(k => k.tag === "w:p" ? paraHtml(k) : k.tag === "w:tbl"
  ? `<table>${kids(k, "w:tr").map(tr => `<tr>${kids(tr, "w:tc").map(tc => `<td>${blocks(tc)}</td>`).join("")}</tr>`).join("")}</table>` : "").join("");
export async function docxPage(buffer, name) {
  return `<!doctype html><meta charset="utf-8"><title>${html(name)}</title><style>body{font:14px/1.5 Calibri,Arial,sans-serif;max-width:800px;margin:24px auto;padding:0 28px;color:#111}
table{border-collapse:collapse}td{border:1px solid #ddd;padding:4px 6px;vertical-align:top}p{margin:4px 0}.c{text-align:center}h1,h2,h3,h4{margin:14px 0 4px;font-size:16px}li{margin:2px 0 2px 20px}</style>`
    + blocks(await bodyOf(buffer));
}

// ---------- Excel download ----------
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc32 = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
export function zip(files, type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
  const out = [], dir = [], enc = new TextEncoder();
  let at = 0, dirSize = 0;
  const pack = (n, parts) => { const b = new Uint8Array(n), v = new DataView(b.buffer); let p = 0; for (const [size, x] of parts) { size === 4 ? v.setUint32(p, x, true) : v.setUint16(p, x, true); p += size; } return b; };
  for (const [name, text] of Object.entries(files)) {
    const n = enc.encode(name), data = enc.encode(text), same = [[2, 0x800], [2, 0], [2, 0], [2, 0x21], [4, crc32(data)], [4, data.length], [4, data.length], [2, n.length], [2, 0]];
    out.push(pack(30, [[4, 0x04034b50], [2, 20], ...same]), n, data);
    dir.push(pack(46, [[4, 0x02014b50], [2, 20], [2, 20], ...same, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), n);
    at += 30 + n.length + data.length; dirSize += 46 + n.length;
  }
  const count = Object.keys(files).length;
  return new Blob([...out, ...dir, pack(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, count], [2, count], [4, dirSize], [4, at], [2, 0]])],
    { type });
}
const letter = i => (i >= 26 ? letter(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + i % 26);
const xml = v => String(v).slice(0, 32767).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** sheets: [{name, columns: [{label, width, hidden}], rows: [[…]]}] -> an .xlsx file. Text stays text, never a formula. */
export function xlsx(sheets) {
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', main = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", pkg = "http://schemas.openxmlformats.org/package/2006", ct = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  const row = (cells, r, style) => `<row r="${r}">${cells.map((v, i) => typeof v === "number" ? `<c r="${letter(i)}${r}"><v>${v}</v></c>`
    : v === "" || v == null ? "" : `<c r="${letter(i)}${r}" t="inlineStr"${style}><is><t xml:space="preserve">${xml(v)}</t></is></c>`).join("")}</row>`;
  const files = {
    "[Content_Types].xml": `${head}<Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ct}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${ct}.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${ct}.worksheet+xml"/>`).join("")}</Types>`,
    "_rels/.rels": `${head}<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${head}<workbook xmlns="${main}" xmlns:r="${rel}"><sheets>${sheets.map((s, i) => `<sheet name="${xml(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${head}<Relationships xmlns="${pkg}/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": `${head}<styleSheet xmlns="${main}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf xfId="0"/><xf xfId="0" fontId="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  };
  sheets.forEach((s, i) => {
    files[`xl/worksheets/sheet${i + 1}.xml`] = `${head}<worksheet xmlns="${main}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.columns.map((c, n) => `<col min="${n + 1}" max="${n + 1}" width="${c.width || 18}" customWidth="1"${c.hidden ? ' hidden="1"' : ""}/>`).join("")}</cols><sheetData>${row(s.columns.map(c => c.label), 1, ' s="1"')}${s.rows.map((r, n) => row(r, n + 2, "")).join("")}</sheetData></worksheet>`;
  });
  return zip(files);
}
