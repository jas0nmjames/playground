// Light stays as it was (decision 3.36): every mesh Light draws (solid parts, flat layers, plus the old box cars, which now live
// in their own mesh) is the same set of vertices as before the second fidelity pass, over a spread of chunks in every district.
// The hash adds one number per vertex, so it does not depend on the order parts are written in.
const assert = require('assert'), fs = require('fs'), path = require('path');
const GOLD = { n: 587436, h: 975406850 }; // computed from the code before 3.46, over the meshes Light draws (no longer the Balanced and High own mesh, which held the grown trees)
(async () => {
  const kits = await import(path.join(__dirname, '..', '..', 'city', 'fs-kits.js'));
  const dir = path.join(__dirname, '..', '..', 'data', 'plan', 'v1', 'chunks'), files = fs.readdirSync(dir).sort().filter((_, i) => i % 29 === 0);
  let n = 0, h = 0;
  const add = (g) => { if (!g || g.empty) return; for (let i = 0; i < g.n; i++) { let x = 2166136261; for (const v of [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2], g.nrm[i * 3], g.nrm[i * 3 + 1], g.nrm[i * 3 + 2], g.col[i * 3], g.col[i * 3 + 1], g.col[i * 3 + 2], g.pk[i * 2], g.pk[i * 2 + 1]]) { x ^= Math.round(v * 1000) | 0; x = Math.imul(x, 16777619); } h = (h + (x >>> 0)) >>> 0; n++; } };
  for (const f of files) for (const [i, b] of JSON.parse(fs.readFileSync(path.join(dir, f))).buildings.entries()) {
    if (b.use === 'scenery' && !b.h) continue;
    const out = { solid: new kits.Geo(), carL: new kits.Geo(), treeL: new kits.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new kits.Geo()), own: new kits.Geo(), rec: { win: [], cars: [], lots: [] } }, fur = new kits.Geo();
    kits.buildBuilding(out, b, kits.mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1)); kits.furniture(fur, b, kits.mulberry((b.recipe ^ 0x5bd1e995) >>> 0 || 1));
    add(out.solid); add(out.treeL); add(out.carL); out.flat.forEach(add); add(fur);
  }
  console.log('light-unchanged', JSON.stringify({ n, h }));
  if (!GOLD.n) { console.log('no golden yet'); return; }
  assert.deepStrictEqual({ n, h }, GOLD, 'Light draws the same vertices as before');
})().catch((e) => { console.error(e); process.exit(1); });
