#!/usr/bin/env python3
"""Equity audit, step I2b: the disparity table (outcomes by race, by income, by race at similar incomes, by sex x household type, by district).

    python3 tools/equity_audit.py [RUN_ZIP ...] [--out DIR] [--root TREE]

--root reads data/runs/manifest.json and the zips from another tree (an earlier commit unpacked with git archive), for the
before-and-after comparison (tools/equity_compare.py). Group targets always come from this checkout.

With no arguments it reads every v2 day listed in data/runs/manifest.json from data/runs/v2/ and writes, to
evidence/equity-audit/ (outside sim/, so it does not touch the simulator or the published runs):

    disparity_baseline_day.csv   one row per group and cut, on the baseline day (2027-03-03)
    disparity_weighted_year.csv  the same cuts, averaged over the typed-day set with each day's weight (days in 2027 it stands for)
    group_target_gaps.csv        evidence/group_targets.csv beside the run's value for each (I2a)
    disparity_tables.md          the tables as read in reference/medianville-equity-audit.md

It only reads the zips. A household's race and sex are those of its head (persons.csv, relationship_to_head);
group quarters (dorms, nursing homes, jails) have no head and are reported on their own line, not in a race or sex cut.
A group under 200 households is marked small (decision E3); the cut for a group that small is shown, not hidden.

Rates are per household or per attempt, as named in each column. "Attempt" means one record in records.csv (the run's
unit of an errand, payment or visit); "failed" means the record's outcome is failed or abandoned. Since the
rebuild of December 28, 2026, race also shapes jobs, pay, owning a home, bank access and savings, by the gaps national
surveys find (reference/medianville-simulator-v3.md); before it, gaps came only from where each group lives and its income.
"""
import csv
import io
import json
import os
import statistics
import sys
import zipfile
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RUNS = os.path.join(ROOT, "data", "runs")
OUT = os.path.join(ROOT, "evidence", "equity-audit")
SMALL = 200
FAIL = {"failed", "abandoned"}

RACE_LABEL = {"white_non_hispanic": "White, non-Hispanic", "hispanic": "Hispanic", "black_non_hispanic": "Black, non-Hispanic",
              "asian_non_hispanic": "Asian, non-Hispanic", "multiracial_or_other": "Multiracial or other",
              "american_indian_alaska_native": "American Indian or Alaska Native"}
FIFTHS = ["1 lowest", "2", "3", "4", "5 highest"]
METRICS = [  # column, header, kind
    ("households", "Households", "n"),
    ("unbanked_pct", "Unbanked %", "pct"),
    ("alice_or_poverty_pct", "ALICE or poverty %", "pct"),
    ("owner_pct", "Own home %", "pct"),
    ("no400_pct", "Cannot cover $400 %", "pct"),
    ("median_income", "Median annual income $", "n"),
    ("any_failed_pct", "Households with a failed or abandoned record %", "pct"),
    ("attempts_per_hh", "Attempts per household", "x"),
    ("failed_per_attempt_pct", "Failed or abandoned per attempt %", "pct"),
    ("fees_per_hh", "Fees paid per household $", "x"),
    ("any_fee_pct", "Households that paid a fee %", "pct"),
    # Help between households (U6 onward; zero on days built before it). Given = records the household's members did for
    # another household; received = records whose beneficiary lives in the household. Completed records only.
    ("help_given_per_hh", "Help visits given per household", "x"),
    ("help_received_per_hh", "Help visits received per household", "x"),
    ("help_hours_received_per_hh", "Hours of help received per household", "x"),
    ("help_failed_pct", "Help attempts that fell through %", "pct"),
    ("volunteer_hh_pct", "Households with a member who volunteers %", "pct"),
    ("neighbor_helper_hh_pct", "Households with a member who helps neighbors %", "pct"),
]
HELP_JOBS = {"community.help_other_household", "community.neighbor_help", "community.volunteering",
             "care_and_household.caregiving_visit"}


def read_csv(z, base, name):
    with z.open("%s/%s" % (base, name)) as f:
        yield from csv.DictReader(io.TextIOWrapper(f, encoding="utf-8", newline=""))


