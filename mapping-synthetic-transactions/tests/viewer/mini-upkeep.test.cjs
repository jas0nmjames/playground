// What the Miniature keeps up from frame to frame: how sharp it draws, the trips on the board and their shadows, the zoom at the horizon, and what it
// does after a lost graphics context or a move to a sharper screen. The real page and module, with a stand-in for the WebGL renderer: nothing is drawn.
const assert = require('assert'), fs = require('fs'), path = require('path'); const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
const STAND_IN = `(() => { let pr = 1, w = 1, h = 1; const size = () => { canvas.width = Math.floor(w * pr); canvas.height = Math.floor(h * pr); };
  const R = { domElement: canvas, shadows: 0, shadowMap: {}, info: { render: {}, reset() {} }, capabilities: { getMaxAnisotropy: () => 4 }, setPixelRatio(v) { pr = v; size(); }, getPixelRatio: () => pr, setSize(a, b) { w = a; h = b; size(); },
    setRenderTarget() {}, setClearColor() {}, clear() {}, clearDepth() {}, dispose() {}, forceContextLoss() {},
    render(s) { if (s !== scene) return; s.updateMatrixWorld(); if (R.shadowMap.needsUpdate && !s.overrideMaterial) { R.shadowMap.needsUpdate = false; R.shadows++; const c = agents.filter((a) => a.kind === 'car' || a.kind === 'bus'); R.cast = { cars: c.length, tiny: c.filter((a) => a.obj.scale.x < 0.05).length }; } } }; return R; })()`;
