// ===== Medianville · lights that follow the records (decision 3.88) =====
// After dark, a lit window stands for someone. Both cities ask this file whose window it is and whether it is lit:
//   a home      goes dark while its household's power is out (the day's utilities.power_outage records: start, and minutes until it came back),
//               and keeps other hours when someone in it works nights (persons.csv, work_schedule = night);
//   a business  is lit while it is open (organizations.csv, hours, on this day of the week) and nearly dark once it closes.
// Which window is lit within a home, and how many are lit by the hour, stay drawing choices. Full scale reads a building's own households and
// organizations; in the Miniature, where one home stands for about 150 households, each window belongs to one of them.
// A plain script (window.MVLights), read only once the day's run is in; before that, and for any building nothing is known about, the hour alone decides.
(function () {
  const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], CLOSED = [0, 0];
  // 'Mo-Fr 08:00-17:00', 'Su,We 08:00-21:00', '11:00-22:00', '24h' and a weekday (0 Sunday) → [open, close] in minutes; close is past 1440 when it runs
  // over midnight; [0, 0] when closed that day; null when it can't be read
  function hoursOn(text, wd) {
    const s = String(text || '').trim(); if (s === '24h') return [0, 1440];
    const m = /^(?:([A-Za-z,-]+)\s+)?(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/.exec(s); if (!m) return null;
    if (m[1]) {
      let on = false;
      for (const part of m[1].split(',')) { const [a, b] = part.split('-').map((d) => DAYS.indexOf(d)); if (a < 0 || (part.includes('-') && b < 0)) return null; if (b === undefined ? wd === a : a <= b ? wd >= a && wd <= b : wd >= a || wd <= b) on = true; }
      if (!on) return CLOSED;
    }
    const o = +m[2] * 60 + +m[3], c = +m[4] * 60 + +m[5]; return [o, c <= o ? c + 1440 : c];
  }

  // a rule, packed as the shader reads it: [power back, opens, closes, power out], in steps of 6 minutes. closes = 0: a home; 251 and 252: a home whose
  // night worker lives alone, or with others. A rule of [0, 0, 0, 1] says nothing, which is also what the shader sees on a mesh without one.
  const STEP = 6, NONE = [0, 0, 0, 1], ALONE = 251, SHARED = 252;
  const L = { rev: 0, out: new Map() }, cache = new Map();
  const union = (ids) => { let o = 255, c = 0; for (const id of ids) { const q = rule(id); if (q === NONE) return NONE; if (q[0] || q[2] <= 1) continue; o = Math.min(o, q[1]); c = Math.max(c, q[2]); } return c ? [0, o, c, 1] : [0, 1, 1, 1]; }; // an office tower's face: lit while any of its businesses is open
  const u8 = (m) => Math.max(0, Math.min(250, Math.round(m / STEP)));

  function read() { // once, when the day's run is in
    if (L.rev || !(window.H && H.realLoaded && H.records && H.party && H.party.size)) return L.rev > 0;
    for (const r of H.records) {
      if (r.job_category !== 'utilities.power_outage' || !r._hh || !(r.time_minutes > 0)) continue;
      const a = u8(r._t), b = Math.max(a + 1, u8(Math.min(1500, r._t + r.time_minutes))), was = L.out.get(r._hh.id);
      L.out.set(r._hh.id, was ? [Math.min(was[0], a), Math.max(was[1], b)] : [a, b]);
    }
    const iso = (window.App && App.dayIso) || MVDay.D.iso; L.wd = new Date(iso + 'T00:00:00Z').getUTCDay();
    cache.clear(); assign(H.plan.wins); L.rev++; return true;
  }
  // the rule of a party: a household or an organization
  function rule(id) {
    let q = cache.get(id); if (q) return q;
    const p = H.party.get(id); q = NONE;
    if (p && p.type === 'household') { const o = L.out.get(id), n = p.night ? (p.info && p.info.size === 1 ? ALONE : SHARED) : 0; if (o || n) q = [o ? o[1] : 0, 0, n, o ? o[0] : 1]; }
    else if (p && p.type === 'org') { const h = hoursOn(p.hours, L.wd); if (h) q = h === CLOSED ? [0, 1, 1, 1] : [0, u8(h[0]), Math.max(1, u8(h[1])), 1]; }
    cache.set(id, q); return q;
  }

  // how much of the evening's light is on at a minute of the day, in a home nothing is known about: 1 in the evening, falling after 10 PM
  const home = (m) => Math.min(1, H.litFrac(m) / 0.6);
  // the same sum as the shader's (GLSL below): power (0 or 1) and the share of windows lit, against the evening's
  const OPEN = 1.7, SHUT = 0.1;
  function state(q, m) {
    const t = m / STEP, day = 1440 / STEP, power = q[0] > q[3] && t >= q[3] && t < q[0] ? 0 : 1; let k = home(m);
    if (q[2] === ALONE) k = t >= 215 || t < 72 ? 0 : k;
    else if (q[2] === SHARED) k = t >= 205 && t < 220 ? 1 : t >= 65 && t < 80 ? Math.max(k, 0.9) : k;
    else if (q[2] > 0) k = (t >= q[1] && t < q[2]) || (t + day >= q[1] && t + day < q[2]) ? OPEN : SHUT;
    return [power, k];
  }
  const GLSL = `
attribute vec4 aL; uniform float uMin; uniform float uHome; varying vec2 vLt;
vec2 mvLight(vec4 q){ float t = uMin / 6., pw = q.x > q.w && t >= q.w && t < q.x ? 0. : 1., k = uHome;
  if (q.z > 251.5) k = t >= 205. && t < 220. ? 1. : t >= 65. && t < 80. ? max(k, .9) : k;
  else if (q.z > 250.5) k = t >= 215. || t < 72. ? 0. : k;
  else if (q.z > .5) k = (t >= q.y && t < q.z) || (t + 240. >= q.y && t + 240. < q.z) ? ${OPEN.toFixed(1)} : ${SHUT.toFixed(1)};
  return vec2(pw, k); }
`;

  // Full scale: the rules of a mesh's windows and lamps. marks: [vertex a building's parts end at, building id], in order. A window goes to one of the
  // building's households by its own number, so a block of flats loses the windows of the homes that lost power; the ground floor of a building with a
  // business is the business's. Returns a Uint8Array of four per vertex, or null when no rule applies.
  function attribute(pack, marks) {
    if (!L.rev || !window.MVPlan || !MVPlan.addr || !marks) return null;
    const n = pack.pos.length / 3, a = new Uint8Array(n * 4); let i = 0, any = false;
    for (const [end, id] of marks) {
      const e = id && MVPlan.addr.bld.get(id), hh = e ? e.households : [], org = e ? e.orgs : []; let tower = null;
      for (; i < end && i < n; i++) {
        a[i * 4 + 3] = 1; const k = pack.pk[i * 2], y = pack.pos[i * 3 + 1]; if (!e || (k !== 7 && k !== 16 && k !== 13) || (k === 13 && y > 3)) continue; // a lamp above 3 m is the street's
        const list = org.length && (!hh.length || y < 3.7) ? org : hh; if (!list.length) continue;
        if (k === 16 && list === hh && hh.length > 1) continue; // a curtain wall is one face, lit pane by pane: no one household's
        const q = k === 16 && list === org ? (tower = tower || union(org)) : rule(list[pack.pk[i * 2 + 1] % list.length]); if (q !== NONE) { a[i * 4] = q[0]; a[i * 4 + 1] = q[1]; a[i * 4 + 2] = q[2]; a[i * 4 + 3] = q[3]; any = true; }
      }
    }
    for (; i < n; i++) a[i * 4 + 3] = 1;
    return any ? a : null;
  }

  // the Miniature: a window is one household of those its home stands for, or one organization of its place's
  function assign(wins) {
    const by = new Map();
    for (const p of H.party.values()) if (p.rep && (p.type === 'household' ? p.info : p.hours)) (by.get(p.rep) || by.set(p.rep, []).get(p.rep)).push(p.id);
    for (const w of wins) { const l = w.rep && by.get(w.rep); w.rule = l && l.length ? rule(l[Math.floor(((w.seed * 7919) % 1) * l.length)]) : null; }
  }
  // whether a Miniature window is lit: seed under the share for the hour; workLit's daytime office share where a place has no hours
  function winLit(w, m) {
    if (!w.rule) return w.seed < (w.work ? H.workLit(m) : H.litFrac(m));
    const [power, k] = state(w.rule, m); return power > 0 && w.seed < 0.6 * Math.min(1.35, k);
  }
  window.MVLights = { read, rule, state, home, hoursOn, attribute, winLit, GLSL, NONE, get rev() { return L.rev; }, out: L.out };
})();
