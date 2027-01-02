#!/usr/bin/env node
// Checks every study in studies/ with the page's own reader, and keeps studies/index.csv, the list the page finds them by: a row a file, in
// order, with a fingerprint of what the study says. What passes here passes in the page.
//   node tools/build-studies.js           after adding, editing or removing a study
//   node tools/build-studies.js --check   only check: exit 1 if the page would turn a study away, or the list does not match the files
// A new study goes at the end of the list; move its row to show it elsewhere. Each file is also laid out again as the page writes one, which
// changes none of its entries: one saved by Excel or typed by hand then reads like the others. If any study has a fault, nothing is written.
// A folder named after these is used in place of studies/.
// Requires Playwright with Chromium (require('playwright')).
'use strict';
const fs = require('fs'); const path = require('path');
const { withPage } = require('./build-reference');

const args = process.argv.slice(2); const check = args.includes('--check'); const DIR = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(__dirname, '..', 'studies')); const INDEX = 'index.csv'; const BOM = '\ufeff';
const at = (file) => path.join(path.relative(process.cwd(), DIR), file); const b64 = (file) => fs.readFileSync(path.join(DIR, file)).toString('base64');

// Each file as the page reads it: why it is turned away, or the study's name, its fingerprint and its text laid out again (null if that would change an entry).
const readStudies = (page, files) => page.evaluate((list) => list.map(({ file, data }) => {
  const sorted = (o) => JSON.stringify({ ...o, version: null }, (k, v) => (plainObj(v) ? Object.fromEntries(Object.keys(v).sort().map((q) => [q, v[q]])) : v));
  const t = csvTable(fileText(new Uint8Array(bytesOf(data)))); const { o, bad } = t.why ? { o: null, bad: [t.why] } : readStudy(t.book); if (!o) return { file, id: studyIdOf(file), bad };
  const text = studyCSV(o); const again = readStudy(csvTable(text).book).o;
  return { file, id: studyIdOf(file), bad: [], name: o.deposit.name, mark: studyPrint(o), text: again && sorted(again) === sorted(o) ? text : null };
}), files.map((file) => ({ file, data: b64(file) })));
// The list as it stands: its version, its date and its rows, or why the page cannot read it.
const readIndex = (page) => (fs.existsSync(path.join(DIR, INDEX)) ? page.evaluate((data) => { try { return readStudyIndex(csvBook(fileText(new Uint8Array(bytesOf(data))))); } catch (e) { return { files: [], why: e.message }; } }, b64(INDEX)) : { files: [], why: `there is no ${INDEX}` });
const indexText = (page, version, entries) => page.evaluate(({ version, entries }) => [
  ['The studies the Mine Valuation Tool lists, in this order. Only File is needed: node tools/build-studies.js fills in the rest.'], ['Version', version], ['Updated', dateText(todayUTC())], [],
  ['File', 'Study', 'Fingerprint', 'Earlier fingerprints'], ...entries.map((e) => [e.file, e.name, `sha256 ${e.mark}`, e.was.map((h) => `sha256 ${h}`).join(' ')])
].map((r) => `${csvOut(r)}\r\n`).join(''), { version, entries });

async function main() {
  const all = fs.readdirSync(DIR).filter((f) => !f.startsWith('.') && f !== INDEX).sort(); const files = all.filter((f) => /\.csv$/i.test(f));
  for (const f of all.filter((x) => !files.includes(x))) console.log(`  note: ${at(f)} is not a CSV file, so the page does not read it`);
  if (!files.length) { console.error(`${at('')} holds no study`); return 1; }
  return withPage(async (page) => {
    const got = await readStudies(page, files); const old = await readIndex(page); const ids = new Map(); let faults = 0;
    for (const g of got) { if (ids.has(g.id)) g.bad = [...g.bad, `the page would know it by the same name as ${ids.get(g.id)}: rename one of the two`]; else ids.set(g.id, g.file); }
    for (const g of got.filter((x) => x.bad.length)) { faults++; console.error(`${at(g.file)}: the page would turn it away.\n${g.bad.map((t) => `  ${t}`).join('\n')}`); }
    if (faults) { if (!check) console.error('Nothing was written.'); return 1; }
    const was = new Map(old.files.filter((e) => e.file).map((e, i) => [e.file, { ...e, i }])); const rank = (f) => (was.has(f) ? was.get(f).i : 1e6);
    const entries = got.map((g) => { const e = was.get(g.file); return { ...g, was: e && (!e.mark || e.mark === g.mark) ? e.was : [] }; }).sort((a, b) => rank(a.file) - rank(b.file) || a.file.localeCompare(b.file));
    // What the list has wrong, in words.
    const off = old.why ? [old.why] : [...old.files.filter((e) => e.bad).flatMap((e) => e.bad), ...old.files.filter((e) => e.file && !files.includes(e.file)).map((e) => `${e.file} is listed and is not there`),
      ...entries.filter((e) => !was.has(e.file)).map((e) => `${e.file} is not listed`), ...entries.filter((e) => was.has(e.file) && was.get(e.file).mark !== e.mark).map((e) => `${e.file} has ${was.get(e.file).mark ? 'changed since the list was written' : 'no fingerprint'}`)];
    const loose = entries.filter((e) => e.text && !fs.readFileSync(path.join(DIR, e.file)).equals(Buffer.from(BOM + e.text))); const many = `${entries.length} studies`;
    if (check) {
      for (const e of loose) console.log(`  note: ${at(e.file)} is not laid out as the page writes one, which the page does not mind`);
      if (off.length) { console.error(`${at(INDEX)} is out of date: run node tools/build-studies.js\n${off.map((t) => `  ${t}`).join('\n')}`); return 1; }
      console.log(`${at(INDEX)} is up to date: version ${old.version}, ${many}. Every one passes.`); return 0;
    }
    for (const e of loose) { fs.writeFileSync(path.join(DIR, e.file), BOM + e.text); console.log(`${at(e.file)}: laid out again; its entries are unchanged`); }
    if (!off.length) { console.log(`${at(INDEX)}: nothing to change. Version ${old.version}, ${many}.`); return 0; }
    const version = (old.version || 0) + 1; fs.writeFileSync(path.join(DIR, INDEX), BOM + await indexText(page, version, entries));
    console.log(`${off.map((t) => `  ${t}`).join('\n')}\n${at(INDEX)}: now version ${version}, ${many}.`); return 0;
  });
}
if (require.main === module) main().then((code) => process.exit(code), (e) => { console.error(e); process.exit(1); });
