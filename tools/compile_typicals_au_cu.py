"""Compile gold and copper typical values. Two kinds of source:
- the five uploaded study reports, extracted page by page into data/research-notes/G02.csv, G03.csv, G07.csv, C07.csv and C03.csv:
  each point gives the report's own page;
- the November 2026 web-search research in data/research (gold_studies.json, copper_studies.json, unit_costs.json):
  points without a page, taken from the company's announcement as search returned it (page not checked).
Only figures in US$ (or without currency, such as recoveries and grades) are used, except Cariboo's C$, converted at the
study's own 1.35 per US$ (p600); the other A$ and C$ figures came without the study's exchange rate. Costs from studies
dated 2025 or earlier are brought to November 2026 prices with US CPI-U, as the lithium values are.
Scale-sensitive copper costs (processing, site G&A, closure) are left out: the two page-cited studies sit at opposite ends
(Cascabel, a 24 Mtpa block cave, processes at US$7.40/t; Copperwood, a 2.5 Mtpa room-and-pillar mine, at US$14.63/t), so
a median of the two would misstate both. It is the working behind the gold and copper rows of the Typical values sheet of
reference/reference-data.xlsx: the page reads the workbook, so a change here has to be made there too.
Run: python3 -I tools/compile_typicals_au_cu.py"""
import json, statistics as st

CPI = {2020: 258.811, 2021: 270.970, 2022: 292.655, 2023: 304.702, 2024: 313.689, 2025: 321.943}   # see tools/compile_typicals.py
CPI_TARGET = 336.040   # November 2026
CAD = 1.35   # Cariboo FS, C$ per US$ (p600)
NAME = {
    "G01": "Montage Gold, Koné Updated FS (Feb 2024), Côte d'Ivoire",
    "G02": "Predictive Discovery, Bankan DFS (Jun 2025), Guinea",
    "G03": "Fortuna Mining, Diamba Sud FS (Jun 2026), Senegal",
    "G04": "Saturn Metals, Apollo Hill PFS (Dec 2025), Western Australia",
    "G05": "Rox Resources, Youanmi DFS (Nov 2025), Western Australia",
    "G06": "Ausgold, Katanning updated DFS (Dec 2025), Western Australia",
    "G07": "Osisko Development, Cariboo FS (Jun 2025), British Columbia",
    "G08": "First Mining Gold, Springpole updated PFS (Nov 2025), Ontario",
    "C01": "Hot Chili, Costa Fuego PFS (Mar 2025), Chile",
    "C02": "Los Andes Copper, Vizcachitas PFS (Feb 2023), Chile",
    "C03": "Highland Copper, Copperwood FS update (Mar 2023), Michigan",
    "C04": "Western Copper and Gold, Casino FS (Jun 2022), Yukon",
    "C05": "New World Resources, Antler PFS (Jul 2024), Arizona",
    "C06": "Caravel Minerals, Caravel PFS (2022-23), Western Australia",
    "C07": "SolGold, Cascabel PFS (Mar 2024), Ecuador",
}
YEAR = {"C01": 2025, "C02": 2023, "C03": 2023, "C07": 2023, "G02": 2025, "G07": 2025, "G08": 2025}   # cost base year of the studies with cost points dated 2025 or earlier (G03, 2026, stays in its own dollars)
UPLOADED = {"G02", "G03", "G07", "C07", "C03"}


def esc(study):
    y = YEAR.get(study)
    return (CPI_TARGET / CPI[y], f"; x CPI {CPI_TARGET / CPI[y]:.3f} ({y} to Nov 2026 prices)") if y else (1.0, "")


def pt(study, value, working="", cost=False, page=None):
    """One study's figure. page: the report's page for the uploaded studies; None for a web-search figure."""
    assert (page is not None) == (study in UPLOADED), (study, page)
    f, note = esc(study) if cost else (1.0, "")
    return {"study": study, "name": NAME[study], "value": round(value * f, 3), "page": page, "working": (working + note).strip("; ")}


def summarise(label, unit, points, note=""):
    vals = [p["value"] for p in points]
    if any(p["page"] is None for p in points):
        note = (note + " Points without a page came from the company's announcement via web search; page not checked.").strip()
    return {"label": label, "unit": unit, "median": round(st.median(vals), 3), "low": min(vals), "high": max(vals), "n": len(vals), "note": note, "points": points}


G = {}
G["recovery_cil"] = summarise("Gold recovery, mill (CIL/CIP)", "%", [
    pt("G02", 92.8, "LOM average", page=52), pt("G03", 91.5, "LOM: 1,053 koz recovered of 1,151 koz (the economic model rounds to 91%, p258)", page=141),
    pt("G05", 90.8, "plant metallurgical recovery"), pt("G06", 90.4, "")])
G["recovery_flot"] = summarise("Gold recovery, mill with gravity and flotation", "%", [
    pt("G07", 92.6, "gravity to doré 42.7% plus flotation concentrate 49.9% (p631)", page=81)])
