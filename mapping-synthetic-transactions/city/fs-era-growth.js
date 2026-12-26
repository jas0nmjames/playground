// ===== Full scale · the 1965–90 growth era (plan-v3's new neighborhoods and the 1970s apartments), drawn as it stands fifty years on =====
// One form per model the plan names (tools/city_plan.mjs growthHouse, buildTownhouses, gardenSite and the shop strips):
//   splitfoyer     a low brick floor half in the ground, a siding floor over it, the front door between the two
//   ranch          one long low floor under one gable, a picture window, the garage at one end
//   contemporary   three masses under shed roofs that rise away from each other, tall narrow glass, a wood-clad garage
//   garagefront    the 1980s two-story house with its two-car garage in front of the door
//   townhouse_*    one home of an attached row: a brick or siding front, a mansard or a gable, every home a little forward or back of the next
//   apartment      a three-floor walk-up in brick with a shake mansard, balconies and a breezeway stair
//   strip          one shop of a strip: a glass front under a shake canopy on brick posts, its share of the parking lot in front
// growthBuilding(out, b, R) is buildBuilding's branch for era_kit 'growth' (city/fs-kits.js) and writes the same meshes it does. Colours come
// from recipeOf, so the no-repeat rule holds here too. The looks are Jason's pick of Dec 26, 2026: the original wood and brick beside homes
// that have since been painted, re-sided and re-roofed.
import { rgb, mix, shade, box, patch, windowAt, gableRoof, shedRoof, frameOf, WU, NU, nrmSlope, flatRect, car, tree, recipeOf, h32, PLAN } from './fs-kits.js';

const SHAKE = '#6a5a4c', DARK = '#3d4e5c', DOORS = '#5a4030', LAWN = ['#6c9a45', '#679343', '#748f48', '#7a9a4c'], ASPHALT = '#55565a';
const pick = (R, a) => a[Math.floor(R() * a.length)];
const brickOf = (Q) => Q.K.brick[(Q.kh + Q.rank * 3) % Q.K.brick.length];
const siding2 = (Q) => mix(Q.wall, '#ffffff', 0.4);
export const GROWTH_HOUSES = ['splitfoyer', 'ranch', 'contemporary', 'garagefront'];

// what a lot is worth of ground: lawn, the drive from the garage to the street, a walk, and trees that have had fifty years
function lot(out, T, b, R, u, dw, fv = -b.d / 2) { // fv: the wall the shrubs stand against
  const gap = PLAN.gap ? PLAN.gap(b) : null, len = gap == null ? 9 : Math.max(2.5, Math.min(gap, 16)), { w, d } = b, side = u < 0 ? -1 : 1;
  flatRect(out, 0, T, 0, 0.5, w + 7, d + 13, rgb(pick(R, LAWN)), 4, Math.floor(R() * 255));
  flatRect(out, 2, T, u, -d / 2 - len / 2, dw, len, rgb(pick(R, ['#aaa59b', '#8a8a8c', '#77777a'])), 6, 100);
  const cv = gap == null ? 6 : Math.min(6, len - 3.2);
  if (R() < 0.6 && cv >= 2.6) car(out, T, u, -d / 2 - cv, 0, R, 'drive');
  if (R() < 0.8) tree(out, T, -side * w * 0.34, -d / 2 - 4.6, 0.8 + R() * 0.4, R, 'shade', 1.3);
  if (R() < 0.7) tree(out, T, (R() < 0.5 ? -1 : 1) * w * 0.32, d / 2 + 4, 0.9 + R() * 0.5, R, 'shade', 1.35);
  for (let k = 0; k < 2; k++) if (R() < 0.7) tree(out, T, -side * (w * 0.18 + k * 1.7), fv - 0.9, 0.9, R, 'shrub');
}
function garageDoor(g, T, M, u, w, c) { patch(g, T, M, 'f', u, 0.05, w, 2.2, 0.05, rgb(c), 0, 128); for (const y of [0.6, 1.15, 1.7]) patch(g, T, M, 'f', u, y, w, 0.05, 0.07, rgb(mix(c, '#5a564e', 0.35)), 0, 128); }

