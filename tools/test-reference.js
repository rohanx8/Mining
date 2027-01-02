// The reference workbook, kept apart from the engine: the page reads every figure it values with from reference/reference-data.xlsx,
// takes a workbook of yours in its place, and values nothing without one. Usage: node tools/test-reference.js
'use strict';
const fs = require('fs'); const path = require('path');
const { execFile } = require('child_process');
const B = require('./build-reference'); const { layBook } = require('./refbook');
const { ROOT, again, choose, damaged, file, group, open, run, save, site, start, tempDir } = require('./testkit');
const BOOK = path.join(ROOT, 'reference', 'reference-data.xlsx');

// The workbooks to try: the published one with a few rows changed, laid out as the tool lays them out.
async function makeBooks(buf) {
  return B.withPage(async (page) => {
    const defs = await B.definitions(page); const base = await B.read(page, buf); const sheet = (id) => base.rows[id]; const out = { rows: Object.values(base.rows).reduce((n, x) => n + x.length, 0), version: base.version };
    const make = (version, fn) => { const rows = JSON.parse(JSON.stringify(base.rows)); rows.settings.find((r) => r.name === 'Version').v = { t: 'n', v: version }; rows.settings.find((r) => r.name === 'Updated').v = { t: 'n', v: 0, f: 'day', d: '2027-01-02' }; fn(rows); return layBook({ ...defs, rows, updated: '2027-01-02' }); };
    const deck = (rows, metal, id) => rows.decks.find((r) => r.metal === metal && r.id === id);
    out.good = make(3, (R) => { const d = deck(R, 'spodumene', 'req'); for (const y of Object.keys(d.years)) d.years[y] += 200; d.flat += 200;
      R.decks.push({ metal: 'spodumene', name: 'My bank', kind: 'forecast', unit: 't', real: null, years: {}, flat: 1900, asOf: '2026-12', flag: 'assumption', source: 'House view, Dec 2026' }); R.comps.splice(0, 1); R.risk.find((r) => r.country === 'Australia').tax = 0.25; });
    out.nopreset = make(4, (R) => { const p = R.presets.find((x) => x.metal === 'spodumene' && x.id === 'AU-WA'); R.presets = R.presets.filter((x) => x !== p); R.levies = R.levies.filter((l) => !(l.metal === 'spodumene' && l.preset === p.name)); R.decks = R.decks.filter((d) => !(d.metal === 'spodumene' && d.id === 'spot')); });
    out.cells = make(5, (R) => { R.risk[3].tax = 7; });   // a percentage typed as a whole number
    out.across = make(5, (R) => { R.comps[2].country = 'Ghanna'; });   // each cell passes alone; the country is on no other sheet
    out.words = make(6, (R) => { R.decks[0].source = '<img src=x onerror="window.__evil=1">'; R.comps[0].name = '<b id="evil-comp">x</b>'; });
    out.taxRow = sheet('risk')[3].r; out.compRow = sheet('comps')[2].r; out.wa = sheet('presets').find((x) => x.metal === 'spodumene' && x.id === 'AU-WA').name;
    return out;
  });
}

let books = null;
// Uploads as a person does, with the button; done once the page has said what came of it or, where it could value nothing, has opened.
async function upload(p, f) {
  const shut = await p.evaluate(() => { REF.said = ''; for (const el of document.querySelectorAll('#ref-said, #st-ref-said')) el.hidden = true; return document.body.dataset.view === 'fault'; }); await choose(p, '[data-ref-open]:visible', f);
  await p.waitForFunction((shut) => [...document.querySelectorAll('#ref-said, #st-ref-said')].some((el) => !el.hidden && el.textContent && el.getClientRects().length) || (shut && document.body.dataset.view === 'start' && !document.getElementById('main').inert), shut);
}
const now = (p) => p.evaluate(() => ({ status: REF.status, own: !!REF.use && refIsOwn(), v: REF.use && REF.use.read.version, foot: document.getElementById('foot-ref').textContent, nav: ANALYSIS.custom ? equityNow() : null, view: document.body.dataset.view,
  juris: state.dep && state.dep.juris, deck: state.deckBy.custom, decks: REF.use ? Object.keys(DECKS.spodumene) : [], comps: COMPS.length, said: (document.getElementById('ref-said') || {}).innerText || '', focus: document.activeElement && document.activeElement.id,
  line: (document.querySelector('.c-ref .c-db-stat') || {}).innerText || '', kept: !!localStorage.getItem('mre-refbook-v1'), buttons: [...document.querySelectorAll('[data-ref-save], [data-ref-open], [data-ref-back], [data-ref-retry], [data-ref-drop]')].filter((b) => b.getClientRects().length).map((b) => b.textContent).join(' | '), dep: localStorage.getItem('mre-deposit-v1') }));
