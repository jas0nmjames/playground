// ===== How a failure is marked: noticed, then settled (decision 3.111, Jason's pick of December 29) =====
// One set of rules for the Miniature, Full scale and the map sheet. A place's flag stands for a few seconds when something has just failed there,
// at most two at once however fast the day plays, and then folds into a small × at the same place. The flag stands again up close, where there is
// room for its count, while its place is open, and everywhere while Activity shows only failures. Every failure is still counted; none is dropped.
(() => {
  const NOTICE = 4, FOLD = 0.6, MOST = 2; // real seconds a new failure's flag stands, the last of them spent folding, and how many may at once
  const HOLD = 8, HOLD_SEC = 4, DOWN_SEC = 0.7, FADE = 2; // a place is marked for 8 simulated minutes after its latest failure (never under 4 real seconds); the last 2 fade
  const DAY = [0xc6, 0x3f, 0x5e], NIGHT = [0x96, 0x2e, 0x48], news = {};
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const F = (window.MVFail = {
    NOTICE, MOST, HOLD, news,
    held: (S, p) => S.t - p.last < HOLD || S.animNow - p.born < HOLD_SEC,
    // p.vis: 1 while a place is marked, falling to 0 as its mark goes, and 0 while Activity leaves failures out
    clock(S, p) {
      if (!S.filters.has('fail')) { p.vis = 0; p.downAt = -1e9; return; }
      if (F.held(S, p)) { p.downAt = null; p.vis = 1; return; }
      if (p.downAt == null) p.downAt = S.animNow;
      p.vis = S.rm ? 0 : clamp(1 - (S.animNow - p.downAt) / DOWN_SEC);
    },
    onlyFails: (S) => S.filters.size === 1 && S.filters.has('fail'),
    // which places have a flag up as news on this surface ('mini' or 'full'). A failure takes a free spot as it happens, if it is in view; otherwise it just lands as a mark
    tick(S, surface, pins, inView) {
      const N = news[surface] || (news[surface] = new Set());
      for (const k of [...N]) { const p = pins.get(k); if (!p || !(p.vis > 0) || S.animNow - p.born >= NOTICE) N.delete(k); }
      if (N.size < MOST) for (const [k, p] of pins) if (S.animNow - p.born < 0.4 && p.vis > 0 && !N.has(k) && inView(p)) { N.add(k); if (N.size >= MOST) break; }
    },
    // how much of its flag a place shows, 0 (only its ×) to 1. near: 0 far, 1 close enough to read the flag's count
    up(S, surface, p, near) {
      if (F.onlyFails(S) || S.selPin === p.key) return 1;
      const N = news[surface], a = S.animNow - p.born;
      return N && N.has(p.key) ? Math.max(near, S.rm ? 1 : clamp((NOTICE - a) / FOLD)) : near;
    },
    // how strong the place's × is, by simulated time, so at 100× or more it is gone in a blink like every other record's
    mark: (S, p) => (p.vis > 0 ? clamp((HOLD - (S.t - p.last)) / FADE) : 0),
    // the cloth: softer than the failure paths' own crimson, and darker once the lights are on (it is drawn unlit)
    cloth: (dark) => '#' + DAY.map((v, i) => Math.round(v + (NIGHT[i] - v) * clamp(dark)).toString(16).padStart(2, '0')).join(''),
    SIZE: 0.86,
  });
})();
