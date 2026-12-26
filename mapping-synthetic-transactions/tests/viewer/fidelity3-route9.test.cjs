// Full scale fidelity 3, Open country (the Route 9 kit), without a browser: a few real plan chunks with farmsteads and county roads are built through
// buildBuilding + buildFine + the era hooks. Barn and silo detail, yards, lanes, bins, windbreaks, fence lines, pole lines, mailboxes and yard
// lights exist, only in the `fine` mesh (Light's layers do not change), the same each time, with no Math.random, nothing in a building's
// footprint or on a road, and no lettering. After the recheck: paddocks, round bales and farm ponds, and the fields Balanced and High draw
// (fs-fields.js: one look per crop, set in from the plan's edges, rows both ways).
const assert = require('assert'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, '..', '..'), cityDir = process.env.R9_CITY || path.join(root, 'city'), K = await import(path.join(cityDir, 'fs-kits.js')), F = await import(path.join(cityDir, 'fs-fine.js')), E = await import(path.join(cityDir, 'fs-era.js'));
  const plan = path.join(root, 'data', 'plan', 'v3'), county = JSON.parse(fs.readFileSync(path.join(plan, 'county.json'))), dir = path.join(plan, 'chunks');
  const load = (k) => JSON.parse(fs.readFileSync(path.join(dir, k + '.json'))).buildings;
  const FENCED = ['county', 'section', 'route'];
  // chunks: a farmhouse with two or more outbuildings and a fenced road through it, then the hamlet's (a shop or the church of the kit)
  const keys = fs.readdirSync(dir).map((f) => f.replace('.json', '')).sort(), picked = [];
  for (const k of keys) {
    if (picked.length >= 3) break;
    const [cx, cz] = k.split('_').map(Number), list = load(k);
    if (!list.some((b) => b.kind === 'farmhouse') || list.filter((b) => b.use === 'outbuilding').length < 2) continue;
    if (!county.roads.some((r) => FENCED.includes(r.kind) && r.pts.some((p) => p[0] >= cx * 300 && p[0] < cx * 300 + 300 && p[1] >= cz * 300 && p[1] < cz * 300 + 300))) continue;
    picked.push(k);
  }
  const hamlet = keys.find((k) => load(k).some((b) => b.era_kit === 'route9' && ['shop', 'church', 'gas_station'].includes(b.kind))); if (hamlet) picked.push(hamlet);
  assert.ok(picked.length >= 3, 'chunks with farmsteads and a county road: ' + picked.length);

  const hash = (g) => { let h = 0; for (let i = 0; i < g.pos.length; i++) h = (h * 31 + Math.round(g.pos[i] * 100)) | 0; for (let i = 0; i < g.col.length; i++) h = (h * 31 + g.col[i]) | 0; return h + ':' + g.n; };
  const realRandom = Math.random; Math.random = () => { throw new Error('Math.random is not allowed in a chunk build'); };
  const buildChunk = (k, withEra) => {
    const [cx, cz] = k.split('_').map(Number), list = load(k), o = { solid: new K.Geo(), carL: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), own: new K.Geo(), rec: null }, fur = new K.Geo(), fine = new K.Geo(), cars = new K.Geo();
    list.forEach((b, i) => {
      if (b.use === 'scenery' && !b.h) return;
      o.rec = { win: [], cars: [], lots: [], cond: 0 }; o.solid.rec = o.rec.win;
      K.buildBuilding(o, b, K.mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1)); K.furniture(fur, b, K.mulberry((b.recipe ^ 0x5bd1e995) >>> 0 || 1), []);
      F.buildFine(fine, cars, b, o.rec, null, county);
      if (withEra) E.eraBuilding(fine, cars, b, o.rec, county);
    });
    const light = () => [o.solid, fur, o.carL, o.own, ...o.flat].map(hash).join('|'), before = light(), carsBefore = hash(cars);
    if (withEra) E.eraChunk(fine, cars, list, cx, cz, county);
    const sp = F.planSigns(cx, cz, list, county), n0 = sp.items.length; if (withEra) E.eraSigns(sp, list, cx, cz, county);
    return { list, cx, cz, o, fur, fine, cars, lightChanged: light() !== before, carsChanged: hash(cars) !== carsBefore, signsAdded: sp.items.length - n0, sp };
  };
  // geometry census by (material kind, colour): what the hooks drew
  const census = (g) => { const m = new Map(); for (let i = 0; i < g.n; i++) { const key = g.pk[i * 2] + '#' + [g.col[i * 3], g.col[i * 3 + 1], g.col[i * 3 + 2]].map((c) => c.toString(16).padStart(2, '0')).join(''); m.set(key, (m.get(key) || 0) + 1); } return m; };
  const count = (c, test) => { let n = 0; for (const [k, v] of c) { const [kk, col] = k.split('#'); if (test(+kk, col)) n += v; } return n; };
  const obbs = (list) => list.filter((b) => b.w && b.d).map((b) => ({ x: b.x, z: b.z, c: Math.cos(b.ry), s: Math.sin(b.ry), hw: b.w / 2, hd: b.d / 2 }));
  const inside = (o, x, z, pad) => { const dx = x - o.x, dz = z - o.z, u = dx * o.c - dz * o.s, v = dx * o.s + dz * o.c; return Math.abs(u) < o.hw + pad && Math.abs(v) < o.hd + pad; };

  // nothing the kit placed stands in a building or in a street: posts, poles, lamp heads, mailbox flags, bin roofs, yard and lane plates
  const placement = (A, k) => {
    const g = A.fine, ob = obbs(A.list), pts = [], flat = [];
    for (let i = 0; i < g.n; i++) {
      const key = g.pk[i * 2], col = [g.col[i * 3], g.col[i * 3 + 1], g.col[i * 3 + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
      if ((key === 14 && (col === '6f6151' || col === '6e5d4a')) || key === 13 || (key === 0 && col === 'b33b2e') || (key === 12 && col === 'b8bcc0')) pts.push([g.pos[i * 3], g.pos[i * 3 + 2]]);
      else if (key === 11 && g.pos[i * 3 + 1] > 0.1 && g.pos[i * 3 + 1] < 0.2) flat.push([g.pos[i * 3], g.pos[i * 3 + 2]]);
    }
    for (const [x, z] of flat) { assert.ok(!ob.some((o) => inside(o, x, z, 0)), k + ': a yard or lane plate lies under a building'); assert.ok(!F.nearRoad(county, x, z, 0.5), k + ': a yard or lane plate reaches the road (' + x.toFixed(1) + ', ' + z.toFixed(1) + ')'); }
    for (const [x, z] of pts) { assert.ok(!ob.some((o) => inside(o, x, z, 0)), k + ': a post, pole or lamp stands in a building (' + x.toFixed(1) + ', ' + z.toFixed(1) + ')'); assert.ok(!F.nearRoad(county, x, z, -0.01), k + ': a post, pole or lamp stands in a street'); }
  };
  const tot = { barn: 0, silo: 0, yard: 0, bins: 0, conifer: 0, post: 0, pole: 0, lamp: 0, mailbox: 0, margin: 0 }; let farms = 0;
  for (const k of picked) {
    const A = buildChunk(k, true), B = buildChunk(k, true), base = buildChunk(k, false);
    assert.strictEqual(A.lightChanged, false, k + ': the era hooks do not touch Light\'s layers'); assert.strictEqual(A.carsChanged, false, k + ': the Route 9 hooks leave the parked cars alone');
    assert.strictEqual(hash(A.fine), hash(B.fine), k + ': the fine mesh is the same each time'); assert.strictEqual(hash(A.cars), hash(B.cars), k + ': the same cars');
    for (const [a, b2] of [[A.o.solid, base.o.solid], [A.fur, base.fur], [A.o.carL, base.o.carL], [A.o.own, base.o.own]]) assert.strictEqual(hash(a), hash(b2), k + ': Light layers are the same with the hooks on or off');
    A.o.flat.forEach((g, i) => assert.strictEqual(hash(g), hash(base.o.flat[i]), k + ': flat layer ' + i + ' unchanged'));
    assert.strictEqual(A.signsAdded, 0, k + ': the kit adds no lettering');
    assert.ok(A.fine.n > base.fine.n, k + ': the kit adds detail to fine');
    const c = census(A.fine), cb = census(base.fine); for (const [key, v] of cb) c.set(key, (c.get(key) || 0) - v);
    // barn and silo detail: battens, doors, trim, ribs, hoops, domes (kinds 12/14 in the paint colours) exist when the chunk has such a building
    if (A.list.some((b) => b.kind === 'barn')) tot.barn += count(c, (kk) => kk === 14 || kk === 12);
    if (A.list.some((b) => b.kind === 'silo')) tot.silo += count(c, (kk, col) => kk === 12 && ['9aa0a5', '1b3558', '4a4f54'].includes(col));
    tot.yard += count(c, (kk) => kk === 11); tot.bins += count(c, (kk, col) => kk === 12 && col === 'b8bcc0'); tot.conifer += count(c, (kk) => kk === 8);
    tot.post += count(c, (kk, col) => kk === 14 && col === '6f6151'); tot.pole += count(c, (kk, col) => kk === 14 && col === '6e5d4a'); tot.lamp += count(c, (kk) => kk === 13);
    tot.mailbox += count(c, (kk, col) => kk === 0 && col === 'b33b2e'); tot.margin += count(c, (kk) => kk === 4);
    farms += A.list.filter((b) => b.kind === 'farmhouse').length;
    placement(A, k);
  }
  // and a wider sample of the county's farm chunks (placement only)
  let sampled = 0; for (let i = 0; i < keys.length && sampled < 40; i += 37) { const l = load(keys[i]); if (!l.some((b) => b.era_kit === 'route9' && b.kind === 'farmhouse')) continue; placement(buildChunk(keys[i], true), keys[i]); sampled++; }
  assert.ok(sampled >= 20, 'sampled farm chunks: ' + sampled);
  Math.random = realRandom;
  console.log('route9 census (picked ' + picked.join(', ') + '):', JSON.stringify(tot), farms + ' farmhouses');
  assert.ok(tot.barn > 300, 'barns get boards, doors, trim and ribs: ' + tot.barn); assert.ok(tot.silo > 50, 'silos get hoops, a dome and a ladder: ' + tot.silo);
  assert.ok(tot.yard > 0, 'yards and lanes are drawn'); assert.ok(tot.bins >= 2, 'grain bins: ' + tot.bins); assert.ok(tot.conifer >= 8 * 72, 'a windbreak of conifers: ' + tot.conifer);
  assert.ok(tot.post > 100, 'fence posts along the roads: ' + tot.post); assert.ok(tot.pole > 0, 'a pole line: ' + tot.pole); assert.ok(tot.lamp > 0, 'a yard light (the lamp material): ' + tot.lamp); assert.ok(tot.mailbox > 0, 'mailboxes: ' + tot.mailbox);
  assert.ok(tot.margin > 0, 'grass margins on field edges: ' + tot.margin);

  // ---- after the recheck: paddocks, round bales and farm ponds, out of buildings and roads ----
  const life = { bale: 0, rail: 0, pond: 0 }; let lifeChunks = 0;
  for (let i = 0; i < keys.length && lifeChunks < 60; i += 7) {
    const l = load(keys[i]); if (!l.some((b) => b.era_kit === 'route9' && b.kind === 'barn')) continue; lifeChunks++;
    const A = buildChunk(keys[i], true), base = buildChunk(keys[i], false), g = A.fine, ob = obbs(A.list), bales = [], water = [];
    for (let v = 0; v < g.n; v++) {
      const key = g.pk[v * 2], col = [g.col[v * 3], g.col[v * 3 + 1], g.col[v * 3 + 2]].map((c) => c.toString(16).padStart(2, '0')).join(''), x = g.pos[v * 3], y = g.pos[v * 3 + 1], z = g.pos[v * 3 + 2];
      if (key === 9) water.push([x, z]); else if (key === 4 && y > 0.3) bales.push([x, z]); else if (key === 14 && ['e8e4da', '8a7b66', '7a6c58'].includes(col)) life.rail++;
    }
    life.bale += bales.length; life.pond += water.length;
    for (const [x, z] of bales) { assert.ok(!ob.some((o) => inside(o, x, z, 0)), keys[i] + ': a bale stands in a building'); assert.ok(!F.nearRoad(county, x, z, 0), keys[i] + ': a bale in a street'); }
    for (const [x, z] of water) { assert.ok(!ob.some((o) => inside(o, x, z, 0)), keys[i] + ': a pond under a building'); assert.ok(!F.nearRoad(county, x, z, 1), keys[i] + ': a pond reaches a road'); }
    assert.ok(base.fine.n <= A.fine.n);
  }
  console.log('route9 farm life over ' + lifeChunks + ' chunks with barns:', JSON.stringify(life));
  assert.ok(lifeChunks >= 30 && life.bale > 0 && life.rail > 0 && life.pond > 0, 'bales, paddock fences and ponds exist');

  // ---- the fields Balanced and High draw (fs-fields.js): one look per crop, inset from the plan's edges, rows turning at the ends ----
  const FF = await import(path.join(cityDir, 'fs-fields.js')), fg = new K.Geo(); FF.fieldsHi(fg, county.fields, 0.02);
  const kinds = new Set(); for (let v = 0; v < fg.n; v++) kinds.add(fg.pk[v * 2]);
  for (const kk of kinds) assert.ok(kk >= 19 && kk <= 24, 'field surface kinds are 19 to 24: ' + kk);
  for (const crop of ['corn', 'soy', 'wheat', 'stubble', 'fallow', 'hay', 'pasture']) assert.ok(FF.FIELD_HI[crop], 'a look for ' + crop);
  assert.ok(fg.n >= county.fields.length * 4, 'every field is drawn');
  let dirs = [0, 0]; for (let v = 0; v < fg.n; v += 4) dirs[fg.pk[v * 2 + 1] & 1]++;
  assert.ok(dirs[0] > fg.n / 16 && dirs[1] > fg.n / 16, 'rows run both ways: ' + dirs);
  // every vertex lies inside its plan field, at least 3.5 m in from its edge (a grass headland between neighbours)
  for (let v = 0; v < fg.n; v += 4) {
    const xs = [0, 1, 2, 3].map((j) => fg.pos[(v + j) * 3]), zs = [0, 1, 2, 3].map((j) => fg.pos[(v + j) * 3 + 2]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const f = county.fields.find((f) => Math.abs(cx - f.x) < f.w / 2 && Math.abs(cz - f.z) < f.d / 2); assert.ok(f, 'a field quad lies in a plan field');
    assert.ok(Math.min(...xs) >= f.x - f.w / 2 + 3.49 && Math.max(...xs) <= f.x + f.w / 2 - 3.49 && Math.min(...zs) >= f.z - f.d / 2 + 3.49 && Math.max(...zs) <= f.z + f.d / 2 - 3.49, 'a field stands in from its edges');
  }
  console.log('fidelity3-route9 ok');
})().catch((e) => { console.error(e); process.exit(1); });
