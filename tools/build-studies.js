#!/usr/bin/env node
// Writes studies/index.json: the list of study files the page reads, each with the SHA-256 of its bytes.
//   node tools/build-studies.js          rebuild the index after adding or editing a study file
//   node tools/build-studies.js --check  exit 1 if the index is out of date (a file edited without a rebuild)
// The page checks every study again when it loads them, field by field; a study it turns away is listed in its
// Studies panel with the reason, and the checks (node tools/run-checks.js) fail until it is fixed.
'use strict';
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');

const DIR = path.resolve(__dirname, '..', 'studies');
const INDEX = path.join(DIR, 'index.json');
const check = process.argv.includes('--check');
const fail = (msg) => { console.error(`build-studies: ${msg}`); process.exit(1); };

const old = fs.existsSync(INDEX) ? JSON.parse(fs.readFileSync(INDEX, 'utf8')) : null;
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json') && f !== 'index.json').sort();
if (!files.length) fail('no study files in studies/');

const entries = []; const ids = new Set();
for (const file of files) {
  if (!/^[a-z0-9][a-z0-9-]{0,47}\.json$/.test(file)) fail(`${file}: a file name is lower-case letters, digits and hyphens`);
  const buf = fs.readFileSync(path.join(DIR, file));
  let o; try { o = JSON.parse(buf.toString('utf8')); } catch (e) { fail(`${file}: not JSON (${e.message})`); }
  if (!o || o.format !== 'mine-study') fail(`${file}: its "format" is not "mine-study"`);
  if (o.formatVersion !== 1) fail(`${file}: "formatVersion" must be 1`);
  if (`${o.id}.json` !== file) fail(`${file}: its "id" must match the file name`);
  if (ids.has(o.id)) fail(`${file}: id ${o.id} used twice`); ids.add(o.id);
  entries.push({ id: o.id, file, sha256: crypto.createHash('sha256').update(buf).digest('hex') });
}

// keep the index's order; a new study goes at the end
const rank = new Map(((old && old.studies) || []).map((e, i) => [e.id, i]));
entries.sort((a, b) => (rank.has(a.id) ? rank.get(a.id) : 1e6) - (rank.has(b.id) ? rank.get(b.id) : 1e6) || a.id.localeCompare(b.id));
const def = old && ids.has(old.default) ? old.default : entries[0].id;
const same = old && old.default === def && Array.isArray(old.studies) && old.studies.length === entries.length
  && old.studies.every((e, i) => e.id === entries[i].id && e.file === entries[i].file && e.sha256 === entries[i].sha256);
if (check) { if (!same) fail('studies/index.json is out of date: run node tools/build-studies.js'); console.log(`studies/index.json is up to date (${entries.length} studies, version ${old.version})`); process.exit(0); }
if (same) { console.log(`studies/index.json unchanged (${entries.length} studies, version ${old.version})`); process.exit(0); }

const d = new Date(); const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const index = { format: 'mine-studies', formatVersion: 1, version: ((old && old.version) || 0) + 1, updated: today, default: def, studies: entries };
const text = `{\n  "format": "mine-studies",\n  "formatVersion": 1,\n  "version": ${index.version},\n  "updated": "${index.updated}",\n  "default": ${JSON.stringify(def)},\n  "studies": [\n${entries.map((e) => `    ${JSON.stringify(e)}`).join(',\n')}\n  ]\n}\n`;
JSON.parse(text);   // the hand-laid text is still JSON
fs.writeFileSync(INDEX, text);
console.log(`studies/index.json: version ${index.version}, ${entries.length} studies`);
