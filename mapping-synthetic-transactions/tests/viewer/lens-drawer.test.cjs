// The systems lens on laptops (decision 4.13): from 1,100 to 1,599px the tools ride in a drawer behind a Layers button, the
// names beside the stack are buttons, the open drawer lies over the stack, which keeps its size, and no type in the stack is under
// 11px on any block. Wide windows keep the tools in the page; tablets and smaller windows are in lens-window-shape.test.cjs.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
const BLOCKS = ['pelham', 'larkin', 'foxhollow', 'ashford', 'dunmore', 'crossroads'];

// the smallest type on screen, and any label or callout outside the stage (the drawer lies over the stack's left side)
const measure = () => {
  const svg = document.getElementById('plates'), k = svg.getScreenCTM().a, st = document.querySelector('.stage').getBoundingClientRect();
  let min = 99; const out = [];
  svg.querySelectorAll('text').forEach((t) => {
    const r = t.getBoundingClientRect(); if (!r.width || getComputedStyle(t).display === 'none') return;
    min = Math.min(min, t.getAttribute('font-size') * k);
    if (r.right > st.right + 1 || r.top < st.top - 1 || r.bottom > st.bottom + 1 || r.left < st.left - 1) out.push(t.textContent);
  });
  return { min, out, k };
};

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const one = async (width, height, embed) => {
      const { page, log, ctx } = await open(url, browser, { width, height, webgl: false, throttle: false, reducedMotion: 'reduce' });
      for (const b of BLOCKS) {
        await page.goto(`${url}systems-lens/?${embed ? 'embed=1&' : ''}block=${b}`);
        await page.waitForSelector('body.lap #drawerbtn', { timeout: 30000 });
        await page.evaluate(() => document.fonts.ready);
        const box = () => page.$eval('#plates', (s) => s.getAttribute('viewBox')), closed = await box();
        for (const drawer of [false, true]) {
          if (drawer) await page.click('#drawerbtn');
          const m = await page.evaluate(measure), at = `${b} at ${width}×${height}${drawer ? ', drawer open' : ''}`;
          assert.ok(m.min >= 11, `${at}: no type under 11px (${m.min.toFixed(1)})`);
          assert.deepStrictEqual(m.out, [], `${at}: every label is inside the stage`);
        }
        assert.strictEqual(await box(), closed, `${b}: the open drawer leaves the stack as it was`);
        await page.click('#drawerx');
      }
      assert.deepStrictEqual(log.errors, [], 'console clean');
      await ctx.close();
    };
    await Promise.all([one(1280, 800), one(1440, 900), one(1254, 573, true)]);

    const { page, log } = await open(url, browser, { width: 1280, height: 800, webgl: false, throttle: false, reducedMotion: 'reduce' });
    await page.goto(url + 'systems-lens/?block=larkin');
    await page.waitForSelector('body.lap #drawerbtn', { timeout: 30000 });
    const isOpen = () => page.evaluate(() => document.body.classList.contains('drawer') && getComputedStyle(document.getElementById('tools')).visibility === 'visible');
    const pressed = (p) => page.getAttribute(`.pname[data-p="${p}"]`, 'aria-pressed');
    assert.ok(!(await isOpen()), 'the drawer starts closed, and out of the tab order');
    assert.ok(await page.$eval('#sideseg', (s) => !!s.closest('.ctxbar')), 'the switch is in the block bar');
    assert.ok(await page.isVisible('#caption'), 'the block is named over the stage while the drawer is closed');

    await page.click('#drawerbtn');
    assert.ok(await isOpen(), 'Layers opens the drawer');
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'drawerx', 'focus moves into it');
    assert.strictEqual(await page.getAttribute('#drawerbtn', 'aria-expanded'), 'true');
    assert.strictEqual(await page.$$eval('#platelist .sw svg', (s) => s.length), 6, 'each layer has its icon');
    await page.click('#platelist li:nth-child(3) .pbtn');
    assert.ok(await isOpen(), 'picking a layer keeps the drawer open');
    assert.strictEqual(await pressed(2), 'true', 'and the name beside the stack agrees');
    assert.strictEqual(await page.$$eval('#calloutLayer > *', (c) => c.length), 0, 'one layer alone has no callouts');
    await page.keyboard.press('Escape');
    assert.ok(!(await isOpen()), 'Escape closes the drawer first');
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'drawerbtn', 'and gives focus back');
    assert.strictEqual(await pressed(2), 'true', 'leaving the layer alone');
    await page.click('#soloall');
    assert.strictEqual(await pressed(2), 'false', 'Show all layers brings the rest back');
    await page.keyboard.press('l'); assert.ok(await isOpen(), 'L opens it');
    await page.keyboard.press('l'); assert.ok(!(await isOpen()), 'and closes it');

    // the names: resting on one lifts its layer and holds still; a click or Enter shows it alone
    const spot = (p) => page.$eval(`.pname[data-p="${p}"] .namehit`, (n) => { const r = n.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    const ys = () => page.$$eval('#plates .plate', (g) => g.map((x) => x.getAttribute('transform')).join());
    const rest = await ys(); const [x, y] = await spot(4);
    await page.mouse.move(x, y); await page.waitForTimeout(400);
    const lifted = await ys(); assert.notStrictEqual(lifted, rest, 'pointing at a name lifts its layer');
    for (let i = 0; i < 6; i++) { await page.mouse.move(x + (i % 2), y); await page.waitForTimeout(150); assert.strictEqual(await ys(), lifted, 'and it does not flicker'); }
    await page.mouse.move(700, 790); await page.waitForTimeout(400);
    assert.strictEqual(await ys(), rest, 'leaving it lets the layer down');
    await page.mouse.click(...await spot(1)); assert.strictEqual(await pressed(1), 'true', 'a click shows the layer alone');
    await page.focus('.pname[data-p="1"]'); await page.keyboard.press('Enter'); assert.strictEqual(await pressed(1), 'false', 'Enter brings the rest back');

    // the drawer stays as it was left when the block changes
    await page.click('#drawerbtn'); await page.selectOption('#blocksel', 'dunmore');
    await page.waitForFunction(() => document.getElementById('blockname') && document.getElementById('blockname').textContent.includes('Dunmore') && document.body.classList.contains('drawer'));

    for (const width of [1700]) {
      await page.setViewportSize({ width, height: 900 }); await page.waitForTimeout(300);
      assert.ok(await page.evaluate(() => !document.body.classList.contains('lap')) && await page.isVisible('#platelist'), `${width}px keeps the tools in the page`);
      assert.ok(!(await page.isVisible('#drawerbtn')), `${width}px has no Layers button`);
      assert.ok(await page.$eval('#sideseg', (s) => !!s.closest('.tools')), `${width}px keeps the switch with the tools`);
    }
    assert.deepStrictEqual(log.errors, [], 'console clean');
    console.log('lens drawer: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
