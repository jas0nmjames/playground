// ===== Full scale · fidelity 3 · Inner suburbs (D2), the Larkin kit =====
// Ported from labs/era-kits/index.html (D2P palettes, D2M ranch / cape / split / two-storey, yardD2). Everything is written into the chunk's
// `fine` mesh (Balanced and High only), never into Light's `solid`, the flat layers, `fur`, `carL` or `treeL`. Nothing draws from the
// building's own random stream: every choice comes from a stream seeded by the plan's own building id (mulberry32 of h32(id + tag)), drawn
// in a fixed order, so a lot that cannot take a part does not move the others. No Math.random, no position or name typed in. Condition is
// rec.cond only (the builder's own draw, the same in every district) through the builder's own wear mix; nothing is boarded or piled up.
//   1  detached garages at the back of about 45 % of capes and two-storeys with no attached garage, with the drive carried to them
//   2  back chain-link and side fences deeper in the yard (past the furniture's own runs), low hedges along the front
//   3  forms: proper cape dormers with windows, the ranch's picture window, the split's level band and brick base, door hoods and gables
//   4  facade skins from the lab's D2P palettes (siding, brick, asbestos shingle, painted brick), stepped by lot
//   5  back yards: sheds, swing sets, clotheslines, garden plots, a big back tree
//   6  street trees every 12 m along the avenues, kept off drives, walks, poles and corners
// Neighbours: a house's parts are drawn per chunk (chunk hook), where every building of the chunk is known; a part stays out of any other
// building's footprint (and its garage, wing and trunks) and off the roads. A house whose next-door lot lies in another chunk draws no
// detached garage (what stands there is not known), so nothing here can land in a neighbour's drive.
import { box, patch, WU, NU, frameOf, rgb, mix, shade, mulberry, h32, gableRoof, shedRoof, cyl, recipeOf, fineOf, tint, LAB_LEAF, GROWN, HEDGES, WOODS, furniture, Geo, windowAt } from './fs-kits.js';
import { bareTree, isBare, evergreen } from './trees.js';
import { frontGap, nearRoad } from './fs-fine.js';

// the lab's D2 palettes (D2P)
const D2P = {
  siding: ['#e8e2d0', '#c9d6cf', '#d9c8a8', '#b9c7d4', '#efe9dc', '#c7b9a2', '#9fb3a0', '#e6cfa0', '#d7b4a6', '#a9b7bb', '#f2ece0', '#c3c9b8'],
  brick: ['#9c4a34', '#a85a3e', '#8e4a3a', '#b0623f', '#7f3f30', '#a0533c', '#8a5a48', '#b88a6a', '#6e4a3e', '#c19a7c'],
  asb: ['#e6e0d2', '#d6d8d0', '#c9cfc6', '#e2d5bf', '#cfd6dc'], pbrick: ['#efe9dc', '#d8d6cc', '#c9d1cc', '#e2d6c2'],
  gdoor: ['#ece8df', '#d8d2c4', '#e4dfd2'], shed: ['#b8a58a', '#a58a6a', '#c9c1b2', '#8f9a8a'], sroof: ['#4a4a4f', '#5a4f48', '#6b6560', '#3f4650'],
  garage: [['#e8e2d0', 1], ['#c9c1b2', 1], ['#b8a58a', 14], ['#9c4a34', 2], ['#d8d2c4', 1]], // clapboard, board and brick
};
const GREY = '#a8a398', SK = 0.012, MULCH = ['#4a3426', '#5a3a28'];
const wear = (hex, cond) => (cond === 0 ? hex : mix(hex, GREY, cond === 1 ? 0.1 : 0.28)); // the builder's own mix (fs-kits.js)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pk = (R, a) => a[Math.floor(R() * a.length)];
const wpk = (R, o) => { const e = Object.entries(o), t = e.reduce((a, [, v]) => a + v, 0); let x = R() * t; for (const [k, v] of e) if ((x -= v) < 0) return k; return e[0][0]; };
const rs = (b, tag) => mulberry(h32(b.building_id + tag));

