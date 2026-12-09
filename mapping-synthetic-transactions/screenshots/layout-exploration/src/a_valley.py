from common import *

TITLE = "A · The valley city"
SUB = ("Growth held to the river terraces on both banks, stretching east toward the mills. Suburbs leapfrog up onto the "
       "north uplands and out to the south dairies. New: a north bluff, Kettle Creek as a stream, a reservoir.")

PATCHES = SHARED_PATCHES + [
    dict(cls="d4", era=2, grid=(0.32, 0.2, 0.2), pts=[(9.6, -1.15), (10.8, -1.4), (12.2, -1.1), (12.6, -0.2), (12.1, 0.6), (10.6, 0.45), (9.8, 0.1)]),
    dict(cls="industry", era=2, pts=[(2.3, 0.12), (3.25, 0.06), (3.3, 0.45), (2.35, 0.5)]),
    # postwar, each tract on its own angle
    dict(cls="d2", era=3, grid=(0.03, 0.3, 0.17), pts=[(1.95, 0.58), (3.55, 0.52), (3.95, 1.0), (3.85, 2.05), (3.1, 2.5), (2.1, 2.3), (1.85, 1.55)]),
    dict(cls="d2", era=3, grid=(0.12, 0.3, 0.17), pts=[(-1.7, 1.05), (-2.5, 1.25), (-3.5, 1.6), (-3.75, 2.2), (-2.9, 2.5), (-2.0, 2.2), (-1.75, 1.7)]),
    dict(cls="d2", era=3, grid=(-0.08, 0.3, 0.17), pts=[(1.6, -1.0), (2.9, -0.95), (3.35, -1.7), (2.85, -2.5), (1.7, -2.35), (1.35, -1.6)]),
    dict(cls="d2", era=3, grid=(0.15, 0.3, 0.17), pts=[(4.7, -0.05), (6.0, -0.35), (6.35, 0.45), (5.3, 0.95), (4.7, 0.6)]),
    dict(cls="d2", era=3, grid=(0.0, 0.3, 0.17), pts=[(0.35, 2.0), (1.35, 1.9), (1.55, 3.0), (1.15, 3.65), (0.45, 3.45)]),
    dict(cls="d2", era=3, grid=(0.03, 0.3, 0.17), pts=[(4.7, 1.3), (5.9, 1.2), (6.1, 2.4), (4.8, 2.55)]),
    dict(cls="airport", era=4, pts=[(6.55, 1.2), (7.5, 1.2), (7.5, 3.4), (6.55, 3.4)]),
    dict(cls="leftover", era=3, pts=[(-1.0, 1.95), (0.25, 2.05), (0.3, 3.5), (-1.15, 3.75), (-1.45, 2.6)]),
    dict(cls="leftover", era=4, pts=[(3.75, 0.45), (4.15, 0.32), (4.2, 1.35), (3.98, 1.15)]),
    dict(cls="farm", era=5, pts=[(-0.9, 5.3), (0.2, 5.1), (0.4, 5.75), (-0.7, 6.1)]),
    dict(cls="farm", era=5, pts=[(0.5, 7.1), (1.8, 7.0), (1.9, 7.9), (0.6, 8.0)]),
]
PODS = [
    dict(era=5, at=[(0.9, -3.3), (1.9, -3.75), (3.0, -3.95), (2.55, -4.65), (-0.6, -3.6), (-1.4, -3.1)]),
    dict(era=5, at=[(-1.6, 6.6), (-2.75, 7.2), (-3.5, 6.45), (-0.3, 6.35), (1.0, 6.7), (-2.4, 5.4), (-4.6, 7.0), (0.2, 7.6), (2.35, 4.6), (2.0, 5.35), (5.6, 4.9), (6.4, 5.5), (5.3, 7.0)]),
]
WATER = SHARED_WATER + [
    dict(kind="creek", era=0, w=2.2, pts=[(2.5, -3.4), (2.3, -2.4), (2.1, -1.4), (2.0, -0.45)]),
    dict(kind="lake", era=5, pts=[(5.6, 5.5), (6.2, 5.9), (6.0, 6.4), (5.3, 6.2)]),
]
LINES = SHARED_LINES + [
    dict(kind="road", era=1, pts=[(1.6, 0.28), (3.2, 0.2), (4.6, 0.08), (6.2, -0.25), (8.0, -0.5), (9.6, -0.55), (10.3, -0.45)]),
    dict(kind="road", era=1, pts=[(0.12, -1.3), (-0.1, -2.6), (0.2, -4.0), (0.0, -5.0)]),
    dict(kind="road", era=1, pts=[(0.75, 1.7), (0.95, 2.8), (0.7, 4.0), (1.0, 5.5), (0.8, 8.5)]),
    dict(kind="local", era=3, pts=[(1.9, 1.0), (3.12, 1.06)]),
    dict(kind="local", era=5, pts=[(0.9, 4.2), (-0.5, 5.0), (-2.0, 5.9), (-3.6, 6.0)]),
    dict(kind="local", era=4, pts=[(4.45, -2.7), (3.4, -2.95), (2.3, -3.2), (1.2, -3.0)]),
    dict(kind="interstate", era=4, pts=[(5.0, -5.2), (4.5, -2.5), (4.3, -0.4), (4.35, 1.5), (4.3, 3.5), (4.0, 6.0), (4.6, 8.6)]),
    dict(kind="spur", era=4, pts=[(4.33, 1.85), (3.7, 1.55), (3.12, 1.08), (2.4, 0.86), (1.75, 0.8)]),
    dict(kind="runway", era=4, pts=[(7.0, 1.35), (7.0, 3.3)]),
    dict(kind="parkway", era=6, pts=[(4.05, 5.3), (2.6, 5.75), (1.0, 6.3), (-0.6, 6.8), (-2.0, 7.05), (-3.5, 7.5), (-5.5, 7.9), (-6.6, 8.0)]),
]
MARKS = [dict(kind="toll", era=6, at=(2.6, 5.75)), dict(kind="mill", era=2, at=(11.2, -1.4)), dict(kind="dot", era=3, at=(3.12, 1.06))]
LABELS = SHARED_LABELS + [
    dict(kind="district", t="SATELLITE CITY", at=(11.1, 0.95)), dict(kind="hood", t="Ashford Mills", at=(11.1, 1.25)),
    dict(kind="district", t="INNER SUBURBS", at=(2.9, 2.85)),
    dict(kind="hood", t="Garfield Park", at=(2.75, 1.75)), dict(kind="hood", t="Larkin Ave", at=(2.4, 0.98)),
    dict(kind="hood", t="Millrace", at=(-2.75, 2.85)), dict(kind="hood", t="Kettle Creek", at=(2.35, -2.75)),
    dict(kind="hood", t="Eastgate", at=(5.5, -0.5)), dict(kind="hood", t="Southgate", at=(0.95, 4.0)),
    dict(kind="hood", t="Airport Road", at=(5.4, 2.95)), dict(kind="feature", t="airport", at=(7.05, 3.75)),
    dict(kind="district", t="OUTER SUBURBS", at=(-1.0, 8.05)),
    dict(kind="hood", t="Fox Hollow", at=(-1.6, 6.05)), dict(kind="hood", t="Prairie Crossing", at=(-3.4, 5.85)),
    dict(kind="hood", t="Highland Meadows", at=(0.4, 7.45)), dict(kind="hood", t="Stonebridge", at=(1.5, 4.25)),
    dict(kind="hood", t="Lakeshore", at=(6.9, 4.5)),
    dict(kind="hood", t="Sycamore Ridge", at=(0.6, -4.2)), dict(kind="hood", t="Willow Bend", at=(3.6, -4.55), anchor="start"),
    dict(kind="feature", t="north bluff", at=(-2.2, -2.2)),
    dict(kind="note", t="floodplain, never built", at=(-0.4, 2.9)),
    dict(kind="feature", t="Interstate", at=(4.6, -3.6), anchor="start"),
    dict(kind="feature", t="I-361 Spur", at=(3.85, 1.85), anchor="start"),
    dict(kind="feature", t="Hollow Parkway (toll)", at=(-4.6, 7.4)),
    dict(kind="feature", t="Ashford Road", at=(7.8, -0.15)),
]
SCARS = [dict(n=1, at=(0.35, -0.55)), dict(n=2, at=(0.95, 0.32)), dict(n=3, at=(2.8, 0.3)),
         dict(n=4, at=(10.6, -0.95)), dict(n=5, at=(1.85, 1.3)), dict(n=6, at=(3.3, 1.3)),
         dict(n=7, at=(1.2, 7.55)), dict(n=8, at=(2.6, 6.15))]
STRIP = [["1 grid turned to the river", "2 rail cuts Pelham at grade"],
         ["3 Works on the rail, east", "4 mill town on its own angle"],
         ["5 tracts on four angles;", "  floodplain left open"],
         ["6 spur ends Larkin at Ninth;", "  ramps leave dead land"],
         ["7 pods leapfrog to both", "  uplands; farms in between"],
         ["8 toll plaza; pods face away", "  from the Parkway"]]
LINES.append(dict(kind="bluff", era=0, pts=[(-6.5, -1.4), (-4.5, -1.6), (-2.5, -1.9), (-1.2, -1.85), (0.6, -2.0), (1.2, -2.6), (3.5, -2.2), (5.5, -1.9), (8, -2.3), (12.5, -3.5)]))
