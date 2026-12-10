"""Compile the build outcomes: final or latest capex against the estimate at the decision to build, and first production
against plan, from the page-cited records in data/research/build_outcomes/ (one object per mine; figures, documents, pages
and quotes as extracted from the data pack's announcements). Writes data/build_outcomes.json and the BUILDS line in index.html.

Which figures are compared is a choice, made here once per mine and stated in its flags: the estimate is the one at the
decision to build (FID) where the documents give it, else the study's; the outcome is the final cost, or the latest
estimate when the build was not finished or no final figure was published. A company's "on budget" statement counts as 1.0.
No figure is converted between currencies or dollar bases; each ratio compares like with like as far as the documents allow,
and the flags say where they do not.

Usage: python3 tools/compile_builds.py"""
import json, os, re
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = {}
for f in ('outcomes_li.json', 'outcomes_au_cu.json'):
    for r in json.load(open(os.path.join(ROOT, 'data', 'research', 'build_outcomes', f), encoding='utf-8')):
        RAW[r['id']] = r

DOC_DATES = {d['id']: d['date'] for d in json.load(open(os.path.join(ROOT, 'data', 'research', 'build_outcomes', 'documents.json'), encoding='utf-8'))}


def known(src):
    """The date the cited document was published, as YYYY-MM-DD: when its figure became known. None without a dated document."""
    d = DOC_DATES.get((src or {}).get('doc'))
    return datetime.strptime(d, '%d %b %Y').strftime('%Y-%m-%d') if d else None


COMMODITY = {'lithium': 'spodumene', 'gold': 'gold', 'copper': 'copper'}
SHORT = {'O01': 'Kathleen Valley', 'O02': 'Finniss', 'O03': 'Mt Holland', 'O04': 'Goulamina', 'O06': 'Koné', 'O07': 'Bellevue',
         'O08': 'Côté', 'O09': 'Greenstone', 'O10': 'Motheo', 'O11': 'Quebrada Blanca 2'}
# base: which estimate; out: which outcome (or a fixed ratio for an on-budget statement); slip: planned and actual dates.
CHOICES = {
    'O01': {'base': 'estimate', 'out': 'final', 'slip': ('planned', 'actual'),
            'flags': ['against the DFS: the documents give no FID figure', 'plant raised from 2.5 to 3 Mtpa and scope added', 'latest estimate to first production, not a final cost']},
    'O02': {'base': 'estimate', 'out': None, 'slip': ('planned', 'actual'),
            'flags': ['no final cost published', 'first concentrate against the first sale planned']},
    'O03': {'base': 'fid', 'out': 'final', 'slip': ('planned', 'actual'),
            'flags': ['Wesfarmers’ 50% share; mine, concentrator and hydroxide refinery', 'estimate in real 2021 dollars, outcome the spend since FID']},
    'O04': {'base': 'fid', 'out': None, 'slip': None,
            'flags': ['no outcome document found', 'the estimate rose 31% from the DFS before FID']},
    'O06': {'base': 'fid', 'out': 'final', 'slip': ('planned', 'actual'),
            'flags': ['build not finished', 'an oxide circuit (about US$25M) added during the build']},
    'O07': {'base': 'estimate', 'out': None, 'slip': ('planned', 'actual'),
            'flags': ['the Stage One FS: the Stage Two FS that replaced it is not in the documents', 'no final cost published']},
    'O08': {'base': 'fid', 'out': 'final', 'slip': ('planned', 'commercial'),
            'flags': ['revised budget mid-build (Aug 2022), with escalation and contingency', 'schedule: commercial production planned and announced']},
    'O09': {'base': 'fid', 'out': None, 'slip': None,
            'flags': ['no final cost published', 'first gold date not in the documents']},
    'O10': {'base': 'fid', 'out': 1.0, 'slip': ('planned', 'actual'),
            'flags': ['“on time and on budget”, with no figure']},
    'O11': {'base': 'fid', 'out': 'range', 'slip': None,
            'flags': ['sanction estimate excludes escalation (US$300–470M)', 'later guidance states no dollar basis', 'first production date not in the documents']},
}


def month(s, end=True):
    """'2024-07-31', '2024-07', '2024-H1', '2027-Q2', '2022' -> months since year 0 (a period counts at its last month)."""
    if not s:
        return None
    s = str(s).strip()
    m = re.match(r'^(\d{4})(?:-(\d{2}))?', s)
    if not m:
        return None
    y = int(m.group(1))
    if re.match(r'^\d{4}-\d{2}', s):
        return y * 12 + int(s[5:7])
    h = re.search(r'H([12])', s); q = re.search(r'Q([1-4])', s)
    if h:
        return y * 12 + (6 if h.group(1) == '1' else 12)
    if q:
        return y * 12 + int(q.group(1)) * 3
    return y * 12 + 12


def cite(o):
    return {'doc': o.get('doc'), 'page': o.get('page')} if o and o.get('doc') else None


