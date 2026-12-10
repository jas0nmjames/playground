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
const HH = 'H22924';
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
    [`${HH} lives alone, in poverty`, hh && hh.household_type === 'alone' && hh.alice_status === 'poverty'],
    ['11:23 gas declined on debit', at('11:23')?.outcome === 'declined' && at('11:23').payment_method === 'debit' && /gas/.test(at('11:23').job_category)],
    ['11:25 the same gas, paid in cash', at('11:25')?.outcome === 'completed' && at('11:25').payment_method === 'cash'],
    ['6:05 p.m. groceries abandoned', at('18:05')?.outcome === 'abandoned' && /grocery/.test(at('18:05').job_category)],
    ['more than one record in four is a public service or unpaid work', beyond / records.length > 0.25],
    ['19 days of 2027', days === 19 && man.runs.filter((r) => r.version === 'v2').every((r) => r.date.startsWith('2027-'))],
    ['a winter storm, a heat wave and paydays among the days', ['storm', 'heat', 'friday'].every((c) => man.runs.some((r) => r.class === c))],
    ['the systems lens has six layers', /in six layers/.test(features)],
  ];
  const bad = claims.filter(([, ok]) => !ok);
  console.log(`figures: ${records.length.toLocaleString('en-US')} records, ${persons.length.toLocaleString('en-US')} people, ${households.length.toLocaleString('en-US')} household rows, ${beyond.toLocaleString('en-US')} service or unpaid records (${(100 * beyond / records.length).toFixed(1)}%), ${days} days`);
  if (bad.length) throw new Error(`the data no longer supports: ${bad.map(([n]) => n).join('; ')}`);
  return { records: records.length.toLocaleString('en-US'), days };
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
  return [
    { id: '01-miniature', beat: 1, seconds: 8.6, url: '?intro=0#t=720',
      captions: [['One simulated day in an American city', 0.2, 3.0], ['About 100,000 people. No real people.', 3.0, 5.8], ['Built from public research.', 5.8, 8.5]],
      async setup(p) { await ready(p); await clickTimes(p, 'zout', 1); await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)"); await hideCursor(p); await turnMini(p, 3.2); await sleep(1500); },
      async run() {} },

    { id: '02-household', beat: 2, dsf: SIZE / 380, css: [380, 940], seconds: 8.4, url: `?intro=0#household=${HH}`,
      captions: [['One household: lives alone, in poverty', 0.2, 2.7], ['11:23 a.m. Card declined for gas. Pays cash.', 2.7, 5.7], ['6:05 p.m. Gives up on groceries.', 5.7, 8.3]],
      async setup(p) {
        await waitFor(p, `App.S.hhDay === '${HH}'`, 120000, 'the household day'); await ready(p, 1500);
        // the sheet's rows, in screenshot pixels: where the camera pans to
        this.rowsTop = await evaluate(p, "(document.querySelector('#sheet button.row').getBoundingClientRect().top - 3) * devicePixelRatio");
        await place(p, 330, 200); await sleep(500);
      },
      // [time, y of the crop window's top] in screenshot pixels: the header first, then the rows
      pan() { return [[0, 40], [2.4, 40], [3.2, Math.round(this.rowsTop)]]; },
      async run(p) {
        const mark = (i) => evaluate(p, `[...document.querySelectorAll('#sheet button.row')].forEach((r, n) => { r.style.boxShadow = n === ${i} ? 'inset 0 0 0 3px #2F6BFF' : ''; r.style.borderRadius = '10px'; })`);
        const row = async (i, ms) => { const r = await spot(p, '#sheet button.row', { pick: `.slice(${i})` }); await moveTo(p, r.left + 200, r.y + 6, ms); };
        await sleep(3000); await mark(2); await row(2, 600); await sleep(900); await mark(1); await row(1, 500); await sleep(600);
        await mark(0); await row(0, 600); await sleep(2000);
      } },

    { id: '03-lens', beat: 3, dsf: SIZE / 1280, seconds: 6.6, url: `?intro=0#household=${HH}`,
      captions: [["What shaped this household's day", 0.3, 3.5], ['Six layers, from today to history', 3.5, 6.5]],
      async setup(p) { await waitFor(p, `App.S.hhDay === '${HH}'`, 120000, 'the household day'); await ready(p, 1500); await place(p, 1000, 700); },
      async run(p) {
        await sleep(300);
        await go(p, '#sheet [data-lens]', 600, { scroll: true });
        await waitFor(p, "document.getElementById('lens-frame')?.contentDocument?.querySelector('#platelist .pbtn')", 20000, 'the lens');
        await sleep(1100);
        const frame = await spot(p, '#lens-frame');
        for (const name of ['Economic', 'Built & natural', 'Historical']) {
          const r = await evaluate(p, `(() => { const d = document.getElementById('lens-frame').contentDocument;
            const el = [...d.querySelectorAll('#platelist .pbtn')].find((e) => e.querySelector('b').textContent.startsWith(${JSON.stringify(name)}));
            el.scrollIntoView({ block: 'nearest' }); const b = el.getBoundingClientRect(); return { x: b.left + Math.min(60, b.width / 2), y: b.top + b.height / 2 }; })()`);
          await moveTo(p, frame.left + r.x, frame.top + r.y, 450);
          await sleep(1100);
        }
      } },

    { id: '04-flows', beat: 4, dsf: 1, seconds: 7, url: '?intro=0#t=735',
      captions: [['Named places on a lettered grid', 0.2, 2.8], ['Money moving between districts', 2.8, 6.9]],
      async setup(p) { await ready(p); await clickTimes(p, 'zout', 2); await place(p, 760, 560); await sleep(1500); },
      async run(p) {
        await turnMini(p, 1.6); await sleep(1700);
        await go(p, '#fl-btn', 600); await sleep(300);
        await go(p, 'label[for="flm-money"]', 500); await sleep(900);
        await go(p, '#fl-btn', 450);
        await moveTo(p, 520, 420, 800); await sleep(2000);
      } },

    { id: '05-mover', beat: 5, dsf: 1.2, seconds: 6, url: '?intro=0#t=725',
      captions: [['Every walker and car is a real trip', 0.2, 2.9], ['Tap one to see why', 2.9, 5.9]],
      async setup(p) { await ready(p); await clickTimes(p, 'zin', 1); await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)"); await place(p, 430, 520); await sleep(2500); },
      async run(p) {
        await sleep(600);
        // the walker or car nearest a point left of centre, so its record sheet (on the right) doesn't cover it
        const find = (id) => evaluate(p, `(() => { const s = MiniView.moverStats(), r = document.getElementById('scene').getBoundingClientRect(), cx = r.width * 0.38, cy = r.height * 0.5;
          const all = [...s.walkers, ...s.cars].filter((m) => ${id ? `m.id === '${id}'` : 'true'}).map((m) => { const q = MiniView.project(m.x, 0.3, m.z); return { id: m.id, x: q[0] + r.left, y: q[1] + r.top, d: Math.hypot(q[0] - cx, q[1] - cy) }; });
          return all.sort((a, b) => a.d - b.d)[0] || null; })()`);
        let m = await find();
        await moveTo(p, m.x, m.y, 800);
        m = (await find(m.id)) || (await find());
        await place(p, m.x, m.y); await p.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: m.x, y: m.y });
        await click(p, m.x, m.y);
        await sleep(600);
        const got = await evaluate(p, 'App.S.selId && H.recById.get(App.S.selId).travel_mode');
        if (!got) throw new Error('the tap did not open a trip');
        console.log(`    tapped ${await evaluate(p, 'App.S.selId')} (${got})`);
        await sleep(500); await moveTo(p, 330, 250, 900); await sleep(2400);
      } },

    { id: '06-beyond-money', beat: 6, dsf: 1.2, seconds: 6, url: '?intro=0#t=505',
      captions: [['Public services and unpaid work too', 0.2, 3.0], ['More than one record in four', 3.0, 5.9]],
      async setup(p) { await ready(p); await evaluate(p, "document.getElementById('s5').click(); App.setPlaying(true)"); await evaluate(p, "document.getElementById('drawer-btn').click()"); await sleep(900); await place(p, 450, 400); },
      async run(p) {
        for (const k of ['purchase', 'income', 'bill', 'fail']) { await go(p, `#filters button[data-k="${k}"]`, 380); await sleep(180); }
        const shut = await evaluate(p, "(() => { const b = [...document.querySelectorAll('#rail button')].find((e) => e.textContent.trim() === 'Close' && e.getClientRects().length); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()");
        await moveTo(p, shut.x, shut.y, 500); await click(p);
        await sleep(300); await moveTo(p, 300, 420, 900); await sleep(1300);
      } },

    { id: '07-playback', beat: 7, dsf: 1.2, seconds: 6, url: '?intro=0#t=450',
      captions: [[`${F.records} records in one day`, 0.2, 3.0], ['Speed it up, or scrub to night', 3.0, 5.9]],
      async setup(p) { await ready(p); await place(p, 450, 480); await sleep(800); },
      async run(p) {
        await evaluate(p, 'App.setPlaying(true)');
        await go(p, 'label[for="s5"]', 500); await sleep(900);
        await go(p, 'label[for="s20"]', 400); await sleep(900);
        const tl = await spot(p, '#tl'), at = (min) => tl.left + 8 + (tl.w - 16) * (min / 1439), t = await evaluate(p, 'App.S.t');
        await moveTo(p, at(t), tl.y, 400); await drag(p, at(1215), tl.y, 1500);
        await sleep(1500);
      } },

    { id: '08-map', beat: 8, dsf: 1.2, seconds: 5.4, url: '?intro=0#t=720',
      captions: [['Same city, as a printed map', 0.2, 5.3]],
      async setup(p) { await ready(p); await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)"); await place(p, 560, 380); await sleep(800); },
      async run(p) {
        await go(p, '.mapctl .mv-mapbtn', 600); await sleep(800);
        // zoom in until the street names come in
        for (let i = 0; i < 3; i++) { await p.s('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 450, y: 330, deltaX: 0, deltaY: -240 }); await sleep(450); }
        await moveTo(p, 330, 360, 400);
        await drag(p, 520, 300, 1100); await sleep(700);
      } },

    { id: '09a-full-scale', beat: 9, seconds: 3.5, url: '?intro=0#view=full&t=990',
      captions: [['Full scale: every household in its own home', 0.2, 3.4]],
      async setup(p) {
        await fullReady(p);
        // High as a saved choice, so the automatic step-down can't change the level mid-shot
        await evaluate(p, "document.getElementById('vsq-high').click()");
        await evaluate(p, "FullView.setCam(Object.assign({}, FullView.districtFrame('D4'), { h: 420, pitch: 34 }))");
        await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)");
        await hideCursor(p); await sleep(9000);
        // visit the end of the move first, so its detail is loaded before the camera gets there
        const start = await evaluate(p, 'FullView.getCam()');
        await evaluate(p, 'FullView.setCam({ h: 55, pitch: 15 })'); await sleep(6000);
        await evaluate(p, `FullView.setCam(${JSON.stringify(start)})`); await sleep(4000);
      },
      async run(p) { await sleep(200); await tween(p, { h: 55, pitch: 15 }, 3200); } },
    { id: '09a2-street', beat: 9, seconds: 3.1, url: '?intro=0#view=full&t=780',
      captions: [['Storefronts, street lamps, parked cars', 0.1, 3.0]],
      async setup(p) {
        await fullReady(p); await evaluate(p, "document.getElementById('vsq-high').click()");
        // the shops beside the household's gas station, from across the road
        await evaluate(p, "(() => { const s = MVPlan.partySite('O0174'); FullView.setCam({ x: s.x - 40, z: s.z - 22, h: 40, pitch: 22, heading: 0 }); })()");
        await hideCursor(p); await sleep(9000);
      },
      async run(p) { const c = await evaluate(p, 'FullView.getCam()'); await tween(p, { x: c.x + 18, heading: 0.35, pitch: 19 }, 3000); } },

    // (a street result, not a place: choosing a place from search fails in the viewer, see the pull request)
    { id: '09b-find', beat: 10, dsf: 1.2, seconds: 7.8, url: '?intro=0#view=full&t=900',
      captions: [['Search a street, tap a building', 0.2, 4.8], ['Its day, failures and why', 4.8, 7.7]],
      async setup(p) {
        await fullReady(p); await evaluate(p, "document.getElementById('vsq-high').click()");
        // load the destination once, then go back, so the flight lands on a drawn street
        await sleep(4000); const start = await evaluate(p, 'FullView.getCam()');
        await evaluate(p, "(() => { const s = MVPlan.partySite('O0041'); FullView.setCam({ x: s.x, z: s.z, h: 150, pitch: 34, heading: 0 }); })()"); await sleep(6000);
        await evaluate(p, `FullView.setCam(${JSON.stringify(start)})`); await sleep(3000);
        await place(p, 520, 360);
      },
      async run(p) {
        await go(p, '#find-btn', 350); await sleep(100);
        for (const ch of 'Larkin Av') { await p.s('Input.insertText', { text: ch }); await sleep(40); }
        await sleep(300);
        const street = await evaluate(p, "[...document.querySelectorAll('#find-list li')].findIndex((li) => li.querySelector('small').textContent.startsWith('Street'))");
        await go(p, `#find-list li[data-i="${street}"]`, 350);
        await sleep(300);
        const to = await evaluate(p, "(() => { const s = MVPlan.partySite('O0041'); return { x: s.x, z: s.z, h: 150, pitch: 34, heading: 0 }; })()");
        await tween(p, to, 1100);
        const at = await evaluate(p, "(() => { const s = MVPlan.partySite('O0041'), q = FullView.project(s.x, 3, s.z), r = document.getElementById('scene').getBoundingClientRect(); return { x: q[0] + r.left, y: q[1] + r.top }; })()");
        await moveTo(p, at.x, at.y, 400); await click(p);
        await sleep(300);
        const open = await evaluate(p, "document.getElementById('sheet').innerText");
        if (!open.includes('Penny Pine Dollar')) throw new Error('the tap did not open the building');
        await moveTo(p, at.x - 190, at.y + 90, 600); await sleep(1800);
      } },

    { id: '10-day', beat: 11, dsf: 1.2, seconds: 5.7, url: `?intro=0&run=${RUN}#t=605`,
      captions: [['Swap in another day of 2027', 0.2, 2.8], ['Winter storm, heat wave, paydays', 2.8, 5.6]],
      async setup(p) { await ready(p); await place(p, 600, 300); await sleep(600); },
      async run(p) {
        await go(p, '#menu-btn', 500); await sleep(250);
        const dp = await spot(p, '.daypick'); await moveTo(p, dp.x, dp.y, 400);
        const pick = await evaluate(p, `(() => {
          const sel = document.getElementById('runpick'), at = document.querySelector('.daypick').getBoundingClientRect();
          const m = document.createElement('div'); m.id = '__cap-menu';
          m.style.cssText = 'position:fixed;right:' + (innerWidth - at.right) + 'px;top:' + (at.bottom + 4) + 'px;width:300px;z-index:2147483640;background:#fff;color:#0E1B2E;border-radius:8px;box-shadow:0 2px 6px rgba(14,27,46,.14),0 12px 32px rgba(14,27,46,.22);padding:5px 0;font:14px/1.2 Figtree,-apple-system,sans-serif';
          let hit = null;
          for (const g of sel.querySelectorAll('optgroup')) {
            const h = document.createElement('div'); h.textContent = g.label; h.style.cssText = 'padding:4px 12px 2px;font-weight:600;color:#5B6676'; m.appendChild(h);
            for (const o of g.querySelectorAll('option')) { const r = document.createElement('div'); r.textContent = (o.selected ? '✓ ' : '\\u2003') + o.textContent; r.dataset.v = o.value; r.style.cssText = 'padding:2px 10px;white-space:nowrap;border-radius:4px;margin:0 5px'; m.appendChild(r); if (o.value === 'v2-2027-01-19') hit = r; }
          }
          document.documentElement.appendChild(m);
          const b = hit.getBoundingClientRect(); return { x: b.left + 90, y: b.top + b.height / 2 };
        })()`);
        await sleep(700);
        await moveTo(p, pick.x, pick.y, 600);
        await evaluate(p, "document.querySelector('#__cap-menu [data-v=\"v2-2027-01-19\"]').style.cssText += ';background:#2F6BFF;color:#fff'");
        await sleep(500);
        this.rec.cut();   // the storm day loads off camera
        await evaluate(p, "document.getElementById('__cap-menu').remove(); const s = document.getElementById('runpick'); s.value = 'v2-2027-01-19'; s.dispatchEvent(new Event('change'))");
        await waitFor(p, "location.search.includes('2027-01-19') && document.readyState !== 'loading'", 30000, 'the storm day to open');
        await ready(p, 3000); await place(p, 600, 260); await evaluate(p, "document.getElementById('s5').click(); App.setPlaying(true)");
        await this.rec.resume();
        await go(p, '#menu-btn', 500);
        await moveTo(p, 640, 330, 600); await sleep(1500);
      } },

    { id: '11-explorer', beat: 12, dsf: 1.5, seconds: 8, url: `explorer/?run=${RUN}`,
      captions: [['Every record, explorable', 0.2, 3.4], ['Filter, group, download as CSV', 3.4, 7.9]],
      async setup(p) { await waitFor(p, "document.querySelector('.rows .rr')", 120000, 'the explorer'); await evaluate(p, 'document.fonts.ready.then(() => 1)'); await place(p, 480, 300); await sleep(1200); },
      async run(p) {
        await go(p, '#filters-btn, [aria-controls="filters"], .fbtn', 300); await sleep(150);
        const f = await spot(p, 'input[data-f="fail"]', { scroll: true }); await moveTo(p, f.x, f.y, 300); await click(p);
        await sleep(350); await press(p, 'Escape', 'Escape');
        await waitFor(p, "document.querySelector('[data-export]')", 10000, 'the CSV button');
        // the CSV button is under the rows (there isn't one in the grouped view), so it comes first
        await evaluate(p, "document.querySelector('[data-export]').scrollIntoView({ block: 'center', behavior: 'smooth' })");
        await sleep(450);
        const x = await spot(p, '[data-export]'); await moveTo(p, x.x, x.y, 350);   // pointed at, not clicked: it would download a file
        await sleep(500);
        await evaluate(p, "document.querySelector('label[for=m-group]').scrollIntoView({ block: 'start', behavior: 'instant' })");
        await sleep(150);
        await go(p, 'label[for="m-group"]', 350); await sleep(1100);
      } },

    { id: '12a-agents', beat: 13, dsf: 1.8, seconds: 3.2, url: 'llms.txt',
      captions: [['Readable by people and AI agents', 0.2, 3.2]], joinNext: true,
      async setup(p) { await sleep(1000); await evaluate(p, "document.body.style.cssText += ';margin:18px;background:#fff'; const s = document.querySelector('pre'); if (s) s.style.cssText += ';font:15px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap'"); await hideCursor(p); await sleep(600); },
      async run(p) { await sleep(900); await evaluate(p, "window.scrollTo({ top: 260, behavior: 'smooth' })"); await sleep(2200); } },
    { id: '12b-copy', beat: 13, dsf: 1.5, seconds: 3.3, url: `?intro=0&run=${RUN}#record=R0093156`,
      captions: [['Readable by people and AI agents', 0, 3.1]], captionHeld: true,
      init: "Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.resolve() } });",
      async setup(p) { await waitFor(p, "App.S.selId === 'R0093156'", 120000, 'the record'); await ready(p, 1200); await spot(p, '#sheet [data-copyai]', { scroll: true }); await place(p, 330, 250); await sleep(500); },
      async run(p) { await sleep(300); await go(p, '#sheet [data-copyai]', 800); await sleep(2200); } },

    { id: '13a-night-map', beat: 14, seconds: 3.2, url: 'archive/m1-night-map/',
      captions: [["Claude's first view.", 0.2, 3.2]],
      async setup(p) { await waitFor(p, "/RECORDS SO FAR/i.test(document.body.innerText) && !/loading/i.test(document.body.innerText)", 120000, 'the night map'); await hideCursor(p); await sleep(6000); },
      async run() {} },
    { id: '13b-chosen', beat: 14, seconds: 3.4, url: '?intro=0#t=482',
      captions: [['The one I chose.', 0.1, 3.3]],
      async setup(p) { await ready(p); await clickTimes(p, 'zout', 1); await evaluate(p, "document.getElementById('s1').click(); App.setPlaying(true)"); await hideCursor(p); await turnMini(p, 2.4); await sleep(1500); },
      async run() {} },

    { id: '14-end', beat: 15, card: true, seconds: 3.5,
      captions: [], text: [SITE, 'Designed by Jason James · built with Claude'] },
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
// captions stay inside the central 80% (108–972), in the band above the page
function captionHTML(text, size = 56) {
  return `<div style="position:absolute;left:108px;right:108px;top:108px;height:${STAGE_TOP - 116}px;display:flex;justify-content:center;align-items:center">
    <div style="background:rgba(0,0,0,.7);color:#fff;font:700 ${size}px/1.14 ${SANS};padding:12px 28px;border-radius:16px;text-align:center;text-wrap:balance">${esc(text)}</div></div>`;
}
const cardHTML = ([url, by]) => `<div style="position:absolute;inset:0;background:#0E1B2E;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px;color:#fff;font-family:${SANS};text-align:center">
  <div style="font-weight:700;font-size:56px">${esc(url)}</div><div style="font-weight:700;font-size:54px;line-height:1.3;color:#C9D3E3">${esc(by).replace(' · ', ' ·<br>')}</div></div>`;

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
  sh.captions.forEach(([, a, b], i) => {
    args.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', pngs.captions[i]);
    // a caption held across two shots fades only at its own ends
    const fin = sh.captionHeld ? '' : `,fade=t=in:st=${a}:d=${FADE}:alpha=1`;
    const fout = sh.joinNext ? '' : `,fade=t=out:st=${(b - FADE).toFixed(2)}:d=${FADE}:alpha=1`;
    chain += `;[${i + 1}:v]format=rgba${fin}${fout}[c${i}];[${last}][c${i}]overlay=0:0:format=auto:enable='between(t,${a},${b})'[o${i}]`;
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
    if (sh.card) { set.card = path.join(WORK, 'card.png'); jobs.push([set.card, cardHTML(sh.text)]); }
    pngs.set(sh.id, set);
  }
  const title = path.join(WORK, 'title.png');
  jobs.push([title, captionHTML('One day in Medianville', 66)]);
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
  const card = list.at(-1);
  cues.push({ text: card.text.join('\n'), from: starts.at(-1) + XFADE, to: total });
  writeFileSync(path.join(OUT, 'captions.srt'), cues.map((c, i) => `${i + 1}\n${stamp(c.from)} --> ${stamp(c.to)}\n${c.text}\n`).join('\n'));

  // the thumbnail: the Miniature from the first shot, with one short title
  const thumb = path.join(OUT, 'thumbnail.jpg');
  run('ffmpeg', ['-y', '-v', 'error', '-ss', String(HANDLE + 1), '-i', path.join(CLIPS, '01-miniature.mp4'), '-i', title,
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

  // the cut without words: the page only (no caption band), ending before the archive comparison, which needs its captions
  const plain = path.join(OUT, 'medianville-features-no-text.mp4');
  const plainEnd = starts[list.findIndex((sh) => sh.id === '13a-night-map')];
  run('ffmpeg', ['-y', '-v', 'error', '-i', mp4, '-t', plainEnd.toFixed(2), '-vf', `crop=${SIZE}:${STAGE_H}:0:${STAGE_TOP}`,
    ...X264, '-crf', '18', '-preset', 'medium', '-c:a', 'copy', '-movflags', '+faststart', plain]);

  writeFileSync(path.join(OUT, 'alt-text.txt'), ALT + '\n');
  writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify(list.map((sh, i) => ({ id: sh.id, beat: sh.beat, start: +starts[i].toFixed(2), seconds: sh.seconds, captions: sh.captions.map(([text, a, b]) => ({ text, from: +(starts[i] + a).toFixed(2), to: +(starts[i] + b).toFixed(2) })) })), null, 1));
  const probe = run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,channels:format=duration,size', '-of', 'default=noprint_wrappers=1', mp4]);
  console.log(probe.trim());
  console.log(`thumbnail ${(statSync(thumb).size / 1024).toFixed(0)} KB; everything is in ${path.relative(process.cwd(), OUT) || OUT}/`);
}

const ALT = 'A silent, captioned tour of Medianville, a simulated American city of about 100,000 people with no real people in it. '
  + 'It opens on a miniature 3D model of the city slowly turning at noon, then zooms into one household that lives alone in poverty: at 11:23 a.m. its debit card is declined for gas and it pays cash, and at 6:05 p.m. it gives up on groceries. '
  + 'The tour shows the layers of circumstances behind that day, ribbons of money moving between districts, a tapped car or walker opening its record, public services and unpaid work, playback running into the night, a printed-style map, a street-level full-scale city, a street search that leads to one store\u2019s day, a switch to a winter storm day, a searchable table of every record, a plain-text page and a copy button for AI agents, and the first night-map view beside the miniature that replaced it. '
  + `It ends on ${SITE}, designed by Jason James and built with Claude.`;

// ─── main ─────────────────────────────────────────────────────────────────────────────────────────────────────────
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
