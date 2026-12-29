// Tab moves through the whole systems lens (final review of v9). Focusing a layer's name used to redraw the stack, which dropped the
// focus, so Tab went round the same few buttons and never reached the marks. Checked with motion and with reduced motion.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  await Promise.all(['no-preference', 'reduce'].map(async (reducedMotion) => {
    const { page, log } = await open(url, browser, { reducedMotion });
    await page.goto(url + 'systems-lens/'); await page.waitForSelector('.hit'); await page.waitForTimeout(1500);
    const seen = [];
    for (let i = 0; i < 60; i++) { await page.keyboard.press('Tab'); seen.push(await page.evaluate(() => { const a = document.activeElement; return a.tagName + '|' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 40); })); }
    console.log(reducedMotion, 'distinct stops', new Set(seen).size);
    assert.ok(!seen.some((x, i) => x === seen[i + 1]), 'every press moves on');
    assert.ok(new Set(seen).size >= 45, 'and reaches new places: ' + new Set(seen).size + ' in 60');
    assert.ok(!seen.some((x) => x.startsWith('BODY')), 'the focus is never dropped');
    const letters = await page.$$eval('header.top nav.seg a', (as) => as.map((a) => a.textContent));
    assert.ok(letters.includes('Full scale'), 'the lens’s own bar offers Full scale too');
    assert.deepStrictEqual(log.errors, [], 'no page errors');
    await page.context().close();
  }));
  console.log('lens-tab: ok');
  await browser.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
