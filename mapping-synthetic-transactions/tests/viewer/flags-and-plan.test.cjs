// Two sets of rules by themselves, no browser: when a failure's flag settles (city/fail-marks.js, decision 3.111) and what the plan does with a block whose file
// doesn't arrive, and where out of town is (city/plan.js).
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.resolve(__dirname, '..', '..');
const load = (file, w = {}) => { Object.assign(w, { console, setTimeout, clearTimeout, URL, Math }); w.window = w; vm.createContext(w); vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), w, { filename: file }); return w; };
(async () => {
  // ---- a place that fails twice a second, at a fast speed, beside eight quieter ones ----
  const F = load('city/fail-marks.js').MVFail, S = { t: 600, animNow: 100, rm: false, selPin: null, filters: new Set(['fail', 'bill']) }, pins = new Map(), DT = 1 / 30, up = new Map(), stretch = new Map(), shown = new Set(); let most = 0;
  const fail = (key) => { const p = pins.get(key) || pins.set(key, { key, vis: 0 }).get(key); p.born = S.animNow; p.last = S.t; };
  for (let i = 0; i < 40 / DT; i++) {
    S.animNow += DT; S.t += (100 / 60) * DT; if (i % 15 === 0) { fail('bank'); fail('school'); } if (i % 40 === 0) fail('shop' + ((i / 40) % 8));
    for (const p of pins.values()) F.clock(S, p); F.tick(S, 'mini', pins, () => true); let n = 0;
    for (const [k, p] of pins) { const big = F.up(S, 'mini', p, 0) > 0; if (big) { n++; shown.add(k); } up.set(k, big ? (up.get(k) || 0) + DT : 0); stretch.set(k, Math.max(stretch.get(k) || 0, up.get(k))); } most = Math.max(most, n);
  }
  assert.ok(Math.max(...stretch.values()) <= F.NOTICE + 0.1, `failures that keep coming don't hold a flag at full size past ${F.NOTICE} s: ${JSON.stringify([...stretch])}`);
  assert.ok(shown.size >= 6, 'so other places get their turn: ' + [...shown]); assert.strictEqual(most, 2, 'two at most');
  // ---- the place whose details are open keeps its flag, however long ago it failed ----
  const p = pins.get('shop1'), later = (min) => { S.t = p.last + min; S.animNow += 60; F.clock(S, p); S.animNow += 5; F.clock(S, p); return +F.size(S, 'mini', p, 0).toFixed(2); };
  S.selPin = 'shop1'; assert.strictEqual(later(30), F.FULL, 'open: a full flag'); S.selPin = null; assert.strictEqual(later(31), 0, 'closed: it goes');

  // ---- the plan ----
  const net = { down: false, asked: [] }, D = path.join(ROOT, 'data', 'plan', 'v3');
  const w = load('city/plan.js', { MedianvilleRuns: { again: (job) => job() }, fetch: async (u) => { net.asked.push(u); if (net.down) throw new TypeError('Failed to fetch'); const f = path.join(ROOT, u); if (!fs.existsSync(f)) return { ok: false, status: 404 }; return { ok: true, status: 200, text: async () => fs.readFileSync(f, 'utf8'), json: async () => JSON.parse(fs.readFileSync(f, 'utf8')) }; } }), P = w.MVPlan;
  const n = JSON.parse(fs.readFileSync(path.join(D, 'chunks', '0_0.json'), 'utf8')).buildings.length; net.down = true; const none = await P.chunk(0, 0); assert.strictEqual(none.length, 0); assert.strictEqual(none.missed, true, 'the caller can tell a miss from an empty square');
  net.down = false; assert.strictEqual((await P.chunk(0, 0)).length, n, 'back online, the block is asked for again'); net.asked.length = 0; await P.chunk(0, 0); assert.strictEqual(net.asked.length, 0, 'and then kept');
  const empty = [await P.chunk(999, 999), await P.chunk(999, 999)]; assert.ok(empty.every((l) => l.length === 0 && !l.missed)); assert.strictEqual(net.asked.length, 1, 'a square with no file is asked for once');
  await P.load(); const [x, z] = P.OUT, near = fs.readFileSync(path.join(D, 'addresses.csv'), 'utf8').split('\n').slice(1).filter((l) => { const m = /,(-?\d+\.?\d*),(-?\d+\.?\d*)(?:,|$)/.exec(l); return m && Math.hypot(+m[1] - x, +m[2] - z) < 300; });
  assert.strictEqual(x, P.county.bounds.x0, 'out of town is off the plan’s west edge'); assert.strictEqual(near.length, 0, 'and no home stands there');
  console.log(`flags-and-plan ok: ${shown.size} places had a flag in 40 s, the longest ${Math.max(...stretch.values()).toFixed(1)} s; out of town at ${P.OUT}`);
})().catch((e) => { console.error(e); process.exit(1); });
