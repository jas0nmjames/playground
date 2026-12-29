// The far city: one small file (far.json) draws every building of the county from a distance, exactly as the ~2,900 chunk files would; full
// records are fetched only near the camera; and a chunk's boxes go away while its detail stands there, and come back after.
const assert = require('assert'), fs = require('fs'), path = require('path');
const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
const PLAN = /const PLAN = '(v\d+)'/.exec(fs.readFileSync(path.join(ROOT, 'city', 'plan.js'), 'utf8'))[1], dir = path.join(ROOT, 'data', 'plan', PLAN);

(async () => {
  // ---- the file, without a browser: fs-far.js with three.js from the local copy ----
  const url3 = 'file://' + path.join(ROOT, 'vendor', 'three-0.160.0', 'three.module.min.js'), kitsUrl = 'file://' + path.join(ROOT, 'city', 'fs-kits.js');
  const src = fs.readFileSync(path.join(ROOT, 'city', 'fs-far.js'), 'utf8').replace("'three'", JSON.stringify(url3)).replace("'./fs-kits.js'", JSON.stringify(kitsUrl));
  const { decodeFar, farCells } = await import('data:text/javascript,' + encodeURIComponent(src)), kits = await import(kitsUrl);
  const text = fs.readFileSync(path.join(dir, 'far.json'), 'utf8'), far = decodeFar(JSON.parse(text));
  const files = fs.readdirSync(path.join(dir, 'chunks'));
  assert.strictEqual(far.size, files.length, 'every chunk of the plan is in the file: run node tools/far_city.mjs data/plan/' + PLAN);
  let n = 0, tris = 0; const kinds = new Set();
  for (const f of files) {
    const full = JSON.parse(fs.readFileSync(path.join(dir, 'chunks', f))).buildings, few = far.get(f.replace('.json', '')).list;
    assert.strictEqual(few.length, full.length, f + ': as many buildings');
    const a = new kits.Geo(), b = new kits.Geo();
    full.forEach((q, i) => {
      for (const k of ['building_id', 'x', 'z', 'w', 'd', 'h', 'ry', 'use', 'kind', 'landmark_id']) assert.strictEqual(few[i][k], q[k], `${q.building_id} ${k}`);
      const t0 = a.idx.length; kits.massing(a, q); kits.massing(b, few[i]); assert.ok(a.idx.length > t0, `${q.building_id} (${q.kind}) is drawn from a distance`); // a throw here once hid three buildings in four
      kinds.add(q.kind); n++;
    });
    for (const k of ['pos', 'nrm', 'col', 'pk', 'idx']) assert.ok(a[k].length === b[k].length && a[k].every((v, i) => v === b[k][i]), `${f}: the same ${k} from both files`);
    tris += a.idx.length / 3;
  }
  assert.ok(n > 30000 && kinds.size > 40, 'the whole county');
  const cells = farCells(far, 300); assert.strictEqual(cells.reduce((s, c) => s + c.chunks.length, 0), far.size, 'each chunk is in one cell'); assert.ok(cells.length < 400, 'few draw calls: ' + cells.length);
  console.log(`far city: ${n} buildings, ${Math.round(tris)} triangles, ${cells.length} cells, ${(text.length / 1e6).toFixed(1)} MB`);

  // ---- in the browser ----
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { width: 900, height: 600 });
    await page.goto(url + '?intro=0'); await waitDay(page);
    // the two big files come ahead of the first switch, and nothing else of Full scale does
    const env = await page.evaluate(() => ({ hover: matchMedia('(hover: hover) and (pointer: fine)').matches, net: navigator.connection && navigator.connection.effectiveType, went: App.fetchAhead(), again: App.fetchAhead() }));
    assert.ok(env.went && !env.again, 'fetched ahead once on a computer: ' + JSON.stringify(env));
    await page.waitForFunction(() => performance.getEntriesByType('resource').filter((e) => /(far|county)\.json/.test(e.name)).length === 2, null, { timeout: 30000, polling: 250 });
    assert.deepStrictEqual(log.requests.filter((u) => /city\/fullscale\.js|\/chunks\//.test(u)), [], 'only data is fetched ahead');
    const r = await page.evaluate(async () => {
      window.requestAnimationFrame = () => 0; // the test runs the frames itself, with drawing skipped
      await import('./city/fullscale.js'); const v = FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setPlaying(false); App.S.view = 'full';
      const gl = document.querySelector('#L-full canvas').getContext('webgl2'); for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) gl[f] = () => {};
      v.setQuality('balanced'); v.autoQuality = false; await v.load();
      const settle = async () => { for (let i = 0, q = 0, last = ''; i < 4000 && q < 25; i++) { v.frame(App.S, 1 / 60, 1 / 60); await new Promise((r) => setTimeout(r, 4)); const s = v._state(), k = [s.chunks, s.pending, s.detail.length, s.far.left].join(); q = k === last && !s.pending && !s.far.left ? q + 1 : 0; last = k; } return v._state(); };
      const drawn = (k) => { const c = v._far(k), x0 = c.cx * 300, z0 = c.cz * 300; let n = 0; for (const m of v._massing()) { const p = m.geometry.getAttribute('position'), ix = m.geometry.index.array; for (let i = 0; i < ix.length; i += 3) if (ix[i] !== ix[i + 1]) { const x = (p.getX(ix[i]) + p.getX(ix[i + 1]) + p.getX(ix[i + 2])) / 3, z = (p.getZ(ix[i]) + p.getZ(ix[i + 1]) + p.getZ(ix[i + 2])) / 3; if (x > x0 + 60 && x < x0 + 240 && z > z0 + 60 && z < z0 + 240) n++; } } return n; };
      const [x, z] = MVPlan.districts.D1.centre, [x2, z2] = MVPlan.districts.D3.centre;
      v.flyTo({ x, z, h: 400 }, { instant: true }); const a = await settle(), k = MVPlan.chunkKey(x, z), near = drawn(k);
      v.flyTo({ x: x2, z: z2, h: 400 }, { instant: true }); const b = await settle(), after = drawn(k), id = v._far(k).list[0];
      v.flyTo({ x: id.x, z: id.z, h: 4000 }, { instant: true }); v.frame(App.S, 1 / 60, 1 / 60); const [px, py] = v.project(id.x, id.h / 2, id.z), hit = v.pickPlace(px, py, App.S);
      return { listed: a.listed, a: a.chunks, b: b.chunks, detail: a.detail.includes(k), off: a.far.off, shown: a.detail.length, near, after, hit: !!hit };
    });
    console.log(JSON.stringify(r));
    assert.strictEqual(r.listed, far.size); assert.ok(r.a < 120 && r.b < 240, 'full records only near the camera');
    assert.ok(r.detail && r.near === 0, 'no boxes where the detail stands'); assert.strictEqual(r.off, r.shown); assert.ok(r.after > 100, 'the boxes come back when the detail goes');
    assert.ok(r.hit, 'a building far from any fetched record can be tapped');
    assert.deepStrictEqual(log.errors, [], 'no page errors');
    // a phone fetches nothing ahead
    const ph = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
    await ph.page.goto(url + '?intro=0'); await waitDay(ph.page);
    assert.strictEqual(await ph.page.evaluate(() => App.fetchAhead()), false, 'nothing ahead on a phone');
    console.log('far-city ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
