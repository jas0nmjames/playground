// Poor connections (decision 3.99): the card lets people in while the day downloads, a dropped or stalled download goes on from where it
// stopped, and three.js comes from the site itself. Its own server drops, stalls, ignores ranges or changes the file. SHOTS=<folder> for pictures.
const assert = require('assert'), http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { chromium, open, waitDay, ROOT } = require('./helper.cjs');
const SHOTS = process.env.SHOTS;
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.json': 'application/json', '.css': 'text/css', '.csv': 'text/csv', '.svg': 'image/svg+xml' };

// net: how the day's zip behaves. cut(n, from): how many bytes the nth request gets before its connection is cut (null = all of it)
function server(net) {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    const head = { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' };
    if (net.small && net.small(p)) { req.socket.destroy(); return; }
    if (!p.endsWith('.zip')) { res.writeHead(200, { ...head, 'Content-Length': fs.statSync(f).size }); fs.createReadStream(f).pipe(res); return; }
    const n = net.asked.length, m = /bytes=(\d+)-/.exec(req.headers.range || ''); net.asked.push(m ? +m[1] : 0);
    if (net.down) { req.socket.destroy(); return; }
    if (net.status) { res.writeHead(net.status); res.end(); return; }
    const all = fs.readFileSync(f), from = m && !net.noRange ? +m[1] : 0, body = all.subarray(from);
    res.writeHead(from ? 206 : 200, { ...head, 'Content-Length': body.length, ETag: net.etag ? net.etag(n) : '"day"', ...(from ? { 'Content-Range': `bytes ${from}-${all.length - 1}/${all.length}` } : {}) });
    const cut = net.cut ? net.cut(n, from) : null;
    if (cut == null) { res.end(body); return; }
    res.write(body.subarray(0, cut), () => { if (!net.stall) setTimeout(() => req.socket.destroy(), 300); }); // a stall keeps the connection open and says nothing more
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r({ srv, url: `http://127.0.0.1:${srv.address().port}/` })));
}

