// Lens blocks on the Miniature (decision 4.11): nothing from the lens is on the board until a record or household is
// selected; then only its block's tiles (data/plan/v3/lens-footprints.json) are outlined, or its district's cells when it
// is off the mapped blocks, and the details sheet's "Open in systems lens" row counts the block's circumstances by layer.
const assert = require('assert');
const fs = require('fs'), path = require('path');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const FOOT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'plan', 'v3', 'lens-footprints.json'), 'utf8')).blocks;
(async () => {
  // the file: every block has tiles inside its own district, and they hold three quarters of its households
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'plan', 'v3', 'miniature.js'), 'utf8');
  const board = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
  const distOf = (x, y) => { const c = board.cells.find((c) => x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h); return c && c.district; };
  assert.strictEqual(Object.keys(FOOT).length, 6, 'six blocks');
  for (const [id, f] of Object.entries(FOOT)) {
    assert.ok(f.tiles.length >= 1, id + ' has tiles');
    for (const [x, y] of f.tiles) assert.strictEqual(distOf(x, y), f.district, `${id} tile ${x},${y} is in ${f.district}`);
    assert.ok(f.on_tiles >= 0.75 * f.households, id + ' holds three quarters of its households');
  }
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await waitDay(page);
    await page.waitForFunction(() => App.Hash && App.Hash.ready && App.Lens && App.Lens.foot, null, { timeout: 30000 }).catch(() => {});
    const none = await page.evaluate(() => window.MiniView.outlined());
    assert.strictEqual(none, null, 'no outline before anything is selected');

    const pick = await page.evaluate(() => {
      const on = H.records.find((r) => r._blk && r._t > 600), off = H.records.find((r) => !r._blk && r.district && r._t > 600);
      return { on: on && { id: on.record_id, blk: on._blk, t: on._t }, off: off && { id: off.record_id, d: off.district, t: off._t } };
    });
    console.log('records', pick);
    assert.ok(pick.on && pick.off, 'a record on a block and one off the blocks');

    const openRec = async (id) => {
      await page.evaluate((id) => { history.replaceState(history.state, '', location.pathname + location.search + '#record=' + encodeURIComponent(id)); App.Hash.ready = false; App.Hash.last = null; App.openFromHash(); }, id);
      await page.waitForFunction((id) => App.S.selId === id, id, { timeout: 10000 });
      await page.waitForTimeout(300);
    };
    await openRec(pick.on.id);
    const a = await page.evaluate(() => ({ o: window.MiniView.outlined(), lc: (document.querySelector('#sheet-body .go small.lc') || {}).textContent || '' }));
    console.log('on the block', a);
    assert.ok(a.o && !a.o.district, 'the block is outlined');
    assert.strictEqual(a.o.tiles, FOOT[pick.on.blk].tiles.length, 'with its own tiles');
    assert.ok(/\d+ (economic|political|built and natural|social|historical)/.test(a.lc), 'the lens row counts the layers');

    await openRec(pick.off.id);
    const b = await page.evaluate(() => ({ o: window.MiniView.outlined(), lc: (document.querySelector('#sheet-body .go small.lc') || {}).textContent || '' }));
    console.log('off the block', b);
    assert.ok(b.o && b.o.district, "the district's cells are outlined");
    assert.ok(/^Across the district: /.test(b.lc), 'the lens row counts the district tier');

    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    await page.evaluate(() => { while (App.Sheet.stack.length) App.Sheet.close ? App.Sheet.close() : App.Sheet.stack.pop(); });
    await page.waitForTimeout(300);
    const c = await page.evaluate(() => ({ o: window.MiniView.outlined(), n: App.Sheet.stack.length }));
    console.log('closed', c);
    if (!c.n) assert.strictEqual(c.o, null, 'the outline goes with the selection');
    assert.deepStrictEqual(log.errors, [], 'no page errors');
    console.log('ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
