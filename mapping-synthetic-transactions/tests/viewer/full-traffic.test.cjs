// Full scale's traffic, from the bug hunt of late December. Without a browser: every address in the plan has a way out to the streets, and a driver who parks
// short of the door still sets off from the kerb by the home. With the real day and a renderer that draws nothing (stubs/three-nodraw.js): cars on a
// street that crosses the interstate stay under it; the streets keep their traffic after a look at the Miniature while paused; a trip that is over is let
// go of (kept, a day of them was over 1.5 GB), and comes back when the day is wound back; a car on the deck can be pointed at.
const assert = require('assert'), path = require('path'), fs = require('fs');
const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
const { Router, Drive } = require(path.join(ROOT, 'city', 'route.js')), { carLine } = require(path.join(ROOT, 'city', 'movers.js'));
const plan = (f) => fs.readFileSync(path.join(ROOT, 'data', 'plan', 'v3', f), 'utf8');

async function streets() {
  const R = new Router(JSON.parse(plan('county.json')).roads); await R.build(6000, () => Promise.resolve());
  const homes = plan('addresses.csv').trim().split(/\r?\n/); assert.ok(/,x,z$/.test(homes[0])); const at = homes.slice(1).map((l) => l.split(',').slice(-2).map(Number));
  assert.ok(at.length > 40000, 'the homes are read: ' + at.length);
  const lost = at.filter((p) => { const s = R.snap(p[0], p[1]); return !s || !R._ends(s); }); assert.strictEqual(lost.length, 0, 'every home can be routed, at the end of a cul-de-sac too');
  let n = 0, off = 0; for (let k = 0; n < 200; k++) {
    const a = at[(k * 7919) % at.length], b = at[(k * 104729 + 13) % at.length]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1500) continue;
    const r = R.route(a[0], a[1], b[0], b[1]), whole = carLine(r, 12345, 11, 0, 0), short = carLine(r, 12345, 11, 0, 120); if (!whole || !short) continue; n++;
    const p = Drive.at(whole.D, 0, {}), q = Drive.at(short.D, 0, {}); if (Math.hypot(p.x - q.x, p.z - q.z) > 1) off++;
  }
  assert.strictEqual(off, 0, 'a driver who parks short of the door sets off from the same kerb');
}

