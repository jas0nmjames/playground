"""Write spec-v2's JSON from the frozen spec-v1.1 JSON and A5 (decision 3.39).

    python3 screenshots/spec-v2/src/build_spec_v2.py

Reads  reference/medianville-city-plan-spec-v1.1.json (frozen) and the A5 sketch's community outlines.
Writes reference/medianville-city-plan-spec.json (spec-v2).

This is an authoring aid, run once by hand: the spec's JSON is the source the plan generator reads, and this script only
records how its new geometry was derived. It needs shapely and numpy (not the plan's tools). Deterministic: numpy's
seeded generator for the phase seeds, nothing else random. Coordinates in metres, +x east, +z south.
"""
import copy
import json
import math
import os
import re

import numpy as np
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
V11 = os.path.join(ROOT, "reference", "medianville-city-plan-spec-v1.1.json")
OUT = os.path.join(ROOT, "reference", "medianville-city-plan-spec.json")
MILE = 1609.344

S = json.load(open(V11, encoding="utf-8"))
V = copy.deepcopy(S)


def R(pts, q=1):
    return [[int(round(x / q) * q), int(round(z / q) * q)] for x, z in pts]


def poly_pts(p, tol=6.0, q=1):
    """A shapely polygon's exterior as a closed-free list, simplified, rounded."""
    p = p.simplify(tol, preserve_topology=True)
    c = list(p.exterior.coords)[:-1]
    # start at the north-west-most vertex, counter-clockwise in (x, -z) is clockwise here: keep shapely's order
    return R(c, q)


def largest(g):
    if g.is_empty:
        return None
    if isinstance(g, Polygon):
        return g
    return max(getattr(g, "geoms", []), key=lambda q: q.area, default=None)


# ----------------------------------------------------------------- geography
GEO = {g["id"]: g for g in V["geography"]}

# Ash River: spec-v1.1 east of x -2700 (A5 is within ~170 m there); A5's meander west of Downtown to x -7000
river = GEO["ash-river"]["pts"]
east = [p for p in river if p[0] > -2700]
west = [p for p in river if p[0] < -7000]
GEO["ash-river"]["pts"] = east + [[-2700, 50], [-3300, 450], [-4200, 550], [-5000, 300], [-5800, 600], [-7000, 950]] + west
GEO["ash-river"]["source"] = "lab line 486; west of Downtown (x −2700…−7000) A5's meander (spec-v2)"

# freight rail: spec-v1.1 through Downtown; west of x -1000 A5's line, rejoining spec-v1.1 at (-6500, 1250)
rail = GEO["freight-rail"]["pts"]
GEO["freight-rail"]["pts"] = [p for p in rail if p[0] >= -1000] + [[-2500, 720], [-3800, 1000], [-5200, 1000]] + [p for p in rail if p[0] <= -6500]
GEO["freight-rail"]["source"] = "lab line 488; west of x −1000 A5's line, clear of the new meander (spec-v2)"

GEO["cutler-run"]["pts"] = [[-200, 8600], [-700, 7400], [-1000, 6200], [-1000, 5200], [-1350, 4000], [-1300, 3000], [-1550, 2000],
                            [-1450, 1050], [-1750, 300], [-1850, -230]]
GEO["cutler-run"]["source"] = "lab line 487; upstream of z 1050 A5's course, rising at about (−200, 8600) (spec-v2)"
GEO["cutler-run"]["note"] = ("rises in the south communities, runs north between Southgate and Millrace, its floodplain left unbuilt, "
                             "and enters the Ash River west of Downtown")
GEO["cutler-run"]["greenbelt_m"] = 75

SPUR = [[4400, 2900], [4260, 2450], [4099, 2038], [3650, 1600], [3050, 1210], [2450, 960], [1950, 840], [1650, 790]]
GEO["interstate-spur"]["pts"] = SPUR
GEO["interstate-spur"]["source"] = "lab line 491; spec-v2 moves its east half with A5 and with Larkin (decision 3.40)"
GEO["interstate-spur"]["note"] = ("leaves the interstate at about z 2900 (the first point snaps to the smoothed interstate), crosses Larkin "
                                  "Avenue at Ninth Street (4099, 2038), dead-ending it, and runs north-west through Garfield Park, splitting it, "
                                  "over Brannock Run to Exit 4 at Downtown's east edge (1650, 790)")

NEW_GEO = []
CREEKS = [
    ("brannock-run", "Brannock Run", 7, [[1650, 3550], [1720, 2900], [1760, 2400], [1800, 1950], [1950, 1450], [2050, 950], [2120, 450], [2250, -320]],
     "new in spec-v2 (decision 3.40): rises south of Garfield Park and runs north past Larkin Avenue's west end, where its floodplain is, "
     "along Downtown's east edge, under the rail and into the Ash River"),
    ("yoder-branch", "Yoder Branch", 6, [[2300, 8600], [1400, 7600], [500, 6900], [-300, 6000], [-1000, 5500]], "A5; into Cutler Run"),
    ("fox-branch", "Fox Branch", 6, [[-4600, 8600], [-3800, 7700], [-2900, 6600], [-2000, 5900], [-1150, 4900]], "A5; into Cutler Run, past Fox Hollow"),
    ("prairie-run", "Prairie Run", 5, [[-6600, 5600], [-5200, 6200], [-3900, 6000], [-2900, 6600]], "A5; into Fox Branch"),
    ("shale-run", "Shale Run", 6, [[1800, 3900], [2300, 4600], [2900, 5300], [3400, 6100], [3900, 7200], [4400, 8600]],
     "A5's Stone Creek, renamed by the name check (a Stone Creek subdivision near Fayetteville, Georgia); flows south"),
    ("clabber-branch", "Clabber Branch", 6, [[6400, 8600], [6100, 7200], [5900, 5950]], "A5; feeds Weller Reservoir from the south"),
    ("weller-creek", "Weller Creek", 7, [[5900, 5950], [7000, 5000], [7900, 3600], [8300, 2000], [8500, 300], [8700, -1100]],
     "A5; dammed for Weller Reservoir, then north past the airfield into the Ash River"),
    ("kettle-creek", "Kettle Creek", 7, [[2900, -5100], [2600, -4200], [2500, -3400], [2300, -2400], [2100, -1400], [2000, -330]],
     "A5; down off the uplands through the Kettle Creek tract into the Ash River opposite Downtown's east end"),
    ("kettle-creek-tributary", None, 5, [[4000, -5100], [3400, -4100], [2600, -3600]], "A5; an unnamed tributary of Kettle Creek"),
    ("sycamore-run", "Sycamore Run", 6, [[-1900, -5100], [-1650, -3700], [-1450, -2400], [-1450, -1200], [-1500, -320]],
     "A5, nudged 200 m west to clear Northside; down the bluff into the Ash River"),
]
for cid, name, hw, pts, note in CREEKS:
    NEW_GEO.append({"id": cid, "name": name, "kind": "creek", "half_width": hw, "greenbelt_m": 75, "smooth": "every 25 m", "pts": pts,
                    "source": "spec-v2 from A5 (screenshots/layout-exploration/05-a5-valley-city.svg)", "note": note})

RES = [[5550, 5750], [5850, 5600], [6200, 5700], [6300, 6050], [6050, 6300], [5700, 6250], [5500, 6000]]
NEW_GEO.append({"id": "weller-reservoir", "name": "Weller Reservoir", "kind": "reservoir", "polygon": RES, "shore_buffer_m": 40,
                "source": "spec-v2 from A5's lake", "note": "a water-supply reservoir on Weller Creek; Lakeshore sits round it. Scenery"})
