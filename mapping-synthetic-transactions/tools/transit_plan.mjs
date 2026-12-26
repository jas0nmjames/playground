#!/usr/bin/env node
// Medianville's buses: city routes with their stops and timetable, and school bus runs (project plan 1.9).
// Writes transit.json and school-runs.json beside the city plan. Everything follows from the plan's own streets, the
// addresses and one school day's records, with no random numbers, so it can be run again after the plan or the days change.
//
//   node tools/transit_plan.mjs [--plan DIR] [--day ZIP] [--check]
//
// The network's shape is Jason's pick (Dec 26, 2026): six routes that all meet at the Transit center every 30 minutes.
// What the systems lens says of the buses holds here: Route 6 to Larkin every 30 minutes, the last buses out by 11 PM,
// no bus in Fox Hollow, and none between Medianville and Ashford since 2015. The agency's hours (05:00-23:00) are the
// simulator's. Where routes run, where stops stand and which school a child rides to are designed, not recorded.
// Run after city_plan.mjs and assign_addresses.py. Node 20+, standard library and the site's own route.js and fflate.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url), { Router, Drive } = require(path.join(ROOT, 'city', 'route.js'));
const TR = require(path.join(ROOT, 'city', 'transit.js'));
const fflate = require(path.join(ROOT, 'fflate.js'));
const argv = process.argv.slice(2), opt = (k, d) => (argv.includes(k) ? path.resolve(argv[argv.indexOf(k) + 1]) : d);
const PLAN = opt('--plan', path.join(ROOT, 'data', 'plan', 'v3')), DAY = opt('--day', path.join(ROOT, 'data', 'runs', 'v2', 'medianville_2027-03-03.zip')), CHECK = argv.includes('--check');
const county = JSON.parse(fs.readFileSync(path.join(PLAN, 'county.json'), 'utf8'));
const hyp = (a, b) => Math.sqrt(a * a + b * b), r1 = (v) => Math.round(v * 10) / 10 || 0;
const rows = (name) => fs.readFileSync(path.join(PLAN, name), 'utf8').trim().split(/\r?\n/).slice(1);
const addr = new Map(), orgs = new Map();
for (const l of rows('addresses.csv')) { const f = l.split(','), n = f.length; addr.set(f[0], { x: +f[n - 2], z: +f[n - 1], d: f[1] }); }
for (const l of rows('org_sites.csv')) { const f = l.split(','), n = f.length; if (f[1] !== 'outside' && f[n - 1]) orgs.set(f[0], { x: +f[n - 2], z: +f[n - 1], d: f[1] }); }

