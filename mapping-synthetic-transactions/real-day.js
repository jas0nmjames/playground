// ===== Medianville in Motion v3 · the real synthetic day =====
// Loads one day's run and puts it on v3's city. Which day comes from data/runs/manifest.json through runs.js: the
// manifest's default, or ?run=<id>. Without a manifest it loads data/medianville_2027-03-03.zip (v1's 201,753 records
// under the city's new name). v3 draws one small town, so the run's six districts and its organizations are
// folded onto its homes and buildings (see the build below). Records keep their
// real ids, names, amounts, districts and text; only their position on the map is
// approximate. Until the zip has loaded, v3's own placeholder day plays.
(function () {
  const FALLBACK = 'data/medianville_2027-03-03.zip';
  let RUN = FALLBACK, RUN_BYTES = 16182979;
  const pad = (n, w) => String(n).padStart(w, '0');

  // ---------- CSV read straight from bytes (same CSV reader as the archived first viewer) ----------
  const TD = new TextDecoder();
  class Reader {
    constructor(b) { this.b = b; this.p = b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf ? 3 : 0; this.fs = new Int32Array(64); this.fe = new Int32Array(64); this.fq = new Uint8Array(64); }
    row() {
      const b = this.b, N = b.length, fs = this.fs, fe = this.fe, fq = this.fq; let p = this.p, nf = 0;
      for (;;) {
        if (nf >= 64) { while (p < N && b[p] !== 10) p++; this.p = p + 1; return nf; }
        if (p < N && b[p] === 34) {
          const s = ++p; let e2 = 0;
          while (p < N) { if (b[p] === 34) { if (b[p + 1] === 34) { p += 2; e2 = 1; continue; } break; } p++; }
          fs[nf] = s; fe[nf] = p; fq[nf] = 1 + e2; nf++; p++;
        } else { const s = p; while (p < N) { const c = b[p]; if (c === 44 || c === 10 || c === 13) break; p++; } fs[nf] = s; fe[nf] = p; fq[nf] = 0; nf++; }
        if (p >= N) { this.p = N; return nf; }
        const c = b[p];
        if (c === 44) { p++; continue; }
        if (c === 13) { p++; if (b[p] === 10) p++; this.p = p; return nf; }
        if (c === 10) { this.p = p + 1; return nf; }
        while (p < N && b[p] !== 44 && b[p] !== 10 && b[p] !== 13) p++;
        if (p < N && b[p] === 44) { p++; continue; }
        if (b[p] === 13) p++; if (b[p] === 10) p++; this.p = p; return nf;
      }
    }
    str(k) {
      const b = this.b, s = this.fs[k], e = this.fe[k];
      if (e - s < 28 && !this.fq[k]) { let r = ''; for (let i = s; i < e; i++) { const c = b[i]; if (c > 127) { r = null; break; } r += String.fromCharCode(c); } if (r !== null) return r; }
      const r = TD.decode(b.subarray(s, e)); return this.fq[k] === 2 ? r.replace(/""/g, '"') : r;
    }
    num(k) { const v = parseFloat(this.str(k)); return v === v ? v : 0; }
  }
  function header(R) { const nf = R.row(), H = {}; for (let k = 0; k < nf; k++) H[R.str(k).trim().toLowerCase()] = k; return H; }
  function eachRow(bytes, fn) { const R = new Reader(bytes), H = header(R), N = bytes.length; while (R.p < N) { const n = R.row(); if (n < 2) continue; fn(R, H); } }

  // ---------- unzip the run as it downloads ----------
  class Grow {
    constructor(n) { this.b = new Uint8Array(n > 0 ? n : 1 << 22); this.n = 0; }
    push(c) { if (this.n + c.length > this.b.length) { const nb = new Uint8Array(Math.max(this.b.length * 2, this.n + c.length)); nb.set(this.b.subarray(0, this.n)); this.b = nb; } this.b.set(c, this.n); this.n += c.length; }
    done() { return this.n === this.b.length ? this.b : this.b.subarray(0, this.n); }
  }
  const WANT = { 'records.csv': 'records', 'organizations.csv': 'organizations', 'households.csv': 'households', 'persons.csv': 'persons', 'card_timing.csv': 'timing' };
  const leaving = new AbortController(); // the page is being left: the download stops for good
  // tell(st): how far it is, for App.status; a connection that drops is picked up where it stopped (runs.js readFile, decision 3.99)
  async function download(tell) {
    if (!window.fflate) throw new Error('the unzip helper did not load');
    if (!window.MedianvilleRuns) throw new Error('the run list did not load');
    let got, fail, unz;
    const start = () => {
      got = {}; fail = null; unz = new fflate.Unzip(); unz.register(fflate.UnzipInflate);
      const mine = got;
      unz.onfile = (f) => {
        const key = WANT[f.name.split('/').pop().toLowerCase()]; if (!key || mine[key]) return;
        const g = (mine[key] = new Grow(f.originalSize || 0));
        f.ondata = (err, chunk) => { if (err) { fail = err; return; } g.push(chunk); };
        f.start();
      };
    };
    const at = (n, total, more) => ({ state: 'loading', p: 0.55 * Math.min(1, total ? n / total : 0), got: n, total, ...more });
    let told = 0;
    await MedianvilleRuns.readFile(RUN, {
      bytes: RUN_BYTES, signal: leaving.signal, start,
      chunk: (v, n, total) => {
        unz.push(v, false); if (fail) throw fail;
        const now = performance.now(); if (now - told > 200) { told = now; tell(at(n, total)); } // a few times a second, not on every piece that lands
      },
      wait: (n, total) => tell(at(n, total, { waiting: true })),
      ask: (n, total) => new Promise((go) => tell({ state: 'failed', msg: 'the connection dropped', retry: () => { tell(at(n, total, { waiting: true })); go(); } })),
    });
    unz.push(new Uint8Array(0), true);
    const out = {}; for (const k in got) out[k] = got[k].done();
    if (!out.records) throw new Error('records.csv was not in the zip');
    return out;
  }
  const tick = () => new Promise((r) => setTimeout(r));

  // ---------- where the real city lands on the Miniature's board ----------
  // M8: the board is plan-v2's own 24 × 18 layout, so every household stands at the Miniature building of its representative
  // home (rep_buildings.csv), and every organization at its representative's place, landmark or group-quarters building.
  const DNAME = { D1: 'Downtown', D2: 'Inner suburbs', D3: 'Outer suburbs', D4: 'Satellite city', D5: 'Rural town', D6: 'Open country', outside: 'Outside Medianville' };
  // Organizations: kindOf names the closest kind of building, used only when an organization has no representative building.
  function kindOf(o) {
    const n = o.name, s = o.sector, t = o.org_type;
    if (o.district === 'outside') return 'outside';
    if (t === 'religious' || /Church|Parish|Chapel|Temple|Mosque|Synagogue|Ministr|Fellowship|Congregation|Mission/.test(n)) return 'church';
    if (/Transit|Bus Line|Paratransit/.test(n)) return 'bushub';
    if (/Library/.test(n)) return 'office';
    if (/School|Elementary|Academy|Preschool|Head Start|Pre-K|Montessori|Child ?care|Day ?care|Early Learning/i.test(n) || /educational/.test(s)) return 'school';
    if (/Pharmacy|Drug/.test(n)) return 'bigbox';
    if (/Health care/.test(s)) return 'clinic';
    if (/Bank|Credit Union|Savings|Check Cash|Cash Advance|Payday|Pawn|Title Loan|Lending|Loan/i.test(n)) return 'bank';
    if (/Utilities/.test(s) || /Water|Power|Electric Co|Gas Co|Sanitation|Waste/.test(n) && t === 'government') return 'utility';
    if (t === 'government') return 'cityhall';
    if (/Agriculture/.test(s)) return /Grain|Co-op|Elevator|Seed|Feed/.test(n) ? 'silo' : 'farmstand';
    if (/Fuel|Gas & Go|Gas Station|Petro|Quick Stop|Truck Stop|Gas\b/.test(n)) return 'gas';
    if (/Retail/.test(s)) {
      if (/Market|Grocer|Foods|Supermarket|Fresh|Butcher|Bakery/.test(n)) return 'grocery';
      if (/Corner|Mart\b|Mini|Bodega|Deli|Convenience|Smoke|Liquor/.test(n)) return 'cornershop';
      return 'bigbox';
    }
    if (/Accommodation/.test(s)) return 'diner';
    if (/Barber|Salon|Hair|Beauty|Nail|Laundr|Tailor|Cleaners/.test(n)) return 'cornershop';
    if (/Auto|Collision|Garage|Tire|Car Wash/.test(n)) return 'bigbox';
    if (/Manufacturing|Wholesale|Transportation|Construction/.test(s)) return 'shed';
    if (/Finance|Professional|Information|Management/.test(s)) return 'tower';
    return 'office';
  }
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  // ---------- record kinds and words ----------
  const TYPES = ['purchase', 'bill_payment', 'income', 'benefit_issuance', 'benefit_redemption', 'transfer', 'tax', 'b2b', 'public_service_encounter', 'insurance_claim', 'non_monetary_job', 'failed_attempt', 'other'];
  const OUTS = ['completed', 'partial', 'declined', 'abandoned', 'failed', 'rescheduled', 'excused'];
  // A failure is what the run's summary counts: any failed attempt, and anything declined, abandoned, failed or rescheduled. Partial counts as done.
  const isFail = (ty, oc) => ty === 11 || oc === 2 || oc === 3 || oc === 4 || oc === 5;
  const vkOf = (ty, oc) => isFail(ty, oc) ? 'fail' : ty === 10 ? 'unpaid' : ty === 2 || ty === 3 ? 'income' : ty === 1 || ty === 6 || ty === 9 ? 'bill' : ty === 8 ? 'service' : 'purchase';
  const FRICTION = { wait: 'long wait', distance: 'too far', no_transit: 'no transit', hours_mismatch: 'closed when they got there', missing_document: 'missing document', language: 'language barrier', disability_access: 'not accessible', digital_barrier: 'online barrier', fee: 'fee', insufficient_funds: 'not enough money', pending_hold: 'money on hold', benefits_cliff: 'benefits cliff', eligibility_confusion: 'eligibility confusion', out_of_stock: 'out of stock', outage: 'outage', caregiving_conflict: 'caregiving conflict', schedule_volatility: 'schedule changed', scam_attempt: 'scam attempt', price_spike: 'price spike', paperwork: 'paperwork', repeat_trip: 'repeat trip', other: 'other', theft: 'stolen', short_pay: 'pay came up short', vehicle_lost: 'car taken by the lender' };
  const WHY = Object.keys(FRICTION), DIST = ['', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6']; // under 32 reasons, so a record's fit in one number
  const NUM = new Set(['amount_gross', 'amount_paid_by_user', 'amount_paid_by_third_party', 'imputed_public_cost', 'sales_tax', 'fee_amount', 'time_minutes', 'wait_minutes', 'travel_miles']);
  const COLS = ['record_id', 'timestamp_local', 'record_type', 'job_category', 'job_statement', 'actor_person_id', 'household_id', 'from_party_id', 'to_party_id', 'beneficiary_person_id', 'district', 'channel', 'payment_method', 'amount_gross', 'amount_paid_by_user', 'amount_paid_by_third_party', 'third_party_payer', 'funding_level', 'imputed_public_cost', 'sales_tax', 'fee_type', 'fee_amount', 'time_minutes', 'wait_minutes', 'travel_miles', 'travel_mode', 'outcome', 'friction_tags', 'lens_tags', 'related_record_id', 'narrative', 'block_id', 'block_pattern', 'context_ids', 'worked_tags'];

  const WORKED = (window.MedianvilleRuns && MedianvilleRuns.WORKED) || []; // what worked, in words; under 16, so a record's fit in two bytes
  let D = null; // the loaded day's columns
  let TAGS = null; // the stable-block sidecar for this day ({records, households}, from runs.js loadTags), or null to use the zip's own columns
  // One small object per record; the full row is read from the CSV bytes only when a sheet asks for it.
  function Rec(i) { this._i = i; }
  const P = Rec.prototype;
  P._real = true;
  P._blk = ''; P._pat = ''; // the systems lens's mapped block and pattern, set at load for the few records that have them
  P._row = function () {
    if (this._o) return this._o;
    const R = new Reader(D.bytes); R.p = D.off[this._i]; const n = R.row(), o = {};
    for (const k in D.H) { const c = D.H[k]; if (c < n) o[k] = NUM.has(k) ? R.num(c) : R.str(c); }
    const t = TAGS && TAGS.records.get(o.record_id); if (t) { o.block_id = t[0]; o.block_pattern = t[1]; o.context_ids = t[2]; }
    return (this._o = o);
  };
  for (const k of COLS) Object.defineProperty(P, k, { get() { const o = this._row(); return o[k] ?? (NUM.has(k) ? 0 : ''); }, configurable: true });
  Object.defineProperties(P, {
    record_id: { get() { return D.ids ? D.ids[this._i] : 'R' + pad(this._i + 1, 7); } },
    household_id: { get() { const h = D.hid[this._i]; return h < 0 ? '' : D.hhList[h].id; } },
    record_type: { get() { return TYPES[D.type[this._i]]; } },
    outcome: { get() { return OUTS[D.out[this._i]] || 'completed'; } },
    job_category: { get() { return D.cats[D.cat[this._i]]; } },
    amount_gross: { get() { return D.amt[this._i]; } },
    amount_paid_by_user: { get() { return D.paid[this._i]; } },
    time_minutes: { get() { return Math.round(D.mins[this._i]); } },
    wait_minutes: { get() { return Math.round(this._row().wait_minutes || 0); } },
    narrative: { get() { return (this._row().narrative || '').replace(/^\[detailed\]\s*/, ''); } },
    _dc: { get() { return DIST[D.dc[this._i]]; } }, // the record's own district, as the data explorer groups it
    _way: { get() { return D.way[this._i]; } }, _ok: { get() { return D.ok[this._i]; } }, // what got in the way of any record, and what worked (H.WHYS, H.WORKED)
    _whys: { get() { return D.why[this._i]; } }, // a failure's reasons, one bit each (H.WHYS)
    _handWritten: { get() { return D.hand[this._i] === 1; } },
    // a record in motion (decision 3.37): 0 none, 1 walker, 2 car, 3 paratransit van; who it is, from the run's persons table
    _mk: { get() { return D.mk[this._i]; } },
    _who: { get() { const i = this._i; return { age: D.age[i], dis: D.dis[i], baby: D.baby[i] === 1, seed: D.seed[i] }; } },
  });

  // the page is being left: let go of the day, so a browser that keeps the old page around doesn't keep its records too. Everything goes,
  // not just the records: any one of the functions the day put on H keeps all of the day's tables in reach
  let gone = false; // a day still on its way when the page is left just stops
  H.dropDay = () => { gone = true; leaving.abort(); D = null; TAGS = null; for (const k of Object.keys(H)) delete H[k]; };

  // ---------- build ----------
  async function build(b, prog, REP) {
    const plan = H.plan, tiles = H.tiles;
    // the Miniature buildings by kind, and its homes by district
    const byKind = {}; for (const o of H.orgs) if (o.tile && o.kind !== 'transit') (byKind[o.kind] = byKind[o.kind] || []).push(o);
    byKind.bushub = byKind.bushub || [H.transit];
    const homes = {}; for (const hh of H.households) (homes[hh.district] = homes[hh.district] || []).push(hh);
    const edge = H.exitTile, EDGE = H.outsideAnchor; // out of town is the arrow on the collar at the State Road's west exit
    const outsideParty = (id, name) => ({ id, type: 'org', name, sector: 'Outside Medianville', district: edge.d, where: 'Outside Medianville', tile: edge, anchor: EDGE, outside: true });
    const unknown = outsideParty('X-UNKNOWN', 'Someone outside Medianville');
    const stands = new Map(); // v3 building → real places it stands for

    // organizations
    const ORG = new Map(), orgRows = [];
    if (b.organizations) eachRow(b.organizations, (R, Hd) => {
      const g = (k) => (Hd[k] != null ? R.str(Hd[k]) : '');
      orgRows.push({ org_id: g('org_id'), name: g('name'), org_type: g('org_type'), sector: g('sector'), district: g('district'), hours: g('hours'), notes: g('notes') });
    });
    // Every home and group-quarters representative has its own building on the board (H.repHome); a household stands at its
    // representative's. Without the map, a hashed home in the household's district stands in.
    const homeOfRep = H.repHome;
    for (const hh of H.households) hh.reps = hh.rep ? [hh.rep] : [];
    const kindOfRep = new Map();
    if (REP) {
      const votes = new Map();
      for (const o of orgRows) { const e = REP.party.get(o.org_id); if (!e) continue; const k = kindOf(o), v = votes.get(e.rep) || votes.set(e.rep, {}).get(e.rep); v[k] = (v[k] || 0) + 1; }
      for (const [r, v] of votes) kindOfRep.set(r, Object.keys(v).sort((a, b2) => v[b2] - v[a] || (a < b2 ? -1 : 1))[0]);
    }
    for (const o of orgRows) {
      const e = REP && REP.party.get(o.org_id);
      let kind = kindOf(o), p;
      if (e && e.rep === 'M-OUT') kind = 'outside';
      if (kind === 'outside') p = outsideParty(o.org_id, o.name);
      else if (e && e.kind === 'gq' && homeOfRep.get(e.rep)) {
        const home = homeOfRep.get(e.rep); // a group-quarters facility's own organization is drawn at its residents' building
        p = { id: o.org_id, type: 'org', name: o.name, sector: o.sector, district: home.district, where: DNAME[o.district] || o.district, tile: home.tile, anchor: home.anchor, rep: e.rep };
      } else {
        const k = (e && kindOfRep.get(e.rep)) || kind, list = byKind[k] || byKind.office, v3 = (e && H.repOrg.get(e.rep)) || list[hash(e ? e.rep : o.org_id) % list.length];
        p = { id: o.org_id, type: 'org', name: o.name, sector: o.sector, district: v3.district, where: DNAME[o.district] || o.district, tile: v3.tile, anchor: null, v3, rep: e ? e.rep : '' };
        p._kind = kind; (stands.get(v3) || stands.set(v3, []).get(v3)).push(p);
        if (e) (v3.reps || (v3.reps = [])).includes(e.rep) || v3.reps.push(e.rep);
      }
      p.dry = /dollar|gas station|independent station|truck stop|convenience/i.test(o.notes || ''); // little or no fresh food (receipt.js)
      p.hours = o.hours; ORG.set(o.org_id, p); H.party.set(o.org_id, p);
    }
    await tick();
    // households, each placed at the Miniature home of its representative
    const HHM = new Map(), hhList = [], members = new Map();
    if (b.households) eachRow(b.households, (R, Hd) => {
      const g = (k) => (Hd[k] != null ? R.str(Hd[k]) : '');
      const id = g('household_id'), dc = g('district'), list = homes[dc] || H.households, e = REP && REP.party.get(id);
      const home = (e && homeOfRep.get(e.rep)) || list[hash(id) % list.length];
      const p = { id, type: 'household', name: 'Household ' + id, district: home.district, dist: dc, where: DNAME[dc] || dc, tile: home.tile, anchor: home.anchor, dwell: home.dwell, home,
        rep: e ? e.rep : '', info: { type: g('household_type'), size: +g('size') || 0, income: +g('annual_income') || 0, alice: g('alice_status'), bank: g('banked_status'), tenure: g('housing_tenure'), vehicles: +g('vehicles') || 0 }, hi: hhList.length, block: TAGS ? TAGS.households.get(id) || '' : g('block_id') };
      hhList.push(p); HHM.set(id, p); H.party.set(id, p); members.set(home, (members.get(home) || 0) + 1);
    });
    await tick();
    const PER = new Map();
    // who a mover is: age and the disability field, by person id (decision 3.37); skin tone and clothes are not in the run
    const PW = new Map(), WORK = new Map(), WORKS = [], REL = ['head', 'spouse', 'unmarried_partner', 'child', 'adult_child', 'grandchild', 'child_in_law', 'parent', 'sibling', 'other_relative', 'roommate', 'resident'],
      REL_L = ['Head of household', 'Spouse', 'Partner', 'Child', 'Adult child', 'Grandchild', 'Child-in-law', 'Parent', 'Sibling', 'Other relative', 'Roommate', 'Resident'], EMP_SHORT = { child: 'child', retired: 'retiree', student: 'student', not_in_labor_force: 'resident', unemployed: 'job seeker', employed_full_time: 'worker', employed_part_time: 'part-time worker', self_employed: 'self-employed worker' };
    const PI = new Map(), DIS = ['none', 'ambulatory', 'multiple', 'self_care', 'independent_living', 'cognitive', 'hearing', 'vision'];
    if (b.persons) eachRow(b.persons, (R, Hd) => {
      const pid = R.str(Hd.person_id), h = HHM.get(R.str(Hd.household_id)); if (h) PER.set(pid, h);
      const shift = (Hd.usual_shift != null && R.str(Hd.usual_shift)) || (Hd.work_schedule != null && R.str(Hd.work_schedule)); // usual_shift: from simulator v3 on
      if (h && shift === 'night') h.night = true; // their windows keep other hours (city/day-lights.js)
      if (Hd.age != null) { const di = Hd.disability != null ? DIS.indexOf(R.str(Hd.disability)) : 0; PI.set(pid, (Math.max(0, Math.min(120, Math.round(R.num(Hd.age)))) << 4) | (di < 0 ? 0 : di)); }
      // what a person's link (#person=) calls them, as the explorer does: "34-year-old teacher" (its occupation, else its work status)
      const occ = Hd.occupation != null ? R.str(Hd.occupation) : '', emp = Hd.employment_status != null ? R.str(Hd.employment_status) : '';
      const w = occ || EMP_SHORT[emp] || 'resident'; let wi = WORK.get(w); if (wi === undefined) { wi = WORKS.length; WORKS.push(w); WORK.set(w, wi); } const rl = Hd.relationship_to_head != null ? REL.indexOf(R.str(Hd.relationship_to_head)) : -1; PW.set(pid, wi | ((rl + 1) << 16));
    });
    H.personHH = PER;
    // how they're related to the household's head, as the run says ("Spouse", "Child"), or ''
    H.personRel = (pid) => { const v = PW.get(pid); return v === undefined ? '' : REL_L[(v >> 16) - 1] || ''; };
    // the people of a household, in the persons table's order (built on first use: the city's "Who lives here")
    let MEM = null;
    H.membersOf = (hid) => { if (!MEM) { MEM = new Map(); for (const [pid, h] of PER) (MEM.get(h.id) || MEM.set(h.id, []).get(h.id)).push(pid); } return MEM.get(hid) || []; };
    H.personLabel = (pid) => { const a = PI.get(pid), w = WORKS[(PW.get(pid) || 0) & 0xffff]; if (a === undefined) return 'Person ' + pid; const age = a >> 4; return age < 1 ? 'Baby' : `${age}-year-old ${w || 'resident'}`; };
    // Find's people: the day's occupations, and the ids of the people with one of them (a Set of indices), at an age if one is given
    H.works = WORKS;
    H.peopleWho = (set, age) => { const out = []; for (const [pid, v] of PW) if (set.has(v & 0xffff) && PI.has(pid) && (age == null || PI.get(pid) >> 4 === age)) out.push(pid); return out; };
    b.persons = null;
    // how a card payment settled, for the records where the timing matters (receipt.js); a day built before the file has none
    H.cardTiming = new Map();
    if (b.timing) { eachRow(b.timing, (R, Hd) => { const o = {}; for (const k in Hd) o[k] = R.str(Hd[k]); H.cardTiming.set(o.record_id, o); }); b.timing = null; }
    await tick();

    // records
    const bytes = b.records; let cap = 2; for (let i = 0; i < bytes.length; i++) if (bytes[i] === 10) cap++;
    const R = new Reader(bytes), N = bytes.length, Hd = header(R), c = (k) => (Hd[k] == null ? -1 : Hd[k]);
    if (c('timestamp_local') < 0 || c('record_type') < 0) throw new Error('records.csv is missing its columns');
    const cT = c('timestamp_local'), cTy = c('record_type'), cCat = c('job_category'), cHH = c('household_id'), cFr = c('from_party_id'), cTo = c('to_party_id'), cG = c('amount_gross'), cU = c('amount_paid_by_user'), c3 = c('amount_paid_by_third_party'), cMin = c('time_minutes'), cOut = c('outcome'), cNar = c('narrative'), cId = c('record_id'), cDist = c('district'), cFri = c('friction_tags'), cOk = c('worked_tags');
    D = { bytes, H: Hd, off: new Uint32Array(cap), sec: new Float64Array(cap), type: new Uint8Array(cap), out: new Uint8Array(cap), cat: new Uint16Array(cap), amt: new Float32Array(cap), paid: new Float32Array(cap), mins: new Float32Array(cap), hid: new Int32Array(cap), dc: new Uint8Array(cap), bus: new Uint8Array(cap), why: new Uint32Array(cap), way: new Uint32Array(cap), ok: new Uint16Array(cap), hand: new Uint8Array(cap), mk: new Uint8Array(cap), age: new Int16Array(cap).fill(-1), dis: new Uint8Array(cap), baby: new Uint8Array(cap), seed: new Uint32Array(cap), cats: [], hhList, ids: null };
    // answers to an earlier loss carry the loss as their gross; only what came back moved today
    const cLens = c('lens_tags'), MOVED = new Map(), ANSWERED = new Set(['money_services.dispute_answered', 'money_services.scam_claim_answered', 'transportation.car_theft_claim_paid']);
    const cBlk = c('block_id'), cPat = c('block_pattern'), cAct = c('actor_person_id'), cBen = c('beneficiary_person_id');
    const MK = { walk: 1, car: 2, carpool: 2, ride_from_family_or_friend: 2, paratransit: 3 }; // movers: walkers, cars, paratransit vans (buses, bikes and ambulances are not drawn)
    // per-minute counts the sound uses for traffic, buses, people walking and people out in person
    const cTm = c('travel_mode'), cCh = c('channel'), SD = { car: new Float32Array(1440), bus: new Float32Array(1440), walk: new Float32Array(1440), inp: new Float32Array(1440) };
    const CAR = new Set(['car', 'ride_from_family_or_friend', 'carpool']), BUS = new Set(['transit', 'school_bus', 'paratransit']), WALK = new Set(['walk', 'bike']);
    const tyMap = new Map(TYPES.map((t, i) => [t, i])), ocMap = new Map(OUTS.map((t, i) => [t, i])), catMap = new Map();
    const tre = /(?:T|\s)(\d{1,2}):(\d{2})(?::(\d{2}))?/;
    const recs = []; let i = 0, last = performance.now(), anySec = false, firstId = '', lastId = '', firstTs = '';
    const resolve = (id, hh) => {
      if (!id) return null;
      return PER.get(id) || HHM.get(id) || ORG.get(id) || unknown;
    };
    const stopNear = new Map();
    const nearestStop = (t) => { let s = stopNear.get(t); if (s) return s; let bd = 1e9; for (const st of H.stops) { const d = Math.abs(st.x - t.x) + Math.abs(st.y - t.y); if (d < bd) (bd = d), (s = st); } stopNear.set(t, s); return s; };
    while (R.p < N) {
      const o = R.p, n = R.row(); if (n < 8) continue;
      D.off[i] = o;
      if (!i) firstTs = R.str(cT);
      const m = tre.exec(R.str(cT)); let s = 0;
      if (m) { s = +m[1] * 3600 + +m[2] * 60 + (m[3] ? +m[3] : 0); if (m[3] && m[3] !== '00') anySec = true; }
      D.sec[i] = Math.min(86399, s);
      { const mi = Math.floor(D.sec[i] / 60); if (cTm >= 0) { const tm = R.str(cTm); if (CAR.has(tm)) SD.car[mi]++; else if (BUS.has(tm)) SD.bus[mi]++; else if (WALK.has(tm)) SD.walk[mi]++; } if (cCh >= 0 && R.str(cCh) === 'in_person') SD.inp[mi]++; }
      const ty = tyMap.get(R.str(cTy)) ?? 12, oc = cOut < 0 ? 0 : ocMap.get(R.str(cOut)) ?? 0;
      D.type[i] = ty; D.out[i] = oc;
      const cs = R.str(cCat); let ci = catMap.get(cs); if (ci === undefined) { ci = D.cats.length; D.cats.push(cs); catMap.set(cs, ci); } D.cat[i] = ci;
      let g = cG < 0 || R.fe[cG] <= R.fs[cG] ? NaN : R.num(cG); if (g !== g) g = (cU < 0 ? 0 : R.num(cU)) + (c3 < 0 ? 0 : R.num(c3));
      D.amt[i] = g; D.paid[i] = cU < 0 ? g : R.num(cU); D.mins[i] = cMin < 0 ? 0 : R.num(cMin);
      if (cNar >= 0) { const st = R.fs[cNar]; if (bytes[st] === 91 && bytes[st + 1] === 100 && bytes[st + 2] === 101) D.hand[i] = 1; }
      if (cId >= 0) { if (!i) firstId = R.str(cId); lastId = R.str(cId); }
      const hhP = cHH < 0 ? null : HHM.get(R.str(cHH)) || null;
      D.hid[i] = hhP ? hhP.hi : -1;
      D.dc[i] = Math.max(0, DIST.indexOf(cDist < 0 ? (hhP ? hhP.dist : '') : R.str(cDist)));
      // what got in the way of any record, one bit each (H.WHYS), and the same bits again for a failure alone; what worked (WORKED)
      if (cFri >= 0 && R.fe[cFri] > R.fs[cFri]) { for (const t of R.str(cFri).split(';')) { const b = WHY.indexOf(t); if (b >= 0) D.way[i] |= 1 << b; } if (isFail(ty, oc)) D.why[i] = D.way[i]; }
      if (cOk >= 0 && R.fe[cOk] > R.fs[cOk]) for (const t of R.str(cOk).split(';')) { const b = WORKED.findIndex((w) => w.id === t); if (b >= 0) D.ok[i] |= 1 << b; }
      if (cTm >= 0) {
        const tmv = R.str(cTm), mk = MK[tmv] || 0; if (tmv === 'school_bus') D.bus[i] = 1;
        if (mk || tmv === 'transit') { // a bus rider is no mover, but walks to and from the stop (legs.csv), so they get a look too
          D.mk[i] = mk; const aid = cAct < 0 ? '' : R.str(cAct), bid = cBen < 0 ? '' : R.str(cBen), a = PI.get(aid), bn = PI.get(bid);
          if (a !== undefined) { D.age[i] = a >> 4; D.dis[i] = a & 15; }
          D.baby[i] = mk === 1 && a !== undefined && bn !== undefined && (a >> 4) >= 14 && (bn >> 4) < 3 ? 1 : 0;
          let h = 2166136261; const key = aid || (hhP ? hhP.id : '') || String(i); for (let q = 0; q < key.length; q++) h = Math.imul(h ^ key.charCodeAt(q), 16777619); D.seed[i] = h >>> 0;
        }
      }
      const r = new Rec(i);
      { // the sidecar's block, pattern and circumstances win for the records it lists
        const tg = TAGS && cId >= 0 ? TAGS.records.get(R.str(cId)) : null;
        const bk = tg ? tg[0] : cBlk >= 0 ? R.str(cBlk) : '';
        if (bk) { r._blk = bk; r._pat = tg ? tg[1] : cPat >= 0 ? R.str(cPat) : ''; }
      }
      const from = resolve(cFr < 0 ? '' : R.str(cFr)), to = resolve(cTo < 0 ? '' : R.str(cTo));
      r._from = from || hhP || to || unknown; r._to = to || hhP || r._from;
      r._hh = hhP || (r._from.type === 'household' ? r._from : r._to.type === 'household' ? r._to : r._from);
      r._vk = vkOf(ty, oc);
      if (cs === 'money_services.scam_loss' && cLens >= 0 && R.str(cLens).split(';').includes('trust')) r._vk = 'fail'; // the payment went through, the job didn't (trust.js)
      if (ANSWERED.has(cs)) MOVED.set(i, c3 < 0 ? 0 : R.num(c3)); else if (r._vk !== 'fail' && cs === 'money_services.scam_reported_to_bank') MOVED.set(i, 0);
      else if (r._vk !== 'fail' && (r.outcome === 'partial' || r.outcome === 'excused')) MOVED.set(i, (cU < 0 ? 0 : R.num(cU)) + (c3 < 0 ? 0 : R.num(c3))); // a bill still open, or a school day missed: only what was paid (decision 3.113)
      if (ty === 5 && r._vk !== 'fail' && hhP && r._to === hhP && r._from !== hhP) r._vk = 'income'; // a transfer in (child support, a savings circle's pot) is money in, not out
      // where a failure's × lands (view architecture item 6, decision 3.3 revised): where the attempt stopped. In person,
      // that's the place (the store that declined the card, the closed office); a missed bus, its stop; with no trip
      // (online, by phone or mail, an autopay that bounced), the home. Every failure raises its place's flag, homes included.
      if (r._vk === 'fail') {
        const at = r._to.type === 'org' && !r._to.outside ? r._to : r._from.type === 'org' && !r._from.outside ? r._from : null;
        if (/missed_bus|transit/.test(cs)) { r._stop = nearestStop(r._hh.tile); r._place = r._stop; r._at = 'stop'; }
        else if (at && cCh >= 0 && R.str(cCh) === 'in_person') { r._place = at.tile; r._at = 'place'; r._atParty = at; }
        else { r._place = r._hh.tile; r._at = 'home'; }
      }
      recs.push(r); i++;
      if ((i & 8191) === 0 && performance.now() - last > 30) { prog(R.p / N); await tick(); last = performance.now(); }
    }
    const n = i;
    if (!n) throw new Error('records.csv has no records');
    // ids are R0000001… in file order; keep a list only if a run ever breaks that
    if (firstId !== 'R' + pad(1, 7) || lastId !== 'R' + pad(n, 7)) { D.ids = []; const Rr = new Reader(bytes); for (let k = 0; k < n; k++) { Rr.p = D.off[k]; Rr.row(); D.ids.push(Rr.str(cId)); } }
    // minutes as v3 uses them; whole-minute timestamps are spread evenly across their minute, in file order
    let sorted = true; for (let k = 1; k < n; k++) if (D.sec[k] < D.sec[k - 1]) { sorted = false; break; }
    if (!sorted) recs.sort((a, b2) => D.sec[a._i] - D.sec[b2._i] || a._i - b2._i);
    for (let k = 0; k < n;) {
      const s0 = D.sec[recs[k]._i]; let j = k; while (j < n && D.sec[recs[j]._i] === s0) j++;
      const span = anySec ? 1 : 60;
      for (let q = k; q < j; q++) recs[q]._t = Math.min(1439.999, (s0 + ((q - k + 0.5) / (j - k)) * span) / 60);
      k = j;
    }
    // prefix sums, minute index, and lookups the app uses
    const cm = new Float64Array(n + 1), cf = new Int32Array(n + 1), cu = new Float64Array(n + 1), hourly = new Float64Array(24);
    recs.forEach((r, k) => {
      const ii = r._i, vk = r._vk;
      cm[k + 1] = cm[k] + (vk !== 'fail' && vk !== 'unpaid' ? MOVED.has(ii) ? MOVED.get(ii) : D.amt[ii] : 0);
      cf[k + 1] = cf[k] + (vk === 'fail' ? 1 : 0);
      cu[k + 1] = cu[k] + (vk === 'unpaid' ? D.mins[ii] : 0);
      if (D.type[ii] === 0) hourly[Math.min(23, Math.floor(r._t / 60))]++;
    });
    const minute = new Int32Array(1442); let j = 0;
    for (let m = 0; m <= 1441; m++) { while (j < n && recs[j]._t < m) j++; minute[m] = j; }
    const pos = new Int32Array(n); recs.forEach((r, k) => (pos[r._i] = k));
    const byId = D.ids ? new Map(D.ids.map((id, k) => [id, k])) : null;
    // v3 homes and buildings now stand for many real ones
    for (const hh of H.households) { hh.members = members.get(hh) || 0; hh.name = `${H.DISTRICTS[hh.district]}, home ${hh.dwell + 1}`; }
    // A board place without a name of its own in the plan takes its name from one of the real places it stands for, "and N more", as
    // Full scale's place sheet does; until the day loads it keeps v3's placeholder name. The one named is of the building's own kind
    // where there is one, picked by a hash of the board place's id, so the board isn't one chain's name over and over.
    for (const [v3, list] of stands) {
      v3.stands = list; if (v3.named || !list.length) continue;
      const fit = list.filter((q) => q._kind === v3.kind), from = fit.length ? fit : list, q = from[hash(v3.id) % from.length];
      v3.name = q.name + (list.length > 1 ? ` and ${list.length - 1} more` : '');
    }
    const mx = Math.max(...hourly) || 1;
    const schoolBus = recs.filter((r) => D.bus[r._i] === 1 && r._t >= 360 && r._t < 600); // rides to school (a few rows a day carry a time at midnight)
    const movers = { walk: recs.filter((r) => D.mk[r._i] === 1), car: recs.filter((r) => D.mk[r._i] >= 2) }; // in time order
    return {
      movers, schoolBus, person: (id) => { const a = PI.get(id); return a === undefined ? null : { age: a >> 4, dis: a & 15 }; }, records: recs, date: (/^\d{4}-\d{2}-\d{2}/.exec(firstTs) || [''])[0], cum: { money: cm, fails: cf, unpaid: cu }, minuteIdx: minute, soundDensity: SD,
      recById: { get: (id) => { const ii = byId ? byId.get(id) : /^R\d+$/.test(id) ? parseInt(id.slice(1), 10) - 1 : -1; return ii >= 0 && ii < n ? recs[pos[ii]] : undefined; } },
      purchaseRate: (t) => { const h = (t / 60) % 24, a = Math.floor(h), f = h - a; return (4 * (hourly[a] * (1 - f) + hourly[(a + 1) % 24] * f)) / mx; },
    };
  }

  // ---------- the walks each record's journey implies (legs.csv, written by the simulator beside records.csv) ----------
  // The run records the errand, not the journey: legs.csv adds the way home, the walk to and from a bus stop and the walk from a
  // parked car Downtown, each keyed by the record whose journey it completes (sim/medianville_sim/trips.py). Full scale draws the
  // walking ones as that record's person on foot; nothing here is a new person or a new trip. The file is a sidecar beside the day's
  // zip (the manifest's run.legs, data/runs/v2/legs/<date>.csv.gz, made from the zip whose sha256 is run.legs_for), fetched after the day has loaded, so the city opens
  // as fast as before. Gzipped (.gz) or plain.
  //   H.legs = { short: [...], ret: [...], n } in start order; each { rec, t0 (minutes), kind, home (the walk's door is the home), m (metres) }
  //   work: trips to and from work by car or on foot, shaped like a record so the cities can move them (_commute marks them); bus: rides the run wrote out
  //   short: the walks at a stop or a parked car, a few minutes long; ret: walks home after a walk out, as long as a walking trip.
  const LEG_KIND = { walk_to_stop: 1, walk_from_stop: 2, walk_from_parking: 3, walk_to_parking: 4, return_home: 5 };
  async function loadLegs(sel, day) {
    const run = sel && sel.run;
    if (!run || !run.legs || (run.legs_for && run.legs_for !== run.sha256)) return null;
    const t0 = performance.now();
    let bytes = await window.MedianvilleRuns.again(async (signal) => { const res = await fetch(sel.base + run.legs + window.MedianvilleRuns.stamp(run.legs_sha256 || run.sha256), { signal }); if (!res.ok) throw new Error('legs: the server answered ' + res.status); return new Uint8Array(await res.arrayBuffer()); }, 3, 300); const t1 = performance.now();
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = fflate.gunzipSync(bytes); // a .gz the server did not unwrap itself
    // legs.csv holds ids, times, numbers and words, never a comma or a quote inside a field, so plain splits read it (five times the
    // general reader's speed: about 0.1 s for a day's 190,000 legs in a test)
    const lines = TD.decode(bytes).split('\n'), head = lines[0].replace(/^\ufeff/, '').trim().split(','), col = (k) => head.indexOf(k), out = { short: [], ret: [], work: [], bus: [], n: 0 };
    const cR = col('record_id'), cL = col('leg'), cS = col('start_local'), cMi = col('miles'), cMo = col('mode'), cE = col('end');
    if ([cR, cL, cS, cMi, cMo, cE].some((c) => c < 0)) throw new Error('legs.csv is missing its columns');
    // Trips to work (from simulator v3 on: to_work, from_work, and bus_ride for a ride itself, with the employer's org_id). A drive or a
    // walk to work moves no money, so it has no record and none is made up for it: it carries the leg's own id, the person, their home and the
    // place they work, and its sheet says it is a trip and not a transaction.
    const cO = col('org_id'), cP = col('person_id'), cI = col('leg_id'), cMn = col('minutes'), WORK_LEG = { to_work: 1, from_work: 2, bus_ride: 3 }, WORK_MK = { walk: 1, car: 2, carpool: 2 };
    const workLeg = (f) => {
      const ts = f[cS], t0 = +ts.slice(11, 13) * 60 + +ts.slice(14, 16) + ((k * 0.618034) % 1), min = +f[cMn] || 0, home = f[cE].trim() === 'home'; k++;
      if (f[cL] === 'bus_ride') { const rec = day.recById.get(f[cR]); if (rec) out.bus.push({ rec, from: !home, start: t0, minutes: min }); return; } // end: where the ride leaves the rider
      const mk = WORK_MK[f[cMo]], hh = mk && H.personHH.get(f[cP]), org = mk && H.party.get(f[cO].trim()), who = mk && day.person(f[cP]); if (!hh || !org || org.outside) return;
      let h = 2166136261; for (let q = 0; q < f[cP].length; q++) h = Math.imul(h ^ f[cP].charCodeAt(q), 16777619);
      out.work.push({ record_id: 'trip:' + f[cI], _commute: true, _back: f[cL] === 'from_work', _mk: mk, _t: t0 + min, _t0: t0, _hh: hh, _from: hh, _to: org, _vk: 'commute', _who: { age: who ? who.age : -1, dis: who ? who.dis : 0, baby: false, seed: h >>> 0 }, person: f[cP], minutes: min, miles: +f[cMi] || 0, mode: f[cMo] });
    };
    let k = 0, last = performance.now(), work = last - t1; // work: the time spent reading, without the pauses that let the page draw
    for (let i = 1; i < lines.length; i++) {
      const f = lines[i].split(','); if (f.length < head.length) continue;
      if (cO >= 0 && WORK_LEG[f[cL]]) { workLeg(f); continue; }
      if (f[cMo] !== 'walk') continue; // of a record's own journey, the walks only: a drive or a bus ride home is not drawn here
      const kind = LEG_KIND[f[cL]], rec = kind && day.recById.get(f[cR]); if (!rec) continue;
      const ts = f[cS], t0 = +ts.slice(11, 13) * 60 + +ts.slice(14, 16) + ((k * 0.618034) % 1); // whole minutes, spread across the minute
      (kind === 5 ? out.ret : out.short).push({ rec, t0, kind, home: f[cE].trim() === 'home', m: +f[cMi] * 1609.344 }); k++;
      if ((i & 16383) === 0 && performance.now() - last > 20) { work += performance.now() - last; await tick(); last = performance.now(); }
    }
    for (const l of [out.short, out.ret]) l.sort((a, b) => a.t0 - b.t0);
    out.work.sort((a, b) => a._t - b._t); out.workById = new Map(out.work.map((w) => [w.record_id, w]));
    out.n = k; out.ms = { fetch: Math.round(t1 - t0), read: Math.round(work + performance.now() - last) }; return out;
  }

  // ---------- words for real records ----------
  // 'grocery_snap_purchase' → 'Grocery SNAP purchase', 'over_the_counter_medicine' → 'Over-the-counter medicine'.
  // The acronyms match the data explorer's; the joins are the compounds that the run's 383 categories use.
  const WORD = { snap: 'SNAP', wic: 'WIC', tanf: 'TANF', ssi: 'SSI', ebt: 'EBT', irs: 'IRS', va: 'VA', ach: 'ACH', atm: 'ATM', ev: 'EV', ems: 'EMS', medicare: 'Medicare', medicaid: 'Medicaid', medigap: 'Medigap',
    p2p: 'P2P', bnpl: 'BNPL', hoa: 'HOA', fica: 'FICA', ssa: 'SSA', dmv: 'DMV', er: 'ER', ged: 'GED', ui: 'UI', id: 'ID', prek: 'pre-K', bhph: 'buy-here-pay-here', wont: 'won’t', dropoff: 'drop-off' };
  const JOIN = [['over the counter', 'over-the-counter'], ['after school', 'after-school'], ['rent to own', 'rent-to-own'], ['buy here pay here', 'buy-here-pay-here'],
    ['follow up', 'follow-up'], ['self employed', 'self-employed'], ['self employment', 'self-employment'], ['self pay', 'self-pay'], ['one time', 'one-time'], ['top up', 'top-up'],
    ['jump start', 'jump-start'], ['break in', 'break-in'], ['followup', 'follow-up'], ['sit down', 'sit-down'], ['big box', 'big-box'], ['fill up', 'fill-up'], ['fill in', 'fill-in'], ['move in', 'move-in'], ['buy in', 'buy-in'],
    ['no show', 'no-show'], ['cash out', 'cash-out'], ['part b', 'Part B'], ['real ID', 'REAL ID'], ['head start', 'Head Start'], ['social security', 'Social Security']];
  const nice = (s) => {
    s = String(s || '').split('.').pop().split('_').map((w) => WORD[w] || w).join(' ');
    for (const [a, b] of JOIN) s = s.replace(new RegExp('\\b' + a + '\\b', 'g'), b);
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  const OUTWORD = { declined: 'Declined', abandoned: 'Abandoned', failed: 'Failed', rescheduled: 'Rescheduled', partial: 'Partly done', excused: 'Excused' };
  function patchWords() {
    const cat = H.catLabel, out = H.outcomeWord, why = H.reason, meth = H.methodLabel;
    H.catLabel = (r) => (r._real ? nice(r.job_category) : cat(r));
    H.outcomeWord = (r) => (!r._real ? out(r) : r.outcome === 'excused' ? OUTWORD.excused : r._vk !== 'fail' ? (r.outcome === 'partial' ? OUTWORD.partial : 'Completed') : MVTrust.is(r) ? MVTrust.pill(r) : /missed_bus/.test(r.job_category) ? 'Missed' : OUTWORD[r.outcome] || 'Didn’t work');
    H.reason = (r) => {
      if (!r._real) return why(r);
      if (r._vk !== 'fail') return '';
      const tags = String(r.friction_tags || '').split(';').filter((t) => t && t !== 'other' && t !== 'theft' && t !== 'short_pay').map((t) => FRICTION[t] || t.replace(/_/g, ' '));
      const head = /missed_bus/.test(r.job_category) ? 'Missed the bus' : `${H.outcomeWord(r)} · ${nice(r.job_category)}`;
      return tags.length ? `${head} · ${tags.join(', ')}` : head;
    };
    const M = { ebt_cash: 'EBT cash', wic: 'WIC', check: 'Check', bnpl: 'Buy now, pay later', money_order: 'Money order', paycard: 'Paycard', payroll_deduction: 'Payroll deduction', insurance: 'Insurance' };
    H.WORKED = D.H.worked_tags != null ? WORKED : []; // empty on a day built before the column
    H.WHYS = WHY.map((k) => ({ id: k, label: FRICTION[k].charAt(0).toUpperCase() + FRICTION[k].slice(1) }));
    H.methodLabel = (r) => (r._real && M[r.payment_method] ? M[r.payment_method] : meth(r));
    // A trust record's own links, both ways: what it answers, and what followed from it (trust.js). Built once, reading only the kinds that can link.
    let KIDS = null;
    const relOf = (r) => { RD.p = D.off[r._i]; RD.row(); return D.H.related_record_id == null ? '' : RD.str(D.H.related_record_id); };
    H.trustNext = (r) => {
      if (!KIDS) { KIDS = new Map(); for (const q of H.records) if (MVTrust.LINKED.has(MVTrust.kind(q))) { const p = relOf(q); if (p) (KIDS.get(p) || KIDS.set(p, []).get(p)).push(q); } }
      const out = [], go = (id) => { for (const q of KIDS.get(id) || []) if (MVTrust.is(q)) { out.push(q); go(q.record_id); } };
      go(r.record_id); return out.sort((a, b2) => a._t - b2._t);
    };
    // The words Find reads for a transaction: its narrative, what it was for, who it was with and, for a failure, why. Read straight
    // from the CSV bytes, so going through the whole day does not leave every record's full row in memory.
    const RD = new Reader(D.bytes), cN = D.H.narrative, cF = D.H.friction_tags, CAT = new Map();
    H.searchText = (r) => {
      RD.p = D.off[r._i]; RD.row(); const kept = r._o;
      const c = r.job_category, what = [CAT.get(c) || CAT.set(c, nice(c)).get(c)], out = [cN == null ? '' : RD.str(cN).replace(/^\[detailed\]/, '')];
      for (const p of [r._from, r._to]) if (p.type === 'org') out.push(p.name);
      if (r._stop) out.push(H.STOP_NAME(r._stop));
      if (r._vk === 'fail') { what.push(H.outcomeWord(r)); if (cF != null) for (const t of RD.str(cF).split(';')) if (t && t !== 'other') what.push(FRICTION[t] || t.replace(/_/g, ' ')); }
      // a line per field: two typed words count most when one field says both (city/search.js). What it was for, how it ended and why are one.
      out.push(what.join(' ')); if (!kept) r._o = undefined; // the words for how it ended read the whole row
      return out.join('\n');
    };
  }

  // ---------- run ----------
  async function run() {
    const status = (t) => App.status && App.status(t);
    status({ state: 'loading', p: 0 });
    try {
      const sel = window.MedianvilleRuns ? await window.MedianvilleRuns.resolve([''], { must: true }) : null;
      if (sel) { RUN = sel.url; RUN_BYTES = sel.run.bytes || RUN_BYTES; }
      if (App.onRuns) App.onRuns(sel);
      const tagging = sel && window.MedianvilleRuns.loadTags ? window.MedianvilleRuns.loadTags(sel) : Promise.resolve(null);
      const repping = window.MVPlan ? window.MVPlan.loadRep().catch((e) => { console.warn('rep_buildings.csv did not load; homes fall back to the hashed fold', e); return null; }) : Promise.resolve(null);
      const bufs = await download(status);
      TAGS = await tagging;
      const day = await build(bufs, (p) => status({ state: 'loading', p: 0.55 + p * 0.45, reading: true }), await repping);
      patchWords();
      H.realLoaded = true;
      Object.assign(H, { schoolBus: day.schoolBus, movers: day.movers, records: day.records, cum: day.cum, minuteIdx: day.minuteIdx, recById: day.recById, soundDensity: day.soundDensity });
      H.RATE.purchase = day.purchaseRate;
      if (window.MVLights) window.MVLights.read(); // the city's lights now follow the day's outages, hours and night shifts
      App.useDay();
      status({ state: 'real', n: day.records.length, date: day.date });
      loadLegs(sel, day).then((L) => { if (L) H.legs = L; }, (e) => console.warn('legs.csv did not load; Full scale shows the records alone', e));
    } catch (e) {
      if (gone) return;
      console.error(e);
      status({ state: 'failed', msg: String(e.message || e) });
    }
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(run)); else setTimeout(run);
})();