function splitfoyer(out, T, b, Q, H, R, ph) {
  const g = out.solid, { w, d } = b, s = Q.rank % 2 ? 1 : -1, side = rgb(Q.wall), brick = rgb(brickOf(Q)), roof = rgb(shade(Q.roof, 1.35)), y1 = 5.0, rise = Math.max(1.2, b.h - y1);
  box(g, T, 0, 0.2, -0.2, w - 0.3, d - 0.6, 2.6, brick, 2, ph, { noTop: true });
  box(g, T, 0, 0, 2.4, w, d, 2.6, side, 1, ph, { noTop: true });
  gableRoof(g, T, 0, 0, y1, w, d, rise, roof, 3, ph, { endC: side, endK: 1 });
  const lo = { cu: 0, cv: 0.2, y0: 0, w: w - 0.3, d: d - 0.6, h: 2.4 }, up = { cu: 0, cv: 0, y0: 2.4, w, d, h: 2.6 }, du = -s * w * 0.05, gu = s * w * 0.31;
  // the entry: one tall bay from the lower floor to the eave, the door half way up it and glass over the door
  const E = { cu: du, cv: -d / 2 - 0.1, y0: 1.2, w: 2.4, d: 0.3, h: 3.7 };
  box(g, T, du, -d / 2 - 0.1, 0, 2.4, 0.3, 4.9, rgb(mix(H.trim, '#ffffff', 0.15)), 0, ph);
  patch(g, T, E, 'f', -0.2, 0, 1.1, 2.1, 0.05, rgb(H.door), 0, 128); patch(g, T, E, 'f', 0.75, 0, 0.35, 2.1, 0.05, rgb(DARK), 7, 90); patch(g, T, E, 'f', 0, 2.35, 2, 0.95, 0.05, rgb(DARK), 7, 40);
  for (let k = 0; k < 3; k++) box(g, T, du, -d / 2 - 0.6 - k * 0.4, 0, 2.2, 0.4, 1.2 * (1 - k / 3), rgb('#b3ada2'), 6, 90);
  garageDoor(g, T, lo, gu, 4.4, siding2(Q));
  for (const u of [-0.24, -0.4]) windowAt(g, T, lo, 'f', s * w * u, 1.15, 1.3, 0.85, H, R);
  for (const u of [0.22, 0.4]) windowAt(g, T, up, 'f', s * w * u, 0.9, 1.4, 1.2, H, R);
  windowAt(g, T, up, 'f', -s * w * 0.32, 0.7, 2.7, 1.45, H, R);
  for (const u of [-0.3, 0, 0.3]) windowAt(g, T, up, 'b', w * u, 0.9, 1.3, 1.2, H, R);
  for (const f of ['l', 'r']) windowAt(g, T, up, f, 0, 0.9, 1.1, 1.1, H, R);
  if (R() < 0.6) box(g, T, -s * (w / 2 - 0.9), d * 0.1, y1, 0.9, 1.3, rise + 0.7, brick, 2, ph);
  lot(out, T, b, R, gu, 4.6);
  return { garage: s, gu, y1, rise, roof };
}
function ranch(out, T, b, Q, H, R, ph) {
  const g = out.solid, { w, d } = b, s = Q.rank % 2 ? 1 : -1, side = rgb(Q.wall), brick = rgb(brickOf(Q)), roof = rgb(shade(Q.roof, 1.35)), y1 = 2.75, rise = 1.45, M = { cu: 0, cv: 0, y0: 0, w, d, h: y1 };
  box(g, T, 0, 0, -0.2, w, d, y1 + 0.2, side, 1, ph, { noTop: true });
  gableRoof(g, T, 0, 0, y1, w, d, rise, roof, 3, ph, { endC: side, endK: 1 });
  const bw = w * 0.3, bu = -s * w * 0.12, gu = s * (w / 2 - 2.9); // a brick panel round the picture window
  box(g, T, bu, -d / 2 - 0.06, 0, bw + 1.2, 0.16, 2.6, brick, 2, ph);
  windowAt(g, T, { ...M, d: d + 0.28 }, 'f', bu, 0.75, Math.min(bw, 3.4), 1.45, H, R);
  windowAt(g, T, M, 'f', -s * w * 0.4, 1.05, 1.5, 1.05, H, R);
  patch(g, T, M, 'f', s * w * 0.1, 0.12, 1.05, 2.1, 0.06, rgb(H.door), 0, 128); box(g, T, s * w * 0.1, -d / 2 - 0.7, 0, 2, 1.3, 0.16, rgb('#b3ada2'), 6, ph);
  garageDoor(g, T, M, gu, 4.4, siding2(Q));
  for (const u of [-0.32, 0, 0.32]) windowAt(g, T, M, 'b', w * u, 0.95, 1.5, 1.1, H, R);
  for (const f of ['l', 'r']) windowAt(g, T, M, f, 0.8, 1, 1.1, 1.05, H, R);
  if (R() < 0.55) box(g, T, bu - s * 1.2, 0.3, y1, 1.6, 0.8, rise + 0.6, brick, 2, ph);
  lot(out, T, b, R, gu, 4.6);
  return { garage: s, gu, y1, rise, roof };
}
function contemporary(out, T, b, Q, H, R, ph) {
  const g = out.solid, { w, d } = b, s = Q.rank % 2 ? 1 : -1, wood = rgb(Q.wall), roof = rgb(shade(Q.roof, 1.35)), top = b.h + 1.8;
  // a mass under one slope, low at the front or at the back, its high wall filled up to the roof
  const mass = (cu, cv, mw, md, lo, hi, lowFront) => {
    const e = lowFront ? 1 : -1, v = cv + e * md / 2, r = (hi - lo) / md, ov = 0.45, t = 0.18, a = cu - mw / 2 - ov, z = cu + mw / 2 + ov, l = cv - e * (md / 2 + ov), m = cv + e * (md / 2 + ov), yl = lo - r * ov, ym = hi + r * ov, P = (u, vv, y) => WU(T, u, vv, y);
    box(g, T, cu, cv, -0.2, mw, md, lo + 0.2, wood, 14, ph, { noTop: true });
    g.quad(P(cu - mw / 2, v, lo), P(cu + mw / 2, v, lo), P(cu + mw / 2, v, hi), P(cu - mw / 2, v, hi), NU(T, 0, e), wood, 14, ph);
    for (const q of [-1, 1]) g.tri(P(cu + q * mw / 2, cv - e * md / 2, lo), P(cu + q * mw / 2, v, lo), P(cu + q * mw / 2, v, hi), NU(T, q, 0), wood, 14, ph);
    g.quad(P(a, l, yl + t), P(z, l, yl + t), P(z, m, ym + t), P(a, m, ym + t), nrmSlope(T, 0, -e, hi - lo, md), roof, 3, ph);
    for (const [vv, y, q] of [[l, yl, -e], [m, ym, e]]) g.quad(P(a, vv, y), P(z, vv, y), P(z, vv, y + t), P(a, vv, y + t), NU(T, 0, q), rgb(H.trim), 0, ph);
    for (const [u, q] of [[a, -1], [z, 1]]) g.quad(P(u, l, yl), P(u, m, ym), P(u, m, ym + t), P(u, l, yl + t), NU(T, q, 0), rgb(H.trim), 0, ph);
  };
  const wm = w * 0.44, wn = w * 0.26, wg = Math.max(4.6, w * 0.36), um = -s * (w / 2 - wm / 2), un = s * (wm - w / 2 + wn / 2 - 0.1), gu = s * (w / 2 - wg / 2), gd = Math.min(6.4, d * 0.62), gv = -d / 2 + gd / 2;
  mass(um, 0.3, wm, d - 0.6, 3.9, top, false); mass(un, 0.6, wn, d - 1.2, 2.8, 4.9, true); mass(gu, gv, wg, gd, 2.6, 3.7, true);
  if (d - gd > 2.5) box(g, T, gu, d / 2 - (d - gd) / 2, 0, wg, d - gd, 2.6, wood, 14, ph, { topC: rgb('#6a6864'), topK: 18 });
  const M = { cu: um, cv: 0.3, y0: 0, w: wm, d: d - 0.6, h: top }, N = { cu: un, cv: 0.6, y0: 0, w: wn, d: d - 1.2, h: 2.8 }, G = { cu: gu, cv: gv, y0: 0, w: wg, d: gd, h: 2.6 };
  windowAt(g, T, M, 'f', s * wm * 0.3, 0.4, 0.95, 4.3, H, R); windowAt(g, T, M, 'f', s * wm * 0.08, 0.4, 0.95, 4.9, H, R); windowAt(g, T, M, 'f', -s * wm * 0.26, 1, 1.5, 1.2, H, R);
  patch(g, T, N, 'f', -s * wn * 0.12, 0.15, 1.05, 2.1, 0.06, rgb(H.door), 0, 128); garageDoor(g, T, G, 0, wg - 0.7, mix(Q.wall, '#2a2018', 0.15));
  for (const y of [0.9, 3.2]) windowAt(g, T, { ...M, h: 3.9 }, s > 0 ? 'l' : 'r', 1, y > 3 ? 2.6 : y, 1.1, 1.1, H, R);
  windowAt(g, T, { ...M, h: 3.9 }, 'b', 0, 0.3, 3, 2.1, H, R); windowAt(g, T, N, 'b', 0, 0.9, 1.4, 1.2, H, R);
  box(g, T, um - s * wm * 0.1, 0.6, 3.9, 1.3, 1.6, top - 2.9, rgb(brickOf(Q)), 2, ph); // the chimney, through the roof
  lot(out, T, b, R, gu, Math.min(wg, 5));
  return { garage: s, gu };
}
function garagefront(out, T, b, Q, H, R, ph) {
  const g = out.solid, { w, d } = b, s = Q.rank % 2 ? 1 : -1, side = rgb(Q.wall), brick = rgb(brickOf(Q)), roof = rgb(shade(Q.roof, 1.35)), gd = 3.8, bd = d - gd, cv = gd / 2, gw = Math.min(6.1, w * 0.52), gu = s * (w / 2 - gw / 2), gv = -d / 2 + gd / 2, y1 = 5.4;
  const M = { cu: 0, cv, y0: 0, w, d: bd, h: y1 }, G = { cu: gu, cv: gv, y0: 0, w: gw, d: gd, h: 2.9 };
  box(g, T, 0, cv, -0.2, w, bd, y1 + 0.2, side, 1, ph, { noTop: true }); gableRoof(g, T, 0, cv, y1, w, bd, 2.3, roof, 3, ph, { endC: side, endK: 1 });
  box(g, T, gu, gv, -0.2, gw, gd, 3.1, brick, 2, ph, { noTop: true }); gableRoof(g, T, gu, gv + 0.2, 2.9, gw, gd + 0.4, 1.8, roof, 3, ph, { ridge: 'v', endC: side, endK: 1, ov: 0.3 });
  garageDoor(g, T, G, 0, 4.8, '#e4dfd2');
  const pw = w - gw - 0.3, pu = -s * (w / 2 - pw / 2), fv = -d / 2 + gd; // the porch beside the garage
  shedRoof(g, T, pu, fv - 0.9, 2.7, pw, 1.8, 0.7, roof, 3, ph, true, 0.1); box(g, T, pu - s * (pw / 2 - 0.2), fv - 1.6, 0, 0.16, 0.16, 2.7, rgb(H.trim), 0, 0); box(g, T, pu, fv - 0.9, 0, pw, 1.8, 0.16, rgb('#b3ada2'), 6, ph);
  patch(g, T, M, 'f', pu + s * pw * 0.3, 0.15, 1.05, 2.1, 0.06, rgb(H.door), 0, 128); windowAt(g, T, M, 'f', pu - s * pw * 0.2, 0.7, 1.7, 1.5, H, R);
  for (const u of [-0.36, -0.12, 0.12, 0.36]) windowAt(g, T, M, 'f', w * u, 3.55, 1.1, 1.3, H, R);
  for (const u of [-0.28, 0.28]) for (const y of [0.8, 3.5]) windowAt(g, T, M, 'b', w * u, y, 1.6, 1.3, H, R);
  for (const f of ['l', 'r']) windowAt(g, T, M, f, 0.8, 3.5, 1.1, 1.2, H, R);
  lot(out, T, b, R, gu, 5.2, fv - 1.8);
  return { garage: s, gu };
}