(async () => {
  await streets(); console.log('streets ok');
  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { webgl: false, throttle: false });
    await page.route((u) => u.pathname.endsWith('/three.module.min.js') && !u.search, (rt) => rt.fulfill({ path: path.join(__dirname, 'stubs', 'three-nodraw.js'), contentType: 'application/javascript' }));
    await page.goto(url + '?intro=0'); await waitDay(page);
    await page.evaluate(async () => { // Full scale by itself: this test runs its frames, not the page
      await import('./city/fullscale.js'); const F = window.FullView; window.S = { ...App.S, t: 720, view: 'full', playing: false, rm: false, flights: [], filters: new Set(Object.keys(H.REC)) }; MVPlan.chunk = () => new Promise(() => {}); // no street detail
      F.mount(document.getElementById('L-full')); await F.load(); await MVPlan.loadAddresses(); F.autoQuality = false; F.setQuality('high'); F.setCrowd(false);
      window.frames = (n) => { for (let i = 0; i < n; i++) F.frame(S, 1 / 60, 1 / 60); }; window.live = () => F._movers().filter((m) => !m.gone);
      window.settle = async () => { let last = ''; for (let i = 0, q = 0; i < 3000 && q < 6; i++) { frames(1); const s = F.moverStats(), k = [!!s.graph, s.routes, s.unbuilt, s.live].join(); q = k === last && s.graph && !s.unbuilt ? q + 1 : 0; last = k; if (i % 20 === 0) await new Promise((r) => setTimeout(r, 0)); } };
    });

    const deck = await page.evaluate(async () => {
      const at = (await import('./city/fs-world.js')).buildCounty(MVPlan.county).deck, road = MVPlan.county.roads.find((r) => r.kind === 'interstate'), mid = Math.floor(road.pts.length / 2), out = { along: 1e9, across: 0 };
      for (let i = 40; i < road.pts.length - 40; i += 7) { const [ax, az] = road.pts[i - 1], [bx, bz] = road.pts[i], l = Math.hypot(bx - ax, bz - az); if (!l) continue; const ux = (bx - ax) / l, uz = (bz - az) / l, x = (ax + bx) / 2, z = (az + bz) / 2; for (const s of [1, -1]) { out.along = Math.min(out.along, at(x, z, ux * s, uz * s)); out.across = Math.max(out.across, at(x, z, -uz * s, ux * s)); } }
      return { ...out, plain: at(...road.pts[mid]) }; });
    assert.ok(deck.along > 6 && deck.across === 0 && deck.plain > 6, 'the deck carries what drives along it, and not what crosses under it: ' + JSON.stringify(deck));

    const away = await page.evaluate(async () => { const F = FullView; F.setCam({ x: 0, z: 0, h: 300, heading: 0, pitch: 42 }); await settle(); const before = live().length; S.view = 'mini'; frames(3); const mini = live().length; S.view = 'full'; frames(3); return { before, mini, after: live().length }; });
    assert.ok(away.before > 40 && away.mini === 0 && away.after === away.before, 'paused, to the Miniature and back: the streets keep their traffic: ' + JSON.stringify(away));

    // cars on the deck, pointed at where they are drawn; and the ring of the one under the pointer goes when the pointer leaves the page
    const point = await page.evaluate(async () => { const F = FullView; let deck = 0, hit = 0, ring = null; const rings = () => __drawn.scene.children.filter((m) => m.geometry && m.geometry.type === 'RingGeometry' && m.visible).map((m) => m.position.y);
      for (const t of [480, 1000, 1020, 1040]) for (const [x, z] of [[4389, 3000], [4400, -3216], [4250, 2]]) { S.t = t; F.setCam({ x, z, h: 200, heading: 0, pitch: 42 }); await settle(); const im = __drawn.scene.children.find((m) => m.userData.layer === 'mover-car'), a = im.instanceMatrix.array;
        for (const m of live()) { if (m.kind === 1) continue; let y = null; for (let i = 0; i < im.count; i++) if (Math.hypot(a[i * 16 + 12] - m.x, a[i * 16 + 14] - m.z) < 0.01) y = a[i * 16 + 13]; if (!(y > 5)) continue; const q = F.project(m.x, y + 0.7, m.z); if (q[0] < 20 || q[0] > F.size()[0] - 20 || q[1] < 20 || q[1] > F.size()[1] - 20) continue;
          deck++; const p = F.pickMover(q[0], q[1], false); if (p) hit++; if (p && !ring) { F.setMoverHover(p.id); frames(1); const on = rings(); F.setMoverHover(null); frames(1); ring = { on, off: rings() }; } } }
      return { deck, hit, ring }; });
    assert.ok(point.deck >= 3 && point.hit === point.deck, 'every car on the deck can be pointed at: ' + JSON.stringify(point));
    assert.ok(point.ring.on.length === 1 && point.ring.on[0] > 5 && point.ring.off.length === 0, 'its ring lies on the deck, and goes when nothing is pointed at: ' + JSON.stringify(point.ring));

    // the day runs from 10 to 1 over Downtown: only trips about now are held. _parkDebug lists the held cars that park short of a door
    const day = await page.evaluate(async () => { const F = FullView, snap = () => new Map(live().map((m) => [m.id, [m.x, m.z]])); F._moverSpacing(false); F.setCam({ x: 0, z: 0, h: 300, heading: 0, pitch: 42 }); S.t = 600; await settle(); const at10 = snap(), sel = F._parkDebug()[0].id; S.selId = sel; let most = 0, seen = new Set();
      for (S.t = 600; S.t < 780; S.t += 0.5) { frames(1); if (Math.round(S.t * 2) % 20 === 0) { const l = F._parkDebug(); most = Math.max(most, l.length); for (const q of l) seen.add(q.id); await new Promise((r) => setTimeout(r, 0)); } }
      const kept = F._parkDebug().some((q) => q.id === sel); S.selId = null; S.t = 600; await settle(); const again = snap(); let same = 0; for (const [id, p] of at10) { const q = again.get(id); if (q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01) same++; } return { most, seen: seen.size, at10: at10.size, again: again.size, same, kept }; });
    console.log('traffic', JSON.stringify({ deck, away, day }));
    assert.ok(day.seen > 200 && day.most < day.seen * 0.7, 'trips that are over are let go of: ' + JSON.stringify(day)); assert.ok(day.kept, 'but never the one that is selected');
    assert.ok(day.again === day.at10 && day.same >= day.at10 * 0.95, 'and wound back, the same figures stand in the same places: ' + JSON.stringify(day));
    assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), [], 'no page errors');
    console.log('full-traffic: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
