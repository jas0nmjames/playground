// Track E (decisions 3.46, 3.47): Full scale is lit like the era kits lab on every quality level (sky light and hemisphere fill, shadow map
// sizes unchanged on Light), yard trees are the lab's lobed trees on Balanced and High and the faceted base trees on Light only, and the
// heading helper keeps the sun in the rear half of the view at every hour it is up. Console clean.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
const wait = (page, f, arg, ms = 240000) => page.waitForFunction(f, arg, { timeout: ms, polling: 500 });
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await page.waitForTimeout(2500);
    await page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); App.seek(720); v.setQuality('light');
      const [x, z] = MVPlan.districts.D3.centre; v.setCam({ x, z, h: 150, heading: 0.3 }); });
    await wait(page, () => FullView._state().detail.length >= 4);

    // ---- the heading helper: the sun behind or beside the camera, whatever the heading it starts from ----
    const sun = await page.evaluate(async () => {
      const L = await import('./city/fs-look.js'); const bad = []; let n = 0;
      for (let t = 420; t <= 1080; t += 30) for (const near of [-3.11, -1.5, 0, 0.7, 2.2, 5]) {
        const h = FullView.sunHeading(t, near), { az } = L.solar(t), dot = Math.sin(h) * Math.sin(az * Math.PI / 180) + Math.cos(h) * -Math.cos(az * Math.PI / 180); n++;
        if (dot < Math.cos(70.5 * Math.PI / 180)) bad.push([t, near, h, dot]);
      }
      const back = FullView.sunHeading(720, 0), night = FullView.sunHeading(60, 1.25);
      return { bad, n, back, night, stay: FullView.sunHeading(720, 0.3) };
    });
    console.log('sun', JSON.stringify(sun));
    assert.deepStrictEqual(sun.bad, [], 'the sun stays in the rear half of the view');
    assert.ok(Math.abs(sun.back) < 0.05, 'at noon the sun is due south, so a camera on the south side (heading 0) has it behind');
    assert.strictEqual(sun.stay, 0.3, 'a heading that already has the sun behind or beside is left alone');
    assert.strictEqual(sun.night, 1.25, 'with the sun down the heading is left alone');

    // ---- fill light on every quality; shadow maps as they were ----
    const Lt = await page.evaluate(() => FullView._lights()); console.log('light', JSON.stringify(Lt));
    assert.ok(Lt.env, 'the sky lights the scene on Light'); assert.strictEqual(Lt.shadowMap, false, 'Light still draws no shadows');
    assert.ok(Lt.hemi > 0.4 && Lt.exposure > 0.9, 'noon fill and exposure are the lab’s (hemisphere about 0.48, exposure about 0.95)');

    // ---- trees: the faceted base on Light only, the lobed trees on Balanced and High ----
    const P0 = await page.evaluate(() => FullView._parts());
    assert.ok(P0['detail-treeL'] && P0['detail-treeL'].visible > 0, 'Light draws the base trees');
    assert.ok(!P0['detail-lobe'] || P0['detail-lobe'].visible === 0, 'Light draws no lobed trees');
    for (const q of ['balanced', 'high']) {
      await page.evaluate((q) => FullView.setQuality(q), q);
      await wait(page, () => { const p = FullView._parts(); return p['detail-lobe'] && p['detail-lobe'].visible >= 4; });
      const P = await page.evaluate(() => FullView._parts()), S = await page.evaluate(() => FullView._lights());
      assert.strictEqual(P['detail-treeL'].visible, 0, q + ': the faceted base trees give way to the lobed ones'); assert.ok(S.env && S.shadowMap, q + ': sky light and shadows');
      console.log(q, 'lobe meshes', P['detail-lobe'].visible, 'shadow map', S.shadowSize);
      assert.strictEqual(S.shadowSize, q === 'high' ? 4096 : 2048, q + ': shadow map size as before');
    }
    assert.deepStrictEqual(log.errors, [], 'console clean');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