BROOK_FLOOD = [[1580, 1450], [2000, 1450], [2000, 2700], [1880, 2950], [1600, 2950], [1620, 2250]]
NEW_GEO.append({"id": "brannock-run-floodplain", "name": "Brannock Run floodplain", "kind": "floodplain", "polygon": BROOK_FLOOD,
                "source": "spec-v2 (decision 3.40)", "note": "the 100-year floodplain at Larkin Avenue's west end: lawns and the creek's wooded strip; "
                "no building stands in it. Larkin Avenue's west end touches it"})
BLUFF = [[-6500, -1400], [-4500, -1600], [-2500, -1900], [-1200, -1850], [600, -2000], [1200, -2600], [3500, -2200], [5500, -1900], [8000, -2300], [12500, -3500]]
NEW_GEO.append({"id": "north-bluff", "name": None, "kind": "bluff", "pts": BLUFF, "rise_m": 38, "scale_m": 130,
                "source": "A5", "note": "the foot of the north uplands; the ground rises about 38 m across it (a logistic step of scale 130 m). Section roads from the north stop at its top"})

BLVD = {
    "founders-boulevard": ("Founders Boulevard", "sw", [[-4000, 6120], [-3100, 6350], [-2600, 6250], [-1900, 5950]]),
    "heritage-boulevard": ("Heritage Boulevard", "se", [[0, 5050], [800, 5200], [1500, 5050], [2300, 5350], [3100, 5450]]),
    "ridgeway-boulevard": ("Ridgeway Boulevard", "n", [[-1300, -3550], [-600, -3850], [600, -3700], [1800, -3950], [2900, -3600]]),
}
for bid, (name, com, pts) in BLVD.items():
    NEW_GEO.append({"id": bid, "name": name, "kind": "boulevard", "half_width": 14, "median_m": 6, "community": com, "pts": pts, "smooth": "every 40 m",
                    "source": "A5's boulevards", "note": "a divided four-lane collector through its community; phases back onto it or enter from it"})

def i_x(z):
    pts = GEO["interstate"]["pts"]
    for (x1, z1), (x2, z2) in zip(pts, pts[1:]):
        if min(z1, z2) <= z <= max(z1, z2):
            return x1 + (x2 - x1) * (z - z1) / (z2 - z1)

INTERCHANGES = [
    ("exit-county-rd-14", "County Rd 14", 3 * 1609, "diamond"), ("exit-county-rd-15", "County Rd 15", 4 * 1609, "diamond"),
    ("exit-county-rd-9", "County Rd 9", -2 * 1609, "diamond"), ("exit-hollow-parkway", "Hollow Parkway", 5300, "trumpet"),
    ("exit-i-361-spur", "I-361 Spur", 2900, "trumpet"), ("exit-ashford-road", "Ashford Road", -900, "diamond"),
]
NEW_GEO.append({"id": "interchanges", "kind": "interchanges", "source": "A5 (exits at the mile roads and the Parkway)",
                "rule": "a diamond is four ramps 420 m long, 60 m off the interstate's centre line, meeting the crossing road 180 m either side; "
                        "a trumpet is two ramps joining the crossing road on its own side. Ramps are 9 m wide, kind 'ramp'. The land the ramps enclose stays empty",
                "items": [{"id": i, "road": r, "at": [int(round(i_x(z))), int(z)], "form": f} for i, r, z, f in INTERCHANGES]})

NEW_GEO.append({"id": "terrain", "kind": "terrain", "source": "A5 (topo.py's Terrain, in metres)",
                "formula": "h = 200 + 7·min(d_river_km, 7) + 38 / (1 + exp(−(z_bluff(x) − z) / 130)) + Σ knolls a·exp(−r²/2σ²) − Σ creeks depth·exp(−d/width) − Σ basins a·exp(−r²/2σ²); d_river_km in km, everything else in m",
                "creek_valleys": {"depth_m": 8, "width_m": 300},
                "knolls": [[600, -3900, 10, 700], [3600, -3400, 8, 600], [-800, -4600, 7, 500], [-1500, 6700, 9, 600], [900, 5600, 8, 700], [-4300, 6900, 7, 600],
                           [2400, 7300, 7, 600], [300, 7900, 6, 600], [6800, 6900, 6, 600], [4900, 4600, 5, 500], [-3400, 5200, 6, 600]],
                "basins": [[5850, 5950, 12, 350]],
                "note": "build data: the plan may shade it or lift the ground by it; it moves no building. Knolls and basins are [x, z, height_m, sigma_m]"})

SEC = {"id": "section-roads", "kind": "section road rule", "source": "lab lines 731–734; spec-v2 from A5",
       "rule": ("The one-mile lines x = k·1609.344 and z = k·1609.344 over D6's box. As in spec-v1.1 they are cut where a 200 m cell is urban "
                "(D1, D2, D4, D5, the airfield and Weller Reservoir), but not in D3: inside an outer-suburb community a mile line is that community's arterial "
                "(16 m, named in section 5), and the phases stop at it. North–south lines never bridge the Ash River. Near the city (x −6000…9500), south of it a line runs north only "
                "to the first of the State Road, the rail or 150 m from the river, and north of it south only to the top of the north bluff; out in the country "
                "a line stops 150 m short of the river on each side, so the farms and the Route 9 crossroads keep their roads. "
                "The county roads into the outer suburbs stay, toll-free (decision 3.41)")}

V["geography"] = list(GEO.values()) + NEW_GEO + [SEC]

# ----------------------------------------------------------------- airfield
AF = V["airfield"]
AF["box"] = {"x0": 6200, "x1": 7500, "z0": 1250, "z1": 3450}
AF["runway"]["ends"] = [[6950, 1350], [6950, 3350]]
AF["terminal"]["at"] = [6420, 2350]
AF["hangars"] = "a row of five hangars south of the terminal, west of the runway, from about (6640, 2600) south every 85 m"
AF["road"] = "Airport Road leaves the Airport Road tract's east edge and runs east to the terminal at (6420, 2350)"
AF["spec_v2"] = "moved about 650 m north with A5 (runway x 6950, z 1350…3350); still east of the interstate, an annex of D2's Airport Road neighbourhood"

# ----------------------------------------------------------------- D2: six pieces
# each piece: an outline, and a lab grid (makeGrid's cx, cz, rot, nx, nz, bx 300, bz 84) whose blocks are kept when their centre is inside the outline
def grid_from_origin(x0, z0, rot, nx, nz, bx=300, bz=84):
    """origin = the north-west corner of block (0, 0); returns makeGrid's centre."""
    c, s = math.cos(rot), math.sin(rot)
    u, v = nx * bx / 2, nz * bz / 2
    return [round(x0 + u * c - v * s, 1), round(z0 + u * s + v * c, 1)]


FLOWERS = ["Clover", "Fern", "Primrose", "Violet", "Aster", "Daisy", "Iris", "Lilac", "Peony", "Tulip", "Zinnia", "Marigold", "Heather", "Bluebell",
           "Camellia", "Dahlia", "Gardenia", "Hyacinth", "Jasmine", "Lavender", "Lily", "Lotus", "Orchid", "Pansy", "Petunia", "Poppy", "Rosebud",
           "Snapdragon", "Sunflower", "Verbena", "Wisteria", "Azalea", "Begonia", "Carnation", "Cosmos", "Foxglove", "Goldenrod", "Hibiscus",
           "Holly", "Honeysuckle", "Ivy", "Juniper", "Laurelwood", "Morning Glory", "Myrtle", "Phlox", "Rosemary", "Saffron", "Sage", "Thyme",
           "Tansy", "Trillium", "Yarrow", "Mint", "Basil", "Fennel", "Chamomile", "Clematis", "Columbine", "Coral Bell", "Crocus", "Edelweiss",
           "Freesia", "Geranium", "Gladiola", "Hollyhock", "Lupine", "Magnolia Bloom", "Mimosa", "Nasturtium", "Oleander", "Periwinkle",
           "Plumeria", "Primula", "Ranunculus", "Rockrose", "Salvia", "Spirea", "Starflower", "Sweet Pea", "Violetta", "Windflower", "Woodbine"]
