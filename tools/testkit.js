// What the browser tests share: the page served at a local address, or a copy of it to damage; visitors, each with a browser of their own;
// and groups of tests run side by side. Requires Playwright with Chromium (require('playwright')). Temporary copies go in the system's
// temporary folder and are removed at the end.
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'); const os = require('os'); const path = require('path'); const zlib = require('zlib');
const { serve } = require('./serve');
const ROOT = path.resolve(__dirname, '..');
const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const groups = []; const temps = []; const servers = new Map(); let browser = null;

// A group of tests, given ok(name, passed, detail). Each has its own visitors, so groups do not wait for each other.
const group = (fn) => groups.push(fn);
const tempDir = (name = 'test') => { const d = fs.mkdtempSync(path.join(os.tmpdir(), `mvt-${name}-`)); temps.push(d); return d; };
// A folder's address: the repository's own unless another is given.
async function site(dir = ROOT) { if (!servers.has(dir)) servers.set(dir, serve(dir)); return (await servers.get(dir)).url; }
// A copy of the page with its workbook, studies and test mines, changed by `edit`.
async function damaged(edit) {
  const dir = tempDir('site'); fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(dir, 'index.html'));
  for (const sub of ['reference', 'studies', 'checks']) fs.cpSync(path.join(ROOT, sub), path.join(dir, sub), { recursive: true });
  edit(dir); return { dir, url: await site(dir) };
}
// A visitor: a browser with nothing kept in it, or another tab of one (`ctx`). `init` is run before the page's own script, `hash` is what
// the address ends with, `route` is a pattern and what to do with its requests, and `wait: false` leaves before the page has started.
async function open(url, o = {}) {
  const ctx = o.ctx || await browser.newContext({ viewport: { width: o.width || 1280, height: o.height || 900 }, hasTouch: !!o.touch, acceptDownloads: true }); ctx.setDefaultTimeout(8000);
  if (o.init) await ctx.addInitScript(o.init[0], o.init[1]);
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message)); if (o.route) await p.route(o.route[0], o.route[1]);
  await p.goto(`${url}index.html${o.hash || ''}`); if (o.wait !== false) await p.evaluate(() => BOOT);
  return { p, ctx, errors };
}
const again = async (p) => { await p.reload(); await p.evaluate(() => BOOT); };   // the same tab, loaded again
// A visitor with a study open, as the start screen opens it.
async function start(url, o = {}) { const s = await open(url, o); await s.p.evaluate((id) => { loadPreset(id); hideToast(); }, o.study || 'ex-manna'); return s; }
const file = (name, buffer, mimeType = XLSX) => ({ name, mimeType, buffer: Buffer.isBuffer(buffer) ? buffer : Buffer.from(typeof buffer === 'string' ? buffer : JSON.stringify(buffer, null, 1)) });
// Presses a button that asks for a file, and gives it these.
async function choose(p, button, files) { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(button)]); await fc.setFiles(files); }
// Presses a button that saves a file, and returns its name and bytes.
async function save(p, button) { const [d] = await Promise.all([p.waitForEvent('download'), p.click(button)]); return { name: d.suggestedFilename(), buffer: fs.readFileSync(await d.path()) }; }
// A workbook of parts, [name, text] each, packed as Excel packs one.
function pack(parts) {
  const out = []; const dir = []; let at = 0;
  for (const [name, text] of parts) {
    const raw = Buffer.from(text, 'utf8'); const data = zlib.deflateRawSync(raw); const n = Buffer.from(name, 'utf8'); const crc = zlib.crc32(raw); const h = Buffer.alloc(30); const c = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(8, 8); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(8, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    out.push(h, n, data); dir.push(c, n); at += 30 + n.length + data.length;
  }
  const d = Buffer.concat(dir); const e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(parts.length, 8); e.writeUInt16LE(parts.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(at, 16); return Buffer.concat([...out, d, e]);
}
// A line of a CSV as its cells, and back. A file from the page has no line breaks inside a cell.
const cells = (l) => { const out = []; for (const m of l.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)) out.push(m[1] != null ? m[1].replace(/""/g, '"') : m[2]); return out; };
const quote = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
// A CSV typed over in a spreadsheet: by a row's Key, its new Value, or what goes under each heading, { Page: 'p12' }; null takes the row out.
function typeInCSV(csv, values) {
  const lines = csv.split('\r\n'); const H = lines.map(cells).find((c) => c.includes('Input') && c.includes('Key')); const at = H.indexOf('Key');
  return lines.flatMap((l) => {
    const c = cells(l); if (c.length <= at || !Object.hasOwn(values, c[at])) return [l]; const v = values[c[at]]; if (v === null) return [];
    for (const [h, x] of Object.entries(typeof v === 'object' ? v : { Value: v })) c[H.indexOf(h)] = String(x); return [c.map(quote).join(',')];
  }).join('\r\n');
}
// The studies database as its files have it: a study's CSV by its id, and the index, its version and each study's id, name and fingerprints.
const studyText = (id, dir = ROOT) => fs.readFileSync(path.join(dir, 'studies', `${id}.csv`), 'utf8');
function studyIndex(dir = ROOT) {
  const rows = studyText('index', dir).split('\r\n').map(cells); const at = rows.findIndex((c) => c[0] === 'File'); const hash = (t) => String(t || '').replace(/^sha256 /, '');
  return { version: Number(rows.find((c) => c[0] === 'Version')[1]), studies: rows.slice(at + 1).filter((c) => c[0]).map((c) => ({ file: c[0], id: c[0].replace(/\.csv$/, ''), name: c[1], sha: hash(c[2]), was: hash(c[3]) })) };
}
const line = (t, n = 200) => String(t).replace(/\s+/g, ' ').trim().slice(0, n);

// Runs every group, four at a time, then says what passed and ends the process.
async function run(setup) {
  const t0 = Date.now(); browser = await chromium.launch(); if (setup) await setup();
  const results = groups.map(() => []); let next = 0;
  const worker = async () => { while (next < groups.length) { const i = next++; const ok = (name, cond, detail = '') => results[i].push({ name, ok: !!cond, detail }); try { await groups[i](ok); } catch (e) { results[i].push({ name: `Group ${i + 1} stopped`, ok: false, detail: String((e && e.stack) || e).slice(0, 700) }); } } };
  await Promise.all([worker(), worker(), worker(), worker()]);
  const all = results.flat(); const fails = all.filter((r) => !r.ok).length; for (const r of all) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  ->  ${r.detail}` : ''}`);
  await browser.close(); for (const s of servers.values()) await (await s).close(); for (const d of temps) fs.rmSync(d, { recursive: true, force: true });
  console.log(`\n${fails ? `${fails} failed` : 'all passed'} (${all.length} tests, ${Math.round((Date.now() - t0) / 1000)} s)`); process.exit(fails ? 1 : 0);
}
module.exports = { ROOT, XLSX, again, cells, choose, damaged, file, group, line, open, pack, run: (setup) => run(setup).catch((e) => { console.error(e); process.exit(1); }), save, site, start, studyIndex, studyText, tempDir, typeInCSV };
