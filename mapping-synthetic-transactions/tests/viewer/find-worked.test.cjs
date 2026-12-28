// What worked, in Find and the data explorer (decision 3.79). Every published v2 day has the worked_tags column (decision 5.19); v1 doesn't,
// so neither may offer the subject there.
// MV_SHOTS=<folder> saves screenshots; MV_SIZE=phone, desktop or explorer runs one part.
const assert = require('assert'), fs = require('fs'), path = require('path');
const { chromium, ROOT, serve, open, waitDay } = require('./helper.cjs');
const shots = process.env.MV_SHOTS, only = process.env.MV_SIZE;
const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/runs/manifest.json'), 'utf8')), run = man.runs.find((r) => r.id === man.default);
const quiet = (page) => page.evaluate(() => { App.setPlaying(false); window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 1500); }); // software WebGL: few frames, so the page answers
const view = (page) => page.evaluate(() => ({ groups: [...document.querySelectorAll('#find-list [role=group]')].map((g) => g.getAttribute('aria-label')), opts: [...document.querySelectorAll('#find-list [role=option]')].map((o) => o.innerText.replace(/\s+/g, ' ').trim()), val: document.getElementById('find-in').value, open: !document.getElementById('find-pop').hidden }));
const click = (page, re) => page.evaluate((src) => { const o = [...document.querySelectorAll('#find-list [role=option]')].find((x) => new RegExp(src).test(x.innerText.replace(/\s+/g, ' ').trim())); if (!o) throw new Error('no option ' + src); o.click(); }, re.source);
const type = (page, q) => page.evaluate((v) => { const i = document.getElementById('find-in'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, q);
const num = (s) => +/([\d,]+) ?›?$/.exec(s)[1].replace(/,/g, '');

async function city(url, browser, size) {
  const { page, log } = await open(url, browser, size);
  const shot = async (n) => { if (shots) await page.screenshot({ path: `${shots}/worked-${size.width}-${n}.png` }); };
  await page.goto(url + '?intro=0#t=450'); await waitDay(page); await quiet(page);
  await page.evaluate(() => document.getElementById('find-btn').click());
  let v = await view(page); await shot('1-open');
  assert.deepStrictEqual(v.groups, ['Look for', 'Try searching for']); assert.ok(/^What worked/.test(v.opts[0]) && /^What got in the way/.test(v.opts[1]), 'the two sides, together');
  // the counts are a plain count of the records' own columns
  const plain = await page.evaluate(() => { const n = { ok: 0, way: 0, second: 0, soFar: 0 }; for (const r of H.records) { const o = r._row(); if (o.worked_tags) n.ok++; if (o.friction_tags) n.way++; if (o.worked_tags.split(';').includes('second_try_worked')) { n.second++; if (r._t <= App.S.t) n.soFar++; } r._o = null; } return n; });
  assert.strictEqual(num(v.opts[0]), plain.ok); assert.strictEqual(num(v.opts[1]), plain.way);
  // the frictions, back, then what worked
  await click(page, /^What got in the way/); v = await view(page); assert.ok(/^What got in the way/.test(v.groups[1])); assert.ok(v.opts.length > 15); assert.ok(/^Something else/.test(v.opts[v.opts.length - 1])); await shot('2-way');
  await click(page, /^‹ Back/); v = await view(page); assert.strictEqual(v.groups[0], 'Look for');
  await click(page, /^What worked/); v = await view(page); await shot('3-worked');
  assert.strictEqual(v.opts.length, 10, 'back and the nine reasons'); assert.strictEqual(num(v.opts[1]), plain.second);
  // a reason lists its transactions: so far, then later today, each saying what worked
  await click(page, /^A second try worked/); v = await view(page); await shot('4-second-try');
  assert.strictEqual(v.val, 'A second try worked'); assert.strictEqual(v.groups[1], 'Transactions so far, ' + plain.soFar.toLocaleString('en-US'));
  assert.ok(/✓ A second try worked/.test(v.opts[1])); assert.ok(v.open);
  await page.waitForFunction(() => App.Find ? App.Find.reading.ready : true, null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500); assert.strictEqual((await view(page)).groups[1], v.groups[1], 'reading the day in the background leaves the list alone');
  await click(page, /^‹ What worked/); v = await view(page); assert.strictEqual(v.val, ''); assert.strictEqual(v.opts.length, 10);
  // typing the words finds the same list, and typing leaves a reason's list
  await click(page, /^Someone helped/); await type(page, 'second try');
  await page.waitForFunction(() => /What worked/.test((document.querySelector('#find-list [role=group]') || { getAttribute: () => '' }).getAttribute('aria-label') || ''), null, { timeout: 60000 });
  v = await view(page); assert.ok(/^A second try worked/.test(v.opts[0])); await shot('5-typed');
  await click(page, /^A second try worked/); await click(page, /✓ A second try worked/);
  await page.waitForFunction(() => App.S.selId, null, { timeout: 60000 }); assert.ok(!(await view(page)).open, 'choosing one opens it');
  assert.ok(await page.evaluate(() => H.recById.get(App.S.selId).worked_tags.includes('second_try_worked')));
  assert.deepStrictEqual(log.errors, []); await page.close();
}
async function untagged(url, browser) { // v1 has no column
  const { page, log } = await open(url, browser); await page.goto(url + '?intro=0&run=v1-2027-03-03#t=450'); await waitDay(page); await quiet(page);
  await page.evaluate(() => document.getElementById('find-btn').click());
  assert.deepStrictEqual((await view(page)).groups, ['Try searching for'], 'the frictions are not offered alone');
  assert.deepStrictEqual(log.errors, []); await page.close();
}
async function explorer(url, browser) {
  for (const on of [true, false]) {
    const { page, log } = await open(url, browser, { throttle: false });
    await page.goto(url + (on ? 'explorer/#records' : 'explorer/?run=v1-2027-03-03#records')); await page.waitForFunction(() => /Kind of record/.test(document.body.innerText) && /Didn't work/.test(document.body.innerText), null, { timeout: 120000, polling: 500 });
    const names = await page.evaluate(() => [...document.querySelectorAll('details summary')].map((s) => s.textContent.trim()));
    const at = names.findIndex((n) => /^What worked/.test(n));
    if (!on) { assert.strictEqual(at, -1, 'v1 has no What worked filter'); await page.close(); continue; }
    assert.strictEqual(at, names.findIndex((n) => /^Didn't work/.test(n)) + 1, 'What worked follows Didn’t work');
    await page.evaluate(() => { const d = [...document.querySelectorAll('details')].find((x) => /^What worked/.test(x.querySelector('summary').textContent.trim())); d.open = true; });
    const lab = page.locator('label', { hasText: 'A second try worked' }).first(); await lab.click(); await page.waitForTimeout(800);
    if (shots) await page.screenshot({ path: `${shots}/worked-explorer.png` });
    const want = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/runs/v2/compare.json'), 'utf8')).days[run.date].worked.second_try_worked.toLocaleString('en-US');
    assert.ok((await page.evaluate(() => document.body.innerText)).includes(want), 'the filter shows the day’s ' + want);
    assert.deepStrictEqual(log.errors, []); await page.close();
  }
}
(async () => {
  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    if (!only || only === 'explorer') { await explorer(url, browser); await untagged(url, browser); }
    if (!only || only === 'phone') await city(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
    if (!only || only === 'desktop') await city(url, browser, { width: 1440, height: 900 });
    console.log('find-worked: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
