#!/usr/bin/env python3
"""Evals, check 1: is each life in the city possible? Counts the impossible cases in the published days.

    python3 tools/life_check.py [RUN_ZIP_OR_FOLDER ...]

With no arguments it reads every v2 day in data/runs/v2/. It prints one line per day and changes nothing. The marks and
the results are in evidence/evals/README.md. A mark is met when the count is at or under it on that day.
"""
import csv
import glob
import io
import os
import re
import sys
import zipfile
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from datetime import datetime, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARKS = {"age spikes": 0, "no parent figure": 0, "blank place": 0, "below zero": 0, "car, home has none": 0,
         "bought while closed": 0, "two places at once": 160, "SSI over $60k": 70}
AGE_SPIKE = 1.5            # an age with more than this many times the average of its two neighbors
PARENT_GAP = 14            # years between a son or daughter and someone who could be their parent
OVERLAP = 600              # seconds two in-person records may overlap


def table(run, name):
    """The rows of one of a run's tables, from its zip or its unpacked folder."""
    if os.path.isdir(run):
        with open(os.path.join(run, name), encoding="utf-8", newline="") as f:
            yield from csv.DictReader(f)
        return
    with zipfile.ZipFile(run) as z:
        path = next(n for n in z.namelist() if n.endswith("/" + name))
        with z.open(path) as f:
            yield from csv.DictReader(io.TextIOWrapper(f, encoding="utf-8", newline=""))


def minutes(clock):
    h, m = clock.split(":")
    return int(h) * 60 + int(m)


def is_open(hours, minute):
    m = re.fullmatch(r"(\d\d:\d\d)-(\d\d:\d\d)", hours)
    if not m:
        return True
    a, b = map(minutes, m.groups())
    return a <= minute <= b if a < b else minute >= a or minute <= b


def people_checks(people, homes):
    n = Counter()
    ages = Counter(int(p["age"]) for p in people)
    n["age spikes"] = sum(ages[a] > AGE_SPIKE * (ages[a - 1] + ages[a + 1]) / 2 for a in range(1, 95))
    at_home = defaultdict(list)
    for p in people:
        at_home[p["household_id"]].append(p)
    for home, members in at_home.items():
        grown = [int(m["age"]) for m in members if m["relationship_to_head"] in ("head", "spouse", "unmarried_partner")]
        for m in members:
            role = m["relationship_to_head"]
            if role in ("child", "adult_child") and not any(g - int(m["age"]) >= PARENT_GAP for g in grown):
                n["no parent figure"] += 1
            if role in ("head", "spouse") and "ssi(" in m["benefits_received"] and float(homes[home]["annual_income"]) > 60000:
                n["SSI over $60k"] += 1
    return n


def overlaps(stays):
    """True when two of a person's in-person records, at different places and not linked, overlap by OVERLAP or more."""
    stays.sort(key=lambda s: s[0])
    for i, (_, end, r) in enumerate(stays):
        for start2, end2, q in stays[i + 1:]:
            if start2 >= end:
                break
            linked = r["related_record_id"] == q["record_id"] or q["related_record_id"] == r["record_id"]
            if r["to_party_id"] != q["to_party_id"] and not linked and (min(end, end2) - start2).total_seconds() >= OVERLAP:
                return True
    return False


def check(run):
    people = list(table(run, "persons.csv"))
    homes = {h["household_id"]: h for h in table(run, "households.csv")}
    orgs = {o["org_id"]: o for o in table(run, "organizations.csv")}
    person_home = {p["person_id"]: p["household_id"] for p in people}
    n = people_checks(people, homes)
    stays, longest = defaultdict(list), 0.0
    for r in table(run, "records.csv"):
        text, who = r["job_statement"] + " " + r["narrative"], r["actor_person_id"]
        start = datetime.fromisoformat(r["timestamp_local"])
        longest = max(longest, float(r["travel_miles"] or 0))
        n["blank place"] += bool(re.search(r" at \.", text))
        n["below zero"] += bool(re.search(r"\$-|-\$", text))
        if who in person_home:
            n["car, home has none"] += r["travel_mode"] == "car" and homes[person_home[who]]["vehicles"] == "0"
            # A power outage happens to a home; nobody has to stay in for it.
            if (r["channel"] == "in_person" and r["record_type"] != "b2b" and int(r["time_minutes"] or 0) >= OVERLAP // 60
                    and not r["job_category"].endswith(".power_outage")):
                stays[who].append((start, start + timedelta(minutes=int(r["time_minutes"])), r))
        org = orgs.get(r["to_party_id"])
        if org and r["channel"] == "in_person" and r["record_type"] == "purchase":
            n["bought while closed"] += not is_open(org["hours"], start.hour * 60 + start.minute)
    n["two places at once"] = sum(overlaps(s) for s in stays.values())
    return re.search(r"\d{4}-\d\d-\d\d", os.path.basename(os.path.normpath(run))).group(), n, longest


def main(runs):
    runs = runs or sorted(glob.glob(os.path.join(ROOT, "data", "runs", "v2", "medianville_*.zip")))
    print("| Day | " + " | ".join(MARKS) + " | longest round trip |\n|---|" + "---|" * (len(MARKS) + 1))
    print("| *Mark* | " + " | ".join(str(m) for m in MARKS.values()) + " | read the longest |")
    with ProcessPoolExecutor(min(4, os.cpu_count() or 1)) as pool:
        for day, n, longest in pool.map(check, runs):
            cells = ["%d%s" % (n[k], "" if n[k] <= m else " **miss**") for k, m in MARKS.items()]
            print("| %s | %s | %.1f mi |" % (day, " | ".join(cells), longest))


if __name__ == "__main__":
    main(sys.argv[1:])