GEMS = ["Agate", "Amber", "Beryl", "Coral", "Garnet", "Jasper", "Jade", "Onyx", "Opal", "Pearl", "Quartz", "Ruby", "Topaz", "Sapphire", "Emerald",
        "Crystal", "Diamond", "Turquoise", "Amethyst", "Citrine", "Garnet Hill"]
SKY = ["Skyline", "Horizon", "Starlight", "Moonbeam", "Sunrise", "Sundown", "Rainbow", "Twilight", "Daybreak", "Westwind", "Northwind",
       "Breeze", "Cloud", "Meteor", "Comet", "Aurora", "Sunbeam", "Starfire", "Skyview", "Skylark Way"]
V1_STREETS = set(open(os.path.join(HERE, "v1_street_names.txt"), encoding="utf-8").read().split("\n")) if os.path.exists(os.path.join(HERE, "v1_street_names.txt")) else set()
_base = lambda n: re.sub(r"\s+(Street|Avenue|Road|Drive|Lane|Court|Circle|Trail|Way|Parkway|Place|Boulevard)$", "", n)
TAKEN = {_base(n) for n in V1_STREETS if not n.startswith(("D2",))}
ROOTS = ["Fair", "Glen", "Brook", "Sunny", "Green", "Shady", "Rose", "Bell", "Lake", "Spring", "Clear", "Silver", "Golden", "Cherry", "Apple",
         "Plum", "Pear", "Peach", "Lemon", "Briar", "Moss", "Fern", "Stone", "Holly", "Wren", "Robin", "Dove", "Bramblewood", "Kings", "Queens"]
SUFF = ["wood", "dale", "view", "field", "haven", "mont", "side", "croft"]
COMPOUND = [r + s for s in SUFF for r in ROOTS if not r.endswith("wood")]
POOL = iter([n for n in FLOWERS + GEMS + SKY + COMPOUND
             if n not in ("Juniper", "Holly", "Ivy", "Sage", "Thyme", "Mint", "Basil", "Fennel", "Magnolia Bloom", "Garnet Hill", "Skylark Way", "Laurelwood")
             and n not in TAKEN])


def names(fixed, n, pool, suffix="Street"):
    out = []
    for k in range(n):
        if k in fixed:
            out.append(fixed[k])
        else:
            out.append(f"{next(pool)} {suffix}")
    return out


PIECES = []
# Garfield Park: Larkin Avenue (row line 22) from Brannock Run (line i0, x≈2000) east to Ninth Street (i7, x≈4099); the Works at its north end
GP_OUT = [[2260, 150], [3350, 80], [3620, 500], [4040, 940], [4140, 1700], [4130, 2250], [3300, 2520], [2250, 2470], [2010, 2180], [2010, 1450],
          [2180, 950], [2270, 520]]
gp_rot, gp_x0 = 0.03, 2000
# Larkin Avenue (ew line j 22) passes (2000, 1975): origin z = 1975 - 22·84·cos(rot) (and x shifts by sin)
c, s = math.cos(gp_rot), math.sin(gp_rot)
gp_origin = (gp_x0 + 22 * 84 * s, 1975 - 22 * 84 * c)
GP_NS = ["Linden Avenue", "Birch Street", "Garfield Avenue", "Hazel Street", "Maplewood Avenue", "Rowan Street", "Aspen Street", "Ninth Street"]
GP_EW = names({0: "Rail Street", 2: "Works Street", 3: "Kettle Street", 6: "Foundry Lane Avenue", 10: "Garfield Park Avenue", 14: "Center Avenue",
               18: "Spur Avenue", 22: "Larkin Avenue", 23: "Juniper Street", 26: "Clearview Avenue", 29: "Cutler Road"}, 30, POOL)
GP_EW[6] = "Ironworks Avenue"; GP_EW[14] = "Midway Avenue"; GP_EW[18] = "Overpass Avenue"; GP_EW[29] = "Brannock Road"
PIECES.append(dict(id="garfield-park", neighbourhood="Garfield Park", era="1946–1958; the Works from 1922; cut by the spur 1961",
                   outline=GP_OUT, origin=gp_origin, rot=gp_rot, nx=7, nz=29, art_i="i % 2 == 0 or i == 7", art_j="(j - 22) % 4 == 0",
                   ns=GP_NS, ew=GP_EW,
                   note="Larkin's tract. Larkin Avenue is ew line j22, from line i0 at Brannock Run's floodplain east to Ninth Street (i7), 2.1 km, "
                        "where the spur dead-ends it. Juniper Street (j23) backs onto it. The Works site, warehouses since 1983, is the tract's north end "
                        "(blocks with centre z < 560, by the rail). The spur crosses the tract from Larkin at Ninth north-west to Exit 4"))
# the other five, from A5's patches (sketch km ×1000), shrunk about their centroids by 0.86 (A5 drew 44% more room than D2 needs)
A5P = {
    "millrace": ("Millrace", 0.12, [(-1.7, 1.05), (-2.5, 1.25), (-3.5, 1.6), (-3.75, 2.2), (-2.9, 2.5), (-2.0, 2.2), (-1.75, 1.7)],
                 "1948–1960; west of Cutler Run's floodplain, south of the State Road", "Millrace Road"),
    "kettle-creek": ("Kettle Creek", -0.08, [(1.6, -1.0), (2.9, -0.95), (3.35, -1.7), (2.85, -2.3), (1.7, -2.3), (1.35, -1.6)],
                     "1950–1963; on the north bank, either side of Kettle Creek below the bluff", "Kettle Creek Avenue"),
    "eastgate": ("Eastgate", 0.15, [(4.7, -0.05), (6.0, -0.3), (6.35, 0.45), (5.3, 0.95), (4.7, 0.6)],
                 "1955–1963; beyond the interstate, south of the rail", "Eastgate Avenue"),
    "southgate": ("Southgate", 0.0, [(0.35, 2.0), (1.35, 1.9), (1.5, 3.0), (1.15, 3.65), (0.45, 3.45)],
                  "1950–1962; up the south road from Downtown, between the two floodplains", "Southgate Avenue"),
    "airport-road": ("Airport Road", 0.03, [(4.7, 1.3), (5.9, 1.2), (6.1, 2.4), (4.8, 2.55)],
                     "1952–1963; beyond the interstate, by the airfield", "Airport Road"),
}
SHRINK = 0.86
for pid, (nb, rot, pts, era, main) in A5P.items():
    poly = Polygon([(x * 1000, z * 1000) for x, z in pts])
    cx, cz = poly.centroid.x, poly.centroid.y
    out = [[cx + (x * 1000 - cx) * SHRINK, cz + (z * 1000 - cz) * SHRINK] for x, z in pts]
    P = Polygon(out)
    # the grid: axis-aligned in the piece's turned frame, covering the outline with one block to spare
    cr, sr = math.cos(rot), math.sin(rot)
    us = [(x - cx) * cr + (z - cz) * sr for x, z in out]; vs = [-(x - cx) * sr + (z - cz) * cr for x, z in out]
    nx = int(math.ceil((max(us) - min(us)) / 300)) + 1; nz = int(math.ceil((max(vs) - min(vs)) / 84)) + 1
    u0, v0 = min(us) - 150, min(vs) - 42
    ox, oz = cx + u0 * cr - v0 * sr, cz + u0 * sr + v0 * cr
    ns = names({0: main} if main.endswith("Road") and pid != "airport-road" else {}, nx + 1, POOL, "Street")
    ew = names({}, nz + 1, POOL, "Street")
    mid = nz // 2 - (nz // 2) % 4
    ew[mid] = main if not main.endswith("Road") else ew[mid]
    if pid == "airport-road":
        ns[-1] = "Airport Road"
    PIECES.append(dict(id=pid, neighbourhood=nb, era=era, outline=R(out, 10), origin=(ox, oz), rot=rot, nx=nx, nz=nz,
                       art_i="i % 2 == 0", art_j="j % 4 == 0", ns=ns, ew=ew, note=""))

