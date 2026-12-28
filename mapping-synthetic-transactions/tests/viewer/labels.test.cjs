// The Miniature's names (decisions 3.57 and 3.58): every label on screen is 6 to 40 CSS px, no two overlap unless both are district names,
// and each district and community chip stands on a stem from a dot on the ground at its own label tile. Checked at noon and 10:30 p.m., at the
// default camera, close on Downtown, zoomed out to the whole board, at a low tilt (13 degrees), turned 180 degrees, and on a phone.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const cams = {
      default: async () => {},
      downtown: (p) => p.evaluate(() => { const D = H.BOARD.districts, k = Object.keys(D).find((d) => /downtown/i.test(D[d].name)), [x, z] = H.W2({ x: D[k].label[0], y: D[k].label[1] }); App.cam.x = x - 1; App.cam.z = z + 1; App.cam.zoom = 3; }), // a little to the south-west, where the Civic Center's name is in view
      whole: (p) => p.evaluate(() => { App.cam.x = 0; App.cam.z = 0; App.cam.zoom = App.ZMIN; }),
      lowtilt: (p) => p.evaluate(() => { App.cam.zoom = 1.2; MiniView.tilt(13 - MiniView.angle().pitch, true); }),
      turned180: (p) => p.evaluate(() => { MiniView.resetAngle(); MiniView.turn(Math.PI, true); App.cam.zoom = 1.2; }),
    };
    for (const [tname, t] of [['noon', 720], ['10:30 p.m.', 1350]]) for (const [vname, w, h] of [['desktop', 1440, 900], ['phone', 390, 844]]) {
      const { page, log, ctx } = await open(url, browser, { width: w, height: h, isMobile: w < 500, hasTouch: w < 500 });
      await page.goto(url + `?intro=0#t=${t}`); await waitDay(page);
      await page.waitForFunction(() => MiniView.labels && MiniView.labels().n > 4, null, { timeout: 60000 });
      for (const [cname, set] of Object.entries(vname === 'phone' ? { default: cams.default } : cams)) {
        const name = `${tname} ${vname} ${cname}`;
        await set(page); await page.waitForTimeout(3500);
        // read in one step with the dots' own projection: the camera may still be easing between frames
        const L = await page.evaluate(() => { const L = MiniView.labels(); for (const x of L.list) if (x.pin) { const [wx, wz] = H.W2({ x: x.pin.tile[0], y: x.pin.tile[1] }); x.pin.chk = { dx: Math.abs(x.pin.ground[0] - wx), dz: Math.abs(x.pin.ground[2] - wz), pr: MiniView.project(x.pin.ground[0], x.pin.ground[1], x.pin.ground[2]), y0: H.Y0 }; } return L; });
        const on = L.list.filter((x) => x.op > 0.5);
        assert.ok(on.length > 0, name + ': labels on screen');
        for (const x of L.list) assert.ok(x.em >= 6 - 1e-6 && x.em <= 40 + 1e-6, `${name}: ${x.text} at ${x.em} px`);
        for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) {
          const a = on[i], b = on[j]; if (a.kind === 'district' && b.kind === 'district') continue;
          assert.ok(!(a.r[0] < b.r[2] && a.r[2] > b.r[0] && a.r[1] < b.r[3] && a.r[3] > b.r[1]), `${name}: ${a.text} overlaps ${b.text}`);
        }
        // stems: district and community chips have one, landmarks none; it takes its chip's opacity; it stands under the chips
        let pins = 0;
        for (const x of L.list) {
          assert.ok(x.kind === 'landmark' ? !x.pin : !!x.pin, `${name}: ${x.text} (${x.kind}) ${x.pin ? 'has' : 'lacks'} a stem`);
          if (!x.pin) continue; pins++;
          assert.ok(x.pin.on && Math.abs(x.pin.op - x.op) < 1e-9 && Math.abs(x.pin.dop - x.op) < 1e-9, `${name}: ${x.text}'s stem and dot take its opacity`);
          assert.ok(x.pin.ro < x.pin.chipRo, `${name}: ${x.text}'s stem is drawn under the chips`);
          // the dot is on the ground, inside its label tile; the stem runs from it to the foot of the chip, which is above it on screen
          const tile = x.pin.chk;
          assert.ok(tile.dx <= 0.5 && tile.dz <= 0.5, `${name}: ${x.text}'s dot is inside its label tile (${tile.dx.toFixed(2)}, ${tile.dz.toFixed(2)})`);
          assert.strictEqual(x.pin.ground[1], tile.y0, `${name}: ${x.text}'s dot is on the tile top`);
          assert.ok(Math.hypot(tile.pr[0] - x.pin.dot[0], tile.pr[1] - x.pin.dot[1]) < 1.5, `${name}: ${x.text}'s dot is drawn where its tile is: ${tile.pr} vs ${x.pin.dot}`);
          assert.ok(Math.abs(x.pin.foot[0] - (x.r[0] + x.r[2]) / 2) < 1 && Math.abs(x.pin.foot[1] - x.r[3]) < 1, `${name}: ${x.text}'s stem meets the chip's bottom centre`);
          assert.ok(x.pin.dot[1] > x.pin.foot[1], `${name}: ${x.text}'s chip stands above its dot`);
        }
        const errs = log.errors.filter((e) => !/Failed to load resource.*(favicon|fonts)/.test(e));
        assert.deepStrictEqual(errs, [], name + ': console clean');
        console.log(name.padEnd(26), on.length, 'labels,', pins, 'stems,', Math.min(...on.map((x) => x.em)).toFixed(1), 'to', Math.max(...on.map((x) => x.em)).toFixed(1), 'px,', L.ms.toFixed(2), 'ms');
      }
      await ctx.close();
    }
    const { page: pb, ctx: cb } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
    await pb.goto(url + '?intro=0#t=720'); await waitDay(pb); await pb.waitForFunction(() => MiniView.labelBytes && MiniView.labelBytes().n > 4, null, { timeout: 60000 });
    const lb = await pb.evaluate(() => MiniView.labelBytes()); await cb.close();
    assert.ok(lb.bytes < 40 * 1048576, `the chips' textures stay under 40 MB: ${(lb.bytes / 1048576).toFixed(1)} MB for ${lb.n}`);
    console.log('labels: ok,', lb.n, 'chips,', (lb.bytes / 1048576).toFixed(1), 'MB of textures');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
