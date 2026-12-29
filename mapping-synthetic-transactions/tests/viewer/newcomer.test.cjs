// From a first visitor's review: the explorer's first rows are the city's morning, not midnight, and page headers match.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
const shots = process.env.MV_SHOTS; // MV_SHOTS=<folder> saves screenshots
const PAGES = [['1440x900', { width: 1440, height: 900 }], ['390x844', { width: 390, height: 844, isMobile: true, hasTouch: true }]];

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    for (const [name, size] of PAGES) {
      const { page, log } = await open(url, browser, size);
      const shot = async (n) => { if (shots) await page.screenshot({ path: `${shots}/${n}-${name}.png` }); };
      const rows = () => page.evaluate(() => [...document.querySelectorAll('#results .rr .c-t')].map((e) => e.textContent));
      const load = async (at) => { await page.goto('about:blank'); await page.goto(url + 'explorer/' + at); await page.waitForSelector('#results .rr', { timeout: 150000 }); };

      // the table opens around 7:32 a.m., with every record still there
      await load('');
      let t = await rows(); assert.ok(/^7:[23]\d a\.m\./.test(t[0]), 'opens at the city’s morning, not midnight: ' + t[0]);
      assert.strictEqual(await page.evaluate(() => HX.V.records.idx.length), await page.evaluate(() => HX.D.rec.n), 'nothing is filtered out');
      await shot('explorer');
      if (size.width === 1440) {
        const bar = await page.evaluate(() => { const mid = (e) => { const r = e.getBoundingClientRect(); return Math.round((r.top + r.bottom) / 2); };
          return { title: mid(document.querySelector('h1')), site: [...document.querySelectorAll('nav.site a')].map(mid), tables: [...document.querySelectorAll('nav.tabs a')].map(mid), h: document.getElementById('top').offsetHeight }; });
        assert.ok(bar.site.every((y) => Math.abs(y - bar.title) < 6), 'the site’s links are on the title’s line: ' + JSON.stringify(bar));
        assert.strictEqual(new Set(bar.tables).size, 1, 'the tables are on one line of their own');
        assert.ok(bar.h < 130, 'and the header is two lines tall');
      }
      assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth), size.width, 'no sideways scroll');
      const site = await page.$$eval('nav.site a', (as) => as.map((a) => [a.textContent, a.getAttribute('aria-current')]));
      assert.deepStrictEqual(site, [['The city', null], ['Data', 'page'], ['Externalities', null], ['About', null], ['Feedback', null]], 'the same five links as every other page');
      if (size.width === 390) assert.ok(await page.evaluate(() => document.querySelector('#results .rr').getBoundingClientRect().bottom < innerHeight), 'the first phone screen shows a record');
      await page.click('#results [data-first]'); t = await rows(); assert.ok(/^12:00 a\.m\./.test(t[0]), 'midnight is one press away');
      // a choice starts from the top, as before
      await load('#records'); await page.selectOption('#sort', 'amt'); await page.selectOption('#sort', 'time'); assert.ok(/^12:00 a\.m\./.test((await rows())[0]));
      // and a link to a set of rows keeps its own start
      await load('#records?outcome=completed'); assert.ok(/^12:00 a\.m\./.test((await rows())[0]), 'a deep link is left as it was');

      // the systems lens: the other pages' links, and times as the city writes them
      await page.goto(url + 'systems-lens/'); await page.waitForFunction(() => /[ap]\.m\./.test(document.getElementById('detail').textContent) || document.querySelector('.chipbtn'), null, { timeout: 60000 });
      const links = await page.$$eval('header.top nav.site a', (as) => as.map((a) => [a.textContent, a.getAttribute('href'), a.getBoundingClientRect().width > 0]));
      assert.deepStrictEqual(links, [['Data', '../explorer/', true], ['Externalities', '../externalities/', true], ['About', '../about/', true], ['Feedback', '../feedback/', true]]);
      assert.ok(!/\b([01]\d|2[0-3]):\d\d\b/.test(await page.evaluate(() => document.body.innerText)), 'no 24-hour times on the page');
      assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth), size.width, 'the lens does not scroll sideways');
      await shot('lens-test');
      assert.deepStrictEqual(log.errors, [], 'no page errors');
      await page.context().close();
    }
    console.log('newcomer fixes: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
