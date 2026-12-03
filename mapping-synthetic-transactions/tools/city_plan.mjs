#!/usr/bin/env node
// Medianville city plan generator (plan-v1, from spec-v1.1).
// Reads reference/medianville-city-plan-spec.json and writes manifest.json, county.json and chunks/<cx>_<cz>.json.
// Format: reference/medianville-city-plan-data.md. Node 20+, standard library only.
// Deterministic: the only source of variation is the lab's seeded generator (mulberry32); no clock, no system randomness.
//
//   node tools/city_plan.mjs [--out DIR]        (default data/plan/v1)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const argv = process.argv.slice(2);
const OUTDIR = path.resolve(process.cwd(), argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : path.join(ROOT, 'data', 'plan', 'v1'));
const SPEC = JSON.parse(fs.readFileSync(path.join(ROOT, 'reference', 'medianville-city-plan-spec.json'), 'utf8'));
const PLAN_VERSION = 'plan-v1';

// ================= small utilities =================
const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const lerp = (a, b, t) => a + (b - a) * t;
const r1 = (v) => { const q = Math.round(v * 10) / 10; return q === 0 ? 0 : q; };
const r3 = (v) => { const q = Math.round(v * 1000) / 1000; return q === 0 ? 0 : q; };
const pk = (a, r) => a[Math.floor(r() * a.length)];
const rr = (r, a, b) => a + r() * (b - a);
const pad6 = (n) => String(n).padStart(6, '0');
// sqrt is correctly rounded everywhere; Math.hypot's last bit varies between engines and versions, which once decided ties (review)
const hyp = (a, b) => Math.sqrt(a * a + b * b);
const plen = (p) => { let l = 0; for (let k = 1; k < p.length; k++) l += hyp(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return l; };
const MILE = 1609.344;

// ---------- the lab's smoothing, without three.js: centripetal Catmull-Rom, spaced by arc length ----------
function crPoint(P, t) {
  const l = P.length, p = (l - 1) * t; let ip = Math.floor(p), w = p - ip;
  if (w === 0 && ip === l - 1) { ip = l - 2; w = 1; }
  const A = ip > 0 ? P[ip - 1] : [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]];
  const B1 = P[ip], B2 = P[ip + 1];
  const D = ip + 2 < l ? P[ip + 2] : [2 * P[l - 1][0] - P[l - 2][0], 2 * P[l - 1][1] - P[l - 2][1]];
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  let dt0 = Math.pow(d2(A, B1), 0.25), dt1 = Math.pow(d2(B1, B2), 0.25), dt2 = Math.pow(d2(B2, D), 0.25);
  if (dt1 < 1e-4) dt1 = 1; if (dt0 < 1e-4) dt0 = dt1; if (dt2 < 1e-4) dt2 = dt1;
  const f = (x0, x1, x2, x3) => {
    let t1 = (x1 - x0) / dt0 - (x2 - x0) / (dt0 + dt1) + (x2 - x1) / dt1;
    let t2 = (x2 - x1) / dt1 - (x3 - x1) / (dt1 + dt2) + (x3 - x2) / dt2;
    t1 *= dt1; t2 *= dt1;
    const c0 = x1, c1 = t1, c2 = -3 * x1 + 3 * x2 - 2 * t1 - t2, c3 = 2 * x1 - 2 * x2 + t1 + t2;
    return c0 + c1 * w + c2 * w * w + c3 * w * w * w;
  };
  return [f(A[0], B1[0], B2[0], D[0]), f(A[1], B1[1], B2[1], D[1])];
}
function crLengths(P, div = 200) {
  const L = [0]; let last = crPoint(P, 0), sum = 0;
  for (let p = 1; p <= div; p++) { const c = crPoint(P, p / div); sum += hyp(c[0] - last[0], c[1] - last[1]); L.push(sum); last = c; }
  return L;
}
function crUtoT(L, u) {
  const il = L.length, target = u * L[il - 1]; let low = 0, high = il - 1, i = 0;
  while (low <= high) { i = Math.floor(low + (high - low) / 2); const c = L[i] - target; if (c < 0) low = i + 1; else if (c > 0) high = i - 1; else { high = i; break; } }
  i = high;
  if (L[i] === target) return i / (il - 1);
  const before = L[i], after = L[i + 1], seg = after - before, frac = (target - before) / seg;
  return (i + frac) / (il - 1);
}
function smooth(pts, step = 40) {
  const L = crLengths(pts), n = Math.max(2, Math.round(L[L.length - 1] / step)), out = [];
  for (let d = 0; d <= n; d++) out.push(crPoint(pts, crUtoT(L, d / n)));
  return out;
}

// ---------- geometry ----------
function ptSeg(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
  const t = L === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L));
  return hyp(px - ax - t * dx, pz - az - t * dz);
}
function pip(x, z, poly) {
  let inside = false; const n = poly.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const x1 = poly[i][0], z1 = poly[i][1], x2 = poly[j][0], z2 = poly[j][1];
    if ((z1 > z) !== (z2 > z)) { const xi = x1 + (z - z1) * (x2 - x1) / (z2 - z1); if (xi > x) inside = !inside; }
  }
  return inside;
}
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
function segsCross(a, b, c, d) { const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d); return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)); }
function segPolyDist(ax, az, bx, bz, poly) { // convex polygon; 0 if they touch or overlap
  if (pip(ax, az, poly) || pip(bx, bz, poly)) return 0;
  let best = 1e18; const n = poly.length, a = [ax, az], b = [bx, bz];
  for (let i = 0; i < n; i++) {
    const c = poly[i], d = poly[(i + 1) % n];
    if (segsCross(a, b, c, d)) return 0;
    best = Math.min(best, ptSeg(ax, az, c[0], c[1], d[0], d[1]), ptSeg(bx, bz, c[0], c[1], d[0], d[1]), ptSeg(c[0], c[1], ax, az, bx, bz));
  }
  return best;
}
function rectCorners(b) { // the contract's turn: local (u, v) -> (x + u cos + v sin, z - u sin + v cos)
  const c = Math.cos(b.ry), s = Math.sin(b.ry), hw = b.w / 2, hd = b.d / 2, out = [];
  for (const [u, v] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]) out.push([b.x + u * c + v * s, b.z - u * s + v * c]);
  return out;
}
function satOverlap(P, Q, margin) { // do two convex quads overlap by more than margin?
  for (const poly of [P, Q]) {
    for (let i = 0; i < 4; i++) {
      const a = poly[i], b = poly[(i + 1) % 4], nx = -(b[1] - a[1]), nz = b[0] - a[0], l = hyp(nx, nz) || 1;
      let p0 = 1e18, p1 = -1e18, q0 = 1e18, q1 = -1e18;
      for (const p of P) { const d = (p[0] * nx + p[1] * nz) / l; if (d < p0) p0 = d; if (d > p1) p1 = d; }
      for (const q of Q) { const d = (q[0] * nx + q[1] * nz) / l; if (d < q0) q0 = d; if (d > q1) q1 = d; }
      if (Math.min(p1, q1) - Math.max(p0, q0) <= margin) return false;
    }
  }
  return true;
}
function discPoly(x, z, r, n = 48) { const o = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; o.push([r1(x + Math.cos(a) * r), r1(z + Math.sin(a) * r)]); } return o; }
const rectPoly = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
function nearestOnLine(pts, x, z) { // {i, t, d, x, z}
  let best = null;
  for (let k = 1; k < pts.length; k++) {
    const ax = pts[k - 1][0], az = pts[k - 1][1], dx = pts[k][0] - ax, dz = pts[k][1] - az, L = dx * dx + dz * dz;
    const t = L === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L));
    const d = hyp(x - ax - t * dx, z - az - t * dz);
    if (!best || d < best.d) best = { k, t, d, x: ax + t * dx, z: az + t * dz, dx, dz };
  }
  return best;
}

// thick polylines bucketed into 100 m cells (for exact clearance checks and nearest-distance queries)
class SegIndex {
  constructor(C = 100) { this.C = C; this.cells = new Map(); this.stamp = 0; }
  key(i, j) { return (i + 8000) * 40000 + (j + 8000); }
  add(pts, half, tag) {
    const C = this.C;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = { ax: a[0], az: a[1], bx: b[0], bz: b[1], half, tag, q: 0 };
      const x0 = Math.min(a[0], b[0]) - half, x1 = Math.max(a[0], b[0]) + half, z0 = Math.min(a[1], b[1]) - half, z1 = Math.max(a[1], b[1]) + half;
      for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) {
        const kk = this.key(i, j); let l = this.cells.get(kk); if (!l) this.cells.set(kk, l = []); l.push(s);
      }
    }
  }
  *near(x0, z0, x1, z1) {
    const C = this.C, st = ++this.stamp;
    for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) {
      const l = this.cells.get(this.key(i, j)); if (!l) continue;
      for (const s of l) if (s.q !== st) { s.q = st; yield s; }
    }
  }
  // distance from a point to the nearest thick line, minus its half width (negative inside), within rad
  dist(x, z, rad = 150) { let best = 1e9; for (const s of this.near(x - rad, z - rad, x + rad, z + rad)) { const d = ptSeg(x, z, s.ax, s.az, s.bx, s.bz) - s.half; if (d < best) best = d; } return best; }
  hit(poly, tol = 0.15) { // exact: any thick line closer to the rectangle than its half width (less a small tolerance)?
    let x0 = 1e18, x1 = -1e18, z0 = 1e18, z1 = -1e18;
    for (const p of poly) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < z0) z0 = p[1]; if (p[1] > z1) z1 = p[1]; }
    const pad = 0; // segments are bucketed with their half width, so the bounding box is enough
    for (const s of this.near(x0 - pad, z0 - pad, x1 + pad, z1 + pad)) {
      if (segPolyDist(s.ax, s.az, s.bx, s.bz, poly) < s.half - tol) return s.tag;
    }
    return null;
  }
}

// ================= the landscape (the lab's lines 486-495, with the spec-v1.1 spur) =================
const GEO = Object.fromEntries(SPEC.geography.map((g) => [g.id, g]));
const rp = (pts) => pts.map((p) => [r1(p[0]), r1(p[1])]);
const RIVER = rp(smooth(GEO['ash-river'].pts, 50));
const CREEK = rp(smooth(GEO['cutler-run'].pts, 25));
const RAIL = rp(smooth(GEO['freight-rail'].pts, 40));
const RAILBED = rp(smooth(GEO['old-rail-bed'].pts, 40));
const I_MAIN_RAW = smooth(GEO['interstate'].pts, 60);
const I_MAIN = rp(I_MAIN_RAW);
const I_SPUR = (() => { const c = GEO['interstate-spur'].pts.map((p) => [p[0], p[1]]); const s = nearestOnLine(I_MAIN_RAW, c[0][0], c[0][1]); c[0] = [s.x, s.z]; return rp(smooth(c, 50)); })();
const TOLL = rp(smooth(GEO['hollow-parkway'].pts, 50));
const STATE = rp(smooth(GEO['state-road'].pts, 50));
const ROUTE9 = GEO['route-9'].pts.map((p) => [p[0], p[1]]);
const ASH_RD = rp(smooth(GEO['ashford-road'].pts, 50));
const PARK = GEO['ash-river-park'].polygon.map((p) => [p[0], p[1]]);
const BOX = SPEC.districts.D6.form.box; // x -24000..20000, z -12000..13000
const SEC = SPEC.districts.D6.form.section;
const AF = SPEC.airfield;
const RUNWAY = [[AF.runway.ends[0][0], AF.runway.ends[0][1] - 60], [AF.runway.ends[1][0], AF.runway.ends[1][1] + 60]];

// ================= districts: outlines =================
const OUT = {};
for (const id of ['D1', 'D2', 'D3', 'D4', 'D5']) OUT[id] = [SPEC.districts[id].corners.map((p) => [p[0], p[1]])];
OUT.D6 = [rectPoly(BOX.x0, BOX.z0, BOX.x1, BOX.z1)];
const outBox = (polys) => polys.map((p) => { let x0 = 1e18, x1 = -1e18, z0 = 1e18, z1 = -1e18; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); } return { p, x0, x1, z0, z1 }; });
const inPolys = (bp, x, z) => { for (const q of bp) if (x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1 && pip(x, z, q.p)) return true; return false; };
let OUTBOX = null; // built once the annexes are known
function buildOutBoxes() { OUTBOX = {}; for (const k of Object.keys(OUT)) OUTBOX[k] = outBox(OUT[k]); }
function inDist(did, x, z) {
  if (did === 'D6') { if (x < BOX.x0 || x > BOX.x1 || z < BOX.z0 || z > BOX.z1) return false; for (const d of ['D1', 'D2', 'D3', 'D4', 'D5']) if (inPolys(OUTBOX[d], x, z)) return false; return true; }
  return inPolys(OUTBOX[did], x, z);
}
function districtAt(x, z) { for (const d of ['D1', 'D2', 'D3', 'D4', 'D5']) if (inPolys(OUTBOX[d], x, z)) return d; return 'D6'; }

// annexes: D2's airfield, D4's mill yard and campus, D5's mobile home park and elevator
const MILL = (() => { let best = null, bd = 1e9; for (const [x, z] of RIVER) { const d = hyp(x - 11200, z + 1500); if (d < bd) { bd = d; best = [x, z]; } } return [best[0] + 40, best[1] + 150]; })();
const CAMPUS = [12100, -350];
const ELEV = (() => { const p = RAILBED[RAILBED.length - 6]; return [p[0] + 40, p[1] - 40]; })();
const PVIEW = [-15630, 3070];                 // the spec's point for the park
const PVC = [-15495, 3067], PVR = 160;           // the park's pads, moved east of the town grid's edge street (the lab's 16 x 10 block ran over it)
const AIRBOX = rectPoly(AF.box.x0, AF.box.z0, AF.box.x1, AF.box.z1);
const MILLYARD = discPoly(MILL[0], MILL[1] + 40, 170);
const CAMPUSDISC = discPoly(CAMPUS[0], CAMPUS[1], 300);
const PVDISC = discPoly(PVC[0], PVC[1], PVR);
const ELEVDISC = discPoly(ELEV[0], ELEV[1], 60);
OUT.D2.push(AIRBOX); OUT.D4.push(MILLYARD, CAMPUSDISC); OUT.D5.push(PVDISC, ELEVDISC);
buildOutBoxes();

// ================= grids (the lab's grid(): rows of lots facing streets) =================
const GRIDDEF = {
  D1: { artI: (i) => i % 4 === 0, artJ: (j) => j % 4 === 1 },
  D2: { artI: (i) => i % 2 === 0, artJ: (j) => j % 4 === 0, skipBlock: (i, j, x, z) => z < 1750 },
  D4: { artI: (i) => i % 6 === 0, artJ: (j) => j % 5 === 2 },
  D5: { artI: (i) => i % 7 === 3, artJ: (j) => j === 9 || j === 3 },
};
function makeGrid(did) {
  const f = SPEC.districts[did].form, o = { d: did, cx: f.cx, cz: f.cz, rot: f.rot, nx: f.nx, nz: f.nz, bx: f.bx, bz: f.bz, sw: f.sw, aw: f.aw, ...GRIDDEF[did] };
  const c = Math.cos(o.rot), s = Math.sin(o.rot), W = (u, v) => [o.cx + u * c - v * s, o.cz + u * s + v * c];
  const U = (i) => (i - o.nx / 2) * o.bx, V = (j) => (j - o.nz / 2) * o.bz, half = (art) => (art ? o.aw : o.sw) / 2;
  const G = { ...o, c, s, W, U, V, half, blocks: [], cell: new Map() };
  G.inv = (x, z) => { const dx = x - o.cx, dz = z - o.cz; return [dx * c + dz * s, -dx * s + dz * c]; };
  G.cellOf = (x, z) => { const [u, v] = G.inv(x, z); return [Math.floor(u / o.bx + o.nx / 2), Math.floor(v / o.bz + o.nz / 2)]; };
  G.centre = (i, j) => W((U(i) + U(i + 1)) / 2, (V(j) + V(j + 1)) / 2);
  for (let i = 0; i < o.nx; i++) for (let j = 0; j < o.nz; j++) {
    const [x, z] = G.centre(i, j);
    if (o.skipBlock && o.skipBlock(i, j, x, z)) continue;
    const bl = { i, j, x, z, rows: [], r: hyp((i + 0.5 - o.nx / 2) * o.bx, (j + 0.5 - o.nz / 2) * o.bz) };
    for (const side of ['n', 's']) {
      const sj = side === 'n' ? j : j + 1, art = o.artJ(sj), other = o.artJ(side === 'n' ? j + 1 : j);
      const vf = side === 'n' ? V(j) + half(art) : V(j + 1) - half(art), dv = side === 'n' ? 1 : -1;
      const ua = U(i) + half(o.artI(i)), ub = U(i + 1) - half(o.artI(i + 1));
      const fl = [0, -dv], fx = fl[0] * c - fl[1] * s, fz = fl[0] * s + fl[1] * c, ry = Math.atan2(-fx, -fz);
      bl.rows.push({ i, j, side, line: sj, art, back: other, ua, ub, len: ub - ua, depth: o.bz / 2 - half(art), ry, uMid: (ua + ub) / 2, vf, dv, blk: bl, G,
        put: (u, d) => W(u, vf + dv * d) });
    }
    bl.erows = []; // rows facing the north-south streets, between the end of the front rows' lots
    for (const side of ['w', 'e']) {
      const si = side === 'w' ? i : i + 1, art = o.artI(si), other = o.artI(side === 'w' ? i + 1 : i);
      const uf = side === 'w' ? U(i) + half(art) : U(i + 1) - half(art), du = side === 'w' ? 1 : -1;
      const va = V(j) + half(o.artJ(j)) + 16, vb = V(j + 1) - half(o.artJ(j + 1)) - 16;
      if (vb - va < 20) continue;
      const fx = -du * c, fz = -du * s, ry = Math.atan2(-fx, -fz);
      bl.erows.push({ i, j, side, line: si, art, back: other, ua: va, ub: vb, len: vb - va, depth: o.bx / 2 - half(art), ry, uMid: (va + vb) / 2, uf, dv: du, blk: bl, G, end: true,
        put: (a, d) => W(uf + du * d, a) });
    }
    G.blocks.push(bl); G.cell.set(i + ',' + j, bl);
  }
  return G;
}
const GR = { D1: makeGrid('D1'), D2: makeGrid('D2'), D4: makeGrid('D4'), D5: makeGrid('D5') };

