// Help from others in a household's day (design: reference/medianville-community-help-gaps-design.md, 2.2). In the city and in the
// data explorer the day's one list includes the help other households gave, marked, with the giver's day a tap away; a filter
// (Everything, This household, Help from others) shows only when there is some; the tiles count the household's own records.
// MV_SHOTS=<dir> also saves screenshots at 1440 and 390 px.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const SHOTS = process.env.MV_SHOTS;
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await waitDay(page);
    await page.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 30000 });
    // a household helped by a neighbor, and one nobody helped, both with records of their own
    const pick = await page.evaluate(() => {
      const help = H.records.find((r) => r.job_category === 'community.neighbor_help' && r._vk === 'unpaid' && r._to.type === 'household' && r._to !== r._hh && H.records.some((q) => q._hh === r._to));
      const reached = new Set(H.records.filter((r) => r._to !== r._hh).map((r) => r._to)), quiet = H.records.find((r) => r.household_id && !reached.has(r._hh) && !H.records.some((q) => q._hh !== r._hh && H.personHH.get(q.beneficiary_person_id) === r._hh));
      const hh = help._to.id, own = H.records.filter((r) => r.household_id === hh);
      return { hh, rec: help.record_id, giver: help.actor_person_id, own: own.length, unpaid: H.fmtHours(own.filter((r) => r._vk === 'unpaid').reduce((s, r) => s + r.time_minutes, 0)), quiet: quiet.household_id };
    });
    console.log('pick', pick);
    await page.evaluate((id) => App.followHousehold(id), pick.hh);
    const read = () => page.evaluate(() => ({ rows: document.querySelectorAll('#sheet-body .feed .row').length, help: document.querySelectorAll('#sheet-body .feed .helpin').length, seg: !!document.querySelector('#sheet-body .dayseg'),
      on: (document.querySelector('input[name="dayshow"]:checked') || {}).value, unpaid: [...document.querySelectorAll('#sheet-body .mini-tiles .v')][2].textContent, later: document.querySelectorAll('#sheet-body .feed.later .row').length }));
    let d = await read(); console.log('city', d);
    assert.ok(d.help > 0 && d.rows === pick.own + d.help, 'one list: its own records and the help it got');
    assert.strictEqual(d.on, 'all'); assert.strictEqual(d.later, 0, 'paused after the last of either');
    assert.strictEqual(d.unpaid, pick.unpaid, "the tiles count the household's own time only");
    const all = d; const shot = async (n) => { if (SHOTS) { await page.evaluate(() => document.querySelector('#sheet-body .dayseg').scrollIntoView()); await page.screenshot({ path: `${SHOTS}/${n}.png` }); } };
    await shot('help-day-1440');
    await page.click('label[for="ds-help"]'); d = await read();
    assert.strictEqual(d.rows, all.help); assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'ds-help', 'focus stays on the filter');
    await page.keyboard.press('ArrowLeft'); d = await read(); assert.strictEqual(d.on, 'own'); assert.strictEqual(d.rows, pick.own); assert.strictEqual(d.help, 0);
    await page.click('label[for="ds-help"]');
    // the row opens the record, Back keeps the filter, and the giver's name opens the giver's day
    await page.click(`#sheet-body .helpin [data-id="${pick.rec}"]`);
    assert.strictEqual(await page.evaluate(() => App.Sheet.stack[App.Sheet.stack.length - 1].type), 'record');
    await page.click('#sheet-back'); d = await read(); assert.strictEqual(d.on, 'help', 'Back keeps the filter');
    await page.click(`#sheet-body .helpin [data-person="${pick.giver}"]`);
    assert.strictEqual(await page.evaluate(() => App.Sheet.stack[App.Sheet.stack.length - 1].person), pick.giver);
    // nobody helped: no filter
    await page.evaluate((id) => App.followHousehold(id), pick.quiet); d = await read(); assert.ok(!d.seg && !d.help && d.rows > 0, 'no filter when there is nothing to filter');
    // 390 px: the filter fits the drawer on one line
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate((id) => App.followHousehold(id), pick.hh); await page.waitForTimeout(600);
    const fit = await page.evaluate(() => { const f = document.querySelector('.dayseg').getBoundingClientRect(), b = document.querySelector('#sheet-body').getBoundingClientRect(), h = [...document.querySelectorAll('.dayseg label')].map((l) => l.getBoundingClientRect().top); return { in: f.right <= b.right + 1, line: new Set(h).size, h: document.querySelector('.dayseg label').getBoundingClientRect().height }; });
    console.log('phone', fit); assert.ok(fit.in && fit.line === 1);
    await shot('help-day-390');
    assert.deepStrictEqual(log.errors, []);

    // the data explorer: the same records under the same filter
    const ex = await open(url, browser, { throttle: false });
    await ex.page.goto(url + 'explorer/#household-' + pick.hh);
    await ex.page.waitForSelector('#sheet-body .dayshow', { timeout: 120000 });
    const rows = () => ex.page.evaluate(() => [document.querySelectorAll('#sheet-body .mr').length, document.querySelectorAll('#sheet-body .mr.helpin').length]);
    assert.deepStrictEqual(await rows(), [all.rows, all.help], 'the explorer lists what the city does');
    if (SHOTS) { await ex.page.evaluate(() => document.querySelector('.dayshow').scrollIntoView()); await ex.page.screenshot({ path: `${SHOTS}/help-explorer-1440.png` }); }
    await ex.page.click('[data-dayshow="help"]'); assert.deepStrictEqual(await rows(), [all.help, all.help]);
    await ex.page.click('[data-dayshow="own"]'); assert.deepStrictEqual(await rows(), [pick.own, 0]);
    await ex.page.evaluate((id) => { location.hash = '#household-' + id; }, pick.quiet); await ex.page.waitForTimeout(400);
    assert.ok(!(await ex.page.$('#sheet-body .dayshow')));
    assert.deepStrictEqual(ex.log.errors, []);
    console.log('ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
