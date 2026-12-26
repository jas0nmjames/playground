"""The map sheet's small built-in outline (city/mapsheet.js: BOUNDS, COUNTY_LINE_X, PARTS) is a copy of the plan's county box,
county line and district rings, rounded to the metre, so the Miniature's map button draws on a plain page load. It must not drift
from data/plan/v3/county.json (M8 track C: the sheet had plan-v1's rings and district name spots left in it)."""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = open(os.path.join(ROOT, "city", "mapsheet.js"), encoding="utf-8").read()
COUNTY = json.load(open(os.path.join(ROOT, "data", "plan", "v3", "county.json"), encoding="utf-8"))


def _parts():
    body = re.search(r"const PARTS = \{\n(.*?)\n  \};", SRC, re.S).group(1)
    out = {}
    for m in re.finditer(r"^\s*(D\d): (\[.*\]),$", body, re.M):
        out[m.group(1)] = json.loads(m.group(2))
    return out


def test_built_in_box_and_county_line_are_the_plans():
    b = re.search(r"const BOUNDS = \{ x0: (-?\d+), x1: (-?\d+), z0: (-?\d+), z1: (-?\d+) \}", SRC)
    got = dict(zip(("x0", "x1", "z0", "z1"), map(int, b.groups())))
    assert got == {k: COUNTY["bounds"][k] for k in got}
    cl = re.search(r"let COUNTY_LINE_X = (-?\d+);", SRC)
    assert int(cl.group(1)) == COUNTY["county_line"]["x"]


def test_built_in_district_rings_are_the_plans():
    parts = _parts()
    want = {d["id"]: d["outline"] for d in COUNTY["districts"] if not d.get("minus")}
    assert sorted(parts) == sorted(want)
    for did, rings in want.items():
        assert len(parts[did]) == len(rings), did
        for got_ring, ring in zip(parts[did], rings):
            assert len(got_ring) == len(ring)
            for (gx, gz), (x, z) in zip(got_ring, ring):
                assert abs(gx - x) <= 1 and abs(gz - z) <= 1, (did, gx, gz, x, z)


def test_the_sheet_has_no_plan_v1_literals_left():
    # plan-v1's district name spots and rings were literals in the sheet: DC is now computed from the rings
    assert not re.search(r"const DC = \{ D1:", SRC)
    assert "44000" not in SRC
