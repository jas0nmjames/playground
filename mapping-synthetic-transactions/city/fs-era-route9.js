// ===== Full scale · fidelity 3: the route9 kit's own detail on Balanced and High (see fs-era.js for the hooks) =====
// Open country, ported from the era kits lab's Route 9 scene (sceneRoute9, farmstead, barn, silo, bins, poleLine, fenceLine). Everything
// here goes into the chunk's `fine` mesh (never `solid`, the flat layers or the builder's own stream, so Light is unchanged):
//   building(): a barn's board-and-batten, sliding doors, hay hood, roof ribs, white trim; a silo's stave bands, dome and ladder
//   chunk():    farmsteads (yard, lane, bins, shed, crib, garden, propane, windbreak, shade trees, mailbox, yard light, and after the
//               recheck a paddock, round bales and sometimes a farm pond), fence lines and a
//               pole line along county, section and route roads, grass margins and hedgerows along field edges
// Every choice is a seeded stream (mulberry32 of a hash of plan ids), every place comes from the plan's buildings, roads and fields; no
// lettering, no names, no Math.random. Things are kept out of buildings, roads, each other and (by centre) other chunks.
import { box, patch, gableRoof, shedRoof, cyl, frameOf, WU, NU, rgb, mix, shade, mulberry, h32, lobedTree, LAB_LEAF } from './fs-kits.js';
import { roadIndex } from './fs-fine.js';

const CH = 300, TAU = Math.PI * 2, T0 = { x: 0, z: 0, c: 1, s: 0, ry: 0 };
const pickOf = (R, a) => a[Math.floor(R() * a.length)];
const WALLS = ['#8f3a2a', '#7a3328', '#9a4a38', '#8a8272', '#6d6a64'];
const isRed = (c) => { const [r, g] = rgb(c); return r > g * 1.7; };
const GREENS = ['#2f5233', '#35593a', '#2b4a30', '#3a5f3b'];

// ---------- small shapes in world coordinates ----------
const plate = (g, cx, cz, w, d, ry, y, c, k, ph = 128) => { const T = frameOf({ x: cx, z: cz, ry }); g.quad(WU(T, -w / 2, -d / 2, y), WU(T, w / 2, -d / 2, y), WU(T, w / 2, d / 2, y), WU(T, -w / 2, d / 2, y), [0, 1, 0], c, k, ph); };
const along = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az) || 1e-6; return { L, ry: Math.atan2(-(bz - az), bx - ax), mx: (ax + bx) / 2, mz: (az + bz) / 2 }; };
// a flat strip from a to b, `wid` across
const strip = (g, ax, az, bx, bz, wid, y, c, k, ph) => { const s = along(ax, az, bx, bz); plate(g, s.mx, s.mz, s.L, wid, s.ry, y, c, k, ph); };
// a thin box from a to b
const bar = (g, ax, az, bx, bz, y0, wid, h, c, k, ph = 0, o = {}) => { const s = along(ax, az, bx, bz); box(g, frameOf({ x: s.mx, z: s.mz, ry: s.ry }), 0, 0, y0, s.L, wid, h, c, k, ph, o); };
// wound so each face (and its normal) looks outward (it was inside out until the recheck: bin roofs did not show from above, windbreak cones were lit from within)
const cone = (g, cx, cz, y0, r, h, c, k, ph, n = 8) => {
  const p = (i) => [cx + Math.cos((i / n) * TAU) * r, y0, cz + Math.sin((i / n) * TAU) * r], apex = [cx, y0 + h, cz];
  for (let i = 0; i < n; i++) g.tri3(p(i + 1), p(i), apex, c, k, ph);
};
// a three-sided post (12 vertices): enough to read as a post from any side
const post3 = (g, x, z, h, r, c, k, ph) => { const p = (i) => [x + Math.cos((i / 3) * TAU + 0.5) * r, 0, z + Math.sin((i / 3) * TAU + 0.5) * r]; for (let i = 0; i < 3; i++) { const a = p(i), b = p((i + 1) % 3), am = ((i + 0.5) / 3) * TAU + 0.5; g.quad(a, b, [b[0], h, b[2]], [a[0], h, a[2]], [Math.cos(am), 0, Math.sin(am)], c, k, ph); } };
// the faces of a ring round a cylinder of n sides (the outside only: a hoop, a band)
const hoop = (g, cx, cz, y0, r, h, c, k, ph, n = 10) => {
  const p = (i, y) => [cx + Math.cos((i / n) * TAU) * r, y, cz + Math.sin((i / n) * TAU) * r];
  for (let i = 0; i < n; i++) { const am = ((i + 0.5) / n) * TAU; g.quad(p(i, y0), p(i + 1, y0), p(i + 1, y0 + h), p(i, y0 + h), [Math.cos(am), 0, Math.sin(am)], c, k, ph); }
};
// a dome: latitude rings, smooth normals
const dome = (g, cx, cz, y0, r, ry, c, k, ph, n = 10) => {
  const lat = [0, 0.5, 0.87, 1].map((s) => ({ rr: Math.sqrt(Math.max(0, 1 - s * s)) * r, y: y0 + s * ry, s })), pt = (a, i) => [cx + Math.cos((i / n) * TAU) * a.rr, a.y, cz + Math.sin((i / n) * TAU) * a.rr];
  const nv = (a, i) => { const x = Math.cos((i / n) * TAU) * a.rr / r, z = Math.sin((i / n) * TAU) * a.rr / r, y = a.s * r / ry, L = Math.hypot(x, y, z) || 1; return [x / L, y / L, z / L]; };
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) {
    const a = lat[j], b = lat[j + 1], q = [[a, i], [a, i + 1], [b, i + 1], [b, i]].map(([l, ii]) => g.vert(...pt(l, ii), ...nv(l, ii), c, k, ph));
    g.idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
  }
};
// the cone-and-tiers conifer of a windbreak
function conifer(g, x, z, s, R) {
  const ph = Math.floor(R() * 255), c = pickOf(R, GREENS);
  box(g, T0, x, z, 0, 0.35, 0.35, 1.2 * s, rgb('#4a3a2c'), 14, ph, { noTop: true });
  for (let i = 0; i < 3; i++) cone(g, x, z, (0.7 + i * 2.3) * s, (2.1 - i * 0.55) * s, 3.6 * s, rgb(shade(c, 0.9 + i * 0.1)), 8, ph, 8);
}

