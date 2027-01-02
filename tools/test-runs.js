// Runs kept as files: every export, saved from the page as a real download, opens again on the start screen as the same run; a person can
// fill one in, or the blank form, or change it in between; and a file the page cannot use is turned away with the reason.
// Usage: node tools/test-runs.js
'use strict';
const { again, cells, choose, file, group, line, open, pack, run, save, site, start, typeInCSV } = require('./testkit');

const now = (p) => p.evaluate(() => ({ view: document.body.dataset.view, name: projectName(), metal: comOf(state.dep), id: state.dep.loaded ? state.dep.loaded.id : null, pending: !!(ANALYSIS.custom && ANALYSIS.custom.pending), nav: ANALYSIS.custom && !ANALYSIS.custom.pending ? equityNow() : null, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent,
  said: (document.getElementById('st-said') || {}).textContent || '', sheet: document.getElementById('sheet').open ? `${document.getElementById('sheet-title').textContent}. ${document.getElementById('sheet-body').innerText}` : '', csv: ANALYSIS.custom && !ANALYSIS.custom.pending ? buildCSV() : '' }));
// Every figure and input of a run as its CSV has them, without the time it was saved.
const figures = (csv) => csv.split('\r\n').filter((l) => !/,file\.saved,/.test(l));
const differ = (a, b) => { const A = figures(a); const B = figures(b); return [...A.filter((l) => !B.includes(l)).map((l) => `was ${l}`), ...B.filter((l) => !A.includes(l)).map((l) => `now ${l}`)]; };
const settled = (p) => p.waitForFunction(() => document.body.dataset.view === 'app' || !!document.querySelector('#st-said').textContent);
const openFile = async (p, f) => { await p.evaluate(() => { startView.said = ''; drawStart(); }); await choose(p, '.st-card [data-run-open]', [f]); await settled(p); return now(p); };
const fromMenu = async (p, kind) => { await p.click('#export'); return save(p, `#pop [data-export="${kind}"]`); };
const near = (a, b) => a != null && b != null && Math.abs(a - b) < 1;

// A workbook the page wrote: its parts, each stored as it is.
function partsOf(b) { const out = []; for (let i = 0; b.readUInt32LE(i) === 0x04034b50;) { const n = b.readUInt16LE(i + 26); const at = i + 30 + n + b.readUInt16LE(i + 28); const size = b.readUInt32LE(i + 18); out.push([b.toString('utf8', i + 30, i + 30 + n), b.toString('utf8', at, at + size)]); i = at + size; } return out; }
// Types into the Value column of a workbook's first sheet, by the row's key, as a person does in Excel.
function typeIn(buffer, values) {
  const parts = partsOf(buffer); const s = parts.find(([n]) => n === 'xl/worksheets/sheet1.xml');
  for (const [key, v] of Object.entries(values)) {
    const row = s[1].match(/<row [^>]*>.*?<\/row>/gs).find((r) => r.includes(`<t xml:space="preserve">${key}</t>`)); const cell = /<c r="(C\d+)"[^>]*?(?:\/>|>.*?<\/c>)/s.exec(row);
    s[1] = s[1].replace(row, () => row.replace(cell[0], () => (typeof v === 'number' ? `<c r="${cell[1]}"><v>${v}</v></c>` : `<c r="${cell[1]}" t="inlineStr"><is><t>${v}</t></is></c>`)));
  }
  return pack(parts);
}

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

