# The story of Medianville

Medianville was dreamed as a question about which American town is most like America, built as one simulated day and a way to watch it, grounded in real evidence, refined into a city you can read through a systems lens, and given more time: a year of typed days and a month carried day to day. Milestones 1 through 5 took about a week, from November 16 to 22, 2026, with milestones 3, 4 and 5 running side by side. What's next is the reason for all of it: mining the city for small, practical projects that improve daily life at the margins.

Each milestone has a folder with its documents, screenshots and a README: when, what Jason wanted, what he asked for, what came back, what was decided and what was dropped, who did what, and what it set up. Every decision is in [the decision log](decisions.md), tagged with its milestone. How Jason directed the design, and what Jason noticed by using the city, are gathered in [Made by eye](made-by-eye.md). The frozen viewers are in [the archive](../archive/).

## Versions

Two axes ([decision 5.8](decisions.md#58-two-axes-viewer-versions-and-milestones)): viewer versions (v1, v3 to v9) name tags and archive folders; milestones (M1 to M9) are the plan and the story. The table maps one to the other. Data runs keep their own version numbers.

| Milestone | Shipped as | Viewer | Data run | Data plan phases |
|---|---|---|---|---|
| M1 One day | v1 | v1, the night map ([archived](../archive/m1-night-map/)) | v1: `halvern_2027-03-03.zip` | — |
| M2 Miniature and Map | v3 | v3 as first shipped ([archived](../archive/m2-miniature-and-map/)) | v1 | — |
| M3 Grounding in evidence | not released | — | v1, measured against evidence targets | 0, 1, 2 |
| M4 The refined city | v4 | v4, the refined city ([archived](../archive/v4-refined-city/)) | v1 renamed: `medianville_2027-03-03.zip` | 3b (rename) |
| M5 More time | v4 | v4, with the day menu | v2: 19 days and the March month | 3, 4, 5, "6"* |
| M6 Refinements | v4 and v5 | v4, then v5 with Full scale ([release](https://github.com/jas0nmjames/playground/releases/tag/viewer-v5)) | v2 | — |
| M7 Open to agents | v4 and v5 | v4 and v5, with Copy for AI | v2, with pages for agents | — |
| M8 The realistic city | v6 and v7 | v6, the realistic city ([archived](../archive/v6-realistic-city/)): the Miniature on A5, one city across every view, Full scale lit like the era kits lab; then v7 ([archived](../archive/v7-city-with-crowd/)), the same city with its crowd, the lens switch, help between households and the equity audit | v2, on plan-v2 | — |
| M9 Work, trust and community, and a city refined | v8 and v9 | v8, "Work, trust and community, and a city refined" ([archived](../archive/v8-work-trust-and-community/)): cars that drive and turn, the day's real walks, one set of movement rules, people and organizations in the city, and when trust breaks and who repairs it; then v9, "Street by street, season by season: people and their odds in finer detail" | v2, rebuilt for each release | — |

\* [#82](https://github.com/jas0nmjames/playground/pull/82), the systems lens's district tier, shipped as "phase 6" of v2. The [data update plan](03-grounding-in-evidence/medianville-data-update-plan.md#8-phases)'s own phase 6 (households from ACS microdata, a year at 10%) is still to come.

No viewer v2 shipped; the numbering skips it. v4 to v9 are dated 2026-11-26, 2026-12-03, 2026-12-09, 2026-12-17, 2026-12-26 and 2026-12-28; before the `viewer-v4` tag the latest viewer was untagged.

**Viewer builds.** Tags and archive folders are named for these; the milestones above are the plan and the story.

| Viewer | Commit | Shipped | What it is | Where |
|---|---|---|---|---|
| v1 | [`2379e72`](https://github.com/jas0nmjames/playground/commit/2379e72) ([#54](https://github.com/jas0nmjames/playground/pull/54)) | 2026-11-17 | The night map: the first day, drawn as lights on an abstract map | [Archive](../archive/m1-night-map/) · [`medianville-m1-one-day`](https://github.com/jas0nmjames/playground/releases/tag/medianville-m1-one-day) |
| v3 | [`9e0865e`](https://github.com/jas0nmjames/playground/commit/9e0865e) ([#57](https://github.com/jas0nmjames/playground/pull/57)) | 2026-11-17 | Miniature and Map as first shipped: two views of one small city | [Archive](../archive/m2-miniature-and-map/) · [`medianville-m2-miniature-and-map`](https://github.com/jas0nmjames/playground/releases/tag/medianville-m2-miniature-and-map) |
| v4 | [`5e6fab7`](https://github.com/jas0nmjames/playground/commit/5e6fab7) ([#143](https://github.com/jas0nmjames/playground/pull/143)) | 2026-11-26 | The refined city: the photographic Miniature that turns and tilts, the Map, sound, the systems lens, the explorer and the day menu; the last build before Full scale | [Archive](../archive/v4-refined-city/) · [`viewer-v4`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v4) |
| v5 | [`55b5d69`](https://github.com/jas0nmjames/playground/commit/55b5d69) ([#159](https://github.com/jas0nmjames/playground/pull/159)) | 2026-12-03 | Full scale, the map sheet, the board edge, the touch fix and the static phone map icon; latest until v6 | [Archive](../archive/v5-full-scale/) · [`viewer-v5`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v5) |
| v6 | [`79726fb`](https://github.com/jas0nmjames/playground/commit/79726fb) ([#176](https://github.com/jas0nmjames/playground/pull/176)) | 2026-12-09 | One city, A5, the valley city, in every view; the Miniature on a 24 × 18 board with labels and Flows; movers made from real trips; Full scale lit, with signs, lobed trees and seven car types, opening on High; latest until v7 | [Archive](../archive/v6-realistic-city/) · [`viewer-v6`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v6) |
| v7 | [`e8e3dca`](https://github.com/jas0nmjames/playground/commit/e8e3dca) ([#233](https://github.com/jas0nmjames/playground/pull/233)) | 2026-12-17 | The same city with its crowd: Full scale's background walkers (record walkers marked), glass towers lit pane by pane, the lens's What hurt / What helped / Both switch and its blocks on the Miniature, the lens stack on phones, the map sheet's A–X / 1–18 grid, help between households in the published days, and fixes for iPhone taps and two-finger drags; latest until v8 | [Archive](../archive/v7-city-with-crowd/) · [`viewer-v7`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v7) |
| v8 | [`adee68a`](https://github.com/jas0nmjames/playground/commit/adee68a) ([#293](https://github.com/jas0nmjames/playground/pull/293)) | 2026-12-26 | The same city, refined: cars that drive kerb to kerb and turn through their corners, the day's real walks home, to bus stops and from parked cars, one set of movement rules for both cities, Open country's fields and farmsteads, a way from a person or an organization to their day in the city, the lens's locator on the Miniature, a welcome card that follows one household and a 7:30 AM opening, a way from the Miniature to the same street in Full scale, deep side panels that close from any depth, the impact page, Find for transactions and people, the Externalities page, a feedback form, records of when trust breaks and who repairs it, more community help, a broader mix of jobs, and the 19 published days rebuilt for it; latest until v9 | [Archive](../archive/v8-work-trust-and-community/) · [`viewer-v8`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v8) |
| v9 | [`dba7d97`](https://github.com/jas0nmjames/playground/commit/dba7d97) ([#320](https://github.com/jas0nmjames/playground/pull/320)) | 2026-12-28 | The same city in finer detail: each day's own sun, season and weather, city and school buses, lights that follow the records, streets you can walk with a finger, neighborhoods from 1965 to 1990, the Systems lens beside the live city, itemized receipts, days compared side by side, and the 19 published days rebuilt with new households and with measured gaps by race and sex. **Latest.** It gets a frozen copy in the archive only if another version replaces it | [`viewer-v9`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v9) · [the viewer](../) |

## The milestones

- [M0 The idea](00-the-idea/), before 2026-11-16: transactions as jobs to be done, a synthetic city instead of a real one, the systems lens and the four clocks.
- [M1 One day](01-one-day/), Nov 16–17: the generator prompt, the simulator, the 201,753-record day, the 500 hand-written records and the first viewer, the night map.
- [M2 Miniature and Map](02-miniature-and-map/), Nov 17: three visual directions prototyped, Tabletop chosen, then v3: two views of one city.
- [M3 Grounding in evidence](03-grounding-in-evidence/), Nov 17–19 (the files reached the repo Nov 22): 69 sources of real evidence, the data update plan, the evidence targets and the downloaded datasets.
- [M4 The refined city](04-the-refined-city/), Nov 18–20: the systems lens, mapped blocks, the photographic miniature, sound, the data explorer, the repo reorganized, the intro and About page, and the rename to Medianville.
- [M5 More time](05-more-time/), Nov 20–21: v2's simulator changes, the typed-day year, the March 2027 month, close reading and publishing, and the lens's district tier.
- [M6 Refinements](06-refinements/), Nov 21 onward: polish, rendering fixes, the day control, Sound on the city, the explorer header, this story, and the public sharing pass (a shorter intro and the README's GIFs). Its README keeps a running log.
- [M7 Open to agents](07-open-to-agents/), Nov 24 onward: the site made readable by agents and LLMs. The first pass: `llms.txt`, Markdown pages for every run and district, a data dictionary, licenses for the data, and Copy for AI on a record.
- [M8 The realistic city](08-realistic-city/), Dec 3 onward: A5 and plan-v2 (moved from M6's log), then one city across every view on A5, the Miniature rebuilt on its 24 × 18 cells, and Full scale's light and trees matched to the era kits lab. It shipped as viewer v6 on Dec 9 ([release](https://github.com/jas0nmjames/playground/releases/tag/viewer-v6)), and as v7 on Dec 17 ([release](https://github.com/jas0nmjames/playground/releases/tag/viewer-v7)), the same city with its crowd, the lens switch and the data updates.
- [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), Dec 17 onward: cars that drive kerb to kerb, the day's real walks, one set of movement rules for both cities, people and organizations in the city, Open country, the lens's half on the Miniature, the impact page, Find for transactions and people, the Externalities page, trust records, more community help, a broader mix of jobs, and the published days rebuilt for the release. It shipped as viewer v8, and a second release, v9, adds each day's own sun, season and weather, city and school buses, lights that follow the records, streets you can walk with a finger, neighborhoods from 1965 to 1990, the Systems lens beside the live city, itemized receipts, days compared side by side, and the 19 published days rebuilt with new households and with measured gaps by race and sex.

## Next

The current plan, with its status table, is [the Medianville project plan](../reference/medianville-project-plan.md).

[Mining for projects](next-mining-for-projects/) hasn't started. It's the project's actual goal: rank the frictions across the year and the month, recheck the project leads the evidence report named against v2, and make the field visits, so that what the synthetic city suggests can be checked in real places.

## Where the documents were

Until 2026-11-24 the documents were in `reference/`. They kept their file names when they moved, so their history follows them. The frozen simulator in `sim/`, `sim/evidence_targets.csv` and the packing tools still name the old paths, because changing them would change the published zips and manifest.

| Was | Now |
|---|---|
| `reference/design-decisions.md` | [`decisions.md`](decisions.md) |
| `reference/seeing-the-margins.md` | [`00-the-idea/seeing-the-margins.md`](00-the-idea/seeing-the-margins.md) |
| `reference/synthetic-mid-america-city-design-v0.1.md` | [`00-the-idea/synthetic-mid-america-city-design-v0.1.md`](00-the-idea/synthetic-mid-america-city-design-v0.1.md) |
| `reference/medianville-transaction-generator-prompt.md` | [`01-one-day/medianville-transaction-generator-prompt.md`](01-one-day/medianville-transaction-generator-prompt.md) |
| `reference/medianville-build-approach.md` | [`01-one-day/medianville-build-approach.md`](01-one-day/medianville-build-approach.md) |
| `reference/medianville-2027-03-03-run-record.md` | [`01-one-day/medianville-2027-03-03-run-record.md`](01-one-day/medianville-2027-03-03-run-record.md) |
| `reference/medianville-data-update-plan.md` | [`03-grounding-in-evidence/medianville-data-update-plan.md`](03-grounding-in-evidence/medianville-data-update-plan.md) |
| `reference/medianville-systems-lens.md` | [`04-the-refined-city/medianville-systems-lens.md`](04-the-refined-city/medianville-systems-lens.md) |
| `reference/medianville-miniature-realism.md` | [`04-the-refined-city/medianville-miniature-realism.md`](04-the-refined-city/medianville-miniature-realism.md) |
| `reference/medianville-v2-run-record.md` | [`05-more-time/medianville-v2-run-record.md`](05-more-time/medianville-v2-run-record.md) |
| `reference/medianville-2027-03-month-run-record.md` | [`05-more-time/medianville-2027-03-month-run-record.md`](05-more-time/medianville-2027-03-month-run-record.md) |
| `reference/medianville-v2-close-reading.md` | [`05-more-time/medianville-v2-close-reading.md`](05-more-time/medianville-v2-close-reading.md) |
| `reference/medianville-v2-second-reader.md` | [`05-more-time/medianville-v2-second-reader.md`](05-more-time/medianville-v2-second-reader.md) |
| `reference/medianville-v2-handwritten-second-reader.md` | [`05-more-time/medianville-v2-handwritten-second-reader.md`](05-more-time/medianville-v2-handwritten-second-reader.md) |
