from common import *

TITLE = "C · Fingers along the old roads"
SUB = ("Each era built out along whichever road it had, to uneven lengths. Floodplain, a cemetery and dairies that never "
       "sold stay as wedges between the fingers. Subdivisions jump past the tips. New: a diagonal south-east road, a cemetery.")

PATCHES = SHARED_PATCHES + [
    dict(cls="d4", era=2, grid=(0.32, 0.2, 0.2), pts=[(9.6, -1.15), (10.8, -1.4), (12.2, -1.1), (12.6, -0.2), (12.1, 0.6), (10.6, 0.45), (9.8, 0.1)]),
    dict(cls="industry", era=2, pts=[(2.4, 0.1), (3.25, 0.05), (3.3, 0.42), (2.45, 0.48)]),
    # Millrace: long thin finger out the State Road
    dict(cls="d2", era=3, grid=(0.3, 0.3, 0.17), pts=[(-1.7, 0.75), (-2.6, 1.0), (-3.8, 1.25), (-4.7, 1.3), (-4.75, 1.85), (-3.7, 1.95), (-2.6, 1.7), (-1.75, 1.45)]),
    # Kettle Creek: down the Cutler Run valley road
    dict(cls="d2", era=3, grid=(-0.4, 0.3, 0.17), pts=[(-0.55, 1.9), (-0.1, 2.25), (-0.6, 3.5), (-1.0, 4.35), (-1.75, 4.15), (-1.15, 2.9), (-1.0, 2.0)]),
    # Garfield Park / Larkin: N-S grid against a diagonal road -> sawtooth edge
    dict(cls="d2", era=3, grid=(0.03, 0.3, 0.17), pts=[(1.0, 1.6), (1.9, 1.5), (2.2, 1.85), (2.6, 2.2), (2.9, 2.6), (3.3, 3.0), (3.55, 3.7),
                                                         (2.95, 4.05), (2.7, 3.6), (2.3, 3.3), (1.9, 2.95), (1.4, 2.55)]),
    dict(cls="d2", era=3, grid=(0.0, 0.3, 0.17), pts=[(2.6, 4.45), (3.55, 4.35), (3.65, 5.1), (2.75, 5.2)]),
    dict(cls="d2", era=3, grid=(0.12, 0.3, 0.17), pts=[(3.4, 0.55), (4.1, 0.45), (4.1, 1.05), (3.35, 1.1)]),
    dict(cls="d2", era=3, grid=(0.12, 0.3, 0.17), pts=[(4.6, 0.2), (6.2, -0.1), (6.45, 0.45), (4.7, 0.8)]),
    dict(cls="d2", era=3, grid=(0.03, 0.3, 0.17), pts=[(4.7, 1.45), (5.8, 1.35), (6.0, 2.3), (4.8, 2.45)]),
    dict(cls="airport", era=4, pts=[(6.45, 1.4), (7.35, 1.4), (7.35, 3.5), (6.45, 3.5)]),
    dict(cls="leftover", era=3, pts=[(-1.9, 1.95), (-3.2, 2.15), (-2.8, 3.6), (-1.75, 3.9), (-1.35, 2.8)]),
    dict(cls="farm", era=3, pts=[(0.05, 2.3), (1.1, 2.65), (1.75, 3.15), (2.1, 4.0), (0.5, 4.3), (-0.4, 3.6)]),
    dict(cls="leftover", era=2, pts=[(1.95, 0.75), (2.9, 0.7), (3.0, 1.35), (2.2, 1.45)]),
    dict(cls="farm", era=5, pts=[(-3.8, -1.0), (-2.3, -0.95), (-2.0, -2.1), (-3.6, -2.2)]),
]
PODS = [
    dict(era=5, at=[(-0.9, -3.3), (-0.1, -3.95), (0.9, -3.0), (-1.7, -2.6), (1.4, -4.2)]),
    dict(era=5, at=[(-5.5, 2.5), (-5.0, 3.2), (-5.9, 3.6)]),
    dict(era=5, at=[(-2.2, 5.6), (-1.0, 5.75), (-3.2, 6.2), (-2.4, 7.0), (-0.6, 6.9)]),
    dict(era=5, at=[(3.8, 6.1), (2.6, 6.55), (5.6, 4.7), (6.3, 5.4), (1.4, 7.4)]),
]
WATER = SHARED_WATER + [dict(kind="lake", era=5, pts=[(5.7, 5.3), (6.3, 5.9), (5.9, 6.3), (5.3, 6.0)])]
LINES = SHARED_LINES + [
    dict(kind="road", era=1, pts=[(1.6, 0.28), (3.2, 0.2), (4.6, 0.08), (6.2, -0.25), (8.0, -0.5), (9.6, -0.55), (10.3, -0.45)]),
    dict(kind="road", era=1, pts=[(0.12, -1.3), (-0.2, -2.4), (-0.7, -3.2), (-0.9, -5.0)]),
    dict(kind="road", era=1, pts=[(1.0, 1.55), (2.0, 2.2), (2.9, 3.2), (3.2, 4.4), (3.4, 6.0), (3.7, 8.5)]),
    dict(kind="road", era=1, pts=[(-0.5, 1.7), (-0.6, 2.4), (-1.1, 3.4), (-1.5, 4.6), (-2.0, 6.2), (-2.3, 8.5)]),
    dict(kind="local", era=3, pts=[(1.15, 2.0), (2.38, 2.0)]),
    dict(kind="interstate", era=4, pts=[(5.0, -5.2), (4.5, -2.5), (4.3, -0.4), (4.35, 1.5), (4.3, 3.5), (4.0, 6.0), (4.6, 8.6)]),
    dict(kind="spur", era=4, pts=[(4.32, 2.95), (3.4, 2.6), (2.4, 2.0), (1.8, 1.3), (1.4, 0.85)]),
    dict(kind="runway", era=4, pts=[(6.9, 1.55), (6.9, 3.35)]),
    dict(kind="parkway", era=6, pts=[(4.1, 5.4), (3.0, 5.75), (1.6, 6.1), (0.0, 6.3), (-1.4, 6.25), (-2.7, 6.05), (-4.0, 6.6), (-5.8, 7.0), (-6.6, 7.0)]),
]
MARKS = [dict(kind="toll", era=6, at=(3.0, 5.75)), dict(kind="mill", era=2, at=(11.2, -1.4)), dict(kind="dot", era=3, at=(2.4, 2.0))]
LABELS = SHARED_LABELS + [
    dict(kind="district", t="SATELLITE CITY", at=(11.1, 0.95)), dict(kind="hood", t="Ashford Mills", at=(11.1, 1.25)),
    dict(kind="district", t="INNER SUBURBS", at=(5.4, 2.95)),
    dict(kind="hood", t="Garfield Park", at=(3.6, 3.3), anchor="start"), dict(kind="hood", t="Larkin Ave", at=(1.7, 1.9)),
    dict(kind="hood", t="Millrace", at=(-3.6, 1.0)), dict(kind="hood", t="Kettle Creek", at=(-0.15, 4.5)),
    dict(kind="hood", t="Southgate", at=(3.1, 5.5)), dict(kind="hood", t="Eastgate", at=(5.5, -0.35)),
    dict(kind="hood", t="Airport Road", at=(5.35, 2.7)),
    dict(kind="district", t="OUTER SUBURBS", at=(-1.6, 7.85)),
    dict(kind="hood", t="Sycamore Ridge", at=(0.1, -4.6)), dict(kind="hood", t="Willow Bend", at=(1.9, -2.6)),
    dict(kind="hood", t="Prairie Crossing", at=(-5.3, 4.3)), dict(kind="hood", t="Fox Hollow", at=(-1.6, 5.15)),
    dict(kind="hood", t="Highland Meadows", at=(-3.6, 7.25)), dict(kind="hood", t="Stonebridge", at=(2.3, 7.2)),
    dict(kind="hood", t="Lakeshore", at=(6.9, 4.4)),
    dict(kind="note", t="floodplain", at=(-2.45, 2.8)), dict(kind="note", t="dairy + cemetery", at=(0.8, 3.65)),
    dict(kind="note", t="farm", at=(-2.9, -1.5)),
    dict(kind="feature", t="Interstate", at=(4.6, -3.6), anchor="start"),
    dict(kind="feature", t="I-361 Spur", at=(3.5, 2.4)),
    dict(kind="feature", t="Hollow Parkway (toll)", at=(-5.0, 6.45)),
    dict(kind="feature", t="Ashford Road", at=(7.8, -0.15)),
]
SCARS = [dict(n=1, at=(0.35, -0.55)), dict(n=2, at=(0.95, 0.32)), dict(n=3, at=(2.85, 0.27)),
         dict(n=4, at=(10.6, -0.95)), dict(n=5, at=(2.75, 2.9)), dict(n=6, at=(2.4, 2.35)),
         dict(n=7, at=(0.6, 2.9)), dict(n=8, at=(3.0, 6.15))]
STRIP = [["1 grid turned to the river", "2 rail cuts Pelham at grade"],
         ["3 Works on the rail, east;", "  odd lot left behind it"],
         ["5 square grid on a diagonal", "  road: a sawtooth edge"],
         ["6 spur ends Larkin at Ninth", "  and runs up the finger"],
         ["7 wedges kept: floodplain,", "  dairy, cemetery"],
         ["8 toll plaza; tips joined", "  by the Parkway"]]
