#!/usr/bin/env python3
"""Volunteering and help between neighbors by household type (CEV 2025), and kinds of organization (CEV 2017).
Standard library only.

    python3 -I sources/tools/cev_help.py

Why: pass E (evidence/research-pass-e.md, section 6) found nothing on help by household type, and the help jobs draw
volunteering by age only (sim/medianville_sim/help_jobs.py VOL_FLAG, NBR_FLAG). The kinds of organization a volunteer
serves (VOL_KIND) were an estimate. The Census Bureau's Civic Engagement and Volunteering Supplement (CEV), sponsored
by AmeriCorps, answers both. See evidence/research-pass-e-follow-ups.md.

Reads the AmeriCorps analytic CSVs (gitignored, like every raw file):
    sources/raw/cev_2025/1_cpssep2025.csv   from "2025 CEV Analytic Data and Setup Files.zip", data.americorps.gov/d/m6yw-8nvi
    sources/raw/cev_2017/1_cpssep2017.csv   from "2017 CEV Analytic Data and Setup Files.zip", data.americorps.gov/d/twy4-5nxu
Writes:
    sources/derived/cev_help_by_household_2025.csv
    sources/derived/cev_volunteer_org_kinds_2017.csv

Universe: supplement respondents 16 and older (prsupint == Interview, volunteer Yes or No), weighted by supwgt.
These reproduce AmeriCorps' published national rates: 30.6% formal volunteering, 54.3% informal helping, about 10%
helping neighbors a few times a week or more and about 36% at least once a month (research summary, Dec 2026).

Household type follows Medianville's htype names, from the CPS roster (perrp, relationship to the reference person),
as in atus_help_by_household.py but with cohabiting couples kept apart:
    alone           one person in the household
    multigen        a parent or grandchild of the reference person lives there
    married_kids    a spouse and someone under 18
    married_nokids  a spouse, no one under 18
    cohab_kids      an unmarried partner and someone under 18
    cohab_nokids    an unmarried partner, no one under 18 (Medianville folds these into married_nokids)
    single_parent   a child of the reference person under 18, no spouse or partner
    adult_child     a child of the reference person 18 or older, no one under 18
    roommates       housemates, roomers or other nonrelatives only
    other_family    other relatives only
"under 18" is anyone on the roster, not only own children. Rates are per person 16+, not per household.

Kinds of organization: the CEV asked which kinds of organization a volunteer served only in 2017 (the codebook marks
volrel ... volother as absent from 2019 on). A volunteer can name several kinds, so two cuts are written: the share of
volunteers naming each kind, and the split among volunteers who named exactly one kind (a stand-in for "main kind",
which the CEV never asked; BLS's 2015 supplement did).
"""
import csv
import os
import sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RAW25 = os.path.join(ROOT, "raw", "cev_2025", "1_cpssep2025.csv")
RAW17 = os.path.join(ROOT, "raw", "cev_2017", "1_cpssep2017.csv")
OUT_HH = os.path.join(ROOT, "derived", "cev_help_by_household_2025.csv")
OUT_KIND = os.path.join(ROOT, "derived", "cev_volunteer_org_kinds_2017.csv")

WEEKLY = ("Basically every day", "A few times a week")
MONTHLY = WEEKLY + ("A few times a month", "Once a month")
TYPES = ("married_kids", "married_nokids", "cohab_kids", "cohab_nokids", "single_parent", "alone", "roommates",
         "multigen", "adult_child", "other_family")
KINDS = [("volrel", "religious"), ("voledu", "education or youth service"), ("volservice", "social or community service"),
         ("volhealth", "hospital, clinic or health"), ("volcivic", "civic, political, professional or international"),
         ("volsport", "sport, hobby, cultural or arts"), ("volenv", "environmental or animal care"),
         ("volsafe", "public safety"), ("volother", "other")]


def age(row):
    try:
        return int(row["prtage"])
    except ValueError:
        return -1


def htype(members):
    roles = [r for r, _ in members]
    kid = any(0 <= a < 18 for _, a in members)
    if len(members) == 1:
        return "alone"
    if any(r in ("PARENT", "GRANDCHILD") for r in roles):
        return "multigen"
    if any("SPOUSE" in r for r in roles):
        return "married_kids" if kid else "married_nokids"
    if any("PARTNER" in r for r in roles):
        return "cohab_kids" if kid else "cohab_nokids"
    if kid and "CHILD" in roles:
        return "single_parent"
    if any(r == "CHILD" and a >= 18 for r, a in members):
        return "adult_child"
    if any(("HOUSEMATE" in r or "ROOMER" in r or "NONRELATIVE" in r) for r in roles):
        return "roommates"
    return "other_family"


