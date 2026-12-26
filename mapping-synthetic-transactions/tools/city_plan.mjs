#!/usr/bin/env node
// Medianville city plan generator (plan-v3, from spec-v3: A5, the valley city; plan-v1 is reproducible from git commit b682375).
// Reads reference/medianville-city-plan-spec.json and writes manifest.json, county.json, far.json and chunks/<cx>_<cz>.json.
// Format: reference/medianville-city-plan-data.md. Node 20+, standard library only.
// Deterministic: the only source of variation is the lab's seeded generator (mulberry32); no clock, no system randomness.
//
//   node tools/city_plan.mjs [--out DIR]        (default data/plan/v3)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { farText, FAR_FILE } from './far_city.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const argv = process.argv.slice(2);
const OUTDIR = path.resolve(process.cwd(), argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : path.join(ROOT, 'data', 'plan', 'v3'));
const SPEC = JSON.parse(fs.readFileSync(path.join(ROOT, 'reference', 'medianville-city-plan-spec.json'), 'utf8'));
const PLAN_VERSION = 'plan-v3';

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
  remove(gone) { for (const [k, l] of this.cells) { const m = l.filter((s) => !gone(s.tag)); if (m.length !== l.length) this.cells.set(k, m); } }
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

// ================= the landscape (the lab's lines 486-495, with spec-v2's A5 geography) =================
const GEO = Object.fromEntries(SPEC.geography.map((g) => [g.id, g]));
const rp = (pts) => pts.map((p) => [r1(p[0]), r1(p[1])]);
const RIVER = rp(smooth(GEO['ash-river'].pts, 50));
const CREEK = rp(smooth(GEO['cutler-run'].pts, 25));
const CREEKS = SPEC.geography.filter((g) => g.kind === 'creek').map((g) => ({ id: g.id, name: g.name, half: g.half_width, belt: g.greenbelt_m || 0, pts: rp(smooth(g.pts, 25)) }));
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
const RESERVOIR = GEO['weller-reservoir'].polygon.map((p) => [p[0], p[1]]);
const FLOOD = GEO['brannock-run-floodplain'].polygon.map((p) => [p[0], p[1]]);
const BLUFF = GEO['north-bluff'].pts.map((p) => [p[0], p[1]]);
const BOX = SPEC.districts.D6.form.box; // x -24000..20000, z -12000..13000
const SEC = SPEC.districts.D6.form.section;
const AF = SPEC.airfield;
const RUNWAY = [[AF.runway.ends[0][0], AF.runway.ends[0][1] - 60], [AF.runway.ends[1][0], AF.runway.ends[1][1] + 60]];
const BOULEVARDS = SPEC.geography.filter((g) => g.kind === 'boulevard').map((g) => ({ g, pts: rp(smooth(g.pts, 40)) }));

// ================= districts: outlines =================
const OUT = {};
for (const id of ['D1', 'D4', 'D5']) OUT[id] = [SPEC.districts[id].corners.map((p) => [p[0], p[1]])];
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

// half-plane clip (Sutherland-Hodgman): keeps a*x + b*z <= c
function clipHalf(poly, a, b, c) {
  const out = [], n = poly.length, f = (p) => a * p[0] + b * p[1] - c;
  for (let i = 0; i < n; i++) {
    const p = poly[i], q = poly[(i + 1) % n], fp = f(p), fq = f(q);
    if (fp <= 0) out.push(p);
    if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}
const bboxOf = (poly) => { let x0 = 1e18, x1 = -1e18, z0 = 1e18, z1 = -1e18; for (const q of poly) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); } return [x0, z0, x1, z1]; };
// a polygon minus an axis-aligned rectangle, as up to four pieces
function minusRect(poly, [x0, z0, x1, z1]) {
  const bb = bboxOf(poly); if (bb[2] <= x0 || bb[0] >= x1 || bb[3] <= z0 || bb[1] >= z1) return [poly];
  const mid = clipHalf(clipHalf(poly, -1, 0, -x0), 1, 0, x1);
  const out = [clipHalf(poly, 1, 0, x0), clipHalf(poly, -1, 0, -x1), clipHalf(mid, 0, 1, z0), clipHalf(mid, 0, -1, -z1)];
  return out.filter((q) => q.length >= 3 && Math.abs(polyArea(q)) > 1);
}
function polyArea(p) { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }
const rpoly = (p) => p.map((q) => [r1(q[0]), r1(q[1])]);

// D2: the six tracts and the airfield annex; D3: the four communities and the sites, less the holdout farms (D6 islands)
const D2F = SPEC.districts.D2.form, D3F = SPEC.districts.D3.form;
const PIECES = D2F.pieces;
const AIRBOX = rectPoly(AF.box.x0, AF.box.z0, AF.box.x1, AF.box.z1);
OUT.D2 = [...PIECES.map((p) => p.outline.map((q) => [q[0], q[1]])), AIRBOX];
const FARMRECTS = D3F.holdout_farms.map((f) => ({ id: f.id, rect: bboxOf(f.outline), outline: f.outline.map((q) => [q[0], q[1]]) }));
const cutFarms = (poly) => { let ps = [poly]; for (const f of FARMRECTS) ps = ps.flatMap((q) => minusRect(q, f.rect)); return ps; };
const COMM = Object.fromEntries(D3F.communities.map((c) => [c.id, c]));
const SITES = Object.fromEntries(D3F.sites.map((s) => [s.id, { ...s, poly: s.outline.map((q) => [q[0], q[1]]) }]));
// the toll plaza stands on the Parkway outside every community: a small annex of Highland Meadows, as v1 had annexes
const PLAZA_DISC = discPoly(2645, 5687, 100);
OUT.D3 = [...D3F.communities.flatMap((c) => cutFarms(c.outline.map((q) => [q[0], q[1]]))), ...Object.values(SITES).flatMap((s) => cutFarms(s.poly)), PLAZA_DISC];

// annexes: D4's mill yard and campus, D5's mobile home park and elevator
const MILL = (() => { let best = null, bd = 1e9; for (const [x, z] of RIVER) { const d = hyp(x - 11200, z + 1500); if (d < bd) { bd = d; best = [x, z]; } } return [best[0] + 40, best[1] + 150]; })();
const CAMPUS = [12100, -350];
const ELEV = (() => { const p = RAILBED[RAILBED.length - 6]; return [p[0] + 40, p[1] - 40]; })();
const PVIEW = [-15630, 3070];                 // the spec's point for the park
const PVC = [-15495, 3067], PVR = 160;           // the park's pads, moved east of the town grid's edge street (the lab's 16 x 10 block ran over it)
const MILLYARD = discPoly(MILL[0], MILL[1] + 40, 170);
const CAMPUSDISC = discPoly(CAMPUS[0], CAMPUS[1], 300);
const PVDISC = discPoly(PVC[0], PVC[1], PVR);
const ELEVDISC = discPoly(ELEV[0], ELEV[1], 60);
OUT.D4.push(MILLYARD, CAMPUSDISC); OUT.D5.push(PVDISC, ELEVDISC);
buildOutBoxes();

// ================= hard obstacles: water, rail, highways (grid and street lines are added as they are laid) =================
const OBST = new SegIndex(100);
OBST.add(RIVER, 60, 'water:ash-river'); OBST.add(RAIL, 9, 'rail:freight-rail'); OBST.add(RAILBED, 7, 'rail:old-rail-bed');
for (const c of CREEKS) OBST.add(c.pts, c.half, 'water:' + c.id);
OBST.add(I_MAIN, 30, 'road:interstate'); OBST.add(I_SPUR, 26, 'road:interstate-spur'); OBST.add(TOLL, 18, 'road:hollow-parkway'); OBST.add(STATE, 9, 'road:state-road');
OBST.add(ROUTE9, 8, 'road:route-9'); OBST.add(ASH_RD, 8, 'road:ashford-road'); OBST.add(RUNWAY, 55, 'runway');
const KEEPOUT = []; // polygons that stay empty: the floodplain, the reservoir, the land inside interchanges
KEEPOUT.push(FLOOD, RESERVOIR);
// D3 buildings keep out of creek greenbelts, the Parkway's buffer, the reservoir and the interstate's buffer
const D3EX = new SegIndex(100);
for (const c of CREEKS) D3EX.add(c.pts, c.half + c.belt, 'greenbelt:' + c.id);
D3EX.add(TOLL, 63, 'parkway'); D3EX.add(I_MAIN, 120, 'interstate');
D3EX.add([...RESERVOIR, RESERVOIR[0]], 100, 'reservoir');

