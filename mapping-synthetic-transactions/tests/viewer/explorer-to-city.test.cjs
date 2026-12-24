// Explorer to viewer (#122): a record's "See it in the city" and a household's "See their day in the city". Standalone, the
// explorer links to the viewer's #record= / #household= (with ?run= when the run isn't the default). Inside the viewer's
// Data overlay the same link closes the overlay and opens the record or the household's day in place, with no reload.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await waitDay(page);
    await page.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 30000 });
    // software WebGL can hold a click for over 30 s behind frame after frame, so from here the page draws one frame every 1.5 s
    await page.evaluate(() => { window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 1500); });
    // a household record in the afternoon, and a household with records
    const pick = await page.evaluate(() => { const r = H.records.find((x) => x._t > 900 && x.household_id && /^H/.test(x.household_id)); return { id: r.record_id, t: r._t, hh: r.household_id }; });
    console.log('record', pick);
    await page.evaluate(() => App.seek(300));
    const marker = await page.evaluate(() => (window.__noReload = 1));

    // the overlay: open Data, open the record's sheet, follow the link
    await page.click('#data-btn');
    const fh = await page.waitForSelector('#data-frame'); const frame = await fh.contentFrame();
    await frame.waitForFunction(() => document.querySelector('nav.tabs a[aria-current="page"]'), null, { timeout: 120000, polling: 500 });
    await frame.evaluate((id) => { location.hash = '#record-' + id; }, pick.id);
    const a = await frame.waitForSelector('#sheet-body a[data-city]', { timeout: 10000 });
    const href = await a.getAttribute('href');
    console.log('record link', href);
    assert.ok(href.endsWith('#record=' + encodeURIComponent(pick.id)), 'the record links to #record=');
    assert.ok(!/[?&]run=/.test(href), 'the default run adds no ?run=');
    await a.click();
    await page.waitForFunction((id) => !App.Data.on && App.S.selId === id, pick.id, { timeout: 10000 }).catch(() => {});
    const st = await page.evaluate(() => ({ data: App.Data.on, sel: App.S.selId, t: App.S.t, playing: App.S.playing, hash: location.hash, top: (App.Sheet.stack[App.Sheet.stack.length - 1] || {}).type, nr: window.__noReload }));
    console.log('after record link', st);
    assert.strictEqual(st.data, false, 'the overlay closed');
    assert.strictEqual(st.nr, marker, 'no reload');
    assert.strictEqual(st.sel, pick.id, 'the record is selected');
    assert.strictEqual(st.top, 'record', 'its sheet is open');
    assert.ok(Math.abs(st.t - pick.t) < 1, 'paused on its minute');
    assert.strictEqual(st.playing, false, 'paused');

    // the household's day, the same way
    await page.click('#data-btn');
    await page.waitForFunction(() => App.Data.on, null, { timeout: 5000 });
    await frame.evaluate((id) => { location.hash = '#household-' + id; }, pick.hh);
    const b = await frame.waitForSelector('#sheet-body a[data-city]', { timeout: 10000 });
    assert.ok((await b.getAttribute('href')).endsWith('#household=' + encodeURIComponent(pick.hh)), 'the household links to #household=');
    await b.click();
    await page.waitForFunction(() => !App.Data.on, null, { timeout: 10000 });
    await page.waitForTimeout(500);
    const st2 = await page.evaluate(() => ({ top: App.Sheet.stack[App.Sheet.stack.length - 1] || {}, hhDay: App.S.hhDay, nr: window.__noReload }));
    console.log('after household link', st2.top.type, st2.top.id, st2.hhDay && (st2.hhDay.id || st2.hhDay));
    assert.strictEqual(st2.nr, marker, 'no reload');
    assert.strictEqual(st2.top.type, 'hhday', "the household's day is open");
    assert.strictEqual(st2.top.id, pick.hh, 'for that household');
    assert.deepStrictEqual(log.errors, [], 'no page errors');

    // standalone: a plain link to the viewer that opens the record (a fresh page, as from the explorer's own tab)
    const { page: p2, log: log2 } = await open(url, browser);
    await p2.goto(url + href.slice(href.indexOf('#'))); await waitDay(p2);
    await p2.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 30000 });
    const st3 = await p2.evaluate(() => ({ sel: App.S.selId, t: App.S.t, intro: !document.getElementById('intro').hidden }));
    console.log('standalone', st3);
    assert.strictEqual(st3.sel, pick.id, 'the link opens the record');
    assert.strictEqual(st3.intro, false, 'and skips the first-visit overlay');
    assert.deepStrictEqual(log2.errors, [], 'no page errors (standalone)');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
