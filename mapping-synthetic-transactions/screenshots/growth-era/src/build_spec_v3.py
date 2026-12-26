#!/usr/bin/env python3
"""Build spec-v3 (the 1965-90 growth era and the reshaped inner suburbs) from spec-v2.

    python3 screenshots/growth-era/src/build_spec_v3.py

Reads reference/medianville-city-plan-spec-v2.json and writes reference/medianville-city-plan-spec.json. Needs shapely, only to cut
Garfield Park's outline along the spur. Jason's picks (Dec 26, 2026): about 3,000 homes move once and the inner suburbs are reshaped
in the same version; map layout B, along the roads; building colors B, fifty years on. tools/city_plan.mjs reads the result.
"""
import itertools
import json
import math
import os

from shapely.geometry import LineString, Polygon
from shapely.ops import split

HERE = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(HERE, "..", "..", "..", "reference")
S = json.load(open(os.path.join(REF, "medianville-city-plan-spec-v2.json"), encoding="utf-8"))
D2, D3 = S["districts"]["D2"], S["districts"]["D3"]
GEO = {g["id"]: g for g in S["geography"]}
RP = lambda p: [[round(x, 1), round(z, 1)] for x, z in p]
ring = lambda g: RP(list(g.exterior.coords)[:-1])

# ---------- the inner suburbs ----------
old = {p["id"]: p for p in D2["form"]["pieces"]}
gf = old["garfield-park"]["form"]
c, s = math.cos(gf["rot"]), math.sin(gf["rot"])
W = lambda i, j, du=0, dv=0: (lambda u, v: (gf["cx"] + u * c - v * s, gf["cz"] + u * s + v * c))((i - gf["nx"] / 2) * gf["bx"] + du, (j - gf["nz"] / 2) * gf["bz"] + dv)
LARKIN = [W(0, 21, -10, -10), W(7, 21, 10, -10), W(7, 24, 10, 10), W(0, 24, -10, 10)]
garfield = Polygon([(2185, 45), (4205, -128), (4240, 500), (4290, 1100), (4335, 1700), (4300, 2330), (4100, 2330), (4100, 1880), (2010, 1880), (2010, 1450), (2180, 950)])


def smooth(pts, n=12):
    out = []
    for k in range(len(pts) - 1):
        p0 = pts[max(0, k - 1)]; p1 = pts[k]; p2 = pts[k + 1]; p3 = pts[min(len(pts) - 1, k + 2)]
        for t in range(n):
            t /= n
            out.append(tuple(0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t ** 3) for a in (0, 1)))
    return out + [tuple(pts[-1])]


line = LineString(smooth(GEO["interstate-spur"]["pts"]))
north, south = sorted(sorted(split(garfield, line).geoms, key=lambda g: -g.area)[:2], key=lambda g: g.centroid.y)
south = south.difference(Polygon(LARKIN).buffer(0.5))
if south.geom_type != "Polygon":
    south = max(south.geoms, key=lambda g: g.area)
north, south = north.simplify(4), south.simplify(4)

steps = lambda a, ls: [round(v, 1) for v in itertools.accumulate([a] + ls)]


def piece(pid, nb, era, outline, cx, cz, rot, us, vs, art_i, art_j, homes, iname, jname):
    assert len(iname) >= len(us) and len(jname) >= len(vs), (pid, len(us), len(iname), len(vs), len(jname))
    return {"id": pid, "neighbourhood": nb, "era": era, "outline": outline, "homes": homes, "lot_m": 20 if pid == "southgate" else 18, "fill": {"garfield-north": [1, 0], "garfield-south": [1, 0], "millrace": [-1, 0], "kettle-creek": [0, -1], "southgate": [0, 1]}[pid],
            "form": {"kind": "fitted", "cx": cx, "cz": cz, "rot": rot, "us": us, "vs": vs, "sw": 12, "aw": 18, "art_i": art_i, "art_j": art_j,
                     "keep": "a block is kept when a quarter of it or more is inside the outline and clear of water, rail and highways; its streets are cut at the outline"},
            # (on a grid turned a quarter round, garfield-south, the lines of us run east and west)
            "streets": {"north_south_by_i": {str(k): n for k, n in enumerate(iname[:len(us)])}, "east_west_by_j": {str(k): n for k, n in enumerate(jname[:len(vs)])}}}


