// ===== Medianville · Full scale: the 3D city on the plan (wave 3a) =====
// Loaded only on the first switch to Full scale (never on first page load). Sets and exports window.FullView, which
// implements the view interface in city/README.md. Parts:
//   fs-world.js    the coarse county layer (ground, fields, rivers, roads, rail, runway, toll plaza)
//   fs-kits.js     the six era kits, per building from its era_kit / model / recipe seed, and the massing boxes
//   fs-far.js      the far city: every building as a box from one file (far.json), switched off where the detail stands
//   fs-look.js     look 4: sky, sun from S.t, the surface shader, the post chain
//   fs-records.js  records in the shared language, and failure flags
// Vertical order of everything on the ground is in fs-world.js LAYERS; it never depends on depth-buffer precision.
import * as THREE from 'three';
import { makeSky, makeSkyMap, makeEnv, light, makeSurface, makeLeafyShadow, makePool, FID, Post, SKY, solar, sunHeading } from './fs-look.js';
import { OBLIQUE, frameDistance, denseSpot, clearHeading } from './fs-frame.js';
import { Geo, buildBuilding, furniture, mulberry, FLAT_Y, PLAN } from './fs-kits.js';
import { buildFine, frontGap, planSigns, signGeometry, signPosts, wiresOf } from './fs-fine.js';
import { eraBuilding, eraChunk, eraSigns, nearEdge } from './fs-era.js';
import { lampPools, POOL_ORDER } from './fs-lights.js';
import { nearCars, CAR_FULL } from './fs-fine.js';
import { Atlas } from './fs-atlas.js';
import { decodeFar, makeFar } from './fs-far.js';
import { buildCounty, LAYERS, DETAIL_ORDER } from './fs-world.js';
import { fieldsHi } from './fs-fields.js';
import { SEASON } from './trees.js';
import { makeRecords } from './fs-records.js';
import { makeMovers } from './fs-movers.js';

const DEG = Math.PI / 180, CH = 300, FOV = 30;
// Street level (decision 3.67): the camera may come down to HMIN, an eye height of about 2 m. Above HLOW it is the old orbit camera (pitch 8 to 85, 30 degree lens);
// below it the pitch limit falls to PLOOK (a little above the horizon is allowed), the pitch is blended toward PSTREET as the camera descends, and the lens widens.
let HMAX = 40000; const HMIN = 2, HLOW = 40, PMIN = 8, PMAX = 85, PHOME = 42, PLOOK = -10, PSTREET = 2, FOVMAX = 58, EYE_MARGIN = 0.9;
// Walking at street level (decision 3.95): metres for a drag the height of the screen, metres for each e-fold of zoom once the camera is at HMIN, the longest step
// taken between two collision checks (so a flick can't jump through a house), and the pause (ms) after a zoom reaches the ground before zooming in walks on
const WALK_M = 50, WALK_ZOOM = 18, WALK_STEP = 1, LAND_MS = 250;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const pitchMin = (h) => PLOOK + (PMIN - PLOOK) * sstep(HMIN, HLOW, h); // how far up the camera may look: a little above the horizon at street level, the old floor at 40 m
const streetPitch = (h) => PSTREET + (PHOME - PSTREET) * sstep(HMIN, HLOW, h); // the pitch a descent settles toward: the default at 40 m, near the horizon at 2 m
const fovAt = (h) => FOV + (FOVMAX - FOV) * (1 - sstep(4, HLOW, h)); // the lens widens as the camera nears the street
const QUAL = {
  light: { pr: 1, shadow: 0, post: false, ao: false, samples: 0, detail: 420, kit: 300 },
  balanced: { pr: 1.5, shadow: 2048, post: true, ao: false, samples: 2, detail: 700, kit: 600 },
  high: { pr: 2, shadow: 4096, post: true, ao: true, samples: 4, detail: 900, kit: 800 },
};
const simMinute = () => (window.App && App.S && Number.isFinite(App.S.t) ? App.S.t : 720); // the sim clock, for a default heading
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ---------- typed-array helpers ----------
function toGeometry(p, lat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(p.nrm, 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(p.col, 3, true)); g.setAttribute('aP', new THREE.BufferAttribute(p.pk, 2));
  if (p.lit) g.setAttribute('aL', new THREE.BufferAttribute(p.lit, 4));
  if (lat) g.setAttribute('aLat', new THREE.BufferAttribute(lat, 3));
  g.setIndex(new THREE.BufferAttribute(p.idx, 1));
  g.computeBoundingSphere(); g.userData.spill = spillOf(p);
  return g;
}
// where a chunk's street lamps and lit shop windows stand, noted while its arrays are still here (a phone lets them go once drawn):
// lampLights, below, turns the nearest into real lights. pool: the chunk's lamp pools, else its solid mesh
function lampsOf(p) { const P = p.pos, o = []; for (let i = 0; i + 3 < P.length / 3; i += 4) { const a = i * 3, b = a + 6; o.push([(P[a] + P[b]) / 2, Math.max(2.2, (Math.abs(P[b] - P[a]) / 2 - 0.6) / 1.7) - 0.35, (P[a + 2] + P[b + 2]) / 2]); } return o; }
function spillOf(p) {
  const P = p.pos, N = p.nrm, K = p.pk, A = p.lit, o = [], seen = new Set(); if (!A || !K) return o;
  for (let i = 0; i < p.n; i += 4) {
    if (K[i * 2] !== 7 || P[i * 3 + 1] > 3 || !(A[i * 4 + 2] > 0 && A[i * 4 + 2] < 251)) continue;
    const a = i * 3, b = a + 6, x = (P[a] + P[b]) / 2 + (N[a] / 127) * 1.6, z = (P[a + 2] + P[b + 2]) / 2 + (N[a + 2] / 127) * 1.6, k = Math.round(x / 5) + '_' + Math.round(z / 5) + '_' + A[i * 4 + 2];
    if (!seen.has(k)) { seen.add(k); o.push([x, 2.1, z, [A[i * 4], A[i * 4 + 1], A[i * 4 + 2], A[i * 4 + 3]]]); }
  }
  return o;
}
const V = {
  renderer: null, scene: null, camera: null, sun: null, hemi: null, sky: null, post: null, el: null, canvas: null, W: 1, H: 1, pr: 1,
  mats: {}, meshes: new Map(), built: false, loaded: false, loadP: null,
  cam: { x: 0, z: 0, h: 900, heading: 0 }, fov: 30, pitch: PHOME, pitchT: PHOME, headingT: 0, fly: null,
  q: 'balanced', tilt: false, light: { dk: 0, exposure: 1 }, clock: 0,
  far: new Map(), farCity: null, chunks: new Map(), detail: new Map(), cache: [], pending: [], asked: new Set(), inflight: 0, wantAt: '', frames: 0,
  county: null, world: null, plaza: null, records: null, hl: { ring: null, tint: [] }, ringMesh: null, tintMesh: null,
  fps: { avg: 1 / 60, slow: 0, quiet: 0 }, autoQuality: true, onQualityDrop: null, shadowKey: '',
};
const RC = new THREE.Raycaster(), tmpV = new THREE.Vector3();

// ---------- renderer, scene, lights ----------
function build() {
  if (V.built) return; V.built = true;
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.info.autoReset = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 1, 1e5);
  const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x5a4a3a, 0.5), sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; scene.add(hemi, sun, sun.target);
  scene.fog = new THREE.FogExp2(0xb8c8d8, 1e-5);
  const sky = makeSky(scene);
  Object.assign(V, { canvas, renderer, scene, camera, hemi, sun, sky, sunDir: new THREE.Vector3(0, 1, 0), env: makeEnv(renderer, scene, sky) });
  V.mats = { solid: makeSurface('solid'), flat: makeSurface('flat'), ribbon: makeSurface('ribbon'), ground: makeSurface('solid'), pool: makePool() };
  SEASON.leaf = MVDay.D.leaf; const bare = MVDay.D.bare && MVDay.D.leaf > 0.05; V.mats.leafy = bare ? makeSurface('leafy') : V.mats.solid; V.leafyShadow = bare ? makeLeafyShadow() : undefined; // the day is fixed for a page's life; in winter no crown is left to thin, so the plain material does
  V.flakes = MVDay.D.snow ? MVDay.makeFlakes(THREE) : null; if (V.flakes) scene.add(V.flakes);
  V.mats.ground.polygonOffset = true; V.mats.ground.polygonOffsetFactor = 1; V.mats.ground.polygonOffsetUnits = 1;
  V.post = new Post(renderer); V.skyMap = makeSkyMap(V.post, V.sky);
  const ro = new ResizeObserver(() => { measure(); V.resized = true; }); V._ro = ro; // the canvas is sized in the frame that draws it: sizing it empties it, and the page would show it empty
  V.records = makeRecords(scene, V.api);
  V.atlas = { shop: new Atlas('shop', phoneScreen() ? 0.5 : 1), street: new Atlas('street'), num: new Atlas('num') };
  V.movers = makeMovers(scene, V.api, { clock: () => V.clock, dt: () => V.dtLast || 1 / 60, quality: () => V.q, cam: V.cam, deck: (x, z, hx, hz) => (V.deck ? V.deck(x, z, hx, hz) : 0), inBuilding, eye: () => V.camera.position, dist: () => V.dist || 1000, get fov() { return V.fov; }, W: () => V.W, H: () => V.H });
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  // the graphics card is back: three.js sends every array to it again (its own listener has run by now), but a phone's streets kept none, so they are
  // built again one a frame, and the two pictures drawn only now and then, the sky's light and the shadows, are drawn afresh
  canvas.addEventListener('webglcontextrestored', () => { for (const [k, e] of [...V.detail]) if (e.lean) hideDetail(k); V.skyMap.redo(); V.env.redo(); V.shadowKey = ''; });
}
function measure() { if (!V.el) return; const r = V.el.getBoundingClientRect(); V.W = Math.max(1, r.width); V.H = Math.max(1, r.height); }
const density = () => Math.min(window.devicePixelRatio || 1, QUAL[V.q].pr);
function resize() {
  if (!V.el) return;
  measure(); V.resized = false; V.pr = density();
  V.renderer.setPixelRatio(V.pr); V.renderer.setSize(V.W, V.H, false);
}

// ---------- layers ----------
function addLayer(name, geo, opts = {}) {
  const spec = LAYERS[name] || { y: 0, order: 10, mat: 'solid' };
  if (!geo || geo.empty) return null;
  const p = geo.pack(), g = toGeometry(p, geo.lat && geo.lat.length ? new Float32Array(geo.lat) : null);
  const m = new THREE.Mesh(g, V.mats[spec.mat === 'solid' ? 'solid' : spec.mat]);
  m.renderOrder = opts.order ?? spec.order; m.frustumCulled = opts.cull ?? true; m.userData.layer = name;
  if (spec.mat === 'solid') { m.castShadow = opts.cast ?? true; m.receiveShadow = true; } else m.receiveShadow = true;
  if (opts.visible === false) m.visible = false;
  V.scene.add(still(m)); V.meshes.set(opts.key || name, m); return m;
}

// ---------- the coarse county ----------
async function buildWorld() {
  const county = V.county = MVPlan.county;
  { const b = county.bounds; HMAX = Math.min(40000, Math.round(Math.max(b.x1 - b.x0, b.z1 - b.z0) * 0.75)); V.cam.h = Math.min(V.cam.h, HMAX); } // furthest zoom-out: the county still fits
  const W = V.world = buildCounty(county);
  V.plaza = W.plaza; V.deck = W.deck;
  for (const [name, geo] of Object.entries(W.layers)) { if (name === 'deckMark') continue; const m = addLayer(name, geo, name === 'ground' ? { cull: false } : name === 'solid' ? { key: 'county-solid' } : {}); if (m && name === 'marking') V.markMesh = m; }
  V.meshes.get('ground').material = V.mats.ground;
  showFields();
  // rivers and parks and the like are scenery for picking
  V.scenery = { water: county.water, parks: county.parks, landmarks: county.landmarks.filter((l) => l.org === 'scenery') };
}

