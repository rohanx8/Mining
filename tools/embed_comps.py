"""Embed data/comps.json in index.html as the COMPS and EXPERTS lines. Run after tools/compile_comps.py: python3 -I tools/embed_comps.py"""
import json, re

P = 'index.html'
KEEP = ('id', 'commodity', 'kind', 'name', 'short', 'acquirer', 'ticker', 'project', 'country', 'stage', 'date', 'ev', 'nav', 'pnav', 'perUnit', 'asPaid', 'normDate',
        'studyPrice', 'studyPriceText', 'studyRate', 'defaultIn', 'outReason', 'note', 'src', 'checked')
data = json.load(open('data/comps.json', encoding='utf-8'))
recs = [{k: r[k] for k in KEEP if r.get(k) not in (None, '', [])} | {'defaultIn': r['defaultIn']} for r in data['records']]
s = open(P, encoding='utf-8').read()
js = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
line = f"const COMPS = {js(recs)};   // generated from data/comps.json by tools/embed_comps.py"
s, n = re.subn(r'^const COMPS = .*$', lambda m: line, s, count=1, flags=re.M)
assert n == 1, 'no COMPS line in index.html'
xl = f"const EXPERTS = {js(data.get('experts', []))};   // independent experts' valuations, from data/comps.json by tools/embed_comps.py"
s, n = re.subn(r'^const EXPERTS = .*$', lambda m: xl, s, count=1, flags=re.M)
if not n:   # first run: put it on the line after COMPS
    s = s.replace(line, line + '\n' + xl, 1)
open(P, 'w', encoding='utf-8').write(s)
print('embedded', len(recs), 'comparables and', len(data.get('experts', [])), 'expert valuations')
