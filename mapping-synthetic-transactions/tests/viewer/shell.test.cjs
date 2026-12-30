// The app shell in wave 3a: the switch, the shared state and the address bar, selection through representative buildings,
// the hooks, district tabs and keys, one map control at a time. FullView and MapSheet are routed to small stubs
// (tests/viewer/stubs/), so this checks the shell on its own. Screenshots go to screenshots/wave3a/.
const assert = require('assert'), fs = require('fs'), path = require('path');
const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
const SHOTS = path.join(ROOT, 'screenshots', 'wave3a'); fs.mkdirSync(SHOTS, { recursive: true });
const stub = (f) => fs.readFileSync(path.join(__dirname, 'stubs', f), 'utf8');

async function fresh(browser, url, hash, opts) {
  const o = await open(url, browser, opts || {});
  await o.page.route('**/city/fullscale.js', (rt) => rt.fulfill({ body: stub('fullscale-stub.js'), contentType: 'application/javascript' }));
  await o.page.route('**/city/mapsheet.js', (rt) => rt.fulfill({ body: stub('mapsheet-stub.js'), contentType: 'application/javascript' }));
  await o.page.route(/fonts\.(googleapis|gstatic)\.com/, (rt) => rt.fulfill({ body: '', contentType: 'text/css' }));
  o.page.setDefaultTimeout(150000);
  await o.page.goto(url + '?intro=0' + (hash || ''));
  return o;
}
const noScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1 && document.body.scrollWidth <= window.innerWidth + 1);

