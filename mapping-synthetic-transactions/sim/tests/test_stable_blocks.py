"""Wave 2, step 3 (group A): stable block households, living on their blocks.

Each mapped block's households are pinned once, from the baseline day, in systems-lens/block-households.csv; the
Tagger takes that map and never re-selects. The address step houses them on their block. The 19 published v2 zips
are not rewritten (decision 5.5): the changed tags are small sidecars, data/runs/v2/tags-v2.1/<date>.csv, applied
where records are read (runs.js, real-day.js, explorer/index.html).
"""
import collections
import csv
import hashlib
import io
import json
import os
import re
import shutil
import subprocess
import zipfile

import pytest

from conftest import REPO_DIR, read_csv
from plan_common import (BASELINE, BLOCK_HOUSEHOLDS, PLAN_DIR, addresses, assignment, blocks_doc, buildings, by_id, poly_dist, pinned,
                         spec, universe, v2_zips, zip_csv, zip_member)

TAGS_DIR = os.path.join(REPO_DIR, "data", "runs", "v2", "tags-v2.1")
TAG_COLS = ["record_id", "block_id", "block_pattern", "context_ids"]


def date_of(p):
    return re.search(r"(\d{4}-\d{2}-\d{2})", p).group(1)


# ---------- the pinned map ----------
def test_pinned_map_is_the_baseline_day_s_selection():
    with open(BLOCK_HOUSEHOLDS, newline="", encoding="utf-8") as f:
        rows = list(csv.reader(f))
    assert rows[0] == ["household_id", "block_id"]
    want = sorted((r["household_id"], r["block_id"]) for r in zip_csv(BASELINE, "households.csv") if r["block_id"])
    assert [tuple(r) for r in rows[1:]] == want
    n = collections.Counter(b for _, b in want)
    assert n == {b["id"]: b["select"]["n"] for b in blocks_doc()["blocks"]}


def test_tagger_takes_the_pinned_map_and_never_reselects(run10):
    from medianville_sim import blocks, output
    sim, _ = run10
    doc = blocks_doc()
    by_d = collections.defaultdict(list)
    for H in sim.households:
        by_d[H.district].append(H.hid)
    want = {}
    for b in doc["blocks"]:
        for hid in sorted(by_d[b["district"]])[:7]:
            want[hid] = b["id"]
    want["H99999"] = "larkin"  # an id the day doesn't have joins no block
    t = blocks.Tagger(sim, doc, income_mix=output.income_mix, pinned=want)
    assert t.block_of == {k: v for k, v in want.items() if k != "H99999"}
    for row in sim.rows[:20000]:
        tag = t.tag(row)
        assert tag[0] == t.block_of.get(row[6], ""), row[0]


def test_tagger_refuses_a_map_for_another_city(run10):
    from medianville_sim import blocks, output
    sim, _ = run10
    hid = next(H.hid for H in sim.households if H.district == "D1")
    with pytest.raises(ValueError):
        blocks.Tagger(sim, blocks_doc(), income_mix=output.income_mix, pinned={hid: "larkin"})


