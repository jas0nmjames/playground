"""Shared loaders and geometry for the city plan and address tests (wave 2).

The plan lives in data/plan/v3/ (tools/city_plan.mjs, spec-v3); the address files sit beside it (tools/assign_addresses.py).
Plan-v1 (spec-v1.1) and plan-v2 (spec-v2) stay published for the archived viewers; MEDIANVILLE_PLAN=v1 or v2 points these tests at
one of them and its frozen spec.
The data format is reference/medianville-city-plan-data.md; the rules are reference/medianville-city-plan-spec.md.
"""
import csv
import functools
import glob
import hashlib
import io
import json
import math
import os
import re
import zipfile

from conftest import REPO_DIR

PLAN = os.environ.get("MEDIANVILLE_PLAN", "v3")
PLAN_DIR = os.path.join(REPO_DIR, "data", "plan", PLAN)
PLAN_V1_DIR = os.path.join(REPO_DIR, "data", "plan", "v1")
PLAN_V2_DIR = os.path.join(REPO_DIR, "data", "plan", "v2")
SPEC_JSON = os.path.join(REPO_DIR, "reference", {"v1": "medianville-city-plan-spec-v1.1.json", "v2": "medianville-city-plan-spec-v2.json"}.get(PLAN, "medianville-city-plan-spec.json"))
MILE = 1609.344
RUNS_V2 = os.path.join(REPO_DIR, "data", "runs", "v2")
BLOCKS_JSON = os.path.join(REPO_DIR, "systems-lens", "blocks.json")
BLOCK_HOUSEHOLDS = os.path.join(REPO_DIR, "systems-lens", "block-households.csv")
BASELINE = os.path.join(RUNS_V2, "medianville_2027-03-03.zip")
DISTRICTS = ["D1", "D2", "D3", "D4", "D5", "D6"]
POSTAL = {"D1": "Medianville", "D2": "Medianville", "D3": "Medianville", "D4": "Ashford Mills", "D5": "Dunmore", "D6": "Crossroads"}
ERA_KIT = {"D1": "pelham", "D2": "larkin", "D3": "fox", "D4": "ashford", "D5": "dunmore", "D6": "route9"}
RECORD_USES = {"home", "gq", "place", "landmark"}
FAMILIES = ("shop", "office", "church", "school", "industrial", "farm")
BUILDING_KEYS = ["building_id", "district", "neighbourhood", "kind", "use", "x", "z", "ry", "w", "d", "h", "era_kit", "model", "recipe",
                 "street_id", "street", "number", "side", "along", "cell", "tenure_class", "units", "park", "facility", "family",
                 "landmark_id", "org_ids", "prefer_orgs"]


def order_key(i):
    return hashlib.sha256(("medianville-address-v1|" + i).encode("utf-8")).hexdigest()


# ---------- loaders ----------
@functools.lru_cache(maxsize=None)
def spec():
    with open(SPEC_JSON, encoding="utf-8") as f:
        return json.load(f)


@functools.lru_cache(maxsize=None)
def county():
    with open(os.path.join(PLAN_DIR, "county.json"), encoding="utf-8") as f:
        return json.load(f)


@functools.lru_cache(maxsize=None)
def manifest():
    with open(os.path.join(PLAN_DIR, "manifest.json"), encoding="utf-8") as f:
        return json.load(f)


@functools.lru_cache(maxsize=None)
def buildings():
    out = []
    for p in sorted(glob.glob(os.path.join(PLAN_DIR, "chunks", "*.json"))):
        with open(p, encoding="utf-8") as f:
            out.extend(json.load(f)["buildings"])
    return out


@functools.lru_cache(maxsize=None)
def by_id():
    return {b["building_id"]: b for b in buildings()}


