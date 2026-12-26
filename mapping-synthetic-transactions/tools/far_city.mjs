// The far city: data/plan/<version>/far.json, one small file with what Full scale needs to draw every building from a distance (city/fs-far.js
// reads it), so the ~2,900 chunk files are fetched only near the camera. tools/city_plan.mjs writes it with the chunks. Run alone, it
// writes the file (and its line in manifest.json) for a plan that is already built:
//   node tools/far_city.mjs data/plan/v2
// Columns, not records: every building is one place in each list, chunk by chunk, in the chunk files' own order. A field massing(),
// recipeOf(), frameOf() or a tap reads must be here; tests/viewer/far-city.test.cjs draws both ways and fails if one is missing.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const FAR_FILE = 'far.json';
const NAMED = ['kind', 'model', 'use', 'era_kit', 'side', 'street_id', 'landmark_id']; // text: a place in a list of names, -1 where the building has none
const SCALE = { w: 10, d: 10, h: 10, ry: 1000, along: 10 }; // numbers with decimals are kept whole: metres to the decimetre, turns to the thousandth

// chunks: [{ cx, cz, list: [building] }], in the order of the chunk files; returns the file's text
export function farText(version, chunks) {
  const names = Object.fromEntries(NAMED.map((f) => [f, []])), at = Object.fromEntries(NAMED.map((f) => [f, new Map()]));
  const cols = { id: [], x: [], z: [], recipe: [], number: [] }, cells = []; for (const f of [...NAMED, ...Object.keys(SCALE)]) cols[f] = [];
  const whole = (b, f, v, k) => { const n = Math.round(v * k); if (n / k !== v) throw new Error(`far city: ${b.building_id} ${f} ${v} has more decimals than the file keeps`); return n; };
  for (const c of chunks) {
    cells.push(c.cx, c.cz, c.list.length); let last = 0;
    for (const b of c.list) {
      const m = /^D(\d)-(\d{6})$/.exec(b.building_id); if (!m) throw new Error('far city: unexpected building id ' + b.building_id);
      const id = +m[1] * 1e6 + +m[2]; cols.id.push(id - last); last = id;
      cols.x.push(whole(b, 'x', b.x, 10) - c.cx * 3000); cols.z.push(whole(b, 'z', b.z, 10) - c.cz * 3000);
      cols.recipe.push(b.recipe); cols.number.push(b.number ?? null);
      for (const [f, k] of Object.entries(SCALE)) cols[f].push(b[f] == null ? null : whole(b, f, b[f], k));
      for (const f of NAMED) { const v = b[f]; if (v == null) { cols[f].push(-1); continue; } if (!at[f].has(v)) { at[f].set(v, names[f].length); names[f].push(v); } cols[f].push(at[f].get(v)); }
    }
  }
  const head = { plan_version: version, chunk_m: 300, buildings: cols.id.length, scale: { x: 10, z: 10, ...SCALE }, names, chunks: cells };
  return '{\n' + [...Object.entries(head), ...Object.entries(cols)].map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = process.argv[2]; if (!dir) { console.error('usage: node tools/far_city.mjs <plan folder>'); process.exit(1); }
  const mp = path.join(dir, 'manifest.json'), M = JSON.parse(fs.readFileSync(mp, 'utf8'));
  const keys = M.files.filter((f) => /^chunks\//.test(f.path)).map((f) => f.path.replace(/^chunks\/|\.json$/g, '')).sort();
  const text = farText(M.plan_version, keys.map((k) => { const [cx, cz] = k.split('_').map(Number); return { cx, cz, list: JSON.parse(fs.readFileSync(path.join(dir, 'chunks', k + '.json'), 'utf8')).buildings }; }));
  fs.writeFileSync(path.join(dir, FAR_FILE), text);
  // its line in the manifest: files are listed by path, and this one comes after the chunks and county.json
  const line = JSON.stringify({ path: FAR_FILE, bytes: Buffer.byteLength(text), sha256: crypto.createHash('sha256').update(text).digest('hex') });
  const lines = fs.readFileSync(mp, 'utf8').split('\n').filter((l) => !l.startsWith(`{"path":"${FAR_FILE}"`)), end = lines.lastIndexOf(']');
  lines[end - 1] = lines[end - 1].replace(/,$/, '') + ','; lines.splice(end, 0, line); fs.writeFileSync(mp, lines.join('\n'));
  console.log(`${path.join(dir, FAR_FILE)}: ${M.counts.buildings} buildings, ${Buffer.byteLength(text)} bytes`);
}
