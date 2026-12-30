// Sound says what it does: a pluck for each record while there are few (12 a second or less), a cloud of them above that, and a thud for each failure,
// at most 3 a second (decision 3.7), at any frame rate. sound.js runs here against a stand-in audio clock, counting what it would play.
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = fs.readFileSync(path.join(__dirname, '..', '..', 'sound.js'), 'utf8');
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function play({ fps, records, fails, secs, resume = () => Promise.resolve(), state = 'running' }) {
  let T = 0; const n = { pluck: 0, thud: 0 };
  const param = () => ({ value: 0, setTargetAtTime() {}, setValueAtTime(v) { if (this.osc && v === 110) n.thud++; }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ connect() {}, start() {}, stop() {}, gain: param(), frequency: param(), Q: param(), pan: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() });
  class AC { constructor() { this.sampleRate = 8000; this.state = state; this.destination = node(); } get currentTime() { return T; } resume() { return resume(); } suspend() { return Promise.resolve(); }
    createBuffer(c, k) { const d = [new Float32Array(k), new Float32Array(k)]; return { duration: k / 8000, getChannelData: (i) => d[i] }; }
    createOscillator() { const o = node(); o.frequency.osc = true; Object.defineProperty(o, 'type', { get: () => '', set: (v) => { if (v === 'triangle') n.pluck++; } }); return o; } }
  for (const k of ['Gain', 'BiquadFilter', 'BufferSource', 'DynamicsCompressor', 'Convolver', 'StereoPanner']) AC.prototype['create' + k] = node;
  const w = { document: { readyState: 'complete', addEventListener() {}, getElementById: () => null, hidden: false }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, AudioContext: AC, console, setTimeout, clearTimeout, Promise,
    H: { records: [] }, App: { S: { t: 600, playing: true, view: 'mini' }, cam: { zoom: 1 }, ZMIN: 0.4, ZMAX: 3.8 } };
  w.window = w; vm.createContext(w); vm.runInContext('(r) => { Math.random = r; }', w)(rnd); vm.runInContext(SRC, w);
  const S = w.MedianvilleSound; S.toggle(true); let nr = 0, nf = 0, acc = 0, af = 0; const dt = 1 / fps;
  for (let i = 0; i < secs * fps; i++) { T += dt; acc += records * dt; af += fails * dt; while (acc >= 1) { acc--; S.rec('purchase'); nr++; } while (af >= 1) { af--; S.rec('fail'); nf++; } S.frame(dt); }
  return { on: S.on, records: nr, plucks: n.pluck, fails: nf, thuds: n.thud };
}
for (const fps of [120, 60, 30, 20]) {
  const r = play({ fps, records: 2.5, fails: 0.15, secs: 600 }); console.log(fps + ' frames a second:', JSON.stringify(r));
  assert.ok(r.plucks >= r.records - 3 && r.plucks <= r.records, 'a pluck for each record'); assert.ok(r.thuds >= r.fails - 1 && r.thuds <= r.fails, 'a thud for each failure');
}
const busy = play({ fps: 60, records: 250, fails: 25, secs: 120 }); console.log('100x:', JSON.stringify(busy));
assert.ok(busy.plucks / 120 > 4 && busy.plucks / 120 < 12, 'above 12 a second, a cloud of plucks'); assert.ok(busy.thuds / 120 > 2 && busy.thuds / 120 <= 3.05, 'and at most 3 thuds a second');
assert.strictEqual(play({ fps: 60, records: 1, fails: 0, secs: 1, state: 'suspended', resume: () => new Promise(() => {}) }).on, true, 'a browser that never starts its audio leaves the button on, and its panel says why');
console.log('sound-rate: ok');