rows = []
for oid in sorted(RAW):
    r = RAW[oid]; ch = CHOICES[oid]
    base = r.get(ch['base']) or {}
    if base.get('capex') is None:
        base = r.get('estimate') or {}
    est = base.get('capex'); ccy = base.get('currency')
    out = ch['out']; fin = r.get('final') or {}; final = None; final_lo = final_hi = None; ratio = None; final_text = fin.get('status')
    if out == 'final' and fin.get('capex') is not None and fin.get('currency') == ccy:
        final = fin['capex']; ratio = final / est
    elif out == 'range' and fin.get('capex_low') is not None:
        final_lo, final_hi = fin['capex_low'], fin['capex_high']; final = (final_lo + final_hi) / 2; ratio = final / est
    elif isinstance(out, float):
        ratio = out; final_text = 'on time and on budget, no figure'
    pl = r.get('planned') or {}; ac = r.get('actual') or {}
    slip = None; planned = pl.get('first_production'); actual = None
    if ch['slip']:
        a_key = 'first_production' if ch['slip'][1] == 'actual' else 'commercial_production'
        actual = ac.get(a_key)
        if month(planned) and month(actual):
            slip = month(actual) - month(planned)
    study = r.get('estimate') or {}
    rows.append({
        'id': oid, 'mine': SHORT[oid], 'name': r.get('mine'), 'company': r.get('company'), 'commodity': COMMODITY.get(r.get('commodity'), r.get('commodity')),
        'country': r.get('country'), 'ccy': ccy, 'est': est, 'estStage': base.get('stage') or (r.get('fid') or {}).get('stage') or ('FID' if ch['base'] == 'fid' else None),
        'estDate': base.get('date'), 'estWhat': base.get('what'), 'estSrc': cite(base),
        'study': {'stage': study.get('stage'), 'date': study.get('date'), 'capex': study.get('capex'), 'src': cite(study)} if study.get('capex') is not None and study is not base else None,
        'final': final, 'finalLow': final_lo, 'finalHigh': final_hi, 'finalStatus': final_text, 'finalDate': fin.get('date'), 'finalWhat': fin.get('what'), 'finalSrc': cite(fin),
        'ratio': round(ratio, 4) if ratio is not None else None,
        'planned': planned, 'plannedSrc': cite(pl), 'actual': actual,
        'actualSrc': cite({'doc': ac.get('doc'), 'page': ac.get('page')}) if ch['slip'] and ch['slip'][1] == 'actual' else cite({'doc': ac.get('cp_doc'), 'page': ac.get('cp_page')}),
        'slipBasis': None if not ch['slip'] else ('commercial production' if ch['slip'][1] == 'commercial' else 'first production'),
        'slip': slip, 'flags': ch['flags'], 'scope': r.get('scope_changes'), 'missing': r.get('missing'),
    })
    b = rows[-1]   # when each outcome became public: the date of the document that gives it, so a valuation at an earlier date can leave it out
    b['finalKnown'] = known(b['finalSrc']) if b['ratio'] is not None else None
    b['slipKnown'] = known(b['actualSrc']) if b['slip'] is not None else None


def q(xs, p):
    v = sorted(xs); i = (len(v) - 1) * p; lo = int(i)
    return v[lo] + (v[min(lo + 1, len(v) - 1)] - v[lo]) * (i - lo)


R = [b['ratio'] for b in rows if b['ratio'] is not None]; S = [b['slip'] for b in rows if b['slip'] is not None]
summary = {'n_ratio': len(R), 'ratio_q1': round(q(R, 0.25), 4), 'ratio_median': round(q(R, 0.5), 4), 'ratio_q3': round(q(R, 0.75), 4),
           'within_40pct': sum(1 for x in R if x <= 1.4), 'n_slip': len(S), 'slip_q1': q(S, 0.25), 'slip_median': q(S, 0.5), 'slip_q3': q(S, 0.75)}
out = {'about': __doc__.split('Usage:')[0].strip(), 'documents': 'data pack section A (Outcome_O01a ... O11b1); see manifest notes in the README', 'summary': summary, 'builds': rows}
json.dump(out, open(os.path.join(ROOT, 'data', 'build_outcomes.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

# The app's copy: what the page draws, with the citations (no quotes: they stay in data/research/).
keep = ['id', 'mine', 'name', 'company', 'commodity', 'country', 'ccy', 'est', 'estStage', 'estDate', 'estSrc', 'study', 'final', 'finalLow', 'finalHigh', 'finalStatus',
        'finalDate', 'finalSrc', 'ratio', 'planned', 'plannedSrc', 'actual', 'actualSrc', 'slipBasis', 'slip', 'flags', 'finalKnown', 'slipKnown']
line = 'const BUILDS = ' + json.dumps([{k: b[k] for k in keep} for b in rows], ensure_ascii=False, separators=(',', ':')) + ';'
docs = {d['id']: {'t': d['title'], 'd': d['date'], 'u': d['url']} for d in json.load(open(os.path.join(ROOT, 'data', 'research', 'build_outcomes', 'documents.json'), encoding='utf-8'))}
used = {s['doc'] for b in rows for s in [b['estSrc'], b['finalSrc'], b['plannedSrc'], b['actualSrc'], (b['study'] or {}).get('src')] if s and s.get('doc')}
missing_docs = sorted(used - set(docs))
if missing_docs:
    raise SystemExit(f'documents cited but not listed: {missing_docs}')
line_docs = 'const BUILD_DOCS = ' + json.dumps({k: docs[k] for k in sorted(used)}, ensure_ascii=False, separators=(',', ':')) + ';'
P = os.path.join(ROOT, 'index.html'); html = open(P, encoding='utf-8').read()
for pat, ln in ((r'^const BUILDS = .*;$', line), (r'^const BUILD_DOCS = .*;$', line_docs)):
    html, n = re.subn(pat, lambda m: ln, html, flags=re.M)
    if n != 1:
        raise SystemExit(f'expected one line matching {pat} in index.html, found {n}')
open(P, 'w', encoding='utf-8').write(html)
print(json.dumps(summary, indent=1))
for b in rows:
    print(f"{b['id']} {b['mine']:18s} {b['ccy'] or '':4s} est {b['est']} ({b['estStage']}) final {b['final']} ratio {b['ratio']} known {b['finalKnown']} slip {b['slip']} ({b['slipBasis']}) known {b['slipKnown']}")
