---
status: done
---
# Fidelity 3: progress

The overnight run that brings each Full scale district up to its era kit in `labs/era-kits/`. Resume from the first unchecked step.

Branches: Downtown on `claude/inspiring-darwin-246y5h`; each later district on `claude/fidelity-3-<district>`, branched from the Downtown branch (stacked: merge Downtown first). PRs go into `development`, never `main`, never merged by Claude.

## Steps

- [x] 0. Check that the Downtown tab frames Courthouse Square: **it did not.** It aimed at the courthouse, but at every hour the sun rule picked heading 0 (camera due south), and the 64 m tower D1-000751, 79 m south of the courthouse, stood on the sight line and hid it (1440 and 390). Fixed in the Downtown PR: `clearHeading` in `city/fs-frame.js` turns to the sun-allowed heading the plan's buildings hide least (noon: −25°, blockage 33.6 m → 0); `frame.test.cjs` asserts it at 8, 12 and 16 h.
- [x] 1. Scope: matched screenshots (lab and Full scale, noon and dusk, low and mid) and `fidelity-3-scope.md`. Order after Downtown: Open country, Outer suburbs, Satellite city, Rural town, Inner suburbs. (Rural town dusk and Open country Full scale retakes added when they finish.)
- [x] 2a. Downtown build, checks, PR: https://github.com/jas0nmjames/playground/pull/190
- [x] 2b+. Other districts: #191 Open country, #192 Outer suburbs, #193 Satellite city, #194 Rural town, #195 Inner suburbs
- [x] Morning report

## Log

- Step 0 done: before shots `screenshots/fidelity-3/downtown-tab-before-noon-{1440,390}.png`. Capture tool `tools/capture_fidelity.cjs` (scope | check | tab).
- Scaffold committed: `city/fs-era.js` and one `city/fs-era-<kit>.js` per kit (building, chunk, signs hooks; Balanced and High only).
- Downtown build: subagent in worktree `/home/user/wt-downtown`, branch `claude/fidelity-3-downtown-build` (merged into the Downtown branch when it passes). Briefs in the scratchpad (`briefs/`).
- Scope captures: lab done (36 shots); Full scale D1 to D5 noon done; D5 dusk and D6 retake running.
- Scope written: `reference/fidelity-3-scope.md`.
- Open country build: subagent in worktree `/home/user/wt-country`, branch `claude/fidelity-3-open-country` (from the Downtown branch at the scope commit). Brief `briefs/country.md`.
- 05:10 to 07:20 UTC: both builders stopped on a usage limit and the worker restarted (captures died). Capture tool made resumable (323b9b1); both builders resumed 07:25. Briefs for Outer suburbs and Satellite city written (`briefs/fox.md`, `briefs/ashford.md`).
- Open country build reported (branch `claude/fidelity-3-open-country`, 67cd201): farmsteads, barns, silos, windbreaks, fence and pole lines, field edges, lanes and mailboxes, yard lights. Lead review: farmstead before/after at AT=-8140,65 (capture tool `AT=`) running. Merge note: Downtown and Open country both add an `export { … }` line at the end of fs-kits.js; combine into one.
- Outer suburbs build started: worktree `/home/user/wt-fox`, branch `claude/fidelity-3-outer-suburbs`.
- Downtown build reported (branch `claude/fidelity-3-downtown-build`, 5c20e7e): skins (brick, painted, stone), tops (bracketed cornice, corbelled and stepped parapets, stripped), storefronts, awnings, blank sign boards, house numbers (new `num` atlas), landmark names on parapets, the plan's ghost sign, street trees, acorn lamps, meters, benches, curb cars, fire escapes and extensions, rowhouse back yards, dusk windows (uFid, Balanced and High). Lead review: looks right; asked for a byte trim (street trees 0.71 MB and curb cars 0.67 MB per chunk). Remaining: the big lawns inside rowhouse blocks are the plan's lot ground (Light), still visible.
- Downtown PR #190 opened (head: this branch). Viewer suite: frame.test (fixed wait) and fidelity2-browser (spot by the river) fixed and re-run green.
- Open country: merged with Downtown, decision 3.61, screenshots; full viewer suite running before its PR.
- Outer suburbs reported (8981669): skins, brick fronts, garage doors, entries, beds, mailboxes, street lights, lab condition mix. Stacked on Open country; decision 3.62; quick tests green; full suite next.
- Satellite city build started: worktree `/home/user/wt-ashford`, branch `claude/fidelity-3-satellite-city`.
- Open country PR #191 opened (stacked on #190); full viewer suite green (26 of 26).
- Rural town build started: worktree `/home/user/wt-dunmore`, branch `claude/fidelity-3-rural-town`, from the Outer suburbs branch. Brief `briefs/dunmore.md`.
- Outer suburbs PR #192 opened (stacked on #191); viewer suite 25 of 25. PR bodies of #190 and #191 corrected for test-file counts (21 of 23, then fixes; 24 of 24).
- 11:00 to 13:10 UTC: both builders stopped on a usage limit again; resumed 13:15.
- Satellite city reported (02d44bb): porches, owner colours, fences, clotheslines, details, porch lights; shared roof wear and tarps (`city/fs-roof.js`). Lab checked (no errors). Decision 3.63; full viewer suite running before its PR.
- Inner suburbs build started: worktree `/home/user/wt-larkin`, branch `claude/fidelity-3-inner-suburbs`, from Satellite city. Brief `briefs/larkin.md`.
- Satellite city PR opened; viewer suite 26 of 26.
- Rural town reported and trimmed to +0.49 MB on its densest chunk; decision 3.64; viewer suite 27 of 27; screenshots added. PR #194 opened (stacked on #193).
- First `pytest sim/tests --run-slow` run died at about 75% when the worker restarted (one F seen at 37%); re-run started with `-rf` to name it.
- Inner suburbs reported (2521783): garages, fences and hedges, forms, skins, back yards, avenue trees. +609 KB on chunk 5_8; builder asked to trim under 0.5 MB and re-run the kit tests. Then: merge Rural town in, decision 3.65, screenshots, full suite, PR.
- Inner suburbs trimmed to +499 KB (1c8ff17); Rural town merged in (stack); kit tests green; decision 3.65 and features sentence (links 1289, 0 broken). Full viewer suite and after shots running before its PR.
- `pytest sim/tests --run-slow` (193 passed, 1 failed): `test_agent_pages`. The features sentences changed the About page without rebuilding the agent pages, and six sentences would push `agents/about.md` over its 32,000-character limit. Fix: one short era-kit sentence (districts separated by semicolons, one link to 3.60), agent pages rebuilt, development merged into Downtown and cascaded up the stack; the test passes on Downtown to Rural town. Inner suburbs after its suite.
- Inner suburbs: viewer suite 28 of 28, screenshots, Rural town merged; agent page 31,903 characters. PR #195 opened. Final `pytest sim/tests --run-slow` running on its branch; then the morning report.
- Final `pytest sim/tests --run-slow` on #195's branch: 194 passed. Morning report given.
