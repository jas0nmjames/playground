#!/usr/bin/env python3
"""Help to other households by household type (gap F-c) and by who was there (gap F-d), from the ATUS microdata.
Standard library only.

    python3 -I sources/tools/atus_help_by_household.py

Why: U3 cut ATUS help and volunteering by age (atus_help_weekday.py), but Medianville draws help jobs per household,
and its D6 kin/non-kin split (reference/medianville-help-jobs-design.md) is an estimate. This script makes both cuts
from files already listed under atus_microdata in sources/manifest.csv.

Reads (all under sources/raw/atus_microdata/, 2023-2025 rows of the 2003-2025 multi-year files, weight TUFNWGTP):
    atussum-0325.zip   minutes by activity per respondent (the same groups as atus_help_weekday.py)
    atusrost-0325.zip  household roster: TERRP (relationship to the respondent) and TEAGE for every household member
    atusact-0325.zip   episodes: TRCODEP and TUACTDUR24, keyed by TUCASEID and TUACTIVITY_N
    atuswho-0325.zip   who was present for each episode: TUWHO_CODE, keyed by TUCASEID and TUACTIVITY_N
    atusrostec-2025.zip  (optional) eldercare recipients named by 2025 respondents; raw relationship codes only

Household type (F-c). The ATUS roster records relationships to the respondent, not to a householder, so a respondent
living with a parent is "multigen" here whoever owns the home. Types follow Medianville's htype names:
    alone           no one else on the roster
    multigen        a parent (24) or grandchild (23) on the roster
    married_kids    spouse (20) and an own household child under 18 (22)
    cohab_kids      unmarried partner (21) and an own household child under 18
    single_parent   own household child under 18, no spouse or partner
    adult_child     own household child 18 or older, no child under 18
    married_nokids  spouse or partner, no own household child (cohabiting couples are folded in here)
    other_family    other relatives only (25 sibling, 26 other relative, 27 foster child)
    roommates       nonrelatives only (28, 29, 30)
Respondents are 15 and older, so a teenager living with parents is "multigen". The table also gives 18-64 and 65+
so that age and household type can be told apart.

Who was there (F-d). ATUS asks who was with the respondent during each activity, not whom the help was for. A help
episode (04xxxx) or its travel (1804xx) is classed by the people present from outside the household:
    kin             a nonhousehold child of the respondent (40), parents not in the household (51) or other
                    nonhousehold family (52, 53), and no friends or other nonrelatives
    nonkin          friends (54), neighbors and acquaintances (56) or other nonhousehold children or adults (57, 58),
                    and no family
    both            kin and nonkin present
    work            only bosses, people supervised, coworkers or customers (59-62) from outside the household
    nobody_outside  alone (18, 19) or only household members present: phone help, errands, yard work at someone
                    else's home while they were out
    not_asked       no who-with rows for the episode, or only blank, don't-know or refused codes
The kin share among episodes with anyone from outside present is the comparison for the D6 estimate (children 75%
kin, adults 60%, eldercare 89%). Code lists are from the ATUS 2003-2025 interview codebook (atusintcodebk0325.pdf,
TUWHO_CODE); any code not listed above is counted under "other_code" and printed, so a codebook change shows up.

The standard errors are approximate, as in atus_help_weekday.py: Kish's effective sample size, no replicate weights.

Writes:
    sources/derived/atus_help_by_household.csv  rates by household type, day type, age group and activity group
    sources/derived/atus_help_who.csv           shares of help minutes and episodes by who was present
    sources/derived/atus_eldercare_relation.csv (only when atusrostec-2025.zip is present) raw relationship codes
"""
import collections
import csv
import io
import math
import os
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCES = os.path.dirname(HERE)
RAW = os.environ.get("ATUS_RAW") or os.path.join(SOURCES, "raw", "atus_microdata")
DERIVED = os.environ.get("ATUS_OUT") or os.path.join(SOURCES, "derived")
POOLED_YEARS = {"2023", "2024", "2025"}

GROUPS = {  # as in atus_help_weekday.py
    "help_other_households_a1": ("04", "1804"),
    "help_nonhh_children": ("0401", "0402", "0403"),
    "help_nonhh_adults": ("0404", "0405"),
    "volunteering_a1": ("15", "1003"),
}
DAY_TYPES = {
    "all": lambda d, h: True,
    "weekday_nonholiday": lambda d, h: 2 <= d <= 6 and not h,
}
AGE_GROUPS = (("15+", 15, 200), ("18-64", 18, 64), ("65+", 65, 200))
HTYPES = ("alone", "married_nokids", "married_kids", "cohab_kids", "single_parent", "adult_child", "multigen",
          "other_family", "roommates")

