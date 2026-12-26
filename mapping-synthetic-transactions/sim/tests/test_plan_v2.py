"""Wave 3v: the plan on A5, the valley city (spec-v2 and spec-v3; decisions 3.39-3.43).

What must still be true on the land, and the new rules spec-v2 adds. The wave 2 and 3a suites
(test_city_plan, test_addresses, test_rep_buildings, test_stable_blocks) run against it as well.
"""
import collections
import json
import math
import os

import pytest

from plan_common import (MILE, PLAN, PLAN_DIR, PLAN_V1_DIR, addresses, buildings, by_id, corners, county, in_any, in_poly, org_sites,
                         poly_dist, pt_seg, polyline_len, read_csv, spec)

pytestmark = [pytest.mark.skipif(PLAN == "v1", reason="the valley city only"),
              pytest.mark.skipif(not os.path.exists(os.path.join(PLAN_DIR, "county.json")), reason="the plan is not built")]
ID_MAP = os.path.join(PLAN_DIR, "building-id-map-v1.csv")
D3_STREET_KINDS_ALLOWED_ACROSS_MILES = {"arterial", "boulevard", "ramp", "toll", "interstate", "spur", "state", "route", "county", "section"}


def geo(gid):
    return next(g for g in spec()["geography"] if g["id"] == gid)


def water(wid):
    return next(w for w in county()["water"] if w["id"] == wid)


def line_dist(pt, pts):
    return min(pt_seg(pt, pts[k - 1], pts[k]) for k in range(1, len(pts)))


def z_on(pts, x):
    """The polyline's z where it passes x (nearest crossing)."""
    best = None
    for k in range(1, len(pts)):
        (x0, z0), (x1, z1) = pts[k - 1], pts[k]
        if min(x0, x1) <= x <= max(x0, x1) and x0 != x1:
            z = z0 + (z1 - z0) * (x - x0) / (x1 - x0)
            if best is None or abs(z) < abs(best):
                best = z
    return best


def roads_named(name):
    return [r for r in county()["roads"] if r["name"] == name]


# ---------- the file and its versions ----------
def test_plan_v2_is_written_beside_an_untouched_plan_v1():
    m = json.load(open(os.path.join(PLAN_DIR, "manifest.json"), encoding="utf-8"))
    assert m["plan_version"] == "plan-" + PLAN and m["spec_version"] == "spec-" + PLAN
    v1 = json.load(open(os.path.join(PLAN_V1_DIR, "manifest.json"), encoding="utf-8"))
    assert v1["plan_version"] == "plan-v1" and v1["spec_version"] == "spec-v1.1"


def test_counts_per_district_are_unchanged():
    by = collections.Counter(r["district"] for r in addresses())
    assert sum(by.values()) == 43521
    v1 = collections.Counter(r["district"] for r in read_csv(os.path.join(PLAN_V1_DIR, "addresses.csv")))
    assert by == v1, (by, v1)
    assert collections.Counter(r["district"] for r in org_sites()) == collections.Counter(r["district"] for r in read_csv(os.path.join(PLAN_V1_DIR, "org_sites.csv")))
    v11 = json.load(open(os.path.join(os.path.dirname(PLAN_DIR), "..", "..", "reference", "medianville-city-plan-spec-v1.1.json"), encoding="utf-8"))
    for d in spec()["districts"]:
        assert spec()["districts"][d]["counts"] == v11["districts"][d]["counts"], d
    assert spec()["totals"] == v11["totals"]


# ---------- the greenbelts and buffers ----------
def test_no_d3_building_in_a_creek_greenbelt_or_the_parkway_buffer():
    creeks = [g for g in spec()["geography"] if g.get("kind") == "creek" and g.get("greenbelt_m")]
    assert len(creeks) >= 8
    lines = {g["id"]: water(g["id"])["pts"] for g in creeks}
    park = roads_named("Hollow Parkway")
    assert park
    res = geo("weller-reservoir")["polygon"]
    inter = roads_named("Interstate")[0]["pts"]
    bad = []
    for b in buildings():
        if b["district"] != "D3" or b.get("landmark_id") == "d3-toll-plaza":
            continue
        for p in corners(b) + [(b["x"], b["z"])]:
            for g in creeks:
                if line_dist(p, lines[g["id"]]) < g["half_width"] + g["greenbelt_m"] - 0.5:
                    bad.append((b["building_id"], g["id"]))
            if min(line_dist(p, r["pts"]) for r in park) < 63 - 0.5:
                bad.append((b["building_id"], "parkway"))
            if poly_dist(p, [res]) < 100 - 0.5:
                bad.append((b["building_id"], "reservoir"))
            if line_dist(p, inter) < 120 - 0.5:
                bad.append((b["building_id"], "interstate"))
    assert not bad, bad[:20]


