"""Wave 2, step 1: the city plan as data (tools/city_plan.mjs -> data/plan/v3/; an older plan with MEDIANVILLE_PLAN=v1 or v2).

Format: reference/medianville-city-plan-data.md. Rules: reference/medianville-city-plan-spec.md (spec-v3; an older plan has its own frozen spec).
"""
import collections
import glob
import hashlib
import json
import math
import os
import re
import shutil
import subprocess

import pytest

from conftest import REPO_DIR
from plan_common import (BUILDING_KEYS, DISTRICTS, ERA_KIT, FAMILIES, PLAN, PLAN_DIR, RECORD_USES, SegIndex, buildings, by_id, corners,
                         county, in_any, in_poly, manifest, polyline_len, pt_seg, seg_poly_dist, segs_cross, spec, tangent_at)

GENERATOR = os.path.join(REPO_DIR, "tools", "city_plan.mjs")
pytestmark = pytest.mark.skipif(not os.path.exists(os.path.join(PLAN_DIR, "county.json")), reason="data/plan/" + PLAN + " not built")
# small street furniture may stand on a sidewalk or at the kerb; nothing else may touch a road
ROADSIDE_KINDS = {"bus_shelter", "bus_stop", "atm", "kiosk", "sign"}


def districts_by_id():
    return {d["id"]: d for d in county()["districts"]}


def in_district(pt, did):
    D = districts_by_id()
    d = D[did]
    if not in_any(pt, d["outline"]):
        return False
    return not any(in_any(pt, D[o]["outline"]) for o in d.get("minus", []))


def first_fit_neighbourhood(pt, did):
    for n in county()["neighbourhoods"]:
        if n["district"] == did and in_any(pt, n["outline"]):
            return n["name"]
    return None


# ---------- files ----------
def test_manifest_lists_every_file_with_its_hash():
    m = manifest()
    assert m["plan_version"] == "plan-" + PLAN and m["spec_version"] == spec()["version"] == {"v1": "spec-v1.1", "v2": "spec-v2", "v3": "spec-v3"}[PLAN]
    assert m["chunk_m"] == 300
    listed = {f["path"]: f for f in m["files"]}
    on_disk = {"county.json"} | ({"far.json"} if PLAN != "v1" else set()) | {"chunks/" + os.path.basename(p) for p in glob.glob(os.path.join(PLAN_DIR, "chunks", "*.json"))}
    assert set(listed) == on_disk
    assert [f["path"] for f in m["files"]] == sorted(listed)
    for path, f in listed.items():
        with open(os.path.join(PLAN_DIR, path), "rb") as fh:
            data = fh.read()
        assert len(data) == f["bytes"] and hashlib.sha256(data).hexdigest() == f["sha256"], path
    assert m["counts"]["buildings"] == len(buildings())


def test_chunks_hold_their_buildings_in_id_order():
    for p in glob.glob(os.path.join(PLAN_DIR, "chunks", "*.json")):
        cx, cz = map(int, re.fullmatch(r"(-?\d+)_(-?\d+)\.json", os.path.basename(p)).groups())
        with open(p, encoding="utf-8") as f:
            doc = json.load(f)
        assert doc["chunk"] == [cx, cz] and doc["plan_version"] == "plan-" + PLAN
        ids = [b["building_id"] for b in doc["buildings"]]
        assert ids == sorted(ids) and ids, p
        for b in doc["buildings"]:
            assert (math.floor(b["x"] / 300), math.floor(b["z"] / 300)) == (cx, cz), b["building_id"]
        with open(p, encoding="utf-8") as f:
            lines = f.read().split("\n")
        assert sum(1 for L in lines if L.lstrip().startswith('{"building_id"')) == len(ids), "one building per line: " + p


