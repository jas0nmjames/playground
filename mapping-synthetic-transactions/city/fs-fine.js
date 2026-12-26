// ===== Full scale · fidelity, second pass (decision 3.36): car kinds, half-full lots, mid detail, lettered signs, wires =====
// Ported from labs/era-kits/index.html and cut to what a 300 m chunk shows. Nothing here is a data file: every part is a
// function of the plan's own records (a building's frame, kind, era kit and id; the county's roads and landmarks), and every
// "random" choice is a seeded stream (mulberry32 from a hash of plan ids), so a chunk looks the same each time it is built.
// Light draws none of it. Parked cars are only geometry: they are never picked and never stand for a household or a record.
import { Geo, box, patch, WU, NU, frameOf, rgb, mix, shade, mulberry, h32, cyl, gableRoof, shedRoof, hipRoof, fineOf, windowAt, GAP } from './fs-kits.js';

// an era kit that draws its own entry for a plan sets skip(b): the generic porch forms below then stand aside for that house
export const PORCH = { skip: null };
const pickOf = (R, a) => a[Math.floor(R() * a.length)];
const wpick = (R, o) => { const e = Object.entries(o), t = e.reduce((a, [, v]) => a + v, 0); let x = R() * t; for (const [k, v] of e) if ((x -= v) < 0) return k; return e[0][0]; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- cars: the lab's seven kinds, in three ages ----------
export const CAR_KINDS = ['sedan', 'compact', 'suv', 'pickup', 'van', 'old', 'box'];
const MODERN = ['#e8e8e8', '#1f2328', '#7d8590', '#b8bcc2', '#8c1c1c', '#1e3a66', '#f2f2f0', '#2b2b2b', '#5a6b4a', '#3a3f45', '#9a9fa6', '#3b4c63'];
const OLDC = ['#7a2e2a', '#c9b48a', '#5a5f3a', '#6d6a64', '#2e4a6b', '#b9b2a2', '#8a5a3a', '#3d3a36'];
export const FARMC = ['#8c1c1c', '#e8e8e8', '#1e3a66', '#5a6b4a', '#c0a060', '#3a3f45'];
// body: y0 and height; cab: offset along the long axis (toward the nose is +), length, width, height
const SHAPES = {
  sedan: { L: 4.7, W: 1.8, y0: 0.25, h: 0.6, cab: [-0.2, 2.5, 1.6, 0.52], wb: 1.45 },
  compact: { L: 4.1, W: 1.74, y0: 0.25, h: 0.6, cab: [-0.4, 2.3, 1.58, 0.56], wb: 1.25 },
  suv: { L: 4.8, W: 1.92, y0: 0.28, h: 0.82, cab: [-0.35, 3.15, 1.82, 0.66], wb: 1.5 },
  pickup: { L: 5.6, W: 1.98, y0: 0.3, h: 0.72, cab: [0.55, 1.95, 1.88, 0.72], wb: 1.8 },
  van: { L: 5.1, W: 1.96, y0: 0.28, h: 0.95, cab: [-0.35, 3.8, 1.9, 0.66], wb: 1.6 },
  old: { L: 5.1, W: 1.86, y0: 0.25, h: 0.58, cab: [-0.15, 2.6, 1.7, 0.5], wb: 1.6 },
  box: { L: 6.2, W: 2.1, y0: 0.4, h: 0.3, cab: null, wb: 2.3 },
};
// what is parked, by era kit: the 1990s plans lean to SUVs and vans, the older streets to sedans and pickups. How old the cars
// are is the same everywhere (decision 3.36): car age is not drawn as a mark of a district.
const MIX = {
  fox: { suv: 4, sedan: 3, pickup: 2, compact: 2, van: 2, old: 0.8 }, larkin: { sedan: 4, pickup: 2, compact: 2, suv: 1.5, van: 0.8, old: 0.8 },
  pelham: { sedan: 3, compact: 3, suv: 1.5, van: 1, pickup: 1, old: 0.8 }, ashford: { sedan: 3, pickup: 3, compact: 1.5, suv: 1.5, van: 0.8, old: 0.8 },
  dunmore: { pickup: 3, sedan: 3, suv: 1.5, compact: 1, van: 0.8, old: 0.8 }, route9: { pickup: 4, sedan: 2, suv: 1.5, van: 0.8, old: 0.8 },
};
const MID_AGE = 0.3;
// a kind and a paint for one parked car; `heavy` lots (warehouses, big boxes, mills) also get box trucks
export function carLook(kit, R, heavy) {
  const m = { ...(MIX[kit] || MIX.larkin) }; if (heavy) m.box = 1.4;
  const kind = wpick(R, m), farm = kit === 'route9' && R() < 0.45;
  let age = kind === 'old' ? 'old' : R() < MID_AGE ? 'mid' : 'new', c;
  if (age === 'old') c = pickOf(R, OLDC); else c = pickOf(R, farm ? FARMC : MODERN);
  if (age === 'mid') c = mix(c, '#8b8a84', 0.3);
  if (kind === 'box') c = pickOf(R, ['#e8e8e8', '#b8bcc2', '#1e3a66', '#8c1c1c']);
  return { kind, age, c };
}
// al: the long axis runs along 'v' (nose to the house or street) or 'u' (parallel to the curb); dir: which way the nose points
export function addCar(g, T, cu, cv, al, dir, look, ph) {
  const S = SHAPES[look.kind], c = rgb(look.c), glass = rgb('#2c3640'), dark = rgb('#1b1b1d');
  const part = (lo, y0, long, wide, h, col, k, o) => { const a = al === 'v'; box(g, T, a ? cu : cu + dir * lo, a ? cv + dir * lo : cv, y0, a ? wide : long, a ? long : wide, h, col, k, ph, o); };
  for (const s of [-1, 1]) for (const e of [-1, 1]) { // four wheels
    const a = al === 'v', lo = e * S.wb, x = s * (S.W / 2 - 0.1);
    box(g, T, a ? cu + x : cu + dir * lo, a ? cv + dir * lo : cv + x, 0, a ? 0.22 : 0.7, a ? 0.7 : 0.22, 0.62, dark, 0, 0);
  }
  if (look.kind === 'box') {
    part(0, S.y0, S.L, S.W - 0.3, S.h, dark, 12);
    part(-0.8, 0.7, 5.0, S.W, 2.5, rgb('#eeeeea'), 12, { topC: rgb('#d9d9d4') });
    part(2.5, 0.55, 1.7, S.W - 0.1, 1.2, c, 12, { topC: c }); part(2.7, 1.75, 1.2, S.W - 0.14, 0.6, glass, 7, { topC: c });
    return;
  }
  part(0, S.y0, S.L, S.W, S.h, c, 12, { topC: c });
  const [lo, long, wide, ch] = S.cab; part(lo, S.y0 + S.h, long, wide, ch, glass, 7, { topC: c });
  if (look.kind === 'pickup') part(-1.35, S.y0 + S.h, 2.5, S.W - 0.3, 0.04, rgb('#1c1d20'), 12);
  if (look.kind === 'old') for (const e of [-1, 1]) part(e * (S.L / 2 + 0.03), 0.3, 0.1, S.W + 0.02, 0.18, rgb('#c8ccd0'), 12);
}

// ---------- half-full lots ----------
// A lot's fill is a number from its building's id and the lot's index (never Math.random): churches and warehouses sit emptier than
// grocery stores and big boxes, and no two lots share a number by design of the spread. `lotFillOf` is what the test checks.
const FILL = { church: [0.08, 0.45], school: [0.3, 0.7], warehouse: [0.12, 0.5], mill: [0.2, 0.6], bigbox: [0.35, 0.9], grocery: [0.35, 0.9], department_store: [0.3, 0.85], strip_bay: [0.2, 0.8], shop: [0.2, 0.8] };
export function lotFillOf(b, i) {
  const [lo, hi] = FILL[b.kind] || [0.2, 0.8], u = mulberry(h32(b.building_id + '#lot' + i))();
  return lo + (hi - lo) * u;
}
const SW = 2.7, SD = 5.5, AISLE = 6.4;
// the stalls of a lot rectangle (in the building's frame): rows run along u, two rows back to back, then an aisle; stalls under the
// building (the lot rectangle of an office or big box includes its own footprint) are left out
export function stallsOf(b, lot) {
  const hw = b.w / 2 + 1.5, hd = b.d / 2 + 1.5, cols = Math.min(26, Math.floor((lot.w - 1) / SW)), out = [];
  let v = lot.cv - lot.d / 2 + 0.6, n = 0, rowN = 0;
  while (v + SD <= lot.cv + lot.d / 2 - 0.3 && rowN < 12) {
    const vc = v + SD / 2;
    for (let i = 0; i < cols; i++) {
      const uc = lot.cu - (cols * SW) / 2 + SW * (i + 0.5);
      if (Math.abs(uc) - SW / 2 < hw && Math.abs(vc) - SD / 2 < hd) continue;
      out.push({ u: uc, v: vc, row: rowN, i });
    }
    v += SD; rowN++; n++; if (n % 2 === 0) v += AISLE;
  }
  return out;
}
// true when (x, z) is within `pad` metres of a road's paved edge: a stall there would sit in the street
function onRoad(I, x, z, pad) {
  for (const s of I.cell.get(Math.floor(x / 300) + '_' + Math.floor(z / 300)) || []) {
    const dx = s.bx - s.ax, dz = s.bz - s.az, L2 = dx * dx + dz * dz || 1, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / L2, 0, 1);
    if (Math.hypot(s.ax + dx * t - x, s.az + dz * t - z) < I.roads[s.i].half_width + pad) return true;
  }
  return false;
}
// a lot's stalls, less any that would stand in a street (review, Dec 7: a lot's rectangle can reach over the road in front)
export function lotStalls(b, lot, county) {
  const T = frameOf(b), I = county ? roadIndex(county) : null;
  return stallsOf(b, lot).filter((o) => { if (!I) return true; const [x, , z] = WU(T, o.u, o.v, 0); return !onRoad(I, x, z, 2.5); });
}
export const nearRoad = (county, x, z, pad) => onRoad(roadIndex(county), x, z, pad);
// distance from a building's front face to the nearest road's paved edge (m), looking at the three-by-three cells round the face
export function frontGap(county, b) {
  const I = roadIndex(county), T = frameOf(b), [x, , z] = WU(T, 0, -b.d / 2, 0); let best = 60;
  const cx = Math.floor(x / 300), cz = Math.floor(z / 300);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of I.cell.get((cx + i) + '_' + (cz + j)) || []) {
    const dx = s.bx - s.ax, dz = s.bz - s.az, L2 = dx * dx + dz * dz || 1, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / L2, 0, 1);
    const d = Math.hypot(s.ax + dx * t - x, s.az + dz * t - z) - I.roads[s.i].half_width; if (d < best) best = d;
  }
  return Math.max(0, best);
}
function fillLot(g, b, lot, i, heavy, county) {
  const T = frameOf(b), st = lotStalls(b, lot, county), p = lotFillOf(b, i), R = mulberry(h32(b.building_id + '#cars' + i)), paint = rgb('#d8d6cc');
  let cars = 0;
  const has = new Set(st.map((o) => o.row + ':' + o.i)), line = (u, v) => g.quad(WU(T, u - 0.05, v - 2.3, 0.106), WU(T, u + 0.05, v - 2.3, 0.106), WU(T, u + 0.05, v + 2.3, 0.106), WU(T, u - 0.05, v + 2.3, 0.106), [0, 1, 0], paint, 15, 128);
  for (const s of st) { line(s.u - SW / 2, s.v); if (!has.has(s.row + ':' + (s.i + 1))) line(s.u + SW / 2, s.v); } // the lines first, one between neighbouring stalls
  for (const s of st) {
    if (R() >= p || cars >= 80) continue;
    const look = carLook(b.era_kit, R, heavy), ph = Math.floor(R() * 255), dir = R() < 0.78 ? 1 : -1;
    addCar(g, T, s.u + (R() - 0.5) * 0.4, s.v + (R() - 0.5) * 0.5, 'v', dir, look, ph); cars++;
  }
  return cars;
}

