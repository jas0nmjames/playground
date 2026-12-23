// Getting out of a deep trail in the side panel (decision 3.73). A ✕ beside Back closes the whole trail at once (on a phone
// it shuts the drawer too, back to the city); Back names the sheet it goes to; opening a sheet that's already in the trail
// goes back to it instead of stacking it again. MV_SHOTS=<dir> also saves screenshots at 1440 and 390 px.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const SHOTS = process.env.MV_SHOTS;
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    for (const w of [1440, 390]) {
      const phone = w === 390;
      const { page, log } = await open(url, browser, phone ? { width: 390, height: 844, isMobile: true, hasTouch: true } : {});
      await page.goto(url + '?intro=0'); await waitDay(page);
      await page.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 30000 });
      const pick = await page.evaluate(() => { const r = H.records.find((x) => x._t > 900 && /^P/.test(x.actor_person_id) && x.household_id && H.personHH.get(x.actor_person_id)); return { rec: r.record_id, person: r.actor_person_id, cat: H.catLabel(r) }; });
      const click = (sel) => (phone ? page.tap(sel) : page.click(sel));
      const top = () => page.evaluate(() => App.Sheet.stack.map((v) => v.type + (v.person ? ':' + v.person : '')));
      const back = () => page.evaluate(() => ({ l: document.getElementById('sheet-back-l').textContent, a: document.getElementById('sheet-back').getAttribute('aria-label') }));
      await page.evaluate((id) => App.select(id), pick.rec);
      await page.waitForSelector('#sheet:not([hidden]) #sheet-close');
      assert.strictEqual((await back()).l, 'Activity', 'one sheet deep, Back goes to Activity');
      // the record → the person who did it → their household → the same person again
      await click(`#sheet-body button.who[data-person="${pick.person}"]`);
      assert.strictEqual((await back()).l, pick.cat, 'Back names the record by its category');
      const pname = await page.evaluate(() => document.getElementById('sheet-title').textContent);
      await click('#sheet-body [data-hhday]');
      assert.deepStrictEqual(await top(), ['record', 'hhday:' + pick.person, 'hhday']);
      assert.strictEqual((await back()).l, pname, 'Back names the person');
      assert.strictEqual((await back()).a, 'Back to ' + pname);
      await click(`#sheet-body .hh-list [data-person="${pick.person}"]`);
      assert.deepStrictEqual(await top(), ['record', 'hhday:' + pick.person], 'the person already in the trail is gone back to, not stacked again');
      assert.strictEqual(await page.evaluate(() => App.S.hhDay), (await page.evaluate(() => App.Sheet.stack[1].id)), 'their household stays pinned');
      // another person in the household, and one of their records: four deep
      await click('#sheet-body [data-hhday]');
      const other = await page.$$eval('#sheet-body .hh-list [data-person]', (a, p) => (a.find((b) => b.dataset.person !== p) || {}).dataset?.person, pick.person);
      if (other) {
        await click(`#sheet-body .hh-list [data-person="${other}"]`);
        const rb = await page.$('#sheet-body [data-id]'); if (rb) await (phone ? rb.tap() : rb.click());
      }
      const deep = (await top()).length; console.log(w, 'trail', await top());
      assert.strictEqual(await page.evaluate(() => document.getElementById('sheet-body').scrollTop), 0, 'a new sheet starts at its top');
      if (deep >= 4) { // Back lands where the previous sheet was left
        const was = await page.evaluate(() => App.Sheet.stack[App.Sheet.stack.length - 2].scroll || 0);
        await click('#sheet-back'); assert.strictEqual(await page.evaluate(() => document.getElementById('sheet-body').scrollTop), was, 'Back keeps the scroll');
        const rb = await page.$('#sheet-body [data-id]'); if (rb) await (phone ? rb.tap() : rb.click());
      }
      assert.ok(deep >= 3, 'a deep trail');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/deep-${w}.png` });
      // ✕ closes it all at once
      await click('#sheet-close');
      await page.waitForFunction(() => document.getElementById('sheet').hidden);
      const st = await page.evaluate(() => ({ n: App.Sheet.stack.length, sel: App.S.selId, hh: App.S.hhDay, rail: document.getElementById('rail').classList.contains('open') }));
      assert.deepStrictEqual({ n: st.n, sel: st.sel, hh: st.hh }, { n: 0, sel: null, hh: null }, 'nothing left open, selected or pinned');
      if (phone) assert.strictEqual(st.rail, false, 'on a phone the drawer shuts too: back to the city');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/closed-${w}.png` });
      assert.deepStrictEqual(log.errors.filter((e) => !/plausible|favicon/i.test(e)), [], 'no page errors');
      await page.context().close();
    }
    console.log('sheet trail: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
