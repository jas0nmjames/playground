// ===== Full scale · the coarse layer for the whole county, from county.json =====
// Everything here is built once. The vertical order is fixed in LAYERS: each ground layer has its own height and its own
// render order, and the flat ones are painted in that order without a depth test (the base plane alone writes depth), so
// nothing on the ground can float above a road at any zoom, however coarse the depth buffer is at 40 km.
import * as THREE from 'three';
import { Geo, rgb, mix, shade, season, FIELD, mulberry } from './fs-kits.js';

const TAU = Math.PI * 2;
// name → { y: height above the plane, order: render order, mat: 'ground' | 'flat' | 'ribbon' | 'solid' }
export const LAYERS = {
  ground: { y: 0, order: 0, mat: 'ground' },
  fields: { y: 0.02, order: 1, mat: 'flat' },
  fieldsHi: { y: 0.02, order: 1, mat: 'flat' }, // Balanced and High draw these fields instead (fs-fields.js, built by fullscale.js on first use); Light keeps `fields`
  woods: { y: 0.03, order: 2, mat: 'flat' },
  park: { y: 0.04, order: 2.2, mat: 'flat' },
  bank: { y: 0.05, order: 3, mat: 'ribbon' },
  water: { y: 0.06, order: 3.2, mat: 'ribbon' },
  rail: { y: 0.08, order: 4, mat: 'ribbon' },
  // 5 … 5.5: the building details' lawns, beds, paving, patios, parking and paint (fs-kits FLAT_Y), per chunk
  sidewalk: { y: 0.12, order: 6, mat: 'ribbon' },
  road: { y: 0.14, order: 7, mat: 'ribbon' },
  plaza: { y: 0.15, order: 7.5, mat: 'flat' },
  marking: { y: 0.17, order: 8, mat: 'flat' },
  solid: { y: 0, order: 10, mat: 'solid' },
};
export const DETAIL_ORDER = 5;

// ---------- ribbons: centreline vertices carrying their lateral offset (the shader keeps them a pixel wide far away) ----------
export function ribbon(g, pts, half, y, c, kind, ph = 128) {
  if (pts.length < 2) return;
  if (!g.lat) g.lat = [];
  const base = g.n;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[1] - a[1]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
    let k = 1;
    if (i > 0 && i < pts.length - 1) { const p = pts[i - 1], q = pts[i], r = pts[i + 1]; const ax = q[0] - p[0], az = q[1] - p[1], bx = r[0] - q[0], bz = r[1] - q[1]; const la = Math.hypot(ax, az) || 1, lb = Math.hypot(bx, bz) || 1; const cos = Math.max(0.55, (ax * bx + az * bz) / (la * lb)); k = Math.min(1.6, 1 / Math.sqrt((1 + cos) / 2)); }
    const lx = -tz * half * k, lz = tx * half * k;
    g.vert(pts[i][0], y, pts[i][1], 0, 1, 0, c, kind, ph); g.lat.push(lx, 0, lz);
    g.vert(pts[i][0], y, pts[i][1], 0, 1, 0, c, kind, ph); g.lat.push(-lx, 0, -lz);
  }
  for (let i = 0; i < pts.length - 1; i++) { const a = base + i * 2; g.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } // wound to face up
}
// an offset strip with real positions (lane lines and edge lines: only drawn near, so no widening)
function strip(g, pts, off, half, y, c) {
  const P = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
    P.push([pts[i][0] - tz * off, pts[i][1] + tx * off, -tz, tx]);
  }
  for (let i = 0; i < P.length - 1; i++) {
    const p = P[i], q = P[i + 1];
    g.quad([p[0] - p[2] * half, y, p[1] - p[3] * half], [p[0] + p[2] * half, y, p[1] + p[3] * half], [q[0] + q[2] * half, y, q[1] + q[3] * half], [q[0] - q[2] * half, y, q[1] - q[3] * half], [0, 1, 0], c, 15, 128);
  }
}
const len = (pts) => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };
// point and tangent at distance s along a polyline
function at(pts, s) {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + L >= s || i === pts.length - 1) { const t = L ? Math.min(1, (s - acc) / L) : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t, (pts[i][0] - pts[i - 1][0]) / (L || 1), (pts[i][1] - pts[i - 1][1]) / (L || 1)]; }
    acc += L;
  }
}
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const ROAD_C = { interstate: '#9b988f', spur: '#9b988f', toll: '#55565a', state: '#58585c', county: '#5e5d5e', route: '#5a5a5d', arterial: '#505055', boulevard: '#505055', ramp: '#56575b', avenue: '#505055', street: '#58585c', loop: '#5c5c60', section: '#5e5e61', court: '#5f5f63', service: '#636366' };
const WALKS = new Set(['street', 'avenue', 'arterial', 'loop', 'section', 'court']);

