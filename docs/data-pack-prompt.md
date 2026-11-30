# Task: download a public data pack for a mining valuation tool

You can browse with Chrome. Download the public documents listed below, name them exactly as shown, zip them, and tell me when the zips are ready. Work in priority order: every P1 item first, then P2, then P3. If you run out of time, stop and tell me what is left.

## Rules

- Public pages only. Do not log in, create accounts, pay, or get around a paywall or a CAPTCHA. If an item needs any of these, skip it and record why in the manifest.
- Take the original document from the company website, the exchange's announcement platform (ASX, SEDAR+, EDGAR, LSE/AIM RNS) or the official government site. Use another copy only if no official one is public, and say so in the manifest.
- Do not edit, crop or OCR documents. If the source is a web page rather than a PDF, print it to PDF.
- Do not open or run anything you download, except to check it is the right document.
- Do not guess. If you cannot find an item, leave it out and say so in the manifest.

## Names, splitting and zips

- Name each file `<Group>_<ID>_<Company>_<ShortTitle>_<MonYYYY>.<ext>` with the IDs below, no spaces, the month and year of the document. Example: `Copper_C03_HighlandCopper_Copperwood_FS_Mar2023.pdf`.
- A PDF over 100 pages: split it into parts of about 90 pages, and add the part and its pages in the original numbering: `Copper_C03_HighlandCopper_Copperwood_FS_Mar2023_part1of4_p1-90.pdf`, then `_part2of4_p91-180.pdf`, and so on.
- One zip per section (A to E), each under about 100 MB. If a section is bigger, split it: `PackA_1.zip`, `PackA_2.zip`.
- Put a `manifest.csv` in every zip, with these columns: file, id, title, publisher, document_date, url, pages, status (downloaded, skipped or not found), note.

## A. Price history and how real builds turned out

P1. `Prices_P01`: World Bank Commodity Price Data (the "Pink Sheet"), monthly historical prices, the Excel file `CMO-Historical-Data-Monthly.xlsx`, from the World Bank's Commodity Markets page.

P1. `Prices_P02`: *Resources and Energy Quarterly*, September 2026, from the Australian Department of Industry, Science and Resources. Get the data workbook or workbooks (Excel) with historical and forecast prices for lithium (spodumene), gold and copper.

P2. `Prices_P03`: USGS *Mineral Commodity Summaries 2026*, the Lithium chapter (PDF).

P2. `Outcome_O00`: Bertisen and Davis (2008), "Bias and error in mine project capital cost estimation", *The Engineering Economist*. Only a free, legal copy, such as an author's or university page. Skip it if it is paywalled.

P1. For each mine below, find two kinds of document:
- `a`: the feasibility study announcement giving the initial capex and the planned build time or first production date.
- `b`: the announcement or announcements giving the final construction cost, or capex revisions, and the actual first production and commercial production dates.

Name them `Outcome_O01a_...` for the study and `Outcome_O01b_...` for the outcome. If there are several outcome documents, use `b1`, `b2` and so on. Short announcements are enough; full technical reports are not needed here.

| ID | Mine | Company | Commodity, location |
|---|---|---|---|
| O01 | Kathleen Valley | Liontown Resources | lithium, Western Australia |
| O02 | Finniss | Core Lithium | lithium, Northern Territory |
| O03 | Mt Holland | Covalent Lithium (Wesfarmers and SQM) | lithium, Western Australia |
| O04 | Goulamina | Leo Lithium and Ganfeng | lithium, Mali |
| O05 | Séguéla | Fortuna | gold, Côte d'Ivoire |
| O06 | Koné | Montage Gold | gold, Côte d'Ivoire |
| O07 | Bellevue | Bellevue Gold | gold, Western Australia |
| O08 | Côté Gold | IAMGOLD | gold, Ontario |
| O09 | Greenstone | Equinox Gold | gold, Ontario |
| O10 | Motheo | Sandfire Resources | copper, Botswana |
| O11 | Quebrada Blanca Phase 2 | Teck Resources | copper, Chile |

## B. One study and one company filing

P1. `Copper_C03`: Copperwood feasibility study, the full NI 43-101 technical report, Highland Copper, 2023. It is on SEDAR+ or the company website.

P2. `Company_K01`: Osisko Development Corp., which may now be named Osisko Gold Group. Get its latest annual audited financial statements (FY2025), complete, for the income-tax note.

