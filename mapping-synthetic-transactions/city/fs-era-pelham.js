// ===== Full scale · fidelity 3 · Downtown (D1), the Pelham kit =====
// Ported from labs/era-kits/index.html (D1P palettes, D1M.shop / row / flat2, cornice(), scenePelham). Everything here is written into the
// chunk's `fine` and `cars` meshes (Balanced and High only), never into Light's `solid` or flat layers, and every choice comes from a
// stream seeded by the plan's own ids (mulberry32 of h32(building_id + tag), or of a road id and a slot number): no Math.random, no
// position, building id or name typed in. Lettering is only the plan's text (landmark names through signText, b.number, the words of a
// landmark's own "ghost sign" name). Condition is rec.cond only, the same draw in every district.
//
//   1  skin        each brick-walled building's four walls drawn again 12 mm out, in the lab's brick / painted / limestone palettes
//   2  tops        pressed-metal cornice, corbelled parapet, stepped name parapet, and a removed cornice on tired buildings
//   3  storefronts frame, bulkhead, display glass with mullions, recessed door, transom, sign board, lintel, roll-down gate, slipcover
//   4  awnings     a sloped slab up to 1.8 m deep
//   5  signs       blank boards; house numbers; the landmark's name again on its parapet panel; a "ghost sign" on a party wall
//   6  street life trees in grates, acorn lamps, meters, benches and curb-parked cars along Downtown's streets
//   7  backs       fire escapes, back extensions, roof hatches and skylights
//   9  back yards  a small paved or dirt yard behind each rowhouse and three-flat, with a low fence, now and then a shed or cans
import { box, patch, WU, NU, frameOf, rgb, mix, shade, mulberry, h32, recipeOf, brickWalls, cyl, LAB_LEAF } from './fs-kits.js';
import { bareTree, isBare } from './trees.js';
import { addCar, carLook, frontGap, roadIndex, signText } from './fs-fine.js';