// ---------- driveway and curb cars, following the household's vehicles ----------
const HOME_KINDS = ['house', 'rural_house', 'farmhouse', 'millhouse', 'rowhouse', 'threeflat', 'mobile_home', 'group_home', 'townhouse'];
function spotsOf(b, rec, R, real) {
  const H = rec.house, w = b.w, d = b.d, gap = real != null ? real : (GAP[b.era_kit] || {})[b.kind], sgn = R() < 0.5 ? -1 : 1;
  // a nose-to-street car's far end stays 0.8 m short of the road: its centre is at most gap - 3.1 in front of the face, and a spot
  // that can't fit (a short setback) is dropped
  const fit = (list) => (real == null ? list : list.filter((o) => (o.al !== 'v' || o.cv > -d / 2 - 0.1 ? true : -o.cv - d / 2 <= real - 3.1)).map((o) => o));
  if (H && H.garage) return fit([{ cu: H.gu, cv: -d / 2 - 3.2, al: 'v' }, { cu: H.gu, cv: -d / 2 - 8.4, al: 'v' }]);
  if (b.kind === 'mobile_home') return [{ cu: w / 2 + 3, cv: 0, al: 'v' }, { cu: -(w / 2 + 3), cv: 0, al: 'v' }];
  if (gap != null) { const cv = -d / 2 - gap - 1.2, n = Math.max(1, Math.min(3, Math.floor(w / 5.6))); return [...Array(n).keys()].map((k) => ({ cu: (k - (n - 1) / 2) * 5.6 + sgn * 0.6, cv, al: 'u' })); }
  return fit([{ cu: sgn * (w / 2 + 3.2), cv: -d / 2 - 3.5, al: 'v' }, { cu: -sgn * (w / 2 + 3.2), cv: -d / 2 - 3.5, al: 'v' }]);
}
// veh: the household's vehicles for this building, or null when the data isn't here yet (then the old decorative car stays)
function driveCars(g, b, rec, veh, county) {
  if (!HOME_KINDS.includes(b.kind)) return false;
  const T = frameOf(b), R = mulberry(h32(b.building_id) ^ 0x7ca4e5);
  if (veh == null) { // decorative: where the builder's own random draw put a car
    for (const c of rec.cars) if (c.tag === 'drive') addCar(g, T, c.cu, c.cv, 'v', R() < 0.7 ? 1 : -1, carLook(b.era_kit, R, false), Math.floor(R() * 255));
    return true;
  }
  const spots = spotsOf(b, rec, R, county ? frontGap(county, b) : null), H = rec.house;
  const inGarage = H && H.garage ? Math.min(veh, H.gu && Math.abs(H.gu) > 3 && b.era_kit === 'fox' ? 2 : 1) : 0;
  const out = Math.min(spots.length, 2 + (H && H.garage ? 0 : 1), veh - inGarage + (inGarage && veh > 0 && R() < 0.35 ? 1 : 0));
  for (let k = 0; k < out; k++) { const s = spots[k]; addCar(g, T, s.cu, s.cv, s.al, s.al === 'u' ? (R() < 0.5 ? 1 : -1) : R() < 0.7 ? 1 : -1, carLook(b.era_kit, R, false), Math.floor(R() * 255)); }
  return false;
}

