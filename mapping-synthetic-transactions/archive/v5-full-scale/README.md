# Full scale, as it stood before the realistic city (v5)

v5 of the viewer: the Miniature and Full scale over one dataset, the map sheet, the board edge and the touch fix. It was the latest viewer from 2026-12-03 ([pull request #159](https://github.com/jas0nmjames/playground/pull/159), commit `55b5d69`) to 2026-12-09, when [v6](../../story/08-realistic-city/) replaced it. It is the build milestone M6 produced, drawn on the first city plan (plan-v1).

**Open it:** [archive/v5-full-scale/](https://jas0nmjames.github.io/playground/mapping-synthetic-transactions/archive/v5-full-scale/). The old address, `v5/`, redirects here. It is the `viewer-v5` release: [github.com/jas0nmjames/playground/releases/tag/viewer-v5](https://github.com/jas0nmjames/playground/releases/tag/viewer-v5). The [latest viewer](https://jas0nmjames.github.io/playground/mapping-synthetic-transactions/) replaced it with the A5 valley city in every view; the [story](../../story/) tells how.

**Frozen as shipped.** Taken from the tag, with `index.html`, `real-day.js`, `runs.js`, `sound.js`, `city/`, `systems-lens/` and `explorer/` as they were. Only relative paths changed (`../../fflate.js`, `../../data/...`, `../../about/`, `../../llms.txt`), the canonical link, and an "Archived version" link back to the latest. It loads the same day files and the plan-v1 files as the latest viewer, from [`data/`](../../data/), and needs WebGL and three.js from a CDN. It reads the city from plan-v1, which stays published in [`data/plan/v1/`](../../data/plan/v1/) ([decision 5.9](../../story/decisions.md#59-plan-versions-side-by-side-and-a-building-id-map)); the latest viewer reads plan-v2.

![Full scale, downtown, as v5 shipped: the county-sized city at street level with district tabs](v5-full-scale.webp)
