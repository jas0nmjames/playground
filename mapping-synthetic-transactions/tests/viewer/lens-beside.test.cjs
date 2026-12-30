// The Systems lens beside the live city, in Full scale (decision 4.15): a record's block is tinted inside its outline; its lens
// opens as a details sheet with the city still drawn; picking an entry lights its place in the layer's color, tags it with
// what stands there today and brings the camera to it; the full stack is one tap away; Back returns to the record and the view.
// MV_SHOTS=<folder> also saves pictures. node lens-beside.test.cjs [desktop|phone] runs one size.
const assert = require('assert'), path = require('path');
const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
const L = require(path.join(ROOT, 'lens-beside.js')), DOC = require(path.join(ROOT, 'systems-lens', 'blocks.json')), PL = require(path.join(ROOT, 'data', 'plan', 'v3', 'lens-places.json'));
const only = process.argv[2], SHOTS = process.env.MV_SHOTS;

// ---- the picking, without a page ----
for (const b of DOC.blocks) {
  for (const p of b.patterns) {
    const { main, more } = L.pick(DOC, PL, b, { pattern: p.id }), ids = main.map((c) => c.id);
    for (const l of p.links) assert.ok(ids.includes(l), `${b.id} ${p.id} lists ${l}, which it rests on`);
    assert.strictEqual(main.length + more.length, L.all(DOC, b).length, 'every entry is listed once, here or under more');
  }
  assert.ok(L.pick(DOC, PL, b, { district: true }).main.every((c) => c.scope === 'district'), 'the district tier lists what holds across the district');
  assert.ok(L.pick(DOC, PL, b, { side: 'helped' }).main.every((c) => c.side === 'helped' || c.side === 'mixed'), 'What helped leaves out what only hurt');
}
{ // the words on the land are only ever what stands there today
  for (const [k, p] of Object.entries(PL.places)) assert.ok(!/\b(1[89]\d\d|20\d\d)\b|hazardous|red-rated|renewal|dair/i.test(p.name), `${k} is named for today: ${p.name}`);
  const lk = DOC.blocks.find((b) => b.id === 'larkin'), h1 = lk.contexts.find((c) => c.id === 'H1');
  assert.ok(L.whereOf(PL, lk, h1).told, 'the 1938 rating is told, not drawn');
}
{ // aim: a point lands in the middle of what the panel leaves clear
  const at = L.aim({ x: 0, z: 0 }, { h: 200, pitch: 38, heading: 0, fov: 30, aspect: 0.6, below: 0.5 });
  assert.ok(at.z > 0 && Math.abs(at.x) < 1e-9, 'with a sheet below, the camera aims nearer than the point');
}

