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
// One side view per kind, nose toward +. L, W: length and width; wb: axles at ± wb; r: wheel radius. body: the outline of the lower body over its
// top, tail to nose, as [along, height] pairs (it is closed down to the sills at 0.3 m). cab: the glasshouse, [tail foot, tail top, front top,
// front foot] along the car, then the height of its foot and its roof. box: the van body behind a truck's cab.
export const SHAPES = {
  sedan: { L: 4.7, W: 1.8, wb: 1.4, r: 0.33, body: [[-2.35, 0.42], [-2.3, 0.86], [-1.5, 0.95], [0.95, 0.93], [2.15, 0.74], [2.35, 0.46]], cab: [-1.75, -1.05, 0.35, 1.15, 0.92, 1.43] },
  compact: { L: 4.1, W: 1.74, wb: 1.25, r: 0.31, body: [[-2.05, 0.42], [-2.0, 0.9], [-1.6, 0.96], [0.9, 0.93], [1.85, 0.76], [2.05, 0.46]], cab: [-1.95, -1.5, 0.25, 1.05, 0.93, 1.48] },
  suv: { L: 4.8, W: 1.92, wb: 1.42, r: 0.38, body: [[-2.4, 0.46], [-2.36, 1.02], [-2.0, 1.08], [0.95, 1.06], [2.15, 0.94], [2.4, 0.52]], cab: [-2.3, -2.02, 0.3, 1.05, 1.05, 1.74] },
  pickup: { L: 5.6, W: 1.98, wb: 1.72, r: 0.39, body: [[-2.8, 0.5], [-2.78, 1.06], [-0.75, 1.06], [1.45, 1.06], [2.6, 0.98], [2.8, 0.54]], cab: [-0.75, -0.62, 0.85, 1.5, 1.05, 1.8], bed: [-2.65, -0.85] },
  van: { L: 5.1, W: 1.96, wb: 1.55, r: 0.35, body: [[-2.55, 0.44], [-2.52, 1.02], [-2.2, 1.06], [1.35, 1.02], [2.35, 0.84], [2.55, 0.5]], cab: [-2.48, -2.3, 0.75, 1.75, 1.02, 1.78] },
  old: { L: 5.1, W: 1.86, wb: 1.5, r: 0.33, body: [[-2.55, 0.44], [-2.52, 0.82], [-1.5, 0.92], [0.75, 0.92], [2.45, 0.82], [2.55, 0.48]], cab: [-1.65, -1.1, 0.25, 0.85, 0.91, 1.41] },
  box: { L: 6.2, W: 2.1, wb: 2.05, r: 0.42, body: [[1.45, 0.55], [1.46, 1.25], [2.0, 1.25], [2.6, 1.25], [3.05, 1.12], [3.1, 0.5]], cab: [1.5, 1.52, 2.15, 2.65, 1.24, 2.1], box: [-3.1, 1.4] },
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
const SILL = 0.3, NOLIT = 200; // a car's glass takes a phase byte of 200 and up, which the night windows never light
// al: the long axis runs along 'v' (nose to the house or street) or 'u' (parallel to the curb); dir: which way the nose points.
// Two forms of one car, the same length, width and height. addCar draws the far one, about 20 triangles (a body, a tapered cabin, a dark
// underside), and notes the car on g.parked, so the chunk can draw the near one (nearCars, below) while the camera is close (fullscale.js).
export function addCar(g, T, cu, cv, al, dir, look, ph) {
  (g.parked || (g.parked = [])).push([T, cu, cv, al, dir, look, ph]);
  const S = SHAPES[look.kind] || SHAPES.sedan, c = rgb(look.c), glass = rgb('#2c3640'), av = al === 'v', hw = S.W / 2, gph = NOLIT + (ph % 56);
  const P = (lo, s, y) => (av ? WU(T, cu + s, cv + dir * lo, y) : WU(T, cu + dir * lo, cv + s, y)), part = (x0, x1, y0, h, col, k, p, o) => { const m = cu + (av ? 0 : (dir * (x0 + x1)) / 2), n = cv + (av ? (dir * (x0 + x1)) / 2 : 0), L = x1 - x0; box(g, T, m, n, y0, av ? S.W : L, av ? L : S.W, h, col, k, p, o); };
  const O = S.body, x0 = O[0][0], x1 = O[O.length - 1][0], [a0, a1, b1, b0, yf, yr] = S.cab;
  part(x0 + 0.05, x1 - 0.05, 0.14, yf - 0.14 - 0.06, c, 12, ph);
  const wf = hw - 0.06, wr = hw - 0.2, N = (lo, s, y) => { const n = av ? NU(T, s, dir * lo) : NU(T, dir * lo, s), L = Math.hypot(lo, s, y) || 1; return [n[0] / L, y / L, n[2] / L]; }, y0 = yf - 0.07;
  g.quad(P(a0, -wf, y0), P(a0, wf, y0), P(a1, wr, yr), P(a1, -wr, yr), N(-(yr - y0), 0, a1 - a0), glass, 7, gph); g.quad(P(b0, -wf, y0), P(b0, wf, y0), P(b1, wr, yr), P(b1, -wr, yr), N(yr - y0, 0, b0 - b1), glass, 7, gph);
  for (const s of [-1, 1]) g.quad(P(a0, s * wf, y0), P(b0, s * wf, y0), P(b1, s * wr, yr), P(a1, s * wr, yr), N(0, s, 0.2), glass, 7, gph);
  g.quad(P(a1, -wr, yr), P(a1, wr, yr), P(b1, wr, yr), P(b1, -wr, yr), [0, 1, 0], c, 12, ph);
  if (S.box) part(S.box[0], S.box[1], 0.6, 2.45, rgb('#eeeeea'), 12, ph, { topC: rgb('#d9d9d4') });
}
// the near form of every car noted on g.parked, as one packed mesh, or null
// eye: the cars within CAR_FULL m of it take the rounded form instead
export const CAR_FULL = 38;
export function nearCars(parked, eye) { const g = new Geo(); for (const c of parked || []) { const w = eye && WU(c[0], c[1], c[2], 0); (w && Math.hypot(w[0] - eye.x, w[2] - eye.z) < CAR_FULL ? putFull : carNear)(g, ...c); } return g.empty ? null : g.pack(); }
// About 120 triangles: a shaped body, a tapered glasshouse with a body-coloured frame, round wheels and lights. Seen from the curb it reads as a
// car; the kinds differ by outline, not by colour.
export function carNear(g, T, cu, cv, al, dir, look, ph) {
  const S = SHAPES[look.kind] || SHAPES.sedan, c = rgb(look.c), glass = rgb('#2c3640'), dark = rgb('#1b1b1d'), av = al === 'v', hw = S.W / 2, gph = NOLIT + (ph % 56);
  const P = (lo, s, y) => (av ? WU(T, cu + s, cv + dir * lo, y) : WU(T, cu + dir * lo, cv + s, y));
  const N = (lo, s, y) => { const n = av ? NU(T, s, dir * lo) : NU(T, dir * lo, s), L = Math.hypot(lo, s, y) || 1; return [n[0] / L, y / L, n[2] / L]; };
  // across the car between two points of its outline (a hood, a lid, a windscreen), w0 and w1 its half-widths there
  const across = (x0, y0, w0, x1, y1, w1, col, k, p) => g.quad(P(x0, -w0, y0), P(x0, w0, y0), P(x1, w1, y1), P(x1, -w1, y1), N(-(y1 - y0), 0, x1 - x0), col, k, p);
  // ---- the lower body: sides down to the sill, and one strip over the top ----
  const O = S.body, n = O.length;
  for (let i = 1; i < n; i++) {
    const [x0, y0] = O[i - 1], [x1, y1] = O[i];
    across(x0, y0, hw, x1, y1, hw, c, 12, ph);
    for (const s of [-1, 1]) g.quad(P(x0, s * hw, SILL), P(x1, s * hw, SILL), P(x1, s * hw, y1), P(x0, s * hw, y0), N(0, s, 0), c, 12, ph);
  }
  g.quad(P(O[0][0], -hw, SILL), P(O[0][0], hw, SILL), P(O[0][0], hw, O[0][1]), P(O[0][0], -hw, O[0][1]), N(-1, 0, 0), dark, 0, 0); // the bumpers, dark
  g.quad(P(O[n - 1][0], -hw, SILL), P(O[n - 1][0], hw, SILL), P(O[n - 1][0], hw, O[n - 1][1]), P(O[n - 1][0], -hw, O[n - 1][1]), N(1, 0, 0), dark, 0, 0);
  // ---- the glasshouse: a tapered frame in the body's colour, its panes a finger proud of it ----
  const [a0, a1, b1, b0, yf, yr] = S.cab, wf = hw - 0.06, wr = hw - 0.2, o = 0.015, at = (t, lo, hi) => lo + (hi - lo) * t;
  across(a0, yf, wf, a1, yr, wr, c, 12, ph); across(b1, yr, wr, b0, yf, wf, c, 12, ph);
  g.quad(P(a1, -wr, yr), P(a1, wr, yr), P(b1, wr, yr), P(b1, -wr, yr), [0, 1, 0], c, 12, ph);
  const pane = (x0, y0, w0, x1, y1, w1, e) => { const t0 = 0.12, t1 = 0.88; across(at(t0, x0, x1) + e * o, at(t0, y0, y1), at(t0, w0, w1) - 0.09, at(t1, x0, x1) + e * o, at(t1, y0, y1), at(t1, w0, w1) - 0.09, glass, 7, gph); };
  pane(a0, yf, wf, a1, yr, wr, -1); pane(b1, yr, wr, b0, yf, wf, 1);
  const post = S.box || S.bed ? null : at(0.52, a1, b1); // the middle pillar; a truck's cab has one side window
  for (const s of [-1, 1]) {
    const ns = N(0, s * (yr - yf), wf - wr);
    g.quad(P(a0, s * wf, yf), P(b0, s * wf, yf), P(b1, s * wr, yr), P(a1, s * wr, yr), ns, c, 12, ph);
    const lo = 0.1, hi = 0.86, y0 = at(lo, yf, yr), y1 = at(hi, yf, yr), w0 = at(lo, wf, wr) + o, w1 = at(hi, wf, wr) + o, t0 = at(lo, a0, a1) + 0.12, t1 = at(hi, a0, a1) + 0.1, f0 = at(lo, b0, b1) - 0.14, f1 = at(hi, b0, b1) - 0.1;
    const side = (x0, x1, x2, x3) => g.quad(P(x0, s * w0, y0), P(x1, s * w0, y0), P(x2, s * w1, y1), P(x3, s * w1, y1), ns, glass, 7, gph);
    if (post == null) side(t0, f0, f1, t1); else { side(t0, post - 0.05, post - 0.05, t1); side(post + 0.05, f0, f1, post + 0.05); }
  }
  // ---- wheels: a dark tyre just proud of the side, with a pale hub; a dark underbody fills in behind them ----
  const tyre = rgb('#141416'), hub = rgb(look.kind === 'box' || look.age === 'old' ? '#8c9094' : '#a9adb2'), tail = S.box ? S.box[0] : O[0][0];
  const disc = (lo, s, r, m, off, col, k) => { const nn = N(0, s, 0), i0 = g.n; for (let i = 0; i < m; i++) { const t = ((i + 0.5) / m) * Math.PI * 2, q = P(lo + Math.cos(t) * r, s * (hw + off), S.r + Math.sin(t) * r); g.vert(q[0], q[1], q[2], nn[0], nn[1], nn[2], col, k, 0); }
    for (let i = 1; i < m - 1; i++) if (s * dir * (av ? 1 : -1) < 0) g.idx.push(i0, i0 + i, i0 + i + 1); else g.idx.push(i0, i0 + i + 1, i0 + i); };
  for (const s of [-1, 1]) for (const e of [-1, 1]) { disc(e * S.wb, s, S.r, 10, 0.012, tyre, 0); disc(e * S.wb, s, S.r * 0.58, 6, 0.024, hub, 0); }
  for (const e of [-1, 1]) { const x = e * S.wb; for (const f of [-1, 1]) g.quad(P(x + f * S.r * 0.8, -hw + 0.02, 0), P(x + f * S.r * 0.8, hw - 0.02, 0), P(x + f * S.r * 0.8, hw - 0.02, 0.36), P(x + f * S.r * 0.8, -hw + 0.02, 0.36), N(f, 0, 0), tyre, 0, 0); }
  for (const s of [-1, 1]) g.quad(P(tail + 0.15, s * (hw - 0.12), 0.16), P(O[n - 1][0] - 0.15, s * (hw - 0.12), 0.16), P(O[n - 1][0] - 0.15, s * (hw - 0.12), 0.36), P(tail + 0.15, s * (hw - 0.12), 0.36), N(0, s, 0), dark, 0, 0);
  // ---- lights: pale at the nose, red at the tail ----
  const lamp = (x, e, s, y, col) => { const w = 0.34, h = 0.13, u = s * (hw - 0.27); g.quad(P(x, u - w / 2, y), P(x, u + w / 2, y), P(x, u + w / 2, y + h), P(x, u - w / 2, y + h), N(e, 0, 0), rgb(col), 0, 0); };
  for (const s of [-1, 1]) { const [xn, yn] = O[n - 2], [xe, ye] = O[n - 1]; lamp(at(0.62, xn, xe) + 0.09, 1, s, at(0.62, yn, ye) - 0.06, '#e9ecec'); lamp((S.box ? S.box[0] : O[0][0]) - 0.02, -1, s, S.box ? 0.62 : at(0.55, O[0][1], O[1][1]), '#8f1d1d'); }
  // ---- what a truck carries ----
  if (S.bed) g.quad(P(S.bed[0], -hw + 0.16, 1.072), P(S.bed[0], hw - 0.16, 1.072), P(S.bed[1], hw - 0.16, 1.072), P(S.bed[1], -hw + 0.16, 1.072), [0, 1, 0], rgb('#1c1d20'), 0, 0); // the bed's floor, in shadow
  if (S.box) { const [x0, x1] = S.box, L = x1 - x0, mid = (x0 + x1) / 2, a = av; box(g, T, a ? cu : cu + dir * mid, a ? cv + dir * mid : cv, 0.6, a ? S.W : L, a ? L : S.W, 2.45, rgb('#eeeeea'), 12, ph, { topC: rgb('#d9d9d4') }); }
}

// a rounded car is worked out once per kind and age, then copied into place: walking picks the nearest cars again every few metres, and shaping
// each one from scratch held up the frame
const FULL = new Map(), PAINTED = '#ff00ff';
function fullForm(look) {
  const id = look.kind + '|' + (look.age === 'old' ? 'old' : 'new'); let f = FULL.get(id);
  if (!f) { const g = new Geo(); carFull(g, { x: 0, z: 0, c: 1, s: 0, ry: 0 }, 0, 0, 'u', 1, { ...look, c: PAINTED }, 0); FULL.set(id, f = g.pack()); }
  return f;
}
function putFull(g, T, cu, cv, al, dir, look, ph) {
  const f = fullForm(look), base = g.n, paint = rgb(look.c), av = al === 'v', turn = (dir > 0) === av, cp = Math.round(paint[0]), cq = Math.round(paint[1]), cr = Math.round(paint[2]);
  for (let i = 0; i < f.n; i++) {
    const a = i * 3, x = dir * f.pos[a], z = f.pos[a + 2], u = cu + (av ? z : x), v = cv + (av ? x : z), nx = (dir * f.nrm[a]) / 127, nz = f.nrm[a + 2] / 127, nu = av ? nz : nx, nv = av ? nx : nz;
    g.pos.push(T.x + u * T.c + v * T.s, f.pos[a + 1], T.z - u * T.s + v * T.c); g.nrm.push(nu * T.c + nv * T.s, f.nrm[a + 1] / 127, -nu * T.s + nv * T.c);
    if (f.col[a] === 255 && f.col[a + 1] === 0 && f.col[a + 2] === 255) g.col.push(cp, cq, cr); else g.col.push(f.col[a], f.col[a + 1], f.col[a + 2]);
    const k = f.pk[i * 2]; g.pk.push(k, k === 7 ? NOLIT + (ph % 56) : k === 12 ? ph : f.pk[i * 2 + 1]);
  }
  for (let i = 0; i < f.idx.length; i += 3) g.idx.push(base + f.idx[i], base + f.idx[i + (turn ? 2 : 1)], base + f.idx[i + (turn ? 1 : 2)]);
  g.n += f.n;
}
// the car right beside you: a lofted body with rounded corners, curved glass, wheels in their arches
export function carFull(g, T, cu, cv, al, dir, look, ph) {
  const S = SHAPES[look.kind] || SHAPES.sedan, c = rgb(look.c), glass = rgb('#2c3640'), dark = rgb('#17181a'), av = al === 'v', hw = S.W / 2, gph = NOLIT + (ph % 56);
  const P = (lo, s, y) => (av ? WU(T, cu + s, cv + dir * lo, y) : WU(T, cu + dir * lo, cv + s, y));
  const N = (lo, s, y) => { const n = av ? NU(T, s, dir * lo) : NU(T, dir * lo, s), L = Math.hypot(lo, s, y) || 1; return [n[0] / L, y / L, n[2] / L]; };
  // a grid of points as one smooth surface; out: a point inside, so faces look away from it
  const surf = (G, col, k, p, inn) => {
    const R = G.length, C = G[0].length, nn = G.map((r) => r.map(() => [0, 0, 0])), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) { const a = G[i][j], b = G[i + 1][j], d = G[i][j + 1], e = G[i + 1][j + 1]; let m = cr(sub(e, a), sub(d, b)); const o = sub(a, [Math.max(-S.L / 2 + .5, Math.min(S.L / 2 - .5, a[0])), 0, inn]); if (m[0] * o[0] + m[1] * o[1] + m[2] * o[2] < 0) m = m.map((v) => -v); for (const [x, y] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) for (let q = 0; q < 3; q++) nn[x][y][q] += m[q]; }
    const V0 = G.map((r, i) => r.map((q, j) => { const w = P(...q), n = N(...nn[i][j]); return [g.vert(w[0], w[1], w[2], n[0], n[1], n[2], c === col ? c : col, k, p), w, n]; }));
    const tri = (a, b, d) => { const m = cr(sub(b[1], a[1]), sub(d[1], a[1])), s = m[0] * (a[2][0] + b[2][0] + d[2][0]) + m[1] * (a[2][1] + b[2][1] + d[2][1]) + m[2] * (a[2][2] + b[2][2] + d[2][2]); if (s >= 0) g.idx.push(a[0], b[0], d[0]); else g.idx.push(a[0], d[0], b[0]); };
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) { tri(V0[i][j], V0[i + 1][j], V0[i + 1][j + 1]); tri(V0[i][j], V0[i + 1][j + 1], V0[i][j + 1]); }
  };
  const O = S.body, n = O.length, x0 = O[0][0], x1 = O[n - 1][0], at = (t, lo, hi) => lo + (hi - lo) * t, ss = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const raw = (x) => { for (let i = 1; i < n; i++) if (x <= O[i][0]) return at((x - O[i - 1][0]) / (O[i][0] - O[i - 1][0] || 1), O[i - 1][1], O[i][1]); return O[n - 1][1]; };
  const top = (x) => { let a = 0; for (let k = -4; k <= 4; k++) a += raw(Math.max(x0 + .03, Math.min(x1 - .03, x + k * .055))); return a / 9; }; // the outline, its corners rounded
  const wid = (x) => { const e = Math.min(x - x0, x1 - x) / .7; return hw * (.80 + .20 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, e), 2.4)))); };
  // ---- body: 16 rounded cross-sections ----
  const st = [0, .03, .1, .2, .3]; const xs = [...st.map((v) => x0 + v), ...Array.from({ length: 8 }, (_, i) => at((i + 1) / 9, x0 + .3, x1 - .3)), ...st.map((v) => x1 - v).reverse()];
  const G = xs.map((x) => { const e = Math.min(x - x0, x1 - x), y = top(x) - .10 * (1 - ss(e / .28)), w = wid(x) - .05 * (1 - ss(e / .12)), lo = .24 + .06 * (1 - ss(e / .5)), half = [[w * .90, lo], [w * .985, lo + .1], [w, lo + (y - lo) * .45], [w * .995, y - .17], [w * .965, y - .07], [w * .9, y - .015], [w * .6, y + .015], [0, y + .025]]; return [...half.map(([s, h]) => [x, s, h]), ...half.slice(0, 7).reverse().map(([s, h]) => [x, -s, h])]; });
  surf(G, c, 12, ph, .5);
  for (const i of [0, G.length - 1]) { const e = i ? 1 : -1, r = G[i], y1 = r[7][2], w = r[2][1]; g.quad(P(r[0][0], -w, .3), P(r[0][0], w, .3), P(r[0][0], w * .95, y1), P(r[0][0], -w * .95, y1), N(e, 0, .15), c, 12, ph);
    g.quad(P(r[0][0] + e * .012, -w * .8, .3), P(r[0][0] + e * .012, w * .8, .3), P(r[0][0] + e * .012, w * .8, .42), P(r[0][0] + e * .012, -w * .8, .42), N(e, 0, 0), dark, 0, 0);
    g.quad(P(r[0][0] + e * .016, -.17, .47), P(r[0][0] + e * .016, .17, .47), P(r[0][0] + e * .016, .17, .6), P(r[0][0] + e * .016, -.17, .6), N(e, 0, 0), rgb('#dfe2e2'), 0, 0); }
  // ---- glasshouse ----
  const [a0, a1, b1, b0, yf, yr] = S.cab, wf = hw - .07, wr = hw - .22, H = yr - yf + .06, yb = yf - .06;
  const cx = [a0, at(.4, a0, a1), at(.75, a0, a1), at(.93, a0, a1), a1 + .08, a1 + .2, at(.35, a1, b1), at(.65, a1, b1), b1 - .2, b1 - .08, at(.93, b0, b1), at(.75, b0, b1), at(.4, b0, b1), b0];
  const hy = (x) => { const u = Math.min(1, (x - a0) / (a1 - a0 || 1)), v = Math.min(1, (b0 - x) / (b0 - b1 || 1)), m = Math.max(0, Math.min(u, v)); return m >= 1 ? 1 + .03 * Math.sin(Math.PI * (x - a1) / (b1 - a1)) : m - .035 * ss((m - .8) / .2); };
  surf(cx.map((x) => { const f = hy(x), y = yb + H * f, w = at(f, wf, wr), half = [[wf, yb], [at(f * .5, wf, wr) + .012 * f, yb + H * f * .5], [w + .004, y - .05 * f], [w * .95, y - .012 * f], [w * .7, y], [0, y + .012 * f]]; return [...half.map(([s, h]) => [x, s, h]), ...half.slice(0, 5).reverse().map(([s, h]) => [x, -s, h])]; }), c, 12, ph, yb);
  const o = .022, pane = (xa, xb, e) => { const F = (t) => { const x = at(t, xa, xb), y = yb + H * hy(x), w = at(hy(x), wf, wr) - .075; return [x + e * o, w, y + o * .7]; }; const rows = [.12, .34, .56, .78, .93].map((t) => { const [x, w, y] = F(t); return [-1, -.5, 0, .5, 1].map((s) => [x + e * .035 * (1 - s * s), s * w, y]); }); surf(rows, glass, 7, gph, yb); };
  pane(a0, a1, -1); pane(b0, b1, 1);
  const post = S.box || S.bed ? null : at(.5, a1, b1);
  for (const s of [-1, 1]) {
    const Y = (t) => yb + H * t, W2 = (t) => s * (at(t, wf, wr) + .026 + .006 * Math.sin(Math.PI * t)), ns = N(0, s, .28), lo = .2, hi = .86, t0 = at(lo, a0, a1) + .13, t1 = at(hi, a0, a1) + .1, f0 = at(lo, b0, b1) - .13, f1 = at(hi, b0, b1) - .1;
    const side = (p, q, r, u) => { surf([[[p, W2(lo), Y(lo)], [at(.5, p, u), W2(.53), Y(.53)], [u, W2(hi), Y(hi)]], [[q, W2(lo), Y(lo)], [at(.5, q, r), W2(.53), Y(.53)], [r, W2(hi), Y(hi)]]], glass, 7, gph, yb); };
    if (post == null) side(t0, f0, f1, t1); else { side(t0, post - .05, post - .05, t1); side(post + .05, f0, f1, post + .05); }
    // door seams, handles, a mirror, a dark sill
    const seam = (x) => { const w = s * (wid(x) + .004), y = top(x); g.quad(P(x - .006, w, .32), P(x + .006, w, .32), P(x + .006, w * .995, y - .16), P(x - .006, w * .995, y - .16), N(0, s, 0), dark, 0, 0); };
    if (!S.box) { for (const x of post == null ? [a1 - .05, b0 - .1] : [a0 + .25, post, b0 - .12]) seam(x); for (const x of post == null ? [a1 + .2] : [post - .32, a0 + .5]) { const y = top(x) - .2, w = s * (wid(x) + .015); g.quad(P(x, w, y), P(x + .17, w, y), P(x + .17, w, y + .03), P(x, w, y + .03), N(0, s, .4), rgb('#b9bcc0'), 12, 0); } }
    const mx = b0 - .28, mw = s * (hw + .02); surf([[[mx + .1, mw, yf + .02], [mx + .1, mw, yf + .13]], [[mx + .04, mw + s * .13, yf + .01], [mx + .04, mw + s * .13, yf + .14]], [[mx - .05, mw + s * .12, yf + .02], [mx - .05, mw + s * .12, yf + .13]]], c, 12, ph, yf);
    g.quad(P(x0 + .5, s * hw * .93, .2), P(x1 - .5, s * hw * .93, .2), P(x1 - .5, s * hw * .955, .28), P(x0 + .5, s * hw * .955, .28), N(0, s, 0), dark, 0, 0);
  }
  // ---- wheels in their arches ----
  const ring = (lo, s, r0, r1, z0, z1, col, k, m = 18) => surf(Array.from({ length: m + 1 }, (_, i) => { const t = i / m * Math.PI * 2; return [[lo + Math.cos(t) * r0, s * z0, S.r + Math.sin(t) * r0], [lo + Math.cos(t) * r1, s * z1, S.r + Math.sin(t) * r1]].map((q) => [q[0], q[1], Math.max(.005, q[2])]); }), col, k, 0, S.r);
  const face = (lo, s, r0, r1, z, col, m, k = 0) => { // a flat ring or disc, its corners shared
    const nn = N(0, s, 0), at2 = (r, t) => { const q = P(lo + Math.cos(t) * r, s * z, Math.max(.005, S.r + Math.sin(t) * r)); return g.vert(q[0], q[1], q[2], nn[0], nn[1], nn[2], col, k, 0); }, turn = s * dir * (av ? 1 : -1) < 0, F = (a, b, c) => (turn ? g.idx.push(a, b, c) : g.idx.push(a, c, b));
    const hub = r0 ? 0 : at2(0, 0); let p0 = 0, p1 = 0; for (let i = 0; i <= m; i++) { const t = (i / m) * Math.PI * 2, a = r0 ? at2(r0, t) : hub, b = at2(r1, t); if (i) { F(p0, p1, b); if (r0) F(p0, b, a); } p0 = a; p1 = b; } };
  const alloy = rgb(look.age === 'old' ? '#85888c' : '#b4b8bd'), tyre = rgb('#161617');
  for (const s of [-1, 1]) for (const e of [-1, 1]) { const x = e * S.wb, w = wid(x);
    face(x, s, 0, S.r * 1.16, w + .004, rgb('#0b0b0c'), 18); ring(x, s, S.r, S.r * .97, w + .005, w + .03, tyre, 0); face(x, s, S.r * .66, S.r * .97, w + .03, tyre, 18); face(x, s, 0, S.r * .66, w + .012, rgb('#26282a'), 12); face(x, s, S.r * .58, S.r * .67, w + .034, alloy, 18, 12); face(x, s, 0, S.r * .14, w + .036, alloy, 7, 12);
    for (let i = 0; i < 5; i++) { const t = i / 5 * 6.28318 + .3, cs = Math.cos(t), sn = Math.sin(t), a = S.r * .1, b = S.r * .6, h = S.r * .085, q = (r, v) => P(x + cs * r - sn * v, s * (w + .034), S.r + sn * r + cs * v); g.quad(q(a, -h), q(b, -h * .8), q(b, h * .8), q(a, h), N(0, s, 0), alloy, 12, 0); } }
  g.quad(P(x0 + .3, -hw * .85, .2), P(x1 - .3, -hw * .85, .2), P(x1 - .3, hw * .85, .2), P(x0 + .3, hw * .85, .2), [0, -1, 0], dark, 0, 0);
  // ---- lights, a grille ----
  for (const s of [-1, 1]) { const w = wid(x1 - .05), yh = top(x1 - .3) - .2, L = (e, xe, wA, wB, ya, h, col, k) => g.quad(P(xe, s * wA, ya), P(xe - e * .10, s * wB, ya + .01), P(xe - e * .13, s * wB * .99, ya + h), P(xe - e * .02, s * wA, ya + h), N(e, s * .25, .2), rgb(col), k, 0);
    L(1, x1 + .02, w * .5, w * 1.03, yh, .13, '#eef2f3', 12); L(-1, (S.box ? S.box[0] : x0) - .02, w * .55, w * 1.03, S.box ? .62 : top(x0 + .3) - .22, .14, '#9c1218', 12); }
  { const y = top(x1 - .3) - .19; g.quad(P(x1 + .014, -.42, y), P(x1 + .014, .42, y), P(x1 + .004, .42, y + .09), P(x1 + .004, -.42, y + .09), N(1, 0, 0), dark, 0, 0); }
  if (S.bed) g.quad(P(S.bed[0], -hw + .16, 1.072), P(S.bed[0], hw - .16, 1.072), P(S.bed[1], hw - .16, 1.072), P(S.bed[1], -hw + .16, 1.072), [0, 1, 0], rgb('#1c1d20'), 0, 0);
  if (S.box) { const [a, b] = S.box, L = b - a, mid = (a + b) / 2; box(g, T, av ? cu : cu + dir * mid, av ? cv + dir * mid : cv, .6, av ? S.W : L, av ? L : S.W, 2.45, rgb('#eeeeea'), 12, ph, { topC: rgb('#d9d9d4') }); }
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

