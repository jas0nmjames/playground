// The lights follow the records (decision 3.93): opening hours read as written, then on the storm day that a home without power is dark for exactly its
// outage in both cities, that businesses close, that night-shift homes keep other hours, and that Full scale draws fewer lit windows because of it.
const assert = require('assert'), path = require('path');
const { chromium, serve, open } = require('./helper.cjs');
(async () => {
  global.window = {}; require(path.join(__dirname, '..', '..', 'city', 'day-lights.js')); const { hoursOn } = global.window.MVLights;
  assert.deepStrictEqual([hoursOn('24h', 2), hoursOn('08:30-17:00', 0), hoursOn('Mo-Fr 08:00-17:00', 6), hoursOn('Mo-Fr 08:00-17:00', 1), hoursOn('We-Su 11:00-22:00', 0), hoursOn('We-Su 11:00-22:00', 2), hoursOn('Su,We 08:00-21:00', 3), hoursOn('15:00-01:00', 4), hoursOn('by appointment', 1), hoursOn('', 1)],
    [[0, 1440], [510, 1020], [0, 0], [480, 1020], [660, 1320], [0, 0], [480, 1260], [900, 1500], null, null]);

  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    const o = await open(url, browser, { width: 700, height: 450, throttle: false, reducedMotion: 'reduce' }), p = o.page;
    await p.goto(url + '?intro=0&run=v2-2027-01-19'); await p.waitForFunction(() => window.H && H.realLoaded, null, { timeout: 180000 });
    const a = await p.evaluate(() => {
      App.setPlaying(false); const L = MVLights, homes = [...H.party.values()].filter((x) => x.type === 'household' && x.info), orgs = [...H.party.values()].filter((x) => x.type === 'org' && x.hours), wrong = [], T = 1170;
      const recs = H.records.filter((r) => r.job_category === 'utilities.power_outage');
      for (const r of recs) { const q = L.rule(r._hh.id), mid = r._t + r.time_minutes / 2; if (mid < 1440 && L.state(q, mid)[0] !== 0) wrong.push(r._hh.id); if (r._t > 20 && L.out.get(r._hh.id)[0] * 6 > r._t - 6 && L.state(q, r._t - 12)[0] !== 1) wrong.push(r._hh.id); }
      const out = homes.filter((h) => L.state(L.rule(h.id), T)[0] === 0).length, open = (m) => orgs.filter((x) => L.state(L.rule(x.id), m)[1] > 1).length, night = homes.filter((h) => h.night);
      const wins = H.plan.wins, ruled = wins.filter((w) => w.rule).length, lit = wins.filter((w) => H.winLit(w, T)).length, dark = wins.filter((w) => w.rule && L.state(w.rule, T)[0] === 0), alone = night.find((h) => h.info.size === 1 && !L.out.has(h.id));
      return { recs: recs.length, homes: homes.length, wrong: wrong.length, out, night: night.length, alone: alone && [L.state(L.rule(alone.id), 1350)[1], L.state(L.rule(alone.id), 1140)[1]], open: [open(840), open(1260), open(1410)], orgs: orgs.length, wins: wins.length, ruled, lit, dark: dark.length, darkLit: dark.filter((w) => H.winLit(w, T)).length };
    });
    console.log(JSON.stringify(a));
    assert.ok(a.recs > 1000 && a.wrong === 0, 'every home is dark for its own outage'); assert.ok(a.ruled > a.wins * 0.9 && a.dark > 0 && a.darkLit === 0, 'the Miniature’s windows belong to someone, and none without power is lit');
    assert.ok(a.open[0] > a.open[1] && a.open[1] > a.open[2], 'businesses close through the evening'); assert.ok(a.night > 500 && a.alone[0] === 0 && a.alone[1] > 0, 'a night worker who lives alone is out late in the evening');

    // Full scale, over the building block with the most homes out at 7:30 PM
    const f = await p.evaluate(async () => {
      await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); await MVPlan.loadAddresses(); v.autoQuality = false; v.setQuality('balanced');
      const T = 1170, cells = new Map(); let best = null; App.seek(T);
      for (const [id, b] of MVPlan.addr.bld) { if (b.households.length !== 1 || b.orgs.length || MVLights.state(MVLights.rule(b.households[0]), T)[0]) continue; const k = Math.floor(b.x / 120) + '_' + Math.floor(b.z / 120), l = cells.get(k) || cells.set(k, []).get(k); l.push({ id, x: b.x, z: b.z, hh: b.households[0] }); if (!best || l.length > best.length) best = l; }
      window._best = best; window._cam = { x: best.reduce((n, b) => n + b.x, 0) / best.length, z: best.reduce((n, b) => n + b.z, 0) / best.length, h: 70, heading: 0.3, pitch: 35 }; return best.length;
    });
    await p.waitForTimeout(6000); await p.evaluate(() => FullView.setCam(window._cam)); // the opening flight ends first
    await p.waitForFunction(() => { const r = window._best.map((b) => FullView._lit(b.id)); return r.every((x) => x.windows && x.rules.length); }, null, { timeout: 90000 });
    const g = await p.evaluate(() => window._best.map((b) => ({ ...FullView._lit(b.id), want: MVLights.rule(b.hh).join() })));
    for (const x of g) assert.ok(x.rules.includes(x.want), 'its windows carry its household’s outage: ' + JSON.stringify(x));
    const lit = async (name) => { await p.waitForTimeout(2500); const shot = await p.locator('#L-full canvas').first().screenshot(process.env.SHOTS ? { path: path.join(process.env.SHOTS, name + '.png') } : {}); return p.evaluate(async (b64) => { const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()), c = new OffscreenCanvas(im.width, im.height).getContext('2d'); c.drawImage(im, 0, 0); const d = c.getImageData(0, 0, im.width, im.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i] - d[i + 2] > 40) n++; return n; }, shot.toString('base64')); };
    const now = await lit('records'); await p.evaluate(() => FullView._unlit()); const before = await lit('hour-alone');
    console.log('homes out in view', f, 'warm pixels', now, 'against', before); assert.ok(now < before - 8, 'fewer windows are lit where the power is out');
    assert.deepStrictEqual(o.log.errors, []); await o.ctx.close();

    // a phone lets go of a chunk's arrays once they are drawn (decision 3.92), and builds Full scale only once the day is in (3.96): asked for before
    // that it says so and builds nothing, and then every chunk it shows is lit by the records
    const ph = await open(url, browser, { width: 390, height: 844, throttle: false, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }), q = ph.page; let go; const held = new Promise((r) => { go = r; });
    await q.route('**/*.zip*', async (rt) => { await held; await rt.continue(); }); await q.goto(url + '?intro=0&run=v2-2027-01-19'); await q.waitForFunction(() => window.App && App.views && App.views.mini, null, { timeout: 60000 });
    await q.evaluate(async () => { App.setPlaying(false); App.setView('full'); await new Promise((r) => setTimeout(r, 3000)); });
    const early = await q.evaluate(() => ({ built: !!App.views.full, says: document.querySelector('#L-full .loading').textContent, real: !!H.realLoaded })); go();
    await q.waitForFunction(() => { if (!App.views.full) return false; const c = App.views.full._litChunks(); return H.realLoaded && c.lit >= 2 && c.lit === c.shown; }, null, { timeout: 120000 });
    console.log('phone', JSON.stringify(early), JSON.stringify(await q.evaluate(() => App.views.full._litChunks()))); assert.ok(!early.real && !early.built && /Loading the day/.test(early.says), 'nothing is built before the day is in');
    assert.deepStrictEqual(ph.log.errors, []);
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
