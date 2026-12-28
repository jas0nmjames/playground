// The Summary's "Next to an ordinary weekday" (decision 3.81): its file is current with the published days, the page's own counts
// for the open day agree with it, each row opens the records it counts, and it stays away from v1. SHOTS=<folder> for screenshots.
const assert = require('assert'), path = require('path'), { execFileSync } = require('child_process');
const { chromium, serve, open, ROOT } = require('./helper.cjs');
const SHOTS = process.env.SHOTS;
(async () => {
  console.log(execFileSync('node', [path.join(ROOT, 'tools/compare_days.cjs'), '--check'], { encoding: 'utf8' }).trim());
  const file = require(path.join(ROOT, 'data/runs/v2/compare.json')).days;
  const { srv, url } = await serve(); const browser = await chromium.launch();
  const load = async (run, w, h) => {
    const o = await open(url, browser, { width: w, height: h, throttle: false, deviceScaleFactor: SHOTS ? 2 : 1 });
    await o.page.goto(url + 'explorer/?run=' + run + '#summary');
    await o.page.waitForFunction(() => document.querySelector('.sum'), null, { timeout: 120000, polling: 300 });
    return o;
  };
  const clean = (log) => assert.deepStrictEqual(log.errors.filter((e) => !/ERR_|Failed to load/.test(e)), [], 'no page errors');
  try {
    // storm on a desktop, the first of the month on a phone, an ordinary weekday and a weekend
    for (const [date, w, h] of [['2027-01-19', 1440, 900], ['2027-09-01', 390, 844], ['2027-10-14', 390, 844], ['2027-10-09', 1440, 900]]) {
      const { page, log, ctx } = await load('v2-' + date, w, h), t = await page.textContent('#compare');
      assert.ok(t.includes(file[date].failed.toLocaleString('en-US') + ' records didn’t work'), date + ': the page counts the failures the file does');
      assert.ok(t.includes(date === '2027-10-14' ? 'three ordinary weekdays' : 'four ordinary weekdays'), 'an ordinary weekday is not compared with itself');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll at ' + w);
      if (SHOTS) await (await page.$('#compare')).screenshot({ path: `${SHOTS}/compare-${date}-${w}.png` });
      const acts = await page.$$eval('#compare [data-act]', (b) => b.map((x) => ({ act: x.dataset.act, n: x.textContent.match(/[\d,]+(?=Usually| didn)/)[0] })));
      console.log(date, acts.map((a) => a.act + ' ' + a.n).join(', '));
      for (const a of acts) {
        const [kind, k] = a.act.split(':'), d = file[date], want = kind === 'why' ? d.reasons[k] : kind === 'ok' ? d.worked[k] : d.districts[k][1];
        assert.strictEqual(a.n, want.toLocaleString('en-US'), a.act + ' matches the file');
        await page.evaluate((x) => document.querySelector(`#compare [data-act="${x}"]`).click(), a.act);
        await page.waitForFunction((n) => (document.querySelector('#toolbar .count') || {}).textContent === n + ' records', a.n, { timeout: 15000 }).catch(() => assert.fail(a.act + ' should open ' + a.n));
        await page.evaluate(() => { location.hash = '#summary'; }); await page.waitForSelector('#compare');
      }
      if (date === '2027-01-19') assert.ok(acts.some((a) => a.act === 'why:outage') && acts.some((a) => a.act === 'whered:D6'), 'the storm: outages, and Open country most of all');
      if (date === '2027-09-01') assert.strictEqual(acts[0].act, 'why:insufficient_funds', 'the first of the month: not enough money');
      clean(log); await ctx.close();
    }
    // all 19 days at once (decision 3.82): every day is there with the file's count, on any subject, and picking one opens its comparison
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const { page, log, ctx } = await load('v2-2027-03-03', w, h);
      for (const k of await page.$$eval('#days-on option', (o) => o.map((x) => x.value))) {
        await page.selectOption('#days-on', k);
        const got = await page.$$eval('#days .day', (a) => Object.fromEntries(a.map((x) => [x.dataset.day, x.querySelector('.n').textContent])));
        const want = Object.fromEntries(Object.entries(file).map(([d, v]) => [d, (k === 'all' ? v.failed : k in v.worked ? v.worked[k] : v.reasons[k] || 0).toLocaleString('en-US')]));
        for (const d in want) assert.strictEqual(got[d], want[d], `${k} on ${d}`);
        assert.strictEqual(Object.keys(got).length, Object.keys(want).length, 'every day once');
      }
      await page.selectOption('#days-on', 'insufficient_funds');
      assert.deepStrictEqual(await page.$$eval('#days .day.up', (a) => a.map((x) => x.dataset.day)), ['2027-09-01'], 'only the first of the month stands out for money');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#days .n, #days .d')].every((e) => e.scrollWidth <= e.parentElement.clientWidth + 1)), 'it fits at ' + w);
      if (SHOTS) await (await page.$('#days')).screenshot({ path: `${SHOTS}/days-${w}.png` });
      await page.selectOption('#days-on', 'outage');
      await Promise.all([page.waitForURL(/run=v2-2027-01-19#compare=outage$/), page.click('#days [data-day="2027-01-19"]')]);
      await page.waitForSelector('#compare', { timeout: 120000 });
      const s = await page.evaluate(() => ({ on: document.querySelector('#days-on').value, day: document.querySelector('#days [aria-current]').dataset.day, top: document.querySelector('#compare').getBoundingClientRect().top }));
      assert.strictEqual(s.on, 'outage', 'the subject comes along'); assert.strictEqual(s.day, '2027-01-19'); assert.ok(s.top >= 0 && s.top < h / 2, 'its comparison is on screen: ' + s.top);
      clean(log); await ctx.close();
    }
    console.log('all 19 days, on every subject');
    const { page, log } = await load('v1-2027-03-03', 1440, 900);
    assert.strictEqual(await page.$('#days'), null, 'nor any other days');
    assert.strictEqual(await page.$('#compare'), null, 'v1 has nothing to be compared with'); clean(log);
    console.log('v1 has no comparison');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
