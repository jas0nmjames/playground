// Retakes every picture for the shareable page (one-day/) and the link previews, from this folder as it is on disk:
//   node tools/capture_one_day.cjs [scenes|preview|site|swipe ...]      default: all. About four minutes on a computer with no GPU
//   scenes    one-day/<scene>.webp, a- for the first family and b- for the second, one per place and time (ONLY=a-home,b-home takes just those)
//   preview   one-day/preview.jpg (1800×945), the page's own link preview
//   site      share.jpg (1800×945), the main site's link preview, and thumbnail.webp (1600×1000), the playground's card
//   swipe     social/out/two-families-one-day.pdf, six 4:5 pages for a LinkedIn document post (social/out/ is not committed)
// Run it again after any change to how the city looks. The words on the pictures are in this file; the page's own are in one-day/index.html.
const fs = require('fs'), path = require('path');
const { chromium, serve, open, waitDay, ROOT } = require('../tests/viewer/helper.cjs');
const { execFileSync } = require('child_process');
const want = process.argv.slice(2).length ? process.argv.slice(2) : ['scenes', 'preview', 'site', 'swipe'];
const OUT = path.join(ROOT, 'one-day'), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'one-day-'));
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
// who, what and where come from the page itself (tools/one_day.py writes it from one-day/families.json), so a new pair of families needs no change here
let STEPS = [];
async function readPage(browser, url) { const p = await browser.newPage(); await p.goto(url + 'one-day/', { waitUntil: 'domcontentloaded' }); STEPS = await p.$$eval('.step[data-title]', (l) => l.map((s) => ({ at: s.dataset.at, title: s.dataset.title, halves: [...s.querySelectorAll('.half')].map((e) => ({ ...e.dataset, work: e.querySelector('.who b').textContent, about: e.querySelector('.who span').textContent, amount: e.querySelector('h2').textContent, clock: e.querySelector('time').textContent, say: e.querySelector('.rec p').textContent })) }))); await p.close(); }
const minute = (t) => +t.slice(0, 2) * 60 + +t.slice(3), PINK = '#FFC3CE', step = (at) => STEPS.find((s) => s.at === at), didnt = (h) => h.out !== 'completed';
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
  const all = STEPS.flatMap((s) => s.halves.map((x) => ({ name: x.scene, at: x.place, t: minute(x.t), h: +x.h, heading: +x.heading }))), pick = all.filter((s) => !process.env.ONLY || process.env.ONLY.split(',').includes(s.name));
  await Promise.all(['a', 'b'].map(async (fam) => { const l = pick.filter((s) => s.name[0] === fam); if (!l.length) return;
    const o = await city(browser, url, { width: 800, height: 760, deviceScaleFactor: 1.5 }, true);
    for (const s of l) { await aim(o.page, s); const f = path.join(TMP, s.name + '.png'), out = path.join(OUT, s.name + '.webp'); await o.page.screenshot({ path: f }); save(f, out, 72); console.log(s.name, fs.statSync(out).size >> 10, 'KB'); }
    if (o.log.errors.length) console.log(o.log.errors.slice(0, 3)); await o.ctx.close();
  }));
}
const FONT = '<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=block" rel="stylesheet"><style>*{box-sizing:border-box;margin:0}body{font-family:Figtree,system-ui,sans-serif;color:#fff;background:#0E1B2E;-webkit-print-color-adjust:exact}img{display:block;object-fit:cover}</style>';
async function flat(browser, html, size, scale) { const p = await browser.newPage({ viewport: size, deviceScaleFactor: scale || 1 }); await p.setContent(FONT + html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); if (!await p.evaluate(() => [...document.fonts].some((f) => f.family.includes('Figtree') && f.status === 'loaded'))) console.log('Figtree did not load: the words are in the system font'); return p; }