def test_buildings_have_ids_keys_and_rounding():
    seen = set()
    for b in buildings():
        assert re.fullmatch(r"D[1-6]-\d{6}", b["building_id"]) and b["building_id"] not in seen
        seen.add(b["building_id"])
        assert b["building_id"][:2] == b["district"]
        keys = list(b)
        assert keys == [k for k in BUILDING_KEYS if k in b], (b["building_id"], keys)
        for k in ("x", "z", "w", "d", "h"):
            assert abs(b[k] * 10 - round(b[k] * 10)) < 1e-6, (b["building_id"], k)
        assert abs(b["ry"] * 1000 - round(b["ry"] * 1000)) < 1e-6
        assert b["use"] in RECORD_USES | {"scenery", "outbuilding"}
        assert b["era_kit"] in (ERA_KIT[b["district"]], "growth" if PLAN == "v3" and b["district"] in ("D2", "D3") else None) and b["model"] and isinstance(b["recipe"], int) and 0 <= b["recipe"] < 2 ** 32
        if b["use"] in RECORD_USES:
            assert b["street_id"] and b["street"] and isinstance(b["number"], int) and b["number"] > 0 and b["side"] in ("L", "R"), b["building_id"]
        if b["use"] in ("home", "gq"):
            assert b["tenure_class"] in ("apartment", "house", "pad", "gq") and b["units"], b["building_id"]
            assert len(set(b["units"])) == len(b["units"]), b["building_id"]
            if b["tenure_class"] == "house" or b["tenure_class"] == "pad":
                assert b["units"] == [""], b["building_id"]
            if b["tenure_class"] == "apartment":
                assert len(b["units"]) >= 2 and all(re.fullmatch(r"Apt \S+", u) for u in b["units"]), b["building_id"]
            if b["use"] == "gq":
                assert b["tenure_class"] == "gq" and b["facility"], b["building_id"]
        if b["use"] == "place":
            assert b["family"] in FAMILIES, b["building_id"]


# ---------- the ground: nothing on water, rail or roads ----------
def test_no_building_overlaps_water_rail_or_road():
    C = county()
    idx = SegIndex()
    for w in C["water"]:
        idx.add(w["pts"], w["half_width"], "water:" + w["id"])
    for r in C["rail"]:
        idx.add(r["pts"], r["half_width"], "rail:" + r["id"])
    for r in C["roads"]:
        idx.add(r["pts"], r["half_width"], "road:" + r["road_id"])
    parks = [p["polygon"] for p in C["parks"]]
    bad = []
    for b in buildings():
        poly = corners(b)
        for a, c, half, tag in idx.near([(x + dx, z + dz) for x, z in poly for dx, dz in ((-60, -60), (60, 60))]):
            if tag.startswith("road:") and b["kind"] in ROADSIDE_KINDS:
                continue
            if seg_poly_dist(a, c, poly) < half - 0.25:
                bad.append((b["building_id"], b["kind"], tag))
                break
        if any(in_poly((b["x"], b["z"]), p) for p in parks):
            bad.append((b["building_id"], b["kind"], "park"))
    assert not bad, "%d buildings overlap water, rail, roads or the park, e.g. %s" % (len(bad), bad[:10])


def test_buildings_lie_in_their_district_and_neighbourhood():
    bad = []
    for b in buildings():
        pts = [(b["x"], b["z"])] + corners(b)
        if not all(in_district(p, b["district"]) for p in pts):
            bad.append((b["building_id"], "district"))
        elif first_fit_neighbourhood((b["x"], b["z"]), b["district"]) != b["neighbourhood"]:
            bad.append((b["building_id"], "neighbourhood", b["neighbourhood"], first_fit_neighbourhood((b["x"], b["z"]), b["district"])))
    assert not bad, "%d buildings outside their district or neighbourhood, e.g. %s" % (len(bad), bad[:10])


def test_neighbourhoods_are_the_spec_s():
    S = spec()["neighbourhoods"]
    have = collections.defaultdict(list)
    for n in county()["neighbourhoods"]:
        have[n["district"]].append(n["name"])
    for d in DISTRICTS:
        want = [k for k in S[d] if k != "order"]
        assert sorted(have[d]) == sorted(want), d


