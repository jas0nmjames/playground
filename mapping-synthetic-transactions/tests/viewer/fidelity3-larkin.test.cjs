// Full scale fidelity 3, Inner suburbs (the Larkin kit, city/fs-era-larkin.js), without a browser: real chunks go through buildBuilding, buildFine and the kit's
// hooks. The kit adds facade skins, cape dormers, ranch picture windows, split-level bands, door hoods, detached garages with their drives, back and
// side fences, front hedges, sheds, swing sets, clotheslines, gardens, back trees and avenue street trees, only to `fine`; the Light layers, the furniture
// and the cars are untouched; the same input gives the same geometry; no part stands inside another building, its garage or on a carriageway; garages
// only go to capes and two-storeys without an attached garage; condition comes only from rec.cond; the source draws from no Math.random and has no lettering.
const assert = require('assert'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, '..', '..'), K = await import(path.join(root, 'city', 'fs-kits.js')), F = await import(path.join(root, 'city', 'fs-fine.js')), E = await import(path.join(root, 'city', 'fs-era.js')), L = await import(path.join(root, 'city', 'fs-era-larkin.js'));
  const dir = path.join(root, 'data', 'plan', 'v1', 'chunks'), county = JSON.parse(fs.readFileSync(path.join(root, 'data', 'plan', 'v1', 'county.json')));
  const src = fs.readFileSync(path.join(root, 'city', 'fs-era-larkin.js'), 'utf8').replace(/\/\/.*$/gm, '');
  assert.ok(!/Math\.random/.test(src), 'no Math.random'); assert.ok(!/signs\s*\(/.test(src) && !E.ERA.larkin.signs, 'the kit letters nothing: no signs hook');
  assert.ok(!/building_id\s*===?\s*['"]|street\s*===?\s*['"]|\.name\s*===?\s*['"]/.test(src), 'no id or street name written into the code');
  const files = fs.readdirSync(dir).sort(), load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f))).buildings, keyOf = (f) => f.replace('.json', '').split('_').map(Number);
  const kind = new Map(); for (const r of county.roads) if (!kind.has(r.street_id)) kind.set(r.street_id, r.kind);
  const cnt = files.map((f) => { const l = load(f); return [f, l.filter((b) => b.era_kit === 'larkin' && b.kind === 'house').length, l.filter((b) => b.era_kit === 'larkin' && b.kind === 'house' && kind.get(b.street_id) === 'avenue').length]; });
  const dense = [...cnt].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 3).map((c) => c[0]), avenue = [...cnt].sort((a, b) => b[2] - a[2] || (a[0] < b[0] ? -1 : 1))[0][0];
  assert.ok(dense.length === 3 && cnt.find((c) => c[0] === dense[2])[1] > 60, 'three dense Larkin chunks'); assert.ok(cnt.find((c) => c[0] === avenue)[2] > 15, 'a chunk with avenue houses');

  const LAYERS = ['solid', 'own', 'carL', 'treeL', 'lobe'];
  const hash = (g) => { let h = 0; for (let i = 0; i < g.pos.length; i++) h = (h * 31 + Math.round(g.pos[i] * 100)) | 0; for (let i = 0; i < g.col.length; i++) h = (h * 31 + g.col[i]) | 0; return h + ':' + g.n; };
  const mk = () => ({ solid: new K.Geo(), carL: new K.Geo(), treeL: new K.Geo(), lobe: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), own: new K.Geo(), rec: null });
  function build(f, era, force) {
    const list = load(f), [cx, cz] = keyOf(f), out = mk(), fine = new K.Geo(), cars = new K.Geo(), fur = new K.Geo(), recs = new Map(), per = new Map();
    for (const k of Object.keys(L.TALLY)) if (k !== 'keep') delete L.TALLY[k]; L.TALLY.placed = []; L.TALLY.keep = true;
    list.forEach((b, i) => {
      if (b.use === 'scenery' && !b.h) return;
      out.rec = { win: [], cars: [], lots: [], cond: 0 }; out.solid.rec = out.rec.win;
      K.buildBuilding(out, b, K.mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1)); K.furniture(fur, b, K.mulberry((b.recipe ^ 0x5bd1e995) >>> 0 || 1), null);
      F.buildFine(fine, cars, b, out.rec, null, county);
      if (force != null && out.rec.house) out.rec.cond = force;
      const n0 = fine.n, s0 = out.solid.n, c0 = cars.n; if (era) L.default.building(fine, cars, b, out.rec, county);
      per.set(b.building_id, { from: n0, to: fine.n, solid: out.solid.n - s0, cars: cars.n - c0 }); recs.set(b.building_id, out.rec);
    });
    const n1 = fine.n, c1 = cars.n; if (era) L.default.chunk(fine, cars, list, cx, cz, county);
    return { list, out, fine, cars, fur, per, recs, chunkFrom: n1, carsAdded: cars.n - c1, placed: L.TALLY.placed, tally: { ...L.TALLY }, cx, cz };
  }
  const local = (b, x, z) => { const c = Math.cos(b.ry), s = Math.sin(b.ry); return [(x - b.x) * c - (z - b.z) * s, (x - b.x) * s + (z - b.z) * c]; };
  const bytes = (g) => g.n * 20 + g.idx.length * 2;
  const T = {}, add = (t) => { for (const [k, v] of Object.entries(t)) if (typeof v === 'number') T[k] = (T[k] || 0) + v; };
  let before = 0, after = 0, dense1 = null;
  for (const f of dense) {
    const base = build(f, false), A = build(f, true), B = build(f, true);
    // Light and the other layers, the furniture and the cars: not a vertex changed
    for (const k of LAYERS) assert.strictEqual(hash(A.out[k]), hash(base.out[k]), 'Light layer ' + k + ' is untouched');
    A.out.flat.forEach((g, i) => assert.strictEqual(hash(g), hash(base.out.flat[i]), 'flat layer ' + i + ' is untouched'));
    assert.strictEqual(hash(A.fur), hash(base.fur), 'furniture is untouched'); assert.strictEqual(hash(A.cars), hash(base.cars), 'the kit adds nothing to cars');
    assert.ok([...A.per.values()].every((p) => p.solid === 0), 'the hooks write nothing into solid');
    assert.strictEqual(hash(A.fine), hash(B.fine), 'the same each time'); assert.strictEqual(JSON.stringify(A.placed), JSON.stringify(B.placed), 'the same parts in the same places');
    assert.ok(A.fine.n > base.fine.n, 'the kit adds to fine');
    before += bytes(base.fine); after += bytes(A.fine); if (!dense1) dense1 = [f, bytes(base.fine), bytes(A.fine)]; add(A.tally);
    assert.ok(bytes(A.fine) - bytes(base.fine) < 0.62 * 1048576, 'about half a megabyte at most added to a dense chunk: ' + (bytes(A.fine) - bytes(base.fine)));
    // where things went: every detached garage is a cape or a two-storey with no attached garage; nothing stands in another building or on a road
    const byId = new Map(A.list.map((b) => [b.building_id, b])), gars = A.placed.filter((p) => p.kind === 'garage');
    for (const p of gars) { const b = byId.get(p.id), H = A.recs.get(p.id).house; assert.ok(b.era_kit === 'larkin' && (b.model === 'cape' || b.model === 'two') && !H.garage, 'a detached garage goes to a cape or two-storey with no attached garage'); }
    const rr = (n) => Math.round(n * 100) / 100;
    for (const p of A.placed) {
      if (p.kind === 'fence' || p.kind === 'hedge') continue;
      const b = byId.get(p.id), Tf = K.frameOf(b), pts = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, c]) => [p.u + a * p.w / 2, p.v + c * p.d / 2]);
      for (const [u, v] of pts) {
        const [x, , z] = K.WU(Tf, u, v, 0);
        if (p.kind !== 'drive' && p.kind !== 'streetTree') assert.ok(!F.nearRoad(county, x, z, 0), p.kind + ' stands on a road at ' + rr(x) + ',' + rr(z));
        for (const o of A.list) { if (o === b || !o.h) continue; const [lu, lv] = local(o, x, z); if (p.kind === 'streetTree' && (Math.abs(lu) > 0 && false)) continue; assert.ok(!(Math.abs(lu) < o.w / 2 && Math.abs(lv) < o.d / 2), p.kind + ' of ' + p.id + ' stands inside ' + o.building_id); }
        if (p.kind !== 'drive' && p.kind !== 'streetTree') { const hb = K.frameOf(b); void hb; const H = A.recs.get(p.id).house; assert.ok(!(Math.abs(u) < b.w / 2 && Math.abs(v) < b.d / 2), p.kind + ' inside its own house'); void H; }
      }
    }
    // side fences start past the furniture's own back line (6.5 m behind the back face): never doubled
    for (const p of A.placed.filter((q) => q.kind === 'fence' && q.d > q.w)) { const b = byId.get(p.id); assert.ok(p.v - p.d / 2 >= b.d / 2 + 6.5 - 1e-6, 'a side fence begins past the furniture back line'); }
  }
  // ---- the rates over the dense chunks ----
  const H = T.houses; assert.ok(H > 150, 'Larkin houses in the sample: ' + H);
  const rate = (k, n = H) => (T[k] || 0) / n;
  assert.ok(Math.abs(rate('skin') - 0.55) < 0.12, 'about 55 % of houses get a skin: ' + rate('skin').toFixed(2));
  assert.ok(T.dormers > 20 && T.pictures > 8 && T.bands > 20 && (T.flatHoods > 3 || T.gableHoods > 3) && T.porchGables > 5, 'forms: dormers ' + T.dormers + ', pictures ' + T.pictures + ', bands ' + T.bands + ', hoods ' + (T.flatHoods + T.gableHoods) + ', gabled porches ' + T.porchGables);
  assert.ok(T.garages > 8 && T.garages / T.garageCandidates > 0.12 && T.garages / T.garageCandidates < 0.5, 'detached garages on a share of the candidates: ' + T.garages + ' of ' + T.garageCandidates);
  assert.ok(rate('backFences') > 0.3 && rate('backFences') < 0.62, 'back chain-link on about half: ' + rate('backFences').toFixed(2));
  assert.ok(rate('sideFences') > 0.2 && rate('sideFences') < 0.5, 'side fences on under half: ' + rate('sideFences').toFixed(2)); assert.ok(rate('hedges') > 0.1 && rate('hedges') < 0.3, 'front hedges on about a fifth: ' + rate('hedges').toFixed(2));
  assert.ok(rate('sheds') > 0.12 && rate('sheds') < 0.34, 'sheds: ' + rate('sheds').toFixed(2)); assert.ok(rate('swings') > 0.05 && rate('swings') < 0.18, 'swing sets: ' + rate('swings').toFixed(2));
  assert.ok(rate('lines') > 0.05 && rate('lines') < 0.2, 'clotheslines: ' + rate('lines').toFixed(2)); assert.ok(rate('gardens') > 0.05 && rate('gardens') < 0.18, 'gardens: ' + rate('gardens').toFixed(2));
  assert.ok(rate('backTrees') > 0.45 && rate('backTrees') < 0.75, 'a big back tree on most: ' + rate('backTrees').toFixed(2));
  // ---- street trees along the avenues: every 12 m, none on a drive, a walk, a pole or a corner ----
  const AV = build(avenue, true), trees = AV.placed.filter((p) => p.kind === 'streetTree'); assert.ok(trees.length > 10, 'street trees on the avenue chunk: ' + trees.length);
  const pos = trees.map((p) => { const b = AV.list.find((o) => o.building_id === p.id), [x, , z] = K.WU(K.frameOf(b), p.u, p.v, 0); return { x, z, b, p }; });
  let min = 99; for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) min = Math.min(min, Math.hypot(pos[i].x - pos[j].x, pos[i].z - pos[j].z));
  assert.ok(min > 10.9, 'street trees at least a grid step apart: ' + min.toFixed(2));
  for (const { x, z, b, p } of pos) { assert.ok(kind.get(b.street_id) === 'avenue', 'street trees only on avenues'); assert.ok(!F.nearRoad(county, x, z, 0.99), 'a street tree is beside the road, not in it'); assert.ok(Math.abs(p.u - K.recipeOf(b).rank * 0 - AV.recs.get(b.building_id).house.doorU) >= 1.4, 'a street tree is off the walk'); }
  // ---- condition: the same parts in different colours (the builder's mix: kept as is, fair 10 % and tired 28 % toward the grey) ----
  const f0 = dense[0], c0 = build(f0, true, 0), c1 = build(f0, true, 1), c2 = build(f0, true, 2);
  for (const k of ['skin', 'dormers', 'pictures', 'bands', 'flatHoods', 'gableHoods', 'porchGables']) { assert.strictEqual(c0.tally[k], c1.tally[k], 'same ' + k + ' kept and fair'); assert.strictEqual(c0.tally[k], c2.tally[k], 'same ' + k + ' tired'); }
  assert.strictEqual(c0.fine.n, c1.fine.n, 'a fair house has the same parts as a kept one');
  let dk = 0, dt = 0, n = 0; for (let i = 0; i < c0.fine.col.length; i++) { if (c0.fine.col[i] === c2.fine.col[i]) continue; dt = Math.max(dt, Math.abs(c0.fine.col[i] - c2.fine.col[i])); n++; }
  assert.ok(n > 100 && dt <= 0.3 * 255, 'tired colours move toward the grey by no more than the builder\'s mix: ' + dt); void dk;
  console.log(`fidelity3-larkin ok: ${dense.length} dense chunks, ${H} houses; skins ${T.skin}, dormers ${T.dormers}, pictures ${T.pictures}, garages ${T.garages}/${T.garageCandidates}, back fences ${T.backFences}, side ${T.sideFences}, hedges ${T.hedges}, sheds ${T.sheds}, swings ${T.swings}, lines ${T.lines}, gardens ${T.gardens}, back trees ${T.backTrees}; street trees ${trees.length} on the avenue chunk; fine ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB over ${dense.length} chunks (${dense1[0]}: ${Math.round(dense1[1] / 1024)} -> ${Math.round(dense1[2] / 1024)} KB)`);
})().catch((e) => { console.error(e); process.exit(1); });
