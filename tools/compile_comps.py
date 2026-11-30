"""Compile the benchmarking data behind the Comps tab: listed developers (trading peers), takeovers, and deals priced
per unit of resource. Read from data/research (web-search results, November 2026; each figure keeps the URL and quote
the search returned, not a page read) and, for the Alta Copper and SolGold deals, from *What Drives Mining Project
Value* (Ren and Patel, Nov 2026). Writes data/comps.json. Run: python3 -I tools/compile_comps.py

Definitions, as in the research files:
  EV  = market cap - cash + debt, in US$ at the FX the research used
  NAV = the study's post-tax NPV x the company's ownership, in US$, at the study's own price deck and discount rate
  P/NAV = EV / NAV (takeovers: the offer's EV, or its equity value where stated, / NAV)
  per unit = deal value / contained resource (lithium: t LCE; copper: lb copper equivalent; gold: oz)
Records with defaultIn false stay in the table but out of the ranges until you tick them, each with its reason."""
import json, re

R = 'data/research/'
li = json.load(open(R + 'lithium_pnav.json'))
au_m = json.load(open(R + 'gold_market_fiscal.json'))
au_p = json.load(open(R + 'gold_pnav.json'))
cu = json.load(open(R + 'copper_pnav.json'))
dd = json.load(open(R + 'rates_deals_decks.json'))
FX = {'AUD': au_m['fx']['AUDUSD']['v'], 'CAD': au_m['fx']['CADUSD'].get('v') or au_m['fx']['CADUSD']['derived_v'], 'USD': 1.0}
CCY = {'A$': 'AUD', 'C$': 'CAD', 'US$': 'USD', 'AUD': 'AUD', 'CAD': 'CAD', 'USD': 'USD'}
FRAMEWORK = 'What Drives Mining Project Value (Ren and Patel, Nov 2026), p. on copper deals'
recs = []


def src(*pairs):
    return [{'what': w, 'url': u} for w, u in pairs if u]


SHORT = {'Latin Resources': 'Latin', 'Leo Lithium': 'Leo', 'Liontown Resources': 'Liontown', 'Alta Copper': 'Alta', 'SolGold': 'SolGold'}


def add(**r):
    r.setdefault('defaultIn', True); r.setdefault('outReason', ''); r.setdefault('note', '')
    # A short chart label: the ticker without its exchange, or a short name for unlisted targets.
    t = (r.get('ticker') or '').split(':')[-1].strip().split(' ')[0]
    r['short'] = t if t and r['kind'] != 'deal' else SHORT.get(r['name'], r['name'].split(' ')[0])
    # Dates as YYYY, YYYY-MM or YYYY-MM-DD only; anything vaguer becomes undated.
    d = r.get('date')
    r['date'] = d if d and re.fullmatch(r'\d{4}(-\d{2}){0,2}', d) else None
    for k in ('ev', 'nav', 'pnav', 'perUnit', 'studyPrice'):
        if r.get(k) is not None:
            r[k] = round(r[k], 4 if k in ('pnav', 'perUnit') else 1)
    recs.append(r)


# ---------- Lithium: listed developers ----------
LI = {   # ticker -> (display name, project, country, stage, defaultIn, reason)
    'WC8': ('Wildcat Resources', 'Tabba Tabba', 'Australia', 'fs', True, ''),
    'GL1': ('Global Lithium', 'Manna', 'Australia', 'fs', False, 'Under a cash takeover offer: trades at the offer price'),
    'A11 / ALL': ('Atlantic Lithium', 'Ewoyaa', 'Ghana', 'fs', False, 'Under a takeover offer: trades at the offer price'),
    'PMET / PMT': ('PMET Resources', 'Shaakichiuwaanaan', 'Canada', 'fs', True, ''),
    'CRE': ('Critical Elements', 'Rose', 'Canada', 'fs', True, ''),
    'DLI': ('Delta Lithium', 'Mt Ida', 'Australia', 'scoping', False, 'Scoping study only'),
    'LTH': ('Lithium Ionic', 'Bandeira', 'Brazil', 'fs', True, ''),
    'ATLX': ('Atlas Lithium', 'Neves', 'Brazil', 'fs', True, ''),
}
# The long-term price each lithium study used, shortened from the research wording (lt_price) for the table.
LI_PRICE = {'WC8': 'US$1,500/t SC6 FOB', 'GL1': 'US$1,510/t SC5.5, life of mine', 'A11 / ALL': 'US$1,587/t FOB Ghana, life of mine', 'PMET / PMT': 'US$1,788/t SC5.5 FOB Quebec',
            'CRE': 'US$2,162/t chemical grade, life of mine', 'LTH': 'Fastmarkets long-term forecast (wording unclear: verify)'}
