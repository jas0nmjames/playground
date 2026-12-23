import { rgb, mix, hexOf, mulberry, h32, frameOf, WU } from './fs-kits.js';
// ===== roof wear, shared by every kit (fidelity 3, Satellite city's critique leftover) =====
// Every house-like building (anything buildBuilding recorded rec.house for) may get a newer re-roof patch on one slope, and a few tired roofs
// a faded tarp. The rates depend on rec.cond alone (the builder's draw, the same shares in every district): kept roofs stay as they are;
// fair ~20 % a patch; tired ~35 % a mismatched patch, and ~6 % of tired roofs a tarp. Worn, not derelict: nothing is missing or holed.
const h01 = (s) => mulberry(h32(s))();
export const RATES = { fair: 0.2, tired: 0.35, tarp: 0.06 };
export const TARP = '#7d8f9e', TARP_MARGIN = 30, TARP_CAND = 0.085;
// A tarp is never put on two houses near each other. Which lots may carry one is settled in two steps that need no list of neighbours across
// chunks: only a lot at least TARP_MARGIN metres inside its chunk is a candidate (so candidates of two chunks are over 60 m apart, more than
// 2.5 lots of any kit), and inside one chunk, once every house's condition is known (roofChunk), the candidate with the lowest hash keeps its
// tarp and any candidate within 2.5 lots of it (same street by place along it, or by distance) gets an ordinary patch draw instead.
export function tarpZone(b) { const m = (v) => ((v % 300) + 300) % 300; return m(b.x) >= TARP_MARGIN && m(b.x) < 300 - TARP_MARGIN && m(b.z) >= TARP_MARGIN && m(b.z) < 300 - TARP_MARGIN; }
export const lotW = (b) => b.w + 7;
export const tarpNear = (a, c) => { const r = 2.5 * Math.max(lotW(a), lotW(c)); return Math.hypot(a.x - c.x, a.z - c.z) < r || (a.street_id === c.street_id && Number.isFinite(a.along) && Number.isFinite(c.along) && Math.abs(a.along - c.along) < r); };
// what a house's roof gets from its own draws: { patch: null | 0..1 (which slope colour), cand: a tarp candidate (settled by roofChunk) }
export function wearOf(b, cond) {
  const r = { patch: null, cand: false };
  if (cond === 0) return r;
  if (cond === 2 && tarpZone(b) && h01(b.building_id + '#rtarp') < TARP_CAND) { r.cand = true; return r; }
  const x = h01(b.building_id + '#rwear'), p = cond === 2 ? RATES.tired : RATES.fair; if (x < p) r.patch = x / p;
  return r;
}
const patchOf = (b, cond) => { const x = h01(b.building_id + '#rwear'), p = cond === 2 ? RATES.tired : RATES.fair; return x < p ? x / p : null; };
// the main roof of a house, as buildBuilding made it: its slopes, each as four corners [eave a, eave b, ridge b, ridge a] in local (u, v, y)
export function roofSlopes(b, H) {
  const { w, d, y1, m } = H, ov = 0.4, W = w + ov * 2, D = d + ov * 2, rise = m === 'pyramid' ? H.rise * 1.1 : H.rise, yr = y1 + rise, S = [];
  const ridgeV = (['bungalow', 'gablefront', 'gfw'].includes(m) && w < d * 1.3) || m === 'gablefront';
  if (m === 'pyramid' || H.hipped) {
    const rl = Math.max(W, D) - Math.min(W, D), alongU = W >= D;
    const r0 = alongU ? [-rl / 2, 0] : [0, -rl / 2], r1 = alongU ? [rl / 2, 0] : [0, rl / 2], e = [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]];
    const P = (a, y) => [a[0], a[1], y];
    if (alongU) S.push({ id: 'f', c: [P(e[0], y1), P(e[1], y1), P(r1, yr), P(r0, yr)] }, { id: 'b', c: [P(e[2], y1), P(e[3], y1), P(r0, yr), P(r1, yr)] }, { id: 'r', c: [P(e[1], y1), P(e[2], y1), P(r1, yr), P(r1, yr)] }, { id: 'l', c: [P(e[3], y1), P(e[0], y1), P(r0, yr), P(r0, yr)] });
    else S.push({ id: 'f', c: [P(e[0], y1), P(e[1], y1), P(r0, yr), P(r0, yr)] }, { id: 'b', c: [P(e[2], y1), P(e[3], y1), P(r1, yr), P(r1, yr)] }, { id: 'r', c: [P(e[1], y1), P(e[2], y1), P(r1, yr), P(r0, yr)] }, { id: 'l', c: [P(e[3], y1), P(e[0], y1), P(r0, yr), P(r1, yr)] });
  } else if (!ridgeV) { // ridge along u: slopes front and back
    S.push({ id: 'f', c: [[-W / 2, -D / 2, y1], [W / 2, -D / 2, y1], [W / 2, 0, yr], [-W / 2, 0, yr]] }, { id: 'b', c: [[W / 2, D / 2, y1], [-W / 2, D / 2, y1], [-W / 2, 0, yr], [W / 2, 0, yr]] });
  } else { // ridge along v: slopes left and right
    S.push({ id: 'l', c: [[-W / 2, D / 2, y1], [-W / 2, -D / 2, y1], [0, -D / 2, yr], [0, D / 2, yr]] }, { id: 'r', c: [[W / 2, -D / 2, y1], [W / 2, D / 2, y1], [0, D / 2, yr], [0, -D / 2, yr]] });
  }
  return S;
}
// a point on a slope: s along the eave (0..1), t from the eave (0) to the ridge (1), lifted `off` metres off the surface; returns world [x, y, z]
export function slopePoint(T, sl, s, t, off) {
  const [a, bb, c, d] = sl.c.map((p) => WU(T, p[0], p[1], p[2])), L = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  const p = L(L(a, bb, s), L(d, c, s), t); if (!off) return p;
  const n = slopeNormal(T, sl); return [p[0] + n[0] * off, p[1] + n[1] * off, p[2] + n[2] * off];
}
export function slopeNormal(T, sl) {
  const [a, bb, , d] = sl.c.map((p) => WU(T, p[0], p[1], p[2])), u = [bb[0] - a[0], bb[1] - a[1], bb[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const L = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map((q) => q / L);
  return n[1] < 0 ? n.map((q) => -q) : n;
}
// a rectangle on a slope: s0..s1 across (fractions of the slope's width at each height), t0..t1 up
export function slopeRect(g, T, sl, s0, s1, t0, t1, c, k, off, ph = 128) {
  const n = slopeNormal(T, sl), P = (s, t) => slopePoint(T, sl, s, t, off);
  g.quad(P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1), n, c, k, ph);
}
// a small square lying on a slope, centred at (s, t), `r` metres from edge to edge in the world (for sandbags and ties)
function slopeDot(g, T, sl, s, t, r, c, off) {
  const n = slopeNormal(T, sl), p = slopePoint(T, sl, s, t, off), q = slopePoint(T, sl, Math.min(1, s + 0.05), t, off), e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], el = Math.hypot(e[0], e[1], e[2]) || 1;
  const a = e.map((v) => (v / el) * r / 2), bv = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
  g.quad([p[0] - a[0] - bv[0], p[1] - a[1] - bv[1], p[2] - a[2] - bv[2]], [p[0] + a[0] - bv[0], p[1] + a[1] - bv[1], p[2] + a[2] - bv[2]], [p[0] + a[0] + bv[0], p[1] + a[1] + bv[1], p[2] + a[2] + bv[2]], [p[0] - a[0] + bv[0], p[1] - a[1] + bv[1], p[2] - a[2] + bv[2]], n, c, 0, 128);
}
const PENDING = new Map(); // tarp candidates of the chunk being built: id -> { b, house, cond }
export function roofWear(fine, b, rec) {
  const H = rec && rec.house; if (!H || !H.roof) return;
  const cond = rec.cond | 0, W = wearOf(b, cond);
  if (W.cand) PENDING.set(b.building_id, { b, H, cond }); else if (W.patch != null) draw(fine, b, H, cond, W.patch, false);
}
// the chunk's tarps: candidates in order of their hash; returns the ids that got one
export function roofChunk(fine, list) {
  const mine = []; for (const b of list) { const e = PENDING.get(b.building_id); if (e) { mine.push(e); PENDING.delete(b.building_id); } }
  mine.sort((p, q) => h01(p.b.building_id + '#rtarp') - h01(q.b.building_id + '#rtarp') || (p.b.building_id < q.b.building_id ? -1 : 1));
  const won = [];
  for (const e of mine) {
    if (won.every((o) => !tarpNear(o.b, e.b))) { won.push(e); draw(fine, e.b, e.H, e.cond, null, true); }
    else { const p = patchOf(e.b, e.cond); if (p != null) draw(fine, e.b, e.H, e.cond, p, false); }
  }
  return won.map((e) => e.b.building_id);
}
function draw(fine, b, H, cond, patch, tarp) {
  const T = frameOf(b), S = roofSlopes(b, H), R = mulberry(h32(b.building_id + '#rslope'));
  // a slope the street can see more often, but not one a cross gable or dormer sits on (the models with front dormers or cross gables use the back)
  const busy = /-A$|-C$/.test(H.m) || ['cape', 'victorian', 'gfw'].includes(H.m), flat = (s) => s.c[2][0] !== s.c[3][0] || s.c[2][1] !== s.c[3][1];
  const cand = S.filter(flat), pickS = (arr) => arr[Math.floor(R() * arr.length) % arr.length], fr = cand.find((s) => s.id === 'f');
  const sl = busy ? (cand.find((s) => s.id === 'b') || cand[0] || S[0]) : cand.length ? (fr && R() < 0.6 ? fr : pickS(cand)) : S[0];
  const base = hexOf(H.roof), a0 = 0.12 + R() * 0.25, a1 = a0 + 0.38 + R() * 0.2;
  if (!tarp) { // a re-roof on part of one slope: a slightly different shingle (newer is lighter; tired roofs are mismatched)
    const pc = cond === 2 ? mix(base, ['#6b5a4c', '#5b6268', '#7a756c', '#4f4a46'][Math.floor(patch * 4) % 4], 0.55) : mix(base, patch < 0.5 ? '#8c8880' : '#3e3f43', 0.3);
    slopeRect(fine, T, sl, a0, Math.min(0.97, a1), 0.04, 0.9, rgb(pc), 3, 0.035, Math.floor(R() * 255));
  } else { // a bleached grey-blue rectangle, tied down with a few dots
    const c = rgb(TARP), dk = rgb(mix(TARP, '#3a3d40', 0.5)), s0 = 0.22 + R() * 0.1, s1 = s0 + 0.38;
    slopeRect(fine, T, sl, s0, s1, 0.12, 0.78, c, 0, 0.045, 128);
    for (const t of [0.14, 0.45, 0.76]) for (const s of [s0 + 0.03, (s0 + s1) / 2, s1 - 0.03]) slopeDot(fine, T, sl, s, t, 0.16, dk, 0.06);
  }
}
// which roof buildBuilding gave a house's main mass: 'hip', 'u' (ridge along the front) or 'v' (ridge front to back)
export function ridgeOf(H) {
  const m = H.m; if (m === 'pyramid' || H.hipped) return 'hip';
  return (['bungalow', 'gablefront', 'gfw'].includes(m) && H.w < H.d * 1.3) || m === 'gablefront' ? 'v' : 'u';
}
// a point on a slope in the building's local frame [u, v, y]
export function slopeLocal(sl, s, t) {
  const [a, bb, c, d] = sl.c, L = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  return L(L(a, bb, s), L(d, c, s), t);
}
