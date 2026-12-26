// A district beside the others (decision 3.77): the reasons that stand out, checked against a plain count, and the way to the data explorer.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const shots = process.env.MV_SHOTS;
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.goto(url + '?intro=0#t=977'); await waitDay(page);
    await page.evaluate(() => { App.setPlaying(false); window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 1500); });
    const sheet = async (d, t) => {
      await page.evaluate(([k, m]) => { App.Sheet.closeAll && App.Sheet.closeAll(); App.seek(m); App.openDistrict(k); }, [d, t]);
      await page.waitForFunction((k) => document.getElementById('sheet-title') && document.getElementById('sheet-title').textContent === MVPlan.DNAME[k] && document.querySelector('.cmp-lead'), d, { timeout: 60000 });
      return page.evaluate(() => ({ lead: document.querySelector('.cmp-lead').textContent, rows: [...document.querySelectorAll('.cmp li')].map((l) => [l.querySelector('span').firstChild.textContent, parseInt(l.querySelector('small').textContent.replace(/,/g, ''), 10), l.querySelector('b').textContent]), href: document.querySelector('.closer a[href*="by-district"]').getAttribute('href'), sub: document.querySelector('.closer a[href*="by-district"] small').textContent, tiles: [...document.querySelectorAll('.mini-tiles .v')].map((v) => +v.textContent.replace(/,/g, '')) }));
    };
    for (const d of ['D1', 'D2', 'D3', 'D4', 'D5']) { const s = await sheet(d, 977); console.log(d, s.lead, JSON.stringify(s.rows)); }
    const s = await sheet('D6', 960); console.log('D6', s.lead, JSON.stringify(s.rows), s.href, s.sub);
    // a plain count from each record's own row
    const plain = await page.evaluate(() => { const o = { n: 0, f: 0, far: 0, N: 0, FAR: 0 }; for (const r of H.records) { if (r._i >= 0 && r._t > 960) break; const me = r._dc === 'D6'; o.N += !me; o.n += me; if (r._vk !== 'fail') continue; o.f += me; if (r.friction_tags.split(';').includes('distance')) me ? o.far++ : o.FAR++; } return o; });
    assert.strictEqual(s.tiles[2], plain.n, 'records so far'); assert.strictEqual(s.tiles[3], plain.f, 'failures');
    const far = s.rows.find((r) => r[0] === 'Too far'); assert.ok(far, 'distance stands out in the open country'); assert.strictEqual(far[1], plain.far);
    assert.strictEqual(far[2], `About ${Math.round((plain.far / plain.n) / (plain.FAR / plain.N))}× as common`);
    if (shots) { await page.waitForTimeout(3000); await page.evaluate(() => document.querySelector('.cmp-lead').scrollIntoView({ block: 'center' })); await page.screenshot({ path: shots + '/district.png' }); }
    // on another day, the sheet's links to the data explorer stay on that day
    assert.strictEqual(await page.evaluate(() => { const was = App.Data.href; App.Data.href = 'explorer/?embed=1&run=v2-2027-01-19'; App.Sheet.render(true); const h = [...document.querySelectorAll('#sheet-body a[href^="explorer/"]')].map((a) => a.getAttribute('href')); App.Data.href = was; return h.length > 1 && h.every((x) => /^explorer\/\?run=v2-2027-01-19(#|$)/.test(x)); }), true);
    // at the hour the site opens, no reason rests on a handful of records
    for (const d of ['D1', 'D2', 'D3', 'D4', 'D5', 'D6']) { const m = await sheet(d, 450); assert.ok(m.rows.every((r) => r[1] >= 10), d + ' at 7:30: ' + JSON.stringify(m.rows)); }
    // too early: nothing is claimed
    const e = await sheet('D6', 60); assert.ok(/Too early/.test(e.lead)); assert.strictEqual(e.rows.length, 0);
    assert.deepStrictEqual(log.errors, []); await page.close();
    // the link: records grouped by district over the same hours, with the same counts
    for (const [hash, note] of [[s.href, /The same hours the city had played/], ['explorer/#by-district-977', /The city was at 4:17 p\.m\.; this table goes by whole hours/]]) {
      const { page: x, log: l2 } = await open(url, browser, { width: 1280, height: 800 });
      await x.goto(url + hash); await x.waitForSelector('#results [data-g]', { timeout: 100000 });
      const t = await x.evaluate(() => ({ note: document.getElementById('fromcity').hidden ? '' : document.getElementById('fromcity').textContent, rows: [...document.querySelectorAll('#results [data-g]')].map((r) => r.innerText.split('\n').map((q) => q.trim()).filter(Boolean)) }));
      console.log(t.note); assert.ok(note.test(t.note), t.note); assert.strictEqual(t.rows.length, 6);
      const oc = t.rows.find((r) => r[0] === 'Open country'); assert.strictEqual(+oc[1].replace(/,/g, ''), plain.n, 'the table and the city agree');
      if (shots) await x.screenshot({ path: shots + '/table.png' });
      await x.selectOption('#gdim', 'hour'); assert.ok(await x.evaluate(() => { const s = document.querySelector('#t1'); s.value = '24'; s.dispatchEvent(new Event('change', { bubbles: true })); return document.getElementById('fromcity').hidden; }), 'the note goes once the table is changed');
      assert.deepStrictEqual(l2.errors, []); await x.close();
    }
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