for c in li['companies']:
    if c['ticker'] not in LI or c.get('p_nav') is None:
        continue
    name, proj, country, stage, din, why = LI[c['ticker']]
    n = c['npv']; sp = c.get('share_price') or {}
    add(id='li-' + c['ticker'].split(' ')[0].lower(), commodity='spodumene', kind='trading', name=name, ticker=c['ticker'].split(' /')[0], project=proj,
        country=country, stage=stage, stageText=c['stage'][:60], date=(sp.get('date') or '')[:10] or None,
        ev=c['ev_usd_M'], nav=c['npv_attr_usd_M'], pnav=c['p_nav'], studyPriceText=LI_PRICE.get(c['ticker']), studyRate=n.get('rate_pct'),
        defaultIn=din, outReason=why, src=src(('NPV', n.get('url')), ('Share price', sp.get('url')), ('Cash', (c.get('cash_M') or {}).get('url'))))
# Lithium takeovers (the research computed EV at the offer over attributable NAV)
for c in li['companies']:
    dp = c.get('deal_price_check')
    if not dp:
        continue
    t = c['ticker'].split(' ')[0]
    who = {'GL1': ('Titan Australia Mining', 'Global Lithium', 'Manna', 'Australia', '2026-09'), 'A11': ('Huayou', 'Atlantic Lithium', 'Ewoyaa', 'Ghana', '2026')}[t]
    oq = dp['offer_equity_M']
    add(id='li-tk-' + t.lower(), commodity='spodumene', kind='takeover', name=who[1], acquirer=who[0], ticker=c['ticker'].split(' /')[0], project=who[2], country=who[3],
        stage='fs', stageText='DFS', date=who[4], ev=dp['p_nav_at_offer'] * c['npv_attr_usd_M'], nav=c['npv_attr_usd_M'], pnav=dp['p_nav_at_offer'],
        note=f"Offer equity {oq['currency']} {oq['v']}M; EV at the offer over attributable NAV", src=src(('Offer', oq.get('url')), ('NPV', c['npv'].get('url'))))

