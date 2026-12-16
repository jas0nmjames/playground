// ===== Full scale · movers: records in motion on the plan's streets (decision 3.37) =====
// A mover is a record with a travel mode and a time, going from the household's address to the record's place. Where it is at any
// moment follows from the simulated clock alone (S.t): it leaves home at the record's time, walks or drives the shortest route on the
// plan's streets (city/route.js) at a real pace, and is gone on arrival. So pausing, seeking and rewinding just work, and nothing is
// stored per mover. Each quality caps how many are live, Light only a few (city/movers.js). Walkers use the Miniature's idea:
// the two legs of every walker are one shared instanced mesh whose swing runs in the vertex shader. With reduced motion nothing moves:
// each trip is a still end mark at the place. Drawn with the same care everywhere: no faces, no caricature.
import * as THREE from 'three';
import { FID } from './fs-look.js';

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

function geometries() {
  const G = {};
  // a person faces +x; the origin is on the ground between the feet
  G.torso = part(new THREE.CapsuleGeometry(0.17, 0.34, 3, 10), '#ffffff', M4(0, HIP + 0.3, 0, 0.62, 1, 1)); // wide across the shoulders (z), shallow front to back (x)
  G.head = part(new THREE.SphereGeometry(0.115, 14, 10), '#ffffff', M4(0, HIP + 0.66 + 0.1, 0.0, 0.95, 1.08, 0.95));
  G.leg = part(new THREE.CapsuleGeometry(0.075, 0.66, 3, 6), '#ffffff', M4(0, -0.42, 0));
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
  G.car = merge([box(1, 0.46, 1, '#ffffff', 0, 0.38, 0), box(0.5, 0.3, 0.86, '#ffffff', -0.06, 0.76, 0)]);
  G.carTrim = merge([box(0.52, 0.2, 0.9, '#8fa3b2', -0.06, 0.76, 0), // 0.52: the glass stands proud of the cabin's ends, so no flicker
    ...[[0.31, 0.5], [0.31, -0.5], [-0.31, 0.5], [-0.31, -0.5]].map(([x, z]) => part(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), '#18191c', new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, 0.11, z)))]);
  G.mark = part(new THREE.OctahedronGeometry(1, 0), '#ffffff', M4(0, 1, 0, 0.6, 1, 0.6));
  return G;
}