// ================= grids (the lab's grid(): rows of lots facing streets) =================
// D2's art_i / art_j are written as Python-ish expressions in the spec: or / and / == become ||, && and ===
const pred = (v, src) => new Function(v, 'return !!(' + src.replace(/\bor\b/g, '||').replace(/\band\b/g, '&&').replace(/==/g, '===') + ');');
const GRIDDEF = {
  D1: { artI: (i) => i % 4 === 0, artJ: (j) => j % 4 === 1 },
  D4: { artI: (i) => i % 6 === 0, artJ: (j) => j % 5 === 2 },
  D5: { artI: (i) => i % 7 === 3, artJ: (j) => j === 9 || j === 3 },
};
const DOWNTOWN = [300, 480];
function makeGrid(did, f, def, keep, pid) {
  // a fitted grid (spec-v3) lists its own lines: us across, vs down
  const o = { d: did, pid, cx: f.cx, cz: f.cz, rot: f.rot, nx: f.us ? f.us.length - 1 : f.nx, nz: f.vs ? f.vs.length - 1 : f.nz, bx: f.bx, bz: f.bz, sw: f.sw, aw: f.aw, ...def };
  const c = Math.cos(o.rot), s = Math.sin(o.rot), W = (u, v) => [o.cx + u * c - v * s, o.cz + u * s + v * c];
  const U = f.us ? (i) => f.us[i] : (i) => (i - o.nx / 2) * o.bx, V = f.vs ? (j) => f.vs[j] : (j) => (j - o.nz / 2) * o.bz, half = (art) => (art ? o.aw : o.sw) / 2;
  const G = { ...o, c, s, W, U, V, half, blocks: [], cell: new Map() };
  G.inv = (x, z) => { const dx = x - o.cx, dz = z - o.cz; return [dx * c + dz * s, -dx * s + dz * c]; };
  const slot = (ls, a) => { for (let k = 1; k < ls.length; k++) if (a >= ls[k - 1] && a < ls[k]) return k - 1; return -1; };
  G.cellOf = (x, z) => { const [u, v] = G.inv(x, z); if (f.us) return [slot(f.us, u), slot(f.vs, v)]; return [Math.floor(u / o.bx + o.nx / 2), Math.floor(v / o.bz + o.nz / 2)]; };
  G.centre = (i, j) => W((U(i) + U(i + 1)) / 2, (V(j) + V(j + 1)) / 2);
  for (let i = 0; i < o.nx; i++) for (let j = 0; j < o.nz; j++) {
    const [x, z] = G.centre(i, j);
    if (keep && !keep(x, z, G, i, j)) continue;
    const bl = { i, j, x, z, G, rows: [], r: did === 'D2' ? hyp(x - DOWNTOWN[0], z - DOWNTOWN[1]) : hyp((i + 0.5 - o.nx / 2) * o.bx, (j + 0.5 - o.nz / 2) * o.bz) };
    for (const side of ['n', 's']) {
      const sj = side === 'n' ? j : j + 1, art = o.artJ(sj), other = o.artJ(side === 'n' ? j + 1 : j);
      const vf = side === 'n' ? V(j) + half(art) : V(j + 1) - half(art), dv = side === 'n' ? 1 : -1;
      const ua = U(i) + half(o.artI(i)), ub = U(i + 1) - half(o.artI(i + 1));
      const fl = [0, -dv], fx = fl[0] * c - fl[1] * s, fz = fl[0] * s + fl[1] * c, ry = Math.atan2(-fx, -fz);
      bl.rows.push({ i, j, side, line: sj, art, back: other, ua, ub, len: ub - ua, depth: (V(j + 1) - V(j)) / 2 - half(art), ry, uMid: (ua + ub) / 2, vf, dv, blk: bl, G,
        put: (u, d) => W(u, vf + dv * d) });
    }
    bl.erows = []; // rows facing the north-south streets, between the end of the front rows' lots
    for (const side of ['w', 'e']) {
      const si = side === 'w' ? i : i + 1, art = o.artI(si), other = o.artI(side === 'w' ? i + 1 : i);
      const uf = side === 'w' ? U(i) + half(art) : U(i + 1) - half(art), du = side === 'w' ? 1 : -1;
      const va = V(j) + half(o.artJ(j)) + 16, vb = V(j + 1) - half(o.artJ(j + 1)) - 16;
      if (vb - va < 20) continue;
      const fx = -du * c, fz = -du * s, ry = Math.atan2(-fx, -fz);
      bl.erows.push({ i, j, side, line: si, art, back: other, ua: va, ub: vb, len: vb - va, depth: (U(i + 1) - U(i)) / 2 - half(art), ry, uMid: (va + vb) / 2, uf, dv: du, blk: bl, G, end: true,
        put: (a, d) => W(uf + du * d, a) });
    }
    G.blocks.push(bl); G.cell.set(i + ',' + j, bl);
  }
  return G;
}
const GR = { D1: makeGrid('D1', SPEC.districts.D1.form, GRIDDEF.D1), D4: makeGrid('D4', SPEC.districts.D4.form, GRIDDEF.D4), D5: makeGrid('D5', SPEC.districts.D5.form, GRIDDEF.D5) };
// D2's six tracts: a block is kept when its centre is inside the outline and clear of water, rail, highways, the floodplain and the airfield
const GP = {}; // piece id -> grid
for (const pc of PIECES) {
  const f = pc.form, outline = pc.outline.map((q) => [q[0], q[1]]);
  GP[pc.id] = makeGrid('D2', f, { artI: pred('i', f.art_i), artJ: pred('j', f.art_j) }, (x, z) => pip(x, z, outline) && OBST.dist(x, z, 120) > 20 && !pip(x, z, FLOOD) && !pip(x, z, AIRBOX), pc.id);
  GP[pc.id].piece = pc; GP[pc.id].box = outBox([outline]);
}
const GD2 = { d: 'D2', blocks: PIECES.flatMap((p) => GP[p.id].blocks) }; // all of D2's blocks, for the fill and the group homes
let GRIDS = [GR.D1, ...PIECES.map((p) => GP[p.id]), GR.D4, GR.D5];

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
    if (hit) { cells.get(hit).push([i, j]); cellNb[did].set(i + ',' + j, hit); const bl0 = G.cell.get(i + ',' + j); if (bl0) bl0.nb = hit; }
  }
  for (const n of order) defNb(did, n, [...cellPolys(G, cells.get(n)), ...(extra[n] || [])]);
}
{ // D1: Northside j0-4, Riverfront j5, Courthouse Square i10-13 j9-11, Old Depot j6-7 i0-11, Foundry District j6-8 i13-23, Downtown (centre within 560 m of (300, 480)), Midtown j8-15, College Hill j16-19
  const G = GR.D1;
  gridNbs('D1', ['Northside', 'Riverfront', 'Courthouse Square', 'Old Depot', 'Foundry District', 'Downtown', 'Midtown', 'College Hill'], (n, i, j) => {
    const r = hyp((i + 0.5 - G.nx / 2) * G.bx, (j + 0.5 - G.nz / 2) * G.bz);
    switch (n) {
      case 'Northside': // north of the Ash River, which spec-v2 moved: every corner of the block clear of the river's bank
        return j <= 4 && [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].every(([a, b]) => { const [x, z] = G.W(G.U(a), G.V(b)), zr = zAt(RIVER, x); return zr === null || z < zr - 62; });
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
// D2: each tract is one neighbourhood (the airfield annex is Airport Road's)
for (const pc of PIECES) {
  const G = GP[pc.id];
  defNb('D2', pc.neighbourhood, [rpoly(pc.outline), ...(pc.id === 'airport-road' ? [AIRBOX] : [])]);
  for (const bl of G.blocks) bl.nb = pc.neighbourhood;
}
{ // D3: each community split by the spec's rule with a half-plane clip; the sites and the plaza annex belong to the neighbourhood they name
  const RULE = { sw: [['Prairie Crossing', [1, 0, -3219]], ['Fox Hollow', [-1, 0, 3219]]], se: [['Stonebridge', [0, 1, 5150]], ['Highland Meadows', [0, -1, -5150]]], n: [['Sycamore Ridge', [1, 0, 1609]], ['Willow Bend', [-1, 0, -1609]]], lake: [['Lakeshore', [0, 0, 1]]] };
  const polys = {};
  for (const c of D3F.communities) for (const [nm, [a, b, k]] of RULE[c.id]) {
    let p = c.outline.map((q) => [q[0], q[1]]); if (a || b) p = clipHalf(p, a, b, k);
    (polys[nm] = polys[nm] || []).push(...(p.length >= 3 ? cutFarms(p) : []));
  }
  for (const s of Object.values(SITES)) (polys[s.neighbourhood] = polys[s.neighbourhood] || []).push(...cutFarms(s.poly));
  polys['Highland Meadows'].push(PLAZA_DISC);
  for (const nm of ['Sycamore Ridge', 'Willow Bend', 'Stonebridge', 'Lakeshore', 'Prairie Crossing', 'Fox Hollow', 'Highland Meadows']) defNb('D3', nm, polys[nm].map(rpoly));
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

function gridLines(G) { // the grid's lines round every kept block (D2's tracts are only partly built, so only their kept blocks)
  const seen = new Set(), add = (a, b, half, tag) => { const k = tag + [a, b].join(); if (seen.has(k)) return; seen.add(k); if (G.clip) { for (const q of G.clip([a, b], half > 7)) OBST.add(rp(q), half, 'grid:' + G.d + ':' + G.pid); return; } OBST.add([a, b].map((p) => [r1(p[0]), r1(p[1])]), half, 'grid:' + G.d + ':' + (G.pid || '')); };
  for (const bl of G.blocks) {
    const { i, j } = bl;
    add(G.W(G.U(i), G.V(j)), G.W(G.U(i + 1), G.V(j)), G.half(G.artJ(j)), 'h' + G.pid); add(G.W(G.U(i), G.V(j + 1)), G.W(G.U(i + 1), G.V(j + 1)), G.half(G.artJ(j + 1)), 'h' + G.pid);
    add(G.W(G.U(i), G.V(j)), G.W(G.U(i), G.V(j + 1)), G.half(G.artI(i)), 'v' + G.pid); add(G.W(G.U(i + 1), G.V(j)), G.W(G.U(i + 1), G.V(j + 1)), G.half(G.artI(i + 1)), 'v' + G.pid);
  }
}
for (const G of GRIDS) gridLines(G);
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
    for (const k of KEEPOUT) { if (pip(b.x, b.z, k)) return null; for (const p of poly) if (pip(p[0], p[1], k)) return null; }
    if (did === 'D3' && !opt.noGreen) {
      if (D3EX.hit(poly, 0.3)) return null;
      if (pip(b.x, b.z, RESERVOIR)) return null;
    }
  }
  if (opt.within && !pip(b.x, b.z, opt.within)) return null;
  if (opt.notIn && (opt.notIn.some((q) => pip(b.x, b.z, q)) || opt.notIn.some((q) => poly.some((p) => pip(p[0], p[1], q))))) return null;
  if (opt.soft && reserved(b.x, b.z)) return null;
  const rad = hyp(b.w, b.d) / 2, margin = opt.margin ?? 0.3;
  const i0 = Math.floor((b.x - rad) / BHC), i1 = Math.floor((b.x + rad) / BHC), j0 = Math.floor((b.z - rad) / BHC), j1 = Math.floor((b.z + rad) / BHC);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const l = BH.get(bhk(i, j)); if (!l) continue;
    for (const q of l) if (hyp(q.x - b.x, q.z - b.z) < q._rad + rad && satOverlap(poly, q._poly, margin)) return null;
  }
  const nb = nbOf(did, b.x, b.z); if (!nb || (opt.nb && opt.nb !== nb)) return null;
  b.neighbourhood = nb; b._poly = poly; b._rad = rad;
  b.building_id = `${did}-${pad6(++CNT[did])}`;
  b.era_kit = o.era_kit || ERA[did]; b.recipe = Math.floor(RECIPE() * 4294967296);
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
  'Serviceberry', 'Chokecherry', 'Elderberry', 'Mesquite', 'Cypress', 'Sourwood', 'Buttonwood', 'Pecan', 'Ironbark', 'Mayhaw', 'Crabapple', 'Quince', 'Medlar', 'Apricot',
  'Gooseberry', 'Currant', 'Juneberry', 'Plum', 'Pear'];
function defineGridStreets(G) {
  const did = G.d, S = G.piece ? G.piece.streets : SPEC.streets[did], names = { ns: { ...S.north_south_by_i }, ew: { ...S.east_west_by_j } };
  const pt = (i, j) => G.W(G.U(i), G.V(j));
  G.iid = (i) => (G.piece ? `D2-${G.pid}-ns${pad2(i)}` : `${did}-i${pad2(i)}`); G.jid = (j) => (G.piece ? `D2-${G.pid}-ew${pad2(j)}` : `${did}-j${pad2(j)}`);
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
    } else mk(G.jid(j), nm, art, range(0, G.nx).map((i) => pt(i, j)));
  }
  for (const i of want.ns) {
    const art = G.artI(i), nm = names.ns[i];
    if (did === 'D1') {
      mk(`D1-i${pad2(i)}S`, nm, art, range(5, G.nz).map((j) => pt(i, j)));
      mk(`D1-i${pad2(i)}N`, `North ${nm}`, art, range(5, 0).map((j) => pt(i, j)));
    } else mk(G.iid(i), nm, art, range(0, G.nz).map((j) => pt(i, j)));
  }
  G.stOf = (row) => {
    if (row.end) return did === 'D1' ? STREETS.get(`D1-i${pad2(row.line)}${row.j >= 5 ? 'S' : 'N'}`) : STREETS.get(G.iid(row.line));
    if (did === 'D1') return STREETS.get(`D1-j${pad2(row.line)}${row.i >= 12 ? 'E' : 'W'}`);
    return STREETS.get(G.jid(row.line));
  };
  G.edgeStreet = (t, i, j) => {
    if (t === 'h') return did === 'D1' ? STREETS.get(`D1-j${pad2(j)}${i >= 12 ? 'E' : 'W'}`) : STREETS.get(G.jid(j));
    return did === 'D1' ? STREETS.get(`D1-i${pad2(i)}${j >= 5 ? 'S' : 'N'}`) : STREETS.get(G.iid(i));
  };
}
// draw the streets round every block that holds a building (the lab's rule), as roads
function drawGridRoads(G) {
  const did = G.d, used = new Set();
  for (const b of B) if (b.district === did && (!G.piece || inPolys(G.box, b.x, b.z))) { const [i, j] = G.cellOf(b.x, b.z); if (G.cell.has(i + ',' + j)) used.add(i + ',' + j); }
  const edges = new Set();
  for (const k of used) { const [i, j] = k.split(',').map(Number); edges.add(`h,${i},${j}`); edges.add(`h,${i},${j + 1}`); edges.add(`v,${i},${j}`); edges.add(`v,${i + 1},${j}`); }
  const groups = new Map();
  for (const e of edges) {
    const [t, a, b] = e.split(','), i = +a, j = +b, st = G.edgeStreet(t, i, j); if (!st) continue;
    const p0 = G.W(G.U(i), G.V(j)), p1 = t === 'h' ? G.W(G.U(i + 1), G.V(j)) : G.W(G.U(i), G.V(j + 1));
    const art = t === 'h' ? G.artJ(j) : G.artI(i);
    if (!art && RIVERIDX.dist((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 120) < 2) continue; // small streets end at the river
    if (!art && G.piece && CREEKIDX.dist((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 60) < 2) continue; // and at a creek
    const idx = t === 'h' ? i : j; if (!groups.has(st.id)) groups.set(st.id, []);
    groups.get(st.id).push({ idx, p0, p1 });
  }
  for (const id of [...groups.keys()].sort()) {
    const st = STREETS.get(id), list = groups.get(id).sort((a, b) => a.idx - b.idx); let run = [];
    const flush = () => { if (run.length) { const pts = [run[0].p0, ...run.map((r) => r.p1)]; if (G.clip) for (const q of G.clip(pts, st.half > 7)) addRoad(st, q); else addRoad(st, pts); } run = []; };
    for (const r of list) { if (run.length && r.idx !== run[run.length - 1].idx + 1) flush(); run.push(r); } flush();
  }
}
const RIVERIDX = new SegIndex(100); RIVERIDX.add(RIVER, 60, 'river');
const CREEKIDX = new SegIndex(100); for (const c of CREEKS) CREEKIDX.add(c.pts, c.half, 'creek');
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
    const nb = bl.nb; if (!nb) continue;
    for (const row of bl.rows) { if (opt.rowOK && !opt.rowOK(row)) continue; all.push(row); if (!rowsByNb.has(nb)) rowsByNb.set(nb, []); rowsByNb.get(nb).push(row); }
  }
  const railRows = all.filter((row) => [0.1, 0.3, 0.5, 0.7, 0.9].some((f) => { const [x, z] = row.put(row.ua + f * row.len, 14); return RAILIDX.dist(x, z, 90) < 60; }));
  const place = (nb, fam) => {
    let pool = nb ? rowsByNb.get(nb) : all;
    if (!pool || !pool.length) throw new Error(`no rows in ${did} ${nb}`);
    if (fam === 'industrial' && opt.industrialRows) { const p2 = opt.industrialRows(nb, all, rowsByNb); if (p2 && p2.length) pool = p2; }
    else if (fam === 'industrial' && railRows.length && R() < 0.7) { const p2 = nb ? railRows.filter((r) => r.blk.nb === nb) : railRows; if (p2.length) pool = p2; }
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
    const only = o.housesOnly && o.housesOnly(bl); // a block that takes houses alone (its apartments were placed by hand)
    for (const row of bl.rows) {
      if (done()) return;
      if (o.rowOK && !o.rowOK(row)) continue;
      if (only) { if (q.house > 0) houses(row); continue; }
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
  const G = GD2, R = mulberry(0x3D1A + 2), did = 'D2', q = NEED.D2, gg = GP['garfield-park'];
  const o = (rw, extra) => ({ district: did, cell: [rw.i, rw.j], st: rw.G.stOf(rw), ry: rw.ry, ...extra });
  // the airfield east of the interstate: Airport Road, the terminal, the hangars
  {
    const [tx, tz] = AF.terminal.at;
    const pts = smooth([[5985, 2333], [6200, 2342], [tx - 60, tz - 1]], 50);
    useName('Airport Road', did);
    const st = defStreet({ id: 'D2-airport-road-east', name: 'Airport Road', kind: 'avenue', district: did, width: 14, half: 7, line: rp(pts), scheme: 'rural' });
    AIRPORT.road = addRoad(st, pts, {}, true); AIRPORT.st = st;
    AIRPORT.terminal = lmFixed('d2-airfield', ['O1144'], { kind: 'terminal', model: 'terminal', x: tx, z: tz, ry: Math.PI / 2, w: 60, d: 24, h: 9, st }, { maxR: 60 });
    AIRPORT.hangars = [];
    for (let k = 0; k < 5; k++) AIRPORT.hangars.push(must(lmBuilding('d2-airfield', { use: 'outbuilding', kind: 'hangar', model: 'hangar', x: 6640, z: 2600 + k * 85, ry: -Math.PI / 2, w: 40, d: 36, h: 12 }, { maxR: 30 }), 'hangar'));
  }
  // Larkin Avenue's landmarks (v1's rowOf calls, shifted by i - 3 and j + 18: Larkin is line j22, Ninth is line i7)
  lmScenery('d2-water-tower', o(rowOf(gg, 1, 21, 'n'), { kind: 'water_tower', model: 'water_tower', x: 2451, z: 1947, w: 9, d: 9, h: 32 }), { maxR: 120 });
  { const rw = rowOf(gg, 4, 22, 'n');
    must(rowLot(rw, [0.5, 0.4, 0.6], 8, o(rw, { kind: 'bank', model: 'bank', use: 'landmark', org_ids: ['O0651'], landmark_id: 'd2-old-medianville-savings', w: 20, d: 16, h: 6 }), { soft: true }), 'old savings');
    const r6 = rowOf(gg, 3, 22, 'n');
    must(rowLot(r6, [0.5, 0.4, 0.6], 8, o(r6, { kind: 'shop', model: 'shop', use: 'landmark', org_ids: ['O0041'], landmark_id: 'd2-larkin-strip', w: 26, d: 18, h: 5 }), { soft: true }), 'dollar store');
    const r9 = rowOf(gg, 6, 22, 'n'), r9s = rowOf(gg, 6, 21, 's');
    for (let k = 0; k < 4; k++) { const b = must(rowLot(r9, [0.46 + k * 0.045, 0.3 + k * 0.045, 0.2 + k * 0.03], 8, o(r9, { kind: 'strip_bay', model: 'strip', use: 'place', family: 'shop', landmark_id: 'd2-larkin-drug-strip', w: 12, d: 16, h: 5 }), { soft: true }), 'drug strip'); credit(did, b.neighbourhood, 'shop'); }
    const m = must(rowLot(r9s, [0.6, 0.45, 0.3], 10, o(r9s, { kind: 'church', model: 'church', use: 'place', family: 'church', prefer_orgs: ['O0967', 'O0969'], landmark_id: 'd2-larkin-methodist', w: 18, d: 28, h: 10 }), { soft: true }), 'methodist'); credit(did, m.neighbourhood, 'church');
    must(rowLot(r9, [0.9, 0.87, 0.8], 0, o(r9, { kind: 'bus_stop', model: 'bus_stop', use: 'landmark', org_ids: ['O1139'], landmark_id: 'd2-route-6-stop', w: 4, d: 2.4, h: 3 }), { soft: true }), 'route 6 stop');
  }
  // Maple Glen: two nursing-home buildings on an avenue row in Garfield Park
  for (const [k, fr] of [[0, [1, 26]], [1, [2, 26]]]) { const rw = rowOf(gg, fr[0], fr[1], 'n');
    must(rowLot(rw, [0.5, 0.35, 0.65], 14, o(rw, { kind: 'nursing_home', model: 'nursing_home', use: 'gq', tenure_class: 'gq', facility: 'Maple Glen Nursing & Rehabilitation', units: labels('Room', 90, k * 90 + 1), landmark_id: 'd2-maple-glen', org_ids: ['O0557'], w: 52, d: 24, h: 8 }), { soft: true }), 'maple glen'); }
  // Kettle Creek Mobile Home Community: the office and 120 pads on the plain rows of the Kettle Creek tract nearest the creek's east bank
  {
    const name = 'Kettle Creek Mobile Home Community', kc = CREEKS.find((c) => c.id === 'kettle-creek').pts, kg = GP['kettle-creek'];
    const near = (x, z) => nearestOnLine(kc, x, z);
    const rs = kg.blocks.flatMap((bl) => bl.rows).filter((rw) => !rw.art).map((rw) => { const [x, z] = rw.put(rw.uMid, 8), n = near(x, z); return { rw, d: n.d, east: x > n.x }; })
      .filter((e) => e.east).sort((a, b) => a.d - b.d || a.rw.j - b.rw.j || a.rw.i - b.rw.i).map((e) => e.rw);
    must(rowLot(rs[0], [0.5, 0.4, 0.6, 0.3, 0.7], 8, o(rs[0], { kind: 'office', model: 'office', use: 'landmark', org_ids: ['O1179'], landmark_id: 'd2-kettle-creek-mhc', w: 14, d: 10, h: 4 }), { soft: true }), 'mhc office');
    let pads = 0;
    for (const rw of rs) { if (pads >= 120) break; along(rw, 0, () => 9, (u) => { if (pads >= 120) return 'stop'; const b = bAt(rw, u, 5 + 8.5, { kind: 'pad', model: 'mobile', use: 'home', tenure_class: 'pad', units: [''], park: name, w: 4.4, d: 17, h: 3 }); if (b) pads++; return !!b; }); }
    if (pads !== 120) throw new Error('Kettle Creek pads ' + pads);
    q.house -= 120;
  }
  groupHomes(G, R, did, 'D2 group homes', 4, 10);
  // the Medianville Works site: warehouses on Garfield Park's rows whose block centre is north of z 560
  const siteRows = gg.blocks.filter((bl) => bl.z < 560).flatMap((bl) => bl.rows);
  packWarehouses(G, R, siteRows, Math.min(BANK.D2.star.industrial, 48), { landmark_id: 'd2-medianville-works-site' });
  gridPlacePass(G, R, {});
  // the mapped block (Larkin Avenue from Brannock Run to Ninth Street with Juniper Street, i0-6 j21-23): about 190 apartment units on the Juniper Street rows that back onto Larkin
  { let n = 0; for (let i = 0; i <= 6 && n < 190; i++) { const rw = rowOf(gg, i, 22, 's');
      along(rw, 4, () => 40, (u) => { if (n >= 190) return 'stop'; const k = 12 + Math.floor(R() * 13), b = bAt(rw, u, 15, { kind: 'apartment', model: 'apartment', use: 'home', tenure_class: 'apartment', units: aptUnits(k), w: 38, d: 15, h: 9.6 }); if (b) { n += k; q.apt -= k; } return !!b; }); } }
  // blocks nearest Downtown's centre fill first; Garfield Park's blocks on the far side of the spur from Downtown count 0.35 as far, so the spur really splits a built tract
  const nearestSeg = (x, z) => { let best = null; for (let k = 1; k < I_SPUR.length; k++) { const d = ptSeg(x, z, I_SPUR[k - 1][0], I_SPUR[k - 1][1], I_SPUR[k][0], I_SPUR[k][1]); if (!best || d < best.d) best = { d, k }; } return best.k; };
  const spurCross = (k, x, z) => (I_SPUR[k][0] - I_SPUR[k - 1][0]) * (z - I_SPUR[k - 1][1]) - (I_SPUR[k][1] - I_SPUR[k - 1][1]) * (x - I_SPUR[k - 1][0]);
  const keyOf = new Map();
  // the mapped block (Larkin from Brannock Run to Ninth) fills first, with houses only (its apartments are the Juniper rows above), so its
  // houses run the avenue's whole length as the lens draws it
  const LARKIN = SPEC.areas['d2-larkin-block'].polygon;
  for (const bl of G.blocks) { let f = 1; if (bl.G === gg) { const k = nearestSeg(bl.x, bl.z); if ((spurCross(k, bl.x, bl.z) > 0) !== (spurCross(k, DOWNTOWN[0], DOWNTOWN[1]) > 0)) f = 0.35; if (pip(bl.x, bl.z, LARKIN)) f = 0; } keyOf.set(bl, bl.r * f); }
  fillSuburb(G, R, { blockKey: (bl) => keyOf.get(bl), housesOnly: (bl) => bl.G === gg && pip(bl.x, bl.z, LARKIN), lotW: 16, kind: 'house', hw: [8.5, 3], hd: [9, 3], h1: 3.4, h2: 6, two: 0.5, setback: 6, model: (R2, two) => (R2() < 0.04 ? 'infill' : pk(two ? ['two', 'cape', 'split'] : ['ranch', 'cape', 'split', 'ranch'], R2)) });
  for (const b of B) if (b.district === did && b.use === 'place' && b.family === 'industrial' && !b.landmark_id && b.neighbourhood === 'Garfield Park') { const [i, j] = gg.cellOf(b.x, b.z), bl = gg.cell.get(i + ',' + j); if (bl && bl.z < 560) { b.landmark_id = 'd2-medianville-works-site'; LM.get(b.landmark_id).building_ids.push(b.building_id); } }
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

// ================= boulevards and interchanges (spec-v2) =================
let FEEDERS = []; // D3 roads a phase or a site may connect to: {pts, st}
function defineBoulevardsAndRamps() {
  for (const { g, pts } of BOULEVARDS) {
    useName(g.name, 'D3');
    const st = defStreet({ id: 'D3-' + g.id, name: g.name, kind: 'boulevard', district: 'D3', width: 2 * g.half_width, half: g.half_width, line: pts, scheme: 'rural' });
    addRoad(st, pts, {}, true); HWY[g.id] = st;
  }
  const IC = GEO['interchanges'].items;
  for (const it of IC) {
    const [X0, Z0] = it.at, near = nearestOnLine(I_MAIN, X0, Z0), len = hyp(near.dx, near.dz) || 1;
    let tx = near.dx / len, tz = near.dz / len; if (tz < 0) { tx = -tx; tz = -tz; }
    const N = [tz, -tx], X = [near.x, near.z]; // N points east of the interstate
    // the crossing road's direction, pointing east of the interstate
    let c;
    if (it.road === 'Hollow Parkway') c = [TOLL[1][0] - TOLL[0][0], TOLL[1][1] - TOLL[0][1]];
    else if (it.road === 'I-361 Spur') c = [I_SPUR[1][0] - I_SPUR[0][0], I_SPUR[1][1] - I_SPUR[0][1]];
    else if (it.road === 'Ashford Road') c = [ASH_RD[1][0] - ASH_RD[0][0], ASH_RD[1][1] - ASH_RD[0][1]];
    else c = [1, 0];
    const cl = hyp(c[0], c[1]); c = [c[0] / cl, c[1] / cl]; if (c[0] * N[0] + c[1] * N[1] < 0) c = [-c[0], -c[1]];
    const sides = it.form === 'diamond' ? [1, -1] : (() => { const side = (it.road === 'Hollow Parkway' ? TOLL[1] : I_SPUR[1]); return [(side[0] - X[0]) * N[0] + (side[1] - X[1]) * N[1] > 0 ? 1 : -1]; })();
    const at = (a, l) => [X[0] + tx * a + N[0] * l, X[1] + tz * a + N[1] * l];
    let k = 0;
    for (const s of sides) {
      const end = [X[0] + c[0] * s * 180, X[1] + c[1] * s * 180], poly = [];
      const ramps = [];
      for (const t of [1, -1]) {
        const pts = smooth([at(t * 400, s * 32), at(t * 230, s * 60), at(t * 90, s * 105), end], 20);
        const st = defStreet({ id: `${it.id}-ramp-${++k}`, name: `${it.road} exit ramp`, kind: 'ramp', district: null, width: 9, half: 4.5, line: rp(pts), scheme: 'none' });
        addRoad(st, pts, {}, true); ramps.push(rp(pts));
      }
      poly.push(...ramps[0], ...ramps[1].slice().reverse()); KEEPOUT.push(poly);
    }
  }
  for (const r of ROADS) if (r.district === 'D3' && (r.kind === 'arterial' || r.kind === 'boulevard')) FEEDERS.push({ pts: r.pts, st: STREETS.get(r.street_id) });
}

// ================= D3 Outer suburbs: four communities of phases =================
const TOLLPLAZA = {};
let D3R = mulberry(0x3D1A + 3);
const PHASEPOLYS = D3F.phases.map((p) => p.outline.map((q) => [q[0], q[1]]));
const distPoly = (x, z, poly) => { let d = 1e18; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], e = ptSeg(x, z, a[0], a[1], b[0], b[1]); if (e < d) d = e; } return d; };
const D3NAMES = (() => {
  const R = mulberry(0xF0C5), adj = ['Upper', 'Lower', 'Old', 'Little', 'Great', 'Sweet', 'Wild', 'Silver', 'Golden', 'Red', 'Blue', 'Quiet', 'Hidden', 'North', 'South', 'High', 'Low', 'Green'];
  const bird = ['Wren', 'Finch', 'Heron', 'Plover', 'Kestrel', 'Osprey', 'Egret', 'Thrush', 'Lark', 'Swallow', 'Robin', 'Bunting', 'Tern', 'Teal', 'Curlew', 'Sparrow', 'Warbler', 'Oriole', 'Bobolink', 'Meadowlark', 'Phoebe', 'Vireo', 'Nuthatch', 'Chickadee', 'Killdeer'];
  const suf = ['Court', 'Place', 'Circle', 'Way', 'Lane'], all = [];
  for (const a of adj) for (const b of bird) all.push(`${a} ${b}`);
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  let k = 0; return { court: () => { const n = k++; return `${all[n % all.length]} ${suf[Math.floor(n / all.length) % suf.length]}`; } };
})();
const SITE_NAME = { 'fox-hollow-school': 'Fox Hollow School', 'stonebridge-school': 'Stonebridge School', 'uplands-school': 'Uplands School', 'lakeshore-school': 'Lakeshore School', 'stonebridge-town-center': 'Stonebridge Center', 'stonebridge-east-center': 'Stonebridge Exit',
  'corner-prairie': 'Prairie Corner', 'corner-fox-branch': 'Branch Corner', 'corner-uplands-west': 'Uplands West Corner', 'corner-uplands-east': 'Uplands East Corner', 'corner-lakeshore': 'Lakeshore Corner',
  'exit-cluster-south': 'Lakeshore Exit', 'exit-cluster-north': 'Willow Exit', 'garden-apartments-east': 'Stonebridge Gardens', 'garden-apartments-commons': 'Hollow Gardens' };
const histories = new Map();
const planName = (key) => { // the builder's rule: no same plan and elevation within two lots
  const h = histories.get(key) || []; let m; for (let a = 0; a < 20; a++) { m = pk(['ashby', 'brookfield', 'carlisle', 'dalton', 'everett'], D3R) + '-' + pk(['A', 'B', 'C'], D3R); if (!h.slice(-2).includes(m)) break; }
  h.push(m); histories.set(key, h); return m;
};
function hitsBuilding(x, z, r) {
  const i = Math.floor(x / BHC), j = Math.floor(z / BHC);
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const l = BH.get(bhk(a, b)); if (l) for (const q of l) if (hyp(q.x - x, q.z - z) < q._rad + r) return true; }
  return false;
}
const crossesMile = (p, q) => { for (const ax of [0, 1]) { const lo = Math.min(p[ax], q[ax]), hi = Math.max(p[ax], q[ax]); for (let k = Math.floor(lo / MILE); k <= Math.ceil(hi / MILE); k++) if (lo < k * MILE - 12 && hi > k * MILE + 12) return true; } return false; };
// a short service road from one of these points to the nearest feeder (arterial or boulevard) it can reach without crossing a mile road, a building or a creek
function connect(startPts, name, id, maxLen = 700) {
  const cands = [];
  for (const p of startPts) for (const f of FEEDERS) { const n = nearestOnLine(f.pts, p[0], p[1]); cands.push({ p, q: [n.x, n.z], d: n.d }); }
  cands.sort((a, b) => a.d - b.d);
  for (const c of cands.slice(0, 80)) {
    if (c.d > maxLen || c.d < 3) continue;
    if (crossesMile(c.p, c.q)) continue;
    let bad = false; const n = Math.max(2, Math.ceil(c.d / 6));
    for (let k = 1; k < n && !bad; k++) { const x = lerp(c.p[0], c.q[0], k / n), z = lerp(c.p[1], c.q[1], k / n); if (hitsBuilding(x, z, 8) || CREEKIDX.dist(x, z, 60) < 3 || inDist('D6', x, z) && c.d > 150) bad = true; }
    if (bad) continue;
    useName(name, 'D3');
    const st = defStreet({ id, name, kind: 'service', district: 'D3', width: 10, half: 5, line: [c.p, c.q], scheme: 'court' }); addRoad(st, st.line, {}, true); return st;
  }
  return null;
}
const thin = (pts, every) => pts.filter((p, k) => k % every === 0 || k === pts.length - 1);
// houses along a street, both sides (or the given ones), in the style's lots
function houseStreet(st, pts, o) {
  let placed = 0; const q = NEED.D3;
  const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + hyp(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const L = cum[cum.length - 1];
  for (const side of o.sides || [1, -1]) {
    let s = (o.start ?? 12) + o.lot / 2, k = 1;
    while (s <= L - (o.end ?? 8) - o.lot / 2 + 1e-6 && q.house > 0) {
      while (k < pts.length - 1 && cum[k] < s) k++;
      const a = pts[k - 1], b = pts[k], l = cum[k] - cum[k - 1] || 1, t = (s - cum[k - 1]) / l, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
      const x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), nx = -dz * side, nz = dx * side;
      const hw = Math.min(rr(D3R, o.hw[0], o.hw[1]), o.lot - 5), hd = rr(D3R, o.hd[0], o.hd[1]), look = o.kit ? o.kit(o.lot) : { model: planName(st.id), w: hw, d: hd, h: D3R() < 0.7 ? 6.4 : 3.6 }, off = st.half + o.setback + look.d / 2;
      const h = tryAdd({ district: 'D3', kind: 'house', use: 'home', tenure_class: 'house', units: [''], x: x + nx * off, z: z + nz * off, ry: Math.atan2(nx, nz), ...look, st }, { within: o.within });
      if (h) { q.house--; placed++; }
      s += o.lot;
    }
  }
  return placed;
}
// a cul-de-sac from a point on a collector, along the unit direction (dx, dz): longest length up to maxLen whose bulb fits inside the phase
function courtFrom(P, ok, x, z, dx, dz, maxLen, bulb) {
  for (let L = maxLen; L >= 50; L -= 10) {
    const ex = x + dx * L, ez = z + dz * L; if (!ok([ex + dx * bulb * 0.8, ez + dz * bulb * 0.8], 6) || !ok([ex, ez], bulb * 0.6)) continue;
    let good = true; for (let s = 10; s < L && good; s += 20) if (!ok([x + dx * s, z + dz * s], 6)) good = false;
    if (good) return [[x, z], [ex, ez]];
  }
  return null;
}
const D3FULL = new Set(); // every D3 phase street's full name
function buildPhase(ph, idx, state) {
  const q = NEED.D3, P = ph.outline.map((p) => [p[0], p[1]]), S = D3F.phase_styles[ph.style] || SPEC.growth_era.tract_styles[ph.style], form = ph.form || ph.style, R = mulberry(0xD3A000 + idx * 7919), pickR = (r) => r[0] + R() * (r[1] - r[0]);
  const word = ph.name.startsWith(ph.neighbourhood + ' ') ? ph.name.slice(ph.neighbourhood.length + 1) : ph.name, SUF = ['Drive', 'Lane', 'Circle', 'Trail', 'Way'][idx % 5];
  const ok = (p, m) => pip(p[0], p[1], P) && distPoly(p[0], p[1], P) >= m;
  const specs = []; // {id, name, kind, pts, closed}
  const nameOf = (nm) => { // one name, one street: a run that would repeat a name takes the next street word, then a number
    let n = nm;
    if (D3FULL.has(n)) {
      const base = nm.replace(/ (Drive|Lane|Circle|Trail|Way)$/, '');
      n = null; for (const s of ['Place', 'Path', 'Row', 'Terrace', 'Pass', 'Walk', 'Run', 'Loop']) if (!D3FULL.has(`${base} ${s}`)) { n = `${base} ${s}`; break; }
      for (let k = 2; !n || D3FULL.has(n); k++) n = `${nm} ${k}`;
    }
    D3FULL.add(n); useName(n, 'D3'); return n;
  };
  let cx = 0, cz = 0; for (const p of P) { cx += p[0]; cz += p[1]; } cx /= P.length; cz /= P.length;
  let sxx = 0, sxz = 0, szz = 0; for (const p of P) { sxx += (p[0] - cx) ** 2; sxz += (p[0] - cx) * (p[1] - cz); szz += (p[1] - cz) ** 2; }
  let th = 0.5 * Math.atan2(2 * sxz, sxx - szz); const snap = Math.round(th / (Math.PI / 2)) * (Math.PI / 2); if (Math.abs(th - snap) < 0.4) th = snap;
  const U = [Math.cos(th), Math.sin(th)], V = [-Math.sin(th), Math.cos(th)], W = (u, v) => [cx + u * U[0] + v * V[0], cz + u * U[1] + v * V[1]];
  let umin = 1e18, umax = -1e18, vmin = 1e18, vmax = -1e18;
  for (const p of P) { const u = (p[0] - cx) * U[0] + (p[1] - cz) * U[1], v = (p[0] - cx) * V[0] + (p[1] - cz) * V[1]; umin = Math.min(umin, u); umax = Math.max(umax, u); vmin = Math.min(vmin, v); vmax = Math.max(vmax, v); }
  const mk = (id, name, kind, pts) => specs.push({ id: `${ph.id}-${id}`, name, kind, pts });
  const lot = S.lot_m[0] + R() * (S.lot_m[1] - S.lot_m[0]) * 0.25, setback = pickR(S.setback_m), sp = S.street_spacing_m[0] + R() * (S.street_spacing_m[1] - S.street_spacing_m[0]) * 0.2;
  const est = form === 'estates', kit = ph.form ? growthHouse(ph, R) : null;
  const house = { lot, setback, hw: est ? [18, 26] : [11, 15], hd: est ? [15, 19] : [11, 14], within: P, kit };
  const amp = (S.bend_m[0] + R() * (S.bend_m[1] - S.bend_m[0])) * 0.25, lam = 600 + R() * 400, phi = R() * 6.28, bend = (u) => amp * Math.sin((u - umin) / lam * 6.283 + phi);
  const runsOf = (f, step, m) => { // sample f(u) -> point over [umin, umax]; runs of consecutive samples inside the phase
    const runs = []; let run = null;
    for (let u = umin; u <= umax; u += step) { const p = f(u); if (ok(p, m)) { if (!run) runs.push(run = { u0: u, pts: [] }); run.pts.push(p); run.u1 = u; } else run = null; }
    return runs.filter((r) => r.u1 - r.u0 >= 60);
  };
  if (form === 'rows' || form === 'loops') {
    const nLines = Math.max(1, Math.floor((vmax - vmin) / sp)), v0 = vmin + ((vmax - vmin) - (nLines - 1) * sp) / 2, lines = [];
    for (let k = 0; k < nLines; k++) lines.push(runsOf((u) => W(u, v0 + k * sp + bend(u)), 20, 8));
    const DIRS = ['North', 'Middle', 'South', 'East', 'West', 'Upper', 'Lower', 'Inner', 'Outer', 'Far', 'Near', 'Mid', 'High', 'Low', 'Back', 'Front'];
    const dirName = (k) => `${word} ${DIRS[k % DIRS.length]}${k >= DIRS.length ? ' ' + (Math.floor(k / DIRS.length) + 1) : ''}`;
    if (form === 'rows') {
      const every = pickR(S.cross_street_every_m); let kc = 0;
      for (let u = umin + every / 2; u < umax; u += every) { for (const r of runsOf((t) => W(u, vmin + (t - umin) / (umax - umin) * (vmax - vmin)), 20, 8)) { mk('x' + kc, nameOf(`${word} Cross ${SUF}`), 'street', thin(r.pts, 2)); kc++; } }
      for (let k = 0; k < nLines; k++) lines[k].forEach((r, m) => mk(`s${k}-${m}`, nameOf(`${dirName(k)} ${SUF}`), 'street', thin(r.pts, 2)));
    } else {
      for (let k = 0; k < nLines; k += 2) {
        const A = lines[k], Bs = lines[k + 1] || [], used = new Set();
        A.forEach((a, m) => {
          const bi = Bs.findIndex((b, bj) => !used.has(bj) && Math.min(a.u1, b.u1) - Math.max(a.u0, b.u0) >= 120);
          if (bi < 0) { mk(`s${k}-${m}`, nameOf(`${dirName(k)} ${SUF}`), 'street', thin(a.pts, 2)); return; }
          used.add(bi); const b = Bs[bi], u0 = Math.max(a.u0, b.u0), u1 = Math.min(a.u1, b.u1);
          const ln = (kk) => { const o = []; for (let u = u0; u <= u1 + 1e-6; u += 20) o.push(W(u, v0 + kk * sp + bend(u))); return thin(o, 2); };
          const pa = ln(k), pb = ln(k + 1).reverse(), loop = [...pa, ...pb, pa[0]];
          const nm = nameOf(`${dirName(k)} ${SUF}`); mk(`l${k}-${m}`, nm, 'loop', loop); specs[specs.length - 1].closed = true;
          for (const [eu, du] of [[u0, -1], [u1, 1]]) { // a court off each end
            const mv = v0 + (k + 0.5) * sp + bend(eu), [x, z] = W(eu, mv), c = courtFrom(P, ok, x, z, U[0] * du, U[1] * du, pickR(S.court_len_m), 14);
            if (c) mk(`c${k}-${m}-${du}`, nameOf(D3NAMES.court()), 'court', c);
          }
          // the leftovers of the longer run
          for (const [r, kk] of [[a, k], [b, k + 1]]) { if (r.u0 < u0 - 80) { const o = []; for (let u = r.u0; u <= u0 - 30; u += 20) o.push(W(u, v0 + kk * sp + bend(u))); if (o.length > 3) mk(`e${kk}-${m}a`, nameOf(`${dirName(kk)} ${SUF}`), 'street', thin(o, 2)); }
            if (r.u1 > u1 + 80) { const o = []; for (let u = u1 + 30; u <= r.u1; u += 20) o.push(W(u, v0 + kk * sp + bend(u))); if (o.length > 3) mk(`e${kk}-${m}b`, nameOf(`${dirName(kk)} ${SUF}`), 'street', thin(o, 2)); } }
        });
        Bs.forEach((b, bj) => { if (!used.has(bj)) mk(`s${k + 1}-${bj}`, nameOf(`${dirName(k + 1)} ${SUF}`), 'street', thin(b.pts, 2)); });
      }
    }
  } else if (form === 'courts' || form === 'estates') {
    const cl = S.court_len_m[0] + R() * (S.court_len_m[1] - S.court_len_m[0]) * 0.2, bulb = S.bulb_r_m, band = 2 * (cl + bulb + 4);
    const nC = Math.max(1, Math.round((vmax - vmin) / band)), step = (vmax - vmin) / nC;
    const cs = S.street_spacing_m[0] + R() * (S.street_spacing_m[1] - S.street_spacing_m[0]) * 0.2;
    for (let k = 0; k < nC; k++) {
      const v0 = vmin + (k + 0.5) * step, runs = runsOf((u) => W(u, v0 + bend(u)), 20, 8);
      runs.forEach((r, m) => {
        const nm = nameOf(`${ph.name} ${['Drive', 'Lane', 'Circle', 'Trail', 'Way'][(idx + k + m) % 5]}`);
        mk(`k${k}-${m}`, nm, 'street', thin(r.pts, 2));
        let c = 0;
        for (let u = r.u0 + cs / 2; u <= r.u1 - cs / 2; u += cs) {
          const vv = v0 + bend(u), [x, z] = W(u, vv);
          for (const sd of [1, -1]) { const ct = courtFrom(P, ok, x, z, V[0] * sd, V[1] * sd, cl, bulb); if (ct) { mk(`k${k}-${m}-c${c++}`, nameOf(D3NAMES.court()), 'court', ct); specs[specs.length - 1].bulb = bulb; } }
        }
      });
    }
  }
  // lay them down, in order, until the district's houses are housed
  const built = [];
  for (const sp2 of specs) {
    const half = sp2.kind === 'court' ? 4.5 : 5; sp2.st = defStreet({ id: sp2.id, name: sp2.name, kind: sp2.kind, district: 'D3', width: half * 2, half, line: sp2.pts, scheme: 'court' });
    addRoad(sp2.st, sp2.pts, {}, true); built.push(sp2);
  }
  for (const sp2 of specs) {
    if (q.house <= 0) break; const st = sp2.st;
    if (sp2.kind === 'street' && sp2.id.includes('-x')) continue; // cross streets carry no lots
    const start = sp2.kind === 'court' ? 16 : 10;
    let n = houseStreet(st, sp2.pts, { ...house, start, end: sp2.kind === 'court' ? 40 : 8 });
    if (sp2.bulb) { const e = sp2.pts[sp2.pts.length - 1]; for (let a = 0; a < 7 && q.house > 0; a++) { const t = a / 7 * Math.PI * 2 + 0.3, hx = e[0] + Math.cos(t) * sp2.bulb, hz = e[1] + Math.sin(t) * sp2.bulb;
      if (tryAdd({ district: 'D3', kind: 'house', use: 'home', tenure_class: 'house', units: [''], x: hx, z: hz, ry: Math.atan2(Math.cos(t), Math.sin(t)), ...(kit ? kit(18) : { model: planName(st.id), w: 13, d: 12, h: R() < 0.7 ? 6.4 : 3.6 }), st }, { within: P })) { q.house--; n++; } } }
  }
  if (built.length) {
    const starts = []; for (const b of built) { starts.push(b.pts[0], b.pts[b.pts.length - 1]); for (let k = 2; k < b.pts.length - 2; k += 3) starts.push(b.pts[k]); }
    const c = connect(starts, `${ph.name} Access`, `${ph.id}-access`);
    if (!c) state.noAccess.push(ph.id);
  }
  return built.length;
}
// Fox Hollow, the mapped phase: Fox Hollow Drive, a loop with courts, built as the spec's blocks.json describes
function buildFoxHollow(ph, state) {
  const q = NEED.D3, P = ph.outline.map((p) => [p[0], p[1]]), R = mulberry(0xF0C5E), ok = (p, m) => pip(p[0], p[1], P) && distPoly(p[0], p[1], P) >= m;
  const [cx, cz] = [-2102, 6784];
  let rx = 270, rz = 262, loop;
  for (let tries = 0; tries < 20; tries++) {
    loop = []; for (let a = 0; a <= 64; a++) { const t = a / 64 * Math.PI * 2, sq = 0.7, c1 = Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), sq), c2 = Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), sq); loop.push([cx + c1 * rx, cz + c2 * rz]); }
    if (loop.every((p) => ok(p, 24))) break; rx -= 10; rz -= 10;
  }
  useName('Fox Hollow Drive', 'D3');
  const loopSt = defStreet({ id: `${ph.id}-loop`, name: 'Fox Hollow Drive', kind: 'loop', district: 'D3', width: 10, half: 5, line: loop, scheme: 'court' }); addRoad(loopSt, loop, {}, true);
  const culs = [], nC = 6, fixed = ['Bramble Way', 'Thistle Court', 'Larkspur Court'];
  for (let c2 = 0; c2 < nC; c2++) {
    const t = (c2 + 0.5) / nC * Math.PI * 2 + R() * 0.3, ex = Math.cos(t), ez = Math.sin(t), sx = cx + ex * rx * 0.97, sz = cz + ez * rz * 0.97, len = 120 + R() * 50, bx = cx + ex * (rx - len), bz = cz + ez * (rz - len);
    const mx = (sx + bx) / 2 + ez * (R() - 0.5) * 50, mz = (sz + bz) / 2 - ex * (R() - 0.5) * 50, stem = smooth([[sx, sz], [mx, mz], [bx, bz]], 15);
    const nm = fixed[c2] || D3NAMES.court(); useName(nm, 'D3');
    const st = defStreet({ id: `${ph.id}-ct${c2}`, name: nm, kind: 'court', district: 'D3', width: 9, half: 4.5, line: stem, scheme: 'court' }); addRoad(st, stem, {}, true);
    culs.push({ st, stem, bx, bz });
  }
  const house = { lot: 25, setback: 9, hw: [11, 15], hd: [11, 14], within: P };
  for (const c of culs) for (let a = 0; a < 7 && q.house > 0; a++) { const t = a / 7 * Math.PI * 2, hx = c.bx + Math.cos(t) * 30, hz = c.bz + Math.sin(t) * 30;
    if (tryAdd({ district: 'D3', kind: 'house', model: planName(c.st.id), use: 'home', tenure_class: 'house', units: [''], x: hx, z: hz, ry: Math.atan2(Math.cos(t), Math.sin(t)), w: 13, d: 12, h: R() < 0.7 ? 6.4 : 3.6, st: c.st }, { within: P })) q.house--; }
  for (const c of culs) houseStreet(c.st, c.stem, { ...house, lot: 24, start: 16, end: 40 });
  houseStreet(loopSt, loop, house);
  lmScenery('d3-stormwater-pond', { kind: 'pond', model: 'pond', x: cx + 12, z: cz + 6, ry: 0, w: 70, d: 45, h: 0.3 }, { maxR: 120, noGreen: true });
  lmScenery('d3-water-tower', { kind: 'water_tower', model: 'water_tower', x: cx + 90, z: cz - 40, ry: 0, w: 9, d: 9, h: 34 }, { maxR: 120, noGreen: true });
  const c = connect([...loop.filter((p, k) => k % 4 === 0), ...culs.map((c3) => c3.stem[0])], 'Fox Hollow Access', `${ph.id}-access`);
  if (!c) state.noAccess.push(ph.id);
}
// ----- sites: drives, apartments, places
const SITEDRV = new Map();
function siteDrives(id) {
  if (SITEDRV.has(id)) return SITEDRV.get(id);
  const s = SITES[id], poly = s.poly, bb = bboxOf(poly), horiz = bb[2] - bb[0] >= bb[3] - bb[1], span = horiz ? bb[3] - bb[1] : bb[2] - bb[0];
  const pitch = s.kind === 'exit_cluster' ? 120 : 90, n = Math.max(1, Math.floor((span - 20) / pitch)), mid = horiz ? (bb[1] + bb[3]) / 2 : (bb[0] + bb[2]) / 2, out = [];
  const nm = SITE_NAME[id] || id, ORD = ['North', 'Middle', 'South', 'East', 'West'];
  for (let k = 0; k < n; k++) {
    const c = mid + (k - (n - 1) / 2) * Math.min(pitch, (span - 20) / n);
    if (Math.abs(c - Math.round(c / MILE) * MILE) < 16) continue; // lying on a mile road
    const runs = []; let run = null;
    for (let t = (horiz ? bb[0] : bb[1]) + 10; t <= (horiz ? bb[2] : bb[3]) - 10; t += 10) {
      const p = horiz ? [t, c] : [c, t], okp = pip(p[0], p[1], poly) && distPoly(p[0], p[1], poly) >= 10 && Math.abs(t - Math.round(t / MILE) * MILE) >= 16;
      if (okp) { if (!run) runs.push(run = []); run.push(p); } else run = null;
    }
    runs.filter((r) => r.length >= 4).forEach((pts, m) => {
      const name = (n === 1 ? `${nm} Drive` : `${nm} ${ORD[k % 5]} Drive`) + (m ? ' ' + (m + 1) : ''); useName(name, 'D3');
      const st = defStreet({ id: `D3-site-${id}-${k}-${m}`, name, kind: 'service', district: 'D3', width: 10, half: 5, line: thin(pts, 3), scheme: 'court' }); addRoad(st, st.line, {}, true);
      out.push({ st, pts: st.line });
    });
  }
  if (out.length) { const c = connect(out.flatMap((d) => [d.pts[0], d.pts[d.pts.length - 1]]), `${nm} Access`, `D3-site-${id}-access`, 900); if (!c) console.log('  (no access road for site ' + id + ')'); }
  SITEDRV.set(id, out); return out;
}
// a building on a site's drives: scan the drives' two sides from a seeded start
function placeOnSite(id, o, opt, R) {
  const drives = siteDrives(id); if (!drives.length) return null;
  const cand = [];
  for (const d of drives) { const cum = [0]; for (let k = 1; k < d.pts.length; k++) cum.push(cum[k - 1] + hyp(d.pts[k][0] - d.pts[k - 1][0], d.pts[k][1] - d.pts[k - 1][1])); const L = cum[cum.length - 1];
    for (const side of [1, -1]) for (let s = 8; s < L - 4; s += 7) { let k = 1; while (k < d.pts.length - 1 && cum[k] < s) k++; const a = d.pts[k - 1], b = d.pts[k], l = cum[k] - cum[k - 1] || 1, t = (s - cum[k - 1]) / l;
      cand.push({ d, side, x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l }); } }
  const off = Math.floor(R() * cand.length);
  for (let m = 0; m < cand.length; m++) {
    const c = cand[(m + off) % cand.length], nx = -c.dz * c.side, nz = c.dx * c.side, dist = c.d.st.half + 6 + o.d / 2;
    const b = tryAdd({ district: 'D3', x: c.x + nx * dist + c.dx * o.w / 2 * 0, z: c.z + nz * dist, ry: Math.atan2(nx, nz), st: c.d.st, ...o }, opt); if (b) return b;
  }
  return null;
}
function gardenSite(id, count, g = null) { // g: a growth-era complex in the inner suburbs {name, poly}
  const s = g || SITES[id], did = g ? 'D2' : 'D3', extra = g ? { era_kit: 'growth' } : {}, bb = bboxOf(s.poly), q = NEED[did], nm = g ? g.name : SITE_NAME[id];
  // the site's box, cut at the mile roads
  let xs = [bb[0]]; for (let k = Math.ceil(bb[0] / MILE); k * MILE < bb[2]; k++) if (k * MILE > bb[0] + 20) xs.push(k * MILE - 16, k * MILE + 16); xs.push(bb[2]);
  const boxes = []; for (let i = 0; i < xs.length; i += 2) boxes.push([xs[i], bb[1], xs[i + 1], bb[3]]);
  let left = count, cn = 0; const ringPts = [];
  boxes.forEach((bx, bi) => {
    const x0 = bx[0] + 22, x1 = bx[2] - 22, z0 = bx[1] + 22, z1 = bx[3] - 22; if (x1 - x0 < 120 || z1 - z0 < 100) return;
    const ring = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]], rn = (g ? `${nm} Drive` : `${nm} Circle`) + (bi ? ' ' + (bi + 1) : ''); useName(rn, did);
    const rst = defStreet({ id: `${did}-site-${id}-ring${bi}`, name: rn, kind: 'loop', district: did, width: 9, half: 4.5, line: ring, scheme: 'court' }); addRoad(rst, ring, {}, true); ringPts.push(ring[0], ring[1], ring[2], ring[3]);
    const drives = [];
    for (let zc = z0 + 42; zc < z1 - 20; zc += 86) {
      const cname = `${nm} ${g ? 'Row' : 'Court'} ${++cn}`; useName(cname, did);
      const st = defStreet({ id: `${did}-site-${id}-c${cn}`, name: cname, kind: 'court', district: did, width: 9, half: 4.5, line: [[x0, zc], [x1, zc]], scheme: 'court' }); addRoad(st, st.line, {}, true); drives.push(st);
    }
    for (const st of drives) for (const side of [1, -1]) for (let x = x0 + 30; x < x1 - 20 && left > 0; x += 50) {
      const n = Math.min(24, q.apt), z = st.line[0][1] + side * (4.5 + 5 + 8);
      const b = tryAdd({ district: did, kind: 'garden_apartment', model: 'apartment', use: 'home', tenure_class: 'apartment', units: aptUnits(Math.max(n, 2)), x, z, ry: side > 0 ? 0 : Math.PI, w: 44, d: 16, h: 9.6, st, ...extra }, {});
      if (b) { q.apt -= b.units.length; left--; }
    }
  });
  if (left > 0 && q.apt > 0) throw new Error(`garden site ${id}: ${left} buildings short`);
  if (g) return; // the road network's own pass joins it to the mile road
  const c = connect(ringPts, `${nm} Access`, `${did}-site-${id}-access`, 900); if (!c) console.log('  (no access road for site ' + id + ')');
}
function buildD3() {
  const did = 'D3', q = NEED.D3, state = { noAccess: [] };
  // phases, in fill order, until the houses are housed
  const order = D3F.phases.slice().sort((a, b) => a.fill_order - b.fill_order); let nb = 0;
  for (const ph of order) { if (q.house <= 0) break; if (ph.style === 'fox_hollow') buildFoxHollow(ph, state); else buildPhase(ph, D3F.phases.indexOf(ph), state); nb++; }
  if (q.house > 0) throw new Error('D3 houses short: ' + q.house + ' after ' + nb + ' phases');
  console.log(`  D3: ${nb} of ${order.length} phases built; ${state.noAccess.length} without an access road ${state.noAccess.join(' ')}`);
  // the garden apartments: 24-unit buildings, the last one smaller
  { const total = Math.ceil(q.apt / 24), east = Math.ceil(total / 2); gardenSite('garden-apartments-east', east); gardenSite('garden-apartments-commons', total - east); if (q.apt > 0) throw new Error('D3 apartments short ' + q.apt); }
  { // the toll plaza on Hollow Parkway, turned to the road (spec-v1.1, C1)
    let kbest = 1, bd = 1e9; for (let k = 0; k < TOLL.length; k++) { const d = hyp(TOLL[k][0] - 2645, TOLL[k][1] - 5687); if (d < bd) { bd = d; kbest = k; } }
    const k0 = Math.max(0, kbest - 1), k1 = Math.min(TOLL.length - 1, kbest + 1), dx = TOLL[k1][0] - TOLL[k0][0], dz = TOLL[k1][1] - TOLL[k0][1], L = hyp(dx, dz), tx = dx / L, tz = dz / L;
    const px = TOLL[kbest][0], pz = TOLL[kbest][1], nx = -tz, nz = tx; // across the road
    const booths = []; for (let k = -2; k <= 2; k++) booths.push([r1(px + nx * k * 4.5), r1(pz + nz * k * 4.5)]);
    TOLLPLAZA.v = { road_id: 'hollow-parkway/0', x: r1(px), z: r1(pz), travel_dir: [r3(tx), r3(tz)], lanes: SPEC.toll_plaza.lanes, booths, canopy: { x: r1(px), z: r1(pz), ry: r3(Math.atan2(-nz, nx)), w: 40, d: 16 }, tx, tz, nx, nz };
    TOLLPLAZA.office = [px + nx * 46, pz + nz * 46, Math.atan2(nx, nz)];
  }
  { const [ox, oz, ory] = TOLLPLAZA.office; TOLLPLAZA.building = must(lmBuilding('d3-toll-plaza', { use: 'landmark', kind: 'office', model: 'office', org_ids: ['O1151'], x: ox, z: oz, ry: ory, w: 16, d: 12, h: 5, st: HWY.toll }, { maxR: 40, noGreen: true }), 'toll office'); }
  // Fox Hollow's school and Hollow Commons, on the Parkway
  const onParkway = (x, z) => { const n = nearestOnLine(TOLL, x, z), l = hyp(n.dx, n.dz), tx = n.dx / l, tz = n.dz / l; let nx = -tz, nz = tx; if ((x - n.x) * nx + (z - n.z) * nz < 0) { nx = -nx; nz = -nz; } return { px: n.x, pz: n.z, tx, tz, nx, nz }; };
  { const p = onParkway(-2655, 7154); lmFixed('d3-elementary-school', ['O1092'], { kind: 'school', model: 'school', x: p.px + p.nx * 92, z: p.pz + p.nz * 92, ry: Math.atan2(p.nx, p.nz), w: 56, d: 26, h: 8, st: HWY.toll }, { maxR: 60 });
    const c = onParkway(-2010, 7315); // south side, the bays in a row facing the Parkway across a parking lot
    let nx = c.nx, nz = c.nz; if (nz < 0) { nx = -nx; nz = -nz; }
    for (let k = 0; k < 7; k++) { const s = (k - 3) * 14, b = must(lmBuilding('d3-hollow-commons', { use: 'place', family: 'shop', kind: 'strip_bay', model: 'strip', x: c.px + c.tx * s + nx * 108, z: c.pz + c.tz * s + nz * 108, ry: Math.atan2(nx, nz), w: 12.6, d: 20, h: 5.5, st: HWY.toll }, { maxR: 30 }), 'hollow commons'); credit(did, b.neighbourhood, 'shop'); } }
  { // Wexford Commons, by the Stonebridge town centre
    const b = must(lmBuilding('d3-wexford-commons', { use: 'gq', kind: 'assisted_living', model: 'assisted_living', tenure_class: 'gq', facility: 'Wexford Commons Senior Living', units: labels('Room', 80), org_ids: ['O0560'], x: 2100, z: 4780, ry: 0, w: 50, d: 22, h: 7, st: HWY['heritage-boulevard'] }, { maxR: 80 }), 'wexford commons'); }
  // the places: named demands first, then the unnamed ones, in the sites and then along the boulevards and mile roads beside them
  placePlaces();
}
const SITE_FAMS = { town_centre: ['shop', 'office', 'church'], corner_strip: ['shop'], exit_cluster: ['shop', 'office', 'industrial'], school: ['school'] };
const SCHOOL_LM = { 'stonebridge-school': 'd3-stonebridge-school', 'uplands-school': 'd3-uplands-school', 'lakeshore-school': 'd3-lakeshore-school' };
function placePlaces() {
  const did = 'D3', R = mulberry(0xD3B0B), sites = Object.values(SITES), schoolDone = new Set();
  // the town centre's pavilion is its scenery landmark
  { const s = SITES['stonebridge-town-center'], bb = bboxOf(s.poly); lmScenery('d3-stonebridge-town-center', { kind: 'plaza', model: 'plaza', x: bb[2] - 30, z: bb[3] - 30, ry: 0, w: 24, d: 24, h: 4 }, { maxR: 20 }); }
  const dims = (site, fam) => {
    switch (fam) {
      case 'shop': if (site && site.kind === 'exit_cluster' && R() < 0.5) return { kind: 'bigbox', model: 'bigbox', w: 110, d: 75, h: 9 };
        if (!site || site.kind === 'corner_strip') return { kind: 'strip_bay', model: 'strip', w: 12.6, d: 20, h: 5.5 };
        return { kind: 'shop', model: 'shop', w: rr(R, 16, 30), d: rr(R, 16, 22), h: rr(R, 4.5, 7.5) };
      case 'office': return { kind: 'office', model: 'office', w: rr(R, 18, 28), d: rr(R, 14, 18), h: rr(R, 5, 9) };
      case 'church': return { kind: 'church', model: 'church', w: 18, d: 28, h: 10 };
      case 'school': return { kind: 'school', model: 'school', w: rr(R, 52, 60), d: 26, h: 8 };
      case 'industrial': return { kind: 'warehouse', model: 'warehouse', w: rr(R, 40, 58), d: rr(R, 28, 36), h: rr(R, 8, 10) };
    }
    throw new Error(fam);
  };
  const place = (nb, fam) => {
    const elig = sites.filter((s) => (SITE_FAMS[s.kind] || []).includes(fam) && (!nb || s.neighbourhood === nb));
    for (let i = elig.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [elig[i], elig[j]] = [elig[j], elig[i]]; }
    for (const s of elig) {
      const dm = dims(s, fam), o = { use: 'place', family: fam, ...dm };
      if (fam === 'school' && SCHOOL_LM[s.id] && !schoolDone.has(s.id)) o.landmark_id = SCHOOL_LM[s.id];
      const b = placeOnSite(s.id, o, { nb: s.neighbourhood }, R);
      if (b) { if (o.landmark_id) schoolDone.add(s.id); credit(did, b.neighbourhood, fam); return b; }
    }
    // along a boulevard or mile road, outside every phase
    const dm = dims(null, fam);
    for (let a = 0; a < 4000; a++) {
      const f = FEEDERS[Math.floor(R() * FEEDERS.length)], side = R() < 0.5 ? 1 : -1, L = plen(f.pts), s = R() * L;
      let acc = 0, k = 1; for (; k < f.pts.length - 1; k++) { const l = hyp(f.pts[k][0] - f.pts[k - 1][0], f.pts[k][1] - f.pts[k - 1][1]); if (acc + l >= s) break; acc += l; }
      const pa = f.pts[k - 1], pb = f.pts[k], l = hyp(pb[0] - pa[0], pb[1] - pa[1]) || 1, t = (s - acc) / l, dx = (pb[0] - pa[0]) / l, dz = (pb[1] - pa[1]) / l, nx = -dz * side, nz = dx * side;
      const x = lerp(pa[0], pb[0], t), z = lerp(pa[1], pb[1], t); if (nb && nbOf(did, x, z) !== nb) continue;
      const dist = f.st.half + 6 + dm.d / 2;
      const b = tryAdd({ district: did, use: 'place', family: fam, x: x + nx * dist, z: z + nz * dist, ry: Math.atan2(nx, nz), st: f.st, ...dm }, { nb: nb || undefined, notIn: PHASEPOLYS });
      if (b) { credit(did, b.neighbourhood, fam); return b; }
    }
    throw new Error(`could not place a ${fam} in D3 ${nb}`);
  };
  for (const [sid, lid] of Object.entries(SCHOOL_LM)) { const b = placeOnSite(sid, { use: 'place', family: 'school', landmark_id: lid, ...dims(SITES[sid], 'school') }, { nb: SITES[sid].neighbourhood }, R); if (!b) throw new Error('school site ' + sid); schoolDone.add(sid); credit(did, b.neighbourhood, 'school'); }
  for (const [nb, fams] of Object.entries(BANK.D3.named)) for (const fam of FAMS) { const n = fams[fam] || 0; for (let k = 0; k < n; k++) { if ((BANK.D3.named[nb][fam] || 0) <= 0) break; place(nb, fam); } if ((BANK.D3.named[nb][fam] || 0) > 0) throw new Error(`D3 named demand not met: ${nb} ${fam}`); }
  for (const fam of FAMS) { const n = BANK.D3.star[fam] || 0; for (let k = 0; k < n; k++) place(null, fam); }
}

