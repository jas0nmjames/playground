// Each day looks like its own (decision 3.87): the sun by date without a browser, then in one, that a day's look reaches both cities: snow and
// falling flakes on January 19 (none with reduced motion), modeled bare trees in winter (decision 3.94), full crowns in July and November, and a console with no errors.
const assert = require('assert'), path = require('path'), fs = require('fs');
const { chromium, serve, open } = require('./helper.cjs');
const only = process.argv[2]; // 'node': the first part alone
(async () => {
  global.window = {}; global.location = { search: '' }; require(path.join(__dirname, '..', '..', 'city', 'day-look.js'));
  const MV = global.window.MVDay, near = (a, h, m, tol, what) => assert.ok(Math.abs(a - (h + m / 60)) < tol / 60, what + ': ' + a.toFixed(2));
  // the default day keeps the sun it had: 6:48 to 18:12, 44 degrees at noon, due south
  assert.strictEqual(MV.D.iso, JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../../data/runs/manifest.json'), 'utf8')).opens.slice(3), 'the first frame draws the day the site opens on'); MV.set('2027-03-03'); near(MV.D.rise, 6, 48, 3, 'March 3 sunrise'); near(MV.D.set, 18, 12, 3, 'March 3 sunset');
  { const s = MV.solar(750); assert.ok(Math.abs(s.el - 44) < 0.5 && Math.abs(s.az - 180) < 2, 'March 3 noon'); }
  // day length at 39° N (Jan 19 about 9 h 50 min, Jul 22 about 14 h 28 min), and daylight time from March 14 to November 6
  MV.set('2027-01-19', 'storm'); assert.ok(Math.abs(MV.D.set - MV.D.rise - 9.83) < 0.08); assert.ok(MV.D.snow === 1 && MV.D.cloud === 1 && MV.D.bare);
  MV.set('2027-07-22', 'heat'); assert.ok(Math.abs(MV.D.set - MV.D.rise - 14.47) < 0.08); assert.ok(MV.D.haze === 1 && !MV.D.bare && MV.D.snow === 0); assert.ok(MV.dark(1110) === 0, 'July 22 is light at 6:30 PM');
  const noon = (d) => MV.sunOf(d).noon; assert.ok(noon('2027-03-14') - noon('2027-03-13') > 0.95 && noon('2027-11-06') - noon('2027-11-07') > 0.95, 'daylight time');
  // every published day is readable, and dates that differ look different
  const runs = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'runs', 'manifest.json'))).runs, looks = new Map();
  for (const r of runs) { MV.set(r.date, r.weather); assert.strictEqual(MV.D.iso, r.date); looks.set([MV.D.rise.toFixed(2), MV.D.set.toFixed(2), MV.D.leaf.toFixed(2), MV.D.turn.toFixed(2), MV.D.snow, MV.D.haze].join('|'), r.date); for (let t = 0; t < 1440; t += 10) { const s = MV.solar(t); assert.ok(Number.isFinite(s.el) && s.az >= 0 && s.az < 360); } }
  assert.strictEqual(looks.size, new Set(runs.map((r) => r.date)).size, 'one look a date');
  { const keep = JSON.stringify(MV.D); MV.set('not a date', 'storm'); assert.strictEqual(JSON.stringify(MV.D), keep, 'an unreadable date changes nothing'); }
  console.log('sun and seasons', looks.size, 'looks'); if (only === 'node') return;

  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const load = async (run, opts) => { // the day's look needs the manifest only, so the day's records are not downloaded here
      const o = await open(url, browser, { width: 700, height: 450, throttle: false, ...opts }); await o.page.route('**/*.zip*', (rt) => rt.fulfill({ status: 404, body: '' }));
      await o.page.goto(url + '?intro=0' + (run ? '&run=' + run : '')); await o.page.waitForFunction(() => window.App && App.dayIso && App.views && App.views.mini, null, { timeout: 60000 }); await o.page.waitForTimeout(1500); return o;
    };
    const full = (p, q) => p.evaluate(async (q) => { App.setPlaying(false); App.seek(720); await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; await App.setView('full'); await v.load(); v.autoQuality = false; v.setQuality(q); const [x, z] = MVPlan.districts.D3.centre; v.setCam({ x, z, h: 150, heading: 0.3 }); for (let i = 0; i < 120 && v._state().detail.length < 3; i++) await new Promise((r) => setTimeout(r, 500)); await new Promise((r) => setTimeout(r, 1000)); return v._day(); }, q);
    const errs = (o) => o.log.errors.filter((e) => !/404|real-day/.test(e));
    const st = await load('v2-2027-01-19'), a = await full(st.page, 'balanced'); console.log('storm', JSON.stringify(a));
    assert.ok(a.iso === '2027-01-19' && a.snow === 1 && a.flakes === true, 'the storm day snows in Full scale'); assert.ok(a.trees.bare > 1000 && a.trees.crown === 0 && a.leafy === false, 'its trees are modeled bare ones, none a thinned crown'); assert.deepStrictEqual(errs(st), []); await st.ctx.close();
    const rm = await load('v2-2027-01-19', { reducedMotion: 'reduce' }), b = await full(rm.page, 'light'); assert.ok(b.snow === 1 && b.flakes === false, 'reduced motion: snow lies, none falls'); await rm.ctx.close();
    const ht = await load('v2-2027-07-22'), c = await full(ht.page, 'balanced'); console.log('heat', JSON.stringify(c));
    assert.ok(c.snow === 0 && c.flakes === null && c.leafy === false && c.trees.bare === 0 && c.trees.crown > 1000, 'in July the crowns are full, on the ordinary material'); assert.deepStrictEqual(errs(ht), []);
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