// a mansard: four steep shingled slopes and a flat top
function mansard(g, T, cu, cv, y0, w, d, h, inn, c, ph) {
  const ring = (i, y) => [[cu - w / 2 + i, cv - d / 2 + i], [cu + w / 2 - i, cv - d / 2 + i], [cu + w / 2 - i, cv + d / 2 - i], [cu - w / 2 + i, cv + d / 2 - i]].map(([u, v]) => WU(T, u, v, y));
  const a = ring(-0.25, y0), z = ring(inn, y0 + h), n = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (let i = 0; i < 4; i++) g.quad(a[i], a[(i + 1) % 4], z[(i + 1) % 4], z[i], nrmSlope(T, n[i][0], n[i][1], h, inn + 0.25), c, 3, ph);
  g.quad(...z, [0, 1, 0], rgb('#6a6864'), 18, ph);
}
function townhouse(out, T, b, Q, H, R, ph) {
  const g = out.solid, { w } = b, r = Q.rank, cv = [0, 0.4, -0.4][r % 3], d = b.d - 0.8, man = b.model === 'townhouse_mansard', brick = r % 2 === 0, wc = rgb(brick ? brickOf(Q) : Q.wall), wh = man ? 4.0 : 5.6, M = { cu: 0, cv, y0: 0, w, d, h: wh };
  box(g, T, 0, cv, -0.2, w, d, wh + 0.2, wc, brick ? 2 : 1, ph, { noTop: true });
  if (man) {
    mansard(g, T, 0, cv, wh, w, d, 2.4, 0.75, rgb(SHAKE), ph);
    for (const u of [-1.4, 1.4]) { const D = { cu: u, cv: cv - d / 2 + 0.3, y0: wh + 0.25, w: 1.35, d: 1, h: 1.75 }; box(g, T, u, D.cv, D.y0, D.w, D.d, D.h, rgb(H.trim), 0, ph); patch(g, T, D, 'f', 0, 0.2, 1, 1.3, 0.05, rgb(DARK), 7, Math.floor(R() * 255)); }
  } else { gableRoof(g, T, 0, cv, wh, w, d, 2, rgb(shade(Q.roof, 1.35)), 3, ph, { ridge: 'v', endC: wc, endK: brick ? 2 : 1, ov: 0.2 }); for (const u of [-1.4, 1.4]) windowAt(g, T, M, 'f', u, 3.45, 1.1, 1.4, H, R); }
  patch(g, T, M, 'f', -1.75, 0.15, 1.05, 2.1, 0.06, rgb(H.door), 0, 128); shedRoof(g, T, -1.75, cv - d / 2 - 0.45, 2.45, 1.7, 0.9, 0.4, rgb(SHAKE), 3, ph, true, 0.05);
  windowAt(g, T, M, 'f', 1.15, 0.7, 2.1, 1.5, H, R); windowAt(g, T, M, 'b', -1.2, 0.2, 1.9, 2, H, R); windowAt(g, T, M, 'b', 1.4, 0.9, 1.2, 1.2, H, R); if (!man) for (const u of [-1.4, 1.4]) windowAt(g, T, M, 'b', u, 3.45, 1.1, 1.3, H, R);
  const gap = PLAN.gap ? PLAN.gap(b) : null, len = gap == null ? 8.6 : Math.max(2.5, Math.min(gap, 12));
  flatRect(out, 0, T, 0, 0.5, w, b.d + 13, rgb(LAWN[1]), 4, 60);
  flatRect(out, 4, T, 1.35, -b.d / 2 - len / 2 - 0.6, 3, len - 1.2, rgb(ASPHALT), 5, 60); flatRect(out, 2, T, -1.75, -b.d / 2 - len / 2, 1.1, len, rgb('#c2bdb2'), 6, 80);
  if (len > 6 && R() < 0.7) car(out, T, 1.35, -b.d / 2 - len + 3.4, 0, R, 'drive');
  if (r % 3 === 1) tree(out, T, -0.6, -b.d / 2 - 2.6, 0.5, R, 'shade', 1.1); if (r % 2) tree(out, T, 1, b.d / 2 + 4.5, 0.8, R, 'shade', 1.3);
  return { garage: 1, gu: 1.35 };
}
function apartment(out, T, b, Q, H, R, ph) {
  const g = out.solid, { w, d } = b, brick = rgb(brickOf(Q)), top = b.h - 2.9, M = { cu: 0, cv: 0, y0: 0, w, d, h: b.h }, n = Math.max(1, Math.round(w / 22)), bw = w / n;
  flatRect(out, 0, T, 0, 0, w + 9, d + 14, rgb(pick(R, LAWN)), 4, 60);
  box(g, T, 0, 0, -0.2, w, d, top + 0.2, brick, 2, ph, { noTop: true }); mansard(g, T, 0, 0, top, w, d, 2.9, 1, rgb(SHAKE), ph);
  const fh = b.h / 3, stair = rgb(mix(brickOf(Q), '#efece3', 0.55)), rail = rgb(SHAKE), slab = rgb('#c2b8a4');
  for (let k = 0; k < n; k++) {
    const c = (k - (n - 1) / 2) * bw;
    for (const e of [-1, 1]) { // the same face front and back: these stand among their lots and are seen from both sides
      const f = e < 0 ? 'f' : 'b', v = (x) => e * (d / 2 + x), E = { cu: c, cv: v(0.1), y0: 0, w: 3.2, d: 0.5, h: b.h };
      if (e < 0 || n === 1) { box(g, T, c, v(0.1), 0, 3.2, 0.5, b.h + 0.3, stair, 6, ph); for (let q = 0; q < 3; q++) patch(g, T, E, f, 0, q ? q * fh + 0.2 : 0.05, 2.2, q ? 2 : 2.4, 0.04, rgb('#1f2328'), 0, 128); for (const q of [1, 2]) patch(g, T, E, f, 0, q * fh + 0.2, 2.2, 0.85, 0.1, rgb(DOORS), 12, 128); flatRect(out, 2, T, c, -d / 2 - 2.2, 1.8, 4.2, rgb('#c2bdb2'), 6, 80); }
      for (let q = 0; q < 3; q++) for (const s of [-1, 1]) {
        const y = q * fh, uw = c + s * bw * 0.4, ub = c + s * bw * 0.225;
        if (q < 2) windowAt(g, T, M, f, uw, y + 0.9, 1.7, 1.35, H, R); else { box(g, T, uw, v(-0.6), y + 0.4, 2, 1.3, 1.9, rgb(H.trim), 0, ph); patch(g, T, { cu: uw, cv: v(-0.6), y0: y + 0.4, w: 2, d: 1.3, h: 1.9 }, f, 0, 0.25, 1.5, 1.35, 0.05, rgb(DARK), 7, Math.floor(R() * 255)); }
        patch(g, T, q === 2 ? { ...M, d: d + 0.55 } : M, f, ub, y + 0.15, 3, 2.2, 0.05, rgb('#33414d'), 7, Math.floor(R() * 255));
        if (q) { box(g, T, ub, v(0.8), y, 3.7, 1.6, 0.16, slab, 6, ph); box(g, T, ub, v(1.56), y + 0.16, 3.7, 0.08, 0.95, rail, 14, ph); for (const x of [-1.8, 1.8]) box(g, T, ub + x, v(0.8), y + 0.16, 0.08, 1.5, 0.95, rail, 14, ph); } else flatRect(out, 3, T, ub, v(0.9), 3.7, 1.8, rgb('#b9b3a8'), 6, 90);
      }
    }
  }
  for (const u of [-0.42, 0.02, 0.42]) if (R() < 0.8) tree(out, T, w * u + 1, d / 2 + 4.6, 0.9 + R() * 0.4, R, 'shade', 1.4);
  for (const u of [-0.25, 0.25]) if (R() < 0.6) tree(out, T, w * u + 6, -d / 2 - 2.4, 0.45, R, 'shade', 1.1);
}
const SIGNS = ['#e8c25a', '#efece3', '#c8502f', '#dfe6e2', '#4f7a5a', '#efece3', '#e08a3a', '#2f4a6a'];
function strip(out, T, b, Q, H, R, ph) {
  const g = out.solid, { w, d, h } = b, brick = rgb(Q.K.brick[1]), M = { cu: 0, cv: 0, y0: 0, w, d, h }, sh = rgb(SHAKE), v0 = -d / 2 - 3.1, v1 = -d / 2 - 0.7, y0 = 3.1, y1 = h + 1.2;
  box(g, T, 0, 0, -0.2, w, d, h + 0.2, brick, 2, ph, { topC: rgb('#6a6864'), topK: 18 }); box(g, T, (R() - 0.5) * 4, 2, h, 2.4, 1.8, 1.2, rgb('#a7acaf'), 12, ph);
  // the shake canopy over the walk, on brick posts: each shop draws its own length of it
  g.quad(WU(T, -w / 2, v0, y0), WU(T, w / 2, v0, y0), WU(T, w / 2, v1, y1), WU(T, -w / 2, v1, y1), nrmSlope(T, 0, -1, y1 - y0, 2.4), sh, 3, ph);
  box(g, T, 0, -d / 2 - 1.6, 2.95, w, 3, 0.18, rgb('#d8cfb8'), 0, ph); box(g, T, 0, -d / 2 - 0.4, h - 0.1, w, 0.6, 1.3, sh, 14, ph);
  for (const e of [-1, 1]) { g.tri(WU(T, e * w / 2, v0, y0), WU(T, e * w / 2, v1, y0), WU(T, e * w / 2, v1, y1), NU(T, e, 0), sh, 14, ph); box(g, T, e * (w / 2 - 0.35), -d / 2 - 2.8, 0, 0.6, 0.6, 3, brick, 2, ph); }
  for (const u of [-w / 4, w / 4]) patch(g, T, M, 'f', u, 0.35, w / 2 - 0.7, 2.35, 0.06, rgb('#2c3640'), 7, Math.floor(R() * 255));
  patch(g, T, M, 'f', w * 0.1, 0.05, 1.1, 2.4, 0.1, rgb('#5f6b78'), 7, 30); box(g, T, 0, -d / 2 - 2.55, 3.75, w * 0.6, 0.25, 1, rgb(SIGNS[h32(b.building_id) % SIGNS.length]), 0, ph); // a blank panel: lettering only ever comes from the plan's own names
  patch(g, T, M, 'b', w * 0.25, 0, 1.1, 2.1, 0.05, rgb('#6b7076'), 12, 128);
  const gap = PLAN.gap ? PLAN.gap(b) : null, len = Math.max(0, Math.min((gap == null ? 36 : gap) - 3.6, 34));
  flatRect(out, 2, T, 0, -d / 2 - 1.7, w, 3.4, rgb('#b9b4aa'), 6, 90);
  if (len > 6) {
    const cv = -d / 2 - 3.4 - len / 2; flatRect(out, 4, T, 0, cv, w, len, rgb(ASPHALT), 5, 60); if (out.rec) out.rec.lots.push({ cu: 0, cv, w, d: len });
    for (let k = 0; k < 4; k++) { const u = (k - 1.5) * 3.05; if (R() < 0.45) car(out, T, u, -d / 2 - 6.6, 0, R); }
  }
}

const FORM = { splitfoyer, ranch, contemporary, garagefront, townhouse_mansard: townhouse, townhouse_gable: townhouse, apartment, strip };
export function growthBuilding(out, b, R) {
  const T = frameOf(b), Q = recipeOf(b), cond = R() < 0.62 ? 0 : R() < 0.7 ? 1 : 2, ph = Math.floor(R() * 255);
  if (out.rec) { out.rec.cond = cond; out.rec.wallC = Q.wall; }
  const H = { trim: Q.rank % 3 === 2 ? DOORS : Q.K.trim, door: Q.door, glass: pick(R, ['#3d4e5c', '#45586a', '#33414d']), shut: null };
  const e = (FORM[b.model] || ranch)(out, T, b, Q, H, R, ph);
  // the garage's place for the household's cars; a simple gable also records its roof for the shared roof wear (fs-roof.js)
  if (out.rec && e) out.rec.house = { w: b.w, d: b.d, m: b.model, trim: H.trim, garage: e.garage, gu: e.gu, y1: e.y1, rise: e.rise, roof: e.roof };
}
export default {};
