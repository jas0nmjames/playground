// What the systems lens keeps: What hurt keeps what helped off the cards too, a card is never under the switch, "One layer shown" can be reached on a phone, the day's
// counts arrive without letting go of what is picked, a resize keeps the keyboard's place, and a small phone held sideways gets the page that scrolls.
// With it, two facts of the pages beside the lens: Externalities prints its closed groups, and Impact names one number of datasets.
const assert = require('assert'), fs = require('fs'), path = require('path');
const { chromium, serve, open, ROOT } = require('./helper.cjs');
const DOC = JSON.parse(fs.readFileSync(path.join(ROOT, 'systems-lens/blocks.json'), 'utf8'));
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  const mk = async (o) => { const x = await open(url, browser, Object.assign({ webgl: false, throttle: false, reducedMotion: 'reduce' }, o)); x.go = async (q) => { await x.page.goto('about:blank'); await x.page.goto(url + 'systems-lens/' + q); await x.page.waitForSelector('#plates .hit', { state: 'attached', timeout: 30000 }); await x.page.waitForTimeout(300); }; return x; };
  try {
    { const { page, ctx, log, go } = await mk({ width: 1700, height: 1000 });
      for (const b of DOC.blocks) {
        await go(`?block=${b.id}&side=hurt&rec=`); const helped = b.contexts.concat(DOC.citywide).filter((c) => c.side === 'helped').map((c) => c.id), city = DOC.citywide.map((c) => c.title);
        const r = await page.evaluate(([H, C]) => { const bad = [], cards = () => [...document.querySelectorAll('#calloutLayer .hit')].filter((x) => H.includes(x.dataset.id)).map((x) => x.getAttribute('aria-label'));
          for (const e of [...document.querySelectorAll('#plates .hit')].filter((x) => !x.closest('#calloutLayer') && getComputedStyle(x).display !== 'none')) { e.dispatchEvent(new MouseEvent('click', { bubbles: true })); bad.push(...cards()); }
          document.getElementById('distbtn').click(); bad.push(...cards()); const d = document.querySelector('#detail'), own = [...d.querySelector('details.more ul').querySelectorAll('.nm')].map((x) => x.textContent);
          return { bad, said: +/These (\d+) circumstances/.exec(d.textContent)[1], rows: d.querySelectorAll('.sheet > ul.rows .row').length, city: own.filter((t) => C.includes(t)) }; }, [helped, city]);
        assert.deepStrictEqual(r.bad, [], b.id + ': What hurt has no card for what helped'); assert.strictEqual(r.said, r.rows, b.id + ': the district says how many it lists'); assert.deepStrictEqual(r.city, [], b.id + ': what holds citywide isn’t the block’s own');
      }
      // Back brings the page as it was left, with the next block already chosen in the menu
      await go('?block=larkin'); assert.strictEqual(await page.evaluate(() => { const s = document.getElementById('blocksel'); s.value = 'dunmore'; window.dispatchEvent(new Event('pageshow')); return s.value; }), 'larkin');
      // the day's counts, sent once it is in
      await go('?embed=1&block=larkin&rec='); const st = () => page.evaluate(() => [document.querySelector('#detail .title').textContent, document.querySelector('#loopcard .title').textContent, document.querySelector('#platelist [aria-pressed="true"] b').textContent]);
      await page.evaluate(() => { document.querySelectorAll('#detail .row')[1].click(); document.querySelector('#looplist .lbtn').click(); document.querySelectorAll('#platelist .pbtn')[2].click(); }); const was = await st();
      const send = (m) => page.evaluate(async (x) => { window.postMessage(Object.assign({ source: 'medianville-v3' }, x), location.origin); await new Promise((r) => setTimeout(r, 200)); return document.querySelector('#detail').textContent; }, m);
      const id = DOC.blocks.find((b) => b.id === 'larkin').patterns[1].id, now = await send({ type: 'live', live: { counts: { [id]: 7 }, recs: {}, household: null } });
      assert.ok(/7 records/.test(now), 'the counts are in'); assert.deepStrictEqual((await st()).slice(1), was.slice(1), 'the loop and the layer are still picked'); assert.ok(now.includes(DOC.blocks.find((b) => b.id === 'larkin').patterns[1].title), 'and so is the pattern');
      assert.ok(/One of its records so far today follows a pattern/.test(await send({ type: 'open', live: { counts: {}, recs: {}, household: { id: 'H1', recs: [{ id: 'R1', title: 'Lot rent', time: '9:00 a.m.', amt: '$1', pattern: id }] } } })), 'one record is one record');
      assert.deepStrictEqual(log.errors, []); await ctx.close(); }

    // laptops: every district card clear of the switch and of the others, in the city's overlay; and a resize leaves the focus alone
    { const { page, ctx, log, go } = await mk({});
      for (const [width, height] of [[1168, 525], [1254, 573], [1424, 669]]) { await page.setViewportSize({ width, height });
        for (const b of ['larkin', 'foxhollow']) { await go(`?embed=1&block=${b}&rec=&district=1`); const r = await page.evaluate(() => { const c = [...document.querySelectorAll('#calloutLayer .focusring')].map((x) => x.getBoundingClientRect()), s = document.getElementById('sideseg').getBoundingClientRect(); return [c.length, c.filter((x) => x.top < s.bottom - 1).length, c.filter((x, i) => i && x.top < c[i - 1].bottom - .5).length]; });
          assert.ok(r[0] >= 9 && !r[1] && !r[2], `${b} at ${width}×${height}: ${r[0]} cards, ${r[1]} under the switch, ${r[2]} over another`); } }
      for (const q of ['?block=larkin', '?embed=1&block=larkin&rec=']) { await page.setViewportSize({ width: 1280, height: 800 }); await go(q); await page.focus('#sideseg [data-side="hurt"]'); await page.keyboard.press('Enter'); await page.setViewportSize({ width: 1200, height: 760 }); await page.waitForTimeout(500); assert.strictEqual(await page.evaluate(() => document.activeElement.dataset.side), 'hurt', q + ': a resize keeps the focus'); }
      assert.deepStrictEqual(log.errors, []); await ctx.close(); }

    // phones: the way back from one layer is on top, whatever the sheet's height; its own page is a phone's at any height upright, and sideways only with room for the sheet
    { const { page, ctx, log, go } = await mk({ width: 390, height: 844, isMobile: true, hasTouch: true }); await go('?embed=1&block=larkin&rec=');
      const top = () => page.evaluate(() => { const b = document.getElementById('soloall').getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!e && e.id === 'soloall' && b.top > document.getElementById('phonebar').getBoundingClientRect().bottom; });
      await page.tap('#layersbtn'); await page.waitForTimeout(200); await page.tap('#platelist li:nth-child(3) .pbtn'); await page.waitForTimeout(200); assert.ok(await top(), 'over the stack at half height');
      await page.evaluate(() => { const g = document.getElementById('grab'); g.focus(); }); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(200); assert.ok(await top(), 'and with the sheet down'); await page.tap('#soloall'); assert.strictEqual(await page.evaluate(() => document.getElementById('soloNote').hidden), true);
      for (const [width, height, phone] of [[375, 553, true], [375, 457, true], [320, 364, true], [690, 600, true], [667, 331, false], [320, 256, false]]) for (const q of ['?block=larkin', '?embed=1&block=larkin&rec=']) { await page.setViewportSize({ width, height }); await go(q);
        const r = await page.evaluate(() => { const e = document.scrollingElement; return { phone: document.body.classList.contains('phone'), wide: e.scrollWidth - innerWidth, more: e.scrollHeight - innerHeight }; });
        const sheet = phone || q.includes('embed'); assert.strictEqual(r.phone, sheet, `${width}×${height}${q}`); if (!sheet) assert.ok(r.more > 200 && r.wide <= 0, `${width}×${height}${q} scrolls down, not sideways: ${JSON.stringify(r)}`); }
      assert.deepStrictEqual(log.errors, []); await ctx.close(); }

    // without JavaScript the lens says so; Externalities prints every group; Impact's tile and section agree with the manifest
    { const ctx = await browser.newContext({ javaScriptEnabled: false }), p = await ctx.newPage(); await p.route(/^https:/, (r) => r.abort()); await p.goto(url + 'systems-lens/'); assert.ok(await p.locator('#detail noscript a[href="../about/#lens"]').isVisible(), 'the lens says it needs JavaScript');
      await p.goto(url + 'impact/'); const n = [...(await p.locator('main').innerText()).matchAll(/(\d+) (?:public )?datasets/g)].map((m) => m[1]); assert.ok(n.length >= 2 && new Set(n).size === 1, 'one number of datasets: ' + n); await ctx.close();
      const x = await mk({}); await x.page.goto(url + 'externalities/'); await x.page.emulateMedia({ media: 'print' }); const pdf = await x.page.evaluate(() => [...document.querySelectorAll('.harms > li')].filter((l) => !l.checkVisibility({ contentVisibilityAuto: true }) || !l.offsetHeight).length); assert.strictEqual(pdf, 0, 'no harm is left out of print'); await x.ctx.close(); }
    console.log('lens-keeps: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
