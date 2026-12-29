// ===== Full scale · the era kits, built from the plan's building records =====
// A port of the ideas in labs/era-kits/index.html, cut to what a 600 m view shows: each building's `era_kit`, `model` and
// `recipe` seed pick the walls, roof, porch, garage, yard and the little extras, deterministically (mulberry32, no
// Math.random). Parts go straight into merged arrays (Geo), one pair per 300 m chunk: solid parts, and flat ground
// details in layers painted in order (lawn, beds, paving, patios, parking, paint) so no flat overlap can flicker.
//
// The no-repeat rule: walls, roof and door colours step with the lot's place along its side of the street (its house
// number: neighbours are numbered two apart, spec section 8 rule 6), one colour per lot, so no two lots on the same side
// within two lots of each other share a recipe; the plan's own `model` supplies the form. A shift every 24 lots keeps
// numbers that jump at a block's end from lining up again, and the door also steps with the hundreds block. Neighbours
// are lots within two of each other and 120 m apart along the street (farmhouses miles apart are not). `sigOf(b)` gives
// the signature the tests count (tests/viewer/norepeat.test.cjs checks every street side in the county).

import { growthBuilding } from './fs-era-growth.js';
import { bareTree, isBare, evergreen } from './trees.js';

const TAU = Math.PI * 2;
export const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------- colour ----------
const RGB = new Map();
export const rgb = (h) => { let c = RGB.get(h); if (!c) { c = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; RGB.set(h, c); } return c; };
export const hexOf = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hexOf(x.map((v, i) => v + (y[i] - v) * t)); };
export const shade = (a, k) => hexOf(rgb(a).map((v) => v * k));
// the season (evergreen, muted: a fifth less saturation, a touch toward olive, 2% darker; greens only)
export function season(hx) {
  const [r, g, b] = rgb(hx).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (d < 0.04 || mx !== g) return hx;
  const lum = 0.3 * r + 0.59 * g + 0.11 * b, k = 0.8;
  return hexOf([(lum + (r - lum) * k) * 0.99 * 255 * 1.02, (lum + (g - lum) * k) * 0.98 * 255, (lum + (b - lum) * k) * 0.97 * 255]);
}

// ---------- geometry accumulator ----------
export class Geo {
  constructor() { this.pos = []; this.nrm = []; this.col = []; this.pk = []; this.idx = []; this.n = 0; this.lat = null; }
  vert(x, y, z, nx, ny, nz, c, k, ph) { this.pos.push(x, y, z); this.nrm.push(nx, ny, nz); this.col.push(c[0], c[1], c[2]); this.pk.push(k, ph); return this.n++; }
  // a quad p0 p1 p2 p3 around its outward normal (nx, ny, nz); the winding is fixed to match
  quad(p0, p1, p2, p3, n, c, k, ph = 128) {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2], bx = p3[0] - p0[0], by = p3[1] - p0[1], bz = p3[2] - p0[2];
    const gx = ay * bz - az * by, gy = az * bx - ax * bz, gz = ax * by - ay * bx;
    const f = gx * n[0] + gy * n[1] + gz * n[2] >= 0;
    const a = this.vert(p0[0], p0[1], p0[2], n[0], n[1], n[2], c, k, ph), b = this.vert(p1[0], p1[1], p1[2], n[0], n[1], n[2], c, k, ph), cc = this.vert(p2[0], p2[1], p2[2], n[0], n[1], n[2], c, k, ph), d = this.vert(p3[0], p3[1], p3[2], n[0], n[1], n[2], c, k, ph);
    if (f) this.idx.push(a, b, cc, a, cc, d); else this.idx.push(a, cc, b, a, d, cc);
  }
  tri(p0, p1, p2, n, c, k, ph = 128) {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2], bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
    const f = (ay * bz - az * by) * n[0] + (az * bx - ax * bz) * n[1] + (ax * by - ay * bx) * n[2] >= 0;
    const a = this.vert(p0[0], p0[1], p0[2], n[0], n[1], n[2], c, k, ph), b = this.vert(p1[0], p1[1], p1[2], n[0], n[1], n[2], c, k, ph), cc = this.vert(p2[0], p2[1], p2[2], n[0], n[1], n[2], c, k, ph);
    if (f) this.idx.push(a, b, cc); else this.idx.push(a, cc, b);
  }
  // a triangle with the normal taken from its own winding (for round things)
  tri3(p0, p1, p2, c, k, ph = 128) {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2], bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    const a = this.vert(p0[0], p0[1], p0[2], nx, ny, nz, c, k, ph), b = this.vert(p1[0], p1[1], p1[2], nx, ny, nz, c, k, ph), cc = this.vert(p2[0], p2[1], p2[2], nx, ny, nz, c, k, ph);
    this.idx.push(a, b, cc);
  }
  append(o) { // o: another Geo or packed arrays
    const base = this.n;
    for (let i = 0; i < o.pos.length; i++) this.pos.push(o.pos[i]);
    for (let i = 0; i < o.nrm.length; i++) this.nrm.push(o.nrm[i]);
    for (let i = 0; i < o.col.length; i++) this.col.push(o.col[i]);
    for (let i = 0; i < o.pk.length; i++) this.pk.push(o.pk[i]);
    for (let i = 0; i < o.idx.length; i++) this.idx.push(o.idx[i] + base);
    this.n += o.n;
  }
  get empty() { return this.n === 0; }
  // typed arrays ready for a BufferGeometry: Float32 position, Int8 normal, Uint8 colour, Uint8 (kind, random)
  pack() {
    const n = this.n, P = new Float32Array(this.pos), N = new Int8Array(n * 3), C = new Uint8Array(this.col), K = new Uint8Array(this.pk);
    for (let i = 0; i < n * 3; i++) N[i] = Math.round(this.nrm[i] * 127);
    const I = n > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx);
    return { pos: P, nrm: N, col: C, pk: K, idx: I, n };
  }
}

// ---------- a building's frame: local (u across the front, v front to back), world as the data record says ----------
// local (u, v) → world (x + u cos ry + v sin ry, z − u sin ry + v cos ry). The street is on the −v side.
// the plan's roads, for the driveways: PLAN.gap(b) is the distance (m) from a building's front face to the nearest road's paved edge, or null
// while the plan isn't loaded (fullscale.js sets it). Driveways and their cars then end at the street, not in it.
export const PLAN = { gap: null };
export function frameOf(b) { const c = Math.cos(b.ry), s = Math.sin(b.ry); return { x: b.x, z: b.z, c, s, ry: b.ry }; }
export const WU = (T, u, v, y) => [T.x + u * T.c + v * T.s, y, T.z - u * T.s + v * T.c];
export const NU = (T, nu, nv) => [nu * T.c + nv * T.s, 0, -nu * T.s + nv * T.c];

// a box in local frame: centre (cu, cv), base y0, size w (u) × d (v) × h; the top is `topC`/`topK` when given
export function box(g, T, cu, cv, y0, w, d, h, c, k, ph, o = {}) {
  const u0 = cu - w / 2, u1 = cu + w / 2, v0 = cv - d / 2, v1 = cv + d / 2, y1 = y0 + h;
  const A = WU(T, u0, v0, y0), B = WU(T, u1, v0, y0), C = WU(T, u1, v1, y0), D = WU(T, u0, v1, y0);
  const A2 = [A[0], y1, A[2]], B2 = [B[0], y1, B[2]], C2 = [C[0], y1, C[2]], D2 = [D[0], y1, D[2]];
  if (!o.noSides) {
    g.quad(A, B, B2, A2, NU(T, 0, -1), c, k, ph); g.quad(B, C, C2, B2, NU(T, 1, 0), c, k, ph);
    g.quad(C, D, D2, C2, NU(T, 0, 1), c, k, ph); g.quad(D, A, A2, D2, NU(T, -1, 0), c, k, ph);
  }
  if (!o.noTop) g.quad(A2, B2, C2, D2, [0, 1, 0], o.topC || c, o.topK ?? k, ph);
}
// a thin patch on the face of a mass (windows, doors, signs): face f front (−v), b back, l (−u), r (+u)
export function patch(g, T, M, face, u, y, w, h, off, c, k, ph) {
  let a, b2, n;
  if (face === 'f' || face === 'b') {
    const s = face === 'f' ? -1 : 1, v = M.cv + s * (M.d / 2 + off); n = NU(T, 0, s);
    a = WU(T, M.cu + u - w / 2, v, M.y0 + y); b2 = WU(T, M.cu + u + w / 2, v, M.y0 + y);
  } else {
    const s = face === 'l' ? -1 : 1, uu = M.cu + s * (M.w / 2 + off); n = NU(T, s, 0);
    a = WU(T, uu, M.cv + u - w / 2, M.y0 + y); b2 = WU(T, uu, M.cv + u + w / 2, M.y0 + y);
  }
  g.quad(a, b2, [b2[0], b2[1] + h, b2[2]], [a[0], a[1] + h, a[2]], n, c, k, ph);
}
// a window: a frame a hand wider, then the glass (kind 7, lit at night by its own random)
export function windowAt(g, T, M, face, u, y, w, h, H, R, o = {}) {
  if (g.rec) g.rec.push({ T, M, face, u, y, w, h, trim: o.trim || H.trim });
  patch(g, T, M, face, u, y - 0.07, w + 0.14, h + 0.14, 0.03, rgb(o.trim || H.trim), 0, 128);
  patch(g, T, M, face, u, y, w, h, 0.06, rgb(o.glass || H.glass || '#3d4e5c'), 7, Math.floor(R() * 255));
  if (o.shut && H.shut) for (const s of [-1, 1]) patch(g, T, M, face, u + s * (w / 2 + 0.07 + w * 0.2), y, w * 0.4, h, 0.05, rgb(H.shut), 0, 128);
  if (o.awn) patch(g, T, M, face, u, y + h + 0.02, w + 0.3, 0.25, 0.28, rgb(o.awn), 0, 128);
}
function windowRow(g, T, M, face, y, n, w, h, H, R, o = {}) {
  const L = (face === 'f' || face === 'b' ? M.w : M.d) - (o.margin ?? 1.2) * 2; if (L <= w || n < 1) return;
  const st = L / n;
  for (let k = 0; k < n; k++) { if (o.skip && o.skip.includes(k)) continue; windowAt(g, T, M, face, (o.u0 || 0) - L / 2 + st * (k + 0.5), y, w, h, H, R, o); }
}
function doorAt(g, T, M, face, u, H, w = 1, h = 2.1) {
  patch(g, T, M, face, u, 0, w + 0.24, h + 0.14, 0.03, rgb(H.trim), 0, 128);
  patch(g, T, M, face, u, 0, w, h, 0.06, rgb(H.door), 0, 128);
}

