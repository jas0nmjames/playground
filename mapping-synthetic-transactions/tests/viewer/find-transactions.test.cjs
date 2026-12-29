// Find a transaction, person or place (decision 3.76): the word index and people lookup on their own, then in the page over a real day.
const assert = require('assert');
const S = require('../../city/search.js');
// ---- the pure parts ----
const same = (...ws) => assert.strictEqual(new Set(ws.map(S.stem)).size, 1, ws.join(', ') + ' share a stem');
same('missed', 'missing', 'miss', 'misses'); same('nurse', 'nurses'); same('bus', 'buses'); same('library', 'libraries'); same('house', 'houses'); same('wait', 'waited', 'waiting');
assert.notStrictEqual(S.stem('nurse'), S.stem('nursery')); assert.notStrictEqual(S.stem('nurse'), S.stem('nursing'));
const ix = S.textIndex(); for (const t of ['Missed the bus: it never came.', 'Browsed at the library', 'Bittersweet Nursery bought soil', 'Nurse visit at home', 'The bus, on time']) ix.add(t); ix.done();
assert.deepStrictEqual(ix.find('who missed a bus?'), [0], 'small words and marks are ignored; every other word must match');
assert.deepStrictEqual(ix.find('bus'), [0, 4]); assert.deepStrictEqual(ix.find('nurse'), [3], 'a whole word stays that word');
assert.deepStrictEqual(ix.find('nurs'), [2, 3], 'half a word finds what it starts'); assert.deepStrictEqual(ix.find('the'), []); assert.deepStrictEqual(ix.find('bus zzz'), []);
const works = ['registered nurse', 'nursing assistant', 'teacher'];
assert.deepStrictEqual([...S.peopleQuery(works, 'nurses').works], [0]); assert.strictEqual(S.peopleQuery(works, '34 nurse').age, 34);
assert.strictEqual(S.peopleQuery(works, 'bus'), null); assert.strictEqual(S.peopleQuery(works, '34'), null, 'an age alone is not a search');
// everyday names for a job find what the records call it
const jobs = ['attorney', 'physician', 'police officer', 'paralegal', 'mail carrier'];
for (const [q, i] of [['lawyer', 0], ['lawyers', 0], ['lawy', 0], ['attorney', 0], ['doctor', 1], ['cop', 2], ['police', 2], ['mailman', 4]]) assert.deepStrictEqual([...S.peopleQuery(jobs, q).works], [i], q);
const law = S.textIndex(); for (const t of ['Legal aid consultation', 'Retainer at Reyes Law Office', 'Notarized a power of attorney', 'Pay as a physician']) law.add(t); law.done();
assert.deepStrictEqual(law.find('lawyer'), [0, 1], 'a lawyer is legal aid and law offices, not a power of attorney'); assert.deepStrictEqual(law.find('doctor'), [3]);
// everyday words for theft and short pay find the reasons; violent crime isn't in the records, and Find says so
for (const [q, ids] of [['crime', ['theft', 'scam_attempt']], ['burglaries', ['theft']], ['robbery', ['theft']], ['wage theft', ['short_pay']], ['unpaid wages', ['short_pay']], ['theft', []], ['unpaid', []], ['wage', []]]) assert.deepStrictEqual(S.whySay(q), ids, q);
assert.ok(S.violent('robbery') && S.violent('crimes') && !S.violent('burglary') && !S.violent('wage theft'));
// two words: side by side in one field first, then both in one field, and only then anywhere
const day = ['Bus ride to the bank\nFast food\nDeclined', 'Donation to Three Rivers Food Bank\nRecurring donation', 'The bank flagged the food order\nGrocery', 'Paying a friend back\nP2P transfer', 'Lunch bought\nFast food\nbank Declined'];
const two = S.textIndex(); for (const t of day) two.add(t); two.done(); const near = (q) => two.find(q, (i) => day[i]);
assert.deepStrictEqual(two.find('food bank'), [0, 1, 2, 4]); assert.deepStrictEqual(near('food bank'), [1], 'the phrase');
assert.deepStrictEqual(near('bank food'), [1, 2], 'no phrase: one field with both'); assert.deepStrictEqual(near('bus fast'), [0], 'neither: the words anywhere');
assert.deepStrictEqual(near('food ban'), [1], 'half a word still finds it'); assert.deepStrictEqual(near('bank'), [0, 1, 2, 4], 'one word is as before');
assert.deepStrictEqual(near('back pay'), [], 'back pay is a name: a friend paid back is not it');
const trip = ['Drove 39 miles there and back to pay the loan', 'Got back pay from the shop']; const three = S.textIndex(); for (const t of trip) three.add(t); three.done(); assert.deepStrictEqual(three.find('back pay', (i) => trip[i]), [1], 'nor is a trip back to pay');
assert.deepStrictEqual(S.idQuery('p012345'), { kind: 'person', name: 'P012345', ref: 'P012345' });

