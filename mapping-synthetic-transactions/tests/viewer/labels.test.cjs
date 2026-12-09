// The Miniature's names scale with the board (decision 3.57): at the default camera, zoomed in on Downtown, zoomed out to the
// whole board and on a phone, every label on screen is 6 to 40 CSS px, and no two overlap unless both are district names.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const cases = [['default', 1440, 900, null], ['downtown', 1440, 900, 3], ['whole', 1440, 900, 'min'], ['phone', 390, 844, null]];
    for (const [name, w, h, zoom] of cases) {
      const { page, log, ctx } = await open(url, browser, { width: w, height: h, isMobile: w < 500, hasTouch: w < 500 });
      await page.goto(url + '?intro=0#t=720'); await waitDay(page);
      if (zoom) await page.evaluate((z) => { App.cam.zoom = z === 'min' ? App.ZMIN : z; }, zoom);
      await page.waitForFunction(() => MiniView.labels && MiniView.labels().n > 4, null, { timeout: 60000 });
      await page.waitForTimeout(4000);
      const L = await page.evaluate(() => MiniView.labels());
      const on = L.list.filter((x) => x.op > 0.5);
      assert.ok(on.length > 0, name + ': labels on screen');
      for (const x of on) assert.ok(x.em >= 6 - 1e-6 && x.em <= 40 + 1e-6, `${name}: ${x.text} at ${x.em} px`);
      for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) {
        const a = on[i], b = on[j]; if (a.kind === 'district' && b.kind === 'district') continue;
        assert.ok(!(a.r[0] < b.r[2] && a.r[2] > b.r[0] && a.r[1] < b.r[3] && a.r[3] > b.r[1]), `${name}: ${a.text} overlaps ${b.text}`);
      }
      const errs = log.errors.filter((e) => !/Failed to load resource.*(favicon|fonts)/.test(e));
      assert.deepStrictEqual(errs, [], name + ': console clean');
      console.log(name, on.length, 'labels,', Math.min(...on.map((x) => x.em)).toFixed(1), 'to', Math.max(...on.map((x) => x.em)).toFixed(1), 'px,', L.ms.toFixed(2), 'ms');
      await ctx.close();
    }
    console.log('labels: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
