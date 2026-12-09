"""Terrain and terrain-following subdivisions for the layout sketches.
km, x east, y south. Heights in metres (invented terrain: exploration only).
"""
import math
import numpy as np
import contourpy
from matplotlib.path import Path

Q = 1.609 / 2  # quarter-section


def seg_dist(X, Y, pts):
    d = np.full(X.shape, 1e9)
    for (x1, y1), (x2, y2) in zip(pts[:-1], pts[1:]):
        dx, dy = x2 - x1, y2 - y1
        L2 = dx * dx + dy * dy or 1e-9
        t = np.clip(((X - x1) * dx + (Y - y1) * dy) / L2, 0, 1)
        d = np.minimum(d, np.hypot(X - (x1 + t * dx), Y - (y1 + t * dy)))
    return d


class Terrain:
    def __init__(self, river, bluff, creeks, knolls, basins):
        self.river, self.bluff, self.creeks, self.knolls, self.basins = river, bluff, creeks, knolls, basins
        bx = np.array([p[0] for p in bluff]); by = np.array([p[1] for p in bluff])
        self.bx, self.by = bx, by

    def h(self, X, Y):
        X = np.asarray(X, float); Y = np.asarray(Y, float)
        dr = seg_dist(X, Y, self.river)
        h = 200 + 7.0 * np.minimum(dr, 7) + 1.2 * np.sin(X * 1.3) * np.cos(Y * 0.9)
        yb = np.interp(X, self.bx, self.by)
        h += 38 / (1 + np.exp(-(yb - Y) / 0.13))
        for (cx, cy, a, s) in self.knolls:
            h += a * np.exp(-((X - cx) ** 2 + (Y - cy) ** 2) / (2 * s * s))
        for c in self.creeks:
            dc = seg_dist(X, Y, c["pts"])
            h -= c.get("depth", 9) * np.exp(-dc / c.get("width", 0.33))
        for (cx, cy, a, s) in self.basins:
            h -= a * np.exp(-((X - cx) ** 2 + (Y - cy) ** 2) / (2 * s * s))
        return h

    def creek_dist(self, X, Y):
        d = np.full(np.shape(X), 1e9)
        for c in self.creeks:
            d = np.minimum(d, seg_dist(X, Y, c["pts"]))
        return d


def contours(T, x0, x1, y0, y1, step=0.04, interval=5):
    xs = np.arange(x0, x1 + step, step); ys = np.arange(y0, y1 + step, step)
    X, Y = np.meshgrid(xs, ys)
    H = T.h(X, Y)
    gen = contourpy.contour_generator(xs, ys, H)
    out = []
    lv = math.ceil(H.min() / interval) * interval
    while lv < H.max():
        for line in gen.lines(lv):
            out.append((lv, line))
        lv += interval
    return out


def quad(i, j, w=1, hgt=1, rng=None, jit=0.05, trim=None):
    x0, y0, x1, y1 = i * Q, j * Q, (i + w) * Q, (j + hgt) * Q
    pts = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    if rng is not None:
        pts = [(x + rng.uniform(-jit, jit), y + rng.uniform(-jit, jit)) for x, y in pts]
    if trim:
        pts = trim(pts)
    return pts


def _pieces(line, keep):
    out, cur = [], []
    for p, k in zip(line, keep):
        if k:
            cur.append(p)
        else:
            if len(cur) > 1:
                out.append(np.array(cur))
            cur = []
    if len(cur) > 1:
        out.append(np.array(cur))
    return out


def _length(a):
    return float(np.sum(np.hypot(np.diff(a[:, 0]), np.diff(a[:, 1]))))


