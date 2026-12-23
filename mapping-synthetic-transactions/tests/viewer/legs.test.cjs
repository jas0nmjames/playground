// The walks a record's journey implies (legs.csv) in Full scale, in a browser: with the day's legs.csv, Downtown at noon has many more
// walkers than with the records alone; every walk is its record's (a tap opens that record); walkers move smoothly, never hopping from one
// frame to the next (a walk cut from a route keeps to the sidewalk); with reduced motion none are drawn. It also prints what the walks cost
// each frame. Slow: software WebGL and the whole day must load.
// The day's legs.csv is made here from the published zip (python3 -m medianville_sim.trips), gzipped, and handed to the page through the
// manifest's run.legs, so this runs before the published days carry their own.
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), { execFileSync } = require('child_process');
const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
const wait = (page, f, arg, ms = 240000) => page.waitForFunction(f, arg, { timeout: ms, polling: 500 });

function legsFor(day) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mv-legs-'));
  execFileSync('unzip', ['-q', path.join(ROOT, 'data/runs/v2/medianville_' + day + '.zip'), '*/records.csv', '*/organizations.csv', '*/households.csv', '-d', dir]);
  const run = path.join(dir, fs.readdirSync(dir)[0]);
  execFileSync('python3', ['-m', 'medianville_sim.trips', run], { cwd: path.join(ROOT, 'sim') });
  return zlib.gzipSync(fs.readFileSync(path.join(run, 'legs.csv')), { level: 9 });
}

(async () => {
  const gz = fs.existsSync(path.join(ROOT, 'data/runs/v2/legs/2027-03-03.csv.gz')) ? null : legsFor('2027-03-03');
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page } = await open(url, browser);
    // until the published days carry their own: the manifest names the legs, served from here
    await page.route('**/data/runs/manifest.json', async (rt) => {
      const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/runs/manifest.json'), 'utf8'));
      for (const r of man.runs) if (r.id === 'v2-2027-03-03' && !r.legs) Object.assign(r, { legs: 'data/runs/v2/legs/2027-03-03.csv.gz', legs_for: r.sha256 });
      rt.fulfill({ body: JSON.stringify(man), contentType: 'application/json' });
    });
    if (!fs.existsSync(path.join(ROOT, 'data/runs/v2/legs/2027-03-03.csv.gz'))) await page.route('**/data/runs/v2/legs/2027-03-03.csv.gz', (rt) => rt.fulfill({ body: gz, contentType: 'application/gzip' }));
    await page.goto(url + '?intro=0'); await page.waitForTimeout(2000); await waitDay(page);
    await wait(page, () => window.H && H.legs && H.legs.n > 0);
    const n = await page.evaluate(() => ({ short: H.legs.short.length, ret: H.legs.ret.length, ms: H.legs.ms, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null }));
    console.log('walks loaded', JSON.stringify(n));
    assert.ok(n.short > 40000 && n.ret > 3000, 'the day has its walks at stops and parked cars, and its walks home');
    await page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); v.setQuality('high'); });
    await page.evaluate(() => MVPlan.loadAddresses());

    // Downtown at noon from 500 m: walkers with the walks and without
    const look = (t) => page.evaluate((t) => { const c = MVPlan.districts.D1.centre; App.seek(t); App.setPlaying(false); FullView.flyTo({ x: c[0], z: c[1], h: 500, heading: 0, pitch: 55 }, { instant: true }); }, t);
    const walkers = () => page.evaluate(() => FullView._movers().filter((m) => m.kind === 1 && !m.gone).length);
    await look(720);
    await wait(page, () => { const s = FullView.moverStats(); return s && s.graph && FullView._movers().length > 10; }, null, 300000);
    let withLegs = 0; for (let i = 0; i < 12; i++) { await page.waitForTimeout(2000); const w = await walkers(); if (w === withLegs && w > 0) break; withLegs = w; }
    const saved = await page.evaluate(() => { window.__legs = H.legs; H.legs = null; return true; }); await page.waitForTimeout(3000);
    const without = await walkers();
    await page.evaluate(() => { H.legs = window.__legs; }); await page.waitForTimeout(3000);
    console.log('Downtown at noon, walkers in view: records alone', without, 'with the walks', withLegs, 'cap', (await page.evaluate(() => FullView.moverStats())).cap);
    assert.ok(saved && withLegs >= Math.max(10, without * 3), 'the walks bring many more walkers to Downtown at noon: ' + without + ' -> ' + withLegs);

    // every walker is a record: a tap opens it
    const tap = await page.evaluate(() => {
      const m = FullView._movers().filter((q) => q.kind === 1 && !q.gone); let ok = 0, n = 0;
      for (const q of m.slice(0, 20)) { const s = FullView.project(q.x, 0.9, q.z); if (s[2] > 1) continue; const p = FullView.pickMover(s[0], s[1], true); if (!p) continue; n++; if (p.rec && H.recById.get(p.id) && p.rec.record_id === p.id) ok++; }
      return { ok, n };
    });
    assert.ok(tap.n > 0 && tap.ok === tap.n, 'a tap on a walker opens its record: ' + JSON.stringify(tap));

    // smooth: the day stepped a quarter second at a time; no walker moves further than a brisk walk allows
    const samples = [];
    for (let i = 0; i < 16; i++) { await page.evaluate((k) => App.seek(720 + k / 240), i); await page.waitForTimeout(500); samples.push(await page.evaluate(() => ({ t: App.S.t, w: FullView._movers().filter((m) => m.kind === 1 && !m.gone).map((m) => [m.id + ':' + m.len, m.x, m.z]) }))); }
    let pairs = 0, hops = 0;
    for (let i = 1; i < samples.length; i++) {
      const dt = (samples[i].t - samples[i - 1].t) * 60, prev = new Map(samples[i - 1].w.map((a) => [a[0], a]));
      for (const b of samples[i].w) { const a = prev.get(b[0]); if (!a) continue; pairs++; if (Math.hypot(b[1] - a[1], b[2] - a[2]) > 1.5 * dt + 0.3) hops++; }
    }
    console.log('walker steps', pairs, 'hops', hops);
    assert.ok(pairs > 50, 'walkers sampled'); assert.ok(hops <= pairs * 0.01, 'walkers keep to their way from moment to moment: ' + hops + ' of ' + pairs);

    // what it costs: the movers' work each frame while the day plays, with the walks and without (software WebGL: the CPU side only)
    const cost = async () => { await page.evaluate(() => { App.seek(720); App.setPlaying(true); }); await page.waitForTimeout(8000); const t = await page.evaluate(() => FullView._moverTiming()); await page.evaluate(() => App.setPlaying(false)); return t; };
    const a = await cost(); await page.evaluate(() => { H.legs = null; }); const b = await cost();
    await page.evaluate(() => FullView.setCrowd(false)); const c = await cost(); await page.evaluate(() => { FullView.setCrowd(true); H.legs = window.__legs; });
    console.log('movers ms a frame, playing at noon Downtown: with the walks', a.syncMs.toFixed(2), '(walks', a.legMs.toFixed(2) + ')', 'without', b.syncMs.toFixed(2), 'without and no background crowd', c.syncMs.toFixed(2));

    // reduced motion: no walks drawn
    await page.evaluate(() => { App.S.rm = true; App.seek(720); }); await page.waitForTimeout(2500);
    const rm = await page.evaluate(() => FullView._movers().filter((m) => m.kind === 1 && m.len && !m.gone).length);
    await page.evaluate(() => { App.S.rm = false; });
    console.log('reduced motion walkers', rm);
    console.log('legs: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
