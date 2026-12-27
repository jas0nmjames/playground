"""lens-places.json (tools/lens_places.py, decision 4.15): where the Systems lens's entries touch the city in Full scale."""
import json
import os
import subprocess
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
P = os.path.join(ROOT, "data", "plan", "v3", "lens-places.json")


def test_the_file_is_what_the_tool_writes():
    before = open(P, encoding="utf-8").read()
    subprocess.run([sys.executable, os.path.join(ROOT, "tools", "lens_places.py")], check=True, capture_output=True)
    after = open(P, encoding="utf-8").read()
    if after != before:
        open(P, "w", encoding="utf-8").write(before)
    assert after == before, "run python3 tools/lens_places.py"


def test_every_entry_exists_and_every_place_can_be_drawn():
    d = json.load(open(P, encoding="utf-8"))
    doc = json.load(open(os.path.join(ROOT, "systems-lens", "blocks.json"), encoding="utf-8"))
    known = {b["id"] + "/" + c["id"] for b in doc["blocks"] for c in b["contexts"]}
    assert set(d["entries"]) | set(d["told"]) <= known
    assert not set(d["entries"]) & set(d["told"])
    assert {k for v in d["entries"].values() for k in v} == set(d["places"])
    for k, p in d["places"].items():
        assert p["name"] and (p.get("b") or p.get("poly") or len(p.get("line", [])) > 1), k
    assert set(d["blocks"]) == {b["id"] for b in doc["blocks"]}
    assert all(b["outline"] for b in d["blocks"].values())


def test_the_1938_rating_and_the_lost_farms_are_never_drawn():
    d = json.load(open(P, encoding="utf-8"))
    assert {"larkin/H1", "larkin/DH1", "foxhollow/H1"} == set(d["told"])
    assert not {"d2-red-rated-blocks", "d3-kettle-yoder-dairies"} & set(d["places"])
