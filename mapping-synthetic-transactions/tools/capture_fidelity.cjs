// Matched screenshots of the era kits lab and Full scale, for the fidelity passes (fidelity 3).
// The same camera (pitch, and a distance scaled for the two fields of view, so the same width of street fills the frame)
// and the same minute in both. Software WebGL here: the frame times it prints are the software renderer's only.
//
//   node tools/capture_fidelity.cjs <out dir> <plan>      plan: scope | check | tab | lights | a JSON file of shots
//   lights: Full scale at dusk (1110) and night (1230), one camera per district (env VIEWS=low,mid; default low), for the street-light pass (decision 3.66)
//   env: ONLY=D1,D3 (districts), WIDTHS=1440,390, TARGETS=lab,full, AT=x,z (aim at the road nearest this plan point) or AT=x,z,heading (at the point itself, e.g. a farmstead)
//
// A shot: { d: 'D1'…'D6', target: 'lab' | 'full', t: sim minute, view: 'low' | 'mid' | 'tab', w, h }
// low: 12° pitch, the lab at 240 m (Full scale's lowest: 40 m up); mid: 38° pitch, the lab at 200 m.
// Full scale's aim comes from the plan: the street or neighbourhood the lab's kit is drawn from, at its thickest buildings.
const fs = require('fs'), path = require('path');
const { chromium, serve, open } = require('../tests/viewer/helper.cjs');

const LAB = { D1: 'pelham', D2: 'larkin', D3: 'fox-hollow', D4: 'ashford-mills', D5: 'dunmore', D6: 'route-9' };
// where in the plan each lab street stands: a road by name, a neighbourhood by name, or a landmark id
// D1: the street with the most of the Pelham kit's shops (Downtown's towers would fill a low view at the courthouse); D5: the street
// with the most Dunmore-kit houses (the neighbourhood's thickest spot is its mobile-home park); D6: the road with the most farmsteads
const AIM = { D1: { road: 'East College Hill Avenue' }, D2: { road: 'Larkin Avenue' }, D3: { nb: 'Fox Hollow' }, D4: { nb: 'Ashford Mills' }, D5: { road: 'Buttonwood Street' }, D6: { road: 'County Rd 12' } };
const VIEWS = { low: { pitch: 12, lab: 240 }, mid: { pitch: 38, lab: 200 } };
const FOVK = Math.tan(12 * Math.PI / 180) / Math.tan(15 * Math.PI / 180); // lab 24° → Full scale 30°
const TIMES = { noon: 720, dusk: 1110, night: 1230 };

function plan(kind) {
  const ds = (process.env.ONLY || 'D1,D2,D3,D4,D5,D6').split(','), out = [];
  const targets = (process.env.TARGETS || 'lab,full').split(',');
  const widths = (process.env.WIDTHS || (kind === 'scope' ? '1440' : '1440,390')).split(',').map(Number);
  const times = kind === 'scope' ? ['noon', 'dusk'] : kind === 'lights' ? ['dusk', 'night'] : ['noon', 'night'];
  const views = kind === 'lights' ? (process.env.VIEWS || 'low').split(',') : null;
  for (const d of ds) for (const w of widths) for (const target of (kind === 'scope' ? targets : ['full'])) for (const tn of times) for (const view of (kind === 'scope' && target === 'lab' ? ['street', 'low', 'mid'] : views || ['low', 'mid']))
    out.push({ d, target, t: TIMES[tn], tn, view, w, h: w < 600 ? 844 : 900 });
  if (kind === 'tab') return widths.map((w) => ({ d: 'D1', target: 'full', t: 720, tn: 'noon', view: 'tab', w, h: w < 600 ? 844 : 900 }));
  return out;
}

const name = (s) => `${s.d.toLowerCase()}-${s.target}-${s.view}-${s.tn}-${s.w}.png`;