// Balanced and High draw the fields as they look on the day (fs-fields.js), built the first time one of them is on, so Light never holds them
function showFields() {
  if (!V.county) return;
  if (V.q !== 'light' && !V.meshes.get('fieldsHi')) { const g = new Geo(); fieldsHi(g, V.county.fields, LAYERS.fieldsHi.y); addLayer('fieldsHi', g); }
  for (const [n, light] of [['fields', true], ['fieldsHi', false]]) { const m = V.meshes.get(n); if (m) m.visible = (V.q === 'light') === light; }
}

// ---------- the far city, and the full records near the camera ----------
const ckey = (cx, cz) => cx + '_' + cz;
// every building's place, size, kind and colours (far.json): what is drawn from a distance, tapped, and walked round. V.far has the chunks'
// keys and order; V.chunks holds the full records of the few chunks fetched so far
const loadFar = () => V.farP || (V.farP = MVPlan.loadFar().then((j) => { V.far = decodeFar(j); }).catch((e) => { V.farP = null; throw e; }));
const FAR_MS = 5; // the most a frame spends building the far city while it comes in
const RETRY_MS = 10000; // a chunk whose file didn't arrive is asked for again after this long
const AHEAD = 450; // metres past the detail's own reach that full records are fetched, so they are in when the camera gets there
// full chunk records are fetched where detail is drawn, or is about to be: round the camera's target, and where a flight will land
function stream() {
  const c = V.cam, f = V.fly && V.fly.b, R = QUAL[V.q].kit + AHEAD, at = [];
  if (f && f.h < 3000) at.push(f);
  if (c.h < 4500 && !(f && Math.hypot(f.x - c.x, f.z - c.z) > 2 * R)) at.push(c); // a long flight fetches where it lands, not what it passes
  const key = V.q + at.map((p) => '|' + Math.round(p.x / 60) + ',' + Math.round(p.z / 60)).join('');
  if (key !== V.wantAt) {
    V.wantAt = key; const want = new Map();
    for (const p of at) for (let cx = Math.floor((p.x - R) / CH); cx <= Math.floor((p.x + R) / CH); cx++) for (let cz = Math.floor((p.z - R) / CH); cz <= Math.floor((p.z + R) / CH); cz++) {
      const k = ckey(cx, cz); if (!V.far.has(k) || V.asked.has(k)) continue;
      const d = Math.hypot((cx + 0.5) * CH - p.x, (cz + 0.5) * CH - p.z); if (d <= R && !(want.has(k) && want.get(k)[2] <= d)) want.set(k, [cx, cz, d]);
    }
    V.pending = [...want.values()].sort((a, b) => a[2] - b[2]);
  }
  while (V.inflight < 6 && V.pending.length) {
    const [cx, cz] = V.pending.shift(), k = ckey(cx, cz); V.asked.add(k); V.inflight++;
    MVPlan.chunk(cx, cz).then((list) => { if (list.length) V.chunks.set(k, { cx, cz, list }); else setTimeout(() => { V.asked.delete(k); V.wantAt = ''; }, RETRY_MS); }).finally(() => { V.inflight--; stream(); }); // the next one goes at once, not at the next frame: a slow frame would hold the fetching up
  }
}
// a mesh that never moves: its place in the scene is worked out once, not every frame
const still = (m) => { m.matrixAutoUpdate = false; return m; };

