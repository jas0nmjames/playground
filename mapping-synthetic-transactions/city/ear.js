// ===== Medianville · what you would hear from where you stand in Full scale (decision 3.114) =====
// Read by sound.js, which makes the sounds; nothing here plays anything. From the camera's place and height it works out how near the roads,
// the river, the trees and the people are, and on which side, and what the date and the hour add: birds at the day's own sunrise, cicadas on a
// late-summer afternoon, crickets after dark. How busy the day is still comes from its records (sound.js, H.soundDensity).
// The levels are a look, like the crowd's (city/fs-movers.js CROWD): they come from no source and nothing counts them.
// A plain script (window.MVEar), no three.js and no audio, so a test can ask it about any place on the plan.
(function () {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const stops = (list, d) => { let i = 0; while (i < list.length - 2 && d > list[i + 1][0]) i++; const [a, x] = list[i], [b, y] = list[i + 1]; return mix(x, y, clamp((d - a) / (b - a), 0, 1)); };

  // a road by its kind: how loud beside it, and the metres after which it is about half as loud
  const ROAD = { arterial: [0.55, 26], state: [0.36, 24], avenue: [0.36, 20], route: [0.36, 24], county: [0.2, 22], street: [0.14, 14], section: [0.07, 16], loop: [0.06, 12], court: [0.03, 10], service: [0.03, 10] };
  const HWY = { interstate: 1, toll: 0.8, spur: 0.75 }, HWY_D = 130, HWY_R = 1600; // fast roads carry much farther
  // by district: its streets' traffic, its hum from above, people out, trees, and how open to the wind it is
  const PLACE = {
    D1: { busy: 1, hum: 0.8, people: 1, trees: 0.35, open: 0.7 }, D2: { busy: 0.75, hum: 0.5, people: 0.34, trees: 0.75, open: 0.6 },
    D3: { busy: 0.6, hum: 0.36, people: 0.18, trees: 0.85, open: 0.75 }, D4: { busy: 0.7, hum: 0.42, people: 0.4, trees: 0.7, open: 0.7 },
    D5: { busy: 0.5, hum: 0.2, people: 0.26, trees: 0.7, open: 0.9 }, D6: { busy: 0.4, hum: 0.06, people: 0.04, trees: 0.45, open: 1.25 },
  };
  // through the year (day of the year): birds sing most in spring, cicadas from July to mid-September, crickets from June to the first cold nights
  const BIRDS = [[1, 0.25], [50, 0.35], [80, 0.8], [120, 1], [170, 0.9], [215, 0.55], [270, 0.45], [310, 0.3], [366, 0.25]];
  const CICADAS = [[1, 0], [180, 0], [200, 1], [246, 1], [264, 0.4], [276, 0], [366, 0]];
  const CRICKETS = [[1, 0], [150, 0], [178, 0.5], [205, 1], [274, 1], [296, 0.35], [310, 0], [366, 0]];
  const doy = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(+m[1], 0, 1)) / 864e5) + 1 : 62; };

  // ---------- the plan's roads, in cells ----------
  const CELL = 200, REACH = 320;
  let G = null;
  function index() {
    const P = window.MVPlan, c = P && P.county; if (!c) return null; if (G && G.of === c) return G;
    const cells = new Map(), fast = [];
    c.roads.forEach((r, ri) => {
      const hw = HWY[r.kind], pts = r.pts; if (!pts || pts.length < 2 || (!hw && !ROAD[r.kind])) return;
      for (let i = 1; i < pts.length; i++) {
        const s = [pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], ri]; if (hw) { fast.push([...s, hw]); continue; }
        // every cell the segment passes through, whole box: segments are short, and a cell too many costs nothing
        for (let gx = Math.floor(Math.min(s[0], s[2]) / CELL); gx <= Math.floor(Math.max(s[0], s[2]) / CELL); gx++) for (let gz = Math.floor(Math.min(s[1], s[3]) / CELL); gz <= Math.floor(Math.max(s[1], s[3]) / CELL); gz++) {
          const k = gx + ',' + gz; (cells.get(k) || cells.set(k, []).get(k)).push(s);
        }
      }
    });
    const water = []; for (const w of c.water || []) for (let i = 1; i < w.pts.length; i++) water.push([w.pts[i - 1][0], w.pts[i - 1][1], w.pts[i][0], w.pts[i][1], w.half_width || 5]);
    return (G = { of: c, cells, fast, water, kinds: c.roads.map((r) => ROAD[r.kind]), parks: (c.parks || []).map((p) => p.polygon), woods: c.woodlots || [] });
  }
  // the nearest point of a segment to (x, z), into q: q[0] its distance squared, q[1] and q[2] the point
  const q = [0, 0, 0];
  const nearest = (x, z, s) => { const dx = s[2] - s[0], dz = s[3] - s[1], L = dx * dx + dz * dz, t = L ? clamp(((x - s[0]) * dx + (z - s[1]) * dz) / L, 0, 1) : 0; q[1] = s[0] + t * dx; q[2] = s[1] + t * dz; q[0] = (q[1] - x) ** 2 + (q[2] - z) ** 2; return q[0]; };

  // which side a point is on, −1 left to 1 right, for an ear at `at` facing at.heading (0 is north, as the camera's)
  const side = (at, x, z) => { const dx = x - at.x, dz = z - at.z, d = Math.hypot(dx, dz, at.h) || 1; return clamp((dx * Math.cos(at.heading) - dz * Math.sin(at.heading)) / d, -1, 1) * 0.9; };
  const behind = (at, x, z) => (x - at.x) * -Math.sin(at.heading) + (z - at.z) * -Math.cos(at.heading) < 0;

  // everything about a place that doesn't change with the clock
  function place(at) {
    const g = index(), P = window.MVPlan, d = (g && P.districtAt && P.districtAt(at.x, at.z)) || 'D6', D = PLACE[d], h = at.h;
    const o = { x: at.x, z: at.z, h, heading: at.heading, district: d, near: 1 / (1 + (h / 45) ** 2), road: 0, roadSide: 0, main: 0, hwy: 0, hwySide: 0, water: 0, waterSide: 0, creek: 0, trees: D.trees, people: D.people, open: D.open, hum: D.hum };
    if (!g) return o;
    const best = new Map(), c0 = Math.floor((at.x - REACH) / CELL), c1 = Math.floor((at.x + REACH) / CELL), c2 = Math.floor((at.z - REACH) / CELL), c3 = Math.floor((at.z + REACH) / CELL);
    for (let gx = c0; gx <= c1; gx++) for (let gz = c2; gz <= c3; gz++) for (const s of g.cells.get(gx + ',' + gz) || []) {
      const dd = nearest(at.x, at.z, s), b = best.get(s[4]); if (!b) best.set(s[4], [dd, q[1], q[2]]); else if (dd < b[0]) { b[0] = dd; b[1] = q[1]; b[2] = q[2]; }
    }
    let mains = 0;
    for (const [ri, b] of best) {
      const [lv, half] = g.kinds[ri], l = lv * D.busy / (1 + (Math.sqrt(b[0] + h * h) / half) ** 1.6); o.road += l; o.roadSide += l * side(at, b[1], b[2]);
      if (lv > 0.3 && b[0] < 45 * 45) mains++;
    }
    if (o.road) o.roadSide /= o.road;
    o.road = Math.min(1.3, o.road); o.main = mains >= 2 && (d === 'D1' || d === 'D4') ? 1 : 0; // where two main streets cross in a city
    let bd = HWY_R * HWY_R, bs = null; for (const s of g.fast) { const dd = nearest(at.x, at.z, s); if (dd < bd) { bd = dd; bs = [s[5], q[1], q[2]]; } }
    if (bs) { const r = Math.sqrt(bd + h * h); o.hwy = (bs[0] / (1 + (r / HWY_D) ** 1.5)) * (1 - sm(HWY_R * 0.7, HWY_R, r)); o.hwySide = side(at, bs[1], bs[2]); }
    let wd = 1e9; for (const s of g.water) { const dd = Math.sqrt(nearest(at.x, at.z, s)) - s[4]; if (dd < wd) { wd = dd; o.creek = s[4] < 20 ? 1 : 0; o.waterSide = side(at, q[1], q[2]); } }
    o.water = Math.exp(-Math.max(0, Math.hypot(Math.max(0, wd), h) - 4) / (o.creek ? 16 : 45));
    if (g.woods.some((w) => (w.x - at.x) ** 2 + (w.z - at.z) ** 2 < (w.r + 40) ** 2) || g.parks.some((p) => P.inPoly([at.x, at.z], p))) o.trees = 1;
    return o;
  }

  // the place `o` at minute m of the drawn day: levels for sound.js, 1 being about as loud as that sound gets
  function hour(o, m) {
    const Y = window.MVDay, D = (Y && Y.D) || { rise: 6.8, set: 18.2, leaf: 1, snow: 0, haze: 0, cloud: 0, iso: '' }, y = doy(D.iso), hr = m / 60, dark = Y ? Y.dark(m) : 0;
    const chorus = Math.exp(-(((hr - D.rise - 0.2) / 0.75) ** 2)) + (hr > D.rise + 0.6 && hr < D.set - 0.6 ? 0.24 : 0) + 0.35 * Math.exp(-(((hr - D.set + 0.3) / 0.5) ** 2));
    const calm = 1 - 0.6 * D.snow, storm = 1 + 0.9 * D.cloud, up = 1 - o.near;
    return {
      // the bed: the streets around, and from above the hum of the whole district, which thins out with height
      traffic: (o.road * 3 * o.near + o.hum * up * 1.05 / (1 + (o.h / 5000) ** 2) + 0.04) * mix(1, 0.75, D.snow), hiss: (o.road * 11 * o.near + 0.1 * o.hum * up) * calm,
      hwy: o.hwy * mix(1, 0.6, D.snow), water: o.water * (1 - 0.5 * D.snow), voices: o.people * (0.12 + 0.88 * o.near) * (o.h < 1500 ? 1 : 0.4) * 3.4,
      wind: o.open * (1.5 + 1.3 * sm(15, 700, o.h)) * storm, leaves: o.trees * Math.max(0, D.leaf - 0.05) * o.near * storm,
      birds: chorus * stops(BIRDS, y) * (0.25 + 0.75 * o.trees) * (0.06 + 0.94 * o.near) * (1 - 0.7 * D.cloud) * calm,
      cicadas: stops(CICADAS, y) * sm(D.rise + 2.5, D.rise + 5, hr) * (1 - sm(D.set - 0.5, D.set + 0.4, hr)) * o.trees * (0.1 + 0.9 * o.near) * (1 + 0.4 * D.haze) * (1 - D.cloud),
      crickets: stops(CRICKETS, y) * sm(0.35, 0.95, dark) * (0.2 + 0.8 * Math.min(1, o.trees * o.open * 1.3)) * (0.08 + 0.92 * o.near),
      cross: o.main * o.near, muffle: 1 - 0.45 * D.snow,
    };
  }

  // the ear: at the camera on the ground, and as the view rises nearer the place it looks at
  function from(view) {
    const c = view.getCam(), e = view.eye ? view.eye() : [c.x, c.h, c.z], k = sm(40, 400, e[1]);
    return { x: mix(e[0], c.x, k), z: mix(e[2], c.z, k), h: Math.max(1.5, e[1]), heading: c.heading || 0 };
  }
  window.MVEar = { place, hour, from, side, behind };
})();
