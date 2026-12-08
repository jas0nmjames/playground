# M6 Refinements (ongoing)

## When

From 2026-11-21, in [#83](https://github.com/jas0nmjames/playground/pull/83), [#85](https://github.com/jas0nmjames/playground/pull/85), [#138](https://github.com/jas0nmjames/playground/pull/138) and [#139](https://github.com/jas0nmjames/playground/pull/139), the commits pushed straight to `development` on Nov 23, and the milestones and archive work of Nov 24. Still open. [GitHub milestone](https://github.com/jas0nmjames/playground/issues?q=milestone%3A%22Medianville+%C2%B7+M6+Refinements%22). No release yet.

## What I asked for

- To add: Jason's list of adjustments for the polish pass and the design critique behind the Nov 23 changes, copied word for word into `prompts/`.
- [The public sharing pass](prompts/public-sharing-pass.md) (Nov 25): a shorter intro, the features explained in the project README with GIFs and "Try it" links, a site that describes only work done to date, and Jason's words on why he made it.

## What came back

![The latest viewer at 12:30 p.m.: the miniature in midday sun, small crimson failure flags, the day control in the header and Sound in the city's corner](v3-miniature.jpg)

The screenshots in this folder are the ones the [project README](../../README.md) showed from Nov 23 to Nov 25: [Map](v3-map.jpg), [systems lens](systems-lens.jpg), [explorer](explorer.jpg), [intro](intro-desktop.jpg) and [intro on a phone](intro-phone.jpg), as retaken on Nov 23. Since the public sharing pass the README shows seven GIFs in [`readme-media/`](../../readme-media/) instead, retaken by `tools/capture_readme_gifs.mjs`.

The exploration prototypes made in the Claude app on Nov 26 (H4 realism, the D2 one-to-one district, the city plan and the era kits) are in [`labs/`](../../labs/), with a [README](../../labs/README.md) that says what each is. They aren't part of the viewer.

## Running log

| Date | Where | What |
|---|---|---|
| 2026-11-21 | [#83](https://github.com/jas0nmjames/playground/pull/83) | The viewer falls back to the Map when WebGL can't start |
| 2026-11-22 | [#85](https://github.com/jas0nmjames/playground/pull/85) | Polish pass: Live by default, the new title and subtitle, "Sample day", turning while paused; the map sheet restyled; the compact header and phone layout |
| 2026-11-23 | [`63c8731`](https://github.com/jas0nmjames/playground/commit/63c8731), [`384a19f`](https://github.com/jas0nmjames/playground/commit/384a19f) | Miniature: lighter frames on big windows and slower GPUs; the horizontal stripes on the ground fixed |
| 2026-11-23 | [`46851e2`](https://github.com/jas0nmjames/playground/commit/46851e2) | Failure flags that come down, end marks that linger, crimson failures, an Activity feed that holds still |
| 2026-11-23 | [`9ccbd7a`](https://github.com/jas0nmjames/playground/commit/9ccbd7a), [`a49d14c`](https://github.com/jas0nmjames/playground/commit/a49d14c) | A Key button for the legend on phones; one day control; Sound on the city; smaller fixes |
| 2026-11-23 | [`d08935d`](https://github.com/jas0nmjames/playground/commit/d08935d), [`175551d`](https://github.com/jas0nmjames/playground/commit/175551d), [`8275a2e`](https://github.com/jas0nmjames/playground/commit/8275a2e) | The README screenshots retaken; the explorer's header on one row, with labels hyphenated like the viewer |
| 2026-11-24 | This milestone's pull request | The milestones, the story and the archive; the first viewer taken off the live pages |
| 2026-11-25 | [#138](https://github.com/jas0nmjames/playground/pull/138) | A shorter intro; the README rewritten around the features, with seven GIFs and "Try it" links; `#record=` and `#household=` links in the viewer; the site and the agent files describe only work done to date; Jason's words in each milestone |
| 2026-11-25 | [#139](https://github.com/jas0nmjames/playground/pull/139) | The systems lens keeps its three columns on laptops: in the viewer at 1280 × 800 and 1366 × 768 all six layers are in view; the lens GIF lifts all six |
| 2026-11-26 | This pull request | The Miniature's fidelity pass, first part of look 4: walking legs, trees in the wind, softer contact shadows and cloud shadows |
| 2026-11-30 | This pull request | The four Medianville labs from the Claude app copied into [`labs/`](../../labs/): H4 realism, the D2 one-to-one district, the city plan and the era kits; noindexed and kept out of the menus |
| 2026-11-30 | This pull request | The era kits lab's Nov 30 pass: an evergreen season; Fox Hollow's owner changes, counted by the no-repeat rule (still 0 identical next door); the record language drawn over look 4 on Pelham, Larkin and Fox Hollow with a Records switch, sample records and failure flags; an accessibility check and a design critique by two subagents. [Notes](../../labs/era-kits/NOTES.md) |
| 2026-11-30 | This pull request | The [city plan spec](../../reference/medianville-city-plan-spec.md) (`spec-v1`) and its [JSON](../../reference/medianville-city-plan-spec.json): the city plan lab's geography with Ash River Park added where Pelham meets the river; the six districts with the v2 run's counts; 83 landmarks with organization ids or marked scenery; street names; all 88 lens circumstances placed; the Miniature's 24 × 18 district board; the address rules for wave 2; 24 conflicts between the sources and 6 open questions. Spec only: no code, data, lab or lens changed |
| 2026-12-01 | This pull request | Wave 2 of 6, the plan as data: [spec-v1.1](../../reference/medianville-city-plan-spec.md) with Jason's Nov 30 answers (an airfield, the county line, a real toll plaza, the spur bent through Larkin); the city plan lab's generator ported to [`tools/city_plan.mjs`](../../tools/city_plan.mjs), writing 38,177 buildings in 300 m chunks to `data/plan/v1/`; every household's address, every organization's site, the Miniature's representative buildings and a search index, drawn after the simulation with no randomness; block households pinned from the baseline day and housed on their blocks, with tag sidecars for the 19 days instead of new zips. [Format](../../reference/medianville-city-plan-data.md). Nothing drawn yet |
| 2026-12-02 | This pull request | Wave 3a, the Full scale city: the switch holds the Miniature and Full scale, and Full scale (loaded only on the first switch) draws the whole county from the plan, every household in its own home, with era-kit detail near the camera, look 4, quality levels, district tabs and place, district and neighborhood details. Each view has one map control opening the same full map sheet, redrawn from the plan with every record at its real address (decision 3.16); the 20 × 20 Map is gone and `view=map` opens the sheet over the Miniature. Public service is dash-dot with a triangle head, and a failure's × lands where the attempt stopped. Decisions [3.17 to 3.19](../decisions.md#317-two-cities-over-one-dataset); the design source is the [view architecture](../../reference/medianville-view-architecture.md) |
| 2026-12-02 | [#153](https://github.com/jas0nmjames/playground/pull/153) | Full scale: the sky follows the camera, the district tabs frame each district inside the detail range, Fox Hollow's owner changes and grown builder trees ([3.31](../decisions.md#331-full-scale-the-sky-follows-the-camera-districts-frame-inside-the-detail-range-the-miniature-fades-out), [3.32](../decisions.md#332-fox-hollow-owner-changes-and-grown-trees-on-balanced-and-high)) |
| 2026-12-03 | [#154](https://github.com/jas0nmjames/playground/pull/154) | The Miniature's board edge: v3's pale edge printed as the map sheet's margin, no table, no land past the board ([3.33](../decisions.md#333-the-miniature-ends-in-v3s-board-edge-printed-as-the-map-sheets-margin)) |
| 2026-12-07 | This pull request | Full scale fidelity, second pass: lettered shop and place signs and street-name blades from the plan's own names, the lab's seven car kinds (driveway cars follow each household's vehicles), half-full parking lots, window sills and muntins, porch forms and wings, and wires between poles ([3.36](../decisions.md#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires)) |
| 2026-12-07 | This pull request | Movers made from real trips ([3.37](../decisions.md#337-movers-are-records-in-motion-in-both-cities)): walkers, cars and paratransit vans only for records with a travel mode, routed along the plan's streets, tappable (the record opens, the camera follows for a few seconds), with ages, an even tone palette, and strollers, canes and wheelchairs only where the data calls for them; no filler traffic in either city; walking legs in Full scale; capped per quality level and on a phone |
| 2026-12-08 | [#170](https://github.com/jas0nmjames/playground/pull/170) | Wave 3v, A5 the valley city ([3.39](../decisions.md#339-a5-the-valley-city-is-the-layout-direction)): spec-v2 and plan-v2, with Jason's four decisions on the proposal ([3.40–3.43](../decisions.md#340-larkin-keeps-its-tract-east-of-downtown-and-gains-its-own-creek)): Brannock Run at Larkin's west end, county roads into the outer suburbs, the north community, the smallest lens rewordings; plan-v1 kept beside it with a building id map for old links ([5.9](../decisions.md#59-plan-versions-side-by-side-and-a-building-id-map)); [the prompt](prompts/wave3v-a5-spec-plan-v2.md) |

The Nov 23 commits went straight to `development`, so they can't be filed under a GitHub milestone; they're listed in its description. [`fae067f`](https://github.com/jas0nmjames/playground/commit/fae067f), pushed among them, is the playground's directory website, not Medianville. From here on, Medianville work goes through a pull request so it can be filed.

## What I decided, and roads not taken

- [3.9 End marks that linger, and failure flags that come down](../decisions.md#39-end-marks-that-linger-and-small-failure-flags-that-come-down), [3.10 Failure is crimson everywhere](../decisions.md#310-failure-is-crimson-everywhere), [3.11 The Activity feed holds still](../decisions.md#311-the-activity-feed-holds-still-while-you-use-it).
- The city's layout: [3.38 The three ring layout drawings are a no-go](../decisions.md#338-the-three-ring-layout-drawings-are-a-no-go), [3.39 A5, the valley city](../decisions.md#339-a5-the-valley-city-is-the-layout-direction), then [3.40](../decisions.md#340-larkin-keeps-its-tract-east-of-downtown-and-gains-its-own-creek) to [3.43](../decisions.md#343-the-smallest-lens-rewordings-the-new-land-needs) and [5.9](../decisions.md#59-plan-versions-side-by-side-and-a-building-id-map) for spec-v2 and plan-v2.
- [4.7 Layer colors in two lightness tiers](../decisions.md#47-layer-colors-in-two-lightness-tiers), still waiting for Jason's review.
- The polish pass, [7.1 to 7.11](../decisions.md#7-polish-pass-2026-11-22).
- The public sharing pass: [6.6 A shorter intro](../decisions.md#66-a-shorter-intro-with-a-one-line-credit), [6.7 Features explained in the README, with GIFs](../decisions.md#67-features-explained-in-the-readme-with-gifs) and [6.8 The site describes only work done to date](../decisions.md#68-the-site-describes-only-work-done-to-date). Not taken: a welcome wizard inside the viewer.

## Who did what

**Jason James:** the list of adjustments, the design critique, and the public sharing brief with its intro copy, README text and his own words for each milestone. **Claude:** made them in Claude Code, checking each in the browser at phone, tablet and desktop widths, retook the screenshots, and wrote the GIF script and took the GIFs.

## What it set up next

A city that's ready to be mined: [Next](../next-mining-for-projects/).
