# Medianville impacts audit (I1)

Impacts plan step I1, Dec 16, 2026: what exists today for Medianville's carbon, water and energy notes, how they are worked out, and which work has no usage record yet. An inventory first; two of its fixes were then made at Jason's go-ahead (see the end).

Model / effort / fan-out: Claude Code on Opus 5.5, low effort; no subagents.

## Where the notes live

| Place | What it holds | Status |
|---|---|---|
| [`README.md`](../README.md#claude), section "Claude" | The project's table: 23 rows from Nov 16 to Dec 9, 2026, with a total of 34.380 kWh, 13.271 kg CO₂ and 17.190 L over the 16 rows that have figures. A prose paragraph per session above it, and a footnote with the method | Current, but stops at Dec 9 |
| [`README.md`](../README.md#the-people-who-labeled-the-data), "The people who labeled the data" | The labeler note (I2's answers, [#188](https://github.com/jas0nmjames/playground/pull/188)) | Current |
| [Root `README.md`](../../README.md), "Usage estimates across the playground" | One row per project. Medianville's row is still named "Transactions are Jobs to be Done" and reads 13 sessions counted, 27.450 kWh, 10.597 kg CO₂, 13.725 L | Stale: see the gaps below |
| [Root `README.md`](../../README.md), repo-level table | Directory and maintenance sessions; one Nov 17 row is the same day as Medianville's first Claude Code session but is a separate maintenance session | Current for its own scope |
| [`archive/m1-night-map/index.html`](../archive/m1-night-map/index.html), footer | "Claude Code work here ≈ 1.8 kWh, 0.70 kg CO₂, 0.91 L water", linking to the README's Claude section | Frozen with the first viewer; correct for its time. Leave as is |
| [About page](../about/index.html#credits), "Who made it" | Credits Jason and Claude; no energy figures | No impacts content |
| Progress files ([`reference/fidelity-3-progress.md`](fidelity-3-progress.md), [`story/06-refinements/wave3v-progress.md`](../story/06-refinements/wave3v-progress.md), [`story/08-realistic-city/m8-progress.md`](../story/08-realistic-city/m8-progress.md)) | Which model and effort ran each step, and where usage limits stopped builders | Model and effort only; no request counts |
| [`reference/medianville-view-architecture.md`](medianville-view-architecture.md) | The only reference file with a "Model / effort / fan-out" line, as the project plan asks of every run record | One of many |

The milestone READMEs in `story/` (00 to 08) list their pull requests but carry no usage figures.

## Method and sources

From the README footnote, the same across the playground:

- **Energy:** 18 Wh per model API request. The root README says "per prompt", the project README "per model API request"; they mean the same unit, but the wording differs.
- **Carbon:** 0.386 kg CO₂ per kWh. **Water:** 0.5 L per kWh.
- **Left out:** training the foundation models.
- **Request counts** come two ways. *Measured*: counted from the session transcript, deduplicated by message id, plus a few estimated for the last commit, PR and reply (Nov 17 passes, phases 5 and 6, the polish pass, M7, the public sharing pass, the lens on laptops, the intro, the rename, phase 4). *Estimated*: counted from the session's tool calls (the Nov 18 systems lens, the Nov 19 explorer, the sources review, the milestones pass).
- The footnote gives no source for the three factors (18 Wh, 0.386, 0.5). They are the playground's working assumptions.

Every countable row checks out: kWh × 0.386 and kWh × 0.5 match the carbon and water columns, and the rows sum to the stated total (1,910 requests at 18 Wh).

## Gaps

### Rows that say "not measured" or "not measurable"

| Row | Why it's blank |
|---|---|
| Nov 16, Claude app, Fable 5.2 (the first run) | Claude app sessions can't be counted from here |
| Nov 2026, Claude app (research, city design, first viewer, v3) | Same; model unknown |
| Nov 18–19, Claude Code cloud (v2 phases 0–2) | Recorded from commits, transcript not counted |
| Nov 19, Claude Code cloud (tagging records with the lens's blocks) | Same |
| Nov 19–20, Claude Code on the Mac (v2 phase 2 home downloads; phase 3) | Same |
| Dec 2, Claude Code cloud, Sonnet 5.5 (chapter-one release, [#151](https://github.com/jas0nmjames/playground/pull/151)) | Not measured |
| Dec 9, Claude Code cloud, Sonnet 5.5 (v6 docs pass, [#178](https://github.com/jas0nmjames/playground/pull/178)) | Not measured |

### Work with no row at all

Merged into `development` after Nov 25 and not in the table (one session often made several of these):

- **Nov 27 to Dec 3:** [#142](https://github.com/jas0nmjames/playground/pull/142) Miniature fidelity; [#144](https://github.com/jas0nmjames/playground/pull/144) the four labs; [#145](https://github.com/jas0nmjames/playground/pull/145) era kits lab; [#146](https://github.com/jas0nmjames/playground/pull/146) city plan spec; [#147](https://github.com/jas0nmjames/playground/pull/147) decision 5.6; [#148](https://github.com/jas0nmjames/playground/pull/148) wave 2; [#149](https://github.com/jas0nmjames/playground/pull/149) decision 3.16; [#150](https://github.com/jas0nmjames/playground/pull/150) wave 3a; [#152](https://github.com/jas0nmjames/playground/pull/152) chapter two; [#153](https://github.com/jas0nmjames/playground/pull/153) Full scale fidelity; [#154](https://github.com/jas0nmjames/playground/pull/154), [#155](https://github.com/jas0nmjames/playground/pull/155), [#157](https://github.com/jas0nmjames/playground/pull/157), [#158](https://github.com/jas0nmjames/playground/pull/158), [#161](https://github.com/jas0nmjames/playground/pull/161).
- **Dec 8 to 10:** [#165](https://github.com/jas0nmjames/playground/pull/165) overnight research; [#166](https://github.com/jas0nmjames/playground/pull/166) and [#167](https://github.com/jas0nmjames/playground/pull/167) Full scale session 2 and movers; [#168](https://github.com/jas0nmjames/playground/pull/168), [#169](https://github.com/jas0nmjames/playground/pull/169) layout; [#170](https://github.com/jas0nmjames/playground/pull/170) wave 3v (A5; Opus max-effort review); [#171](https://github.com/jas0nmjames/playground/pull/171)–[#175](https://github.com/jas0nmjames/playground/pull/175) M8 tracks; [#179](https://github.com/jas0nmjames/playground/pull/179) v6 GIFs; [#182](https://github.com/jas0nmjames/playground/pull/182) subdomains; [#185](https://github.com/jas0nmjames/playground/pull/185) social video.
- **Dec 15 to 16:** [#187](https://github.com/jas0nmjames/playground/pull/187) help audit; [#188](https://github.com/jas0nmjames/playground/pull/188) labeler note; [#189](https://github.com/jas0nmjames/playground/pull/189) sweep; [#190](https://github.com/jas0nmjames/playground/pull/190)–[#195](https://github.com/jas0nmjames/playground/pull/195) fidelity 3 (an overnight run, two Sonnet builders, two usage-limit stops); [#196](https://github.com/jas0nmjames/playground/pull/196) pass E; [#197](https://github.com/jas0nmjames/playground/pull/197) help jobs design; [#198](https://github.com/jas0nmjames/playground/pull/198) street lighting; [#199](https://github.com/jas0nmjames/playground/pull/199) project plan; [#207](https://github.com/jas0nmjames/playground/pull/207) explorer to viewer; and this audit.
- **Claude app work after Nov 19:** the labs (era kits, H4 realism, H6), research pass E and the plan itself were made in the claude.ai project. None has a row.

### Inconsistencies

1. The root README's Medianville row (13 sessions, 27.450 kWh) is behind the project's own table (16 countable rows, 34.380 kWh), so the playground total (43.056 kWh) is about 6.9 kWh low. Its project name is also the old one.
2. "Per prompt" in the root footnote against "per model API request" in the project's.
3. The plan asks every run record to carry a "Model / effort / fan-out" line; one reference file does.

## What a fix would take (for Jason to decide)

- **Bring the table up to date.** Sessions run in Claude Code on the web keep transcripts that could be counted, as earlier rows were; sessions in the claude.ai app and Claude Code projects can't be counted from the repo. Choose between measuring what can be measured, estimating the rest from PR and commit counts, or adding rows that say "not measured" so the gap is visible.
- **Sync the root row** with the project table (and rename it to Medianville).
- **Agree one wording** for the 18 Wh unit.
- **Going forward:** each session adds its own row in the same PR, as the plan's status rule does for the plan.

## Done after the audit (Jason, Dec 16)

- The project README's table gains a "not measured" row for each session after Nov 25, grouped by pull request with the models from their commits, and one for the Claude app work. Countable totals are unchanged.
- The root README's row is renamed Medianville and synced to the project table (16 counted, 34.380 kWh), so the playground total is now 49.986 kWh, 19.313 kg CO₂ and 33.633 L.
- Left for later: the "per prompt" wording, the Model / effort / fan-out lines, and measuring past sessions.
