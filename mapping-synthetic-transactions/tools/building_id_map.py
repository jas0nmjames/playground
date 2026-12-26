#!/usr/bin/env python3
"""Map the buildings of an older plan to the plan the viewer reads, so an old #place= link still opens.

    python3 tools/building_id_map.py                 both maps of data/plan/v3, from plan-v1 and from plan-v2
    python3 tools/building_id_map.py --old DIR --new DIR --out FILE       one map

Writes building-id-map-v1.csv and building-id-map-v2.csv with the header old_building_id,building_id,why, one row per old building
that holds a household (addresses.csv), an organization (org_sites.csv) or a landmark (county.json landmarks[].building_ids), sorted
by natural building id. The plan-v2 map leaves out every building that keeps its id: from plan-v2 to plan-v3 an id never names two
buildings, so a link whose id isn't listed opens as it is. why is household, organization or landmark (a building that holds both a
household and an organization is "household"; any record beats a landmark).

Target of a household or organization building: the new building that holds the most of the old building's households and
organizations; ties go to the smaller new id by natural order. Target of a landmark-only building: the new building with the same
landmark_id nearest the old building's position (a landmark renamed since is looked up under its new id); a landmark with no new
building falls back to the nearest new building of the same district and use, and the fallback is printed. An organization outside
the county has no building and no row.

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


def write_map(old, new, out, changed_only):
    B1, B2 = load_buildings(old), load_buildings(new)
    with open(os.path.join(old, "county.json"), encoding="utf-8") as f:
        landmarks = json.load(f)["landmarks"]
    v1_hh, v1_org = read_csv(os.path.join(old, "addresses.csv")), read_csv(os.path.join(old, "org_sites.csv"))
    v2_hh = {r["household_id"]: r["building_id"] for r in read_csv(os.path.join(new, "addresses.csv"))}
    v2_org = {r["org_id"]: r["building_id"] for r in read_csv(os.path.join(new, "org_sites.csv"))}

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
                print("no new building for landmark %s: %s -> nearest %s building of %s" % (l["landmark_id"], b1, src["use"], src["district"]))
            best = min(cands, key=lambda b: (dist(src, b), natural(b["building_id"])))
            rows[b1] = (best["building_id"], "landmark")

    with open(out, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["old_building_id", "building_id", "why"])
        rows = {b1: r for b1, r in rows.items() if not changed_only or b1 not in B2}
        for b1 in sorted(rows, key=natural):
            w.writerow([b1, rows[b1][0], rows[b1][1]])
    print("%d rows -> %s" % (len(rows), out))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--old", help="an older plan's folder (a test aid; needs --new and --out)")
    ap.add_argument("--new", default=os.path.join(ROOT, "data", "plan", "v3"))
    ap.add_argument("--out", help="the file to write (with --old)")
    ap.add_argument("--changed-only", action="store_true", help="with --old: leave out the buildings that keep their ids")
    a = ap.parse_args()
    if a.old:
        return write_map(a.old, a.new, a.out, a.changed_only)
    for v, changed in (("v1", False), ("v2", True)):
        write_map(os.path.join(ROOT, "data", "plan", v), a.new, os.path.join(a.new, "building-id-map-%s.csv" % v), changed)


if __name__ == "__main__":
    main()