// merge a set of grid cells into rectangles (row runs, then identical runs in consecutive rows)
function cellPolys(G, cells) {
  const byJ = new Map();
  for (const [i, j] of cells) { if (!byJ.has(j)) byJ.set(j, []); byJ.get(j).push(i); }
  const runs = []; // [i0, i1, j0, j1]
  for (const j of [...byJ.keys()].sort((a, b) => a - b)) {
    const is = byJ.get(j).sort((a, b) => a - b); let s = is[0], p = is[0];
    for (let k = 1; k <= is.length; k++) { if (k < is.length && is[k] === p + 1) { p = is[k]; continue; } runs.push([s, p, j, j]); if (k < is.length) { s = is[k]; p = is[k]; } }
  }
  const out = [];
  for (const r of runs) { const m = out.find((q) => q[0] === r[0] && q[1] === r[1] && q[3] + 1 === r[2]); if (m) m[3] = r[2]; else out.push(r.slice()); }
  return out.map(([i0, i1, j0, j1]) => [G.W(G.U(i0), G.V(j0)), G.W(G.U(i1 + 1), G.V(j0)), G.W(G.U(i1 + 1), G.V(j1 + 1)), G.W(G.U(i0), G.V(j1 + 1))].map((p) => [r1(p[0]), r1(p[1])]));
}

// ================= neighbourhoods (first-fit order, per the spec) =================
const NBLIST = []; // {district, name, outline}
const NB = {};     // district -> [{name, boxes}]
const cellNb = { D1: new Map(), D2: new Map(), D4: new Map(), D5: new Map() };
function defNb(did, name, polys) { NBLIST.push({ district: did, name, outline: polys }); (NB[did] = NB[did] || []).push({ name, boxes: outBox(polys) }); }
function gridNbs(did, order, rule, extra = {}) {
  const G = GR[did], cells = new Map(order.map((n) => [n, []]));
  for (let i = 0; i < G.nx; i++) for (let j = 0; j < G.nz; j++) {
    let hit = null; for (const n of order) if (rule(n, i, j)) { hit = n; break; }
    if (hit) { cells.get(hit).push([i, j]); cellNb[did].set(i + ',' + j, hit); }
  }
  for (const n of order) defNb(did, n, [...cellPolys(G, cells.get(n)), ...(extra[n] || [])]);
}
{ // D1: Northside j0-4, Riverfront j5, Courthouse Square i10-13 j9-11, Old Depot j6-7 i0-11, Foundry District j6-8 i13-23, Downtown (centre within 560 m of (300, 480)), Midtown j8-15, College Hill j16-19
  const G = GR.D1;
  gridNbs('D1', ['Northside', 'Riverfront', 'Courthouse Square', 'Old Depot', 'Foundry District', 'Downtown', 'Midtown', 'College Hill'], (n, i, j) => {
    const r = hyp((i + 0.5 - G.nx / 2) * G.bx, (j + 0.5 - G.nz / 2) * G.bz);
    switch (n) {
      case 'Northside': return j <= 4;
      case 'Riverfront': return j === 5;
      case 'Courthouse Square': return i >= 10 && i <= 13 && j >= 9 && j <= 11;
      case 'Old Depot': return j >= 6 && j <= 7 && i <= 11;
      case 'Foundry District': return j >= 6 && j <= 8 && i >= 13;
      case 'Downtown': return r < 560;
      case 'Midtown': return j >= 8 && j <= 15;
      case 'College Hill': return j >= 16 && j <= 19;
    }
    return false;
  });
}
gridNbs('D2', ['Millrace', 'Garfield Park', 'Eastgate', 'Kettle Creek', 'Airport Road', 'Southgate'], (n, i, j) => {
  switch (n) {
    case 'Millrace': return i <= 1;
    case 'Garfield Park': return i >= 2 && i <= 8 && j >= 2 && j <= 9;
    case 'Eastgate': return i >= 9 && i <= 12 && j >= 2 && j <= 13;
    case 'Kettle Creek': return i >= 2 && i <= 8 && j >= 10 && j <= 17;
    case 'Airport Road': return i >= 9 && i <= 12 && j >= 14 && j <= 25;
    case 'Southgate': return i <= 8 && j >= 18 && j <= 25;
  }
  return false;
}, { 'Airport Road': [AIRBOX] });
{ // D3: pods align with the neighbourhoods' boundaries
  const R = (x0, x1, z0, z1) => [rectPoly(x0, z0, x1, z1)];
  defNb('D3', 'Sycamore Ridge', R(-5200, -2800, 4000, 6400)); defNb('D3', 'Willow Bend', R(-2800, -400, 4000, 6400));
  defNb('D3', 'Stonebridge', R(-400, 2000, 4000, 6400)); defNb('D3', 'Lakeshore', R(2000, 5200, 4000, 6400));
  defNb('D3', 'Prairie Crossing', R(-5200, -2800, 6400, 9600)); defNb('D3', 'Fox Hollow', R(-2800, -400, 6400, 9600));
  defNb('D3', 'Highland Meadows', R(-400, 5200, 6400, 9600));
}
gridNbs('D4', ['Mill Street', 'Ashford Mills', 'Ashford East', 'Hospital Hill'], (n, i, j) => {
  switch (n) {
    case 'Mill Street': return i >= 14 && i <= 16 && j <= 11;
    case 'Ashford Mills': return i <= 13 && j <= 11;
    case 'Ashford East': return i >= 17;
    case 'Hospital Hill': return i <= 16 && j >= 12;
  }
  return false;
}, { 'Ashford Mills': [MILLYARD], 'Ashford East': [CAMPUSDISC] });
gridNbs('D5', ['Dunmore Square', 'Dunmore'], (n, i, j) => (n === 'Dunmore Square' ? (i >= 8 && i <= 12 && j >= 7 && j <= 11) : true), { Dunmore: [PVDISC, ELEVDISC] });
{ // D6
  const CROSS = [-9000, 1609];
  defNb('D6', 'Crossroads', [discPoly(CROSS[0], CROSS[1], 1500, 72)]);
  defNb('D6', 'Route 9', [rectPoly(-11000, BOX.z0, -7000, BOX.z1)]);
  defNb('D6', 'Tolliver Valley', [rectPoly(BOX.x0, BOX.z0, -6000, BOX.z1)]);
  defNb('D6', 'Open country', [rectPoly(BOX.x0, BOX.z0, BOX.x1, BOX.z1)]);
}
function nbOf(did, x, z) { for (const n of NB[did]) if (inPolys(n.boxes, x, z)) return n.name; return null; }

// ================= hard obstacles: water, rail, highways, every street line =================
const OBST = new SegIndex(100);
OBST.add(RIVER, 60, 'water:ash-river'); OBST.add(CREEK, 9, 'water:cutler-run'); OBST.add(RAIL, 9, 'rail:freight-rail'); OBST.add(RAILBED, 7, 'rail:old-rail-bed');
OBST.add(I_MAIN, 30, 'road:interstate'); OBST.add(I_SPUR, 26, 'road:interstate-spur'); OBST.add(TOLL, 18, 'road:hollow-parkway'); OBST.add(STATE, 9, 'road:state-road');
OBST.add(ROUTE9, 8, 'road:route-9'); OBST.add(ASH_RD, 8, 'road:ashford-road'); OBST.add(RUNWAY, 55, 'runway');
for (const did of ['D1', 'D2', 'D4', 'D5']) { // the whole grid, a superset of the streets that get drawn
  const G = GR[did];
  for (let j = 0; j <= G.nz; j++) OBST.add([G.W(G.U(0), G.V(j)), G.W(G.U(G.nx), G.V(j))].map((p) => [r1(p[0]), r1(p[1])]), G.half(G.artJ(j)), 'grid:' + did);
  for (let i = 0; i <= G.nx; i++) OBST.add([G.W(G.U(i), G.V(0)), G.W(G.U(i), G.V(G.nz))].map((p) => [r1(p[0]), r1(p[1])]), G.half(G.artI(i)), 'grid:' + did);
}
const RESERVED = [[MILL[0], MILL[1] + 40, 170], [CAMPUS[0], CAMPUS[1], 300], [ELEV[0], ELEV[1], 45], [PVC[0], PVC[1], PVR]];
const reserved = (x, z) => RESERVED.some(([cx, cz, r]) => hyp(x - cx, z - cz) < r);

// ================= streets and roads =================
const STREETS = new Map(); // street_id -> numbering unit
const ROADS = [];          // county.json roads
function defStreet(o) {
  const st = { runs: 0, drawn: false, ...o, cum: [0] };
  for (let k = 1; k < st.line.length; k++) st.cum.push(st.cum[k - 1] + hyp(st.line[k][0] - st.line[k - 1][0], st.line[k][1] - st.line[k - 1][1]));
  STREETS.set(st.id, st); return st;
}
function addRoad(st, pts, extra = {}, obst = false) {
  const p = rp(pts), half = st.half;
  const road = { road_id: `${st.id}/${st.runs++}`, street_id: st.id, name: st.name, kind: st.kind, district: st.district, width: st.width, half_width: half, pts: p, ...extra };
  ROADS.push(road); st.drawn = true;
  if (obst) OBST.add(p, half, 'road:' + road.road_id);
  return road;
}
const reverse = (l) => l.slice().reverse();
// the highways, drawn as the lab draws them
const HWY = {};
HWY.interstate = defStreet({ id: 'interstate', name: 'Interstate', kind: 'interstate', district: null, width: 32, half: 30, line: I_MAIN, scheme: 'none' });
HWY.spur = defStreet({ id: 'interstate-spur', name: 'I-361 Spur', kind: 'spur', district: null, width: 24, half: 26, line: I_SPUR, scheme: 'none' });
HWY.toll = defStreet({ id: 'hollow-parkway', name: 'Hollow Parkway', kind: 'toll', district: null, width: 22, half: 18, line: reverse(TOLL), scheme: 'rural' });
HWY.state = defStreet({ id: 'state-road', name: 'State Road', kind: 'state', district: null, width: 9, half: 9, line: reverse(STATE), scheme: 'rural' });
HWY.route9 = defStreet({ id: 'route-9', name: 'Route 9', kind: 'route', district: null, width: 9, half: 8, line: ROUTE9, scheme: 'rural' });
HWY.ashford = defStreet({ id: 'ashford-road', name: 'Ashford Road', kind: 'state', district: null, width: 9, half: 8, line: ASH_RD, scheme: 'rural' });
addRoad(HWY.interstate, I_MAIN, { viaduct: 6.2 }); addRoad(HWY.spur, I_SPUR, { viaduct: 6.2 }); addRoad(HWY.toll, TOLL);
addRoad(HWY.state, STATE); addRoad(HWY.route9, ROUTE9); addRoad(HWY.ashford, ASH_RD);

// ================= buildings =================
const B = [];
const CNT = { D1: 0, D2: 0, D3: 0, D4: 0, D5: 0, D6: 0 };
const BHC = 40, BH = new Map(), bhk = (i, j) => (i + 4000) * 20000 + (j + 4000);
const RECIPE = mulberry(0xA5F1C0DE);
const LM = new Map(SPEC.landmarks.map((s) => [s.id, { id: s.id, name: s.name, district: s.district, spec: s, building_ids: [] }]));
const ERA = { D1: 'pelham', D2: 'larkin', D3: 'fox', D4: 'ashford', D5: 'dunmore', D6: 'route9' };
const FAM_KIND = { shop: 'shop', office: 'office', church: 'church', school: 'school', industrial: 'warehouse', farm: 'barn' };

// try to add a building; returns it, or null if it breaks a rule (district, water, rail, road, park, runway, another building)
// o: {district, kind, use, x, z, ry, w, d, h, model, st (street object), cell, tenure_class, units, park, facility, family, landmark_id, org_ids, prefer_orgs}
// opt: {soft: skip the lab's reserved discs, margin: allowed overlap with neighbours, free: skip obstacle checks}
function tryAdd(o, opt = {}) {
  const b = { ...o };
  b.x = r1(b.x); b.z = r1(b.z); b.w = r1(b.w); b.d = r1(b.d); b.h = r1(b.h); b.ry = r3(b.ry);
  const did = b.district, poly = rectCorners(b);
  if (!inDist(did, b.x, b.z)) return null;
  for (const p of poly) if (!inDist(did, p[0], p[1])) return null;
  if (!opt.free) {
    if (OBST.hit(poly)) return null;
    if (pip(b.x, b.z, PARK)) return null;
    for (const p of poly) if (pip(p[0], p[1], PARK)) return null;
  }
  if (opt.soft && reserved(b.x, b.z)) return null;
  const rad = hyp(b.w, b.d) / 2, margin = opt.margin ?? 0.3;
  const i0 = Math.floor((b.x - rad) / BHC), i1 = Math.floor((b.x + rad) / BHC), j0 = Math.floor((b.z - rad) / BHC), j1 = Math.floor((b.z + rad) / BHC);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const l = BH.get(bhk(i, j)); if (!l) continue;
    for (const q of l) if (hyp(q.x - b.x, q.z - b.z) < q._rad + rad && satOverlap(poly, q._poly, margin)) return null;
  }
  const nb = nbOf(did, b.x, b.z); if (!nb) return null;
  b.neighbourhood = nb; b._poly = poly; b._rad = rad;
  b.building_id = `${did}-${pad6(++CNT[did])}`;
  b.era_kit = ERA[did]; b.recipe = Math.floor(RECIPE() * 4294967296);
  b.model = b.model || b.kind;
  B.push(b);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = bhk(i, j); let l = BH.get(k); if (!l) BH.set(k, l = []); l.push(b); }
  if (b.landmark_id) LM.get(b.landmark_id).building_ids.push(b.building_id);
  return b;
}
// like tryAdd, but nudge outward on rings until a spot is free (landmarks that must exist)
function addNear(o, opt = {}, maxR = 90) {
  let b = tryAdd(o, opt); if (b) return b;
  for (let R = 4; R <= maxR; R += 4) for (let k = 0; k < Math.max(8, Math.round(R / 2)); k++) {
    const a = k / Math.max(8, Math.round(R / 2)) * Math.PI * 2;
    b = tryAdd({ ...o, x: o.x + Math.cos(a) * R, z: o.z + Math.sin(a) * R }, opt); if (b) return b;
  }
  return null;
}
function must(b, what) { if (!b) throw new Error('could not place ' + what); return b; }

// ================= quotas: households and places per district =================
const DISTRICTS = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6'];
const FAMS = ['shop', 'office', 'church', 'school', 'industrial', 'farm'];
const HHS = Object.fromEntries(DISTRICTS.map((d) => [d, SPEC.districts[d].counts.households]));
const APTQ = SPEC.addressing.apartment_queue;
const NEED = Object.fromEntries(DISTRICTS.map((d) => [d, { apt: APTQ[d], house: HHS[d] - APTQ[d] }]));
const BANK = {}; // places still to place, per district: named neighbourhoods and the '*' (unnamed) organizations
for (const d of DISTRICTS) {
  const by = SPEC.addressing.place_families.by_district[d]; BANK[d] = { named: {}, star: { ...(by['*'] || {}) } };
  for (const [nb, c] of Object.entries(by)) if (nb !== '*') BANK[d].named[nb] = { ...c };
}
// the neighbourhoods assigned-landmark candidates name for themselves (addressing rule in spec neighbourhoods.rule); the rest name none
const CAND_NB = { O0630: 'Courthouse Square', O1017: 'Dunmore', O0196: 'Crossroads' };
// a place building of family fam now stands in nb: it pays off the named demand first, then the district's unnamed demand
function credit(d, nb, fam) {
  const n = BANK[d].named[nb]; if (n && n[fam] > 0) { n[fam]--; return; }
  if (BANK[d].star[fam] > 0) BANK[d].star[fam]--;
}
const pad2 = (n) => String(n).padStart(2, '0');
const aptUnits = (n, from = 1) => Array.from({ length: n }, (_, k) => 'Apt ' + (from + k));
const labels = (word, n, from = 1) => Array.from({ length: n }, (_, k) => word + ' ' + (from + k));
const baseName = (n) => n.replace(/\s+(Street|Avenue|Road|Drive|Lane|Court|Circle|Trail|Way|Parkway|Place)$/, '');
const USEDBASE = new Map(); // base name -> district
function useName(name, did) {
  const b = baseName(name), w = USEDBASE.get(b);
  if (w && w !== did) throw new Error(`street name "${b}" is in ${w} and ${did}`);
  USEDBASE.set(b, did);
}

