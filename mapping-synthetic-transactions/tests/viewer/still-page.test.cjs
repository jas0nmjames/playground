// Swipes on what covers the city (decision 3.116): on a phone the whole Activity drawer scrolls, totals included, and a swipe where nothing
// scrolls does nothing, where it used to move the page behind and could reload it. Chromium has no rubber band, so what is checked is that the
// browser is told to leave the swipe alone (the touchmove is cancelled) and that a real swipe scrolls the drawer.
const assert = require('assert');
const { start } = require('./stubs/shell.cjs');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const c = await start({ day: true, width: 390, height: 700, isMobile: true, hasTouch: true }), { page } = c, cdp = await c.ctx.newCDPSession(page);
  try {
    const swipe = async (x, y, dy) => { // one finger, a real swipe
      const p = (yy) => [{ x, y: yy }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: p(y) });
      for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: p(y + (dy * i) / 8) }); await wait(16); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(500);
    };
    const held = (sel, dx, dy, root = page) => root.evaluate(([s, mx, my]) => { // is a swipe that starts on this kept from the page?
      const el = document.querySelector(s); if (!el) throw new Error('no ' + s);
      const ev = (type, x, y) => { const t = new Touch({ identifier: 1, target: el, clientX: x, clientY: y }), e = new TouchEvent(type, { touches: [t], targetTouches: [t], changedTouches: [t], bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented; };
      ev('touchstart', 100, 100); return ev('touchmove', 100 + mx, 100 + my);
    }, [sel, dx, dy]);
    const at = () => page.evaluate(() => { const b = (s) => document.querySelector(s).getBoundingClientRect(); return { top: document.getElementById('feedwrap').scrollTop, tiles: b('.tiles').bottom, head: b('.feed-top').top, wrap: b('#feedwrap').top, close: b('#drawer-close').top }; });

    await page.tap('#drawer-btn'); await wait(700);
    const a = await at(), tile = await page.evaluate(() => { const r = document.querySelector('.tile').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-1.png' });
    await swipe(tile[0], tile[1] + 60, -500); const b = await at(); console.log('swiped up on the totals', a, b);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-2.png' });
    assert.ok(b.top > 250, 'a swipe on the totals scrolls the drawer'); assert.ok(b.tiles < b.wrap, 'the totals move out of the way');
    assert.ok(Math.abs(b.head - b.wrap) < 2, '“Latest records” stays at the top'); assert.strictEqual(b.close, a.close, 'and Close stays where it is');
    assert.strictEqual(await page.evaluate(() => { const l = document.elementFromPoint(150, 500); return !!l.closest('.row'); }), true, 'the list has the room');
    assert.strictEqual(await held('.rail-head', 0, 40), true, 'the drawer’s heading doesn’t move the page');
    assert.strictEqual(await held('.tile', 0, 40), false, 'the totals scroll'); assert.strictEqual(await held('#feed .row', 0, -40), false, 'so does the list');
    await page.tap('#feed .row >> nth=20'); await wait(700);
    assert.ok(await page.evaluate(() => App.Sheet.stack.length === 1), 'a tap on a row still opens it');
    assert.strictEqual(await held('.sheet-top', 0, 40), true, 'nor does the top of a details sheet');
    await page.evaluate(() => { document.getElementById('sheet-body').innerHTML = '<p>One line</p>'; });
    assert.strictEqual(await held('#sheet-body p', 0, 40), true, 'nor a sheet with too little in it to scroll');
    for (const s of ['#feedwrap', '#sheet-body']) assert.strictEqual(await page.evaluate((q) => getComputedStyle(document.querySelector(q)).overscrollBehaviorY, s), 'contain', s + ' keeps its scroll to itself');
    await page.evaluate(() => App.Sheet.closeAll()); await wait(600);
    assert.strictEqual(await held('header.top', 0, 40), false, 'with nothing open, pulling down on the header still reloads');
    assert.strictEqual(await held('#timeline, input[type=range]', 40, 0), false, 'sliders slide');

    for (const [btn, bar, frame] of [['#lens-btn', '#lens .lens-bar', /systems-lens/], ['#data-btn', '#dataov .lens-bar', /explorer/]]) {
      await page.evaluate((b) => document.querySelector(b).click(), btn); await wait(2500);
      assert.strictEqual(await held(bar, 0, 40), true, bar);
      const f = page.frames().find((x) => frame.test(x.url())); await f.waitForFunction(() => window.holdPage);
      assert.strictEqual(await held('body', 0, 40, f), true, 'and inside ' + frame);
      await page.goBack(); await wait(700);
    }
    assert.deepStrictEqual(c.log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors');
    console.log('ok: swipes on what covers the city');
  } finally { await c.stop(); }
})().catch((e) => { console.error(e); process.exit(1); });
