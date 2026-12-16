# Medianville board edge: the map's margin on the Miniature

Design record, Dec 2–3, 2026. Built from the approved lab, [`labs/board-edge-collar/`](../labs/board-edge-collar/) (level 2 at v3's height, thin base, Map wash). Decision 3.33 in [the decision log](../story/decisions.md); it replaces the soft ground fade of 3.31. The change is in `index.html`, in the Miniature module (`buildBoard`, `drawCollar`, `boardLight` and the sky dome).

## Why

v3 ([archive/m2-miniature-and-map](../archive/m2-miniature-and-map/)) ended the city in a pale board edge on a dark table, and that made it read as a finished object. The realism pass (Nov 19) replaced the table with low-detail land past the board, out to 42 tiles, fading into haze. That made the city look as if it were dissolving into its surroundings. This change brings back v3's edge and prints the map sheet's margin on it, so the Miniature and the map sheet read as the same drawing.

The first version also brought back v3's dark table, 60 × 60 tiles. Zoomed fully out at a low tilt on a phone, its far edge showed as a ledge with haze beyond it. Jason compared three options in renders from that view: today's table, a table running to the horizon, and the board on its own. He chose the board on its own (Dec 3). It stands in the sky's haze like a model photographed in a studio, and nothing past its edge can show a seam.

## What changed

- **Land past the board removed.** `buildBeyond()` and its 700 × 700 field are deleted, along with the two low-detail geometries only it used. No tile, building or road moved: the city's interior is pixel-identical to `development` in the headless renders at all four hours.
- **v3's board, on its own.** The board is `RoundedBoxGeometry(21, 0.2, 21, 3, 0.08)` with its top at y = 0, under the 0.04-tall tiles. That leaves a 0.5-tile margin 0.04 below the lawn, and the board's paper side shows its full 0.2 height. Nothing is past the board's edge: no land, no ground fade and no table.
- **The collar.** One square canvas on the board's top face (group 2), 2048² by default and 1024² on the Light quality level. It's an sRGB texture with mipmaps and anisotropy min(4, max). The other faces are plain paper.
  - Tokens from `city/mapsheet.js`: paper `#FBF9F4`, ink `#0E1B2E` for the lines, secondary ink `#5B6676` for the index, Figtree at weight 500.
  - Paper grain: ±5 in 0–255 from `H.mulberry(20261202)`, so every render is the same.
  - Ink: a neatline 0.05 tile wide, 0.03 out from the city's edge. A hairline 0.08 inside the board's outer edge. Ticks 0.12 long, outward from the neatline at every tile boundary. Small crosses at the corners.
  - Index labels: 0.3 tile, centred in the margin and on each tile, as v3's Map had them. A–T run along the top and bottom (west to east), 1–20 down the left and right (north to south), with north at the top.
  - Drawn when the module builds, again after `document.fonts.ready`, and once more when Figtree loads.
- **Mapping the canvas to tiles.** `RoundedBoxGeometry` gives the top's flat (±10.42 tiles) the UVs *a* … 1 − *a*, where *a* = ½ · arc ÷ (arc + 20.84) ≈ 0.003 is the part each rounded rim takes. `drawCollar` uses that exact mapping, so the ticks fall on tile boundaries and the labels sit on tile centres. With `flipY`, the canvas top is the board's north edge (v = 1 at z = −10.42).
- **Light through the day.** `MeshStandardMaterial` with `map` and `emissiveMap` both set to the collar, at roughness 0.92.
  - Night wash: w = clamp((dark − 0.25) / 0.5, 0, 1) × 0.3, the map sheet's own wash. The tint is mix(white, `#5D7393`, w), mixed in sRGB as the sheet's CSS multiply does. Because the emissive map is the collar itself, the emitted light is paper × tint.
  - Intensity: 0.4 × clamp((dark − 0.25) / 0.5, 0, 1).
  - Warm lift: 0.12 × the existing low-sun term (`golden`), in `#F4D9C0`. It is strongest around sunrise and sunset and zero at night.
  - Everything is set each frame from the clock, so nothing steps. The sides do the same at 60%.
- **The backdrop.** Below the horizon, the visible sky dome now uses the haze colour (the same colour the city fades to at a distance), so from a low tilt the board stands in it with no seam.
  - It's peach at dawn, blue-grey by day and near black at night.
  - Before, the land past the board hid that part of the dome. Its old dark ground colour would have shown as a band.
  - The environment map still uses the old ground colour, so the city's light is unchanged. The haze itself is as on `development`.

## Checks

Headless Chromium (software WebGL) at about 7 a.m., noon, 6:40 p.m. and 10:30 p.m. Four views at each hour: the whole board, a zoom on the NW corner (A and 1), a low tilt of 13°, and turned 180°.

- The labels line up with the tiles: A over the first column, 1 beside the first row, the ticks on tile boundaries.
- The edge matches v3's width and height: a 0.5-tile margin 0.04 below the lawn, on a board 0.2 tall.
- The city's interior is pixel-identical to `development` at every hour and view, except for records moving at dusk.
- No console errors.
- The city plan's determinism tests pass (`sim/tests/test_city_plan.py --run-slow`, including the byte-identical second run), and so do all ten viewer test files (`tests/viewer/run.cjs`), after merging #153.
  - Before that merge, `integration.test.cjs` hit a race in Full scale's `setHighlight`: a frame could read `V.hl.tintB` before its buildings had loaded. The Miniature's slower first build exposed it; #153's guard in `city/fullscale.js` closes it.
- The rim stays legible at night in the sheet's blue-grey, as the map sheet does.

**Phones.** One board mesh, in three draws (its six faces grouped by material), and one texture.

| 390 × 844, pixel ratio 1.5, noon, software GL | Draw calls | Triangles | Frame (median of 20) |
|---|---|---|---|
| `development` before #153, with the land past the board | 132 | 5.16 M | ≈ 905 ms (measured Dec 2) |
| This change, measured the same day | 128 | 3.26 M | ≈ 735 ms (with the table) |
| `development` after #153, with its ground fade | 116 | 3.26 M | ≈ 1,015–1,065 ms (measured Dec 3) |
| This change, measured the same day | 120 | 3.26 M | ≈ 1,000–1,050 ms |

The container was replaced between the two days, so compare rows only within a day. Against today's `development`, frame time is unchanged.

The collar is 1024² on Light, the phone default, and switches with the view settings.

## Known limits

- **Focus blur.** The board renders in the normal pass, so its near and far edges soften in the tilt-shift band like the city does. That's fine for now.
- **Mirrored labels.** Turned 180°, the index reads upside down, as a printed sheet turned around would.
- **No contact shadow.** Nothing is under the board, so it casts no shadow, and it reads as standing in the haze rather than on a surface. That's the look chosen; a soft shadow under it would be the first thing to try if it ever reads as floating.
- **No real GPUs.** Frame rates weren't measured on real GPUs. The container renders in software.

## Not in scope (Dec 3)

A title block, scale bar or north arrow on the edge; a plinth; a spotlight; a table or ground under the board; any change to the Full scale view or the map sheet. Level 3 below adds the first three.

## Level 3: the foot, and the grid on the map sheet (Dec 15)

Built as option A of the wireframes ([decision 5.6](../story/decisions.md#56-wireframes-in-the-chat-before-full-renders)). Jason chose A for the board's foot on Dec 16 (over B, spread out with the north arrow in the NW corner, and C, one cartouche in the SE corner). For the map sheet's grid he chose B, lines across the land too, over A, ticks in the margin only (Dec 16). Screenshots: [`screenshots/board-foot-and-grid/`](../screenshots/board-foot-and-grid/).

**The board's foot.** `drawFoot` in `index.html` prints three things in the south margin, under the index row, without changing the board's size (still 1.5 tiles):
- **Left, a scale of homes.** The Miniature is a diagram, not drawn to scale, so a distance bar would mislead. The bar counts households instead: four segments, each one home, numbered 0, 150, 300, 450, 600 (from `H.STANDS.home`), with a small house over each. Under it, the key line in small caps: one home ≈ 150 households, one place ≈ 20 organizations, distances not to scale.
- **Right, the title block,** right-aligned on the neatline: MEDIANVILLE; The Miniature · simulated city sheet · 2027; an invented city drawn for study, no real places or people.
- **The north arrow,** a half-filled dart and N, to the left of the title block. It points to the board's north (−z), so it turns with the board.
- Same ink, paper and Figtree as the rest of the collar; it takes the night wash with it. The canvas sizes are unchanged (2048² by default, 1024² on Light). Light's geometry hash is unchanged.

**The map sheet's grid.** `city/mapsheet.js` divides the county box into an even 24 × 18 grid, A–X west to east and 1–18 north to south, the same letters as the board's collar ([3.53](../story/decisions.md#353-the-miniature-is-plan-v2s-board), choice 4A).
- Ticks run outward from the outer frame line at every square, with the letters and numbers in the margin beyond them.
- Thin lines cross the land at every square (Jason's choice B), under the water, rail and roads. They are drawn in the night wash's blue-grey, `rgba(93,115,147,.42)`, so they don't read as the grey section roads. Jason found three grids at the whole-county view too busy (Dec 16): the section roads' faint lines now start only once zoomed in (`k` ≥ 0.09, about three times the fitted view), so the county view shows just the index lines over the field pattern.
- The fitted view leaves 20 px a side for the index.
- Zoomed in, when the margin is off screen, the letters and numbers stay pinned in a thin paper strip along the screen's top and left edges, above the sheet's cards.
- Cards for buildings, landmarks and failure pins end their place line with the square, as in "Courthouse Square, Downtown · sheet N10". `MapSheet.gridRef(x, z)` gives it for any plan point.
- **Known limit:** because the board is a diagram, a place's square on the sheet can differ from its tile on the board. Downtown agrees (sheet N9 is inside the board's K–O). Ashford (sheet T9, board U–X), Larkin (N11 against P–R) and the Crossroads (I10 against E–H) are one or two columns off. A grid bent to match the board would need curved lines.

