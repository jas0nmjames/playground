// Movement rules (decision 3.72, Jason's pick Dec 23): the Miniature zooms toward the cursor and stops at its closest view (no zooming through into
// Full scale), one finger at street level walks and turns (decision 3.94), and a flick glides on.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  const { page, log } = await open(url, browser, { width: 1440, height: 900 });
  await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page);
  // Miniature: zoom toward cursor
  const mini = await page.evaluate(async () => {
    App.setPlaying(false); const v = App.views.mini, sc = document.getElementById('scene').getBoundingClientRect();
    const px = sc.width * 0.25, py = sc.height * 0.7; const a = v.groundAt(px, py);
    v.zoomAt(1.3, px, py); await new Promise(r => requestAnimationFrame(r)); const b = v.groundAt(px, py);
    return { a, b, zoom: App.cam.zoom };
  });
  console.log('mini anchor', JSON.stringify(mini));
  assert.ok(Math.hypot(mini.a[0] - mini.b[0], mini.a[1] - mini.b[1]) < 1e-3, 'the Miniature keeps the point under the cursor');
  // pinch in past the limit
  const sc = await page.evaluate(() => { const b = document.getElementById('scene').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  await page.mouse.move(sc[0], sc[1]);
  const pinchIn = (dy) => page.evaluate(async (dy) => { const sc = document.getElementById('scene'), b = sc.getBoundingClientRect();
    for (let i = 0; i < 60; i++) { sc.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, ctrlKey: true, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, bubbles: true, cancelable: true })); } }, dy);
  await pinchIn(-8); await page.waitForTimeout(1500);
  assert.strictEqual(await page.evaluate(() => App.S.view), 'mini', 'zooming in past the Miniature stays in the Miniature');
  assert.ok(await page.evaluate(() => Math.abs(App.cam.zoom - App.ZMAX) < 1e-9), 'at its closest view');
  await page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; v.setQuality('light'); });
  await page.waitForFunction(() => window.FullView && FullView._state && FullView._state().chunks >= 4, null, { timeout: 180000, polling: 500 });
  // street level: one finger walks and turns (decision 3.94). Events are sent in one go, so a slow software frame can't fall inside a gesture
  // the eye stands on a road near (598, 1202), looking along it, with 60 m clear each way
  const STREET = await page.evaluate(() => {
    const back = 2 / Math.tan(4 * Math.PI / 180); let best = null;
    for (const r of MVPlan.county.roads) for (let i = 1; i < r.pts.length; i++) {
      const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], L = Math.hypot(bx - ax, bz - az), u = [(bx - ax) / L, (bz - az) / L]; if (L < 1) continue;
      for (let t = 0; t <= L; t += 20) {
        const x = ax + u[0] * t, z = az + u[1] * t, d = Math.hypot(x - 598, z - 1202); if (d > 200 || (best && d >= best.d)) continue;
        let clear = true; for (let m = -60; m <= 60 && clear; m += 2) clear = FullView._inBuilding(x + u[0] * m, z + u[1] * m, 1.5) === false;
        if (clear) best = { d, x: x + u[0] * back, z: z + u[1] * back, h: 2, heading: Math.atan2(-u[0], -u[1]), pitch: 2 };
      }
    }
    return best;
  });
  assert.ok(STREET, 'a clear street was found');
  const drag = (from, to, opts = {}) => page.evaluate(async ([from, to, o, STREET]) => {
    if (!o.keep) FullView.setCam(STREET); await new Promise((r) => setTimeout(r, 1200));
    const sc = document.getElementById('scene'), b = sc.getBoundingClientRect(), X = b.left + b.width / 2, Y = b.top + b.height / 2, a = FullView.getCam(), e0 = FullView.eye();
    const ev = (type, p) => sc.dispatchEvent(new PointerEvent(type, { pointerId: 7, isPrimary: true, pointerType: o.type || 'touch', button: 0, clientX: X + p[0], clientY: Y + p[1], bubbles: true }));
    ev('pointerdown', from); for (let i = 1; i <= 10; i++) { ev('pointermove', from.map((v, k) => v + (to[k] - v) * i / 10)); if (o.flick) { const t = performance.now(); while (performance.now() - t < 12); } }
    const e1 = FullView.eye(); if (!o.flick) await new Promise((r) => setTimeout(r, 120)); ev('pointerup', to); await new Promise((r) => setTimeout(r, 1500));
    const c = FullView.getCam(), e2 = FullView.eye(), f = [-Math.sin(a.heading), -Math.cos(a.heading)], ahead = (e) => (e[0] - e0[0]) * f[0] + (e[2] - e0[2]) * f[1];
    return { ahead: ahead(e1), later: ahead(e2), moved: Math.hypot(e1[0] - e0[0], e1[2] - e0[2]), turn: c.heading - a.heading, pitch: c.pitch - a.pitch, h: c.h, street: FullView.isStreet() };
  }, [from, to, opts, STREET]);
  const down = await drag([0, -100], [12, 100]); console.log('drag down', JSON.stringify(down));
  assert.ok(down.street && down.ahead > 5 && Math.abs(down.moved - down.ahead) < 0.5, 'a drag down walks forward');
  assert.ok(Math.abs(down.turn) < 1e-6 && Math.abs(down.pitch) < 1e-6 && down.h === 2, 'straight ahead at eye level, though the thumb drifted');
  assert.ok(Math.abs(down.later - down.ahead) < 0.5, 'and stops when the finger rests before lifting');
  const up = await drag([0, 100], [0, -100], { type: 'mouse' }); assert.ok(up.ahead < -5, 'a mouse drag up walks back: ' + up.ahead);
  const side = await drag([-80, 0], [80, 8]); console.log('drag sideways', JSON.stringify(side));
  assert.ok(side.turn > 0.05 && side.moved < 0.01, 'a sideways drag turns and the eye stays put');
  const flick = await drag([0, -60], [0, 60], { flick: true }); assert.ok(flick.later > flick.ahead + 1, 'a flick keeps walking: ' + JSON.stringify(flick));
  // buildings block the way, however fast: walk at the middle of a building from outside it, and never stand inside or come out behind it
  const wall = await page.evaluate(() => {
    const out = [], back = 2 / Math.tan(4 * Math.PI / 180), eye = () => FullView.eye();
    const list = []; for (const k of ['1_3', '1_4', '2_3', '2_4']) { const ch = FullView._chunk(k); if (ch) for (const b of ch.list) if (b.h > 6 && b.w > 8 && b.d > 8) list.push(b); }
    for (const b of list) { // set off square to one face, 6 m out, where nothing else stands
      const n = [Math.sin(b.ry), Math.cos(b.ry)], sx = b.x + n[0] * (b.d / 2 + 6), sz = b.z + n[1] * (b.d / 2 + 6); if (out.length >= 8) break;
      if ([0, 2, 4, 6].some((m) => FullView._inBuilding(sx - n[0] * m * 0.8, sz - n[1] * m * 0.8, 1))) continue;
      const heading = Math.atan2(n[0], n[1]);
      FullView.setCam({ x: sx - Math.sin(heading) * back, z: sz - Math.cos(heading) * back, h: 2, heading, pitch: 2 });
      FullView.walk(0, FullView.size()[1]); const e = eye(); out.push({ inside: FullView._inBuilding(e[0], e[2], 0.5), past: (e[0] - b.x) * n[0] + (e[2] - b.z) * n[1] < -b.d / 2 && Math.abs((e[0] - b.x) * n[1] - (e[2] - b.z) * n[0]) < b.w / 2, moved: Math.hypot(e[0] - sx, e[2] - sz) });
    }
    return out;
  });
  console.log('walls', JSON.stringify(wall));
  assert.ok(wall.length >= 3, 'buildings were tried'); for (const w of wall) assert.ok(!w.inside && !w.past, 'a building blocks the walk: ' + JSON.stringify(w));
  // zooming in at eye level walks on; the rest of the zoom that landed there does not
  const zoom = await page.evaluate(async (STREET) => {
    const at = () => FullView.eye(), gone = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), rest = () => new Promise((r) => setTimeout(r, 1200));
    FullView.setCam({ ...STREET, h: 3 }); await rest(); FullView.zoomAt(2); const a = at(); for (let i = 0; i < 5; i++) FullView.zoomAt(1.12); const landing = gone(at(), a);
    await rest(); const b = at(); for (let i = 0; i < 5; i++) FullView.zoomAt(1.12); const on = gone(at(), b), h = FullView.getCam().h; FullView.zoomAt(1 / 1.5); return { landing, on, h, up: FullView.getCam().h };
  }, STREET);
  console.log('zoom at eye level', JSON.stringify(zoom));
  assert.ok(zoom.landing < 0.01 && zoom.on > 5 && zoom.h === 2 && zoom.up > 2.5, 'zooming in at eye level walks on, zooming out still rises');
  const keys = await page.evaluate(async (STREET) => {
    FullView.setCam(STREET); await new Promise((r) => setTimeout(r, 1200)); const sc = document.getElementById('scene'), a = FullView.eye(), key = (k) => sc.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    key('ArrowUp'); const b = FullView.eye(), h0 = FullView.getCam().heading; key('ArrowLeft'); return { fwd: Math.hypot(b[0] - a[0], b[2] - a[2]), turn: FullView.getCam().heading - h0 };
  }, STREET);
  assert.ok(keys.fwd > 1 && keys.turn > 0.01, 'the arrow keys walk and turn: ' + JSON.stringify(keys));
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
  assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors');
  console.log('move-rules: ok');
  await browser.close(); srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