// ================= D6 Open country: the section roads, the hamlet, the farms =================
let SECLINES = []; // {st, vertical, c}
// where a polyline (running east-west, x monotonic) stands at x: its z, or null
function zAt(pts, x) {
  for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
  return null;
}
const SECRUNS = new Map(); // street id -> drawn runs [[s0, s1]] along its numbering line (D6 section roads only)
function onRoad(st, s) { const r = SECRUNS.get(st.id); return !r || r.some(([a, b]) => s >= a && s <= b); }
function defineSectionRoads() {
  const cls = (x, z) => { for (const d of ['D1', 'D2', 'D4', 'D5']) if (inPolys(OUTBOX[d], x, z)) return 'cut'; if (pip(x, z, RESERVOIR)) return 'cut'; return inPolys(OUTBOX.D3, x, z) ? 'D3' : 'D6'; };
  const A = SPEC.streets.D3;
  const lay = (id, name, kind, k, vertical, c, intervals) => {
    const line = vertical ? [[c, BOX.z0], [c, BOX.z1]] : [[BOX.x0, c], [BOX.x1, c]];
    const st = STREETS.get(id) || defStreet({ id, name, kind, district: null, width: 7, half: 3.5, line, scheme: 'rural' }); SECLINES.push({ st, vertical, c });
    const an0 = (vertical ? A.arterials_x : A.arterials_z)[k], an = an0;
    let st3 = null; const P = (t) => (vertical ? [c, t] : [t, c]);
    const o0 = vertical ? BOX.z0 : BOX.x0; SECRUNS.set(id, []);
    const flush = (run, cl) => {
      if (run.length < 2) return;
      if (cl === 'D3') {
        if (!an) throw new Error(`a D3 community is crossed by mile line ${vertical ? 'x' : 'z'} ${k}, which has no arterial name`);
        if (!st3) { useName(an, 'D3'); st3 = STREETS.get(`D3-a${vertical ? 'x' : 'z'}${k}`) || defStreet({ id: `D3-a${vertical ? 'x' : 'z'}${k}`, name: an, kind: 'arterial', district: 'D3', width: 16, half: 8, line, scheme: 'rural' }); }
        addRoad(st3, run, {}, true);
      } else { addRoad(st, run, {}, true); const t0 = run[0][vertical ? 1 : 0] - o0, t1 = run[run.length - 1][vertical ? 1 : 0] - o0; SECRUNS.get(id).push([Math.min(t0, t1), Math.max(t0, t1)]); }
    };
    for (const [a, b] of intervals) {
      if (b - a < 40) continue;
      const n = Math.ceil((b - a) / 40); let run = [], cur = null, prevT = null;
      for (let m = 0; m <= n; m++) {
        const t = a + (b - a) * m / n, p = P(t), cl = cls(p[0], p[1]);
        if (cl !== cur) {
          if (cur && cl !== 'cut' && cur !== 'cut') { // D3 <-> D6: find the boundary and let both runs reach it
            let lo = prevT, hi = t; for (let it = 0; it < 7; it++) { const mid = (lo + hi) / 2, q = P(mid), cm = cls(q[0], q[1]); if (cm === cur) lo = mid; else hi = mid; }
            const q = P(lo); run.push(q); flush(run, cur); run = [q];
          } else { flush(run, cur); run = []; }
          cur = cl;
        }
        if (cl !== 'cut') run.push(p);
        prevT = t;
      }
      flush(run, cur);
    }
  };
  const riverZ = (x) => zAt(RIVER, x), stateZ = (x) => zAt(STATE, x), railZ = (x) => zAt(RAIL, x), bluffZ = (x) => zAt(BLUFF, Math.max(BLUFF[0][0], Math.min(BLUFF[BLUFF.length - 1][0], x)));
  for (let x = Math.ceil(BOX.x0 / SEC) * SEC; x <= BOX.x1; x += SEC) {
    const k = Math.round(x / SEC); useName(`Township Rd ${15 + k}`, 'D6');
    // north-south lines never bridge the Ash River: south of it to the first of the State Road, the rail or 150 m from the river; north of it to 200 m north of the bluff line
    // near the city only (x -6000..9500, the farm-free span of D6's fill rule): out in the country they stop just short of the river,
    // so the Route 9 crossroads and the farms keep their roads (D6 keeps its form)
    const zr = riverZ(x), cands = [zr + 150]; for (const z of [stateZ(x), railZ(x)]) if (z !== null && z > zr) cands.push(z + 12);
    const near = x >= -6000 && x <= 9500;
    lay(`D6-township-${15 + k}`, `Township Rd ${15 + k}`, 'section', k, true, x, near ? [[BOX.z0, bluffZ(x) - 200], [Math.max(...cands), BOX.z1]] : [[BOX.z0, zr - 150], [zr + 150, BOX.z1]]);
  }
  for (let z = Math.ceil(BOX.z0 / SEC) * SEC; z <= BOX.z1; z += SEC) { const k = Math.round(z / SEC); lay(k === 1 ? 'county-rd-12' : `D6-county-${11 + k}`, `County Rd ${11 + k}`, k === 1 ? 'county' : 'section', k, false, z, [[BOX.x0, BOX.x1]]); }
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
        if (hyp(p.x - CROSS[0], p.z - CROSS[1]) < 1450 && q.house > 0 && onRoad(st, s)) {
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
      if (!onRoad(st, s)) continue;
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
    const fx0 = c.x, fz0 = c.z; if (!inDist(did, fx0, fz0) || !onRoad(c.sl.st, c.s)) continue;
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
      if (!inDist(did, x, z) || !onRoad(c.sl.st, c.s) || (hyp(x - 300, z - 3000) < 8200 && !(x < -6000 || x > 9500))) continue;
      if (roadsideAt(c.sl.st, c.s, R() < 0.5 ? 1 : -1, rr(R, 16, 30), { use: 'home', kind: 'rural_house', model: pk(['ranch', 'ihouse', 'cape'], R), tenure_class: 'house', units: [''], w: rr(R, 9, 12), d: rr(R, 10, 12), h: rr(R, 4, 6.4) })) q.house--; }
  }
  if (q.house > 0) throw new Error('D6 houses short ' + q.house);
  if (Object.values(BANK.D6.star).some((n) => n > 0) || Object.values(BANK.D6.named).some((c) => Object.values(c).some((n) => n > 0))) throw new Error('D6 places short ' + JSON.stringify(BANK.D6));
}
function st0(st, x, z) { const n = nearestOnLine(st.line, x, z); return st.cum[n.k - 1] + n.t * (st.cum[n.k] - st.cum[n.k - 1]); }

