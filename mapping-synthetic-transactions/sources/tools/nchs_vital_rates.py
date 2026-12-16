#!/usr/bin/env python3
"""Births and deaths, United States 2024 (final): NCHS natality and mortality summaries. Standard library only.

    python3 -I sources/tools/nchs_vital_rates.py

Reads two PDFs in sources/raw/nchs_vital/:

- nvsr75-02.pdf, "Births: Final Data for 2024" (National Vital Statistics Reports 75-2): Table 1 (births, birth rate,
  general fertility rate) and Table 2 (birth rates by age of mother).
- db548.pdf, "Mortality in the United States, 2024" (NCHS Data Brief 548, January 29, 2026): the summary and the data
  tables for Figures 3 and 5 (deaths and death rates by age; infant deaths).

The PDFs are laid out as tables that the crude reader in pdftext.py cannot place in columns, so the figures are typed
below with their table and row, and this tool checks that every one of them appears in the PDF's text before writing
anything. It then derives what the simulator needs per 100,000 residents a day and writes
sources/derived/nchs_vital_rates_2024.csv.

Derived rows are marked `derived`. The crude death rate is not printed in the data brief: it is taken as deaths divided by
the population that the published birth rate implies (births / birth rate), which carries the rounding of the
one-decimal birth rate (about +/-0.5%).
"""
import csv
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from pdftext import text  # noqa: E402

SOURCES = os.path.dirname(HERE)
RAW = os.path.join(SOURCES, "raw", "nchs_vital")
OUT = os.path.join(SOURCES, "derived", "nchs_vital_rates_2024.csv")
NAT, MORT = "nvsr75-02.pdf", "db548.pdf"
NAT_URL = "https://www.cdc.gov/nchs/data/nvsr/nvsr75/nvsr75-02.pdf"
MORT_URL = "https://www.cdc.gov/nchs/data/databriefs/db548.pdf"

# (measure, group, printed value, unit, file, where)
PRINTED = [
    ("births", "all", "3,628,934", "births in 2024", NAT, "Table 1, Births, all races and origins"),
    ("birth_rate", "all", "10.7", "births per 1,000 population", NAT, "Table 1, Birth rate"),
    ("general_fertility_rate", "females 15-44", "53.8", "births per 1,000 females 15-44", NAT, "Table 1, Fertility rate"),
    ("total_fertility_rate", "all", "1,599.5", "births per 1,000 women over a lifetime", NAT, "Table 2, 2024 row"),
    ("birth_rate_by_age", "15-19", "12.6", "births per 1,000 women", NAT, "Table 2, 2024 row"),
    ("birth_rate_by_age", "20-24", "55.8", "births per 1,000 women", NAT, "Table 2, 2024 row"),
    ("birth_rate_by_age", "25-29", "89.5", "births per 1,000 women", NAT, "Table 2, 2024 row"),
    ("birth_rate_by_age", "30-34", "93.7", "births per 1,000 women", NAT, "Table 2, 2024 row"),
    ("birth_rate_by_age", "35-39", "54.3", "births per 1,000 women", NAT, "Table 2, 2024 row"),
    ("birth_rate_by_age", "40-44", "12.7", "births per 1,000 women", NAT, "Table 2, 2024 row"),
    ("deaths", "all", "3,072,666", "resident deaths in 2024", MORT, "Summary; data table for Figure 2, Total"),
    ("age_adjusted_death_rate", "all", "722.1", "deaths per 100,000 U.S. standard population", MORT, "Data table for Figure 2, Total"),
    ("life_expectancy", "at birth", "79.0", "years", MORT, "Key findings; data table for Figure 1"),
    ("infant_deaths", "under 1", "20,050", "deaths in 2024", MORT, "Data table for Figure 5, All causes"),
    ("infant_mortality_rate", "under 1", "552.5", "deaths per 100,000 live births", MORT, "Data table for Figure 5, All causes"),
]
# Data table for Figure 3: deaths and death rate (per 100,000 U.S. population) by age group, 2024.
BY_AGE = [("1-4", "3,843", "25.6"), ("5-14", "5,940", "14.5"), ("15-24", "29,953", "66.9"), ("25-34", "57,827", "124.5"),
          ("35-44", "97,430", "213.9"), ("45-54", "157,770", "386.9"), ("55-64", "358,196", "859.8"), ("65-74", "628,416", "1,772.9"),
          ("75-84", "822,944", "4,264.0"), ("85+", "890,240", "13,834.0")]


def num(s):
    return float(s.replace(",", ""))


def main():
    texts = {f: text(os.path.join(RAW, f)).replace(" ", "") for f in (NAT, MORT)}
    missing = [(f, v) for _, _, v, _, f, _ in PRINTED if v not in texts[f]]
    missing += [(MORT, v) for _, n, r in BY_AGE for v in (n, r) if v not in texts[MORT]]
    if missing:
        sys.exit("not found in the PDFs: %s" % missing)

    url = {NAT: NAT_URL, MORT: MORT_URL}
    out = []
    for m, g, v, u, f, where in PRINTED:
        out.append(dict(measure=m, group=g, value=num(v), unit=u, kind="printed", source=url[f], where=where))
    for g, n, r in BY_AGE:
        out.append(dict(measure="deaths_by_age", group=g, value=num(n), unit="deaths in 2024", kind="printed", source=MORT_URL,
                        where="Data table for Figure 3"))
        out.append(dict(measure="death_rate_by_age", group=g, value=round(num(r) / 100, 3), unit="deaths per 1,000 population",
                        kind="printed", source=MORT_URL, where="Data table for Figure 3 (per 100,000, divided by 100)"))

    births, brate, deaths = num("3,628,934"), num("10.7"), num("3,072,666")
    pop = births / brate * 1000
    crude = deaths / pop * 1000
    out += [
        dict(measure="population_implied", group="all", value=round(pop), unit="residents (births / birth rate)", kind="derived",
             source=NAT_URL, where="Table 1"),
        dict(measure="crude_death_rate", group="all", value=round(crude, 2), unit="deaths per 1,000 population", kind="derived",
             source=MORT_URL, where="deaths / implied population; +/-0.5% from the birth rate's rounding"),
        dict(measure="births_per_day_per_100k", group="all", value=round(brate * 100 / 365, 2), unit="births a day per 100,000 residents",
             kind="derived", source=NAT_URL, where="birth rate x 100 / 365"),
        dict(measure="deaths_per_day_per_100k", group="all", value=round(crude * 100 / 365, 2), unit="deaths a day per 100,000 residents",
             kind="derived", source=MORT_URL, where="crude death rate x 100 / 365"),
    ]
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=["measure", "group", "value", "unit", "kind", "source", "where"])
        w.writeheader()
        w.writerows(out)
    print("wrote %s (%d rows); crude death rate %.2f per 1,000, %.2f births and %.2f deaths a day per 100,000"
          % (os.path.relpath(OUT, os.path.dirname(SOURCES)), len(out), crude, brate * 100 / 365, crude * 100 / 365))


if __name__ == "__main__":
    main()
