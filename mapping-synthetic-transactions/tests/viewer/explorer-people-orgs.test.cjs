// "See it in the city" for people and organizations (after #122). The viewer opens #person=<id> on that person's day (the
// household's day sheet kept to their records, paused on their last one) and #org=<id> on the organization's own sheet,
// paused at the end of its busiest hour with the camera on its building. Inside the Data overlay the explorer's links open them in place.
// MV_SHOTS=<dir> also saves screenshots at 1440 and 390 px.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
const SHOTS = process.env.MV_SHOTS;
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser); page.setDefaultTimeout(240000);
    await page.goto(url + '?intro=0'); await waitDay(page);
    await page.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 30000 });
    // a person who acts in an afternoon record, and an organization in Medianville that is paid in one
    const pick = await page.evaluate(async () => {
      await MVPlan.loadAddresses();
      const r = H.records.find((x) => x._t > 900 && /^P/.test(x.actor_person_id) && x.household_id);
      const o = H.records.find((x) => x._t > 600 && x._to.type === 'org' && !x._to.outside && !String(x._to.id).startsWith('ORG-') && (MVPlan.partySite(x._to.id) || {}).b);
      let lastP = 0, lastO = 0; const nH = new Array(24).fill(0), lastH = [];
      for (const q of H.records) { const pid = r.actor_person_id; if ((q.household_id === r.household_id || q._from === r._hh || q._to === r._hh) && [q.actor_person_id, q.beneficiary_person_id, q.from_party_id, q.to_party_id].includes(pid)) lastP = q._t; if (q._from === o._to || q._to === o._to) { const h = Math.floor(q._t / 60); nH[h]++; lastH[h] = q._t; } }
      let bh = 0; for (let h = 1; h < 24; h++) if (nH[h] > nH[bh]) bh = h; lastO = lastH[bh];
      return { person: r.actor_person_id, rec: r.record_id, hh: r.household_id, lastP, org: o._to.id, orgName: o._to.name, lastO };
    });
    console.log('pick', pick);
    const marker = await page.evaluate(() => (window.__noReload = 1));

    // the overlay: the person's sheet in the explorer, then their day in the city
    await page.click('#data-btn');
    const fh = await page.waitForSelector('#data-frame'); const frame = await fh.contentFrame();
    await frame.waitForFunction(() => document.querySelector('nav.tabs a[aria-current="page"]'), null, { timeout: 120000, polling: 500 });
    await frame.evaluate((id) => { location.hash = '#person-' + id; }, pick.person);
    const a = await frame.waitForSelector('#sheet-body a[data-city]', { timeout: 10000 });
    const href = await a.getAttribute('href');
    assert.ok(href.endsWith('#person=' + encodeURIComponent(pick.person)), 'the person links to #person=');
    assert.strictEqual((await a.textContent()).trim(), 'See their day in the city');
    await a.click();
    await page.waitForFunction(() => !App.Data.on, null, { timeout: 10000 });
    await page.waitForTimeout(500);
    const st = await page.evaluate(() => { const top = App.Sheet.stack[App.Sheet.stack.length - 1] || {}; return { type: top.type, id: top.id, person: top.person, t: App.S.t, playing: App.S.playing, hhDay: App.S.hhDay, title: document.getElementById('sheet-title').textContent, nr: window.__noReload }; });
    console.log('after person link', st);
    assert.strictEqual(st.nr, marker, 'no reload');
    assert.strictEqual(st.type, 'hhday'); assert.strictEqual(st.id, pick.hh); assert.strictEqual(st.person, pick.person);
    assert.strictEqual(st.hhDay, pick.hh, "the household's paths are pinned");
    assert.ok(Math.abs(st.t - pick.lastP) < 1, 'paused on their last record'); assert.strictEqual(st.playing, false);
    assert.ok(/year-old|Baby/.test(st.title), 'titled like the explorer: ' + st.title);
    await page.evaluate(() => App.writeHash());
    assert.ok((await page.evaluate(() => location.hash)).includes('person=' + pick.person), 'the address keeps person=');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/person-1440.png` });
    // the relationship to the head, and the others under "Lives with"
    const pd = await page.evaluate(() => ({ dim: document.querySelector('#sheet-body p.dim').textContent, lw: [...document.querySelectorAll('#sheet-body h3')].some((h) => h.textContent === 'Lives with') }));
    console.log('person sheet', pd);
    assert.ok(/^(Head of household|Spouse|Partner|Child|Adult child|Grandchild|Child-in-law|Parent|Sibling|Other relative|Roommate|Resident) · /.test(pd.dim), 'the relationship leads the line');
    // the whole household from there ("Lives in …"), and back into the person from its "Who lives here"
    await page.click('#sheet-body [data-hhday]');
    assert.strictEqual(await page.evaluate(() => { const t = App.Sheet.stack[App.Sheet.stack.length - 1]; return t.type + ':' + (t.person || ''); }), 'hhday:', 'the whole household');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/household-who-1440.png` });
    await page.click(`#sheet-body .hh-list [data-person="${pick.person}"]`);
    assert.strictEqual(await page.evaluate(() => App.Sheet.stack[App.Sheet.stack.length - 1].person), pick.person, 'Who lives here opens the person');
    // from the city: a record's sheet names who did it, and the name opens their day
    await page.evaluate((id) => { App.Sheet.close(true); App.select(id); }, pick.rec);
    const who = await page.waitForSelector(`#sheet-body .kv button.who[data-person="${pick.person}"]`, { timeout: 20000 });
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/record-who-1440.png` });
    await who.click();
    assert.strictEqual(await page.evaluate(() => App.Sheet.stack[App.Sheet.stack.length - 1].person), pick.person, "the record's Who opens the person");

    // the organization, the same way
    await page.click('#data-btn');
    await page.waitForFunction(() => App.Data.on, null, { timeout: 5000 });
    await frame.evaluate((id) => { location.hash = '#org-' + id; }, pick.org);
    const b = await frame.waitForSelector('#sheet-body a[data-city]', { timeout: 10000 });
    assert.ok((await b.getAttribute('href')).endsWith('#org=' + encodeURIComponent(pick.org)), 'the organization links to #org=');
    await b.click();
    await page.waitForFunction(() => !App.Data.on, null, { timeout: 10000 });
    await page.waitForTimeout(1500);
    const st2 = await page.evaluate(() => { const top = App.Sheet.stack[App.Sheet.stack.length - 1] || {}; return { type: top.type, id: top.id, t: App.S.t, title: document.getElementById('sheet-title').textContent, nr: window.__noReload }; });
    console.log('after org link', st2);
    assert.strictEqual(st2.nr, marker, 'no reload');
    assert.strictEqual(st2.type, 'party'); assert.strictEqual(st2.id, pick.org); assert.strictEqual(st2.title, pick.orgName);
    assert.ok(Math.abs(st2.t - pick.lastO) < 1, 'paused at the end of its busiest hour');
    await page.evaluate(() => App.writeHash());
    assert.ok((await page.evaluate(() => location.hash)).includes('org=' + pick.org), 'the address keeps org=');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/org-mini-1440.png` });
    assert.deepStrictEqual(log.errors, [], 'no page errors');

    // standalone, Full scale and a phone: the org's link flies to its building; the person's link opens their day
    const { page: p2, log: log2 } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true }); p2.setDefaultTimeout(240000);
    await p2.goto(url + `?intro=0#view=full&org=${pick.org}`); await waitDay(p2);
    await p2.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 240000 });
    await p2.waitForTimeout(4000);
    const st3 = await p2.evaluate((id) => { const top = App.Sheet.stack[App.Sheet.stack.length - 1] || {}, s = MVPlan.partySite(id); return { view: App.S.view, type: top.type, id: top.id, site: s && [Math.round(s.x), Math.round(s.z)] }; }, pick.org);
    console.log('standalone org', st3);
    assert.strictEqual(st3.type, 'party'); assert.strictEqual(st3.id, pick.org);
    if (SHOTS) await p2.screenshot({ path: `${SHOTS}/org-full-390.png` });
    await p2.close();
    const { page: p3, log: log3 } = await open(url, browser, { width: 390, height: 844, isMobile: true, hasTouch: true }); p3.setDefaultTimeout(240000);
    await p3.goto(url + `?intro=0#person=${pick.person}`); await waitDay(p3);
    await p3.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 240000 });
    const st4 = await p3.evaluate(() => { const top = App.Sheet.stack[App.Sheet.stack.length - 1] || {}; return { type: top.type, person: top.person }; });
    console.log('standalone person', st4);
    assert.strictEqual(st4.person, pick.person);
    if (SHOTS) await p3.screenshot({ path: `${SHOTS}/person-390.png` });
    assert.deepStrictEqual(log2.errors.concat(log3.errors), [], 'no page errors (standalone)');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
