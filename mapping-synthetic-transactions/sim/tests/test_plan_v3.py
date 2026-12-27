"""Plan-v3, the 1965-90 growth era (spec-v3's growth_era; decision 3.88): what it adds, and what it promises to leave alone.

The suites for the valley city (test_plan_v2) and for any plan (test_city_plan, test_addresses, test_rep_buildings, test_stable_blocks)
run against plan-v3 as well.
"""
import collections
import glob
import json
import os
import subprocess
import sys

import pytest

from plan_common import DISTRICTS, PLAN, PLAN_DIR, PLAN_V2_DIR, addresses, assignment, buildings, by_id, in_poly, org_sites, read_csv, spec

pytestmark = pytest.mark.skipif(PLAN != "v3", reason="plan-v3 only")
PLACE = ("x", "z", "ry", "w", "d", "h", "kind", "model", "recipe", "era_kit", "use")


@pytest.fixture(scope="module")
def old():
    out = {}
    for p in glob.glob(os.path.join(PLAN_V2_DIR, "chunks", "*.json")):
        with open(p, encoding="utf-8") as f:
            out.update((b["building_id"], b) for b in json.load(f)["buildings"])
    return out


def test_an_id_never_names_two_buildings(old):
    for i, b in by_id().items():
        if i in old:
            assert all(b[k] == old[i][k] for k in PLACE), i


def test_every_district_keeps_its_number_of_homes(old):
    def homes(bs):
        c = collections.Counter()
        for b in bs:
            if b["use"] == "home" and b["tenure_class"] in ("house", "pad"):
                c[b["district"], b["tenure_class"]] += 1
        return c
    assert homes(buildings()) == homes(old.values())


def test_only_the_suburbs_change(old):
    new = by_id()
    for d in set(DISTRICTS) - {"D2", "D3"}:
        assert {i for i, b in new.items() if b["district"] == d} == {i for i, b in old.items() if b["district"] == d}, d


def test_addresses_move_once_and_only_where_the_building_went(old):
    new = by_id()
    before = {r["household_id"]: r for r in read_csv(os.path.join(PLAN_V2_DIR, "addresses.csv"))}
    moved = 0
    for r in addresses():
        o = before[r["household_id"]]
        assert r["district"] == o["district"], r
        if o["building_id"] in new:
            assert (r["building_id"], r["unit"]) == (o["building_id"], o["unit"]), r
        else:
            moved += 1
    kept = assignment()["kept_from"]
    assert moved == kept["households_moved"] and len(before) == moved + kept["households_kept"]
    sites = {r["org_id"]: r for r in read_csv(os.path.join(PLAN_V2_DIR, "org_sites.csv"))}
    for r in org_sites():
        if sites[r["org_id"]]["building_id"] in new:
            assert r["building_id"] == sites[r["org_id"]]["building_id"], r


def test_the_growth_era_stands_where_the_spec_puts_it():
    ge = spec()["growth_era"]
    B = [b for b in buildings() if b["era_kit"] == "growth"]
    homes = [b for b in B if b["use"] == "home"]
    houses = [b for b in homes if b["district"] == "D3"]
    assert 1900 <= len(houses) <= 2100
    for t in ge["tracts"]:
        mine = [b for b in houses if b["neighbourhood"] == t["neighbourhood"]]
        assert mine and all(in_poly((b["x"], b["z"]), t["outline"]) for b in mine), t["id"]
        shops = [b for b in B if b["kind"] == "strip_bay" and b["neighbourhood"] == t["neighbourhood"]]
        assert len(shops) == (t["strip"]["bays"] if t["strip"] else 0), t["id"]
    for a in ge["apartment_sites"]:
        assert sum(len(b["units"]) for b in homes if in_poly((b["x"], b["z"]), a["outline"])) >= a["units"], a["id"]
    for v in ge["vacated_phases"]:
        assert not any((b.get("street_id") or "").startswith(v + "-") for b in buildings()), v


def test_a_plan_v2_link_finds_every_building_that_is_gone(old):
    m = {r["old_building_id"]: r["building_id"] for r in read_csv(os.path.join(PLAN_DIR, "building-id-map-v2.csv"))}
    new = by_id()
    assert not set(m) & set(new) and set(m.values()) <= set(new)
    held = {r["building_id"] for f in ("addresses.csv", "org_sites.csv") for r in read_csv(os.path.join(PLAN_V2_DIR, f)) if r["building_id"]}
    assert held <= set(m) | set(new)


def test_new_people_get_new_homes_and_the_places_stay_put(tmp_path):
    """--fresh-households, for a run whose people are new (simulator v3)."""
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(PLAN_DIR))))
    a_day = sorted(glob.glob(os.path.join(root, "data", "runs", "v2", "medianville_*.zip")))[0]
    subprocess.run([sys.executable, os.path.join(root, "tools", "assign_addresses.py"), "--fresh-households", "--zip", a_day, "--out", str(tmp_path)],
                   check=True, capture_output=True)
    with open(tmp_path / "assignment.json", encoding="utf-8") as f:
        assert json.load(f)["kept_from"]["households_kept"] == 0
    now = {o["org_id"]: o["building_id"] for o in org_sites()}
    new = {o["org_id"]: o["building_id"] for o in read_csv(str(tmp_path / "org_sites.csv"))}
    assert new and all(now[o] == b for o, b in new.items())