// ---------- mid detail: sills, muntins, porch forms, wings, and wear that is worn but not derelict ----------
const HOUSES = ['house', 'rural_house', 'farmhouse', 'millhouse', 'group_home'];
function windowsDetail(g, b, rec, R) {
  if (b.h > 17) return; // towers: the glass is their own
  const house = HOUSES.includes(b.kind), cond = rec.cond | 0, kit = b.era_kit;
  // the muntin pattern is the house's, so it is the same on every window of a house: older kits more panes, the 1990s plans a grid now and then
  const sty = house ? wpick(R, kit === 'fox' ? { 0: 5, 1: 1, 3: 3 } : kit === 'larkin' ? { 0: 3, 1: 3, 2: 2, 3: 1 } : { 0: 1, 1: 3, 2: 2, 3: 3 }) | 0 : 0;
  for (const e of rec.win) {
    const { T, M, face, u, y, w, h, trim } = e, tc = rgb(cond === 0 ? trim : mix(trim, '#a8a398', cond === 1 ? 0.1 : 0.22));
    { // the sill: its front and its top (the rest is never seen)
      const fb = face === 'f' || face === 'b', sg = face === 'f' || face === 'l' ? -1 : 1, hw = (w + 0.3) / 2, y0 = M.y0 + y - 0.1, y1 = y0 + 0.09;
      const pt = (au, dp, yy) => (fb ? WU(T, M.cu + u + au, M.cv + sg * (M.d / 2 + dp), yy) : WU(T, M.cu + sg * (M.w / 2 + dp), M.cv + u + au, yy));
      g.quad(pt(-hw, 0.2, y0), pt(hw, 0.2, y0), pt(hw, 0.2, y1), pt(-hw, 0.2, y1), fb ? NU(T, 0, sg) : NU(T, sg, 0), tc, 0, 128);
      g.quad(pt(-hw, 0, y1), pt(hw, 0, y1), pt(hw, 0.2, y1), pt(-hw, 0.2, y1), [0, 1, 0], tc, 0, 128);
    }
    if (sty) {
      const bc = rgb(trim), o = 0.085;
      patch(g, T, M, face, u, y + h / 2 - 0.025, w, 0.05, o, bc, 0, 128);
      if (sty >= 2) patch(g, T, M, face, u, y, 0.05, h, o, bc, 0, 128);
      if (sty >= 3) { for (const s of [-1, 1]) patch(g, T, M, face, u + s * w / 4, y, 0.04, h, o, bc, 0, 128); patch(g, T, M, face, u, y + h * 0.25, w, 0.04, o, bc, 0, 128); patch(g, T, M, face, u, y + h * 0.75, w, 0.04, o, bc, 0, 128); }
    }
    // tired houses: a faint water stain under some sills; nothing more, and not more by district (the condition draw is the same everywhere)
    if (cond === 2 && R() < 0.3) patch(g, T, M, face, u, y - 0.95, 0.3, 0.85, 0.04, rgb(mix(rec.wallC, '#5f5a50', 0.14)), 0, 128);
  }
}
function houseDetail(g, b, rec) {
  const H = rec.house, F = fineOf(b); if (!H || !F) return;
  const T = frameOf(b), R = mulberry(h32(b.building_id) ^ 0x3c0ffe), { w, d, fnd, wallH, doorU, garage, roof, wall, wk, ph, hipped, porchy, trim } = H;
  const pc = rgb('#a29d93'), tc = rgb(trim), cond = rec.cond | 0, rise = 0.9;
  // --- porch forms ---
  if (PORCH.skip && PORCH.skip(b)) { /* the era kit draws this entry */ } else if (!porchy) {
    const f = F.porch;
    if (f === 'portico' || f === 'hip' || f === 'shed') {
      const pw = f === 'shed' ? 4.2 : 3.0;
      box(g, T, doorU, -d / 2 - 1.2, 0.2, pw, 2.2, 0.5, pc, 6, ph, { topC: pc });
      for (const s of [-1, 1]) { if (f === 'portico') cyl(g, T, doorU + s * (pw / 2 - 0.35), -d / 2 - 2.1, 0.7, 0.11, 2.4, tc, 0, ph, 8); else box(g, T, doorU + s * (pw / 2 - 0.3), -d / 2 - 2.1, 0.7, 0.14, 0.14, 2.3, tc, 0, ph); }
      if (f === 'portico') gableRoof(g, T, doorU, -d / 2 - 1.2, 3.1, pw, 2.2, rise, roof, 3, ph, { ridge: 'v', endC: wall, endK: wk, ov: 0.12 });
      else if (f === 'hip') hipRoof(g, T, doorU, -d / 2 - 1.2, 3.0, pw, 2.2, 0.7, roof, 3, ph, 0.12);
      else shedRoof(g, T, doorU, -d / 2 - 1.2, 3.0, pw, 2.2, 0.6, roof, 3, ph, true, 0.1);
    } else { // a stoop with iron rails
      box(g, T, doorU, -d / 2 - 1.2, 0.2, 2.4, 1.8, 0.42, pc, 6, ph, { topC: pc }); // 0.42: its top clears the kit's own stoop (0.6), no flicker
      for (const s of [-1, 1]) { box(g, T, doorU + s * 1.05, -d / 2 - 1.2, 0.6, 0.04, 1.6, 0.04, rgb('#1f2224'), 12, ph); box(g, T, doorU + s * 1.05, -d / 2 - 2.0, 0.6, 0.05, 0.05, 0.9, rgb('#1f2224'), 12, ph); }
    }
  } else if (F.porch !== 'plain') {
    const pw = Math.min(w * 0.9, 6.5), pu = Math.max(-w / 2 + pw / 2, Math.min(w / 2 - pw / 2, doorU)), fv = -d / 2 - 2.15;
    if (F.porch === 'rail') {
      box(g, T, pu, fv, fnd + 0.88, pw - 0.3, 0.07, 0.07, tc, 0, ph); box(g, T, pu, fv, fnd + 0.15, pw - 0.3, 0.06, 0.06, tc, 0, ph);
      for (let k = 0, n = Math.round((pw - 0.6) / 0.42); k <= n; k++) { const u = pu - (pw - 0.6) / 2 + (k * (pw - 0.6)) / n; if (Math.abs(u - doorU) < 0.75) continue; box(g, T, u, fv, fnd + 0.2, 0.04, 0.04, 0.68, tc, 0, ph, { noTop: true }); }
    } else for (const s of [-1, 1]) { const u = pu + s * (pw / 2 - 0.12); box(g, T, u, fv + 0.05, fnd, 0.3, 0.3, 0.14, tc, 0, ph); box(g, T, u, fv + 0.05, fnd + 2.36, 0.3, 0.3, 0.14, tc, 0, ph); }
  }
  // --- wings ---
  const Hh = { trim, glass: '#3d4e5c', shut: null };
  if (F.wing === 's') {
    const side = garage ? -garage : (h32(b.building_id) & 1) ? 1 : -1, ww = 3.4, wd = Math.max(4, d * 0.72), wh = Math.min(wallH, 2.7), cu = side * (w / 2 + ww / 2 - 0.1), cv = (d - wd) / 2;
    const WM = { cu, cv, y0: fnd, w: ww, d: wd, h: wh };
    box(g, T, cu, cv, fnd, ww, wd, wh, wall, wk, ph, { noTop: true });
    gableRoof(g, T, cu, cv, fnd + wh, ww, wd, 1.1, roof, 3, ph, { ridge: 'v', endC: wall, endK: wk, ov: 0.3 });
    windowAt(g, T, WM, 'f', 0, 0.9, 1.1, 1.2, Hh, R); windowAt(g, T, WM, side > 0 ? 'r' : 'l', 0, 0.9, 1.0, 1.2, Hh, R);
  } else if (F.wing === 'f') { // a gabled bay on the front, away from the door
    const du = (doorU < 0 ? 1 : -1) * w * 0.26, bw = 3.0, bd = 1.2, BM = { cu: du, cv: -d / 2 - bd / 2, y0: fnd, w: bw, d: bd, h: 2.6 };
    box(g, T, du, BM.cv, fnd, bw, bd, 2.6, wall, wk, ph, { noTop: true });
    gableRoof(g, T, du, BM.cv, fnd + 2.6, bw, bd, rise, roof, 3, ph, { ridge: 'v', endC: wall, endK: wk, ov: 0.15 });
    windowAt(g, T, BM, 'f', 0, 0.8, 1.6, 1.3, Hh, R);
  }
  if (cond === 2) patch(g, T, { cu: 0, cv: 0, y0: fnd, w, d, h: wallH }, 'f', 0, 0, w, 0.35, 0.04, rgb(mix(rec.wallC, '#4a463e', 0.18)), 0, 128); // a grimy foundation band
}