// ---------- the city routes ----------
// Each is a list of corners [street, street] the bus passes on its way out and, where it differs, back; the bus finds its way between them
// along the plan's streets, never turning round in the road: at the far end it goes round a block. `end` is the index of the last corner out.
const FRONT = { street: 'East 4th Street', cross: ['Pelham Street', 'Market Street'], lm: 'd1-transit-center' };
const ROUTES = [
  { id: '1', name: 'Northside and Kettle Creek', via: [['Lincoln Avenue', 'East Water Street'], ['East North 2nd Street', 'North East End Avenue'], ['Mimosa Street', 'Yarrow Street'], ['Mimosa Street', 'Edelweiss Street']] },
  { id: '2', name: 'Garfield Park north', via: [['East 4th Street', 'East End Avenue'], ['Clover Avenue', 'Sylvia Avenue'], ['Clover Avenue', 'Bernice Avenue'], ['Ironworks Avenue', 'Bernice Avenue'], ['Ironworks Avenue', 'Lucille Avenue']] },
  { id: '3', name: 'College Hill', via: [['Pelham Street', 'East College Hill Avenue'], ['East College Hill Avenue', 'Lincoln Avenue'], ['Lincoln Avenue', 'East 8th Street'], ['Foundry Avenue', 'East 8th Street']], loop: true },
  { id: '4', name: 'Southgate', via: [['Pelham Street', 'East Hilltop Street'], ['Twilight Street', 'Sunrise Street'], ['Breeze Street', 'Sunrise Street'], ['Breeze Street', 'Northstar Street']] },
  { id: '6', name: 'Larkin Avenue', via: [['Pelham Street', 'East Hilltop Street'], ['Pauline Avenue', 'Harvest Home Avenue'], ['Larkin Avenue', 'Garfield Avenue'], ['Larkin Avenue', 'Ninth Street']] },
  { id: '7', name: 'Old Depot, Midtown and Millrace', via: [['West 4th Street', 'Union Avenue'], ['West 8th Street', 'Union Avenue'], ['West College Hill Avenue', 'Union Avenue'], ['Goldenrod Street', 'Lily Street'], ['Goldenrod Street', 'Millrace Road']] },
];
const HEADWAY = 30, FIRST = 5 * 60, LAST = 22 * 60 + 30, LAYOVER = 3, STOP_M = 280; // minutes; metres between stops
const BOARD_HUB = [11, 7], BOARD_RUNS = 5; // the Transit center's tile (miniature.js); school buses on the board for each bell
const OUT = { 2: 0, 6: 5, 1: 10, 7: 15, 4: 20, 3: 25 }; // minutes after the hour and half hour each route sets off, the longest first, so they leave one at a time
const LIMITED = new Set(['interstate', 'ramp', 'spur', 'toll']), MAIN = new Set(['arterial', 'avenue', 'boulevard', 'state', 'county', 'route']);