// ---------- barns ----------
function barnDetail(g, b, rec) {
  const T = frameOf(b), { w, d, h } = b, m = b.model, paint = rec.paint || '#8f3a2a', red = isRed(paint), wallH = h - 3.2, M = { cu: 0, cv: 0, y0: 0, w, d, h: wallH };
  const R = mulberry(h32(b.building_id + '#r9barn')), ph = Math.floor(R() * 255);
  const lite = rgb(red ? shade(paint, 1.0) : mix(paint, '#ffffff', 0.08)), dark = rgb(shade(paint, 0.74)), white = rgb('#f2efe8');
  const rise = m === 'gambrel' ? 2.2 : m === 'shed' ? 1.6 : 3.0;
  const gabled = m !== 'shed';
  // --- walls: board-and-batten (vertical battens), slats on a crib, ribs on a steel shed ---
  if (m === 'crib') {
    for (const face of ['l', 'r']) for (let y = 0.5; y < wallH - 0.3; y += 0.55) patch(g, T, M, face, 0, y, d - 0.8, 0.09, 0.04, dark, 14, ph);
    for (let y = 0.5; y < wallH - 0.3; y += 0.55) patch(g, T, M, 'f', 0, y, w - 0.8, 0.09, 0.04, dark, 14, ph);
  } else {
    const step = m === 'shed' ? 1.0 : 0.9, col = m === 'shed' ? rgb(mix(paint, '#ffffff', 0.12)) : dark, k = m === 'shed' ? 12 : 14;
    for (const [face, L] of [['f', w], ['b', w], ['l', d], ['r', d]]) {
      const n = Math.floor((L - 0.6) / step);
      for (let i = 0; i <= n; i++) {
        const u = -(L - 0.6) / 2 + (i * (L - 0.6)) / Math.max(1, n);
        patch(g, T, M, face, u, 0.3, 0.1, wallH - 0.35, 0.04, col, k, ph);
      }
    }
  }
  // --- roof: ribs up the slope and a ridge cap (tin) ---
  const rc = m === 'shed' ? '#7a7d80' : '#6a6d70', rib = rgb(mix(rc, '#ffffff', 0.22)), y0 = wallH, ov = 0.3;
  // a gambrel's true profile on Balanced and High (the builder's own roof, which Light draws, is a low gable that this one encloses):
  // a steep lower slope to a knee, a shallow upper one to the ridge. `prof` is the half section, eave to ridge, [u, height above the wall]
  const W0 = w / 2 + ov, prof = m === 'gambrel' ? [[W0, 0], [W0 * 0.62, Math.min(4.6, w * 0.21)], [0, Math.min(6.3, w * 0.29)]] : [[W0, 0], [0, rise]];
  const top = prof[prof.length - 1][1], htAt = (u) => { const a = Math.abs(u); for (let i = 1; i < prof.length; i++) { const [ua, ya] = prof[i - 1], [ub, yb] = prof[i]; if (a >= ub) return ya + ((yb - ya) * (ua - a)) / (ua - ub || 1); } return top; };
  if (gabled) {
    const W = W0, D = d / 2 + ov;
    if (m === 'gambrel') for (const sd of [-1, 1]) for (let i = 1; i < prof.length; i++) { // the roof's own faces
      const [ua, ya] = prof[i - 1], [ub, yb] = prof[i], nu = (yb - ya), ny = (ua - ub), L = Math.hypot(nu, ny), N = NU(T, sd * nu / L, 0); N[1] = ny / L;
      g.quad(WU(T, sd * ua, -D, y0 + ya), WU(T, sd * ua, D, y0 + ya), WU(T, sd * ub, D, y0 + yb), WU(T, sd * ub, -D, y0 + yb), N, rgb(rc), 12, ph);
    }
    for (const sd of [-1, 1]) for (let v = -D + 0.7; v < D - 0.3; v += 1.4) for (let i = 1; i < prof.length; i++) { const [ua, ya] = prof[i - 1], [ub, yb] = prof[i]; g.quad(WU(T, sd * ua, v - 0.05, y0 + ya + 0.05), WU(T, sd * ua, v + 0.05, y0 + ya + 0.05), WU(T, sd * ub, v + 0.05, y0 + yb + 0.05), WU(T, sd * ub, v - 0.05, y0 + yb + 0.05), [0, 1, 0], rib, 12, ph); }
    box(g, T, 0, 0, y0 + top - 0.04, 0.5, d + 0.7, 0.2, rgb(shade(rc, 0.8)), 12, ph);
  } else {
    const W = w / 2 + ov, D = d / 2 + ov;
    for (let u = -W + 0.7; u < W - 0.3; u += 1.3) g.quad(WU(T, u - 0.05, -D, y0 + 0.05), WU(T, u + 0.05, -D, y0 + 0.05), WU(T, u + 0.05, D, y0 + rise + 0.05), WU(T, u - 0.05, D, y0 + rise + 0.05), [0, 1, 0], rib, 12, ph);
  }
  // --- gable ends: the kit's roof-coloured rake triangles stand 0.3 m proud of the wall, so the barn's own boards go on them ---
  if (gabled) {
    const Wd = w / 2 + 0.3, fz = d / 2 + 0.33, hl = rgb(red ? '#f2efe8' : shade(paint, 0.6));
    for (const sd of [-1, 1]) {
      const ring = [...prof.map(([u, y]) => [u * Wd / W0, y]), ...prof.slice(0, -1).reverse().map(([u, y]) => [-u * Wd / W0, y])]; // the end's outline, eave round to eave
      for (let i = 0; i < ring.length - 1; i++) g.tri(WU(T, 0, sd * fz, y0), WU(T, ring[i][0], sd * fz, y0 + ring[i][1]), WU(T, ring[i + 1][0], sd * fz, y0 + ring[i + 1][1]), NU(T, 0, sd), rgb(paint), 14, ph);
      for (let u = -Wd + 0.8; u < Wd - 0.5; u += 0.9) { const ht = htAt(u * W0 / Wd) - 0.15; if (ht > 0.2) g.quad(WU(T, u - 0.05, sd * (fz + 0.03), y0), WU(T, u + 0.05, sd * (fz + 0.03), y0), WU(T, u + 0.05, sd * (fz + 0.03), y0 + ht), WU(T, u - 0.05, sd * (fz + 0.03), y0 + ht), NU(T, 0, sd), dark, 14, ph); }
      if (red) for (const s2 of [-1, 1]) for (let i = 1; i < prof.length; i++) { // the white rake trim along the end's outline
        const [ua, ya] = prof[i - 1], [ub, yb] = prof[i], k = Wd / W0;
        g.quad(WU(T, s2 * ua * k, sd * (fz + 0.05), y0 + ya), WU(T, s2 * (ua * k - 0.35), sd * (fz + 0.05), y0 + ya - 0.0), WU(T, s2 * Math.max(0, ub * k - 0.35), sd * (fz + 0.05), y0 + yb - 0.3), WU(T, s2 * ub * k, sd * (fz + 0.05), y0 + yb), NU(T, 0, sd), hl, 0, 128);
      }
    }
  }
  // --- big sliding doors on the front, on a track ---
  const dw = Math.min(5.8, w * 0.3), dh = Math.min(4.4, wallH - 1.0), frame = red ? white : rgb(shade(paint, 0.6));
  patch(g, T, M, 'f', 0, 0, dw + 0.5, dh + 0.3, 0.07, frame, 0, 128);
  for (const s of [-1, 1]) {
    patch(g, T, M, 'f', s * dw / 4, 0.05, dw / 2 - 0.1, dh - 0.1, 0.09, rgb(shade(paint, 0.66)), 14, ph);
    for (const y of [0.05, dh - 0.2]) patch(g, T, M, 'f', s * dw / 4, y, dw / 2 - 0.1, 0.14, 0.11, frame, 0, 128);
    const ux = s * dw / 4, hw = dw / 4 - 0.05, a = WU(T, ux - hw, -d / 2 - 0.12, 0.15), c2 = WU(T, ux + hw, -d / 2 - 0.12, dh - 0.15); // the Z brace of a leaf
    g.quad(a, [a[0], a[1] + 0.14, a[2]], [c2[0], c2[1] + 0.14, c2[2]], c2, NU(T, 0, -1), frame, 0, 128);
  }
  box(g, T, 0, -d / 2 - 0.2, dh + 0.3, dw + 1.4, 0.12, 0.14, rgb('#55595d'), 12, 0); // the track
  // --- hay hood and loft door on a gambrel ---
  if (m === 'gambrel') {
    const fz = -(d / 2 + 0.33), hy = wallH + top - 2.6, q = (u0, u1, ya, yb, off, c, k) => g.quad(WU(T, u0, fz - off, ya), WU(T, u1, fz - off, ya), WU(T, u1, fz - off, yb), WU(T, u0, fz - off, yb), NU(T, 0, -1), c, k, 128);
    q(-0.85, 0.85, hy, hy + 1.45, 0.1, frame, 0); q(-0.6, 0.6, hy + 0.1, hy + 1.3, 0.12, rgb('#1d1a18'), 14); // the loft door
    box(g, T, 0, fz - 0.9, hy + 1.5, 0.12, 1.5, 0.12, rgb('#55595d'), 12, 0); // the hood's beam
    gableRoof(g, T, 0, fz - 0.8, hy + 1.55, 2.0, 1.7, 0.6, rgb('#6a6d70'), 12, ph, { ridge: 'v', endC: rgb(paint), endK: 12, ov: 0.1 });
    for (const s of [-1, 1]) box(g, T, s * 0.85, fz - 1.4, hy + 0.5, 0.08, 0.08, 1.05, frame, 0, 0); // posts
  }
  // --- a red barn's white trim: corner boards, eave band ---
  if (red) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, T, sx * w / 2, sz * d / 2, 0, 0.3, 0.3, wallH, white, 0, 128, { noTop: true });
    for (const face of ['l', 'r']) patch(g, T, M, face, 0, wallH - 0.28, d, 0.26, 0.06, white, 0, 128);
    patch(g, T, M, 'f', 0, 0, w, 0.3, 0.06, white, 0, 128);
  }
}

