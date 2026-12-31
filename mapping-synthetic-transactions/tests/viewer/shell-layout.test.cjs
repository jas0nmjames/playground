// Every button that lies over the city can be seen and pressed, at the sizes phones, tablets and laptops really show with the browser's own bars up,
// in both cities and at street level; the district list scrolls where it doesn't fit; and Play is on the screen of a phone held sideways.
const assert = require('assert');
const { start } = require('./stubs/shell.cjs');
const SIZES = [[390, 664], [375, 553], [430, 740], [393, 690], [375, 650], [375, 649], [360, 709], [360, 710], [344, 760], [360, 560], [320, 568], [412, 780], [390, 844], [768, 1024], [820, 1180], [744, 1133], [667, 331], [740, 360], [844, 340], [874, 350], [1024, 768], [1280, 800], [1366, 768], [1440, 900]];
const IDS = ['find-btn', 'dchip', 'lens-btn', 'data-btn', 'rise', 'zin', 'zout', 'turn-l', 'compass', 'turn-r', 'fl-btn', 'vs-btn', 'snd-btn', 'legend-btn', 'play', 'tl'];
(async () => {
  const t = await start({ day: true, opening: true, width: 390, height: 664, hasTouch: true, isMobile: true }), p = t.page, bad = [];
  for (const [width, height] of SIZES) {
    await p.setViewportSize({ width, height });
    for (const at of ['mini', 'full', 'street']) {
      await p.evaluate(async (m) => { window.__street = m === 'street'; await App.setView(m === 'mini' ? 'mini' : 'full'); }, at); await p.waitForTimeout(600);
      const r = await p.evaluate((ids) => {
        const out = [], all = [...ids.map((id) => document.getElementById(id)), document.querySelector('#mapctl button'), ...document.querySelectorAll('#viewseg button, #dtabs button')].filter((e) => e && e.getClientRects().length);
        for (const e of all) { // 25 spots on each; a round button misses its corners
          const b = e.getBoundingClientRect(); let hit = 0;
          for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const q = document.elementFromPoint(b.left + (b.width * (i + 0.5)) / 5, b.top + (b.height * (j + 0.5)) / 5); if (q && e.contains(q)) hit++; }
          if (hit < 21) out.push(`${e.id || e.textContent} ${hit * 4}%`);
        }
        // on a phone held upright the lens ends where the zoom, turn and sound buttons do (note on decision 3.112); nothing lies over the Miniature's scale line
        const box = (id) => document.getElementById(id).getBoundingClientRect();
        if (innerWidth >= 359 && innerWidth <= 440 && ['scene-right', 'brctrls'].some((id) => Math.abs(box('lens-btn').right - box(id).right) > 1)) out.push('Systems lens is off the right edge');
        if (innerWidth >= 359 && innerWidth <= 440 && Math.abs(box('mapctl').top - box('data-btn').top) > 1) out.push('the map button is not level with Data');
        if (innerWidth >= 390 && innerWidth <= 440 && innerHeight >= 664 && box('zin').top - box('zout').top < 40) out.push('the zoom buttons are not in one column');
        if (innerWidth >= 740 && innerHeight <= 420 && box('mapctl').top > box('lens-btn').top) out.push('the map button is not on the top row');
        const line = document.getElementById('stands-line');
        if (innerWidth >= 359 && line.getClientRects().length) for (const e of all) { const a = line.getBoundingClientRect(), b = e.getBoundingClientRect(); if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) out.push((e.id || e.textContent) + ' over the scale line'); }
        return { out, n: all.length, wide: document.documentElement.scrollWidth > innerWidth, tall: document.documentElement.scrollHeight > innerHeight };
      }, IDS);
      assert.ok(r.n >= 10, 'the buttons are there: ' + r.n);
      if (r.out.length || r.wide || r.tall) bad.push(`${width}x${height} ${at}: ${r.out.join(', ')}${r.wide ? ' wider than the screen' : ''}${r.tall ? ' taller than the screen' : ''}`);
      if (at === 'full' && width < 1280) {
        await p.click('#dchip'); await p.waitForTimeout(100);
        const l = await p.evaluate(() => { const l = document.getElementById('dlist'), s = document.getElementById('scene').getBoundingClientRect(); l.scrollTop = 9999; const b = l.getBoundingClientRect(), q = l.lastElementChild.getBoundingClientRect(); return { list: b.bottom <= s.bottom + 1, last: q.bottom <= b.bottom + 1 }; });
        if (!l.list || !l.last) bad.push(`${width}x${height}: the last district can't be reached`); await p.click('#dchip');
      }
      if (process.env.SHOTS) await p.screenshot({ path: `/tmp/L-${width}x${height}-${at}.png` });
    }
  }
  assert.deepStrictEqual(bad, []); assert.deepStrictEqual(t.log.errors, []); await t.stop();
  console.log(`shell-layout: every button can be pressed at ${SIZES.length} sizes, in both cities and on the street`);
})().catch((e) => { console.error(e); process.exit(1); });
