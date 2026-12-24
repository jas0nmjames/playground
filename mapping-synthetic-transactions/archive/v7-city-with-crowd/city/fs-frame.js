// ===== Medianville · where Full scale's camera goes for a district tab and for its first frame (M8 track C2) =====
// Pure helpers, no THREE and no DOM, so tests can call them. Everything is derived from plan-v2 (the landmark's position, the neighbourhood's
// extent, the record-bearing buildings' density); the only numbers here are the camera's own: how low and how oblique.
const DEG = Math.PI / 180;
export const OBLIQUE = 24;      // pitch (degrees) of a framed view: low, so facades and towers read (the default 42 reads as a map)
export const SUN_OFF = 0.95;    // radians (about 55 degrees) between "the sun straight behind the camera" and the camera's heading
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// The one function that decides the heading of a framed view. The camera stands on the side of its target that `heading` names
// (position = target + (sin h, cos h) * distance), so the sun is behind or beside the camera when (sin h, cos h) points toward the sun's
// horizontal direction within a quarter turn: this turns SUN_OFF away from straight behind, to whichever side is nearer north-up, so
// the sun lights the faces the camera sees and still casts shadows across them. Without a sun above the horizon (sunXZ about 0) it is north-up.
// Since E and C merged (M8), Full scale's framing uses track E's sunHeading (fs-look.js, decision 3.47); this helper stays for its test.
export function sunSafeHeading(sunXZ, fallback = 0) {
  const [sx, sz] = sunXZ || [0, 0];
  if (Math.hypot(sx, sz) < 0.05) return fallback;
  const toSun = Math.atan2(sx, sz); // heading that would put the camera exactly under the sun's side
  const a = wrap(toSun + SUN_OFF), b = wrap(toSun - SUN_OFF);
  return Math.abs(a) <= Math.abs(b) ? a : b;
}

// distance from the camera to its target: the whole extent across the view (with a margin) if it fits inside the cap, else the cap.
// cap is 0.9 of High quality's full-detail radius, so a framed view sits inside full detail whatever the viewer's current quality.
export function frameDistance(extent, aspect, fovDeg, cap) {
  const t = Math.tan((fovDeg * DEG) / 2) * Math.max(0.3, aspect); // half-width over distance
  return Math.min(cap, (extent * 0.92) / (2 * t));
}

// where a district's buildings are thickest: the record-bearing building with the most neighbours within a cell either way, nearest the
// given centre on a tie; `blds` are { x, z } in plan metres. Returns null if there are none.
export function denseSpot(blds, centre, cell = 150) {
  const grid = new Map(), key = (i, j) => i + '_' + j;
  for (const b of blds) { const k = key(Math.floor(b.x / cell), Math.floor(b.z / cell)); (grid.get(k) || grid.set(k, []).get(k)).push(b); }
  let best = null, bn = -1, bd = 1e18;
  const count = (b) => { const i = Math.floor(b.x / cell), j = Math.floor(b.z / cell); let n = 0; for (let a = i - 1; a <= i + 1; a++) for (let c = j - 1; c <= j + 1; c++) { const l = grid.get(key(a, c)); if (l) n += l.length; } return n; };
  for (const b of blds) { const n = count(b), d = Math.hypot(b.x - centre[0], b.z - centre[1]); if (n > bn || (n === bn && d < bd)) { best = b; bn = n; bd = d; } }
  return best ? { x: best.x, z: best.z, n: bn, at: count({ x: centre[0], z: centre[1] }) } : null;
}

// How much the buildings between a framed target and the camera hide it (fidelity 3, decision 3.60). The camera stands at
// target + (sin h, cos h) * dist * cos(pitch), looking down at `pitch`; the sight line runs from the target's middle (aimY) up to it. A building
// counts when its footprint (a circle of its half-diagonal) comes within `halfW` of that line, between the target and the camera, and it
// rises above the line where it stands: it adds the metres by which it does. `blds` are the plan's chunk records ({ x, z, w, d, h }); the
// target building itself is left out by id.
export function blockage(target, heading, dist, pitchDeg, blds, o = {}) {
  const dx = Math.sin(heading), dz = Math.cos(heading), tp = Math.tan(pitchDeg * DEG), reach = dist * Math.cos(pitchDeg * DEG);
  const aimY = o.aimY ?? 7, halfW = o.halfW ?? 12;
  let s = 0;
  for (const b of blds) {
    if (o.skip && b.building_id === o.skip) continue;
    const rx = b.x - target.x, rz = b.z - target.z, along = rx * dx + rz * dz;
    if (along <= 0 || along > reach) continue;
    const across = Math.abs(rx * dz - rz * dx), r = 0.5 * Math.hypot(b.w || 0, b.d || 0);
    if (across > r + halfW) continue;
    const lineY = aimY + Math.max(0, along - r) * tp;
    if ((b.h || 0) > lineY) s += (b.h || 0) - lineY;
  }
  return s;
}

// The heading for a framed view that the plan's buildings hide least, among the headings that keep the sun behind or beside the camera
// (`allowed(h)` says which: Full scale passes fs-look.js's sunHeading test). Tried in 5 degree steps out from `prefer`, the heading the sun
// rule gives on its own, so with nothing in the way the view is the one it always was; a heading is taken only if it hides less than
// `prefer` by more than 2 m, and the nearest of the least-hidden wins.
export function clearHeading(target, prefer, dist, pitchDeg, blds, allowed, o = {}) {
  let best = prefer, bs = blockage(target, prefer, dist, pitchDeg, blds, o);
  if (bs <= 0) return { heading: prefer, blockage: 0, was: 0 };
  const was = bs;
  for (let k = 1; k <= 36; k++) for (const sgn of [1, -1]) {
    const h = prefer + sgn * k * 5 * DEG; if (!allowed(h)) continue;
    const s = blockage(target, h, dist, pitchDeg, blds, o);
    if (s < bs - 2) { bs = s; best = h; }
  }
  return { heading: best, blockage: bs, was };
}