// ---------- small shapes ----------
function wallQ(g, T, plane, val, a0, a1, y0, y1, sg, c, k, ph) { // a wall quad on the plane v = val (sg: the side it faces) or u = val
  const P = plane === 'v' ? (a, y) => WU(T, a, val, y) : (a, y) => WU(T, val, a, y);
  g.quad(P(a0, y0), P(a1, y0), P(a1, y1), P(a0, y1), plane === 'v' ? NU(T, 0, sg) : NU(T, sg, 0), c, k, ph);
}
function gableQ(g, T, plane, val, a0, a1, am, y0, y1, sg, c, k, ph) { // a gable end: base a0..a1 at y0, apex (am, y1)
  const P = plane === 'v' ? (a, y) => WU(T, a, val, y) : (a, y) => WU(T, val, a, y);
  g.tri(P(a0, y0), P(a1, y0), P(am, y1), plane === 'v' ? NU(T, 0, sg) : NU(T, sg, 0), c, k, ph);
}
// thin things seen from both sides: a quad facing +-v along u (qv) or +-u along v (qu)
const qv = (g, T, u0, u1, v0, y0, y1, c, k, ph = 128, o = 0) => { for (const s of [-1, 1]) { const v = v0 + s * o; g.quad(WU(T, u0, v, y0), WU(T, u1, v, y0), WU(T, u1, v, y1), WU(T, u0, v, y1), NU(T, 0, s), c, k, ph); } }; // o: how far each face stands out on its own side
const qu = (g, T, u0, v0, v1, y0, y1, c, k, ph = 128, o = 0) => { for (const s of [-1, 1]) { const u = u0 + s * o; g.quad(WU(T, u, v0, y0), WU(T, u, v1, y0), WU(T, u, v1, y1), WU(T, u, v0, y1), NU(T, s, 0), c, k, ph); } };
const flatQ = (g, T, u0, u1, v0, v1, y, c, k, ph = 128) => g.quad(WU(T, u0, v0, y), WU(T, u1, v0, y), WU(T, u1, v1, y), WU(T, u0, v1, y), [0, 1, 0], c, k, ph);
// a round lobe at two thirds of the lab's cost: three rings of eight and a pole at each end (26 vertices, 48 faces), smooth normals, wound outward
function blob(g, T, cu, cv, cy, r, ry, c, ph, slim) {
  const b0 = g.n, N = slim ? 7 : 8, LAT = slim ? [-0.45, 0.45] : [-0.95, 0, 0.95], R_ = LAT.length, off = (ph % 7) * 0.4;
  const vtx = (x, y, z) => { const w = WU(T, cu + x * r, cv + z * r, cy + y * ry), nx = x / r, ny = y / ry, nz = z / r, L = Math.hypot(nx, ny, nz) || 1, n = NU(T, nx / L, nz / L); g.vert(w[0], w[1], w[2], n[0], ny / L, n[2], c, 8, ph); };
  for (const lat of LAT) for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + off; vtx(Math.cos(a) * Math.cos(lat), Math.sin(lat), Math.sin(a) * Math.cos(lat)); }
  vtx(0, 1, 0); vtx(0, -1, 0);
  const top = b0 + R_ * N, bot = top + 1, P = (i) => [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]];
  const tri = (a, b2, c2) => { const A = P(a), B = P(b2), C = P(c2), x = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), y = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), z = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (x * g.nrm[a * 3] + y * g.nrm[a * 3 + 1] + z * g.nrm[a * 3 + 2] >= 0) g.idx.push(a, b2, c2); else g.idx.push(a, c2, b2); };
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N; tri(bot, b0 + i, b0 + j); tri(top, b0 + (R_ - 1) * N + i, b0 + (R_ - 1) * N + j);
    for (let lo = 0; lo < R_ - 1; lo++) { const A = b0 + lo * N, B = A + N; tri(A + i, A + j, B + j); tri(A + i, B + j, B + i); }
  }
}
// a tree: a trunk and `n` lobes (the lab's tree(), cheaper lobes where the chunk's bytes matter)
function tree2(g, T, cu, cv, s, f, lc, ph, n) {
  { const [x, , z] = WU(T, cu, cv, 0); if (isBare(x, z)) { bareTree(g, x, z, s * f * (n === 1 ? 1.05 : 0.95), ph, true); return; } }
  const q = mulberry((ph * 2654435761 + Math.round(cu * 131 + cv * 17) + 54321) >>> 0 || 1), S = s * f, warm = q() - 0.5;
  if (n === 1) { const hw = 0.2 * S + 0.05, tc = rgb('#5b4332'); qv(g, T, cu - hw, cu + hw, cv, 0, 3.7 * S, tc, 14, ph); qu(g, T, cu, cv - hw, cv + hw, 0, 3.7 * S, tc, 14, ph); } // one lobe: a crossed pair of quads for the trunk
  else box(g, T, cu, cv, 0, 0.4 * S + 0.1, 0.4 * S + 0.1, 3.7 * S, rgb('#5b4332'), 14, ph, { noTop: true });
  for (let k = 0; k < n; k++) {
    const r = (1.7 + q()) * S * (n === 1 ? 1.3 : 1), ox = (q() - 0.5) * 2 * S, oz = (q() - 0.5) * 2 * S, cy = (3.8 + q() * 1.8) * S;
    blob(g, T, cu + ox, cv + oz, cy, r, r * 0.88, tint(lc, q(), warm), (ph + k * 29) % 256, n === 1);
  }
}

// ---------- what the building hook leaves for the chunk hook (a pure function of the building, rebuilt on every call) ----------
const INFO = new Map();
// what the passes drew (counts always; the placed parts' footprints only while a test asks for them: TALLY.keep)
export const TALLY = { keep: false, placed: [] };
const tally = (k, n = 1) => { TALLY[k] = (TALLY[k] || 0) + n; };
const placedAt = (b, kind, u, v, w, d) => { if (TALLY.keep) TALLY.placed.push({ id: b.building_id, kind, u, v, w, d }); };
const LOT = 16, BACK = 28; // the plan's lots are 16 m wide; the yard's back line is 28 m behind the front face

export default {
  building(fine, cars, b, rec, county) {
    if (b.era_kit !== 'larkin' || b.kind !== 'house' || !rec.house || !fine) return;
    house(fine, b, rec, county);
  },
  chunk(fine, cars, list, cx, cz, county, near = []) {
    if (!fine || !county) return;
    const hs = list.filter((b) => INFO.has(b.building_id));
    if (hs.length) yards(fine, near.length ? [...list, ...near] : list, cx, cz, county, hs);
    for (const b of hs) INFO.delete(b.building_id);
  },
};