// ================= grid streets =================
const EXTRA_TREES = ['Box Elder', 'Cottonwood', 'Hackberry', 'Osage', 'Buckeye', 'Sumac', 'Redbud', 'Persimmon', 'Pawpaw', 'Basswood', 'Tupelo', 'Sweetgum', 'Hornbeam',
  'Serviceberry', 'Chokecherry', 'Elderberry', 'Mesquite', 'Cypress', 'Sourwood', 'Buttonwood', 'Pecan', 'Ironbark', 'Mayhaw', 'Crabapple', 'Quince', 'Peachtree', 'Apricot',
  'Gooseberry', 'Currant', 'Juneberry', 'Plum', 'Pear'];
function defineGridStreets(did) {
  const G = GR[did], S = SPEC.streets[did], names = { ns: { ...S.north_south_by_i }, ew: { ...S.east_west_by_j } };
  const pt = (i, j) => G.W(G.U(i), G.V(j));
  const mk = (id, name, art, line) => { useName(name, did); return defStreet({ id, name, kind: art ? 'avenue' : 'street', district: did, width: art ? G.aw : G.sw, half: (art ? G.aw : G.sw) / 2, line, scheme: 'grid', grid: did }); };
  // D5's spec names only some lines; the rest take tree names that no other district uses
  const want = { ns: [], ew: [] };
  for (let i = 0; i <= G.nx; i++) if (did !== 'D2' || names.ns[i] != null) want.ns.push(i);
  for (let j = 0; j <= G.nz; j++) if (did !== 'D2' || names.ew[j] != null) want.ew.push(j);
  const inUse = new Set([...Object.values(names.ns), ...Object.values(names.ew)].map(baseName));
  let ti = 0;
  for (const [t, ks, artf] of [['ns', want.ns, G.artI], ['ew', want.ew, G.artJ]]) for (const k of ks) if (names[t][k] == null) {
    while (EXTRA_TREES[ti] && (USEDBASE.has(EXTRA_TREES[ti]) || inUse.has(EXTRA_TREES[ti]))) ti++;
    const t0 = EXTRA_TREES[ti++]; if (!t0) throw new Error('out of street names'); inUse.add(t0);
    names[t][k] = t0 + (artf(k) ? ' Avenue' : (k % 3 === 0 ? ' Lane' : ' Street'));
  }
  G.names = names;
  const range = (a, b) => { const o = []; if (a <= b) for (let k = a; k <= b; k++) o.push(k); else for (let k = a; k >= b; k--) o.push(k); return o; };
  for (const j of want.ew) {
    const art = G.artJ(j), nm = names.ew[j];
    if (did === 'D1') {
      mk(`D1-j${pad2(j)}E`, `East ${nm}`, art, range(12, G.nx).map((i) => pt(i, j)));
      mk(`D1-j${pad2(j)}W`, `West ${nm}`, art, range(12, 0).map((i) => pt(i, j)));
    } else mk(`${did}-j${pad2(j)}`, nm, art, range(0, G.nx).map((i) => pt(i, j)));
  }
  for (const i of want.ns) {
    const art = G.artI(i), nm = names.ns[i];
    if (did === 'D1') {
      mk(`D1-i${pad2(i)}S`, nm, art, range(5, G.nz).map((j) => pt(i, j)));
      mk(`D1-i${pad2(i)}N`, `North ${nm}`, art, range(5, 0).map((j) => pt(i, j)));
    } else mk(`${did}-i${pad2(i)}`, nm, art, range(0, G.nz).map((j) => pt(i, j)));
  }
  G.stOf = (row) => {
    if (row.end) return did === 'D1' ? STREETS.get(`D1-i${pad2(row.line)}${row.j >= 5 ? 'S' : 'N'}`) : STREETS.get(`${did}-i${pad2(row.line)}`);
    if (did === 'D1') return STREETS.get(`D1-j${pad2(row.line)}${row.i >= 12 ? 'E' : 'W'}`);
    return STREETS.get(`${did}-j${pad2(row.line)}`);
  };
  G.edgeStreet = (t, i, j) => {
    if (t === 'h') return did === 'D1' ? STREETS.get(`D1-j${pad2(j)}${i >= 12 ? 'E' : 'W'}`) : STREETS.get(`${did}-j${pad2(j)}`);
    return did === 'D1' ? STREETS.get(`D1-i${pad2(i)}${j >= 5 ? 'S' : 'N'}`) : STREETS.get(`${did}-i${pad2(i)}`);
  };
}
// draw the streets round every block that holds a building (the lab's rule), as roads
function drawGridRoads(did) {
  const G = GR[did], used = new Set();
  for (const b of B) if (b.district === did) { const [i, j] = G.cellOf(b.x, b.z); if (G.cell.has(i + ',' + j)) used.add(i + ',' + j); }
  const edges = new Set();
  for (const k of used) { const [i, j] = k.split(',').map(Number); edges.add(`h,${i},${j}`); edges.add(`h,${i},${j + 1}`); edges.add(`v,${i},${j}`); edges.add(`v,${i + 1},${j}`); }
  const groups = new Map();
  for (const e of edges) {
    const [t, a, b] = e.split(','), i = +a, j = +b, st = G.edgeStreet(t, i, j); if (!st) continue;
    const p0 = G.W(G.U(i), G.V(j)), p1 = t === 'h' ? G.W(G.U(i + 1), G.V(j)) : G.W(G.U(i), G.V(j + 1));
    const art = t === 'h' ? G.artJ(j) : G.artI(i);
    if (did === 'D2' && t === 'h' && j === 4 && i >= 10) continue; // the spur dead-ends Larkin Avenue at Ninth Street
    if (!art && RIVERIDX.dist((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 120) < 2) continue; // small streets end at the river
    const idx = t === 'h' ? i : j; if (!groups.has(st.id)) groups.set(st.id, []);
    groups.get(st.id).push({ idx, p0, p1 });
  }
  for (const id of [...groups.keys()].sort()) {
    const st = STREETS.get(id), list = groups.get(id).sort((a, b) => a.idx - b.idx); let run = [];
    const flush = () => { if (run.length) addRoad(st, [run[0].p0, ...run.map((r) => r.p1)]); run = []; };
    for (const r of list) { if (run.length && r.idx !== run[run.length - 1].idx + 1) flush(); run.push(r); } flush();
  }
}
const RIVERIDX = new SegIndex(100); RIVERIDX.add(RIVER, 60, 'river');
const RAILIDX = new SegIndex(100); RAILIDX.add(RAIL, 9, 'rail');

// ================= lots along rows (the lab's along / bAt) =================
function along(row, gap, widthFn, place) {
  let u = row.ua + 1.5, n = 0;
  while (u < row.ub - 4) {
    const w = widthFn(); if (u + w > row.ub - 1) break;
    const r = place(u + w / 2, w); if (r === 'stop') break;
    if (r) { n++; u += w + gap; } else u += Math.min(w + gap, 3); // a lot that doesn't fit slides along a little
  }
  return n;
}
// a building standing in a row: u across the row (centre), depth from the front edge to its centre
function bAt(row, u, depth, o, opt = {}) {
  const [x, z] = row.put(u, depth);
  return tryAdd({ district: row.G.d, x, z, ry: row.ry, cell: [row.i, row.j], st: row.G.stOf(row), ...o }, { soft: true, ...opt });
}
// dimensions and kinds of place buildings by family, in a grid town
function placeDims(did, fam, row, R) {
  const art = row.art;
  switch (fam) {
    case 'shop': return did === 'D1' ? { kind: 'shop', w: art ? rr(R, 12, 26) : rr(R, 18, 34), d: 18, h: rr(R, 7, 15), setback: 0 }
      : { kind: 'shop', w: rr(R, 16, 30), d: rr(R, 16, 22), h: rr(R, 4.5, 7.5), setback: 14 };
    case 'office': return did === 'D1' ? { kind: 'office', w: rr(R, 20, 32), d: 22, h: rr(R, 10, 22), setback: 0 } : { kind: 'office', w: rr(R, 18, 30), d: rr(R, 14, 20), h: rr(R, 5, 9), setback: 12 };
    case 'church': return { kind: 'church', w: rr(R, 16, 22), d: rr(R, 26, 32), h: 10, setback: did === 'D1' ? 2 : 10 };
    case 'school': return { kind: 'school', w: rr(R, 48, 60), d: 24, h: 8, setback: did === 'D1' ? 2 : 14 };
    case 'industrial': return { kind: 'warehouse', w: rr(R, 28, 58), d: rr(R, 26, 32), h: rr(R, 7, 12), setback: 6 };
    case 'farm': return { kind: 'farmstand', w: 12, d: 8, h: 4, setback: 8 };
  }
  throw new Error('family ' + fam);
}
// the place pass: stand every named and unnamed place demand in the grid, before the homes fill what's left
function gridPlacePass(G, R, opt = {}) {
  const did = G.d, rowsByNb = new Map(), all = [];
  for (const bl of G.blocks) {
    const nb = cellNb[did].get(bl.i + ',' + bl.j); if (!nb) continue;
    for (const row of bl.rows) { if (opt.rowOK && !opt.rowOK(row)) continue; all.push(row); if (!rowsByNb.has(nb)) rowsByNb.set(nb, []); rowsByNb.get(nb).push(row); }
  }
  const railRows = all.filter((row) => [0.1, 0.3, 0.5, 0.7, 0.9].some((f) => { const [x, z] = row.put(row.ua + f * row.len, 14); return RAILIDX.dist(x, z, 90) < 60; }));
  const place = (nb, fam) => {
    let pool = nb ? rowsByNb.get(nb) : all;
    if (!pool || !pool.length) throw new Error(`no rows in ${did} ${nb}`);
    if (fam === 'industrial' && opt.industrialRows) { const p2 = opt.industrialRows(nb, all, rowsByNb); if (p2 && p2.length) pool = p2; }
    else if (fam === 'industrial' && railRows.length && R() < 0.7) { const p2 = nb ? railRows.filter((r) => cellNb[did].get(r.i + ',' + r.j) === nb) : railRows; if (p2.length) pool = p2; }
    let artPool = (fam === 'shop' || fam === 'office') ? pool.filter((r) => r.art) : [];
    for (let a = 0; a < 400; a++) {
      let row; if (a === 150 && !nb) pool = all; // the preferred rows are full: anywhere will do
      if (artPool.length && R() < 0.85) row = pk(artPool, R);
      else if (!nb && !opt.uniform) { let best = null; for (let k = 0; k < 3; k++) { const c = pk(pool, R); if (!best || c.blk.r < best.blk.r) best = c; } row = best; } // the unnamed lean towards the centre
      else row = pk(pool, R);
      const dm = (opt.dims || placeDims)(did, fam, row, R); if (row.len < dm.w + 3) continue;
      const u = row.ua + 1.5 + dm.w / 2 + R() * (row.len - dm.w - 3), extra = opt.extra ? opt.extra(row, fam, R) : {};
      const b = bAt(row, u, dm.setback + dm.d / 2, { kind: dm.kind, use: 'place', family: fam, w: dm.w, d: dm.d, h: dm.h, ...extra });
      if (b) { credit(did, b.neighbourhood, fam); return b; }
    }
    throw new Error(`could not place a ${fam} in ${did} ${nb}`);
  };
  // An assigned landmark's first buildings go to its candidates (spec-v1.1, open question 3). A candidate named for no
  // neighbourhood, or for another one (O1017 "Bethel Lutheran Church (Dunmore)" at First Lutheran in Dunmore Square), doesn't
  // use up the landmark neighbourhood's own named demand, so that demand gets its slots back here.
  { const seen = new Map(), orig = SPEC.addressing.place_families.by_district[did];
    for (const b of B) {
      if (b.district !== did || b.use !== 'place' || !b.prefer_orgs) continue;
      const k = seen.get(b.landmark_id) || 0; seen.set(b.landmark_id, k + 1);
      if (k >= b.prefer_orgs.length) continue;
      const n = BANK[did].named[b.neighbourhood];
      if (n && (CAND_NB[b.prefer_orgs[k]] || null) !== b.neighbourhood && ((orig[b.neighbourhood] || {})[b.family] || 0) > 0) n[b.family] = (n[b.family] || 0) + 1;
    } }
  for (const [nb, fams] of Object.entries(BANK[did].named)) for (const fam of FAMS) { const n = fams[fam] || 0; for (let k = 0; k < n; k++) place(nb, fam); if ((BANK[did].named[nb][fam] || 0) > 0) throw new Error(`named demand not met: ${did} ${nb} ${fam}`); }
  for (const fam of FAMS) { const n = BANK[did].star[fam] || 0; for (let k = 0; k < n; k++) place(null, fam); }
}

// ================= landmark helpers =================
// a landmark's building: fixed organizations ('landmark' use), or an assigned place, or scenery
function lmBuilding(id, o, opt = {}) { const d = LM.get(id).district, G = GR[d]; return addNear({ landmark_id: id, district: d, ry: G ? -G.rot : 0, ...o }, opt, opt.maxR || 90); }
function lmFixed(id, orgs, o, opt) { return must(lmBuilding(id, { use: 'landmark', org_ids: orgs, ...o }, opt), id); }
function lmAssigned(id, fam, o, opt) {
  const a = LM.get(id).spec.assign, extra = a.candidates && a.candidates.length ? { prefer_orgs: a.candidates.slice() } : {};
  const b = must(lmBuilding(id, { use: 'place', family: fam || a.family, ...extra, ...o }, opt), id); credit(b.district, b.neighbourhood, b.family); return b;
}
const lmScenery = (id, o, opt) => must(lmBuilding(id, { use: 'scenery', ...o }, opt), id);
// try fractions along a row until the building fits
function rowLot(row, fracs, setback, o, opt = {}) {
  for (const f of fracs) { const b = bAt(row, row.ua + f * row.len, setback + o.d / 2, o, opt); if (b) return b; }
  return null;
}
const rowOf = (G, i, j, side) => G.cell.get(i + ',' + j).rows[side === 'n' ? 0 : 1];
function gqBlocks(did, facility, word, beds, per, o, nextStart = 1) { // split a facility's beds into buildings; returns [{beds, from}]
  const out = []; let left = beds, from = nextStart;
  while (left > 0) { const n = Math.min(per, left); out.push({ n, units: labels(word, n, from) }); from += n; left -= n; }
  return out;
}

// ================= D1 Downtown =================
function buildD1() {
  const G = GR.D1, R = mulberry(0x3D1A + 1), did = 'D1', q = NEED.D1, ry0 = -G.rot;
  const A = (o, opt) => tryAdd({ district: did, ry: ry0, ...o }, opt);
  // landmarks, where the spec puts them (block centres on the lab grid)
  lmFixed('d1-civic-center', ['O1122'], { kind: 'civic', model: 'civic', x: 258, z: 546, w: 80, d: 60, h: 16 });
  lmFixed('d1-courthouse', ['O1128'], { kind: 'courthouse', model: 'courthouse', x: 366, z: 522, w: 46, d: 38, h: 14 });
  lmFixed('d1-garage', ['O1142'], { kind: 'garage', model: 'garage', x: 210, z: 331, w: 60, d: 42, h: 15 });
  lmFixed('d1-transit-center', ['O1139', 'O1140'], { kind: 'bus_terminal', model: 'bus_terminal', x: 318, z: 307, w: 52, d: 30, h: 8 });
  lmScenery('d1-old-department-store', { kind: 'department_store', model: 'department_store', x: 342, z: 414, w: 40, d: 34, h: 16 });
  { // the shelter, clinic and church that serve the meals, on Pelham Street between 2nd and 3rd
    const id = 'd1-services-cluster', r1n = rowOf(G, 12, 7, 'n'), r2n = rowOf(G, 13, 7, 'n'), r1s = rowOf(G, 12, 7, 's'), r2s = rowOf(G, 13, 7, 's');
    const shelter = (rw, from, fr) => must(rowLot(rw, fr, 6, { kind: 'shelter', model: 'shelter', use: 'gq', tenure_class: 'gq', facility: 'Harbor House Shelter', units: labels('Bed', 50, from), landmark_id: id, org_ids: ['O0614'], district: did, cell: [rw.i, rw.j], st: G.stOf(rw), ry: rw.ry, w: 40, d: 24, h: 12 }, { soft: true }), 'shelter');
    shelter(r1n, 1, [0.5, 0.3, 0.7]); shelter(r2n, 51, [0.5, 0.3, 0.7]);
    must(rowLot(r1s, [0.5, 0.3, 0.7], 6, { kind: 'clinic', model: 'clinic', use: 'landmark', org_ids: ['O0562'], landmark_id: id, district: did, cell: [r1s.i, r1s.j], st: G.stOf(r1s), ry: r1s.ry, w: 28, d: 20, h: 9 }, { soft: true }), 'clinic');
    must(rowLot(r2s, [0.5, 0.3, 0.7], 6, { kind: 'church', model: 'church', use: 'landmark', org_ids: ['O0943', 'O0608'], landmark_id: id, district: did, cell: [r2s.i, r2s.j], st: G.stOf(r2s), ry: r2s.ry, w: 22, d: 34, h: 14 }, { soft: true }), 'st-brigid');
  }
  { // the era kit's Pelham Street frontage
    const o = (rw, extra) => ({ district: did, cell: [rw.i, rw.j], st: G.stOf(rw), ry: rw.ry, ...extra });
    const r11 = rowOf(G, 11, 9, 'n'), r12 = rowOf(G, 12, 9, 'n');
    let b = must(rowLot(r11, [0.85, 0.7], 0, o(r11, { kind: 'bank', model: 'bank', use: 'place', family: 'shop', landmark_id: 'd1-pelham-savings', w: 22, d: 20, h: 12 }), { soft: true }), 'pelham-savings'); credit(did, b.neighbourhood, 'shop');
    b = must(rowLot(r11, [0.5, 0.35, 0.2], 0, o(r11, { kind: 'theatre', model: 'theatre', use: 'place', family: 'shop', landmark_id: 'd1-the-pelham', w: 24, d: 36, h: 16 }), { soft: true }), 'the-pelham'); credit(did, b.neighbourhood, 'shop');
    b = must(rowLot(r12, [0.15, 0.3], 0, o(r12, { kind: 'office', model: 'tower', use: 'place', family: 'office', landmark_id: 'd1-ellery-building', w: 26, d: 24, h: 42 }), { soft: true }), 'ellery'); credit(did, b.neighbourhood, 'office');
    b = must(rowLot(r12, [0.45, 0.6], 0, o(r12, { kind: 'bank', model: 'bank', use: 'place', family: 'shop', landmark_id: 'd1-first-valley-bank', prefer_orgs: ['O0630'], w: 20, d: 16, h: 6 }), { soft: true }), 'first-valley'); credit(did, b.neighbourhood, 'shop');
    const r13 = rowOf(G, 13, 9, 'n');
    must(rowLot(r13, [0.5, 0.3, 0.7], 0, o(r13, { kind: 'apartment', model: 'court', use: 'home', tenure_class: 'apartment', units: aptUnits(24), landmark_id: 'd1-courtyard-apartments', w: 44, d: 30, h: 14 }), { soft: true }), 'courtyard');
    q.apt -= 24;
  }
  // small group quarters: residential treatment (5 houses of 10) and group homes (4 of 10), in the ring around the core
  { const rows = G.blocks.filter((b) => b.r > 300 && b.r < 800).flatMap((b) => b.rows);
    for (const [fac, kind, n] of [['D1 residential treatment', 'treatment_house', 5], ['D1 group homes', 'group_home', 4]]) {
      for (let k = 0; k < n; k++) for (let a = 0; a < 400; a++) {
        const row = pk(rows, R), u = row.ua + 10 + R() * (row.len - 20), b = bAt(row, u, 8 + 8, { kind, model: kind, use: 'gq', tenure_class: 'gq', facility: fac, units: labels('Bed', 10, k * 10 + 1), w: 16, d: 16, h: 9 });
        if (b) break; if (a === 399) throw new Error('no room for ' + fac);
      }
    } }
  const rowhouses = (row, noThree) => along(row, 0, () => rr(R, 5.6, 7.1), (u, w) => {
    if (q.house <= 0 && q.apt <= 0) return 'stop';
    const three = !noThree && q.apt > 0 && (q.house <= 0 || R() < 0.35);
    if (!three && q.house <= 0) return 'stop';
    const b = bAt(row, u, 9, { kind: three ? 'threeflat' : 'rowhouse', model: three ? 'flat2' : 'row', use: 'home', tenure_class: three ? 'apartment' : 'house', units: three ? aptUnits(3) : [''],
      w, d: 13, h: rr(R, 9.5, 11) });
    if (b) { if (three) q.apt -= 3; else q.house -= 1; } return !!b;
  });
  const towers = (row) => along(row, 6, () => rr(R, 30, 48), (u, w) => {
    if (q.apt <= 0) return 'stop';
    const h = R() < 0.35 ? rr(R, 40, 70) : rr(R, 16, 34), d = w * 0.9, units = Math.max(2, Math.round(h / 3.2 * w * 0.9 / 9));
    const b = bAt(row, u, 4 + d / 2, { kind: 'tower', model: 'tower', use: 'home', tenure_class: 'apartment', units: aptUnits(units), w, d, h });
    if (b) q.apt -= units; return !!b;
  });
  const mids = (row, r) => along(row, 0, () => (row.art ? rr(R, 12, 26) : rr(R, 18, 34)), (u, w) => {
    if (q.apt <= 0) return 'stop';
    const floors = 3 + Math.floor(R() * (r < 400 ? 5 : 3)), units = Math.max(2, Math.round(floors * w / 9));
    const b = bAt(row, u, 12, { kind: 'midrise', model: 'midrise', use: 'home', tenure_class: 'apartment', units: aptUnits(units), w, d: 24, h: floors * 3.3 });
    if (b) q.apt -= units; return !!b;
  });
  const outerHouses = (row) => along(row, 0, () => 10, (u, w) => {
    if (q.house <= 0) return 'stop';
    const two = R() < 0.6, hw = rr(R, 5.8, 8), hd = rr(R, 10, 12);
    const b = bAt(row, u - 1, 4 + hd / 2, { kind: 'house', model: 'house', use: 'home', tenure_class: 'house', units: [''], w: hw, d: hd, h: two ? 8.5 : 6 });
    if (b) q.house -= 1; return !!b;
  });
  // the mapped block (Pelham Street from 2nd to 6th, i11-12 j7-10): apartments on the rows that face Pelham, rowhouses on the side streets
  const pel = (bl) => bl.i >= 11 && bl.i <= 12 && bl.j >= 7 && bl.j <= 10;
  for (const bl of G.blocks.filter(pel)) {
    for (const row of bl.erows) if (row.line === 12) { if (bl.r < 230) towers(row); mids(row, bl.r); rowhouses(row); }
    for (const row of bl.rows) rowhouses(row);
  }
  // the place demand, then the homes
  let industrialPlaced = 0;
  gridPlacePass(G, R, {
    industrialRows: (nb, all) => { industrialPlaced++; if (industrialPlaced <= 14) return all.filter((r) => r.j === 5 && r.i >= 6 && r.i <= 17); return null; },
  });
  // homes, centre out: towers in the core, mid-rises around it, rowhouses beyond, houses on the far side
  const order = G.blocks.slice().sort((a, b) => a.r - b.r);
  for (const bl of order) {
    if (pel(bl)) continue;
    for (const row of [...bl.rows, ...bl.erows]) {
      if (q.apt <= 0 && q.house <= 0) break;
      const [ox, oz] = row.put(row.uMid, 25); if (RAILIDX.dist(ox, oz, 80) < 30) continue;
      const r = bl.r;
      if (row.end) { // side streets: the same rowhouses and houses, once the front rows have their buildings
        if (r > 950) outerHouses(row); else if (r > 230) rowhouses(row);
      } else if (r < 230 && q.apt > 0) towers(row); // the core
      else if ((row.art || r < 560) && q.apt > 0 && R() < 0.8) mids(row, r); // mid-rise apartments
      else if (r > 950) outerHouses(row); // houses on narrow lots at the edge
      else rowhouses(row);
    }
    if (q.apt <= 0 && q.house <= 0) break;
  }
  // water street's warehouses are every industrial place on the rail side of i6-17 j5
  for (const b of B) if (b.district === did && b.use === 'place' && b.family === 'industrial') { const [i, j] = G.cellOf(b.x, b.z); if (j === 5 && i >= 6 && i <= 17) { b.landmark_id = 'd1-water-street-warehouses'; LM.get(b.landmark_id).building_ids.push(b.building_id); } }
}

// ================= the lab's suburbFill, with the apartment and house quotas =================
function fillSuburb(G, R, o) {
  const did = G.d, q = NEED[did], key = o.blockKey || ((bl) => bl.r), order = G.blocks.slice().sort((a, b) => key(a) - key(b));
  const done = () => q.apt <= 0 && q.house <= 0;
  const aptLot = (row, u, w, depth, wmin) => {
    const n = 12 + Math.floor(R() * 13), b = bAt(row, u, depth, { kind: 'apartment', model: 'apartment', use: 'home', tenure_class: 'apartment', units: aptUnits(n), w: Math.max(w, wmin), d: 15, h: 9.6 });
    if (b) q.apt -= n; return !!b;
  };
  const houses = (row) => along(row, 0, () => o.lotW, (u, w) => {
    if (q.house <= 0) return 'stop';
    const two = R() < o.two, hw = o.hw[0] + R() * o.hw[1], hd = o.hd[0] + R() * o.hd[1];
    const b = bAt(row, u - 1.5, o.setback + hd / 2, { kind: o.kind, model: o.model(R, two), use: 'home', tenure_class: 'house', units: [''], w: hw, d: hd, h: two ? o.h2 : o.h1 });
    if (b) q.house -= 1; return !!b;
  });
  for (const bl of order) {
    for (const row of bl.rows) {
      if (done()) return;
      if (o.rowOK && !o.rowOK(row)) continue;
      if (row.art) { // the avenue: apartment buildings where the places left room, then houses
        if (q.apt > 0) along(row, 2, () => rr(R, 18, 48), (u, w) => (q.apt <= 0 ? 'stop' : aptLot(row, u, w, 18, 36)));
        if (q.house > 0) houses(row);
      } else if (row.back && q.apt > 0) along(row, 4, () => 40, (u) => (q.apt <= 0 ? 'stop' : aptLot(row, u, 38, 15, 38)));
      else houses(row);
    }
  }
}
function groupHomes(G, R, did, facility, n, per, from = 1) {
  const rows = G.blocks.filter((b) => b.r > 200).flatMap((b) => b.rows).filter((r) => !r.art);
  for (let k = 0; k < n; k++) for (let a = 0; a < 600; a++) {
    const row = pk(rows, R); if (row.len < 30) continue;
    const u = row.ua + 12 + R() * (row.len - 24), b = bAt(row, u, 6 + 7, { kind: 'group_home', model: 'house', use: 'gq', tenure_class: 'gq', facility, units: labels('Bed', per, k * per + from), w: 14, d: 12, h: 6.4 });
    if (b) break; if (a === 599) throw new Error('no room for ' + facility);
  }
}
// pack a run of rows with warehouses (an industrial site): every one is an industrial place
function packWarehouses(G, R, rows, limit, extra) {
  let n = 0;
  for (const row of rows) { if (n >= limit) break;
    along(row, 5, () => rr(R, 34, 52), (u, w) => {
      if (n >= limit) return 'stop';
      const b = bAt(row, u, 6 + 15, { kind: 'warehouse', use: 'place', family: 'industrial', w, d: rr(R, 26, 32), h: rr(R, 7, 12), ...(extra || {}) });
      if (b) { credit(b.district, b.neighbourhood, 'industrial'); n++; } return !!b;
    });
  }
  return n;
}

// ================= D2 Inner suburbs =================
const AIRPORT = {};
function buildD2() {
  const G = GR.D2, R = mulberry(0x3D1A + 2), did = 'D2', q = NEED.D2;
  const o = (rw, extra) => ({ district: did, cell: [rw.i, rw.j], st: G.stOf(rw), ry: rw.ry, ...extra });
  const rowOK = (row) => !(row.line === 4 && row.i >= 10); // Larkin Avenue ends at Ninth Street
  // the airfield east of the interstate: Airport Road, the terminal, the hangars
  {
    const u13 = G.U(13), v = (3000 - G.cz - u13 * G.s) / G.c, p0 = G.W(u13, v);
    const st = defStreet({ id: 'D2-airport-road-east', name: 'Airport Road', kind: 'avenue', district: did, width: 14, half: 7, line: [], scheme: 'rural' });
    useName('Airport Road', did);
    const pts = smooth([[p0[0], p0[1]], [3200, 3012], [4400, 3002], [5400, 2990], [5958, 3000]], 50);
    st.line = rp(pts); st.cum = [0]; for (let k = 1; k < st.line.length; k++) st.cum.push(st.cum[k - 1] + hyp(st.line[k][0] - st.line[k - 1][0], st.line[k][1] - st.line[k - 1][1]));
    AIRPORT.road = addRoad(st, pts, {}, true); AIRPORT.st = st;
    AIRPORT.terminal = lmFixed('d2-airfield', ['O1144'], { kind: 'terminal', model: 'terminal', x: 6000, z: 3000, ry: Math.PI / 2, w: 60, d: 24, h: 9, st }, { maxR: 60 });
    AIRPORT.hangars = [];
    for (let k = 0; k < 5; k++) AIRPORT.hangars.push(must(lmBuilding('d2-airfield', { use: 'outbuilding', kind: 'hangar', model: 'hangar', x: 6640, z: 3260 + k * 85, ry: -Math.PI / 2, w: 40, d: 36, h: 12 }, { maxR: 30 }), 'hangar'));
  }
  // Larkin Avenue's landmarks
  lmScenery('d2-water-tower', o(rowOf(G, 4, 3, 'n'), { kind: 'water_tower', model: 'water_tower', x: -420, z: 1860, w: 9, d: 9, h: 32 }), { maxR: 120 });
  { const rw = rowOf(G, 7, 4, 'n');
    must(rowLot(rw, [0.5, 0.4, 0.6], 8, o(rw, { kind: 'bank', model: 'bank', use: 'landmark', org_ids: ['O0651'], landmark_id: 'd2-old-medianville-savings', w: 20, d: 16, h: 6 }), { soft: true }), 'old savings');
    const r6 = rowOf(G, 6, 4, 'n');
    must(rowLot(r6, [0.5, 0.4, 0.6], 8, o(r6, { kind: 'shop', model: 'shop', use: 'landmark', org_ids: ['O0041'], landmark_id: 'd2-larkin-strip', w: 26, d: 18, h: 5 }), { soft: true }), 'dollar store');
    const r9 = rowOf(G, 9, 4, 'n'), r9s = rowOf(G, 9, 3, 's');
    for (let k = 0; k < 4; k++) { const b = must(rowLot(r9, [0.58 + k * 0.045, 0.3 + k * 0.045], 8, o(r9, { kind: 'strip_bay', model: 'strip', use: 'place', family: 'shop', landmark_id: 'd2-larkin-drug-strip', w: 12, d: 16, h: 5 }), { soft: true }), 'drug strip'); credit(did, b.neighbourhood, 'shop'); }
    const m = must(rowLot(r9s, [0.6, 0.45, 0.3], 10, o(r9s, { kind: 'church', model: 'church', use: 'place', family: 'church', prefer_orgs: ['O0967', 'O0969'], landmark_id: 'd2-larkin-methodist', w: 18, d: 28, h: 10 }), { soft: true }), 'methodist'); credit(did, m.neighbourhood, 'church');
    must(rowLot(r9, [0.93, 0.9], 0, o(r9, { kind: 'bus_stop', model: 'bus_stop', use: 'landmark', org_ids: ['O1139'], landmark_id: 'd2-route-6-stop', w: 4, d: 2.4, h: 3 }), { soft: true }), 'route 6 stop');
  }
  // Maple Glen: two nursing-home buildings on an avenue row in Garfield Park
  for (const [k, fr] of [[0, [3, 8]], [1, [4, 8]]]) { const rw = rowOf(G, fr[0], fr[1], 'n');
    must(rowLot(rw, [0.5, 0.35, 0.65], 14, o(rw, { kind: 'nursing_home', model: 'nursing_home', use: 'gq', tenure_class: 'gq', facility: 'Maple Glen Nursing & Rehabilitation', units: labels('Room', 90, k * 90 + 1), landmark_id: 'd2-maple-glen', org_ids: ['O0557'], w: 52, d: 24, h: 8 }), { soft: true }), 'maple glen'); }
  // Kettle Creek Mobile Home Community: the office and 120 pads on the rows round Daisy Street and Iris Street
  {
    const name = 'Kettle Creek Mobile Home Community', rs = [rowOf(G, 5, 12, 's'), rowOf(G, 5, 13, 'n'), rowOf(G, 5, 13, 's'), rowOf(G, 5, 14, 'n')];
    must(rowLot(rs[0], [0.5], 8, o(rs[0], { kind: 'office', model: 'office', use: 'landmark', org_ids: ['O1179'], landmark_id: 'd2-kettle-creek-mhc', w: 14, d: 10, h: 4 }), { soft: true }), 'mhc office');
    let pads = 0;
    for (const rw of rs) along(rw, 0, () => 9, (u) => { if (pads >= 120) return 'stop'; const b = bAt(rw, u, 5 + 8.5, { kind: 'pad', model: 'mobile', use: 'home', tenure_class: 'pad', units: [''], park: name, w: 4.4, d: 17, h: 3 }); if (b) pads++; return !!b; });
    if (pads !== 120) throw new Error('Kettle Creek pads ' + pads);
    q.house -= 120;
  }
  groupHomes(G, R, did, 'D2 group homes', 4, 10);
  // the Medianville Works site: warehouses on the rows north of Larkin Avenue (i6-8, j2-3)
  const siteRows = []; for (const j of [2, 3]) for (const i of [6, 7, 8]) siteRows.push(...G.cell.get(i + ',' + j).rows);
  packWarehouses(G, R, siteRows, Math.min(BANK.D2.star.industrial, 48), { landmark_id: 'd2-medianville-works-site' });
  gridPlacePass(G, R, { rowOK });
  // the mapped block (Larkin Avenue from Cutler Run to Ninth Street with Juniper Street, i3-9 j3-5): about 190 apartment units on the Juniper Street rows that back onto Larkin
  { let n = 0; for (let i = 3; i <= 9 && n < 190; i++) { const rw = rowOf(G, i, 4, 's');
      along(rw, 4, () => 40, (u) => { if (n >= 190) return 'stop'; const k = 12 + Math.floor(R() * 13), b = bAt(rw, u, 15, { kind: 'apartment', model: 'apartment', use: 'home', tenure_class: 'apartment', units: aptUnits(k), w: 38, d: 15, h: 9.6 }); if (b) { n += k; q.apt -= k; } return !!b; }); } }
  // the blocks east of the spur (Eastgate and Airport Road, i10-12) fill early, so the spur really splits the district into two real halves
  const spurSide = (x, z) => { let best = null; for (let k = 1; k < I_SPUR.length; k++) { const d = ptSeg(x, z, I_SPUR[k - 1][0], I_SPUR[k - 1][1], I_SPUR[k][0], I_SPUR[k][1]); if (!best || d < best.d) best = { d, k }; } const a = I_SPUR[best.k - 1], c = I_SPUR[best.k]; return (c[0] - a[0]) * (z - a[1]) - (c[1] - a[1]) * (x - a[0]) > 0; };
  fillSuburb(G, R, { blockKey: (bl) => bl.r * (bl.x < 1900 && spurSide(bl.x, bl.z) ? 0.35 : 1), lotW: 16, kind: 'house', hw: [8.5, 3], hd: [9, 3], h1: 3.4, h2: 6, two: 0.5, setback: 6, rowOK, model: (R2, two) => (R2() < 0.04 ? 'infill' : pk(two ? ['two', 'cape', 'split'] : ['ranch', 'cape', 'split', 'ranch'], R2)) });
  for (const b of B) if (b.district === did && b.use === 'place' && b.family === 'industrial' && !b.landmark_id) { const [i, j] = G.cellOf(b.x, b.z); if (i >= 6 && i <= 8 && j >= 2 && j <= 3) { b.landmark_id = 'd2-medianville-works-site'; LM.get(b.landmark_id).building_ids.push(b.building_id); } }
}

// ================= D4 Satellite city: Ashford Mills =================
function buildD4() {
  const G = GR.D4, R = mulberry(0x3D1A + 4), did = 'D4', q = NEED.D4, ry0 = -G.rot, [mx, mz] = MILL;
  const o = (rw, extra) => ({ district: did, cell: [rw.i, rw.j], st: G.stOf(rw), ry: rw.ry, ...extra });
  // the mill, its weave shed and the jail in the mill yard
  lmScenery('d4-ashford-mills', { kind: 'mill', model: 'mill', x: mx, z: mz, ry: -0.32, w: 180, d: 32, h: 18 }, { maxR: 30 });
  lmScenery('d4-ashford-mills', { kind: 'mill', model: 'weave_shed', x: mx - 40, z: mz + 60, ry: -0.32, w: 90, d: 26, h: 14 }, { maxR: 30 });
  { const beds = 240; must(lmBuilding('d4-jail', { use: 'gq', kind: 'jail', model: 'jail', tenure_class: 'gq', facility: 'Medianville County Detention Center', units: labels('Bed', beds), org_ids: ['O1130'], x: mx + 70, z: mz + 95, ry: -0.32, w: 70, d: 40, h: 8 }, { maxR: 40 }), 'jail'); }
  // the college: two academic buildings and eight dorms on the campus blocks
  {
    const cand = G.blocks.filter((b) => hyp(b.x - CAMPUS[0], b.z - CAMPUS[1]) < 330), used = new Set();
    const snap = (x, z) => { let best = null; for (const b of cand) { if (used.has(b)) continue; const d = hyp(b.x - x, b.z - z); if (!best || d < best.d) best = { b, d }; } used.add(best.b); return best.b; };
    const spots = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) spots.push({ x: CAMPUS[0] - 200 + c * 120, z: CAMPUS[1] - 140 + r * 120, academic: r === 1 && c > 0 && c < 3 });
    let academic = 0, dorms = 0, from = 1; const beds = [140, 140, 140, 140, 140, 140, 140, 120];
    for (const sp of spots.filter((s) => s.academic)) { const b = snap(sp.x, sp.z), first = academic++ === 0;
      must(lmBuilding('d4-wexley-college', { use: first ? 'landmark' : 'scenery', kind: 'college', model: 'college', x: b.x, z: b.z, w: 70, d: 34, h: 14, ...(first ? { org_ids: ['O1114'] } : {}) }, { maxR: 100 }), 'college'); }
    for (const sp of spots.filter((s) => !s.academic)) { if (dorms >= 8) break; const b = snap(sp.x, sp.z), n = beds[dorms++];
      must(lmBuilding('d4-wexley-college', { use: 'gq', kind: 'dorm', model: 'dorm', tenure_class: 'gq', facility: 'Wexley College', units: labels('Room', n, from), org_ids: ['O1114'], x: b.x, z: b.z, w: 60, d: 18, h: 16 }, { maxR: 100 }), 'dorm'); from += n; }
  }
  // Mill Street and the hospital district
  lmFixed('d4-former-hospital', ['O0434'], { kind: 'clinic', model: 'hospital', x: 11298, z: -922, w: 50, d: 30, h: 12 });
  lmFixed('d4-regional-medical-center', ['O0427'], { kind: 'hospital', model: 'hospital', x: 10133, z: -267, w: 76, d: 42, h: 20 });
  lmFixed('d4-county-courthouse', ['O1127', 'O1125'], { kind: 'courthouse', model: 'courthouse', x: 11155, z: -809, w: 48, d: 36, h: 14 });
  { const r4 = rowOf(G, 15, 4, 'n'), r6 = rowOf(G, 14, 6, 'n'), rg = rowOf(G, 15, 5, 'n'), ra = rowOf(G, 19, 8, 'n');
    must(rowLot(r4, [0.2, 0.35, 0.5], 4, o(r4, { kind: 'shop', model: 'shop', use: 'landmark', org_ids: ['O0125'], landmark_id: 'd4-rent-to-own', w: 18, d: 16, h: 5 }), { soft: true }), 'rent to own');
    lmScenery('d4-pay-advance-kiosk', o(r4, { kind: 'kiosk', model: 'kiosk', x: r4.put(r4.ua + 0.75 * r4.len, 3)[0], z: r4.put(r4.ua + 0.75 * r4.len, 3)[1], w: 2.4, d: 2.4, h: 2.6 }), { maxR: 40 });
    let b = null; for (const rg2 of [rg, rowOf(G, 15, 6, 'n'), rowOf(G, 15, 3, 'n'), rowOf(G, 15, 2, 'n')]) { b = rowLot(rg2, [0.2, 0.4, 0.6, 0.8], 4, o(rg2, { kind: 'grocery', model: 'shop', use: 'place', family: 'shop', landmark_id: 'd4-mill-hill-grocery', w: 24, d: 20, h: 6 }), { soft: true }); if (b) break; }
    must(b, 'mill hill grocery'); credit(did, b.neighbourhood, 'shop');
    b = must(rowLot(r6, [0.1, 0.25, 0.4], 8, o(r6, { kind: 'church', model: 'church', use: 'place', family: 'church', landmark_id: 'd4-mill-hill-baptist', w: 16, d: 28, h: 10 }), { soft: true }), 'mill hill baptist'); credit(did, b.neighbourhood, 'church');
    must(rowLot(ra, [0.3, 0.5, 0.7], 8, o(ra, { kind: 'office', model: 'apartment', use: 'landmark', org_ids: ['O1183'], landmark_id: 'd4-ashford-arms', w: 22, d: 16, h: 9 }), { soft: true }), 'ashford arms');
    const rt = rowOf(G, 10, 10, 'n'); lmScenery('d4-water-tower', o(rt, { kind: 'water_tower', model: 'water_tower', x: rt.put(rt.ua + 0.5 * rt.len, 8)[0], z: rt.put(rt.ua + 0.5 * rt.len, 8)[1], w: 9, d: 9, h: 30 }), { maxR: 60 });
  }
  for (const [k, fr] of [[0, [3, 14]], [1, [4, 14]]]) { const rw = rowOf(G, fr[0], fr[1], 'n');
    must(rowLot(rw, [0.5, 0.3, 0.7], 10, o(rw, { kind: 'nursing_home', model: 'nursing_home', use: 'gq', tenure_class: 'gq', facility: 'Cedar Hollow Care Center', units: labels('Room', 65, k * 65 + 1), landmark_id: 'd4-cedar-hollow', org_ids: ['O0558'], w: 44, d: 22, h: 8 }), { soft: true }), 'cedar hollow'); }
  groupHomes(G, R, did, 'D4 group homes', 3, 10);
  { // the 1906 company row on Spindle Street (j1): single-unit row houses
    let n = 0;
    for (const [i, j, side] of [[9, 1, 'n'], [10, 1, 'n'], [11, 1, 'n'], [8, 1, 'n']]) { if (n >= 8) break; const rw = rowOf(G, i, j, side);
      along(rw, 0, () => 5.4, (u, w) => { if (n >= 8) return 'stop'; const b = bAt(rw, u, 4 + 5.5, { kind: 'company_row', model: 'companyrow', use: 'home', tenure_class: 'house', units: [''], landmark_id: 'd4-spindle-street-row', w, d: 11, h: 6 }); if (b) { n++; q.house--; } return !!b; }); }
    if (n < 8) throw new Error('company row ' + n);
  }
  // places, then the mill houses
  gridPlacePass(G, R, {});
  fillSuburb(G, R, { lotW: 14, kind: 'millhouse', hw: [6.5, 1.5], hd: [8, 2], h1: 5, h2: 6.2, two: 0.6, setback: 4, model: (R2) => pk(['pyramid', 'gablefront', 'millhouse', 'pyramid'], R2) });
}

