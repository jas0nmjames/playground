// A phone holds one day and one city at a time (decision 3.96). A link into Full scale reads the day before it builds the city and leaves the
// Miniature unbuilt; choosing another day gives back the old page's memory first; the Miniature is built when it is asked for; and a page that
// was killed with a chosen quality opens in the Miniature once instead of looping. A computer keeps both cities.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
const FULL = '#view=full&t=459&cam=451,543,13,0.05&plan=v3', PHONE = { width: 390, height: 780, isMobile: true, hasTouch: true, throttle: false };
const inFull = (p) => p.waitForFunction(() => window.H && H.realLoaded && window.App && App.views.full && FullView._state().loaded, null, { timeout: 120000, polling: 500 });
// notes, on every page, whether Full scale was built before the day was in, and what the page let go of as it left
const watch = () => {
  let v; Object.defineProperty(window, 'FullView', { configurable: true, get: () => v, set(f) { v = f; const m = f.mount; f.mount = function (...a) { window.__dayFirst = !!H.realLoaded; return m.apply(this, a); }; } });
  addEventListener('pagehide', () => { if (window.App) sessionStorage.setItem('left', JSON.stringify({ left: !!App.left, lost: App.left && [...document.querySelectorAll('canvas')].filter((c) => c.width > 1 && c.closest('#L-full, #L-mini')).length === 0, day: !!(H.records && H.records.length) })); });
};
(async () => {
  const { srv, url } = await serve(), browser = await chromium.launch();
  const phone = async () => {
    const { page: p, log } = await open(url, browser, PHONE); await p.addInitScript(watch);
    await p.goto(url + '?intro=0&run=v2-2027-07-05' + FULL); await inFull(p);
    assert.deepStrictEqual(await p.evaluate(() => [App.S.view, !!App.views.mini, window.__dayFirst]), ['full', false, true], 'the day first, then Full scale, and no Miniature');
    await Promise.all([p.waitForNavigation({ waitUntil: 'commit' }), p.evaluate(() => { const s = document.getElementById('runpick'); s.value = 'v2-2027-09-01'; s.dispatchEvent(new Event('change', { bubbles: true })); })]);
    await inFull(p);
    assert.deepStrictEqual(await p.evaluate(() => JSON.parse(sessionStorage.getItem('left'))), { left: true, lost: true, day: false }, 'the old day and its pictures are let go of');
    assert.ok(/run=v2-2027-09-01/.test(p.url()) && /view=full/.test(p.url()), 'the new day opens in Full scale');
    await p.evaluate(() => App.setView('mini')); await p.waitForFunction(() => App.S.view === 'mini' && App.views.mini && document.querySelector('#L-mini canvas'), null, { timeout: 60000 });
    assert.strictEqual(await p.evaluate(() => document.getElementById('v-mini').hasAttribute('aria-busy')), false);
    await p.evaluate(() => App.setView('full')); assert.strictEqual(await p.evaluate(() => App.S.view), 'full', 'and back');
    await p.goBack({ waitUntil: 'commit' }); await inFull(p);
    assert.ok(/run=v2-2027-07-05/.test(p.url()), 'Back opens the day before'); assert.ok(await p.evaluate(() => !App.left && H.records.length > 1000), 'as a working page');
    assert.deepStrictEqual(log.errors, []); await p.context().close();
  };
  const killed = async () => {
    const { page: p, log } = await open(url, browser, PHONE);
    await p.addInitScript(() => { if (sessionStorage.getItem('set')) return; sessionStorage.setItem('set', '1'); localStorage.setItem('medianville-view-settings-v2', JSON.stringify({ full: { quality: 'high' } })); localStorage.setItem('medianville-full-loading', '1'); });
    await p.goto(url + '?intro=0&run=v2-2027-07-05' + FULL); await p.waitForFunction(() => window.H && H.realLoaded && App.views.mini, null, { timeout: 120000, polling: 500 });
    assert.deepStrictEqual(await p.evaluate(() => [App.S.view, !!App.views.full, localStorage.getItem('medianville-full-loading')]), ['mini', false, null], 'a killed page opens in the Miniature once');
    await p.evaluate(() => App.setView('full')); assert.strictEqual(await p.evaluate(() => FullView.quality()), 'high', 'the chosen quality is kept');
    assert.deepStrictEqual(log.errors, []); await p.context().close();
  };
  const computer = async () => {
    const { page: p, log } = await open(url, browser, { throttle: false }); await p.addInitScript(watch);
    await p.goto(url + '?intro=0&run=v2-2027-07-05' + FULL); await inFull(p); await p.waitForFunction(() => App.views.mini, null, { timeout: 60000 });
    await Promise.all([p.waitForNavigation({ waitUntil: 'commit' }), p.evaluate(() => { const s = document.getElementById('runpick'); s.value = 'v2-2027-09-01'; s.dispatchEvent(new Event('change', { bubbles: true })); })]);
    await p.waitForFunction(() => window.App && sessionStorage.getItem('left'));
    assert.strictEqual(await p.evaluate(() => JSON.parse(sessionStorage.getItem('left')).left), false, 'a computer keeps the page for a quick Back');
    assert.deepStrictEqual(log.errors, []); await p.context().close();
  };
  try { for (const [n, f] of Object.entries({ phone, killed, computer })) { if (process.argv[2] && process.argv[2] !== n) continue; await f(); console.log('ok ' + n); } }
  finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
