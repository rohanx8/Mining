"""Write data/gold_typicals.json and data/copper_typicals.json into reference/typicals.json (gold, copper and their studies' names
in sources), in the same shape as the lithium values. Run after tools/compile_typicals_au_cu.py: python3 -I tools/embed_typicals_au_cu.py,
then node tools/build-reference.js."""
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



def table(path):
    d = json.load(open(os.path.join(ROOT, path), encoding='utf-8'))
    t = {k: {**{x: v[x] for x in ('label', 'unit', 'median', 'low', 'high', 'n', 'note')}, 'points': [[p['study'], p['value'], p['page'], p['working']] for p in v['points']]} for k, v in d['typicals'].items()}
    return t, d['studies']


gold, gs = table('data/gold_typicals.json')
copper, cs = table('data/copper_typicals.json')
names = {k: {'source': v, 'url': ''} for k, v in {**gs, **cs}.items()}
sources = json.load(open(os.path.join(ROOT, 'reference', 'typicals.json'), encoding='utf-8'))['sources']
put('typicals.json', gold=gold, copper=copper, sources={**sources, **names})
print('wrote', len(gold), 'gold and', len(copper), 'copper values to reference/typicals.json')
