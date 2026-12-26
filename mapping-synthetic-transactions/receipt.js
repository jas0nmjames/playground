// ===== What was in the cart: an itemized receipt for a grocery record, made when the record opens =====
// The simulator writes one total for a grocery trip. This picks a likely cart that adds up to that total exactly, so no
// data file grows. The total and who paid are the record's; the items are an estimate, and the page must say so.
//
// Prices: BLS Average Price Data, U.S. city average, November 2026, per pound, dozen, gallon or half gallon. Only foods BLS
// priced that month are here. A package's price is its weight times the price per pound. No price is ever bent to fit: the
// weight of the bananas or the loose potatoes closes the gap. In a big cart, what these foods can't fill is one line, "Everything
// else", because BLS has no price for it.
// The same record always gives the same cart. Household size sets how many of each; nothing else about a household is used.
(function () {
  const PRICES = 'U.S. average prices, Bureau of Labor Statistics, November 2026';
  // [name, price per unit, units in a package (0: sold by weight), most a household of four takes, pounds when weighed, WIC, fresh, chance]
  const FOODS = [
    ['Milk, 1 gallon', 4.187, 1, 3, 0, 1, 0, .8], ['Eggs, 1 dozen', 2.301, 1, 2, 0, 1, 0, .75], ['White bread, 20 oz', 1.875, 1.25, 2, 0, 0, 0, .7],
    ['Chicken breast', 4.021, 0, 1, 2.4, 0, 1, .5], ['Chicken legs', 1.698, 0, 1, 3, 0, 1, .4], ['Whole chicken', 2.014, 0, 1, 4.8, 0, 1, .2],
    ['Ground beef', 6.761, 0, 1, 1.6, 0, 1, .5], ['Pork chops, boneless', 4.630, 0, 1, 1.7, 0, 1, .3], ['Stew beef', 8.787, 0, 1, 1.4, 0, 1, .12],
    ['Bacon, 1 lb', 6.359, 1, 1, 0, 0, 0, .3], ['Cheddar, 8 oz', 5.783, .5, 2, 0, 1, 0, .45], ['American cheese, 12 oz', 4.776, .75, 1, 0, 1, 0, .3],
    ['Rice, 2 lb', 1.115, 2, 2, 0, 0, 0, .4], ['Spaghetti, 1 lb', 1.398, 1, 3, 0, 0, 0, .5], ['Dried beans, 1 lb', 1.615, 1, 2, 0, 1, 0, .3],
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
  function attempt(r, total, o) {
    const people = Math.max(1, Math.min(8, o.size || 2)), f = Math.max(.6, people / 4), used = new Set(o.skip || []), lines = [];
    let left = total;
    const take = (it, n, lb) => {
      const c = cents(it[1] * (it[2] ? it[2] : lb)) * n; if (c > left || c <= 0) return false;
      lines.push({ name: it[0], qty: n, lb: it[2] ? 0 : lb, unit: it[1], cents: c }); used.add(it[0]); left -= c; return true;
    };
    const pool = FOODS.filter((it) => !used.has(it[0]) && (!o.wic || it[5]) && (o.fresh !== false || !it[6])).map((it) => [it, Math.pow(r(), 1 / it[7])]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    const [cl, unit] = CLOSERS.find((c) => !used.has(c[0])) || CLOSERS[0], most = cents(unit * (total < 1500 ? 2.5 : 1.5 + people * .6)), least = Math.min(total, cents(unit * .4));
    for (const round of [1, 2]) for (const it of pool) { // the first time round takes one of each; later rounds a bigger cart
      if (left <= most) break;
      if (round === 1) { if (it[2]) take(it, 1); else take(it, 1, Math.max(.3, Math.round(it[4] * f * (.7 + .6 * r()) * 100) / 100)); continue; }
      const l = lines.find((x) => x.name === it[0]), c = l && l.cents / l.qty; if (!l || c > left) continue;
      if (l.lb) { { const add = Math.round(l.lb * .5 * 100) / 100, nc = cents(l.unit * (l.lb + add)); if (nc - l.cents <= left) { left -= nc - l.cents; l.cents = nc; l.lb = Math.round((l.lb + add) * 100) / 100; } } } else if (l.qty < Math.ceil(it[3] * f)) { l.qty++; l.cents += c; left -= c; }
    }
    if (left) {
      if (left < least) return null;
      if (left > most) { lines.push({ name: 'Everything else', qty: 1, lb: 0, unit: 0, cents: left, other: true }); return lines; }
      let lb = Math.round(left / unit) / 100; for (const d of [0, .01, -.01]) if (cents(unit * (lb + d)) === left) { lb = Math.round((lb + d) * 100) / 100; break; }
      if (cents(unit * lb) !== left) return null;
      lines.push({ name: cl, qty: 1, lb, unit, cents: left });
    }
    return lines;
  }
  // opts: size (people in the household), wic (only foods WIC covers), fresh (false: a store without fresh meat and produce),
  // skip (names already on the other half of the same trip). Returns the lines, or null when no cart fits, and then the
  // record shows no receipt rather than a wrong one.
  function cart(seed, dollars, opts = {}) {
    const total = cents(dollars); if (!(total >= 100)) return null;
    const r = rng(seed); for (let i = 0; i < 400; i++) { const l = attempt(r, total, opts); if (l) return l; }
    return null;
  }
  const API = { cart, PRICES };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else window.MVReceipt = API;
})();
