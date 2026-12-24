---
status: exploration
---
# Medianville labs

Exploration prototypes made in the Claude app (Nov 26, 2026), copied here so Claude Code can read and reuse their code. They are not part of the viewer. Each is a single hand-built three.js r160 page (loaded from jsDelivr); the D2 lab also loads `d2.json` from its own folder.

| Folder | What it is | Write-up (claude.ai project doc) |
|---|---|---|
| `h4-realism/` | Four looks of one block, side by side. Look 4, "Photographed, alive", was chosen. Hashes `#compare`, `#now`, `#model`, `#photo`, `#alive`. | `medianville-h4-exploration.md` |
| `h6-one-to-one-d2/` | The Inner suburbs (D2) one to one: 8,243 real households from the v2 baseline day, 360 places, real trips as movers, tappable houses, places and movers, search and quality levels. | `medianville-h6-one-to-one-lab.md` |
| `h6-city-plan/` | The whole city and county at true density: 43,499 homes, 1,741 places, about 34,600 buildings; river, rail, interstate and spur, toll road, mill town, farm grid. The district tabs are the navigation Jason wants to keep. This is the world building the city plan spec starts from. Traffic is placeholder. | `medianville-h6-city-plan-lab.md` |
| `era-kits/` | One street per district, each with its own era kit in look 4; every building a tappable recipe; a Before switch and a pattern book. Hashes `#pelham`, `#larkin`, `#fox-hollow`, `#ashford-mills`, `#dunmore`, `#route-9`, plus `-before` or `-book`. Since the Nov 30 pass: an evergreen season, owner changes in Fox Hollow, and a **Records** switch that draws the record language over the street, with sample records on Pelham, Larkin and Fox Hollow (hashes `#pelham-records`, `#larkin-records`, `#fox-hollow-records`). See [`era-kits/NOTES.md`](era-kits/NOTES.md). | `medianville-art-direction-era-kits.md` |
| `board-edge-collar/` | The Miniature's board edge as the Map's margin (Dec 2): map paper and ink on v3's rim, a neatline, tile ticks and the A–T / 1–20 index, with a Map-style night wash. Toggles for time, v3 vs level 2 rim, rim height, board base and paper at night. Stand-in city, not the plan. Chosen: level 2 at v3's height, thin base, Map wash. | `medianville-board-edge-collar-handoff.md` |
| `board-edge-and-labels/` | A three.js lab comparing four board edges and six label styles for the Miniature, by day, dusk and night, on desktop and phone (made for PR 171, Dec 8, 2026). | none |
| `lens-on-miniature/` | Wireframes (5.6, no three.js) of the systems lens's blocks on the Miniature's 24 × 18 board (3.45, 4.11). Jason's pick: A on the board (only the selected record's block outlined, sized by its households' spread), C once the lens opens (the board's tiles as the Today plate). Hashes `#pelham`, `#foxhollow-lens`, `#larkin-district`. Outlines derived by `derive_footprints.py`. See [`lens-on-miniature/NOTES.md`](lens-on-miniature/NOTES.md). | none |
| `help-received/` | Wireframes (Dec 24, 2026) for showing the help a household got from others in its day: A, its own section; B, mixed into the day. Design: `reference/medianville-community-help-gaps-design.md`. | none |
| `lens-what-helped/` | Wireframes (Dec 15, 2026) for the systems lens's "what helped" display: three options (beside, switch, ledger) using research pass E section 4's enabling contexts, copied into `helped.json`. See [`lens-what-helped/NOTES.md`](lens-what-helped/NOTES.md). | none |

Exported 2026-11-30. SHA-256 of each file as published:

```
47b4f622b158c8a69b2a50309a58f2299fa287246e0fd6b5e2e4e17561ad7c58  era-kits/index.html
f06afaf659c3d591f26954db278f7090594be9b8f6ead15e54ecd2bed89bc795  h4-realism/index.html
069418bd8dc28b76270ea14ef66bf95094f5f6dde0149e2d88a4fe5315fc017d  h6-city-plan/index.html
ac93ae18964e86ab86a6f9d56c51dd308e5a77d0249561ee0a129de7dbb30e75  h6-one-to-one-d2/d2.json
2eef07d761f621d449597a5ea917c4ab1d772458f3e1da82a496227f5676d7f9  h6-one-to-one-d2/index.html
```

The hashes above are of the files as exported; all five matched on import. The one change made on import: each `index.html` gained `<meta name="robots" content="noindex">` after its viewport tag, because this folder is published on Netlify (`robots.txt` also has `Disallow: /labs/`). The labs are kept out of the site's menus and the llms.txt and agents pages. So the four `index.html` files no longer match their hashes; `d2.json` still does.

From here on, these copies are the source of truth for the labs: edit them in the repo, not in the Claude app.

## Changes since import

- **Era kits, Nov 30 pass** ([notes](era-kits/NOTES.md)): lawns and canopies muted to an April-to-October green on every street; Fox Hollow's owner changes (each a variant on the recipe card, listed under "Since the builder", and counted by the no-repeat rule); the builder's front trees grown to their 25-odd years; the Hollow Commons strip moved off the parkway it sat across; the record language drawn over look 4 with a Records switch, a legend, tappable end marks and failure flags; screenshots in [`era-kits/screenshots/`](era-kits/screenshots/).
- **Board edge and labels, added Dec 14** (`board-edge-and-labels/`): copied unchanged from the Dec 8 claude.ai lab, which already carried the noindex tag. SHA-256 `f02bc62657a122312a9acab26d44da11c63b6ab2065b6c47a6ff8a2ad5fc259d`.

To open one locally: `python3 -m http.server` from this folder, then visit `/<folder>/`.