d2_pieces = []
for p in PIECES:
    cxz = grid_from_origin(p["origin"][0], p["origin"][1], p["rot"], p["nx"], p["nz"])
    d2_pieces.append({
        "id": p["id"], "neighbourhood": p["neighbourhood"], "era": p["era"], "outline": R(p["outline"], 10),
        "form": {"kind": "grid", "cx": cxz[0], "cz": cxz[1], "rot": p["rot"], "nx": p["nx"], "nz": p["nz"], "bx": 300, "bz": 84, "sw": 12, "aw": 18,
                 "art_i": p["art_i"], "art_j": p["art_j"], "keep": "a block is kept when its centre is inside the outline and clear of water, rail and highways"},
        "streets": {"north_south_by_i": {str(i): n for i, n in enumerate(p["ns"])}, "east_west_by_j": {str(j): n for j, n in enumerate(p["ew"])}},
        **({"note": p["note"]} if p["note"] else {}),
    })
D2 = V["districts"]["D2"]
D2["position"] = ("Six postwar tracts round Downtown, each on its own grid angle (A5): Garfield Park (Larkin) east of Downtown between Brannock Run and the "
                  "interstate, Millrace west across Cutler Run, Kettle Creek on the north bank, Southgate up the south road, and Eastgate and Airport Road "
                  "beyond the interstate. The spur splits Garfield Park. The airfield is an annex of Airport Road")
D2["centre"] = [2950, 1450]
D2["form"] = {"kind": "pieces", "pieces": d2_pieces,
              "fill": "as spec-v1.1 (houses on 16 m lots, setback 6 m; shops, churches, schools and nursing homes on the avenues; 12–24-unit apartments on the rows "
                      "backing onto them), filled block by block nearest Downtown's centre (300, 480) first, Garfield Park's blocks east of the spur early, "
                      "until the district's households are housed; blocks left over stay fields",
              "lots": "house lot 16 m; apartments 36–40 m frontage", "source": "spec-v2 from A5 (decision 3.39); grids as spec-v1.1's (lab lines 613–635)"}
D2["corners"] = None
D2["outline"] = [p["outline"] for p in d2_pieces]
V["neighbourhoods"]["D2"] = {p["neighbourhood"]: f"the {p['id']} tract (districts.D2.form.pieces)" + (", and the airfield annex" if p["id"] == "airport-road" else "")
                             for p in d2_pieces}
V["neighbourhoods"]["D2"]["order"] = "a block takes its tract's neighbourhood"

# ----------------------------------------------------------------- D3: four communities of phases
COM = {
    # A5's polygons (sketch km), its anchors, and the scale used here (A5 drew 0.6–0.7; spec-v2 widens so the houses fit: decision in section 9)
    "sw": ([(-4.83, 5.0), (-3.6, 4.95), (-2.6, 5.1), (-1.95, 5.35), (-1.45, 5.6), (-1.2, 6.3), (-1.25, 7.0), (-1.0, 7.6), (-1.61, 8.05), (-2.8, 8.1),
            (-3.6, 7.95), (-4.83, 8.05)], (-1.6, 6.6), 0.76, ["loops", "loops", "courts", "courts", "rows", "estates", "loops", "courts"], 41),
    "se": ([(-0.1, 4.0), (1.0, 3.95), (2.0, 3.9), (2.9, 4.3), (3.5, 4.75), (3.3, 5.25), (2.5, 5.55), (1.7, 6.1), (1.65, 6.9), (1.9, 7.6), (1.2, 8.05),
            (0.2, 7.9), (-0.1, 7.2), (0.1, 6.5), (-0.3, 5.6)], (1.0, 4.6), 0.76, ["rows", "rows", "loops", "courts", "courts", "estates", "rows", "loops"], 42),
    "n": ([(-1.8, -4.95), (-0.5, -5.0), (1.0, -4.95), (2.4, -5.0), (3.7, -4.6), (3.8, -3.6), (3.4, -2.75), (2.6, -2.65), (1.4, -2.5), (0.3, -2.45),
           (-0.8, -2.6), (-1.7, -2.9), (-2.0, -3.8)], (0.6, -3.0), 0.66, ["estates", "courts", "courts", "loops", "rows", "loops"], 43),
    "lake": ([(4.7, 4.6), (5.6, 4.4), (6.6, 4.7), (7.3, 5.4), (7.2, 6.6), (6.4, 7.2), (5.3, 7.1), (4.7, 6.3)], (5.8, 5.9), 0.8, ["estates", "courts", "loops", "courts"], 44),
}
ERA_SPLIT = {"sw": 0.7, "se": 0.75, "n": 0.8, "lake": 0.5}
COM_NAME = {"sw": "Fox Branch community", "se": "Stonebridge community", "n": "the north uplands community", "lake": "Lakeshore"}

def tok(pts):
    return Polygon([(x * 1000, z * 1000) for x, z in pts])

def lines_pts(g):
    return [list(g.coords)]

geo2 = {g["id"]: g for g in V["geography"] if "pts" in g}
def line(id_):
    return LineString(geo2[id_]["pts"])

water = []
for g in V["geography"]:
    if g.get("kind") == "creek":
        water.append(LineString(g["pts"]).buffer(g["half_width"] + g.get("greenbelt_m", 75)))
GREEN = unary_union(water)
PARKWAY = line("hollow-parkway").buffer(18 + 45)
INTER = line("interstate").buffer(30 + 90)
RESV = Polygon(RES).buffer(40 + 60)
BLV = unary_union([LineString(g["pts"]).buffer(14 + 25) for g in V["geography"] if g.get("kind") == "boulevard"])
SPURB = line("interstate-spur").buffer(26 + 60)
D2U = unary_union([Polygon(p["outline"]).buffer(120) for p in d2_pieces])
BLUFFB = LineString(BLUFF).buffer(120)
MILES = []
for k in range(-6, 9):
    MILES.append(LineString([(k * MILE, -6000), (k * MILE, 10000)]))
    MILES.append(LineString([(-8000, k * MILE), (10000, k * MILE)]))
MILEB = unary_union([m.buffer(8 + 30) for m in MILES])

def rect(x0, z0, x1, z1):
    return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]

