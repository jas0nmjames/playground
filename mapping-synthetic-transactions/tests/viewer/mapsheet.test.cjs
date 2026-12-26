// The map sheet (wave 3a): the full sheet over the Miniature, the map controls, and the no-WebGL page.
const assert = require('assert'), fs = require('fs'), path = require('path');
const { chromium, ROOT, serve, open, waitDay } = require('./helper.cjs');
const SHOTS = path.join(ROOT, 'screenshots', 'wave3a'); fs.mkdirSync(SHOTS, { recursive: true });
const shot = (page, name, opts = {}) => page.screenshot({ path: path.join(SHOTS, name), timeout: 120000, ...opts });
const noScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const noFull = (log) => log.requests.filter((u) => /city\/fullscale\.js|\/chunks\//.test(u));

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    // ---- 1. the sheet over the Miniature, at 1440 ----
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await waitDay(page);
    await page.evaluate(() => { App.seek(12 * 60); App.setPlaying(true); });
    await page.waitForTimeout(2500);
    // the Miniature's own control: a plain button, never a minimap
    const mini = await page.evaluate(() => {
      const host = document.createElement('div'); host.id = 'test-mini-ctl'; host.style.cssText = 'position:absolute;left:12px;top:70px;z-index:6';
      document.getElementById('scene').appendChild(host); const b = MapSheet.mountControl('mini', host);
      MapSheet.updateControl({ district: 'D2', footprint: [[-500, 2000], [500, 2000], [500, 3000], [-500, 3000]] });
      const r = b.getBoundingClientRect();
      return { tag: b.tagName, w: r.width, h: r.height, thumb: host.querySelectorAll('.mv-thumb, canvas').length, name: b.getAttribute('aria-label') };
    });
    assert.strictEqual(mini.tag, 'BUTTON'); assert.ok(mini.w >= 44 && mini.h >= 44, 'a 44 px target'); assert.strictEqual(mini.thumb, 0, 'no minimap in the Miniature');
    assert.strictEqual(mini.name, "Map: you're in Inner suburbs");
    await shot(page, 'map-button-mini-1440.png', { clip: { x: 0, y: 60, width: 160, height: 90 } });
    await page.evaluate(() => document.querySelector('#test-mini-ctl button').focus());
    await page.evaluate(() => document.querySelector('#test-mini-ctl button').click());
    await page.waitForFunction(() => MapSheet.isOpen() && !document.querySelector('.mv-load:not([hidden])'), null, { timeout: 240000, polling: 500 });
    await page.waitForTimeout(2000);
    const st = await page.evaluate(() => { const S = App.S; return { stats: MapSheet.stats(), fails: H.cum.fails[S.idx], dlg: document.getElementById('mv-sheet').getAttribute('aria-label'), key: document.querySelectorAll('.mv-key svg').length, list: document.querySelectorAll('.mv-places button').length }; });
    console.log(JSON.stringify(st));
    await page.evaluate(() => MapSheet.fit()); await page.waitForTimeout(300);
    // the day opens playing at 1 min/s (decision 3.74): pause it, so the pins and the count are read at the same minute
    await page.evaluate(() => App.setPlaying(false)); await page.waitForTimeout(1000);
    const st2 = await page.evaluate(() => MapSheet.stats());
    await shot(page, 'sheet-mini-1440.png');
    assert.ok(st.stats.paths > 0 || st2.paths > 0, 'record paths are drawn');
    assert.strictEqual(st2.failures, await page.evaluate(() => H.cum.fails[App.S.idx]), 'every failure counted in the pins');
    await page.evaluate(() => App.setPlaying(true));
    assert.ok(st.key >= 8, 'the key is on the sheet'); assert.ok(st.list > 100, 'places also as a list of buttons');
    // zoomed in: street names
    await page.evaluate(() => { MapSheet.fit(); });
    await page.evaluate(() => { const s = document.querySelector('.mv-surface'); const r = s.getBoundingClientRect(); for (let i = 0; i < 9; i++) s.dispatchEvent(new WheelEvent('wheel', { deltaY: -400, clientX: r.left + r.width * 0.54, clientY: r.top + r.height * 0.5, bubbles: true, cancelable: true })); });
    await page.waitForTimeout(600);
    await shot(page, 'sheet-zoomed-streets-1440.png');
    // a click on a place opens a card with Fly here / See in Full scale
    const card = await page.evaluate(() => {
      const b = document.querySelector('.mv-places button[data-k="l"]'); b.click();
      const c = document.querySelector('.mv-card'); return c ? [...c.querySelectorAll('.mv-btn:not(.x)')].map((x) => x.textContent) : null;
    });
    assert.deepStrictEqual(card, ['Fly here', 'See in Full scale']);
    await page.keyboard.press('Escape'); // the card first
    assert.ok(await page.evaluate(() => MapSheet.isOpen() && !document.querySelector('.mv-card')));
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('+');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const closed = await page.evaluate(() => ({ open: MapSheet.isOpen(), focus: document.activeElement && document.activeElement.closest('#test-mini-ctl') ? 'opener' : document.activeElement.tagName }));
    assert.deepStrictEqual(closed, { open: false, focus: 'opener' }, 'Esc closes and returns focus to the opener');
    // browser Back closes it too
    await page.evaluate(() => MapSheet.open({ mode: 'mini', opener: document.querySelector('#test-mini-ctl button'), centre: [0, 600] }));
    await page.waitForFunction(() => !document.querySelector('.mv-load:not([hidden])'), null, { polling: 500, timeout: 240000 });
    await page.goBack(); await page.waitForTimeout(300);
    assert.strictEqual(await page.evaluate(() => MapSheet.isOpen()), false, 'Back closes the sheet');
    assert.strictEqual(await page.evaluate(() => MapSheet.stats() && 1), 1);
    // the Full scale minimap at 1440
    const th = await page.evaluate(() => {
      const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:12px;top:150px;z-index:6'; document.getElementById('scene').appendChild(host);
      const b = MapSheet.mountControl('full', host); MapSheet.updateControl({ district: 'D1', footprint: [[-900, -300], [1200, -300], [1500, 1400], [-700, 1400]] });
      const r = b.getBoundingClientRect(); return { cls: b.className, w: r.width, fp: !!host.querySelector('.fp') && host.querySelector('.fp').getAttribute('points').length > 5, canvas: !!host.querySelector('canvas') };
    });
    assert.ok(th.cls === 'mv-thumb' && th.w >= 170 && th.w <= 190 && th.fp && th.canvas, 'a live thumbnail with a footprint: ' + JSON.stringify(th));
    await page.waitForTimeout(1500);
    await shot(page, 'minimap-thumb-1440.png', { clip: { x: 0, y: 150, width: 260, height: 190 } });
    assert.ok(await noScroll(page), 'no horizontal scroll at 1440');
    assert.deepStrictEqual(noFull(log), [], 'no fullscale.js or chunk requests');
    assert.deepStrictEqual(log.errors, [], 'no page errors');
    await page.context().close();

    // ---- 2. phone width ----
    const ph = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ph.page.goto(url + '?intro=0'); await waitDay(ph.page);
    const btn = await ph.page.evaluate(() => {
      const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:12px;top:70px;z-index:6'; document.getElementById('scene').appendChild(host);
      const b = MapSheet.mountControl('full', host); MapSheet.updateControl({ district: 'D2' }); const r = b.getBoundingClientRect(); return { cls: b.className, w: r.width, h: r.height };
    });
    assert.ok(btn.cls === 'mv-mapbtn' && btn.w >= 44 && btn.h >= 44, 'a 44 px button at 390: ' + JSON.stringify(btn));
    await shot(ph.page, 'minimap-button-390.png', { clip: { x: 0, y: 60, width: 120, height: 100 } });
    await ph.page.evaluate(() => { const m = document.createElement('div'); m.style.cssText = 'position:absolute;left:12px;top:130px;z-index:6'; document.getElementById('scene').appendChild(m); MapSheet.mountControl('mini', m); });
    await shot(ph.page, 'map-button-mini-390.png', { clip: { x: 0, y: 60, width: 120, height: 150 } });
    await ph.page.evaluate(() => MapSheet.open({ mode: 'mini', opener: document.body, centre: [0, 600] }));
    await ph.page.waitForFunction(() => !document.querySelector('.mv-load:not([hidden])'), null, { timeout: 240000, polling: 500 });
    await ph.page.waitForTimeout(1500);
    await shot(ph.page, 'sheet-mini-390.png');
    assert.ok(await noScroll(ph.page), 'no horizontal scroll at 390');
    assert.deepStrictEqual(noFull(ph.log), []); assert.deepStrictEqual(ph.log.errors, []);
    await ph.page.context().close();

    // ---- 3. no WebGL: the sheet is the page ----
    for (const [w, h, tag, extra] of [[1440, 900, '1440', {}], [390, 844, '390', { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
      const np = await open(url, browser, { width: w, height: h, webgl: false, ...extra });
      await np.page.goto(url + '?intro=0'); await waitDay(np.page);
      await np.page.waitForFunction(() => MapSheet.isOpen() && !document.querySelector('.mv-load:not([hidden])'), null, { timeout: 240000, polling: 500 });
      await np.page.evaluate(() => { App.seek(12 * 60); App.setPlaying(true); }); await np.page.waitForTimeout(3000);
      const r = await np.page.evaluate(() => ({ close: getComputedStyle(document.querySelector('.mv-close')).display, seg: getComputedStyle(document.getElementById('viewseg')).display, note: (document.getElementById('mv-3doff') || {}).textContent, stats: MapSheet.stats(), fails: H.cum.fails[App.S.idx] }));
      console.log(tag, JSON.stringify(r));
      assert.ok(r.close === 'none' && r.seg === 'none' && r.note === '3D views off');
      assert.ok(r.stats.paths > 0, 'records drawn on the page'); assert.strictEqual(r.stats.failures, r.fails);
      // a record and a place offer the page's actions
      const acts = await np.page.evaluate(() => {
        const b = document.querySelector('.mv-places button[data-k="l"]'); b.click(); const place = [...document.querySelectorAll('.mv-card .mv-btn:not(.x)')].map((x) => x.textContent);
        const S = App.S, F = S.flights.find((q) => MapSheet.stats().paths && q); return { place, F: !!F };
      });
      assert.deepStrictEqual(acts.place, ['Show details']);
      await np.page.keyboard.press('Escape');
      await shot(np.page, `page-nowebgl-${tag}.png`);
      assert.ok(await noScroll(np.page), 'no horizontal scroll ' + tag);
      assert.deepStrictEqual(noFull(np.log), []);
      assert.deepStrictEqual(np.log.errors.filter((e) => !/WebGL|webgl/i.test(e)), [], 'no page errors');
      await np.page.context().close();
    }
    console.log('mapsheet: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