// ---------- detail: the era kits, 300 m chunk by chunk ----------
// quality tiers of the detail meshes (decision 3.36): 0 Light, 1 Balanced (mid detail, parked cars, signs), 2 High (also wires)
const TIER = { light: 0, balanced: 1, high: 2 };
const POOL_CAP = [192, 24]; // most lamp pools a chunk draws (decision 3.66): desktop, phone (a phone also drops porch lamps)
// the vehicles of the households at a building, from the addresses (plan) joined to the run's household table (real-day.js): a lazy
// lookup by building id, no new file. null when either is not loaded yet or the building has no household there: the car is then decorative.
const vehReady = () => !!(window.H && H.realLoaded && H.party && H.party.size && MVPlan.addr);
function vehOf(b) {
  if (!vehReady()) return null;
  const e = MVPlan.addr.bld.get(b.building_id); if (!e || !e.households.length) return null;
  let n = 0; for (const id of e.households) { const p = H.party.get(id); if (!p || !p.info || p.info.vehicles == null) return null; n += p.info.vehicles; }
  return Math.min(n, 6);
}
// the names of the organizations at a building, from the same two tables, for its sign (fs-fine.js planSigns); null until they are loaded
function orgNamesOf(b) {
  if (!vehReady()) return null;
  const e = MVPlan.addr.bld.get(b.building_id); return e ? e.orgs.map((id) => (H.party.get(id) || {}).name).filter(Boolean) : null;
}
PLAN.gap = (b) => (MVPlan.county ? frontGap(MVPlan.county, b) : null); // driveways end at the street
// one pass over the chunk's buildings. `base`: also the era-kit geometry (first build); the finer parts come from the same records
// and the same seeded streams, so building them later (on a quality change, or when the household data arrives) gives the same chunk.
function runDetail(k, tier, base) {
  const c = V.chunks.get(k); if (!c) return null;
  const out = { solid: new Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new Geo()), own: new Geo(), carL: new Geo(), treeL: new Geo(), lobe: tier >= 1 ? new Geo() : null, rec: null }, fur = new Geo(), poles = [];
  const fine = tier >= 1 ? new Geo() : null, cars = tier >= 1 ? new Geo() : null, marks = { solid: [], fine: [], own: [] }; let decor = false;
  c.list.forEach((b, i) => {
    if (b.use === 'scenery' && !b.h) return;
    out.rec = { win: [], cars: [], lots: [], cond: 0 }; out.solid.rec = out.rec.win;
    buildBuilding(out, b, mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1)); furniture(fur, b, mulberry((b.recipe ^ 0x5bd1e995) >>> 0 || 1), tier >= 2 ? poles : null);
    if (tier >= 1) { decor = buildFine(fine, cars, b, out.rec, vehOf(b), MVPlan.county) || decor; eraBuilding(fine, cars, b, out.rec, MVPlan.county); marks.fine.push([fine.n, b.building_id]); }
    marks.solid.push([out.solid.n, b.building_id]); marks.own.push([out.own.n, b.building_id]); // whose windows are whose (city/day-lights.js)
  });
  if (tier >= 1) eraChunk(fine, cars, c.list, c.cx, c.cz, MVPlan.county, nearEdge((x, z) => (V.far.get(ckey(x, z)) || {}).list, c.cx, c.cz)); // fidelity 3: each era kit's street-side detail
  const r = { tier, carsDecor: decor, noNames: !vehReady(), stale: false, marks, litRev: 0 };
  if (base) Object.assign(r, { solid: out.solid.empty ? null : out.solid.pack(), flat: out.flat.map((g) => (g.empty ? null : g.pack())), fur: fur.empty ? null : fur.pack(), own: out.own.empty ? null : out.own.pack(), carL: out.carL.empty ? null : out.carL.pack(), treeL: out.treeL.empty ? null : out.treeL.pack() });
  // the lab's lobed trees are drawn on Balanced and High only, so Light no longer builds them (M8 review: Light chunks were 24% bigger);
  // a chunk first built on Light gets them on its upgrade, from the same tree phases
  if (out.lobe) r.lobe = out.lobe.empty ? null : out.lobe.pack();
  if (tier >= 1) {
    const plan = planSigns(c.cx, c.cz, c.list, MVPlan.county, orgNamesOf); eraSigns(plan, c.list, c.cx, c.cz, MVPlan.county); signPosts(fine, plan);
    r.sign = signGeometry(plan, (it) => V.atlas[it.type === 'blade' ? 'street' : it.type === 'num' ? 'num' : 'shop'].cell(it.text, it.look));
    const pools = lampPools([fine, out.solid], POOL_CAP[phoneScreen() ? 1 : 0], phoneScreen()); // decision 3.66: one soft warm pool under each lit lamp
    r.fine = fine.empty ? null : fine.pack(); r.cars = cars.empty ? null : cars.pack(); r.parked = cars.parked || null; r.pool = pools.empty ? null : pools.pack(); marks.pool = pools.src;
  }
  if (tier >= 2) { const w = wiresOf(poles).geo; r.wire = w.empty ? null : w.pack(); }
  return r;
}
// the lights follow the records (city/day-lights.js): four bytes a vertex say whose window or lamp it is; filled when a chunk is shown, and once more
// for the chunks on screen when the day's data arrives. Returns whether there was anything to fill.
const LIT = [['solid', 'detail'], ['fine', 'detail-fine'], ['own', 'detail-own'], ['pool', 'detail-pool']];
function relight(e) {
  const d = e.data; if (!d || d.litRev === MVLights.rev || !vehReady()) return false;
  d.litRev = MVLights.rev; e.bytes = null;
  for (const f of ['solid', 'fine', 'own']) if (d[f]) d[f].lit = MVLights.attribute(d[f], d.marks[f]);
  if (d.pool && d.marks.pool) { const src = [d.fine, d.solid], out = new Uint8Array(d.pool.n * 4); d.marks.pool.forEach(([g, i], p) => { const a = src[g] && src[g].lit; for (let v = p * 16; v < p * 16 + 16; v++) out[v] = a ? a[i * 4 + (v & 3)] : (v & 3) === 3 ? 1 : 0; }); d.pool.lit = out; }
  return true;
}
// tests (decision 3.94): the vertices of modeled bare trees (kind 25) and of crowns in the yard tree meshes near the camera
const treeCount = () => { let bare = 0, crown = 0; for (const e of V.detail.values()) { const d = e.entry && e.entry.data; for (const f of ['treeL', 'lobe']) if (d && d[f]) for (let i = 0; i < d[f].n; i++) { const k = d[f].pk[i * 2]; if (k === 25) bare++; else if (k === 8 && d[f].pos[i * 3 + 1] > 2.5) crown++; } } return { bare, crown }; };
const buildDetail = (k) => runDetail(k, TIER[V.q], true);
// bring a cached chunk up to the current quality (or refresh its driveway cars once the household data is in)
function upgradeData(e) {
  const r = runDetail(e.k, TIER[V.q], false); if (!r) return;
  for (const f of ['fine', 'cars', 'wire', 'sign', 'pool', 'lobe', 'parked']) if (r[f] !== undefined) e.data[f] = r[f];
  e.data.marks = r.marks; e.data.litRev = 0; e.data.tier = r.tier; e.data.carsDecor = r.carsDecor; e.data.noNames = r.noNames; e.data.stale = false; e.bytes = null;
}
// decision 3.46: yard trees are two meshes, the faceted base trees on Light and the lab's lobed trees on Balanced and High
const FINE_LAYERS = [['carL', 'detail-carL', [0, 0], false], ['treeL', 'detail-treeL', [0, 0], false], ['lobe', 'detail-lobe', [1, 2], true], ['fine', 'detail-fine', [1, 2], true], ['cars', 'detail-cars', [1, 2], true], ['wire', 'detail-wire', [2, 2], false]];
function addFineMeshes(k, d, meshes) {
  V.fineRev = (V.fineRev || 0) + 1; // for the shadows (updateSun)
  const shown = (t) => TIER[V.q] >= t[0] && TIER[V.q] <= t[1];
  for (const [f, layer, t, shadow] of FINE_LAYERS) if (d[f]) { const trees = f === 'treeL' || f === 'lobe' || f === 'fine', m = new THREE.Mesh(toGeometry(d[f]), trees ? V.mats.leafy : V.mats.solid); if (trees) m.customDepthMaterial = V.leafyShadow; m.renderOrder = 10; m.castShadow = shadow; m.receiveShadow = true; m.userData.layer = layer; m.userData.tier = t; m.visible = shown(t); V.scene.add(still(m)); meshes.push(m); }
  if (d.pool) { const m = new THREE.Mesh(toGeometry(d.pool), V.mats.pool); m.userData.lamps = lampsOf(d.pool); m.renderOrder = POOL_ORDER; m.layers.set(2); m.userData.layer = 'detail-pool'; m.userData.tier = [1, 2]; m.visible = shown([1, 2]); V.scene.add(still(m)); meshes.push(m); }
  for (const sg of d.sign || []) { // lettered signs: one mesh per atlas page used (usually one or two a chunk)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(sg.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(sg.nrm, 3)); g.setAttribute('uv', new THREE.BufferAttribute(sg.uv, 2)); g.setIndex(new THREE.BufferAttribute(sg.idx, 1)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, V.atlas[sg.atlas].page(sg.page).mat); m.renderOrder = 11; m.userData.layer = 'detail-sign'; m.userData.tier = [1, 2]; m.visible = shown([1, 2]); V.scene.add(still(m)); meshes.push(m);
  }
}
function showDetail(k, d) {
  const meshes = [];
  // flat surfaces are painted without a depth test; chunks sharing a layer index would otherwise be sorted by camera distance, and where
  // two overlap (a lot straddling a chunk edge) the winner flipped as the camera moved. A fixed per-chunk tie-break keeps one order.
  let tie = 0; for (const ch of String(k)) tie = (tie * 31 + ch.charCodeAt(0)) % 997; tie *= 1e-5;
  if (d.solid) { const m = new THREE.Mesh(toGeometry(d.solid), V.mats.solid); m.renderOrder = 10; m.castShadow = true; m.receiveShadow = true; m.userData.layer = 'detail'; V.scene.add(still(m)); meshes.push(m); }
  // street furniture (decision 3.27): curbs, poles and fences, one more mesh per chunk, shown on High only
  if (d.fur) { const m = new THREE.Mesh(toGeometry(d.fur), V.mats.solid); m.renderOrder = 10; m.castShadow = true; m.receiveShadow = true; m.userData.layer = 'detail-fur'; m.visible = V.q === 'high'; V.scene.add(still(m)); meshes.push(m); }
  // owner changes at Fox Hollow and grown trees (decision 3.31): one more mesh per chunk, on Balanced and High
  if (d.own) { const m = new THREE.Mesh(toGeometry(d.own), V.mats.leafy); m.customDepthMaterial = V.leafyShadow; m.renderOrder = 10; m.castShadow = true; m.receiveShadow = true; m.userData.layer = 'detail-own'; m.visible = V.q !== 'light'; V.scene.add(still(m)); meshes.push(m); }
  d.flat.forEach((p, i) => { if (!p) return; const m = new THREE.Mesh(toGeometry(p), V.mats.flat); m.renderOrder = DETAIL_ORDER + i * 0.1 + tie; m.receiveShadow = true; m.userData.layer = 'detail-flat'; m.userData.y = FLAT_Y[i]; V.scene.add(still(m)); meshes.push(m); });
  // decision 3.36: the old box cars (Light only), then on Balanced and High mid detail, car kinds, signs; wires on High
  addFineMeshes(k, d, meshes);
  return meshes;
}
function hideDetail(k) {
  const e = V.detail.get(k); if (!e) return; for (const m of e.meshes) { V.scene.remove(m); m.geometry.dispose(); } V.detail.delete(k); V.farCity.show(k, true);
  if (e.lean) { V.cache.splice(V.cache.indexOf(e.entry), 1); dropLettering(); V.cacheBytes = V.cache.reduce((n, o) => n + o.bytes, 0) + atlasBytes(); } // nothing of it is left to keep
}
// The detail cache is capped by bytes, not by count (decision 3.21): about 120 MB (a phone has its own rule, below).
// A chunk costs its packed arrays on the CPU plus about the same again on the GPU once shown; the surface is procedural, so it has no
// textures and that term is 0. The least recently used chunks go first, never the one just added or one on screen.
// A phone (decision 3.92) keeps no copy on the CPU: a chunk's arrays are let go as they reach the GPU, and a chunk that leaves is built again
// if the camera comes back. Its budget, 96 MB, then also limits what is shown: past PHONE_NEAR metres a chunk stays as far-city boxes until there is room.
const PHONE_NEAR = 450;
const phoneScreen = () => { try { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900; } catch (e) { return false; /* no matchMedia */ } };
export const cacheBudget = () => (phoneScreen() ? 96 : 120) * 1048576;
const packBytes = (p) => { let n = 0; if (p) for (const v of Object.values(p)) if (ArrayBuffer.isView(v)) n += v.byteLength; return n; };
const detailBytes = (data, texBytes = 0) => (data ? 2 * (packBytes(data.solid) + packBytes(data.fur) + packBytes(data.own) + packBytes(data.carL) + packBytes(data.treeL) + packBytes(data.lobe) + packBytes(data.fine) + packBytes(data.cars) + packBytes(data.pool) + packBytes(data.wire) + (data.sign || []).reduce((n, f) => n + packBytes(f), 0) + data.flat.reduce((n, f) => n + packBytes(f), 0)) + texBytes : 0);
// the lettering atlases are textures shared by every chunk: counted once, against the same budget
const atlasBytes = () => (V.atlas ? V.atlas.shop.bytes + V.atlas.street.bytes + V.atlas.num.bytes : 0);
// lettering pages no cached chunk uses any more (chunks were let go, or their signs redrawn) are freed
function dropLettering() {
  if (!V.atlas) return;
  const used = { shop: new Set(), street: new Set(), num: new Set() };
  for (const e of V.cache) for (const g of (e.data && e.data.sign) || []) used[g.atlas].add(g.page);
  for (const [n, set] of Object.entries(used)) V.atlas[n].release(set);
}
const letGo = function () { this.array = null; };
// a phone's chunk: count what its new meshes hold, and drop each array once the GPU has it
function lean(entry, meshes) {
  for (const m of meshes) if (m.userData.bytes == null) {
    const g = m.geometry, at = [...Object.values(g.attributes), g.index]; m.userData.bytes = at.reduce((n, a) => n + a.array.byteLength, 0);
    for (const a of at) a.onUpload(letGo);
  }
  // kept: the list of parked cars, for their near form (carTick), and which lettering pages the signs are on (dropLettering)
  const d = entry.data; entry.data = { tier: d.tier, carsDecor: d.carsDecor, noNames: d.noNames, stale: d.stale, litRev: d.litRev, parked: d.parked, sign: (d.sign || []).map((g) => ({ atlas: g.atlas, page: g.page })), flat: [] };
  entry.bytes = meshes.reduce((n, m) => n + m.userData.bytes, 0);
  V.cacheBudget = V.cacheBudget || cacheBudget(); V.cacheBytes = V.cache.reduce((n, e) => n + e.bytes, 0) + atlasBytes();
}
function trimCache(keep) {
  keep.bytes = keep.bytes != null ? keep.bytes : detailBytes(keep.data);
  const budget = V.cacheBudget || (V.cacheBudget = cacheBudget());
  for (const e of V.cache) if (e.bytes == null) e.bytes = detailBytes(e.data);
  let total = V.cache.reduce((n, e) => n + e.bytes, 0) + atlasBytes();
  for (let i = 0; i < V.cache.length && total > budget; ) { const e = V.cache[i]; if (e === keep || V.detail.has(e.k)) { i++; continue; } V.cache.splice(i, 1); total -= e.bytes; }
  dropLettering();
  V.cacheBytes = total;
}
// The contact shadows (High) draw the city's depth once more. Small parts (trim, wires, parked cars, street furniture) of a chunk this far from the eye are a pixel or less there, so they are left out of that extra pass; the picture itself still draws them
const AO_NEAR = 700, SMALL = new Set(['detail-fine', 'detail-cars', 'detail-wire', 'detail-fur']);
function depthLayers() {
  const p = V.camera.position;
  for (const [k, e] of V.detail) {
    const c = V.far.get(k), far = Math.hypot((c.cx + 0.5) * CH - p.x, p.y, (c.cz + 0.5) * CH - p.z) - CH * 0.71 > AO_NEAR; if (e.far === far && e.farOf === e.meshes) continue;
    e.far = far; e.farOf = e.meshes; for (const m of e.meshes) if (SMALL.has(m.userData.layer)) m.layers.set(far ? 2 : 0);
  }
}
function detailTick() {
  carTick();
  const q = QUAL[V.q], cam = V.cam, near = cam.h < 3000;
  const phone = phoneScreen(), Rin = q.kit, Rout = Rin * (phone ? 1.15 : 1.4);
  if (!near) { for (const k of [...V.detail.keys()]) hideDetail(k); return; }
  if (!V.vehSeen && vehReady()) { V.vehSeen = true; for (const e of V.cache) if (e.data && (e.data.carsDecor || e.data.noNames)) e.data.stale = true; } // the day's data is in: driveway cars and signs follow it
  // the day's data has come in: a phone kept no arrays to fill, so a chunk shown before it is built again, one a frame (city/day-lights.js)
  const unlit = (e) => e.lean && e.entry.data && e.entry.data.litRev !== MVLights.rev && vehReady();
  for (const [k, e] of V.detail) if (unlit(e)) { hideDetail(k); break; }
  const tier = TIER[V.q];
  for (const [k, e] of V.detail) { // one shown chunk a frame is brought up to the quality (or refreshed)
    const d = e.entry && e.entry.data; if (!d || (d.tier >= tier && !d.stale) || unlit(e)) continue;
    upgradeData(e.entry); for (const m of e.meshes.filter((m) => m.userData.tier)) { V.scene.remove(m); m.geometry.dispose(); } e.meshes = e.meshes.filter((m) => !m.userData.tier);
    relight(e.entry); addFineMeshes(k, e.entry.data, e.meshes); if (phone) { lean(e.entry, e.meshes); dropLettering(); } else trimCache(e.entry); break;
  }
  for (const e of V.detail.values()) if (!e.lean && e.entry && relight(e.entry)) { // one shown chunk a frame, when the day's data has come in
    for (const [f, layer] of LIT) { const p = e.entry.data[f], m = p && p.lit && e.meshes.find((x) => x.userData.layer === layer); if (m) m.geometry.setAttribute('aL', new THREE.BufferAttribute(p.lit, 4)); }
    break;
  }
  let want = null, wd = 1e18, last = null, ld = 0; // the nearest chunk to add, and the farthest one shown
  for (const [k, c] of V.chunks) {
    const d = Math.hypot((c.cx + 0.5) * CH - cam.x, (c.cz + 0.5) * CH - cam.z);
    if (V.detail.has(k)) { if (d > Rout + 212) hideDetail(k); else if (d > ld) { ld = d; last = k; } continue; }
    if (d < Rin + 100 && d < wd && c.list.length) { wd = d; want = k; }
  }
  if (!want) return;
  if (phone) {
    if (V.cacheBytes > V.cacheBudget) { if (ld > Math.max(wd + 150, PHONE_NEAR)) hideDetail(last); else if (wd > PHONE_NEAR) return; } // full: a nearer chunk takes the farthest one's place
    const e = { k: want, data: buildDetail(want), bytes: 0 }; relight(e); const meshes = e.data ? showDetail(want, e.data) : [];
    V.cache.push(e); if (e.data) lean(e, meshes);
    V.detail.set(want, { meshes, entry: e, lean: true }); V.farCity.show(want, false);
    V.fps.quiet = Math.max(V.fps.quiet, 0.5); return; // the frames that fill the streets in are slow ones, and say nothing about the quality the phone can hold
  }
  let d = V.cache.find((e) => e.k === want);
  if (d) V.cache.splice(V.cache.indexOf(d), 1); else d = { k: want, data: buildDetail(want) };
  if (d.data && (d.data.tier < tier || d.data.stale)) upgradeData(d);
  relight(d); V.cache.push(d); trimCache(d);
  V.detail.set(want, { meshes: d.data ? showDetail(want, d.data) : [], entry: d }); V.farCity.show(want, false);
}
// parked cars near the camera are drawn in full (wheels, windows, lights), the rest in their far form: a chunk swaps its one cars mesh for the
// other as the camera comes within CAR_NEAR of its edge, low enough to see the difference, and lets it go again a little further out. At most one is built a frame.
const CAR_NEAR = 110, CAR_LOW = 90; // at street level the cars right around the eye take a rounded form, picked again every 12 m
function carTick() {
  let built = false; const p = V.camera.position, half = CH / 2;
  for (const [k, e] of V.detail) {
    const d = e.entry && e.entry.data; let near = e.near && e.meshes.includes(e.near) ? e.near : null; // a refreshed chunk has dropped its meshes
    const [cx, cz] = k.split('_').map(Number), away = Math.hypot(Math.max(0, Math.abs(p.x - (cx + 0.5) * CH) - half), Math.max(0, Math.abs(p.z - (cz + 0.5) * CH) - half)), room = near ? 1.4 : 1;
    const want = !!(d && d.parked && V.q !== 'light' && away < CAR_NEAR * room && p.y < CAR_LOW * room);
    const full = want && away < CAR_FULL && p.y < 25, at = near && near.userData.eye;
    if (want && (!near || !!at !== full || (full && Math.hypot(p.x - at.x, p.z - at.z) > 12)) && !built) {
      if (near) { V.scene.remove(near); near.geometry.dispose(); e.meshes = e.meshes.filter((m) => m !== near); near = null; }
      const g = nearCars(d.parked, full ? p : null); built = true;
      if (g) { near = new THREE.Mesh(toGeometry(g), V.mats.solid); near.renderOrder = 10; near.castShadow = near.receiveShadow = true; near.userData.layer = 'detail-cars-near'; near.userData.eye = full ? { x: p.x, z: p.z } : null; near.userData.tier = [1, 2]; V.scene.add(near); e.meshes.push(near); }
    } else if (!want && near) { V.scene.remove(near); near.geometry.dispose(); e.meshes = e.meshes.filter((m) => m !== near); near = null; }
    if (e.lean && near !== (e.near || null)) lean(e.entry, e.meshes); // counted, and let go once drawn, like the rest of a phone's chunk
    e.near = near; for (const m of e.meshes) if (m.userData.layer === 'detail-cars') m.visible = V.q !== 'light' && !near;
  }
}

