// ===== Full scale · records in the shared language, and failure flags =====
// The Miniature's arc and head shaders (index.html, `arcVS`), changed for a city 44 km across: widths and heads are in
// SCREEN PIXELS at every height, dashes run in pixels along the arc, and the flags are screen-sized and instanced.
import * as THREE from 'three';

const ARC_N = 48, MAX = 2048;
const DASHC = { solid: 0, long: 1, short: 2, dashdot: 3 }, HEADC = { circle: 0, diamond: 1, square: 2, ring: 3, x: 4, triangle: 5 };
const KINDC = { purchase: 0, income: 0, bill: 0, service: 0, unpaid: 1, fail: 2 };
const col = (h) => new THREE.Color(h);

const COMMON = `
attribute vec3 iStart; attribute vec3 iEnd; attribute vec4 iColor; attribute vec4 iTime; attribute vec4 iStyle; attribute float iId; attribute float iRec;
uniform float uNow; uniform float uHover; uniform float uDim; uniform float uRM; uniform float uSimT; uniform float uMark; uniform vec2 uRes; uniform float uPx; uniform float uHeadPx;
vec3 arcAt(float t){ vec3 p = mix(iStart, iEnd, t); p.y += iTime.z * 4.0 * t * (1.0 - t); return p; }
float markOf(){ return uRM > 0.5 ? 0.0 : clamp(1.0 - (uSimT - iRec) / uMark, 0.0, 1.0); }
bool isHover(){ return abs(iId - uHover) < 0.5; }
vec2 scr(vec4 c){ return c.xy / c.w * uRes * 0.5; }`;
const arcVS = COMMON + `
attribute float aT; attribute float aSide;
varying float vT; varying float vH; varying vec4 vColor; varying vec4 vStyle; varying float vKind; varying float vSide; varying float vLenPx; varying float vA; varying float vMark;
void main(){
  vMark = isHover() ? markOf() : 0.0;
  float h = (uNow - iTime.x) / iTime.y;
  float steady = max(iStyle.w, uRM);
  float stop = iStyle.z;
  float hh = steady > 0.5 ? stop : min(h, stop);
  float t = aT;
  mat4 VP = projectionMatrix * viewMatrix;
  vec4 c0 = VP * vec4(arcAt(t), 1.0);
  vec4 c1 = VP * vec4(arcAt(t < 0.98 ? t + 0.02 : t - 0.02), 1.0);
  vec2 d = scr(c1) - scr(c0); if (t >= 0.98) d = -d;
  d = length(d) > 1e-4 ? normalize(d) : vec2(1.0, 0.0);
  vec2 perp = vec2(-d.y, d.x);
  float hov = isHover() ? 1.6 : 1.0;
  float wpx = (uPx * iColor.w * (steady > 0.5 ? 1.0 : 0.7 + 0.5 * smoothstep(hh - 0.22, hh, t) * step(t, hh)) + 2.4) * 0.5 * hov;
  c0.xy += perp * aSide * wpx * 2.0 / uRes * c0.w;
  if (c0.w < 0.01) c0.xy = vec2(9e3);
  // the arc's length on the screen, from its two ends and its peak
  vec4 ca = VP * vec4(iStart, 1.0), cb = VP * vec4(iEnd, 1.0), cm = VP * vec4(arcAt(0.5), 1.0);
  vLenPx = length(scr(cm) - scr(ca)) + length(scr(cb) - scr(cm));
  vT = t; vH = steady > 0.5 ? 99.0 : h; vColor = iColor; vStyle = iStyle; vKind = iTime.w; vSide = aSide;
  vA = (uHover > -0.5 && abs(iId - uHover) > 0.5) ? uDim : 1.0;
  gl_Position = c0;
}`;
const arcFS = `
uniform float uRM;
varying float vT; varying float vH; varying vec4 vColor; varying vec4 vStyle; varying float vKind; varying float vSide; varying float vLenPx; varying float vA; varying float vMark;
void main(){
  float t = vT, h = vH, stop = vStyle.z, L = 0.3, a;
  if (t > stop + 0.002) discard;
  bool steady = vStyle.w > 0.5 || uRM > 0.5;
  float hh = min(h, stop);
  if (steady) a = 0.95;
  else {
    float trail = smoothstep(hh - L, hh, t) * step(t, hh);
    a = max(trail, 0.25 * step(t, hh));
    if (h > stop) a *= vMark > 0.0 ? 2.8 : 1.0 - smoothstep(stop, stop + (vKind > 1.5 ? 0.55 : L * 1.6), h);
  }
  float s = t * vLenPx, on = 1.0;
  if (vStyle.x > 0.5 && vStyle.x < 1.5) on = step(mod(s, 24.0), 16.0);
  else if (vStyle.x > 1.5 && vStyle.x < 2.5) on = step(mod(s, 11.0), 5.0);
  else if (vStyle.x > 2.5) { float f = mod(s, 30.0); on = step(f, 16.0) + step(22.0, f) * step(f, 26.0); }
  a *= on * vA;
  float e = abs(vSide);
  vec3 c = vColor.rgb;
  if (e > 0.62) c = vec3(0.055, 0.106, 0.18);
  a *= 1.0 - smoothstep(0.92, 1.0, e);
  if (a < 0.02) discard;
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;
const headVS = COMMON + `
attribute vec2 aCorner; attribute float iVis; uniform float uStreet;
varying vec2 vUv; varying vec4 vColor; varying float vShape; varying float vA;
void main(){
  float h = (uNow - iTime.x) / iTime.y, stop = iStyle.z;
  float steady = max(iStyle.w, uRM);
  float s; float a = 1.0; float k = 1.0;
  if (steady > 0.5) s = stop;
  else {
    s = min(h, stop);
    if (h > stop) {
      float f = 1.0 - smoothstep(stop, stop + 0.55, h);
      // from above, a landed failure is marked by its place, below; at street level by its own ×
      a = max(f, (iTime.w > 1.5 ? 0.8 * uStreet : 0.9) * markOf());
      if (iTime.w < 1.5) k = 0.62 + 0.38 * f;
      if (isHover() && markOf() > 0.02) { a = 1.0; k = 1.0; }
    }
  }
  if (h < 0.0 && steady < 0.5) a = 0.0;
  float shape = iStyle.y;
  if (iTime.w > 1.5 && (h >= stop || steady > 0.5)) shape = 6.0;
  else if (iTime.w > 1.5) shape = 0.0;
  vec4 vp = viewMatrix * vec4(arcAt(s), 1.0), c = projectionMatrix * vp;
  float hov = abs(iId - uHover) < 0.5 ? 1.35 : 1.0;
  if (iStyle.w < 0.5) a *= mix(1.0, iVis * (1.0 - smoothstep(320.0, 400.0, length(vp.xyz))), uStreet); // on the street, only what stands in the open and near (one held open always shows)
  c.xy += aCorner * (uHeadPx * 0.5 * hov * k * (a > 0.0 ? 1.0 : 0.0)) * 2.0 / uRes * c.w;
  vUv = aCorner; vColor = iColor; vShape = shape;
  vA = a * ((uHover > -0.5 && abs(iId - uHover) > 0.5) ? uDim : 1.0);
  gl_Position = c;
}`;
const headFS = `
varying vec2 vUv; varying vec4 vColor; varying float vShape; varying float vA;
void main(){
  vec2 p = vUv; float d; float inner = 0.6, outer = 0.86;
  if (vShape > 5.5) { // a failure that has landed: a crimson × on a pale disc, so it reads on brick, grass and the night alike (decision 3.111)
    float r = length(p); if (r > 0.98 || vA < 0.02) discard;
    float x = min(abs(p.x - p.y), abs(p.x + p.y)) * 0.7071;
    gl_FragColor = vec4(r > 0.8 ? vec3(0.055, 0.106, 0.18) : x < 0.15 && max(abs(p.x), abs(p.y)) < 0.5 ? vec3(0.505, 0.028, 0.084) : vec3(0.95, 0.80, 0.84), vA);
    #include <colorspace_fragment>
    return;
  }
  if (vShape < 0.5) d = length(p);
  else if (vShape < 1.5) d = (abs(p.x) + abs(p.y)) * 0.78;
  else if (vShape < 2.5) d = max(abs(p.x), abs(p.y)) * 0.9;
  else if (vShape < 3.5) { float r = length(p); d = abs(r - 0.52) + 0.3; inner = 0.47; outer = 0.62; }
  else if (vShape > 4.5) { vec2 q = p + vec2(0.0, 0.12); d = max(-q.y, 0.866 * abs(q.x) + 0.5 * q.y) * 1.75; }
  else { d = min(abs(p.x - p.y), abs(p.x + p.y)) * 0.7071 * 3.0; if (max(abs(p.x), abs(p.y)) > 0.66) d = 9.0; inner = 0.5; outer = 0.95; }
  if (d > outer) discard;
  vec3 c = d < inner ? vColor.rgb : vec3(0.055, 0.106, 0.18);
  if (vA < 0.02) discard;
  gl_FragColor = vec4(c, vA);
  #include <colorspace_fragment>
}`;

// flags, and the × each folds into (city/fail-marks.js): screen-sized, instanced. Parts: 0 pole, 1 cloth, 2 foot, 3 the ×
const flagVS = `
attribute vec2 aLoc; attribute vec2 aUv; attribute float aPart;
attribute vec3 iPos; attribute vec3 iSize; attribute vec4 iFlag; // vis, count cell (+ 100 at a bus stop), hoist, hover
uniform vec2 uRes; uniform float uScale; uniform float uNum; uniform float uMarkR;
varying vec2 vUv; varying float vPart; varying float vVis; varying float vCell; varying float vHov; varying float vBus; varying float vWide; varying float vMark;
void main(){
  vec4 c = projectionMatrix * viewMatrix * vec4(iPos, 1.0);
  float k = uScale * iSize.x * (1.0 + 0.25 * iFlag.w); // iSize.x: the flag, 1 for a full one from above and at street level the size of a real one at that distance; iSize.y and z: how strong its × is, and its size
  vBus = step(99.5, iFlag.y); vWide = 1.0 + 0.5 * vBus * uNum; // a missed bus's cloth is longer when it carries the bus and the count
  vec2 loc = aLoc; if (aPart == 1.0) loc.x = 1.0 + (loc.x - 1.0) * vWide;
  loc *= k;
  float lift = 1.0 - iFlag.x; // a flag that is going down sinks into the ground
  loc.y -= lift * 30.0 * k;
  if (aPart == 1.0) loc.y -= (1.0 - iFlag.z) * 9.0 * k; // the cloth runs back up the pole at each further failure
  if (aPart == 3.0) loc = iSize.y > 0.02 ? aLoc * uMarkR * iSize.z * uScale * (1.0 + 0.25 * iFlag.w) : vec2(0.0);
  c.xy += loc * 2.0 / uRes * c.w;
  if (c.w < 0.01) c.xy = vec2(9e3);
  vUv = aUv; vPart = aPart; vVis = iFlag.x; vMark = iSize.y; vCell = iFlag.y - 100.0 * vBus; vHov = iFlag.w;
  gl_Position = c;
}`;
const flagFS = `
uniform sampler2D tNum; uniform sampler2D tBus; uniform float uNum; uniform vec3 uRed;
varying vec2 vUv; varying float vPart; varying float vVis; varying float vCell; varying float vHov; varying float vBus; varying float vWide; varying float vMark; uniform float uDark;
void main(){
  vec4 o = vec4(0.0);
  if (vPart < 0.5) o = vec4(0.81, 0.82, 0.84, 1.0);
  else if (vPart < 1.5) {
    float x = vUv.x * vWide; // in lengths of the usual cloth
    if (x > vWide - 0.17 + abs(vUv.y - 0.5) * 0.34) discard;
    o = vec4(uRed, 1.0);
    if (x < 0.08) o.rgb *= 0.82;
    if (vBus > 0.5) { vec2 b = vec2((x - 0.12) * 26.0 / 16.0, vUv.y); if (b.x > 0.0 && b.x < 1.0) o.rgb = mix(o.rgb, vec3(1.0), texture2D(tBus, vec2(b.x, 1.0 - b.y)).a); }
    float nx = x - 0.58 * vBus;
    if (uNum > 0.5 && nx > 0.0) {
      vec2 cell = vec2(mod(vCell, 10.0), floor(vCell / 10.0));
      vec2 uv = (cell + vec2(clamp(nx * 1.15, 0.0, 1.0), vUv.y)) / 10.0; // the cloth's v is 0 at its top edge, as the atlas row's top
      float a = texture2D(tNum, vec2(uv.x, 1.0 - uv.y)).a; o.rgb = mix(o.rgb, vec3(1.0), a);
    }
    if (x < 0.04 || vUv.y < 0.06 || vUv.y > 0.94) o.rgb = vec3(0.055, 0.106, 0.18);
  } else if (vPart < 2.5) o = vec4(0.055, 0.106, 0.18, 0.55);
  else {
    vec2 p = vUv * 2.0 - 1.0; float r = length(p), x = min(abs(p.x - p.y), abs(p.x + p.y)) * 0.7071, w = fwidth(r); if (r > 1.0) discard;
    float arm = (1.0 - smoothstep(0.13 - w * 0.5, 0.13 + w * 0.5, x)) * step(max(abs(p.x), abs(p.y)), 0.46);
    vec3 face = mix(vec3(0.98, 0.90, 0.92) * (1.0 - 0.25 * uDark), vec3(0.505, 0.028, 0.084), arm); // the map's crimson on a pale disc, a little dimmer at night
    o = vec4(mix(face, vec3(0.055, 0.106, 0.18), smoothstep(0.80 - w * 0.5, 0.80 + w * 0.5, r)), vMark * (1.0 - smoothstep(1.0 - w, 1.0, r)));
    if (o.a < 0.02) discard;
    gl_FragColor = o;
    #include <colorspace_fragment>
    return;
  }
  o.a *= smoothstep(0.0, 0.25, vVis);
  if (o.a < 0.02) discard;
  gl_FragColor = o;
  #include <colorspace_fragment>
}`;

export function makeRecords(scene, view) {
  // ---- arcs and heads ----
  const inst = {};
  for (const [name, n] of [['iStart', 3], ['iEnd', 3], ['iColor', 4], ['iTime', 4], ['iStyle', 4], ['iId', 1], ['iRec', 1]]) {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * n), n); a.setUsage(THREE.DynamicDrawUsage); inst[name] = a;
  }
  for (let i = 0; i < MAX; i++) { inst.iId.setX(i, i); inst.iTime.setXYZW(i, -1e6, 1, 0, 0); inst.iRec.setX(i, -1e6); }
  const arcGeo = new THREE.InstancedBufferGeometry(), aT = [], aS = [], pos = [], idx = [];
  for (let i = 0; i <= ARC_N; i++) for (const s of [-1, 1]) { aT.push(i / ARC_N); aS.push(s); pos.push(0, 0, 0); }
  for (let i = 0; i < ARC_N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  arcGeo.setIndex(idx); arcGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); arcGeo.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1)); arcGeo.setAttribute('aSide', new THREE.Float32BufferAttribute(aS, 1));
  const headGeo = new THREE.InstancedBufferGeometry();
  headGeo.setIndex([0, 1, 2, 0, 2, 3]); headGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Array(12).fill(0), 3));
  headGeo.setAttribute('aCorner', new THREE.Float32BufferAttribute([-1, -1, 1, -1, 1, 1, -1, 1], 2));
  for (const [k, a] of Object.entries(inst)) { arcGeo.setAttribute(k, a); headGeo.setAttribute(k, a); }
  const iVis = new THREE.InstancedBufferAttribute(new Float32Array(MAX).fill(1), 1); iVis.setUsage(THREE.DynamicDrawUsage); headGeo.setAttribute('iVis', iVis);
  arcGeo.instanceCount = headGeo.instanceCount = MAX;
  const uni = { uNow: { value: 0 }, uHover: { value: -1 }, uDim: { value: 0.35 }, uRM: { value: 0 }, uPx: { value: 3.2 }, uHeadPx: { value: 17 }, uRes: { value: new THREE.Vector2(1, 1) }, uSimT: { value: 0 }, uMark: { value: 3 }, uStreet: { value: 0 } };
  const arcMesh = new THREE.Mesh(arcGeo, new THREE.ShaderMaterial({ uniforms: uni, vertexShader: arcVS, fragmentShader: arcFS, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
  const headMesh = new THREE.Mesh(headGeo, new THREE.ShaderMaterial({ uniforms: uni, vertexShader: headVS, fragmentShader: headFS, transparent: true, depthWrite: false, depthTest: false }));
  for (const mm of [arcMesh, headMesh]) { mm.frustumCulled = false; mm.layers.set(1); scene.add(mm); }
  arcMesh.renderOrder = 30; headMesh.renderOrder = 31;
  const slotOf = new Map(), slotF = new Array(MAX).fill(null), free = [];
  for (let i = MAX - 1; i >= 0; i--) free.push(i);
  const liftOf = (a, b) => Math.min(2500, Math.max(12, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.22));
  const endsOf = (F) => { const e = MVPlan.recordEnds(F.rec); return F._e || (F._e = { a: e.a, b: e.b, lift: e.a === e.b || (e.a[0] === e.b[0] && e.a[1] === e.b[1]) ? 0 : liftOf(e.a, e.b) }); };
  function write(i, F) {
    const st = H.REC[F.kind], c = col(st.mini), e = endsOf(F), y0 = 8;
    inst.iStart.setXYZ(i, e.a[0], y0, e.a[1]); inst.iEnd.setXYZ(i, e.b[0], y0, e.b[1]);
    inst.iColor.setXYZW(i, c.r, c.g, c.b, st.w * (0.8 + 0.15 * Math.log10((F.rec.amount_gross || 10) + 1)));
    inst.iTime.setXYZW(i, F.born, F.dur, e.lift, KINDC[F.kind]);
    inst.iStyle.setXYZW(i, DASHC[st.dash], HEADC[st.head], F.stop, F.steady ? 1 : 0);
    inst.iRec.setX(i, F.rec._t); iVis.setX(i, 1); iVis.needsUpdate = true; F._vk2 = ''; slotF[i] = F; F._mst = F.steady;
  }
  // a path in screen px at progress s (the same arc as the shader's)
  const V = new THREE.Vector3();
  function worldAt(F, s) { const e = endsOf(F); return V.set(e.a[0] + (e.b[0] - e.a[0]) * s, 8 + e.lift * 4 * s * (1 - s), e.a[1] + (e.b[1] - e.a[1]) * s); }

  // At street level a record's head follows the flags' rule (decision 3.107): hidden behind the buildings in front of it and past 400 m, where
  // hundreds of them used to line up along the horizon, over walls and all. The ends are checked a few at a time as the eye moves
  let eyeKey = '', turnAt = 0;
  function syncStreet() {
    const st = view.street(); uni.uStreet.value = st; if (!st) return;
    eyeKey = view.eyeKey();
    let left = 80, dirty = false;
    for (let n = 0; n < MAX && left > 0; n++) {
      const i = turnAt = (turnAt + 1) % MAX, F = slotF[i]; if (!F || F._vk2 === eyeKey) continue;
      const e = endsOf(F); F._vk2 = eyeKey; F._seen = view.inSight(e.b[0], 8, e.b[1]); left--;
      if (iVis.getX(i) !== (F._seen ? 1 : 0)) { iVis.setX(i, F._seen ? 1 : 0); dirty = true; }
    }
    if (dirty) iVis.needsUpdate = true;
  }
  function syncFlights(S) {
    const ready = !!MVPlan.addr; let dirty = false;
    const live = new Set();
    if (ready) for (const F of S.flights) {
      live.add(F.id);
      let i = slotOf.get(F.id);
      if (i == null) { if (!free.length) continue; i = free.pop(); slotOf.set(F.id, i); write(i, F); dirty = true; }
      else if (slotF[i] !== F) { write(i, F); dirty = true; }
      else if (F._mst !== F.steady) { inst.iStyle.setW(i, F.steady ? 1 : 0); F._mst = F.steady; dirty = true; }
    }
    for (const [id, i] of slotOf) if (!live.has(id)) { inst.iTime.setXYZW(i, -1e6, 1, 0, 0); inst.iStyle.setW(i, 0); inst.iRec.setX(i, -1e6); slotOf.delete(id); slotF[i] = null; free.push(i); dirty = true; }
    if (dirty) for (const a of Object.values(inst)) a.needsUpdate = true;
    uni.uNow.value = S.animNow; uni.uRM.value = S.rm ? 1 : 0; uni.uSimT.value = S.t; uni.uMark.value = (window.App && App.MARK_MIN) || 3;
    uni.uHover.value = S.hoverId && slotOf.has(S.hoverId) ? slotOf.get(S.hoverId) : -1;
    const [w, h] = view.size(); uni.uRes.value.set(w * view.pr(), h * view.pr());
    arcMesh.visible = headMesh.visible = ready;
  }

  // ---- flags ----
  const FMAX = 6000;
  const fi = { iPos: new THREE.InstancedBufferAttribute(new Float32Array(FMAX * 3), 3), iFlag: new THREE.InstancedBufferAttribute(new Float32Array(FMAX * 4), 4), iSize: new THREE.InstancedBufferAttribute(new Float32Array(FMAX * 3).fill(1), 3) };
  fi.iPos.setUsage(THREE.DynamicDrawUsage); fi.iFlag.setUsage(THREE.DynamicDrawUsage); fi.iSize.setUsage(THREE.DynamicDrawUsage);
  const loc = [], uv = [], part = [], fidx = [];
  const addQ = (x0, y0, x1, y1, p) => { const b = loc.length / 2; loc.push(x0, y0, x1, y0, x1, y1, x0, y1); uv.push(0, 0, 1, 0, 1, 1, 0, 1); part.push(p, p, p, p); fidx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  addQ(-5, -3, 5, 3, 2); addQ(-1, 0, 1, 36, 0); addQ(1, 36, 27, 20, 1); addQ(-1, -1, 1, 1, 3);
  // the cloth's quad runs from its top edge (v 0, y 36) down to its bottom (v 1, y 20)
  const flagGeo = new THREE.InstancedBufferGeometry();
  flagGeo.setIndex(fidx); flagGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Array(loc.length / 2 * 3).fill(0), 3));
  flagGeo.setAttribute('aLoc', new THREE.Float32BufferAttribute(loc, 2)); flagGeo.setAttribute('aUv', new THREE.Float32BufferAttribute(uv, 2)); flagGeo.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  flagGeo.setAttribute('iPos', fi.iPos); flagGeo.setAttribute('iFlag', fi.iFlag); flagGeo.setAttribute('iSize', fi.iSize); flagGeo.instanceCount = 0;
  // the count atlas: 10 × 10 cells, 0 is "99+"
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 640; const cx = cv.getContext('2d');
  const drawAtlas = () => { cx.clearRect(0, 0, 640, 640); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; for (let n = 0; n < 100; n++) { const s = n === 0 ? '99+' : String(n); cx.font = `700 ${s.length > 2 ? 30 : 40}px Figtree, system-ui, sans-serif`; cx.fillText(s, (n % 10) * 64 + 28, Math.floor(n / 10) * 64 + 34); } };
  drawAtlas(); const numTex = new THREE.CanvasTexture(cv); numTex.minFilter = THREE.LinearFilter; numTex.generateMipmaps = false;
  if (document.fonts) document.fonts.ready.then(() => { drawAtlas(); numTex.needsUpdate = true; });
  // the bus on a missed bus's flag
  const bc = document.createElement('canvas'); bc.width = bc.height = 64; const bx = bc.getContext('2d'); bx.translate(32, 34); bx.scale(3.2, 3.2); bx.fillStyle = '#fff'; bx.fill(new Path2D(MVPlan.BUS_PATH));
  const busTex = new THREE.CanvasTexture(bc); busTex.minFilter = THREE.LinearFilter; busTex.generateMipmaps = false;
  const fu = { uRes: uni.uRes, uScale: { value: 1 }, tNum: { value: numTex }, tBus: { value: busTex }, uNum: { value: 0 }, uRed: { value: col(H.REC.fail.mini) }, uDark: { value: 0 }, uMarkR: { value: 8 } }; // uMarkR: the ×'s radius in screen px, before the flags' own scale
  const flagMesh = new THREE.Mesh(flagGeo, new THREE.ShaderMaterial({ uniforms: fu, vertexShader: flagVS, fragmentShader: flagFS, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
  flagMesh.frustumCulled = false; flagMesh.layers.set(1); flagMesh.renderOrder = 32; scene.add(flagMesh);
  let shown = [], hoverPin = null;
  // From above, a flag is one size on the screen and shows through everything. It stands where something has just failed and within NEAR of the eye;
  // elsewhere its place shows a × for as long (city/fail-marks.js). On the street (view.street(), 0 above 40 m to 1 at 12 m) it is a
  // real flag, FLAG_M tall, at its building's door or its bus stop: smaller further away, and hidden by the buildings in front of it. Between the
  // two heights each flag moves from one to the other. A hidden flag is still counted: the failure totals never come from what is drawn.
  const FLAG_M = 3.4, FLAG_PX = 36, FLAG_FAR = 400, NEAR = 560, NEAR_FADE = 60, mixN = (a, b, t) => a + (b - a) * t, clamp01 = (x) => Math.max(0, Math.min(1, x));
  const zoomK = (camH) => (camH > 3000 ? 0.7 : 1.15);
  function placeFlag(p, S, st, base, eye) { // sets p._at = [x, y, z], p._k, its flag's size next to a full one seen from above, and p._m and p._ms, how strong its × is and its size
    const d = Math.hypot(p.x - eye[0], eye[1], p.z - eye[2]), low = clamp01((eye[1] / d - 0.06) / 0.2), up = MVFail.up(S, 'full', p, clamp01(1 - (d - NEAR) / NEAR_FADE));
    const k = clamp01(up * 2 - 1) * MVFail.SIZE; // one folds away before the other opens
    p._m = clamp01(1 - up * 2) * (1 - st) * MVFail.mark(S, p); p._ms = 0.6 + 0.4 * low; // seen at a low angle, far ×s crowd along the horizon, so they are smaller there
    if (!st) { p._at = [p.x, 4, p.z]; p._k = k; p._d = 0; return; }
    const q = view.streetPin(p), real = q.clear && q.d < FLAG_FAR ? Math.min(1.6, Math.max(0.3, (FLAG_M * q.pxPerM) / (FLAG_PX * base))) : 0;
    p._at = [mixN(p.x, q.x, st), mixN(4, 0.1, st), mixN(p.z, q.z, st)]; p._k = mixN(k, real, st); p._d = q.d;
  }
  function syncFlags(S, camH) {
    const pins = MVPlan.addr ? MVPlan.syncPins(S) : new Map(), st = view.street(), base = zoomK(camH);
    let n = 0; shown = []; const eye = window.FullView.eye(), [W, Hh] = view.size();
    MVFail.tick(S, 'full', pins, (p) => { const q = view.project(p.x, 4, p.z); return q[2] < 1 && q[0] > 20 && q[0] < W - 20 && q[1] > 40 && q[1] < Hh - 20; });
    fu.uRed.value.set(MVFail.cloth(S.dark)); fu.uDark.value = S.dark || 0;
    for (const p of pins.values()) if (p.vis > 0) { placeFlag(p, S, st, base, eye); if (p._k > 0.02 || p._m > 0.02) shown.push(p); }
    shown.sort((a, b) => (st ? b._d - a._d : a._k - b._k)); // on the street, nearer flags are drawn over further ones; from above, flags over ×s
    if (shown.length > FMAX) shown.length = FMAX;
    for (const p of shown) {
      const hoist = S.rm || S.animNow - p.born > 0.45 ? 1 : (S.animNow - p.born) / 0.45;
      fi.iPos.setXYZ(n, p._at[0], p._at[1], p._at[2]); fi.iSize.setXYZ(n, p._k > 0.02 ? p._k : 0, p._m, p._ms);
      const c = p.recs.length;
      fi.iFlag.setXYZW(n, p.vis * (S.rm ? 1 : Math.min(1, (S.animNow - p.born + 0.6) / 0.5)), (c > 99 ? 0 : c) + (p.stop ? 100 : 0), hoist, hoverPin === p ? 1 : 0);
      n++;
    }
    flagGeo.instanceCount = n; fi.iPos.needsUpdate = fi.iFlag.needsUpdate = fi.iSize.needsUpdate = true;
    fu.uNum.value = camH < 450 ? 1 : 0; // the count only once you are near enough to read it (3.9)
    fu.uScale.value = base * view.pr();
  }
  function pickPin(px, py, S) {
    let best = null, bd = 1e9;
    for (const p of shown) {
      if (p.vis < 0.5) continue;
      const q = view.project(p._at[0], p._at[1], p._at[2]); if (q[2] > 1) continue;
      if (p._k < 0.3) { const d = Math.hypot(px - q[0], py - q[1]); if (p._m > 0.12 && d < 16 && d < bd) { bd = d; best = p; } continue; } // only its × shows
      const k = p._k, up = Math.max(26, 26 * k), dx = px - q[0], dy = py - q[1] + 20 * k; // the box round pole and cloth, never smaller than a finger's
      if (dx > -10 && dx < Math.max(p.stop ? 48 : 32, (p.stop ? 48 : 32) * k) && dy > -up && dy < up) { const d = Math.hypot(dx - 10 * k, dy); if (d < bd) { bd = d; best = p; } }
    }
    return best;
  }
  return {
    sync(S, camH) { syncFlights(S); syncStreet(); syncFlags(S, camH); },
    marked: (F) => F.steady || (uni.uStreet.value > 0.5 ? F._seen !== false : F.kind !== 'fail'), // whether its end mark is drawn, for pointing at it
    pathPoint(F, s) { if (!MVPlan.addr) return [-1e4, -1e4]; const q = view.project(worldAt(F, s).x, worldAt(F, s).y, worldAt(F, s).z); return [q[0], q[1]]; },
    shownFlags: () => shown.map((p) => ({ key: p.key, at: p._at, k: p._k, m: p._m, d: p._d, n: p.recs.length })), // tests
    pickPin, setHover(p) { hoverPin = p; },
    clear() { for (const [id, i] of slotOf) { inst.iTime.setXYZW(i, -1e6, 1, 0, 0); inst.iRec.setX(i, -1e6); slotF[i] = null; free.push(i); } slotOf.clear(); for (const a of Object.values(inst)) a.needsUpdate = true; },
    meshes: [arcMesh, headMesh, flagMesh],
  };
}
