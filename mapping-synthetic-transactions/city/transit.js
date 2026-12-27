// ===== Medianville · buses on a timetable (project plan 1.9) =====
// One small classic script both cities share, loaded with the page. The plan's transit.json and school-runs.json (written by
// tools/transit_plan.mjs) hold the lines, stops and times; this file says where each bus is at any minute of the day, and which
// ride records were most likely on it. A bus is a vehicle on a timetable, not a record: its riders are the records. No WebGL here and no
// random numbers, so pausing, seeking and rewinding just work.
(function (root) {
  const DWELL = 14, BUS = { v: 11, a: 1.1, lat: 1.8 }, COUNTRY = { v: 19, a: 1.1, lat: 1.8 }; // seconds at a stop; metres a second
  const LEN = 11.5, WID = 2.55, HGT = 3.1, NEAR = 800; // a full-size bus (m); as far as a rider is taken to walk to a stop (m)
  const lane = (half) => (half >= 4.5 ? Math.min(half * 0.5, Math.max(1.4, half - 3.6)) : half * 0.5), kerb = (half) => Math.max(lane(half), half - 1.9);
  const cumOf = (p) => p.cum || (p.cum = p.pts.reduce((c, q, i) => (c.push(i ? c[i - 1] + Math.hypot(q[0] - p.pts[i - 1][0], q[1] - p.pts[i - 1][1]) : 0), c), []));
  const sOf = (st) => (typeof st === 'number' ? st : st.s);
  // one stretch from stop to stop, as the line a bus drives: out from the kerb, along its lane, in to the next kerb
  function legLine(L, k, Drive, how) {
    const c = cumOf(L), a = sOf(L.stops[k]), b = sOf(L.stops[k + 1]), at = (s) => { let i = 1; while (i < c.length - 1 && c[i] < s) i++; const t = (s - c[i - 1]) / (c[i] - c[i - 1] || 1), p = L.pts[i - 1], q = L.pts[i]; return { i, p: [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] }; };
    const pull = Math.min(18, (b - a) * 0.3), cuts = [a, a + pull, b - pull, b], pts = [], off = [];
    let i = at(a + 1e-6).i; const add = (s, o) => { pts.push(at(s).p); if (o !== undefined) off.push(o); };
    add(a); for (let z = 0; z < 3; z++) { const e = cuts[z + 1]; while (i < c.length - 1 && c[i] < e - 0.05) { if (c[i] > cuts[z] + 0.05) { pts.push(L.pts[i]); off.push((z === 1 ? lane : kerb)(L.half[i - 1])); } i++; } add(e, (z === 1 ? lane : kerb)(L.half[Math.min(i, L.half.length) - 1])); }
    return Drive(pts, off, { w: 9, wb: 6.2, v: how.v, a: how.a, lat: how.lat, v0: 0, v1: 0 });
  }
  const legTimes = (L, Drive, how) => { const t = []; for (let k = 0; k + 1 < L.stops.length; k++) t.push(legLine(L, k, Drive, how).T); return t; };

  // ---- the day's buses ----
  // each trip: { id, kind: 'city'|'school', line, t0, t1 (minutes), route?, run?, marks: [minute it reaches each stop] }
  function marksOf(L) { if (L.marks) return L.marks; const m = [0]; for (let k = 0; k < L.legs.length; k++) m.push(m[k] + L.legs[k] / 60 + (k + 1 < L.legs.length ? DWELL / 60 : 0)); return (L.marks = m); } // minutes after setting off that it leaves stop k (the last: arrives)
  function cityTrips(T) {
    const out = [];
    for (const R of T.routes) { R.how = BUS; const m = marksOf(R), dur = m[m.length - 1];
      for (let t = R.first, n = 0; t <= R.last; t += R.headway, n++) out.push({ id: `bus:${R.id}:${t}`, kind: 'city', line: R, route: R, t0: t + R.out, t1: t + R.out + dur, bus: n % R.buses }); }
    return out.sort((a, b) => a.t0 - b.t0);
  }
  // a school run in the morning ends five minutes before the bell; in the afternoon the same line is driven the other way, from the hour school lets out
  const flip = (L) => { if (L.back) return L.back; const c = cumOf(L), len = c[c.length - 1]; return (L.back = { ...L, cum: null, marks: null, back: null, pts: L.pts.slice().reverse(), half: L.half.slice().reverse(), stops: L.stops.map((s) => len - s).reverse(), legs: L.legs.slice().reverse() }); };
  function schoolTrips(runs, outAt) {
    const out = [];
    runs.forEach((R, i) => {
      R.how = R.country ? COUNTRY : BUS; const m = marksOf(R), dur = m[m.length - 1], end = R.bell - 5;
      out.push({ id: `school:${i}:am`, kind: 'school', line: R, run: R, t0: end - dur, t1: end });
      const o = outAt && outAt.get(R.bell); if (o === undefined) return;
      const B = flip(R); B.how = R.how; const t0 = o + 5; out.push({ id: `school:${i}:pm`, kind: 'school', line: B, run: R, pm: true, t0, t1: t0 + marksOf(B)[marksOf(B).length - 1] });
    });
    return out.sort((a, b) => a.t0 - b.t0);
  }
  // where a trip's bus is at minute t: x, z, heading (dx, dz), `at` the stop it stands at or null, `next` the stop it is on its way to. Null when it is not out.
  function place(trip, t, Drive, out = {}) {
    if (t < trip.t0 || t > trip.t1 + (trip.wait || 0)) return null;
    const L = trip.line, m = marksOf(L), u = t - trip.t0; let k = 0; while (k < L.legs.length - 1 && m[k + 1] <= u) k++;
    const D = (L.D || (L.D = []))[k] || (L.D[k] = legLine(L, k, Drive, L.how || BUS)), sec = (u - m[k]) * 60, T = L.legs[k];
    Drive.at(D, Math.min(D.T, (sec / T) * D.T), out); out.at = sec >= T ? k + 1 : null; out.next = k + 1; out.leg = k; return out;
  }
  // is the stretch a trip is on at minute t worked out yet? (its first use takes about a millisecond)
  const built = (trip, t) => { const L = trip.line, m = marksOf(L), u = t - trip.t0; let k = 0; while (k < L.legs.length - 1 && m[k + 1] <= u) k++; return !!(L.D && L.D[k]); };
  // a stop beside the road: where its sign stands
  function stopXZ(L, k) { const c = cumOf(L), s = sOf(L.stops[k]); let i = 1; while (i < c.length - 1 && c[i] < s) i++; const p = L.pts[i - 1], q = L.pts[i], l = c[i] - c[i - 1] || 1, t = (s - c[i - 1]) / l, dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l, o = L.half[i - 1] + 1.1; return { x: p[0] + (q[0] - p[0]) * t - dz * o, z: p[1] + (q[1] - p[1]) * t + dx * o, dx, dz }; }

  // the stop nearest a home, within a walk; null before the lines are in, or past NEAR
  let signs = null;
  function stopNear(x, z) {
    if (!load.T) return null;
    if (!signs) { const at = new Map(); for (const R of load.T.routes) for (let k = 0; k + 1 < R.stops.length; k++) { const p = stopXZ(R, k), key = `b${Math.round(p.x / 8)}_${Math.round(p.z / 8)}`; if (!at.has(key)) at.set(key, { ...p, key, street: R.stops[k].street, name: R.stops[k].name }); } signs = [...at.values()]; }
    let b = null, bd = NEAR * NEAR; for (const s of signs) { const d = (s.x - x) ** 2 + (s.z - z) ** 2; if (d < bd) { bd = d; b = s; } } return b;
  }

  // ---- which bus a ride was on ----
  // A ride record gives a home, a time and a length, and legs.csv says whether it set out from the home. The rest is matched: the route with
  // the stop nearest the home, and the bus that calls there closest to the ride's start (or its end, on the way home). A ride with no stop within NEAR
  // of the home, or no bus within half a headway, is left off: nobody is put on a bus that does not go near them.
  function matcher(T, trips) {
    const stops = []; for (const R of T.routes) for (let k = 1; k + 1 < R.stops.length; k++) stops.push({ R, k, ...stopXZ(R, k) });
    const byRoute = new Map(T.routes.map((R) => [R, trips.filter((t) => t.route === R)]));
    return (x, z, start, minutes, fromHome) => {
      let best = null; const seen = new Map();
      for (const s of stops) { const d = Math.hypot(s.x - x, s.z - z); if (d <= NEAR && (!best || d < best.d)) best = { d, R: s.R }; if (d <= NEAR && (!seen.has(s.R) || d < seen.get(s.R).d)) seen.set(s.R, { d, k: s.k }); }
      if (!best) return null; const { k } = seen.get(best.R), when = fromHome ? start : start + minutes, call = marksOf(best.R)[k]; let hit = null;
      for (const t of byRoute.get(best.R)) { const gap = Math.abs(t.t0 + call - when); if (gap <= best.R.headway / 2 + 0.01 && (!hit || gap < hit.gap)) hit = { trip: t, gap, stop: k }; }
      return hit;
    };
  }
  // the school run a child is on: the nearest stop of a run in their own bell's set
  function runFinder(runs) {
    const by = new Map(); runs.forEach((R) => { const c = cumOf(R), l = by.get(R.bell) || by.set(R.bell, []).get(R.bell); for (let k = 0; k + 1 < R.stops.length; k++) { const s = R.stops[k]; let i = 1; while (i < c.length - 1 && c[i] < s) i++; const t = (s - c[i - 1]) / (c[i] - c[i - 1] || 1); l.push([R.pts[i - 1][0] + (R.pts[i][0] - R.pts[i - 1][0]) * t, R.pts[i - 1][1] + (R.pts[i][1] - R.pts[i - 1][1]) * t, R]); } });
    return (x, z, bell) => { let b = null, bd = 1500 * 1500; for (const s of by.get(bell) || []) { const d = (s[0] - x) ** 2 + (s[1] - z) ** 2; if (d < bd) { bd = d; b = s[2]; } } return b; };
  }
  // ---- the loaded day ----
  // T.day: today's buses, built once the day's records and the plan's two files are in. A city bus waits at its bay between trips, so a line never
  // loses its bus; the school buses run only on a day with rides to school on them, and only for the bells that day has.
  const LAY = 30, HOLD = 0.4; // the longest wait at a bay that is still drawn (minutes); how long a school bus stands once it is in
  function buildDay(T, runs, rides) {
    const city = cityTrips(T), last = new Map();
    for (const t of city) { t.wait = 2; const key = t.route.id + ':' + t.bus, p = last.get(key); if (p && t.t0 - p.t1 <= LAY) p.wait = t.t0 - p.t1 - 1e-6; last.set(key, t); }
    // the school day as the records have it: each bell's rides, and when school lets out (the middle ride's start and length)
    const bells = new Map(); for (const r of rides) { const b = bellOf(r); if (b !== null) (bells.get(b) || bells.set(b, []).get(b)).push(r); }
    const outAt = new Map(), seen = new Set(); for (const [b, l] of bells) { const m = l.map((r) => r.time_minutes).sort((x, y) => x - y); outAt.set(b, b + m[m.length >> 1]); }
    const school = schoolTrips(runs, outAt).filter((t) => outAt.has(t.run.bell));
    // a school's buses pull in, and leave, one behind another
    const queue = new Map(); for (const t of school) { const key = t.run.school + (t.pm ? 'p' : 'a') + t.run.bell, n = queue.get(key) || 0; queue.set(key, n + 1); const by = n * 0.7 * (t.pm ? 1 : -1); t.t0 += by; t.t1 += by; t.wait = HOLD; }
    school.sort((x, y) => x.t0 - y.t0);
    const day = { T, runs, city, school, rides, byId: new Map(), seen }; for (const t of city.concat(school)) { t.box = boxOf(t.line); day.byId.set(t.id, t); }
    return day;
  }
  const BELLS = [450, 465, 500], bellOf = (r) => { let b = null, bd = 16; for (const x of BELLS) { const d = Math.abs(r._t - x); if (d < bd) { bd = d; b = x; } } return b; };
  const boxOf = (L) => { if (L.box) return L.box; const b = [1e9, 1e9, -1e9, -1e9]; for (const [x, z] of L.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], z); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], z); } return (L.box = b); };
  const out = (t, m) => m >= t.t0 && m <= t.t1 + t.wait; // on the road, or standing at the end of its trip
  // the riders of each trip, matched once: { trip id: [{ rec, stop }] }. site(party) gives a home's place on the plan.
  function riders(day, legs, site) {
    const by = new Map(), add = (t, rec, stop, from) => (by.get(t.id) || by.set(t.id, []).get(t.id)).push({ rec, stop, from }), hit = matcher(day.T, day.city), once = new Set();
    for (const g of legs) {
      const h = site(g.rec._hh); if (!h || h.outside) continue; const key = g.rec.record_id + (g.from ? 'a' : 'b'); if (once.has(key)) continue; once.add(key);
      const m = hit(h.x, h.z, g.start, g.minutes, g.from); if (m) add(m.trip, g.rec, m.stop, g.from);
    }
    const find = runFinder(day.runs), runTrips = new Map(); for (const t of day.school) (runTrips.get(t.run) || runTrips.set(t.run, []).get(t.run)).push(t);
    for (const r of day.rides) { const b = bellOf(r), h = b === null ? null : site(r._hh); if (!h || h.outside) continue; const R = find(h.x, h.z, b); if (R) for (const t of runTrips.get(R) || []) add(t, r, null, !t.pm); }
    return by;
  }
  // the page's side: fetch the plan's files, build the day, answer the two cities
  let files = null, lines = null, DAY = null, dayOf = null, rideMap = null, rideKey = '';
  const getJSON = (f) => fetch(MVPlan.BASE + f).then((r) => { if (!r.ok) throw new Error(f + ': ' + r.status); return r.json(); });
  const missed = (e) => console.warn('The bus lines did not load; the city runs without its buses', e);
  const loadLines = () => lines || (lines = getJSON('transit.json').then((T) => { load.T = T; }, missed));
  const load = () => files || (files = Promise.all([loadLines(), getJSON('school-runs.json').then((S) => { load.S = S.runs; }, missed)]));
  function day() {
    if (!root.H || !root.H.realLoaded || !root.H.records) return null;
    if (DAY && dayOf === root.H.records) return DAY;
    if (!load.T || !load.S) { load(); return null; }
    dayOf = root.H.records; rideMap = null; return (DAY = buildDay(load.T, load.S, root.H.schoolBus || []));
  }
  // a bus ride is known by its walk at the home's end: out from home to the stop, or from the stop home (legs.csv); a run that writes the ride itself is read directly
  function rideLegs() {
    const L = root.H.legs; if (!L) return []; if (L.bus && L.bus.length) return L.bus;
    return L.short.filter((g) => g.home && (g.kind === 1 || g.kind === 2)).map((g) => ({ rec: g.rec, from: g.kind === 1, start: g.kind === 1 ? g.t0 + g.m / 84 : g.t0, minutes: 0 }));
  }
  function ridersOf(trip) {
    const D = day(); if (!D || !MVPlan.addr) return null; const key = (root.H.legs ? root.H.legs.n : 0) + '|' + D.city.length;
    if (!rideMap || rideKey !== key) { rideKey = key; rideMap = riders(D, rideLegs(), MVPlan.partySite); }
    return rideMap.get(trip.id) || [];
  }
  const API = { DWELL, BUS, COUNTRY, LEN, WID, HGT, NEAR, legLine, legTimes, cityTrips, schoolTrips, place, stopXZ, matcher, runFinder, marksOf, built, stopNear, signs: () => (stopNear(0, 0), signs || []), buildDay, riders, out, day, load, loadLines, ridersOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MVTransit = API;
})(typeof window !== 'undefined' ? window : globalThis);
