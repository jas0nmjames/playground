// ===== Full scale and the Miniature · trees without their leaves (decision 3.94) =====
// A bare tree is modeled, not cut out of its summer crown: a trunk that forks into limbs, limbs into branches, each a tapered tube that
// curves as it grows. Three habits: a spreading tree (an oak or a maple), a vase (an elm or a zelkova) and an upright one with a leader (a
// tulip tree or a pin oak). A few of each are grown once, in units of the summer tree's own size, and stamped turned and scaled, so a bare
// tree stands where the leafy one does and reaches as far. No three.js and no page here, so the tests and the tools can load it.
const TAU = Math.PI * 2;
const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const norm = (v) => { const L = Math.hypot(...v) || 1; return v.map((x) => x / L); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const BARK = 25; // the surface kind (fs-look.js KIND.bark): sways about a third as far as leaves, and carries snow on its upper side

// ---------- growing one ----------
// a tube along pts ([x, y, z, radius]); a last radius of 0 closes it to a point. Smooth normals, shared vertices.
function tube(m, pts, sides, tone) {
  const d0 = norm(pts[1].slice(0, 3).map((v, i) => v - pts[0][i])); let ref = norm(cross(d0, Math.abs(d0[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), last = -1;
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    if (p[3] === 0) { const v = m.pos.length; m.pos.push([p[0], p[1], p[2]]); m.nrm.push(t); m.tone.push(tone); for (let k = 0; k < sides; k++) m.idx.push(last + k, last + ((k + 1) % sides), v); return; }
    const side = norm(cross(t, ref)); ref = cross(side, t); const base = m.pos.length;
    for (let k = 0; k < sides; k++) { const c = Math.cos((k / sides) * TAU), s = Math.sin((k / sides) * TAU), n = [0, 1, 2].map((j) => ref[j] * c + side[j] * s); m.pos.push([0, 1, 2].map((j) => p[j] + n[j] * p[3])); m.nrm.push(n); m.tone.push(tone); }
    if (last >= 0) for (let k = 0; k < sides; k++) { const q = (k + 1) % sides; m.idx.push(last + k, base + q, base + k, last + k, last + q, base + q); }
    last = base;
  });
}
// a limb from p: heading az, climb el (radians), n steps, each bending by `lift` in climb and a little sideways; radius r down to a point
function limb(R, p, az, el, len, r, n, lift, wander = 0.25) {
  const pts = [[p[0], p[1], p[2], r]]; let q = p;
  for (let i = 1; i <= n; i++) {
    const h = len / n; q = [q[0] + Math.cos(az) * Math.cos(el) * h, q[1] + Math.sin(el) * h, q[2] + Math.sin(az) * Math.cos(el) * h];
    pts.push([q[0], q[1], q[2], i === n ? 0 : r * (1 - 0.72 * (i / n))]); el += lift; az += (R() - 0.5) * 2 * wander;
  }
  pts.dir = (i) => { const a = pts[i], b = pts[Math.min(n, i + 1)]; return [Math.atan2(b[2] - a[2], b[0] - a[0]), Math.asin(clamp((b[1] - a[1]) / (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1), -1, 1))]; };
  return pts;
}
const along = (pts, t) => { const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i; return [0, 1, 2, 3].map((k) => pts[i][k] + (pts[i + 1][k] - pts[i][k]) * u); };
// the branches off a limb, to either side by turns and a little upward
function twigs(m, R, pts, n, len, o = {}) {
  const from = o.from ?? 0.38, to = o.to ?? 0.85; let s = R() < 0.5 ? -1 : 1;
  for (let k = 0; k < n; k++, s = -s) {
    const t = from + ((to - from) * (k + R() * 0.5)) / Math.max(1, n - 0.5), p = along(pts, t), [az, el] = pts.dir(Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))));
    const L = len * (1.15 - 0.5 * t) * (0.8 + R() * 0.45);
    const b = limb(R, p, az + s * (0.55 + R() * 0.45), el * 0.75 + 0.15 + R() * 0.35, L, Math.max(0.028, p[3] * 0.66), o.plain ? 1 : 2, o.lift ?? 0.22); tube(m, b, 3, 1);
    if (!o.plain) { const [a2, e2] = b.dir(0), q = along(b, 0.42); tube(m, limb(R, q, a2 - s * (0.6 + R() * 0.4), e2 + 0.1 + R() * 0.3, L * 0.55, 0.026, 1, 0), 3, 1); } // and one fine twig off each
  }
}
const FORMS = {
  // a short trunk, five or six heavy limbs leaving it one after another, reaching out and then up
  spread(m, R, few) {
    const lean = (R() - 0.5) * 0.3, top = [lean * 1.4, 3.9, (R() - 0.5) * 0.4], T = [[0, 0, 0, 0.27], [0, 0.35, 0, 0.2], [lean * 0.5, 1.9, 0, 0.17], [...top, 0.1]]; const n = few ? 4 : 5; let az = R() * TAU;
    tube(m, T.concat([[top[0] + (R() - 0.5) * 0.9, 5.4, top[2] + (R() - 0.5) * 0.9, 0.055], [top[0] + (R() - 0.5) * 1.4, 6.9, top[2] + (R() - 0.5) * 1.4, 0]]), few ? 4 : 5, 0);
    for (let k = 0; k < n; k++, az += 2.4 + (R() - 0.5) * 0.5) {
      const y = 1.95 + (k / (n - 1)) * 1.9, f = (y - 1.9) / 2, p = [lean * 0.5 + (top[0] - lean * 0.5) * f, y, top[2] * f];
      const b = limb(R, p, az, 0.42 + f * 0.35 + R() * 0.2, 3.7 - f * 0.5 + R() * 0.5, 0.125 - f * 0.03, few ? 2 : 3, few ? 0.3 : 0.2); tube(m, b, 3, 0.4); twigs(m, R, b, few ? 2 : 3, 1.7, { plain: few });
    }
  },
  // the trunk forks once, low, into limbs that climb steeply and arch out at the top
  vase(m, R, few) {
    const h = 1.7 + R() * 0.3, n = few ? 4 : 5; let az = R() * TAU; tube(m, [[0, 0, 0, 0.26], [0, 0.35, 0, 0.19], [0, h, 0, 0.17], [0, h + 0.3, 0, 0]], few ? 4 : 5, 0);
    for (let k = 0; k < n; k++, az += TAU / n + (R() - 0.5) * 0.45) {
      const b = limb(R, [0, h - 0.12 + R() * 0.15, 0], az, 1.2 + R() * 0.14, 5.4 + R() * 0.8, 0.12, few ? 2 : 4, few ? -0.24 : -0.13, 0.14); tube(m, b, 3, 0.4); twigs(m, R, b, few ? 2 : 3, 1.9, { from: 0.36, to: 0.88, lift: -0.05, plain: few });
    }
  },
  // one trunk to the top, with shorter and shorter branches up its length
  upright(m, R, few) {
    const w = () => (R() - 0.5) * 0.22, T = [[0, 0, 0, 0.26], [0, 0.35, 0, 0.19], [w(), 2.4, w(), 0.155], [w(), 4.8, w(), 0.095], [w(), 7.5, w(), 0]]; tube(m, T, few ? 4 : 5, 0); const n = few ? 6 : 10; let az = R() * TAU;
    for (let k = 0; k < n; k++, az += 2.4 + (R() - 0.5) * 0.4) {
      const f = k / (n - 1), y = 1.9 + f * 4.5, i = y < 2.4 ? 1 : y < 4.8 ? 2 : 3, u = (y - T[i][1]) / (T[i + 1][1] - T[i][1]), p = [0, 1, 2].map((j) => T[i][j] + (T[i + 1][j] - T[i][j]) * u);
      const b = limb(R, p, az, 0.62 + f * 0.3 + R() * 0.12, (2.7 - f * 1.6) * (0.9 + R() * 0.25), 0.075 - f * 0.03, 2, 0.16, 0.12); tube(m, b, 3, 0.5); if (f < 0.75) twigs(m, R, b, few || f > 0.5 ? 1 : 2, 1.2 - f * 0.5, { plain: few || f > 0.4, from: 0.45, to: 0.75 });
    }
  },
  // a bush: stems from the ground, fanned
  bush(m, R) { const n = 6; for (let k = 0; k < n; k++) tube(m, limb(R, [0, 0, 0], (k / n) * TAU + R() * 0.7, 0.95 + R() * 0.45, 0.95 + R() * 0.35, 0.03, 2, 0.05, 0.4), 3, 0.7); },
};
const VARIANTS = 6, POOL = new Map();
// one grown tree: { pos, nrm, tone, idx } about the foot of its trunk; few: the simple one (Light, and lots where bytes matter)
export function grown(form, v, few = false) {
  const key = form + v + few; let m = POOL.get(key); if (m) return m;
  m = { pos: [], nrm: [], tone: [], idx: [] }; FORMS[form](m, mulberry(form.length * 7919 + v * 104729 + 17), few); POOL.set(key, m); return m;
}
export const HABITS = ['spread', 'vase', 'upright'];
const BARKS = { spread: [118, 102, 88], vase: [130, 114, 99], upright: [138, 124, 109], bush: [124, 102, 82] };
export const SEASON = { leaf: 1, habit: null }; // the share of leaf still on the trees (day-look.js); habit: one habit for every tree (sketches only)

