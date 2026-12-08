// Wave 3v: a #place= link made before plan-v2 names a plan-v1 building. It must open the plan-v2 building that now holds
// the same organization (through data/plan/v2/building-id-map-v1.csv); a link with plan=v2 opens its id as it is.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const ROOT = path.join(__dirname, '../..');
const csv = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
(async () => {
  // an organization alone in its building whose building id changed between the plans (so the link only works through the map)
  // (a home would open as its household in the Miniature, so the hash would carry no place=)
  const rows1 = csv('data/plan/v1/org_sites.csv'), once = new Map(), v2rows = new Map(csv('data/plan/v2/org_sites.csv').map((r) => [r[0], r]));
  for (const r of rows1) once.set(r[3], (once.get(r[3]) || 0) + 1);
  const map = new Map(csv('data/plan/v2/building-id-map-v1.csv').map((r) => [r[0], r[1]]));
  const v1 = rows1.find((r) => r[2] === 'Garfield Park' && r[3] && once.get(r[3]) === 1 && v2rows.get(r[0]) && v2rows.get(r[0])[3] && v2rows.get(r[0])[3] !== r[3]);
  assert.ok(v1, 'a Garfield Park organization whose building id changed');
  const oid = v1[0], oldId = v1[3], newId = v2rows.get(oid)[3], xz = (r) => [+r[r.length - 2], +r[r.length - 1]], [nx, nz] = xz(v2rows.get(oid)); // the address is quoted and holds commas: x and z are the last two fields
  assert.notStrictEqual(oldId, newId);
  assert.strictEqual(map.get(oldId), newId, 'the id map sends the organization’s old building to its new one');
  console.log(oid, oldId, '->', newId);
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
    // an old Full-scale link: its camera stood over plan-v1's land, so the view looks at the plan-v2 building instead
    // (a fresh page: reloading this one could carry the hash the page itself rewrote)
    const { page: p3, log: log3 } = await open(url, browser);
    await p3.goto(url + '?intro=0#view=full&place=' + encodeURIComponent(oldId) + '&t=600&cam=' + xz(v1).map(Math.round).join(',') + ',300,0.40'); await waitDay(p3);
    await p3.waitForFunction(() => App.Hash && App.Hash.ready && App.S.view === 'full' && App.views.full && App.views.full.getCam, null, { timeout: 240000, polling: 500 });
    await p3.waitForTimeout(1500);
    const cam = await p3.evaluate(() => App.views.full.getCam()), h3 = await p3.evaluate(() => { App.writeHash(); return location.hash; });
    assert.deepStrictEqual(log3.errors, [], 'no page errors (old Full-scale link)');
    console.log('old full link ->', JSON.stringify(cam), h3);
    assert.ok(Math.hypot(cam.x - nx, cam.z - nz) < 5, 'the camera looks at the plan-v2 building, not the plan-v1 spot');
    assert.ok(h3.includes('place=' + encodeURIComponent(newId)) && h3.includes('plan=v2'), 'and the link is rewritten for plan-v2');
    assert.deepStrictEqual(log.errors, [], 'no page errors');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
