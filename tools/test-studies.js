// The studies database, kept apart from the engine: how the page reads it, lists its studies on the start screen and opens one; study files of
// your own, typed over in a spreadsheet, saved by Excel or exported from a project; the tool that keeps the list; and what the page does when
// the database is damaged or missing. Usage: node tools/test-studies.js
'use strict';
const fs = require('fs'); const path = require('path'); const { execFile } = require('child_process');
const { ROOT, again, cells, choose, damaged, file, group, line, open, pack, run, save, site, start, studyIndex, studyText, typeInCSV } = require('./testkit');
const index = studyIndex(); const manna = studyText('ex-manna'); const inIndex = (id) => index.studies.find((e) => e.id === id); const csv = (name, text) => file(name, text, 'text/csv');
const MINE = '#st-list [data-run-open]';   // the button in the list that opens study files of your own

// What is open, what the list shows and what the page has said.
const now = (p) => p.evaluate(() => {
  const text = (q) => { const el = document.querySelector(q); return el && el.getClientRects().length ? el.innerText.replace(/\s+/g, ' ').trim() : ''; }; const l = state.dep.loaded || {}; const a = ANALYSIS.custom;
  return { view: document.body.dataset.view, status: STUDY_DB.status, n: EXAMPLES.length, v: STUDY_DB.version, rej: STUDY_DB.rejected.map((r) => `${r.id}: ${r.bad.join('; ')}`), id: l.id || null, sha: l.sha || null, db: l.db, name: projectName(), begun: state.begun,
    rows: [...document.querySelectorAll('#st-list .c-study')].map((b) => b.dataset.loadStudy), on: [...document.querySelectorAll('#st-list [aria-current="true"]')].map((b) => b.dataset.loadStudy).join(), groups: [...document.querySelectorAll('#st-list h3')].map((h) => h.textContent).join('|'), list: text('#st-list'),
    note: text('#st-note'), said: text('#st-said'), go: text('.st-go'), toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent, foot: document.getElementById('foot-db').textContent, sheet: document.getElementById('sheet').open ? document.getElementById('sheet').innerText.replace(/\s+/g, ' ').trim() : '',
    risk: a && a.risk ? a.risk.npvAttr : null, base: a && a.base ? a.base.npvAttr : null, focus: document.activeElement && (document.activeElement.dataset.loadStudy || document.activeElement.id), kept: localStorage.getItem('mre-deposit-v1') != null };
});
// Files are read before the page says anything: done once it has opened one, or has said what came of them.
const settled = (p) => p.waitForFunction(() => document.getElementById('sheet').open || document.body.dataset.view === 'app' || !!document.querySelector('#st-note') || !!(document.querySelector('#st-said') || {}).textContent);
const near = (a, b) => a != null && b != null && Math.abs(a - b) < 1; const inM = (v) => (v == null ? 'no value' : `${v < 0 ? '−' : ''}US$${(Math.abs(v) / 1e6).toFixed(1)}M`);
const toList = async (p) => { if ((await now(p)).view === 'app') await p.click('#start-btn'); if (await p.getAttribute('#st-pick', 'aria-expanded') !== 'true') await p.click('#st-pick'); };
const openMine = async (p, ...files) => { await toList(p); await p.evaluate(() => { startView.note = ''; startView.said = ''; drawStart(); }); await choose(p, MINE, files); await settled(p); return now(p); };
const tool = (...args) => new Promise((res) => execFile(process.execPath, [path.join(__dirname, 'build-studies.js'), ...args], { encoding: 'utf8', timeout: 30000 }, (e, out, err) => res({ code: e ? e.code : 0, out: `${out}${err}`.trim() })));

