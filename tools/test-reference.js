// The reference data, kept apart from the engine: the page reads every figure it values with from reference/, and what it does
// when a file is damaged or missing. Usage: node tools/test-reference.js
// Requires Playwright with Chromium (require('playwright')); exits non-zero if a test fails. Temporary copies of the page go in
// the system's temporary folder and are removed at the end.
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'); const os = require('os'); const path = require('path'); const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { serve } = require('./serve');
const ROOT = path.resolve(__dirname, '..');
let fails = 0;
const ok = (name, cond, detail = '') => { if (!cond) fails++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? `  ->  ${detail}` : ''}`); };

// A copy of the page, its reference data and its studies to damage.
function copySite(edit) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mvt-ref-'));
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(dir, 'index.html'));
  for (const sub of ['reference', 'studies']) {
    fs.mkdirSync(path.join(dir, sub));
    for (const f of fs.readdirSync(path.join(ROOT, sub))) fs.copyFileSync(path.join(ROOT, sub, f), path.join(dir, sub, f));
  }
  if (edit) edit(dir);
  return dir;
}
// Change a reference file and rebuild the copy's index, so the file passes its hash and meets the field checks alone.
function editRef(dir, id, fn) {
  const p = path.join(dir, 'reference', `${id}.json`); const o = JSON.parse(fs.readFileSync(p, 'utf8')); fn(o); fs.writeFileSync(p, JSON.stringify(o, null, 1));
  const ip = path.join(dir, 'reference', 'index.json'); const ix = JSON.parse(fs.readFileSync(ip, 'utf8'));
  for (const e of ix.files) e.sha256 = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, 'reference', e.file))).digest('hex');
  fs.writeFileSync(ip, JSON.stringify(ix, null, 2));
}

(async () => {
  const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'reference', 'index.json'), 'utf8'));
  const browser = await chromium.launch(); const temps = []; const servers = [];
  const site = async (dir) => { const s = await serve(dir); servers.push(s); return s.url; };
  const page = async (url, opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage(); const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    if (opts.saved) await ctx.addInitScript((d) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mre-deposit-v1', d); sessionStorage.setItem('seeded', '1'); } }, opts.saved);
    await p.goto(`${url}index.html`); await p.evaluate(() => BOOT);
    return { p, ctx, errors };
  };
  const blocked = (p) => p.evaluate(() => ({ status: REF.status, title: (document.getElementById('rf-title') || {}).textContent || '', text: document.getElementById('main').textContent.replace(/\s+/g, ' '),
    hidden: ['#valuebar', '.c-tabs', '#studies-btn', '.c-foot'].every((q) => { const el = document.querySelector(q); return !el || el.hidden; }),
    focus: document.activeElement && document.activeElement.id, retry: !!document.getElementById('ref-retry'), studies: STUDY_DB.status, valued: ASSETS.length }));

  // 1. As published: every file read and checked; the footer and the Data sheet say so, for every metal.
  {
    const url = await site(ROOT); const { p, ctx, errors } = await page(url);
    const r = await p.evaluate(() => ({ status: REF.status, files: REF.files.map((f) => [f.id, f.ok]), v: REF.version, foot: document.getElementById('foot-ref').textContent }));
    ok('The reference data is read: every file in the index matched its hash and passed its checks', r.status === 'ok' && r.files.length === index.files.length && r.files.every((f) => f[1]) && r.v === index.version,
      r.files.map((f) => f[0]).join(', '));
    await p.click('#foot-ref'); await p.waitForTimeout(150);
    const sh = await p.evaluate(() => ({ title: document.getElementById('sheet-title') ? document.getElementById('sheet-title').textContent : '', n: [...document.querySelectorAll('#sheet-body .c-ref-files li')].filter((li) => /read and checked/.test(li.textContent)).length }));
    ok('The footer names the reference data and opens the Data sheet, which lists each file as read and checked', r.foot === `reference data v${index.version}` && sh.n === index.files.length, `${r.foot}; ${sh.n} files listed`);
    const metals = await p.evaluate(() => ['ex-cariboo', 'ex-copperwood'].map((id) => { loadPreset(id); hideToast(); try { return /Reference files/.test(dataHTML()); } catch (e) { return e.message; } }));
    ok('The Data sheet opens for a gold and a copper project too', metals.every((x) => x === true), metals.join(', '));
    ok('No page errors with the reference data', !errors.length, errors.join(' | '));
    await ctx.close();
  }

  // 2. A required file changed after its index was built: the page values nothing, says why, and leaves your saved project alone.
  {
    const dir = copySite((d) => { const f = path.join(d, 'reference', 'decks.json'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('"flat": ', '"flat":  ')); }); temps.push(dir);
    const saved = JSON.stringify({ name: 'Kept project', commodity: 'spodumene' });
    const { p, ctx, errors } = await page(await site(dir), { saved });
    const r = await blocked(p); const kept = await p.evaluate(() => localStorage.getItem('mre-deposit-v1'));
    ok('A required file changed after its index was built stops the page, which names the file and why', r.status === 'failed' && /cannot value anything/.test(r.title) && /decks\.json/.test(r.text) && /do not match the hash/.test(r.text), r.text.slice(0, 160));
    ok('…with nothing to press but Try again, the heading in focus, no value, no studies read, and your saved project untouched', r.hidden && r.focus === 'rf-title' && r.retry && r.valued === 0 && r.studies === 'loading' && kept === saved);
    const before = await p.evaluate(() => document.documentElement.getAttribute('data-mre-theme')); await p.click('#theme-btn').catch(() => {});
    const after = await p.evaluate(() => document.documentElement.getAttribute('data-mre-theme'));
    ok('…and the theme button still works', before !== after, `${before} to ${after}`);
    ok('No page errors with a damaged file', !errors.length, errors.join(' | '));
    await ctx.close();
  }

  // 3. A required file with a figure out of bounds, its hash up to date: turned away with the reason.
  {
    const dir = copySite((d) => editRef(d, 'country-risk', (o) => { o.rows[0][2] = 0.6; })); temps.push(dir);
    const { p, ctx } = await page(await site(dir)); const r = await blocked(p);
    ok('A required file with a figure out of bounds is turned away with its reason, though its hash matches', r.status === 'failed' && /country-risk\.json/.test(r.text) && /"rows\[0\]\[2\]" is not a number from 0 to 0\.5/.test(r.text), r.text.slice(0, 200));
    await ctx.close();
  }

  // 4. No reference folder at all.
  {
    const dir = copySite((d) => fs.rmSync(path.join(d, 'reference'), { recursive: true })); temps.push(dir);
    const { p, ctx } = await page(await site(dir)); const r = await blocked(p);
    ok('Without the reference folder the page values nothing and says the index was not found', r.status === 'failed' && /cannot value anything/.test(r.title) && /reference\/index\.json answered 404/.test(r.text) && r.hidden, r.text.slice(0, 200));
    await ctx.close();
  }

  // 5. An optional file turned away: the page values as before without it, and says what is missing.
  {
    const dir = copySite((d) => editRef(d, 'comps', (o) => { delete o.comps.find((x) => x.kind === 'trading').pnav; })); temps.push(dir);
    const { p, ctx, errors } = await page(await site(dir));
    const r = await p.evaluate(() => ({ status: REF.status, comps: COMPS.length, risk: ANALYSIS.custom && ANALYSIS.custom.risk && ANALYSIS.custom.risk.npvAttr, toast: document.getElementById('toast').textContent,
      foot: document.getElementById('foot-ref').textContent, checks: runChecks() }));
    ok('Without the comparables the page still values, and says the Comps tab has only the ones you add', r.status === 'ok' && r.comps === 0 && Number.isFinite(r.risk) && /comps\.json turned away/.test(r.toast)
      && /only the comparables you add/.test(r.toast) && r.foot === `reference data v${index.version}, 1 file turned away`, r.toast.slice(0, 160));
    ok('…and the checks stop with one failing check naming the reference data', r.checks.length === 1 && !r.checks[0].ok && r.checks[0].group === 'Reference data', r.checks[0] && r.checks[0].detail);
    ok('No page errors without the comparables', !errors.length, errors.join(' | '));
    await ctx.close();
  }

  // 6. The index is current: every reference file matches its hash and is laid out.
  { let out = ''; let code = 0;
    try { out = execFileSync(process.execPath, [path.join(__dirname, 'build-reference.js'), '--check'], { encoding: 'utf8' }); } catch (e) { code = e.status; out = String(e.stderr || e.stdout); }
    ok('reference/index.json is up to date with the reference files', code === 0, out.trim()); }

  await browser.close(); for (const s of servers) await s.close(); for (const d of temps) fs.rmSync(d, { recursive: true, force: true });
  console.log(fails ? `\n${fails} failed` : '\nall passed'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