const WIDE = { width: 1200, height: 630, deviceScaleFactor: 1.5 };
async function card(browser, html, out) { const p = await flat(browser, html, { width: 1200, height: 630 }, 1.5), f = path.join(TMP, path.basename(out) + '.png'); await p.screenshot({ path: f }); save(f, out, 86); await p.close(); console.log(path.basename(out), fs.statSync(out).size >> 10, 'KB'); }
// the page's own preview and the swipe post are made from the scenes, so take those first
const pair = (a, b, top, w, h, band, size, small) => `<div style="position:relative;width:${w}px;height:${h}px;display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#fff;overflow:hidden">${[a, b].map(([img, big, under, c]) => `<div style="position:relative"><img src="${data(path.join(OUT, img + '.webp'))}" style="width:100%;height:${h - band}px"><div style="position:absolute;left:0;right:0;bottom:0;height:${band}px;background:#0E1B2E;padding:${size * .5}px ${size * .62}px"><div style="font-size:${size}px;line-height:1.1;font-weight:700;letter-spacing:-.02em;color:${c || '#fff'}">${big}</div><div style="font-size:${small}px;line-height:1.3;margin-top:${small * .4}px">${under}</div></div></div>`).join('')}${top}</div>`;
async function preview(browser) {
  const side = (h) => [h.scene, didnt(h) ? 'Mortgage not paid.' : 'Mortgage paid.', h.amount.replace('.00', ''), didnt(h) ? PINK : ''], [a, b] = step('mortgages').halves.map(side);
  await card(browser, pair(a, b, '<div style="position:absolute;left:0;right:0;top:0;background:#0E1B2E;padding:20px 38px 22px;font-size:46px;font-weight:600">Two simulated families, about the same income</div>', 1200, 630, 214, 60, 54), path.join(OUT, 'preview.jpg'));
}
const opening = async (o) => { await o.page.evaluate(() => { App.seek(495); FullView.setCam({ x: 620, z: 1330, h: 60, pitch: 11, heading: 0.35 }); }); await settle(o.page); };
async function site(browser, url) {
  await Promise.all([(async () => { const o = await city(browser, url, WIDE, true, true), f = path.join(TMP, 'p-down.png'); await opening(o); await o.page.screenshot({ path: f }); await o.ctx.close();
    await card(browser, `<div style="position:relative;width:1200px;height:630px;overflow:hidden"><img src="${data(f)}" style="width:1200px;height:630px"><div style="position:absolute;left:0;right:0;bottom:0;background:#0E1B2E;padding:26px 48px 30px"><div style="font-size:64px;line-height:1.05;font-weight:700;letter-spacing:-.02em">Medianville</div><div style="font-size:40px;line-height:1.2;font-weight:500;margin-top:6px">One day of transactions in a simulated city</div></div></div>`, path.join(ROOT, 'share.jpg')); })(),
  (async () => { const o = await city(browser, url, { width: 1440, height: 900, deviceScaleFactor: 1.25 }, false, true), f = path.join(TMP, 'thumb.png'); await opening(o); await o.page.screenshot({ path: f }); await o.ctx.close(); save(f, path.join(ROOT, 'thumbnail.webp'), 82, [1600, 1000]); })()]);
}

async function swipe(browser) {
  const m = (at) => [step(at).title, ...step(at).halves.map((h) => [h.scene, h.amount, `${h.clock} ${h.say}`, didnt(h) ? PINK : ''])], due = step('mortgages').halves, late = step('evening').halves;
  const P = [['Two families, about the same income', ...due.map((h) => [h.scene, h.about.split(' · ')[0], `${h.work}. ${h.about.split(' · ')[1].replace(/^c/, 'C')}.`])], m('night'), m('school'), m('midday'), m('mortgages'),
    ['Follow both families', [late[0].scene, 'Their evening', 'The link in this post opens at the two mortgages.'], [late[1].scene, 'Their evening', 'From there, follow either family through the city.']]];
  const page = ([t, a, b], k) => `<section style="width:1080px;height:1350px;break-after:page">${pair(a, b, `<div style="position:absolute;left:0;right:0;top:0;background:#0E1B2E;padding:34px 40px 36px"><div style="display:flex;justify-content:space-between;font-size:36px;font-weight:600"><span>Simulated transactions</span><span>${k + 1} of ${P.length}</span></div><div style="font-size:60px;line-height:1.1;font-weight:700;letter-spacing:-.02em;margin-top:8px">${t}</div></div>`, 1080, 1350, 400, 58, 38)}</section>`;
  const p = await flat(browser, '<style>@page{size:1080px 1350px;margin:0}</style>' + P.map(page).join(''), { width: 1080, height: 1350 });
  const dir = path.join(ROOT, 'social', 'out'); fs.mkdirSync(dir, { recursive: true }); const f = path.join(dir, 'two-families-one-day.pdf');
  await p.pdf({ path: f, width: '1080px', height: '1350px', printBackground: true, pageRanges: `1-${P.length}` }); await p.close(); console.log(path.relative(ROOT, f), fs.statSync(f).size >> 10, 'KB');
}

(async () => {
  const { srv, url } = await serve({ opening: true }), browser = await chromium.launch({ args: ARGS });
  try { await readPage(browser, url); for (const [k, fn] of Object.entries({ scenes, preview, site, swipe })) if (want.includes(k)) await fn(browser, url); } finally { await browser.close(); srv.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
})().catch((e) => { console.error(e); process.exit(1); });