// The blank form of each metal, from the start screen: as it comes it is a blank project, and filled in with Excel it is what typing the same gives.
// So is a plain list of inputs, with names and values alone.
const FORMS = {
  spodumene: [{ juris: 'Australia: Western Australia', 'ind.mt': 30, 'ind.g': 1.2, recovery: 68, capex: 300 }, { juris: 'AU-WA', ind: { mt: 30, g: 1.2 }, recovery: 68, capex: 300 }],
  gold: [{ juris: 'Ghana', stage: 'Pre-feasibility', 'ind.mt': 40, 'ind.g': 1.6, strip: 5 }, { juris: 'GH', stage: 'pfs', ind: { mt: 40, g: 1.6 }, strip: 5 }],
  copper: [{ juris: 'Kenya', 'ind.mt': 120, 'ind.g': 0.9, planMt: 90, planGrade: 0.95, miningOp: 3, processing: 9, ga: 2, freight: 60, closure: 80 }, { juris: 'Kenya', ind: { mt: 120, g: 0.9 }, planMt: 90, planGrade: 0.95, miningOp: 3, processing: 9, ga: 2, freight: 60, closure: 80 }]
};
for (const [metal, [filled, same]] of Object.entries(FORMS)) group(async (ok) => {
  const url = await site(); const word = { spodumene: 'lithium' }[metal] || metal; const A = await open(url); await A.p.click(`.st-card [data-load-study="${{ spodumene: 'blank' }[metal] || `blank-${metal}`}"]`); const typed = await A.p.evaluate((o) => { Object.assign(state.dep, { name: 'Form mine', ...o }); rebuildCustom(); renderAll(true); return { csv: buildCSV(), nav: equityNow() }; }, same); await A.ctx.close();
  const { p, ctx, errors } = await open(url); const form = await save(p, `.st-form [data-form="${metal}"]`); const a = await openFile(p, file(form.name, form.buffer)); ok(`${word}: the blank form from the start screen opens as it comes, as a blank project`, form.name === `${word}-project-form.xlsx` && a.view === 'app' && a.metal === metal && a.pending && !a.sheet, line(a.toast, 120));
  const against = (b) => (b.csv ? differ(typed.csv, b.csv).filter((l) => !/,file\.|,ramp,/.test(l)) : ['no value']);   // a ramp-up left blank is its first choice
  await p.click('#start-btn'); const b = await openFile(p, file(form.name, typeIn(form.buffer, { name: 'Form mine', ...filled }))); const d = against(b);
  ok(`${word}: filled in with Excel, it is valued as if typed into the page`, near(b.nav, typed.nav) && !d.length && !b.sheet && !errors.length, d.length ? line(d.join(' | '), 400) : `equity NAV US$${(b.nav / 1e6).toFixed(1)}M from ${Object.keys(filled).length} figures`);
  if (metal === 'gold') {
    await p.click('#start-btn'); const c = await openFile(p, file('plain.csv', 'input,value\nName,Form mine\nMetal,Gold\nCountry,Ghana\nStage,Pre-feasibility\nIndicated tonnes,40\nIndicated grade,1.6\nStrip ratio,5\n', 'text/csv')); const e = against(c);
    ok('A plain list of inputs, each by its name on the page, is valued the same', near(c.nav, typed.nav) && !e.length && !c.sheet && !errors.length, e.length ? line(e.join(' | '), 400) : 'eight lines of a CSV');
    await p.click('#start-btn'); const f = await openFile(p, file('inferred.csv', 'Input,Value\nMetal,Gold\nCountry,Ghana\nInferred tonnes,40\nInferred grade,1.6\n', 'text/csv')); ok('…and its Inferred tonnes count, as they do when typed into the page', Number.isFinite(f.nav) && await p.evaluate(() => assetById('custom').derived.resMt === 40), f.nav == null ? 'no value' : `equity NAV US$${(f.nav / 1e6).toFixed(1)}M`);
  }
  await ctx.close();
});

// Save pressed straight after typing holds what was typed.
group(async (ok) => {
  const { p, ctx, errors } = await start(await site()); await p.evaluate(() => go('inputs#dep-recovery')); await p.fill('#dep-recovery', '61.5'); const s = await save(p, '#inputs [data-inputs-save]'); await ctx.close();
  const B = await open(await site()); const b = await openFile(B.p, file(s.name, s.buffer)); ok('Save inputs, pressed straight after typing a figure, holds that figure', await B.p.evaluate(() => state.dep.recovery === 61.5) && /as when it was saved/.test(b.toast) && !errors.length && !B.errors.length, line(b.toast, 120)); await B.ctx.close();
});

