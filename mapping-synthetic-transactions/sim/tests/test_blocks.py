"""The systems lens's mapped blocks: systems-lens/blocks.json, and the three columns the simulator tags from it."""
import json
import os
import re
import subprocess
import sys
import zipfile

import pytest

from conftest import BLOCKS, REPO_DIR, SIM_DIR, TEST_HOUSEHOLDS, read_csv

BLOCK_COLS = ["block_id", "block_pattern", "context_ids"]
# The published baseline day, which ships the blocks.json it was tagged with (the same file every published run used).
PUBLISHED = os.path.join(REPO_DIR, "data", "runs", "v2", "medianville_2027-03-03.zip")


def published_blocks(path):
    """The blocks.json inside a published run's zip, as bytes, or None."""
    with zipfile.ZipFile(path) as z:
        name = next((n for n in z.namelist() if n.endswith("/blocks.json") or n == "blocks.json"), None)
        return z.read(name) if name else None


def tagger_inputs(d):
    """What the tagger reads (sim/medianville_sim/blocks.py): each block's id, district, select and patterns. A pattern's
    `example` is text for the lens, which the tagger never reads, so it can be corrected without retagging (decision 4.16)."""
    return [{**{k: b.get(k) for k in ("id", "district", "select")},
             "patterns": [{k: v for k, v in p.items() if k != "example"} for p in b["patterns"]]} for b in d["blocks"]]


def doc():
    with open(BLOCKS, encoding="utf-8") as f:
        return json.load(f)


def test_blocks_file_is_consistent():
    d = doc()
    assert len({b["district"] for b in d["blocks"]}) == len(d["blocks"]), "one block per district"
    city = {c["id"] for c in d.get("citywide", [])}
    for b in d["blocks"]:
        ids = {c["id"] for c in b["contexts"]}
        pids = {p["id"] for p in b["patterns"]}
        assert len(ids) == len(b["contexts"]) and len(pids) == len(b["patterns"]), b["id"]
        for c in b["contexts"]:
            assert set(c["under"]) <= ids, (b["id"], c["id"])
            assert c["layer"] in ("hist", "pol", "econ", "env", "soc"), (b["id"], c["id"])
            assert len(c["rep"]) == 2, (b["id"], c["id"])  # where the lens anchors it on its layer
            # the district tier: circumstances true across the block's whole district
            if "scope" in c:
                assert c["scope"] == "district", (b["id"], c["id"])
            for e in c.get("evidence_ids", []):
                assert re.fullmatch(r"E\d{3}", e), (b["id"], c["id"], e)
        for p in b["patterns"]:
            assert set(p["links"]) <= ids | city, (b["id"], p["id"])  # a pattern may rest on what helped citywide
            assert p.get("side", "hurt") in ("hurt", "helped"), (b["id"], p["id"])
            for m in p["match"]:
                assert set(m) <= {"cat", "type", "fee", "outcome"}, (b["id"], p["id"])
                for v in m.values():
                    re.compile(v)
        for k, L in b["loops"].items():
            assert set(L["seen"]) <= pids, (b["id"], k)
            nodes = {n["k"] for n in L["nodes"]}
            assert all(a in nodes and z in nodes for a, z, *_ in L["links"]), (b["id"], k)
            assert all(dr["from"] in ids and dr["to"] in nodes for dr in L.get("drivers", [])), (b["id"], k)
            # the lens says a reinforcing loop has an even number of minus links and a balancing one an odd number
            minus = sum(1 for _, _, sign, *_ in L["links"] if sign in ("−", "-"))
            assert (minus % 2 == 0) == (L["kind"] == "R"), (b["id"], k, minus)
        assert b["start"]["pattern"] in pids and b["start"]["loop"] in b["loops"], b["id"]
        if "districtStart" in b:
            assert b["districtStart"]["loop"] in b["loops"], b["id"]


HELPED_FIELDS = ("title", "lines", "body", "left", "year", "evidence_ids", "beside")


def check_helped(c, where, ids):
    """A circumstance that helped says what it did, who it left out (always), and what it is set beside."""
    for k in HELPED_FIELDS:
        assert c.get(k), (where, c["id"], k)
    assert len(c["lines"]) == 2, (where, c["id"])
    assert set(c["beside"]) <= ids, (where, c["id"], c["beside"])
    assert not c["under"], (where, c["id"])  # set beside, never resting on: what helped isn't in a friction's chain


def test_what_helped():
    """Decision 4.10: every circumstance says which side it is on, every block has what helped of its own, and the citywide
    list (what helped, or did both, in every block) is set beside circumstances that exist."""
    d = doc()
    ids_of = {b["id"]: {c["id"] for c in b["contexts"]} for b in d["blocks"]}
    for b in d["blocks"]:
        for c in b["contexts"]:
            assert c["side"] in ("hurt", "helped", "mixed"), (b["id"], c["id"])
            if c["side"] == "helped" and "left" in c:
                check_helped(c, b["id"], ids_of[b["id"]])
        own = [c for c in b["contexts"] if c["side"] == "helped" and "left" in c]
        assert own, (b["id"], "no researched entry of its own")
    assert d["citywide"], "the citywide list is empty"
    seen = set()
    for c in d["citywide"]:
        assert c["side"] in ("helped", "mixed") and c["layer"] in ("hist", "pol", "econ", "env", "soc") and len(c["rep"]) == 2, c["id"]
        assert c["id"] not in seen and all(c["id"] not in ids for ids in ids_of.values()), c["id"]
        seen.add(c["id"])
        if c["side"] == "mixed":  # did both: "left" is the other side, and it isn't set beside anything
            assert c["left"] and len(c["lines"]) == 2 and c["evidence_ids"] and not c["under"], c["id"]
        beside = c["beside"]
        assert isinstance(beside, dict) and set(beside) <= set(ids_of), c["id"]
        for bid, xs in beside.items():
            check_helped(dict(c, beside=xs), bid, ids_of[bid])
        for e in c["evidence_ids"]:
            assert re.fullmatch(r"E\d{3}", e), (c["id"], e)