// ================= D5 Dunmore =================
function buildD5() {
  const G = GR.D5, R = mulberry(0x3D1A + 5), did = 'D5', q = NEED.D5;
  const o = (rw, extra) => ({ district: did, cell: [rw.i, rw.j], st: G.stOf(rw), ry: rw.ry, ...extra });
  lmFixed('d5-elevator', ['O1257'], { kind: 'elevator', model: 'elevator', x: ELEV[0], z: ELEV[1], ry: 0.05, w: 26, d: 14, h: 44 }, { maxR: 30 });
  // Prairie View mobile home park: 160 pads (16 x 10) on rows off a spine road
  {
    const x0 = -15562, z0 = 2950, name = 'Prairie View';
    const spine = defStreet({ id: 'D5-prairie-view-drive', name: 'Prairie View Drive', kind: 'service', district: did, width: 7, half: 3.5, line: [[x0 - 6, z0 - 12], [x0 - 6, z0 + 250]], scheme: 'rural' });
    useName('Prairie View Drive', did); addRoad(spine, spine.line, {}, true);
    const rowsSt = [];
    for (let r = 0; r < 10; r++) { const nm = `Prairie View Row ${r + 1}`; useName(nm, did);
      const st = defStreet({ id: `D5-prairie-view-row-${pad2(r + 1)}`, name: nm, kind: 'service', district: did, width: 6, half: 3, line: [[x0 - 6, z0 + r * 26 - 12], [x0 + 150, z0 + r * 26 - 12]], scheme: 'rural' });
      addRoad(st, st.line, {}, true); rowsSt.push(st); }
    let n = 0;
    for (let r = 0; r < 10; r++) for (let c = 0; c < 16; c++) {
      const b = tryAdd({ district: did, kind: 'pad', model: 'mobile', use: 'home', tenure_class: 'pad', units: [''], park: name, x: x0 + c * 9, z: z0 + r * 26, ry: 0, w: 4.4, d: 17, h: 3, st: rowsSt[r] }, { free: false });
      if (b) n++;
    }
    if (n !== 160) throw new Error('Prairie View pads ' + n);
    q.house -= 160;
  }
  { // Dunmore Square
    const bank = rowOf(G, 10, 9, 'n'), groc = rowOf(G, 10, 10, 'n');
    must(rowLot(bank, [0.1, 0.2, 0.3], 4, o(bank, { kind: 'bank', model: 'bank', use: 'scenery', landmark_id: 'd5-former-bank', w: 14, d: 14, h: 6 }), { soft: true }), 'former bank');
    must(rowLot(groc, [0.1, 0.2, 0.3], 4, o(groc, { kind: 'grocery', model: 'shop', use: 'scenery', landmark_id: 'd5-former-grocery', w: 18, d: 16, h: 5 }), { soft: true }), 'former grocery');
    lmFixed('d5-county-courthouse', ['O1129', 'O1126'], { kind: 'courthouse', model: 'courthouse', x: -17082, z: 2739, w: 36, d: 28, h: 11 });
    lmFixed('d5-town-hall', ['O1124'], { kind: 'civic', model: 'civic', x: -17078, z: 2647, w: 26, d: 20, h: 8 });
    const ds = rowOf(G, 10, 8, 's');
    must(rowLot(ds, [0.06, 0.2, 0.4], 4, o(ds, { kind: 'shop', model: 'shop', use: 'landmark', org_ids: ['O0048'], landmark_id: 'd5-dollar-stores', w: 22, d: 16, h: 5 }), { soft: true }), 'dollar store 1');
    const de = rowOf(G, 14, 9, 'n');
    must(rowLot(de, [0.3, 0.5, 0.7], 4, o(de, { kind: 'shop', model: 'shop', use: 'landmark', org_ids: ['O0049'], landmark_id: 'd5-dollar-stores', w: 22, d: 16, h: 5 }), { soft: true }), 'dollar store 2');
    const lu = rowOf(G, 11, 9, 'n');
    const b = must(rowLot(lu, [0.1, 0.25, 0.4], 8, o(lu, { kind: 'church', model: 'church', use: 'place', family: 'church', prefer_orgs: ['O1017'], landmark_id: 'd5-first-lutheran', w: 16, d: 26, h: 10 }), { soft: true }), 'first lutheran'); credit(did, b.neighbourhood, 'church');
    // eight Main Street storefronts
    const cands = [[10, 8, 'n', 0.08], [9, 8, 's', 0.92], [9, 9, 'n', 0.92], [10, 9, 'n', 0.45], [9, 9, 's', 0.92], [10, 9, 's', 0.08], [9, 10, 'n', 0.92], [10, 10, 'n', 0.45], [9, 10, 's', 0.92], [10, 10, 's', 0.08], [9, 7, 's', 0.92], [10, 7, 's', 0.08]];
    let placed = 0;
    for (const [i, j, side, fr] of cands) { if (placed >= 8) break; const rw = rowOf(G, i, j, side);
      for (const f of [fr, fr + 0.12, fr - 0.12, fr + 0.24, fr - 0.24]) { if (placed >= 8) break; if (f < 0.05 || f > 0.95) continue;
        const sb = bAt(rw, rw.ua + f * rw.len, 4 + 8, { kind: 'shop', model: 'shop', use: 'place', family: 'shop', prefer_orgs: ['O0132', 'O0261', 'O0161', 'O0090'], landmark_id: 'd5-main-street-signs', w: rr(R, 12, 16), d: 16, h: 5 }, { soft: true });
        if (sb) { placed++; credit(did, sb.neighbourhood, 'shop'); } } }
    if (placed !== 8) throw new Error('main street shops ' + placed);
    const rt = rowOf(G, 6, 5, 'n'); lmScenery('d5-water-tower', o(rt, { kind: 'water_tower', model: 'water_tower', x: rt.put(rt.ua + 0.5 * rt.len, 8)[0], z: rt.put(rt.ua + 0.5 * rt.len, 8)[1], w: 9, d: 9, h: 30 }), { maxR: 60 });
    let pm = null; for (const [i, j, sd] of [[16, 8, 'n'], [17, 8, 'n'], [18, 8, 'n'], [17, 9, 'n'], [18, 9, 'n'], [19, 8, 'n'], [19, 9, 'n']]) { const rm = rowOf(G, i, j, sd);
      pm = rowLot(rm, [0.5, 0.3, 0.7], 12, o(rm, { kind: 'nursing_home', model: 'nursing_home', use: 'gq', tenure_class: 'gq', facility: 'Prairie View Manor', units: labels('Room', 60), landmark_id: 'd5-prairie-view-manor', org_ids: ['O0559'], w: 50, d: 24, h: 7 }), { soft: true }); if (pm) break; }
    must(pm, 'prairie view manor');
  }
  gridPlacePass(G, R, {});
  fillSuburb(G, R, { lotW: 20, kind: 'house', hw: [8.5, 3], hd: [9, 3], h1: 3.6, h2: 6, two: 0.45, setback: 8, model: (R2) => pk(['ihouse', 'gfw', 'foursquare', 'victorian', 'bungalow', 'ihouse'], R2) });
}

