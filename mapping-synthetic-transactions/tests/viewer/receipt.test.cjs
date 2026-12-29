// The itemized grocery receipt and the steps of a card payment (plan 1.11; Jason picked the paper receipt and the steps, Dec 26).
// Every grocery record's receipt adds up to the record to the cent, both halves of a SNAP trip show the same receipt, and prices
// match the BLS table. The steps are checked with a published day's own card_timing.csv, then without a row, then with a made-up one that led to a failure.
// MV_SHOTS=<dir> also saves screenshots at phone and laptop sizes.
const assert = require('assert'), fs = require('fs'), path = require('path');
const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
const SHOTS = process.env.MV_SHOTS, M = require('../../receipt.js');

// ---- prices: every unit price is in the sourced table
const prices = new Set(fs.readFileSync(path.join(ROOT, 'sources/derived/bls_average_prices_2026-11.csv'), 'utf8').match(/,\d+\.\d{3},U\.S\. city/g).map((x) => +x.split(',')[1]));
for (const it of [...M.FOODS, ...M.CLOSERS]) assert.ok(prices.has(it[1]), `${it[0]} has a sourced price`);

// ---- the index: the sourced factors, small packages dearer per ounce, prices moved to the record's month
const index = Object.fromEntries(fs.readFileSync(path.join(ROOT, 'sources/derived/receipt_price_index.csv'), 'utf8').trim().split('\n').slice(1).map((l) => l.split(',').slice(0, 2)));
assert.deepStrictEqual([M.INDEX.size, M.INDEX.year], [+index.size_power, +index.yearly_change]);
const food = (n) => M.FOODS.find((it) => it[0] === n), at = (n, on) => M.price(food(n), on);
assert.strictEqual(at('Milk, 1 gallon'), 4.19); assert.strictEqual(at('Milk, 1 gallon', '2027-11-03'), 4.28);
assert.ok(at('Milk, half gallon') > at('Milk, 1 gallon') / 2 && at('Milk, half gallon') < at('Milk, 1 gallon'));
assert.ok(M.FOODS.every((it) => M.price(it) >= Math.round(it[1] * (it[2] || 1) * 100) / 100 - .001), 'the index never lowers a price');

// ---- the steps
const gas = { job_category: 'transportation.gas_fill_up', payment_method: 'debit', amount_paid_by_user: 44.03, timestamp_local: '2027-03-03T05:02:00' };
const g = M.settle(gas, { held_amount: '125.00', charged_at: '2027-03-03T05:08:00', posted_at: '2027-03-04T03:00:00' });
assert.deepStrictEqual(g.steps.map((s) => `${s.at} ${s.head}`), ['Wed 5:02 a.m. Held: $125.00', 'Wed 5:08 a.m. Pending: $44.03', 'Thu 3:00 a.m. Posted: $44.03']);
assert.deepStrictEqual([g.call.time, g.call.more], ['about 22 hours', '$80.97 more than the gas cost']);
const quick = M.settle(gas, { held_amount: '125.00', charged_at: '2027-03-03T05:08:00', posted_at: '2027-03-03T05:08:00' });
assert.deepStrictEqual([quick.steps.map((s) => s.head), quick.call.time], [['Held: $125.00', 'Posted: $44.03'], 'about 6 minutes'], 'posted at once: never pending');
const meal = M.settle({ ...gas, job_category: 'food.sit_down_restaurant', payment_method: 'credit', amount_paid_by_user: 60 }, { held_amount: '50', tip_amount: '10', posted_at: '2027-03-05T03:00:00' });
assert.ok(/The tip added \$10\.00/.test(meal.steps[1].text) && !meal.call, 'a tip added later ties up nothing extra');
assert.strictEqual(M.settle(gas, undefined), null); assert.strictEqual(M.settle({ ...gas, payment_method: 'cash' }, { posted_at: '2027-03-04T03:00:00' }), null);