// ---------- which trees are bare ----------
// The shader thins and turns each crown by a number that holds across one tree (fs-look.js mvR); this is the same number. A tree is modeled bare
// once nearly all its leaf is gone (GONE); until then it is the crown of a day in fall, which the shader thins. So the published days from July to
// November keep every crown, and those from January to March 16 have none.
export const GONE = 0.85;
const F = Math.fround, fr = (x) => F(x - Math.floor(x));
const h12 = (x, y) => { let a = fr(F(x * 0.1031)), b = fr(F(y * 0.1031)), c = a; const d = F(a * F(b + 33.33) + b * F(c + 33.33) + c * F(a + 33.33)); a = F(a + d); b = F(b + d); c = F(c + d); return fr(F(F(a + b) * c)); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h12(i, j) * (1 - u) + h12(i + 1, j) * u) * (1 - v) + (h12(i, j + 1) * (1 - u) + h12(i + 1, j + 1) * u) * v; };
export const lost = (r, leaf = SEASON.leaf) => 1 - sm(r * 0.5, r * 0.5 + 0.5, leaf); // how much of its leaf a tree with this number has dropped (day-look.js mvBare)
export const isBare = (x, z) => SEASON.leaf < 0.97 && lost(vn(x * 0.05 + 3, z * 0.05 + 3)) > GONE;