const fault = (p) => p.evaluate(() => ({ status: REF.status, view: document.body.dataset.view, title: (document.getElementById('rf-title') || {}).textContent || '', text: document.getElementById('fault').innerText.replace(/\s+/g, ' '), focus: document.activeElement && document.activeElement.id,
  seen: ['#valuebar', '.c-tabs', '#inputs', '.c-foot'].filter((q) => { const el = document.querySelector(q); return el && el.getClientRects().length; }), valued: ASSETS.filter((a) => a.id === 'custom').length, studies: STUDY_DB.status }));
const same = (a, b) => a != null && b != null && Math.abs(a - b) < 1;

// As published: read and checked; the footer and the Data sheet say so; Download hands back the very file.
group(async (ok) => {
  const { p, ctx, errors } = await start(await site()); const a = await now(p);
  ok('The published workbook is read and every cell passes', a.status === 'ok' && !a.own && a.v === books.version, `version ${a.v}, ${books.rows} rows`);
  await p.click('#foot-ref'); const b = await now(p);
  ok('The footer names the reference data and opens the Data sheet, which names the workbook in use', b.foot === `reference data v${books.version}` && /reference-data\.xlsx, version \d+ of .+, published with the page/.test(b.line) && b.buttons === 'Download the workbook | Upload a workbook', b.line);
  const dl = await save(p, '[data-ref-save]:visible'); ok('Download the workbook gives the same file, byte for byte', dl.name === 'reference-data.xlsx' && dl.buffer.equals(fs.readFileSync(BOOK)), dl.name);
  const metals = await p.evaluate(() => ['ex-cariboo', 'ex-copperwood'].map((id) => { loadPreset(id); hideToast(); try { return /The reference workbook/.test(dataHTML()); } catch (e) { return e.message; } }));
  ok('The Data sheet opens for a gold and a copper project too', metals.every((x) => x === true), metals.join(', '));
  ok('No page errors with the published workbook', !errors.length, errors.join(' | ')); await ctx.close();
});

