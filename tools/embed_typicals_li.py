"""Embed data/lithium_typicals.json in index.html as const LI_TYPICALS (points as [study, value, page, working]).
Run after tools/compile_typicals.py: python3 -I tools/embed_typicals_li.py"""
import json, re

P = 'index.html'
s = open(P, encoding='utf-8').read()
d = json.load(open('data/lithium_typicals.json', encoding='utf-8'))
t = {k: {**{x: v[x] for x in ('label', 'unit', 'median', 'low', 'high', 'n', 'note')},
         'points': [[p['study'], p['value'], p['page'], p['working']] for p in v['points']]}
     for k, v in d['typicals'].items()}
s, n = re.subn(r"^const LI_TYPICALS = .*$", lambda m: f"const LI_TYPICALS = {json.dumps(t, ensure_ascii=False, separators=(',', ':'))};", s, count=1, flags=re.M)
assert n == 1, n
open(P, 'w', encoding='utf-8').write(s)
print('embedded', len(t), 'lithium values')
