// Retakes every picture for the shareable page (one-day/) and the link previews, from this folder as it is on disk:
//   node tools/capture_one_day.cjs [scenes|preview|site|swipe ...]      default: all. About ten minutes on a computer with no GPU
//   scenes    one-day/<scene>.webp (phone) and <scene>-wide.webp, one per place and time (ONLY=home,night takes just those)
//   preview   one-day/preview.jpg (1800×945), the page's own link preview
//   site      share.jpg (1800×945), the main site's link preview, and thumbnail.webp (1600×1000), the playground's card
//   swipe     social/out/one-family-one-day.pdf, six 4:5 pages for a LinkedIn document post; it stops at the declined card (social/out/ is not committed)
// Run it again after any change to how the city looks. The words on the pictures are in this file; the page's own are in one-day/index.html.
const fs = require('fs'), path = require('path');
const { chromium, serve, open, waitDay, ROOT } = require('../tests/viewer/helper.cjs');
const { execFileSync } = require('child_process');
const want = process.argv.slice(2).length ? process.argv.slice(2) : ['scenes', 'preview', 'site', 'swipe'];
const OUT = path.join(ROOT, 'one-day'), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'one-day-'));
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const HOME = 'H35523';
// the place each picture is centred on: the family's home, or an organization of the plan
const SCENES = [
  { name: 'coffee', at: 'O0193', t: 424, h: 130, heading: 1 }, { name: 'school', at: 'O1093', t: 500, h: 170, heading: 0.4 }, { name: 'prek', at: HOME, t: 495, h: 130, heading: 0.4 },
  { name: 'store', at: 'O0060', t: 552, h: 170, heading: 0.4 }, { name: 'pickup', at: 'O1093', t: 918, h: 170, heading: 2.2 }, { name: 'home', at: HOME, t: 1254, h: 120, heading: 2.2 }, { name: 'night', at: HOME, t: 1300, h: 200, heading: 0.4 },
];
const save = (png, out, q, size) => execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\np,o,q,w,h=sys.argv[1:]\ni=Image.open(p).convert("RGB")\nif int(w): i=i.resize((int(w),int(h)),Image.LANCZOS)\ni.save(o,quality=int(q),**({"method":6} if o.endswith("webp") else {"optimize":True,"progressive":True}))', png, out, String(q), ...(size || [0, 0]).map(String)]);
const data = (f) => `data:image/${/jpg$/.test(f) ? 'jpeg' : path.extname(f).slice(1)};base64,` + fs.readFileSync(f).toString('base64');

async function settle(page) { let last = '', same = 0; for (let i = 0; i < 80 && same < 3; i++) { const s = await page.evaluate(() => { const st = FullView._state(); return st.pending + ':' + st.detail.length + ':' + st.chunks; }); if (s === last) same++; else { same = 0; last = s; } await page.waitForTimeout(500); } await page.waitForTimeout(800); }
async function city(browser, url, vp, bare, flags) {
  const o = await open(url, browser, vp), p = o.page; await p.goto(url + '?intro=0'); await waitDay(p);
  await p.evaluate(async () => { App.setPlaying(false); await import('./city/fullscale.js'); const v = window.FullView; v.mount(document.getElementById('L-full')); App.views.full = v; const s = App.setView('full'); await v.load(); await s; v.autoQuality = false; v.setQuality('high'); await MVPlan.loadAddresses(); });
  if (!flags) await p.evaluate(() => { MVPlan.syncPins = () => new Map(); });
  if (bare) await p.evaluate(() => { const st = document.createElement('style'); st.textContent = 'body.shot *{visibility:hidden!important} body.shot #L-full, body.shot #L-full canvas{visibility:visible!important} body.shot #L-full{position:fixed!important;inset:0!important;z-index:9999}'; document.head.appendChild(st); document.body.classList.add('shot'); dispatchEvent(new Event('resize')); });
  return o;
}
async function aim(page, s) { await page.evaluate((s) => { const p = MVPlan.addr.hh.get(s.at) || MVPlan.addr.org.get(s.at); App.seek(s.t); FullView.setCam({ x: p.x, z: p.z, h: s.h, heading: s.heading, pitch: s.pitch || 30 }); }, s); await settle(page); }