// A workbook of yours: used at once, kept in this browser alone, and one step from the published one.
group(async (ok) => {
  const url = await site(); const { p, ctx, errors } = await start(url); const a = await now(p); await p.click('#foot-ref');
  await upload(p, file('mine.xlsx', books.good)); const b = await now(p);
  ok('A workbook you upload is used at once: its prices, its new deck and without the comparable you took out', b.own && b.v === 3 && b.decks.includes('my-bank') && b.comps === a.comps - 1 && b.nav > a.nav, `equity NAV ${(a.nav / 1e6).toFixed(1)}M to ${(b.nav / 1e6).toFixed(1)}M`);
  ok('…the page says what it changes, sheet by sheet, and puts you at that message', /mine\.xlsx is in use, version 3/.test(b.said) && /Lithium, Forecast, Later years: 1498 → 1698/.test(b.said) && /1 row added: Lithium, My bank/.test(b.said) && /Australia, Corporate tax: 30% → 25%/.test(b.said) && /1 row taken out/.test(b.said) && b.focus === 'ref-said', b.said.replace(/\s+/g, ' ').slice(0, 130));
  ok('…and the footer and the Data sheet say it is yours and only you see it', b.foot === 'your reference data v3' && /only you see it/.test(b.line), b.line);
  const dl = await save(p, '[data-ref-save]:visible'); ok('Download now gives your workbook', dl.name === 'mine.xlsx' && dl.buffer.equals(books.good), dl.name);
  await again(p); const c = await now(p);
  ok('It is there on your next visit, and values the same as when you uploaded it', c.own && c.v === 3 && same(c.nav, b.nav), `${(c.nav / 1e6).toFixed(3)}M and ${(b.nav / 1e6).toFixed(3)}M`);
  const other = await open(url); const d = await now(other.p); ok('Another visitor has the published one', !d.own && d.v === books.version && !d.kept, d.foot); await other.ctx.close();
  // a faulty one after it changes nothing
  await p.click('#foot-ref'); await upload(p, file('whole.xlsx', books.cells)); const e = await now(p);
  ok('A percentage typed as a whole number is turned away, naming the sheet, the row and the column', e.v === 3 && same(e.nav, c.nav) && e.said.includes(`Country risk, row ${books.taxRow}, Corporate tax: “700%” is not from 0% to 70%`) && /still uses your earlier workbook/.test(e.said) && /may find more/.test(e.said), e.said.replace(/\s+/g, ' ').slice(0, 300));
  // back, again, and back
  await p.click('[data-ref-back]:visible'); const f = await now(p); ok('Back to the published one puts its figures back and leaves nothing of yours in this browser', !f.own && f.v === books.version && same(f.nav, a.nav) && !f.kept && /is in use again/.test(f.said), f.said.replace(/\s+/g, ' ').slice(0, 130));
  await p.click('[data-ref-again]'); await p.waitForFunction(() => refIsOwn()); const g = await now(p); ok('…with one step back to yours', g.own && g.v === 3 && same(g.nav, b.nav) && g.kept);
  await p.click('[data-ref-back]:visible'); await again(p); const h = await now(p); ok('…and the next visit opens with the published one', !h.own && h.v === books.version && !h.kept && !errors.length, errors.join(' | ')); await ctx.close();
});

// The same on the start screen, before there is a project: what you upload is used by the project you then open.
group(async (ok) => {
  const url = await site(); const plain = await start(url); const a = await now(plain.p); await plain.ctx.close(); const { p, ctx, errors } = await open(url); const strip = () => p.evaluate(() => document.querySelector('.st-ref').innerText.replace(/\s+/g, ' '));
  const dl = await save(p, '.st-ref [data-ref-save]'); ok('The start screen hands out the workbook in use', dl.buffer.equals(fs.readFileSync(BOOK)), dl.name);
  await upload(p, file('whole.xlsx', books.cells)); const b = await strip(); ok('A faulty workbook is turned away there, naming the cell', /come from one Excel workbook: reference-data\.xlsx/.test(b) && b.includes(`whole.xlsx was turned away, so nothing changed: the page still uses the published one`) && b.includes(`Country risk, row ${books.taxRow}, Corporate tax`), b.slice(b.indexOf('whole.xlsx'), b.indexOf('whole.xlsx') + 260));
  await upload(p, file('mine.xlsx', books.good)); const c = await strip(); const k = await now(p); ok('A good one is used at once, with what it changes and no value to move yet', /come from one Excel workbook: your workbook, mine\.xlsx, version 3/i.test(c) && /mine\.xlsx is in use, version 3/.test(c) && /1698/.test(c) && !/equity NAV/.test(c) && k.kept && k.dep == null, c.slice(c.indexOf('one Excel'), c.indexOf('one Excel') + 150));
  await p.click('.st-card .link-btn[data-load-study]'); const d = await now(p); ok('…and the study you open is valued with it', d.view === 'app' && d.own && d.nav > a.nav, `equity NAV ${(a.nav / 1e6).toFixed(1)}M with the published one, ${(d.nav / 1e6).toFixed(1)}M with yours`);
  await p.click('#start-btn'); await p.click('.st-ref [data-ref-back]'); const e = await strip(); const f = await now(p); ok('Back to the published one works there too', !f.own && same(f.nav, a.nav) && /The published workbook is in use again/.test(e) && !errors.length, errors.join(' | ') || e.slice(-170)); await ctx.close();
});

