// The street at eye level, without a browser: every building with an organization is lettered with that organization's own name (or its landmark's),
// signs sit on their buildings and face the street, lawn signs keep off the road, parked cars have a near and a far form of the same size with
// every face turned outward, and their glass never lights at night. The ground is in squares small enough to draw at eye height.
const assert = require('assert'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, '..', '..'), mod = (f) => import(path.join(root, 'city', f)), F = await mod('fs-fine.js'), K = await mod('fs-kits.js');
  // ---- what a sign says ----
  for (const [name, text] of [['Copper Kettle Coffee – Eastgate', 'Copper Kettle Coffee'], ['Arepa Parade (Courthouse Square)', 'Arepa Parade'], ['Stonebridge Gymnastics 2', 'Stonebridge Gymnastics'], ['Allied Trades & Service Workers, Local 418', 'Allied Trades & Service Workers, Local 418'],
    ['Teachers Local 7', 'Teachers Local 7'], ['U.S. Post Office – Crossroads (contract unit)', 'U.S. Post Office'], ['', null]]) assert.strictEqual(F.orgSignText(name), text, name);
  // ---- signs over the county: the plan the site reads, with each building's organization ids standing in for the names ----
  const plan = /const PLAN = '(v\d+)'/.exec(fs.readFileSync(path.join(root, 'city', 'plan.js'), 'utf8')), dir = path.join(root, 'data', 'plan', plan ? plan[1] : 'v2'), county = JSON.parse(fs.readFileSync(path.join(dir, 'county.json')));
  const orgs = new Map(); for (const line of fs.readFileSync(path.join(dir, 'org_sites.csv'), 'utf8').split('\n').slice(1)) { const [id, d, , b] = line.split(','); if (id && d !== 'outside' && b) (orgs.get(b) || orgs.set(b, []).get(b)).push('Org ' + id); }
  const namesOf = (b) => orgs.get(b.building_id) || []; let lettered = 0, lawns = 0, kinds = new Set();
  for (const f of fs.readdirSync(path.join(dir, 'chunks'))) {
    const list = JSON.parse(fs.readFileSync(path.join(dir, 'chunks', f))).buildings; if (!list.some((b) => orgs.has(b.building_id))) continue;
    const [cx, cz] = f.replace('.json', '').split('_').map(Number), P = F.planSigns(cx, cz, list, county, namesOf), by = new Map(P.items.map((it) => [it.id, it]));
    assert.strictEqual(F.planSigns(cx, cz, list, county).items.filter((it) => /^Org O/.test(it.text)).length, 0, 'no organization is lettered before the names are loaded');
    for (const b of list) {
      if (!orgs.has(b.building_id) || (b.use === 'scenery' && !b.h)) continue;
      const it = by.get(b.building_id); assert.ok(it, 'lettered: ' + b.building_id); lettered++; kinds.add(b.kind);
      const c = Math.cos(b.ry), s = Math.sin(b.ry), dx = it.x - b.x, dz = it.z - b.z, u = dx * c - dz * s, v = dx * s + dz * c;
      assert.ok(v < -b.d / 2 && Math.abs(u) <= b.w / 2 + 0.01, 'in front of its own building: ' + b.building_id); assert.ok(Math.abs(it.nx * s + it.nz * c + 1) < 1e-6, 'facing the street');
      assert.ok(Math.abs(it.w / it.h - 8) < 1e-6, 'the lettering is not stretched');
      if (it.type === 'post') { lawns++; assert.ok(!F.nearRoad(county, it.x, it.z, 0.3), 'a lawn sign is not in the road: ' + b.building_id); }
      else { assert.ok(it.w <= b.w + 0.01, 'no wider than the building: ' + b.building_id + ' ' + b.kind); assert.ok(it.y - it.h / 2 > 2 && it.y + it.h / 2 < Math.max(b.h + 0.9, 3.6), 'on the wall, above the door: ' + b.building_id + ' ' + b.kind + ' ' + b.h + ' ' + it.y); }
    }
  }
  assert.ok(lettered > 1650 && lawns > 50 && kinds.size > 10, `signs: ${lettered}, on lawns ${lawns}`);
  // ---- cars ----
  const T = K.frameOf({ x: 5, z: -3, ry: 0.7 }), size = (g) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < g.n; i++) { const dx = g.pos[i * 3] - 5, dz = g.pos[i * 3 + 2] + 3, p = [dx * T.c - dz * T.s, g.pos[i * 3 + 1], dx * T.s + dz * T.c]; p.forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); } return hi.map((v, k) => v - lo[k]); };
  const outward = (g) => { for (let i = 0; i < g.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map((j) => g.pos.slice(g.idx[i + j] * 3, g.idx[i + j] * 3 + 3)), u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]), n = g.nrm.slice(g.idx[i] * 3, g.idx[i] * 3 + 3); if ((u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2] <= 0) return false; } return true; };
  for (const kind of F.CAR_KINDS) for (const al of ['u', 'v']) for (const d of [-1, 1]) {
    const far = new K.Geo(), near = new K.Geo(), look = { kind, age: 'new', c: '#8c1c1c' }; F.addCar(far, T, 0, 0, al, d, look, 77); F.carNear(near, T, 0, 0, al, d, look, 77);
    const a = size(far), b = size(near); a.forEach((v, k) => assert.ok(Math.abs(v - b[k]) < 0.2, `${kind}: both forms are one size: ${a} ${b}`));
    assert.ok(b[al === 'u' ? 0 : 2] > b[al === 'u' ? 2 : 0] * 1.8, 'long along its own axis'); assert.ok(outward(far) && outward(near), kind + ': every face is turned outward');
    assert.ok(far.idx.length / 3 <= 32 && near.idx.length / 3 <= 140, 'cheap enough'); assert.strictEqual(far.parked.length, 1, 'the far form notes the car');
    for (const g of [far, near]) for (let i = 0; i < g.n; i++) if (g.pk[i * 2] === 7) assert.ok(g.pk[i * 2 + 1] >= 200, 'its glass stays dark at night');
    assert.strictEqual(F.nearCars(far.parked).n, near.n, 'the near mesh is built from the notes');
  }
  assert.strictEqual(F.nearCars(null), null);
  // ---- the ground plane ----
  assert.ok(+(/CELL = (\d+)/.exec(fs.readFileSync(path.join(root, 'city', 'fs-world.js'), 'utf8')) || [])[1] <= 5000, 'the ground is drawn in squares, not as one plane');
  console.log(`street-signs-cars ok: ${lettered} buildings lettered (${lawns} on lawns), ${F.CAR_KINDS.length} car kinds`);
})().catch((e) => { console.error(e); process.exit(1); });
