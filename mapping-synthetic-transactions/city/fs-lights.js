// ===== Full scale · street lighting at dusk (decision 3.66): one shared path from every lamp to a warm pool on the ground =====
// Two pieces, both for Balanced and High only (Light is byte-identical, tests/viewer/light-unchanged.test.cjs):
//   roadLamps(fine, list, cx, cz, county)  the districts whose kit placed no street lamp of its own (Inner suburbs, Satellite city, Open country)
//     get lamps along their streets the way Fox Hollow's collector lights are placed: plan-derived, seeded from the road's id, every 60 m,
//     the two sides alternating, never in a lot, a crossing or a drive. Downtown, Fox Hollow and Rural town keep their own lamps.
//   lampPools(geos, cap)  scans the chunk's geometry for the lit lamp material (kind 13: acorn lamps, corner lamps, collector lights, porch
//     lamps, yard lights, Route 9 yard lights) and returns one soft quad on the ground under each. Nothing is a three.js light: the quad is
//     drawn by one additive material (fs-look.js makePool) whose strength is the existing lamp uniform, so it is 0 by day.
// Quad corners ride in the normal attribute (±1), the strength in the kind/random pair: k = 13, ph = strength 0..255.
import { Geo, box, rgb, h32 } from './fs-kits.js';
import { nearRoad } from './fs-fine.js';

export const POOL_Y = 0.16; // above the roads (0.14) and the lane markings (0.17 is within a hand of it; the pool is drawn after both, at order 8.5)
export const POOL_ORDER = 8.5; // after markings (8), before every solid (10): buildings, trees and cars hide it where they stand over it
const modP = (n, m) => ((n % m) + m) % m;

// kits that placed no street lamp of their own: which roads, how far apart
const SPEC = {
  larkin: { kinds: ['street', 'avenue'], step: 60 },
  ashford: { kinds: ['street', 'avenue'], step: 60 },
  growth: { kinds: ['street', 'avenue', 'collector', 'court'], step: 60, near: 90 }, // its districts have other kits' homes too: lamps only by its own
  route9: { kinds: ['county'], step: 90, near: 160 }, // county roads carry no district: lamps only within 160 m of a farmstead
};
export function roadLamps(fine, list, cx, cz, county, near = []) {
  if (!fine || !county) return;
  const x0 = cx * 300, z0 = cz * 300, dark = rgb('#2a2d30'), head = rgb('#ffe3b0');
  const foots = [...list, ...near].map((o) => ({ o, c: Math.cos(o.ry), s: Math.sin(o.ry) }));
  const inLot = (x, z, pad) => foots.some((q) => { const dx = x - q.o.x, dz = z - q.o.z; if (dx * dx + dz * dz > 2500) return false; const u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c; return Math.abs(u) < q.o.w / 2 + pad && Math.abs(v) < q.o.d / 2 + pad; });
  for (const kit of Object.keys(SPEC)) {
    const sp = SPEC[kit], mine = list.filter((b) => b.era_kit === kit); if (!mine.length) continue;
    const dist = new Set(mine.map((b) => b.district));
    for (const r of county.roads) {
      if (!sp.kinds.includes(r.kind) || (sp.near ? false : !dist.has(r.district))) continue;
      const s0 = h32(r.road_id || r.street_id) % sp.step; let run = 0;
      for (let i = 1; i < r.pts.length; i++) {
        const a = r.pts[i - 1], c = r.pts[i], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 1e-6) continue;
        const tx = (c[0] - a[0]) / L, tz = (c[1] - a[1]) / L;
        for (let t = modP(s0 - run, sp.step); t < L; t += sp.step) {
          const side = Math.round((run + t - s0) / sp.step) % 2 ? 1 : -1, off = r.half_width + 1.1, x = a[0] + tx * t - tz * side * off, z = a[1] + tz * t + tx * side * off;
          if (x < x0 || x >= x0 + 300 || z < z0 || z >= z0 + 300) continue;
          if (sp.near && !mine.some((b) => Math.hypot(b.x - x, b.z - z) < sp.near)) continue;
          if (inLot(x, z, 1.5) || nearRoad(county, x, z, 0.6)) continue;
          const T = { x, z, c: 1, s: 0, ry: 0 }, ru = tz * side, rv = -tx * side; // world axes; the road is the other way
          box(fine, T, 0, 0, 0, 0.12, 0.12, 5.6, dark, 12, 0, { noTop: true });
          box(fine, T, 0, 0, 5.5, 0.1, 0.1, 0.1, dark, 12, 0);
          box(fine, T, ru * 0.4, rv * 0.4, 5.55, Math.abs(ru) * 0.8 + 0.1, Math.abs(rv) * 0.8 + 0.1, 0.08, dark, 12, 0);
          box(fine, T, ru * 0.8, rv * 0.8, 5.38, 0.4, 0.4, 0.18, head, 13, 0);
        }
        run += L;
      }
    }
  }
}

// One pool a lamp, found by the lamp material alone, so every kit (and any later one) lights the ground the same way.
// geos: Geo objects of the chunk (fine, solid). cap: most pools in the chunk (the tallest lamps first); a phone also drops porch lamps.
export function lampPools(geos, cap = 192, phone = false) {
  const cells = new Map(), all = [];
  for (let gi = 0; gi < geos.length; gi++) {
    const g = geos[gi]; if (!g) continue;
    for (let i = 0; i < g.n; i++) {
      if (g.pk[i * 2] !== 13) continue;
      const x = g.pos[i * 3], y = g.pos[i * 3 + 1], z = g.pos[i * 3 + 2], kx = Math.floor(x / 1.5), kz = Math.floor(z / 1.5);
      let hit = null;
      for (let a = -1; a <= 1 && !hit; a++) for (let b = -1; b <= 1 && !hit; b++) for (const q of cells.get((kx + a) + '_' + (kz + b)) || []) if (Math.abs(q.x / q.n - x) < 1 && Math.abs(q.z / q.n - z) < 1 && Math.abs(q.y / q.n - y) < 1.5) { hit = q; break; }
      if (hit) { hit.x += x; hit.y += y; hit.z += z; hit.n++; }
      else { const q = { x, y, z, n: 1, src: [gi, i] }; all.push(q); const k = kx + '_' + kz; if (cells.has(k)) cells.get(k).push(q); else cells.set(k, [q]); }
    }
  }
  const lamps = all.map((q) => ({ x: q.x / q.n, y: q.y / q.n, z: q.z / q.n, src: q.src })).filter((l) => !phone || l.y > 2.8).sort((a, b) => b.y - a.y || a.x - b.x || a.z - b.z).slice(0, cap);
  const out = new Geo(), W = [255, 255, 255]; out.src = lamps.map((l) => l.src); // the lamp each pool is under: [which of geos, vertex], so it goes dark with it
  for (const l of lamps) {
    const r = Math.max(3.2, Math.min(10.5, 1.7 * l.y + 0.6)), amp = Math.round(255 * (l.y < 2.8 ? 0.6 : 1));
    const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => out.vert(l.x + u * r, POOL_Y, l.z + w * r, u, 0, w, W, 13, amp));
    out.idx.push(v[0], v[2], v[1], v[0], v[3], v[2]);
  }
  return out;
}
