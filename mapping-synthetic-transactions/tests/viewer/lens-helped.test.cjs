// What helped in the systems lens (plan 1.4b, decision 4.10): the What hurt / What helped / Both switch. Both is the
// default; What helped lists the block's own entries and the citywide ones, each green "+" on its layer, and a helped
// sheet always says who was left out and what it is set beside; What hurt hides what helped. Every block has an entry.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');

const BLOCKS = ['pelham', 'larkin', 'foxhollow', 'ashford', 'dunmore', 'crossroads'];

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { ctx, page, log } = await open(url, browser, { throttle: false, webgl: false });
    await page.goto(url + 'systems-lens/?block=pelham');
    await page.waitForSelector('#sideseg [data-side="both"][aria-pressed="true"]', { timeout: 30000 });
    const marks = () => page.$$eval('g.helpmark', (gs) => gs.map((g) => getComputedStyle(g).display !== 'none'));
    const shown = await marks();
    assert.strictEqual(shown.length, 5, `Pelham: housing vouchers and the four citywide entries wear a "+" (${shown.length})`);
    assert.ok(shown.every(Boolean), 'Both shows what helped');

    await page.click('#sideseg [data-side="helped"]');
    assert.strictEqual(await page.textContent('#detail h3.title'), 'What helped on Pelham Street');
    const rows = await page.$$eval('#detail .row .nm', (r) => r.map((x) => x.textContent));
    for (const t of ['Housing vouchers', 'Deposit insurance', 'Social Security', 'Medicare and Medicaid', 'Help between households']) assert.ok(rows.includes(t), `What helped lists ${t} (${rows})`);
    assert.ok(await page.$$eval('#callouts g.hit, svg g.hit', (g) => g.length) > 0);

    await page.click('#detail .row:has-text("Housing vouchers")');
    const sheet = await page.textContent('#detail');
    for (const t of ['Who was left out', 'Contested', 'Set beside', '1 in 4', 'E165']) assert.ok(sheet.includes(t), `helped sheet has ${t}`);
    assert.strictEqual(await page.$$eval('#detail .sheet > ul.rows:last-of-type .row', (r) => r.length), 3, 'set beside three circumstances');

    await page.click('#sideseg [data-side="hurt"]');
    assert.ok((await marks()).every((v) => !v), 'What hurt hides what helped');
    assert.ok(!(await page.textContent('#detail')).includes('Housing vouchers'), 'What hurt lets the helped sheet go');
    assert.deepStrictEqual(log.errors, [], 'console clean');

    for (const b of BLOCKS) {
      await page.goto(url + `systems-lens/?block=${b}&side=helped`);
      await page.waitForSelector('#detail h3.title', { timeout: 30000 });
      const t = await page.textContent('#detail');
      assert.ok(/What helped on /.test(t), `${b}: opens on what helped`);
      const own = await page.$$eval('#detail .sheet > ul.rows', (u) => u[0] ? u[0].querySelectorAll('.row').length : 0);
      assert.ok(own >= 1, `${b}: at least one entry of its own`);
    }
    assert.deepStrictEqual(log.errors, [], 'console clean across blocks');
    await ctx.close();
    console.log('lens what helped: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
