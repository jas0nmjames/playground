// ===== Medianville · the city plan in the viewer (wave 3a) =====
// One small classic script, loaded with the page, that every view and the map sheet share:
//   - loaders for the city plan (data/plan/v3 since the growth era; PLAN is the one setting): the representative-building map at page load (real-day.js needs it to place
//     households), and everything else (county.json, addresses, organization sites, building chunks) only on demand;
//   - lookups: which district and neighbourhood a point is in, each district's and neighbourhood's centre, where a party lives;
//   - where a record runs on the plan, and where a failure's × lands (decision 3.3 as revised in 3a);
//   - failure flags keyed by plan building, so Full scale and the map sheet count failures the same way;
//   - the bridge between today's 20 × 20 Miniature (v3's board, rebuilt in wave 4) and the plan.
// Nothing here draws. It needs no WebGL. Coordinates are plan metres: +x east, −z north.
(function () {
  // The plan the viewer reads. Plan-v2 stays published in data/plan/v2/ for the archived viewers. Plan-v1 (spec-v1.1) stays published in data/plan/v1/, but the lens blocks' centres and extents
  // (systems-lens/blocks.json) are plan-v2's and v3's, so viewing plan-v1 needs those from before wave 3v too.
  const PLAN = 'v3';
  const BASE = 'data/plan/' + PLAN + '/';
  const CHUNK = 300;
  const DNAME = { D1: 'Downtown', D2: 'Inner suburbs', D3: 'Outer suburbs', D4: 'Satellite city', D5: 'Rural town', D6: 'Open country' };
  const DIDS = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6'];
  const P = (window.MVPlan = { PLAN, BASE, CHUNK, DNAME, DIDS, county: null, rep: null, addr: null });

  // ---------- CSV (plan files are plain: quoted fields may hold commas, no newlines in fields) ----------
  function parseCSV(text) {
    const out = []; let i = 0; const N = text.length;
    if (text.charCodeAt(0) === 0xfeff) i = 1;
    while (i < N) {
      const row = [];
      for (;;) {
        let v = '';
        if (text[i] === '"') {
          i++;
          for (;;) { const q = text.indexOf('"', i); if (q < 0) { v += text.slice(i); i = N; break; } v += text.slice(i, q); i = q + 1; if (text[i] === '"') { v += '"'; i++; } else break; }
        } else { let j = i; while (j < N && text[j] !== ',' && text[j] !== '\n' && text[j] !== '\r') j++; v = text.slice(i, j); i = j; }
        row.push(v);
        if (text[i] === ',') { i++; continue; }
        if (text[i] === '\r') i++;
        if (text[i] === '\n') i++;
        break;
      }
      if (row.length > 1 || row[0] !== '') out.push(row);
    }
    return out;
  }
  P.parseCSV = parseCSV;
  const again = (window.MedianvilleRuns && window.MedianvilleRuns.again) || ((job) => job()); // a dropped connection is tried again (runs.js)
  const getText = (f, signal) => fetch(BASE + f, { signal }).then((r) => { if (!r.ok) throw new Error(f + ': ' + r.status); return r.text(); });
  const getJSON = (f, signal) => fetch(BASE + f, { signal }).then((r) => { if (!r.ok) throw new Error(f + ': ' + r.status); return r.json(); });
  const once = (fn) => { let p = null; return () => p || (p = fn().catch((e) => { p = null; throw e; })); };

  // ---------- representative buildings (loaded with the page; ~185 KB gzipped) ----------
  // rep.party: party id → { rep, kind, district, tx, ty, n, model }; rep.members: rep id → [party ids]
  P.loadRep = once(async () => {
    const rows = parseCSV(await again((signal) => getText('rep_buildings.csv', signal))), h = rows[0], c = (k) => h.indexOf(k);
    const iP = c('party_id'), iK = c('party_kind'), iD = c('district'), iR = c('rep_id'), iRK = c('rep_kind'), iX = c('tile_x'), iY = c('tile_y'), iN = c('stands_for'), iM = c('model_building_id');
    const party = new Map(), members = new Map(), info = new Map();
    for (let k = 1; k < rows.length; k++) {
      const r = rows[k], e = { rep: r[iR], kind: r[iRK], party_kind: r[iK], district: r[iD], tx: +r[iX], ty: +r[iY], n: +r[iN], model: r[iM] };
      party.set(r[iP], e);
      (members.get(e.rep) || members.set(e.rep, []).get(e.rep)).push(r[iP]);
      if (!info.has(e.rep)) info.set(e.rep, { rep: e.rep, kind: e.kind, district: e.district, tx: e.tx, ty: e.ty, n: e.n, model: e.model });
    }
    return (P.rep = { party, members, info });
  });

  // ---------- county.json: the coarse plan, district and neighbourhood outlines ----------
  const inPoly = (pt, poly) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, zi] = poly[i], [xj, zj] = poly[j];
      if ((zi > pt[1]) !== (zj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - zi)) / (zj - zi) + xi) c = !c;
    }
    return c;
  };
  P.inPoly = inPoly;
  const bbox = (polys) => { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const p of polys) for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { x0, z0, x1, z1 }; };
  const centroid = (poly) => { let a = 0, cx = 0, cz = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const f = poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1]; a += f; cx += (poly[j][0] + poly[i][0]) * f; cz += (poly[j][1] + poly[i][1]) * f; } a *= 0.5; return Math.abs(a) < 1e-6 ? poly[0].slice() : [cx / (6 * a), cz / (6 * a), Math.abs(a)]; };
  P.load = once(async () => {
    const c = await getJSON('county.json');
    P.county = c;
    P.districts = {};
    for (const d of c.districts) {
      const b = bbox(d.outline);
      let centre;
      if (d.minus) centre = null; // D6 is the county minus the others: its centre is its Open country neighbourhood's
      else { const cs = d.outline.map(centroid).sort((a, b2) => b2[2] - a[2]); centre = [cs[0][0], cs[0][1]]; } // the largest part (the town, not its park or airfield)
      P.districts[d.id] = { id: d.id, name: d.name, outline: d.outline, minus: d.minus || null, bbox: b, centre, neighbourhoods: [] };
    }
    for (const n of c.neighbourhoods) {
      const cs = n.outline.map(centroid).sort((a, b2) => b2[2] - a[2]);
      const nb = { district: n.district, name: n.name, outline: n.outline, bbox: bbox(n.outline), centre: [cs[0][0], cs[0][1]] };
      P.districts[n.district].neighbourhoods.push(nb);
    }
    // D6's centre: the Route 9 Crossroads hamlet (its mapped block), else the first neighbourhood
    const d6 = P.districts.D6, cr = d6.neighbourhoods.find((n) => n.name === 'Crossroads') || d6.neighbourhoods[0];
    d6.centre = cr ? cr.centre.slice() : [(c.bounds.x0 + c.bounds.x1) / 2, (c.bounds.z0 + c.bounds.z1) / 2];
    // out of town: the plan's west edge, level with the State Road's last point (the 79 organizations outside Medianville). The road itself ends in
    // Dunmore, 7.7 km short of the edge, so its end was a house on Oak Street
    const sr = c.roads.filter((r) => r.name === 'State Road').flatMap((r) => r.pts);
    P.OUT = [c.bounds.x0, sr.length ? sr.reduce((a, b2) => (b2[0] < a[0] ? b2 : a))[1] : 0];
    return c;
  });
  // the district a point is in (D1–D5 by outline, else D6), and the first neighbourhood whose outline holds it
  P.districtAt = (x, z) => {
    if (!P.districts) return null;
    for (const id of DIDS.slice(0, 5)) if (P.districts[id].outline.some((poly) => inPoly([x, z], poly))) return id;
    return 'D6';
  };
  P.neighbourhoodAt = (x, z) => {
    const d = P.districtAt(x, z); if (!d) return null;
    const list = P.districts[d].neighbourhoods;
    for (const n of list) if (n.outline.some((poly) => inPoly([x, z], poly))) return n;
    // between outlines: the nearest centre in the district
    let best = null, bd = 1e18; for (const n of list) { const dd = (n.centre[0] - x) ** 2 + (n.centre[1] - z) ** 2; if (dd < bd) (bd = dd), (best = n); }
    return best;
  };
  P.neighbourhood = (d, name) => (P.districts && P.districts[d] ? P.districts[d].neighbourhoods.find((n) => n.name === name) || null : null);

  // ---------- addresses and organization sites (on demand: ~770 KB gzipped) ----------
  // addr.hh: household id → { b, unit, address, x, z, d, nb }; addr.org: org id → same, or { outside: true };
  // addr.bld: building id → { x, z, d, nb, households: [ids], orgs: [ids], address }
  P.loadAddresses = once(async () => {
    const [a, o] = await Promise.all([getText('addresses.csv'), getText('org_sites.csv'), P.load(), P.loadRep(), window.MVTransit && MVTransit.loadLines()]); // the bus lines, for a missed bus's stop
    const hh = new Map(), org = new Map(), bld = new Map();
    const B = (id, x, z, d, nb, address) => bld.get(id) || bld.set(id, { id, x, z, d, nb, address: address.replace(/^(\d+ [^,]+)(, (Apt|Room|Bed|Unit|Lot|Pad) [^,]+)?/, '$1'), households: [], orgs: [] }).get(id);
    const ra = parseCSV(a);
    for (let k = 1; k < ra.length; k++) {
      const [id, d, nb, b, unit, address, x, z] = ra[k];
      const e = { b, unit, address, x: +x, z: +z, d, nb }; hh.set(id, e); B(b, e.x, e.z, d, nb, address).households.push(id);
    }
    const ro = parseCSV(o);
    for (let k = 1; k < ro.length; k++) {
      const [id, d, nb, b, address, x, z] = ro[k];
      if (d === 'outside' || !b) { org.set(id, { outside: true, d: 'outside', x: P.OUT[0], z: P.OUT[1] }); continue; }
      const e = { b, address, x: +x, z: +z, d, nb }; org.set(id, e); B(b, e.x, e.z, d, nb, address).orgs.push(id);
    }
    return (P.addr = { hh, org, bld });
  });
  // A #place= link names a building of the plan it was made on: plan-v1 when it carries no plan= (before wave 3v), plan-v2 with plan=v2.
  // The plan's building-id-map-v1.csv maps every plan-v1 building that holds a household, an organization or a landmark to its building
  // of today; building-id-map-v2.csv lists only the plan-v2 buildings that are gone, because the others keep their ids.
  const idMap = (v) => once(async () => {
    const rows = parseCSV(await getText('building-id-map-' + v + '.csv'));
    const m = new Map(); for (let k = 1; k < rows.length; k++) m.set(rows[k][0], rows[k][1]);
    return m;
  });
  const ID_MAPS = { v1: idMap('v1'), v2: idMap('v2') };
  P.placeFromLink = async (id, plan) => {
    if (!id) return null;
    if ((plan || 'v1') === PLAN) return id;
    const from = plan || 'v1'; if (!ID_MAPS[from]) return null;
    return (await ID_MAPS[from]()).get(id) || (from === 'v1' ? null : id);
  };
  P.buildingInfo = (id) => (P.addr ? P.addr.bld.get(id) || null : null);

  // ---------- building chunks (300 m; on demand, cached) ----------
  const chunks = new Map();
  P.chunkKey = (x, z) => Math.floor(x / CHUNK) + '_' + Math.floor(z / CHUNK);
  P.chunk = (cx, cz) => {
    const k = cx + '_' + cz;
    // a square with no file has no buildings, and is not asked for again. One that did not arrive is forgotten, so the next look at it asks once more (its list says `missed`)
    if (!chunks.has(k)) chunks.set(k, again((signal) => getJSON('chunks/' + k + '.json', signal)).then((j) => j.buildings).catch((e) => { if (/: 404$/.test(e && e.message)) return []; chunks.delete(k); return Object.assign([], { missed: true }); }));
    return chunks.get(k);
  };
  // every building as Full scale draws it from a distance (far.json, tools/far_city.mjs; city/fs-far.js reads it)
  P.loadFar = once(() => getJSON('far.json'));
  // a building's full record (footprint, kind, era kit, recipe…), from its chunk. Needs its position, which the address
  // files give for every building that opens a record; other ids return null.
  P.building = async (id) => {
    await P.loadAddresses();
    const b = P.addr.bld.get(id); if (!b) return null;
    const list = await P.chunk(Math.floor(b.x / CHUNK), Math.floor(b.z / CHUNK));
    return list.find((q) => q.building_id === id) || null;
  };

  // ---------- parties and records on the plan ----------
  // A party is a viewer party (H.party): households and organizations by their run id; persons were already
  // resolved to their household. Anything outside Medianville, or unknown, is at P.OUT.
  P.partySite = (p) => {
    if (!P.addr || !p) return null;
    const id = typeof p === 'string' ? p : p.id;
    return P.addr.hh.get(id) || P.addr.org.get(id) || null;
  };
  P.partyXZ = (p) => { const s = P.partySite(p); return s ? [s.x, s.z] : P.OUT ? P.OUT.slice() : [0, 0]; };
  // ---------- bus stops, for missed buses ----------
  // The records say that someone missed a bus, never at which stop, and the plan maps only three stops. So a missed bus is
  // marked at a stop placed for it: on the main street nearest the home, one every STOP_EVERY metres, on the home's side
  // of the street and clear of crossings and water. The cards say the stop is placed, not recorded.
  const MAIN = new Set(['arterial', 'avenue', 'boulevard', 'state', 'county', 'route']), STOP_EVERY = 250;
  const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
  const nearLine = (x, z, pts, d) => { for (let i = 1; i < pts.length; i++) if (segD(x, z, pts[i - 1], pts[i]) < d) return true; return false; };
  const lengthOf = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
  // the point s metres along a line, and the unit normal there
  const along = (pts, s) => {
    for (let i = 1; ; i++) {
      const [ax, az] = pts[i - 1], dx = pts[i][0] - ax, dz = pts[i][1] - az, l = Math.hypot(dx, dz) || 1;
      if (s <= l || i === pts.length - 1) { const t = Math.min(1, s / l); return [ax + dx * t, az + dz * t, -dz / l, dx / l]; }
      s -= l;
    }
  };
  let slots = null; const stops = new Map();
  const stopSlots = () => slots || (slots = P.county.roads.flatMap((road) => {
    if (!MAIN.has(road.kind) || !road.name) return [];
    const L = lengthOf(road.pts), n = Math.max(1, Math.round(L / STOP_EVERY)), out = [];
    for (let i = 0; i < n; i++) { const s = ((i + 0.5) * L) / n, [x, z] = along(road.pts, s); out.push({ road, L, i, s, x, z }); }
    return out;
  }));
  // the kerb at s on one side of the road
  const kerb = (q, s, side) => { const [x, z, nx, nz] = along(q.road.pts, s), off = q.road.half_width + 2; return [x + nx * off * side, z + nz * off * side]; };
  const clear = (q, [x, z]) => !P.county.roads.some((r) => r.street_id !== q.road.street_id && nearLine(x, z, r.pts, r.half_width + 4)) && !P.county.water.some((w) => nearLine(x, z, w.pts, w.half_width || 0));
  // since the plan has bus routes (transit.json, plan 1.9), a missed bus is marked at their nearest stop, up to a 10 minute walk from the home;
  // a home farther from any route keeps a stop placed on its nearest main street, as before
  P.stopFor = (x, z) => {
    const T = window.MVTransit && MVTransit.stopNear(x, z);
    if (T) {
      const key = 'stop:' + T.key;
      if (!stops.has(key)) { const nb = P.neighbourhoodAt(T.x, T.z); stops.set(key, { key, x: T.x, z: T.z, street: T.street, name: `Bus stop on ${T.name === 'Transit center' ? T.street : T.name}`, d: P.districtAt(T.x, T.z), nb: nb ? nb.name : '', route: true }); }
      return stops.get(key);
    }
    let q = null, bd = Infinity; for (const c of stopSlots()) { const d = (c.x - x) ** 2 + (c.z - z) ** 2; if (d < bd) { bd = d; q = c; } }
    if (!q) return null;
    const [px, pz, nx, nz] = along(q.road.pts, q.s), side = (x - px) * nx + (z - pz) * nz >= 0 ? 1 : -1;
    const key = `stop:${q.road.road_id}:${q.i}${side > 0 ? 'a' : 'b'}`;
    if (!stops.has(key)) {
      let at = kerb(q, q.s, side);
      for (let k = 1; k <= 20 && !clear(q, at); k++) { const s = q.s + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 6; if (s > 0 && s < q.L) { const p = kerb(q, s, side); if (clear(q, p)) at = p; } }
      const nb = P.neighbourhoodAt(at[0], at[1]);
      stops.set(key, { key, x: at[0], z: at[1], street: q.road.name, name: `Bus stop on ${q.road.name}`, d: P.districtAt(at[0], at[1]), nb: nb ? nb.name : '' });
    }
    return stops.get(key);
  };
  P.stopInfo = (key) => stops.get(key) || null; // a stop some record has already been marked at
  P.STOP_NOTE = 'Placed on the nearest main street. The record doesn’t name a stop.';
  P.STOP_NOTE_ROUTE = 'Marked at the bus stop nearest the home. The record doesn’t name a stop.';
  // the bus on a missed bus's marker, about 16 units wide around 0, 0 (its windows are cut out)
  P.BUS_PATH = 'M-6 -6.5H6A1.5 1.5 0 0 1 7.5 -5V3H-7.5V-5A1.5 1.5 0 0 1 -6 -6.5ZM-5.5 -4.5V-0.8H-0.7V-4.5ZM0.7 -4.5V-0.8H5.5V-4.5ZM-5.9 4A1.9 1.9 0 0 1 -2.1 4A1.9 1.9 0 0 1 -5.9 4ZM2.1 4A1.9 1.9 0 0 1 5.9 4A1.9 1.9 0 0 1 2.1 4Z';

  // Where a record runs on the plan: a → b in plan metres, and for a failure where its × lands.
  // at: 'place' (in person: the place that declined, closed or turned them away), 'stop' (a missed bus:
  // the stop placed on the main street nearest the home) or 'home' (no trip: online, phone, mail, autopay).
  // place: the building id, or the stop's key, that gets the record (and, for a failure, the flag). Requires loadAddresses().
  P.recordEnds = (r) => {
    if (r._pe) return r._pe;
    const home = P.partyXZ(r._hh), siteOf = (p) => P.partySite(p);
    let a = P.partyXZ(r._from), b = P.partyXZ(r._to), place = (siteOf(r._to) || {}).b || (siteOf(r._from) || {}).b || null, at = null;
    if (r._vk === 'fail') {
      at = r._at || 'place';
      if (at === 'place') { const s = siteOf(r._atParty || (r._to && r._to.type === 'org' ? r._to : r._from)); a = home; b = s && !s.outside ? [s.x, s.z] : home; place = s && !s.outside ? s.b : (siteOf(r._hh) || {}).b || null; }
      else if (at === 'stop' && (!r._real || /missed_bus/.test(r.job_category)) && siteOf(r._hh) && !siteOf(r._hh).outside && P.stopFor(home[0], home[1])) { const s = P.stopFor(home[0], home[1]); a = home; b = [s.x, s.z]; place = s.key; }
      else { at = 'home'; a = home; b = home; place = (siteOf(r._hh) || {}).b || null; }
    }
    return (r._pe = { a, b, at, place });
  };
  P.failPlace = (r) => P.recordEnds(r).place || 'OUT';

  // ---------- failure flags keyed by plan building ----------
  // The same rules as the Miniature's (city/fail-marks.js): marked while a failure there is recent, counts kept for the whole day.
  // pins: Map building id or stop key → { key, stop, x, z, recs, last, born, vis, downAt }. Every failure is counted; none is sampled.
  const PIN = { cur: 0, recs: null, map: new Map() };
  P.pins = PIN.map;
  P.syncPins = (S) => {
    if (!P.addr || !window.H || !H.records) return PIN.map;
    const add = (r, live) => {
      const e = P.recordEnds(r), key = e.place || 'OUT';
      let p = PIN.map.get(key);
      // a flag first seen while catching up (a seek, or the sheet reopened) starts down, as the Miniature's do after a seek;
      // otherwise its 0.7 s fall would wait on the animation clock, which stands still while paused
      if (!p) { p = { key, stop: P.stopInfo(key), x: e.b[0], z: e.b[1], recs: [], born: live ? S.animNow : -99, vis: 0, downAt: live ? null : -1e9 }; PIN.map.set(key, p); }
      else if (live) p.born = S.animNow;
      p.recs.push(r); p.last = r._t;
    };
    if (PIN.recs !== H.records || S.idx < PIN.cur) {
      PIN.map.clear(); PIN.recs = H.records; PIN.cur = 0;
      const n = S.idx; for (let i = 0; i < n; i++) if (H.records[i]._vk === 'fail') add(H.records[i], false);
      PIN.cur = n;
      for (const p of PIN.map.values()) p.downAt = S.t - p.last < MVFail.HOLD ? null : -1e9;
    }
    for (; PIN.cur < S.idx; PIN.cur++) { const r = H.records[PIN.cur]; if (r._vk === 'fail') add(r, S.playing && S.t - r._t < 3); }
    for (const p of PIN.map.values()) MVFail.clock(S, p);
    return PIN.map;
  };
  P.failureTotal = () => { let n = 0; for (const p of PIN.map.values()) n += p.recs.length; return n; };

  // ---------- the bridge to the Miniature (M8: the plan's own 24 × 18 board, data/plan/v3/miniature.js) ----------
  // The Miniature's tiles carry the plan's district ids (D1 to D6), so a district id is its own key; the V3_ names stay for the callers
  // that haven't been renamed. Every representative building has its own building on the board (see H.repHome and H.repOrg).
  const V3_TO_D = { D1: 'D1', D2: 'D2', D3: 'D3', D4: 'D4', D5: 'D5', D6: 'D6' };
  const D_TO_V3 = V3_TO_D;
  P.V3_TO_D = V3_TO_D; P.D_TO_V3 = D_TO_V3;
  const regionBox = (kind) => {
    let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
    for (const t of H.tiles) if (t.d === kind) { x0 = Math.min(x0, t.x); x1 = Math.max(x1, t.x); y0 = Math.min(y0, t.y); y1 = Math.max(y1, t.y); }
    return { x0, y0, x1, y1 };
  };
  // v3 building (household or org party with .tile) → the representative ids drawn there
  P.repsAt = (v3) => (v3 && (v3.reps || [])) || [];
  // the v3 party (home or building) that shows a party's representative in today's Miniature
  P.miniBuildingOf = (party) => (party ? party.home || party.v3 || (party.reps && party.anchor ? party : null) || (party.tile && party.tile.org) || party : null);
  // Miniature world point [x, z] (v3 tile units, board centred on 0) → plan { district, neighbourhood, x, z }.
  // A tile with representative homes or places on it gives their district and neighbourhood; otherwise the v3 district
  // gives the plan district, and the point's place in its v3 region gives the same relative place in the district.
  P.miniToPlan = (wx, wz) => {
    if (!P.districts || !window.H) return null;
    const t = H.T(Math.floor(wx + H.NX / 2), Math.floor(wz + H.NY / 2)) || H.T(Math.max(0, Math.min(H.NX - 1, Math.floor(wx + H.NX / 2))), Math.max(0, Math.min(H.NY - 1, Math.floor(wz + H.NY / 2))));
    const hosted = t ? t.homes.concat(t.orgs).flatMap((h) => h.reps || []) : [];
    if (hosted.length && P.rep && P.addr) {
      // the representative's neighbourhood: the most common neighbourhood among its members
      const rep = hosted.sort()[0], votes = new Map();
      for (const id of P.rep.members.get(rep) || []) { const s = P.partySite(id); if (s && !s.outside) { const k = s.d + '/' + s.nb; votes.set(k, (votes.get(k) || 0) + 1); } }
      const top = [...votes].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
      if (top) { const [d, name] = top[0].split('/'), n = P.neighbourhood(d, name); if (n) return { district: d, neighbourhood: n.name, x: n.centre[0], z: n.centre[1], rep }; }
    }
    const kind = t ? t.d : 'D1', d = V3_TO_D[kind] || 'D1', box = regionBox(kind), D = P.districts[d];
    const fx = box.x1 > box.x0 ? (wx + H.NX / 2 - 0.5 - box.x0) / (box.x1 - box.x0) : 0.5, fz = box.y1 > box.y0 ? (wz + H.NY / 2 - 0.5 - box.y0) / (box.y1 - box.y0) : 0.5;
    let x, z;
    if (d === 'D6') [x, z] = D.centre;
    else { const b = D.bbox; x = b.x0 + Math.max(0, Math.min(1, fx)) * (b.x1 - b.x0); z = b.z0 + Math.max(0, Math.min(1, fz)) * (b.z1 - b.z0); }
    let n = P.neighbourhoodAt(x, z);
    // plan-v2's D2 and D3 are scattered tracts and communities, so the box point often lies in another district: take the
    // district's neighbourhood nearest it instead
    if ((!n || n.district !== d) && D.neighbourhoods && D.neighbourhoods.length) n = D.neighbourhoods.slice().sort((a, b) => Math.hypot(a.centre[0] - x, a.centre[1] - z) - Math.hypot(b.centre[0] - x, b.centre[1] - z) || (a.name < b.name ? -1 : 1))[0];
    return { district: d, neighbourhood: n ? n.name : '', x: n ? n.centre[0] : x, z: n ? n.centre[1] : z };
  };
  // plan point → Miniature world point [x, z]: the representative of the nearest home with an address (when addresses
  // have loaded), else the same relative place in the district's v3 region.
  P.planToMini = (x, z) => {
    if (!window.H) return [0, 0];
    if (P.addr && P.rep) {
      let best = null, bd = 400 * 400;
      for (const b of P.addr.bld.values()) { if (!b.households.length) continue; const dd = (b.x - x) ** 2 + (b.z - z) ** 2; if (dd < bd) (bd = dd), (best = b); }
      if (best) { const p = H.party.get(best.households[0]); if (p && p.anchor) return [p.anchor[0], p.anchor[2]]; }
    }
    const d = (P.districts && P.districtAt(x, z)) || 'D1', kind = D_TO_V3[d], box = regionBox(kind), D = P.districts && P.districts[d];
    const ox = (H.NX - 1) / 2, oz = (H.NY - 1) / 2;
    if (!D || d === 'D6') return [(box.x0 + box.x1) / 2 - ox, (box.y0 + box.y1) / 2 - oz];
    const b = D.bbox, fx = (x - b.x0) / (b.x1 - b.x0 || 1), fz = (z - b.z0) / (b.z1 - b.z0 || 1);
    return [box.x0 + Math.max(0, Math.min(1, fx)) * (box.x1 - box.x0) - ox, box.y0 + Math.max(0, Math.min(1, fz)) * (box.y1 - box.y0) - oz];
  };
  // representative id → the v3 party that shows it ({ anchor: [x, y, z], tile }), for Fly here in the Miniature
  P.miniOfRep = (rep) => {
    if (!window.H) return null;
    for (const h of H.households) if (h.reps && h.reps.includes(rep)) return h;
    for (const o of H.orgs) if (o.reps && o.reps.includes(rep)) return o;
    return null;
  };
  // a plan building → its representative ids (from the parties that live or work there)
  P.repsOfBuilding = (id) => {
    const b = P.buildingInfo(id); if (!b || !P.rep) return [];
    const out = new Set(); for (const pid of b.households.concat(b.orgs)) { const e = P.rep.party.get(pid); if (e) out.add(e.rep); }
    return [...out].sort();
  };
})();
