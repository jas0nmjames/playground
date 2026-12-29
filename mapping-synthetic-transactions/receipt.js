// ===== What was in the cart, and how a card payment settled: two sections of a record's details =====
// (plan 1.11; Jason picked the paper receipt and the steps in order, Dec 26, 2026)
//
// ----- The receipt, made when the record opens -----
// The simulator writes one total for a grocery trip. This picks a likely cart that adds up to that total exactly, so no
// data file grows. The total and who paid are the record's; the items are an estimate, and the page must say so.
//
// Prices: BLS Average Price Data, U.S. city average, November 2026 (sources/derived/bls_average_prices_2026-11.csv), per pound, dozen, gallon or half gallon. Only foods BLS
// priced that month are here. BLS averages every package size and counts sale prices, so a small package came out low (Jason, Dec 26).
// Two adjustments (sources/derived/receipt_price_index.csv): a package smaller than the amount BLS prices costs more per ounce, and
// every price moves with USDA's forecast from November 2026 to the record's month. No price is ever bent to fit the total: the
// weight of the bananas or the loose potatoes closes the gap. In a big cart, what these foods can't fill is one line, "Everything
// else", because BLS has no price for it.
// The same record always gives the same cart. Household size sets how many of each; nothing else about a household is used.
(function () {
  const INDEX = { size: -.6, year: .023 };
  // months since November 2026, for a record's date ('2027-03-03...'); no date is November 2026
  const months = (iso) => { const m = /^(\d{4})-(\d\d)/.exec(iso || ''); return m ? Math.max(0, (m[1] - 2026) * 12 + +m[2] - 11) : 0; };
  // dollars, to the cent: for one package, or for a pound of a food sold by weight
  const price = (it, on) => Math.round(it[1] * (it[2] ? it[2] * (it[2] < 1 ? Math.pow(it[2], INDEX.size) : 1) : 1) * Math.pow(1 + INDEX.year, months(on) / 12) * 100) / 100;
  // [name, price per unit, units in a package (0: sold by weight), most a household of four takes, pounds when weighed, WIC, fresh, chance]
  const FOODS = [
    ['Milk, 1 gallon', 4.187, 1, 3, 0, 1, 0, .8], ['Eggs, 1 dozen', 2.301, 1, 2, 0, 1, 0, .75], ['White bread, 20 oz', 1.875, 1.25, 2, 0, 0, 0, .7],
    ['Chicken breast', 4.021, 0, 1, 2.4, 0, 1, .5], ['Chicken legs', 1.698, 0, 1, 3, 0, 1, .4], ['Whole chicken', 2.014, 0, 1, 4.8, 0, 1, .2],
    ['Ground beef', 6.761, 0, 1, 1.6, 0, 1, .5], ['Pork chops, boneless', 4.630, 0, 1, 1.7, 0, 1, .3], ['Stew beef', 8.787, 0, 1, 1.4, 0, 1, .12],
    ['Bacon, 1 lb', 6.359, 1, 1, 0, 0, 0, .3], ['Cheddar, 8 oz', 5.783, .5, 2, 0, 1, 0, .45], ['American cheese, 12 oz', 4.776, .75, 1, 0, 1, 0, .3],
    ['Milk, half gallon', 4.187, .5, 0, 0, 0, 0, 0], ['Rice, 2 lb', 1.115, 2, 2, 0, 0, 0, .4], ['Spaghetti, 1 lb', 1.398, 1, 3, 0, 0, 0, .5], ['Dried beans, 1 lb', 1.615, 1, 2, 0, 1, 0, .3],
    ['Flour, 5 lb', .525, 5, 1, 0, 0, 0, .15], ['Sugar, 4 lb', .933, 4, 1, 0, 0, 0, .2], ['Ground coffee, 12 oz', 9.329, .75, 1, 0, 0, 0, .3],
    ['Potatoes, 5 lb bag', .957, 5, 1, 0, 1, 0, .35], ['Tomatoes', 2.532, 0, 1, 1.4, 1, 1, .45], ['Romaine lettuce', 3.750, 0, 1, 1.1, 1, 1, .35],
    ['Strawberries, 12 oz', 3.526, 1, 2, 0, 1, 1, .3], ['Lemons', 2.138, 0, 1, .6, 1, 1, .15], ['Ice cream, half gallon', 5.744, 1, 1, 0, 0, 0, .25],
    ['Chocolate chip cookies, 13 oz', 5.480, .8125, 1, 0, 0, 0, .25], ['Potato chips, 8 oz', 6.728, .5, 2, 0, 0, 0, .35],
  ];
  const CLOSERS = [['Bananas', .645], ['Loose potatoes', .957]]; // a hundredth of a pound of either is less than a cent, so any total can be met
  const cents = (v) => Math.round(v * 100 + 1e-7);

  function rng(seed) { // mulberry32 on an FNV-1a hash of the seed
    let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function attempt(r, total, o, last) {
    const people = Math.max(1, Math.min(8, o.size || 2)), f = Math.max(.6, Math.min(1.6, people / 4)), used = new Set(o.skip || []), lines = [];
    let left = total;
    const take = (it, n, lb) => {
      const p = price(it, o.on), c = cents(it[2] ? p : p * lb) * n; if (c > left || c <= 0) return false;
      lines.push({ name: it[0], qty: n, lb: it[2] ? 0 : lb, unit: p, cents: c }); used.add(it[0]); left -= c; return true;
    };
    const pool = FOODS.filter((it) => it[7] && !used.has(it[0]) && (!o.wic || it[5]) && (o.fresh !== false || !it[6])).map((it) => [it, Math.pow(r(), 1 / it[7])]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    for (const n of o.first || []) { const it = FOODS.find((x) => x[0] === n); if (it && !used.has(n)) take(it, 1); }
    const closer = CLOSERS.find((c) => !used.has(c[0])) || CLOSERS[0], cl = closer[0], unit = price(closer, o.on), most = cents(unit * (total < 1500 ? 2.5 : 1.5 + people * .6)), least = Math.min(total, cents(unit * .4));
    let extras = o.extras == null ? Infinity : o.extras;
    for (const round of [1, 2]) for (const it of pool) { // the first time round takes one of each; later rounds a bigger cart
      if (left <= most || extras <= 0) break;
      if (round === 1) { if (used.has(it[0])) continue; if (take(it, 1, it[2] ? 0 : Math.max(.3, Math.min(6.5, Math.round(it[4] * f * (.7 + .6 * r()) * 100) / 100)))) extras--; continue; }
      const l = lines.find((x) => x.name === it[0]), c = l && l.cents / l.qty; if (!l || c > left) continue;
      if (l.lb) { if (l.lb < 4) { const add = Math.round(l.lb * .5 * 100) / 100, nc = cents(l.unit * (l.lb + add)); if (nc - l.cents <= left) { left -= nc - l.cents; l.cents = nc; l.lb = Math.round((l.lb + add) * 100) / 100; } } } else if (l.qty < Math.ceil(it[3] * f)) { l.qty++; l.cents += c; left -= c; }
    }
    if (left) {
      if (left < least && !last) return null;
      if (left > most || left < least) { lines.push({ name: 'Everything else', qty: 1, lb: 0, unit: 0, cents: left, other: true }); return lines; }
      let lb = Math.round(left / unit) / 100; for (const d of [0, .01, -.01]) if (cents(unit * (lb + d)) === left) { lb = Math.round((lb + d) * 100) / 100; break; }
      if (cents(unit * lb) !== left) return null;
      lines.push({ name: cl, qty: 1, lb, unit, cents: left });
    }
    return lines;
  }
  // opts: size (people in the household), wic (only foods WIC covers), fresh (false: a store without fresh meat and produce),
  // skip (names already on the other half of the same trip), on (the record's date, for the price index). Returns the lines, or null for
  // a total under a dollar.
  function cart(seed, dollars, opts = {}) {
    const total = cents(dollars); if (!(total >= 100)) return null;
    const r = rng(seed); for (let i = 0; i < 400; i++) { const l = attempt(r, total, opts); if (l) return l; }
    return attempt(r, total, opts, true);
  }

  // ----- Which records get one, and which half of a trip each is -----
  // A SNAP trip is two records, the EBT card and then whatever paid the rest, linked by related_record_id (through a declined
  // try, sometimes). Both halves show the whole trip. Delivery orders have none: their total holds a tip the record doesn't
  // separate. Warehouse clubs have none: the trip may not be groceries.
  const JOBS = /^food\.grocery_(main_trip|fill_in|snap_purchase|wic_purchase|pickup_order)$/;
  const done = (r) => (r.outcome === 'completed' || r.outcome === 'partial') && r.record_type !== 'failed_attempt' && r.amount_gross >= 1;
  const has = (r) => JOBS.test(r.job_category || '') && done(r);
  const GONE = [[/\beggs\b/, 'Eggs, 1 dozen'], [/whole milk/, 'Milk, 1 gallon'], [/chicken thighs/, 'Chicken legs']]; // the shelf was empty: not in the cart
  // get(id): a record; size: people in the household; dry: a dollar store or gas station; after(r): the household's next records
  function trip(r, { get, after, size, dry }) {
    if (!has(r)) return null;
    const skip = [], back = (q) => { // the SNAP half this payment finished, if any; what was out of stock on the way
      for (let i = 0; i < 6 && q; i++) { if (/snap_purchase$/.test(q.job_category) && done(q)) return q; if (/item_out_of_stock$/.test(q.job_category)) for (const [re, n] of GONE) if (re.test(q.narrative || '')) skip.push(n); q = q.related_record_id ? get(q.related_record_id) : null; }
      return null;
    };
    const isSnap = /snap_purchase$/.test(r.job_category), snap = isSnap ? r : back(r);
    const rest = isSnap ? after(r).find((q) => /grocery_main_trip$/.test(q.job_category) && has(q) && back(q) === r) || null : r;
    if (snap && snap.related_record_id) back(get(snap.related_record_id)); // only for what was out of stock
    const parts = [], seen = new Set(skip);
    for (const q of snap === rest ? [r] : [snap, rest]) if (q) {
      const wic = /wic_purchase$/.test(q.job_category), few = /^Milk, bread and one or two extras/.test(q.narrative || '');
      const lines = cart(q.record_id, q.amount_gross, { on: q.timestamp_local, size, wic, fresh: !dry, skip: [...seen], first: few ? [q.amount_gross < 12 ? 'Milk, half gallon' : 'Milk, 1 gallon', 'White bread, 20 oz'] : [], extras: few ? 1 : null });
      if (!lines) return null;
      for (const l of lines) if (!l.other) seen.add(l.name);
      parts.push({ rec: q, by: wic ? 'WIC' : q === snap ? 'SNAP' : '', lines, cents: cents(q.amount_gross) });
    }
    return { parts, cents: parts.reduce((a, p) => a + p.cents, 0) };
  }

  // ----- How a card payment settled -----
  // card_timing.csv, in the day's zip, has a row only where the timing matters: record_id, held_amount (first authorized, when it
  // isn't the final charge), held_at (empty: the record's own time), charged_at (the final amount known), tip_amount (inside the
  // record's amount), posted_at (the charge posts and any hold ends), led_to (a later decline or overdraft the hold caused).
  // Times are ISO, local. A day without the file, or a record without a row, shows nothing.
  const usd = (v) => '$' + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const ms = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(iso || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) : NaN; };
  const clock = (iso) => { const d = new Date(ms(iso)), h = d.getUTCHours(); return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()]} ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`; };
  const span = (h) => (h < .75 ? `about ${Math.max(1, Math.round(h * 60))} minute${Math.round(h * 60) > 1 ? 's' : ''}` : h < 1.5 ? 'about an hour' : h < 36 ? `about ${Math.round(h)} hours` : `about ${Math.round(h / 24)} days`);
  function settle(r, t) {
    if (!t || !/^(debit|credit|prepaid|paycard)$/.test(r.payment_method || '')) return null;
    const paid = +r.amount_paid_by_user || 0, held = +t.held_amount || 0, tip = +t.tip_amount || 0, gas = /gas_fill_up$/.test(r.job_category), at = t.held_at || r.timestamp_local;
    if (!(paid > 0) || Number.isNaN(ms(t.posted_at))) return null;
    const more = Math.round((held - paid) * 100) / 100, steps = [];
    if (held && more) steps.push({ at: clock(at), head: `Held: ${usd(held)}`, text: gas ? 'The pump set this aside before any gas flowed.' : tip ? 'The card was approved for this before the tip.' : 'Set aside before the final amount was known.' });
    const came = gas ? `The gas came to ${usd(paid)}.` : tip ? `The tip added ${usd(tip)}.` : '', free = more > 0 ? `the other ${usd(more)} was free to ${r.payment_method === 'credit' ? 'use' : 'spend'} again.` : '';
    // a charge can post the minute its final amount is known, and then it was never pending
    const wait = ms(t.posted_at) > ms(t.charged_at || at);
    if (wait) steps.push({ at: clock(t.charged_at || at), head: `Pending: ${usd(paid)}`, text: (came || 'Approved, but not yet taken from the account.') + (more > 0 ? ' The full hold stayed on the account.' : '') });
    steps.push({ at: clock(t.posted_at), head: `Posted: ${usd(paid)}`, text: `${wait || !came ? '' : came + ' '}The charge went through${free ? ' and ' + free : '.'}`, done: true });
    const hours = (ms(t.posted_at) - ms(at)) / 36e5;
    return { steps, call: more > 0 && hours > 0 ? { time: span(hours), more: `${usd(more)} more than ${gas ? 'the gas cost' : 'the final charge'}`, end: r.payment_method === 'credit' ? 'counted against the card’s limit.' : 'couldn’t be spent.' } : null, ledTo: t.led_to || '' };
  }
  const API = { cart, trip, has, settle, price, INDEX, FOODS, CLOSERS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else window.MVReceipt = API;
})();
