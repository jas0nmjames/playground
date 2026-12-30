// The address bar and the browser's Back and Forward (decisions 3.104 and 3.112): Forward opens again what Back closed, a reload leaves no dead
// steps, a link pasted while the city is open goes where it says, and the feedback form closes with Back and keeps its message.
const assert = require('assert');
const { start, ready } = require('./stubs/shell.cjs');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const c = await start({ day: true, opening: true }), { page } = c, ok = [];
  const st = () => page.evaluate(() => ({ map: MapSheet.isOpen(), data: App.Data.on, lens: App.Lens.on, drawer: document.getElementById('rail').classList.contains('open'), top: (App.Sheet.stack.slice(-1)[0] || {}).id || null, t: Math.floor(App.S.t), view: App.S.view, state: history.state, hash: location.hash }));
  const back = async () => { await page.evaluate(() => history.back()); await wait(700); return st(); }, forward = async () => { await page.evaluate(() => history.forward()); await wait(700); return st(); };
  const is = (name, got, want) => { for (const k in want) assert.deepStrictEqual(got[k], want[k], `${name}: ${k} is ${JSON.stringify(got[k])}, not ${JSON.stringify(want[k])}`); ok.push(name); };

  // ---- the map
  const n0 = await page.evaluate(() => history.length);
  await page.click('#mapctl button'); await wait(900); is('the map opens', await st(), { map: true });
  is('Back closes the map', await back(), { map: false });
  is('Forward opens it again', await forward(), { map: true });
  is('and Back closes it again', await back(), { map: false });
  await forward(); await page.reload({ waitUntil: 'domcontentloaded' }); await ready(page, true); await wait(900);
  is('a reload keeps the map open', await st(), { map: true });
  is('and one Back closes it', await back(), { map: false }); assert.strictEqual(await page.evaluate(() => history.length), n0 + 1, 'no steps piled up');

  // ---- a link pasted while the city is open
  const go = async (h) => { await page.evaluate((x) => { location.hash = x; }, h); await wait(900); return st(); }; // what the browser does with a pasted link to the same page
  is('a record’s link opens it', await go('record=R0111260'), { top: 'R0111260' });
  await wait(1200); is('the address goes on from there', await page.evaluate(() => ({ h: /record=R0111260/.test(location.hash), s: history.state.city })), { h: true, s: 1 });
  is('a link to the lens', await go('lens=larkin'), { lens: true }); is('Back leaves the lens', await back(), { lens: false });
  is('a link to the data', await go('data'), { data: true }); is('Back leaves the data', await back(), { data: false });
  is('a link into Full scale, at its time', await go('view=full&t=600&cam=100,200,900,0.00,40'), { view: 'full', t: 600 });
  is('a link back to the Miniature', await go('view=mini&t=700'), { view: 'mini', t: 700 });
  is('a skip link is not a place in the city', await go('scene'), { view: 'mini', t: 700 });

  // ---- the data: closing by hand takes its steps away, however it was opened, and it opens again where it was
  const frame = () => page.frames().find((f) => /explorer/.test(f.url())), table = (n) => frame().evaluate((x) => { location.hash = '#' + x; }, n);
  await page.goto('about:blank'); await page.goto(c.url + '?intro=0#data', { waitUntil: 'domcontentloaded' }); await ready(page, true);
  await frame().waitForFunction(() => document.querySelector('[role=tab]') || document.querySelector('nav'), null, { timeout: 60000 }); await wait(4000);
  for (const n of ['people', 'households']) { await table(n); await wait(700); }
  assert.strictEqual(await frame().evaluate(() => history.state.step), 2, 'two tables, two steps');
  await page.evaluate(() => App.Data.close()); await wait(1500);
  is('closed by hand, a linked explorer leaves no steps', await page.evaluate(() => { const f = document.getElementById('data-frame').contentWindow; return { step: (f.history.state || {}).step, on: App.Data.on }; }), { step: 0, on: false });
  await page.click('#data-btn'); await wait(900);
  is('opened again, it is on the table it was on', await frame().evaluate(() => ({ h: location.hash, step: history.state.step })), { h: '#households', step: 0 });
  await page.evaluate(() => App.Data.close()); await wait(1200); is('and closes', await st(), { data: false });

  // ---- the feedback form
  await page.evaluate(() => App.select('R0111260')); await wait(300);
  await page.locator('a[data-feedback]').last().click(); await page.waitForSelector('.fb-dlg:not([hidden])'); await page.fill('.fb-dlg textarea', 'A note');
  const fb = () => page.evaluate(() => ({ open: MedianvilleFeedback.isOpen(), text: document.querySelector('.fb-dlg textarea').value, inert: document.querySelector('header.top').inert }));
  await back(); is('Back closes the form and keeps the message', await fb(), { open: false, text: 'A note', inert: false });
  await forward(); is('Forward opens it with the message', await fb(), { open: true, text: 'A note' });
  await page.keyboard.press('Escape'); await wait(700); is('Escape closes it and takes its step away', { ...(await fb()), s: await page.evaluate(() => !!history.state.feedback) }, { open: false, s: false });

  // ---- a phone: the Activity panel
  assert.deepStrictEqual(c.log.errors, [], 'no errors on the page'); await c.stop();
  const m = await start({ day: true, opening: true, width: 390, height: 700, hasTouch: true, isMobile: true }), q = m.page;
  const ph = () => q.evaluate(() => ({ drawer: document.getElementById('rail').classList.contains('open'), state: !!(history.state || {}).drawer, top: (App.Sheet.stack.slice(-1)[0] || {}).id || null }));
  const step = async (d) => { await q.evaluate((x) => history.go(x), d); await wait(700); return ph(); };
  await q.click('#drawer-btn'); await wait(500); is('phone: Activity opens', await ph(), { drawer: true, state: true });
  is('phone: Back closes it', await step(-1), { drawer: false, state: false }); is('phone: Forward opens it', await step(1), { drawer: true, state: true });
  await q.reload({ waitUntil: 'domcontentloaded' }); await ready(q, true); await wait(500); is('phone: a reload keeps it open', await ph(), { drawer: true, state: true });
  is('phone: and one Back closes it', await step(-1), { drawer: false, state: false });
  await q.evaluate(() => { location.hash = 'record=R0111260'; }); await wait(900); is('phone: a pasted record opens in the panel', await ph(), { drawer: true, top: 'R0111260' });
  is('phone: Back closes the record', await step(-1), { drawer: false });
  assert.deepStrictEqual(m.log.errors, [], 'no errors on the phone'); await m.stop();
  console.log(ok.length + ' checks passed: ' + ok.join('; '));
})().catch((e) => { console.error(e); process.exit(1); });