// roofs: ridge along u ('u') or along v ('v'); `ov` eave overhang. Gable ends are drawn in the wall colour.
export function gableRoof(g, T, cu, cv, y0, w, d, rise, rc, rk, ph, o = {}) {
  const ov = o.ov ?? 0.4, along = o.ridge || 'u', ec = o.endC || rc, ek = o.endK ?? 0;
  const W = w + ov * 2, D = d + ov * 2, u0 = cu - W / 2, u1 = cu + W / 2, v0 = cv - D / 2, v1 = cv + D / 2, y1 = y0 + rise;
  if (along === 'u') { // ridge runs along u: slopes face front (−v) and back (+v)
    const rv = cv, A = WU(T, u0, v0, y0), B = WU(T, u1, v0, y0), C = WU(T, u1, rv, y1), Dd = WU(T, u0, rv, y1);
    const E = WU(T, u1, v1, y0), F = WU(T, u0, v1, y0);
    const nf = norm([0, rise, -D / 2], T, 0, -1, rise, D / 2), nb = nrmSlope(T, 0, 1, rise, D / 2);
    g.quad(A, B, C, Dd, nrmSlope(T, 0, -1, rise, D / 2), rc, rk, ph); g.quad(F, E, C, Dd, nb, rc, rk, ph);
    if (!o.hip) { // gable ends
      const iu0 = cu - w / 2, iu1 = cu + w / 2, iv0 = cv - d / 2, iv1 = cv + d / 2;
      g.tri(WU(T, iu0, iv0, y0), WU(T, iu0, iv1, y0), WU(T, iu0, rv, y0 + rise * (w ? (d / 2) / (D / 2) : 1)), NU(T, -1, 0), ec, ek, ph);
      g.tri(WU(T, iu1, iv0, y0), WU(T, iu1, iv1, y0), WU(T, iu1, rv, y0 + rise * ((d / 2) / (D / 2))), NU(T, 1, 0), ec, ek, ph);
      g.tri(A, F, WU(T, u0, rv, y1), NU(T, -1, 0), rc, rk, ph); g.tri(B, E, WU(T, u1, rv, y1), NU(T, 1, 0), rc, rk, ph);
    }
  } else { // ridge along v: slopes face left (−u) and right (+u)
    const ru = cu, A = WU(T, u0, v0, y0), B = WU(T, u0, v1, y0), C = WU(T, ru, v1, y1), Dd = WU(T, ru, v0, y1);
    const E = WU(T, u1, v1, y0), F = WU(T, u1, v0, y0);
    g.quad(A, B, C, Dd, nrmSlope(T, -1, 0, rise, W / 2, true), rc, rk, ph); g.quad(F, E, C, Dd, nrmSlope(T, 1, 0, rise, W / 2, true), rc, rk, ph);
    const iu0 = cu - w / 2, iu1 = cu + w / 2, iv0 = cv - d / 2, iv1 = cv + d / 2, hr = rise * ((w / 2) / (W / 2));
    g.tri(WU(T, iu0, iv0, y0), WU(T, iu1, iv0, y0), WU(T, ru, iv0, y0 + hr), NU(T, 0, -1), ec, ek, ph);
    g.tri(WU(T, iu0, iv1, y0), WU(T, iu1, iv1, y0), WU(T, ru, iv1, y0 + hr), NU(T, 0, 1), ec, ek, ph);
    g.tri(A, F, WU(T, ru, v0, y1), NU(T, 0, -1), rc, rk, ph); g.tri(B, E, WU(T, ru, v1, y1), NU(T, 0, 1), rc, rk, ph);
  }
}
function norm() { return null; }
// the normal of a roof slope facing (nu, nv) that rises `rise` over `run`
export function nrmSlope(T, nu, nv, rise, run) { const L = Math.hypot(rise, run), s = run / L, up = rise / L; const n = NU(T, nu * s, nv * s); return [n[0], up, n[2]]; }
// hip roof (pyramid when square): four slopes up to a ridge `rl` long along its longer side
export function hipRoof(g, T, cu, cv, y0, w, d, rise, rc, rk, ph, ov = 0.4) {
  const W = w + ov * 2, D = d + ov * 2, y1 = y0 + rise, u0 = cu - W / 2, u1 = cu + W / 2, v0 = cv - D / 2, v1 = cv + D / 2;
  const half = Math.min(W, D) / 2, rl = Math.max(W, D) - Math.min(W, D);
  const alongU = W >= D, r0 = alongU ? [cu - rl / 2, cv] : [cu, cv - rl / 2], r1 = alongU ? [cu + rl / 2, cv] : [cu, cv + rl / 2];
  const A = WU(T, u0, v0, y0), B = WU(T, u1, v0, y0), C = WU(T, u1, v1, y0), Dd = WU(T, u0, v1, y0);
  const R0 = WU(T, r0[0], r0[1], y1), R1 = WU(T, r1[0], r1[1], y1);
  if (alongU) {
    g.quad(A, B, R1, R0, nrmSlope(T, 0, -1, rise, half), rc, rk, ph); g.quad(C, Dd, R0, R1, nrmSlope(T, 0, 1, rise, half), rc, rk, ph);
    g.tri(B, C, R1, nrmSlope(T, 1, 0, rise, half), rc, rk, ph); g.tri(Dd, A, R0, nrmSlope(T, -1, 0, rise, half), rc, rk, ph);
  } else {
    g.quad(B, C, R1, R0, nrmSlope(T, 1, 0, rise, half), rc, rk, ph); g.quad(Dd, A, R0, R1, nrmSlope(T, -1, 0, rise, half), rc, rk, ph);
    g.tri(A, B, R0, nrmSlope(T, 0, -1, rise, half), rc, rk, ph); g.tri(C, Dd, R1, nrmSlope(T, 0, 1, rise, half), rc, rk, ph);
  }
}
// a roof sloping down toward −v (the front) or +v: low edge at y0, high edge at y0 + rise
export function shedRoof(g, T, cu, cv, y0, w, d, rise, rc, rk, ph, toFront = true, ov = 0.3) {
  const u0 = cu - w / 2 - ov, u1 = cu + w / 2 + ov, v0 = cv - d / 2 - ov, v1 = cv + d / 2 + ov;
  const lo = toFront ? v0 : v1, hi = toFront ? v1 : v0, s = toFront ? -1 : 1;
  const A = WU(T, u0, lo, y0), B = WU(T, u1, lo, y0), C = WU(T, u1, hi, y0 + rise), Dd = WU(T, u0, hi, y0 + rise);
  g.quad(A, B, C, Dd, nrmSlope(T, 0, s, rise, d), rc, rk, ph);
  const n = NU(T, -1, 0), m = NU(T, 1, 0);
  g.tri(A, Dd, WU(T, u0, hi, y0), n, rc, rk, ph); g.tri(B, C, WU(T, u1, hi, y0), m, rc, rk, ph);
}
export function cyl(g, T, cu, cv, y0, r, h, c, k, ph, n = 8, topC) {
  const p = (i, y) => WU(T, cu + Math.cos((i / n) * TAU) * r, cv + Math.sin((i / n) * TAU) * r, y);
  for (let i = 0; i < n; i++) {
    const a = p(i, y0), b = p(i + 1, y0), a2 = p(i, y0 + h), b2 = p(i + 1, y0 + h), am = ((i + 0.5) / n) * TAU, nn = NU(T, Math.cos(am), Math.sin(am));
    g.quad(a, b, b2, a2, nn, c, k, ph);
  }
  const top = WU(T, cu, cv, y0 + h);
  for (let i = 0; i < n; i++) g.tri(p(i, y0 + h), p(i + 1, y0 + h), top, [0, 1, 0], topC || c, k, ph);
}
function cone(g, T, cu, cv, y0, r, h, c, k, ph, n = 8) {
  const apex = WU(T, cu, cv, y0 + h), p = (i) => WU(T, cu + Math.cos((i / n) * TAU) * r, cv + Math.sin((i / n) * TAU) * r, y0);
  for (let i = 0; i < n; i++) g.tri3(p(i), p(i + 1), apex, c, k, ph);
}
// a leafy lump (an octahedron cut once: 32 faces), scaled in y
function ball(g, T, cu, cv, y0, r, ry, c, ph) {
  const cx = WU(T, cu, cv, y0 + ry), top = [cx[0], cx[1] + ry, cx[2]], bot = [cx[0], cx[1] - ry * 0.7, cx[2]];
  const n = 8, ring = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + (ph % 7) * 0.2; ring.push([cx[0] + Math.cos(a) * r, cx[1] + Math.sin(i * 1.7 + ph) * ry * 0.1, cx[2] + Math.sin(a) * r]); }
  for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n]; g.tri3(a, b, top, c, 8, ph); g.tri3(b, a, bot, c, 8, ph); }
}

