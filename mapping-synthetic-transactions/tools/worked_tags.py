#!/usr/bin/env python3
"""Count what worked in a published day, by tag and by group, without changing the day.

    python3 tools/worked_tags.py [data/runs/v2/medianville_2027-03-03.zip] [--md OUT.md] [--examples N]
    python3 tools/worked_tags.py --zip OUT.zip      # a copy of the day with the column, to try the viewer on (never published)

Applies the simulator's own rules (sim/medianville_sim/worked.py) to the records in a run zip, so a published day can be
read before the rebuild adds the worked_tags column to it. Group tables give the share of households with at least one
record carrying each tag that day; the groups are the disparity table's (sim/medianville_sim/disparity.py), and a group
under 200 households is marked small.
"""
import argparse
import csv
import io
import os
import random
import sys
import tempfile
import zipfile
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "sim"))
from medianville_sim import disparity, worked  # noqa: E402
from medianville_sim.engine import COLS  # noqa: E402


def tagged(records):
    """[(row dict, tags)] for records.csv rows given as dicts."""
    rows = {r["record_id"]: [r[c] for c in COLS] for r in records}
    return [(r, worked.tag(rows[r["record_id"]], rows.get(r["related_record_id"]))) for r in records]


def report(folder):
    rows = tagged(list(disparity._rows(folder, "records.csv")))
    hh = disparity.households(folder)
    n, have, both = Counter(), defaultdict(set), 0
    for r, tags in rows:
        both += bool(tags and r["friction_tags"])
        for t in tags.split(";") if tags else ():
            n[t] += 1
            have[t].add(r["household_id"])
    any_worked, friction = sum(1 for _, t in rows if t), sum(1 for r, _ in rows if r["friction_tags"])
    L = ["%s of %s records carry a worked tag (%.1f%%); %s carry a friction tag; %s carry both." %
         ("{:,}".format(any_worked), "{:,}".format(len(rows)), 100 * any_worked / len(rows), "{:,}".format(friction), "{:,}".format(both)), "",
         "| Tag | Records |", "|---|--:|"] + ["| `%s` | %s |" % (t, "{:,}".format(n[t])) for t in worked.TAGS]
    for key, title in disparity.CUTS:
        groups = defaultdict(list)
        for hid, h in hh.items():
            groups[h[key]].append(hid)
        L += ["", "**%s**, %% of households with at least one" % title, "",
              "| Group | Households | " + " | ".join("`%s`" % t for t in worked.TAGS) + " |", "|---|--:|" + "--:|" * len(worked.TAGS)]
        for g, ids in sorted(groups.items(), key=lambda x: -len(x[1])):
            small = " (small)" if len(ids) < disparity.SMALL else ""
            L.append("| %s%s | %s | %s |" % (g, small, "{:,}".format(len(ids)), " | ".join("%.1f" % (100 * sum(i in have[t] for i in ids) / len(ids)) for t in worked.TAGS)))
    return "\n".join(L) + "\n", rows


def write_zip(src, out):
    """A copy of the run zip whose records.csv has worked_tags as its last column, as the simulator writes it with the switch on."""
    with zipfile.ZipFile(src) as z, zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=1) as w:
        for info in z.infolist():
            if info.is_dir():
                continue
            data = z.read(info)
            if os.path.basename(info.filename) == "records.csv":
                rows = tagged(list(csv.DictReader(io.StringIO(data.decode("utf-8"), newline=""))))
                buf = io.StringIO(newline="")
                c = csv.writer(buf)
                c.writerow(list(rows[0][0]) + [worked.COL])
                c.writerows(list(r.values()) + [tags] for r, tags in rows)
                data = buf.getvalue().encode("utf-8")
            w.writestr(info.filename, data)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("zip", nargs="?", default=os.path.join(HERE, "data", "runs", "v2", "medianville_2027-03-03.zip"))
    ap.add_argument("--md", help="also write the tables here")
    ap.add_argument("--examples", type=int, default=0, help="print this many records per tag, to read against the rules")
    ap.add_argument("--zip", dest="out_zip", help="write a copy of the day with the worked_tags column here, and stop")
    a = ap.parse_args()
    if a.out_zip:
        write_zip(a.zip, a.out_zip)
        return
    with tempfile.TemporaryDirectory() as d:
        with zipfile.ZipFile(a.zip) as z:
            for name in z.namelist():
                base = os.path.basename(name)
                if base in ("records.csv", "households.csv", "persons.csv", "household_ledger.csv"):
                    with open(os.path.join(d, base), "wb") as f:
                        f.write(z.read(name))
        text, rows = report(d)
    print(text)
    if a.md:
        with open(a.md, "w", encoding="utf-8") as f:
            f.write(text)
    rng = random.Random(1)
    for t in worked.TAGS if a.examples else ():
        hits = [r for r, tags in rows if t in tags.split(";")]
        for r in rng.sample(hits, min(a.examples, len(hits))):
            print(t, "|", r["record_id"], r["job_category"], "|", r["friction_tags"], "|", r["narrative"])


if __name__ == "__main__":
    main()
