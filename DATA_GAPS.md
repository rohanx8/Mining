# Data gaps

These are the gaps hit while building the app, with why each matters and where to look. Tongon and Tropicana are no longer on the page; they stay in the engine as test cases, so their gaps matter only for those checks. Loulo-Gounkoto, which never had enough public data for an NPV, has been removed.

## Deal price and market data

| Gap | Effect in the app | Where to look |
|---|---|---|
| Market data checked page by page | Read from the documents (`data/research/filings/`): the four takeovers, the deals per unit of resource, the experts' valuations, and nine trading peers' shares, cash and debt (four with their NPV). Still from web search (Nov 2026): every share price (the comps pack's share-price snapshot came empty), and Critical Elements, Lithium Ionic, Atlas, Global Lithium and Atlantic as trading peers, First Mining, Troilus, Los Andes and Highland, and the copper takeovers | A dated share-price snapshot (closing prices on one day); those peers' latest quarterlies and the SolGold and New World deal documents |
| Conflicts inside the filings | Recorded in the extracts and noted on the rows they touch. Global Lithium: 8,737,920 performance rights in the SID release against 8,087,920 in the booklet (the A$333M and A$332M headline values). Atlantic: US$0.25486 a share in the headline against 0.25438 in the SID's footnotes; the interest the expert counts is 67.425% for the resource multiple but 43.5% in its DCF; Ghana's levy is 3% in BDO's report against 1% in Snowden's. Caravel: 40 shares between its quarterly and annual report. Hot Chili: the annual report's "about A$46 million" was pro forma; the quarterly's A$29.2M is used. Western Copper: its reserve at US$1,700/oz gold in the text and US$1,550 in the notes. Astral: the quarterly's share count predates the quarter's issues; the Appendix 2A's is used. Wildcat: the DFS highlights give the Fastmarkets case as A$3,533M and A$3,536M | The companies' later releases; ask the companies |
| Gold takeover calibration | Bankan: Perseus's binding offer (3 Dec 2025, terminated 16 Dec) was A$0.778 a share at announcement, A$2,042M on 2,625M shares, 0.80× the DFS NPV5 of US$1,637M after A$69.2M of cash (Perseus offer release and Robex circular). That is above the calculator's indicated range for Bankan alone as your project (US$0.68–1.08B, with Guinea's 11.7% country risk premium in full). It is shown on the Comps tab but not used: an offer withdrawn is not a price paid | Robex's merger terms on the same basis; Predictive's other assets at the bid date |
| Gold trading multiples | Five developers (Troilus, Astral, First Mining, Saturn, Turaco), with prices dated late Oct to late Nov 2026 and Saturn's undated; NPV bases differ (Saturn's and Astral's tax basis not stated; Turaco's NPV is a US$3,000/oz sensitivity case, its base case not found). Saturn's A$39.79M of unsettled placement shares and Turaco's announced consolidation of Afema are not in the figures (their terms were not in the documents read). One takeover used, OceanaGold for Ausgold at 0.71× | Dated quotes and the studies' NPV statements; Rox, Toubani and Mayfair, which lacked an NPV or a price |
| Thin samples | In use by default: lithium trading 5 of 8, takeovers 2, deals per t LCE 10 of 12; gold trading 5, takeovers 1 of 2, deals per oz 23 (all from one expert's selection); copper trading 5, takeovers 3, deals per lb 2. The Comps tab shows the rest and why each is left out | More developers and deals, dated snapshots each quarter (`docs/data-pack-prompt.md`, sections D and E) |
| Comparables' resources | The filings extracts now hold most peers' resources and reserves, but the Comps tab does not use them yet, so it cannot show the peers' EV per unit of resource or chart it against grade or size | The peers' latest resource statements (data pack, section E) |
| Study NPVs at different prices | P/NAV compares NPVs at each study's own price deck and rate (shown per peer), not re-based to one deck: a peer whose study assumes high prices looks cheap | Each study's NPV sensitivity to price, to re-base them to the deck you choose |
| Comparables people add | Checked only by whoever entered them: the page requires a source and shows who added each row, but nobody verifies the figures. Licensed data kept private is visible to its author only, so the rest of the team prices without it | A quarterly review of the shared list; a field for who checked a row, if the team wants sign-off |
| Comparable dates and IRRs | Some trading peers' price dates were not stated (shown blank), and study IRRs and capex were not collected for every peer, so they are not chart drivers yet | The share snapshot and study announcements in the data pack |
| Stage multiples | Analytical judgement from *What Drives Mining Project Value*, not a measured sample | A measured P/NAV-by-stage sample from the market data above |
| Funding assumptions | Debt 50% of the funding gap and new shares 10% below the price, when blank | Recent developer financings: debt share, equity discounts, streams and offtake prepayments |
| Exchange rates | Today's, for costs and the deal price: A$ (RBA, 26 Nov 2026), C$ (Bank of Canada, 10 Nov 2026), £ (market, 25 Nov 2026). A past valuation date takes the RBA's month-end A$ rate on or before it and the Bank of Canada's C$ average for the month before, from January 2019; £ has no history here. Comparables: Xe's intraday rates of 26 Nov 2026 (A$1 = US$0.6631; C$1 = US$0.7026, derived from Xe's A$ cross), not an official fix; takeovers keep the rate their announcement states | A £ history; one official fix for the comparables |

## Range of outcomes

| Gap | Effect in the app | Where to look |
|---|---|---|
| Price spread | Fitted to the data pack: gold 13% and copper 22% a year from World Bank Pink Sheet annual averages, 1990–2025 (the REQ series agree); spodumene 62% from REQ quarterly prices, 2018–2026, one boom and bust. The half-lives (7, 5 and 3 years) are judgements anchored on fits that pin down reversion poorly. Prices are nominal with a trend, for want of a CPI series. Price sets most of the spread for most projects | A US CPI series (BLS CPI-U) to refit on real prices; a longer spodumene or lithium carbonate history (Fastmarkets, Benchmark Minerals: licensed) |
| Risk spreads | Each risk's spread is one setting either side (Low to High at Medium): a rule, not a measured distribution | The data pack's build outcomes (O01–O11) and Bertisen and Davis (2008) for capex and schedule by study stage; reconciliation and ramp-up records for grade and recovery |
| Links between drivers | None: the risks are independent of each other and of the price, and costs do not move with the price. In practice input costs rise in booms, which narrows the spread of margins | Cost indices against commodity prices (for example mining cost inflation in 2021–2023) |
| Pausing and closing | A run pauses a year that loses more than its fixed costs and mines that ore at the end; it never closes for good | Care-and-maintenance decisions at paused operations (Finniss, Mt Cattlin, Bald Hill) |

## Build outcomes and the capex risk

| Gap | Effect in the app | Where to look |
|---|---|---|
| Sample size and period | Six builds with a cost outcome set the capex risk's Low, Medium and High; most were built in the 2021–23 cost surge, and two (Côté, Quebrada Blanca 2) are large | More builds: Séguéla (the collector found web pages only), Goulamina's outcome (not found), Bellevue's Stage Two FS and out-turn, Greenstone's final cost; small-cap builds of US$100–500M |
| Like-for-like bases | The page puts both sides in real terms: each outcome is deflated from the midpoint between the estimate and its document to the estimate's date, with Australian CPI by quarter or US CPI-U by calendar-year average. That assumes even spending and estimates with no escalation (Mt Holland's states real 2021 dollars; Quebrada Blanca 2's sanction figure excludes escalation, against guidance of unstated basis). Côté's outcome is a mid-build budget; Kathleen Valley's is against the DFS, with scope added. CPI takes out general inflation only, not the faster rise in mining costs | Each build's spending profile from its quarterly reports; the BLS monthly CPI-U (and a check of the 2018 and 2019 averages); a mining construction cost index; companies' final out-turn reports |
| By study stage | All six are estimates at the decision to build, so the pre-feasibility and scoping starting points use the same quartiles | Outcomes of builds approved on PFS-level estimates; estimate growth from study to decision (in these documents Goulamina +31%, Koné +12%, Côté +14%) |
| Schedules | Measured to first production, or commercial production where that is what the plan dated (Côté); first gold at Greenstone and first concentrate at Quebrada Blanca 2 are not in the documents | The companies' first-pour and first-concentrate releases |

## Offtake, partner and debt

| Gap | Effect in the app | Where to look |
|---|---|---|
| Loan terms | A 6% real rate, 7-year repayment and 1.3× minimum cover when blank are assumptions, as is the 50% debt share | Recent mine financings: Kathleen Valley (Liontown), Goulamina (Leo Lithium and Ganfeng), Côté Gold, Greenstone and Motheo; the data pack's build-outcome announcements often state the facilities |
| Offtake terms | Entered by hand: no sample of floors, caps, terms or prepayments in recent offtakes | Offtake announcements with the partner's equity (lithium producers and battery makers), and government price floors such as the US Department of Defense's NdPr floor for MP Materials (2025) |
| Funding rule for an offtake and partner | One step lower with at least half the output for five years and a partner's investment: judgement | Whether projects with strategic offtake reached financial close sooner or on better terms |

## Copperwood and US projects

| Gap | Effect in the app | Where to look |
|---|---|---|
| Copperwood's headline NPV | The study's US$167.6M rests on a "with equity" cash-flow line US$56M above the rows printed above it, unexplained; the check uses the rows (US$119M) | Highland Copper's later disclosures, or its qualified persons |
| Copperwood's smelter terms | Section 19 gives TC US$65/dmt and RC US$0.065/lb, the summary table 70 and 0.070; the model's totals fit the first, which the example uses | The same report's authors; current Horne smelter terms |
| Copperwood's concentrate transport | US$98.89/t taken as per wet tonne (its LOM total fits that); the rail distance is not stated, so rail is a per-tonne charge | The rail contract or a later study |
| Michigan's severance tax | 2.75% of NSR less royalties, entered with the royalties as a share of gross revenue at the study's prices; no Michigan preset yet | The Michigan Nonferrous Metallic Minerals Extraction Severance Tax Act |
| US percentage depletion | Statutory rates (IRC §613) on revenue net of royalties and haulage, capped at half of taxable income; no cost depletion, alternative minimum tax or sunk-cost pools | IRS Publication 535 and the studies' tax sections |
| Osisko's accounts | Not collected (data pack B, K01), so Cariboo's opening tax pools stay inferred | Osisko Development's FY2025 audited statements, income-tax note |

## Gold and copper

| Gap | Effect in the app | Where to look |
|---|---|---|
| Unit operating costs | Gold: three reports read page by page (Bankan, Diamba Sud, Cariboo) plus web-search points. Copper: only Cascabel, a 24 Mtpa block cave, is page-cited, so copper processing, site G&A and closure have no typical value and say *enter* | The operating-cost tables in the technical reports (NI 43-101 section 21) and ASX study announcements |
| Product terms | Gold payability and refining now come from three reports. Copper TC/RC is one study's long-term assumption (US$79/dmt, US$0.079/lb), far above 2025–26 smelter terms; copper ocean freight has no typical value (Cascabel sells FOB) | Offtake and smelter terms in the studies; annual TC/RC benchmarks |
| A$ and C$ figures | Left out of the medians unless the study's exchange rate is known (Cariboo's C$ at its own 1.35 per US$) | The studies' stated FX assumptions |
| Fiscal presets | Gold: WA, NSW, Ghana, Côte d'Ivoire, Senegal (2016 code; 2003-code terms from Diamba Sud), Guinea, Chile, Peru and Ecuador; copper: Chile, Peru, Ecuador and the profit-tax regimes. Côte d'Ivoire, Senegal, Guinea, Chile and Peru's regalía were read from the laws. Elsewhere tax is Damodaran's rate and you enter the royalty | Royalty acts and revenue offices; the EY mining tax guide; WA and NSW copper rates (WA Mining (Royalties) Regulations 2025, Schedule 1); Queensland's reference prices |
| What the laws leave elsewhere | Not in the texts supplied, so from web search, the studies or Damodaran, and marked so in each preset's note. Côte d'Ivoire: the ad valorem rates (a 2025 finance law annex), the community fund's rate, the 25% tax rate and dividend withholding (the tax code), and any change after the 2014 code (a 2023 consolidation exists). Senegal: income tax, withholding (the tax code, Loi 2012-31), Décret 2017-459 and the 2003 code itself. Guinea: rates for substances not in its tables (lithium among them), the local development fund decree, and anything after April 2013. Chile: income and dividend taxes, and any stability regime. Peru: Ley 29789 beyond its first page (the IEM's rate table came through web search), the special levy (GEM) that stability-agreement holders pay instead, DS 180-2011-EF and the workers' share | Each country's tax code and implementing decrees; the official gazettes (El Peruano, the Journal officiel) |
| Profit-based mining taxes | Modelled for Ontario, Quebec, British Columbia, Nevada, Chile and Peru (README). Not modelled: Ontario's new-mine and remote-mine exemptions, Quebec's minimum mining tax, loss carry-forward for the mining tax; Chile's six-year average of sales for the tonnage test (each year's own sales are used) and its pre-2022 invariability regime; Peru's quarterly payment (charged yearly) and its 0% regalía for small producers | Revenu Québec's minimum-tax rates; Chile's SII guidance on Ley 21.591; Peru's SUNAT guidance |
| Study examples | Four uploaded reports are examples: Bankan, Diamba Sud, Cariboo (gold) and Cascabel (copper). Copperwood, planned as the copper example, was not in the uploads | Copperwood FS (Highland Copper, 2023), Koné FS (Montage, 2024), Costa Fuego PFS (Hot Chili, 2025) |
| Cariboo's opening tax pools | Inferred. The report says the opening balances include C$38.6M of sunk costs (p603); the C$534M used is what its income tax implies: C$3,622M operating profit, less C$1,660M of capital, closure (net of salvage), mineral and carbon tax deductions, less C$385.4M ÷ 27%. Without it the calculator sits 21% below the study | Osisko Development's tax-pool disclosures for Barkerville Gold Mines (exploration, development and capital pools, losses) |
| Tax credits and allowances | Senegal's 40% investment tax credit (Diamba Sud) is entered as tax losses of equal value, without its five-year limit and cap at half of taxable income. BC's other mineral-tax allowances are not modelled. Closure is not deducted for income tax (Cariboo's study takes refunds in its closure years). Ecuador's loss limits (five years, 25% of profit) are not modelled | The tax acts; each study's tax model |
| By-product credits | A fixed amount per unit of the main product: Cascabel's gold follows copper's grade and price, not its own. Its gold runs richer early than its copper (first ten years 0.92 g/t against 0.54 g/t for the life), which the credit misses; as your project the gold is repriced once, to the gold Forecast deck's long-term price | A by-product price and grade of its own |
| Ecuador's terms | The preset is Cascabel's agreed terms, not the mining law; its 20% income tax rests on a pending investment protection agreement; the State's floor of 50% of the project's benefits (the sovereign adjustment) is not modelled (not triggered in Cascabel's base case, p307) | Ecuador's mining law and the Cascabel exploitation contract |

## Lithium calculator

| Gap | Effect in the app | Where to look |
|---|---|---|
| Rail, conveyor and barge rates per tonne-km | No benchmark. A leg without a rate counts as zero, and the app says so. Only road haulage has a typical value (US$0.137/t-km, 4 studies). | Shaakichiuwaanaan feasibility studies (road to Matagami, then rail; CA$217–302/t combined); published rail tariffs in WA and Quebec; iron-ore and coal haulage studies |
| Port charges separate from haulage | Studies often fold them into the haul rate (Manna: US$58/t for haulage and port combined), so the port field has no typical value | Port tariff schedules: Port Hedland, Esperance, Geraldton, Darwin East Arm, Takoradi, Quebec ports |
| Infrastructure capex per km of road, rail or power line | Must be entered by hand in the Haulage step | Studies that build access roads or power lines (Rose, Shaakichiuwaanaan, Ewoyaa); public road-building cost benchmarks |
| Fiscal terms beyond the five presets | Presets cover WA, NT, Ghana, Mali (pre-2023 terms) and Quebec. Elsewhere, tax is Damodaran's corporate rate and you enter the royalty. | EY *Global Mining and Metals Tax Guide*, country chapters (use the extraction prompt; the full guide is 2,147 pages) |
| Quebec mining tax | Modelled as an effective rate: the Quebec preset uses the 41.7% income-and-mining-tax rate Rose reports (p3), not the progressive mining tax itself | Quebec Mining Tax Act; the Rose FS tax section; EY guide, Canada chapter |
| Ghana's 2025 royalty bands | The preset uses L.I. 2517 as WTS Global and TaxLawGH summarise it: 5% to US$1,500/t SC6, 7% to US$2,500, 10% to US$3,000, 12% above. Reports of the ratified Ewoyaa lease put the 12% band above US$3,200. From search results, not the gazetted text | The Minerals and Mining (Royalty) Regulations, 2025 as gazetted; the ratified Ewoyaa lease; Atlantic Lithium's ASX releases |
| Mali's 2023 mining code | The Mali preset uses the 2020 Bougouni terms (3% + 0.5% royalties, 3% ISCP, 25% tax), which the 2023 code replaced with higher royalties and state stakes | The 2023 code and decrees; recent Goulamina or Bougouni filings; EY guide, Mali chapter |
| Year-by-year plans | All eight study presets carry their production schedules: ore and grade by year everywhere, recovery by year for Diamba Sud, Bankan, Cariboo and Cascabel, strip by year for Ewoyaa, Diamba Sud and Bankan, and underground share by year for Manna and Bankan. The rest take the life-of-mine figure: Manna, Ewoyaa, Finniss and Copperwood recovery (Copperwood flat at 86%), Manna and Finniss strip, Finniss underground share. Manna's open-pit feed in Years 9–13 is probably stockpiled ore, which the model mines as fresh ore at the life-of-mine strip. Six studies now land within 5% of their NPV (Manna was −16% before) | Yearly recovery and strip from the studies' schedule tables or cash-flow appendices (Manna, Ewoyaa, Finniss, Copperwood); Manna's stockpile balance by year |
| Unit costs by year | Mining, processing and G&A cost per tonne stay flat across the life; only tonnes, strip and the underground share change by year. Cascabel's gold credit is at its life-of-mine average, so its C1 comes out below zero | Yearly operating cost tables in the studies; Cascabel's gold production by year |
| Ewoyaa's product mix | Entered as SC6 at 62.1% recovery; the study sells SC6 and SC5.5 (67.2% recovery to SC5.5) | Ewoyaa DFS product split by year |
| Thin typical values | Several medians rest on few points: underground mining (2), flotation processing (2), ocean freight (2), existing-plant capex ratio (1) | More studies: Goulamina (Mali), Mt Holland, Bald Hill, Grota do Cirilo (Brazil), Whabouchi (Quebec), Arcadia (Zimbabwe). Kathleen Valley (`data/studies/S01.json`) is filed but not yet in the medians. |
| Deposit dial calibration | The dial rules (Inferred share, testwork, strip ratio, haul distance, operator, capex basis, country premium, permits) are judgement | Study-to-outcome comparisons: Shaakichiuwaanaan PEA to FS (in the app), Finniss 2021 DFS to 2025 restart (in the app), Kathleen Valley ramp-up recovery (in the app); add Mt Cattlin, Bald Hill and Pilgangoora stage 1 |
| Price decks | The forecast is one source (*Resources and Energy Quarterly*, Australian Department of Industry, Science and Resources, Sep 2026) and spot is a single print | Long-term price assumptions in recent studies; company guidance; public bank forecasts |
| Capex phasing, ramp-up and years to construction | Assumptions (`BUILD_PHASING`, 50%/75% slow ramp-up, 0/1/2 years from permit status) | Construction schedules and ramp-up curves in the studies and in quarterly reports of recent starts |
| Head-office overhead | One figure (Liontown, US$14.9M a year); a junior holding one project spends less, a multi-asset producer more. It now sits in the bridge from project NPV to equity value, but still costs a small company a lot of equity value | Appendix 5B item 1.2(e) for five to ten ASX lithium developers and producers |
| Price received below the benchmark | Two points (Liontown 6.6%, PLS 1.3%, one quarter each); partly timing | Realised against benchmark prices for more producers and more quarters (Mineral Resources, IGO, Sigma, Rio Tinto's lithium unit) |
| Working-capital days | Receivables of 30 days are an assumption; inventory and payables come from the Tongon spreadsheet | Payment terms in offtake agreements; working-capital lines in study cash flows |
| Cost escalation | US CPI-U from each study year's annual average to the November 2026 index (336.040), the latest published, the money of the price decks (real 2026 US$), or to a past valuation date's year (2020–2025); a study's A$ or C$ costs with Australian CPI (to the September quarter 2026) or Canadian CPI (to November 2026). Annual averages, so a past date's money is its year's, not its month's. CPI understates mining-cost inflation: Finniss capex doubled from 2021 to 2025 | The BLS monthly CPI-U (month-exact money, and 2019); a mining or construction cost index to replace CPI for capex and opex: the ABS Wage Price Index (mining) and engineering construction price index, not fetched as the ABS site was down, or a mine-cost or EPC index |
| Funding dial | Financing costs of 10% and 20% of capex and delays of 6 and 12 months are judgement. They are a risk cost inside project NPV after risks, not debt, so the project stays unlevered | Financing terms of recent lithium builds: debt fees and rates, cost-overrun facilities, equity raised and its discount |
| Withholding tax, stamp duty, private royalties | Withholding tax and private royalties are zero unless entered; stamp duty and deal costs are not modelled at all, so the value is before them | EY guide country chapters; state duty schedules (for example WA landholder duty); tenement royalty registers |
| C1 and AISC against the studies | The key numbers and the production profile come from the model's flat unit costs over the year-by-year plan, and are not yet checked against the C1 or AISC each study reports | The cost summary tables of the Manna, Ewoyaa and Finniss studies |
| State actions on lithium | From news reports; primary sources not yet attached | Government gazettes and statements: Zimbabwe (Dec 2022), Namibia (Jun 2023), Mexico (Apr 2022), Chile (Apr 2023), Mali (Aug 2023) |
| Care-and-maintenance cost | Uses the 40% fixed share of site costs as a proxy | Care-and-maintenance costs reported by paused lithium operations (Finniss and others, 2024) |
| Dials against market multiples | Tested (README, Calibration): as the listed owner stands, values sit near where developers trade; for a funded buyer, near what 2026 takeovers paid. Country risk in full looks harsher than a strategic buyer in Ghana was | More takeovers with their targets' NPVs, especially in high-risk countries |

## Tongon (Côte d'Ivoire)

| Gap | Effect in the app | Where to look |
|---|---|---|
| Throughput, head grade and recovery (the spreadsheet's estimates: 4.0 Mtpa, 1.20 → 1.10 g/t, 82%) | Drive every ounce; the Recovery default is Medium because 82% is assumed | Barrick quarterly Mine Stats and MD&As, 2019–Q3 2025, Tongon rows |
| Basis of the 620 koz reserve (100% or 89.7%) | Resource dial evidence (the plan is 1.27× the reserves left) | Barrick reserves table, 31 Dec 2024 |
| Contingent consideration terms | Half of US$113M assumed paid, evenly over 2026–2028 | Barrick 2 Dec 2025 release and 2025 annual report: price thresholds and conversion milestones |
| Stream terms | 0.5%-of-spot ongoing payment is unusually low; tiers start 31 Jan 2026 (modelled from 1 Jan) | Empress Royalty MD&A and material change report |
| Opening tax base, closure cost, sustaining capex, corporate G&A, exploration | US$150M, US$40M, US$7.50/t, US$15/oz, US$25/oz (spreadsheet assumptions) | EITI Côte d'Ivoire payment data; Tongon closure plan; Barrick Tongon sustaining capex history |
| Infrastructure and community evidence | Infrastructure default Low, Community default Medium, both without public evidence | Site visit; grid reliability data; local press; ESIA |
| Reserves beyond 2029 | Drives the Resource dial and the +1 year case | Updated reserve statement under Atlantic Group |

## Tropicana (Western Australia)

These come from the data pack's own Data gaps sheet, plus gaps the model hit.

| Gap | Effect in the app | Where to look |
|---|---|---|
| Site unit costs (mining A$/t moved, processing A$/t milled, G&A) | Site cost is back-solved from guided AISC (US$60.40/t) and split in Tongon's proportions | AngloGold 20-F or annual report cost tables; Regis annual report segment note |
| Life-of-mine plan beyond reserves | Reserve life is 4.2 years; the extension stepper is a flagged resource-conversion case | AngloGold Mineral Resource and Ore Reserve Report 2025 |
| Closure provision amount | US$100M assumed | Regis annual report rehabilitation provision (30% share) |
| Tax base of Tropicana assets | US$500M assumed | Regis annual report (30% share of PP&E) |
| Tailings facility design and capacity; water source and permits | Community and Infrastructure dial evidence only | WA DEMIRS approvals; Global Tailings Portal; AngloGold sustainability report |
| Havana Underground capex at 100% | Growth capex taken as FY27 guidance midpoint ÷ 30% (about US$47M) | Regis 9 Sep 2024 release (full table) |
| Tropicana 2025 AISC in US$ (AngloGold basis) | No cross-check on the A$ calibration; 2024 was US$1,297/oz | AngloGold 2025 Form 20-F |
| FX | 0.70 US$/A$ assumed (Regis uses 0.72; the reserve price implies 0.66) | House view |
| Cost by ore source | Average cost per tonne milled overstates costs in stockpile-only years (no mining cost there). This matters little within reserves but more for the extension case. | Unit costs by source from the operator |

Closed: Australia's row in Damodaran's January 2026 table is confirmed at 0% (Moody's Aaa; `data/country_risk_2026.json`).

## Model-wide

| Gap | Note |
|---|---|
| Dial calibration | Every dial level is a starting assumption. The honest calibration is base rates from comparable mines (grade reconciliation, recovery shortfalls, stoppage frequency, capex overruns), and those are slow to gather. |
| Country premium vintage | The app uses Damodaran's January 2026 table, as the brief fixed. The July 2026 update is in `data/country_risk_2026.json` too; switching deposits to it is a one-line change (`cr[2]` to `cr[3]` in `depositDerived`). |
| Consensus gold deck after 2027 | Flat at US$4,500/oz is an assumption |
| Inflation for nominal rates | The model works in real terms. The value bar and the basis line also show the rate in nominal terms at 2% a year inflation, the US Federal Reserve's target: an assumption, for display only, since no US CPI forecast was fetched. It changes no value. |
| Upside and downside cases | None ship with the page: a case is a set of moves the user saves, because a fund's downside is its own call and built-in moves would be invented numbers. The Downside price deck and the debt cover's Downside test are the only stock downsides. |