// ================= plan-v3: the 1965-90 growth era and the reshaped inner suburbs (spec-v3, growth_era) =================
// Everything above this line builds the city exactly as plan-v2 had it, draw for draw. growthEra() then takes out what the new plan gives
// up and builds what it adds, so a building it doesn't touch keeps its place, its look and its id, and a household living in it keeps
// its address. New buildings take ids after plan-v2's last one: an id never names two buildings, whichever plan an old link was made on.
const GE = SPEC.growth_era;
const V2TOWN = new Set(); // the 200 m cells plan-v2 built on (fieldsAndWoods)
const ROADHARD = new SegIndex(100);
ROADHARD.add(RIVER, 60, 'river'); ROADHARD.add(RAIL, 9, 'rail'); ROADHARD.add(I_SPUR, 26, 'spur'); ROADHARD.add(I_MAIN, 30, 'interstate'); ROADHARD.add(STATE, 9, 'state');
// 1965-90 houses by the decade they were built in: split foyers, ranches and shed-roofed contemporaries, then two-story houses with the garage in front
function growthHouse(ph, R) {
  const y = ph.year; let last = null;
  return (lot) => {
    const f = R(), m0 = y < 1970 ? (f < 0.5 ? 'splitfoyer' : f < 0.9 ? 'ranch' : 'contemporary') : y < 1980 ? (f < 0.42 ? 'splitfoyer' : f < 0.72 ? 'contemporary' : 'ranch') : (f < 0.7 ? 'garagefront' : f < 0.88 ? 'splitfoyer' : 'contemporary');
    const m = m0 === last && R() < 0.5 ? (m0 === 'splitfoyer' ? 'ranch' : 'splitfoyer') : m0; last = m;
    const [w0, w1, d0, d1, h] = { splitfoyer: [11.5, 13.4, 8.4, 9.2, 6.2], ranch: [14.6, 16.4, 8.6, 9.6, 3.4], contemporary: [12.6, 14.4, 9.4, 10.6, 5.2], garagefront: [11.2, 13, 11.6, 13, 6.6] }[m];
    return { era_kit: 'growth', model: m, w: Math.min(rr(R, w0, w1), lot - 4.5), d: rr(R, d0, d1), h };
  };
}
// rows of attached homes on short parallel streets off a spine
function buildTownhouses(ph, idx) {
  const S = GE.tract_styles[ph.style], q = NEED.D3, R = mulberry(0xD3A000 + idx * 7919), bb = bboxOf(ph.outline), word = ph.name.slice(ph.neighbourhood.length + 1), lot = S.lot_m[0], pitch = S.street_spacing_m[0], half = S.street_width_m / 2, sx = bb[0] + 14;
  const zs = []; for (let z = bb[1] + 30; z <= bb[3] - 28; z += pitch) zs.push(z);
  const mk = (id, name, kind, pts) => { useName(name, 'D3'); const st = defStreet({ id: `${ph.id}-${id}`, name, kind, district: 'D3', width: half * 2, half, line: pts, scheme: 'court' }); addRoad(st, pts, {}, true); return st; };
  const spine = mk('spine', `${word} Way`, 'street', [[sx, bb[1] + 8], [sx, bb[3] - 8]]), streets = zs.map((z, k) => mk('r' + k, `${word} Row ${k + 1}`, 'street', [[sx, z], [bb[2] - 10, z]]));
  for (const st of streets) for (const side of [1, -1]) for (let x = sx + 18; x + S.row_units * lot <= bb[2] - 8 && q.house >= S.row_units; x += S.row_units * lot + S.gap_m) {
    const model = R() < 0.55 ? 'townhouse_mansard' : 'townhouse_gable', d = 10.8;
    for (let k = 0; k < S.row_units; k++) if (tryAdd({ district: 'D3', kind: 'townhouse', model, era_kit: 'growth', use: 'home', tenure_class: 'house', units: [''], x: x + (k + 0.5) * lot, z: st.line[0][1] + side * (half + S.setback_m[0] + d / 2), ry: side > 0 ? 0 : Math.PI, w: lot, d, h: 6.4, st }, { within: ph.outline })) q.house--;
  }
  connect([spine.line[0], spine.line[1], ...streets.map((s) => s.line[1])], `${ph.name} Access`, `${ph.id}-access`);
}
function growthEra() {
  const cellKey = (x, z) => Math.floor(x / 200) * 100003 + Math.floor(z / 200);
  for (const b of B) if (b.district !== 'D6') V2TOWN.add(cellKey(b.x, b.z));
  const gg = GP['garfield-park'], keep = GE.keep_d2, [j0, j1] = keep.larkin.j, larkin = keep.larkin.outline;
  // ----- what goes: the vacated phases' houses, the old inner tracts but Larkin Avenue's blocks, and a few roadside shops of D3 that move to the new strips
  const vac = GE.vacated_phases, ofVac = (id) => vac.some((v) => id.startsWith(v + '-'));
  const gone = new Set();
  for (const b of B) {
    if (b.district === 'D3' && b.st && ofVac(b.st.id)) gone.add(b);
    if (b.district === 'D2' && b.landmark_id !== 'd2-airfield' && !keep.pieces.some((id) => GP[id].piece.neighbourhood === b.neighbourhood)) { const [i, j] = gg.cellOf(b.x, b.z); if (b.neighbourhood !== 'Garfield Park' || i < 0 || i >= gg.nx || j < j0 || j > j1) gone.add(b); }
    if (b.kind === 'group_home' && b.district === 'D2') gone.add(b);
  }
  const bays = GE.tracts.reduce((a, t) => a + (t.strip ? t.strip.bays : 0), 0);
  { const have = {}, need = SPEC.addressing.place_families.by_district.D3; for (const b of B) if (b.district === 'D3' && b.use === 'place' && b.family === 'shop') have[b.neighbourhood] = (have[b.neighbourhood] || 0) + 1;
    let left = bays;
    for (let k = B.length - 1; k >= 0 && left > 0; k--) { const b = B[k]; if (b.district !== 'D3' || b.use !== 'place' || b.family !== 'shop' || b.landmark_id || b.kind === 'bigbox' || have[b.neighbourhood] <= ((need[b.neighbourhood] || {}).shop || 0)) continue; gone.add(b); have[b.neighbourhood]--; left--; }
    if (left) throw new Error('not enough roadside shops to move: ' + left); }
  const freed = [...gone].filter((b) => b.district === 'D3' && b.use === 'home').length;
  for (let k = B.length - 1; k >= 0; k--) if (gone.has(B[k])) B.splice(k, 1);
  for (const [k, l] of BH) BH.set(k, l.filter((b) => !gone.has(b)));
  { const ids = new Set([...gone].map((b) => b.building_id)); for (const L of LM.values()) L.building_ids = L.building_ids.filter((i) => !ids.has(i)); }
  const dropRoads = (f) => { const tags = new Set(); for (let k = ROADS.length - 1; k >= 0; k--) if (f(ROADS[k])) { tags.add('road:' + ROADS[k].road_id); const st = STREETS.get(ROADS[k].street_id); st.runs = 0; st.drawn = false; ROADS.splice(k, 1); } OBST.remove((t) => tags.has(t)); };
  dropRoads((r) => ofVac(r.street_id));
  const oldPieces = PIECES.filter((p) => !keep.pieces.includes(p.id));
  OBST.remove((t) => oldPieces.some((p) => t === 'grid:D2:' + p.id));
  gg.blocks = gg.blocks.filter((bl) => bl.j >= j0 && bl.j <= j1); gg.cell = new Map(gg.blocks.map((bl) => [bl.i + ',' + bl.j, bl])); gg.box = outBox([larkin]); gridLines(gg);
  GRIDS = GRIDS.filter((G) => !G.piece || G === gg || keep.pieces.includes(G.pid));
  // ----- the new ground: outlines and neighbourhoods
  OUT.D2 = [...GE.inner.map((p) => p.outline), larkin, ...keep.pieces.map((id) => GP[id].piece.outline), ...GE.apartment_sites.map((a) => a.outline), AIRBOX];
  OUT.D3.push(...GE.tracts.map((t) => t.outline)); buildOutBoxes();
  { const polys = {}; const put = (nb, p) => (polys[nb] = polys[nb] || []).push(rpoly(p));
    for (const p of GE.inner) { put(p.neighbourhood, p.outline); if (p.neighbourhood === 'Garfield Park' && polys['Garfield Park'].length === 2) put('Garfield Park', larkin); }
    for (const id of keep.pieces) put(GP[id].piece.neighbourhood, GP[id].piece.outline); put('Airport Road', AIRBOX);
    for (const a of GE.apartment_sites) put(a.neighbourhood, a.outline);
    for (const n of NBLIST) if (n.district === 'D2') { n.outline = polys[n.name]; NB.D2.find((q) => q.name === n.name).boxes = outBox(n.outline); }
    const at = NBLIST.findIndex((n) => n.district === 'D4');
    GE.tracts.forEach((t, k) => { const outline = [rpoly(t.outline)]; NBLIST.splice(at + k, 0, { district: 'D3', name: t.neighbourhood, outline }); NB.D3.push({ name: t.neighbourhood, boxes: outBox(outline) }); }); }
  // the section roads again, cut at the new outlines; along a tract's edge the mile road is a D3 arterial
  { const sec = new Set([...SECLINES.map((s) => s.st.id), ...ROADS.filter((r) => r.kind === 'arterial').map((r) => r.street_id)]); dropRoads((r) => sec.has(r.street_id)); }
  SECLINES = []; defineSectionRoads();
  FEEDERS = [...FEEDERS.filter((f) => f.st.kind !== 'arterial'), ...ROADS.filter((r) => r.district === 'D3' && r.kind === 'arterial').map((r) => ({ pts: r.pts, st: STREETS.get(r.street_id) }))];
  for (const b of B) if (b.district === 'D6' && !inDist('D6', b.x, b.z)) throw new Error('a D6 building stands in a new tract: ' + b.building_id);
  buildInner(gg);
  buildTracts(freed);
}
// a street of one inner tract ends short of a lot the tract beside it has already built on
function inBuilding(x, z, pid) {
  const i = Math.floor(x / BHC), j = Math.floor(z / BHC);
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const q of BH.get(bhk(a, b)) || []) if (q.district === 'D2' && q.st && !q.st.id.startsWith('D2-' + pid) && hyp(q.x - x, q.z - z) < hyp(q.w, q.d) / 2 + 7) return true;
  return false;
}
function buildInner(gg) {
  const did = 'D2', q = NEED.D2, R = mulberry(0x3D2A65), name = 'Kettle Creek Mobile Home Community';
  const GI = {};
  for (const pc of GE.inner) {
    const box = outBox([pc.outline]), open = (x, z) => inPolys(box, x, z) && ROADHARD.dist(x, z, 120) > 6 && !pip(x, z, FLOOD) && !pip(x, z, AIRBOX);
    const edge = (x, z, wide) => (inPolys(box, x, z) || distPoly(x, z, pc.outline) <= 12) && ROADHARD.dist(x, z, 120) > 9 && !pip(x, z, FLOOD) && (wide || CREEKIDX.dist(x, z, 60) > 4) && !pip(x, z, larkinIn) && !inBuilding(x, z, pc.id);
    const larkinIn = GE.keep_d2.larkin.outline;
    const G = makeGrid(did, pc.form, { artI: pred('i', pc.form.art_i), artJ: pred('j', pc.form.art_j) }, (x, z, g, i, j) => {
      let n = 0; for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) { const [px, pz] = g.W(lerp(g.U(i), g.U(i + 1), (a + 0.5) / 6), lerp(g.V(j), g.V(j + 1), (b + 0.5) / 4)); if (open(px, pz)) n++; }
      return n >= 6; }, pc.id);
    G.piece = pc; G.box = box;
    G.clip = (pts, wide) => { // the parts of a street that lie on open ground
      const out = []; let run = null;
      for (let k = 1; k < pts.length; k++) { const [ax, az] = pts[k - 1], [bx, bz] = pts[k], n = Math.max(1, Math.ceil(hyp(bx - ax, bz - az) / 6));
        for (let m = k === 1 ? 0 : 1; m <= n; m++) { const p = [lerp(ax, bx, m / n), lerp(az, bz, m / n)]; if (edge(p[0], p[1], wide)) { if (!run) out.push(run = []); if (run.length > 1 && m > 1) run[run.length - 1] = p; else run.push(p); } else run = null; } }
      return out.filter((r) => r.length > 1 && plen(r) >= 40);
    };
    for (const bl of G.blocks) { bl.nb = pc.neighbourhood; bl.far = bl.x * pc.fill[0] + bl.z * pc.fill[1]; } // homes fill the tract in this direction, so a tract that isn't full ends on a street
    GI[pc.id] = G; GRIDS.splice(GRIDS.indexOf(gg), 0, G); defineGridStreets(G); gridLines(G);
  }
  const all = { d: did, blocks: GE.inner.flatMap((p) => GI[p.id].blocks) }, o = (rw, extra) => ({ district: did, cell: [rw.i, rw.j], st: rw.G.stOf(rw), ry: rw.ry, ...extra });
  // what the inner suburbs still need: the spec's demand less what stands
  const homes = (c) => B.reduce((a, b) => a + (b.district === did && b.use === 'home' && b.tenure_class === c ? b.units.length : 0), 0);
  q.apt = APTQ.D2 - homes('apartment'); q.house = HHS.D2 - APTQ.D2 - homes('house');
  { const by = SPEC.addressing.place_families.by_district.D2; BANK.D2 = { named: {}, star: { ...by['*'] } }; for (const [nb, c] of Object.entries(by)) if (nb !== '*') BANK.D2.named[nb] = { ...c };
    for (const b of B) if (b.district === did && b.use === 'place') credit(did, b.neighbourhood, b.family); }
  // the garden apartments beyond the interstate
  for (const a of GE.apartment_sites) { const before = q.apt; gardenSite(a.id, Math.ceil(a.units / 24), { name: a.name, poly: a.outline }); if (before - q.apt < a.units) throw new Error(a.name + ' short'); }
  { // Maple Glen, on an avenue of the tract south of the spur
    const rows = GI['garfield-south'].blocks.flatMap((bl) => bl.rows).filter((r) => r.art && r.len > 120); let k = 0;
    for (const rw of rows) { if (k === 2) break; if (rowLot(rw, [0.5, 0.35, 0.65], 14, o(rw, { kind: 'nursing_home', model: 'nursing_home', use: 'gq', tenure_class: 'gq', facility: 'Maple Glen Nursing & Rehabilitation', units: labels('Room', 90, k * 90 + 1), landmark_id: 'd2-maple-glen', org_ids: ['O0557'], w: 52, d: 24, h: 8 }), { soft: true })) k++; }
    if (k < 2) throw new Error('maple glen'); }
  { // the mobile home community, by the creek's east bank
    const kc = CREEKS.find((c) => c.id === 'kettle-creek').pts;
    const rs = GI['kettle-creek'].blocks.flatMap((bl) => bl.rows).filter((rw) => !rw.art).map((rw) => { const [x, z] = rw.put(rw.uMid, 8), n = nearestOnLine(kc, x, z); return { rw, d: n.d, east: x > n.x }; }).filter((e) => e.east).sort((a, b) => a.d - b.d || a.rw.j - b.rw.j || a.rw.i - b.rw.i).map((e) => e.rw);
    let office = null; for (const rw of rs) { office = rowLot(rw, [0.5, 0.4, 0.6, 0.3, 0.7], 8, o(rw, { kind: 'office', model: 'office', use: 'landmark', org_ids: ['O1179'], landmark_id: 'd2-kettle-creek-mhc', w: 14, d: 10, h: 4 }), { soft: true }); if (office) break; } must(office, 'mhc office');
    let pads = 0; for (const rw of rs) { if (pads >= 120) break; along(rw, 0, () => 9, (u) => { if (pads >= 120) return 'stop'; const b = bAt(rw, u, 5 + 8.5, { kind: 'pad', model: 'mobile', use: 'home', tenure_class: 'pad', units: [''], park: name, w: 4.4, d: 17, h: 3 }); if (b) pads++; return !!b; }); }
    if (pads !== 120) throw new Error('Kettle Creek pads ' + pads); q.house -= 120; }
  groupHomes(all, R, did, 'D2 group homes', 4, 10);
  { // the Medianville Works, in the corner between the rail and Brannock Run
    const WORKS = LM.get('d2-medianville-works-site').spec.at.xz, near = (r) => hyp(r.blk.x - WORKS[0], r.blk.z - WORKS[1]), rows = GI['garfield-north'].blocks.flatMap((bl) => bl.rows).sort((a, b) => near(a) - near(b) || a.j - b.j || a.i - b.i);
    packWarehouses(all, R, rows, Math.min(BANK.D2.star.industrial, 48), { landmark_id: 'd2-medianville-works-site' }); }
  gridPlacePass(all, R, {});
  // homes: each tract its share
  const style = { lotW: 18, blockKey: (bl) => bl.far, kind: 'house', hw: [8.5, 3], hd: [9, 3], h1: 3.4, h2: 6, two: 0.5, setback: 6, model: (R2, two) => (R2() < 0.04 ? 'infill' : pk(two ? ['two', 'cape', 'split'] : ['ranch', 'cape', 'split', 'ranch'], R2)) };
  const want = GE.inner.map((p) => p.homes), total = want.reduce((a, b) => a + b, 0), all0 = q.house + q.apt; let aptLeft = q.apt, left = all0; const houseAll = q.house; let housesDone = 0;
  GE.inner.forEach((pc, k) => {
    const share = k === GE.inner.length - 1 ? left : Math.min(left, Math.round(all0 * want[k] / total)), apt = k === GE.inner.length - 1 ? Math.max(0, aptLeft) : Math.min(aptLeft, Math.round(share * aptLeft / left));
    q.apt = apt; q.house = share - apt; const h0 = q.house;
    fillSuburb({ ...GI[pc.id], d: did }, R, { ...style, lotW: pc.lot_m }); // an apartment building may pass its share by a few units
    console.log(`  ${pc.id}: ${apt - q.apt} apartments and ${h0 - q.house} houses${q.house > 0 ? ', ' + q.house + ' houses short' : ''}`);
    aptLeft -= apt - q.apt; housesDone += h0 - q.house; left = houseAll - housesDone + Math.max(0, aptLeft);
  });
  q.apt = Math.max(0, aptLeft); q.house = houseAll - housesDone;
  if (q.apt > 0 || q.house > 0) fillSuburb(all, R, style);
  if (q.apt > 0 || q.house > 0) throw new Error(`D2 short ${q.apt} apartments, ${q.house} houses`);
}
function buildTracts(freed) {
  const q = NEED.D3, state = { noAccess: [] }; let left = freed; D3R = mulberry(0x3D1A65);
  for (const t of GE.tracts) if (t.strip) { // a strip of shops across its parking lot from the mile road
    const s = t.strip, [ax, az] = s.along, [nx, nz] = s.out, st = STREETS.get('D3-a' + s.road);
    for (let k = 0; k < s.bays; k++) must(tryAdd({ district: 'D3', use: 'place', family: 'shop', kind: 'strip_bay', model: 'strip', era_kit: 'growth', x: s.at[0] + ax * k * 12.6, z: s.at[1] + az * k * 12.6, ry: Math.atan2(nx, nz), w: 12.6, d: 18, h: 5.2, st }), t.id + ' strip');
  }
  const phases = GE.tracts.flatMap((t) => t.phases); let total = phases.reduce((a, p) => a + p.homes, 0);
  phases.forEach((ph, k) => {
    const share = Math.min(left, Math.round(left * ph.homes / total)); total -= ph.homes; q.house = share; // a phase that comes up short leaves the rest to the next ones
    if (ph.form === 'townhouses') buildTownhouses(ph, 1000 + k); else buildPhase(ph, 1000 + k, state);
    console.log(`  ${ph.name}: ${share - q.house} homes${q.house > 0 ? ' of ' + share : ''}`); left -= share - q.house;
  });
  if (state.noAccess.length) console.log('  growth-era phases without an access road: ' + state.noAccess.join(' '));
  if (left > 0) throw new Error('growth-era homes short: ' + left); q.house = 0;
}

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
  const cen = (p) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
  if (poly) return cen(poly);
  if (at.line) return [(at.line[0][0] + at.line[1][0]) / 2, (at.line[0][1] + at.line[1][1]) / 2];
  if (at.phase || at.phases) { const ph = D3F.phases.find((p) => p.id === (at.phase || 'd3-fox-hollow')); return cen(ph.outline); }
  if (at.site) return cen(SITES[at.site].poly);
  if (at.farms) return cen(FARMRECTS.find((f) => f.id === at.farms[0]).outline);
  if (at.buffer) { const k = I_SPUR.findIndex((p) => p[0] < 3200 && p[1] < 1400); return I_SPUR[Math.max(0, k)]; }
  const m = /D(\d) block i(\d+) j(\d+)/.exec(at.grid || '');
  if (m && GR['D' + m[1]]) { const g = GR['D' + m[1]]; return g.centre(+m[2], +m[3]); }
  const r = /D(\d) blocks i(\d+)(?:–(\d+))? j(\d+)(?:–(\d+))?/.exec(at.grid || '');
  if (r && GR['D' + r[1]]) { const g = GR['D' + r[1]]; return g.centre(Math.round((+r[2] + +(r[3] || r[2])) / 2), Math.round((+r[4] + +(r[5] || r[4])) / 2)); }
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
  // the crops are drawn over plan-v2's town, so a field plan-v3 leaves alone keeps its crop; then the ground the new tracts took is cut out,
  // and the ground they gave back is sown
  const NOW = new Set(), GR2 = mulberry(1965); for (const b of B) if (b.district !== 'D6') NOW.add(key(b.x, b.z));
  for (const k of V2TOWN) URBC.add(k);
  const FR = mulberry(17), crops = ['pasture', 'corn', 'soy', 'fallow', 'stubble', 'wheat', 'hay'], fields = [], woods = [];
  for (let x = BOX.x0; x < BOX.x1; x += SEC / 2) for (let z = BOX.z0; z < BOX.z1; z += SEC / 2) {
    const cx = x + SEC / 4, cz = z + SEC / 4; let urban = false;
    for (let i = -2; i <= 2 && !urban; i++) for (let j = -2; j <= 2; j++) if (URBC.has(key(cx + i * UC, cz + j * UC))) { urban = true; break; }
    let now = false; for (let i = -2; i <= 2 && !now; i++) for (let j = -2; j <= 2; j++) if (NOW.has(key(cx + i * UC, cz + j * UC))) { now = true; break; }
    if (RIVERIDX.dist(cx, cz, 400) < 120) continue;
    if (urban) { if (!now) fields.push({ x: r1(cx), z: r1(cz), w: r1(SEC / 2 - 24), d: r1(SEC / 2 - 24), crop: crops[Math.floor(GR2() * crops.length)] }); continue; }
    const r = FR(); if (r < 0.08) { if (!now) woods.push({ x: r1(cx), z: r1(cz), r: 300 }); continue; }
    const crop = crops[Math.floor(FR() * crops.length)]; if (now) continue;
    fields.push({ x: r1(cx), z: r1(cz), w: r1(SEC / 2 - 24), d: r1(SEC / 2 - 24), crop });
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
function cellFor(b) {
  const G = b.district === 'D2' ? GRIDS.find((g) => g.piece && inPolys(g.box, b.x, b.z)) : GR[b.district];
  if (G) { const [i, j] = G.cellOf(b.x, b.z); return G.cell.has(i + ',' + j) ? [i, j] : undefined; }
  return undefined;
}
function buildingLine(b) { const o = {}; for (const k of BUILDING_KEYS) if (b[k] !== undefined) o[k] = k === 'org_ids' ? b[k].slice().sort() : b[k]; return JSON.stringify(o); }
const arr = (a) => '[\n' + a.map((x) => JSON.stringify(x)).join(',\n') + '\n]';
function writeFile(rel, data) { const p = path.join(OUTDIR, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); return Buffer.byteLength(data); }
const sha = (s) => createHash('sha256').update(s).digest('hex');

// ================= one road network (the viewer's router must reach every street) =================
// A phase's separate streets, a tract grid cut by a creek or Northside's grid cut off by spec-v2's river margin leave islands the
// viewer's router (city/route.js: crossings, ends within 1 m, ends within 45 m) can't reach. Once every building stands, each island
// gets one short connector, a piece of one of its own streets: a dead end carried straight on, or the shortest link, to the
// largest piece. A connector never touches a building, the interstate, a ramp or the Parkway, a runway or a keep-out (floodplain,
// reservoir, interchange); it may cross a creek (a culvert), and the Ash River only from Downtown's grid (as plan-v1's bridges did).
// No random draws: the buildings and everything numbered from them are unchanged.
const LIMITED = new Set(['interstate', 'spur', 'ramp', 'toll']);
// what a connector needs to know of the drawn roads: the segments near a box, a segment's road, and whether a link p -> q may be drawn
// under: the raised highways a link may pass beneath (streets have always run under the spur's deck; nothing goes under a ramp or the Parkway)
function linkTools(R, maxLen, under = '') {
  const S = R._seg;
  const segsNear = (x0, z0, x1, z1) => { const out = []; const C = 200; const seen = new Set();
    for (let i = Math.floor(Math.min(x0, x1) / C); i <= Math.floor(Math.max(x0, x1) / C); i++) for (let j = Math.floor(Math.min(z0, z1) / C); j <= Math.floor(Math.max(z0, z1) / C); j++) { const l = R._grid.get(R._ck(i, j)); if (l) for (const s of l) if (!seen.has(s)) { seen.add(s); out.push(s); } }
    return out; };
  const roadOf = (s) => ROADS[S.RD[s]];
  const ok = (p, q, fromRoad) => { // the connector p -> q: clear of buildings, limited-access roads, keep-outs; water only as allowed
    const L = hyp(q[0] - p[0], q[1] - p[1]); if (L < 1 || L > maxLen) return false;
    for (const s of segsNear(p[0] - 5, p[1] - 5, q[0] + 5, q[1] + 5)) { const r = roadOf(s); if (LIMITED.has(r.kind) && r.kind !== under && segsCross(p, q, [S.X0[s], S.Z0[s]], [S.X1[s], S.Z1[s]])) return false; }
    const half = under ? Math.max(6.5, fromRoad.half_width) : 6.5, x0 = Math.min(p[0], q[0]) - 40, x1 = Math.max(p[0], q[0]) + 40, z0 = Math.min(p[1], q[1]) - 40, z1 = Math.max(p[1], q[1]) + 40;
    for (let i = Math.floor(x0 / BHC); i <= Math.floor(x1 / BHC); i++) for (let j = Math.floor(z0 / BHC); j <= Math.floor(z1 / BHC); j++) { const l = BH.get(bhk(i, j)); if (l) for (const b of l) if (b._poly && segPolyDist(p[0], p[1], q[0], q[1], b._poly) < half) return false; }
    let river = 0, creek = 0; const n = Math.max(2, Math.ceil(L / 4));
    for (let k = 0; k <= n; k++) {
      const x = lerp(p[0], q[0], k / n), z = lerp(p[1], q[1], k / n);
      for (const poly of KEEPOUT) if (pip(x, z, poly)) return false;
      for (const s of OBST.near(x - 70, z - 70, x + 70, z + 70)) {
        if (ptSeg(x, z, s.ax, s.az, s.bx, s.bz) >= s.half) continue;
        if (s.tag === 'runway') return false;
        if (s.tag === 'water:ash-river') river += L / n; else if (s.tag.startsWith('water:')) creek += L / n;
      }
    }
    if (river > 0 && !(fromRoad.district === 'D1' && river <= 160)) return false;
    return creek <= 40;
  };
  return { segsNear, roadOf, ok };
}
async function connectIslands() {
  const { Router } = createRequire(import.meta.url)(path.join(ROOT, 'city', 'route.js'));
  let MAXLEN = 320; const added = [];
  for (let round = 0; round < 400; round++) { // one island joins per round; the bound only stops a connector the router won't take
    const R = new Router(ROADS); await R.build(1e9, () => Promise.resolve());
    const g = R.g, S = R._seg, nseg = S.N, segComp = new Int32Array(nseg).fill(-1);
    for (let e = 0; e < g.E; e++) if (g.seg[e] >= 0) segComp[g.seg[e]] = g.comp[g.from[e]];
    const size = new Map(); for (let i = 0; i < g.V; i++) size.set(g.comp[i], (size.get(g.comp[i]) || 0) + 1);
    const main = [...size].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
    if (size.size === 1) break;
    const { segsNear, roadOf, ok } = linkTools(R, MAXLEN);
    const target = (s) => segComp[s] === main && !LIMITED.has(roadOf(s).kind);
    const islands = [...size.keys()].filter((c) => c !== main).sort((a, b) => size.get(b) - size.get(a) || a - b);
    let joined = 0;
    for (const c of islands) {
      let best = null;
      for (let i = 0; i < g.V; i++) {
        if (g.comp[i] !== c) continue;
        const x = g.nx[i], z = g.nz[i], deg = g.deg[i + 1] - g.deg[i];
        const e0 = g.adj[g.deg[i]], s0 = g.seg[e0]; if (s0 < 0) continue; const from = roadOf(s0);
        if (LIMITED.has(from.kind)) continue;
        const cand = [];
        if (deg === 1) { // carried straight on
          const o = g.from[e0] === i ? g.to[e0] : g.from[e0], dl = hyp(x - g.nx[o], z - g.nz[o]) || 1, ux = (x - g.nx[o]) / dl, uz = (z - g.nz[o]) / dl;
          let tb = 1e9; for (const s of segsNear(x, z, x + ux * MAXLEN, z + uz * MAXLEN)) { if (!target(s)) continue;
            const ax = S.X0[s], az = S.Z0[s], fx = S.X1[s] - ax, fz = S.Z1[s] - az, den = ux * fz - uz * fx; if (Math.abs(den) < 1e-9) continue;
            const t = ((ax - x) * fz - (az - z) * fx) / den, u = ((ax - x) * uz - (az - z) * ux) / den; if (t > 0.5 && t < tb && u >= 0 && u <= 1) tb = t; }
          if (tb <= MAXLEN) cand.push({ q: [x + ux * tb, z + uz * tb], L: tb * 0.8 }); // a street carried on is preferred
        }
        const near = new Map(); // the nearest point on each road within reach (not only the nearest road: that one may be walled off by houses)
        for (const s of segsNear(x - MAXLEN, z - MAXLEN, x + MAXLEN, z + MAXLEN)) { if (!target(s)) continue; const ax = S.X0[s], az = S.Z0[s], bx = S.X1[s], bz = S.Z1[s], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
          const t = L2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)) : 0, qx = ax + dx * t, qz = az + dz * t, d = hyp(x - qx, z - qz), k = S.RD[s], o = near.get(k);
          if (d <= MAXLEN && (!o || d < o.L)) near.set(k, { q: [qx, qz], L: d }); }
        cand.push(...near.values());
        cand.sort((a, b) => a.L - b.L || a.q[0] - b.q[0] || a.q[1] - b.q[1]);
        for (const k of cand) { if (best && k.L >= best.L - 1e-9) break; if (ok([x, z], k.q, from)) { best = { ...k, p: [x, z], from }; break; } }
      }
      if (!best) continue;
      const st = STREETS.get(best.from.street_id);
      const road = addRoad(st, [best.p, best.q], {}, true); added.push(road); joined++;
      break; // one at a time: the next island may reach the network through this one
    }
    if (!joined && MAXLEN < 700) { MAXLEN += 190; continue; } // a street whose neighbours were given up reaches further
    if (!joined) { console.log(`  road islands left unconnected: ${islands.length} (${islands.map((c) => { const e = segComp.indexOf(c), r = e < 0 ? null : roadOf(e); return size.get(c) + ' nodes' + (r ? ' by ' + r.name + ' at ' + r.pts[0] : ''); }).join('; ')})`); break; }
  }
  console.log(`  connectors: ${added.length} (${added.map((r) => r.name).join('; ')})`);
}

