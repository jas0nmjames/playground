from common import *
import a2_valley as A2
import numpy as np
from topo2 import U

TITLE = "A3 · The valley city, suburbs as tracts"
SUB = ("Each tract is one to four farm pieces laid out as one designed plan: a collector from the mile road, curving parallel "
       "streets in loops or courts, uniform lots. Terrain sets only orientation and the pond. Pattern points: Jason's Perplexity research, Dec 7.")

TERRAIN, LAKE, AVOID, PARKWAY = A2.TERRAIN, A2.LAKE, A2.AVOID, A2.PARKWAY
rng = np.random.default_rng(11)
TRACT_GEN = 3


def farmhouse(i, j):
    """A kept farmhouse lot at unit corner (i, j)."""
    x, y = i * U, j * U
    return [[(x, y), (x + 0.15, y), (x + 0.15, y + 0.13), (x, y + 0.13)]]


def t(rects, era=5, kind="houses", holes=()):
    return dict(rects=rects, era=era, kind=kind, holes=list(holes), seed=int(rng.integers(1e6)))


SUBDIVS = [
    # ---- south: Stonebridge, Highland Meadows, Fox Hollow, Prairie Crossing
    t([(2, 10, 6, 12), (2, 12, 4, 14)], holes=farmhouse(4, 10)),                  # Stonebridge, 1993
    t([(6, 11, 8, 14), (8, 12, 9, 14)], era=6),                                    # Stonebridge east, 2006
    t([(4, 12, 6, 14)], kind="apartments"),
    t([(0, 14, 4, 16), (-1, 15, 0, 16)]),                                          # Highland Meadows north
    t([(1, 16, 4, 18), (4, 17, 6, 18)], holes=farmhouse(4, 17)),
    t([(0, 19, 3, 21), (3, 19, 4, 20)], era=6),
    t([(-4, 16, -2, 18), (-5, 17, -4, 18)]),                                       # Fox Hollow (the lens's pod)
    t([(-6, 14, -4, 16), (-7, 15, -6, 17)], holes=farmhouse(-6, 14)),             # Fox Hollow west
    t([(-10, 16, -7, 18), (-9, 15, -7, 16)]),                                      # Prairie Crossing
    t([(-11, 18, -8, 20)], era=6, holes=farmhouse(-11, 18)),
    t([(-7, 18, -6, 20)], kind="apartments"),
    t([(-9, 12, -6, 14), (-7, 14, -6, 15)]),                                       # Prairie Crossing north
    # ---- Lakeshore, around the reservoir
    t([(12, 13, 15, 16)]), t([(15, 14, 17, 16)], era=6), t([(12, 16, 14, 18)], holes=farmhouse(12, 16)),
    # ---- north uplands: Sycamore Ridge, Willow Bend
    t([(-5, -11, -1, -9), (-4, -9, -2, -8)], holes=farmhouse(-5, -11)),
    t([(-1, -12, 2, -10), (0, -10, 2, -8)]),
    t([(2, -10, 3, -8)], kind="apartments"),
    t([(4, -12, 8, -10), (5, -10, 7, -8)]),
    t([(8, -12, 10, -10), (8, -10, 9, -9)], era=6),
    t([(-1, -13, 1, -12), (2, -13, 5, -12)], era=6),
    # ---- not houses
    dict(pts=[(-1.45, 7.27), (-0.85, 7.2), (-0.82, 7.45), (-1.42, 7.5)], era=5, kind="commercial"),   # Hollow Commons, 2001
    dict(pts=[(-2.15, 6.9), (-1.85, 6.88), (-1.84, 7.12), (-2.14, 7.14)], era=5, kind="school"),     # on the Parkway frontage (lens F5)
    dict(pts=[(3.3, 4.85), (3.85, 4.8), (3.88, 5.2), (3.32, 5.25)], era=5, kind="commercial"),
    dict(pts=[(-0.55, -4.0), (-0.2, -4.0), (-0.2, -3.75), (-0.55, -3.75)], era=5, kind="school"),
]

PATCHES = [p for p in A2.PATCHES if p["cls"] != "farm"] + [
    dict(cls="farm", era=5, pts=[(-2 * U, 14 * U), (0, 14 * U), (0, 16 * U), (-2 * U, 16 * U)]),
    dict(cls="farm", era=5, pts=[(4 * U, 18 * U), (6 * U, 18 * U), (6 * U, 20 * U), (4 * U, 20 * U)]),
    dict(cls="farm", era=5, pts=[(-7 * U, -11 * U), (-5 * U, -11 * U), (-5 * U, -9 * U), (-7 * U, -9 * U)]),
]
PODS = []
WATER = A2.WATER
LINES = A2.LINES
MARKS = A2.MARKS
LABELS = [l for l in A2.LABELS if l["t"] not in ("farm that didn't sell",)] + [
    dict(kind="note", t="holdout farm", at=(-0.4, 6.15)), dict(kind="note", t="school", at=(-2.4, 6.85), anchor="end"),
]
SCARS = A2.SCARS
STRIP = A2.STRIP[:4] + [["7 tracts of 2–4 farm pieces;", "  holdouts left between"],
                        ["8 toll plaza; late tracts back", "  onto it; farmhouses kept"]]
ZOOM_NOTES = [
    "Each tract is designed as a whole: one collector (heavy white) from the mile road, local streets in gently curving parallel rows two lot",
    "depths apart, closed into long loops or broken into courts, houses at a steady 25 m rhythm. Terrain only sets which way the rows run and",
    "where the pond goes. Pattern points from Jason's Perplexity research (Dec 7): road hierarchy, uniform lots, separated uses.",
]
