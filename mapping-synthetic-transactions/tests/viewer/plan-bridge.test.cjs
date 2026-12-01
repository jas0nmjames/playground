// The plan in the viewer: representative placement, the × landing rule, failure counts in the Miniature and on the plan.
const assert = require('assert');
const { chromium, serve, open, waitDay } = require('./helper.cjs');
(async () => {
  const { srv, url } = await serve(); const browser = await chromium.launch();
  try {
    const { page, log } = await open(url, browser);
    await page.goto(url + '?intro=0'); await waitDay(page);
    const r = await page.evaluate(async () => {
      await MVPlan.loadAddresses();
      App.setPlaying(false); App.seek(1439); const S = App.S;
      MVPlan.syncPins(S);
      let mini = 0; for (const q of S.pins.values()) mini += q.recs.length;
      const at = {}; let badX = 0;
      for (let i = 0; i < S.idx; i++) {
        const r = H.records[i]; if (r._vk !== 'fail') continue;
        at[r._at] = (at[r._at] || 0) + 1;
        const e = MVPlan.recordEnds(r), home = MVPlan.partyXZ(r._hh);
        if (r._at === 'home' && (e.b[0] !== home[0] || e.b[1] !== home[1])) badX++;
        if (r._at === 'place') { const s = MVPlan.partySite(r._atParty); if (s && !s.outside && (e.b[0] !== s.x || e.b[1] !== s.z)) badX++; }
      }
      // every household is drawn at the v3 building that shows its representative
      let wrong = 0, checked = 0;
      for (const [id, e] of MVPlan.rep.party) { const p = H.party.get(id); if (!p || p.type !== 'household') continue; checked++; if (!(p.home && p.home.reps.includes(e.rep))) wrong++; if (checked > 3000) break; }
      return { total: H.cum.fails[S.idx], mini, plan: MVPlan.failureTotal(), at, badX, wrong, checked };
    });
    console.log(JSON.stringify(r));
    assert.ok(r.total > 1000, 'the day has failures');
    assert.strictEqual(r.mini, r.total, 'every failure raises a flag in the Miniature');
    assert.strictEqual(r.plan, r.total, 'every failure has a flag on the plan');
    assert.strictEqual(r.badX, 0, 'a failure’s × lands at the place (in person) or at the home (no trip)');
    assert.ok(r.checked > 1000 && r.wrong === 0, 'households drawn at their representative’s building');
    assert.deepStrictEqual(log.errors, [], 'no page errors');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
