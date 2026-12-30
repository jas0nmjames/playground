// In Full scale you hear the place you stand in (decision 3.114; city/ear.js and sound.js). First the plan is asked what each place is like and the sound
// is rendered without speakers: Downtown is busier than a cul-de-sac, a car passes from one side to the other, high up it is dull and far, and birds,
// cicadas and crickets keep to their months and hours. Then the real Full scale, drawing nothing (stubs/three-nodraw.js), with the sound on: the cars
// heard one by one are the ones on the street, and they and the place fall silent when you rise, pause, or go back to the Miniature.
const assert = require('assert'), path = require('path');
const { chromium, serve, open, waitDay } = require('./helper.cjs'), { start } = require('./stubs/shell.cjs');

async function places() {
  const t = await start({ day: true, opening: true }), p = t.page;
  try {
    const r = await p.evaluate(async () => {
      App.setPlaying(false); await MVPlan.loadAddresses(); const E = MVEar, D = MVDay.D, on = (kind, d) => { for (const r of MVPlan.county.roads) if (r.kind === kind) for (let i = 1; i < r.pts.length; i++) { const x = (r.pts[i][0] + r.pts[i - 1][0]) / 2 + 7, z = (r.pts[i][1] + r.pts[i - 1][1]) / 2 + 7; if (MVPlan.districtAt(x, z) === d) return { x, z, h: 1.7, heading: 0 }; } };
      const hear = (at, m) => E.hour(E.place(at), m), town = on('avenue', 'D1'), court = on('court', 'D3'), field = on('section', 'D6'), up = { ...town, h: 900 }, day = [D.iso, D.weather], out = { iso: D.iso };
      out.noon = { town: hear(town, 720), court: hear(court, 720), field: hear(field, 720), up: hear(up, 720) }; out.night = hear(field, 1320); out.dawn = hear(court, D.rise * 60 + 12);
      // a road on the right by its bearing, on the left when you turn round
      const at = { x: 0, z: 0, h: 1.7, heading: 0 }; out.side = [E.side(at, 50, 0), E.side({ ...at, heading: Math.PI }, 50, 0), E.side({ ...at, heading: Math.PI / 2 }, 0, -50), E.behind(at, 0, 50), E.behind(at, 0, -50)];
      MVDay.set('2027-01-19', 'ordinary'); out.winter = { night: hear(field, 1320), noon: hear(court, 720) }; MVDay.set(day[0], day[1]);
      // rendered: the level in dB, and the share of it above 2 kHz
      const go = async (m, o) => { const b = await MedianvilleSound._offline(m, 7, 1 / 60, { raw: true, recs: false, ...o }), sr = 44100, L = (ch, a, z) => { let q = 0; const d = b.data[ch], i0 = a * sr, i1 = z * sr; for (let i = i0; i < i1; i++) q += d[i] * d[i]; return 10 * Math.log10(q / (i1 - i0) + 1e-12); };
        let hi = 0, all = 0; for (const d of b.data) { let y = 0; const k = 1 - Math.exp((-2 * Math.PI * 2000) / sr); for (let i = sr; i < d.length; i++) { y += k * (d[i] - y); hi += (d[i] - y) ** 2; all += d[i] * d[i]; } } return { peak: b.peak, db: +L(0, 2, 7).toFixed(1), left: [L(0, 1, 3), L(0, 4, 6)], right: [L(1, 1, 3), L(1, 4, 6)], bright: +(hi / all).toFixed(3) }; };
      const pass = (t) => [{ id: 'c', kind: 'car', x: court.x + 12 * (t - 3.5), z: court.z - 5, d: 0 }];
      [out.mini, out.town, out.court, out.up, out.car] = await Promise.all([go(720, {}), go(720, { at: town }), go(720, { at: court }), go(720, { at: up }), go(720, { at: court, movers: pass })]);
      return out;
    });
    console.log('places', JSON.stringify({ mini: r.mini, town: r.town, court: r.court, up: r.up, car: r.car }));
    const { town, court, field, up } = r.noon;
    assert.ok(town.traffic > court.traffic * 2 && town.voices > court.voices * 3 && court.voices > field.voices, 'Downtown at noon is busier than a cul-de-sac, and that than the fields: ' + JSON.stringify(r.noon));
    assert.ok(up.wind > town.wind && up.hiss < town.hiss * 0.3 && up.voices < town.voices * 0.3 && up.leaves < 0.01, 'from 900 m up the street is far below: ' + JSON.stringify(up));
    assert.strictEqual(r.iso, '2027-09-01'); assert.ok(court.cicadas > 0.5 && court.crickets === 0 && r.night.crickets > 0.5 && r.night.cicadas === 0 && r.night.birds < 0.02, 'September 1: cicadas by day, crickets after dark');
    assert.ok(r.dawn.birds > court.birds * 2, 'birds sing most at the day’s own sunrise'); assert.ok(r.winter.night.crickets === 0 && r.winter.noon.cicadas === 0 && r.winter.noon.leaves === 0, 'none of them in January, nor leaves');
    assert.ok(r.side[0] > 0.8 && r.side[1] < -0.8 && r.side[2] > 0.8 && r.side[3] && !r.side[4], 'east is on the right facing north, on the left facing south: ' + r.side);
    assert.ok(r.town.db > r.court.db + 4 && r.town.bright > r.mini.bright && r.up.bright < r.mini.bright, 'the street is louder Downtown and clearer than the Miniature, and duller from above');
    assert.ok(r.car.left[0] > r.car.right[0] + 3 && r.car.right[1] > r.car.left[1] + 3 && r.car.db > r.court.db + 5, 'a car going east passes from left to right: ' + JSON.stringify(r.car));
    for (const k of ['mini', 'town', 'court', 'up', 'car']) assert.ok(r[k].peak < 0.5, k + ' stays well clear of clipping');
    assert.deepStrictEqual(t.log.errors, []);
  } finally { await t.stop(); }
}

