// Full scale fidelity 3, the Fox Hollow kit (city/fs-era-fox.js), without a browser: three real chunks go through buildBuilding, buildFine and the
// kit's hooks. Facade skins, panelled garage doors, entries, mulch beds, mailboxes and street lights exist, only in `fine`; the Light layers are
// untouched; the same input gives the same geometry; condition comes only from rec.cond (a kept, a fair and a tired house are the same parts in
// different colours, with fair within 0.08 of kept and tired about 0.2 toward the grey); no part stands inside a neighbour's footprint or on a
// carriageway; and the source draws from no Math.random and writes no names.
const assert = require('assert'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, '..', '..'), K = await import(path.join(root, 'city', 'fs-kits.js')), F = await import(path.join(root, 'city', 'fs-fine.js')), E = await import(path.join(root, 'city', 'fs-era.js'));
  const dir = path.join(root, 'data', 'plan', 'v1', 'chunks'), county = JSON.parse(fs.readFileSync(path.join(root, 'data', 'plan', 'v1', 'county.json')));
  // the three densest Fox Hollow chunks (derived, not named)
  const files = fs.readdirSync(dir).sort(), load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f))).buildings, keyOf = (f) => f.replace('.json', '').split('_').map(Number);
  const count = files.map((f) => [f, load(f).filter((b) => b.era_kit === 'fox' && b.kind === 'house').length]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const picks = count.slice(0, 3).map((c) => c[0]); assert.ok(picks.length === 3 && count[2][1] > 20, 'three chunks with Fox Hollow houses');

  const LAYERS = ['solid', 'own', 'carL', 'treeL', 'lobe'];
  const hash = (g) => { let h = 0; for (let i = 0; i < g.pos.length; i++) h = (h * 31 + Math.round(g.pos[i] * 100)) | 0; for (let i = 0; i < g.col.length; i++) h = (h * 31 + g.col[i]) | 0; return h + ':' + g.n; };
  const mk = () => ({ solid: new K.Geo(), carL: new K.Geo(), treeL: new K.Geo(), lobe: new K.Geo(), flat: [0, 1, 2, 3, 4, 5].map(() => new K.Geo()), own: new K.Geo(), rec: null });
  // one chunk; `era`: run the kit's hooks; `force`: override rec.cond before the hooks (to see what the condition changes)
  function build(f, era, force) {
    const list = load(f), [cx, cz] = keyOf(f), out = mk(), fine = new K.Geo(), cars = new K.Geo(), fur = new K.Geo(), per = new Map(), recs = new Map();
    list.forEach((b, i) => {
      if (b.use === 'scenery' && !b.h) return;
      out.rec = { win: [], cars: [], lots: [], cond: 0 }; out.solid.rec = out.rec.win;
      K.buildBuilding(out, b, K.mulberry((b.recipe ^ (i * 2654435761)) >>> 0 || 1)); K.furniture(fur, b, K.mulberry((b.recipe ^ 0x5bd1e995) >>> 0 || 1), null);
      F.buildFine(fine, cars, b, out.rec, null, county);
      if (force != null && out.rec.house) out.rec.cond = force;
      const n0 = fine.n, c0 = cars.n; if (era) E.ERA[b.era_kit].building && E.ERA[b.era_kit].building(fine, cars, b, out.rec, county); // the kit's own hook: the shared roof wear (fs-roof.js) is tested in fidelity3-ashford and does add patches by condition
      per.set(b.building_id, { from: n0, to: fine.n, carsAdded: cars.n - c0 }); recs.set(b.building_id, out.rec);
    });
    const n1 = fine.n, c1 = cars.n; if (era) E.eraChunk(fine, cars, list, cx, cz, county);
    return { list, out, fine, cars, fur, per, recs, chunkFrom: n1, carsAdded: cars.n - c1 + [...per.values()].reduce((s, p) => s + p.carsAdded, 0) };
  }
  const local = (b, x, z) => { const c = Math.cos(b.ry), s = Math.sin(b.ry); return [(x - b.x) * c - (z - b.z) * s, (x - b.x) * s + (z - b.z) * c]; };
  const vert = (g, i) => ({ x: g.pos[i * 3], y: g.pos[i * 3 + 1], z: g.pos[i * 3 + 2], c: [g.col[i * 3], g.col[i * 3 + 1], g.col[i * 3 + 2]], k: g.pk[i * 2] });

  // within 0.5 m of the outline of the house or of its garage (the builder's own walls)
  const hugs = (b, q) => { const g = (K.recipeOf(b).rank % 2) ? 1 : -1, edge = (cu, cv, rw, rd) => { const du = Math.abs(q.u - cu) - rw / 2, dv = Math.abs(q.v - cv) - rd / 2; return Math.max(du, dv) < 0.5 && Math.max(du, dv) > -0.5; };
    return edge(0, 0, b.w, b.d) || edge(g * (b.w / 2 + 3.1), 1, 6.2, b.d * 0.8); };
  let planHouses = 0, houses = 0, withSkin = 0, doors = 0, entries = 0, mulch = 0, mail = 0, lamps = 0, lightsN = 0, bytes = [];
  const tally = [0, 0, 0];
  for (const f of picks) {
    const base = build(f, false), A = build(f, true), B = build(f, true);
    // Light and the other layers: not a vertex changed by the kit's hooks; cars untouched by them
    for (const L of LAYERS) assert.strictEqual(hash(A.out[L]), hash(base.out[L]), 'Light layer ' + L + ' is untouched by the kit');
    A.out.flat.forEach((g, i) => assert.strictEqual(hash(g), hash(base.out.flat[i]), 'flat layer ' + i + ' is untouched'));
    assert.strictEqual(hash(A.fur), hash(base.fur), 'furniture is untouched'); assert.strictEqual(A.carsAdded, 0, 'the kit adds nothing to cars');
    assert.strictEqual(hash(A.fine), hash(B.fine), 'the same each time');
    assert.ok(A.fine.n > base.fine.n, 'the kit adds to fine');
    bytes.push([f, base.fine.pack(), A.fine.pack()]);
    // the part of fine that is the kit's: from each house's start to its end, then the chunk's
    const kept = A.list.filter((b) => b.era_kit === 'fox' && b.kind === 'house');
    const T3 = kept.length;
    for (const b of kept) {
      const p = A.per.get(b.building_id), rec = A.recs.get(b.building_id), H = rec.house, T = K.frameOf(b); houses++; tally[rec.cond]++;
      assert.ok(p.to > p.from, 'every Fox Hollow house gets detail: ' + b.building_id);
      const vs = []; for (let i = p.from; i < p.to; i++) vs.push(vert(A.fine, i));
      const lv = vs.map((v) => { const [u, w] = local(b, v.x, v.z); return { ...v, u, v: w }; });
      // 1. a skin 0.012 m outside the front wall (siding 1, or brick 2 / stone 17 on the lower storey)
      const front = lv.filter((q) => Math.abs(q.v + b.d / 2 + 0.012) < 1e-3 && (q.k === 1 || q.k === 2 || q.k === 17) && q.y >= H.fnd - 1e-6);
      if (front.length >= 4) withSkin++; else assert.fail('no front skin on ' + b.building_id);
      assert.ok(lv.some((q) => Math.abs(q.v - b.d / 2 - 0.012) < 1e-3 && q.k === 1), 'back skin');
      // 2. a panelled garage door in front of the builder's pale patch (0.05 from the garage face)
      const gfv = 1 - b.d * 0.4;
      if (lv.some((q) => Math.abs(q.v - (gfv - 0.09)) < 1e-3 && q.k === 0) && lv.some((q) => Math.abs(q.v - (gfv - 0.075)) < 1e-3)) doors++;
      // 3. entry: a roof of its own over the door for the plans the lab gives one, and the full porch with rails for Ashby B
      // only the house's own frame: nothing deeper than the lot (back 8 m, sides 19 m), nothing in a neighbour, nothing on a road
      for (const q of lv) {
        assert.ok(q.y > -0.001 && q.y < 13 && Math.abs(q.u) < 22 && q.v > -40 && q.v < b.d / 2 + 8, 'inside the lot: ' + b.building_id + ' u' + q.u.toFixed(1) + ' v' + q.v.toFixed(1) + ' y' + q.y.toFixed(2) + ' k' + q.k);
        if (!hugs(b, q)) assert.ok(!F.nearRoad(county, q.x, q.z, -0.12), 'not on a carriageway: ' + b.building_id + ' k' + q.k + ' u' + q.u.toFixed(1) + ' v' + q.v.toFixed(1) + ' y' + q.y.toFixed(2));
      }
      for (const o of A.list) {
        if (o === b) continue; const dx = o.x - b.x, dz = o.z - b.z; if (dx * dx + dz * dz > 60 * 60) continue;
        const rects = [[0, 0, o.w, o.d]]; if (o.era_kit === 'fox' && o.kind === 'house') { const g = (K.recipeOf(o).rank % 2) ? 1 : -1; rects.push([g * (o.w / 2 + 3.1), 1, 6.2, o.d * 0.8]); }
        for (const q of lv) { if (q.y < 0.5 || hugs(b, q) || [1, 2, 14, 17].includes(q.k)) continue; /* a skin or board on the builder's own walls and gables; the plan sometimes lets two garages overlap */ const [u, w] = local(o, q.x, q.z); for (const [cu, cv, rw, rd] of rects) assert.ok(!(Math.abs(u - cu) < rw / 2 - 0.15 && Math.abs(w - cv) < rd / 2 - 0.15), 'not inside ' + o.building_id + ' (from ' + b.building_id + ') k' + q.k + ' y' + q.y.toFixed(2) + ' own u' + q.u.toFixed(1) + ' v' + q.v.toFixed(1) + ' dist ' + Math.hypot(dx, dz).toFixed(1) + ' rect ' + cu.toFixed(1) + ',' + cv.toFixed(1) + ',' + rw + ',' + rd.toFixed(1)); }
      }
    }
    // the chunk hook: yards (mulch beds at 0.115, shrubs, mailboxes 1.0 to 1.26 m up, lamp posts with glowing heads, young trees) and street lights
    const cv = []; for (let i = A.chunkFrom; i < A.fine.n; i++) cv.push(vert(A.fine, i));
    for (const b of kept) if (/^(ashby|brookfield|everett)-/.test(b.model)) { planHouses++; const H = A.recs.get(b.building_id).house; if (cv.some((q) => { const [u, w] = local(b, q.x, q.z); return q.k === 3 && w < -b.d / 2 - 0.5 && q.y > 2.5 && Math.abs(u - H.doorU) < 6; })) entries++; }
    for (const q of cv) {
      assert.ok(!F.nearRoad(county, q.x, q.z, -0.12), 'a yard part or street light is not on the carriageway');
      for (const o of A.list) { const dx = o.x - q.x, dz = o.z - q.z; if (dx * dx + dz * dz > 40 * 40 || q.y < 0.3) continue; const [u, w] = local(o, q.x, q.z), g = (K.recipeOf(o).rank % 2) ? 1 : -1;
        const rects = [[0, 0, o.w, o.d]]; if (o.era_kit === 'fox' && o.kind === 'house') rects.push([g * (o.w / 2 + 3.1), 1, 6.2, o.d * 0.8]);
        for (const [cu, cv2, rw, rd] of rects) assert.ok(!(Math.abs(u - cu) < rw / 2 - 0.2 && Math.abs(w - cv2) < rd / 2 - 0.2), 'a yard part is not inside ' + o.building_id + ' k' + q.k); }
    }
    mulch += new Set(cv.filter((q) => q.k === 11 && Math.abs(q.y - 0.115) < 1e-4).map((q) => Math.round(q.x * 2) + ',' + Math.round(q.z * 2))).size;
    mail += cv.filter((q) => q.k === 12 && q.y > 1.2 && q.y < 1.27).length / 4; lamps += new Set(cv.filter((q) => q.k === 13 && q.y > 2.2 && q.y < 3).map((q) => Math.round(q.x) + ',' + Math.round(q.z))).size;
    lightsN += new Set(cv.filter((q) => q.k === 13 && q.y > 5.3).map((q) => Math.round(q.x / 2) + ',' + Math.round(q.z / 2))).size;
    void T3;
  }
  console.log(`houses ${houses}: skin ${withSkin}, garage doors ${doors}, entry roofs ${entries}, mulch ${mulch}, mailboxes ${mail}, lamp posts ${lamps}, light heads ${lightsN}`);
  assert.strictEqual(withSkin, houses, 'every house has a skin'); assert.ok(entries > planHouses * 0.9, 'the lab entry roofs: ' + entries + ' of ' + planHouses); assert.ok(doors > houses * 0.95, 'garage doors on the houses with a garage'); assert.ok(mail > houses * 0.6, 'a mailbox for most houses (a few have no clear curb): ' + mail);
  assert.ok(mulch > houses * 0.5 && lamps > 0 && lightsN >= 4, 'beds, a lamp post now and then, street lights');
  const share = tally.map((n) => n / houses); assert.ok(share[0] > 0.5 && share[0] < 0.75 && share[2] < 0.2, 'the condition mix is the shared one (62/27/11 %): ' + share.map((x) => x.toFixed(2)));

  // ---- condition: only colour. A kept, a fair and a tired house are the same parts. ----
  const f0 = picks[0], c0 = build(f0, true, 0), c1 = build(f0, true, 1), c2 = build(f0, true, 2); let diff1 = 0, diff2 = 0, n = 0;
  assert.strictEqual(c0.fine.n, c1.fine.n, 'fair adds and removes no part'); assert.strictEqual(c0.fine.n, c2.fine.n, 'tired adds and removes no part (its one sign of age is a colour)');
  for (const b of c0.list.filter((b) => b.era_kit === 'fox' && b.kind === 'house')) {
    const p = c0.per.get(b.building_id);
    for (let i = p.from; i < p.to; i++) { const v = vert(c0.fine, i), v1 = vert(c1.fine, i), v2 = vert(c2.fine, i); assert.deepStrictEqual([v.x, v.y, v.z, v.k], [v1.x, v1.y, v1.z, v1.k], 'same place'); assert.deepStrictEqual([v.x, v.y, v.z, v.k], [v2.x, v2.y, v2.z, v2.k]);
      // house skins only (siding at 0.012): how far each colour moved toward '#a8a398'
      if (v.k === 1) { const away = (c) => Math.hypot(c[0] - 168, c[1] - 163, c[2] - 152); const a0 = away(v.c); if (a0 > 40) { diff1 += 1 - away(v1.c) / a0; diff2 += 1 - away(v2.c) / a0; n++; } } }
  }
  diff1 /= n; diff2 /= n; assert.ok(diff1 > 0.02 && diff1 <= 0.085, 'fair is a hair faded: ' + diff1.toFixed(3)); assert.ok(diff2 > 0.15 && diff2 < 0.25, 'tired is faded about 0.2: ' + diff2.toFixed(3));

  // ---- the source: no Math.random, no names ----
  const src = fs.readFileSync(path.join(root, 'city', 'fs-era-fox.js'), 'utf8').replace(/\/\/.*$/gm, '');
  assert.ok(!/Math\.random/.test(src), 'no Math.random'); assert.ok(!/signText|planSigns|signs\s*[:(]/.test(src), 'no lettering from this kit');
  assert.ok(!/['"](D\d|[A-Z][a-z]+ (Hollow|Street|Court|Drive))/.test(src), 'no district id or place name written into the code');

  let b0 = 0, b1 = 0; for (const [, a, c] of bytes) { const sz = (p) => p.pos.byteLength + p.nrm.byteLength + p.col.byteLength + p.pk.byteLength + p.idx.byteLength; b0 += sz(a); b1 += sz(c); }
  console.log(`fine mesh bytes over ${bytes.length} chunks: ${b0} before, ${b1} after`);
  console.log('fidelity3-fox: ok');
})().catch((e) => { console.error(e); process.exit(1); });
