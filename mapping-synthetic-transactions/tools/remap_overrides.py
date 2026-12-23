#!/usr/bin/env python3
"""Carry the hand-written text over to a run whose record ids moved.

    python3 tools/remap_overrides.py OLD_RUN NEW_RUN [--overrides sim/detailed_overrides.csv] [--out NEW_OVERRIDES.csv]

Record ids are given in time order when records.csv is written, so a simulator change that adds records (help between
households in U5, money from family after a shortfall) renumbers every record after them, and the hand-written text,
which is keyed by record id, no longer lands. This finds each hand-written record of OLD_RUN in NEW_RUN by every field
that is not text or an id (time, type, job, people, place, money, minutes, mode, outcome, tags) and writes the overrides
under the new ids. A record whose fields changed is reported and left out: its text was written for the old fields and
needs a person to read it again (decision 2.12).
"""
import argparse
import csv
import os
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = {"record_id", "job_statement", "narrative", "related_record_id", "block_id", "block_pattern", "context_ids"}


def key(r, cols):
    return tuple(r[c] for c in cols)


def remap(old_run, new_run, overrides):
    with open(overrides, newline="", encoding="utf-8") as f:
        ov = list(csv.DictReader(f))
    want = {r["record_id"] for r in ov}
    old = {}
    with open(os.path.join(old_run, "records.csv"), newline="", encoding="utf-8") as f:
        rd = csv.DictReader(f)
        cols = [c for c in rd.fieldnames if c not in SKIP]
        for r in rd:
            if r["record_id"] in want:
                old[r["record_id"]] = key(r, cols)
    targets = {}
    for rid, k in old.items():
        targets.setdefault(k, []).append(rid)
    found = {}
    with open(os.path.join(new_run, "records.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            lst = targets.get(key(r, cols))
            if lst:
                found[lst.pop(0)] = r["record_id"]
    out, lost = [], []
    for r in ov:
        if r["record_id"] in found:
            out.append(dict(r, record_id=found[r["record_id"]]))
        else:
            lost.append(r["record_id"])
    return out, lost, list(ov[0].keys()) if ov else []


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("old_run")
    ap.add_argument("new_run")
    ap.add_argument("--overrides", default=os.path.join(HERE, "sim", "detailed_overrides.csv"))
    ap.add_argument("--out")
    a = ap.parse_args(argv)
    out, lost, head = remap(a.old_run, a.new_run, a.overrides)
    print("%d of %d hand-written records found under new ids; %d changed and need a new reading" % (len(out), len(out) + len(lost), len(lost)))
    if lost:
        print("  changed: " + " ".join(lost[:40]) + (" ..." if len(lost) > 40 else ""))
    if a.out:
        with open(a.out, "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, head)
            w.writeheader()
            w.writerows(sorted(out, key=lambda r: r["record_id"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