KIN = {"40", "51", "52", "53"}
NONKIN = {"54", "56", "57", "58"}
WORK = {"59", "60", "61", "62"}
INSIDE = {"18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30"}
NO_ANSWER = {"-1", "-2", "-3"}
EPISODE_GROUPS = {
    "help_all": ("04", "1804"),
    "help_nonhh_children": ("0401", "0402", "0403"),
    "help_nonhh_adults": ("0404", "0405"),
    "help_other": ("0499",),
    "travel_help": ("1804",),
}
WHO_CLASSES = ("kin", "nonkin", "both", "work", "nobody_outside", "not_asked")


def _rows(name):
    z = zipfile.ZipFile(os.path.join(RAW, name))
    inner = next(n for n in z.namelist() if n.endswith(".dat"))
    r = csv.reader(io.TextIOWrapper(z.open(inner), encoding="utf-8", newline=""))
    head = next(r)
    return {k: i for i, k in enumerate(head)}, r


def household_types():
    """TUCASEID -> htype, for 2023-2025 cases (the case id starts with the year)."""
    ix, r = _rows("atusrost-0325.zip")
    roster = collections.defaultdict(list)
    for row in r:
        case = row[ix["TUCASEID"]]
        if case[:4] in POOLED_YEARS:
            roster[case].append((row[ix["TERRP"]], int(row[ix["TEAGE"]])))
    out = {}
    for case, members in roster.items():
        rel = [(c, a) for c, a in members if c not in ("18", "19", "40")]  # 40: own child not in the household
        codes = {c for c, _ in rel}
        kid = any(c == "22" and a < 18 for c, a in rel)
        adult_kid = any(c == "22" and a >= 18 for c, a in rel)
        couple = codes & {"20", "21"}
        if not rel:
            t = "alone"
        elif codes & {"23", "24"}:
            t = "multigen"
        elif kid and "20" in codes:
            t = "married_kids"
        elif kid and "21" in codes:
            t = "cohab_kids"
        elif kid:
            t = "single_parent"
        elif adult_kid:
            t = "adult_child"
        elif couple:
            t = "married_nokids"
        elif codes & {"25", "26", "27"}:
            t = "other_family"
        else:
            t = "roommates"
        out[case] = t
    return out


class Acc:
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
        return dict(respondents=self.n, effective_n=round(neff), hours_per_person_day=mean / 60,
                    se_hours_per_person_day=math.sqrt(var / neff) / 60, share_doing_any=share,
                    se_share=math.sqrt(share * (1 - share) / neff), hours_per_doer=(self.m / self.d / 60) if self.d else 0.0)


def by_household(htype):
    ix, r = _rows("atussum-0325.zip")
    cols = {g: [i for k, i in ix.items() if k[0] == "t" and k[1:].isdigit() and any(k[1:].startswith(p) for p in pf)]
            for g, pf in GROUPS.items()}
    acc = collections.defaultdict(Acc)
    missing = 0
    for row in r:
        if row[ix["TUYEAR"]] not in POOLED_YEARS:
            continue
        case = row[ix["TUCASEID"]]
        t = htype.get(case)
        if t is None:
            missing += 1
            continue
        wt = float(row[ix["TUFNWGTP"]])
        day, hol, age = int(row[ix["TUDIARYDAY"]]), row[ix["TRHOLIDAY"]] == "1", int(row[ix["TEAGE"]])
        mins = {g: sum(float(row[i]) for i in cs) for g, cs in cols.items()}
        for dt, test in DAY_TYPES.items():
            if not test(day, hol):
                continue
            for ag, lo, hi in AGE_GROUPS:
                if lo <= age <= hi:
                    for g, m in mins.items():
                        acc[(g, dt, ag, t)].add(wt, m)
                        acc[(g, dt, ag, "all")].add(wt, m)
    if missing:
        print("warning: %d summary rows had no roster" % missing, file=sys.stderr)
    rows = []
    gorder, dorder = list(GROUPS), list(DAY_TYPES)
    aorder, torder = [a[0] for a in AGE_GROUPS], ["all"] + list(HTYPES)
    for key in sorted(acc, key=lambda k: (gorder.index(k[0]), dorder.index(k[1]), aorder.index(k[2]), torder.index(k[3]))):
        g, dt, ag, t = key
        rows.append(dict(group=g, day_type=dt, age=ag, household_type=t, **acc[key].stats()))
    return rows


