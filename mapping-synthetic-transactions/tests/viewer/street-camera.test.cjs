// Street level (decision 3.67): Full scale's camera comes down to about 2 m, toward the spot under the cursor, with the pitch easing toward the horizon; it never passes through a
// building or the ground; a Back up button (44 px, named), the B key, scroll-out and pinch-out bring it back; pinch-in and the wheel go down;
// reduced motion cuts instead of flying. Software WebGL: nothing here times a frame.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');

async function loadFull(page) {
  await page.goto(page.__url + '?intro=0', { timeout: 180000 }); await waitDay(page);
  await page.evaluate(async () => {
    await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; const shown = App.setView('full');
    await v.load(); await shown; /* the switch ends with a flight to its first view, once the addresses are in: a camera set before that is flown away from */ v.autoQuality = false; App.setPlaying(false); App.seek(720); v.setQuality('light');
  });
}
const wait = (page, f, arg, ms = 120000) => page.waitForFunction(f, arg, { timeout: ms, polling: 500 });
const cam = (page) => page.evaluate(() => ({ ...FullView.getCam(), eye: FullView.eye() }));

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    // ---- desktop: mouse wheel, collision, ground, the button, the key ----
    const { page, log } = await open(url, browser, { width: 1440, height: 900 }); page.__url = url;
    await loadFull(page);
    // a Downtown shop street (East College Hill Avenue), as the fidelity tests use
    await page.evaluate(() => FullView.setCam({ x: 598, z: 1202, h: 90, heading: 0, pitch: 40 }));
    await wait(page, () => FullView._state().chunks >= 9 && !!FullView._chunk(Math.floor(598 / 300) + '_' + Math.floor(1202 / 300)));
    const box = await page.evaluate(() => { const b = document.getElementById('scene').getBoundingClientRect(); return [b.left + b.width * 0.4, b.top + b.height * 0.5]; });
    await page.mouse.move(box[0], box[1]);
    for (let i = 0; i < 40 && (await cam(page)).h > 2.01; i++) { await page.mouse.wheel(0, -300); await page.waitForTimeout(150); }
    await page.waitForTimeout(3000);
    let c = await cam(page); console.log('descended', JSON.stringify({ h: c.h, pitch: c.pitch, eyeY: c.eye[1] }));
    assert.ok(c.h >= 2 - 1e-9 && c.h < 2.05, 'the wheel takes the camera down to about 2 m: ' + c.h);
    assert.ok(c.pitch < 12, 'the pitch eased toward the horizon: ' + c.pitch);
    assert.ok(Math.abs(c.eye[1] - 2) < 0.01, 'the eye is 2 m up');
    // glide in (Jason's pick A, Dec 23): below 40 m the eye keeps heading for the spot under the cursor and lands just short of it. The cursor
    // sits a little left of the screen's middle, over the look point (598, 1202); dropping straight down at 40 m left the eye about 48 m short
    { const d = Math.hypot(c.eye[0] - 598, c.eye[2] - 1202); assert.ok(d < 25, 'the eye landed near the spot it was zoomed toward: ' + d.toFixed(1) + ' m'); }
    // the same with a pause between steps, longer than the 1.5 s that ends a burst: the spot is kept while only the zoom moves the camera
    { const d = await page.evaluate(async ([px, py]) => {
        FullView.setCam({ x: 598, z: 1202, h: 90, heading: 0, pitch: 40 }); await new Promise((r) => setTimeout(r, 1700));
        for (let i = 0; i < 20 && FullView.getCam().h > 2.01; i++) { FullView.zoomAt(1.6, px, py); await new Promise((r) => setTimeout(r, 1700)); }
        const e = FullView.eye(); return Math.hypot(e[0] - 598, e[2] - 1202); }, [576, 378]);
      assert.ok(d < 25, 'pausing between zoom steps still lands near the spot: ' + d.toFixed(1) + ' m'); }
    const rise = await page.$('#rise'); assert.ok(rise && await rise.isVisible(), 'Back up shows at street level');
    const bb = await rise.boundingBox(); assert.ok(bb.height >= 44 && bb.width >= 44, 'a 44 px target ' + JSON.stringify(bb));
    assert.ok(/Back up/.test(await rise.innerText()) && !(await rise.getAttribute('tabindex')), 'named by its text, reachable by keyboard');

    // below the ground is not allowed
    await page.evaluate(() => FullView.setCam({ h: -5 })); assert.ok((await cam(page)).h >= 2 && (await cam(page)).eye[1] >= 1.99, 'never below the ground');
    await page.evaluate(() => FullView.flyTo({ h: 0.1 }, { instant: true })); assert.ok((await cam(page)).eye[1] >= 1.99, 'flights stop at the ground too');

    // collision: put the eye inside a building, and it is pushed out to the margin, whichever the building and heading
    const col = await page.evaluate(async () => {
      const out = [], keys = FullView._state().chunks;
      const list = []; for (const k of ['1_3', '1_4', '2_3', '2_4', '0_4']) { const ch = FullView._chunk(k); if (ch) for (const b of ch.list) if (b.h > 6 && b.w > 8 && b.d > 8) list.push(b); }
      for (const b of list.slice(0, 40).filter((_, i) => i % 5 === 0)) {
        for (const heading of [0, 2.2]) {
          const back = 2 / Math.tan(4 * Math.PI / 180);
          FullView.setCam({ x: b.x - Math.sin(heading) * back, z: b.z - Math.cos(heading) * back, h: 2, heading, pitch: 2 });
          await new Promise((r) => setTimeout(r, 1200));
          const e = FullView.eye(), dx = e[0] - b.x, dz = e[2] - b.z, cs = Math.cos(b.ry), sn = Math.sin(b.ry), u = dx * cs - dz * sn, v = dx * sn + dz * cs;
          out.push({ id: b.building_id, w: b.w, d: b.d, h: b.h, u, v, outside: Math.abs(u) >= b.w / 2 + 0.85 || Math.abs(v) >= b.d / 2 + 0.85 });
        }
      }
      return out;
    });
    assert.ok(col.length >= 4, 'buildings were tried: ' + col.length);
    for (const q of col) assert.ok(q.outside, 'the eye is outside the footprint of ' + JSON.stringify(q));

    // Back up: the button, then the B key, then district tabs
    await page.evaluate(() => FullView.setCam({ x: 598, z: 1202, h: 2, heading: 0, pitch: 2 }));
    await page.waitForTimeout(1500);
    const eye0 = (await cam(page)).eye;
    await page.click('#rise');
    await wait(page, () => FullView.getCam().h > 100 && !FullView._state().fly, null, 60000).catch(() => {});
    await page.waitForTimeout(2500);
    c = await cam(page); console.log('after Back up', JSON.stringify({ h: c.h, pitch: c.pitch }));
    assert.ok(c.h >= 100 && c.pitch > 30, 'Back up rises to the city view: ' + JSON.stringify({ h: c.h, pitch: c.pitch }));
    assert.ok(Math.hypot(c.eye[0] - eye0[0], c.eye[2] - eye0[2]) < 40, 'over where the camera stood');
    await page.waitForTimeout(600); assert.ok(!(await rise.isVisible()), 'and the button goes');
    await page.evaluate(() => { FullView.setCam({ h: 2, pitch: 2 }); document.getElementById('scene').focus(); });
    await page.waitForTimeout(1200); assert.ok(await rise.isVisible(), 'the button is back at street level');
    await page.keyboard.press('b'); await page.waitForTimeout(500);
    await wait(page, () => FullView.getCam().h > 100, null, 60000);
    await page.evaluate(() => FullView.setCam({ h: 2, pitch: 2 })); await page.waitForTimeout(1200);
    await page.evaluate(() => { const fly = FullView.flyTo; FullView.flyTo = (...a) => { FullView.flyTo = fly; return (window.__landed = fly(...a)); }; });
    await page.keyboard.press('3'); await wait(page, () => !!window.__landed, null, 60000); await page.evaluate(() => window.__landed); // read once it has landed: on the way it always passes 100 m
    c = await cam(page); assert.ok(c.h > 100 && c.pitch > 30, 'the district keys still fly to the framed view: ' + JSON.stringify({ h: c.h, pitch: c.pitch }));
    // wheel out from the street
    await page.evaluate(() => FullView.setCam({ h: 2, pitch: 2 })); await page.mouse.move(box[0], box[1]);
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 400); await page.waitForTimeout(100); }
    assert.ok((await cam(page)).h > 4, 'scrolling out rises');
    // a trackpad: two fingers swiping pan, a pinch (ctrlKey) zooms, a mouse notch still zooms (Jason, Dec 17)
    const wheel = (list) => page.evaluate(async (list) => {
      FullView.setCam({ x: 598, z: 1202, h: 300, heading: 0, pitch: 42 }); await new Promise((r) => setTimeout(r, 400));
      const sc = document.getElementById('scene'), b = sc.getBoundingClientRect(), a = FullView.getCam();
      for (const w of list) { sc.dispatchEvent(new WheelEvent('wheel', { ...w, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, bubbles: true, cancelable: true })); await new Promise((r) => setTimeout(r, 16)); }
      const c = FullView.getCam(); return { moved: Math.hypot(c.x - a.x, c.z - a.z), zoom: c.h / a.h };
    }, list);
    const swipe = await wheel(Array.from({ length: 12 }, () => ({ deltaY: 6, deltaX: 0 })));
    assert.ok(swipe.moved > 5 && Math.abs(swipe.zoom - 1) < 1e-6, 'a trackpad swipe pans and does not zoom: ' + JSON.stringify(swipe));
    const sideways = await wheel(Array.from({ length: 12 }, () => ({ deltaX: 8, deltaY: 1 })));
    assert.ok(sideways.moved > 5 && Math.abs(sideways.zoom - 1) < 1e-6, 'and sideways too: ' + JSON.stringify(sideways));
    const tpinch = await wheel(Array.from({ length: 12 }, () => ({ deltaY: -4, ctrlKey: true })));
    assert.ok(tpinch.zoom < 0.9, 'a trackpad pinch zooms in: ' + JSON.stringify(tpinch));
    const notch = await wheel([{ deltaY: 100 }]); assert.ok(notch.zoom > 1.05, 'a mouse notch zooms out: ' + JSON.stringify(notch));
    const safari = await wheel([{ deltaY: -4.000244140625 }]); assert.ok(safari.zoom < 0.95, "Safari's mouse step zooms in: " + JSON.stringify(safari));
    // URL hash carries a low h
    await page.evaluate(() => { FullView.setCam({ h: 5, pitch: 3 }); App.writeHash(); });
    assert.ok(/cam=[^&]*,5,/.test(await page.evaluate(() => location.hash)), 'the address bar carries the street height');
    assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors on desktop');

    // ---- phone: pinch, no horizontal scroll ----
    const ph = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true }); ph.page.__url = url;
    await loadFull(ph.page);
    await ph.page.evaluate(() => FullView.setCam({ x: 598, z: 1202, h: 60, heading: 0, pitch: 40 }));
    await wait(ph.page, () => FullView._state().chunks >= 9);
    const pinch = (spread0, spread1) => ph.page.evaluate(async ([s0, s1]) => {
      const sc = document.getElementById('scene'), b = sc.getBoundingClientRect(), X = b.left + b.width / 2, Y = b.top + b.height * 0.55;
      const ev = (type, id, x, y, primary) => sc.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: primary, clientX: X + x, clientY: Y + y, bubbles: true, button: 0 }));
      const tick = () => new Promise((res) => setTimeout(res, 40));
      ev('pointerdown', 41, -s0, 0, true); ev('pointerdown', 42, s0, 0, false); await tick();
      for (let k = 1; k <= 10; k++) { const s = s0 + (s1 - s0) * (k / 10); ev('pointermove', 41, -s, 0, true); ev('pointermove', 42, s, 0, false); await tick(); }
      ev('pointerup', 42, s1, 0, false); ev('pointerup', 41, -s1, 0, true); await tick();
      return FullView.getCam().h;
    }, [spread0, spread1]);
    let h = await pinch(20, 120); // fingers apart 6x: the camera goes down
    assert.ok(h < 40, 'pinching in (fingers apart) takes the camera below 40 m: ' + h);
    h = await pinch(20, 120); assert.ok(h < 12, 'and further: ' + h);
    await ph.page.waitForTimeout(1500); assert.ok(await ph.page.isVisible('#rise'), 'Back up shows on the phone');
    const pb = await (await ph.page.$('#rise')).boundingBox(); assert.ok(pb.height >= 44 && pb.x + pb.width <= 390 && pb.x >= 0, 'the control fits at 390 px ' + JSON.stringify(pb));
    assert.ok(!(await ph.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), 'no horizontal scroll at 390 px');
    const h2 = await pinch(120, 20); assert.ok(h2 > h * 1.5, 'pinching out rises: ' + h + ' to ' + h2);
    // two fingers at street level turn and tilt about the eye: the eye stays put (an orbit about the far look-at point swung it along the street)
    const gesture = (a0, a1, b0, b1) => ph.page.evaluate(async ([a0, a1, b0, b1]) => {
      const sc = document.getElementById('scene'), r = sc.getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height * 0.55;
      const ev = (type, id, p, primary) => sc.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: primary, clientX: X + p[0], clientY: Y + p[1], bubbles: true, button: 0 }));
      const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], tick = () => new Promise((res) => setTimeout(res, 40));
      ev('pointerdown', 51, a0, true); ev('pointerdown', 52, b0, false); await tick();
      for (let k = 1; k <= 10; k++) { ev('pointermove', 51, lerp(a0, a1, k / 10), true); ev('pointermove', 52, lerp(b0, b1, k / 10), false); await tick(); }
      ev('pointerup', 52, b1, false); ev('pointerup', 51, a1, true); await new Promise((res) => setTimeout(res, 600));
    }, [a0, a1, b0, b1]);
    const eyeMove = async (fn) => { const e0 = await ph.page.evaluate(() => FullView.eye()); await fn(); const e1 = await ph.page.evaluate(() => FullView.eye()); return Math.hypot(e1[0] - e0[0], e1[2] - e0[2]); };
    // stand clear of the walls: the old spot was wedged between two buildings, and their push, not the turn, moved the eye on some runs
    assert.ok(await ph.page.evaluate(() => { const back = 3 / Math.tan(4 * Math.PI / 180); for (let k = 0; k < 60; k++) for (const x of [598 + k, 598 - k]) if (FullView._inBuilding(x, 1202 + back, 3) === false) { FullView.setCam({ x, z: 1202, h: 3, heading: 0, pitch: 3 }); return true; } return false; }), 'a clear spot was found');
    await ph.page.waitForTimeout(800);
    const twist = await eyeMove(() => gesture([-60, 0], [-42, -42], [60, 0], [42, 42])); // fingers turn 45 degrees, same spread
    assert.ok(twist < 1, 'a two-finger turn at street level keeps the eye in place: moved ' + twist.toFixed(2) + ' m');
    const p0 = await ph.page.evaluate(() => FullView.angle().pitch);
    const lift = await eyeMove(() => gesture([-60, 0], [-60, 80], [60, 0], [60, 80])); // both fingers down 80 px: tilt
    const p1 = await ph.page.evaluate(() => FullView.angle().pitch);
    assert.ok(Math.abs(p1 - p0) > 5, 'a two-finger drag tilts: ' + p0 + ' to ' + p1);
    assert.ok(lift < 1, 'and keeps the eye in place: moved ' + lift.toFixed(2) + ' m');
    // above 40 m a two-finger drag tilts round the point looked at and keeps the camera's distance: it must not read as a zoom (Jason, Dec 17)
    const dist = () => ph.page.evaluate(() => { const c = FullView.getCam(), e = FullView.eye(); return { d: Math.hypot(e[0] - c.x, e[1], e[2] - c.z), x: c.x, z: c.z, pitch: FullView.angle().pitch, h: c.h }; });
    for (const [dy, label] of [[90, 'down'], [-90, 'up']]) {
      await ph.page.evaluate(() => FullView.setCam({ x: 598, z: 1202, h: 300, heading: 0, pitch: 42 })); await ph.page.waitForTimeout(800);
      const a = await dist();
      await gesture([-60, 0], [-60, dy], [60, 0], [60, dy]);
      const b = await dist(); console.log('two-finger drag ' + label, JSON.stringify({ a, b }));
      assert.ok(Math.abs(b.pitch - a.pitch) > 5, 'a two-finger drag ' + label + ' tilts: ' + a.pitch + ' to ' + b.pitch);
      assert.ok(Math.abs(b.d / a.d - 1) < 0.02, 'and keeps the camera distance (no zoom): ' + a.d.toFixed(1) + ' to ' + b.d.toFixed(1));
      assert.ok(Math.hypot(b.x - a.x, b.z - a.z) < 1, 'and the point looked at stays put');
    }
    { // real fingers drift apart a little as they drag: under 6% of spread is not a pinch
      await ph.page.evaluate(() => FullView.setCam({ x: 598, z: 1202, h: 300, heading: 0, pitch: 42 })); await ph.page.waitForTimeout(800);
      const a = await dist(); await gesture([-60, 0], [-63, 90], [60, 0], [63, 90]); const b = await dist();
      assert.ok(Math.abs(b.d / a.d - 1) < 0.02 && Math.hypot(b.x - a.x, b.z - a.z) < 1, 'a drag whose fingers drift 5% apart neither zooms nor drifts: ' + JSON.stringify({ a, b }));
    }
    assert.deepStrictEqual(ph.log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors on the phone');

    // ---- reduced motion: a cut, not a flight ----
    const rm = await open(url, browser, { width: 1440, height: 900, reducedMotion: 'reduce' }); rm.page.__url = url;
    await loadFull(rm.page);
    assert.ok(await rm.page.evaluate(() => App.S.rm), 'reduced motion is on');
    await rm.page.evaluate(() => FullView.setCam({ x: 598, z: 1202, h: 2, heading: 0, pitch: 2 }));
    await rm.page.waitForTimeout(1500);
    const cut = await rm.page.evaluate(async () => { const p = FullView.backUp(); const h0 = FullView.getCam().h; await p; return { h0, fly: FullView._state().fly, h: FullView.getCam().h }; });
    assert.ok(cut.h0 >= 100 && !cut.fly, 'Back up cuts at once under reduced motion: ' + JSON.stringify(cut));
    assert.deepStrictEqual(rm.log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors under reduced motion');
    console.log('street-camera: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