async function scenes(browser, url) {
  await Promise.all([['', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['-wide', { width: 1440, height: 900, deviceScaleFactor: 1 }]].map(async ([tail, vp]) => {
    const o = await city(browser, url, vp, true);
    for (const s of SCENES.filter((s) => !process.env.ONLY || process.env.ONLY.split(',').includes(s.name))) { await aim(o.page, s); const f = path.join(TMP, s.name + tail + '.png'); await o.page.screenshot({ path: f }); save(f, path.join(OUT, s.name + tail + '.webp'), 74); console.log(s.name + tail, fs.statSync(path.join(OUT, s.name + tail + '.webp')).size >> 10, 'KB'); }
    if (o.log.errors.length) console.log(o.log.errors.slice(0, 3)); await o.ctx.close();
  }));
}
const FONT = '<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=block" rel="stylesheet"><style>*{box-sizing:border-box;margin:0}body{font-family:Figtree,system-ui,sans-serif;color:#fff;background:#0E1B2E;-webkit-print-color-adjust:exact}img{display:block;object-fit:cover}</style>';
async function flat(browser, html, size, scale) { const p = await browser.newPage({ viewport: size, deviceScaleFactor: scale || 1 }); await p.setContent(FONT + html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); if (!await p.evaluate(() => [...document.fonts].some((f) => f.family.includes('Figtree') && f.status === 'loaded'))) console.log('Figtree did not load: the words are in the system font'); return p; }

const WIDE = { width: 1200, height: 630, deviceScaleFactor: 1.5 };
async function card(browser, html, out) { const p = await flat(browser, html, { width: 1200, height: 630 }, 1.5), f = path.join(TMP, path.basename(out) + '.png'); await p.screenshot({ path: f }); save(f, out, 86); await p.close(); console.log(path.basename(out), fs.statSync(out).size >> 10, 'KB'); }
async function preview(browser, url) {
  const o = await city(browser, url, WIDE, true), f = path.join(TMP, 'p-store.png'); await aim(o.page, { at: 'O0060', t: 552, h: 110, heading: 0.4, pitch: 24 }); await o.page.screenshot({ path: f }); await o.ctx.close();
  await card(browser, `<div style="position:relative;width:1200px;height:630px;overflow:hidden"><img src="${data(f)}" style="position:absolute;right:-150px;top:0;width:1200px;height:630px"><div style="position:absolute;left:0;top:0;bottom:0;width:660px;background:#0E1B2E;padding:56px 60px;display:flex;flex-direction:column"><div style="font-size:38px;font-weight:600">9:12 a.m. in a simulated city</div><div style="font-size:82px;line-height:1.08;font-weight:700;letter-spacing:-.02em;margin-top:22px"><span style="color:#FFC3CE">Card declined.</span><br>$122.78 of groceries.</div><div style="margin-top:auto;font-size:42px;font-weight:600">Follow one family’s day →</div></div></div>`, path.join(OUT, 'preview.jpg'));
}
const opening = async (o) => { await o.page.evaluate(() => { App.seek(495); FullView.setCam({ x: 620, z: 1330, h: 60, pitch: 11, heading: 0.35 }); }); await settle(o.page); };
async function site(browser, url) {
  await Promise.all([(async () => { const o = await city(browser, url, WIDE, true, true), f = path.join(TMP, 'p-down.png'); await opening(o); await o.page.screenshot({ path: f }); await o.ctx.close();
    await card(browser, `<div style="position:relative;width:1200px;height:630px;overflow:hidden"><img src="${data(f)}" style="width:1200px;height:630px"><div style="position:absolute;left:0;right:0;bottom:0;background:#0E1B2E;padding:26px 48px 30px"><div style="font-size:64px;line-height:1.05;font-weight:700;letter-spacing:-.02em">Medianville</div><div style="font-size:40px;line-height:1.2;font-weight:500;margin-top:6px">One day of transactions in a simulated city</div></div></div>`, path.join(ROOT, 'share.jpg')); })(),
  (async () => { const o = await city(browser, url, { width: 1440, height: 900, deviceScaleFactor: 1.25 }, false, true), f = path.join(TMP, 'thumb.png'); await opening(o); await o.page.screenshot({ path: f }); await o.ctx.close(); save(f, path.join(ROOT, 'thumbnail.webp'), 82, [1600, 1000]); })()]);
}

async function swipe(browser) {
  const P = [['prek', 'A made-up American city', 'One family, one day of transactions', 'Swipe through their Wednesday →'], ['coffee', '7:04 a.m.', 'Coffee, $4.99', 'On a credit card, at the gas station.'], ['school', '7:39 a.m.', 'School drop-off, no pay', 'An 11-minute wait. Unpaid work counts here too.'],
    ['school', '8:20 a.m.', 'A day of fourth grade, $97.90', 'Paid for by the public.'], ['store', '9:12 a.m.', 'Card declined, $122.78', 'The week’s groceries. The day began with $117.34 in checking.', '#FFC3CE'], ['store', 'Three minutes later', 'What did they do next?', 'The link in this post picks up their day from here.']];
  const page = ([img, t, big, small, c], k) => `<section style="position:relative;width:1080px;height:1350px;overflow:hidden;break-after:page"><img src="${data(path.join(OUT, img + '-wide.webp'))}" style="position:absolute;left:0;top:0;width:1080px;height:890px;object-position:50% 50%"><div style="position:absolute;left:44px;top:44px;background:#0E1B2E;border-radius:99px;padding:14px 32px;font-size:36px;font-weight:600">Simulated transactions</div><div style="position:absolute;right:44px;top:44px;background:#0E1B2E;border-radius:99px;padding:14px 28px;font-size:36px;font-weight:600">${k + 1} of ${P.length}</div><div style="position:absolute;left:0;right:0;top:890px;bottom:0;background:#0E1B2E;padding:50px 64px"><div style="font-size:46px;font-weight:600;color:${c || '#fff'}">${t}</div><div style="font-size:78px;line-height:1.08;font-weight:700;letter-spacing:-.02em;margin-top:12px">${big}</div><div style="font-size:46px;line-height:1.3;margin-top:20px">${small}</div></div></section>`;
  const p = await flat(browser, '<style>@page{size:1080px 1350px;margin:0}</style>' + P.map(page).join(''), { width: 1080, height: 1350 });
  const dir = path.join(ROOT, 'social', 'out'); fs.mkdirSync(dir, { recursive: true }); const f = path.join(dir, 'one-family-one-day.pdf');
  await p.pdf({ path: f, width: '1080px', height: '1350px', printBackground: true, pageRanges: `1-${P.length}` }); await p.close(); console.log(path.relative(ROOT, f), fs.statSync(f).size >> 10, 'KB');
}

(async () => {
  const { srv, url } = await serve({ opening: true }), browser = await chromium.launch({ args: ARGS });
  try { for (const [k, fn] of Object.entries({ scenes, preview, site, swipe })) if (want.includes(k)) await fn(browser, url); } finally { await browser.close(); srv.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
})().catch((e) => { console.error(e); process.exit(1); });