// ================= D3 Outer suburbs: Fox Hollow's pods =================
const TOLLPLAZA = {};
const D3NAMES = (() => {
  const R = mulberry(0xF0C5), adj = ['Upper', 'Lower', 'Old', 'Little', 'Great', 'Sweet', 'Wild', 'Silver', 'Golden', 'Red', 'Blue', 'Quiet', 'Hidden', 'North', 'South', 'High', 'Low', 'Green'];
  const bird = ['Wren', 'Finch', 'Heron', 'Plover', 'Kestrel', 'Osprey', 'Egret', 'Thrush', 'Lark', 'Swallow', 'Robin', 'Bunting', 'Tern', 'Teal', 'Curlew', 'Sparrow', 'Warbler', 'Oriole', 'Bobolink', 'Meadowlark', 'Phoebe', 'Vireo', 'Nuthatch', 'Chickadee', 'Killdeer'];
  const all = []; for (const a of adj) for (const b of bird) all.push(`${a} ${b}`);
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  let k = 0; return { court: () => all[k++] };
})();
const POD_WORDS = ['Heights', 'Landing', 'Crossing', 'Overlook', 'Commons', 'Reserve', 'Estates', 'Orchard', 'Green', 'Point', 'Terrace', 'Village', 'Walk', 'Run', 'Glen', 'Crest', 'Cove', 'Grove', 'Meadow', 'Farms', 'Hill', 'Park', 'Ridge', 'Brook', 'Bend', 'Springs', 'Fields', 'Pointe', 'Haven', 'Square'];
const LOOP_SUF = ['Drive', 'Lane', 'Circle', 'Trail'];
function buildD3() {
  const R = mulberry(0x3D1A + 3), did = 'D3', q = NEED.D3, POD = 800, box = SPEC.districts.D3.form.box, ST = SPEC.streets.D3;
  // arterials: Roads (north-south) and Parkways (east-west) on the 800 m grid
  for (const [x, nm] of Object.entries(ST.arterials_x)) { useName(nm, did); const st = defStreet({ id: `D3-ax${x}`, name: nm, kind: 'arterial', district: did, width: 16, half: 8, line: [[+x, box.z0], [+x, box.z1]], scheme: 'rural' }); addRoad(st, st.line, {}, true); }
  for (const [z, nm] of Object.entries(ST.arterials_z)) { useName(nm, did); const st = defStreet({ id: `D3-az${z}`, name: nm, kind: 'arterial', district: did, width: 16, half: 8, line: [[box.x0, +z], [box.x1, +z]], scheme: 'rural' }); addRoad(st, st.line, {}, true); }
  const artX = (x) => STREETS.get(`D3-ax${x}`), artZ = (z) => STREETS.get(`D3-az${z}`);
  const pods = [];
  for (let px = box.x0; px < box.x1; px += POD) for (let pz = box.z0; pz < box.z1; pz += POD) pods.push({ x0: px, z0: pz, x: px + POD / 2, z: pz + POD / 2, r2: (px + POD / 2) ** 2 + (pz + POD / 2 - 4000) ** 2 }); // exact integers
  pods.sort((a, b) => a.r2 - b.r2 || a.x0 - b.x0 || a.z0 - b.z0); // twelve pods tie in threes: break ties by position, not by rounding
  // the toll plaza on Hollow Parkway, turned to the road (spec-v1.1, C1)
  {
    let kbest = 1, bd = 1e9; for (let k = 0; k < TOLL.length; k++) { const d = hyp(TOLL[k][0] - 2645, TOLL[k][1] - 5687); if (d < bd) { bd = d; kbest = k; } }
    const k0 = Math.max(0, kbest - 1), k1 = Math.min(TOLL.length - 1, kbest + 1), dx = TOLL[k1][0] - TOLL[k0][0], dz = TOLL[k1][1] - TOLL[k0][1], L = hyp(dx, dz), tx = dx / L, tz = dz / L;
    const px = TOLL[kbest][0], pz = TOLL[kbest][1], nx = -tz, nz = tx; // across the road
    const booths = []; for (let k = -2; k <= 2; k++) booths.push([r1(px + nx * k * 4.5), r1(pz + nz * k * 4.5)]);
    TOLLPLAZA.v = { road_id: 'hollow-parkway/0', x: r1(px), z: r1(pz), travel_dir: [r3(tx), r3(tz)], lanes: SPEC.toll_plaza.lanes, booths, canopy: { x: r1(px), z: r1(pz), ry: r3(Math.atan2(-nz, nx)), w: 40, d: 16 }, tx, tz, nx, nz };
    TOLLPLAZA.office = [px + nx * 46, pz + nz * 46, Math.atan2(nx, nz)];
  }
  const homesDone = () => q.house <= 0 && q.apt <= 0;
  const bankLeft = () => Object.values(BANK.D3.named).some((c) => Object.values(c).some((n) => n > 0)) || Object.values(BANK.D3.star).some((n) => n > 0);
  const histories = new Map();
  const planName = (key) => { // the builder's rule: no same plan and elevation within two lots
    const h = histories.get(key) || []; let m; for (let a = 0; a < 20; a++) { m = pk(['ashby', 'brookfield', 'carlisle', 'dalton', 'everett'], R) + '-' + pk(['A', 'B', 'C'], R); if (!h.slice(-2).includes(m)) break; }
    h.push(m); histories.set(key, h); return m;
  };
  const houseAlong = (st, pts, side, setback, spacing) => {
    let s = spacing / 2, placed = 0; const L = plen(pts);
    while (s < L - spacing / 2 && q.house > 0) {
      let acc = 0, k2 = 1; for (; k2 < pts.length; k2++) { const l = hyp(pts[k2][0] - pts[k2 - 1][0], pts[k2][1] - pts[k2 - 1][1]); if (acc + l >= s) break; acc += l; }
      if (k2 >= pts.length) break;
      const a = pts[k2 - 1], b = pts[k2], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, t = (s - acc) / l;
      const x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, nx = -dz * side, nz = dx * side;
      const hw = rr(R, 11, 15), hd = rr(R, 11, 14), cx = x + nx * (setback + hd / 2), cz = z + nz * (setback + hd / 2);
      const h = tryAdd({ district: did, kind: 'house', model: planName(st.id), use: 'home', tenure_class: 'house', units: [''], x: cx, z: cz, ry: Math.atan2(nx, nz), w: hw, d: hd, h: R() < 0.7 ? 6.4 : 3.6, st });
      if (h) { q.house--; placed++; }
      s += spacing;
    }
    return placed;
  };
  let podIdx = 0, filled = 0;
  const podNames = new Map(); // neighbourhood -> pods named so far
  for (let pi = 0; pi < pods.length; pi++) {
    const p = pods[pi], nb = nbOf(did, p.x, p.z), podsLeft = pods.length - pi;
    const wantHomes = !homesDone();
    let loopSt = null;
    // the strip along the north arterial: this pod's share of the places
    {
      const named = BANK.D3.named[nb] || {}, cap = { shop: 8, office: 5, church: 1, school: 1, industrial: 3 }, want = {};
      for (const fam of ['shop', 'office', 'church', 'school', 'industrial']) want[fam] = Math.min(cap[fam], (named[fam] || 0) + Math.ceil((BANK.D3.star[fam] || 0) / Math.max(1, podsLeft)));
      const street = artZ(p.z0); let x = p.x0 + 40; const zc = (d) => p.z0 + 8 + 10 + d / 2;
      const put = (fam, w, d, h, kind, model) => { // advance along the arterial until it fits
        for (let a = 0; a < 40 && x < p.x0 + POD - 50; a++) {
          const b = tryAdd({ district: did, kind, model, use: 'place', family: fam, x: x + w / 2, z: zc(d), ry: 0, w, d, h, st: street });
          x += w + 3; if (b) { credit(did, b.neighbourhood, fam); return b; }
        }
        return null;
      };
      filled++;
      if (wantHomes && filled % 3 === 1 && (BANK.D3.star.shop > 0 || (named.shop || 0) > 0)) { const b = tryAdd({ district: did, kind: 'bigbox', model: 'bigbox', use: 'place', family: 'shop', x: p.x0 + 260, z: p.z0 + 8 + 12 + 38, ry: 0, w: 110, d: 75, h: 9, st: street }); if (b) { credit(did, b.neighbourhood, 'shop'); want.shop = Math.max(0, want.shop - 1); } }
      for (let k = 0; k < want.shop; k++) put('shop', 12.6, 20, 5.5, 'strip_bay', 'strip');
      for (let k = 0; k < want.office; k++) put('office', rr(R, 18, 26), rr(R, 14, 18), rr(R, 5, 9), 'office', 'office');
      for (let k = 0; k < want.school; k++) put('school', rr(R, 52, 60), 26, 8, 'school', 'school');
      for (let k = 0; k < want.church; k++) put('church', 18, 28, 10, 'church', 'church');
      for (let k = 0; k < want.industrial; k++) put('industrial', rr(R, 40, 58), rr(R, 28, 36), rr(R, 8, 10), 'warehouse', 'warehouse');
    }
    if (!wantHomes) continue;
    podIdx++;
    // names: the loop is '<neighbourhood> <pod word> <Drive|Lane|Circle|Trail>', the courts are named for birds
    const nn = podNames.get(nb) || 0; podNames.set(nb, nn + 1);
    const isFox = nb === 'Fox Hollow' && p.x === -1600 && p.z === 6800;
    const podWord = POD_WORDS[nn % POD_WORDS.length], suf = LOOP_SUF[nn % 4];
    const loopName = isFox ? 'Fox Hollow Drive' : `${nb} ${podWord} ${suf}`, loopId = `D3-pod${pad2(pi)}`;
    if (q.apt > 0 && podIdx % 3 === 2) { // a garden-apartment complex round a ring road
      const nm = `${nb} ${podWord} Gardens Circle`; useName(nm, did);
      const ring = [[p.x - 260, p.z - 230], [p.x + 220, p.z - 230], [p.x + 220, p.z + 230], [p.x - 260, p.z + 230], [p.x - 260, p.z - 230]];
      const st = defStreet({ id: loopId + '-gardens', name: nm, kind: 'loop', district: did, width: 9, half: 4.5, line: ring, scheme: 'court' }); addRoad(st, ring, {}, true);
      for (let rr2 = 0; rr2 < 5 && q.apt > 0; rr2++) { // each row of buildings fronts its own access court between the ring's east and west sides
        const zr = p.z - 180 + rr2 * 85, cnm = `${nm.replace(/ Circle$/, '')} Court ${rr2 + 1}`; useName(cnm, did);
        const cst = defStreet({ id: `${loopId}-gardens-r${rr2}`, name: cnm, kind: 'court', district: did, width: 9, half: 4.5, line: [[p.x - 260, zr - 16], [p.x + 220, zr - 16]], scheme: 'court' }); addRoad(cst, cst.line, {}, true);
        for (let c2 = 0; c2 < 5 && q.apt > 0; c2++) {
          const n = Math.min(q.apt, 24), b = tryAdd({ district: did, kind: 'garden_apartment', model: 'apartment', use: 'home', tenure_class: 'apartment', units: aptUnits(Math.max(n, 2)), x: p.x - 200 + c2 * 90, z: zr, ry: 0, w: 44, d: 16, h: 9.6, st: cst });
          if (b) q.apt -= b.units.length;
        }
      }
      continue;
    }
    if (q.house <= 0) continue;
    useName(loopName, did);
    const rx = rr(R, 255, 285), rz = rr(R, 250, 280), loop = [];
    for (let a = 0; a <= 64; a++) { const t = a / 64 * Math.PI * 2, sq = 0.7, cx = Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), sq), cz = Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), sq); loop.push([p.x + cx * rx, p.z + cz * rz]); }
    loopSt = defStreet({ id: loopId, name: loopName, kind: 'loop', district: did, width: 10, half: 5, line: loop, scheme: 'court' }); addRoad(loopSt, loop, {}, true);
    for (const [suffix, pts] of [['south', [[p.x, p.z + rz], [p.x, p.z + POD / 2]]], ['west', [[p.x - rx, p.z], [p.x - POD / 2, p.z]]]]) {
      const nm = `${loopName} Connector ${suffix === 'south' ? 'South' : 'West'}`; useName(nm, did);
      const st = defStreet({ id: `${loopId}-c${suffix[0]}`, name: nm, kind: 'service', district: did, width: 10, half: 5, line: pts, scheme: 'rural' }); addRoad(st, pts, {}, true);
    }
    const culs = [], nC = 4 + Math.floor(R() * 3);
    const fixedCourts = isFox ? ['Bramble Way', 'Thistle Court', 'Larkspur Court'] : [];
    for (let c2 = 0; c2 < nC; c2++) {
      const t = (c2 + 0.5) / nC * Math.PI * 2 + R() * 0.3, ex = Math.cos(t), ez = Math.sin(t);
      const sx = p.x + ex * rx * 0.97, sz = p.z + ez * rz * 0.97, len = rr(R, 120, 180), bx = p.x + ex * (rx - len), bz = p.z + ez * (rz - len);
      const mx = (sx + sx * 0 + bx) / 2 + ez * (R() - 0.5) * 50, mz = (sz + bz) / 2 - ex * (R() - 0.5) * 50;
      const stem = smooth([[sx, sz], [mx, mz], [bx, bz]], 15);
      const nm = fixedCourts[c2] || `${D3NAMES.court()} Court`; useName(nm, did);
      const st = defStreet({ id: `${loopId}-ct${c2}`, name: nm, kind: 'court', district: did, width: 9, half: 4.5, line: stem, scheme: 'court' }); addRoad(st, stem, {}, true);
      culs.push({ st, stem, bx, bz });
    }
    if (isFox) { // Fox Hollow's school and Hollow Commons, now that its roads are down
      lmFixed('d3-elementary-school', ['O1092'], { kind: 'school', model: 'school', x: -1800, z: 6600, ry: 0, w: 56, d: 26, h: 8, st: loopSt }, { maxR: 100 });
      for (let k = 0; k < 7; k++) { const b = must(lmBuilding('d3-hollow-commons', { use: 'place', family: 'shop', kind: 'strip_bay', model: 'strip', x: -1600 + (k - 3) * 13, z: 7112, ry: 0, w: 12.6, d: 20, h: 5.5, st: HWY.toll }, { maxR: 40 }), 'hollow commons'); credit(did, b.neighbourhood, 'shop'); }
    }
    for (const c of culs) for (let a = 0; a < 7 && q.house > 0; a++) { // a bulb of seven houses
      const t = a / 7 * Math.PI * 2, hx = c.bx + Math.cos(t) * 30, hz = c.bz + Math.sin(t) * 30;
      const h = tryAdd({ district: did, kind: 'house', model: planName(c.st.id), use: 'home', tenure_class: 'house', units: [''], x: hx, z: hz, ry: Math.atan2(Math.cos(t), Math.sin(t)), w: 13, d: 12, h: R() < 0.7 ? 6.4 : 3.6, st: c.st });
      if (h) q.house--;
    }
    for (const c of culs) { houseAlong(c.st, c.stem, 1, 9, 24); houseAlong(c.st, c.stem, -1, 9, 24); }
    houseAlong(loopSt, loop, 1, 9, 25); houseAlong(loopSt, loop, -1, 9, 25);
  }
  if (!homesDone()) throw new Error(`D3 homes short: ${JSON.stringify(q)}`);
  if (bankLeft()) throw new Error('D3 places short: ' + JSON.stringify(BANK.D3));
  // Wexford Commons Senior Living (Stonebridge), the toll authority's office, the pond and the water tower
  { let ok = null;
    for (const dp of pods.filter((p) => nbOf(did, p.x, p.z) === 'Stonebridge')) {
      ok = lmBuilding('d3-wexford-commons', { use: 'gq', kind: 'assisted_living', model: 'assisted_living', tenure_class: 'gq', facility: 'Wexford Commons Senior Living', units: labels('Room', 80), org_ids: ['O0560'], x: dp.x0 + POD - 140, z: dp.z0 + 110, ry: 0, w: 50, d: 22, h: 7, st: artZ(dp.z0) }, { maxR: 80 });
      if (ok) break;
    }
    must(ok, 'wexford commons'); }
  { const [ox, oz, ory] = TOLLPLAZA.office; const b = must(lmBuilding('d3-toll-plaza', { use: 'landmark', kind: 'office', model: 'office', org_ids: ['O1151'], x: ox, z: oz, ry: ory, w: 16, d: 12, h: 5, st: HWY.toll }, { maxR: 40 }), 'toll office'); TOLLPLAZA.building = b; }
  lmScenery('d3-stormwater-pond', { kind: 'pond', model: 'pond', x: -1540, z: 6800, ry: 0, w: 70, d: 45, h: 0.3 }, { maxR: 120 });
  lmScenery('d3-water-tower', { kind: 'water_tower', model: 'water_tower', x: -1680, z: 6760, ry: 0, w: 9, d: 9, h: 34 }, { maxR: 120 });
}