def test_help_between_households_is_a_helped_pattern_in_every_block():
    """U6: every block tags its households' community.* records (help to kin and neighbors, volunteering) with a helped
    pattern that rests on the citywide entry HC4, so the lens counts them and What helped keeps them lit."""
    import re as _re
    for b in doc()["blocks"]:
        hp = [p for p in b["patterns"] if p.get("side") == "helped"]
        assert len(hp) == 1, b["id"]
        p = hp[0]
        assert "HC4" in p["links"] and p["kind"] == "unpaid", b["id"]
        for cat in ("community.help_other_household", "community.neighbor_help", "community.volunteering"):
            assert any(all(_re.search(v, cat) for v in m.values()) for m in p["match"]), (b["id"], cat)
        # first match wins: no earlier pattern claims a community record
        for q in b["patterns"][:b["patterns"].index(p)]:
            for m in q["match"]:
                assert not ("cat" in m and _re.search(m["cat"], "community.neighbor_help")), (b["id"], q["id"])


def test_every_district_has_its_deeper_layers():
    """In district mode the lens shows a historical, political, economic and built circumstance for every district."""
    for b in doc()["blocks"]:
        layers = {c["layer"] for c in b["contexts"] if c.get("scope") == "district"}
        assert {"hist", "pol", "econ", "env"} <= layers, (b["id"], sorted(layers))
        assert "districtStart" in b, b["id"]


def test_published_runs_keep_their_tags():
    """Every published run shipped the blocks.json it was tagged with; what the tagger reads from it is unchanged."""
    with open(os.path.join(REPO_DIR, "data", "runs", "manifest.json"), encoding="utf-8") as f:
        runs = json.load(f)["runs"]
    now, checked = tagger_inputs(doc()), 0
    for r in runs:
        if r["version"] != "v2":
            continue  # v1 is never rebuilt; its zip keeps the blocks.json it was tagged with
        path = os.path.join(REPO_DIR, r["path"])
        if not os.path.exists(path):
            continue
        old = published_blocks(path)
        assert old is not None, r["id"]
        assert tagger_inputs(json.loads(old)) == now, r["id"]
        checked += 1
    assert checked, "no published run found"


def test_old_and_new_blocks_tag_the_same(run10, tmp_path):
    """Tagging the test city with the published blocks.json and with this one writes identical records.csv and
    households.csv: the lens's display content (contexts, loops, districtStart) never reaches the tags."""
    if not os.path.exists(PUBLISHED):
        pytest.skip("the published baseline run is not in this checkout")
    old = tmp_path / "blocks_published.json"
    old.write_bytes(published_blocks(PUBLISHED))
    if json.loads(old.read_bytes()) == doc():
        pytest.skip("the published baseline run already ships this blocks.json")
    out = tmp_path / "old"
    subprocess.run([sys.executable, os.path.join(SIM_DIR, "simulate.py"), "--households", str(TEST_HOUSEHOLDS), "--out", str(out),
                    "--overrides", "", "--blocks", str(old)], check=True, cwd=SIM_DIR, capture_output=True)
    for name in ("records.csv", "households.csv"):
        with open(os.path.join(run10[1], name), "rb") as a, open(os.path.join(out, name), "rb") as b:
            assert a.read() == b.read(), name


def test_records_carry_block_columns(run10, records):
    assert list(records[0].keys())[-4:] == BLOCK_COLS + ["worked_tags"]


def test_tags_agree_with_households_and_blocks(run10, records):
    d = doc()
    blocks = {b["id"]: b for b in d["blocks"]}
    hh = {h["household_id"]: h for h in read_csv(os.path.join(run10[1], "households.csv"))}
    tagged = 0
    for r in records:
        bid = r["block_id"]
        if not bid:
            assert not r["block_pattern"] and not r["context_ids"], r["record_id"]
            continue
        tagged += 1
        h = hh[r["household_id"]]
        assert h["block_id"] == bid and h["district"] == blocks[bid]["district"], r["record_id"]
        if r["block_pattern"]:
            p = next(p for p in blocks[bid]["patterns"] if p["id"] == r["block_pattern"])
            assert r["context_ids"] == ";".join(p["links"]), r["record_id"]
    assert tagged, "no records were tagged"


def test_tagging_leaves_the_day_unchanged(run10, tmp_path):
    """--no-blocks writes the same records, minus the three columns: tagging draws no random numbers."""
    _, out = run10
    subprocess.run([sys.executable, os.path.join(SIM_DIR, "simulate.py"), "--households", str(TEST_HOUSEHOLDS), "--out", str(tmp_path),
                    "--overrides", "", "--no-blocks"], check=True, cwd=SIM_DIR, capture_output=True)
    with_tags = read_csv(os.path.join(out, "records.csv"))
    without = read_csv(os.path.join(tmp_path, "records.csv"))
    assert len(with_tags) == len(without)
    for a, b in zip(with_tags, without):
        assert {k: v for k, v in a.items() if k not in BLOCK_COLS} == b
