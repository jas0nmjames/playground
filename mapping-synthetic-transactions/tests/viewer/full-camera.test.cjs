// Full scale's camera and picture, from the bug hunt of late December: a tab pressed on the street lands at the framed height; Back up rises over the
// spot where you stood; every flight ends where it was sent; a turn asked for in the air counts; a gap between two houses doesn't shake; the tilt of a
// link is honored; the canvas is never emptied between frames; and a lost graphics context, a file that didn't come and late weather all heal.
// The city's own code runs with a renderer that draws nothing (stubs/three-nodraw.js), so this takes seconds.
const assert = require('assert'), path = require('path');
const { chromium, serve, open } = require('./helper.cjs');

async function city(browser, url, opts = {}) {
  const { page, log } = await open(url, browser, { webgl: false, throttle: false, ...opts });
  await page.route((u) => u.pathname.endsWith('/three.module.min.js') && !u.search, (rt) => rt.fulfill({ path: path.join(__dirname, 'stubs', 'three-nodraw.js'), contentType: 'application/javascript' }));
  await page.goto(url + '?intro=0'); await page.waitForFunction(() => window.App && window.MVPlan && window.MVDay);
  await page.evaluate(async () => { // Full scale by itself: this test runs its frames, not the page
    await import('./city/fullscale.js'); const F = window.FullView; window.S = { ...App.S, t: 720, view: 'full', playing: false, rm: false, flights: [] };
    window.chunkOf = MVPlan.chunk; window.held = []; MVPlan.chunk = () => new Promise((r) => held.push(r)); // no street detail until a check wants it
    F.mount(document.getElementById('L-full')); await F.load(); await MVPlan.loadAddresses(); F.autoQuality = false; F.setQuality('light');
    window.frames = (n, each) => { for (let i = 0; i < n; i++) { F.frame(S, 1 / 60, 1 / 60); if (each) each(); } };
    window.land = (each) => { for (let i = 0; i < 600 && F.flying(); i++) frames(1, each); return F.getCam(); };
  });
  return { page, log };
}