// ---------- the county ----------
export function buildCounty(county) {
  const L = {}; const G = (n) => (L[n] || (L[n] = new Geo()));
  const B = county.bounds, M = 70000;
  // ground: one plane well past the county, so the horizon is land
  const gc = rgb(season('#6a8a4c'));
  // in 5 km squares: as one 140 km square, seen from eye height, half of it could drop out of the picture and leave the sky's colour where grass should be
  const g0 = G('ground'), CELL = 5000;
  for (let x = -M; x < M; x += CELL) for (let z = -M; z < M; z += CELL) g0.quad([x, 0, z], [x + CELL, 0, z], [x + CELL, 0, z + CELL], [x, 0, z + CELL], [0, 1, 0], gc, 4, 128);

  // farm fields (muted by crop), woodlots (a dark floor and a low canopy mound)
  const f = G('fields'), fy = LAYERS.fields.y;
  for (const fl of county.fields) {
    const c = rgb(season(FIELD[fl.crop] || '#8a8f4a')), x0 = fl.x - fl.w / 2, x1 = fl.x + fl.w / 2, z0 = fl.z - fl.d / 2, z1 = fl.z + fl.d / 2;
    f.quad([x0, fy, z0], [x1, fy, z0], [x1, fy, z1], [x0, fy, z1], [0, 1, 0], c, fl.crop === 'pasture' || fl.crop === 'hay' ? 4 : 10, Math.floor(((fl.x * 7 + fl.z * 3) % 255 + 255) % 255));
  }
  const wf = G('woods'), wm = G('solid'), R = mulberry(77);
  for (const w of county.woodlots) {
    const n = 14, y = LAYERS.woods.y, c = rgb(season('#4c6e3c'));
    for (let i = 0; i < n; i++) wf.tri([w.x, y, w.z], [w.x + Math.cos((i / n) * TAU) * w.r, y, w.z + Math.sin((i / n) * TAU) * w.r], [w.x + Math.cos(((i + 1) / n) * TAU) * w.r, y, w.z + Math.sin(((i + 1) / n) * TAU) * w.r], [0, 1, 0], c, 8, 128);
    // a canopy mound: three stacked rings
    const h = 15 + R() * 6, ph = Math.floor(R() * 255), lc = rgb(season('#52743e'));
    const ring = (rr, yy) => { const a = []; for (let i = 0; i < 12; i++) a.push([w.x + Math.cos((i / 12) * TAU) * rr, yy, w.z + Math.sin((i / 12) * TAU) * rr]); return a; };
    const r0 = ring(w.r * 0.97, 0), r1 = ring(w.r * 0.8, h * 0.8), r2 = ring(w.r * 0.45, h);
    for (let i = 0; i < 12; i++) { const j = (i + 1) % 12; wm.tri3(r0[i], r0[j], r1[i], lc, 8, ph); wm.tri3(r0[j], r1[j], r1[i], lc, 8, ph); wm.tri3(r1[i], r1[j], r2[i], lc, 8, ph); wm.tri3(r1[j], r2[j], r2[i], lc, 8, ph); wm.tri3(r2[i], r2[j], [w.x, h + 1, w.z], lc, 8, ph); }
  }

  // parks (ear-clipped)
  for (const p of county.parks) {
    const pts = p.polygon.map((q) => new THREE.Vector2(q[0], q[1])), tris = THREE.ShapeUtils.triangulateShape(pts, []), g = G('park'), y = LAYERS.park.y, c = rgb(season('#71a04c'));
    for (const t of tris) g.tri([p.polygon[t[0]][0], y, p.polygon[t[0]][1]], [p.polygon[t[1]][0], y, p.polygon[t[1]][1]], [p.polygon[t[2]][0], y, p.polygon[t[2]][1]], [0, 1, 0], c, 4, 200);
  }
  // rivers: a pale bank, then the water
  for (const w of county.water) { ribbon(G('bank'), w.pts, w.half_width + 6, LAYERS.bank.y, rgb('#a29a80'), 11); ribbon(G('water'), w.pts, w.half_width, LAYERS.water.y, rgb('#4a7487'), 9); }
  // rail and the old bed
  for (const r of county.rail) {
    if (r.kind === 'railbed') ribbon(G('rail'), r.pts, 2.6, LAYERS.rail.y, rgb('#8d8570'), 11);
    else { ribbon(G('rail'), r.pts, 3.4, LAYERS.rail.y, rgb('#75706a'), 11); strip(G('marking'), r.pts, -0.72, 0.07, LAYERS.marking.y, rgb('#8f9498')); strip(G('marking'), r.pts, 0.72, 0.07, LAYERS.marking.y, rgb('#8f9498')); }
  }
  // roads: widest last so a junction shows the wider road; sidewalks beneath
  const roads = county.roads.slice().sort((a, b) => a.width - b.width);
  const deck = G('solid');
  for (const r of roads) {
    const c = rgb(shade(ROAD_C[r.kind] || '#58585c', 1.2));
    if (r.viaduct) { viaduct(deck, G('deckMark'), r, c); continue; }
    if (WALKS.has(r.kind)) ribbon(G('sidewalk'), r.pts, r.width / 2 + 1.9, LAYERS.sidewalk.y, rgb('#b6b1a6'), 6);
    ribbon(G('road'), r.pts, r.width / 2, LAYERS.road.y, c, 5, Math.floor(((r.width * 13) % 255)));
    // paint, only drawn near: a centre dash, solid edges on the wider roads
    const lg = len(r.pts), my = LAYERS.marking.y;
    if (['avenue', 'arterial', 'boulevard', 'state', 'county', 'route', 'toll'].includes(r.kind) || (r.kind === 'street' && r.width >= 14)) {
      const dash = [[0, 0]], yel = rgb('#d6b44a');
      for (let s = 3; s < lg - 4; s += 13) { const a = at(r.pts, s), b = at(r.pts, Math.min(lg, s + 5)); strip(G('marking'), [[a[0], a[1]], [b[0], b[1]]], 0, 0.1, my, yel); }
      void dash;
      if (r.width >= 14) { strip(G('marking'), r.pts, r.width / 2 - 0.7, 0.08, my, rgb('#d9d6cc')); strip(G('marking'), r.pts, -(r.width / 2 - 0.7), 0.08, my, rgb('#d9d6cc')); }
    }
  }
  // the runway
  const rw = county.airfield.runway, [e0, e1] = rw.ends;
  ribbon(G('road'), [e0, e1], rw.width / 2, LAYERS.road.y, rgb('#4a4a4e'), 5);
  const rl = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]);
  for (let s = 120; s < rl - 120; s += 50) { const a = at([e0, e1], s), b = at([e0, e1], s + 22); strip(G('marking'), [[a[0], a[1]], [b[0], b[1]]], 0, 0.5, LAYERS.marking.y, rgb('#e6e3da')); }
  for (const s of [30, rl - 30]) for (let k = -4; k <= 4; k++) { const a = at([e0, e1], s - 12), b = at([e0, e1], s + 12); strip(G('marking'), [[a[0], a[1]], [b[0], b[1]]], k * 4.4, 0.8, LAYERS.marking.y, rgb('#e6e3da')); }

  const plaza = tollPlaza(county, G('plaza'), G('solid'), G('marking'));
  return { layers: L, plaza, deck: deckHeight(county) };
}