def test_no_phase_street_crosses_a_mile_road():
    bad = []
    for r in county()["roads"]:
        if r.get("district") != "D3" or r["kind"] in D3_STREET_KINDS_ALLOWED_ACROSS_MILES:
            continue
        for axis in (0, 1):
            vals = [p[axis] for p in r["pts"]]
            for k in range(math.floor(min(vals) / MILE), math.ceil(max(vals) / MILE) + 1):
                L = k * MILE
                if min(vals) < L - 12 and max(vals) > L + 12:
                    bad.append((r["road_id"], r["name"], "xz"[axis], k))
    assert not bad, bad[:20]


def test_every_d3_home_is_in_a_spec_phase_or_an_apartment_site():
    form = spec()["districts"]["D3"]["form"]
    phases = [p["outline"] for p in form["phases"]] + [p["outline"] for t in spec().get("growth_era", {}).get("tracts", []) for p in t["phases"]]
    sites = [s["outline"] for s in form["sites"] if s["kind"] == "apartments"]
    for b in buildings():
        if b["district"] == "D3" and b["use"] == "home":
            if b["tenure_class"] == "apartment":
                assert any(in_poly((b["x"], b["z"]), s) for s in sites), b["building_id"]
            else:
                assert any(in_poly((b["x"], b["z"]), p) for p in phases), b["building_id"]


# ---------- Larkin Avenue and the Works ----------
def test_larkin_runs_about_2_1_km_from_the_new_creek_s_floodplain():
    larkin = roads_named("Larkin Avenue")
    assert larkin
    pts = [p for r in larkin for p in r["pts"]]
    west = min(pts, key=lambda p: p[0])
    east = max(pts, key=lambda p: p[0])
    flood = geo("brannock-run-floodplain")["polygon"]
    assert poly_dist(west, [flood]) <= 100, west
    length = sum(polyline_len(r["pts"]) for r in larkin)
    assert 1900 <= length <= 2300, length
    assert math.hypot(east[0] - 4099, east[1] - 2038) < 120, east
    assert water("brannock-run")["name"] == "Brannock Run"


