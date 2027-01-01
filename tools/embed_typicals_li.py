"""Write data/lithium_typicals.json into reference/typicals.json as its spodumene values (points as [study, value, page, working]).
Run after tools/compile_typicals.py: python3 -I tools/embed_typicals_li.py, then node tools/build-reference.js."""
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


d = json.load(open(os.path.join(ROOT, 'data', 'lithium_typicals.json'), encoding='utf-8'))
t = {k: {**{x: v[x] for x in ('label', 'unit', 'median', 'low', 'high', 'n', 'note')},
         'points': [[p['study'], p['value'], p['page'], p['working']] for p in v['points']]}
     for k, v in d['typicals'].items()}
put('typicals.json', spodumene=t)
print('wrote', len(t), 'lithium values to reference/typicals.json')
