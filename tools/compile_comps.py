"""Compile the benchmarking data behind the Comps tab: listed developers (trading peers), takeovers, and deals priced
per unit of resource. Read from data/research (web-search results, November 2026; each figure keeps the URL and quote
the search returned, not a page read), from data/research/filings (facts read from the deal documents and company
filings, each with its page), from data/research/comps_web_dec2026.json (twelve rows and one replacement from company
releases, filings and press coverage, December 2026, each with its sources) and, for the Alta Copper and SolGold deals,
from *What Drives Mining Project Value* (Ren and Patel, Nov 2026). Writes data/comps.json, the working behind
the Comparables sheet of reference/reference-data.xlsx. The page reads the workbook, not this file: a change here has to be made
there too. Run: python3 -I tools/compile_comps.py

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
# PEER_FX: every trading peer converts at these rates (Xe, 26 Nov 2026), the date of the share prices. The research converted the
# lithium and copper peers at rates it took from company documents (A$1 = US$0.7199 from Atlantic's May 2026 offer, C$1 = US$0.73
# or 0.7175), which put their EVs in US$ up to 9% high and moved P/NAV wherever the NPV is in another currency.
FRAMEWORK = 'What Drives Mining Project Value (Ren and Patel, Nov 2026), p. on copper deals'
recs = []


def src(*pairs):
    return [{'what': w, 'url': u} for w, u in pairs if u]


SHORT = {'Latin Resources': 'Latin', 'Leo Lithium': 'Leo', 'Liontown Resources': 'Liontown', 'Alta Copper': 'Alta', 'SolGold': 'SolGold'}


def add(**r):
    r.setdefault('defaultIn', True); r.setdefault('outReason', ''); r.setdefault('note', '')
    # A short chart label: the ticker without its exchange, or a short name for unlisted targets.
    t = (r.get('ticker') or '').split(':')[-1].strip().split(' ')[0]
    r['short'] = r.get('short') or (t if t and r['kind'] != 'deal' else SHORT.get(r['name'], r['name'].split(' ')[0]))
    # Dates as YYYY, YYYY-MM or YYYY-MM-DD only; anything vaguer becomes undated.
    d = r.get('date')
    r['date'] = d if d and re.fullmatch(r'\d{4}(-\d{2}){0,2}', d) else None
    for k in ('ev', 'nav', 'pnav', 'perUnit', 'studyPrice'):
        if r.get(k) is not None:   # copper decks are quoted to the cent a pound (US$3.68/lb), so their price keeps two places
            r[k] = round(r[k], 4 if k in ('pnav', 'perUnit') else 2 if k == 'studyPrice' and r['commodity'] == 'copper' else 1)
    recs.append(r)


# ---------- Lithium: listed developers ----------
LI = {   # ticker -> (display name, project, country, stage, defaultIn, reason)
    'WC8': ('Wildcat Resources', 'Tabba Tabba', 'Australia', 'fs', True, ''),
    'GL1': ('Global Lithium', 'Manna', 'Australia', 'fs', False, 'Under offer: a cash takeover offer, so it trades at the offer price'),
    'A11 / ALL': ('Atlantic Lithium', 'Ewoyaa', 'Ghana', 'fs', False, 'Under offer: a takeover offer, so it trades at the offer price'),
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
    el = c['ev_local_M']; ecc = CCY[el['currency']]; ncc = CCY[n['currency']]; own = c['ownership_used_in_calc_pct']['v'] / 100
    ev, nav = el['v'] * FX[ecc], n['v'] * own * FX[ncc]   # at the page's rates, not the research's (see PEER_FX)
    add(id='li-' + c['ticker'].split(' ')[0].lower(), commodity='spodumene', kind='trading', name=name, ticker=c['ticker'].split(' /')[0], project=proj,
        country=country, stage=stage, stageText=c['stage'][:60], date=(sp.get('date') or '')[:10] or None,
        ev=ev, nav=nav, pnav=ev / nav, studyPriceText=LI_PRICE.get(c['ticker']), studyRate=n.get('rate_pct'),
        note=f"EV {el['currency']} {el['v']:,.1f}M (market cap less cash plus debt){f', x {FX[ecc]}' if ecc != 'USD' else ''}; NAV {n['currency']} {n['v']:,}M x {own * 100:g}% ownership{f', x {FX[ncc]}' if ncc != 'USD' else ''}",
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
        ecc = CCY[(c.get('market_cap_M') or {}).get('currency') or 'US$']; ncc = CCY[n['currency']]; own = c['npv_attr_usd_M'] / (n['v'] * c['fx_to_usd']['v'] if ncc != 'USD' else n['v'])
        el = c['ev_usd_M'] / (c['fx_to_usd']['v'] if ecc != 'USD' else 1)
        ev, nav = el * FX[ecc], n['v'] * own * FX[ncc]   # at the page's rates (see PEER_FX); the filings block reworks four of these
        add(id='cu-' + c['ticker'].split(': ')[1].split(';')[0].lower(), commodity='copper', kind='trading', name=name, ticker=c['ticker'].split(';')[0], project=proj,
            country=country, stage=stage, stageText=(c.get('stage') or '')[:60], date=(sp.get('date') or '')[:10] or None,
            ev=ev, nav=nav, pnav=ev / nav, studyPrice=n.get('copper_price'), studyPriceText=f"US${n['copper_price']}/lb" if n.get('copper_price') else None,
            studyRate=n.get('rate_pct'), note=f"EV {ecc} {el:,.1f}M (market cap less cash plus debt){f', x {FX[ecc]}' if ecc != 'USD' else ''}; NAV {n['currency']}{n['v']:,}M x {own * 100:g}% ownership{f', x {FX[ncc]}' if ncc != 'USD' else ''}", src=src(('NPV', n.get('url')), ('Share price', sp.get('url'))))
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
        defaultIn=not failed, outReason='Failed bid: made at the 2023 price peak' if failed else '', note=(x.get('multiple_basis') or '')[:220], src=src(('Deal', x.get('url'))))

# ---------- From the filings: page-cited facts read from the documents the collectors downloaded (data/research/filings) ----------
F = R + 'filings/'
DOCS = json.load(open(F + 'documents.json'))
DOC_LABEL = [   # file-name prefix -> the label in the source column
    ('Deal_T01_GlobalLithium_Titan_SID', 'Global Lithium SID release'), ('Deal_T01_GlobalLithium_Titan_SchemeBooklet', 'Global Lithium scheme booklet'),
    ('Deal_T02_AtlanticLithium_Huayou_SID', 'Atlantic Lithium SID release'), ('Deal_T02_AtlanticLithium_Huayou_SchemeBooklet', 'Atlantic Lithium scheme booklet'),
    ('Deal_T03_Ausgold_OceanaGold_SID', 'Ausgold SID release'), ('Deal_T03_Ausgold_OceanaGold_SchemeBooklet', 'Ausgold scheme booklet'),
    ('Deal_T04_Perseus_Predictive_BindingOffer', 'Perseus offer release'), ('Deal_T04_Perseus_Predictive_Withdrawal', 'Perseus termination release'),
    ('Deal_T04_Robex_Predictive_InfoCircular', 'Robex circular'),
    ('Comps_WC8_Quarterly', 'Wildcat quarterly (Sep 2026)'), ('Comps_WC8_Shares', 'Wildcat Appendix 2A (Nov 2026)'), ('Comps_WC8_Study', 'Tabba Tabba DFS (Oct 2026)'),
    ('Comps_PMET', 'PMET statements and MD&A (Sep 2026)'), ('Comps_DLI_Quarterly', 'Delta quarterly (Sep 2026)'), ('Comps_DLI_Resource', 'Delta annual report 2026'),
    ('Comps_AAR_Quarterly', 'Astral quarterly (Sep 2026)'), ('Comps_AAR_Shares', 'Astral Appendix 2A (Nov 2026)'), ('Comps_STN', 'Saturn quarterly (Sep 2026)'),
    ('Comps_TCG_Quarterly', 'Turaco quarterly (Sep 2026)'), ('Comps_TCG_Shares', 'Turaco Appendix 2A (Nov 2026)'), ('Comps_HCH_Quarterly', 'Hot Chili quarterly (Sep 2026)'),
    ('Comps_HCH_Resource', 'Hot Chili annual report 2026'), ('Comps_CVV_Quarterly', 'Caravel quarterly (Sep 2026)'), ('Comps_CVV_Resource', 'Caravel annual report 2026'),
    ('Comps_WRN_Quarterly_WesternCopperGold_FS', 'Western Copper statements (Sep 2026)'), ('Comps_WRN_Quarterly_WesternCopperGold_MDA', 'Western Copper MD&A (Sep 2026)')]


def doc_of(s):
    """The document a citation names: the extraction files give the file name, sometimes with a note after it; the
    script may name one by the start of its file name, which must then fit only one document (or the parts of one)."""
    for f, d in DOCS.items():
        if s and s.startswith(f[:-4].split('_part')[0]):
            return f, d
    m = {d['url']: (f, d) for f, d in DOCS.items() if s and f.startswith(s)}
    if len(m) == 1:
        return next(iter(m.values()))
    raise KeyError(s)


def link(u):   # the page links https only; the London Stock Exchange serves its RNS PDFs over https too (not fetched from here)
    return u.replace('http://www.rns-pdf.londonstockexchange.com/', 'https://www.rns-pdf.londonstockexchange.com/', 1)


def cite(s, page, extra=''):
    f, d = doc_of(s)
    return {'what': f"{next((l for p, l in DOC_LABEL if f.startswith(p)), d['title'][:60])} p{page}{extra}", 'url': link(d['url'])}


au_deals = {x['id']: x for x in json.load(open(F + 'deals_au.json'))}
T03 = au_deals['T03']; BK3 = 'Deal_T03_Ausgold_OceanaGold_SchemeBooklet_Oct2026'; SID3 = 'Deal_T03_Ausgold_OceanaGold_SID_Aug2026'
# Gold deals per ounce: the 23 Australian transactions MinVal selected for the Ausgold expert's report (Appendix B), each
# normalised by MinVal to the gold price on 17 Aug 2026. Names shortened; the printed target is kept in the note.
AU_DEAL_NAME = {'Andy Well Mining Pty Ltd': 'Andy Well', 'Citadel Project': 'Citadel (32%)', 'Sandstone Operations Pty Ltd': 'Sandstone (Middle Island)',
                'Glenburgh and Egerton Gold Projects': 'Glenburgh and Egerton', 'Rights of Eastern Montague Project': 'Eastern Montague',
                'Central Tanami Project 50%': 'Central Tanami (50%)', 'Laverton Project': 'Laverton (Focus Minerals)', 'Bullabulling Gold Pty Ltd': 'Bullabulling',
                'Millennium Minerals Ltd': 'Millennium Minerals'}
SHORT.update({'Dacian Gold (80.08%)': 'Dacian 80%', 'Dacian Gold (19.92%)': 'Dacian 20%', 'Eastern Montague': 'E Montague', 'Central Tanami (50%)': 'C Tanami',
              'DC Mines': 'DC Mines', 'Glenburgh and Egerton': 'Glenburgh', 'Sandstone (Middle Island)': 'Sandstone', 'Laverton (Focus Minerals)': 'Laverton'})


def plain(n):   # a company name without its exchange code or legal suffix
    n = re.sub(r'\s*\((?:ASX|TSXV|TSX)[^)]*\)', '', n).strip()
    return re.sub(r'\s+(Pty Ltd|Pty Limited|Limited|Ltd|NL|Plc|Corp\.|Corporation|Inc\.)$', '', n).strip()


for r in T03['comparable_transactions']:
    if not r['source_table'].startswith('MinVal'):
        continue
    d, m, y = r['date'].split('/')
    head = r['target'].split(' (')[0]
    share = re.search(r'\((?:relevant interest of |remaining )([\d.]+)%\)', r['target'])
    name = AU_DEAL_NAME.get(head) or (f'{plain(head)} ({share.group(1)}%)' if share else plain(head))
    acq = plain(r['acquirer']).replace('Rio Tinto Exploration Pty Limited', 'Rio Tinto')
    oz = r['resource_oz_as_printed']
    add(id='au-dl-' + re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-'), commodity='gold', kind='deal', name=name, acquirer=acq, project=r['project'],
        country='Australia', stage=None, stageText='Non-operating, with a resource', date=f'{y}-{int(m):02d}-{int(d):02d}',
        ev=r['value'] * FX['AUD'], perUnit=r['multiple_normalised'] * FX['AUD'], res=oz / 1e6,
        asPaid=r['multiple'] * FX['AUD'], normDate='2026-08-17',
        perUnitText=f"A${r['multiple_normalised']:,.0f}/oz at Aug 2026 gold; A${r['multiple']:,.0f}/oz as paid",
        note=(f"{r['target']}: A${r['value']:,.2f}M for {oz / 1e6:.2f} Moz of resources and reserves ({r['interest_pct']:g}% interest, as printed). "
              f"MinVal's multiple normalised to the gold price on 17 Aug 2026 (x{r['normalisation_ratio']}); converted at A$1 = US${FX['AUD']}"),
        src=[cite(BK3, r['page'], ', MinVal Appendix B')])

# Ausgold, checked against the deal documents: fully diluted equity at the offer less cash (no debt), over the DFS NPV.
eq3 = T03['implied_equity_value']['v']; cash3 = T03['cash_debt']['cash']; npv3 = 1028   # DFS NPV5 A$1,028M (A$1.03 billion in the booklet)
recs[:] = [x for x in recs if x['id'] != 'au-tk-auc']
add(id='au-tk-auc', commodity='gold', kind='takeover', name='Ausgold', acquirer='OceanaGold', ticker='ASX: AUC', project='Katanning', country='Australia',
    stage='fs', stageText='DFS (updated Dec 2025)', date='2026-08-17', ev=(eq3 - cash3) * FX['AUD'], nav=npv3 * FX['AUD'], pnav=(eq3 - cash3) / npv3,
    studyPrice=4300 * FX['AUD'], studyPriceText='A$4,300/oz', studyRate=5,
    note=(f'A$1.36 a share (0.03365 OceanaGold shares, or cash from a A$194M pool): A${eq3:,.0f}M fully diluted, less A${cash3}M cash at 31 Aug 2026 and no debt, '
          f'over the DFS NPV5 of A${npv3:,}M at A$4,300/oz. The expert (Lonergan Edwards) valued Ausgold at A$1.25 to 1.46 a share'),
    src=[cite(SID3, 1), cite(BK3, 43), cite(BK3, 277)])
# Perseus's binding offer for Predictive (Bankan, Guinea), terminated two weeks later: kept for reference, out of the ranges.
P4 = au_deals['T04-Perseus']; OF4 = 'Deal_T04_Perseus_Predictive_BindingOffer_Dec2025'; RC4 = 'Deal_T04_Robex_Predictive_InfoCircular_Dec2025'
sh4 = P4['shares_m']['v']; eq4 = P4['consideration']['per_share'] * sh4; cash4 = P4['cash_debt']['cash']; npv4 = P4['target_study']['npv']
add(id='au-tk-pdi', commodity='gold', kind='takeover', name='Predictive Discovery', acquirer='Perseus Mining', ticker='ASX: PDI', project='Bankan', country='Guinea',
    stage='fs', stageText='DFS (Jun 2025)', date='2025-12-03', ev=(eq4 - cash4) * FX['AUD'], nav=npv4, pnav=(eq4 - cash4) * FX['AUD'] / npv4,
    studyPrice=2400, studyPriceText='US$2,400/oz, real', studyRate=5, defaultIn=False, outReason='Offer terminated: a binding offer, ended on 16 Dec 2025, not a price paid',
    note=(f'0.1360 Perseus shares a share, A$0.778 at announcement, on {sh4:,.0f}M shares: A${eq4:,.0f}M, less A${cash4:.1f}M cash at 30 Jun 2025 and no debt, '
          f'over the DFS NPV5 of US${npv4:,}M at US$2,400/oz. Perseus already held 17.8%'),
    src=[cite(OF4, 1), cite(RC4, 301), cite(RC4, 409), cite(RC4, 342)])

# ---------- Lithium: Global Lithium (T01, Manna) and Atlantic Lithium (T02, Ewoyaa), from the scheme booklets ----------
li_deals = {x['id']: x for x in json.load(open(F + 'deals_li.json'))}
T01, T02 = li_deals['T01'], li_deals['T02']
SID1 = 'Deal_T01_GlobalLithium_Titan_SID_Sep2026'; BK1 = 'Deal_T01_GlobalLithium_Titan_SchemeBooklet_Nov2026'
SID2 = 'Deal_T02_AtlanticLithium_Huayou_SID_May2026'; BK2 = 'Deal_T02_AtlanticLithium_Huayou_SchemeBooklet_Nov2026'
LCE = 2.473   # t of lithium carbonate per t of Li2O, as the page's LCE_PER_LI2O
# Deals per tonne: SRK's seven Western Australian transactions with resources (T01, Appendix A), normalised by SRK to the October 2026
# lithium carbonate price. Implied value: as printed for Manna 2022, otherwise SRK's raw multiple x the Li2O acquired.
LI_SRK = {   # date -> (name, acquirer, project, chart label)
    '2016-10-05': ('Dakota Minerals', 'Pilbara Minerals', 'Lynas Find', 'Lynas Find'), '2017-09-11': ('Kidman Resources', 'SQM', 'Mt Holland', 'Mt Holland 17'),
    '2018-12-14': ('Mineral Resources', 'Albemarle', 'Wodgina', 'Wodgina 18'), '2018-12-21': ('Neometals', 'Investor group', 'Mt Marion', 'Mt Marion 18'),
    '2019-05-23': ('Kidman Resources', 'Wesfarmers', 'Kidman (Mt Holland)', 'Kidman 19'), '2022-10-25': ('Breaker Resources', 'Global Lithium', 'Manna (20%)', 'Manna 22'),
    '2025-11-11': ('Mineral Resources', 'POSCO Holdings', 'Wodgina and Mt Marion', 'POSCO 25')}
for r in T01['comparable_transactions']:
    if not (r.get('resource') and r['multiple_unit'].startswith('A$/t Li2O')):
        continue
    name, acq, proj, short = LI_SRK[r['date']]
    t = float(re.match(r'[\d,]+', r['resource']).group(0).replace(',', ''))
    norm = float(re.search(r'Implied Value Normalised \(A\$/t\): ([\d,]+(?:\.\d+)?)', r['note']).group(1).replace(',', ''))
    value = r['value'] if r['value'] is not None else r['multiple'] * t / 1e6
    add(id=f"li-dl-{re.sub(r'[^a-z0-9]+', '-', short.lower()).strip('-')}", commodity='spodumene', kind='deal', name=name, acquirer=acq, project=proj, short=short,
        country='Australia', stage=None, date=r['date'], ev=value * FX['AUD'], perUnit=norm * FX['AUD'] / LCE, res=t * LCE,
        asPaid=r['multiple'] * FX['AUD'] / LCE, normDate='2026-10-01',
        perUnitText=f'A${norm:,.0f}/t Li2O at Oct 2026 prices; A${r["multiple"]:,.0f}/t as paid',
        note=(f"{r['target']} to {r['acquirer']}: {t:,.0f} t Li2O of resources acquired at A${r['multiple']:,.2f}/t as paid "
              f"({'A$' + format(value, ',.0f') + 'M' + (' for 20%' if r['value'] is not None else ', implied')}); A${norm:,.2f}/t normalised by SRK to the October 2026 "
              f"lithium carbonate price. In US$ per t LCE at A$1 = US${FX['AUD']} and {LCE} t LCE per t Li2O"),
        src=[cite(BK1, r['page'], ', SRK Appendix A')])
# Snowden Optiro's two deals with resources (T02, Table B1), normalised to the Li2O price on 1 Oct 2026, per tonne of resource.
for r in T02['comparable_transactions']:
    if not (r.get('resource') and 'normalised implied value on MRE' in r['multiple_unit']):
        continue
    gou = r['project'] == 'Goulamina'
    add(id='li-dl-' + ('goulamina-5' if gou else 'baixa-grande'), commodity='spodumene', kind='deal', short='Goulamina 5%' if gou else 'Baixa Grande',
        name='Leo Lithium (5%)' if gou else 'Lithium Iconic', acquirer='Ganfeng (GIC)' if gou else 'PLS', project=r['project'], country=r['country'],
        stage='build' if gou else None, date=r['date'], ev=r['value'] if gou else r['value_100pct'], perUnit=r['multiple'] / LCE,
        asPaid=r['multiple'] / LCE / float(re.search(r'factor applied (\d+(?:\.\d+)?)', r['note']).group(1)), normDate='2026-10-01',
        perUnitText=f"US${r['multiple']:,.0f}/t Li2O of resource at Oct 2026 prices",
        defaultIn=not gou, outReason='Not at arm’s length: the buyer already held 55% (Snowden, p337); Leo’s sale of the rest is in the list' if gou else '',
        note=(('US$65M for 5% (US$1,300M for 100%) on 2.89 Mt Li2O of resource; ' if gou else 'US$30.0M at close (Snowden leaves out US$7.5M due at a decision to build, and a 2% royalty) on 0.20 Mt Li2O of resource; ')
              + f"Snowden's implied value normalised to the 1 Oct 2026 Li2O price (factor {re.search(r'factor applied ([\d.]+)', r['note']).group(1)}). In US$ per t LCE at {LCE} t LCE per t Li2O"),
        src=[cite(BK2, r['page'], ', Snowden Table B1')])
# The two takeovers on an EV basis: fully diluted equity at the offer, less cash, plus debt (none), over the target's share of the study NPV.
eq1 = T01['implied_equity_value']['v']; cash1 = T01['cash_debt']['cash']; npv1 = T01['target_study']['npv']
eq2 = T02['implied_equity_value']['v']; cash2 = T02['cash_debt']['cash'] * FX['AUD']; npv2 = T02['target_study']['npv']; own2 = 0.67425
recs[:] = [x for x in recs if x['id'] not in ('li-tk-gl1', 'li-tk-a11')]
add(id='li-tk-gl1', commodity='spodumene', kind='takeover', name='Global Lithium', acquirer='Titan Australia Mining', ticker='ASX: GL1', project='Manna', country='Australia',
    stage='fs', date='2026-09-22', ev=(eq1 - cash1) * FX['AUD'], nav=npv1 * FX['AUD'], pnav=(eq1 - cash1) / npv1, studyRate=8,
    note=(f'A$1.15 cash a share: A${eq1:,.0f}M fully diluted (the SID release says A$333M: it counts 8,737,920 performance rights, the booklet 8,087,920), '
          f'less A${cash1:.1f}M cash at 30 Sep 2026 and no borrowings, over the post-tax NPV8 real of A${npv1:,}M in the Manna-Nova Integration Study (Sep 2026; '
          'the Manna DFS alone was A$472M). The expert (BDO) valued Global Lithium at A$0.411 to 1.146 a share'),
    src=[cite(SID1, 1), cite(BK1, 11), cite(BK1, 157), cite(BK1, 38)])
add(id='li-tk-a11', commodity='spodumene', kind='takeover', name='Atlantic Lithium', acquirer='Zhejiang Huayou Cobalt', ticker='ASX: A11', project='Ewoyaa', country='Ghana',
    stage='fs', date='2026-05-07', ev=eq2 - cash2, nav=npv2 * own2, pnav=(eq2 - cash2) / (npv2 * own2), studyRate=8,
    note=(f'US$0.25486 cash a share: US${eq2}M on 823,987,354 fully diluted shares, less A$7.7M cash at 30 Sep 2026 and no borrowings, over Atlantic’s 67.425% '
          f'of the 2023 DFS post-tax NPV8 of US${npv2:,}M (77.5% after Elevra’s earn-in, less Ghana’s 13% free carry, as the expert counts it). Huayou also paid Elevra '
          'US$71M for its rights in the project, US$278.5M in all: 0.21 of the 87% of the NPV that is not the State’s. The DFS is old: an internal 2025 case had NPV8 US$573.7M. '
          'The expert (BDO) valued Atlantic at A$0.108 to 0.244 a share'),
    src=[cite(SID2, 1), cite(BK2, 10), cite(BK2, 187), cite(BK2, 171), cite(BK2, 203), cite(BK2, 332)])

# What independent experts concluded, for the Comps tab's table: their value against the offer and the study NPV.
e3 = T03['expert']
experts = [{'id': 'x-auc', 'commodity': 'gold', 'target': 'Ausgold', 'acquirer': 'OceanaGold', 'project': 'Katanning', 'country': 'Australia', 'date': '2026-10-14',
            'firm': 'Lonergan Edwards (technical: MinVal)', 'opinion': 'Fair and reasonable', 'ccy': 'A$',
            'offer': 1.36, 'perShare': [e3['per_share']['low'], e3['per_share']['preferred'], e3['per_share']['high']],
            'project_value': [e3['project_value']['low'], e3['project_value']['preferred'], e3['project_value']['high']], 'study_npv': npv3, 'study': 'DFS NPV5 at A$4,300/oz',
            'rate': '12.5% nominal, after tax, on equity cash flows', 'prices': 'US$4,100/oz in 2029 falling to US$3,900 long term (consensus), A$1 = US$0.70',
            'method': 'Project by DCF on MinVal’s adjusted model (6-month delay, mining costs +2%, recovery −1%); resources outside it at A$120/oz from MinVal’s deals',
            'src': [cite(BK3, 215), cite(BK3, 276), cite(BK3, 263)]},
           {'id': 'x-gl1', 'commodity': 'spodumene', 'target': 'Global Lithium', 'acquirer': 'Titan Australia Mining', 'project': 'Manna', 'country': 'Australia', 'date': '2026-11',
            'firm': 'BDO (technical: SRK)', 'opinion': 'Fair and reasonable', 'ccy': 'A$', 'offer': 1.15,
            'perShare': [T01['expert']['per_share'][k] for k in ('low', 'preferred', 'high')], 'project_value': [T01['expert']['project_value'][k] for k in ('low', 'preferred', 'high')],
            'study_npv': npv1, 'study': f'Integration Study NPV8 real, A${npv1:,}M',
            'rate': '13.5% nominal, after tax, on equity cash flows (range 12.8% to 14.5%)',
            'prices': 'SC6 US$1,973/t in FY27, US$1,436 in FY29 and US$1,760 from FY31 (nominal; consensus), A$1 = US$0.71 to 0.75',
            'method': 'Manna by DCF on SRK’s adjusted model (recovery 69.5%, Nova conversion capex +20%), low and high at SC6 −5% and +5%; plus other assets, less corporate costs and a notional A$60M raising',
            'src': [cite(BK1, 15), cite(BK1, 140), cite(BK1, 144), cite(BK1, 148)]},
           {'id': 'x-a11', 'commodity': 'spodumene', 'target': 'Atlantic Lithium', 'acquirer': 'Zhejiang Huayou Cobalt', 'project': 'Ewoyaa', 'country': 'Ghana', 'date': '2026-11-02',
            'firm': 'BDO (technical: Snowden Optiro)', 'opinion': 'Fair and reasonable', 'ccy': 'A$', 'offer': 0.358,
            'perShare': [T02['expert']['per_share'][k] for k in ('low', 'preferred', 'high')], 'project_value': [80.891, 135.235, 189.891],
            'study_npv': npv2, 'study': f'2023 DFS NPV8, US${npv2:,}M; both in US$ for 100%',
            'rate': '16.0% nominal, after tax, used only for a DCF cross-check',
            'prices': 'SC5.5 US$1,915/t in 2026 falling to US$1,160 in 2031, then up 2% a year (nominal; consensus), A$1 = US$0.698',
            'method': 'Ewoyaa at US$259 to 608 a tonne of Li2O in reserve, Snowden Optiro’s range from listed peers’ EVs, on 312.32 kt. BDO’s DCF gave Atlantic’s share US$(3.9)M to 21.5M, and corporate costs make the project “not economic today”',
            'src': [cite(BK2, 137), cite(BK2, 171), cite(BK2, 177), cite(BK2, 182)]}]

# ---------- Trading peers checked against the company filings (comps_li, comps_au and comps_cu.json) ----------
# EV = the November 2026 share price from web search x the shares on issue in the filings, less the filings' cash, plus their
# borrowings (leases left out, as for the takeovers), all in the company's currency and then in US$ at FX. NAV is the filings'
# study NPV where they print one, otherwise the web-search NPV as before, at the same FX, so P/NAV does not depend on the FX.
cf = {c['ticker'].split(': ')[1].split(' ')[0]: c for fn in ('comps_li.json', 'comps_au.json', 'comps_cu.json') for c in json.load(open(F + fn))}


def fact(code, field, doc, page, v=None, date=None):
    """The one entry of a filings list that a document and page give (and its value or date, where two share a page)."""
    xs = cf[code][field]
    m = [x for x in (xs if isinstance(xs, list) else [xs]) if x['doc'].startswith(doc) and x['page'] == page
         and (v is None or x['v_m'] == v) and (date is None or x['date'] == date)]
    assert len(m) == 1, (code, field, doc, page, len(m))
    return m[0]


def refile(rid, ccy, price, sh, cash, debt, npv, npv_ccy, web, note, own=1.0, extra=0.0, cites=(), webx=(), **kw):
    """Rework one trading record from the filings. sh, cash and debt are filings entries; npv is (value, entry) when the filings
    print it, else the value; web holds the web-search sources kept (the share price, and the NPV when the filings have none),
    webx the web-search sources the record lacked."""
    r = next(x for x in recs if x['id'] == rid)
    nv, ne = npv if isinstance(npv, tuple) else (npv, None)
    ev = (price * sh['v_m'] - cash['v_m'] - extra + (debt['v_m'] or 0)) * FX[ccy]
    nav = nv * own * FX[npv_ccy]
    r.update(ev=round(ev, 1), nav=round(nav, 1), pnav=round(ev / nav, 4), note=note, **kw)
    r['src'] = [s for s in r['src'] if s['what'] in web] + src(*webx) + [cite(e['doc'], e['page'], f', {w}') for w, e in
                (('shares', sh), ('cash', cash), ('debt', debt), ('NPV', ne)) if e and e.get('doc')] + list(cites)
    return r


S = lambda c, f: next(x for x in li['companies'] + au_m['gold_companies'] + cu['companies'] if c in x['ticker'])[f]
px = lambda c: S(c, 'share_price')['v']
WC8 = 'Comps_WC8_'; t2 = next(e for e in cf['WC8']['capital_events'] if e['date'] == '2026-11-09')
refile('li-wc8', 'AUD', px('WC8'), fact('WC8', 'shares_on_issue', WC8 + 'Shares', 6), fact('WC8', 'cash', WC8 + 'Quarterly', 16, 76.059),
       fact('WC8', 'debt', WC8 + 'Quarterly', 17, 0), (1503, cf['WC8']['study']), 'AUD', ('Share price',), extra=t2['shares_m'] * t2['price'],
       note=(f"A$0.19 (20 Nov 2026, web search) x 1,610.65M shares after the 9 Nov issue, less A$76.1M cash at 30 Sep 2026 and the A${t2['shares_m'] * t2['price']:.1f}M "
             'that issue raised (13.11M placement shares at A$0.305), no borrowings; over the DFS post-tax NPV8 real of A$1,503M at a flat US$1,500/t SC6 '
             '(Oct 2026). At the Fastmarkets curve the DFS gives A$3,536M'),
       studyRate=8, cites=[cite(t2['doc'], t2['price_page'], ', Tranche 2 price')])
refile('li-pmet', 'CAD', px('PMET'), fact('PMT', 'shares_on_issue', 'Comps_PMET', 40, date='2026-11-11'), fact('PMT', 'cash', 'Comps_PMET', 3, 168.921),
       fact('PMT', 'debt', 'Comps_PMET', 3, 0),
       (5100, cf['PMT']['study']), 'CAD', ('Share price',),
       note=('C$2.45 (26 Nov 2026, web search; C$3.22 on the day of the study) x 185.94M shares at 11 Nov 2026, less C$168.9M cash at 30 Sep 2026; no borrowings '
             '(flow-through premium and deferred tax are not debt). Over the enhanced feasibility study’s after-tax NPV8 of about C$5,100M (10 Nov 2026) at '
             'US$1,788/t SC5.5 and US$120/lb tantalum'), studyRate=8)
refile('li-dli', 'AUD', px('DLI'), fact('DLI', 'shares_on_issue', 'Comps_DLI_Resource', 126), fact('DLI', 'cash', 'Comps_DLI_Quarterly', 20, 48.84),
       fact('DLI', 'debt', 'Comps_DLI_Quarterly', 21, 0), 748, 'AUD', ('Share price', 'NPV'),
       note=('A$0.13 (23 Nov 2026, web search) x 719.76M shares, less A$48.8M cash at 30 Sep 2026; no borrowings. Over the Mt Ida scoping study’s post-tax NPV8 '
             'of about A$748M (17 Nov 2026, web search; after the filings read). Delta also holds about A$100M of listed shares, mostly escrowed Ballard Mining, '
             'which this EV leaves in'))
AARq = 'Comps_AAR_Quarterly'; aar_sh = fact('AAR', 'shares_on_issue', 'Comps_AAR_Shares', 6)
refile('au-aar', 'AUD', px('AAR'), aar_sh, fact('AAR', 'cash', AARq, 30, 59.042), {**fact('AAR', 'debt', AARq, 31), 'v_m': 0}, (1400, cf['AAR']['study']), 'AUD',
       (), webx=[('Share price', S('AAR', 'share_price')['url'])], studyRate=8,
       note=('A$0.14 (2 Nov 2026, web search) x 1,829.29M shares at 24 Nov 2026 (with the 20M Estrella consideration shares), less A$59.0M cash at 30 Sep 2026; '
             'the borrowing lines of the Appendix 5B are blank. A$8.05M paid to WIN Metals on 5 Oct is still in that cash. Over the Mandilla PFS NPV8 of A$1.4 billion '
             'at A$4,250/oz (June 2025; the quarterly does not say pre- or post-tax)'))
refile('au-stn', 'AUD', px('STN'), {'v_m': S('STN', 'shares_M')['v']}, fact('STN', 'cash', 'Comps_STN', 20, 110.74),
             fact('STN', 'debt', 'Comps_STN', 21, 0), 973, 'AUD', ('NPV',), webx=[('Share price', S('STN', 'share_price')['url']), ('Shares', S('STN', 'shares_M')['url'])],
             note=('A$0.47 (web search, undated) x 752.2M shares (Nov 2026 presentation, web search), less A$110.7M cash at 30 Sep 2026; no borrowings. A$39.79M of '
                   'the A$100M placement (99.47M shares) awaited FIRB approval on 28 Oct and is not in that cash; whether the 752.2M counts those shares is not '
                   'stated. Over the PFS NPV8 of A$973M at A$4,300/oz (Dec 2025, web search; the quarterly prints no NPV)'))
refile('au-tcg', 'AUD', px('TCG'), {'v_m': S('TCG', 'shares_M')['v']}, fact('TCG', 'cash', 'Comps_TCG_Quarterly', 17, 47.354),
             fact('TCG', 'debt', 'Comps_TCG_Quarterly', 18, 0), 1486, 'USD', ('NPV',), own=0.8, webx=[('Share price and shares', S('TCG', 'share_price')['url'])],
             note=('A$0.685 (26 Oct 2026, web search) x 1,081.08M shares before the November placement, less A$47.4M cash at 30 Sep 2026, also before it; no '
                   'borrowings. The Appendix 2A shows 1,272.47M shares on 19 Nov after the placement and share purchase plan. Over 80% of Afema (quarterly p14) '
                   'of the PFS post-tax NPV5 of US$1,486M at US$3,000/oz, a sensitivity case: the US$2,000/oz base case NPV was not found. Turaco has announced '
                   'it will consolidate its ownership of Afema (web search); the terms are not in the documents read, so this keeps the 80%'),
             cites=[cite('Comps_TCG_Shares', 6, ', shares after the placement'), cite('Comps_TCG_Quarterly', 14, ', 80% of Afema')])
HCHq = 'Comps_HCH_Quarterly'
refile('cu-hch', 'AUD', px('HCH'), fact('HCH', 'shares_on_issue', HCHq, 13), fact('HCH', 'cash', HCHq, 29, 29.249), fact('HCH', 'debt', HCHq, 12, 0), 1200, 'USD',
       ('Share price', 'NPV'),
       note=('A$1.245 (16 Nov 2026, web search; Stake gave a A$235.37M market cap on 25 Nov, A$1.16 a share) x 202.90M shares, less A$29.2M cash at 30 Sep 2026; '
             'no borrowings. Over the Costa Fuego PFS post-tax NPV8 of about US$1.2 billion at US$4.30/lb (Mar 2025, web search; the filings print no NPV). '
             'Hot Chili holds Productora through an 80% subsidiary and Cortadera outright, so its share of the NPV is somewhat less'),
       cites=[cite('Comps_HCH_Resource', 93, ', Productora 80%')])
CVVq = 'Comps_CVV_Quarterly'
refile('cu-cvv', 'AUD', px('CVV'), fact('CVV', 'shares_on_issue', 'Comps_CVV_Resource', 80), fact('CVV', 'cash', CVVq, 13, 16.791), fact('CVV', 'debt', CVVq, 13, 16.833),
       1500, 'AUD', ('Share price', 'NPV'),
       note=('A$0.185 (6 Nov 2026, web search) x 558.76M shares, less A$16.8M cash at 30 Sep 2026, plus the A$16.8M Regal loan with its interest (which Caravel may '
             'instead turn into a 0.75% royalty by 31 Dec 2026). Over the 2023 PFS update’s pre-tax NPV7 real of A$1.5 billion (web search; the filings print no '
             'NPV): pre-tax, so not like the others. A 0.75% royalty Caravel sold Regal for A$15M in June 2026 is not in that NPV'))
WRNf = 'Comps_WRN_Quarterly_WesternCopperGold_FS'
refile('cu-wrn', 'CAD', px('WRN') / FX['CAD'], fact('WRN', 'shares_on_issue', 'Comps_WRN_Quarterly_WesternCopperGold_MDA', 14), fact('WRN', 'cash', WRNf, 2, 120.668932),
       fact('WRN', 'debt', WRNf, 2, 0.925226), (2334, cf['WRN']['study']), 'CAD', ('Share price',), studyRate=8,
       note=('US$1.18 on NYSE American (24 Nov 2026, web search) x 226.28M shares, less C$120.7M cash and short-term investments at 30 Sep 2026, plus C$0.9M of '
             'equipment financing. Over the 2022 feasibility study’s after-tax NPV8 of C$2,334M at US$3.60/lb copper and US$1,700/oz gold, C$1 = US$0.80'))

# Records whose figures come from the filings carry checked: 'filings', which the Comps tab shows.
FILING_URLS = {link(d['url']) for d in DOCS.values() if d['url']}
for x in recs:
    if any(s.get('url') in FILING_URLS for s in x.get('src') or []):
        x['checked'] = 'filings'

# ---------- Web search, December 2026 (data/research/comps_web_dec2026.json) ----------
# Five gold, three copper and one lithium takeover, and three copper deals per pound, collected on 9 Dec 2026, already in the
# page's shape: EV and NAV in US$M at the FX each note states, P/NAV = EV / the target's share of the study NPV, copper per unit
# in US$/lb. Each figure is the arithmetic of the inputs its note gives. None was read from the filings here, so they come after
# the marking above and none is marked checked. New World's row is replaced in place: Kinterra's winning A$0.067 cash, in place
# of the A$0.05 Central Asia Metals had agreed.
wd = json.load(open(R + 'comps_web_dec2026.json', encoding='utf-8'))
for x in wd['replace']:
    i = next(i for i, r in enumerate(recs) if r['id'] == x['id'])
    add(**{k: v for k, v in x['row'].items() if k != 'checked'})
    recs[i] = recs.pop()
clash = {r['id'] for r in recs} & {r['id'] for r in wd['add']}
assert not clash, f'already in the list: {clash}'
for x in wd['add']:
    add(**{k: v for k, v in x.items() if k != 'checked'})
# Osisko is shown but not used: Gold Fields already owned half of Windfall and bought out its partner, so the price buys full
# control and the district, as Ganfeng's 5% of Goulamina (left out above) came from a buyer that already held 55%.
next(r for r in recs if r['id'] == 'au-tk-osk').update(
    defaultIn=False, outReason='Bought by its 50% partner: Gold Fields already owned half of Windfall, so the price buys full control and the district')

out = {'about': __doc__.strip(), 'fx': FX, 'records': recs, 'experts': experts}
json.dump(out, open('data/comps.json', 'w'), indent=1, ensure_ascii=False)
for k in ('trading', 'takeover', 'deal'):
    for c in ('spodumene', 'gold', 'copper'):
        rs = [r for r in recs if r['kind'] == k and r['commodity'] == c]
        print(f'{k:9s} {c:9s} n={len(rs)} in={sum(r["defaultIn"] for r in rs)}', [(r['name'], r.get('pnav') if k != 'deal' else r.get('perUnit')) for r in rs])