// in winter a hedge or a foundation shrub is a yew or a box: it keeps its leaf, as a duller green that leans blue (which the shader reads as evergreen)
export const evergreen = (c) => (SEASON.leaf < 0.05 ? [c[0] * 0.74, c[1] * 0.84, Math.max(c[2] * 0.84, c[0] * 0.74 + 1)].map((v) => Math.round(clamp(v, 0, 255))) : c);

// ---------- drawing one into a chunk ----------
// at (x, z), S times the unit tree (its trunk about 0.5 m through and its top about 7 m up at S = 1); ph is the tree's own 0 to 255
export function bareTree(g, x, z, S, ph, few = false, habit) {
  const q = mulberry(Math.imul(ph + 1, 2654435761) ^ Math.imul(Math.round(x * 8), 73856093) ^ Math.imul(Math.round(z * 8), 19349663)), a = q() * TAU, form = habit || SEASON.habit || HABITS[Math.floor(q() * 3)];
  const m = grown(form, Math.floor(q() * VARIANTS), few), c = Math.cos(a), s = Math.sin(a), hy = S * (0.92 + q() * 0.16), k = 0.9 + q() * 0.2, B = BARKS[form], b0 = g.n;
  const col = [0, 1, 2].map((t) => B.map((v, j) => clamp(Math.round(v * k * (1 + t * [0.14, 0.09, 0.05][j])), 0, 255)));
  for (let i = 0; i < m.pos.length; i++) { const p = m.pos[i], n = m.nrm[i]; g.vert(x + (p[0] * c + p[2] * s) * S, p[1] * hy, z + (p[2] * c - p[0] * s) * S, n[0] * c + n[2] * s, n[1], n[2] * c - n[0] * s, col[Math.round(m.tone[i] * 2)], BARK, ph); }
  for (const i of m.idx) g.idx.push(b0 + i);
}
