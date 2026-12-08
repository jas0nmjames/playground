// Full scale (wave 3a): lazy load, render, toll plaza geometry, ground layer order, quality step-down, no-repeat, picking.
// MV_SHOTS=1 also writes the screenshots in screenshots/wave3a/ (slow under software rendering).
const assert = require('assert'), path = require('path');
const { chromium, serve, open, ROOT } = require('./helper.cjs');
const SHOTS = !!process.env.MV_SHOTS;
const OUTD = path.join(ROOT, 'screenshots', 'wave3a');

async function settle(page, ms, want = 4) { // wait until some detail chunks are built, then a little longer
  await page.waitForFunction((n) => FullView._state().detail.length >= n, want, { timeout: 240000, polling: 1000 }).catch(() => {});
  await page.waitForTimeout(ms);
}

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await page.waitForTimeout(2500);
    const early = log.requests.filter((u) => /city\/fullscale\.js|data\/plan\/v1\/chunks\/|county\.json/.test(u));
    assert.deepStrictEqual(early, [], 'nothing of Full scale is requested on a plain first load');

    const r = await page.evaluate(async () => {
      await import('./city/fullscale.js');
      const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full');
      await v.load(); v.setQuality('balanced'); v.autoQuality = false;
      App.setPlaying(false); App.seek(780);
      const [x, z] = MVPlan.districts.D2.centre; v.flyTo({ x, z, h: 220, heading: 0.3 }, { instant: true });
      return { state: v._state(), q: v.quality() };
    });
    assert.ok(r.state.loaded && r.state.listed > 2000, 'the coarse layer loads');
    await settle(page, 4000);

    // ---- the toll plaza: booths across the roadway, lanes along travel_dir, the canopy spanning the road ----
    const pz = await page.evaluate(() => {
      const p = FullView._plaza(), t = p.travel, b = p.booths, ax = [b[b.length - 1][0] - b[0][0], b[b.length - 1][1] - b[0][1]], L = Math.hypot(...ax);
      const lane = p.laneLines[0], ld = [lane[1][0] - lane[0][0], lane[1][1] - lane[0][1]], ll = Math.hypot(...ld);
      return { rowDotTravel: (ax[0] * t[0] + ax[1] * t[1]) / L, laneDotTravel: (ld[0] * t[0] + ld[1] * t[1]) / ll, canopyUDotTravel: p.canopy.u[0] * t[0] + p.canopy.u[1] * t[1], canopyW: p.canopy.w, span: p.span, lanes: p.lanes, booths: b.length, rowLen: L, spacing: p.boothSpacing };
    });
    console.log(JSON.stringify(pz));
    assert.ok(Math.abs(pz.rowDotTravel) < 0.05, 'the booth row is perpendicular to travel_dir');
    assert.ok(Math.abs(pz.laneDotTravel) > 0.99, 'lane lines run along travel_dir');
    assert.ok(Math.abs(pz.canopyUDotTravel) < 0.05 && pz.canopyW >= pz.rowLen + pz.spacing, 'the canopy spans the roadway across travel_dir');
    assert.ok(pz.booths >= 3, 'booths in a row');

    // ---- the vertical order: ground, fields, lawns, then roads above every ground layer, then markings ----
    const layers = await page.evaluate(() => FullView._layers());
    const L = (n) => layers.find((l) => l.name === n || l.key === n);
    const order = ['ground', 'fields', 'woods', 'park', 'bank', 'water', 'rail', 'detail-flat', 'sidewalk', 'road', 'plaza', 'marking'];
    let prev = null;
    for (const n of order) {
      const l = L(n); assert.ok(l, 'layer ' + n + ' exists');
      if (prev) { assert.ok(l.y >= prev.y && l.order > prev.order, `${n} sits above ${prev.name} (y ${l.y} vs ${prev.y}, order ${l.order} vs ${prev.order})`); }
      prev = l;
    }
    for (const l of layers.filter((q) => ['fields', 'woods', 'park', 'bank', 'water', 'rail', 'detail-flat', 'sidewalk', 'road', 'plaza', 'marking'].includes(q.name))) assert.strictEqual(l.depthTest, false, l.name + ' is painted in order, not by depth');
    for (const l of layers.filter((q) => q.name === 'detail-flat')) assert.ok(l.order < L('sidewalk').order && l.y < L('road').y, 'building details sit below the roads');

    // ---- no-repeat: no identical recipe within two lots on the same side of a street ----
    const rep = await page.evaluate(async () => {
      const kits = await import('./city/fs-kits.js'); const streets = new Map(); let pairs = 0, ident = 0;
      for (const k of FullView._state().detail) { const c = FullView._chunk(k); for (const b of c.list) if (b.use === 'home' && ['house', 'rowhouse', 'millhouse', 'farmhouse'].includes(b.kind)) { const id = b.street_id + b.side; (streets.get(id) || streets.set(id, []).get(id)).push(b); } }
      for (const list of streets.values()) { list.sort((a, b) => a.along - b.along); for (let i = 0; i < list.length; i++) for (let j = i + 1; j <= i + 2 && j < list.length; j++) { if (list[j].along - list[i].along > 120) continue; pairs++; if (kits.sigOf(list[i]) === kits.sigOf(list[j])) ident++; } }
      return { pairs, ident };
    });
    console.log('no-repeat', JSON.stringify(rep));
    assert.ok(rep.pairs > 20, 'enough lots to check'); assert.strictEqual(rep.ident, 0, 'no identical recipe within two lots');

    // ---- picking: a home's roof picks that building ----
    const pick = await page.evaluate(() => {
      const [k] = FullView._state().detail; const c = FullView._chunk(k);
      for (const b of c.list) { if (b.use !== 'home') continue; const [px, py] = FullView.project(b.x, b.h * 0.8, b.z); if (px < 40 || py < 40 || px > FullView.size()[0] - 40 || py > FullView.size()[1] - 40) continue; const p = FullView.pickPlace(px, py, App.S); if (p && p.type === 'place') return { want: b.building_id, got: p.building, ok: true }; }
      return { ok: false };
    });
    assert.ok(pick.ok, 'a home on screen can be picked as a place');

    // ---- quality: under 24 fps for 5 s steps down one level and calls onQualityDrop ----
    const qd = await page.evaluate(() => {
      const v = FullView; v.setQuality('high'); v.autoQuality = true; let got = null; v.onQualityDrop = (q) => { got = q; };
      for (let i = 0; i < 160 && !got; i++) v._fps(0.1); // 10 fps, simulated
      return { got, now: v.quality() };
    });
    assert.deepStrictEqual(qd, { got: 'balanced', now: 'balanced' }, 'quality steps down after a slow stretch');
    await page.evaluate(() => { FullView.autoQuality = false; });

    if (SHOTS) {
      require('fs').mkdirSync(OUTD, { recursive: true });
      const shot = async (name, cam, opts = {}) => {
        await page.evaluate(async (a) => { let c = a.cam; if (c.d) { const [x, z] = MVPlan.districts[c.d].centre; c = { ...c, x, z }; } FullView.flyTo(c, { instant: true }); }, { cam });
        await page.waitForTimeout(1500); await settle(page, opts.wait || 14000, opts.want || 4);
        await page.screenshot({ path: path.join(OUTD, name + '.png'), timeout: 280000 });
        console.log('shot', name, JSON.stringify(await page.evaluate(() => FullView.info())));
      };
      const names = { D1: 'downtown', D2: 'inner-suburbs', D3: 'outer-suburbs', D4: 'satellite-city', D5: 'rural-town', D6: 'open-country' };
      for (const d of Object.keys(names)) await shot('district-' + names[d] + '-1440', { d, h: 900, heading: 0 });
      const tp = await page.evaluate(() => FullView._plaza().canopy);
      await shot('toll-plaza', { x: tp.x, z: tp.z, h: 70, heading: 0.9, pitch: 30 }, { want: 1 });
      await shot('larkin-avenue', { x: 3048, z: 2048, h: 90, heading: 0.3, pitch: 34 });
      await shot('fox-hollow', { x: -2102, z: 6784, h: 100, heading: 0.2, pitch: 36 });
      await shot('county-40km', { x: -2000, z: 500, h: 38000, heading: 0 }, { want: 0, wait: 6000 });
      await page.setViewportSize({ width: 390, height: 844 });
      await shot('district-downtown-390', { d: 'D1', h: 900, heading: 0 });
    }
    assert.deepStrictEqual(log.errors, [], 'no page errors');
    console.log('fullscale ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