// a router over the roads a bus may use, and a search over directed street pieces: no turning back, a small cost for each turn
async function network(kinds) {
  const roads = county.roads.filter(kinds), R = new Router(roads); await R.build(1e9, () => Promise.resolve());
  const g = R.g, S = R._seg, E = g.E, roadOf = (e) => (g.seg[e] >= 0 ? roads[S.RD[g.seg[e]]] : null);
  const half = (e) => { const r = roadOf(e); return r ? r.half_width || r.width / 2 : 5; }, cost = new Float32Array(E);
  for (let e = 0; e < E; e++) { const r = roadOf(e); cost[e] = g.len[e] * (!r || !MAIN.has(r.kind) ? (r && r.kind === 'section' ? 1.1 : 1.5) : 1); }
  const head = (s) => (s & 1 ? g.from[s >> 1] : g.to[s >> 1]), tail = (s) => (s & 1 ? g.to[s >> 1] : g.from[s >> 1]); // state: a street piece and which way it is driven
  const dir = (s) => { const a = tail(s), b = head(s), l = g.len[s >> 1] || 1; return [(g.nx[b] - g.nx[a]) / l, (g.nz[b] - g.nz[a]) / l]; };
  const dist = new Float64Array(E * 2), prev = new Int32Array(E * 2), mark = new Int32Array(E * 2); let stamp = 0;
  // from a state (already driven) or a node, to a node or a given state; returns the states driven
  function path(from, to, uTurn) {
    stamp++; const heap = [], goal = 'state' in to ? tail(to.state) : to.node, gx = g.nx[goal], gz = g.nz[goal];
    const push = (f, s) => { heap.push([f, s]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; for (let i = 0; ;) { let m = i; for (const k of [2 * i + 1, 2 * i + 2]) if (k < heap.length && heap[k][0] < heap[m][0]) m = k; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
    const reach = (s, d, p) => { if (mark[s] === stamp && dist[s] <= d) return; mark[s] = stamp; dist[s] = d; prev[s] = p; const n = head(s); push(d + hyp(g.nx[n] - gx, g.nz[n] - gz), s); };
    const from_ = (n, last, base) => { for (let k = g.deg[n]; k < g.deg[n + 1]; k++) { const e = g.adj[k], s = e * 2 + (g.from[e] === n ? 0 : 1); if (last >= 0 && e === last >> 1 && !(uTurn && g.deg[n + 1] - g.deg[n] === 1)) continue;
      let turn = 0; if (last >= 0) { const a = dir(last), b = dir(s), c = a[0] * b[0] + a[1] * b[1]; if (c < 0.7) turn = 40; if (c < -0.8 && !uTurn) turn = 600; } reach(s, base + cost[e] + turn, last); } };
    from_('state' in from ? head(from.state) : from.node, 'state' in from ? from.state : -1, 0);
    while (heap.length) {
      const [f, s] = pop(); if (f > dist[s] + hyp(g.nx[head(s)] - gx, g.nz[head(s)] - gz) + 1e-6) continue;
      if ('state' in to ? s === to.state : head(s) === to.node) { const out = []; for (let k = s; k >= 0 && k !== from.state; k = prev[k]) out.push(k); return out.reverse(); }
      from_(head(s), s, dist[s]);
    }
    return null;
  }
  const cross = (a, b) => { // the node where two named streets meet, or the nearest point of one to the other's
    const N = (nm) => { const o = new Set(); for (let e = 0; e < E; e++) { const r = roadOf(e); if (r && r.name === nm) { o.add(g.from[e]); o.add(g.to[e]); } } return [...o]; };
    const A = N(a), B = N(b); if (!A.length || !B.length) throw new Error('no such street: ' + (A.length ? b : a));
    let best = null; for (const i of A) for (const j of B) { const d = hyp(g.nx[i] - g.nx[j], g.nz[i] - g.nz[j]); if (!best || d < best.d - 1e-9) best = { d, i }; }
    if (best.d > 60) throw new Error(`${a} and ${b} do not meet (${Math.round(best.d)} m apart)`); return best.i;
  };
  return { R, g, S, roads, roadOf, half, path, cross, head, tail, dir };
}
// the states driven, as a line: its points, each leg's half width and street, and which points are junctions
function lineOf(N, states) {
  const g = N.g, pts = [], half = [], street = [], junc = [];
  const at = (n) => [r1(g.nx[n]), r1(g.nz[n])];
  pts.push(at(N.tail(states[0]))); junc.push(true);
  for (const s of states) { const n = N.head(s), p = at(n), q = pts[pts.length - 1]; if (hyp(p[0] - q[0], p[1] - q[1]) < 0.3) continue; const r = N.roadOf(s >> 1); pts.push(p); half.push(N.half(s >> 1)); street.push(r ? r.name : ''); junc.push(g.deg[n + 1] - g.deg[n] > 2); }
  return { pts, half, street, junc };
}
const cumOf = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
const pointAt = (pts, c, s) => { let i = 1; while (i < c.length - 1 && c[i] < s) i++; const t = (s - c[i - 1]) / (c[i] - c[i - 1] || 1); return { i, x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, z: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t }; };
const seg = (px, pz, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz || 1))); return hyp(px - a[0] - dx * t, pz - a[1] - dz * t); };
// Where a line turns back on itself (a dead end, or a road met at a very sharp corner) a bus cannot spin on the spot: it swings out to the
// right and round a circle TURN metres in radius, as buses do where a street ends. Returns the line and where each old point went.
const TURN = 7.5;
function swing(raw) {
  // points a step apart are one corner: a stub a metre long points anywhere
  const L = { pts: [raw.pts[0]], half: [], street: [], junc: [true] }, kept = [0];
  for (let i = 1; i < raw.pts.length; i++) { const a = L.pts[L.pts.length - 1], p = raw.pts[i]; if (i < raw.pts.length - 1 && L.pts.length > 1 && hyp(p[0] - a[0], p[1] - a[1]) < 7) { kept[i] = L.pts.length - 1; L.junc[kept[i]] ||= raw.junc[i]; continue; } L.pts.push(p); L.half.push(raw.half[i - 1]); L.street.push(raw.street[i - 1]); L.junc.push(raw.junc[i]); kept[i] = L.pts.length - 1; }
  const { pts } = L, n = pts.length, P = [pts[0]], H = [], S = [], J = [true], to = [0], ang = (i, j) => { const [a, b, c, d] = [pts[i - 1], pts[i], pts[j], pts[j + 1]], ux = b[0] - a[0], uz = b[1] - a[1], vx = d[0] - c[0], vz = d[1] - c[1]; return Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz); };
  for (let i = 1; i < n; i++) {
    if (i + 1 >= n || Math.abs(ang(i, i)) < 1.9) { P.push(pts[i]); H.push(L.half[i - 1]); S.push(L.street[i - 1]); J.push(L.junc[i]); to[i] = P.length - 1; continue; }
    const a = pts[i - 1], b = pts[i], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, at = (f, r) => [r1(b[0] + dx * f - dz * r), r1(b[1] + dz * f + dx * r)];
    const ring = l > 14 ? [at(-12, 0)] : []; const t = ang(i, i), o = t > 0 ? -1 : 1; // (a sharp corner that is not a turn back only needs the wide side of the street)
    for (const [f, rt] of Math.abs(t) < 2.4 ? [[-1.4, 0.4 * o], [-0.2, 1.05 * o], [0.75, 0.6 * o]] : [[-2, 0.8], [0.45, 0.95], [1, 0], [0.45, -0.95], [-0.5, -0.8]]) ring.push(at(f * TURN, rt * TURN)); // out to the right, round, and back by the left
    ring.forEach((q, k) => { P.push(q); H.push(k ? 2 : L.half[i - 1]); S.push(L.street[i - 1]); J.push(true); }); to[i] = P.length - ring.length;
  }
  return { pts: P, half: H, street: S, junc: J, to: kept.map((k) => to[k]) };
}
// points that bend a line by nothing are dropped (the street's half width must match either side)
function simplify(L) {
  const { pts, half } = L, P = [pts[0]], H = [];
  for (let i = 1; i < pts.length; i++) { const a = P[P.length - 1], b = pts[i], c = pts[i + 1]; if (c && half[i - 1] === half[i] && seg(b[0], b[1], a, c) < 0.25 && hyp(c[0] - a[0], c[1] - a[1]) > hyp(b[0] - a[0], b[1] - a[1])) continue; P.push(b); H.push(half[i - 1]); }
  return { pts: P, half: H };
}

