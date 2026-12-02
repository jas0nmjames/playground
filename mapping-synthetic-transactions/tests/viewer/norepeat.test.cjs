// The era kits' no-repeat rule over the whole county, without a browser: no two homes within two lots (and 120 m) of
// each other on the same side of a street share a recipe (form, walls, roof, door). Reads every plan chunk.
const assert = require('assert'), fs = require('fs'), path = require('path');
(async () => {
  const kits = await import(path.join(__dirname, '..', '..', 'city', 'fs-kits.js'));
  const dir = path.join(__dirname, '..', '..', 'data', 'plan', 'v1', 'chunks'), streets = new Map();
  for (const f of fs.readdirSync(dir)) for (const b of JSON.parse(fs.readFileSync(path.join(dir, f))).buildings)
    if (b.use === 'home' && ['house', 'rowhouse', 'millhouse', 'farmhouse'].includes(b.kind)) { const id = b.street_id + b.side; (streets.get(id) || streets.set(id, []).get(id)).push(b); }
  let pairs = 0; const same = [];
  for (const list of streets.values()) {
    list.sort((a, b) => a.along - b.along);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j <= i + 2 && j < list.length; j++) {
      if (list[j].along - list[i].along > 120) continue;
      pairs++; if (kits.sigOf(list[i]) === kits.sigOf(list[j])) same.push([list[i].building_id, list[j].building_id]);
    }
  }
  console.log(`no-repeat: ${pairs} neighbouring pairs, ${same.length} identical`);
  assert.ok(pairs > 50000, 'the county has its homes');
  assert.deepStrictEqual(same.slice(0, 5), [], 'no identical recipe next door');
})().catch((e) => { console.error(e); process.exit(1); });
