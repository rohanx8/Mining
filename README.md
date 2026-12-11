# Mine Valuation Tool

Created by Rohan Patel ([LinkedIn](https://www.linkedin.com/in/rohan-patel-136562130/)).

A calculator for a rough deal price on a mining project: lithium (spodumene), gold or copper concentrate. It is built for small-cap funds, private equity and investment banks. Enter what you know about the deposit and the company. Blank inputs take a typical value from published studies where the studies give one; ten standard risk settings take their share of the value. A football field then sets the DCF beside what listed peers trade at, what takeovers paid and what deals paid per unit of resource; the Comps tab shows each peer and deal, what drives its multiple, and lets you choose which count. Pick the price deck, the discount rate and the case in the value bar, move the drivers (price, capex, operating cost, recovery, grade, a later start) and the value updates; save a set of moves as a named case.

The engine is tested against three published feasibility studies, and it reconciles to the Tongon gold mine's spreadsheet to the cent. Those tests run under **Checks** at the foot of the page.

Everything lives in one file, `index.html`: inline CSS and JavaScript, SVG charts, no libraries and no network calls. Open it in any browser, on a phone or a laptop. It opens in a light theme, whatever the system or the viewer app is set to; the moon button at the top right switches to a dark one, and this browser remembers the choice. Inputs apply as you type. Your inputs, risk settings, case moves and saved cases, deck and rate are saved in this browser only (`localStorage`), and nothing leaves the page. **Save inputs** writes a run to a file you can open again on any computer (see *Saving a run*).

## The page

Four tabs under the value bar, in the order you work: **Inputs** (your assumptions), **DCF** (the risks, cases, sensitivities, production profile, debt cover and cash flow), **Comps** (trading peers, takeovers, experts' valuations and build outcomes) and the **Overview** (deal price, diligence priorities and the range of outcomes). The page opens on Inputs, and a button at the foot of each tab leads to the next; the Overview's leads back to Inputs. On a laptop the tabs sit in the header; on a tablet, on a row of their own; on a phone, along the bottom of the screen, and the header's first row holds the name alone, with Start from and the theme button below it. The value bar stays at the top on every tab, so an edit on the Inputs tab shows its effect at once. Arrow keys, Home and End move between the tabs; the page remembers the tab you were on, and a link can open one (`#inputs`, `#dcf`, `#comps`, `#overview`). The football field's method names lead to the tab behind them.

| Part | What it does |
|---|---|
| **Value bar** (stays at the top) | **Risked NAV** (the project's NPV after the risk settings: the owner's share, unlevered and after tax, before corporate G&A, cash and debt), **Unrisked** (the same with every risk off), for a listed company **NAV/share** and **P/NAV** (risked), the IRR and the breakeven price. Risked NAV is the most you could pay for the project at your rate, country risk included. Beside them: **Deck** (the price deck), **Rate, real** (0–15% in half points; the **i** note gives it in nominal terms at 2% inflation, an assumption), **Case** (the base case or a case you saved) and **Export** (an Excel model with live formulas, a two-page PDF memo, a CSV or the inputs file). With a case on, the bar shows the change against the base case. Tabbing into the bar leaves the page where it is. |
| **Start from** | Loads one of nine published studies (lithium: Manna, Ewoyaa, Finniss, Kathleen Valley; gold: Diamba Sud, Bankan, Cariboo; copper: Cascabel, Copperwood), each with its year-by-year mine plan, or a blank new deposit, priced today: a study dated 2025 or earlier comes with its costs at November 2026 prices, and Ewoyaa takes Ghana's current royalty and free carry. A message says so and offers **Undo** for ten seconds. |
| **Inputs: Key assumptions** (on top) | The 12 inputs that move value most (each moved ±10% on its own, risk settings held), biggest first, each with a box to edit it. For each: its source (**Study p81**, the study page it was read from; **Typical**, **Preset** or **Default** when blank; **Yours** once you change it, with the study's figure beside a **Reset**) and what −10% and +10% are worth. Inputs that are worked out (logistics, or grade, tonnes and rate when a year-by-year plan sets them) link to where they are set. Beside it: **Find an input**, a search box that opens the folded group and focuses the box (arrow keys and Enter pick from the list); **N changes from the study**, a list of every edit against the loaded study, each with its study figure and a **Reset**, and **Reset all to the study** (with **Undo**); and a line naming the study it was loaded from and, for a study dated 2025 or earlier, the factor that brings its costs to November 2026 prices. A capex you change still counts as the study's estimate while it stays within the accuracy the study states (see Where the risks start); beyond it, it is your own number and the Capex risk starts at Medium rather than Low. The row says which. Under the study line, **Save inputs** and **Open inputs** keep the run in a file (see *Saving a run*). |
| **Inputs** tab (two columns on a laptop) | Ten folding groups in two columns, folded until you open one. The project: Deposit, with the commodity; Mine plan, with the year-by-year plan; Processing; Haulage and sales; Capital. Prices, tax and company: Price and rate, with the valuation date, your own deck and **Price you pay**; Fiscal, with state free carry and dividend withholding tax in a fold of their own, since they are jurisdiction details the country preset fills; Company and deal, which holds the bridge to equity value (head office, cash, debt, other assets). Last, set apart, **Financing analysis**: Funding the build (debt share, loan terms, the discount on new shares, a strategic partner) and Offtake. A standalone project value leaves these out. Each group shows a one-line summary when folded. A blank field uses the value shown in grey; a box that says *enter* has no typical value and needs your figure. |
| **DCF: Risks** | A compact table of the ten standard risks, one row each: the risk, the figure its setting gives this project now (for example capex US$348M, 2 mo late), a **Low / Med / High** switch and the value it takes. The amounts add up, in the foot, to the gap between value before and after risks. A row opens beneath to its slider from Low (left) through Medium to High (right) in quarter steps, nine positions in all, with the figure at each end, why it starts where it does, what would settle it, and a link to its chart and table. About half the height of the old list of sliders. |
| **DCF: Cases** | Cases side by side: the base case, each saved case and any unsaved moves, one column each, with its moves, risked NAV and the change from the base case, unrisked NAV, the risked IRR, for a listed company NAV a share and P/NAV, the breakeven price, payback and peak funding. Pick a case's name to use it. **Edit the moves** opens the six sliders behind the value bar's **Case** menu, each moving one driver on top of your inputs: price, capex, opex, recovery, grade and a later start. In bold next to each title: the figure the model uses now. At the slider ends: the figure at each end of its range. On the right: what that move is worth. **Save as a case** keeps the moves under a name in this browser; **Update** saves them over the case they came from; **Back to the base case** clears them. Two illustrative examples start the list (see below). The discount rate is set in the value bar. |
| **DCF: Sensitivities** (under the cases) | The eight inputs that move value most when each moves ±10% on its own, as a tornado, centred on the case in use. **Full view** opens every input, any one sensitivity across its range, and two drivers at once, each with a table. Every risk and case row has a chart button that opens its own chart and table. |
| **DCF: Value walk** (under the risks) | A waterfall from unrisked project NAV, through what each risk takes (biggest first), to risked project NAV, then the bridge (corporate G&A, cash, debt, other assets) to risked equity NAV, with the market cap dashed for a listed company. The figures sit in a column of their own; the walk as a table folds under it. |
| **DCF: Sensitivity table** (beside the walk) | Two drivers at once, one figure in every cell: pick the rows, the columns (price, discount rate, capex, opex, grade, recovery, start delay) and the figure (risked NAV, equity NAV, and for a listed company NAV a share and P/NAV; or the IRR). A heat map against the cell for now, which is outlined. |
| **DCF: Production profile** | Output by year as grey bars with the head grade as a line, as planned, before risks, and a table of a typical year in the first years against the life of mine: output, ore, grade, recovery, strip ratio, C1 (gold: cash cost) and AISC. Where the project has a year-by-year plan, grade, recovery, strip and output follow it. |
| **DCF: Debt cover** | Folded to one line: the loan, the lowest cover on your deck and on the Downside deck, and the covenant. Open, the loan (the debt share of the funding gap) repaid in equal payments, its cover by year on your deck and on the Downside deck, after risks, with the years below the covenant in red, the loan life cover, and the share of the range of outcomes' runs that break the covenant. |
| **DCF: Annual cash flow** | Folded to one line: the owner's peak funding and its year, the payback year and the total. Open, a chart of the owner's cash by year (in blue, out red) with its running total and the payback marked, then the year-by-year model, after or before risks. |
| **Comps** tab | A summary table first: each set (trading peers, takeovers, EV/resource) with the number used, its median and middle-half multiple (25th to 75th percentile), and the equity value those imply for your project, low, median and high, in US$M and, for a listed company, a share; the risked NAV from the DCF (price ±10%, rate ±1 point) sits in the foot for comparison. The figures are the football field's own, and the table exports like any other. A set's name takes you to it. Then trading peers (listed developers' EV ÷ their attributable study NPV), takeovers (the offer's value ÷ the target's NPV), with the independent experts' valuations in those takeovers folded under them, and deals per unit of resource. For each set: the value it implies (the middle half of the comparables you tick), a table with each comparable's figures and study basis, ending with the median and mean of the ones ticked (the mean from three), and under it a chart of each multiple against a driver of value (study stage, country risk premium, project size or date) with your project marked. Each comparable takes one line: its name with the ticker (or the acquirer) and a mark where it applies (**Filings** for a row read from the filings; **Added**, **Updated** or **Private** for one a person entered), its figures, the study basis, and a link naming its sources (or, for a row left out, the reason in a few words). The link opens a line beneath with the project, the full study basis and reason, the filings with pages, and the note; **Update**, **Edit** and **Delete** stay on the row. Tick or untick a row and the Overview's football field follows. NPV multiples apply to your study NPV, the basis peers are quoted on, or to the calculator's value before risks. **Build outcomes** comes last: six real builds' final or latest capex against the estimate at the decision to build, and first production against plan; they set the Capex and schedule risk (below). A **Use** column leaves any of them out, and with a valuation date only the outcomes public by then count. The chart shows each build; the table of every build, with its notes and announcement pages, folds under it. **Add a comparable**, **Import CSV** and **Export CSV** let people keep the list current (see below). |
| **Overview: Deal price** | Under the title, one line gives the basis: the deck, the rate real and nominal (and with the country premium), the case, the owner's share and the valuation date, so a screenshot carries its own footnote. Then the indicated equity value (and a share), and a table that bridges project NAV to equity NAV, risked and unrisked: project NAV (owner's share), less corporate G&A, plus cash, less debt, plus other assets, and NAV a share. Then market cap, P/NAV risked and unrisked, EV per unit of resource and the football field, **Equity value by method**: each method's bar labelled with its low and high, the median band shaded, the market cap dashed and, once you type a price under Range of outcomes, **You pay** as a solid line. For a listed company it draws in US$M or a share, in the currency the shares trade in. Each method's low, mid and high, with its basis, fold under it. Then **NAV on each price deck**: every deck in the Deck menu with your inputs, risks and case, its long-term price, risked and unrisked NAV, the IRR and, for a listed company, NAV a share and P/NAV; pick a deck's name to use it. Below, set apart as **Financing analysis**: the funding gap (after any strategic partner's investment), the partner's shares, the lowest debt cover on the deck and the Downside deck, and the fully funded NAV a share, risked. |
| **Overview: Key numbers** | Output, mine life, C1 (gold: cash cost) and AISC, breakeven price after risks, payback year, value ÷ capex, and the resource with value per unit of it, in each commodity's units (lithium: kt and LCE, US$/t; gold: koz, US$/oz, Moz; copper: kt of payable copper, US$/lb, Mt Cu). |
| **Overview: Range of outcomes** | Folded to one line: the 10th percentile, median and 90th percentile, and the share of runs that earn your rate at the market cap or your price. Open, 10,000 runs around your risk settings and the price deck: the 10th percentile, median, 90th percentile and average equity value, a histogram, the share of runs in which a price you type (the market cap when blank) earns your rate, the most to pay for the rate to be earned in the share of runs you choose (50–95%), every risk and the price at its 1-in-10 bad case at once, and each driver's share of the spread. See below. |
| **Overview: Diligence priorities** | The question behind each risk, ranked by the value riding on its answer (value at Low less value at High), with what it takes now, what it gains or loses if it proves Low or High, its share of the spread and a **Set it** link to its slider. The five that matter most show; the rest fold. |
| **Data** and **Checks** (footer) | The typical values with their ranges and study pages, the other data sources and the assumptions; and the checks that test the engine. |

Explanations sit behind the small **i** buttons rather than on the page. An input's **i** gives what it means, its typical value and range, and a **Sources** link to the study pages behind it. A risk's **i** gives its plain question, what each level does and why it starts where it does.

Gold decks: **Forecast** (REQ Sep 2026, Table 9.1, real: US$4,613/oz in 2026 falling to US$3,760 from 2031), **Spot** (US$3,700), **Consensus** and **Downside** (US$3,000). Copper decks: **Forecast** (REQ Sep 2026, Table 11.1, p106, real LME: US$6.11/lb in 2026 falling to US$5.26 from 2031), **Long term** (US$5.26) and **Downside** (US$4.58, the 2025 average). Default discount rates follow industry norms: 8% real for lithium and base metals, 5% for gold (KPMG, 2014, as cited in *What Drives Mining Project Value*); the lithium studies' median is also 8%.

Lithium price decks: **Forecast** (*Resources and Energy Quarterly*, Australian Department of Industry, Science and Resources, Sep 2026, real: US$2,411/t SC6 in 2026 falling to US$1,498 from 2031), **Spot** (US$2,105), **PLS study** (US$1,620, the long-term price in PLS's P2000 feasibility study) and **Downside** (US$817). A long-term price you enter replaces the deck's long-run price. The default discount rate is 8% real, the median across the studies.

## Pricing a deposit

### Inputs

| Group | Inputs | Used when you leave it blank |
|---|---|---|
| Deposit | Name; resource by category (Measured, Indicated, Inferred: Mt and % Li₂O); whether Inferred counts; mining method; underground share; strip ratio | Strip ratio 7.3 (median of 5); underground share 30% |
| Mine plan | Plan tonnes, grade and Inferred share from a study, or the share of the resource mined and dilution; ore per year; mining costs. Or the study's **year-by-year plan**: ore, grade, recovery, strip ratio and underground share for each year, typed into the table or pasted from a spreadsheet or a PDF table (years down the page or across; kt, Mt or t; waste tonnes become a strip ratio; total columns are dropped). **Start from these inputs** fills the table from the flat inputs to edit. | Plan share 48% (4 studies); dilution 5.75% (4); ore per year from Taylor's rule (life ≈ 0.2 × tonnes^0.25); open pit US$3.51 per tonne moved (4); underground US$54.03 per tonne of ore (2) |
| Processing | Route (DMS only, DMS + flotation, or whole-ore flotation); recovery; concentrate grade; processing cost; site G&A; by-product credit | Recovery 72.3% DMS (6) or 74.7% with flotation (3); processing US$20.29/t (4) or US$22.07/t (2); G&A US$6.50/t (4). No study in the typical values uses whole-ore flotation, so it takes the DMS + flotation figures: enter the study's own, as the Kathleen Valley example does |
| Haulage | Own plant, or truck ore to an existing plant; up to two legs to port (truck, rail, conveyor or barge: km × rate); port and loading; ocean freight; other per-tonne costs; infrastructure capex. Gold has one line instead: refining, transport and selling, per ounce | Road US$0.141 per t-km (4); ocean freight US$25/t (2); an existing plant costs 41% of building your own (1 case) |
| Fiscal | Country or state; royalty and what it's charged on (gross revenue or FOB value); income tax; mining tax on profit; private royalty; opening tax losses; opening tax base (capital spent before the valuation date and not yet deducted); and, in a fold of their own, state free carry and dividend withholding tax | Presets for Western Australia, Northern Territory, Ghana (the 2025 royalty that slides with the SC6 price, and the 13% free carry in the ratified Ewoyaa lease), Mali (pre-2023 terms) and Quebec (41.7% effective income and mining tax, from the Rose study). Private royalties, withholding tax and the opening tax base are zero unless entered. Any other country: Damodaran's corporate tax rate, and you enter the royalty. The country risk premium comes from Damodaran (Jan 2026) for all 178 countries in his table. |
| Capital | Initial capex, or **capex by year**: development, the part of it already committed, expansion and sustaining, a row a year from the valuation date, typed or pasted from a spreadsheet, with **first production** in quarters from the valuation date; sustaining capex; closure; receivables, inventory and payables in days; years to construction (whole years); build time; ramp-up; fixed costs in ramp-up | Capex US$98.8 per tonne of annual ore capacity (6 own-plant studies, November 2026 prices); sustaining US$35.2 per t of concentrate (6); closure US$18.4M (5); receivables 30 days of revenue (an assumption), with inventory 30 and payables 45 days of site costs (Tongon spreadsheet), or none of the three when receivables are 0; one year to construction; first production at the start of the year after the last development spend; no fixed costs in ramp-up |
| Company and deal | Who it is valued for; study stage and published study NPV; currency; share price and shares; cash, debt and other assets; head office | Head office US$14.9M a year (1: Liontown), valued in the bridge to equity value rather than in project NPV |
| Financing analysis | Funding the build: debt share of the funding gap, interest rate, repayment years, minimum debt cover, discount on new shares, a strategic partner's investment and premium. Offtake: share, term, floor, collar or fixed price | 50% debt at 6% real over 7 years, 1.3× minimum cover, new shares 10% below the price (all assumptions). These set the funding gap, the debt test and the fully funded value a share. Project NPV leaves them out, except an offtake's prices and, with a partner, a lower Funding risk |
| Price and rate | Valuation date; price deck, or **your own deck** (a price a year from the valuation date, typed or pasted, with its source); long-term price; **Price you pay**, which finds the long-term price at which that price is the equity value after risks; discount to the benchmark; discount rate; ownership | 1 January 2026; Forecast deck; 8% real; price received 4.0% below SC6 (2: Liontown 6.6%, PLS 1.3%, September quarter 2026) |

Each typical value is the median of the study points in `data/lithium_typicals.json`, converted to US$ at each study's own FX assumption. Costs from studies dated 2025 or earlier are brought to November 2026 prices with US CPI-U, the money of the price decks (real 2026 US$), though the default valuation date is still 1 January 2026: each study year's BLS annual average to the November 2026 index, 336.040 (2020 ×1.298, 2021 ×1.240, 2023 ×1.103, 2024 ×1.071, 2025 ×1.044). 2025's average is of its 11 published months, since BLS collected no October 2025 data. Studies from 2026 stay in their own dollars. A study loaded as your project gets the same factors; prices, ocean freight, by-product credits and tax losses are not escalated. CPI is a floor for mining costs, which rose faster. The own-plant capex median leaves out the Manna–Nova case, which has its own existing-plant ratio. The studies: Ewoyaa DFS (Jun 2023), Bougouni FS (Jan 2020), Shaakichiuwaanaan PEA (Aug 2024) and feasibility studies (Oct 2025, Nov 2026), Finniss Stage 1 DFS (Jul 2021) and restart study (May 2025), Rose FS (Aug 2023), Manna DFS (Dec 2025) and Manna–Nova integration study (Sep 2026), plus PLS and Liontown September 2026 quarterly actuals.

### What the calculator calculates

```
mine plan        = resource × plan share × (1 + dilution), at resource grade ÷ (1 + dilution)   [or the study's plan]
plan by year     = the study's schedule where given: ore, grade, recovery, strip ratio and underground share each year
                   (a blank cell takes the life-of-mine input); a faster rate, more tonnes or a slow ramp re-bins it
grade by year    = without a schedule, the plan grade; or an early grade for the first years, then the grade that
                   keeps the plan's metal
concentrate t    = ore × grade % × recovery ÷ concentrate grade %
deck             = the deck's price each year; your own deck: your price each year from the valuation date (a blank
                   year takes the year before), then your last price, or the long-term price where you set one
price            = SC6 price × concentrate grade ÷ 6 × (1 − price received below the benchmark)
revenue          = concentrate × price + by-product credit
royalties        = Σ rate × (gross revenue, or FOB value = revenue − ocean freight)
mining per t ore = (1 − UG share) × open-pit cost per t moved × (1 + strip) + UG share × UG cost, each year
site costs       = (mining + processing + G&A) per t ore, 40% fixed during a stoppage; in a ramp-up year, the fixed
                   share you set is also charged on the tonnes short of the rate the plan then reaches
logistics        = Σ legs (km × rate) + port, per t concentrate; ocean freight per t concentrate; other costs per t
head office      = overhead per year, from the valuation date until the mine stops: not a project cash flow;
                   it counts in AISC
working capital  = receivables (days of revenue) + inventory − payables (days of site costs), released at the end
capex            = input, or typical intensity × ore per year (× 41% for an existing plant), + infrastructure you must build;
                   the Funding risk adds financing costs. Or capex by year: development (the Capex risk moves all but the
                   committed part; the financing costs fall on all of it), expansion while the mine runs (with the Capex
                   risk) and sustaining (a figure replaces the rate per unit in a producing year)
tax              = max(0, taxable income after losses carried forward) × rate; capex and the opening tax base
                   depreciated by units of production; opening tax losses (an input) are used first
owner's FCF      = FCF × ownership × (1 − free carry) × (1 − withholding tax) when positive; FCF × ownership when negative
project NPV      = Σ owner's FCF × discount factor: unlevered and after tax
equity value     = project NPV − head office (present value at the same rate, before tax relief) + cash − debt
                   + other assets
pause or close   = if the cash margin (EBITDA − sustaining capex) turns negative and the price never recovers, the mine
                   closes and the rest of the ore stays in the ground; if it recovers, loss years are paused (care and
                   maintenance at the fixed 40% of site costs) and that ore is mined later. The owner takes the better path.
```

The build is spread over calendar years (`BUILD_PHASING`: 1 year 100%; 1.5 years 67/33; 2 years 40/60; 2.5 years 40/40/20; 3 years 25/45/30; 4 years 10/17/39/34, as the Cascabel PFS spends). Production starts when the build ends; a half-year build starts production mid-year. **Years to construction** counts whole years. With **capex by year**, the build follows the table and production starts at **First production**, in quarters from the valuation date (blank: the start of the year after the last development spend). A slow ramp-up runs at 50% then 75% of nameplate. **Fixed costs in ramp-up** (blank: none) charges that share of site costs on the tonnes short of the rate the plan then reaches, in each ramp-up year: the first years, at most three, below 95% of the highest rate in the plan's first four years.

Outputs: project NPV (owner's share, unlevered and after tax) before and after risks, equity value, IRR, capex, first production, the production profile and the annual cash flow. **NPV after risks** is the most you could pay for the project at your rate: the cash flows you expect with the risks applied, discounted at your real rate plus the country premium. It is not combined with a hurdle rate, which would count the risks twice.

**Valuation date** (Price and rate). Cash flows are discounted to 1 January 2026 unless you set a date: the model's years then run from it, each labelled by the year it ends in, and the year labels, first production, the basis line, the footer and the exports follow. The date leaves the value before risks alone. It changes the value after risks only through the Capex and schedule risk, which then counts only the builds whose outcomes were public by that date (see *Build outcomes and the capex risk*). The built-in decks, exchange rates, country premiums and typical costs stay as at late 2026, so for a past date enter what was known then: your own deck, the study's figures and the share price.

**Your own deck** (Price and rate): a price a year from the valuation date, in the commodity's benchmark and real money, typed, pasted from a spreadsheet (years down the page or across, with a long-term row if there is one) or started from the Forecast deck, with a line for its source. A blank year takes the year before; after the last year the price stays at your last, unless you set a long-term price. It joins the Deck menu as **Your deck**, and a case's price move scales every year of it.

**Price you pay** (Price and rate): type a price for the equity, in US$M or, for a listed company, a price a share, and the page finds the long-term price at which equity value after risks equals it, by bisection on the engine. The near-term years stay as the deck has them; **Use this price** sets it. The price box in the Range of outcomes holds the same price.

### The calculator against published studies

Each study runs with its own price deck and discount rate, no risks, at 100%:

| Study | Calculator | Study | Gap | IRR: calculator vs study |
|---|---|---|---|---|
| Ewoyaa DFS (Jun 2023), Ghana | US$1,431M | US$1,498M (p4) | −4.5% | 108% vs 105% |
| Finniss DFS (Jul 2021), Northern Territory | US$129M | US$119M (A$170M × 0.70, p2) | +8.8% | 49% vs 47% |
| Kathleen Valley DFS (Nov 2021), Western Australia | US$3,162M | US$3,066M (A$4.2B × 0.73, p11) | +3.1% | 66% vs 57% |
| Manna DFS (Dec 2025), Western Australia | US$309M | US$317M (A$472.4M × 0.67, p84) | −2.4% | 27% vs 26% |
| Diamba Sud FS (Jun 2026), Senegal | US$1,025M | US$1,009M (p259) | +1.6% | 47% vs 60% |
| Bankan DFS (Jun 2025), Guinea | US$1,395M | US$1,445M (p53) | −3.5% | 45% vs 46% |
| Cariboo FS (Jun 2025), British Columbia | US$684M | US$699M (C$943.5M ÷ 1.35, p604) | −2.1% | 25% vs 22% |
| Cascabel PFS (Mar 2024), Ecuador | US$3,069M | US$3,221M (p309) | −4.7% | 25% vs 24% |
| Copperwood FS (Mar 2023), Michigan | US$98M | US$119M (the study's after-tax rows, p453) | −17.3% | 13% vs 14% |

**Checks** passes each study within ±20%. Each study now runs on its own year-by-year plan, read from its production schedule: ore and grade every year, and recovery, strip ratio and underground share where the study gives them by year (Bankan gives all five; Kathleen Valley's recovery each year is its concentrate over its ore and grade; Manna, Ewoyaa, Finniss and Copperwood give no yearly recovery, Manna and Finniss no yearly strip, and Finniss no yearly underground share, so those take the life-of-mine figure). So the timing of high grade early and costly waste later is the study's own, and seven of the nine land within 5% of their published NPV (before the schedules, Manna was 16% under and Finniss 12% over). Mining cost year by year adds up to Bankan's and Diamba Sud's own totals within 1% (a check). What still differs: unit costs per tonne stay flat across the life; capex phasing follows `BUILD_PHASING`, not each study's spend (Ewoyaa's early production plant is entered as a one-year build, so its capex falls a little early); and IRR is more sensitive to that phasing than NPV is (Diamba Sud 47% against 60%, Kathleen Valley 66% against 57%). Finniss is 8.8% over. Copperwood is 17% under: its plan has no yearly recovery, and its after-tax rows differ from the US$168M headline by a "with equity" line the study does not explain. Treat the calculator as a first pass to decide whether a deposit deserves a study, not a substitute for one.


Where each preset's year-by-year plan comes from (PDF pages; each preset's comment in `index.html` has the detail):

| Study | Read from | By year | Life-of-mine figure used for |
|---|---|---|---|
| Manna DFS | Crusher feed chart, Figure 3 (p8), measured from its bars and grade lines | Ore, grade, underground share | Recovery (72.8%) and strip (14.9) |
| Ewoyaa DFS | Table 10 (p18); year 1 is the 14-month early production phase | Ore processed, grade, strip (waste per tonne processed) | Recovery |
| Finniss DFS | Table 7 (p24), FY22 to FY29 | Ore crushed, grade | Recovery (71.7%), strip and underground share: the pits and the underground feed through stockpiles |
| Kathleen Valley DFS | Figures 8 and 9 (p23), 2024–2046, measured from the chart images: 82.8 Mt at 1.30% and 13.98 Mt of SC6, as the study's 82.7 Mt, 1.30% and revenue imply | Ore processed, grade, recovery (each year's SC6 × 6% ÷ ore × grade), underground share (the open-pit ore goes through in 2024 and part of 2025) | Strip (6.8) on that open-pit ore; the 4 Mtpa expansion (A$65.6M) is carried in sustaining capital per tonne, as Cascabel's is |
| Diamba Sud FS | p261 (ore, grade, recovery) and p188 (waste) | Ore, grade, recovery, strip | – |
| Bankan DFS | p498 (feed, grade, recovery), p299 (open-pit waste) and p290 (underground ore) | All five | – |
| Cariboo FS | p605, Years 1–11 | Ore, grade, recovery | – (underground) |
| Cascabel PFS | p311, Years 1–28, with the pre-production ore in Year 1 | Ore, grade, recovery | The gold and silver credit, at its life-of-mine average per pound |
| Copperwood FS | p443, 2026–2036 | Ore, grade | Recovery (86%) |

Loading a study under **Start from** makes it your project: it is priced on the deck you choose rather than the study's own, the owner-level costs its NPV leaves out (head office, working capital, price received below the benchmark) return to their typical values, and the risks apply. That is why a loaded study shows a different value from its published NPV.

### Where the risks start

| Risk | Rule (a starting assumption to calibrate) |
|---|---|
| Resource and grade | Inferred share of the plan: under 5% Low, 5–20% Medium, over 20% High |
| Recovery | Testwork: pilot plant or variability Low, bench-scale Medium, none High |
| Ground and mining | Open pit with strip ratio up to 12:1 Low; steeper, or any underground, Medium |
| Infrastructure | Concentrate travels over 800 km to port High; diesel power Medium; grid, gas or hybrid power Low |
| People and operator | Has built and run a similar mine Low; has built a mine, but not spodumene, Medium; has not built a mine High |
| Capex and schedule | Capex from a feasibility study Low, PFS Medium, scoping study High. A blank capex (the typical value) High; your own number Medium. A loaded study's capex you change keeps the study's basis while it stays within the accuracy the study states: Manna, Ewoyaa and Diamba Sud ±15% (p9, p41, p246), Copperwood −10% to +15% (p413), Cariboo −20% to +30% (p562), Cascabel ±25% (p283). A study that states none takes its class's usual range among those that do: feasibility ±15% (Bankan, Finniss 2021), pre-feasibility ±25%, scoping ±30%. Beyond it, the capex is your own number: Medium, or High for a scoping study, since your figure is never treated as better founded than the study it replaced. Low, Medium and High are the build outcomes' 25th, 50th and 75th percentiles |
| Funding | Committed or in hand Low; not yet known Medium; no funding route yet High |
| Fiscal and legal | Country risk premium under 3% Low, 3–8% Medium, over 8% High (a proxy for fiscal instability). Countries with a recent state action on lithium or mining terms start at High: Zimbabwe and Namibia (export bans on raw or unprocessed ore, 2022 and 2023), Mexico (nationalisation, 2022), Chile (state control of strategic projects, 2023) and Mali (new mining code, 2023). Export bans are bigger than this risk's royalty event, so treat High as a floor. |
| Community and environment | Permits granted Low, in progress Medium, not applied for High |
| Political and security | Medium: the country premium applied once in full |

The study presets carry their testwork, power, permits, operator, capex basis and funding status. A new deposit doesn't, so a risk the inputs say nothing about starts at Medium. Move any slider to your own view; **Reset** puts them back.

Between the three stated settings, each slider has three more steps. A step blends the two settings either side in a straight line: Capex halfway from Medium to High is +25% and 9 months late. For a chance of an event, the chance blends and the size of the event stays (Fiscal halfway from Medium to High is a 37.5% chance of a two-point royalty rise), so the expected effect is a straight line too. Nothing beyond the stated Low, Medium and High settings is invented; to go further, use the what-if sliders.

Calibration evidence: Shaakichiuwaanaan's total development capex rose 44% from PEA to feasibility study (CA$1,374M to CA$1,978M) even as contingency fell from 24% to 11%, more than the Capex risk's High setting of +35%. Finniss's capex doubled and its haulage cost per tonne nearly tripled between its 2021 DFS and its 2025 restart study. Kathleen Valley recovered 60–63% during ramp-up against a 72% median in studies.

### Cases and sensitivities

**Cases** move one driver at a time on top of your inputs, which stay as entered:

| Slider | Range | What it moves |
|---|---|---|
| Price | −40% to +40% | Every year of the price deck |
| Capex | −50% to +50% | Initial capex, including infrastructure |
| Opex | −30% to +30% | Operating cost: mining, processing and site G&A per tonne |
| Recovery | −10 to +10 points | Recovery to the product sold |
| Grade | −20% to +20% | Head grade of the ore sent to the plant |
| Start delay | 0 to 4 years | Years before construction starts |

In bold next to each title is the figure the model uses now: the long-term price, the capex, opex per tonne of ore, the recovery, the grade and the year construction starts. The slider ends show the figure at each end of its range, and the right-hand column what that one move is worth. The value bar updates while a slider moves and shows the change against the base case. **Back to the base case** clears them.

A **case** is a named set of these moves. **Save as a case** keeps the moves now under a name, in this browser only; the value bar's **Case** menu switches to any saved case, and **Delete case** removes it. The base case moves nothing. Two illustrative examples start the list so the side-by-side table has something to compare: **Downside (example)**, price −20%, capex +20%, opex +10% and a year later, and **Upside (example)**, price +20%. They are illustrative moves, not forecasts: a fund's downside is its own call, so rename, update or delete them. Moving a slider away from a saved case makes an unsaved case, shown as a column of its own until you save it or go back. The discount rate is no longer a case move: it is set in the value bar, in half points, and a rate move saved by an earlier version is folded into the rate.

What a chart or table rests on, the **basis**, is stated once under the Deal price title and in the exports: the deck, the real rate and the same in nominal terms at 2% inflation (an assumption, for display only: the model works in real terms), the rate with the country premium, the case and its moves, the owner's share and the date cash flows are discounted to (1 Jan 2026 unless you set a valuation date, real US$). The footer, the Risked NAV note and both exports add that market data and filings run to 26 November 2026.

**Sensitivities** are centred on the case in use. The panel shows the eight inputs that move value after risks most when each moves 10% down and up on its own (one more year to construction counts as one), biggest first.

**A chart and a table for every sensitivity.** The chart button on each risk and case row, and the **Full view** button on the Sensitivities panel, open a full-size view (full screen on a phone) with three tabs:

- **Every input:** each of about 20 inputs moved down and up by 10%, 20% or 50% on its own, from the current case, plus one more year to construction. A tornado ranks them, and a table gives each input's figure now and after the move, the value after risks at each, and the swing. Inputs that are zero for this project are left out. Click an input's name for its own chart.
- **One at a time:** pick any of the six case moves, the inputs (the discount rate among them) or the ten risks, grouped under those three headings. A chart shows value after risks (and before risks, where it differs) across that driver's whole range, with the current setting and the breakeven marked, and the x-axis in the driver's own figures. The table gives each step's setting, its figure, the value before and after risks and the change from now.
- **Two drivers:** the sensitivity table, full size, with the same rows, columns and figure as on the DCF tab.

**The sensitivity table** moves two drivers at once on top of the case in use and fills every cell with a full run of the model at your risk settings: price, capex, opex and grade in steps of per cent, recovery and the real discount rate in points, the start in years. Under each step: the figure it gives (the long-term price, the rate, the capex and so on). The cell for now is outlined; the others shade blue where the figure is better and red where it is worse, in five steps against the largest change in the table (for P/NAV, lower is better). The rate never steps below zero: from a low rate the steps move up instead. The IRR does not depend on the discount rate, so a rate axis leaves it flat, and the note says so. Your choice of rows, columns and figure is kept in this browser.

**The value walk** works the takes out one after another, in the order of the Risks panel, so they add up exactly to the gap between unrisked and risked NAV. A risk taking under US$0.05M is left off the chart and named below it.

**NAV on each price deck** runs each deck with your long-term price (where you set one) and your case's price move; the deck in use is the value bar's own run.

### Key numbers and the exports

Output and unit costs are as planned, before risks; breakeven, payback and value per tonne are after risks.

| Number | How it is worked out |
|---|---|
| Output | Concentrate a year at full rate, and its lithium carbonate equivalent: Li₂O × 2.473 (molar masses) |
| Mine life | Plan tonnes ÷ ore per year |
| C1 | Mining, processing, site G&A, haulage to the ship and other per-tonne costs, less by-product credits, per tonne of concentrate over the life of mine, free on board |
| AISC | C1 plus royalties, sustaining capex and head office |
| Breakeven price | The flat SC6 price (real) at which value after risks is zero, found by bisection on the engine |
| Payback | The first production year in which the owner's cumulative cash after risks, undiscounted, turns positive |
| Value ÷ capex | NPV after risks ÷ initial capex, both at the owner's share |
| Resource | Resource tonnes × grade × 2.473, in Mt LCE (100%), and NPV after risks per tonne of the owner's share |

**Export** in the value bar saves an Excel model with live formulas, a two-page PDF memo, a CSV or the inputs file (see *Saving a run*). The CSV is one file: the results, the key numbers, the price deck and rates, each risk's setting, figure and value taken, the case moves, the inputs used (with the case moves) and the annual cash flow, after or before risks as the table shows. The CSV and the Excel model also carry the value walk, NAV on each price deck and the sensitivity table as you have set it (the workbook as **Walk** and **Decks** sheets and a block under **Sensitivities**). Inside claude.ai the viewer confirms the save; a copy opened on its own downloads directly.

**One chart or table at a time.** The download button at the top right of each panel (on a folded panel, in its summary line) lists what the panel holds. A chart saves as **PNG** (twice screen size) or **SVG** (sharp in slides), redrawn at 960px wide in the light theme whatever the screen, with its title, the project, its legend and the basis as a footnote. A table **copies** (tab-separated: it pastes into Excel or a slide as cells) or saves as **CSV**, with the title, the basis and the units above it and money as numbers in US$M. Panels with exports: the key assumptions, the risks, the cases, the value walk, the sensitivity table, sensitivities, production profile, debt cover, annual cash flow, deal price (each of its tables and the football field), key numbers, range of outcomes, the comps summary, each comps section (the takeovers with the experts' table) and the full sensitivity view.

### Saving a run

**Save inputs** (beside the key assumptions on the Inputs tab, under the study line, and in the **Export** menu) writes the run to one JSON file named after the project: every input, the year-by-year plan and capex by year, the builds you left out, the risk settings, the case moves, the deck (your own deck too), the discount rate and long-term price, the comparables you ticked, the price you pay and the range-of-outcomes settings, with the equity value it gave and the time it was saved. **Open inputs** reads one back and replaces the run here, with **Undo** for one step, and the note says whether the equity value is the same as when it was saved. Use it to keep versions of a valuation, send one to a colleague or move it to another computer; the browser's own copy stays in that browser.

A file is data only: nothing in it runs. Before use it is checked field by field. A number must be in its box's range, a choice one the page offers, a date one it can use and a build one it knows; the schedule and capex tables hold numbers only; the study's own notes (testwork, power, permits, operator, capex basis) come from the page's copy of the study. What fails is left blank and named in the note. A file from a newer version of the page, or not from this page, is not opened.

## Deal price, for funds, private equity and banks

The **Deal price** panel turns the project value into a company value and a rough price.

- **Project NAV** (risked: after the risk settings; unrisked: with every risk off) is unlevered and after tax: the owner's share of the project's cash flows after capex, royalties and tax, with no debt and before the company's head office.
- **Equity NAV** bridges from it, line by line in the panel's table: project NAV − corporate G&A (the present value of head office (from 2026 until the mine stops, at the same rate, before tax relief) + cash − debt + other assets, all from **Company and deal** (share price, shares, cash, debt and other assets in A$, C$, £ or US$; exchange rates from the RBA, 26 Nov 2026, the Bank of Canada, 10 Nov 2026, and the market, 25 Nov 2026). Head office still counts in AISC. The Funding risk's financing costs stay inside project NPV after risks as a risk cost, for the chance the build is funded late or dear; they are not debt.
- **P/NAV**, risked and unrisked: market cap ÷ equity NAV; and **EV per unit of resource** (t LCE, oz, lb Cu).
- **Financing analysis**, set apart below the football field because a standalone value leaves it out: the funding gap (capex less cash, after any partner's investment), the lowest debt cover, and the **fully funded NAV a share, risked**: the gap is raised as debt (50% when blank, an assumption) and new shares issued 10% below the price (an assumption), and the value spreads over the new share count.

The football field, **Equity value by method**, draws each method's range with its low and high written at the bar's ends (under the bar on a phone), the shaded band, the market cap as a dashed line and, once you type a price under Range of outcomes, **You pay** as a solid one. For a listed company **US$M** and **A share** (A$, C$, £ or US$) switch it to equity value a share in the currency the shares trade in, with the share price as the dashed line. Each method's low, mid and high, with its basis, fold under the chart:

| Method | How |
|---|---|
| Risked NAV (DCF) | Your settings; price ±10% and the discount rate ±1 point |
| Risked NAV, funded buyer | The same with People and Funding at Low: a buyer that runs and pays for the build |
| Trading peers | Listed developers' EV ÷ attributable study NPV (25th to 75th percentile), applied to the published study NPV |
| Takeovers | Prices paid ÷ the target's study NPV, applied the same way |
| Stage multiple | *What Drives Mining Project Value*, section 1.1 note 5: scoping 0.10–0.25×, PFS 0.25–0.50×, FS 0.50–0.85×, in construction 0.80–1.0× study NPV (analytical judgement, not a measured sample) |
| EV/resource (precedents) | Prices paid per unit of resource, times your resource |

The shaded band runs from the median low to the median high of the methods. Multiples apply to the **published study NPV** (an input; without it, to value before risks).

**Market data** (`data/comps.json`, built from `data/research/` and `data/research/filings/`): five DFS/FS lithium developers traded at 0.01–0.15× study NPV in late November 2026 (median 0.03×); three lithium takeovers paid 0.16–0.33× (median 0.20×: Titan for Global Lithium and Huayou for Atlantic Lithium in 2026 on an EV basis, and Pilbara Minerals for Latin Resources on its scoping study in 2024, on equity value); five copper developers traded at 0.07–0.29× (median 0.11×) and five copper takeovers paid 0.04–0.62× (median 0.32×); five gold developers traded at 0.12–0.39× (median 0.22×), and five gold takeovers paid 0.30–1.44× (median 0.71×), from Perseus for OreCorp to Northern Star for De Grey; Gold Fields' 2.47× for Osisko is shown but not used, because it already owned the other half of Windfall. Copper deals per pound run from 0.6¢ (Alta Copper's 2.0 Bt) to 15.5¢ (New World's high-grade Antler), median 8.0¢ from four. The 2026 takeovers of Global Lithium, Atlantic Lithium and Ausgold (and Perseus's offer for Predictive), 32 of the 40 deals per unit of resource and the experts' valuations were read from the deal documents, and nine of the eighteen listed developers take their shares, cash and debt from their September 2026 filings. Share prices and the other peers came through web search in November 2026, and the December 2026 rows below through web search in December.

**December 2026 rows** (`data/research/comps_web_dec2026.json`, collected on 9 Dec 2026 from company releases, filings and press coverage): five gold takeovers (De Grey 1.44×, Osisko 2.47×, Sabina 1.02×, Vista 0.36×, OreCorp 0.30×), two copper takeovers (Josemaria 0.32×, Arizona Sonoran 0.62×), Latin Resources (0.16×), and copper deals per pound for New World (15.5¢, copper equivalent) and Arizona Sonoran (13.0¢, copper only). Two are shown but not used: Osisko, because Gold Fields already owned half of Windfall and bought out its partner, so the price buys full control and the district (the page leaves out Ganfeng's 5% of Goulamina for the same reason); and Mitsubishi's US$600M for 30% of Copper World (1.82×, 18.0¢), a project stake with offtake rights and a development contribution. Without Osisko the gold takeovers' middle half is 0.36–1.02× (0.44–1.33× with it). New World's row now prices Kinterra's winning A$0.067 cash (0.32×) in place of the A$0.05 Central Asia Metals had agreed (0.24×). Each row's note gives the share count, cash, debt, exchange rate and study behind its figures, and every figure is the arithmetic of those inputs; none carries the Filings mark. Open items, most important first:

- OreCorp's net cash of about A$23M comes from a market note, not a filing: check its December 2023 quarterly.
- Latin Resources' cash is not netted (its June 2024 quarterly would move the 0.16× a little), and its PEA rested on a 45.2 Mt resource that was 77.7 Mt by the deal.
- Sabina counts the US$62.3M Wheaton stream deposit drawn by December 2022 as a claim ahead of shareholders, as the page treats prepayments: 1.02×, or 0.94× without it.
- Arizona Sonoran's net cash of about US$54M is inferred from Hudbay's two stated figures, and its 11 billion lb is the Measured and Indicated headline; add Inferred if the other copper deals include it.
- New World's A$1 = US$0.653 is approximate for July 2025, and its per-pound figure uses the 11.4 Mt behind the 2024 PFS; a May 2025 resource update exists.
- A study priced below the market at the deal lifts P/NAV: Hemi's DFS deck was A$2,700/oz while De Grey's September 2024 quarterly put spot near A$3,950. Like every row, these are compared on their study's own deck.
- De Grey, Latin Resources and OreCorp each had a scheme booklet or expert's report; reading it would bring the row up to the Filings rows' standard.

Considered and left out: more gold deals per ounce (MinVal's 23 are normalised to the gold price of 17 Aug 2026, so new ones would need the same factor to line up); Kodal–Hainan (Bougouni) and Ganfeng–Goulamina as takeovers (the money funded the build, so a price-to-NPV multiple would mislead); Rupert–Agnico (the value rests on CVRs, and the study NPV was not found); Filo–BHP/Lundin (priced on a sulphide discovery the oxide PFS leaves out); Marathon–Calibre (it needs the 2022 FS NPV and Marathon's drawn debt at September 2023); and producer deals.

### Deals, experts and peers from the filings

The uploaded deal documents and company filings were read page by page into `data/research/filings/`, and every figure taken from them carries its document and page (the PDF page; where a document prints other page numbers the extraction notes the offset). Rows built from them are marked **Filings** on the Comps tab.

- **Takeovers, on an EV basis**: fully diluted equity at the offer, less cash, plus borrowings, over the target's share of its study NPV. OceanaGold for Ausgold 0.71× (A$1.36 a share; DFS NPV5 A$1,028M at A$4,300/oz). Titan for Global Lithium 0.33× (A$1.15 cash; against the Manna-Nova Integration Study's NPV8 of A$946M; the Manna DFS alone was A$472M). Huayou for Atlantic Lithium 0.20× (US$0.25486 cash; against Atlantic's 67.425% of the 2023 DFS NPV8 of US$1,497.9M, the share the expert counts; Huayou also paid Elevra US$71M for its rights). Perseus's binding offer for Predictive Discovery (0.80×, December 2025) is shown but not used: it was terminated two weeks later.
- **Deals per unit of resource**, as each expert's technical specialist normalised them: MinVal's 23 Australian gold transactions (Ausgold scheme booklet, Appendix B) at the gold price of 17 Aug 2026, US$16–277/oz (median US$80); SRK's seven Western Australian lithium transactions (Global Lithium scheme booklet, Appendix A) and Snowden Optiro's two (Atlantic Lithium scheme booklet, Table B1) at October 2026 prices, in US$ per tonne of LCE at 2.473 t LCE per t Li2O. With the earlier web-search deals, ten of the twelve lithium deals are used by default (US$8–485/t LCE, median US$135); Ganfeng's purchase of 5% of Goulamina is not, because it already held 55%.
- **Independent experts** (a table under Takeovers): each expert's value a share against the offer, and its value of 100% of the project against the study NPV; each expert's method folds with its sources. Lonergan Edwards valued Katanning at 0.68–0.78× the DFS NPV, BDO valued Manna at 0.12–0.32× the Integration Study and Ewoyaa at 0.05–0.13× the 2023 DFS; all three found the offer fair and reasonable. The experts' discount rates (12.5–16% nominal), price decks and technical adjustments are listed with each.
- **Trading peers**: Wildcat, PMET, Delta, Astral, Saturn, Turaco, Hot Chili, Caravel and Western Copper take their shares on issue, cash and borrowings from their September 2026 quarterlies, annual reports, financial statements and Appendix 2As, and Wildcat, PMET, Astral and Western Copper their study NPV too. Leases are left out of debt, as for the takeovers. The share prices are still the November 2026 web-search quotes. Caravel moved most, from 0.05× to 0.07×: the search had A$34.7M of cash and no debt, and the filings give A$16.8M of cash and a A$16.8M loan. Turaco keeps its share count from before its November placement, to match its September cash; Wildcat adds the A$4.0M its November share issue raised.
- **Exchange rates**: every trading peer now converts at the page's rates for 26 Nov 2026 (A$1 = US$0.6631, C$1 = US$0.7026, Xe), the date of the share prices. The research had used rates from company documents (A$1 = US$0.72, from Atlantic's May offer), which put EVs up to 9% high and moved P/NAV wherever the EV and the NPV are in different currencies (Lithium Ionic 0.033× to 0.032×, Los Andes 0.089× to 0.087×). Takeovers keep the rate of their own announcement.

### Calibration: who owns the project

The risk settings were tested against these prices, each as a share of the project's value before risks (100%, the forecast deck, 8% real; figures as at December 2026, with costs at November 2026 prices). The Manna DFS as the listed owner stands (a team that has not built a mine, no funding yet) keeps 23% after risks (US$100M of US$426M); lithium developers trade at 3–6% of their study NPV (the middle half of the trading peers), a different basis but a far lower share. For a funded, experienced buyer (People and Funding at Low) Manna keeps 65%, above the 48% that Titan's offer for Global Lithium implies (an EV of US$206M). **Valued for** (Company and deal) switches between the two views. Ewoyaa as a buyer keeps 33%, close to the 30% that Huayou's offer implies (US$205M for Atlantic's 77.5% of the project after Ghana's 13% free carry, so US$264M for the whole of it). So for Manna the settings are less cautious than the market and Titan were, and for Ewoyaa about as cautious as Huayou. The buyers also priced on their own decks, so not all of the gap is risk; the football field sets the risked value beside these prices.

## Range of outcomes and what to pay

The **Range of outcomes** panel asks what the value after risks hides: how wide the outcomes run, and what that means for a bid. It is folded to one line (the 10th percentile, median and 90th percentile, and the share of runs that earn your rate at the market cap or your price) and opens to the histogram, the price box, the share-of-runs slider and the drivers.

**How a run works.** Each of the 10,000 runs draws every risk around its setting now and a price path around the deck, then values the project with the same engine as the main case.

- **A risk's draws average its setting**, so the runs centre close to the value after risks (within 0.2 standard deviations for every study example; a check). Its middle four runs in five (10th to 90th percentile) span one setting either side: at Medium, as wide as the gap from Low to High; at Low or High, the step to Medium carried on past the end. Costs, grade and recovery are normal; capex overruns, delays and financing costs are lognormal, so they never go below zero (no build in the history came in under its estimate). A risk's parts move together (a capex overrun comes with its delay); the risks are independent of each other and of the price.
- **Events happen or not.** A yearly chance of a stoppage is drawn year by year; a royalty rise and a bigger state stake happen at their stated chance, from year one, two or three with equal odds. The main case takes their expected values; the runs take the events.
- **Political risk stays in the discount rate**, as the country premium at its setting.
- **Prices** wander around the deck and are pulled back to it: the log price follows an Ornstein–Uhlenbeck process in yearly steps, scaled so that each year's price averages the deck. The settings are fitted to price history (`data/price_spreads.json`, from `tools/fit_price_spreads.py` and `data/prices_history.json`): gold 13% a year, with swings halving in 7 years; copper 22% and 5 years; spodumene 62% and 3 years. How far prices move is well pinned down: annual averages from the World Bank Pink Sheet, 1990–2025, give shocks of 12.2% a year for gold and 20.7% for copper, and the REQ's own series agree; quarterly China spodumene prices (REQ Table 30, 2018–2026) give 30% a quarter. How fast they come back is not: the fits give half-lives of 3–6 years before a small-sample correction and, in most windows, no reversion at all after it. So the half-lives are judgements anchored on the fits: gold's on Carpantier (2020, UCLouvain IRES discussion paper 2020036: 77–104 months), copper's on the bias-corrected 1960–2025 fit (4.9 years), spodumene's on its uncorrected fit (3.1 years), since one boom and bust is too short a history to correct. No US CPI series could be fetched in the build session, so the fits use nominal prices with a linear trend, and 1990–2025, when inflation was low and steady, for the volatility. **Price spread** in the panel changes them for the project's commodity; a volatility of 0 shows the risks alone.
- **A run cannot see ahead.** It pauses any year that would lose more than its fixed costs and mines that ore at the end; it never closes early. The main case chooses with the deck known, which flatters runs with random prices. Costs do not move with the price, and exchange rates are fixed.
- **The same random numbers every time** (seed 20260101; each run and each risk has its own stream), so changing one input changes the result through that input only. The runs go in short slices after each change, so the page stays responsive; on a laptop they take under a second.

**What it shows.** Equity value (NPV after risks plus cash, less debt, plus other assets) at the 10th percentile, median and 90th percentile, and the average next to the value after risks. The average can differ where the model is not a straight line: a royalty that slides with the price (Ecuador), tax, pausing in bad years and delays (Cascabel's average is about US$35M above its −US$21M after risks, against a spread of about US$565M). The histogram is blue where the price you pay earns your rate and red where it falls short.

- **Chance a price earns the rate**: the share of runs worth at least the price, since a run worth more than you paid returns more than the discount rate. Blank, it tests the market cap when the company is listed, otherwise the equity value after risks. Type the price in US$M or, for a listed company, as a price a share.
- **Most to pay**: the value that the share of runs you choose exceed (the slider is **Share of runs that must earn the rate**): at 80%, the 20th percentile, and the panel reads "In 80% of the simulated runs, paying no more than US$X earns 8.0% or more". Below zero, no price earns the rate in that share of runs, and the panel says so. A line under it states what the runs assume (your inputs and risk settings, the price's volatility and half-life, the number of runs): these are shares of simulated outcomes, not measured odds.
- **Stacking cautious cases**: every risk and the price at its 1-in-10 bad case at once (each draw at its 90th percentile, a royalty rise and a bigger state stake from year one if more likely than one in ten, stoppages at the 90th percentile of their count, each year's price at its 10th percentile). Across the study examples, between about 0.1% and 4.5% of runs come out that low: pricing on it counts the downside many times over.
- **What drives the spread**: each driver's squared standardised slope from a least-squares fit of the value on what each run drew, as a share of their total; the panel gives the fit's R² (0.38–0.93 across the examples: the skewed capex overruns fit a straight line less well). Price dominates for most projects; for Cascabel, capex drives about half the spread.

**Diligence priorities** ranks each risk's question by the value riding on its answer: value after risks with the risk at Low, less with it at High, the other risks as set. The questions are the project's own (from its testwork, permits, capex basis and funding, as under *Where the risks start*). The Excel workbook adds **Range** and **Questions** sheets, the CSV both sections, and the PDF memo a page with the range, the top six questions, the risks and the sensitivities.

## Offtake, partner and debt

**Offtake** (Inputs, under Financing analysis) sells a share of output for a number of years from first production on its own terms: the market price with a **floor**, the market price between a **floor and a cap**, or a **fixed price**, all in today's money like the price decks. The rest sells at the market. A floor below the deck changes nothing in the main case, whose prices are the deck's: its value is in the bad price paths it cuts off, so the range of outcomes runs the same first 2,000 runs with and without it and sets the two side by side (on the Manna DFS, a floor at US$1,200/t on 60% of output for five years lifts the 10th percentile by about US$80M and the average by about US$30M). A fixed price or a cap below the deck lowers the main case; a fixed price above it raises it.

**Strategic partner** (Funding the build, under Financing analysis): new shares bought by a partner, often the offtaker, at a premium to the share price. Its money cuts the funding gap, and the fully funded value per share counts its shares. An offtake for at least half the output for five years or more, together with a partner's investment, starts **Funding** a step lower (Medium to Low, High to Medium), a judgement rule like the other starting rules.

**Debt cover** (DCF tab). The loan is the debt share of the funding gap (50% when blank). It is drawn as the build spends; its interest, at a real rate (6% when blank, an assumption), is added to it until the end of the first production year, a ramp-up year that lenders do not test; then it is repaid in equal yearly payments (7 years when blank, an assumption). Each year's cover is the owner's cash from operations after tax, mining tax, sustaining capex and working capital, divided by that year's payment, and a year below the minimum (1.3× when blank, an assumption) breaks the covenant. Tax is the model's own, before any interest deduction, so the cover errs low. Capex overruns in the risk settings fall on equity; the loan stays as planned. The test runs on your deck and on the Downside deck, both after risks; a mine that does not pay to run, or stops while the loan is still owed, has not repaid it. The **loan life cover** is the present value of that cash over the repayment years at the loan's rate, divided by the loan at first production.

In the range of outcomes each run tests the loan too, so the panel gives the share of runs that break the covenant at least once. That share leans on the price spread: on the deck every study example keeps 1.3×, but with lithium's 62% a year volatility Manna breaks it in about 90% of runs (15% with the price held at the deck), the gold examples in 0–16%, Cascabel in about 11% and Copperwood in about 60%. No debt service reserve, cash sweep or sculpted repayment is modelled.

## Build outcomes and the capex risk

**Build outcomes** (Comps tab) answers the question bankers ask of a feasibility study: how often do builds come in within 40% of its capex? Ten mines' announcements from the data pack (section A: the study or decision-to-build release, then the updates, results and first-production releases) were read page by page into `data/research/build_outcomes/`, and `tools/compile_builds.py` compiles them into `data/build_outcomes.json` and the page. Each comparison is the final cost, or the latest estimate when the build was not finished or no final figure was published, against the estimate at the decision to build (the study's, where the documents give no FID figure). A company's "on time and on budget" counts as 1.0×. Every figure keeps the currency and dollar basis its document states, and the notes say where the two sides differ.

| Build | Estimate | Final or latest | ÷ estimate | First production | Caveats |
|---|---|---|---|---|---|
| Motheo (Sandfire, Botswana, copper) | US$259M, FID Dec 2020 | "on time and on budget" (2023 annual report, p9) | 1.00× | 2 months late | no figure |
| Koné (Montage, Côte d'Ivoire, gold) | US$835M, FID Dec 2024 | US$860M, Oct 2025 | 1.03× | 9 months early | not finished; oxide circuit added |
| Mt Holland (Covalent, WA, lithium) | A$950M, FID Feb 2021, Wesfarmers' 50% | A$1,139M spent since FID | 1.20× | 7 months late (hydroxide) | real 2021 estimate against actual spend |
| Quebrada Blanca 2 (Teck, Chile, copper) | US$4,739M, sanction Dec 2018 | US$8.6–8.8B guidance, Oct 2023 | 1.84× | not in the documents | estimate excludes escalation; guidance basis unstated |
| Kathleen Valley (Liontown, WA, lithium) | A$473M, DFS Nov 2021 | A$951M, Sep 2023 | 2.01× | 1 month late | no FID figure in the documents; plant 2.5 to 3 Mtpa and scope added |
| Côté (IAMGOLD, Ontario, gold) | US$1,304M, decision Jul 2020 | US$2,965M revised budget, Aug 2022 | 2.27× | 8 months late (commercial) | mid-build budget with escalation |

Three of six finished within 40% of the estimate; the other three came in at 1.8–2.3×. The middle half runs from 1.07× to 1.97× (median 1.52×). First production came a median 2 months late (9 months early to 10 late, seven builds; Finniss and Bellevue count for the schedule only, Greenstone and Goulamina for neither).

**They set the Capex and schedule risk.** Low, Medium and High are the builds' 25th, 50th and 75th percentiles: capex +7%, +52% and +97% over the estimate, and 1.5, 2 and 7.5 months late. A feasibility estimate still starts at Low, a pre-feasibility one at Medium and anything earlier at High. In the range of outcomes, capex overruns are lognormal around the setting, so they never go below the estimate, as none of the six did. The levels are computed from `BUILDS` in the page, so adding a build moves them. Six builds, most during the 2021–23 cost surge and two of them large, are a small sample: the effect on value after risks is in the calibration note above, and `DATA_GAPS.md` lists what would widen it.

**Known by the valuation date.** Each build's final cost and first production carry the date of the document they come from (`finalKnown` and `slipKnown` in `data/build_outcomes.json`, from the document dates in `data/research/build_outcomes/documents.json`). With a valuation date set, only the outcomes public by then set the levels: at 29 September 2023, three final costs (Kathleen Valley, Côté and Motheo) and two first productions (Finniss and Motheo), for capex +51%, +101% and +114%. A **Use** column leaves builds out, such as the project you are valuing: without Kathleen Valley, two final costs give +32%, +64% and +96%. With no final cost left, the levels fall back to the starting assumptions (capex +0%, +15% and +35%; 0, 6 and 12 months late), and the panel warns when few builds remain. Builds not used are drawn hollow and named, and the CSV and Excel sheets say whether each sets the risk.

## Comparables people add

Anyone who can change the page adds comparables on the Comps tab: a trading peer, a takeover or a deal priced per unit of resource. A row keeps what was entered (share price, shares, cash and debt in the company's currency, or the EV; the study NPV and ownership, or the NAV; the deal value; the contained resource), and the page works out EV, NAV, P/NAV and the per-unit price the same way for every row, at the page's exchange rate unless one is given. Every row needs a name, a country from the list and a source (a link starting https://, or a note); the form says what is missing and previews the multiple as you type. **Update** on a built-in row starts from its figures and replaces it (the newest update wins); **Revert** brings the built-in figures back. Delete has Undo.

**Where they are kept.** On the published page, in its shared database: the team's rows (collection `comps`) are read by everyone who can open the page and changed by those at Contributor or above; Viewers and Commenters see them but cannot change them, and the page hides the controls when the platform says so. **Keep it private** puts a row in the person's own subtree (`data/users/<id>/mre/comps`), which nobody else reads, the owner included: use it for licensed data (Capital IQ, FactSet and the like) that should not be shared. Rows store the author's id, never a name; names are looked up when the page draws them. In a copy of the file, rows stay in that browser (`localStorage`); export a CSV to move them. Claude can also add or update rows in the shared database directly, without republishing the page, from a session whose connection reaches the page's database: Claude Code on your own computer does; a cloud session's connection may refuse database calls. For colleagues to add rows, give them Contributor access in the page's Share menu (or set the organization's access to Contributor); Viewers see the list but cannot change it.

**CSV.** The template's columns: `kind, commodity, name, ticker, acquirer, project, country, stage, date, currency, fx_usd, share_price, shares_m, cash_m, debt_m, ev_usd_m, study_npv_m, npv_currency, ownership_pct, nav_usd_m, deal_value_m, resource, study_basis, source_url, note` (resource for deals: lithium Mt LCE, gold Moz, copper Mt Cu). Import checks every row first and shows what each still needs; rows named Example are skipped, unknown columns are ignored, up to 200 rows at a time, and a row whose name matches one already there updates it, so an exported file comes back in as updates. Export writes every comparable for the commodity in those columns, plus where it came from, whether it is used and its multiple. Values from the database or a file are treated as text: escaped when drawn, links only if they start https://.

## Gold and copper

The same engine values gold (payable ounces from grade, recovery and payability, less refining and transport per ounce) and copper concentrate (payable pounds priced net of the treatment charge per dry tonne and the refining charge per pound; haulage and freight per wet tonne). Key numbers, the deal price, the exports and the sensitivities follow the commodity's units.

**Studies to start from.** Five technical reports, uploaded as PDFs, were read page by page into `data/studies/`: G02 Bankan DFS (Predictive Discovery, Guinea), G03 Diamba Sud FS (Fortuna, Senegal), G07 Cariboo FS (Osisko Development, British Columbia), C07 Cascabel PFS (SolGold, Ecuador) and C03 Copperwood FS update (Highland Copper, Michigan). Every figure carries its page and quote. Each is a **Start from** example and a check (table above). How each was entered:

- Diamba Sud: resources are reported outside the reserves, so Indicated is the Probable reserve plus the Indicated resource outside it. The 40% investment tax credit (p263) is entered as US$530M of opening tax losses (0.40 × US$397.5M ÷ 30%), without its five-year limit and cap at half of taxable income. Early grade 2.30 g/t for four years (p261).
- Bankan: processing includes tailings handling; US$142M of sunk costs as opening tax losses (p494). The DFS models no state stake, so as your project it takes Guinea's 15% free carry. Early grade 1.89 g/t for six years (p498).
- Cariboo: C$ at the study's 1.35 per US$. It sells doré and a flotation concentrate, so payability is the blend (98.8%) and refining and transport (US$56/oz) carries the concentrate's trucking, freight, treatment and refining. Osisko Gold Royalties' 5% NSR is a 4.88% private royalty. Opening tax pools of US$396M are inferred: the report says they include C$38.6M of sunk costs (p603), and its C$385.4M of income tax implies about C$534M in all (DATA_GAPS). Without them the calculator sits 21% below the study. Early grade 3.84 g/t for five years (p605).
- Copperwood: an underground room-and-pillar mine at 2.5 Mtpa (88% and 96% of that in its first two years), built over two years, early grade 1.67% Cu for four years against 1.45% over the plan (p443). Mining US$24.02, processing 14.63 and G&A 4.03 per tonne milled (p430); recovery 86%, concentrate 24.7% Cu at 9% moisture. TC US$65/dmt and RC US$0.065/lb, the Section 19 terms the model's totals fit (the summary table says 70 and 0.070). The concentrate goes 180 km by road train, then by rail to the Horne smelter: US$98.89/wmt, entered as the road leg plus a per-tonne charge. Royalties (a sliding leaseholder NSR at its 4% top rate, Osisko's 1.5% copper NSR, 11.5% of silver) and Michigan's 2.75% severance tax are 7.41% of gross revenue at the study's prices; federal income tax is 21%, with US percentage depletion (below). The study's headline NPV8 of US$167.6M (IRR 17.6%) uses a "with equity" cash-flow line US$56M above the rows printed above it, which the report does not explain; those rows give US$119M (14.4%) at its 8% and mid-year timing, and the check compares with them (the calculator: US$98.2M, 13.2%). The published NPV for the market multiples stays the headline.
- Cascabel: a block cave at 12 Mtpa for five years, then 24 Mtpa (the ramp), built over four years. Gold and silver are a by-product credit of US$1.95 per pound of copper at the study's prices (p306); as your project the gold is repriced to the gold Forecast deck's long-term US$3,760/oz (US$4.14/lb). Royalties at the study's prices are 6.76% of gross; as your project, Ecuador's sliding royalty plus the two private royalties. Profit sharing (15%) is a mining tax on profit; income tax 20% assumes its pending investment protection agreement. Early grade 0.82% Cu for ten years (p311).

**US percentage depletion.** A project in the United States deducts percentage depletion before income tax (IRC §613): 15% of its gross income from mining (revenue net of royalties and the haul to the buyer) for gold, silver and copper, 22% for lithium, up to half of its taxable income before depletion. It halves the gap between the calculator's tax and Copperwood's (US$63M against the study's US$34.8M; the rest is the study's accelerated depreciation and sunk costs). Cost depletion and the alternative minimum tax are not modelled.

**Early grade** (Mine plan): many mines start on richer ore. The first years run at the early grade and the rest at the grade that keeps the plan's metal, so the total is unchanged. **Opening tax losses** (Fiscal): past losses and pools, deducted before tax is charged; in British Columbia they also open the mineral-tax account, so the 13% stage starts later.

Typical values combine those reports (with pages) and the web-search research in `data/research/` (without), compiled by `tools/compile_typicals_au_cu.py` into `data/gold_typicals.json` and `data/copper_typicals.json`. Gold: recovery 91.2% in a CIL mill (4 studies) and 92.6% with gravity and flotation (1), mill processing US$16.1/t (3), site G&A US$6.0/t (4), open-pit mining US$4.99/t moved (2), underground US$54.0/t ore (2), sustaining US$63/oz (3), refining and transport US$2.85/oz (3), payability 100% (3), capex US$142 per tonne of yearly capacity (4), closure US$42M (4), strip 2.7 (4), dilution 6.9% (2), plan share 51% of the resource (3). Copper: recovery 87.2% (4), concentrate grade 24.6% Cu (4), payability 95.5% (2), TC US$72/dmt and RC US$0.072/lb (2: long-term study assumptions; 2025–26 smelter terms were far lower), moisture 8.5% (2), capex US$68 per tonne of yearly capacity (4), underground mining US$16.6/t (2: block caving US$6.8, room-and-pillar US$26.5), sustaining US$0.44/lb (3). Copper processing, site G&A and closure have no typical value: the two page-cited studies sit at opposite ends of scale (Cascabel, a 24 Mtpa block cave, processes at US$7.40/t; Copperwood, a 2.5 Mtpa room-and-pillar mine, at US$14.63/t), so a median of the two would misstate both. Other A$ and C$ figures were left out, because the studies' exchange rates were not found.

Gold fiscal presets: Western Australia (2.5% of royalty value, tax 30%), New South Wales (4% of ex-mine value, tax 30%), Ghana (L.I. 2517: 5% up to US$1,900/oz rising to 12% above US$4,500, the 1% Growth and Sustainability Levy, tax 35%, state free carry 10%) , Côte d'Ivoire (2014 Mining Code: ad valorem 5–8% by gold price, a community development fund of 0.5% of turnover, the State's 10% free carry, and no income tax for five years from first production, then 25%), Senegal under the 2016 Mining Code (a 5% royalty on the market or FOB value, 3.5% if refined in Senegal, a 0.5% local development fund and the State's 10% free carry; income tax 30% and 10% dividend withholding as Diamba Sud reports them) and under the 2003-code convention Diamba Sud reports (3% plus a 0.5% local development fund, tax 30%, free carry 10%), and Guinea (the 2011 code as amended in 2013: a 5% tax on gold at the ingot value, a 1% local development contribution, income tax 30%, the State's 15% free carry and 10% dividend withholding). These three codes were read from their texts: each preset's note gives the article and page for every term, and its information button links the law. What a code leaves to regulations or the tax code says where it came from instead: Côte d'Ivoire's 5–8% scale and 0.5% fund rate came through web search, and its 25% is Damodaran's rate. For gold and copper, Ecuador as agreed for Cascabel: a government royalty of 3% to 8% as the price rises, profit sharing of 15% charged as a mining tax on profit, income tax 25%. **Mining taxes on profit.** The engine also charges taxes on mining profit (EBITDA less tax depreciation), each year, deducted for income tax: flat, in slices of the profit margin, or British Columbia's two-stage tax. Presets for gold and copper: Ontario (10% of mining profit, income tax 26.5%), Quebec (16% of profit up to a 35% margin, 22% to 50%, 28% above; income tax 26.5%), British Columbia (2% of net current proceeds until capital is recovered, then 13% of net revenue, with the 2% credited; income tax 27%) and Nevada (net proceeds tax 5% once net proceeds pass US$4M a year, NRS 362.140, plus the 1.1% gold and silver excise tax on gold; federal tax 21%). **Chile** (Ley 21.591, read from the text), for gold and copper: a producer selling more than 50,000 t of fine copper, with copper over half its sales, pays 1% of its copper sales plus one rate on all its mining operating income, 8% up to a 20% margin rising to 26% at 60%; anyone else pays nothing up to 12,000 t of copper-equivalent sales, the per-tonne average of 0.4–4.4% up to 50,000 t, and margin slices of 5–34.5% above that (14% of it all beyond an 85% margin). The royalty is then cut so that, with income tax and the final taxes the law assumes, no more than 46.5% of that income goes in tax (45.5% up to 80,000 t). Each year's own sales set the tonnes (the law averages six years), and a gold mine's sales count in tonnes of copper at the copper deck's price. Income tax 27%. **Peru**, for gold and copper: the regalía (Ley 29788, read from the text) of 1% to 12% on slices of the operating margin and at least 1% of sales, the special mining tax (IEM) of 2% to 8.4% on slices of the margin (its table through web search: the supplied copy of Ley 29789 stops after its first page), the workers' 8% share of profit after both, and income tax 29.5%. Enter dividend withholding separately (Peru 5%, Guinea and Senegal 10%). **Income tax holiday**: a preset can exempt income tax for some years from first production (Côte d'Ivoire: five); profits in those years use up the losses carried in (an assumption: the codes do not say), and entering an income tax rate drops the holiday. Exemptions, minimum taxes, loss carry-forward for the mining tax and stability agreements are not modelled. Anywhere else, enter a flat rate under Fiscal. WA and NSW copper wait for the official rate tables. The Canadian and Nevada presets came through web search and have not been checked against the legislation. Inputs with no typical value (gold: heap-leach processing; copper: open-pit mining, processing, site G&A, ocean freight, closure, and plan share and dilution when there is no plan) say *enter*, and the page lists them until you do.

## Data behind this round

- `data/research/`: the raw research, one JSON file per question (lithium, gold and copper developers' market data; gold and copper studies and unit costs; fiscal terms; discount-rate norms, deals and decks). Every value carries the URL and quote a web search returned, marked `"via": "search"`.
- `data/studies/G02.json`, `G03.json`, `G07.json`, `C07.json`: the four uploaded reports, extracted page by page (value, unit, page and quote; derived figures show their working; a flags list records each report's own inconsistencies).
- `data/research/filings/`: what the uploaded documents say, page by page. `documents.json` lists each document (title, publisher, date, pages and the URL it came from); `deals_au.json` and `deals_li.json` hold the four takeovers (terms, shares, cash and debt, the target's study, the expert's valuation, its comparable transactions, and each document's internal conflicts); `comps_li.json`, `comps_au.json`, `comps_cu.json` and `comps_E.json` hold the listed developers' shares, options, cash, debt, studies, resources and reserves from their September 2026 filings. The mining laws are cited in the page by URL (`LAW`), each term to its article and page.
- `data/comps.json`: the comparables behind the Comps tab (listed developers, takeovers and deals per unit of resource, with each one's EV, NAV, multiple, stage, country, study basis and sources) and the experts' valuations, built from `data/research/` and `data/research/filings/` by `tools/compile_comps.py` and embedded in the page by `tools/embed_comps.py`. Alta Copper and SolGold come from *What Drives Mining Project Value*. The December 2026 rows are in `data/research/comps_web_dec2026.json`, already in the page's shape: the compiler adds them after the Filings marking, so none is marked, and replaces New World's row where it stood.
- `docs/data-pack-prompt.md`: a prompt for a browser-enabled chat that downloads the next data pack (price history, build outcomes, Copperwood, deal documents with their independent experts' reports, mining laws, and the comps pack of resource statements, quarterlies and a dated share-price snapshot).
- `data/gold_typicals.json`, `data/copper_typicals.json`: built from both by `tools/compile_typicals_au_cu.py` and embedded in the page by `tools/embed_typicals_au_cu.py`.

## Valuation engine

The engine is a set of pure functions in section 2 of the script: `buildSchedule`, `cutLife`, `shiftSchedule`, `tierOz`, `dialParams`, `runModel`, `transactionMetrics`, `irr` and `analyse`. A product adapter (`COMMODITY`) handles gold (payable ounces), spodumene (tonnes of concentrate) and copper (payable pounds), so the same engine and risks serve all three. It runs annually, in real US$. Cash flows are dated 31 December and discounted from the valuation date, 1 Jan 2026, by actual days ÷ 365, the way Excel's XNPV does in the Tongon spreadsheet: NPV = Σ FCFₜ / (1+r)^tₜ, with t = 364/365 for 2026. IRR uses the same dates, like XIRR.

The deposit layer (`depositDerived`, `depositDialDefaults`, `depositEvidence`, `depositAsset`) turns the inputs, plus any case moves, into an asset object the engine runs like any other. Gold is no longer on the page, but the gold assets stay in the engine as references the checks run against.

For gold:

```
payable oz   = ore milled × grade ÷ 31.1034768 × recovery × payability
revenue      = payable oz × gold price
stream       = streamed oz (cumulative-ounce tiers) × price × (1 − holder's ongoing payment)
royalties    = revenue × royalty rate(s)
site costs   = unit site cost × (40% × scheduled t + 60% × milled t)      [fixed share only matters in a stoppage]
EBITDA       = revenue − stream − royalties − site costs − corporate G&A − exploration
capex        = sustaining (per t milled) + growth + development
depreciation = (opening tax base + capex) × this year's t ÷ remaining scheduled t
tax          = max(0, (EBITDA − depreciation) × tax rate)
WC           = receivables (days of revenue after stream) + inventory − payables (days of site costs); opening = year-1 level
FCF          = EBITDA − capex − tax − ΔWC − closure (final production year)
```

Owner's NPV = Σ FCFₜ × owner's shareₜ ÷ (1+r)ᵗ. Transaction NPV and IRR use the owner's FCF less the price paid: the upfront amount at t = 0 and contingent payments as scheduled.

### Tongon reconciliation (Spot, 5% real, no risks, no country premium)

The engine matches `Tongon_Mining_Model.xlsx` exactly. **Checks** compares it against the spreadsheet's Sensitivity Engine case by case:

| Case | Asset NPV (100%) | Transaction NPV | Transaction IRR |
|---|---|---|---|
| Base | US$322.44M | US$45.93M | 15.75% |
| Gold −10% / +10% | US$216.49M / US$428.08M | −US$49.10M / US$140.70M | −8.15% / 35.51% |
| Gold −20% / +20% | US$102.43M / US$533.72M | −US$151.41M / US$235.46M | n/a / 53.46% |
| Grade −10% / +10% | US$217.09M / US$427.38M | −US$48.56M / US$140.07M | −8.04% / 35.35% |
| Mine life −1 / +1 year | US$256.22M / US$379.00M | −US$13.46M / US$96.67M | 0.69% / 22.94% |
| Site cost −10% / +10% | US$386.50M / US$258.37M | US$103.40M / −US$11.53M | 27.90% / 2.08% |
| Longer hauls +US$3/t | US$290.14M | US$16.96M | 9.11% |
| Royalty +2 points | US$298.55M | US$24.51M | 10.87% |
| Stream removed | US$363.92M | US$83.14M | 23.87% |
| Closure +50% | US$305.98M | US$31.18M | 12.79% |

- Every case matches to within US$0.01M, and each IRR to within 0.01 points.
- The 20-cell grid of NPV by discount rate (5–10%) and gold case (−20% to +20%) also matches.
- So does free cash flow for each year from 2026 to 2030 (US$107.45M, 102.49M, 96.14M, 57.46M, −4.09M), and 2026 AISC of US$2,474/oz.

The brief's rounded targets (NPV ≈ US$322M, attributable ≈ US$289M, transaction NPV ≈ US$46M, IRR ≈ 16%, 2026 payable gold ≈ 126,400 oz, gold ±10% ≈ ±33%, life +1 ≈ +US$57M, life −1 ≈ −US$66M) are checked too, and all pass.

Three spreadsheet conventions the engine follows:

1. **Working-capital days** are receivables 5, payables 45 and inventory 30. Receivables use revenue after the stream; inventory and payables use site costs. Working capital comes out slightly negative and unwinds in the year after production stops.
2. **That unwind only counts inside the 2026–2030 columns.** With the 2030 extension year on, it would fall in 2031, so it isn't counted. This is part of why +1 year is worth +US$56.6M.
3. **Discounting uses XNPV and XIRR with 31 December dates.** AISC includes exploration (stream cost is a memo line).


Tropicana checks: year-1 production is 420 koz (target 400–430). Year-1 AISC is US$1,939/oz at Spot, 0.7% below the US$1,953 target, because royalties move with price. Reserve life is 4.17 years. Site cost backs out at US$60.40/t.

### Running the checks

- In the app: **Checks** in the footer. The two gold mines are test cases only: the engine must rebuild their spreadsheet and published figures before it values a project. There are 184 checks, and every one passes with each of the nine study examples loaded:
  - the Tongon spreadsheet match: 15 cases, the 20-cell grid, FCF by year and AISC
  - the brief's Tongon targets
  - the nine studies (four lithium, three gold, two copper), each within ±20% of its published NPV (Copperwood against its own printed cash-flow rows; see Gold and copper)
  - the Tropicana calibration
  - your project: value after risks uses the rate that includes country risk; Funding takes value from deposits only; a loss-making mine closes rather than mining at a loss; value after risks is no more than before; value rises with the price; each year of delay costs value before risks, for a project that has value (after risks, a higher state stake within three years pays its share of a later build, so waiting can pay); each case move moves value the right way; the price move matches the engine's own price lever; each risk takes more value as its slider moves from Low to High; a whole step gives exactly the stated setting; a step between settings blends them in a straight line; every input in the full-size view moves value the right way; typical capex excludes the existing-plant case and is escalated to the valuation date
  - gold ounces and copper pounds from tonnes, grade, recovery and payability; copper priced net of TC/RC; a funded buyer's DCF at least the DCF as set; the quartiles behind the market multiples; Quebec's margin slices; a mining tax on profit lowering value and income tax; British Columbia's 2% until capital is recovered; an early grade keeping the plan's metal, and ignored when it holds more than the plan; every build phasing spending all the capex, with four years for Cascabel; British Columbia's opening tax pools delaying the 13% stage; Ecuador's royalty sliding with the copper price
  - the year-by-year plan: Bankan's first year read from its schedule; blank cells taking the life-of-mine recovery and strip; a faster rate, more tonnes or a slow ramp keeping the plan's ore and metal; a half-year build shifting the plan; mining cost year by year adding up to Bankan's and Diamba Sud's totals within 1%; each year's recovery reaching the model
  - the bridge: head office moving equity value and AISC but not project NPV; equity value equal to project NPV less head office plus cash, less debt, plus other assets
  - the inputs: free carry and withholding tax in their fold under Fiscal; partner, offtake and the raise discount in the Financing analysis group; gold's one selling line; the cash table's lines adding up to EBITDA, other costs included
  - risk amounts summing to the change (within US$0.1M) for every asset
  - each asset's value ladder adding up from in-situ value to risk-adjusted value
  - 672 model runs with no NaN and no negative production
  - a risk change and a case move each updating the value and the sensitivities
  - the value bar, cases, basis and football field: the deck, rate and case menus match what the model uses; a saved case comes back and an unsaved one says so; the basis line names the deck, the rate real and nominal, the case, the share and the date; the sensitivity picker has its three groups and no rate move; the football field labels every bar's ends inside the chart at 900 and 360 pixels, draws You pay, and draws a share; the range and debt cover fold with their summaries; every comparable row has its detail line and no folds nested in the table
  - the comparables: the default picks give the expected multiples (copper's median peer now from its filings, lithium's at the page's exchange rate; the takeover medians (gold's from five, with Osisko left out) and copper's price per pound as the December 2026 rows set them); every comparable has a source, a country with a risk premium and a multiple; unticking a peer moves the range and the deal price follows; NPV multiples can apply to value before risks; every chart draws for every commodity and driver; a comparable someone adds gets EV, NAV and P/NAV from its figures, and a copper deal its price per pound; a missing name, unknown country, non-https link, no NAV, bad ownership, no resource or an EV below zero is caught; a CSV row comes back as it went out, and the reader handles quotes, commas and line breaks in a cell; an update replaces its built-in row and the newest update wins
  - the range of outcomes: a risk's draws average its setting and, at Medium, its middle four in five span the gap from Low to High; financing costs never go below zero; a 5% yearly chance of a stoppage happens in 5% of years; price paths average the deck in every year with the spread stated; the runs centre on the value after risks within 0.2 standard deviations for every study example; every risk and the price at its 1-in-10 bad case at once is reached by fewer than 1 run in 20; the same inputs give the same runs; at the most to pay, the share of runs that earn the rate is the share asked for; with no price spread, price drives none of the spread; each question's value at stake is its value at Low less its value at High, and the list runs from most to least
  - offtake, partner and debt: a floor below the deck changes nothing in the main case and lifts the bad runs; a fixed price below the deck lowers value and above it raises it; a collar pays the floor, the cap or the market, for its term and share only; a partner's investment cuts the funding gap by its amount and buys shares at its premium; an offtake with a partner starts Funding a step lower; the loan has equal payments, interest at the rate on what is owed, and is paid off by the last year; debt cover is cash for debt ÷ payment, with every year below the minimum flagged; the loan is the debt share of the funding gap; a mine that never pays to run has not repaid its loan
  - build outcomes, the capex risk and US depletion: every build cites the announcement and page for its estimate and outcome; each ratio is the final or latest cost ÷ the estimate in one currency; Low, Medium and High are the builds' 25th, 50th and 75th percentiles; the same mine pays less income tax in the United States, and at least half its tax before depletion
  - the laws: Chile's royalty in eight cases worked by hand from Ley 21.591 (a large copper producer at two margins and two losses, the exemption, the per-tonne average and the margin slices), and the slices averaging 14% at an 85% margin; Peru's regalía (with its 1% floor), IEM and workers' share recomputed each year of Bankan's plan from the laws' tables; Côte d'Ivoire's five years without income tax, dropped when a rate is entered, and its 10% free carry; Chile's royalty each year for a gold mine (Bankan) and a copper mine (Copperwood), within the cap
  - the sensitivity table, the value walk, NAV on each deck, the cash chart and the exports: the cell for now is the risked NAV; NAV rises with price and falls as the rate rises; the rate never steps below zero and the IRR does not move with it; unrisked NAV and each risk's take make risked NAV, and the walk ends at risked equity NAV; a row for every deck, the deck in use giving the value bar's figure; the cash chart's running total and payback matching the cash table; each chart exporting as a file of its own, colours written in, with its title, project and basis, and a table exporting its numbers
  - the key assumptions, changes and search: the card lists the inputs that move value most, biggest first, with the sensitivities' own figures and a source for each; an edit is listed under the changes with the study's figure, its source says Yours, and Reset puts the study's back (or, for a project of your own, there is nothing to list); every input on the tab can be found by name and leads to its box
  - the capex rule: a study's capex moved within the accuracy it states keeps the Capex risk's start (feasibility ±15%: +13% stays Low, +17% goes to Medium; Cariboo's −20% to +30%: +27% stays Low, −23% goes to Medium); a PFS stays Medium, a scoping study's High, and a project of your own keeps its basis
  - the comps summary: each set's count, median and middle half, and the equity value they imply as the football field draws it, in US$M and a share; the DCF row the risked NAV's own; each comps table ending with its median
  - your own deck: a deck typed from the Forecast deck gives the Forecast NAV; each year stays, the long-term price runs after the last and a case's price move scales every year; a pasted deck is read down the page or across, with its long-term row
  - capex by year: 40% and 60% with first production at two years is the two-year build; committed spend carries no Capex risk and uncommitted spend does; an expansion a year later moves NPV by its spend times the change in discount factor; the opening tax base is deducted in full over the life and lowers tax; first production at 0 produces in the first year, at 0.75 a quarter of it; years to construction are whole years
  - the long-term price a price needs: the price found makes equity value after risks the price you pay within US$1M; a higher discount rate needs a higher price; a price a share is the same price for the equity
  - the valuation date: it relabels the years and dates first production and leaves the value before risks alone; each year is labelled by the year it ends in, and a bad date is ignored; builds left out, or not yet public at the date, do not set the capex risk
  - ramp-up costs, working capital and the route: the fixed share in ramp-up is charged on the tonnes short of the rate the plan reaches; blank inventory and payables are 30 and 45 days with receivables and none without; whole-ore flotation takes the flotation plants' typical recovery and processing cost
  - saving and opening inputs: every example, blank project and the run itself comes back from a file unchanged; a crafted file is cleaned; schedule and capex boxes take only numbers
  - a horizontal-overflow check at the current width, on every tab
- Headless: `node tools/run-checks.js 375` (or `1280`). This needs Playwright and Chromium, and exits non-zero if any check fails.
- Comparables people add: `node tools/test-comps.js` drives the form, import, export, update, revert and delete in a copy of the file, and the shared-database paths (the team's rows, private rows, a colleague's row arriving live, a malformed row left out, a refused write, a view-only member) against an in-memory stand-in for the database, and a row's sources opening under it and closing again. 27 tests.

## Ideas adapted from the posters

Two posters supplied ideas: *From In-Situ Value to Equity Value* and *What Drives Mining Project Value* (Ren and Patel, Nov 2026).

- **One input at a time** (poster 3.1): the tornado under Sensitivities.
- **The value bridge from in-situ value to equity value:** the engine's value ladder, from metal in the mine plan at spot through recovery, costs, capex, tax, discounting and the partners' share to value after risks. A check confirms it adds up for every asset.
- **Screening questions** (framework 1.2): the plain question behind each risk, in its **i** note.
- **Failure modes and interactions** (framework 2.2, 2.4): the slow ramp-up option (interaction 8) and the free carry that funds nothing (interaction 12).

Not brought in: the copper worked example (a different metal), the metal-flow ribbon, the full linkage matrix, stage P/NAV multiples and the in-situ yardsticks for base-metal resources.

## How the risks map to the model

Every risk enters the DCF one way: as a range on an input, a delay, an event (yearly probability × impact), or the country premium on the discount rate. Each risk is counted once. The table gives the three stated settings; the slider steps between them blend the two settings either side (see Where the risks start). **Every level is a starting assumption to calibrate against comparable mines, not an industry statistic.**

| Risk (plain question) | Low | Medium | High | DCF line |
|---|---|---|---|---|
| Resource and grade: how sure are we about the tonnes and grade? | none | grade −5%, life −10% | grade −10%, life −25% | head grade; tonnes (the last tonnes of the schedule are removed, pro rata in the final year) |
| Recovery: will the plant get the metal out? | −1 pt | −4 pts | −12 pts | recovery |
| Ground and mining: how hard is it to mine? | none | mining cost +5% | +15%, plus a 5%/yr chance of a 2-month stoppage | mining cost; downtime |
| Infrastructure: power, water, supplies? | none | processing and site G&A +5% | +10%, plus a 2%/yr chance of a 1-month outage | processing and G&A; downtime |
| People and operator: have they done this before? | none | site costs +5% | +10% (deposits also ramp up 6 months slower) | all site costs |
| Capex and schedule (deposits only) | capex +7%, 1.5 months late | +52%, 2 months late | +97%, 7.5 months late | development capex; timing. The build outcomes' 25th, 50th and 75th percentiles |
| Funding (deposits only): can the owner pay for the build? | none | financing costs of 10% of capex, 6 months late | 20%, 12 months late | development capex; timing |
| Fiscal and legal: will the rules change? | none | 25% chance of +2 pt royalty within 3 years | 50% chance of +2 pts and the state stake going to 30% | royalties; owner's share |
| Community and environment | none | 3%/yr chance of a 1-month blockade | 10%/yr chance of a 3-month blockade (deposits also get a 1-year permit delay) | downtime |
| Political and security | 0.5 × CRP | 1.0 × CRP | 1.5 × CRP | discount rate only, with no stoppage event as well |

- **Events.** A p%/yr chance of an n-month stoppage cuts milled tonnes, and with them production and variable costs, by p × n/12 each year. 40% of site costs are fixed and continue.
- **Amounts.** Risks are applied cumulatively in the order Resource, Recovery, Ground, Infrastructure, People, Capex, Funding, Fiscal, Community, Political. Each amount is the NPV change from adding that risk, so the amounts sum exactly to the gap between value before and after risks.

## How to add a lithium study as an example

Examples live in `const LI_EXAMPLES = [...]` in the lithium block of the script. Copy one entry, then:

1. **`d`**: the study's inputs in the same fields as the inputs on the page (`juris`, `mea`/`ind`/`inf`, `method`, `planMt`, `planGrade`, `inferredShare`, `rate`, unit costs, `recovery`, `concGrade`, `legs`, `port`, `freight`, `royalty`, `tax`, `freeCarry`, `capex`, `sustaining`, `closure`, `buildYears`, `ramp` and so on). Convert to US$ at the study's own FX.
2. **`deckOverride`**: the study's price deck, either `flat` or `byProdYear` (one price per production year).
3. **`study`**: its published post-tax NPV in US$ at 100%, IRR, discount rate and a one-line `npvText` with the page.

Add it to `PRESETS` so it appears under **Start from**. Open **Checks**: the new study joins the ±20% reconciliation automatically. If it misses, look first at grade and cost profiles by year, capex phasing and ramp-up, which the screener flattens.

To add a jurisdiction preset, add a row to `LI_JURIS` with its royalties (rate and base: `gross` or `fob`), tax rate, free carry, and the study and page it came from.

To refresh the typical values: add or edit a study file in `data/studies/`, add its points in `tools/compile_typicals.py`, run `python3 -I tools/compile_typicals.py` to rebuild `data/lithium_typicals.json`, then `python3 -I tools/embed_typicals_li.py` to write its `typicals` into `const LI_TYPICALS` in `index.html`. The app makes no network calls, so it can't read the JSON at runtime.

## How to add a gold asset

Gold assets don't appear on the page. They stay in the engine as references the checks run against.

Assets live in `const ASSETS = [...]` in section 1 of the script. Copy the Tongon object (fixed schedule) or the Tropicana object (schedule built from reserves), then:

1. **Identity.** Set `id`, `name`, `stage` (`'operating'` or `'deposit'`), `ownerShare` (the NPV basis) and `stateStake`.
2. **Schedule.** Use either
   - `{ kind: 'fixed', rows: [{year, ore (Mt), grade (g/t)}], extension? }`, or
   - `{ kind: 'sources', startYear, millRate, groupCaps, sources: [{id, tonnes, grade, group?, priority}], extension? }`. The scheduler fills the mill in priority order each year, within the caps for each group (for example underground and open pit), and stops when the sources run out.
3. **Processing.** Set `{ recovery, payability }`.
4. **Costs.** Either give unit costs directly as `{ split: {mining, processing, transport, ga} (US$/t milled), corporatePerOz, explorationPerOz, sustainingPerT, growthCapex: {year: US$}, devCapex: {year: US$} }`, or use `calibrate: {...}` to back out site cost per tonne from guided AISC, as Tropicana does.
5. **Fiscal.** Set `{ royalties: [{name, rate}], taxRate, taxBase, closure, wc: {receivableDays, inventoryDays, payableDays}, wcReleaseHorizon }`. Set `wcReleaseHorizon` to `null` to always release working capital.
6. **Optional.** Add a `stream` (`{holderPayment, tiers: [{upTo, rate}]}`) and a `transaction` (`{upfront, contingentTotal, contingentPaidShare, contingentYears}`).
7. **Country premium.** Set `crp: { value }`, the premium as a fraction (Damodaran's table).
8. **Starting risk levels.** Set `dialDefaults: startAt({ resource: 'L', recovery: 'M', ... })` with a level for each risk (Funding gets Low automatically for an operating mine).
9. **Sources.** Record where each input came from in the README's assumptions list, as for Tongon and Tropicana.

## Data files

| File | What it holds |
|---|---|
| `data/studies/*.json` | One file per study, with page-cited extracts. `S05_progression.json` tracks Shaakichiuwaanaan from PEA to its two feasibility studies. `S01b.json` is the Kathleen Valley DFS (Nov 2021) behind that example, with its year-by-year plan and price deck as read from its charts; `S01.json` is Liontown's January 2023 update (A$895M, 3 Mtpa). |
| `data/lithium_typicals.json` | The typical values: median, range, count and every point with its study and page. Built by `tools/compile_typicals.py`. |
| `data/lithium_benchmarks.json` | PLS and Liontown September 2026 quarterly actuals, the P2000 and Kathleen Valley expansion studies, and the REQ price forecast. |
| `data/country_risk_2026.json` | Damodaran's country risk premiums (Jan and Jul 2026) and corporate tax rates for 178 countries. |
| `data/build_outcomes.json` | Ten builds' estimates, outcomes, first production and caveats, with the summary behind the capex risk. Built by `tools/compile_builds.py` from the page-cited records and document list in `data/research/build_outcomes/`. |
| `data/prices_history.json` | Gold, copper and silver monthly prices from the World Bank Pink Sheet (Jan 1960 to Oct 2026), and the REQ's annual gold, copper and spodumene prices and quarterly China spodumene prices (September 2026 historical data workbook). Nominal US$. |
| `data/research/filings/*.json` | Page-cited facts from the uploaded deal documents and company filings; `documents.json` lists each document and its source URL (Data behind this round). |
| `data/price_spreads.json` | Each fit behind the range of outcomes' price spreads (window, persistence before and after the small-sample correction, shock size, half-life) and the settings chosen. Built by `tools/fit_price_spreads.py`. |

`LITHIUM_SOURCES.md` lists the documents and where each came from. `DATA_GAPS.md` lists what's missing today. `COLLECTION_LIST.md` is the prioritised list of what to gather next.

## Full assumptions list

The lithium ones also appear in the app under **Data**.

**Model-wide**
- 40% of site costs are fixed during a stoppage.
- Stoppage events are expected values: p × months ÷ 12, and events from different risks add.
- A fiscal change "within three years" is equally likely in each of years 1–3, so the expected rise ramps in at min(1, t/3). The state-stake rise uses the same timing.
- A state-stake rise is uncompensated. The owner's share falls pro rata: share × (1 − new stake) ÷ (1 − current stake).
- Sustaining capex scales with tonnes milled, so it falls during stoppages.
- Tax depreciation is units of production on scheduled tonnes, and the remainder is deducted in the final year.
- Cash flows are dated at each year's end and discounted by actual days ÷ 365 from the valuation date (1 Jan 2026 when blank, with years to 31 December; the XNPV convention). With a date set, the built-in decks, exchange rates, country premiums and typical costs stay as at late 2026.
- Risk cost per unit is the owner's NPV change ÷ the owner's base-case life-of-mine output.
- Every risk level and every starting rule is an assumption to calibrate.
- Offtake: 5 years from first production when the term is blank; floors, caps and fixed prices are in today's money.
- Debt: 50% of the funding gap, 6% real, 7 equal yearly payments after a ramp-up year whose interest is added to the loan, and a 1.3× minimum cover, when blank. Cover uses tax before any interest deduction; overruns fall on equity.
- Project NPV is unlevered and after tax. Equity value = project NPV − the present value of head office + cash − debt + other assets. Market multiples of study NPV add cash, debt and other assets only, since the multiple already prices the company's overheads.
- The Funding risk's financing costs are a risk cost inside project NPV after risks, not debt; the debt test and the fully funded value a share are separate.

**Lithium deposit screener**
- Where a study gives a production schedule, each year's ore, grade, recovery, strip ratio and underground share come from it, and a blank cell takes the life-of-mine input; otherwise one grade (or an early-grade period) with flat recovery and strip. Unit costs per tonne stay flat across the life in both cases.
- Concentrate is priced pro rata to SC6 by its grade (SC5.5 earns 5.5/6 of the SC6 price). Studies that sell a mix of grades (Ewoyaa: SC6 and SC5.5) are entered at one grade.
- The mine plan, when not given, is the resource × the typical plan share, plus dilution at zero grade.
- Ore per year, when not given, comes from Taylor's rule: life ≈ 0.2 × (plan tonnes)^0.25.
- Capex, when not given, is the median intensity across six own-plant studies at November 2026 prices (US$98.8 per tonne of annual ore capacity). The range is wide (US$73–311), and remote greenfield sites sit at the top.
- Costs from studies dated 2025 or earlier are escalated to November 2026 prices with US CPI-U; 2026 studies stay in their own dollars. A study loaded as your project is escalated the same way.
- Price received is 4.0% below the SC6 benchmark (median of Liontown and PLS, September quarter 2026). Studies loaded as examples keep their own pricing.
- Head-office overhead is US$14.9M a year from 2026 until the mine stops (Liontown's administration and corporate costs, one figure). It is valued in the bridge to equity value, not in project NPV, and counts in AISC. Examples exclude it, as their studies do.
- Working capital: receivables 30 days of revenue (an assumption); inventory 30 and payables 45 days of site costs (Tongon spreadsheet), each an input; with receivables at 0, inventory and payables are 0 too. Examples exclude it.
- The Funding risk's financing costs (10% and 20% of capex) and delays (6 and 12 months) are starting assumptions.
- A risk the inputs say nothing about starts at Medium; a blank capex (the typical value) starts the Capex risk at High.
- A mine that loses cash closes, or pauses if prices recover; care and maintenance costs the fixed 40% of site costs.
- Private royalties, withholding tax on dividends, and carbon and other per-tonne costs are zero unless entered. Stamp duty, deal costs and the price of buying the project are not modelled: the value is before them.
- Using an existing plant costs 41% of building your own: one case (Manna–Nova against the Manna DFS), and that study also buys the plant at an undisclosed price.
- Capex phasing (`BUILD_PHASING`), the slow ramp-up (50% then 75%) and one year to construction when the field is blank are assumptions.
- Years to construction are whole years. Capex by year: the Capex risk moves development and expansion but not the committed part; the Funding risk's financing costs fall on development, committed or not; a sustaining figure replaces the rate per unit in a producing year; the opening tax base is depreciated with new capex.
- Fixed costs in ramp-up are none unless entered. A ramp-up year is one of the first years, at most three, below 95% of the highest rate in the plan's first four years.
- Whole-ore flotation takes the DMS + flotation plants' typical recovery (74.7%) and processing cost (US$22.07/t): no study in the typical values uses it (the Kathleen Valley example enters its own).
- Your own deck: a blank year takes the year before; after the last year the price stays at your last unless you set a long-term price.
- Rail, conveyor and barge have no benchmark rate yet; a leg without a rate counts as zero, and the app says so.
- Royalty presets come from the studies: WA 5% of FOB value; NT at its 2.5% of gross floor; Ghana's government royalty slides with the SC6 price under the Minerals and Mining (Royalties) Regulations, 2025 (L.I. 2517, in force 10 March 2026: 5% up to US$1,500/t, 7% to US$2,500, 10% to US$3,000 and 12% above; reports of the ratified Ewoyaa lease put the 12% band above US$3,200), plus the 1% Growth and Sustainability levy, 35% tax and the 13% free carry in the Ewoyaa lease ratified in March 2026. The Ewoyaa example keeps its study's 5%, third-party 1%, levy and 10% carry, so it can be checked against the DFS; loaded as your project it takes today's terms; Mali at pre-2023 terms; Quebec 2% with a 41.7% effective income and mining tax rate (Rose feasibility study, p3).
- A free carry takes its share of positive cash flows and funds nothing.
- Studies are converted to US$ at their own FX assumption (Manna 0.67, Finniss 2021 0.70, Kathleen Valley 0.73, Shaakichiuwaanaan 0.76 US$/CA$).
- Tax losses carry forward without limit; a study's stated opening losses are used where given (Finniss 2021: US$52.7M; Kathleen Valley: US$40.2M).

**Tropicana**
- Mill rate is 9.3 Mtpa (FY26 actual, rounded). Payability is 99.9%.
- FX is 0.70 US$/A$. Regis uses 0.72; the reserve price implies 0.66.
- The site cost split (mining / processing / transport / G&A) uses Tongon's proportions, because Tropicana's unit costs aren't public. The split only matters for the Ground and Infrastructure risks.
- Corporate G&A and exploration are zero, as they sit inside the calibrated site cost.
- Tax is 30% (the standard federal rate). The opening tax base is US$500M, closure is US$100M, and working-capital days are as for Tongon.
- Calendar 2026 is calibrated to FY27 guidance (Jul 2026–Jun 2027), and Havana growth capex (about US$47M) is placed in 2026.
- The schedule mines underground at up to 2.0 Mtpa and open pit at up to 4.3 Mtpa, with stockpiles filling the mill.
- The life-extension stepper (off by default) adds years of 2.0 Mt of underground resource at 2.4 g/t, with the rest of the mill fed at 0.5 g/t. This is resource conversion, not reserve.
- The country risk premium is 0%, as for any Aaa country.

**Tongon** (the spreadsheet calls itself "best guesses from public information, not Tongon's actual mine plan")
- Throughput of 4.0 Mtpa, the grade path from 1.20 to 1.10 g/t and recovery of 82% are estimates; none is disclosed. Payability is 99.9%.
- Site cost of US$59.50/t is back-solved from 2025 EBITDA (US$164M on US$445M revenue, per Empress Royalty).
- Corporate G&A is US$15/oz, exploration US$25/oz, sustaining capex US$7.50/t, and tax 25%. All are assumptions.
- The opening tax base is US$150M and closure is US$40M.
- Half the US$113M contingent consideration is assumed paid, evenly over 2026–2028.
- The stream agreement counts tiers from 31 Jan 2026; the model counts from 1 Jan 2026.
- The state holds at least 10%, free-carried (per Legal 500); only the Fiscal risk at High uses it.
- The country risk premium is 3.895%, Côte d'Ivoire's row in Damodaran's January 2026 file (Moody's Ba2).
- The 2030 extension year (4.0 Mt at 1.05 g/t) is off by default.

## Not built yet

- The data pack behind the typical values: more studies per input, and benchmarks for rail, conveyor and barge rates, separate port charges and infrastructure capex per kilometre.
- Calibration against outcomes (grade reconciliation, recovery shortfalls, overruns), beyond the market check above.
- Share prices from a dated snapshot (the comps pack's share-price file came empty), the other nine trading peers checked against their filings, and the peers' resources (now in the filings extracts) charted as EV per unit of resource.
- More gold and copper technical reports read page by page (Copperwood and the other studies in `data/research/` are web-search figures only), and fiscal presets for WA and NSW copper.
- Unit-cost profiles by year (mining, processing and G&A per tonne are flat across the life), yearly recovery for the studies whose schedules give none (Manna, Ewoyaa, Finniss, Copperwood), stockpiles (Manna's later open-pit feed is probably stockpiled ore), by-product credits that follow their own metal's price, and a yearly gold credit for Cascabel (now at its life-of-mine average, which puts its C1 below zero).
- Other commodities (iron ore is the natural next one: haulage already takes rail legs).
- Several projects side by side.
- In the debt test: a debt service reserve, cash sweeps, sculpted repayments, cost-overrun facilities and offtake prepayments.
- In the range of outcomes: costs that rise and fall with the price, exchange rates, and price spreads refitted to real (inflation-adjusted) prices once a US CPI series is in.
- In the build outcomes: more builds, outcomes by study stage (all six are decision-stage estimates) and ratios in real terms on both sides.
