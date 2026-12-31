// Headless checks for the viewer (wave 3a). Serves the site folder, launches the pre-installed Chromium, and routes
// three.js's CDN to a local copy (the CDN may be unreachable in CI or sandboxes): MV_THREE_DIR, or a cached `npm pack`. Only the labs
// and the archived viewers still ask for it: the site has its own copy in vendor/ (decision 3.99).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.json': 'application/json', '.csv': 'text/csv', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.zip': 'application/zip', '.txt': 'text/plain', '.md': 'text/markdown', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };

function threeDir() {
  if (process.env.MV_THREE_DIR) return process.env.MV_THREE_DIR;
  const cache = path.join(__dirname, '.cache');
  const dir = path.join(cache, 'package');
  if (!fs.existsSync(path.join(dir, 'build', 'three.module.js'))) {
    fs.mkdirSync(cache, { recursive: true });
    execSync('npm pack three@0.160.0 --silent', { cwd: cache, stdio: 'ignore' });
    execSync('tar xzf three-0.160.0.tgz', { cwd: cache });
  }
  return dir;
}

// Most tests check the baseline day's figures and open the site without naming a day, so here such a link opens the baseline day.
// serve({ opening: true }) keeps the manifest's own `opens`, the day a visitor gets (decision 3.98).
function serve(o = {}) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
      if (!o.opening && p === '/data/runs/manifest.json') { const m = JSON.parse(fs.readFileSync(f, 'utf8')); m.opens = m.default; res.writeHead(200, { 'Content-Type': TYPES['.json'] }); res.end(JSON.stringify(m)); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Content-Length': fs.statSync(f).size });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}

// opts: { width, height, webgl (default true), isMobile, hasTouch, deviceScaleFactor }
async function open(base, browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: opts.width || 1440, height: opts.height || 900 }, deviceScaleFactor: opts.deviceScaleFactor || 1, isMobile: !!opts.isMobile, hasTouch: !!opts.hasTouch, reducedMotion: opts.reducedMotion || 'no-preference' });
  const page = await ctx.newPage();
  await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', (rt) => {
    const u = new URL(rt.request().url());
    rt.fulfill({ path: path.join(threeDir(), u.pathname.replace('/npm/three@0.160.0/', '')), contentType: 'application/javascript' });
  });
  // the site's analytics (Plausible) never load in a test: an empty script, so an offline run logs no failed request
  await page.route('https://plausible.io/**', (rt) => rt.fulfill({ body: '', contentType: 'application/javascript' }));
  // Software WebGL renders a frame in a second or more, which starves the day's loader (it yields between chunks of
  // work). Until the real day has loaded (or failed), animation frames are held and then run. Test-only; the site is unchanged.
  if (opts.throttle !== false) await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window), held = [];
    const ready = () => (window.H && H.realLoaded) || /didn’t load/.test((document.getElementById('datachip') || {}).textContent || '');
    const t = setInterval(() => { if (!ready()) return; clearInterval(t); held.splice(0).forEach((cb) => raf(cb)); }, 100);
    window.requestAnimationFrame = (cb) => (ready() ? raf(cb) : (held.push(cb), held.length));
  });
  if (opts.webgl === false) await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/i.test(k) ? null : orig.call(this, k, ...a); };
  });
  const log = { errors: [], warnings: [], requests: [] };
  page.on('pageerror', (e) => log.errors.push(String(e && e.stack || e)));
  page.on('console', (m) => { if (m.type() === 'error') log.errors.push(m.text()); else if (m.type() === 'warning') log.warnings.push(m.text()); });
  page.on('request', (r) => log.requests.push(r.url()));
  return { ctx, page, log };
}

// waits for the real day to load (the full zip; slow under software rendering)
async function waitDay(page, timeout = 300000) { await page.waitForFunction(() => window.H && H.realLoaded, null, { timeout, polling: 1000 }); }

module.exports = { chromium, ROOT, serve, open, waitDay, threeDir };
