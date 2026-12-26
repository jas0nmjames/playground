// Full scale, the 1965–90 growth era (city/fs-era-growth.js), without a browser: every growth building of plan-v3 goes through buildBuilding,
// buildFine and the far view's massing. Each model the plan names has its own form; the same input gives the same geometry; no wall, roof or
// step reaches more than a little past the building's own ground toward its neighbours; attached homes really touch; the drawing costs no more
// than the outer suburbs' houses do; and the source draws from no Math.random.
const assert = require('assert'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, '..', '..'), K = await import(path.join(root, 'city', 'fs-kits.js')), F = await import(path.join(root, 'city', 'fs-fine.js')), E = await import(path.join(root, 'city', 'fs-era.js'));
  const dir = path.join(root, 'data', 'plan', 'v3', 'chunks'), county = JSON.parse(fs.readFileSync(path.join(root, 'data', 'plan', 'v3', 'county.json')));
  K.PLAN.gap = (b) => F.frontGap(county, b);
  const all = [], fox = [];
  for (const f of fs.readdirSync(dir).sort()) for (const b of JSON.parse(fs.readFileSync(path.join(dir, f))).buildings) { if (b.era_kit === 'growth') all.push(b); else if (b.era_kit === 'fox' && b.kind === 'house') fox.push(b); }
  const count = {}; for (const b of all) count[b.model] = (count[b.model] || 0) + 1; console.log(count);
  for (const m of ['splitfoyer', 'ranch', 'contemporary', 'garagefront', 'townhouse_mansard', 'townhouse_gable', 'apartment', 'strip']) assert.ok(count[m] > 0, 'the plan has ' + m);
  const hash = (g) => { let h = 0; for (let i = 0; i < g.pos.length; i++) h = (h * 31 + Math.round(g.pos[i] * 100)) | 0; for (let i = 0; i < g.col.length; i++) h = (h * 31 + g.col[i]) | 0; return h + ':' + g.n; };
  const mk = () => ({ solid: new K.Geo(), carL: new K.Geo(), treeL: new K.Geo(), lobe: new K.Geo(), own: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), rec: null });
  const build = (b) => { const o = mk(), fine = new K.Geo(), cars = new K.Geo(); o.rec = { win: [], cars: [], lots: [], cond: 0 }; o.solid.rec = o.rec.win; K.buildBuilding(o, b, K.mulberry(b.recipe || 1)); F.buildFine(fine, cars, b, o.rec, null, county); E.eraBuilding(fine, cars, b, o.rec, county); return { o, fine, cars }; };
  const tris = {}, forms = {};
  for (const b of all) {
    const { o, fine } = build(b), T = K.frameOf(b), g = o.solid; assert.ok(g.n > 100, b.building_id + ' is drawn');
    for (const G of [g, fine, ...o.flat]) for (const v of G.pos) if (!Number.isFinite(v)) assert.fail('a bad number in ' + b.building_id);
    let uMax = 0, vBack = 0, y0 = 9, y1 = 0;
    for (let i = 0; i < g.n; i++) { const dx = g.pos[i * 3] - b.x, dz = g.pos[i * 3 + 2] - b.z, y = g.pos[i * 3 + 1], u = dx * T.c - dz * T.s, v = dx * T.s + dz * T.c; uMax = Math.max(uMax, Math.abs(u)); vBack = Math.max(vBack, v); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    assert.ok(uMax <= b.w / 2 + 0.95, `${b.building_id} (${b.model}) keeps to its lot's width: ${uMax.toFixed(2)} of ${b.w / 2}`);
    assert.ok(vBack <= b.d / 2 + 1.8, `${b.building_id} (${b.model}) keeps its back yard: ${vBack.toFixed(2)}`);
    assert.ok(y0 <= 0 && y1 > 3 && y1 < 13, `${b.building_id} stands on the ground: ${y0} to ${y1}`);
    (tris[b.model] = tris[b.model] || []).push(g.idx.length / 3); (forms[b.model] = forms[b.model] || new Set()).add(K.sigOf(b));
    const far = new K.Geo(); K.massing(far, b); assert.ok(far.n > 0, 'the far view draws ' + b.building_id);
  }
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length, foxMean = mean(fox.slice(0, 400).map((b) => build(b).o.solid.idx.length / 3));
  console.log('triangles a building', Object.fromEntries(Object.entries(tris).map(([m, a]) => [m, Math.round(mean(a))])), 'a Fox Hollow house', Math.round(foxMean));
  for (const m of ['splitfoyer', 'ranch', 'contemporary', 'garagefront']) { assert.ok(mean(tris[m]) <= foxMean * 1.15, m + ' costs about what an outer-suburb house costs'); assert.ok(forms[m].size > 30, m + ' comes in many colours'); }
  // the same building twice is the same geometry
  for (const b of all.filter((_, i) => i % 97 === 0)) { const p = build(b), q = build(b); assert.strictEqual(hash(p.o.solid), hash(q.o.solid)); assert.strictEqual(hash(p.fine), hash(q.fine)); }
  // attached homes: every row home touches the next on at least one side
  const town = all.filter((b) => b.kind === 'townhouse'); for (const b of town) assert.ok(town.some((o) => o !== b && Math.abs(Math.hypot(o.x - b.x, o.z - b.z) - b.w) < 0.15), b.building_id + ' is attached');
  const src = fs.readFileSync(path.join(root, 'city', 'fs-era-growth.js'), 'utf8'); assert.ok(!/Math\.random\s*\(/.test(src), 'no Math.random');
  for (const n of ['Bellwether', 'Cobblers', 'Whippletree', 'Windlass', 'Gaslight', 'Carousel']) assert.ok(!src.includes(n), 'no names in the drawing code');
  console.log('the growth era’s buildings pass');
})().catch((e) => { console.error(e); process.exit(1); });
