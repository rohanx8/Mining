"""Write data/comps.json into reference/comps.json (comps and experts). Run after tools/compile_comps.py: python3 -I tools/embed_comps.py,
then node tools/build-reference.js to lay the file out and update the index."""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def put(file, **keys):
    """Writes these keys into a reference file, keeping the rest. Then run: node tools/build-reference.js"""
    p = os.path.join(ROOT, 'reference', file)
    o = json.load(open(p, encoding='utf-8'))
    for k, v in keys.items():
        if k not in o:
            raise SystemExit(f'reference/{file} has no "{k}"')
        o[k] = v
    open(p, 'w', encoding='utf-8').write(json.dumps(o, ensure_ascii=False, indent=1) + '\n')


KEEP = ('id', 'commodity', 'kind', 'name', 'short', 'acquirer', 'ticker', 'project', 'country', 'stage', 'date', 'ev', 'nav', 'pnav', 'perUnit', 'asPaid', 'normDate',
        'studyPrice', 'studyPriceText', 'studyRate', 'defaultIn', 'outReason', 'note', 'src', 'checked')
data = json.load(open(os.path.join(ROOT, 'data', 'comps.json'), encoding='utf-8'))
recs = [{k: r[k] for k in KEEP if r.get(k) not in (None, '', [])} | {'defaultIn': r['defaultIn']} for r in data['records']]
put('comps.json', comps=recs, experts=data.get('experts', []))
print('wrote', len(recs), 'comparables and', len(data.get('experts', [])), 'expert valuations to reference/comps.json')
