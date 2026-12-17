// The background crowd and the record walkers' diamonds (decision 3.68), in a browser: at street level in Downtown at noon on High the crowd
// is there; it is the same at the same moment, thinner at 3 a.m., gone on Light, with reduced motion and when View settings turns it off; a tap
// on a crowd figure is answered as the crowd (never as a record) only when the caller asks; no crowd figure stands in a building.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const o = await open(url, browser, { width: 1200, height: 800 });
    await o.page.goto(url + '?intro=0'); await o.page.waitForTimeout(2500);
    await o.page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); v.setQuality('high'); await MVPlan.loadAddresses(); });
    // East College Hill Avenue, the Downtown shop row, looking along it from 2 m
    const CAM = { x: 627, z: 1199, h: 2, heading: -1.35, pitch: 2 };
    await o.page.evaluate((c) => { App.seek(720); FullView.setCam(c); }, CAM);
    const crowd = () => o.page.evaluate(() => FullView._crowd());
    const until = async (f, ms = 90000) => { const t0 = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t0 > ms) return v; await o.page.waitForTimeout(1000); } };
    // wait for the chunks around the eye: a sidewalk is empty until the buildings beside it are known
    const noon = await until(async () => { const c = await crowd(); return c.length >= 100 && c.filter((p) => p.own).length >= 30 ? c : null; }, 180000) || await crowd();
    assert.ok(noon && noon.length >= 100, 'Downtown at noon on High has a crowd near the camera: ' + (noon ? noon.length : 0));
    assert.ok(noon.filter((p) => p.own).length >= 30, 'figures on the street the eye stands on come first: ' + noon.filter((p) => p.own).length);
    const again = await crowd(); assert.deepStrictEqual(again.slice(0, 20), noon.slice(0, 20), 'the same figures at the same moment');
    // nobody inside a building (the chunk's footprints, without the margin)
    const insideL = await o.page.evaluate(() => FullView._crowd().filter((p) => FullView._inBuilding(p.x, p.z, 0))), inside = insideL.length;
    assert.strictEqual(inside, 0, 'no crowd figure stands inside a building: ' + JSON.stringify(insideL.slice(0, 3)));
    // a tap on one: the crowd only when asked; never a record
    const hit = await o.page.evaluate(() => {
      const p = FullView._crowd().find((q) => q.own); const s = FullView.project(p.x, 0.9, p.z);
      return { asked: FullView.pickMover(s[0], s[1], true, { crowd: true }), plain: FullView.pickMover(s[0], s[1], true) };
    });
    assert.ok(hit.asked && (hit.asked.kind === 'crowd' || hit.asked.rec), 'a tap on a crowd figure is answered: ' + JSON.stringify(hit.asked));
    if (hit.asked.kind === 'crowd') assert.ok(!hit.asked.id && !hit.asked.rec, 'a crowd figure is not a record');
    assert.ok(!hit.plain || hit.plain.kind !== 'crowd', 'without the option, the crowd is never picked');
    // thinner at night
    await o.page.evaluate(() => App.seek(180)); await o.page.waitForTimeout(1500);
    const night = (await crowd()).length; assert.ok(night < noon.length / 3, 'fewer at 3 a.m. (' + night + ') than at noon (' + noon.length + ')');
    await o.page.evaluate(() => App.seek(720)); await o.page.waitForTimeout(1500);
    // View settings' switch
    await o.page.evaluate(() => { document.getElementById('vs-crowd').click(); }); await o.page.waitForTimeout(1200);
    assert.strictEqual((await crowd()).length, 0, 'the switch turns the crowd off');
    assert.strictEqual(await o.page.evaluate(() => JSON.parse(localStorage.getItem('medianville-view-settings-v2')).full.crowd), false, 'and it is remembered');
    await o.page.evaluate(() => { document.getElementById('vs-crowd').click(); }); await o.page.waitForTimeout(1200);
    assert.ok((await crowd()).length > 0, 'and back on');
    // Light: none
    await o.page.evaluate(() => FullView.setQuality('light')); await o.page.waitForTimeout(1500);
    assert.strictEqual((await crowd()).length, 0, 'no crowd on Light');
    await o.page.evaluate(() => FullView.setQuality('high')); await o.page.waitForTimeout(1500);
    // reduced motion: none
    await o.page.evaluate(() => { App.S.rm = true; }); await o.page.waitForTimeout(1500);
    assert.strictEqual((await crowd()).length, 0, 'no crowd with reduced motion');
    await o.page.evaluate(() => { App.S.rm = false; });
    // high above: none
    await o.page.evaluate(() => FullView.setCam({ x: 627, z: 1199, h: 900, heading: 0, pitch: 45 })); await o.page.waitForTimeout(2500);
    assert.strictEqual((await crowd()).length, 0, 'no crowd from 900 m');
    assert.ok((await o.page.evaluate(() => FullView._moverDebug()['crowd-torso'].count)) <= 450, 'the crowd never draws past its meshes');
    // the diamonds: one per record walker drawn, never more
    const d = await o.page.evaluate(() => { const m = FullView._moverDebug(); return { tag: m.tag.count, walkers: m.torso.count + m.torsoSeat.count }; });
    assert.ok(d.tag <= d.walkers, 'a diamond per record walker (' + d.tag + ' for ' + d.walkers + ')');
    assert.deepStrictEqual(o.log.errors.filter((e) => !/ERR_TUNNEL|ERR_NAME|Failed to load resource/.test(e)), [], 'no page errors');
    console.log('crowd ok', JSON.stringify({ noon: noon.length, own: noon.filter((p) => p.own).length, night }));
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
