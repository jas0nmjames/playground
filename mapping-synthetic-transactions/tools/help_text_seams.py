#!/usr/bin/env python3
"""Count the help records' generated-text seams in one run (the table in the v2 run record's "U7 fresh review").

    python3 tools/help_text_seams.py RUN_DIR [--json OUT]

Reads records.csv and persons.csv; the hand-written records ("[detailed]") are left out. Each seam is a narrative that says something the record's own fields rule out:
a pronoun "them" for one named relative, a ride on a walk, a school pickup at noon, and so on. The counts are the
scorecard for the simulator's help text; a fixed simulator should bring every row to 0.
"""
import argparse
import csv
import json
import os
import re
import sys

HELP = ("community.help_other_household", "community.neighbor_help", "community.volunteering", "care_and_household.caregiving_visit")
DRIVE_WORDS = re.compile(r"\b(a ride|drove|Drove|driving)\b")
NAMED_REL = re.compile(r"\bmy (mother|father|daughter|son|sister|brother|grandmother|grandfather|granddaughter|grandson|niece|nephew|aunt|uncle) \(\d+\)")
SCHOOL = re.compile(r"from school|after school|a school pickup|School pickup")
SCHOOL_KID = re.compile(r"school|homework|practice")


def minute(ts):
    hh, mm = ts[11:13], ts[14:16]
    return int(hh) * 60 + int(mm)


def count(run):
    persons = {}
    with open(os.path.join(run, "persons.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            persons[r["person_id"]] = r
    seams = {k: 0 for k in ("them_for_one_named_relative", "ride_on_a_walk", "school_pickup_outside_2_to_630pm", "school_for_child_under_5",
                            "neighbor_over_5_miles", "practice_before_230pm", "evening_before_4pm", "ride_by_transit", "drove_over_on_a_ride",
                            "ride_given_with_vision_disability", "no_bus_took_a_ride_on_a_bike", "ride_on_a_record_with_no_trip")}
    n_help = 0
    by_job = {}
    with open(os.path.join(run, "records.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            narr = r["narrative"]
            mode = r["travel_mode"]
            if narr.startswith("[detailed]"):        # hand-written text (sim/detailed_overrides.csv) is checked by its own readers
                continue
            if "No bus goes there, so it took a ride" in narr and mode == "bike":
                seams["no_bus_took_a_ride_on_a_bike"] += 1
            if r["job_category"] == "care_and_household.caregiving_at_home" and "a ride" in narr:
                seams["ride_on_a_record_with_no_trip"] += 1
            if r["job_category"] not in HELP or r["record_type"] != "non_monetary_job" or r["outcome"] != "completed":
                continue
            n_help += 1
            by_job[r["job_category"]] = by_job.get(r["job_category"], 0) + 1
            t = minute(r["timestamp_local"])
            ben = persons.get(r["beneficiary_person_id"], {})
            actor = persons.get(r["actor_person_id"], {})
            age = int(ben["age"]) if ben.get("age") else None
            if NAMED_REL.search(narr) and re.search(r"\b(them|their)\b", narr):
                seams["them_for_one_named_relative"] += 1
            drive = bool(DRIVE_WORDS.search(narr))
            if drive and mode == "walk":
                seams["ride_on_a_walk"] += 1
            if drive and mode == "transit":
                seams["ride_by_transit"] += 1
            if "Drove over" in narr and mode == "ride_from_family_or_friend":
                seams["drove_over_on_a_ride"] += 1
            if drive and mode != "ride_from_family_or_friend" and "ride home" not in narr and actor.get("disability") == "vision":
                seams["ride_given_with_vision_disability"] += 1
            if SCHOOL.search(narr) and not (14 * 60 <= t <= 18 * 60 + 30):
                seams["school_pickup_outside_2_to_630pm"] += 1
            if SCHOOL_KID.search(narr) and age is not None and age < 5:
                seams["school_for_child_under_5"] += 1
            if r["job_category"] == "community.neighbor_help" and "neighbor" in narr and float(r["travel_miles"] or 0) > 5:
                seams["neighbor_over_5_miles"] += 1
            if "practice" in narr and t < 14 * 60 + 30:
                seams["practice_before_230pm"] += 1
            if "for the evening" in narr and t < 16 * 60:
                seams["evening_before_4pm"] += 1
    return {"help_records_completed": n_help, "by_job": by_job, "seams": seams}


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("run")
    ap.add_argument("--json")
    a = ap.parse_args(argv)
    out = count(a.run)
    for k, v in out["seams"].items():
        print("%-36s %6d" % (k, v))
    print("help records (completed): %d" % out["help_records_completed"])
    if a.json:
        with open(a.json, "w") as f:
            json.dump(out, f, indent=1, sort_keys=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
