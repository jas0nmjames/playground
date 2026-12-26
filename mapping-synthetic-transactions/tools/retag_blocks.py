#!/usr/bin/env python3
"""Retag the published v2 days with the stable block households, without rewriting their zips.

    python3 tools/retag_blocks.py [--runs data/runs] [--blocks systems-lens/blocks.json] [--households systems-lens/block-households.csv]

The published zips were tagged when each day was simulated, with households picked from that day's records, so a
household could change blocks between days. systems-lens/block-households.csv fixes the households once (the baseline
day's selection). A zip is evidence of how its day was built and is never rewritten (decision 5.5), so for each
data/runs/v2/medianville_<date>.zip this streams records.csv, computes each row's tags with the fixed map, and writes
data/runs/v2/tags-v2.1/<date>.csv: header `record_id,block_id,block_pattern,context_ids` and only the rows whose three
values differ from the zip's own, in file order. Readers (runs.js loadTags) lay those over what the zip says.

The matcher is the simulator's (medianville_sim/blocks.py _rules/_hits) run on the CSV row: its first 31 columns are in
the engine's order, so blocks.FIELD indexes work on it. The baseline day was tagged by the same selection the map was
taken from, so its sidecar is header-only; that proves the CSV matcher agrees with the in-simulator one.

It also records the sidecars in data/runs/manifest.json: a top-level "block_households" and, on every v2 run, "tags" and
"tags_sha256" (tools/pack_runs.py keeps them when it regenerates the manifest).
"""
import argparse
import csv
import hashlib
import io
import json
import os
import re
import sys
import zipfile

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "sim"))
from medianville_sim import blocks, engine  # noqa: E402

COLS = ["record_id", "block_id", "block_pattern", "context_ids"]


def load_map(path):
    with open(path, newline="", encoding="utf-8") as f:
        return {r["household_id"]: r["block_id"] for r in csv.DictReader(f) if r["block_id"]}


def patterns(doc):
    return {b["id"]: [(p["id"], blocks._rules(p), ";".join(p["links"])) for p in b["patterns"] if p.get("match")] for b in doc["blocks"]}


def retag(row, pats, pin):
    bid = pin.get(row[6], "") if row[6] else ""
    if not bid:
        return ["", "", ""]
    for pid, rules, ctx in pats[bid]:
        if blocks._hits(rules, row):
            return [bid, pid, ctx]
    return [bid, "", ""]


def sidecar(zip_path, pats, pin):
    """The sidecar's bytes for one day, and the number of rows in it."""
    out = io.StringIO(newline="")
    w = csv.writer(out, lineterminator="\n")
    w.writerow(COLS)
    n = 0
    with zipfile.ZipFile(zip_path) as z:
        name = next(x for x in z.namelist() if x.endswith("/records.csv") or x == "records.csv")
        with z.open(name) as f:
            rd = csv.reader(io.TextIOWrapper(f, encoding="utf-8", newline=""))
            head = next(rd)
            # rows are read by position (household_id, and the match fields blocks.FIELD names), so the header must be the engine's
            k = len(engine.COLS)  # the three tag columns follow the engine's; worked_tags comes after them where a day has it
            assert head[:k + 3] == engine.COLS + ["block_id", "block_pattern", "context_ids"] and head[k + 3:] in ([], ["worked_tags"]), head
            for row in rd:
                new = retag(row, pats, pin)
                if row[k:k + 3] != new:
                    w.writerow([row[0]] + new)
                    n += 1
    return out.getvalue().encode("utf-8"), n


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--runs", default=os.path.join(HERE, "data", "runs"))
    ap.add_argument("--blocks", default=os.path.join(HERE, "systems-lens", "blocks.json"))
    ap.add_argument("--households", default=os.path.join(HERE, "systems-lens", "block-households.csv"))
    a = ap.parse_args()
    pats = patterns(blocks.load(a.blocks))
    pin = load_map(a.households)
    man_path = os.path.join(a.runs, "manifest.json")
    with open(man_path, encoding="utf-8") as f:
        man = json.load(f)
    tags_dir = os.path.join(a.runs, "v2", "tags-v2.1")
    os.makedirs(tags_dir, exist_ok=True)
    for r in man["runs"]:
        if r["version"] != "v2":
            continue
        data, n = sidecar(os.path.join(HERE, r["path"]), pats, pin)
        with open(os.path.join(tags_dir, r["date"] + ".csv"), "wb") as f:
            f.write(data)
        r["tags"] = "data/runs/v2/tags-v2.1/%s.csv" % r["date"]
        r["tags_sha256"] = hashlib.sha256(data).hexdigest()
        r["tags_for"] = r["sha256"]  # the zip this sidecar lays over; readers and pack_runs.py ignore it for any other zip
        print("%s  %6d rows  %8d bytes" % (r["date"], n, len(data)))
    runs = man.pop("runs")
    man["block_households"] = "systems-lens/block-households.csv"
    man["runs"] = runs
    with open(man_path, "w", encoding="utf-8") as f:
        json.dump(man, f, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