// What is turned away, and how: nothing changes, and the page says why.
group(async (ok) => {
  const { p, ctx, errors } = await start(await site()); const a = await now(p); await p.click('#foot-ref');
  const no = async (name, f, re) => { await upload(p, f); const r = await now(p); ok(name, !r.own && r.v === a.v && same(r.nav, a.nav) && !r.kept && re.test(r.said) && /so nothing changed: the page still uses the published one/.test(r.said), r.said.replace(/\s+/g, ' ').slice(0, 260)); };
  await no('A country on no other sheet is turned away, naming the sheet, the row and the column', file('across.xlsx', books.across), new RegExp(`Comparables, row ${books.compRow}, Country: “Ghanna” is not on the Country risk sheet`));
  await no('A file that is not a workbook is turned away', file('notes.xlsx', Buffer.from('Sheet,Row\nnot,a workbook\n')), /It is not an Excel workbook/);
  await no('A workbook with a password, or an old .xls, is turned away with what to do', file('locked.xlsx', Buffer.concat([Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), Buffer.alloc(2000)])), /password, or is an old \.xls file: in Excel, save it as an Excel workbook/);
  await no('A workbook cut short is turned away', file('cut.xlsx', books.good.subarray(0, 60000)), /cut short or damaged/);
  const flip = Buffer.from(books.good); flip[30000] ^= 0x55; await no('A workbook with damaged bytes is turned away', file('damaged.xlsx', flip), /damaged/);
  await no('A file over the size the page takes is turned away', file('big.xlsx', Buffer.alloc(8.5e6)), /over 8 MB/);
  await upload(p, file('<b id="evil">x</b>.xlsx', books.words)); await p.waitForTimeout(200);
  const ev = await p.evaluate(() => { const look = () => !!document.querySelector('#evil, #evil-comp, img[src="x"]'); let el = look(); closeSheet(); for (const t of TABS) { setTab(t); el = el || look(); } return { evil: window.__evil || 0, el, own: refIsOwn(), text: document.getElementById('ref-said') ? document.getElementById('ref-said').innerText : '' }; });
  ok('Words in a workbook and in its name are shown as text, never run', ev.own && !ev.evil && !ev.el && ev.text.includes('<b id="evil">x</b>.xlsx is in use') && ev.text.includes('<img src=x'), ev.text.replace(/\s+/g, ' ').slice(0, 160));
  ok('No page errors with workbooks turned away', !errors.length, errors.join(' | ')); await ctx.close();
});

// A workbook without your project's tax preset or price deck: named, never swapped in silence, and put back when it returns.
group(async (ok) => {
  const { p, ctx, errors } = await start(await site()); await p.evaluate(() => { state.deckBy.custom = 'spot'; rebuildCustom(); renderAll(true); }); const a = await now(p); await p.click('#foot-ref');
  await upload(p, file('fewer.xlsx', books.nopreset)); const b = await now(p);
  ok('A workbook without your tax preset leaves the country for you to choose, and says so', b.own && a.juris === 'AU-WA' && b.juris == null && b.nav == null && b.said.includes(`It has no “${books.wa}” among its tax presets and countries`), b.said.replace(/\s+/g, ' ').slice(0, 220));
  ok('…though gold has a preset of the same name; and a deck it lacks gives way to the forecast, named', a.deck === 'spot' && b.deck === 'req' && /It has no Spot deck for lithium: your project is at the Forecast deck now/.test(b.said));
  await p.click('[data-ref-back]:visible'); const c = await now(p); ok('Both come back with the published workbook', c.juris === 'AU-WA' && c.deck === 'spot' && same(c.nav, a.nav), c.said.replace(/\s+/g, ' ').slice(0, 260));
  ok('No page errors without the preset', !errors.length, errors.join(' | ')); await ctx.close();
});

