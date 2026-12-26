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
      if (date === '2027-01-19') assert.ok(acts.some((a) => a.act === 'why:outage') && acts.some((a) => a.act === 'whered:D5'), 'the storm: outages, and Rural town most of all');
      if (date === '2027-09-01') assert.strictEqual(acts[0].act, 'why:insufficient_funds', 'the first of the month: not enough money');
      clean(log); await ctx.close();
    }
    const { page, log } = await load('v1-2027-03-03', 1440, 900);
    assert.strictEqual(await page.$('#compare'), null, 'v1 has nothing to be compared with'); clean(log);
    console.log('v1 has no comparison');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