// ---------- silos ----------
function siloDetail(g, b, rec) {
  const T = frameOf(b), r = Math.min(b.w, b.d) / 2, h = b.h, paint = rec.paint || '#cfc9bd', blue = paint === '#1f3b6a', steel = paint === '#9aa0a5';
  const R = mulberry(h32(b.building_id + '#r9silo')), ph = Math.floor(R() * 255), [cx, , cz] = WU(T, 0, 0, 0), n = 10;
  const band = rgb(blue ? '#162c52' : steel ? mix(paint, '#ffffff', 0.25) : shade(paint, 0.78)), step = steel ? 2.4 : 1.55;
  for (let y = 1.1; y < h - 1.0; y += step) hoop(g, cx, cz, y, r + 0.07, 0.14, band, 12, ph, n);
  if (blue) { hoop(g, cx, cz, h - 1.6, r + 0.09, 0.45, rgb('#c9ccce'), 12, ph, n); hoop(g, cx, cz, 0.25, r + 0.09, 0.4, rgb('#c9ccce'), 12, ph, n); }
  dome(g, cx, cz, h, r + 0.22, 2.7, rgb(blue ? '#1b3558' : '#9aa0a5'), 12, ph, n);
  const a = R() * TAU, lx = cx + Math.cos(a) * (r + 0.2), lz = cz + Math.sin(a) * (r + 0.2); // the ladder and the cap's hatch
  box(g, T0, lx, lz, 0, 0.14, 0.14, h + 1.4, rgb('#4a4f54'), 12, 0);
  box(g, T0, cx, cz, h + 2.5, 0.6, 0.6, 0.35, rgb('#6b6f74'), 12, 0);
}

// ---------- the plan's geometry for a chunk: buildings, roads ----------
const obbOf = (b) => ({ x: b.x, z: b.z, c: Math.cos(b.ry), s: Math.sin(b.ry), hw: b.w / 2, hd: b.d / 2 });
const inObb = (o, x, z, pad) => { const dx = x - o.x, dz = z - o.z, u = dx * o.c - dz * o.s, v = dx * o.s + dz * o.c; return Math.abs(u) < o.hw + pad && Math.abs(v) < o.hd + pad; };
const FARM = new Set(['farmhouse', 'barn', 'silo', 'rural_house', 'mobile_home', 'pad']);
// the distance from (x, z) to the nearest road's paved edge, looking at the 3 x 3 cells round it; `skip` is a road index to leave out
function roadGap(I, x, z, skip = -1) {
  let best = 1e9; const cx = Math.floor(x / CH), cz = Math.floor(z / CH);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of I.cell.get((cx + i) + '_' + (cz + j)) || []) {
    if (s.i === skip) continue;
    const dx = s.bx - s.ax, dz = s.bz - s.az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / L2));
    const dd = Math.hypot(s.ax + dx * t - x, s.az + dz * t - z) - I.roads[s.i].half_width; if (dd < best) best = dd;
  }
  return best;
}
function nearestRoad(I, x, z, ids) { // { px, pz, tx, tz, hw }: the nearest point of the roads (by street id), and its direction
  let best = null, bd = 1e18;
  for (const r of I.roads) {
    if (ids && !ids.has(r.street_id)) continue;
    for (let k = 1; k < r.pts.length; k++) {
      const a = r.pts[k - 1], c = r.pts[k], dx = c[0] - a[0], dz = c[1] - a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2)), px = a[0] + dx * t, pz = a[1] + dz * t, d2 = (px - x) ** 2 + (pz - z) ** 2;
      if (d2 < bd) { bd = d2; const L = Math.sqrt(L2); best = { px, pz, tx: dx / L, tz: dz / L, hw: r.half_width }; }
    }
  }
  return best;
}
// the pieces of a road polyline with arclength, cached per county
const arcs = new WeakMap();
function arcOf(county) {
  let A = arcs.get(county); if (A) return A; A = new Map();
  county.roads.forEach((r, i) => { let s = 0; const segs = []; for (let k = 1; k < r.pts.length; k++) { const a = r.pts[k - 1], c = r.pts[k], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L > 0) segs.push({ ax: a[0], az: a[1], dx: (c[0] - a[0]) / L, dz: (c[1] - a[1]) / L, L, s0: s }); s += L; } A.set(i, segs); });
  arcs.set(county, A); return A;
}