# ---------- capacity ----------
def test_capacity_per_district_meets_the_spec():
    S = spec()
    A = S["addressing"]
    units = collections.defaultdict(collections.Counter)
    pads = collections.Counter()
    for b in buildings():
        if b["use"] == "home":
            units[b["district"]][b["tenure_class"]] += len(b["units"])
            if b["tenure_class"] == "pad":
                pads[b["park"]] += 1
    for name, p in A["mobile_home_parks"].items():
        assert pads[name] == p["pads"], name
    for d in DISTRICTS:
        hh = S["districts"][d]["counts"]["households"]
        q = A["apartment_queue"][d]
        assert units[d]["apartment"] >= q, (d, units[d]["apartment"], q)
        assert units[d]["house"] + units[d]["pad"] >= hh - q, (d, dict(units[d]), hh - q)
    m = manifest()["counts"]["by_district"]
    for d in DISTRICTS:
        assert m[d]["apartment_units"] == units[d]["apartment"] and m[d]["house_units"] == units[d]["house"] and m[d]["pads"] == units[d]["pad"], d


GQ_FACILITIES = {  # facility -> (district, beds, buildings, most beds in one building)
    "Harbor House Shelter": ("D1", 100, 2, 50), "D1 residential treatment": ("D1", 50, 5, 10), "D1 group homes": ("D1", 40, 4, 10),
    "Maple Glen Nursing & Rehabilitation": ("D2", 180, 2, 90), "D2 group homes": ("D2", 40, 4, 10),
    "Wexford Commons Senior Living": ("D3", 80, 1, 80),
    "Wexley College": ("D4", 1100, 8, 140), "Medianville County Detention Center": ("D4", 240, 1, 240), "Cedar Hollow Care Center": ("D4", 130, 2, 65),
    "D4 group homes": ("D4", 30, 3, 10), "Prairie View Manor": ("D5", 60, 1, 60),
    "Rivera Produce Farm worker housing": ("D6", 24, 1, 24), "Tolliver Valley Orchards worker housing": ("D6", 24, 1, 24),
    "Bittersweet Greenhouse & Nursery worker housing": ("D6", 23, 1, 23),
}


def test_group_quarters_facilities_and_beds():
    got = collections.defaultdict(list)
    for b in buildings():
        if b["use"] == "gq":
            got[b["facility"]].append(b)
    assert set(got) == set(GQ_FACILITIES)
    for f, (d, beds, nb, most) in GQ_FACILITIES.items():
        bs = got[f]
        assert all(b["district"] == d for b in bs), f
        assert sum(len(b["units"]) for b in bs) == beds and len(bs) == nb, (f, sum(len(b["units"]) for b in bs), len(bs))
        assert max(len(b["units"]) for b in bs) <= most, f
    # the units are unique within a facility, so a resident's address names one bed or room
    for f, bs in got.items():
        labels = [u for b in bs for u in b["units"]]
        assert len(labels) == len(set(labels)), f


def test_place_slots_hold_every_family_and_named_neighbourhood():
    fam = spec()["addressing"]["place_families"]["by_district"]
    slots = collections.defaultdict(collections.Counter)
    for b in buildings():
        if b["use"] == "place":
            slots[(b["district"], b["neighbourhood"])][b["family"]] += 1
    for d in DISTRICTS:
        total = collections.Counter()
        for nb, c in fam[d].items():
            total.update(c)
            if nb != "*":
                for f, n in c.items():
                    assert slots[(d, nb)][f] >= n, (d, nb, f, slots[(d, nb)][f], n)
        have = collections.Counter()
        for (dd, _), c in slots.items():
            if dd == d:
                have.update(c)
        for f, n in total.items():
            assert have[f] >= n, (d, f, have[f], n)
    m = manifest()["counts"]["by_district"]
    for d in DISTRICTS:
        have = collections.Counter()
        for (dd, _), c in slots.items():
            if dd == d:
                have.update(c)
        assert {k: v for k, v in m[d]["place_slots"].items() if v} == {k: v for k, v in have.items() if v}, d