// A CSV changed in between: a figure, a setting, a row taken out, and cells the page cannot use.
group(async (ok) => {
  const url = await site(); const A = await start(url); const csv = await A.p.evaluate(() => `\ufeff${buildCSV()}`); const want = await A.p.evaluate(() => { const r = {}; state.dep.recovery = 70; state.rateBy.custom = 0.1; state.whatIf.capex = 20; state.dep.strip = null; rebuildCustom(); renderAll(true); r.nav = equityNow(); return r; }); await A.ctx.close();
  const { p, ctx, errors } = await open(url); const L = csv.split('\r\n'); const from = L.findIndex((l) => /^"?Your inputs: /.test(l)); const to = L.findIndex((l) => l.startsWith('Results of this run')); const older = [...L.slice(0, from), ...L.slice(to + 2), ...L.slice(from, to)];
  const o = await openFile(p, file('older.csv', older.join('\r\n'), 'text/csv')); ok('A CSV with its inputs after the results, the order until 2 January 2027, opens as it did', from > 0 && to > from && o.view === 'app' && /as when it was saved/.test(o.toast) && !o.sheet && !differ(csv.slice(1), o.csv).length, line(o.toast, 120)); await p.click('#start-btn');
  const [rateKey, capexKey] = await p.evaluate(() => ['settings.rate', 'settings.whatIf.capex'].map((at) => runFields(state.dep, runNow()).find((f) => f.at.join('.') === at).key));
  const a = await openFile(p, file('changed.csv', typeInCSV(csv, { recovery: 70, [rateKey]: 10, [capexKey]: 20, strip: null }), 'text/csv')); ok('A figure, the rate, a case move and a row taken out of the CSV are all used when it opens', a.view === 'app' && near(a.nav, want.nav) && /against .* when it was saved: the file was edited/.test(a.toast), line(a.toast, 170));
  await p.click('#start-btn'); const b = await openFile(p, file('slips.csv', typeInCSV(csv, { recovery: 'seventy', juris: 'Narnia', strip: 9 }), 'text/csv'));
  ok('Cells it cannot use are left blank and named by row, and the rest of the file is used', b.view === 'app' && /^Opened, with some cells left out/.test(b.sheet) && /Row \d+, .*[Rr]ecovery.*: “seventy”/.test(b.sheet) && /Narnia/.test(b.sheet) && await p.evaluate(() => state.dep.strip === 9 && state.dep.recovery == null && state.dep.juris == null), line(b.sheet, 330));
  ok('No page errors with a changed file', !errors.length, errors.join(' | ')); await ctx.close();
});

// Files it cannot open, and the older ones it still can. Nothing changes, and the page says why.
group(async (ok) => {
  const url = await site(); const A = await start(url); const csv = await A.p.evaluate(() => buildCSV()); const pdf = await fromMenu(A.p, 'pdf'); const model = await fromMenu(A.p, 'xlsx'); await A.p.click('#keys .c-xp'); const table = await save(A.p, '#pop [data-xp="csv:keys:0"]'); await A.ctx.close(); const old = csv.split('\r\n'); const from = old.findIndex((l) => /^"?Your inputs: /.test(l)); old.splice(from, old.findIndex((l) => l.startsWith('Results of this run')) + 2 - from);
  const { p, ctx, errors } = await open(url); const no = async (name, f, re) => { const r = await openFile(p, f); ok(name, r.view === 'start' && re.test(r.said) && !await p.evaluate(() => state.begun || localStorage.getItem('mre-deposit-v1')), line(r.said, 240)); };
  await no('The PDF memo is turned away: it has no inputs', file(pdf.name, pdf.buffer, 'application/pdf'), /it is the PDF memo, which holds the results alone/);
  await no('A CSV from an earlier version of the page, with results alone, is told so', file('old.csv', old.join('\r\n'), 'text/csv'), /earlier version of this page, whose exports held the results and not the inputs/);
  await no('One panel’s table, saved on its own as a CSV, is told that it holds results alone, and how to save a run', file(table.name, table.buffer, 'text/csv'), /it is one table from this page, saved on its own: it holds results.*press Export at the top and choose CSV or Excel model/);
  await no('A CSV with semicolons, as some versions of Excel save one, is told to save as Excel', file('eu.csv', csv.split('\r\n').map((l) => cells(l).map((c) => c.replace(/;/g, ' ')).join(';')).join('\r\n'), 'text/csv'), /columns are not separated by commas.*Excel workbook \(\.xlsx\)/);
  await no('A workbook cut short is turned away', file('cut.xlsx', model.buffer.subarray(0, 30000)), /was not opened/); await no('An old .xls, or a workbook with a password, is turned away with what to do', file('old.xls', Buffer.concat([Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), Buffer.alloc(900)])), /in Excel, save it as an Excel workbook/i);
  await no('An empty file is turned away', file('empty.csv', Buffer.alloc(0), 'text/csv'), /it is empty/); await no('A file over the size the page takes is turned away', file('big.csv', Buffer.alloc(8.5e6, 65), 'text/csv'), /over 8 MB/); await no('A file from a later version of the page is turned away', file('later.json', { format: 'mining-risk-explorer-inputs', version: 99, deposit: {} }, 'application/json'), /newer version of this page/);
  const json = { format: 'mining-risk-explorer-inputs', version: 2, saved: '2026-12-20 10:00', deposit: { name: 'Kept as JSON', commodity: 'gold', juris: 'Canada', ind: { mt: 20, g: 1.5 }, recovery: 91, royalty: 2 }, settings: { deck: 'req', rate: 0.06, whatIf: { capex: 10 } } };
  const r = await openFile(p, file('older.json', json, 'application/json')); ok('An inputs file saved by an earlier version, as .json, still opens', r.view === 'app' && r.name === 'Kept as JSON' && r.metal === 'gold' && Number.isFinite(r.nav) && await p.evaluate(() => state.rateBy.custom === 0.06 && state.whatIf.capex === 10 && state.dep.recovery === 91) && !errors.length, line(r.toast)); await ctx.close();
});

run();
