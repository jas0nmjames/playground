// ===== Medianville runs: which day a viewer opens, and the picker that changes it =====
// Reads data/runs/manifest.json (written by tools/pack_runs.py): every published run with its id, date, label, path,
// size and record count. A page opens the manifest's `opens` run, or the one named by ?run=<id>
// (`default` is the baseline day, the one the project's figures are counted on). Choosing another day
// in the picker reloads the page with ?run= set, keeping the hash, so each day is its own link. If the manifest can't
// be read, the page falls back to the zip it was built with.
(function () {
  const SHORT = {
    baseline: 'baseline', holiday_major: 'holiday', holiday_minor: 'minor holiday', saturday: 'Saturday', sunday: 'Sunday',
    eitc_wave: 'tax refunds land', ssi_first: '1st of the month', ss_third: 'Social Security, 3rd', ss_wednesday: 'Social Security Wednesday',
    friday: 'Friday payday', tax_season_weekday: 'tax season', weekday_early: 'early month', weekday_mid: 'mid-month',
    weekday_late: 'late month', storm: 'winter storm', heat: 'heat wave',
  };
  // What worked, in words: the simulator's worked_tags (sim/medianville_sim/worked.py), in the order Find and the data explorer list them.
  // A day built before the column existed has none, and both leave the subject out.
  const WORKED = [
    ['second_try_worked', 'A second try worked', 'another way to pay, or the next bus'], ['someone_helped', 'Someone helped', 'a relative, neighbor, friend or volunteer'],
    ['program_paid', 'A program paid all of it', 'SNAP, Medicaid, Medicare and others'], ['service_filled_gap', 'A service filled the gap', 'library computer, paratransit, free tax help'],
    ['arrived_on_time', 'Pay or benefits came on time', 'direct deposit and Social Security'], ['paperwork_in', 'The paperwork got in', 'a renewal, claim or report filed'],
    ['savings_cushion', 'Savings covered it', 'moved in before checking ran out'], ['scam_refused', 'A scam was spotted', 'ignored, with no loss'], ['money_returned', 'Money came back', 'a disputed charge, a scam loss or back pay'],
  ].map(([id, label, what]) => ({ id, label, what }));
  const dateLabel = (iso, opts) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); if (!m) return iso || '';
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString('en-US', Object.assign({ timeZone: 'UTC' }, opts));
  };
  // the run a page opens when its link names none
  const opens = (man) => man.opens || man.default;
  // 'Wed, Mar 3 · baseline'
  const optionLabel = (r) => dateLabel(r.date, { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + (SHORT[r.class] || r.class);

  // bases: where the project root is from this page, tried in order ('' for the root page, '../' for a subfolder)
  async function resolve(bases) {
    const want = new URLSearchParams(location.search).get('run');
    for (const base of bases) {
      let man = null;
      try { const res = await fetch(base + 'data/runs/manifest.json', { cache: 'no-cache' }); if (res.ok) man = await res.json(); } catch (e) { /* try the next place */ }
      if (!man || !Array.isArray(man.runs) || !man.runs.length) continue;
      const run = man.runs.find((r) => r.id === want) || man.runs.find((r) => r.id === opens(man)) || man.runs[man.runs.length - 1];
      return { base, manifest: man, run, url: base + run.path, asked: want, found: !want || run.id === want };
    }
    return null;
  }

  // fills a <select> with the runs, newest version first, and reloads on change
  // leaving(label): called just before the page goes, so it can give its memory back first
  function picker(select, sel, leaving) {
    if (!select || !sel || select.dataset.ready) return;
    select.dataset.ready = '1';
    const groups = {};
    for (const r of sel.manifest.runs) (groups[r.version] = groups[r.version] || []).push(r);
    const doc = select.ownerDocument;
    select.textContent = '';
    for (const v of Object.keys(groups).sort().reverse()) {
      const g = doc.createElement('optgroup');
      g.label = v === 'v1' ? 'v1 (the first version)' : v + ' · a year in typical days';
      const rows = groups[v].slice().sort((a, b) => (a.class === 'baseline' ? -1 : b.class === 'baseline' ? 1 : a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      for (const r of rows) {
        const o = doc.createElement('option');
        o.value = r.id; o.textContent = optionLabel(r);
        o.title = r.label + ' · ' + (r.records || 0).toLocaleString('en-US') + ' records';
        if (r.id === sel.run.id) o.selected = true;
        g.appendChild(o);
      }
      select.appendChild(g);
    }
    select.hidden = false;
    // Arrow keys on a closed list change its value one day at a time (everywhere but a Mac, where they open the list), and each day is a new
    // page: a day chosen with the keys waits for Enter, and leaving the list or Escape puts back the day that is open (decision 3.102)
    let lastKey = '', held = false, hint = null;
    const hold = (on) => {
      held = on;
      if (on && !hint) { hint = doc.createElement('span'); hint.setAttribute('role', 'status'); hint.style.cssText = 'position:fixed;z-index:80;padding:6px 10px;border-radius:8px;background:#0E1B2E;color:#fff;font:600 13px/1.3 system-ui,sans-serif;pointer-events:none;white-space:nowrap;'; doc.body.appendChild(hint); }
      if (hint) { const b = select.getBoundingClientRect(); hint.style.left = Math.max(8, b.left) + 'px'; hint.style.top = b.bottom + 6 + 'px'; hint.style.display = on ? '' : 'none'; hint.textContent = on ? select.selectedOptions[0].textContent + ': press Enter to open this day' : ''; }
    };
    select.addEventListener('pointerdown', () => { lastKey = ''; });
    select.addEventListener('keydown', (e) => {
      if (held && e.key === 'Enter') { e.preventDefault(); hold(false); go(); return; }
      if (held && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); select.value = sel.run.id; hold(false); return; }
      lastKey = e.key;
    });
    select.addEventListener('blur', () => { if (held) { select.value = sel.run.id; hold(false); } lastKey = ''; });
    select.addEventListener('change', () => {
      if (lastKey && lastKey !== 'Enter' && !/Mac|iP(hone|ad|od)/.test(navigator.platform || '')) { hold(select.value !== sel.run.id); return; }
      go();
    });
    const go = () => {
      const u = new URL(location.href);
      if (select.value === opens(sel.manifest)) u.searchParams.delete('run'); else u.searchParams.set('run', select.value);
      if (leaving) { const r = sel.manifest.runs.find((q) => q.id === select.value); leaving(r ? dateLabel(r.date, { weekday: 'short', month: 'short', day: 'numeric' }) : 'the day'); }
      location.assign(u.toString());
    };
  }

  // keeps ?run= on links to the other viewer
  function carry(a, sel) {
    if (!a || !sel || sel.run.id === opens(sel.manifest)) return;
    try { const u = new URL(a.getAttribute('href'), location.href); u.searchParams.set('run', sel.run.id); a.href = u.toString(); } catch (e) { /* leave the link */ }
  }

  // The stable-block sidecar. The published zips were tagged with households picked day by day; a fixed household map
  // (systems-lens/block-households.csv) and a per-day list of the records whose tags change (data/runs/v2/tags-v2.1/<date>.csv)
  // lay over them. parseTags: record id -> [block_id, block_pattern, context_ids]. Fields are split on commas: ids, block ids,
  // pattern ids and ';'-joined circumstance ids never hold a comma or a quote (tools/retag_blocks.py writes them).
  function parseTags(text) {
    const m = new Map();
    for (const line of String(text).split('\n').slice(1)) {
      if (!line) continue;
      const f = line.replace(/\r$/, '').split(',');
      m.set(f[0], [f[1] || '', f[2] || '', f[3] || '']);
    }
    return m;
  }
  // -> { records: Map, households: Map id -> block } or null (the run has no sidecar, or it can't be read: readers use the zip's own columns)
  async function loadTags(sel) {
    // a sidecar lays over the one zip it was made from (tags_for is that zip's sha256); any other zip keeps its own tags
    if (!sel || !sel.run || !sel.run.tags || !sel.manifest.block_households || sel.run.tags_for !== sel.run.sha256) return null;
    try {
      const [a, b] = await Promise.all([fetch(sel.base + sel.run.tags, { cache: 'no-cache' }), fetch(sel.base + sel.manifest.block_households, { cache: 'no-cache' })]);
      if (!a.ok || !b.ok) return null;
      const households = new Map();
      for (const line of (await b.text()).split('\n').slice(1)) { const f = line.replace(/\r$/, '').split(','); if (f[0] && f[1]) households.set(f[0], f[1]); }
      return { records: parseTags(await a.text()), households };
    } catch (e) { return null; }
  }

  window.MedianvilleRuns = { WORKED, resolve, opens, picker, carry, dateLabel, optionLabel, parseTags, loadTags };
})();