// ---------- one building's share of the mid-detail and cars meshes ----------
// fine: sills, muntins, porches, wings, lot lines, sign posts (solid material); cars: parked cars. Returns true when a driveway car is
// decorative because the household data was not there.
export function buildFine(fine, cars, b, rec, veh, county) {
  let decor = false;
  if (rec.win && rec.win.length) windowsDetail(fine, b, rec, mulberry(h32(b.building_id) ^ 0x5111));
  if (rec.house) houseDetail(fine, b, rec);
  const heavy = ['warehouse', 'bigbox', 'mill', 'hangar', 'packing_shed', 'garage', 'bus_terminal'].includes(b.kind);
  rec.lots.forEach((lot, i) => fillLot(cars, b, lot, i, heavy, county));
  if (HOME_KINDS.includes(b.kind)) decor = driveCars(cars, b, rec, veh, county);
  return decor;
}

// ---------- wires between utility poles (High) ----------
// poles of one street side, in order, joined when they are 6 to 130 m apart: three wires each, a catenary sag of 1.5% of the span.
export function wiresOf(poles) {
  const g = new Geo(), by = new Map();
  for (const p of poles) { const k = p.b.street_id + '|' + p.b.side; (by.get(k) || by.set(k, []).get(k)).push(p); }
  const dark = rgb('#26282a'); let n = 0;
  for (const list of by.values()) {
    list.sort((a, c) => a.b.along - c.b.along);
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1], c = list[i], dx = c.x - a.x, dz = c.z - a.z, L = Math.hypot(dx, dz); if (L < 6 || L > 130) continue;
      const nx = -dz / L, nz = dx / L, sag = 0.015 * L, segs = Math.max(4, Math.ceil(L / 7));
      for (const [off, y] of [[-0.5, 9.1], [0.5, 9.1], [0, 8.5]]) {
        let px = a.x + nx * off, pz = a.z + nz * off, py = y;
        for (let s = 1; s <= segs; s++) {
          const t = s / segs, qx = a.x + dx * t + nx * off, qz = a.z + dz * t + nz * off, qy = y - sag * 4 * t * (1 - t);
          const hx = -(qz - pz), hz = qx - px, hl = Math.hypot(hx, hz) || 1, wx = (hx / hl) * 0.02, wz = (hz / hl) * 0.02; // a horizontal ribbon …
          for (const sg of [1, -1]) { // each ribbon on both faces: the surface is one-sided
            g.quad([px - wx, py, pz - wz], [px + wx, py, pz + wz], [qx + wx, qy, qz + wz], [qx - wx, qy, qz - wz], [0, sg, 0], dark, 0, 0);
            g.quad([px, py - 0.02, pz], [px, py + 0.02, pz], [qx, qy + 0.02, qz], [qx, qy - 0.02, qz], [-nx * sg, 0, -nz * sg], dark, 0, 0); // … and a vertical one, so it reads from the side
          }
          px = qx; pz = qz; py = qy;
        }
        n++;
      }
    }
  }
  return { geo: g, wires: n };
}

