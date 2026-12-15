#!/usr/bin/env python3
"""Weekday and Wednesday rates of help to other households and of volunteering, from the ATUS microdata.
Standard library only.

    python3 -I sources/tools/atus_help_weekday.py

Why: the ATUS annual figures behind research pass E (PE-01 to PE-05, PE-12) average all seven days of the week,
and Medianville's typed day, March 3, 2027, is a Wednesday. This script recomputes the same figures by day type.

Reads (all under sources/raw/atus_microdata/):
    atussum-2025.zip   2025 single-year activity summary (TUFINLWGT); reproduces the published 2025 annual figures
    atussum-0325.zip   2003-2025 multi-year activity summary; 2023-2025 rows, TUFNWGTP; three times the sample
    atusact-0325.zip   2003-2025 multi-year activity file; start times of help and volunteering episodes, 2023-2025

Activity groups (ATUS lexicon; primary activity only):
    help_other_households_a1  04xxxx + 1804xx  table A-1's "Caring for and helping nonhousehold members", which
                              counts its travel; 2025 all days gives 0.15 h, 7.6%, 1.97 h per helper (E090 exactly)
    volunteering_a1           15xxxx + 1003xx  table A-1's "Volunteering (organizational and civic activities)", no
                              travel; 2025 all days gives 0.115 h, 5.3%, 2.15 h (A-1: 0.12, 5.3%, 2.18; E091)
    help_other_households  04xxxx  caring for and helping nonhousehold members (children and adults)
    help_nonhh_children    0401-0403  care, activities and education of nonhousehold children
    help_nonhh_adults      0404-0405  caring for and helping nonhousehold adults
    help_other_nonhh       0499  other help to nonhousehold members (0499xx)
    volunteering           15xxxx  volunteer activities (organizational)
    religious              14xxxx  religious and spiritual activities (context only; not a help job)
    travel_help, travel_volunteering   1804xx, 1815xx  travel for the two, reported apart

Day types: all (7-day average), weekday (Monday-Friday), weekday_nonholiday (Monday-Friday, TRHOLIDAY=0), wednesday,
tue_thu (Tuesday-Thursday, non-holiday), weekend (Saturday-Sunday), saturday, sunday, holiday (TRHOLIDAY=1,
any day of the week; few diaries, so noisy). A day-type figure is the weighted mean over
diary days of that type, which is how BLS reports its weekday tables.

Weights: TUFINLWGT in the 2025 file; TUFNWGTP in the multi-year files. TU20FWGT in the multi-year files is the
2020-only weight and is -1 for every 2021-2025 row, so it must not be used for these years.

The standard errors are approximate: the replicate weights were not downloaded (sources/manifest.csv), so each SE is
the weighted-mean SE using Kish's effective sample size. Treat them as a guide to the noise, not as BLS's own SEs.

Writes:
    sources/derived/atus_help_weekday.csv      rates by group, day type, age band and sample
    sources/derived/atus_help_start_hours.csv  start-hour shares of help and volunteering episodes, weekday/weekend
"""
import collections
import csv
import io
import math
import os
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCES = os.path.dirname(HERE)
RAW = os.path.join(SOURCES, "raw", "atus_microdata")
OUT = os.path.join(SOURCES, "derived", "atus_help_weekday.csv")
OUT_HOURS = os.path.join(SOURCES, "derived", "atus_help_start_hours.csv")
POOLED_YEARS = {"2023", "2024", "2025"}

GROUPS = {  # name -> code prefixes (summary-file columns are "t" + 6-digit code)
    "help_other_households_a1": ("04", "1804"),
    "volunteering_a1": ("15", "1003"),
    "help_other_households": ("04",),
    "help_nonhh_children": ("0401", "0402", "0403"),
    "help_nonhh_adults": ("0404", "0405"),
    "help_other_nonhh": ("0499",),
    "volunteering": ("15",),
    "religious": ("14",),
    "travel_help": ("1804",),
    "travel_volunteering": ("1815",),
}
EPISODE_GROUPS = {"help_other_households": "04", "volunteering": "15"}
AGE_BANDS = (("15-19", 15, 19), ("20-24", 20, 24), ("25-34", 25, 34), ("35-44", 35, 44), ("45-54", 45, 54),
             ("55-64", 55, 64), ("65+", 65, 200))
# TUDIARYDAY: 1 Sunday ... 7 Saturday
DAY_TYPES = {
    "all": lambda d, h: True,
    "weekday": lambda d, h: 2 <= d <= 6,
    "weekday_nonholiday": lambda d, h: 2 <= d <= 6 and not h,
    "wednesday": lambda d, h: d == 4,
    "tue_thu_nonholiday": lambda d, h: 3 <= d <= 5 and not h,
    "weekend": lambda d, h: d in (1, 7),
    "saturday": lambda d, h: d == 7,
    "sunday": lambda d, h: d == 1,
    "holiday": lambda d, h: h,
}


def _rows(name):
    z = zipfile.ZipFile(os.path.join(RAW, name))
    inner = next(n for n in z.namelist() if n.endswith(".dat"))
    return csv.reader(io.TextIOWrapper(z.open(inner), encoding="utf-8", newline=""))


def age_band(age):
    return next(b for b, lo, hi in AGE_BANDS if lo <= age <= hi)


