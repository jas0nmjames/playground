// A real tap on the Find button on a phone opens search and never selects the building under it (PR #151 review).
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page } = await open(url, browser, { width: 390, height: 780, isMobile: true, hasTouch: true });
    await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page);
    await page.evaluate(() => App.setPlaying(false));
    const r = await page.evaluate(() => { const b = document.getElementById('find-btn').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForFunction(() => !document.getElementById('find-pop').hidden, null, { timeout: 120000 });
    assert.ok(await page.evaluate(() => App.Sheet.stack.length === 0), 'the tap selected no building');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
