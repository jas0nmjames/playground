"""Gas and electric bills that follow the month (config SEASONAL_BILLS).

A bill is a fixed customer charge plus use. The use part of today's flat bill is scaled by US homes' typical use in the
month before the billing month (sources/derived/eia_res_monthly.csv, from sources/tools/eia_res_monthly.py: EIA Monthly
Energy Review, 2021-2025). The twelve monthly factors average 1, so a year of bills adds up to what twelve flat bills did.

Electricity is split by how the home heats. EIA's series mixes all homes, so it is taken apart (estimates): a base (the
mean of April, May, October and November), a cooling part above the base in May-September that every home has, and a
heating part above the base in the other months that only homes heating with electricity have, divided by the share of
US homes that heat with electricity so the two kinds of home add back to the national shape.

Estimates: the customer charges, the share of households on budget (level) billing, and the electric-heat share. Propane
is billed here only as a budget plan, so it stays flat.
"""
import calendar
import csv
import os

from .config import side_rng

FIXED = {"electric_bill": 12.0, "gas_bill": 14.0}   # monthly customer charge, dollars (estimate)
BUDGET_SHARE = 0.12          # households on budget billing, whose bill stays the same every month (estimate; no national figure found)
ELECTRIC_HEAT_SHARE = 0.40   # US homes heating mainly with electricity (estimate)
CSV = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "sources", "derived", "eia_res_monthly.csv")
_cache = {}


def shapes():
    """{"gas" | "electric" | "electric_heat": {month of use: that month's use over an average month's}}."""
    if not _cache:
        with open(CSV, newline="", encoding="utf-8") as f:
            rows = {int(r["month"]): r for r in csv.DictReader(f)}
        gas = {m: float(r["gas_factor"]) for m, r in rows.items()}
        el = {m: float(r["electricity_factor"]) for m, r in rows.items()}
        base = sum(el[m] for m in (4, 5, 10, 11)) / 4.0
        cool = {m: max(0.0, el[m] - base) if 5 <= m <= 9 else 0.0 for m in el}
        heat = {m: max(0.0, el[m] - base) if not 5 <= m <= 9 else 0.0 for m in el}
        per_day = {"gas": gas, "electric": {m: base + cool[m] for m in el},
                   "electric_heat": {m: base + cool[m] + heat[m] / ELECTRIC_HEAT_SHARE for m in el}}
        for name, f_ in per_day.items():       # a month's use is its daily use times its days; the twelve average 1
            use = {m: f_[m] * calendar.monthrange(2027, m)[1] for m in f_}
            mean = sum(use.values()) / 12.0
            _cache[name] = {m: use[m] / mean for m in use}
    return _cache


def on_budget(seed, hid):
    return side_rng(seed, "budget_billing", hid).random() < BUDGET_SHARE


def amount(sim, H, kind, flat):
    """This month's bill for a household whose flat monthly bill is `flat`."""
    if kind not in FIXED or on_budget(sim.cfg["RANDOM_SEED"], H.hid):
        return flat
    fixed = min(FIXED[kind], flat)
    shape = "gas" if kind == "gas_bill" else "electric" if H.gasheat else "electric_heat"
    used = 12 if sim.cal["month"] == 1 else sim.cal["month"] - 1
    return fixed + (flat - fixed) * shapes()[shape][used]
