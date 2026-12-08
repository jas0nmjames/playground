"""Dump the A5 layout sketch geometry to a5_geometry.json (metres, plan frame).

Run with cwd = src:  python3 dump_a5_geometry.py
Sketch units are km (x east, y south); output is metres with x -> x, z -> y (+z south).
"""
import json
import math
import os

import numpy as np
from matplotlib.path import Path

import common
import a_valley as A
import a2_valley as A2
import a5_valley as A5
import topo4  # noqa: F401  (loaded by a5_valley; kept for clarity)

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "a5_geometry.json")


def P(pt):
    return [round(float(pt[0]) * 1000, 1), round(float(pt[1]) * 1000, 1)]


def PL(pts):
    return [P(p) for p in pts]


def rdp(pts, eps):
    pts = np.asarray(pts, float)
    if len(pts) < 3:
        return pts
    keep = np.zeros(len(pts), bool)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        if j - i < 2:
            continue
        a, b = pts[i], pts[j]
        seg = b - a
        L = math.hypot(seg[0], seg[1])
        d = pts[i + 1:j] - a
        if L < 1e-12:
            dist = np.hypot(d[:, 0], d[:, 1])
        else:
            dist = np.abs(seg[0] * d[:, 1] - seg[1] * d[:, 0]) / L
        k = int(np.argmax(dist))
        if dist[k] > eps:
            m = i + 1 + k
            keep[m] = True
            stack += [(i, m), (m, j)]
    return pts[keep]


def simp(pts, nmax):
    """Douglas-Peucker (km units) to at most nmax points."""
    pts = np.asarray(pts, float)
    if len(pts) <= nmax:
        return pts
    lo, hi = 0.0, 100.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if len(rdp(pts, mid)) > nmax:
            lo = mid
        else:
            hi = mid
    return rdp(pts, hi)


def SPL(pts, nmax):
    return PL(simp(pts, nmax))


def seg_dist_pts(pt, pts):
    """Distance (km) from point to polyline pts."""
    best = 1e9
    for a, b in zip(pts[:-1], pts[1:]):
        a = np.asarray(a, float); b = np.asarray(b, float); p = np.asarray(pt, float)
        ab = b - a
        L2 = float(ab @ ab)
        t = 0.0 if L2 == 0 else max(0.0, min(1.0, float((p - a) @ ab) / L2))
        best = min(best, float(np.hypot(*(a + t * ab - p))))
    return best


def area_km2(pts):
    xy = np.asarray(pts, float)
    x, y = xy[:, 0], xy[:, 1]
    return abs(float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))) / 2


def FP(rings):
    """Footprint is a list of rings (ndarray (N,2)); each ring simplified to <= 40 points."""
    return [SPL(r, 40) for r in rings]


def centroid(pts):
    if isinstance(pts, list) and pts and isinstance(pts[0], np.ndarray):
        pts = np.vstack(pts)
    xy = np.asarray(pts, float)
    return float(xy[:, 0].mean()), float(xy[:, 1].mean())


def inside(pt, poly):
    return Path(poly).contains_point((float(pt[0]), float(pt[1])))


def rnd(v, n=4):
    return round(float(v), n)


# ---------------------------------------------------------------- labels
LABELS = A5.LABELS
FEATURE_LABELS = [l for l in LABELS if l["kind"] == "feature"]


def guess_name(poly, thresh=0.6, skip=()):
    best, bl = thresh, None
    for l in FEATURE_LABELS:
        if l["t"] in skip:
            continue
        d = seg_dist_pts(l["at"], poly)
        if d < best:
            best, bl = d, l
    return bl["t"] if bl else None


# ---------------------------------------------------------------- water
water = []
creek_index = 0
for i, w in enumerate(A5.WATER):
    e = {"kind": w["kind"], "era": w.get("era")}
    if w["kind"] == "river":
        name = "Ash River"
    elif w["kind"] == "lake":
        name = "reservoir"
    elif w is A2.CUTLER_A:
        name = "Cutler Run"
    else:
        # the "reservoir" label sits at the lake, not on the creeks
        name = w.get("name") or guess_name(w["pts"], skip=("reservoir",))
    if w["kind"] == "creek":
        creek_index += 1
    if name is None:
        name = f"{w['kind']} {i}"
    e["name"] = name
    e["name_source"] = "explicit" if (w.get("name") or w is A2.CUTLER_A or w["kind"] == "river") else "label-guess"
    if "w" in w:
        e["width_km"] = w["w"]
    e["pts"] = PL(w["pts"])
    water.append(e)

