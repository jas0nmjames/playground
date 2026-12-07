// Movers from real trips (decision 3.37): every mover is a record with a travel mode and a time; no ambient filler in either city; a tap opens
// the right record; reduced motion draws no moving figures; live movers stay under the cap (none on Light); the failure counts do not move.
const assert = require('assert'), path = require('path');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const wait = (page, f, arg, ms = 240000) => page.waitForFunction(f, arg, { timeout: ms, polling: 500 });
const MODES = ['walk', 'car', 'carpool', 'ride_from_family_or_friend', 'paratransit'];

(async () => {
  // ---- no browser: the rules ----
  const MV = require(path.join(__dirname, '..', '..', 'city', 'movers.js'));
  const stroller = MV.look({ age: 30, dis: 0, baby: true, seed: 1 }, 1), aids = [...Array(64).keys()].map((seed) => MV.look({ age: 50, dis: 1, baby: false, seed }, 1).acc), cane = { acc: aids.includes('cane') ? 'cane' : '' }, chair = { acc: aids.includes('chair') ? 'chair' : '' }, multi = MV.look({ age: 50, dis: 2, baby: false, seed: 3 }, 1), plain = MV.look({ age: 30, dis: 0, baby: false, seed: 4 }, 1);
  assert.strictEqual(stroller.acc, 'stroller'); assert.strictEqual(cane.acc, 'cane'); assert.strictEqual(chair.acc, 'chair'); assert.ok(aids.filter((x) => x === 'chair').length < aids.filter((x) => x === 'cane').length, 'most people with an ambulatory difficulty walk with a cane'); assert.strictEqual(multi.acc, '', '"multiple" alone draws no aid'); assert.strictEqual(plain.acc, '', 'no aid unless the person or trip calls for one');
  assert.ok(MV.look({ age: 6, dis: 0, baby: false, seed: 5 }, 1).h < 1.3 && plain.h > 1.55, 'height follows age');
  const tones = new Array(MV.SKIN.length).fill(0); for (let i = 0; i < 40000; i++) tones[MV.look({ age: 30, dis: 0, baby: false, seed: MV.mix(i, 9) }, 1).skin]++;
  assert.ok(Math.max(...tones) / Math.min(...tones) < 1.12, 'the tone palette is even: ' + tones.join(','));
  assert.ok(MV.fullCap('light') > 0 && MV.fullCap('light') < MV.fullCap('balanced'), 'a small cap on Light');
  // the router: routes follow streets (never shorter than the straight line), on the real county
  const fs = require('fs'), { Router } = require(path.join(__dirname, '..', '..', 'city', 'route.js'));
  const county = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'plan', 'v1', 'county.json')));
  const R = new Router(county.roads); await R.build(6000, () => Promise.resolve());
  console.log('router', JSON.stringify(R.stats));
  assert.ok(R.stats.nodes > 30000 && R.stats.components < 30, 'the road graph is built and nearly one piece');
  let ok = 0; for (const [a, b, c, d] of [[461, -361, -300, -1200], [1093, 929, 655, 948], [-1617, 7865, -577, 1931]]) { const r = R.route(a, b, c, d); if (r) { ok++; assert.ok(r.len >= Math.hypot(a - c, b - d) - 1, 'a route is at least the straight line'); } }
  assert.ok(ok >= 2, 'routes found');

  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    // ---- desktop: Full scale ----
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await page.waitForTimeout(2000); await waitDay(page);
    const nums = await page.evaluate(() => {
      const f = H.records.filter((r) => r._vk === 'fail'), d1 = f.filter((r) => r.district === 'D1');
      return { n: H.records.length, fail: f.length, failedAttempts: H.records.filter((r) => r.record_type === 'failed_attempt').length, d1: H.records.filter((r) => r.record_type === 'failed_attempt' && r.district === 'D1').length, walk: H.movers.walk.length, car: H.movers.car.length };
    });
    console.log('day', JSON.stringify(nums));
    assert.strictEqual(nums.n, 202402, 'the published record count'); assert.strictEqual(nums.failedAttempts, 5009, 'failed attempts are unchanged'); assert.strictEqual(nums.d1, 1786, 'Downtown failed attempts are unchanged');
    const mini0 = await page.evaluate(() => { const v = App.views.mini; return v && v.moverStats ? v.moverStats() : null; });
    assert.ok(mini0, 'the Miniature reports its movers');

    await page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); v.setQuality('light'); });
    await page.evaluate(() => MVPlan.loadAddresses());
    // a busy morning in the middle of Downtown
    const spot = await page.evaluate(() => { const c = MVPlan.districts.D1.centre; App.seek(600); App.setPlaying(false); return { x: c[0], z: c[1], t: 600 }; });
    await page.evaluate((s) => FullView.flyTo({ x: s.x, z: s.z, h: 300, heading: 0, pitch: 50 }, { instant: true }), spot);
    await page.waitForTimeout(3000);
    const light = await page.evaluate(() => FullView.moverStats());
    assert.ok(light.cap > 0 && light.live <= light.cap, 'Light draws a few movers, within its cap: ' + JSON.stringify(light));

    await page.evaluate(() => FullView.setQuality('high'));
    await wait(page, () => { const s = FullView.moverStats(); return s && s.graph && FullView._movers().length > 3; }, null, 300000);
    const st = await page.evaluate(() => ({ s: FullView.moverStats(), list: FullView._movers(), cap: MVMovers.fullCap('high') }));
    console.log('high', JSON.stringify(st.s), 'graph', JSON.stringify(st.s.graph));
    assert.ok(st.s.live > 0 && st.s.live <= st.cap, `live ${st.s.live} within the cap ${st.cap}`);
    // figures must draw after every flat ground layer: those skip the depth test, so a figure drawn first is painted over (it was, in the first build)
    const ord = await page.evaluate(() => { const flat = FullView._layers().filter((l) => !l.depthTest).map((l) => l.order); return { flatMax: Math.max(...flat), movers: Object.values(FullView._moverDebug()).map((m) => m.order) }; });
    assert.ok(ord.movers.length && ord.movers.every((o) => o > ord.flatMax), 'movers draw after the ground layers: ' + JSON.stringify(ord));
    const chk = await page.evaluate((ids) => ids.map((id) => { const r = H.recById.get(id); return !!r && ['walk', 'car', 'carpool', 'ride_from_family_or_friend', 'paratransit'].includes(r.travel_mode) && !!r.timestamp_local && !!r.household_id; }), st.list.map((m) => m.id));
    assert.ok(chk.every(Boolean), 'every mover is a record that exists, with a travel mode, a time and a household');
    assert.ok(new Set(st.list.map((m) => m.id)).size === st.list.length, 'one mover per record');

    // ---- tap a mover: its record opens ----
    const tgt = await page.evaluate(() => {
      const l = FullView._movers().find((m) => { const q = FullView.project(m.x, 1, m.z), [w, h] = FullView.size(); return q[0] > 60 && q[1] > 60 && q[0] < w - 60 && q[1] < h - 60 && q[2] < 1; }) || FullView._movers()[0];
      const q = FullView.project(l.x, 1, l.z); return { id: l.id, px: q[0], py: q[1] };
    });
    const box = await page.evaluate(() => { const r = document.getElementById('L-full').getBoundingClientRect(); return [r.left, r.top]; });
    await page.mouse.click(box[0] + tgt.px + 3, box[1] + tgt.py + 3); // a few px off: the pick radius is generous
    await wait(page, (id) => App.S.selId === id, tgt.id, 60000);
    const sheet = await page.evaluate(() => (document.getElementById('sheet-body') || {}).textContent || '');
    assert.ok(sheet.length > 20, 'the record sheet opens');
    const hh = await page.evaluate((id) => H.recById.get(id).household_id, tgt.id);
    assert.ok(await page.evaluate((h) => /Household|household/.test((document.getElementById('sheet-body') || {}).innerHTML) && !!H.party.get(h), hh), 'the household is one tap further: the record links to it');
    assert.ok(await page.evaluate(() => FullView.moverStats().live >= 0), 'still counting');
    await page.keyboard.press('Escape'); // stops following
    assert.ok(!(await page.evaluate(() => FullView.stopFollow())), 'Escape let go of the follow');

    // ---- a place is still picked where there is no mover ----
    const pl = await page.evaluate(() => { for (let i = 0; i < 40; i++) { const r = FullView.pickPlace(40 + i * 7, 60 + i * 3, App.S); if (r && r.type === 'place') return 1; } return 0; });
    console.log('place pick still works:', pl);

    // ---- reduced motion: no moving figures, end marks only ----
    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.waitForTimeout(2500);
    await page.evaluate((s) => { App.seek(s.t); }, spot); await page.waitForTimeout(4000);
    const rm = await page.evaluate(() => ({ rm: App.S.rm, s: FullView.moverStats(), d: FullView._moverDebug() }));
    console.log('rm', JSON.stringify(rm.s));
    assert.ok(rm.rm, 'reduced motion is on'); assert.strictEqual(rm.s.moving, 0, 'no moving figures'); assert.strictEqual(rm.d.torso.count + rm.d.car.count + rm.d.leg.count, 0, 'no figures, only marks');
    assert.ok(rm.s.marks > 0, 'end marks stand in for the trips');
    assert.ok(!(await page.evaluate(() => FullView.followMover(FullView._movers()[0] && FullView._movers()[0].id))), 'no following under reduced motion');
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    // ---- the Miniature: no ambient filler, every figure is a record with a travel mode ----
    await page.evaluate(async () => { await App.setView('mini'); App.setPlaying(true); App.seek(10 * 60); App.S.speed = 5; });
    await page.waitForTimeout(25000);
    const mini = await page.evaluate(() => { const s = App.views.mini.moverStats(); return { s, modes: s.ids.map((id) => H.recById.get(id).travel_mode) }; });
    console.log('mini', JSON.stringify({ live: mini.s.live, ambient: mini.s.ambient, cap: mini.s.cap, transit: mini.s.transit }));
    assert.strictEqual(mini.s.ambient, 0, 'the Miniature has no filler people or cars');
    assert.ok(mini.s.live <= mini.s.cap, 'Miniature movers under the cap');
    assert.ok(mini.modes.every((m) => MODES.includes(m)), 'every Miniature mover has a travel mode');
    assert.deepStrictEqual(await page.evaluate(() => H.records.filter((r) => r._vk === 'fail').length), nums.fail, 'the viewer failure count is unchanged');
    assert.deepStrictEqual(log.errors, [], 'no page errors on desktop');

    // ---- iPhone 14 emulation: the phone caps ----
    const ph = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ph.page.goto(url + '?intro=0'); await ph.page.waitForTimeout(2000); await waitDay(ph.page);
    const pc = await ph.page.evaluate(() => ({ phone: MVMovers.phone(), full: MVMovers.fullCap('high'), mini: MVMovers.miniCap() }));
    assert.ok(pc.phone && pc.full <= 80 && pc.mini <= 40, 'a phone gets the smaller caps: ' + JSON.stringify(pc));
    await ph.page.waitForTimeout(8000);
    const pm = await ph.page.evaluate(() => App.views.mini.moverStats());
    assert.ok(pm.live <= pc.mini && pm.ambient === 0, 'phone Miniature movers under the cap');
    assert.deepStrictEqual(ph.log.errors, [], 'no page errors on a phone');
    console.log('movers ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