async function run(browser, url, name, opts) {
  const { page, log, ctx } = await open(url, browser, opts), phone = name === 'phone';
  const shot = (n) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}-${n}.png`) }) : null);
  const still = () => page.waitForFunction(() => !FullView._state().fly, null, { timeout: 60000 });
  await page.goto(url + '?intro=0'); await waitDay(page);
  await page.evaluate(async () => { await App.Lens.loadDoc(); await App.setView('full'); await FullView.load(); await MVPlan.loadAddresses(); App.setPlaying(false); FullView.autoQuality = false; FullView.setQuality(window.innerWidth < 700 ? 'balanced' : 'light'); });
  const rec = await page.evaluate(() => { const r = H.records.find((q) => q._blk === 'larkin' && q._pat === 'R2'); App.seek(r._t + 1); FullView.setCam({ x: 2440, z: 2050, h: 520, heading: -0.4, pitch: 40 }); return r.record_id; });
  await page.evaluate((id) => { history.replaceState(history.state, '', location.pathname + location.search + '#record=' + encodeURIComponent(id)); App.Hash.ready = false; App.Hash.last = null; App.openFromHash(); }, rec);
  await page.waitForFunction((id) => App.S.selId === id && FullView._highlight().tint > 100, rec, { timeout: 30000 });
  await still(); await page.evaluate(() => { FullView.setCam({ x: 2440, z: 2050, h: 520, heading: -0.4, pitch: 40 }); });
  const a = await page.evaluate(() => ({ hl: FullView._highlight(), side: document.body.classList.contains('lensside') }));
  console.log(name, 'record', a);
  assert.strictEqual(a.hl.lines, PL.blocks.larkin.outline.length, 'the block has its outline'); assert.ok(!a.side, 'no lens yet');
  if (phone) await page.evaluate(() => { document.getElementById('rail').classList.contains('open') || document.getElementById('drawer-btn').click(); });
  if (SHOTS && !phone) { await page.waitForTimeout(6000); await shot('1-block'); }

  await page.evaluate(() => document.querySelector('#sheet-body [data-lens]').click());
  await page.waitForFunction(() => document.querySelector('#sheet-body .lb'), null, { timeout: 20000 }); await still();
  await page.waitForFunction(() => { const h = FullView._highlight(); return h.color === 0xa77d1e && h.tint === 1 && h.meshes === 2; }, null, { timeout: 20000 });
  await page.waitForTimeout(SHOTS ? 8000 : 900);
  const b = await page.evaluate(() => {
    const tag = document.getElementById('lens-tag'), t = tag.getBoundingClientRect(), rail = document.getElementById('rail').getBoundingClientRect(), cv = FullView.canvasBox(), p = FullView.project(3350.1, 3, 2040.5);
    return { on: App.Lens.on, title: document.getElementById('sheet-title').textContent, open: [...document.querySelectorAll('[data-lctx][aria-expanded="true"]')].map((x) => x.dataset.lctx), tag: tag.hidden ? null : tag.textContent, tagBox: [t.left, t.top, t.right, t.bottom], rail: [rail.left, rail.top], at: [cv.left + p[0], cv.top + p[1]], pressed: document.getElementById('lens-btn').getAttribute('aria-pressed'), back: document.getElementById('sheet-back-l').textContent, wide: document.getElementById('sheet-body').scrollWidth - document.getElementById('sheet-body').clientWidth, hash: App.Hash.build() };
  });
  console.log(name, 'lens', b);
  assert.ok(!b.on, 'the full stack stays shut'); assert.strictEqual(b.title, 'Larkin Avenue'); assert.deepStrictEqual(b.open, ['P1'], 'it opens on the first entry with a place');
  assert.ok(/Old Medianville Savings building/.test(b.tag), 'the place is tagged with its name today'); assert.strictEqual(b.pressed, 'true'); assert.strictEqual(b.wide, 0, 'nothing runs off the side');
  assert.ok(phone ? b.at[1] < b.rail[1] && b.at[1] > 60 : b.at[0] < b.rail[0], 'the place is clear of the panel'); assert.ok(b.hash.includes('record=' + encodeURIComponent(rec)), 'the address keeps the record');
  await shot('2-place');

  // an entry told only in words: the block again, no tag, and the camera stays
  const cam0 = await page.evaluate(() => FullView.getCam());
  await page.evaluate(() => document.querySelector('[data-lctx="H1"]').click());
  await page.waitForFunction(() => FullView._highlight().tint > 100 && document.getElementById('lens-tag').hidden, null, { timeout: 20000 });
  const c = await page.evaluate(() => ({ cam: FullView.getCam(), focus: document.activeElement.dataset.lctx, txt: document.querySelector('[data-lctx="H1"]').textContent }));
  assert.ok(Math.hypot(c.cam.x - cam0.x, c.cam.z - cam0.z) < 1, 'the view stays'); assert.strictEqual(c.focus, 'H1', 'focus stays on the entry'); assert.ok(/not drawn on the city/.test(c.txt));
  // a road: the spur, as a line
  await page.evaluate(() => { const d = document.querySelector('.lb-more'); d.open = true; document.querySelector('[data-lctx="H2"]').click(); });
  await page.waitForFunction(() => { const h = FullView._highlight(); return h.color === 0x38927d && h.lines >= 1; }, null, { timeout: 20000 }); await still();
  assert.ok(await page.evaluate(() => document.querySelector('.lb-more').open), 'the longer list stays open');
  if (SHOTS) { await page.waitForTimeout(6000); await shot('3-road'); }
  // What helped
  await page.evaluate(() => document.getElementById('lb-helped').click());
  assert.ok(await page.evaluate(() => [...document.querySelectorAll('.lb-e em')].length === document.querySelectorAll('.lb-e').length), 'only what helped, or did both');

  // the full stack, and back to the sheet
  await page.evaluate(() => document.querySelector('[data-lens-stack]').click());
  await page.waitForFunction(() => App.Lens.on, null, { timeout: 20000 });
  await page.evaluate(() => App.Lens.close()); await page.waitForTimeout(700);
  assert.ok(await page.evaluate(() => !App.Lens.on && !!document.querySelector('#sheet-body .lb')), 'closing the stack comes back to the panel');
  await page.evaluate(() => document.getElementById('sheet-back').click()); await still(); await page.waitForTimeout(500);
  const d = await page.evaluate(() => ({ cam: FullView.getCam(), top: App.Sheet.stack.map((v) => v.type), side: document.body.classList.contains('lensside'), pressed: document.getElementById('lens-btn').getAttribute('aria-pressed') }));
  console.log(name, 'back', d);
  assert.deepStrictEqual(d.top, ['record'], 'Back goes to the record'); assert.ok(!d.side); assert.strictEqual(d.pressed, 'false');
  assert.ok(Math.hypot(d.cam.x - 2440, d.cam.z - 2050) < 30, 'and to the view it opened from');

  // from the header with nothing selected: the block mapped where the camera is. In the Miniature the stack opens, as before
  await page.evaluate(() => { App.Sheet.closeAll(); document.getElementById('lens-btn').click(); });
  await page.waitForFunction(() => document.querySelector('#sheet-body .lb'), null, { timeout: 20000 });
  assert.strictEqual(await page.evaluate(() => document.getElementById('sheet-title').textContent), 'Larkin Avenue');
  await page.evaluate(() => document.getElementById('sheet-back').click()); await page.waitForTimeout(400);
  assert.ok(await page.evaluate(() => !App.Sheet.stack.length && !document.body.classList.contains('lensside') && (window.innerWidth >= 1280 || !document.getElementById('rail').classList.contains('open'))), 'Back from there is the city');
  if (!phone) {
    await page.evaluate(async () => { await App.setView('mini'); document.getElementById('lens-btn').click(); });
    await page.waitForFunction(() => App.Lens.on, null, { timeout: 20000 });
  }
  console.log(name, 'memory', await page.evaluate(() => FullView._cache()));
  assert.deepStrictEqual(log.errors, [], 'no page errors'); await ctx.close();
}
(async () => {
  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    const sizes = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: SHOTS ? 2 : 1 } };
    for (const [n, o] of Object.entries(sizes)) if (!only || only === n) await run(browser, url, n, o);
    console.log('ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