// the lab's D1 palettes (D1P)
const D1P = {
  brick: ['#9c4a34', '#a85a3e', '#8e4a3a', '#7f3f30', '#6e3b2e', '#8a5a48', '#b88a6a', '#c9a882', '#d8c3a0', '#a07858', '#5e3a30', '#9b6b52'],
  painted: ['#e9e2d2', '#cfd6d2', '#d9cbb4', '#b9c3cb', '#8a9aa3', '#e3d3b4', '#c96f4f', '#46605a', '#2f3a44'],
  stone: ['#cfc6b2', '#d9d2c0', '#bdb4a2', '#c8c0b0', '#e0d8c6'],
  trim: ['#d8d2c4', '#c9c1b0', '#7a6a5a', '#3b3f42', '#5a6b5a', '#e8e2d2'],
  sf: ['#2b2f2e', '#3b2a20', '#1f2e45', '#2e4f3f', '#6b2a2a', '#d8d2c4', '#8a6b4a', '#4a4a4f', '#e8e2d2'],
  awn: ['#2f5d50', '#8c2f2f', '#2f4a6d', '#c98a2b', '#5b3f6e', '#3d6b3a', '#1d1f21', '#a35a2b'],
  slip: ['#c9b48a', '#8fb3b0', '#b8bcc2', '#d6c7a0'],
  board: ['#1d2b36', '#f2efe6', '#2e4f3f', '#1d1f21', '#e8dcc4', '#f2f2ee', '#5b3f6e', '#7a2e2e'],
  glass: ['#3a4652', '#46525e', '#55606a', '#c9bfa8'],
};
const pk = (R, a) => a[Math.floor(R() * a.length)];
const wpick = (R, o) => { const e = Object.entries(o), t = e.reduce((a, [, v]) => a + v, 0); let x = R() * t; for (const [k, v] of e) if ((x -= v) < 0) return k; return e[0][0]; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// the lab's wear(): tired mixes more toward grey than fair
const wear = (c, cond, k = 1) => (cond === 0 ? c : mix(c, cond === 2 ? '#a49f94' : '#b8b2a6', (cond === 2 ? 0.34 : 0.12) * k));
const SK = 0.012, SK2 = SK * 2; // the skin sits 12 mm out: window frames are at 30 mm, glass at 60 mm
const stepOf = (b) => (+b.building_id.slice(-4) % 3) * 0.004; // joined buildings have ids that follow each other: a few mm apart, the tops of their crowns and parapets don't share a plane
const STORE = ['shop', 'office', 'midrise', 'grocery'], RETAIL_LOW = ['shop', 'strip_bay', 'grocery', 'bank', 'department_store', 'theatre', 'office', 'clinic'];

// what the building hook decided, read back by the chunk and signs hooks (a pure function of the building, so rebuilding gives the same)
const INFO = new Map();

// the skin: a class (brick 7 : painted 2 : limestone 1) from the building's own stream, then a step through that class's palette by
// the lot's rank along its street side (as recipeOf does), so neighbours within two lots never share a colour
export function skinOf(b, cond = 0) {
  const q = recipeOf(b), x = mulberry(h32(b.building_id + '#skin'))(), cls = x < 0.1 ? 'stone' : x < 0.3 ? 'painted' : 'brick', pal = D1P[cls];
  const c = pal[(q.kh + q.rank + Math.floor(q.rank / 24)) % pal.length];
  return { c: wear(c, cond), k: cls === 'stone' ? 6 : 2, cls, raw: c };
}
const namedOf = (b, county) => {
  if (!b.landmark_id || !county) return null;
  const l = roadIndex(county).lm.get(b.landmark_id);
  if (!l || !l.name || l.org === 'scenery' || !signText(l.name) || (l.building_ids && l.building_ids.length && l.building_ids[0] !== b.building_id)) return null;
  return signText(l.name);
};

// a sloped awning slab: its top, its front valance, its underside and two end caps
function awning(g, T, d, u0, u1, dep, c) {
  const v0 = -d / 2 - 0.2, v1 = -d / 2 - dep, yA = 3.3, yB = 2.85, yC = 2.6, yD = 3.05, col = rgb(c), dk = rgb(shade(c, 0.8));
  const P = (u, v, y) => WU(T, u, v, y), up = Math.hypot(0.45, dep - 0.2), nf = NU(T, 0, -1), sl = [nf[0] * 0.45 / up, (dep - 0.2) / up, nf[2] * 0.45 / up];
  g.quad(P(u0, v0, yA), P(u1, v0, yA), P(u1, v1, yB), P(u0, v1, yB), sl, col, 0, 128);
  g.quad(P(u0, v1, yB), P(u1, v1, yB), P(u1, v1, yC), P(u0, v1, yC), nf, col, 0, 128);
  g.quad(P(u0, v1, yC), P(u1, v1, yC), P(u1, v0, yD), P(u0, v0, yD), [0, -1, 0], dk, 0, 128);
  for (const [u, n] of [[u0, -1], [u1, 1]]) g.quad(P(u, v0, yA), P(u, v1, yB), P(u, v1, yC), P(u, v0, yD), NU(T, n, 0), col, 0, 128);
}

export default {
  building(fine, cars, b, rec, county) {
    const cond = rec.cond | 0, kind = b.kind, w = b.w, d = b.d, h = b.h, T = frameOf(b), Rr = mulberry(h32(b.building_id + '#pelham'));
    const inf = { drive: null }; INFO.set(b.building_id, inf);
    const row = kind === 'rowhouse' || kind === 'threeflat', tall = h > 17, q = recipeOf(b);
    const curtain = tall && (kind === 'tower' || h > 30) && q.rank % 3 === 0;
    if (rec.house && rec.house.garage) inf.drive = { gu: rec.house.gu, w: 3.8 };
    const P = (u, y, ww, hh, off, c, k = 0, ph = 128) => patch(fine, T, { cu: 0, cv: 0, y0: 0, w, d, h }, 'f', u, y, ww, hh, off, rgb(c), k, ph);
    const B = (cu, cv, y0, ww, dd, hh, c, k = 0, ph = 128, o) => box(fine, T, cu, cv, y0, ww, dd, hh, rgb(c), k, ph, o);

    // ---- 1. the skin ----
    const S = brickWalls(b) && !curtain ? skinOf(b, cond) : null, ph = Math.floor(Rr() * 255);
    if (S) {
      inf.skin = S; const c = rgb(S.c);
      if (row) box(fine, T, 0, 0, 0.9, w + SK2, d + SK2, h - 0.9, c, S.k, ph, { noTop: true });
      else if (tall) box(fine, T, 0, 0, 4.0, w + SK2, d + SK2, h - 4.0, c, S.k, ph, { noTop: true });
      else {
        box(fine, T, 0, 0, 0.3, w + SK2, d + SK2, h - 0.3, c, S.k, ph, { noTop: true });
        for (const [cu, cv, ww, dd] of [[0, -d / 2, w, 0.3], [0, d / 2, w, 0.3], [-w / 2, 0, 0.3, d], [w / 2, 0, 0.3, d]]) box(fine, T, cu, cv, h, ww + SK2, dd + SK2, 0.7 + SK + stepOf(b), c, S.k, ph); // the parapet ring
        if (kind === 'courthouse' && w > 20) box(fine, T, 0, 0, h, 5 + SK2, 5 + SK2, 6 + SK, c, S.k, ph);
      }
    }
    const base = S ? S.c : wear(q.wall, cond), bk = S ? S.k : 2;
    if (!(row || (!tall && STORE.includes(kind)))) return;
    const low = !tall && RETAIL_LOW.includes(kind) && h < 9; // the kit's own `front` branch: strip glass, flat awning, sign band

    // ---- 3, 4. the storefront (street-facing ground floor of shops, offices and mid-rises) ----
    const gap = county ? frontGap(county, b) : 4, Rs = mulberry(h32(b.building_id + '#store')), named = namedOf(b, county);
    if (!row && !tall && w >= 4.5 && h >= 5.2 && gap <= 15) {
      const sw = w - 0.5, sfC = pk(Rs, D1P.sf), gated = cond === 2 && Rs() < 0.33, du = (Rs() < 0.5 ? 1 : -1) * (sw / 2 - 0.8), lit = Rs() < 0.8;
      const lph = () => (lit ? Math.floor(Rs() * 40) : 255), slip = kind === 'shop' && Rs() < 0.1, awn = !gated && !slip && Rs() < 0.3, lintel = pk(Rs, D1P.stone);
      const gw = sw - 2.0, gu0 = -du * 0.2, glassC = pk(Rs, D1P.glass), boardC = pk(Rs, D1P.board);
      P(0, 0.3, sw + 0.3, 3.8, 0.14, sfC); // the frame
      P(0, 0.3, sw, 0.55, 0.16, shade(sfC, 0.8)); // the bulkhead
      if (gated) P(0, 0.85, sw, 1.85, 0.22, wear('#8a8e92', cond), 12);
      else {
        P(gu0, 0.85, gw, 1.75, 0.17, glassC, 7, lph());
        const n = Math.floor(gw / 1.7); for (let k = 1; k <= n; k++) P(gu0 - gw / 2 + (k * gw) / (n + 1), 0.85, 0.07, 1.75, 0.19, sfC);
        P(du, 0.3, 1.3, 2.4, 0.17, '#24272a'); P(du, 0.4, 0.85, 2.2, 0.19, '#33414d', 7, lph()); // the recessed door
      }
      P(0, 2.6, sw, 0.1, 0.17, sfC); P(0, 2.7, sw - 0.2, 0.5, 0.17, glassC, 7, gated ? 255 : lph()); // the transom
      P(0, 3.3, sw * 0.9, 0.8, 0.16, boardC); // the sign board: colour only, unless the plan names the place (see `signs`)
      P(0, 4.1, w, 0.22, 0.18, lintel, 6);
      if (slip && h - 4.32 - 0.9 > 1) P(0, 4.32, w - 0.1, h - 4.32 - 0.9, 0.1, pk(Rs, D1P.slip), 12);
      if (awn) { const dep = Math.min(1.8, gap - 0.5); if (dep >= 1.0) awning(fine, T, d, -sw / 2, sw / 2, dep, pk(Rs, D1P.awn)); }
      inf.store = { du, sw, named: !!named };
    }

    // ---- 2. the top ----
    if (low) P(0, h - 0.8, Math.min(w * 0.7, 9) + 0.1, 0.8, 0.14, base, bk); // the kit's sign band is covered; the new top goes over it
    const Rt = mulberry(h32(b.building_id + '#top'));
    const top = named && h >= 6 ? 'stepped' : cond === 2 && Rt() < 0.4 ? 'stripped' : wpick(Rt, { cornice: 5, parapet: 3, stepped: 2 });
    const cc = wear(pk(Rt, D1P.trim), cond), pale = mix(base, '#c9c3b6', 0.5), stoneC = pk(Rt, D1P.stone);
    // the top floor's front windows: brackets and corbels stand in the gaps between them
    const heads = rec.win.filter((e) => e.face === 'f' && e.M.y0 + e.y + e.h > h - 1.5).map((e) => [e.u - e.w / 2 - 0.12, e.u + e.w / 2 + 0.12]);
    const clear = (u, hw) => !heads.some(([a, c]) => u + hw > a && u - hw < c);
    if (row) { // the kit's plain band (h - 0.45 to h + 0.45, out 0.4 m) becomes the crown of the cornice
      const up = stepOf(b), cv = -d / 2 - 0.1;
      if (top === 'cornice') {
        B(0, cv, h - 0.45 + up, w + 0.33, 0.63, 0.91, cc);
        for (let u = -w / 2 + 0.5; u <= w / 2 - 0.4; u += 1.25) if (clear(u, 0.1)) B(u, -d / 2 - 0.2, h - 1.05, 0.2, 0.3, 0.6, shade(cc, 0.9));
      } else if (top === 'parapet') {
        B(0, cv, h - 0.45 + up, w + 0.33, 0.63, 0.91, base, bk);
        for (let u = -w / 2 + 0.45; u <= w / 2 - 0.3; u += 0.6) if (clear(u, 0.15)) P(u, h - 0.75, 0.3, 0.3, 0.2, shade(base, 0.92), bk);
      } else if (top === 'stepped') {
        B(0, cv, h - 0.45 + up, w + 0.33, 0.63, 0.91, base, bk); const pw = w * 0.45;
        B(0, cv, h + 0.4, pw, 0.63, 1.1, base, bk); B(0, cv, h + 1.5, pw + 0.3, 0.73, 0.12, stoneC, 6);
        inf.panel = { v: -d / 2 - 0.43, y: h + 0.95, w: pw - 0.5 };
      } else B(0, cv, h - 0.45 + up, w + 0.33, 0.63, 0.91, pale, bk); // cornice removed: a paler stripe where it was
    } else {
      if (top === 'cornice') {
        B(0, -d / 2 - 0.25, h - 0.45, w + 0.2, 0.5, 0.55, cc);
        for (let u = -w / 2 + 0.5; u <= w / 2 - 0.4; u += 1.25) if (clear(u, 0.1)) B(u, -d / 2 - 0.2, h - 1.0, 0.2, 0.4, 0.55, shade(cc, 0.9));
      } else if (top === 'parapet') {
        for (let u = -w / 2 + 0.45; u <= w / 2 - 0.3; u += 0.6) if (clear(u, 0.15)) P(u, h - 0.6, 0.3, 0.28, 0.16, shade(base, 0.92), bk);
        P(0, h - 0.3, w, 0.18, 0.17, stoneC, 6);
      } else if (top === 'stepped') {
        const pw = w * 0.45; B(0, -d / 2, h, pw, 0.34, 1.3, base, bk); B(0, -d / 2, h + 1.3, pw + 0.3, 0.44, 0.12, stoneC, 6);
        P(0, h - 0.3, w, 0.18, 0.17, stoneC, 6);
        inf.panel = { v: -d / 2 - 0.19, y: h + 0.65, w: pw - 0.5 };
      } else P(0, h - 0.5, w, 0.5, 0.16, pale, bk);
    }
    inf.top = top;
    // ---- 7. a roof hatch and a skylight (the kit draws units; these are new) ----
    const Rh = mulberry(h32(b.building_id + '#roof')), hu = (Rh() - 0.5) * w * 0.5, hv = (Rh() - 0.2) * d * 0.4;
    if (Rh() < 0.7) B(hu, hv, h, 0.9, 0.9, 0.45, '#7e8286', 12);
    if (!row && Rh() < 0.4) box(fine, T, -hu, d * 0.2, h, 1.2, 1.8, 0.3, rgb('#6c7c88'), 7, 255, { topC: rgb('#6c7c88') });
  },

  chunk(fine, cars, list, cx, cz, county, near = []) {
    const mine = list.filter((b) => b.era_kit === 'pelham' && b.h);
    const foots = [...list, ...near].filter((b) => b.h).map((b) => { const c = Math.cos(b.ry), s = Math.sin(b.ry); return { x: b.x, z: b.z, c, s, hw: b.w / 2, hd: b.d / 2, r: Math.hypot(b.w, b.d) / 2, id: b.building_id }; });
    const inFoot = (o, x, z, m) => { const dx = x - o.x, dz = z - o.z, u = dx * o.c - dz * o.s, v = dx * o.s + dz * o.c; return Math.abs(u) <= o.hw + m && Math.abs(v) <= o.hd + m; };
    const hitsOther = (x, z, id, m) => foots.some((o) => o.id !== id && Math.abs(o.x - x) < o.r + 8 && Math.abs(o.z - z) < o.r + 8 && inFoot(o, x, z, m));
    // does the rectangle u0..u1 x v0..v1 (in b's frame) touch any other building or a road? sampled on a 7 x 3 grid
    const clearRect = (b, T, u0, u1, v0, v1) => {
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 2; j++) {
        const [x, , z] = WU(T, u0 + ((u1 - u0) * i) / 6, v0 + ((v1 - v0) * j) / 2, 0);
        if (hitsOther(x, z, b.building_id, 0.4) || nearRoadAt(county, x, z, 0.3)) return false;
      }
      return true;
    };
    const yards = []; // the back yards laid so far, by their corners: a new one stops short of them
    const meet = (p, q) => [p, q].every((r) => [0, 1].every((i) => { const ax = r[i + 1][0] - r[i][0], az = r[i + 1][2] - r[i][2], on = (k) => k.map((c) => c[0] * ax + c[2] * az), a = on(p), c = on(q); return Math.max(...a) > Math.min(...c) && Math.max(...c) > Math.min(...a); }));
    for (const b of mine) {
      const inf = INFO.get(b.building_id) || {}, T = frameOf(b), w = b.w, d = b.d, h = b.h, kind = b.kind;
      const Rb = mulberry(h32(b.building_id + '#back')), skin = inf.skin, base = skin ? skin.c : '#b0704f', bk = skin ? skin.k : 2;
      const B = (cu, cv, y0, ww, dd, hh, c, k = 0, ph = 128, o) => box(fine, T, cu, cv, y0, ww, dd, hh, rgb(c), k, ph, o);
      const row = kind === 'rowhouse' || kind === 'threeflat';
      // ---- 9. a small back yard behind each rowhouse and three-flat: paving or dirt, a low fence on its back edge, a shed or cans now and then ----
      if (row) {
        let D = 5.5; const hw = w / 2 - 0.2;
        const yard = (y) => [[-hw, d / 2 + 0.1], [hw, d / 2 + 0.1], [hw, d / 2 + D], [-hw, d / 2 + D]].map(([u, v]) => WU(T, u, v, y));
        while (D >= 2.5 && (!clearRect(b, T, -hw, hw, d / 2 + 0.4, d / 2 + D) || yards.some((q) => meet(q, yard(0))))) D -= 1;
        if (D >= 2.5) {
          const paved = Rb() < 0.6, pc = paved ? pk(Rb, ['#a9a395', '#8f8a7e', '#b3ad9f']) : pk(Rb, ['#8a7a64', '#7d6e5a']);
          const y = 0.112 + ((cx + cz) & 1) * 0.004, v1 = d / 2 + D, q = yard(y); yards.push(q); // the height: two yards can still meet across a chunk's edge
          fine.quad(q[0], q[1], q[2], q[3], [0, 1, 0], rgb(pc), paved ? 6 : 11, 128);
          if (Rb() < 0.5) B(0, v1, 0, w - 0.4, 0.2, 0.9, skin ? shade(base, 0.95) : '#9a8f80', 2, 128); // a low brick wall
          else { // a chain fence: posts, a top rail and the mesh
            const ph = Math.floor(Rb() * 255); B(0, v1, 1.1, w - 0.4, 0.04, 0.04, '#9aa0a5', 12, ph); B(0, v1, 0.05, w - 0.4, 0.015, 1.05, '#a7adb2', 12, ph);
            for (let u = -hw; u <= hw + 0.01; u += 3) B(u, v1, 0, 0.06, 0.06, 1.2, '#9aa0a5', 12, ph);
          }
          if (D >= 4.5 && Rb() < 0.25) { const su = (Rb() < 0.5 ? -1 : 1) * (w / 2 - 1.5); B(su, v1 - 1.4, 0, 2.2, 2.2, 2.0, pk(Rb, ['#b8a58a', '#9aa39a', '#a8998a']), 14, 128, { topC: rgb('#5a5650') }); }
          else if (Rb() < 0.4) for (let k = 0; k < 2; k++) cyl(fine, T, (Rb() - 0.5) * (w - 1.2), d / 2 + 0.6 + k * 0.5, 0.116, 0.27, 0.95, rgb(pk(Rb, ['#5a6b5a', '#4a4e52', '#6a6d70'])), 12, 0, 6);
        }
      }
      // ---- 7. backs of the taller shops, offices and mid-rises ----
      if (!row && h <= 17 && STORE.includes(kind) && h >= 5) {
        if (h >= 9.5 && Rb() < 0.7) { // a fire escape: a landing and rail at each upper floor, a stair between
          const fx = (Rb() - 0.5) * w * 0.5, fl = Math.round(h / 3.2), vo = d / 2;
          if (clearRect(b, T, fx - 1.6, fx + 1.6, vo + 0.1, vo + 1.2)) {
            const ci = rgb('#4a4e52');
            for (let f = 1; f < fl; f++) {
              const y = 0.3 + f * 3.2 - 0.05;
              box(fine, T, fx, vo + 0.55, y, 3, 1.1, 0.05, ci, 12, 128, { topC: ci });
              box(fine, T, fx, vo + 1.1, y + 0.9, 3, 0.04, 0.04, ci, 12, 128, { noTop: true });
              if (f < fl - 1) fine.quad(WU(T, fx - 1.2, vo + 0.85, y + 0.05), WU(T, fx + 1.2, vo + 0.85, y + 3.25), WU(T, fx + 1.2, vo + 0.35, y + 3.25), WU(T, fx - 1.2, vo + 0.35, y + 0.05), [0, 1, 0], rgb('#55595d'), 12, 128);
            }
          }
        }
        if (Rb() < 0.5) { // a one-storey back extension
          const ew = w * (0.5 + Rb() * 0.3), eu = (Rb() - 0.5) * (w - ew), ed = 3.5;
          if (clearRect(b, T, eu - ew / 2, eu + ew / 2, d / 2 + 0.3, d / 2 + ed + 0.4)) {
            const ec = shade(base, 0.95); B(eu, d / 2 + ed / 2, 0, ew, ed, 3.6, ec, bk, 128, { topC: rgb('#4a4a4f') });
          }
        }
      }
    }
    streetLife(fine, cars, list, cx, cz, county, foots, inFoot);
  },

  signs(plan, list, cx, cz, county) {
    for (const it of plan.items) { // a named shop's lettering moves onto the storefront's sign board
      if (it.type !== 'shop') continue;
      const b = list.find((o) => o.building_id === it.id), inf = b && INFO.get(b.building_id); if (!inf || !inf.store) continue;
      const T = frameOf(b), n = NU(T, 0, -1), [x, , z] = WU(T, 0, -b.d / 2 - 0.2, 0), hh = Math.min(0.8, (inf.store.sw * 0.86) / 8);
      Object.assign(it, { x, y: 3.7, z, nx: n[0], nz: n[2], w: hh * 8, h: hh });
    }
    for (const b of list) {
      if (b.era_kit !== 'pelham') continue; const inf = INFO.get(b.building_id); if (!inf) continue;
      const T = frameOf(b), n = NU(T, 0, -1), name = namedOf(b, county);
      if (name && inf.panel && b.h >= 6) { // the landmark's name again on its stepped parapet panel
        const [x, , z] = WU(T, 0, inf.panel.v - 0.02, 0), hh = Math.min(0.9, inf.panel.w / 8);
        plan.items.push({ type: 'shop', text: name, look: 'loud', x, y: inf.panel.y, z, nx: n[0], nz: n[2], w: hh * 8, h: hh, id: b.building_id + '#panel' });
      }
      if (b.number) { // the street number, small, on the shop's transom or above a rowhouse door
        let u = null, y = 0, off = 0.2;
        if (inf.store) { u = inf.store.du; y = 2.95; } else if (b.kind === 'rowhouse' || b.kind === 'threeflat') { u = -b.w * 0.5 + 1.3; y = 3.6; off = 0.12; }
        if (u != null) {
          const s = String(b.number), dw = 0.2, tw = s.length * (dw + 0.02) - 0.02;
          for (let i = 0; i < s.length; i++) {
            const [x, , z] = WU(T, u - tw / 2 + dw / 2 + i * (dw + 0.02), -b.d / 2 - off, 0);
            plan.items.push({ type: 'num', text: s[i], x, y, z, nx: n[0], nz: n[2], w: dw, h: (dw * 4) / 3, id: b.building_id + '#n' + i });
          }
        }
      }
    }
    // a landmark whose plan name has "ghost sign": the words before it, large, on the nearest party wall of the building beside it
    for (const l of county.landmarks) {
      if (Math.floor(l.x / 300) !== cx || Math.floor(l.z / 300) !== cz) continue;
      const m = /^(.*?)\s*ghost sign/i.exec(l.name || ''); if (!m) continue;
      const words = m[1].split(',').pop().trim(); if (!words) continue;
      let best = null, bd = 45;
      for (const b of list) { if (b.era_kit !== 'pelham' || !b.h || b.h < 6) continue; const dd = Math.hypot(b.x - l.x, b.z - l.z); if (dd < bd) { bd = dd; best = b; } }
      if (!best) continue;
      const T = frameOf(best), dx = l.x - best.x, dz = l.z - best.z, ul = dx * T.c - dz * T.s, sg = ul > 0 ? 1 : -1, nrm = NU(T, sg, 0);
      const sw = Math.min(best.d * 0.8, 12), sh = sw / 8, [x, , z] = WU(T, sg * (best.w / 2 + 0.2), -best.d / 2 + best.d * 0.45, 0);
      plan.items.push({ type: 'shop', text: words, x, y: Math.max(4.5, Math.min(best.h * 0.7, best.h - 2.2)), z, nx: nrm[0], nz: nrm[2], w: sw, h: sh, id: l.landmark_id + '#ghost' });
    }
  },
};


