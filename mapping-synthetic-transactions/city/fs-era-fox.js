// ===== Full scale · fidelity 3: the fox kit's own detail on Balanced and High (see fs-era.js for the hooks) =====
// Fox Hollow, 1990s-2000s builder plans (ashby, brookfield, carlisle, dalton, everett, each in elevations A, B, C). Everything here goes
// into the chunk's `fine` mesh, never `solid`, the flat layers or the other Light layers, and nothing draws from the building's own
// random stream: each house has a stream of its own (mulberry32 of its id plus a tag). Condition comes only from rec.cond, the builder's
// own draw (kept, fair, tired), the same in every district: kept is clean colour, fair is the same colour a hair faded, tired is faded
// more and shows at most one quiet sign of age (a weathered garage door or a faded set of shutters). Nothing is boarded, missing or
// piled up. There are no signs here; the lettering hook is left alone.
//   1  facade skin 0.012 m outside the walls (siding from the lab's palette, a brick or stone front on some elevations), corner boards,
//      eave fascia, shutters where the builder's windows have none
//   2  panelled garage doors in front of the plain patch, paved drive edges
//   3  the lab's entries by plan (portico, hip porch, shed porch, a full-width porch on Ashby B), a lamp post by the walk on some
//   4  a mulch strip along the foundation with 3 to 7 shrubs, a young street tree on some lots
//   5  mailbox at the drive mouth; chunk(): street lights on the collector streets, glowing at night
import { box, patch, WU, NU, frameOf, rgb, mix, shade, mulberry, h32, gableRoof, hipRoof, shedRoof, ownerOf, fineOf, recipeOf, LEAF } from './fs-kits.js';
import { bareTree, isBare, evergreen } from './trees.js';
import { frontGap, nearRoad } from './fs-fine.js';

const SIDING = ['#d9cfbd', '#c8bfae', '#b8b09c', '#a9b09a', '#9aa6ad', '#e9e6de', '#cdbb9c', '#8f9a8c', '#c4c1b8', '#b3a48e', '#d4cdbd', '#a7a294'];
const STONE = ['#b8a890', '#a89880', '#c9b99f', '#9c8f7e'], BRICK = ['#9a5a44', '#8a4e3c', '#a06850', '#b07a5a'];
const SHUT = ['#1d1f21', '#5b2b2b', '#2b3a33', '#1f2e45', '#4a4540'];
const GDOOR = [['#f4f2ec', 4], ['#e9e6de', 2], ['#d4cdbd', 3], ['#7a5a3a', 1.2], ['#4a4a4e', 1.3]];
const MULCH = ['#4a3426', '#5a3a28', '#3e2c22'], MAIL = ['#1d1f21', '#3a3d40', '#2b3a33', '#5b2b2b'];
const GREY = '#a8a398';
const pk = (R, a) => a[Math.floor(R() * a.length)];
const wpk = (R, o) => { const e = Array.isArray(o) ? o : Object.entries(o), t = e.reduce((a, [, v]) => a + v, 0); let x = R() * t; for (const [k, v] of e) if ((x -= v) < 0) return k; return e[0][0]; };
const modP = (n, m) => ((n % m) + m) % m;