(async () => {
  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { webgl: false, width: 390, height: 844, deviceScaleFactor: SHOTS ? 2 : 1 });
    await page.goto(url + '?intro=0'); await waitDay(page); await page.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 30000 });
    // ---- every receipt of the day
    const all = await page.evaluate(() => {
      const out = { n: 0, bad: [], pairs: 0, other: 0, snap: null, wic: null, ms: 0, big: 0, dry: 0, fresh: [] }, freshFoods = new Set(MVReceipt.FOODS.filter((it) => it[6]).map((it) => it[0])), t0 = performance.now();
      const at = (q) => { const o = []; for (let i = q._i + 1; i < H.records.length && H.records[i]._t < q._t + 20; i++) if (H.records[i].household_id === q.household_id) o.push(H.records[i]); return o; };
      const trip = (r) => MVReceipt.trip(r, { get: (id) => H.recById.get(id), after: at, size: r._hh.info.size, dry: r._to.dry });
      for (const r of H.records) {
        if (!MVReceipt.has(r)) continue; out.n++;
        const t = trip(r); if (!t) { out.bad.push(r.record_id + ' none'); continue; }
        for (const p of t.parts) { if (p.lines.reduce((a, l) => a + l.cents, 0) !== Math.round(p.rec.amount_gross * 100)) out.bad.push(r.record_id + ' sum'); for (const l of p.lines) { if (l.other) out.other++; out.big = Math.max(out.big, l.lb); if (l.cents <= 0) out.bad.push(r.record_id + ' line'); } }
        for (const p of t.parts) if (p.rec === r && r._to.dry) { out.dry++; if (p.lines.some((l) => freshFoods.has(l.name))) out.fresh.push(r.record_id); }
        const names = t.parts.flatMap((p) => p.lines.filter((l) => !l.other).map((l) => l.name)); if (new Set(names).size !== names.length) out.bad.push(r.record_id + ' twice');
        if (t.parts.length > 1) { out.pairs++; const o = trip(t.parts.find((p) => p.rec !== r).rec); if (JSON.stringify(o.parts.map((p) => p.lines)) !== JSON.stringify(t.parts.map((p) => p.lines))) out.bad.push(r.record_id + ' halves'); if (!out.snap && t.parts[1].rec === r && r.payment_method === 'debit') out.snap = r.record_id; }
        if (!out.wic && r.payment_method === 'wic') out.wic = r.record_id;
      }
      out.ms = (performance.now() - t0) / out.n; return out;
    });
    console.log(all);
    assert.deepStrictEqual(all.bad.slice(0, 10), []); assert.ok(all.n > 1000 && all.pairs > 100 && all.big <= 7);
    assert.ok(all.dry > 100, 'dollar stores and gas stations are known'); assert.deepStrictEqual(all.fresh.slice(0, 10), [], 'and sell no fresh meat or produce');
    const sheet = async (id) => { await page.evaluate((i) => { App.setPlaying(false); App.seek(H.recById.get(i)._t + 0.01); App.select(i, null); }, id); await page.waitForFunction((i) => { const t = App.Sheet.stack[App.Sheet.stack.length - 1]; return t && t.id === i; }, id); await page.waitForTimeout(500); return page.textContent('#sheet-body'); };
    const shot = async (n) => { if (SHOTS) { await page.evaluate(() => { const h = document.querySelector('.paper,.steps'); h.previousElementSibling.scrollIntoView(); }); await page.waitForTimeout(200); await page.screenshot({ path: path.join(SHOTS, n + '.png') }); } };
    let t = await sheet(all.snap);
    for (const w of ['Receipt for the whole trip', 'Total', 'SNAP paid', 'Paid by debit card', 'The items are an estimate', 'November 2026', 'adjusted for small packages']) assert.ok(t.includes(w), `the SNAP trip says ${w}`);
    assert.ok(!t.includes('Breakdown'), 'the receipt takes the breakdown’s place'); await shot('receipt-390');
    t = await sheet(all.wic); assert.ok(t.includes('WIC paid')); await shot('wic-390');
    const over = await page.evaluate(() => document.querySelector('#sheet-body').scrollWidth - document.querySelector('#sheet-body').clientWidth); assert.ok(over <= 0, 'nothing runs off the side');
    // ---- the steps: a published row, no row (none shown), and a made-up row
    const gasId = await page.evaluate(() => H.records.find((r) => r.job_category === 'transportation.gas_fill_up' && r.outcome === 'completed' && r.payment_method === 'debit' && H.cardTiming.has(r.record_id)).record_id);
    t = await sheet(gasId); assert.ok(t.includes('How this payment settled') && t.includes('Held: $'), 'the published row shows its steps');
    await page.evaluate((id) => { H.cardTiming.delete(id); App.Sheet.close(true); }, gasId);
    t = await sheet(gasId); assert.ok(!t.includes('How this payment settled') && t.includes('Breakdown'), 'no row, no steps');
    await page.evaluate((id) => { const r = H.recById.get(id), q = H.records.find((x) => x._vk === 'fail' && x._t > r._t); H.cardTiming.set(id, { record_id: id, held_amount: '125.00', charged_at: r.timestamp_local, posted_at: '2027-03-04T03:00:00', led_to: q.record_id }); App.Sheet.close(true); }, gasId);
    t = await sheet(gasId); for (const w of ['How this payment settled', 'Held: $125.00', 'Posted: $', 'couldn’t be spent', 'What the hold led to']) assert.ok(t.includes(w), `the steps say ${w}`);
    await shot('steps-390');
    assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), []); // this page runs without WebGL on purpose
    console.log('receipt: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