// ---------- light street furniture: fewer parts than the kit's yard trees and lot cars, so Downtown stays cheap on phones ----------
// a tree for a sidewalk: a square trunk and two low lobes (an eight-vertex bipyramid each, shared vertices), no icosphere
function lightTree(g, T, cu, cv, s, lc, ph) {
  { const [x, , z] = WU(T, cu, cv, 0); if (isBare(x, z)) { bareTree(g, x, z, 0.67 * s + 0.12, ph, true); return; } }
  box(g, T, cu, cv, 0, 0.2 * s + 0.1, 0.2 * s + 0.1, 2.6 * s + 0.4, rgb('#5b4332'), 14, ph, { noTop: true });
  const lobe = (ox, oz, cy, r, ry, c) => {
    const b0 = g.n, top = WU(T, cu + ox, cv + oz, cy + ry), bot = WU(T, cu + ox, cv + oz, cy - ry * 0.7);
    g.vert(top[0], top[1], top[2], 0, 1, 0, c, 8, ph); g.vert(bot[0], bot[1], bot[2], 0, -1, 0, c, 8, ph);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, w = WU(T, cu + ox + Math.cos(a) * r, cv + oz + Math.sin(a) * r, cy), n = NU(T, Math.cos(a), Math.sin(a)); g.vert(w[0], w[1], w[2], n[0], 0.35, n[2], c, 8, ph); }
    for (let i = 0; i < 6; i++) { const a = b0 + 2 + i, c2 = b0 + 2 + ((i + 1) % 6); g.idx.push(b0, a, c2, b0 + 1, c2, a); }
  };
  lobe(0, 0, 2.9 * s + 0.6, 1.9 * s + 0.4, 1.7 * s + 0.4, lc); lobe(0.6 * s, 0.4 * s, 3.9 * s + 0.6, 1.3 * s + 0.3, 1.2 * s + 0.3, lc.map((v) => v * 1.06));
}
const nearRoadAt = (county, x, z, pad) => {
  const I = roadIndex(county);
  for (const s of I.cell.get(Math.floor(x / 300) + '_' + Math.floor(z / 300)) || []) {
    const dx = s.bx - s.ax, dz = s.bz - s.az, L2 = dx * dx + dz * dz || 1, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / L2, 0, 1);
    if (Math.hypot(s.ax + dx * t - x, s.az + dz * t - z) < I.roads[s.i].half_width + pad) return true;
  }
  return false;
};