(async () => {
  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    const { page, log } = await city(browser, url);

    const tabs = await page.evaluate(() => { const F = FullView, out = [];
      for (const pitch of [42, 2, -6]) for (const d of ['D2', 'D3', 'D4', 'D5', 'D6']) { F.setCam({ x: 598, z: 1202, h: pitch === 42 ? 400 : 2, heading: 0, pitch }); frames(1); F.flyTo(F.districtFrame(d)); const c = land(); out.push({ from: pitch, d, h: c.h, pitch: c.pitch }); } return out; });
    for (const t of tabs) assert.ok(Math.abs(t.h - tabs[0].h) < 0.01 && t.h > 100 && Math.abs(t.pitch - 42) < 0.01, 'a district tab lands at the framed view, from the street too: ' + JSON.stringify(t));

    const up = await page.evaluate(() => { const F = FullView; F.setCam({ x: 598, z: 1202, h: 2, heading: 0.4, pitch: 2 }); frames(5); const e0 = F.eye(); let far = 0; F.backUp(); const c = land(() => { const e = F.eye(); far = Math.max(far, Math.hypot(e[0] - e0[0], e[2] - e0[2])); }); return { far, h: c.h, pitch: c.pitch }; });
    assert.ok(up.far < 1 && Math.abs(up.h - 140) < 0.01 && Math.abs(up.pitch - 42) < 0.01, 'Back up rises over where you stood: ' + JSON.stringify(up));

    const ends = await page.evaluate(() => { const F = FullView, out = [], from = { high: { x: 0, z: 0, h: 900, heading: 0.2, pitch: 42 }, street: { x: 598, z: 1202, h: 2, heading: 1, pitch: 2 }, opening: { x: 620, z: 1330, h: 60, heading: 0.35, pitch: 11 } };
      for (const [n, f] of Object.entries(from)) for (const to of [{ x: 2000, z: 900, h: 420 }, { x: 3100, z: -900, h: 260, heading: 5 }, { x: 1500, z: 2100, h: 500, heading: 2, pitch: 38 }, { x: 598, z: 1202, h: 70, heading: 0.5, pitch: 24 }, F.firstFrame(0, 0)]) {
        F.setCam(f); frames(2); F.flyTo(to); const c = land(), wrap = (a) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); out.push({ n, to, off: Math.hypot(c.x - to.x, c.z - to.z) + Math.abs(c.h - to.h), turn: wrap(c.heading - (to.heading ?? f.heading)), tilt: Math.abs(c.pitch - (to.pitch ?? 42 * (n !== 'opening') + 11 * (n === 'opening'))) }); }
      return out; });
    for (const e of ends) assert.ok(e.off < 0.01 && e.turn < 1e-6 && e.tilt < 0.01, 'a flight ends where it was sent, with its tilt: ' + JSON.stringify(e));

    const air = await page.evaluate(() => { const F = FullView, go = (fn) => { F.setCam({ x: 598, z: 1202, h: 400, heading: 1.2, pitch: 42 }); frames(2); F.flyTo({ x: 2000, z: 3000, h: 400 }); frames(24); let step = 0, h = F.getCam().heading; fn(); const c = land(() => { const g = F.getCam().heading; step = Math.max(step, Math.abs(g - h)); h = g; }); return { heading: c.heading, step, x: c.x }; };
      return { north: go(() => F.northUp()), turned: go(() => { for (let i = 0; i < 6; i++) F.turn(Math.PI / 12); }), fingers: go(() => { for (let i = 0; i < 6; i++) F.turn(Math.PI / 12, true); }) }; });
    assert.ok(Math.abs(air.north.heading) < 1e-6 && Math.abs(air.turned.heading - 1.2 - Math.PI / 2) < 1e-6 && Math.abs(air.fingers.heading - 1.2 - Math.PI / 2) < 1e-6 && Math.abs(air.north.x - 2000) < 0.01, 'North up, Q and E, and two fingers count during a flight: ' + JSON.stringify(air));
    assert.ok(air.north.step < 0.25 && air.turned.step < 0.25, 'and the view turns there without a jump');

    const link = await page.evaluate(() => { const F = FullView, set = (c) => { F.setCam({ x: 0, z: 0, h: 900, heading: 0, pitch: 42 }); frames(5); F.setCam(c); frames(30); return F.getCam().pitch; }; return [set({ x: 620, z: 1330, h: 60, heading: 0.35, pitch: 11 }), set({ x: 598, z: 1202, h: 5, heading: 1, pitch: 0 }), set({ x: 620, z: 1330, h: 60, heading: 0.35 }), set({ x: 598, z: 1202, h: 2, heading: 1 })]; });
    assert.deepStrictEqual(link.map(Math.round), [11, 0, 42, 2], "a link's tilt is honored above and on the street, and a link with none looks as it did");

    const gap = await page.evaluate(() => { const F = FullView, back = 2 / Math.tan((4 * Math.PI) / 180), heading = 0.7; F.setCam({ x: -151.2 - Math.sin(heading) * back, z: 663.7 - Math.cos(heading) * back, h: 2, heading, pitch: 2 }); frames(3); let e = F.eye(), most = 0; frames(60, () => { const g = F.eye(); most = Math.max(most, Math.hypot(g[0] - e[0], g[2] - e[2])); e = g; }); const at = F.eye(); F.walk(0, 200); frames(3); const w = F.eye(); return { most, inside: F._inBuilding(e[0], e[2], 0), tight: F._inBuilding(e[0], e[2], 0.85), walked: Math.hypot(w[0] - at[0], w[2] - at[2]) }; });
    assert.ok(gap.tight && gap.most < 1e-6 && gap.inside === false, 'in a gap too narrow to stand in, the picture stands still: ' + JSON.stringify(gap));

    const sharp = await page.evaluate(async () => { const F = FullView, cv = document.querySelector('#L-full canvas'), L = document.getElementById('L-full'); F.setQuality('balanced'); frames(1); const w0 = cv.width; L.style.right = '200px'; await new Promise((r) => setTimeout(r, 300)); const held = cv.width; frames(1); const w1 = cv.width; L.style.right = '';
      await new Promise((r) => setTimeout(r, 300)); Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true }); frames(1); const pr = F.pr(); delete window.devicePixelRatio; frames(1); return { w0, held, w1, pr, after: F.pr() }; });
    assert.ok(sharp.w1 < sharp.w0 && sharp.held === sharp.w0, 'a new size waits for the frame that draws it, so the city never blinks: ' + JSON.stringify(sharp));
    assert.ok(sharp.pr === 1.5 && sharp.after === 1, 'and a sharper screen is noticed: ' + JSON.stringify(sharp));

    const noon = await page.evaluate(() => { const F = FullView; F.setCam({ x: 598, z: 1202, h: 250, heading: 0, pitch: 42 }); S.t = 700; frames(2); let last = S.t, wait = 0, n = __drawn.shadows; for (; S.t < 820; S.t += 0.1) { frames(1); if (__drawn.shadows > n) { wait = Math.max(wait, S.t - last); last = S.t; n = __drawn.shadows; } } S.t = 720; return wait; });
    assert.ok(noon < 6, 'the shadows follow the sun round noon: longest wait ' + noon.toFixed(1) + ' minutes');

    // a street whose file didn't come is asked for again; the day's snow can come in after the city is built
    const heal = await page.evaluate(async () => { const F = FullView, asked = new Map(); let down = true; const real = setTimeout; window.setTimeout = (f, ms, ...a) => real(f, ms === 10000 ? 50 : ms, ...a); // the ten seconds between tries
      MVPlan.chunk = (x, z) => { const k = x + '_' + z; asked.set(k, (asked.get(k) || 0) + 1); return down ? Promise.resolve([]) : chunkOf(x, z); };
      held.splice(0).forEach((r) => r([]));
      F.setCam({ x: 598, z: 1202, h: 200, heading: 0, pitch: 42 }); for (let i = 0; i < 12; i++) { frames(1); await new Promise((r) => real(r, 40)); } const none = F._state().chunks, tries = Math.max(...asked.values()); down = false;
      for (let i = 0; i < 100 && F._state().detail.length < 4; i++) { frames(1); await new Promise((r) => real(r, 40)); } window.setTimeout = real; const back = F._state().detail.length;
      const flakes = () => __drawn.scene.children.some((m) => m.userData.layer === 'snowfall'), before = flakes(); MVDay.D.snow = 1; frames(1); return { none, tries, back, before, snow: flakes() }; });
    assert.ok(heal.none === 0 && heal.tries >= 2 && heal.tries < 12 && heal.back >= 4, 'a street that failed to load is tried again, after a pause: ' + JSON.stringify(heal));
    assert.ok(!heal.before && heal.snow, 'the snow falls once the weather is known');

    // a slot that holds no record is hidden by its stop, which reduced motion reads, and not only by its age, which it doesn't
    const slots = await page.evaluate(() => { const all = () => { const m = __drawn.scene.children.find((q) => q.geometry && q.geometry.attributes.iStyle && q.geometry.attributes.iRec), a = m.geometry.attributes.iStyle; let shown = 0; for (let i = 0; i < a.count; i++) if (a.getZ(i) >= 0) shown++; return shown; };
      const site = [...MVPlan.addr.bld.keys()], rec = () => ({ amount_gross: 20, _t: 719, _e: 1 }); const ends = MVPlan.recordEnds; MVPlan.recordEnds = () => ({ a: [0, 0], b: [500, 300] });
      const F = (id) => ({ id, rec: rec(), kind: 'purchase', born: 0, dur: 1, stop: 1, steady: false }), out = [all()]; S.flights = [F('a'), F('b')]; frames(1); out.push(all()); S.flights = []; frames(1); out.push(all()); S.flights = [F('c')]; frames(1); FullView.reset(); out.push(all()); S.flights = []; MVPlan.recordEnds = ends; return out; });
    assert.deepStrictEqual(slots, [0, 2, 0, 0], 'the path of a record that is over is gone with reduced motion on');
    assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors'); await page.context().close();

    // a phone keeps no copy of its streets, so after a lost graphics context they are built again; the sky's light and the shadows are drawn again
    for (const [name, opts] of [['phone', { width: 390, height: 700, isMobile: true, hasTouch: true }], ['computer', {}]]) {
      const { page: p, log: l } = await city(browser, url, opts);
      const r = await p.evaluate(async () => { const F = FullView, tick = async (n) => { for (let i = 0; i < n; i++) { frames(1); await new Promise((r) => setTimeout(r, 4)); } }; MVPlan.chunk = chunkOf; held.splice(0).forEach((r) => r([])); F.setQuality('balanced'); F.setCam({ x: 598, z: 1202, h: 120, heading: 0, pitch: 42 });
        for (let i = 0; i < 60 && (F._state().pending || F._state().detail.length < 9); i++) await tick(10); await tick(20); const streets = F._state().detail.sort().join(), empty = () => { let n = 0; __drawn.scene.traverse((m) => { if (m.isMesh && /^detail/.test(m.userData.layer || '') && !m.geometry.index.array) n++; }); return n; };
        const lean = empty(), sky = __drawn.sky, sh = __drawn.shadows; __drawn.renderer.sent = new WeakSet(); document.querySelector('#L-full canvas').dispatchEvent(new Event('webglcontextrestored')); const left = empty(); frames(1); const drawn = [__drawn.sky - sky, __drawn.shadows - sh];
        for (let i = 0; i < 60 && F._state().detail.length < streets.split(',').length; i++) await tick(5); return { lean, left, drawn, same: F._state().detail.sort().join() === streets, n: streets.split(',').length }; });
      assert.ok(name === 'phone' ? r.lean > 0 : r.lean === 0, name + ': ' + JSON.stringify(r)); assert.ok(r.left === 0 && r.same && r.n >= 9 && r.drawn[0] === 1 && r.drawn[1] === 1, name + ': the city comes back whole after a lost graphics context: ' + JSON.stringify(r));
      assert.deepStrictEqual(l.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors on the ' + name); await p.context().close();
    }
    console.log('full-camera: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