// ---------- small shapes ----------
// a vertical wall quad on the plane v = val (front/back, sg is the side it faces) or u = val (a side), spanning a0..a1 along the plane
function wallQ(g, T, plane, val, a0, a1, y0, y1, sg, c, k, ph) {
  const P = plane === 'v' ? (a, y) => WU(T, a, val, y) : (a, y) => WU(T, val, a, y);
  g.quad(P(a0, y0), P(a1, y0), P(a1, y1), P(a0, y1), plane === 'v' ? NU(T, 0, sg) : NU(T, sg, 0), c, k, ph);
}
// a triangle on a vertical plane (a gable end): base a0..a1 at y0, apex at (am, y1)
function gableQ(g, T, plane, val, a0, a1, am, y0, y1, sg, c, k, ph) {
  const P = plane === 'v' ? (a, y) => WU(T, a, val, y) : (a, y) => WU(T, val, a, y);
  g.tri(P(a0, y0), P(a1, y0), P(am, y1), plane === 'v' ? NU(T, 0, sg) : NU(T, sg, 0), c, k, ph);
}
// a corner board seen from the front and from its own side: two faces, 0.16 m wide, standing 0.04 m off the wall
function corner(g, T, u, v, s, y0, h, c) {
  wallQ(g, T, 'v', v - 0.04, u - 0.08, u + 0.08, y0, y0 + h, -1, c, 0, 128); wallQ(g, T, 'u', u + s * 0.04, v - 0.08, v + 0.08, y0, y0 + h, s, c, 0, 128);
}
// a low rounded shrub: 13 vertices, smooth, wound outward
function dome(g, T, cu, cv, y0, r, h, c, ph) {
  const n = 5, b0 = g.n, ring = (rad, y, ny) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (ph % 7) * 0.3, x = Math.cos(a), z = Math.sin(a), p = WU(T, cu + x * rad, cv + z * rad, y), nn = NU(T, x, z), L = Math.hypot(1, ny); g.vert(p[0], p[1], p[2], nn[0] / L, ny / L, nn[2] / L, c, 8, ph); } };
  ring(r, y0, 0.15); ring(r * 0.82, y0 + h * 0.62, 0.9); const tp = WU(T, cu, cv, y0 + h); g.vert(tp[0], tp[1], tp[2], 0, 1, 0, c, 8, ph);
  const top = b0 + 2 * n, tri = (a, b, d) => { const A = [g.pos[a * 3], g.pos[a * 3 + 1], g.pos[a * 3 + 2]], B = [g.pos[b * 3], g.pos[b * 3 + 1], g.pos[b * 3 + 2]], D = [g.pos[d * 3], g.pos[d * 3 + 1], g.pos[d * 3 + 2]], q = [g.nrm[a * 3], g.nrm[a * 3 + 1], g.nrm[a * 3 + 2]];
    const x = (B[1] - A[1]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[1] - A[1]), y = (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]), z = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]);
    if (x * q[0] + y * q[1] + z * q[2] >= 0) g.idx.push(a, b, d); else g.idx.push(a, d, b); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(b0 + i, b0 + j, b0 + n + j); tri(b0 + i, b0 + n + j, b0 + n + i); tri(b0 + n + i, b0 + n + j, top); }
}
const leafOf = (R, k = 1) => rgb(shade(pk(R, LEAF), (0.78 + R() * 0.3) * k));

