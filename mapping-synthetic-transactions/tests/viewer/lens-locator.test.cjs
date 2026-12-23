// The lens half of decision 4.11: the systems lens shows where its block stands on the Miniature, from the board's own
// tiles (data/plan/v2/miniature.js) and the footprints the board outlines (data/plan/v2/lens-footprints.json). A locator,
// the whole 24 × 18 board with the block's tiles, sits in the stack's top left corner on every screen; the block's section
// adds those tiles close up with a ring of neighbours and how many households live on them. The district tier shades
// the district's cells. On phones the locator stays inside the cropped stack, clear of the sheet.
const assert = require('assert');
const fs = require('fs'), path = require('path');
const { chromium, serve, open } = require('./helper.cjs');
const FOOT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'plan', 'v2', 'lens-footprints.json'), 'utf8')).blocks;

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { width: 1440, height: 900, webgl: false, throttle: false });
    for (const [id, f] of Object.entries(FOOT)) {
      await page.goto(url + 'systems-lens/?block=' + id);
      await page.waitForSelector('#whereMini', { timeout: 30000 });
      const r = await page.evaluate(() => {
        const g = document.getElementById('whereMini'), fig = document.getElementById('where');
        const blue = [...g.querySelectorAll('rect')].filter((x) => x.getAttribute('fill') === '#1F5AF0').length;
        return { hidden: fig.hidden, cap: fig.querySelector('figcaption').textContent, rects: g.querySelectorAll('rect').length, blue,
          close: fig.querySelectorAll('svg rect').length, label: g.getAttribute('aria-label') };
      });
      assert.ok(!r.hidden, id + ': the block section shows where it stands');
      assert.ok(r.cap.includes(f.ref), `${id}: the caption names its tiles (${r.cap})`);
      assert.ok(r.cap.includes(`${f.on_tiles} of its ${f.households} households`), id + ': and how many households live on them');
      assert.strictEqual(r.blue, f.tiles.length, id + ': the locator fills the block\'s tiles');
      assert.ok(r.rects >= 24 * 18 + f.tiles.length + 2, id + ': the locator draws the whole board');
      assert.ok(r.close > f.tiles.length, id + ': the close-up has the tiles and their neighbours');
      assert.ok(/24 by 18/.test(r.label), id + ': the locator is labelled');
    }
    // the district tier shades the district's cells on the locator
    await page.goto(url + 'systems-lens/?block=foxhollow&district=1');
    await page.waitForSelector('#whereMini');
    const shaded = await page.evaluate(() => [...document.querySelectorAll('#whereMini rect')].filter((x) => x.getAttribute('fill') === '#C9D6F6').length);
    assert.ok(shaded > 20, `the district's cells are shaded (${shaded})`);
    assert.ok(/district/.test(await page.textContent('#where figcaption')), 'and the caption says so');
    // the locator stays clear of the Today plate's name
    const clear = await page.evaluate(() => {
      const a = document.getElementById('whereMini').getBoundingClientRect();
      const names = [...document.querySelectorAll('.plate .pname text')].filter((t) => t.getClientRects().length && getComputedStyle(t).display !== 'none').map((t) => t.getBoundingClientRect());
      return names.every((b) => b.bottom <= a.top || b.top >= a.bottom || b.right <= a.left || b.left >= a.right);
    });
    assert.ok(clear, 'the locator covers no layer name');

    // phones: the locator is inside the cropped stack, above the sheet
    const ph = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true, webgl: false, throttle: false });
    await ph.page.goto(url + 'systems-lens/?block=dunmore');
    await ph.page.waitForSelector('body.phone #whereMini', { timeout: 30000 });
    await ph.page.waitForTimeout(500);
    const p = await ph.page.evaluate(() => {
      const a = document.getElementById('whereMini').getBoundingClientRect(), s = document.getElementById('plates').getBoundingClientRect(), rail = document.getElementById('rail').getBoundingClientRect();
      return { a: [a.left, a.top, a.right, a.bottom], s: [s.left, s.top, s.right, s.bottom], rail: rail.top };
    });
    console.log('phone', p);
    assert.ok(p.a[0] >= p.s[0] && p.a[1] >= p.s[1] - 1 && p.a[2] <= p.s[2], 'the locator is inside the stack on phones');
    assert.ok(p.a[3] < p.rail, 'and above the sheet');
    assert.ok(p.a[2] - p.a[0] >= 50, `and big enough to read (${Math.round(p.a[2] - p.a[0])}px)`);

    assert.deepStrictEqual(log.errors.concat(ph.log.errors), [], 'no page errors');
    console.log('ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
