// ===== Full scale · fidelity 3: the dunmore kit's own detail on Balanced and High (see fs-era.js for the hooks) =====
// Dunmore, a farm town of 1870s-1920s houses: I-house, American foursquare, gable-front-and-wing, Queen Anne and bungalow. Everything here goes
// into the chunk's `fine` mesh (and one pickup into `cars`), never `solid`, the flat layers or the other Light layers; nothing draws from the
// building's own random stream: each house has a stream of its own (mulberry32 of its id plus a tag). Condition comes only from rec.cond, the
// builder's own draw (kept, fair, tired), the same in every district: the same parts, a hair faded (fair) or faded more (tired). There are no
// signs here and no lettering; the lettering hook is left alone.
//   1  forms: I-house end chimneys and a rear ell, Queen Anne wraparound porch and (on some) a corner tower, foursquare hip dormer, gabled
//      ell's front-facing gable bay, bungalow's deep porch with tapered posts on brick piers
//   2  a gravel drive from the street, beside the house, to a detached garage or shed behind it (clapboard, board or corrugated metal)
//   3  lilacs by the porch, a vegetable garden, a conifer row along the back, a big shade tree or two
//   4  porches with posts, rails and balusters (the generic fs-fine.js porch stands aside for these models)
//   5  woven-wire back fences, clotheslines, propane tanks, a pickup by the garage (in `cars`)
//   6  mailboxes on posts at the curb; chunk(): street lamps at street corners, glowing at night
// Every part is tested against the other buildings' footprints, the carriageways and this chunk's edge, so none lands in a neighbour's lot.
import { box, WU, NU, frameOf, rgb, mix, mulberry, h32, gableRoof, hipRoof, shedRoof, LAB_LEAF } from './fs-kits.js';
import { bareTree, isBare } from './trees.js';
import { frontGap, nearRoad, addCar, carLook, FARMC } from './fs-fine.js';

const MODELS = new Set(['ihouse', 'victorian', 'foursquare', 'gfw', 'bungalow']);
const GREY = '#a8a398', BRICK = '#8e4a3a', PIER = '#9a5a45';
const GARAGE_WALL = [['#f2efe8', 1], ['#e8e2d2', 1], ['#c9ccc6', 1], ['#8a3a2e', 1]], BOARD = ['#8b7355', '#6f5f4a', '#7d6b57', '#5f5445'], METAL = ['#a7acb1', '#8d9196', '#b9bcbf'];
const ROOFM = ['#8d9196', '#8a3a2a', '#5a5f64', '#7a7f84', '#3d5a45'];
const pk = (R, a) => a[Math.floor(R() * a.length)];
const TAU = Math.PI * 2;
// what the kit drew, by part (the test counts these; nothing else reads it)
export const COUNT = {};
const N = (k) => { COUNT[k] = (COUNT[k] || 0) + 1; };

