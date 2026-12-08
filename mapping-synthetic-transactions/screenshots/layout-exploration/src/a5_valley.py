from common import *
import a2_valley as A2
import numpy as np
import topo4

TITLE = "A5 · The valley city, final realism pass"
SUB = ("A4 tightened: phases stop at the mile roads instead of crossing them, ponds sit at the low corners, interchanges where the "
       "interstate meets the mile roads, gas-and-strip corners at busy intersections, wooded creek strips, garden apartments by the interstate and Hollow Commons.")

TERRAIN, LAKE, PARKWAY = A2.TERRAIN, A2.LAKE, A2.PARKWAY
INTERSTATE = [(5.0, -5.2), (4.5, -2.5), (4.3, -0.4), (4.35, 1.5), (4.3, 3.5), (4.0, 6.0), (4.6, 8.6)]


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


SCHOOLS = [rect(-2.15, 6.82, -1.82, 7.1), rect(0.4, 5.3, 0.85, 5.65), rect(-0.55, -4.45, -0.2, -4.15), rect(5.4, 4.75, 5.7, 5.0)]
SHOPS = [[(-1.45, 7.27), (-0.85, 7.2), (-0.82, 7.45), (-1.42, 7.5)], rect(1.45, 4.72, 1.95, 5.0), rect(3.3, 4.85, 3.85, 5.2),
         rect(-3.2, 6.46, -3.02, 6.6), rect(-1.59, 4.85, -1.43, 4.98), rect(0.02, -3.2, 0.2, -3.06), rect(4.85, 4.85, 5.05, 5.0),
         rect(1.63, -3.2, 1.8, -3.08)]
FARMS = [rect(0.8, 6.44, 1.61, 7.24), rect(-1.61, -4.83, -0.8, -4.02), rect(-3.6, 5.05, -2.9, 5.63)]
BLVD = {
    "sw": [(-4.83, 6.3), (-4.0, 6.12), (-3.1, 6.35), (-2.4, 6.2), (-1.75, 5.85)],
    "se": [(0.0, 5.05), (0.8, 5.2), (1.5, 5.05), (2.3, 5.35), (3.1, 5.45)],
    "n": [(-1.61, -3.55), (-0.6, -3.85), (0.6, -3.7), (1.8, -3.95), (3.0, -3.6)],
}
COMMUNITIES = [
    # name, polygon, phases, styles, seed, boulevard, era split (share built before 2006)
    ("sw", [(-4.83, 5.0), (-3.6, 4.95), (-2.6, 5.1), (-1.95, 5.35), (-1.45, 5.6), (-1.2, 6.3), (-1.25, 7.0), (-1.0, 7.6),
            (-1.61, 8.05), (-2.8, 8.1), (-3.6, 7.95), (-4.83, 8.05)], 20,
     ["loops", "loops", "courts", "courts", "rows", "estates", "loops", "apartments"], 41, "sw", 0.7),
    ("se", [(-0.1, 4.0), (1.0, 3.95), (2.0, 3.9), (2.9, 4.3), (3.5, 4.75), (3.3, 5.25), (2.5, 5.55), (1.7, 6.1), (1.65, 6.9),
            (1.9, 7.6), (1.2, 8.05), (0.2, 7.9), (-0.1, 7.2), (0.1, 6.5), (-0.3, 5.6)], 18,
     ["rows", "rows", "loops", "courts", "courts", "estates", "rows", "apartments"], 42, "se", 0.75),
    ("n", [(-1.8, -4.95), (-0.5, -5.0), (1.0, -4.95), (2.4, -5.0), (3.7, -4.6), (3.8, -3.6), (3.4, -2.75), (2.6, -2.65),
           (1.4, -2.5), (0.3, -2.45), (-0.8, -2.6), (-1.7, -2.9), (-2.0, -3.8)], 22,
     ["estates", "courts", "courts", "loops", "rows"], 43, "n", 0.8),
    ("lake", [(4.7, 4.6), (5.6, 4.4), (6.6, 4.7), (7.3, 5.4), (7.2, 6.6), (6.4, 7.2), (5.3, 7.1), (4.7, 6.3)], 8,
     ["estates", "courts", "loops"], 44, None, 0.5),
]
GREENS = ["#BFD3A6", "#B5CC9A", "#C8D9B0", "#B0C794", "#C3D5A6", "#BAD0A0"]

SUBDIVS = []
_rng = np.random.default_rng(5)
HOUSES = 0
SCALE = {"sw": 0.7, "se": 0.66, "n": 0.6, "lake": 0.7}
ANCHOR = {"sw": (-1.6, 6.6), "se": (1.0, 4.6), "n": (0.6, -3.0), "lake": (5.8, 5.9)}   # shrink toward the city side
APTS = 0
ARTERIALS = []
for name, poly, n, styles, seed, bv, split in COMMUNITIES:
    f, (ax, ay) = SCALE[name], ANCHOR[name]
    poly = [(ax + (x - ax) * f, ay + (y - ay) * f) for x, y in poly]
    n = max(4, int(n * f * f + 0.5))
    xs = [q[0] for q in poly]; ys = [q[1] for q in poly]
    cuts = [[tuple(L[0]), tuple(L[1])] for L in topo4.mile_lines(min(xs) - 0.2, max(xs) + 0.2, min(ys) - 0.2, max(ys) + 0.2)]
    phases = topo4.community(TERRAIN, poly, n, seed, styles, holes=SCHOOLS + SHOPS, farms=FARMS,
                             avoid=[PARKWAY, INTERSTATE], lake=LAKE, boulevards=[BLVD[bv]] if bv else [], era_split=split,
                             cut_lines=cuts, min_houses=35, ponds=True, greenbelt=0.075)
    for p in phases:
        kind = "apartments" if p["style"] == "apartments" else "houses"
        HOUSES += len(p["houses"]); APTS += len(p["buildings"])
        SUBDIVS.append(dict(_streets=p, era=p["era"], kind=kind, fill=GREENS[int(_rng.integers(len(GREENS)))] if kind == "houses" else None))
