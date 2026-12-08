/* MVSearch: the lookup behind "Find a place, street or address" (decision 3.23). Pure functions over
   the plan's search_index.json (MVPlan.BASE: data/plan/v2 since wave 3v), no DOM, so tests can load it in Node.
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

  // 'H00012' / 'R0001234' (any case, a prefix is enough to be tried): household and record ids are looked up by the page
  function idQuery(text) {
    const t = String(text).trim();
    if (/^h\d{3,6}$/i.test(t)) return { kind: 'household', name: t.toUpperCase(), ref: t.toUpperCase() };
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
  const KIND_LABEL = { place: 'Place', landmark: 'Landmark', neighbourhood: 'Neighborhood', district: 'District', street: 'Street', address: 'Address', household: 'Household', record: 'Record' };
  const sub = (r, dname) => (KIND_LABEL[r.kind] || r.kind) + (r.district && dname && dname[r.district] ? ' · ' + dname[r.district] : '');

  const api = { build, query, norm, idQuery, sub };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MVSearch = api;
})(typeof window !== 'undefined' ? window : globalThis);
