# The refined city, as it stood before Full scale (v4)

v4 of the viewer, the last build before Full scale. It was the latest viewer from 2026-11-26 ([pull request #143](https://github.com/jas0nmjames/playground/pull/143), commit `5e6fab7`) to 2026-12-02, and it is the build the milestones M4 (the refined city), M5 (more time) and the first part of M6 produced: a Miniature you can turn and tilt, lit like a photograph and playing the real day, the Map as its own view, sound, the systems lens over the city, the data explorer and a day menu for the 19 published days and the March month.

**Open it:** [archive/v4-refined-city/](https://jas0nmjames.github.io/playground/mapping-synthetic-transactions/archive/v4-refined-city/). The old address, `v4/`, redirects here. It is the `viewer-v4` release: [github.com/jas0nmjames/playground/releases/tag/viewer-v4](https://github.com/jas0nmjames/playground/releases/tag/viewer-v4). The [latest viewer](https://jas0nmjames.github.io/playground/mapping-synthetic-transactions/) replaced it with Full scale, the map sheet and the board edge; the [story](../../story/) tells how.

**Frozen as shipped.** Taken from the tag, with `index.html`, `real-day.js`, `runs.js`, `sound.js`, `systems-lens/` and `explorer/` as they were. Only relative paths changed (`../../fflate.js`, `../../data/...`, `../../about/`, `../../llms.txt`), the canonical link, and an "Archived version" link back to the latest. It loads the same day files as the latest viewer, through [`data/runs/manifest.json`](../../data/runs/manifest.json), and needs WebGL and three.js from a CDN for the Miniature.

![The Miniature at night, as v4 shipped: a lit tabletop town with record paths, the Activity panel on the right and the timeline below](v4-miniature.jpg)