// The database is read, listed by metal, and opened from by mouse and from the keyboard.
group(async (ok) => {
  const { p, ctx, errors } = await open(await site()); const a = await now(p);
  ok('The database is read: every study in the index, none turned away', a.status === 'ok' && a.n === index.studies.length && !a.rej.length, `${a.n} studies, version ${a.v}`);
  ok('The footer names the database, and no study opens by itself', a.foot === `studies database v${index.version}` && a.view === 'start' && !a.id && !a.begun && !a.kept, a.foot);
  const metals = await p.evaluate(() => Object.keys(CP).filter((c) => EXAMPLES.some((x) => comOf(x.d) === c)).map((c) => METAL_NAME[c]));
  await p.click('#st-pick'); const b = await now(p); ok('The list holds every study, by metal, and says what a study file is', b.rows.slice().sort().join() === index.studies.map((e) => e.id).sort().join() && metals.length === 3 && b.groups === metals.join('|') && !b.on && /A study is a CSV file, laid out like this page’s own export/.test(b.list) && !/Edited/.test(b.list), `${b.rows.length} rows; ${b.groups}`);
  const rows = await p.evaluate(() => [...document.querySelectorAll('#st-list .c-study')].map((x) => x.innerText.replace(/\s+/g, ' ')));
  ok('Each row names its study, its date, its stage, where it is and what it reported', rows.every((t) => / \d{4} · .*(study|assessment).* · .+ post-tax NPV/i.test(t)), rows[0]);
  await p.click('#st-list [data-load-study="ex-ewoyaa"]'); const c = await now(p); ok('Pressing a study opens it and remembers which copy of it', c.view === 'app' && c.id === 'ex-ewoyaa' && c.sha === inIndex('ex-ewoyaa').sha && c.db === index.version && c.kept && /^Ewoyaa DFS \(Ghana\) is open, with its 2023 figures in .+ money/.test(c.toast), line(c.toast, 90));
  // from the keyboard: the header button, the card's button, a row
  await p.focus('#start-btn'); await p.keyboard.press('Enter'); await p.focus('#st-pick'); await p.keyboard.press('Enter'); const d = await now(p); await p.keyboard.press('Tab'); const first = await now(p);
  ok('From the keyboard the list opens under its button with the open study marked, and Tab goes to its first row', d.view === 'start' && d.on === 'ex-ewoyaa' && d.focus === 'st-pick' && first.focus === d.rows[0], `${d.on} marked, then ${first.focus}`);
  await p.focus('#st-list [data-load-study="ex-finniss"]'); await p.keyboard.press('Enter'); const e = await now(p); ok('…and Enter opens the row', e.view === 'app' && e.id === 'ex-finniss' && /Undo$/.test(e.toast) && !errors.length, errors.join(' | ') || line(e.toast, 90)); await ctx.close();
});

// Study files of your own: one that passes alone is opened; faults are turned away by their row; words in them stay words.
group(async (ok) => {
  const { p, ctx, errors } = await start(await site()); const base = await now(p); const run1 = await p.evaluate(() => buildCSV());
  const a = await openMine(p, csv('My manna.csv', typeInCSV(manna, { name: 'My Manna copy' })));
  ok('A study file of your own that passes is opened, marked as yours, and values as its twin in the database does', a.view === 'app' && a.id === 'my-manna' && / is open from your file/.test(a.toast) && near(a.risk, base.risk), `${line(a.toast, 60)} · ${inM(a.risk)} and ${inM(base.risk)}`);
  await toList(p); const b = await now(p); ok('…and stays in the list for this visit', b.rows.includes('my-manna') && b.on === 'my-manna' && /My Manna copy Open now Your file/.test(b.list));
  const evil = typeInCSV(manna, { name: '<img src=x id=evil-mark onerror="window.__evil=1">', 'study.label': '<b id="evil-b">x</b>', 'study.note': '<svg id="evil-svg" onload="window.__evil=2"></svg>' });
  const ran = () => p.evaluate(() => !!window.__evil || !!document.querySelector('#evil-mark, #evil-b, #evil-svg'));
  const c = await openMine(p, csv('bad.csv', typeInCSV(manna, { recovery: 150, strip: 'high', 'study.npv': '', juris: 'Narnia' })), csv('junk.csv', 'a,b\n1,2\n'), file('old.json', { format: 'mine-study', id: 'x' }, 'application/json'), csv('my run.csv', run1), csv('evil.csv', evil));
  const at = (k) => manna.split('\r\n').findIndex((l) => cells(l)[8] === k) + 1;
  ok('Files it cannot use are turned away together, each cell by its row, and the good one among them is offered', c.view === 'start' && /^Here for this visit: /.test(c.note) && /4 not opened:/.test(c.note) && c.note.includes(`row ${at('recovery')}, Recovery: “150” is not a number from 0 to 100`) && c.note.includes(`row ${at('strip')}, Strip ratio: “high”`)
    && c.note.includes(`row ${at('juris')}, Country or state: “Narnia”`) && /it needs a value for NPV/.test(c.note) && c.id === 'my-manna', line(c.note, 330));
  ok('…a CSV of something else, a study in the old JSON form and an exported run are each told what they are', /junk\.csv: it holds no table of inputs/.test(c.note) && /old\.json: it is a study in the JSON form of early January 2027\. Studies are CSV files now/.test(c.note) && /my run\.csv: it is a run, not a study\. Open it by itself\./.test(c.note));
  const row = await p.evaluate(() => document.querySelector('#st-list .c-study[data-load-study="evil"]').textContent.replace(/\s+/g, ' ')); ok('A study’s words are text: markup in its name or its title is shown, never run', !await ran() && row.includes('<img src=x id=evil-mark'), line(row, 110));
  await p.click('#st-list .c-study[data-load-study="evil"]'); await p.evaluate(() => { for (const t of TABS) setTab(t); }); const on = await now(p); ok('…and stay text once that study is open, on every tab', on.id === 'evil' && !await ran());
  // with a project open and no list to write in, as a file opened from another tab would be
  await p.evaluate(() => { hideToast(); }); await p.setInputFiles('#run-file', [csv('bad.csv', typeInCSV(manna, { recovery: 150 }))]); await p.waitForFunction(() => document.getElementById('sheet').open); const e = await now(p);
  ok('With a project open the reasons come in a dialog over it', e.view === 'app' && e.id === 'evil' && /^Study files .*bad\.csv: row \d+, Recovery: /.test(e.sheet) && !errors.length, errors.join(' | ') || line(e.sheet, 160)); await ctx.close();
});

