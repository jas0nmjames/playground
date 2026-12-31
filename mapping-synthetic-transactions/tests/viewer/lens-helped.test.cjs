// What helped in the systems lens (plan 1.4b, decision 4.10): the What hurt / What helped / Both switch. Both is the
// default; What helped lists the block's own entries and the citywide ones, each green "+" on its layer, and a helped
// sheet says who was left out (where the entry has it) and what it is set beside; What hurt hides what helped. Every block has an entry.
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
    assert.strictEqual(shown.length, 6, `Pelham: housing vouchers and the five citywide entries wear a "+" (${shown.length})`);
    assert.ok(shown.every(Boolean), 'Both shows what helped');

    await page.click('#sideseg [data-side="helped"]');
    assert.strictEqual(await page.textContent('#detail h3.title'), 'What helped on Pelham Street');
    const rows = await page.$$eval('#detail .row .nm', (r) => r.map((x) => x.textContent));
    for (const t of ['Housing vouchers', 'Deposit insurance', 'Social Security', 'Medicare and Medicaid', 'Help between households', 'The right to dispute a charge', 'Social trust']) assert.ok(rows.includes(t), `What helped lists ${t} (${rows})`);
    assert.ok(await page.$$eval('#callouts g.hit, svg g.hit', (g) => g.length) > 0);

    await page.click('#detail .row:has-text("Housing vouchers")');
    const sheet = await page.textContent('#detail');
    for (const t of ['Who was left out', 'Contested', 'Set beside', '1 in 4', 'E165']) assert.ok(sheet.includes(t), `helped sheet has ${t}`);
    assert.strictEqual(await page.$$eval('#detail .sheet > ul.rows:last-of-type .row', (r) => r.length), 3, 'set beside three circumstances');

    // social trust did both: it says so, gives the other side, and stays on every view
    await page.goto(url + 'systems-lens/?block=pelham&side=helped');
    await page.click('#detail .row:has-text("Social trust")');
    const trust = await page.textContent('#detail');
    for (const t of ['Both, across Medianville', 'The other side', 'Contested', 'E221']) assert.ok(trust.includes(t), `social trust has ${t}`);
    assert.ok(!trust.includes('Who was left out') && !trust.includes('Set beside'), 'social trust is not told as a help');

    await page.click('#sideseg [data-side="hurt"]');
    assert.strictEqual(await page.$$eval('g.mixmark', (gs) => gs.filter((g) => getComputedStyle(g).display !== 'none').length), 1, 'What hurt keeps what did both');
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
    await page.goto(url + 'systems-lens/?block=dunmore&side=helped');
    await page.click('#detail .row:has-text("Congregations and youth leagues")');
    assert.ok((await page.textContent('#detail')).includes('it counted groups focused on crime and community life'), 'Dunmore: says which groups the study counted');
    assert.deepStrictEqual(log.errors, [], 'console clean across blocks');
    // the 1965–90 suburbs (decision 4.14): ten entries across the inner and outer suburbs; what did both says so and gives its other side
    for (const [b, across, n, name, want] of [['larkin', 'Across Inner suburbs', 3, 'Rent help tied to the building', ['What it left out', '51,131', 'E240', 'Set beside']], ['foxhollow', 'Across Outer suburbs', 5, 'Fair housing, slowly', ['Hurt and helped', 'The other side', '49% to 59%', 'E243']]]) {
      await page.goto(url + `systems-lens/?block=${b}&side=helped`);
      await page.waitForSelector('#detail h3.title', { timeout: 30000 });
      assert.strictEqual(await page.evaluate((t) => { const h = [...document.querySelectorAll('#detail h3')].find((x) => x.textContent === t); return h ? h.nextElementSibling.querySelectorAll('.row').length : 0; }, across), n, `${b}: what helped across the district`);
      await page.click(`#detail .row:has-text("${name}")`);
      const s = await page.textContent('#detail');
      for (const t of want) assert.ok(s.includes(t), `${b}, ${name}: has ${t}`);
    }
    for (const [b, n] of [['larkin', 10], ['foxhollow', 11]]) for (const q of ['&district=1', '&side=helped']) {
      await page.goto(url + `systems-lens/?block=${b}${q}`);
      await page.waitForSelector('#detail h3.title', { timeout: 30000 }); await page.waitForTimeout(700);
      const r = await page.evaluate(() => { const c = document.getElementById('caption'), b = c.getBoundingClientRect(), st = document.querySelector('.stage').getBoundingClientRect(), k = [...document.querySelectorAll('#calloutLayer g.hit')].map((g) => g.getBoundingClientRect()); return { n: k.length, top: Math.min(...k.map((x) => x.top)) - st.top, cap: b.height ? b.bottom - st.top : 0 }; });
      if (q === '&district=1') assert.strictEqual(r.n, n, `${b}: a card for each district circumstance`);
      assert.ok(r.n > 0 && r.top >= 0 && r.top >= r.cap - 1, `${b}${q}: the cards stay clear of the block's caption and inside the stage (${JSON.stringify(r)})`);
    }
    assert.deepStrictEqual(log.errors, [], 'console clean in the suburbs');
    await ctx.close();
    console.log('lens what helped: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
