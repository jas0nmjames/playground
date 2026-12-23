// The Miniature on a phone (PR #66, regressed in the merge to main): one finger pans the board and never zooms or turns it;
// two fingers twist to turn and pinch to zoom, and never pan. Faked pointer input on #scene; the last case leaves a stale
// pointer behind (iOS can end a touch with no pointerup) and a new one-finger drag must still only pan.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page);
    await page.waitForFunction(() => window.App && App.S.view === 'mini' && App.views.mini && App.views.mini.angle, null, { timeout: 120000, polling: 500 });
    const r = await page.evaluate(async () => {
      const sc = document.getElementById('scene'), b = sc.getBoundingClientRect(), X = b.left + b.width / 2, Y = b.top + b.height * 0.55;
      const ev = (type, id, x, y, primary) => sc.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: primary, clientX: X + x, clientY: Y + y, bubbles: true, button: 0 }));
      const tick = () => new Promise((res) => setTimeout(res, 40));
      const snap = () => ({ x: App.cam.x, z: App.cam.z, zoom: App.cam.zoom, heading: App.views.mini.angle().heading, pitch: App.views.mini.angle().pitch });
      const out = {};
      // one finger drags
      let a = snap(); ev('pointerdown', 11, 0, 0, true); await tick();
      for (let k = 1; k <= 8; k++) { ev('pointermove', 11, k * 8, k * 5, true); await tick(); }
      ev('pointerup', 11, 64, 40, true); await tick(); out.one = [a, snap()];
      // two fingers: twist (about 30 degrees) and spread (1.5x), midpoint fixed at the screen's centre (a zoom goes toward the fingers,
      // decision 3.70, so a midpoint anywhere else rightly moves the board's centre)
      const yc = -b.height * 0.05;
      a = snap(); ev('pointerdown', 21, -50, yc, true); ev('pointerdown', 22, 50, yc, false); await tick();
      for (let k = 1; k <= 8; k++) {
        const t = (k / 8) * 0.5, s = 1 + (k / 8) * 0.5, dx = Math.cos(t) * 50 * s, dy = Math.sin(t) * 50 * s;
        ev('pointermove', 21, -dx, yc - dy, true); ev('pointermove', 22, dx, yc + dy, false); await tick();
      }
      ev('pointerup', 22, 0, yc, false); ev('pointerup', 21, 0, yc, true); await tick(); out.two = [a, snap()];
      // a pinch whose second finger never lifts, then a fresh one-finger drag
      ev('pointerdown', 31, -40, 0, true); ev('pointerdown', 32, 40, 0, false); await tick(); ev('pointerup', 31, -40, 0, true); await tick();
      a = snap(); ev('pointerdown', 33, 0, 0, true); await tick();
      for (let k = 1; k <= 8; k++) { ev('pointermove', 33, -k * 8, k * 4, true); await tick(); }
      ev('pointerup', 33, -64, 32, true); await tick(); out.stale = [a, snap()];
      return out;
    });
    console.log(JSON.stringify(r));
    const d = ([a, b]) => ({ pan: Math.hypot(b.x - a.x, b.z - a.z), zoom: Math.abs(b.zoom / a.zoom - 1), turn: Math.abs(b.heading - a.heading) });
    for (const k of ['one', 'stale']) { const m = d(r[k]); assert.ok(m.pan > 0, k + ': one finger pans'); assert.ok(m.zoom < 1e-9 && m.turn < 1e-9, k + ': and does not zoom or turn ' + JSON.stringify(m)); }
    const t = d(r.two); assert.ok(t.turn > 0.1 && t.zoom > 0.1, 'two fingers turn and zoom ' + JSON.stringify(t)); assert.ok(t.pan < 1e-6, 'and do not pan ' + JSON.stringify(t));
    assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors');
    console.log('mini-touch: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
