// The systems lens's layer colours: swatches, plate tints and side tabs, and legend dots come out coloured both
// standalone and embedded in the viewer, where Lens.load() sets the iframe's src while #lens is still hidden. Firefox
// returns "" for custom properties read through getComputedStyle in a display:none subtree; Chromium doesn't, so each
// case also runs with getComputedStyle's custom properties blanked, which is what Firefox gave the lens.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');

const BLANK = () => {
  const gcs = window.getComputedStyle;
  window.getComputedStyle = function (...a) {
    const st = gcs.apply(this, a), gpv = st.getPropertyValue.bind(st);
    return new Proxy(st, { get: (t, k) => (k === 'getPropertyValue' ? (n) => (String(n).startsWith('--') ? '' : gpv(n)) : Reflect.get(t, k)) });
  };
};

async function colours(frame) {
  await frame.waitForSelector('#platelist .pbtn .sw', { state: 'attached', timeout: 30000 });
  await frame.waitForSelector('#legend .lg i', { state: 'attached', timeout: 30000 });
  return frame.evaluate(() => {
    const bg = (e) => e.style.background || e.style.backgroundColor;
    const grey = (c) => /^(#C3CBD7|rgb\(195, 203, 215\))$/i.test(c);
    const sw = [...document.querySelectorAll('#platelist .pbtn .sw')].map(bg);
    const tabs = [...document.querySelectorAll('g.plate g.pname rect:not(.namehit)')].map((r) => r.getAttribute('fill'));
    const tints = [...document.querySelectorAll('g.plate')].map((g) => [...g.querySelectorAll('[opacity="0.13"]')].map((e) => e.getAttribute('fill'))).flat();
    const dots = [...document.querySelectorAll('#legend .lg i')].map(bg);
    const blankFills = [...document.querySelectorAll('svg [fill]')].filter((e) => !e.getAttribute('fill').trim()).length;
    return { sw, swColoured: sw.filter((c) => c && !grey(c)).length, tabs, tabsColoured: tabs.filter((c) => c && !grey(c)).length, tints, dots, blankFills };
  });
}

function check(name, c) {
  console.log(name, JSON.stringify({ sw: c.sw, tabs: c.tabs, tints: c.tints.length, dots: c.dots.length, blankFills: c.blankFills }));
  // six plates: Today in its fixed grey and five in layer colours
  assert.ok(c.sw.length === 6 && c.sw.every(Boolean) && c.swColoured === 5, `${name}: six swatches, five in layer colours (${c.sw})`);
  assert.ok(c.tabs.length === 6 && c.tabs.every(Boolean) && c.tabsColoured === 5, `${name}: six side tabs, five in layer colours (${c.tabs})`);
  assert.ok(c.tints.length === 5 && c.tints.every((f) => /^#[0-9a-f]{6}$/i.test(f)), `${name}: five tinted plates (${c.tints})`);
  assert.ok(c.dots.length >= 6 && c.dots.every(Boolean), `${name}: every legend dot coloured (${c.dots})`);
  assert.strictEqual(c.blankFills, 0, `${name}: no blank fills in the drawing`);
}

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    for (const blank of [false, true]) {
      const tag = blank ? ' (custom properties blanked, as Firefox)' : '';
      {
        const { ctx, page, log } = await open(url, browser, { throttle: false, webgl: false });
        if (blank) await page.addInitScript(BLANK);
        await page.goto(url + 'systems-lens/?block=larkin');
        check('standalone' + tag, await colours(page.mainFrame()));
        assert.deepStrictEqual(log.errors, [], 'standalone console clean');
        await ctx.close();
      }
      {
        const { ctx, page, log } = await open(url, browser, { throttle: false, webgl: false });
        if (blank) await page.addInitScript(BLANK);
        await page.goto(url + '?intro=0#lens=larkin/district');
        await page.waitForFunction(() => /systems-lens\//.test((document.getElementById('lens-frame') || {}).src || ''), null, { timeout: 60000 });
        const fr = await (await page.$('#lens-frame')).contentFrame();
        check('embedded' + tag, await colours(fr));
        const lensErr = log.errors.filter((e) => /systems-lens/.test(e));
        assert.deepStrictEqual(lensErr, [], 'embedded lens console clean');
        await ctx.close();
      }
    }
    console.log('lens colours: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
