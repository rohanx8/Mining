// The start screen: the page opens with no project of its own and offers three ways in, a blank slate, a previous study or a file you
// exported, with your own project one press away when this browser kept one. Usage: node tools/test-start.js
'use strict';
const fs = require('fs'); const path = require('path');
const { ROOT, again, choose, damaged, file, group, line, open, run, save, site, start, studyIndex, studyText, typeInCSV } = require('./testkit');
const index = studyIndex();
const MINE = ['mre-deposit-v1', 'mre-settings-v1'];   // what this browser keeps of a project

// What a visitor sees: which view, what shows, what is open and what this browser has kept.
const now = (p) => p.evaluate((keys) => {
  const seen = (q) => { const el = document.querySelector(q); return !!el && el.getClientRects().length > 0; }; const text = (q) => { const el = document.querySelector(q); return el && el.getClientRects().length ? el.innerText.replace(/\s+/g, ' ').trim() : ''; };
  return { view: document.body.dataset.view, begun: state.begun, tab: state.tab, hash: location.hash, head: text('#brand-asset'), title: text('#st-title'), cards: [...document.querySelectorAll('.st-card h2')].map((h) => h.textContent), metals: [...document.querySelectorAll('.st-card [data-load-study^="blank"]')].map((b) => b.textContent),
    rows: document.querySelectorAll('#st-list .c-study').length, list: text('#st-list'), go: text('.st-go'), said: text('#st-said'), ref: text('.st-ref'), bar: text('#valuebar'), toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent,
    shows: ['#valuebar', '.c-tabs', '#start-btn', '.c-foot [data-open="checks"]', '#panel-inputs'].filter(seen), focus: document.activeElement && (document.activeElement.id || document.activeElement.tagName), y: Math.round(scrollY), foot: text('.c-foot'), kept: keys.filter((k) => localStorage.getItem(k) != null),
    id: state.dep.loaded ? state.dep.loaded.id : null, metal: comOf(state.dep), name: projectName(), nav: ANALYSIS.custom && !ANALYSIS.custom.pending ? equityNow() : null, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
}, MINE);
const drop = (p, files) => p.evaluate((fs) => {
  const dt = new DataTransfer(); for (const f of fs) dt.items.add(new File([Uint8Array.from(atob(f.b64), (c) => c.charCodeAt(0))], f.name)); const el = document.querySelector('.st-ref'); const say = {};
  el.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt })); say.marked = document.getElementById('start').classList.contains('st-drag'); const e = new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }); el.dispatchEvent(e); say.taken = e.defaultPrevented; return say;
}, files.map((f) => ({ name: f.name, b64: f.buffer.toString('base64') })));
const settled = (p) => p.waitForFunction(() => document.body.dataset.view === 'app' || !!document.querySelector('#st-said').textContent || !!document.querySelector('#st-note'));
const near = (a, b) => a != null && b != null && Math.abs(a - b) < 1;