// ---------- palettes (the six kits; greens muted for the season) ----------
const KITS = {
  pelham: { brick: ['#9b5d44', '#a8674c', '#8d5a45', '#b0704f', '#7c4d3e', '#a07a5a', '#8a5a48', '#b3826a'], siding: ['#c9c2b0', '#b9b6a8', '#a9b0a8', '#c8b79c'], roof: ['#4a4a4f', '#55504d', '#3f4348', '#5a4f48'], trim: '#e8e2d4', door: ['#2f3e55', '#6b2f2f', '#2f4a3a', '#3b3b3f', '#7a5a2f'] },
  larkin: { siding: ['#d8cfb8', '#c7d0c0', '#b9c6d0', '#e0d6c0', '#c9b79c', '#a9b8a2', '#d6c5b1', '#e5e0d3'], brick: ['#9a5a45', '#8f5f4a', '#a96d52'], roof: ['#4a4a4f', '#5a4f48', '#6b6560', '#3f4348', '#59504a', '#4d5559'], trim: '#efece3', door: ['#7a2e2e', '#2f4a6a', '#2f5a3f', '#3a3a3f', '#8a6a2f', '#6a3a5a'] },
  fox: { siding: ['#cfc6b0', '#b8c0c8', '#c4b8a0', '#a9b3a0', '#d9d3c4', '#b2a58f', '#8f9aa6', '#c9a98a'], brick: ['#9a6a52', '#8a6b58'], roof: ['#4f4f55', '#5e544c', '#3f4348', '#66605a', '#4a4540', '#58606a'], trim: '#f1eee6', door: ['#2f3e55', '#6b2f2f', '#2f4a3a', '#3b3b3f', '#7a5a2f', '#1f6a6a'] },
  ashford: { siding: ['#a3875f', '#8f7a60', '#b09a76', '#7d6c58', '#9c8468', '#8a8f86', '#a49a86', '#8a7058'], brick: ['#8a4a3a', '#7a4034', '#935444'], roof: ['#5a504a', '#4a4540', '#665e56', '#3f3d3b', '#6a584a'], trim: '#d9d2c0', door: ['#4a3a2a', '#6b2f2f', '#2f4a3a', '#3b3b3f'] },
  dunmore: { siding: ['#e0d9c8', '#c9c0a8', '#b5a98a', '#a4b0a6', '#d4c0a0', '#bfcbd0', '#d9d3c4', '#c7b79a'], brick: ['#9a5a45', '#a96d52', '#8a5a48'], roof: ['#4a4a4f', '#5a4f48', '#6b6560', '#3f4348', '#59504a'], trim: '#f0ede4', door: ['#7a2e2e', '#2f4a6a', '#2f5a3f', '#3a3a3f'] },
  route9: { siding: ['#e4e0d4', '#d9d4c8', '#c9c2b0', '#b5a58a', '#a4b0a6', '#cfc4aa', '#d4d8d6'], brick: ['#8a5040'], roof: ['#5a5a5f', '#665e56', '#4a4a4f', '#7a3a2f', '#3f4348'], trim: '#f2efe6', door: ['#7a2e2e', '#2f4a6a', '#2f5a3f'] },
  growth: { siding: ['#7a5a3c', '#d8d2c0', '#9fae9c', '#b9c3cb', '#a08a68', '#e4dfd2', '#6f7f8c', '#c4b090'], brick: ['#8a4a36', '#9c6a4a', '#e2dccf', '#a07850'], roof: ['#4a4540', '#5a4f48', '#4a4a4f', '#665e56', '#3f4348', '#5c4a3c'], trim: '#efece3', door: ['#2f4a6a', '#8a2f2f', '#c08a2a', '#1f5a5a', '#3b3b3f'] },
};
const LAWN = ['#6c9a45', '#73a04a', '#679343', '#7a9a4c', '#748f48', '#8a9a58'].map(season);
// the lab's eight canopy greens, muted for the season (the base tree's palette below is lifted 35% to read in the old flat light)
const LAB_LEAF = ['#4f7f36', '#5a8a3c', '#476f33', '#62913f', '#3f6a32', '#6b8f3d', '#577a35', '#4a6d2c'].map((c) => rgb(season(c)));
const LEAF = ['#4f7a3a', '#5a823f', '#476f35', '#6a8a45', '#587a3f', '#7a8a4a'].map((c) => shade(season(c), 1.35));
const AWN = ['#8a3a30', '#2f5a45', '#2f4a6a', '#b5893a', '#5a3a5a', '#3a3a3f', '#a8554a'];
export const CARS = ['#b9bcc0', '#2a2d30', '#8a2f2f', '#2f4a6a', '#d9d6cf', '#4a5a4a', '#6a6d70', '#9a7a3a'];
const FIELD = { corn: '#9a9a52', soy: '#6f8f4a', wheat: '#b8a766', hay: '#9aa05a', fallow: '#8a7a56', pasture: '#78954e', stubble: '#a89a6a' };
export { LAWN, LEAF, FIELD };

export const pick = (R, a) => a[Math.floor(R() * a.length)];
export const lotRank = (b) => (b.number ? Math.floor(b.number / 2) : Math.round((b.along || 0) / 9)) + (b.side === 'R' ? 4 : 0);
const brickWalls = (b) => (b.era_kit === 'pelham' && ['rowhouse', 'threeflat', 'midrise', 'tower', 'office', 'shop', 'bank', 'courthouse'].includes(b.kind)) || (b.era_kit === 'ashford' && ['mill', 'warehouse', 'company_row', 'dorm', 'jail', 'college'].includes(b.kind));
// the colours a lot gets: wall, roof and door indices, each one step per lot along the street
export function recipeOf(b) {
  const K = KITS[b.era_kit] || KITS.larkin, r = lotRank(b), kh = hashStr(b.street_id || b.building_id), brick = brickWalls(b);
  const pal = brick && K.brick ? K.brick : K.siding, step = r + Math.floor(r / 24);
  return { K, kh, rank: r, brick, pal, wall: pal[(kh + step) % pal.length], roof: K.roof[(kh * 7 + r) % K.roof.length], door: K.door[(kh * 3 + r + Math.floor((b.number || 0) / 100)) % K.door.length] };
}
// the recipe signature: the form, then everything the lot's place steps through
export function sigOf(b) { const q = recipeOf(b), O = ownerOf(b), F = fineOf(b); return b.model + '|' + q.wall + '|' + q.roof + '|' + q.door + (O ? '|' + Object.entries(O).map(([k, v]) => k + v).join(',') : '') + (F ? '|' + F.porch + F.wing : ''); }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 9973; }

