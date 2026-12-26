// When trust breaks, and who repairs it (decision 5.17; Jason picked the ledger and the Trust filter, Dec 24). The published
// days don't have these records until the one rebuild, so this test makes a small day with the simulator's TRUST switch on
// (or takes MV_TRUST_ZIP, a zip of a run) and opens it in the city and the explorer. A published day must look as it did.
// MV_SHOTS=<dir> also saves screenshots at laptop and phone sizes.
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const { chromium, serve, open, waitDay, ROOT } = require('./helper.cjs');
const SHOTS = process.env.MV_SHOTS;
const DAY = 'data/runs/v2/medianville_2027-03-03.zip';
const PACK = [
  'import os, sys, zipfile',
  'd, z = sys.argv[1:]',
  'f = zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED)',
  'for n in ("records", "organizations", "households", "persons", "household_ledger"):',
  '    f.write(os.path.join(d, n + ".csv"), n + ".csv")',
  'f.close()',
].join('\n');

function trustZip() {
  if (process.env.MV_TRUST_ZIP) return process.env.MV_TRUST_ZIP;
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'mv-trust-')), zip = path.join(out, 'day.zip');
  execFileSync('python3', [path.join(ROOT, 'sim', 'simulate.py'), '--households', '4140', '--out', out, '--overrides', '', '--set', 'TRUST=true'], { stdio: 'ignore' });
  execFileSync('python3', ['-c', PACK, out, zip]);
  return zip;
}