// ---------- 6. street life ----------
const cumCache = new WeakMap();
function cumOf(county, ri) {
  let M = cumCache.get(county); if (!M) cumCache.set(county, (M = new Map()));
  let c = M.get(ri); if (c) return c;
  const p = county.roads[ri].pts; c = [0]; for (let k = 1; k < p.length; k++) c.push(c[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
  M.set(ri, c); return c;
}
function pointAt(r, cum, s) {
  let lo = 1, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < s) lo = m + 1; else hi = m; }
  const a = r.pts[lo - 1], c = r.pts[lo], L = cum[lo] - cum[lo - 1] || 1, t = (s - cum[lo - 1]) / L, tx = (c[0] - a[0]) / L, tz = (c[1] - a[1]) / L;
  return { x: a[0] + (c[0] - a[0]) * t, z: a[1] + (c[1] - a[1]) * t, tx, tz };
}
// within `thr` m of another street's paved edge (a crossing)
function nearCrossing(I, ri, x, z, thr) {
  const own = I.roads[ri].street_id, cx = Math.floor(x / 300), cz = Math.floor(z / 300);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of I.cell.get((cx + i) + '_' + (cz + j)) || []) {
    if (s.i === ri || I.roads[s.i].street_id === own) continue;
    const dx = s.bx - s.ax, dz = s.bz - s.az, L2 = dx * dx + dz * dz || 1, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / L2, 0, 1);
    if (Math.hypot(s.ax + dx * t - x, s.az + dz * t - z) < I.roads[s.i].half_width + thr) return true;
  }
  return false;
}
function streetLife(fine, cars, list, cx, cz, county, foots, inFoot) {
  const I = roadIndex(county), x0 = cx * 300, z0 = cz * 300, inChunk = (x, z) => x >= x0 && x < x0 + 300 && z >= z0 && z < z0 + 300;
  const ris = new Set(); for (const s of I.cell.get(cx + '_' + cz) || []) { const r = I.roads[s.i]; if (r.district === 'D1' && (r.kind === 'street' || r.kind === 'avenue')) ris.add(s.i); }
  if (!ris.size) return;
  // a house's driveway: its width around the garage's u, from the face out past the curb
  const drives = []; for (const b of list) { const inf = INFO.get(b.building_id); if (inf && inf.drive) { const c = Math.cos(b.ry), s = Math.sin(b.ry); drives.push({ x: b.x, z: b.z, c, s, hw: inf.drive.w / 2 + 1, gu: inf.drive.gu, cv: -b.d / 2 - 8, hv: 16 }); } }
  const onDrive = (x, z) => drives.some((o) => { const dx = x - o.x, dz = z - o.z, u = dx * o.c - dz * o.s, v = dx * o.s + dz * o.c; return Math.abs(u - o.gu) <= o.hw && Math.abs(v - o.cv) <= o.hv / 2; });
  const blocked = (x, z, m) => foots.some((o) => Math.abs(o.x - x) < o.r + 6 && Math.abs(o.z - z) < o.r + 6 && inFoot(o, x, z, m));
  for (const ri of ris) {
    const r = I.roads[ri], cum = cumOf(county, ri), len = cum[cum.length - 1], hw = r.half_width, id = r.road_id || r.street_id + '#' + ri;
    const frame = (p) => frameOf({ x: p.x, z: p.z, ry: Math.atan2(-p.tz, p.tx) }); // u along the road, v to its left
    const at = (s, sg, off) => { const p = pointAt(r, cum, s); return { p, x: p.x + -p.tz * sg * off, z: p.z + p.tx * sg * off }; };
    for (const sg of [-1, 1]) {
      // acorn lamps every 16 m, the two sides staggered by 8 m; they light at dusk (kind 13, as the kit's lamps)
      const lampS = (k) => 16 * k + (sg > 0 ? 8 : 0);
      for (let k = 0; lampS(k) < len; k++) {
        const s = lampS(k); if (s < 4) continue; const a = at(s, sg, hw + 0.9);
        if (!inChunk(a.x, a.z) || nearCrossing(I, ri, a.x, a.z, 8) || blocked(a.x, a.z, 0.4) || onDrive(a.x, a.z)) continue;
        const T = frame(a.p), V = sg * (hw + 0.9);
        box(fine, T, 0, V, 0, 0.16, 0.16, 3.95, rgb('#2d3033'), 12, 0, { noTop: true }); box(fine, T, 0, V, 3.5, 0.4, 0.4, 0.55, rgb('#ffe3b0'), 13, 0, { topC: rgb('#2d3033') }); // pole and lit acorn
        box(fine, T, 0, V, 3.95, 0.5, 0.5, 0.08, rgb('#2d3033'), 12, 0); box(fine, T, 0, V, 3.5, 0.34, 0.34, 0.45, rgb('#ffe3b0'), 13, 0);
      }
      // trees in grates, meters and the odd bench: one slot about every 11 m (9 to 13)
      for (let k = 1; 11 * k < len; k++) {
        const q = mulberry(h32(id + '|slot' + k + '|' + sg)), s = 11 * k + (q() * 2 - 1), kind = q(), ph = Math.floor(q() * 255);
        const off = hw + 1.2, a = at(s, sg, off); if (!inChunk(a.x, a.z) || nearCrossing(I, ri, a.x, a.z, 8) || onDrive(a.x, a.z)) continue;
        const sl = (s - (sg > 0 ? 8 : 0)) / 16; if (Math.abs(sl - Math.round(sl)) * 16 < 2) continue; // clear of a lamp
        if (kind < 0.62) {
          if (blocked(a.x, a.z, 1.0)) continue;
          const T = frame(a.p), V = sg * off, gr = rgb('#2b2d2f');
          fine.quad(WU(T, -0.6, V - 0.6, 0.11), WU(T, 0.6, V - 0.6, 0.11), WU(T, 0.6, V + 0.6, 0.11), WU(T, -0.6, V + 0.6, 0.11), [0, 1, 0], gr, 12, 0);
          lightTree(fine, T, 0, V, 0.6 + q() * 0.25, LAB_LEAF[ph % LAB_LEAF.length], ph);
        } else if (kind < 0.82) {
          if (blocked(a.x, a.z, 0.3)) continue; const T = frame(a.p), V = sg * (hw + 0.5);
          box(fine, T, 0, V, 0, 0.07, 0.07, 1.15, rgb('#4a4f54'), 12, 0, { noTop: true }); box(fine, T, 0, V, 1.15, 0.14, 0.1, 0.3, rgb('#3b4046'), 12, 0);
        } else if (kind < 0.87) {
          if (blocked(a.x, a.z, 0.8)) continue; const T = frame(a.p), V = sg * (hw + 1.1), wd = rgb('#6a4e34');
          box(fine, T, 0, V, 0.43, 1.7, 0.45, 0.07, wd, 14, 0); box(fine, T, 0, V + sg * 0.22, 0.6, 1.7, 0.06, 0.4, wd, 14, 0);
          for (const e of [-1, 1]) box(fine, T, e * 0.7, V, 0, 0.08, 0.4, 0.43, rgb('#2a2c2e'), 12, 0);
        }
      }
      // curb-parked cars at about two thirds of the bays, a bay every 6.6 m
      for (let k = 1; 6.6 * k < len; k++) {
        const q = mulberry(h32(id + '|bay' + k + '|' + sg)), s = 6.6 * k + (q() - 0.5) * 0.6;
        if (q() >= 0.68) continue;
        const a = at(s, sg, hw - 1.05); if (!inChunk(a.x, a.z) || nearCrossing(I, ri, a.x, a.z, 8) || onDrive(a.x, a.z)) continue;
        addCar(cars, frame(a.p), 0, sg * (hw - 1.05), 'u', sg, carLook('pelham', q, false), 200 + Math.floor(q() * 55)); // a high phase byte: a parked car's glass never lights at night
      }
    }
  }
}
