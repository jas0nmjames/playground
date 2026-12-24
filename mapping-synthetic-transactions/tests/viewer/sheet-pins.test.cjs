// The map sheet's failure pins by keyboard: listed first in the sheet's places list, nearest first, each opening its card.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await waitDay(page);
    await page.evaluate(() => { App.setPlaying(false); App.seek(12 * 60); });
    await page.evaluate(() => MapSheet.open({ mode: 'mini', opener: document.body, centre: [300, 900] }));
    await page.waitForFunction(() => document.querySelector('.mv-pins button'), null, { timeout: 240000, polling: 500 });
    const list = () => page.evaluate(() => {
      const v = MapSheet._view(), up = [...MVPlan.pins.values()].filter((p) => p.vis > 0.4).sort((a, b) => Math.hypot(a.x - v.cx, a.z - v.cz) - Math.hypot(b.x - v.cx, b.z - v.cz));
      const bs = [...document.querySelectorAll('.mv-pins button')];
      return { keys: bs.map((b) => b.dataset.id), up: up.map((p) => p.key), text: bs.slice(0, 5).map((b) => b.textContent) };
    });
    await page.waitForTimeout(1500);
    const a = await list(); console.log(a.keys.length, 'pins:', a.text.join(' | '));
    assert.ok(a.keys.length > 3); assert.deepStrictEqual(a.keys, a.up, 'every pin standing now, nearest the middle of the map first');
    assert.match(a.text[0], /: [\d,]+ (failures?|missed bus(es)?) today$/);

    // Tab from the map, past its buttons, reaches the pins first; nothing in the list moves while focus is in it
    await page.evaluate(() => document.querySelector('.mv-surface').focus());
    let tabs = 0; while (tabs < 12 && !(await page.evaluate(() => document.activeElement.dataset.k === 'p'))) { await page.keyboard.press('Tab'); tabs++; }
    assert.ok(tabs < 12, 'the pins are reached by Tab'); console.log('reached after', tabs, 'tabs');
    await page.keyboard.press('Tab');
    const second = await page.evaluate(() => document.activeElement.dataset.id); assert.strictEqual(second, a.keys[1]);
    if (process.env.MV_SHOT) await page.screenshot({ path: process.env.MV_SHOT + '-list.png' });
    await page.evaluate(() => App.seek(12 * 60 + 30)); await page.waitForTimeout(1500);
    assert.deepStrictEqual((await list()).keys, a.keys, 'the list holds still under the keyboard');

    // Enter opens the pin's card with focus on its first action; Escape returns to the same button, then closes the sheet
    await page.keyboard.press('Enter'); await page.waitForTimeout(300);
    const card = await page.evaluate((id) => { const p = MVPlan.pins.get(id), v = MapSheet._view(), c = document.querySelector('.mv-card'); return { near: Math.hypot(p.x - v.cx, p.z - v.cz), n: p.recs.length, text: c && c.textContent, focus: document.activeElement.textContent }; }, second);
    console.log(JSON.stringify(card));
    assert.ok(card.near < 1, 'the map moves to the pin'); assert.ok(new RegExp(`${card.n} (failure|missed bus)`).test(card.text)); assert.strictEqual(card.focus, 'Fly here');
    if (process.env.MV_SHOT) await page.screenshot({ path: process.env.MV_SHOT + '-card.png' });
    await page.keyboard.press('Escape');
    assert.strictEqual(await page.evaluate(() => !document.querySelector('.mv-card') && document.activeElement.dataset.id), second, 'focus returns to the pin in the list');
    // Space presses the button too, and leaves playback alone
    await page.keyboard.press('Space');
    assert.ok(await page.evaluate(() => !!document.querySelector('.mv-card') && !App.S.playing)); await page.keyboard.press('Escape');

    // out of the list, it catches up with the pins standing now
    await page.evaluate(() => document.querySelector('.mv-surface').focus()); await page.waitForTimeout(3000);
    const b = await list(); assert.deepStrictEqual(b.keys, b.up); assert.notDeepStrictEqual(b.keys, a.keys);
    await page.evaluate(() => App.seek(0)); await page.waitForTimeout(3000);
    console.log('at midnight:', await page.evaluate(() => document.querySelector('.mv-pins').textContent.slice(0, 90)));
    await page.keyboard.press('Escape'); assert.strictEqual(await page.evaluate(() => MapSheet.isOpen()), false);
    assert.deepStrictEqual(log.errors, [], 'no page errors');
    console.log('sheet-pins: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
