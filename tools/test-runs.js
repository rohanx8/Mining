// Runs kept as files: every export, saved from the page as a real download, opens again on the start screen as the same run; a person can
// fill one in or change it in between; and a file the page cannot use is turned away with the reason. Usage: node tools/test-runs.js
'use strict';
const zlib = require('zlib');
const { again, choose, file, group, line, open, run, save, site, start } = require('./testkit');

const now = (p) => p.evaluate(() => ({ view: document.body.dataset.view, name: projectName(), metal: comOf(state.dep), id: state.dep.loaded ? state.dep.loaded.id : null, pending: !!(ANALYSIS.custom && ANALYSIS.custom.pending), nav: ANALYSIS.custom && !ANALYSIS.custom.pending ? equityNow() : null, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent,
  said: (document.getElementById('st-said') || {}).textContent || '', sheet: document.getElementById('sheet').open ? `${document.getElementById('sheet-title').textContent}. ${document.getElementById('sheet-body').innerText}` : '', csv: ANALYSIS.custom && !ANALYSIS.custom.pending ? buildCSV() : '' }));
// Every figure and input of a run as its CSV has them, without the time it was saved.
const figures = (csv) => csv.split('\r\n').filter((l) => !/,file\.saved,/.test(l));
const differ = (a, b) => { const A = figures(a); const B = figures(b); return [...A.filter((l) => !B.includes(l)).map((l) => `was ${l}`), ...B.filter((l) => !A.includes(l)).map((l) => `now ${l}`)]; };
const settled = (p) => p.waitForFunction(() => document.body.dataset.view === 'app' || !!document.querySelector('#st-said').textContent);
const openFile = async (p, f) => { await p.evaluate(() => { startView.said = ''; drawStart(); }); await choose(p, '.st-card [data-run-open]', [f]); await settled(p); return now(p); };
const fromMenu = async (p, kind) => { await p.click('#export'); return save(p, `#pop [data-export="${kind}"]`); };
const near = (a, b) => a != null && b != null && Math.abs(a - b) < 1;

// A workbook the page wrote: its parts, each stored as it is; and a workbook of parts, packed as Excel packs one.
function partsOf(b) { const out = []; for (let i = 0; b.readUInt32LE(i) === 0x04034b50;) { const n = b.readUInt16LE(i + 26); const at = i + 30 + n + b.readUInt16LE(i + 28); const size = b.readUInt32LE(i + 18); out.push([b.toString('utf8', i + 30, i + 30 + n), b.toString('utf8', at, at + size)]); i = at + size; } return out; }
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
// Types into the Value column of a workbook's first sheet, by the row's key, as a person does in Excel.
function typeIn(buffer, values) {
  const parts = partsOf(buffer); const s = parts.find(([n]) => n === 'xl/worksheets/sheet1.xml');
  for (const [key, v] of Object.entries(values)) {
    const row = s[1].match(/<row [^>]*>.*?<\/row>/gs).find((r) => r.includes(`<t xml:space="preserve">${key}</t>`)); const cell = /<c r="(C\d+)"[^>]*?(?:\/>|>.*?<\/c>)/s.exec(row);
    s[1] = s[1].replace(row, () => row.replace(cell[0], () => (typeof v === 'number' ? `<c r="${cell[1]}"><v>${v}</v></c>` : `<c r="${cell[1]}" t="inlineStr"><is><t>${v}</t></is></c>`)));
  }
  return pack(parts);
}
// The same in a CSV: a row's Value by its key, or the row taken out (null).
const cells = (l) => { const out = []; for (const m of l.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)) out.push(m[1] != null ? m[1].replace(/""/g, '"') : m[2]); return out; };
const quote = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
function typeInCSV(csv, values) { return csv.split('\r\n').flatMap((l) => { const c = cells(l); if (c.length < 7 || !(c[6] in values)) return [l]; if (values[c[6]] === null) return []; c[2] = String(values[c[6]]); return [c.map(quote).join(',')]; }).join('\r\n'); }