FOX = [[-2470, 6470], [-1690, 6470], [-1690, 6985], [-2470, 7200]]
SITES = {
    # id: (kind, community, neighbourhood, outline, note)
    "fox-hollow-school": ("school", "sw", "Fox Hollow", [[-2790, 7040], [-2510, 7040], [-2510, 7245], [-2790, 7290]],
                          "Fox Hollow's elementary school (O1092): fronts Hollow Parkway on its north side, with no sidewalk along the frontage"),
    "hollow-commons": ("commons", "sw", "Fox Hollow", [[-2300, 7300], [-1720, 7140], [-1720, 7330], [-2300, 7490]],
                       "Hollow Commons (2001): seven strip bays on the Parkway's south side, facing it across a parking lot"),
    "stonebridge-school": ("school", "se", "Stonebridge", rect(400, 5300, 850, 5650), "A5's school"),
    "uplands-school": ("school", "n", "Sycamore Ridge", rect(-550, -4450, -200, -4150), "A5's school"),
    "lakeshore-school": ("school", "lake", "Lakeshore", rect(5400, 4750, 5700, 5000), "A5's school"),
    "stonebridge-town-center": ("town_centre", "se", "Stonebridge", rect(1450, 4720, 1950, 5000), "a town centre on Heritage Boulevard: shops, offices, a church"),
    "stonebridge-east-center": ("town_centre", "se", "Stonebridge", rect(3300, 4850, 3850, 5200), "shops and offices by the Parkway exit"),
    "corner-prairie": ("corner_strip", "sw", "Prairie Crossing", rect(-3200, 6460, -3020, 6600), "a gas-and-strip corner"),
    "corner-fox-branch": ("corner_strip", "sw", "Fox Hollow", rect(-1590, 4850, -1430, 4980), "a gas-and-strip corner"),
    "corner-uplands-west": ("corner_strip", "n", "Sycamore Ridge", rect(20, -3200, 200, -3060), "a gas-and-strip corner"),
    "corner-uplands-east": ("corner_strip", "n", "Willow Bend", rect(1630, -3200, 1800, -3080), "a gas-and-strip corner"),
    "corner-lakeshore": ("corner_strip", "lake", "Lakeshore", rect(4850, 4850, 5050, 5000), "a gas-and-strip corner"),
    "exit-cluster-south": ("exit_cluster", "lake", "Lakeshore", rect(4500, 6300, 5050, 6600), "big boxes at the County Rd 15 exit"),
    "exit-cluster-north": ("exit_cluster", "n", "Willow Bend", rect(4750, -3450, 5250, -3150), "big boxes at the County Rd 9 exit"),
    "garden-apartments-east": ("apartments", "se", "Stonebridge", rect(3050, 4250, 3500, 4620), "garden apartments by the interstate"),
    "garden-apartments-commons": ("apartments", "sw", "Fox Hollow", rect(-1570, 7380, -1250, 7700), "garden apartments behind Hollow Commons"),
    "wexford-commons": ("assisted_living", "se", "Stonebridge", rect(2000, 4700, 2200, 4860), "Wexford Commons Senior Living (O0560), one building, 80 units"),
}
FARMS = {"holdout-farm-south": rect(800, 6440, 1610, 7240), "holdout-farm-north": rect(-1610, -4830, -800, -4020),
         "holdout-farm-west": rect(-3600, 5050, -2900, 5630)}
HOLES = unary_union([Polygon(s[3]).buffer(25) for s in SITES.values()] + [Polygon(f).buffer(25) for f in FARMS.values()] + [Polygon(FOX).buffer(30)])

DENS = {"rows": 790, "loops": 880, "courts": 660, "estates": 290}  # houses per km² of phase, as the A5 sketch measured them
STYLES = {
    "rows": {"lot_m": [22, 26], "setback_m": [8, 10], "street_spacing_m": [80, 92], "bend_m": [20, 90], "fan_deg": [0, 14], "cross_street_every_m": [380, 520],
             "street_width_m": 10, "about": "Levittown's banana rows: 6–10 parallel streets that bend together and may fan, cross streets every 400–500 m"},
    "loops": {"lot_m": [21, 24], "setback_m": [8, 10], "street_spacing_m": [78, 88], "bend_m": [10, 50], "fan_deg": [0, 8], "court_len_m": [90, 160],
              "street_width_m": 10, "about": "2000s: rows paired into long loops, courts at the loose ends"},
    "courts": {"lot_m": [24, 28], "setback_m": [9, 11], "street_spacing_m": [86, 96], "bend_m": [30, 120], "fan_deg": [0, 0], "court_len_m": [100, 180], "bulb_r_m": 30,
               "street_width_m": 10, "about": "1990s: a curving collector with cul-de-sacs both sides, bulbs of 7 pie lots"},
    "estates": {"lot_m": [40, 50], "setback_m": [14, 20], "street_spacing_m": [120, 140], "bend_m": [40, 160], "fan_deg": [0, 0], "court_len_m": [140, 240], "bulb_r_m": 38,
                "street_width_m": 9, "about": "big lots on long courts"},
    "apartments": {"building_m": [44, 16], "units_per_building": 24, "gap_m": 14, "street_width_m": 9,
                   "about": "garden apartments: 24-unit, three-storey buildings round parking courts off one ring drive"},
}

rng_all = {}
phases = []
fill_rank = []
com_out = []
for cid, (pts, anchor, f, styles, seed) in COM.items():
    ax, az = anchor[0] * 1000, anchor[1] * 1000
    P = tok(pts)
    P = Polygon([(ax + (x - ax) * f, az + (z - az) * f) for x, z in P.exterior.coords])
    P = P.difference(D2U).difference(BLUFFB if cid == "n" else Polygon()).difference(INTER).difference(SPURB)
    P = largest(P)
    com_out.append((cid, P))
    region = P.difference(GREEN).difference(PARKWAY).difference(RESV).difference(BLV).difference(HOLES).difference(MILEB)
    rng = np.random.default_rng(seed)
    pieces = [g for g in (region.geoms if hasattr(region, "geoms") else [region]) if g.area > 40000]
    pieces.sort(key=lambda g: (round(g.centroid.y), round(g.centroid.x)))
    cand = []
    for piece in pieces:
        k = max(1, int(round(piece.area / 330000)))
        # seeds by farthest-point sampling from a fixed lattice inside the piece
        minx, minz, maxx, maxz = piece.bounds
        lat = [(x, z) for x in np.arange(minx + 20, maxx, 40) for z in np.arange(minz + 20, maxz, 40) if piece.contains(Point(x, z))]
        if not lat:
            continue
        first = lat[int(rng.integers(len(lat)))]
        seeds = [first]
        while len(seeds) < k:
            d = [min(math.hypot(x - sx, z - sz) for sx, sz in seeds) for x, z in lat]
            seeds.append(lat[int(np.argmax(d))])
        for (sx, sz) in seeds:
            cell = piece
            for (tx, tz) in seeds:
                if (tx, tz) == (sx, sz):
                    continue
                mx, mz = (sx + tx) / 2, (sz + tz) / 2
                nx_, nz_ = tx - sx, tz - sz
                L = math.hypot(nx_, nz_)
                nx_, nz_ = nx_ / L, nz_ / L
                # half-plane on the seed's side: a big rectangle
                px, pz = -nz_, nx_
                hp = Polygon([(mx + px * 1e5, mz + pz * 1e5), (mx - px * 1e5, mz - pz * 1e5),
                              (mx - px * 1e5 - nx_ * 1e5, mz - pz * 1e5 - nz_ * 1e5), (mx + px * 1e5 - nx_ * 1e5, mz + pz * 1e5 - nz_ * 1e5)])
                cell = cell.intersection(hp)
            cell = largest(cell.buffer(-12).buffer(0))
            if cell is not None and cell.area > 40000:
                cand.append(cell)
    # styles: cycled through the community's list from a seeded start; ranks: nearer Downtown first
    order = sorted(range(len(cand)), key=lambda i: (math.hypot(cand[i].centroid.x - 300, cand[i].centroid.y - 480), i))
    start = int(rng.integers(len(styles)))
    for rank, i in enumerate(order):
        g = cand[i]
        style = styles[(start + rank) % len(styles)]
        frac = rank / max(1, len(order))
        built = 1991 + int(round(frac / ERA_SPLIT[cid] * 14)) if frac < ERA_SPLIT[cid] else 2006 + int(round((frac - ERA_SPLIT[cid]) / (1 - ERA_SPLIT[cid]) * 2))
        phases.append({"community": cid, "style": style, "year": min(built, 2008), "geom": g})

# Fox Hollow, the mapped phase: a loop with six courts, three named (decision: Fox Hollow Drive, Bramble Way, Thistle Court, Larkspur Court)
phases.append({"community": "sw", "style": "fox_hollow", "year": 1996, "geom": Polygon(FOX), "fixed": True})

def nb_of(cid, x, z):
    if cid == "sw":
        return "Prairie Crossing" if x < -2 * MILE else "Fox Hollow"
    if cid == "se":
        return "Stonebridge" if z < 5150 else "Highland Meadows"
    if cid == "n":
        return "Sycamore Ridge" if x < MILE else "Willow Bend"
    return "Lakeshore"