def day_tables(path):
    """Per-household facts and record counts for one run zip."""
    z = zipfile.ZipFile(path)
    base = z.namelist()[0].split("/")[0]
    head = {}
    home = {}          # person -> household
    vol, nbr = set(), set()
    for p in read_csv(z, base, "persons.csv"):
        home[p["person_id"]] = p["household_id"]
        if p["relationship_to_head"] == "head":
            head[p["household_id"]] = p
        if p.get("volunteer_year") == "yes":
            vol.add(p["household_id"])
        if p.get("neighbor_helper_year") in ("yes", "frequent"):
            nbr.add(p["household_id"])
    hh = {}
    for r in read_csv(z, base, "households.csv"):
        h = head.get(r["household_id"])
        hh[r["household_id"]] = {
            "district": r["district"], "type": r["household_type"], "gq": r["household_type"].startswith("group_quarters"),
            "race": h["race_ethnicity"] if h else "", "sex": h["sex"] if h else "",
            "income": float(r["annual_income"] or 0), "banked": r["banked_status"], "alice": r["alice_status"],
            "tenure": r["housing_tenure"], "lang": r["primary_language"], "net": r["internet_at_home"], "att": 0, "fail": 0, "fees": 0.0, "fee_n": 0, "no400": False,
            "h_give": 0, "h_try": 0, "h_fail": 0, "h_get": 0, "h_min": 0.0,
            "vol": r["household_id"] in vol, "nbr": r["household_id"] in nbr}
    for r in read_csv(z, base, "household_ledger.csv"):
        if r["household_id"] in hh:
            hh[r["household_id"]]["no400"] = r["could_cover_400_emergency"].strip().lower() in ("0", "false", "no", "n", "")
    for r in read_csv(z, base, "records.csv"):
        h = hh.get(r["household_id"])
        if h is None:
            continue
        if r["job_category"] in HELP_JOBS:
            got = hh.get(home.get(r["beneficiary_person_id"], ""))
            if got is not h or r["job_category"] == "community.volunteering":
                h["h_try"] += 1
                if r["record_type"] == "failed_attempt":   # help that fell through (outcome rescheduled or failed)
                    h["h_fail"] += 1
                elif r["outcome"] == "completed":
                    h["h_give"] += 1
                    if got is not None and got is not h:
                        got["h_get"] += 1
                        got["h_min"] += float(r["time_minutes"] or 0)
        h["att"] += 1
        if r["outcome"] in FAIL:
            h["fail"] += 1
        fee = r["fee_amount"]
        if fee:
            v = float(fee)
            if v > 0:
                h["fees"] += v
                h["fee_n"] += 1
    return hh