(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    console.log('--', Math.round(process.uptime()), 's');
    // ---- a plain first load downloads nothing for Full scale; one map control; no horizontal scroll
    {
      const { page, log } = await fresh(browser, url);
      await waitDay(page);
      const heads = await page.evaluate(() => ({ pressed: [...document.querySelectorAll('#viewseg button')].map((b) => b.getAttribute('aria-pressed')), names: [...document.querySelectorAll('#viewseg button')].map((b) => b.getAttribute('aria-label')), ctl: document.querySelectorAll('#mapctl button').length }));
      assert.deepStrictEqual(heads.pressed, ['true', 'false'], 'the Miniature opens first');
      assert.ok(/stands for about 150 households/.test(heads.names[0]) && /every household in its own home/.test(heads.names[1]), 'the switch names say what each city is');
      assert.strictEqual(heads.ctl, 1, 'one map control');
      const bad = log.requests.filter((u) => /city\/fullscale\.js|county\.json|\/chunks\//.test(u));
      assert.deepStrictEqual(bad, [], 'a plain first load makes no request for Full scale');
      assert.ok(await noScroll(page), 'no horizontal scroll at 1440');
      assert.deepStrictEqual(log.errors, [], 'no page errors on a plain load');
      await page.context().close();
    }
    console.log('--', Math.round(process.uptime()), 's');
    // ---- view=map opens the Miniature with the sheet open and never loads Full scale
    {
      const { page, log } = await fresh(browser, url, '#view=map');
      await waitDay(page);
      await page.waitForFunction(() => window.__mapCalls && window.__mapCalls.open.length, null, { timeout: 150000 });
      const r = await page.evaluate(() => ({ view: App.S.view, open: App.S.mapOpen, mode: window.__mapCalls.open[0].mode }));
      assert.deepStrictEqual(r, { view: 'mini', open: true, mode: 'mini' }, 'view=map: the Miniature, map sheet open');
      assert.deepStrictEqual(log.requests.filter((u) => /fullscale\.js|county\.json/.test(u)), [], 'view=map never loads Full scale');
      assert.deepStrictEqual(log.errors, [], 'no page errors (view=map)');
      await page.context().close();
    }
    console.log('--', Math.round(process.uptime()), 's');
    // ---- the switch, the address bar, selection through representative buildings, hooks, tabs
    {
      const { page, log } = await fresh(browser, url);
      await waitDay(page);
      await page.evaluate(async () => { await MVPlan.loadAddresses(); App.setPlaying(false); App.seek(780); });
      // switch: Full scale loads now, focus stays on the switch, the live region says where we are
      await page.click('#v-full');
      await page.waitForFunction(() => window.__fullCalls && window.__fullCalls.loaded && App.S.view === 'full');
      await page.waitForFunction(() => /^Full scale\./.test(document.getElementById('live').textContent));
      const sw = await page.evaluate(() => ({ focus: document.activeElement.id, p: document.getElementById('v-full').getAttribute('aria-pressed'), live: document.getElementById('live').textContent, instant: window.__fullCalls.flyTo[0] && window.__fullCalls.flyTo[0].h, mounts: window.__mapCalls.mount.join(',') }));
      assert.strictEqual(sw.focus, 'v-full', 'focus stays on the switch'); assert.strictEqual(sw.p, 'true');
      assert.ok(/^Full scale\./.test(sw.live), 'the live region names the city: ' + sw.live);
      assert.strictEqual(sw.instant, 900, 'Miniature to Full scale aims at the same part of the city, at 900 m');
      assert.ok(/full$/.test(sw.mounts), 'the map control is mounted for Full scale');
      // place details, the camera, the minute: write the hash, reload it
      const place = await page.evaluate(() => {
        const S = App.S; let best = null;
        for (let i = S.idx - 1; i >= 0 && !best; i--) { const r = H.records[i]; if (r._vk !== 'purchase') continue; const e = MVPlan.recordEnds(r); const bi = e.place && MVPlan.buildingInfo(e.place); if (bi && bi.orgs.length) best = e.place; }
        return best;
      });
      assert.ok(place, 'found a place with records');
      await page.evaluate((b) => App.openPlace(b, null), place);
      await page.waitForFunction(() => /Place/.test(document.querySelector('#sheet-body .eyebrow')?.textContent || ''));
      await page.evaluate(() => { FullView.setCam({ x: 1234, z: -567, h: 700, heading: 1.2, pitch: 38 }); App.seek(790); App.setPlaying(false); });
      const hash = await page.evaluate(() => { App.writeHash(); return location.hash; });
      assert.ok(/view=full/.test(hash) && /place=/.test(hash) && /t=790/.test(hash) && /cam=1234,-567,700,1\.20,38(&|$)/.test(hash), 'hash carries view, place, t and cam: ' + hash);
      const sheetText = await page.evaluate(() => document.getElementById('sheet-body').innerText);
      assert.ok(/Today so far/.test(sheetText) && /Open in systems lens/.test(sheetText) && /Open in data explorer/.test(sheetText) && /Copy for AI/.test(sheetText), 'place details carry the counts and both link rows');
      await page.screenshot({ path: path.join(SHOTS, 'place-details-1440.png'), timeout: 150000 });
      await page.screenshot({ path: path.join(SHOTS, 'switch-header-1440.png'), clip: { x: 0, y: 0, width: 1440, height: 120 }, timeout: 150000 });
      const html = await page.evaluate(() => [...document.querySelectorAll('#sheet-body .closer .go b')].map((b) => b.textContent));
      assert.deepStrictEqual(html.slice(0, 2), ['Open in systems lens', 'Open in data explorer'], 'the two rows sit one above the other');
      // reload the written URL
      await page.context().close();
      const b2 = await fresh(browser, url, hash); const p2 = b2.page;
      await waitDay(p2);
      await p2.waitForFunction(() => window.__fullCalls && window.__fullCalls.loaded && App.Sheet.stack.length, null, { timeout: 150000 });
      const back = await p2.evaluate(() => ({ view: App.S.view, t: Math.floor(App.S.t), cam: FullView.getCam(), top: App.Sheet.stack[App.Sheet.stack.length - 1] }));
      assert.strictEqual(back.view, 'full'); assert.strictEqual(back.t, 790);
      assert.deepStrictEqual([back.cam.x, back.cam.z, back.cam.h, back.cam.heading, back.cam.pitch], [1234, -567, 700, 1.2, 38], 'camera restored');
      assert.strictEqual(back.top.type, 'place'); assert.strictEqual(back.top.b, place, 'place reopened');
      assert.ok((await p2.evaluate(() => App.S.place)) === place, 'S.place is set');
      // a record in the hash
      const rid = await p2.evaluate(() => { const r = H.records[Math.max(0, App.S.idx - 5)]; return r.record_id; });
      await p2.evaluate((id) => App.select(id, null), rid);
      const h2 = await p2.evaluate(() => { App.writeHash(); return location.hash; });
      assert.ok(h2.includes('record=' + rid), 'record in the hash: ' + h2);
      await p2.context().close();
      const b3 = await fresh(browser, url, h2); await waitDay(b3.page);
      await b3.page.waitForFunction(() => App.Sheet.stack.length && window.__fullCalls && window.__fullCalls.loaded, null, { timeout: 150000 });
      const rr = await b3.page.evaluate(() => ({ v: App.S.view, sel: App.S.selId, t: Math.floor(App.S.t) }));
      assert.strictEqual(rr.v, 'full'); assert.strictEqual(rr.sel, rid, 'record reopened'); assert.strictEqual(rr.t, 790);

      // selection through representative buildings: a household in Full scale, then the Miniature
      const pg = b3.page;
      const hh = await pg.evaluate(() => { for (const [id, e] of MVPlan.rep.party) { const p = H.party.get(id); if (p && p.type === 'household' && p.home && p.home.anchor && e.kind === 'home') return id; } });
      await pg.evaluate(() => { App.Sheet.close(true); const o = MiniView.ring; MiniView.ring = (a) => { window.__ring = a; return o.call(MiniView, a); }; });
      await pg.evaluate((id) => App.openHouseholdDay(id), hh);
      await pg.click('#v-mini');
      await pg.waitForFunction(() => App.S.view === 'mini' && window.__ring);
      const m = await pg.evaluate((id) => ({ ring: window.__ring, anchor: MVPlan.miniBuildingOf(H.party.get(id)).anchor, text: document.getElementById('sheet-body').innerText, n: MVPlan.miniBuildingOf(H.party.get(id)).reps.reduce((a, r) => a + MVPlan.rep.info.get(r).n, 0) }), hh);
      assert.deepStrictEqual(m.ring, m.anchor, 'the ring is at the representative building');
      assert.ok(new RegExp(`stands for ${m.n.toLocaleString('en-US')} households, including ${hh}`).test(m.text), 'details say "stands for N households, including ' + hh + '": ' + m.text.slice(0, 200));
      // flyToPlace in the Miniature aims at the representative building and rings it
      const fp = await pg.evaluate(async (b) => { window.__ring = null; await App.flyToPlace({ building: b }, { view: 'mini' }); await new Promise((r) => setTimeout(r, 1200)); const v3 = App.miniOfBuilding(b); return { cam: { x: App.cam.x, z: App.cam.z }, anchor: v3.anchor, ring: window.__ring, text: document.getElementById('sheet-body').innerText }; }, place);
      assert.ok(Math.hypot(fp.cam.x - fp.anchor[0], fp.cam.z - fp.anchor[2]) < 0.01, 'App.cam is on the representative building');
      assert.deepStrictEqual(fp.ring, fp.anchor, 'ring on the representative building');
      assert.ok(/stands for \d+ places?(, [\d,]+ of them)? in /.test(fp.text), 'place details in the Miniature say "stands for N places in …", or how many of them are there: ' + fp.text.slice(0, 200));
      // Miniature to Full scale: a v3 home stands for groups, tinted and listed
      const home = await pg.evaluate(() => { const h = H.households.find((x) => x.reps && x.reps.length); App.Sheet.close(true); App.Sheet.open({ type: 'party', id: h.id }, null); return h.id; });
      await pg.click('#v-full');
      await pg.waitForFunction(() => App.S.view === 'full' && App.Sheet.stack[0] && App.Sheet.stack[0].type === 'group');
      await pg.waitForFunction(() => /households?(, [\d,]+ of them)? in /.test(document.getElementById('sheet-body').innerText));
      const g = await pg.evaluate(() => ({ tint: window.__fullCalls.highlight.at(-1).tint.length, text: document.getElementById('sheet-body').innerText.slice(0, 120), rows: document.querySelectorAll('#sheet-body .hh-list button').length }));
      assert.ok(g.tint > 0, 'the group’s buildings are tinted'); assert.ok(g.rows > 0 && g.rows <= 20, 'the households are listed, paged');

      // district tabs and keys 1 to 6
      await pg.evaluate(() => { App.Sheet.close(true); document.getElementById('scene').focus(); });
      const tabs = await pg.evaluate(() => ({ role: document.getElementById('dtabs').getAttribute('role'), n: document.querySelectorAll('#dtabs [role=tab]').length, shown: !document.getElementById('dtabs').hidden }));
      assert.deepStrictEqual(tabs, { role: 'tablist', n: 6, shown: true });
      // a tab (or key) only flies: no details, no drawer (Jason, PR #150)
      await pg.keyboard.press('3');
      await pg.waitForFunction((c) => { const l = window.__fullCalls.flyTo.at(-1); return l && l.x === c[0] && l.z === c[1]; }, await pg.evaluate(() => MVPlan.districts.D3.centre));
      assert.strictEqual(await pg.evaluate(() => App.Sheet.stack.length), 0, 'key 3 flies to the Outer suburbs and opens nothing');
      // with a district's details open, they follow the tab
      await pg.evaluate(() => App.openDistrict('D3'));
      await pg.waitForFunction(() => App.Sheet.stack[0] && App.Sheet.stack[0].type === 'district' && App.Sheet.stack[0].d === 'D3');
      await page_shot(pg, 'district-details-1440.png');
      await pg.evaluate(() => document.getElementById('scene').focus()); await pg.keyboard.press('2');
      await pg.waitForFunction(() => { const t = App.Sheet.stack[App.Sheet.stack.length - 1]; return t && t.type === 'district' && t.d === 'D2'; });
      await pg.focus('#dtab-D1'); await pg.keyboard.press('End');
      assert.strictEqual(await pg.evaluate(() => document.activeElement.id), 'dtab-D6', 'End goes to the last tab');
      await pg.keyboard.press('ArrowRight'); assert.strictEqual(await pg.evaluate(() => document.activeElement.id), 'dtab-D1', 'arrows wrap');
      await pg.keyboard.press('Home'); assert.strictEqual(await pg.evaluate(() => document.activeElement.id), 'dtab-D1');
      assert.strictEqual(await pg.evaluate(() => document.querySelectorAll('#mapctl button').length), 1, 'one map control in Full scale');
      // the lens round trip returns to the same view, spot and sheet
      await pg.evaluate(() => { FullView.setCam({ x: 400, z: 500, h: 800, heading: 0 }); });
      await pg.click('#lens-btn'); await pg.waitForFunction(() => document.querySelector('#sheet-body .lb')); // in Full scale the lens opens beside the city (decision 4.15)
      await pg.evaluate(() => { FullView.setCam({ x: 400, z: 500, h: 800, heading: 0 }); });
      await pg.click('[data-lens-stack]'); await pg.waitForFunction(() => document.getElementById('lens').classList.contains('open')); // and the full stack from there
      await pg.evaluate(() => { FullView.setCam({ x: 9, z: 9, h: 9, heading: 0 }); });
      await pg.click('#lens-back');
      await pg.waitForFunction(() => { const c = FullView.getCam(); return c.x === 400; }, null, { timeout: 5000 });
      assert.strictEqual(await pg.evaluate(() => App.S.view), 'full', 'back to the same city');
      assert.ok(await noScroll(pg), 'no horizontal scroll at 1440 (Full scale)');
      assert.deepStrictEqual(b3.log.errors, [], 'no page errors: ' + b3.log.errors.join('|').slice(0, 400));
      await pg.context().close();
    }
    console.log('--', Math.round(process.uptime()), 's');
    // ---- 390 px: the switch over the city, the chip, the one map control at the top of the right-hand stack, place details
    {
      const { page, log } = await fresh(browser, url, '', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      await waitDay(page);
      await page.evaluate(async () => { await MVPlan.loadAddresses(); App.setPlaying(false); App.seek(780); });
      await page.click('#v-full'); await page.waitForFunction(() => window.__fullCalls && window.__fullCalls.loaded && App.S.view === 'full');
      await page.waitForTimeout(500); await page.screenshot({ path: path.join(SHOTS, 'switch-over-city-390.png'), timeout: 150000 });
      const st = await page.evaluate(() => ({ chip: !document.getElementById('dchipwrap').hidden, tabs: document.getElementById('dtabs').hidden, first: document.getElementById('scene-right').firstElementChild.id, ctl: document.querySelectorAll('#mapctl button').length, top: Math.round(document.getElementById('mapctl').getBoundingClientRect().top) }));
      assert.deepStrictEqual([st.chip, st.tabs, st.first, st.ctl], [true, true, 'mapctl', 1], 'phone: the chip, no tabs, the map control first in the stack');
      await page.click('#v-mini'); await page.waitForFunction(() => App.S.view === 'mini');
      const top2 = await page.evaluate(() => Math.round(document.getElementById('mapctl').getBoundingClientRect().top));
      assert.strictEqual(top2, st.top, 'the stack doesn’t jump between cities');
      await page.click('#v-full'); await page.waitForFunction(() => App.S.view === 'full');
      const b = await page.evaluate(() => { for (let i = App.S.idx - 1; i >= 0; i--) { const r = H.records[i]; if (r._vk !== 'purchase') continue; const e = MVPlan.recordEnds(r); const bi = e.place && MVPlan.buildingInfo(e.place); if (bi && bi.orgs.length) return e.place; } });
      await page.evaluate((x) => App.openPlace(x, null), b);
      await page.waitForFunction(() => /Place/.test(document.querySelector('#sheet-body .eyebrow')?.textContent || ''));
      const hidden = await page.evaluate(() => getComputedStyle(document.getElementById('mapctl')).display);
      assert.strictEqual(hidden, 'none', 'the map control hides while the sheet covers the city');
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(SHOTS, 'place-details-390.png'), timeout: 150000 });
      assert.ok(await noScroll(page), 'no horizontal scroll at 390');
      assert.deepStrictEqual(log.errors, [], 'no page errors at 390: ' + log.errors.join('|').slice(0, 300));
      await page.context().close();
    }
    console.log('shell: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });

async function page_shot(page, name) { await page.waitForTimeout(400); await page.screenshot({ path: path.join(SHOTS, name), timeout: 150000 }); }
