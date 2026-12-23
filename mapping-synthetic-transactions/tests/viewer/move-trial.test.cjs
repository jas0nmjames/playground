// Movement trial (?move=2&through=1, Jason, Dec 23): the Miniature zooms toward the cursor, zooming past its closest view goes into Full scale and
// past Full scale's widest back to the Miniature, one finger at street level looks around without moving the eye, and a flick glides on.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  const { page, log } = await open(url, browser, { width: 1440, height: 900 });
  await page.goto(url + '?intro=0&move=2&through=1', { timeout: 180000 }); await waitDay(page);
  // Miniature: zoom toward cursor
  const mini = await page.evaluate(async () => {
    App.setPlaying(false); const v = App.views.mini, sc = document.getElementById('scene').getBoundingClientRect();
    const px = sc.width * 0.25, py = sc.height * 0.7; const a = v.groundAt(px, py);
    v.zoomAt(1.3, px, py); await new Promise(r => requestAnimationFrame(r)); const b = v.groundAt(px, py);
    return { a, b, zoom: App.cam.zoom };
  });
  console.log('mini anchor', JSON.stringify(mini));
  assert.ok(Math.hypot(mini.a[0] - mini.b[0], mini.a[1] - mini.b[1]) < 1e-3, 'the Miniature keeps the point under the cursor');
  // through: wheel in at the limit
  const sc = await page.evaluate(() => { const b = document.getElementById('scene').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  await page.mouse.move(sc[0], sc[1]);
  const pinchIn = (dy) => page.evaluate(async (dy) => { const sc = document.getElementById('scene'), b = sc.getBoundingClientRect();
    for (let i = 0; i < 60; i++) { sc.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, ctrlKey: true, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, bubbles: true, cancelable: true })); } }, dy);
  await pinchIn(-8); await page.waitForTimeout(1500);
  assert.strictEqual(await page.evaluate(() => App.S.view), 'full', 'zooming in past the Miniature goes into Full scale');
  await page.waitForFunction(() => window.FullView && FullView._state && FullView._state().chunks >= 4, null, { timeout: 180000, polling: 500 });
  // look at street level
  const look = await page.evaluate(async () => {
    FullView.setCam({ x: 598, z: 1202, h: 2, heading: 0, pitch: 2 }); await new Promise(r => setTimeout(r, 1500));
    const e = FullView.eye(), c = FullView.getCam(); const fx = e[0] - Math.sin(c.heading) * 100, fz = e[2] - Math.cos(c.heading) * 100;
    const p0 = FullView.project(fx, 2, fz); FullView.look(60, 40); await new Promise(r => requestAnimationFrame(r)); await new Promise(r => requestAnimationFrame(r));
    const p1 = FullView.project(fx, 2, fz); const e1 = FullView.eye(); return { dx: p1[0] - p0[0], dy: p1[1] - p0[1], eyeMoved: Math.hypot(e1[0] - e[0], e1[2] - e[2]), street: FullView.isStreet() };
  });
  console.log('look', JSON.stringify(look));
  assert.ok(look.street && look.eyeMoved < 0.01 && Math.abs(look.dx - 60) < 15 && Math.abs(look.dy - 40) < 15, 'the scene follows the finger and the eye stays put');
  // a mouse drag at street level looks, not pans
  const drag = await (async () => {
    const a = await page.evaluate(() => ({ ...FullView.getCam(), e: FullView.eye() }));
    await page.mouse.move(sc[0], sc[1]); await page.mouse.down(); for (let i = 1; i <= 10; i++) await page.mouse.move(sc[0] + i * 10, sc[1]); await page.mouse.up();
    await page.waitForTimeout(500); const b = await page.evaluate(() => ({ ...FullView.getCam(), e: FullView.eye() }));
    return { dHeading: b.heading - a.heading, eyeMoved: Math.hypot(b.e[0] - a.e[0], b.e[2] - a.e[2]) };
  })();
  console.log('street drag', JSON.stringify(drag));
  assert.ok(Math.abs(drag.dHeading) > 0.05 && drag.eyeMoved < 0.01, 'a drag at street level turns the view, not the map');
  // up high: a flick glides on
  const fl = await (async () => {
    await page.evaluate(() => FullView.setCam({ x: 598, z: 1202, h: 300, heading: 0, pitch: 42 })); await page.waitForTimeout(800);
    const r = await page.evaluate(async () => { const sc = document.getElementById('scene'), b = sc.getBoundingClientRect(), x0 = b.left + b.width / 2, y0 = b.top + b.height / 2;
      const ev = (type, x) => sc.dispatchEvent(new PointerEvent(type, { pointerId: 7, isPrimary: true, pointerType: 'touch', clientX: x, clientY: y0, bubbles: true }));
      ev('pointerdown', x0); const t0 = performance.now(); let i = 0;
      while (i < 8) { const t = performance.now(); i++; ev('pointermove', x0 + i * 15); while (performance.now() - t < 12) {} }
      const a = FullView.getCam(); ev('pointerup', x0 + i * 15); await new Promise(r => setTimeout(r, 1500)); const c = FullView.getCam(); return { a, c }; });
    const a = r.a, b = r.c;
    return { after: Math.hypot(b.x - a.x, b.z - a.z) };
  })();
  console.log('glide moved after release (m)', fl.after.toFixed(1));
  assert.ok(fl.after > 1, 'a flick glides on');
  // zoom out past the county: back to the Miniature
  await page.evaluate(() => FullView.setCam({ h: 40000 })); await page.waitForTimeout(300);
  await pinchIn(8); await page.waitForTimeout(3000);
  assert.strictEqual(await page.evaluate(() => App.S.view), 'mini', 'zooming out past the county goes back to the Miniature');
  assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors');
  console.log('move-trial: ok');
  await browser.close(); srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
