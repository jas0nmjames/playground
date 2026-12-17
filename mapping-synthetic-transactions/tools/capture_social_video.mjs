#!/usr/bin/env node
/**
 * Medianville: the silent, square feature video for social posts, its thumbnail, captions, alt text and contact sheet.
 * Everything is written to social/out/ (git-ignored). The storyboard is social/storyboard.md.
 *
 *   node tools/capture_social_video.mjs              capture every shot, then compose (run from mapping-synthetic-transactions/)
 *   node tools/capture_social_video.mjs 05 09b       recapture just these shots (by id prefix), then compose
 *   node tools/capture_social_video.mjs --compose    compose again from the clips on disk (new text or pacing, no capture)
 *   node tools/capture_social_video.mjs --check      only check the figures the overlays state against the data
 *
 * Needs Node 22 or later, Google Chrome, ffmpeg and ffprobe (brew install ffmpeg), and internet access for three.js and
 * the fonts. It drives a headed Chrome through the driver in capture_readme_gifs.mjs, from a local server of this folder,
 * so it films the work as it is on disk. Leave the Chrome windows it opens alone while it runs.
 *
 * Each shot is recorded with Chrome's screencast, rebuilt to a constant 30 frames a second from the frame timestamps,
 * and saved as its own clip with one second of handle at each end (social/out/clips/), so pacing can change without
 * recapturing. A shot's `seconds` and its captions' times are what the video uses; the handles are what's left over.
 *
 * Drawn or changed for the camera only, never on the site: the cursor and click ring; outlines on the household rows;
 * the day menu (Chrome doesn't capture a <select>'s native menu); larger type on llms.txt, which is plain text; and a
 * stand-in for the clipboard, so that "Copy for AI" shows its confirmation without overwriting the clipboard of
 * whoever runs this.
 */

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launchChrome, openPage, navigate, evaluate, waitFor, spot, place, moveTo, click, drag, sleep } from './capture_readme_gifs.mjs';

const PROJECT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(PROJECT, 'social', 'out');
const CLIPS = path.join(OUT, 'clips');
const WORK = path.join(OUT, 'work');
const FPS = 30, SIZE = 1080, HANDLE = 1, XFADE = 0.25, FADE = 0.3;
const STAGE_TOP = 270, STAGE_H = SIZE - STAGE_TOP;   // the caption on top, the page below, so text never covers the page's own
const NAVY = '0x0E1B2E';
const RUN = 'v2-2027-03-03';
const HH = 'H20525';      // the household the video follows: a working family of four in the Inner suburbs (ALICE, not in poverty)
const DRIVE = 'R0168202'; // its 6:07 p.m. drive to the store, followed in Full scale
const REPAIR = 'R0141224'; // its 3:28 p.m. car repair, put off for want of money
const SLOW = Number(process.env.SLOW) || 6;   // how much 13-smooth slows Chrome's CPU to bring on the step-down
const SITE = 'medianville.jasonjames.works';

