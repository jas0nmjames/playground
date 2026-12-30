// The shareable page, one-day/: both families' moments, incomes and checking balances against the published day, the link that opens at the
// two mortgages, Back, Next, the arrow keys and a swipe, the way into the city, the page without its script, and that nothing is cut off.
const path = require('path'), { execFileSync } = require('child_process');
const { chromium, serve, open, ROOT } = require('./helper.cjs');
const PY = `
import sys, zipfile, csv, io, json
z = zipfile.ZipFile(sys.argv[1]); want = sys.argv[2].split(','); base = [x for x in z.namelist() if x.endswith('/records.csv')][0]
rd = lambda f: csv.DictReader(io.TextIOWrapper(z.open(base.replace('records.csv', f)), 'utf-8'))
kids = {p['household_id'] for p in rd('persons.csv') if int(p['age']) < 18}
hh = {h['household_id']: h for h in rd('households.csv')}; kids = {k for k in kids if not hh[k]['household_type'].startswith('group')}
n = 0; bad = set(); recs = []
for x in rd('records.csv'):
    n += 1
    if x['household_id'] in kids and (x['outcome'] in ('declined', 'partial', 'abandoned') or x['record_type'] == 'failed_attempt'): bad.add(x['household_id'])
    if x['household_id'] in want: recs.append(x)
inc = sorted(float(hh[k]['annual_income']) for k in kids)
print(json.dumps({'all': n, 'recs': recs, 'share': len(bad) / len(kids), 'median': inc[len(inc) // 2], 'income': {h: hh[h]['annual_income'] for h in want}, 'size': {h: hh[h]['size'] for h in want},
  'checking': {l['household_id']: l['open_checking'] for l in rd('household_ledger.csv') if l['household_id'] in want}}))`;