# ---------- blocks.json gains coordinates, and nothing else changes ----------
def test_blocks_json_gains_plan_coordinates_only():
    doc = blocks_doc()
    areas = spec()["areas"]
    ids = {"pelham": "d1-pelham-block", "larkin": "d2-larkin-block", "foxhollow": "d3-fox-hollow-pod", "ashford": "d4-mill-street-block",
           "dunmore": "d5-main-street-block", "crossroads": "d6-crossroads-block"}
    for b in doc["blocks"]:
        p = b["plan"]
        assert p["plan_version"] == "plan-v3" and p["area"] == ids[b["id"]]
        assert len(p["centre"]) == 2 and p["extent"] and all(len(poly) >= 3 for poly in p["extent"])
        a = areas[ids[b["id"]]]
        if "polygon" in a:
            assert [list(map(float, q)) for q in a["polygon"]] == [list(map(float, q)) for q in p["extent"][0]], b["id"]
        else:
            cx, cz = a["centre"]
            assert all(abs(((x - cx) ** 2 + (z - cz) ** 2) ** 0.5 - a["radius"]) < 1 for x, z in p["extent"][0]), b["id"]
    dun = next(b for b in doc["blocks"] if b["id"] == "dunmore")
    assert len(dun["plan"]["extent"]) == 2, "Main Street around the square, and Prairie View"
    try:
        base = subprocess.run(["git", "merge-base", "HEAD", "origin/development"], cwd=REPO_DIR, capture_output=True, text=True, check=True).stdout.strip()
        old = subprocess.run(["git", "show", base + ":mapping-synthetic-transactions/systems-lens/blocks.json"], cwd=REPO_DIR,
                             capture_output=True, text=True, check=True).stdout
    except (subprocess.CalledProcessError, FileNotFoundError):
        pytest.skip("no development branch to compare with")
    stripped, before = json.loads(json.dumps(doc)), json.loads(old)
    # since wave 2 merged, the base already has the plan coordinates: compare everything else
    for d in (stripped, before):
        for b in d["blocks"]:
            b.pop("plan", None)
    # decision 3.30 removed the plasma center's "+" icon from the Pelham block (the center is in D2); nothing else in draw changed
    for b in before["blocks"]:
        for c in b["contexts"]:
            if c["id"] == "EC2" and b["id"] == "pelham":
                c["draw"]["1"] = [x for x in c["draw"]["1"] if not (x.get("t") == "icon" and x.get("text") == "+")]
    # decision 4.9 gave Larkin's H1 two display-only fields, its evidence ids and source note; its select rules, patterns and tags did not move
    # (stripped on both sides: once 4.9 merged, the base has them too)
    for d in (stripped, before):
        for b in d["blocks"]:
            if b["id"] == "larkin":
                for c in b["contexts"]:
                    if c["id"] == "H1":
                        c.pop("evidence_ids", None)
                        c.pop("source_note", None)
    # decision 4.10 (Dec 16) added what helped: a "side" on every circumstance, researched entries that helped on each block, and
    # the citywide list. Those are display-only; strip them and compare the rest
    for d in (stripped, before):
        d.pop("citywide", None)
        d["note"] = d["note"].split(" Each circumstance's 'side'")[0]
        for b in d["blocks"]:
            b["contexts"] = [c for c in b["contexts"] if not (c.get("side") == "helped" and "left" in c)]
            for c in b["contexts"]:
                c.pop("side", None)
    # decision 3.80 (Dec 24) added one circumstance to Larkin, "Weak odds of getting lost pay back" (P5). The rebuild (decision 5.19)
    # gave it a pattern, "Pay that comes up short" (R11), and let the savings circle pattern (R6) match the circle's records
    for d in (stripped, before):
        for b in d["blocks"]:
            if b["id"] == "larkin":
                b["contexts"] = [c for c in b["contexts"] if c["id"] != "P5"]
                b["patterns"] = [p for p in b["patterns"] if p["id"] != "R11"]
                for p in b["patterns"]:
                    if p["id"] == "R6":
                        p["match"] = []
    # decision 4.14 (Dec 26) added the 1965-90 suburbs: four circumstances across the inner suburbs, six across the outer ones
    SUBURBS = {"larkin": {f"DG{i}" for i in range(1, 5)}, "foxhollow": {f"DG{i}" for i in range(1, 7)}}
    for d in (stripped, before):
        for b in d["blocks"]:
            b["contexts"] = [c for c in b["contexts"] if c["id"] not in SUBURBS.get(b["id"], ())]
    # decision 4.16 (Dec 29) made the lens's words follow the city's records: some patterns' made-up examples took the city's
    # prices, and Crossroads' DW3 took its source's year. The tagger reads neither
    for d in (stripped, before):
        for b in d["blocks"]:
            for p in b["patterns"]:
                p.pop("example", None)
            for c in b["contexts"]:
                if (b["id"], c["id"]) == ("crossroads", "DW3"):
                    c.pop("year", None)
    # chapter one (decision 3.24) reworded some display text to agree with the run; ids, tags, numbers and structure must not move
    DISPLAY = {"title", "lines", "body", "summary", "plateSubs", "text", "t"}  # "t" is also a draw type, which is a small loss of strictness that the spelling sweep (3.27) accepted for one thread line
    def blank(o):
        if isinstance(o, dict):
            return {k: ("~" if k in DISPLAY else blank(v)) for k, v in o.items()}
        if isinstance(o, list):
            return [blank(v) for v in o]
        return o
    assert blank(stripped) == blank(before), "only display text may differ from the base; no id, tag or structure changed"