// The browser's own store: off, or holding a workbook the page can no longer use.
group(async (ok) => {
  const url = await site(); const off = await start(url, { init: [() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'mre-refbook-v1') throw new DOMException('full', 'QuotaExceededError'); return set.call(this, k, v); }; }] });
  await off.p.click('#foot-ref'); await upload(off.p, file('mine.xlsx', books.good)); const a = await now(off.p);
  ok('With the browser’s store full the workbook is used for this visit only, and the page says so', a.own && a.v === 3 && !a.kept && /lasts for this visit only/.test(a.line) && !off.errors.length, a.line); await off.ctx.close();
  const stored = (buf) => [(x) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mre-refbook-v1', x); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify({ name: 'mine.xlsx', at: '2027-01-02 10:00', b64: buf.toString('base64') })];
  const old = await open(url, { init: stored(books.across) }); const b = await now(old.p); const first = await old.p.evaluate(() => document.querySelector('.st-ref .c-db-bad').innerText.replace(/\s+/g, ' ')); await old.p.evaluate(() => { loadPreset('ex-manna'); hideToast(); }); await old.p.click('#foot-ref'); const c = await old.p.evaluate(() => (document.querySelector('.c-ref .c-db-bad') || {}).innerText || '');
  ok('A kept workbook the page can no longer use is set aside, with its reasons, and the published one is used', !b.own && b.v === books.version && b.kept && /is set aside, and the page uses the published one/.test(c) && /Ghanna/.test(c) && /Your workbook, mine\.xlsx, is set aside/.test(first), first.slice(0, 200));
  await old.p.click('[data-ref-drop]:visible'); const d = await now(old.p); ok('…until you remove it from this browser', !d.kept && !/set aside/.test(await old.p.evaluate(() => document.querySelector('.c-ref').innerText)) && !old.errors.length, d.said); await old.ctx.close();
});

