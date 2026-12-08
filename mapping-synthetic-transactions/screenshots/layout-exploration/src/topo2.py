"""Designed-subdivision generator (round 03). km, x east, y south.
A tract is a union of farm pieces (multiples of a 40-acre unit). Its network is built the way a
1990s engineer would: one collector from the arterial entrance, curving toward the far side and
favouring high ground; side streets branching off it, bending a little; ends that meet another
street close a loop, others end in a court. Terrain only nudges: collectors drift uphill, side
streets drift toward the creek, the pond sits at the low outfall. Exploration only.
"""
import math
import numpy as np
import contourpy
from matplotlib.path import Path
from topo import seg_dist

U = 1.609 / 4      # forty-acre unit
SEC = 1.609
STEP = 0.01        # grid
WALK = 0.015       # street step


def tract(T, rects, seed, lake=None, avoid=(), holes=(), kind="houses", entrances=None, clear=0.085):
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
    free = own.copy()
    if lake is not None:
        free &= ~Path(lake).contains_points(np.c_[X.ravel(), Y.ravel()], radius=0.03).reshape(X.shape)
    for a in avoid:
        free &= seg_dist(X, Y, a) > 0.05
    for hp in holes:
        free &= ~Path(hp).contains_points(np.c_[X.ravel(), Y.ravel()], radius=0.02).reshape(X.shape)
    lotland = free & (cd > 0.035)
    # streets keep a lot's depth from the tract edge and from the creek strip
    edge_d = _dist_to_false(lotland)
    road_ok = edge_d >= 0.04
    H = T.h(X, Y)
    gyy, gxx = np.gradient(H, STEP)
    occ = np.zeros(X.shape, bool)
    net = np.zeros(X.shape, bool)

    def idx(x, y):
        return int(round((y - gy[0]) / STEP)), int(round((x - gx[0]) / STEP))

    def inb(i, j):
        return 0 <= i < X.shape[0] and 0 <= j < X.shape[1]

    def can(x, y, ignore_occ=False):
        i, j = idx(x, y)
        return inb(i, j) and road_ok[i, j] and (ignore_occ or not occ[i, j])

    def mark(path, r):
        n = int(r / STEP) + 1
        for (x, y) in path:
            i, j = idx(x, y)
            i0, i1, j0, j1 = max(i - n, 0), min(i + n + 1, X.shape[0]), max(j - n, 0), min(j + n + 1, X.shape[1])
            sub = (np.arange(i0, i1)[:, None] - i) ** 2 + (np.arange(j0, j1)[None, :] - j) ** 2 <= n * n
            occ[i0:i1, j0:j1] |= sub
            m = 1
            net[max(i - m, 0):i + m + 1, max(j - m, 0):j + m + 1] = True

    def grad(x, y):
        i, j = idx(x, y)
        i = min(max(i, 0), X.shape[0] - 1); j = min(max(j, 0), X.shape[1] - 1)
        return gxx[i, j], gyy[i, j]

    def walk(x, y, hd, max_len, bias, target=None, free_start=0.09):
        pts = [(x, y)]; L = 0.0; curv = rng.normal(0, 0.012); why = "len"
        while L < max_len:
            curv = float(np.clip(curv + rng.normal(0, 0.006), -0.035, 0.035))
            want = hd + curv
            gx_, gy_ = grad(*pts[-1]); g = math.hypot(gx_, gy_)
            if g > 0.5 and bias:
                ga = math.atan2(gy_, gx_) if bias > 0 else math.atan2(-gy_, -gx_)
                want += abs(bias) * math.sin(ga - want) * 0.5
            if target is not None:
                ta = math.atan2(target[1] - pts[-1][1], target[0] - pts[-1][0])
                want += 0.08 * math.sin(ta - want)
            ok = False
            for dt in (0, 0.12, -0.12, 0.25, -0.25, 0.4, -0.4):
                a = want + dt
                nx, ny = pts[-1][0] + math.cos(a) * WALK, pts[-1][1] + math.sin(a) * WALK
                lx, ly = pts[-1][0] + math.cos(a) * 0.05, pts[-1][1] + math.sin(a) * 0.05
                ign = L < free_start
                if can(nx, ny, ign) and (can(lx, ly, ign) or dt != 0 or L < free_start):
                    hd = a; ok = True; break
            if not ok:
                i, j = idx(*pts[-1])
                why = "occ" if any(inb(*idx(pts[-1][0] + math.cos(hd) * d, pts[-1][1] + math.sin(hd) * d)) and
                                   occ[idx(pts[-1][0] + math.cos(hd) * d, pts[-1][1] + math.sin(hd) * d)]
                                   for d in (0.03, 0.06, 0.1)) else "edge"
                break
            pts.append((nx, ny)); L += WALK
        return np.array(pts), hd, why

    # entrances: on a mile line if the tract touches one, else on its longest outer edge
    if not entrances:
        cands = []
        for a, b, c, d in R:
            for (ex, ey, nx_, ny_, onmile) in [((a + c) / 2, b, 0, 1, abs(b / SEC - round(b / SEC)) < 0.01),
                                               ((a + c) / 2, d, 0, -1, abs(d / SEC - round(d / SEC)) < 0.01),
                                               (a, (b + d) / 2, 1, 0, abs(a / SEC - round(a / SEC)) < 0.01),
                                               (c, (b + d) / 2, -1, 0, abs(c / SEC - round(c / SEC)) < 0.01)]:
                px, py = ex + nx_ * 0.02, ey + ny_ * 0.02
                i, j = idx(px - nx_ * 0.04, py - ny_ * 0.04)
                outside = not (inb(i, j) and own[i, j])
                if outside:
                    cands.append((2 if onmile else 1, rng.random(), ex, ey, nx_, ny_))
        cands.sort(reverse=True)
        entrances = [(c[2] + (rng.uniform(-0.12, 0.12) if c[4] == 0 else 0), c[3] + (rng.uniform(-0.12, 0.12) if c[5] == 0 else 0), c[4], c[5]) for c in cands[:1 if len(R) < 3 else 2]]
    collectors, sides, links, bulbs, buildings = [], [], [], [], []
    # far target: the free cell farthest from the first entrance, weighted to high ground
    fi = np.argwhere(road_ok)
    if len(fi) == 0:
        return dict(footprint=[], streets=[], stems=[], spines=[], bulbs=[], buildings=[], pond=None)
    for (ex, ey, nx_, ny_) in entrances:
        # walk inward until the road zone starts
        sx, sy = ex, ey
        for _ in range(12):
            if can(sx, sy, True):
                break
            sx += nx_ * STEP; sy += ny_ * STEP
        d2 = (gx[fi[:, 1]] - ex) ** 2 + (gy[fi[:, 0]] - ey) ** 2
        score = d2 + 0.0004 * H[fi[:, 0], fi[:, 1]]
        k = int(np.argmax(score)); tgt = (gx[fi[k, 1]], gy[fi[k, 0]])
        path, _, why = walk(sx, sy, math.atan2(ny_, nx_), 1.6, bias=0.25, target=tgt, free_start=0.12)
        path = np.vstack([[ex, ey], path])
        collectors.append(path); mark(path, clear)
    queue = [(c, 0) for c in collectors]
    while queue:
        st, depth = queue.pop(0)
        if len(st) < 6:
            continue
        seglen = np.r_[0, np.cumsum(np.hypot(np.diff(st[:, 0]), np.diff(st[:, 1])))]
        d = rng.uniform(0.09, 0.15)
        while d < seglen[-1] - 0.05:
            k = min(int(np.searchsorted(seglen, d)), len(st) - 2)
            hx, hy = st[k + 1] - st[k]; h0 = math.atan2(hy, hx)
            for side in (1, -1):
                if rng.random() > 0.9:
                    continue
                a = h0 + side * (math.pi / 2 + rng.normal(0, 0.25))
                br, hd, why = walk(st[k][0], st[k][1], a, 0.75 if depth < 2 else 0.4, bias=-0.15)
                if seglen[-1] and len(br) * WALK < 0.07:
                    continue
                mark(br[3:], clear)
                sides.append(br)
                end = br[-1]
                # close a loop if another street is just ahead
                closed = False
                if why == "occ" and rng.random() < 0.7:
                    best = None
                    for other in collectors + sides[:-1]:
                        dd = np.hypot(other[:, 0] - end[0], other[:, 1] - end[1])
                        m = int(np.argmin(dd))
                        if dd[m] < 0.14 and (best is None or dd[m] < best[0]):
                            best = (dd[m], other[m])
                    if best is not None and best[0] > 0.02:
                        links.append(np.array([end, best[1]])); closed = True
                if not closed:
                    bulbs.append(tuple(end))
                if len(br) * WALK > 0.3 and depth < 2:
                    queue.append((br, depth + 1))
            d += rng.uniform(0.17, 0.24)
    # apartments: buildings along the drives
    if kind == "apartments":
        for st in collectors + sides:
            for k in range(2, len(st) - 1, 5):
                a = math.atan2(st[k + 1][1] - st[k][1], st[k + 1][0] - st[k][0])
                for s in (-1, 1):
                    buildings.append((st[k][0] - math.sin(a) * 0.035 * s, st[k][1] + math.cos(a) * 0.035 * s, a))
    # footprint: the lots, a lot's depth either side of the streets
    reach = _dist_to_true(net) <= 0.05
    built = reach & lotland
    fp = [np.array(l) for l in contourpy.contour_generator(gx, gy, built.astype(float)).lines(0.5) if len(l) > 6]
    pond = None
    if kind == "houses" and built.any():
        Hm = np.where(free & ~built & (cd > 0.02), H, np.inf)
        if np.isfinite(Hm).any():
            iy, ix = np.unravel_index(np.argmin(Hm), H.shape); pond = (gx[ix], gy[iy])
    return dict(footprint=fp, collectors=collectors, streets=[], stems=sides, spines=links, bulbs=bulbs,
                buildings=buildings, pond=pond)


def _dist_to_false(mask):
    """Approximate distance (km) from each True cell to the nearest False cell (chamfer)."""
    return _chamfer(~mask) * STEP


def _dist_to_true(mask):
    return _chamfer(mask) * STEP


def _chamfer(src):
    INF = 1e6
    d = np.where(src, 0.0, INF)
    h, w = d.shape
    r2 = math.sqrt(2)
    for i in range(h):
        row = d[i]
        if i > 0:
            up = d[i - 1]
            row[:] = np.minimum(row, up + 1)
            row[1:] = np.minimum(row[1:], up[:-1] + r2)
            row[:-1] = np.minimum(row[:-1], up[1:] + r2)
        for j in range(1, w):
            if row[j - 1] + 1 < row[j]:
                row[j] = row[j - 1] + 1
    for i in range(h - 1, -1, -1):
        row = d[i]
        if i < h - 1:
            dn = d[i + 1]
            row[:] = np.minimum(row, dn + 1)
            row[1:] = np.minimum(row[1:], dn[:-1] + r2)
            row[:-1] = np.minimum(row[:-1], dn[1:] + r2)
        for j in range(w - 2, -1, -1):
            if row[j + 1] + 1 < row[j]:
                row[j] = row[j + 1] + 1
    return d
