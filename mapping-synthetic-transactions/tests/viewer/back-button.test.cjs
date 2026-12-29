// The browser's Back button closes what is open (decision 3.104), what is covered can't take the focus, single-letter shortcuts act only
// on the city (3.105), and Activity keeps its list on a phone held sideways (3.103).
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
const wait = (p, f, a) => p.waitForFunction(f, a, { timeout: 30000, polling: 200 });

async function desktop(url, browser) {
  const { page, log } = await open(url, browser);
  await page.goto(url + 'about/'); await page.goto(url + '?intro=0'); await wait(page, () => window.App && App.Hash && App.Hash.ready); await page.evaluate(() => App.setPlaying(false));
  const at = () => page.evaluate(() => location.pathname);
  // the lens: Back closes it and stays on the city; Forward opens it; closing by hand leaves nothing behind to go back through
  await page.click('#lens-btn'); await wait(page, () => App.Lens.on && history.state);
  assert.ok(await page.evaluate(() => document.getElementById('scene').inert || document.getElementById('scene').closest('[inert]') !== null), 'the city under the lens can’t be tabbed to');
  await page.evaluate(() => history.back()); await wait(page, () => !App.Lens.on);
  assert.strictEqual(await at(), '/', 'Back from the lens stays on the city');
  assert.ok(await page.evaluate(() => !document.getElementById('scene').inert), 'and the city can be reached again');
  await page.evaluate(() => history.forward()); await wait(page, () => App.Lens.on);
  await page.click('#lens-back'); await wait(page, () => !App.Lens.on); await page.waitForTimeout(600);
  assert.ok(await page.evaluate(() => !(history.state && history.state.lens)), 'closed by hand, its step is gone');
  // the data explorer: Esc from inside closes it, however many tables were opened
  await page.click('#data-btn'); await wait(page, () => App.Data.on && document.getElementById('data-frame').contentDocument && document.getElementById('data-frame').contentDocument.querySelector('nav.tabs a[data-v=people]'));
  const f = page.frames().find((x) => /explorer/.test(x.url()));
  // its day is in, so Records is open, and a click on Records is not a step either
  await f.waitForFunction(() => window.HX && HX.D && location.hash === '#records', null, { timeout: 120000, polling: 500 });
  for (const v of ['records', 'summary', 'people']) { await f.evaluate((n) => document.querySelector(`nav.tabs a[data-v=${n}]`).click(), v); await page.waitForTimeout(500); }
  await f.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))); await wait(page, () => !App.Data.on);
  assert.strictEqual(await at(), '/', 'Esc in the explorer closes it, on the city');
  // opened again, with a click on the table that is already open: still one step
  const inData = async () => { await page.click('#data-btn'); await wait(page, () => App.Data.on && history.state && history.state.data); await page.waitForTimeout(300); };
  const tab = async (v) => { await f.evaluate((n) => document.querySelector(`nav.tabs a[data-v=${n}]`).click(), v); await page.waitForTimeout(400); };
  await inData(); await tab('people'); await tab('people');
  await page.click('#data-back'); await wait(page, () => !App.Data.on && !App.Nav.pending); await page.waitForTimeout(300);
  assert.strictEqual(await at(), '/', 'a second click on a table adds no step to go back over');
  // from the data, two tables in, to the lens: one Back closes the lens
  await inData(); await tab('households'); await tab('summary');
  await page.evaluate(() => document.getElementById('lens-btn').click()); await wait(page, () => App.Lens.on && !App.Data.on && history.state && history.state.lens);
  await page.evaluate(() => history.back()); await wait(page, () => !App.Lens.on); assert.strictEqual(await at(), '/', 'one Back closes a lens opened from the data');
  // the lens and straight back into the data, by hand
  await page.click('#lens-btn'); await wait(page, () => App.Lens.on && history.state && history.state.lens);
  await page.evaluate(() => { App.Lens.close(); document.getElementById('data-btn').click(); }); await wait(page, () => App.Data.on && !App.Lens.on && history.state && history.state.data);
  await page.evaluate(() => history.back()); await wait(page, () => !App.Data.on); assert.strictEqual(await at(), '/', 'a quick change of panel leaves one step');
  // letters
  await page.focus('#play'); await page.keyboard.press('l'); await page.waitForTimeout(500);
  assert.ok(await page.evaluate(() => !App.Lens.on), 'L does nothing while a button has the focus');
  await page.focus('#scene'); await page.keyboard.press('l'); await wait(page, () => App.Lens.on);
  // Sound's panel closes when Tab moves past it, as Flows and View settings do
  await page.evaluate(() => history.back()); await wait(page, () => !App.Lens.on);
  await page.click('#snd-btn'); await page.focus('#snd-reset'); await page.evaluate(() => document.getElementById('play').focus());
  assert.ok(await page.evaluate(() => document.getElementById('snd-pop').hidden), 'the Sound panel closes when the focus leaves it');
  // a link straight to the lens, then the data, then back to the city: the site's own page stays
  await page.goto(url + 'about/'); await page.goto(url + '?intro=0#lens=larkin'); await wait(page, () => window.App && App.Lens && App.Lens.on); await page.waitForTimeout(600);
  await page.evaluate(() => document.getElementById('data-btn').click()); await wait(page, () => App.Data.on && !App.Lens.on); await page.waitForTimeout(600);
  await page.click('#data-back'); await wait(page, () => !App.Data.on); await page.waitForTimeout(1200);
  assert.strictEqual(await at(), '/', 'closing what a link opened never leaves the site');
  assert.deepStrictEqual(log.errors, [], 'no page errors'); await page.context().close();
}

