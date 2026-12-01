// Runs every tests/viewer/*.test.cjs in turn (each is a standalone script that exits non-zero on failure).
// node tests/viewer/run.cjs [filter]
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const only = process.argv[2] || '';
const files = fs.readdirSync(__dirname).filter((f) => f.endsWith('.test.cjs') && f.includes(only)).sort();
let failed = 0;
for (const f of files) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [path.join(__dirname, f)], { stdio: 'inherit' });
  const ok = r.status === 0;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${f} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (!ok) failed++;
}
console.log(`${files.length - failed} of ${files.length} viewer test files passed`);
process.exit(failed ? 1 : 0);
