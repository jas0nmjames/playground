// The visitor feedback form (decision 6.11): over the city from the header or menu and from a record, and on its own page. The send
// is answered here, never by Netlify. Run with SHOTS=<folder> for screenshots.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const SHOTS = process.env.SHOTS;
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  const posts = (page, answer) => { const got = []; page.route('**/feedback/', (rt) => { if (rt.request().method() !== 'POST') return rt.fallback(); got.push(new URLSearchParams(rt.request().postData())); return answer(rt, got.length); }); return got; };
  const shot = async (page, n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 88 }); };

  const tap = (page, sel) => page.evaluate((q) => document.querySelector(q).click(), sel); // a real click waits on slow software frames

  const city = async (w, h, mob) => {
    const { page, log } = await open(url, browser, { width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: SHOTS ? 2 : 1 }); page.setDefaultTimeout(60000);
    const got = posts(page, (rt, n) => rt.fulfill({ status: n === 1 ? 404 : 200, body: 'ok' })); // the first send fails, the next goes through
    await page.goto(url + '?intro=0#record=R0149057', { timeout: 180000 }); await waitDay(page);
    await page.waitForSelector('#sheet a[data-feedback]', { state: 'attached' });
    assert.ok(!log.requests.some((r) => /feedback\.css/.test(r)), 'nothing of the form loads until it is asked for');
    const head = await page.evaluate(() => ({ over: document.documentElement.scrollWidth > innerWidth, right: Math.max(...[...document.querySelectorAll('header.top > *')].map((e) => e.getBoundingClientRect().right)) }));
    assert.ok(!head.over && head.right <= w, 'the header still fits at ' + w);
    // from the header, or from the menu on a phone
    if (mob) { await page.evaluate(() => document.getElementById('drawer-close').click()); await tap(page, '#menu-btn'); await page.waitForTimeout(600); await shot(page, `menu-${w}`); }
    await tap(page, '#feedback-btn'); await page.waitForSelector('.fb-dlg:not([hidden])');
    let s = await page.evaluate(() => ({ about: !document.querySelector('.fb-about').hidden, focus: document.activeElement.id, inert: document.querySelector('main.body').inert, view: App.S.view, menu: document.getElementById('hdmenu').hidden }));
    assert.deepStrictEqual(s, { about: false, focus: 'fb-h', inert: true, view: 'mini', menu: true });
    await page.fill('.fb-dlg textarea', ''); await page.focus('.fb-dlg textarea'); await page.keyboard.type('m l s'); // the city's shortcuts, typed as text
    s = await page.evaluate(() => ({ v: document.querySelector('.fb-dlg textarea').value, view: App.S.view, lens: App.Lens.on }));
    assert.deepStrictEqual(s, { v: 'm l s', view: 'mini', lens: false }, 'typing never reaches the city');
    for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); assert.ok(await page.evaluate(() => !!document.activeElement.closest('.fb-card')), 'Tab stays in the dialog'); }
    assert.ok(await page.evaluate(() => document.activeElement.name !== 'bot-field'), 'the bot trap is not in the tab order');
    await page.keyboard.press('Escape');
    s = await page.evaluate(() => ({ hidden: document.querySelector('.fb-dlg').hidden, inert: document.querySelector('main.body').inert, focus: document.activeElement.id }));
    assert.deepStrictEqual(s, { hidden: true, inert: false, focus: mob ? 'menu-btn' : 'feedback-btn' });
    // from the record: its id and day come along, and the text already written is still there
    await page.evaluate(() => { const a = document.querySelector('#sheet a[data-feedback]'); a.scrollIntoView({ block: 'end' }); }); await shot(page, `record-${w}`);
    await page.evaluate(() => document.querySelector('#sheet a[data-feedback]').click()); await page.waitForSelector('.fb-dlg:not([hidden])');
    assert.strictEqual(await page.textContent('.fb-about b'), 'Record R0149057 · Wed, Mar 3, 2027');
    assert.strictEqual(await page.inputValue('.fb-dlg textarea'), 'm l s');
    await page.fill('.fb-dlg textarea', 'I’m not sure why this card was declined & what came next.'); await tap(page, '.fb-dlg input[value="Something’s confusing"]');
    const box = await page.evaluate(() => { const c = document.querySelector('.fb-card').getBoundingClientRect(); return { wide: document.querySelector('.fb-card').scrollWidth > document.querySelector('.fb-card').clientWidth, bottom: c.bottom, top: c.top }; });
    assert.ok(!box.wide && box.top >= 0 && box.bottom <= h, 'the form fits the screen'); await page.waitForTimeout(400); await shot(page, `form-${w}`);
    await tap(page, '.fb-dlg form .fb-send'); await page.waitForFunction(() => /didn’t send/.test(document.querySelector('.fb-error').textContent));
    assert.ok(/declined & what/.test(await page.inputValue('.fb-dlg textarea')), 'a failed send keeps the message');
    assert.ok(await page.evaluate(() => { const b = document.querySelector('.fb-dlg form .fb-send').getBoundingClientRect(); return b.bottom <= innerHeight + 1; }), 'and Send stays on screen to try again'); await shot(page, `failed-${w}`);
    await tap(page, '.fb-dlg form .fb-send'); await page.waitForFunction(() => /sent/.test(document.getElementById('fb-h').textContent)); await shot(page, `sent-${w}`);
    assert.strictEqual(got.length, 2); const m = Object.fromEntries(got[1]);
    assert.deepStrictEqual(m, { 'form-name': 'feedback', subject: 'Medianville feedback', 'bot-field': '', about: 'Record R0149057 · Wed, Mar 3, 2027', kind: 'Something’s confusing', message: 'I’m not sure why this card was declined & what came next.', email: '' });
    await tap(page, '.fb-card > .fb-send'); assert.ok(await page.evaluate(() => document.querySelector('.fb-dlg').hidden && !document.querySelector('.fb-dlg textarea').value), 'closed, and empty for next time');
    // Remove takes the record off
    await page.evaluate(() => document.querySelector('#sheet a[data-feedback]').click()); await page.waitForSelector('.fb-dlg:not([hidden])'); await tap(page, '.fb-about button');
    assert.deepStrictEqual(await page.evaluate(() => [document.querySelector('.fb-about').hidden, document.querySelector('.fb-about input').value]), [true, '']);
    assert.deepStrictEqual(log.errors.filter((e) => !/404/.test(e)), [], 'no page errors'); await page.close(); console.log('city', w, 'ok');
  };

  const own = async (w, h) => {
    const { page, log } = await open(url, browser, { width: w, height: h, throttle: false, deviceScaleFactor: SHOTS ? 2 : 1 });
    const got = posts(page, (rt) => rt.fulfill({ status: 200, body: 'ok' }));
    await page.goto(url + 'feedback/?record=<b>x&day=2027-03-03'); assert.ok(await page.evaluate(() => document.querySelector('.fb-about').hidden), 'only a record id is taken from the address');
    await page.goto(url + 'feedback/?record=R0149057&day=2027-03-03'); assert.strictEqual(await page.textContent('.fb-about b'), 'Record R0149057 · Wed, Mar 3, 2027');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll'); await shot(page, `page-${w}`);
    const f = await page.evaluate(() => { const f = document.querySelector('form'); return [f.getAttribute('data-netlify'), f.getAttribute('netlify-honeypot'), f.name, f.getAttribute('action')]; });
    assert.deepStrictEqual(f, ['true', 'bot-field', 'feedback', '/feedback/sent/']);
    await page.fill('textarea', '   '); await page.click('.fb-send'); assert.ok(/write a message/.test(await page.textContent('.fb-error')) && !got.length, 'spaces are not a message');
    await page.fill('textarea', 'Hello.'); await page.click('.fb-send'); await page.waitForFunction(() => /sent/.test(document.querySelector('h1').textContent));
    assert.strictEqual(got.length, 1); assert.deepStrictEqual(log.errors, []); await page.goto(url + 'feedback/sent/'); await shot(page, `page-sent-${w}`);
    for (const p of ['about/', 'impact/', 'explorer/']) { await page.goto(url + p, { waitUntil: 'domcontentloaded' }); assert.ok(await page.isVisible('header a[href="../feedback/"]') && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p + ' links to it and fits'); await shot(page, `${p.slice(0, -1)}-${w}`); }
    await page.close(); console.log('page', w, 'ok');
  };
  const only = process.env.ONLY || 'page,desktop,phone'; // ONLY=phone runs one part
  if (/page/.test(only)) { await own(1440, 900); await own(390, 844); }
  if (/desktop/.test(only)) await city(1280, 800, false);
  if (/phone/.test(only)) await city(390, 844, true);
  await browser.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