async function phone(url, browser) {
  const { page, log } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(url + 'about/'); await page.goto(url + '?intro=0'); await wait(page, () => window.App && App.Hash && App.Hash.ready); await page.evaluate(() => App.setPlaying(false));
  const drawer = () => page.evaluate(() => document.getElementById('rail').classList.contains('open'));
  await page.click('#drawer-btn'); await wait(page, () => document.getElementById('rail').classList.contains('open')); await page.waitForTimeout(500);
  assert.ok(await page.evaluate(() => ['header.top', '#scene', 'footer.bar'].every((s) => document.querySelector(s).inert)), 'what Activity covers can’t take the focus');
  await page.evaluate(() => history.back()); await wait(page, () => !document.getElementById('rail').classList.contains('open'));
  assert.strictEqual(await page.evaluate(() => location.pathname), '/', 'Back from Activity stays on the city');
  assert.ok(await page.evaluate(() => ['header.top', '#scene', 'footer.bar'].every((s) => !document.querySelector(s).inert)), 'and all of it can be reached again');
  // the map, then a place on it: its details stay open, on the city
  await page.evaluate(async () => { const { MVPlan: P } = window; await P.loadAddresses(); await MapSheet.open({ mode: 'mini' }); }); await wait(page, () => history.state && history.state.mvMap);
  await page.evaluate(() => { MapSheet.close(); App.flyToPlace({ landmark: MVPlan.county.landmarks[0].landmark_id }, { view: 'mini' }); });
  await wait(page, () => document.getElementById('rail').classList.contains('open') && history.state && history.state.drawer); await page.waitForTimeout(900);
  assert.ok(await drawer() && await page.evaluate(() => App.Sheet.stack.length > 0), 'Fly here opens the place and it stays');
  await page.evaluate(() => history.back()); await wait(page, () => !document.getElementById('rail').classList.contains('open'));
  assert.strictEqual(await page.evaluate(() => location.pathname), '/', 'and Back closes it');
  // the three panels over the city fit the screen
  for (const width of [390, 320]) { await page.setViewportSize({ width, height: 844 }); await page.waitForTimeout(300);
    for (const [b, p] of [['fl-btn', 'fl-pop'], ['vs-btn', 'vs-pop'], ['snd-btn', 'snd-pop']]) {
      const r = await page.evaluate(([b, p]) => { document.getElementById(b).click(); const q = document.getElementById(p).getBoundingClientRect(); document.getElementById(b).click(); return [Math.round(q.left), Math.round(q.right), Math.round(q.top)]; }, [b, p]);
      assert.ok(r[0] >= 0 && r[1] <= width && r[2] > 0 && r[1] - r[0] > 200, `${p} fits ${width} px: ${r}`); } }
  await page.setViewportSize({ width: 390, height: 844 });
  // sideways: the whole panel scrolls, so the list has room
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(500);
  await page.click('#drawer-btn'); await page.waitForTimeout(700); assert.ok(await drawer());
  const s = await page.evaluate(() => { const w = document.getElementById('feedwrap'), r = document.getElementById('feed').getBoundingClientRect(); return { view: w.clientHeight, all: w.scrollHeight, list: r.height }; });
  console.log('sideways', JSON.stringify(s));
  assert.ok(s.view > 200 && s.list > 200 && s.all > s.view, 'the list has height and the panel scrolls: ' + JSON.stringify(s));
  assert.deepStrictEqual(log.errors, [], 'no page errors'); await page.context().close();
}

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try { await desktop(url, browser); await phone(url, browser); console.log('back-button: ok'); } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
