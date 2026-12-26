// Car movement without a browser (plan 1.3, M9 C1): routes on the real county, driven the way Full scale drives them, sampled every
// quarter second. Before M9 a car's heading turned at a corner in one frame and its lane flipped side there; this checks that a driven
// line has no such jump, never goes backwards, starts and ends at rest at the kerb, and slows for corners. Runs in a few seconds.
const assert = require('assert'), path = require('path'), fs = require('fs');
const { Router, Drive } = require(path.join(__dirname, '..', '..', 'city', 'route.js'));
const { carLine } = require(path.join(__dirname, '..', '..', 'city', 'movers.js'));

(async () => {
  const county = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'plan', 'v3', 'county.json')));
  const R = new Router(county.roads); await R.build(6000, () => Promise.resolve());
  // trips between points on a fixed walk through the county's roads (no random numbers: the same trips every run)
  const roads = county.roads.filter((r) => r.pts && r.pts.length >= 2 && !r.viaduct), pt = (k) => { const r = roads[(k * 7919) % roads.length], p = r.pts[(k * 31) % r.pts.length]; return [p[0] + 9, p[1] + 9]; };
  const DT = 0.25, deg = (a) => (a * 180) / Math.PI, ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1])));
  let trips = 0, oldJumps = 0, oldFlips = 0, oldSteps = 0, steps = 0, sharp = 0, where = new Set(), worstStep = 0, back = 0, corners = 0, slowed = 0, kerbs = 0;
  for (let k = 1; trips < 160 && k < 2000; k++) {
    const a = pt(k), b = pt(k + 977); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 300) continue;
    const route = R.route(a[0], a[1], b[0], b[1]); if (!route || route.pts.length < 5) continue;
    trips++;
    // before: the polyline itself (Router.at), with the lane offset on inner legs only, at a steady 11 m/s
    const o = {}; let prevH = null, prevP = null;
    for (let d = 0; d <= route.len; d += 11 * DT) {
      Router.at(route, d, o); const inner = o.leg > 0 && o.leg < route.pts.length - 2, off = inner ? o.half * 0.5 : 0, x = o.x - o.dz * off, z = o.z + o.dx * off, h = [o.dx, o.dz];
      oldSteps++; if (prevH && deg(ang(prevH, h)) > 45) oldJumps++;
      if (prevP && Math.hypot(x - prevP[0], z - prevP[1]) > 11 * DT + 2) oldFlips++;
      prevH = h; prevP = [x, z];
    }
    // after: the driven line
    const L = carLine(route, (k * 2654435761) >>> 0);
    assert.ok(L && L.D.len > 0, 'a car line is built');
    const D = L.D, q = {}; prevH = null; prevP = null; let prevS = -1;
    for (let t = 0; t <= D.T + DT; t += DT) {
      Drive.at(D, t, q); const h = [q.dx, q.dz];
      steps++; if (prevH && deg(ang(prevH, h)) > 30) { sharp++; where.add(Math.round(q.x / 40) + ',' + Math.round(q.z / 40)); }
      if (prevP) worstStep = Math.max(worstStep, Math.hypot(q.x - prevP[0], q.z - prevP[1]) / (D.V * DT));
      if (q.s < prevS - 1e-6) back++;
      prevH = h; prevP = [q.x, q.z]; prevS = q.s;
    }
    // it sets off and arrives at rest, at the kerb on the side of its door
    const s0 = Drive.at(D, 0, {}), s1 = Drive.at(D, D.T, {});
    assert.ok(s0.v < 0.01 && s1.v < 0.01, 'starts and ends at rest');
    if (Math.abs(L.kerb0) > 1 && Math.abs(L.kerb1) > 1) kerbs++;
    // corners: at every turn of more than 60° between legs of 20 m or more, the car is well under its cruise speed
    for (let i = 2; i < route.pts.length - 2; i++) {
      const p = route.pts, u = [p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]], w = [p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]], lu = Math.hypot(...u), lw = Math.hypot(...w);
      if (lu < 20 || lw < 20 || route.half[i - 1] > 6 || route.half[i] > 6 || deg(ang([u[0] / lu, u[1] / lu], [w[0] / lw, w[1] / lw])) < 60) continue; // a town street's corner
      corners++;
      let best = 1e9, vAt = D.V; for (let t = 0; t <= D.T; t += 0.5) { Drive.at(D, t, q); const dd = Math.hypot(q.x - p[i][0], q.z - p[i][1]); if (dd < best) { best = dd; vAt = q.v; } }
      if (vAt < D.V * 0.75) slowed++;
    }
  }
  console.log(JSON.stringify({ trips, before: { steps: oldSteps, headingJumpsOver45: oldJumps, sidewaysJumps: oldFlips }, after: { steps, turnsOver30InAQuarterSecond: sharp, worstStepOverPace: +worstStep.toFixed(2), backwards: back, corners, slowed, kerbBothEnds: kerbs } }));
  assert.ok(trips >= 100, 'enough trips');
  assert.ok(oldJumps > trips, 'the old polyline turned in one step (this is what M9 fixes)');
  // a hairpin where a route turns back at a sharp fork still swings fast (a handful of places, such as the fork where the spur leaves the
  // interstate; how often a sampled trip passes one depends on the plan); everywhere else a turn takes seconds
  assert.ok(sharp / steps < 4e-5 && where.size <= 8, 'a driven car almost never turns more than 30° in a quarter second: ' + sharp + ' of ' + steps + ' at ' + where.size + ' places');
  // the outside lane of a curve is a little longer than the centre line, so a car there moves a little faster; never a jump
  assert.ok(worstStep < 2, 'never jumps: at most twice its cruise speed in any quarter second: ' + worstStep.toFixed(2));
  assert.strictEqual(back, 0, 'never goes backwards');
  assert.ok(corners > 50 && slowed / corners > 0.95, `slows for corners: ${slowed} of ${corners}`);
  assert.ok(kerbs / trips > 0.9, 'starts and ends at a kerb: ' + kerbs + ' of ' + trips);
  console.log('car drive ok');
})().catch((e) => { console.error(e); process.exit(1); });
