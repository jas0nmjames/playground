from common import *
import a_valley as A
import numpy as np
from topo import Terrain, quad, Q

TITLE = "A2 · The valley city, suburbs on the land"
SUB = ("A, revised. Each subdivision fills an old farm parcel between the section roads. Its streets follow the contours, its "
       "courts run downhill and stop short of the creek, and it has a pond at its low corner. Same builder plans, different ground. "
       "New: invented terrain (5 m contours), five named creeks, a reservoir.")

SEC = 1.609
CUTLER_A = dict(kind="creek", era=0, w=2.5, pts=[(-0.2, 8.6), (-0.7, 7.4), (-1.0, 6.2), (-1.0, 5.2), (-1.35, 4.0), (-1.3, 3.0),
                (-1.55, 2.0), (-1.5, 1.2), (-1.75, 0.5), (-1.85, -0.12)])
CREEKS = [
    CUTLER_A,
    dict(kind="creek", era=0, w=1.8, name="Yoder Branch", pts=[(2.3, 8.6), (1.4, 7.6), (0.5, 6.9), (-0.3, 6.0), (-1.0, 5.5)]),
    dict(kind="creek", era=0, w=1.8, name="Fox Branch", pts=[(-4.6, 8.6), (-3.8, 7.7), (-2.9, 6.6), (-2.0, 5.9), (-1.15, 4.9)]),
    dict(kind="creek", era=0, w=1.6, name="Prairie Run", pts=[(-6.6, 5.6), (-5.2, 6.2), (-3.9, 6.0), (-2.9, 6.6)]),
    dict(kind="creek", era=0, w=1.6, name="Stone Creek", pts=[(1.8, 3.9), (2.3, 4.6), (2.9, 5.3), (3.4, 6.1), (3.9, 7.2), (4.4, 8.6)]),
    dict(kind="creek", era=0, w=1.8, pts=[(6.4, 8.6), (6.1, 7.2), (5.9, 5.95)]),
    dict(kind="creek", era=0, w=1.8, pts=[(5.9, 5.95), (7.0, 5.0), (7.9, 3.6), (8.3, 2.0), (8.5, 0.3), (8.7, -1.3)]),
    dict(kind="creek", era=0, w=2.0, name="Kettle Creek", pts=[(2.9, -5.1), (2.6, -4.2), (2.5, -3.4), (2.3, -2.4), (2.1, -1.4), (2.0, -0.45)]),
    dict(kind="creek", era=0, w=1.6, pts=[(4.0, -5.1), (3.4, -4.1), (2.6, -3.6)]),
    dict(kind="creek", era=0, w=1.8, name="Sycamore Run", pts=[(-1.9, -5.1), (-1.6, -3.7), (-1.3, -2.4), (-1.25, -0.15)]),
]
BLUFF = [(-6.5, -1.4), (-4.5, -1.6), (-2.5, -1.9), (-1.2, -1.85), (0.6, -2.0), (1.2, -2.6), (3.5, -2.2), (5.5, -1.9), (8, -2.3), (12.5, -3.5)]
TERRAIN = Terrain(river=RIVER["pts"], bluff=BLUFF, creeks=[dict(pts=c["pts"], depth=8, width=0.3) for c in CREEKS[:-0] or CREEKS],
                  knolls=[(0.6, -3.9, 10, 0.7), (3.6, -3.4, 8, 0.6), (-0.8, -4.6, 7, 0.5), (-1.5, 6.7, 9, 0.6), (0.9, 5.6, 8, 0.7),
                          (-4.3, 6.9, 7, 0.6), (2.4, 7.3, 7, 0.6), (0.3, 7.9, 6, 0.6), (6.8, 6.9, 6, 0.6), (4.9, 4.6, 5, 0.5),
                          (-3.4, 5.2, 6, 0.6)],
                  basins=[(5.85, 5.95, 12, 0.35)])
LAKE = [(5.55, 5.75), (5.85, 5.6), (6.2, 5.7), (6.3, 6.05), (6.05, 6.3), (5.7, 6.25), (5.5, 6.0)]
PARKWAY = [(4.05, 5.3), (2.6, 5.75), (1.0, 6.4), (-0.4, 6.85), (-1.2, 7.15), (-2.0, 7.3), (-3.0, 7.32), (-4.0, 7.45), (-5.5, 7.9), (-6.6, 8.0)]
AVOID = [PARKWAY]

rng = np.random.default_rng(7)


def entrances(pts, n=1):
    """Where the subdivision meets a section road: edge points on the mile lines, nudged inside."""
    out = []
    cx = sum(p[0] for p in pts) / 4; cy = sum(p[1] for p in pts) / 4
    for a, b in zip(pts, pts[1:] + pts[:1]):
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        on_x = abs(a[0] / SEC - round(a[0] / SEC)) < 0.06 and abs(a[0] - b[0]) < 0.15
        on_y = abs(a[1] / SEC - round(a[1] / SEC)) < 0.06 and abs(a[1] - b[1]) < 0.15
        if on_x or on_y:
            t = rng.uniform(0.3, 0.7)
            x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            out.append((x + (cx - x) * 0.05, y + (cy - y) * 0.05))
    rng.shuffle(out)
    return out[:n]


def sd(i, j, w=1, h=1, era=5, kind="houses", spacing=0.14, n=1, name=None):
    pts = quad(i, j, w, h, rng=rng, jit=0.045)
    holes = []
    if kind == "houses" and rng.random() < 0.4:
        # the family kept the farmhouse: an outparcel on a road corner
        c = int(rng.integers(4)); cx, cy = pts[c]; ox, oy = pts[(c + 2) % 4]
        sz = rng.uniform(0.12, 0.2)
        dx = sz if ox > cx else -sz; dy = sz if oy > cy else -sz
        holes = [[(cx, cy), (cx + dx, cy), (cx + dx, cy + dy), (cx, cy + dy)]]
    return dict(pts=pts, era=era, kind=kind, spacing=spacing, seed=int(rng.integers(1e6)), entrances=entrances(pts, n), holes=holes)


