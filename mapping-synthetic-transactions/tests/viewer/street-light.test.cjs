// Street lighting at dusk (decision 3.66), without a browser and then in one: every district's lamps get a warm pool on the ground through one
// shared path (city/fs-lights.js), only on Balanced and High; the three districts whose kit placed no street lamp get plan-derived ones; the pools
// are the same each time, sit in the ground's order (above the roads, below every solid), respect the phone cap, are zero by day, and Light is untouched.
const assert = require('assert'), fs = require('fs'), path = require('path');
const { chromium, serve, open } = require('./helper.cjs');
(async () => {
  const root = path.join(__dirname, '..', '..'), K = await import(path.join(root, 'city', 'fs-kits.js')), F = await import(path.join(root, 'city', 'fs-fine.js')), E = await import(path.join(root, 'city', 'fs-era.js')), Lt = await import(path.join(root, 'city', 'fs-lights.js'));
  const ws = fs.readFileSync(path.join(root, 'city', 'fs-world.js'), 'utf8'), lay = (n, f) => Number(new RegExp(n + ': \\{[^}]*' + f + ': ([0-9.]+)').exec(ws)[1]); // fs-world.js imports three: read LAYERS from the source
  const dir = path.join(root, 'data', 'plan', 'v1', 'chunks'), county = JSON.parse(fs.readFileSync(path.join(root, 'data', 'plan', 'v1', 'county.json')));
  const files = fs.readdirSync(dir).sort(), load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f))).buildings, keyOf = (f) => f.replace('.json', '').split('_').map(Number);
  const hash = (g) => { let h = 0; for (let i = 0; i < g.pos.length; i++) h = (h * 31 + Math.round(g.pos[i] * 100)) | 0; for (let i = 0; i < g.pk.length; i++) h = (h * 31 + g.pk[i]) | 0; return h + ':' + g.n; };
  const mk = () => ({ solid: new K.Geo(), carL: new K.Geo(), treeL: new K.Geo(), lobe: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), own: new K.Geo(), rec: null });
  function build(f, withRoadLamps) {
    const list = load(f), [cx, cz] = keyOf(f), out = mk(), fine = new K.Geo(), cars = new K.Geo();
    list.forEach((b, i) => {
      if (b.use === 'scenery' && !b.h) return;
      out.rec = { win: [], cars: [], lots: [], cond: 0 }; out.solid.rec = out.rec.win;
      K.buildBuilding(out, b, K.mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1)); F.buildFine(fine, cars, b, out.rec, null, county); E.eraBuilding(fine, cars, b, out.rec, county);
    });
    const n0 = fine.n; E.eraChunk(fine, cars, list, cx, cz, county);
    return { list, out, fine, chunkFrom: n0 };
  }
  const lampsIn = (g, from = 0) => { let n = 0; for (let i = from; i < g.n; i++) if (g.pk[i * 2] === 13) n++; return n; };
  const kits = ['pelham', 'larkin', 'fox', 'ashford', 'dunmore', 'route9'], tot = {};
  for (const kit of kits) {
    // the chunk with the most buildings of the kit
    const count = files.map((f) => [f, load(f).filter((b) => b.era_kit === kit).length]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    let f = count[0][0], A = build(f);
    for (const c of count.slice(1, 10)) { if (Lt.lampPools([A.fine, A.out.solid]).n) break; f = c[0]; A = build(f); } // a dense chunk that has a lamp (corner lamps need a crossing)
    const B = build(f), solidBefore = hash(A.out.solid);
    const P = Lt.lampPools([A.fine, A.out.solid]), P2 = Lt.lampPools([B.fine, B.out.solid]);
    assert.ok(P.n > 0 && P.n % 4 === 0 && P.idx.length === P.n / 4 * 6, kit + ': lamp pools exist, four vertices and two triangles each (' + P.n + ')');
    assert.strictEqual(hash(P), hash(P2), kit + ': the same pools each time');
    assert.strictEqual(hash(A.out.solid), solidBefore, kit + ': the pool pass leaves the Light layers alone');
    for (let i = 0; i < P.n; i++) { assert.strictEqual(P.pos[i * 3 + 1], Lt.POOL_Y, 'a pool lies flat at its height'); assert.strictEqual(P.pk[i * 2], 13); assert.ok(P.pk[i * 2 + 1] >= 100); }
    // each pool is centred under a lamp: some kind-13 vertex lies within a metre of its centre
    const lamps = []; for (const g of [A.fine, A.out.solid]) for (let i = 0; i < g.n; i++) if (g.pk[i * 2] === 13) lamps.push([g.pos[i * 3], g.pos[i * 3 + 2]]);
    for (let q = 0; q < P.n; q += 4) { const cx = (P.pos[q * 3] + P.pos[(q + 2) * 3]) / 2, cz = (P.pos[q * 3 + 2] + P.pos[(q + 2) * 3 + 2]) / 2; assert.ok(lamps.some(([x, z]) => Math.hypot(x - cx, z - cz) < 1.6), kit + ': a pool under a lamp'); }
    // the phone cap: at most 24, and no porch lamps (head under 2.8 m)
    const Ph = Lt.lampPools([A.fine, A.out.solid], 24, true); assert.ok(Ph.n / 4 <= 24 && Ph.n <= P.n, kit + ': the phone draws fewer pools (' + Ph.n / 4 + ' of ' + P.n / 4 + ')');
    // the chunk's street lamps (the kit's own or the shared ones): heads at 5 m and up
    let heads = 0; for (let i = A.chunkFrom; i < A.fine.n; i++) if (A.fine.pk[i * 2] === 13 && A.fine.pos[i * 3 + 1] > 4.5) heads++;
    tot[kit] = { pools: P.n / 4, phone: Ph.n / 4, streetHeads: heads, bytes: P.pack().pos.byteLength + P.pack().nrm.byteLength + P.pack().col.byteLength + P.pack().pk.byteLength + P.pack().idx.byteLength };
    assert.ok(tot[kit].bytes < 60000, kit + ': pools add very little (' + tot[kit].bytes + ' bytes)');
  }
  console.log('pools', JSON.stringify(tot));
  // the districts that had no street lamp now have them, from the shared path, and none stands in a lot or on a carriageway
  for (const kit of ['larkin', 'ashford', 'route9']) {
    const count = files.map((f) => [f, load(f).filter((b) => b.era_kit === kit).length]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    let seen = 0;
    for (const [f] of count.slice(0, 6)) {
      const [cx, cz] = keyOf(f), list = load(f), fine = new K.Geo(); Lt.roadLamps(fine, list, cx, cz, county);
      for (let i = 0; i < fine.n; i++) if (fine.pk[i * 2] === 13) { seen++; const x = fine.pos[i * 3], z = fine.pos[i * 3 + 2]; assert.ok(x >= cx * 300 - 1 && x < cx * 300 + 301 && z >= cz * 300 - 1 && z < cz * 300 + 301, 'a lamp stays in its chunk'); assert.ok(!F.nearRoad(county, x, z, 0), kit + ': a lamp head is clear of the carriageway'); }
      const again = new K.Geo(); Lt.roadLamps(again, list, cx, cz, county); assert.strictEqual(hash(again), hash(fine), kit + ': the shared street lamps are seeded');
    }
    assert.ok(seen > 0, kit + ' gets street lamps from the shared path: ' + seen);
  }
  // the ground's order: after the markings, before every solid
  assert.ok(Lt.POOL_ORDER > lay('marking', 'order') && Lt.POOL_ORDER < lay('solid', 'order'), 'pools are painted above roads and markings, below solids');
  assert.ok(Lt.POOL_Y > lay('road', 'y'), 'pools lie above the road');

  // ---- in the browser: Light draws no pool; Balanced and High do at night, in each of the six districts; by day they are zero ----
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await page.waitForTimeout(2500);
    await page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); App.seek(1230); v.setQuality('light'); });
    const wait = (f, arg, ms = 240000) => page.waitForFunction(f, arg, { timeout: ms, polling: 500 });
    const seen = [];
    for (const d of ['D1', 'D2', 'D3', 'D4', 'D5', 'D6']) {
      await page.evaluate((d) => { const f = FullView.districtFrame(d); FullView.flyTo({ ...f, h: 90, pitch: 40 }, { instant: true }); }, d);
      await wait(() => FullView._state().detail.length >= 2); await page.waitForTimeout(1500);
      const L = await page.evaluate(() => FullView._parts()); assert.ok(!L['detail-pool'] || L['detail-pool'].n === 0, d + ': Light builds no pool mesh');
      await page.evaluate(() => FullView.setQuality('balanced'));
      await wait(() => { const p = FullView._parts(); return p['detail-fine'] && p['detail-fine'].visible >= 1; }); await page.waitForTimeout(1500);
      const B = await page.evaluate(() => ({ p: FullView._parts(), o: FullView._pool() }));
      assert.ok(B.p['detail-pool'] && B.p['detail-pool'].visible > 0, d + ': Balanced shows lamp pools at night: ' + JSON.stringify(B.p['detail-pool']));
      assert.ok(B.o.lamp > 0.9 && B.o.visible, d + ': the lamp uniform is up at night'); seen.push(d + ':' + B.p['detail-pool'].visible);
      await page.evaluate(() => FullView.setQuality('high')); await page.waitForTimeout(2500);
      const H = await page.evaluate(() => FullView._parts()); assert.ok(H['detail-pool'] && H['detail-pool'].visible > 0, d + ': High shows lamp pools');
      await page.evaluate(() => FullView.setQuality('light')); await page.waitForTimeout(800);
      const L2 = await page.evaluate(() => FullView._parts()); assert.strictEqual((L2['detail-pool'] || { visible: 0 }).visible, 0, d + ': Light shows no pool');
    }
    console.log('pool meshes at night', seen.join(' '));
    await page.evaluate(() => { FullView.setQuality('balanced'); App.seek(720); });
    await page.waitForTimeout(2500);
    const day = await page.evaluate(() => FullView._pool()); assert.ok(day.lamp === 0 && !day.visible, 'by day the pools are zero and not drawn: ' + JSON.stringify(day));
    assert.deepStrictEqual(log.errors, [], 'no page errors');
  } finally { await browser.close(); srv.close(); }
  console.log('street-light ok');
})().catch((e) => { console.error(e); process.exit(1); });
