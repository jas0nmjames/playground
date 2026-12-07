// Full scale fidelity, second pass (decision 3.36), without a browser: signs only carry names that are in the plan, scenery places show
// their names, street blades stand where two differently named roads cross, parking lots are filled by a seed from plan ids, the
// lab's seven car kinds all turn up, wires join poles, and every part is the same each time it is built.
const assert = require('assert'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, '..', '..'), K = await import(path.join(root, 'city', 'fs-kits.js')), F = await import(path.join(root, 'city', 'fs-fine.js'));
  const dir = path.join(root, 'data', 'plan', 'v1', 'chunks'), county = JSON.parse(fs.readFileSync(path.join(root, 'data', 'plan', 'v1', 'county.json')));
  const files = fs.readdirSync(dir).sort(), load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f))).buildings, keyOf = (f) => f.replace('.json', '').split('_').map(Number);
  const names = new Set([...county.landmarks.map((l) => l.name), ...county.roads.map((r) => r.name)]);

  // ---- signs: every text is a name from the plan; scenery places show theirs; blades stand at a crossing of two named roads ----
  let shop = 0, post = 0, blade = 0; const roadNames = new Set(county.roads.map((r) => r.name)), seenPost = new Set();
  for (const f of files) {
    const [cx, cz] = keyOf(f), list = load(f), plan = F.planSigns(cx, cz, list, county);
    for (const it of plan.items) {
      assert.ok(names.has(it.text) || [...names].some((n) => n.includes(it.text)), 'a sign says only a name from the plan: ' + it.text);
      if (it.type === 'blade') { blade++; assert.ok(roadNames.has(it.text), 'a blade is a road name: ' + it.text); } else if (it.type === 'post') { post++; seenPost.add(it.id); } else shop++;
      assert.ok(it.w > 0 && it.h > 0 && Number.isFinite(it.x + it.z + it.nx + it.nz), 'a sign has a place and a size');
    }
    const again = F.planSigns(cx, cz, list, county); assert.deepStrictEqual(again.items, plan.items, 'signs are the same each time');
  }
  const scenery = county.landmarks.filter((l) => l.org === 'scenery' && !(l.building_ids || []).length && F.signText(l.name));
  // descriptions and history from the plan are never lettered (decision 3.36): only proper names
  for (const bad of ['The red-rated blocks', 'Within 500 ft of the spur', 'Vacant lot (fire, 1978), Hanley\'s Flour ghost sign', 'The 1962 renewal blocks', 'Rent-to-own store on Mill Street', 'Main Street shop signs (era kit)'])
    assert.strictEqual(F.signText(bad), null, 'not lettered: ' + bad);
  assert.strictEqual(F.signText('Branch bank ("First Valley Bank")'), 'First Valley Bank'); assert.strictEqual(F.signText('Ash River Park'), 'Ash River Park');
  assert.ok(scenery.length >= 3 && scenery.every((l) => seenPost.has(l.landmark_id)), 'every scenery place with a proper name and no building shows it: ' + scenery.length);
  console.log(`signs: ${shop} shop, ${post} place posts, ${blade} blades`);
  assert.ok(shop >= 3 && blade > 500, 'shop signs and street blades exist');

  // ---- cars, lots, wires, mid detail ----
  const kinds = new Set(), fills = [], decor = { a: 0, b: 0 }; let stalls = 0, cars = 0, lots = 0, wires = 0, mid = 0, onRoadStalls = 0;
  const buildChunk = (list, veh) => {
    const out = { solid: new K.Geo(), carL: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), own: new K.Geo(), rec: null }, fur = new K.Geo(), fine = new K.Geo(), car = new K.Geo(), poles = [];
    list.forEach((b, i) => {
      if (b.use === 'scenery' && !b.h) return;
      out.rec = { win: [], cars: [], lots: [], cond: 0 }; out.solid.rec = out.rec.win;
      K.buildBuilding(out, b, K.mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1)); K.furniture(fur, b, K.mulberry((b.recipe ^ 0x5bd1e995) >>> 0 || 1), poles);
      F.buildFine(fine, car, b, out.rec, veh(b), county);
      for (const lot of out.rec.lots) for (const st of F.lotStalls(b, lot, county)) { const [x, , z] = K.WU(K.frameOf(b), st.u, st.v, 0); onRoadStalls += F.nearRoad(county, x, z, 1) ? 1 : 0; }
    });
    return { out, fur, fine, car, poles };
  };
  const hash = (g) => { let h = 0; for (let i = 0; i < g.pos.length; i++) h = (h * 31 + Math.round(g.pos[i] * 100)) | 0; return h + ':' + g.n; };
  for (let i = 0; i < files.length; i += 11) {
    const list = load(files[i]); if (!list.length) continue;
    const A = buildChunk(list, (b) => b.building_id.charCodeAt(4) % 4), B = buildChunk(list, (b) => b.building_id.charCodeAt(4) % 4);
    assert.strictEqual(hash(A.fine), hash(B.fine), 'mid detail is the same each time'); assert.strictEqual(hash(A.car), hash(B.car), 'cars are the same each time');
    cars += A.car.n; mid += A.fine.n; wires += F.wiresOf(A.poles).wires;
    for (const b of list) { for (let k = 0; k < 3; k++) { const p = F.lotFillOf(b, k); assert.strictEqual(p, F.lotFillOf(b, k), 'lot fill is deterministic'); fills.push(p); assert.ok(p > 0.05 && p < 0.95, 'a lot is never empty or full by rule'); } }
    // decorative (no household data) against household vehicles: a house with 0 vehicles has no driveway car, with 3 it has some
    const none = buildChunk(list, () => 0), many = buildChunk(list, () => 3);
    assert.ok(many.car.n >= none.car.n, 'households with vehicles add driveway cars'); decor.a += none.car.n; decor.b += many.car.n;
  }
  assert.ok(cars > 5000 && mid > 20000 && wires > 20, `cars ${cars}, mid ${mid}, wires ${wires}`);
  assert.ok(decor.b > decor.a, 'driveway cars follow the vehicle count');
  const sorted = fills.slice().sort((a, b) => a - b); assert.ok(sorted[Math.floor(sorted.length * 0.9)] - sorted[Math.floor(sorted.length * 0.1)] > 0.3, 'lots vary: some half full, some near empty, some fuller');
  // every kind the lab has is reachable, across the era kits
  for (const kit of ['fox', 'larkin', 'pelham', 'ashford', 'dunmore', 'route9']) { const R = K.mulberry(7 + kit.length); for (let i = 0; i < 400; i++) kinds.add(F.carLook(kit, R, true).kind); }
  assert.deepStrictEqual([...kinds].sort(), [...F.CAR_KINDS].sort(), 'seven kinds of car');
  const ages = new Set(); { const R = K.mulberry(3); for (let i = 0; i < 300; i++) ages.add(F.carLook('ashford', R, false).age); } assert.deepStrictEqual([...ages].sort(), ['mid', 'new', 'old'], 'three ages');
  // a lot's stalls stay out of its own building
  const big = files.map(load).flat().find((b) => b.kind === 'bigbox'); if (big) for (const s of F.stallsOf(big, { cu: 0, cv: 0, w: big.w + 14, d: big.d + 28 })) assert.ok(Math.abs(s.u) - 1.35 >= big.w / 2 + 1.5 || Math.abs(s.v) - 2.75 >= big.d / 2 + 1.5, 'no stall under the building');
  console.log(`fidelity-2: cars ${cars} verts, mid ${mid}, wires ${wires}, lot fill spread ${sorted[Math.floor(sorted.length * 0.1)].toFixed(2)} to ${sorted[Math.floor(sorted.length * 0.9)].toFixed(2)}`);
  // ---- the no-repeat rule still holds with porch forms and wings in the signature (norepeat.test.cjs checks the whole county) ----
  const a = load(files.find((f) => /^-?\d+_\d+/.test(f))).find((b) => b.kind === 'house'); if (a) assert.ok(K.sigOf(a).includes('|'), 'a house has a signature');
  assert.strictEqual(onRoadStalls, 0, 'no parking stall stands in a street'); console.log('stalls in a street:', onRoadStalls);
  console.log('fidelity2 ok');
})().catch((e) => { console.error(e); process.exit(1); });