## C. Mining laws (official text, original language)

P2. `Law_L01`: Guinea Mining Code, Loi L/2011/006/CNT, and its amendment, Loi L/2013/053/CNT. A consolidated official text is fine.

P2. `Law_L02`: Senegal Mining Code, Loi n° 2016-32 of 8 November 2016.

P2. `Law_L03`: Côte d'Ivoire Mining Code, Loi n° 2014-138 of 24 March 2014.

P2. `Law_L04`: Chile, Ley 21.591, the royalty on large copper and lithium mining. Biblioteca del Congreso Nacional (bcn.cl) has it.

P2. `Law_L05`: Peru, Ley 29788 (mining royalty) and Ley 29789 (special mining tax), plus any regulation that holds their rate tables.

## D. Deal documents: prices paid and independent valuations

For each deal, get:
- the announcement with the terms;
- if one was published, the target's statement, scheme booklet, circular or information circular. These hold the independent expert's report or a fairness opinion, often with tables of comparable deals. Save the whole document.

| Priority | ID | Deal |
|---|---|---|
| P1 | `Deal_T01` | Titan Australia Mining's 2026 scheme for Global Lithium (Manna, WA). BDO was the independent expert. |
| P1 | `Deal_T02` | Huayou's 2026 offer for Atlantic Lithium (Ewoyaa, Ghana) |
| P1 | `Deal_T03` | OceanaGold's 2026 scheme for Ausgold (Katanning, WA) |
| P1 | `Deal_T04` | Perseus Mining's December 2025 offer for Predictive Discovery (Bankan, Guinea) and its withdrawal; and, if it went ahead, the Robex–Predictive merger documents |
| P2 | `Deal_T05` | Fortescue's 2026 offer for Alta Copper |
| P2 | `Deal_T06` | Central Asia Metals' 2025 offer for New World Resources (Antler, Arizona) |
| P2 | `Deal_T07` | Jiangxi Copper's acquisition of SolGold (Cascabel, Ecuador), scheme effective March 2026 |
| P3 | `Deal_T08` | Pilbara Minerals (PLS) for Latin Resources, 2024 |
| P3 | `Deal_T09` | Ganfeng for Leo Lithium's remaining 40% of Goulamina, 2024 |
| P3 | `Deal_T10` | SQM and Hancock Prospecting for Azure Minerals, 2024 |

## E. Comps pack: listed developers

For each company below, save three documents:
1. the latest mineral resource statement: tonnes, grade and contained metal by category (P1);
2. the announcement of its latest study: NPV, IRR, capex, price and discount rate (P2);
3. the latest quarterly report or MD&A: cash, debt and shares on issue (P2).

Name them `Comps_<TICKER>_Resource_...`, `Comps_<TICKER>_Study_...` and `Comps_<TICKER>_Quarterly_...`.

- Lithium: Wildcat Resources (ASX: WC8), Global Lithium (ASX: GL1), Atlantic Lithium (ASX: A11, AIM: ALL), PMET Resources (TSX: PMET), Critical Elements (TSXV: CRE), Delta Lithium (ASX: DLI), Lithium Ionic (TSXV: LTH), Atlas Lithium (Nasdaq: ATLX), Savannah Resources (AIM: SAV), Frontier Lithium (TSXV: FL).
- Gold: Saturn Metals (ASX: STN), Rox Resources (ASX: RXL), Astral Resources (ASX: AAR), Turaco Gold (ASX: TCG), Ausgold (ASX: AUC), Toubani Resources (ASX: TRE), First Mining Gold (TSX: FF), Troilus Mining (TSX: TLG), Mayfair Gold (TSXV: MFG).
- Copper: Hot Chili (ASX: HCH), Los Andes Copper (TSXV: LA), Highland Copper (TSXV: HI), Western Copper and Gold (TSX: WRN), Caravel Minerals (ASX: CVV).

P1. Share snapshot: one file, `Comps_snapshot_<YYYY-MM-DD>.csv`, with these columns: ticker, exchange, company, date, close, currency, shares_on_issue, shares_date, shares_source_url, price_source_url.
- Take every closing price from the same day, the last trading day before you start, from a public quote page.
- Take each share count from the latest exchange filing.
- Leave a cell blank rather than estimate.

## When you finish

Tell me:
- which zips you made;
- what you skipped and why;
- anything that looked wrong, such as a document that does not match its title, or a figure that disagrees between two sources.
