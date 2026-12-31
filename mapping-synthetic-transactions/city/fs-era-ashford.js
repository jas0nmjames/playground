// ===== Full scale · fidelity 3 · Satellite city (D4), the Ashford kit =====
// Ported from labs/era-kits/index.html (D4P palettes, millH, D4M pyramid / gablefront / millhouse, yardD4, clothesline, garden). All of it is
// written into the chunk's `fine` mesh (Balanced and High only), never into Light's `solid` or flat layers; every choice comes from a stream
// seeded by the plan's own building id (mulberry32 of h32(id + tag)): no Math.random, no position or name typed in. Condition is rec.cond only.
//   1 porches   full-width porches on the mill houses (deck, shed roof and a post at each end past the kit's own porch), post styles, a
//               step, a gable or hip roof over the gable-front cottages' porch, a second front door on duplexes still in two units
//   2 owners    a siding skin 12 mm out in the lab's paint / vinyl / asbestos-shingle colours; on a duplex still in two units each half its
//               own siding and about half their own roof colour
//   3 roof wear (shared, city/fs-roof.js, called for every kit from fs-era.js)
//   4 yards     chain-link or picket across the front (the kit's own fences are back and side runs on High), clotheslines, garden plots
//   5 details   window air conditioners, dishes on roofs, chimney stacks on pyramids and duplexes, a lean-to at the back
//   6 dusk      a small lit lamp by each front door
import { box, patch, WU, NU, frameOf, rgb, mix, shade, mulberry, h32, recipeOf, fineOf } from './fs-kits.js';
import { frontGap, nearRoad } from './fs-fine.js';
import { roofSlopes, slopeRect, slopeLocal, ridgeOf } from './fs-roof.js';
import { gableRoof, hipRoof, shedRoof } from './fs-kits.js';

// the lab's D4 palettes (D4P)
const D4P = {
  paint: ['#efe9dc', '#e6dccb', '#d4d7cf', '#c9b48a', '#9fb3a0', '#b9c7d4', '#d7b4a6', '#e8d9a0', '#a7b8b0', '#f2efe8', '#c8c0aa'],
  vinyl: ['#e2ddcf', '#cfd2c8', '#d8cdb6', '#b9bdb5', '#c9d2d6'], asb: ['#e0ddd2', '#c8ccc5', '#d6cfc0', '#cfd6cc'],
  roof: ['#5a4f48', '#4a4a4f', '#655a52', '#6b6560', '#7a7470'],
};
const SK = 0.012, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wear = (c, cond) => (cond === 0 ? c : mix(c, cond === 2 ? '#a49f94' : '#b8b2a6', cond === 2 ? 0.2 : 0.08)); // worn, not derelict
const HOUSE = ['millhouse']; // the plan's kind for every mill cottage (models pyramid, gablefront, millhouse)
// what the building hook decided and the chunk hook reads back (a pure function of the building, rebuilt on every call)
const INFO = new Map();

// a siding for one half (or the whole) of a house: a class (paint 5 : vinyl 3 : asbestos shingle 2), then a step through that class's
// palette by the lot's rank along its street side, so neighbours within a few lots differ
function sidingOf(b, R, which, cond) {
  const q = recipeOf(b), x = R(), cls = x < 0.5 ? 'paint' : x < 0.8 ? 'vinyl' : 'asb', pal = D4P[cls], c = pal[(q.kh + q.rank * 3 + which * 5) % pal.length];
  return { c: wear(c, cond), raw: c, cls };
}
// single-sided quads facing front (−v) or back (+v), and ends facing ±u: thin things need only the faces a street sees
const fq = (g, T, u0, u1, v, y0, y1, c, k, ph = 128, dir = -1) => g.quad(WU(T, u0, v, y0), WU(T, u1, v, y0), WU(T, u1, v, y1), WU(T, u0, v, y1), NU(T, 0, dir), c, k, ph);
const post = (g, T, u, v, y0, t, h, c, k, ph) => { // a thin post: the faces a street sees (front and both sides)
  const y1 = y0 + h; fq(g, T, u - t / 2, u + t / 2, v - t / 2, y0, y1, c, k, ph);
  for (const [uu, n] of [[u - t / 2, -1], [u + t / 2, 1]]) g.quad(WU(T, uu, v - t / 2, y0), WU(T, uu, v + t / 2, y0), WU(T, uu, v + t / 2, y1), WU(T, uu, v - t / 2, y1), NU(T, n, 0), c, k, ph);
};