# ---------- Gold: listed developers (EV from market cap, cash and debt; NAV from the study NPV and ownership) ----------
AU = {   # ticker -> (display, project, country, stage, defaultIn, reason)
    'ASX: STN': ('Saturn Metals', 'Apollo Hill', 'Australia', 'pfs', True, ''),
    'ASX: AAR': ('Astral Resources', 'Mandilla', 'Australia', 'pfs', True, ''),
    'ASX: TCG': ('Turaco Gold', 'Afema', "Côte d'Ivoire", 'pfs', True, ''),
    'TSX: FF': ('First Mining Gold', 'Springpole', 'Canada', 'pfs', True, ''),
    'TSX: TLG': ('Troilus Mining', 'Troilus', 'Canada', 'fs', True, ''),
}
pn = {c['company'].split(' (')[0]: c for c in au_p['companies']}   # the two files write some tickers differently: match on the company
v = lambda d, k: (d.get(k) or {}).get('v') if isinstance(d.get(k), dict) else d.get(k)
for c in au_m['gold_companies']:
    if c['ticker'] not in AU:
        continue
    name, proj, country, stage, din, why = AU[c['ticker']]
    p = pn[c['company'].split(' (')[0]]; n = p['npv']
    ccy = (c.get('market_cap_M') or {}).get('currency') or (c.get('share_price') or {}).get('currency')
    mc = v(c, 'market_cap_M')
    if mc is None:   # no stated market cap: the share price times the shares on issue
        mc = v(c, 'share_price') * v(c, 'shares_M')
    ev = (mc - (v(c, 'cash_M') or 0) + (v(c, 'debt_M') or 0)) * FX[ccy]
    own = next((x for x in (v(c, 'ownership_pct'), v(p, 'ownership_pct')) if x is not None), 100) / 100   # the market file first, as the research did
    ncc = CCY[n['currency']]; nav = n['v'] * own * FX[ncc]
    price = n.get('gold_price'); price_usd = price * FX[ncc] if price else None   # A$ studies quote A$/oz
    add(id='au-' + c['ticker'].split(': ')[1].split(' ')[0].lower(), commodity='gold', kind='trading', name=name, ticker=c['ticker'].split(' (')[0], project=proj,
        country=country, stage=stage, stageText=(p.get('stage') or '')[:60], date=((c.get('market_cap_M') or {}).get('date') or (c.get('share_price') or {}).get('date') or '')[:10] or None,
        ev=ev, nav=nav, pnav=ev / nav, studyPrice=price_usd, studyPriceText=f"{n['currency']}{price:,}/oz" if price else None, studyRate=n.get('rate_pct'),
        defaultIn=din, outReason=why, note=f'EV {ccy} {mc:,.1f}M cap less cash plus debt, x {FX[ccy]}; NAV {n["currency"]}{n["v"]:,}M x {own:.0%} ownership',
        src=src(('NPV', n.get('url')), ('Market cap', (c.get('market_cap_M') or {}).get('url')), ('Cash', (c.get('cash_M') or {}).get('url'))))
aus = [x for x in au_p['summary']['indicative_equity_to_npv'] if x['company'].startswith('Ausgold')][0]
add(id='au-tk-auc', commodity='gold', kind='takeover', name='Ausgold', acquirer='OceanaGold', ticker='ASX: AUC', project='Katanning', country='Australia',
    stage='fs', stageText='DFS (updated Dec 2025)', date='2026-08', ev=None, nav=1028 * FX['AUD'], pnav=aus['v'],
    note='Offer equity value A$776M at announcement over the A$1,028M NPV5 at A$4,300/oz (equity basis, not EV)',
    src=src(('Offer', 'https://oceanagold.com/news/oceanagold-announces-acquisition-of-ausgold'), ('NPV', pn['Ausgold Ltd']['npv'].get('url'))))

# ---------- Copper: listed developers and deals ----------
CU = {
    'ASX: HCH; TSXV: HCH': ('Hot Chili', 'Costa Fuego', 'Chile', 'pfs'),
    'TSXV: LA': ('Los Andes Copper', 'Vizcachitas', 'Chile', 'pfs'),
    'TSXV: HI': ('Highland Copper', 'Copperwood', 'United States', 'fs'),
    'TSX: WRN; NYSE American: WRN': ('Western Copper and Gold', 'Casino', 'Canada', 'fs'),
    'ASX: CVV': ('Caravel Minerals', 'Caravel', 'Australia', 'pfs'),
}
for c in cu['companies']:
    n = c['npv']; sp = c.get('share_price') or {}
    if c['ticker'] in CU:
        name, proj, country, stage = CU[c['ticker']]
        add(id='cu-' + c['ticker'].split(': ')[1].split(';')[0].lower(), commodity='copper', kind='trading', name=name, ticker=c['ticker'].split(';')[0], project=proj,
            country=country, stage=stage, stageText=(c.get('stage') or '')[:60], date=(sp.get('date') or '')[:10] or None,
            ev=c['ev_usd_M'], nav=c['npv_attr_usd_M'], pnav=c['p_nav'], studyPrice=n.get('copper_price'), studyPriceText=f"US${n['copper_price']}/lb" if n.get('copper_price') else None,
            studyRate=n.get('rate_pct'), note='Caravel: pre-tax NPV' if 'CVV' in c['ticker'] else '', src=src(('NPV', n.get('url')), ('Share price', sp.get('url'))))
    elif 'SOLG' in c['ticker'] or 'NWC' in c['ticker']:
        sol = 'SOLG' in c['ticker']
        add(id='cu-tk-' + ('solg' if sol else 'nwc'), commodity='copper', kind='takeover', name='SolGold' if sol else 'New World Resources',
            acquirer='Jiangxi Copper' if sol else 'Central Asia Metals', ticker=c['ticker'].split(' (')[0], project='Cascabel' if sol else 'Antler',
            country='Ecuador' if sol else 'United States', stage='pfs', stageText='PFS', date='2026-03' if sol else '2025-05',
            ev=c['ev_usd_M'], nav=c['npv_attr_usd_M'], pnav=c['p_nav'], studyPrice=n.get('copper_price'), studyRate=n.get('rate_pct'),
            note='Scheme effective 4 Mar 2026 at 28p a share' if sol else 'Agreed at A$0.05 a share (announced May 2025)', src=src(('Deal', sp.get('url')), ('NPV', n.get('url'))))
