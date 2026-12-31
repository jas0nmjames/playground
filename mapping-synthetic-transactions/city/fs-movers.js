// ===== Full scale · movers: records in motion on the plan's streets (decision 3.37) =====
// A mover is a record with a travel mode and a time, going from the household's address to the record's place. Where it is at any
// moment follows from the simulated clock alone (S.t): it leaves home at the record's time, walks or drives the shortest route on the
// plan's streets (city/route.js) at a real pace, and is gone on arrival. So pausing, seeking and rewinding just work, and nothing is
// stored per mover. Each quality caps how many are live, Light only a few (city/movers.js). Walkers use the Miniature's idea:
// the two legs of every walker are one shared instanced mesh whose swing runs in the vertex shader. With reduced motion nothing moves:
// each trip is a still end mark at the place. Drawn with the same care everywhere: no faces, no caricature.
import * as THREE from 'three';
import { FID } from './fs-look.js';
import { Geo, frameOf } from './fs-kits.js';
import { SHAPES, carFull } from './fs-fine.js';
import { makeBuses } from './fs-buses.js';

const HIP = 0.88, MAXPOP = 320, TEMP = {};
const col = (h) => new THREE.Color(h);

// ---- small geometry helpers: non-indexed, vertex-coloured, merged ----
function part(g, color, m) {
  g = g.index ? g.toNonIndexed() : g.clone(); if (m) g.applyMatrix4(m);
  const n = g.getAttribute('position').count, c = col(color), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g;
}
function merge(list) {
  let n = 0; for (const g of list) n += g.getAttribute('position').count;
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), colr = new Float32Array(n * 3); let o = 0;
  for (const g of list) { const c = g.getAttribute('position').count; pos.set(g.getAttribute('position').array, o * 3); nrm.set(g.getAttribute('normal').array, o * 3); colr.set(g.getAttribute('color').array, o * 3); o += c; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); out.setAttribute('color', new THREE.BufferAttribute(colr, 3));
  out.computeBoundingSphere(); return out;
}
const M4 = (x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)), new THREE.Vector3(sx, sy, sz));
const box = (w, h, d, c, x, y, z, ry, rz) => part(new THREE.BoxGeometry(w, h, d), c, M4(x, y, z, 1, 1, 1, ry, rz));

// the parked sedan's near form as two geometries of a car 1 long and 1 wide: `car` (the paint, white, tinted per car) and `carTrim` (glass, wheels, lights)
function unitCar() {
  const g = new Geo(), S = SHAPES.sedan, PAINT = '#ff00ff', H = S.cab[5] * 0.72; carFull(g, frameOf({ x: 0, z: 0, ry: 0 }), 0, 0, 'u', 1, { kind: 'sedan', c: PAINT }, 0);
  const pick = (paint) => {
    const pos = [], nrm = [], colr = [], c = new THREE.Color(), n = new THREE.Vector3();
    for (let i = 0; i < g.idx.length; i += 3) {
      const o = g.idx[i] * 3; if ((g.col[o] === 255 && g.col[o + 1] === 0 && g.col[o + 2] === 255) !== paint) continue;
      for (let j = i; j < i + 3; j++) {
        const q = g.idx[j] * 3; pos.push(g.pos[q] / S.L, g.pos[q + 1] / H, g.pos[q + 2] / S.W);
        n.set(g.nrm[q] * S.L, g.nrm[q + 1] * H, g.nrm[q + 2] * S.W).normalize(); nrm.push(n.x, n.y, n.z);
        if (paint) c.set(0xffffff); else c.setRGB(g.col[q] / 255, g.col[q + 1] / 255, g.col[q + 2] / 255, THREE.SRGBColorSpace); colr.push(c.r, c.g, c.b);
      }
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
    out.computeBoundingSphere(); return out;
  };
  return { car: pick(true), carTrim: pick(false) };
}

function geometries() {
  const G = {};
  // a person faces +x; the origin is on the ground between the feet
  G.torso = part(new THREE.CapsuleGeometry(0.17, 0.34, 3, 10), '#ffffff', M4(0, HIP + 0.3, 0, 0.62, 1, 1)); // wide across the shoulders (z), shallow front to back (x)
  G.head = part(new THREE.SphereGeometry(0.115, 14, 10), '#ffffff', M4(0, HIP + 0.66 + 0.1, 0.0, 0.95, 1.08, 0.95));
  G.leg = part(new THREE.CapsuleGeometry(0.075, 0.66, 3, 6), '#ffffff', M4(0, -0.42, 0));
  { // a dressed figure: a coat with shoulders and a hem, sleeves, a neck, hair, shoes
    const lathe = (pts, sx, sz, c, y) => part(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 12), c, M4(0, y, 0, sx, 1, sz));
    const arm = (s) => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.40, s * .175), new THREE.Vector3(-.01, 1.25, s * .235), new THREE.Vector3(.0, 1.08, s * .245), new THREE.Vector3(.07, .9, s * .225)]); return part(new THREE.TubeGeometry(c, 5, .047, 6, false), '#ececec'); };
    G.torso = merge([lathe([[.0, .82], [.165, .82], [.172, .9], [.158, 1.02], [.16, 1.15], [.185, 1.3], [.19, 1.38], [.165, 1.44], [.09, 1.485], [.055, 1.5], [0, 1.5]], .66, 1.06, '#ffffff', 0), arm(1), arm(-1), part(new THREE.SphereGeometry(.05, 6, 4), '#f4f4f4', M4(0, 1.4, .175)), part(new THREE.SphereGeometry(.05, 6, 4), '#f4f4f4', M4(0, 1.4, -.175)),
      box(.012, .6, .012, '#8a8a8a', .118, 1.12, 0)]);
    G.head = merge([part(new THREE.SphereGeometry(.105, 12, 10), '#ffffff', M4(.005, 1.63, 0, .98, 1.2, .84)), part(new THREE.CylinderGeometry(.05, .058, .12, 7, 1, true), '#e6e6e6', M4(-.008, 1.51, 0)), part(new THREE.SphereGeometry(.014, 4, 3), '#f6f6f6', M4(.108, 1.62, 0, 1, 1.5, .9)),
      part(new THREE.SphereGeometry(.113, 12, 6, 0, Math.PI * 2, 0, Math.PI * .56), '#3a2c24', M4(-.016, 1.648, 0, .98, 1.17, .9, 0, .38)), part(new THREE.SphereGeometry(.036, 5, 4), '#ffffff', M4(.1, .875, .222, .8, 1.4, .6)), part(new THREE.SphereGeometry(.036, 5, 4), '#ffffff', M4(.1, .875, -.222, .8, 1.4, .6))]);
    G.leg = merge([part(new THREE.CylinderGeometry(.088, .058, .8, 8, 1, true), '#ffffff', M4(0, -.40, 0)), part(new THREE.SphereGeometry(.088, 8, 5), '#ffffff', M4(0, 0, 0)), part(new THREE.CapsuleGeometry(.045, .15, 2, 6), '#2a2420', M4(.045, -.835, 0, 1, .95, .95, 0, Math.PI / 2))]);
  }
  // seated person in a wheelchair: torso and head lower; the chair mesh carries their legs (thighs, shins, shoes)
  G.torsoSeat = part(new THREE.CapsuleGeometry(0.17, 0.3, 3, 10), '#ffffff', M4(0, 0.52 + 0.28, 0, 0.62, 1, 1));
  G.headSeat = part(new THREE.SphereGeometry(0.115, 14, 10), '#ffffff', M4(0.0, 0.52 + 0.6 + 0.1, 0, 0.95, 1.08, 0.95));
  G.lap = part(new THREE.BoxGeometry(0.42, 0.14, 0.3), '#ffffff', M4(0.2, 0.55, 0));
  G.chair = merge([
    box(0.46, 0.05, 0.44, '#3a3f47', 0, 0.48, 0), box(0.05, 0.4, 0.44, '#3a3f47', -0.22, 0.7, 0),
    part(new THREE.TorusGeometry(0.3, 0.025, 6, 16), '#2a2d33', M4(-0.05, 0.3, 0.3)), part(new THREE.TorusGeometry(0.3, 0.025, 6, 16), '#2a2d33', M4(-0.05, 0.3, -0.3)),
    part(new THREE.TorusGeometry(0.09, 0.02, 6, 10), '#2a2d33', M4(0.3, 0.09, 0.2)), part(new THREE.TorusGeometry(0.09, 0.02, 6, 10), '#2a2d33', M4(0.3, 0.09, -0.2)),
    box(0.24, 0.03, 0.34, '#3a3f47', 0.42, 0.18, 0, 0, -0.35),
    box(0.42, 0.14, 0.3, '#3b4252', 0.2, 0.58, 0), box(0.12, 0.4, 0.28, '#3b4252', 0.38, 0.36, 0), box(0.16, 0.06, 0.26, '#2a2d33', 0.44, 0.19, 0), // the person's thighs, shins and shoes
  ]);
  G.cane = merge([box(0.025, 0.82, 0.025, '#8a7a5f', 0.2, 0.41, 0.26), box(0.1, 0.025, 0.025, '#8a7a5f', 0.16, 0.83, 0.26)]);
  G.stroller = merge([
    box(0.5, 0.06, 0.4, '#47546a', 0.7, 0.38, 0), box(0.5, 0.2, 0.04, '#47546a', 0.7, 0.5, 0.2), box(0.5, 0.2, 0.04, '#47546a', 0.7, 0.5, -0.2), box(0.04, 0.2, 0.4, '#47546a', 0.46, 0.5, 0),
    box(0.34, 0.03, 0.44, '#33405a', 0.88, 0.7, 0, 0, 0.5), box(0.04, 0.5, 0.04, '#2a2d33', 0.36, 0.72, 0.15, 0, 0), box(0.04, 0.5, 0.04, '#2a2d33', 0.36, 0.72, -0.15), box(0.04, 0.04, 0.34, '#2a2d33', 0.34, 0.97, 0),
    part(new THREE.TorusGeometry(0.1, 0.02, 6, 10), '#2a2d33', M4(0.55, 0.1, 0.22)), part(new THREE.TorusGeometry(0.1, 0.02, 6, 10), '#2a2d33', M4(0.55, 0.1, -0.22)),
    part(new THREE.TorusGeometry(0.1, 0.02, 6, 10), '#2a2d33', M4(0.88, 0.1, 0.22)), part(new THREE.TorusGeometry(0.1, 0.02, 6, 10), '#2a2d33', M4(0.88, 0.1, -0.22)),
  ]);
  // a car faces +x, origin on the ground at its middle; the instance matrix scales length, width and height (unit body 1 × 1 × 1).
  // The body takes the instance colour; glass and wheels are their own mesh so a red car does not get red windows.
  // The shape is the parked cars' near one (fs-fine.js), brought to a unit car; 0.72 is the height scale the instance matrix applies below.
  Object.assign(G, unitCar());
  G.mark = part(new THREE.OctahedronGeometry(1, 0), '#ffffff', M4(0, 1, 0, 0.6, 1, 0.6));
  return G;
}

