// How a failure is marked (decision 3.111, city/fail-marks.js): a full flag for a few seconds where something has just failed, two at most, then a small
// one; full flags again up close and while Activity shows only failures; none at all while Activity leaves failures out. Nothing is dropped from the counts.
const assert = require('assert'); const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    const o = await open(url, browser, { width: 900, height: 640 }), page = o.page; await page.goto(url + '?intro=0'); await waitDay(page);
    const frames = (n = 3) => page.evaluate((n) => new Promise((ok) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : ok()); f(); }), n);
    const press = async (...ks) => { await page.evaluate((ks) => ks.forEach((k) => document.querySelector(`.filters [data-k=${k}]`).click()), ks); await frames(); };
    const OTHERS = ['purchase', 'income', 'bill', 'service', 'unpaid'];

    // ---- the rules by themselves ----
    const r = await page.evaluate(() => {
      const F = MVFail, S = { t: 100, animNow: 50, rm: false, selPin: null, filters: new Set(['fail', 'bill']) }, pins = new Map(['a', 'b', 'c'].map((key) => [key, { key, last: 100, born: 50, vis: 1 }]));
      F.tick(S, 'test', pins, () => true); const at = (dt, k = 'a') => { S.animNow = 50 + dt; F.tick(S, 'test', pins, () => true); return F.up(S, 'test', pins.get(k), 0); };
      const out = { up: F.news.test.size, now: at(1), third: at(1, 'c'), folding: at(F.NOTICE - 0.3), after: at(F.NOTICE + 0.1), near: F.up(S, 'test', pins.get('a'), 1), mark: [100, 105, 107, 108.1].map((t) => F.mark({ ...S, t }, 'full', pins.get('a'))), size: [100, 102.75, 103.1].map((t) => F.size({ ...S, t }, 'mini', pins.get('a'), 0) / F.SMALL.mini) };
      S.animNow = 60; pins.get('b').born = 60; F.tick(S, 'test', pins, () => false); out.offScreen = F.news.test.size; delete F.news.test; return out;
    });
    assert.strictEqual(r.up, 2, 'two flags at most'); assert.strictEqual(r.now, 1); assert.strictEqual(r.third, 0, 'a third failure starts with its small flag'); assert.ok(r.folding > 0 && r.folding < 1); assert.strictEqual(r.after, 0, 'then it has settled'); assert.strictEqual(r.near, 1, 'up close the flag stands');
    assert.deepStrictEqual(r.mark, [1, 1, 0.5, 0], 'in Full scale a small flag stands for six minutes and is gone at eight'); assert.deepStrictEqual(r.size.map((x) => +x.toFixed(2)), [1, 0.5, 0], 'in the Miniature it goes at three, with the other marks'); assert.strictEqual(r.offScreen, 0, 'a failure out of view takes no flag');

    // ---- the Miniature ----
    await page.evaluate(() => { App.setPlaying(false); App.seek(848); }); await frames();
    const mini = () => page.evaluate(() => ({ flags: MiniView._flags().filter((f) => !f.small).length, small: MiniView._flags().filter((f) => f.small).length, recent: [...App.S.pins.values()].filter((p) => App.S.t - p.last < 2.9).length, up: [...App.S.pins.values()].filter((p) => p.vis > 0).length, total: [...App.S.pins.values()].reduce((a, p) => a + p.recs.length, 0), cum: H.cum.fails[App.S.idx] }));
    const m0 = await mini(); assert.ok(m0.up > 15, 'a busy minute: ' + m0.up); assert.strictEqual(m0.flags, 0, 'after a jump in time everything has settled'); assert.ok(m0.small >= m0.recent && m0.recent > 5, `as small flags: ${m0.small} of ${m0.recent}`);
    const tapped = await page.evaluate(() => { const all = MiniView._flags().filter((f) => f.small).map((f) => ({ f, q: MiniView.project(...f.at) })).filter((o) => o.q[0] > 0 && o.q[0] < innerWidth && o.q[1] > 0 && o.q[1] < innerHeight); const hit = all.map((o) => (MiniView.pickPin(o.q[0] + 6, o.q[1] - 4, App.S) || {}).key === o.f.key); return hit.filter(Boolean).length / hit.length; }); assert.ok(tapped > 0.8, 'a small flag can be tapped: ' + tapped);
    await press('fail'); const off = await mini(); assert.strictEqual(off.flags + off.small + off.up, 0, 'Failures off hides every flag'); assert.strictEqual(off.total, off.cum, 'and still counts them');
    await press('fail', ...OTHERS); const only = await mini(); assert.strictEqual(only.flags, m0.up, 'only failures: every recent flag is full size');
    await press(...OTHERS); await page.evaluate(() => { const p = [...App.S.pins.values()].find((p) => p.vis > 0); App.cam.x = p.x; App.cam.z = p.z; App.cam.zoom = App.ZMAX; }); await frames(6);
    assert.strictEqual((await mini()).flags, m0.up, 'zoomed in, the flags stand with their counts'); await page.evaluate(() => { App.cam.zoom = 1; Object.assign(App.cam, H.homeCam()); });
    // the fastest speed used to stand a flag at nearly every place
    await page.evaluate(() => { App.S.speed = 1000 / 60; App.setPlaying(true); }); let most = 0, any = 0; for (let i = 0; i < 8; i++) { await page.waitForTimeout(400); const n = (await mini()).flags; most = Math.max(most, n); any += n; }
    await page.evaluate(() => { App.setPlaying(false); App.S.speed = 1 / 60; }); assert.ok(any > 0 && most <= 2, 'at 1000×, one or two flags: ' + most);

    // ---- Full scale from above ----
    await page.evaluate(async () => { App.seek(848); await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; const shown = App.setView('full'); await v.load(); await shown; v.autoQuality = false; v.setQuality('light'); await MVPlan.loadAddresses(); FullView.setCam({ x: 300, z: 480, h: 900, heading: 0.43, pitch: 42 }); });
    await page.waitForFunction(() => FullView._flags().length > 0, null, { timeout: 60000 }); await frames();
    const full = () => page.evaluate(() => { const f = FullView._flags(); return { flags: f.filter((x) => x.full).length, marks: f.filter((x) => !x.full).length, up: [...MVPlan.pins.values()].filter((p) => p.vis > 0 && App.S.t - p.last < 7.9).length }; });
    const f0 = await full(); assert.strictEqual(f0.flags, 0); assert.ok(f0.marks >= f0.up && f0.up > 20, `every place with a recent failure keeps a small flag: ${f0.marks} of ${f0.up}`);
    await press('fail'); const fo = await full(); assert.strictEqual(fo.flags + fo.marks, 0, 'Failures off hides them here as well'); await press('fail');
    // one that has just failed stands a full flag, then settles, and its small flag opens the place
    const key = await page.evaluate(() => { const [w, h] = FullView.size(), c = FullView._flags().map((f) => ({ f, q: FullView.project(...f.at) })).find((o) => o.f.m > 0.9 && o.q[2] < 1 && o.q[0] > w * 0.3 && o.q[0] < w * 0.8 && o.q[1] > h * 0.3 && o.q[1] < h * 0.7); MVPlan.pins.get(c.f.key).born = App.S.animNow; return c.f.key; }); await frames();
    const one = () => page.evaluate((k) => { const f = FullView._flags().find((x) => x.key === k), q = FullView.project(...f.at), hit = FullView.pickPin(q[0] + 5, q[1] + 5, App.S); return { k: f.k, m: f.m, full: f.full, hit: hit && hit.key }; }, key);
    const a = await one(); assert.ok(a.full && a.k > 0.8, 'just failed: its full flag'); await page.evaluate(() => { App.S.animNow += MVFail.NOTICE + 0.1; }); await frames();
    const b = await one(); assert.ok(!b.full && b.k <= 0.5 && b.k > 0.3 && b.m > 0.9, 'a few seconds later: its small one'); assert.strictEqual(b.hit, key, 'and it can be tapped');
    assert.deepStrictEqual(o.log.errors, []); console.log(`fail-marks ok: Miniature ${m0.up} places, Full scale ${f0.up}; at 1000× at most ${most} flags`);
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