# ---------- pinned households live on (or nearest) their block ----------
def test_pinned_households_live_on_or_nearest_their_block():
    hh, _ = universe()
    B = by_id()
    P = pinned()
    ext = {b["id"]: b["plan"]["extent"] for b in blocks_doc()["blocks"]}
    dist_of = {b["id"]: b["district"] for b in blocks_doc()["blocks"]}
    A = {r["household_id"]: r for r in addresses()}
    held = {(r["building_id"], r["unit"]): r["household_id"] for r in addresses()}
    report = assignment()["blocks"]
    for blk in ext:
        mine = [i for i, b in P.items() if b == blk]
        gq = [i for i in mine if hh[i]["household_type"].startswith("group_quarters")]
        homes = [i for i in mine if i not in gq]
        inside = [i for i in homes if poly_dist((B[A[i]["building_id"]]["x"], B[A[i]["building_id"]]["z"]), ext[blk]) == 0]
        over = [i for i in homes if i not in set(inside)]
        assert all(A[i]["district"] == dist_of[blk] for i in mine), blk
        assert all(B[A[i]["building_id"]]["use"] == "gq" for i in gq), blk
        r = report[blk]
        assert (r["pinned"], r["in_group_quarters"], r["in_block"], r["overflow"]) == (len(mine), len(gq), len(inside), len(over)), (blk, r)
        # an overflowed household's class is full inside the block, and every closer unit of that class is a pinned household's
        if not over:
            continue
        cls_of = lambda i: B[A[i]["building_id"]]["tenure_class"]
        worst = collections.defaultdict(float)
        for i in over:
            c = cls_of(i)
            worst[c] = max(worst[c], poly_dist((B[A[i]["building_id"]]["x"], B[A[i]["building_id"]]["z"]), ext[blk]))
        for b in buildings():
            if b["use"] != "home" or b["district"] != dist_of[blk] or b["tenure_class"] not in worst:
                continue
            d_b = poly_dist((b["x"], b["z"]), ext[blk])
            if d_b < worst[b["tenure_class"]] - 1e-6:
                for u in b["units"]:
                    who = held.get((b["building_id"], u))
                    assert who is not None and P.get(who) == blk, (blk, b["building_id"], u, who)


# ---------- the sidecars ----------
def test_manifest_points_each_v2_day_at_its_sidecar():
    with open(os.path.join(REPO_DIR, "data", "runs", "manifest.json"), encoding="utf-8") as f:
        man = json.load(f)
    assert man["block_households"] == "systems-lens/block-households.csv"
    v2 = [r for r in man["runs"] if r["version"] == "v2"]
    assert len(v2) == 19
    for r in v2:
        assert r["tags"] == "data/runs/v2/tags-v2.1/%s.csv" % r["date"], r["id"]
        with open(os.path.join(REPO_DIR, r["tags"]), "rb") as f:
            data = f.read()
        assert hashlib.sha256(data).hexdigest() == r["tags_sha256"], r["id"]
        assert r["tags_for"] == r["sha256"], "a sidecar lays over the one zip it was made from: " + r["id"]
        assert data.split(b"\n", 1)[0].decode() == ",".join(TAG_COLS)
    for r in man["runs"]:
        if r["version"] != "v2":
            assert "tags" not in r
    with open(os.path.join(TAGS_DIR, "2027-03-03.csv"), encoding="utf-8") as f:
        assert f.read().strip() == ",".join(TAG_COLS), "the baseline day is where the map came from: nothing changes"


