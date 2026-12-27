"""The disparity table in summary.md (equity audit step I2c; reference/medianville-equity-audit-and-data-gaps-plan.md, E5).

Every run reports its outcomes by race of the household's head, by sex of the head, by household type and by district,
per household and per attempt, so an average can't hide a group (decision E3: a group under 200 households is marked
as a small sample). It reads the tables the run has just written, the same way tools/equity_audit.py reads a published
zip, so the two agree. Race is drawn from each district's shares and never read again in v2 (decision E1): any gap by
race there comes from where each group lives and what it earns, not from a race term. Simulator v3 (V3_PEOPLE) models the mechanisms.
"""
import csv
import os
import statistics
from collections import defaultdict

SMALL = 200
FAIL = {"failed", "abandoned"}
RACE_LABEL = {"white_non_hispanic": "White, non-Hispanic", "hispanic": "Hispanic", "black_non_hispanic": "Black, non-Hispanic",
              "asian_non_hispanic": "Asian, non-Hispanic", "multiracial_or_other": "Multiracial or other",
              "american_indian_alaska_native": "American Indian or Alaska Native"}
COLS = [("households", "Households", "n"), ("unbanked", "Unbanked %", "pct"), ("alice", "ALICE or poverty %", "pct"),
        ("no400", "Cannot cover $400 %", "pct"), ("income", "Median income $", "n"), ("any_failed", "Any failed or abandoned record %", "pct"),
        ("fail_rate", "Failed or abandoned per attempt %", "pct"), ("fees", "Fees per household $", "x")]
CUTS = [("race", "By race and ethnicity of the head"), ("sex", "By sex of the head"), ("type", "By household type"), ("district", "By district")]


def _rows(out, name):
    with open(os.path.join(out, name), newline="", encoding="utf-8") as f:
        yield from csv.DictReader(f)


def households(out):
    head = {p["household_id"]: p for p in _rows(out, "persons.csv") if p["relationship_to_head"] == "head"}
    hh = {}
    for r in _rows(out, "households.csv"):
        if r["household_type"].startswith("group_quarters"):
            continue
        h = head.get(r["household_id"])
        hh[r["household_id"]] = dict(race=RACE_LABEL.get(h["race_ethnicity"], h["race_ethnicity"]) if h else "unknown",
                                     sex=("Women" if h["sex"] == "F" else "Men") if h else "unknown", type=r["household_type"], district=r["district"],
                                     income=float(r["annual_income"] or 0), unbanked=r["banked_status"] == "unbanked",
                                     alice=r["alice_status"] in ("alice", "poverty"), no400=False, att=0, fail=0, fees=0.0)
    for r in _rows(out, "household_ledger.csv"):
        if r["household_id"] in hh:
            hh[r["household_id"]]["no400"] = r["could_cover_400_emergency"].strip().lower() in ("0", "false", "no", "n", "")
    for r in _rows(out, "records.csv"):
        h = hh.get(r["household_id"])
        if h is None:
            continue
        h["att"] += 1
        h["fail"] += r["outcome"] in FAIL
        if r["fee_amount"]:
            h["fees"] += max(0.0, float(r["fee_amount"]))
    return hh


def measure(rows):
    n = len(rows)
    pct = lambda k: 100.0 * sum(1 for h in rows if h[k]) / n
    att = sum(h["att"] for h in rows)
    return dict(households=n, unbanked=pct("unbanked"), alice=pct("alice"), no400=pct("no400"), income=statistics.median(h["income"] for h in rows),
                any_failed=100.0 * sum(1 for h in rows if h["fail"]) / n, fail_rate=100.0 * sum(h["fail"] for h in rows) / att if att else 0.0,
                fees=sum(h["fees"] for h in rows) / n)


def section(out, v3=False):
    """Markdown lines for summary.md."""
    hh = households(out)
    if not hh:
        return []
    fmt = lambda v, k: "{:,.0f}".format(v) if k == "n" else "%.1f" % v if k == "pct" else "%.2f" % v
    L = ["## Outcomes by group (equity audit)", "",
         "Households outside group quarters. Race and sex are the head's. National gaps in jobs, pay, home ownership, banking and savings are modeled "
         "(reference/medianville-simulator-v3.md), so gaps here come from those as well as from district and income. "
         "A group under %d households is marked small. Real-world group figures to compare are in evidence/group_targets.csv." % SMALL if v3 else
         "Households outside group quarters. Race and sex are the head's. Race is drawn from each district's shares and has no effect of its own in v2, "
         "so gaps by race come from district and income (decision E1; mechanisms wait for v3). A group under %d households is marked small. "
         "Real-world group figures to compare are in evidence/group_targets.csv." % SMALL, ""]
    allm = measure(list(hh.values()))
    for key, title in CUTS:
        groups = defaultdict(list)
        for h in hh.values():
            groups[h[key]].append(h)
        L += ["**%s**" % title, "", "| Group | " + " | ".join(h for _, h, _ in COLS) + " |", "|---|" + "---|" * len(COLS)]
        for g in sorted(groups, key=lambda g: -len(groups[g])):
            m = measure(groups[g])
            mark = " (small)" if m["households"] < SMALL else ""
            L.append("| %s%s | " % (g, mark) + " | ".join(fmt(m[c], k) for c, _, k in COLS) + " |")
        L.append("| **all** | " + " | ".join(fmt(allm[c], k) for c, _, k in COLS) + " |")
        L.append("")
    return L


def append(out, v3=False):
    """Add the section to the run's summary.md."""
    L = section(out, v3)
    if L:
        with open(os.path.join(out, "summary.md"), "a", encoding="utf-8") as f:
            f.write("\n\n" + "\n".join(L) + "\n")
