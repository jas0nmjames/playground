// Winter trees are modeled (decision 3.94): the grown shapes are sound (closed outward, no ball), a chunk's trees swap for them only on a bare day
// and stand on the same spots, the days with leaves build exactly what they did, and the Miniature swaps its crowns for them too.
const assert = require('assert'), fs = require('fs'), path = require('path');
const { chromium, serve, open } = require('./helper.cjs');
(async () => {
  const at = (p) => path.join(__dirname, '..', '..', p), T = await import(at('city/trees.js')), K = await import(at('city/fs-kits.js'));
  for (const f of T.HABITS) for (const few of [false, true]) for (let v = 0; v < 6; v++) {
    const m = T.grown(f, v, few), P = m.pos, top = Math.max(...P.map((p) => p[1])), wide = Math.max(...P.map((p) => Math.hypot(p[0], p[2])));
    assert.ok(P.length < (few ? 110 : 280), f + ' stays light: ' + P.length); assert.ok(top > 6 && top < 9 && wide > 1.5 && wide < 4.2, f + ' reaches about as far as the summer tree: ' + top.toFixed(1) + ', ' + wide.toFixed(1));
    assert.ok(P.flat().concat(m.nrm.flat()).every(Number.isFinite)); assert.ok(Math.max(...P.filter((p) => p[1] < 1).map((p) => Math.hypot(p[0], p[2]))) < 0.4, f + ' stands on one trunk');
    for (let i = 0; i < m.idx.length; i += 3) { // every face looks outward
      const [A, B, C] = [0, 1, 2].map((k) => P[m.idx[i + k]]), n = m.nrm[m.idx[i]], u = B.map((x, j) => x - A[j]), w = C.map((x, j) => x - A[j]);
      assert.ok((u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2] > -1e-9, f + ' face ' + i);
    }
  }
  // a chunk, in leaf and bare
  const dir = at('data/plan/v3/chunks'), files = fs.readdirSync(dir).sort().filter((_, i) => i % 97 === 0);
  const build = (leaf) => { T.SEASON.leaf = leaf; const all = []; for (const f of files) JSON.parse(fs.readFileSync(path.join(dir, f))).buildings.forEach((b, i) => { if (b.use === 'scenery' && !b.h) return; const out = { solid: new K.Geo(), carL: new K.Geo(), treeL: new K.Geo(), lobe: new K.Geo(), own: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), rec: { win: [], cars: [], lots: [] } }; K.buildBuilding(out, b, K.mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1)); all.push(out); }); return all; };
  const kinds = (g) => { const s = {}; for (let i = 0; i < g.n; i++) { const k = g.pk[i * 2]; s[k] = (s[k] || 0) + 1; } return s; }, sum = (A, f, k) => A.reduce((n, o) => n + (kinds(o[f])[k] || 0), 0);
  const summer = build(1), fall = build(0.66), bare = build(0); T.SEASON.leaf = 1;
  assert.ok(sum(summer, 'lobe', 8) > 1000 && sum(summer, 'lobe', 25) === 0); assert.ok(sum(bare, 'lobe', 25) > 1000 && sum(bare, 'treeL', 25) > 500);
  const same = (a, b, f) => a.every((o, i) => o[f].n === b[i][f].n && o[f].pos.every((v, j) => v === b[i][f].pos[j]));
  for (const f of ['lobe', 'treeL', 'solid']) assert.ok(same(summer, fall, f), 'November builds the same ' + f); assert.ok(same(summer, bare, 'solid'), 'the houses are the same in winter');
  assert.deepStrictEqual(bare.map((o) => (o.rec.trees || []).join('|')), summer.map((o) => (o.rec.trees || []).join('|')), 'the trees stand where they stood');
  console.log('shapes and chunks ok'); if (process.argv[2] === 'node') return;

  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    await Promise.all([['v2-2027-03-03', true], ['v2-2027-07-05', false], ['v2-2027-11-03', false]].map(async ([run, want]) => {
      const o = await open(url, browser, { width: 700, height: 450, throttle: false }); await o.page.route('**/*.zip*', (rt) => rt.fulfill({ status: 404, body: '' }));
      await o.page.goto(url + '?intro=0&run=' + run); await o.page.waitForFunction(() => window.App && App.dayIso && App.views && App.views.mini, null, { timeout: 60000 }); await o.page.waitForTimeout(2500);
      const w = await o.page.evaluate(() => MiniView.winterTrees()); console.log(run, JSON.stringify(w)); assert.ok(want ? w.bare > 300 : w.bare === 0, run + ': bare trees on the Miniature ' + w.bare);
      assert.deepStrictEqual(o.log.errors.filter((e) => !/404|real-day/.test(e)), []); await o.ctx.close();
    }));
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
