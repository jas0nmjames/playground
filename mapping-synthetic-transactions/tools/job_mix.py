#!/usr/bin/env python3
"""Compare a run's jobs with the country's (BLS OEWS, May 2025).

    python3 tools/job_mix.py RUN [RUN2 ...]      # run folders with persons.csv; prints Markdown

sources/derived/job_crosswalk.csv (and job_crosswalk_v3.csv, for simulator v3's titles) says which OEWS occupation each Medianville job counts as (one each, the closest). The
self-employed and farm workers are left out on both sides where OEWS leaves them out. "Expected" is the occupation's share
of US jobs times the run's workers.
"""
import collections
import csv
import os
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DERIVED = os.path.join(HERE, "sources", "derived")


def rows(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def compare(run):
    us = {r["occupation"]: int(r["employment"]) for r in rows(os.path.join(DERIVED, "oews_jobs_2025.csv"))}
    to = {r["job"]: r["oews_occupation"] for f in ("job_crosswalk.csv", "job_crosswalk_v3.csv") for r in rows(os.path.join(DERIVED, f))}
    people = [p for p in rows(os.path.join(run, "persons.csv")) if p["occupation"]]
    missing = sorted({p["occupation"] for p in people} - set(to) - {"active-duty service member", "solo practitioner"})
    if missing:
        sys.exit("not in job_crosswalk.csv: " + ", ".join(missing))
    paid = [p for p in people if p["employment_status"] != "self_employed" and not p["industry_sector"].startswith("Agriculture") and p["occupation"] in to]
    city = collections.Counter(to[p["occupation"]] for p in paid)
    total = sum(us.values())
    exp = {o: n / total * len(paid) for o, n in us.items()}
    return dict(titles=len({p["occupation"] for p in people}), workers=len(people), paid=len(paid), city=city, exp=exp,
                covered=sum(us[o] for o in us if city[o]) / total,
                apart=sum(abs(city[o] - e) for o, e in exp.items()) / 2 / len(paid))


def main(runs):
    R = [compare(r) for r in runs]
    head = "| | " + " | ".join(os.path.basename(os.path.normpath(r)) for r in runs) + " |\n|---|" + "---|" * len(runs)
    print(head)
    print("| Workers | " + " | ".join("{:,}".format(x["workers"]) for x in R) + " |")
    print("| Different job titles | " + " | ".join(str(x["titles"]) for x in R) + " |")
    print("| Share of US jobs whose occupation someone here has | " + " | ".join("%.0f%%" % (100 * x["covered"]) for x in R) + " |")
    print("| Workers who would have to change job to match the US mix | " + " | ".join("%.0f%%" % (100 * x["apart"]) for x in R) + " |")
    last = R[-1]
    for title, key in (("Common US jobs nobody here has", lambda o: -last["exp"][o] if not last["city"][o] else 0),
                       ("Jobs with the most people missing", lambda o: last["city"][o] - last["exp"][o]),
                       ("Jobs with the most people too many", lambda o: last["exp"][o] - last["city"][o])):
        print("\n**%s**\n\n| OEWS occupation | Expected | " % title + " | ".join(os.path.basename(os.path.normpath(r)) for r in runs) + " |\n|---|---|" + "---|" * len(runs))
        for o in sorted(last["exp"], key=key)[:20]:
            print("| %s | %.0f | " % (o, last["exp"][o]) + " | ".join(str(x["city"][o]) for x in R) + " |")


if __name__ == "__main__":
    main(sys.argv[1:])
