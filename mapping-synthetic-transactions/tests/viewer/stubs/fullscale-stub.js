// A stand-in for city/fullscale.js (builder a's FullView) so the app shell can be checked on its own: it implements the
// view interface in city/README.md trivially, with a canvas and a camera that cuts. Routed in by tests/viewer/shell.test.cjs.
const cam = { x: 0, z: 0, h: 900, heading: 0 };
let canvas = null, hl = { ring: null, tint: [] }, q = 'balanced', tilt = false, pitch = 50;
const calls = (window.__fullCalls = { flyTo: [], highlight: [], setCam: [], quality: [], tilt: [], loaded: false });
const FullView = {
  name: 'full', ready: true,
  mount(el) { canvas = document.createElement('canvas'); canvas.className = 'gl'; canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;background:#4a5a44'; el.appendChild(canvas); },
  load() { return new Promise((r) => setTimeout(() => { calls.loaded = true; r(); }, 60)); },
  getCam: () => ({ ...cam, pitch: cam.pitch ?? pitch }), // as the real one, which always says its tilt
  setCam(c) { Object.assign(cam, c); calls.setCam.push({ ...c }); },
  flyTo(c) { Object.assign(cam, { x: c.x, z: c.z }, c.h != null ? { h: c.h } : {}, c.heading != null ? { heading: c.heading } : {}); calls.flyTo.push({ ...c }); return Promise.resolve(); },
  target: () => [cam.x, cam.z],
  footprint: () => [[cam.x - 300, cam.z - 300], [cam.x + 300, cam.z - 300], [cam.x + 300, cam.z + 300], [cam.x - 300, cam.z + 300]],
  highlight(h) { hl = { ring: h.ring ?? null, tint: h.tint || [] }; calls.highlight.push(JSON.parse(JSON.stringify(hl))); },
  setQuality(l) { q = l; calls.quality.push(l); }, quality: () => q, setTiltShift(b) { tilt = !!b; calls.tilt.push(tilt); },
  frame() {}, onRecord() {}, pickPlace: () => null, pickPin: () => null,
  pathPoint: () => [200, 200], project: () => [200, 200],
  panPx(dx, dy) { cam.x -= dx; cam.z -= dy; }, zoomAt(f) { cam.h = Math.max(100, Math.min(6000, cam.h / f)); },
  turn(r) { cam.heading += r; }, tilt(d) { pitch += d; }, northUp() { cam.heading = 0; }, resetAngle() { cam.heading = 0; pitch = 50; },
  angle: () => ({ heading: cam.heading, pitch }),
  size: () => (canvas ? [canvas.clientWidth || 800, canvas.clientHeight || 600] : [800, 600]),
  info: () => ({}), reset() {},
  onQualityDrop: null,
};
window.FullView = FullView;
