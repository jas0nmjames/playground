#!/usr/bin/env node
// Write data/runs/v2/compare.json: each published v2 day's counts, for the data explorer's "Next to an ordinary weekday"
// (decision 3.81). One small file, so comparing days never downloads a second day.
//
//     node tools/compare_days.cjs            write the file
//     node tools/compare_days.cjs --check    fail if the file isn't what the published days give
//
// Run it after every rebuild, once data/runs/manifest.json names the new zips. Each day holds:
//     sha256     the zip the counts came from; the explorer leaves out a day whose zip has changed since
//     records, failed    every record, and the ones that didn't work
//     reasons    friction tag -> records that didn't work and carry it
//     worked     what-worked tag -> records that carry it
//     districts  district -> [records, records that didn't work]
// "Didn't work" is the explorer's rule: a failed attempt, an outcome of declined, abandoned, failed or rescheduled, or a loss
// to a scam (trust.js, the same file the page reads). tests/viewer/compare-day.test.cjs holds the two together.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'data/runs/v2/compare.json');
const fflate = require(path.join(ROOT, 'fflate.js'));
global.window = {}; require(path.join(ROOT, 'trust.js')); const T = window.MVTrust;
const BAD = new Set(['declined', 'abandoned', 'failed', 'rescheduled']);

function* rows(text) { // quoted fields may hold commas, line breaks and doubled quotes
  let row = [], p = 0; const n = text.length;
  while (p < n) {
    let v;
    if (text[p] === '"') {
      let q = p + 1; for (;;) { q = text.indexOf('"', q); if (text[q + 1] !== '"') break; q += 2; }
      v = text.slice(p + 1, q).replace(/""/g, '"'); p = q + 1;
    } else { let q = p; while (q < n && text[q] !== ',' && text[q] !== '\n') q++; v = text.slice(p, q).replace(/\r$/, ''); p = q; }
    row.push(v);
    if (text[p] === '\r') p++;
    if (p >= n || text[p] === '\n') { yield row; row = []; }
    p++;
  }
}
const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
function day(run) {
  const zip = fs.readFileSync(path.join(ROOT, run.path)), sha = crypto.createHash('sha256').update(zip).digest('hex');
  if (sha !== run.sha256) throw new Error(`${run.path} is not the zip the manifest names`);
  const files = fflate.unzipSync(new Uint8Array(zip), { filter: (f) => f.name.endsWith('/records.csv') });
  const it = rows(Buffer.from(Object.values(files)[0]).toString('utf8')), head = it.next().value, NUM = new Set(['amount_gross', 'amount_paid_by_third_party']);
  const want = ['record_type', 'job_category', 'outcome', 'friction_tags', 'lens_tags', 'related_record_id', 'narrative', 'worked_tags', 'district', ...NUM].map((k) => { if (!head.includes(k)) throw new Error(`${run.date} has no ${k}`); return [k, head.indexOf(k)]; });
  const d = { sha256: sha, records: 0, failed: 0, reasons: {}, worked: {}, districts: {} };
  for (const f of it) {
    const r = {}; for (const [k, i] of want) r[k] = NUM.has(k) ? +f[i] || 0 : f[i];
    const bad = r.record_type === 'failed_attempt' || BAD.has(r.outcome) || (T.is(r) && T.isLoss(r)), at = (d.districts[r.district] = d.districts[r.district] || [0, 0]);
    d.records++; at[0]++;
    for (const t of new Set(r.worked_tags.split(';').filter(Boolean))) d.worked[t] = (d.worked[t] || 0) + 1;
    if (!bad) continue;
    d.failed++; at[1]++;
    for (const t of new Set(r.friction_tags.split(';').filter(Boolean))) d.reasons[t] = (d.reasons[t] || 0) + 1;
  }
  for (const k of ['reasons', 'worked', 'districts']) d[k] = sorted(d[k]);
  return d;
}

const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/runs/manifest.json'), 'utf8'));
const days = {}; for (const r of man.runs.filter((x) => x.version === 'v2').sort((a, b) => (a.date < b.date ? -1 : 1))) days[r.date] = day(r);
const text = '{\n "about": "Counts for each published v2 day, written by tools/compare_days.cjs. Read by the data explorer.",\n "days": {\n'
  + Object.entries(days).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n }\n}\n';
if (process.argv.includes('--check')) {
  if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) { console.error('data/runs/v2/compare.json is out of date: run node tools/compare_days.cjs'); process.exit(1); }
  console.log(`compare.json matches the ${Object.keys(days).length} published days`);
} else { fs.writeFileSync(OUT, text); console.log(`${Object.keys(days).length} days, ${text.length} bytes`); }