// ================= D6 Open country: the section roads, the hamlet, the farms =================
const SECLINES = []; // {st, vertical, c}
function defineSectionRoads() {
  const inTown = (x, z) => ['D1', 'D2', 'D3', 'D4', 'D5'].some((d) => inPolys(OUTBOX[d], x, z));
  const add = (id, name, kind, line, vertical, c) => {
    const st = defStreet({ id, name, kind, district: null, width: 7, half: 3.5, line, scheme: 'rural' }); SECLINES.push({ st, vertical, c });
    // drawn where the cell is rural: cut where a town is
    const a = line[0], b = line[1], L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 40); let run = [];
    const flush = () => { if (run.length > 1) addRoad(st, run, {}, true); run = []; };
    for (let k = 0; k <= n; k++) { const t = k / n, p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; if (inTown(p[0], p[1])) flush(); else run.push(p); }
    flush();
  };
  for (let x = Math.ceil(BOX.x0 / SEC) * SEC; x <= BOX.x1; x += SEC) { const n = Math.round(x / SEC); useName(`Township Rd ${15 + n}`, 'D6'); add(`D6-township-${15 + n}`, `Township Rd ${15 + n}`, 'section', [[x, BOX.z0], [x, BOX.z1]], true, x); }
  for (let z = Math.ceil(BOX.z0 / SEC) * SEC; z <= BOX.z1; z += SEC) { const n = Math.round(z / SEC); add(n === 1 ? 'county-rd-12' : `D6-county-${11 + n}`, `County Rd ${11 + n}`, n === 1 ? 'county' : 'section', [[BOX.x0, z], [BOX.x1, z]], false, z); }
}
// a point along a street's numbering line
function pointAlong(line, cum, s) {
  let k = 1; while (k < line.length - 1 && cum[k] < s) k++;
  const a = line[k - 1], b = line[k], l = cum[k] - cum[k - 1] || 1, t = Math.max(0, Math.min(1, (s - cum[k - 1]) / l)), dx = (b[0] - a[0]) / hyp(b[0] - a[0], b[1] - a[1]), dz = (b[1] - a[1]) / hyp(b[0] - a[0], b[1] - a[1]);
  return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), dx, dz };
}
function roadsideAt(st, s, side, off, o, opt) { // a building beside a road, its front toward it; side +1 is the road's left (as numbers count)
  const p = pointAlong(st.line, st.cum, s), nx = p.dz * side, nz = -p.dx * side; // left normal is (dz, -dx)
  const cx = p.x + nx * (off + o.d / 2), cz = p.z + nz * (off + o.d / 2);
  return tryAdd({ district: 'D6', st, x: cx, z: cz, ry: Math.atan2(nx, nz), ...o }, opt);
}
const FARMHOUSE = (R) => (R() < 0.5 ? 'ihouse' : 'ranch'); // the route9 kit's farmhouse: an I-house or a 1966 ranch
function buildD6() {
  const R = mulberry(0x3D1A + 6), did = 'D6', q = NEED.D6, CROSS = [-9000, 1609];
  const secs = SECLINES, countyRd = secs.find((s) => s.st.id === 'county-rd-12').st;
  const hamlet = (id, o, st) => lmBuilding(id, { st, ...o });
  // the hamlet's five buildings, round the State Road and Route 9 (the lab's spots)
  const sFace = (z) => (z < 1750 ? Math.PI : 0); // front toward the State Road
  lmFixed('d6-store-and-post-office', ['O0037', 'O1160'], { kind: 'shop', model: 'shop', x: -8960, z: 1790, ry: sFace(1790), w: 26, d: 18, h: 5, st: HWY.state }, { maxR: 40 });
  let b = must(lmBuilding('d6-gas-and-grocery', { use: 'place', family: 'shop', prefer_orgs: ['O0196'], kind: 'gas_station', model: 'gas_station', x: -8970, z: 1720, ry: sFace(1720), w: 28, d: 22, h: 5, st: HWY.state }, { maxR: 40 }), 'gas'); credit(did, b.neighbourhood, 'shop');
  b = must(lmBuilding('d6-crossroads-chapel', { use: 'place', family: 'church', prefer_orgs: ['O1020'], kind: 'church', model: 'church', x: -9040, z: 1710, ry: sFace(1710), w: 14, d: 26, h: 9, st: HWY.state }, { maxR: 40 }), 'chapel'); credit(did, b.neighbourhood, 'church');
  lmScenery('d6-former-pharmacy', { kind: 'shop', model: 'shop', x: -9045, z: 1795, ry: sFace(1795), w: 16, d: 14, h: 4.5, st: HWY.state }, { maxR: 40 });
  lmFixed('d6-dollar-store', ['O0050'], { kind: 'shop', model: 'shop', x: -8920, z: 1718, ry: sFace(1718), w: 24, d: 16, h: 5, st: HWY.state }, { maxR: 40 });
  // H-2A bunkhouses on their farms
  for (const [lmid, fac, org, x, z, beds] of [['d6-rivera-produce', 'Rivera Produce Farm worker housing', 'O1583', -11000, 1680, 24], ['d6-tolliver-valley-orchards', 'Tolliver Valley Orchards worker housing', 'O1584', -7200, 1250, 24], ['d6-bittersweet', 'Bittersweet Greenhouse & Nursery worker housing', 'O1586', -8850, 2600, 23]])
    must(lmBuilding(lmid, { use: 'gq', kind: 'bunkhouse', model: 'bunkhouse', tenure_class: 'gq', facility: fac, units: labels('Bed', beds), org_ids: [org], x, z, ry: 0, w: 30, d: 12, h: 4 }, { maxR: 120 }), 'bunkhouse');
  must(lmBuilding('d6-redstone-quarry', { use: 'landmark', org_ids: ['O1172'], kind: 'quarry', model: 'quarry', x: -12000, z: 4500, ry: 0, w: 40, d: 20, h: 8 }, { maxR: 120 }), 'quarry');
  // Route 9 Mobile Home Park: a short road north off County Rd 12, 24 pads a side, and its office
  {
    const name = 'Route 9 Mobile Home Park', x0 = -9150; useName('Route 9 Park Road', did);
    const st = defStreet({ id: 'D6-route-9-park-road', name: 'Route 9 Park Road', kind: 'service', district: did, width: 7, half: 3.5, line: [[x0, 1380], [x0, 1606]], scheme: 'rural' }); addRoad(st, st.line, {}, true);
    must(lmBuilding('d6-route-9-mhp', { use: 'landmark', org_ids: ['O1185'], kind: 'office', model: 'office', x: x0, z: 1366, ry: Math.PI, w: 14, d: 10, h: 4, st }, { maxR: 30 }), 'park office');
    let n = 0;
    for (const side of [-1, 1]) for (let k = 0; k < 24; k++) { const pb = tryAdd({ district: did, kind: 'pad', model: 'mobile', use: 'home', tenure_class: 'pad', units: [''], park: name, x: x0 + side * (3.5 + 3 + 8.5), z: 1594 - k * 9, ry: side < 0 ? -Math.PI / 2 : Math.PI / 2, w: 4.4, d: 17, h: 3, st }); if (pb) n++; }
    if (n !== 48) throw new Error('Route 9 pads ' + n);
    q.house -= 48;
  }
  // apartments in the hamlet: small buildings of 6-12 units along the State Road and Route 9
  {
    const cands = [];
    for (const [st, c0, lo, hi] of [[HWY.state, st0(HWY.state, -9000, 1750), -450, 450], [HWY.route9, st0(HWY.route9, -9000, 1750), -450, 450]]) for (let s = lo; s <= hi; s += 46) for (const side of [-1, 1]) cands.push({ st, s: c0 + s, side, key: Math.abs(s) + R() * 30 });
    cands.sort((a, c) => a.key - c.key);
    for (const c of cands) { if (q.apt <= 0) break; const n = 6 + Math.floor(R() * 7), ab = roadsideAt(c.st, c.s, c.side, 14, { kind: 'apartment', model: 'apartment', use: 'home', tenure_class: 'apartment', units: aptUnits(n), w: 24, d: 14, h: 7 }); if (ab) q.apt -= n; }
    if (q.apt > 0) throw new Error('D6 apartments short ' + q.apt);
  }
  // roadside houses and a few mobile homes inside the 1.5 km circle, both sides, every 70-90 m
  {
    const roadsInCircle = [[HWY.route9, 1], [HWY.state, 1], [countyRd, 1], ...secs.filter((s) => s.vertical && Math.abs(s.c - CROSS[0]) < 1450).map((s) => [s.st, 1])];
    for (const [st] of roadsInCircle) for (const side of [-1, 1]) {
      let s = 0; const L = st.cum[st.cum.length - 1];
      s = R() * 40;
      while (s < L) {
        const p = pointAlong(st.line, st.cum, s);
        if (hyp(p.x - CROSS[0], p.z - CROSS[1]) < 1450 && q.house > 0) {
          const mobile = R() < 0.25, o = mobile ? { kind: 'mobile_home', model: 'mobile', w: 4.6, d: 17, h: 3.2 } : { kind: 'rural_house', model: pk(['ranch', 'ihouse', 'cape'], R), w: rr(R, 9, 12), d: rr(R, 10, 12), h: rr(R, 4, 6.4) };
          if (roadsideAt(st, s, side, rr(R, 16, 26), { use: 'home', tenure_class: 'house', units: [''], ...o })) q.house--;
        }
        s += rr(R, 70, 90);
      }
    }
  }
  // the places: Crossroads, along Route 9, in Tolliver Valley, and the rest of the county
  const placeDef = { shop: ['shop', 'shop', 16, 14, 5], office: ['office', 'office', 16, 12, 5], church: ['church', 'church', 14, 24, 9], school: ['school', 'school', 40, 20, 7], industrial: ['warehouse', 'warehouse', 30, 24, 8], farm: ['barn', 'barn', 22, 32, 9] };
  const farmCand = [];
  for (const sl of secs) { const L = sl.st.cum[1]; for (let s = 300; s < L; s += 420) { const t = s / L, a = sl.st.line[0], b2 = sl.st.line[1]; farmCand.push({ sl, s, x: lerp(a[0], b2[0], t), z: lerp(a[1], b2[1], t) }); } }
  const FR = mulberry(99); for (let i = farmCand.length - 1; i > 0; i--) { const j = Math.floor(FR() * (i + 1)); [farmCand[i], farmCand[j]] = [farmCand[j], farmCand[i]]; }
  const ruralPlace = (nbWanted, fam, lines) => { // a place along one of these roads, in the wanted neighbourhood
    const [kind, model, w, d, h] = placeDef[fam];
    for (let a = 0; a < 2000; a++) {
      const st = pk(lines, R), L = st.cum[st.cum.length - 1], s = R() * L, side = R() < 0.5 ? 1 : -1, p = pointAlong(st.line, st.cum, s);
      if (nbWanted && nbOf(did, p.x, p.z) !== nbWanted) continue;
      const bb = roadsideAt(st, s, side, 14, { use: 'place', family: fam, kind, model, w: w * (0.8 + R() * 0.5), d, h });
      if (bb) { credit(did, bb.neighbourhood, fam); return bb; }
    }
    throw new Error(`no room for a ${fam} in ${nbWanted}`);
  };
  { // Halloran and Okafor farms, on Route 9
    for (const [id, cand, s] of [['d6-halloran-farm', null, 3300], ['d6-okafor-farm', ['O1589'], 9100]]) {
      const bb = must(roadsideAt(HWY.route9, s, 1, 60, { use: 'place', family: 'farm', kind: 'barn', model: 'gambrel', w: 22, d: 32, h: 9, landmark_id: id, ...(cand ? { prefer_orgs: cand } : {}) }), id); credit(did, bb.neighbourhood, 'farm');
      roadsideAt(HWY.route9, s + 30, 1, 60, { use: 'home', kind: 'farmhouse', model: 'ihouse', tenure_class: 'house', units: [''], w: 10, d: 12, h: 6.4 }) && q.house--;
    }
    lmScenery('d6-packing-shed', { kind: 'packing_shed', model: 'shed', x: -12600, z: 1574, ry: 0, w: 30, d: 20, h: 7, st: countyRd }, { maxR: 80 });
  }
  const st9 = HWY.route9, stSt = HWY.state;
  const crossLines = [st9, stSt, countyRd];
  const inCircle = (st) => st;
  { // Crossroads: four more shops, two offices, two industrial, a school, all within the circle
    for (const [fam, n] of [['shop', 4], ['office', 2], ['industrial', 2], ['school', 1]]) for (let k = 0; k < n; k++) ruralPlace('Crossroads', fam, crossLines);
  }
  // Route 9 beyond the hamlet
  for (const [fam, n] of [['industrial', 1], ['office', 3], ['school', 1], ['shop', 3]]) for (let k = 0; k < n; k++) ruralPlace('Route 9', fam, [st9, countyRd, ...secs.filter((s) => s.vertical && Math.abs(s.c + 9000) < 2000).map((s) => s.st)]);
  // Tolliver Valley, west of the Route 9 strip
  const tvLines = [stSt, countyRd, ...secs.filter((s) => s.c < -11500 || (s.vertical && s.c > -7000 && s.c < -6000)).map((s) => s.st)];
  for (const [fam, n] of [['church', 2], ['farm', 1], ['shop', 5]]) for (let k = 0; k < n; k++) ruralPlace('Tolliver Valley', fam, tvLines);
  // everything else: the unnamed organizations of the county, on the section roads in the open country
  const allLines = secs.map((s) => s.st);
  for (const fam of FAMS) { const n = BANK.D6.star[fam] || 0; for (let k = 0; k < n; k++) ruralPlace(null, fam, allLines); }
  // farmsteads strung along the section roads, 70 m off the road
  let nFarm = 0;
  for (const c of farmCand) {
    if (q.house <= 0) break;
    const fx0 = c.x, fz0 = c.z; if (!inDist(did, fx0, fz0)) continue;
    const side = FR() < 0.5 ? 1 : -1, vert = c.sl.vertical, fx = fx0 + (vert ? side * 70 : 0), fz = fz0 + (vert ? 0 : side * 70);
    if (hyp(fx - 300, fz - 3000) < 8200 && !(fx < -6000 || fx > 9500)) continue; // keep the farms out past the suburbs
    const mySide = vert ? side : -side; // +1 is the road's left as numbers count: east of a north-south road, north of an east-west one
    const house = roadsideAt(c.sl.st, c.s, mySide, 64, { use: 'home', kind: 'farmhouse', model: FARMHOUSE(R), tenure_class: 'house', units: [''], w: 10, d: 12, h: 6.4 });
    if (!house) continue; q.house--; nFarm++;
    const barn = roadsideAt(c.sl.st, c.s + 40, mySide, 109, { use: 'outbuilding', kind: 'barn', model: pk(['gambrel', 'gable', 'gable', 'shed', 'crib'], R), w: 22, d: 32, h: 9 });
    if (barn && R() < 0.7) roadsideAt(c.sl.st, c.s + 62, mySide, 121, { use: 'outbuilding', kind: 'silo', model: 'silo', w: 7, d: 7, h: 18 });
  }
  // if the farmsteads can't hold the rest, rural houses between them
  if (q.house > 0) {
    const spots = [];
    for (const sl of secs) { const L = sl.st.cum[1]; for (let s = 100; s < L; s += 140) spots.push({ sl, s }); }
    for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
    for (const c of spots) { if (q.house <= 0) break;
      const a = c.sl.st.line[0], b2 = c.sl.st.line[1], t = c.s / c.sl.st.cum[1], x = lerp(a[0], b2[0], t), z = lerp(a[1], b2[1], t);
      if (!inDist(did, x, z) || (hyp(x - 300, z - 3000) < 8200 && !(x < -6000 || x > 9500))) continue;
      if (roadsideAt(c.sl.st, c.s, R() < 0.5 ? 1 : -1, rr(R, 16, 30), { use: 'home', kind: 'rural_house', model: pk(['ranch', 'ihouse', 'cape'], R), tenure_class: 'house', units: [''], w: rr(R, 9, 12), d: rr(R, 10, 12), h: rr(R, 4, 6.4) })) q.house--; }
  }
  if (q.house > 0) throw new Error('D6 houses short ' + q.house);
  if (Object.values(BANK.D6.star).some((n) => n > 0) || Object.values(BANK.D6.named).some((c) => Object.values(c).some((n) => n > 0))) throw new Error('D6 places short ' + JSON.stringify(BANK.D6));
}
function st0(st, x, z) { const n = nearestOnLine(st.line, x, z); return st.cum[n.k - 1] + n.t * (st.cum[n.k] - st.cum[n.k - 1]); }