// ================= main roads that stop short =================
// A main road that ends within NEAR metres of a street it should meet left a gap the router could not cross (it only bridges separate pieces), so
// Downtown to Garfield Park, 1.5 miles apart, was a 7.5 mile drive. Each such end is carried on to that street: straight on if it can be, else by the
// shortest clear link, by the same rules as the connectors above. An end whose street is already a short drive away is left alone.
// The spur stands on a deck, so an avenue it cut off may pass under it: the inner suburbs are one place either side of it.
const NEAR = 130, MAIN_KINDS = new Set(['section', 'county', 'state', 'route', 'avenue', 'arterial', 'boulevard']);
// A second pass reaches further (FAR) for the few ends that leave whole neighborhoods apart: only where the way round is over DETOUR metres.
const FAR = 420, DETOUR = 6000;
async function joinShortEnds(REACH = NEAR, least = 0) {
  const { Router } = createRequire(import.meta.url)(path.join(ROOT, 'city', 'route.js'));
  const added = [], blocked = new Set();
  for (let round = 0; round < 60; round++) { // a join can shorten the way round for the next one, so each round looks again
    const R = new Router(ROADS); await R.build(1e9, () => Promise.resolve());
    const g = R.g, S = R._seg, { segsNear, roadOf, ok } = linkTools(R, REACH, 'spur'), links = [];
    for (let i = 0; i < g.V; i++) {
      // a dead end; on the second pass also a main road's own last corner, where only a side street goes on
      const mains = []; for (let k = g.deg[i]; k < g.deg[i + 1]; k++) { const e2 = g.adj[k]; if (g.seg[e2] >= 0 && MAIN_KINDS.has(roadOf(g.seg[e2]).kind)) mains.push(e2); }
      if (mains.length !== 1 || (!least && g.deg[i + 1] - g.deg[i] !== 1)) continue;
      const e = mains[0], from = roadOf(g.seg[e]);
      const x = g.nx[i], z = g.nz[i], o = g.from[e] === i ? g.to[e] : g.from[e], dl = hyp(x - g.nx[o], z - g.nz[o]) || 1, ux = (x - g.nx[o]) / dl, uz = (z - g.nz[o]) / dl;
      const cand = [];
      for (const s of segsNear(x - REACH, z - REACH, x + REACH, z + REACH)) {
        const r = roadOf(s); if (r.street_id === from.street_id || LIMITED.has(r.kind)) continue;
        const ax = S.X0[s], az = S.Z0[s], fx = S.X1[s] - ax, fz = S.Z1[s] - az, L2 = fx * fx + fz * fz, den = ux * fz - uz * fx;
        if (Math.abs(den) > 1e-9) { const t = ((ax - x) * fz - (az - z) * fx) / den, u = ((ax - x) * uz - (az - z) * ux) / den; if (t > 0 && t <= REACH && u >= 0 && u <= 1) cand.push({ q: [x + ux * t, z + uz * t], L: t, cost: t * 0.6 }); }
        const t = L2 ? Math.max(0, Math.min(1, ((x - ax) * fx + (z - az) * fz) / L2)) : 0, q = [ax + fx * t, az + fz * t], d = hyp(x - q[0], z - q[1]);
        if (d <= REACH) cand.push({ q, L: d, cost: d });
      }
      cand.sort((a, b) => a.cost - b.cost || a.q[0] - b.q[0] || a.q[1] - b.q[1]);
      let hit = null, shut = false;
      for (const k of cand) {
        const way = R._route(x, z, k.q[0], k.q[1]); if (!way) continue; // (the router finds no street piece at the very corner)
        if (way.len < Math.max(k.L * 4 + 60, least)) { if (least) continue; hit = null; shut = false; break; } // already a short drive
        if (ok([x, z], k.q, from)) { hit = k; break; } shut = true;
      }
      if (hit) links.push({ p: [x, z], q: hit.q, from, L: hit.L }); else if (shut) blocked.add(from.name + ' at ' + Math.round(x) + ', ' + Math.round(z));
    }
    if (!links.length) break;
    links.sort((a, b) => a.L - b.L || a.p[0] - b.p[0] || a.p[1] - b.p[1]);
    const used = []; // one join a round near any spot, so two ends that face each other are not joined twice (the second pass: one at a time, the shortest first, since each can spare many others)
    for (const k of links) { if (least && used.length) break; if (used.some((u) => hyp(u[0] - k.p[0], u[1] - k.p[1]) < REACH * 2)) continue; used.push(k.p); added.push(addRoad(STREETS.get(k.from.street_id), [k.p, k.q], {}, true)); }
  }
  console.log(`  main roads carried on to the street they stop short of (within ${REACH} m): ${added.length} (${added.map((r) => r.name).join('; ')})`);
  if (blocked.size) console.log(`  left short, something stands in the way: ${[...blocked].join('; ')}`);
}

