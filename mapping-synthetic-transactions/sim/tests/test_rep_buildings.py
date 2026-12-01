"""Wave 2, step 2: representative buildings for the Miniature (rep_buildings.csv) and the search index (search_index.json).

Spec section 7: one representative home per 150 households, each standing for neighbours; one building per
group-quarters facility; one representative place per 20 organizations; fixed tiles for landmarks with organizations.
"""
import collections
import json
import os
import re

import pytest

from plan_common import DISTRICTS, PLAN_DIR, addresses, by_id, natural, org_sites, orgs, rep_rows, spec, universe

pytestmark = pytest.mark.skipif(not os.path.exists(os.path.join(PLAN_DIR, "rep_buildings.csv")), reason="rep buildings not built")
GQ_BUILDINGS = {"D1": 3, "D2": 2, "D3": 1, "D4": 4, "D5": 1, "D6": 3}


def cells():
    out = collections.defaultdict(list)
    for c in spec()["miniature"]["cells"]:
        t = c["tiles"]
        out[c["district"]].append((t["x"], t["y"], t["w"], t["h"]))
    return out


def test_every_household_and_organization_maps_to_one_representative():
    hh, _ = universe()
    rows = rep_rows()
    ids = [r["party_id"] for r in rows]
    assert len(ids) == len(set(ids)) == len(hh) + len(orgs())
    assert set(ids) == set(hh) | set(orgs())
    assert ids == sorted(ids)
    for r in rows:
        assert r["party_kind"] == ("household" if r["party_id"].startswith("H") else "organization")


def test_counts_per_district_match_section_7():
    reps = spec()["miniature"]["representatives"]["by_district"]
    kinds = collections.defaultdict(lambda: collections.defaultdict(set))
    for r in rep_rows():
        kinds[r["district"]][r["rep_kind"]].add(r["rep_id"])
    for d in DISTRICTS:
        assert len(kinds[d]["home"]) == reps[d]["representative_homes"], d
        assert len(kinds[d]["place"]) == reps[d]["representative_places"], d
        assert len(kinds[d]["gq"]) == GQ_BUILDINGS[d], d
    assert kinds["outside"]["outside"] == {"M-OUT"}
    # landmark tiles: one for each landmark with organizations sited there
    sited = collections.defaultdict(set)
    site = {r["org_id"]: r for r in org_sites()}
    for r in rep_rows():
        if r["rep_kind"] == "landmark":
            b = by_id()[site[r["party_id"]]["building_id"]]
            assert r["rep_id"] == "M-L-" + b["landmark_id"], r["party_id"]
            sited[r["district"]].add(b["landmark_id"])
    for d in DISTRICTS:
        assert {i[4:] for i in kinds[d]["landmark"]} == sited[d], d


def test_group_sizes_are_even_within_a_district():
    n = collections.Counter(r["rep_id"] for r in rep_rows())
    by = collections.defaultdict(list)
    for r in rep_rows():
        if r["rep_kind"] in ("home", "place"):
            by[(r["district"], r["rep_kind"])].append(r["rep_id"])
    for (d, k), L in by.items():
        sizes = [n[i] for i in set(L)]
        assert max(sizes) - min(sizes) <= 1, (d, k, min(sizes), max(sizes))
    for r in rep_rows():
        assert int(r["stands_for"]) == n[r["rep_id"]], r["party_id"]


def test_representative_homes_stand_for_neighbours():
    """Each representative home's households are one unbroken run of the district in street order."""
    B = by_id()
    hh, _ = universe()
    A = {r["household_id"]: r for r in addresses()}
    rep = {r["party_id"]: r["rep_id"] for r in rep_rows() if r["rep_kind"] == "home"}
    for d in DISTRICTS:
        ids = [i for i, a in A.items() if a["district"] == d and not hh[i]["household_type"].startswith("group_quarters")]
        assert all(i in rep for i in ids), d
        ids.sort(key=lambda i: (A[i]["neighbourhood"], B[A[i]["building_id"]]["street"], B[A[i]["building_id"]]["number"], natural(A[i]["unit"]), i))
        seq = [rep[i] for i in ids]
        runs = [seq[0]] + [seq[k] for k in range(1, len(seq)) if seq[k] != seq[k - 1]]
        assert len(runs) == len(set(runs)), (d, "a representative home's households are split")


def test_group_quarters_residents_share_their_facility_s_building():
    hh, _ = universe()
    A = {r["household_id"]: r for r in addresses()}
    by_fac = collections.defaultdict(set)
    for r in rep_rows():
        if r["party_kind"] == "household" and hh[r["party_id"]]["household_type"].startswith("group_quarters"):
            assert r["rep_kind"] == "gq", r["party_id"]
            by_fac[by_id()[A[r["party_id"]]["building_id"]]["facility"]].add(r["rep_id"])
    assert all(len(v) == 1 for v in by_fac.values()) and len(by_fac) == sum(GQ_BUILDINGS.values())


def test_tiles_sit_in_their_district_s_cells():
    C = cells()
    for r in rep_rows():
        x, y = int(r["tile_x"]), int(r["tile_y"])
        assert 0 <= x < 24 and 0 <= y < 18
        if r["district"] == "outside":
            assert (x, y) == (0, 9)
            continue
        assert any(cx <= x < cx + w and cy <= y < cy + h for cx, cy, w, h in C[r["district"]]), (r["party_id"], r["district"], x, y)
        b = by_id()[r["model_building_id"]]
        assert b["district"] == r["district"], r["party_id"]


def test_search_index():
    with open(os.path.join(PLAN_DIR, "search_index.json"), encoding="utf-8") as f:
        S = json.load(f)
    assert S["fields"] == ["t", "name", "district", "x", "z", "tile_x", "tile_y", "ref"]
    kinds = collections.Counter(e[0] for e in S["entries"])
    assert set(kinds) == {"district", "neighbourhood", "street", "landmark", "place", "address"}
    assert kinds["district"] == 6
    assert kinds["place"] == 1741
    home_buildings = {r["building_id"] for r in addresses()}
    addr = [e for e in S["entries"] if e[0] == "address"]
    assert {e[7] for e in addr} == home_buildings and len(addr) == len(home_buildings)
    text = json.dumps(S)
    assert not re.search(r'"H\d{5}"', text) and not re.search(r'"R\d{7}"', text), "household and record ids live in the other files"
    for e in S["entries"]:
        assert 0 <= e[5] < 24 and 0 <= e[6] < 18