// ---------- small shapes ----------
// a post: a front face and one side face (8 vertices; a full box is 16)
const post = (g, T, u, v, y0, h, s, c, k, ph) => { const hs = s / 2; g.quad(WU(T, u - hs, v - hs, y0), WU(T, u + hs, v - hs, y0), WU(T, u + hs, v - hs, y0 + h), WU(T, u - hs, v - hs, y0 + h), NU(T, 0, -1), c, k, ph); g.quad(WU(T, u + hs, v - hs, y0), WU(T, u + hs, v + hs, y0), WU(T, u + hs, v + hs, y0 + h), WU(T, u + hs, v - hs, y0 + h), NU(T, 1, 0), c, k, ph); };
// a deck: its top and its front edge
const deck = (g, T, cu, cv, w, d, y0, y1, c, k, ph) => { g.quad(WU(T, cu - w / 2, cv - d / 2, y1), WU(T, cu + w / 2, cv - d / 2, y1), WU(T, cu + w / 2, cv + d / 2, y1), WU(T, cu - w / 2, cv + d / 2, y1), [0, 1, 0], c, k, ph); g.quad(WU(T, cu - w / 2, cv - d / 2, y0), WU(T, cu + w / 2, cv - d / 2, y0), WU(T, cu + w / 2, cv - d / 2, y1), WU(T, cu - w / 2, cv - d / 2, y1), NU(T, 0, -1), c, k, ph); };
// a cheap shade tree (the Downtown street tree's way): a square trunk and two 8-vertex lobes
function cheapTree(g, T, cu, cv, s, lc, ph) {
  { const [x, , z] = WU(T, cu, cv, 0); if (isBare(x, z)) { bareTree(g, x, z, 0.67 * s + 0.12, ph, true); return; } }
  post(g, T, cu, cv, 0, 2.6 * s + 0.4, 0.2 * s + 0.1, rgb('#5b4332'), 14, ph);
  const lobe = (ox, oz, cy, r, ry, c) => {
    const b0 = g.n, top = WU(T, cu + ox, cv + oz, cy + ry), bot = WU(T, cu + ox, cv + oz, cy - ry * 0.7);
    g.vert(top[0], top[1], top[2], 0, 1, 0, c, 8, ph); g.vert(bot[0], bot[1], bot[2], 0, -1, 0, c, 8, ph);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, w = WU(T, cu + ox + Math.cos(a) * r, cv + oz + Math.sin(a) * r, cy), n = NU(T, Math.cos(a), Math.sin(a)); g.vert(w[0], w[1], w[2], n[0], 0.35, n[2], c, 8, ph); }
    for (let i = 0; i < 6; i++) { const a = b0 + 2 + i, c2 = b0 + 2 + ((i + 1) % 6); g.idx.push(b0, a, c2, b0 + 1, c2, a); }
  };
  lobe(0, 0, 2.9 * s + 0.6, 1.9 * s + 0.4, 1.7 * s + 0.4, lc); lobe(0.6 * s, 0.4 * s, 3.9 * s + 0.6, 1.3 * s + 0.3, 1.2 * s + 0.3, lc.map((v) => v * 1.06));
}
// a vertical quad strip along a line from (u0, v0) to (u1, v1), seen from both sides (thin wires, balusters)
function strip(g, T, u0, v0, u1, v1, y0, y1, c, k, ph) {
  const a = WU(T, u0, v0, y0), b = WU(T, u1, v1, y0), a2 = [a[0], y1, a[2]], b2 = [b[0], y1, b[2]], dx = u1 - u0, dv = v1 - v0, L = Math.hypot(dx, dv) || 1, n = NU(T, -dv / L, dx / L);
  g.quad(a, b, b2, a2, n, c, k, ph); g.quad(b, a, a2, b2, [-n[0], 0, -n[2]], c, k, ph);
}
// a rail between a and c along u (at v = at) or along v (at u = at): a slatted band facing outward, and the top rail's flat strip
function rail(g, T, a, c, at, along, col, k, ph) {
  const o = along === 'u' ? (p, y) => WU(T, p, at, y) : (p, y) => WU(T, at, p, y), nrm = along === 'u' ? NU(T, 0, -1) : NU(T, Math.sign(at) || 1, 0);
  g.quad(o(a, 0.66), o(c, 0.66), o(c, 1.04), o(a, 1.04), nrm, col, k, ph);
}
// a cone on a few sides (a conifer, a tower's roof): tri3 takes the normal from the winding
function cone(g, T, cu, cv, y0, r, h, c, k, ph, n = 5) {
  const apex = WU(T, cu, cv, y0 + h), p = (i) => WU(T, cu + Math.cos((i / n) * TAU) * r, cv + Math.sin((i / n) * TAU) * r, y0);
  for (let i = 0; i < n; i++) g.tri3(p(i), p(i + 1), apex, c, k, ph);
}
// a prism lying along u (a propane tank): n sides, flat ends
function tank(g, T, cu, cv, y0, len, r, c, k, ph, n = 6) {
  const ring = (i, uu) => WU(T, uu, cv + Math.cos((i / n) * TAU) * r, y0 + r + Math.sin((i / n) * TAU) * r);
  for (let i = 0; i < n; i++) { const a = ring(i, cu - len / 2), b = ring(i + 1, cu - len / 2), a2 = ring(i, cu + len / 2), b2 = ring(i + 1, cu + len / 2), am = ((i + 0.5) / n) * TAU, nn = NU(T, 0, Math.cos(am)); g.quad(a, b, b2, a2, [nn[0], Math.sin(am), nn[2]], c, k, ph); }
  for (const e of [-1, 1]) for (let i = 1; i < n - 1; i++) g.tri3(ring(0, cu + e * len / 2), ring(e > 0 ? i : i + 1, cu + e * len / 2), ring(e > 0 ? i + 1 : i, cu + e * len / 2), c, k, ph);
}
// a low-poly leafy lump: an icosahedron (12 vertices, 20 faces), smooth-shaded, scaled r by r by ry; kind 8 (leaf)
const IV = (() => { const t = (1 + Math.sqrt(5)) / 2; return [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((p) => { const L = Math.hypot(...p); return p.map((x) => x / L); }); })();
const IF = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
function blob(g, T, cu, cv, cy, r, ry, c, ph) {
  const b0 = g.n;
  for (const [x, y, z] of IV) { const w = WU(T, cu + x * r, cv + z * r, cy + y * ry); let nx = x / r, ny = y / ry, nz = z / r; const L = Math.hypot(nx, ny, nz) || 1, n = NU(T, nx / L, nz / L); g.vert(w[0], w[1], w[2], n[0], ny / L, n[2], c, 8, ph); }
  for (const [a, b, c2] of IF) g.idx.push(b0 + a, b0 + b, b0 + c2);
}
// the frame of a side leg: u' runs along the house's v, v' points toward the house (so a shed roof in it slopes down and outward)
const sideFrame = (T, ou, ov, sw) => { const [x, , z] = WU(T, ou, ov, 0); return { x, z, c: sw * T.s, s: -sw * T.c, ry: 0 }; };

// ---------- what each house keeps from the builder's pass ----------
const YARD = new Map();
function house(fine, b, rec) { if (!MODELS.has(b.model) || b.kind !== 'house' || !rec.house) return; YARD.set(b.building_id, { H: rec.house, cond: rec.cond | 0, wallC: rec.house.wallC }); }

// a rectangle's four corners and centre in world, tested against a test (x, z) -> clear?
const rectOk = (T, cu, cv, w, d, clear) => { for (const [a, c] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) { const [x, , z] = WU(T, cu + a * w / 2, cv + c * d / 2, 0); if (!clear(x, z)) return false; } return true; };

// ---------- one house ----------
function draw(fine, cars, b, Y, ctx) {
  const { blocked, claimed, claim, county, x0, z0 } = ctx;
  const { H, cond } = Y, T = frameOf(b), R = mulberry(h32(b.building_id + '#dunmore')), { w, d, fnd, wallH, rise, y1, doorU, roof, wall, wk, trim } = H;
  const fade = (hex, k = 1) => (cond === 0 ? hex : mix(hex, GREY, (cond === 1 ? 0.06 : 0.2) * k)), C = (hex, k) => rgb(fade(hex, k));
  const ph = () => Math.floor(R() * 256);
  // every draw is made up front, so the stream is the same whatever the lot allows
  const D = {
    sg: R() < 0.5 ? -1 : 1, porchD: 2.0 + R() * 0.9, tower: R() < 0.3, ellP: R() < 0.55, es: R() < 0.5 ? -1 : 1, center: R() < 0.35, bal: R() < 0.6,
    out: R(), big: R() < 0.4, mat: R(), pickup: R() < 0.4, veg: R() < 0.35, con: R() < 0.35, clo: R() < 0.35, prop: R() < 0.3, wire: R() < 0.4, mail: R() < 0.9, tree1: R() < 0.55, tree2: R() < 0.2, lil: R() < 0.7,
    vb: R() * 4, treeSpot: Math.floor(R() * 4), p1: ph(), p2: ph(), p3: ph(), p4: ph(),
  };
  const gap = frontGap(county, b), ds = Math.sign(doorU) || 1;
  const pc = C('#a29d93'), tc = C(trim), rc = roof;
  const clear = (pad, road = pad) => (x, z) => x > x0 + 3 && x < x0 + 297 && z > z0 + 3 && z < z0 + 297 && !blocked(x, z, pad, b) && !claimed(x, z, pad) && !nearRoad(county, x, z, road);
  const at = (cu, cv, w2, d2, pad = 0.8) => rectOk(T, cu, cv, w2, d2, clear(pad));
  const model = b.model;

  // ---- 1 + 4. the porch for the plan ----
  const pd = Math.min(model === 'bungalow' ? 2.9 : D.porchD, gap - 1.6);
  let porchU = doorU, porchW = 3.2, tower = false, sw = ds, wrap = false;
  if (pd >= 1.7) {
    const yR = fnd + 2.8; // its roof clears the builder's own porch roof (3.0 to 3.5) by 0.3
    let pu = doorU, pw = 3.2;
    if (model === 'ihouse') { pw = D.center ? 4.6 : Math.min(w - 0.4, 11.6); pu = D.center ? doorU : 0; }
    else if (model === 'victorian') { wrap = true; tower = D.tower && Math.abs(w) > 8.5; const lo = tower ? -sw * (w / 2 - 2.1) : -w / 2 - 0.3, hi = sw * (w / 2 + 2.2); pu = (Math.max(lo, hi) + Math.min(lo, hi)) / 2; pw = Math.abs(hi - lo); if (!tower) { pu = sw * 1.1; pw = w + 2.5; } }
    else if (model === 'foursquare') { pw = Math.min(w - 0.4, 9.4); pu = 0; }
    else if (model === 'gfw') { pw = Math.min(4.6, w * 0.5); pu = Math.max(-w / 2 + pw / 2 + 0.2, Math.min(w / 2 - pw / 2 - 0.2, doorU)); }
    else if (model === 'bungalow') { pw = Math.min(w - 0.4, 9.6); pu = 0; }
    porchU = pu; porchW = pw;
    const cv = -d / 2 - pd / 2, fv = -d / 2 - pd + 0.2, p = ph();
    deck(fine, T, pu, cv, pw, pd, 0.2, 0.62, pc, 6, p); // its top (0.62) clears the builder's own deck (0.5) and stoop (0.6)
    const piers = model === 'bungalow' || model === 'foursquare', n = Math.max(2, Math.round(pw / 3.3) + 1);
    for (let k = 0; k < n; k++) {
      const u = pu - pw / 2 + 0.25 + (k * (pw - 0.5)) / (n - 1);
      if (piers) post(fine, T, u, fv, 0.62, 0.75, 0.55, C(PIER), 2, p); // a brick pier
      post(fine, T, u, fv, piers ? 1.37 : 0.62, yR + 0.04 - (piers ? 1.37 : 0.62), model === 'bungalow' ? 0.26 : model === 'victorian' ? 0.2 : 0.16, tc, 0, p); // the bungalow's post is slim over a stout pier: tapered
    }
    // a slatted rail across the front (kind 14 gives the baluster stripes) and its top rail; the door is left open
    const gapAt = Math.abs(doorU - pu) < pw / 2 ? doorU : null, segs = gapAt == null ? [[pu - pw / 2 + 0.3, pu + pw / 2 - 0.3]] : [[pu - pw / 2 + 0.3, gapAt - 0.7], [gapAt + 0.7, pu + pw / 2 - 0.3]].filter(([a, c]) => c - a > 0.6);
    for (const [a, c] of segs) rail(fine, T, a, c, fv, 'u', model === 'bungalow' || model === 'foursquare' ? C(trim) : tc, model === 'bungalow' || model === 'foursquare' ? 12 : 14, p);
    // the roof: one slope toward the street
    shedRoof(fine, T, pu, cv, yR, pw + 0.2, pd - 0.2, 0.4, rc, 3, p, true, 0.15); N('porch'); if (gapAt != null) N('rail');
    // wraparound leg (the Queen Anne)
    if (wrap && D.sg !== 0) {
      const L = Math.min(d * 0.6, 7), ou = sw * (w / 2 + 1.1), vc = -d / 2 + L / 2, ok = at(ou, vc, 2.2, L, 0.5);
      if (ok) {
        deck(fine, T, ou, vc, 2.2, L, 0.2, 0.62, pc, 6, p);
        for (let k = 0, m = Math.max(2, Math.round(L / 2.4)); k <= m; k++) { const v = -d / 2 + 0.3 + (k * (L - 0.6)) / m; post(fine, T, sw * (w / 2 + 2.0), v, 0.62, yR + 0.04 - 0.62, 0.2, tc, 0, p); }
        rail(fine, T, -d / 2 + 0.4, -d / 2 + L - 0.2, sw * (w / 2 + 2.0), 'v', tc, 14, p);
        shedRoof(fine, sideFrame(T, ou, 0, sw), sw * vc, 0, yR, L, 2.1, 0.4, rc, 3, p, true, 0.1); N('wrap');
      }
    }
    // the corner tower: a six-sided bay with a pointed roof
    if (tower) {
      const tu = -sw * (w / 2 - 0.2), tv = -d / 2 + 0.4, tr = 1.5, hTop = y1 + 0.5, p2 = ph(), wc = C(Y.wallC);
      if (at(tu, tv, 3, 3, 0.2)) {
        const ring = (i, y) => WU(T, tu + Math.cos((i / 6) * TAU) * tr, tv + Math.sin((i / 6) * TAU) * tr, y);
        for (let i = 0; i < 6; i++) { const am = ((i + 0.5) / 6) * TAU, nn = NU(T, Math.cos(am), Math.sin(am)); fine.quad(ring(i, 0), ring(i + 1, 0), ring(i + 1, hTop), ring(i, hTop), nn, wc, wk, p2); }
        for (const [i, y] of [[4, 1.0], [5, 1.0], [4, y1 - 2.2], [5, y1 - 2.2]]) { // windows on the two front faces (6 sides: faces 4 and 5 look toward the street)
          const am = ((i + 0.5) / 6) * TAU, nn = NU(T, Math.cos(am), Math.sin(am)), a = ring(i, y), c = ring(i + 1, y);
          const e = (q, h) => [q[0] + nn[0] * 0.02, h, q[2] + nn[2] * 0.02], mid = (q, r2) => [q[0] + (r2[0] - q[0]) * 0.2, 0, q[2] + (r2[2] - q[2]) * 0.2], mid2 = (q, r2) => [q[0] + (r2[0] - q[0]) * 0.8, 0, q[2] + (r2[2] - q[2]) * 0.8];
          const m0 = mid(a, c), m1 = mid2(a, c); fine.quad(e(m0, y), e(m1, y), e(m1, y + 1.3), e(m0, y + 1.3), nn, rgb('#3d4e5c'), 7, 200 + (p2 % 55));
        }
        const apex = WU(T, tu, tv, hTop + 2.6), rr = tr + 0.35, rg = (i) => WU(T, tu + Math.cos((i / 6) * TAU) * rr, tv + Math.sin((i / 6) * TAU) * rr, hTop - 0.1);
        for (let i = 0; i < 6; i++) fine.tri3(rg(i), rg(i + 1), apex, rc, 3, p2); N('tower');
      }
    }
  }

  // ---- 1. forms ----
  if (model === 'ihouse') { // two end chimneys, flush against the gable walls
    const bk = C(BRICK);
    for (const s of [-1, 1]) if (at(s * (w / 2 + 0.3), 0, 0.7, 1.3, 0.2)) { box(fine, T, s * (w / 2 + 0.3), 0, 0, 0.55, 1.1, y1 + rise + 0.6, bk, 2, D.p1); N('chimney'); }
    // a one-storey gabled wing behind, when the lot has room
    const ew = 4.6, ed = Math.min(5.4, 4 + D.vb), eu = D.es * (w / 2 - ew / 2 - 0.4), ev = d / 2 + ed / 2, eh = Math.min(2.7, y1 - 0.4);
    if (D.ellP && at(eu, ev, ew + 1, ed + 1, 0.8)) {
      const er = Math.max(1.0, Math.min(1.9, y1 + 0.3 - eh)), ec = rgb(fade(Y.wallC));
      box(fine, T, eu, ev, 0, ew, ed, eh, ec, wk, D.p2, { noTop: true });
      gableRoof(fine, T, eu, ev, eh, ew, ed, er, rc, 3, D.p2, { ridge: 'v', endC: ec, endK: wk, ov: 0.15 });
      const M = { cu: eu, cv: ev, y0: 0.5, w: ew, d: ed, h: eh - 0.5 };
      const win = (face, u, y, ww, hh, cc) => pachWin(fine, T, M, face, u, y, ww, hh, cc, D.p3);
      win('l', 0.2, 0.7, 0.9, 1.2); win('r', 0.2, 0.7, 0.9, 1.2); win('b', -0.8, 0.7, 0.9, 1.2); win('b', 0.9, 0, 1.0, 2.0, '#6b4a3a');
      claim(T, eu, ev, ew + 1.5, ed + 1.5); N('ell');
    }
  } else if (model === 'foursquare') { // a hip dormer on the front slope
    const half = Math.min(w + 0.8, d + 0.8) / 2, vf = -d / 2 + 0.7, roofY = (v) => y1 + (rise * (v + (d + 0.8) / 2)) / half, dw = 2.3, dh = 1.5, dc = rgb(fade(Y.wallC));
    box(fine, T, 0, vf + 0.9, roofY(vf) - 0.15, dw, 1.8, dh, dc, wk, D.p1, { noTop: true });
    hipRoof(fine, T, 0, vf + 0.9, roofY(vf) - 0.15 + dh, dw, 1.8, 0.65, rc, 3, D.p1, 0.2);
    pachWin(fine, T, { cu: 0, cv: vf + 0.9, y0: roofY(vf) - 0.15, w: dw, d: 1.8, h: dh }, 'f', 0, 0.3, 1.2, 0.9, null, D.p2); N('dormer');
  } else if (model === 'gfw') { // a front-facing gable bay beside the porch
    const bu = -ds * Math.min(w * 0.26, 3.2), bw = 2.8, bd = 0.9, bh = Math.min(2.8, y1 - 0.4), bc = rgb(fade(Y.wallC));
    if (at(bu, -d / 2 - bd / 2, bw, bd + 1, 0.2) && Math.abs(bu - porchU) > porchW / 2 + bw / 2 - 0.2) {
      box(fine, T, bu, -d / 2 - bd / 2, 0, bw, bd, bh, bc, wk, D.p1, { noTop: true });
      gableRoof(fine, T, bu, -d / 2 - bd / 2, bh, bw, bd, 0.85, rc, 3, D.p1, { ridge: 'v', endC: bc, endK: wk, ov: 0.1 });
      const M = { cu: bu, cv: -d / 2 - bd / 2, y0: 0.5, w: bw, d: bd, h: bh - 0.5 };
      for (const u of [-0.85, 0, 0.85]) pachWin(fine, T, M, 'f', u, 0.5, 0.6, 1.3, null, D.p2); N('bay');
    }
  }

  // ---- 2. a drive from the street to a garage or shed behind the house ----
  let gx = null;
  if (D.out < 0.7) {
    const garage = D.out < 0.42;
    for (const sg of [D.sg, -D.sg]) {
      if (wrap && sg === sw) continue; // the wraparound leg is on that side
      const gw = garage ? (D.big ? 6.6 : 3.8) : 3.0, gd = garage ? 6.2 : 3.6, du = sg * (w / 2 + 3.2 + (garage && D.big ? 1.2 : 0)), v0 = d / 2 + 1.8; // v0: the building's front face
      const placed = (gw2) => at(du, v0 + gd / 2, gw2 + 0.6, gd + 0.6, 1.0);
      let gw2 = gw; if (garage && D.big && !placed(gw)) gw2 = 3.8; if (!placed(gw2)) continue;
      // the drive: from the building's front, toward the street, to the carriageway's edge; every step clear of buildings and claims
      let vEnd = null, okp = true;
      for (let v = v0 - 0.5, i = 0; i < 70; i++, v -= 1) {
        const [x, , z] = WU(T, du, v, 0);
        if (nearRoad(county, x, z, 0.1)) { vEnd = v + 1; break; }
        if (blocked(x, z, 1.7, b) || claimed(x, z, 1.7) || x < x0 + 1 || x > x0 + 299 || z < z0 + 1 || z > z0 + 299) { okp = false; break; }
        if (Math.abs(du) < w / 2 + 1.7 && v > -d / 2 - 1.8 && v < d / 2 + 1.8) { okp = false; break; }
      }
      if (!okp || vEnd == null) continue;
      gx = { du, v0, gw: gw2, gd, garage, sg };
      const gv = D.p4 % 55, gcv = v0 + gd / 2, kind = D.mat < 0.4 ? 1 : D.mat < 0.7 ? 14 : 12, gp = D.p3;
      const col = kind === 1 ? C(pk(R, GARAGE_WALL.map((e) => e[0]))) : kind === 14 ? C(pk(R, BOARD)) : C(pk(R, METAL)), rof = D.mat < 0.5 ? rgb(fade(pk(R, ROOFM))) : rc, rk = D.mat < 0.5 ? 12 : 3, hW = garage ? 2.6 : 2.4;
      fine.quad(WU(T, du - 1.5, vEnd, 0.106), WU(T, du + 1.5, vEnd, 0.106), WU(T, du + 1.5, v0 - 0.2, 0.106), WU(T, du - 1.5, v0 - 0.2, 0.106), [0, 1, 0], rgb(fade(pk(R, ['#a39b8c', '#9a9284', '#b0a898']), 0.5)), 6, 100); // gravel
      box(fine, T, du, gcv, 0, gw2, gd, hW, col, kind, gp, { noTop: true });
      if (garage) gableRoof(fine, T, du, gcv, hW, gw2, gd, 1.4, rof, rk, gp, { ridge: 'v', endC: col, endK: kind, ov: 0.25 });
      else shedRoof(fine, T, du, gcv, hW, gw2, gd, 0.7, rof, rk, gp, true, 0.2);
      const M = { cu: du, cv: gcv, y0: 0, w: gw2, d: gd, h: hW }, dc = C(pk(R, ['#efe9dc', '#e8e2d2', '#7a5a3a', '#4a4a4e']));
      if (garage) { pachWin(fine, T, M, 'f', gw2 > 5 ? -1.6 : 0, 0, gw2 > 5 ? 2.8 : 2.6, 2.1, dc, gv); if (gw2 > 5) pachWin(fine, T, M, 'f', 1.6, 0, 2.8, 2.1, dc, gv); }
      else pachWin(fine, T, M, 'f', 0, 0, 1.3, 2.0, dc, gv);
      claim(T, du, gcv, gw2 + 1, gd + 1); N('drive'); N(garage ? (gw2 > 5 ? 'garage2' : 'garage') : 'shed');
      if (garage && D.pickup) { // a pickup in front of the garage, in the existing farm car colours
        const look = carLook('route9', R, false); look.kind = 'pickup'; look.c = pk(R, FARMC); if (look.age === 'old') look.age = 'mid';
        addCar(cars, T, du + (R() - 0.5) * 0.3, v0 - 3.2, 'v', 1, look, 200 + Math.floor(R() * 55)); N('pickup');
      }
      break;
    }
  }

  // ---- 3. planting and yard life, in the back and side yards ----
  const back = d / 2, sgx = gx ? gx.sg : D.sg, free = -sgx; // the side away from the drive
  // lilacs by the porch's ends (two lobes of leaf, one of bloom on top)
  if (D.lil) for (const s of [-1, 1]) {
    const u = porchU + s * (porchW / 2 + 0.9), v = -d / 2 - 0.9;
    if (Math.abs(u) < w / 2 + 3 && at(u, v, 1.6, 1.6, 0.5) && !(gx && Math.abs(u - gx.du) < 2.2)) { const lc = rgb(fade(pk(R, ['#4f7f36', '#476f33', '#577a35']))), [x, , z] = WU(T, u, v, 0); if (isBare(x, z)) bareTree(fine, x, z, 1.35, D.p1, true, 'bush'); else blob(fine, T, u, v, 0.9, 0.75, 0.85, lc, D.p1); N('lilac'); }
  }
  // vegetable garden
  if (D.veg) {
    const gu = free * (w * 0.3 + 1.5), gv = back + 6.5 + D.vb * 0.4, gw = 5.4, gd = 4.2;
    if (at(gu, gv, gw + 1, gd + 1, 0.8)) {
      fine.quad(WU(T, gu - gw / 2, gv - gd / 2, 0.11), WU(T, gu + gw / 2, gv - gd / 2, 0.11), WU(T, gu + gw / 2, gv + gd / 2, 0.11), WU(T, gu - gw / 2, gv + gd / 2, 0.11), [0, 1, 0], rgb('#4b3a2c'), 11, D.p1);
      for (let k = 0; k < 3; k++) box(fine, T, gu, gv - gd / 2 + 0.7 + k * 1.4, 0.11, gw - 0.8, 0.5, 0.3, rgb(pk(R, ['#4f7f36', '#5a8a3c', '#62913f'])), 8, D.p2);
      for (const s of [-1, 1]) post(fine, T, gu + s * (gw / 2 - 0.3), gv + gd / 2 - 0.3, 0.11, 1.3, 0.05, rgb('#7d6b57'), 14, 0);
      claim(T, gu, gv, gw + 1, gd + 1); N('garden');
    }
  }
  // clothesline
  if (D.clo) {
    const cu = free * 3.2, cv = back + 3.5, hl = 2.6;
    if (at(cu, cv, hl * 2 + 1, 1.2, 0.6)) {
      for (const s of [-1, 1]) post(fine, T, cu + s * hl, cv, 0, 1.9, 0.07, rgb('#6e5b47'), 14, 0);
      strip(fine, T, cu - hl, cv, cu + hl, cv, 1.75, 1.78, rgb('#c8c4ba'), 0, 128);
      for (let k = 0, m = 2 + (D.p1 & 1); k < m; k++) { const u = cu - hl + 0.8 + k * ((hl * 2 - 1.6) / Math.max(1, m - 1)); strip(fine, T, u, cv, u + 0.6, cv, 1.0, 1.75, rgb(pk(R, ['#e8e2d2', '#bcccd6', '#cdb994', '#a9b59a', '#d9d6cf'])), 0, 128); }
      claim(T, cu, cv, hl * 2 + 1, 1.5); N('line');
    }
  }
  // propane
  if (D.prop) { const pu = free * (w / 2 + 1.6), pv = back - 1.2; if (at(pu, pv, 2.6, 1.4, 0.4)) { tank(fine, T, pu, pv, 0.3, 2.2, 0.45, rgb('#d8d6cc'), 12, D.p2); post(fine, T, pu - 0.7, pv, 0, 0.3, 0.12, rgb('#6e6b66'), 12, 0); post(fine, T, pu + 0.7, pv, 0, 0.3, 0.12, rgb('#6e6b66'), 12, 0); claim(T, pu, pv, 2.8, 1.6); N('propane'); } }
  // woven-wire back fence and a conifer row behind the house
  const vb = back + 13 + D.vb;
  if (D.wire) {
    const Lh = 9, ok = [-Lh, -Lh / 2, 0, Lh / 2, Lh].every((u) => at(u, vb, 0.2, 0.2, 1.2));
    if (ok) {
      const fc = rgb('#8c8f8f');
      for (const y of [0.18, 0.45, 0.72, 0.98]) strip(fine, T, -Lh, vb, Lh, vb, y, y + 0.025, fc, 12, 0);
      for (let k = 0; k <= 4; k++) post(fine, T, -Lh + k * (Lh / 2), vb, 0, 1.15, 0.09, rgb('#6f6151'), 14, 0);
      claim(T, 0, vb, 2 * Lh + 1, 1.2); N('wire');
    }
  }
  if (D.con) {
    const cvv = vb + 1.6, n = 5, dark = [rgb('#2f5a35'), rgb('#3a6a3c'), rgb('#27503a')];
    for (let k = 0; k < n; k++) {
      const u = -8 + k * 4, s = 1.3 + ((D.p3 + k * 37) % 5) * 0.12;
      if (at(u, cvv, 2.4, 2.4, 0.6)) { cone(fine, T, u, cvv, 0, 1.1 * s, 4.4 * s, dark[(D.p3 + k) % 3], 8, (D.p3 + k * 41) % 256, 4); N('conifer'); }
    }
  }
  // big shade trees, in corners of the lot the builder's own planting leaves alone
  for (const [on, slot] of [[D.tree1, D.treeSpot], [D.tree2, (D.treeSpot + 2) % 4]]) {
    if (!on) continue;
    const su = [-1, 1, -1, 1][slot], sv = [1, 1, 2, 2][slot], u = su * (w / 2 + 5.5), v = sv === 1 ? back + 6 : -d / 2 + 2 + (slot === 2 ? 0 : 0);
    if (sv === 2) { /* beside the house, level with its front: kept clear of the builder's own front tree (which stands 5 m out) and the drive */ }
    if (at(u, v, 5, 5, 1.0) && !(gx && Math.abs(u - gx.du) < 3.8)) { const p = (D.p2 + slot * 53) % 256; cheapTree(fine, T, u, v, 1.15 + (p % 5) * 0.1, LAB_LEAF[p % LAB_LEAF.length], p); claim(T, u, v, 6, 6); N('tree'); }
  }

  // ---- 6. the mailbox on its post, at the curb ----
  if (D.mail && gap < 30) {
    const mu = gx ? gx.du + gx.sg * 2.4 : doorU + ds * 3.5;
    for (let v = -d / 2 - gap + 1.0, i = 0; i < 8 && v < -d / 2 - 1.5; v += 0.5, i++) {
      const [x, , z] = WU(T, mu, v, 0);
      if (!nearRoad(county, x, z, 0.4) && !blocked(x, z, 0.4, b) && x > x0 && x < x0 + 300 && z > z0 && z < z0 + 300) {
        post(fine, T, mu, v, 0, 1.0, 0.1, rgb('#6e5b47'), 14, 0); box(fine, T, mu, v, 1.0, 0.3, 0.55, 0.26, rgb(pk(R, ['#1d1f21', '#3a3d40', '#2b3a33', '#5b2b2b', '#7a7f84'])), 12, 0); N('mail'); break;
      }
    }
  }
}
// a window or a door as a thin patch on a face of a mass: glass (kind 7, a high phase byte so it stays dark at night) or a painted door
function pachWin(g, T, M, face, u, y, w, h, c, ph) {
  const s = face === 'f' || face === 'l' ? -1 : 1, off = 0.03;
  let a, b2, n;
  if (face === 'f' || face === 'b') { const v = M.cv + s * (M.d / 2 + off); n = NU(T, 0, s); a = WU(T, M.cu + u - w / 2, v, M.y0 + y); b2 = WU(T, M.cu + u + w / 2, v, M.y0 + y); }
  else { const uu = M.cu + s * (M.w / 2 + off); n = NU(T, s, 0); a = WU(T, uu, M.cv + u - w / 2, M.y0 + y); b2 = WU(T, uu, M.cv + u + w / 2, M.y0 + y); }
  const glass = c == null || typeof c === 'number';
  g.quad(a, b2, [b2[0], b2[1] + h, b2[2]], [a[0], a[1] + h, a[2]], n, glass ? rgb('#3d4e5c') : (Array.isArray(c) ? c : rgb(c)), glass ? 7 : 0, glass ? 200 + ((typeof c === 'number' ? c : ph) % 55) : 128);
}

// something at (x, z) with radius `pad` lies in another building's footprint (any kind, any district)?
function neighbours(list) {
  const rs = list.map((o) => ({ o, c: Math.cos(o.ry), s: Math.sin(o.ry) }));
  return (x, z, pad, self) => { for (const q of rs) { if (q.o === self) continue; const dx = x - q.o.x, dz = z - q.o.z; if (dx * dx + dz * dz > 2500 + q.o.w * q.o.w) continue; const u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c; if (Math.abs(u) < q.o.w / 2 + pad && Math.abs(v) < q.o.d / 2 + pad) return true; } return false; };
}

// ---------- street lamps at the corners where streets meet ----------
function corners(fine, list, cx, cz, county, blocked, claimed) {
  const x0 = cx * 300, z0 = cz * 300, dist = new Set(list.filter((b) => b.era_kit === 'dunmore').map((b) => b.district)), segs = [];
  for (const r of county.roads) {
    if (!dist.has(r.district) || r.kind === 'service') continue;
    for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], c = r.pts[i]; if (Math.max(a[0], c[0]) < x0 - 20 || Math.min(a[0], c[0]) > x0 + 320 || Math.max(a[1], c[1]) < z0 - 20 || Math.min(a[1], c[1]) > z0 + 320) continue; segs.push({ r, a, c, end0: i === 1, end1: i === r.pts.length - 1 }); }
  }
  const dark = rgb('#2a2d30'), head = rgb('#ffe3b0'), seen = new Set(), out = [];
  const near = (p, s) => { const dx = s.c[0] - s.a[0], dz = s.c[1] - s.a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dz) / L2)); return Math.hypot(s.a[0] + dx * t - p[0], s.a[1] + dz * t - p[1]); };
  for (const s of segs) for (const e of [[s.a, s.end0, s.c], [s.c, s.end1, s.a]]) {
    if (!e[1]) continue; // only a street's own end: where it meets another street
    for (const o of segs) {
      if (o.r === s.r || near(e[0], o) > o.r.half_width + 0.8) continue;
      const key = Math.round(e[0][0] / 6) + '_' + Math.round(e[0][1] / 6); if (seen.has(key)) continue; seen.add(key);
      const ix = e[2][0] - e[0][0], iz = e[2][1] - e[0][1], IL = Math.hypot(ix, iz) || 1, ox = (o.c[0] - o.a[0]), oz = (o.c[1] - o.a[1]), OL = Math.hypot(ox, oz) || 1, sd = (h32(key) & 1) ? 1 : -1;
      // the corner on the side street's own side: past the through street's edge along the side street, and past the side street's edge along the through street
      out.push([e[0][0] + (ix / IL) * (o.r.half_width + 1.2) + (ox / OL) * sd * (s.r.half_width + 1.2), e[0][1] + (iz / IL) * (o.r.half_width + 1.2) + (oz / OL) * sd * (s.r.half_width + 1.2)]);
    }
  }
  for (const [x, z] of out) {
    if (x < x0 || x >= x0 + 300 || z < z0 || z >= z0 + 300 || nearRoad(county, x, z, 0.8) || blocked(x, z, 0.6, null) || claimed(x, z, 0.6)) continue;
    const T = { x, z, c: 1, s: 0, ry: 0 };
    box(fine, T, 0, 0, 0, 0.12, 0.12, 4.6, dark, 12, 0, { noTop: true }); box(fine, T, 0, 0, 4.6, 0.36, 0.36, 0.42, head, 13, 0); N('lamp');
  }
}

