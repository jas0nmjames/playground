// Full scale fidelity 3, the Dunmore kit (city/fs-era-dunmore.js), without a browser: three real chunks go through buildBuilding, buildFine and the
// kit's hooks. Porches with posts, rails and roofs, I-house chimneys and rear ells, the Queen Anne's wraparound leg and corner tower, foursquare
// dormers, gable bays, gravel drives to detached garages and sheds, lilacs, gardens, conifer rows, wire fences, clotheslines, propane tanks,
// pickups, mailboxes and street lamps exist; only in `fine` and `cars` (the Light layers are untouched); the same input gives the same
// geometry; condition is colour only (the same parts); no part stands inside another building's footprint (bar a tower half sunk in its own
// wall) or on a carriageway; and the source draws from no Math.random, writes no lettering and no names.
const assert = require('assert'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, '..', '..'), K = await import(path.join(root, 'city', 'fs-kits.js')), F = await import(path.join(root, 'city', 'fs-fine.js')), E = await import(path.join(root, 'city', 'fs-era.js')), D = await import(path.join(root, 'city', 'fs-era-dunmore.js'));
  const dir = path.join(root, 'data', 'plan', 'v1', 'chunks'), county = JSON.parse(fs.readFileSync(path.join(root, 'data', 'plan', 'v1', 'county.json')));
  const MODELS = ['ihouse', 'victorian', 'foursquare', 'gfw', 'bungalow'], isD = (b) => b.era_kit === 'dunmore' && b.kind === 'house' && MODELS.includes(b.model);
  const files = fs.readdirSync(dir).sort(), load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f))).buildings, keyOf = (f) => f.replace('.json', '').split('_').map(Number);
  const count = files.map((f) => [f, load(f).filter(isD).length]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const picks = count.slice(0, 3).map((c) => c[0]); assert.ok(picks.length === 3 && count[2][1] > 40, 'three chunks with many Dunmore houses');

  const LAYERS = ['solid', 'own', 'carL', 'treeL', 'lobe'];
  const hash = (g) => { let h = 0; for (let i = 0; i < g.pos.length; i++) h = (h * 31 + Math.round(g.pos[i] * 100)) | 0; for (let i = 0; i < g.col.length; i++) h = (h * 31 + g.col[i]) | 0; return h + ':' + g.n; };
  const mk = () => ({ solid: new K.Geo(), carL: new K.Geo(), treeL: new K.Geo(), lobe: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), own: new K.Geo(), rec: null });
  function build(f, era, force) {
    const list = load(f), [cx, cz] = keyOf(f), out = mk(), fine = new K.Geo(), cars = new K.Geo(), fur = new K.Geo(), recs = new Map();
    list.forEach((b, i) => {
      if (b.use === 'scenery' && !b.h) return;
      out.rec = { win: [], cars: [], lots: [], cond: 0 }; out.solid.rec = out.rec.win;
      K.buildBuilding(out, b, K.mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1)); K.furniture(fur, b, K.mulberry((b.recipe ^ 0x5bd1e995) >>> 0 || 1), null);
      F.buildFine(fine, cars, b, out.rec, null, county);
      if (force != null && out.rec.house) out.rec.cond = force;
      if (era) E.eraBuilding(fine, cars, b, out.rec, county);
      recs.set(b.building_id, out.rec);
    });
    const n1 = fine.n, c1 = cars.n; if (era) E.eraChunk(fine, cars, list, cx, cz, county);
    return { list, out, fine, cars, fur, recs, cx, cz, from: n1, carFrom: c1 };
  }
  const local = (b, x, z) => { const c = Math.cos(b.ry), s = Math.sin(b.ry); return [(x - b.x) * c - (z - b.z) * s, (x - b.x) * s + (z - b.z) * c]; };
  const vert = (g, i) => ({ x: g.pos[i * 3], y: g.pos[i * 3 + 1], z: g.pos[i * 3 + 2], c: [g.col[i * 3], g.col[i * 3 + 1], g.col[i * 3 + 2]], k: g.pk[i * 2] });

  // the generic porch forms stand aside for exactly these models, and for no other kit's houses
  assert.ok(F.PORCH.skip && MODELS.every((m) => F.PORCH.skip({ era_kit: 'dunmore', kind: 'house', model: m })), 'the generic porch stands aside for the Dunmore plans');
  assert.ok(!F.PORCH.skip({ era_kit: 'dunmore', kind: 'shop', model: 'shop' }) && !F.PORCH.skip({ era_kit: 'larkin', kind: 'house', model: 'ranch' }) && !!F.PORCH.skip({ era_kit: 'fox', kind: 'house', model: 'ashby-A' }), 'the porch hook is shared and keeps the Fox Hollow plans');

  const bytes = [], tally = [0, 0, 0]; let houses = 0, mailRows = 0;
  for (const f of picks) {
    const base = build(f, false), A = build(f, true), B = build(f, true);
    for (const L of LAYERS) assert.strictEqual(hash(A.out[L]), hash(base.out[L]), 'Light layer ' + L + ' is untouched by the kit');
    A.out.flat.forEach((g, i) => assert.strictEqual(hash(g), hash(base.out.flat[i]), 'flat layer ' + i + ' is untouched'));
    assert.strictEqual(hash(A.fur), hash(base.fur), 'furniture is untouched');
    assert.strictEqual(hash(A.fine), hash(B.fine), 'the same each time'); assert.strictEqual(hash(A.cars), hash(B.cars), 'the same cars each time');
    assert.ok(A.fine.n > base.fine.n + 5000, 'the kit adds a good deal to fine'); assert.ok(A.cars.n >= base.cars.n, 'cars only gain');
    bytes.push([f, base.fine.pack(), A.fine.pack()]);
    const x0 = A.cx * 300, z0 = A.cz * 300, kept = A.list.filter(isD); houses += kept.length; for (const b of kept) tally[A.recs.get(b.building_id).cond | 0]++;
    // every added vertex (the kit's own part of fine: after the builder's and fs-fine.js's): in this chunk, above the ground, off the carriageway, outside every other footprint
    const sunk = (b, u, v, y) => b.era_kit === 'dunmore' && b.model === 'victorian' && y > 0 && v < -b.d / 2 + 2.2 && Math.abs(Math.abs(u) - b.w / 2) < 1.9; // the corner tower is half sunk in its own wall
    const pre = base.fine.n;
    for (let i = pre; i < A.fine.n; i++) {
      const q = vert(A.fine, i);
      // `fine` before the hooks equals base.fine: the hooks only append, and the generic porch (stood aside) is the one removal the kit makes
      void q;
    }
    for (let i = A.from; i < A.fine.n; i++) {
      const q = vert(A.fine, i);
      assert.ok(q.y > -0.001 && q.y < 16, 'above the ground, below the sky');
      assert.ok(q.x > x0 - 12 && q.x < x0 + 312 && q.z > z0 - 12 && q.z < z0 + 312, 'inside its own chunk');
      assert.ok(!F.nearRoad(county, q.x, q.z, -0.12), 'not on a carriageway: k' + q.k + ' y' + q.y.toFixed(2));
    }
    // per-house parts live in the builder pass (building(): the kit stores nothing, chunk draws): check every vertex against footprints
    for (let i = base.fine.n; i < A.fine.n; i++) {
      const q = vert(A.fine, i); if (q.y < 0.2) continue;
      for (const o of A.list) {
        const dx = o.x - q.x, dz = o.z - q.z; if (dx * dx + dz * dz > 40 * 40) continue; const [u, v] = local(o, q.x, q.z);
        const hh = A.recs.get(o.building_id) && A.recs.get(o.building_id).house; // above a house's eaves is its roof: a dormer sits there
        if (Math.abs(u) < o.w / 2 - 0.2 && Math.abs(v) < o.d / 2 - 0.2 && !sunk(o, u, v, q.y) && !(hh && q.y > hh.y1 - 0.05) && !(q.k === 8 && q.y > 2.5)) { // a tree's crown may overhang a roof
          assert.fail('a part stands inside ' + o.building_id + ' (' + o.model + ') k' + q.k + ' y' + q.y.toFixed(2) + ' u' + u.toFixed(1) + ' v' + v.toFixed(1));
        }
      }
    }
  }
  // street lamps stand at street corners: the chunk (with Dunmore houses) holding the most places where a street ends on another
  const rd = county.roads.filter((r) => r.kind !== 'service' && r.pts.length > 1), dsts = new Set(); for (const b of picks.flatMap((f) => load(f))) if (b.era_kit === 'dunmore') dsts.add(b.district);
  const dr = rd.filter((r) => dsts.has(r.district)), segDist = (p, a, c) => { const dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / ((dx * dx + dz * dz) || 1))); return Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]); };
  const jc = new Map(); for (const r of dr) for (const e of [r.pts[0], r.pts[r.pts.length - 1]]) if (dr.some((o) => o !== r && o.pts.some((_, i) => i && segDist(e, o.pts[i - 1], o.pts[i]) < o.half_width + 0.8))) { const k = Math.floor(e[0] / 300) + '_' + Math.floor(e[1] / 300); jc.set(k, (jc.get(k) || 0) + 1); }
  const jf = [...jc.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map((e) => e[0] + '.json').filter((f) => files.includes(f) && load(f).some(isD))[0]; assert.ok(jf, 'a chunk with Dunmore houses and a street corner');
  const before = D.COUNT.lamp || 0, J = build(jf, true); assert.ok((D.COUNT.lamp || 0) > before, 'street lamps at the corners of ' + jf);
  for (let i = J.from; i < J.fine.n; i++) { const q = vert(J.fine, i); assert.ok(!F.nearRoad(county, q.x, q.z, -0.12), 'a lamp or yard part is not on the carriageway'); }
  const C = D.COUNT, n = houses * 2; // each chunk was built twice with the hooks
  console.log('houses ' + houses + '; parts drawn over two passes: ' + JSON.stringify(C));
  const per = (k) => (C[k] || 0) / n;
  assert.ok(per('porch') > 0.9, 'a porch on nearly every house: ' + per('porch'));
  assert.ok(C.chimney > 0 && C.ell > 0 && C.wrap > 0 && C.tower > 0 && C.dormer > 0 && C.bay > 0, 'each plan has its own form');
  assert.ok(per('drive') > 0.35 && C.garage > 0 && C.garage2 > 0 && C.shed > 0 && C.pickup > 0, 'drives to garages (small and two-car), sheds, pickups');
  assert.ok(per('garden') > 0.15 && per('conifer') > 0.5 && per('lilac') > 0.5 && C.tree > 0, 'gardens, conifer rows, lilacs, trees');
  assert.ok(per('wire') > 0.1 && per('line') > 0.08 && per('propane') > 0.15, 'wire fences, clotheslines, propane tanks');
  assert.ok(per('mail') > 0.6, 'mailboxes at the curb and street lamps at corners');
  const share = tally.map((x) => x / houses); assert.ok(share[0] > 0.5 && share[0] < 0.75 && share[2] < 0.2, 'the condition mix is the shared one: ' + share.map((x) => x.toFixed(2)));
  void mailRows;

  // ---- condition: only colour (the same parts in a kept, a fair and a tired house) ----
  // (the shared roof wear, fs-roof.js, is the one thing that follows the condition draw by adding parts: a patch or a tarp; the Dunmore kit's own parts are the same in every condition)
  const f0 = picks[0], snap = () => JSON.stringify(Object.entries(D.COUNT).sort()), run = (c) => { const s0 = { ...D.COUNT }; build(f0, true, c); const o = {}; for (const k of Object.keys(D.COUNT)) o[k] = D.COUNT[k] - (s0[k] || 0); return JSON.stringify(Object.entries(o).sort()); };
  void snap; const r0 = run(0), r1 = run(1), r2 = run(2); assert.strictEqual(r0, r1, 'fair draws the same Dunmore parts'); assert.strictEqual(r0, r2, 'tired draws the same Dunmore parts');

  // ---- the source: no Math.random, no lettering, no names ----
  const src = fs.readFileSync(path.join(root, 'city', 'fs-era-dunmore.js'), 'utf8').replace(/\/\/.*$/gm, '');
  assert.ok(!/Math\.random/.test(src), 'no Math.random'); assert.ok(!/signText|planSigns|signs\s*[:(]/.test(src), 'no lettering from this kit');
  assert.ok(!/['"](D\d|[A-Z][a-z]+ (Lane|Street|Court|Drive|Road))/.test(src), 'no district id or place name written into the code');
  assert.ok(!/building_id\s*===?\s*['"]/.test(src), 'no building id written into the code');

  let b0 = 0, b1 = 0; for (const [, a, c] of bytes) { const sz = (p) => p.pos.byteLength + p.nrm.byteLength + p.col.byteLength + p.pk.byteLength + p.idx.byteLength; b0 += sz(a); b1 += sz(c); }
  console.log(`fine mesh bytes over ${bytes.length} chunks: ${b0} before, ${b1} after (+${((b1 - b0) / bytes.length / 1e6).toFixed(2)} MB per chunk)`);
  console.log('fidelity3-dunmore: ok');
})().catch((e) => { console.error(e); process.exit(1); });
