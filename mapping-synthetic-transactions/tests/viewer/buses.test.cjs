// Buses on their timetable and trips to work (project plan 1.9): city buses and school buses run from the plan's own lines, a tap lists the ride
// records that fit, reduced motion draws none, and trips to work (a legs.csv with org_id, simulator v3) move without pretending to be records.
//   node buses.test.cjs          the timetable (no browser), then both cities
const assert = require('assert'), path = require('path'), zlib = require('zlib'), fs = require('fs');
const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
const TR = require(path.join(ROOT, 'city', 'transit.js')), { Drive } = require(path.join(ROOT, 'city', 'route.js')), PLAN = path.join(ROOT, 'data', 'plan', 'v3');
const T = JSON.parse(fs.readFileSync(path.join(PLAN, 'transit.json'))), runs = JSON.parse(fs.readFileSync(path.join(PLAN, 'school-runs.json'))).runs;

function timetable() {
  const rides = [[450, 430], [465, 440], [500, 400]].flatMap(([t, m]) => Array.from({ length: 5 }, (_, i) => ({ _t: t + i * 0.1, time_minutes: m, record_id: 'S' + t + i, _hh: null }))), day = TR.buildDay(T, runs, rides);
  assert.strictEqual(T.routes.length, 6); assert.ok(T.routes.some((r) => r.id === '6' && /Larkin/.test(r.name) && r.headway === 30), 'Route 6 to Larkin every 30 minutes, as the systems lens says');
  assert.ok(day.city.every((t) => t.t0 >= 300 && t.t0 < 23 * 60), 'the last bus leaves before 11 PM');
  for (const R of T.routes) { assert.strictEqual(R.stops[0].name, 'Transit center'); assert.strictEqual(R.stops[R.stops.length - 1].name, 'Transit center'); assert.strictEqual(R.legs.length, R.stops.length - 1); }
  // no bus is in two places: one line's trips by the same bus never overlap
  const last = new Map(); for (const t of day.city) { const k = t.route.id + ':' + t.bus, p = last.get(k); assert.ok(!p || t.t0 >= p.t1 + p.wait - 1e-9, k + ' is back before it leaves again'); last.set(k, t); }
  // along a trip a bus never jumps and never turns on the spot, and it stands at every stop
  let far = 0, turn = 0; const trips = [...T.routes.map((R) => day.city.find((t) => t.route === R && t.t0 > 600)), ...day.school.filter((_, i) => i % 40 === 0)];
  for (const t of trips) { let q = null, stops = new Set(); for (let m = t.t0; m <= t.t1; m += 1 / 60) { const p = TR.place(t, m, Drive, {}); assert.ok(p && Number.isFinite(p.x + p.z), t.id); if (p.at !== null) stops.add(p.at); if (q) { far = Math.max(far, Math.hypot(p.x - q.x, p.z - q.z)); turn = Math.max(turn, Math.acos(Math.min(1, p.dx * q.dx + p.dz * q.dz))); } q = p; } assert.ok(stops.size >= t.line.stops.length - 2, `${t.id} stands at its stops: ${stops.size} of ${t.line.stops.length}`); }
  console.log('timetable', JSON.stringify({ city: day.city.length, school: day.school.length, metresASecond: +far.toFixed(1), radiansASecond: +turn.toFixed(2) }));
  assert.ok(far < 26, 'no jump: ' + far); assert.ok(turn < 1.2, 'no snap turn: ' + turn);
  assert.strictEqual(TR.place(day.city[0], day.city[0].t0 - 1, Drive, {}), null, 'not out before it leaves');
  // a day with no rides to school runs no school buses
  assert.strictEqual(TR.buildDay(T, runs, []).school.length, 0);
  // riders: from home at the stop's own time they are on that bus; far from every route, on none; past the last bus, on none
  const R = T.routes[0], stop = TR.stopXZ(R, 8), trip = day.city.find((t) => t.route === R && t.t0 > 480), hit = TR.matcher(T, day.city), at = trip.t0 + TR.marksOf(R)[8], m = hit(stop.x, stop.z, at, 0, true);
  assert.ok(m && Math.abs(m.trip.t0 + TR.marksOf(m.trip.line)[m.stop] - at) <= 15, 'the bus nearest in time'); assert.strictEqual(hit(-9000, -9000, at, 0, true), null); assert.strictEqual(hit(stop.x, stop.z, 180, 0, true), null);
}

