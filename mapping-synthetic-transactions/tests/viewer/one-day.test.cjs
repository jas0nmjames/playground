// The shareable page, one-day/: its moments, and the family's income and checking balance, against the published day they come from, the link that opens at the declined card,
// Back, Next, the arrow keys and a swipe, the way into the city, the page without its script, and that nothing is cut off on a phone or a computer.
const path = require('path'), { execFileSync } = require('child_process');
const { chromium, serve, open, ROOT } = require('./helper.cjs');
(async () => {
  const fails = [], c = { ok: (good, what, got) => { console.log(`${good ? 'ok  ' : 'FAIL'} ${what}${good || got === undefined ? '' : ' ' + JSON.stringify(got)}`); if (!good) fails.push(what); } }, { srv, url } = await serve({ opening: true }), browser = await chromium.launch(), at = url + 'one-day/';
  const { page, log, ctx } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(at); const steps = await page.$$eval('.step[data-rec]', (l) => l.map((e) => ({ ...e.dataset, says: e.querySelector('h2').textContent, time: e.querySelector('time').textContent })));
  const day = await page.$eval('#day', (e) => ({ ...e.dataset })), end = await page.$eval('.last .rec', (e) => e.textContent);
  const man = require(path.join(ROOT, 'data/runs/manifest.json')), run = man.runs.find((r) => r.id === day.run);
  c.ok(run && man.opens === day.run, 'the page follows the day the city opens on', [day.run, man.opens]);
  const rows = JSON.parse(execFileSync('python3', ['-c', 'import sys,zipfile,csv,io,json\nz=zipfile.ZipFile(sys.argv[1]);n=[x for x in z.namelist() if x.endswith("/records.csv")][0]\nr=list(csv.DictReader(io.TextIOWrapper(z.open(n),"utf-8")))\nt=lambda f,k:next(x[k] for x in csv.DictReader(io.TextIOWrapper(z.open(n.replace("records.csv",f)),"utf-8")) if x["household_id"]==sys.argv[2])\nprint(json.dumps({"income":t("households.csv","annual_income"),"checking":t("household_ledger.csv","open_checking"),"all":len(r),"hh":[x for x in r if x["household_id"]==sys.argv[2]]}))', path.join(ROOT, run.path), day.hh], { maxBuffer: 1 << 26 }).toString());
  const by = new Map(rows.hh.map((r) => [r.record_id, r])), wrong = [];
  for (const s of steps) { const l = s.rec.split(' ').map((id) => by.get(id)); if (l.some((r) => !r || r.timestamp_local.slice(11, 16) !== s.t || r.amount_gross !== s.amt || r.outcome !== s.out)) { wrong.push(s.rec); continue; }
    const sum = l.reduce((a, r) => a + +r.amount_gross, 0), [h, m] = s.t.split(':'); if (s.says !== (sum ? '$' + sum.toFixed(2) : 'No pay') || s.time !== `${h % 12 || 12}:${m} ${h < 12 ? 'a.m.' : 'p.m.'}`) wrong.push(s.says + ' ' + s.time); }
  c.ok(steps.length === +day.of && !wrong.length, 'every moment of the family’s day, each with the time, amount and outcome in the data', wrong);
  c.ok(rows.hh.length === +day.of && end.includes(`this family’s ${day.of} transactions`) && end.includes(rows.all.toLocaleString('en-US')), 'the counts at the end match the day', [rows.hh.length, rows.all]);
  const head = await page.textContent('header'), declined = await page.textContent('[data-at="card-declined"] p');
  c.ok(+rows.income === +day.income && +rows.checking === +day.checking && head.includes('$' + (+day.income).toLocaleString('en-US')) && declined.includes('$' + day.checking), 'the income and the checking balance match the day', [rows.income, rows.checking]);
  const now = (p) => p.$eval('.step.now', (e) => e.dataset.at), order = await page.$$eval('.step', (l) => l.map((e) => e.dataset.at));
  c.ok(await now(page) === 'coffee' && await page.isHidden('.back') && await page.isHidden('.start'), 'the plain address starts in the morning');
  // nothing off the screen, the card clear of the title and its button, and the words clear of Back and Next
  const fits = (p) => p.evaluate(() => { const box = (e) => e.getBoundingClientRect(), r = box(document.querySelector('.step.now .rec')), last = box([...document.querySelectorAll('.step.now .rec > *')].pop()), n = box(document.querySelector('.btns')); const clear = [...document.querySelectorAll('header > *')].every((e) => { const h = box(e), t = document.createRange(); t.selectNodeContents(e); const w = h.width ? t.getBoundingClientRect() : h; return !h.width || w.bottom <= r.top || w.right <= r.left; }); return clear && document.documentElement.scrollWidth <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && last.bottom <= n.top && n.bottom <= r.bottom; });
  const seen = [await now(page)], cut = []; if (!await fits(page)) cut.push(seen[0]);
  while (await page.isVisible('.next')) { await page.tap('.next'); seen.push(await now(page)); if (!await fits(page)) cut.push(seen[seen.length - 1]); }
  c.ok(seen.join() === order.join() && !cut.length, 'Next walks the day in order with nothing cut off on a phone', cut);
  c.ok(await page.$eval('.last .go', (a) => a.getAttribute('href')) === '../#household=' + day.hh, 'the end leads to the same family in the city');
  await page.goto('about:blank'); await page.goto(at + '?at=card-declined');
  c.ok(await now(page) === 'card-declined' && await page.isVisible('.start'), 'the shared link opens at the declined card');
  c.ok(await page.waitForFunction(() => { const i = document.querySelector('.step.now img'); return i.complete && i.naturalWidth > 0; }).then(() => true, () => false) && await page.$eval('[data-at="coffee"] img', (i) => !i.currentSrc), 'its picture loads first, and the earlier ones wait');
  await page.tap('.back'); c.ok(await now(page) === 'school-day', 'Back goes to the moment before');
  const swipe = (dx) => page.evaluate((dx) => { const t = (x) => [new Touch({ identifier: 1, target: document.body, clientX: x, clientY: 300 })]; document.body.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: t(200), changedTouches: t(200) })); document.body.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: t(200 + dx) })); }, dx);
  await swipe(-90); c.ok(await now(page) === 'card-declined', 'a swipe turns the page'); await swipe(-20); c.ok(await now(page) === 'card-declined', 'a small slip of the finger does not');
  await page.tap('.start'); c.ok(await now(page) === 'coffee' && page.url() === at, 'Start from the morning goes to the first moment');
  c.ok(await page.$$eval('.btns button, .start, .last .go', (l) => l.every((b) => parseFloat(getComputedStyle(b).minHeight) >= 44)), 'every button is at least 44 px tall');
  for (const [w, h] of [[320, 568], [844, 390], [768, 1024], [1440, 900]]) { await page.setViewportSize({ width: w, height: h }); const bad = []; for (const a of order) { await page.evaluate((a) => { location.hash = a; }, a); await page.waitForFunction((a) => document.querySelector('.step.now').dataset.at === a, a); if (!await fits(page)) bad.push(a); } c.ok(!bad.length, `nothing cut off at ${w}×${h}`, bad); }
  await page.evaluate(() => { location.hash = 'school-day'; }); await page.waitForFunction(() => document.querySelector('.step.now').dataset.at === 'school-day'); await page.keyboard.press('ArrowRight'); c.ok(await now(page) === 'card-declined' && /Card declined/.test(await page.textContent('#say')), 'the arrow keys work and the moment is read out');
  c.ok(!log.errors.length, 'no errors', log.errors); await ctx.close();
  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }), q = await plain.newPage(); await q.goto(at);
  c.ok(await q.locator('.step .rec').evaluateAll((l) => l.length) === steps.length + 1 && await q.isVisible('.last .go') && await q.isHidden('.next'), 'without its script the whole day reads as a list'); await plain.close();
  await browser.close(); srv.close(); if (fails.length) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
