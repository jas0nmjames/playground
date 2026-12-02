// Wave 3a with the real modules together: the shell, Full scale (city/fullscale.js) and the map sheet (city/mapsheet.js).
// The builders' own tests ran each part against stubs; this one checks the joins. MV_SHOTS=1 also takes screenshots.
const assert = require('assert');
const fs = require('fs'), path = require('path');
const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
const SHOTS = process.env.MV_SHOTS ? path.join(ROOT, 'screenshots', 'wave3a') : null;
const shot = async (page, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 180000 }); } };
// a control's crop, with some city around it (element screenshots wait for stable frames, which software WebGL rarely gives)
const crop = async (page, sel, name, pad = 24) => {
  if (!SHOTS) return;
  const r = await page.evaluate((sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, W: innerWidth, H: innerHeight }; }, sel);
  const x = Math.max(0, r.x - pad), y = Math.max(0, r.y - pad);
  await page.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 180000, clip: { x, y, width: Math.min(r.W - x, r.w + 2 * pad), height: Math.min(r.H - y, r.h + 2 * pad) } });
};
const fullReqs = (log) => log.requests.filter((u) => /city\/fullscale\.js|city\/fs-|data\/plan\/v1\/chunks\//.test(u));
const step = (s) => console.log('· ' + s);
// MV_FROM=phone (or view-map, no-webgl) starts at that block, for reruns; the full run does all four
const ORDER = ['desktop', 'view-map', 'phone', 'no-webgl'], FROM = Math.max(0, ORDER.indexOf(process.env.MV_FROM || 'desktop'));
const want = (b) => ORDER.indexOf(b) >= FROM;
// clicks go through the DOM: Playwright's own clicks wait for stable frames, which software WebGL rarely gives

async function waitFull(page) {
  await page.waitForFunction(() => App.S.view === 'full' && App.views.full && App.views.full.ready !== false, null, { timeout: 240000, polling: 500 });
  await page.evaluate(() => App.views.full.load());
}
const noHScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  const errors = [];
  try {
    // ---------- desktop: Miniature first, then Full scale ----------
    if (want('desktop')) {
      const { page, log } = await open(url, browser, { width: 1440, height: 900 });
      await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page);
      step('first load');
      assert.deepStrictEqual(fullReqs(log), [], 'a plain first load downloads nothing of Full scale');
      assert.ok(!log.requests.some((u) => /county\.json/.test(u)), 'nor the county');
      // one map control in the Miniature: a plain button, no live thumbnail
      let ctl = await page.evaluate(() => { const c = document.getElementById('mapctl'); return { buttons: c.querySelectorAll('button').length, canvases: c.querySelectorAll('canvas').length, all: document.querySelectorAll('.mapctl button, .mapctl canvas').length }; });
      assert.ok(ctl.buttons === 1 && ctl.canvases === 0, 'Miniature: one map button, no minimap ' + JSON.stringify(ctl));
      await crop(page, '#mapctl', 'map-button-mini-1440');
      // Fly here in the Miniature aims at the representative building and rings it
      const fly = await page.evaluate(async () => {
        await MVPlan.loadAddresses();
        const id = 'H00001', b = MVPlan.partySite(id).b, o = MiniView.ring; let ring = null;
        MiniView.ring = (a) => { ring = a; return o.call(MiniView, a); };
        await App.flyToPlace({ building: b }, { view: 'mini' }); await new Promise((r) => setTimeout(r, 1500));
        MiniView.ring = o;
        const v3 = MVPlan.miniBuildingOf(H.party.get(id));
        return { ring, anchor: v3.anchor, cam: [App.cam.x, App.cam.z], view: App.S.view };
      });
      assert.strictEqual(fly.view, 'mini', 'Fly here keeps the Miniature');
      assert.deepStrictEqual(fly.ring, fly.anchor, 'the ring is on the representative building');
      assert.ok(Math.hypot(fly.cam[0] - fly.anchor[0], fly.cam[1] - fly.anchor[2]) < 0.6, 'the camera aims at it ' + JSON.stringify(fly));
      assert.deepStrictEqual(fullReqs(log), [], 'still nothing of Full scale');
      step('fly here in the Miniature');
      // the full sheet over the Miniature: failures counted like the cities, Esc returns focus to the button
      await page.evaluate(() => { App.Sheet.stack.length && App.Sheet.close(true); App.setPlaying(true); });
      await page.evaluate((sel) => document.querySelector(sel).click(), '#mapctl button');
      await page.waitForFunction(() => MapSheet.isOpen() && MapSheet.stats().paths > 0, null, { timeout: 240000, polling: 500 });
      await page.waitForTimeout(2000);
      const c1 = await page.evaluate(() => ({ sheet: MapSheet.stats().failures, total: H.cum.fails[App.S.idx], mini: [...App.S.pins.values()].reduce((a, p) => a + p.recs.length, 0) }));
      assert.ok(Math.abs(c1.sheet - c1.total) <= 2 && c1.mini === c1.total, 'failures: sheet = Miniature = all ' + JSON.stringify(c1));
      await shot(page, 'sheet-over-mini-1440');
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      if (await page.evaluate(() => MapSheet.isOpen())) { await page.keyboard.press('Escape'); await page.waitForTimeout(400); }
      const back = await page.evaluate(() => ({ open: MapSheet.isOpen(), focus: document.activeElement && document.activeElement.closest('#mapctl') !== null }));
      assert.ok(!back.open && back.focus, 'Esc closes the sheet and focus returns to the map button ' + JSON.stringify(back));
      step('sheet over the Miniature');

      // switch to Full scale (M), with a household selected: the switch keeps it
      await page.evaluate(() => App.setPlaying(false));
      await page.focus('#scene'); await page.keyboard.press('m');
      await waitFull(page);
      assert.ok(fullReqs(log).length > 0, 'Full scale loads on the first switch');
      ctl = await page.evaluate(() => { const c = document.getElementById('mapctl'); return { canvases: c.querySelectorAll('canvas').length, buttons: [...c.querySelectorAll('button')].filter((b) => b.offsetParent).length, others: document.querySelectorAll('#scene-right .mapctl, .scene-ctrls .mapctl').length, name: (c.querySelector('button') || {}).getAttribute && c.querySelector('button').getAttribute('aria-label') }; });
      assert.ok(ctl.canvases >= 1, 'Full scale on desktop: the live minimap ' + JSON.stringify(ctl));
      assert.ok(/^Map: you(’|')re in /.test(ctl.name || ''), 'minimap name says where you are ' + JSON.stringify(ctl));
      await page.evaluate(() => App.views.full.flyTo({ x: 0, z: 2600, h: 900 }, { instant: true })); await page.waitForTimeout(4000);
      await crop(page, '#mapctl', 'minimap-thumb-1440');
      const c2 = await page.evaluate(() => { MVPlan.syncPins(App.S); return { plan: MVPlan.failureTotal(), total: H.cum.fails[App.S.idx] }; });
      assert.strictEqual(c2.plan, c2.total, 'failures: Full scale = all');
      step('switch to Full scale');
      // a place's details in Full scale
      const place = await page.evaluate(async () => { const b = MVPlan.partySite('O0001').b; await App.openPlace(b); await new Promise((r) => setTimeout(r, 800)); return { b, text: document.getElementById('sheet-body').innerText }; });
      assert.ok(/Open in systems lens/.test(place.text) && /Open in data explorer/.test(place.text), 'place details carry the two rows');
      await shot(page, 'place-details-full-1440');
      // hash round trip: view, minute, camera, place
      await page.evaluate(() => App.writeHash()); await page.waitForTimeout(300);
      const href = await page.evaluate(() => location.href), before = await page.evaluate(() => ({ t: Math.floor(App.S.t), cam: App.views.full.getCam() }));
      assert.ok(/view=full/.test(href) && /[#&]t=/.test(href) && /[#&]cam=/.test(href) && /[#&]place=/.test(href), 'the hash carries view, t, cam and place: ' + href);
      // the full sheet over Full scale
      await page.evaluate(() => App.Sheet.stack.length && App.Sheet.close(true));
      await page.evaluate((sel) => document.querySelector(sel).click(), '#mapctl button, #mapctl canvas');
      await page.waitForFunction(() => MapSheet.isOpen(), null, { timeout: 120000, polling: 500 });
      await page.waitForTimeout(1500);
      await shot(page, 'sheet-over-full-1440');
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      if (await page.evaluate(() => MapSheet.isOpen())) await page.keyboard.press('Escape');
      step('sheet over Full scale');
      // each district (tabs), for the screenshots
      if (SHOTS) await page.evaluate(() => App.seek(13 * 60)); // daylight for the district shots
      if (SHOTS) for (let i = 0; i < 6; i++) {
        await page.evaluate((i) => { App.Sheet.stack.length && App.Sheet.close(true); App.jumpDistrict(i); }, i);
        await page.waitForTimeout(9000);
        await page.evaluate(() => App.Sheet.stack.length && App.Sheet.close(true));
        await page.waitForTimeout(3000);
        await shot(page, 'full-district-' + (i + 1) + '-1440');
      }
      // back to the Miniature: selection maps through the representative building
      const sel = await page.evaluate(async () => {
        const id = 'H00002'; let ring = null; const o = MiniView.ring; MiniView.ring = (a) => { ring = a; return o.call(MiniView, a); };
        App.openHouseholdDay(id); await App.setView('mini'); await new Promise((r) => setTimeout(r, 1500));
        MiniView.ring = o;
        return { ring, anchor: MVPlan.miniBuildingOf(H.party.get(id)).anchor, text: document.getElementById('sheet-body').innerText, view: App.S.view };
      });
      assert.strictEqual(sel.view, 'mini');
      assert.deepStrictEqual(sel.ring, sel.anchor, 'a household chosen in Full scale is ringed at its representative home');
      assert.ok(/stands for [\d,]+ households, including H00002/.test(sel.text), 'and its details say so: ' + sel.text.slice(0, 160));
      step('selection back to the Miniature');
      errors.push(...log.errors.map((e) => 'desktop: ' + e));
      assert.ok(await noHScroll(page), 'no horizontal scroll at 1440');
      // the written link reopens Full scale at the same minute and spot
      const { page: p2, log: l2 } = await open(url, browser, { width: 1440, height: 900 });
      await p2.goto(href); await waitDay(p2); await waitFull(p2); await p2.waitForTimeout(1500);
      const after = await p2.evaluate(() => ({ t: Math.floor(App.S.t), cam: App.views.full.getCam(), view: App.S.view, place: App.S.place }));
      assert.strictEqual(after.view, 'full');
      assert.ok(Math.abs(after.t - before.t) <= 1, 'same minute ' + JSON.stringify([before.t, after.t]));
      assert.ok(Math.hypot(after.cam.x - before.cam.x, after.cam.z - before.cam.z) < 5, 'same spot ' + JSON.stringify([before.cam, after.cam]));
      step('hash round trip');
      errors.push(...l2.errors.map((e) => 'reload: ' + e));
      await page.context().close(); await p2.context().close();
    }
    // ---------- view=map: the Miniature with the sheet open, no Full scale download ----------
    if (want('view-map')) {
      const { page, log } = await open(url, browser, { width: 1440, height: 900 });
      await page.goto(url + '?intro=0#view=map'); await waitDay(page);
      await page.waitForFunction(() => window.MapSheet && MapSheet.isOpen(), null, { timeout: 120000, polling: 500 });
      const st = await page.evaluate(() => ({ view: App.S.view, open: MapSheet.isOpen() }));
      assert.deepStrictEqual(st, { view: 'mini', open: true }, 'view=map opens the Miniature with the sheet open');
      await page.waitForTimeout(2000);
      assert.deepStrictEqual(fullReqs(log), [], 'view=map never starts the Full scale download');
      step('view=map');
      errors.push(...log.errors.map((e) => 'view=map: ' + e));
      await page.context().close();
    }
    // ---------- phone (iPhone 14 width) ----------
    if (want('phone')) {
      const { page, log } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
      await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page);
      const m = await page.evaluate(() => { const b = document.querySelector('#mapctl button'), r = b.getBoundingClientRect(), stack = document.getElementById('scene-right'); return { w: r.width, h: r.height, first: stack.firstElementChild && stack.firstElementChild.id, top: r.top }; });
      assert.ok(m.w >= 44 && m.h >= 44 && m.first === 'mapctl', 'phone: the map button tops the right-hand stack ' + JSON.stringify(m));
      await crop(page, '#mapctl', 'map-button-mini-390');
      assert.ok(await noHScroll(page), 'no horizontal scroll at 390 (Miniature)');
      await page.evaluate(() => App.setView('full')); await waitFull(page); await page.waitForTimeout(3000);
      const f = await page.evaluate(() => { const c = document.getElementById('mapctl'), b = c.querySelector('button'), r = b.getBoundingClientRect(); return { canvases: c.querySelectorAll('canvas').length, w: r.width, top: r.top, name: b.getAttribute('aria-label') }; });
      assert.ok(f.w >= 44 && f.w < 80 && Math.abs(f.top - m.top) < 2, 'phone Full scale: a 44 px button in the same spot ' + JSON.stringify(f));
      await crop(page, '#mapctl', 'minimap-button-390');
      await shot(page, 'full-downtown-390');
      assert.ok(await noHScroll(page), 'no horizontal scroll at 390 (Full scale)');
      await page.evaluate((sel) => document.querySelector(sel).click(), '#mapctl button');
      await page.waitForFunction(() => MapSheet.isOpen(), null, { timeout: 120000, polling: 500 }); await page.waitForTimeout(1500);
      await shot(page, 'sheet-over-full-390');
      step('phone');
      errors.push(...log.errors.map((e) => 'phone: ' + e));
      await page.context().close();
    }
    // ---------- no WebGL: the sheet is the page ----------
    if (want('no-webgl')) {
      const { page, log } = await open(url, browser, { width: 1440, height: 900, webgl: false });
      await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page);
      await page.waitForFunction(() => window.MapSheet && MapSheet.isOpen(), null, { timeout: 60000, polling: 500 });
      await page.evaluate(() => App.setPlaying(true));
      await page.waitForFunction(() => MapSheet.stats().paths > 0, null, { timeout: 60000, polling: 500 });
      const st = await page.evaluate(() => ({ off: /3D views off/.test(document.body.innerText), close: [...document.querySelectorAll('button')].some((b) => b.offsetParent && /^Close( the)? map/i.test(b.getAttribute('aria-label') || b.textContent)) }));
      assert.ok(st.off && !st.close, 'no WebGL: "3D views off", no Close ' + JSON.stringify(st));
      // a record's card offers Show in Activity; a place's card offers Show details
      const cards = await page.evaluate(async () => {
        const out = {};
        // the sheet's places, listed for screen readers
        const list = [...document.querySelectorAll('.mv-places button')].filter((b) => /Downtown|Garfield|Courthouse/.test(b.textContent));
        if (list[0]) { list[0].click(); await new Promise((r) => setTimeout(r, 300)); out.place = [...document.querySelectorAll('.mv-card button')].map((b) => b.textContent); }
        return out;
      });
      assert.ok(cards.place && cards.place.includes('Show details') && !cards.place.includes('Fly here'), 'place card: Show details ' + JSON.stringify(cards));
      const recCard = await page.evaluate(() => {
        // hit a record path where its head is: the sheet's own pick, through a click at a path's head
        const F = App.S.flights.find((F) => F.steady || (App.progress(F) > 0.4 && App.progress(F) < 1));
        return F ? F.id : null;
      });
      if (recCard) {
        await page.evaluate((id) => App.select(id), recCard);
        const t = await page.evaluate(() => document.getElementById('sheet-body').innerText);
        assert.ok(t.length > 20, 'a record opens from the no-WebGL page');
      }
      // a record's card offers Show in Activity (mapsheet.js showCard; its record hit test is pixel-exact, so checked in the source)
      assert.ok(/r\.t === 'rec'[\s\S]{0,120}Show in Activity/.test(fs.readFileSync(path.join(ROOT, 'city', 'mapsheet.js'), 'utf8')), 'record cards offer Show in Activity');
      await shot(page, 'page-nowebgl-1440');
      step('no WebGL');
      errors.push(...log.errors.filter((e) => !/WebGL/.test(e)).map((e) => 'no-webgl: ' + e));
    }
    console.log(errors.length ? 'page errors:\n' + errors.join('\n') : 'no page errors');
    assert.deepStrictEqual(errors, [], 'no page errors');
    console.log('integration: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