WORDS = ["Heights", "Landing", "Crossing", "Overlook", "Reserve", "Estates", "Orchard", "Green", "Point", "Terrace", "Village", "Walk", "Glen", "Crest",
         "Cove", "Grove", "Meadow", "Farms", "Hill", "Park", "Ridge", "Brook", "Bend", "Springs", "Fields", "Pointe", "Haven", "Square", "Run", "Hollow"]
count_nb = {}
count_words = {}
cap = 0
d3_phases = []
for k, ph in enumerate(sorted(phases, key=lambda p: (p["community"], p["year"], round(p["geom"].centroid.y), round(p["geom"].centroid.x)))):
    g = ph["geom"]
    x, z = g.centroid.x, g.centroid.y
    nb = nb_of(ph["community"], x, z)
    n = count_nb.get(nb, 0); count_nb[nb] = n + 1
    if ph.get("fixed"):
        name, pid = "Fox Hollow", "d3-fox-hollow"
        est = 170
    else:
        j = (n * 7 + len(nb)) % len(WORDS)
        used = count_words.setdefault(nb, set())
        while WORDS[j] in nb or WORDS[j] in used:  # never "Fox Hollow Hollow" or "Highland Meadows Meadow", never twice in a neighbourhood
            j = (j + 1) % len(WORDS)
        word = WORDS[j]; used.add(word)
        name, pid = f"{nb} {word}", f"d3-{ph['community']}-{k:02d}"
        est = int(g.area / 1e6 * DENS[ph["style"]])
    cap += est
    d3_phases.append({"id": pid, "name": name, "community": ph["community"], "neighbourhood": nb, "style": ph["style"], "year": ph["year"],
                      "outline": poly_pts(g, 8, 1), "area_m2": int(round(g.area, -2)), "houses_estimate": est})
# the fill order the generator follows: by year, then nearer Downtown
fo = sorted(d3_phases, key=lambda p: (p["year"], math.hypot(Polygon(p["outline"]).centroid.x - 300, Polygon(p["outline"]).centroid.y - 480), p["id"]))
for i, p in enumerate(fo):
    p["fill_order"] = i + 1
d3_phases.sort(key=lambda p: p["fill_order"])

D3 = V["districts"]["D3"]
D3["position"] = ("Four contiguous communities of phases on the old dairies (A5): the Fox Branch community (Prairie Crossing and Fox Hollow) and the "
                  "Stonebridge community (Stonebridge and Highland Meadows) south of the city, threaded by Hollow Parkway; the north uplands community "
                  "(Sycamore Ridge and Willow Bend) above the bluff across the river; and Lakeshore round Weller Reservoir east of the interstate")
D3["centre"] = [0, 6800]
D3["form"] = {
    "kind": "communities",
    "communities": [{"id": cid, "name": COM_NAME[cid], "outline": poly_pts(P, 10, 10)} for cid, P in com_out],
    "phase_styles": STYLES,
    "phases": d3_phases,
    "sites": [{"id": sid, "kind": s[0], "community": s[1], "neighbourhood": s[2], "outline": s[3], "note": s[4]} for sid, s in SITES.items()],
    "holdout_farms": [{"id": fid, "outline": f, "district": "D6", "note": "a dairy that didn't sell: farmhouse, barn and silo, a D6 farmstead inside the community"}
                      for fid, f in FARMS.items()],
    "rules": {
        "greenbelt": "no D3 building within a creek's half-width + 75 m (geography greenbelt_m), within 45 m of Hollow Parkway's edge (63 m of its centre line), within 100 m of Weller Reservoir, or within 120 m of the interstate",
        "mile_roads": "phases stop at the mile roads (x or z = k·1609.344): no phase street crosses one; phases enter from the mile roads, the boulevards or the Parkway's frontage roads",
        "fill": "phases are built in fill_order (by year, then nearer Downtown) until the district's houses and apartments are housed; a phase not reached stays a field",
        "houses": "each house fronts a phase street at its style's lot width and setback, inside its phase outline; plans from the fox era kit (no same plan and elevation within two lots)",
        "apartments": "the apartment queue (830 units, section 8) goes to the two garden-apartment sites in 24-unit buildings; renters beyond it rent houses (1,338 renters in all)",
        "places": "the district's 410 places stand in its sites: Hollow Commons, the town centres, the corner strips and the exit clusters, then along the boulevards and mile roads beside them, schools' family in the school sites",
    },
    "capacity_estimate": {"houses": cap, "needed_houses": D3["counts"]["households"] - V["addressing"]["apartment_queue"]["D3"],
                          "apartment_units_needed": V["addressing"]["apartment_queue"]["D3"]},
    "source": "spec-v2 from A5 (screenshots/layout-exploration/src/a5_valley.py, topo4.py): the communities widened from A5's 0.6–0.7 to 0.8–0.9 of their drawn size so the houses fit; phases partitioned by screenshots/spec-v2/src/build_spec_v2.py",
}
D3["outline"] = [c["outline"] for c in D3["form"]["communities"]]
V["neighbourhoods"]["D3"] = {nb: f"the phases of districts.D3.form.phases with neighbourhood '{nb}'" for nb in
                             ["Sycamore Ridge", "Willow Bend", "Stonebridge", "Lakeshore", "Prairie Crossing", "Fox Hollow", "Highland Meadows"]}
V["neighbourhoods"]["D3"]["order"] = ("Fox Branch community: west of x −3219 Prairie Crossing, else Fox Hollow; Stonebridge community: north of z 5150 Stonebridge, "
                                     "else Highland Meadows; north uplands: west of x 1609 Sycamore Ridge, else Willow Bend; Lakeshore")


# ----------------------------------------------------------------- landmarks, areas, lens attachments (section 4 and 6)
GPF = d2_pieces[0]["form"]
def gpW(u, v):
    c, s = math.cos(GPF["rot"]), math.sin(GPF["rot"])
    return [round(GPF["cx"] + u * c - v * s), round(GPF["cz"] + u * s + v * c)]
gU = lambda i: (i - GPF["nx"] / 2) * 300
gV = lambda j: (j - GPF["nz"] / 2) * 84
def gp_block(i, j):
    return gpW((gU(i) + gU(i + 1)) / 2, (gV(j) + gV(j + 1)) / 2)
def gp_rect(i0, i1, j0, j1):
    return [gpW(gU(i0), gV(j0)), gpW(gU(i1 + 1), gV(j0)), gpW(gU(i1 + 1), gV(j1 + 1)), gpW(gU(i0), gV(j1 + 1))]

LMS = {l["id"]: l for l in V["landmarks"]}
def upd(i, **kw):
    LMS[i].update(kw)
    LMS[i]["spec_v2"] = kw.pop("_why", "moved with A5 (decision 3.39)") if "_why" in kw else "moved with A5 (decision 3.39)"

upd("d2-water-tower", at={"note": "near Larkin Avenue, in Garfield Park (block i1 j21)", "xz": gp_block(1, 21)})
upd("d2-larkin-avenue", at={"line": [gpW(gU(0), gV(22)), gpW(gU(7), gV(22))],
                             "grid": "Garfield Park tract, east–west line j22, from Brannock Run's floodplain (line i0) east to Ninth Street (i7), about 2.1 km, dead-ended by the spur"})
works = Polygon(GP_OUT).intersection(box(0, 0, 9000, 560))
upd("d2-medianville-works-site", at={"grid": "Garfield Park blocks whose centre is north of z 560: the tract's north end, by the rail", "polygon": poly_pts(works, 5, 1),
                                      "street": "Works Street and Rail Street, at the north end of Garfield Park"})