// A first visit: nothing is open, three ways in, and nothing is kept until one is taken.
group(async (ok) => {
  const { p, ctx, errors } = await open(await site()); const a = await now(p);
  ok('A first visit opens on the start screen, with no project, no value and no tabs', a.view === 'start' && !a.begun && a.title === 'Start a valuation' && !a.shows.length && a.head === 'Lithium, gold and copper', `${a.title}; shows ${a.shows.join() || 'none of the project’s parts'}`);
  ok('It offers three ways in: a blank slate for each metal, a previous study and a file you exported', a.cards.join('|') === 'Blank slate|A previous study|A file you exported' && a.metals.join() === 'Lithium,Gold,Copper' && !a.go, a.cards.join(', '));
  ok('The reference workbook in use is named under them, with its download and upload', /reference-data\.xlsx, version \d+ of .+, published with the page/.test(a.ref) && /Download the workbook Upload a workbook What it holds/.test(a.ref), line(a.ref));
  ok('The footer leaves out what belongs to a project', !/Cash flows discounted|Checks/.test(a.foot) && /reference data v\d+ · studies database v\d+/.test(a.foot), a.foot.slice(0, 160));
  await p.click('#st-pick'); const b = await now(p); const groups = await p.evaluate(() => [...document.querySelectorAll('#st-list .c-study-g')].map((g) => `${g.querySelector('h3').textContent} ${g.querySelectorAll('.c-study').length}`));
  ok('Choose a study unfolds every study, by metal, and nothing is open yet', b.view === 'start' && b.rows === index.studies.length && groups.length === 3 && !b.begun, groups.join(', '));
  await p.click('#st-pick'); const c = await now(p); ok('…and folds them again', c.rows === 0 && await p.getAttribute('#st-pick', 'aria-expanded') === 'false');
  await p.click('.st-ref [data-open="data"]'); ok('What it holds opens the Data sheet over the start screen', await p.evaluate(() => $('#sheet').open && /The reference workbook/.test($('#sheet-body').textContent))); await p.click('#sheet-close');
  await p.evaluate(() => window.dispatchEvent(new Event('beforeunload'))); const d = await now(p);
  ok('Looking round keeps nothing in this browser', !d.kept.length && !d.begun); await again(p); const e = await now(p); ok('…so the next visit is a first visit too', e.view === 'start' && !e.go && !e.begun);
  await p.click('.st-card .link-btn[data-load-study]'); const f = await now(p);
  ok('The worked example is one press away: it opens on Inputs, valued, and is kept in this browser', f.view === 'app' && f.tab === 'inputs' && f.id === index.studies[0].id && Number.isFinite(f.nav) && f.kept.length === 2 && f.shows.length === 5, f.toast.slice(0, 90));
  ok('…with no Undo, since nothing was open before it', !/Undo/.test(f.toast) && !errors.length, errors.join(' | ')); await ctx.close();
});

