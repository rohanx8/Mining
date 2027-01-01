// The studies database, kept apart from the engine: how the page reads it, lists its studies on the start screen and opens one, takes
// study files of your own, and what it does when the database is damaged or missing. Usage: node tools/test-studies.js
'use strict';
const fs = require('fs'); const path = require('path'); const { execFile } = require('child_process');
const { ROOT, again, choose, damaged, file, group, line, open, run, site, start } = require('./testkit');
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'studies', 'index.json'), 'utf8')); const manna = JSON.parse(fs.readFileSync(path.join(ROOT, 'studies', 'ex-manna.json'), 'utf8'));
const inIndex = (id) => index.studies.find((e) => e.id === id); const json = (name, o) => file(name, o, 'application/json'); const copy = (o) => JSON.parse(JSON.stringify(o));

// What is open, what the list shows and what the page has said.
const now = (p) => p.evaluate(() => {
  const text = (q) => { const el = document.querySelector(q); return el && el.getClientRects().length ? el.innerText.replace(/\s+/g, ' ').trim() : ''; }; const l = state.dep.loaded || {}; const a = ANALYSIS.custom;
  return { view: document.body.dataset.view, status: STUDY_DB.status, n: EXAMPLES.length, v: STUDY_DB.version, rej: STUDY_DB.rejected.map((r) => `${r.id}: ${r.bad.join('; ')}`), id: l.id || null, sha: l.sha || null, db: l.db, name: projectName(), begun: state.begun,
    rows: [...document.querySelectorAll('#st-list .c-study')].map((b) => b.dataset.loadStudy), on: [...document.querySelectorAll('#st-list [aria-current="true"]')].map((b) => b.dataset.loadStudy).join(), groups: [...document.querySelectorAll('#st-list h3')].map((h) => h.textContent).join('|'), list: text('#st-list'),
    note: text('#st-note'), toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent, foot: document.getElementById('foot-db').textContent, sheet: document.getElementById('sheet').open ? document.getElementById('sheet').innerText.replace(/\s+/g, ' ').trim() : '',
    risk: a && a.risk ? a.risk.npvAttr : null, focus: document.activeElement && (document.activeElement.dataset.loadStudy || document.activeElement.id), kept: localStorage.getItem('mre-deposit-v1') != null };
});
// Study files are checked before the page says anything: done once it has opened one, or has said what came of them.
const settled = (p) => p.waitForFunction(() => document.getElementById('sheet').open || document.body.dataset.view === 'app' || !!document.querySelector('#st-note'));
const near = (a, b) => a != null && b != null && Math.abs(a - b) < 1; const inM = (v) => `US$${(v / 1e6).toFixed(1)}M`;

// The database is read, listed by metal, and opened from by mouse and from the keyboard.
group(async (ok) => {
  const { p, ctx, errors } = await open(await site()); const a = await now(p);
  ok('The database is read: every study in the index, none turned away', a.status === 'ok' && a.n === index.studies.length && !a.rej.length, `${a.n} studies, version ${a.v}`);
  ok('The footer names the database, and no study opens by itself', a.foot === `studies database v${index.version}` && a.view === 'start' && !a.id && !a.begun && !a.kept, a.foot);
  const metals = await p.evaluate(() => Object.keys(CP).filter((c) => EXAMPLES.some((x) => comOf(x.d) === c)).map((c) => METAL_NAME[c]));
  await p.click('#st-pick'); const b = await now(p); ok('The list holds every study, by metal, and says what was checked', b.rows.slice().sort().join() === index.studies.map((e) => e.id).sort().join() && metals.length === 3 && b.groups === metals.join('|') && !b.on && /checks every field of a study before it lists it/.test(b.list), `${b.rows.length} rows; ${b.groups}`);
  const rows = await p.evaluate(() => [...document.querySelectorAll('#st-list .c-study')].map((x) => x.innerText.replace(/\s+/g, ' ')));
  ok('Each row names its study, its date, its stage, where it is and what it reported', rows.every((t) => / \d{4} · .*(study|assessment).* · .+ (Post|Pre|After)-tax NPV/i.test(t)), rows[0]);
  await p.click('#st-list [data-load-study="ex-ewoyaa"]'); const c = await now(p); ok('Pressing a study opens it and remembers which copy of it', c.view === 'app' && c.id === 'ex-ewoyaa' && c.sha === inIndex('ex-ewoyaa').sha256 && c.db === index.version && c.kept && /^Ewoyaa DFS \(Ghana\) loaded/.test(c.toast), line(c.toast, 90));
  // from the keyboard: the header button, the card's button, a row
  await p.focus('#start-btn'); await p.keyboard.press('Enter'); await p.focus('#st-pick'); await p.keyboard.press('Enter'); const d = await now(p); await p.keyboard.press('Tab'); const first = await now(p);
  ok('From the keyboard the list opens under its button with the open study marked, and Tab goes to its first row', d.view === 'start' && d.on === 'ex-ewoyaa' && d.focus === 'st-pick' && first.focus === d.rows[0], `${d.on} marked, then ${first.focus}`);
  await p.focus('#st-list [data-load-study="ex-finniss"]'); await p.keyboard.press('Enter'); const e = await now(p); ok('…and Enter opens the row', e.view === 'app' && e.id === 'ex-finniss' && /Undo$/.test(e.toast) && !errors.length, errors.join(' | ') || line(e.toast, 90)); await ctx.close();
});

