"""Communities of phases (round 04). km, x east, y south. Exploration only.

From the reference images Jason pasted on 2026-12-08 (from his Perplexity research):
- Levittown aerials: families of 6-10 gently curving parallel streets that bend together and
  often fan; each tract has its own curve and the next one turns another way; straight
  arterials cut through; the built edge meets rectangular farm fields squarely.
- Los Rios community plan: one contiguous community of many named phases, each with its own
  pattern (long rows, curved rows, estates with big lots); boulevards through it; schools and a
  town centre as large campuses; creek greenbelts and ponds at the edges.
- 1990s-2000s aerials: horseshoe loops with an inner court; pie-shaped lots round each bulb;
  larger lots on the older cul-de-sacs.

A community is an irregular region (bounded by creeks, the Parkway, holdout farms, arterials)
partitioned into phases with wobbly boundaries. Each phase gets a style and its own curve.
"""
import math
import numpy as np
import contourpy
from matplotlib.path import Path
from topo import seg_dist
from topo2 import SEC, _chamfer
from topo3 import _pieces, _len

STEP = 0.01
APT_GAP = 6   # street samples between apartment buildings
STYLES = {
    #            lot    setback block
    "rows":    (0.024, 0.021, 0.086),   # Levittown-like banana rows with cross streets
    "loops":   (0.022, 0.020, 0.082),   # 2000s: rows paired into long loops, courts at loose ends
    "courts":  (0.026, 0.022, 0.090),   # 1990s: curving collector, courts both sides
    "estates": (0.045, 0.034, 0.130),   # big lots, long courts
    "apartments": (0.0, 0.0, 0.10),
}


def style_hint(styles):
    return styles if isinstance(styles, str) else None


def mile_lines(x0, x1, y0, y1):
    out = []
    i = math.floor(x0 / SEC)
    while i * SEC <= x1:
        out.append(np.array([(i * SEC, y0), (i * SEC, y1)])); i += 1
    j = math.floor(y0 / SEC)
    while j * SEC <= y1:
        out.append(np.array([(x0, j * SEC), (x1, j * SEC)])); j += 1
    return out


def community(T, poly, n_phase, seed, styles, holes=(), avoid=(), lake=None, boulevards=(), farms=(), era_split=None,
              cut_lines=(), min_houses=0, ponds=False, greenbelt=0.04):
    rng = np.random.default_rng(seed)
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    x0, x1, y0, y1 = min(xs) - 0.05, max(xs) + 0.05, min(ys) - 0.05, max(ys) + 0.05
    gx = np.arange(x0, x1, STEP); gy = np.arange(y0, y1, STEP)
    X, Y = np.meshgrid(gx, gy)
    pts = np.c_[X.ravel(), Y.ravel()]
    region = Path(poly).contains_points(pts).reshape(X.shape)
    region &= T.creek_dist(X, Y) > greenbelt
    for hp in list(holes) + list(farms):
        region &= ~Path(hp).contains_points(pts, radius=0.01).reshape(X.shape)
    for a in avoid:
        region &= seg_dist(X, Y, a) > 0.05
    for b in boulevards:
        region &= seg_dist(X, Y, b) > 0.03
    if lake is not None:
        region &= ~Path(lake).contains_points(pts, radius=0.04).reshape(X.shape)
    for c in cut_lines:   # arterials: phases sit either side, never across
        region &= seg_dist(X, Y, c) > 0.03
    # phase seeds, spread out; weighted (power) partition with a wobble so edges are irregular
    cells = np.argwhere(region)
    seeds = []
    tries = 0
    while len(seeds) < n_phase and tries < 5000:
        i, j = cells[rng.integers(len(cells))]
        p = (gx[j], gy[i])
        if all(math.hypot(p[0] - q[0], p[1] - q[1]) > 0.38 for q in seeds):
            seeds.append(p)
        tries += 1
    wts = rng.uniform(0, 0.18, len(seeds))
    wob = np.zeros(X.shape)
    for _ in range(4):
        fx, fy, ph = rng.uniform(2, 7), rng.uniform(2, 7), rng.uniform(0, 6.3)
        wob += 0.03 * np.sin(fx * X + ph) * np.cos(fy * Y - ph)
    D = np.stack([np.hypot(X - sx, Y - sy) - w for (sx, sy), w in zip(seeds, wts)])
    D += wob[None] * rng.uniform(0.6, 1.4, len(seeds))[:, None, None]
    label = np.argmin(D, axis=0)
    connect = mile_lines(x0, x1, y0, y1) + [np.array(b) for b in boulevards]
    phases = []
    built_streets = []
    order = np.argsort([math.hypot(s[0], s[1]) for s in seeds])   # nearer the city first
    for rank, k in enumerate(order):
        own = region & (label == k)
        if own.sum() < (60 if style_hint(styles) == 'apartments' else 400):
            continue
        ii, jj = np.where(own)
        i0, i1, j0, j1 = max(ii.min() - 6, 0), ii.max() + 7, max(jj.min() - 6, 0), jj.max() + 7
        style = styles[int(rng.integers(len(styles)))] if isinstance(styles, list) else styles
        res = _layout(T, own[i0:i1, j0:j1], gx[j0:j1], gy[i0:i1], rng, style, connect + built_streets, ponds=ponds)
        if style != "apartments" and len(res["houses"]) < min_houses:
            continue
        res["era"] = 5 if (era_split is None or rank < era_split * len(order)) else 6
        res["style"] = style
        built_streets += [s for s in res["collectors"]]
        phases.append(res)
    return phases


