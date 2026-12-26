// Car movement in the browser (plan 1.3, M9 C3-C6): in Full scale cars turn smoothly through corners, two cars never stand on one spot in
// a lane (the spacing pass: first reproduced with it off), a car that leaves the live set shrinks away instead of vanishing; in the
// Miniature cars turn through a corner over several frames instead of in one. Slow: software WebGL and the whole day must load.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const wait = (page, f, arg, ms = 240000) => page.waitForFunction(f, arg, { timeout: ms, polling: 500 });

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    if (process.env.DBG) page.on('console', (m) => { if (/OVERLAP/.test(m.text())) console.log(m.text()); });
    await page.goto(url + '?intro=0'); await page.waitForTimeout(2000); await waitDay(page);
    await page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); v.setQuality('high'); });
    await page.evaluate(() => MVPlan.loadAddresses());
    // pairs of cars closer than their lengths allow, in one lane going one way
    const overlaps = () => page.evaluate(() => {
      const c = FullView._movers().filter((m) => m.kind !== 1 && !m.done && m.kl); let n = 0;
      for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
        const a = c[i], b = c[j], vx = b.x - a.x, vz = b.z - a.z, fx = Math.cos(a.ry), fz = -Math.sin(a.ry), along = Math.abs(vx * fx + vz * fz), side = Math.abs(vx * fz - vz * fx);
        if (Math.cos(a.ry - b.ry) > 0.6 && side < 1.5 && along < (a.kl + b.kl) / 2 + 0.5) { n++; if (window.__dbg) console.log('OVERLAP', JSON.stringify([a, b].map((m) => ({ id: m.id, d: m.d, lag: m.lag, v: m.v, x: m.x, z: m.z, ry: m.ry, len: m.len })))); }
      }
      return { cars: c.length, n };
    });
    const res = { off: { cars: 0, n: 0 }, on: { cars: 0, n: 0 } };
    for (const [t, d] of (process.env.DBG2 ? [] : process.env.DBG ? [[480, "D2"]] : [[480, "D1"], [510, "D1"], [1020, "D1"], [480, "D2"], [1050, "D4"]])) {
      await page.evaluate(([t, d]) => { const c = MVPlan.districts[d].centre; App.seek(t); App.setPlaying(false); FullView.flyTo({ x: c[0], z: c[1], h: 500, heading: 0, pitch: 55 }, { instant: true }); }, [t, d]);
      await wait(page, () => { const s = FullView.moverStats(); return s && s.graph && FullView._movers().filter((m) => m.kind !== 1).length > 10; }, null, 300000);
      await page.waitForTimeout(4000);
      await wait(page, () => !FullView.moverStats().unbuilt, null, 400000); // every drawn car's line is built (a few a frame)
      await page.evaluate(() => FullView._moverSpacing(false)); await page.waitForTimeout(1500); const a = await overlaps();
      await page.evaluate(() => FullView._moverSpacing(true)); await page.waitForTimeout(1500); if (process.env.DBG) await page.evaluate(() => (window.__dbg = 1)); const b = await overlaps(); await page.evaluate(() => (window.__dbg = 0));
      if (process.env.DBG4) console.log('STATS', JSON.stringify(await page.evaluate(() => { const s = FullView.moverStats(), l = FullView._movers(); return { live: s.live, cap: s.cap, walk: l.filter((m) => m.kind === 1).length, car: l.filter((m) => m.kind !== 1).length, done: l.filter((m) => m.done).length, unbuilt: s.unbuilt }; })));
      console.log('at', t, d, 'spacing off', JSON.stringify(a), 'on', JSON.stringify(b));
      res.off.cars += a.cars; res.off.n += a.n; res.on.cars += b.cars; res.on.n += b.n;
    }
    console.log('overlapping pairs', JSON.stringify(res));
    if (!process.env.DBG2) assert.ok(res.off.cars > 100, 'enough cars to look at');
    if (!process.env.DBG2) assert.ok(res.on.n <= Math.max(1, res.off.n * 0.2), 'the spacing pass separates cars that would stand on one spot: ' + JSON.stringify(res));

    // a driver who parks short of the door and walks the rest (legs.csv) parks where that walk starts, when it starts: the walk never
    // sets off before the car has parked
    await page.evaluate(() => { const c = MVPlan.districts.D1.centre; App.seek(540); App.setPlaying(false); FullView.flyTo({ x: c[0], z: c[1], h: 500, heading: 0, pitch: 55 }, { instant: true }); });
    await wait(page, () => !!(window.H && H.legs) && FullView._parkDebug().length > 5, null, 400000);
    const pk = await page.evaluate(() => FullView._parkDebug());
    // (a walk as long as the whole trip starts at the home's own door, and its car stands at the curb outside: the front yard, up to about 40 m)
    assert.ok(pk.filter((p) => p.whole).every((p) => p.gap < 45), 'a trip that is all walk has its car outside the home');
    const gaps = pk.filter((p) => !p.whole).map((p) => p.gap).sort((a, b) => a - b);
    console.log('parked cars with a walk', pk.length, 'gap median', gaps[gaps.length >> 1].toFixed(1), 'max', gaps[gaps.length - 1].toFixed(1), 'time off', Math.max(...pk.map((p) => Math.abs(p.dt))).toFixed(3));
    assert.ok(pk.every((p) => Math.abs(p.dt) < 1e-6), 'each such car parks when its walk starts');
    assert.ok(gaps[gaps.length >> 1] < 7 && gaps[gaps.length - 1] < 15, 'and where it starts: at the kerb beside it'); // the walk starts on the route's centre line, the car at the kerb, up to an avenue's half width (about 14 m) away

    // a car's heading from one moment to the next: paused, the day stepped half a second at a time; no car turns more than 30° in a step
    // (before M9 every corner was a 90° turn in one step). Spacing off: paused, it settles a queue at once, which is a jump of its own.
    await page.evaluate(() => { FullView._moverSpacing(false); const c = MVPlan.districts.D1.centre; App.seek(500); App.setPlaying(false); FullView.flyTo({ x: c[0], z: c[1], h: 500, heading: 0, pitch: 55 }, { instant: true }); });
    await page.waitForTimeout(4000);
    const samples = [];
    for (let i = 0; i < 24; i++) { await page.evaluate((k) => App.seek(500 + k / 120), i); await page.waitForTimeout(700); samples.push(await page.evaluate(() => ({ t: App.S.t, cars: Object.fromEntries(FullView._movers().filter((m) => m.kind !== 1 && !m.done).map((m) => [m.id, [m.x, m.z, m.ry, m.d, m.lag, m.v]])) }))); }
    let pairs = 0, jumps = 0, hops = 0;
    for (let i = 1; i < samples.length; i++) {
      const dt = (samples[i].t - samples[i - 1].t) * 60; if (dt <= 0 || dt > 0.6) continue;
      for (const id in samples[i].cars) { const a = samples[i - 1].cars[id], b = samples[i].cars[id]; if (!a) continue; pairs++;
        const dr = Math.abs(Math.atan2(Math.sin(b[2] - a[2]), Math.cos(b[2] - a[2]))); if (dr > Math.PI / 6) { jumps++; if (process.env.DBG2 && jumps < 12) console.log("SHARP", id, dt.toFixed(3), JSON.stringify(a.map((v) => +(+v).toFixed(2))), JSON.stringify(b.map((v) => +(+v).toFixed(2)))); }
        if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 11 * 2 * dt + 0.5) hops++; }
    }
    console.log('heading samples', pairs, 'sharp', jumps, 'hops', hops);
    assert.ok(pairs > 100, 'cars sampled while playing');
    assert.ok(jumps <= pairs * 0.002, 'cars turn smoothly from moment to moment: ' + jumps + ' of ' + pairs);
    assert.strictEqual(hops, 0, 'no car hops sideways or ahead between frames');
    await page.evaluate(() => FullView._moverSpacing(true));
    const st = await page.evaluate(() => FullView.moverStats());
    console.log('stats', JSON.stringify({ live: st.live, held: st.held, ghosts: st.ghosts }));
    await page.evaluate(() => App.setPlaying(false));

    // ---- the Miniature: a car turns a corner over several frames, not in one ----
    await page.evaluate(async () => { await App.setView('mini'); App.seek(10 * 60); App.S.speed = 0.001; App.setPlaying(true); });
    await page.waitForTimeout(5000);
    const ms = [];
    for (let i = 0; i < 30; i++) { await page.evaluate((k) => App.seek(10 * 60 + k / 60), i); await page.waitForTimeout(500); ms.push(await page.evaluate(() => ({ t: App.S.t, cars: Object.fromEntries(App.views.mini.moverStats().cars.map((c) => [c.id, [c.x, c.z, c.ry]])) }))); }
    let mp = 0, turning = 0, snaps = 0;
    for (let i = 1; i < ms.length; i++) for (const id in ms[i].cars) {
      const a = ms[i - 1].cars[id], b = ms[i].cars[id]; if (!a) continue; mp++;
      const dr = Math.abs(Math.atan2(Math.sin(b[2] - a[2]), Math.cos(b[2] - a[2]))); if (dr > 0.05) turning++; if (dr > 1.2) snaps++;
    }
    console.log('mini car samples', mp, 'turning', turning, 'snapped 70°+', snaps);
    assert.ok(mp > 50 && turning > 0, 'Miniature cars sampled, some turning');
    assert.ok(snaps / Math.max(1, turning) < 0.1, 'a Miniature car turns over several frames: ' + snaps + ' of ' + turning + ' turning samples snapped');
    assert.deepStrictEqual(log.errors, [], 'no page errors');
    console.log('car motion ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
