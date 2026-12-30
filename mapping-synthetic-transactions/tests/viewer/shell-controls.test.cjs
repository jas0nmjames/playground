// The controls over and under the city, pressed as a person does (a real mouse and real keys, decision 3.112): a choice in Flows, View settings or
// Sound stays chosen, one panel at a time is open, Escape closes the one just opened, and playback, the timeline and the drawer keep what was asked.
const assert = require('assert');
const { start } = require('./stubs/shell.cjs');
(async () => {
  const t = await start({ day: true, opening: true }), { page } = t, hid = (id) => page.evaluate((i) => document.getElementById(i).hidden, id), run = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms);
  await run(() => { App.setPlaying(false); App.seek(1200); });

  // ---- the three panels
  await page.click('#fl-btn'); await page.click('label[for="flm-money"]');
  assert.deepStrictEqual([await hid('fl-pop'), await run(() => H.flows.mode)], [false, 'money'], 'a click on Money in Flows chooses it and the panel stays');
  const flows = await run(() => { // the ribbons add up what the Money moved card counts
    let tile = 0; const F = H.flows; for (let i = 0; i < App.S.idx; i++) { const r = H.records[i], hh = r._hh, f = r._from, to = r._to; if (!hh || !f || !to) continue; const org = to.type === 'org' && !to.outside ? to : f.type === 'org' && !f.outside ? f : null; if (org && F.ix[hh.district] != null && F.ix[org.district] != null && hh.district !== org.district) tile += H.cum.money[i + 1] - H.cum.money[i]; }
    return [Math.round(F.money.reduce((a, b) => a + b, 0)), Math.round(tile)]; });
  assert.strictEqual(flows[0], flows[1], 'the ribbons’ money is the card’s');
  await page.click('#vs-btn'); assert.deepStrictEqual([await hid('fl-pop'), await hid('vs-pop')], [true, false], 'View settings takes the place of Flows');
  await page.click('label[for="b-off"]'); assert.deepStrictEqual([await hid('vs-pop'), await run(() => App.S.blur)], [false, 'off'], 'and Focus blur Off is chosen');
  await page.click('#vs-pop h2'); assert.strictEqual(await hid('vs-pop'), false, 'a click on its words leaves it open');
  await page.click('#snd-btn'); assert.deepStrictEqual([await hid('vs-pop'), await hid('snd-pop')], [true, false], 'Sound takes its place');
  await run(() => App.select('R0111260')); await wait(300);
  await page.click('#snd-btn'); if (await hid('snd-pop')) await page.click('#snd-btn');
  const n = await run(() => App.Sheet.stack.length); await page.keyboard.press('Escape');
  assert.deepStrictEqual([await hid('snd-pop'), await run(() => App.Sheet.stack.length), await run(() => document.activeElement.id)], [true, n, 'snd-btn'], 'Escape closes Sound, and nothing behind it');
  await run(() => App.Sheet.close(true));

  // ---- the volume at nothing is remembered
  await run(() => { const m = document.getElementById('snd-m'); m.value = 0; m.dispatchEvent(new Event('input')); }); assert.strictEqual(await run(() => JSON.parse(localStorage.getItem('medianville-sound-v1')).master), 0);

  // ---- the keyboard on the city's own buttons
  await run(() => { App.seek(720); App.setPlaying(true); }); await page.waitForFunction(() => App.S.flights.filter((F) => App.progress(F) >= 0 && App.progress(F) < 0.4 * F.stop).length > 2); await page.focus('#scene'); await page.keyboard.press(']'); await wait(200);
  const f0 = await run(() => ({ id: App.S.focusId, h: MiniView.angle().heading })); assert.ok(f0.id, 'a record is in focus');
  await page.focus('#turn-l'); await page.keyboard.press('Enter'); const f1 = await run(() => ({ n: App.Sheet.stack.length, h: MiniView.angle().heading, at: document.activeElement.id }));
  assert.ok(f1.n === 0 && f1.h !== f0.h && f1.at === 'turn-l', 'Enter on Turn turns the board, and opens no record');

  // ---- playback beside the lens
  await page.click('#lens-btn'); await page.waitForFunction(() => App.Lens.on); await page.click('#play'); await page.click('#play');
  await run(() => App.seek(632)); await wait(200); assert.match(await run(() => document.getElementById('lens-city-l').textContent), /paused at 10:32 a\.m\./, 'the lens says where the clock is');
  await run(() => { document.activeElement.blur(); }); await page.keyboard.press(' '); assert.strictEqual(await run(() => App.S.playing), false, 'Space does nothing to the city behind the lens');
  await page.click('#lens-back'); await wait(600); assert.strictEqual(await run(() => App.S.playing), false, 'paused by hand beside the lens, it stays paused');

  // ---- the timeline
  await page.focus('#tl'); await page.keyboard.press('End'); await wait(100);
  assert.deepStrictEqual(await run(() => [App.S.idx, document.getElementById('clock').textContent]), [await run(() => H.records.length), '11:59 p.m.'], 'its far end is the whole day');
  const bars = () => run(() => { const c = document.getElementById('hist'); return Math.round(c.width / devicePixelRatio) - Math.round(c.getBoundingClientRect().width); });
  await page.setViewportSize({ width: 1600, height: 900 }); await wait(300); assert.strictEqual(await bars(), 0, 'its bars are drawn again at the new width');

  // ---- what is read out: one record is one record, and a jump leaves no old figures
  const label = () => run(() => document.getElementById('scene').getAttribute('aria-label'));
  await run(() => { const r = H.records.find((q) => q._vk === 'fail'); App.seek(r._t + 0.001); }); await wait(200); assert.match(await label(), / 1 failure,/, 'one failure');
  await run(() => App.seek(1300)); await wait(200); await run(() => App.seek(30)); await wait(200);
  { const m = /at 12:30 a\.m\. ([\d,]+) records? so far.*: ([\d,]+) records? so far/.exec(await label()); assert.ok(m && +m[2].replace(/,/g, '') <= +m[1].replace(/,/g, ''), 'a district never has more records than the city: ' + await label()); }

  // ---- across 1280 px
  await run(() => { App.seek(700); App.select('R0111260'); }); await wait(300); await page.setViewportSize({ width: 900, height: 800 }); await wait(400);
  assert.ok(await run(() => document.getElementById('rail').classList.contains('open') && !document.getElementById('rail').inert), 'narrower, the open record stays in view');
  await page.setViewportSize({ width: 1440, height: 900 }); await wait(300); await run(() => App.Sheet.close(true)); await page.setViewportSize({ width: 900, height: 800 }); await wait(300);
  assert.ok(await run(() => !document.getElementById('rail').classList.contains('open')), 'and once it is closed the drawer doesn’t come back by itself');

  assert.deepStrictEqual(t.log.errors, []); await t.stop(); console.log('shell-controls: ok');
})().catch((e) => { console.error(e); process.exit(1); });
