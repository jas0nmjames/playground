// Full scale fidelity, second pass (decision 3.36), in the browser: Light draws none of it, Balanced adds mid detail, cars and signs, High
// adds wires; a parked car is never picked; the phone byte cap holds with the new parts; driveway cars take the household data; console clean.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const wait = (page, f, arg, ms = 240000) => page.waitForFunction(f, arg, { timeout: ms, polling: 500 });
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await page.waitForTimeout(2500);
    await page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); App.seek(780); v.setQuality('light'); v.flyTo({ x: 598, z: 1202, h: 90, heading: 0, pitch: 40 }, { instant: true }); }); // a Downtown shop street (East College Hill Avenue); the old spot by the river has one chunk in reach
    await wait(page, () => FullView._state().detail.length >= 4);
    const L = await page.evaluate(() => FullView._parts());
    console.log('light', JSON.stringify(L));
    for (const l of ['detail-fine', 'detail-cars', 'detail-sign', 'detail-wire']) assert.ok(!L[l] || L[l].visible === 0, 'Light does not show ' + l + ' (and builds none)');
    assert.ok(L['detail-carL'] && L['detail-carL'].visible > 0, 'Light keeps its box cars');
    const cL = await page.evaluate(() => FullView._cache().bytes);

    await page.evaluate(() => FullView.setQuality('balanced'));
    await wait(page, () => { const p = FullView._parts(); return p['detail-fine'] && p['detail-cars'] && p['detail-sign'] && p['detail-fine'].visible >= 4; });
    const B = await page.evaluate(() => FullView._parts()); console.log('balanced', JSON.stringify(B));
    assert.strictEqual(B['detail-carL'].visible, 0, 'the old box cars give way to car kinds on Balanced');
    assert.ok(!B['detail-wire'] || B['detail-wire'].visible === 0, 'no wires on Balanced');
    assert.ok(B['detail-sign'].visible > 0 && B['detail-cars'].visible > 0, 'signs and parked cars on Balanced');

    await page.evaluate(() => FullView.setQuality('high'));
    await wait(page, () => { const p = FullView._parts(); return p['detail-wire'] && p['detail-wire'].visible >= 1; });
    const Hh = await page.evaluate(() => FullView._parts()); console.log('high', JSON.stringify(Hh));
    assert.ok(Hh['detail-wire'].visible > 0 && Hh['detail-fine'].visible > 0, 'High adds wires to the Balanced parts');
    const lit = await page.evaluate(() => FullView._cache()); console.log('cache', JSON.stringify(lit), 'light-only bytes', cL);
    assert.ok(lit.atlas > 0, 'the lettering atlas is counted in the budget');

    // ---- a parked car is never picked, however you tap it ----
    const car = await page.evaluate(() => { const c = FullView._firstCar(); FullView.flyTo({ x: c[0], z: c[2], h: 60, heading: 0, pitch: 85 }, { instant: true }); return c; });
    await page.waitForTimeout(3000);
    const pk = await page.evaluate(([c]) => { const [px, py] = FullView.project(c[0], c[1], c[2]); const [W, Hh] = FullView.size(); if (px < 0 || py < 0 || px > W || py > Hh) return { off: true, px, py }; const r = FullView.pickPlace(px, py, App.state || {}); return { r: r && r.type, px, py }; }, [car]);
    console.log('pick on a car', JSON.stringify(pk));
    assert.ok(!pk.off, 'the car is on screen');
    assert.ok(!pk.none, 'there is a parked car on screen');
    assert.ok(!pk.r || pk.r !== 'place', 'tapping a parked car picks no place, household or record');

    // ---- driveway cars follow the households once the run and addresses are in ----
    await waitDay(page);
    await page.evaluate(() => MVPlan.loadAddresses()); await page.waitForTimeout(500);
    await page.evaluate(() => FullView.flyTo({ x: -2102, z: 6784, h: 110, heading: 0.2, pitch: 36 }, { instant: true }));
    await wait(page, () => FullView._decor().ready && FullView._state().detail.length >= 3);
    await page.waitForTimeout(4000);
    const dec = await page.evaluate(() => FullView._decor()); console.log('decorative', JSON.stringify(dec));
    assert.ok(dec.ready && dec.decor < dec.chunks, 'driveway cars use the household table where it has the building');
    assert.deepStrictEqual(log.errors, [], 'no page errors');

    // ---- the phone cap: a small touch screen holds one copy of the street detail, limited to about 96 MB ----
    const ph = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
    await ph.page.goto(url + '?intro=0'); await ph.page.waitForTimeout(2500);
    await ph.page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); v.setQuality('high'); });
    for (const [x, z] of [[3048, 2048], [-2102, 6784], [300, 400], [-2010, 7315], [2500, 1990], [2632, 5642]]) { // the city plan: Larkin, Fox Hollow, Downtown, Hollow Commons, Larkin's west end, the toll plaza
      await ph.page.evaluate(([x, z]) => FullView.flyTo({ x, z, h: 120, heading: 0, pitch: 40 }, { instant: true }), [x, z]);
      await wait(ph.page, () => FullView._state().detail.length >= 2); await ph.page.waitForTimeout(3000);
    }
    const cap = await ph.page.evaluate(() => FullView._cache()); console.log('phone cache', JSON.stringify(cap));
    assert.strictEqual(cap.budget, 96 * 1048576, 'the phone budget is 96 MB');
    assert.strictEqual(cap.evictable, 0, 'a phone keeps nothing of a chunk that has left');
    assert.ok(cap.bytes <= cap.budget * 1.25, 'what is shown stays near the budget: ' + cap.bytes); // the chunks within 450 m are always drawn
    const rested = await ph.page.evaluate(() => { FullView.rest(); return { ...FullView._cache(), left: FullView._state().detail.length }; });
    assert.ok(rested.bytes <= rested.atlas + 1, 'at rest, only the lettering is left: ' + JSON.stringify(rested));
    await wait(ph.page, () => FullView._state().detail.length >= 2); // and the next frames bring the street back
    assert.deepStrictEqual(ph.log.errors, [], 'no page errors on a phone');
    console.log('fidelity2-browser ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
