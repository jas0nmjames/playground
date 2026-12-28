// Every day in the day menu opens on the map sheet and in Full scale without a console or page error (M8 track C5).
// The days are the manifest's runs (data/runs/manifest.json: v1's baseline and v2's 19), each opened by ?run=<id>, as the day menu does.
// About 20 s a day under software rendering, so about 7 minutes in all. MV_DAYS=id,id limits it; MV_DAYS=sample checks four.
const assert = require('assert'), fs = require('fs'), path = require('path');
const { chromium, ROOT, serve, open, waitDay } = require('./helper.cjs');

(async () => {
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'runs', 'manifest.json'), 'utf8'));
  const all = man.runs.map((r) => r.id);
  const by = [...man.runs].sort((a, b) => a.records - b.records);
  const sample = [...new Set([man.default, by[0].id, by[by.length - 1].id, man.runs.find((r) => r.class === 'storm').id])];
  const want = !process.env.MV_DAYS || process.env.MV_DAYS === 'all' ? all : process.env.MV_DAYS === 'sample' ? sample : process.env.MV_DAYS.split(',');
  const { srv, url } = await serve({ opening: true }); const browser = await chromium.launch();
  const rows = [];
  try {
    for (const id of want) {
      assert.ok(all.includes(id), 'a day in the manifest: ' + id);
      const t0 = Date.now(); const { page, log, ctx } = await open(url, browser);
      let ok = true, note = '';
      try {
        await page.goto(url + '?intro=0&run=' + id); await waitDay(page);
        const day = await page.evaluate(() => ({ n: H.records ? H.records.length : null, run: (window.App && App.dayIso) || null, fails: H.cum && H.cum.fails ? H.cum.fails[H.cum.fails.length - 1] : null }));
        // the map sheet over the Miniature
        await page.evaluate(() => { App.seek(18 * 60); MapSheet.open({ mode: 'mini', centre: [300, 480], footprint: [[-300, 100], [900, 100], [900, 800], [-300, 800]] }); });
        await page.waitForFunction(() => MapSheet.isOpen() && !document.querySelector('.mv-load:not([hidden])'), null, { timeout: 240000, polling: 500 });
        await page.waitForTimeout(1500);
        const sheet = await page.evaluate(() => { const s = MapSheet.stats(); MapSheet.close({ noHistory: true }); return s; });
        // Full scale
        await page.evaluate(async () => { await App.setView('full'); });
        await page.waitForFunction(() => window.FullView && FullView._state && FullView._state().loaded, null, { timeout: 300000, polling: 1000 });
        await page.waitForFunction(() => FullView._state().detail.length >= 1, null, { timeout: 240000, polling: 1000 }).catch(() => {});
        await page.waitForTimeout(3000);
        const full = await page.evaluate(() => ({ detail: FullView._state().detail.length, cam: FullView.getCam() }));
        console.log(id, JSON.stringify({ day, sheet, full: { detail: full.detail, h: Math.round(full.cam.h) }, s: Math.round((Date.now() - t0) / 1000) }));
        assert.ok(day.n == null || day.n > 1000, 'the day loaded');
        assert.ok(full.detail >= 1, 'Full scale built detail chunks');
      } catch (e) { ok = false; note = String(e.message || e).split('\n')[0]; }
      const errs = log.errors.filter((e) => !/Failed to load resource.*(favicon|fonts)/.test(e));
      rows.push({ id, ok: ok && !errs.length, errors: errs.length, note });
      if (!ok || errs.length) console.log('FAIL', id, note, errs.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); srv.close(); }
  console.log(rows.map((r) => `${r.ok ? 'ok  ' : 'FAIL'} ${r.id}${r.note ? ' ' + r.note : ''}${r.errors ? ' errors:' + r.errors : ''}`).join('\n'));
  assert.ok(rows.every((r) => r.ok), 'every day opens on the map sheet and in Full scale without errors');
  console.log('days: ok (' + rows.length + ' of ' + all.length + ')');
})().catch((e) => { console.error(e); process.exit(1); });
