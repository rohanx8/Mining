// Comparables people add: local mode (a copy of the file: this browser) and team mode (the published page's shared
// database, played by an in-memory stand-in with the same calls). Usage: node tools/test-comps.js
// Requires Playwright with Chromium available (require('playwright')); exits non-zero if a test fails.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { serve } = require('./serve');   // the page reads its workbook and studies from the folders beside it, so it is served over http
let URL = '';
let fails = 0;
const ok = (name, cond, detail = '') => { if (!cond) fails++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ->  ' + detail : ''}`); };

// A stand-in for claude.use('db') and claude.use('user'), installed before the page's script runs.
function installMock(opts) {
  const store = new Map(); const listeners = []; let seq = 0;
  const colOf = (p) => p.split('/').slice(0, -1).join('/');
  const meta = { fromCache: false, hasPendingWrites: false };
  const snapFor = (col) => { const docs = [...store.entries()].filter(([p]) => colOf(p) === col).map(([p, d]) => Object.freeze({ id: p.split('/').pop(), exists: true, data: () => d, metadata: meta })); return { docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: meta }; };
  const notify = (col) => { for (const l of listeners) if (l.col === col) setTimeout(() => l.next(snapFor(col)), 0); };
  const m = { store, writes: [], fail: null, canWrite: opts.canWrite, notify };
  window.__mock = m;
  const docRef = (path) => ({ id: path.split('/').pop(), path,
    set: async (data) => { m.writes.push({ op: 'set', path, data }); if (m.fail) throw { code: m.fail, message: 'mock refusal' }; store.set(path, JSON.parse(JSON.stringify(data))); notify(colOf(path)); },
    update: async (data) => { m.writes.push({ op: 'update', path, data }); store.set(path, { ...(store.get(path) || {}), ...data }); notify(colOf(path)); },
    delete: async () => { m.writes.push({ op: 'delete', path }); if (m.fail) throw { code: m.fail, message: 'mock refusal' }; store.delete(path); notify(colOf(path)); },
    get: async () => ({ id: path.split('/').pop(), exists: store.has(path), data: () => store.get(path), metadata: meta }),
    onSnapshot: () => () => {}, collection: (name) => colRef(`${path}/${name}`) });
  const colRef = (path) => ({ path, doc: (id) => docRef(`${path}/${id || `m${++seq}${Math.random().toString(36).slice(2, 6)}`}`),
    onSnapshot: (next) => { listeners.push({ col: path, next }); setTimeout(() => next(snapFor(path)), 20); return () => {}; },
    get: async () => snapFor(path), where: () => colRef(path), orderBy: () => colRef(path), limit: () => colRef(path) });
  const db = Object.freeze({ doc: docRef, collection: colRef });
  const names = { u_me: 'Me Tester', u_other: 'Pat Colleague' };
  const user = Object.freeze({ id: async () => 'u_me', can: async () => m.canWrite, isOwner: async () => true, canEdit: async () => true,
    profiles: async (ids) => Object.fromEntries([].concat(ids).map((i) => [i, { id: i, name: names[i] || '', avatarUrl: '', color: '#888', email: null, isMe: i === 'u_me', guest: false, roles: null }])),
    me: async () => ({ id: 'u_me', name: 'Me Tester', avatarUrl: '', color: '#888', email: null, isOwner: true, canEdit: true }) });
  window.claude = { use: async (name) => (name === 'db' ? db : name === 'user' ? user : null) };
}

async function fillForm(page, f) {
  if (f.kind) await page.click(`label[for="cf-kind-${f.kind}"]`);
  for (const [k, v] of Object.entries(f)) {
    if (k === 'kind' || k === 'private') continue;
    const sel = `#cf-form [data-cf="${k}"]`; const tag = await page.$eval(sel, (e) => e.tagName);
    if (tag === 'SELECT') await page.selectOption(sel, v); else await page.fill(sel, String(v));
  }
  if (f.private) await page.check('#cf-private');
}
// Every cell's text, the folded row of details under each comparable included.
const rowText = (page, kind) => page.evaluate((k) => [...document.querySelectorAll(`#cmp-${k} tbody th, #cmp-${k} tbody td`)].map((c) => c.textContent).join(' ').replace(/\s+/g, ' '), kind);
const tradingLo = (page) => page.evaluate(() => dealValues(assetById('custom'), ANALYSIS.custom).methods.find((x) => x.k === 'trading').lo);

(async () => {
  const srv = await serve(path.resolve(__dirname, '..')); URL = `${srv.url}index.html`;
  const browser = await chromium.launch(); const errors = [];
  const fresh = async (mock) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true }); const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    if (mock) await page.addInitScript(installMock, mock);
    await page.goto(URL); await page.evaluate(() => BOOT); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.evaluate(() => BOOT); await page.waitForTimeout(150);
    await page.evaluate(() => loadPreset('ex-manna')); await page.click('#tab-comps'); await page.waitForTimeout(150);
    return { ctx, page };
  };

  // ============ Local mode: a copy of the file ============
  {
    const { ctx, page } = await fresh(null);
    ok('Local: the tab says comparables stay in this browser', /saved in this browser only/.test(await page.textContent('.c-cmp-store')));
    const lo0 = await tradingLo(page);
    await page.click('[data-cmp-add]'); await page.waitForTimeout(80);
    await page.click('[data-cmp-save]'); await page.waitForTimeout(60);
    ok('Local: saving an empty form lists what is still needed and keeps the form open', /Still needed: .*a name/.test(await page.textContent('#cf-prev')) && await page.evaluate(() => document.getElementById('sheet').open));
    await fillForm(page, { kind: 'trading', name: 'Test Spodumene Ltd', ticker: 'ASX: TSP', country: 'Australia', stage: 'fs', ccy: 'AUD', price: '0.40', sharesM: '800', cashM: '30', debtM: '0', npvM: '900', ownershipPct: '100', sourceUrl: 'https://example.com/tsp' });
    const prev = await page.textContent('#cf-prev');
    ok('Local: the form previews EV, NAV and P/NAV as you type', /EV US\$.*NAV US\$.*P\/NAV 0\.\d\d×/.test(prev), prev);
    await page.click('[data-cmp-save]'); await page.waitForTimeout(150);
    const t1 = await rowText(page, 'trading');
    ok('Local: the new peer appears, marked as added in this browser', /Test Spodumene Ltd/.test(t1) && /Added in this browser/.test(t1), t1.match(/Test Spodumene Ltd.{0,80}/)?.[0] || '');
    const lo1 = await tradingLo(page);
    ok('Local: the new peer is used in the trading range', lo1 !== lo0, `${Math.round(lo0)} → ${Math.round(lo1)}`);
    await page.reload(); await page.evaluate(() => BOOT); await page.waitForTimeout(200);
    ok('Local: it is still there after a reload', /Test Spodumene Ltd/.test(await rowText(page, 'trading')));
    const id = await page.evaluate(() => compStore.local[0].id);
    await page.click(`[data-cmp-edit="${id}"]`); await page.waitForTimeout(80);
    await page.fill('#cf-form [data-cf="price"]', '0.80'); await page.click('[data-cmp-save]'); await page.waitForTimeout(150);
    const pn = await page.evaluate(() => compStore.local[0].pnav);
    ok('Local: editing the share price changes its multiple', Math.abs(pn - (0.8 * 800 - 30) / 900) < 1e-9, `A$0.40 → A$0.80 a share: P/NAV ${pn.toFixed(3)}×`);
    await page.click(`[data-cmp-del="${id}"]`); await page.waitForTimeout(150);
    const gone = !/Test Spodumene Ltd/.test(await rowText(page, 'trading'));
    await page.click('#toast [data-cmp-undo]'); await page.waitForTimeout(150);
    ok('Local: delete removes it, and Undo brings it back', gone && /Test Spodumene Ltd/.test(await rowText(page, 'trading')));
    // A row's details open under it and close again
    await page.click('[data-cmp-det="li-wc8"]'); await page.waitForTimeout(60);
    const det1 = await page.evaluate(() => ({ shown: !document.getElementById('det-li-wc8').hidden, exp: document.querySelector('[data-cmp-det="li-wc8"]').getAttribute('aria-expanded'), text: document.getElementById('det-li-wc8').innerText.replace(/\s+/g, ' ').slice(0, 90) }));
    await page.click('[data-cmp-det="li-wc8"]'); await page.waitForTimeout(60);
    const det2 = await page.evaluate(() => document.getElementById('det-li-wc8').hidden);
    ok('Local: a row’s sources and notes open under it and close again', det1.shown && det1.exp === 'true' && /Project: Tabba Tabba/.test(det1.text) && det2, det1.text);
    // Update a built-in, then revert it
    await page.click('[data-cmp-upd="li-wc8"]'); await page.waitForTimeout(80);
    const pre = await page.inputValue('#cf-form [data-cf="evUsdM"]');
    await page.fill('#cf-form [data-cf="evUsdM"]', '300'); await page.click('[data-cmp-save]'); await page.waitForTimeout(150);
    const t2 = await rowText(page, 'trading');
    ok('Local: updating a built-in peer starts from its figures and replaces it', Number(pre) > 100 && (t2.match(/Wildcat Resources/g) || []).length === 1 && /Updated in this browser/.test(t2), `EV was ${pre}`);
    const upd = await page.evaluate(() => compStore.local.find((r) => r.user.replaces === 'li-wc8').id);
    await page.click(`[data-cmp-del="${upd}"]`); await page.waitForTimeout(150);
    ok('Local: Revert brings the built-in figures back', await page.evaluate(() => compsAll().some((r) => r.id === 'li-wc8')) && /Back to the built-in/.test(await page.textContent('#toast')));
    // Import: two good rows, one bad, one example row
    await page.click('[data-cmp-import]'); await page.waitForTimeout(80);
    const csv = ['kind,commodity,name,ticker,country,stage,currency,share_price,shares_m,cash_m,debt_m,study_npv_m,source_url,deal_value_m,acquirer,resource',
      'trading,lithium,Import One Ltd,ASX: IO1,Australia,pfs,AUD,0.10,1000,10,0,700,https://example.com/1,,,',
      'deal,lithium,Import Deal Co,,Brazil,scoping,USD,,,,,,https://example.com/2,90,Some Buyer,0.75',
      'trading,lithium,Bad Row Ltd,,Narnia,fs,AUD,0.1,100,,,50,https://example.com/3,,,',
      'trading,lithium,Example Lithium Ltd,,Australia,fs,AUD,0.25,500,20,0,800,https://example.com/x,,,'].join('\n');
    await page.fill('#ci-text', csv); await page.click('[data-cmp-check]'); await page.waitForTimeout(80);
    const out = await page.textContent('#ci-out');
    ok('Local: the import check passes two rows, names the bad one and skips the example', /Add 2 comparables/.test(out) && /Needs a country from the list/.test(out) && !/Example Lithium/.test(out), out.replace(/\s+/g, ' ').slice(0, 160));
    await page.click('[data-cmp-import-add]'); await page.waitForTimeout(250);
    ok('Local: imported rows appear in their sections', /Import One Ltd/.test(await rowText(page, 'trading')) && /Import Deal Co/.test(await rowText(page, 'deal')));
    // Export and template
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-cmp-export]')]);
    const text = fs.readFileSync(await dl.path(), 'utf8');
    ok('Local: export saves every lithium comparable, with origin and use', dl.suggestedFilename() === 'comparables-lithium.csv' && /^﻿?kind,commodity,name/.test(text) && /Import One Ltd/.test(text) && /built in/.test(text) && /this browser/.test(text), `${text.split('\n').length - 2} rows`);
    const [tl] = await Promise.all([page.waitForEvent('download'), page.click('[data-cmp-template]')]);
    const tt = fs.readFileSync(await tl.path(), 'utf8');
    ok('Local: the template has the columns and example rows', tl.suggestedFilename() === 'comparables-template.csv' && /source_url/.test(tt) && /Example Lithium Ltd/.test(tt));
    await page.click('[data-cmp-import]'); await page.waitForTimeout(80);
    await page.fill('#ci-text', text); await page.click('[data-cmp-check]'); await page.waitForTimeout(80);
    const back = await page.textContent('#ci-out');
    ok('Local: a file you exported comes back in as updates, not duplicates', /updates the row already added/.test(back) && /updates the built-in row/.test(back), back.replace(/\s+/g, ' ').slice(0, 140));
    await page.click('#sheet-close');
    ok('Local: a name with markup shows as text', await page.evaluate(async () => { await saveComp(cleanComp({ kind: 'trading', commodity: 'spodumene', name: '<img src=x onerror=alert(1)>', country: 'Australia', evUsdM: 10, navUsdM: 100, note: 'x' }), { scope: 'local' }); await new Promise((r) => setTimeout(r, 120)); return !document.querySelector('#cmp-trading img') && document.querySelector('#cmp-trading').textContent.includes('<img'); }));
    await ctx.close();
  }

  // ============ Team mode: the published page's shared database ============
  {
    const { ctx, page } = await fresh({ canWrite: true });
    await page.waitForTimeout(150);
    ok('Team: the tab says what you add is shared with the team', /shared with everyone who can open this page/.test(await page.textContent('.c-cmp-store')), (await page.textContent('.c-cmp-store')).trim());
    await page.click('[data-cmp-add]'); await page.waitForTimeout(80);
    await fillForm(page, { kind: 'takeover', name: 'Team Target Ltd', acquirer: 'Big Buyer', country: 'Canada', stage: 'fs', ccy: 'USD', valueM: '250', npvM: '600', sourceUrl: 'https://example.com/t' });
    await page.click('[data-cmp-save]'); await page.waitForTimeout(200);
    const w = await page.evaluate(() => window.__mock.writes.slice(-1)[0]);
    ok('Team: a new row is written to the shared comps collection with your id', w && w.op === 'set' && /^comps\/[^/]+$/.test(w.path) && w.data.by === 'u_me' && w.data.name === 'Team Target Ltd' && !('ev' in w.data), w ? w.path : 'no write');
    const tk = await rowText(page, 'takeover');
    ok('Team: it shows with your name', /Team Target Ltd/.test(tk) && /Added by Me Tester/.test(tk));
    await page.evaluate(() => { window.__mock.store.set('comps/colleague1', { v: 1, kind: 'trading', commodity: 'spodumene', name: 'Colleague Peer Ltd', country: 'Canada', stage: 'pfs', ccy: 'USD', evUsdM: 40, navUsdM: 800, sourceUrl: 'https://example.com/c', by: 'u_other', at: '2026-11-30T10:00:00Z' }); window.__mock.notify('comps'); });
    await page.waitForTimeout(200);
    ok('Team: a colleague’s row appears live, with their name', /Colleague Peer Ltd/.test(await rowText(page, 'trading')) && /Added by Pat Colleague/.test(await rowText(page, 'trading')));
    await page.evaluate(() => { window.__mock.store.set('comps/junk', { kind: 'trading', name: 'No Country Ltd', evUsdM: 5, navUsdM: 50 }); window.__mock.notify('comps'); });
    await page.waitForTimeout(150);
    ok('Team: a malformed row from the database is left out', !/No Country Ltd/.test(await rowText(page, 'trading')));
    await page.click('[data-cmp-add]'); await page.waitForTimeout(80);
    await fillForm(page, { kind: 'trading', name: 'Licensed Peer Ltd', country: 'Chile', ccy: 'USD', evUsdM: '120', navUsdM: '900', note: 'from our data terminal', private: true });
    await page.click('[data-cmp-save]'); await page.waitForTimeout(200);
    const wp = await page.evaluate(() => window.__mock.writes.slice(-1)[0]);
    ok('Team: a private row goes to your own subtree, and shows as private', wp && wp.path.startsWith('data/users/u_me/mre/comps/') && /private to you/.test(await rowText(page, 'trading')), wp ? wp.path : '');
    const tid = await page.evaluate(() => compStore.team.find((r) => r.name === 'Team Target Ltd').id);
    await page.click(`[data-cmp-del="${tid}"]`); await page.waitForTimeout(200);
    const wd = await page.evaluate(() => window.__mock.writes.slice(-1)[0]);
    ok('Team: delete removes the shared document', wd && wd.op === 'delete' && wd.path === `comps/${tid.slice(2)}` && !/Team Target Ltd/.test(await rowText(page, 'takeover')));
    await page.evaluate(() => { window.__mock.fail = 'invalid_argument'; });
    await page.click('[data-cmp-add]'); await page.waitForTimeout(80);
    await fillForm(page, { kind: 'trading', name: 'Refused Ltd', country: 'Chile', ccy: 'USD', evUsdM: '10', navUsdM: '100', note: 'x' });
    await page.click('[data-cmp-save]'); await page.waitForTimeout(300);
    ok('Team: a refused write turns the controls read-only and says so', /view the team’s comparables but not add or change them/.test(await page.textContent('#toast')) && !(await page.$('[data-cmp-add]')));
    await ctx.close();
  }
  {
    const { ctx, page } = await fresh({ canWrite: false });
    await page.waitForTimeout(150);
    ok('Team, view only: no add or import buttons, and the tab says why', !(await page.$('[data-cmp-add]')) && !(await page.$('[data-cmp-import]')) && /can view them but not add or change them/.test(await page.textContent('.c-cmp-store')));
    await ctx.close();
  }
  ok('No page errors', errors.length === 0, errors.join(' | '));
  console.log(fails ? `\n${fails} FAILED` : '\nall passed');
  await browser.close(); await srv.close(); process.exit(fails ? 1 : 0);
})();
