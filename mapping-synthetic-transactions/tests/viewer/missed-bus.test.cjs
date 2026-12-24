// A missed bus on the plan: marked at a stop placed on the main street nearest the home, with the bus sign, on the map
// sheet and in Full scale. node missed-bus.test.cjs   (MV_DAY=2027-01-19 checks where the stops land on another day only)
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const day = process.env.MV_DAY, shot = process.env.MV_SHOT;

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { width: 1000, height: 760 });
    await page.goto(url + '?intro=0' + (day ? '&run=v2-' + day : '')); await waitDay(page);
    await page.evaluate(async () => { App.setPlaying(false); await MVPlan.loadAddresses(); });

    // ---- 1. where they land ----
    const a = await page.evaluate(() => {
      const C = MVPlan.county, seg = (x, z, p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - p[0] - t * dx, z - p[1] - t * dz); };
      const inRoad = (x, z) => C.roads.some((r) => r.pts.some((p, i) => i && seg(x, z, r.pts[i - 1], p) < r.half_width)), wet = (x, z) => C.water.some((w) => w.pts.some((p, i) => i && seg(x, z, w.pts[i - 1], p) < (w.half_width || 0)));
      const missed = H.records.filter((r) => r._vk === 'fail' && /missed_bus/.test(r.job_category)), homes = missed.map((r) => MVPlan.partySite(r._hh));
      const t0 = performance.now(), ends = missed.map((r) => MVPlan.recordEnds(r)), ms = performance.now() - t0;
      const dist = ends.map((e) => Math.hypot(e.a[0] - e.b[0], e.a[1] - e.b[1])).sort((x, y) => x - y), stops = [...new Set(ends.map((e) => e.place))].map((k) => MVPlan.stopInfo(k)), by = {};
      homes.forEach((h) => { by[h && h.d] = (by[h && h.d] || 0) + 1; });
      return { run: App.dayIso, n: missed.length, by, atStop: ends.filter((e) => e.at === 'stop' && /^stop:/.test(e.place)).length, stops: stops.length, named: stops.every((s) => s && s.street), inRoad: stops.filter((s) => inRoad(s.x, s.z)).map((s) => s.key), wet: stops.filter((s) => wet(s.x, s.z)).length,
        median: Math.round(dist[dist.length >> 1]), p90: Math.round(dist[Math.floor(dist.length * 0.9)]), max: Math.round(dist[dist.length - 1]), ms: Math.round(ms), otherFails: H.records.filter((r) => r._vk === 'fail' && !/missed_bus/.test(r.job_category) && /^stop:/.test(MVPlan.recordEnds(r).place || '')).length };
    });
    console.log(JSON.stringify(a));
    assert.ok(a.n > 0); assert.strictEqual(a.atStop, a.n, 'every missed bus is at a stop'); assert.strictEqual(a.otherFails, 0, 'and nothing else is'); assert.ok(a.named);
    assert.strictEqual(a.wet, 0, 'no stop in the water'); assert.deepStrictEqual(a.inRoad, [], 'no stop in a roadway'); assert.ok(a.median < 200, 'a short walk from home');
    if (day) return;

    // ---- 2. the map sheet: the marker's card and the keyboard list name the stop, and say it is placed ----
    const q = await page.evaluate(() => { const r = H.records.find((x) => /missed_bus/.test(x.job_category) && x._t > 420 && Math.hypot(...MVPlan.recordEnds(x).b) < 1600), e = MVPlan.recordEnds(r); App.seek(r._t + 0.5); return { id: r.record_id, key: e.place, x: e.b[0], z: e.b[1] }; });
    await page.evaluate((o) => MapSheet.open({ mode: 'mini', opener: document.body, centre: [o.x, o.z] }), q);
    await page.waitForFunction((k) => [...document.querySelectorAll('.mv-pins button')].some((b) => b.dataset.id === k), q.key, { timeout: 240000, polling: 500 });
    const m = await page.evaluate((k) => { const b = [...document.querySelectorAll('.mv-pins button')].find((x) => x.dataset.id === k); b.click(); return { item: b.textContent, card: document.querySelector('.mv-card').innerText, total: MVPlan.failureTotal(), cum: H.cum.fails[App.S.idx] }; }, q.key);
    console.log(JSON.stringify(m));
    assert.match(m.item, /^Bus stop on .+: \d+ missed bus(es)? today$/); assert.match(m.card, /missed bus(es)? here so far today/); assert.match(m.card, /doesn’t name a stop/); assert.strictEqual(m.total, m.cum, 'every failure is still counted');
    await page.evaluate(() => { for (let i = 0; i < 4; i++) document.querySelector('.mv-tools [data-z=in]').click(); }); await page.waitForTimeout(800);
    if (shot) await page.screenshot({ path: shot + '-map.png' });

    // ---- 3. Full scale: See in Full scale flies there and opens the stop; its flag carries the bus ----
    await page.evaluate(() => { [...document.querySelectorAll('.mv-card button')].find((b) => b.textContent === 'See in Full scale').click(); });
    await page.waitForFunction(() => App.S.view === 'full' && window.FullView && /^Bus stop on/.test((document.getElementById('sheet-title') || {}).textContent || ''), null, { timeout: 280000, polling: 1000 });
    await page.waitForTimeout(shot ? 40000 : 15000);
    const f = await page.evaluate((o) => {
      const row = document.querySelector('.feed.inline [data-id]'), p = FullView.project(o.x, 4, o.z), hit = FullView.pickPlace(p[0] + 12, p[1] - 25, App.S);
      return { view: App.S.view, title: document.getElementById('sheet-title').textContent, rows: document.querySelectorAll('.feed.inline [data-id]').length, row: row && row.textContent, hit: hit && hit.type === 'pin' && hit.pin.key };
    }, q);
    console.log(JSON.stringify(f)); if (shot) await page.screenshot({ path: shot + '-full.png', timeout: 120000 });
    assert.strictEqual(f.hit, q.key, 'the flag at the stop is tapped'); assert.ok(f.rows >= 1); assert.ok(f.row.includes(f.title.replace('Bus stop on ', '')), 'its records name the same stop');
    assert.deepStrictEqual(log.errors, [], 'no page errors');
    console.log('missed-bus: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