// Study files of your own: one that passes alone is opened; faults are turned away with their reasons; words in them stay words.
group(async (ok) => {
  const { p, ctx, errors } = await start(await site()); const base = await now(p); await p.click('#start-btn'); await p.click('#st-pick'); const press = '#st-list [data-study-open]';
  await choose(p, press, [json('my-manna.json', { ...copy(manna), id: 'my-manna', label: 'My Manna copy' })]); await settled(p); const a = await now(p);
  ok('A study file of your own that passes is opened, marked as yours, and values as its twin in the database does', a.view === 'app' && a.id === 'my-manna' && / loaded from your file/.test(a.toast) && near(a.risk, base.risk), `${line(a.toast, 60)} · ${inM(a.risk)} and ${inM(base.risk)}`);
  await p.click('#start-btn'); await p.click('#st-pick'); const b = await now(p); ok('…and stays in the list for this visit', b.rows.includes('my-manna') && b.on === 'my-manna' && /My Manna copy Open now Your file/.test(b.list));
  const bad = copy(manna); bad.id = 'bad-one'; bad.d.recovery = 150; bad.extra = 1;
  const evil = { ...copy(manna), id: 'evil-one', label: '<img src=x id=evil-mark onerror="window.__evil=1">' }; evil.study = { ...evil.study, label: '<b id="evil-b">x</b>', npvText: '<svg id="evil-svg" onload="window.__evil=2"></svg>' };
  const ran = () => p.evaluate(() => !!window.__evil || !!document.querySelector('#evil-mark, #evil-b, #evil-svg'));
  await choose(p, press, [json('bad.json', bad), json('dup.json', copy(manna)), json('junk.json', '{ not json'), json('evil.json', evil)]); await settled(p); const c = await now(p);
  ok('Faulty study files are turned away, each with its reasons, and the good one among them is offered', c.view === 'start' && /Added for this visit: /.test(c.note) && /Turned away: bad\.json: "extra" is not a field the page reads; "d\.recovery" is not a value its box accepts\./.test(c.note)
    && /dup\.json: the database already has a study with the id “ex-manna”/.test(c.note) && /junk\.json: it is not JSON/.test(c.note) && c.id === 'my-manna', line(c.note, 260));
  const row = await p.evaluate(() => document.querySelector('#st-list .c-study[data-load-study="evil-one"]').textContent.replace(/\s+/g, ' ')); ok('A study’s words are text: markup in a label or a result is shown, never run', !await ran() && row.includes('<img src=x id=evil-mark') && row.includes('<svg id="evil-svg"'), line(row, 110));
  await p.click('#st-list .c-study[data-load-study="evil-one"]'); await p.evaluate(() => { for (const t of TABS) setTab(t); }); const on = await now(p); ok('…and stay text once that study is open, on every tab', on.id === 'evil-one' && !await ran());
  // with a project open and no list to write in, as a file dropped on another tab would be
  await p.evaluate(() => { hideToast(); }); await p.setInputFiles('#study-file', [json('bad.json', bad)]); await settled(p); await p.waitForFunction(() => document.getElementById('sheet').open); const e = await now(p);
  ok('With a project open the reasons come in a dialog over it', e.view === 'app' && e.id === 'evil-one' && /^Study files .*bad\.json: /.test(e.sheet) && !errors.length, errors.join(' | ') || line(e.sheet, 160)); await ctx.close();
});

// A study file changed after the index was built is turned away; the checks say the database is not whole.
group(async (ok) => {
  const { url } = await damaged((d) => { const f = path.join(d, 'studies', 'ex-bankan.json'); const t = fs.readFileSync(f, 'utf8'); const u = t.replace('"irr": 0.46', '"irr": 0.47'); if (u === t) throw new Error('nothing was changed'); fs.writeFileSync(f, u); });
  const { p, ctx, errors } = await open(url); await p.click('#st-pick'); const a = await now(p);
  ok('A study file changed after its index was built is turned away for its hash', a.status === 'ok' && a.rej.length === 1 && /^ex-bankan: .*do not match the hash/.test(a.rej[0]) && a.n === index.studies.length - 1 && !a.rows.includes('ex-bankan'), a.rej.join(' | '));
  const c = await p.evaluate(() => runChecks()); ok('The list says so, and the checks stop with one failing check naming it', /1 study turned away ex-bankan: /.test(a.list) && c.length === 1 && !c[0].ok && /ex-bankan/.test(c[0].detail) && !errors.length, errors.join(' | ') || c[0].detail); await ctx.close();
});

