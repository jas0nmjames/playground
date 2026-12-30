// The city and the data explorer give one day the same totals (decision 3.106), and of a bill still open both count only what was paid (3.113); a household's Money out is the sum of its rows; Find opens a
// place and a household and goes there; "Follow their day" shows the home and the day from morning to night; the day menu waits for Enter (3.102).
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve({ opening: true }); const browser = await chromium.launch();
  try {
    const ex = (async () => {
      const { page, log } = await open(url, browser); await page.goto(url + 'explorer/#summary'); await page.waitForSelector('.sum .tiles .tile', { timeout: 200000 });
      const t = await page.$$eval('.sum .tiles .tile', (as) => as.map((a) => a.textContent.replace(/\s+/g, ' ').trim()));
      const raw = await page.evaluate(() => { const R = HX.D.rec; let m = 0, u = 0; for (let i = 0; i < R.n; i++) { m += R.moved[i]; u += R.unpaid[i]; }
        const v = (c, i) => R.cols[c].v[i] || 0, oc = R.cols.outcome, open = { n: 0, bill: 0, paid: 0, moved: 0 }; // bills still open and school days missed
        for (let i = 0; i < R.n; i++) if (!R.fail[i] && ['partial', 'excused'].includes(oc.d[oc.c[i]]) && R.cols.record_type.d[R.cols.record_type.c[i]] !== 'non_monetary_job') { open.n++; open.bill += v('amount_gross', i); open.paid += (/_answered$/.test(R.cols.job_category.d[R.cols.job_category.c[i]]) ? 0 : v('amount_paid_by_user', i)) + v('amount_paid_by_third_party', i); /* an answered dispute moves only what came back */ open.moved += R.moved[i]; }
        return { money: m, unpaid: u / 60, open }; });
      assert.deepStrictEqual(log.errors, []); await page.context().close(); return { t, raw };
    })();
    const { page, log } = await open(url, browser); await page.goto(url + '?intro=0', { timeout: 180000 }); await waitDay(page); await page.evaluate(() => App.setPlaying(false));
    const city = await page.evaluate(() => { const n = H.records.length; let open = 0; H.records.forEach((r, k) => { if (r._vk !== 'fail' && r._vk !== 'unpaid' && (r.outcome === 'partial' || r.outcome === 'excused')) open += H.cum.money[k + 1] - H.cum.money[k]; }); return { money: H.cum.money[n], fails: H.cum.fails[n], unpaid: H.cum.unpaid[n] / 60, open }; });
    const e = await ex; console.log(JSON.stringify(city), JSON.stringify(e.raw), e.t.slice(0, 6).join(' | '));
    assert.ok(Math.abs(city.money - e.raw.money) < 1, 'one figure for money moved'); assert.ok(Math.abs(city.unpaid - e.raw.unpaid) < 0.1, 'and one for unpaid hours');
    assert.ok(e.raw.open.n > 1000 && e.raw.open.bill > e.raw.open.paid * 2, 'the day has bills still open'); assert.ok(Math.abs(e.raw.open.moved - e.raw.open.paid) < 0.01 && Math.abs(city.open - e.raw.open.paid) < 0.01, 'of a bill still open, only what was paid has moved');
    assert.ok(e.t.some((x) => x.includes(city.fails.toLocaleString('en-US'))), 'and one for what didn’t work');

    // Find
    const find = async (q) => { await page.evaluate((v) => { App.Sheet.closeAll(); document.getElementById('find-btn').click(); const i = document.getElementById('find-in'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, q);
      await page.waitForFunction((v) => { const o = document.querySelector('#find-list [role=option]'); return o && o.textContent.includes(v); }, q, { timeout: 60000, polling: 300 });
      const from = await page.evaluate(() => JSON.stringify([App.cam.x, App.cam.z]));
      await page.evaluate(() => document.getElementById('find-in').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })));
      await page.waitForFunction((c) => App.Sheet.stack.length && JSON.stringify([App.cam.x, App.cam.z]) !== c, from, { timeout: 30000, polling: 300 });
      return page.evaluate(() => App.Sheet.stack.map((v) => v.type)); };
    console.log('place', await find('ABC Clubhouse'), 'household', await find('H34597'));

    // Follow their day, on the welcome card's household
    await page.evaluate(() => { App.Sheet.closeAll(); App.followHousehold('H34597', false, true); }); await page.waitForTimeout(2500);
    const day = await page.evaluate(() => { const s = document.getElementById('sheet-body'), rows = [...s.querySelectorAll('ul.feed.inline .row')], amt = rows.map((r) => (r.querySelector('.amt') || {}).textContent || '');
      return { times: rows.map((r) => H.recById.get(r.dataset.id)._t), out: amt.reduce((a, t) => { const m = /^−\$([\d,]+\.\d\d)/.exec(t); return a + (m ? +m[1].replace(/,/g, '') : 0); }, 0), tiles: s.querySelector('.mini-tiles').textContent }; });
    console.log('day', JSON.stringify(day));
    assert.ok(day.times.length > 5 && day.times.every((t, i) => !i || t >= day.times[i - 1]), 'from morning to night');
    assert.ok(day.tiles.includes(day.out.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })), 'Money out is the sum of the rows: ' + day.out.toFixed(2) + ' in ' + day.tiles);
    // a record: the job before the ledger, and Back gives the focus back to the row
    await page.evaluate(() => { const r = document.querySelectorAll('#sheet-body ul.feed.inline .row')[3]; r.focus(); r.click(); }); await page.waitForTimeout(600);
    assert.ok(await page.evaluate(() => { const b = document.getElementById('sheet-body'), j = [...b.querySelectorAll('h3')].find((h) => h.textContent === 'The job'), dl = b.querySelector('dl'); return j && dl && (j.compareDocumentPosition(dl) & Node.DOCUMENT_POSITION_FOLLOWING); }), 'the job comes first');
    await page.evaluate(() => document.getElementById('sheet-back').click()); await page.waitForTimeout(500);
    assert.ok(await page.evaluate(() => document.activeElement.matches('.row')), 'the focus is on the row again');

    // the day menu, by keyboard, off a Mac
    const menu = await page.evaluate(async () => { const s = document.getElementById('runpick'), was = s.value, w = (ms) => new Promise((r) => setTimeout(r, ms)); s.focus();
      s.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); s.selectedIndex++; s.dispatchEvent(new Event('change', { bubbles: true })); await w(600);
      const r = { was, chose: s.value, search: location.search, hint: [...document.querySelectorAll('[role=status]')].some((x) => /· .+: press Enter to open this day/.test(x.textContent)) };
      document.getElementById('play').focus(); await w(200); r.after = s.value; return r; });
    console.log('menu', JSON.stringify(menu));
    assert.ok(menu.chose !== menu.was && !/run=/.test(menu.search) && menu.hint && menu.after === menu.was, 'an arrow key looks, Enter opens, leaving puts the day back');
    // Focus blur lives in View settings, in the Miniature too
    await page.click('#vs-btn'); assert.ok(await page.evaluate(() => { const b = document.getElementById('blurset'); return b.closest('#vs-pop') && b.getClientRects().length > 0; }), 'Focus blur is in View settings');
    assert.deepStrictEqual(log.errors, [], 'no page errors'); console.log('same-totals: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