const FLOOD_ID = 'brannock-run-floodplain';
async function main() {
  for (const G of GRIDS) defineGridStreets(G);
  defineSectionRoads();
  defineBoulevardsAndRamps();
  buildD1(); buildD2(); buildD3(); buildD4(); buildD5(); buildD6();
  growthEra();
  for (const G of GRIDS) drawGridRoads(G);
  await connectIslands();
  await joinShortEnds();
  await joinShortEnds(FAR, DETOUR);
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
  // ----- far.json: every building as Full scale draws it from a distance (tools/far_city.mjs)
  const ftext = farText(PLAN_VERSION, [...chunks.keys()].sort().map((k) => chunks.get(k)));
  files.push({ path: FAR_FILE, bytes: writeFile(FAR_FILE, ftext), sha256: sha(ftext) });
  // ----- county.json
  const { fields, woods } = fieldsAndWoods();
  const tv = TOLLPLAZA.v;
  const county = {
    plan_version: PLAN_VERSION, spec_version: SPEC.version, scale_note: SPEC.scale.label || 'Distances not to scale',
    bounds: { x0: BOX.x0, x1: BOX.x1, z0: BOX.z0, z1: BOX.z1 },
    water: [{ id: 'ash-river', name: 'Ash River', kind: 'river', half_width: 60, pts: RIVER },
      ...CREEKS.map((c) => ({ id: c.id, name: c.name, kind: 'creek', half_width: c.half, greenbelt_m: c.belt, pts: c.pts })),
      { id: 'weller-reservoir', name: GEO['weller-reservoir'].name, kind: 'reservoir', half_width: 0, polygon: RESERVOIR, pts: [...RESERVOIR, RESERVOIR[0]] }],
    floodplains: [{ id: FLOOD_ID, name: GEO[FLOOD_ID].name, polygon: FLOOD }],
    terrain: { ...(({ id, kind, ...t }) => t)(GEO['terrain']), north_bluff_pts: BLUFF },
    parks: [{ id: 'ash-river-park', name: 'Ash River Park', polygon: PARK }],
    rail: [{ id: 'freight-rail', name: 'Freight main line', kind: 'rail', half_width: 9, pts: RAIL }, { id: 'old-rail-bed', name: 'Old rail bed (Dunmore branch)', kind: 'railbed', half_width: 7, pts: RAILBED }],
    roads: ROADS.slice().sort((a, b) => (a.road_id < b.road_id ? -1 : 1)),
    toll_plaza: { road_id: tv.road_id, x: tv.x, z: tv.z, travel_dir: tv.travel_dir, lanes: tv.lanes, booths: tv.booths, canopy: tv.canopy, building_id: TOLLPLAZA.building.building_id },
    airfield: { runway: { ends: AF.runway.ends, width: AF.runway.width_m }, terminal_building_id: AIRPORT.terminal.building_id, hangar_building_ids: AIRPORT.hangars.map((h) => h.building_id).sort(), road_id: AIRPORT.road.road_id },
    districts: DISTRICTS.map((d) => ({ id: d, name: SPEC.districts[d].name, outline: OUT[d], ...(d === 'D6' ? { minus: ['D1', 'D2', 'D3', 'D4', 'D5'] } : {}) })),
    neighbourhoods: NBLIST, landmarks: landmarkRecords(), fields, woodlots: woods,
    county_line: { x: SPEC.county_line.x, z0: SPEC.county_line.z[0], z1: SPEC.county_line.z[1], minimap_only: true },
  };
  const arrays = new Set(['water', 'floodplains', 'parks', 'rail', 'roads', 'districts', 'neighbourhoods', 'landmarks', 'fields', 'woodlots']);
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
await main();