// a small box seen from the front: its front, top and two sides (no back, no bottom)
function lump(g, T, cu, cv, y0, w, d, h, c, k, ph, dir = -1) {
  const u0 = cu - w / 2, u1 = cu + w / 2, v0 = cv - d / 2, v1 = cv + d / 2, f = dir < 0 ? v0 : v1, bk = dir < 0 ? v1 : v0, y1 = y0 + h;
  fq(g, T, u0, u1, f, y0, y1, c, k, ph, dir);
  g.quad(WU(T, u0, f, y1), WU(T, u1, f, y1), WU(T, u1, bk, y1), WU(T, u0, bk, y1), [0, 1, 0], c, k, ph);
  for (const [u, n] of [[u0, -1], [u1, 1]]) g.quad(WU(T, u, f, y0), WU(T, u, bk, y0), WU(T, u, bk, y1), WU(T, u, f, y1), NU(T, n, 0), c, k, ph);
}
// an air conditioner on a side wall: its outer face, top and the face toward the front
function lump3(g, T, cu, cv, y0, w, d, h, c, k, ph, sg) {
  const uo = cu + sg * w / 2, v0 = cv - d / 2, v1 = cv + d / 2, y1 = y0 + h;
  g.quad(WU(T, uo, v0, y0), WU(T, uo, v1, y0), WU(T, uo, v1, y1), WU(T, uo, v0, y1), NU(T, sg, 0), c, k, ph);
  g.quad(WU(T, cu - w / 2, v0, y1), WU(T, cu + w / 2, v0, y1), WU(T, cu + w / 2, v1, y1), WU(T, cu - w / 2, v1, y1), [0, 1, 0], c, k, ph); fq(g, T, cu - w / 2, cu + w / 2, v0, y0, y1, c, k, ph);
}
// is a footprint (local u0..u1, v0..v1 of building b, with `pad` to spare) clear of every other building of the list and of the roads?
function clearOf(b, list, county, u0, u1, v0, v1, pad) {
  const T = frameOf(b);
  for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1], [(u0 + u1) / 2, (v0 + v1) / 2], [(u0 + u1) / 2, v1], [(u0 + u1) / 2, v0]]) {
    const [x, , z] = WU(T, u, v, 0);
    for (const o of list) {
      if (o === b || !o.h) continue;
      const dx = x - o.x, dz = z - o.z; if (Math.abs(dx) > 60 || Math.abs(dz) > 60) continue;
      const c = Math.cos(o.ry), sn = Math.sin(o.ry), lu = dx * c - dz * sn, lv = dx * sn + dz * c;
      if (Math.abs(lu) < o.w / 2 + pad && Math.abs(lv) < o.d / 2 + pad) return false;
    }
    if (county && nearRoad(county, x, z, pad)) return false;
  }
  return true;
}