# ---------- landmarks ----------
def test_landmarks_carry_the_spec_s_organizations():
    L = {l["landmark_id"]: l for l in county()["landmarks"]}
    B = by_id()
    for s in spec()["landmarks"]:
        assert s["id"] in L, s["id"]
        c = L[s["id"]]
        assert c["district"] == s["district"], s["id"]
        if s.get("orgs"):
            want = sorted(o["org_id"] for o in s["orgs"])
            assert c["org"] == "fixed" and sorted(c["org_ids"]) == want, s["id"]
            on = set()
            for bid in c["building_ids"]:
                b = B[bid]
                assert b["landmark_id"] == s["id"], (s["id"], bid)
                on |= set(b.get("org_ids", []))
            assert on == set(want), (s["id"], sorted(on), want)
        elif s.get("org") == "assigned":
            a = s["assign"]
            assert c["org"] == "assigned" and not c.get("org_ids"), s["id"]
            bs = [B[i] for i in c["building_ids"]]
            places = [b for b in bs if b["use"] == "place"]
            assert places and all(b["family"] == a["family"] and b["landmark_id"] == s["id"] for b in places), s["id"]
            if isinstance(a["buildings"], int):
                assert len(places) == a["buildings"], (s["id"], len(places))
            if a["candidates"]:
                assert any(b.get("prefer_orgs") == a["candidates"] for b in places), s["id"]
        else:
            assert c["org"] == "scenery" and not c.get("org_ids"), s["id"]
            assert all(not B[i].get("org_ids") and B[i]["use"] not in ("place", "landmark") for i in c["building_ids"]), s["id"]
    # no building carries organizations unless it belongs to a landmark with them
    for b in buildings():
        if b.get("org_ids"):
            assert b["landmark_id"] in L and set(b["org_ids"]) <= set(L[b["landmark_id"]]["org_ids"]), b["building_id"]


def test_toll_plaza_spans_hollow_parkway_with_lanes_along_it():
    C = county()
    tp = C["toll_plaza"]
    park = next(r for r in C["roads"] if r["road_id"] == tp["road_id"])
    assert park["name"] == "Hollow Parkway"
    (tx, tz), dist = tangent_at(park["pts"], tp["x"], tp["z"])
    assert dist < park["width"] / 2, "the plaza sits on the Parkway"
    assert math.hypot(tp["x"] - 2645, tp["z"] - 5687) < 60, "where the lab and the spec put it"
    dx, dz = tp["travel_dir"]
    assert abs(math.hypot(dx, dz) - 1) < 1e-3
    assert abs(dx * tx + dz * tz) > math.cos(math.radians(3)), "lanes run along the Parkway's direction of travel"
    # the booths stand in a row across the roadway
    bx = [p[0] for p in tp["booths"]]
    bz = [p[1] for p in tp["booths"]]
    assert len(tp["booths"]) >= 3
    ax, az = tp["booths"][-1][0] - tp["booths"][0][0], tp["booths"][-1][1] - tp["booths"][0][1]
    L = math.hypot(ax, az)
    assert abs(ax * tx + az * tz) / L < math.sin(math.radians(3)), "booths span the road, perpendicular to travel"
    assert L <= park["width"] + 20 and L >= park["width"] * 0.6
    # the canopy is long across the road and short along it
    cv = tp["canopy"]
    assert cv["w"] > cv["d"]
    # local u (the canopy's w) points along (cos ry, -sin ry): across the road
    ux, uz = math.cos(cv["ry"]), -math.sin(cv["ry"])
    assert abs(ux * tx + uz * tz) < math.sin(math.radians(3))
    assert tp["lanes"] >= 4
    office = by_id()[tp["building_id"]]
    assert office.get("org_ids") == ["O1151"] and office["landmark_id"] == "d3-toll-plaza"
    assert max(abs(x - tp["x"]) for x in bx) < 60 and max(abs(z - tp["z"]) for z in bz) < 60