// ---------- the house: skin, forms, entry ----------
function house(g, b, rec, county) {
  const H = rec.house, T = frameOf(b), cond = rec.cond | 0, Q = recipeOf(b), { w, d, fnd, wallH, rise, y1, doorU, garage } = H, o = SK;
  const F = fineOf(b), m = H.m;
  const info = { H, cond, wall: H.wall, wk: H.wk, gableC: H.wall, gableK: H.wk, extra: [], trees: (rec.trees || []).map(([u, v]) => [u, v]), fx: {} };
  furniture(new Geo(), b, mulberry((b.recipe ^ 0x5bd1e995) >>> 0 || 1), null, info.fx); // what the furniture pass drew (pole, back and side runs), to stay clear of it
  // what the builder and fs-fine.js leave standing around the house: its attached garage, a side wing, a tired house's shed
  if (garage) info.extra.push([H.gu, 1, 3.6, d * 0.8]);
  if (F && F.wing === 's') { const side = garage ? -garage : (h32(b.building_id) & 1) ? 1 : -1, wd = Math.max(4, d * 0.72); info.extra.push([side * (w / 2 + 1.6), (d - wd) / 2, 3.4, wd]); }
  if (cond === 2) info.extra.push([0, d / 2 + 4, 2.6, 3.2]);
  // ---- 4. facade skin ----
  const R = rs(b, '#lk-skin'), x0 = R(), cls = wpk(R, { siding: 5, brick: 3, asb: 2, pbrick: 1 }), x1 = R(), x2 = R(), ph = Math.floor(R() * 255);
  tally('houses');
  if (x0 < 0.55) {
    tally('skin');
    const rk = Q.rank, step = Math.floor(rk / 12), idx = (n, mul, add = 0) => (Q.kh + rk * mul + step + add) % n;
    const hex = cls === 'siding' ? D2P.siding[idx(12, 5)] : cls === 'brick' ? D2P.brick[idx(10, 3)] : cls === 'asb' ? D2P.asb[idx(5, 2)] : D2P.pbrick[idx(4, 1)];
    const isBrick = cls === 'brick' || cls === 'pbrick', C = rgb(wear(hex, cond)), K = isBrick ? 2 : 1;
    const gC = isBrick && cls === 'brick' ? rgb(wear(D2P.siding[idx(12, 5, 3)], cond)) : C, gK = isBrick && cls === 'brick' ? 1 : K; // a brick house's gables are siding (the lab's gableC)
    wallQ(g, T, 'v', -d / 2 - o, -w / 2, w / 2, fnd, fnd + wallH, -1, C, K, ph);
    wallQ(g, T, 'v', d / 2 + o, -w / 2, w / 2, fnd, fnd + wallH, 1, C, K, ph);
    for (const s of [-1, 1]) wallQ(g, T, 'u', s * (w / 2 + o), -d / 2, d / 2, fnd, fnd + wallH, s, C, K, ph);
    if (!H.hipped) { const hr = (rise * (d / 2)) / ((d + 0.8) / 2) - 0.01; for (const s of [-1, 1]) gableQ(g, T, 'u', s * (w / 2 + o), -d / 2, d / 2, 0, y1, y1 + hr, s, gC, gK, ph); }
    if (garage) { // the attached garage's front, outer side, back and gable in the same finish
      const gw = 3.6, gdp = d * 0.8, gh = Math.max(2.9, wallH * 0.85), gu = H.gu, gfv = 1 - gdp / 2, ou = gu + garage * (gw / 2 + o);
      wallQ(g, T, 'v', gfv - o, gu - gw / 2, gu + gw / 2, fnd, fnd + gh, -1, C, K, ph);
      wallQ(g, T, 'v', 1 + gdp / 2 + o, gu - gw / 2, gu + gw / 2, fnd, fnd + gh, 1, C, K, ph);
      wallQ(g, T, 'u', ou, 1 - gdp / 2, 1 + gdp / 2, fnd, fnd + gh, garage, C, K, ph);
      gableQ(g, T, 'u', ou, 1 - gdp / 2, 1 + gdp / 2, 1, fnd + gh, fnd + gh + 1.3 * (gdp / 2) / ((gdp + 0.8) / 2) - 0.01, garage, gC, gK, ph);
    }
    if (cls === 'siding' && m === 'ranch' && x1 < 0.3) { // a brick wainscot on the front of some ranches
      const bc = rgb(wear(D2P.brick[idx(10, 3, 4)], cond)), hb = 1.05;
      wallQ(g, T, 'v', -d / 2 - o - 0.004, -w / 2, w / 2, fnd, fnd + hb, -1, bc, 2, ph);
      patch(g, { ...T }, { cu: 0, cv: 0, y0: fnd, w, d, h: wallH }, 'f', 0, hb - 0.03, w, 0.1, 0.02, rgb(wear(H.trim, cond)), 0, 128);
    }
    info.wall = C; info.wk = K; info.gableC = gC; info.gableK = gK;
  }
  const wallC = info.wall, wallK = info.wk;
  const Rf = rs(b, '#lk-form');
  const xd = wpk(Rf, { none: 3, two: 4, shed: 2, three: 1 }), xp = Rf(), xh = wpk(Rf, { flat: 4, gable: 4, none: 2 }), xb = Rf(), xg2 = Rf(), xs = Rf(), xs2 = Rf(), phf = Math.floor(Rf() * 255);
  const trim = rgb(wear(H.trim, cond)), M = { cu: 0, cv: 0, y0: fnd, w, d, h: wallH };
  const roofAt = (v) => y1 + rise * Math.max(0, 1 - Math.abs(v) / (d / 2 + 0.4)); // the roof's height at v on the front slope
  // ---- 3. cape dormers: a real front dormer (wall, window, roof) where the builder's are only nubs ----
  if (m === 'cape' && xd !== 'none') {
    const vf = -d / 2 + 0.95, hw = 0.85, dd = 1.5, yb = roofAt(vf) - 0.04, shed = xd === 'shed', us = xd === 'shed' ? [0] : xd === 'two' ? [-w * 0.25, w * 0.25] : [-w * 0.3, 0, w * 0.3];
    for (const u of us) {
      tally('dormers');
      const dw = shed ? Math.min(w * 0.5, 4.6) : 1.5, cv = vf + dd / 2, DM = { cu: u, cv, y0: yb, w: dw, d: dd, h: hw };
      wallQ(g, T, 'v', vf, u - dw / 2, u + dw / 2, yb, yb + hw, -1, wallC, wallK, phf); for (const e of [-1, 1]) wallQ(g, T, 'u', u + e * dw / 2, vf, vf + dd, yb, yb + hw, e, wallC, wallK, phf); // the front and the cheeks
      if (shed) shedRoof(g, T, u, cv, yb + hw, dw, dd, 0.3, H.roof, 3, phf, true, 0.12);
      else { const ov = 0.12, hy = yb + hw, rr = 0.38, A = WU(T, u - dw / 2 - ov, vf - ov, hy), B = WU(T, u, vf - ov, hy + rr), Cc = WU(T, u, vf + dd + ov, hy + rr), D = WU(T, u - dw / 2 - ov, vf + dd + ov, hy), E = WU(T, u + dw / 2 + ov, vf - ov, hy), F = WU(T, u + dw / 2 + ov, vf + dd + ov, hy), nl = (e) => { const L = Math.hypot(rr, dw / 2 + ov); const n = NU(T, e * rr / L, 0); return [n[0], (dw / 2 + ov) / L, n[2]]; };
        g.quad(A, B, Cc, D, nl(-1), H.roof, 3, phf); g.quad(E, F, Cc, B, nl(1), H.roof, 3, phf); gableQ(g, T, 'v', vf - ov, u - dw / 2, u + dw / 2, u, hy, hy + rr * (dw / 2) / (dw / 2 + ov), -1, wallC, wallK, phf); }
      const nw = shed ? 2 : 1, ww = 0.6, st = dw / nw;
      for (let k = 0; k < nw; k++) windowAt(g, T, DM, 'f', -dw / 2 + st * (k + 0.5), 0.14, ww, 0.55, { trim: H.trim, glass: '#3d4e5c' }, rs(b, '#lk-dw' + u + k));
    }
  }
  // ---- 3. ranch picture window: a wide pane in a frame over the end window farthest from the door ----
  if (m === 'ranch' && xp < 0.6) {
    const ws = rec.win.filter((e) => e.face === 'f' && e.M.cu === 0 && e.M.cv === 0 && e.M.w === w && Math.abs(e.u - doorU) > 2.0).sort((a, c) => Math.abs(c.u - doorU) - Math.abs(a.u - doorU));
    const e = ws[0];
    if (e) {
      const nearest = Math.min(...rec.win.filter((o2) => o2 !== e && o2.face === 'f' && o2.M.w === w).map((o2) => Math.abs(o2.u - e.u)), Math.abs(doorU - e.u) - 0.2, 9), pw = Math.min(2.6, 2 * (nearest - 0.95 - 0.1));
      if (pw >= 1.7 && Math.abs(e.u) + pw / 2 < w / 2 - 0.5) {
        tally('pictures');
        const fr = rgb(wear(H.trim, cond)), gl = rgb('#3d4e5c'), y = 0.78, gh = 1.35;
        patch(g, T, M, 'f', e.u, y - 0.12, pw + 0.3, gh + 0.24, 0.07, fr, 0, 128);
        patch(g, T, M, 'f', e.u, y, pw, gh, 0.095, gl, 7, Math.floor(rs(b, '#lk-pic')() * 255));
        patch(g, T, M, 'f', e.u, y, 0.06, gh, 0.105, fr, 0, 128);
        for (const s of [-1, 1]) patch(g, T, M, 'f', e.u + s * pw * 0.28, y, 0.04, gh, 0.105, fr, 0, 128);
        box(g, T, e.u, -d / 2 - 0.12, y - 0.2, pw + 0.5, 0.26, 0.1, fr, 0, 128);
      }
    }
  }
  // ---- 3. split-level: the offset floors read through a band across the front, and a brick base on one side ----
  if (m === 'split') {
    tally('bands');
    patch(g, T, M, 'f', 0, 2.5, w, 0.24, 0.035, trim, 0, 128);
    if (xb < 0.55) {
      const bc = rgb(wear(pk(rs(b, '#lk-sb'), D2P.brick), cond)), left = doorU > 0, a0 = left ? -w / 2 : doorU + 0.85, a1 = left ? doorU - 0.85 : w / 2;
      if (a1 - a0 > 1.5) { wallQ(g, T, 'v', -d / 2 - o - 0.004, a0, a1, fnd, fnd + 0.82, -1, bc, 2, phf); patch(g, T, M, 'f', (a0 + a1) / 2, 0.8, a1 - a0, 0.09, 0.025, trim, 0, 128); }
    }
  }
  // ---- 3. door hoods and gabled porches ----
  if (F && F.porch === 'stoop' && xh !== 'none') { // the plain stoop gets a flat hood on brackets or a small gable hood
    const hv = -d / 2 - 0.55, hwid = 2.0; tally(xh === 'flat' ? 'flatHoods' : 'gableHoods');
    if (xh === 'flat') box(g, T, doorU, hv, fnd + 2.3, hwid, 1.1, 0.12, trim, 0, 128, { topC: rgb(wear('#6b6560', cond)), topK: 18 });
    else gableRoof(g, T, doorU, hv, fnd + 2.3, hwid, 1.1, 0.55, H.roof, 3, phf, { ridge: 'v', endC: trim, endK: 0, ov: 0.08 });
    for (const s of [-1, 1]) box(g, T, doorU + s * (hwid / 2 - 0.12), -d / 2 - 1.0, 0.62, 0.08, 0.08, fnd + 2.3 - 0.62, trim, 0, 128, { noTop: true }); // two slim posts down to the stoop
  } else if (H.porchy && xs < 0.3) { // a gabled pediment over the door, on top of the builder's shed porch roof
    tally('porchGables');
    const pw = Math.min(w * 0.9, 6.5), pu = clamp(doorU, -w / 2 + pw / 2, w / 2 - pw / 2), gu = clamp(doorU, pu - pw / 2 + 1.4, pu + pw / 2 - 1.4);
    gableRoof(g, T, gu, -d / 2 - 1.05, fnd + 2.5, 2.6, 2.0, 0.8, H.roof, 3, phf, { ridge: 'v', endC: trim, endK: 0, ov: 0.1 });
  }
  INFO.set(b.building_id, info);
}