export function makeMovers(scene, view, env) {
  // env: { clock(), quality(), camera, cam: {x,z,h}, dist(), fov, W(), H(), pr() }
  const G = geometries();
  const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0, ...o });
  // figures draw after the flat ground layers (order 10, like the city's solid parts): the roads draw without a depth test and would paint over them
  const mk = (geo, mat, n, name) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = !/tag|mark/.test(name); m.receiveShadow = true; m.userData.layer = name; m.visible = false; m.renderOrder = 10; m.setColorAt(0, new THREE.Color(1, 1, 1)); m.instanceColor.array.fill(1); scene.add(m); return m; };
  const flat = std(), vcol = std({ vertexColors: true });
  // legs: shared, swing in the vertex shader
  const legGeo = G.leg.clone(), legPh = new THREE.InstancedBufferAttribute(new Float32Array(MAXPOP * 2 * 2), 2); legGeo.setAttribute('aPh', legPh);
  const legMat = std({ vertexColors: true });
  legMat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute vec2 aPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float sw = sin(aPh.x) * 0.55 * aPh.y; // aPh.x: stride phase from the distance walked
      float cs = cos(sw), sn = sin(sw);
      transformed.xy = vec2(transformed.x * cs - transformed.y * sn, transformed.x * sn + transformed.y * cs);`);
  };
  legMat.customProgramCacheKey = () => 'mover-legs';
  // G.torso etc. carry white vertex colours; instance colour tints them
  const tintMat = std({ vertexColors: true });
  const I = {
    torso: mk(G.torso, tintMat, MAXPOP, 'mover-torso'), head: mk(G.head, tintMat, MAXPOP, 'mover-head'),
    torsoSeat: mk(G.torsoSeat, tintMat, 48, 'mover-torso-seat'), headSeat: mk(G.headSeat, tintMat, 48, 'mover-head-seat'),
    chair: mk(G.chair, vcol, 48, 'mover-chair'), cane: mk(G.cane, vcol, 48, 'mover-cane'), stroller: mk(G.stroller, vcol, 24, 'mover-stroller'),
    leg: mk(legGeo, legMat, MAXPOP * 2, 'mover-legs'), car: mk(G.car, tintMat, MAXPOP, 'mover-car'), carTrim: mk(G.carTrim, vcol, MAXPOP, 'mover-car-trim'), mark: mk(G.mark, std({ vertexColors: true, emissive: new THREE.Color(0x222222) }), MAXPOP, 'mover-mark'),
  };
  // car bodies are tinted by the instance colour; glass and wheels are fixed (white body × colour)
  // hover and selection rings
  const ringGeo = new THREE.RingGeometry(0.82, 1, 40); ringGeo.rotateX(-Math.PI / 2);
  const ringOf = (hex, order) => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.renderOrder = order; m.visible = false; m.frustumCulled = false; scene.add(m); return m; };
  const ringSel = ringOf(0xff8a1f, 12), ringHov = ringOf(0xffffff, 12);

  // a record walker carries a small diamond over the head in its record's colour (the legend's colours), so a walker who is a record can be
  // told from the background crowd at a glance; the crowd is never dimmed (decision 3.68)
  const tagMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  I.tag = mk(G.mark, tagMat, MAXPOP, 'mover-tag');

  // ---- the background crowd (decision 3.68): people on the sidewalks who are not records ----
  // Balanced and High only, never on Light, never with reduced motion, and the visitor can turn it off in View settings. Not tappable as a
  // record: a tap on one says what it is. Figures walk up and down a block's sidewalk; how many depends on the district and the hour.
  // Densities are a look, not data: they come from no source and nothing counts them.
  const CROWD = {
    on: true,
    cap: { light: 0, balanced: 240, high: 450 }, capPhone: { light: 0, balanced: 50, high: 90 },
    per100: { D1: 70, D4: 7, D2: 5, D5: 3.5, D3: 2.5, D6: 0.6 }, // figures per 100 m of street at the busiest hour, both sidewalks together
    hour: [[0, 0.04], [5, 0.04], [6, 0.12], [7, 0.4], [9, 0.55], [11, 0.75], [12, 1], [13, 1], [14, 0.7], [16, 0.7], [17, 0.85], [18, 0.75], [19, 0.45], [21, 0.2], [23, 0.07], [24, 0.04]],
    R: 360, RMAX: 720, H_MAX: 600, cell: 200,
    // how busy a street is within its district: by kind, and by how near it runs to a landmark (full within ~hubR, 'quiet' far from any)
    kindF: { avenue: 1, arterial: 1, street: 0.6, section: 0.5, loop: 0.35, court: 0.3 }, hubR: 140, quiet: 0.25,
  };
  CROWD.MAX = Math.max(...Object.values(CROWD.per100));
  const crowdHour = (t) => { const h = (t / 60) % 24, L = CROWD.hour; for (let i = 1; i < L.length; i++) if (h <= L[i][0]) { const [h0, a] = L[i - 1], [h1, b] = L[i]; return a + ((b - a) * (h - h0)) / (h1 - h0); } return L[0][1]; };
  const CMAX = Math.max(...Object.values(CROWD.cap), ...Object.values(CROWD.capPhone)); // the meshes hold the largest cap
  const CI = {}; for (const k of ['torso', 'head']) CI[k] = mk(G[k], tintMat, CMAX, 'crowd-' + k);
  const cLegGeo = G.leg.clone(), cLegPh = new THREE.InstancedBufferAttribute(new Float32Array(CMAX * 2 * 2), 2); cLegGeo.setAttribute('aPh', cLegPh);
  CI.leg = mk(cLegGeo, legMat, CMAX * 2, 'crowd-legs');
  let CR = null; // the sidewalks: per road its polyline, lengths, half-width and figure slots; a grid of cells to find them near the camera
  function crowdRoads() {
    if (CR || !MVPlan.county || !MVPlan.districtAt) return CR;
    const WALKS = new Set(['street', 'avenue', 'arterial', 'loop', 'section', 'court']), roads = [], grid = new Map(), mix = window.MVMovers.mix;
    const hubs = (MVPlan.county.landmarks || []).filter((h) => !/vacant|garage|parking/i.test(h.name)).map((h) => [h.x, h.z]);
    MVPlan.county.roads.forEach((r, ri) => {
      if (!WALKS.has(r.kind) || r.viaduct || !r.pts || r.pts.length < 2) return;
      const cum = [0]; for (let i = 1; i < r.pts.length; i++) cum.push(cum[i - 1] + Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]));
      const L = cum[cum.length - 1]; if (L < 25) return;
      // slots at the busiest district's density on every street; each 50 m piece keeps its own district, and a figure shows only
      // where its piece's district and the hour want one (a long avenue that crosses districts thins out as it leaves Downtown)
      // and within a district the busy places draw people: main streets more than side streets, the blocks round a landmark (a bank, the
      // transit center, a theatre) more than the stretches between them (Jason, Dec 16: the same crowd everywhere felt too many for 100,000)
      const kindF = CROWD.kindF[r.kind] || 0.5, PIECE = 50, pd = [];
      for (let d = PIECE / 2; d < L + PIECE / 2; d += PIECE) {
        const q = along({ pts: r.pts, cum }, Math.min(d, L - 0.01), cpos); let lm = 1e12; for (const h of hubs) lm = Math.min(lm, (h[0] - q.x) ** 2 + (h[1] - q.z) ** 2);
        const near = Math.exp(-lm / (2 * CROWD.hubR * CROWD.hubR)), busy = Math.min(1, kindF * (CROWD.quiet + (1 - CROWD.quiet) * near));
        pd.push(((CROWD.per100[MVPlan.districtAt(q.x, q.z) || 'D6'] || 0) / CROWD.MAX) * busy);
      }
      if (Math.max(...pd) <= 0) return;
      const road = { ri, pts: r.pts, cum, L, half: (r.width || 8) / 2, slots: null, pd, PIECE }; roads.push(road);
      const seen = new Set();
      for (let i = 0; i < r.pts.length; i++) for (const [x, z] of [r.pts[i], i ? [(r.pts[i][0] + r.pts[i - 1][0]) / 2, (r.pts[i][1] + r.pts[i - 1][1]) / 2] : r.pts[i]]) {
        const key = Math.floor(x / CROWD.cell) + ',' + Math.floor(z / CROWD.cell); if (seen.has(key)) continue; seen.add(key);
        (grid.get(key) || grid.set(key, []).get(key)).push(road);
      }
    });
    // long straight segments cross cells without a vertex in them: add each road to every cell its segments pass through
    for (const road of roads) for (let i = 1; i < road.pts.length; i++) {
      const [ax, az] = road.pts[i - 1], [bx, bz] = road.pts[i], steps = Math.ceil(Math.hypot(bx - ax, bz - az) / (CROWD.cell / 2));
      for (let k = 1; k < steps; k++) { const x = ax + ((bx - ax) * k) / steps, z = az + ((bz - az) * k) / steps, key = Math.floor(x / CROWD.cell) + ',' + Math.floor(z / CROWD.cell), l = grid.get(key) || grid.set(key, []).get(key); if (!l.includes(road)) l.push(road); }
    }
    CR = { roads, grid }; return CR;
  }
  // a street's figure slots, made the first time the camera comes near it: the busiest district's density along its whole length
  function slotsOf(road) {
    if (road.slots) return road.slots;
    const mix = window.MVMovers.mix, L = road.L, ri = road.ri, want = (L / 100) * CROWD.MAX, n = Math.floor(want) + ((mix(ri, 11) % 1000) / 1000 < want % 1 ? 1 : 0), slots = [];
    for (let k = 0; k < n; k++) {
      const sd = mix(ri * 131 + k, 12);
      slots.push({ sd, u: (mix(sd, 1) % 10000) / 10000, s0: ((mix(sd, 2) % 100000) / 100000) * 2 * L, side: mix(sd, 3) % 2 ? 1 : -1, lat: 0.35 + (mix(sd, 4) % 100) / 100 * 0.5,
        speed: 1.05 + (mix(sd, 5) % 100) / 100 * 0.45, look: null });
    }
    return (road.slots = slots);
  }
  const along = (road, d, out) => { // the point and direction at distance d along the road's polyline
    const c = road.cum, p = road.pts; let lo = 1, hi = c.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < d) lo = m + 1; else hi = m; }
    const a = p[lo - 1], b = p[lo], sl = c[lo] - c[lo - 1] || 1, t = (d - c[lo - 1]) / sl; out.x = a[0] + (b[0] - a[0]) * t; out.z = a[1] + (b[1] - a[1]) * t; out.dx = (b[0] - a[0]) / sl; out.dz = (b[1] - a[1]) / sl; return out;
  };
  const cpos = { x: 0, z: 0, dx: 1, dz: 0 }, bpos = { x: 0, z: 0, dx: 1, dz: 0 }, crowdLive = [], CD = { roads: 0, slots: 0, hour: 0, dist: 0, near: 0, clear: 0, own: 0, front: 0 };
  function crowdSync(S, q, cam) {
    crowdLive.length = 0; for (const k in CD) CD[k] = 0;
    const cap = CROWD.on && !S.rm && S.view !== 'mini' && cam.h < CROWD.H_MAX ? (window.MVMovers.phone() ? CROWD.capPhone : CROWD.cap)[q] || 0 : 0;
    let nT = 0, nL = 0;
    if (cap && crowdRoads()) {
      const E = env.eye ? env.eye() : { x: cam.x, z: cam.z }, ex = E.x, ez = E.z, segDist = dseg;
      // the search covers the ground between the eye and the point it looks at: tilted toward the horizon the two are far apart, and a
      // search round the target alone missed the street in front of the eye (Jason, Dec 16)
      const half = Math.hypot(cam.x - ex, cam.z - ez) / 2, mx = (cam.x + ex) / 2, mz = (cam.z + ez) / 2;
      const f = crowdHour(S.t), sec = S.t * 60, W = env.W(), Hh = env.H(), R = Math.min(CROWD.RMAX, Math.max(CROWD.R, cam.h * 2.6, half + 300)), pxK = (2 * Math.tan((env.fov * Math.PI) / 360)) / (Hh || 1), ey = E.y || cam.h, c0x = Math.floor((mx - R) / CROWD.cell), c1x = Math.floor((mx + R) / CROWD.cell), c0z = Math.floor((mz - R) / CROWD.cell), c1z = Math.floor((mz + R) / CROWD.cell), seen = new Set();
      for (let gx = c0x; gx <= c1x; gx++) for (let gz = c0z; gz <= c1z; gz++) {
        const l = CR.grid.get(gx + ',' + gz); if (!l) continue;
        for (const road of l) {
          if (seen.has(road)) continue; seen.add(road); CD.roads++;
          // the street the eye stands on comes first: from the street, figures on the streets behind the buildings would use the cap unseen
          let near = 1e9; for (let i = 1; i < road.pts.length; i++) near = Math.min(near, segDist(ex, ez, road.pts[i - 1], road.pts[i]));
          const own = near < road.half + 6 ? 1000 : 0;
          for (const sl of slotsOf(road)) {
            CD.slots++; if (sl.u >= f) continue;
            const w = (sl.s0 + sl.speed * sec) % (2 * road.L), back = w > road.L, d = back ? 2 * road.L - w : w; // up the street and back again
            CD.hour++; if (sl.u >= f * road.pd[Math.min(road.pd.length - 1, Math.floor(d / road.PIECE))]) continue;
            along(road, Math.min(road.L - 0.01, Math.max(0.01, d)), cpos);
            const off = road.half + sl.lat, x = cpos.x - cpos.dz * off * sl.side, z = cpos.z + cpos.dx * off * sl.side, dist = Math.hypot(x - mx, z - mz);
            CD.dist++; if (dist > R) continue;
            // no one walks through a building that stands on the sidewalk's line: each 10 m of each side is tested once, when its chunk is in
            const bin = (sl.side > 0 ? 1 : 0) + 2 * Math.floor(d / 10), bl = road.blocked || (road.blocked = new Map());
            let b = bl.get(bin);
            if (b === undefined) {
              // tested at the sidewalk's outer edge, at both ends and the middle of the 10 m: any building there closes it
              b = false; const d0 = Math.floor(d / 10) * 10, oo = (road.half + 0.85) * sl.side;
              for (const dd of [d0, d0 + 5, d0 + 10]) { if (b === true || !env.inBuilding) break; along(road, Math.min(road.L - 0.01, Math.max(0.01, dd)), bpos); const t = env.inBuilding(bpos.x - bpos.dz * oo, bpos.z + bpos.dx * oo, 0.15); if (t === true) b = true; else if (t === null) b = null; }
              // nor stands in another street's carriageway where two streets cross
              if (b === false) for (const o of l) { if (o === road) continue; for (let i = 1; i < o.pts.length && !b; i++) if (dseg(x, z, o.pts[i - 1], o.pts[i]) < o.half + 0.3) b = true; if (b) break; }
              if (b !== null) bl.set(bin, b);
            }
            CD.near++; if (b === null) CD.unknown = (CD.unknown || 0) + 1; if (b !== false) continue; CD.clear++; // a building there, or not known yet: no one
            const q = view.project(x, 1, z); if (q[2] > 1 || q[0] < -0.05 * W || q[0] > 1.05 * W || q[1] < -0.05 * Hh || q[1] > 1.05 * Hh) continue; // only figures on screen use the cap
            const de = Math.hypot(x - ex, z - ez, ey); crowdLive.push({ de, key: de * (0.4 + sl.u) - own, x, z, ry: Math.atan2(-cpos.dz, cpos.dx) + (back ? Math.PI : 0), d, dist, look: sl.look || (sl.look = window.MVMovers.look({ seed: sl.sd, age: 18 + (sl.sd % 60), dis: 0, baby: false }, 1)) });
          }
        }
      }
      crowdLive.sort((a, b) => a.key - b.key); CD.own = crowdLive.filter((m) => m.key < 0).length; CD.front = crowdLive.length; if (crowdLive.length > cap) crowdLive.length = cap;
      for (const m of crowdLive) {
        const look = m.look, sx = (look.h / 1.75) * Math.min(8, Math.max(1, (7 * m.de * pxK) / (look.h * 1.05))), y0 = 0.16; // at least ~7 px tall at its own distance from the eye
        put(CI.torso, nT, m.x, y0, m.z, m.ry, sx, sx, sx, C.set(window.MVMovers.CLOTH[look.cloth])); put(CI.head, nT, m.x, y0, m.z, m.ry, sx, sx, sx, C.set(window.MVMovers.SKIN[look.skin])); nT++;
        const tc = C.set(window.MVMovers.TROUSERS[look.trousers]), sph = ((m.d / STRIDE) % 1) * 2 * Math.PI;
        for (let k = 0; k < 2; k++) {
          const lz = (k ? 1 : -1) * 0.1 * sx; put(CI.leg, nL, m.x - Math.sin(m.ry) * lz, y0 + HIP * sx, m.z + Math.cos(m.ry) * lz, m.ry, sx, sx, sx, tc);
          cLegPh.array[nL * 2] = (look.seed % 7) + k * Math.PI + sph; cLegPh.array[nL * 2 + 1] = 1; nL++;
        }
        m.h = 1.75 * sx;
      }
    }
    CI.torso.count = CI.head.count = nT; CI.leg.count = nL;
    for (const k in CI) { CI[k].visible = nT > 0; CI[k].instanceMatrix.needsUpdate = true; if (CI[k].instanceColor) CI[k].instanceColor.needsUpdate = true; }
    cLegPh.needsUpdate = true; S0.crowd = nT;
  }

  const S0 = { routes: 0, lastRoutes: -1, router: null, building: false, live: [], byId: new Map(), lastKey: '', lastReal: -1, hoverId: null, follow: null, builtMs: 0, routes: 0, noRoute: 0, scans: 0, marks: 0, moving: 0, visible: false };
  let cache = new Map(); // record → { a, b, key } | false
  const tripOf = (r) => {
    let t = cache.get(r); if (t !== undefined) return t;
    t = false;
    const home = MVPlan.partySite(r._hh), dp = window.MVMovers.destParty(r), site = dp && MVPlan.partySite(dp);
    if (home && !home.outside && site && !site.outside && home.b !== site.b) { t = { a: [home.x, home.z], b: [site.x, site.z], key: home.b + '>' + site.b + '|' + (r._mk === 1 ? 'w' : 'c') }; if (r._back) [t.a, t.b] = [t.b, t.a]; }
    cache.set(r, t); return t;
  };
  const dseg = (px, pz, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, t = L2 ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / L2)) : 0; return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t); };
  // whether a trip's whole line lies further than `reach` from the camera: most trips under way do (the county is wide, the view is not), and
  // telling so from the line's bounds is far cheaper than working out where along it the trip is. `o` is a route or a driven line: its
  // bounds are kept on it. A car runs beside its centre line, so a line's bounds are widened by its largest offset and its wheelbase
  const boundsOf = (o, xs, zs, pad) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < xs.length; i++) { const x = xs[i], z = zs[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } return (o.bounds = [x0 - pad, x1 + pad, z0 - pad, z1 + pad]); };
  const outOfReach = (o, cam, reach) => {
    const b = o.bounds || (o.pts ? boundsOf(o, o.pts.map((p) => p[0]), o.pts.map((p) => p[1]), 1) : boundsOf(o, o.X, o.Z, o.G.reduce((m, g) => Math.max(m, Math.abs(g)), 0) + o.wb + 1));
    const dx = Math.max(b[0] - cam.x, 0, cam.x - b[1]), dz = Math.max(b[2] - cam.z, 0, cam.z - b[3]); return dx * dx + dz * dz > reach * reach;
  };
  const lowerBound = (list, t) => { let lo = 0, hi = list.length; while (lo < hi) { const m = (lo + hi) >> 1; if (list[m]._t < t) lo = m + 1; else hi = m; } return lo; };

  // ---- the walks a record's journey implies (legs.csv, read by real-day.js into H.legs) ----
  // Each walk is drawn as its record's person on foot over a stretch of the record's own route between home and place: the way home
  // is the whole route walked back; a walk to or from a bus stop or a parked car is the stretch of the route next to its door, as long as
  // the leg's distance (the stop or the car is on the way). So a walk shares its record's route, its look and its tap (it opens that
  // record), and adds no person and no trip. A walk is the record's in every way the city reads: kind, colour, filters, id.
  const LEG_SHORT_MIN = 20; // the longest walk at a stop or a parked car: 0.6 mi at a slow 1 m/s is 16 minutes
  function legRoute(R, rev, atEnd, len) {
    // the stretch of R (reversed when rev) that is `len` metres long, from its start or ending at its end; pts and per-leg half widths as
    // the router gives them. A cut end gets a 1 cm first or last step, so placeAt keeps a walker on the sidewalk up to it, as it does
    // between a route's door steps.
    const n = R.pts.length, pts = rev ? R.pts.slice().reverse() : R.pts, half = rev ? R.half.slice(0, n - 1).reverse() : R.half;
    if (len >= R.len - 1) return { pts, half, len: R.len };
    const s0 = atEnd ? R.len - len : 0, s1 = s0 + len, q = [], hh = [];
    let acc = 0;
    for (let i = 0; i + 1 < n; i++) {
      const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!l) continue;
      if (acc + l > s0 && acc < s1) {
        const ta = Math.max(0, (s0 - acc) / l), tb = Math.min(1, (s1 - acc) / l), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
        if (!q.length) { const p = [a[0] + (b[0] - a[0]) * ta, a[1] + (b[1] - a[1]) * ta]; q.push(p); if (ta > 0) { q.push([p[0] + dx * 0.01, p[1] + dz * 0.01]); hh.push(half[i]); } }
        const p = [a[0] + (b[0] - a[0]) * tb, a[1] + (b[1] - a[1]) * tb];
        if (tb < 1) { q.push([p[0] - dx * 0.01, p[1] - dz * 0.01]); hh.push(half[i]); }
        q.push(p); hh.push(half[i]);
      }
      acc += l;
    }
    return q.length > 1 ? { pts: q, half: hh, len } : null;
  }
  // a car record's walks at a parked car: `to` the walk from where it parks to the place's door (it parks there, then), `from` a walk
  // from the home's door to the car before it sets off
  const legsN = () => (window.H && H.legs ? H.legs.n : 0);
  let parkMap = null, parkN = -1;
  function parkOf(r) {
    const n = legsN(); if (!n) return null;
    if (parkN !== n) { parkN = n; parkMap = new Map(); for (const g of H.legs.short) { if (g.kind === 3 && !g.home) (parkMap.get(g.rec) || parkMap.set(g.rec, {}).get(g.rec)).to = g; else if (g.kind === 4 && g.home) (parkMap.get(g.rec) || parkMap.set(g.rec, {}).get(g.rec)).from = g; } }
    return parkMap.get(r) || null;
  }
  function legScan(S, cam, viewR, out, pending) {
    const t0 = performance.now(); legScanIn(S, cam, viewR, out, pending); S0.legMs = (S0.legMs || 0) * 0.95 + (performance.now() - t0) * 0.05;
  }
  function legScanIn(S, cam, viewR, out, pending) {
    const L = window.H && H.legs; if (!L || S.rm) return; // with reduced motion a record shows its end mark only, and a walk shows nothing
    const MV = window.MVMovers;
    for (const [list, win] of [[L.short, LEG_SHORT_MIN], [L.ret, MV.MAX_WALK_MIN]]) {
      let lo = 0, hi = list.length; const t1 = S.t - win; while (lo < hi) { const m = (lo + hi) >> 1; if (list[m].t0 < t1) lo = m + 1; else hi = m; }
      for (let i = lo; i < list.length && list[i].t0 <= S.t; i++) {
        const g = list[i], r = g.rec; if (!S.filters.has(r._vk)) continue;
        if (g.R === null || S.t > g.t0 + g.dur) continue; // (no length yet: undefined, and not over)
        const tr = tripOf(r); if (!tr || tr.bad) continue;
        // the record's way from home to place; a walk away from its door goes that way from the home and back from the place
        const rev = g.kind === 5 ? true : (g.kind === 1 || g.kind === 4) === !g.home, atEnd = g.kind === 2 || g.kind === 3;
        if (tr.R === undefined) { // not routed yet: a walk at a door stays within its length of it
          const door = atEnd === rev ? tr.a : tr.b, d = g.kind === 5 ? dseg(cam.x, cam.z, tr.a, tr.b) : Math.max(0, Math.hypot(door[0] - cam.x, door[1] - cam.z) - g.m);
          if (d <= viewR * 1.4 + 500) pending.push([d, tr]); continue;
        }
        if (g.R === undefined) {
          g.R = legRoute(tr.R, rev, atEnd, g.kind === 5 ? tr.R.len : g.m); if (!g.R) continue;
          g.look = MV.look(r._who, 1); g.dur = g.R.len / g.look.speed / 60;
          // the walk as its record: the record's kind, colour, id and text, as a walker whose trip ends when the walk does
          g.r = Object.create(r, { _mk: { value: 1 }, _t: { value: g.t0 + g.dur }, _look: { value: g.look }, _leg: { value: g.kind } });
          g.tr = { a: g.R.pts[0], b: g.R.pts[g.R.pts.length - 1] }; // its own ends (a car's driven line stays the car's)
        }
        if (S.t > g.t0 + g.dur || outOfReach(g.R, cam, viewR * 1.25)) continue;
        MVRoute.Router.at(g.R, (S.t - g.t0) * 60 * g.look.speed, pos0);
        const d = Math.hypot(pos0.x - cam.x, pos0.z - cam.z); if (d > viewR * 1.25) continue;
        out.push({ d, r: g.r, id: r.record_id, tr: g.tr, R: g.R, look: g.look, durMin: g.dur, leg: g });
      }
    }
  }

  function ensureRouter() {
    if (S0.router || S0.building || !MVPlan.county || !window.MVRoute) return;
    S0.building = true; const R = new MVRoute.Router(MVPlan.county.roads), t0 = performance.now();
    R.build(5000).then(() => { S0.router = R; S0.builtMs = Math.round(performance.now() - t0); S0.lastKey = ''; });
  }

  // the live set for this moment: records in motion whose figure is near the camera, nearest first, capped. A figure's place follows from S.t
  // and its route, so this runs each frame (a few thousand cheap tests); new routes are searched a few at a time.
  const pos0 = { x: 0, z: 0, dx: 1, dz: 0, half: 6, leg: 0 };
  function scan(S, cap, cam, viewR) {
    const MV = window.MVMovers, H_ = window.H, router = S0.router, out = [], pending = [], needLine = [];
    const commutes = S.rm ? [] : commutesNear(S, cam, viewR);
    for (const [list, win] of [[H_.movers.walk, MV.MAX_WALK_MIN], [H_.movers.car, MV.MAX_CAR_MIN], [commutes, MV.MAX_WALK_MIN]]) {
      // a trip ends at its record's time (it leaves `dur` before): in motion are the records due within `win`; end marks are those just past
      for (let i = lowerBound(list, S.t - (S.rm ? MV.MARK_MIN : 0)); i < list.length && list[i]._t <= S.t + (S.rm ? 0 : win); i++) {
        const r = list[i]; if (!r._commute && !S.filters.has(r._vk)) continue;
        const tr = tripOf(r); if (!tr || tr.bad) continue;
        const look = r._look || (r._look = MV.look(r._who, r._mk));
        if (S.rm) { const d = Math.hypot(tr.b[0] - cam.x, tr.b[1] - cam.z); if (S.t >= r._t && S.t <= r._t + MV.MARK_MIN && d < viewR * 1.25) out.push({ d, r, id: r.record_id, tr, R: null, look }); continue; }
        if (tr.R === undefined) { const d = dseg(cam.x, cam.z, tr.a, tr.b); if (d <= viewR * 1.4 + 500) pending.push([d, tr]); continue; } // a straight line is never longer than the street route
        const R = tr.R, car = r._mk !== 1;
        // a car drives its own line (plan 1.3), whose time decides when it sets off. Building one takes about a millisecond, so a trip near
        // the camera gets its line a few milliseconds' worth a frame (below), as routes do, and is placed once it has one
        if (car && tr.L !== undefined && tr.legsN !== legsN()) tr.L = undefined; // the walks (legs.csv) came after the line: build it again
        if (car && tr.L === undefined) { if (S.t < r._t - (R.len / look.speed / 60) * 2 - 1) continue; const dd = dseg(cam.x, cam.z, tr.a, tr.b); if (dd <= viewR * 1.25) needLine.push([dd, tr, r, look]); continue; } // (a line's time is never twice the plain one: only trips that may be under way)
        const dur = car && tr.L ? tr.L.D.T / 60 : R.len / look.speed / 60, tEnd = car && tr.L ? tr.tEnd : r._t; if (S.t < tEnd - dur || S.t > tEnd) continue;
        if (outOfReach(car && tr.L ? tr.L.D : R, cam, viewR * 1.25)) continue;
        if (car && tr.L) MVRoute.Drive.at(tr.L.D, (S.t - tEnd + dur) * 60, pos0); else MVRoute.Router.at(R, (S.t - r._t + dur) * 60 * look.speed, pos0);
        // a car already on screen keeps its place against the cap a little longer than a newcomer, so the set does not flicker at its edge
        const d = Math.hypot(pos0.x - cam.x, pos0.z - cam.z); if (d > viewR * 1.25) continue;
        out.push({ d: S0.byId.has(r.record_id) ? d * 0.8 : d, r, id: r.record_id, tr, R, look, durMin: dur });
      }
    }
    S0.unbuilt = false;
    S0.needLine = needLine.length;
    if (needLine.length) {
      needLine.sort((p, q) => p[0] - q[0]); const t1 = performance.now(), budget = Math.max(2, Math.min(8, env.dt() * 120));
      for (const [, tr, r, look] of needLine) {
        if (performance.now() - t1 > budget) { S0.unbuilt = true; break; }
        // a driver who parks short of the door and walks the rest (legs.csv) parks where that walk starts, when it starts; one who walked
        // to the car first sets off from where that walk ends
        const pk = parkOf(r), cut1 = pk && pk.to ? pk.to.m : 0, cut0 = pk && pk.from ? pk.from.m : 0;
        tr.L = MV.carLine(tr.R, MV.mix(r._who ? r._who.seed >>> 0 : 0, r.record_id.length), look.speed, cut0, cut1) || null;
        tr.tEnd = pk && pk.to ? Math.min(r._t, pk.to.t0) : r._t; tr.legsN = legsN();
      }
      S0.lines = (S0.lines || 0) + 1;
    }
    legScan(S, cam, viewR, out, pending);
    // routes not yet searched: the nearest first, a few milliseconds' worth a frame (about 0.5 ms each)
    if (pending.length) {
      pending.sort((p, q) => p[0] - q[0]); const t0 = performance.now(), ms = Math.max(4, Math.min(40, env.dt() * 300));
      for (const [, tr] of pending) { if (performance.now() - t0 > ms) break; if (tr.R !== undefined) continue; tr.R = router.route(tr.a[0], tr.a[1], tr.b[0], tr.b[1]); if (tr.R === null) { tr.bad = true; S0.noRoute++; } else S0.routes++; }
    }
    out.sort((p, q) => p.d - q.d);
    // people on their way to work are not records: records take the cap first, and the commutes what is left of it, or a third on top
    if (commutes.length) { const rec = out.filter((m) => !m.r._commute); return capped(rec, cap).concat(out.filter((m) => m.r._commute).slice(0, Math.max(cap - rec.length, Math.round(cap * 0.3)))); }
    return capped(out, cap);
  }
  // the trips to and from work under way about now and near the camera (legs.csv, from simulator v3): tens of thousands a day, so the near
  // ones are looked for a few times a second rather than every frame. None while the visitor is filtering records.
  const WORK_KEEP = 200; let workNear = [], workKey = '';
  function commutesNear(S, cam, viewR) {
    const L = window.H.legs && window.H.legs.work; if (!L || !L.length || S.filters.size < Object.keys(window.H.REC).length) return [];
    const g = viewR * 0.15, key = [Math.floor(S.t * 2), Math.round(cam.x / g), Math.round(cam.z / g), Math.round(viewR / 200), L.length].join('|'); if (key === workKey) return workNear;
    workKey = key; const all = [];
    for (let i = lowerBound(L, S.t - 1); i < L.length && L[i]._t <= S.t + 90; i++) {
      const w = L[i]; if (w._t - Math.max(6, w.minutes * 1.6) > S.t + 1) continue;
      const tr = tripOf(w); if (!tr || tr.bad || dseg(cam.x, cam.z, tr.a, tr.b) > viewR * 1.5) continue;
      // Downtown thousands of trips will pass at some point: only those about here now count. A trip arrives at its time, so where it is
      // follows from how far it still has to go: its speed for the minutes left, over a street route about 1.3 times the straight line
      const look = w._look || (w._look = window.MVMovers.look(w._who, w._mk)), len = Math.hypot(tr.b[0] - tr.a[0], tr.b[1] - tr.a[1]) || 1, u = 1 - ((w._t - S.t) * 60 * look.speed) / 1.3 / len;
      if (u > -0.1 && u < 1.05 && Math.hypot(tr.a[0] + (tr.b[0] - tr.a[0]) * u - cam.x, tr.a[1] + (tr.b[1] - tr.a[1]) * u - cam.z) <= viewR * 1.5) all.push(w);
    }
    // thousands can be under way at once and a few dozen are drawn: the same few people are followed while they are near, picked by their own seed
    if (all.length > WORK_KEEP) { const mix = window.MVMovers.mix; all.sort((p, q) => mix(p._who.seed, 31) - mix(q._who.seed, 31)); all.length = WORK_KEEP; all.sort((p, q) => p._t - q._t); }
    return (workNear = all);
  }
  function capped(out, cap) {
    if (out.length <= cap) return out;
    // walkers first, up to 60% of the cap: there are about 20 car trips for each walk, and nearest-first alone would show only cars
    const walk = out.filter((m) => m.r._mk === 1).slice(0, Math.ceil(cap * 0.6)), rest = out.filter((m) => m.r._mk !== 1).slice(0, cap - walk.length);
    return walk.concat(rest).sort((p, q) => p.d - q.d);
  }

  const STRIDE = 1.4; // metres per leg cycle
  const carLane = window.MVMovers.carLane; // a moving car's line from the centre line (city/movers.js)
  const pos = { x: 0, z: 0, dx: 1, dz: 0, half: 6, leg: 0 };
  function placeAt(m, S) {
    if (m.tr.L) { // a car on its driven line
      const D = m.tr.L.D, tau = (S.t - m.tr.tEnd + m.durMin) * 60; MVRoute.Drive.at(D, tau, pos);
      m.x = pos.x; m.z = pos.z; m.ry = Math.atan2(-pos.dz, pos.dx); m.done = tau >= D.T; m.d = pos.s; m.v = pos.v; return;
    }
    const R = m.R, look = m.look, d = Math.max(0, (S.t - m.r._t + m.durMin) * 60 * look.speed);
    MVRoute.Router.at(R, Math.min(d, R.len), pos);
    let x = pos.x, z = pos.z; const inner = pos.leg > 0 && pos.leg < R.pts.length - 2;
    if (inner) { const off = m.r._mk === 1 ? pos.half + 0.6 : carLane(pos.half); x += -pos.dz * off; z += pos.dx * off; }
    m.x = x; m.z = z; m.ry = Math.atan2(-pos.dz, pos.dx); m.done = d >= R.len; m.d = d;
  }

  // ---- spacing (plan 1.3, C4): each car is its own trip and knows nothing of the others, so two can stand on one spot. A car that comes
  // up behind another in its lane, going its way, is held back along its own line to keep a gap. How far it is held back is kept per car and
  // lets go only as the day runs (at a third of the distance driven), so a car never jumps forward when the one ahead turns off or arrives,
  // and a paused day stands still. This only changes where a car is drawn: its record, its time and its route are untouched.
  const GAP = 2.5, lagOf = new Map(), spacedLast = new Set(), spot = {};
  let lastSimT = null;
  function spaceCars(list, S) {
    const run = lastSimT === null ? 0 : Math.abs(S.t - lastSimT) * 60 * 11; lastSimT = S.t;
    const cars = [], cell = 14, grid = new Map(), KINDS = window.MVMovers.CAR_KINDS;
    for (const m of list) if (m.tr && m.tr.L && !m.done) { m.lag = 0; m.len = KINDS[m.look.kind].l; cars.push(m); const k = (m.gk = Math.floor(m.x / cell) * 100003 + Math.floor(m.z / cell)); (grid.get(k) || grid.set(k, []).get(k)).push(m); }
    if (cars.length) for (const b of buses.list()) { const k = Math.floor(b.x / cell) * 100003 + Math.floor(b.z / cell); (grid.get(k) || grid.set(k, []).get(k)).push(b); } // a bus keeps its timetable; the cars behind it wait
    for (let it = 0; it < 80; it++) { // a queue settles one car further back each pass, so a long queue takes as many passes
      let moved = false;
      for (const f of cars) {
        const fx = Math.cos(f.ry), fz = -Math.sin(f.ry), gx = Math.floor(f.x / cell), gz = Math.floor(f.z / cell); let push = 0;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
          const l = grid.get((gx + a) * 100003 + gz + b); if (!l) continue;
          for (const ld of l) {
            if (ld === f) continue;
            const vx = ld.x - f.x, vz = ld.z - f.z, along = vx * fx + vz * fz, side = Math.abs(vx * fz - vz * fx), need = (f.len + ld.len) / 2 + GAP;
            if (along < -0.01 || along >= need || side > 1.5 || Math.cos(ld.ry - f.ry) < 0.6) continue;
            if (along <= 0.01 && !ld.fixed && f.id < ld.id) continue; // two on one spot (one household's cars, one route): the later id waits
            push = Math.max(push, need - along);
          }
        }
        if (push > 0.01 && f.d > 0) { f.lag += push; MVRoute.Drive.atS(f.tr.L.D, Math.max(0, f.d - push), spot); f.x = spot.x; f.z = spot.z; f.ry = Math.atan2(-spot.dz, spot.dx); f.d = spot.s; moved = true; }
      }
      if (!moved) break;
      for (const f of cars) { const k = Math.floor(f.x / cell) * 100003 + Math.floor(f.z / cell); if (k !== f.gk) { const o = grid.get(f.gk); if (o) o.splice(o.indexOf(f), 1); (grid.get(k) || grid.set(k, []).get(k)).push(f); f.gk = k; } }
    }
    // held back no less than before, less only as the day runs; and held back more only as fast as the day runs (at worst the car stops), so
    // a car that another cuts in front of brakes rather than jumping back. A car just come into the set takes its place at once, and so
    // does every car while the day is paused (after a seek, or as routes come in).
    const grow = run > 0 ? run + 0.3 : Infinity;
    for (const f of cars) {
      const was = lagOf.get(f.id) || 0, g = spacedLast.has(f.id) ? grow : Infinity, d0 = f.d + f.lag, want = Math.max(0, Math.min(f.lag, was + g), was - run * 0.33);
      if (Math.abs(want - f.lag) > 0.01) { MVRoute.Drive.atS(f.tr.L.D, Math.max(0, d0 - want), spot); f.x = spot.x; f.z = spot.z; f.ry = Math.atan2(-spot.dz, spot.dx); f.d = spot.s; }
      f.lag = want; if (want > 0.01) lagOf.set(f.id, want); else lagOf.delete(f.id);
    }
    spacedLast.clear(); for (const f of cars) spacedLast.add(f.id);
    if (lagOf.size > 4 * cars.length + 50) { const live = new Set(cars.map((m) => m.id)); for (const id of lagOf.keys()) if (!live.has(id)) lagOf.delete(id); }
    S0.held = cars.filter((m) => m.lag > 0.01).length;
  }
  // ---- easing (plan 1.3, C3): a car that comes into the live set (its trip starts, the camera brings it in range, or the cap lets it in)
  // grows to its size over a moment, and one that leaves (it arrives, or goes out of range or over the cap) shrinks away where it was,
  // instead of appearing or vanishing in one frame. Real time, not the day's clock: at any playback speed it reads as an ease.
  const EASE_MS = 300, bornAt = new Map(), lastPose = new Map(), ghosts = [];
  const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

  const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
  const put = (im, n, x, y, z, ry, sx, sy, sz, color) => { Q.setFromAxisAngle(UPV, ry); im.setMatrixAt(n, Mx.compose(P.set(x, y, z), Q, Sc.set(sx, sy, sz))); if (color) im.setColorAt(n, color); };
  const buses = makeBuses(scene, env, { mk, std, part, merge, box, M4, put }); // the bus lines and school buses (plan 1.9)
  const moverOf = (id) => S0.byId.get(id) || buses.get(id);
  const mPerPx = () => 2 * env.dist() * Math.tan((env.fov * Math.PI) / 360) / (env.H() || 1);

  // A trip's route and driven line are let go once it is over, and so are those of trips hours ahead (after the day is wound back): kept, a day's worth
  // was over 1.5 GB. They follow from the plan alone, so a trip the clock comes back to has them worked out again
  const SWEEP_MIN = 30; // simulated minutes between sweeps: one takes about 10 ms
  function sweep(S) {
    S0.sweptAt = S.t; const L = window.H.legs, keep = (id) => S0.byId.has(id) || id === S.selId || id === S0.hoverId || (S0.follow && S0.follow.id === id);
    for (const [r, tr] of cache) if (tr && (tr.R || tr.L) && (r._t < S.t - 5 || r._t > S.t + window.MVMovers.MAX_WALK_MIN) && !keep(r.record_id)) tr.R = tr.L = undefined;
    for (const l of L ? [L.short, L.ret] : []) for (const g of l) if (g.R && S.t > g.t0 + g.dur && !keep(g.rec.record_id)) g.R = g.r = g.tr = undefined;
  }

  function sync(S) {
    const q = env.quality(), cap = window.MVMovers.fullCap(q), cam = env.cam, on = cap > 0 && cam.h < window.MVMovers.CAM_H_MAX && !!window.H && !!H.movers && !!MVPlan.addr && S.view !== 'mini';
    for (const k in I) I[k].visible = on && I[k].count >= 0;
    S0.visible = on; S0.cap = cap;
    crowdSync(S, on ? q : 'light', cam); // the crowd needs no routes: it walks the sidewalks of the street it is on
    buses.place(S, on, cam, Math.max(300, Math.min(4500, cam.h * 3))); buses.draw(mPerPx());
    if (!on) { for (const k in I) I[k].count = 0; S0.live = []; S0.byId.clear(); S0.lastKey = ''; lastPose.clear(); bornAt.clear(); ghosts.length = 0; ringSel.visible = ringHov.visible = false; return; } // (looked for afresh on the way back, even at the same minute and spot)
    ensureRouter(); if (!S0.router) return;
    if (!(Math.abs(S.t - S0.sweptAt) < SWEEP_MIN)) sweep(S);
    const viewR = Math.max(300, Math.min(4500, cam.h * 3)), key = [S.t.toFixed(3), Math.round(cam.x), Math.round(cam.z), Math.round(cam.h), q, S.rm ? 1 : 0, S.filters.size, S0.routes, window.H && H.legs ? H.legs.n : 0].join('|');
    if (key !== S0.lastKey || S0.routes !== S0.lastRoutes || S0.unbuilt) { // (unbuilt: cars whose lines wait for the next frame's budget)
      S0.lastKey = key; S0.lastRoutes = S0.routes;
      S0.live = scan(S, cap, cam, viewR); S0.byId = new Map(S0.live.map((m) => [m.id, m]));
    }
    // draw
    const mpp = mPerPx(), moving = S.playing && !S.rm, now = performance.now(), drawnCars = new Set();
    if (!S.rm) { for (const m of S0.live) placeAt(m, S); if (!S0.noSpacing) spaceCars(S0.live, S); }
    let nT = 0, nS = 0, nC = 0, nCa = 0, nSt = 0, nL = 0, nCar = 0, nMark = 0, mv = 0, nTag = 0;
    for (const m of S0.live) {
      const look = m.look;
      if (S.rm) { // an end mark only: where the trip ends, still
        if (nMark >= MAXPOP) continue;
        const dd = Math.max(1, 12 * mpp), c = C.set(window.H.REC[m.r._vk] ? window.H.REC[m.r._vk].mini : '#ffffff');
        put(I.mark, nMark, m.tr.b[0], 0.2, m.tr.b[1], 0, dd * 0.5, dd * 0.9, dd * 0.5, c); m.x = m.tr.b[0]; m.z = m.tr.b[1]; m.h = dd * 1.8; nMark++; continue;
      }
      if (m.done) { m.gone = true; continue; } m.gone = false;
      if (m.r._mk === 1) {
        const sc = Math.min(8, Math.max(1, (7 * mpp) / (look.h * 1.05))) * (look.h / 1.75); // a figure is at least ~7 px tall at a distance
        const y0 = 0.16;
        m.h = look.h * (sc / (look.h / 1.75)) ;
        m.scale = sc; m.y = y0;
        const seated = look.acc === 'chair';
        const sx = sc, c1 = C.set(window.MVMovers.CLOTH[look.cloth]);
        if (seated) {
          if (nSt >= 48) continue; // seated count limited with the chair mesh
          put(I.torsoSeat, nSt, m.x, y0, m.z, m.ry, sx, sx, sx, c1); put(I.headSeat, nSt, m.x, y0, m.z, m.ry, sx, sx, sx, C.set(window.MVMovers.SKIN[look.skin]));
          put(I.chair, nSt, m.x, y0, m.z, m.ry, sx, sx, sx); nSt++;
          if (nTag < MAXPOP && !m.r._commute) put(I.tag, nTag++, m.x, y0 + 1.32 * sx + 0.1 * sx, m.z, 0, 0.13 * sx, 0.17 * sx, 0.13 * sx, C.set(window.H.REC[m.r._vk] ? window.H.REC[m.r._vk].mini : '#ffffff'));
        } else {
          if (nT >= MAXPOP) continue;
          put(I.torso, nT, m.x, y0, m.z, m.ry, sx, sx, sx, c1); put(I.head, nT, m.x, y0, m.z, m.ry, sx, sx, sx, C.set(window.MVMovers.SKIN[look.skin]));
          if (nTag < MAXPOP && !m.r._commute) put(I.tag, nTag++, m.x, y0 + 1.94 * sx, m.z, 0, 0.13 * sx, 0.17 * sx, 0.13 * sx, C.set(window.H.REC[m.r._vk] ? window.H.REC[m.r._vk].mini : '#ffffff'));
          nT++;
          const tc = C.set(window.MVMovers.TROUSERS[look.trousers]), sph = (m.d / STRIDE % 1) * 2 * Math.PI; m.sph = sph; // legs swing with the ground covered: one cycle per 1.4 m, so they slow and stop with the figure (paused included)
          for (let k = 0; k < 2; k++) {
            const lz = (k ? 1 : -1) * 0.1 * sx, ox = -Math.sin(m.ry) * lz, oz = Math.cos(m.ry) * lz;
            put(I.leg, nL, m.x + ox, y0 + HIP * sx, m.z + oz, m.ry, sx, sx, sx, tc);
            legPh.array[nL * 2] = look.seed % 7 + k * Math.PI + sph; legPh.array[nL * 2 + 1] = look.acc === 'cane' ? 0.6 : 1; nL++;
          }
          if (look.acc === 'cane' && nCa < 48) put(I.cane, nCa++, m.x, y0, m.z, m.ry, sx, sx, sx);
          else if (look.acc === 'stroller' && nC < 24) put(I.stroller, nC++, m.x, y0, m.z, m.ry, sx, sx, sx);
        }
        if (moving) mv++;
        m.h = 1.75 * sx;
      } else {
        const kd = window.MVMovers.CAR_KINDS[look.kind], sc = Math.min(8, Math.max(1, (9 * mpp) / kd.l));
        if (nCar >= MAXPOP) continue;
        const cy = 0.16 + (env.deck ? env.deck(m.x, m.z, Math.cos(m.ry), -Math.sin(m.ry)) : 0); // on the interstate's deck if it drives along it, under it if it crosses
        if (!bornAt.has(m.id)) bornAt.set(m.id, now);
        const e = ease((now - bornAt.get(m.id)) / EASE_MS), ps = { x: m.x, cy, z: m.z, ry: m.ry, sx: kd.l * sc, sy: kd.h * sc * 0.72, sz: kd.w * sc, car: look.car };
        put(I.car, nCar, m.x, cy, m.z, m.ry, ps.sx * e, ps.sy * e, ps.sz * e, C.set(window.MVMovers.CAR_COLORS[look.car])); put(I.carTrim, nCar, m.x, cy, m.z, m.ry, ps.sx * e, ps.sy * e, ps.sz * e); nCar++; m.h = kd.h * sc; m.scale = sc; m.y = cy;
        lastPose.set(m.id, ps); drawnCars.add(m.id);
        if (moving) mv++;
      }
    }
    // cars that left the live set this frame shrink away where they were last drawn
    for (const id of lastPose.keys()) if (!drawnCars.has(id)) { if (!S.rm) ghosts.push({ ...lastPose.get(id), born: now }); lastPose.delete(id); bornAt.delete(id); }
    for (let i = ghosts.length - 1; i >= 0; i--) {
      const g = ghosts[i], e = 1 - ease((now - g.born) / EASE_MS);
      if (e <= 0 || S.rm || nCar >= MAXPOP) { ghosts.splice(i, 1); continue; }
      put(I.car, nCar, g.x, g.cy, g.z, g.ry, g.sx * e, g.sy * e, g.sz * e, C.set(window.MVMovers.CAR_COLORS[g.car])); put(I.carTrim, nCar, g.x, g.cy, g.z, g.ry, g.sx * e, g.sy * e, g.sz * e); nCar++;
    }
    S0.ghosts = ghosts.length;
    // stroller instances share the chair's slot count; keep each mesh's count right
    I.torso.count = nT; I.head.count = nT; I.torsoSeat.count = nSt; I.headSeat.count = nSt; I.chair.count = nSt; I.cane.count = nCa; I.stroller.count = nC; I.leg.count = nL; I.car.count = nCar; I.carTrim.count = nCar; I.mark.count = nMark; I.tag.count = nTag;
    for (const k in I) { I[k].instanceMatrix.needsUpdate = true; if (I[k].instanceColor) I[k].instanceColor.needsUpdate = true; }
    legPh.needsUpdate = true;
    S0.marks = nMark; S0.moving = mv; S0.drawn = nT + nSt + nCar;
    // rings
    const ring = (mesh, id, pulse) => {
      const m = id && moverOf(id);
      if (!m || m.gone) { mesh.visible = false; return; }
      const R = Math.max(1.4, 15 * mpp * 0.5 + 0.6) * (pulse ? 1 + 0.06 * Math.sin(env.clock() * 5) : 1);
      mesh.visible = true; mesh.position.set(m.x, (m.y ?? 0.16) + 0.14, m.z); mesh.scale.set(R, 1, R);
    };
    ring(ringSel, S.selId || S.selBus, true); ring(ringHov, S0.hoverId && S0.hoverId !== S.selId ? S0.hoverId : null, false);
    // follow
    const f = S0.follow;
    if (f) {
      const m = moverOf(f.id);
      if (!m || m.gone || S.rm || performance.now() > f.until) S0.follow = null;
      else { const k = 1 - Math.exp(-env.dt() * 4); cam.x += (m.x - cam.x) * k; cam.z += (m.z - cam.z) * k; }
    }
  }

  // screen-space pick: the nearest live mover within the radius (22 px for a finger, 14 for a mouse)
  function pick(px, py, touch, opts) {
    if (!S0.visible) return null;
    const rad = window.MVMovers.pickRadius(touch); let best = null, bd = rad;
    for (const m of S0.live) {
      if (m.gone || m.x === undefined) continue;
      const hh = (m.h || 1.5) * 0.5, q = view.project(m.x, (m.y ?? 0.16) + hh, m.z); if (q[2] > 1 || q[2] < -1) continue;
      const d = Math.hypot(q[0] - px, q[1] - py); if (d < bd) { bd = d; best = m; }
    }
    for (const m of buses.list()) { // a bus: a vehicle, not a record; a record's own figure beside it wins
      const q = view.project(m.x, m.y + m.h * 0.5, m.z); if (q[2] > 1 || q[2] < -1) continue;
      const d = Math.hypot(q[0] - px, q[1] - py) + (best ? 6 : 0); if (d < bd) { bd = d; best = m; }
    }
    if (best && best.trip) return { id: best.id, bus: best.trip, x: best.x, z: best.z, kind: 'bus' };
    if (best) return { id: best.id, rec: best.r, x: best.x, z: best.z, kind: best.r._mk === 1 ? 'walker' : 'car' };
    // no record here: with opts.crowd, say whether a crowd figure is (a tap explains it; a hover shows nothing)
    if (opts && opts.crowd) for (const m of crowdLive) {
      const q = view.project(m.x, 0.16 + (m.h || 1.7) * 0.5, m.z); if (q[2] > 1 || q[2] < -1) continue;
      if (Math.hypot(q[0] - px, q[1] - py) < rad) return { id: null, kind: 'crowd', x: m.x, z: m.z };
    }
    return null;
  }
  return {
    // the movers' work each frame (scan, routes, placing, instance updates), a running mean in ms; legs: the walks' share of the scan
    sync(S) { const t0 = performance.now(); sync(S); S0.syncMs = S0.syncMs === undefined ? performance.now() - t0 : S0.syncMs * 0.95 + (performance.now() - t0) * 0.05; },
    timing: () => ({ syncMs: S0.syncMs || 0, legMs: S0.legMs || 0 }),
    pick, buses,
    setCrowd(on) { CROWD.on = !!on; },
    crowdOn: () => CROWD.on,
    crowdList: () => crowdLive.map((m) => ({ own: m.key < 0, x: +m.x.toFixed(1), z: +m.z.toFixed(1), d: +m.dist.toFixed(1) })),
    // who is moving within R of the eye, for the sound (city/ear.js): cars, buses, and people with the metres they have walked
    around(ex, ez, R, out) {
      const add = (id, kind, m) => { if (Math.abs(m.x - ex) < R && Math.abs(m.z - ez) < R) out.push({ id, kind, x: m.x, z: m.z, d: m.d || 0 }); };
      for (const m of S0.live) if (!m.gone && !m.done && m.x !== undefined) add(m.id, m.r._mk === 1 ? 'walk' : 'car', m);
      for (const m of buses.list()) add('b' + m.id, 'bus', m);
      for (const m of crowdLive) add(m.look, 'walk', m); // a figure of the crowd keeps its look
      return out;
    },
    // for each car whose line is built and that parks short of its door: how far its parked spot is from where its walk starts (m), and
    // when it parks against when the walk starts (minutes)
    parkDebug() {
      const out = [], q = {};
      for (const [r, tr] of cache) {
        if (!tr || !tr.L || !tr.R) continue; const pk = parkOf(r); if (!pk || !pk.to) continue;
        const W = legRoute(tr.R, false, true, pk.to.m); if (!W) continue;
        MVRoute.Drive.at(tr.L.D, tr.L.D.T, q); out.push({ id: r.record_id, gap: Math.hypot(q.x - W.pts[0][0], q.z - W.pts[0][1]), dt: tr.tEnd - pk.to.t0, m: pk.to.m, whole: pk.to.m > tr.R.len - 45 });
      }
      return out;
    },
    _spacing(on) { S0.noSpacing = !on; lagOf.clear(); spacedLast.clear(); },
    setHover(id) { S0.hoverId = id || null; },
    follow(id, secs = 7) { if (!moverOf(id)) return false; S0.follow = { id, until: performance.now() + secs * 1000 }; return true; },
    stopFollow() { const was = !!S0.follow; S0.follow = null; return was; },
    isFollowing: () => !!S0.follow,
    stats() { return { unbuilt: !!S0.unbuilt, needLine: S0.needLine || 0, held: S0.held || 0, ghosts: S0.ghosts || 0, crowdDebug: { ...CD }, crowd: S0.crowd || 0, live: S0.live.length, cap: S0.cap || 0, drawn: S0.drawn || 0, moving: S0.moving || 0, marks: S0.marks || 0, building: S0.building && !S0.router, graph: S0.router ? { ...S0.router.stats, ms: S0.builtMs } : null, noRoute: S0.noRoute, routes: S0.routes, scans: S0.scans, visible: S0.visible }; },
    list() { return S0.live.map((m) => ({ id: m.id, x: m.x, z: m.z, ry: m.ry, v: m.v, lag: m.lag || 0, kl: m.r._mk !== 1 ? window.MVMovers.CAR_KINDS[m.look.kind].l : 0, done: !!m.done, kind: m.r._mk, d: m.d, sph: m.sph, acc: m.look.acc, age: m.look.age, skin: m.look.skin, len: m.R ? Math.round(m.R.len) : 0, gone: !!m.gone })); },
    debug() { return Object.fromEntries(Object.entries({ ...I, ...Object.fromEntries(Object.entries(CI).map(([k, v]) => ['crowd-' + k, v])) }).map(([k, m]) => [k, { count: m.count, visible: m.visible, order: m.renderOrder, m: Array.from(m.instanceMatrix.array.slice(0, 16)).map((v) => +v.toFixed(2)), layers: m.layers.mask }])); },
    meshes: Object.values(I).concat(Object.values(CI), Object.values(buses.meshes), [ringSel, ringHov]), meshMap: I, crowdMap: CI,
    reset() { cache = new Map(); S0.live = []; S0.byId.clear(); S0.lastKey = ''; },
  };
}