def retag(row, pats, pin):
    """The tags the pinned map gives one records.csv row (columns in the engine's order, as blocks.py reads them)."""
    from medianville_sim import blocks
    bid = pin.get(row[6], "") if row[6] else ""
    if not bid:
        return ["", "", ""]
    for pid, rules, ctx in pats[bid]:
        if blocks._hits(rules, row):
            return [bid, pid, ctx]
    return [bid, "", ""]


@pytest.mark.slow
def test_sidecars_list_exactly_the_rows_whose_tags_change_and_block_ids_hold_still():
    """This regenerates the tags with the same matcher tools/retag_blocks.py uses (blocks._rules/_hits on the CSV row), so it
    shows the sidecars are complete and minimal, not that the CSV matcher agrees with the simulator's. That proof is the
    baseline day's header-only sidecar: the pinned map is that day's own selection, so any disagreement would list rows."""
    from medianville_sim import blocks
    doc = blocks_doc()
    pats = {b["id"]: [(p["id"], blocks._rules(p), ";".join(p["links"])) for p in b["patterns"] if p.get("match")] for b in doc["blocks"]}
    pin = pinned()
    block_of_hh = collections.defaultdict(set)
    for p in v2_zips():
        side = {r["record_id"]: [r["block_id"], r["block_pattern"], r["context_ids"]] for r in read_csv(os.path.join(TAGS_DIR, date_of(p) + ".csv"))}
        changed = 0
        with zipfile.ZipFile(p) as z, z.open(zip_member(z, "records.csv")) as f:
            rd = csv.reader(io.TextIOWrapper(f, encoding="utf-8", newline=""))
            head = next(rd)
            assert head[31:] == ["block_id", "block_pattern", "context_ids", "worked_tags"]
            for row in rd:
                old, new = row[31:34], retag(row, pats, pin)
                if row[0] in side:
                    assert side[row[0]] == new and old != new, (p, row[0])
                    changed += 1
                else:
                    assert old == new, (p, row[0], old, new)
                if row[6]:
                    block_of_hh[row[6]].add(new[0])
        assert changed == len(side), p
    for hid, bs in block_of_hh.items():
        assert bs == {pin.get(hid, "")}, hid


def test_read_paths_load_the_sidecar_through_runs_js():
    with open(os.path.join(REPO_DIR, "runs.js"), encoding="utf-8") as f:
        runs = f.read()
    assert "loadTags" in runs and "parseTags" in runs and "tags_for" in runs
    with open(os.path.join(REPO_DIR, "real-day.js"), encoding="utf-8") as f:
        assert "loadTags" in f.read()
    with open(os.path.join(REPO_DIR, "explorer", "index.html"), encoding="utf-8") as f:
        assert "loadTags" in f.read()
    if not shutil.which("node"):
        pytest.skip("node is not installed")
    script = r"""
const vm = require('vm'), fs = require('fs');
const ctx = { window: {}, location: { search: '' }, URLSearchParams, URL, fetch: async () => ({ ok: false }) };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(process.argv[1], 'utf8'), ctx);
const M = ctx.window.MedianvilleRuns;
const t = M.parseTags('record_id,block_id,block_pattern,context_ids\nR0000002,larkin,R3,H1;P2\nR0000009,,,\n');
console.log(JSON.stringify([...t.entries()]));
"""
    out = subprocess.run(["node", "-e", script, os.path.join(REPO_DIR, "runs.js")], capture_output=True, text=True, check=True).stdout
    assert json.loads(out) == [["R0000002", ["larkin", "R3", "H1;P2"]], ["R0000009", ["", "", ""]]]
