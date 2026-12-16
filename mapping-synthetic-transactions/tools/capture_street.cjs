// Street-level screenshots of Full scale (decision 3.67): the camera at eye height (about 2 m) on a street, looking along it, at noon.
// Software WebGL here: the frame times it prints are the software renderer's only.
//
//   node tools/capture_street.cjs <out dir>
//   env: ONLY=D1,D3 (districts), WIDTHS=1440,390, T=720 (sim minute), EYE=2 (metres), OFF=3 (metres right of the road's centre line), BACK=1 (look the other way along the street),
//        AT=x,z (aim at the road nearest this plan point; one district only)
// Aims are the street each district's era kit is drawn from: D1 East College Hill Avenue (the shop row), D2 Larkin Avenue, D3 Fox Hollow, D4 Ashford Mills,
// D5 Buttonwood Street, D6 County Rd 12 (a farmstead).
const fs = require('fs'), path = require('path');
const { chromium, serve, open } = require('../tests/viewer/helper.cjs');

const AIM = { D1: { road: 'East College Hill Avenue' }, D2: { road: 'Larkin Avenue' }, D3: { nb: 'Fox Hollow' }, D4: { nb: 'Ashford Mills' }, D5: { road: 'Buttonwood Street' }, D6: { road: 'County Rd 12' } };

// the road nearest the thickest cluster of the aim's buildings: its centre point and direction
const aimFn = (spec) => {
  const C = MVPlan.county, bl = [...MVPlan.addr.bld.values()];
  let pts;
  if (spec.at) pts = [spec.at];
  else if (spec.road) pts = bl.filter((b) => (b.address || '').includes(spec.road)).map((b) => [b.x, b.z]);
  else pts = bl.filter((b) => b.nb === spec.nb).map((b) => [b.x, b.z]);
  let best = pts[0], bn = -1;
  for (const p of pts) { let n = 0; for (const q of pts) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 120) n++; if (n > bn) { bn = n; best = p; } }
  let near = null, nd = 1e9;
  for (const r of C.roads) for (let i = 1; i < r.pts.length; i++) {
    const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((best[0] - ax) * dx + (best[1] - az) * dz) / L2)), x = ax + dx * t, z = az + dz * t, d = Math.hypot(best[0] - x, best[1] - z);
    if (d < nd && r.kind !== 'route' && r.kind !== 'highway') { const L = Math.sqrt(L2); nd = d; near = { x, z, ux: dx / L, uz: dz / L, name: r.name }; }
  }
  return near;
};

async function settle(page, ms = 240000) {
  const t0 = Date.now(); let last = '', same = 0;
  while (Date.now() - t0 < ms) {
    const s = await page.evaluate(() => { const st = FullView._state(); return st.pending + ':' + st.detail.length + ':' + st.chunks; });
    if (s === last) { if (++same >= 4) break; } else { same = 0; last = s; }
    await page.waitForTimeout(1500);
  }
}
const frameMs = (page) => page.evaluate(() => new Promise((res) => { const ts = []; const f = (t) => { ts.push(t); if (ts.length < 6) requestAnimationFrame(f); else res((ts[5] - ts[1]) / 4); }; requestAnimationFrame(f); }));

(async () => {
  const dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true });
  const ds = (process.env.ONLY || 'D1,D2,D3,D4,D5,D6').split(','), widths = (process.env.WIDTHS || '1440,390').split(',').map(Number);
  const T = +(process.env.T || 720), EYE = +(process.env.EYE || 2), OFF = +(process.env.OFF || 3), flip = !!process.env.BACK;
  const { srv, url } = await serve(); const browser = await chromium.launch(), report = [];
  try {
    for (const w of widths) {
      const h = w < 600 ? 844 : 900, o = await open(url, browser, { width: w, height: h, isMobile: w < 600, hasTouch: w < 600 });
      await o.page.goto(url + '?intro=0'); await o.page.waitForTimeout(2500);
      await o.page.evaluate(async () => { await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; App.setView('full'); await v.load(); v.autoQuality = false; App.setPlaying(false); v.setQuality('high'); await MVPlan.loadAddresses(); });
      for (const d of ds) {
        const a = await o.page.evaluate(aimFn, process.env.AT ? { at: process.env.AT.split(',').map(Number) } : AIM[d]);
        // the eye stands OFF m to the right of the centre line, looking along the street; the camera's target is where the pitch-4 ray meets the ground
        const dir2 = flip ? -1 : 1, ux = a.ux * dir2, uz = a.uz * dir2, heading = Math.atan2(-ux, -uz);
        const ex = a.x - uz * OFF, ez = a.z + ux * OFF; // right of travel on a plan with north up (+z south) is (-uz, ux)
        const back = EYE / Math.tan(4 * Math.PI / 180), cam = { x: ex - Math.sin(heading) * back, z: ez - Math.cos(heading) * back, h: EYE, heading, pitch: 2 };
        await o.page.evaluate(([c, t]) => { App.seek(t); FullView.setCam(c); }, [cam, T]);
        await settle(o.page); await o.page.waitForTimeout(2500);
        const s = { d, w, road: a.name, t: T, eye: [Math.round(ex), Math.round(ez)], heading: +heading.toFixed(2), file: `${d.toLowerCase()}-street-noon-${w}.png` };
        s.frameMsSoftware = Math.round(await frameMs(o.page)); s.cam = await o.page.evaluate(() => FullView.getCam());
        s.scrollX = await o.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        await o.page.screenshot({ path: path.join(dir, s.file) }); s.errors = o.log.errors.slice(); report.push(s); console.log(JSON.stringify(s));
      }
      await o.ctx.close();
    }
  } finally { await browser.close(); srv.close(); fs.writeFileSync(path.join(dir, 'shots.json'), JSON.stringify(report, null, 1)); }
})().catch((e) => { console.error(e); process.exit(1); });
