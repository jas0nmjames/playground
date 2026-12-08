#!/usr/bin/env python3
"""Map every plan-v1 building that holds a record to a plan-v2 building (wave 3v).

    python3 tools/building_id_map.py [--v1 data/plan/v1] [--v2 data/plan/v2] [--out FILE]

Writes <v2>/building-id-map-v1.csv (or --out, a test aid) with the header v1_building_id,v2_building_id,why, one row per plan-v1
building that holds a household (v1 addresses.csv), an organization (v1 org_sites.csv) or a landmark (v1 county.json
landmarks[].building_ids), sorted by natural building id. why is household, organization or landmark (a building that holds both
a household and an organization is "household"; any record beats a landmark).

Target of a household or organization building: the v2 building that holds the most of that v1 building's households and
organizations (v2 addresses.csv and org_sites.csv); ties go to the smaller v2 id by natural order. Target of a landmark-only
building: the v2 building with the same landmark_id nearest the v1 building's position (a landmark renamed in spec-v2 is looked up
under its new id); a landmark with no v2 building falls back to the nearest v2 building of the same district and use, and the
fallback is printed. An organization outside the county has no building and no row.

Standard library only, deterministic.
"""
import argparse
import collections
import csv
import glob
import json
import math
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RENAMED = {"d2-cutler-run-floodplain": "d2-brannock-run-floodplain"}


def natural(s):
    return [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", s or "")]


def read_csv(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def load_buildings(plan):
    out = {}
    for p in sorted(glob.glob(os.path.join(plan, "chunks", "*.json"))):
        with open(p, encoding="utf-8") as f:
            for b in json.load(f)["buildings"]:
                out[b["building_id"]] = b
    return out


def dist(a, b):
    return math.sqrt((a["x"] - b["x"]) ** 2 + (a["z"] - b["z"]) ** 2)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--v1", default=os.path.join(ROOT, "data", "plan", "v1"))
    ap.add_argument("--v2", default=os.path.join(ROOT, "data", "plan", "v2"))
    ap.add_argument("--out", help="the file to write (default <v2>/building-id-map-v1.csv; a test aid)")
    a = ap.parse_args()
    B1, B2 = load_buildings(a.v1), load_buildings(a.v2)
    with open(os.path.join(a.v1, "county.json"), encoding="utf-8") as f:
        landmarks = json.load(f)["landmarks"]
    v1_hh, v1_org = read_csv(os.path.join(a.v1, "addresses.csv")), read_csv(os.path.join(a.v1, "org_sites.csv"))
    v2_hh = {r["household_id"]: r["building_id"] for r in read_csv(os.path.join(a.v2, "addresses.csv"))}
    v2_org = {r["org_id"]: r["building_id"] for r in read_csv(os.path.join(a.v2, "org_sites.csv"))}

    held = collections.defaultdict(collections.Counter)     # v1 building -> v2 building -> records held
    why = {}
    for r in v1_hh:
        held[r["building_id"]][v2_hh[r["household_id"]]] += 1
        why[r["building_id"]] = "household"
    for r in v1_org:
        if not r["building_id"]:
            continue
        held[r["building_id"]][v2_org[r["org_id"]]] += 1
        why.setdefault(r["building_id"], "organization")
    rows = {}
    for b1, c in held.items():
        rows[b1] = (min(c, key=lambda b2: (-c[b2], natural(b2))), why[b1])

    by_landmark = collections.defaultdict(list)
    for b in B2.values():
        if b.get("landmark_id"):
            by_landmark[b["landmark_id"]].append(b)
    for l in landmarks:
        for b1 in l["building_ids"]:
            if b1 in rows:
                continue
            src = B1[b1]
            cands = by_landmark.get(RENAMED.get(l["landmark_id"], l["landmark_id"]))
            if not cands:
                cands = [b for b in B2.values() if b["district"] == src["district"] and b["use"] == src["use"]]
                print("no v2 building for landmark %s: %s -> nearest %s building of %s" % (l["landmark_id"], b1, src["use"], src["district"]))
            best = min(cands, key=lambda b: (dist(src, b), natural(b["building_id"])))
            rows[b1] = (best["building_id"], "landmark")

    out = a.out or os.path.join(a.v2, "building-id-map-v1.csv")
    with open(out, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["v1_building_id", "v2_building_id", "why"])
        for b1 in sorted(rows, key=natural):
            w.writerow([b1, rows[b1][0], rows[b1][1]])
    print("%d rows -> %s" % (len(rows), out))


if __name__ == "__main__":
    main()
