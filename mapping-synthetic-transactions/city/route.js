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
    const ax = S.X0[sn.s], az = S.Z0[sn.s], dx = S.X1[sn.s] - ax, dz = S.Z1[sn.s] - az, L2 = dx * dx + dz * dz || 1;
    for (let e = lo; e < hi; e++) {
      const ta = ((g.nx[g.from[e]] - ax) * dx + (g.nz[g.from[e]] - az) * dz) / L2, tb = ((g.nx[g.to[e]] - ax) * dx + (g.nz[g.to[e]] - az) * dz) / L2;
      if (sn.t >= Math.min(ta, tb) - 1e-6 && sn.t <= Math.max(ta, tb) + 1e-6) return { e, a: g.from[e], b: g.to[e], ta, tb };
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

  const API = { Router, CELL };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MVRoute = API;
})(typeof window !== 'undefined' ? window : globalThis);