// A blank slate, for each metal: nothing filled in, and the page asks for what it needs, a box at a time. Copper has no typical plan or costs, so
// its seven figures are listed under Key assumptions.
const COPPER = { planMt: '24', planGrade: '1', miningOp: '3', processing: '11', ga: '3', freight: '60', closure: '40' };
for (const [metal, id, country] of [['Lithium', 'spodumene', 'AU-WA'], ['Gold', 'gold', 'Canada'], ['Copper', 'copper', 'Chile']]) group(async (ok) => {
  const { p, ctx, errors } = await open(await site()); await p.click(`.st-card [data-load-study="${{ spodumene: 'blank', gold: 'blank-gold', copper: 'blank-copper' }[id]}"]`); const a = await now(p);
  const box = await p.evaluate(() => ({ filled: [...document.querySelectorAll('#inputs input[type="number"], #inputs input[type="text"], #inputs input[inputmode]')].filter((e) => e.value !== '' && !['dep-asat', 'dep-rateIn', 'ka-find'].includes(e.id)).map((e) => `${e.id}=${e.value}`), country: document.getElementById('dep-juris').value, grey: [...document.querySelectorAll('#inputs input')].filter((e) => e.placeholder).length, dep: Object.entries(state.dep).filter(([, v]) => v != null && typeof v !== 'object').map(([k, v]) => `${k}=${v}`), open: document.querySelector('[data-open-id="sec-deposit"]').open,
    seen: ['dep-name', 'dep-commodity', 'dep-juris', 'dep-ind-mt', 'dep-ind-g'].every((k) => { const r = document.getElementById(k).getBoundingClientRect(); return r.top >= document.getElementById('valuebar').getBoundingClientRect().bottom && r.bottom <= innerHeight; }) }));
  ok(`${metal}: a blank slate opens on Inputs with nothing filled in, the country included`, a.view === 'app' && a.tab === 'inputs' && a.metal === id && a.nav == null && !box.filled.length && box.country === '' && box.open, box.filled.join(', ') || box.dep.join(', '));
  ok(`${metal}: Name is ready to type in with the country and the resource in view, typical values show in grey, and the page says what it needs`, a.focus === 'dep-name' && a.y === 0 && box.seen && !a.toast && box.grey > 10 && /^Enter the resource(,| and) the country.* to see a value\./.test(a.bar), a.bar.slice(0, 80));
  await p.click('#valuebar [data-go="inputs#dep-ind-mt"]'); const g1 = (await now(p)).focus; await p.keyboard.type('30'); await p.keyboard.press('Tab'); const g = await now(p);
  ok(`${metal}: tonnes with no grade are not valued: the page asks for the grade`, g.nav == null && g.focus === 'dep-ind-g' && /^Enter the resource’s grade/.test(g.bar), g.bar.slice(0, 80));
  await p.keyboard.type({ spodumene: '1.2', gold: '1.8', copper: '1.1' }[id]); await p.click('#valuebar [data-go="inputs#dep-juris"]'); const g2 = (await now(p)).focus; ok(`${metal}: what it needs leads to its box, pressed straight after typing`, g1 === 'dep-ind-mt' && g2 === 'dep-juris', `${g1}, ${g2}`); await p.selectOption('#dep-juris', country);
  const noted = () => p.evaluate(() => (document.querySelector('#row-juris .c-f-note') || {}).textContent || ''); const note = await noted();
  if (id === 'gold') {
    await p.click('#row-juris [data-go="inputs#dep-royalty"]'); const f = (await now(p)).focus; await p.keyboard.type('3'); await p.keyboard.press('Tab');
    ok('Gold: a country with no royalty in the reference data says so beside it, and leads to the box', /holds no royalty for Canada, so it counts as 0%/.test(note) && f === 'dep-royalty' && await noted() === '', note);
  }
  if (id === 'copper') {
    const list = () => p.evaluate(() => [...document.querySelectorAll('#keys input[id^="ka-"]')].map((e) => e.id.slice(3))); const first = await list(); const asked = await p.evaluate(() => [...document.querySelectorAll('#keys input[id^="ka-"]')].every((e) => e.placeholder === 'enter' && /Needed/.test(e.closest('tr').textContent))); const off = [];
    await p.focus(`#ka-${first[0]}`); for (const k of first) { const at = (await now(p)).focus; if (at !== `ka-${k}`) off.push(`${at} in place of ${k}`); await p.keyboard.type(COPPER[k] || '0'); await p.keyboard.press('Tab'); if (k !== first[first.length - 1] && (await list()).slice(0, first.length).join() !== first.join()) off.push(`the rows moved after ${k}`); }
    ok('Copper: the seven figures it has no typical value for are listed together, and Tab goes from each to the next while the rows stay put', first.join() === Object.keys(COPPER).join() && asked && !off.length, off.join('; ') || first.join(', '));
  }
  const b = await now(p); const miss = await p.evaluate(() => ANALYSIS.custom.missing || []);
  ok(`${metal}: with ${id === 'copper' ? 'those, ' : ''}the resource and the country in, it is valued`, Number.isFinite(b.nav) && !miss.length, b.nav != null ? `equity NAV US$${(b.nav / 1e6).toFixed(1)}M` : `still asks for ${miss.join(', ')}`);
  ok(`${metal}: the header names it, and it is kept in this browser`, b.head === `New ${metal.toLowerCase()} project` && b.kept.length === 2 && !errors.length, errors.join(' | ')); await ctx.close();
});

// Changing the metal starts the figures again and keeps what says which project it is, with one step back.
group(async (ok) => {
  const { p, ctx, errors } = await open(await site()); await p.click('.st-card [data-load-study="blank-gold"]'); await p.fill('#dep-name', 'Our mine'); await p.selectOption('#dep-juris', 'Kenya'); await p.selectOption('#dep-stage', 'pfs'); await p.fill('#dep-ind-mt', '30'); await p.press('#dep-ind-mt', 'Tab');
  await p.selectOption('#dep-commodity', 'copper'); const a = await now(p); const d = await p.evaluate(() => JSON.parse(JSON.stringify(state.dep)));
  ok('Changing the metal keeps the name, the country and the stage, and starts the figures again', a.metal === 'copper' && d.name === 'Our mine' && d.juris === 'Kenya' && d.stage === 'pfs' && d.ind.mt == null && a.focus === 'dep-commodity' && /^Now a copper project\. .*its name, country and stage stayed\. ?Undo$/.test(a.toast), line(a.toast));
  await p.click('#toast [data-undo-load]'); const b = await p.evaluate(() => ({ c: comOf(state.dep), mt: state.dep.ind.mt, name: state.dep.name })); ok('…and Undo brings the gold project back', b.c === 'gold' && b.mt === 30 && b.name === 'Our mine' && !errors.length, errors.join(' | ')); await ctx.close();
});

