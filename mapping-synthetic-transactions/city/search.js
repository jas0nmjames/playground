/* MVSearch: the lookup behind "Find a transaction, person or place" (decision 3.23). Pure functions over
   the plan's search_index.json (MVPlan.BASE: data/plan/v3 since the growth era) and over the day's own words, no DOM, so tests can load it in Node.
   Positions and building ids are the plan's; old plan-v1 place links go through plan-v2's id map (city/plan.js). */
(function (root) {
  const KIND_RANK = { place: 0, landmark: 1, neighbourhood: 2, district: 3, street: 4, address: 5 };
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

  // doc: the parsed search_index.json
  function build(doc) {
    const f = doc.fields, ix = Object.fromEntries(f.map((k, i) => [k, i]));
    // the index's one build-kit note ("(era kit)") is not a name a visitor would know, so it is dropped from the label
    const label = (s) => String(s).replace(/ \(era kit\)$/, '');
    return doc.entries.map((e) => ({ kind: e[ix.t], name: label(e[ix.name]), district: e[ix.district], x: e[ix.x], z: e[ix.z], ref: e[ix.ref], n: norm(label(e[ix.name])) }));
  }

  // 'H00012' / 'P012345' / 'R0001234' (any case, a prefix is enough to be tried): household, person and record ids are looked up by the page
  function idQuery(text) {
    const t = String(text).trim();
    if (/^h\d{3,6}$/i.test(t)) return { kind: 'household', name: t.toUpperCase(), ref: t.toUpperCase() };
    if (/^p\d{3,7}$/i.test(t)) return { kind: 'person', name: t.toUpperCase(), ref: t.toUpperCase() };
    if (/^r\d{3,8}$/i.test(t)) return { kind: 'record', name: t.toUpperCase(), ref: t.toUpperCase() };
    return null;
  }

  // every query word must start a word of the name, or (for 3+ letters) sit inside it; better matches first
  function query(index, text, limit = 10) {
    const id = idQuery(text); if (id) return [id];
    const q = norm(text); if (q.length < 2) return [];
    const toks = q.split(' '), out = [];
    for (const e of index) {
      let score = 0;
      if (e.n === q) score = 1000; else if (e.n.startsWith(q)) score = 800;
      else {
        const words = e.n.split(' '); let ok = true, s = 400;
        for (const t of toks) {
          if (words.some((w) => w.startsWith(t))) s += 20;
          else if (t.length >= 3 && e.n.includes(t)) s += 5;
          else { ok = false; break; }
        }
        if (ok) score = s;
      }
      if (score) out.push([score - KIND_RANK[e.kind] * 10 - e.n.length * 0.1, e]);
    }
    out.sort((a, b) => b[0] - a[0]);
    return out.slice(0, limit).map((r) => r[1]);
  }

  // a short line under a result: what it is, and where
  const KIND_LABEL = { place: 'Place', landmark: 'Landmark', neighbourhood: 'Neighborhood', district: 'District', street: 'Street', address: 'Address', household: 'Household', person: 'Person', record: 'Record' };
  const sub = (r, dname) => (KIND_LABEL[r.kind] || r.kind) + (r.district && dname && dname[r.district] ? ' · ' + dname[r.district] : '');

  // ---------- the day's words: transactions and people ----------
  // A light stem, so "missed" finds "missing" and "nurses" finds "nurse", while "nurse" still leaves "nursery" and "nursing" alone.
  function stem(w) {
    if (w.length < 4 || /\d/.test(w)) return w;
    if (/[^aeiou]ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (/(?:ss|x|ch|sh)es$|^buses$/.test(w)) return w.slice(0, -2);
    if (/[^su]s$/.test(w)) return w.slice(0, -1);
    if (/(?:ss|ck|it|rk|ll|y)(?:ed|ing)$/.test(w)) return w.replace(/(?:ed|ing)$/, '');
    return w;
  }
  const STOP = new Set('a an and are at be did do does for from had has have how i in is it me of on or show that the their them they to was were what when where who whose with'.split(' '));
  const terms = (text) => [...new Set(norm(text).split(' ').filter((w) => w && !STOP.has(w)).map(stem))];
  // What people call a job, beside what the day's records call it (decision 3.76): the everyday words are added to the occupation's own when it
  // is looked up, so "lawyer" finds the attorneys. Only words that mean the job itself: no specialties the records don't name.
  const JOB_SAY = {
    attorney: 'lawyer', physician: 'doctor', 'police officer': 'cop policeman policewoman', firefighter: 'fireman', paramedic: 'emt ambulance', clergy: 'pastor priest minister rabbi imam',
    'public school teacher': 'schoolteacher', 'private school teacher': 'schoolteacher', 'college professor': 'lecturer', 'teaching assistant': "teacher's aide", 'school principal': 'headteacher',
    janitor: 'cleaner custodian', 'school custodian': 'janitor cleaner', 'house cleaner': 'maid housekeeper', 'hotel housekeeper': 'maid cleaner', 'hospital housekeeper': 'cleaner',
    'line cook': 'chef', server: 'waiter waitress', bartender: 'barman barmaid', 'fast food worker': 'restaurant', dishwasher: 'restaurant', cashier: 'checkout clerk',
    hairdresser: 'barber beautician stylist', 'hair stylist': 'barber beautician hairdresser', 'nail technician': 'manicurist', nanny: 'babysitter', 'child care worker': 'daycare childcare', 'home child care provider': 'daycare childcare babysitter',
    'home health aide': 'caregiver carer', 'nursing assistant': 'cna', 'licensed practical nurse': 'lpn', 'registered nurse': 'rn', 'physical therapist': 'physiotherapist',
    'mail carrier': 'mailman postman postal', 'parcel delivery driver': 'courier', 'truck driver': 'trucker', 'truck owner-operator': 'trucker driver', 'transit bus operator': 'driver', 'rideshare and delivery driver': 'taxi cab courier',
    'auto mechanic': 'car', 'software developer': 'programmer coder', 'web developer': 'programmer coder', 'IT support specialist': 'tech computer', 'bank teller': 'banker', reporter: 'journalist', 'real estate agent': 'realtor', 'real estate broker': 'realtor',
    'active-duty service member': 'soldier military', 'corrections officer': 'prison jail guard', veterinarian: 'vet', 'electrical lineworker': 'lineman', landscaper: 'gardener', 'landscaping worker': 'gardener', 'construction laborer': 'builder',
    // the broader jobs (sim/medianville_sim/jobs.py), on published days from the next rebuild
    optometrist: 'eye doctor', optician: 'glasses', psychologist: 'therapist counselor shrink', psychiatrist: 'doctor', 'mental health counselor': 'therapist', surgeon: 'doctor', pediatrician: 'doctor', obstetrician: 'doctor gynecologist', anesthesiologist: 'doctor', radiologist: 'doctor', 'emergency physician': 'doctor er',
    'physician assistant': 'pa', 'emergency medical technician': 'emt ambulance', 'radiologic technologist': 'xray', 'speech therapist': 'speech pathologist', dietitian: 'nutritionist', phlebotomist: 'blood', chaplain: 'pastor clergy', 'youth pastor': 'minister clergy',
    'elementary school teacher': 'schoolteacher', 'middle school teacher': 'schoolteacher', 'high school teacher': 'schoolteacher', 'kindergarten teacher': 'schoolteacher', 'physical education teacher': 'gym pe', 'special education aide': "teacher's aide", 'assistant principal': 'headteacher',
    "sheriff's deputy": 'police cop', detective: 'police cop investigator', 'police sergeant': 'cop', 'fire captain': 'firefighter fireman', 'trash collector': 'garbage sanitation refuse', 'garbage truck driver': 'trash sanitation', 'eligibility interviewer': 'benefits', 'child welfare worker': 'social',
    chef: 'cook', busser: 'busboy restaurant', barista: 'coffee', barber: 'hairdresser haircut', esthetician: 'facial beautician', 'massage therapist': 'masseuse', 'sheet metal worker': 'fabricator', cabinetmaker: 'carpenter woodworker', handyman: 'repairman repair', bricklayer: 'mason', 'tree trimmer': 'arborist',
    'auto body repairer': 'mechanic car', 'tow truck driver': 'towing', mover: 'moving', 'package sorter': 'parcel', 'funeral director': 'mortician undertaker', tailor: 'seamstress alterations', 'mail sorter': 'postal', 'air traffic controller': 'airport', 'systems analyst': 'computer', 'network administrator': 'computer tech', 'software tester': 'qa programmer',
    'news anchor': 'journalist', meteorologist: 'weather', writer: 'author', 'IT consultant': 'tech computer', bookkeeper: 'accountant', 'pizza delivery driver': 'courier', 'animal control officer': 'dog catcher', rancher: 'farmer', 'property tax assessor': 'appraiser',
    'retail salesperson': 'shop store sales assistant', 'car salesperson': 'salesman dealer', 'fitness trainer': 'personal gym', 'HR specialist': 'human resources', 'job seeker': 'unemployed', retiree: 'retired',
  };
  // which words of a vocabulary (word → id) a typed term means: the word itself, or, while it is still being typed, every word it starts
  function meant(vocab, term) {
    const id = vocab.get(term); if (id !== undefined) return [id];
    const out = []; if (term.length >= 2) for (const [w, k] of vocab) if (w.startsWith(term)) out.push(k);
    return out;
  }

  // the same for the transactions' own words: a law office or legal aid is a lawyer's, a physician is a doctor. Not "attorney": most of
  // those are a power of attorney stamped at a bank.
  const ALSO = { law: 'lawyer', legal: 'lawyer', physician: 'doctor' };
  // Names that only mean something as a phrase: the words apart are another thing ("paying a friend back" is not back pay), so a day
  // without the phrase has no match. Small words count here: "drove there and back to pay" is not back pay either.
  const PHRASE_ONLY = new Set(['back pay']);
  // Of the texts that have every word of a query, the ones that say it best (textOf(i): the text, a line per field): the words side by side
  // and in order; failing that, all in one field; only when neither exists, the words anywhere. want: the words each typed term means.
  function closest(hits, want, textOf, phraseOnly) {
    const cache = new Map(), of = (w) => cache.get(w) || cache.set(w, norm(w).split(' ').filter((x) => x && (phraseOnly || !STOP.has(x))).map((x) => { if (STOP.has(x)) return []; const t = stem(x); return ALSO[t] ? [t, ALSO[t]] : [t]; })).get(w);
    const phrase = [], same = [], is = (at, k) => !!at && at.some((t) => want[k].has(t));
    for (const i of hits) {
      let best = 0;
      for (const field of textOf(i).split('\n')) {
        const ws = field.split(/[\s,.;:()·–—/-]+/).flatMap(of);
        if (ws.some((_, a) => want.every((_, k) => is(ws[a + k], k)))) { best = 2; break; }
        if (want.every((_, k) => ws.some((at) => is(at, k)))) best = 1;
      }
      if (best === 2) phrase.push(i); else if (best) same.push(i);
    }
    return phrase.length ? phrase : phraseOnly ? [] : same.length ? same : hits;
  }
  // An inverted index over numbered texts, added in order: add(text) for 0, 1, 2 …, then done(), then find(typed) → the numbers of the
  // texts that have every typed word, ascending; given textOf as well, two words or more keep only the closest of those (closest). Flat typed arrays: a day's 212,000 transactions take about 20 MB, not one array per word.
  function textIndex() {
    const raw = new Map(), vocab = new Map(), seen = [], count = [];
    let flat = new Uint32Array(1 << 16), ends = new Uint32Array(1 << 14), m = 0, n = 0, start = null, post = null;
    const grow = (a) => { const b = new Uint32Array(a.length * 2); b.set(a); return b; };
    const idsOf = (w) => { // a word as written → its stems' ids (an accent or apostrophe can split it)
      const ids = terms(w).flatMap((t) => (ALSO[t] ? [t, ALSO[t]] : [t])).map((t) => { let k = vocab.get(t); if (k === undefined) { k = vocab.size; vocab.set(t, k); seen.push(-1); count.push(0); } return k; });
      raw.set(w, ids); return ids;
    };
    return {
      get size() { return n; },
      add(text) {
        for (const w of text.split(/[\s,.;:()·–—/-]+/)) {
          if (!w) continue;
          for (const k of raw.get(w) || idsOf(w)) { if (seen[k] === n) continue; seen[k] = n; count[k]++; if (m === flat.length) flat = grow(flat); flat[m++] = k; }
        }
        if (n === ends.length) ends = grow(ends); ends[n++] = m;
      },
      done() {
        start = new Uint32Array(vocab.size + 1); for (let k = 0; k < vocab.size; k++) start[k + 1] = start[k] + count[k];
        const at = start.slice(); post = new Uint32Array(m);
        for (let i = 0, p = 0; i < n; i++) for (; p < ends[i]; p++) post[at[flat[p]]++] = i;
        flat = ends = null; raw.clear(); seen.length = 0;
        return this;
      },
      find(typed, textOf) {
        const ts = terms(typed); if (!post || !ts.length || (ts.length === 1 && ts[0].length < 2)) return [];
        const hits = new Uint8Array(n); let need = 0;
        for (const t of ts) {
          const ks = meant(vocab, t); if (!ks.length) return [];
          for (const k of ks) for (let p = start[k]; p < start[k + 1]; p++) if (hits[post[p]] === need) hits[post[p]]++;
          need++;
        }
        const out = []; for (let i = 0; i < n; i++) if (hits[i] === need) out.push(i);
        if (!textOf || ts.length < 2) return out;
        const names = [...vocab.keys()], want = ts.map((t) => new Set(meant(vocab, t).map((k) => names[k])));
        return closest(out, want, textOf, PHRASE_ONLY.has(ts.join(' ')));
      },
    };
  }

  // People have no names; they are found by what they do and, with it, their age ("nurse", "34 nurse"). works: the day's list of
  // occupations. → { works: a Set of indices into it, age, whole: typed in full } or null when the words name no occupation.
  function peopleQuery(works, typed) {
    const ts = terms(typed), ages = ts.filter((t) => /^\d{1,3}$/.test(t)), ws = ts.filter((t) => !/^\d{1,3}$/.test(t));
    if (!ws.length || ages.length > 1 || (ws.length === 1 && ws[0].length < 2)) return null;
    const vocab = new Map(), has = works.map((w) => new Set(terms(JOB_SAY[w] ? w + ' ' + JOB_SAY[w] : w).map((t) => { if (!vocab.has(t)) vocab.set(t, vocab.size); return vocab.get(t); })));
    const want = ws.map((t) => meant(vocab, t)), out = new Set();
    has.forEach((set, i) => { if (want.every((ks) => ks.some((k) => set.has(k)))) out.add(i); });
    return out.size ? { works: out, age: ages.length ? +ages[0] : null, whole: ws.every((t) => vocab.has(t)) } : null;
  }

  // Everyday words for what got in the way, beside the reason's own name (decision 3.76): "wage theft" is pay that came up short. A phrase
  // needs two of its words, so "theft" alone doesn't bring short pay. → the ids of the reasons meant (friction tags)
  const WHY_SAY = { theft: ['crime', 'burglary', 'robbery', 'larceny'], short_pay: ['wage theft', 'pay theft', 'stolen wages', 'stolen pay', 'unpaid wages'], scam_attempt: ['crime'] };
  function whySay(typed) {
    const ts = terms(typed); if (!ts.length || norm(typed).length < 4) return [];
    const says = (phrase) => { const ws = terms(phrase); return ts.length === ws.length && ts.every((t) => ws.some((w) => w.startsWith(t))) && ws.every((w) => ts.some((t) => w.startsWith(t))); };
    return Object.keys(WHY_SAY).filter((id) => WHY_SAY[id].some(says));
  }
  // words for crimes the records leave out (decision 5.17), so Find can say so
  const VIOLENT = new Set(terms('crime violence violent robbery mugging assault murder homicide shooting'));
  const violent = (typed) => terms(typed).some((t) => VIOLENT.has(t));

  const api = { build, query, norm, idQuery, sub, stem, terms, textIndex, peopleQuery, JOB_SAY, whySay, violent };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MVSearch = api;
})(typeof window !== 'undefined' ? window : globalThis);
