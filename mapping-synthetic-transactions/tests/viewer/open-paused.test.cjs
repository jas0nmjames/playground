// Another day from the picker keeps the moment (#t=), so it opens paused: from the first frame, not after a few seconds of the sample day.
// Play pressed while the day loads is kept, and a plain visit still plays.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(), browser = await chromium.launch();
  const visit = async (hash, press) => {
    const { ctx, page: p, log } = await open(url, browser, { width: 390, height: 780, isMobile: true, hasTouch: true, throttle: false });
    let go; const held = new Promise((r) => { go = r; }); await p.route('**/*.zip*', async (rt) => { await held; await rt.continue(); });
    await p.goto(url + '?intro=0&run=v2-2027-07-05' + hash); await p.waitForFunction(() => window.App && App.views.mini && document.getElementById('runpick').dataset.ready, null, { timeout: 60000 }); await p.waitForTimeout(1500);
    const before = await p.evaluate(() => ({ playing: App.S.playing, t: App.S.t }));
    if (press) await p.evaluate(() => document.getElementById('play').click());
    go(); await p.waitForFunction(() => H.realLoaded, null, { timeout: 60000 }); await p.waitForTimeout(500);
    const after = await p.evaluate(() => ({ playing: App.S.playing, t: App.S.t }));
    assert.deepStrictEqual(log.errors, []); await ctx.close(); return { before, after };
  };
  try {
    let v = await visit('#view=mini&t=700');
    assert.deepStrictEqual(v, { before: { playing: false, t: 700 }, after: { playing: false, t: 700 } }, 'paused at the moment, before and after the day loads');
    v = await visit('#view=mini&t=700', true); assert.ok(!v.before.playing && v.after.playing && v.after.t > 700, 'Play pressed while loading is kept');
    // the bar never changes its mind: from the first paint, before the cities' scripts are in, it shows what it will show; and the speed is kept
    const { ctx, page: p, log } = await open(url, browser, { width: 390, height: 780, isMobile: true, hasTouch: true, throttle: false });
    await p.addInitScript(() => { window.__bar = []; const look = () => { const r = document.querySelector('input[name="speed"]:checked'), b = document.getElementById('play'); if (r && b && window.App) { const s = r.value + ' ' + b.getAttribute('aria-label') + ' ' + document.getElementById('clock').textContent; if (__bar[__bar.length - 1] !== s) __bar.push(s); } requestAnimationFrame(look); }; look(); });
    await p.route('**/three.module.min.js', async (rt) => { await new Promise((r) => setTimeout(r, 1500)); await rt.fallback(); });
    await p.route('**/*.zip*', () => {}); // the day stays on its way: a slow frame here would starve it, and leaving mid-load must be quiet too
    const settled = async () => { await p.waitForFunction(() => window.App && App.views.mini && document.getElementById('runpick').dataset.ready, null, { timeout: 60000 }); await p.waitForTimeout(1500); };
    await p.goto(url + '?intro=0&run=v2-2027-07-05#view=mini&t=700'); await settled(); assert.strictEqual((await p.evaluate(() => __bar)).length, 1, 'one state from first to last: ' + JSON.stringify(await p.evaluate(() => __bar)));
    for (const [id, value] of [['x10', '10'], ['x1000', '1000']]) {
      await p.evaluate((i) => document.getElementById(i).click(), id);
      const day = id === 'x10' ? 'v2-2027-09-01' : 'v2-2027-07-05';
      await Promise.all([p.waitForNavigation({ waitUntil: 'commit' }), p.evaluate((d) => { const s = document.getElementById('runpick'); s.value = d; s.dispatchEvent(new Event('change', { bubbles: true })); }, day)]);
      await settled(); const bar = await p.evaluate(() => __bar);
      assert.ok(bar.length === 1 && bar[0].startsWith(value + ' Play '), 'the new day keeps the speed, paused, from the first paint: ' + JSON.stringify(bar));
    }
    assert.deepStrictEqual(log.errors, []); await ctx.close();
    v = await visit(''); assert.ok(v.before.playing && v.after.playing, 'a plain visit plays');
    console.log('ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