// ---------- the house ----------
function house(fine, b, rec, county) {
  const H = rec.house, T = frameOf(b), R = mulberry(h32(b.building_id + '#fox')), cond = rec.cond | 0, Q = recipeOf(b);
  const { w, d, fnd, wallH, rise, y1, doorU, garage, hipped, trim, roof } = H, ph = Math.floor(R() * 255);
  const [plan, elev = 'A'] = b.model.split('-');
  const fade = (hex, k = 1) => (cond === 0 ? hex : mix(hex, GREY, (cond === 1 ? 0.06 : 0.2) * k)), C = (hex, k) => rgb(fade(hex, k));
  const ageDraw = R(), age = cond === 2 ? (ageDraw < 0.5 ? 'garage' : 'shutters') : null; // the one quiet sign a tired house shows (drawn for every house, so the stream is the same whatever the condition)
  const O = ownerOf(b) || {}, gap = frontGap(county, b), o = 0.012;
  // ---- 1. facade ----
  const sc = SIDING[modP(Q.kh + Q.rank * 5 + Math.floor(Q.rank / 12), SIDING.length)], skin = C(sc);
  let front = elev === 'A' ? 'vinyl' : wpk(R, { stone: 2, brick: 1, shake: 1, vinyl: 1 });
  if (plan === 'carlisle' && front === 'vinyl') front = 'stone'; if (plan === 'dalton' && front === 'shake') front = 'brick';
  const baseC = front === 'brick' ? C(pk(R, BRICK)) : front === 'stone' ? C(pk(R, STONE)) : null, baseK = front === 'brick' ? 2 : 17;
  const gabC = front === 'shake' ? C(shade(sc, 0.9)) : skin, gabK = front === 'shake' ? 14 : 1, yTop = fnd + wallH;
  const lowH = front === 'brick' ? (H.storeys === 2 ? 2.9 : wallH) : front === 'stone' ? 1.1 : 0;
  const gw = 6.2, gh = Math.max(2.9, wallH * 0.85), gdp = d * 0.8, gcv = 1, gu = garage ? garage * (w / 2 + gw / 2) : 0, gfv = gcv - gdp / 2;
  if (lowH > 0) wallQ(fine, T, 'v', -d / 2 - o, -w / 2, w / 2, fnd, fnd + lowH, -1, baseC, baseK, ph);
  if (lowH < wallH) wallQ(fine, T, 'v', -d / 2 - o, -w / 2, w / 2, fnd + lowH, yTop, -1, skin, 1, ph);
  if (front === 'brick' && lowH < wallH) patch(fine, T, { cu: 0, cv: 0, y0: fnd, w, d, h: wallH }, 'f', 0, lowH - 0.06, w, 0.12, 0.02, C(trim), 0, 128); // the belt course
  wallQ(fine, T, 'v', d / 2 + o, -w / 2, w / 2, fnd, yTop, 1, skin, 1, ph);
  for (const s of [-1, 1]) wallQ(fine, T, 'u', s * (w / 2 + o), -d / 2, d / 2, fnd, yTop, s, skin, 1, ph); // the garage side too: what shows above the garage roof
  const hr = (rise * (d / 2)) / ((d + 0.8) / 2) - 0.01;
  if (!hipped) for (const s of [-1, 1]) gableQ(fine, T, 'u', s * (w / 2 + o), -d / 2, d / 2, 0, y1, y1 + hr, s, gabC, gabK, ph);
  if (/-A$|-C$/.test(b.model) && !hipped) { // the front cross gable's end, where the builder draws it in the old wall colour
    const cu = (Q.rank % 2 ? 1 : -1) * w * 0.18, wg = w * 0.36, dg = d * 0.55, hg = rise * 0.8 * (wg / 2) / ((wg + 0.6) / 2) - 0.01;
    gableQ(fine, T, 'v', -d * 0.3 - dg / 2 - o, cu - wg / 2, cu + wg / 2, cu, y1, y1 + hg, -1, gabC, gabK, ph);
  }
  const tc = C(trim);
  for (const s of [-1, 1]) corner(fine, T, s * w / 2, -d / 2, s, fnd, wallH, tc); // corner boards, front
  wallQ(fine, T, 'v', -d / 2 - 0.405, -w / 2 - 0.4, w / 2 + 0.4, y1 - 0.17, y1 + 0.02, -1, tc, 0, 128); // eave fascia
  if (garage) { // the garage: the same finish on its front and its outer side, a corner board, a fascia
    const gfc = lowH > 0 ? Math.min(gh, front === 'brick' ? gh : lowH) : 0, ou = gu + garage * (gw / 2 + o);
    if (gfc > 0) wallQ(fine, T, 'v', gfv - o, gu - gw / 2, gu + gw / 2, fnd, fnd + gfc, -1, baseC, baseK, ph);
    if (gfc < gh) wallQ(fine, T, 'v', gfv - o, gu - gw / 2, gu + gw / 2, fnd + gfc, fnd + gh, -1, skin, 1, ph);
    wallQ(fine, T, 'u', ou, gcv - gdp / 2, gcv + gdp / 2, fnd, fnd + gh, garage, skin, 1, ph);
    wallQ(fine, T, 'v', gcv + gdp / 2 + o, gu - gw / 2, gu + gw / 2, fnd, fnd + gh, 1, skin, 1, ph);
    gableQ(fine, T, 'u', ou, gcv - gdp / 2, gcv + gdp / 2, gcv, fnd + gh, fnd + gh + 1.3 * (gdp / 2) / ((gdp + 0.8) / 2) - 0.01, garage, gabC, gabK, ph);
    corner(fine, T, gu + garage * gw / 2, gfv, garage, fnd, gh, tc);
    wallQ(fine, T, 'v', gfv - 0.405, gu - gw / 2 - 0.4, gu + gw / 2 + 0.4, fnd + gh - 0.17, fnd + gh + 0.02, -1, tc, 0, 128);
  }
  // shutters beside the front windows of a house whose builder put none (the builder's own are drawn in solid)
  if (!H.shut && R() < 0.3) {
    const shc = C(pk(R, SHUT), age === 'shutters' ? 1.8 : 1);
    for (const e of rec.win) if (e.face === 'f' && e.M.cu === 0 && e.M.cv === 0 && e.M.w === w) for (const s of [-1, 1]) patch(fine, e.T, e.M, 'f', e.u + s * (e.w / 2 + 0.07 + e.w * 0.2), e.y, e.w * 0.4, e.h, 0.05, shc, 0, 128); // 0.05, as the builder's own: under the front door's face (0.06) where one reaches over it
  }
  // ---- 2. garage doors and the drive's edges ----
  if (garage) {
    const GM = { cu: gu, cv: gcv, y0: fnd, w: gw, d: gdp, h: gh }, gc = pk(R, GDOOR.map((x) => x[0])), dc = wpk(R, GDOOR), two = R() < 0.3, panes = R() < 0.55;
    const base = C(dc, age === 'garage' ? 1.6 : 1), line = rgb(shade(age === 'garage' ? mix(dc, GREY, 0.3) : dc, 0.78)), glass = rgb('#3d4e5c'), dph = 200 + Math.floor(R() * 55); // pane glass that stays dark at night (the shader lights a pane when its number is under the night's)
    patch(fine, T, GM, 'f', 0, 0, gw - 0.8, 2.35, 0.06, tc, 0, 128);
    for (const cu of two ? [-1.25, 1.25] : [0]) {
      const dw = two ? 2.3 : gw - 1.2;
      patch(fine, T, GM, 'f', cu, 0, dw, 2.2, 0.075, base, 0, 128);
      for (const y of [0.55, 1.1, 1.65]) if (!(panes && y > 1.4)) patch(fine, T, GM, 'f', cu, y, dw, 0.04, 0.09, line, 0, 128);
      if (panes) for (let k = 0, n = two ? 2 : 4; k < n; k++) patch(fine, T, GM, 'f', cu + (k - (n - 1) / 2) * (dw / n), 1.62, dw / n - 0.2, 0.4, 0.09, glass, 7, dph);
    }
    const dl = Math.max(2.5, Math.min(gap, 16)), edge = rgb('#8f8a80'); // the drive runs to the street as the builder's paving does
    for (const s of [-1, 1]) { // each edge stops where the road's edge is (the street can bend away from the front face's centre)
      const u = gu + s * (gw - 0.6) / 2; let L = 0; while (L + 0.5 <= dl) { const [x, , z] = WU(T, u, -d / 2 - L - 0.5, 0); if (nearRoad(county, x, z, 0.15)) break; L += 0.5; }
      if (L > 0.4) fine.quad(WU(T, u - 0.07, -d / 2, 0.108), WU(T, u + 0.07, -d / 2, 0.108), WU(T, u + 0.07, -d / 2 - L, 0.108), WU(T, u - 0.07, -d / 2 - L, 0.108), [0, 1, 0], edge, 6, 100);
    }
  }
  // ---- 3. the entry ----
  const kindOf = { 'ashby-A': 'portico', 'ashby-B': 'full', 'ashby-C': 'hip', 'brookfield-A': 'shed', 'brookfield-B': 'shed', 'brookfield-C': 'shed', 'everett-A': 'hip', 'everett-B': 'hip', 'everett-C': 'hip' }[b.model];
  YARD.set(b.building_id, { H, cond, kindOf, tc, gap, rock: !!O.rock }); // the entry and the yard are drawn in chunk(), where the neighbours are known
}
// ---------- the yard: a lamp post by the walk, planting, the mailbox and a street tree. Drawn per chunk so nothing lands in a neighbour's lot ----------
const YARD = new Map();
function yard(fine, b, Y, blocked, county) {
  const T = frameOf(b), R = mulberry(h32(b.building_id + '#foxyard')), { w, d } = b, { H, kindOf, cond, tc, gap } = Y, { doorU, garage } = H, gu = H.gu, ph = Math.floor(R() * 255);
  const free = (u, v, pad) => { const [x, , z] = WU(T, u, v, 0); return !blocked(x, z, pad, b); };
  // the entry: the plan's own porch where it clears the neighbours, or the builder's stoop alone
  let half = 1.4, full = false;
  if (kindOf) { const pd = Math.max(1.2, Math.min(2.2, gap - 1.5)), pw = entryWidth(b, kindOf, w); if ([-1, 1].every((s) => [0, pd].every((e) => free(kindOf === 'full' ? s * pw / 2 : doorU + s * pw / 2, -d / 2 - e, 0)))) { half = entry(fine, T, b, H, kindOf, tc, rgb(cond ? mix('#a29d93', GREY, cond === 1 ? 0.06 : 0.2) : '#a29d93'), pd, R); full = kindOf === 'full'; } }
  else { const f = fineOf(b); half = f && f.porch === 'stoop' ? 1.4 : f && f.porch === 'shed' ? 2.2 : 1.7; }
  if (R() < 0.25 && gap > 6.5) { // a lamp post by the walk
    const lu = doorU + (R() < 0.5 ? -1 : 1) * (half + 0.6), lv = -d / 2 - 4.2;
    if (free(lu, lv, 0.3)) { box(fine, T, lu, lv, 0, 0.1, 0.1, 2.3, rgb('#2a2d30'), 12, 0, { noTop: true }); box(fine, T, lu, lv, 2.3, 0.36, 0.36, 0.42, rgb('#ffe3b0'), 13, 0); }
  }
  if (!Y.rock && !full) { // a mulch strip along the foundation either side of the entry, and 3 to 7 shrubs
    const ex = half + 0.5, mulch = rgb(pk(R, MULCH)), segs = [[-w / 2 + 0.3, doorU - ex], [doorU + ex, w / 2 - 0.3]].filter(([a, c]) => c - a > 0.9);
    for (const [a, c] of segs) fine.quad(WU(T, a, -d / 2 - 0.15, 0.115), WU(T, c, -d / 2 - 0.15, 0.115), WU(T, c, -d / 2 - 1.35, 0.115), WU(T, a, -d / 2 - 1.35, 0.115), [0, 1, 0], mulch, 11, ph);
    const tot = segs.reduce((s, [a, c]) => s + (c - a), 0), n = 3 + Math.floor(R() * 5);
    if (tot > 0) for (let k = 0; k < n; k++) {
      let x = (k + 0.5 + (R() - 0.5) * 0.5) / n * tot, u = 0; for (const [a, c] of segs) { if (x <= c - a) { u = a + x; break; } x -= c - a; u = c; }
      const r = 0.34 + R() * 0.26, v = -d / 2 - 0.75 - (R() - 0.5) * 0.3, lc = leafOf(R), sh = Math.floor(R() * 255);
      if (free(u, v, r)) dome(fine, T, u, v, 0.05, r, r * (0.9 + R() * 0.4), evergreen(lc), sh);
    }
  }
  if (gap < 30) { // the mailbox at the drive mouth, a young tree in the strip beside the road
    const at = (u, off, pad = 0.4) => { // a point `off` m behind the road's edge, drawn in toward the house until it clears the carriageway
      for (let v = -d / 2 - gap + off, i = 0; i < 8 && v < -d / 2 - 1.5; v += 0.5, i++) { const [x, , z] = WU(T, u, v, 0); if (!nearRoad(county, x, z, pad) && !blocked(x, z, 0.4, b)) return v; } return null;
    };
    const mu = gu + garage * 3.6, mv = at(mu, 1.0), mc = rgb(pk(R, MAIL));
    if (mv != null) { box(fine, T, mu, mv, 0, 0.1, 0.1, 1.0, rgb('#6e5b47'), 14, 0, { noTop: true }); box(fine, T, mu, mv, 1.0, 0.3, 0.55, 0.26, mc, 12, 0); }
    if (R() < 0.3) {
      const tu = -garage * (w / 2 + 4), tv = at(tu, 2.2, 1.5), lc = leafOf(R, 1.05), tph = Math.floor(R() * 255);
      const at0 = tv != null && WU(T, tu, tv, 0);
      if (at0 && isBare(at0[0], at0[2])) bareTree(fine, at0[0], at0[2], 0.46, tph, true, 'upright');
      else if (tv != null) { box(fine, T, tu, tv, 0, 0.12, 0.12, 2.4, rgb('#5b4332'), 14, tph, { noTop: true }); dome(fine, T, tu, tv, 1.7, 1.1, 1.5, lc, tph); dome(fine, T, tu + 0.5, tv + 0.3, 2.4, 0.7, 0.9, lc, tph + 3); }
    }
  }
}
// something at (x, z) with a radius `pad` lands in another building's footprint (its house, and for a Fox Hollow house its garage)?
function neighbours(list) {
  const rs = list.map((o) => { const c = Math.cos(o.ry), s = Math.sin(o.ry), g = o.era_kit === 'fox' && o.kind === 'house' ? (recipeOf(o).rank % 2 ? 1 : -1) : 0; return { o, c, s, rects: g ? [[0, 0, o.w, o.d], [g * (o.w / 2 + 3.1), 1, 6.2, o.d * 0.8]] : [[0, 0, o.w, o.d]] }; });
  return (x, z, pad, self) => { for (const q of rs) { if (q.o === self) continue; const dx = x - q.o.x, dz = z - q.o.z; if (dx * dx + dz * dz > 900) continue; const u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c; for (const [cu, cv, w, d] of q.rects) if (Math.abs(u - cu) < w / 2 + pad && Math.abs(v - cv) < d / 2 + pad) return true; } return false; };
}