G["recovery_heap"] = summarise("Gold recovery, heap leach", "%", [pt("G04", 73.7, "heap leach")])
G["processing_cost_cil"] = summarise("Processing cost, mill (CIL/CIP), per tonne of ore", "US$/t", [
    pt("G02", (873.7 + 174.6) / 51.39, "US$873.7M processing + US$174.6M tailings handling / 51.39 Mt (p51, p498), 4.5 Mtpa", True, page=51),
    pt("G03", 16.09, "LOM, 2.25 Mtpa", True, page=251), pt("G08", 10.72, "US$/t processed, 30,000 t/d", True)],
    "Scale matters: larger plants cost less per tonne.")
G["processing_cost_flot"] = summarise("Processing cost, mill with gravity and flotation, per tonne of ore", "US$/t", [
    pt("G07", 23.21 / CAD, "C$23.21/t (mill C$13.53 + paste plant C$9.63) at C$1.35 per US$, 1.79 Mtpa", True, page=601)])
G["site_ga_per_t_ore"] = summarise("Site G&A per tonne of ore", "US$/t", [
    pt("G02", 3.21, "US$14.3M a year at 4.5 Mtpa", True, page=51), pt("G03", 8.65, "US$177M LOM / 20.5 Mt", True, page=262),
    pt("G07", 15.36 / CAD, "C$15.36/t at 1.35", True, page=601), pt("G08", 2.56, "US$/t (basis not stated; likely per tonne processed)", True)],
    "Mostly fixed: higher per tonne at smaller mines.")
G["mining_cost_op_per_t_material"] = summarise("Open-pit mining cost per tonne of material moved (ore + waste)", "US$/t", [
    pt("G02", 4.97, "operating period; pre-production stripping capitalised", True, page=51),
    pt("G03", 4.79, "operating; mobilisation and pre-strip capitalised", True, page=255)])
G["mining_cost_ug_per_t_ore"] = summarise("Underground mining cost per tonne of ore", "US$/t", [
    pt("G02", 57.39, "long-hole stoping with paste fill; development in sustaining capital", True, page=51),
    pt("G07", 62.25 / CAD, "C$62.25/t at 1.35, including definition drilling and underground ore handling", True, page=600)])
G["sustaining_capex_per_oz"] = summarise("Sustaining capex per ounce", "US$/oz", [
    pt("G02", 164.3 / 2.7122, "US$164.3M / 2,712 koz (p51, p498)", True, page=51), pt("G03", 64.0 / 1.053, "US$64.0M / 1,053 koz (p256, p265)", True, page=256),
    pt("G07", 426.1 / CAD / 1.8439, "C$426.1M / 1.35 / 1,844 koz; mostly underground development", True, page=601)],
    "Underground mines carry their development in sustaining capital.")
G["refining_per_oz"] = summarise("Refining and transport of doré", "US$/oz", [
    pt("G02", 8.45, "transport US$4.60 + refining 2.50 + financing 1.35", page=400), pt("G03", 3.0 / 1.053, "US$3M LOM / 1,053 koz", page=251),
    pt("G07", 2.56, "doré", page=526)])
G["payability_pct"] = summarise("Gold payability, doré", "%", [
    pt("G02", 100, "", page=400), pt("G03", 100, "", page=265), pt("G07", 99.97, "doré", page=526)])
G["capex_per_annual_t_ore"] = summarise("Initial capex per tonne of annual ore capacity", "US$ per t/yr", [
    pt("G02", 463.0 / 4.5, "US$463.0M / 4.5 Mtpa", True, page=50), pt("G03", 397.5 / 2.25, "US$397.5M / 2.25 Mtpa average (p246, p274)", True, page=246),
    pt("G07", 880.8 / CAD / 1.79, "C$880.8M / 1.35 / 1.79 Mtpa; underground", True, page=601),
    pt("G08", 1104 / (30000 * 365 / 1e6), "US$1,104M / 10.95 Mtpa (30,000 t/d)", True)])
G["closure_usd_m"] = summarise("Closure cost", "US$M", [
    pt("G02", 39.6, "including US$3.2M of monitoring; US$28M salvage not netted", True, page=52), pt("G03", 14.5, "", True, page=261),
    pt("G07", 134.81 / CAD, "C$134.8M at 1.35, including 30 years of monitoring", True, page=580), pt("G08", 40, "", True)])
G["strip_ratio_op"] = summarise("Open-pit strip ratio (waste : ore)", "x", [
    pt("G02", 1.9, "", page=52), pt("G03", 6.3, "", page=32), pt("G04", 2.4, ""), pt("G08", 3.0, "overall")])
G["dilution_pct"] = summarise("Mining dilution", "%", [pt("G02", 3.6, "open pit", page=255), pt("G07", 10.1, "underground stoping", page=367)])
G["plan_share_of_resource"] = summarise("Share of resource tonnes in the mine plan", "%", [
    pt("G02", 51.39 / 100.5 * 100, "51.39 Mt plan / 100.5 Mt resource, inclusive of reserves (p36, p498)", page=36),
    pt("G03", 20.5 / (23.864 + 1.632) * 100, "20.5 Mt reserve / 25.5 Mt: the reserve plus the resource outside it", page=164),
    pt("G07", 17.815 / (0.047 + 17.815 + 17.332 + 18.774) * 100, "17.8 Mt reserve / 54.0 Mt: the reserve plus the resource outside it", page=74)])
