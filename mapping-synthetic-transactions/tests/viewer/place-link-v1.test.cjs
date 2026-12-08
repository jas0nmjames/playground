// Wave 3v: a #place= link made before plan-v2 names a plan-v1 building. It must open the plan-v2 building that now holds
// the same organization (through data/plan/v2/building-id-map-v1.csv); a link with plan=v2 opens its id as it is.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const ROOT = path.join(__dirname, '../..');
const csv = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
(async () => {
  // a Garfield Park organization alone in its building: the building moved and was renumbered between the plans
  // (a home would open as its household in the Miniature, so the hash would carry no place=)
  const rows1 = csv('data/plan/v1/org_sites.csv'), once = new Map();
  for (const r of rows1) once.set(r[3], (once.get(r[3]) || 0) + 1);
  const v1 = rows1.find((r) => r[2] === 'Garfield Park' && r[3] && once.get(r[3]) === 1);
  const oid = v1[0], oldId = v1[3];
  const v2 = csv('data/plan/v2/org_sites.csv').find((r) => r[0] === oid);
  const newId = v2[3];
  const map = new Map(csv('data/plan/v2/building-id-map-v1.csv').map((r) => [r[0], r[1]]));
  assert.strictEqual(map.get(oldId), newId, 'the id map sends the organization’s old building to its new one');
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0#place=' + encodeURIComponent(oldId) + '&t=600'); await waitDay(page);
    await page.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 30000 });
    await page.waitForTimeout(1500);
    const h1 = await page.evaluate(() => { App.writeHash(); return location.hash; });
    console.log('old link ->', h1);
    assert.ok(h1.includes('place=' + encodeURIComponent(newId)), 'an old plan-v1 place link opens the plan-v2 building');
    assert.ok(h1.includes('plan=v2'), 'links now carry the plan');
    await page.goto(url + '?intro=0#place=' + encodeURIComponent(newId) + '&plan=v2&t=600'); await page.reload(); await waitDay(page);
    await page.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 30000 });
    await page.waitForTimeout(1500);
    const h2 = await page.evaluate(() => { App.writeHash(); return location.hash; });
    console.log('v2 link ->', h2);
    assert.ok(h2.includes('place=' + encodeURIComponent(newId)), 'a plan-v2 link opens its own id');
    assert.deepStrictEqual(log.errors, [], 'no page errors');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