// a legs file as simulator v3 writes it: today's, with the employer's org_id last, plus trips to work for some people of this day
function v3legs() {
  const L = zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'data', 'runs', 'v2', 'legs', '2027-03-03.csv.gz'))).toString().trim().split('\n'), out = [L[0] + ',org_id', ...L.slice(1).map((l) => l + ',')];
  const person = [...new Set(L.slice(1).map((l) => l.split(',')[2]))].slice(0, 6000), orgs = fs.readFileSync(path.join(PLAN, 'org_sites.csv'), 'utf8').trim().split('\n').slice(1).map((l) => l.split(',')).filter((f) => f[1] === 'D1').map((f) => f[0]);
  person.forEach((p, i) => { const s = 420 + (i % 90), t = (m) => `2027-03-03T${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00`, o = orgs[(i * 7) % orgs.length], mode = i % 9 ? 'car' : 'walk'; out.push(`W${i}a,,${p},to_work,${t(s)},14,4.2,${mode},place,D2,${o}`, `W${i}b,,${p},from_work,${t(s + 500)},14,4.2,${mode},home,D1,${o}`); });
  return out.join('\n') + '\n';
}

(async () => {
  timetable(); if (process.argv.includes('--node')) return;
  const { srv, url } = await serve(), browser = await chromium.launch(), legs = v3legs();
  const day = async (page) => { await page.route('**/legs/2027-03-03.csv.gz', (r) => r.fulfill({ body: legs, contentType: 'text/csv' })); await page.goto(url + '?intro=0'); await waitDay(page); await page.evaluate(() => { App.setPlaying(false); App.seek(462); }); await page.waitForFunction(() => H.legs && MVTransit.day(), null, { timeout: 60000 }); };
  const title = () => (document.getElementById('sheet-title') || {}).textContent || '';
  try {
    await Promise.all([(async () => {
      const { page, log } = await open(url, browser, { width: 1200, height: 760 }); await day(page);
      // ---- the Miniature: buses from the timetable, at most a few, each opening its line; trips to work beside the records, never as records ----
      await page.waitForFunction(() => App.views.mini.moverStats().transit > 0, null, { timeout: 60000 });
      const s = await page.evaluate(() => { const s = App.views.mini.moverStats(); return { transit: s.transit, live: s.live, cap: s.cap, trips: s.ids.filter((i) => /^trip:/.test(i)).length, ids: s.ids.every((i) => /^trip:/.test(i) ? H.legs.workById.has(i) && !H.recById.get(i) : H.recById.get(i)) }; });
      console.log('mini', JSON.stringify(s)); assert.ok(s.transit <= 24); assert.ok(s.trips > 0 && s.trips <= s.cap * 0.2 + 1 && s.live - s.trips <= s.cap && s.ids, 'trips to work come after the records, and carry no record');
      const n0 = await page.evaluate(() => H.records.length);
      const q = await page.evaluate(() => { const b = document.getElementById('scene').getBoundingClientRect(); for (let y = 80; y < 620; y += 6) for (let x = 20; x < 1180; x += 6) { const m = App.views.mini.pickMover(x, y, false); if (m && m.kind === 'bus' && m.bus.kind === 'city' && !document.elementFromPoint(b.left + x, b.top + y).closest('button,a,.scene-key')) return [b.left + x, b.top + y]; } return null; });
      assert.ok(q, 'a city bus can be tapped on the board'); await page.mouse.click(...q); await page.waitForFunction(() => /^Route \d/.test((document.getElementById('sheet-title') || {}).textContent || ''), null, { timeout: 60000 });
      const sheet = await page.evaluate(() => ({ text: document.getElementById('sheet-body').innerText, rows: document.querySelectorAll('#sheet-body .row').length, sel: App.S.selBus }));
      assert.match(sheet.text, /The bus is not a record/); assert.ok(!/m\.\.(\s|$)/.test(sheet.text), 'one full stop after a.m.'); assert.ok(/^bus:/.test(sheet.sel));
      // all the day's rides: no one is on two buses at once, and nearly every matched rider has a stop within the walk
      const all = await page.evaluate(() => { const D = MVTransit.day(); let n = 0; const seen = new Set(); let twice = 0; for (const t of D.city) for (const q of MVTransit.ridersOf(t)) { n++; const k = q.rec.record_id + q.from; if (seen.has(k)) twice++; seen.add(k); if (q.rec.travel_mode !== 'transit') throw new Error('not a bus ride: ' + k); } let kids = 0; for (const t of D.school) if (!t.pm) kids += MVTransit.ridersOf(t).length; return { n, twice, kids, rides: D.rides.length }; });
      console.log('riders', JSON.stringify(all)); assert.ok(all.n > 4000); assert.strictEqual(all.twice, 0); assert.ok(all.kids > all.rides * 0.9 && all.kids <= all.rides, 'nearly every child has a bus');
      assert.strictEqual(await page.evaluate(() => H.records.length), n0); assert.deepStrictEqual(log.errors, []);
    })(), (async () => {
      const { page, log } = await open(url, browser, { width: 1200, height: 760 }); await day(page);
      // ---- Full scale: buses, stops and trips to work near the camera; with reduced motion the stops alone ----
      await page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); v.setQuality('balanced'); await MVPlan.loadAddresses(); const p = MVTransit.stopXZ(MVTransit.day().T.routes[1], 0); v.flyTo({ x: p.x, z: p.z, h: 260, heading: 0, pitch: 60 }, { instant: true }); });
      await page.waitForFunction(() => { const b = FullView._buses(); return b && b.city > 0 && FullView._movers().some((m) => /^trip:/.test(m.id)); }, null, { timeout: 120000, polling: 500 });
      const f = await page.evaluate(() => { const l = FullView._movers(); return { ...FullView._buses(), list: undefined, live: l.length, trips: l.filter((m) => /^trip:/.test(m.id)).length, cap: MVMovers.fullCap('balanced') }; }); console.log('full', JSON.stringify(f));
      assert.ok(f.stops > 120 && f.live - f.trips <= f.cap && f.live <= f.cap * 1.31);
      await page.evaluate(() => { const w = FullView._movers().find((m) => /^trip:/.test(m.id)); App.openTrip(w.id); });
      const t = await page.evaluate(() => document.getElementById('sheet-body').innerText); assert.match(t, /Trip, not a transaction/); assert.match(t, /has no record of its own/);
      // from the height a switch opens at, a bus carries a marker; close to it, none
      const near = await page.evaluate(() => FullView._buses().list[0]);
      for (const [h, marked] of [[900, true], [90, false]]) {
        await page.evaluate(([b, h]) => FullView.flyTo({ x: b.x, z: b.z, h }, { instant: true }), [near, h]);
        await page.waitForFunction((m) => { const b = FullView._buses(); return b.city > 0 && (b.marks > 0) === m; }, marked, { timeout: 60000 });
      }
      await page.evaluate(() => { App.S.rm = true; }); await page.waitForFunction(() => { const b = FullView._buses(); return b.city + b.school === 0; }, null, { timeout: 60000 });
      assert.deepStrictEqual(log.errors, []);
    })()]);
    console.log('buses: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
