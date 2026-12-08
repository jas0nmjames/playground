from common import *

TITLE = "B · Two towns grew together"
SUB = ("Ashford Mills sits 7 km east, not 11. Postwar tracts fill the gap along Ashford Road; the interstate goes through the "
       "seam in 1961 and splits Eastgate. Suburbs jump the floodplain to the south-west. New: Ashford moved closer, a lake north.")

PATCHES = SHARED_PATCHES + [
    dict(cls="d4", era=2, grid=(0.32, 0.2, 0.2), pts=[(6.4, -1.0), (7.4, -1.2), (8.6, -1.05), (9.15, -0.2), (8.7, 0.55), (7.3, 0.5), (6.55, 0.1)]),
    dict(cls="industry", era=2, pts=[(4.0, 0.08), (4.85, -0.02), (4.9, 0.42), (4.05, 0.5)]),
    dict(cls="d2", era=3, grid=(0.03, 0.3, 0.17), pts=[(1.95, 0.55), (3.75, 0.58), (3.85, 1.65), (3.15, 2.0), (1.95, 1.9), (1.8, 1.2)]),
    dict(cls="d2", era=3, grid=(0.2, 0.3, 0.17), pts=[(4.0, 0.65), (5.0, 0.55), (5.9, 0.3), (6.45, 0.7), (6.25, 1.55), (4.65, 1.75), (3.95, 1.45)]),
    dict(cls="d2", era=3, grid=(0.1, 0.3, 0.17), pts=[(-1.7, 1.05), (-2.6, 1.3), (-3.2, 1.95), (-2.3, 2.35), (-1.75, 1.9)]),
    dict(cls="d2", era=3, grid=(-0.06, 0.3, 0.17), pts=[(2.0, 2.3), (3.45, 2.2), (3.65, 3.1), (2.45, 3.45), (1.9, 2.9)]),
    dict(cls="d2", era=3, grid=(0.0, 0.3, 0.17), pts=[(-0.65, 2.05), (0.45, 1.95), (0.6, 2.9), (-0.3, 3.15)]),
    dict(cls="d2", era=3, grid=(0.03, 0.3, 0.17), pts=[(5.55, 2.05), (6.5, 1.95), (6.6, 2.95), (5.6, 3.05)]),
    dict(cls="airport", era=4, pts=[(6.85, 2.0), (7.75, 2.0), (7.75, 4.2), (6.85, 4.2)]),
    dict(cls="leftover", era=4, pts=[(4.95, -0.05), (5.45, -0.15), (5.5, 0.48), (5.05, 0.55)]),
    dict(cls="leftover", era=3, pts=[(-1.1, 2.3), (-0.7, 3.2), (-1.0, 4.1), (-2.2, 3.4), (-1.9, 2.5)]),
    dict(cls="farm", era=5, pts=[(1.9, 3.9), (3.2, 3.8), (3.4, 4.5), (2.0, 4.7)]),
    dict(cls="farm", era=5, pts=[(-2.9, 4.5), (-2.0, 4.6), (-2.0, 5.2), (-2.9, 5.1)]),
]
PODS = [
    dict(era=5, at=[(-3.8, 3.6), (-4.6, 4.3), (-2.4, 3.95), (-3.4, 5.6), (-4.4, 5.6), (-1.5, 5.7), (-0.6, 5.2), (0.3, 6.0), (1.2, 6.65),
                    (2.6, 5.4), (0.0, 7.1), (-2.4, 6.6)]),
    dict(era=5, at=[(1.1, -3.0), (2.2, -3.45), (3.2, -3.0), (2.0, -4.3)]),
]
WATER = SHARED_WATER + [dict(kind="lake", era=0, pts=[(1.3, -2.25), (2.4, -2.4), (2.9, -2.0), (2.2, -1.7), (1.4, -1.85)])]
LINES = SHARED_LINES + [
    dict(kind="road", era=1, pts=[(1.6, 0.28), (3.0, 0.2), (4.5, 0.05), (5.8, -0.2), (6.6, -0.4), (7.6, -0.5)]),
    dict(kind="road", era=1, pts=[(0.12, -1.3), (0.0, -2.6), (0.6, -3.8), (0.5, -5.0)]),
    dict(kind="road", era=1, pts=[(0.75, 1.7), (0.6, 3.0), (0.9, 4.5), (0.6, 8.5)]),
    dict(kind="local", era=3, pts=[(1.9, 1.0), (3.25, 1.02)]),
    dict(kind="local", era=5, pts=[(-0.9, 3.35), (-2.4, 3.3), (-4.0, 3.0), (-5.0, 3.4)]),
    dict(kind="interstate", era=4, pts=[(5.6, -5.2), (5.25, -2.5), (5.1, -0.5), (5.25, 1.2), (5.0, 3.5), (5.2, 6.0), (5.8, 8.6)]),
    dict(kind="spur", era=4, pts=[(5.1, 2.25), (4.3, 2.05), (3.6, 1.45), (3.25, 1.04), (2.5, 0.85), (1.75, 0.8)]),
    dict(kind="runway", era=4, pts=[(7.3, 2.15), (7.3, 4.05)]),
    dict(kind="parkway", era=6, pts=[(5.05, 4.6), (3.5, 5.0), (1.8, 5.55), (0.0, 5.55), (-1.6, 6.15), (-3.0, 6.1), (-4.4, 5.1), (-5.6, 4.7), (-6.6, 4.8)]),
]
MARKS = [dict(kind="toll", era=6, at=(3.5, 5.0)), dict(kind="mill", era=2, at=(7.5, -1.1)), dict(kind="dot", era=3, at=(3.25, 1.04))]
LABELS = SHARED_LABELS + [
    dict(kind="district", t="SATELLITE CITY", at=(7.9, 1.0)), dict(kind="hood", t="Ashford Mills", at=(7.9, 1.3)),
    dict(kind="district", t="INNER SUBURBS", at=(3.4, 3.75)),
    dict(kind="hood", t="Garfield Park", at=(2.8, 1.75)), dict(kind="hood", t="Larkin Ave", at=(2.5, 0.98)),
    dict(kind="hood", t="Eastgate", at=(5.75, 1.25)), dict(kind="hood", t="Millrace", at=(-2.5, 2.75)),
    dict(kind="hood", t="Kettle Creek", at=(2.8, 3.0)), dict(kind="hood", t="Southgate", at=(-0.1, 3.5)),
    dict(kind="hood", t="Airport Road", at=(6.05, 3.4)), dict(kind="feature", t="airport", at=(7.3, 4.55)),
    dict(kind="district", t="OUTER SUBURBS", at=(-2.0, 7.6)),
    dict(kind="hood", t="Fox Hollow", at=(-1.5, 5.1)), dict(kind="hood", t="Prairie Crossing", at=(-4.0, 6.3)),
    dict(kind="hood", t="Sycamore Ridge", at=(-4.6, 3.3)), dict(kind="hood", t="Willow Bend", at=(-2.2, 3.4)),
    dict(kind="hood", t="Highland Meadows", at=(1.0, 7.3)), dict(kind="hood", t="Stonebridge", at=(2.7, 6.1)),
    dict(kind="hood", t="Lakeshore", at=(2.0, -4.85)),
    dict(kind="note", t="floodplain", at=(-1.45, 3.65)),
    dict(kind="feature", t="Interstate", at=(5.45, -3.5), anchor="start"),
    dict(kind="feature", t="I-361 Spur", at=(4.3, 2.45)),
    dict(kind="feature", t="Hollow Parkway (toll)", at=(-5.2, 5.4)),
    dict(kind="feature", t="Ashford Road", at=(3.2, -0.15)),
    dict(kind="feature", t="rail yard + ramps", at=(5.6, -0.35), anchor="start"),
]
SCARS = [dict(n=1, at=(0.35, -0.55)), dict(n=2, at=(0.95, 0.32)), dict(n=3, at=(4.45, 0.25)),
         dict(n=4, at=(6.6, 0.9)), dict(n=5, at=(1.85, 1.3)), dict(n=6, at=(5.25, 0.95)),
         dict(n=7, at=(2.6, 4.25)), dict(n=8, at=(3.5, 5.4))]
STRIP = [["1 grid turned to the river", "2 rail cuts Pelham at grade"],
         ["3 Works halfway between", "  the two towns"],
         ["4 Eastgate's grid bends to", "  Ashford's angle mid-tract"],
         ["6 interstate splits Eastgate;", "  spur ends Larkin at Ninth"],
         ["7 pods skip the floodplain;", "  a dairy holds out"],
         ["8 toll plaza; the one road", "  in from the south-west"]]
