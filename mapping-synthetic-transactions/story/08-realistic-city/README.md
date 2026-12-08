# M8 The realistic city (working title, ongoing)

## When

From 2026-12-03, the day viewer v5 reached `main` ([#163](https://github.com/jas0nmjames/playground/pull/163)). The work since then on `development` ([#165](https://github.com/jas0nmjames/playground/pull/165) to [#170](https://github.com/jas0nmjames/playground/pull/170)) moved here from [M6's running log](../06-refinements/README.md#running-log) on 2026-12-08, when the milestone began. Shipped as: v6, planned. [GitHub milestone](https://github.com/jas0nmjames/playground/issues?q=milestone%3A%22Medianville+%C2%B7+M8+The+realistic+city%22), once Jason runs `tools/github_milestones.sh`. No release yet.

## What I wanted

TODO(Jason)

## What I asked for

- [The M8 brief](prompts/m8-realistic-city.md) (Dec 8, revised 1:50 p.m. ET), copied word for word: the Map, the Miniature, Full scale, the systems lens, Data, every day in the day menu and the docs describe the same A5 city; Full scale's light and trees match the era kits lab; and the milestone is ready to ship as viewer v6. Five tracks: the milestone itself (0), the Miniature rebuilt on A5 (A), one city across the other views (C), the docs (D), and Full scale's light and trees (E).
- Before that: the briefs for wave 3v ([prompt](../06-refinements/prompts/wave3v-a5-spec-plan-v2.md)) and the work listed in the log below.
- Car movement (turns, cars that start at the kerb or fade in, spacing, the Miniature's turning) is a known issue, [noted after wave 3v](../06-refinements/known-issues-movers.md), and is left for the next run on purpose.

## What came back

So far: the work in the log. Progress on the M8 tracks is kept in [m8-progress.md](m8-progress.md).

## Running log

| Date | Where | What |
|---|---|---|
| 2026-12-07 | [#165](https://github.com/jas0nmjames/playground/pull/165) | Overnight research: the [coverage audits](../../reference/medianville-coverage-audits.md), the [name check](../../reference/medianville-name-check.md) and three [ring layout options](../../reference/medianville-ring-layout-options.md) for [3.20](../decisions.md#320-a-ring-layout-for-the-city-in-a-later-plan-version) |
| 2026-12-07 | [#166](https://github.com/jas0nmjames/playground/pull/166) | Full scale fidelity, second pass: lettered shop and place signs and street-name blades from the plan's own names, the lab's seven car kinds (driveway cars follow each household's vehicles), half-full parking lots, window sills and muntins, porch forms and wings, and wires between poles ([3.36](../decisions.md#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires)) |
| 2026-12-07 | [#167](https://github.com/jas0nmjames/playground/pull/167) | Movers made from real trips ([3.37](../decisions.md#337-movers-are-records-in-motion-in-both-cities)): walkers, cars and paratransit vans only for records with a travel mode, routed along the plan's streets, tappable (the record opens, the camera follows for a few seconds), with ages, an even tone palette, and strollers, canes and wheelchairs only where the data calls for them; no filler traffic in either city; walking legs in Full scale; capped per quality level and on a phone |
| 2026-12-07 | [#168](https://github.com/jas0nmjames/playground/pull/168) | The three ring layouts are a no-go ([3.38](../decisions.md#338-the-three-ring-layout-drawings-are-a-no-go)); layout exploration continues |
| 2026-12-08 | [#169](https://github.com/jas0nmjames/playground/pull/169) | Five rounds of layout drawings; A5, the valley city, is the direction ([3.39](../decisions.md#339-a5-the-valley-city-is-the-layout-direction)) |
| 2026-12-08 | [#170](https://github.com/jas0nmjames/playground/pull/170) | Wave 3v, A5 the valley city ([3.39](../decisions.md#339-a5-the-valley-city-is-the-layout-direction)): spec-v2 and plan-v2, with Jason's four decisions on the proposal ([3.40–3.43](../decisions.md#340-larkin-keeps-its-tract-east-of-downtown-and-gains-its-own-creek)): Brannock Run at Larkin's west end, county roads into the outer suburbs, the north community, the smallest lens rewordings; plan-v1 kept beside it with a building id map for old links ([5.9](../decisions.md#59-plan-versions-side-by-side-and-a-building-id-map)); [the prompt](../06-refinements/prompts/wave3v-a5-spec-plan-v2.md) |
| 2026-12-08 | [`143d017`](https://github.com/jas0nmjames/playground/commit/143d017) | M8 begins: this README, the brief, the log rows since v5 moved here from M6, M8 in the story, the README's tables and the task list; one city before smooth motion ([3.44](../decisions.md#344-one-city-across-every-view-before-smooth-car-motion)) and the lens sharing the Miniature's grid as the direction ([3.45](../decisions.md#345-the-systems-lens-and-the-miniature-share-one-grid)) |
| 2026-12-08 | [#173](https://github.com/jas0nmjames/playground/pull/173) | Track E, light and trees: Full scale lit like the era kits lab (sky light, hemisphere, exposure and grade, on every quality level; [3.46](../decisions.md#346-full-scale-takes-the-era-kits-labs-light)), cameras that keep the sun behind or beside them, `FullView.sunHeading` ([3.47](../decisions.md#347-cameras-keep-the-sun-behind-or-beside-them)), the lab's lobed trees on Balanced and High ([3.48](../decisions.md#348-full-scales-yard-trees-are-the-labs-lobed-trees-on-balanced-and-high)), and the list of gaps that remain |
| 2026-12-08 | [#172](https://github.com/jas0nmjames/playground/pull/172) | Track C, one city across the views: the map sheet on plan-v2's names and labels ([3.49](../decisions.md#349-the-map-sheets-names-and-labels-come-from-plan-v2)), Full scale's first frame on Courthouse Square ([3.50](../decisions.md#350-full-scales-first-frame-looks-at-courthouse-square-from-low-and-oblique)), the explorer's Didn't work explained ([3.51](../decisions.md#351-the-explorers-didnt-work-says-what-it-counts)), the lens checked ([3.52](../decisions.md#352-the-lens-needs-no-further-rewording-on-plan-v2)), every day opens on the map and Full scale |

## What I decided, and roads not taken

- Full scale and movers: [3.36 Full scale fidelity, second pass](../decisions.md#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires) and [3.37 Movers are records in motion, in both cities](../decisions.md#337-movers-are-records-in-motion-in-both-cities).
- The city's layout: [3.38 The three ring layout drawings are a no-go](../decisions.md#338-the-three-ring-layout-drawings-are-a-no-go), [3.39 A5, the valley city](../decisions.md#339-a5-the-valley-city-is-the-layout-direction), then [3.40](../decisions.md#340-larkin-keeps-its-tract-east-of-downtown-and-gains-its-own-creek), [3.41](../decisions.md#341-county-roads-may-reach-the-outer-suburbs-toll-free), [3.42](../decisions.md#342-sycamore-ridge-and-willow-bend-move-to-the-north-community) and [3.43](../decisions.md#343-the-smallest-lens-rewordings-the-new-land-needs), with [5.9 Plan versions side by side](../decisions.md#59-plan-versions-side-by-side-and-a-building-id-map), for spec-v2 and plan-v2.
- The Dec 8 noon change: [3.44 One city across every view before smooth car motion](../decisions.md#344-one-city-across-every-view-before-smooth-car-motion) (not taken: fixing the cars' turning first), and [3.45 The systems lens and the Miniature share one grid](../decisions.md#345-the-systems-lens-and-the-miniature-share-one-grid), as the direction (not taken now: drawing lens blocks on the Miniature's cells, which is a lab after M8).

## Who did what

**Jason James:** A5 and its four decisions, the checks of each preview, and the M8 brief. **Claude:** in Claude Code, the overnight research, the layout drawings, wave 3v, fidelity 2 and movers; for M8, one Opus session that plans the tracks, designs the Miniature's layout and integrates, with Sonnet builders for the Miniature, the views and the light in their own worktrees. Details are in each pull request.

## What it set up next

Not M8, the next run: car movement (turns, kerb starts and fades, spacing, the Miniature's turning), the board edge's level 3, the A–T / 1–20 grid on the map sheet, the README GIFs that can't be recorded headless, and a fidelity session from track E's list of gaps (Downtown's buildings first). After that, a lab for the systems lens's blocks drawn on the Miniature's cells ([3.45](../decisions.md#345-the-systems-lens-and-the-miniature-share-one-grid)).
