// Full scale opens on High everywhere, and only a choice made in View settings is remembered (decision 3.59): no saved setting on a desktop
// opens High; the automatic step-down (below 24 fps for 5 s) lasts for that visit and is not saved, not even when the visitor then changes the
// tilt-shift; a manual choice is remembered; a v1 setting carries its tilt over and drops its quality.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const V1 = 'medianville-view-settings-v1', V2 = 'medianville-view-settings-v2';
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { width: 1440, height: 900 });
    const radio = () => page.evaluate(() => document.querySelector('input[name="vsq"]:checked').value);
    const tilt = () => page.evaluate(() => document.getElementById('vs-tilt').getAttribute('aria-checked'));
    const saved = (k) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), k);
    const reload = async () => { await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page); };

    // ---- nothing saved, on a desktop: High ----
    await reload();
    assert.strictEqual(await radio(), 'high', 'a desktop with nothing saved opens on High');
    assert.strictEqual(await saved(V2), null, 'opening saves nothing');

    // ---- Full scale loads on High; a slow stretch steps down for this visit, and is not saved ----
    await page.evaluate(() => App.setView('full'));
    await page.waitForFunction(() => App.views.full && App.views.full.quality && App.views.full.quality() === 'high', null, { timeout: 120000 });
    await page.evaluate(() => { App.views.full.autoQuality = false; }); // the software renderer is slow: only the simulated stretch below may step down
    await page.waitForFunction(() => App.views.full._state && App.views.full._state().loaded === true && document.querySelector('#L-full .loading') === null, null, { timeout: 240000 });
    const drop = await page.evaluate(() => { const v = App.views.full; v.setQuality('high'); v.autoQuality = true; for (let i = 0; i < 160 && v.quality() === 'high'; i++) v._fps(0.1); v.autoQuality = false; return { q: v.quality(), toast: document.getElementById('toast').textContent }; });
    assert.strictEqual(drop.q, 'balanced', 'a slow stretch steps down one level');
    assert.ok(/dropped to balanced quality/.test(drop.toast), 'and the toast says so: ' + drop.toast);
    assert.strictEqual(await radio(), 'balanced', 'View settings shows the level in force');
    assert.ok(!((await saved(V2)) || {}).full || (await saved(V2)).full.quality === undefined, 'the step-down is not saved');
    await page.evaluate(() => document.getElementById('vs-tilt').click()); // changing the tilt afterwards must not save the dropped level either
    assert.strictEqual(await tilt(), 'true');
    const after = await saved(V2); assert.deepStrictEqual(after, { full: { tilt: true } }, 'only the tilt change is saved: ' + JSON.stringify(after));
    await reload();
    assert.strictEqual(await radio(), 'high', 'after a reload it is High again');
    assert.strictEqual(await tilt(), 'true', 'and the tilt choice is remembered');

    // ---- a choice made in View settings is remembered ----
    await page.evaluate(() => { const r = document.getElementById('vsq-balanced'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); });
    assert.deepStrictEqual(await saved(V2), { full: { tilt: true, quality: 'balanced' } }, 'the choice is saved');
    await reload();
    assert.strictEqual(await radio(), 'balanced', 'a manual choice survives a reload');

    // ---- v1: tilt carried over, quality dropped (it could be a step-down, or the default a tilt change once saved) ----
    await page.evaluate(([a, b]) => { localStorage.removeItem(b); localStorage.setItem(a, JSON.stringify({ full: { quality: 'light', tilt: true } })); }, [V1, V2]);
    await reload();
    assert.strictEqual(await radio(), 'high', 'a v1 quality is not carried over');
    assert.strictEqual(await tilt(), 'true', 'a v1 tilt is');
    assert.deepStrictEqual(await saved(V2), { full: { tilt: true } }, 'v2 holds the tilt only');
    assert.strictEqual((await saved(V1)).full.quality, 'light', 'v1 is left as it was');
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ full: { quality: 'light', tilt: false } })), V2); // a v2 setting is never migrated over
    await reload();
    assert.strictEqual(await radio(), 'light', 'a v2 choice wins over v1');

    const errs = log.errors.filter((e) => !/Failed to load resource.*(favicon|fonts)/.test(e));
    assert.deepStrictEqual(errs, [], 'console clean');
    console.log('quality-default: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
