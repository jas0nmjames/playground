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

  // ---------- poor connections (decision 3.99) ----------
  const pause = (ms) => new Promise((r) => { // the wait before another try, cut short when the device is back online
    const done = () => { clearTimeout(t); removeEventListener('online', done); r(); }, t = setTimeout(done, ms); addEventListener('online', done);
  });
  const WAITS = [1000, 2000, 4000, 8000, 15000, 15000]; // six tries in a row that bring nothing, about 45 seconds, and it asks
  const fatal = (e) => Object.assign(e instanceof Error ? e : new Error(String(e)), { fatal: true });
  // a small file whose connection dropped (fetch and its body readers throw a TypeError for that), or brought no answer in `secs` (the job hands the
  // signal to its fetch), is asked for again; any other answer stands
  const dropped = (e) => e instanceof TypeError || !!(e && e.name === 'AbortError');
  async function again(job, tries = 3, secs = 30) {
    for (let k = 0; ; k++) {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), secs * 1000);
      try { return await job(ctl.signal); } catch (e) { if (!dropped(e) || k >= tries || !/^http/.test(location.protocol)) throw e; } finally { clearTimeout(t); }
      await pause(WAITS[k]);
    }
  }
  // A large file, handed on as it arrives. A connection that drops, ends early or goes quiet is tried again from the byte it reached.
  //   o.bytes        its size, when the server doesn't say
  //   o.start()      called before the first byte, and again if it has to begin at zero (the file changed, or can't be picked up part way)
  //   o.chunk(u8, got, total)
  //   o.wait(got, total)   the connection dropped; trying again shortly
  //   o.ask(got, total)    -> a promise: the tries are used up, go on when it settles. Without it, the error is thrown
  //   o.signal       an AbortSignal that ends it for good
  //   o.quiet        seconds with no byte before the connection counts as dropped
  async function readFile(url, o) {
    let got = 0, total = 0, tag = '', partial = true, misses = 0;
    o.start();
    const left = () => { if (o.signal && o.signal.aborted) throw fatal(new Error('the page was left')); };
    for (;;) {
      const ctl = new AbortController(), stop = () => ctl.abort(); if (o.signal) o.signal.addEventListener('abort', stop);
      // counted in ticks, not by the clock: a page that slept, or was busy drawing, hasn't been waiting on the connection. The first byte may take
      // longer: the browser can hold a request back while another page's copy of the same file is on its way
      let quiet = 0, limit = 60; const watch = setInterval(() => { if (++quiet >= limit) stop(); }, 1000);
      const from = got;
      try {
        const res = await fetch(url, { signal: ctl.signal, headers: got && partial ? { Range: `bytes=${got}-` } : {} });
        if (!res.ok) { const e = Object.assign(new Error('the server answered ' + res.status), { status: res.status }); throw res.status >= 500 || [408, 416, 425, 429].includes(res.status) ? Object.assign(e, { zero: res.status === 416 }) : fatal(e); }
        const et = (res.headers.get('etag') || '').replace(/^W\//, ''), same = !!tag && et === tag, len = +res.headers.get('content-length') || 0;
        let skip = 0;
        if (got) {
          const m = res.status === 206 && /^bytes (\d+)-\d+\/(\d+)$/.exec(res.headers.get('content-range') || '');
          if (m && +m[1] === got && (!total || +m[2] === total) && et === tag) total = +m[2]; // the rest of the same file
          else if (res.status === 200 && same) skip = got; // the whole file again, unchanged: pass over what is already here
          else { got = 0; o.start(); if (res.status === 206) throw Object.assign(new Error('the file changed'), { zero: true }); }
        }
        if (!got) { tag = et; const packed = res.headers.get('content-encoding'); partial = !packed; total = packed ? 0 : len; } // a length counts the packed bytes, not these
        quiet = 0; limit = o.quiet || 20;
        for (const rd = res.body.getReader(); ;) {
          const { done, value } = await rd.read(); quiet = 0; if (done) break;
          let v = value; if (skip) { const k = Math.min(skip, v.length); skip -= k; v = v.subarray(k); if (!v.length) continue; }
          got += v.length; try { o.chunk(v, got, total || o.bytes || 0); } catch (e) { stop(); throw fatal(e); }
        }
        if (got < total) throw new Error('the connection ended early');
        return got;
      } catch (e) {
        clearInterval(watch); stop(); left(); if (e && e.fatal || !/^http/.test(location.protocol)) throw e; // a page opened as a file can't fetch at all
        if (e && e.zero && got) { got = 0; o.start(); }
        misses = got > from ? 1 : misses + 1;
        if (misses > WAITS.length) { if (!o.ask) throw e; await o.ask(got, total || o.bytes || 0); misses = 0; left(); continue; }
        if (o.wait) o.wait(got, total || o.bytes || 0);
      } finally { clearInterval(watch); if (o.signal) o.signal.removeEventListener('abort', stop); }
      await pause(WAITS[misses - 1]); left();
    }
  }
  const mb = (n) => (n / 1e6).toFixed(1);
  const progress = (got, total) => (total > got ? `${mb(got)} of ${mb(total)} MB` : `${mb(got)} MB`);

  // a day built again keeps its file name, and the browser keeps a file for a day (_headers): its address says which build it is, so that the records
  // and what is laid over them always come from the same one
  const stamp = (sha) => (sha ? '?v=' + String(sha).slice(0, 12) : '');
  // bases: where the project root is from this page, tried in order ('' for the root page, '../' for a subfolder)
  // o.must: a list that a dropped connection kept away is an error, not a page without a list (which plays the zip it was built with)
  async function resolve(bases, o = {}) {
    const want = new URLSearchParams(location.search).get('run');
    for (const base of bases) {
      let man = null;
      try { man = await again(async (signal) => { const res = await fetch(base + 'data/runs/manifest.json', { cache: 'no-cache', signal }); return res.ok ? res.json() : null; }); }
      catch (e) { if (o.must && dropped(e) && /^http/.test(location.protocol)) throw new Error('the list of days did not load'); /* else try the next place */ }
      if (!man || !Array.isArray(man.runs) || !man.runs.length) continue;
      const run = man.runs.find((r) => r.id === want) || man.runs.find((r) => r.id === opens(man)) || man.runs[man.runs.length - 1];
      return { base, manifest: man, run, url: base + run.path + stamp(run.sha256), asked: want, found: !want || run.id === want };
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
      if (on && !hint) { hint = doc.createElement('span'); hint.setAttribute('role', 'status'); hint.style.cssText = 'position:fixed;z-index:80;padding:6px 10px;border-radius:8px;background:#0E1B2E;color:#fff;font:600 13px/1.3 system-ui,sans-serif;pointer-events:none;max-width:calc(100vw - 16px);box-sizing:border-box;'; doc.body.appendChild(hint); }
      if (!hint) return;
      const b = select.getBoundingClientRect(); hint.style.left = '8px'; hint.style.top = b.bottom + 6 + 'px'; hint.style.display = on ? '' : 'none'; hint.textContent = on ? select.selectedOptions[0].textContent + ': press Enter to open this day' : '';
      hint.style.left = Math.max(8, Math.min(b.left, doc.documentElement.clientWidth - hint.offsetWidth - 8)) + 'px'; // inside the window
    };
    select.addEventListener('pointerdown', () => { lastKey = ''; });
    select.addEventListener('keydown', (e) => {
      if (held && e.key === 'Enter') { e.preventDefault(); hold(false); go(); return; }
      if (held && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); select.value = sel.run.id; hold(false); return; }
      lastKey = e.key === ' ' || e.key === 'F4' || (e.altKey && /^Arrow(Up|Down)$/.test(e.key)) ? '' : e.key; // these open the list, whose own Enter chooses
    });
    select.addEventListener('blur', () => { if (held) { select.value = sel.run.id; hold(false); } lastKey = ''; });
    select.addEventListener('change', () => {
      if (lastKey && lastKey !== 'Enter' && !/Mac|iP(hone|ad|od)/.test(navigator.platform || '')) { hold(select.value !== sel.run.id); return; }
      go();
    });
    // Back to a page the browser kept: its day is the open one again, whatever was chosen on the way out
    addEventListener('pageshow', (e) => { if (e.persisted) { select.value = sel.run.id; hold(false); } });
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
      const text = (u) => again(async (signal) => { const r = await fetch(sel.base + u, { cache: 'no-cache', signal }); return r.ok ? r.text() : null; });
      const [a, b] = await Promise.all([text(sel.run.tags), text(sel.manifest.block_households)]);
      if (a == null || b == null) return null;
      const households = new Map();
      for (const line of b.split('\n').slice(1)) { const f = line.replace(/\r$/, '').split(','); if (f[0] && f[1]) households.set(f[0], f[1]); }
      return { records: parseTags(a), households };
    } catch (e) { return null; }
  }

  window.MedianvilleRuns = { WORKED, resolve, opens, picker, carry, dateLabel, optionLabel, parseTags, loadTags, again, stamp, readFile, progress };
})();
