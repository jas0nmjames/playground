# M8 progress

Resume from here: read this file, then [the brief](prompts/m8-realistic-city.md). Branches: `medianville-m8-miniature` (tracks 0, A, D), `medianville-m8-consistency` (C), `medianville-m8-light` (E). C and E branch from Track 0's commit, so the M8 README and its log exist whichever PR merges first.

## Done

| Step | Commit | Notes |
|---|---|---|
| Track 0: M8 README, brief saved, log rows moved from M6, 3.44 and 3.45, tables, task list, M8 in the milestone script | (this commit) | |

## In progress

- A1: wireframe posted in the chat; waiting for Jason (track A only).
- Tracks C and E: subagents started.

## Next

1. Jason's answer on A1, then A2 to A5 with one Sonnet builder.
2. Merge order planned: E, then C, then A (with D). E first if it changes lights the Miniature shares.
3. C5 on the new Miniature once A merges; C7 only if time allows; D last; review; checks.

## Decision numbers

Provisional ranges so parallel tracks don't collide: Track 0 3.44–3.45, E from 3.46, C from 3.50, A and D from 3.55. Renumber to close gaps before the PRs leave draft.

## Judgment calls

- C and E branch from Track 0's commit, not bare `development`, so their log rows have a README to go in.
- Started C and E right after Track 0 and before posting A1, since neither waits for A1.
- The PRs since #163 that went into M8's log: #165 (overnight research), #166, #167, #168, #169, #170; decisions 3.36 to 3.43 retagged from M6 to M8.