// No workbook to value with: the page values nothing, says why, and opens with one from you.
group(async (ok) => {
  const saved = [(d) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mre-deposit-v1', d); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify({ name: 'Kept project', commodity: 'spodumene' })];
  const { url } = await damaged((d) => fs.rmSync(path.join(d, 'reference'), { recursive: true })); const { p, ctx, errors } = await open(url, { init: saved }); const r = await fault(p); const a = await now(p);
  ok('Without its workbook the page values nothing and says it was not found', r.status === 'failed' && r.view === 'fault' && /cannot value anything/.test(r.title) && /was not found \(404\)/.test(r.text) && !r.seen.length && r.valued === 0 && r.studies === 'loading', r.text.slice(0, 200));
  ok('…with the heading in focus, a way to upload a copy or try again, and your saved project untouched', r.focus === 'rf-title' && a.buttons === 'Upload a workbook | Try again' && a.dep === saved[1]);
  const t0 = await p.evaluate(() => document.documentElement.getAttribute('data-mre-theme')); await p.click('#theme-btn'); ok('…and the theme button still works', t0 !== await p.evaluate(() => document.documentElement.getAttribute('data-mre-theme')));
  await upload(p, file('broken.xlsx', books.cells)); const b = await fault(p); ok('A faulty workbook uploaded there is turned away with its reasons', b.status === 'failed' && b.view === 'fault' && /broken\.xlsx was turned away/.test(b.text) && /Corporate tax/.test(b.text), b.text.slice(-260));
  await upload(p, file('mine.xlsx', books.good)); const t1 = await p.evaluate(() => ({ view: document.body.dataset.view, go: document.querySelector('.st-go').innerText })); await p.evaluate(() => { loadPreset('ex-manna'); hideToast(); }); const c = await now(p);
  ok('A good one opens the start screen, with your saved project first', t1.view === 'start' && /^Continue with Kept project/.test(t1.go), t1.go.replace(/\s+/g, ' ').slice(0, 80));
  ok('…and a project is valued with it', c.status === 'ok' && c.own && c.v === 3 && c.view === 'app' && Number.isFinite(c.nav) && !errors.length, `equity NAV ${(c.nav / 1e6).toFixed(1)}M${errors.join(' | ')}`); await ctx.close();
});
group(async (ok) => {
  const s1 = await damaged((d) => fs.writeFileSync(path.join(d, 'reference', 'reference-data.xlsx'), books.across)); const { p, ctx } = await open(s1.url); const r = await fault(p);
  ok('A published workbook with a fault stops the page, naming it', r.status === 'failed' && /Comparables, row \d+, Country: “Ghanna” is not on the Country risk sheet/.test(r.text) && r.valued === 0, r.text.slice(150, 400));
  fs.copyFileSync(BOOK, path.join(s1.dir, 'reference', 'reference-data.xlsx')); await Promise.all([p.waitForNavigation(), p.click('[data-ref-retry]')]); await p.evaluate(() => BOOT); const a = await now(p);
  ok('Try again opens it once the workbook is put right', a.status === 'ok' && a.v === books.version); await ctx.close();
  // A host that serves no .xlsx can hold its bytes as text beside it
  const s2 = await damaged((d) => { const f = path.join(d, 'reference', 'reference-data.xlsx'); fs.writeFileSync(`${f}.json`, JSON.stringify({ workbook: fs.readFileSync(f).toString('base64') })); fs.rmSync(f); }); const s = await open(s2.url); const b = await now(s.p);
  ok('Where a host serves no .xlsx, the page reads its copy held as text', b.status === 'ok' && b.v === books.version && !b.own, b.foot); await s.ctx.close();
});

// The checks run on the published workbook, whichever is in use, and put yours and your project back.
group(async (ok) => {
  const { p, ctx, errors } = await start(await site()); await p.click('#foot-ref'); await upload(p, file('mine.xlsx', books.good)); await p.click('#sheet-close'); await p.evaluate(() => { state.deckBy.custom = 'my-bank'; state.levels.custom.capex = 1.5; rebuildCustom(); renderAll(true); }); const a = await now(p);
  await p.click('.c-foot [data-open="checks"]', { timeout: 60000 });   // the press returns once every check has run
  const r = await p.evaluate(() => ({ t: document.querySelector('#sheet-body p').innerText, bad: [...document.querySelectorAll('#sheet-body .res-fail')].map((x) => x.parentElement.innerText) })); const b = await now(p); const lv = await p.evaluate(() => state.levels.custom.capex);
  ok('With your workbook in use the checks run on the published one, and pass', !r.bad.length && /They ran on the published workbook, not on yours/.test(r.t), r.bad.length ? r.bad.join(' | ').slice(0, 300) : r.t.slice(0, 110));
  ok('…and your workbook, project, deck and settings are as they were', b.own && b.v === 3 && b.deck === 'my-bank' && lv === 1.5 && same(b.nav, a.nav) && !errors.length, errors.join(' | ')); await ctx.close();
});

// The tool that lays the workbook out agrees with the page.
group(async (ok) => {
  const tool = (args) => new Promise((res) => execFile(process.execPath, [path.join(__dirname, 'build-reference.js'), ...args], { encoding: 'utf8' }, (e, out, err) => res({ code: e ? e.code : 0, out: `${out}${err}`.trim() })));
  const f = path.join(tempDir('book'), 'bad.xlsx'); fs.writeFileSync(f, books.cells);
  const [a, b] = await Promise.all([tool(['--check']), tool(['--check', f])]);
  ok('reference/reference-data.xlsx passes the page’s checks and is laid out as the tool lays it out', a.code === 0 && /Every cell passes\.$/.test(a.out), a.out);
  ok('The tool refuses a workbook the page would turn away', b.code === 1 && /Corporate tax: “700%” is not from 0% to 70%/.test(b.out), b.out.replace(/\s+/g, ' ').slice(-160));
});

run(async () => { books = await makeBooks(fs.readFileSync(BOOK)); });
