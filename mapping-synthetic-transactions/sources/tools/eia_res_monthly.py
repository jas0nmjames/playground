#!/usr/bin/env python3
"""US homes' natural gas and electricity use by calendar month, 2021-2025. Standard library only.

    curl -sSL -o gas.csv  "https://www.eia.gov/totalenergy/data/browser/csv.php?tbl=T04.03"
    curl -sSL -o elec.csv "https://www.eia.gov/totalenergy/data/browser/csv.php?tbl=T07.06"
    python3 -I sources/tools/eia_res_monthly.py gas.csv elec.csv

EIA Monthly Energy Review, Table 4.3 (series NGRCPUS, natural gas consumed by the residential sector, Bcf) and Table 7.6
(series ESRCPUS, electricity sales to residential customers, million kWh). Each month is divided by its days, averaged
over the five years, and scaled so the factors average 1 over a 365-day year. Writes sources/derived/eia_res_monthly.csv,
which the simulator reads for SEASONAL_BILLS (medianville_sim/seasonal.py).
"""
import calendar
import csv
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "derived", "eia_res_monthly.csv")
YEARS = range(2021, 2026)


def per_day(path, msn):
    """{month: mean use per day over YEARS}."""
    got = {}
    with open(path, newline="", encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            y, m = int(r["YYYYMM"][:4]), int(r["YYYYMM"][4:])
            if r["MSN"] == msn and y in YEARS and m <= 12:
                got[(y, m)] = float(r["Value"]) / calendar.monthrange(y, m)[1]
    assert len(got) == 12 * len(YEARS), "%s: %d months" % (msn, len(got))
    return {m: sum(got[(y, m)] for y in YEARS) / len(YEARS) for m in range(1, 13)}


def main(gas, elec):
    cols = []
    for path, msn in ((gas, "NGRCPUS"), (elec, "ESRCPUS")):
        d = per_day(path, msn)
        mean = sum(d[m] * calendar.monthrange(2027, m)[1] for m in d) / 365.0
        cols.append((d, {m: d[m] / mean for m in d}))
    with open(OUT, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["month", "gas_bcf_per_day", "gas_factor", "electricity_million_kwh_per_day", "electricity_factor"])
        for m in range(1, 13):
            (g, gf), (e, ef) = cols
            w.writerow([m, "%.3f" % g[m], "%.4f" % gf[m], "%.1f" % e[m], "%.4f" % ef[m]])


if __name__ == "__main__":
    main(*sys.argv[1:3])