// a stop's sign stands on dry ground beside the road, clear of every other road: not on a bridge
const dry = (L, c, s) => { const at = pointAt(L.pts, c, s), a = L.pts[at.i - 1], b = L.pts[at.i], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, o = L.half[at.i - 1] + 1.1, x = at.x - ((b[1] - a[1]) / l) * o, z = at.z + ((b[0] - a[0]) / l) * o, near = (pts, d) => { for (let i = 1; i < pts.length; i++) if (seg(x, z, pts[i - 1], pts[i]) < d) return true; return false; };
  return !county.water.some((w) => near(w.pts, (w.half_width || 0) + 3)) && !county.roads.some((r) => near(r.pts, r.half_width + 0.4)); };
async function cityRoutes() {
  const N = await network((r) => !LIMITED.has(r.kind) && !['court', 'service', 'loop'].includes(r.kind)), g = N.g;
  const lm = county.landmarks.find((l) => l.landmark_id === FRONT.lm), a = N.cross(FRONT.street, FRONT.cross[0]), b = N.cross(FRONT.street, FRONT.cross[1]);
  // the Transit center's kerb: the buses pass it on their right
  const right = (p, q) => { const dx = g.nx[q] - g.nx[p], dz = g.nz[q] - g.nz[p]; return (lm.x - g.nx[p]) * -dz + (lm.z - g.nz[p]) * dx > 0; };
  const [p, q] = right(a, b) ? [a, b] : [b, a], front = N.path({ node: p }, { node: q });
  const places = [...addr.values(), ...orgs.values()], cells = new Map(), key = (x, z) => Math.floor(x / 250) + ',' + Math.floor(z / 250);
  for (const o of places) cells.set(key(o.x, o.z), (cells.get(key(o.x, o.z)) || 0) + 1);
  const lived = (x, z) => { let n = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) n += cells.get(key(x + i * 250, z + j * 250)) || 0; return n > 8; };
  const out = [];
  ROUTES.forEach((rt, k) => {
    const nodes = rt.via.map(([s, c]) => N.cross(s, c)), order = rt.loop ? nodes : [...nodes, ...nodes.slice(0, -1).reverse()];
    let states = front.slice(); const leg = (to) => { const w = N.path({ state: states[states.length - 1] }, to); if (!w) throw new Error('route ' + rt.id + ' has no way on'); states.push(...w); LG.push(Math.round(w.reduce((a, x) => a + g.len[x >> 1], 0))); }; const LG = [];
    for (const n of order) leg({ node: n });
    leg({ state: front[0] }); for (const s of front.slice(1)) states.push(s); // home again, to the kerb it left from
    if (process.env.LEGS) console.log(rt.id, LG);
    const L = swing(lineOf(N, states)), c = cumOf(L.pts), len = c[c.length - 1], fl = front.reduce((s, x) => s + g.len[x >> 1], 0);
    const bay = Math.min(fl - 16, 22 + 14 * (ROUTES.length - 1 - k)); // each route's own place at the kerb, 14 m apart
    const s0 = bay, s1 = len - fl + bay;
    const corners = c.filter((s, i) => { if (!i || i === c.length - 1) return false; const u = L.pts[i - 1], v = L.pts[i], w = L.pts[i + 1], l1 = c[i] - c[i - 1], l2 = c[i + 1] - c[i]; return L.junc[i] || ((v[0] - u[0]) * (w[0] - v[0]) + (v[1] - u[1]) * (w[1] - v[1])) / (l1 * l2) < 0.97; });
    const stops = [{ s: s0 }]; let next = s0 + STOP_M;
    while (next < s1 - STOP_M * 0.6) {
      let hit = null; // the clear stretch of kerb nearest the mark
      for (let d = 0; d <= 110 && hit === null; d += 5) for (const s of [next - d, next + d]) if (s < s1 - 120 && !corners.some((k2) => Math.abs(k2 - s) < 20) && dry(L, c, s)) { hit = s; break; }
      if (hit === null) { next += 60; continue; }
      const at = pointAt(L.pts, c, hit); if (lived(at.x, at.z)) stops.push({ s: hit }); next = hit + STOP_M;
    }
    stops.push({ s: s1 });
    for (const st of stops) { // named by its street and the nearest street that crosses it
      const at = pointAt(L.pts, c, st.s), nm = L.street[at.i - 1]; let best = null;
      for (const r of N.roads) { if (!r.name || r.name === nm) continue; for (let i = 1; i < r.pts.length; i++) { const d = seg(at.x, at.z, r.pts[i - 1], r.pts[i]); if (!best || d < best.d) best = { d, n: r.name }; } }
      st.street = nm; st.name = best && best.d < 160 ? `${nm} at ${best.n}` : nm;
    }
    stops[0].name = stops[stops.length - 1].name = 'Transit center';
    // each stop's distance along the simplified line (the line is the same, with fewer points)
    const Q = simplify(L), qc = cumOf(Q.pts), scale = qc[qc.length - 1] / len, line = { pts: Q.pts, half: Q.half, stops: stops.map((s) => ({ ...s, s: r1(s.s * scale) })) };
    const legs = TR.legTimes(line, Drive, TR.BUS), run = legs.reduce((x, y) => x + y, 0) / 60 + ((stops.length - 2) * TR.DWELL) / 60, buses = Math.ceil((run + LAYOVER) / HEADWAY);
    out.push({ id: rt.id, name: rt.name, headway: HEADWAY, first: FIRST, last: LAST, out: OUT[rt.id], buses, minutes: r1(run), ...line, legs: legs.map(r1) });
    console.log(`  route ${rt.id} ${rt.name}: ${(len / 1609.344).toFixed(1)} mi round trip, ${stops.length - 1} stops, ${run.toFixed(0)} min, ${buses} buses`);
  });
  return out;
}