// ---------- the chunk: garages, fences, hedges, back yards, street trees ----------
const SIG = new WeakMap(); // county -> street_id -> road kind
const kindOfStreet = (county, id) => { let m = SIG.get(county); if (!m) { m = new Map(); for (const r of county.roads) if (!m.has(r.street_id)) m.set(r.street_id, r.kind); SIG.set(county, m); } return m.get(id); };

function yards(g, list, cx, cz, county, hs) {
  const x0 = cx * 300, z0 = cz * 300;
  const rects = new Map(); // id -> [[cu, cv, w, d, tag]] every footprint and part standing in the chunk (the builder's, then ours as they are placed)
  for (const o of list) { const I = INFO.get(o.building_id), r = [[0, 0, o.w, o.d]]; if (I) for (const e of I.extra) r.push(e); rects.set(o.building_id, r); }
  const frames = list.map((o) => ({ o, c: Math.cos(o.ry), s: Math.sin(o.ry) }));
  // is (x, z) with `pad` to spare inside any building, part, or road?
  const hit = (x, z, pad) => {
    for (const q of frames) { const dx = x - q.o.x, dz = z - q.o.z; if (dx * dx + dz * dz > 1600) continue; const u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c; for (const [cu, cv, w, d] of rects.get(q.o.building_id)) if (Math.abs(u - cu) < w / 2 + pad && Math.abs(v - cv) < d / 2 + pad) return true; }
    return false;
  };
  const trunk = (x, z, pad) => { for (const q of frames) { const I = INFO.get(q.o.building_id); if (!I) continue; const dx = x - q.o.x, dz = z - q.o.z; if (dx * dx + dz * dz > 900) continue; const u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c; for (const [tu, tv] of I.trees) if (Math.hypot(u - tu, v - tv) < pad) return true; } return false; };
  const placedTrunks = [];
  const free = (T, u, v, pad, road = pad) => { const [x, , z] = WU(T, u, v, 0); return !hit(x, z, pad) && !nearRoad(county, x, z, road); };
  const inChunk = (T, u, v) => { const [x, , z] = WU(T, u, v, 0); return x > x0 + 0.5 && x < x0 + 299.5 && z > z0 + 0.5 && z < z0 + 299.5; };
  // which way along the street is the next lot, in a house's frame (+1 or -1 along u): from any two neighbours on the same side of the street
  const dirOf = new Map(), groups = new Map();
  for (const o of hs) { const k = o.street_id + '|' + o.side; (groups.get(k) || groups.set(k, []).get(k)).push(o); }
  for (const [k, a] of groups) { a.sort((p, q) => p.along - q.along); for (let i = 1; i < a.length; i++) { const p = a[i - 1], q = a[i], dl = q.along - p.along; if (dl > 8 && dl < 30) { const c = Math.cos(p.ry), s = Math.sin(p.ry), u = (q.x - p.x) * c - (q.z - p.z) * s; dirOf.set(k, u > 0 ? 1 : -1); break; } } }
  // an avenue's lots, in order, for the street trees' 12 m grid
  const avenue = (o) => kindOfStreet(county, o.street_id) === 'avenue';

  for (const b of hs) {
    const I = INFO.get(b.building_id), H = I.H, T = frameOf(b), { w, d, fnd, wallH, doorU, garage } = H, cond = I.cond, fx = I.fx, gap = clamp(frontGap(county, b), 2, 12);
    const sg = dirOf.get(b.street_id + '|' + b.side) || 0; // the side of the next lot along the street; every house draws its lot-line parts on this side only, so no line is drawn twice
    const vB = -d / 2 + BACK, vb = d / 2 + 6.5, mine = rects.get(b.building_id);
    const Rg = rs(b, '#lk-gar'), xg = Rg(), cl = Rg(), dm = wpk(Rg, { conc: 5, asphalt: 3, gravel: 1 }), gk = wpk(Rg, { clap: 3, board: 2, brick: 2 }), gdc = pk(Rg, D2P.gdoor), gph = Math.floor(Rg() * 255);
    const Rf = rs(b, '#lk-fence'), xbk = Rf(), xsd = Rf(), ksd = wpk(Rf, { chain: 2, privacy: 1, picket: 1, hedge: 1 }), xfh = Rf(), fph = Math.floor(Rf() * 255);
    const Ry = rs(b, '#lk-yard'), xsh = Ry(), xsw = Ry(), xcl = Ry(), xga = Ry(), xtr = Ry();
    const lane = []; // [u0, u1, v0, v1] strips that must stay clear of trees and hedges
    if (garage) lane.push([H.gu - 1.6, H.gu + 1.6, -d / 2 - gap - 0.2, -d / 2 + 1]);

    // ---- 1. a detached garage at the back, with its drive ----
    if ((b.model === 'cape' || b.model === 'two') && !garage) tally('garageCandidates');
    // the drive runs on the side of the next lot along the street; failing that, on the other side where that lot is in this chunk too (then the garages there are all known)
    if ((b.model === 'cape' || b.model === 'two') && !garage && xg < 0.45 && sg) for (const sd of [sg, -sg]) {
      if (I.garage) break;
      const solidBack = fx.back && ['privacy', 'hedge', 'picket'].includes(fx.back.kind), ud = sd * (w / 2 + 1.4), gw = 3.5, gdp = 5.0, gv0 = solidBack ? d / 2 + 0.9 : d / 2 + 7.4, gv1 = gv0 + gdp, vstart = -d / 2 - gap + 0.3; // behind the house's own solid back fence, or beyond a chain-link one
      let ok = inChunk(T, sd * LOT, 0) && inChunk(T, ud, gv1 + 1) && inChunk(T, ud, vstart);
      if (ok && gv1 > vB - 0.7) ok = false;
      for (let v = vstart + 0.6; ok && v < gv1 + 0.5; v += 0.6) for (const du of v < gv0 - 0.4 ? [-1.0, 0, 1.0] : [-1.75, -0.9, 0, 0.9, 1.75]) { const [x, , z] = WU(T, ud + du, v, 0); if (hit(x, z, 0.3) || trunk(x, z, 0.5) || (v > d / 2 && nearRoad(county, x, z, 1.5))) { ok = false; break; } }
      if (ok && (fx.pole && Math.hypot(fx.pole[0] - ud, fx.pole[1] - ((vstart + gv0) / 2)) < 0.01)) ok = false;
      if (ok) {
        const H0 = I.H, rr = (hex, k) => rgb(wear(hex, cond)), kind = gk, pal = kind === 'brick' ? D2P.garage[3] : kind === 'board' ? D2P.garage[2] : D2P.garage[0 + (cl < 0.5 ? 0 : 1)];
        const wc = kind === 'clap' ? (cl < 0.5 ? I.wall : rr(pal[0])) : rr(pal[0]), wkk = kind === 'clap' ? (cl < 0.5 ? I.wk : 1) : pal[1], cv = (gv0 + gv1) / 2, gh = 2.4, T0 = T;
        // the drive from the street to the garage
        const dc = rgb(dm === 'conc' ? '#bdb8ae' : dm === 'asphalt' ? '#55555a' : '#9a8e7c'), dk = dm === 'conc' ? 6 : dm === 'asphalt' ? 5 : 11;
        flatQ(g, T0, ud - 1.1, ud + 1.1, vstart, gv0 + 0.3, 0.108, dc, dk, 100);
        flatQ(g, T0, ud - 1.75, ud + 1.75, gv0 - 0.4, gv0 + 0.3, 0.109, dc, dk, 100); // the apron in front of the door
        box(g, T0, ud, cv, 0, gw, gdp, gh, wc, wkk, gph, { noTop: true });
        gableRoof(g, T0, ud, cv, gh, gw, gdp, 1.15, H0.roof, 3, gph, { ridge: 'v', endC: wc, endK: wkk, ov: 0.3 });
        const GM = { cu: ud, cv, y0: 0, w: gw, d: gdp, h: gh }, dr = rgb(wear(gdc, cond)), line = rgb(shade(wear(gdc, cond), 0.8));
        patch(g, T0, GM, 'f', 0, 0, gw - 0.5, 2.25, 0.04, rgb(wear(H0.trim, cond)), 0, 128);
        patch(g, T0, GM, 'f', 0, 0, gw - 0.8, 2.1, 0.06, dr, 0, 128);
        for (const y of [0.55, 1.1, 1.65]) patch(g, T0, GM, 'f', 0, y, gw - 0.8, 0.04, 0.07, line, 0, 128);
        windowAt(g, T0, GM, sd > 0 ? 'l' : 'r', 0.2, 1.1, 0.7, 0.6, { trim: H0.trim, glass: '#3d4e5c' }, rs(b, '#lk-gw'));
        mine.push([ud, cv, gw + 0.5, gdp + 0.5]); mine.push([ud, (vstart + gv0) / 2, 2.6, gv0 - vstart]);
        lane.push([ud - 1.3, ud + 1.3, vstart, gv1 + 0.5]);
        I.garage = { ud, gv0, gv1 }; tally('garages'); placedAt(b, 'garage', ud, cv, gw, gdp); placedAt(b, 'drive', ud, (vstart + gv0) / 2, 2.2, gv0 - vstart);
      }
    }

    // ---- 2. fences deeper in the yard, hedges along the front ----
    const segs = (T2, au, a0, a1, c, ok, step = 0.5) => { // free runs of the line (along u at v = c, or along v at u = c)
      const out = []; let s = null;
      for (let t = a0; t <= a1 + 1e-6; t += step) { const f = ok(au ? t : c, au ? c : t); if (f) { if (s == null) s = t; } else if (s != null) { if (t - step - s > 1) out.push([s, t - step]); s = null; } }
      if (s != null && a1 - s > 1) out.push([s, a1]); void T2; return out;
    };
    const fenceRun = (kind, au, c, a0, a1) => {
      const L = a1 - a0, ph = fph, mid = (a0 + a1) / 2, n = Math.max(1, Math.ceil(L / (kind === 'picket' ? 4.0 : 10.0)));
      const W = (t) => (au ? [t, c] : [c, t]), face = au ? (y0, y1, col, k, e = 0) => qv(g, T, a0 - e, a1 + e, c, y0, y1, col, k, ph) : (y0, y1, col, k, e = 0) => qu(g, T, c, a0 - e, a1 + e, y0, y1, col, k, ph);
      const post = (t, h, col, k) => { const [u, v] = W(t); if (au) qv(g, T, u - 0.035, u + 0.035, v, 0, h, col, k, ph, 0.01); else qu(g, T, u, v - 0.035, v + 0.035, 0, h, col, k, ph, 0.01); }; // seen across the fence, 1 cm out from it
      if (kind === 'chain') { const pc = rgb('#9aa0a5'); face(0.05, 1.24, rgb('#a7adb2'), 12); for (let i = 0; i <= n; i++) post(a0 + (L * i) / n, 1.25, pc, 12); }
      else if (kind === 'privacy') { const wc = rgb(WOODS[ph & 3]); face(0, 1.85, wc, 14); for (let i = 0; i <= n; i++) post(a0 + (L * i) / n, 1.9, rgb('#6e5b47'), 14); }
      else if (kind === 'picket') { const pc = rgb('#ece9e2'); face(0.15, 0.22, pc, 0); face(0.6, 0.67, pc, 0); for (let i = 0; i <= n; i++) post(a0 + (L * i) / n, 1.0, pc, 0); }
      else { const hc = evergreen(rgb(HEDGES[ph % 3])), hh = 0.95 + (ph & 7) * 0.05, [u, v] = W(mid); if (au) box(g, T, u, v, 0, L, 0.9, hh, hc, 8, ph); else box(g, T, u, v, 0, 0.9, L, hh, hc, 8, ph); } // a hedge
    };
    const fl = {};
    const clearLine = (u, v) => free(T, u, v, 0.35, 0.6) && !trunk(...WU(T, u, v, 0).filter((_, i) => i !== 1), 0.6);
    // the back line across the lot (chain-link, about half the lots): to the lot lines
    if (xbk < 0.5) for (const [a, c] of segs(T, true, -LOT / 2, LOT / 2, vB, clearLine)) { fenceRun('chain', true, vB, a, c); tally('backFenceRuns'); fl.back = 1; placedAt(b, 'fence', (a + c) / 2, vB, c - a, 0.1); }
    // a side fence past the furniture's own runs, on the next lot's side only
    if (xsd < 0.45 && sg && vB - vb > 3) for (const [a, c] of segs(T, false, vb + 0.4, vB, sg * LOT / 2, clearLine)) { fenceRun(ksd, false, sg * LOT / 2, a, c); tally('sideFenceRuns'); fl.side = 1; placedAt(b, 'fence', sg * LOT / 2, (a + c) / 2, 0.1, c - a); }
    // low hedges along the front, with gaps for the walk, the drives and the pole
    if (xfh < 0.2) {
      const hv = -d / 2 - gap + 2.7, gaps = [[doorU - 1.0, doorU + 1.0], ...lane.map(([u0, u1]) => [u0 - 0.2, u1 + 0.2])];
      if (fx.pole) gaps.push([fx.pole[0] - 0.7, fx.pole[0] + 0.7]);
      for (const [a, c] of segs(T, true, -6.8, 6.8, hv, (u, v) => !gaps.some(([p, q]) => u >= p && u <= q) && free(T, u, v, 0.4, 0.5) && !trunk(...WU(T, u, v, 0).filter((_, i) => i !== 1), 0.8), 0.4)) { fenceRun('hedge', true, hv, a, c); tally('hedgeRuns'); fl.hedge = 1; placedAt(b, 'hedge', (a + c) / 2, hv, c - a, 0.9); }
    }

    tally('backFences', fl.back | 0); tally('sideFences', fl.side | 0); tally('hedges', fl.hedge | 0);
    // ---- 5. back yards: the rear zone behind the furniture's back fence, clear of the garage and its drive ----
    const zv0 = vb + 0.9, zv1 = vB - 0.7, claimed = []; // claimed: [u0, u1, v0, v1] of what is already out there
    const gar = I.garage; if (gar) claimed.push([gar.ud - 2.4, gar.ud + 2.4, gar.gv0 - 0.5, gar.gv1 + 0.6]);
    if (cond === 2) claimed.push([-1.9, 1.9, d / 2 + 2.2, d / 2 + 5.8]);
    const overlap = (u0, u1, v0, v1) => claimed.some(([a, c, e, f]) => u0 < c && u1 > a && v0 < f && v1 > e);
    const place = (tag, hw, hd, tries = 7) => { // a spot for something hw x hd (half sizes), by the item's own stream
      const R = rs(b, tag);
      for (let t = 0; t < tries; t++) {
        const u = (R() - 0.5) * (LOT - 2 * hw - 1.4), v = zv0 + hd + R() * Math.max(0, zv1 - zv0 - 2 * hd), k = R();
        if (v + hd > zv1 || v - hd < zv0) continue;
        if (overlap(u - hw, u + hw, v - hd, v + hd)) continue;
        if (![[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [0, 0]].every(([a, c]) => free(T, u + a, v + c, 0.3, 1.2) && !trunk(...WU(T, u + a, v + c, 0).filter((_, i) => i !== 1), 0.5))) continue;
        claimed.push([u - hw, u + hw, v - hd, v + hd]); mine.push([u, v, 2 * hw, 2 * hd]); return { u, v, k, R };
      }
      return null;
    };
    if (xsh < 0.3) { // a shed (kept to the lab's sizes)
      const sp = place('#lk-shed', 1.4, 1.7);
      if (sp) { tally('sheds'); placedAt(b, 'shed', sp.u, sp.v, 2.5, 2.8); const { u, v, k } = sp, pr = rs(b, '#lk-shed2'), kc = pk(pr, D2P.shed), isMetal = pr() < 0.25, wc = rgb(wear(isMetal ? '#9aa0a2' : kc, cond)), sw = 2.5, sd2 = 2.8, sh = 2.1;
        box(g, T, u, v, 0, sw, sd2, sh, wc, isMetal ? 12 : 14, Math.floor(k * 255), { noTop: true });
        gableRoof(g, T, u, v, sh, sw, sd2, 0.65, rgb(pk(pr, D2P.sroof)), 3, Math.floor(k * 255), { ridge: 'v', endC: wc, endK: isMetal ? 12 : 14, ov: 0.2 });
        patch(g, T, { cu: u, cv: v, y0: 0, w: sw, d: sd2, h: sh }, 'f', 0, 0, 1.2, 1.85, 0.04, rgb(shade(kc, 0.78)), 14, 128);
      }
    }
    if (xsw < 0.15) { // a swing set: two A-frames, a top bar, two swings on chains
      const sp = place('#lk-swing', 1.7, 1.2);
      if (sp) { tally('swings'); placedAt(b, 'swing', sp.u, sp.v, 3.4, 2.4); const { u, v } = sp, fc = rgb('#8a9096'), sc = rgb('#a33a2f'), ch = rgb('#555a5e');
        for (const e of [-1, 1]) { const eu = u + e * 1.5; qv(g, T, eu - 0.04, eu + 0.04, v - 0.55, 0, 2.0, fc, 12); qv(g, T, eu - 0.04, eu + 0.04, v + 0.55, 0, 2.0, fc, 12); qu(g, T, eu, v - 0.55, v + 0.55, 1.95, 2.0, fc, 12); }
        qv(g, T, u - 1.55, u + 1.55, v, 1.95, 2.05, fc, 12);
        for (const e of [-0.55, 0.55]) { qv(g, T, u + e - 0.015, u + e + 0.015, v, 0.5, 1.95, ch, 12); qv(g, T, u + e - 0.22, u + e + 0.22, v, 0.42, 0.5, sc, 0); flatQ(g, T, u + e - 0.22, u + e + 0.22, v - 0.08, v + 0.08, 0.5, sc, 0); } }
    }
    if (xcl < 0.16) { // a clothesline: two T-posts, a line, a few things drying
      const sp = place('#lk-line', 2.1, 0.5);
      if (sp) { tally('lines'); placedAt(b, 'line', sp.u, sp.v, 4.2, 1.0); const { u, v, R } = sp, pc = rgb('#6b6e70'), cols = ['#e8e4da', '#9fb3c8', '#c9a9a0', '#d8d2b0', '#7d8f9e'];
        for (const e of [-1, 1]) { qv(g, T, u + e * 1.9 - 0.035, u + e * 1.9 + 0.035, v, 0, 1.95, pc, 12); qv(g, T, u + e * 1.9 - 0.4, u + e * 1.9 + 0.4, v, 1.88, 1.93, pc, 12); }
        qv(g, T, u - 1.9, u + 1.9, v - 0.15, 1.86, 1.875, rgb('#d9d6cc'), 0);
        for (let k2 = 0, n = 2 + Math.floor(R() * 3); k2 < n; k2++) qv(g, T, u - 1.4 + k2 * (2.8 / Math.max(1, n - 1)) - 0.3, u - 1.4 + k2 * (2.8 / Math.max(1, n - 1)) + 0.3, v - 0.14, 1.15 + (k2 % 2) * 0.1, 1.84, rgb(cols[(Math.floor(R() * 7) + k2 * 2) % cols.length]), 0);
      }
    }
    if (xga < 0.15) { // a garden plot: turned earth and a few rows
      const sp = place('#lk-garden', 1.9, 1.3);
      if (sp) { tally('gardens'); placedAt(b, 'garden', sp.u, sp.v, 3.8, 2.6); const { u, v, R } = sp, M2 = rgb('#6f5a43'), rows = rgb('#4f7d3a'), n = 3 + Math.floor(R() * 2);
        box(g, T, u, v, 0, 3.8, 2.6, 0.08, M2, 11, 100, { noSides: true, topC: M2, topK: 11 });
        for (let k2 = 0; k2 < n; k2++) box(g, T, u, v - 0.95 + (k2 * 1.9) / (n - 1), 0.08, 3.4, 0.22, 0.14, rows, 8, 100, { noSides: true });
      }
    }
    if (xtr < 0.7) { // a big back tree: the lab's `big`, two lobes (fine only; Light has none)
      const Rt = rs(b, '#lk-tree'), s = 1.05 + Rt() * 0.4, sp = place('#lk-bt', 1.9, 1.9, 9);
      if (sp) { tally('backTrees'); placedAt(b, 'tree', sp.u, sp.v, 0.6, 0.6); const ph = Math.floor(Rt() * 255); tree2(g, T, sp.u, sp.v, s, GROWN.larkin, LAB_LEAF[ph % LAB_LEAF.length], ph, 1); placedTrunks.push(1); }
    }
  }

  // ---- 6. street trees  // ---- 6. street trees: every 12 m along each avenue, in the strip beside the road ----
  const seen = new Set();
  for (const b of hs) {
    if (!avenue(b)) continue; const sg = dirOf.get(b.street_id + '|' + b.side); if (!sg) continue;
    const I = INFO.get(b.building_id), H = I.H, T = frameOf(b), { d, doorU, garage } = H, gap = clamp(frontGap(county, b), 2, 12), ph0 = h32(b.street_id) % 12;
    for (let t = Math.ceil((b.along - LOT / 2 - ph0) / 12) * 12 + ph0; t < b.along + LOT / 2; t += 12) {
      if (t < b.along - LOT / 2 + 1e-6) continue;
      const u = sg * (t - b.along), v = -d / 2 - gap + 1.6, key = b.street_id + '|' + b.side + '|' + t; if (seen.has(key)) continue; seen.add(key);
      if (Math.abs(u) > LOT / 2 - 1.2) continue;
      const [x, , z] = WU(T, u, v, 0);
      if (x < x0 + 2 || x > x0 + 298 || z < z0 + 2 || z > z0 + 298) continue;
      if (Math.abs(u - doorU) < 1.4 || (garage && Math.abs(u - H.gu) < 2.4) || (I.garage && Math.abs(u - I.garage.ud) < 2.2)) continue;
      if (I.fx.pole && Math.hypot(u - I.fx.pole[0], v - I.fx.pole[1]) < 1.6) continue;
      if (hit(x, z, 0.8) || nearRoad(county, x, z, 1.0)) continue;
      // corners: a cross street close by along the strip, either way
      const ex = WU(T, u + 3.5, v, 0), ey = WU(T, u - 3.5, v, 0);
      if (nearRoad(county, ex[0], ex[2], 0.8) || nearRoad(county, ey[0], ey[2], 0.8)) continue;
      // a neighbour's drive: the next lots' attached-garage lanes (known when they are in this chunk)
      let clash = false;
      for (const o of hs) { const Io = INFO.get(o.building_id), c = Math.cos(o.ry), s = Math.sin(o.ry), dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz > 400) continue; const lu = dx * c - dz * s; if (Io.H.garage && Math.abs(lu - Io.H.gu) < 2.4) clash = true; if (Io.garage && Math.abs(lu - Io.garage.ud) < 2.2) clash = true; if (Io.trees.some(([tu, tv]) => { const lv = dx * s + dz * c; return Math.hypot(lu - tu, lv - tv) < 1.4; })) clash = true; }
      if (clash) continue;
      const R = mulberry(h32(b.street_id + '#lk-st' + t)), ph = Math.floor(R() * 255), s = 0.95 + R() * 0.3;
      tree2(g, T, u, v, s, GROWN.larkin, LAB_LEAF[ph % LAB_LEAF.length], ph, 2); tally('streetTrees'); placedAt(b, 'streetTree', u, v, 0.6, 0.6);
    }
  }
}
