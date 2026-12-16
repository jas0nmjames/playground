---
status: exploration
---
# Systems lens blocks on the Miniature: wireframe lab (Dec 15–16, 2026)

Plan item 1.4a, "Systems lens blocks on the Miniature's cells" ([3.45](../../story/decisions.md#345-the-systems-lens-and-the-miniature-share-one-grid)). Wireframes come first ([5.6](../../story/decisions.md#56-wireframes-in-the-chat-before-full-renders)): grey boxes, labels and taps, with no materials or light. Nothing here changes the viewer or `systems-lens/blocks.json`. The lab only reads them.

To open it, run `python3 -m http.server` from `mapping-synthetic-transactions/` and visit `/labs/lens-on-miniature/`. Hash states: a block id (a record from that block is selected), `-district` (the record is off the block), `-lens` (the lens is open). For example `#pelham`, `#foxhollow-lens`, `#larkin-district`. L opens and closes the lens, and Esc backs out.

## Chosen (Jason, Dec 16), decision [4.11](../../story/decisions.md#411-lens-blocks-on-the-miniature-an-outline-for-the-selected-record-the-board-as-the-lenss-today-plate-dec-16-2026)

1. **A on the board, C once the lens opens.** The record's details sheet lists the block's five layers as counts and has "Open in systems lens". The lens is today's overlay ([4.4](../../story/decisions.md#44-the-lens-as-an-overlay-on-the-city)), but its bottom Today plate is the board's own tiles: the block's tiles and a ring of neighbours. Its header has a locator on the 24 × 18 board.
2. **The outline's size follows how spread out the block's households are.** See below.
3. **Only the selected record's block is outlined.** Before a record is selected, nothing from the lens is on the board. A record off the block outlines its district's cells instead ([4.6](../../story/decisions.md#46-a-district-tier-so-no-record-is-a-dead-end)).
4. **Less clutter.** The outline has no number and no street name. History stays in the sheet and the lens, never on the land.

## The outlines

`derive_footprints.py` writes `footprints.json`. Each outline is the fewest tiles inside the block's district that hold three quarters of its households, taking the tiles with the most households first. Each household stands at its representative home (`rep_buildings.csv`), and the block's households come from `block-households.csv`. The tiles need not touch.

| Block | Tiles | Households on them |
|---|---|---|
| Pelham Street | M7, M8, M9 | 392 of 520 |
| Larkin Avenue | P10 | 354 of 420 |
| Fox Hollow | K15, H17, K17, J18, K18 | 357 of 420 |
| Mill Street, Ashford Mills | X8 | 402 of 480 |
| Main Street, Dunmore | C6, B7, B8, B9, C9, D9 | 293 of 380 |
| Route 9 Crossroads | F6, F7, F9 | 296 of 360 |

## For the build

- On phones the details sheet can cover a block in the south rows (Fox Hollow, rows 15–18). The board should pan so the outline stays above the sheet.
- The lens on phones is being rebuilt separately as B, the full-height stack with a bottom sheet. The Today plate made from board tiles has to fit that layout.
- In the lab, the record's dot sits on the block's busiest tile. In the viewer it is the record's own representative building.

## Before the pick (Dec 15)

The first version, in this folder's history (commit `0519792`), compared three options with every block outlined whenever the lens was on: A, numbered footprints and a sheet; B, the layers lifting off the tiles as a stack over the board; C, the board as the lens's Today plate. Every block had a fixed 2 × 2 footprint.

## Screenshots

The `screenshots/` folder has shots at 1440 × 900 and 390 × 844, at device scale 2: the board with no record selected, the sheet for Pelham and for Dunmore, the lens for Fox Hollow and for the Crossroads, and an off-block record in the inner suburbs.
