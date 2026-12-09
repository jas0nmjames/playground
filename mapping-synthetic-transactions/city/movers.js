// ===== Medianville · movers: a record in motion (decision 3.37) =====
// One small classic script, loaded with the page, that both cities share. A mover is never invented: it exists only for a record
// that has a travel mode and a time, and it goes from the household's address to the record's place. This file holds the rules
// that decide who may move and how they look; each city draws and routes in its own way.
//   - which travel modes become figures (a walker, a car, a paratransit van), and which do not (buses, school buses, bikes, ambulances);
//   - where a trip ends (the record's place);
//   - how a person looks: height from age, a tone from an even palette, clothes, and a cane, wheelchair or stroller only where the
//     run's person data or the trip calls for it;
//   - the caps on live movers per quality level, and on a phone.
// No WebGL here, and no random numbers: everything follows from the record's own seed, so a mover looks the same every time.
(function (root) {
  // The run has no skin tone (race and ethnicity are not skin tone, and nothing here reads them). The palette is eight evenly spaced
  // tones, chosen by a hash of the person's id: every tone is equally likely, in every district and every household type.
  const SKIN = ['#f5d7c0', '#eac09a', '#d6a27a', '#c08857', '#a26a3f', '#85532f', '#6a3f24', '#4b2c1b'];
  const CLOTH = ['#b5483f', '#d98b4a', '#4f8f84', '#4b6f93', '#c9a74f', '#7d5a9a', '#d8d6cf', '#2b3d63', '#5f8650', '#8f4a4d', '#c76a4b', '#4a4d63'];
  const TROUSERS = ['#2f3542', '#3b4252', '#4a5568', '#6b5b4b', '#1d3557', '#5a5f6b', '#3a3226'];
  const CAR_COLORS = ['#e8e8e6', '#c4c7cb', '#2b2d31', '#1f3556', '#7a1f24', '#3b5b45', '#8a8d91', '#5a4a3a'];
  // body length, width, height (m) of the car kinds; the same seven-kind idea as the parked cars, three drawn here
  const CAR_KINDS = [{ n: 'sedan', l: 4.6, w: 1.8, h: 1.45 }, { n: 'compact', l: 3.9, w: 1.7, h: 1.45 }, { n: 'suv', l: 4.8, w: 1.9, h: 1.7 }, { n: 'pickup', l: 5.3, w: 1.95, h: 1.75 }, { n: 'van', l: 5.1, w: 1.95, h: 1.95 }];
  const DIS = ['none', 'ambulatory', 'multiple', 'self_care', 'independent_living', 'cognitive', 'hearing', 'vision'];
  const mix = (s, k) => { let h = (s ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
  // standing height by age (m): about the usual growth curve, then adult with a small spread, a little less after 75
  const AGE_H = [[0, 0.5], [1, 0.76], [3, 0.96], [6, 1.17], [10, 1.4], [14, 1.62], [17, 1.7]];
  function heightOf(age, seed) {
    if (age < 0) age = 30;
    if (age < 17) { for (let i = 1; i < AGE_H.length; i++) if (age <= AGE_H[i][0]) { const [a0, h0] = AGE_H[i - 1], [a1, h1] = AGE_H[i]; return h0 + ((h1 - h0) * (age - a0)) / (a1 - a0); } }
    const adult = 1.62 + (mix(seed, 5) % 1000) / 1000 * 0.2; // 1.62 to 1.82
    return adult * (age >= 75 ? 0.97 : 1);
  }
  // who, from the record: { age (-1 unknown), dis (index into DIS), baby, seed } and the mover kind (1 walker, 2 car, 3 van)
  function look(who, mk) {
    const seed = who.seed >>> 0, age = who.age;
    const o = { seed, mk, skin: mix(seed, 1) % SKIN.length, cloth: mix(seed, 2) % CLOTH.length, trousers: mix(seed, 3) % TROUSERS.length, car: mix(seed, 4) % CAR_COLORS.length, acc: '', h: heightOf(age, seed), speed: 1.4, age };
    if (mk === 1) {
      const dis = DIS[who.dis] || 'none';
      if (who.baby) { o.acc = 'stroller'; o.speed = 1.25; }
      // a mobility aid only for an ambulatory difficulty (serious difficulty walking): about one in four of them uses a wheelchair, the rest a
      // cane, fixed per person. "multiple" alone does not say walking is hard, so it draws no aid (review, Dec 7)
      else if (dis === 'ambulatory' && age >= 8 && mix(seed, 7) % 4 === 0) { o.acc = 'chair'; o.speed = 1.2; }
      else if (dis === 'ambulatory' && age >= 12) { o.acc = 'cane'; o.speed = 1.0; }
      else if (age >= 0 && age < 10) o.speed = 1.0;
      else if (age >= 75) o.speed = 1.1;
    } else {
      o.speed = 11; // about 25 mph on the plan's streets
      o.kind = mk === 3 ? 4 : (mix(seed, 6) % 100 < 45 ? 0 : mix(seed, 6) % 100 < 65 ? 1 : mix(seed, 6) % 100 < 85 ? 2 : mix(seed, 6) % 100 < 93 ? 3 : 4);
      if (mk === 3) o.car = 0; // paratransit vans are white
    }
    return o;
  }
  // the party a trip ends at: the place for the record (an organization in town), else another household's home; never the traveller's own home.
  function destParty(r) {
    const own = r._hh, ok = (p) => p && p !== own && !p.outside && p.id !== (own && own.id);
    for (const p of [r._to, r._from]) if (ok(p) && p.type === 'org') return p;
    for (const p of [r._to, r._from]) if (ok(p) && p.type === 'household') return p;
    return null;
  }
  // phone: a touch device with a small screen, the same test as the detail cache's byte budget (decision 3.21)
  function phone() { try { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900; } catch (e) { return false; } }
  // live movers at once: none on Light (a quiet street stays quiet), some on Balanced, more on High; fewer than half on a phone
  const CAPS = { full: { light: 30, balanced: 120, high: 240 }, fullPhone: { light: 20, balanced: 40, high: 80 }, mini: 90, miniPhone: 40 };
  const fullCap = (q) => (phone() ? CAPS.fullPhone : CAPS.full)[q] || 0;
  const miniCap = () => (phone() ? CAPS.miniPhone : CAPS.mini);
  // pick radius in screen px: generous, since a figure is a few px
  const pickRadius = (touch) => (touch ? 22 : 14);

  const API = { SKIN, CLOTH, TROUSERS, CAR_COLORS, CAR_KINDS, DIS, mix, heightOf, look, destParty, phone, CAPS, fullCap, miniCap, pickRadius, SPEED_CAR: 11, MAX_WALK_MIN: 200, MAX_CAR_MIN: 75, MARK_MIN: 10, CAM_H_MAX: 1500 };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MVMovers = API;
})(typeof window !== 'undefined' ? window : globalThis);