// where a failure's flag stands on the street: a step out from its building's front and beside the door, or at its bus stop; how far that is from
// the eye, how many screen pixels a metre is there, and whether a building stands between. Worked out again once the eye has moved half a metre
function flagOnStreet(p) {
  const e = V.camera.position, key = Math.round(e.x * 2) + ',' + Math.round(e.y * 2) + ',' + Math.round(e.z * 2) + ',' + V.chunks.size;
  let q = p._st;
  if (!q || q.key !== key) {
    let x = p.x, z = p.z;
    if (!p.stop) { const c = V.chunks.get(ckey(Math.floor(x / CH), Math.floor(z / CH))), b = c && c.list.find((o) => o.building_id === p.key); if (b) { const cs = Math.cos(b.ry), sn = Math.sin(b.ry), v = -b.d / 2 - 1; x = b.x + 1.6 * cs + v * sn; z = b.z - 1.6 * sn + v * cs; } }
    const d = Math.hypot(x - e.x, z - e.z); let clear = d < 420;
    if (clear) { const to = new THREE.Vector3(x - e.x, 3 - e.y, z - e.z), L = to.length(); clear = !rayBuilding(new THREE.Ray(e.clone(), to.normalize()), L - 0.3); }
    q = p._st = { key, x, z, d, clear, pxPerM: 0 };
  }
  const deep = Math.max(0.5, (q.x - e.x) * -V.camera.matrixWorld.elements[8] + (q.z - e.z) * -V.camera.matrixWorld.elements[10]); // depth along the view
  q.pxPerM = (V.camera.projectionMatrix.elements[5] * V.H) / 2 / deep; return q;
}

// ---------- camera ----------
function placeCamera() {
  const c = V.cam, p = V.pitch * DEG, pe = Math.max(V.pitch, 4) * DEG, back = c.h / Math.tan(pe), dist = Math.hypot(back, c.h), cam = V.camera; // below 4 degrees the target recedes no further than h / tan 4
  cam.position.set(c.x + Math.sin(c.heading) * back, c.h, c.z + Math.cos(c.heading) * back);
  if (V.pitch >= 4) cam.lookAt(c.x, 0, c.z); // unchanged above 4 degrees
  else { const L = 100, cp = Math.cos(p); cam.lookAt(cam.position.x - Math.sin(c.heading) * cp * L, c.h - Math.sin(p) * L, cam.position.z - Math.cos(c.heading) * cp * L); }
  if (V.sky) V.sky.dome.position.copy(cam.position); // the sky dome rides with the camera, so it never ends
  cam.near = c.h < HLOW ? 0.25 + (Math.max(0.5, dist * 0.008) - 0.25) * sstep(HMIN, HLOW, c.h) : Math.max(0.5, dist * 0.008); cam.far = Math.max(25000, dist * 40);
  V.fov = fovAt(c.h);
  cam.aspect = V.W / V.H; cam.fov = V.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  V.dist = dist;
  FID.uPxM.value = (2 * Math.tan(V.fov * DEG / 2)) / (V.H * V.pr); FID.uMinHalf.value = 0.7 * (2 * dist * Math.tan(V.fov * DEG / 2)) / (V.H * V.pr);
}
// street-level collision: the eye stays out of every building it is lower than (plus a margin) and slides along the wall; the ground is y = 0.
// false when it is still against something, as in a gap too narrow to stand in
function keepEyeOut() {
  const c = V.cam; if (c.h >= 80) return true;
  for (let pass = 0; pass < 3; pass++) {
    const p = Math.max(V.pitch, 4) * DEG, back = c.h / Math.tan(p), ex = c.x + Math.sin(c.heading) * back, ez = c.z + Math.cos(c.heading) * back;
    const cx = Math.floor(ex / CH), cz = Math.floor(ez / CH); let moved = false;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const ch = V.far.get(ckey(cx + i, cz + j)); if (!ch) continue;
      for (const b of ch.list) {
        if (!(b.h > 0) || c.h >= b.h + 0.5) continue;
        const dx = ex - b.x, dz = ez - b.z; if (dx * dx + dz * dz > (b.w + b.d + 8) ** 2) continue;
        const cs = Math.cos(b.ry), sn = Math.sin(b.ry), u = dx * cs - dz * sn, v = dx * sn + dz * cs, hw = b.w / 2 + EYE_MARGIN, hd = b.d / 2 + EYE_MARGIN;
        if (Math.abs(u) >= hw || Math.abs(v) >= hd) continue;
        const pu = hw - Math.abs(u), pv = hd - Math.abs(v); let nu = u, nv = v;
        if (pu < pv) nu = Math.sign(u || 1) * hw; else nv = Math.sign(v || 1) * hd;
        const mx = (nu - u) * cs + (nv - v) * sn, mz = -(nu - u) * sn + (nv - v) * cs; // back to the plan
        c.x += mx; c.z += mz; moved = true; break;
      }
      if (moved) break;
    }
    if (!moved) return true;
  }
  return false;
}
// whether a point on the ground is inside a building's footprint (plus a margin); null while the buildings have not loaded. The background crowd
// (decision 3.68) asks this once per 10 m of sidewalk, so no one walks through a building that stands on the sidewalk's line
function inBuilding(x, z, margin = 0.3) {
  if (!V.far.size) return null;
  const cx = Math.floor(x / CH), cz = Math.floor(z / CH);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    if ((i && Math.abs(x - (cx + (i > 0 ? 1 : 0)) * CH) > 60) || (j && Math.abs(z - (cz + (j > 0 ? 1 : 0)) * CH) > 60)) continue; // a neighbour only near its edge
    const ch = V.far.get(ckey(cx + i, cz + j)); if (!ch) continue;
    for (const b of ch.list) {
      if (!(b.h > 0)) continue;
      const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > (b.w + b.d + 4) ** 2) continue;
      const cs = Math.cos(b.ry), sn = Math.sin(b.ry), u = dx * cs - dz * sn, v = dx * sn + dz * cs;
      if (Math.abs(u) < b.w / 2 + margin && Math.abs(v) < b.d / 2 + margin) return true;
    }
  }
  return false;
}
function groundHit(px, py) {
  RC.setFromCamera(new THREE.Vector2((px / V.W) * 2 - 1, -(py / V.H) * 2 + 1), V.camera);
  const o = RC.ray.origin, d = RC.ray.direction; if (d.y > -1e-4) return null;
  const t = -o.y / d.y; return [o.x + d.x * t, o.z + d.z * t];
}
// below HLOW the camera turns and tilts about the eye, not about the far point it looks at: an orbit there swung the eye tens of metres along the street
// at every small turn or tilt of a two-finger gesture (Jason, on the PR 200 preview, Dec 15)
const backOf = () => V.cam.h / Math.tan(Math.max(V.pitch, 4) * DEG);
function eyeXZ() { const c = V.cam, b = backOf(); return [c.x + Math.sin(c.heading) * b, c.z + Math.cos(c.heading) * b]; }
function pinEye(e) { const c = V.cam, b = backOf(); c.x = e[0] - Math.sin(c.heading) * b; c.z = e[1] - Math.cos(c.heading) * b; }
function aboutEye(fn) { const e = V.cam.h < HLOW ? eyeXZ() : null; fn(); if (e) pinEye(e); }
// move the eye m metres the way it faces (back if negative), stopping at buildings and sliding along their walls
function walkAhead(m) {
  const c = V.cam, n = Math.ceil(Math.abs(m) / WALK_STEP), d = n ? m / n : 0, bd = MVPlan.county.bounds;
  V.zoomSpot = null; V.landT = 0;
  let free = keepEyeOut();
  for (let i = 0; i < n; i++) {
    const x = c.x, z = c.z; c.x -= Math.sin(c.heading) * d; c.z -= Math.cos(c.heading) * d;
    const ok = keepEyeOut(); if (free && !ok) { c.x = x; c.z = z; break; } // a gap between houses too narrow to stand in: stop short of it, or the walls would push the eye back and forth
    free = ok;
  }
  c.x = clamp(c.x, bd.x0 - 2000, bd.x1 + 2000); c.z = clamp(c.z, bd.z0 - 2000, bd.z1 + 2000);
}
// how far the eye can see at its own height along a heading before a building stands in the way
const LAND_LOOK = 60, LAND_WALL = 9;
function clearAhead(e, heading) { const b = rayBuilding(new THREE.Ray(new THREE.Vector3(e[0], HMIN, e[1]), new THREE.Vector3(-Math.sin(heading), 0, -Math.cos(heading))), LAND_LOOK); return b ? hitT : LAND_LOOK; }
// the nearest street to a point: where on it, and which way it runs
function nearStreet(x, z, within) {
  let best = null, bd = within;
  for (const r of MVPlan.county.roads) for (let i = 1; i < r.pts.length; i++) {
    const [ax, az] = r.pts[i - 1], dx = r.pts[i][0] - ax, dz = r.pts[i][1] - az, l2 = dx * dx + dz * dz; if (!l2) continue;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < bd) { bd = d; best = { x: px, z: pz, name: r.name, along: Math.atan2(-dx, -dz) }; }
  }
  return best;
}
// Decision 3.101: a zoom that ends on the street with a wall in its face turns to look along the street, the shorter way round. Where no
// way is open (a gap between two houses), it steps out onto the street first. A landing with a view is left exactly as it was aimed
function faceStreet() {
  if (!V.loaded || !V.far.size) return;
  keepEyeOut(); const e = eyeXZ(), h0 = V.headingT; if (clearAhead(e, h0) > LAND_WALL) return;
  const turn = (h) => { const d = h - h0; return d - 2 * Math.PI * Math.round(d / (2 * Math.PI)); };
  const pick = (from, st) => {
    const ways = []; for (let k = 0; k < 24; k++) ways.push([h0 + (k * Math.PI) / 12, 0]);
    if (st) ways.push([st.along, 25], [st.along + Math.PI, 25]); // down the street is worth more than an equally open yard
    let b = null; for (const [h, plus] of ways) { const far = clearAhead(from, h), s = far + (far > 20 ? plus : 0) - 8 * Math.abs(turn(h)); if (!b || s > b.s) b = { h: h0 + turn(h), far, s }; }
    return b;
  };
  const st = nearStreet(e[0], e[1], 45); let to = pick(e, st);
  const gap = clearAhead(e, to.h + Math.PI / 2) + clearAhead(e, to.h - Math.PI / 2) < 8; // a way out between two walls: a slot, not a view
  if ((to.far < 20 || gap) && st) {
    to = pick([st.x, st.z], st); const b = HMIN / Math.tan(Math.max(V.pitchT, 4) * DEG);
    FullView.flyTo({ x: st.x - Math.sin(to.h) * b, z: st.z - Math.cos(to.h) * b, h: HMIN, heading: to.h, pitch: V.pitchT }, { level: true, eye: true });
  } else if (window.App && App.S && App.S.rm) FullView.turn(to.h - h0, true); else V.headingT = to.h;
}
function flyUpdate(dt) {
  const f = V.fly; if (!f) { aboutEye(() => { V.pitch += (V.pitchT - V.pitch) * Math.min(1, dt * 8); V.cam.heading += (V.headingT - V.cam.heading) * Math.min(1, dt * 8); }); return; }
  f.t += dt / f.dur; const u = f.t >= 1 ? 1 : ease(f.t), k = (u - f.u) / (1 - f.u || 1), c = V.cam; f.u = u; // k: this frame's share of what is left of the flight
  c.x = f.a.x + (f.b.x - f.a.x) * u; c.z = f.a.z + (f.b.z - f.a.z) * u;
  // the height arcs up in the middle of a long flight, so the move reads as a flight
  const lh = Math.log(f.a.h) + (Math.log(f.b.h) - Math.log(f.a.h)) * u + f.hop * Math.sin(Math.PI * u);
  c.h = clamp(Math.exp(lh), HMIN, HMAX);
  // it turns and tilts on the way, toward a target that may still change (a turn or a tilt asked for in the air). With the tilt left for after the landing, a camera going up from the street was thrown back hundreds of metres
  c.heading += (f.b.heading - c.heading) * k; V.headingT = c.heading; V.pitch += (V.pitchT - V.pitch) * k;
  if (f.eye) pinEye([f.eye[0] + (f.eye[2] - f.eye[0]) * u, f.eye[1] + (f.eye[3] - f.eye[1]) * u]);
  if (f.t >= 1) { V.fly = null; f.resolve(); }
}