upd("d2-old-medianville-savings", at={"grid": "Garfield Park block i4 j22", "xz": gp_block(4, 22), "street": "Larkin Avenue, on the row facing it"})
upd("d2-larkin-strip", at={"grid": "Garfield Park blocks i2–6 j21–22 (Larkin Avenue frontages)", "polygon": gp_rect(2, 6, 21, 22)})
upd("d2-larkin-drug-strip", at={"grid": "Garfield Park block i6 j22", "street": "Larkin Avenue at Ninth Street"})
upd("d2-larkin-methodist", at={"grid": "Garfield Park block i6 j21", "street": "Larkin Avenue at Ninth Street"})
upd("d2-route-6-stop", at={"grid": "Garfield Park block i6 j22"})
upd("d2-red-rated-blocks", at={"grid": "Garfield Park blocks i0–6 j20–27", "polygon": gp_rect(0, 6, 20, 27)})
upd("d2-maple-glen", at={"grid": "Garfield Park, an avenue row south of Larkin (blocks i1–2 j26)"})
upd("d2-airfield", at={"xz": [6420, 2350], "street": "Airport Road, east of the interstate", "box": [6200, 1250, 7500, 3450]})
upd("d2-kettle-creek-mhc", at={"grid": "the Kettle Creek tract, on the rows nearest Kettle Creek's east bank", "note": "120 pads and the office"})
old_fp = LMS.pop("d2-cutler-run-floodplain")
LMS["d2-brannock-run-floodplain"] = {"id": "d2-brannock-run-floodplain", "name": "Brannock Run floodplain", "district": "D2", "year": None,
                                     "at": {"polygon": BROOK_FLOOD, "note": "at Larkin Avenue's west end; Larkin's first blocks back onto it"},
                                     "kind": "area", "source": "blocks.json larkin E1; decision 3.40", "org": "scenery",
                                     "spec_v2": "replaces d2-cutler-run-floodplain: Larkin's floodplain is Brannock Run's in spec-v2 (decision 3.40)"}
fox = Polygon(FOX)
upd("d3-fox-hollow-pod", at={"phase": "d3-fox-hollow", "xz": [round(fox.centroid.x), round(fox.centroid.y)], "outline": FOX},
    kind="subdivision phase: the Fox Hollow Drive loop with six courts, among them Bramble Way, Thistle Court and Larkspur Court")
com = Polygon(SITES["hollow-commons"][3])
upd("d3-hollow-commons", at={"site": "hollow-commons", "xz": [round(com.centroid.x), round(com.centroid.y)], "street": "south side of Hollow Parkway, facing it"})
sch = Polygon(SITES["fox-hollow-school"][3])
upd("d3-elementary-school", at={"site": "fox-hollow-school", "xz": [round(sch.centroid.x), round(sch.centroid.y)],
                                "street": "Hollow Parkway frontage, north side, with no sidewalk along it"})
upd("d3-kettle-yoder-dairies", at={"phases": "d3-fox-hollow and the Fox Hollow phases beside it"})
upd("d3-stormwater-pond", at={"phase": "d3-fox-hollow"})
upd("d3-water-tower", at={"phase": "d3-fox-hollow"})
wx = Polygon(SITES["wexford-commons"][3])
upd("d3-wexford-commons", at={"site": "wexford-commons", "xz": [round(wx.centroid.x), round(wx.centroid.y)], "note": "Stonebridge, by the town centre"})
NEWLM = [
    ("d3-weller-reservoir", "Weller Reservoir", "D3", "reservoir", {"polygon": RES}, "scenery", "A5"),
    ("d3-stonebridge-school", "Stonebridge's elementary school", "D3", "school", {"site": "stonebridge-school"}, "assigned", "A5"),
    ("d3-uplands-school", "The uplands' elementary school", "D3", "school", {"site": "uplands-school"}, "assigned", "A5"),
    ("d3-lakeshore-school", "Lakeshore's elementary school", "D3", "school", {"site": "lakeshore-school"}, "assigned", "A5"),
    ("d3-stonebridge-town-center", "Stonebridge Town Center", "D3", "area: shops and offices on Heritage Boulevard", {"site": "stonebridge-town-center"}, "scenery", "A5"),
    ("d3-holdout-farms", "The dairies that didn't sell", "D6", "area: three farmsteads inside the communities", {"farms": list(FARMS)}, "scenery", "A5"),
]
for lid, name, d, kind, at, org, src in NEWLM:
    L = {"id": lid, "name": name, "district": d, "year": None, "at": at, "kind": kind, "source": src + "; new in spec-v2", "org": org}
    if org == "assigned":
        L["assign"] = {"family": "school", "buildings": 1, "candidates": [], "rule": "takes a run organization of this family in this district"}
    LMS[lid] = L
V["landmarks"] = list(LMS.values())

V["areas"]["d2-larkin-block"] = {"grid": "Garfield Park blocks i0–6 j21–23: Larkin Avenue from Brannock Run to Ninth Street, with Juniper Street",
                                 "polygon": gp_rect(0, 6, 21, 23)}
V["areas"]["d3-fox-hollow-pod"] = {"phase": "d3-fox-hollow: the Fox Hollow Drive loop and its six courts, with Hollow Commons across the Parkway", "polygon": FOX}

LA = V["lens_attachments"]
LA["larkin/E1"]["title"] = "Brannock Run floodplain"
LA["larkin/E1"]["attach"] = ["d2-brannock-run-floodplain"]
for k, v in LA.items():
    v["attach"] = ["d2-brannock-run-floodplain" if a == "d2-cutler-run-floodplain" else a for a in v["attach"]]

# ----------------------------------------------------------------- the Miniature (section 7)
MC = [  # id, row, col, district, x, y, w, h, role, neighbourhoods
    ("farms-nw", "north", "west", "D6", 0, 0, 6, 5, "farms", None),
    ("farms-n", "north", "centre-west", "D6", 6, 0, 4, 5, "farms", None),
    ("uplands", "north", "centre", "D3", 10, 0, 6, 4, "town: the north uplands community", ["Sycamore Ridge", "Willow Bend"]),
    ("farms-ne", "north", "east", "D6", 16, 0, 8, 4, "farms", None),
    ("dunmore", "middle", "west", "D5", 0, 5, 4, 6, "town", None),
    ("crossroads", "middle", "centre-west", "D6", 4, 5, 4, 6, "Route 9 Crossroads hamlet", None),
    ("millrace", "middle", "centre-west-2", "D2", 8, 6, 2, 4, "town: Millrace", ["Millrace"]),
    ("downtown", "middle", "centre", "D1", 10, 4, 5, 7, "town", None),
    ("kettle-creek", "middle", "centre-north", "D2", 15, 4, 2, 2, "town: Kettle Creek", ["Kettle Creek"]),
    ("garfield-park", "middle", "centre-east", "D2", 15, 6, 3, 4, "town: Garfield Park (Larkin)", ["Garfield Park"]),
    ("beyond-interstate", "middle", "east-2", "D2", 18, 4, 2, 6, "town: Eastgate and Airport Road", ["Eastgate", "Airport Road"]),
    ("ashford", "middle", "east", "D4", 20, 4, 4, 6, "town", None),
    ("southgate", "middle", "centre-south", "D2", 11, 11, 2, 2, "town: Southgate", ["Southgate"]),
    ("fox-branch", "south", "centre-west-2", "D3", 6, 13, 5, 5, "town: Prairie Crossing and Fox Hollow", ["Prairie Crossing", "Fox Hollow"]),
    ("stonebridge", "south", "centre", "D3", 11, 13, 5, 5, "town: Stonebridge and Highland Meadows", ["Stonebridge", "Highland Meadows"]),
    ("lakeshore", "south", "east-2", "D3", 17, 11, 4, 5, "town: Lakeshore", ["Lakeshore"]),
    ("farms-sw", "south", "west", "D6", 0, 11, 6, 7, "farms", None),
    ("farms-se", "south", "east", "D6", 21, 10, 3, 8, "farms", None),
]
cells = []
for cid, row, col, d, x, y, w, h, role, nbs in MC:
    c = {"id": cid, "row": row, "col": col, "district": d, "tiles": {"x": x, "y": y, "w": w, "h": h}, "role": role}
    if nbs:
        c["neighbourhoods"] = nbs
    cells.append(c)
