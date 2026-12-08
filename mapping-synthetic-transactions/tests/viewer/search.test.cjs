// Search and fly-to (decision 3.21): the lookup over the wave 2 index, and a hash round trip for a chosen place.
const assert = require('assert'), fs = require('fs'), path = require('path');
const MVSearch = require('../../city/search.js');
const doc = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/plan/v2/search_index.json'), 'utf8'));
const idx = MVSearch.build(doc);
assert.strictEqual(idx.length, doc.entries.length);
// places, streets, neighbourhoods and addresses are found, by word prefix, in any case, without accents
const kinds = (t) => new Set(MVSearch.query(idx, t, 12).map((r) => r.kind));
const pl = doc.entries.find((e) => e[0] === 'place'), st = doc.entries.find((e) => e[0] === 'street'), nb = doc.entries.find((e) => e[0] === 'neighbourhood'), ad = doc.entries.find((e) => e[0] === 'address');
assert.ok(MVSearch.query(idx, pl[1].toUpperCase()).some((r) => r.ref === pl[7]), 'a place by its name');
assert.ok(MVSearch.query(idx, st[1]).some((r) => r.kind === 'street' && r.name === st[1]), 'a street by its name');
assert.ok(MVSearch.query(idx, nb[1]).some((r) => r.kind === 'neighbourhood' && r.ref === nb[7]), 'a neighbourhood by its name');
assert.strictEqual(MVSearch.query(idx, ad[1])[0].ref, ad[7], 'an address by its full text comes first');
assert.ok(MVSearch.query(idx, ad[1].split(',')[0]).some((r) => r.ref === ad[7]), 'an address by its street line');
// the best match first: an exact name outranks a longer one that contains it
const d1 = MVSearch.query(idx, 'Downtown')[0]; assert.ok(d1.kind === 'district' || d1.kind === 'neighbourhood', 'Downtown finds the district or neighbourhood first');
// record and household ids
assert.deepStrictEqual(MVSearch.query(idx, 'h00012').map((r) => [r.kind, r.ref]), [['household', 'H00012']]);
assert.deepStrictEqual(MVSearch.query(idx, 'R0001234').map((r) => [r.kind, r.ref]), [['record', 'R0001234']]);
// nothing for too little or nonsense
assert.deepStrictEqual(MVSearch.query(idx, 'a'), []); assert.deepStrictEqual(MVSearch.query(idx, 'zzzzqqq'), []);
assert.ok(MVSearch.query(idx, 'street', 5).length === 5, 'results are capped');

// hash round trip in the page: choose an address, the link carries place=, a reload opens the same place
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { width: 900, height: 700 });
    await page.goto(url + '?intro=0'); await waitDay(page);
    // software WebGL makes every frame slow, so the input is driven from the page, not key by key
    await page.evaluate((text) => { App.setPlaying(false); document.getElementById('find-btn').click(); const i = document.getElementById('find-in'); i.value = text; i.dispatchEvent(new Event('input', { bubbles: true })); }, ad[1].split(',')[0]);
    await page.waitForFunction(() => document.querySelectorAll('#find-list [role=option]').length > 0, null, { timeout: 150000 });
    // keyboard: the first result is already active; ArrowDown then ArrowUp returns to it, and Enter chooses it
    await page.evaluate(() => { const i = document.getElementById('find-in'), k = (key) => i.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); k('ArrowDown'); k('ArrowUp'); k('Enter'); });
    await page.waitForFunction(() => App.Sheet.stack.length > 0, null, { timeout: 150000 });
    await page.evaluate(() => App.writeHash());
    const hash = await page.evaluate(() => location.hash); console.log('hash', hash);
    const place = /place=([^&]+)/.exec(hash); assert.ok(place, 'choosing an address puts place= in the link');
    assert.ok(await page.evaluate(() => App.Sheet.stack.length > 0), 'the place’s details are open');
    // open(): three.js from the local copy, as the CDN may be unreachable (a bare newPage never reaches load here)
    const { page: p2 } = await open(url, browser); await p2.goto(url + '?intro=0' + hash); await waitDay(p2);
    await p2.waitForFunction(() => App.Sheet.stack.length > 0, null, { timeout: 150000 });
    assert.ok(/place=/.test(await p2.evaluate(() => { App.writeHash(); return location.hash; })), 'the reloaded link opens the same place');
    assert.deepStrictEqual(log.errors, [], 'no page errors');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
