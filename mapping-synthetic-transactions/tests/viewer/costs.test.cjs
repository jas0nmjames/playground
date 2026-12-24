// The costs page (decision 6.12): every count beside a link is the number of rows that link opens in the data explorer, the page
// is current with the default run, and it fits a phone. Run with SHOTS=<folder> for screenshots.
const assert = require('assert'), path = require('path'), { execFileSync } = require('child_process');
const { chromium, serve, open, ROOT } = require('./helper.cjs');
const SHOTS = process.env.SHOTS;
(async () => {
  console.log(execFileSync('python3', [path.join(ROOT, 'tools/day_costs.py'), '--check'], { encoding: 'utf8' }).trim());
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    let links;
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const { page, log, ctx } = await open(url, browser, { width: w, height: h, throttle: false, deviceScaleFactor: SHOTS ? 2 : 1 });
      await page.goto(url + 'costs/');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/costs-${w}.png`, fullPage: true });
      const s = await page.evaluate(() => ({ open: [...document.querySelectorAll('details[open]')].map((d) => d.id), costs: document.querySelectorAll('.costs > li').length,
        src: document.querySelectorAll('.costs .src a[href^="https://"]').length, blank: document.querySelectorAll('.costs .und, .costs a[href*="#lens="]').length }));
      assert.deepStrictEqual(s.open, ['relationships'], 'relationships starts open'); assert.strictEqual(s.src, s.costs, 'every cost has a source');
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll at ' + w);
      links = await page.evaluate(() => [...document.querySelectorAll('a[data-n]')].map((a) => ({ href: a.getAttribute('href').slice(3), n: +a.dataset.n, text: a.textContent })));
      assert.strictEqual(links.length + s.blank, s.costs, 'each cost has records or says it has none');
      assert.deepStrictEqual(log.errors.filter((e) => !/ERR_|Failed to load/.test(e)), [], 'no page errors'); await ctx.close();
    }
    const { page, log } = await open(url, browser, { throttle: false });
    await page.goto(url + links[0].href); await page.waitForFunction(() => document.querySelector('nav.tabs a[aria-current="page"]'), null, { timeout: 120000 });
    for (const l of links) {
      await page.evaluate((h) => { location.hash = h; }, l.href.split('#')[1]);
      const want = l.n.toLocaleString('en-US'), sel = '#count, .count, #toolbar';
      await page.waitForFunction(([q, n]) => [...document.querySelectorAll(q)].some((e) => new RegExp('(^|[^\\d,])' + n + '([^\\d,]|$)').test(e.textContent)), [sel, want], { timeout: 20000 })
        .catch(async () => assert.fail(`${l.href} should open ${want}: ` + (await page.evaluate((q) => [...document.querySelectorAll(q)].map((e) => e.textContent.slice(0, 120)).join(' | '), sel))));
    }
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/explorer.png` });
    assert.deepStrictEqual(log.errors.filter((e) => !/ERR_|Failed to load/.test(e)), [], 'no explorer errors');
    console.log(`${links.length} links open the rows they count`);
    // from the city: Costs is in the header, in the menu on a phone, and one click opens the page
    for (const w of [1280, 390]) {
      const { page: p } = await open(url, browser, { width: w, height: 800, throttle: false });
      await p.goto(url + '?intro=0', { waitUntil: 'domcontentloaded' });
      await p.waitForFunction((c) => c || document.querySelector('.hdmenu #costs-btn'), w >= 1280, { timeout: 60000, polling: 500 });
      if (w < 1280) await p.evaluate(() => document.getElementById('menu-btn').click());
      const s = await p.evaluate(() => { const r = document.getElementById('costs-btn').getBoundingClientRect(), l = document.getElementById('lens-btn'); return { seen: r.width > 0 && r.right <= innerWidth, lens: l.getBoundingClientRect().height }; });
      assert.ok(s.seen, 'Costs is on screen at ' + w); assert.ok(s.lens < 48, 'Systems lens stays on one line at ' + w);
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/city-${w}.png` });
      await p.evaluate(() => document.getElementById('costs-btn').click()); await p.waitForURL(/\/costs\/$/, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await p.context().close();
    }
    console.log('the city links to the page');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