def respondent(row):
    return row["prsupint"] == "Interview" and row["volunteer"] in ("Yes", "No")


def household_table(path):
    homes, people = defaultdict(list), []
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            if row["hrhtype"] == "NON-INTERVIEW HOUSEHOLD":
                continue
            key = (row["hrhhid"], row["hrhhid2"])
            homes[key].append((row["perrp"], age(row)))
            if respondent(row):
                people.append((key, {k: row[k] for k in ("supwgt", "volunteer", "yesfavors", "favors", "hoursvol",
                                                          "older", "parent", "gtmetsta")}))
    acc = defaultdict(lambda: defaultdict(float))
    for key, row in people:
        w = float(row["supwgt"])
        groups = [("all", "all"), ("household_type", htype(homes[key])),
                  ("age", "55 and older" if row["older"] == "Yes" else "16 to 54"),
                  ("parent of a child under 18", row["parent"].lower()),
                  ("metro", row["gtmetsta"].lower())]
        for g in groups:
            a = acc[g]
            a["n"] += 1
            a["w"] += w
            a["vol"] += w * (row["volunteer"] == "Yes")
            if row["yesfavors"] in ("Yes", "No"):
                a["fw"] += w
                a["fav"] += w * (row["yesfavors"] == "Yes")
                a["month"] += w * (row["favors"] in MONTHLY)
                a["week"] += w * (row["favors"] in WEEKLY)
            if row["volunteer"] == "Yes":
                try:
                    h = float(row["hoursvol"])
                except ValueError:
                    continue
                if h >= 0:
                    a["hw"] += w
                    a["hours"] += w * h
    total = acc[("all", "all")]["w"]
    order = [("all", "all")] + [("household_type", t) for t in TYPES] + sorted(g for g in acc if g[0] not in ("all", "household_type"))
    rows = []
    for g in order:
        a = acc.get(g)
        if not a:
            continue
        rows.append({"group": g[0], "value": g[1], "respondents": int(a["n"]),
                     "share_of_people_16plus_pct": "%.1f" % (100 * a["w"] / total),
                     "formal_volunteering_pct": "%.1f" % (100 * a["vol"] / a["w"]),
                     "helped_neighbors_pct": "%.1f" % (100 * a["fav"] / a["fw"]),
                     "helped_neighbors_monthly_pct": "%.1f" % (100 * a["month"] / a["fw"]),
                     "helped_neighbors_weekly_pct": "%.1f" % (100 * a["week"] / a["fw"]),
                     "mean_hours_per_volunteer": "%.0f" % (a["hours"] / a["hw"]) if a["hw"] else "",
                     "small_group": "yes" if a["n"] < 500 else ""})
    return rows


def kind_table(path):
    tot, single_tot, single_hours_tot = 0.0, 0.0, 0.0
    any_kind, single, single_hours = defaultdict(float), defaultdict(float), defaultdict(float)
    n = 0
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            if not (row["prsupint"] == "Interview" and row["volunteer"] == "Yes"):
                continue
            n += 1
            w = float(row["supwgt"])
            tot += w
            named = [v for v, _ in KINDS if row[v] == "Yes"]
            for v in named:
                any_kind[v] += w
            if len(named) == 1:
                single_tot += w
                single[named[0]] += w
                try:
                    h = float(row["hoursvol"])
                except ValueError:
                    h = -1
                if h >= 0:
                    single_hours[named[0]] += w * h
                    single_hours_tot += w * h
    return [{"kind": label, "variable": v, "volunteers_naming_it_pct": "%.1f" % (100 * any_kind[v] / tot),
             "one_kind_volunteers_pct": "%.1f" % (100 * single[v] / single_tot),
             "one_kind_volunteer_hours_pct": "%.1f" % (100 * single_hours[v] / single_hours_tot),
             "volunteers_in_sample": n, "one_kind_share_of_volunteers_pct": "%.1f" % (100 * single_tot / tot)}
            for v, label in KINDS]


def write(path, rows):
    with open(path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    print("wrote", os.path.relpath(path, os.path.dirname(ROOT)), len(rows), "rows")


def main(argv):
    raw25 = argv[1] if len(argv) > 1 else RAW25
    raw17 = argv[2] if len(argv) > 2 else RAW17
    write(OUT_HH, household_table(raw25))
    write(OUT_KIND, kind_table(raw17))


if __name__ == "__main__":
    main(sys.argv)
