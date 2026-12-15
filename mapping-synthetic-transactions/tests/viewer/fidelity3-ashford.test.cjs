// Full scale fidelity 3, Satellite city (the Ashford kit), without a browser: real chunks go through buildBuilding, buildFine and the era hooks.
// The kit adds porches, skins, front fences, clotheslines, gardens, lean-tos, air conditioners and porch lamps only to `fine` (never `solid`);
// it is the same each time; the shared roof wear (every kit) follows one set of rates by condition, and no two tarps sit within two lots.
const assert = require('assert'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, '..', '..'), K = await import(path.join(root, 'city', 'fs-kits.js')), F = await import(path.join(root, 'city', 'fs-fine.js')), E = await import(path.join(root, 'city', 'fs-era.js'));
  const dir = path.join(root, 'data', 'plan', 'v1', 'chunks'), county = JSON.parse(fs.readFileSync(path.join(dir, '..', 'county.json')));
  for (const f of ['fs-era-ashford.js', 'fs-roof.js', 'fs-era.js']) assert.ok(!/Math\.random/.test(fs.readFileSync(path.join(root, 'city', f), 'utf8').replace(/\/\/.*$/gm, '')), 'no Math.random in ' + f);
  const files = fs.readdirSync(dir).sort(), keyOf = (f) => f.replace('.json', '').split('_').map(Number), HOUSES = ['house', 'rural_house', 'farmhouse', 'millhouse', 'group_home'];
  const load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f))).buildings;
  const build = (list, cx, cz) => {
    const out = { solid: new K.Geo(), carL: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), own: new K.Geo(), lobe: new K.Geo(), rec: null }, fur = new K.Geo(), fine = new K.Geo(), cars = new K.Geo(), fineBase = new K.Geo(), carsBase = new K.Geo();
    const solidAt = [], recs = new Map(); let nBuild = 0;
    list.forEach((b, i) => {
      if (b.use === 'scenery' && !b.h) return;
      out.rec = { win: [], cars: [], lots: [], cond: 0 }; out.solid.rec = out.rec.win;
      K.buildBuilding(out, b, K.mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1)); K.furniture(fur, b, K.mulberry((b.recipe ^ 0x5bd1e995) >>> 0 || 1), null);
      F.buildFine(fine, cars, b, out.rec, null, county); F.buildFine(fineBase, carsBase, b, out.rec, null, county);
      const s0 = out.solid.n; E.eraBuilding(fine, cars, b, out.rec, county); solidAt.push(out.solid.n - s0); recs.set(b.building_id, out.rec);
    });
    nBuild = fine.n;
    const tarps = E.eraChunk(fine, cars, list, cx, cz, county);
    return { out, fine, cars, fineBase, carsBase, solidAt, recs, nBuild, tarps };
  };
  const hash = (g) => { let h = 0; for (let i = 0; i < g.pos.length; i++) h = (h * 31 + Math.round(g.pos[i] * 100)) | 0; return h + ':' + g.n; };
  const kindN = (g, k) => { let n = 0; for (let i = 0; i < g.n; i++) if (g.pk[i * 2] === k) n++; return n; };
  const hasCol = (g, c) => { const [r, gg, b] = K.rgb(c); for (let i = 0; i < g.n; i++) if (g.col[i * 3] === r && g.col[i * 3 + 1] === gg && g.col[i * 3 + 2] === b) return true; return false; };
  // ---- the dense Ashford chunks ----
  const ash = []; for (const f of files) { const l = load(f), n = l.filter((b) => b.era_kit === 'ashford' && b.kind === 'millhouse').length; if (n > 100) ash.push({ f, list: l, n }); }
  ash.sort((a, c) => c.n - a.n); assert.ok(ash.length >= 3, 'real Ashford chunks found');
  let before = 0, after = 0, houses = 0, lamps = 0, doors2 = 0, tarps = 0, bytesChunk = null;
  for (const { f, list } of ash.slice(0, 3)) {
    const [cx, cz] = keyOf(f), A = build(list, cx, cz), B = build(list, cx, cz);
    assert.ok(A.solidAt.every((n) => n === 0), 'the era hooks write nothing into solid');
    assert.strictEqual(hash(A.fine), hash(B.fine), 'fine is the same each time'); assert.strictEqual(hash(A.cars), hash(B.cars), 'cars are the same each time');
    assert.strictEqual(A.cars.n, A.carsBase.n, 'ashford adds nothing to cars');
    const hs = list.filter((b) => b.era_kit === 'ashford' && b.kind === 'millhouse'); houses += hs.length;
    assert.ok(A.fine.n > A.fineBase.n * 1.3, 'the kit adds detail to fine: ' + A.fine.n + ' vs ' + A.fineBase.n);
    assert.ok(A.fine.n > A.nBuild, 'the chunk hook adds fences, yards and lean-tos');
    const l13 = kindN(A.fine, 13) - kindN(A.fineBase, 13); assert.ok(l13 >= hs.length * 4, 'a porch lamp by every front door: ' + l13); lamps += l13 / 8;
    assert.ok(kindN(A.fine, 11) > kindN(A.fineBase, 11), 'garden soil in some yards');
    assert.ok(kindN(A.fine, 12) > kindN(A.fineBase, 12) + 100, 'air conditioners, dishes and chain-link are metal');
    const bytes = (g) => g.n * 20 + g.idx.length * 2; before += bytes(A.fineBase); after += bytes(A.fine); if (!bytesChunk) bytesChunk = [bytes(A.fineBase), bytes(A.fine), hs.length];
    // every house has its skin colour (a D4P paint, vinyl or asbestos tone, aged by condition) in fine; some duplexes show two
    const pal = ['#efe9dc', '#e6dccb', '#d4d7cf', '#c9b48a', '#9fb3a0', '#b9c7d4', '#d7b4a6', '#e8d9a0', '#a7b8b0', '#f2efe8', '#c8c0aa', '#e2ddcf', '#cfd2c8', '#d8cdb6', '#b9bdb5', '#c9d2d6', '#e0ddd2', '#c8ccc5', '#d6cfc0', '#cfd6cc'];
    assert.ok(pal.filter((c) => hasCol(A.fine, c)).length >= 8, 'a chunk shows many skin colours');
    tarps += A.tarps.length; if (A.tarps.length) assert.ok(hasCol(A.fine, E.TARP), 'a tarp is drawn in its grey-blue');
  }
  // ---- the shared roof wear: the same rates in every kit, and no two tarps near each other ----
  const rate = { 0: [0, 0, 0], 1: [0, 0, 0], 2: [0, 0, 0] }, tb = {}; let chunks = 0;
  for (const kit of ['pelham', 'larkin', 'fox', 'ashford', 'dunmore', 'route9']) {
    let got = 0;
    for (const f of files) { if (got >= 14) break; const l = load(f); const hs = l.filter((b) => b.era_kit === kit && HOUSES.includes(b.kind)); if (hs.length < 8) continue; got++; chunks++;
      const A = build(l, ...keyOf(f)), won = new Set(A.tarps), W = l.filter((b) => won.has(b.building_id));
      for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) assert.ok(!E.tarpNear(W[i], W[j]), 'two tarps within 2 lots in ' + f + ': ' + W[i].street + ' ' + W[i].along + ' / ' + W[j].along);
      for (const b of hs) { const r = A.recs.get(b.building_id); if (!r || !r.house) continue; const c = r.cond | 0, w = E.wearOf(b, c), k = tb[kit] || (tb[kit] = [0, 0]);
        rate[c][0]++; if (won.has(b.building_id)) { rate[2][2]++; assert.strictEqual(c, 2, 'tarps only on tired roofs'); k[1]++; } else if (w.patch != null) rate[c][1]++; if (c === 2) k[0]++; if (c === 0) assert.ok(w.patch == null && !w.cand && !won.has(b.building_id), 'kept roofs stay as they are'); } }
    assert.ok(got >= 1, 'sampled ' + kit);
  }
  const fair = rate[1][1] / rate[1][0], tired = rate[2][1] / rate[2][0], tarpRate = rate[2][2] / rate[2][0];
  assert.ok(Math.abs(fair - 0.2) < 0.05, 'fair roofs re-roofed about 20 %: ' + fair.toFixed(3)); assert.ok(Math.abs(tired - 0.35 * (1 - 0.06)) < 0.07, 'tired roofs patched about 35 %: ' + tired.toFixed(3));
  assert.ok(tarpRate > 0.035 && tarpRate < 0.09, 'tarps on about 6 % of tired roofs, the same in every kit: ' + tarpRate.toFixed(3) + ' of ' + rate[2][0]);
  for (const [k, v] of Object.entries(tb)) assert.ok(v[0] < 30 || v[1] / v[0] < 0.2, 'no kit exaggerates: ' + k + ' ' + v[1] + '/' + v[0]);
  // two chunks never put tarps near each other: a candidate lies at least TARP_MARGIN inside its chunk
  const cs = []; for (const f of files.slice(0, 400)) for (const b of load(f)) if (HOUSES.includes(b.kind) && E.tarpZone(b)) cs.push([f, b]);
  assert.ok(cs.length > 100, 'tarp candidates exist: ' + cs.length);
  for (const [f, b] of cs.slice(0, 600)) { const [cx, cz] = keyOf(f); assert.ok(b.x - cx * 300 >= 30 - 1e-6 && b.x - cx * 300 < 270 && b.z - cz * 300 >= 30 - 1e-6 && b.z - cz * 300 < 270, 'candidate inside its chunk: ' + f); }
  console.log(`fidelity3-ashford ok: ${ash.length} dense chunks, ${houses} mill houses, lamps ~${Math.round(lamps)}, tarps in sample ${tarps}; tired tarp rate ${tarpRate.toFixed(3)} (${rate[2][2]}/${rate[2][0]} over ${chunks} chunks), fair patch ${fair.toFixed(2)}, tired patch ${tired.toFixed(2)}; chunk fine bytes ${bytesChunk[0]} -> ${bytesChunk[1]} (${bytesChunk[2]} houses)`);
})().catch((e) => { console.error(e); process.exit(1); });
