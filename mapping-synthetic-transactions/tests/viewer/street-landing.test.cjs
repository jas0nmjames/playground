// A zoom that ends on the street leaves room to walk (decision 3.101), and says once how to walk.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { width: 900, height: 600, throttle: false });
    await page.goto(url + '?intro=0'); await page.waitForFunction(() => window.App && App.views && App.views.mini, null, { timeout: 90000, polling: 500 });
    await page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; const s = App.setView('full'); await v.load(); await s; v.autoQuality = false; App.setPlaying(false); App.seek(720); v.setQuality('light'); });
    for (const [i, [x, z]] of [[598, 1202], [0, 900], [-300, 600]].entries()) {
      const r = await page.evaluate(async ([x, z, i]) => { const F = FullView, wait = (ms) => new Promise((r) => setTimeout(r, ms)); F.setCam({ x, z, h: 90, heading: i * 0.8, pitch: 40 }); await wait(1200);
        for (let k = 0; k < 14 && F.getCam().h > 2.001; k++) { F.zoomAt(1.5); await wait(30); }
        await wait(2600); const c = F.getCam(), e = F.eye(); let d = 0; for (; d < 60; d += 0.5) if (F._inBuilding(e[0] - Math.sin(c.heading) * d, e[2] - Math.cos(c.heading) * d, 0)) break;
        return { h: c.h, ahead: d, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent }; }, [x, z, i]);
      console.log(JSON.stringify(r));
      assert.ok(r.h <= 2.01, 'at a person’s height'); assert.ok(r.ahead > 9, 'with room to walk: ' + r.ahead + ' m');
      if (i === 0) assert.ok(/walk/i.test(r.toast), 'and a line that says how');
    }
    assert.deepStrictEqual(log.errors, [], 'no page errors'); console.log('street-landing: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
