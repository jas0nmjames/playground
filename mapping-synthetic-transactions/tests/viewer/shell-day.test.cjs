// Loading a day and choosing another (decision 3.112): a small file that goes quiet is asked for again, a download with no stated length picks up where it
// stopped, a link opens past the welcome card, "Follow their day" starts a download that had given up, the day menu works from the keyboard and says so
// inside the window, and a page the browser kept shows its own day again.
const assert = require('assert'), http = require('http'), fs = require('fs'), path = require('path');
const { start, ROOT } = require('./stubs/shell.cjs');
const { chromium } = require('./helper.cjs');
(async () => {
  // ---- the helpers
  {
    const file = Buffer.alloc(3e6, 0).map((_, i) => (i * 7919) % 251), asked = []; let hang = 0;
    const srv = http.createServer((req, res) => {
      if (req.url === '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end('<!doctype html>'); return; }
      if (req.url === '/runs.js') { res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(fs.readFileSync(path.join(ROOT, 'runs.js'))); return; }
      if (req.url === '/quiet') { if (hang++ < 1) return; res.writeHead(200); res.end('here'); return; } // the first time, no answer at all
      const m = /bytes=(\d+)-/.exec(req.headers.range || ''), from = m ? +m[1] : 0; asked.push(from); // no Content-Length: sent in chunks, and dropped after 0.9 MB
      res.writeHead(from ? 206 : 200, { ETag: '"a"', ...(from ? { 'Content-Range': `bytes ${from}-${file.length - 1}/${file.length}` } : {}) });
      const end = Math.min(file.length, from + 9e5); res.write(file.subarray(from, end), () => { if (end === file.length) res.end(); else setTimeout(() => req.socket.destroy(), 200); });
    });
    await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), p = await (await b.newContext()).newPage();
    await p.goto(url); await p.addScriptTag({ url: url + 'runs.js' });
    const small = await p.evaluate(async () => { try { return await MedianvilleRuns.again((signal) => fetch('/quiet', { signal }).then((r) => r.text()), 3, 1); } catch (e) { return String(e); } }); assert.strictEqual(small, 'here', 'a small file that brings no answer is asked for again');
    const big = await p.evaluate(async () => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, Math.min(ms, 300), ...a); let n = 0, starts = 0; const got = await Promise.race([MedianvilleRuns.readFile('/big', { start: () => { n = 0; starts++; }, chunk: (v) => { n += v.length; } }).then(() => 'whole'), new Promise((r) => st(() => r('never'), 20000))]); return { got, n, starts }; });
    assert.deepStrictEqual([big, asked], [{ got: 'whole', n: 3e6, starts: 1 }, [0, 9e5, 18e5, 27e5]], 'with no length stated, a dropped download goes on from where it was'); await b.close(); srv.close();
  }

  // ---- links and the welcome card, on a first visit
  for (const [hash, card] of [['', true], ['#person=P084161', false], ['#org=O0427', false], ['#data', false]]) { const t = await start({ day: 'held', opening: true, query: '', hash }); assert.strictEqual(await t.page.evaluate(() => App.intro.isOpen()), card, `the card on ${hash || 'the bare address'}`); await t.stop(); }
  { const t = await start({ day: 'held', opening: true, query: '?run=v2-2020-01-01&intro=1' }); assert.ok(await t.page.waitForFunction(() => App.runId).then(() => t.page.evaluate(() => !document.getElementById('intro-hh').hidden)), 'a link to a day that isn’t there opens September 1, with its story'); await t.stop(); }

  // ---- "Follow their day" after the download gave up, and let go of when the card closes
  {
    const t = await start({ day: 'fail', opening: true, query: '?intro=1' }), { page } = t; await page.waitForFunction(() => !document.getElementById('intro-retry').hidden, null, { timeout: 60000 });
    await t.ctx.unroute('**/*.zip*'); await page.click('#intro-follow'); // the server is back
    await page.waitForFunction(() => window.H && H.realLoaded, null, { timeout: 90000 }).catch(() => assert.fail('pressing it starts the download again')); await t.stop();
  }
  {
    const t = await start({ day: 'held', opening: true, query: '?intro=1' }), { page } = t; await page.click('#intro-follow'); assert.match(await page.innerText('#intro-follow'), /Loading/); await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    assert.strictEqual(await page.evaluate(() => [App.intro.want, document.getElementById('intro-follow').textContent].join('|')), '|Follow their day', 'closing the card lets go of the wish'); await t.stop();
  }

  // ---- the day menu
  const t = await start({ day: true, opening: true, width: 1000, height: 700 }), { page } = t, V = () => page.evaluate(() => document.getElementById('runpick').value);
  await page.click('#menu-btn'); await page.focus('#runpick'); const open = await V(); await page.evaluate(() => { const s = document.getElementById('runpick'); s.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); s.selectedIndex++; s.dispatchEvent(new Event('change', { bubbles: true })); });
  const hint = await page.evaluate(() => { const h = [...document.querySelectorAll('span[role=status]')].find((e) => /press Enter to open/.test(e.textContent)); const r = h.getBoundingClientRect(); return [r.left >= 0, r.right <= innerWidth, h.offsetHeight < 60]; }); assert.deepStrictEqual(hint, [true, true, true], 'the line about Enter fits the window');
  await page.keyboard.press('Escape'); assert.strictEqual(await V(), open, 'Escape keeps the day');
  await page.evaluate(() => { const s = document.getElementById('runpick'); s.selectedIndex++; dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); assert.strictEqual(await V(), open, 'a page the browser kept shows its own day in the menu');
  const nav = page.waitForURL(/run=/, { timeout: 30000 }); await page.evaluate(() => { const s = document.getElementById('runpick'); s.dispatchEvent(new KeyboardEvent('keydown', { key: 'F4', bubbles: true })); s.selectedIndex++; s.dispatchEvent(new Event('change', { bubbles: true })); }); await nav; // chosen in the opened list: it opens
  assert.deepStrictEqual(t.log.errors, []); await t.stop(); console.log('shell-day: ok');
})().catch((e) => { console.error(e); process.exit(1); });
