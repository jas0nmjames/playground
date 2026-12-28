// The welcome card (decision 3.75): the key, one household's real records, and "Follow their day". Run with SHOTS=<folder> for screenshots.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const SHOTS = process.env.SHOTS;
(async () => {
  const { srv, url } = await serve({ opening: true }); const browser = await chromium.launch();
  const card = (page) => page.evaluate(() => { const c = document.querySelector('.intro-card'), b = document.getElementById('intro-go').getBoundingClientRect(); return { key: document.querySelectorAll('#intro-key span').length, story: !document.getElementById('intro-hh').hidden, follow: !!document.getElementById('intro-follow').offsetParent, marks: document.querySelectorAll('.intro-story [data-key] svg').length, about: !!document.querySelector('.intro-more').offsetParent, wide: c.scrollWidth > c.clientWidth, goBottom: b.bottom, h: innerHeight, focus: document.activeElement.id }; });
  const shown = (page) => page.waitForFunction(() => !document.getElementById('intro').hidden, null, { timeout: 60000 });
  const run = async (w, h, mob) => {
    const { page, log } = await open(url, browser, { width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: SHOTS ? 2 : 1 });
    await page.goto(url, { timeout: 180000 }); await shown(page);
    if (mob) await page.evaluate(() => document.getElementById('intro-follow').click()); // tapped before the day has loaded: it opens once it has
    await waitDay(page);
    if (!mob) {
      const c = await card(page); console.log(w, JSON.stringify(c));
      assert.ok(c.key === 6 && c.marks === 2 && c.story && c.follow && c.about && !c.wide, 'six kinds in the key, the story with its two marks and its links, nothing cut off');
      assert.ok(c.goBottom <= c.h, 'Enter the city is on screen without scrolling');
      if (SHOTS) { await page.waitForTimeout(3000); await page.screenshot({ path: `${SHOTS}/welcome-${w}.jpg`, quality: 88 }); }
      await page.click('#intro-follow');
    }
    await page.waitForFunction(() => document.getElementById('intro').hidden, null, { timeout: 30000 });
    const d = await page.evaluate(() => ({ hh: App.S.hhDay, playing: App.S.playing, t: App.S.t, last: Math.max(...H.records.filter((r) => r.household_id === 'H34597').map((r) => r._t)), text: document.getElementById('rail').innerText }));
    assert.ok(d.hh === 'H34597' && !d.playing && Math.abs(d.t - d.last) < 1, 'their day is open, paused after its last record');
    assert.ok(/Mortgage/i.test(d.text) && /Declined/i.test(d.text), 'the two records on the card are in the sheet');
    if (SHOTS) { await page.waitForTimeout(3000); await page.screenshot({ path: `${SHOTS}/follow-${w}.jpg`, quality: 88 }); }
    if (mob) { // reopened as About, on a short phone screen
      await page.evaluate(() => App.intro.open(null)); await page.setViewportSize({ width: 390, height: 664 }); await page.waitForTimeout(500);
      const c = await card(page); console.log('phone 664', JSON.stringify(c));
      assert.ok(c.story && !c.wide && c.goBottom <= c.h, 'on a short phone the main button is on screen and nothing is cut off');
      if (SHOTS) { await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(3000); await page.screenshot({ path: `${SHOTS}/welcome-390.jpg`, quality: 88 }); await page.evaluate(() => { const c = document.querySelector('.intro-card'); c.scrollTop = c.scrollHeight; }); await page.waitForTimeout(500); await page.screenshot({ path: `${SHOTS}/welcome-390-end.jpg`, quality: 88 }); }
    }
    assert.deepStrictEqual(log.errors, [], 'no page errors'); await page.close();
  };
  const lens = async (w, h, mob) => { // "Open the Systems lens", under the story, opens the lens on the household's district, and Back returns to the city
    const { page, log } = await open(url, browser, { width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: SHOTS ? 2 : 1 });
    await page.goto(url, { timeout: 180000 }); await shown(page); await waitDay(page);
    if (SHOTS) { await page.waitForTimeout(2000); await page.evaluate(() => document.getElementById('intro-lens').scrollIntoView({ block: 'center' })); await page.screenshot({ path: `${SHOTS}/lensline-${w}.jpg`, quality: 88 }); }
    await page.click('#intro-lens');
    await page.waitForFunction(() => App.Lens.on && App.Lens.ready, null, { timeout: 60000 });
    const st = await page.evaluate(() => ({ intro: document.getElementById('intro').hidden, cur: App.Lens.cur, district: App.Lens.block(App.Lens.cur.block).district, own: H.party.get('H34597').dist, ctx: document.getElementById('lens-ctx').textContent }));
    console.log('lens', w, JSON.stringify(st));
    assert.ok(st.intro && st.district === 'D4' && st.own === 'D4' && st.cur.district && st.cur.hhId === 'H34597', "the lens is open on the household's own district");
    if (SHOTS) { await page.waitForTimeout(2500); await page.screenshot({ path: `${SHOTS}/lens-${w}.jpg`, quality: 88 }); }
    await page.evaluate(() => document.getElementById('lens-back').click());
    assert.ok(await page.evaluate(() => !App.Lens.on && document.getElementById('intro').hidden), 'Back returns to the city, not the card');
    assert.deepStrictEqual(log.errors, [], 'no page errors'); await page.close();
  };
  const other = async () => { // another day: the card without the story
    const { page, log } = await open(url, browser, { width: 1440, height: 900 });
    await page.goto(url + '?run=v2-2027-03-02', { timeout: 180000 }); await shown(page); await waitDay(page);
    const c = await card(page); console.log('other day', JSON.stringify(c));
    assert.ok(c.key === 6 && !c.story && !c.follow && c.about, 'another day shows no story and no Follow button, and still links to About');
    assert.deepStrictEqual(log.errors, [], 'no page errors'); await page.close();
  };
  const only = process.argv[2]; // 'card' or 'lens' runs half
  if (only !== 'lens') { await run(1440, 900, false); await run(390, 844, true); await other(); }
  if (only !== 'card') { await lens(1440, 900, false); await lens(390, 844, true); }
  console.log('welcome-card: ok'); await browser.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