// ---------- a chunk: farmsteads, road sides, field edges ----------
export function chunk(fine, cars, list, cx, cz, county, across = []) {
  const items = list.filter((b) => b.era_kit === 'route9');
  const I = roadIndex(county), x0 = cx * CH, z0 = cz * CH, inChunk = (x, z) => x >= x0 && x < x0 + CH && z >= z0 && z < z0 + CH;
  const all = [...list, ...across], obbs = all.filter((b) => b.w && b.d).map((b) => ({ o: obbOf(b), farm: FARM.has(b.kind) })), placed = [];
  const hit = (x, z, r) => obbs.some((q) => inObb(q.o, x, z, r + 1.2));
  const free = (x, z, r) => !hit(x, z, r) && roadGap(I, x, z) > r + 1.5 && !placed.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + r + 0.8);
  const spot = (x, z, r) => inChunk(x, z) && free(x, z, r);
  const claim = (x, z, r) => placed.push({ x, z, r });
  const g = fine;
  const lanes = []; // a farm lane's mouth on the road and its end at the house: fences and poles stop for it
  if (items.length) farmsteads(g, items, I, spot, claim, hit, inChunk, lanes, free);
  const near = (x, z, r) => all.some((b) => b.w && !FARM.has(b.kind) && Math.hypot(b.x - x, b.z - z) < r); // shops, the church, the hamlet's buildings
  const nearLane = (x, z, r) => lanes.some(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z) < r; });
  roadSides(g, I, county, cx, cz, x0, z0, hit, (x, z, r) => near(x, z, r), nearLane);
  fieldEdges(g, I, county, cx, cz, x0, z0, hit);
}

function groupsOf(items) {
  const houses = items.filter((b) => b.kind === 'farmhouse'), outs = items.filter((b) => b.use === 'outbuilding'), gr = houses.map((h) => ({ h, anchor: h, outs: [] })), lone = [];
  for (const o of outs) {
    let best = null, bd = 90; for (const q of gr) { const d = Math.hypot(q.h.x - o.x, q.h.z - o.z); if (d < bd) { bd = d; best = q; } }
    if (best) { best.outs.push(o); continue; }
    const q = lone.find((l) => Math.hypot(l.anchor.x - o.x, l.anchor.z - o.z) < 45); if (q) q.outs.push(o); else lone.push({ h: null, anchor: o, outs: [o] });
  }
  return [...gr, ...lone];
}

