// Another day from the picker keeps the moment (#t=), so it opens paused: from the first frame, not after a few seconds of the sample day.
// Play pressed while the day loads is kept, and a plain visit still plays.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(), browser = await chromium.launch();
  const visit = async (hash, press) => {
    const { ctx, page: p, log } = await open(url, browser, { width: 390, height: 780, isMobile: true, hasTouch: true, throttle: false });
    let go; const held = new Promise((r) => { go = r; }); await p.route('**/*.zip', async (rt) => { await held; await rt.continue(); });
    await p.goto(url + '?intro=0&run=v2-2027-07-05' + hash); await p.waitForFunction(() => App.views.mini, null, { timeout: 60000 }); await p.waitForTimeout(1500);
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
    v = await visit(''); assert.ok(v.before.playing && v.after.playing, 'a plain visit plays');
    console.log('ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