export default {
  building(fine, cars, b, rec, county) {
    const H = rec.house; if (!H || !HOUSE.includes(b.kind)) return;
    const g = fine, T = frameOf(b), cond = rec.cond | 0, { w, d, fnd, wallH, rise, y1, doorU, roof, m } = H;
    const Rs = mulberry(h32(b.building_id + '#ash-skin')), Rp = mulberry(h32(b.building_id + '#ash-porch')), Rd = mulberry(h32(b.building_id + '#ash-detail'));
    const q = recipeOf(b), ph = Math.floor(Rs() * 255), ridge = ridgeOf(H), trim = rgb(H.trim), pyr = m === 'pyramid';
    const two = m === 'millhouse' && Rp() < 0.55 && fineOf(b)?.wing !== 'f', x1 = Rp(), x2 = Rp(), pStyle = x1 < 0.45 ? 'square' : x2 < 0.45 ? 'iron' : 'column', pRoof = Rp();
    // (a house with a bay on its front is one unit: the bay stands where the second door would be)
    const inf = { wallC: null, cond, two, doorU, w, d, fnd, wallH, y1, ridge, roofC: roof, ph }; INFO.set(b.building_id, inf);

    // ---- 2. owners: the siding skin, one colour or one per half, and a roof colour on about half the halves ----
    const halves = two ? [[-w / 2 - SK, 0], [0, w / 2 + SK]] : [[-w / 2 - SK, w / 2 + SK]], sk = [];
    halves.forEach((h, i) => {
      let S = sidingOf(b, Rs, i, cond); if (i && sk[0].raw === S.raw) S = sidingOf(b, Rs, i + 3, cond);
      sk.push(S); const c = rgb(S.c), uw = h[1] - h[0], cu = (h[0] + h[1]) / 2;
      box(g, T, cu, 0, fnd, uw, d + SK * 2, wallH, c, 1, ph, { noTop: true });
      if (S.cls === 'asb') { // a few thin horizontal courses on the front
        const dc = rgb(shade(S.c, 0.9)), M = { cu: 0, cv: 0, y0: fnd, w, d, h: wallH };
        for (let y = 0.5; y < wallH - 0.3; y += 0.7) patch(g, T, M, 'f', cu, y, uw, 0.025, SK + 0.003, dc, 1, ph);
      }
    });
    inf.wallC = sk[0].c;
    if (ridge === 'u') { const hr = rise * ((d / 2) / (d / 2 + 0.4)); [-1, 1].forEach((e, i) => { const u = e * (w / 2 + SK), S = sk[Math.min(i, sk.length - 1)]; g.tri(WU(T, u, -d / 2, y1), WU(T, u, d / 2, y1), WU(T, u, 0, y1 + hr), NU(T, e, 0), rgb(S.c), 1, ph); }); }
    else if (ridge === 'v') { const hr = rise * ((w / 2) / (w / 2 + 0.4)), c = rgb(sk[0].c); for (const s of [-1, 1]) g.tri(WU(T, -w / 2, s * (d / 2 + SK), y1), WU(T, w / 2, s * (d / 2 + SK), y1), WU(T, 0, s * (d / 2 + SK), y1 + hr), NU(T, 0, s), c, 1, ph); }
    if (two) {
      const S = roofSlopes(b, H);
      halves.forEach((h, i) => {
        const own = Rs() < 0.5; if (!own) return; const rc = rgb(wear(D4P.roof[(q.kh + q.rank + i * 2) % D4P.roof.length], cond)), a = (h[0] + w / 2) / w, z = (h[1] + w / 2) / w;
        for (const sl of S) if (sl.id === 'f') slopeRect(g, T, sl, clamp(a, 0, 1), clamp(z, 0, 1), 0, 1, rc, 3, 0.025, ph); else if (sl.id === 'b') slopeRect(g, T, sl, 1 - clamp(z, 0, 1), 1 - clamp(a, 0, 1), 0, 1, rc, 3, 0.025, ph);
      });
    }

    // ---- 1. porches ----
    const pw = Math.min(w * 0.9, 6.5), pu = clamp(doorU, -w / 2 + pw / 2, w / 2 - pw / 2), fv = -d / 2 - 2.1, pcol = rgb('#a29d93'), cv = -d / 2 - 1.1;
    const postAt = (u, v) => {
      if (pStyle === 'iron') { const c = rgb('#2b2e30'); post(g, T, u, v, fnd, 0.19, 2.5, c, 12, ph); }
      else if (pStyle === 'column') { post(g, T, u, v, fnd + 0.2, 0.27, 2.1, trim, 0, ph); fq(g, T, u - 0.2, u + 0.2, v - 0.2, fnd + 2.3, fnd + 2.5, trim, 0, ph); }
    };
    const stops = [pu - (pw / 2 - 0.12), pu + (pw / 2 - 0.12)]; for (const u of stops) postAt(u, fv);
    for (const s of [-1, 1]) { // past the kit's own porch, the deck and its roof run on to the end of the wall, with a post
      const e0 = s < 0 ? -w / 2 : pu + pw / 2, e1 = s < 0 ? pu - pw / 2 : w / 2, el = e1 - e0; if (el < 0.8) continue;
      const dv = -d / 2 - 2.2, yd = fnd, r0 = s < 0 ? e0 : e0 + 0.1, r1 = s < 0 ? e1 - 0.1 : e1; // the roof stops 0.1 short of the kit's own, which overhangs by that much
      g.quad(WU(T, e0, dv, yd - 0.15), WU(T, e1, dv, yd - 0.15), WU(T, e1, dv, yd), WU(T, e0, dv, yd), NU(T, 0, -1), pcol, 6, ph); // the deck's front
      g.quad(WU(T, e0, dv, yd), WU(T, e1, dv, yd), WU(T, e1, -d / 2, yd), WU(T, e0, -d / 2, yd), [0, 1, 0], pcol, 6, ph); // and top
      shedRoof2(g, T, (r0 + r1) / 2, cv, fnd + 2.5, r1 - r0, 2.2, 0.5, roof, ph);
      const pu2 = s < 0 ? -w / 2 + 0.12 : w / 2 - 0.12; if (pStyle === 'square') post(g, T, pu2, fv, fnd, 0.16, 2.5, trim, 0, ph); else postAt(pu2, fv);
    }
    if (Rp() < 0.6) { const su = clamp(doorU, -w / 2 + 0.8, w / 2 - 0.8); fq(g, T, su - 0.7, su + 0.7, -d / 2 - 2.2 - 0.34, 0, fnd - 0.16, pcol, 6, ph); g.quad(WU(T, su - 0.7, -d / 2 - 2.2 - 0.34, fnd - 0.16), WU(T, su + 0.7, -d / 2 - 2.2 - 0.34, fnd - 0.16), WU(T, su + 0.7, -d / 2 - 2.2, fnd - 0.16), WU(T, su - 0.7, -d / 2 - 2.2, fnd - 0.16), [0, 1, 0], pcol, 6, ph); }
    if (m === 'gablefront' && pRoof < 0.66) { // a gable or hip roof over the porch, on top of the kit's shed roof
      const rc = rgb(wear(shade(H.roofC, 1.35), cond));
      if (pRoof < 0.33) gableRoof(g, T, pu, cv, fnd + 2.55, pw - 0.1, 2.0, 0.85, rc, 3, ph, { ridge: 'v', endC: rgb(sk[0].c), endK: 1, ov: 0.1 });
      else hipRoof(g, T, pu, cv, fnd + 2.55, pw - 0.1, 2.0, 0.7, rc, 3, ph, 0.1);
    }
    // a second front door where the duplex is still two units: in place of the window at the far end of the front row
    const lamps = [doorU];
    if (two) {
      const nW = Math.max(2, Math.round(w / 3.2)), L = w - 2.4, st = L / nW, u2 = (doorU < 0 ? 1 : -1) * (L / 2 - st / 2);
      box(g, T, u2, -d / 2 - 0.12, fnd, 1.5, 0.24, 2.3, trim, 0, ph, { noTop: true }); patch(g, T, { cu: 0, cv: 0, y0: fnd, w, d, h: wallH }, 'f', u2, 0, 1.0, 2.1, 0.245, rgb(q.door), 0, ph);
      lamps.push(u2);
    }
    // ---- 6. dusk: a small lit lamp by each front door (the glowing lamp material, kind 13) ----
    for (const u of lamps) { const lu = u + (u > 0 ? -0.95 : 0.95), lc = rgb('#ffe3b0'); fq(g, T, lu - 0.06, lu + 0.06, -d / 2 - 0.12, fnd + 1.95, fnd + 2.15, lc, 13, 0); g.quad(WU(T, lu - 0.06, -d / 2 - 0.12, fnd + 2.15), WU(T, lu + 0.06, -d / 2 - 0.12, fnd + 2.15), WU(T, lu + 0.06, -d / 2, fnd + 2.15), WU(T, lu - 0.06, -d / 2, fnd + 2.15), [0, 1, 0], lc, 13, 0); }

    // ---- 5. details: air conditioners, a dish, chimney stacks ----
    if (Rd() < 0.5 && rec.win.length) {
      const ws = rec.win.filter((e) => e.face === 'f' || e.face === 'l' || e.face === 'r'); const n = Rd() < 0.25 ? 2 : 1;
      for (let k = 0; k < n && ws.length; k++) {
        const e = ws.splice(Math.floor(Rd() * ws.length), 1)[0], sg = e.face === 'f' || e.face === 'l' ? -1 : 1, fb = e.face === 'f', y = e.M.y0 + e.y + 0.08, off = 0.2;
        const cu = fb ? e.M.cu + e.u : e.M.cu + sg * (e.M.w / 2 + off), cvv = fb ? e.M.cv + sg * (e.M.d / 2 + off) : e.M.cv + e.u, ac = rgb(Rd() < 0.5 ? '#cfd2d4' : '#b9bdbf');
        if (fb) lump(g, T, cu, cvv, y, 0.62, 0.34, 0.4, ac, 12, ph); else lump3(g, T, cu, cvv, y, 0.34, 0.62, 0.4, ac, 12, ph, sg);
      }
    } else { Rd(); Rd(); Rd(); Rd(); }
    if (Rd() < 0.12) { // a dish on the front slope, near the eave
      const S = roofSlopes(b, H).filter((s) => s.id === 'f' && (s.c[2][0] !== s.c[3][0] || s.c[2][1] !== s.c[3][1])); const sl = S[0];
      if (sl) { const p = slopeLocal(sl, 0.25 + Rd() * 0.5, 0.3), [x0, y0, z0] = WU(T, p[0], p[1], p[2]); post(g, T, p[0], p[1], p[2] - 0.05, 0.08, 0.45, rgb('#6e6f70'), 12, ph);
        const nf = NU(T, 0, -1), n = [nf[0] * 0.6, 0.8, nf[2] * 0.6], a = NU(T, 0.28, 0), bv = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], bl = Math.hypot(...bv) || 1, e = bv.map((v) => (v / bl) * 0.28), cx = x0, cy = y0 + 0.6, cz = z0;
        const P = (sa, sb) => [cx + a[0] * sa + e[0] * sb, cy + e[1] * sb, cz + a[2] * sa + e[2] * sb]; g.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), n, rgb('#d9dcdc'), 12, ph); g.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), n.map((v) => -v), rgb('#8a8e91'), 12, ph); }
    } else { Rd(); Rd(); }
    const bc = rgb('#8e4a3a'), cap = rgb('#9a948a'), top = y1 + rise * 0.9 + 1.05;
    const stack = (u, v, hh) => box(g, T, u, v, y1, 0.8, 0.8, hh, bc, 2, ph);
    if (m === 'millhouse') for (const s of [-1, 1]) stack(s * w * 0.28, d * 0.12, top - y1);
    else if (pyr && Rd() < 0.45) stack(0, 0, rise * 1.1 + 0.9);
  },
  chunk(fine, cars, list, cx, cz, county, near = []) {
    const all = near.length ? [...list, ...near] : list; // what a yard must stay clear of
    for (const b of list) {
      const inf = b.era_kit === 'ashford' ? INFO.get(b.building_id) : null; if (!inf) continue; INFO.delete(b.building_id);
      const g = fine, T = frameOf(b), R = mulberry(h32(b.building_id + '#ash-yard')), { w, d, fnd, wallH, doorU, ph } = inf;
      const xf = R(), xl = R(), xg = R(), xa = R(), ra = R(), rb = R(), rc = R(), side = rb < 0.5 ? -1 : 1;
      // ---- 4. yards: a chain-link or picket fence across the front, with a gate at the walk (the kit's own fences are back and side runs) ----
      if (county && xf < 0.28) {
        const gap = frontGap(county, b);
        if (gap >= 3.9) {
          const v = -d / 2 - clamp(gap - 0.9, 3.0, 5.2), uh = w / 2 + 3.4, chain = xf < 0.19;
          for (const [u0, u1] of [[-uh, doorU - 0.65], [doorU + 0.65, uh]]) {
            if (u1 - u0 < 0.8 || !clearOf(b, all, county, u0, u1, v - 0.1, v + 0.1, 0.15)) continue;
            const n = Math.max(1, Math.round((u1 - u0) / 4));
            if (chain) {
              const pc = rgb('#9aa0a5'); for (let i = 0; i <= n; i++) post(g, T, u0 + ((u1 - u0) * i) / n, v, 0, 0.07, 1.25, pc, 12, ph);
              fq(g, T, u0, u1, v, 0.05, 1.15, rgb('#a7adb2'), 12, ph); fq(g, T, u0, u1, v, 0.05, 1.15, rgb('#a7adb2'), 12, ph, 1); fq(g, T, u0, u1, v - 0.03, 1.17, 1.24, pc, 12, ph);
            } else {
              const pc = rgb('#ece9e2'); for (let i = 0; i <= n; i++) post(g, T, u0 + ((u1 - u0) * i) / n, v, 0, 0.09, 1.0, pc, 0, ph);
              fq(g, T, u0, u1, v - 0.05, 0.18, 0.25, pc, 0, ph); fq(g, T, u0, u1, v - 0.05, 0.64, 0.71, pc, 0, ph);
              for (let u = u0 + 0.25; u < u1 - 0.1; u += 0.55) fq(g, T, u - 0.07, u + 0.07, v - 0.06, 0.06, 0.92, pc, 0, ph);
            }
          }
        }
      }
      // ---- 4. a clothesline in about 30 % of the back yards: two T-posts, two lines, a few things drying ----
      const yardOk = (u0, u1, v0, v1) => clearOf(b, all, county, u0, u1, d / 2 + v0, d / 2 + v1, 0.6);
      if (xl < 0.3 && yardOk(-w / 2, w / 2, 5.4, 6.2)) {
        const v = d / 2 + 5.8, hu = Math.max(2, w / 2 - 0.6), pc = rgb('#6b6e70'), cols = ['#e8e4da', '#9fb3c8', '#c9a9a0', '#d8d2b0', '#7d8f9e'];
        for (const s of [-1, 1]) { fq(g, T, s * hu - 0.035, s * hu + 0.035, v, 0, 1.95, pc, 12, ph); fq(g, T, s * hu - 0.4, s * hu + 0.4, v, 1.88, 1.93, pc, 12, ph); }
        fq(g, T, -hu, hu, v - 0.2, 1.86, 1.875, rgb('#d9d6cc'), 0, ph); fq(g, T, -hu, hu, v - 0.2, 1.86, 1.875, rgb('#d9d6cc'), 0, ph, 1);
        for (let k = 0, n = 2 + Math.floor(rc * 3); k < n; k++) { const u = -hu + 0.6 + (k * (2 * hu - 1.2)) / Math.max(1, n - 1), cc = cols[(Math.floor(ra * 7) + k * 2) % cols.length]; fq(g, T, u - 0.3, u + 0.3, v - 0.19, 1.15 + (k % 2) * 0.1, 1.84, rgb(cc), 0, ph, -1); }
      }
      // ---- 4. a garden plot in about 20 %: turned earth with a few rows ----
      if (xg < 0.2) {
        const gu = side * (w * 0.28 + 1.6), gw = 3.0;
        if (yardOk(gu - gw / 2, gu + gw / 2, 2.5, 4.7)) {
          const gv = d / 2 + 3.6, M = rgb('#6f5a43'), rows = rgb('#4f7d3a');
          box(g, T, gu, gv, 0, gw, 2.0, 0.08, M, 11, ph, { noSides: true, topC: M, topK: 11 });
          for (let k = 0; k < 3; k++) box(g, T, gu, gv - 0.6 + k * 0.6, 0.08, gw - 0.3, 0.22, 0.14, rows, 8, ph, { noSides: true });
        }
      }
      // ---- 5. a lean-to at the back where the lot has room behind ----
      if (xa < 0.42) {
        const ww = w * (0.5 + 0.35 * ra), cu = (rc - 0.5) * (w - ww) * 0.8, dep = 2.2, h = wallH - 0.55;
        if (clearOf(b, all, county, cu - ww / 2, cu + ww / 2, d / 2, d / 2 + dep + 1.6, 0.3)) {
          const c = rgb(shade(inf.wallC, 0.96)), cv = d / 2 + dep / 2;
          box(g, T, cu, cv, fnd, ww, dep, h, c, 1, ph, { noTop: true });
          shedRoof(g, T, cu, cv, fnd + h - 0.1, ww, dep, 0.45, rgb(shade(D4P.roof[Math.floor(ra * 5) % 5], 1)), 3, ph, false, 0.15);
          patch(g, T, { cu, cv, y0: fnd, w: ww, d: dep, h }, 'b', 0, 0.8, 0.8, 0.8, 0.03, rgb('#3d4e5c'), 7, ph);
        }
      }
    }
  },
};
function shedRoof2(g, T, cu, cv, y0, w, d, rise, rc, ph) { // the kit's porch roof shape, continued past its end (no overhang past the wall's end)
  const u0 = cu - w / 2, u1 = cu + w / 2, v0 = cv - d / 2 - 0.1, v1 = cv + d / 2 + 0.1, lo = v0, hi = v1;
  const A = WU(T, u0, lo, y0), B = WU(T, u1, lo, y0), C = WU(T, u1, hi, y0 + rise), D = WU(T, u0, hi, y0 + rise), L = Math.hypot(rise, v1 - v0), s = (v1 - v0) / L, up = rise / L, n = NU(T, 0, -s);
  g.quad(A, B, C, D, [n[0], up, n[2]], rc, 3, ph);
}