// ---------- the quality ladder and the shadow box ----------
function applyQuality() {
  const q = QUAL[V.q]; resize();
  V.renderer.shadowMap.enabled = q.shadow > 0;
  if (q.shadow) { V.sun.castShadow = true; if (V.sun.shadow.mapSize.x !== q.shadow) { V.sun.shadow.mapSize.set(q.shadow, q.shadow); if (V.sun.shadow.map) { V.sun.shadow.map.dispose(); V.sun.shadow.map = null; } } } else V.sun.castShadow = false;
  showFields();
  for (const m of V.scene.children) if (m.userData && m.userData.layer === 'detail-fur') m.visible = V.q === 'high'; else if (m.userData && m.userData.layer === 'detail-own') m.visible = V.q !== 'light'; else if (m.userData && m.userData.tier) m.visible = TIER[V.q] >= m.userData.tier[0] && TIER[V.q] <= m.userData.tier[1];
  V.shadowKey = ''; V.fps.slow = 0; V.fps.quiet = 1.5; V.fps.avg = 1 / 40;
}
function updateSun() {
  const q = QUAL[V.q], c = V.cam, R = c.h < 12 ? 130 : Math.min(q.kit * 0.9, 420), s = V.sun; s.shadow.normalBias = c.h < 12 ? 0.05 : 0.3; s.shadow.bias = -0.0003;
  s.position.set(c.x + V.sunDir.x * 800, V.sunDir.y * 800, c.z + V.sunDir.z * 800); s.target.position.set(c.x, 0, c.z);
  const sc = s.shadow.camera; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 10; sc.far = 1800; sc.updateProjectionMatrix();
  const key = [Math.round(c.x / 25), Math.round(c.z / 25), Math.round(V.sunDir.y * 200), Math.round(V.sunDir.x * 100), Math.round(V.sunDir.z * 100), V.detail.size, V.fineRev, V.q].join('|'); // (round noon the sun turns while its height stands still)
  if (key !== V.shadowKey) { V.shadowKey = key; V.renderer.shadowMap.needsUpdate = true; }
}

// the nearest street lamps and lit shop windows are real lights at street level: they fall on walls, cars and people, not only on the ground.
// The number of lights is fixed (a change would rebuild every shader); a phone has fewer. Picked again every 3 m walked
const LAMPS = []; let lampKey = '';
function lampLights() {
  const e = V.camera.position, on = V.q !== 'light' && FID.uLamp.value > 0.01 && V.cam.h < 30, N = phoneScreen() ? 6 : 14;
  if (!LAMPS.length) for (let i = 0; i < N; i++) { const p = new THREE.PointLight(0xffb066, 0, 28, 1.6); V.scene.add(p); LAMPS.push(p); }
  const d = V.camera.getWorldDirection(new THREE.Vector3()), t = simMinute(), key = [Math.round(e.x / 3), Math.round(e.z / 3), Math.round(Math.atan2(d.x, d.z) * 4), V.detail.size, on, Math.round(t / 10), MVLights.rev].join();
  if (key !== lampKey) {
    lampKey = key; const all = [], shop = [], add = (o, x, y, z, far, s) => { const dx = x - e.x, dz = z - e.z, D = Math.hypot(dx, dz); if (D < far) o.push([x, y, z, D - 0.5 * (dx * d.x + dz * d.z), s]); };
    if (on) for (const c of V.detail.values()) for (const m of c.meshes) {
      for (const p of m.userData.lamps || []) add(all, p[0], p[1], p[2], 90, false);
      for (const p of (m.geometry && m.geometry.userData.spill) || []) if (Math.abs(p[0] - e.x) < 60 && Math.abs(p[2] - e.z) < 60) { const s = MVLights.state(p[3], t); if (s[0] >= 0.5 && s[1] >= 1) add(shop, p[0], p[1], p[2], 60, true); }
    }
    const near = (a, b) => a[3] - b[3]; all.sort(near); shop.sort(near); const pick = all.slice(0, Math.ceil(N * 0.57)); pick.push(...shop.slice(0, N - pick.length));
    LAMPS.forEach((p, i) => { const a = pick[i]; p.userData.k = a ? (a[4] ? 0.24 : 1) : 0; if (a) { p.color.set(a[4] ? 0xffc890 : 0xffb066); p.position.set(a[0], a[1], a[2]); } });
  }
  for (const p of LAMPS) p.intensity = 15 * p.userData.k * FID.uLamp.value;
}
const lerpLight = (dk) => 0.95 - 0.83 * dk; // how bright a falling flake is by day and by night

// ---------- frame ----------
function frame(S, dtA, dt = dtA) {
  if (!V.built || !V.el) return;
  V.frames++; V.clock += dtA;
  if (V.resized || density() !== V.pr) resize(); // a new size, or the window has moved to a sharper or a softer screen
  if (V.fps && V.loaded) fpsTick(dt);
  flyUpdate(dt);
  V.cam.h = clamp(V.cam.h, HMIN, HMAX); { const lo = pitchMin(V.cam.h); V.pitchT = clamp(V.pitchT, lo, PMAX); V.pitch = clamp(V.pitch, lo, PMAX); }
  { // in a gap too narrow to stand in, the walls would push the eye back and forth on every frame: it stands still half way, until something moves it
    const e = eyeXZ(), s = V.stuck; V.stuck = null;
    if (!keepEyeOut()) { if (s && Math.hypot(e[0] - s[0], e[1] - s[1]) < 0.01) V.stuck = s; else { const a = eyeXZ(); if (!keepEyeOut()) { const b = eyeXZ(); V.stuck = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } } if (V.stuck) pinEye(V.stuck); }
  }
  placeCamera();
  const L = V.light = light(S.t, { sun: V.sun, hemi: V.hemi, sky: V.sky, sunDir: V.sunDir });
  V.skyMap.update(); V.env.update(S.t);
  { const rich = V.q !== 'light' && !S.rm; // Balanced and High: cloud shadows over the ground and roofs, trees swaying in the wind
    FID.uWindT.value = V.clock % 6000; FID.uCloud.value = rich ? 0.2 * L.sunUp : 0; FID.uSway.value = rich ? 1 : 0; FID.uFid.value = V.q !== 'light' ? 1 : 0; V.mats.pool.visible = FID.uLamp.value > 0.004; }
  if (V.atlas) { V.atlas.shop.setNight(FID.uNight.value); V.atlas.street.setNight(FID.uNight.value); V.atlas.num.setNight(FID.uNight.value); }
  const fogH = Math.max(V.cam.h, 600), hc = SKY.hor.clone().lerp(SKY.zen, 0.25).multiplyScalar(0.85);
  V.scene.fog.color.copy(hc); V.scene.fog.density = 1.6 / (fogH * 10 + 6000) * L.fog;
  if (MVDay.D.snow && !V.flakes) { V.flakes = MVDay.makeFlakes(THREE); V.scene.add(V.flakes); } // the day's weather can come in after the city is built
  if (V.flakes) { const f = V.flakes, u = f.material.uniforms, b = clamp(V.dist * 0.7, 30, 500); f.visible = !S.rm; u.uT.value = V.clock; u.uBox.value = b; u.uAt.value.copy(V.camera.position).addScaledVector(V.camera.getWorldDirection(tmpV), b * 0.5); u.uPx.value = 3 * V.pr; u.uLight.value = lerpLight(L.dk); }
  if (V.markMesh) V.markMesh.visible = V.cam.h < 3500;
  if (V.loaded) { stream(); detailTick(); V.farCity.build(V.cam.x, V.cam.z, FAR_MS); }
  updateSun(); lampLights();
  updateHighlights();
  V.records.sync(S, V.cam.h);
  V.dtLast = Math.min(dt, 0.1); V.movers.sync(S);
  render(S, L);
}
function render(S, L) {
  const r = V.renderer, q = QUAL[V.q], cam = V.camera; r.info.reset();
  const post = q.post || V.tilt;
  cam.layers.enable(2);
  if (!post) {
    r.setRenderTarget(null); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = L.exposure; r.render(V.scene, cam);
    r.toneMapping = THREE.NoToneMapping;
  } else {
    const P = V.post, w = r.domElement.width, h = r.domElement.height; P.size(w, h, q.samples);
    const ao = q.ao;
    if (ao) { depthLayers(); const su = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; cam.layers.set(0); V.scene.overrideMaterial = P.depthOnly; // (the shadow map is drawn with the picture, which sees every layer)
      r.setRenderTarget(P.RT.depth); r.setClearColor(0, 1); r.clear(); r.render(V.scene, cam); V.scene.overrideMaterial = null; cam.layers.enable(2); r.shadowMap.needsUpdate = su; }
    r.setRenderTarget(P.RT.scene); r.render(V.scene, cam);
    let src = P.RT.scene.texture;
    if (ao) {
      const ip = cam.projectionMatrixInverse; P.aoMat.uniforms.uProj.value.copy(cam.projectionMatrix); P.aoMat.uniforms.uInvProj.value.copy(ip); P.aoMat.uniforms.uTexel.value.set(1 / w, 1 / h);
      P.aoMat.uniforms.uRadius.value = clamp(V.dist * 0.012, 0.5, 6); P.pass(P.aoMat, P.RT.ao);
      P.litMat.uniforms.uAOTexel.value.set(1 / P.RT.ao.width, 1 / P.RT.ao.height); P.pass(P.litMat, P.RT.lit); src = P.RT.lit.texture;
    }
    if (V.tilt) {
      const f = 1 - clamp((V.cam.h - 150) / 600, 0, 1) * 0.0, maxR = 4 * V.pr * f;
      for (const m of [P.bandH, P.bandV]) { m.uniforms.maxR.value = maxR; m.uniforms.band.value = 0.45; m.uniforms.ramp.value = 0.5; }
      P.bandH.uniforms.tex.value = src; P.bandH.uniforms.dir.value.set(1 / w, 0); P.pass(P.bandH, P.RT.a);
      P.bandV.uniforms.tex.value = P.RT.a.texture; P.bandV.uniforms.dir.value.set(0, 1 / h); P.pass(P.bandV, P.RT.b); src = P.RT.b.texture;
    }
    const FU = P.finalMat.uniforms; P.bloom(src, L.exposure, FID.uNight.value); FU.uBloom.value = .28 + .3 * FID.uNight.value; FU.tIn.value = src; FU.uExposure.value = L.exposure; FU.uWarm.value = L.golden; FU.uTime.value = S.rm ? 0 : (V.frames % 97) / 97; FU.uGrain.value = S.rm ? 0 : 0.018; FU.uRes.value.set(w, h);
    P.pass(P.finalMat, null);
    // the records go on after the tone curve, so their colours on screen are the hex values
    r.autoClear = false; r.setRenderTarget(null); r.clearDepth();
  }
  if (!post) r.autoClear = false;
  cam.layers.set(1); r.render(V.scene, cam); cam.layers.set(0); r.autoClear = true;
}
// below 24 fps for 5 s: step down one level, and tell the shell
function fpsTick(dt) {
  const f = V.fps; if (!(dt > 0) || document.hidden) return;
  if (f.quiet > 0) { f.quiet -= dt; return; }
  f.avg += (Math.min(dt, 0.25) - f.avg) * 0.1;
  if (f.avg > 1 / 24) f.slow += dt; else f.slow = Math.max(0, f.slow - dt * 2);
  if (f.slow >= 5 && V.autoQuality) {
    const next = V.q === 'high' ? 'balanced' : V.q === 'balanced' ? 'light' : null;
    f.slow = 0; if (!next) return;
    FullView.setQuality(next);
    if (typeof FullView.onQualityDrop === 'function') FullView.onQualityDrop(next);
  }
}

