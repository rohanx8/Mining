#!/usr/bin/env node
// Writes reference/index.json: the reference files the page reads (price indices and exchange rates, price decks, country risk,
// typical values, fiscal presets, build outcomes, comparables and the two test mines), each with the SHA-256 of its bytes.
// It also lays each file out the same way, changing only whitespace: one key to a line, a short list on one line, a long list
// of figures wrapped (a year to a line for the monthly and quarterly series).
//   node tools/build-reference.js          after adding to or editing a reference file
//   node tools/build-reference.js --check  exit 1 if a file is not laid out so or the index is out of date
// The page checks every file again when it reads them, field by field, and turns away a file with any fault, with its reasons.
'use strict';
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');

const DIR = path.resolve(__dirname, '..', 'reference');
const INDEX = path.join(DIR, 'index.json');
const FILES = ['indices', 'decks', 'country-risk', 'typicals', 'fiscal', 'builds', 'comps', 'test-mines'];   // the files the page reads, in its order
const PER_LINE = { 'auCpiQ.values': 4, 'caCpiM.values': 12, 'fxCadM.values': 12, 'fxAudEom.values': 3 };   // a year, or a quarter, to a line
const WIDTH = 118;
const check = process.argv.includes('--check');
const fail = (msg) => { console.error(`build-reference: ${msg}`); process.exit(1); };

const inline = (v) => (v === null || typeof v !== 'object' ? JSON.stringify(v) : Array.isArray(v) ? `[${v.map(inline).join(', ')}]`
  : `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${inline(x)}`).join(', ')}}`);
function lay(v, at = '', ind = '') {
  const one = inline(v);
  if (v === null || typeof v !== 'object' || (one.length + ind.length <= WIDTH && !PER_LINE[at])) return one;
  const ni = `${ind}  `;
  if (Array.isArray(v)) {
    const flat = v.every((x) => x === null || typeof x !== 'object');
    if (PER_LINE[at] || flat) {   // figures: several to a line
      const lines = []; let cur = [];
      for (const x of v.map(inline)) {
        const full = PER_LINE[at] ? cur.length >= PER_LINE[at] : cur.length && ni.length + cur.join(', ').length + x.length + 2 > WIDTH;
        if (full) { lines.push(cur.join(', ')); cur = []; }
        cur.push(x);
      }
      if (cur.length) lines.push(cur.join(', '));
      return `[\n${lines.map((l) => ni + l).join(',\n')}\n${ind}]`;
    }
    return `[\n${v.map((x) => ni + lay(x, `${at}[]`, ni)).join(',\n')}\n${ind}]`;
  }
  return `{\n${Object.entries(v).map(([k, x]) => `${ni}${JSON.stringify(k)}: ${lay(x, at ? `${at}.${k}` : k, ni)}`).join(',\n')}\n${ind}}`;
}

const old = fs.existsSync(INDEX) ? JSON.parse(fs.readFileSync(INDEX, 'utf8')) : null;
const extra = fs.readdirSync(DIR).filter((f) => f.endsWith('.json') && f !== 'index.json' && !FILES.includes(f.slice(0, -5)));
if (extra.length) fail(`${extra.join(', ')}: not a file the page reads (it reads ${FILES.map((f) => `${f}.json`).join(', ')})`);
const entries = []; let relaid = 0;
for (const id of FILES) {
  const file = `${id}.json`; const p = path.join(DIR, file);
  if (!fs.existsSync(p)) fail(`${file} is missing`);
  const text = fs.readFileSync(p, 'utf8');
  let o; try { o = JSON.parse(text); } catch (e) { fail(`${file}: not JSON (${e.message})`); }
  if (!o || o.format !== 'mine-reference-file') fail(`${file}: its "format" is not "mine-reference-file"`);
  if (o.formatVersion !== 1) fail(`${file}: "formatVersion" must be 1`);
  if (o.id !== id) fail(`${file}: its "id" must be "${id}"`);
  const laid = `${lay(o)}\n`;
  if (JSON.stringify(JSON.parse(laid)) !== JSON.stringify(o)) fail(`${file}: laying it out changed more than whitespace`);
  if (laid !== text) {
    if (check) fail(`${file} is not laid out: run node tools/build-reference.js`);
    fs.writeFileSync(p, laid); relaid++;
  }
  entries.push({ id, file, sha256: crypto.createHash('sha256').update(Buffer.from(laid, 'utf8')).digest('hex') });
}
const same = old && Array.isArray(old.files) && old.files.length === entries.length
  && old.files.every((e, i) => e.id === entries[i].id && e.file === entries[i].file && e.sha256 === entries[i].sha256);
if (check) { if (!same) fail('reference/index.json is out of date: run node tools/build-reference.js'); console.log(`reference/index.json is up to date (${entries.length} files, version ${old.version})`); process.exit(0); }
if (same) { console.log(`reference/index.json unchanged (${entries.length} files, version ${old.version})${relaid ? `; ${relaid} laid out` : ''}`); process.exit(0); }

const d = new Date(); const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const version = ((old && old.version) || 0) + 1;
const text = `{\n  "format": "mine-reference",\n  "formatVersion": 1,\n  "version": ${version},\n  "updated": "${today}",\n  "files": [\n${entries.map((e) => `    ${JSON.stringify(e)}`).join(',\n')}\n  ]\n}\n`;
JSON.parse(text);   // the hand-laid text is still JSON
fs.writeFileSync(INDEX, text);
console.log(`reference/index.json: version ${version}, ${entries.length} files${relaid ? `; ${relaid} laid out` : ''}`);
