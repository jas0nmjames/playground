// ===== Medianville · routes on the plan's streets (movers, decision 3.37) =====
// Shortest paths on the road graph that the plan's county.json (MVPlan.BASE) already carries: no new data file. The graph is built once,
// on demand, from the county's roads in slices (so a frame never stalls): every road's polyline is split where another road
// crosses it or ends on it (within 1 m), and the pieces become edges. A trip is then an A* search from the street nearest the
// household's address to the street nearest the place, cached by building pair. Nothing here draws or needs WebGL.
// Coordinates are plan metres: +x east, +z south (the viewer's -z is north).
(function (root) {
  const CELL = 200, SNAP = 1.0, MERGE = 2, BRIDGE = 45; // grid cell (m); an endpoint this close to another road joins it (m); node key resolution (per m)

  function Router(roads) {
    this.roads = roads; this.ready = false; this.stats = { nodes: 0, edges: 0, segments: 0, ms: 0 };
    this._cache = new Map(); this._order = [];
  }
  // build in slices: returns a promise (resolves when ready). slice: segments per slice.
  Router.prototype.build = function (slice = 6000, yieldFn = () => new Promise((r) => setTimeout(r, 0))) {
    if (this._p) return this._p;
    const t0 = Date.now();
    this._p = (async () => {
      const roads = this.roads, X0 = [], Z0 = [], X1 = [], Z1 = [], RD = [];
      for (let ri = 0; ri < roads.length; ri++) { const p = roads[ri].pts; for (let i = 0; i + 1 < p.length; i++) { if (p[i][0] === p[i + 1][0] && p[i][1] === p[i + 1][1]) continue; X0.push(p[i][0]); Z0.push(p[i][1]); X1.push(p[i + 1][0]); Z1.push(p[i + 1][1]); RD.push(ri); } }
      const N = X0.length, grid = new Map();
      const ck = (gx, gz) => gx * 100003 + gz;
      for (let s = 0; s < N; s++) {
        const gx0 = Math.floor(Math.min(X0[s], X1[s]) / CELL), gx1 = Math.floor(Math.max(X0[s], X1[s]) / CELL), gz0 = Math.floor(Math.min(Z0[s], Z1[s]) / CELL), gz1 = Math.floor(Math.max(Z0[s], Z1[s]) / CELL);
        for (let gx = gx0; gx <= gx1; gx++) for (let gz = gz0; gz <= gz1; gz++) { const k = ck(gx, gz); let a = grid.get(k); if (!a) grid.set(k, (a = [])); a.push(s); }
      }
      this._seg = { X0, Z0, X1, Z1, RD, N }; this._grid = grid; this._ck = ck;
      const splits = new Array(N); // per segment: flat [t, x, z, …]
      const stamp = new Int32Array(N).fill(-1);
      for (let s = 0; s < N; s++) {
        if (s % slice === 0 && s) await yieldFn();
        const ax = X0[s], az = Z0[s], bx = X1[s], bz = Z1[s], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
        const gx0 = Math.floor(Math.min(ax, bx) / CELL), gx1 = Math.floor(Math.max(ax, bx) / CELL), gz0 = Math.floor(Math.min(az, bz) / CELL), gz1 = Math.floor(Math.max(az, bz) / CELL);
        for (let gx = gx0; gx <= gx1; gx++) for (let gz = gz0; gz <= gz1; gz++) {
          const list = grid.get(ck(gx, gz)); if (!list) continue;
          for (const j of list) {
            if (j <= s || stamp[j] === s || RD[j] === RD[s]) continue; stamp[j] = s;
            const cx = X0[j], cz = Z0[j], ex = X1[j], ez = Z1[j], fx = ex - cx, fz = ez - cz;
            const d1 = dx * (cz - az) - dz * (cx - ax), d2 = dx * (ez - az) - dz * (ex - ax), d3 = fx * (az - cz) - fz * (ax - cx), d4 = fx * (bz - cz) - fz * (bx - cx);
            if (d1 * d2 < 0 && d3 * d4 < 0) {
              const t = d3 / (d3 - d4), u = d1 / (d1 - d2), x = ax + dx * t, z = az + dz * t;
              (splits[s] || (splits[s] = [])).push(t, x, z); (splits[j] || (splits[j] = [])).push(u, x, z);
            } else {
              // a road's end (or bend) lying on this segment, or this segment's end on the other
              for (let q = 0; q < 2; q++) {
                const px = q ? ex : cx, pz = q ? ez : cz, t = L2 ? ((px - ax) * dx + (pz - az) * dz) / L2 : 0;
                if (t > 0.0005 && t < 0.9995 && Math.hypot(ax + dx * t - px, az + dz * t - pz) <= SNAP) (splits[s] || (splits[s] = [])).push(t, px, pz);
              }
              const M2 = fx * fx + fz * fz;
              for (let q = 0; q < 2; q++) {
                const px = q ? bx : ax, pz = q ? bz : az, u = M2 ? ((px - cx) * fx + (pz - cz) * fz) / M2 : 0;
                if (u > 0.0005 && u < 0.9995 && Math.hypot(cx + fx * u - px, cz + fz * u - pz) <= SNAP) (splits[j] || (splits[j] = [])).push(u, px, pz);
              }
            }
          }
        }
      }
      // nodes and edges
      const nid = new Map(), nx = [], nz = [], from = [], to = [], len = [], seg = [];
      const node = (x, z) => { const k = Math.round(x * MERGE) * 4000003 + Math.round(z * MERGE); let i = nid.get(k); if (i === undefined) { i = nx.length; nid.set(k, i); nx.push(x); nz.push(z); } return i; };
      for (let s = 0; s < N; s++) {
        if (s % (slice * 2) === 0 && s) await yieldFn();
        const pts = [[0, X0[s], Z0[s]]]; const sp = splits[s];
        if (sp) { const a = []; for (let k = 0; k < sp.length; k += 3) a.push([sp[k], sp[k + 1], sp[k + 2]]); a.sort((p, q) => p[0] - q[0]); for (const p of a) pts.push(p); }
        pts.push([1, X1[s], Z1[s]]);
        let prev = node(pts[0][1], pts[0][2]);
        for (let k = 1; k < pts.length; k++) {
          const cur = node(pts[k][1], pts[k][2]); if (cur === prev) continue;
          const l = Math.hypot(nx[cur] - nx[prev], nz[cur] - nz[prev]);
          from.push(prev); to.push(cur); len.push(l); seg.push(s); prev = cur;
        }
      }
      // short bridges: a court or cul-de-sac stops at the edge of the street it opens on, up to a street's half width short of
      // its centreline, so two pieces of the plan's streets that end within BRIDGE m of each other are joined (shortest first)
      this._segEdges = from.length;
      { const uf = new Int32Array(nx.length).map((_, i) => i), fd = (a) => { while (uf[a] !== a) { uf[a] = uf[uf[a]]; a = uf[a]; } return a; };
        for (let e = 0; e < from.length; e++) uf[fd(from[e])] = fd(to[e]);
        const cell = new Map();
        for (let i = 0; i < nx.length; i++) { const k = Math.floor(nx[i] / BRIDGE) * 100003 + Math.floor(nz[i] / BRIDGE); (cell.get(k) || cell.set(k, []).get(k)).push(i); }
        const cand = [];
        for (let i = 0; i < nx.length; i++) {
          const gx = Math.floor(nx[i] / BRIDGE), gz = Math.floor(nz[i] / BRIDGE); let bj = -1, bd = BRIDGE;
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = cell.get((gx + a) * 100003 + gz + b); if (!l) continue; for (const j of l) { if (fd(j) === fd(i)) continue; const d = Math.hypot(nx[i] - nx[j], nz[i] - nz[j]); if (d < bd) { bd = d; bj = j; } } }
          if (bj >= 0) cand.push([bd, i, bj]);
        }
        cand.sort((p, q) => p[0] - q[0]); let nb = 0;
        for (const [d, i, j] of cand) { const a = fd(i), b = fd(j); if (a === b) continue; uf[a] = b; from.push(i); to.push(j); len.push(d); seg.push(-1); nb++; }
        this.bridges = nb; }
      const V = nx.length, E = from.length, deg = new Int32Array(V + 1);
      for (let e = 0; e < E; e++) { deg[from[e] + 1]++; deg[to[e] + 1]++; }
      for (let i = 0; i < V; i++) deg[i + 1] += deg[i];
      const adj = new Int32Array(E * 2), fill = deg.slice(0, V);
      for (let e = 0; e < E; e++) { adj[fill[from[e]]++] = e; adj[fill[to[e]]++] = e; }
      this.g = { V, E, nx: Float32Array.from(nx), nz: Float32Array.from(nz), from: Int32Array.from(from), to: Int32Array.from(to), len: Float32Array.from(len), seg: Int32Array.from(seg), deg, adj };
      // connected components, so a trip between two islands fails fast
      const comp = new Int32Array(V).fill(-1); let nc = 0; const st = [];
      for (let i = 0; i < V; i++) {
        if (comp[i] >= 0) continue; comp[i] = nc; st.push(i);
        while (st.length) { const u = st.pop(); for (let k = deg[u]; k < deg[u + 1]; k++) { const e = adj[k], v = from[e] === u ? to[e] : from[e]; if (comp[v] < 0) { comp[v] = nc; st.push(v); } } }
        nc++;
      }
      this.g.comp = comp; this.g.ncomp = nc;
      this.stats = { nodes: V, edges: E, segments: N, components: nc, bridges: this.bridges, ms: Date.now() - t0 };
      this._heap = new Float64Array(0); this._gs = new Float32Array(V); this._st = new Int32Array(V); this._pe = new Int32Array(V); this._cl = new Uint8Array(V);
      this.ready = true; return this;
    })();
    return this._p;
  };

  // the point on the nearest road segment to (x, z): { s, t, x, z, d } or null within maxD
  Router.prototype.snap = function (x, z, maxD = 600) {
    const S = this._seg, ck = this._ck; let best = null, bd = maxD;
    const gx = Math.floor(x / CELL), gz = Math.floor(z / CELL), R = Math.ceil(maxD / CELL);
    for (let r = 0; r <= R; r++) {
      if (best && (r - 1) * CELL > bd) break;
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
        const list = this._grid.get(ck(gx + i, gz + j)); if (!list) continue;
        for (const s of list) {
          const ax = S.X0[s], az = S.Z0[s], dx = S.X1[s] - ax, dz = S.Z1[s] - az, L2 = dx * dx + dz * dz;
          const t = Math.max(0, Math.min(1, L2 ? ((x - ax) * dx + (z - az) * dz) / L2 : 0)), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
          if (d < bd) { bd = d; best = { s, t, x: px, z: pz, d, road: S.RD[s] }; }
        }
      }
    }
    return best;
  };
  // the nodes at the two ends of the piece of segment s that holds point (x, z): edges of segment s, found by projection
  Router.prototype._ends = function (sn) {
    const g = this.g, S = this._seg, out = [];
    // edges of this segment are consecutive in the edge list; find them by scanning the nodes near the point's segment
    const lo = this._segFirst(sn.s), hi = this._segFirst(sn.s + 1);
    const ax = S.X0[sn.s], az = S.Z0[sn.s], dx = S.X1[sn.s] - ax, dz = S.Z1[sn.s] - az, L2 = dx * dx + dz * dz || 1, eps = 0.05 / Math.sqrt(L2); // 5 cm of slack: the nodes are kept in 32 bits, up to 0.2 mm off the street's own end
    for (let e = lo; e < hi; e++) {
      const ta = ((g.nx[g.from[e]] - ax) * dx + (g.nz[g.from[e]] - az) * dz) / L2, tb = ((g.nx[g.to[e]] - ax) * dx + (g.nz[g.to[e]] - az) * dz) / L2;
      if (sn.t >= Math.min(ta, tb) - eps && sn.t <= Math.max(ta, tb) + eps) return { e, a: g.from[e], b: g.to[e], ta, tb };
    }
    return null;
  };
  Router.prototype._segFirst = function (s) {
    if (!this._sf) { const g = this.g, sf = new Int32Array(this._seg.N + 2).fill(-1); for (let e = this._segEdges - 1; e >= 0; e--) sf[g.seg[e]] = e; let nxt = this._segEdges; for (let k = this._seg.N; k >= 0; k--) { if (sf[k] < 0) sf[k] = nxt; else nxt = sf[k]; } this._sf = sf; }
    return this._sf[s];
  };

  // route from (ax, az) to (bx, bz): { pts: [[x, z]…], len, half: [per-leg road half width], via } or null (no street, or no path)
  Router.prototype.route = function (ax, az, bx, bz) {
    if (!this.ready) return null;
    const key = Math.round(ax) + ',' + Math.round(az) + '>' + Math.round(bx) + ',' + Math.round(bz), hit = this._cache.get(key);
    if (hit !== undefined) return hit;
    const out = this._route(ax, az, bx, bz);
    this._cache.set(key, out); this._order.push(key);
    if (this._order.length > 4000) this._cache.delete(this._order.shift());
    return out;
  };
  Router.prototype._route = function (ax, az, bx, bz) {
    const g = this.g, roads = this.roads, S = this._seg;
    const sa = this.snap(ax, az), sb = this.snap(bx, bz); if (!sa || !sb) return null;
    const ea = this._ends(sa), eb = this._ends(sb); if (!ea || !eb) return null;
    const halfOf = (s) => (roads[S.RD[s]].half_width || (roads[S.RD[s]].width || 10) / 2);
    const lenE = (e) => g.len[e];
    // same piece of street: a straight run along it
    if (ea.e === eb.e) return finish([[ax, az], [sa.x, sa.z], [sb.x, sb.z], [bx, bz]], [halfOf(sa.s), halfOf(sa.s), halfOf(sa.s)]);
    if (g.comp[ea.a] !== g.comp[eb.a]) return null;
    // multi-source A*: the two ends of the start's piece, with their distances along it
    const frac = (en, sn, node) => { const e = en.e, L = lenE(e), tt = (sn.t - Math.min(en.ta, en.tb)) / Math.abs(en.tb - en.ta || 1); return node === g.from[e] ? (en.ta < en.tb ? tt : 1 - tt) * L : (en.ta < en.tb ? 1 - tt : tt) * L; };
    const goalOf = new Map([[eb.a, frac(eb, sb, eb.a)], [eb.b, frac(eb, sb, eb.b)]]);
    const gs = this._gs, par = this._st, pe = this._pe, closed = this._cl, V = g.V, touched = [];
    const heap = []; // [f, node] binary heap
    const push = (f, n) => { heap.push([f, n]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    const H = (n) => Math.hypot(g.nx[n] - sb.x, g.nz[n] - sb.z);
    const init = (n, d) => { gs[n] = d; par[n] = -1; pe[n] = -1; closed[n] = 0; touched.push(n); push(d + H(n), n); };
    init(ea.a, frac(ea, sa, ea.a)); if (ea.b !== ea.a) init(ea.b, frac(ea, sa, ea.b));
    let bestTotal = Infinity, bestGoal = -1, seen = 0;
    const mark = new Set(touched);
    while (heap.length) {
      const [f, u] = pop(); if (f >= bestTotal) break; if (closed[u]) continue; closed[u] = 1; seen++;
      if (goalOf.has(u)) { const tot = gs[u] + goalOf.get(u); if (tot < bestTotal) { bestTotal = tot; bestGoal = u; } }
      for (let k = g.deg[u]; k < g.deg[u + 1]; k++) {
        const e = g.adj[k], v = g.from[e] === u ? g.to[e] : g.from[e], nd = gs[u] + g.len[e];
        if (!mark.has(v)) { mark.add(v); touched.push(v); gs[v] = Infinity; closed[v] = 0; par[v] = -1; pe[v] = -1; }
        if (nd < gs[v]) { gs[v] = nd; par[v] = u; pe[v] = e; push(nd + H(v), v); }
      }
      if (seen > 60000) break;
    }
    if (bestGoal < 0) return null;
    const chain = []; for (let n = bestGoal; n >= 0; n = par[n]) chain.push(n); chain.reverse();
    const pts = [[ax, az], [sa.x, sa.z]], half = [halfOf(sa.s)];
    for (let i = 0; i < chain.length; i++) { const n = chain[i]; pts.push([g.nx[n], g.nz[n]]); half.push(i ? (g.seg[pe[n]] >= 0 ? halfOf(g.seg[pe[n]]) : 6) : halfOf(sa.s)); }
    pts.push([sb.x, sb.z]); half.push(halfOf(sb.s)); pts.push([bx, bz]);
    // pts: door, street point, nodes…, street point, door. legs between: door→street (half[0] unused), street→n0, n0→n1, …, last node→street end, street→door
    return finish(pts, half);
    function finish(p, h) {
      // drop zero-length steps (a snap point on a node), keep per-leg half widths aligned: leg i joins p[i] and p[i+1]
      const q = [p[0]], hh = [h[0] || 6]; let L = 0;
      for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - q[q.length - 1][0], p[i][1] - q[q.length - 1][1]); if (d < 0.05 && i < p.length - 1) continue; L += d; q.push(p[i]); hh.push(h[Math.min(i, h.length - 1)] || 6); }
      return { pts: q, half: hh, len: L };
    }
  };
  Router.prototype.clearCache = function () { this._cache.clear(); this._order = []; };
  // the point at distance d along a route, and its heading and the half width of the street there
  Router.at = function (R, d, out = {}) {
    const p = R.pts; let i = 0, rem = Math.max(0, Math.min(R.len, d));
    for (; i + 1 < p.length; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); if (rem <= l || i + 2 >= p.length) { const t = l ? Math.min(1, rem / l) : 0; out.x = p[i][0] + (p[i + 1][0] - p[i][0]) * t; out.z = p[i][1] + (p[i + 1][1] - p[i][1]) * t; out.dx = l ? (p[i + 1][0] - p[i][0]) / l : 1; out.dz = l ? (p[i + 1][1] - p[i][1]) / l : 0; out.half = R.half[Math.min(i, R.half.length - 1)]; out.leg = i; return out; } rem -= l; }
    return out;
  };

  // ---- driving a line: lane, rounded corners and speed (plan 1.3, M9) ----
  // A car used to follow the route's polyline itself: its heading turned at a corner in one frame and its lane offset flipped side there.
  // Drive turns a polyline into the line a car drives. Each leg is moved sideways by its own offset (+ is the right of travel) and the
  // pieces are joined end to end; the car then follows the running mean of that line over a window w metres each way. A mean over a window
  // rounds every corner over about 2w, blends a change of lane into a smooth sideways drift, and irons out the metre-long pieces the plan's
  // streets have at junctions, and its heading (the line from w behind to w ahead) turns continuously. It needs no resampling: the mean
  // comes from the line's running integral, which is exact on a polyline. The speed is a profile over the route's own points: it starts
  // and ends at rest, eases off for a corner (no more than `lat` sideways) and speeds up again at `a`. Where a car is follows from a time
  // alone, as before. Both cities use it (Full scale in metres, the Miniature in tiles with its own numbers). No WebGL, no random numbers.
  // pts [[x, z]…]; off: per leg; o: { wb: wheelbase (0: the body turns about its middle), w: window, v: cruise speed, a: acceleration, lat: sideways limit, v0, v1: speed at the ends }
  function Drive(pts, off, o = {}) {
    const V = o.v ?? 11, A = o.a ?? 2, LAT = o.lat ?? 2.5;
    const P = [pts[0]], OF = []; for (let i = 1; i < pts.length; i++) { if (Math.hypot(pts[i][0] - P[P.length - 1][0], pts[i][1] - P[P.length - 1][1]) < 1e-4) continue; P.push(pts[i]); OF.push(off[Math.min(i - 1, off.length - 1)] || 0); }
    if (P.length < 2) P.push([P[0][0] + 1e-3, P[0][1]]), OF.push(0);
    // the window: on each leg at least w0, and wider than the leg's offset so the inside of a turn never folds back on itself (an
    // interstate's lane is far from its centre line, a side street's is not); the window used at a point is itself a mean over w0
    const w0 = o.w ?? 6, WL = OF.map((f) => Math.max(w0, (o.wk ?? 2.2) * Math.abs(f))), w = Math.max(...WL);
    // the centre line, its ends carried on straight for w so the mean starts and ends on the line itself
    const n = P.length - 1, d0 = unit(P[0], P[1]), d1 = unit(P[n - 1], P[n]);
    const X = [P[0][0] - d0[0] * 2 * w], Z = [P[0][1] - d0[1] * 2 * w], G = [OF[0]], GW = [WL[0]];
    for (let i = 0; i <= n; i++) { X.push(P[i][0]); Z.push(P[i][1]); G.push(OF[Math.min(i, n - 1)]); GW.push(WL[Math.min(i, n - 1)]); }
    X.push(P[n][0] + d1[0] * 2 * w); Z.push(P[n][1] + d1[1] * 2 * w);
    // arc length c (from -2w), and the running integrals of x, z, the offset and the window (constant along each leg) at each point
    const M = X.length, c = new Float64Array(M), FX = new Float64Array(M), FZ = new Float64Array(M), FG = new Float64Array(M), FG2 = new Float64Array(M), FW = new Float64Array(M); c[0] = -2 * w;
    for (let j = 1; j < M; j++) { const l = Math.hypot(X[j] - X[j - 1], Z[j] - Z[j - 1]); c[j] = c[j - 1] + l; FX[j] = FX[j - 1] + l * (X[j] + X[j - 1]) / 2; FZ[j] = FZ[j - 1] + l * (Z[j] + Z[j - 1]) / 2; FG2[j] = FG2[j - 1] + l * FG[j - 1] + 0.5 * l * l * G[j - 1]; FG[j] = FG[j - 1] + l * G[j - 1]; FW[j] = FW[j - 1] + l * GW[j - 1]; }
    const len = c[M - 1] - 2 * w;
    const D = { X: Float64Array.from(X), Z: Float64Array.from(Z), G: Float64Array.from(G), GW: Float64Array.from(GW), c, FX, FZ, FG, FG2, FW, w0, len, V, A, wb: 0 }; // the wheelbase is set once the speeds are known (the speed limits read the line itself)
    // speed limits: round each of the centre line's points, where the driven line can bend, how sharply it turns (its heading over a short
    // stretch on either side), with the sideways limit giving the speed; straight stretches between are free
    const S = [], VL = [], cand = [0, len], qa = {}, qb = {}, qc = {};
    // (only where the line bends or its lane changes: a road's straight run has many points that bend it by nothing)
    for (let j = 1; j < M - 1; j++) {
      const ax = X[j] - X[j - 1], az = Z[j] - Z[j - 1], bx = X[j + 1] - X[j], bz = Z[j + 1] - Z[j], la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
      if (la > 0 && lb > 0 && (ax * bx + az * bz) / (la * lb) > 0.9986 && G[j - 1] === G[j]) continue; // under 3°, same lane
      const wj = winAt(D, c[j]); for (const k of [-1, -0.5, -0.2, 0, 0.2, 0.5, 1]) { const s = c[j] + k * wj; if (s > 0 && s < len) cand.push(s); }
    }
    cand.sort((x, y) => x - y);
    let last = -1;
    for (const s of cand) {
      if (s - last < 0.25 && s !== len) continue; last = s;
      const e = Math.max(0.5, winAt(D, s) / 6), sa = Math.max(0, s - e), sb = Math.min(len, s + e);
      Drive.atS(D, sa, qa); Drive.atS(D, sb, qb); Drive.atS(D, s, qc);
      const th = Math.acos(Math.max(-1, Math.min(1, qa.dx * qb.dx + qa.dz * qb.dz))), dist = Math.hypot(qc.x - qa.x, qc.z - qa.z) + Math.hypot(qb.x - qc.x, qb.z - qc.z);
      S.push(s); VL.push(th > 1e-3 ? Math.max(0.8, Math.sqrt((LAT * Math.max(dist, 0.05)) / th)) : Infinity);
    }
    if (S[S.length - 1] < len) { S.push(len); VL.push(Infinity); }
    const N = S.length, Vv = new Float64Array(N), T = new Float64Array(N);
    for (let i = 0; i < N; i++) Vv[i] = Math.min(V, VL[i]);
    Vv[0] = Math.min(Vv[0], o.v0 ?? 0); Vv[N - 1] = Math.min(Vv[N - 1], o.v1 ?? 0);
    for (let i = 1; i < N; i++) Vv[i] = Math.min(Vv[i], Math.sqrt(Vv[i - 1] * Vv[i - 1] + 2 * A * (S[i] - S[i - 1])));
    for (let i = N - 2; i >= 0; i--) Vv[i] = Math.min(Vv[i], Math.sqrt(Vv[i + 1] * Vv[i + 1] + 2 * A * (S[i + 1] - S[i])));
    for (let i = 1; i < N; i++) T[i] = T[i - 1] + segT(S[i] - S[i - 1], Vv[i - 1], Vv[i], V, A);
    D.s = Float64Array.from(S); D.v = Vv; D.t = T; D.T = T[N - 1]; D.wb = o.wb || 0;
    return D;
  }
  const unit = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  // a segment of length l from speed v0 to v1, at most V, accelerating and braking at a: its peak speed and its time
  function segPeak(l, v0, v1, V, a) { return Math.max(v0, v1, Math.min(V, Math.sqrt(Math.max(0, (2 * a * l + v0 * v0 + v1 * v1) / 2)))); }
  function segT(l, v0, v1, V, a) {
    if (l <= 0) return 0; const vp = segPeak(l, v0, v1, V, a), d1 = (vp * vp - v0 * v0) / (2 * a), d2 = (vp * vp - v1 * v1) / (2 * a), dc = Math.max(0, l - d1 - d2);
    return (vp - v0) / a + (vp > 1e-6 ? dc / vp : 0) + (vp - v1) / a;
  }
  // distance into a segment after time tau
  function segS(l, v0, v1, V, a, tau) {
    const vp = segPeak(l, v0, v1, V, a), t1 = (vp - v0) / a, d1 = (vp * vp - v0 * v0) / (2 * a), d2 = (vp * vp - v1 * v1) / (2 * a), dc = Math.max(0, l - d1 - d2), tc = vp > 1e-6 ? dc / vp : 0;
    if (tau <= t1) return Math.min(l, v0 * tau + 0.5 * a * tau * tau);
    if (tau <= t1 + tc) return Math.min(l, d1 + vp * (tau - t1));
    const td = tau - t1 - tc; return Math.min(l, d1 + dc + vp * td - 0.5 * a * td * td);
  }
  const bsearch = (arr, v) => { let lo = 0, hi = arr.length - 1; while (lo < hi - 1) { const m = (lo + hi) >> 1; if (arr[m] <= v) lo = m; else hi = m; } return lo; };
  // the running integrals of the centre line (x, z) and of the offset (g) up to arc length u (from -w)
  const integ = (D, u, out) => {
    const c = D.c, M = c.length; u = Math.max(c[0], Math.min(c[M - 1], u));
    const j = Math.min(M - 2, bsearch(c, u)), l = c[j + 1] - c[j], h = u - c[j], f = l > 0 ? h / l : 0;
    out[0] = D.FX[j] + h * (2 * D.X[j] + (D.X[j + 1] - D.X[j]) * f) / 2; out[1] = D.FZ[j] + h * (2 * D.Z[j] + (D.Z[j + 1] - D.Z[j]) * f) / 2; out[2] = D.FG2[j] + h * D.FG[j] + 0.5 * h * h * D.G[j]; out[3] = D.FW[j] + h * D.GW[j];
    return out;
  };
  const pt = (D, u, out) => { const c = D.c, M = c.length; u = Math.max(c[0], Math.min(c[M - 1], u)); const j = Math.min(M - 2, bsearch(c, u)), l = c[j + 1] - c[j], f = l > 0 ? (u - c[j]) / l : 0; out[0] = D.X[j] + (D.X[j + 1] - D.X[j]) * f; out[1] = D.Z[j] + (D.Z[j + 1] - D.Z[j]) * f; return out; };
  const IA = [0, 0, 0, 0], IB = [0, 0, 0, 0], IC = [0, 0, 0, 0], PA = [0, 0], PB = [0, 0], WA = [0, 0, 0, 0], WB = [0, 0, 0, 0];
  // the window at s: the legs' windows averaged over w0 either way, so it changes smoothly from one street to the next
  function winAt(D, s) { const h = D.w0 * 6; integ(D, s + h, WA); integ(D, s - h, WB); return (WA[3] - WB[3]) / (2 * h); }
  // the centre line's heading at s: from w behind to w ahead (2w either way where that is a turn back on itself)
  function chord(D, s, out, w) {
    pt(D, s + w, PA); pt(D, s - w, PB); let hx = PA[0] - PB[0], hz = PA[1] - PB[1], hl = Math.hypot(hx, hz);
    if (hl < 0.05 * w) { pt(D, s + 2 * w, PA); pt(D, s - 2 * w, PB); hx = PA[0] - PB[0]; hz = PA[1] - PB[1]; hl = Math.hypot(hx, hz) || 1; }
    out[0] = hx / hl; out[1] = hz / hl; return out;
  }
  const H0 = [0, 0], E0 = {}, E1 = {};
  // the point a distance s along: the centre line's mean over the window, moved to the right of the chord by the offset's mean
  function place(D, s, out) {
    const w = winAt(D, s); integ(D, s, IC); integ(D, s + w, IA); integ(D, s - w, IB);
    // the offset is averaged twice over the window (a mean of a mean), so a change of lane starts and ends gently instead of with a kink
    let f = (IA[2] - 2 * IC[2] + IB[2]) / (w * w);
    // on the inside of a tight turn (a hairpin, or a turn back at a sharp fork) the offset is held under the curve's own radius, so the
    // car swings round the turn instead of looping on the spot
    if (f) { const dl = w / 3; chord(D, s - dl, H0, w); const ax = H0[0], az = H0[1]; chord(D, s + dl, H0, w); const cr = ax * H0[1] - az * H0[0], th = Math.acos(Math.max(-1, Math.min(1, ax * H0[0] + az * H0[1])));
      if (cr * f > 0 && th > 1e-3) { const lim = (0.6 * 2 * dl) / th; if (Math.abs(f) > lim) f = Math.sign(f) * lim; } }
    chord(D, s, H0, w);
    out.x = (IA[0] - IB[0]) / (2 * w) - H0[1] * f; out.z = (IA[1] - IB[1]) / (2 * w) + H0[0] * f; out.off = f; return out;
  }
  // where the car is a distance s along the line: x, z, the heading (dx, dz), its offset from the centre line and s
  Drive.atS = function (D, s, out = {}) {
    s = Math.max(0, Math.min(D.len, s));
    // a car turns about its wheels, not its middle: with a wheelbase, the rear and front axles each run on the line and the body lies
    // between them, so it points along the chord from rear to front (it turns a beat later and cuts the curve a little, as a car does)
    if (D.wb) { const h = D.wb / 2; place(D, s - h, E0); place(D, s + h, E1); let hx = E1.x - E0.x, hz = E1.z - E0.z, hl = Math.hypot(hx, hz);
      out.x = (E0.x + E1.x) / 2; out.z = (E0.z + E1.z) / 2; out.off = (E0.off + E1.off) / 2;
      if (hl < 1e-6) { chord(D, s, H0, winAt(D, s)); hx = H0[0]; hz = H0[1]; hl = 1; }
      out.dx = hx / hl; out.dz = hz / hl; out.s = s; return out; }
    place(D, s, out);
    const e = Math.min(0.5, D.w0 / 8); place(D, Math.min(D.len, s + e), E1); place(D, Math.max(0, s - e), E0);
    let hx = E1.x - E0.x, hz = E1.z - E0.z, hl = Math.hypot(hx, hz);
    if (hl < 1e-6) { chord(D, s, H0, winAt(D, s)); hx = H0[0]; hz = H0[1]; hl = 1; }
    out.dx = hx / hl; out.dz = hz / hl; out.s = s; return out;
  };
  // where the car is a time tau (s) after it set off; out.v is its speed then
  Drive.at = function (D, tau, out = {}) {
    const N = D.s.length; tau = Math.max(0, Math.min(D.T, tau));
    const i = Math.min(N - 2, bsearch(D.t, tau)), l = D.s[i + 1] - D.s[i], v0 = D.v[i], v1 = D.v[i + 1];
    const q = segS(l, v0, v1, D.V, D.A, tau - D.t[i]), s = D.s[i] + q;
    Drive.atS(D, s, out);
    const vp = segPeak(l, v0, v1, D.V, D.A), d1 = (vp * vp - v0 * v0) / (2 * D.A), d2 = (vp * vp - v1 * v1) / (2 * D.A);
    out.v = q < d1 ? Math.sqrt(v0 * v0 + 2 * D.A * q) : q > l - d2 ? Math.sqrt(Math.max(0, v1 * v1 + 2 * D.A * (l - q))) : vp;
    return out;
  };

  const API = { Router, CELL, Drive };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MVRoute = API;
})(typeof window !== 'undefined' ? window : globalThis);
