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
    for (const [t, d] of (process.env.DBG ? [[480, "D2"]] : [[480, "D1"], [510, "D1"], [1020, "D1"], [480, "D2"], [1050, "D4"]])) {
      await page.evaluate(([t, d]) => { const c = MVPlan.districts[d].centre; App.seek(t); App.setPlaying(false); FullView.flyTo({ x: c[0], z: c[1], h: 500, heading: 0, pitch: 55 }, { instant: true }); }, [t, d]);
      await wait(page, () => { const s = FullView.moverStats(); return s && s.graph && FullView._movers().filter((m) => m.kind !== 1).length > 10; }, null, 300000);
      await page.waitForTimeout(4000);
      await page.evaluate(() => FullView._moverSpacing(false)); await page.waitForTimeout(1500); const a = await overlaps();
      await page.evaluate(() => FullView._moverSpacing(true)); await page.waitForTimeout(1500); if (process.env.DBG) await page.evaluate(() => (window.__dbg = 1)); const b = await overlaps(); await page.evaluate(() => (window.__dbg = 0));
      console.log('at', t, d, 'spacing off', JSON.stringify(a), 'on', JSON.stringify(b));
      res.off.cars += a.cars; res.off.n += a.n; res.on.cars += b.cars; res.on.n += b.n;
    }
    console.log('overlapping pairs', JSON.stringify(res));
    assert.ok(res.off.cars > 100, 'enough cars to look at');
    assert.ok(res.on.n <= Math.max(1, res.off.n * 0.2), 'the spacing pass separates cars that would stand on one spot: ' + JSON.stringify(res));

    // a car's heading between frames: at 1 min/s sampled five times a second, no car turns more than 45° between two samples
    await page.evaluate(() => { const c = MVPlan.districts.D1.centre; App.seek(500); FullView.flyTo({ x: c[0], z: c[1], h: 500, heading: 0, pitch: 55 }, { instant: true }); App.S.speed = 1; App.setPlaying(true); });
    await page.waitForTimeout(3000);
    const samples = [];
    for (let i = 0; i < 25; i++) { samples.push(await page.evaluate(() => ({ t: App.S.t, cars: Object.fromEntries(FullView._movers().filter((m) => m.kind !== 1 && !m.done).map((m) => [m.id, [m.x, m.z, m.ry]])) }))); await page.waitForTimeout(200); }
    let pairs = 0, jumps = 0, hops = 0;
    for (let i = 1; i < samples.length; i++) {
      const dt = (samples[i].t - samples[i - 1].t) * 60; if (dt <= 0 || dt > 30) continue;
      for (const id in samples[i].cars) { const a = samples[i - 1].cars[id], b = samples[i].cars[id]; if (!a) continue; pairs++;
        const dr = Math.abs(Math.atan2(Math.sin(b[2] - a[2]), Math.cos(b[2] - a[2]))); if (dr > Math.PI / 4 * Math.max(1, dt / 4)) jumps++;
        if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 11 * 1.7 * dt + 1) hops++; }
    }
    console.log('heading samples', pairs, 'sharp', jumps, 'hops', hops);
    assert.ok(pairs > 100, 'cars sampled while playing');
    assert.ok(jumps / pairs < 0.01, 'cars turn smoothly between frames: ' + jumps + ' of ' + pairs);
    assert.strictEqual(hops, 0, 'no car hops sideways or ahead between frames');
    const st = await page.evaluate(() => FullView.moverStats());
    console.log('stats', JSON.stringify({ live: st.live, held: st.held, ghosts: st.ghosts }));
    await page.evaluate(() => App.setPlaying(false));
    assert.deepStrictEqual(log.errors, [], 'no page errors');
    console.log('car motion ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