// ─── the figures the overlays state, checked against the run being filmed ─────────────────────────────────────────
function csvRows(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  const head = rows.shift();
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
function checkFacts() {
  const man = JSON.parse(readFileSync(path.join(PROJECT, 'data/runs/manifest.json'), 'utf8'));
  const run = man.runs.find((r) => r.id === RUN);
  const table = (name) => {
    const r = spawnSync('unzip', ['-p', path.join(PROJECT, run.path), `*/${name}`], { maxBuffer: 1 << 29 });
    if (r.status) throw new Error(`couldn't read ${name} from ${run.path}`);
    return csvRows(r.stdout.toString('utf8'));
  };
  const records = table('records.csv'), households = table('households.csv'), persons = table('persons.csv');
  const mine = records.filter((r) => r.household_id === HH), at = (t) => mine.find((r) => r.timestamp_local.slice(11, 16) === t);
  const hh = households.find((h) => h.household_id === HH);
  const beyond = records.filter((r) => r.record_type === 'public_service_encounter' || r.record_type === 'non_monetary_job').length;
  const days = man.runs.filter((r) => r.version === 'v2').length;
  const about = readFileSync(path.join(PROJECT, 'about/index.html'), 'utf8');
  const features = readFileSync(path.join(PROJECT, 'docs/features.md'), 'utf8');
  const claims = [
    ['the default run is the one filmed', man.default === RUN],
    ['the manifest and records.csv agree on the record count', run.records === records.length],
    ['about 100,000 people', Math.abs(persons.length - 100000) < 1000],
    ['"no real people" is on the About page', /no real people/i.test(about)],
    [`${HH} is a working family of four in the Inner suburbs, ALICE (not in poverty), living on wages`, hh && hh.household_type === 'married_kids' && +hh.size === 4 && hh.alice_status === 'alice'
      && hh.district === 'D2' && hh.income_source_mix === 'wages:1.00'],
    ['job applications, school lunch and caregiving are among its records', ['job_applications', 'school_lunch', 'caregiving'].every((k) => mine.some((r) => r.job_category.includes(k)))],
    ['3:28 p.m. an $855 car repair, put off for want of money', at('15:28')?.record_id === REPAIR && at('15:28').job_category === 'transportation.car_repair' && at('15:28').outcome === 'abandoned'
      && Math.round(+at('15:28').amount_gross) === 855 && /insufficient_funds/.test(at('15:28').friction_tags)],
    ['6:07 p.m. the drive the video follows', at('18:07')?.record_id === DRIVE && at('18:07').travel_mode === 'car'],
    ['more than one record in four is a public service or unpaid work', beyond / records.length > 0.25],
  ];
  const bad = claims.filter(([, ok]) => !ok);
  console.log(`figures: ${records.length.toLocaleString('en-US')} records, ${persons.length.toLocaleString('en-US')} people, ${households.length.toLocaleString('en-US')} household rows, ${beyond.toLocaleString('en-US')} service or unpaid records (${(100 * beyond / records.length).toFixed(1)}%), ${days} days`);
  if (bad.length) throw new Error(`the data no longer supports: ${bad.map(([n]) => n).join('; ')}`);
  // the README's countable energy and water totals, and its note on the people who labeled the data
  const readme = readFileSync(path.join(PROJECT, 'README.md'), 'utf8');
  const total = readme.match(/\*\*Total \(countable\)\*\*[^\n]*?\*\*([\d.]+) kWh\*\*[^\n]*?\*\*([\d.]+) kg CO₂\*\*[^\n]*?\*\*([\d.]+) L\*\*/);
  if (!total) throw new Error('no countable total row in the README');
  if (!/### The people who labeled the data/.test(readme)) throw new Error('the README no longer has its note on the people who labeled the data');
  const kwh = Math.round(+total[1]), co2 = Math.round(+total[2]), litres = Math.round(+total[3]);
  const allRecords = man.runs.filter((r) => r.version === 'v2').reduce((n, r) => n + r.records, 0);
  return { records: records.length.toLocaleString('en-US'), days, allRecords: allRecords.toLocaleString('en-US'), kwh, co2, litres };
}

// ─── page helpers ─────────────────────────────────────────────────────────────────────────────────────────────────
const dayLoaded = "(document.getElementById('datachip') || {}).textContent.includes('records in the day')";
async function ready(p, ms = 2500) { await waitFor(p, dayLoaded, 120000, 'the day to load'); await evaluate(p, 'document.fonts.ready.then(() => 1)'); await sleep(ms); }
const FULL_UP = "window.FullView && FullView.getCam && !document.querySelector('#L-full .loading') && (!document.getElementById('dtabs').hidden || !document.getElementById('dchipwrap').hidden)";
async function fullReady(p) { await ready(p, 0); await waitFor(p, FULL_UP, 240000, 'Full scale to load'); await sleep(1000); }
const press = async (p, key, code, text) => {
  await p.s('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key, code, text, windowsVirtualKeyCode: key === 'Enter' ? 13 : key.toUpperCase().charCodeAt(0) });
  await p.s('Input.dispatchKeyEvent', { type: 'keyUp', key, code });
};
const hideCursor = (p) => place(p, -80, -80);
async function go(p, sel, ms = 600, opts) { const r = await spot(p, sel, opts); await moveTo(p, r.x, r.y, ms); await click(p); return r; }
// the Full-scale camera, eased from where it is to `to` over ms (drawn by the page itself, so it's smooth)
const tween = (p, to, ms) => evaluate(p, `new Promise((done) => { const a = FullView.getCam(), b = Object.assign({}, a, ${JSON.stringify(to)}), t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / ${ms}), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, c = {};
    for (const n of ['x', 'z', 'h', 'heading', 'pitch']) c[n] = a[n] + (b[n] - a[n]) * e;
    FullView.setCam(c); k < 1 ? requestAnimationFrame(step) : done(1); }; requestAnimationFrame(step); })`);
// turn the Miniature at a steady rate, until the page closes
const turnMini = (p, degPerSec) => evaluate(p, `(() => { let last = performance.now(); const step = (t) => { MiniView.turn(${degPerSec} * Math.PI / 180 * Math.min(0.1, (t - last) / 1000), true); last = t; requestAnimationFrame(step); }; requestAnimationFrame(step); return 1; })()`);
const clickTimes = async (p, id, n) => { for (let i = 0; i < n; i++) { await evaluate(p, `document.getElementById('${id}').click()`); await sleep(500); } };

// ─── the shots ────────────────────────────────────────────────────────────────────────────────────────────────────
// Every shot but the end card is a page STAGE_H tall under its caption. dsf scales the page (css width = 1080 / dsf).
// Caption times are seconds from the start of the shot.
function shots(F) {
  // High without saving it, and the automatic step-down off, so a busy moment can't change the level mid-shot
  // (13-smooth is the one shot that wants the step-down)
  const high = (p) => evaluate(p, "FullView.autoQuality = false; FullView.setQuality('high')");
  // visit where a move ends first, so its detail has loaded before the camera gets there, then come back
  const preload = async (p, ends, ms = 6000) => {
    const start = await evaluate(p, 'FullView.getCam()');
    for (const c of ends) { await evaluate(p, `FullView.setCam(${JSON.stringify(c)})`); await sleep(ms); }
    await evaluate(p, `FullView.setCam(${JSON.stringify(start)})`); await sleep(3000);
  };
  const frame = (d, extra) => `Object.assign({}, FullView.districtFrame('${d}'), ${JSON.stringify(extra)})`;
  const home = `MVPlan.partySite('${HH}')`;
  // the household's sheet: outline a row (by the text in it) and point at it
  const markRow = async (p, text, ms = 500) => {
    const i = await evaluate(p, `(() => { const rows = [...document.querySelectorAll('#sheet button.row')], i = rows.findIndex((r) => r.textContent.toLowerCase().includes(${JSON.stringify(text.toLowerCase())}));
      rows.forEach((r, n) => { r.style.boxShadow = n === i ? 'inset 0 0 0 3px #2F6BFF' : ''; r.style.borderRadius = '10px'; }); return i; })()`);
    if (i < 0) throw new Error(`no row with "${text}" in the household's sheet`);
    const r = await spot(p, '#sheet button.row', { pick: `.slice(${i})` }); await moveTo(p, r.left + 200, r.y + 6, ms);
    return r;
  };
  const rowY = (p, text) => evaluate(p, `(() => { const r = [...document.querySelectorAll('#sheet button.row')].find((e) => e.textContent.toLowerCase().includes(${JSON.stringify(text.toLowerCase())})); return r.getBoundingClientRect().top * devicePixelRatio; })()`);

  return [
    // ── 0. what this is, in Jason's words ──
    { id: '00-open', beat: 0, card: { kicker: 'Medianville', line: 'Every transaction of a fake, representative American city of 100,000 people.', sub: `${F.allRecords} records over ${F.days} simulated days, from public research and data, made with Claude Fable 5.2.` }, seconds: 5.5, captions: [] },

    // ── 1. the city ──
    { id: '01-full-noon', beat: 1, seconds: 6.2, url: '?intro=0#view=full&t=720',
      captions: [['One simulated American city', 0.2, 3.0], ['About 100,000 people. None of them real.', 3.0, 6.1]],
      async setup(p) {
        await fullReady(p); await high(p);
        await evaluate(p, `FullView.setCam(${frame('D1', { h: 420, pitch: 30 })})`);
        await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)");
        await hideCursor(p); await sleep(8000);
        const c = await evaluate(p, 'FullView.getCam()'); await preload(p, [{ h: 230, pitch: 26, heading: c.heading + 0.25 }]);
      },
      async run(p) { const c = await evaluate(p, 'FullView.getCam()'); await tween(p, { h: 230, pitch: 26, heading: c.heading + 0.25 }, 6000); } },

    // ── 2. time of day, in both views ──
    { id: '02a-dusk-full', beat: 2, seconds: 5.6, url: '?intro=0#view=full&t=1045',
      captions: [['From afternoon into night', 0.2, 5.5]],
      async setup(p) {
        await fullReady(p); await high(p);
        await evaluate(p, `FullView.setCam(${frame('D2', { h: 180, pitch: 24 })})`);
        await hideCursor(p); await sleep(9000);
      },
      async run(p) {
        await evaluate(p, "document.getElementById('s20').click(); App.setPlaying(true)");
        const c = await evaluate(p, 'FullView.getCam()'); await tween(p, { heading: c.heading + 0.3 }, 5400);
      } },
    { id: '02b-dusk-mini', beat: 2, seconds: 4.2, url: '?intro=0#t=1060',
      captions: [['The same hours on the Miniature', 0.1, 4.1]],
      async setup(p) { await ready(p); await clickTimes(p, 'zout', 1); await hideCursor(p); await turnMini(p, 2.4); await sleep(1500); },
      async run(p) { await evaluate(p, "document.getElementById('s20').click(); App.setPlaying(true)"); await sleep(4000); } },

    // ── 3. records as movers ──
    { id: '03-full-tap', beat: 3, seconds: 6.4, url: '?intro=0#view=full&t=735',
      captions: [['Every walker and car is a real trip', 0.2, 3.2], ['Tap one to see its record', 3.2, 6.3]],
      async setup(p) {
        await fullReady(p); await high(p);
        await evaluate(p, `FullView.setCam(${frame('D1', { h: 160, pitch: 38 })})`);
        await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)");
        await waitFor(p, '(FullView._movers() || []).length > 3', 120000, 'Full scale movers');
        await place(p, 430, 520); await sleep(6000);
      },
      async run(p) {
        // the car or walker nearest a point left of centre, so its record sheet (on the right) doesn't cover it
        const find = (id) => evaluate(p, `(() => { const r = document.getElementById('scene').getBoundingClientRect(), [w, h] = FullView.size(), cx = w * 0.38, cy = h * 0.55;
          const all = FullView._movers().filter((m) => !m.gone && ${id ? `m.id === '${id}'` : 'true'}).map((m) => { const q = FullView.project(m.x, 1, m.z); return { id: m.id, x: q[0] + r.left, y: q[1] + r.top, on: q[2] < 1 && q[0] > 40 && q[1] > 40 && q[0] < w - 40 && q[1] < h - 40, d: Math.hypot(q[0] - cx, q[1] - cy) }; }).filter((m) => m.on);
          return all.sort((a, b) => a.d - b.d)[0] || null; })()`);
        await sleep(1200);
        let m = await find(); if (!m) throw new Error('no mover on screen to tap');
        await moveTo(p, m.x, m.y, 800);
        // the clock holds for the tap (a few frames), so the car is where the pointer is; then it runs on
        await evaluate(p, 'App.setPlaying(false)'); await sleep(250);
        m = (await find(m.id)) || (await find());
        await place(p, m.x, m.y); await p.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: m.x, y: m.y });
        await click(p, m.x, m.y);
        await sleep(400); await evaluate(p, 'App.setPlaying(true)'); await sleep(200);
        const got = await evaluate(p, 'App.S.selId && H.recById.get(App.S.selId).travel_mode');
        if (!got) throw new Error('the tap did not open a trip');
        console.log(`    tapped ${await evaluate(p, 'App.S.selId')} (${got})`);
        await sleep(400); await moveTo(p, 330, 250, 900); await sleep(2200);
      } },

    // ── 4. neighbourhoods ──
    { id: '04-districts', beat: 4, seconds: 7.4, url: '?intro=0#view=full&t=750',
      captions: [['Six districts, from towers to farms', 0.2, 7.3]],
      async setup(p) {
        await fullReady(p); await high(p);
        await evaluate(p, `FullView.setCam(${frame('D4', {})})`); await sleep(6000);
        await preload(p, [await evaluate(p, "FullView.districtFrame('D3')"), await evaluate(p, "FullView.districtFrame('D1')")], 7000);
        await place(p, 600, 380);
      },
      async run(p) {
        const tab = (name) => `[...document.querySelectorAll('#dtabs button')].filter((b) => b.textContent.trim() === ${JSON.stringify(name)})`;
        for (const name of ['Outer suburbs', 'Downtown']) {
          const r = await evaluate(p, `(() => { const b = ${tab(name)}[0]; if (!b) return null; const q = b.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; })()`);
          if (!r) throw new Error(`no ${name} district tab`);
          await moveTo(p, r.x, r.y, 600); await click(p); await sleep(350);
          await moveTo(p, 640, 420, 700); await sleep(1900);
        }
      } },

    // ── 5. one household's day ──
    // the sheet lists the day so far, newest first: at 12:40 p.m. its top rows are school lunch and job applications
    { id: '05-household', beat: 5, dsf: SIZE / 380, css: [380, 940], seconds: 8.2, url: `?intro=0#household=${HH}&t=760`,
      captions: [['One household: a working family of four', 0.2, 3.0], ['Each record is a job they needed done', 3.0, 8.1]],
      async setup(p) {
        await waitFor(p, `App.S.hhDay === '${HH}'`, 120000, 'the household day'); await ready(p, 1500);
        this.rowsTop = await evaluate(p, "(document.querySelector('#sheet button.row').getBoundingClientRect().top - 3) * devicePixelRatio");
        await place(p, 330, 200); await sleep(500);
      },
      pan() { return [[0, 40], [2.6, 40], [3.4, Math.round(this.rowsTop)]]; },
      async run(p) {
        await sleep(3300);
        for (const t of ['job applications', 'school lunch']) { await markRow(p, t, 550); await sleep(1500); }
        await sleep(1000);
      } },
    // the record's time is when the drive ends (6:07 p.m.); it leaves home a few minutes before, so the clock starts
    // earlier, at 1 minute a second, and the camera waits at home for the car to pull out
    { id: '06-drive', beat: 6, seconds: 7.4, url: '?intro=0#view=full&t=1076',
      captions: [['At dusk, a drive to the store', 0.2, 4.0], ['Home is in the Inner suburbs', 4.0, 7.3]],
      async setup(p) {
        await fullReady(p); await high(p); await evaluate(p, 'App.setPlaying(false)');
        await evaluate(p, `(() => { const s = ${home}; FullView.setCam({ x: s.x, z: s.z + 70, h: 80, pitch: 24, heading: 0 }); })()`);
        await hideCursor(p); await sleep(6000);
        await preload(p, [{ h: 650, pitch: 40 }], 5000);
        await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)");
        await waitFor(p, `FullView._movers().some((m) => m.id === '${DRIVE}' && !m.gone)`, 240000, `the drive ${DRIVE}`);
        if (!(await evaluate(p, `FullView.followMover('${DRIVE}')`))) throw new Error('could not follow the drive');
        await sleep(1000);
      },
      async run(p) {
        await evaluate(p, `FullView.followMover('${DRIVE}')`); await sleep(3800);
        await tween(p, { h: 650, pitch: 40 }, 3400);
      } },
    { id: '07-failures', beat: 7, dsf: SIZE / 380, css: [380, 940], seconds: 6.6, url: `?intro=0#household=${HH}&t=990`,
      captions: [['3:28 p.m. An $855 car repair', 0.2, 3.3], ['They can’t cover it, so it waits', 3.3, 6.5]],
      async setup(p) {
        await waitFor(p, `App.S.hhDay === '${HH}'`, 120000, 'the household day'); await ready(p, 1500);
        this.rowY = await rowY(p, 'car repair'); await place(p, 330, 300); await sleep(500);
      },
      pan() { return [[0, Math.max(0, Math.round(this.rowY - 300))]]; },
      async run(p) { await sleep(300); await markRow(p, 'car repair'); await sleep(5600); } },
    { id: '08-lens', beat: 8, dsf: SIZE / 1280, seconds: 7.6, url: `?intro=0#household=${HH}`,
      captions: [['What shapes days like theirs: what hurt', 0.3, 4.0], ['and what helped', 4.0, 7.5]],
      async setup(p) { await waitFor(p, `App.S.hhDay === '${HH}'`, 120000, 'the household day'); await ready(p, 1500); await place(p, 1000, 700); },
      async run(p) {
        await sleep(300);
        await go(p, '#sheet [data-lens]', 600, { scroll: true });
        await waitFor(p, "document.getElementById('lens-frame')?.contentDocument?.querySelector('#sideseg button')", 20000, 'the lens');
        await sleep(900);
        const frameBox = await spot(p, '#lens-frame');
        for (const side of ['hurt', 'helped']) {
          const r = await evaluate(p, `(() => { const el = document.getElementById('lens-frame').contentDocument.querySelector('#sideseg [data-side="${side}"]');
            el.scrollIntoView({ block: 'nearest' }); const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
          await moveTo(p, frameBox.left + r.x, frameBox.top + r.y, 500); await click(p);
          await sleep(2600);
        }
      } },

    // ── 6. beyond money ──
    { id: '09-beyond-money', beat: 9, dsf: 1.2, seconds: 6, url: '?intro=0#t=505',
      captions: [['Public services and unpaid work count too', 0.2, 3.0], ['More than one record in four', 3.0, 5.9]],
      async setup(p) { await ready(p); await evaluate(p, "document.getElementById('s5').click(); App.setPlaying(true)"); await evaluate(p, "document.getElementById('drawer-btn').click()"); await sleep(900); await place(p, 450, 400); },
      async run(p) {
        for (const k of ['purchase', 'income', 'bill', 'fail']) { await go(p, `#filters button[data-k="${k}"]`, 380); await sleep(180); }
        const shut = await evaluate(p, "(() => { const b = [...document.querySelectorAll('#rail button')].find((e) => e.textContent.trim() === 'Close' && e.getClientRects().length); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()");
        await moveTo(p, shut.x, shut.y, 500); await click(p);
        await sleep(300); await moveTo(p, 300, 420, 900); await sleep(1300);
      } },

    // ── 7. the map, the table, agents ──
    { id: '10-map', beat: 10, dsf: 1.2, seconds: 5.2, url: '?intro=0#t=720',
      captions: [['The same city, as a printed map', 0.2, 5.1]],
      async setup(p) { await ready(p); await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)"); await place(p, 560, 380); await sleep(800); },
      async run(p) {
        await go(p, '.mapctl .mv-mapbtn', 600); await sleep(800);
        for (let i = 0; i < 3; i++) { await p.s('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 450, y: 330, deltaX: 0, deltaY: -240 }); await sleep(450); }
        await moveTo(p, 330, 360, 400);
        await drag(p, 520, 300, 1100); await sleep(500);
      } },
    { id: '11-explorer', beat: 11, dsf: 1.5, seconds: 7.6, url: `explorer/?run=${RUN}`,
      captions: [[`${F.records} records, explorable`, 0.2, 3.4], ['Filter, group, download as CSV', 3.4, 7.5]],
      async setup(p) { await waitFor(p, "document.querySelector('.rows .rr')", 120000, 'the explorer'); await evaluate(p, 'document.fonts.ready.then(() => 1)'); await place(p, 480, 300); await sleep(1200); },
      async run(p) {
        await go(p, '#filters-btn, [aria-controls="filters"], .fbtn', 300); await sleep(150);
        const f = await spot(p, 'input[data-f="fail"]', { scroll: true }); await moveTo(p, f.x, f.y, 300); await click(p);
        await sleep(350); await press(p, 'Escape', 'Escape');
        await waitFor(p, "document.querySelector('[data-export]')", 10000, 'the CSV button');
        await evaluate(p, "document.querySelector('[data-export]').scrollIntoView({ block: 'center', behavior: 'smooth' })");
        await sleep(450);
        const x = await spot(p, '[data-export]'); await moveTo(p, x.x, x.y, 350);   // pointed at, not clicked: it would download a file
        await sleep(500);
        await evaluate(p, "document.querySelector('label[for=m-group]').scrollIntoView({ block: 'start', behavior: 'instant' })");
        await sleep(150);
        await go(p, 'label[for="m-group"]', 350); await sleep(1000);
      } },
    { id: '12a-agents', beat: 12, dsf: 1.8, seconds: 3.2, url: 'llms.txt',
      captions: [['Readable by people and AI agents', 0.2, 3.2]], joinNext: true,
      async setup(p) { await sleep(1000); await evaluate(p, "document.body.style.cssText += ';margin:18px;background:#fff'; const s = document.querySelector('pre'); if (s) s.style.cssText += ';font:15px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap'"); await hideCursor(p); await sleep(600); },
      async run(p) { await sleep(900); await evaluate(p, "window.scrollTo({ top: 260, behavior: 'smooth' })"); await sleep(2200); } },
    { id: '12b-copy', beat: 12, dsf: 1.5, seconds: 3.3, url: `?intro=0&run=${RUN}#record=${REPAIR}`,
      captions: [['Readable by people and AI agents', 0, 3.1]], captionHeld: true,
      init: "Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.resolve() } });",
      async setup(p) { await waitFor(p, `App.S.selId === '${REPAIR}'`, 120000, 'the record'); await ready(p, 1200); await spot(p, '#sheet [data-copyai]', { scroll: true }); await place(p, 330, 250); await sleep(500); },
      async run(p) { await sleep(300); await go(p, '#sheet [data-copyai]', 800); await sleep(2200); } },

    // ── 8. it stays smooth: Chrome's CPU is slowed for this shot (Emulation.setCPUThrottlingRate), so the real
    //    automatic step-down happens on camera. The toast is the site's own. ──
    { id: '13-smooth', beat: 13, seconds: 5.4, url: '?intro=0#view=full&t=720',
      captions: [['On a slower computer, it steps down to stay smooth', 0.2, 5.3]],
      async setup(p) {
        await fullReady(p); await evaluate(p, "FullView.autoQuality = true; FullView.setQuality('high')");
        await evaluate(p, `FullView.setCam(${frame('D1', { h: 300, pitch: 30 })})`);
        await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)");
        await hideCursor(p); await sleep(8000);
        await p.s('Emulation.setCPUThrottlingRate', { rate: SLOW });
        await sleep(2500);
      },
      async run(p) {
        const c = await evaluate(p, 'FullView.getCam()');
        const turn = tween(p, { heading: c.heading + 0.35 }, 9000);
        await waitFor(p, "FullView.quality() !== 'high'", 20000, `the step-down (try a higher SLOW than ${SLOW})`);
        await p.s('Emulation.setCPUThrottlingRate', { rate: 1 });
        console.log(`    stepped down to ${await evaluate(p, 'FullView.quality()')}`);
        await sleep(2600); await turn.catch(() => {});
      } },

    // ── 9. the designer's call ──
    { id: '14a-night-map', beat: 14, seconds: 3.2, url: 'archive/m1-night-map/',
      captions: [['Claude’s first view.', 0.2, 3.2]],
      async setup(p) { await waitFor(p, "/RECORDS SO FAR/i.test(document.body.innerText) && !/loading/i.test(document.body.innerText)", 120000, 'the night map'); await hideCursor(p); await sleep(6000); },
      async run() {} },
    { id: '14b-chosen', beat: 14, seconds: 3.4, url: '?intro=0#t=482',
      captions: [['The one I chose.', 0.1, 3.3]],
      async setup(p) { await ready(p); await clickTimes(p, 'zout', 1); await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)"); await hideCursor(p); await turnMini(p, 2.4); await sleep(1500); },
      async run() {} },

    // ── the close, in Jason's words ──
    { id: '15a-why', beat: 15, card: { kicker: 'Why', line: 'Medianville is fake, but built on real, public data and research.', sub: 'A starting point for asking real people better questions about the financial products we create.' }, seconds: 6.5, captions: [] },
    { id: '15b-how', beat: 15, card: { kicker: 'Why', line: 'The newest tools can bring quantitative data to life.', sub: 'Even in regulated industries, where writing publicly about sensitive data is often impractical.' }, seconds: 6, captions: [] },
    { id: '15c-impact', beat: 15, seconds: 8.5, captions: [], card: { kicker: 'Environmental and societal impact',
      line: 'Building with AI has real costs. Medianville tries to count them.',
      stats: [[`${F.kwh} kWh`, 'energy'], [`${F.co2} kg`, 'CO\u2082'], [`${F.litres} L`, 'water']], statsNote: 'Estimated where measured, logged session by session in the README.',
      sub: 'It also credits the people who labeled the data these models learned from, whose hours and pay labs don\u2019t publish.' } },
    { id: '15d-end', beat: 15, card: { line: 'It\u2019s SimCity\u2122, for thoughtful consumer fintech.', sub: 'Feel free to let me know what you think!', foot: [SITE, 'Designed by Jason James \u00b7 built with Claude'] }, seconds: 5, captions: [] },
  ];
}

// ─── capture ──────────────────────────────────────────────────────────────────────────────────────────────────────
function run(cmd, args, input) {
  const r = spawnSync(cmd, args, { input, maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${(r.stderr || r.error || '').toString().slice(-2000)}`);
  return r.stdout.toString();
}

// Chrome's screencast, every frame it paints, with its timestamp. cut() and resume() take a stretch out.
async function screencast(cdp, p) {
  const frames = [], cuts = [];
  const off = cdp.on((m) => {
    if (m.sessionId !== p.sessionId || m.method !== 'Page.screencastFrame') return;
    frames.push({ t: m.params.metadata.timestamp, jpg: Buffer.from(m.params.data, 'base64') });
    p.s('Page.screencastFrameAck', { sessionId: m.params.sessionId }).catch(() => {});
  });
  const start = () => p.s('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: 1080, maxHeight: 2700, everyNthFrame: 1 });
  const nudge = () => evaluate(p, "(() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;z-index:2147483647'; document.documentElement.appendChild(d); setTimeout(() => d.remove(), 80); return 1; })()").catch(() => {});
  await start(); await nudge();
  return {
    cut() { cuts.push([Date.now() / 1000, null]); },
    cutFor: () => cuts.reduce((n, [a, b]) => n + (b - a), 0),
    // the screencast stops with the page it was started on, so start it again on the new one
    async resume() { await p.s('Page.stopScreencast').catch(() => {}); await start(); await nudge(); await sleep(120); cuts[cuts.length - 1][1] = Date.now() / 1000; },
    async stop() { await p.s('Page.stopScreencast').catch(() => {}); off(); return { frames, cuts }; },
  };
}

// frames → a constant 30 fps clip: each tick shows the latest frame painted by then
function writeClip(file, { frames, cuts }, from, to) {
  const ticks = [];
  let j = 0;
  for (let t = from; t < to; t += 1 / FPS) {
    if (cuts.some(([a, b]) => t >= a && t < b)) continue;
    while (j + 1 < frames.length && frames[j + 1].t <= t) j++;
    ticks.push(frames[j].jpg);
  }
  run('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', file], Buffer.concat(ticks));
  return ticks.length / FPS;
}

async function capture(list) {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}/`;
  const failed = [];
  for (const sh of list.filter((s) => !s.card)) {
    const dsf = sh.dsf || 1;
    const [width, height] = sh.css || [Math.round(SIZE / dsf), Math.round(STAGE_H / dsf)];
    const cdp = await launchChrome({ headless: false, width: Math.max(500, width), height: height + 90,
      flags: [`--force-device-scale-factor=${dsf}`, '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
    try {
      console.log(`  ${sh.id}: ${width}×${height} css at ${dsf.toFixed(2)}×`);
      const p = await openPage(cdp, base + sh.url, { width, height, dsf, init: sh.init || '' });
      await p.s('Page.bringToFront');
      await sh.setup(p);
      const rec = await screencast(cdp, p); sh.rec = rec;
      await sleep(300);
      const t0 = Date.now() / 1000;
      await sleep(HANDLE * 1000);
      const began = Date.now() / 1000;
      await sh.run(p);
      const took = Date.now() / 1000 - began - rec.cutFor();
      if (took > sh.seconds + 0.2) console.log(`    note: the steps took ${took.toFixed(1)} s, so the last ${(took - sh.seconds).toFixed(1)} s are cut from the ${sh.seconds} s shot`);
      // hold until the shot's length (not counting what was cut) and its closing handle are on tape
      const left = sh.seconds - (Date.now() / 1000 - began - rec.cutFor());
      await sleep((Math.max(0, left) + HANDLE) * 1000);
      const end = Date.now() / 1000;
      const data = await rec.stop();
      const secs = writeClip(path.join(CLIPS, `${sh.id}.mp4`), data, t0, end);
      const meta = { seconds: secs, painted: data.frames.length, fps: +(data.frames.length / (data.frames.at(-1).t - data.frames[0].t)).toFixed(1), pan: sh.pan ? sh.pan() : null, errors: p.errors };
      writeFileSync(path.join(CLIPS, `${sh.id}.json`), JSON.stringify(meta, null, 1));
      console.log(`    ${secs.toFixed(1)} s clip from ${meta.painted} painted frames${p.errors.length ? `; page errors: ${p.errors.slice(0, 3).join(' | ')}` : ''}`);
    } catch (err) {
      failed.push(`${sh.id}: ${err.message}`);
      console.log(`  ✗ ${sh.id}: ${err.message}`);
    }
    cdp.close();
    await sleep(800);
  }
  server.close();
  return failed;
}

// ─── text as PNGs, drawn by Chrome in the system sans ─────────────────────────────────────────────────────────────
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const SANS = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
// Captions sit on the full-width band above the page, left-aligned inside the central 80% (108–972): a small section
// label that holds for the whole shot, and under it the caption, in the system sans at a reading size, no box behind it.
const TEXT = { x: 108, w: SIZE - 216, kickerTop: 104, top: 142 };
function captionHTML(text, size = 44) {
  return `<div style="position:absolute;left:${TEXT.x}px;width:${TEXT.w}px;top:${TEXT.top}px;color:#fff;font:600 ${size}px/1.2 ${SANS};letter-spacing:-0.012em;text-wrap:balance;-webkit-font-smoothing:antialiased">${esc(text)}</div>`;
}
function kickerHTML(text) {
  return `<div style="position:absolute;left:${TEXT.x}px;top:${TEXT.kickerTop}px;color:#8FA2BE;font:600 21px/1 ${SANS};letter-spacing:0.09em;text-transform:uppercase;-webkit-font-smoothing:antialiased">${esc(text)}</div>`;
}
// the section label for each beat
const KICKER = { 1: 'Full scale', 2: 'Time of day', 3: 'Every trip is a record', 4: 'Neighbourhoods', 5: 'One household', 6: 'One household', 7: 'One household',
  8: 'Systems lens', 9: 'Beyond money', 10: 'The map', 11: 'The data', 12: 'For agents', 13: 'Performance', 14: 'Design' };
// the end card: a closing line, then the address and the credit
// a full-frame card: an optional label, a line, a smaller line under it, and an optional foot (address and credit)
const cardText = (c) => [c.kicker, c.line, c.stats && c.stats.map(([n, l]) => `${n} ${l}`).join(' · '), c.statsNote, c.sub, ...(c.foot || [])].filter(Boolean).join('\n');
const cardHTML = (c) => `<div style="position:absolute;inset:0;background:#0E1B2E;color:#fff;font-family:${SANS};-webkit-font-smoothing:antialiased">
  <div style="position:absolute;left:${TEXT.x}px;width:${TEXT.w}px;top:0;bottom:${c.foot ? 120 : 0}px;display:flex;flex-direction:column;justify-content:center">
    ${c.kicker ? `<div style="color:#8FA2BE;font:600 21px/1 ${SANS};letter-spacing:0.09em;text-transform:uppercase;margin-bottom:30px">${esc(c.kicker)}</div>` : ''}
    <div style="font:600 52px/1.16 ${SANS};letter-spacing:-0.015em;text-wrap:balance">${esc(c.line)}</div>
    ${c.stats ? `<div style="margin-top:40px;display:flex;gap:64px">${c.stats.map(([n, l]) => `<div><div style="font:600 46px/1 ${SANS};letter-spacing:-0.01em">${esc(n)}</div><div style="margin-top:10px;font:500 24px/1 ${SANS};color:#8FA2BE">${esc(l)}</div></div>`).join('')}</div>
      <div style="margin-top:18px;font:500 22px/1.4 ${SANS};color:#8FA2BE">${esc(c.statsNote || '')}</div>` : ''}
    ${c.sub ? `<div style="margin-top:${c.stats ? 36 : 28}px;font:500 32px/1.35 ${SANS};color:#C3CEDF;text-wrap:pretty">${esc(c.sub)}</div>` : ''}
  </div>
  ${c.foot ? `<div style="position:absolute;left:${TEXT.x}px;width:${TEXT.w}px;bottom:150px;font:500 28px/1.5 ${SANS};color:#B4C1D4"><div style="color:#fff;font-weight:600">${esc(c.foot[0])}</div>${esc(c.foot[1])}</div>` : ''}</div>`;

async function renderPNGs(jobs) {
  const cdp = await launchChrome({ headless: true, width: SIZE, height: SIZE });
  const p = await openPage(cdp, 'about:blank', { width: SIZE, height: SIZE });
  await p.s('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  for (const [file, body] of jobs) {
    await navigate(cdp, p, `data:text/html;charset=utf-8,${encodeURIComponent(`<!doctype html><body style="margin:0;width:${SIZE}px;height:${SIZE}px">${body}</body>`)}`);
    await sleep(150);
    const { data } = await p.s('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: SIZE, height: SIZE, scale: 1 } });
    writeFileSync(file, Buffer.from(data, 'base64'));
  }
  cdp.close();
}

// ─── compose ──────────────────────────────────────────────────────────────────────────────────────────────────────
const X264 = ['-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
// an eased pan: [[time, y], …] → an ffmpeg expression for the crop's y
function panExpr(keys) {
  let e = String(keys.at(-1)[1]);
  for (let i = keys.length - 2; i >= 0; i--) {
    const [a, ya] = keys[i], [b, yb] = keys[i + 1], k = `clip((t-${a})/${(b - a).toFixed(3)},0,1)`;
    e = `if(lt(t,${b}),${ya}+(${yb - ya})*(${k}*${k}*(3-2*${k})),${e})`;
  }
  return e;
}
// one shot with its captions → a segment of exactly shot.seconds
function segment(sh, pngs) {
  const out = path.join(WORK, `${sh.id}.mp4`), args = ['-y', '-v', 'error'], D = sh.seconds;
  let chain;
  if (sh.card) {
    args.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', pngs.card);
    chain = '[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[base]';
  } else {
    const clip = path.join(CLIPS, `${sh.id}.mp4`);
    if (!existsSync(clip)) throw new Error(`no clip for ${sh.id}: capture it first`);
    const meta = JSON.parse(readFileSync(path.join(CLIPS, `${sh.id}.json`), 'utf8'));
    args.push('-ss', String(HANDLE), '-i', clip);
    const pre = `[0:v]fps=${FPS},tpad=stop_mode=clone:stop_duration=${D},trim=duration=${D},setpts=PTS-STARTPTS`;
    {
      const crop = meta.pan ? `crop=iw:${STAGE_H}:0:'${panExpr(meta.pan)}'` : `crop=iw:min(ih\\,${STAGE_H}):0:0`;
      chain = `${pre},${crop},scale=${SIZE}:${STAGE_H}:flags=lanczos,pad=${SIZE}:${SIZE}:0:${STAGE_TOP}:${NAVY},setsar=1[base]`;
    }
  }
  let last = 'base';
  if (pngs.kicker) {
    args.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', pngs.kicker);
    chain += `;[1:v]format=rgba[k];[base][k]overlay=0:0:format=auto[kb]`; last = 'kb';
  }
  const off = pngs.kicker ? 2 : 1;
  sh.captions.forEach(([, a, b], i) => {
    args.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', pngs.captions[i]);
    // a caption held across two shots fades only at its own ends
    const fin = sh.captionHeld ? '' : `,fade=t=in:st=${a}:d=${FADE}:alpha=1`;
    const fout = sh.joinNext ? '' : `,fade=t=out:st=${(b - FADE).toFixed(2)}:d=${FADE}:alpha=1`;
    chain += `;[${i + off}:v]format=rgba${fin}${fout}[c${i}];[${last}][c${i}]overlay=0:0:format=auto:enable='between(t,${a},${b})'[o${i}]`;
    last = `o${i}`;
  });
  chain += `;[${last}]format=yuv420p[v]`;
  run('ffmpeg', [...args, '-filter_complex', chain, '-map', '[v]', '-t', String(D), ...X264, '-crf', '14', '-preset', 'medium', out]);
  return out;
}

const stamp = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };

async function compose(list) {
  const jobs = [], pngs = new Map();
  for (const sh of list) {
    const set = { captions: sh.captions.map((_, i) => path.join(WORK, `${sh.id}-c${i}.png`)) };
    sh.captions.forEach(([text], i) => jobs.push([set.captions[i], captionHTML(text)]));
    if (!sh.card && KICKER[sh.beat]) { set.kicker = path.join(WORK, `${sh.id}-kicker.png`); jobs.push([set.kicker, kickerHTML(KICKER[sh.beat])]); }
    if (sh.card) { set.card = path.join(WORK, `${sh.id}-card.png`); jobs.push([set.card, cardHTML(sh.card)]); }
    pngs.set(sh.id, set);
  }
  const title = path.join(WORK, 'title.png');
  jobs.push([title, kickerHTML('Medianville') + captionHTML('One day in a simulated American city', 52)]);
  await renderPNGs(jobs);

  console.log('  segments…');
  const segs = list.map((sh) => segment(sh, pngs.get(sh.id)));
  // the crossfade chain: each shot starts XFADE before the one before it ends
  const starts = []; let at = 0;
  list.forEach((sh, i) => { starts[i] = at; at += sh.seconds - XFADE; });
  const total = at + XFADE;
  let chain = '', last = '0:v';
  for (let i = 1; i < segs.length; i++) { chain += `[${last}][${i}:v]xfade=transition=fade:duration=${XFADE}:offset=${starts[i].toFixed(3)}[x${i}];`; last = `x${i}`; }
  chain += `[${last}]format=yuv420p[v]`;
  const mp4 = path.join(OUT, 'medianville-features-1080.mp4');
  console.log('  joining and encoding…');
  run('ffmpeg', ['-y', '-v', 'error', ...segs.flatMap((s) => ['-i', s]), '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-filter_complex', chain, '-map', '[v]', '-map', `${segs.length}:a`, ...X264, '-crf', '19', '-preset', 'slow',
    '-c:a', 'aac', '-b:a', '128k', '-t', total.toFixed(3), '-movflags', '+faststart', mp4]);

  // captions.srt: a caption held across two shots is one entry
  const cues = [];
  list.forEach((sh, i) => sh.captions.forEach(([text, a, b]) => {
    const from = starts[i] + a, to = starts[i] + b, prev = cues.at(-1);
    if (sh.captionHeld && prev && prev.text === text) prev.to = to; else cues.push({ text, from, to });
  }));
  cues.forEach((c, i) => { if (cues[i + 1] && c.to > cues[i + 1].from) c.to = cues[i + 1].from; });
  list.forEach((sh, i) => { if (sh.card) cues.push({ text: cardText(sh.card), from: starts[i] + (i ? XFADE : 0), to: i === list.length - 1 ? total : starts[i + 1] }); });
  cues.sort((a, b) => a.from - b.from);
  writeFileSync(path.join(OUT, 'captions.srt'), cues.map((c, i) => `${i + 1}\n${stamp(c.from)} --> ${stamp(c.to)}\n${c.text}\n`).join('\n'));

  // the thumbnail: Full scale from the first shot, with one short title
  const thumb = path.join(OUT, 'thumbnail.jpg');
  run('ffmpeg', ['-y', '-v', 'error', '-ss', String(HANDLE + 1), '-i', path.join(CLIPS, `${list.find((s) => !s.card).id}.mp4`), '-i', title,
    '-filter_complex', `[0:v]scale=${SIZE}:${STAGE_H}:flags=lanczos,pad=${SIZE}:${SIZE}:0:${STAGE_TOP}:${NAVY}[b];[b][1:v]overlay=0:0`, '-frames:v', '1', '-q:v', '3', thumb]);

  // the contact sheet: a frame from the middle of every shot, in order
  const mids = list.map((sh, i) => {
    const f = path.join(WORK, `mid-${String(i).padStart(2, '0')}.png`);
    let mid = sh.seconds / 2;
    if (sh.captions.some(([, a], n) => n && Math.abs(a - mid) < 0.45)) mid += 0.6;   // not mid-fade between two captions
    run('ffmpeg', ['-y', '-v', 'error', '-ss', (starts[i] + mid).toFixed(2), '-i', mp4, '-frames:v', '1', '-vf', 'scale=540:540:flags=lanczos', f]);
    return f;
  });
  const cols = 4, layout = mids.map((_, i) => `${(i % cols) * 544}_${Math.floor(i / cols) * 544}`).join('|');
  run('ffmpeg', ['-y', '-v', 'error', ...mids.flatMap((m) => ['-i', m]), '-filter_complex', `xstack=inputs=${mids.length}:layout=${layout}:fill=white`, '-frames:v', '1', '-q:v', '3', path.join(OUT, 'contact-sheet.jpg')]);

  // the cut without words: the page only (no caption band), without the cards, ending before the archive comparison, which needs its captions
  const plain = path.join(OUT, 'medianville-features-no-text.mp4');
  // from the first page shot (after the opening card) to the archive comparison
  const plainStart = starts[list.findIndex((sh) => !sh.card)] + XFADE, plainEnd = starts[list.findIndex((sh) => sh.id === '14a-night-map')];
  run('ffmpeg', ['-y', '-v', 'error', '-ss', plainStart.toFixed(2), '-i', mp4, '-t', (plainEnd - plainStart).toFixed(2), '-vf', `crop=${SIZE}:${STAGE_H}:0:${STAGE_TOP}`,
    ...X264, '-crf', '18', '-preset', 'medium', '-c:a', 'copy', '-movflags', '+faststart', plain]);

  // short loops of single features, page only, for the README, a portfolio page or replies: gifs/<shot>.gif
  const GIFS = path.join(OUT, 'gifs'); mkdirSync(GIFS, { recursive: true });
  for (const sh of list.filter((s) => GIF_SHOTS.includes(s.id))) {
    // a tall phone page is cut to one window: where its pan ends
    const meta = JSON.parse(readFileSync(path.join(CLIPS, `${sh.id}.json`), 'utf8')), y = meta.pan ? meta.pan.at(-1)[1] : 0;
    run('ffmpeg', ['-y', '-v', 'error', '-ss', String(HANDLE), '-t', String(sh.seconds), '-i', path.join(CLIPS, `${sh.id}.mp4`), '-vf',
      `crop=iw:min(ih\\,${STAGE_H}):0:${y},fps=15,scale=720:-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a`, '-loop', '0', path.join(GIFS, `${sh.id}.gif`)]);
  }
  writeFileSync(path.join(OUT, 'alt-text.txt'), ALT + '\n');
  writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify(list.map((sh, i) => ({ id: sh.id, beat: sh.beat, start: +starts[i].toFixed(2), seconds: sh.seconds, captions: sh.captions.map(([text, a, b]) => ({ text, from: +(starts[i] + a).toFixed(2), to: +(starts[i] + b).toFixed(2) })) })), null, 1));
  const probe = run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,channels:format=duration,size', '-of', 'default=noprint_wrappers=1', mp4]);
  console.log(probe.trim());
  console.log(`thumbnail ${(statSync(thumb).size / 1024).toFixed(0)} KB; everything is in ${path.relative(process.cwd(), OUT) || OUT}/`);
}

const GIF_SHOTS = ['02a-dusk-full', '03-full-tap', '04-districts', '06-drive', '07-failures', '08-lens', '09-beyond-money', '12b-copy', '13-smooth'];

const ALT = 'A silent, captioned tour of Medianville, a simulated American city of about 100,000 people with no real people in it. '
  + 'It opens on a card: every transaction of a fake, representative American city of 100,000 people, millions of records over 19 simulated days, from public research and data, made with Claude Fable 5.2. Then the full-scale 3D city at noon, then runs from afternoon into night with street lamps and windows lighting up, and the same hours on a miniature model of the city. '
  + 'A tapped car opens the record of its trip, and the camera flies between districts. '
  + 'It follows one household, a working family of four in the suburbs: school buses and school lunches, job applications online, a drive to the store at dusk, and an $855 car repair at 3:28 p.m. that they can\u2019t cover, so it waits. '
  + 'The systems lens shows what hurts and what helps days like theirs. Public services and unpaid work are filtered out from purchases, more than one record in four. '
  + 'Then a printed-style map, a searchable table of every record, a plain-text page and a copy button for AI agents, and the city stepping down to a lighter quality to stay smooth (the computer was slowed on purpose to show it). '
  + 'It shows Claude\u2019s first view beside the miniature that replaced it, and closes on four cards: Medianville is fake, but built on real, public data and research, a starting point for asking real people better questions about the financial products we create; the newest tools can bring quantitative data to life, even in regulated industries where writing publicly about sensitive data is often impractical; its environmental and societal impact, with the energy, carbon and water estimated where measured and a credit to the people who labeled the data the models learned from; and it\u2019s SimCity, for thoughtful consumer fintech, and an invitation to say what you think. '
  + `It ends on ${SITE}, designed by Jason James and built with Claude.`;

export { shots, checkFacts, captionHTML, kickerHTML, cardHTML, cardText, KICKER };

// ─── main ─────────────────────────────────────────────────────────────────────────────────────────────────────────
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const facts = checkFacts();
  if (!args.includes('--check')) {
    for (const d of [OUT, CLIPS, WORK]) mkdirSync(d, { recursive: true });
    const list = shots(facts);
    const wanted = args.filter((a) => !a.startsWith('--'));
    if (!args.includes('--compose')) {
      const todo = list.filter((s) => !wanted.length || wanted.some((w) => s.id.startsWith(w)));
      const failed = await capture(todo);
      if (failed.length) { console.log(`${failed.length} shot(s) failed; not composing:\n  ${failed.join('\n  ')}`); process.exit(1); }
    }
    if (list.every((s) => s.card || existsSync(path.join(CLIPS, `${s.id}.mp4`)))) await compose(list);
    else console.log('Not composing: some shots have no clip yet.');
  }
  process.exit(0);
}