// the lab's entry for a plan: a portico (two columns, a small gable), a hip or shed porch roof, or the full-width porch with rails
// returns the half width of what it covers (m), so the planting stays out of it
const entryWidth = (b, kind, w) => (kind === 'full' ? Math.min(w - 0.6, 11) : kind === 'shed' ? 3.0 : kind === 'hip' ? (b.model.startsWith('everett') ? 4.4 : 3.2) : 3.0);
function entry(g, T, b, H, kind, tc, pc, depth, R) {
  const { w, d, fnd, wallH, doorU, roof } = H, one = H.storeys === 1, pd = Math.max(1.2, depth), ph = Math.floor(R() * 255), full = kind === 'full';
  const pw = entryWidth(b, kind, w);
  const pu = full ? 0 : doorU, y0 = one ? fnd + wallH - 0.5 : 2.95, rs = one ? 0.3 : 0.55, cv = -d / 2 - pd / 2;
  box(g, T, pu, cv, 0.2, pw, pd, 0.42, pc, 6, ph, { topC: pc }); // its top (0.62) clears the stoop the builder draws (0.6)
  const posts = full ? Math.max(3, Math.round(pw / 2.6)) : 2;
  for (let k = 0; k < posts; k++) { const u = full ? pu - pw / 2 + 0.25 + (k * (pw - 0.5)) / (posts - 1) : pu + (k ? 1 : -1) * (pw / 2 - 0.3); if (full && Math.abs(u - doorU) < 0.7) continue; box(g, T, u, -d / 2 - pd + 0.25, 0.62, 0.16, 0.16, y0 - 0.62, tc, 0, ph, { noTop: true }); }
  if (kind === 'portico') gableRoof(g, T, pu, cv, y0, pw, pd, one ? 0.5 : 0.85, roof, 3, ph, { ridge: 'v', endC: tc, endK: 0, ov: 0.12 });
  else if (kind === 'hip') hipRoof(g, T, pu, cv, y0, pw, pd, one ? 0.35 : 0.6, roof, 3, ph, 0.12);
  else shedRoof(g, T, pu, cv, y0, pw, pd, rs, roof, 3, ph, true, 0.12);
  if (full) { // a rail across the front and the ends, with balusters as thin faces
    const fv = -d / 2 - pd + 0.2, n = Math.max(6, Math.round(pw / 0.55));
    box(g, T, pu, fv, 1.45, pw - 0.3, 0.06, 0.07, tc, 0, ph, { noTop: true }); box(g, T, pu, fv, 0.7, pw - 0.3, 0.05, 0.06, tc, 0, ph, { noTop: true });
    for (let k = 0; k <= n; k++) { const u = pu - (pw - 0.5) / 2 + (k * (pw - 0.5)) / n; if (Math.abs(u - doorU) < 0.9) continue; wallQ(g, T, 'v', fv - 0.03, u - 0.02, u + 0.02, 0.76, 1.45, -1, tc, 0, 128); }
    box(g, T, doorU, -d / 2 - pd - 0.3, 0.2, 1.6, 0.6, 0.3, pc, 6, ph, { topC: pc }); // the steps
  }
  return pw / 2 + (full ? 0 : 0);
}