// ---------- owner changes at Fox Hollow (decision 3.31), ported from labs/era-kits ----------
// Most owners have had their house 20 to 30 years, so changes show on some houses, not all. What a house has is a function of its id
// (its own random stream), so it is stable, takes nothing from the recipe stream, and goes into `sigOf`: a change is a variant in the
// no-repeat rule, and the builder's own rule (plan and elevation, from `model`) is untouched. It is drawn into its own mesh, shown on
// Balanced and High only, so Light looks as it did.
const OWN_DOOR = ['#2f5d7a', '#8c2f2f', '#3f5f4a', '#c9a23a', '#1d1f21', '#6a4a6e', '#b85c38'];
export function h32(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const ownCache = new Map();
export function ownerOf(b) {
  if (b.era_kit !== 'fox' || b.kind !== 'house') return null;
  let O = ownCache.get(b.building_id); if (O) return O;
  const r = mulberry(h32(b.building_id) ^ 0x0e11a5), ch = (p) => r() < p, pk = (a) => a[Math.floor(r() * a.length)];
  const wpk = (o) => { const e = Object.entries(o), t = e.reduce((a, [, v]) => a + v, 0); let x = r() * t; for (const [k, v] of e) if ((x -= v) < 0) return k; return e[0][0]; };
  O = {}; ownCache.set(b.building_id, O);
  if (!ch(0.55)) return O;
  const back = wpk({ none: 6, screen: 1.4, sun: 0.6, deck: 2.5 }); if (back !== 'none') O.back = back;
  const kit = wpk({ none: 5, shed: 3, play: 2 }); if (kit !== 'none') O.kit = kit;
  if (ch(0.45)) O.fence = ch(0.55) ? 'privacy' : 'alum';
  if (ch(0.2)) O.storm = pk(['#f4f2ec', '#1d1f21', '#7a7f84']);
  if (ch(0.25)) O.door = pk(OWN_DOOR);
  // solar goes on the slope that faces the sun (+z is south); a front slope with a cross gable is not used, and houses facing east or west have none
  const c = Math.cos(b.ry), sunny = c > 0.3 || (c < -0.3 && !/-A$|-C$/.test(b.model));
  if (ch(0.15) && sunny) O.solar = c > 0 ? 1 : -1;
  if (ch(0.15)) O.rock = true;
  return O;
}
// F: the house as built (its wall height, roof, door and garage side); everything is placed from the lot's own frame
function ownerDraw(g, T, b, O, F) {
  const { w, d, fnd, wallH, rise, y1, doorU, garage, roof, hipped } = F, Ro = mulberry(h32(b.building_id) ^ 0x6f776e), M = { cu: 0, cv: 0, y0: fnd, w, d, h: wallH };
  const ph = Math.floor(Ro() * 255), W = rgb('#a58a6a'), TR = rgb(F.trim), GY = 0.11; // the paving layers top out at 0.1
  if (O.door) patch(g, T, M, 'f', doorU, 0, 1, 2.1, 0.09, rgb(O.door), 0, 128);
  if (O.storm) { patch(g, T, M, 'f', doorU, 0, 1.1, 2.15, 0.13, rgb(O.storm), 0, 128); patch(g, T, M, 'f', doorU, 0.2, 0.7, 1.5, 0.15, rgb('#3d4e5c'), 7, 128); }
  if (O.rock) { // a rock bed along the front, either side of the door
    for (const [u0, u1] of [[-w / 2 + 0.4, doorU - 1.3], [doorU + 1.3, w / 2 - 0.4]]) if (u1 - u0 > 1) {
      box(g, T, (u0 + u1) / 2, -d / 2 - 0.7, GY, u1 - u0, 1.3, 0.05, rgb('#a8a296'), 6, ph);
      for (let k = 0, n = Math.round((u1 - u0) / 1.1); k < n; k++) box(g, T, u0 + (k + 0.5) * (u1 - u0) / n + (Ro() - 0.5) * 0.4, -d / 2 - 0.7 + (Ro() - 0.5) * 0.6, GY, 0.35 + Ro() * 0.25, 0.3 + Ro() * 0.2, 0.2 + Ro() * 0.1, rgb(['#8f897e', '#a39d92', '#7e786e'][k % 3]), 6, ph);
    }
  }
  const bv = d / 2, ua = (Ro() - 0.5) * Math.max(0, w - 9); // the back of the house, and where an addition sits along it
  if (O.back === 'screen') {
    const cv = bv + 1.9; box(g, T, ua, cv, 0, 4.8, 3.8, 0.12, rgb('#9a7a58'), 14, ph);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, T, ua + sx * 2.3, cv + sz * 1.8, 0.12, 0.14, 0.14, 2.6, TR, 0, 0);
    for (const [cu, cz, ww, dd] of [[ua, cv + 1.8, 4.6, 0.04], [ua - 2.3, cv, 0.04, 3.6], [ua + 2.3, cv, 0.04, 3.6]]) box(g, T, cu, cz, 0.6, ww, dd, 1.9, rgb('#5a636b'), 0, 0);
    shedRoof(g, T, ua, cv, 2.9, 4.8, 3.8, 0.8, roof, 3, ph, false, 0.25);
  } else if (O.back === 'sun') {
    const cv = bv + 1.9, R2 = { cu: ua, cv, y0: 0, w: 4.4, d: 3.8, h: 2.5 };
    box(g, T, ua, cv, 0, 4.4, 3.8, 2.5, rgb('#eeebe3'), 1, ph, { noTop: true });
    for (const f of ['b', 'l', 'r']) patch(g, T, R2, f, 0, 0.5, f === 'b' ? 3.8 : 3.2, 1.7, 0.05, rgb('#55636e'), 7, Math.floor(Ro() * 255));
    shedRoof(g, T, ua, cv, 2.5, 4.4, 3.8, 0.6, rgb('#e4e1d9'), 3, ph, false, 0.25);
  } else if (O.back === 'deck') { // a bigger deck than the builder's
    const dw = Math.min(w - 1, 8), cv = bv + 2.9, du = (Ro() - 0.5) * 2;
    box(g, T, du, cv, 0, dw, 5.6, 0.6, W, 14, ph);
    for (const [cu, cz, ww, dd] of [[du, cv + 2.8, dw, 0.06], [du - dw / 2, cv, 0.06, 5.6], [du + dw / 2, cv, 0.06, 5.6]]) box(g, T, cu, cz, 0.6, ww, dd, 0.95, rgb('#8a6a4a'), 14, ph);
    box(g, T, du + dw / 2 - 1.2, bv + 1.2, 0.6, 0.9, 0.6, 1.0, rgb('#2a2c2e'), 12, ph); // a grill
  }
  const side = -garage; // away from the garage
  if (O.kit === 'shed') {
    const su = side * (w / 2 + 1.6), sv = bv + 3.6, sc = rgb(['#b8a58a', '#9aa39a', '#a8998a'][ph % 3]);
    box(g, T, su, sv, 0, 2.6, 3.2, 2.1, sc, 14, ph, { noTop: true }); gableRoof(g, T, su, sv, 2.1, 2.6, 3.2, 0.8, rgb('#4a4540'), 3, ph, { ridge: 'u', endC: sc, endK: 14, ov: 0.2 });
  } else if (O.kit === 'play') { // a wooden play set: four posts, a deck, a roof and a slide
    const pu = side * (w / 2 + 1.8), pv = bv + 4;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, T, pu + sx * 1.1, pv + sz * 0.9, 0, 0.14, 0.14, 2.8, W, 14, ph);
    box(g, T, pu, pv, 1.2, 2.4, 2.0, 0.1, W, 14, ph); box(g, T, pu, pv, 2.8, 2.7, 2.3, 0.1, rgb('#2f5d7a'), 14, ph); box(g, T, pu, pv + 2.4, 0.1, 0.7, 2.6, 1.0, rgb('#c9a23a'), 12, ph);
  }
  if (O.fence) { // the back yard: across the back and down both sides; privacy boards, or black aluminum rails
    const kind = O.fence === 'privacy' ? 'privacy' : 'iron', vb = bv + 6.2, uo = side * (w / 2 + 3.2), ug = garage * (w / 2 + 6.5), v0g = d * 0.4 + 1;
    fenceRun(g, T, kind, (uo + ug) / 2, vb, Math.abs(ug - uo), true, Ro);
    fenceRun(g, T, kind, uo, (vb + bv - 0.2) / 2, vb - bv + 0.2, false, Ro); fenceRun(g, T, kind, ug, (vb + v0g) / 2, vb - v0g, false, Ro);
  }
  if (O.solar) { // panels on the sunny slope, in rows up the slope, clear of the eave and the ridge
    const sg = O.solar, D = d + 0.8, cols = Math.max(2, Math.floor((hipped ? w * 0.3 : w * 0.55) / 1.1)), rows = hipped ? 1 : 2, pc = rgb('#1f2a36');
    const yAt = (v) => y1 + rise * (1 - Math.abs(v) / (D / 2)) + 0.1, n = nrmSlope(T, 0, sg, rise, D / 2);
    for (let q = 0; q < rows; q++) {
      const t0 = rows === 1 ? 0.3 : 0.18 + q * 0.4, t1 = t0 + (rows === 1 ? 0.4 : 0.32), va = sg * t0 * D / 2, vb2 = sg * t1 * D / 2;
      for (let k = 0; k < cols; k++) { const u0 = (k - cols / 2) * 1.1 + 0.05, u1 = u0 + 1.0; g.quad(WU(T, u0, va, yAt(va)), WU(T, u1, va, yAt(va)), WU(T, u1, vb2, yAt(vb2)), WU(T, u0, vb2, yAt(vb2)), n, pc, 12, 128); }
    }
  }
}

// lots are recorded for the parking fill (decision 3.36): the rectangle in the building's own frame
function lotRec(out, cu, cv, w, d) { if (out.rec) out.rec.lots.push({ cu, cv, w, d }); }
// ---------- porch form and wing (decision 3.36), a pure function of the building id like `ownerOf` ----------
// Counts in `sigOf`, so the no-repeat rule can only get stronger. null for anything but a house.
const FINE_HOUSES = ['house', 'rural_house', 'farmhouse', 'millhouse'];
const fineCache = new Map();
export function fineOf(b) {
  if (!FINE_HOUSES.includes(b.kind) || b.era_kit === 'growth') return null; // the growth era's forms draw their own entries
  let F = fineCache.get(b.building_id); if (F) return F;
  const r = mulberry(h32(b.building_id) ^ 0x0f1be5), x = r(), y = r();
  const porchy = ['bungalow', 'foursquare', 'victorian', 'gfw', 'cape', 'two', 'pyramid', 'gablefront', 'millhouse', 'house'].includes(b.model) && b.era_kit !== 'fox';
  F = { porch: porchy ? (x < 0.45 ? 'rail' : x < 0.75 ? 'plain' : 'column') : (x < 0.3 ? 'stoop' : x < 0.55 ? 'portico' : x < 0.8 ? 'hip' : 'shed'), wing: y < 0.7 ? 'n' : y < 0.88 ? 's' : 'f' };
  fineCache.set(b.building_id, F); return F;
}