// the deck's height at a plan point (0 off every deck): what a car on the interstate or the spur stands on. The same rule as viaduct() below.
// (hx, hz), if given, is the way the car faces: one that crosses a deck's line is on the street under it, at 0.
const deckH = (r, lg, s) => r.viaduct * sm(0, 220, s) * sm(0, 220, lg - s);
function deckHeight(county) {
  const C = 80, grid = new Map(), segs = [];
  for (const [n, r] of county.roads.entries()) {
    if (!r.viaduct) continue;
    const lg = len(r.pts), P = []; for (let s = 0; s <= lg + 0.01; s += 24) { const a = at(r.pts, Math.min(s, lg)); P.push([a[0], a[1], deckH(r, lg, Math.min(s, lg))]); }
    for (let i = 0; i + 1 < P.length; i++) {
      const sg = { a: P[i], b: P[i + 1], hw: r.width / 2 + 1, n }; segs.push(sg);
      for (let x = Math.floor((Math.min(P[i][0], P[i + 1][0]) - sg.hw) / C); x <= Math.floor((Math.max(P[i][0], P[i + 1][0]) + sg.hw) / C); x++) for (let z = Math.floor((Math.min(P[i][1], P[i + 1][1]) - sg.hw) / C); z <= Math.floor((Math.max(P[i][1], P[i + 1][1]) + sg.hw) / C); z++) { const k = x + '_' + z; (grid.get(k) || grid.set(k, []).get(k)).push(sg); }
    }
  }
  return (x, z, hx, hz) => {
    const near = {}; let top = 0; // the nearest piece of each deck: where the spur comes down beside the interstate, the higher one is the one driven on
    for (const sg of grid.get(Math.floor(x / C) + '_' + Math.floor(z / C)) || []) {
      const dx = sg.b[0] - sg.a[0], dz = sg.b[1] - sg.a[1], L2 = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((x - sg.a[0]) * dx + (z - sg.a[1]) * dz) / L2)); if (hx !== undefined && Math.abs(dx * hx + dz * hz) < 0.7 * Math.sqrt(L2)) continue;
      const d = Math.hypot(sg.a[0] + dx * t - x, sg.a[1] + dz * t - z); if (d <= sg.hw && (!near[sg.n] || d < near[sg.n].d)) near[sg.n] = { d, h: sg.a[2] + (sg.b[2] - sg.a[2]) * t };
    }
    for (const k in near) top = Math.max(top, near[k].h + 0.15);
    return top;
  };
}
// the interstate and the spur ride a deck at `viaduct` height, coming down to the ground over the first and last 220 m
function viaduct(deck, mark, r, c) {
  const pts = r.pts, lg = len(pts), step = 24, top = r.viaduct, hw = r.width / 2, th = 1.3, conc = rgb('#a8a49a');
  const hOf = (s) => deckH(r, lg, s);
  const P = []; for (let s = 0; s <= lg + 0.01; s += step) { const a = at(pts, Math.min(s, lg)); P.push({ s: Math.min(s, lg), x: a[0], z: a[1], tx: a[2], tz: a[3], h: hOf(Math.min(s, lg)) }); }
  const lat = (p, o) => [p.x - p.tz * o, p.z + p.tx * o];
  for (let i = 0; i < P.length - 1; i++) {
    const p = P[i], q = P[i + 1]; const A = lat(p, -hw), B = lat(p, hw), C = lat(q, hw), D = lat(q, -hw);
    const t0 = p.h + 0.15, t1 = q.h + 0.15;
    deck.quad([A[0], t0, A[1]], [B[0], t0, B[1]], [C[0], t1, C[1]], [D[0], t1, D[1]], [0, 1, 0], c, 6, 100); // concrete
    deck.quad([A[0], t0 - th, A[1]], [D[0], t1 - th, D[1]], [D[0], t1, D[1]], [A[0], t0, A[1]], [-p.tz, 0, p.tx], conc, 6, 120);
    deck.quad([B[0], t0 - th, B[1]], [C[0], t1 - th, C[1]], [C[0], t1, C[1]], [B[0], t0, B[1]], [p.tz, 0, -p.tx], conc, 6, 120);
    deck.quad([A[0], t0 - th, A[1]], [B[0], t0 - th, B[1]], [C[0], t1 - th, C[1]], [D[0], t1 - th, D[1]], [0, -1, 0], shade('#8d877d', 0.9) && rgb('#8d877d'), 6, 120);
    // jersey barriers
    for (const sd of [-1, 1]) { const a = lat(p, sd * (hw - 0.3)), b = lat(q, sd * (hw - 0.3)); deck.quad([a[0], t0, a[1]], [b[0], t1, b[1]], [b[0], t1 + 0.8, b[1]], [a[0], t0 + 0.8, a[1]], [-p.tz * sd, 0, p.tx * sd], conc, 6, 140); }
    if (p.h > 2 && i % 2 === 0) { // piers
      const pc = [p.x, p.z]; for (const sd of [-0.45, 0.45]) { const c0 = lat(p, sd * hw); const x = c0[0], z = c0[1], w = 0.9, hh = p.h - th + 0.1; deck.quad([x - w, 0, z - w], [x + w, 0, z - w], [x + w, hh, z - w], [x - w, hh, z - w], [0, 0, -1], conc, 6, 80); deck.quad([x + w, 0, z - w], [x + w, 0, z + w], [x + w, hh, z + w], [x + w, hh, z - w], [1, 0, 0], conc, 6, 80); deck.quad([x + w, 0, z + w], [x - w, 0, z + w], [x - w, hh, z + w], [x + w, hh, z + w], [0, 0, 1], conc, 6, 80); deck.quad([x - w, 0, z + w], [x - w, 0, z - w], [x - w, hh, z - w], [x - w, hh, z + w], [-1, 0, 0], conc, 6, 80); void pc; }
    }
    // lane lines on the deck, drawn with the deck (depth tested, a hand above it)
    if (i % 2 === 0) for (const o of [-hw * 0.5, 0, hw * 0.5]) { const a = lat(p, o), b = lat(q, o); const aa = [a[0] - p.tx * 0, a[1]]; deck.quad([a[0] - q.tz * 0.1, t0 + 0.04, a[1] + q.tx * 0.1], [a[0] + q.tz * 0.1, t0 + 0.04, a[1] - q.tx * 0.1], [b[0] + q.tz * 0.1, t1 + 0.04, b[1] - q.tx * 0.1], [b[0] - q.tz * 0.1, t1 + 0.04, b[1] + q.tx * 0.1], [0, 1, 0], rgb(o === 0 ? '#d6b44a' : '#e0ddd2'), 15, 128); void aa; void mark; }
  }
}