async function labShot(browser, url, s, dir) {
  const { ctx, page, log } = await open(url, browser, { width: s.w, height: s.h, isMobile: s.w < 600, hasTouch: s.w < 600, throttle: false });
  const lab = path.join(__dirname, '..', 'labs', 'era-kits', 'index.html');
  await page.route('**/labs/era-kits/index.html', (rt) => {
    const src = fs.readFileSync(lab, 'utf8').replace(/(function setCam\(c, snap\) \{[^\n]*\n)/, '$1window.__lab = { ST, VIEW, setCam, get S() { return CURS; } };\n');
    rt.fulfill({ body: src, contentType: 'text/html' });
  });
  await page.goto(url + 'labs/era-kits/index.html#' + LAB[s.d]);
  await page.waitForFunction(() => window.__lab && window.__lab.S, null, { timeout: 120000 });
  const v = VIEWS[s.view];
  // mid: the lab's own overview heading; low: the heading of its street-level eye (along the main street), as low as Full scale goes;
  // street: the lab's own street level (1.7 m), which Full scale cannot reach (its lowest camera is 40 m up), for reference only
  await page.evaluate(([t, view, pitch, dist]) => {
    const L = window.__lab, c = L.S.cam, st = L.S.street, d = Math.hypot(st[0] - st[3], st[1] - st[4]), eh = Math.atan2(st[0] - st[3], st[1] - st[4]);
    L.ST.t = t; L.ST.paused = true;
    if (view === 'street') L.street(); else if (view === 'low') L.setCam({ tx: st[3], tz: st[4], heading: eh, pitch, dist }, true); else L.setCam({ tx: c.tx, tz: c.tz, heading: c.heading, pitch, dist }, true);
  }, [s.t, s.view, (v || {}).pitch, (v || {}).lab]);
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(dir, name(s)) });
  await ctx.close();
  return { errors: log.errors };
}

async function fullPage(browser, url, w, h) {
  const o = await open(url, browser, { width: w, height: h, isMobile: w < 600, hasTouch: w < 600 });
  await o.page.goto(url + '?intro=0'); await o.page.waitForTimeout(2500);
  await o.page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); v.setQuality('high'); await MVPlan.loadAddresses(); });
  return o;
}

// the plan's own aim for a district: a point on a road at the thickest buildings, and the heading that looks across that road with the sun behind or beside
const aimFn = (spec) => {
  const C = MVPlan.county, bl = [...MVPlan.addr.bld.values()];
  let pts;
  if (spec.at && spec.at.length > 2) return { x: spec.at[0], z: spec.at[1], heading: FullView.sunHeading(720, spec.at[2]), road: 'AT' }; // x,z,heading: aim at the point itself
  if (spec.at) pts = [spec.at];
  else if (spec.landmark) { const l = C.landmarks.find((x) => x.landmark_id === spec.landmark); pts = [[l.x, l.z]]; }
  else if (spec.road) pts = bl.filter((b) => (b.address || '').includes(spec.road)).map((b) => [b.x, b.z]);
  else pts = bl.filter((b) => b.nb === spec.nb).map((b) => [b.x, b.z]);
  let best = pts[0], bn = -1;
  for (const p of pts) { let n = 0; for (const q of pts) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 120) n++; if (n > bn) { bn = n; best = p; } }
  let near = null, nd = 1e9;
  for (const r of C.roads) for (let i = 1; i < r.pts.length; i++) {
    const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((best[0] - ax) * dx + (best[1] - az) * dz) / L2)), x = ax + dx * t, z = az + dz * t, d = Math.hypot(best[0] - x, best[1] - z);
    if (d < nd && r.kind !== 'route' && r.kind !== 'highway') { nd = d; near = { x, z, dx, dz, name: r.name }; }
  }
  const h1 = Math.atan2(-near.dz, near.dx), dev = (h) => { const s = FullView.sunHeading(720, h); return Math.abs(Math.atan2(Math.sin(s - h), Math.cos(s - h))); };
  const heading = [h1, h1 + Math.PI].sort((a, b) => dev(a) - dev(b))[0];
  return { x: near.x, z: near.z, heading: FullView.sunHeading(720, heading), road: near.name };
};

async function settle(page, ms = 240000) {
  const t0 = Date.now(); let last = '', same = 0;
  while (Date.now() - t0 < ms) {
    const s = await page.evaluate(() => { const st = FullView._state(); return st.pending + ':' + st.detail.length + ':' + st.chunks; });
    if (s === last) { if (++same >= 4) break; } else { same = 0; last = s; }
    await page.waitForTimeout(1500);
  }
}