// ---------- the school bus runs ----------
// The records name a school district, never a school, so each child rides to the nearest school building of their own district. Children who
// start at the same bell share runs: a full bus is SEATS children, its stops within a short walk of the homes, the farthest first.
const SEATS = 52, WALK = 250, MAX_STOPS = 16, MAX_M = 30000, TOO_FAR = 15000;
function schoolRiders() {
  const z = fflate.unzipSync(new Uint8Array(fs.readFileSync(DAY)), { filter: (f) => /(^|\/)records\.csv$/.test(f.name) }), text = new TextDecoder().decode(Object.values(z)[0]);
  const out = []; let head = null, f = [], cur = '', q = false;
  const row = () => { f.push(cur); cur = ''; if (!head) head = Object.fromEntries(f.map((k, i) => [k.replace(/^\ufeff/, ''), i])); else if (f[head.travel_mode] === 'school_bus') out.push({ hh: f[head.household_id], org: f[head.from_party_id], bell: +f[head.timestamp_local].slice(11, 13) * 60 + +f[head.timestamp_local].slice(14, 16) }); f = []; };
  for (let i = 0; i < text.length; i++) { const ch = text.charCodeAt(i); if (q) { if (ch === 34) { if (text.charCodeAt(i + 1) === 34) { cur += '"'; i++; } else q = false; } else cur += text[i]; } else if (ch === 34) q = true; else if (ch === 44) { f.push(cur); cur = ''; } else if (ch === 10) row(); else if (ch !== 13) cur += text[i]; }
  if (cur || f.length) row();
  return out.filter((r) => r.bell > 300 && addr.has(r.hh)); // a hand-written record at midnight carries no bell
}
async function schoolRuns() {
  const riders = schoolRiders(), schools = [];
  for (const f of fs.readdirSync(path.join(PLAN, 'chunks')).sort()) for (const b of JSON.parse(fs.readFileSync(path.join(PLAN, 'chunks', f), 'utf8')).buildings) if (b.kind === 'school') schools.push({ id: b.building_id, x: b.x, z: b.z, d: b.district });
  schools.sort((a, b) => (a.id < b.id ? -1 : 1));
  const serves = new Map(); for (const r of riders) { const m = serves.get(r.org) || serves.set(r.org, new Map()).get(r.org), d = addr.get(r.hh).d; m.set(d, (m.get(d) || 0) + 1); }
  const N = await network((r) => !LIMITED.has(r.kind)), g = N.g, groups = new Map(); let far = 0;
  const nodeAt = (x, z) => { const s = N.R.snap(x, z, 3000), e = N.R._ends(s); if (!e) { let b = 0, bd = Infinity; for (let i = 0; i < g.V; i++) { const d = hyp(g.nx[i] - s.x, g.nz[i] - s.z); if (d < bd) { bd = d; b = i; } } return b; } return hyp(g.nx[e.a] - s.x, g.nz[e.a] - s.z) <= hyp(g.nx[e.b] - s.x, g.nz[e.b] - s.z) ? e.a : e.b; };
  for (const r of riders) {
    const h = addr.get(r.hh), ds = serves.get(r.org); let best = null;
    for (const s of schools) { if (!ds.has(s.d)) continue; const d = hyp(s.x - h.x, s.z - h.z); if (!best || d < best.d) best = { d, s }; }
    if (best.d > TOO_FAR) { far++; continue; }
    const k = best.s.id + '|' + r.bell; (groups.get(k) || groups.set(k, { school: best.s, bell: r.bell, kids: [] }).get(k)).kids.push(h);
  }
  const runs = []; if (far) console.log(`  ${far} children live over ${TOO_FAR / 1000} km from every school of their own district: no bus is drawn for them`);
  for (const k of [...groups.keys()].sort()) {
    const { school, bell, kids } = groups.get(k), stops = [], home = nodeAt(school.x, school.z);
    kids.sort((a, b) => a.x - b.x || a.z - b.z);
    for (const h of kids) { let s = stops.find((o) => hyp(o.x - h.x, o.z - h.z) <= WALK && o.n < 14); if (!s) { const node = nodeAt(h.x, h.z); s = stops.find((o) => o.node === node); if (!s) stops.push((s = { node, x: g.nx[node], z: g.nz[node], n: 0 })); } s.n++; }
    // sweep round the school by bearing, a bus at a time
    stops.sort((a, b) => Math.atan2(a.z - school.z, a.x - school.x) - Math.atan2(b.z - school.z, b.x - school.x) || a.node - b.node);
    const buses = []; let bus = null; for (const s of stops) { if (!bus || bus.n + s.n > SEATS || bus.list.length >= MAX_STOPS) buses.push((bus = { n: 0, list: [] })); bus.list.push(s); bus.n += s.n; }
    for (const b of buses) {
      const left = b.list.filter((s) => s.node !== home); if (!left.length) continue;
      left.sort((p, q) => hyp(q.x - school.x, q.z - school.z) - hyp(p.x - school.x, p.z - school.z)); // the farthest first, then the nearest next
      const order = [left.shift()]; while (left.length) { const c = order[order.length - 1]; left.sort((p, q) => hyp(p.x - c.x, p.z - c.z) - hyp(q.x - c.x, q.z - c.z)); order.push(left.shift()); }
      // then untangled: any stretch that is shorter driven the other way round is turned (the school stays last)
      const D = (p, q) => hyp(p.x - q.x, p.z - q.z), way = [...order, school];
      for (let again = true, n = 0; again && n < 50; n++) { again = false; for (let i = 0; i < way.length - 2; i++) for (let j = i + 1; j < way.length - 1; j++) { const was = (i ? D(way[i - 1], way[i]) : 0) + D(way[j], way[j + 1]), now = (i ? D(way[i - 1], way[j]) : 0) + D(way[i], way[j + 1]); if (now < was - 1e-6) { way.splice(i, j - i + 1, ...way.slice(i, j + 1).reverse()); again = true; } } }
      way.pop(); order.splice(0, order.length, ...way);
      // a run too long for a child to sit through is split in two
      if (order.length > 1 && order.reduce((m, p, i) => m + D(p, order[i + 1] || school), 0) > MAX_M) { const h = order.length >> 1; for (const l of [order.slice(0, h), order.slice(h)]) buses.push({ n: l.reduce((m, p) => m + p.n, 0), list: l }); continue; }
      const states = [], ends = []; let from = { node: order[0].node }, bad = false;
      for (const n of [...order.slice(1).map((s) => s.node), home]) { const w = N.path(from, { node: n }, true); if (!w || !w.length) { bad = true; break; } states.push(...w); ends.push(states.length); from = { state: states[states.length - 1] }; }
      if (bad) { console.log('  no way for a run to ' + school.id); continue; }
      const L0 = lineOf(N, states), L = swing(L0), at = (m) => { const p = N.head(states[m - 1]); return [r1(g.nx[p]), r1(g.nz[p])]; }, c = cumOf(L.pts), ss = [Math.min(16, c[1] * 0.4)]; let i = 0;
      for (const m of ends) { const p = at(m); while (i < L0.pts.length - 1 && hyp(L0.pts[i][0] - p[0], L0.pts[i][1] - p[1]) > 0.31) i++; const k = L.to[i], back = c[k] - Math.min(20, (c[k] - c[k - 1]) * 0.45); if (back > ss[ss.length - 1] + 25) ss.push(back); } // short of the corner, not in it
      if (ss.length < 2) continue;
      const Q = simplify(L), qc = cumOf(Q.pts), scale = qc[qc.length - 1] / c[c.length - 1], stopsOut = ss.map((s) => ({ s: r1(s * scale) }));
      const v = school.d === 'D5' || school.d === 'D6' ? TR.COUNTRY : TR.BUS, line = { pts: Q.pts, half: Q.half, stops: stopsOut }, legs = TR.legTimes(line, Drive, v);
      runs.push({ school: school.id, d: school.d, bell, kids: b.n, country: v === TR.COUNTRY ? 1 : 0, ...line, stops: stopsOut.map((s) => s.s), legs: legs.map(r1) });
    }
  }
  const mins = runs.map((r) => (r.legs.reduce((a, b) => a + b, 0) + (r.stops.length - 1) * TR.DWELL) / 60).sort((a, b) => a - b);
  console.log(`  school runs: ${runs.length} for ${riders.length} children at ${new Set(runs.map((r) => r.school)).size} schools; minutes: median ${mins[mins.length >> 1].toFixed(0)}, longest ${mins[mins.length - 1].toFixed(0)}`);
  return runs;
}