(async () => {
  const fails = [], ok = (good, what, got) => { console.log(`${good ? 'ok  ' : 'FAIL'} ${what}${good || got === undefined ? '' : ' ' + JSON.stringify(got)}`); if (!good) fails.push(what); };
  const { srv, url } = await serve({ opening: true }), browser = await chromium.launch(), at = url + 'one-day/';
  ok((() => { try { execFileSync('python3', [path.join(ROOT, 'tools/one_day.py'), '--check'], { stdio: 'pipe' }); return true; } catch (e) { return false; } })(), 'the page is what tools/one_day.py writes');
  const { page, log, ctx } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(at);
  const halves = await page.$$eval('.half[data-rec]', (l) => l.map((e) => ({ ...e.dataset, says: e.querySelector('h2').textContent, time: e.querySelector('time').textContent, who: e.querySelector('.who').textContent, p: e.querySelector('.rec p').textContent, step: e.parentNode.dataset.at })));
  const run = await page.$eval('#day', (e) => e.dataset.run), end = await page.$eval('.end', (e) => e.textContent), man = require(path.join(ROOT, 'data/runs/manifest.json'));
  ok(man.opens === run, 'the page follows the day the city opens on', [run, man.opens]);
  const fam = [...new Set(halves.map((h) => h.hh))], day = JSON.parse(execFileSync('python3', ['-c', PY, path.join(ROOT, man.runs.find((r) => r.id === run).path), fam.join()], { maxBuffer: 1 << 26 }).toString());
  const by = new Map(day.recs.map((r) => [r.record_id, r])), wrong = [], usd = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  for (const s of halves) { const l = s.rec.split(' ').map((id) => by.get(id)); if (l.some((r) => !r || r.household_id !== s.hh || r.timestamp_local.slice(11, 16) !== s.t || r.amount_gross !== s.amt || r.outcome !== s.out)) { wrong.push(s.rec); continue; }
    const [h, m] = s.t.split(':'); if (s.says !== usd(l.reduce((a, r) => a + +r.amount_gross, 0)) || s.time !== `${h % 12 || 12}:${m} ${h < 12 ? 'a.m.' : 'p.m.'}`) wrong.push(s.says + ' ' + s.time); }
  ok(halves.length === 12 && fam.length === 2 && !wrong.length, 'six moments for each family, each with the time, amount and outcome in the data', wrong);
  const due = halves.filter((h) => h.step === 'mortgages');
  ok(halves.every((h) => h.who.includes('$' + (+day.income[h.hh]).toLocaleString('en-US'))) && due.every((h) => h.p.includes(usd(+day.checking[h.hh]))), 'the incomes and checking balances match the day', [day.income, day.checking]);
  ok(due[0].out === 'completed' && due[1].out === 'abandoned' && Object.values(day.income).every((i) => Math.abs(i / day.median - 1) < .05) && Object.values(day.size).every((n) => n === '4'), 'one mortgage is paid and one is not, and both incomes are within 5% of the median for families with children', day.median);
  ok(end.includes(day.all.toLocaleString('en-US')) && /one in four/.test(end) && day.share > .22 && day.share < .28, 'the city’s count and the one in four match the day', day.share);
  const now = (p) => p.$eval('.step.now', (e) => e.dataset.at), order = await page.$$eval('.step', (l) => l.map((e) => e.dataset.at));
  ok(await now(page) === order[0] && await page.isHidden('.back') && await page.isHidden('.start'), 'the plain address starts before dawn');
  // each half's label and card clear of each other and inside their half, and nothing past the edges or under the buttons
  const fits = (p) => p.evaluate(() => { const box = (e) => e.getBoundingClientRect(), n = box(document.querySelector('.controls')), s = document.querySelector('.step.now'), e = s.querySelector('.end'), inside = (a, b) => a.top >= b.top - .5 && a.bottom <= b.bottom + .5 && a.left >= b.left - .5 && a.right <= b.right + .5;
    return document.documentElement.scrollWidth <= innerWidth && n.bottom <= innerHeight + .5 && box(s).bottom <= n.top + .5 && (e ? inside(box(e), box(s)) : [...s.querySelectorAll('.half')].every((h) => { const w = box(h.querySelector('.who')), r = box(h.querySelector('.rec')); return inside(w, box(h)) && inside(r, box(h)) && w.bottom <= r.top; })); });
  const seen = [await now(page)], cut = []; if (!await fits(page)) cut.push(seen[0]);
  while (await page.isVisible('.next')) { await page.tap('.next'); seen.push(await now(page)); if (!await fits(page)) cut.push(seen[seen.length - 1]); }
  ok(seen.join() === order.join() && !cut.length, 'Next walks the day in order with nothing cut off on a phone', cut);
  ok((await page.$$eval('.go', (l) => l.map((a) => a.getAttribute('href')))).join() === fam.map((h) => '../#household=' + h).join(), 'the end leads to both families in the city');
  await page.goto('about:blank'); await page.goto(at + '?at=mortgages');
  ok(await now(page) === 'mortgages' && await page.isVisible('.start'), 'the shared link opens at the two mortgages');
  ok(await page.waitForFunction(() => [...document.querySelectorAll('.step.now img')].every((i) => i.complete && i.naturalWidth > 0)).then(() => true, () => false) && await page.$eval('.step img', (i) => !i.currentSrc), 'its pictures load first, and the earlier ones wait');
  const before = order[order.indexOf('mortgages') - 1];
  await page.tap('.back'); ok(await now(page) === before, 'Back goes to the moment before');
  const swipe = (dx) => page.evaluate((dx) => { const t = (x) => [new Touch({ identifier: 1, target: document.body, clientX: x, clientY: 300 })]; document.body.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: t(200), changedTouches: t(200) })); document.body.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: t(200 + dx) })); }, dx);
  await swipe(-90); ok(await now(page) === 'mortgages', 'a swipe turns the page'); await swipe(-20); ok(await now(page) === 'mortgages', 'a small slip of the finger does not');
  await page.tap('.start'); ok(await now(page) === order[0] && page.url() === at, 'Start of day goes to the first moment');
  ok(await page.$$eval('.btns button, .start, .go', (l) => l.every((b) => parseFloat(getComputedStyle(b).minHeight) >= 44)), 'every button is at least 44 px tall');
  for (const [w, h] of [[320, 568], [390, 660], [844, 390], [768, 1024], [1440, 900]]) { await page.setViewportSize({ width: w, height: h }); const bad = []; for (const a of order) { await page.evaluate((a) => { location.hash = a; }, a); await page.waitForFunction((a) => document.querySelector('.step.now').dataset.at === a, a); if (!await fits(page)) bad.push(a); } ok(!bad.length, `nothing cut off at ${w}×${h}`, bad); }
  await page.evaluate((a) => { location.hash = a; }, before); await page.waitForFunction((a) => document.querySelector('.step.now').dataset.at === a, before); await page.keyboard.press('ArrowRight'); const say = await page.textContent('#say'); ok(await now(page) === 'mortgages' && /is paid/.test(say) && /isn’t paid/.test(say), 'the arrow keys work and both sides are read out', say);
  ok(!log.errors.length, 'no errors', log.errors); await ctx.close();
  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }), q = await plain.newPage(); await q.goto(at);
  ok(await q.locator('.rec:visible').count() === 12 && await q.isVisible('.go') && await q.isHidden('.next'), 'without its script the whole day reads as a list'); await plain.close();
  await browser.close(); srv.close(); if (fails.length) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