def cuts(hh):
    """(cut, group) -> list of household dicts."""
    g = defaultdict(list)
    homes = sorted((k for k in hh if not hh[k]["gq"]), key=lambda k: (hh[k]["income"], k))
    for i, k in enumerate(homes):          # fifths of the city's households by income, so race can be read beside income and within it
        fifth = FIFTHS[5 * i // len(homes)]
        g[("income fifth", fifth)].append(hh[k])
        g[("income fifth x race (head)", "%s, %s" % (fifth, RACE_LABEL.get(hh[k]["race"], hh[k]["race"])))].append(hh[k])
    for h in hh.values():
        if h["gq"]:
            g[("group quarters", h["type"])].append(h)
            continue
        g[("race (head)", RACE_LABEL.get(h["race"], h["race"]))].append(h)
        g[("sex of head x household type", "%s, %s" % ("women" if h["sex"] == "F" else "men", h["type"]))].append(h)
        g[("district", h["district"])].append(h)
        g[("primary language", "English" if h["lang"] == "English" else "a language other than English")].append(h)
        g[("internet at home", h["net"])].append(h)
        g[("all households", "all")].append(h)
    return g


def measure(rows):
    n = len(rows)
    def pct(f):
        return 100.0 * sum(1 for h in rows if f(h)) / n
    att = sum(h["att"] for h in rows)
    return {
        "households": n,
        "unbanked_pct": pct(lambda h: h["banked"] == "unbanked"),
        "alice_or_poverty_pct": pct(lambda h: h["alice"] in ("alice", "poverty")),
        "owner_pct": pct(lambda h: h["tenure"].startswith("owner")),
        "no400_pct": pct(lambda h: h["no400"]),
        "median_income": statistics.median(h["income"] for h in rows),
        "any_failed_pct": pct(lambda h: h["fail"] > 0),
        "attempts_per_hh": att / n,
        "failed_per_attempt_pct": 100.0 * sum(h["fail"] for h in rows) / att if att else 0.0,
        "fees_per_hh": sum(h["fees"] for h in rows) / n,
        "any_fee_pct": pct(lambda h: h["fee_n"] > 0),
        "help_given_per_hh": sum(h["h_give"] for h in rows) / n,
        "help_received_per_hh": sum(h["h_get"] for h in rows) / n,
        "help_hours_received_per_hh": sum(h["h_min"] for h in rows) / 60.0 / n,
        "help_failed_pct": 100.0 * sum(h["h_fail"] for h in rows) / max(1, sum(h["h_try"] for h in rows)),
        "volunteer_hh_pct": pct(lambda h: h["vol"]),
        "neighbor_helper_hh_pct": pct(lambda h: h["nbr"]),
    }


def table(path):
    out = {}
    for key, rows in cuts(day_tables(path)).items():
        out[key] = measure(rows)
    return out


def weighted(days):
    """days: list of (weight, table). Rates are averaged with each day's weight; households and incomes do not vary by day."""
    tot = sum(w for w, _ in days)
    keys = set().union(*(t.keys() for _, t in days))
    res = {}
    for k in keys:
        m = {}
        for col, _, _ in METRICS:
            vals = [(w, t[k][col]) for w, t in days if k in t]
            m[col] = sum(w * v for w, v in vals) / sum(w for w, _ in vals)
        res[k] = m
    return res, tot


def write_csv(path, tab):
    with open(path, "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["cut", "group", "small_sample"] + [c for c, _, _ in METRICS])
        for (cut, grp), m in sorted(tab.items()):
            w.writerow([cut, grp, "small" if m["households"] < SMALL else ""] + [int(m[c]) if c == "households" else ("%.4f" % m[c]) if c.startswith("help_") and c.endswith("_hh") else ("%.2f" % m[c]) for c, _, _ in METRICS])


def fmt(v, kind):
    return "{:,.0f}".format(v) if kind == "n" else ("%.1f" % v)


def md_table(tab, cut, title, cols):
    rows = [(g, m) for (c, g), m in sorted(tab.items()) if c == cut]
    if not rows:
        return ""
    s = ["**%s**" % title, "", "| Group | " + " | ".join(h for _, h, _ in cols) + " |", "|---|" + "---|" * len(cols)]
    for g, m in rows:
        mark = " (small sample: under %d households)" % SMALL if m["households"] < SMALL else ""
        s.append("| %s%s | " % (g, mark) + " | ".join(fmt(m[c], k) for c, _, k in cols) + " |")
    return "\n".join(s) + "\n"


GROUP_TARGETS = os.path.join(ROOT, "evidence", "group_targets.csv")


def compare_targets(tab, path):
    """Write each group target next to the run's value (weighted year). Targets are marked `gap`: the run is expected to miss them
    until v3's mechanisms (decision E1), so this reports the gap and never fails."""
    rows = []
    with open(GROUP_TARGETS, newline="", encoding="utf-8") as f:
        for t in csv.DictReader(f):
            col, cut, grp = t["run_column"], t["run_cut"], t["run_group"]
            run = tab.get((cut, grp), {}).get(col) if col else None
            if run is not None and t["transform"] == "100_minus":
                run = 100.0 - run
            real = float(t["real_value"]) if t["real_value"] else None
            rows.append([t["target_id"], t["group"], t["metric"], t["real_value"], "%.1f" % run if run is not None else "", ("%.1f" % (run - real)) if (run is not None and real is not None) else "", t["status"], t["comparability"]])
    with open(path, "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["target_id", "group", "metric", "real_value", "run_value", "run_minus_real", "status", "comparability"])
        w.writerows(rows)


def main(argv):
    global ROOT, RUNS
    args = [a for a in argv if not a.startswith("--")]
    out = OUT
    if "--out" in argv:
        out = argv[argv.index("--out") + 1]
        args = [a for a in args if a != out]
    if "--root" in argv:   # read data/runs from another tree, such as an earlier commit unpacked with git archive
        ROOT = os.path.abspath(argv[argv.index("--root") + 1])
        RUNS = os.path.join(ROOT, "data", "runs")
        args = [a for a in args if os.path.abspath(a) != ROOT]
    os.makedirs(out, exist_ok=True)
    if args:
        days = [(1.0, table(a)) for a in args]
        base = days[0][1]
        write_csv(os.path.join(out, "disparity_custom.csv"), base)
        return
    man = json.load(open(os.path.join(RUNS, "manifest.json")))
    runs = [r for r in man["runs"] if r.get("version") == "v2"]
    day_rows = []
    for r in runs:
        p = os.path.join(ROOT, r["path"]) if "path" in r else os.path.join(RUNS, "v2", "medianville_%s.zip" % r["date"])
        if not os.path.exists(p):
            p = os.path.join(RUNS, "v2", "medianville_%s.zip" % r["date"])
        print("reading", p, file=sys.stderr)
        day_rows.append((r, table(p)))
    baseline = next(t for r, t in day_rows if r["date"] == "2027-03-03")
    write_csv(os.path.join(out, "disparity_baseline_day.csv"), baseline)
    wk = [(float(r["weight"]), t) for r, t in day_rows if r.get("weight")]   # the baseline day is not in the typed-day set
    year, tot = weighted(wk)
    write_csv(os.path.join(out, "disparity_weighted_year.csv"), year)
    compare_targets(year, os.path.join(out, "group_target_gaps.csv"))
    cols = [m for m in METRICS]
    with open(os.path.join(out, "disparity_tables.md"), "w") as f:
        f.write("Weighted year: %d simulated days, weights summing to %.0f days (the baseline day is read on its own).\n\n" % (len(wk), tot))
        for tab, label in ((year, "Weighted year"), (baseline, "Baseline day, 2027-03-03")):
            f.write("### %s\n\n" % label)
            f.write(md_table(tab, "all households", "All households", cols) + "\n")
            f.write(md_table(tab, "race (head)", "By race and ethnicity of the head", cols) + "\n")
            f.write(md_table(tab, "income fifth", "By fifth of household income", cols) + "\n")
            f.write(md_table(tab, "income fifth x race (head)", "By fifth of household income and race and ethnicity of the head", cols) + "\n")
            f.write(md_table(tab, "sex of head x household type", "By sex of the head and household type", cols) + "\n")
            f.write(md_table(tab, "district", "By district", cols) + "\n")
            f.write(md_table(tab, "primary language", "By primary language", cols) + "\n")
            f.write(md_table(tab, "internet at home", "By internet at home", cols) + "\n")
            f.write(md_table(tab, "group quarters", "Group quarters (no head)", cols) + "\n")


if __name__ == "__main__":
    main(sys.argv[1:])