def test_the_works_is_at_the_north_end_of_larkin_s_tract():
    works = [b for b in buildings() if b.get("landmark_id") == "d2-medianville-works-site"]
    assert len(works) >= 10
    gp = [b for b in buildings() if b["district"] == "D2" and b["neighbourhood"] == "Garfield Park"]
    zs = sorted(b["z"] for b in gp)
    north_tenth = zs[len(zs) // 10]
    at = next(l for l in spec()["landmarks"] if l["id"] == "d2-medianville-works-site")["at"].get("xz")
    for b in works:
        assert b["neighbourhood"] == "Garfield Park", b["building_id"]
        if PLAN == "v2":
            assert b["z"] <= north_tenth + 150, (b["building_id"], b["z"], north_tenth)
        else:  # since spec-v3 the tract reaches further north-east, and the Works keeps its corner by the rail and Brannock Run
            assert math.hypot(b["x"] - at[0], b["z"] - at[1]) < 700, (b["building_id"], b["x"], b["z"])
    larkin_z = sum(p[1] for r in roads_named("Larkin Avenue") for p in r["pts"]) / sum(len(r["pts"]) for r in roads_named("Larkin Avenue"))
    assert max(b["z"] for b in works) < larkin_z - 800


def test_the_spur_dead_ends_larkin_at_ninth():
    spur = roads_named("I-361 Spur")[0]["pts"]
    assert line_dist((4099, 2038), spur) < 30
    ninth = roads_named("Ninth Street")
    assert ninth and min(line_dist((4099, 2038), r["pts"]) for r in ninth) < 30


# ---------- Fox Hollow ----------
def test_fox_hollow_s_four_streets_exist_in_its_phase():
    phase = next(p for p in spec()["districts"]["D3"]["form"]["phases"] if p["id"] == "d3-fox-hollow")
    for name in ("Fox Hollow Drive", "Bramble Way", "Thistle Court", "Larkspur Court"):
        rs = roads_named(name)
        assert rs, name
        assert all(r["district"] == "D3" for r in rs)
        pts = [p for r in rs for p in r["pts"]]
        inside = sum(in_poly(p, phase["outline"]) or poly_dist(p, [phase["outline"]]) < 20 for p in pts)
        assert inside / len(pts) > 0.9, name


def test_hollow_commons_faces_the_parkway_on_its_south_side_and_the_school_on_its_frontage():
    park = [p for r in roads_named("Hollow Parkway") for p in r["pts"]]
    commons = [b for b in buildings() if b.get("landmark_id") == "d3-hollow-commons"]
    assert len(commons) == 7
    for b in commons:
        zp = z_on(park, b["x"])
        assert zp is not None and b["z"] > zp, b["building_id"]
        assert line_dist((b["x"], b["z"]), park) < 160, b["building_id"]
    school = [b for b in buildings() if b.get("landmark_id") == "d3-elementary-school"]
    assert len(school) == 1
    s = school[0]
    assert s["z"] < z_on(park, s["x"]) and line_dist((s["x"], s["z"]), park) < 160
    assert s.get("street_id") == "hollow-parkway" or s.get("street") == "Hollow Parkway", "the school fronts the Parkway"


def test_the_toll_plaza_still_spans_the_parkway():
    tp = county()["toll_plaza"]
    assert math.hypot(tp["x"] - 2645, tp["z"] - 5687) < 60
    assert by_id()[tp["building_id"]].get("org_ids") == ["O1151"]


# ---------- the north community and the rest of the land ----------
def test_sycamore_ridge_and_willow_bend_are_north_of_the_river():
    river = water("ash-river")["pts"]
    n = 0
    for b in buildings():
        if b["neighbourhood"] in ("Sycamore Ridge", "Willow Bend"):
            zr = z_on(river, b["x"])
            assert zr is not None and b["z"] < zr, b["building_id"]
            n += 1
    assert n > 1000


def test_the_river_runs_through_downtown_with_the_park_at_pelham_s_foot():
    river = water("ash-river")["pts"]
    assert -400 < z_on(river, 300) < 100
    park = next(p for p in county()["parks"] if p["id"] == "ash-river-park")
    assert park["polygon"]
    north = [b for b in buildings() if b["neighbourhood"] == "Northside"]
    assert north and all(b["z"] < z_on(river, b["x"]) for b in north)


def test_d1_d4_d5_landmarks_keep_their_places():
    v1 = {}
    for p in os.listdir(os.path.join(PLAN_V1_DIR, "chunks")):
        for b in json.load(open(os.path.join(PLAN_V1_DIR, "chunks", p), encoding="utf-8"))["buildings"]:
            if b.get("landmark_id") and b["district"] in ("D1", "D4", "D5", "D6"):
                v1.setdefault(b["landmark_id"], []).append((b["x"], b["z"]))
    v2 = {}
    for b in buildings():
        if b.get("landmark_id"):
            v2.setdefault(b["landmark_id"], []).append((b["x"], b["z"]))
    for lm, pts in v1.items():
        assert lm in v2, lm
        if len(pts) >= 10:
            # an area of many assigned buildings (the Water Street warehouses): which places fill it may reshuffle,
            # so the area holds: about as many buildings, all within a block (150 m) of the v1 area's box
            x0, x1 = min(p[0] for p in pts) - 150, max(p[0] for p in pts) + 150
            z0, z1 = min(p[1] for p in pts) - 150, max(p[1] for p in pts) + 150
            assert len(v2[lm]) >= 0.8 * len(pts), lm
            assert all(x0 <= q[0] <= x1 and z0 <= q[1] <= z1 for q in v2[lm]), lm
            continue
        for p in pts:
            assert min(math.hypot(p[0] - q[0], p[1] - q[1]) for q in v2[lm]) < 60, (lm, p)


def test_the_airfield_is_east_of_the_interstate_and_the_county_line_minimap_only():
    t = by_id()[county()["airfield"]["terminal_building_id"]]
    inter = roads_named("Interstate")[0]["pts"]
    xs = [p[0] for p in inter if abs(p[1] - t["z"]) < 400]
    assert xs and t["x"] > max(xs)
    assert county()["county_line"]["minimap_only"] is True
    assert county()["scale_note"] == "Distances not to scale"


def test_the_dunmore_rail_bed_elevator_and_route_9_crossroads_stay():
    assert any(r["id"] == "old-rail-bed" for r in county()["rail"])
    lm = {l["landmark_id"]: l for l in county()["landmarks"]}
    for k in ("d5-elevator", "d5-main-street"):
        assert k in lm and lm[k]["district"] == "D5", k
    assert any(r["name"] == "Route 9" for r in county()["roads"]) and any(r["name"] == "County Rd 12" for r in county()["roads"])


def test_no_real_place_history_is_labelled_on_the_land():
    # history (years, "red-rated", "closed") stays in tapped details: no road or neighbourhood name carries it
    for r in county()["roads"]:
        assert not any(w in r["name"] for w in ("1938", "1961", "1983", "red-rated", "Redline")), r["name"]


# ---------- the building id map ----------
def test_every_v1_building_with_a_record_maps_to_a_v2_building():
    rows = read_csv(ID_MAP)
    old, new = list(rows[0])[:2]
    m = {r[old]: r for r in rows}
    need = set()
    v1_addr = read_csv(os.path.join(PLAN_V1_DIR, "addresses.csv"))
    v1_org = [r for r in read_csv(os.path.join(PLAN_V1_DIR, "org_sites.csv")) if r["building_id"]]  # outside organizations have none
    need |= {r["building_id"] for r in v1_addr} | {r["building_id"] for r in v1_org}
    v1c = json.load(open(os.path.join(PLAN_V1_DIR, "county.json"), encoding="utf-8"))
    for l in v1c["landmarks"]:
        need |= set(l["building_ids"])
    missing = need - set(m)
    assert not missing, sorted(missing)[:20]
    B = by_id()
    for r in rows:
        assert r[new] in B, r
    # a household's or an organization's v1 building maps to the v2 building that holds it, where it is one building
    v2_hh = {r["household_id"]: r["building_id"] for r in addresses()}
    v2_org = {r["org_id"]: r["building_id"] for r in org_sites()}
    by_v1 = collections.defaultdict(set)
    for r in v1_addr:
        by_v1[r["building_id"]].add(v2_hh[r["household_id"]])
    for r in v1_org:
        by_v1[r["building_id"]].add(v2_org[r["org_id"]])
    for v1b, targets in by_v1.items():
        assert m[v1b][new] in targets, (v1b, m[v1b][new], sorted(targets)[:5])


def test_the_roads_are_one_network_for_the_viewers_router():
    """Every road joins one network as city/route.js sees it (crossings, ends within 1 m, ends within 45 m), so a car can reach every
    street. Plan-v2's phases, site drives and cut tract grids get connectors in tools/city_plan.mjs (connectIslands)."""
    import shutil
    import subprocess
    if not shutil.which("node"):
        pytest.skip("node not installed")
    site = os.path.abspath(os.path.join(PLAN_DIR, "..", "..", ".."))
    js = ("const {Router}=require(process.argv[1]);const c=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));"
          "const R=new Router(c.roads);R.build(1e9,()=>Promise.resolve()).then(()=>console.log(JSON.stringify(R.stats)));")
    out = subprocess.run(["node", "-e", js, os.path.join(site, "city", "route.js"), os.path.join(PLAN_DIR, "county.json")],
                         capture_output=True, text=True, timeout=300, check=True).stdout
    stats = json.loads(out)
    assert stats["components"] == 1, stats


def test_larkin_avenue_is_built_from_brannock_run_to_ninth():
    """The mapped block's houses run the avenue's whole length (wave 3v found its east half left as fields, where the lens's
    "Open over the city" lands): homes in every 300 m of the block, and a built-up centre."""
    poly = spec()["areas"]["d2-larkin-block"]["polygon"]
    homes = [b for b in buildings() if b["use"] == "home" and in_poly((b["x"], b["z"]), poly)]
    xs = [p[0] for p in poly]
    for x0 in range(int(min(xs)), int(max(xs)) - 300, 300):
        n = sum(1 for b in homes if x0 <= b["x"] < x0 + 300)
        assert n >= 20, f"Larkin x {x0}-{x0 + 300}: {n} homes"
    lens = next(b for b in json.load(open(os.path.join(PLAN_DIR, "..", "..", "..", "systems-lens", "blocks.json")))["blocks"] if b["id"] == "larkin")
    cx, cz = lens["plan"]["centre"]
    near = sum(1 for b in buildings() if math.hypot(b["x"] - cx, b["z"] - cz) < 250)
    assert near >= 60, f"{near} buildings within 250 m of the lens centre"