export function makeMovers(scene, view, env) {
  // env: { clock(), quality(), camera, cam: {x,z,h}, dist(), fov, W(), H(), pr() }
  const G = geometries();
  const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0, ...o });
  // figures draw after the flat ground layers (order 10, like the city's solid parts): the roads draw without a depth test and would paint over them
  const mk = (geo, mat, n, name) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.userData.layer = name; m.visible = false; m.renderOrder = 10; m.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(m); return m; };
  const flat = std(), vcol = std({ vertexColors: true });
  // legs: shared, swing in the vertex shader
  const legGeo = G.leg.clone(), legPh = new THREE.InstancedBufferAttribute(new Float32Array(MAXPOP * 2 * 2), 2); legGeo.setAttribute('aPh', legPh);
  const legMat = std({ vertexColors: false });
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

  const S0 = { routes: 0, lastRoutes: -1, router: null, building: false, live: [], byId: new Map(), lastKey: '', lastReal: -1, hoverId: null, follow: null, builtMs: 0, routes: 0, noRoute: 0, scans: 0, marks: 0, moving: 0, visible: false };
  let cache = new Map(); // record → { a, b, key } | false
  const tripOf = (r) => {
    let t = cache.get(r); if (t !== undefined) return t;
    t = false;
    const home = MVPlan.partySite(r._hh), dp = window.MVMovers.destParty(r), site = dp && MVPlan.partySite(dp);
    if (home && !home.outside && site && !site.outside && home.b !== site.b) t = { a: [home.x, home.z], b: [site.x, site.z], key: home.b + '>' + site.b + '|' + (r._mk === 1 ? 'w' : 'c') };
    cache.set(r, t); return t;
  };
  const dseg = (px, pz, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, t = L2 ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / L2)) : 0; return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t); };
  const lowerBound = (list, t) => { let lo = 0, hi = list.length; while (lo < hi) { const m = (lo + hi) >> 1; if (list[m]._t < t) lo = m + 1; else hi = m; } return lo; };

  function ensureRouter() {
    if (S0.router || S0.building || !MVPlan.county || !window.MVRoute) return;
    S0.building = true; const R = new MVRoute.Router(MVPlan.county.roads), t0 = performance.now();
    R.build(5000).then(() => { S0.router = R; S0.builtMs = Math.round(performance.now() - t0); S0.lastKey = ''; });
  }

  // the live set for this moment: records in motion whose figure is near the camera, nearest first, capped. A figure's place follows from S.t
  // and its route, so this runs each frame (a few thousand cheap tests); new routes are searched a few at a time.
  const pos0 = { x: 0, z: 0, dx: 1, dz: 0, half: 6, leg: 0 };
  function scan(S, cap, cam, viewR) {
    const MV = window.MVMovers, H_ = window.H, router = S0.router, out = [], pending = [];
    for (const [list, win] of [[H_.movers.walk, MV.MAX_WALK_MIN], [H_.movers.car, MV.MAX_CAR_MIN]]) {
      // a trip ends at its record's time (it leaves `dur` before): in motion are the records due within `win`; end marks are those just past
      for (let i = lowerBound(list, S.t - (S.rm ? MV.MARK_MIN : 0)); i < list.length && list[i]._t <= S.t + (S.rm ? 0 : win); i++) {
        const r = list[i]; if (!S.filters.has(r._vk)) continue;
        const tr = tripOf(r); if (!tr || tr.bad) continue;
        const look = r._look || (r._look = MV.look(r._who, r._mk));
        if (S.rm) { const d = Math.hypot(tr.b[0] - cam.x, tr.b[1] - cam.z); if (S.t >= r._t && S.t <= r._t + MV.MARK_MIN && d < viewR * 1.25) out.push({ d, r, id: r.record_id, tr, R: null, look }); continue; }
        if (tr.R === undefined) { const d = dseg(cam.x, cam.z, tr.a, tr.b); if (d <= viewR * 1.4 + 500) pending.push([d, tr]); continue; } // a straight line is never longer than the street route
        const R = tr.R, dur = R.len / look.speed / 60; if (S.t < r._t - dur || S.t > r._t) continue;
        MVRoute.Router.at(R, (S.t - r._t + dur) * 60 * look.speed, pos0);
        const d = Math.hypot(pos0.x - cam.x, pos0.z - cam.z); if (d > viewR * 1.25) continue;
        out.push({ d, r, id: r.record_id, tr, R, look, durMin: dur });
      }
    }
    // routes not yet searched: the nearest first, a few milliseconds' worth a frame (about 0.5 ms each)
    if (pending.length) {
      pending.sort((p, q) => p[0] - q[0]); const t0 = performance.now(), ms = Math.max(4, Math.min(40, env.dt() * 300));
      for (const [, tr] of pending) { if (performance.now() - t0 > ms) break; tr.R = router.route(tr.a[0], tr.a[1], tr.b[0], tr.b[1]); if (tr.R === null) { tr.bad = true; S0.noRoute++; } else S0.routes++; }
    }
    out.sort((p, q) => p.d - q.d);
    if (out.length <= cap) return out;
    // walkers first, up to 60% of the cap: there are about 20 car trips for each walk, and nearest-first alone would show only cars
    const walk = out.filter((m) => m.r._mk === 1).slice(0, Math.ceil(cap * 0.6)), rest = out.filter((m) => m.r._mk !== 1).slice(0, cap - walk.length);
    return walk.concat(rest).sort((p, q) => p.d - q.d);
  }

  const STRIDE = 1.4; // metres per leg cycle
  // A moving car's line from the centre line: half the half-width, as before, except where that leaves no room for a car parked at the kerb
  // (its inner side is about 2.2 m in from the edge). On streets 9-12 m wide it keeps 3.4 m clear of the edge, never nearer the centre than
  // 1.2 m, so cars going opposite ways still pass. Avenues (half-width 7 and up) and the 7 m country roads are unchanged. (M8 review)
  const carLane = (half) => (half >= 4.5 ? Math.min(half * 0.5, Math.max(1.2, half - 3.4)) : half * 0.5);
  const pos = { x: 0, z: 0, dx: 1, dz: 0, half: 6, leg: 0 };
  function placeAt(m, S) {
    const R = m.R, look = m.look, d = Math.max(0, (S.t - m.r._t + m.durMin) * 60 * look.speed);
    MVRoute.Router.at(R, Math.min(d, R.len), pos);
    let x = pos.x, z = pos.z; const inner = pos.leg > 0 && pos.leg < R.pts.length - 2;
    if (inner) { const off = m.r._mk === 1 ? pos.half + 0.6 : carLane(pos.half); x += -pos.dz * off; z += pos.dx * off; }
    m.x = x; m.z = z; m.ry = Math.atan2(-pos.dz, pos.dx); m.done = d >= R.len; m.d = d;
  }

  const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
  const put = (im, n, x, y, z, ry, sx, sy, sz, color) => { Q.setFromAxisAngle(UPV, ry); im.setMatrixAt(n, Mx.compose(P.set(x, y, z), Q, Sc.set(sx, sy, sz))); if (color) im.setColorAt(n, color); };
  const mPerPx = () => 2 * env.dist() * Math.tan((env.fov * Math.PI) / 360) / (env.H() || 1);

  function sync(S) {
    const q = env.quality(), cap = window.MVMovers.fullCap(q), cam = env.cam, on = cap > 0 && cam.h < window.MVMovers.CAM_H_MAX && !!window.H && !!H.movers && !!MVPlan.addr && S.view !== 'mini';
    for (const k in I) I[k].visible = on && I[k].count >= 0;
    S0.visible = on; S0.cap = cap;
    if (!on) { for (const k in I) I[k].count = 0; S0.live = []; S0.byId.clear(); ringSel.visible = ringHov.visible = false; return; }
    ensureRouter(); if (!S0.router) return;
    const viewR = Math.max(300, Math.min(4500, cam.h * 3)), key = [S.t.toFixed(3), Math.round(cam.x), Math.round(cam.z), Math.round(cam.h), q, S.rm ? 1 : 0, S.filters.size, S0.routes].join('|');
    if (key !== S0.lastKey || S0.routes !== S0.lastRoutes) {
      S0.lastKey = key; S0.lastRoutes = S0.routes;
      S0.live = scan(S, cap, cam, viewR); S0.byId = new Map(S0.live.map((m) => [m.id, m]));
    }
    // draw
    const mpp = mPerPx(), moving = S.playing && !S.rm;
    let nT = 0, nS = 0, nC = 0, nCa = 0, nSt = 0, nL = 0, nCar = 0, nMark = 0, mv = 0;
    for (const m of S0.live) {
      const look = m.look;
      if (!S.rm) placeAt(m, S);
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
        } else {
          if (nT >= MAXPOP) continue;
          put(I.torso, nT, m.x, y0, m.z, m.ry, sx, sx, sx, c1); put(I.head, nT, m.x, y0, m.z, m.ry, sx, sx, sx, C.set(window.MVMovers.SKIN[look.skin]));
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
        const cy = 0.16 + (env.deck ? env.deck(m.x, m.z) : 0); // on the interstate's deck, not under it
        put(I.car, nCar, m.x, cy, m.z, m.ry, kd.l * sc, kd.h * sc * 0.72, kd.w * sc, C.set(window.MVMovers.CAR_COLORS[look.car])); put(I.carTrim, nCar, m.x, cy, m.z, m.ry, kd.l * sc, kd.h * sc * 0.72, kd.w * sc); nCar++; m.h = kd.h * sc; m.scale = sc; m.y = cy;
        if (moving) mv++;
      }
    }
    // stroller instances share the chair's slot count; keep each mesh's count right
    I.torso.count = nT; I.head.count = nT; I.torsoSeat.count = nSt; I.headSeat.count = nSt; I.chair.count = nSt; I.cane.count = nCa; I.stroller.count = nC; I.leg.count = nL; I.car.count = nCar; I.carTrim.count = nCar; I.mark.count = nMark;
    for (const k in I) { I[k].instanceMatrix.needsUpdate = true; if (I[k].instanceColor) I[k].instanceColor.needsUpdate = true; }
    legPh.needsUpdate = true;
    S0.marks = nMark; S0.moving = mv; S0.drawn = nT + nSt + nCar;
    // rings
    const ring = (mesh, id, pulse) => {
      const m = id && S0.byId.get(id);
      if (!m || m.gone) { mesh.visible = false; return; }
      const R = Math.max(1.4, 15 * mpp * 0.5 + 0.6) * (pulse ? 1 + 0.06 * Math.sin(env.clock() * 5) : 1);
      mesh.visible = true; mesh.position.set(m.x, 0.3, m.z); mesh.scale.set(R, 1, R);
    };
    ring(ringSel, S.selId, true); ring(ringHov, S0.hoverId && S0.hoverId !== S.selId ? S0.hoverId : null, false);
    // follow
    const f = S0.follow;
    if (f) {
      const m = S0.byId.get(f.id);
      if (!m || m.gone || S.rm || performance.now() > f.until) S0.follow = null;
      else { const k = 1 - Math.exp(-env.dt() * 4); cam.x += (m.x - cam.x) * k; cam.z += (m.z - cam.z) * k; }
    }
  }

  // screen-space pick: the nearest live mover within the radius (22 px for a finger, 14 for a mouse)
  function pick(px, py, touch) {
    if (!S0.visible || !S0.live.length) return null;
    const rad = window.MVMovers.pickRadius(touch); let best = null, bd = rad;
    for (const m of S0.live) {
      if (m.gone || m.x === undefined) continue;
      const hh = (m.h || 1.5) * 0.5, q = view.project(m.x, 0.16 + hh, m.z); if (q[2] > 1 || q[2] < -1) continue;
      const d = Math.hypot(q[0] - px, q[1] - py); if (d < bd) { bd = d; best = m; }
    }
    return best ? { id: best.id, rec: best.r, x: best.x, z: best.z, kind: best.r._mk === 1 ? 'walker' : 'car' } : null;
  }
  return {
    sync, pick,
    setHover(id) { S0.hoverId = id || null; },
    follow(id, secs = 7) { if (!S0.byId.has(id)) return false; S0.follow = { id, until: performance.now() + secs * 1000 }; return true; },
    stopFollow() { const was = !!S0.follow; S0.follow = null; return was; },
    isFollowing: () => !!S0.follow,
    stats() { return { live: S0.live.length, cap: S0.cap || 0, drawn: S0.drawn || 0, moving: S0.moving || 0, marks: S0.marks || 0, building: S0.building && !S0.router, graph: S0.router ? { ...S0.router.stats, ms: S0.builtMs } : null, noRoute: S0.noRoute, routes: S0.routes, scans: S0.scans, visible: S0.visible }; },
    list() { return S0.live.map((m) => ({ id: m.id, x: m.x, z: m.z, kind: m.r._mk, d: m.d, sph: m.sph, acc: m.look.acc, age: m.look.age, skin: m.look.skin, len: m.R ? Math.round(m.R.len) : 0, gone: !!m.gone })); },
    debug() { return Object.fromEntries(Object.entries(I).map(([k, m]) => [k, { count: m.count, visible: m.visible, order: m.renderOrder, m: Array.from(m.instanceMatrix.array.slice(0, 16)).map((v) => +v.toFixed(2)), layers: m.layers.mask }])); },
    meshes: Object.values(I).concat([ringSel, ringHov]), meshMap: I,
    reset() { cache = new Map(); S0.live = []; S0.byId.clear(); S0.lastKey = ''; },
  };
}