def who_present():
    ix, r = _rows("atusresp-0325.zip")
    resp = {}
    for row in r:
        if row[ix["TUYEAR"]] in POOLED_YEARS:
            resp[row[ix["TUCASEID"]]] = (float(row[ix["TUFNWGTP"]]),)
    ix, r = _rows("atusact-0325.zip")
    episodes = {}
    for row in r:
        case = row[ix["TUCASEID"]]
        if case not in resp:
            continue
        code = row[ix["TRCODEP"]]
        gs = [g for g, pf in EPISODE_GROUPS.items() if any(code.startswith(p) for p in pf)]
        if gs:
            episodes[(case, row[ix["TUACTIVITY_N"]])] = (gs, float(row[ix["TUACTDUR24"]]))
    ix, r = _rows("atuswho-0325.zip")
    who = collections.defaultdict(set)
    for row in r:
        key = (row[ix["TUCASEID"]], row[ix["TUACTIVITY_N"]])
        if key in episodes:
            who[key].add(row[ix["TUWHO_CODE"]])
    other = collections.Counter()
    w = collections.defaultdict(lambda: collections.defaultdict(float))
    wn = collections.defaultdict(lambda: collections.defaultdict(float))
    n = collections.defaultdict(collections.Counter)
    for key, (gs, dur) in episodes.items():
        codes = who.get(key, set()) - NO_ANSWER
        other.update(codes - KIN - NONKIN - WORK - INSIDE)
        k, nk = bool(codes & KIN), bool(codes & NONKIN)
        if not codes:
            c = "not_asked"
        elif k and nk:
            c = "both"
        elif k:
            c = "kin"
        elif nk:
            c = "nonkin"
        elif codes & WORK:
            c = "work"
        else:
            c = "nobody_outside"
        wt = resp[key[0]][0]
        for g in gs:
            w[g][c] += wt * dur
            wn[g][c] += wt
            n[g][c] += 1
    if other:
        print("TUWHO_CODE values not in the lists (check the codebook): %s" % dict(other), file=sys.stderr)
    rows = []
    for g in EPISODE_GROUPS:
        tm, te = sum(w[g].values()), sum(wn[g].values())
        if not te:
            continue
        outside_m = w[g]["kin"] + w[g]["nonkin"] + w[g]["both"]
        for c in WHO_CLASSES:
            rows.append(dict(group=g, present=c, episodes=n[g][c], share_of_minutes=w[g][c] / tm,
                             share_of_episodes=wn[g][c] / te,
                             share_of_minutes_with_someone_outside=(w[g][c] / outside_m) if outside_m and c in ("kin", "nonkin", "both") else ""))
    return rows


def eldercare_relation():
    name = "atusrostec-2025.zip"
    if not os.path.exists(os.path.join(RAW, name)):
        return None
    ix, r = _rows(name)
    rel = next((k for k in ("TEELWHO", "TERRP_EC", "TUELREL") if k in ix), None)
    if rel is None:
        print("atusrostec: no relationship column found; columns are %s" % sorted(ix), file=sys.stderr)
        return None
    c = collections.Counter(row[ix[rel]] for row in r)
    tot = sum(c.values())
    return [dict(column=rel, code=k, recipients=v, share=v / tot) for k, v in sorted(c.items())]


def write(path, rows, fields, sample="2023-2025", weight="TUFNWGTP"):
    fmt = lambda v: ("%.4f" % v) if isinstance(v, float) else v
    with open(path, "w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(fields + ["sample", "weight"])
        for x in rows:
            out.writerow([fmt(x[k]) for k in fields] + [sample, weight])


def main():
    ht = household_types()
    print("household types (unweighted cases):", dict(collections.Counter(ht.values())))
    write(os.path.join(DERIVED, "atus_help_by_household.csv"), by_household(ht),
          ["group", "day_type", "age", "household_type", "respondents", "effective_n", "hours_per_person_day",
           "se_hours_per_person_day", "share_doing_any", "se_share", "hours_per_doer"])
    write(os.path.join(DERIVED, "atus_help_who.csv"), who_present(),
          ["group", "present", "episodes", "share_of_minutes", "share_of_episodes", "share_of_minutes_with_someone_outside"])
    ec = eldercare_relation()
    if ec:
        write(os.path.join(DERIVED, "atus_eldercare_relation.csv"), ec, ["column", "code", "recipients", "share"], "2025", "unweighted")
    print("wrote atus_help_by_household.csv, atus_help_who.csv" + (", atus_eldercare_relation.csv" if ec else ""))


if __name__ == "__main__":
    main()
