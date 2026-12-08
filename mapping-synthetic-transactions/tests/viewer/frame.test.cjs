// Full scale's framing (M8 track C2): the Downtown tab and the first frame look at the courthouse's square from low and oblique, inside High
// quality's full-detail radius, with the sun behind or beside the camera; all of it from plan-v2. The framing's pure helpers are checked too.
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
      const dense = F.denseSpot([{ x: 0, z: 0 }, { x: 10, z: 10 }, { x: 20, z: 0 }, { x: 900, z: 900 }], [900, 900]);
      // the plan's own numbers
      await import('./city/fullscale.js');
      await MVPlan.load(); await MVPlan.loadAddresses();
      const v = window.FullView; v.mount(document.getElementById('L-full'));
      const out = {};
      for (const t of [8 * 60, 12 * 60, 16 * 60]) {
        App.S.t = t; const f = v.districtFrame('D1');
        const lm = MVPlan.county.landmarks.find((l) => l.landmark_id === 'd1-courthouse'), nb = MVPlan.neighbourhoodAt(f.x, f.z);
        const { solar } = await import('./city/fs-look.js'), { el, az } = solar(t), ar = (az * Math.PI) / 180, er = (el * Math.PI) / 180;
        const sx = Math.sin(ar) * Math.cos(er), sz = -Math.cos(ar) * Math.cos(er);
        out[t] = { f, atLandmark: f.x === lm.x && f.z === lm.z, nb: nb && nb.name, dist: f.h / Math.sin((f.pitch * Math.PI) / 180), sun: Math.sin(f.heading) * sx + Math.cos(f.heading) * sz };
      }
      const first = v.firstFrame(-612, 684), firstOut = v.firstFrame(-14000, 2700);
      const d3 = v.districtFrame('D3'), d3c = MVPlan.districts.D3.centre;
      return { worst, noSun, far, nearer, phone, dense, out, first, firstOut, d3, d3c };
    });
    console.log(JSON.stringify({ worst: r.worst, far: r.far, nearer: r.nearer, phone: r.phone, d1: r.out[720], first: r.first, firstOut: r.firstOut, d3: r.d3 }));
    assert.ok(r.worst > 0.2, 'the sun is behind or beside the camera at every sun direction: ' + r.worst);
    assert.strictEqual(r.noSun, 0.3, 'no sun: the fallback heading');
    assert.ok(r.far <= 720 && r.nearer < r.far && r.phone === 720, 'the distance fits the extent and is capped at 0.9 of High quality\'s detail radius (720 m)');
    assert.deepStrictEqual([r.dense.x, r.dense.z], [10, 10].map((x) => x), 'the thickest spot of a few buildings');
    for (const t of Object.keys(r.out)) {
      const o = r.out[t];
      assert.ok(o.atLandmark, 'Downtown looks at the courthouse landmark of plan-v2');
      assert.strictEqual(o.nb, 'Courthouse Square', 'which stands in Courthouse Square');
      assert.ok(o.f.pitch < 30, 'low and oblique: ' + o.f.pitch);
      assert.ok(o.dist <= 720 + 1e-6, 'inside High quality\'s full-detail radius (0.9 x 800 m): ' + o.dist);
      assert.ok(o.sun > 0.2, 'sun behind or beside the camera at ' + t + ': ' + o.sun);
    }
    assert.ok(r.first && r.first.pitch === r.out[720].f.pitch && r.first.x === r.out[720].f.x, 'a first frame aimed at Downtown is Downtown\'s frame');
    assert.ok(r.firstOut && r.firstOut.x === -14000 && r.firstOut.pitch < 30, 'a first frame elsewhere keeps its aim, low and oblique');
    assert.ok(Math.hypot(r.d3.x - r.d3c[0], r.d3.z - r.d3c[1]) > 0, 'Outer suburbs moves off a thin spot to where its buildings are thickest');
    assert.deepStrictEqual(log.errors, [], 'no console errors: ' + log.errors.join(' | '));
    console.log('frame: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