async function street() {
  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { webgl: false, throttle: false });
    await page.route((u) => u.pathname.endsWith('/three.module.min.js') && !u.search, (rt) => rt.fulfill({ path: path.join(__dirname, 'stubs', 'three-nodraw.js'), contentType: 'application/javascript' }));
    await page.goto(url + '?intro=0'); await waitDay(page);
    await page.evaluate(async () => { // Full scale by itself: this test runs its frames and the sound's, at their own pace
      await import('./city/fullscale.js'); const F = window.FullView, S = App.S; App.setPlaying(false); MVPlan.chunk = () => new Promise(() => {});
      F.mount(document.getElementById('L-full')); await F.load(); await MVPlan.loadAddresses(); F.autoQuality = false; F.setQuality('high'); App.views.full = F;
      const frame = MedianvilleSound.frame; MedianvilleSound.frame = () => {}; // the page's own loop leaves the sound to this test
      window.go = async (secs, o = {}) => { S.view = o.view || 'full'; S.playing = !o.paused; S.rm = false; const end = performance.now() + secs * 1000; let last = performance.now(); while (performance.now() < end) { await new Promise((r) => setTimeout(r, 16)); const n = performance.now(), dt = (n - last) / 1000; last = n; if (!o.paused) S.t += (o.rate || 1 / 60) * dt; F.frame(S, dt, dt); S.view = o.view || 'full'; frame(dt); } S.playing = false; return MedianvilleSound._place(); };
      window.stand = (x, z, heading, h = 2) => { const b = h / Math.tan((Math.PI / 180) * 4); F.setCam({ x: x - Math.sin(heading) * b, z: z - Math.cos(heading) * b, h, heading, pitch: 4 }); };
    });
    await page.locator('body').press('s'); assert.ok(await page.evaluate(() => MedianvilleSound.on), 'S turns the sound on');
    const r = await page.evaluate(async () => { const F = FullView, S = App.S, out = {}; S.t = 1020; F.setCam({ x: 0, z: 0, h: 60, heading: 0, pitch: 42 }); await go(3);
      const cars = F._movers().filter((m) => m.kind !== 1 && !m.gone && !m.done && m.v > 0.05); out.cars = cars.length; const c = cars[Math.floor(cars.length / 2)]; stand(c.x + 40 * Math.cos(c.ry) + 5, c.z - 40 * Math.sin(c.ry) + 5, 0); // on the kerb ahead of one
      let most = 0, loud = 0, walk = 0; out.first = await go(0.4); for (let i = 0; i < 10; i++) { const s = await go(0.5); most = Math.max(most, s.cars.length); walk = Math.max(walk, s.walkers); for (const v of s.cars) loud = Math.max(loud, v.gain); const list = new Set(F.around(120).map((m) => m.id)); out.strange = (out.strange || 0) + s.cars.filter((v) => !list.has(v.id)).length; } Object.assign(out, { most, loud, walk });
      out.paused = await go(1.5, { paused: true }); out.fast = await go(1.5, { rate: 1000 / 60 / 10 });
      F.setCam({ x: 0, z: 0, h: 900, pitch: 42 }); out.up = await go(1); out.mini = await go(4, { view: 'mini' }); return out; });
    console.log('street', JSON.stringify(r));
    assert.ok(r.cars > 5, 'cars are out at 5 p.m.'); assert.ok(r.most >= 1 && r.most <= 6 && r.loud > 0.01, 'on the kerb the nearest cars are heard, six at most'); assert.strictEqual(r.strange, 0, 'and only cars that are there');
    assert.ok(r.paused.cars.every((v) => v.gain < 0.003), 'paused, nothing drives by'); assert.strictEqual(r.up.cars.length, 0, 'nor from high up'); assert.strictEqual(r.up.here.district, 'D1');
    assert.ok(!r.mini.here && !r.mini.playing, 'back in the Miniature the place is silent, and its sounds are unplugged'); assert.deepStrictEqual(log.errors.filter((l) => !/WebGL/i.test(l)), []);
  } finally { await browser.close(); srv.close(); }
}
(async () => { await Promise.all([places(), street()]); console.log('sound-place: ok'); })().catch((e) => { console.error(e); process.exit(1); });