// A copy of a study in the database: the same file opens that study; one changed under the same name gets a name of its own.
group(async (ok) => {
  const { p, ctx, errors } = await open(await site()); const a = await openMine(p, csv('ex-manna.csv', manna)); ok('An unchanged copy of a database study opens that study', a.view === 'app' && a.id === 'ex-manna' && a.sha === inIndex('ex-manna').sha && !/your file/.test(a.toast), line(a.toast, 70));
  const b = await openMine(p, csv('ex-manna.csv', typeInCSV(manna, { recovery: 75 }))); ok('A changed copy with the same name opens beside it, under a name with a number', b.view === 'app' && b.id === 'ex-manna-2' && await p.evaluate(() => state.dep.recovery === 75 && studyById('ex-manna').d.recovery === 72.8), b.id);
  // the same study with its rows in another order, the blank ones and the explanations left out and its headings typed another way
  const lines = manna.split('\r\n'); const head = lines.findIndex((l) => l.startsWith('Section,Input,')); const end = lines.indexOf('', head); const H = cells(lines[head]); const keep = ['Input', 'Key', 'Value', 'Page', 'Since changed to'];
  const short = ['input,key,VALUE,page,since changed to', ...lines.slice(head + 1, end).map(cells).filter((c) => ['Value', 'Page', 'Since changed to'].some((h) => c[H.indexOf(h)] !== '')).reverse().map((c) => keep.map((h) => c[H.indexOf(h)]).map((v) => (/[",]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(',')), ...lines.slice(end)].join('\n');
  const c = await openMine(p, csv('short.csv', short)); ok('A file with only its filled rows, in another order and without the explanations, is the same study', c.view === 'app' && c.id === 'ex-manna' && !errors.length, errors.join(' | ') || c.note || c.said || `${short.split('\n').length} lines against ${lines.length}`); await ctx.close();
});

// What Excel does to a CSV, and a study kept as a workbook.
group(async (ok) => {
  const { p, ctx, errors } = await open(await site()); const altura = studyText('ex-altura'); const cascabel = studyText('ex-cascabel'); const mark = (id) => inIndex(id).sha;
  // saved by Excel as "CSV UTF-8" and as plain "CSV", which drops what Windows-1252 lacks: a month becomes its own date format, and empty cells are padded
  const excel = (t) => t.replace(/^\ufeff/, '').split('\r\n').map((l) => { const c = cells(l); while (c.length < 10) c.push(''); return c.map((v) => (/^[A-Z][a-z]{2} \d{4}$/.test(v) ? `${v.slice(0, 3)}-${v.slice(-2)}` : v)).map((v) => (/[",]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(','); }).join('\r\n');
  const win = (t) => Buffer.from([...t].map((ch) => { const n = ch.codePointAt(0); const i = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'.indexOf(ch); return n < 256 ? n : i < 0 ? 63 : [128, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 142, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 158, 159][i]; }));
  const a = await openMine(p, csv('altura.csv', `\ufeff${excel(altura)}`)); ok('Saved by Excel as CSV UTF-8, with its month turned into Excel’s own form, it is the same study', /,Jul-18,/.test(excel(altura)) && a.id === 'ex-altura' && a.sha === mark('ex-altura'), a.note || a.said || 'Jul-18 read as July 2018');
  const b = await openMine(p, csv('cascabel.csv', win(excel(cascabel)))); ok('Saved as Excel’s plain CSV, without the characters Windows-1252 lacks, it is the same study, its gold credit included', b.id === 'ex-cascabel' && b.sha === mark('ex-cascabel'), b.note || b.said);
  for (const [i, day] of ['07/01/2018', '1/7/2018'].entries()) { const e = await openMine(p, csv(`altura ${i}.csv`, altura.replace(/Jul 2018/g, day))); ok(`A month saved as its first day, ${day}, is still that month`, altura.includes('Jul 2018') && e.id === 'ex-altura' && e.sha === mark('ex-altura'), e.note || e.said || e.id); }
  const semi = (t) => t.split('\r\n').map((l) => cells(l).map((v) => (/[";]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(';')).join('\r\n'); const c = await openMine(p, csv('semi.csv', semi(manna)));
  ok('With semicolons between its columns, as Excel writes where a comma is the decimal point, it is turned away with what to do', c.view === 'start' && /semi\.csv was not opened: its columns are not separated by commas, so its decimals may not be points either\. Save it as an Excel workbook/.test(c.said), line(c.said || c.note));
  // a workbook of the same cells, its numbers as numbers and its month as a date
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); const serial = Math.round((Date.UTC(2018, 6, 1) - Date.UTC(1899, 11, 30)) / 864e5); const col = (i) => String.fromCharCode(65 + i);
  const sheet = altura.replace(/^\ufeff/, '').split('\r\n').map((l, r) => `<row r="${r + 1}">${cells(l).map((v, i) => (v === '' ? '' : v === 'Jul 2018' ? `<c r="${col(i)}${r + 1}" s="1"><v>${serial}</v></c>` : /^-?\d+(\.\d+)?$/.test(v) ? `<c r="${col(i)}${r + 1}"><v>${v}</v></c>` : `<c r="${col(i)}${r + 1}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`)).join('')}</row>`).join('');
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'; const M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'; const O = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'; const P = 'http://schemas.openxmlformats.org/package/2006';
  const book = pack([['[Content_Types].xml', `${X}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/></Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${O}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook xmlns="${M}" xmlns:r="${O}"><sheets><sheet name="altura" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${O}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${O}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${X}<styleSheet xmlns="${M}"><cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="17" applyNumberFormat="1"/></cellXfs></styleSheet>`],
    ['xl/worksheets/sheet1.xml', `${X}<worksheet xmlns="${M}"><sheetData>${sheet}</sheetData></worksheet>`]]);
  const d = await openMine(p, file('altura.xlsx', book)); ok('Kept as an Excel workbook, its month a date, it is the same study', d.id === 'ex-altura' && d.sha === mark('ex-altura') && !errors.length, errors.join(' | ') || d.note || d.said || `${book.length.toLocaleString('en-US')} bytes`); await ctx.close();
});

// The other CSVs that go with the page: the research notes, each of which leads to its study where there is one, and the list of studies.
group(async (ok) => {
  const dir = path.join(ROOT, 'data', 'research-notes'); const notes = fs.readdirSync(dir).filter((f) => f.endsWith('.csv')); const { p, ctx, errors } = await open(await site()); const odd = []; const led = new Set(); let none = 0;
  const say = async (f) => { await p.evaluate(() => { startView.said = ''; drawStart(); }); await p.setInputFiles('#run-file', f); await settled(p); return p.evaluate(() => { const s = document.getElementById('st-said'); const b = s && s.querySelector('[data-load-study]'); return { view: document.body.dataset.view, t: s ? s.textContent : '', to: b && b.dataset.loadStudy }; }); };
  for (const f of notes) { const r = await say(path.join(dir, f)); if (r.view !== 'start' || !r.t.startsWith(`${f} was not opened: it holds notes on a published report, for people to read`)) odd.push(f); else if (r.to) led.add(r.to); else if (/No study file has been made from them yet/.test(r.t)) none++; else odd.push(f); }
  ok('Every file of research notes is told apart and says what it is; those behind a study lead to it, and every study has its notes', notes.length > 20 && !odd.length && led.size === index.studies.length && index.studies.every((e) => led.has(e.id)), odd.join(', ') || `${notes.length} files: ${led.size} lead to their studies, ${none} have no study file yet`);
  const ix = await say(path.join(ROOT, 'studies', 'index.csv')); ok('The list of studies itself says that it is the page’s own', /it is the page’s own list of its studies/.test(ix.t), ix.t);
  await say(path.join(dir, 'C08.csv')); await p.click('#st-said [data-load-study]'); const a = await now(p); ok('…and the button beside the notes opens their study', a.view === 'app' && a.id === 'ex-motheo' && !errors.length, errors.join(' | ') || line(a.toast, 90)); await ctx.close();
});

// A slow or broken connection: what fails once is asked for again; what keeps failing is named, and comes with Try again.
group(async (ok) => {
  const url = await site(); const all = index.studies.length; const busy = (r) => r.fulfill({ status: 503, body: 'busy' }); const text = (p, q) => p.evaluate((q) => { const e = document.querySelector(q); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, q);
  let n = 0; const A = await open(url, { route: [/\/studies\/ex-manna\.csv$/, (r) => (n++ ? r.continue() : busy(r))] }); const a = await now(A.p); ok('A study whose first request fails is asked for again and arrives', a.n === all && !a.rej.length && n === 2 && !/did not arrive/.test(await text(A.p, '#start')), `asked ${n} times`); await A.ctx.close();
  let down = true; const gate = (r) => (down ? busy(r) : r.continue()); const B = await open(url, { route: [/\/studies\/ex-manna\.csv$/, gate] }); const b = await now(B.p); const said = await text(B.p, '#start .c-db-bad');
  ok('One that keeps failing is named beside the others, which open without it', b.n === all - 1 && /^1 study did not arrive \(manna\): the connection was slow or dropped\. Try again$/.test(said), said);
  down = false; await B.p.click('#start [data-studies-again]'); await B.p.waitForFunction((k) => EXAMPLES.length === k, all); const c = await now(B.p); ok('Try again brings it', !c.rej.length && c.rows.length === 0 && c.focus === 'st-pick' && !/did not arrive/.test(await text(B.p, '#start')) && !B.errors.length, B.errors.join(' | ')); await B.p.evaluate(() => { loadPreset('ex-manna'); hideToast(); });
  // the same with your project open: it keeps its figures, and finds its pages again
  const nav = await B.p.evaluate(() => equityNow()); down = true; await again(B.p); const d = await now(B.p); const bar = await text(B.p, '#ka-tools'); const was = await B.p.evaluate(() => equityNow());
  down = false; await B.p.click('#inputs [data-studies-again]'); await B.p.waitForFunction((k) => EXAMPLES.length === k, all); await B.p.waitForFunction(() => !document.querySelector('#inputs [data-studies-again]')); const e = await B.p.evaluate(() => ({ nav: equityNow(), src: /Study p\d/.test(document.getElementById('keys').textContent), ch: studyChanges(state.dep).length }));
  ok('With a project open, its study’s file not arriving changes no figure, and Try again brings its pages back', d.view === 'app' && /Its study file did not arrive, so its pages do not show\. Try again/.test(bar) && near(was, nav) && near(e.nav, nav) && e.src && e.ch === 0 && !B.errors.length, B.errors.join(' | ') || line(bar.slice(bar.indexOf('From')), 130)); await B.ctx.close();
  down = true; const C = await open(url, { route: [/\/studies\/index\.csv$/, gate] }); const f = await now(C.p); down = false; await C.p.click('#start [data-studies-again]'); await C.p.waitForFunction((k) => EXAMPLES.length === k, all); const h = await now(C.p);
  ok('When the list itself does not arrive, Try again reads it and every study', f.n === 0 && f.status === 'failed' && h.status === 'ok' && h.n === all && !C.errors.length, C.errors.join(' | ') || `none, then ${h.n}`); await C.ctx.close();
});

// The Export menu's study file: the study as published, whatever you changed; or your own project, with what the study found left to fill in.
group(async (ok) => {
  const url = await site(); const { p, ctx, errors } = await start(url, { study: 'ex-bellevue' }); await p.evaluate(() => { state.dep.recovery = 80; rebuildCustom(); recompute(); });
  const take = async () => { await p.click('#export'); return save(p, '#pop [data-export="study"]'); }; const a = await take();
  ok('Study file, for a project loaded from a study, saves that study as published, without your changes', a.name === 'ex-bellevue.csv' && a.buffer.toString('utf8') === studyText('ex-bellevue'), `${a.name}, ${a.buffer.length.toLocaleString('en-US')} bytes, the same as the database’s`);
  // your own project, its capital year by year and its costs in A$
  await p.click('#start-btn'); await p.click('.st-card [data-load-study="blank-gold"]');
  await p.evaluate(() => { Object.assign(state.dep, { name: 'My gold mine', juris: 'AU-WA', ind: { mt: 20, g: 2.1 }, strip: 6, planMt: 18, planGrade: 2, rate: 2, recovery: 91, costCcy: 'AUD', miningOp: 5.5, processing: 24, ga: 6, sustaining: 180, legs: [{ mode: 'truck', km: 40, rate: null }], capexSched: [[60, 10, null, null], [140, 0, null, 2.5]] }); rebuildCustom(); renderAll(true); });
  const mine = await now(p); const b = await take(); const text = b.buffer.toString('utf8'); const v = (k) => (text.split('\r\n').map(cells).find((c) => c[8] === k) || [])[2];
  ok('…and for a project of your own, its inputs, with the study’s own rows blank', b.name === 'my-gold-mine-study.csv' && v('miningOp') === '5.5' && v('costCcy') === 'A$' && v('study.npv') === '' && v('study.label') === '' && v('study.rate') !== '' && /\r\n1,60,10,,\r\n2,140,0,,2\.5\r\n/.test(text), `${b.name}: open-pit cost ${v('miningOp')}, costs in ${v('costCcy')}`);
  const c = await openMine(p, file(b.name, b.buffer, 'text/csv')); ok('Opened as it is, it is your own project again, and the page says what it needs to be listed as a study', c.view === 'app' && !c.id && c.name === 'My gold mine' && near(c.risk, mine.risk) && /It is a study file that is not finished, so it opened as your own project\. To list it as a study, fill in Title and date(, | and )NPV/.test(c.toast), line(c.toast, 330));
  const full = typeInCSV(text, { 'study.label': 'My gold mine PFS (Dec 2026)', stage: 'Pre-feasibility', 'study.npv': { Value: 410, Page: 'p12' }, 'study.irr': 24.5, 'study.rate': 8, 'study.price': 3100, 'study.note': 'Nothing yet' }); const d = await openMine(p, csv(b.name, full));
  const same = await p.evaluate(() => { const ex = studyById(state.dep.loaded.id); const e = state.dep; return { ccy: ex.ccy, npv: Math.round(ex.study.npv / ex.fx / 1e4) / 100, pages: ex.pages['study.npv'], op: e.miningOp, cap: JSON.stringify(e.capexSched), juris: e.juris, rec: e.recovery, year: ex.year }; });
  ok('Filled in and opened, it is a study: its costs, its capital by year and its own result as typed', d.view === 'app' && d.id === 'my-gold-mine-study' && / is open from your file/.test(d.toast) && same.ccy === 'AUD' && Math.abs(same.npv - 410) < 0.01 && same.pages === '12' && same.juris === 'AU-WA' && same.rec === 91 && Math.abs(same.op / 5.5 - 1) < 0.03 && /^\[\[\d/.test(same.cap) && Number.isFinite(d.risk) && Number.isFinite(mine.risk) && !errors.length,
    errors.join(' | ') || `NPV A$${same.npv}M (p${same.pages}), ${same.year} money; open-pit cost ${same.op}; ${inM(d.base)} before risks against ${inM(mine.base)} typed in`); await ctx.close();
});

// A database someone has changed by hand: a study edited, one with a fault, one listed and not there, one added. The page uses what it can and
// says the rest; the tool puts the list right once every study passes.
group(async (ok) => {
  const at = (d, id) => path.join(d, 'studies', `${id}.csv`); const put = (d, id, v) => fs.writeFileSync(at(d, id), typeInCSV(studyText(id, d), v));
  const { dir, url } = await damaged((d) => {
    put(d, 'ex-bankan', { 'study.irr': 47 }); put(d, 'ex-cote', { capex: '1,2,3 million' }); fs.rmSync(at(d, 'ex-yaoure')); fs.writeFileSync(at(d, 'Our mine'), typeInCSV(manna, { name: 'Our mine' }));
    fs.writeFileSync(path.join(d, 'studies', 'index.csv'), studyText('index', d).replace(/(\r\n)?$/, '\r\nOur mine.csv\r\n../secret.csv\r\n'));
  });
  const { p, ctx, errors } = await open(url); await p.click('#st-pick'); const a = await now(p); const rows = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#st-list .c-study')].map((b) => [b.dataset.loadStudy, b.innerText.replace(/\s+/g, ' ')])));
  ok('An edited study is used and marked as edited since the list was written', a.status === 'ok' && /Edited/.test(rows['ex-bankan'] || '') && Object.values(rows).filter((t) => /Edited/.test(t)).length === 1 && /1 edited since/.test(a.list), line(rows['ex-bankan'], 90));
  ok('A file added to the folder and the list by its name alone is a study like the others', a.rows.includes('our-mine') && a.n === index.studies.length - 1, rows['our-mine']);
  ok('A study with a fault, one that is not there and a path out of the folder are turned away with the reason', a.rej.length === 3 && a.rej.some((t) => /^ex-cote: row \d+, Initial capex: “1,2,3 million”/.test(t)) && a.rej.some((t) => /^ex-yaoure: it was not found/.test(t)) && a.rej.some((t) => /secret\.csv: index\.csv, row \d+: it is not the name of a CSV file in the same folder/.test(t)), a.rej.join(' | '));
  const c = await p.evaluate(() => runChecks().filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)); ok('…and the page’s checks say so', c.length >= 1 && /ex-cote/.test(c[0]), line(c[0], 220)); await ctx.close();
  const folder = path.join(dir, 'studies'); const one = await tool('--check', folder); const two = await tool(folder);
  ok('The tool names the fault by its row, and writes nothing while there is one', one.code === 1 && /ex-cote\.csv: the page would turn it away\.\s+row \d+, Initial capex: /.test(one.out) && two.code === 1 && /Nothing was written/.test(two.out) && studyIndex(dir).version === index.version, line(one.out, 200));
  fs.copyFileSync(path.join(ROOT, 'studies', 'ex-cote.csv'), at(dir, 'ex-cote')); const three = await tool('--check', folder); const four = await tool(folder); const five = await tool('--check', folder); const ix = studyIndex(dir); const of = (id) => ix.studies.find((e) => e.id === id);
  ok('With the fault put right, its check says what the list has wrong', three.code === 1 && /secret\.csv|not the name of a CSV/.test(three.out) && /ex-yaoure\.csv is listed and is not there/.test(three.out) && /ex-bankan\.csv has changed since the list was written/.test(three.out) && /Our mine\.csv has no fingerprint/.test(three.out), line(three.out, 330));
  ok('…and it writes the list again: a new version, the order kept, and the edited study no longer known by its old fingerprint', four.code === 0 && five.code === 0 && ix.version === index.version + 1 && ix.studies.map((e) => e.file).join() === [...index.studies.map((e) => e.file).filter((f) => f !== 'ex-yaoure.csv'), 'Our mine.csv'].join() && of('ex-bankan').was === '' && of('ex-bankan').sha !== inIndex('ex-bankan').sha && of('ex-manna').was === inIndex('ex-manna').was, line(five.out));
  const q = await open(url); await q.p.click('#st-pick'); const e = await now(q.p); ok('The page then reads it with nothing edited and nothing turned away', e.v === index.version + 1 && !e.rej.length && !/Edited|edited since/.test(e.list) && !errors.length && !q.errors.length, `${e.n} studies, version ${e.v}`); await q.ctx.close();
});

// A project kept in this browser while the studies were JSON files still knows its study.
group(async (ok) => {
  const url = await site(); const A = await start(url, { study: 'ex-finniss' }); const kept = await A.p.evaluate(() => localStorage.getItem('mre-deposit-v1')); await A.ctx.close(); const o = JSON.parse(kept); const was = inIndex('ex-finniss').was; o.loaded.sha = was; o.loaded.db = 2; for (const d of [o, o.loaded.d]) d.sched = d.sched.map((r) => r.slice(0, 5));   // those files left out a row's last blank
  const seed = (d) => [(t) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mre-deposit-v1', t); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify(d)];
  const B = await open(url, { init: seed(o) }); const b = await now(B.p); ok('A project saved with the study’s earlier fingerprint is as the study has it', was.length === 64 && /^Continue with Finniss DFS \(NT\)/.test(b.go) && /It is as the study has it\./.test(b.go) && !B.errors.length, line(b.go, 130)); await B.ctx.close();
});

// No database: nothing is kept until you open something, a study file of your own values the same, and your saved project still opens.
group(async (ok) => {
  const { url } = await damaged((d) => fs.rmSync(path.join(d, 'studies'), { recursive: true })); const { p, ctx, errors } = await open(url); const a = await now(p); const c = await p.evaluate(() => ({ bad: runChecks(), inert: document.getElementById('main').inert }));
  ok('Without the database the page opens and says it was not read', a.status === 'failed' && a.view === 'start' && a.foot === 'studies database not read' && !c.inert && /Studies database not read/.test(a.list) && !a.rows.length, line(a.list, 140));
  ok('…keeps nothing, and the checks say they need the database', !a.kept && c.bad.length === 1 && !c.bad[0].ok && /cannot run/.test(c.bad[0].detail), c.bad[0].detail);
  const whole = await start(await site()); const want = (await now(whole.p)).risk; const dep = await whole.p.evaluate(() => { loadPreset('ex-kathleen'); hideToast(); return [localStorage.getItem('mre-deposit-v1'), ANALYSIS.custom.risk.npvAttr]; }); await whole.ctx.close();
  await choose(p, '.st-b [data-run-open]', [csv('m.csv', manna)]); await settled(p); const b = await now(p); ok('A study file of your own still opens there, and values as the database’s copy does', b.view === 'app' && b.id === 'm' && near(b.risk, want) && !errors.length, errors.join(' | ') || `${inM(b.risk)} and ${inM(want)}`); await ctx.close();
  // a returning visitor, in the browser tab that had the project open and in a new one
  const back = await open(url, { init: [(d) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mre-deposit-v1', d); sessionStorage.setItem('seeded', '1'); } }, dep[0]] }); const d = await now(back.p); await back.p.click('[data-continue]'); const e = await now(back.p);
  ok('Your saved project is offered and opens as you left it', d.view === 'start' && /Studies database not read/.test(d.list) && e.view === 'app' && e.id === 'ex-kathleen' && near(e.risk, dep[1]), `${e.name}, ${inM(e.risk)}`);
  await again(back.p); const f = await now(back.p); ok('…and the same tab, loaded again, goes back to it and says the studies were not read', f.view === 'app' && near(f.risk, dep[1]) && /^Studies database not read.*Your project is as you left it\.$/.test(f.toast) && !back.errors.length, back.errors.join(' | ') || line(f.toast, 160)); await back.ctx.close();
});

// While the files are read the page can not be pressed and says what it is doing; opened as a file, it says why it can read nothing.
group(async (ok) => {
  let go; const held = new Promise((r) => { go = r; }); const { p, ctx } = await open(await site(), { wait: false, route: ['**/studies/index.csv', async (route) => { await held; await route.continue(); }] });
  await p.waitForFunction(() => typeof STUDY_DB === 'object' && REF.status === 'ok'); await p.waitForFunction(() => document.getElementById('boot').getClientRects().length > 0);
  const during = await p.evaluate(() => ({ inert: document.getElementById('main').inert && document.getElementById('topbar').inert, text: document.getElementById('boot').innerText, status: STUDY_DB.status })); go(); await p.evaluate(() => BOOT);
  const after = await p.evaluate(() => ({ inert: document.getElementById('main').inert || document.getElementById('topbar').inert, status: STUDY_DB.status, said: document.getElementById('boot').getClientRects().length }));
  ok('While the studies are read the page says so and takes no presses; then it opens', during.inert && /Reading the reference data and the studies/.test(during.text) && during.status === 'loading' && !after.inert && !after.said && after.status === 'ok', line(during.text)); await ctx.close();
  const f = await open(`file://${ROOT}/`); const r = await f.p.evaluate(() => ({ status: REF.status, err: (REF.pubBad || [])[0], title: (document.getElementById('rf-title') || {}).textContent, text: document.getElementById('main').textContent }));
  ok('Opened as a file, the page says a browser will not let it read the files beside it', r.status === 'failed' && /opened as a file/.test(r.err) && /cannot value anything/.test(r.title || '') && /web server/.test(r.text), r.err); await f.ctx.close();
});

// The list is current: every study passes and has the fingerprint listed for it.
group(async (ok) => { const r = await tool('--check'); ok('studies/index.csv is up to date with the study files, and each is laid out as the page writes one', r.code === 0 && !/note:/.test(r.out), r.out); });

run();