// A press straight after typing: what was typed counts first, and the press still does what its button said, though the page redraws under it.
group(async (ok) => {
  const { p, ctx, errors } = await start(await site()); await setRecovery(p, '61.5'); await p.click('#ka-chg > summary'); await p.evaluate(() => go('inputs#dep-strip')); await p.fill('#dep-strip', '9');
  const list = () => p.evaluate(() => [...document.querySelectorAll('.c-chg-l [data-ka-reset]')].map((b) => b.dataset.kaReset)); const was = await list(); await p.click('.c-chg-l [data-ka-reset="recovery"]'); const d = await p.evaluate(() => ({ strip: state.dep.strip, rec: state.dep.recovery, study: state.dep.loaded.d.recovery })); const then = await list();
  ok('Reset pressed straight after typing in another box resets its own input, and the typing stays', was.join() === 'recovery' && d.rec === d.study && d.strip === 9 && then.join() === 'strip', `recovery back at ${d.rec}%, strip ratio ${d.strip}`);
  await p.fill('#dep-strip', '8'); await p.click('#tab-dcf'); const e = await now(p); ok('A tab pressed straight after typing opens, with what was typed', e.tab === 'dcf' && await p.evaluate(() => state.dep.strip === 8) && !errors.length, errors.join(' | ')); await ctx.close();
});

const setRecovery = async (p, v) => { await p.evaluate(() => go('inputs#dep-recovery')); await p.fill('#dep-recovery', v); await p.press('#dep-recovery', 'Tab'); };   // opens the group it is in, and types
// Coming back: your project is one press away and is replaced only when you open another, with one step back.
group(async (ok) => {
  const url = await site(); const { p, ctx, errors } = await start(url); await setRecovery(p, '70'); await p.click('#tab-dcf'); await p.evaluate(() => scrollTo(0, 500)); const a = await now(p);
  await again(p); const b = await now(p); ok('Loaded again in the same tab, the page goes straight back to your project, at the tab you were on', b.view === 'app' && b.tab === 'dcf' && near(b.nav, a.nav) && b.hash === '#dcf', `${b.name}, ${b.tab}`);
  const { p: q } = await open(url, { ctx }); const c = await now(q);
  ok('A new visit opens on the start screen, with your project first and what you changed', c.view === 'start' && /^Continue with Manna DFS \(WA\)/.test(c.go) && /It has 1 change from the study\./.test(c.go) && /replaces it, with one step back/.test(c.go) && c.head === 'Manna DFS (WA)', c.go);
  await q.click('#st-pick'); ok('…and marks its study in the list', await q.evaluate(() => [...document.querySelectorAll('#st-list [aria-current="true"]')].map((b) => b.dataset.loadStudy).join()) === 'ex-manna');
  const copy = await save(q, '.st-go [data-inputs-save]'); ok('Save a copy first saves its inputs as an Excel workbook', /-inputs\.xlsx$/.test(copy.name) && copy.buffer.subarray(0, 2).toString() === 'PK', copy.name);
  await q.click('[data-continue]'); const d = await now(q); ok('Continue opens it as you left it', d.view === 'app' && d.tab === 'dcf' && near(d.nav, a.nav) && d.focus === 'tab-dcf' && !d.toast, `${d.name}, ${d.tab}`);
  await q.evaluate(() => scrollTo(0, 400)); await q.waitForTimeout(60); const y = (await now(q)).y; await q.click('#start-btn'); const e = await now(q);
  ok('New or open in the header shows the start screen, at its heading, with your project unchanged', e.view === 'start' && e.focus === 'st-title' && e.y === 0 && e.hash === '#start' && near(e.nav, a.nav) && /^Continue with/.test(e.go));
  await q.click('[data-continue]'); const f = await now(q); ok('…and Continue puts you back at the same place', f.tab === 'dcf' && f.y === y && y > 0 && f.hash === '#dcf', `${y} px down the DCF tab`);
  await q.click('#start-btn'); await q.click('#st-pick'); await q.click('#st-list [data-load-study="ex-bankan"]'); const g = await now(q);
  ok('Opening another replaces it, starts at the top of Inputs and offers Undo', g.view === 'app' && g.tab === 'inputs' && g.id === 'ex-bankan' && g.y === 0 && /Undo$/.test(g.toast), g.toast.slice(0, 80));
  await q.click('#toast [data-undo-load]'); const h = await now(q); ok('Undo brings yours back, changes and all', h.id === 'ex-manna' && near(h.nav, a.nav) && !h.toast && !errors.length, `equity NAV US$${(h.nav / 1e6).toFixed(1)}M`); await ctx.close();
});

