// The systems lens on phones (decision 5.6, option B, Dec 16): under 700px the stack fills the screen under the
// What hurt / What helped / Both switch and a Layers button, and the details ride in a bottom sheet at peek, half or full.
// Picking a pattern raises the sheet to half; a circumstance opened from it stays at half with a way back to the pattern.
// The switch and tools go back where they were when the window widens. Upright tablets have the same sheet: lens-window-shape.test.cjs.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { ctx, page, log } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true, webgl: false, throttle: false });
    await page.goto(url + 'systems-lens/?embed=1&block=larkin&rec=');
    await page.waitForSelector('body.phone .chipbtn', { timeout: 30000 });
    const snap = () => page.$eval('#rail', (r) => r.dataset.snap);
    const plates = () => page.$eval('#plates', (s) => s.getBoundingClientRect().height);
    assert.strictEqual(await snap(), 'peek', 'opens with the sheet at a peek');
    assert.ok(await plates() > 844 * 0.6, `the stack gets most of the screen (${await plates()}px)`);
    assert.ok(await page.$eval('#phonebar', (b) => !!b.querySelector('#sideseg')), 'the switch sits above the stack');

    await page.click('.chipbtn >> nth=1');
    await page.waitForTimeout(500);
    assert.strictEqual(await snap(), 'half', 'picking a pattern raises the sheet to half');
    assert.ok(/Missed the Route 6 bus/.test(await page.textContent('#detail')));

    await page.click('#detail .row >> nth=0');
    await page.waitForTimeout(500);
    assert.strictEqual(await snap(), 'half', 'a circumstance opened from the pattern stays at half');
    assert.ok(/Back to pattern 2/.test(await page.textContent('#detail')), 'with a way back to the pattern');
    await page.click('#detail .backd');
    assert.ok(/Missed the Route 6 bus/.test(await page.textContent('#detail')));

    await page.click('#grab'); await page.waitForTimeout(400);
    assert.strictEqual(await snap(), 'full', 'tapping the handle steps up');
    await page.click('#grab'); await page.waitForTimeout(400);
    assert.strictEqual(await snap(), 'peek', 'and back down to the peek');

    await page.click('#sideseg [data-side="helped"]');
    assert.ok(/What helped on Larkin Avenue/.test(await page.textContent('#detail')), 'the switch works on phones');
    await page.click('#layersbtn'); await page.waitForTimeout(400);
    assert.strictEqual(await snap(), 'half', 'Layers opens the sheet at the layer list');

    // laptops (decision 4.13) put the switch over the stage in the city's overlay and the tools in a drawer; wider windows keep the column
    await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(300);
    assert.ok(await page.$eval('#sideseg', (s) => !!s.closest('#stageside')), 'the switch goes over the stage on a laptop');
    assert.ok(await page.$eval('#platelist', (s) => !!s.closest('.tools')), 'the layers go back to the tools');
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(300);
    assert.ok(await page.$eval('#phonebar', (b) => !!b.querySelector('#sideseg')), 'back on a phone the switch returns above the stack');
    await page.setViewportSize({ width: 1700, height: 950 }); await page.waitForTimeout(300);
    assert.ok(await page.$eval('#sideseg', (s) => !!s.closest('.tools')), 'the switch goes back to the tools on a wide window');
    assert.strictEqual(await page.$eval('#plates', (s) => s.getAttribute('viewBox')), '0 0 1158 930');
    // the lens opened as its own page, with its header, fits a phone's width too
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url + 'systems-lens/'); await page.waitForSelector('body.phone #layersbtn', { timeout: 30000 });
    assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth), 390, 'its own page does not scroll sideways');
    assert.deepStrictEqual(log.errors, [], 'console clean');
    await ctx.close();
    console.log('lens on phones: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
