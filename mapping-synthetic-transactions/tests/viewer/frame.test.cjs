// Full scale's framing (M8 track C2): the Downtown tab and the first frame look at the courthouse's square from low and oblique, inside High
// quality's full-detail radius, with the sun behind or beside the camera; all of it from the city plan. The framing's pure helpers are checked too.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { throttle: false });
    await page.goto(url + '?intro=0'); await page.waitForTimeout(1500);
    const r = await page.evaluate(async () => {
      const F = await import('./city/fs-frame.js');
      // the heading keeps the sun behind or beside the camera, whichever way the sun is
      let worst = 1;
      for (let a = 0; a < 360; a += 5) {
        const sx = Math.sin((a * Math.PI) / 180), sz = Math.cos((a * Math.PI) / 180), h = F.sunSafeHeading([sx, sz], 0);
        worst = Math.min(worst, Math.sin(h) * sx + Math.cos(h) * sz); // 1 = sun straight behind the camera, 0 = straight beside, below 0 = ahead
      }
      const noSun = F.sunSafeHeading([0, 0], 0.3);
      const far = F.frameDistance(500, 1.4, 30, 720), nearer = F.frameDistance(100, 1.4, 30, 720), phone = F.frameDistance(500, 0.46, 30, 720);
      const tb = [{ building_id: 'T', x: 0, z: 100, w: 30, d: 30, h: 60 }], ch = F.clearHeading({ x: 0, z: 0 }, 0, 600, 24, tb, () => true);
      const blk = { on: F.blockage({ x: 0, z: 0 }, 0, 600, 24, tb), beside: F.blockage({ x: 0, z: 0 }, Math.PI / 2, 600, 24, tb), turned: ch.heading, after: ch.blockage };
      const dense = F.denseSpot([{ x: 0, z: 0 }, { x: 10, z: 10 }, { x: 20, z: 0 }, { x: 900, z: 900 }], [900, 900]);
      // the plan's own numbers
      await import('./city/fullscale.js');
      await MVPlan.load(); await MVPlan.loadAddresses();
      const v = window.FullView; v.mount(document.getElementById('L-full'));
      const out = {};
      // the plan's buildings round the courthouse, as the view loads them (decision 3.60: the framed view looks past the towers)
      const lm0 = MVPlan.county.landmarks.find((l) => l.landmark_id === 'd1-courthouse'), cx = Math.floor(lm0.x / 300), cz = Math.floor(lm0.z / 300), cs = [];
      const man = await (await fetch(MVPlan.BASE + 'manifest.json')).json(), have = new Set(man.files.map((f) => f.path));
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (have.has('chunks/' + (cx + a) + '_' + (cz + b) + '.json')) cs.push(MVPlan.chunk(cx + a, cz + b));
      const blds = (await Promise.all(cs)).flat(), own = blds.find((b) => b.building_id === lm0.building_ids[0]);
      v.districtFrame('D1'); await v._focus(); // the view fetches the same chunks
      for (const t of [8 * 60, 12 * 60, 16 * 60]) {
        App.S.t = t; const f = v.districtFrame('D1');
        const lm = MVPlan.county.landmarks.find((l) => l.landmark_id === 'd1-courthouse'), nb = MVPlan.neighbourhoodAt(f.x, f.z);
        const { solar } = await import('./city/fs-look.js'), { el, az } = solar(t), ar = (az * Math.PI) / 180, er = (el * Math.PI) / 180;
        const sx = Math.sin(ar) * Math.cos(er), sz = -Math.cos(ar) * Math.cos(er);
        const dist = f.h / Math.sin((f.pitch * Math.PI) / 180), hid = (h) => F.blockage({ x: lm.x, z: lm.z }, h, dist, f.pitch, blds, { skip: own.building_id, aimY: own.h / 2, halfW: Math.min(own.w, own.d) / 2 });
        out[t] = { f, atLandmark: f.x === lm.x && f.z === lm.z, nb: nb && nb.name, dist, sun: Math.sin(f.heading) * sx + Math.cos(f.heading) * sz, hidden: hid(f.heading), hiddenSunOnly: hid(v.sunHeading(t, 0)) };
      }
      const first = v.firstFrame(-612, 684), firstOut = v.firstFrame(-14000, 2700), firstIn = MVPlan.districtAt(first.x, first.z);
      const d3 = v.districtFrame('D3'), d3c = MVPlan.districts.D3.centre;
      return { worst, noSun, far, nearer, phone, dense, blk, out, first, firstIn, firstOut, d3, d3c };
    });
    console.log(JSON.stringify({ worst: r.worst, far: r.far, nearer: r.nearer, phone: r.phone, d1: r.out[720], first: r.first, firstOut: r.firstOut, d3: r.d3 }));
    assert.ok(r.worst > 0.2, 'the sun is behind or beside the camera at every sun direction: ' + r.worst);
    assert.strictEqual(r.noSun, 0.3, 'no sun: the fallback heading');
    assert.ok(r.far <= 720 && r.nearer < r.far && r.phone === 720, 'the distance fits the extent and is capped at 0.9 of High quality\'s detail radius (720 m)');
    assert.deepStrictEqual([r.dense.x, r.dense.z], [10, 10].map((x) => x), 'the thickest spot of a few buildings');
    for (const t of Object.keys(r.out)) {
      const o = r.out[t];
      assert.ok(o.atLandmark, 'Downtown looks at the courthouse landmark of the city plan');
      assert.strictEqual(o.nb, 'Courthouse Square', 'which stands in Courthouse Square');
      assert.ok(o.f.pitch < 30, 'low and oblique: ' + o.f.pitch);
      assert.ok(o.dist <= 720 + 1e-6, 'inside High quality\'s full-detail radius (0.9 x 800 m): ' + o.dist);
      assert.ok(o.sun > 0.2, 'sun behind or beside the camera at ' + t + ': ' + o.sun);
      assert.ok(o.hidden < 2 && o.hidden <= o.hiddenSunOnly, 'no tower stands between the camera and the courthouse at ' + t + ': ' + o.hidden.toFixed(1) + ' m (the sun rule alone: ' + o.hiddenSunOnly.toFixed(1) + ' m)');
    }
    assert.ok(r.first && r.firstIn === 'D1' && r.first.h === 60 && r.first.pitch === 11 && r.first.x !== r.out[720].f.x, 'a first frame aimed at Downtown is the opening view, low over Downtown\'s leafy south side');
    assert.ok(r.firstOut && r.firstOut.x === -14000 && r.firstOut.pitch < 30, 'a first frame elsewhere keeps its aim, low and oblique');
    // the pure helpers: a tall building on the sight line hides the target, the same one beside it does not, and clearHeading turns past it
    { assert.ok(r.blk.on > 10 && r.blk.beside === 0, 'blockage counts what stands on the sight line only: ' + JSON.stringify(r.blk));
      assert.ok(r.blk.turned !== 0 && r.blk.after === 0, 'clearHeading turns past a tower: ' + JSON.stringify(r.blk)); }
    assert.ok(Math.hypot(r.d3.x - r.d3c[0], r.d3.z - r.d3c[1]) > 0, 'Outer suburbs moves off a thin spot to where its buildings are thickest');
    assert.deepStrictEqual(log.errors, [], 'no console errors: ' + log.errors.join(' | '));
    console.log('frame: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