async function frameMs(page) {
  return page.evaluate(() => new Promise((res) => { const ts = []; const f = (t) => { ts.push(t); if (ts.length < 6) requestAnimationFrame(f); else res((ts[5] - ts[1]) / 4); }; requestAnimationFrame(f); }));
}

async function fullShot(page, s, dir) {
  if (s.view === 'tab') {
    await page.evaluate((t) => { App.setPlaying(false); App.seek(t); }, s.t);
    const tab = await page.$('#dtabs button');
    if (tab && await tab.isVisible()) await page.click('#dtabs button:first-child'); else await page.evaluate(() => { const f = FullView.districtFrame('D1'); FullView.flyTo({ ...f, pitch: f.pitch }, { instant: true }); });
    await page.waitForTimeout(5000);
  } else {
    const a = await page.evaluate(aimFn, process.env.AT ? { at: process.env.AT.split(',').map(Number) } : AIM[s.d]);
    if (s.view === 'low') a.heading = await page.evaluate((h) => { const c = [h + 0.61, h - 0.61], dev = (x) => Math.abs(Math.atan2(Math.sin(FullView.sunHeading(720, x) - x), Math.cos(FullView.sunHeading(720, x) - x))); return FullView.sunHeading(720, c.sort((p, q) => dev(p) - dev(q))[0]); }, a.heading); // along the facades, as the lab's street eye looks
    const v = VIEWS[s.view], dist = v.lab * FOVK, h = dist * Math.sin(v.pitch * Math.PI / 180);
    await page.evaluate(([a, h, p, t]) => { App.seek(t); FullView.setCam({ x: a.x, z: a.z, h, heading: a.heading, pitch: p }); }, [a, h, v.pitch, s.t]);
    s.aim = a;
  }
  await settle(page);
  await page.waitForTimeout(2500);
  s.frameMsSoftware = Math.round(await frameMs(page));
  s.cam = await page.evaluate(() => FullView.getCam());
  if (s.view === 'tab') s.landmarkPx = await page.evaluate(() => { const l = MVPlan.county.landmarks.find((x) => x.landmark_id === 'd1-courthouse'); return FullView.project(l.x, 7, l.z).map(Math.round); });
  s.scrollX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  await page.screenshot({ path: path.join(dir, name(s)) });
}

module.exports = { aimFn, fullPage, settle, frameMs, AIM, TIMES };
if (require.main === module) (async () => {
  const [dir, kind] = process.argv.slice(2);
  fs.mkdirSync(dir, { recursive: true });
  const shots = /\.json$/.test(kind) ? JSON.parse(fs.readFileSync(kind, 'utf8')) : plan(kind);
  const { srv, url } = await serve(); const browser = await chromium.launch();
  // resumable: a shot whose file exists is kept (with its old record, if any) unless RESHOOT=1; shots.json is written after every shot
  const jf = path.join(dir, 'shots.json'), old = fs.existsSync(jf) ? JSON.parse(fs.readFileSync(jf, 'utf8')) : [];
  const report = [], pages = new Map(), save = () => fs.writeFileSync(jf, JSON.stringify(report, null, 1));
  try {
    for (const s of shots) {
      if (!process.env.RESHOOT && fs.existsSync(path.join(dir, name(s)))) { report.push(old.find((o) => o.file === name(s)) || { ...s, file: name(s), kept: true }); continue; }
      const t0 = Date.now();
      if (s.target === 'lab') { const r = await labShot(browser, url, s, dir); s.errors = r.errors; }
      else {
        const k = s.w + 'x' + s.h; if (!pages.has(k)) pages.set(k, await fullPage(browser, url, s.w, s.h));
        const o = pages.get(k); await fullShot(o.page, s, dir); s.errors = o.log.errors.slice();
      }
      s.file = name(s); s.secs = Math.round((Date.now() - t0) / 1000);
      console.log(JSON.stringify(s)); report.push(s); save();
    }
  } finally { save(); await browser.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
