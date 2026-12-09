"""Designed tracts (round 03). km, x east, y south. Exploration only.

Follows the pattern points in Jason's Perplexity research (2026-12-07): a road hierarchy
(local -> collector -> arterial), uniform repeated lots and setbacks that give a rhythm from
above, and separated uses (housing, shopping, open space in distinct zones).

A tract is a union of farm pieces. It gets one of three plan families, each drawn with smooth,
deliberate geometry and then clipped to the land (creek strips, lake, Parkway, kept farmhouses):
  bends  - Levittown-like: gently curving parallel streets, long blocks, cross streets
  loop   - a collector loop with short courts off both sides
  courts - a curving collector with courts at a steady rhythm, a parallel street if wide
Terrain sets only the plan's orientation (streets run across the slope, roughly with the
contours, averaged over the whole tract) and where the pond goes.
"""
import math
import numpy as np
import contourpy
from matplotlib.path import Path
from topo import seg_dist
from topo2 import U, SEC, _chamfer

STEP = 0.01
LOT = 0.025      # frontage
SETBACK = 0.022  # house centre from street centreline
BLOCK = 0.088    # street spacing: two lot depths


def _pieces(P, ok):
    out, cur = [], []
    for p, k in zip(P, ok):
        if k:
            cur.append(p)
        elif cur:
            out.append(np.array(cur)); cur = []
    if cur:
        out.append(np.array(cur))
    return [c for c in out if len(c) > 1]


def _len(a):
    return float(np.sum(np.hypot(np.diff(a[:, 0]), np.diff(a[:, 1]))))


