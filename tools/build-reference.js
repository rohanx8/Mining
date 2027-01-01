#!/usr/bin/env node
// Checks reference/reference-data.xlsx, the one workbook the page reads its market, study and law figures from, and lays it out again:
// headings, formats, drop-down lists, links and the Read me, from the page's own list of sheets (REF_SHEETS in index.html). The figures
// and the order of the rows are never changed. The page itself does the reading and the checking, so what passes here passes there.
//   node tools/build-reference.js           after editing the workbook, or after changing a sheet or a column in index.html
//   node tools/build-reference.js --check   only check it: exit 1 if the page would turn it away
//   node tools/build-reference.js --text    print it as text, a line a row, to compare two versions
//   node tools/build-reference.js --drop    lay it out even if that loses something: your own columns or sheets, or formulas (their results stay)
// A file name after these reads and writes that workbook instead.
// Requires Playwright with Chromium (require('playwright')).
'use strict';
const fs = require('fs'); const path = require('path'); const zlib = require('zlib');
const { chromium } = require('playwright');
const { serve } = require('./serve'); const { layBook, cellOf } = require('./refbook');

const ROOT = path.resolve(__dirname, '..'); const args = process.argv.slice(2); const flag = (n) => args.includes(`--${n}`);
const FILE = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(ROOT, 'reference', 'reference-data.xlsx'));

// The page, as far as its reader: it may be showing why it has no workbook, which does not matter here.
async function withPage(use) {
  const srv = await serve(ROOT); const browser = await chromium.launch();
  try { const page = await browser.newPage(); await page.goto(`${srv.url}index.html`); await page.evaluate(() => BOOT); return await use(page); } finally { await browser.close(); await srv.close(); }
}
const definitions = (page) => page.evaluate(() => ({ sheets: REF_SHEETS, settings: REF_SETTINGS, special: SPECIAL_TAXES, inputs: TYPICAL_INPUTS }));
// A workbook as the page reads it: what is wrong with it, what was left out of it, and its rows.
const read = (page, buf) => page.evaluate(async (b64) => {
  try { const x = await openRefBook(bytesOf(b64), 'reference-data.xlsx'); const r = x.read; return { bad: r.bad, notes: r.notes, rows: r.rows, version: r.version, updated: r.updated, money: r.money }; } catch (e) { return { bad: [String(e.message)], notes: [], rows: {} }; }
}, buf.toString('base64'));
// The sheets of a workbook that hold formulas: laying it out keeps their results only.
function formulas(buf) {
  const out = []; let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--; let p = buf.readUInt32LE(e + 16);
  for (let n = buf.readUInt16LE(e + 10); n > 0; n--) {
    const len = buf.readUInt16LE(p + 28); const name = buf.toString('utf8', p + 46, p + 46 + len); const at = buf.readUInt32LE(p + 42);
    if (/worksheets\/[^/]+\.xml$/.test(name)) { const s = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28); const raw = buf.subarray(s, s + buf.readUInt32LE(p + 20)); const xml = (buf.readUInt16LE(p + 10) === 8 ? zlib.inflateRawSync(raw) : raw).toString('utf8'); const k = (xml.match(/<f[ >/]/g) || []).length; if (k) out.push(`${path.basename(name)}: ${k}`); }
    p += 46 + len + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return out;
}
// The rows without their row numbers and the text they were typed as, for telling whether two readings are the same.
const plain = (defs, rows) => JSON.stringify(defs.sheets.map((S) => rows[S.id].map((r) => [S.cols.map((c) => { const x = cellOf(c, r[c.k]); return x ? [x.s ?? x.n, x.fmt || ''] : null; }), r.years || null])));
const asText = (defs, rows) => defs.sheets.flatMap((S) => rows[S.id].map((r) => `${S.tab} | ${S.cols.filter((c) => r.t[c.k]).map((c) => `${c.h}: ${r.t[c.k]}`).join(' | ')}${S.years ? Object.entries(r.years).map(([y, p]) => ` | ${y}: ${p}`).join('') : ''}`)).join('\n');

async function main() {
  const name = path.relative(process.cwd(), FILE) || FILE; if (!fs.existsSync(FILE)) { console.error(`${name} is not there`); return 1; }
  return withPage(async (page) => {
    const buf = fs.readFileSync(FILE); const defs = await definitions(page); const r = await read(page, buf);
    if (r.bad.length) { console.error(`${name}: the page would turn it away.\n${r.bad.map((t) => `  ${t}`).join('\n')}`); return 1; }
    if (flag('text')) { console.log(asText(defs, r.rows)); return 0; }
    const rows = Object.values(r.rows).reduce((n, x) => n + x.length, 0); const what = `version ${r.version} of ${r.updated}, ${defs.sheets.length} sheets, ${rows.toLocaleString('en-US')} rows, in ${r.money} money`;
    for (const t of r.notes) console.log(`  note: ${t}`);
    const out = layBook({ ...defs, rows: r.rows, updated: r.updated }); const same = out.equals(buf);
    if (flag('check')) { console.log(`${name}: ${what}. Every cell passes.${same ? '' : ' It is not laid out as this tool lays it out, which the page does not mind.'}`); return 0; }
    if (same) { console.log(`${name}: ${what}. Nothing to change.`); return 0; }
    const lost = [...r.notes.filter((t) => /left out$/.test(t)), ...formulas(buf).map((t) => `formulas in ${t} (their results stay)`)];
    if (lost.length && !flag('drop')) { console.error(`${name}: laying it out would lose:\n${lost.map((t) => `  ${t}`).join('\n')}\nNothing was written. Run it again with --drop to go ahead.`); return 1; }
    const again = await read(page, out); if (again.bad.length || plain(defs, again.rows) !== plain(defs, r.rows)) { console.error(`${name}: laying it out would change its figures, so nothing was written${again.bad.length ? `: ${again.bad[0]}` : ''}`); return 1; }
    fs.writeFileSync(FILE, out); console.log(`${name}: ${what}. Laid out again (${out.length.toLocaleString('en-US')} bytes); its figures are unchanged.`); return 0;
  });
}
module.exports = { definitions, read, plain, asText, withPage };
if (require.main === module) main().then((code) => process.exit(code), (e) => { console.error(e); process.exit(1); });