export default {
  porchSkip: (b) => b.kind === 'house' && MODELS.has(b.model),
  building(fine, cars, b, rec) { if (b.era_kit === 'dunmore' && fine) house(fine, b, rec); },
  chunk(fine, cars, list, cx, cz, county, near = []) {
    if (!fine || !county || !list.some((b) => b.era_kit === 'dunmore')) return;
    const blocked = neighbours([...list, ...near]), claims = [];
    const claimed = (x, z, pad) => { for (const q of claims) { const dx = x - q.x, dz = z - q.z; if (dx * dx + dz * dz > q.r2) continue; const u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c; if (Math.abs(u) < q.hw + pad && Math.abs(v) < q.hd + pad) return true; } return false; };
    const claim = (T, cu, cv, w, d) => { const [x, , z] = WU(T, cu, cv, 0); claims.push({ x, z, c: T.c, s: T.s, hw: w / 2, hd: d / 2, r2: (Math.hypot(w, d) / 2 + 3) ** 2 }); };
    const ctx = { blocked, claimed, claim, county, x0: cx * 300, z0: cz * 300 };
    for (const b of list) { const Y = YARD.get(b.building_id); if (Y) { YARD.delete(b.building_id); draw(fine, cars, b, Y, ctx); } }
    corners(fine, list, cx, cz, county, blocked, claimed);
  },
};