// ---------- lettered signs: shop and place names from the plan's landmarks, street-name blades from its roads ----------
// Nothing is invented: a shop sign is the name of a landmark whose building stands here, a post sign the name of a scenery landmark
// with no building, and a blade the name of a road. A building with no landmark gets no sign.
const NO_BLADE = ['service', 'interstate', 'toll', 'spur', 'ramp'];
const idx = new WeakMap();
// a grid of the county's road segments, built once (300 m cells)
export function roadIndex(county) {
  let I = idx.get(county); if (I) return I;
  const cell = new Map(), segs = [];
  county.roads.forEach((r, i) => {
    for (let k = 1; k < r.pts.length; k++) {
      const a = r.pts[k - 1], c = r.pts[k], s = { i, ax: a[0], az: a[1], bx: c[0], bz: c[1] }; segs.push(s);
      for (let x = Math.floor(Math.min(a[0], c[0]) / 300); x <= Math.floor(Math.max(a[0], c[0]) / 300); x++) for (let z = Math.floor(Math.min(a[1], c[1]) / 300); z <= Math.floor(Math.max(a[1], c[1]) / 300); z++) { const key = x + '_' + z; (cell.get(key) || cell.set(key, []).get(key)).push(s); }
    }
  });
  const lm = new Map(); for (const l of county.landmarks) lm.set(l.landmark_id, l);
  I = { cell, segs, lm, roads: county.roads }; idx.set(county, I); return I;
}
// A sign letters only a proper name (decision 3.36, after review): the plan's landmark names mix names ("Hollow Commons") with
// descriptions and history ("The red-rated blocks", "Vacant lot (fire, 1978)"), and history is never labelled on the land. A
// name is proper when, past small joining words, every word starts with a capital or a digit, with no comma and no year. The
// quoted part wins when it is proper (`Branch bank ("First Valley Bank")`); otherwise a parenthetical is dropped. null: no sign.
const JOIN = new Set(['and', 'of', 'the', 'at', 'on', 'in', '&', '–', '-']);
const proper = (t) => !!t && !/[,]/.test(t) && !/\b1[89]\d\d\b|\b20\d\d\b/.test(t) && t.split(/\s+/).every((w, i) => (i > 0 && JOIN.has(w)) || /^[A-Z0-9]/.test(w));
export const signText = (name) => {
  if (/^former\b/i.test(name || '')) return null; // a place that is gone is history, not a sign
  const m = /"([^"]+)"/.exec(name || ''); if (m && proper(m[1])) return m[1];
  const t = (name || '').replace(/\s*\([^)]*\)\s*/g, ' ').trim(); return proper(t) ? t : null;
};
const SHOP_STYLES = [['#1d2b36', '#f2e9d0'], ['#f2efe6', '#2e4f3f'], ['#2e4f3f', '#f2efe6'], ['#1d1f21', '#e3c27a'], ['#e8dcc4', '#3b2a20'], ['#f2f2ee', '#1f4e8a'], ['#5b3f6e', '#ffffff'], ['#7a2e2e', '#ffe7a0']];
export const shopStyle = (text) => SHOP_STYLES[h32(text) % SHOP_STYLES.length];
// every sign of the chunk (cx, cz): { type: 'shop' | 'post' | 'blade', text, x, y, z, nx, nz, w, h }
export function planSigns(cx, cz, list, county) {
  const I = roadIndex(county), out = [], posts = [];
  for (const b of list) {
    if (!b.landmark_id || (b.use === 'scenery' && !b.h)) continue;
    const l = I.lm.get(b.landmark_id); if (!l || !l.name || l.org === 'scenery' || !signText(l.name) || (l.building_ids && l.building_ids.length && l.building_ids[0] !== b.building_id)) continue;
    const T = frameOf(b), sw = Math.min(b.w * 0.7, 9), y = b.h < 9 ? Math.max(2.7, b.h - 1.6) : Math.min(3.6, b.h * 0.4), [x, , z] = WU(T, 0, -b.d / 2 - 0.2, 0), n = NU(T, 0, -1);
    out.push({ type: 'shop', text: signText(l.name), x, y, z, nx: n[0], nz: n[2], w: sw, h: sw / 8, id: b.building_id });
  }
  for (const l of county.landmarks) { // scenery with no building: a name on two posts, turned to the nearest road
    if (l.org !== 'scenery' || (l.building_ids && l.building_ids.length) || Math.floor(l.x / 300) !== cx || Math.floor(l.z / 300) !== cz || !signText(l.name)) continue;
    let best = null, bd = 1e18;
    for (const s of I.cell.get(cx + '_' + cz) || []) { const dx = s.bx - s.ax, dz = s.bz - s.az, L2 = dx * dx + dz * dz || 1, t = clamp(((l.x - s.ax) * dx + (l.z - s.az) * dz) / L2, 0, 1), d2 = (s.ax + dx * t - l.x) ** 2 + (s.az + dz * t - l.z) ** 2; if (d2 < bd) { bd = d2; best = s; } }
    const tl = best ? Math.hypot(best.bx - best.ax, best.bz - best.az) || 1 : 1, tx = best ? (best.bx - best.ax) / tl : 1, tz = best ? (best.bz - best.az) / tl : 0;
    out.push({ type: 'post', text: signText(l.name), x: l.x, y: 2.1, z: l.z, nx: -tz, nz: tx, w: 3.2, h: 0.4, id: l.landmark_id }); posts.push({ x: l.x, z: l.z, nx: -tz, nz: tx, w: 3.2 });
  }
  // blades at crossings of two differently named roads inside this chunk, one post at one corner of each
  const segs = I.cell.get(cx + '_' + cz) || [], seen = new Set(), x0 = cx * 300, z0 = cz * 300, bladePosts = [];
  for (let a = 0; a < segs.length && bladePosts.length < 16; a++) for (let c = a + 1; c < segs.length && bladePosts.length < 16; c++) {
    const A = segs[a], B = segs[c], ra = I.roads[A.i], rb = I.roads[B.i];
    if (A.i === B.i || ra.street_id === rb.street_id || ra.name === rb.name || NO_BLADE.includes(ra.kind) || NO_BLADE.includes(rb.kind)) continue;
    const rx = A.bx - A.ax, rz = A.bz - A.az, sx = B.bx - B.ax, sz = B.bz - B.az, den = rx * sz - rz * sx; if (Math.abs(den) < 1e-6) continue;
    const t = ((B.ax - A.ax) * sz - (B.az - A.az) * sx) / den, u = ((B.ax - A.ax) * rz - (B.az - A.az) * rx) / den; if (t < -0.01 || t > 1.01 || u < -0.01 || u > 1.01) continue;
    const px = A.ax + rx * t, pz = A.az + rz * t; if (px < x0 || px >= x0 + 300 || pz < z0 || pz >= z0 + 300) continue;
    const key = Math.round(px / 4) + ',' + Math.round(pz / 4); if (seen.has(key)) continue; seen.add(key);
    const la = Math.hypot(rx, rz), lb = Math.hypot(sx, sz), ta = [rx / la, rz / la], tb = [sx / lb, sz / lb], hh = h32(ra.name + '|' + rb.name), sa = hh & 1 ? 1 : -1, sb = hh & 2 ? 1 : -1;
    const x = px + ta[0] * sa * (rb.half_width + 1.2) + tb[0] * sb * (ra.half_width + 1.2), z = pz + ta[1] * sa * (rb.half_width + 1.2) + tb[1] * sb * (ra.half_width + 1.2);
    bladePosts.push({ x, z });
    out.push({ type: 'blade', text: ra.name, x, y: 2.75, z, nx: ta[1], nz: -ta[0], w: 1.5, h: 0.3, id: ra.street_id }, { type: 'blade', text: rb.name, x, y: 2.43, z, nx: tb[1], nz: -tb[0], w: 1.5, h: 0.3, id: rb.street_id });
  }
  return { items: out, posts: [...posts.map((p) => ({ kind: 'post', ...p })), ...bladePosts.map((p) => ({ kind: 'blade', ...p }))] };
}
// a sign quad facing (nx, nz), centred at (x, y, z); `cellOf(item)` gives { atlas, page, u0, v0, u1, v1 }; blades and posts show on both faces
export function signGeometry(plan, cellOf) {
  const pages = new Map();
  const add = (it, sgn) => {
    const c = cellOf(it), key = c.atlas + ':' + c.page; let P = pages.get(key); if (!P) pages.set(key, (P = { atlas: c.atlas, page: c.page, pos: [], nrm: [], uv: [], idx: [] }));
    const nx = it.nx * sgn, nz = it.nz * sgn, L = Math.hypot(nx, nz) || 1, ex = nx / L, ez = nz / L, rx = ez, rz = -ex, hw = it.w / 2, off = it.type === 'shop' || it.type === 'num' ? 0 : 0.03;
    const cx = it.x + ex * off, cz = it.z + ez * off, i0 = P.pos.length / 3;
    for (const [s, y, u, v] of [[-1, 0, c.u0, c.v1], [1, 0, c.u1, c.v1], [1, 1, c.u1, c.v0], [-1, 1, c.u0, c.v0]]) { P.pos.push(cx + rx * hw * s, it.y - it.h / 2 + it.h * y, cz + rz * hw * s); P.nrm.push(ex, 0, ez); P.uv.push(u, v); }
    P.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  };
  for (const it of plan.items) { add(it, 1); if (it.type !== 'shop' && it.type !== 'num') add(it, -1); }
  const out = [];
  for (const P of pages.values()) out.push({ atlas: P.atlas, page: P.page, pos: new Float32Array(P.pos), nrm: new Float32Array(P.nrm), uv: new Float32Array(P.uv), idx: P.idx.length / 6 * 4 > 65535 ? new Uint32Array(P.idx) : new Uint16Array(P.idx) });
  return out;
}
// the posts the signs stand on (a thin box each; blades on one tall post, scenery signs on two)
export function signPosts(g, plan) {
  const post = rgb('#6b7176');
  for (const p of plan.posts) {
    const T = frameOf({ x: p.x, z: p.z, ry: 0 });
    if (p.kind === 'blade') box(g, T, 0, 0, 0, 0.08, 0.08, 3.0, post, 12, 0);
    else for (const s of [-1, 1]) { const T2 = frameOf({ x: p.x + -p.nz * s * (p.w / 2 - 0.2), z: p.z + p.nx * s * (p.w / 2 - 0.2), ry: 0 }); box(g, T2, 0, 0, 0, 0.1, 0.1, 2.4, rgb('#6e5b47'), 14, 0); }
  }
}
