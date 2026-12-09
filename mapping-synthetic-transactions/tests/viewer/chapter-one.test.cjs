// Chapter one: Data as an overlay button (decision 3.22) and the phone guard (3.21).
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    // ---- Data: a button beside Systems lens that opens the explorer as an overlay; #data keeps it; Esc closes and returns focus ----
    const { page, log } = await open(url, browser, { width: 900, height: 700 });
    await page.goto(url + '?intro=0'); await waitDay(page);
    const near = await page.evaluate(() => { const a = document.getElementById('lens-btn'), b = document.getElementById('data-btn'); return { same: a.parentElement === b.parentElement, link: !!document.getElementById('data-link'), tag: b.tagName }; });
    assert.ok(near.same && !near.link && near.tag === 'BUTTON', 'Data is a button at the same level as Systems lens');
    await page.evaluate(() => { App.setPlaying(false); document.getElementById('data-btn').focus(); document.getElementById('data-btn').click(); });
    await page.waitForFunction(() => !document.getElementById('dataov').hidden && /data/.test(location.hash));
    assert.ok(await page.evaluate(() => document.getElementById('data-btn').getAttribute('aria-pressed') === 'true' && /embed=1/.test(document.getElementById('data-frame').src)), 'the overlay is open on the embedded explorer');
    await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    await page.waitForFunction(() => document.getElementById('dataov').hidden || !document.getElementById('dataov').classList.contains('open'));
    const back = await page.evaluate(() => ({ focus: document.activeElement.id, hash: location.hash, pressed: document.getElementById('data-btn').getAttribute('aria-pressed') }));
    assert.strictEqual(back.focus, 'data-btn', 'Esc returns focus to the button'); assert.ok(!/data/.test(back.hash) && back.pressed === 'false', 'the hash and state clear');
    // a link with #data opens it
    // open(): three.js from the local copy, as the CDN may be unreachable (a bare newPage never reaches load here)
    const { page: p2 } = await open(url, browser); await p2.goto(url + '?intro=0#data'); await waitDay(p2);
    await p2.waitForFunction(() => !document.getElementById('dataov').hidden);
    assert.deepStrictEqual(log.errors, [], 'no page errors');
    await p2.close(); await page.close();
    // ---- phone guard (3.21): a touch device under 900 px opens Full scale on High (every device does, 3.59); a remembered choice wins; a session killed mid-load starts on Light ----
    const ph = await open(url, browser, { width: 390, height: 780, isMobile: true, hasTouch: true });
    await ph.page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(ph.page);
    const q = await ph.page.evaluate(() => { const c = document.querySelector('input[name="vsq"]:checked'); return c && c.value; });
    assert.strictEqual(q, 'high', 'phone default is High');
    // a killed session leaves its flag behind: the next load starts on Light, and remembers it
    await ph.page.evaluate(() => { localStorage.removeItem('medianville-view-settings-v2'); localStorage.setItem('medianville-full-loading', '1'); });
    await ph.page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(ph.page);
    await ph.page.evaluate(() => App.setView('full')); await ph.page.waitForFunction(() => App.views.full && App.views.full.quality && App.views.full.quality() === 'light', null, { timeout: 120000 });
    assert.strictEqual(await ph.page.evaluate(() => JSON.parse(localStorage.getItem('medianville-view-settings-v2')).full.quality), 'light', 'the guard saves Light');
    // a remembered choice wins over the guard
    await ph.page.evaluate(() => { localStorage.setItem('medianville-view-settings-v2', JSON.stringify({ full: { quality: 'balanced' } })); localStorage.setItem('medianville-full-loading', '1'); });
    await ph.page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(ph.page);
    assert.strictEqual(await ph.page.evaluate(() => document.querySelector('input[name="vsq"]:checked').value), 'balanced', 'the remembered setting still wins');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