// The address: a link to a tab takes effect once a project is open, and #start always shows the start screen.
group(async (ok) => {
  const url = await site(); const { p, ctx, errors } = await open(url, { hash: '#comps' }); const a = await now(p); ok('A link to a tab still opens on the start screen when there is no project', a.view === 'start' && !a.begun);
  await p.click('.st-card .link-btn[data-load-study]'); const b = await now(p); ok('…and the project you open starts on that tab', b.view === 'app' && b.tab === 'comps' && b.hash === '#comps', b.tab);
  await p.evaluate(() => { location.hash = '#start'; }); await p.waitForTimeout(60); const c = await now(p); ok('#start in the address shows the start screen', c.view === 'start' && /^Continue with/.test(c.go));
  await again(p); const d = await now(p); ok('…and loading it again stays there', d.view === 'start');
  await p.evaluate(() => { location.hash = '#overview'; }); await p.waitForTimeout(60); const e = await now(p); ok('A tab in the address goes back to your project there', e.view === 'app' && e.tab === 'overview' && !errors.length, errors.join(' | ')); await ctx.close();
  const off = await open(url, { init: [() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('no', 'SecurityError'); } }); }] });
  const see = () => off.p.evaluate(() => ({ view: document.body.dataset.view, nav: ANALYSIS.custom && !ANALYSIS.custom.pending ? equityNow() : null })); const f = await see(); await off.p.click('.st-card .link-btn[data-load-study]'); const g = await see();
  ok('With the browser’s storage off the page still opens, and values a study', f.view === 'start' && g.view === 'app' && Number.isFinite(g.nav) && !off.errors.length, off.errors.join(' | ')); await off.ctx.close();
});

