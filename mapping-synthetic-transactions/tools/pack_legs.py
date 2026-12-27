#!/usr/bin/env python3
"""Write each published v2 day's walks (legs.csv.gz) from its zip and name them in data/runs/manifest.json.

    python3 tools/pack_legs.py [--out data/runs] [--runs RUNS_DIR]

Run it after tools/pack_runs.py. A repack drops a day's legs from the manifest when its zip has changed, and Full scale
then draws no parked cars and no walks to a door. The legs come from the zip's own tables (medianville_sim/trips.py), so
they always belong to the day they sit beside. Deterministic for a given zlib.

A day simulated with COMMUTE_LEGS has trips to work that cannot be rebuilt from its tables: give --runs, the folder
tools/pack_runs.py packed, and that day's legs.csv is packed as the simulator wrote it, after checking that its
records.csv is the one in the zip.
"""
import argparse
import gzip
import hashlib
import json
import os
import sys
import tempfile
import zipfile
from concurrent.futures import ProcessPoolExecutor

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "sim"))
from medianville_sim import trips  # noqa: E402

TABLES = ("records.csv", "households.csv", "organizations.csv")


def one(job):
    """(run id, bytes of the gzipped legs) for one packed day."""
    rid, path, run_dir = job
    with tempfile.TemporaryDirectory() as tmp:
        with zipfile.ZipFile(path) as z:
            for name in z.namelist():
                if os.path.basename(name) in TABLES:
                    with open(os.path.join(tmp, os.path.basename(name)), "wb") as f:
                        f.write(z.read(name))
                if os.path.basename(name) == "persons.csv":
                    with open(os.path.join(tmp, "persons.csv"), "wb") as f:
                        f.write(z.read(name))
        legs = os.path.join(run_dir, "legs.csv") if run_dir else ""
        if legs and trips.from_simulator(legs):
            with open(os.path.join(run_dir, "records.csv"), "rb") as a, open(os.path.join(tmp, "records.csv"), "rb") as b:
                if a.read() != b.read():
                    raise SystemExit("%s: %s is not the day in the zip" % (rid, run_dir))
        elif trips.had_commutes(tmp):
            raise SystemExit("%s has commutes, which only the simulator's legs.csv holds: give --runs RUNS_DIR" % rid)
        else:
            trips.write(tmp)
            legs = os.path.join(tmp, "legs.csv")
        with open(legs, "rb") as f:
            return rid, gzip.compress(f.read(), 9, mtime=0)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default=os.path.join(HERE, "data", "runs"))
    ap.add_argument("--runs", help="the run folders that were packed, for legs.csv written by the simulator")
    a = ap.parse_args()
    mp = os.path.join(a.out, "manifest.json")
    with open(mp, encoding="utf-8") as f:
        man = json.load(f)
    runs = {r["id"]: r for r in man["runs"] if r["version"] == "v2"}
    os.makedirs(os.path.join(a.out, "v2", "legs"), exist_ok=True)
    with ProcessPoolExecutor(max_workers=3) as pool:
        for rid, data in pool.map(one, [(k, os.path.join(HERE, r["path"]),
                                  os.path.join(a.runs, r["date"] + ("" if r["weather"] == "ordinary" else "_" + r["weather"])) if a.runs else "")
                                 for k, r in runs.items()]):
            r = runs[rid]
            with open(os.path.join(a.out, "v2", "legs", r["date"] + ".csv.gz"), "wb") as f:
                f.write(data)
            r["legs"] = "data/runs/v2/legs/%s.csv.gz" % r["date"]
            r["legs_sha256"], r["legs_for"] = hashlib.sha256(data).hexdigest(), r["sha256"]
    with open(mp, "w", encoding="utf-8") as f:
        json.dump(man, f, indent=1)
        f.write("\n")
    print("wrote %d days' legs and %s" % (len(runs), mp))


if __name__ == "__main__":
    main()