(async () => {
  const zip = trustZip(), { srv, url } = await serve(), browser = await chromium.launch();
  const withDay = (page) => page.route('**/' + DAY, (rt) => rt.fulfill({ path: zip, contentType: 'application/zip' }));
  const cityReady = async (page) => { await withDay(page); await page.goto(url + '?intro=0'); await waitDay(page); await page.waitForFunction(() => App.Hash && App.Hash.ready, null, { timeout: 30000 }); };
  const sheet = async (page, id) => {
    await page.evaluate((i) => { App.setPlaying(false); App.seek(H.recById.get(i)._t + 0.01); App.select(i, null); }, id);
    await page.waitForFunction((i) => { const t = App.Sheet.stack[App.Sheet.stack.length - 1]; return t && t.id === i; }, id, { timeout: 15000 });
    await page.waitForTimeout(500);
    return page.textContent('#sheet-body');
  };
  try {
    // ---- the city
    const { page, log, ctx } = await open(url, browser, { webgl: false });
    await cityReady(page);
    const pick = await page.evaluate(() => {
      const T = MVTrust, first = {}; let lossKind = '';
      for (const r of H.records) {
        if (!/pay_came|_answered|scam_loss|theft_from|car_stolen|break_in|card_charge|scam_attempt_handled/.test(r.job_category) || !T.is(r)) continue;
        const k = T.kind(r);
        if (!first[k]) first[k] = r.record_id;
        if (k === 'scam_claim_answered' && r.outcome === 'partial') first.partial = r.record_id;
        if (k === 'scam_loss') lossKind = r._vk;
      }
      return { first, lossKind };
    });
    console.log(pick);
    const F = pick.first;

    let t = await sheet(page, F.pay_came_up_short);
    for (const w of ['Pay came up short', 'What it cost', 'Hours worked come to', 'Paid, before taxes', 'Missing', 'The paycheck', 'An estimate, and partial']) assert.ok(t.includes(w), `short pay says ${w}`);
    if (F.scam_loss) {
      assert.strictEqual(pick.lossKind, 'fail', 'a scam loss wears the failure mark');
      t = await sheet(page, F.scam_loss);
      for (const w of ['went to a scam', 'Lost', 'Came back', 'Nothing yet']) assert.ok(t.includes(w), `scam loss says ${w}`);
      assert.ok(!t.includes('Completed'), 'and is not called Completed');
    }
    t = await sheet(page, F.dispute_answered);
    for (const w of ['An answer', 'Lost, earlier', 'Came back']) assert.ok(t.includes(w), `an answer says ${w}`);
    // paid back in full says so: the city keeps the loss as a 32-bit float, which must not read as a cent short
    const short = await page.evaluate(() => H.records.filter((r) => MVTrust.is(r) && /^(dispute|scam_claim)_answered$/.test(MVTrust.kind(r)) && r.outcome === 'completed').map((r) => MVTrust.headline(r) + ' | ' + MVTrust.ledger(r, 0).map((x) => x[0]).join()).filter((h) => !/^All /.test(h) || /Not recovered/.test(h)));
    assert.deepStrictEqual(short, [], 'a full repayment is "All … came back"');
    if (F.scam_attempt_handled) { t = await sheet(page, F.scam_attempt_handled); assert.ok(t.includes('A scam was spotted') && t.includes('Nothing lost') && !t.includes('0.0 hr'), 'a spotted scam says so'); }
    const theft = F.car_stolen || F.theft_from_home;
    if (theft) {
      t = await sheet(page, theft); assert.ok(/gone/.test(t), 'a theft says what was gone');
      const terms = await page.$$eval('#sheet-body dt', (d) => d.map((x) => x.textContent));
      assert.ok(!terms.includes('From') && !terms.includes('To'), 'a theft names no other party');
    }
    // a linked record opens from the ledger
    await sheet(page, F.pay_came_up_short); await page.click('#sheet-body .tnext'); await page.waitForTimeout(400);
    assert.ok(/paycheck/i.test(await page.textContent('#sheet-body')), 'the paycheck opens');
    const fails = await page.evaluate(() => H.cum.fails[H.records.length]);
    if (SHOTS) for (const k of ['car_stolen', 'theft_from_home', 'pay_came_up_short', 'scam_loss', 'partial']) if (F[k]) { await sheet(page, F[k]); await page.screenshot({ path: `${SHOTS}/city-${k}.png` }); }
    assert.deepStrictEqual(log.errors.filter((e) => !/WebGL/.test(e)), [], 'city console clean'); await ctx.close();

    if (SHOTS) {
      const m = await open(url, browser, { webgl: false, width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      await cityReady(m.page);
      for (const k of ['theft_from_home', 'pay_came_up_short', 'partial']) if (F[k]) { await sheet(m.page, F[k]); await m.page.screenshot({ path: `${SHOTS}/city-${k}-390.png` }); }
      await m.ctx.close();
    }

    // ---- the explorer
    for (const w of [1440, 390]) {
      const small = w === 390;
      const e = await open(url, browser, { throttle: false, width: w, height: small ? 844 : 900, isMobile: small, hasTouch: small, deviceScaleFactor: small ? 2 : 1 });
      await withDay(e.page); await e.page.goto(url + 'explorer/');
      await e.page.waitForSelector('#view:not([hidden]) .rr', { timeout: 120000 });
      if (small) await e.page.click('#filters-btn');
      const labels = await e.page.$$eval('[data-fid="trust"] .lab', (x) => x.map((y) => y.firstChild.textContent.trim()));
      assert.deepStrictEqual(labels, ['Broke', 'Held', 'Repair']);
      if (SHOTS) await e.page.screenshot({ path: `${SHOTS}/explorer-filters-${w}.png` });
      await e.page.click('[data-fid="trust"] input[data-k="0"]'); await e.page.click('[data-fid="trust"] input[data-k="2"]');
      if (small) await e.page.click('#rail-close');
      const head = await e.page.$eval('.rhead', (h) => h.textContent);
      for (const c of ['Lost', 'Came back', 'How it ended']) assert.ok(head.includes(c), `the table has ${c}`);
      assert.ok((await e.page.$$('.rr.g-tru')).length > 10);
      assert.ok(await e.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing runs off the side');
      if (SHOTS) await e.page.screenshot({ path: `${SHOTS}/explorer-${w}.png` });
      await e.page.evaluate(() => document.querySelector('#clear').click());
      assert.ok(!(await e.page.$eval('.rhead', (h) => h.textContent)).includes('Came back'), 'cleared, the table is itself again');
      if (!small) {
        await e.page.click('input[data-f="fail"]');
        const n = +(await e.page.textContent('#toolbar .count')).replace(/\D/g, '');
        assert.strictEqual(n, fails, 'the city and the explorer count the same failures');
      }
      assert.deepStrictEqual(e.log.errors, [], 'explorer console clean'); await e.ctx.close();
    }

    // ---- v1's day never has these records: no filter
    const p = await open(url, browser, { throttle: false }); await p.page.goto(url + 'explorer/?run=v1-2027-03-03');
    await p.page.waitForSelector('#view:not([hidden]) .rr', { timeout: 120000 });
    assert.strictEqual((await p.page.$$('[data-fid="trust"]')).length, 0, 'no Trust filter on a day without the records');
    assert.deepStrictEqual(p.log.errors, [], 'console clean'); await p.ctx.close();
    console.log('trust: ok');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