// ---- the page ----
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const shots = process.env.MV_SHOTS, only = process.env.MV_SIZE; // MV_SHOTS=<folder> saves screenshots; MV_SIZE=phone or desktop runs one size
async function pass(url, browser, size) {
  const { page, log } = await open(url, browser, size);
  await page.goto(url + '?intro=0#t=960'); await waitDay(page);
  await page.evaluate(() => { App.setPlaying(false); window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 1500); }); // software WebGL: few frames, so the page answers
  const type = (q) => page.evaluate((v) => { if (document.getElementById('find-pop').hidden) document.getElementById('find-btn').click(); const i = document.getElementById('find-in'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, q);
  const view = () => page.evaluate(() => ({ groups: [...document.querySelectorAll('#find-list [role=group]')].map((g) => g.getAttribute('aria-label')), opts: [...document.querySelectorAll('#find-list [role=option]')].map((o) => o.innerText.replace(/\s+/g, ' ')), note: document.getElementById('find-note').textContent, open: !document.getElementById('find-pop').hidden }));
  const click = (re) => page.evaluate((src) => { const o = [...document.querySelectorAll('#find-list [role=option]')].find((x) => new RegExp(src).test(x.innerText)); o.click(); }, re.source);
  const until = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 120000, polling: 200 });
  const shot = async (n) => { if (shots) await page.screenshot({ path: `${shots}/${size.width}-${n}.png` }); };
  // the button becomes the field, in the same place, and offers something to try; the close button brings the button back
  const box = (id) => page.evaluate((i) => { const r = document.getElementById(i).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width }; }, id);
  const b0 = await box('find-btn'); await page.evaluate(() => document.getElementById('find-btn').click());
  const p0 = await box('find-pop'); assert.ok(Math.abs(p0.x - b0.x) < 1 && Math.abs(p0.y - b0.y) < 1, 'the field opens where the button was'); assert.strictEqual((await box('find-btn')).w, 0, 'one search control at a time');
  assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'find-in');
  assert.deepStrictEqual((await view()).groups, ['Look for', 'Try searching for']); await shot('empty');
  await page.evaluate(() => document.getElementById('find-x').click()); assert.ok(!(await view()).open); assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'find-btn');
  const t0 = Date.now(); await type('missed bus');
  await until(() => document.querySelectorAll('#find-list .row').length > 0);
  console.log(size.width, 'day read in', Date.now() - t0, 'ms');
  let v = await view(); console.log(v.groups, v.opts.slice(0, 2)); await shot('missed-bus');
  assert.ok(/^Transactions, [\d,]+ in the whole day$/.test(v.groups[0])); assert.ok(v.opts.slice(0, 3).every((o) => /Missed/.test(o)), 'missed buses first');
  // what is listed is what a plain read of every record's words finds
  const count = await page.evaluate(() => { let n = 0; for (const r of H.records) { const t = H.searchText(r); if (/\bmiss(ed|ing|es)?\b/i.test(t) && /\bbus(es)?\b/i.test(t)) n++; } return n; });
  assert.strictEqual(+v.groups[0].replace(/\D/g, ''), count, 'the count is the number of matching transactions');
  // the list stays on screen, above the timeline
  assert.ok(await page.evaluate(() => { const p = document.getElementById('find-pop').getBoundingClientRect(), b = document.getElementById('findwrap').offsetParent.getBoundingClientRect(); return p.bottom <= b.bottom + 1 && p.right <= innerWidth; }), 'the results fit above the timeline');
  // "Show all" keeps Find open, newest first and then later today; "All results" goes back
  await click(/^Show all/); v = await view(); assert.ok(v.open, 'Show all keeps Find open'); assert.ok(/^‹ All results/.test(v.opts[0])); assert.ok(v.opts.length > 50); await shot('show-all');
  const n0 = v.opts.length; for (let k = 0; k < 20 && !(await view()).groups.some((g) => /^Later today/.test(g || '')); k++) await click(/^Show \d+ more/);
  v = await view(); assert.ok(v.opts.length > n0 && v.groups.some((g) => /^Later today/.test(g || '')), 'paging reaches the transactions still to come');
  // a later one moves the clock to it and opens it
  await page.evaluate(() => { const g = [...document.querySelectorAll('#find-list [role=group]')].find((x) => /^Later today/.test(x.getAttribute('aria-label') || '')); g.querySelector('[role=option]').click(); });
  await until(() => App.S.t > 960 && App.S.selId); assert.ok(!(await view()).open);
  assert.ok(await page.evaluate(() => /bus/i.test(H.searchText(H.recById.get(App.S.selId)))));
  // people by what they do, and all three kinds at once
  const search = async (q) => { await page.evaluate(() => { Array.from(document.querySelectorAll('#find-list li')).forEach((x) => x.remove()); }); await type(q); await until(() => document.querySelector('#find-list [role=option]') || /Nothing in this day/.test(document.getElementById('find-note').textContent)); return view(); };
  v = await search('nurse'); console.log(v.groups); await shot('nurse');
  assert.ok(/^People, /.test(v.groups[0]), 'a job typed in full comes before a place that only starts with it'); assert.ok(v.opts.some((o) => /-year-old .*nurse/.test(o))); assert.ok(!v.opts.some((o) => /-year-old nursing/.test(o)));
  await click(/-year-old .*nurse/);
  await until(() => App.Sheet.stack.length && App.Sheet.stack[App.Sheet.stack.length - 1].person);
  assert.ok(/nurse/.test(await page.evaluate(() => document.getElementById('sheet-title').textContent)), 'choosing a person opens their day'); await page.waitForTimeout(4000); await shot('person');
  v = await search('lawyer'); console.log(v.groups, v.opts.slice(0, 1)); await shot('lawyer');
  assert.ok(/^People, /.test(v.groups[0]) && /attorney/.test(v.opts[0]), 'a lawyer is an attorney in the records');
  v = await search('library'); console.log(v.groups); await shot('library'); assert.strictEqual(v.groups.length, 3, 'places, people and transactions');
  v = await search('crime'); console.log(v.groups, v.opts, v.note); await shot('crime'); assert.ok(v.opts.some((o) => /^Stolen/.test(o)), 'crime finds the thefts'); assert.ok(/Violent crime isn’t/.test(v.note), 'and says what is left out');
  v = await search('wage theft'); assert.ok(v.opts.some((o) => /^Pay came up short/.test(o)), 'wage theft finds short pay'); await shot('wage-theft');
  // two words stay together: no declined fast food for "food bank", and no friend paid back for "back pay" (none on this day)
  v = await search('food bank'); await click(/^Show all [\d,]+ transactions/); v = await view(); console.log(v.groups, v.opts.slice(1, 3)); await shot('food-bank');
  assert.ok(v.opts.slice(1).every((o) => /Food Bank|^Show /i.test(o)), 'food bank finds the food bank');
  v = await search('back pay'); console.log(v.groups, v.note); await shot('back-pay'); assert.ok(!v.groups.some((g) => /^Transactions/.test(g || '')), 'no payment app transfers for back pay');
  v = await search('zzzzqqq'); assert.ok(/Nothing in this day/.test(v.note)); assert.deepStrictEqual(v.groups, ['Try searching for'], 'nothing found offers something to try'); await shot('none');
  await click(/^missed bus/); await until(() => document.querySelector('#find-list .row')); assert.ok((await view()).open, 'a suggestion fills the field');
  assert.deepStrictEqual(log.errors, [], 'no page errors');
  await page.close();
}
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    if (only !== 'desktop') await pass(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
    if (only !== 'phone') await pass(url, browser, { width: 1440, height: 900 });
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
