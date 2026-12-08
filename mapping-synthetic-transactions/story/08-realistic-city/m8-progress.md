# M8 progress

Resume from here: read this file, then [the brief](prompts/m8-realistic-city.md). Branches: `medianville-m8-miniature` (tracks 0, A, D), `medianville-m8-consistency` (C), `medianville-m8-light` (E). C and E branch from Track 0's commit, so the M8 README and its log exist whichever PR merges first.

## Done

| Step | Commit | Notes |
|---|---|---|
| Track 0: M8 README, brief saved, log rows moved from M6, 3.44 and 3.45, tables, task list, M8 in the milestone script | 143d017 | C and E branch from here |
| A1: wireframe posted ([a1-wireframe.md](a1-wireframe.md)); Jason chose 1B, 2A, 3A, 4A | 82854da, 316b17b | 316b17b removes worktree links that 82854da added by mistake |
| A2 data: `tools/miniature_board.py` writes `data/plan/v2/miniature.js`; tests in `sim/tests/test_miniature_board.py` | b1e3bce | 181 of 403 representatives moved off feature and main-street tiles within their cells |

## In progress

- A2 to A5, viewer side: one Sonnet builder in its own worktree, on `medianville-m8-miniature`, against the MV_BOARD contract.
- Tracks C and E: subagents running (drafts expected by about 4:30 p.m. ET).

## Next

1. Integrate the builder's A2 to A5; screenshots before and after.
2. Merge order planned: E, then C, then A (with D). E first if it changes lights the Miniature shares.
3. C5 on the new Miniature once A merges; C7 only if time allows; D last; review; checks.

## Decision numbers

Provisional ranges so parallel tracks don't collide: Track 0 3.44–3.45, E from 3.46, C from 3.50, A and D from 3.55. Renumber to close gaps before the PRs leave draft.

## Judgment calls

- C and E branch from Track 0's commit, not bare `development`, so their log rows have a README to go in.
- Started C and E right after Track 0 and before posting A1, since neither waits for A1.
- The PRs since #163 that went into M8's log: #165 (overnight research), #166, #167, #168, #169, #170; decisions 3.36 to 3.43 retagged from M6 to M8.
- 1B (features along the gaps between named cells) is done in the data tool as a cheapest-path router whose preferences are cell ids, so no tile coordinates are written by hand. Where cells abut, a feature takes a row or column of a cell, and the representatives there move to the emptiest lot of their own cell.
- Each town cell of 4 × 4 tiles or more gets a main street along its long axis, so Downtown, Dunmore, Ashford and the south communities have streets inside them.