// ================= streets and numbers (spec section 8, rule 6) =================
const isRecord = (b) => b.use === 'home' || b.use === 'gq' || b.use === 'place' || b.use === 'landmark';
function projectOn(st, x, z) {
  const line = st.line, cum = st.cum; let best = null;
  for (let k = 1; k < line.length; k++) {
    const ax = line[k - 1][0], az = line[k - 1][1], dx = line[k][0] - ax, dz = line[k][1] - az, L2 = dx * dx + dz * dz;
    const t = L2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), px = ax + t * dx, pz = az + t * dz, d = hyp(x - px, z - pz);
    if (!best || d < best.d - 1e-9) best = { k, t, d, px, pz, dx, dz };
  }
  const along = cum[best.k - 1] + best.t * (cum[best.k] - cum[best.k - 1]);
  const left = (x - best.px) * best.dz - (z - best.pz) * best.dx; // the left normal of travel is (dz, -dx)
  return { along, side: left > 0 ? 'L' : 'R', d: best.d };
}
function attachStreets() {
  const drawn = new Map(); // district -> streets with at least one drawn run
  for (const st of STREETS.values()) if (st.drawn && st.scheme !== 'none') { const k = st.district || 'hwy'; if (!drawn.has(k)) drawn.set(k, []); drawn.get(k).push(st); }
  for (const b of B) {
    if (!isRecord(b)) { delete b.st; continue; }
    let st = b.st;
    if (!st) {
      const cand = [...(drawn.get(b.district) || []), ...(b.district === 'D6' || b.district === 'D3' ? drawn.get('hwy') || [] : [])];
      let best = null; for (const c of cand) { const p = projectOn(c, b.x, b.z); if (!best || p.d < best.p.d - 1e-9) best = { st: c, p }; }
      if (!best) throw new Error('no street for ' + b.building_id); st = best.st;
    }
    b._st = st; Object.assign(b, { _pr: projectOn(st, b.x, b.z) }); delete b.st;
  }
  const groups = new Map();
  for (const b of B) if (b._st) { if (!groups.has(b._st.id)) groups.set(b._st.id, []); groups.get(b._st.id).push(b); }
  for (const id of [...groups.keys()].sort()) {
    const st = STREETS.get(id), list = groups.get(id).sort((a, c) => a._pr.along - c._pr.along || (a.building_id < c.building_id ? -1 : 1));
    if (st.scheme === 'grid') {
      const cnt = new Map();
      for (const b of list) {
        let blk = 0; while (blk < st.cum.length - 2 && st.cum[blk + 1] <= b._pr.along) blk++;
        const key = blk + '|' + b._pr.side, n = cnt.get(key) || 0; cnt.set(key, n + 1);
        if (n >= 50) throw new Error(`more than 50 buildings on one side of a block of ${id}`);
        b.number = 100 * (blk + 1) + 2 * n + (b._pr.side === 'R' ? 1 : 0);
      }
    } else if (st.scheme === 'court') {
      const cnt = { L: 0, R: 0 };
      for (const b of list) b.number = 100 + 2 * cnt[b._pr.side]++ + (b._pr.side === 'R' ? 1 : 0);
    } else if (st.scheme === 'rural') {
      const used = new Set(), last = { L: -1, R: -1 };
      for (const b of list) {
        let n = Math.round(b._pr.along / MILE * 1000); const want = b._pr.side === 'R' ? 1 : 0;
        if (n < 1) n = 1; if (n % 2 !== want) n += 1;
        while (n <= last[b._pr.side] || used.has(n)) n += 2;
        used.add(n); last[b._pr.side] = n; b.number = n;
      }
    } else throw new Error('scheme ' + st.scheme);
    for (const b of list) { b.street_id = st.id; b.street = st.name; b.side = b._pr.side; b.along = r1(b._pr.along); }
  }
}

