// Lays out the reference workbook: takes the page's own list of sheets (REF_SHEETS in index.html) and their rows, and returns the bytes of
// an .xlsx with a Read me, a heading and a format for every column, drop-down lists and links. tools/build-reference.js uses it.
// The rows are in the form the page's reader gives: { key: value, years: { 2026: price } }, with the raw cell { t, v, f, d } in the
// columns whose type depends on the row. The same rows always give the same bytes.
'use strict';
const zlib = require('zlib');

const INK = 'FF17303F'; const MID = 'FFD5E1E8'; const PALE = 'FFEEF3F6'; const GREY = 'FF7A868E'; const LINK = 'FF0B5CAD';
const TAB = { about: 'FF7A868E', prices: 'FFB7791F', studies: 'FF2F855A', tax: 'FF9B2C2C', market: 'FF2B6CB0' };
const GROUP = { about: 'About', prices: 'Prices', studies: 'Studies', tax: 'Country and tax', market: 'Market evidence' };
const LAST = 2000;   // the drop-down lists run to this row

/* ---------- The zip and its XML ---------- */
const esc = (s) => String(s).replace(/_x([0-9A-Fa-f]{4})_/g, '_x005F_x$1_').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'; const DOC = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'; const PKG = 'http://schemas.openxmlformats.org/package/2006';
const col = (i) => { let t = ''; for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(65 + (n - 1) % 26) + t; return t; };
function zip(parts, day) {
  const [y, m, d] = day.split('-').map(Number); const date = ((y - 1980) << 9) | (m << 5) | d; const out = []; const dir = []; let at = 0;
  for (const [name, text] of parts) {
    const raw = Buffer.from(text, 'utf8'); const data = zlib.deflateRawSync(raw, { level: 9 }); const n = Buffer.from(name, 'utf8'); const crc = zlib.crc32(raw);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(0, 10); h.writeUInt16LE(date, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10); c.writeUInt16LE(0, 12); c.writeUInt16LE(date, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    out.push(h, n, data); dir.push(c, n); at += 30 + n.length + data.length;
  }
  const size = dir.reduce((s, b) => s + b.length, 0); const e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(parts.length, 8); e.writeUInt16LE(parts.length, 10); e.writeUInt32LE(size, 12); e.writeUInt32LE(at, 16);
  return Buffer.concat([...out, ...dir, e]);
}

/* ---------- Formats ---------- */
function styles() {
  const ids = new Map(); const fonts = []; const fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>']; const codes = new Map(); const xfs = [];
  const index = (list, x) => { let i = list.indexOf(x); if (i < 0) { i = list.length; list.push(x); } return i; };
  const font = (o) => index(fonts, `<font>${o.bold ? '<b/>' : ''}${o.link ? '<u/>' : ''}<sz val="${o.size || 11}"/><color rgb="${o.color || (o.link ? LINK : 'FF1F2933')}"/><name val="Calibri"/><family val="2"/></font>`);
  const numFmt = (code) => { if (!code) return 0; if (!codes.has(code)) codes.set(code, 164 + codes.size); return codes.get(code); };
  const border = ['<border><left/><right/><top/><bottom/><diagonal/></border>', `<border><left/><right/><top/><bottom style="thin"><color rgb="${MID}"/></bottom><diagonal/></border>`];
  // The index of a style: { fmt, bold, color, link, size, fill, h: left|right|center, in: indent, v, wrap, line }
  const of = (o = {}) => {
    const k = JSON.stringify(o); if (ids.has(k)) return ids.get(k);
    const fo = font(o); const fi = o.fill ? index(fills, `<fill><patternFill patternType="solid"><fgColor rgb="${o.fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0; const nf = numFmt(o.fmt);
    const al = o.h || o.v || o.wrap ? `<alignment${o.h ? ` horizontal="${o.h}"` : ''}${o.in ? ` indent="${o.in}"` : ''}${o.v ? ` vertical="${o.v}"` : ''}${o.wrap ? ' wrapText="1"' : ''}/>` : '';
    xfs.push(`<xf numFmtId="${nf}" fontId="${fo}" fillId="${fi}" borderId="${o.line ? 1 : 0}" xfId="0"${nf ? ' applyNumberFormat="1"' : ''}${fo ? ' applyFont="1"' : ''}${fi ? ' applyFill="1"' : ''}${o.line ? ' applyBorder="1"' : ''}${al ? ' applyAlignment="1"' : ''}${al ? `>${al}</xf>` : '/>'}`);
    ids.set(k, xfs.length - 1); return xfs.length - 1;
  };
  of({});   // the default, first
  const xml = () => `${HEAD}<styleSheet xmlns="${MAIN}">${codes.size ? `<numFmts count="${codes.size}">${[...codes].map(([c, i]) => `<numFmt numFmtId="${i}" formatCode="${esc(c)}"/>`).join('')}</numFmts>` : ''}<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="2">${border.join('')}</borders>`
    + `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="0"/><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/></styleSheet>`;
  return { of, xml };
}
// How many decimals a number is shown with: all it has, up to `most`, or enough for three figures if it is small.
const decimals = (v, most) => { const s = Math.abs(v).toFixed(12).replace(/0+$/, ''); const have = s.length - s.indexOf('.') - 1; const small = v && Math.abs(v) < 0.1 ? 2 - Math.floor(Math.log10(Math.abs(v))) : 0; return Math.min(have, Math.max(most, small)); };
const numCode = (d) => `#,##0${d ? `.${'0'.repeat(d)}` : ''}`; const pctCode = (d) => `0${d ? `.${'0'.repeat(d)}` : ''}%`;
const DAY = 'd mmm yyyy'; const MONTH = 'mmm yyyy'; const SPARE_PCT = '0.0#%';
const serial = (iso) => Math.round(Date.parse(`${iso}T00:00:00Z`) / 86400000) + 25569;

/* ---------- Cells ---------- */
// What one value looks like in its column: { s: text } or { n: number, fmt }.
function cellOf(c, x) {
  if (x == null || x === '') return null; const day = (d) => ({ n: serial(d), fmt: DAY }); const month = (d) => ({ n: serial(`${d}-01`), fmt: MONTH });
  switch (c.t) {
    case 'pick': { const k = Object.keys(c.of).find((o) => JSON.stringify(c.of[o]) === JSON.stringify(x)); if (k == null) throw new Error(`${c.h}: ${JSON.stringify(x)} is not in its list`); return { s: k }; }
    case 'num': return { n: x, fmt: numCode(decimals(x, 4)) };
    case 'int': return { n: x, fmt: '0' };
    case 'pct': return { n: x, fmt: pctCode(decimals(+(x * 100).toPrecision(12), 2)) };
    case 'date': return /^\d{4}-\d{2}-\d{2}$/.test(x) ? day(x) : /^\d{4}-\d{2}$/.test(x) ? month(x) : /^\d{4}$/.test(x) ? { n: +x, fmt: '' } : { s: x };
    case 'yes': return { s: x ? 'Yes' : 'No' };
    case 'cite': return { s: `${x.doc}, p${x.page}` };
    case 'list': return x.length ? { s: x.join('; ') } : null;
    case 'any': if (x.t === 'n') return x.d && x.f === 'day' ? day(x.d) : x.d && x.f === 'month' ? month(x.d.slice(0, 7)) : x.f === 'pct' ? { n: x.v, fmt: pctCode(decimals(+(x.v * 100).toPrecision(12), 2)) } : { n: x.v, fmt: x.v >= 1900 && x.v <= 2100 && Number.isInteger(x.v) ? '0' : numCode(decimals(x.v, 4)) };
      return { s: x.t === 'b' ? (x.v ? 'Yes' : 'No') : String(x.v).trim() };
    default: return { s: String(x) };
  }
}
const spareFmt = (c) => (c.t === 'pct' ? SPARE_PCT : c.t === 'int' ? '0' : c.t === 'date' && c.as.length === 1 ? (c.as[0] === 'day' ? DAY : c.as[0] === 'month' ? MONTH : '') : '');   // a new row's
const orList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs[xs.length - 1]}`);
const FORM = { year: 'a year (2026)', half: 'a half year (2026-H1)', quarter: 'a quarter (2026-Q3)', month: 'a month (Sep 2026)', day: 'a day (30 Sep 2026)' };
const big = (n) => n.toLocaleString('en-US', { maximumSignificantDigits: 6 });
function accepts(c) {
  switch (c.t) {
    case 'pick': return `One of: ${Object.keys(c.of).join(', ')}`;
    case 'num': return `A number from ${big(c.lo)} to ${big(c.hi)}`;
    case 'int': return c.lo >= 1900 ? `A year from ${c.lo} to ${c.hi}` : `A whole number from ${big(c.lo)} to ${big(c.hi)}`;
    case 'pct': return `A percentage from ${big(c.lo * 100)}% to ${big(c.hi * 100)}%`;
    case 'date': return `A date: ${orList(c.as.map((a) => FORM[a]))}`;
    case 'link': return 'A web address that starts with https://';
    case 'yes': return 'Yes or No';
    case 'cite': return 'A name on the Sources sheet, a comma and the page: “…, p12”';
    case 'list': return 'Names, with a semicolon between two';
    case 'any': return 'A number, a percentage, a date or text, as its row asks';
    default: return c.k === 'id' ? 'Letters, digits and dashes' : `Text, up to ${big(c.max)} characters`;
  }
}
// A column's advice as an Excel input message, which holds 255 characters: whole sentences only.
const prompt = (t) => { if (t.length <= 255) return t; let out = ''; for (const s of t.match(/[^.]+\.(?=\s|$)\s*/g) || [t.slice(0, 252)]) { if ((out + s).trim().length > 255) break; out += s; } return out.trim() || `${t.slice(0, 252)}…`; };

/* ---------- The workbook ---------- */
function layBook({ sheets, settings, special, inputs, rows, updated }) {
  const st = styles(); const strings = new Map(); let uses = 0; const str = (s) => { uses++; if (!strings.has(s)) strings.set(s, strings.size); return strings.get(s); };
  const cell = (ref, x, style) => (x == null ? `<c r="${ref}" s="${style}"/>` : x.s != null ? `<c r="${ref}" s="${style}" t="s"><v>${str(x.s)}</v></c>` : `<c r="${ref}" s="${style}"><v>${x.n}</v></c>`);
  const made = [];   // { name, state, xml, links: [[ref, address or sheet]] }
  const unit = { '%': 'pct', t: 'num' };

  // Lists: the words the drop-downs offer where they are too long to sit in the rule itself. Hidden.
  const lists = [['Input', [...new Set(Object.values(inputs).flatMap((o) => Object.values(o).map((x) => x[0])))]], ['Figure', special.map((f) => f[1])]]; const listRef = (i) => `Lists!$${col(i)}$2:$${col(i)}$${lists[i][1].length + 1}`;
  const nameRef = { country: ["'Country risk'!$A$2:$A$400", 'stop', 'Pick a country from the Country risk sheet, or add it there first.'], preset: ["'Tax presets'!$B$2:$B$400", 'stop', 'Pick a name from the Tax presets sheet, or add it there first.'],
    study: ['Sources!$A$2:$A$1000', 'warning', 'This name is not on the Sources sheet: the page will show it alone, with no document behind it.'], input: [listRef(0), 'stop', 'Pick one of the inputs on the Typical notes sheet: the page knows no others.'], fig: [listRef(1), 'stop', 'Pick one of the figures on this sheet: the page knows no others.'] };
  const inList = (c, S) => (c.t === 'pick' ? [`"${Object.keys(c.of).join(',')}"`, 'stop', `Pick ${orList(Object.keys(c.of))}.`.slice(0, 220)] : c.t === 'yes' ? ['"Yes,No"', 'stop', 'Pick Yes or No.']
    : S.id === 'special' && c.k === 'tax' ? [`"${[...new Set(special.map((f) => f[0]))].join(',')}"`, 'stop', 'Pick one of the three taxes.'] : S.id === 'risk' && c.k === 'country' ? null : S.id === 'builds' && c.k === 'country' ? null : nameRef[c.k] && !(c.k === 'study' && S.id === 'experts') ? nameRef[c.k] : null);

  for (const S of sheets) {
    const R = rows[S.id] || []; const years = S.years ? [...new Set(R.flatMap((r) => Object.keys(r.years || {})))].map(Number).sort((a, b) => a - b) : [];
    const cols = []; for (const c of S.cols) { cols.push(c); if (S.years && c.k === 'real') for (const y of years) cols.push({ k: y, year: true, h: String(y), t: 'num', w: 9, lo: 0.001, hi: 1e7, help: `The price in ${y}.` }); }
    const val = (r, c) => (c.year ? (r.years || {})[c.k] : r[c.k]); const isId = (c) => c.k === 'id';
    // Figures to the right, words and dates to the left, with a little room between the two; a heading over figures leaves room for the filter's arrow.
    const right = (c) => ['num', 'int', 'pct'].includes(c.t) || (c.t === 'any' && S.id !== 'settings'); const wide = (c) => c.w + (right(c) ? 2.5 : 0); const side = (c, i) => (right(c) ? { h: 'right' } : { h: 'left', ...(i && right(cols[i - 1]) ? { in: 1 } : {}) });
    const head = (c, i) => st.of({ bold: true, color: c.need ? 'FFFFFFFF' : INK, fill: c.need ? INK : c.year ? PALE : MID, ...(right(c) ? { h: 'right', in: 2 } : side(c, i)), v: 'center', wrap: true });
    const lines = Math.max(1, ...cols.map((c) => { let n = 1; let len = 0; for (const w of c.h.split(' ')) { if (len && len + 1 + w.length > c.w - 1.5) { n++; len = w.length; } else len += (len ? 1 : 0) + w.length; } return n; }));
    const links = []; const body = [`<row r="1" ht="${15 * lines + 7}" customHeight="1">${cols.map((c, i) => cell(`${col(i)}1`, { s: c.h }, head(c, i))).join('')}</row>`];
    R.forEach((r, j) => {
      const at = j + 2; const cells = cols.map((c, i) => {
        const x = cellOf(c, val(r, c)); if (!x) return ''; const ref = `${col(i)}${at}`; if (c.t === 'link') links.push([ref, x.s]);
        return cell(ref, x, st.of({ ...(x.fmt ? { fmt: x.fmt } : {}), ...(c.t === 'link' ? { link: true } : isId(c) ? { color: GREY } : {}), ...side(c, i) }));
      });
      body.push(`<row r="${at}">${cells.join('')}</row>`);
    });
    // Frozen: the headings, and the columns that name a row while they leave room for the rest.
    let fix = 0; let sum = 0; while (fix < S.by.length && cols[fix] && cols[fix].k === S.by[fix] && sum + cols[fix].w <= 72) { sum += cols[fix].w; fix++; }
    const pane = `<pane${fix ? ` xSplit="${fix}"` : ''} ySplit="1" topLeftCell="${col(fix)}2" activePane="${fix ? 'bottomRight' : 'bottomLeft'}" state="frozen"/>${fix ? '<selection pane="topRight"/><selection pane="bottomLeft"/>' : ''}<selection pane="${fix ? 'bottomRight' : 'bottomLeft'}" activeCell="${col(fix)}2" sqref="${col(fix)}2"/>`;
    const rules = []; const last = col(cols.length - 1); const end = Math.max(2, R.length + 1);
    cols.forEach((c, i) => {
      rules.push(`<dataValidation allowBlank="1" showInputMessage="1" promptTitle="${esc(c.h.slice(0, 32))}" prompt="${esc(prompt(`${c.help}${c.need ? ' Must be filled in.' : ''}`))}" sqref="${col(i)}1"/>`);
      const l = inList(c, S); if (l) rules.push(`<dataValidation type="list"${l[1] === 'warning' ? ' errorStyle="warning"' : ''} allowBlank="1" showErrorMessage="1" errorTitle="${esc(c.h.slice(0, 32))}" error="${esc(l[2])}" sqref="${col(i)}2:${col(i)}${LAST}"><formula1>${esc(l[0]).replace(/&quot;/g, '"')}</formula1></dataValidation>`);
    });
    made.push({ name: S.tab, links, filter: `A1:${last}${end}`, xml: `<sheetPr><tabColor rgb="${TAB[S.group]}"/><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:${last}${end}"/><sheetViews><sheetView workbookViewId="0">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>`
      + `<cols>${cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${wide(c) + 0.7109375}" style="${st.of({ ...(spareFmt(c) ? { fmt: spareFmt(c) } : {}), ...(c.t === 'link' ? { link: true } : isId(c) ? { color: GREY } : {}), ...side(c, i) })}" customWidth="1"/>`).join('')}</cols><sheetData>${body.join('')}</sheetData>`
      + `<autoFilter ref="A1:${last}${end}"/><dataValidations count="${rules.length}">${rules.join('')}</dataValidations>` });
  }

  // Read me: how to use the workbook, then every sheet and column
  const P = { h1: st.of({ bold: true, size: 18, color: INK }), h2: st.of({ bold: true, size: 13, color: INK }), p: st.of({ v: 'top', wrap: true }), b: st.of({ bold: true, v: 'top', wrap: true }), n: st.of({ bold: true, color: INK, v: 'top', h: 'right' }), th: st.of({ bold: true, color: 'FFFFFFFF', fill: INK, v: 'center', wrap: true }), td: st.of({ v: 'top', wrap: true, line: true }), tb: st.of({ bold: true, v: 'top', wrap: true, line: true }), tl: st.of({ link: true, v: 'top', line: true }), band: st.of({ bold: true, color: INK, fill: MID, v: 'center' }), dim: st.of({ color: GREY, v: 'top', wrap: true, line: true }) };
  const W = [5, 30, 15, 86, 58]; const out = []; const merges = []; const links = []; let r = 0;
  const row = (cells, ht) => { r++; out.push(`<row r="${r}"${ht ? ` ht="${ht}" customHeight="1"` : ''}>${cells.map(([i, text, style]) => cell(`${col(i)}${r}`, text == null ? null : { s: text }, style)).join('')}</row>`); return r; };
  const need = (text, width) => Math.max(1, Math.ceil(text.length * 0.82 / width)); const tall = (n) => 15 * n + 3;   // the lines a wrapped text takes: a merged cell does not size its own row
  const para = (n, text) => { const wide = W[1] + W[2] + W[3]; row([[0, n, P.n], [1, text, P.p], [2, null, P.p], [3, null, P.p]], tall(need(text, wide))); merges.push(`B${r}:D${r}`); };
  row([[1, 'Mine Valuation Tool: reference data', P.h1]], 28); para(null, 'Every market, study and law figure the page values mines with is in this workbook: a sheet to a table, a row to a record. The page holds none of its own. The Settings sheet gives the version and the month whose US dollars the figures are brought to.'); row([]);
  row([[1, 'Changing it', P.h2]], 21);
  ['To change a figure, type over it. To add a record, type it in the first empty row. To take one out, delete its whole row.', 'On the Settings sheet, raise the Version by one and set Updated to today. Save as an Excel workbook (.xlsx).',
    'On the page, open “reference data” at its foot, choose “Upload a workbook” and pick the file. Every cell is checked first. If something is wrong, the page names the sheet, the row and the column, and keeps the workbook it had.',
    'The page then says what your workbook changes, and uses it in your browser only. Colleagues keep the published one, and “Back to the published one” returns you to it.'].forEach((t, i) => para(String(i + 1), t));
  row([]); row([[1, 'Good to know', P.h2]], 21);
  ['Dark headings must be filled in on every row. Pale ones can be left blank.', 'Click a heading to see what goes in its column.', 'Keep the names of the sheets and the headings. Rows and columns can be in any order, and the page leaves out columns and sheets of your own.',
    'Type percentages with their % sign.', 'Formulas are fine: the page reads the results Excel saved.', 'Price decks and Past forecasts have a column for each year. For another year, add a column headed with it, such as 2032.'].forEach((t) => para('•', t));
  row([]); row([[1, 'The sheets', P.h2]], 21); row([[1, 'Sheet', P.th], [2, 'Can be empty', P.th], [3, 'What it holds', P.th], [4, 'Group', P.th]], 20);
  for (const S of sheets) { const text = S.what; row([[1, S.tab, P.tl], [2, S.optional ? 'Yes' : 'No', P.td], [3, text, P.td], [4, GROUP[S.group], P.td]], tall(need(text, W[3]))); links.push([`B${r}`, `#'${S.tab}'!A1`, S.tab]); }
  row([]); row([[1, 'The columns', P.h2]], 21); row([[1, 'Column', P.th], [2, 'Must be filled', P.th], [3, 'What to put in it', P.th], [4, 'What the page accepts', P.th]], 20);
  for (const S of sheets) {
    row([[1, S.tab, P.band], [2, null, P.band], [3, null, P.band], [4, null, P.band]], 19);
    for (const c of S.cols) {
      const a = accepts(c); row([[1, c.h, c.need ? P.tb : P.td], [2, c.need ? 'Yes' : '', P.td], [3, c.help, P.td], [4, a, P.dim]], tall(Math.max(need(c.help, W[3]), need(a, W[4]), need(c.h, W[1]))));
      if (S.years && c.k === 'real') { const t = 'A column for each year, headed with it. A price for every year from the first to the last you give.'; row([[1, 'Each year', P.td], [2, '', P.td], [3, t, P.td], [4, `A number, in the row’s unit`, P.dim]], tall(need(t, W[3]))); }
    }
    if (S.id === 'settings') for (const [n, s] of Object.entries(settings)) { const a = accepts(s); row([[1, `    ${n}`, P.tb], [2, 'Yes', P.td], [3, s.help, P.td], [4, a, P.dim]], tall(Math.max(need(s.help, W[3]), need(a, W[4])))); }
  }
  made.unshift({ name: 'Read me', links, merges, xml: `<sheetPr><tabColor rgb="${INK}"/><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:E${r}"/><sheetViews><sheetView showGridLines="0" tabSelected="1" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${W.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w + 0.7109375}" customWidth="1"/>`).join('')}</cols><sheetData>${out.join('')}</sheetData><mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` });
  const most = Math.max(...lists.map((l) => l[1].length)); const plain = st.of({});
  made.push({ name: 'Lists', hidden: true, links: [], xml: `<dimension ref="A1:${col(lists.length - 1)}${most + 1}"/><sheetViews><sheetView workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols><col min="1" max="${lists.length}" width="80.7109375" customWidth="1"/></cols><sheetData>${Array.from({ length: most + 1 }, (_, j) => `<row r="${j + 1}">${lists.map(([h, xs], i) => { const t = j ? xs[j - 1] : h; return t ? cell(`${col(i)}${j + 1}`, { s: t }, plain) : ''; }).join('')}</row>`).join('')}</sheetData>` });

  // The parts
  const parts = []; const q = (n) => `'${n.replace(/'/g, "''")}'`; const names = []; const sheetXml = [];
  made.forEach((m, i) => {
    const rel = []; const hl = m.links.map(([ref, to, text]) => (to.startsWith('#') ? `<hyperlink ref="${ref}" location="${esc(to.slice(1))}" display="${esc(text)}"/>` : (rel.push(`<Relationship Id="rId${rel.length + 1}" Type="${DOC}/hyperlink" Target="${esc(to)}" TargetMode="External"/>`), `<hyperlink ref="${ref}" r:id="rId${rel.length}"/>`)));
    sheetXml.push([`xl/worksheets/sheet${i + 1}.xml`, `${HEAD}<worksheet xmlns="${MAIN}" xmlns:r="${DOC}">${m.xml}${hl.length ? `<hyperlinks>${hl.join('')}</hyperlinks>` : ''}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>${m.hidden ? '' : '<pageSetup orientation="landscape" fitToHeight="0"/>'}</worksheet>`]);
    if (rel.length) sheetXml.push([`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, `${HEAD}<Relationships xmlns="${PKG}/relationships">${rel.join('')}</Relationships>`]);
    if (m.filter) { const [a, b] = m.filter.split(':'); const abs = (x) => x.replace(/([A-Z]+)(\d+)/, '$$$1$$$2'); names.push([`_xlnm._FilterDatabase`, i, `${q(m.name)}!${abs(a)}:${abs(b)}`, true], ['_xlnm.Print_Titles', i, `${q(m.name)}!$1:$1`, false]); }
  });
  names.sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] < b[0] ? -1 : 1));
  const over = (path, type) => `<Override PartName="/${path}" ContentType="application/vnd.openxmlformats-${type}+xml"/>`;
  parts.push(['[Content_Types].xml', `${HEAD}<Types xmlns="${PKG}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${over('xl/workbook.xml', 'officedocument.spreadsheetml.sheet.main')}${made.map((m, i) => over(`xl/worksheets/sheet${i + 1}.xml`, 'officedocument.spreadsheetml.worksheet')).join('')}${over('xl/styles.xml', 'officedocument.spreadsheetml.styles')}${over('xl/sharedStrings.xml', 'officedocument.spreadsheetml.sharedStrings')}${over('docProps/core.xml', 'package.core-properties')}</Types>`]);
  parts.push(['_rels/.rels', `${HEAD}<Relationships xmlns="${PKG}/relationships"><Relationship Id="rId1" Type="${DOC}/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="${PKG}/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`]);
  parts.push(['docProps/core.xml', `${HEAD}<cp:coreProperties xmlns:cp="${PKG}/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Mine Valuation Tool: reference data</dc:title><dc:creator>Mine Valuation Tool</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${updated}T00:00:00Z</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${updated}T00:00:00Z</dcterms:modified></cp:coreProperties>`]);
  parts.push(['xl/workbook.xml', `${HEAD}<workbook xmlns="${MAIN}" xmlns:r="${DOC}"><workbookPr defaultThemeVersion="124226"/><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="28800" windowHeight="15600" tabRatio="900"/></bookViews><sheets>${made.map((m, i) => `<sheet name="${esc(m.name)}" sheetId="${i + 1}"${m.hidden ? ' state="hidden"' : ''} r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${names.map(([n, i, ref, hide]) => `<definedName name="${n}" localSheetId="${i}"${hide ? ' hidden="1"' : ''}>${esc(ref)}</definedName>`).join('')}</definedNames><calcPr calcId="191029"/></workbook>`]);
  parts.push(['xl/_rels/workbook.xml.rels', `${HEAD}<Relationships xmlns="${PKG}/relationships">${made.map((m, i) => `<Relationship Id="rId${i + 1}" Type="${DOC}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${made.length + 1}" Type="${DOC}/styles" Target="styles.xml"/><Relationship Id="rId${made.length + 2}" Type="${DOC}/sharedStrings" Target="sharedStrings.xml"/></Relationships>`]);
  parts.push(...sheetXml, ['xl/styles.xml', st.xml()], ['xl/sharedStrings.xml', `${HEAD}<sst xmlns="${MAIN}" count="${uses}" uniqueCount="${strings.size}">${[...strings.keys()].map((s) => `<si><t${/^\s|\s$|\s\s/.test(s) ? ' xml:space="preserve"' : ''}>${esc(s)}</t></si>`).join('')}</sst>`]);
  return zip(parts, updated);
}
module.exports = { layBook, cellOf, accepts };