def _layout(T, own, gx, gy, rng, style, connect, ponds=False):
    X, Y = np.meshgrid(gx, gy)
    land = own
    inset = _chamfer(~land) * STEP
    road_ok = inset >= 0.03
    LOT, SETBACK, BLOCK = STYLES[style]
    if style == "apartments":
        BLOCK = 0.1

    def at(mask, P):
        i = np.clip(((P[:, 1] - gy[0]) / STEP).round().astype(int), 0, len(gy) - 1)
        j = np.clip(((P[:, 0] - gx[0]) / STEP).round().astype(int), 0, len(gx) - 1)
        return mask[i, j]

    def clip(P, minlen=0.06):
        return [p for p in _pieces(P, at(road_ok, P)) if _len(p) >= minlen]

    # orientation: the phase's long axis (principal component), turned a little by the designer
    ii, jj = np.where(land)
    px, py = gx[jj], gy[ii]
    cx, cy = px.mean(), py.mean()
    cov = np.cov(np.c_[px - cx, py - cy].T)
    evals, evecs = np.linalg.eigh(cov)
    phi = math.atan2(evecs[1, 1], evecs[0, 1]) + rng.normal(0, 0.35)
    cu, su = math.cos(phi), math.sin(phi)
    to_xy = lambda u, w: np.c_[cx + u * cu - w * su, cy + u * su + w * cu]
    Uc = (px - cx) * cu + (py - cy) * su; Wc = -(px - cx) * su + (py - cy) * cu
    umin, umax, wmin, wmax = Uc.min(), Uc.max(), Wc.min(), Wc.max()
    uu = np.arange(umin - 0.15, umax + 0.15, 0.01)
    # each phase its own curve: a sweep, a wave, and a fan
    kappa = rng.choice([-1, 1]) * rng.uniform(0.3, 1.1)
    A_, lam, ph = rng.uniform(0.0, 0.06), rng.uniform(0.3, 0.6), rng.uniform(0, 6.3)
    fan = rng.uniform(-0.35, 0.35)
    bend = lambda u: kappa * u * u + A_ * np.sin(u / lam + ph)
    rowsp = lambda u: BLOCK * (1 + fan * (u - umin) / max(umax - umin, 0.1))
    locals_, collectors, bulbs = [], [], []

    def cross(u, ws, we):
        ww = np.arange(ws, we, 0.01)
        return to_xy(np.full_like(ww, u), ww + bend(u))

    if style in ("rows", "loops", "apartments"):
        rows = []
        k = 0
        w0 = wmin + rng.uniform(0.03, 0.06)
        while k < 200:
            wk = w0 + k * rowsp(uu)
            if wk.min() > wmax + 0.05:
                break
            rows.append(clip(to_xy(uu, wk + bend(uu)), 0.1)); k += 1
        um = (umin + umax) / 2 + rng.uniform(-0.15, 0.15)
        collectors += clip(cross(um, wmin - 0.2, wmax + 0.4))
        if style in ("rows", "apartments"):
            for r in rows:
                locals_ += r
            blk = rng.uniform(0.28, 0.42)
            for direction in (-1, 1):
                u = um + direction * blk
                while umin < u < umax:
                    locals_ += clip(cross(u, wmin - 0.2, wmax + 0.4)); u += direction * blk
        else:
            off = int(rng.integers(2))
            closed = set()
            for k, r in enumerate(rows):
                locals_ += r
                if (k + off) % 2 == 0 and k + 1 < len(rows):
                    for a, p in enumerate(r):
                        for b, q in enumerate(rows[k + 1]):
                            for e in (0, -1):
                                pe, qe = p[e], q[e]
                                if np.hypot(*(pe - qe)) < BLOCK * 1.7:
                                    out = pe - p[min(6, len(p) - 1)] if e == 0 else pe - p[-7 if len(p) > 7 else 0]
                                    n = np.hypot(*out) or 1
                                    mid = (pe + qe) / 2 + out / n * BLOCK * 0.35
                                    t = np.linspace(0, 1, 9)[:, None]
                                    arc = (1 - t) ** 2 * pe + 2 * (1 - t) * t * mid + t ** 2 * qe
                                    locals_.append(arc)
                                    closed.add((k, a, e)); closed.add((k + 1, b, e))
            for k, r in enumerate(rows):
                for a, p in enumerate(r):
                    for e in (0, -1):
                        if (k, a, e) not in closed and rng.random() < 0.8:
                            bulbs.append(tuple(p[e]))
    else:  # courts / estates: curving spines with courts both sides
        gap = 0.36 if style == "courts" else 0.5
        n = max(1, int((wmax - wmin) / gap + 0.5)); gap = (wmax - wmin) / n
        spines = []
        for i in range(n):
            ws = wmin + gap * (i + 0.5)
            ps = clip(to_xy(uu, ws + bend(uu) * 0.7), 0.15)
            (collectors if i == n // 2 else locals_).extend(ps); spines += ps
        if n > 1:
            for u in (umin + 0.1 + rng.uniform(0, 0.1), umax - 0.1 - rng.uniform(0, 0.1)):
                locals_ += clip(cross(u, wmin + gap / 2 - 0.03, wmax - gap / 2 + 0.03))
        step = 0.11 if style == "courts" else 0.17
        for piece in spines:
            L = np.r_[0, np.cumsum(np.hypot(np.diff(piece[:, 0]), np.diff(piece[:, 1])))]
            s = rng.uniform(0.05, 0.1)
            while s < L[-1] - 0.05:
                k = min(max(int(np.searchsorted(L, s)), 1), len(piece) - 1)
                tx, ty = piece[k] - piece[k - 1]; nrm = math.hypot(tx, ty) or 1
                nx, ny = -ty / nrm, tx / nrm
                for sd in (1, -1):
                    ln = min(gap / 2 - 0.03, 0.2 if style == "estates" else 0.17) * rng.uniform(0.75, 1.0)
                    bendc = rng.normal(0, 0.6)
                    q = np.array([piece[k] + sd * np.array([nx, ny]) * d + np.array([tx, ty]) / nrm * bendc * d * d
                                  for d in np.arange(0.0, ln, 0.01)])
                    for p in clip(q, 0.05):
                        locals_.append(p); bulbs.append(tuple(p[-1]))
                s += step * rng.uniform(0.9, 1.15)
    # connect the collector to an arterial, a boulevard or a street of an earlier phase
    links = []
    if collectors or locals_:
        src = collectors or locals_
        best = None
        for st in src:
            for P in connect:
                d = seg_dist(st[:, 0], st[:, 1], [tuple(p) for p in P])
                m = int(np.argmin(d))
                if best is None or d[m] < best[0]:
                    best = (d[m], st[m], P)
        if best is not None and best[0] < 0.22:
            a = best[1]; P = best[2]
            dd = np.hypot(np.asarray(P)[:, 0] - a[0], np.asarray(P)[:, 1] - a[1]) if len(P) > 2 else None
            if dd is not None:
                b = np.asarray(P)[int(np.argmin(dd))]
            else:
                (x1, y1), (x2, y2) = P
                dx, dy = x2 - x1, y2 - y1; t = np.clip(((a[0] - x1) * dx + (a[1] - y1) * dy) / (dx * dx + dy * dy), 0, 1)
                b = np.array([x1 + t * dx, y1 + t * dy])
            links.append(np.array([a, b]))
    allst = collectors + locals_
    # houses
    snet = np.zeros(X.shape, bool)
    for st in allst + links:
        i = np.clip(((st[:, 1] - gy[0]) / STEP).round().astype(int), 0, len(gy) - 1)
        j = np.clip(((st[:, 0] - gx[0]) / STEP).round().astype(int), 0, len(gx) - 1)
        snet[i, j] = True
    sdist = _chamfer(snet) * STEP
    hocc = np.zeros(X.shape, bool)
    houses, buildings = [], []

    def place(x, y, ang, r=1):
        i = int(round((y - gy[0]) / STEP)); j = int(round((x - gx[0]) / STEP))
        if not (0 <= i < len(gy) and 0 <= j < len(gx)) or not land[i, j] or sdist[i, j] < 0.013 or hocc[i, j]:
            return
        houses.append((x, y, ang))
        hocc[max(i - r, 0):i + r + 1, max(j - r, 0):j + r + 1] = True

    if style == "apartments":
        for st in allst:
            for k in range(3, len(st) - 1, APT_GAP):
                a = math.atan2(st[k + 1][1] - st[k][1], st[k + 1][0] - st[k][0])
                for sdn in (-1, 1):
                    bx, by = st[k][0] - math.sin(a) * 0.035 * sdn, st[k][1] + math.cos(a) * 0.035 * sdn
                    i = int(round((by - gy[0]) / STEP)); j = int(round((bx - gx[0]) / STEP))
                    if 0 <= i < len(gy) and 0 <= j < len(gx) and land[i, j]:
                        buildings.append((bx, by, a))
    else:
        r = 2 if style == "estates" else 1
        for st in allst:
            L = np.r_[0, np.cumsum(np.hypot(np.diff(st[:, 0]), np.diff(st[:, 1])))]
            s = LOT / 2
            while s < L[-1]:
                k = min(max(int(np.searchsorted(L, s)), 1), len(st) - 1)
                tx, ty = st[k] - st[k - 1]; nn = math.hypot(tx, ty) or 1
                for sd in (1, -1):
                    place(st[k][0] - sd * ty / nn * SETBACK, st[k][1] + sd * tx / nn * SETBACK, math.atan2(ty, tx), r)
                s += LOT
        for (bx, by) in bulbs:
            n = 6 if style == "estates" else 8
            rr = 0.05 if style == "estates" else 0.034
            for q in range(n):
                a = q / n * 2 * math.pi
                place(bx + math.cos(a) * rr, by + math.sin(a) * rr, a + math.pi / 2, r)
    built = np.zeros(X.shape, bool)
    rad = 4 if style == "estates" else 3
    for (x, y, *_r) in houses + buildings:
        i = int(round((y - gy[0]) / STEP)); j = int(round((x - gx[0]) / STEP))
        built[max(i - rad, 0):i + rad + 1, max(j - rad, 0):j + rad + 1] = True
    built |= snet
    built &= land
    fp = [np.array(l) for l in contourpy.contour_generator(gx, gy, built.astype(float)).lines(0.5) if len(l) > 6]
    pond = None
    if ponds and style != "apartments" and rng.random() < 0.7:
        # detention pond in the lowest unbuilt corner of the phase
        H = T.h(X, Y)
        open_ = land & ~built & (_chamfer(built) * STEP > 0.02)
        if open_.sum() > 15:
            Hm = np.where(open_, H, np.inf); iy, ix = np.unravel_index(np.argmin(Hm), H.shape); pond = (gx[ix], gy[iy])
    return dict(footprint=fp, collectors=collectors + links, streets=[], stems=locals_, spines=[], bulbs=bulbs,
                buildings=buildings, houses=houses, pond=pond)
