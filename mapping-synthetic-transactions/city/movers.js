// ===== Medianville · movers: a record in motion (decision 3.37) =====
// One small classic script, loaded with the page, that both cities share. A mover is never invented: it exists only for a record
// that has a travel mode and a time, and it goes from the household's address to the record's place. This file holds the rules
// that decide who may move and how they look; each city draws and routes in its own way.
//   - which travel modes become figures (a walker, a car, a paratransit van), and which do not (buses, school buses, bikes, ambulances);
//   - where a trip ends (the record's place);
//   - how a person looks: height from age, a tone from an even palette, clothes, and a cane, wheelchair or stroller only where the
//     run's person data or the trip calls for it;
//   - the caps on live movers per quality level, and on a phone.
// No WebGL here, and no random numbers: everything follows from the record's own seed, so a mover looks the same every time.
(function (root) {
  // The run has no skin tone (race and ethnicity are not skin tone, and nothing here reads them). The palette is eight evenly spaced
  // tones, chosen by a hash of the person's id: every tone is equally likely, in every district and every household type.
  const SKIN = ['#f5d7c0', '#eac09a', '#d6a27a', '#c08857', '#a26a3f', '#85532f', '#6a3f24', '#4b2c1b'];
  const CLOTH = ['#b5483f', '#d98b4a', '#4f8f84', '#4b6f93', '#c9a74f', '#7d5a9a', '#d8d6cf', '#2b3d63', '#5f8650', '#8f4a4d', '#c76a4b', '#4a4d63'];
  const TROUSERS = ['#2f3542', '#3b4252', '#4a5568', '#6b5b4b', '#1d3557', '#5a5f6b', '#3a3226'];
  const CAR_COLORS = ['#e8e8e6', '#c4c7cb', '#2b2d31', '#1f3556', '#7a1f24', '#3b5b45', '#8a8d91', '#5a4a3a'];
  // body length, width, height (m) of the car kinds; the same seven-kind idea as the parked cars, three drawn here
  const CAR_KINDS = [{ n: 'sedan', l: 4.6, w: 1.8, h: 1.45 }, { n: 'compact', l: 3.9, w: 1.7, h: 1.45 }, { n: 'suv', l: 4.8, w: 1.9, h: 1.7 }, { n: 'pickup', l: 5.3, w: 1.95, h: 1.75 }, { n: 'van', l: 5.1, w: 1.95, h: 1.95 }];
  const DIS = ['none', 'ambulatory', 'multiple', 'self_care', 'independent_living', 'cognitive', 'hearing', 'vision'];
  const mix = (s, k) => { let h = (s ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
  // standing height by age (m): about the usual growth curve, then adult with a small spread, a little less after 75
  const AGE_H = [[0, 0.5], [1, 0.76], [3, 0.96], [6, 1.17], [10, 1.4], [14, 1.62], [17, 1.7]];
  function heightOf(age, seed) {
    if (age < 0) age = 30;
    if (age < 17) { for (let i = 1; i < AGE_H.length; i++) if (age <= AGE_H[i][0]) { const [a0, h0] = AGE_H[i - 1], [a1, h1] = AGE_H[i]; return h0 + ((h1 - h0) * (age - a0)) / (a1 - a0); } }
    const adult = 1.62 + (mix(seed, 5) % 1000) / 1000 * 0.2; // 1.62 to 1.82
    return adult * (age >= 75 ? 0.97 : 1);
  }
  // who, from the record: { age (-1 unknown), dis (index into DIS), baby, seed } and the mover kind (1 walker, 2 car, 3 van)
  function look(who, mk) {
    const seed = who.seed >>> 0, age = who.age;
    const o = { seed, mk, skin: mix(seed, 1) % SKIN.length, cloth: mix(seed, 2) % CLOTH.length, trousers: mix(seed, 3) % TROUSERS.length, car: mix(seed, 4) % CAR_COLORS.length, acc: '', h: heightOf(age, seed), speed: 1.4, age };
    if (mk === 1) {
      const dis = DIS[who.dis] || 'none';
      if (who.baby) { o.acc = 'stroller'; o.speed = 1.25; }
      // a mobility aid only for an ambulatory difficulty (serious difficulty walking): about one in four of them uses a wheelchair, the rest a
      // cane, fixed per person. "multiple" alone does not say walking is hard, so it draws no aid (review, Dec 7)
      else if (dis === 'ambulatory' && age >= 8 && mix(seed, 7) % 4 === 0) { o.acc = 'chair'; o.speed = 1.2; }
      else if (dis === 'ambulatory' && age >= 12) { o.acc = 'cane'; o.speed = 1.0; }
      else if (age >= 0 && age < 10) o.speed = 1.0;
      else if (age >= 75) o.speed = 1.1;
    } else {
      o.speed = 11; // about 25 mph on the plan's streets
      o.kind = mk === 3 ? 4 : (mix(seed, 6) % 100 < 45 ? 0 : mix(seed, 6) % 100 < 65 ? 1 : mix(seed, 6) % 100 < 85 ? 2 : mix(seed, 6) % 100 < 93 ? 3 : 4);
      if (mk === 3) o.car = 0; // paratransit vans are white
    }
    return o;
  }
  // the party a trip ends at: the place for the record (an organization in town), else another household's home; never the traveller's own home.
  function destParty(r) {
    const own = r._hh, ok = (p) => p && p !== own && !p.outside && p.id !== (own && own.id);
    for (const p of [r._to, r._from]) if (ok(p) && p.type === 'org') return p;
    for (const p of [r._to, r._from]) if (ok(p) && p.type === 'household') return p;
    return null;
  }
  // phone: a touch device with a small screen, the same test as the detail cache's byte budget (decision 3.21)
  function phone() { try { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900; } catch (e) { return false; } }
  // live movers at once: none on Light (a quiet street stays quiet), some on Balanced, more on High; fewer than half on a phone
  const CAPS = { full: { light: 30, balanced: 120, high: 240 }, fullPhone: { light: 20, balanced: 40, high: 80 }, mini: 90, miniPhone: 40 };
  const fullCap = (q) => (phone() ? CAPS.fullPhone : CAPS.full)[q] || 0;
  const miniCap = () => (phone() ? CAPS.miniPhone : CAPS.mini);
  // pick radius in screen px: generous, since a figure is a few px
  const pickRadius = (touch) => (touch ? 22 : 14);

  // A moving car's line from the centre line: half the half-width, except where that leaves no room for a car parked at the kerb (its inner
  // side is about 2.2 m in from the edge). On streets 9-12 m wide it keeps 3.4 m clear of the edge, never nearer the centre than 1.2 m, so
  // cars going opposite ways still pass. Avenues (half-width 7 and up) and the 7 m country roads are unchanged. (M8 review)
  const carLane = (half) => (half >= 4.5 ? Math.min(half * 0.5, Math.max(1.2, half - 3.4)) : half * 0.5);
  // The line a car drives on a Full scale route (plan 1.3): from the kerb beside its door, pulling out into its lane (on the right), round
  // each corner, and in to the kerb beside the place's door. The door legs of the route (door to street) are not driven: a car is parked
  // at the kerb, not in the building. Where along the kerb it starts and stops is spread a little by the record's seed, so the cars of one
  // household, or of everyone arriving at one shop, do not stand on one spot. Needs city/route.js (MVRoute.Drive).
  // A route with its ends cut back along it: `cut1` metres off the end (a driver who parks short of the door and walks the rest, legs.csv's
  // walk from parking) and `cut0` off the start (one who walked to the car first). The doors stay as the route's first and last points, so
  // the car still parks on the side of the street its door is on; the street between is the route's own, up to the cut.
  function trimRoute(route, cut0, cut1) {
    const p = route.pts, hf = route.half, n = p.length; if (n < 4 || (!(cut0 > 0) && !(cut1 > 0))) return route;
    const cum = [0]; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = cum[n - 1], s0 = Math.min(L * 0.45, Math.max(cum[1], cut0 || 0)), s1 = Math.max(Math.min(L * 0.55, s0 + 10), Math.min(cum[n - 2], L - (cut1 || 0))); // a short trip may be nearly all walk: at least 10 m is driven
    const at = (s) => { let i = 1; while (i < n - 1 && cum[i] < s) i++; const l = cum[i] - cum[i - 1] || 1, f = (s - cum[i - 1]) / l; return { i, x: [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f] }; };
    const A = at(s0), B = at(s1), pts = [p[0], A.x], half = [hf[0]];
    for (let i = A.i; i < B.i; i++) { if (cum[i] <= s0 + 0.05) continue; pts.push(p[i]); half.push(hf[i - 1]); } // (never the cut's own point twice: a leg of no length has no direction, and no kerb)
    pts.push(B.x); half.push(hf[B.i - 1]); pts.push(p[n - 1]); half.push(hf[n - 2]);
    return { pts, half, len: L };
  }
  function carLine(route, seed, speed = 11, cut0 = 0, cut1 = 0) {
    const Drive = (typeof MVRoute !== 'undefined' ? MVRoute : require('./route.js')).Drive;
    route = trimRoute(route, cut0, cut1);
    const p = route.pts, hf = route.half, n = p.length; if (n < 4) return null;
    const st = p.slice(1, n - 1), half = hf.slice(1, n - 2); // the street part, sa … sb, and its legs' half widths
    if (st.length < 2) return null;
    const dir = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [x / l, z / l, l]; };
    const kerbOf = (h) => Math.max(0.9, h - 1.2); // a parked car's centre, in from the kerb
    const [ax, az, al] = dir(st[0], st[1]), [bx, bz, bl] = dir(st[st.length - 2], st[st.length - 1]);
    const side = (dx, dz, at, door) => ((door[0] - at[0]) * -dz + (door[1] - at[1]) * dx >= 0 ? 1 : -1); // + is the right of travel
    const k0 = side(ax, az, st[0], p[0]) * kerbOf(half[0]), k1 = side(bx, bz, st[st.length - 1], p[n - 1]) * kerbOf(half[half.length - 1]);
    // (a car parked where its driver's walk starts or ends parks right there, not spread along the kerb)
    const u0 = cut0 > 0 ? 0 : (mix(seed, 21) % 1000) / 1000, u1 = cut1 > 0 ? 0 : (mix(seed, 22) % 1000) / 1000;
    const one = st.length === 2, room0 = one ? al / 2 : al, room1 = one ? bl / 2 : bl;
    const j0 = u0 * Math.min(8, room0 * 0.25), m0 = Math.min(14, Math.max(2, (room0 - j0) * 0.45)), j1 = u1 * Math.min(8, room1 * 0.25), m1 = Math.min(14, Math.max(2, (room1 - j1) * 0.45));
    const pts = [[st[0][0] + ax * j0, st[0][1] + az * j0], [st[0][0] + ax * (j0 + m0), st[0][1] + az * (j0 + m0)]], off = [k0];
    for (let i = 1; i < st.length - 1; i++) { pts.push(st[i]); off.push(carLane(half[i - 1])); }
    const e = st[st.length - 1];
    pts.push([e[0] - bx * (j1 + m1), e[1] - bz * (j1 + m1)]); off.push(carLane(half[half.length - 1]));
    pts.push([e[0] - bx * j1, e[1] - bz * j1]); off.push(k1);
    return { D: Drive(pts, off, { w: 6, wb: 2.8, v: speed, a: 2, lat: 3.2, v0: 0, v1: 0 }), kerb0: k0, kerb1: k1 };
  }

  const API = { carLane, carLine, trimRoute, SKIN, CLOTH, TROUSERS, CAR_COLORS, CAR_KINDS, DIS, mix, heightOf, look, destParty, phone, CAPS, fullCap, miniCap, pickRadius, SPEED_CAR: 11, MAX_WALK_MIN: 200, MAX_CAR_MIN: 95, MARK_MIN: 10, CAM_H_MAX: 1500 };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MVMovers = API;
})(typeof window !== 'undefined' ? window : globalThis);