(async () => {
  const browser = await chromium.launch(), MB = 1e6, opens = [];
  const start = async (net) => { net.asked = []; const s = await server(net); opens.push(s.srv); return s.url; };
  const text = (page, id) => page.evaluate((i) => document.getElementById(i).textContent, id);

  // ---- the helper: every byte once and in order, however the connection behaves ----
  {
    const zip = '/data/medianville_2027-03-03.zip', whole = fs.readFileSync(path.join(ROOT, zip)), sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
    const read = async (net, o = {}) => {
      const url = await start(net), page = await (await browser.newContext()).newPage();
      await page.goto(url + 'data/runs/manifest.json'); await page.addScriptTag({ url: url + 'runs.js' });
      const got = await page.evaluate(async ({ zip, o }) => {
        let parts = [], starts = 0, waits = 0; let err = null;
        const ctl = new AbortController(); if (o.leave) setTimeout(() => ctl.abort(), o.leave);
        try { await MedianvilleRuns.readFile(zip, { start: () => { parts = []; starts++; }, chunk: (v) => parts.push(v.slice()), wait: () => waits++, quiet: o.quiet, signal: ctl.signal }); } catch (e) { err = e.message; }
        const b = new Uint8Array(await new Blob(parts).arrayBuffer()), h = err ? '' : [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('');
        return { err, starts, waits, h, n: b.length };
      }, { zip, o });
      await page.context().close(); return { ...got, asked: net.asked };
    };
    const good = sha(whole), cut2 = (n) => (n < 2 ? 3 * MB : null);
    const [plain, drop, noRange, changed, stalled, gone, left] = await Promise.all([
      read({}), read({ cut: cut2 }), read({ cut: cut2, noRange: true }), read({ cut: (n) => (n < 1 ? 3 * MB : null), etag: (n) => (n ? '"new"' : '"old"') }),
      read({ cut: (n) => (n < 1 ? 3 * MB : null), stall: true }, { quiet: 2 }), read({ status: 404 }), read({ cut: () => 1 * MB, stall: true }, { leave: 1500 })]);
    console.log(JSON.stringify({ plain, drop, noRange, changed, stalled, gone, left }, (k, v) => (k === 'h' ? v.slice(0, 8) : v)));
    for (const [k, r] of Object.entries({ plain, drop, noRange, changed, stalled })) assert.ok(r.h === good && !r.err, k + ': the file arrives whole');
    assert.deepStrictEqual([plain.asked, plain.starts, plain.waits], [[0], 1, 0], 'nothing extra on a good connection');
    assert.ok(drop.starts === 1 && drop.waits === 2 && drop.asked.length === 3 && drop.asked[1] > 0 && drop.asked[2] > drop.asked[1], 'each try starts at the byte the last one reached');
    assert.ok(noRange.starts === 1, 'a server that sends it all again: the bytes already here are passed over');
    assert.ok(changed.starts === 2, 'a file that changed in between begins again');
    assert.ok(stalled.starts === 1 && stalled.asked[1] > 0, 'a connection that goes quiet is dropped and picked up');
    assert.ok(/404/.test(gone.err) && gone.asked.length === 1, 'a file that is not there fails at once');
    assert.ok(left.err && left.asked.length === 1, 'leaving the page ends it');
  }

  // ---- the page: in while it loads, then the day lands after a drop ----
  for (const [w, h, mob] of [[1440, 900, false], [390, 780, true]]) {
    const net = { cut: (n) => (n === 0 ? 5 * MB : n === 1 ? 4 * MB : null), stall: false }; let hold = true;
    const cut = net.cut; net.cut = (n) => (n === 0 ? cut(0) : hold ? 0 : cut(n));
    const url = await start(net), { page, log } = await open(url, browser, { width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: SHOTS ? 2 : 1, throttle: false });
    const cdn = []; page.on('request', (r) => { if (/jsdelivr/.test(r.url())) cdn.push(r.url()); });
    await page.goto(url); await page.waitForFunction(() => !document.getElementById('intro').hidden, null, { timeout: 60000 });
    assert.strictEqual(await text(page, 'intro-go'), 'Enter the city', 'the button lets people in from the start');
    await page.waitForFunction(() => /connection dropped.*\d\.\d of 21\.6 MB/i.test(document.getElementById('intro-load-l').textContent), null, { timeout: 60000 });
    const box = () => page.evaluate(() => { const c = document.querySelector('.intro-card'), b = document.getElementById('intro-follow').getBoundingClientRect(), g = document.getElementById('intro-go').getBoundingClientRect(); return { follow: Math.round(b.top + c.scrollTop), go: g.bottom <= innerHeight, wide: c.scrollWidth > c.clientWidth }; });
    const b0 = await box(); assert.ok(b0.go && !b0.wide, 'the button is on screen, nothing cut off');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/card-${w}.png` });
    await page.evaluate(() => document.getElementById('intro-go').click());
    assert.ok(await page.evaluate(() => document.getElementById('intro').hidden && !H.realLoaded), 'inside, with the sample day');
    const where = mob ? 'sub-load' : 'datachip';
    assert.ok(await page.evaluate((i) => document.getElementById(i).getBoundingClientRect().height > 0, where), 'the header shows it');
    assert.match(await text(page, where), mob ? /Sample day · (reconnecting|loading the full day), \d\.\d of 21\.6 MB/ : /(Reconnecting ·|Loading) \d\.\d of 21\.6 MB/);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/city-${w}.png` });
    await page.evaluate(() => App.intro.open(null)); hold = false; await waitDay(page);
    assert.strictEqual(await text(page, 'intro-load-l'), 'The full day is in.');
    const b1 = await box(); assert.strictEqual(b1.follow, b0.follow, 'nothing moved on the card as the words changed');
    const d = await page.evaluate(() => ({ n: H.records.length, sample: document.body.classList.contains('sample'), retry: document.getElementById('day-retry').hidden, chip: document.getElementById('datachip').textContent }));
    console.log(w, JSON.stringify({ ...d, asked: net.asked })); assert.ok(d.n > 200000 && !d.sample && d.retry && /records in the day/.test(d.chip), 'the whole day is in');
    await page.evaluate(() => { document.getElementById('intro-go').click(); App.intro.open(null); });
    assert.ok(await page.evaluate(() => document.getElementById('intro-load').hidden), 'the line is gone the next time the card opens');
    assert.deepStrictEqual(cdn, [], 'three.js comes from the site'); assert.deepStrictEqual(log.errors.filter((e) => !/Failed to load resource|ERR_/.test(e)), [], 'no page errors');
    await page.context().close();
  }

  // ---- the card is up before any of the page's scripts are in, and what is pressed on it then is done once it can be ----
  for (const press of ['go', 'follow', 'lens']) {
    const url = await start({}), { page, log } = await open(url, browser, { width: 390, height: 780, isMobile: true, hasTouch: true, throttle: false });
    let letGo; const held = new Promise((r) => (letGo = r)); await page.route(/city\/day-look\.js/, async (rt) => { await held; await rt.fallback(); });
    await page.goto(url, { waitUntil: 'commit' }); await page.waitForFunction(() => document.getElementById('intro') && !document.getElementById('intro').hidden, null, { timeout: 30000 });
    const early = await page.evaluate(() => ({ app: !!window.App, key: document.getElementById('intro-key').innerHTML, marks: [...document.querySelectorAll('.intro-story [data-key]')].map((i) => i.innerHTML).join(), inert: document.querySelector('header.top').inert, focus: document.activeElement.id, wide: document.documentElement.scrollWidth, go: document.getElementById('intro-go').getBoundingClientRect().toJSON() }));
    assert.ok(!early.app && early.inert && early.focus === 'intro-h', 'the card is up, and in focus, before the first script of the city');
    assert.ok(early.wide === 390 && early.go.left >= 0 && early.go.right <= 390 && early.go.bottom <= 780, 'and on screen: ' + JSON.stringify([early.wide, early.go]));
    if (SHOTS && press === 'go') await page.screenshot({ path: `${SHOTS}/card-first.png` });
    await page.click('#intro-' + press);
    const now = await page.evaluate(() => ({ open: !document.getElementById('intro').hidden, follow: document.getElementById('intro-follow').textContent, lens: document.getElementById('intro-lens').textContent, inert: document.querySelector('header.top').inert }));
    if (press === 'go') assert.ok(!now.open && !now.inert, 'Enter the city works at once');
    else assert.ok(now.open && (press === 'follow' ? now.follow === 'Loading their day…' : now.lens === 'Opening the Systems lens…'), 'the button says it has been pressed');
    letGo(); await page.waitForFunction(() => window.App && App.intro && document.readyState === 'complete', null, { timeout: 60000 });
    const late = await page.evaluate(() => ({ key: document.getElementById('intro-key').innerHTML, marks: [...document.querySelectorAll('.intro-story [data-key]')].map((i) => i.innerHTML).join() }));
    assert.deepStrictEqual(late, { key: early.key, marks: early.marks }, "the page's own copy of the key is the key the scripts draw");
    if (press === 'go') assert.ok(await page.evaluate(() => document.getElementById('intro').hidden), 'and the card stays closed');
    if (press === 'follow') { await page.waitForFunction(() => App.S.hhDay === 'H34597' && document.getElementById('intro').hidden, null, { timeout: 240000 }); }
    if (press === 'lens') { await page.waitForFunction(() => App.Lens.on && document.getElementById('intro').hidden, null, { timeout: 60000 }); }
    assert.deepStrictEqual(log.errors, [], 'no page errors'); console.log('early', press); await page.context().close();
  }

  // ---- gives up, says so, and "Try again" goes on from there; a missing list of days is an error, not another day; then the data explorer ----
  const quick = (page) => page.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, ms >= 1000 && ms <= 15000 && /removeEventListener\('online'/.test(String(f)) ? 30 : ms, ...a); }); // the waits between tries, shortened
  for (const which of ['city', 'explorer']) {
    const net = { cut: (n) => (n === 0 ? 5 * MB : null) }, url = await start(net), { page } = await open(url, browser, { width: 390, height: 780, throttle: false }); await quick(page);
    await page.goto(url + (which === 'city' ? '?intro=1' : 'explorer/')); await page.waitForFunction((c) => (c ? window.App && /MB/.test(document.getElementById('sub-load').textContent) : /MB/.test(document.getElementById('load-sub').textContent)), which === 'city', { timeout: 60000 });
    net.down = true; const id = which === 'city' ? 'day-retry' : 'retry';
    await page.waitForFunction((i) => !document.getElementById(i).hidden, id, { timeout: 60000 });
    if (which === 'city') { assert.match(await text(page, 'datachip'), /didn’t load/); assert.ok(await page.evaluate(() => !document.getElementById('intro-retry').hidden), 'the card offers it too'); }
    if (SHOTS) { await page.screenshot({ path: `${SHOTS}/failed-${which}.png` }); if (which === 'city') { await page.evaluate(() => document.getElementById('intro-go').click()); await page.screenshot({ path: `${SHOTS}/failed-in-city.png` }); } }
    let tries = net.asked.length; await page.waitForTimeout(1500); assert.ok(tries >= 7 && tries <= 14 && net.asked.length === tries, 'it stops asking: ' + tries); // Chromium may send one try twice when a kept-open connection was reset
    net.down = false;
    await page.evaluate((i) => document.getElementById(i).click(), id);
    await page.waitForFunction((c) => (c ? window.H && H.realLoaded : window.HX && HX.D), which === 'city', { timeout: 240000 });
    assert.ok(net.asked[tries] > 1 * MB, which + ': goes on from where it stopped'); await page.context().close();
  }
  {
    const net = { small: (p) => p === '/data/runs/manifest.json' }, url = await start(net), { page } = await open(url, browser, { width: 1440, height: 900, throttle: false }); await quick(page);
    await page.goto(url + '?intro=0'); await page.waitForFunction(() => window.App && !document.getElementById('day-retry').hidden, null, { timeout: 60000 });
    assert.deepStrictEqual(net.asked, [], 'no other day is opened in its place'); await page.context().close();
  }
  await browser.close(); opens.forEach((s) => { s.closeAllConnections(); s.close(); }); console.log('slow-day: ok');
})().catch((e) => { console.error(e); process.exit(1); });