# Larkin at Ninth, and the part of D2 the spur splits: spec-v1.1's one grid, or spec-v2's Garfield Park tract
NINTH = {"v1": (922, 1976), "v2": (4099, 2038), "v3": (4099, 2038)}[PLAN]


def split_tract(pt, b=None):
    if PLAN == "v1":
        return pt[0] < 1900
    if b is not None:
        return b["neighbourhood"] == "Garfield Park"
    gp = [n for n in county()["neighbourhoods"] if n["district"] == "D2" and n["name"] == "Garfield Park"]
    return any(in_any(pt, n["outline"]) for n in gp)


def test_the_spur_crosses_larkin_and_splits_the_district():
    C = county()
    spur = next(r for r in C["roads"] if r["name"] == "I-361 Spur")
    assert spur.get("viaduct")
    pts = spur["pts"]
    larkin = [r for r in C["roads"] if r["name"] == "Larkin Avenue"]
    ninth = [r for r in C["roads"] if r["name"] == "Ninth Street"]
    assert larkin and ninth
    # it crosses Larkin Avenue's line at Ninth Street (Larkin itself stops there)
    near = min(pt_seg(NINTH, pts[k - 1], pts[k]) for k in range(1, len(pts)))
    assert near < 30, near
    assert all(p[0] <= NINTH[0] + 40 for r in larkin for p in r["pts"]), "Larkin Avenue ends at Ninth Street"
    # inside the tract it runs well over a kilometre
    D2 = next(d for d in C["districts"] if d["id"] == "D2")
    inside = 0.0
    for k in range(1, len(pts)):
        m = ((pts[k - 1][0] + pts[k][0]) / 2, (pts[k - 1][1] + pts[k][1]) / 2)
        if in_any(m, D2["outline"]) and split_tract(m):
            inside += math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])
    assert inside > 1200, inside
    # the tract's homes fall on both sides of it, each side a real share
    sides = collections.Counter()
    for b in buildings():
        if b["district"] != "D2" or b["use"] != "home" or not split_tract((b["x"], b["z"]), b):
            continue
        best = None
        for k in range(1, len(pts)):
            d = pt_seg((b["x"], b["z"]), pts[k - 1], pts[k])
            if best is None or d < best[0]:
                best = (d, k)
        k = best[1]
        a, c = pts[k - 1], pts[k]
        sides[(c[0] - a[0]) * (b["z"] - a[1]) - (c[1] - a[1]) * (b["x"] - a[0]) > 0] += 1
    n = sum(sides.values())
    assert len(sides) == 2 and min(sides.values()) / n > 0.12, dict(sides)


def test_the_airfield_exists_and_opens_o1144():
    C = county()
    af = C["airfield"]
    (x0, z0), (x1, z1) = af["runway"]["ends"]
    assert abs(math.hypot(x1 - x0, z1 - z0) - 2000) < 50
    box = spec()["airfield"]["box"]
    for x, z in ((x0, z0), (x1, z1)):
        assert box["x0"] <= x <= box["x1"] and box["z0"] <= z <= box["z1"]
    t = by_id()[af["terminal_building_id"]]
    assert t.get("org_ids") == ["O1144"] and t["district"] == "D2" and t["neighbourhood"] == "Airport Road"
    assert box["x0"] <= t["x"] <= box["x1"] and box["z0"] <= t["z"] <= box["z1"]
    assert len(af["hangar_building_ids"]) >= 4
    road = next(r for r in C["roads"] if r["road_id"] == af["road_id"])
    assert road["name"] == "Airport Road"
    assert min(math.hypot(p[0] - t["x"], p[1] - t["z"]) for p in road["pts"]) < 150, "Airport Road reaches the terminal"
    # the runway is clear of buildings
    for b in buildings():
        assert not (abs(b["x"] - x0) < af["runway"]["width"] / 2 + 30 and min(z0, z1) - 50 < b["z"] < max(z0, z1) + 50), b["building_id"]


def test_county_line_is_minimap_only():
    cl = county()["county_line"]
    assert cl["x"] == -6000 and cl["minimap_only"] is True
    assert county()["scale_note"] == "Distances not to scale"
    assert not any("county" in r["name"].lower() and "line" in r["name"].lower() for r in county()["roads"])