function farmsteads(g, items, I, spot, claim, hit, inChunk, lanes, free) {
  for (const q of groupsOf(items)) {
    const a = q.anchor, R = mulberry(h32(a.building_id + '#r9yard')), T = frameOf(a), loc = (x, z) => [(x - a.x) * T.c - (z - a.z) * T.s, (x - a.x) * T.s + (z - a.z) * T.c];
    const at = (u, v) => { const p = WU(T, u, v, 0); return [p[0], p[2]]; }, w = a.w, d = a.d;
    const lu = (R() < 0.5 ? -1 : 1) * (w / 2 + 3.5); // the side of the house the lane runs along
    if (q.h) { // ---- the farmhouse: lane, yard, mailbox, garden, propane, shade ----
      const [lx, lz] = at(lu, -d / 2 - 1.5), rd = nearestRoad(I, lx, lz, new Set([a.street_id]));
      if (rd && Math.hypot(rd.px - lx, rd.pz - lz) < 220) {
        const nx = -rd.tz, nz = rd.tx, sg = (a.x - rd.px) * nx + (a.z - rd.pz) * nz >= 0 ? 1 : -1, ex = rd.hw + 1.6; // toward the house
        const mx = rd.px + nx * sg * ex, mz = rd.pz + nz * sg * ex, [bx, bz] = at(lu, d / 2 + 2);
        if (Math.hypot(lx - mx, lz - mz) > 3) strip(g, mx, mz, lx, lz, 3.4, 0.125, rgb('#a39784'), 11, 90); lanes.push([mx, mz, lx, lz]);
        for (const [p0, p1] of [[[mx, mz], [lx, lz]], [[lx, lz], [bx, bz]]]) { const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); for (let t = 0; t <= L; t += 3) claim(p0[0] + ((p1[0] - p0[0]) * t) / (L || 1), p0[1] + ((p1[1] - p0[1]) * t) / (L || 1), 2.3); } // the lane is not for trees
        strip(g, lx, lz, bx, bz, 3.4, 0.125, rgb('#a39784'), 11, 90);
        // the mailbox: on the road side of the lane mouth, facing the road
        const mb = { x: rd.px + nx * sg * (rd.hw + 2.6) + rd.tx * 3.2, z: rd.pz + nz * sg * (rd.hw + 2.6) + rd.tz * 3.2 };
        if (inChunk(mb.x, mb.z) && !hit(mb.x, mb.z, 0.5)) {
          const F = frameOf({ x: mb.x, z: mb.z, ry: Math.atan2(-nx * sg, -nz * sg) }), col = pickOf(R, ['#1d1f21', '#2b2d30', '#c9ccce', '#7a2e2e']);
          box(g, F, 0, 0, 0, 0.1, 0.1, 1.1, rgb('#6e5d4a'), 14, 0); box(g, F, 0, 0, 1.1, 0.3, 0.55, 0.28, rgb(col), 12, 0, { topC: rgb(col) }); box(g, F, 0.2, 0.1, 1.25, 0.03, 0.03, 0.2, rgb('#b33b2e'), 0, 0);
        }
      }
      // a shade tree or two at the sides of the house (the builder's own yard trees stay)
      const ns = 1 + (R() < 0.5 ? 1 : 0);
      for (let k = 0; k < ns; k++) {
        const sd = k ? -Math.sign(lu) : Math.sign(lu) * -1, u = sd * (w / 2 + 6 + R() * 3), v = d / 2 - 1 + R() * 6, [x, z] = at(u, v);
        if (spot(x, z, 3.2)) { claim(x, z, 3.2); const ph = Math.floor(R() * 255); lobedTree(g, T0, x, z, 1.15 + R() * 0.4, 1, LAB_LEAF[ph % LAB_LEAF.length], ph); }
      }
      // propane tank on the side away from the lane
      { const [x, z] = at(-Math.sign(lu) * (w / 2 + 3.2), d / 2 - 2); if (R() < 0.75 && spot(x, z, 1.6)) { claim(x, z, 1.6); box(g, frameOf({ x, z, ry: a.ry }), 0, 0, 0.45, 3.4, 1.2, 1.1, rgb('#e8e6de'), 12, 0, { topC: rgb('#e8e6de') }); box(g, frameOf({ x, z, ry: a.ry }), 0, 0, 0.1, 0.2, 0.9, 0.4, rgb('#55595d'), 12, 0); } }
      // a vegetable garden behind the house
      for (let t = 0; t < 12 && R() < 0.8; t++) {
        const [x, z] = at((R() < 0.5 ? -1 : 1) * (w / 2 + 6 + R() * 8), d / 2 + 3 + R() * 9); if (!spot(x, z, 5.2)) continue;
        claim(x, z, 5.2); plate(g, x, z, 7, 4.8, a.ry, 0.12, rgb('#5b4733'), 11, 40);
        for (let r = 0; r < 4; r++) plate(g, ...at2(T, x, z, 0, -1.8 + r * 1.2), 6.2, 0.45, a.ry, 0.135, rgb(pickOf(R, ['#5f8a3a', '#6e9a45', '#7a8a40'])), 4, 60 + r * 20);
        break;
      }
    }
    // ---- the windbreak: an L of conifers on the north and west sides, behind the house, 8 to 14 trees ----
    if (q.h) {
    const hull = [q.h, ...q.outs].reduce((H, b) => ({ x0: Math.min(H.x0, b.x - Math.max(b.w, b.d) / 2), x1: Math.max(H.x1, b.x + Math.max(b.w, b.d) / 2), z0: Math.min(H.z0, b.z - Math.max(b.w, b.d) / 2), z1: Math.max(H.z1, b.z + Math.max(b.w, b.d) / 2) }), { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 });
    const n = 8 + Math.floor(R() * 7), nN = Math.round(n * 0.6), off = 16 + R() * 5, sp = 5.6 + R() * 1.2, hx = (hull.x0 + hull.x1) / 2;
    const rowN = Math.min(sp * nN, 80), rowW = Math.min(sp * (n - nN), 60), nz = hull.z0 - off, wx = hull.x0 - off;
    for (let i = 0; i < nN; i++) { const x = hx - rowN / 2 + (i + 0.5) * (rowN / nN) + (R() - 0.5), z = nz + (R() - 0.5) * 1.4; if (spot(x, z, 2.2)) { claim(x, z, 2.2); conifer(g, x, z, 1 + R() * 0.35, R); } }
    for (let i = 0; i < n - nN; i++) { const x = wx + (R() - 0.5) * 1.4, z = nz + 1.5 + (i + 0.5) * (rowW / (n - nN)) + (R() - 0.5), s = 1 + R() * 0.35; if (spot(x, z, 2.2)) { claim(x, z, 2.2); conifer(g, x, z, s, R); } }
    }
    if (!q.outs.length) continue;
    // ---- the yard between the house and its nearest outbuilding ----
    const oc = q.outs.map((o) => { const c = Math.cos(o.ry - a.ry), s = Math.sin(o.ry - a.ry), [u, v] = loc(o.x, o.z), hw = Math.abs(o.w / 2 * c) + Math.abs(o.d / 2 * s), hd = Math.abs(o.w / 2 * s) + Math.abs(o.d / 2 * c); return { u, v, hw, hd }; });
        let yard = null;
    if (q.h) {
      const front = Math.min(...oc.filter((e, i) => q.outs[i].kind === 'barn').map((e) => e.v - e.hd), 60);
      let uL = -w / 2 - 6, uR = w / 2 + 6; for (const [i, e] of oc.entries()) if (q.outs[i].kind === 'barn') { uL = Math.min(uL, e.u - e.hw * 0.5); uR = Math.max(uR, e.u + e.hw * 0.5); }
      const vA = d / 2 + 2.5;
      for (const [ul, ur] of [[Math.max(uL, -34), Math.min(uR, 34)], [-w / 2 - 6, w / 2 + 6]]) {
        const clear = (v0, v1) => { for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) { const [x, z] = at(ul + ((ur - ul) * i) / 6, v0 + ((v1 - v0) * j) / 4); if (hit(x, z, 0.5) || roadGap(I, x, z) < 1.5) return false; } return true; };
        let vB = front - 2; while (vB - vA > 6 && !clear(vA, vB)) vB -= 2;
        if (vB - vA >= 6 && ur - ul >= 10 && clear(vA, vB)) { yard = { uL: ul, uR: ur, vA, vB, cu: (ul + ur) / 2, cv: (vA + vB) / 2 }; break; }
      }
    }
    if (yard) {
      const [x, z] = at(yard.cu, yard.cv); plate(g, x, z, yard.uR - yard.uL, yard.vB - yard.vA, a.ry, 0.115, rgb(mix('#9a8e7c', '#8f8570', R() * 0.5)), 11, 70);
      for (const s of [-1, 1]) { const [px, pz] = at(yard.cu + s * 1.4, yard.vA), [qx, qz] = at(yard.cu + s * 1.4, yard.vB); strip(g, px, pz, qx, qz, 0.55, 0.125, rgb('#7d7262'), 11, 60); } // wheel ruts
      // the yard light: a pole at the yard's edge, the lamp head glows at night
      const lsg = q.h ? -Math.sign(lu) : 1, cand = [[lsg * (w / 2 + 5), yard.vA + 3], [yard.cu, yard.vB - 3], [yard.uL + 2, yard.vA + 3], [yard.uR - 2, yard.vB - 2]].filter(([u]) => u > yard.uL + 0.5 && u < yard.uR - 0.5).map(([u, v]) => at(u, v)), lp = cand.find(([x, z]) => spot(x, z, 0.6)), [lx, lz] = lp || [0, 0];
      if (lp) { claim(lx, lz, 0.6); cyl(g, T0, lx, lz, 0, 0.1, 6.2, rgb('#6e5d4a'), 14, 0, 6); box(g, T0, lx, lz, 6.0, 0.9, 0.1, 0.1, rgb('#3a3d40'), 12, 0); box(g, T0, lx, lz, 5.85, 0.5, 0.3, 0.16, rgb('#ffe3b0'), 13, 0); }
    }
    // ---- grain bins (2 to 4), a steel machine shed, a corn crib: placed round the yard from the farmstead's stream ----
    const cu = yard ? yard.cu : oc[0].u, cv = yard ? yard.cv : oc[0].v, nb = 2 + Math.floor(R() * 3), wantShed = R() < 0.4, wantCrib = R() < 0.3;
    const tryPlace = (r, around, tries = 40) => { for (let t = 0; t < tries; t++) { const u = cu + (R() - 0.5) * 2 * around, v = cv + (R() - 0.5) * 2 * around * 0.8, [x, z] = at(u, v); if (spot(x, z, r)) return [x, z, u, v]; } return null; };
    const bs = tryPlace(3.4, 38);
    if (bs && !(q.h === null && R() < 0.5)) {
      const dirU = R() < 0.5 ? 1 : -1, bph = Math.floor(R() * 255);
      for (let k = 0; k < nb; k++) {
        const [x, z] = k ? at(bs[2] + dirU * k * 7.4, bs[3]) : [bs[0], bs[1]]; if (k && !spot(x, z, 3.2)) break;
        claim(x, z, 3.2); const tone = rgb(mix('#c9ccce', '#aeb2b5', R() * 0.5));
        cyl(g, T0, x, z, 0, 2.9, 0.3, rgb('#b7b2a8'), 6, bph, 12); cyl(g, T0, x, z, 0.3, 2.3, 6.5, tone, 12, bph, 12, tone); cone(g, x, z, 6.8, 2.5, 2.3, rgb('#b8bcc0'), 12, bph, 12);
        for (const y of [1.8, 3.4, 5.0]) hoop(g, x, z, y, 2.36, 0.1, rgb('#9aa0a5'), 12, bph, 12);
        box(g, T0, x + 2.45, z, 0, 0.12, 0.12, 8.6, rgb('#4a4f54'), 12, 0);
      }
    }
    if (wantShed) { const p = tryPlace(14, 36); if (p) {
      claim(p[0], p[1], 14); const F = frameOf({ x: p[0], z: p[1], ry: a.ry }), wc = rgb(pickOf(R, ['#d9dcdc', '#f2efe8', '#c9ccce'])), rc = rgb(pickOf(R, ['#3d5a45', '#8a3a2a', '#4a4f54'])), W = 11, D = 18, ph = Math.floor(R() * 255);
      box(g, F, 0, 0, 0, W, D, 4.4, wc, 12, ph, { noTop: true }); shedRoof(g, F, 0, 0, 4.4, W, D, 1.3, rc, 12, ph, true, 0.3);
      patch(g, F, { cu: 0, cv: 0, y0: 0, w: W, d: D, h: 4.4 }, 'f', 0, 0, 7.4, 3.9, 0.06, rgb('#6f7478'), 12, ph);
      for (let u = -W / 2 + 0.8; u < W / 2 - 0.5; u += 1.1) patch(g, F, { cu: 0, cv: 0, y0: 0, w: W, d: D, h: 4.4 }, 'f', u, 3.95, 0.08, 0.45, 0.05, rgb(shade('#d9dcdc', 0.8)), 12, ph);
    } }
    if (wantCrib) { const p = tryPlace(8, 34); if (p) {
      claim(p[0], p[1], 8); const F = frameOf({ x: p[0], z: p[1], ry: a.ry }), ph = Math.floor(R() * 255), M = { cu: 0, cv: 0, y0: 0, w: 3.4, d: 12, h: 4.2 };
      box(g, F, 0, 0, 0, 3.4, 12, 4.2, rgb('#a08a6a'), 14, ph, { noTop: true }); gableRoof(g, F, 0, 0, 4.2, 3.4, 12, 1.4, rgb('#7c8186'), 12, ph, { ridge: 'v', endC: rgb('#a08a6a'), endK: 14, ov: 0.3 });
      for (const face of ['l', 'r']) for (let y = 0.4; y < 4.0; y += 0.4) patch(g, F, M, face, 0, y, 11.4, 0.08, 0.04, rgb('#5f4d38'), 14, ph);
    } }
    farmLife(g, q, free, claim, hit, I, inChunk);
  }
}

