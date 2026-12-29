// The first minute (Jason, Dec 23): a visit with no time in its link opens at 7:32 a.m. in real time (a #t= link still wins), and at the
// Miniature's closest zoom "See this street in Full scale" flies Full scale to that street, with "Back to the Miniature" returning
// to the exact Miniature view.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve({ opening: true }); const browser = await chromium.launch();
  const { page, log } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page);
  const start = await page.evaluate(() => ({ t: App.S.t, speed: App.S.speed, live: document.getElementById('x1').checked }));
  console.log('opening', JSON.stringify(start));
  assert.ok(start.t >= 452 && start.t < 480, 'opens at 7:32 a.m., past the minute that is nearly all school days (give or take the load)');
  assert.ok(Math.abs(start.speed - 1 / 60) < 1e-9 && start.live, 'in real time, with 1× ticked');
  const kept = await page.evaluate(() => { const t = App.S.t; document.getElementById('x100').click(); App.seek(900); document.getElementById('x1').click(); const r = { t: App.S.t, speed: App.S.speed }; App.seek(t); return r; });
  assert.ok(kept.t === 900 && kept.speed < 0.1, '1× keeps the moment');

  // the Miniature, zoomed all the way in: the button shows; elsewhere it doesn't
  await page.evaluate(() => { App.setPlaying(false); App.cam.zoom = 1.1; });
  await page.waitForTimeout(800);
  assert.ok(await page.evaluate(() => document.getElementById('hop-go').hidden), 'no button at the usual zoom');
  const saved = await page.evaluate(() => { App.cam.zoom = App.ZMAX; App.cam.x += 3; return { x: App.cam.x, z: App.cam.z, zoom: App.cam.zoom }; });
  await page.waitForFunction(() => !document.getElementById('hop-go').hidden, null, { timeout: 20000 });
  await page.click('#hop-go-b');
  await page.waitForFunction(() => App.S.view === 'full' && !document.getElementById('hop-back').hidden, null, { timeout: 240000, polling: 500 });
  await page.waitForTimeout(4000); // the fly
  const there = await page.evaluate(() => ({ cam: FullView.getCam(), go: document.getElementById('hop-go').hidden }));
  console.log('full', JSON.stringify(there));
  assert.ok(there.cam.h < 120, 'low over the street');
  assert.ok(there.go, 'the Miniature button is gone in Full scale');
  await page.click('#hop-back-b');
  await page.waitForFunction(() => App.S.view === 'mini', null, { timeout: 60000 });
  const back = await page.evaluate(() => ({ x: App.cam.x, z: App.cam.z, zoom: App.cam.zoom, hidden: document.getElementById('hop-back').hidden }));
  console.log('back', JSON.stringify(back));
  assert.ok(Math.abs(back.x - saved.x) < 1e-6 && Math.abs(back.z - saved.z) < 1e-6 && Math.abs(back.zoom - saved.zoom) < 1e-6, 'the exact Miniature view');
  assert.ok(back.hidden, 'the way back is gone once used');

  // a link with a time keeps its time
  const p2 = await open(url, browser, { width: 1440, height: 900 });
  await p2.page.goto(url + '?intro=0#t=1080', { timeout: 180000 }); await waitDay(p2.page);
  const t2 = await p2.page.evaluate(() => App.S.t);
  console.log('linked t', t2);
  assert.ok(t2 >= 1080 && t2 < 1100, 'a #t= link opens at its own time');

  assert.deepStrictEqual(log.errors.concat(p2.log.errors), [], 'no page errors');
  console.log('first-minute: ok');
  await browser.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