names = lambda pid, t: [v for _, v in sorted(old[pid]["streets"][t].items(), key=lambda kv: int(kv[0]))]
GIRLS = "Marjorie Eleanor Lorraine Dolores Shirley Doris Norma Joyce Beverly Barbara Carolyn Gloria Marilyn Phyllis Lois Elaine Arlene Constance Jeanette Geraldine Maxine Pauline Vivian Annette Roberta Sylvia Harriet Loretta Bernice Darlene Joanne Nadine Suzanne Yvonne Lucille Corinne".split()
st = lambda ws, arts: [w + (" Avenue" if k in arts else " Street") for k, w in enumerate(ws)]
garj = names("garfield-park", "east_west_by_j")
pieces = [
    piece("garfield-north", "Garfield Park", "1946–1958; the Works from 1922; between the freight rail and the spur, its rows set by the rail", ring(north), 2180, 48, -0.085,
          steps(0, [210, 180, 230, 280, 185, 250, 150, 230, 280, 200]), steps(0, [90] * 26), "i % 3 == 0", "j % 5 == 1", 2750,
          st(GIRLS[25:36], range(0, 99, 3)), [n.rsplit(" ", 1)[0] + (" Avenue" if k % 5 == 1 else " Street") for k, n in enumerate(garj[:21] + garj[25:30] + ["Verbena Street", "Marguerite Street", "Petal Street"])]),
    piece("garfield-south", "Garfield Park", "1946–1958; cut off by the spur in 1961; rows run north and south, down to Larkin Avenue", ring(south), 4110, 940, round(math.pi / 2 + 0.03, 4),
          steps(-60, [190, 240, 160, 280, 200]), steps(0, [90] * 24), "i % 2 == 1", "j % 6 == 3", 1200,
          st(["Welcome", "Victory", "Liberty", "Harvest Home", "Homefront", "Veterans"], (1, 3, 5)), [w + (" Avenue" if k % 6 == 3 else " Street") for k, w in enumerate((GIRLS[:25] + ["Rosemarie"]))]),
    piece("millrace", "Millrace", "1948–1960; west of Cutler Run's floodplain, from the State Road down to the half-mile line", [[-1700, 770], [-2262, 922], [-2262, 2414], [-1665, 2414], [-1665, 1900]], -2250, 780, 0.0,
          steps(0, [230, 185, 170]), steps(0, [90] * 19), "i % 2 == 0", "j % 4 == 2", 830, names("millrace", "north_south_by_i"), names("millrace", "east_west_by_j") + ["Larkspur Hill Street", "Trefoil Street"]),
    piece("kettle-creek", "Kettle Creek", "1950–1963; on the north bank, either side of Kettle Creek", [[1625, -490], [2300, -560], [3205, -690], [3205, -1245], [1625, -1245]], 1625, -1245, 0.0,
          steps(0, [170, 230, 280, 150, 250, 185, 230, 90]), steps(0, [90] * 9), "i % 3 == 1", "j % 4 == 1", 640, names("kettle-creek", "north_south_by_i") + ["Periwinkle Street"], names("kettle-creek", "east_west_by_j")),
    piece("southgate", "Southgate", "1950–1962; the south road's first tract, its rows square with Downtown's streets", [[20, 1735], [1555, 1385], [1555, 2330], [20, 2330]], 20, 1740, -0.22,
          steps(-200, [230, 180, 280, 150, 230, 200, 250, 185, 230]), steps(0, [90] * 12), "i % 3 == 1", "j % 4 == 1", 980,
          names("southgate", "north_south_by_i") + ["Eventide Street", "Northstar Street", "Moonglow Street", "Evenfall Street"], names("southgate", "east_west_by_j")),
]
apt_sites = [
    {"id": "eastgate-apartments", "name": "Carousel Court", "neighbourhood": "Eastgate", "year": 1971, "units": 480, "outline": [[4565, 95], [4805, 95], [4805, 700], [4565, 700]]},
    {"id": "airport-road-apartments", "name": "Gaslight Terrace", "neighbourhood": "Airport Road", "year": 1974, "units": 520, "outline": [[4565, 1640], [4805, 1640], [4805, 2330], [4565, 2330]]},
]