// ---------- one building ----------
// out: { solid: Geo, flat: [Geo × 6], hit: [] }. Flat layers: 0 lawn, 1 beds, 2 paving, 3 patio and deck base, 4 parking, 5 paint
export const FLAT_Y = [0.085, 0.088, 0.091, 0.094, 0.097, 0.1];
export function flatRect(out, layer, T, cu, cv, w, d, c, k = 4, ph = 128) {
  const g = out.flat[layer], y = FLAT_Y[layer], u0 = cu - w / 2, u1 = cu + w / 2, v0 = cv - d / 2, v1 = cv + d / 2;
  g.quad(WU(T, u0, v0, y), WU(T, u1, v0, y), WU(T, u1, v1, y), WU(T, u0, v1, y), [0, 1, 0], c, k, ph);
}
export function car(out, T, cu, cv, ru, R, tag = 'lot') {
  if (out.rec) out.rec.cars.push({ cu, cv, tag });
  const g = out.carL || out.solid, c = rgb(pick(R, CARS)), ph = Math.floor(R() * 255);
  // ru: the car's long axis is along v (parked nose to the street) for drives
  box(g, T, cu, cv, 0.25, 1.8, 4.4, 0.62, c, 12, ph, { topC: c });
  box(g, T, cu, cv - 0.15, 0.87, 1.6, 2.2, 0.5, rgb('#2c3640'), 7, ph, { topC: c });
  for (const su of [-0.86, 0.86]) for (const sv of [-1.35, 1.35]) box(g, T, cu + su, cv + sv, 0, 0.2, 0.7, 0.62, rgb('#1b1b1d'), 0, 0, { noTop: false });
}
// A yard tree is two things (decision 3.46). The base tree is what Light draws: out.treeL, a trunk and two faceted balls, exactly as before.
// On Balanced and High, inside the detail range, out.lobe holds the era kits lab's tree instead: a trunk and two to four round lobes, each its
// own size, place and green (the lab's `tree()`), grown by the era of the block (decision 3.31's sizes). Both read only the tree's own
// phase and place, never R(), so no lot, colour or street moves. Beyond the detail range the county has no yard trees at all (woodlot mounds only).
export function tree(out, T, cu, cv, s, R, kind, f = 1) {
  if (out.rec && kind !== 'shrub') (out.rec.trees || (out.rec.trees = [])).push([cu, cv, s]); // where the yard's trees stand (the era modules keep their own parts clear of the trunks); no draw from R
  const g = out.treeL || out.solid, ph = Math.floor(R() * 255), lc = rgb(pick(R, LEAF));
  if (kind === 'shrub') { ball(g, T, cu, cv, 0, 0.6 * s, 0.55 * s, evergreen(lc), ph); if (out.lobe) lobe(out.lobe, T, cu, cv, 0.35 * s, 0.6 * s, 0.5 * s, evergreen(tint(LAB_LEAF[(ph * 3) % LAB_LEAF.length], ((ph * 37) % 100) / 100, 0, 0.8)), ph); return; }
  { const [x, , z] = WU(T, cu, cv, 0); if (isBare(x, z)) { bareTree(g, x, z, 0.79 * s + 0.26, ph, true); if (out.lobe) bareTree(out.lobe, x, z, 0.95 * s * f, ph); return; } }
  const th = 2.2 * s + 1.2;
  cyl(g, T, cu, cv, 0, 0.12 * s + 0.05, th, rgb('#5a4636'), 14, ph, 5);
  ball(g, T, cu, cv, th - 0.6, 2.4 * s + 0.7, 2.0 * s + 0.6, lc, ph);
  ball(g, T, cu + 0.7 * s, cv + 0.4 * s, th + 0.8 * s, 1.7 * s + 0.4, 1.5 * s + 0.4, lc, ph + 3);
  if (out.lobe) lobedTree(out.lobe, T, cu, cv, s, f, LAB_LEAF[ph % LAB_LEAF.length], ph);
}
// unit icosphere, one subdivision: 42 shared vertices, 80 faces, smooth normals (the lab's `ball1`; its `ball` is two subdivisions, 180 faces)
const ICO = (() => {
  const t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((p) => { const L = Math.hypot(...p); return p.map((x) => x / L); });
  const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], mid = new Map(), faces = [];
  const m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!mid.has(k)) { const p = v[a].map((x, i) => x + v[b][i]), L = Math.hypot(...p); v.push(p.map((x) => x / L)); mid.set(k, v.length - 1); } return mid.get(k); };
  for (const [a, b, c] of F) { const ab = m(a, b), bc = m(b, c), ca = m(c, a); faces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
  for (const f of faces) { const [A, B, C] = f.map((i) => v[i]), n = [(B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])]; if (n[0] * A[0] + n[1] * A[1] + n[2] * A[2] < 0) f.reverse(); }
  return { v, f: faces };
})();
// a round lobe: an ellipsoid of horizontal radius r and vertical radius ry centred at height cy
function lobe(g, T, cu, cv, cy, r, ry, c, ph) {
  const b0 = g.n;
  for (const [x, y, z] of ICO.v) {
    const w = WU(T, cu + x * r, cv + z * r, cy + y * ry); let nx = x / r, ny = y / ry, nz = z / r; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    const n = NU(T, nx, nz); g.vert(w[0], w[1], w[2], n[0], ny, n[2], c, 8, ph);
  }
  for (const [a, b, c2] of ICO.f) g.idx.push(b0 + a, b0 + b, b0 + c2);
}
// the lab's greens vary lobe to lobe (its leaf jitter is 0.18): value, and a little toward olive or toward blue
function tint(c, u, warm, k = 1) { const v = (0.9 + u * 0.22) * k; return [c[0] * v * (1 + warm * 0.14), c[1] * v, c[2] * v * (1 - warm * 0.12)].map((x) => Math.max(0, Math.min(255, Math.round(x)))); }
function lobedTree(g, T, cu, cv, s, f, lc, ph) {
  { const [x, , z] = WU(T, cu, cv, 0); if (isBare(x, z)) { bareTree(g, x, z, 0.95 * s * f, ph); return; } }
  const q = mulberry((ph * 2654435761 + Math.round(cu * 131 + cv * 17) + 12345) >>> 0 || 1), S = s * f, n = 2 + Math.floor(q() * 3), warm = q() - 0.5;
  cyl(g, T, cu, cv, 0, 0.2 * S + 0.05, 3.7 * S, rgb('#5b4332'), 14, ph, 6);
  for (let k = 0; k < n; k++) {
    const r = (1.7 + q()) * S, ox = (q() - 0.5) * 2 * S, oz = (q() - 0.5) * 2 * S, cy = (3.8 + q() * 1.8) * S;
    lobe(g, T, cu + ox, cv + oz, cy, r, r * 0.88, tint(lc, q(), warm), (ph + k * 29) % 256);
  }
}
const GROWN = { pelham: 1.1, fox: 1.15, larkin: 1.25, dunmore: 1.3, ashford: 1.4, route9: 1 };
function lamp(out, T, cu, cv) {
  box(out.solid, T, cu, cv, 0, 0.1, 0.1, 4.6, rgb('#3a3d40'), 12, 0);
  box(out.solid, T, cu, cv, 4.6, 0.5, 0.3, 0.2, rgb('#ffe3b0'), 13, 0);
}

// ---------- street furniture (decision 3.27): curbs, utility poles and fences, ported from labs/era-kits ----------
// Drawn from the building's own frame, so it needs no new data. The road edge sits GAP metres in front of a kind's front face (measured
// from the plan: it is constant per kit and kind). Fences use seven kinds, chosen per district kit; none of it touches a building's own
// random stream, so the no-repeat rule and every house look the same with it on or off.
export const GAP = { pelham: { rowhouse: 2.5, threeflat: 2.5, house: 4, church: 2, school: 2 }, fox: { house: 4, garden_apartment: 3.5 }, larkin: { house: 6 }, growth: { house: 10, townhouse: 9 }, ashford: { millhouse: 4, apartment: 8.7 } };
const FENCES = {
  pelham: [['chain', 'chain', 'picket', 'hedge'], 0.35, 'iron'], larkin: [['chain', 'privacy', 'chain', 'picket', 'hedge'], 0.55, null],
  fox: [['privacy', 'privacy', 'picket', 'hedge'], 0.4, null], ashford: [['chain', 'chain', 'picket'], 0.4, null],
  dunmore: [['picket', 'picket', 'hedge', 'rail'], 0.4, null], route9: [['wire', 'rail', 'chain'], 0.5, 'rail'],
  growth: [['privacy', 'chain', 'hedge', 'rail'], 0.4, null],
};
const WOODS = ['#a58a6a', '#8c7458', '#b49a78', '#7d6b57'], HEDGES = ['#3f6a32', '#46713a', '#355c2c'];
// a fence run of length L centered at (cu, cv), along u (au) or along v
function fenceRun(g, T, kind, cu, cv, L, au, R) {
  if (L < 1) return; const ph = Math.floor(R() * 255);
  const part = (u, v, len, t, y0, h, c, k) => { const [w, d] = au ? [len, t] : [t, len]; box(g, T, u, v, y0, w, d, h, Array.isArray(c) ? c : rgb(c), k, ph); };
  const posts = (step, h, t, c, k) => { for (let i = 0, n = Math.max(1, Math.round(L / step)); i <= n; i++) { const o = -L / 2 + (L * i) / n; part(au ? cu + o : cu, au ? cv : cv + o, t, t, 0, h, c, k); } };
  if (kind === 'privacy') { part(cu, cv, L, 0.06, 0, 1.8, WOODS[ph & 3], 14); posts(2.4, 1.9, 0.1, '#6e5b47', 14); }
  else if (kind === 'picket') { part(cu, cv, L, 0.05, 0.12, 0.07, '#ece9e2', 0); part(cu, cv, L, 0.05, 0.62, 0.07, '#ece9e2', 0); posts(0.9, 1.0, 0.07, '#ece9e2', 0); }
  else if (kind === 'chain') { posts(3, 1.25, 0.06, '#9aa0a5', 12); part(cu, cv, L, 0.04, 1.2, 0.04, '#9aa0a5', 12); part(cu, cv, L, 0.012, 0.05, 1.15, '#a7adb2', 12); }
  else if (kind === 'rail') { posts(2.5, 1.15, 0.12, '#7b6a55', 14); part(cu, cv, L, 0.06, 0.95, 0.1, '#8a7860', 14); part(cu, cv, L, 0.06, 0.5, 0.1, '#8a7860', 14); }
  else if (kind === 'wire') { posts(4, 1.2, 0.1, '#6f6151', 14); for (const y of [0.45, 0.8, 1.1]) part(cu, cv, L, 0.02, y, 0.02, '#777777', 12); }
  else if (kind === 'hedge') { part(cu, cv, L, 1.0, 0, 0.9 + (ph & 7) * 0.09, evergreen(rgb(HEDGES[ph % 3])), 8); }
  else if (kind === 'iron') { for (let i = 0, n = Math.round(L / 0.5); i <= n; i++) { const o = -L / 2 + (L * i) / n; part(au ? cu + o : cu, au ? cv : cv + o, 0.03, 0.03, 0, 1.1, '#1f2224', 12); } part(cu, cv, L, 0.04, 1.0, 0.04, '#1f2224', 12); }
}
const FURN_HOUSES = ['house', 'rural_house', 'farmhouse', 'millhouse', 'group_home'];
export function furniture(g, b, R, poles, info) { // info (optional): what was drawn, for the era modules (pole, back and side runs); it changes no draw
  const T = frameOf(b), kit = b.era_kit, gap = (GAP[kit] || {})[b.kind], d = b.d, w = b.w, hs = FURN_HOUSES.includes(b.kind);
  if (gap != null) { // the curb on the road edge, as wide as the lot; a utility pole now and then on the sidewalk side
    const yw = hs ? w + 7 : w, cv = -d / 2 - gap + 0.13;
    box(g, T, 0, cv, 0, yw, 0.26, 0.17, rgb('#c4bfb4'), 6, 0);
    if ((kit !== 'pelham' || hs) && R() < 0.2) {
      const pu = w / 2 + 3.5, pv = -d / 2 - (gap >= 4 ? gap - 2.6 : gap - 0.6), pc = rgb('#6e5d4a'), ph = Math.floor(R() * 255);
      if (info) info.pole = [pu, pv];
      if (poles) { const [px, , pz] = WU(T, pu, pv, 0); poles.push({ x: px, z: pz, b }); }
      cyl(g, T, pu, pv, 0, 0.14, 9.5, pc, 14, ph, 6); box(g, T, pu, pv, 9.0, 2.2, 0.1, 0.1, pc, 14, ph); box(g, T, pu, pv, 8.4, 1.6, 0.1, 0.1, pc, 14, ph);
    }
  }
  const F = FENCES[kit]; if (!hs || !F) return;
  const [kinds, pr, front] = F, sd = R() < 0.5 ? -1 : 1, uh = w / 2 + 3.5, vb = d / 2 + 6.5, vf = -d / 2 - 5.5;
  const of = ownerOf(b) && ownerOf(b).fence, gb = of ? new Geo() : g; // an owner's own back fence (3.31) replaces the builder-era runs; the draws stay the same
  if (R() < pr + 0.2) { const k = kinds[Math.floor(R() * kinds.length)]; if (info) info.back = { kind: k, v: vb, uh }; fenceRun(gb, T, k, 0, vb, 2 * uh, true, R); }
  if (R() < pr) { const k = kinds[Math.floor(R() * kinds.length)]; if (info) info.side = { kind: k, u: sd * uh, v0: vf, v1: vb }; fenceRun(gb, T, k, sd * uh, (vb + vf) / 2, vb - vf, false, R); }
  if (front && R() < pr) fenceRun(g, T, front, -sd * (uh * 0.5 + 0.5), vf, uh - 1, true, R);
}