(async () => {
  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); const swap = (a, b) => { assert.ok(html.includes(a), 'the page still has: ' + a.slice(0, 70)); html = html.replace(a, () => b); };
  swap("new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false })", STAND_IN);
  swap('pmrem = new THREE.PMREMGenerator(renderer);', 'pmrem = { n: 0, fromScene() { this.n++; return { texture: new THREE.Texture(), dispose() {} }; } };');
  swap('if (window.App && App.onMiniReady) App.onMiniReady();\n</script>', `window.__m = { get agents() { return agents; }, TRIPS, FADING, glowTiles, tripMin, free, get attrs() { return attrs; }, get renderer() { return renderer; }, get pmrem() { return pmrem; }, get Hh() { return Hh; }, get hover() { return moverHoverId; } };\nif (window.App && App.onMiniReady) App.onMiniReady();\n</script>`);
  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    const { ctx, page, log } = await open(url, browser, { webgl: false, deviceScaleFactor: 2 }), wait = (ms) => page.waitForTimeout(ms);
    await page.route((u) => u.origin + '/' === url && u.pathname === '/', (rt) => rt.fulfill({ body: html, contentType: 'text/html' }));
    await page.goto(url + '?intro=0#view=mini&t=600'); await waitDay(page); await page.waitForFunction(() => window.__m && App.views.mini && H.legs && MVTransit.day() && __m.agents.length, null, { timeout: 120000 });

    // ---- paused: each car's shadow is drawn again until the car has its full size ----
    const cast = async (t) => { await page.evaluate((t) => { const tl = document.getElementById('tl'); tl.value = t; tl.dispatchEvent(new Event('input', { bubbles: true })); }, t); await wait(1500); return page.evaluate(() => __m.renderer.cast); };
    const c0 = await cast(760); assert.ok(c0.cars > 20 && c0.tiny === 0, `paused, no car's shadow is left at its first size: ${c0.tiny} of ${c0.cars}`);

    // ---- a returned graphics context: the sky's light and the shadows are made again ----
    const back = await page.evaluate(async () => { const n = () => [__m.pmrem.n, __m.renderer.shadows], a = n(); document.querySelector('#L-mini canvas.gl').dispatchEvent(new Event('webglcontextrestored')); await new Promise((r) => setTimeout(r, 500)); return [a, n()]; });
    assert.ok(back[1][0] > back[0][0] && back[1][1] > back[0][1], 'drawn again after the context comes back: ' + JSON.stringify(back));

    // ---- a window moved to another screen, at the same size ----
    const cdp = await ctx.newCDPSession(page), ratio = () => page.evaluate(() => __m.renderer.getPixelRatio()), screen = (deviceScaleFactor) => cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor, mobile: false });
    const sharp = await ratio(); await screen(1); await wait(500); assert.strictEqual(await ratio(), 1); await screen(2); await wait(500); assert.strictEqual(await ratio(), sharp, 'as sharp as the screen allows, with no resize'); assert.ok(sharp > 1);

    // ---- arcs: an empty slot says so, or its head stays drawn with reduced motion ----
    const slots = await page.evaluate(() => { const s = __m.attrs.iStyle; return [__m.free.length, __m.free.filter((i) => s.getZ(i) < 0).length]; }); assert.ok(slots[0] > 0); assert.strictEqual(slots[1], slots[0], 'every free slot is marked empty');

    // ---- the zoom: near points are held, points at the horizon don't throw the camera off the board ----
    await page.evaluate(() => MiniView.tilt(-60, true)); await wait(400);
    const zoom = await page.evaluate(() => { const c = App.cam, home = () => { Object.assign(c, H.homeCam(), { zoom: 1 }); MiniView.frame(App.S, 0, 0); }, go = (y) => { home(); const a = [c.x, c.z], g = MiniView.groundAt(300, y); MiniView.zoomAt(1.2, 300, y); const h = MiniView.groundAt(300, y); return { moved: Math.hypot(c.x - a[0], c.z - a[1]), held: Math.hypot(h[0] - g[0], h[1] - g[1]) }; };
      home(); let top = 0; while (!MiniView.groundAt(300, top)) top++; const out = { far: go(top + 2), near: go(Math.round(__m.Hh * 0.7)) }; home(); return out; });
    assert.ok(zoom.far.moved < 1, 'at the horizon the camera stays: ' + zoom.far.moved); assert.ok(zoom.near.held < 0.2 && zoom.near.moved > 0, 'a near point stays under the cursor: ' + JSON.stringify(zoom.near));

    // ---- from here the test draws the frames itself ----
    await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await wait(300);
    // the hover ring goes when the pointer leaves the city
    assert.strictEqual(await page.evaluate(() => { const a = __m.agents.find((a) => a.kind === 'car'); MiniView.setMoverHover(a.rec.record_id); MiniView.frame(App.S, 0, 0); const on = __m.hover; MiniView.setMoverHover(null); MiniView.frame(App.S, 0, 0); return !!on && __m.hover === null; }), true);
    // a trip on the board stays to its end, and a new one starts at the kerb
    const trips = await page.evaluate(() => { const S = App.S, f = (r) => 1 - (r._t - S.t) / __m.tripMin(r), o = { cut: 0, late: 0, born: 0 }; MiniView.reset(); S.t = 720; MiniView.frame(S, 0, 0.016); let prev = new Map(__m.TRIPS);
      for (let i = 1; i <= 180; i++) { S.t = 720 + i / 60; MiniView.frame(S, 0, 0.016); for (const [id, a] of prev) if (!__m.TRIPS.has(id) && f(a.rec) < 0.97) o.cut++; for (const [id, a] of __m.TRIPS) if (!prev.has(id)) { o.born++; if (f(a.rec) > 0.1) o.late++; } prev = new Map(__m.TRIPS); } o.live = __m.TRIPS.size; o.cap = MVMovers.miniCap();
      o.most = 0; for (let i = 0; i < 60; i++) { S.t += 1000 / 60 / 60; MiniView.frame(S, 0, 0.016); o.most = Math.max(o.most, __m.FADING.filter((a) => a.kind === 'car').length); } return o; });
    assert.strictEqual(trips.cut, 0, 'no car or walker vanishes on its way'); assert.ok(trips.born > 50 && trips.late < trips.born * 0.1, `they set out from the start: ${trips.late} of ${trips.born} didn't`); assert.ok(trips.live <= trips.cap && trips.live > trips.cap * 0.9); assert.ok(trips.most <= 20, 'few cars on their way out at once, at 1000×: ' + trips.most);

    // ---- how sharp it draws, by a clock the test sets: `pace` gives each frame's length in seconds from the ratio it is drawn at ----
    const run = (o) => page.evaluate(({ fps, gpu, stall, n, rest }) => { const real = performance.now.bind(performance); window.__T = window.__T || real(); performance.now = () => __T; if (rest) MiniView.rest(); const seen = [];
      const frame = (s) => { __T += s * 1000; MiniView.frame(App.S, 0, Math.min(0.1, s)); const r = __m.renderer.getPixelRatio(); if (seen[seen.length - 1] !== r) seen.push(r); return s; }; let s = 0;
      for (let i = 0; i < n; i++) s = frame(stall === i ? 4 : gpu ? gpu * __m.renderer.getPixelRatio() ** 2 : 1 / fps); performance.now = real; return { seen, s }; }, o);
    const smooth = await run({ fps: 60, n: 600, stall: 300, rest: true }); assert.strictEqual(smooth.seen.length, 1, 'one stall changes nothing: ' + smooth.seen); const top = smooth.seen[0];
    const gains = await run({ gpu: 0.034 / top ** 2, n: 1500, rest: true }); assert.ok(gains.s < 1 / 48 && gains.seen[gains.seen.length - 1] < top, 'where fewer pixels help, it steps down until it is smooth: ' + JSON.stringify(gains));
    const slow = await run({ gpu: 0.3 / top ** 2, n: 200, rest: true }); assert.ok(slow.seen[slow.seen.length - 1] < top, 'at three frames a second as well: ' + JSON.stringify(slow));
    const held = await run({ fps: 30, n: 1500, rest: true }); assert.strictEqual(held.seen.length, 3, 'held to 30 frames a second it tries once: ' + held.seen); assert.strictEqual(held.seen[2], top, 'and goes back to the sharp picture');
    assert.deepStrictEqual((await run({ fps: 30, n: 600, rest: true })).seen, [top], 'for the rest of the visit');
    assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), []); console.log(`mini-upkeep ok: ${trips.born} trips set out, ${trips.live} of ${trips.cap} on the board; ratios ${gains.seen.join(' > ')}, held at 30: ${held.seen.join(' > ')}`);
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