G["discount_rate"] = summarise("Discount rate used by the study", "%", [
    pt("G02", 5, "", page=493), pt("G03", 5, "", page=258), pt("G07", 5, "", page=600), pt("G04", 8, ""), pt("G06", 5, ""), pt("G08", 5, "")])

C = {}
C["recovery_cu"] = summarise("Copper recovery to concentrate", "%", [
    pt("C07", 88.4, "LOM average", page=221), pt("C01", 86, "sulphide concentrator"), pt("C02", 91.1, ""), pt("C03", 86.0, "flat over the life, from locked-cycle variability tests", page=443)])
C["conc_grade_cu_pct"] = summarise("Concentrate grade", "% Cu", [
    pt("C07", 22.0, "fixed target", page=220), pt("C02", 24.5, ""), pt("C03", 24.7, "expected average (Table 19.3)", page=332), pt("C06", 25, "approximately 25%")])
C["payability_cu_pct"] = summarise("Copper payability", "%", [
    pt("C07", 6015.363 / 6314.438 * 100, "payable / recovered copper; the 1-unit minimum deduction governs at 22% Cu", page=311),
    pt("C03", 95.76, "payable / recovered copper, with 0.2% lost in transit (96.5% of the copper in concentrate, 1-unit deduction, p396)", page=443)])
C["tc_per_dmt"] = summarise("Treatment charge", "US$/dmt", [pt("C07", 79.0, "long-term terms, Europe and Asia", page=302),
    pt("C03", 65, "Section 19 terms, which the model's US$126M fits (Summary Table 1.9 says US$70, p56)", page=396)],
    "Studies' long-term assumptions: short-term smelter terms in 2025-26 were far lower.")
C["rc_per_lb"] = summarise("Refining charge", "US$/lb", [pt("C07", 0.079, "long-term terms", page=302),
    pt("C03", 0.065, "Section 19 terms (Summary Table 1.9 says US$0.070, p56)", page=396)],
    "Studies' long-term assumptions: short-term smelter terms in 2025-26 were far lower.")
C["moisture_pct"] = summarise("Concentrate moisture, as shipped", "%", [pt("C07", 8, "shipping moisture (filter cake 11%, p225)", page=175), pt("C03", 9, "filter cake target", page=338)])
C["capex_per_annual_t_ore"] = summarise("Initial capex per tonne of annual ore capacity", "US$ per t/yr", [
    pt("C07", 1554 / 24, "US$1,554M / 24 Mtpa; block cave, four-year build", True, page=290),
    pt("C01", 1270 / 20.7, "US$1,270M / 20.7 Mtpa", True), pt("C02", 2441 / 49.64, "US$2,441M / 49.64 Mtpa (136,000 t/d)", True),
    pt("C03", 425.1 / 2.5, "US$425.1M including contingency / 2.5 Mtpa (6,800 t/d), underground room and pillar", True, page=446)], "Big mines sit at the bottom; small underground mines at the top.")
C["mining_cost_ug_per_t_ore"] = summarise("Underground mining cost per tonne of ore", "US$/t", [
    pt("C07", 6.15, "block cave, including underground crushing, conveying and dewatering", True, page=299), pt("C03", 24.02, "room and pillar, operations-period average", True, page=430)],
    "Block caving costs far less per tonne than room-and-pillar or stoping.")
C["sustaining_capex_per_lb"] = summarise("Sustaining capex per pound of copper", "US$/lb", [
    pt("C07", 2573 / 6015.363, "US$2,573M sustaining and expansion / 6,015 Mlb payable (p291, p311)", True, page=291),
    pt("C02", 1500e6 / (152.883e3 * 26 * 2204.62262), "US$1,500M / (152.9 kt a year x 26 years x 2,204.6 lb/t); copper produced, payable share not stated", True),
    pt("C03", 269.89 / 675, "US$269.9M sustaining / 675 Mlb payable (p446, p443)", True, page=446)])
C["strip_ratio_op"] = summarise("Open-pit strip ratio (waste : ore)", "x", [pt("C06", 1.3, "including pre-strip")])
C["discount_rate"] = summarise("Discount rate used by the study", "%", [
    pt("C07", 8, "", page=309), pt("C01", 8, ""), pt("C02", 8, ""), pt("C03", 8, "", page=451), pt("C04", 8, ""), pt("C05", 7, ""), pt("C06", 7, "real")])

for path, data in (("data/gold_typicals.json", G), ("data/copper_typicals.json", C)):
    json.dump({"about": __doc__.strip(), "studies": {k: v for k, v in NAME.items() if k[0] == path[5].upper()}, "typicals": data}, open(path, "w"), indent=1, ensure_ascii=False)
    print(path, len(data), "values")