def subdivision(T, poly, seed, spacing=0.14, kind="houses", lake=None, entrances=None, buffer=0.075, avoid=(), holes=()):
    """Streets for one subdivision: contour-following streets, downhill cul-de-sacs,
    an uphill spine from each entrance. Returns dict of polylines/points in km."""
    rng = np.random.default_rng(seed)
    P = Path(poly)
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    step = 0.012
    gx = np.arange(min(xs) - 0.05, max(xs) + 0.05, step); gy = np.arange(min(ys) - 0.05, max(ys) + 0.05, step)
    X, Y = np.meshgrid(gx, gy)
    H = T.h(X, Y)
    inside = P.contains_points(np.c_[X.ravel(), Y.ravel()], radius=-0.04).reshape(X.shape)
    near_creek = T.creek_dist(X, Y) < buffer
    inlake = np.zeros_like(inside)
    if lake is not None:
        inlake = Path(lake).contains_points(np.c_[X.ravel(), Y.ravel()], radius=0.09).reshape(X.shape)
    ok = inside & ~near_creek & ~inlake
    for a in avoid:
        ok &= seg_dist(X, Y, a) > 0.07
    lots = P.contains_points(np.c_[X.ravel(), Y.ravel()], radius=-0.008).reshape(X.shape) & (T.creek_dist(X, Y) > 0.035) & ~(
        Path(lake).contains_points(np.c_[X.ravel(), Y.ravel()], radius=0.03).reshape(X.shape) if lake is not None else np.zeros_like(inside))
    for a in avoid:
        lots &= seg_dist(X, Y, a) > 0.035
    for hp in holes:
        hm = Path(hp).contains_points(np.c_[X.ravel(), Y.ravel()], radius=0.01).reshape(X.shape)
        lots &= ~hm
        inside &= ~Path(hp).contains_points(np.c_[X.ravel(), Y.ravel()], radius=0.05).reshape(X.shape)
    for hp in holes:
        ok &= ~Path(hp).contains_points(np.c_[X.ravel(), Y.ravel()], radius=0.05).reshape(X.shape)
    fp = [np.array(l) for l in contourpy.contour_generator(gx, gy, lots.astype(float)).lines(0.5) if len(l) > 8]
    gyy, gxx = np.gradient(H, step)
    G = np.hypot(gxx, gyy)
    gmed = float(np.median(G[ok])) if ok.any() else 5.0
    interval = max(gmed, 2.0) * spacing
    gen = contourpy.contour_generator(gx, gy, H)

    def okat(pts):
        ix = np.clip(((pts[:, 0] - gx[0]) / step).round().astype(int), 0, len(gx) - 1)
        iy = np.clip(((pts[:, 1] - gy[0]) / step).round().astype(int), 0, len(gy) - 1)
        return ok[iy, ix]

    def grad_at(x, y):
        ix = int(np.clip(round((x - gx[0]) / step), 1, len(gx) - 2)); iy = int(np.clip(round((y - gy[0]) / step), 1, len(gy) - 2))
        return gxx[iy, ix], gyy[iy, ix], ok[iy, ix]

    streets, bulbs, buildings = [], [], []
    phase = rng.uniform(0, interval)
    lv = H[ok].min() + phase if ok.any() else 1e9
    hmax = H[ok].max() if ok.any() else 0
    while lv < hmax:
        for line in gen.lines(lv):
            for piece in _pieces(line, okat(line)):
                if _length(piece) > 0.1:
                    streets.append(piece)
        lv += interval
    # ends that stop at a creek or lake become cul-de-sacs; ends at the edge are stub-outs
    edge = Path(poly)
    for s in streets:
        for e in (s[0], s[-1]):
            if edge.contains_point(e, radius=-0.09):
                bulbs.append(tuple(e))
    # short downhill courts off the streets
    stems = []
    if kind == "houses":
        for s in streets:
            L = _length(s)
            seglen = np.r_[0, np.cumsum(np.hypot(np.diff(s[:, 0]), np.diff(s[:, 1])))]
            d = rng.uniform(0.05, 0.15)
            while d < L - 0.05:
                if rng.random() < 0.55:
                    k = int(np.searchsorted(seglen, d))
                    x, y = s[min(k, len(s) - 1)]
                    pts = [(x, y)]
                    n = int(rng.uniform(0.07, 0.12) / 0.015)
                    good = True
                    for _ in range(n):
                        ax, ay, okk = grad_at(*pts[-1])
                        g = math.hypot(ax, ay) or 1
                        nx, ny = pts[-1][0] - ax / g * 0.015, pts[-1][1] - ay / g * 0.015
                        _, _, okn = grad_at(nx, ny)
                        if not okn:
                            good = len(pts) > 3
                            break
                        pts.append((nx, ny))
                    if good and len(pts) > 3:
                        stems.append(np.array(pts)); bulbs.append(pts[-1])
                d += rng.uniform(0.14, 0.24)
    # spines: from each entrance walk uphill
    spines = []
    for (ex, ey) in (entrances or []):
        pts = [(ex, ey)]
        for _ in range(140):
            ax, ay, okk = grad_at(*pts[-1])
            g = math.hypot(ax, ay)
            if g < 0.3:
                break
            nx, ny = pts[-1][0] + ax / g * 0.015, pts[-1][1] + ay / g * 0.015
            if not P.contains_point((nx, ny), radius=-0.03) or T.creek_dist(np.array(nx), np.array(ny)) < buffer:
                break
            pts.append((nx, ny))
        if len(pts) > 2:
            spines.append(np.array(pts))
    # cross streets: every ~0.35 km along the longer contour streets, run up and down the slope to close loops
    if kind == "houses":
        for s in streets:
            L = _length(s)
            if L < 0.45:
                continue
            seglen = np.r_[0, np.cumsum(np.hypot(np.diff(s[:, 0]), np.diff(s[:, 1])))]
            d = rng.uniform(0.12, 0.3)
            while d < L - 0.12:
                k = min(int(np.searchsorted(seglen, d)), len(s) - 1)
                for sign in (1, -1):
                    pts = [tuple(s[k])]
                    for _ in range(int(spacing * 1.25 / 0.015)):
                        ax, ay, _ = grad_at(*pts[-1])
                        g = math.hypot(ax, ay) or 1
                        nx, ny = pts[-1][0] + sign * ax / g * 0.015, pts[-1][1] + sign * ay / g * 0.015
                        if not grad_at(nx, ny)[2]:
                            break
                        pts.append((nx, ny))
                    if len(pts) > 4:
                        spines.append(np.array(pts))
                d += rng.uniform(0.3, 0.45)
    if kind == "apartments":
        for s in streets:
            L = _length(s)
            seglen = np.r_[0, np.cumsum(np.hypot(np.diff(s[:, 0]), np.diff(s[:, 1])))]
            d = 0.04
            while d < L - 0.04:
                k = int(np.searchsorted(seglen, d)); k = min(max(k, 1), len(s) - 1)
                (x0, y0), (x1, y1) = s[k - 1], s[k]
                a = math.atan2(y1 - y0, x1 - x0)
                for side in (-1, 1):
                    buildings.append((x1 - math.sin(a) * 0.035 * side, y1 + math.cos(a) * 0.035 * side, a))
                d += 0.075
    # detention pond at the low corner
    pond = None
    if ok.any() and kind == "houses":
        Hm = np.where(ok, H, np.inf)
        iy, ix = np.unravel_index(np.argmin(Hm), H.shape)
        pond = (gx[ix], gy[iy])
    return dict(footprint=fp, streets=streets, stems=stems, spines=spines, bulbs=bulbs, buildings=buildings, pond=pond)
