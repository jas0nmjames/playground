// The systems lens between a phone and a laptop (decision 4.18): from 700 to 1,099px a window taller than it is wide gets the phones'
// sheet, and one wider than it is tall gets the laptops' drawer with the details beside the stack. The three strips are gone at those
// widths. On every block nothing is cut off, no type is under 11px, no two names meet and no words lie under the buttons.
const assert = require('assert');
const { chromium, serve, open } = require('./helper.cjs');
const BLOCKS = ['pelham', 'larkin', 'foxhollow', 'ashford', 'dunmore', 'crossroads'];
// e: the size the lens has inside the city's overlay, p: its own page
const TALL = ['e744x1054', 'e768x687', 'e820x993', 'e1024x1179', 'p768x930', 'p820x1180'], WIDE = ['e700x500', 'e844x203', 'e900x513', 'e960x613', 'e1024x581', 'p844x390', 'p1024x700'];

const look = () => {
  const svg = document.getElementById('plates'), k = svg.getScreenCTM().a, st = document.querySelector('.stage').getBoundingClientRect(), out = [];
  const shown = (e) => !!e && e.getClientRects().length > 0 && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden';
  const meet = (a, b, m) => a.left < b.right - m && b.left < a.right - m && a.top < b.bottom - m && b.top < a.bottom - m;
  const scrolls = document.body.classList.contains('short'), solo = !document.getElementById('soloNote').hidden;
  const words = [...svg.querySelectorAll('text')].filter((t) => shown(t) && !t.hasAttribute('stroke-width')).map((t) => ({ t: t.textContent, r: t.getBoundingClientRect(), px: t.getAttribute('font-size') * k, name: !!t.closest('.pname') }));
  const parts = ['drawerbtn', 'sideseg', 'layersbtn', 'peek', 'rail', 'caption', 'soloNote'].map((id) => document.getElementById(id)).filter(shown).map((e) => ({ t: e.id, r: e.getBoundingClientRect() }));
  words.forEach((w) => {
    if (w.px < 11) out.push(`${w.t}: ${w.px.toFixed(1)}px`);
    if (w.r.left < st.left - 1 || w.r.right > st.right + 1 || (!scrolls && (w.r.top < st.top - 1 || w.r.bottom > st.bottom + 1))) out.push(`${w.t}: cut off`);
    if (!solo) parts.forEach((p) => { if (meet(w.r, p.r, 1.5)) out.push(`${w.t}: under ${p.t}`); });
  });
  const names = words.filter((w) => w.name); names.forEach((a, i) => names.slice(i + 1).forEach((b) => { if (meet(a.r, b.r, 2.5)) out.push(`${a.t} meets ${b.t}`); }));
  parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => { if (meet(a.r, b.r, 1)) out.push(`${a.t} meets ${b.t}`); }));
  if (document.documentElement.scrollWidth > innerWidth) out.push('the page scrolls sideways');
  return { out, layout: ['phone', 'lap'].filter((c) => document.body.classList.contains(c)).join(), strips: shown(document.querySelector('.tools')), cards: [...document.querySelectorAll('#calloutLayer > g.hit')].filter(shown).length };
};

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const queue = [...TALL.map((s) => [s, 'phone']), ...WIDE.map((s) => [s, 'lap'])];
    const work = async () => {
      while (queue.length) {
        const [size, layout] = queue.shift(), [width, height] = size.slice(1).split('x').map(Number);
        const { page, log, ctx } = await open(url, browser, { width, height, webgl: false, throttle: false, reducedMotion: 'reduce' });
        for (const b of BLOCKS) {
          await page.goto(`${url}systems-lens/?${size[0] === 'e' ? 'embed=1&' : ''}block=${b}`);
          await page.waitForSelector(`body.${layout} #plates .plate`, { timeout: 30000 }); await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(layout === 'phone' ? 350 : 60); // the sheet settles
          const at = `${b} at ${size}`, picked = await page.evaluate(look);
          assert.strictEqual(picked.layout, layout, at); assert.ok(!picked.strips, `${at}: the tools are not a strip above the stack`);
          assert.deepStrictEqual(picked.out, [], `${at}, a pattern picked`);
          await page.click('#sideseg [data-side="helped"]'); await page.waitForTimeout(layout === 'phone' ? 350 : 40);
          assert.deepStrictEqual((await page.evaluate(look)).out, [], `${at}, what helped`);
        }
        assert.deepStrictEqual(log.errors, [], 'console clean'); await ctx.close();
      }
    };
    await Promise.all([work(), work(), work()]);

    // turning a tablet keeps what is picked, and the switch, the tools and the sheet go where each layout has them
    const { page, log } = await open(url, browser, { width: 820, height: 993, webgl: false, throttle: false, reducedMotion: 'reduce' });
    await page.goto(url + 'systems-lens/?embed=1&block=larkin&rec=R2'); await page.waitForSelector('body.phone #layersbtn', { timeout: 30000 });
    const title = () => page.textContent('#detail .title'), was = await title();
    const seat = (sel) => page.$eval('#sideseg', (s, q) => !!s.closest(q), sel);
    const turn = async (width, height) => { await page.setViewportSize({ width, height }); await page.waitForTimeout(450); return page.evaluate(look); };
    assert.ok(await seat('#phonebar'), 'upright, the switch is over the stack in the bar');
    assert.strictEqual(await page.$eval('#rail', (r) => r.dataset.snap), 'half');
    let now = await turn(1180, 633); assert.strictEqual(now.layout, 'lap'); assert.ok(await seat('#stageside'), 'on its side, over the stage'); assert.ok(await page.$eval('#platelist', (l) => !!l.closest('.tools')));
    now = await turn(1024, 581); assert.strictEqual(now.layout, 'lap'); assert.ok(now.cards >= 3, `a tablet on its side has room for the callout cards (${now.cards})`); assert.deepStrictEqual(now.out, []);
    now = await turn(900, 513); assert.strictEqual(now.cards, 0, 'a narrower window leaves them to the details'); assert.ok(await page.$$eval('#detail .row', (r) => r.length) >= 2, 'which lead to them'); assert.ok(/Loops are hypotheses, not findings/.test(await page.innerText('#rail')), 'and the footnote to their end'); assert.deepStrictEqual(now.out, []);
    now = await turn(820, 993); assert.strictEqual(now.layout, 'phone'); assert.deepStrictEqual(now.out, []);
    const [low, sheet] = await page.evaluate(() => [Math.max(...[...document.querySelectorAll('#plates .plate')].map((g) => g.getBoundingClientRect().bottom)), document.getElementById('rail').getBoundingClientRect().top]);
    assert.ok(low <= sheet + 1, `all six layers stand above the sheet (${low.toFixed()} and ${sheet.toFixed()})`);
    await turn(390, 700); assert.ok(await page.$eval('.pname .pph', (n) => n.getClientRects().length > 0) && !(await page.evaluate(() => document.body.classList.contains('slim'))), 'a phone keeps its own names');
    await turn(1700, 900); assert.strictEqual(await page.$eval('#plates', (s) => s.getAttribute('viewBox')), '0 0 1158 930'); assert.ok(await seat('.tools'));
    now = await turn(768, 687); assert.strictEqual(now.layout, 'phone', 'an upright tablet whose browser bars leave the frame wider than tall keeps the sheet');
    assert.strictEqual(await title(), was, 'what was picked is still picked');

    // a phone held sideways: too short for six layers, so the stack scrolls and its buttons stay
    await turn(844, 203);
    const scrolled = await page.$eval('.stage', (s) => { s.scrollTop = 999; return [s.scrollTop, document.getElementById('sideseg').getBoundingClientRect().top, document.getElementById('drawerbtn').getBoundingClientRect().top]; });
    assert.ok(scrolled[0] > 100, `the stack scrolls (${scrolled[0]}px)`); assert.ok(scrolled[1] >= 0 && scrolled[1] < 30 && scrolled[2] >= 0 && scrolled[2] < 30, 'under the buttons, which stay');

    // one layer alone: the note about it keeps clear of the switch, on a 1,280px laptop too
    for (const [w, h] of [[900, 513], [1024, 581], [1168, 605]]) {
      await turn(w, h); await page.click('#drawerbtn'); await page.click('#platelist li:nth-child(3) .pbtn');
      assert.ok(!(await page.isVisible('#soloNote')), 'the open drawer has the button itself'); await page.click('#drawerx');
      assert.ok(await page.isVisible('#soloNote')); assert.deepStrictEqual((await page.evaluate(look)).out, [], `one layer at ${w}×${h}`);
      await page.click('#soloall');
    }
    assert.deepStrictEqual(log.errors, [], 'console clean');
    console.log('lens fits the window\'s shape: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
