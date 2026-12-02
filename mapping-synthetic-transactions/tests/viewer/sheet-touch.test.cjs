// The map sheet on a phone: after a pinch whose second finger never sent pointerup (as iOS can do), a one-finger drag
// pans the sheet and doesn't zoom it (Jason, PR #150 on an iPhone 15 Pro). No WebGL needed: the sheet is the page.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true, webgl: false });
    await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page);
    await page.waitForFunction(() => window.MapSheet && MapSheet.isOpen(), null, { timeout: 60000, polling: 500 });
    const r = await page.evaluate(async () => {
      const s = document.querySelector('.mv-surface'), b = s.getBoundingClientRect();
      const ev = (type, id, x, y, primary) => s.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: primary, clientX: b.left + x, clientY: b.top + y, bubbles: true, cancelable: true }));
      const tick = () => new Promise((res) => setTimeout(res, 60));
      const scale = () => { const t = MapSheet._view ? MapSheet._view() : null; return t; };
      // a pinch: two fingers, then the first lifts and the second is never released
      ev('pointerdown', 1, 150, 300, true); ev('pointerdown', 2, 250, 300, false); await tick();
      ev('pointermove', 2, 290, 300, false); await tick(); ev('pointerup', 1, 150, 300, true); await tick();
      const before = scale();
      // a new one-finger drag
      ev('pointerdown', 3, 200, 400, true); await tick();
      for (let k = 1; k <= 6; k++) { ev('pointermove', 3, 200 + k * 15, 400 + k * 10, true); await tick(); }
      ev('pointerup', 3, 290, 460, true); await tick();
      return { before, after: scale() };
    });
    console.log(JSON.stringify(r));
    assert.ok(r.before && r.after, 'the sheet reports its view');
    assert.strictEqual(r.after.k, r.before.k, 'a one-finger drag keeps the zoom');
    assert.ok(r.after.cx !== r.before.cx || r.after.cz !== r.before.cz, 'and pans the sheet');
    assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors');
    console.log('sheet-touch: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