// ---------- Hollow Parkway's toll plaza ----------
// Lanes run ALONG the parkway's travel_dir; the booths stand in a row ACROSS the roadway (their points, from the data, are
// already in that row); the canopy spans the whole roadway: `w` across the road, `d` along it.
function tollPlaza(county, flat, solid, mark) {
  const tp = county.toll_plaza, [tx, tz] = tp.travel_dir, nx = -tz, nz = tx, lanes = tp.lanes, cn = tp.canopy;
  const T = { x: tp.x, z: tp.z }, at2 = (a, n) => [tp.x + tx * a + nx * n, tp.z + tz * a + nz * n];
  const bs = tp.booths, bAx = [bs[bs.length - 1][0] - bs[0][0], bs[bs.length - 1][1] - bs[0][1]], bl = Math.hypot(bAx[0], bAx[1]) || 1;
  const spacing = bl / Math.max(1, bs.length - 1), span = spacing * lanes + 4, conc = rgb('#a8a49a'), y = LAYERS.plaza.y, my = LAYERS.marking.y;
  const LEN = 70;
  // the apron: pavement across the roadway and the lanes along it
  const a0 = at2(-LEN / 2, -span / 2), a1 = at2(-LEN / 2, span / 2), a2 = at2(LEN / 2, span / 2), a3 = at2(LEN / 2, -span / 2);
  flat.quad([a0[0], y, a0[1]], [a1[0], y, a1[1]], [a2[0], y, a2[1]], [a3[0], y, a3[1]], [0, 1, 0], rgb('#505055'), 5, 100);
  const laneLines = [];
  for (let k = 0; k <= lanes; k++) { // a lane line between every pair of booths, running along travel_dir
    const n = (k - lanes / 2) * spacing, p = at2(-LEN / 2, n), q = at2(LEN / 2, n);
    strip(mark, [[p[0], p[1]], [q[0], q[1]]], 0, 0.1, my, rgb(k === 0 || k === lanes ? '#e0ddd2' : '#d6b44a')); laneLines.push([p, q]);
  }
  // islands and booths
  const boothC = rgb('#d9d6cc');
  const bT = (u, v) => [tp.x + tx * u + nx * v, tp.z + tz * u + nz * v];
  const Tf = { x: tp.x, z: tp.z, c: tx, s: -tz }; // local frame with u along travel, v across (for fs-kits-style boxes)
  void Tf;
  const boxA = (cx, cz, along, across, y0, h, c, k) => { // a box with its long side along travel
    const pts = [[-along / 2, -across / 2], [along / 2, -across / 2], [along / 2, across / 2], [-along / 2, across / 2]].map(([a, b]) => [cx + tx * a + nx * b, cz + tz * a + nz * b]);
    const top = pts.map((p) => [p[0], y0 + h, p[1]]), bot = pts.map((p) => [p[0], y0, p[1]]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, ex = pts[j][0] - pts[i][0], ez = pts[j][1] - pts[i][1], L = Math.hypot(ex, ez); solid.quad(bot[i], bot[j], top[j], top[i], [ez / L, 0, -ex / L], c, k, 100); }
    solid.quad(top[0], top[1], top[2], top[3], [0, 1, 0], c, k, 100);
  };
  const booths = [];
  for (const b of bs) {
    boxA(b[0], b[1], 14, 1.8, 0, 0.3, conc, 6); // the island
    boxA(b[0], b[1], 5.4, 1.5, 0.3, 2.6, boothC, 12); booths.push([b[0], b[1]]);
    boxA(b[0], b[1] - 0.0, 3.2, 1.55, 1.3, 1.0, rgb('#2c3640'), 7);
  }
  // the canopy: a slab on posts, spanning the roadway across and `d` long, turned by its own ry
  const cc = cn.x, cz = cn.z, ccos = Math.cos(cn.ry), csin = Math.sin(cn.ry);
  const C = (u, v, yy) => [cc + u * ccos + v * csin, yy, cz - u * csin + v * ccos];
  const cy = 5.4, ct = 0.7, pc = rgb('#d4d1c6');
  const cq = [[-cn.w / 2, -cn.d / 2], [cn.w / 2, -cn.d / 2], [cn.w / 2, cn.d / 2], [-cn.w / 2, cn.d / 2]];
  const top = cq.map(([u, v]) => C(u, v, cy + ct)), bot = cq.map(([u, v]) => C(u, v, cy));
  solid.quad(top[0], top[1], top[2], top[3], [0, 1, 0], rgb('#2f4a6a'), 12, 90); solid.quad(bot[3], bot[2], bot[1], bot[0], [0, -1, 0], pc, 12, 90);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, ex = top[j][0] - top[i][0], ez = top[j][2] - top[i][2], L = Math.hypot(ex, ez); solid.quad(bot[i], bot[j], top[j], top[i], [ez / L, 0, -ex / L], pc, 12, 90); }
  for (const b of bs) { const w = 0.35; for (const s of [-1, 1]) { const px = b[0] + tx * s * 0, pz = b[1]; void px; void pz; } boxA(b[0] + tx * 5.2, b[1] + tz * 5.2, 0.5, 0.5, 0, cy, pc, 12); boxA(b[0] - tx * 5.2, b[1] - tz * 5.2, 0.5, 0.5, 0, cy, pc, 12); void w; }
  void bT;
  return { travel: [tx, tz], booths, boothSpacing: spacing, lanes, laneLines, canopy: { x: cc, z: cz, ry: cn.ry, w: cn.w, d: cn.d, u: [ccos, -csin], v: [csin, ccos] }, span };
}
export { len as polyLen, at as polyAt };