SUBDIVS = [
    # north uplands: Sycamore Ridge (west), Willow Bend (east)
    sd(-2, -5, w=2, n=2), sd(-1, -6, h=0.65, spacing=0.15), sd(0, -5, h=2, n=2, spacing=0.13), sd(1, -5, kind="apartments", spacing=0.11),
    sd(2, -5, w=2, n=2, spacing=0.15), sd(3, -6, h=0.7, era=6), sd(1, -4, spacing=0.13),
    # south dairies
    sd(1, 5, w=2, n=2), sd(2, 6, spacing=0.13), sd(3, 6, w=0.7, era=6, spacing=0.15),                       # Stonebridge
    sd(0, 7, w=2, n=2), sd(0, 8, spacing=0.15), sd(1, 9, kind="apartments", spacing=0.11), sd(2, 8, era=6),  # Highland Meadows
    sd(-2, 8, spacing=0.14), sd(-3, 7, spacing=0.13),                                              # Fox Hollow
    sd(-5, 8, w=2, n=2), sd(-4, 9, w=0.75, h=0.7, era=6), sd(-5, 7, kind="apartments", spacing=0.11),              # Prairie Crossing
    sd(6, 6), sd(6, 7), sd(7, 7, spacing=0.12), sd(7, 6, era=6), sd(8, 7, w=0.55, h=0.8, era=6),                   # Lakeshore
    dict(pts=[(-1.45, 7.27), (-0.85, 7.2), (-0.82, 7.45), (-1.42, 7.5)], era=5, kind="commercial"),  # Hollow Commons, 2001
    dict(pts=[(3.3, 4.85), (3.85, 4.8), (3.88, 5.2), (3.32, 5.25)], era=5, kind="commercial"),
]

PATCHES = [p for p in A.PATCHES if p["cls"] != "farm"] + [
    dict(cls="farm", era=5, pts=quad(-1, 7, rng=rng, jit=0.04)),
    dict(cls="farm", era=5, pts=quad(1, 8, rng=rng, jit=0.04)),
    dict(cls="farm", era=5, pts=quad(-2, 6, rng=rng, jit=0.04)),
    dict(cls="farm", era=5, pts=quad(2, -4, rng=rng, jit=0.04)),
    dict(cls="farm", era=5, pts=quad(-3, -5, rng=rng, jit=0.04)),
]
PODS = []
WATER = [RIVER] + CREEKS + [dict(kind="lake", era=0, pts=LAKE)]
LINES = [l for l in A.LINES if l["kind"] != "parkway" and l["pts"][0] != (0.9, 4.2)] + [
    dict(kind="parkway", era=6, pts=PARKWAY)]
MARKS = [m for m in A.MARKS if m["kind"] != "toll"] + [dict(kind="toll", era=6, at=(2.6, 5.75))]
LABELS = [l for l in A.LABELS if l["kind"] in ("district", "feature", "note") or l["t"] in (
    "Northside", "Ashford Mills", "Garfield Park", "Larkin Ave", "Millrace", "Kettle Creek", "Eastgate", "Southgate", "Airport Road")]
LABELS = [l for l in LABELS if l["t"] not in ("OUTER SUBURBS", "Cutler Run")] + [
    dict(kind="district", t="OUTER SUBURBS", at=(-0.9, 8.3)),
    dict(kind="hood", t="Sycamore Ridge", at=(-0.8, -2.95)), dict(kind="hood", t="Willow Bend", at=(3.5, -4.0), anchor="start"),
    dict(kind="hood", t="Stonebridge", at=(2.5, 4.35), anchor="start"), dict(kind="hood", t="Highland Meadows", at=(1.6, 7.55), anchor="start"),
    dict(kind="hood", t="Fox Hollow", at=(-1.2, 6.3)), dict(kind="hood", t="Prairie Crossing", at=(-3.6, 8.4)),
    dict(kind="hood", t="Lakeshore", at=(6.1, 4.6)), dict(kind="note", t="Hollow Commons", at=(-1.1, 7.75)),
    dict(kind="note", t="farm that didn't sell", at=(-0.4, 6.15)),
    dict(kind="feature", t="Cutler Run", at=(-0.55, 5.0), anchor="start"),
    dict(kind="feature", t="Fox Branch", at=(-3.4, 6.95), anchor="end"),
    dict(kind="feature", t="Yoder Branch", at=(1.4, 8.2), anchor="start"),
    dict(kind="feature", t="Stone Creek", at=(3.7, 6.9), anchor="start"),
    dict(kind="feature", t="Sycamore Run", at=(-1.95, -2.2), anchor="end"),
    dict(kind="feature", t="reservoir", at=(6.3, 6.6)),
]
SCARS = [s for s in A.SCARS if s["n"] not in (7, 8)] + [dict(n=7, at=(-0.4, 6.5)), dict(n=8, at=(2.6, 6.15))]
STRIP = A.STRIP[:4] + [["7 subdivisions take whole farm", "  parcels; one farm holds out"],
                       ["8 toll plaza; late tracts back", "  onto it; farmhouses kept"]]

ZOOM_NOTES = [
    "Same builder plans everywhere, different ground: streets run along the contours, courts drop downhill and stop short of the creek,",
    "loops close where cross streets climb the slope, each tract has a pond at its low corner, and its edge is the old farm line except",
    "where a creek or the Parkway cut it. Flat ridge tops get long, loose loops; steep creek sides get tight, short courts.",
]
