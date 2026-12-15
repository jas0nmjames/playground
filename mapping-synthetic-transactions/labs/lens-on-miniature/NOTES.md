---
status: exploration
---
# Systems lens blocks on the Miniature: wireframe lab (Dec 15, 2026)

Plan item "Systems lens blocks on the Miniature's cells" ([3.45](../../story/decisions.md#345-the-systems-lens-and-the-miniature-share-one-grid)). Wireframes first ([5.6](../../story/decisions.md#56-wireframes-in-the-chat-before-full-renders)): grey boxes, labels and taps, no materials or light. Nothing here changes the viewer or `systems-lens/blocks.json`; the lab only reads them.

Open with `python3 -m http.server` from `mapping-synthetic-transactions/`, then `/labs/lens-on-miniature/`.

## What it draws

- The Miniature's real board from `data/plan/v2/miniature.js`: 24 × 18 tiles (lots, roads, water, rail, parks, farms), its cells and community names, the A–X / 1–18 collar and the stands-for line. Grey boxes stand for representative buildings (up to four per tile).
- The six lens blocks from `systems-lens/blocks.json`, each on a **2 × 2 footprint derived by rule** (`derive_footprints.py` → `footprints.json`): the window inside the block's own district where the most of its households (`block-households.csv`) stand at their representative homes (`rep_buildings.csv`).

| Block | Board | Cell | Households on the four tiles |
|---|---|---|---|
| Pelham Street | M–N 8–9 | Downtown | 347 of 520 |
| Larkin Avenue | P–Q 9–10 | Garfield Park | 405 of 420 |
| Fox Hollow | J–K 17–18 | Prairie Crossing and Fox Hollow | 248 of 420 |
| Mill Street, Ashford Mills | W–X 7–8 | Ashford Mills | 402 of 480 |
| Main Street, Dunmore | B–C 8–9 | Dunmore | 203 of 380 |
| Route 9 Crossroads | E–F 6–7 | Route 9 Crossroads | 245 of 360 |

The A1 wireframe's example grid reference for Larkin was "P–Q 7–9"; the rule lands one row lower, where the block's households actually stand.

## Three options (hash `#a`, `#b`, `#c`)

States in the hash: `lens`, a block id, `district` (a record from off the block, the district tier of [4.6](../../story/decisions.md#46-a-district-tier-so-no-record-is-a-dead-end)), `plate-<layer>` (B). L toggles the lens; Esc backs out.

- **A · Footprints and a sheet.** Lens on: the land washes lighter, each block's four tiles get a dashed outline, a number and its street's name. A tap opens a sheet (side panel at 1440, bottom sheet at 390) with the summary, the five layers as counts with their first circumstance, and Open in systems lens / Open in data explorer. Off-block record: the district's cells are outlined and the sheet lists the district tier.
- **B · Plates lift.** A tap lifts the block's five layers off its four tiles as a small exploded stack above (or below, near the top edge) the footprint, with leaders to its corners; never over the tiles themselves. A tap on a plate lists its circumstances in the sheet.
- **C · Board in the lens.** A tap opens the lens overlay as today ([4.4](../../story/decisions.md#44-the-lens-as-an-overlay-on-the-city)), but its bottom "Today" plate is the board's own tiles (the footprint and a ring of neighbours) and the header carries a locator of the 24 × 18 board.

In all three, history is never written on the land ([plan rule](../../reference/medianville-project-plan.md#rules-that-hold)): the board carries only the outline, the number and the street's name; years and events live in the sheet, the plates and the lens.

## Questions for Jason

1. Which option goes to a full render: A, B, or C (or A on the board plus C when the lens opens)?
2. Footprint size: 2 × 2 tiles for every block, or sized by the block's share (Larkin fits on one tile, Dunmore and Fox Hollow spread over five or more)?
3. Should the footprints show whenever the lens is on, or only for the block of the selected record or place?
4. Street names on the footprints: keep them (they are on the land already), or numbers only?

## Screenshots

`screenshots/`: A, B and C at 1440 × 900 and 390 × 844, device scale 2. A at 390 is the off-block (district tier) state.