M = V["miniature"]
M["cells"] = cells
M["board"]["column_widths"] = None
M["board"]["row_heights"] = None
M["board"]["layout"] = "spec-v2: free tile rectangles at A5's relative positions (cells[].tiles); no shared columns or rows"
M["diagram"] = [
    "y  0  farms (NW)   farms   | D3 north uplands |  farms (NE)",
    "y  4                       | D1 Downtown | Kettle Creek / Garfield Park | Eastgate, Airport Road | D4 Ashford",
    "y  5  D5 Dunmore | Crossroads | Millrace |",
    "y 11  farms (SW)        Southgate                 Lakeshore     farms (SE)",
    "y 13              D3 Fox Branch | D3 Stonebridge",
]
M["features"].update({
    "Ash River": "west to east across the board between the north uplands and Downtown, past Northside, on to D4",
    "Cutler Run": "from the Fox Branch community north between Millrace and Southgate into the river west of Downtown",
    "Brannock Run": "north between Southgate and Garfield Park, past Larkin Avenue's west end, into the river east of Downtown",
    "Interstate": "north–south between Garfield Park and the Eastgate–Airport Road cell, past Lakeshore's west side",
    "I-361 Spur": "from the interstate across Garfield Park (Larkin at Ninth) to Downtown's east edge",
    "Hollow Parkway": "from the interstate south-west between the two south communities, past Fox Hollow",
})
M["representatives"]["spec_v2"] = ("Counts unchanged. A district with several cells puts each representative in the cell that lists its neighbourhood, scaled within "
                                   "the bounding box of that cell's buildings; D6's farms and the crossroads as in spec-v1.1. The out-of-town tile stays at (0, 9), in D5's cell's west edge on the State Road")

# ----------------------------------------------------------------- streets (section 5)
ST = V["streets"]
ST["D2"] = {"by_piece": {p["id"]: p["streets"] for p in d2_pieces},
            "avenues": "each tract's art_i and art_j (form.pieces[].form), 18 m; others 12 m",
            "from_sources": ["Larkin Avenue (blocks.json, era kit)", "Juniper Street (era kit)", "Ninth Street (era kit)"],
            "rule": ("spec-v2: each tract names its own lines (districts.D2.form.pieces[].streets). Garfield Park keeps spec-v1.1's Larkin names; the other "
                     "tracts take plain flower, gem, sky and '-wood/-dale/-view' words from a pool, each base used once in the city")}
ST["D3"]["rule"] = ("spec-v2: a phase's streets are '<neighbourhood> <phase word> <Drive|Lane|Circle|Trail|Way>' for its main loop or collector and "
                    "'<adjective bird> Court' for its courts, as spec-v1.1's pods; rows-style phases name their parallel streets '<phase word> <ordinal word>' "
                    "(First to Tenth are not used: '<phase word> North/Middle/South Drive' etc.); the boulevards are Founders, Heritage and Ridgeway Boulevard; "
                    "a mile road inside a community is a D3 arterial named from arterials_x / arterials_z by its mile index; Fox Hollow keeps Fox Hollow Drive, "
                    "Bramble Way, Thistle Court and Larkspur Court")
ST["D3"]["arterials_x"] = {str(k): n for k, n in zip(range(-4, 5), ["Hayfield Road", "Crossing Road", "Dairy Road", "Yoder Road", "Bramble Road",
                                                                    "Stonebridge Road", "Highland Road", "Lakeshore Road", "Far East Road"])}
ST["D3"]["arterials_z"] = {"-3": "Upland Parkway", "-2": "Ridge Line Parkway", "3": "Stonebridge Parkway", "4": "Prairie Crossing Parkway", "5": "Meadows Parkway"}
ST["D3"]["arterials_note"] = "keys are mile indices k: the line x = k·1609.344 (arterials_x) or z = k·1609.344 (arterials_z), inside a D3 community only; outside it the same line is D6's County Rd / Township Rd"
ST["boulevards"] = {g["id"]: g["name"] for g in V["geography"] if g.get("kind") == "boulevard"}
ST["creeks"] = {g["id"]: g["name"] for g in V["geography"] if g.get("kind") == "creek"}

# ----------------------------------------------------------------- addressing (section 8)
AD = V["addressing"]
AD["spec_v2"] = {
    "unchanged": "the order key sha256(\"medianville-address-v1|\" + id), the stable fields read from the 19 zips, the apartment queue, the renter and owner rules, "
                 "group quarters, H-2A beds, mobile home parks, the place families and the pinned block households: only the buildings move",
    "d2": "each tract numbers its own grid as spec-v1.1's D2 did (rule 6), the tract's west and north lines being 100; neighbourhood = the tract's",
    "d3": "phases number along each street from its entrance (rule 6); neighbourhood = the phase's; renters in the queue take the garden apartments smallest household first, "
          "owners and the rest of the renters take houses",
    "stable": "addresses are drawn once over the union of the 43,521 household ids, so they are the same on every typed day and every day of the March month",
}

# ----------------------------------------------------------------- version
V["version"] = "spec-v2"
V["date"] = "2026-12-08"
V["changelog"] = [
    {"version": "spec-v2", "date": "2026-12-08",
     "changes": [
         "The city's shape follows A5, the valley city (decisions 3.20, 3.38, 3.39): Downtown, the inner suburbs and the outer suburbs are no longer stacked north to south",
         "Geography: the Ash River's meander west of Downtown, Cutler Run upstream, Brannock Run and nine more new creeks (eight named, one unnamed), the north bluff, Weller Reservoir, terrain as build data, the spur's east half, the runway 650 m north, three boulevards, six interchanges, and a section-road rule that keeps the county roads into the outer suburbs (decision 3.41)",
         "D2 as six tracts on their own grid angles; Larkin Avenue runs 2.1 km from Brannock Run, a new creek with a floodplain at its west end, east to Ninth Street (decision 3.40)",
         "D3 as four communities of phases with phase styles as parameters; Fox Hollow is a loop with six courts, three of them named; Sycamore Ridge and Willow Bend are in the north community across the river (decision 3.42)",
         "Landmarks moved or added: the Works, the Kettle Creek Mobile Home Community, Wexford Commons, the reservoir, schools, a town centre, corner strips and exit clusters; Brannock Run's floodplain replaces Cutler Run's",
         "The Miniature's 24 × 18 layout redrawn to A5's relative positions; representative counts unchanged",
         "Lens rewordings, smallest that make the text true of the new land (decision 3.43): larkin/E1, larkin/H3, the foxhollow summary and foxhollow/EC1",
         "Every count stays as spec-v1.1 has it",
     ]}] + (S["changelog"] if isinstance(S["changelog"], list) else [S["changelog"]])

D3["corners"] = None
D3["outline"] = [c["outline"] for c in D3["form"]["communities"]]

json.dump(V, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("D3 phases", len(d3_phases), "capacity estimate", cap, "needed", D3["form"]["capacity_estimate"]["needed_houses"])
for c in ["sw", "se", "n", "lake"]:
    ps = [p for p in d3_phases if p["community"] == c]
    print(c, len(ps), sum(p["houses_estimate"] for p in ps), sorted({p["neighbourhood"] for p in ps}))
print("D2 pieces", [(p["id"], p["form"]["nx"], p["form"]["nz"], round(Polygon(p["outline"]).area / 1e6, 2)) for p in d2_pieces])
