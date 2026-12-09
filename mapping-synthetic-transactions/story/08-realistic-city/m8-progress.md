# M8 progress

Resume from here: read this file, then [the brief](prompts/m8-realistic-city.md). Branches: `medianville-m8-miniature` (tracks 0, A, D), `medianville-m8-consistency` (C), `medianville-m8-light` (E). C and E branch from Track 0's commit, so the M8 README and its log exist whichever PR merges first.

## Done

| Step | Commit | Notes |
|---|---|---|
| Track 0: M8 README, brief saved, log rows moved from M6, 3.44 and 3.45, tables, task list, M8 in the milestone script | 143d017 | C and E branch from here |
| A1: wireframe posted ([a1-wireframe.md](a1-wireframe.md)); Jason chose 1B, 2A, 3A, 4A | 82854da, 316b17b | 316b17b removes worktree links that 82854da added by mistake |
| A2 data: `tools/miniature_board.py` writes `data/plan/v2/miniature.js`; tests in `sim/tests/test_miniature_board.py` | b1e3bce | 181 of 403 representatives moved off feature and main-street tiles within their cells |
| E: Full scale light and trees (3.46–3.48), PR #173 | 9901c8e | Miniature not affected; Light's vertices unchanged (golden recomputed from the old code) |
| C: map sheet on plan-v2, first frame on Courthouse Square, explorer labels, lens check, 20-day test (3.49–3.52), PR #172 | 1424b59 | E merged into C; one sun heading (E's `sunHeading`) |
| A2–A5 viewer: board on MV_BOARD, kits, collar A–X / 1–18, out of town on the collar, Flows, stands-for line, tilt-shift on; polish pass (water ribbons, towers, narrow streets, Courthouse Square, Key wording) | 6ba9b8a…da65dba | Sonnet builder in its own worktree |
| D1, D3: README and About on A5 | f839d57 | |
| C merged into A; A's decisions renumbered 3.55–3.58 → 3.53–3.56 | this commit | merge order #173 → #172 → #171 |
| Review (fresh subagent): 2 important (phantom households from place reps; toll plaza on a bend), district names, docs | c8d6636 | fixed; minor items listed in #171 |
| D2 stills (hero, Full scale, map sheet) retaken at noon on A5; GIFs captioned as the old town | c8d6636 | |
| C5: the new Miniature on the storm day, Jul 5 and Oct 15 (290 homes, no errors); a record selected on two days | (check only) | |
| D4: agent pages rebuilt (nothing changed); PRs #171–#173 in the milestone script | this commit | |
| Labels scale with the board (3.57), after Jason's 8 p.m. decision on the board edge and labels lab; edge unchanged | this commit | Inner suburbs not moved |

## In progress

Nothing. The run is finished: #173, #172 and #171 are ready for review, to be merged in that order. Viewer suite 19 of 19, pytest `--run-slow` 194 passed, check_links 0 broken.

## Next

1. Jason: check the previews (iPhone lists in each PR), merge #173, #172, #171 into development, run the milestone script, then promote as v6.
2. Next run: car movement; the review's minor items listed in #171; C7 (the lab); E's fidelity gaps.

## Decision numbers

Final: Track 0 3.44–3.45, E 3.46–3.48, C 3.49–3.52, A 3.53–3.56.

## Judgment calls

- C and E branch from Track 0's commit, not bare `development`, so their log rows have a README to go in.
- Started C and E right after Track 0 and before posting A1, since neither waits for A1.
- The PRs since #163 that went into M8's log: #165 (overnight research), #166, #167, #168, #169, #170; decisions 3.36 to 3.43 retagged from M6 to M8.
- 1B (features along the gaps between named cells) is done in the data tool as a cheapest-path router whose preferences are cell ids, so no tile coordinates are written by hand. Where cells abut, a feature takes a row or column of a cell, and the representatives there move to the emptiest lot of their own cell.
- Each town cell of 4 × 4 tiles or more gets a main street along its long axis, so Downtown, Dunmore, Ashford and the south communities have streets inside them.
- Stacked the PRs (E inside C, C inside A) so they merge in order without conflicts; C's decisions renumbered to follow E's, A's to follow C's.
- One sun-heading function for Full scale: E's `sunHeading`; C's `sunSafeHeading` stays only for its test.