// ================= landmarks =================
function lmXZ(s, G) {
  const at = s.at || {};
  if (Array.isArray(at.xz)) return at.xz;
  const poly = at.polygon || (at.polygons && at.polygons[0]);
  if (poly) return [poly.reduce((a, p) => a + p[0], 0) / poly.length, poly.reduce((a, p) => a + p[1], 0) / poly.length];
  if (at.line) return [(at.line[0][0] + at.line[1][0]) / 2, (at.line[0][1] + at.line[1][1]) / 2];
  if (at.pods || at.pod) return [-1600, 6800];
  if (at.buffer) { const k = I_SPUR.findIndex((p) => p[0] < 1300 && p[1] < 3000); return I_SPUR[Math.max(0, k)]; }
  const m = /D(\d) block i(\d+) j(\d+)/.exec(at.grid || '');
  if (m) { const g = GR['D' + m[1]]; return g.centre(+m[2], +m[3]); }
  const r = /D(\d) blocks i(\d+)(?:–(\d+))? j(\d+)(?:–(\d+))?/.exec(at.grid || '');
  if (r) { const g = GR['D' + r[1]]; return g.centre(Math.round((+r[2] + +(r[3] || r[2])) / 2), Math.round((+r[4] + +(r[5] || r[4])) / 2)); }
  if (at.grid && /D2, Kettle Creek/.test(at.grid)) return GR.D2.centre(5, 13);
  return null;
}
function landmarkRecords() {
  const byId = new Map(B.map((b) => [b.building_id, b])), out = [];
  for (const [id, L] of LM) {
    const s = L.spec, ids = [...new Set(L.building_ids)].sort(), bs = ids.map((i) => byId.get(i));
    let org = 'scenery', orgIds = null;
    if (s.orgs && s.orgs.length) { org = 'fixed'; orgIds = s.orgs.map((o) => o.org_id).sort(); } else if (s.org === 'assigned') org = 'assigned';
    let xz = lmXZ(s); if (!xz && bs.length) xz = [bs[0].x, bs[0].z]; if (!xz && id === 'd5-atms') xz = GR.D5.centre(10, 9); if (!xz) xz = SPEC.districts[L.district].centre;
    const nb = id === 'd1-ash-river-park' ? 'Riverfront' : nbOf(L.district, xz[0], xz[1]) || (bs[0] && bs[0].neighbourhood) || NB[L.district][0].name; // the park is Riverfront's (spec section 3)
    if (org === 'fixed') { const on = new Set(bs.flatMap((b) => b.org_ids || [])); if (on.size !== orgIds.length || !orgIds.every((o) => on.has(o))) throw new Error(`landmark ${id} orgs ${[...on]} vs ${orgIds}`); }
    if (org === 'assigned') { const a = s.assign, pl = bs.filter((b) => b.use === 'place'); if (!pl.length) throw new Error('assigned landmark with no places: ' + id); if (typeof a.buildings === 'number' && pl.length !== a.buildings) throw new Error(`landmark ${id}: ${pl.length} places, wanted ${a.buildings}`); }
    out.push({ landmark_id: id, name: s.name, district: L.district, neighbourhood: nb, x: r1(xz[0]), z: r1(xz[1]), org, ...(orgIds ? { org_ids: orgIds } : {}), building_ids: ids });
  }
  return out.sort((a, b) => (a.landmark_id < b.landmark_id ? -1 : 1));
}

// ================= fields and woodlots (the lab's half-mile fields outside town) =================
function fieldsAndWoods() {
  const URBC = new Set(), UC = 200, key = (x, z) => Math.floor(x / UC) * 100003 + Math.floor(z / UC);
  for (const b of B) if (b.district !== 'D6') URBC.add(key(b.x, b.z));
  const FR = mulberry(17), crops = ['pasture', 'corn', 'soy', 'fallow', 'stubble', 'wheat', 'hay'], fields = [], woods = [];
  for (let x = BOX.x0; x < BOX.x1; x += SEC / 2) for (let z = BOX.z0; z < BOX.z1; z += SEC / 2) {
    const cx = x + SEC / 4, cz = z + SEC / 4; let urban = false;
    for (let i = -2; i <= 2 && !urban; i++) for (let j = -2; j <= 2; j++) if (URBC.has(key(cx + i * UC, cz + j * UC))) { urban = true; break; }
    if (urban || RIVERIDX.dist(cx, cz, 400) < 120) continue;
    const r = FR(); if (r < 0.08) { woods.push({ x: r1(cx), z: r1(cz), r: 300 }); continue; }
    fields.push({ x: r1(cx), z: r1(cz), w: r1(SEC / 2 - 24), d: r1(SEC / 2 - 24), crop: crops[Math.floor(FR() * crops.length)] });
  }
  return { fields, woods };
}

// ================= checks the build must pass (a subset of the tests, so a bad plan can't be written) =================
function checkCapacity() {
  const GQ = { 'Harbor House Shelter': ['D1', 100, 2, 50], 'D1 residential treatment': ['D1', 50, 5, 10], 'D1 group homes': ['D1', 40, 4, 10], 'Maple Glen Nursing & Rehabilitation': ['D2', 180, 2, 90], 'D2 group homes': ['D2', 40, 4, 10],
    'Wexford Commons Senior Living': ['D3', 80, 1, 80], 'Wexley College': ['D4', 1100, 8, 140], 'Medianville County Detention Center': ['D4', 240, 1, 240], 'Cedar Hollow Care Center': ['D4', 130, 2, 65], 'D4 group homes': ['D4', 30, 3, 10],
    'Prairie View Manor': ['D5', 60, 1, 60], 'Rivera Produce Farm worker housing': ['D6', 24, 1, 24], 'Tolliver Valley Orchards worker housing': ['D6', 24, 1, 24], 'Bittersweet Greenhouse & Nursery worker housing': ['D6', 23, 1, 23] };
  const units = {}, pads = {}, gq = {}, slots = {};
  for (const d of DISTRICTS) { units[d] = { apartment: 0, house: 0, pad: 0 }; slots[d] = {}; }
  for (const b of B) {
    if (b.use === 'home') { units[b.district][b.tenure_class] += b.units.length; if (b.tenure_class === 'pad') pads[b.park] = (pads[b.park] || 0) + 1; }
    if (b.use === 'gq') (gq[b.facility] = gq[b.facility] || []).push(b);
    if (b.use === 'place') { const k = b.district + '|' + b.neighbourhood; slots[k] = slots[k] || {}; slots[k][b.family] = (slots[k][b.family] || 0) + 1; }
  }
  for (const [name, p] of Object.entries(SPEC.addressing.mobile_home_parks)) if (pads[name] !== p.pads) throw new Error(`pads ${name}: ${pads[name]} vs ${p.pads}`);
  for (const d of DISTRICTS) {
    if (units[d].apartment < APTQ[d]) throw new Error(`${d} apartments ${units[d].apartment} < ${APTQ[d]}`);
    if (units[d].house + units[d].pad < HHS[d] - APTQ[d]) throw new Error(`${d} houses ${units[d].house + units[d].pad} < ${HHS[d] - APTQ[d]}`);
    const by = SPEC.addressing.place_families.by_district[d], total = {};
    for (const [nb, c] of Object.entries(by)) for (const [f, n] of Object.entries(c)) { total[f] = (total[f] || 0) + n; if (nb !== '*' && ((slots[d + '|' + nb] || {})[f] || 0) < n) throw new Error(`${d} ${nb} ${f}: ${(slots[d + '|' + nb] || {})[f] || 0} < ${n}`); }
    for (const [f, n] of Object.entries(total)) { let have = 0; for (const [k, c] of Object.entries(slots)) if (k.startsWith(d + '|')) have += c[f] || 0; if (have < n) throw new Error(`${d} ${f}: ${have} < ${n}`); }
  }
  for (const [f, [d, beds, nb, most]] of Object.entries(GQ)) {
    const bs = gq[f] || []; const n = bs.reduce((a, b) => a + b.units.length, 0);
    if (n !== beds || bs.length !== nb || Math.max(...bs.map((b) => b.units.length)) > most || bs.some((b) => b.district !== d)) throw new Error(`GQ ${f}: ${n} beds in ${bs.length}`);
  }
  if (Object.keys(gq).length !== Object.keys(GQ).length) throw new Error('unexpected GQ facility ' + Object.keys(gq).filter((k) => !GQ[k]));
  return { units, pads, gq };
}

// ================= writing the plan =================
const BUILDING_KEYS = ['building_id', 'district', 'neighbourhood', 'kind', 'use', 'x', 'z', 'ry', 'w', 'd', 'h', 'era_kit', 'model', 'recipe', 'street_id', 'street', 'number', 'side', 'along', 'cell',
  'tenure_class', 'units', 'park', 'facility', 'family', 'landmark_id', 'org_ids', 'prefer_orgs'];
const D3BOX = SPEC.districts.D3.form.box;
function cellFor(b) {
  const G = GR[b.district];
  if (G) { const [i, j] = G.cellOf(b.x, b.z); return i >= 0 && i < G.nx && j >= 0 && j < G.nz ? [i, j] : undefined; }
  if (b.district === 'D3') return [Math.floor((b.x - D3BOX.x0) / 800), Math.floor((b.z - D3BOX.z0) / 800)];
  return undefined;
}
function buildingLine(b) { const o = {}; for (const k of BUILDING_KEYS) if (b[k] !== undefined) o[k] = k === 'org_ids' ? b[k].slice().sort() : b[k]; return JSON.stringify(o); }
const arr = (a) => '[\n' + a.map((x) => JSON.stringify(x)).join(',\n') + '\n]';
function writeFile(rel, data) { const p = path.join(OUTDIR, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); return Buffer.byteLength(data); }
const sha = (s) => createHash('sha256').update(s).digest('hex');

function main() {
  for (const v of [...Object.values(SPEC.streets.D3.arterials_x), ...Object.values(SPEC.streets.D3.arterials_z)]) useName(v, 'D3');
  for (const d of ['D1', 'D2', 'D4', 'D5']) defineGridStreets(d);
  defineSectionRoads();
  buildD1(); buildD2(); buildD3(); buildD4(); buildD5(); buildD6();
  for (const d of ['D1', 'D2', 'D4', 'D5']) drawGridRoads(d);
  attachStreets();
  for (const b of B) { b.cell = cellFor(b); delete b._poly; delete b._rad; delete b._st; delete b._pr; }
  checkCapacity();
  // ----- chunks
  fs.rmSync(path.join(OUTDIR, 'chunks'), { recursive: true, force: true });
  const chunks = new Map();
  for (const b of B) { const cx = Math.floor(b.x / 300), cz = Math.floor(b.z / 300), k = cx + '_' + cz; if (!chunks.has(k)) chunks.set(k, { cx, cz, list: [] }); chunks.get(k).list.push(b); }
  const files = [];
  for (const k of [...chunks.keys()].sort()) {
    const c = chunks.get(k); c.list.sort((a, b) => (a.building_id < b.building_id ? -1 : 1));
    const text = `{"plan_version":"${PLAN_VERSION}","chunk":[${c.cx},${c.cz}],"buildings":[\n` + c.list.map(buildingLine).join(',\n') + '\n]}\n';
    const bytes = writeFile(`chunks/${k}.json`, text); files.push({ path: `chunks/${k}.json`, bytes, sha256: sha(text), buildings: c.list.length });
  }
  // ----- county.json
  const { fields, woods } = fieldsAndWoods();
  const tv = TOLLPLAZA.v;
  const county = {
    plan_version: PLAN_VERSION, spec_version: SPEC.version, scale_note: SPEC.scale.label || 'Distances not to scale',
    bounds: { x0: BOX.x0, x1: BOX.x1, z0: BOX.z0, z1: BOX.z1 },
    water: [{ id: 'ash-river', name: 'Ash River', kind: 'river', half_width: 60, pts: RIVER }, { id: 'cutler-run', name: 'Cutler Run', kind: 'creek', half_width: 9, pts: CREEK }],
    parks: [{ id: 'ash-river-park', name: 'Ash River Park', polygon: PARK }],
    rail: [{ id: 'freight-rail', name: 'Freight main line', kind: 'rail', half_width: 9, pts: RAIL }, { id: 'old-rail-bed', name: 'Old rail bed (Dunmore branch)', kind: 'railbed', half_width: 7, pts: RAILBED }],
    roads: ROADS.slice().sort((a, b) => (a.road_id < b.road_id ? -1 : 1)),
    toll_plaza: { road_id: tv.road_id, x: tv.x, z: tv.z, travel_dir: tv.travel_dir, lanes: tv.lanes, booths: tv.booths, canopy: tv.canopy, building_id: TOLLPLAZA.building.building_id },
    airfield: { runway: { ends: AF.runway.ends, width: AF.runway.width_m }, terminal_building_id: AIRPORT.terminal.building_id, hangar_building_ids: AIRPORT.hangars.map((h) => h.building_id).sort(), road_id: AIRPORT.road.road_id },
    districts: DISTRICTS.map((d) => ({ id: d, name: SPEC.districts[d].name, outline: OUT[d], ...(d === 'D6' ? { minus: ['D1', 'D2', 'D3', 'D4', 'D5'] } : {}) })),
    neighbourhoods: NBLIST, landmarks: landmarkRecords(), fields, woodlots: woods,
    county_line: { x: SPEC.county_line.x, z0: SPEC.county_line.z[0], z1: SPEC.county_line.z[1], minimap_only: true },
  };
  const arrays = new Set(['water', 'parks', 'rail', 'roads', 'districts', 'neighbourhoods', 'landmarks', 'fields', 'woodlots']);
  const ctext = '{\n' + Object.entries(county).map(([k, v]) => JSON.stringify(k) + ':' + (arrays.has(k) ? arr(v) : JSON.stringify(v))).join(',\n') + '\n}\n';
  files.push({ path: 'county.json', bytes: writeFile('county.json', ctext), sha256: sha(ctext) });
  files.sort((a, b) => (a.path < b.path ? -1 : 1));
  // ----- manifest
  const by = {};
  for (const d of DISTRICTS) by[d] = { buildings: 0, house_units: 0, apartment_units: 0, pads: 0, gq_beds: 0, place_slots: { shop: 0, office: 0, church: 0, school: 0, industrial: 0, farm: 0 }, landmark_buildings: 0 };
  for (const b of B) {
    const c = by[b.district]; c.buildings++;
    if (b.use === 'home') { if (b.tenure_class === 'house') c.house_units += b.units.length; else if (b.tenure_class === 'apartment') c.apartment_units += b.units.length; else c.pads++; }
    if (b.use === 'gq') c.gq_beds += b.units.length;
    if (b.use === 'place') c.place_slots[b.family]++;
    if (b.landmark_id) c.landmark_buildings++;
  }
  const manifest = { plan_version: PLAN_VERSION, spec_version: SPEC.version, generator: 'tools/city_plan.mjs', chunk_m: 300, counts: { buildings: B.length, by_district: by }, files };
  const mtext = '{\n' + ['plan_version', 'spec_version', 'generator', 'chunk_m'].map((k) => JSON.stringify(k) + ':' + JSON.stringify(manifest[k])).join(',\n') + ',\n"counts":' + JSON.stringify(manifest.counts) + ',\n"files":' + arr(files) + '\n}\n';
  writeFile('manifest.json', mtext);
  report(by, files);
}
function report(by, files) {
  const lines = ['Medianville city plan ' + PLAN_VERSION + ' (' + SPEC.version + ') -> ' + path.relative(process.cwd(), OUTDIR), ''];
  lines.push('district  buildings  house_units  apt_units  pads  gq_beds  place_slots (shop/office/church/school/industrial/farm)   raw bytes   gzip bytes');
  let tr = 0, tg = 0;
  for (const d of DISTRICTS) {
    const text = B.filter((b) => b.district === d).sort((a, c) => (a.building_id < c.building_id ? -1 : 1)).map(buildingLine).join(',\n'), raw = Buffer.byteLength(text), gz = zlib.gzipSync(Buffer.from(text), { level: 9 }).length;
    tr += raw; tg += gz; const c = by[d], p = c.place_slots;
    lines.push(`${d}        ${String(c.buildings).padStart(8)} ${String(c.house_units).padStart(12)} ${String(c.apartment_units).padStart(10)} ${String(c.pads).padStart(5)} ${String(c.gq_beds).padStart(8)}  ${[p.shop, p.office, p.church, p.school, p.industrial, p.farm].join('/').padEnd(34)} ${String(raw).padStart(12)} ${String(gz).padStart(12)}`);
  }
  lines.push(`total     ${String(B.length).padStart(8)}   buildings only: ${tr} raw, ${tg} gzip; ${files.length} files, ${files.reduce((a, f) => a + f.bytes, 0)} bytes`);
  // units inside each mapped block's extent
  lines.push('', 'units inside the mapped blocks (apartment / house / pad):');
  for (const [id, a] of Object.entries(SPEC.areas)) {
    const poly = a.polygon || (a.centre && discPoly(a.centre[0], a.centre[1], a.radius, 72)); if (!poly) continue;
    const c = { apartment: 0, house: 0, pad: 0 };
    for (const b of B) if (b.use === 'home' && pip(b.x, b.z, poly)) c[b.tenure_class] += b.units.length;
    lines.push(`  ${id}: ${c.apartment} / ${c.house} / ${c.pad}`);
  }
  console.log(lines.join('\n'));
}
main();