const routes = await cityRoutes(), runs = await schoolRuns();

// ---------- the Miniature's share ----------
// The board shows each city route from the Transit center's tile to its farthest stop's and back, and a few of the school runs, each standing
// for many. A stop's tile is where the board draws the home nearest it.
{
  const rep = new Map(); for (const l of rows('rep_buildings.csv')) { const f = l.split(','); if (f[1] === 'household') rep.set(f[0], [+f[5], +f[6]]); }
  const homes = [...addr].filter(([id]) => rep.has(id)).map(([id, h]) => ({ ...h, t: rep.get(id) })), far = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  const tileOf = (x, z) => { let b = null, bd = Infinity; for (const h of homes) { const d = (h.x - x) ** 2 + (h.z - z) ** 2; if (d < bd) { bd = d; b = h.t; } } return b; };
  const on = (L) => { const c = cumOf(L.pts); return L.stops.map((s) => { const p = pointAt(L.pts, c, s.s ?? s); return tileOf(p.x, p.z); }); };
  for (const R of routes) { const t = on(R), n = new Map(); for (const p of t) n.set(p.join(), (n.get(p.join()) || 0) + 1); R.board = t.sort((p, q) => far(q, BOARD_HUB) - far(p, BOARD_HUB) || n.get(q.join()) - n.get(p.join()) || p[0] - q[0] || p[1] - q[1])[0]; }
  const by = new Map(); for (const R of runs) { const t = on(R), a = t[0], b = t[t.length - 1], d = far(a, b); if (d >= 3 && d <= 9) (by.get(R.bell) || by.set(R.bell, []).get(R.bell)).push({ R, a, b }); }
  for (const l of by.values()) { const ends = new Set(); let n = 0; for (const o of l.sort((p, q) => q.R.kids - p.R.kids || (p.R.school < q.R.school ? -1 : 1))) { if (n >= BOARD_RUNS || ends.has(o.b.join())) continue; ends.add(o.b.join()); o.R.board = [...o.a, ...o.b]; n++; } }
  console.log('  on the board: ' + routes.map((R) => R.id + ' to ' + R.board).join('; ') + `; ${runs.filter((r) => r.board).length} school runs`);
}

const list = (a) => '[\n' + a.map((x) => JSON.stringify(x, (k, v) => (['cum', 'D', 'how', 'marks'].includes(k) ? undefined : v))) /* the running lengths are worked out on the page */.join(',\n') + '\n]';
const note = 'Designed for the drawing, not recorded: a ride record names no route, stop or school.';
let stale = false;
function write(name, text) {
  const f = path.join(PLAN, name); if (CHECK) { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== text) { console.log('stale: ' + name); stale = true; } return; }
  fs.writeFileSync(f, text); console.log(`  ${name}: ${(text.length / 1024).toFixed(0)} KB`);
}
write('transit.json', `{"plan_version":${JSON.stringify(county.plan_version)},"generator":"tools/transit_plan.mjs","note":${JSON.stringify(note)},"hub":${JSON.stringify(FRONT.lm)},"routes":${list(routes)}}\n`);
write('school-runs.json', `{"plan_version":${JSON.stringify(county.plan_version)},"generator":"tools/transit_plan.mjs","note":${JSON.stringify(note)},"runs":${list(runs)}}\n`);
if (stale) process.exit(1);