// A file on the start screen: chosen or dropped, opened or turned away beside the button, with nothing left behind.
group(async (ok) => {
  const url = await site(); const A = await start(url); await setRecovery(A.p, '70'); const want = (await now(A.p)).nav;
  const made = await A.p.evaluate(() => { const b = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }; return { csv: buildCSV(), xlsx: b(buildXLSX()) }; }); await A.ctx.close();
  const csv = file('manna run.csv', `\ufeff${made.csv}`, 'text/csv'); const xlsx = file('manna model.xlsx', Buffer.from(made.xlsx, 'base64'));
  const { p, ctx, errors } = await open(url); const no = async (name, files, re, how = 'choose') => { await p.evaluate(() => { startView.said = ''; startView.note = ''; drawStart(); }); let d = {}; if (how === 'drop') d = await drop(p, files); else await choose(p, '.st-card [data-run-open]', files); await settled(p); const r = await now(p); const said = r.said || r.list; ok(name, r.view === 'start' && !r.begun && !r.kept.length && re.test(said) && (how !== 'drop' || (d.marked && d.taken)), line(said)); };
  await no('A CSV of something else is turned away beside the button, and nothing is kept', [file('results.csv', 'a,b\n1,2\n', 'text/csv')], /^results\.csv was not opened: it holds no table of inputs/);
  await no('The reference workbook is not a project: the page says where it goes', [file('my prices.xlsx', fs.readFileSync(path.join(ROOT, 'reference', 'reference-data.xlsx')))], /^my prices\.xlsx was not opened: it is a reference workbook.*Upload it under Reference data/);
  await no('A list of comparables is told where it goes', [file('comps.csv', 'kind,commodity,name,ticker\ntrading,lithium,Somebody,ASX: X\n', 'text/csv')], /list of comparables\. Import it on the Comps tab, once a project is open/);
  await no('A name with markup is shown as text', [file('<img src=x onerror="window.__evil=1">.csv', 'a,b\n', 'text/csv')], /^<img src=x onerror="window\.__evil=1">\.csv was not opened/); ok('…and never run', !await p.evaluate(() => window.__evil || document.querySelectorAll('#start img').length));
  await no('Two runs dropped at once: each says to open it by itself', [csv, xlsx], /2 not opened: manna run\.csv: it is a run, not a study\. Open it by itself\. manna model\.xlsx: it is a run, not a study/, 'drop');
  const two = await drop(p, [file('one.csv', studyText('ex-finniss'), 'text/csv'), file('two.csv', typeInCSV(studyText('ex-bankan'), { name: 'Our Bankan' }), 'text/csv')]); await settled(p); const s = await now(p); ok('Study files can be dropped together, and wait in the list', two.taken && s.view === 'start' && !s.begun && /Here for this visit: Finniss DFS \(NT\), Our Bankan\./.test(s.list) && s.rows === index.studies.length + 1, line(s.list, 120));
  await p.evaluate(() => { startView.note = ''; drawStart(); }); const d = await drop(p, [csv]); await settled(p); const a = await now(p); ok('A CSV from this page, dropped on the screen, opens as the same run', d.marked && d.taken && a.view === 'app' && a.tab === 'inputs' && a.id === 'ex-manna' && near(a.nav, want) && /as when it was saved/.test(a.toast) && !/Undo/.test(a.toast), line(a.toast));
  await p.click('#start-btn'); await p.click('.st-card [data-load-study="blank-gold"]'); await p.click('#start-btn'); await choose(p, '.st-card [data-run-open]', [xlsx]); await settled(p); const b = await now(p);
  ok('The Excel export opens the same way, with Undo when a project was open', b.view === 'app' && near(b.nav, want) && /Undo$/.test(b.toast), line(b.toast)); await p.click('#toast [data-undo-load]'); const c = await now(p); ok('…and Undo goes back to that one', c.metal === 'gold' && c.nav == null, c.name);
  await p.click('#start-btn'); await p.click('.st-ref [data-ref-open]', { trial: true }); await p.evaluate(() => { REF.said = ''; }); await choose(p, '.st-ref [data-ref-open]', [xlsx]); await p.waitForFunction(() => !document.getElementById('st-ref-said').hidden); const r = await p.evaluate(() => document.getElementById('st-ref-said').innerText);
  ok('A project given as the reference workbook is told where it goes', /manna model\.xlsx was turned away, so nothing changed/.test(r) && /project exported from this page, not a reference workbook/.test(r) && !errors.length, line(r)); await ctx.close();
});

// Keyboard alone, and narrow screens.
group(async (ok) => {
  const url = await site(); const { p, ctx, errors } = await open(url); const order = []; for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const e = document.activeElement; return e.textContent.trim().replace(/\s+/g, ' ') || e.getAttribute('aria-label') || e.tagName; })); }
  const at = (t) => order.findIndex((x) => x.startsWith(t)); ok('Tab goes through the three cards in order, then the workbook', at('Lithium') > -1 && at('Lithium') < at('Gold') && at('Gold') < at('Copper') && at('Copper') < at('Manna') && at('Manna') < at('Choose a study') && at('Choose a study') < at('lithium') && at('lithium') < at('copper') && at('copper') < at('Choose a file') && at('Choose a file') < at('Download the workbook'), order.join(' · ').slice(0, 230));
  await p.focus('#st-pick'); await p.keyboard.press('Enter'); await p.keyboard.press('Tab'); const first = await p.evaluate(() => document.activeElement.dataset.loadStudy); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); const a = await now(p);
  ok('The list follows its button: Tab reaches the first study, and Enter opens one', first === index.studies[0].id || /^ex-/.test(first) && a.view === 'app' && a.id && a.id !== first, `${first}, then ${a.id} opened`); ok('…and the project’s tab takes the focus', a.focus === 'tab-inputs' && !errors.length, a.focus); await ctx.close();
  for (const [w, touch] of [[320, true], [375, true], [768, false]]) { const s = await open(url, { width: w, touch }); await s.p.click('#st-pick'); const r = await now(s.p); const small = await s.p.evaluate(() => [...document.querySelectorAll('#start button:not(.link-btn)')].filter((b) => b.getBoundingClientRect().height < 34).map((b) => b.textContent)); ok(`At ${w} px nothing runs off the side and every button is tall enough to press`, r.over <= 0 && !small.length && !s.errors.length, small.join(', ')); await s.ctx.close(); }
});

