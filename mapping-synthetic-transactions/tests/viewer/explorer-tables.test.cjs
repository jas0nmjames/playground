// The data explorer's figures, links and keys: each Summary figure and each group opens the rows it counts, waiting is counted once, a payment that didn't go
// through isn't money received, a day without what a link names shows no rows, the focus and the table's place survive a change and a closed record, a phone's
// Summary doesn't slide sideways, and inside the city's Data overlay a link opens on the day the table shows.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve({ opening: true }); const browser = await chromium.launch();
  try {
    const ready = (f) => f.waitForFunction(() => window.HX && HX.D && document.querySelector('#view').innerHTML, null, { timeout: 200000, polling: 300 });
    const { page, log } = await open(url, browser, { throttle: false }); page.setDefaultTimeout(60000);
    const go = async (h) => { await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(500); };
    const count = () => page.evaluate(() => +document.querySelector('#toolbar .count').textContent.replace(/\D/g, '')), num = (s) => +/([\d,]+) records?/.exec(s)[1].replace(/,/g, '');
    const chips = () => page.evaluate(() => [...document.querySelectorAll('#chips .fchip')].map((c) => c.textContent.replace('×', '').trim()));
    const focus = () => page.evaluate(() => { const a = document.activeElement; return a.id || Object.entries(a.dataset).map((x) => x.join('=')).join(' ') || a.tagName; });
    const press = async (sel, key = 'Enter') => { await page.focus(sel); await page.keyboard.press(key); await page.waitForTimeout(400); return focus(); };
    const group = async (dim, name) => { await page.evaluate(() => document.querySelector('#m-group').click()); await page.selectOption('#gdim', dim); await page.waitForTimeout(300);
      const said = await page.evaluate((t) => { const b = [...document.querySelectorAll('.rr.g-grp')].find((x) => x.getAttribute('aria-label').startsWith(t + ':')); if (!b) return ''; b.click(); return b.getAttribute('aria-label'); }, name);
      assert.ok(said, 'there is a group ' + name); await page.waitForTimeout(400); return num(said); };

    // ---- September 1: figures
    await page.goto(url + 'explorer/#summary'); await ready(page);
    const wait = await page.evaluate(() => { const R = HX.D.rec, k = R.fric.tags.indexOf('wait'), t = R.cols.time_minutes.v; let m = 0; for (let i = 0; i < R.n; i++) if (R.fric.of[R.fric.arr[i]].includes(k)) m += t[i] || 0; return { h: Math.round(m / 60).toLocaleString('en-US') + ' h', row: document.querySelector(`[data-act="fric:${k}"]`).textContent }; });
    assert.ok(wait.row.includes(wait.h), `time spent holds the wait already: ${wait.row} should say ${wait.h}`);
    await go('#organizations');
    const money = await page.evaluate(() => { const D = HX.D, R = D.rec, w = [0, 0]; for (let i = 0; i < R.n; i++) if (!R.fail[i]) { if (R.toO[R.cols.to_party_id.c[i]] >= 0) w[0] += R.moved[i]; if (R.fromO[R.cols.from_party_id.c[i]] >= 0) w[1] += R.moved[i]; }
      return { want: w.map((x) => '$' + (x / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'), got: [...document.querySelectorAll('#tiles .tile')].filter((t) => /^Money/.test(t.textContent)).map((t) => t.querySelector('.val').textContent) }; });
    assert.deepStrictEqual(money.got, money.want, 'what an organization received or paid out leaves out what didn’t go through');
    const big = await page.evaluate(() => { const O = HX.D.org; let b = 0; for (let i = 0; i < O.n; i++) if (O.nin[i] > O.nin[b]) b = i; return O.s('org_id', b); });
    await go('#org-' + big); const said = await page.evaluate(() => { const t = document.querySelector('#sheet-body').textContent; return [/Today: ([\d,]+) records/.exec(t)[1], /Showing 120 of ([\d,]+)/.exec(t)[1]]; });
    assert.strictEqual(said[0], said[1], 'a busy organization’s list says how many there are');

    // ---- a group opens the rows it counted
    await go('#records?district=D1,D2'); let n = await group('district', 'Downtown'); assert.strictEqual(await count(), n, 'a district takes the place of the ones picked');
    await go('#records?friction=fee'); n = await group('friction', 'Wait'); assert.strictEqual(await count(), n, 'a second tag keeps the first'); assert.deepStrictEqual(await chips(), ['Friction: Fee', 'Friction Wait']);
    await page.click('#chips [data-rm="_s:0"]'); await page.waitForTimeout(400); assert.ok(await count() > n, 'which can be taken off');
    await go('#records'); await page.click('#clear'); n = await group('to', 'No one was paid'); assert.strictEqual(await count(), n, 'records with no one paid open as rows');
    assert.ok(await page.evaluate(() => { const v = HX.V.records, c = HX.D.rec.cols.to_party_id; return [...v.idx].every((i) => !c.d[c.c[i]]); })); assert.strictEqual(await page.evaluate(() => document.activeElement.matches('#results .rr')), true, 'and take the focus');

    // ---- the focus stays with the work, and what is typed is only text
    await page.click('#clear'); await page.waitForTimeout(300);
    assert.strictEqual(await press('[data-page="1"]'), 'page=1', 'Next keeps the focus'); assert.strictEqual(await press('#facets input[data-f="kind"]', 'Space').then((x) => /^f=kind/.test(x)), true, 'a filter keeps it');
    await page.evaluate(() => document.querySelectorAll('#facets input[data-f="kind"]')[1].click()); await page.waitForTimeout(400);
    assert.ok(/^rm=/.test(await press('#chips [data-rm]')), 'a removed filter hands it to the next one'); assert.strictEqual(await press('#chips [data-rm]'), 'sort', 'and the last to the toolbar');
    await page.focus('#sort'); await page.selectOption('#sort', 'amt'); await page.waitForTimeout(400); assert.strictEqual(await focus(), 'sort'); assert.strictEqual(await press('#m-rows', 'ArrowRight'), 'm-group'); assert.strictEqual(await press('[data-gs="fee"]'), 'gs=fee');
    await page.evaluate(() => { document.querySelector('#m-rows').click(); document.querySelector('[data-fid="job"]').open = true; }); await page.waitForTimeout(400);
    assert.ok(/^f=job/.test(await press('[data-more="job"]')), 'Show all goes on to the first job it added');
    await page.fill('[data-ff="job"]', 'food'); await page.press('[data-ff="job"]', 'Home'); await page.keyboard.type('ab'); assert.strictEqual(await page.inputValue('[data-ff="job"]'), 'abfood', 'typing goes on where the caret is');
    const say = await page.$('#count-say'); await page.fill('#q', 'a<b'); await page.waitForTimeout(500); assert.deepStrictEqual(await chips(), ['Search “a<b”']); assert.ok(await page.$('#chips [data-rm="_q:0"]'), 'a < in a search is a letter');
    assert.strictEqual(await say.evaluate((e) => e.isConnected && e.textContent), await page.textContent('#toolbar .count'), 'the count is read out from an element that stays');

    // ---- in and out of a record: the row gets the focus back, and Back leaves the table where it was
    await page.click('#clear'); await page.waitForTimeout(300);
    const at = () => page.evaluate(() => [Math.round(document.querySelector('#content').scrollTop), document.activeElement.dataset.i || '', document.querySelector('#sheet').hidden]);
    const row = await page.evaluate(() => { const r = document.querySelectorAll('.rr')[35]; r.scrollIntoView({ block: 'center' }); r.focus({ preventScroll: true }); return r.dataset.i; }); const top = (await at())[0]; assert.ok(top > 500);
    await page.keyboard.press('Enter'); await page.waitForTimeout(400); await page.keyboard.press('Escape'); await page.waitForTimeout(300); assert.deepStrictEqual(await at(), [top, row, true], 'Escape goes back to the row');
    await page.keyboard.press('Enter'); await page.waitForTimeout(400); await page.goBack(); await page.waitForTimeout(500); assert.deepStrictEqual(await at(), [top, row, true], 'and so does Back');
    await page.keyboard.press('Enter'); await page.waitForTimeout(400); const rec = await page.evaluate(() => location.hash);
    await page.evaluate(() => document.querySelector('#sheet-body [data-open^="household-"], #sheet-body [data-open^="org-"]').click()); await page.waitForTimeout(400); await page.click('#sheet-back'); await page.waitForTimeout(500); assert.strictEqual(await page.evaluate(() => location.hash), rec, 'the panel’s own arrow goes back a step');
    await page.goBack(); await page.waitForTimeout(500); assert.strictEqual((await at())[2], true, 'so the next Back closes the record');

    // ---- phones: the Summary fits, a group shows its count and the sorted column by name, and Tab stays off what the panel covers
    for (const w of [390, 320]) { await page.setViewportSize({ width: w, height: 800 }); await go('#records'); await go('#summary'); const f = await page.evaluate(() => { const c = document.querySelector('.content'), t = document.querySelector('nav.tabs'), a = t.querySelector('[aria-current="page"]').getBoundingClientRect(), b = t.getBoundingClientRect(); return [c.scrollWidth - c.clientWidth, a.right <= b.right + 1 && a.left >= b.left - 1]; }); assert.deepStrictEqual(f, [0, true], 'the Summary fits at ' + w + ' and its tab is in sight'); }
    await page.click('[data-act="fee:0"]'); await page.waitForTimeout(500);
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelector('.rr.g-grp').querySelectorAll('.num')].filter((x) => x.offsetWidth).map((x) => x.querySelector('small').textContent)), ['Records', 'Fees']);
    await go('#record-R0050000'); assert.strictEqual(await page.evaluate(() => document.querySelector('#main').inert && document.querySelector('#top').inert), true); await page.click('#sheet-close'); await page.waitForTimeout(300); assert.strictEqual(await page.evaluate(() => document.querySelector('#main').inert || document.querySelector('#top').inert), false);
    assert.deepStrictEqual(log.errors, [], 'no page errors'); await page.context().close();

    // ---- July 5: the tier cards open what they count, and a link to what this day doesn't have opens no rows
    { const o = await open(url, browser, { throttle: false }), p = o.page; p.setDefaultTimeout(60000);
      await p.goto(url + 'explorer/?run=v2-2027-07-05#records?job=income.pay_came_up_short'); await ready(p);
      assert.deepStrictEqual(await p.evaluate(() => [document.querySelector('#toolbar .count').textContent, document.querySelector('#chips').textContent]), ['0 records', 'Not on this day: Pay came up short×']);
      await p.evaluate(() => { location.hash = '#summary'; }); await p.waitForTimeout(600);
      const want = await p.evaluate(() => { const D = HX.D, R = D.rec, H = D.hh, fees = new Map(); let all = 0; for (let i = 0; i < R.n; i++) { const h = R.hh[i], f = R.cols.fee_amount.v[i]; if (h < 0 || H.tier[h] !== 0 || !(f > 0) || /^group_quarters/.test(H.s('household_type', h))) continue; all += f; const k = R.s('fee_type', i); fees.set(k, (fees.get(k) || 0) + f); }
        const row = document.querySelector('[data-act="fee:0"]').closest('tr').children, top = [...fees].sort((a, b) => b[1] - a[1])[0]; return { all: Math.round(all), said: [row[1].textContent, row[3].textContent], top: [top[0].replace(/_/g, ' '), Math.round(top[1])], hh: document.querySelector('[data-act="hhfail:0"] small').textContent }; });
      assert.ok(want.said[1].toLowerCase().startsWith(want.top[0]) && want.said[1].includes(want.top[1].toLocaleString('en-US')), 'the largest fee is the largest of the fees counted: ' + JSON.stringify(want));
      await p.click('[data-act="hhfail:0"]'); await p.waitForTimeout(500); assert.strictEqual(await p.evaluate(() => document.querySelector('#toolbar .count').textContent), want.hh + ' households');
      await p.evaluate(() => { location.hash = '#summary'; }); await p.waitForTimeout(600); await p.click('[data-act="fee:0"]'); await p.waitForTimeout(500);
      assert.strictEqual(await p.evaluate(() => { const v = HX.V.records; let a = 0; for (const i of v.idx) a += v.T.cols.fee_amount.v[i] || 0; return Math.round(a); }), want.all, 'the fees it opens add up to the figure');
      assert.deepStrictEqual(o.log.errors, []); await o.ctx.close(); }

    // ---- inside the overlay: on the city's day a link goes to the city around it; from another day it opens the whole city on that day
    { const o = await open(url, browser, { throttle: false }), p = o.page; p.setDefaultTimeout(60000);
      const city = (run) => `<!doctype html><script>window.App={runId:'${run}'};window.got=[];addEventListener('message',(e)=>got.push(e.data))</script><iframe src="/explorer/?embed=1&run=v2-2027-07-05#record-R0050000" style="width:1200px;height:800px"></iframe>`;
      let run = 'v2-2027-07-05', whole = ''; await p.route((u) => u.pathname === '/', (rt) => { const u = new URL(rt.request().url()); if (u.search === '?stub') return rt.fulfill({ body: city(run), contentType: 'text/html' }); whole = rt.request().url(); return rt.fulfill({ body: 'the city', contentType: 'text/html' }); });
      for (const link of ['a[data-city]', 'a[data-lens-link]']) for (run of ['v2-2027-07-05', 'v2-2027-09-01']) {
        await p.goto('about:blank'); await p.goto(url + '?stub'); const f = await (await p.waitForSelector('iframe')).contentFrame(); await ready(f); whole = '';
        await f.waitForSelector('#sheet-body ' + link); const hash = await f.evaluate((s) => new URL(document.querySelector('#sheet-body ' + s).href).hash.slice(1), link); await f.click('#sheet-body ' + link); await p.waitForTimeout(700);
        if (run === 'v2-2027-07-05') { assert.deepStrictEqual(await p.evaluate(() => got.filter((x) => x.type === 'city')), [{ source: 'medianville-explorer', type: 'city', hash }], link + ' asks the city around it'); assert.strictEqual(whole, ''); }
        else assert.strictEqual(await p.evaluate(() => location.search + location.hash + ' ' + document.body.textContent), `?run=v2-2027-07-05#${hash} the city`, link + ' from another day opens that day');
      }
      await o.ctx.close(); }

    // ---- a day that isn't published says so
    { const o = await open(url, browser, { throttle: false }); await o.page.goto(url + 'explorer/?run=v2-2027-12-25'); await ready(o.page); await o.page.waitForFunction(() => /That day is not in the list; showing Wednesday, September 1, 2027/.test(document.querySelector('#toast').textContent), null, { timeout: 5000 }); await o.ctx.close(); }
    console.log('explorer-tables: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