class Acc:
    """Weighted sums for a mean of minutes and a share of doers."""
    __slots__ = ("n", "w", "w2", "m", "m2", "d")

    def __init__(self):
        self.n = 0
        self.w = self.w2 = self.m = self.m2 = self.d = 0.0

    def add(self, wt, minutes):
        self.n += 1
        self.w += wt
        self.w2 += wt * wt
        self.m += wt * minutes
        self.m2 += wt * minutes * minutes
        self.d += wt * (minutes > 0)

    def stats(self):
        mean = self.m / self.w
        share = self.d / self.w
        neff = self.w * self.w / self.w2
        var = max(self.m2 / self.w - mean * mean, 0.0)
        return {
            "respondents": self.n,
            "effective_n": round(neff),
            "hours_per_person_day": mean / 60,
            "se_hours_per_person_day": math.sqrt(var / neff) / 60,
            "share_doing_any": share,
            "se_share": math.sqrt(share * (1 - share) / neff),
            "hours_per_doer": (self.m / self.d / 60) if self.d else 0.0,
        }


def summarise(zipname, sample, weight, years=None):
    r = _rows(zipname)
    head = next(r)
    ix = {k: i for i, k in enumerate(head)}
    cols ={g: [i for k, i in ix.items() if k[0] == "t" and k[1:].isdigit() and any(k[1:].startswith(p) for p in pfxs)]
            for g, pfxs in GROUPS.items()}
    acc = collections.defaultdict(Acc)
    for row in r:
        if years and row[ix["TUYEAR"]] not in years:
            continue
        wt = float(row[ix[weight]])
        day = int(row[ix["TUDIARYDAY"]])
        hol = row[ix["TRHOLIDAY"]] == "1"
        band = age_band(int(row[ix["TEAGE"]]))
        mins = {g: sum(float(row[i]) for i in cs) for g, cs in cols.items()}
        for dt, test in DAY_TYPES.items():
            if not test(day, hol):
                continue
            for g, m in mins.items():
                acc[(g, dt, "15+")].add(wt, m)
                acc[(g, dt, band)].add(wt, m)
    out = []
    for (g, dt, band), a in acc.items():
        s = a.stats()
        out.append(dict(group=g, day_type=dt, age=band, sample=sample, weight=weight, **s))
    return out


def start_hours():
    resp = {}
    r = _rows("atusresp-0325.zip")
    head = next(r)
    ix = {k: i for i, k in enumerate(head)}
    for row in r:
        if row[ix["TUYEAR"]] in POOLED_YEARS:
            d = int(row[ix["TUDIARYDAY"]])
            resp[row[ix["TUCASEID"]]] = (float(row[ix["TUFNWGTP"]]), "weekend" if d in (1, 7) else "weekday")
    w = collections.defaultdict(collections.Counter)
    n = collections.Counter()
    r = _rows("atusact-0325.zip")
    head = next(r)
    ix = {k: i for i, k in enumerate(head)}
    for row in r:
        case = row[ix["TUCASEID"]]
        if case not in resp:
            continue
        code = row[ix["TRCODEP"]]
        for g, pfx in EPISODE_GROUPS.items():
            if code.startswith(pfx):
                wt, day = resp[case]
                w[(g, day)][int(row[ix["TUSTARTTIM"]][:2])] += wt
                n[(g, day)] += 1
    rows = []
    for (g, day) in sorted(w):
        tot = sum(w[(g, day)].values())
        for h in range(24):
            rows.append([g, day, h, "%.4f" % (w[(g, day)][h] / tot), n[(g, day)], "2023-2025", "TUFNWGTP"])
    return rows


def main():
    rows = summarise("atussum-2025.zip", "2025", "TUFINLWGT")
    rows += summarise("atussum-0325.zip", "2023-2025", "TUFNWGTP", POOLED_YEARS)
    order = {g: i for i, g in enumerate(GROUPS)}
    dorder = {d: i for i, d in enumerate(DAY_TYPES)}
    aorder = {a: i for i, a in enumerate(["15+"] + [b[0] for b in AGE_BANDS])}
    rows.sort(key=lambda x: (x["sample"] != "2025", order[x["group"]], dorder[x["day_type"]], aorder[x["age"]]))
    fields = ["sample", "group", "day_type", "age", "respondents", "effective_n", "hours_per_person_day",
              "se_hours_per_person_day", "share_doing_any", "se_share", "hours_per_doer", "weight"]
    fmt = {"hours_per_person_day": "%.4f", "se_hours_per_person_day": "%.4f", "share_doing_any": "%.4f",
           "se_share": "%.4f", "hours_per_doer": "%.3f"}
    with open(OUT, "w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(fields)
        for x in rows:
            out.writerow([fmt[k] % x[k] if k in fmt else x[k] for k in fields])
    with open(OUT_HOURS, "w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["activity", "day_type", "hour", "share", "episodes", "years", "weight"])
        out.writerows(start_hours())
    print("%-10s %-22s %-19s %6s %8s %7s %8s" % ("sample", "group", "day_type", "n", "h/pers", "share", "h/doer"))
    for x in rows:
        if x["age"] == "15+" and x["group"] in ("help_other_households_a1", "volunteering_a1",
                                                 "help_other_households", "volunteering"):
            print("%-10s %-22s %-19s %6d %8.4f %7.4f %8.3f" % (x["sample"], x["group"], x["day_type"], x["respondents"],
                                                              x["hours_per_person_day"], x["share_doing_any"],
                                                              x["hours_per_doer"]))
    print("wrote %s and %s" % (os.path.relpath(OUT, os.path.dirname(SOURCES)),
                               os.path.relpath(OUT_HOURS, os.path.dirname(SOURCES))))


if __name__ == "__main__":
    main()