add(id='cu-tk-alta', commodity='copper', kind='takeover', name='Alta Copper', acquirer='Fortescue', ticker='TSX: ATCU', project='Cañariaco', country='Peru',
    stage='scoping', stageText='PEA', date='2026', ev=101, nav=None, pnav=0.04, note='Equity value US$101M, about 0.04x its PEA NPV', src=[{'what': FRAMEWORK, 'url': ''}])
add(id='cu-dl-alta', commodity='copper', kind='deal', name='Alta Copper', acquirer='Fortescue', project='Cañariaco (2.0 Bt)', country='Peru', stage='scoping', date='2026',
    ev=101, perUnit=0.006, perUnitText='0.6¢/lb CuEq', note='Equity value over contained copper equivalent', src=[{'what': FRAMEWORK, 'url': ''}])
add(id='cu-dl-solg', commodity='copper', kind='deal', name='SolGold', acquirer='Jiangxi Copper', project='Cascabel (3.6 Bt)', country='Ecuador', stage='pfs', date='2026-03',
    ev=1200, perUnit=0.030, perUnitText='3.0¢/lb CuEq', note='Equity value over contained copper equivalent', src=[{'what': FRAMEWORK, 'url': ''}])

# ---------- Lithium deals per tonne of LCE ----------
for x in dd['deals']:
    if not x.get('usd_per_unit'):
        continue
    t = x['target']; failed = 'Liontown' in t
    add(id='li-dl-' + t.split(' ')[0].lower(), commodity='spodumene', kind='deal', name=t.split(' (')[0], acquirer=x['acquirer'].split(' (')[0], project=(x.get('project') or '').split(',')[0] or None,
        country={'Latin Resources': 'Brazil', 'Leo Lithium': 'Mali', 'Liontown Resources': 'Australia'}[t.split(' (')[0]],
        stage={'Latin Resources': None, 'Leo Lithium': 'build', 'Liontown Resources': 'build'}[t.split(' (')[0]], date=x.get('date'),
        ev=x.get('consideration_usd_M'), perUnit=x['usd_per_unit'], perUnitText=f"US${x['usd_per_unit']:,.0f}/t LCE", res=x.get('resource_units'),
        defaultIn=not failed, outReason='Failed bid at the 2023 price peak' if failed else '', note=(x.get('multiple_basis') or '')[:220], src=src(('Deal', x.get('url'))))

out = {'about': __doc__.strip(), 'fx': FX, 'records': recs}
json.dump(out, open('data/comps.json', 'w'), indent=1, ensure_ascii=False)
for k in ('trading', 'takeover', 'deal'):
    for c in ('spodumene', 'gold', 'copper'):
        rs = [r for r in recs if r['kind'] == k and r['commodity'] == c]
        print(f'{k:9s} {c:9s} n={len(rs)} in={sum(r["defaultIn"] for r in rs)}', [(r['name'], r.get('pnav') if k != 'deal' else r.get('perUnit')) for r in rs])