// ---------- picking ----------
let hitT = 0; // how far along the last ray the building it returned stands
function rayBuilding(ray, maxT) {
  const o = ray.origin, d = ray.direction, seen = new Set(); let best = null, bt = maxT;
  const steps = Math.min(80, Math.ceil(maxT / 120) + 1);
  for (let s = 0; s <= steps; s++) {
    const t = (s / steps) * maxT, x = o.x + d.x * t, z = o.z + d.z * t, cx = Math.floor(x / CH), cz = Math.floor(z / CH);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const k = ckey(cx + i, cz + j); if (seen.has(k)) continue; seen.add(k);
      const c = V.far.get(k); if (!c) continue;
      for (const b of c.list) {
        const dx = o.x - b.x, dz = o.z - b.z, cs = Math.cos(b.ry), sn = Math.sin(b.ry);
        const ou = dx * cs - dz * sn, ov = dx * sn + dz * cs, du = d.x * cs - d.z * sn, dv = d.x * sn + d.z * cs;
        let t0 = 0, t1 = bt;
        for (const [oo, dd, lo, hi] of [[ou, du, -b.w / 2, b.w / 2], [o.y, d.y, 0, b.h], [ov, dv, -b.d / 2, b.d / 2]]) {
          if (Math.abs(dd) < 1e-9) { if (oo < lo || oo > hi) { t1 = -1; break; } continue; }
          let a = (lo - oo) / dd, c2 = (hi - oo) / dd; if (a > c2) [a, c2] = [c2, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c2); if (t0 > t1) break;
        }
        if (t1 >= t0 && t0 < bt) { bt = t0; best = b; }
      }
    }
  }
  hitT = bt; return best;
}
function pickPlace(px, py, S) {
  const pin = V.records.pickPin(px, py, S); if (pin) return { type: 'pin', pin };
  if (!V.loaded) return null;
  RC.setFromCamera(new THREE.Vector2((px / V.W) * 2 - 1, -(py / V.H) * 2 + 1), V.camera);
  const gh = groundHit(px, py), maxT = gh ? Math.hypot(gh[0] - V.camera.position.x, gh[1] - V.camera.position.z, V.camera.position.y) * 1.02 : 30000;
  const b = V.cam.h < 6000 ? rayBuilding(RC.ray, maxT) : null;
  if (b) {
    if (['home', 'gq', 'place', 'landmark'].includes(b.use)) return { type: 'place', building: b.building_id };
    const lm = b.landmark_id && V.scenery.landmarks.find((l) => l.landmark_id === b.landmark_id);
    if (lm) return { type: 'scenery', name: lm.name, landmark_id: lm.landmark_id };
    if (b.use === 'scenery') return { type: 'scenery', name: b.kind.replace(/_/g, ' ') };
    return null;
  }
  if (!gh) return null;
  const [x, z] = gh;
  for (const w of V.scenery.water) { const pts = w.pts; for (let i = 1; i < pts.length; i++) { const ax = pts[i - 1][0], az = pts[i - 1][1], bx = pts[i][0], bz = pts[i][1], L = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L, 0, 1); if (Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < w.half_width + 4) { const lm = V.scenery.landmarks.find((l) => l.name.toLowerCase().includes(w.name.toLowerCase())); return { type: 'scenery', name: w.name, landmark_id: lm && lm.landmark_id }; } } }
  for (const p of V.scenery.parks) if (MVPlan.inPoly([x, z], p.polygon)) { const lm = V.scenery.landmarks.find((l) => l.name === p.name); return { type: 'scenery', name: p.name, landmark_id: lm && lm.landmark_id }; }
  return null;
}

// ---------- highlight: a ring round one building, a tint over a group, and lines on the ground (the Systems lens, decision 4.15) ----------
// A tint entry is a building id, or { id, x, z } for one with no records of its own. Both are looked up in far.json, already loaded,
// so tinting a block of 420 homes fetches nothing. lines: [{ pts, closed, color, w }], w the width in metres (0: a line as wide on screen at any height).
const TINT = 0xff8a1f, TINT_MAX = 600;
function farBuilding(t) {
  const id = t.id || t, at = t.id ? t : MVPlan.buildingInfo(id); if (!at || !V.far) return null;
  const c = V.far.get(ckey(Math.floor(at.x / CH), Math.floor(at.z / CH))); return (c && c.list.find((b) => b.building_id === id)) || null;
}
// a flat ribbon along each line, its corners filled, as one mesh
function ribbon(L, half) {
  const pts = L.closed ? [...L.pts, L.pts[0]] : L.pts, pos = [], quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.hypot(bx - ax, bz - az); if (!n) continue;
    const ux = ((bx - ax) / n) * half, uz = ((bz - az) / n) * half, ex = L.closed || i > 1 ? 0.4 : 0, fx = L.closed || i < pts.length - 1 ? 0.4 : 0; // a little past each corner
    quad([ax - ux * ex - uz, 0, az - uz * ex + ux], [bx + ux * fx - uz, 0, bz + uz * fx + ux], [bx + ux * fx + uz, 0, bz + uz * fx - ux], [ax - ux * ex + uz, 0, az - uz * ex - ux]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g;
}
function clearLines() { for (const m of V.hlLines || []) { V.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } V.hlLines = []; }
function drawLines() {
  clearLines(); V.hlLineAt = V.dist;
  const edges = !V.hl.edge ? [] : (V.hl.tintB || []).map((b) => { // a line round each building's foot
    const c = Math.cos(b.ry || 0), n = Math.sin(b.ry || 0), hw = b.w / 2 + 1.5, hd = b.d / 2 + 1.5;
    return { closed: true, foot: true, color: V.hl.color, pts: [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([u, v]) => [b.x + u * c + v * n, b.z - u * n + v * c]) };
  });
  for (const L of [...(V.hl.lines || []), ...edges]) {
    const px = V.dist * 0.0022, half = L.w ? Math.max(L.w / 2, px) : px;
    for (const [w, color, order] of L.w ? [[half, L.color, 9]] : [[half * 1.9, 0xffffff, 9], [half, L.color, 10]]) { // a white edge keeps a thin line clear of roofs and lawns
      const m = new THREE.Mesh(ribbon(L, w), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: L.w ? 0.55 : 0.95, depthTest: !!L.foot, depthWrite: false, polygonOffset: !!L.foot, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide, fog: false }));
      m.position.y = 0.3; m.renderOrder = order; m.frustumCulled = false; V.scene.add(m); V.hlLines.push(m);
    }
  }
}
const hlCache = new Map();
async function bld(id) { if (!hlCache.has(id)) hlCache.set(id, MVPlan.building(id).catch(() => null)); return hlCache.get(id); }
let hlSeq = 0;
async function setHighlight(o) {
  const my = ++hlSeq; V.hl = { ring: o.ring || null, tint: o.tint || [], color: o.color || TINT, lines: o.lines || [], edge: !!o.edge };
  const ring = V.hl.ring ? await bld(V.hl.ring) : null; if (V.loadP && V.hl.tint.length) await V.loadP.catch(() => {});
  if (my !== hlSeq) return;
  const tint = V.hl.tint.slice(0, TINT_MAX).map(farBuilding).filter(Boolean);
  V.hl.ringB = ring; V.hl.tintB = tint; V.hlDirty = true;
}
function updateHighlights() {
  const t = V.clock;
  if (!V.ringMesh) {
    const g = new THREE.RingGeometry(0.9, 1, 48); g.rotateX(-Math.PI / 2);
    V.ringMesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    V.ringMesh.renderOrder = 9; V.ringMesh.visible = false; V.ringMesh.frustumCulled = false; V.scene.add(V.ringMesh);
    V.tintMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: false }), TINT_MAX);
    V.tintMesh.renderOrder = 11; V.tintMesh.count = 0; V.tintMesh.frustumCulled = false; V.scene.add(V.tintMesh);
  }
  if (V.hlDirty) {
    V.hlDirty = false; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    V.tintMesh.count = (V.hl.tintB || []).length;
    (V.hl.tintB || []).forEach((b, i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), b.ry || 0); m.compose(p.set(b.x, -0.2, b.z), q, s.set(b.w + 0.8, b.h + 0.6, b.d + 0.8)); V.tintMesh.setMatrixAt(i, m); });
    V.tintMesh.instanceMatrix.needsUpdate = true; V.tintMesh.material.color.set(V.hl.color || TINT); V.hlLineAt = 0;
  }
  if (V.hl && !V.hlLineAt) drawLines(); // and again once the camera is far enough in or out for the width to show
  else if (V.hlLines && V.hlLines.length && (V.dist > V.hlLineAt * 1.25 || V.dist < V.hlLineAt * 0.8)) drawLines();
  const b = V.hl.ringB;
  if (b) {
    const R = Math.max(b.w, b.d) * 0.75 + 3, grow = Math.max(1, V.dist / 700); // wider ring when far, so it stays a visible band
    V.ringMesh.visible = true; V.ringMesh.position.set(b.x, 0.3, b.z); V.ringMesh.scale.set(R * grow, 1, R * grow * 1); V.ringMesh.material.opacity = 0.75 + 0.2 * Math.sin(t * 4);
    V.ringMesh.rotation.y = -b.ry;
  } else V.ringMesh.visible = false;
}