// No database: nothing is kept until you open something, a study file of your own values the same, and your saved project still opens.
group(async (ok) => {
  const { url } = await damaged((d) => fs.rmSync(path.join(d, 'studies'), { recursive: true })); const { p, ctx, errors } = await open(url); const a = await now(p); const c = await p.evaluate(() => ({ bad: runChecks(), inert: document.getElementById('main').inert }));
  ok('Without the database the page opens and says it was not read', a.status === 'failed' && a.view === 'start' && a.foot === 'studies database not read' && !c.inert && /Studies database not read/.test(a.list) && !a.rows.length, line(a.list, 140));
  ok('…keeps nothing, and the checks say they need the database', !a.kept && c.bad.length === 1 && !c.bad[0].ok && /cannot run/.test(c.bad[0].detail), c.bad[0].detail);
  const whole = await start(await site()); const want = (await now(whole.p)).risk; const dep = await whole.p.evaluate(() => { loadPreset('ex-kathleen'); hideToast(); return [localStorage.getItem('mre-deposit-v1'), ANALYSIS.custom.risk.npvAttr]; }); await whole.ctx.close();
  await choose(p, '.st-b [data-study-open]', [json('m.json', { ...copy(manna), id: 'my-manna' })]); await settled(p); const b = await now(p); ok('A study file of your own still opens there, and values as the database’s copy does', b.view === 'app' && b.id === 'my-manna' && near(b.risk, want) && !errors.length, errors.join(' | ') || `${inM(b.risk)} and ${inM(want)}`); await ctx.close();
  // a returning visitor, in the browser tab that had the project open and in a new one
  const back = await open(url, { init: [(d) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mre-deposit-v1', d); sessionStorage.setItem('seeded', '1'); } }, dep[0]] }); const d = await now(back.p); await back.p.click('[data-continue]'); const e = await now(back.p);
  ok('Your saved project is offered and opens as you left it', d.view === 'start' && /Studies database not read/.test(d.list) && e.view === 'app' && e.id === 'ex-kathleen' && near(e.risk, dep[1]), `${e.name}, ${inM(e.risk)}`);
  await again(back.p); const f = await now(back.p); ok('…and the same tab, loaded again, goes back to it and says the studies were not read', f.view === 'app' && near(f.risk, dep[1]) && /^Studies database not read.*Your project is as you left it\.$/.test(f.toast) && !back.errors.length, back.errors.join(' | ') || line(f.toast, 160)); await back.ctx.close();
});

// While the files are read the page can not be pressed and says what it is doing; opened as a file, it says why it can read nothing.
group(async (ok) => {
  let go; const held = new Promise((r) => { go = r; }); const { p, ctx } = await open(await site(), { wait: false, route: ['**/studies/index.json', async (route) => { await held; await route.continue(); }] });
  await p.waitForFunction(() => typeof STUDY_DB === 'object' && REF.status === 'ok'); await p.waitForFunction(() => document.getElementById('boot').getClientRects().length > 0);
  const during = await p.evaluate(() => ({ inert: document.getElementById('main').inert && document.getElementById('topbar').inert, text: document.getElementById('boot').innerText, status: STUDY_DB.status })); go(); await p.evaluate(() => BOOT);
  const after = await p.evaluate(() => ({ inert: document.getElementById('main').inert || document.getElementById('topbar').inert, status: STUDY_DB.status, said: document.getElementById('boot').getClientRects().length }));
  ok('While the studies are read the page says so and takes no presses; then it opens', during.inert && /Reading the reference data and the studies/.test(during.text) && during.status === 'loading' && !after.inert && !after.said && after.status === 'ok', line(during.text)); await ctx.close();
  const f = await open(`file://${ROOT}/`); const r = await f.p.evaluate(() => ({ status: REF.status, err: (REF.pubBad || [])[0], title: (document.getElementById('rf-title') || {}).textContent, text: document.getElementById('main').textContent }));
  ok('Opened as a file, the page says a browser will not let it read the files beside it', r.status === 'failed' && /opened as a file/.test(r.err) && /cannot value anything/.test(r.title || '') && /web server/.test(r.text), r.err); await f.ctx.close();
});

// The index is current: every study file matches its hash.
group(async (ok) => {
  const r = await new Promise((res) => execFile(process.execPath, [path.join(__dirname, 'build-studies.js'), '--check'], { encoding: 'utf8' }, (e, out, err) => res({ code: e ? e.code : 0, out: `${out}${err}`.trim() })));
  ok('studies/index.json is up to date with the study files', r.code === 0, r.out);
});

run();