// ---------- round bales, a paddock against the barn, a farm pond (after the recheck, fidelity-3-recheck.md) ----------
// Their own stream (so nothing placed above moves), placed after everything else, kept out of buildings, roads and each other by `spot`.
const BALE = ['#b9a66b', '#a8996a', '#9d8f6a', '#c2ae74'];
// a round bale lying on its side: centre (x, z), its axis at angle `ang` in the ground plane, radius r, length L
function bale(g, x, z, ang, r, L, c, ph) {
  const n = 10, ax = Math.cos(ang), az = Math.sin(ang), px = -az, pz = ax, end = rgb(shade(c, 0.86)), cc = rgb(c);
  const pt = (i, s) => { const t = (i / n) * TAU, cr = Math.cos(t) * r, sr = Math.sin(t) * r; return [x + px * cr + ax * s, r + sr, z + pz * cr + az * s]; };
  for (let i = 0; i < n; i++) { const tm = ((i + 0.5) / n) * TAU; g.quad(pt(i, -L / 2), pt(i + 1, -L / 2), pt(i + 1, L / 2), pt(i, L / 2), [px * Math.cos(tm), Math.sin(tm), pz * Math.cos(tm)], cc, 4, ph); }
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) g.tri([x + ax * s * L / 2, r, z + az * s * L / 2], pt(i, s * L / 2), pt(i + 1, s * L / 2), [ax * s, 0, az * s], end, 11, ph);
}
// `free` is `spot` without the chunk test: a farmstead's own things go with its barn, built by the chunk that holds the barn's centre
function farmLife(g, q, free, claim, hit, I, inChunk) {
  const barn = q.outs.find((o) => o.kind === 'barn'); if (!barn || !inChunk(barn.x, barn.z)) return;
  const spot = free, R = mulberry(h32(barn.building_id + '#r9life')), T = frameOf(barn), at = (u, v) => { const p = WU(T, u, v, 0); return [p[0], p[2]]; }, { w, d } = barn;
  const toHouse = q.h ? (q.h.x - barn.x) * T.c - (q.h.z - barn.z) * T.s : 1, away = toHouse >= 0 ? -1 : 1; // the barn's side away from the house (in u)
  const clear = (u0, u1, v0, v1, pad) => { for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const [x, z] = at(u0 + ((u1 - u0) * i) / 6, v0 + ((v1 - v0) * j) / 6); if (!spot(x, z, pad)) return false; } return true; };
  // a paddock against the barn: on its side away from the house, else behind it; board fence on the three sides the barn does not close,
  // trodden ground inside. Each candidate is checked from 3 m off the barn's wall (which `spot` would refuse).
  if (R() < 0.7) {
    const PW = 18 + R() * 10, PD = Math.min(d - 2, 22 + R() * 10), cv = (R() - 0.5) * 4, bk = R() < 0.5 ? 1 : -1, n0 = w / 2 + 0.6, m0 = d / 2 + 0.6;
    const cands = [ // [u0, u1, v0, v1, the edge against the barn ('u' or 'v'), the sample box]
      away > 0 ? [n0, n0 + PW, cv - PD / 2, cv + PD / 2, 'u0', [n0 + 3, n0 + PW, cv - PD / 2, cv + PD / 2]] : [-n0 - PW, -n0, cv - PD / 2, cv + PD / 2, 'u1', [-n0 - PW, -n0 - 3, cv - PD / 2, cv + PD / 2]],
      bk > 0 ? [-w / 2 + 1, w / 2 - 1, m0, m0 + PW, 'v0', [-w / 2 + 1, w / 2 - 1, m0 + 3, m0 + PW]] : [-w / 2 + 1, w / 2 - 1, -m0 - PW, -m0, 'v1', [-w / 2 + 1, w / 2 - 1, -m0 - PW, -m0 - 3]],
    ];
    const c = cands.find((k) => clear(...k[5], 1.2));
    if (c) {
      const [u0, u1, v0, v1, open] = c, white = R() < 0.4, rail = rgb(white ? '#e8e4da' : pickOf(R, ['#8a7b66', '#7a6c58'])), ph = Math.floor(R() * 255);
      for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3; j++) { const [x, z] = at(u0 + ((u1 - u0) * i) / 3, v0 + ((v1 - v0) * j) / 3); claim(x, z, 4); }
      const [mx, mz] = at((u0 + u1) / 2, (v0 + v1) / 2);
      plate(g, mx, mz, u1 - u0, v1 - v0, barn.ry, 0.112, rgb(mix('#7f7a56', '#8a7d62', R())), 11, ph);
      const edges = { u0: [[u0, v0], [u0, v1]], u1: [[u1, v0], [u1, v1]], v0: [[u0, v0], [u1, v0]], v1: [[u0, v1], [u1, v1]] };
      for (const [e, [[a0, b0], [a1, b1]]] of Object.entries(edges)) {
        if (e === open) continue;
        const L = Math.hypot(a1 - a0, b1 - b0), n = Math.max(1, Math.round(L / 2.4));
        for (let k = 0; k <= n; k++) { const [x, z] = at(a0 + ((a1 - a0) * k) / n, b0 + ((b1 - b0) * k) / n); box(g, T0, x, z, 0, 0.14, 0.14, 1.4, rail, 14, ph, { noTop: true }); }
        const [ax, az] = at(a0, b0), [bx, bz] = at(a1, b1);
        for (const y of [0.55, 0.95, 1.3]) bar(g, ax, az, bx, bz, y, 0.05, 0.14, rail, 14, ph);
      }
    }
  }
  // round bales in a line along a wall of the barn (its house side, else its back, else its far side), end to end
  if (R() < 0.75) {
    const n = 3 + Math.floor(R() * 5), r = 0.85, L = 1.5, c = pickOf(R, BALE), ph = Math.floor(R() * 255), off = 2.6;
    const lines = [[-away * (w / 2 + off), null, d], [null, d / 2 + off, w], [null, -(d / 2 + off), w], [away * (w / 2 + off), null, d]]; // fixed u (runs along v) or fixed v (runs along u), and the wall's length
    for (const [fu, fv, len] of lines) {
      const pts = [];
      for (let t = -len / 2 + 2; t < len / 2 - 1 && pts.length < n; t += L + 0.25) { const [x, z] = fu !== null ? at(fu, t) : at(t, fv); if (spot(x, z, 1.1)) pts.push([x, z]); else if (pts.length) break; }
      if (pts.length < 2) continue;
      const ang = fu !== null ? Math.atan2(T.c, T.s) : Math.atan2(-T.s, T.c);
      for (const [x, z] of pts) { claim(x, z, 1.1); bale(g, x, z, ang, r, L, mix(c, '#8f8466', R() * 0.3), ph); }
      break;
    }
  }
  // a farm pond out in the field: an uneven ring of water, a muddy bank, a few trees on one side
  if (q.h && R() < 0.35) {
    for (let t = 0; t < 12; t++) {
      const a = R() * TAU, dist = 70 + R() * 50, rr = 9 + R() * 7, x = q.h.x + Math.cos(a) * dist, z = q.h.z + Math.sin(a) * dist;
      if (!spot(x, z, rr + 5) || hit(x, z, rr + 12)) continue;
      const ok = [0, 1, 2, 3, 4, 5, 6, 7].every((i) => roadGap(I, x + Math.cos(i * TAU / 8) * (rr + 6), z + Math.sin(i * TAU / 8) * (rr + 6)) > 4); if (!ok) continue;
      claim(x, z, rr + 5);
      const n = 16, k = [...Array(n)].map(() => 0.82 + R() * 0.3), P = (i, s) => { const j = i % n, th = (i / n) * TAU; return [x + Math.cos(th) * rr * k[j] * s, z + Math.sin(th) * rr * k[j] * s * 0.8]; };
      const bank = rgb(mix('#7a6a55', '#6e6a4a', R())), water = rgb('#4c6a62'), ph = Math.floor(R() * 255);
      for (let i = 0; i < n; i++) {
        const [a0x, a0z] = P(i, 1), [a1x, a1z] = P(i + 1, 1), [b0x, b0z] = P(i, 1.28), [b1x, b1z] = P(i + 1, 1.28);
        g.quad([a0x, 0.122, a0z], [a1x, 0.122, a1z], [b1x, 0.122, b1z], [b0x, 0.122, b0z], [0, 1, 0], bank, 11, ph);
        g.tri([x, 0.13, z], [a0x, 0.13, a0z], [a1x, 0.13, a1z], [0, 1, 0], water, 9, ph);
      }
      const ta = R() * TAU, nt = 3 + Math.floor(R() * 4);
      for (let i = 0; i < nt; i++) { const th = ta + (i - nt / 2) * 0.35, tx = x + Math.cos(th) * (rr * 1.3 + 9.5), tz = z + Math.sin(th) * (rr * 1.04 + 9.5), tph = Math.floor(R() * 255); if (spot(tx, tz, 3)) { claim(tx, tz, 3); lobedTree(g, T0, tx, tz, 0.9 + R() * 0.4, 1, LAB_LEAF[tph % LAB_LEAF.length], tph); } }
      break;
    }
  }
}
// a point (cx, cz) shifted `dv` along the frame's v axis, `du` along u: returned as [x, z, w, d]-ready args for plate()
function at2(T, cx, cz, du, dv) { return [cx + du * T.c + dv * T.s, cz - du * T.s + dv * T.c]; }

