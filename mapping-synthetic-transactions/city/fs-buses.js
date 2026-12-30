// ===== Full scale · buses on their timetable (project plan 1.9) =====
// The city's bus lines and the school buses, driven on the plan's streets from the plan's own timetable (city/transit.js). A bus is a vehicle, not a
// record: its riders are the records, and tapping it lists the ones that fit. Where a bus is follows from the simulated clock alone, so pausing,
// seeking and rewinding just work. With reduced motion no bus is drawn, only the stops. Drawn by fs-movers.js, which lends its helpers, so the
// cars keep their distance behind a bus as they do behind one another.
import * as THREE from 'three';
import { FID } from './fs-look.js';

const CITY = { body: '#f1efe6', band: '#1d6a72', dark: '#23292e', skirt: '#d9d7cd' }, SCHOOL = { body: '#efa51b', dark: '#1d1f22', roof: '#f3f1ea' };
const STOPS_H = 700, SCHOOL_MAX = 60, CITY_MAX = 24, EASE_MS = 300, BUILD_MS = 4;

export function makeBuses(scene, env, { mk, std, part, merge, box, M4, put }) {
  // a body with rounded ends and roof: a side profile pushed across the width; x forward, the origin on the ground at the middle
  const shell = (x0, x1, y0, y1, w, r, color) => {
    const s = new THREE.Shape(), b = 0.09; x0 += b; x1 -= b; y0 += b; y1 -= b;
    s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.closePath();
    return part(new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 4 }), color, M4(0, 0, -(w / 2 - b)));
  };
  const wheel = (x, z, r) => [part(new THREE.CylinderGeometry(r, r, 0.3, 16), '#17181a', new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, r, z)), part(new THREE.CylinderGeometry(r * 0.52, r * 0.52, 0.32, 10), '#9a9da1', new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, r, z))];
  const wheels = (xs, z, r) => xs.flatMap((x) => [...wheel(x, z, r), ...wheel(x, -z, r)]);
  const pillars = (xs, y, h, w, c) => xs.map((x) => box(0.1, h, w, c, x, y, 0));

  // a low-floor city bus, 11.5 m: the line's color along the side, two doors on the kerb side (+z)
  const cityBody = merge([
    shell(-5.75, 5.75, 0.32, 3.0, 2.55, 0.28, CITY.body), box(11.3, 0.42, 2.58, CITY.band, 0, 0.98, 0), box(5.2, 0.24, 1.7, CITY.skirt, -1.6, 3.06, 0),
    ...pillars([-4.1, -2.5, -0.9, 0.7, 2.3, 3.9], 2.0, 1.02, 2.62, CITY.body), ...wheels([3.35, -2.75], 1.14, 0.48),
    box(0.1, 0.5, 0.22, CITY.dark, 5.7, 2.3, 1.42), box(0.1, 0.5, 0.22, CITY.dark, 5.7, 2.3, -1.42), box(0.12, 0.22, 2.4, CITY.dark, 5.72, 0.48, 0), box(0.12, 0.22, 2.4, CITY.dark, -5.72, 0.48, 0),
    box(0.06, 2.1, 0.03, '#c9ccce', 4.55, 1.45, 1.31), box(0.06, 2.1, 0.03, '#c9ccce', -0.2, 1.45, 1.31),
  ]);
  const cityGlass = merge([box(10.2, 0.92, 2.59, '#2c3a44', -0.3, 2.0, 0), box(0.06, 1.35, 2.2, '#2c3a44', 5.75, 1.86, 0), box(0.06, 0.8, 1.9, '#2c3a44', -5.75, 2.1, 0), box(1.15, 2.05, 0.05, '#2c3a44', 4.55, 1.45, 1.28), box(1.3, 2.05, 0.05, '#2c3a44', -0.2, 1.45, 1.28)]);
  const cityLamp = merge([box(0.06, 0.24, 1.5, '#ffb03a', 5.78, 2.74, 0), box(1.1, 0.17, 0.05, '#ffb03a', 3.3, 2.62, 1.29), box(0.06, 0.16, 0.34, '#fff3d6', 5.79, 0.78, 0.92), box(0.06, 0.16, 0.34, '#fff3d6', 5.79, 0.78, -0.92), box(0.06, 0.22, 0.16, '#d8332a', -5.79, 0.98, 1.05), box(0.06, 0.22, 0.16, '#d8332a', -5.79, 0.98, -1.05)]);
  // a school bus, 10.8 m: yellow, a hood in front, black rails, a white roof and a folded stop arm on the street side
  const schoolBody = merge([
    shell(-5.4, 3.7, 0.5, 3.05, 2.42, 0.32, SCHOOL.body), shell(3.4, 5.4, 0.5, 1.72, 2.1, 0.2, SCHOOL.body), box(8.3, 0.06, 1.9, SCHOOL.roof, -0.85, 3.05, 0),
    ...[0.72, 1.28, 2.5].map((y) => box(8.8, 0.07, 2.46, SCHOOL.dark, -0.85, y, 0)), ...pillars([-4.5, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5], 1.92, 0.86, 2.47, SCHOOL.body), ...wheels([4.1, -2.9], 1.05, 0.5),
    box(0.16, 0.26, 2.4, SCHOOL.dark, 5.45, 0.62, 0), box(0.16, 0.26, 2.4, SCHOOL.dark, -5.45, 0.62, 0), box(0.06, 0.6, 1.3, SCHOOL.dark, 5.42, 1.2, 0), box(0.08, 0.34, 0.2, SCHOOL.dark, 3.85, 2.25, 1.36), box(0.08, 0.34, 0.2, SCHOOL.dark, 3.85, 2.25, -1.36),
    part(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 8), '#c22f27', new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(2.1, 1.05, -1.27)),
  ]);
  const schoolGlass = merge([box(8.3, 0.76, 2.44, '#2c3a44', -1.0, 1.92, 0), box(0.06, 0.95, 2.0, '#2c3a44', 3.7, 2.22, 0), box(0.06, 0.8, 1.7, '#2c3a44', -5.4, 1.95, 0), box(0.8, 1.95, 0.05, '#2c3a44', 3.05, 1.6, 1.215)]);
  const schoolLamp = merge([...[0.95, 0.65].flatMap((z, i) => [box(0.06, 0.15, 0.18, i ? '#ffb03a' : '#d8332a', 3.74, 2.88, z), box(0.06, 0.15, 0.18, i ? '#ffb03a' : '#d8332a', 3.74, 2.88, -z), box(0.06, 0.15, 0.18, i ? '#ffb03a' : '#d8332a', -5.44, 2.82, z), box(0.06, 0.15, 0.18, i ? '#ffb03a' : '#d8332a', -5.44, 2.82, -z)]), box(0.06, 0.2, 0.26, '#fff3d6', 5.42, 1.0, 0.86), box(0.06, 0.2, 0.26, '#fff3d6', 5.42, 1.0, -0.86), box(0.06, 0.2, 0.2, '#d8332a', -5.45, 1.05, 1.0), box(0.06, 0.2, 0.2, '#d8332a', -5.45, 1.05, -1.0)]);
  // a stop: a pole with the line's sign, facing the traffic that serves it
  const stopGeo = merge([part(new THREE.CylinderGeometry(0.04, 0.04, 2.7, 6), '#8b9094', M4(0, 1.35, 0)), box(0.04, 0.62, 0.46, CITY.band, 0, 2.4, 0.12), box(0.05, 0.16, 0.34, '#ffffff', 0, 2.52, 0.12)]);

  const paint = std({ vertexColors: true, roughness: 0.5 }), glass = std({ vertexColors: true, roughness: 0.25, emissive: new THREE.Color('#ffd9a0'), emissiveIntensity: 0 }), lamp = new THREE.MeshBasicMaterial({ vertexColors: true });
  const I = {
    city: mk(cityBody, paint, CITY_MAX, 'bus-body'), cityGlass: mk(cityGlass, glass, CITY_MAX, 'bus-glass'), cityLamp: mk(cityLamp, lamp, CITY_MAX, 'bus-lamps'),
    school: mk(schoolBody, paint, SCHOOL_MAX, 'school-bus-body'), schoolGlass: mk(schoolGlass, glass, SCHOOL_MAX, 'school-bus-glass'), schoolLamp: mk(schoolLamp, lamp, SCHOOL_MAX, 'school-bus-lamps'),
  };
  let stops = null, live = [], shown = false; const byId = new Map(), born = new Map(), ST = { drawn: 0, waiting: 0, ms: 0 };

  function stopSigns() {
    const at = window.MVTransit.signs(); stops = mk(stopGeo, paint, at.length, 'bus-stops'); let n = 0; for (const p of at) put(stops, n++, p.x, 0.16, p.z, Math.atan2(-p.dz, p.dx), 1, 1, 1);
    stops.count = n; stops.instanceMatrix.needsUpdate = true;
  }
  // the buses near the camera at this minute, placed on their lines. A line's first use builds it (about a millisecond), a few a frame.
  function place(S, on, cam, viewR) {
    const t0 = performance.now(), MT = window.MVTransit, D = on && MT ? MT.day() : null; live = []; byId.clear(); shown = !!D; ST.waiting = 0;
    if (D && !stops) stopSigns();
    if (stops) stops.visible = !!D && cam.h < STOPS_H;
    if (!D || S.rm) { ST.ms = performance.now() - t0; return live; }
    const R = viewR * 1.25, near = (b) => b[0] < cam.x + R && b[2] > cam.x - R && b[1] < cam.z + R && b[3] > cam.z - R;
    for (const list of [D.city, D.school]) for (const t of list) {
      if (t.t0 > S.t) break; if (!MT.out(t, S.t) || !near(t.box)) continue;
      if (!MT.built(t, S.t) && performance.now() - t0 > BUILD_MS) { ST.waiting++; continue; }
      const p = MT.place(t, S.t, window.MVRoute.Drive, {}); if (!p) continue;
      const d = Math.hypot(p.x - cam.x, p.z - cam.z); if (d > R) continue;
      live.push({ id: t.id, trip: t, kind: t.kind, x: p.x, z: p.z, ry: Math.atan2(-p.dz, p.dx), v: p.v, d, len: MT.LEN, fixed: true, next: p.next, at: p.at });
    }
    live.sort((a, b) => a.d - b.d); let c = 0, s = 0; live = live.filter((m) => (m.kind === 'city' ? c++ < CITY_MAX : s++ < SCHOOL_MAX));
    for (const m of live) byId.set(m.id, m); ST.ms = ST.ms * 0.95 + (performance.now() - t0) * 0.05; return live;
  }
  // from high up (Full scale opens at 900 m after a switch) a bus is a speck among the roofs or behind a tower, so while its own length is under
  // MARK_UNDER px on screen it carries a round marker above the city, like a record's: teal for a city bus, yellow for a school bus. Buses that stand
  // together share one
  const MARK_UNDER = 26, MARK_PX = 20, marks = [];
  const face = (bg, fg) => {
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(48, 48, 39, 0, 7); g.fill();
    g.fillStyle = fg; rr(29, 24, 38, 42, 7); rr(33, 62, 9, 11, 3); rr(54, 62, 9, 11, 3); g.fillStyle = bg; rr(34, 31, 28, 16, 3); g.beginPath(); g.arc(37, 56, 3.4, 0, 7); g.arc(59, 56, 3.4, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, sizeAttenuation: false, depthTest: false, depthWrite: false, fog: false });
  };
  let faces = null;
  function mark(mpp) {
    const k = (2 * Math.tan((env.fov * Math.PI) / 360) * MARK_PX) / (env.H() || 1), at = []; let n = 0;
    for (const m of live) {
      if (m.len / mpp >= MARK_UNDER) break; // (all the buses are about as long)
      if (at.some((a) => a.kind === m.kind && Math.hypot(a.x - m.x, a.z - m.z) < MARK_PX * 1.2 * mpp)) continue; at.push(m);
      faces = faces || { city: face(CITY.band, '#ffffff'), school: face('#f2ab1d', '#1d2126') };
      let s = marks[n]; if (!s) { s = marks[n] = new THREE.Sprite(faces.city); s.center.set(0.5, 0.1); s.layers.set(1); s.renderOrder = 30; s.raycast = () => {}; s.userData.layer = 'bus-marks'; scene.add(s); }
      s.material = faces[m.kind]; s.position.set(m.x, m.y + m.h, m.z); s.scale.set(k, k, 1); s.visible = true; n++;
    }
    ST.marks = n; for (; n < marks.length; n++) marks[n].visible = false;
  }
  function draw(mpp) {
    const n = { city: 0, school: 0 }, now = performance.now(); glass.emissiveIntensity = 0.75 * FID.uNight.value;
    for (const m of live) {
      if (!born.has(m.id)) born.set(m.id, now);
      const k = Math.min(1, (now - born.get(m.id)) / EASE_MS), e = k * k * (3 - 2 * k), sc = Math.min(6, Math.max(1, (14 * mpp) / m.len)), s = sc * Math.max(0.001, e), y = 0.16 + (env.deck ? env.deck(m.x, m.z, Math.cos(m.ry), -Math.sin(m.ry)) : 0), i = n[m.kind]++;
      for (const g of [m.kind, m.kind + 'Glass', m.kind + 'Lamp']) put(I[g], i, m.x, y, m.z, m.ry, s, s, s);
      m.h = 3.1 * sc; m.y = y; m.scale = sc;
    }
    for (const id of born.keys()) if (!byId.has(id)) born.delete(id);
    for (const k in I) { I[k].count = n[k.replace(/Glass|Lamp/, '')]; I[k].visible = I[k].count > 0; I[k].instanceMatrix.needsUpdate = true; }
    ST.drawn = n.city + n.school;
    mark(mpp);
  }
  return { place, draw, get: (id) => byId.get(id), list: () => live, stats: () => ({ ...ST, shown, city: live.filter((m) => m.kind === 'city').length, school: live.filter((m) => m.kind === 'school').length, stops: stops ? stops.count : 0 }), meshes: I, stopMesh: () => stops };
}