export function buildBuilding(out, b, R) {
  if (b.era_kit === 'growth') { growthBuilding(out, b, R); return; } // the 1965–90 forms (fs-era-growth.js)
  const T = frameOf(b), Q = recipeOf(b), K = Q.K, rank = Q.rank;
  const wallBrick = Q.brick;
  const wallC = Q.wall, roofC = Q.roof;
  const cond = R() < 0.62 ? 0 : R() < 0.7 ? 1 : 2; // kept, fair, tired
  const wear = (c) => cond === 0 ? c : mix(c, '#a8a398', cond === 1 ? 0.1 : 0.28);
  if (out.rec) { out.rec.cond = cond; out.rec.wallC = wallC; }
  const H = { trim: K.trim, door: Q.door, glass: pick(R, ['#3d4e5c', '#45586a', '#33414d', '#5f6b78']), shut: R() < 0.35 ? pick(R, ['#2f3e55', '#2f4a3a', '#3b3b3f', '#6b2f2f']) : null };
  const wk = wallBrick ? 2 : 1, ph = Math.floor(R() * 255), wall = rgb(wear(wallC)), roof = rgb(wear(shade(roofC, 1.35)));
  const g = out.solid, w = b.w, d = b.d, h = b.h, kind = b.kind;
  const house = ['house', 'rural_house', 'farmhouse', 'millhouse', 'group_home'].includes(kind);

  // ----- houses -----
  if (house) {
    const m = b.model, storeys = h > 7.2 ? 2 : h > 5.6 && !['ranch', 'split', 'bungalow', 'ihouse'].includes(m) ? 2 : 1, sh = (h - 1.2) / (storeys === 2 ? 1.0 : 1.0) * 0.7 / (storeys === 2 ? 1 : 1);
    const wallH = storeys === 2 ? Math.max(5.2, h * 0.64) : Math.max(2.7, Math.min(3.3, h * 0.62)), fnd = 0.5;
    const M = { cu: 0, cv: 0, y0: fnd, w, d, h: wallH };
    box(g, T, 0, 0, -0.3, w + 0.1, d + 0.1, fnd + 0.3, rgb('#9d978c'), 6, ph, { noTop: true });
    box(g, T, 0, 0, fnd, w, d, wallH, wall, wk, ph, { noTop: true });
    const rise = Math.max(1.6, h - wallH - fnd);
    const hipped = ['foursquare', 'pyramid', 'carlisle-B', 'dalton-B', 'ashby-B', 'brookfield-B', 'everett-B'].includes(m) || (m === 'house' && R() < 0.3);
    const ridgeV = ['bungalow', 'gablefront', 'gfw'].includes(m) && w < d * 1.3 || (m === 'gablefront');
    const y1 = fnd + wallH, wc = wall;
    if (m === 'pyramid') hipRoof(g, T, 0, 0, y1, w, d, rise * 1.1, roof, 3, ph);
    else if (hipped) hipRoof(g, T, 0, 0, y1, w, d, rise, roof, 3, ph);
    else gableRoof(g, T, 0, 0, y1, w, d, rise, roof, 3, ph, { ridge: ridgeV ? 'v' : 'u', endC: wc, endK: wk });
    // cross gables on the fox plans and cape dormers on the front slope
    if (/-A$|-C$/.test(m) && !hipped) gableRoof(g, T, (rank % 2 ? 1 : -1) * w * 0.18, -d * 0.3, y1, w * 0.36, d * 0.55, rise * 0.8, roof, 3, ph, { ridge: 'v', endC: wc, endK: wk, ov: 0.3 });
    if (m === 'cape' || m === 'victorian' || m === 'gfw') { const dw = 1.9; for (const s of [-1, 1]) gableRoof(g, T, s * w * 0.25, -d * 0.2, y1 + rise * 0.18, dw, 1.4, 1.1, roof, 3, ph, { ridge: 'v', endC: wc, endK: wk, ov: 0.12 }); }
    // chimney
    if (b.era_kit !== 'fox' || R() < 0.4) box(g, T, w * (R() < 0.5 ? -0.28 : 0.28), d * 0.12, y1, 0.8, 0.8, rise * 0.9 + 0.8, rgb('#8e4a3a'), 2, ph);
    // windows and the door on the front
    const nW = Math.max(2, Math.round(w / 3.2)), doorU = (R() < 0.5 ? -1 : 1) * w * 0.2;
    for (let fl = 0; fl < storeys; fl++) windowRow(g, T, M, 'f', 0.9 + fl * 2.9, nW, 1.1, 1.3, H, R, { shut: true, skip: fl === 0 ? [doorU < 0 ? 0 : nW - 1] : [] });
    doorAt(g, T, M, 'f', doorU, H);
    windowRow(g, T, M, 'b', 0.9, Math.max(2, nW), 1.1, 1.3, H, R); if (storeys === 2) windowRow(g, T, M, 'b', 3.8, Math.max(2, nW), 1.1, 1.3, H, R);
    windowRow(g, T, M, 'l', 1.0, Math.max(1, Math.round(d / 4)), 1.0, 1.3, H, R, { margin: 1.5 }); windowRow(g, T, M, 'r', 1.0, Math.max(1, Math.round(d / 4)), 1.0, 1.3, H, R, { margin: 1.5 });
    // porch or stoop
    const porchy = ['bungalow', 'foursquare', 'victorian', 'gfw', 'cape', 'two', 'pyramid', 'gablefront', 'millhouse', 'house'].includes(m) && b.era_kit !== 'fox';
    if (porchy) { const pw = Math.min(w * 0.9, 6.5), pu = Math.max(-w / 2 + pw / 2, Math.min(w / 2 - pw / 2, doorU)); box(g, T, pu, -d / 2 - 1.1, fnd - 0.15, pw, 2.2, 0.15, rgb('#a29d93'), 6, ph, { topC: rgb('#a29d93') }); shedRoof(g, T, pu, -d / 2 - 1.1, fnd + 2.5, pw, 2.2, 0.5, roof, 3, ph, true, 0.1); for (const s of [-1, 1]) box(g, T, pu + s * (pw / 2 - 0.12), -d / 2 - 2.1, fnd, 0.16, 0.16, 2.5, rgb(K.trim), 0, 0); }
    else box(g, T, doorU, -d / 2 - 0.7, 0, 1.8, 1.4, fnd + 0.1, rgb('#b3ada2'), 6, ph);
    // attached garage (fox plans, ranches, splits, some inner-suburb houses)
    let garage = 0;
    if (b.era_kit === 'fox' || ((m === 'ranch' || m === 'split') && R() < 0.8) || (b.era_kit === 'larkin' && R() < 0.15)) {
      garage = (rank % 2 ? 1 : -1); const gw = b.era_kit === 'fox' ? 6.2 : 3.6;
      const gu = garage * (w / 2 + gw / 2), gh = Math.max(2.9, wallH * 0.85);
      box(g, T, gu, 1, fnd, gw, d * 0.8, gh, wall, wk, ph, { noTop: true });
      gableRoof(g, T, gu, 1, fnd + gh, gw, d * 0.8, 1.3, roof, 3, ph, { ridge: 'u', endC: wall, endK: wk });
      const GM = { cu: gu, cv: 1, y0: fnd, w: gw, d: d * 0.8, h: gh };
      patch(g, T, GM, 'f', 0, 0, gw - 1.2, 2.2, 0.05, rgb(mix(wallC, '#ffffff', 0.45)), 0, 128);
      const gp = PLAN.gap ? PLAN.gap(b) : null, dl = gp == null ? 9 : Math.max(2.5, Math.min(gp, 16));
      flatRect(out, 2, T, gu, -d / 2 - dl / 2, gw - 0.6, dl, rgb(pick(R, ['#bdb8ae', '#aaa59b', '#8a8a8c'])), 6, 100);
      const dcv = gp == null ? 6 : Math.min(6, dl - 3.2); // a car's street end stays 0.8 m clear of the road
      if (R() < 0.5 && dcv >= 2.6) car(out, T, gu, -d / 2 - dcv, 0, R, 'drive');
    }
    // yard: lawn, walk, a tree and shrubs, a lamp now and then
    const lawnC = rgb(pick(R, LAWN)), yw = w + 7 + (garage ? (b.era_kit === 'fox' ? 6.2 : 3.6) : 0), yu = garage ? garage * (b.era_kit === 'fox' ? 3.1 : 1.8) : 0;
    flatRect(out, 0, T, yu, 0.5, yw, d + 12, lawnC, 4, Math.floor(R() * 255));
    { const gp = PLAN.gap ? PLAN.gap(b) : null, wl = gp == null ? 8 : Math.max(2, Math.min(gp - 0.3, 8));
      flatRect(out, 2, T, doorU, -d / 2 - wl / 2 - 0.5, 1.2, wl, rgb('#c2bdb2'), 6, 80); }
    if (R() < 0.8) tree(out, T, (R() < 0.5 ? -1 : 1) * w * 0.35 + yu * 0.3, -d / 2 - 5, 0.8 + R() * 0.5, R, 'shade', GROWN[b.era_kit] || 1);
    if (R() < 0.5) tree(out, T, (R() < 0.5 ? -1 : 1) * (w / 2 + 3), d / 2 + 3, 0.7 + R() * 0.7, R, 'shade', GROWN[b.era_kit] || 1);
    for (let k = 0; k < 3 && R() < 0.7; k++) tree(out, T, doorU + (k - 1) * 1.6, -d / 2 - 0.8, 0.5, R, 'shrub');
    if (R() < 0.3) lamp(out, T, w / 2 + 2, -d / 2 - 8);
    if (R() < 0.35 && !garage) { flatRect(out, 3, T, 0, d / 2 + 2.5, Math.min(w * 0.6, 5), 4, rgb('#b9b3a8'), 6, 90); }
    if (cond === 2 && R() < 0.5) box(g, T, 0, d / 2 + 4, 0, 2.6, 3.2, 2.1, rgb('#b8a58a'), 14, ph); // a shed in the back
    if (out.own) { // Balanced and High only: grown trees (3.31), and a Fox Hollow owner's changes
      const O = ownerOf(b); if (O) ownerDraw(out.own, T, b, O, { w, d, fnd, wallH, rise, y1, doorU, garage: garage || 1, roof, hipped, trim: K.trim });
    }
    if (out.rec) out.rec.house = { w, d, fnd, wallH, rise, y1, doorU, garage, roof, wall, wk, ph, m, storeys, hipped, porchy, trim: K.trim, shut: H.shut, wallC, roofC, gu: garage ? garage * (w / 2 + (b.era_kit === 'fox' ? 3.1 : 1.8)) : 0 };
    return;
  }

  // ----- rows and flats (Pelham): brick, flat roof, cornice, stoop; three-flats are wood with stacked porches -----
  if (kind === 'rowhouse' || kind === 'threeflat') {
    const M = { cu: 0, cv: 0, y0: 0.9, w, d, h: h - 0.9 };
    box(g, T, 0, 0, -0.2, w, d, 1.1, rgb('#8d877d'), 6, ph, { noTop: true });
    box(g, T, 0, 0, 0.9, w, d, h - 0.9, wall, kind === 'threeflat' ? 1 : 2, ph, { topC: rgb('#4a4a4f'), topK: 18 });
    box(g, T, 0, -d / 2 - 0.1, h - 0.45, w + 0.3, 0.6, 0.9, rgb(K.trim), 0, 0); // cornice
    const fl = 3, n = Math.max(1, Math.round(w / 2.6));
    for (let f = 0; f < fl; f++) windowRow(g, T, M, 'f', 0.9 + f * 3.0 + (f ? 0 : 0.3), n, 1.0, 1.7, H, R, { skip: f === 0 ? [0] : [], margin: 0.7 });
    doorAt(g, T, M, 'f', -w * 0.5 + 1.3, H, 1.0, 2.2); for (let k = 0; k < 3; k++) box(g, T, -w * 0.5 + 1.3, -d / 2 - 0.5 - k * 0.1, -0.1 + (2 - k) * 0.1, 1.7, 1.0 + k * 0.4, 0.3, rgb('#b3ada2'), 6, ph);
    windowRow(g, T, M, 'b', 1.2, n, 1.0, 1.6, H, R, { margin: 0.7 }); windowRow(g, T, M, 'b', 4.2, n, 1.0, 1.6, H, R, { margin: 0.7 });
    box(g, T, 0, d / 2 - 1.5, h, 1.6, 1.6, 0.9, rgb('#8a8d8f'), 12, ph);
    flatRect(out, 2, T, 0, -d / 2 - 2.2, w, 3.4, rgb('#b9b4aa'), 6, 90); // the sidewalk apron
    return;
  }
  if (kind === 'mobile_home' || kind === 'pad') {
    const mc = rgb(pick(R, ['#d9d4c8', '#c9c2b0', '#b5b9b4', '#cbbf9f']));
    box(g, T, 0, 0, 0.5, w, d, 2.4, mc, 12, ph, { topC: rgb('#9aa0a2') });
    box(g, T, 0, 0, 0, w - 0.2, d - 0.2, 0.55, rgb('#8d877d'), 6, ph, { noTop: true });
    const M = { cu: 0, cv: 0, y0: 0.5, w, d, h: 2.4 };
    for (const f of ['l', 'r']) windowRow(g, T, M, f, 0.9, Math.max(2, Math.round(d / 4)), 0.9, 1.0, H, R, { margin: 1.5 });
    doorAt(g, T, M, 'l', d * 0.25, H, 0.9, 2.0);
    flatRect(out, 0, T, 0, 0, w + 6, d + 4, rgb(pick(R, LAWN)), 4, 40);
    if (R() < 0.5) car(out, T, w / 2 + 3, 0, 0, R, 'drive');
    return;
  }

  // ----- barns, silos, sheds, towers -----
  if (kind === 'barn') {
    const paint = pick(R, ['#8f3a2a', '#7a3328', '#9a4a38', '#8a8272', '#6d6a64']), bc = rgb(paint), m = b.model;
    if (out.rec) out.rec.paint = paint; // fidelity 3: the Route 9 kit's barn detail reads the colour the builder drew (no new draw)
    box(g, T, 0, 0, 0, w, d, h - 3.2, bc, 12, ph, { noTop: true });
    if (m === 'gambrel') { gableRoof(g, T, 0, 0, h - 3.2, w, d, 2.2, rgb('#6a6d70'), 12, ph, { ridge: 'v', endC: bc, endK: 12, ov: 0.3 }); }
    else if (m === 'shed') shedRoof(g, T, 0, 0, h - 3.2, w, d, 1.6, rgb('#7a7d80'), 12, ph, true, 0.3);
    else gableRoof(g, T, 0, 0, h - 3.2, w, d, 3.0, rgb('#6a6d70'), 12, ph, { ridge: 'v', endC: bc, endK: 12, ov: 0.3 });
    patch(g, T, { cu: 0, cv: 0, y0: 0, w, d, h }, 'f', 0, 0, 3.2, 3, 0.05, rgb('#efe9dc'), 0, 128);
    flatRect(out, 2, T, 0, -d / 2 - 5, w + 4, 10, rgb('#8a7d68'), 11, 70);
    return;
  }
  if (kind === 'silo') {
    const paint = pick(R, ['#cfc9bd', '#1f3b6a', '#9aa0a5']), sc = rgb(paint); if (out.rec) out.rec.paint = paint; cyl(g, T, 0, 0, 0, Math.min(w, d) / 2, h, sc, 12, ph, 10, sc); cone(g, T, 0, 0, h, Math.min(w, d) / 2 + 0.1, 2.2, rgb('#9aa0a5'), 12, ph, 10); return;
  }
  if (kind === 'water_tower') {
    for (const [a, b2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, T, a * 3, b2 * 3, 0, 0.5, 0.5, h - 6, rgb('#8d9296'), 12, ph);
    cyl(g, T, 0, 0, h - 8, 4.5, 7, rgb(['#c9ccce', '#b8c4cc'][rank % 2]), 12, ph, 12); cone(g, T, 0, 0, h - 1, 4.6, 2.2, rgb('#9aa0a5'), 12, ph, 12); return;
  }
  if (kind === 'pond') { flatRect(out, 1, T, 0, 0, w, d, rgb('#4f7a8a'), 9, ph); return; }
  if (kind === 'quarry') { flatRect(out, 1, T, 0, 0, w, d, rgb('#9a8f7c'), 11, ph); return; }
  if (kind === 'bus_stop' || kind === 'kiosk' || kind === 'farmstand') {
    box(g, T, 0, 0, 0, w, d, h * 0.8, rgb(kind === 'bus_stop' ? '#4a5560' : '#b8a07a'), 12, ph, { topC: rgb('#3f4348') }); return;
  }

  // ----- everything else: a mass with a window grid and a roof by kind -----
  const retail = ['shop', 'strip_bay', 'grocery', 'bank', 'department_store', 'theatre', 'office', 'clinic'].includes(kind) && h < 17;
  const big = ['warehouse', 'bigbox', 'mill', 'garage', 'hangar', 'terminal', 'packing_shed', 'bus_terminal'].includes(kind);
  const tall = h > 17;
  const fh = tall ? 3.6 : 3.2, floors = Math.max(1, Math.round(h / fh));
  const M = { cu: 0, cv: 0, y0: 0.3, w, d, h };
  const bodyC = big ? rgb(wear(pick(R, ['#b9b4a6', '#a8aca8', '#c9c4b4', '#9a8a78', '#8f9aa6']))) : wall;
  if (tall) {
    // towers and high rises: a podium, the shaft and a crown; curtain glass on the newer ones
    const curtain = b.era_kit === 'pelham' && (kind === 'tower' || h > 30) && rank % 3 === 0;
    box(g, T, 0, 0, 0, w + 0.2, d + 0.2, 4, rgb('#8d877d'), 6, ph, { noTop: true });
    box(g, T, 0, 0, 3.8, w, d, h - 3.8, curtain ? rgb('#4d6572') : wall, curtain ? 16 : wk, ph, { topC: rgb('#6a6d70'), topK: 18 });
    if (!curtain) for (const f of ['f', 'b']) for (let fl2 = 1; fl2 < floors; fl2++) windowRow(g, T, { ...M, y0: 3.8, h: h - 3.8 }, f, 0.2 + (fl2 - 1) * fh, Math.max(3, Math.round(w / 3.4)), 1.7, 1.9, H, R, { margin: 1, trim: shade(K.trim, 0.8) });
    if (!curtain) for (const f of ['l', 'r']) for (let fl2 = 1; fl2 < floors; fl2++) windowRow(g, T, { ...M, y0: 3.8, h: h - 3.8 }, f, 0.2 + (fl2 - 1) * fh, Math.max(3, Math.round(d / 3.4)), 1.7, 1.9, H, R, { margin: 1, trim: shade(K.trim, 0.8) });
    box(g, T, 0, 0, h, w * 0.5, d * 0.5, 4, rgb('#8a8d8f'), 12, ph);
    if (R() < 0.5) box(g, T, w * 0.15, d * 0.1, h + 4, 0.3, 0.3, 9, rgb('#c9ccce'), 12, ph);
    patch(g, T, M, 'f', 0, 0, Math.min(w * 0.5, 8), 3.2, 0.05, rgb('#2c3640'), 7, 255);
    return;
  }
  box(g, T, 0, 0, -0.2, w + 0.1, d + 0.1, 0.5, rgb('#8d877d'), 6, ph, { noTop: true });
  const pitched = ['church', 'school', 'nursing_home', 'assisted_living', 'group_home', 'bunkhouse', 'clinic'].includes(kind) && h < 14 && !(kind === 'clinic' && h > 10);
  const topC = rgb('#4f4f54');
  box(g, T, 0, 0, 0.3, w, d, h - 0.3, bodyC, big && !wallBrick ? 12 : wk, ph, pitched ? { noTop: true } : { topC, topK: 18 });
  if (pitched) {
    if (kind === 'church') gableRoof(g, T, 0, 0, h, w, d, Math.min(w, d) * 0.45, roof, 3, ph, { ridge: 'v', endC: bodyC, endK: wk });
    else if (w > d * 1.6) hipRoof(g, T, 0, 0, h, w, d, 2.2, roof, 3, ph); else gableRoof(g, T, 0, 0, h, w, d, 2.6, roof, 3, ph, { ridge: 'u', endC: bodyC, endK: wk });
  } else if (big && (kind === 'warehouse' || kind === 'hangar' || kind === 'packing_shed') && R() < 0.5) gableRoof(g, T, 0, 0, h, w, d, 1.2, rgb('#9aa0a5'), 12, ph, { ridge: 'u', endC: bodyC, endK: 12, ov: 0.1 });
  else { // parapet and roof units
    const pc = bodyC; for (const [cu, cv, ww, dd] of [[0, -d / 2, w, 0.3], [0, d / 2, w, 0.3], [-w / 2, 0, 0.3, d], [w / 2, 0, 0.3, d]]) box(g, T, cu, cv, h, ww, dd, 0.7, pc, wk, ph);
    for (let k = 0; k < Math.min(5, 1 + Math.floor(w * d / 300)); k++) box(g, T, (R() - 0.5) * w * 0.6, (R() - 0.5) * d * 0.6, h, 1.6 + R() * 2, 1.4 + R() * 1.5, 0.9 + R(), rgb(pick(R, ['#a7acaf', '#8f9498', '#b8bcb8'])), 12, ph);
  }
  if (kind === 'church') { const sh2 = Math.min(w, d) * 0.45; box(g, T, 0, -d / 2 + 2.5, 0.3, 4, 4, h + sh2 + 2, bodyC, wk, ph, { topC: bodyC }); cone(g, T, 0, -d / 2 + 2.5, h + sh2 + 2.3, 2.7, 7, rgb('#d4d1c6'), 0, ph, 4); }
  if (['courthouse', 'civic', 'college', 'hospital', 'department_store'].includes(kind) && w > 20) {
    for (let k = -2; k <= 2; k++) box(g, T, k * (Math.min(w, 18) / 5), -d / 2 - 1.2, 0.3, 0.7, 0.7, Math.min(h, 10), rgb('#e6e2d6'), 6, ph); // portico columns
    box(g, T, 0, -d / 2 - 1.2, 0.3 + Math.min(h, 10), Math.min(w, 20), 2.6, 0.8, rgb('#e6e2d6'), 6, ph);
    if (kind === 'courthouse' || kind === 'civic') { box(g, T, 0, 0, h, 5, 5, 6, bodyC, wk, ph, { topC: topC }); cone(g, T, 0, 0, h + 6, 3.6, 4, rgb('#6f8a82'), 12, ph, 8); }
  }
  // windows
  const front = retail && h < 9;
  const margin = big ? 4 : 1.4;
  if (big) {
    if (kind !== 'hangar') for (const f of ['f', 'b']) windowRow(g, T, M, f, 4.2, Math.max(2, Math.round(w / 9)), 3, 1.2, H, R, { margin });
    patch(g, T, M, 'f', -w * 0.25, 0, 4.5, Math.min(h * 0.6, 4), 0.06, rgb('#6b7076'), 12, 128); patch(g, T, M, 'f', w * 0.2, 0, 4.5, Math.min(h * 0.6, 4), 0.06, rgb('#6b7076'), 12, 128);
  } else if (front) {
    const n = Math.max(2, Math.round(w / 5));
    const awn = pick(R, AWN); const st = w / n;
    for (let k = 0; k < n; k++) { const u = -w / 2 + st * (k + 0.5); patch(g, T, M, 'f', u, 0.3, st - 0.8, 2.5, 0.07, rgb('#2c3640'), 7, Math.floor(R() * 255)); patch(g, T, M, 'f', u, 2.9, st - 0.4, 0.5, 0.1, rgb(awn), 0, 128); }
    if (h > 5) windowRow(g, T, M, 'f', 3.8, Math.max(2, Math.round(w / 3)), 1.1, 1.6, H, R, { margin: 1 });
    for (const f of ['l', 'r']) windowRow(g, T, M, f, 1.5, Math.max(1, Math.round(d / 6)), 1.2, 1.4, H, R, { margin: 2 });
    patch(g, T, M, 'f', 0, h - 1.1, Math.min(w * 0.7, 9), 0.8, 0.12, rgb(pick(R, ['#f0ece0', '#2f4a6a', '#7a2e2e', '#2f5a45'])), 0, 128);
    // storefront apron and the parking in front (fox and larkin strips)
    flatRect(out, 2, T, 0, -d / 2 - 2.5, w, 4.5, rgb('#b9b4aa'), 6, 90);
    if (b.era_kit === 'fox' || b.era_kit === 'larkin') { flatRect(out, 4, T, 0, -d / 2 - 14, w + 6, 18, rgb('#55565a'), 5, 60); lotRec(out, 0, -d / 2 - 14, w + 6, 18); for (let k = 0; k < Math.floor(w / 3); k++) if (R() < 0.35) car(out, T, -w / 2 + 2 + k * 3, -d / 2 - 10, 0, R); }
  } else {
    for (let f = 0; f < floors; f++) for (const fc of ['f', 'b']) windowRow(g, T, M, fc, 0.6 + f * fh + 0.3, Math.max(2, Math.round(w / 3.4)), 1.4, 1.6, H, R, { margin });
    for (let f = 0; f < floors; f++) for (const fc of ['l', 'r']) windowRow(g, T, M, fc, 0.6 + f * fh + 0.3, Math.max(1, Math.round(d / 3.6)), 1.4, 1.6, H, R, { margin: 2 });
    doorAt(g, T, M, 'f', 0, H, 1.6, 2.3);
  }
  // grounds
  if (['school', 'church', 'nursing_home', 'assisted_living', 'clinic', 'group_home', 'courthouse', 'civic', 'college', 'dorm', 'hospital', 'shelter', 'jail', 'treatment_house', 'bunkhouse'].includes(kind)) {
    flatRect(out, 0, T, 0, 0, w + 10, d + 14, rgb(pick(R, LAWN)), 4, 30);
    flatRect(out, 2, T, 0, -d / 2 - 3, 3, 8, rgb('#c2bdb2'), 6, 80);
    if (kind !== 'church' && w > 20) { flatRect(out, 4, T, 0, d / 2 + 11, w * 0.8, 14, rgb('#55565a'), 5, 60); lotRec(out, 0, d / 2 + 11, w * 0.8, 14); for (let k = 0; k < 8; k++) if (R() < 0.4) car(out, T, -w * 0.3 + k * w * 0.08, d / 2 + 11, 0, R); }
    for (let k = 0; k < 3; k++) if (R() < 0.8) tree(out, T, (R() - 0.5) * (w + 8), -d / 2 - 4 - R() * 3, 0.8 + R() * 0.6, R);
  } else if (big || ['bigbox', 'office', 'gas_station', 'garage'].includes(kind)) {
    flatRect(out, 4, T, 0, big ? d / 2 + 12 : 0, w + 14, d + 28, rgb('#55565a'), 5, 60); lotRec(out, 0, big ? d / 2 + 12 : 0, w + 14, d + 28);
    for (let k = 0; k < Math.min(20, Math.floor(w / 4)); k++) if (R() < 0.3) car(out, T, -w / 2 + 3 + k * 3.2, -d / 2 - 8, 0, R);
  }
  if (kind === 'gas_station') box(g, T, 0, -d / 2 - 6, 4.4, 14, 7, 0.6, rgb('#d9d6cf'), 12, ph);
  if (R() < 0.3) lamp(out, T, w / 2 + 1.5, -d / 2 - 5);
}

// ---------- coarse massing: one box (and a roof) per building ----------
export function massing(g, b) {
  // the same wall and roof colours as the lot's detail, so nothing changes colour as detail comes in
  const T = frameOf(b), Q = recipeOf(b), K = Q.K;
  const rnd = mulberry(b.recipe | 0)();
  let c = rgb(Q.wall), ph = Math.floor(rnd * 255), h = b.h;
  if (b.kind === 'barn') c = rgb('#8f3a2a'); else if (b.kind === 'silo' || b.kind === 'water_tower') c = rgb('#b8bcc0');
  else if (b.kind === 'pond') { g.quad(WU(T, -b.w / 2, -b.d / 2, 0.1), WU(T, b.w / 2, -b.d / 2, 0.1), WU(T, b.w / 2, b.d / 2, 0.1), WU(T, -b.w / 2, b.d / 2, 0.1), [0, 1, 0], rgb('#4f7a8a'), 9, ph); return; }
  const house = h < 9.5 && !['barn', 'silo', 'warehouse', 'bigbox', 'shop', 'strip_bay', 'school', 'water_tower', 'terminal', 'hangar', 'church', 'pad', 'mobile_home'].includes(b.kind);
  const roofC = rgb(shade(Q.roof, 1.35));
  if (house) { const wh = h * 0.62; box(g, T, 0, 0, -0.3, b.w, b.d, wh + 0.3, c, 1, ph, { noTop: true }); hipRoof(g, T, 0, 0, wh, b.w, b.d, h - wh, roofC, 3, ph, 0.3); }
  else box(g, T, 0, 0, -0.3, b.w, b.d, h + 0.3, c, Q.brick ? 2 : 1, ph, { topC: rgb('#5a5a60'), topK: 18 });
}

// for the era kits' own modules (city/fs-era-<kit>.js): the lab's lobed tree, its parts and greens, and the brick-wall test
export { lobe, lobedTree, tint, LAB_LEAF, brickWalls, GROWN, HEDGES, WOODS };
