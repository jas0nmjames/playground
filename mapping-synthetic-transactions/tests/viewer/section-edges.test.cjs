// Full scale is drawn in 300 m sections, and a building belongs to the one its middle is in. Lamps, yards, fences and back walls at a section's edge
// keep clear of the buildings standing across the line too (decision 3.115), and they do it from the far city's list, which is whole before any section
// is drawn. No browser: every section with another's building at its edge is built by the page's own code, with that list and without it.
// Tree crowns (above 2.5 m) and flat ground cover (below 20 cm) may still touch a wall, as they may within a section.
const assert = require('assert'), fs = require('fs'), path = require('path'), { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const root = path.join(__dirname, '..', '..'), dir = path.join(root, 'data', 'plan', 'v3');

async function part({ n, of }) {
  const kits = 'file://' + path.join(root, 'city', 'fs-kits.js'), K = await import(kits), F = await import(path.join(root, 'city', 'fs-fine.js')), E = await import(path.join(root, 'city', 'fs-era.js')), county = JSON.parse(fs.readFileSync(path.join(dir, 'county.json')));
  const src = fs.readFileSync(path.join(root, 'city', 'fs-far.js'), 'utf8').replace("'three'", JSON.stringify('file://' + path.join(root, 'vendor', 'three-0.160.0', 'three.module.min.js'))).replace("'./fs-kits.js'", JSON.stringify(kits));
  const { decodeFar } = await import('data:text/javascript,' + encodeURIComponent(src)), far = decodeFar(JSON.parse(fs.readFileSync(path.join(dir, 'far.json'), 'utf8')));
  K.PLAN.gap = (b) => F.frontGap(county, b); const at = (x, z) => (far.get(x + '_' + z) || {}).list, CLOSE = new Set(['pelham', 'larkin', 'fox', 'ashford', 'dunmore']);
  const inside = (list, x, z) => list.find((b) => { const c = Math.cos(b.ry), s = Math.sin(b.ry), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c - dz * s) < b.w / 2 - 0.4 && Math.abs(dx * s + dz * c) < b.d / 2 - 0.4; });
  const without = new Set(), withList = new Set(); let sections = 0, i = 0;
  for (const c of far.values()) {
    if (!c.list.some((b) => CLOSE.has(b.era_kit))) continue; const near = E.nearEdge(at, c.cx, c.cz); if (!near.length || i++ % of !== n) continue; sections++;
    for (const b of near) assert.ok(!(b.x >= c.cx * 300 && b.x < c.cx * 300 + 300 && b.z >= c.cz * 300 && b.z < c.cz * 300 + 300), 'a building across the line, not one of its own');
    const list = JSON.parse(fs.readFileSync(path.join(dir, 'chunks', `${c.cx}_${c.cz}.json`))).buildings;
    for (const [hits, over] of [[without, []], [withList, near]]) {
      const out = { solid: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), own: new K.Geo(), carL: new K.Geo(), treeL: new K.Geo(), lobe: new K.Geo(), rec: null }, fine = new K.Geo(), cars = new K.Geo();
      list.forEach((b, k) => { if (b.use === 'scenery' && !b.h) return; out.rec = { win: [], cars: [], lots: [], cond: 0 }; out.solid.rec = out.rec.win; K.buildBuilding(out, b, K.mulberry((b.recipe ^ (k * 2654435761)) >>> 0 || 1)); F.buildFine(fine, cars, b, out.rec, null, county); E.eraBuilding(fine, cars, b, out.rec, county); });
      const n1 = fine.n; E.eraChunk(fine, cars, list, c.cx, c.cz, county, over);
      for (let v = n1; v < fine.n; v++) { const y = fine.pos[v * 3 + 1]; if (y < 0.2 || y > 2.5) continue; const b = inside(near, fine.pos[v * 3], fine.pos[v * 3 + 2]); if (b) hits.add(b.building_id); }
    }
  }
  return { sections, without: [...without], withList: [...withList] };
}

if (!isMainThread) part(workerData).then((r) => parentPort.postMessage(r));
else (async () => {
  const of = 3, rs = await Promise.all([0, 1, 2].map((n) => new Promise((ok, no) => { const w = new Worker(__filename, { workerData: { n, of } }); w.on('message', ok); w.on('error', no); }))), all = (k) => new Set(rs.flatMap((r) => r[k]));
  const sections = rs.reduce((a, r) => a + r.sections, 0), before = all('without'), after = all('withList'); console.log(`${sections} sections with a building across their edge: something stood in ${before.size} of those buildings without the list, in ${after.size} with it`);
  assert.ok(sections > 300 && before.size > 40, 'the plan has edges like that, and the check sees them'); assert.deepStrictEqual([...after], [], 'nothing of one section stands inside a building of the next');
  assert.ok(/eraChunk\(fine, cars, c\.list, c\.cx, c\.cz, MVPlan\.county, nearEdge\(/.test(fs.readFileSync(path.join(root, 'city', 'fullscale.js'), 'utf8')), 'and Full scale passes the list');
  console.log('section-edges: ok');
})().catch((e) => { console.error(e); process.exit(1); });