# ---------- the growth-era tracts (layout B, along the roads) ----------
creek = LineString(smooth(GEO["kettle-creek"]["pts"])).buffer(7 + 75 + 6)
n_tract = Polygon([(1632, -1665), (3196, -1665), (3196, -2150), (1632, -2150)]).difference(creek)
nw, ne = sorted(n_tract.geoms, key=lambda g: g.centroid.x)
P = lambda pid, name, nb, form, style, year, homes, outline: {"id": pid, "name": name, "neighbourhood": nb, "form": form, "style": style, "year": year, "homes": homes, "outline": outline}
tracts = [
    {"id": "bellwether", "neighbourhood": "Bellwether", "where": "west of Millrace, on the State Road", "outline": [[-3200, 1135], [-4210, 1433], [-4210, 2424], [-3200, 2424]],
     "strip": {"at": [-3420, 1560.0], "along": [1, 0], "out": [0, -1], "road": "z1", "bays": 8, "note": "backs onto the State Road side, faces the mile road"},
     "phases": [P("ge-bw-1", "Bellwether Drover", "Bellwether", "rows", "rows70", 1966, 300, [[-3245, 1635], [-3700, 1635], [-3700, 2408], [-3245, 2408]]),
                P("ge-bw-2", "Bellwether Shearling", "Bellwether", "rows", "rows70", 1972, 330, [[-3715, 1635], [-4180, 1635], [-4180, 2408], [-3715, 2408]]),
                P("ge-bw-3", "Bellwether Fleece", "Bellwether", "courts", "courts70", 1978, 140, [[-3260, 1175], [-4195, 1455], [-4195, 1582], [-3590, 1582], [-3590, 1500], [-3260, 1500]])]},
    {"id": "cobblers-green", "neighbourhood": "Cobblers Green", "where": "south of Southgate, on the south road", "outline": [[-20, 2425], [815, 2425], [815, 3240], [-20, 3240]],
     "strip": {"at": [90, 3170.0], "along": [1, 0], "out": [0, -1], "road": "z2", "bays": 8},
     "phases": [P("ge-cg-1", "Cobblers Green Cooper", "Cobblers Green", "rows", "rows70", 1968, 190, [[26, 2440], [800, 2440], [800, 2745], [26, 2745]]),
                P("ge-cg-2", "Cobblers Green Fletcher", "Cobblers Green", "rows", "rows70", 1975, 190, [[26, 2755], [800, 2755], [800, 3050], [26, 3050]])]},
    {"id": "whippletree", "neighbourhood": "Whippletree", "where": "north of Kettle Creek, below the bluff", "outline": [[1590, -1605], [3238, -1605], [3238, -2165], [1590, -2165]],
     "strip": None,
     "phases": [P("ge-wt-1", "Whippletree Buggy", "Whippletree", "courts", "courts80", 1984, 90, ring(nw.simplify(3))),
                P("ge-wt-2", "Whippletree Harness", "Whippletree", "courts", "courts80", 1987, 330, ring(ne.simplify(3)))]},
    {"id": "windlass", "neighbourhood": "Windlass", "where": "east of the interstate, by the airport", "outline": [[4840, 2490], [6110, 2490], [6110, 3240], [4840, 3240]],
     "strip": {"at": [4950, 3170.0], "along": [1, 0], "out": [0, -1], "road": "z2", "bays": 8},
     "phases": [P("ge-wl-1", "Windlass Capstan", "Windlass", "townhouses", "townhouses80", 1981, 150, [[4860, 2510], [5250, 2510], [5250, 3100], [4860, 3100]]),
                P("ge-wl-2", "Windlass Halyard", "Windlass", "courts", "courts80", 1988, 320, [[5270, 2510], [6095, 2510], [6095, 3050], [5270, 3050]])]},
]
styles = {
    "rows70": {"lot_m": [21, 24], "setback_m": [9, 11], "street_spacing_m": [84, 92], "bend_m": [40, 90], "fan_deg": [0, 0], "cross_street_every_m": [330, 420], "street_width_m": 10, "about": "1965–79: curving parallel streets of split foyers, ranches and shed-roofed contemporaries"},
    "courts70": {"lot_m": [21, 24], "setback_m": [9, 11], "street_spacing_m": [84, 92], "bend_m": [20, 50], "fan_deg": [0, 0], "court_len_m": [80, 100], "bulb_r_m": 30, "street_width_m": 10, "about": "late 1970s: a collector with short courts"},
    "courts80": {"lot_m": [20, 22], "setback_m": [8, 9], "street_spacing_m": [80, 86], "bend_m": [20, 60], "fan_deg": [0, 0], "court_len_m": [70, 100], "bulb_r_m": 28, "street_width_m": 10, "about": "1980s: courts of two-story houses with the garage in front"},
    "townhouses80": {"lot_m": [6.2, 6.2], "setback_m": [9, 9], "street_spacing_m": [66, 66], "row_units": 6, "gap_m": 8, "street_width_m": 9, "about": "1980s: rows of six attached homes on short parallel streets, parking in front"},
}
vac = [p["id"] for p in D3["form"]["phases"] if (p["year"] >= 2006 or p["year"] in (1991, 1992)) and p["neighbourhood"] != "Fox Hollow" and p["name"] != "Stonebridge Walk"]
S["growth_era"] = {
    "about": "plan-v3 = plan-v2 as it stood, then these changes. Everything not named here keeps its place, its look, its id and its address",
    "decided": "Jason, Dec 26, 2026: about 3,000 homes; households move once and keep their districts and records; the inner suburbs are reshaped in the same version; layout B, along the roads",
    "keep_d2": {"pieces": ["eastgate", "airport-road"], "larkin": {"piece": "garfield-park", "j": [21, 23], "outline": RP(LARKIN)}, "why": "Larkin Avenue is a mapped block of the Systems lens: its households, houses and shops stay where they are"},
    "inner": pieces, "apartment_sites": apt_sites, "vacated_phases": vac, "tracts": tracts, "tract_styles": styles,
    "arterials": {"x": {}, "z": {"-1": "Drovers Mile Road", "1": "Bellwether Parkway", "2": "Cobblers Mile Road"}},
}