// ---------- street lights on the collector streets ----------
const LIGHT_KINDS = ['loop', 'arterial'];
function lights(fine, list, cx, cz, county) {
  const x0 = cx * 300, z0 = cz * 300, mouths = [], dist = new Set();
  for (const b of list) if (b.era_kit === 'fox' && b.kind === 'house') { dist.add(b.district); const T = frameOf(b), g = recipeOf(b).rank % 2 ? 1 : -1, [x, , z] = WU(T, g * (b.w / 2 + 3.1), -b.d / 2 - 6, 0); mouths.push([x, z]); }
  const dark = rgb('#2a2d30'), head = rgb('#ffe3b0');
  for (const r of county.roads) {
    if (!dist.has(r.district) || !LIGHT_KINDS.includes(r.kind)) continue;
    const s0 = h32(r.road_id || r.street_id) % 60; let run = 0, k = 0;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], c = r.pts[i], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 1e-6) continue;
      const tx = (c[0] - a[0]) / L, tz = (c[1] - a[1]) / L;
      for (let t = modP(s0 - run, 60); t < L; t += 60) {
        const side = (Math.round((run + t - s0) / 60) + k) % 2 ? 1 : -1, off = r.half_width + 1.1, x = a[0] + tx * t - tz * side * off, z = a[1] + tz * t + tx * side * off;
        if (x < x0 || x >= x0 + 300 || z < z0 || z >= z0 + 300) continue;
        if (mouths.some(([mx, mz]) => Math.hypot(mx - x, mz - z) < 4.5) || nearRoad(county, x, z, 0.6)) continue;
        const T = { x, z, c: 1, s: 0, ry: 0 }; // frame: world axes
        box(fine, T, 0, 0, 0, 0.12, 0.12, 5.6, dark, 12, 0, { noTop: true });
        box(fine, T, 0, 0, 5.5, 0.1, 0.1, 0.1, dark, 12, 0);
        const ru = tz * side, rv = -tx * side; // the road is the other way: -side * (-tz, tx)
        box(fine, T, ru * 0.4, rv * 0.4, 5.55, Math.abs(ru) * 0.8 + 0.1, Math.abs(rv) * 0.8 + 0.1, 0.08, dark, 12, 0);
        box(fine, T, ru * 0.8, rv * 0.8, 5.38, 0.4, 0.4, 0.18, head, 13, 0);
      }
      run += L;
    }
    k++;
  }
}

// the generic porch forms (fs-fine.js) stand aside for the plans whose lab entry this kit draws itself (fs-era.js sets PORCH.skip from this)
const OWN_ENTRY = /^(ashby|brookfield|everett)-[ABC]$/;
export default {
  porchSkip: (b) => b.kind === 'house' && OWN_ENTRY.test(b.model || ''),
  building(fine, cars, b, rec, county) { if (b.era_kit === 'fox' && b.kind === 'house' && rec.house && fine) house(fine, b, rec, county); },
  chunk(fine, cars, list, cx, cz, county, near = []) {
    if (!fine || !county || !list.some((b) => b.era_kit === 'fox' && b.kind === 'house')) return;
    const blocked = neighbours([...list, ...near]);
    for (const b of list) { const Y = YARD.get(b.building_id); if (Y) { YARD.delete(b.building_id); yard(fine, b, Y, blocked, county); } }
    lights(fine, list, cx, cz, county);
  },
};