# the old county roads on the mile lines: there since the farms, now the suburbs' arterials
SEC = 1.609
for i in range(-4, 8):
    x = i * SEC
    for (ya, yb) in ((3.7, 8.6), (-5.1, -2.3)):
        if abs(x - 6.44) < 0.1 and ya > 0:
            ARTERIALS += [dict(kind="local", era=1, pts=[(x, ya), (x, 5.45)]), dict(kind="local", era=1, pts=[(x, 6.45), (x, yb)])]
        elif not (abs(x) < 0.1):          # x = 0 is already the Pelham road
            ARTERIALS.append(dict(kind="local", era=1, pts=[(x, ya), (x, yb)]))
for y, (xa, xb) in ((4.83, (-6.6, 12.6)), (6.44, (-6.6, 12.6)), (8.05, (-6.6, 12.6)), (-3.22, (-6.6, 12.6)), (-4.83, (-6.6, 12.6))):
    ARTERIALS.append(dict(kind="local", era=1, pts=[(xa, y), (xb, y)]))
topo4.APT_GAP = 7
for k, ap in enumerate([rect(3.05, 4.25, 3.5, 4.62), rect(-1.15, 7.56, -0.78, 7.82)]):
    for p in topo4.community(TERRAIN, ap, 1, 90 + k, "apartments", avoid=[PARKWAY, INTERSTATE], lake=LAKE, greenbelt=0.075):
        APTS += len(p["buildings"])
        SUBDIVS.append(dict(_streets=p, era=5, kind="apartments"))
for sc in SCHOOLS:
    SUBDIVS.append(dict(pts=sc, era=5, kind="school"))
for sh in SHOPS:
    SUBDIVS.append(dict(pts=sh, era=5, kind="commercial"))

PATCHES = [p for p in A2.PATCHES if p["cls"] != "farm"] + [dict(cls="farm", era=5, pts=f) for f in FARMS]
PODS = []
WATER = A2.WATER
LINES = A2.LINES + ARTERIALS + [dict(kind="road", era=5, pts=b) for b in BLVD.values()]
MARKS = A2.MARKS
LABELS = [l for l in A2.LABELS if l["t"] not in ("farm that didn't sell", "Hollow Commons")] + [
    dict(kind="note", t="holdout farm", at=(1.2, 6.85)), dict(kind="note", t="Hollow Commons", at=(-1.1, 7.75)),
]
SCARS = A2.SCARS
STRIP = A2.STRIP[:4] + [["7 communities grow phase by", "  phase out from the city"],
                        ["8 toll plaza; last phases", "  fill in along the Parkway"]]
ZOOM_NOTES = [
    "Each community is split into phases, like a builder's plan map. Every phase has its own style and curve: banana rows that bend and fan",
    "(Levittown), long loops with courts at the loose ends, a curving collector with courts, estates with big lots, or garden apartments.",
    "Phases meet back to back. Boulevards, schools and a town centre sit inside; creek greenbelts and the Parkway cut through. Refs: Jason's Perplexity images.",
]

WOODS = True
NO_BASE_GRID = True
for i in range(-4, 9):
    x = i * SEC
    if x <= -3.0 or x >= 4.7:
        y_top = 1.75 if x < 0 else (0.0 if x < 9 else 0.7)
        ARTERIALS.append(dict(kind="local", era=1, pts=[(x, y_top), (x, 3.7)]))
        if x < 0 or x > 9:
            ARTERIALS.append(dict(kind="local", era=1, pts=[(x, -2.3), (x, -1.6 if x < 0 else -2.2)]))
for (xa, xb) in ((-6.6, -1.75), (4.45, 6.4), (7.7, 12.6)):
    ARTERIALS.append(dict(kind="local", era=1, pts=[(xa, 3.22), (xb, 3.22)]))
LINES = A2.LINES + ARTERIALS + [dict(kind="road", era=5, pts=b) for b in BLVD.values()]
# big boxes at the exits, shop strips on the old roads out of downtown
for sh in [rect(4.5, 6.3, 5.05, 6.6), rect(4.75, -3.45, 5.25, -3.15), rect(-2.6, 1.0, -2.2, 1.12), rect(-4.0, 1.38, -3.6, 1.5),
           rect(6.6, -0.42, 7.1, -0.3), rect(8.3, -0.66, 8.8, -0.54)]:
    SUBDIVS.append(dict(pts=sh, era=4, kind="commercial"))

def _ix(y):
    for (x1, y1), (x2, y2) in zip(INTERSTATE[:-1], INTERSTATE[1:]):
        if min(y1, y2) <= y <= max(y1, y2):
            return x1 + (x2 - x1) * (y - y1) / (y2 - y1)

MARKS = MARKS + [dict(kind="exit", era=4, at=(_ix(y), y)) for y in (4.83, 6.44, -3.22)] + [dict(kind="exit", era=6, at=(4.05, 5.3))]
LABELS = [l for l in LABELS if l["t"] not in ("Prairie Crossing", "Willow Bend", "Highland Meadows")] + [
    dict(kind="hood", t="Prairie Crossing", at=(-3.4, 5.3)), dict(kind="hood", t="Willow Bend", at=(2.4, -4.45)),
    dict(kind="hood", t="Highland Meadows", at=(1.7, 6.0), anchor="start")]
ZOOM_KEY = "Close-up · km, north up · white: streets (heavy = collectors) · dots: houses · tan: schools · grey: shops · grey lines: mile roads · blue: ponds"