// Each export of a changed study, one study to a metal, given to another person's page.
const CHANGED = {
  'ex-manna': () => { Object.assign(state.dep, { name: 'Manna, our case “B”; costs +10%', asAt: '2026-09-29', capexSched: [[120.5, 40, null, 2], [210.25, 0, 3.3, null]] }); refreshStudy(state.dep); state.levels.custom.capex = 1.35; state.whatIf.delay = 2; state.whatIf.capex = 12.5; state.deckBy.custom = 'spot'; },
  'ex-bankan': () => { Object.assign(state.dep, { recovery: 88.5, strip: 6.25 }); state.myDeck.gold = { p: [3900, null, 3600.5, 3300], src: 'Our house view, Nov 2026' }; state.deckBy.custom = 'mydeck'; state.rateBy.custom = 0.0625; state.ret = { ...RET_BLANK(), cheque: 75.5, exit: MODEL.firstYear + 6, mult: 0.85 }; state.mc.conf = 70; state.comps.pick = Object.fromEntries(compsAll().filter((r) => r.commodity === 'gold').slice(0, 6).map((r, i) => [r.id, i % 2 === 0])); },
  'ex-copperwood': () => { Object.assign(state.dep, { name: '=HYPERLINK("http://example.com","x")', capex: 470, ramp: [0.5, 0.75, 0.925] }); state.levels.custom.ground = 'high'; state.comps.basis = 'value'; }
};
for (const [id, change] of Object.entries(CHANGED)) group(async (ok) => {
  const url = await site(); const A = await start(url, { study: id }); await A.p.evaluate(`(${change})(); rebuildCustom(); renderAll(true);`); const a = await now(A.p); const files = [];
  for (const kind of ['xlsx', 'csv', 'inputs']) files.push([kind, await fromMenu(A.p, kind)]); const shown = await now(A.p); await A.ctx.close();
  ok(`${id}: saving the three exports changes nothing on the page`, !differ(a.csv, shown.csv).length && !A.errors.length, files.map(([, f]) => f.name).join(', '));
  for (const [kind, f] of files) {
    const B = await open(url); const b = await openFile(B.p, file(f.name, f.buffer, kind === 'csv' ? 'text/csv' : undefined)); const d = b.csv ? differ(a.csv, b.csv) : ['no value'];
    ok(`${id}: its ${{ xlsx: 'Excel model', csv: 'CSV', inputs: 'inputs workbook' }[kind]} opens as the same run, to the last figure and input`, b.view === 'app' && near(b.nav, a.nav) && !d.length && /as when it was saved/.test(b.toast) && !b.sheet && !B.errors.length, d.length ? line(d.join(' | '), 400) : line(b.toast, 120));
    if (kind === 'csv') { await again(B.p); const c = await now(B.p); ok(`${id}: …and is still there when the page is loaded again`, c.view === 'app' && !differ(a.csv, c.csv).length); }
    await B.ctx.close();
  }
  if (id === 'ex-copperwood') { const csv = files[1][1].buffer.toString('utf8'); ok('A name a spreadsheet would run as a formula is saved as text', /'=HYPERLINK/.test(csv) && !/(^|,|")=HYPERLINK/m.test(csv)); }
});

// An empty project saved as a form, filled in with Excel and opened: what typing the same into the page gives.
group(async (ok) => {
  const url = await site(); const { p, ctx, errors } = await open(url); await p.click('.st-card [data-load-study="blank-gold"]'); await p.evaluate(() => go('inputs#dep-name')); await p.evaluate(() => { for (const d of document.querySelectorAll('#inputs details')) d.open = true; });
  const form = await save(p, '#inputs [data-inputs-save]'); ok('A blank project can be saved as a form to fill in', form.name === 'new-gold-project-inputs.xlsx' && (await now(p)).pending, form.name);
  const filled = typeIn(form.buffer, { name: 'Filled &amp; sent back', 'ind.mt': 30, 'ind.g': 1.8, juris: 'Ghana', strip: 5.5 }); const typed = await p.evaluate(() => { Object.assign(state.dep, { name: 'Filled & sent back', ind: { mt: 30, g: 1.8 }, juris: 'GH', strip: 5.5 }); rebuildCustom(); renderAll(true); return { csv: buildCSV(), nav: equityNow() }; }); await ctx.close();
  const B = await open(url); const b = await openFile(B.p, file('back.xlsx', filled));
  const d = b.csv ? differ(typed.csv, b.csv).filter((l) => !/,file\./.test(l)) : ['no value']; ok('Filled in with Excel and opened, it is valued as if typed into the page', b.name === 'Filled & sent back' && near(b.nav, typed.nav) && !d.length && !b.sheet && !errors.length && !B.errors.length, d.length ? line(d.join(' | '), 400) : `equity NAV US$${(b.nav / 1e6).toFixed(1)}M`); await B.ctx.close();
});

// A CSV changed in between: a figure, a setting, a row taken out, and cells the page cannot use.
group(async (ok) => {
  const url = await site(); const A = await start(url); const csv = await A.p.evaluate(() => `\ufeff${buildCSV()}`); const want = await A.p.evaluate(() => { const r = {}; state.dep.recovery = 70; state.rateBy.custom = 0.1; state.whatIf.capex = 20; state.dep.strip = null; rebuildCustom(); renderAll(true); r.nav = equityNow(); return r; }); await A.ctx.close();
  const { p, ctx, errors } = await open(url); const [rateKey, capexKey] = await p.evaluate(() => ['settings.rate', 'settings.whatIf.capex'].map((at) => runFields(state.dep, runNow()).find((f) => f.at.join('.') === at).key));
  const a = await openFile(p, file('changed.csv', typeInCSV(csv, { recovery: 70, [rateKey]: 10, [capexKey]: 20, strip: null }), 'text/csv')); ok('A figure, the rate, a case move and a row taken out of the CSV are all used when it opens', a.view === 'app' && near(a.nav, want.nav) && /against .* when it was saved: the file was edited/.test(a.toast), line(a.toast, 170));
  await p.click('#start-btn'); const b = await openFile(p, file('slips.csv', typeInCSV(csv, { recovery: 'seventy', juris: 'Narnia', strip: 9 }), 'text/csv'));
  ok('Cells it cannot use are left blank and named by row, and the rest of the file is used', b.view === 'app' && /^Opened, with some cells left out/.test(b.sheet) && /Row \d+, .*[Rr]ecovery.*: “seventy”/.test(b.sheet) && /Narnia/.test(b.sheet) && await p.evaluate(() => state.dep.strip === 9 && state.dep.recovery == null && state.dep.juris == null), line(b.sheet, 330));
  ok('No page errors with a changed file', !errors.length, errors.join(' | ')); await ctx.close();
});

// Files it cannot open, and the older ones it still can. Nothing changes, and the page says why.
group(async (ok) => {
  const url = await site(); const A = await start(url); const csv = await A.p.evaluate(() => buildCSV()); const pdf = await fromMenu(A.p, 'pdf'); const model = await fromMenu(A.p, 'xlsx'); await A.ctx.close(); const old = csv.split('\r\n'); old.splice(old.findIndex((l) => l.startsWith('"Your inputs:') || l.startsWith('Your inputs:')));
  const { p, ctx, errors } = await open(url); const no = async (name, f, re) => { const r = await openFile(p, f); ok(name, r.view === 'start' && re.test(r.said) && !await p.evaluate(() => state.begun || localStorage.getItem('mre-deposit-v1')), line(r.said, 240)); };
  await no('The PDF memo is turned away: it has no inputs', file(pdf.name, pdf.buffer, 'application/pdf'), /it is the PDF memo, which holds the results alone/);
  await no('A CSV from an earlier version of the page, with results alone, is told so', file('old.csv', old.join('\r\n'), 'text/csv'), /earlier version of this page, whose exports held the results and not the inputs/);
  await no('A CSV with semicolons, as some versions of Excel save one, is told to save as Excel', file('eu.csv', csv.split('\r\n').map((l) => cells(l).map((c) => c.replace(/;/g, ' ')).join(';')).join('\r\n'), 'text/csv'), /columns are not separated by commas.*Excel workbook \(\.xlsx\)/);
  await no('A workbook cut short is turned away', file('cut.xlsx', model.buffer.subarray(0, 30000)), /was not opened/); await no('An old .xls, or a workbook with a password, is turned away with what to do', file('old.xls', Buffer.concat([Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), Buffer.alloc(900)])), /in Excel, save it as an Excel workbook/i);
  await no('An empty file is turned away', file('empty.csv', Buffer.alloc(0), 'text/csv'), /it is empty/); await no('A file over the size the page takes is turned away', file('big.csv', Buffer.alloc(8.5e6, 65), 'text/csv'), /over 8 MB/); await no('A file from a later version of the page is turned away', file('later.json', { format: 'mining-risk-explorer-inputs', version: 99, deposit: {} }, 'application/json'), /newer version of this page/);
  const json = { format: 'mining-risk-explorer-inputs', version: 2, saved: '2026-12-20 10:00', deposit: { name: 'Kept as JSON', commodity: 'gold', juris: 'Canada', ind: { mt: 20, g: 1.5 }, recovery: 91, royalty: 2 }, settings: { deck: 'req', rate: 0.06, whatIf: { capex: 10 } } };
  const r = await openFile(p, file('older.json', json, 'application/json')); ok('An inputs file saved by an earlier version, as .json, still opens', r.view === 'app' && r.name === 'Kept as JSON' && r.metal === 'gold' && Number.isFinite(r.nav) && await p.evaluate(() => state.rateBy.custom === 0.06 && state.whatIf.capex === 10 && state.dep.recovery === 91) && !errors.length, line(r.toast)); await ctx.close();
});

run();
