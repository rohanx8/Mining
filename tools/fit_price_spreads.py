"""Fit the range of outcomes' price model to price history and write data/price_spreads.json.

Model (as in the app): log price = trend + deviation; the deviation follows an Ornstein-Uhlenbeck process, so in each
step of `step` years it keeps a share phi = exp(-kappa * step) and takes a fresh normal shock of standard deviation s.
The app sets each commodity by its volatility (vol, % a year) and half-life (years for a deviation to halve):
  kappa = ln 2 / half;   vol = s * sqrt(2 * kappa / (1 - exp(-2 * kappa * step))).

Fit: OLS of x_t on [1, t, x_{t-1}] (or [1, x_{t-1}] without a trend), x = log of the period-average price in nominal US$.
No US CPI series could be fetched in the build session (the hosts were blocked), so a linear trend stands in for inflation
and long-run drift; the 1990-2025 window, when US inflation was low and steady, is used for the volatility. The OLS
persistence is biased low in short samples; the Kendall-type correction is (T*phi + 2)/(T - 4) with a trend and
(T*phi + 1)/(T - 3) without. Persistence is poorly identified either way, so the half-lives are a judgement anchored on
the fits (see CHOICE below); the volatility then follows from the observed shock size s at that half-life.

Usage: python3 tools/fit_price_spreads.py   (reads data/prices_history.json)"""
import json, math, os
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
H = json.load(open(os.path.join(ROOT, 'data', 'prices_history.json')))


def annual(monthly, y0, y1):
    acc = {}
    for k, v in monthly.items():
        y = int(k[:4])
        if y0 <= y <= y1:
            acc.setdefault(y, []).append(v)
    return {y: sum(v) / len(v) for y, v in acc.items() if len(v) == 12}


def fit(series, step=1.0, trend=True):
    ks = sorted(series); x = np.log(np.array([series[k] for k in ks], dtype=float)); n = len(x)
    y = x[1:]; xl = x[:-1]; t = np.arange(1, n, dtype=float)
    X = np.column_stack([np.ones(n - 1), t, xl]) if trend else np.column_stack([np.ones(n - 1), xl])
    b, *_ = np.linalg.lstsq(X, y, rcond=None); e = y - X @ b; T = n - 1
    s = math.sqrt(float(e @ e) / (T - X.shape[1])); ph = float(b[-1])
    phc = (T * ph + 2) / (T - 4) if trend else (T * ph + 1) / (T - 3)
    half = lambda p: round(math.log(2) / (-math.log(p) / step), 2) if 0 < p < 1 else None
    return {'from': str(ks[0]), 'to': str(ks[-1]), 'n': n, 'step_years': step, 'trend': trend, 'phi_ols': round(ph, 4), 'phi_corrected': round(phc, 4),
            'shock_sd_per_step': round(s, 4), 'half_life_ols_years': half(ph), 'half_life_corrected_years': half(phc),
            'sd_log_change_per_year': round(float(np.std(np.diff(x), ddof=1)) / math.sqrt(step), 4)}


def vol_at(s, step, half):
    k = math.log(2) / half
    return s * math.sqrt(2 * k / (1 - math.exp(-2 * k * step)))


pk = H['pink_sheet_monthly']; rq = H['req']
fits = {
    'gold_pink_1990_2025': fit(annual(pk['gold_usd_oz'], 1990, 2025)),
    'gold_pink_1972_2025': fit(annual(pk['gold_usd_oz'], 1972, 2025)),
    'gold_req_1990_2025': fit({int(k): v for k, v in rq['annual_gold_usd_oz'].items()}),
    'copper_pink_1990_2025': fit(annual(pk['copper_usd_t'], 1990, 2025)),
    'copper_pink_1960_2025': fit(annual(pk['copper_usd_t'], 1960, 2025)),
    'copper_req_1990_2025': fit({int(k): v for k, v in rq['annual_copper_usd_t'].items()}),
    'spodumene_req_quarterly_2018_2026': fit(rq['quarterly_spodumene_usd_t'], step=0.25, trend=False),
    'spodumene_req_quarterly_2018_2026_trend': fit(rq['quarterly_spodumene_usd_t'], step=0.25, trend=True),
}
# The choice: volatility from the 1990-2025 shock size (spodumene: its whole quarterly record) at a half-life anchored on the fits.
CHOICE = {
    'gold': {'fit': 'gold_pink_1990_2025', 'half': 7, 'why': 'Carpantier (2020): 77-104 months; the 1990-2025 fit gives 6 years before the small-sample correction and no reversion after it'},
    'copper': {'fit': 'copper_pink_1990_2025', 'half': 5, 'why': 'the bias-corrected 1960-2025 fit (4.9 years); before the correction about 3 years'},
    'spodumene': {'fit': 'spodumene_req_quarterly_2018_2026', 'half': 3, 'why': 'the uncorrected quarterly fit (3.1 years): one boom and bust is too short a history to correct'},
}
chosen = {}
for c, ch in CHOICE.items():
    f = fits[ch['fit']]
    chosen[c] = {'vol_pct': round(100 * vol_at(f['shock_sd_per_step'], f['step_years'], ch['half'])), 'half_years': ch['half'], 'from_fit': ch['fit'], 'half_life_basis': ch['why']}
out = {'method': __doc__.split('Usage:')[0].strip(), 'sources': H['sources'], 'fits': fits, 'chosen': chosen}
json.dump(out, open(os.path.join(ROOT, 'data', 'price_spreads.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
for k, f in fits.items():
    print(f"{k:42s} {f['from']}-{f['to']} n={f['n']:3d} phi {f['phi_ols']:.3f}->{f['phi_corrected']:.3f} shock {f['shock_sd_per_step']:.3f} half {f['half_life_ols_years']}->{f['half_life_corrected_years']} sd(dlog)/yr {f['sd_log_change_per_year']}")
print('chosen:', json.dumps(chosen, indent=1))