// ---------- framing (M8 C2) ----------
const OPENING = { x: 620, z: 1330, h: 60, pitch: 11, heading: 0.35 }; // where Full scale opens: it looks a little west of north, so the sun is never ahead
const FOCUS = { D1: 'd1-courthouse' }; // a district's own landmark in the plan: where its tab looks
// the plan's buildings round a focus landmark (its chunk and two either way), so its framed view can look past the towers (decision 3.60)
function focusBuildings(lm) {
  const f = V.focus || (V.focus = new Map());
  if (!f.has(lm.landmark_id)) {
    const e = { list: null }, cx = Math.floor(lm.x / CH), cz = Math.floor(lm.z / CH);
    e.p = loadFar().then(() => { e.list = [...V.far.values()].filter((c) => Math.abs(c.cx - cx) <= 2 && Math.abs(c.cz - cz) <= 2).flatMap((c) => c.list); }).catch(() => { e.list = []; });
    f.set(lm.landmark_id, e);
  }
  return f.get(lm.landmark_id);
}
function framedView(x, z, nb, lm) {
  const cap = 0.9 * QUAL.high.kit, ext = nb ? Math.max(nb.bbox.x1 - nb.bbox.x0, nb.bbox.z1 - nb.bbox.z0) : 0;
  const dist = ext ? frameDistance(ext, V.W / V.H, FOV, cap) : cap, t = window.App && App.S ? App.S.t : 720;
  let heading = sunHeading(t, 0); // the sun behind or beside the camera (3.47)
  const blds = lm && focusBuildings(lm).list;
  if (blds && blds.length) { // and, of the headings that keep it so, the one the plan's towers hide the landmark from least (3.60)
    const own = blds.find((b) => (lm.building_ids || []).includes(b.building_id)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const allowed = (h) => Math.abs(wrap(sunHeading(t, h) - h)) < 1e-6;
    heading = clearHeading({ x, z }, heading, dist, OBLIQUE, blds, allowed, { skip: own && own.building_id, aimY: own ? own.h / 2 : 7, halfW: own ? Math.min(own.w, own.d) / 2 : 12 }).heading;
  }
  return { x, z, h: dist * Math.sin(OBLIQUE * DEG), pitch: OBLIQUE, heading };
}

// ---------- the interface ----------
const FullView = {
  name: 'full', ready: true,
  mount(container) {
    build(); V.el = container; container.appendChild(V.canvas); V._ro.observe(container); applyQuality();
    if (!V.loaded && MVPlan.county) { V.cam.x = MVPlan.districts.D1.centre[0]; V.cam.z = MVPlan.districts.D1.centre[1]; V.cam.heading = V.headingT = sunHeading(simMinute(), 0); }
  },
  load() {
    if (V.loadP) return V.loadP;
    build();
    V.loadP = (async () => {
      const [county] = await Promise.all([MVPlan.load(), MVPlan.loadRep(), loadFar()]);
      for (const id of Object.keys(FOCUS)) { const lm = county.landmarks.find((l) => l.landmark_id === FOCUS[id]); if (lm) await focusBuildings(lm).p; } // the first frame looks past the towers
      MVPlan.loadAddresses().catch(() => {}); // records are drawn once the addresses are in
      if (!V.camSet) { V.cam.x = MVPlan.districts.D1.centre[0]; V.cam.z = MVPlan.districts.D1.centre[1]; V.cam.heading = V.headingT = sunHeading(simMinute(), 0); V.camSet = true; }
      await buildWorld();
      V.farCity = makeFar({ far: V.far, chunkM: CH, material: V.mats.solid, toGeometry, add: (m) => V.scene.add(m) });
      V.loaded = true; V.fps.quiet = 2; resize();
      return county;
    })();
    V.loadP.catch(() => { if (!V.world) V.loadP = null; }); // a file that didn't arrive can be asked for again
    return V.loadP;
  },
  frame,
  // the other city is on screen: give back the picture's buffers and the street detail. The next frame drawn makes them again (decision 3.92)
  rest() {
    if (!V.built) return;
    for (const k of [...V.detail.keys()]) hideDetail(k);
    if (V.post) for (const t of Object.values(V.post.RT)) t.dispose();
    if (V.sun.shadow.map) { V.sun.shadow.map.dispose(); V.sun.shadow.map = null; } V.shadowKey = '';
  },
  // the page is being left on a touch device: hand all the graphics memory back now (decision 3.96)
  leave() {
    if (!V.built) return;
    this.rest(); V._ro.disconnect(); V.renderer.dispose(); V.renderer.forceContextLoss(); V.canvas.width = V.canvas.height = 1; V.scene.clear();
  },
  onRecord() {},
  street: () => 1 - sstep(12, HLOW, V.cam.h), // how far down on the street the camera is, for the failure flags
  streetPin: flagOnStreet,
  eyeKey: () => { const e = V.camera.position; return Math.round(e.x * 2) + ',' + Math.round(e.y * 2) + ',' + Math.round(e.z * 2) + ',' + V.chunks.size; },
  // whether a place near the eye can be seen from it: within 400 m, with no building between but its own (a place is at its building's middle)
  inSight(x, y, z) { const e = V.camera.position; if (Math.hypot(x - e.x, z - e.z) > 400) return false; const to = new THREE.Vector3(x - e.x, y - e.y, z - e.z), L = to.length(), b = rayBuilding(new THREE.Ray(e.clone(), to.normalize()), L - 0.3); return !b || Math.hypot(b.x - x, b.z - z) < 1; },
  marked: (F) => V.records.marked(F),
  _flags: () => V.records.shownFlags(), // tests
  pickPlace, pickPin: (px, py, S) => V.records.pickPin(px, py, S),
  pathPoint: (F, s) => V.records.pathPoint(F, s),
  // movers (decision 3.37): the nearest figure within a screen radius, hover, follow for a few seconds, and counts
  pickMover: (px, py, touch, opts) => (V.movers ? V.movers.pick(px, py, touch, opts) : null),
  setCrowd: (on) => V.movers && V.movers.setCrowd(on), // the background crowd (decision 3.68), from View settings
  setMoverHover: (id) => V.movers && V.movers.setHover(id),
  followMover: (id) => !!V.movers && !(window.App && App.S && App.S.rm) && V.movers.follow(id),
  stopFollow: () => !!V.movers && V.movers.stopFollow(),
  moverStats: () => (V.movers ? V.movers.stats() : null),
  _moverTiming: () => (V.movers ? V.movers.timing() : null), // ms a frame: all the movers' work, and the walks' (legs.csv) share
  _moverDebug: () => (V.movers ? V.movers.debug() : null),
  _crowd: () => (V.movers ? V.movers.crowdList() : []),
  _inBuilding: (x, z, m) => inBuilding(x, z, m),
  _moverSync: (S) => V.movers && V.movers.sync(S), // one frame's movers and nothing drawn, to time
  _buses: () => (V.movers ? { ...V.movers.buses.stats(), list: V.movers.buses.list().map((m) => ({ id: m.id, x: m.x, z: m.z, v: m.v, at: m.at })) } : null),
  _movers: () => (V.movers ? V.movers.list() : []),
  _moverSpacing: (on) => V.movers && V.movers._spacing(on),
  _parkDebug: () => (V.movers ? V.movers.parkDebug() : []),
  project(x, y, z) { const p = tmpV.set(x, y, z).project(V.camera); return [(p.x * 0.5 + 0.5) * V.W, (-p.y * 0.5 + 0.5) * V.H, p.z]; },
  panPx(dx, dy) {
    if (V.fly) V.fly = null; if (V.movers) V.movers.stopFollow();
    // low down the centre of the screen may look at the horizon, so the drag takes hold of the ground a little below it
    const py0 = V.cam.h < HLOW ? V.H * 0.8 : V.H / 2, a = groundHit(V.W / 2, py0), b = groundHit(V.W / 2 - dx, py0 - dy); if (!a || !b) return;
    const mx = Math.max(V.cam.h, 8) * 6, ddx = clamp(b[0] - a[0], -mx, mx), ddz = clamp(b[1] - a[1], -mx, mx);
    V.cam.x += ddx; V.cam.z += ddz;
    const bd = MVPlan.county.bounds; V.cam.x = clamp(V.cam.x, bd.x0 - 2000, bd.x1 + 2000); V.cam.z = clamp(V.cam.z, bd.z0 - 2000, bd.z1 + 2000);
  },
  zoomAt(f, px = V.W / 2, py = V.H / 2) {
    if (V.fly && f > 1 && V.cam.h <= HMIN + 0.01 && performance.now() - V.landT < LAND_MS) { V.landT = performance.now(); return; } // the rest of the scroll that landed here, while the view steps out onto the street
    V.fly = null; placeCamera(); const before = groundHit(px, py), h0 = V.cam.h, h1 = clamp(h0 / f, HMIN, HMAX);
    if (h1 === h0) { // already at eye level: zooming in walks on ahead. The rest of the scroll or pinch that landed here is let go, so you stop where you aimed
      if (h1 !== HMIN || !(f > 1)) return;
      const now = performance.now(), landing = V.landT && now - V.landT < LAND_MS;
      if (landing) V.landT = now; else walkAhead(Math.log(f) * WALK_ZOOM);
      return;
    }
    if (h1 === HMIN) V.landT = performance.now();
    const low = Math.min(h0, h1) < HLOW;
    let e1 = null;
    if (low) {
      // below 40 m the eye glides toward the ground spot under the cursor (Jason's pick, Dec 23: option A in project files street-zoom/): each
      // step moves the eye along the line to that spot by the same share as the height, so you land a few metres short of it, facing it, and
      // zooming out retraces the path. Near the horizon a few pixels are tens of metres, so the spot is taken no further than 6 heights (60 m
      // at least) along the cursor's line; a far aim arrives in stages and the eye never flings down the street
      // The spot is held for the rest of a wheel or pinch burst while the cursor stays put: the pitch lifting toward the horizon moves the
      // ground under a still cursor further out, and taking it afresh each step carried the eye on past the spot along the street. A pause
      // between steps keeps the spot too, as long as nothing but the zoom has moved the camera since
      const e0 = eyeXZ(), cap = Math.max(h0 * 6, 60), now = performance.now(), z = V.zoomSpot, inward = h1 < h0;
      const still = z && z.eye && Math.hypot(e0[0] - z.eye[0], e0[1] - z.eye[1]) < 15 && Math.abs(V.headingT - z.heading) < 0.02 && Math.abs(V.pitchT - z.pitch) < 0.5;
      const held = z && (now - z.t < 1500 || still) && z.inward === inward && Math.abs(px - z.px) + Math.abs(py - z.py) < 24 ? z.pt : null;
      const spot = held || before;
      V.zoomSpot = spot ? { pt: spot, px, py, inward, t: now } : null;
      let dx, dz, L;
      if (spot) { dx = spot[0] - e0[0]; dz = spot[1] - e0[1]; L = Math.hypot(dx, dz); } else { const d = RC.ray.direction; dx = d.x; dz = d.z; L = Infinity; }
      if (L > cap) { const n = Math.hypot(dx, dz); if (n < 1e-9) { dx = -Math.sin(V.cam.heading); dz = -Math.cos(V.cam.heading); } else { dx /= n; dz /= n; } dx *= cap; dz *= cap; }
      const k = h1 / h0; e1 = [e0[0] + dx * (1 - k), e0[1] + dz * (1 - k)];
    }
    V.cam.h = h1;
    if (low) { // the pitch follows the street curve (down toward the horizon, back up on the way up) and keeps
      // any tilt the visitor added on top, so the small zoom jitter of a two-finger tilt no longer snaps the tilt back down
      V.pitchT = clamp(V.pitchT + streetPitch(V.cam.h) - streetPitch(h0), pitchMin(V.cam.h), PMAX);
      pinEye(e1);
    }
    placeCamera();
    if (low && V.zoomSpot) { V.zoomSpot.eye = eyeXZ(); V.zoomSpot.heading = V.headingT; V.zoomSpot.pitch = V.pitchT; }
    // above 40 m the ground point under the fingers stays under them
    const after = groundHit(px, py);
    if (!low && before && after) { V.cam.x += before[0] - after[0]; V.cam.z += before[1] - after[1]; }
    if (h1 === HMIN) faceStreet();
  },
  // decision 3.95: at street level a one-finger drag walks. Down pulls the road toward you (forward), up goes back, sideways turns about the eye
  walk(dx, dy) {
    V.fly = null; if (V.movers) V.movers.stopFollow();
    if (dx) { const fh = 2 * Math.atan(Math.tan(V.fov * DEG / 2) * V.W / V.H); FullView.turn(dx * fh / V.W, true); }
    if (dy) walkAhead(dy * WALK_M / V.H);
  },
  turn(rad, direct) { if (V.fly) { V.fly.b.heading += rad; return; } V.headingT += rad; if (direct) aboutEye(() => { V.cam.heading = V.headingT; }); },
  tilt(deg, direct) {
    const p0 = direct ? V.pitch : V.pitchT; V.pitchT = clamp(V.pitchT + deg, pitchMin(V.cam.h), PMAX);
    // above 40 m a tilt swings the camera round the point it looks at and keeps its distance, as the Miniature's does; holding the height
    // instead made a two-finger drag toward the horizon pull the camera back (and forward on the way up), which read as a zoom. It never
    // takes the camera below 40 m: street level is reached by zooming
    if (V.cam.h >= HLOW && V.pitchT !== p0) { const s = (p) => Math.sin(Math.max(p, 4) * DEG); V.cam.h = clamp(V.cam.h * s(V.pitchT) / s(p0), HLOW, HMAX); }
    if (direct) aboutEye(() => { V.pitch = V.pitchT; });
  },
  northUp() { const h = V.cam.heading, n = h + Math.atan2(Math.sin(-h), Math.cos(-h)); if (V.fly) V.fly.b.heading = n; else V.headingT = n; },
  resetAngle() { FullView.northUp(); V.pitchT = PHOME; },
  angle: () => ({ heading: V.headingT, pitch: V.pitchT }),
  size: () => [V.W, V.H], pr: () => V.pr,
  info: () => V.renderer && { ...V.renderer.info.render, pr: V.pr, detail: V.detail.size, chunks: V.chunks.size, quality: V.q, cacheBytes: V.cacheBytes || 0, cacheBudget: V.cacheBudget || cacheBudget() },
  reset() { V.records && V.records.clear(); V.movers && V.movers.reset(); },
  // ---- Full scale only ----
  // a height that puts the camera inside this quality's detail range, aimed at the point (districts, step 2)
  detailH: () => QUAL[V.q].kit * 0.9 * Math.sin((V.cam.h < HLOW || V.pitchT < PMIN ? PHOME : V.pitchT) * DEG), // from the street, for the pitch flyTo comes back up to
  // M8 C2: where the camera goes for a district tab, and for Full scale's first frame (city/fs-frame.js holds the pure parts).
  // A district with a focus landmark (Downtown: the courthouse, whose square the towers stand round) is framed low and oblique, as much of the
  // landmark's neighbourhood as fits, inside High quality's full-detail radius, the sun behind or beside the camera. The others look from the
  // default pitch at the district's centre (or, if no buildings stand round it, at where they are thickest). All of it comes from plan-v2.
  districtFrame(id) {
    const D = MVPlan.districts && MVPlan.districts[id]; if (!D) return null;
    const focus = FOCUS[id] && MVPlan.county.landmarks.find((l) => l.landmark_id === FOCUS[id]);
    if (focus) return framedView(focus.x, focus.z, MVPlan.neighbourhoodAt(focus.x, focus.z), focus);
    let pt = { x: D.centre[0], z: D.centre[1] };
    if (MVPlan.addr) { // a centre in a thin spot (Outer suburbs: the north community's meadow) moves to where the district's buildings are thickest
      const bl = []; for (const b of MVPlan.addr.bld.values()) if (b.d === id) bl.push(b);
      const s = bl.length > 40 ? denseSpot(bl, D.centre) : null; if (s && s.at < 0.7 * s.n) pt = { x: s.x, z: s.z };
    }
    return { x: pt.x, z: pt.z, h: FullView.detailH() };
  },
  // the first frame on entering Full scale with nothing to carry over: if the aim is Downtown, over the leafy yards and rowhouses south of it
  // with its towers on the skyline (decision 3.98), else the aim, low and oblique. Downtown's own tab still frames the courthouse.
  firstFrame(x, z) {
    if (!MVPlan.districts) return null;
    if (MVPlan.districtAt(x, z) === 'D1') return { ...OPENING };
    return framedView(x, z, null);
  },
  // the heading that keeps the sun behind or beside the camera at sim minute t, nearest to `near` (default: where the camera faces now); see fs-look.js sunHeading
  sunHeading: (t = simMinute(), near = V.headingT) => sunHeading(t, near),
  getCam: () => ({ x: V.cam.x, z: V.cam.z, h: V.cam.h, heading: V.cam.heading, pitch: V.pitch }),
  setCam(c) { V.fly = null; if (V.movers) V.movers.stopFollow(); V.camSet = true; if (c.x != null) V.cam.x = c.x; if (c.z != null) V.cam.z = c.z; if (c.h != null) V.cam.h = clamp(c.h, HMIN, HMAX); if (c.heading != null) V.cam.heading = V.headingT = c.heading; if (c.pitch != null) V.pitch = V.pitchT = clamp(c.pitch, pitchMin(V.cam.h), PMAX); else if (c.h != null && V.cam.h < HLOW) V.pitch = V.pitchT = Math.min(V.pitch, streetPitch(V.cam.h)); }, // a street-level address with no pitch (the URL's) looks along the street
  flyTo(c, o = {}) {
    V.camSet = true; if (V.movers) V.movers.stopFollow();
    const b = { x: c.x ?? V.cam.x, z: c.z ?? V.cam.z, h: clamp(c.h ?? V.cam.h, HMIN, HMAX), heading: c.heading ?? V.cam.heading };
    // turn the short way: the target heading is taken to the turn nearest the current one, so a flight never spins round
    { const d = b.heading - V.cam.heading; b.heading = V.cam.heading + (d - 2 * Math.PI * Math.round(d / (2 * Math.PI))); }
    if (c.pitch != null) V.pitchT = clamp(c.pitch, pitchMin(b.h), PMAX);
    else if (b.h >= HLOW && (V.cam.h < HLOW || V.pitchT < PMIN)) V.pitchT = PHOME; // a district tab from the street comes back up to the framed view
    else if (b.h < HLOW) V.pitchT = Math.min(V.pitchT, streetPitch(b.h));
    const rm = window.App && App.S && App.S.rm;
    if (o.instant || rm) {
      V.fly = null; Object.assign(V.cam, b); V.headingT = b.heading; V.pitch = V.pitchT;
      if (rm && !o.instant && V.canvas.animate) V.canvas.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 220 });
      return Promise.resolve();
    }
    const a = { ...V.cam }, dist = Math.hypot(b.x - a.x, b.z - a.z);
    // o.eye: a flight of the eye itself, straight from where it stands to where it will, and not of the point it looks at
    const bk = b.h / Math.tan(Math.max(V.pitchT, 4) * DEG), eye = o.eye ? [...eyeXZ(), b.x + Math.sin(b.heading) * bk, b.z + Math.cos(b.heading) * bk] : null;
    const hop = o.level ? 0 : Math.max(0, Math.log(Math.max(1, dist / Math.max(a.h, b.h) / 3 + 1))) * 0.9;
    return new Promise((resolve) => { V.fly = { a, b, eye, t: 0, u: 0, dur: clamp(0.9 + Math.log10(1 + dist / 100) * 0.55, 0.9, 3.2), hop, resolve }; });
  },
  // the way back up from the street: the camera rises over where the eye stands, looking down the way it was facing (a cut with a short crossfade under reduced motion)
  eye() { placeCamera(); const q = V.camera.position; return [q.x, q.y, q.z]; }, // where the camera itself is (getCam's x, z is the point it looks at)
  around: (R, out = []) => { if (!V.movers) return out; const e = eyeXZ(); return V.movers.around(e[0], e[1], R, out); }, // the cars, buses and people near the eye, for the sound
  isStreet: () => V.cam.h < HLOW - 2,
  streetName() { const e = eyeXZ(), s = nearStreet(e[0], e[1], 60); return s ? s.name : ''; }, // for screen readers, while walking
  backUp() {
    const c = V.cam, back = c.h / Math.tan(Math.max(V.pitch, 4) * DEG), ex = c.x + Math.sin(c.heading) * back, ez = c.z + Math.cos(c.heading) * back, h = 140, b2 = h / Math.tan(PHOME * DEG);
    return FullView.flyTo({ x: ex - Math.sin(c.heading) * b2, z: ez - Math.cos(c.heading) * b2, h, pitch: PHOME }, { eye: true });
  },
  target: () => [V.cam.x, V.cam.z],
  footprint() {
    placeCamera();
    const cap = Math.max(6000, V.cam.h * 8), cx = V.camera.position.x, cz = V.camera.position.z, out = [];
    for (const [px, py] of [[0, 0], [V.W, 0], [V.W, V.H], [0, V.H]]) {
      let g = groundHit(px, py);
      if (g && Math.hypot(g[0] - cx, g[1] - cz) > cap) g = null;
      if (!g) { const d = RC.ray.direction, L = Math.hypot(d.x, d.z) || 1; g = [cx + (d.x / L) * cap, cz + (d.z / L) * cap]; }
      out.push(g);
    }
    return out;
  },
  setQuality(q) { if (!QUAL[q]) return; V.q = q; if (V.built) applyQuality(); },
  quality: () => V.q,
  setTiltShift(on) { V.tilt = !!on; },
  highlight(o) { return setHighlight(o || {}); },
  _highlight: () => ({ tint: V.tintMesh ? V.tintMesh.count : 0, color: V.tintMesh ? V.tintMesh.material.color.getHex() : 0, lines: (V.hl && V.hl.lines || []).length, meshes: (V.hlLines || []).length }), // tests
  flying: () => !!V.fly, // the camera is on its way somewhere
  canvasBox: () => V.canvas.getBoundingClientRect(),
  onQualityDrop: null,
  // ---- for the tests ----
  set autoQuality(v) { V.autoQuality = !!v; }, get autoQuality() { return V.autoQuality; },
  _layers() { // every ground layer: name, height, render order, whether it depth tests
    const out = [];
    for (const [k, m] of V.meshes) { const p = m.geometry.getAttribute('position'); out.push({ name: m.userData.layer, key: k, y: p.getY(0), order: m.renderOrder, depthTest: m.material.depthTest }); }
    for (const m of V.scene.children) if (m.userData && m.userData.layer === 'detail-flat') out.push({ name: 'detail-flat', key: 'detail', y: m.userData.y, order: m.renderOrder, depthTest: m.material.depthTest });
    return out;
  },
  _plaza() { return V.plaza; },
  _parts() { // the detail meshes by layer: how many exist and how many are visible (tests)
    const o = {}; for (const m of V.scene.children) { const l = m.userData && m.userData.layer; if (!l || !/^detail/.test(l)) continue; const e = o[l] || (o[l] = { n: 0, visible: 0 }); e.n++; if (m.visible) e.visible++; } return o;
  },
  _day: () => ({ iso: MVDay.D.iso, snow: MVDay.D.snow, flakes: V.flakes ? V.flakes.visible : null, leafy: V.mats.leafy !== V.mats.solid, trees: treeCount() }), // tests (decision 3.87)
  _lit: (id) => { let n = 0; const rules = new Set(); for (const e of V.detail.values()) for (const f of ['solid', 'fine', 'own']) { const d = e.entry && e.entry.data, p = d && d[f]; let i = 0; if (p) for (const [end, b] of d.marks[f]) { for (; i < end; i++) if (b === id && p.pk[i * 2] === 7) { n++; if (p.lit) rules.add([...p.lit.subarray(i * 4, i * 4 + 4)].join()); } } } return { windows: n, rules: [...rules] }; }, // tests (decision 3.93)
  _litChunks: () => { let n = 0; for (const e of V.detail.values()) if (e.meshes.some((m) => m.userData.layer === 'detail' && m.geometry.attributes.aL)) n++; return { lit: n, shown: V.detail.size }; }, // tests
  _unlit: () => { for (const e of V.detail.values()) for (const m of e.meshes) m.geometry.deleteAttribute('aL'); }, // tests: the hour alone decides
  _pool: () => ({ lamp: FID.uLamp.value, visible: V.mats.pool.visible, order: POOL_ORDER, blending: V.mats.pool.blending }), // tests (decision 3.66)
  _cache() { return { bytes: V.cacheBytes || 0, budget: V.cacheBudget || cacheBudget(), shown: V.detail.size, evictable: V.cache.filter((e) => !V.detail.has(e.k)).length, atlas: atlasBytes() }; },
  _firstCar() { // a point on a parked car that no roof covers (a car in a garage is under its house), for the picking test
    const down = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
    for (const m of V.scene.children) if (m.userData && m.userData.layer === 'detail-cars' && m.visible) {
      const p = m.geometry.getAttribute('position');
      for (let i = 5; i < p.count; i += 97) { // clear of roofs above it and within 6 m around it, so a tilted view ray can't meet a wall first
        let clear = true;
        for (const [dx, dz] of [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6], [4, 4], [-4, 4], [4, -4], [-4, -4]]) { down.origin.set(p.getX(i) + dx, 80, p.getZ(i) + dz); if (rayBuilding(down, 200)) { clear = false; break; } }
        if (clear) return [p.getX(i), p.getY(i) + 0.4, p.getZ(i)];
      }
    }
    return null;
  },
  _decor() { let n = 0, tot = 0; for (const e of V.cache) if (e.data) { tot++; if (e.data.carsDecor) n++; } return { decor: n, chunks: tot, ready: vehReady() }; },
  _focus: () => Promise.all([...(V.focus || new Map()).values()].map((e) => e.p)), // tests: the focus landmarks' buildings have loaded
  _state: () => ({ loaded: V.loaded, chunks: V.chunks.size, pending: V.pending.length, detail: [...V.detail.keys()], listed: V.far.size, far: V.farCity ? V.farCity.stats() : null, fly: !!V.fly }),
  _lights: () => ({ env: !!V.scene.environment, hemi: V.hemi.intensity, sun: V.sun.intensity, exposure: V.light && V.light.exposure, shadowMap: V.renderer.shadowMap.enabled, shadowSize: V.sun.shadow.mapSize.x }), // tests
  _fps(dt) { fpsTick(dt); },
  _chunk: (k) => V.chunks.get(k), _far: (k) => V.far.get(k), _massing: () => V.scene.children.filter((m) => m.userData.layer === 'massing'),
};
V.api = FullView;
window.FullView = FullView;
export { FullView };
export default FullView;
