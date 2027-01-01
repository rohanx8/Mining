// The studies database, kept apart from the engine: how the page reads it, loads a study from the Studies panel, opens study
// files of your own, and what it does when the database is damaged or missing. Usage: node tools/test-studies.js
// Requires Playwright with Chromium (require('playwright')); exits non-zero if a test fails. Temporary copies of the page go in
// the system's temporary folder and are removed at the end.
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { serve } = require('./serve');
const ROOT = path.resolve(__dirname, '..');
let fails = 0;
const ok = (name, cond, detail = '') => { if (!cond) fails++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? `  ->  ${detail}` : ''}`); };

// A copy of the page, its reference data and its studies to damage: index.html, reference/ and studies/ only.
function copySite(edit) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mvt-studies-'));
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(dir, 'index.html'));
  for (const sub of ['reference', 'studies']) {
    fs.mkdirSync(path.join(dir, sub));
    for (const f of fs.readdirSync(path.join(ROOT, sub))) fs.copyFileSync(path.join(ROOT, sub, f), path.join(dir, sub, f));
  }
  if (edit) edit(dir);
  return dir;
}

(async () => {
  const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'studies', 'index.json'), 'utf8'));
  const manna = JSON.parse(fs.readFileSync(path.join(ROOT, 'studies', 'ex-manna.json'), 'utf8'));
  const browser = await chromium.launch(); const temps = []; const servers = []; let mannaRisk = null;
  const site = async (dir) => { const s = await serve(dir); servers.push(s); return s.url; };
  const page = async (url, opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: opts.width || 1280, height: 900 } }); const p = await ctx.newPage(); const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    if (opts.saved) await ctx.addInitScript((d) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mre-deposit-v1', d); sessionStorage.setItem('seeded', '1'); } }, opts.saved);
    if (opts.route) await p.route(opts.route[0], opts.route[1]);
    await p.goto(`${url}index.html`); if (!opts.noWait) await p.evaluate(() => BOOT);
    return { p, ctx, errors };
  };
  const url = await site(ROOT);

  // 1. The database is read; the header's Studies button opens the panel; a study loads from it.
  {
    const { p, ctx, errors } = await page(url);
    const st = await p.evaluate(() => ({ status: STUDY_DB.status, n: EXAMPLES.length, v: STUDY_DB.version, rej: STUDY_DB.rejected.length, id: state.dep.loaded && state.dep.loaded.id,
      sha: state.dep.loaded && state.dep.loaded.sha, db: state.dep.loaded && state.dep.loaded.db, foot: document.getElementById('foot-db').textContent, select: !!document.getElementById('start-from') }));
    ok('The database is read: every study in the index, none turned away', st.status === 'ok' && st.n === index.studies.length && st.rej === 0, `${st.n} studies, version ${st.v}`);
    const def = index.studies.find((e) => e.id === index.default);
    ok('A first visit opens the database’s default study, and remembers which copy of it', st.id === index.default && st.sha === def.sha256 && st.db === index.version, `${st.id}, ${String(st.sha).slice(0, 12)}…`);
    ok('The footer names the database, and the old menu is gone', st.foot === `studies database v${index.version}` && !st.select, st.foot);
    await p.click('#studies-btn');
    const sh = await p.evaluate(() => ({ open: document.getElementById('sheet').open, title: document.getElementById('sheet-title').textContent, rows: document.querySelectorAll('#sheet-body .c-study').length,
      on: [...document.querySelectorAll('#sheet-body .c-study[aria-current="true"]')].map((b) => b.dataset.loadStudy), groups: [...document.querySelectorAll('#sheet-body .c-study-g h3')].map((h) => h.textContent),
      news: [...document.querySelectorAll('#sheet-body .c-study-new [data-load-study]')].map((b) => b.dataset.loadStudy),
      metals: Object.keys(CP).filter((c) => EXAMPLES.some((x) => comOf(x.d) === c)).map((c) => CP[c].name) }));
    ok('The Studies panel lists every study by metal, marks the open one, and offers the new projects', sh.open && sh.title === 'Studies' && sh.rows === index.studies.length && sh.on.join() === index.default
      && sh.metals.length === 3 && sh.groups.join('|') === [...sh.metals, 'A new project', 'Your own files'].join('|') && sh.news.join() === 'blank,blank-gold,blank-copper', `${sh.rows} rows; groups ${sh.groups.join(', ')}`);
    await p.click('#sheet-body [data-load-study="ex-ewoyaa"]');
    const ld = await p.evaluate(() => ({ open: document.getElementById('sheet').open, id: state.dep.loaded.id, name: state.dep.name, toast: document.getElementById('toast').textContent, sha: state.dep.loaded.sha }));
    ok('Pressing a study loads it, closes the panel and offers Undo', !ld.open && ld.id === 'ex-ewoyaa' && /^Ewoyaa DFS \(Ghana\) loaded/.test(ld.toast) && /Undo/.test(ld.toast)
      && ld.sha === index.studies.find((e) => e.id === 'ex-ewoyaa').sha256, ld.toast.slice(0, 80));
    // by keyboard: the button, a row, Enter; Escape closes
    await p.focus('#studies-btn'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
    const first = await p.evaluate(() => { const b = document.querySelector('#sheet-body [data-load-study="ex-finniss"]'); b.focus(); return document.activeElement === b; });
    await p.keyboard.press('Enter'); await p.waitForTimeout(100);
    const kb = await p.evaluate(() => ({ open: document.getElementById('sheet').open, id: state.dep.loaded.id }));
    await p.focus('#studies-btn'); await p.keyboard.press('Enter'); await p.waitForTimeout(100); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    const esc = await p.evaluate(() => document.getElementById('sheet').open);
    ok('The panel works from the keyboard: Enter opens it and loads a study, Escape closes it', first && !kb.open && kb.id === 'ex-finniss' && !esc, `loaded ${kb.id}`);
    // a blank project from the panel
    await p.click('#studies-btn'); await p.click('#sheet-body [data-load-study="blank-gold"]');
    const bl = await p.evaluate(() => ({ c: comOf(state.dep), loaded: state.dep.loaded || null, n: state.dep.name }));
    ok('A new project starts from the panel', bl.c === 'gold' && !bl.loaded, bl.n);

    // 2. Study files of your own: one that passes alone is loaded; faults are turned away with reasons; markup stays text.
    const mine = { ...JSON.parse(JSON.stringify(manna)), id: 'my-manna', label: 'My Manna copy' };
    const bad = JSON.parse(JSON.stringify(manna)); bad.id = 'bad-one'; bad.d.recovery = 150; bad.extra = 1;
    const dup = JSON.parse(JSON.stringify(manna));
    const evil = { ...JSON.parse(JSON.stringify(manna)), id: 'evil-one', label: '<img src=x id=evil-mark onerror="window.__evil=1">' };
    evil.study = { ...evil.study, label: '<b id="evil-b">x</b>', npvText: '<svg id="evil-svg" onload="window.__evil=2"></svg>' };
    const file = (name, o) => ({ name, mimeType: 'application/json', buffer: Buffer.from(typeof o === 'string' ? o : JSON.stringify(o, null, 1)) });
    await p.click('#studies-btn'); await p.setInputFiles('#study-file', [file('my-manna.json', mine)]); await p.waitForTimeout(300);
    const one = await p.evaluate(() => ({ open: document.getElementById('sheet').open, id: state.dep.loaded && state.dep.loaded.id, toast: document.getElementById('toast').textContent,
      src: (studyById('my-manna') || {}).src, risk: ANALYSIS.custom.risk && ANALYSIS.custom.risk.npvAttr }));
    const base = await p.evaluate(() => { loadPreset('ex-manna'); hideToast(); return ANALYSIS.custom.risk.npvAttr; }); mannaRisk = base;
    ok('A study file of your own that passes is loaded, marked as yours, and values as its twin in the database does', !one.open && one.id === 'my-manna' && one.src === 'file'
      && / loaded from your file/.test(one.toast) && Math.abs(one.risk - base) < 1, `${one.toast.slice(0, 60)} · ${(one.risk / 1e6).toFixed(1)}M vs ${(base / 1e6).toFixed(1)}M`);
    await p.click('#studies-btn');
    await p.setInputFiles('#study-file', [file('bad.json', bad), file('dup.json', dup), file('junk.json', '{ not json'), file('evil.json', evil)]); await p.waitForTimeout(400);
    const many = await p.evaluate(() => ({ open: document.getElementById('sheet').open, note: (document.querySelector('#sheet-body .c-db-note') || {}).textContent || '', evil: window.__evil || 0,
      injected: !!document.querySelector('#evil-mark, #evil-b, #evil-svg'), row: (document.querySelector('#sheet-body [data-load-study="evil-one"]') || {}).textContent || '', mine: document.querySelectorAll('#sheet-body .c-study').length }));
    ok('Faulty study files are turned away, each with its reasons', many.open && /Turned away/.test(many.note) && /bad\.json.*recovery/s.test(many.note) && /"extra" is not a field/.test(many.note)
      && /dup\.json.*already has a study with the id “ex-manna”/s.test(many.note) && /junk\.json: it is not JSON/.test(many.note), many.note.replace(/\s+/g, ' ').slice(0, 220));
    ok('A study’s words are text: markup in a label or result is shown, never run', !many.injected && !many.evil && many.row.includes('<img src=x id=evil-mark'), many.row.replace(/\s+/g, ' ').slice(0, 90));
    await p.click('#sheet-body [data-load-study="evil-one"]'); await p.waitForTimeout(200);
    const ev2 = await p.evaluate(() => { for (const t of ['inputs', 'dcf', 'comps', 'overview']) setTab(t); return { evil: window.__evil || 0, injected: !!document.querySelector('#evil-mark, #evil-b, #evil-svg') }; });
    ok('…and stay text once that study is loaded, on every tab', !ev2.injected && !ev2.evil);
    ok('No page errors with the database', !errors.length, errors.join(' | '));
    await ctx.close();
  }

  // 3. A study file changed after the index was built is turned away; the checks say the database is not whole.
  {
    const dir = copySite((d) => { const f = path.join(d, 'studies', 'ex-bankan.json'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('"irr": 0.46', '"irr": 0.47')); }); temps.push(dir);
    const { p, ctx, errors } = await page(await site(dir));
    const r = await p.evaluate(() => ({ status: STUDY_DB.status, rej: STUDY_DB.rejected, n: EXAMPLES.length, checks: runChecks() }));
    await p.click('#studies-btn');
    const panel = await p.evaluate(() => (document.querySelector('#sheet-body .c-db-rej') || {}).textContent || '');
    ok('A study file changed after its index was built is turned away for its hash', r.status === 'ok' && r.rej.length === 1 && r.rej[0].id === 'ex-bankan' && /do not match the hash/.test(r.rej[0].bad[0])
      && r.n === index.studies.length - 1, `${r.rej.map((x) => `${x.id}: ${x.bad[0]}`).join('; ')}`);
    ok('The panel lists it, and the checks stop with one failing check naming it', /1 study turned away/.test(panel) && /ex-bankan/.test(panel) && r.checks.length === 1 && !r.checks[0].ok && /ex-bankan/.test(r.checks[0].detail), r.checks[0].detail);
    ok('No page errors with a damaged study', !errors.length, errors.join(' | '));
    await ctx.close();
  }

  // 4. No database at all: a first visit opens a new lithium deposit, says why, and keeps nothing; your saved project still opens.
  {
    const dir = copySite((d) => fs.rmSync(path.join(d, 'studies'), { recursive: true })); temps.push(dir); const u = await site(dir);
    const { p, ctx, errors } = await page(u);
    const r = await p.evaluate(() => ({ status: STUDY_DB.status, err: STUDY_DB.error, name: state.dep.name, c: comOf(state.dep), toast: document.getElementById('toast').textContent, foot: document.getElementById('foot-db').textContent,
      kept: localStorage.getItem('mre-deposit-v1'), checks: runChecks(), inert: document.getElementById('main').inert, bar: document.getElementById('valuebar').textContent.length }));
    ok('Without the database a first visit opens a new lithium deposit and says why', r.status === 'failed' && r.name === 'New lithium deposit' && r.c === 'spodumene' && /Studies database not read/.test(r.toast)
      && r.foot === 'studies database not read' && !r.inert && r.bar > 0, `${r.err}`);
    ok('…keeps nothing, so the next visit opens the default study, and the checks say they need the database', r.kept == null && r.checks.length === 1 && !r.checks[0].ok && /cannot run/.test(r.checks[0].detail), r.checks[0].detail);
    await p.click('#studies-btn');
    const pn = await p.evaluate(() => ({ stat: document.querySelector('#sheet-body .c-db-stat').textContent, rows: document.querySelectorAll('#sheet-body .c-study').length, open: !!document.querySelector('#sheet-body [data-study-open]') }));
    ok('The panel says the database was not read, and still offers new projects and your own files', /not read/.test(pn.stat) && pn.rows === 0 && pn.open, pn.stat.replace(/\s+/g, ' ').slice(0, 120));
    // a study file still opens and values without the database
    await p.setInputFiles('#study-file', [{ name: 'm.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...manna, id: 'my-manna' })) }]); await p.waitForTimeout(300);
    const f1 = await p.evaluate(() => ({ id: state.dep.loaded && state.dep.loaded.id, pending: ANALYSIS.custom.pending, risk: ANALYSIS.custom.risk && ANALYSIS.custom.risk.npvAttr }));
    ok('Without the database, a study file of your own still opens and values as the database copy does', f1.id === 'my-manna' && !f1.pending && Number.isFinite(f1.risk) && Math.abs(f1.risk - mannaRisk) < 1,
      `${(f1.risk / 1e6).toFixed(1)}M vs ${(mannaRisk / 1e6).toFixed(1)}M`);
    ok('No page errors without the database', !errors.length, errors.join(' | '));
    await ctx.close();
    // a returning visitor's project, with the database missing
    const saved = await (async () => { const a = await page(url); const d = await a.p.evaluate(() => { loadPreset('ex-kathleen'); hideToast(); return localStorage.getItem('mre-deposit-v1'); }); await a.ctx.close(); return d; })();
    const b = await page(u, { saved });
    const rb = await b.p.evaluate(() => ({ id: state.dep.loaded && state.dep.loaded.id, name: state.dep.name, toast: document.getElementById('toast').textContent, risk: ANALYSIS.custom.risk && ANALYSIS.custom.risk.npvAttr }));
    ok('Your saved project opens as you left it when the database is missing', rb.id === 'ex-kathleen' && Number.isFinite(rb.risk) && /Your project is as you left it/.test(rb.toast), `${rb.name}, ${(rb.risk / 1e6).toFixed(1)}M`);
    await b.ctx.close();
  }

  // 5. While the database is read, the page can not be pressed and says what it is doing.
  {
    const { p, ctx } = await page(url, { noWait: true, route: ['**/studies/index.json', async (route) => { await new Promise((r) => setTimeout(r, 1500)); await route.continue(); }] });
    await p.waitForTimeout(400);
    const during = await p.evaluate(() => ({ inert: document.getElementById('main').inert && document.getElementById('topbar').inert, text: document.getElementById('inputs').textContent, status: STUDY_DB.status }));
    await p.evaluate(() => BOOT);
    const after = await p.evaluate(() => ({ inert: document.getElementById('main').inert || document.getElementById('topbar').inert, status: STUDY_DB.status }));
    ok('While the studies are read the page says so and takes no presses; then it opens', during.inert && /Reading the reference data and the studies/.test(during.text) && during.status === 'loading' && !after.inert && after.status === 'ok');
    await ctx.close();
  }

  // 6. Opened as a file, the page says why it cannot read the files beside it: the reference data, read first, and so the studies.
  {
    const ctx = await browser.newContext(); const p = await ctx.newPage(); await p.goto(`file://${path.join(ROOT, 'index.html')}`); await p.evaluate(() => BOOT);
    const r = await p.evaluate(() => ({ status: REF.status, err: REF.error, title: (document.getElementById('rf-title') || {}).textContent, text: document.getElementById('main').textContent }));
    ok('Opened as a file, the page says a browser will not let it read the files beside it', r.status === 'failed' && /opened as a file/.test(r.err) && /cannot value anything/.test(r.title || '') && /web server/.test(r.text), r.err);
    await ctx.close();
  }

  // 7. The index is current: every study file matches its hash.
  { const { execFileSync } = require('child_process'); let out = ''; let code = 0;
    try { out = execFileSync(process.execPath, [path.join(__dirname, 'build-studies.js'), '--check'], { encoding: 'utf8' }); } catch (e) { code = e.status; out = String(e.stderr || e.stdout); }
    ok('studies/index.json is up to date with the study files', code === 0, out.trim()); }

  await browser.close(); for (const s of servers) await s.close();
  for (const d of temps) fs.rmSync(d, { recursive: true, force: true });
  console.log(fails ? `\n${fails} failed` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
