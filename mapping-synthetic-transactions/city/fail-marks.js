// ===== How a failure is marked: noticed, then settled (decision 3.111, Jason's picks of December 29) =====
// One set of rules for the Miniature, Full scale and the map sheet. A place's flag stands at full size for a few seconds when something has just
// failed there, at most two at once however fast the day plays, and then draws in to a small flag at the same place, more failures there or not. It is full size again up
// close, where there is room for its count, while its place is open, and everywhere while Activity shows only failures. Every failure is still
// counted; none is dropped.
(() => {
  const NOTICE = 4, FOLD = 0.6, MOST = 2, REST = 2; // real seconds a new failure's flag stands at full size, the last of them spent drawing in, how many may at once, and how long a flag that has drawn in stays small whatever fails there
  const FULL = 0.86, SMALL = { mini: 0.62, full: 0.5 }; // the two sizes, next to the flag of decision 3.9
  const HOLD = 8, HOLD_SEC = 4, DOWN_SEC = 0.7; // a place is marked for 8 simulated minutes after its latest failure (never under 4 real seconds)
  const STAYS = { mini: 3, full: HOLD, sheet: HOLD }, FADE = { mini: 0.5, full: 2, sheet: 2 }; // simulated minutes a small flag stays, and the last of them it spends going. The Miniature's 154 places fill up sooner than Full scale's 1,736 buildings, so there it goes with the other records' marks
  const DAY = [0xc6, 0x3f, 0x5e], NIGHT = [0x96, 0x2e, 0x48], news = {};
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const F = (window.MVFail = {
    NOTICE, MOST, HOLD, news,
    held: (S, p) => S.t - p.last < HOLD || S.animNow - p.born < HOLD_SEC,
    // p.vis: 1 while a place is marked, falling to 0 as its mark goes, and 0 while Activity leaves failures out
    clock(S, p) {
      if (!S.filters.has('fail')) { p.vis = 0; p.downAt = -1e9; return; }
      if (F.held(S, p) || S.selPin === p.key) { p.downAt = null; p.vis = 1; return; } // a place whose details are open keeps its flag, however long ago it was
      if (p.downAt == null) p.downAt = S.animNow;
      p.vis = S.rm ? 0 : clamp(1 - (S.animNow - p.downAt) / DOWN_SEC);
    },
    onlyFails: (S) => S.filters.size === 1 && S.filters.has('fail'),
    // which places have a flag up as news on this surface ('mini', 'full' or 'sheet'), and since when. A failure takes a free spot as it happens, if it is in
    // view; otherwise its flag starts small. At 100× or more a bank or a school fails every second or so: its flag settles all the same, and the
    // next spot goes to the place that has gone longest without one
    tick(S, surface, pins, inView) {
      const N = news[surface] || (news[surface] = new Map()), now = S.animNow;
      for (const [k, since] of N) { const p = pins.get(k); if (!p || !(p.vis > 0)) N.delete(k); else if (now - since >= NOTICE || now - p.born >= NOTICE) { N.delete(k); p.newsTo = now; } }
      if (N.size >= MOST) return;
      const next = []; for (const [k, p] of pins) if (now - p.born < 0.4 && p.vis > 0 && !N.has(k) && !(now - p.newsTo < REST) && inView(p)) next.push(p);
      next.sort((a, b) => (a.newsTo || -1) - (b.newsTo || -1)); for (const p of next.slice(0, MOST - N.size)) N.set(p.key, now);
    },
    // from its small flag, 0, to its full one, 1. near: 0 far, 1 close enough to read the flag's count
    up(S, surface, p, near) {
      if (F.onlyFails(S) || S.selPin === p.key) return 1;
      const since = news[surface] && news[surface].get(p.key);
      return since !== undefined ? Math.max(near, S.rm ? 1 : clamp((NOTICE - S.animNow + since) / FOLD)) : near;
    },
    // how strong a small flag is, by simulated time, so at 100× or more it is gone in a blink like every other record's mark
    mark: (S, surface, p) => (p.vis > 0 ? clamp((STAYS[surface] - (S.t - p.last)) / FADE[surface]) : 0),
    // a flag's size, for a surface that draws its small flags in as they go rather than fading them
    size(S, surface, p, near) { if (!(p.vis > 0)) return 0; const u = F.up(S, surface, p, near); return FULL * u + SMALL[surface] * (1 - u) * F.mark(S, surface, p); },
    // the cloth: softer than the failure paths' own crimson, and darker once the lights are on (it is drawn unlit)
    cloth: (dark) => '#' + DAY.map((v, i) => Math.round(v + (NIGHT[i] - v) * clamp(dark)).toString(16).padStart(2, '0')).join(''),
    FULL, SMALL,
  });
})();