def tract(T, rects, seed, lake=None, avoid=(), holes=(), kind="houses", family=None):
    rng = np.random.default_rng(seed)
    R = [(a * U, b * U, c * U, d * U) for a, b, c, d in rects]
    x0 = min(r[0] for r in R) - 0.06; x1 = max(r[2] for r in R) + 0.06
    y0 = min(r[1] for r in R) - 0.06; y1 = max(r[3] for r in R) + 0.06
    gx = np.arange(x0, x1, STEP); gy = np.arange(y0, y1, STEP)
    X, Y = np.meshgrid(gx, gy)
    own = np.zeros(X.shape, bool)
    for a, b, c, d in R:
        own |= (X >= a) & (X < c) & (Y >= b) & (Y < d)
    cd = T.creek_dist(X, Y)
    land = own & (cd > 0.035)
    if lake is not None:
        land &= ~Path(lake).contains_points(np.c_[X.ravel(), Y.ravel()], radius=0.03).reshape(X.shape)
    for a in avoid:
        land &= seg_dist(X, Y, a) > 0.05
    for hp in holes:
        land &= ~Path(hp).contains_points(np.c_[X.ravel(), Y.ravel()], radius=0.015).reshape(X.shape)
    inset = _chamfer(~land) * STEP
    road_ok = inset >= 0.032
    H = T.h(X, Y)

    def at(mask, pts):
        i = np.clip(((pts[:, 1] - gy[0]) / STEP).round().astype(int), 0, len(gy) - 1)
        j = np.clip(((pts[:, 0] - gx[0]) / STEP).round().astype(int), 0, len(gx) - 1)
        return mask[i, j]

    # orientation: average contour direction over the tract, plus a designer's nudge
    gyy, gxx = np.gradient(H, STEP)
    mx, my = gxx[land].mean() if land.any() else 0, gyy[land].mean() if land.any() else 1
    phi = math.atan2(my, mx) + math.pi / 2 + rng.normal(0, 0.25)
    if abs(math.hypot(mx, my)) < 0.8:
        # flat ground: follow the longer side of the tract instead
        phi = 0.0 if (x1 - x0) >= (y1 - y0) else math.pi / 2
        phi += rng.normal(0, 0.2)
    cu, su = math.cos(phi), math.sin(phi)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    to_xy = lambda u, w: np.c_[cx + u * cu - w * su, cy + u * su + w * cu]
    Uc = (X - cx) * cu + (Y - cy) * su; Wc = -(X - cx) * su + (Y - cy) * cu
    umin, umax = Uc[land].min() if land.any() else 0, Uc[land].max() if land.any() else 0
    wmin, wmax = Wc[land].min() if land.any() else 0, Wc[land].max() if land.any() else 0
    fam = family or (["bends", "loops", "courts", "loops"][int(rng.integers(4))] if kind == "houses" else "bends")
    locals_, collectors, bulbs = [], [], []
    uu = np.arange(umin - 0.1, umax + 0.1, 0.01)
    kappa = rng.choice([-1, 1]) * rng.uniform(0.35, 0.9)
    A_, lam, ph = rng.uniform(0.03, 0.08), rng.uniform(0.25, 0.45), rng.uniform(0, 6.3)
    bend = lambda u: kappa * u * u + A_ * np.sin(u / lam + ph)

    def clip(P, minlen=0.06):
        return [p for p in _pieces(P, at(road_ok, P)) if _len(p) >= minlen]

    def cross(u, ws, we):
        ww = np.arange(ws, we, 0.01)
        return to_xy(np.full_like(ww, u), ww + bend(u))

    if fam in ("bends", "loops"):
        w0 = wmin + rng.uniform(0.035, 0.06)
        rows = []
        k = 0
        while w0 + k * BLOCK < wmax:
            rows.append(clip(to_xy(uu, w0 + k * BLOCK + bend(uu)), 0.1)); k += 1
        um = (umin + umax) / 2 + rng.uniform(-0.15, 0.15)
        # collector: a cross street through the middle, edge to edge
        collectors += clip(cross(um, wmin - 0.1, wmax + 0.1))
        if fam == "bends":
            for r in rows:
                locals_ += r
            blk = rng.uniform(0.3, 0.42)
            u = um - blk
            while u > umin:
                locals_ += clip(cross(u, wmin - 0.1, wmax + 0.1)); u -= blk
            u = um + blk
            while u < umax:
                locals_ += clip(cross(u, wmin - 0.1, wmax + 0.1)); u += blk
            for r in rows:
                for p in r:
                    for e in (p[0], p[-1]):
                        bulbs.append(tuple(e)) if rng.random() < 0.25 else None
        else:
            # pairs of rows close into long loops; unpaired ends become courts
            off = int(rng.integers(2))
            for k, r in enumerate(rows):
                locals_ += r
                if (k + off) % 2 == 0 and k + 1 < len(rows):
                    for p in r:
                        for q in rows[k + 1]:
                            for e in (0, -1):
                                pe, qe = p[e], q[e]
                                if np.hypot(*(pe - qe)) < BLOCK * 1.6:
                                    locals_.append(np.array([pe, (pe + qe) / 2 + (pe - p[min(5, len(p) - 1) if e == 0 else -6]) * 0.6, qe]))
            for r in rows:
                for p in r:
                    for e in (p[0], p[-1]):
                        if not any(np.hypot(*(e - l[0])) < 0.012 or np.hypot(*(e - l[-1])) < 0.012 for l in locals_[-200:] if len(l) == 3):
                            bulbs.append(tuple(e))
    else:  # courts: collectors along the tract every ~0.36 km, courts off both sides
        amp = rng.uniform(0.05, 0.11); per = rng.uniform(0.5, 0.9)
        n = max(1, int((wmax - wmin) / 0.36 + 0.5))
        gap = (wmax - wmin) / n
        spines = []
        for i in range(n):
            ws = wmin + gap * (i + 0.5)
            ps = clip(to_xy(uu, ws + amp * np.sin(uu / per * math.pi + i)), 0.15)
            (collectors if i == n // 2 else locals_).extend(ps); spines += ps
        if n > 1:
            for u in (umin + 0.08 + rng.uniform(0, 0.1), umax - 0.08 - rng.uniform(0, 0.1)):
                locals_ += clip(cross(u, wmin + gap / 2 - 0.02, wmax - gap / 2 + 0.02))
        for piece in spines:
            L = np.r_[0, np.cumsum(np.hypot(np.diff(piece[:, 0]), np.diff(piece[:, 1])))]
            s = rng.uniform(0.05, 0.09)
            while s < L[-1] - 0.05:
                k = min(max(int(np.searchsorted(L, s)), 1), len(piece) - 1)
                tx, ty = piece[k] - piece[k - 1]; nrm = math.hypot(tx, ty) or 1
                nx, ny = -ty / nrm, tx / nrm
                for sd in (1, -1):
                    ln = min(gap / 2 - 0.035, 0.17) * rng.uniform(0.85, 1.0)
                    q = np.array([piece[k] + sd * np.array([nx, ny]) * d for d in np.arange(0.0, ln, 0.01)])
                    for p in clip(q, 0.05):
                        locals_.append(p); bulbs.append(tuple(p[-1]))
                s += 0.11 * rng.uniform(0.95, 1.1)
    # entrance: from the collector to the nearest mile line the tract touches (or nearest edge)
    entr = []
    allst = collectors + locals_
    if allst:
        best = None
        for a, b, c, d in R:
            for (ex, ey, onm) in [((a + c) / 2, b, abs(b / SEC - round(b / SEC)) < 0.01), ((a + c) / 2, d, abs(d / SEC - round(d / SEC)) < 0.01),
                                  (a, (b + d) / 2, abs(a / SEC - round(a / SEC)) < 0.01), (c, (b + d) / 2, abs(c / SEC - round(c / SEC)) < 0.01)]:
                for st in (collectors or allst):
                    dd = np.hypot(st[:, 0] - ex, st[:, 1] - ey); m = int(np.argmin(dd))
                    sc = dd[m] - (0.4 if onm else 0)
                    if best is None or sc < best[0]:
                        p = st[m]
                        # land on the edge squarely
                        if ex in (a, c):
                            e = (ex, p[1])
                        else:
                            e = (p[0], ey)
                        best = (sc, np.array([p, e]))
        if best is not None and _len(best[1]) < 0.4:
            entr.append(best[1])
    # houses: a steady rhythm along every street, both sides
    hocc = np.zeros(X.shape, bool)
    snet = np.zeros(X.shape, bool)
    for st in allst + entr:
        for p in st:
            i = int(round((p[1] - gy[0]) / STEP)); j = int(round((p[0] - gx[0]) / STEP))
            snet[max(i - 1, 0):i + 2, max(j - 1, 0):j + 2] = True
    sdist = _chamfer(snet) * STEP
    houses = []

    def place(x, y, ang):
        i = int(round((y - gy[0]) / STEP)); j = int(round((x - gx[0]) / STEP))
        if not (0 <= i < len(gy) and 0 <= j < len(gx)) or not land[i, j] or sdist[i, j] < 0.014 or hocc[i, j]:
            return
        houses.append((x, y, ang))
        hocc[max(i - 1, 0):i + 2, max(j - 1, 0):j + 2] = True

    for st in allst:
        if kind != "houses":
            break
        L = np.r_[0, np.cumsum(np.hypot(np.diff(st[:, 0]), np.diff(st[:, 1])))]
        s = 0.012
        while s < L[-1]:
            k = min(max(int(np.searchsorted(L, s)), 1), len(st) - 1)
            tx, ty = st[k] - st[k - 1]; n = math.hypot(tx, ty) or 1
            nx, ny = -ty / n, tx / n
            for sd in (1, -1):
                place(st[k][0] + sd * nx * SETBACK, st[k][1] + sd * ny * SETBACK, math.atan2(ty, tx))
            s += LOT
    for (bx, by) in bulbs:
        for q in range(7):
            a = q / 7 * 2 * math.pi
            place(bx + math.cos(a) * 0.034, by + math.sin(a) * 0.034, a + math.pi / 2)
    buildings = []
    if kind == "apartments":
        for st in allst:
            for k in range(3, len(st) - 1, 7):
                a = math.atan2(st[k + 1][1] - st[k][1], st[k + 1][0] - st[k][0])
                for sdn in (-1, 1):
                    bx, by = st[k][0] - math.sin(a) * 0.035 * sdn, st[k][1] + math.cos(a) * 0.035 * sdn
                    i = int(round((by - gy[0]) / STEP)); j = int(round((bx - gx[0]) / STEP))
                    if 0 <= i < len(gy) and 0 <= j < len(gx) and land[i, j]:
                        buildings.append((bx, by, a))
    # footprint: lots around houses (or buildings) and the streets themselves
    built = np.zeros(X.shape, bool)
    for (x, y, *_r) in houses + buildings:
        i = int(round((y - gy[0]) / STEP)); j = int(round((x - gx[0]) / STEP))
        built[max(i - 3, 0):i + 4, max(j - 3, 0):j + 4] = True
    built |= snet
    built &= own
    fp = [np.array(l) for l in contourpy.contour_generator(gx, gy, built.astype(float)).lines(0.5) if len(l) > 6]
    pond = None
    open_ = own & ~built & (cd > 0.02)
    if kind == "houses" and open_.any():
        Hm = np.where(open_, H, np.inf); iy, ix = np.unravel_index(np.argmin(Hm), H.shape); pond = (gx[ix], gy[iy])
    return dict(footprint=fp, collectors=collectors + entr, streets=[], stems=locals_, spines=[], bulbs=bulbs,
                buildings=buildings, houses=houses, pond=pond, family=fam)