// ---------- fences and a pole line along the roads, from their polylines ----------
const FENCED = new Set(['county', 'section', 'route']);
function roadSides(g, I, county, cx, cz, x0, z0, hit, near, nearLane) {
  const A = arcOf(county), seen = new Set(), inC = (x, z) => x >= x0 && x < x0 + CH && z >= z0 && z < z0 + CH;
  const post = rgb('#6f6151'), pole = rgb('#6e5d4a'), wire = rgb('#777777');
  for (const s of I.cell.get(cx + '_' + cz) || []) {
    const r = I.roads[s.i]; if (seen.has(s.i) || !FENCED.has(r.kind)) continue; seen.add(s.i);
    const hh = h32(r.street_id), poleSide = hh & 1 ? 1 : -1, ph0 = hh % 45;
    for (const sg of A.get(s.i)) {
      const nx = -sg.dz, nz = sg.dx;
      // poles: every 45 m of the road's own length, on one side, with a crossarm
      for (let q = Math.ceil((sg.s0 - ph0) / 45); ph0 + q * 45 < sg.s0 + sg.L; q++) {
        const t = ph0 + q * 45 - sg.s0, off = r.half_width + 3.2, x = sg.ax + sg.dx * t + nx * poleSide * off, z = sg.az + sg.dz * t + nz * poleSide * off;
        if (!inC(x, z) || hit(x, z, 0.6) || roadGap(I, x, z, s.i) < 2.5 || near(x, z, 14) || nearLane(x, z, 2.5)) continue;
        const F = frameOf({ x, z, ry: Math.atan2(-sg.dz, sg.dx) }), ph = h32(r.street_id + q) & 255;
        cyl(g, T0, x, z, 0, 0.14, 9.5, pole, 14, ph, 6); box(g, F, 0, 0, 9.0, 0.1, 2.2, 0.1, pole, 14, ph); box(g, F, 0, 0, 8.4, 0.1, 1.6, 0.1, pole, 14, ph);
      }
      // fences: posts every 3 m on both sides, in runs of about 90 m with gaps, broken where another road crosses or a lot is near
      for (const side of [-1, 1]) {
        const off = r.half_width + 5.6; let run = null;
        const flush = () => { if (run && run.n > 0) for (const y of [0.45, 0.8, 1.1]) bar(g, run.ax, run.az, run.bx, run.bz, y, 0.03, 0.03, wire, 12, 0, { noTop: true }); run = null; };
        for (let q = Math.ceil(sg.s0 / 3); q * 3 < sg.s0 + sg.L; q++) {
          const t = q * 3 - sg.s0, x = sg.ax + sg.dx * t + nx * side * off, z = sg.az + sg.dz * t + nz * side * off;
          const covered = (h32(r.street_id + '|' + side + '|' + Math.floor(q * 3 / 90)) & 15) < 9;
          if (!covered || !inC(x, z) || hit(x, z, 0.5) || roadGap(I, x, z, s.i) < 4 || near(x, z, 22) || nearLane(x, z, 3.2)) { flush(); continue; }
          post3(g, x, z, 1.25, 0.07, post, 14, 0);
          const wx = x - nx * side * 0.08, wz = z - nz * side * 0.08;
          if (run) { run.bx = wx; run.bz = wz; run.n++; } else run = { ax: wx, az: wz, bx: wx, bz: wz, n: 0 };
        }
        flush();
      }
    }
  }
}