# ---------------------------------------------------------------- terrain (constructor args, as data)
T = A2.TERRAIN
terrain = {
    "river_pts": PL(A2.RIVER["pts"]),
    "bluff_pts": PL(A2.BLUFF),
    "creeks": [{"pts": PL(c["pts"]), "depth_m": c.get("depth"), "width_m": round(c.get("width", 0.33) * 1000, 1)}
               for c in T.creeks],
    # (cx, cy, amplitude_m, sigma_m)
    "knolls": [[round(cx * 1000, 1), round(cy * 1000, 1), a, round(s * 1000, 1)] for cx, cy, a, s in T.knolls],
    "basins": [[round(cx * 1000, 1), round(cy * 1000, 1), a, round(s * 1000, 1)] for cx, cy, a, s in T.basins],
    "note": "Terrain(river, bluff, creeks, knolls, basins) from topo.py; heights in m, sigmas/widths converted km->m",
}

# ---------------------------------------------------------------- lines
ART_IDS = {id(a) for a in A5.ARTERIALS}


def line_tag(l):
    tags = []
    if id(l) in ART_IDS:
        tags.append("arterial")
    if l is common.STATE_ROAD:
        tags.append("state_road")
    if l is common.PELHAM_N or (l["kind"] == "road" and l["pts"][0] == (0.12, -1.3)):
        tags.append("pelham_road")
    for k, v in A5.BLVD.items():
        if l["pts"] is v:
            tags.append(f"boulevard_{k}")
    if l["kind"] == "interstate":
        tags.append("interstate")
    if l["kind"] == "parkway":
        tags.append("parkway")
    if l["kind"] == "spur":
        tags.append("spur")
    return tags


NAMES = {"state_road": "State Road", "interstate": "Interstate", "spur": "I-361 Spur",
         "parkway": "Hollow Parkway (toll)"}
lines = {}
for l in A5.LINES:
    tags = line_tag(l)
    key = l["kind"]
    e = {"kind": l["kind"], "era": l.get("era"), "pts": PL(l["pts"])}
    for t in tags:
        if t in NAMES:
            e["name"] = NAMES[t]
    if tags:
        e["tag"] = tags
    lines.setdefault(key, []).append(e)
for k in lines:
    lines[k].sort(key=lambda e: (e.get("era") or 0, e["pts"]))

# ---------------------------------------------------------------- marks / labels
marks = [{"kind": m["kind"], "era": m.get("era"), "at": P(m["at"])} for m in A5.MARKS]
labels = [{"t": l["t"], "kind": l["kind"], "at": P(l["at"])} for l in LABELS]

# ---------------------------------------------------------------- patches
patches = []
for p in A5.PATCHES:
    e = {"cls": p["cls"], "era": p.get("era"), "pts": PL(p["pts"]), "area_km2": rnd(area_km2(p["pts"]))}
    if "grid" in p:
        ang, sx, sy = p["grid"]
        e["grid"] = {"angle_deg": rnd(math.degrees(ang), 2), "spacing_m": [round(sx * 1000, 1), round(sy * 1000, 1)]}
    names = [l["t"] for l in LABELS if inside(l["at"], p["pts"])]
    if names:
        e["name"] = names if len(names) > 1 else names[0]
    patches.append(e)

# ---------------------------------------------------------------- communities + phases
SCALE, ANCHOR = A5.SCALE, A5.ANCHOR
comm_out = []
comm_polys = {}
for name, poly, n, styles, seed, bv, split in A5.COMMUNITIES:
    f, (ax, ay) = SCALE[name], ANCHOR[name]
    sp = [(ax + (x - ax) * f, ay + (y - ay) * f) for x, y in poly]
    comm_polys[name] = sp
    comm_out.append({"name": name, "polygon": PL(sp), "centroid": P(centroid(sp)), "boulevard": bv,
                     "boulevard_pts": PL(A5.BLVD[bv]) if bv else None, "era_split": split,
                     "styles_list": styles, "seed": seed, "n_phases_requested": max(4, int(n * f * f + 0.5)),
                     "phases": []})