# ---------- the rest of the spec, so every reader of it sees the city as it now is ----------
S["version"], S["date"] = "spec-v3", "2026-12-26"
S["changelog"].insert(0, {"version": "spec-v3", "date": "2026-12-26", "changes": [
    "The 1965–90 growth era: Bellwether, Cobblers Green, Whippletree and Windlass (D3) along the roads between the inner and outer suburbs, and two garden-apartment complexes by the interstate (D2)",
    "The inner suburbs are fitted to their ground: Garfield Park to the freight rail, the interstate and the spur; Southgate to Downtown's streets; Millrace to the State Road and the half-mile line; Kettle Creek to the river and the mile lines; block lengths vary from 150 to 280 m",
    "Outer-suburb phases dated 1991–92 (but Fox Hollow's and Stonebridge Walk) and 2006 on give up their homes to the new tracts and go back to fields",
    "Every household keeps its district and its records; a home whose building stands unchanged keeps its address"]})
D2["era"] = "1946–1963 postwar grid; red-rated 1938; spur 1961; garden apartments by the interstate 1971–74"
D2["position"] = ("Postwar tracts round Downtown, each fitted to its ground: Garfield Park (Larkin) between the freight rail, the interstate and Brannock Run, cut in two by the spur; Millrace west across Cutler Run; "
                  "Kettle Creek on the north bank; Southgate up the south road; and Eastgate and Airport Road beyond the interstate, each with a 1970s garden-apartment complex. The airfield is an annex of Airport Road")
D2["outline"] = [p["outline"] for p in pieces] + [RP(LARKIN)] + [old[i]["outline"] for i in ("eastgate", "airport-road")] + [a["outline"] for a in apt_sites]
D3["era"] = "1966–1988 tracts along the roads; 1993–2005 subdivisions on dairy farms; Hollow Parkway 2006"
D3["era_kit"] = "fox (1990s–2000s) and growth (1965–90)"
D3["position"] += "; and, since spec-v3, four 1965–90 tracts closer in along the roads: Bellwether, Cobblers Green, Whippletree and Windlass"
D3["outline"] = D3["outline"] + [t["outline"] for t in tracts]
N = S["neighbourhoods"]
for nb in ("Garfield Park", "Millrace", "Kettle Creek", "Southgate"):
    N["D2"][nb] = "the %s tract%s (growth_era.inner)" % (nb.lower().replace(" ", "-"), "s, north and south of the spur, and Larkin Avenue's blocks" if nb == "Garfield Park" else "")
for a in apt_sites:
    N["D2"][a["neighbourhood"]] += ", and the %s apartments (growth_era.apartment_sites)" % a["name"]
order = N["D3"].pop("order")
for t in tracts:
    N["D3"][t["neighbourhood"]] = "the %s tract, %s (growth_era.tracts)" % (t["neighbourhood"], t["where"])
N["D3"]["order"] = order + "; the growth-era tracts are apart from all four communities"
S["streets"]["D3"]["arterials_z"].update(S["growth_era"]["arterials"]["z"])
for l in S["landmarks"]:
    if l["id"] == "d2-medianville-works-site":
        l["at"] = {"grid": "Garfield Park's north-west corner, by the rail and Brannock Run", "xz": [2420, 300], "street": "Rail Street and Works Street, at the north end of Garfield Park"}
    if l["id"] == "d2-maple-glen":
        l["at"] = {"grid": "Garfield Park, on an avenue between the spur and Larkin Avenue"}

# the Miniature: a cell for each new tract
cells = S["miniature"]["cells"]
cell = lambda i, row, col, x, y, w, h, nb: {"id": i, "row": row, "col": col, "district": "D3", "tiles": {"x": x, "y": y, "w": w, "h": h}, "role": "town: " + nb, "neighbourhoods": [nb]}
cells += [cell("bellwether", "middle", "centre-west-3", 6, 11, 3, 2, "Bellwether"), cell("cobblers-green", "middle", "centre-south-2", 14, 11, 2, 2, "Cobblers Green"),
          cell("whippletree", "middle", "centre-north-2", 16, 2, 1, 2, "Whippletree"), cell("windlass", "middle", "east-3", 19, 10, 2, 1, "Windlass")]
json.dump(S, open(os.path.join(REF, "medianville-city-plan-spec.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
open(os.path.join(REF, "medianville-city-plan-spec.json"), "a").write("\n")
print("pieces", [(p["id"], round(Polygon(p["outline"]).area / 1e4)) for p in pieces], "vacated", len(vac))