def read_csv(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


@functools.lru_cache(maxsize=None)
def addresses():
    return read_csv(os.path.join(PLAN_DIR, "addresses.csv"))


@functools.lru_cache(maxsize=None)
def org_sites():
    return read_csv(os.path.join(PLAN_DIR, "org_sites.csv"))


@functools.lru_cache(maxsize=None)
def rep_rows():
    return read_csv(os.path.join(PLAN_DIR, "rep_buildings.csv"))


@functools.lru_cache(maxsize=None)
def assignment():
    with open(os.path.join(PLAN_DIR, "assignment.json"), encoding="utf-8") as f:
        return json.load(f)


def v2_zips():
    return sorted(glob.glob(os.path.join(RUNS_V2, "medianville_*.zip")))


def zip_member(z, name):
    return next(n for n in z.namelist() if n.endswith("/" + name) or n == name)


def zip_csv(path, name):
    with zipfile.ZipFile(path) as z, z.open(zip_member(z, name)) as f:
        yield from csv.DictReader(io.TextIOWrapper(f, encoding="utf-8", newline=""))


def facility_of(h):
    m = re.search(r"(?:^|;)facility:([^;]+)", h.get("notes", ""))
    return m.group(1) if m else None


@functools.lru_cache(maxsize=None)
def universe():
    """Every household id across the 19 v2 days, with the fields section 8 allows, and the days each appears on."""
    hh, days = {}, {}
    for p in v2_zips():
        date = re.search(r"(\d{4}-\d{2}-\d{2})", p).group(1)
        ids = set()
        for r in zip_csv(p, "households.csv"):
            rec = {k: r[k] for k in ("household_id", "district", "household_type", "size", "housing_tenure", "monthly_housing_cost")}
            rec["facility"] = facility_of(r)
            hh.setdefault(r["household_id"], rec)
            ids.add(r["household_id"])
        days[date] = ids
    return hh, days


@functools.lru_cache(maxsize=None)
def orgs():
    return {r["org_id"]: r for r in zip_csv(BASELINE, "organizations.csv")}


@functools.lru_cache(maxsize=None)
def pinned():
    return {r["household_id"]: r["block_id"] for r in read_csv(BLOCK_HOUSEHOLDS)}


@functools.lru_cache(maxsize=None)
def blocks_doc():
    with open(BLOCKS_JSON, encoding="utf-8") as f:
        return json.load(f)


# ---------- geometry ----------
def corners(b):
    c, s = math.cos(b["ry"]), math.sin(b["ry"])
    out = []
    for u, v in ((-b["w"] / 2, -b["d"] / 2), (b["w"] / 2, -b["d"] / 2), (b["w"] / 2, b["d"] / 2), (-b["w"] / 2, b["d"] / 2)):
        out.append((b["x"] + u * c + v * s, b["z"] - u * s + v * c))
    return out


def in_poly(pt, poly):
    x, z = pt
    inside = False
    n = len(poly)
    for i in range(n):
        x1, z1 = poly[i]
        x2, z2 = poly[(i + 1) % n]
        if (z1 > z) != (z2 > z):
            xi = x1 + (z - z1) * (x2 - x1) / (z2 - z1)
            if xi > x:
                inside = not inside
    return inside


def in_any(pt, polys):
    return any(in_poly(pt, p) for p in polys)


def pt_seg(p, a, b):
    ax, az = a
    bx, bz = b
    dx, dz = bx - ax, bz - az
    L = dx * dx + dz * dz
    t = 0.0 if L == 0 else max(0.0, min(1.0, ((p[0] - ax) * dx + (p[1] - az) * dz) / L))
    return math.hypot(p[0] - ax - t * dx, p[1] - az - t * dz)


def _cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def segs_cross(a, b, c, d):
    d1, d2, d3, d4 = _cross(c, d, a), _cross(c, d, b), _cross(a, b, c), _cross(a, b, d)
    return ((d1 > 0) != (d2 > 0)) and ((d3 > 0) != (d4 > 0))


def seg_poly_dist(a, b, poly):
    """Distance from segment ab to a convex polygon (0 if they touch or overlap)."""
    if in_poly(a, poly) or in_poly(b, poly):
        return 0.0
    best = 1e18
    n = len(poly)
    for i in range(n):
        c, d = poly[i], poly[(i + 1) % n]
        if segs_cross(a, b, c, d):
            return 0.0
        best = min(best, pt_seg(a, c, d), pt_seg(b, c, d), pt_seg(c, a, b))
    return best


def poly_dist(pt, polys):
    """Distance from a point to a union of polygons (0 inside)."""
    if in_any(pt, polys):
        return 0.0
    return min(pt_seg(pt, p[i], p[(i + 1) % len(p)]) for p in polys for i in range(len(p)))


class SegIndex:
    """Thick polylines bucketed into 100 m cells."""

    def __init__(self, C=100.0):
        self.C, self.cells = C, {}

    def add(self, pts, half, tag):
        C = self.C
        for k in range(1, len(pts)):
            a, b = pts[k - 1], pts[k]
            x0, x1 = sorted((a[0], b[0]))
            z0, z1 = sorted((a[1], b[1]))
            for i in range(int(math.floor((x0 - half) / C)), int(math.floor((x1 + half) / C)) + 1):
                for j in range(int(math.floor((z0 - half) / C)), int(math.floor((z1 + half) / C)) + 1):
                    self.cells.setdefault((i, j), []).append((a, b, half, tag))

    def near(self, poly):
        C = self.C
        xs = [p[0] for p in poly]
        zs = [p[1] for p in poly]
        seen = set()
        for i in range(int(math.floor(min(xs) / C)), int(math.floor(max(xs) / C)) + 1):
            for j in range(int(math.floor(min(zs) / C)), int(math.floor(max(zs) / C)) + 1):
                for s in self.cells.get((i, j), ()):
                    if id(s) not in seen:
                        seen.add(id(s))
                        yield s


def polyline_len(pts):
    return sum(math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) for k in range(1, len(pts)))


def tangent_at(pts, x, z):
    """Unit tangent of the polyline segment nearest (x, z), and the distance to it."""
    best = None
    for k in range(1, len(pts)):
        d = pt_seg((x, z), pts[k - 1], pts[k])
        if best is None or d < best[0]:
            dx, dz = pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]
            L = math.hypot(dx, dz) or 1.0
            best = (d, (dx / L, dz / L))
    return best[1], best[0]


def natural(s):
    return [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", s or "")]