// A project this browser kept from an earlier version of the page, and a reference workbook that no longer holds its country.
group(async (ok) => {
  const url = await site(); const q = await open(url); const old = { ...await q.p.evaluate(() => studyById('ex-finniss').d), name: 'Finniss DFS (NT)' }; await q.ctx.close(); const seed = [(d) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mre-deposit-v1', d); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify(old)];
  const s = await open(url, { init: seed }); const a = await now(s.p); ok('A project kept by an earlier version of the page is offered first', a.view === 'start' && /^Continue with Finniss DFS \(NT\)/.test(a.go) && a.begun && !s.errors.length, a.go.slice(0, 90)); await s.p.click('[data-continue]'); const b = await now(s.p); ok('…and values when you go on with it', b.view === 'app' && Number.isFinite(b.nav), `equity NAV US$${(b.nav / 1e6).toFixed(1)}M`); await s.ctx.close();
  const gone = [(d) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mre-deposit-v1', d); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify({ ...old, name: 'Mine', juris: 'Atlantis' })]; const t = await open(url, { init: gone }); const c = await now(t.p); ok('A country the workbook no longer has is said on the start screen, before you go on', /The reference workbook has changed since your last visit\. It has no “Atlantis”/.test(c.go) && !t.errors.length, c.go.slice(0, 220)); await t.ctx.close();
  const bad = await open(url, { init: [() => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mre-deposit-v1', '{"name":"cut sh'); localStorage.setItem('mre-settings-v1', 'not json'); sessionStorage.setItem('seeded', '1'); } }] }); const d = await now(bad.p); ok('A damaged store is the same as none: a first visit', d.view === 'start' && !d.go && !d.begun && !bad.errors.length, bad.errors.join(' | ')); await bad.ctx.close();
});

// No studies to choose from: the other ways in still work, and so does a study file of your own.
group(async (ok) => {
  const { url } = await damaged((d) => fs.rmSync(path.join(d, 'studies'), { recursive: true })); const { p, ctx, errors } = await open(url); const a = await now(p);
  ok('Without the studies the second card says so and offers study files instead', a.view === 'start' && /No study to choose from/.test(a.list) && /Studies database not read/.test(a.list) && /The other two ways in still work/.test(a.list) && await p.evaluate(() => !document.getElementById('st-pick') && !!document.querySelector('#st-study ~ .st-b [data-run-open]')), line(a.list));
  await p.click('#foot-db'); const f = await now(p); ok('…and the footer’s link still goes to the start screen', f.view === 'start' && f.focus === 'st-title');
  await p.click('.st-card [data-load-study="blank"]'); const b = await now(p); ok('A blank slate still opens', b.view === 'app' && b.metal === 'spodumene' && b.nav == null); await p.click('#start-btn');
  await choose(p, '#st-study ~ .st-b [data-run-open]', [file('My manna.csv', studyText('ex-manna'), 'text/csv')]); await settled(p); const c = await now(p); ok('…and a study file of your own opens and is valued', c.view === 'app' && c.id === 'my-manna' && Number.isFinite(c.nav) && !errors.length, line(c.toast, 90)); await ctx.close();
});

run();
