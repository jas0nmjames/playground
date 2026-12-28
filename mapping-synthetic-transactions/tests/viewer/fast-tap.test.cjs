// Taps at fast playback on iPhone (Dec 16): iOS Safari sends no click when new buttons appear on the page just after a
// finger lands, and at fast speeds the Activity feed added rows every frame, even in the closed drawer off screen, so
// Pause, the speeds and most controls stopped answering. The feed now leaves the page alone while the drawer hides it,
// and holds still while a finger is down and for 400 ms after it lifts.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const rowsAdded = (page, frames) => page.evaluate(async (n) => {
  let added = 0; const mo = new MutationObserver((ms) => { for (const m of ms) added += m.addedNodes.length; });
  mo.observe(document.getElementById('feed'), { childList: true });
  let f = 0; await new Promise((res) => { const g = () => (++f < n ? requestAnimationFrame(g) : res()); requestAnimationFrame(g); });
  mo.disconnect(); return added;
}, frames);
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    // a phone: the drawer is closed, so the feed stays out of the page until it opens
    {
      const { page, log } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page);
      await page.waitForFunction(() => window.App && App.S.view === 'mini' && App.views.mini, null, { timeout: 120000, polling: 500 });
      await page.tap('label[for=x1000]'); await page.waitForTimeout(1500);
      assert.strictEqual(await page.evaluate(() => Math.round(App.S.speed * 60)), 1000, 'the tap picks 1000×');
      const closed = await rowsAdded(page, 6);
      console.log('phone, drawer closed, rows added over 6 frames:', closed);
      assert.strictEqual(closed, 0, 'no feed rows while the drawer hides it');
      await page.tap('#drawer-btn'); await page.waitForTimeout(800);
      const shown = await page.evaluate(() => document.querySelectorAll('#feed .row').length);
      console.log('rows when the drawer opens:', shown);
      assert.ok(shown > 0, 'opening the drawer shows the latest records');
      await page.tap('#drawer-close'); await page.waitForTimeout(800);
      await page.tap('#play'); await page.waitForTimeout(800);
      assert.strictEqual(await page.evaluate(() => App.S.playing), false, 'Pause answers at 1000×');
      await page.tap('label[for=x1]'); await page.waitForTimeout(800);
      assert.ok(await page.evaluate(() => App.S.speed < 1), '1× answers');
      assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors');
      await page.context().close();
    }
    // a wide touch screen with the feed on screen: no rows while a finger is down, nor in the 400 ms after it lifts
    {
      const { page, log } = await open(url, browser, { width: 1366, height: 1024, hasTouch: true });
      await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page);
      await page.waitForFunction(() => window.App && App.S.view === 'mini' && App.views.mini, null, { timeout: 120000, polling: 500 });
      await page.click('label[for=x1000]'); await page.waitForTimeout(1500);
      const free = await rowsAdded(page, 4);
      await page.evaluate(() => document.getElementById('play').dispatchEvent(new PointerEvent('pointerdown', { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true })));
      const down = await rowsAdded(page, 4);
      const lifted = await page.evaluate(async () => { // how long after the finger lifts the first rows come in
        const times = []; const mo = new MutationObserver((ms) => { for (const m of ms) if (m.addedNodes.length) times.push(performance.now()); });
        mo.observe(document.getElementById('feed'), { childList: true });
        const up = performance.now(); document.getElementById('play').dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true }));
        await new Promise((r) => setTimeout(r, 2500)); mo.disconnect(); return times.length ? Math.round(times[0] - up) : null;
      });
      await page.waitForTimeout(500);
      const again = await rowsAdded(page, 4);
      console.log('wide touch screen rows added: free', free, 'finger down', down, 'first rows after lifting (ms)', lifted, 'after', again);
      assert.ok(free > 0 && again > 0, 'the feed fills while nobody touches the screen');
      assert.strictEqual(down, 0, 'and holds still while a finger is down');
      assert.ok(lifted >= 400, 'and for 400 ms after it lifts');
      assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors');
    }
    console.log('fast-tap: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
