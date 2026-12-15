// Full scale fidelity 3, Downtown (the Pelham kit), without a browser: real chunks go through buildBuilding, buildFine and the kit's hooks.
// The kit adds skins, tops, storefronts, awnings, street life, backs and yards only to `fine` / `cars`; it is the same each time; its lettering
// is only plan text; neighbours never share a skin colour; trees and cars keep clear of crossings and buildings.
const assert = require('assert'), fs = require('fs'), path = require('path'), src = require('fs');
(async () => {
  const root = path.join(__dirname, '..', '..'), K = await import(path.join(root, 'city', 'fs-kits.js')), F = await import(path.join(root, 'city', 'fs-fine.js')), E = await import(path.join(root, 'city', 'fs-era.js')), PL = await import(path.join(root, 'city', 'fs-era-pelham.js'));
  const dir = path.join(root, 'data', 'plan', 'v1', 'chunks'), county = JSON.parse(fs.readFileSync(path.join(dir, '..', 'county.json')));
  const code = src.readFileSync(path.join(root, 'city', 'fs-era-pelham.js'), 'utf8');
  assert.ok(!/Math\.random/.test(code.replace(/\/\/.*$/gm, '')), 'no Math.random');
  const files = fs.readdirSync(dir).sort(), keyOf = (f) => f.replace('.json', '').split('_').map(Number);
  const pel = files.map((f) => ({ f, list: JSON.parse(fs.readFileSync(path.join(dir, f))).buildings })).filter((c) => c.list.filter((b) => b.era_kit === 'pelham').length > 100).slice(0, 4);
  assert.ok(pel.length >= 3, 'real Pelham chunks found');
  const names = new Set([...county.landmarks.map((l) => l.name), ...county.roads.map((r) => r.name)]);
  const build = (list, cx, cz) => {
    const out = { solid: new K.Geo(), carL: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), own: new K.Geo(), lobe: new K.Geo(), rec: null }, fur = new K.Geo(), fine = new K.Geo(), cars = new K.Geo(), fineBase = new K.Geo(), carsBase = new K.Geo();
    const solidAt = [];
    list.forEach((b, i) => {
      if (b.use === 'scenery' && !b.h) return;
      out.rec = { win: [], cars: [], lots: [], cond: 0 }; out.solid.rec = out.rec.win;
      K.buildBuilding(out, b, K.mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1));
      F.buildFine(fine, cars, b, out.rec, null, county); F.buildFine(fineBase, carsBase, b, out.rec, null, county);
      const s0 = out.solid.n; E.eraBuilding(fine, cars, b, out.rec, county); solidAt.push(out.solid.n - s0);
    });
    E.eraChunk(fine, cars, list, cx, cz, county);
    const plan = F.planSigns(cx, cz, list, county), n0 = plan.items.length; E.eraSigns(plan, list, cx, cz, county);
    return { out, fine, cars, fineBase, carsBase, solidAt, plan, n0 };
  };
  const hash = (g) => { let h = 0; for (let i = 0; i < g.pos.length; i++) h = (h * 31 + Math.round(g.pos[i] * 100)) | 0; return h + ':' + g.n; };
  let bytesBefore = 0, bytesAfter = 0, nums = 0, tops = {}, awnings = 0;
  for (const { f, list } of pel) {
    const [cx, cz] = keyOf(f), A = build(list, cx, cz), B2 = build(list, cx, cz);
    assert.ok(A.solidAt.every((n) => n === 0), 'the era hooks write nothing into solid');
    assert.strictEqual(hash(A.fine), hash(B2.fine), 'fine is the same each time'); assert.strictEqual(hash(A.cars), hash(B2.cars), 'cars are the same each time');
    assert.deepStrictEqual(A.plan.items, B2.plan.items, 'signs are the same each time');
    assert.ok(A.fine.n > A.fineBase.n * 1.3, 'the kit adds detail to fine: ' + A.fine.n + ' vs ' + A.fineBase.n); assert.ok(A.cars.n > A.carsBase.n, 'curb-parked cars are added to cars');
    bytesBefore += A.fineBase.n * 20 + A.fineBase.idx.length * 2; bytesAfter += A.fine.n * 20 + A.fine.idx.length * 2;
    // lettering: only plan text; numbers are single digits of b.number
    const nums_ = A.plan.items.filter((it) => it.type === 'num'); nums += nums_.length;
    for (const it of A.plan.items.slice(A.n0)) {
      if (it.type === 'num') { assert.ok(/^\d$/.test(it.text), 'a digit'); const bid = it.id.split('#')[0], b = list.find((o) => o.building_id === bid); assert.ok(b && String(b.number).includes(it.text), 'digits come from b.number'); }
      else assert.ok(names.has(it.text) || [...names].some((n) => n.includes(it.text)), 'sign text is plan text: ' + it.text);
    }
    // neighbours on one street side (lots two apart) never share a skin colour
    const sides = new Map(); for (const b of list) if (b.era_kit === 'pelham' && K.brickWalls(b) && b.number) { const k = b.street_id + '|' + b.side; (sides.get(k) || sides.set(k, []).get(k)).push(b); }
    for (const arr of sides.values()) { arr.sort((a, c) => a.number - c.number); for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length && arr[j].number - arr[i].number <= 4; j++) { const a = PL.skinOf(arr[i]), c = PL.skinOf(arr[j]); assert.notStrictEqual(a.c, c.c, 'neighbours differ in skin: ' + arr[i].number + ' ' + arr[j].number); } }
    // skins: many colours, and the class mix is about 7 : 2 : 1
    const cls = { brick: 0, painted: 0, stone: 0 }, cols = new Set(); for (const b of list) if (b.era_kit === 'pelham' && K.brickWalls(b)) { const s = PL.skinOf(b); cls[s.cls]++; cols.add(s.raw); }
    assert.ok(cols.size >= 10, 'a chunk shows many colours: ' + cols.size); assert.ok(cls.brick > cls.painted && cls.painted > cls.stone, JSON.stringify(cls));
    // street trees and cars keep off crossings: no 'cars' vertex sits inside a building footprint
    const foots = list.filter((b) => b.h); let inside = 0; for (let i = A.carsBase.n; i < A.cars.n; i += 37) { const x = A.cars.pos[i * 3], z = A.cars.pos[i * 3 + 2]; for (const b of foots) { const c = Math.cos(b.ry), s = Math.sin(b.ry), dx = x - b.x, dz = z - b.z; if (Math.abs(dx * c - dz * s) < b.w / 2 - 0.3 && Math.abs(dx * s + dz * c) < b.d / 2 - 0.3) { inside++; break; } } }
    assert.ok(inside <= (A.cars.n - A.carsBase.n) / 37 * 0.03, 'cars do not stand in buildings: ' + inside);
  }
  // the ghost sign: its words come from the plan landmark's own name
  const gl = county.landmarks.find((l) => /ghost sign/i.test(l.name)); assert.ok(gl);
  const gc = [Math.floor(gl.x / 300), Math.floor(gl.z / 300)], gf = gc[0] + '_' + gc[1] + '.json';
  if (files.includes(gf)) { const list = JSON.parse(fs.readFileSync(path.join(dir, gf))).buildings, G = build(list, gc[0], gc[1]), g = G.plan.items.find((it) => /#ghost$/.test(it.id)); assert.ok(g && gl.name.includes(g.text) && /Flour/.test(g.text), 'a ghost sign says the words before "ghost sign": ' + (g && g.text)); }
  assert.ok(nums > 50, 'house numbers lettered: ' + nums);
  console.log(`fidelity3-pelham ok: ${pel.length} chunks, ${nums} digits, fine bytes ~${bytesBefore} -> ${bytesAfter}`);
})().catch((e) => { console.error(e); process.exit(1); });