// ---------- field edges: a darker grass margin, and on a share of edges a hedgerow of round trees ----------
function fieldEdges(g, I, county, cx, cz, x0, z0, hit) {
  let trees = 0;
  county.fields.forEach((f, fi) => {
    const fx0 = f.x - f.w / 2, fx1 = f.x + f.w / 2, fz0 = f.z - f.d / 2, fz1 = f.z + f.d / 2;
    if (fx1 < x0 || fx0 > x0 + CH || fz1 < z0 || fz0 > z0 + CH) return;
    for (let e = 0; e < 4; e++) {
      const horiz = e < 2, fixed = e === 0 ? fz0 : e === 1 ? fz1 : e === 2 ? fx0 : fx1, lo = horiz ? fx0 : fz0, len = horiz ? f.w : f.d;
      if (fixed < (horiz ? z0 : x0) - 4 || fixed >= (horiz ? z0 : x0) + CH + 4) continue; // the edge's line is in this chunk
      const inward = e === 0 || e === 2 ? 1 : -1, hh = h32('field' + fi + 'e' + e), hedge = hh % 100 < 30, r0 = ((hh >>> 8) % 100) / 100 * 0.5, r1 = Math.min(1, r0 + 0.3 + ((hh >>> 16) % 100) / 250);
      for (let t = Math.max(lo, (horiz ? x0 : z0)); t < Math.min(lo + len, (horiz ? x0 : z0) + CH); t += 10) {
        const m = t + 5, x = horiz ? m : fixed + inward * 0.8, z = horiz ? fixed + inward * 0.8 : m;
        if (!(x >= x0 && x < x0 + CH && z >= z0 && z < z0 + CH) || roadGap(I, x, z) < 3.5 || hit(x, z, 3)) continue;
        const ph = h32(fi + ':' + e + ':' + Math.floor(m / 10)) & 255;
        if (horiz) plate(g, m, fixed + inward * 0.8, 10, 3.2, 0, 0.105, rgb(mix('#5d7c3b', '#6b8a45', (ph & 7) / 14)), 4, ph); else plate(g, fixed + inward * 0.8, m, 3.2, 10, 0, 0.105, rgb(mix('#5d7c3b', '#6b8a45', (ph & 7) / 14)), 4, ph);
        const fr = (m - lo) / len;
        if (hedge && fr >= r0 && fr <= r1 && trees < 14 && ph % 10 < 8) {
          const tx = horiz ? m + ((ph % 7) - 3) : fixed + inward * 2.2, tz = horiz ? fixed + inward * 2.2 : m + ((ph % 7) - 3);
          if (roadGap(I, tx, tz) > 6 && !hit(tx, tz, 3)) { trees++; lobedTree(g, T0, tx, tz, 0.9 + (ph % 5) * 0.08, 1, LAB_LEAF[ph % LAB_LEAF.length], ph); }
        }
      }
    }
  });
}

export default { building(fine, cars, b, rec) { if (b.kind === 'barn') barnDetail(fine, b, rec); else if (b.kind === 'silo') siloDetail(fine, b, rec); }, chunk };
