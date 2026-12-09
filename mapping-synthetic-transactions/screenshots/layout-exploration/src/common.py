# Shared features for all sketches (km, x east, y south). Era 0 = always there.
RIVER = dict(kind="river", era=0, w=7, pts=[(13, -2.8), (11.4, -1.75), (9.6, -1.5), (8, -1.3), (6.5, -0.85),
             (4.5, -0.62), (3, -0.55), (2, -0.42), (1, -0.3), (0, -0.22), (-1, -0.12), (-1.9, -0.18),
             (-2.7, 0.05), (-3.3, 0.45), (-4.2, 0.55), (-5.0, 0.3), (-5.8, 0.6), (-7, 0.95)])
CUTLER = dict(kind="creek", era=0, w=2.5, pts=[(-1.0, 5.2), (-1.35, 4.0), (-1.3, 3.0), (-1.55, 2.0),
              (-1.5, 1.2), (-1.75, 0.5), (-1.85, -0.12)])
RAIL = dict(kind="rail", era=1, pts=[(13, -2.2), (11.5, -1.25), (9.5, -1.0), (8, -0.85), (6, -0.4), (4.3, -0.18),
            (2.5, 0.0), (0.6, 0.1), (-1.0, 0.3), (-2.5, 0.75), (-3.8, 1.0), (-5.2, 1.0), (-6.5, 1.3)])
STATE_ROAD = dict(kind="road", era=1, pts=[(-0.9, 0.6), (-2.1, 1.05), (-3.4, 1.4), (-4.6, 1.5), (-5.5, 1.75), (-6.5, 1.8)])
PELHAM_N = dict(kind="road", era=1, pts=[(0.28, 0.4), (0.22, -0.25), (0.12, -1.3)])

# Downtown: core in era 1, the rest of the turned grid in era 2 (ragged, not a rectangle)
D1_GRID = (-0.22, 0.22, 0.22)
D1_CORE = dict(cls="d1", era=1, grid=D1_GRID, pts=[(-0.45, -0.05), (0.95, -0.35), (1.15, 0.75), (0.5, 1.0), (-0.2, 1.05)])
D1_FULL = dict(cls="d1", era=2, grid=D1_GRID, pts=[(-1.25, 0.0), (-0.5, -0.12), (0.6, -0.28), (1.4, -0.4), (1.55, 0.15),
               (1.85, 0.6), (1.7, 1.15), (1.2, 1.55), (0.6, 1.5), (0.15, 1.85), (-0.55, 1.75), (-0.85, 1.25), (-1.3, 0.85)])
NORTHSIDE_EARLY = dict(cls="d1", era=1, grid=D1_GRID, pts=[(-0.25, -0.3), (0.6, -0.45), (0.7, -0.9), (-0.05, -0.85)])
NORTHSIDE = dict(cls="d1", era=2, grid=D1_GRID, pts=[(-0.95, -0.25), (0.2, -0.38), (1.3, -0.55), (1.45, -0.95), (1.0, -1.45),
                 (0.3, -1.3), (-0.2, -1.6), (-0.7, -1.2)])
RENEWAL = dict(cls="renewal", era=4, pts=[(-0.28, 0.5), (0.25, 0.38), (0.35, 0.82), (-0.18, 0.93)])
PARK = dict(cls="park", era=6, pts=[(-0.25, -0.08), (0.7, -0.27), (0.72, -0.18), (-0.24, 0.0)])

SHARED_PATCHES = [D1_CORE, D1_FULL, NORTHSIDE_EARLY, NORTHSIDE, RENEWAL, PARK]
SHARED_LINES = [RAIL, STATE_ROAD, PELHAM_N]
SHARED_WATER = [RIVER, CUTLER]
SHARED_LABELS = [
    dict(kind="district", t="DOWNTOWN", at=(0.55, 1.25)),
    dict(kind="hood", t="Northside", at=(0.35, -0.95)),
    dict(kind="feature", t="Ash River", at=(-3.3, -0.05)),
    dict(kind="feature", t="Cutler Run", at=(-1.05, 4.6), anchor="start"),
    dict(kind="feature", t="State Road", at=(-5.3, 1.45)),
    dict(kind="feature", t="← Route 9 Crossroads 9 km · Dunmore 17 km", at=(-6.3, 2.35), anchor="start"),
]
