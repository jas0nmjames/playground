// The details panel, Find and the two cities' hand-over (decision 3.112), on September 1: figures that match the record and the clock, nothing left
// drawn for a panel that is closed, Find that knows when the day is in and what time it is, and a Full scale that opens after a first failure.
const assert = require('assert');
const { start } = require('./stubs/shell.cjs');
(async () => {
  const t = await start({ day: true, opening: true }), { page } = t, run = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms), body = () => run(() => document.getElementById('sheet-body').innerText);
  const show = async (id) => { await run((i) => { App.seek(H.recById.get(i)._t + 0.01); App.select(i); }, id); return body(); };
  await run(() => App.setPlaying(false)); await run(() => MVPlan.loadAddresses());

  // ---- a record's own figures
  assert.match(await show('R0111260'), /Time spent today\s+16 min/, 'the wait is inside the time, not added to it');
  { const x = await show('R0111532'); assert.match(x, /^[^]*\b67 min\b/); assert.ok(!/^\s*51 min$/m.test(x.split('The job')[0]), 'a failed attempt’s headline is all the time it took: ' + x.slice(0, 90)); }
  { const x = await show('R0094127'); assert.ok(!/\$0\.00/.test(x) && /15 min/.test(x), 'a call moved to another day cost time, not $0.00'); }
  { const x = await show('R0191635'); assert.ok(/Partly done/.test(x) && !/Completed/.test(x), 'a bill paid in part is not Completed'); }
  { const x = await show('R0245073'); assert.ok(!/^From/m.test(x) && !/^To$/m.test(x), 'an application with nobody named on the other side has no From and To: ' + x); }
  assert.ok(await run(() => H.records.filter((r) => r._vk === 'fail').slice(0, 4000).every((r) => !/other$/.test(H.reason(r)))), '“other” is no reason');

  // ---- what a closed panel held up goes with it
  await run(() => { App.seek(1200); App.openHouseholdDay('H00001'); }); await wait(300);
  assert.ok(await run(() => App.S.flights.some((F) => F.steady)), 'a household’s paths are up');
  await run(() => App.openPlace(MVPlan.partySite('O0427').b)); await wait(300); await run(() => App.Sheet.closeAll()); await wait(200);
  assert.deepStrictEqual(await run(() => [App.S.hhDay, App.S.flights.filter((F) => F.steady).length]), [null, 0], 'and gone once a place took its sheet and was closed');
  await show('R0111260'); await run(() => { App.Sheet.open({ type: 'hhday', id: H.recById.get('R0111260').household_id }); }); await wait(100); await run(() => App.Sheet.back()); await wait(100);
  assert.deepStrictEqual(await run(() => [App.S.selId, !!(App.S.fmap.get('R0111260') || {}).steady]), ['R0111260', true], 'Back to a record selects it again');
  await run(() => document.querySelector('.filters button').click()); assert.ok(await run(() => { const q = document.querySelector('#feed .row.sel'); return !q || q.getAttribute('aria-current') === 'true'; }), 'and its row stays marked for a screen reader');
  await run(() => { document.querySelector('.filters button').click(); App.Sheet.closeAll(); });

  // ---- the clock moves, and the open details with it
  await run(() => { App.seek(1200); App.openHouseholdDay('H00001'); }); await wait(200); const late = await body(); await run(() => App.seek(480)); await wait(400); const early = await body();
  assert.ok(/8:00 p\.m\./.test(late) && /8:00 a\.m\./.test(early) && !/8:00 p\.m\./.test(early), 'a household’s day follows the timeline');
  await run(() => App.Sheet.closeAll());

  // ---- the open record's path stays when the day reaches it
  await run(() => { const r = H.records.find((q) => q._t > 600 && q._vk === 'purchase'); window.__r = r.record_id; App.seek(r._t - 0.4); App.select(r.record_id); App.S.speed = 1; App.setPlaying(true); }); await page.waitForFunction(() => App.S.t > H.recById.get(window.__r)._t + 6, null, { timeout: 30000 });
  assert.ok(await run(() => (App.S.fmap.get(window.__r) || {}).steady), 'a record opened before its time keeps its path'); await run(() => { App.setPlaying(false); App.Sheet.closeAll(); });

  // ---- Find
  const find = async (q) => { if (await run(() => document.getElementById('find-pop').hidden)) await page.click('#find-btn'); await page.fill('#find-in', q); await wait(500); return page.innerText('#find-list'); };
  await run(() => App.seek(452)); await find('library'); await page.click('#find-list >> text=/Show all \\d+ transactions/'); await wait(300); const a = await page.innerText('#find-list');
  await page.focus('#play'); await run(() => { document.body.click(); App.seek(1200); }); await page.click('#find-btn'); await wait(500); const b = await page.innerText('#find-list');
  const count = (x) => +(/Transactions so far\s+([\d,]+)/.exec(x) || [0, '-1'])[1].replace(/,/g, ''); assert.ok(count(a) >= 0 && count(b) > count(a), `opened again later, more has happened: ${count(a)} then ${count(b)}`);
  const cam0 = await run(() => ({ ...App.cam })); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); assert.deepStrictEqual(await run(() => ({ ...App.cam })), cam0, 'arrow keys in the list don’t move the city');
  await find('r1234'); await page.keyboard.press('Enter'); await wait(500); assert.deepStrictEqual(await run(() => [App.S.selId, App.Sheet.stack.slice(-1)[0].id]), ['R0001234', 'R0001234'], 'a short record number opens the record under its own');
  await run(() => { App.writeHash(); }); assert.ok(await run(() => /record=R0001234/.test(location.hash))); await run(() => App.Sheet.closeAll());

  // ---- the browser's own keys
  await page.focus('#scene'); const z = await run(() => { const e = new KeyboardEvent('keydown', { key: '=', ctrlKey: true, bubbles: true, cancelable: true }), was = App.cam.zoom; document.getElementById('scene').dispatchEvent(e); return [e.defaultPrevented, App.cam.zoom === was]; });
  assert.deepStrictEqual(z, [false, true], 'Ctrl and + is left to the browser');

  // ---- a bill still open: only what was paid has moved (decision 3.113), so what nobody has paid is no money out
  const owed = await run(async () => {
    const r = H.records.find((q) => q._vk === 'bill' && q.outcome === 'partial' && q.amount_gross > 50 && !q.amount_paid_by_user && !q.amount_paid_by_third_party && q.household_id), k = H.records.indexOf(r), was = App.S.t;
    App.setPlaying(false); App.seek(1439.9); App.openHouseholdDay(r.household_id); await new Promise((ok) => setTimeout(ok, 300));
    const row = document.querySelector(`#sheet-body .row[data-id="${r.record_id}"]`), out = [...document.querySelectorAll('#sheet-body .mini-tiles div')].find((d) => /Money out/.test(d.textContent)).textContent;
    const paid = [...document.querySelectorAll('#sheet-body ul.feed .row .amt')].reduce((a, e) => { const m = /^−\$([\d,]+\.\d\d)/.exec(e.textContent); return a + (m ? +m[1].replace(/,/g, '') : 0); }, 0);
    const o = { amt: row.querySelector('.amt').firstChild.textContent, said: row.getAttribute('aria-label'), gross: H.fmtMoney(r.amount_gross), moved: H.cum.money[k + 1] - H.cum.money[k], out, paid: H.fmtMoney(paid) }; App.Sheet.closeAll(); App.seek(was); return o; });
  assert.strictEqual(owed.amt, owed.gross, 'the bill shows its amount, with no minus'); assert.ok(/not paid yet/.test(owed.said), owed.said); assert.strictEqual(owed.moved, 0, 'and adds nothing to Money moved'); assert.ok(owed.out.includes(owed.paid), `Money out is what was paid: ${owed.paid} in ${owed.out}`);

  // ---- a home in Full scale whose household the day doesn't have; a building that stands for one place
  await run(() => App.setView('full')); await run(() => App.openHouseholdDay('H99999')); await wait(200); assert.ok(await run(() => App.Sheet.stack.length === 0 || !!document.getElementById('sheet-title').textContent), 'a household that isn’t in the day breaks nothing'); await run(() => App.setView('mini')); assert.strictEqual(await run(() => App.S.view), 'mini');
  assert.deepStrictEqual(t.log.errors, []); await t.stop();

  // ---- before the day is in, and Full scale that fails once
  const h = await start({ opening: true, day: 'held' }), q = h.page, no = (x) => q.evaluate(x);
  await q.click('#find-btn'); await q.fill('#find-in', 'R0001234'); await q.waitForTimeout(400); await q.keyboard.press('Enter'); await q.waitForTimeout(200);
  assert.ok(!/isn’t in this day/.test(await no(() => document.getElementById('toast').textContent)), 'before the day is in, Find doesn’t say a record isn’t in it');
  await h.ctx.route('**/city/fullscale.js', (rt) => rt.abort()); await no(() => App.setView('full').catch(() => {})); await q.waitForTimeout(500);
  assert.deepStrictEqual(await no(() => [App.S.view, !!App.views.full]), ['mini', false], 'a Full scale that failed leaves the Miniature up, and nothing half built');
  if (await no(() => document.getElementById('find-pop').hidden)) await q.click('#find-btn');
  await q.fill('#find-in', 'lawyer'); await q.waitForTimeout(500); assert.ok(!/People/.test(await q.innerText('#find-list'))); h.letDay(); await q.waitForFunction(() => H.realLoaded, null, { timeout: 120000 }); 
  await q.waitForFunction(() => /People[^]*Transactions/.test(document.getElementById('find-list').innerText), null, { timeout: 30000 }).catch(() => assert.fail('left open, Find looks through the day once it is in'));
  await h.stop(); console.log('shell-sheets: ok');
})().catch((e) => { console.error(e); process.exit(1); });
