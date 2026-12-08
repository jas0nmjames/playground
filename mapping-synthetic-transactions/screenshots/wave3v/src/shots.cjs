// Wave 3v screenshots: plan-v2 in the viewer at 1440 and 390 px, headless Chromium with software WebGL.
// Run from the site folder: node screenshots/wave3v/src/shots.cjs [desktop|phone|lens]  (PNG out; the committed copies are WebP, quality 82)
const path = require('path'), fs = require('fs');
const { chromium, serve, open, waitDay, ROOT } = require('../../../tests/viewer/helper.cjs');
const OUT = path.join(ROOT, 'screenshots', 'wave3v'); fs.mkdirSync(OUT, { recursive: true });
const only = process.argv[2];
const want = (k) => !only || only === k;
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

async function settle(page, ms = 14000, n = 4) {
  await page.waitForFunction((n) => FullView._state().detail.length >= n, n, { timeout: 240000, polling: 1000 }).catch(() => {});
  await page.waitForTimeout(ms);
}
async function toFull(page) {
  await page.evaluate(() => App.setPlaying(false));
  await page.focus('#scene'); await page.keyboard.press('m');
  await page.waitForFunction(() => App.S.view === 'full' && App.views.full && App.views.full.ready !== false, null, { timeout: 240000, polling: 500 });
  await page.evaluate(async () => { await App.views.full.load(); FullView.setQuality('balanced'); FullView.autoQuality = false; App.seek(13 * 60); });
}
const snap = (page, name, opts = {}) => page.screenshot({ path: path.join(OUT, name + '.png'), timeout: 280000, ...opts });
async function fly(page, name, cam, ms) {
  // twice: right after Full scale starts, its own first camera move can land after ours
  for (let k = 0; k < 2; k++) { await page.evaluate((c) => { App.Sheet.stack.length && App.Sheet.close(true); FullView.flyTo(c, { instant: true }); }, cam); await page.waitForTimeout(1500); }
  await settle(page, ms);
  await snap(page, name); log('shot', name, JSON.stringify(await page.evaluate(() => FullView.getCam && FullView.getCam())));
}
async function crop(page, sel, name, pad = 24) {
  const r = await page.evaluate((sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, W: innerWidth, H: innerHeight }; }, sel);
  const x = Math.max(0, r.x - pad), y = Math.max(0, r.y - pad);
  await snap(page, name, { clip: { x, y, width: Math.min(r.W - x, r.w + 2 * pad), height: Math.min(r.H - y, r.h + 2 * pad) } }); log('shot', name);
}
async function sheet(page, name, centre, zoom) {
  await page.evaluate(() => App.Sheet.stack.length && App.Sheet.close(true));
  await page.evaluate(() => document.querySelector('#mapctl button, #mapctl canvas').click());
  await page.waitForFunction(() => MapSheet.isOpen() && MapSheet.stats().paths > 0, null, { timeout: 240000, polling: 500 });
  await page.waitForTimeout(2000);
  if (zoom) await page.evaluate((z) => { const s = document.querySelector('.mv-surface'), r = s.getBoundingClientRect(); for (let i = 0; i < z.n; i++) s.dispatchEvent(new WheelEvent('wheel', { deltaY: -400, clientX: r.left + r.width * z.fx, clientY: r.top + r.height * z.fy, bubbles: true, cancelable: true })); }, zoom);
  await page.waitForTimeout(1500); await snap(page, name); log('shot', name);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  if (await page.evaluate(() => MapSheet.isOpen())) { await page.keyboard.press('Escape'); await page.waitForTimeout(400); }
}
async function place(page, name, org) {
  await page.evaluate(async (o) => { await MVPlan.loadAddresses(); const b = MVPlan.partySite(o).b; await App.flyToPlace({ building: b }, { view: 'full' }); await new Promise((r) => setTimeout(r, 1200)); await App.openPlace(b); }, org);
  await settle(page, 9000); await snap(page, name); log('shot', name);
}

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  const errs = [];
  try {
    // a Garfield Park organization for the place details
    const org = fs.readFileSync(path.join(ROOT, 'data/plan/v2/org_sites.csv'), 'utf8').split('\n').map((l) => l.split(',')).find((r) => r[2] === 'Garfield Park' && r[3])[0];
    if (want('desktop')) {
      const { page, log: L } = await open(url, browser, { width: 1440, height: 900 });
      await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page); log('day loaded');
      await toFull(page); log('full scale');
      await fly(page, 'larkin-garfield-park-1440', { x: 3048, z: 2048, h: 180, heading: 0.3, pitch: 34 });
      await fly(page, 'brannock-run-1440', { x: 2050, z: 2150, h: 420, heading: 0.0, pitch: 40 });
      await fly(page, 'fox-hollow-1440', { x: -2102, z: 6784, h: 220, heading: 0.2, pitch: 36 });
      await fly(page, 'hollow-commons-1440', { x: -2010, z: 7220, h: 110, heading: 3.1, pitch: 30 });
      await fly(page, 'north-community-1440', { x: 455, z: -3386, h: 700, heading: 0.0, pitch: 40 });
      await fly(page, 'county-overview-1440', { x: 0, z: 1500, h: 16000, heading: 0 }, 6000);
      await page.evaluate(() => FullView.flyTo({ x: 3048, z: 2048, h: 900 }, { instant: true })); await page.waitForTimeout(4000);
      await crop(page, '#mapctl', 'minimap-larkin-1440');
      await sheet(page, 'map-sheet-1440');
      await sheet(page, 'map-sheet-south-1440', null, { n: 5, fx: 0.42, fy: 0.72 });
      await place(page, 'place-details-garfield-park-1440', org);
      errs.push(...L.errors.map((e) => 'desktop: ' + e));
      await page.context().close();
    }
    if (want('phone')) {
      const { page, log: L } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page); log('day loaded (phone)');
      await page.evaluate(() => App.setPlaying(false));
      await page.evaluate(() => App.setView('full'));
      await page.waitForFunction(() => App.S.view === 'full' && App.views.full && App.views.full.ready !== false, null, { timeout: 240000, polling: 500 });
      await page.evaluate(async () => { await App.views.full.load(); FullView.setQuality('balanced'); FullView.autoQuality = false; App.seek(13 * 60); });
      await fly(page, 'larkin-garfield-park-390', { x: 3048, z: 2048, h: 220, heading: 0.3, pitch: 34 });
      await fly(page, 'fox-hollow-390', { x: -2102, z: 6784, h: 300, heading: 0.2, pitch: 36 });
      await fly(page, 'north-community-390', { x: 455, z: -3386, h: 900, heading: 0.0, pitch: 40 });
      await sheet(page, 'map-sheet-390');
      await place(page, 'place-details-garfield-park-390', org);
      errs.push(...L.errors.map((e) => 'phone: ' + e));
      await page.context().close();
    }
    if (want('lens')) {
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const { page, log: L } = await open(url, browser, { width: w, height: h, isMobile: w < 500, hasTouch: w < 500 });
        for (const b of ['larkin', 'foxhollow']) {
          await page.goto(url + 'systems-lens/?block=' + b, { timeout: 180000 }); await page.waitForTimeout(2500);
          await snap(page, `lens-${b}-${w}`); log('shot', `lens-${b}-${w}`);
        }
        // "Open over the city": the city at the block's plan-v2 centre
        await page.goto(url + '?intro=0#lens=foxhollow', { timeout: 180000 }); await waitDay(page); await page.waitForTimeout(6000);
        await snap(page, `lens-over-city-foxhollow-${w}`); log('shot', `lens-over-city-foxhollow-${w}`);
        errs.push(...L.errors.map((e) => `lens ${w}: ` + e));
        await page.context().close();
      }
    }
  } finally { await browser.close(); srv.close(); }
  console.log('page errors:', errs.length ? errs : 'none');
})().catch((e) => { console.error(e); process.exit(1); });
