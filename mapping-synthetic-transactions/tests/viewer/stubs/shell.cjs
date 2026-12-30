// The real page (markup, styles, shell, map sheet, day) with both 3D cities replaced by stand-ins that keep a camera and draw nothing: for
// tests of the controls, the details, Find, the address and the browser's Back and Forward, which software WebGL would make many times slower.
//   start({ day, hash, query, width, height, hasTouch, isMobile, init, context }) -> { page, ctx, log, url, letDay, stop }
//   day: true waits for the real day; 'held' keeps it on its way, with the sample day playing, until letDay(); 'fail' refuses it
// window.__street = true puts the stand-in Full scale on a street.
const fs = require('fs'), path = require('path');
const { chromium, ROOT, serve, open, waitDay } = require('../helper.cjs');
const CITY = `(name) => {
  const box = () => document.getElementById('scene').getBoundingClientRect(), ang = { heading: -0.5, pitch: 40 }, cam = { x: 0, z: 0, h: 900, heading: 0, pitch: 40 }, no = () => null, nothing = () => {};
  return { name, ready: true, mount: nothing, frame: nothing, onRecord: nothing, reset: nothing, rest: nothing, leave: nothing, ring: nothing, outline: nothing, outlined: no, info: no, marked: () => true,
    pickPlace: no, pickPin: no, pickMover: no, setMoverHover: nothing, followMover: () => false, stopFollow: () => false, moverStats: no, pathPoint: () => [200, 200], project: () => [200, 200], groundAt: no,
    panPx: nothing, zoomAt(f) { if (name === 'mini') App.cam.zoom = Math.max(App.ZMIN, Math.min(App.ZMAX, App.cam.zoom * f)); else cam.h /= f; }, turn(r) { ang.heading += r; }, tilt(d) { ang.pitch += d; }, northUp() { ang.heading = 0; }, resetAngle: nothing, angle: () => ({ ...ang }),
    setBlur: nothing, setQuality: nothing, setTiltShift: nothing, setCrowd: nothing, size: () => [box().width, box().height], load: async () => {},
    getCam: () => ({ ...cam }), setCam(c) { Object.assign(cam, c); }, target: () => [cam.x, cam.z], footprint: () => [[-300, -300], [300, -300], [300, 300], [-300, 300]].map(([x, z]) => [cam.x + x, cam.z + z]), flyTo(o) { Object.assign(cam, { x: o.x, z: o.z, h: o.h || cam.h }); },
    isStreet: () => !!window.__street, walk: nothing, backUp() { window.__street = false; }, sunHeading: () => 0, firstFrame: no, flying: () => false, detailH: () => 900, canvasBox: no, districtFrame: no };
}`;
async function start(o = {}) {
  const site = o.site || await serve({ opening: !!o.opening }), browser = o.browser || await chromium.launch();
  const { ctx, page, log } = await open(site.url, browser, { throttle: false, ...o });
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), a = src.indexOf('<script type="module">// ===== Medianville in Motion v3 · Miniature view'), b = src.indexOf('</script>', a);
  if (a < 0) throw new Error('the Miniature’s module was not found in index.html');
  const html = `${src.slice(0, a)}<script type="module">window.MiniView = (${CITY})('mini'); if (window.App && App.onMiniReady) App.onMiniReady();${src.slice(b)}`;
  await ctx.route((u) => /^\/(index\.html)?$/.test(u.pathname), (rt) => rt.fulfill({ body: html, contentType: 'text/html' }));
  await ctx.route('**/city/fullscale.js', (rt) => rt.fulfill({ body: `window.FullView = (${CITY})('full');`, contentType: 'application/javascript' }));
  await ctx.route('https://fonts.g*/**', (rt) => rt.fulfill({ body: '', contentType: 'text/css' }));
  let letDay = () => {}; const later = new Promise((r) => { letDay = r; });
  if (o.day !== true) await ctx.route('**/*.zip*', async (rt) => { if (o.day === 'fail') rt.fulfill({ status: 404, body: '' }); else { await later; rt.continue().catch(() => {}); } });
  if (o.init) await page.addInitScript(o.init);
  await page.goto(site.url + (o.query ?? '?intro=0') + (o.hash || ''), { waitUntil: 'domcontentloaded', timeout: 120000 });
  await ready(page, o.day === true);
  return { page, ctx, log, browser, url: site.url, letDay, stop: async () => { await browser.close(); site.srv.close(); } };
}
// the page is up (after a reload too), and the day in
async function ready(page, day) {
  await page.waitForFunction(() => window.App && App.views && App.views.mini && document.querySelector('#dtabs').children.length, null, { timeout: 120000, polling: 100 });
  if (day) { await waitDay(page, 300000); await page.waitForFunction(() => App.Hash.ready, null, { timeout: 60000, polling: 100 }); }
}
module.exports = { start, ready, ROOT };
