// Failure flags on the street (plan 1.8): from above, every place with a recent failure has its flag, small or, up close, full size (decision 3.111); at eye level a flag has its real size at its door or
// bus stop, so further ones are smaller and those behind a building are not drawn; a drawn one can be tapped; the failure totals never change.
const assert = require('assert'); const { chromium, serve, open } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    const o = await open(url, browser, { width: 900, height: 600 }), page = o.page; await page.goto(url + '?intro=0'); await page.waitForFunction(() => window.H && H.realLoaded, null, { timeout: 120000 });
    await page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; const shown = App.setView('full'); await v.load(); await shown; v.autoQuality = false; App.setPlaying(false); v.setQuality('light'); await MVPlan.loadAddresses(); });
    // Downtown at 2:08 pm on the baseline day, dozens of flags up; then on the street close to one of them, whichever the day's records put in sight
    const at = async (h, ex = 297, ez = 480, hd = Math.atan2(-13, -59)) => {
      await page.evaluate(([h, ex, ez, hd]) => { App.seek(848); const p = h < 10 ? 2 : 42, back = h / Math.tan(Math.max(4, p) * Math.PI / 180); FullView.setCam({ x: ex - Math.sin(hd) * back, z: ez - Math.cos(hd) * back, h, heading: hd, pitch: p }); }, [h, ex, ez, hd]);
      await page.waitForFunction(() => { const s = FullView._state(); return s.pending === 0 || s.detail.length >= 4; }, null, { timeout: 90000 }); await page.waitForTimeout(2500);
      return page.evaluate(() => ({ size: FullView.size(), flags: FullView._flags().map((f) => ({ ...f, q: FullView.project(...f.at) })), up: [...MVPlan.syncPins(App.S).values()].filter((p) => p.vis > 0 && App.S.t - p.last < 7.9).length, total: MVPlan.failureTotal(), cum: H.cum.fails[App.S.idx] }));
    };
    const high = await at(300), near = high.flags.sort((a, b) => Math.hypot(a.at[0] - 297, a.at[2] - 480) - Math.hypot(b.at[0] - 297, b.at[2] - 480)).slice(0, 8);
    let low = null; for (const f of near) { for (let q = 0; q < 4 && !(low && low.flags.length); q++) { const hd = q * Math.PI / 2; low = await at(2, f.at[0] + Math.sin(hd) * 18, f.at[2] + Math.cos(hd) * 18, hd); } if (low.flags.length) break; }
    assert.ok(high.flags.length >= high.up, `from above, every place with a recent failure has its flag: ${high.flags.length} of ${high.up}`); assert.ok(high.flags.filter((f) => !f.full && f.k < 0.55).length > high.up / 2, 'most of them small'); assert.ok(high.flags.filter((f) => f.full).every((f) => f.k > 0.6 && f.k < 0.9), 'the near ones full size'); assert.ok(high.up > 20, 'a busy minute: ' + high.up);
    assert.ok(low.flags.length >= 1 && low.flags.length < low.up / 2, `on the street only the ones in sight are drawn: ${low.flags.length} of ${low.up}`);
    assert.ok(low.flags.every((f) => f.d < 400 && f.k >= 0.3 && f.k <= 1.6), 'at a real size'); const byD = low.flags.filter((f) => f.q[2] < 1 && f.q[0] > 0 && f.q[0] < low.size[0]).sort((a, b) => a.d - b.d); assert.ok(byD.length < 2 || byD[0].k > byD[byD.length - 1].k * 0.95, 'nearer is larger: ' + JSON.stringify(byD));
    for (const s of [high, low]) assert.strictEqual(s.total, s.cum, 'every failure is still counted'); assert.strictEqual(high.total, low.total);
    // turn on the spot to face the nearest flag: which stop holds one depends on the bus lines
    await page.evaluate(() => { const [ex, , ez] = FullView.eye(), f = FullView._flags().sort((a, b) => a.d - b.d)[0], hd = Math.atan2(ex - f.at[0], ez - f.at[2]), back = 2 / Math.tan(4 * Math.PI / 180); FullView.setCam({ x: ex - Math.sin(hd) * back, z: ez - Math.cos(hd) * back, h: 2, heading: hd, pitch: 2 }); }); await page.waitForTimeout(1500);
    const hit = await page.evaluate(() => { const S = App.S, f = FullView._flags().map((f) => ({ f, q: FullView.project(...f.at) })).filter((o) => o.q[2] < 1 && o.q[0] > 20 && o.q[0] < innerWidth - 60)[0]; if (!f) return null; const p = FullView.pickPin(f.q[0] + 10 * f.f.k, f.q[1] - 20 * f.f.k, S); return { want: f.f.key, got: p && p.key }; });
    assert.ok(hit, 'a flag is in view'); assert.ok(hit.got, 'and can be tapped');
    assert.deepStrictEqual(o.log.errors, []); console.log(`street-flags ok: ${high.up} up, ${low.flags.length} in sight on the street, nearest ${Math.round(Math.min(...low.flags.map((f) => f.d)))} m`);
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
