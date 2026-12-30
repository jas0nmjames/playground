// Using the map sheet: a load that fails or lands late, what the pointer and the keys reach, where the focus goes, and what is drawn where.
// No 3D: the ordinary page with its map button, and only the "3D views off" page (MapSheet.enterPage) switched off.
const assert = require('assert'), fs = require('fs'), path = require('path'); const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(), browser = await chromium.launch();
  try {
    const { ctx, page, log } = await open(url, browser, { webgl: false }), wait = (ms) => page.waitForTimeout(ms); let net = 'down';
    await page.route('**/city/mapsheet.js*', (rt) => rt.fulfill({ body: fs.readFileSync(path.join(ROOT, 'city/mapsheet.js'), 'utf8') + '\n;MapSheet.enterPage = () => {};', contentType: 'application/javascript' }));
    await page.route('**/data/plan/v3/org_sites.csv', async (rt) => { if (net === 'down') return rt.abort(); if (net === 'slow') await wait(2500); rt.continue(); });
    await page.goto(url + '?intro=0'); await waitDay(page);
    await page.evaluate(() => { App.setPlaying(false); App.seek(720); const host = document.createElement('div'); host.id = 'ctl'; host.style.cssText = 'position:absolute;left:12px;top:70px;z-index:6'; document.getElementById('scene').appendChild(host); window.__b = MapSheet.mountControl('mini', host); window.__said = []; const s = App.say; App.say = (m) => { __said.push(m); s(m); }; });
    const box = () => page.evaluate(() => { const b = document.querySelector('.mv-load'); return b.hidden ? '' : b.textContent; }), drawn = () => page.waitForFunction(() => MapSheet.isOpen() && document.querySelector('.mv-load').hidden, null, { timeout: 60000 });
    const at = () => page.evaluate(() => { const a = document.activeElement; return a.className || a.id || a.tagName; });

    // ---- the load ----
    await page.evaluate(() => __b.click()); await page.waitForFunction(() => /could not load/.test(document.querySelector('.mv-load').textContent), null, { timeout: 60000 });
    net = 'slow'; await page.click('.mv-load button'); await wait(300); assert.strictEqual(await box(), 'Drawing the map…', 'Try again asks again');
    await page.evaluate(() => { __said.length = 0; MapSheet.close(); }); await wait(4000); assert.ok(!(await page.evaluate(() => __said)).some((m) => /opened/.test(m)), 'closed before it arrived: nothing says it opened');
    // Full scale was over Larkin, the Miniature is over Downtown: the map opens on Downtown, with no outline of the other camera
    await page.evaluate(() => { const fp = [[-500, 2000], [500, 2000], [500, 3000], [-500, 3000]]; MapSheet.updateControl({ district: 'D2', footprint: fp }); MapSheet.mountControl('mini', document.getElementById('ctl')); MapSheet.updateControl({ district: 'D1' }); document.querySelector('#ctl button').click(); });
    await drawn(); await wait(600); assert.strictEqual(await page.evaluate(() => { const v = MapSheet._view(); return MVPlan.districtAt(v.cx, v.cz); }), 'D1');

    // ---- the pointer finds only what is on the sheet ----
    await page.evaluate(() => App.seek(722)); await wait(1000); // after a jump in time the last minutes' records are over: end marks and flags, no paths
    const probe = await page.evaluate(() => {
      const v = MapSheet._view(), s = document.querySelector('.mv-surface'), root = document.getElementById('mv-sheet'), r = s.getBoundingClientRect(), c = document.querySelector('.mv-rec'), g = c.getContext('2d'), q = c.width / r.width, o = { blank: 0, blankHit: 0, ink: 0, inkHit: 0 };
      for (let y = 60; y < r.height - 60; y += 23) for (let x = 60; x < r.width - 60; x += 29) { const cx = r.left + x, cy = r.top + y, e = document.elementFromPoint(cx, cy); if (!e || e.closest('.mv-surface') !== s || MVPlan.county.landmarks.some((l) => Math.hypot((l.x - v.cx) * v.k + r.width / 2 - x, (l.z - v.cz) * v.k + r.height / 2 - y) < 16)) continue;
        const d = g.getImageData((x - 11) * q, (y - 11) * q, 22 * q, 22 * q).data; let ink = false; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) { ink = true; break; }
        s.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', pointerId: 1, clientX: cx, clientY: cy, bubbles: true })); const hit = root.classList.contains('mv-hit'); o[ink ? 'ink' : 'blank']++; if (hit) o[ink ? 'inkHit' : 'blankHit']++; if (hit && ink) o.at = [cx, cy]; }
      return o; });
    assert.ok(probe.blank > 200 && probe.blankHit < probe.blank * 0.05, 'where no path or mark is drawn, no record is found: ' + JSON.stringify(probe)); assert.ok(probe.inkHit > 20);
    // the record under a resting pointer ends: nothing stays picked out
    await page.mouse.move(...probe.at); assert.ok(await page.evaluate(() => document.getElementById('mv-sheet').classList.contains('mv-hit'))); await page.evaluate(() => App.seek(1000)); await wait(800);
    assert.ok(!(await page.evaluate(() => document.getElementById('mv-sheet').classList.contains('mv-hit'))), 'no hover is left behind'); await page.mouse.move(5, 5);

    // ---- the keys: ] steps through the records, and Enter on a button in the list is still that button's ----
    await page.evaluate(() => { App.seek(719.5); App.setPlaying(true); }); await wait(2500); await page.evaluate(() => { App.setPlaying(false); document.querySelector('.mv-surface').focus(); });
    await page.keyboard.press(']'); await wait(100); assert.ok(await page.evaluate(() => App.S.focusId), 'a record is stepped to'); await page.evaluate(() => document.querySelector('.mv-places button[data-k="l"]').focus());
    const place = await page.evaluate(() => document.activeElement.textContent); await page.keyboard.press('Enter'); await wait(300);
    const card = await page.evaluate(() => ({ title: (document.querySelector('.mv-card h3') || {}).textContent, sheets: App.Sheet.stack.length })); assert.ok(place.startsWith(card.title) && !card.sheets, `Enter opens the place it is on: ${place} gave ${JSON.stringify(card)}`);
    await page.keyboard.press('Escape'); assert.strictEqual(await page.evaluate(() => document.activeElement.textContent), place, 'and Escape hands the focus back to it');
    assert.ok(await page.evaluate(() => { const e = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }); let city = false; const see = () => { city = true; }; document.getElementById('scene').addEventListener('keydown', see); document.activeElement.dispatchEvent(e); document.getElementById('scene').removeEventListener('keydown', see); return !city && !e.defaultPrevented; }), 'the arrows scroll the list, not the city behind it');
    const names = await page.evaluate(() => [...document.querySelectorAll('.mv-pins button')].map((b) => b.textContent)); assert.ok(names.length > 0); assert.deepStrictEqual(names.filter((n) => /(\b[A-Z][\w ]+), \1:/.test(n)), [], 'no district said twice');

    // ---- the drawing: farm fields where the plan has them, and the right size on another screen ----
    await page.evaluate(() => MapSheet.fit()); await wait(600);
    const fields = await page.evaluate(() => { const v = MapSheet._view(), c = document.querySelector('.mv-base'), g = c.getContext('2d'), w = c.getBoundingClientRect().width, h = c.getBoundingClientRect().height, q = c.width / w, F = MVPlan.county.fields, inside = (x, z, mid) => F.some((f) => { const x0 = mid ? f.x - f.w / 2 : f.x, z0 = mid ? f.z - f.d / 2 : f.z; return x > x0 + 40 && x < x0 + f.w - 40 && z > z0 + 40 && z < z0 + f.d - 40; }), n = { on: [0, 0], off: [0, 0] };
      const green = (x, z) => { const d = g.getImageData(((x - v.cx) * v.k + w / 2) * q, ((z - v.cz) * v.k + h / 2) * q, 1, 1).data; return Math.abs(d[0] - 0xea) < 7 && d[2] < 0xe4; };
      for (const f of F) for (const [x, z] of [[f.x - f.w * 0.3, f.z - f.d * 0.3], [f.x + f.w * 0.7, f.z + f.d * 0.7]]) { const a = inside(x, z, true), b = inside(x, z, false); if (a === b) continue; const k = n[a ? 'on' : 'off']; k[1]++; if (green(x, z)) k[0]++; } return n; });
    assert.ok(fields.on[1] > 20 && fields.on[0] > fields.on[1] * 0.7 && fields.off[0] < fields.off[1] * 0.4, 'the fields are where the plan has them: ' + JSON.stringify(fields));
    await page.evaluate(() => MapSheet.close()); const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false }); await wait(400);
    await page.evaluate(() => MapSheet.open({ mode: 'mini', centre: [300, 900] })); await drawn(); await wait(600);
    const size = await page.evaluate(() => { const c = document.querySelector('.mv-base'); return [c.width / c.getBoundingClientRect().width, c.getContext('2d').getTransform().a]; }); assert.deepStrictEqual(size.map((x) => +x.toFixed(2)), [2, 2], 'opened on a sharper screen, the map keeps its size: ' + size);
    assert.deepStrictEqual(log.errors.filter((e) => !/WebGL|ERR_FAILED/.test(e)), []); console.log('mapsheet-use ok', JSON.stringify({ probe, fields }));
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