phase_entries = [s for s in A5.SUBDIVS if "_streets" in s]
unmatched = 0
standalone = phase_entries[-2:]
community_phase_entries = phase_entries[:-2]
for s in community_phase_entries:
    p = s["_streets"]
    c = centroid(p["footprint"])
    home = None
    for ce in comm_out:
        if inside(c, comm_polys[ce["name"]]):
            home = ce
            break
    if home is None:
        unmatched += 1
        continue
    footprint = p["footprint"]
    houses = p["houses"]
    phase = {
        "style": p["style"],
        "era": p["era"],
        "kind": s["kind"],
        "n_houses": len(houses),
        "n_buildings": len(p["buildings"]),
        "footprint": FP(footprint),
        "collectors": [SPL(c_, 20) for c_ in p["collectors"]],
        "streets": [SPL(c_, 20) for c_ in p["streets"]],
    }
    if p.get("pond") is not None:
        phase["pond"] = P(p["pond"])
    home["phases"].append(phase)

# standalone apartment sites (seeds 90, 91 in a5_valley)
apt_sites = []
for k, s in enumerate(standalone):
    p = s["_streets"]
    apt_sites.append({"seed": 90 + k, "era": s["era"], "kind": s["kind"], "style": p["style"],
                      "n_buildings": len(p["buildings"]), "n_houses": len(p["houses"]),
                      "footprint": FP(p["footprint"]),
                      "collectors": [SPL(c_, 20) for c_ in p["collectors"]],
                      "streets": [SPL(c_, 20) for c_ in p["streets"]]})

for ce in comm_out:
    ce["n_phases"] = len(ce["phases"])
    ce["n_houses"] = sum(ph["n_houses"] for ph in ce["phases"])
    ce["n_buildings"] = sum(ph["n_buildings"] for ph in ce["phases"])
    ce["styles"] = sorted({ph["style"] for ph in ce["phases"]})
    ce["era_counts"] = {str(e): sum(1 for ph in ce["phases"] if ph["era"] == e) for e in sorted({ph["era"] for ph in ce["phases"]})}
    ce["centroid"] = P(centroid(comm_polys[ce["name"]]))

ponds = []
for ce in comm_out:
    for i, ph in enumerate(ce["phases"]):
        if "pond" in ph:
            ponds.append({"community": ce["name"], "phase": i, "at": ph["pond"]})

shops = [{"pts": PL(sh), "era": None, "kind": "commercial", "src": "SHOPS"} for sh in A5.SHOPS]
for s in A5.SUBDIVS:
    if s.get("kind") == "commercial" and "pts" in s and s["pts"] not in A5.SHOPS:
        shops.append({"pts": PL(s["pts"]), "era": s["era"], "kind": "commercial", "src": "big-box/strip"})
schools = [{"pts": PL(sc), "era": 5} for sc in A5.SCHOOLS]
farms = [{"pts": PL(f), "era": 5} for f in A5.FARMS]

# ---------------------------------------------------------------- totals
totals = {
    "houses_A5": A5.HOUSES,
    "apartment_buildings_A5": A5.APTS,
    "houses_in_phases": sum(ph["n_houses"] for ce in comm_out for ph in ce["phases"]) + sum(a["n_houses"] for a in apt_sites),
    "buildings_in_phases": sum(ph["n_buildings"] for ce in comm_out for ph in ce["phases"]) + sum(a["n_buildings"] for a in apt_sites),
    "per_community": {ce["name"]: {"houses": ce["n_houses"], "apartment_buildings": ce["n_buildings"]} for ce in comm_out},
    "standalone_apartment_sites": {str(a["seed"]): {"buildings": a["n_buildings"], "houses": a["n_houses"]} for a in apt_sites},
    "unmatched_phases": unmatched,
}

data = {
    "units": "m, +x east, +z south (sketch km x1000)",
    "source": "a5_valley.py",
    "water": water,
    "bluff": PL(A2.BLUFF),
    "terrain": terrain,
    "lines": lines,
    "marks": marks,
    "labels": labels,
    "patches": patches,
    "communities": comm_out,
    "apartment_sites": apt_sites,
    "schools": schools,
    "shops": shops,
    "farms": farms,
    "ponds": ponds,
    "totals": totals,
}

with open(OUT, "w") as f:
    json.dump(data, f, sort_keys=True, indent=1)
    f.write("\n")
print("wrote", OUT, os.path.getsize(OUT), "bytes")