# ---------- streets and numbers ----------
def test_no_street_name_in_two_districts():
    base = lambda n: re.sub(r"\s+(Street|Avenue|Road|Drive|Lane|Court|Circle|Trail|Way|Parkway|Place)$", "", n)
    where = collections.defaultdict(set)
    for r in county()["roads"]:
        if r["district"]:
            where[base(r["name"])].add(r["district"])
    assert not {n: d for n, d in where.items() if len(d) > 1}


def test_house_numbers_are_unique_with_odd_and_even_sides():
    by_street = collections.defaultdict(list)
    for b in buildings():
        if b["use"] in RECORD_USES:
            by_street[b["street_id"]].append(b)
    for sid, bs in by_street.items():
        nums = collections.Counter((b["number"]) for b in bs)
        # a multi-building landmark or facility may share one number; otherwise numbers are unique on a street
        dup = [n for n, c in nums.items() if c > 1 and len({by_id_lm(b) for b in bs if b["number"] == n}) > 1]
        assert not dup, (sid, dup[:5])
        parity = {s: {b["number"] % 2 for b in bs if b["side"] == s} for s in ("L", "R")}
        assert all(len(p) <= 1 for p in parity.values()) and not (parity["L"] and parity["L"] == parity["R"]), (sid, parity)
        for s in ("L", "R"):
            side = sorted((b for b in bs if b["side"] == s), key=lambda b: (b["along"], b["number"]))
            assert all(side[k]["number"] >= side[k - 1]["number"] for k in range(1, len(side))), (sid, s)


def by_id_lm(b):
    return b.get("landmark_id") or b.get("facility") or b["building_id"]


def test_rural_numbers_are_thousandths_of_a_mile():
    rural = {r["street_id"] for r in county()["roads"] if r["kind"] in ("section", "county", "route", "state")}
    n = 0
    for b in buildings():
        if b["use"] in RECORD_USES and b["street_id"] in rural:
            assert abs(b["number"] - b["along"] / 1.609344) <= 3, (b["building_id"], b["number"], b["along"])
            n += 1
    assert n > 500


# ---------- determinism ----------
def test_generator_uses_only_its_seeded_generator():
    with open(GENERATOR, encoding="utf-8") as f:
        src = f.read()
    with open(os.path.join(os.path.dirname(GENERATOR), "far_city.mjs"), encoding="utf-8") as f:  # the far-city file's writer, the one file it imports
        far = f.read()
    for bad in ("Math.random", "Date.now", "new Date", "performance.now", "process.hrtime"):
        assert bad not in far, bad
    for bad in ("Math.random", "Date.now", "new Date", "performance.now", "crypto.", "process.hrtime"):
        assert bad not in src, bad
    assert re.search(r"mulberry", src)
    # Math.hypot's last bit differs between engines and versions; ties once sorted on it (review). sqrt is correctly rounded.
    assert not re.search(r"Math\.hypot\s*[(;,)]|=\s*Math\.hypot", src)
    for text in (src, far):
        assert not re.search(r"^\s*import .* from ['\"](?!node:|\./far_city\.mjs['\"])", text, re.M), "standard library only"


@pytest.mark.slow
def test_plan_is_byte_identical_on_a_second_run(tmp_path):
    if not shutil.which("node"):
        pytest.skip("node is not installed")
    subprocess.run(["node", GENERATOR, "--out", str(tmp_path)], check=True, cwd=REPO_DIR, capture_output=True, timeout=1200)
    for f in manifest()["files"] + [{"path": "manifest.json"}]:
        with open(os.path.join(PLAN_DIR, f["path"]), "rb") as a, open(os.path.join(tmp_path, f["path"]), "rb") as b:
            assert a.read() == b.read(), f["path"]
    assert sorted(os.listdir(tmp_path / "chunks")) == sorted(os.listdir(os.path.join(PLAN_DIR, "chunks")))
