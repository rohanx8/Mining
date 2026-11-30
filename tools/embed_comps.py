"""Embed data/comps.json in index.html as the COMPS line. Run after tools/compile_comps.py: python3 -I tools/embed_comps.py"""
import json, re

P = 'index.html'
KEEP = ('id', 'commodity', 'kind', 'name', 'short', 'acquirer', 'ticker', 'project', 'country', 'stage', 'date', 'ev', 'nav', 'pnav', 'perUnit',
        'studyPrice', 'studyPriceText', 'studyRate', 'defaultIn', 'outReason', 'note', 'src')
recs = [{k: r[k] for k in KEEP if r.get(k) not in (None, '')} | {'defaultIn': r['defaultIn']} for r in json.load(open('data/comps.json', encoding='utf-8'))['records']]
s = open(P, encoding='utf-8').read()
line = f"const COMPS = {json.dumps(recs, ensure_ascii=False, separators=(',', ':'))};   // generated from data/comps.json by tools/embed_comps.py"
s, n = re.subn(r'^const COMPS = .*$', lambda m: line, s, count=1, flags=re.M)
assert n == 1, 'no COMPS line in index.html'
open(P, 'w', encoding='utf-8').write(s)
print('embedded', len(recs), 'comparables')
