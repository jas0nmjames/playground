// With no WebGL the map is the page (decision 3.16), and Find lies on it: seen, pressed, and moving the map to what was chosen (decision 3.112).
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const s = await serve({ opening: true }), b = await chromium.launch();
  for (const [width, height] of [[1440, 900], [390, 664]]) {
    const { page, log } = await open(s.url, b, { webgl: false, width, height }); await page.goto(s.url + '?intro=0'); await waitDay(page);
    await page.waitForFunction(() => document.body.classList.contains('mv-page') && MVPlan.addr, null, { timeout: 60000 }); await page.evaluate(() => App.setPlaying(false));
    const pick = async (q) => { if (await page.evaluate(() => document.getElementById('find-pop').hidden)) await page.click('#find-btn', { timeout: 5000 }); await page.fill('#find-in', q); await page.waitForTimeout(600); await page.keyboard.press('Enter'); await page.waitForTimeout(700); const r = await page.evaluate(() => [(App.Sheet.stack.slice(-1)[0] || {}).type, document.getElementById('find-open').hidden]); if (await page.evaluate(() => App.Sheet.stack.length)) { await page.click('#sheet-close'); await page.waitForTimeout(400); } return r; };
    const mid = () => page.evaluate(() => document.querySelector('.mv-sheet canvas').toDataURL().length); // the picture changes when the map moves
    const m0 = await mid(); assert.deepStrictEqual(await pick('courthouse'), ['place', true], 'a place opens, with no offer of Full scale'); assert.notStrictEqual(await mid(), m0, 'and the map goes there');
    assert.deepStrictEqual([await pick('Dunmore'), await pick('H34597'), await pick('R0111260')].map((r) => r[0]), ['nb', 'hhday', 'record']);
    assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), []); await page.context().close(); console.log(`find-no3d ${width}: ok`);
  }
  await b.close(); s.srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