// ---------- lettered signs: shop and place names from the plan's landmarks and the day's organizations, street-name blades from its roads ----------
// Nothing is invented: a building's sign is the name of the landmark that stands here, or else of the organization at its address (the
// same name its records carry), a post sign the name of a scenery landmark with no building, and a blade the name of a road. A building
// with neither gets no sign.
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
// offices, churches, schools and workshops letter their names quietly; shops in colour. One name has one look, so a chain's branches match.
const PLAIN_STYLES = [['#f2efe6', '#2b2f33'], ['#e4e6e4', '#24384a'], ['#2f3a40', '#eceae2'], ['#ece5d4', '#4a3426'], ['#33473c', '#efece0']];
export const shopStyle = (text, look) => { const S = look === 'plain' ? PLAIN_STYLES : SHOP_STYLES; return S[h32(text) % S.length]; };
// what an organization letters on its front: its name without the branch ("Copper Kettle Coffee – Eastgate", "Arepa Parade (Courthouse Square)")
// and without the number that tells two of the same name apart in the data ("Stonebridge Gymnastics 2", but not "Local 77")
export const orgSignText = (name) => {
  const t = (name || '').split(/\s+[–—]\s+/)[0].replace(/\s*\([^)]*\)/g, '').trim();
  return t.replace(/(?<!\b(?:Local|No\.|Route|District))\s+\d$/, '') || null;
};
const STOREFRONT = ['shop', 'strip_bay', 'grocery', 'bank', 'department_store', 'theatre', 'office', 'clinic'], WORKS = ['warehouse', 'bigbox', 'mill', 'garage', 'hangar', 'terminal', 'packing_shed', 'bus_terminal'];
const LAWN_SIGN = ['church', 'school', 'nursing_home', 'assisted_living', 'clinic', 'college', 'hospital', 'shelter', 'jail', 'bunkhouse', 'barn', 'quarry', 'elevator'];
const LOUD = ['shop', 'strip_bay', 'grocery', 'bank', 'department_store', 'theatre', 'bigbox', 'gas_station', 'farmstand'];
// where a building's sign goes, in its own frame, by how the kits draw its front (fs-kits.js buildBuilding): { u, v, y, w, h, lawn }
export function signSpot(b, county) {
  const face = -b.d / 2, wide = (w, most) => { const h = Math.min(w / 8, most); return { w: h * 8, h }; };
  if (b.era_kit === 'growth' && b.kind === 'strip_bay') return { u: 0, v: face - 2.72, y: 4.25, ...wide(b.w * 0.6, 1) }; // on its canopy's panel
  if (LAWN_SIGN.includes(b.kind)) { // a low sign on two posts, beside the walk, where the front yard is deep enough
    const gap = county ? frontGap(county, b) : 0;
    if (gap >= 3.2) return { u: Math.min(3.8, b.w / 2), v: face - Math.min(gap - 1.4, 5), y: 1.5, w: 4.2, h: 0.525, lawn: true };
  }
  if (WORKS.includes(b.kind)) { // above the row of high windows, or between the two loading doors when the wall is too low for that
    if (b.h >= 7.4) return { u: 0, v: face - 0.2, y: (6.05 + b.h) / 2, ...wide(b.w * 0.6, Math.min(1.5, b.h - 6.35)) };
    return { u: -b.w * 0.025, v: face - 0.2, y: 3.5, ...wide(Math.max(2.4, b.w * 0.45 - 5.5), 1) };
  }
  if (STOREFRONT.includes(b.kind) && b.h < 9) return { u: 0, v: face - 0.25, y: b.h - 0.4, ...wide(Math.min(b.w * 0.7, 9), 1.13), board: b.era_kit !== 'pelham' }; // over the kit's blank board
  return { u: 0, v: face - 0.2, y: b.h < 4.6 ? Math.max(2.9, b.h - 0.6) : 3.6, ...wide(Math.min(b.w * 0.5, 9), b.h > 17 ? 0.7 : 1) }; // between the ground floor's windows and the next
}
// every sign of the chunk (cx, cz): { type: 'shop' | 'post' | 'blade', text, look, x, y, z, nx, nz, w, h }. namesOf(b): the names of the
// organizations at a building, or null while they are not loaded (then only landmarks are lettered)
export function planSigns(cx, cz, list, county, namesOf = null) {
  const I = roadIndex(county), out = [], posts = [], panels = [];
  for (const b of list) {
    if (b.use === 'scenery' && !b.h) continue;
    const l = b.landmark_id ? I.lm.get(b.landmark_id) : null;
    let text = l && l.name && l.org !== 'scenery' && !(l.building_ids && l.building_ids.length && l.building_ids[0] !== b.building_id) ? signText(l.name) : null;
    if (!text && namesOf) { const n = namesOf(b); text = n && n.length ? orgSignText(n[0]) : null; } // five buildings hold two organizations: the first is lettered
    if (!text) continue;
    const T = frameOf(b), p = signSpot(b, county), [x, , z] = WU(T, p.u, p.v, 0), n = NU(T, 0, -1), look = LOUD.includes(b.kind) ? 'loud' : 'plain';
    out.push({ type: p.lawn ? 'post' : 'shop', text, look, x, y: p.y, z, nx: n[0], nz: n[2], w: p.w, h: p.h, id: b.building_id });
    if (p.lawn) posts.push({ x, z, nx: n[0], nz: n[2], w: p.w, h: 1.85 });
    // a two-storey storefront's board hangs over its upper windows: a panel in the sign's colour runs down to their sills, so none shows as a sliver
    if (p.board && b.h > 5 && b.h < 6.7) panels.push({ kind: 'panel', b, v: p.v, w: p.w, y0: 3.96, y1: p.y + p.h / 2, c: shopStyle(text, look)[0] });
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
  return { items: out, posts: [...posts.map((p) => ({ kind: 'post', ...p })), ...bladePosts.map((p) => ({ kind: 'blade', ...p })), ...panels] };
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
    if (p.kind === 'panel') { box(g, frameOf(p.b), 0, p.v + 0.13, p.y0, p.w, 0.22, p.y1 - p.y0, rgb(p.c), 0, 128); continue; }
    const T = frameOf({ x: p.x, z: p.z, ry: 0 });
    if (p.kind === 'blade') box(g, T, 0, 0, 0, 0.08, 0.08, 3.0, post, 12, 0);
    else for (const s of [-1, 1]) { const T2 = frameOf({ x: p.x + -p.nz * s * (p.w / 2 - 0.2), z: p.z + p.nx * s * (p.w / 2 - 0.2), ry: 0 }); box(g, T2, 0, 0, 0, 0.1, 0.1, p.h || 2.4, rgb('#6e5b47'), 14, 0); }
  }
}
