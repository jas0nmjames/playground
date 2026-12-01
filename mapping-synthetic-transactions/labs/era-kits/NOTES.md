---
status: exploration
---
# Era kits lab: notes

Working notes for `index.html` in this folder. The lab's write-up from the Claude app is `medianville-art-direction-era-kits.md` in the claude.ai project; this file records what changed in the repo copy.

## Nov 30 pass

Wave 1 of the Nov 30 build plan, made in Claude Code (Opus 5.5, high effort). Lab only: the viewer, the simulator, the data and the other labs are unchanged.

### Decisions (Jason, Nov 30)

1. **Season: evergreen.** Trees stay in leaf, but lawns and canopies are muted a little so the town reads as April to October, not midsummer. Colour only.
2. **The condition mix stays as it is**, including Ashford Mills' boarded houses and tarps.
3. **Fox Hollow gets owner changes.** Owners have had the houses 20 to 30 years, so changes show on some houses, not all: out back a screened porch or sunroom, a bigger deck or patio, a shed or wooden play set; privacy or black aluminium fences on more lots; on the house, shutters taken down, a storm door, a new front-door colour, solar panels on the sunny slope, the odd repaint just off the builder palette; in front, a widened driveway, shrubs swapped for a rock bed, a replacement tree; and a few houses drifting to "fair". Each change is a variant on the recipe card and counts in the no-repeat rule. The builder's own rule (no same plan and elevation within two lots) stays.
4. **History is not labelled on the land.** Place history stays in the systems lens.

Then the main new work: the record language (decisions 3.3, 3.4, 3.9, 3.10) drawn over look 4 ground on Larkin Avenue, Pelham Street and Fox Hollow, with sample records written into the lab and a switch to show and hide them.

### What changed

**Season.** Every `grass` and `leaf` part is muted as it's drawn: a fifth less saturation, a touch toward olive, 2% darker, only for greens (hue 0.16 to 0.48), so the red-leaf replacement trees and the crop fields keep their colour. It's applied when the instanced meshes are filled, which draws no random numbers, so no street's layout moved.

**Fox Hollow.** `hoaH` now takes the lot's orientation and ends with `owners()`. About four houses in five show at least one change; the rest are "Much as the builder left it". Owner changes are kept in their own list (`H.ov`), shown on the recipe card under "Since the builder" with dashed tags, and included in the recipe signature, so they count in the no-repeat rule. The builder's rule (plan and elevation) is untouched. What each one draws:

| Change | How often | Drawn as |
|---|---|---|
| Screened porch / sunroom / bigger deck / paver patio | about 1 in 9 / 1 in 20 / 1 in 5 / 1 in 6 of changed houses (porches and sunrooms cut after the critique) | on the back wall: screened room on a deck under a shed roof; glazed room; an 8 × 5.6 m deck with rails, a grill and a table; pavers with a table and umbrella |
| Shed / wooden play set | 3 in 10 / 2 in 10 | the shared shed; posts, platform, small roof, slide and two swings, greyed on half of them where the children have grown |
| Privacy or black aluminium fence | 45% | the used back yard (15 m behind the house), returning to the house's back corners |
| Shutters taken down | 35% of houses with shutters | |
| Storm door | 20% | a white, black or grey frame with a kick panel proud of the door, so the door's colour shows through |
| Front door repainted | 25% | teal, red, green, mustard, black, plum or rust |
| Solar | 15%, only where a roof slope faces within about 70° of south | two rows of panels on that slope, one row on hipped ends and on plans whose front gables would be in the way |
| Repainted just off the palette | 10% | half-way between the builder's siding and an off-palette sage, tan, blue-grey or rose |
| Driveway widened | 18% | a strip of newer concrete or asphalt beside the drive, sometimes with an extra car |
| Rock bed | 15% | grey gravel, boulders and ornamental grasses instead of mulch and shrubs |
| Replacement tree | 20% | a young staked tree (red-leaf, copper, gold or green); the old one's stump is ground out |
| Drifting to fair | 14% of houses that would have been kept up | faded colours and weeds in the beds |

Also in Fox Hollow:
- The builder's front trees were planted 20 to 30 years ago, so they're drawn as grown shade trees now, not staked saplings; the young tree is the owner's replacement.
- The Hollow Commons strip mall used to sit across both carriageways of the parkway (its frame put the building at z −118 to −138, where the parkway runs at −124 and −136). It now stands south of the parkway with its storefronts and front parking facing it. The parkway median trees and the toll plaza are unchanged.
- The things people keep out back (sheds, play sets, trampolines, the fence) sit within 15 m of the house rather than at the far end of a 38 m lot. On the inside of a curve the deep lots overlapped, and fences crossed in an X.
- Trampolines have a padded rim, so from above they don't read as holes; the plain wooden box some yards had is a raised vegetable bed.
- The parkway median's staked saplings every 26 m are grown trees now, at uneven spacing with gaps. They're drawn from their own random stream, and the main stream is advanced by the 30 draws the saplings used, so no lot moves.
- One Hollow Commons bay is empty, with a For Lease sign.
- A new fence kind, `alum` (black aluminium pickets, rails and posts), and the storm door, drawn by the shared `door()` when a recipe has one.

**Records.** A **Records** switch (Off / On) in the second bar, and `-records` at the end of a hash (`#larkin-records`, `#pelham-records`, `#fox-hollow-records`). The records are hand-written samples, 9 on Pelham, 9 on Larkin and 8 on Fox Hollow, between places that exist on each street (lots, the drugstore strip and church, the bank, theatre, Ellery Building, Civic Center, the corner store, Hollow Commons). They show in the era kit street view only. The language is the viewer's own Miniature language:

| Type | Colour | Line | End mark |
|---|---|---|---|
| Purchase | `#FFC83D` | solid | circle |
| Income | `#3EE08F` | solid, wider | diamond |
| Bill | `#8CC3FF` | long dashes | square |
| Public service | `#B79CFF` | long dashes | ring |
| Unpaid work | `#FFFFFF` | short dashes | ring |
| Failure | `#E23E5A` (crimson, per 3.10; plum is retired) | solid, a little wider than the viewer's, stopping at 55% | × |

How it holds up over look 4:
- **Outline.** Every line and end mark has the viewer's navy casing `#0E1B2E`. That's what keeps amber readable on pale roofs, white on lawns and blue on asphalt.
- **Lift.** Paths leave from and land on the roofs (capped at 18 m, so the Ellery's arc doesn't start at its water tank) and arc above them, higher for longer trips. Lines are a constant width on screen and dashes keep about the same length at any zoom.
- **Occlusion.** Where a building stands in front of a path, the path is ghosted to 45% rather than cut, so it can be followed.
- **Outside the grade.** The overlay is drawn after the tone curve, so the colours on screen are the hex values above, as the viewer does for its flags.
- **Failures.** One crimson flag per place (3.4), at the front of the building, with the place's count on the cloth once the camera is nearer than 150 m (3.9: no number at normal zoom). Pelham Savings has two failures and one flag; the corner store and Larkin Drug have their own.
- **Reading.** Tapping an end mark opens the record (amount, from and to with their lots, time, how, and for a failure the outcome); tapping a flag lists that place's failures in time order. A legend sits top left while records are on. Turning records on frames them: the camera backs off until both ends and the top of every arc are clear of the legend and the bottom bar, trying the street's heading and a quarter turn each way and keeping the nearest. On a phone that turns the long way of the street up the screen.

### Variety check

The lab's own counts (identical recipe next door, same form next door), on every street, before and after this pass:

| Street | Identical next door, before → after | Same form next door, before → after | Distinct recipes, before → after |
|---|---|---|---|
| Pelham | 0 of 40 → 0 of 40 | 3 → 3 | 44 of 44 → 44 of 44 |
| Larkin | 0 of 42 → 0 of 42 | 1 → 1 | 45 of 45 → 45 of 45 |
| **Fox Hollow** | **0 of 29 → 0 of 29** | 0 → 0 | 29 of 30 → **30 of 30** |
| Ashford Mills | 0 of 52 → 0 of 52 | 24 → 24 | 64 of 64 → 64 of 64 |
| Dunmore | 0 of 46 → 0 of 46 | 5 → 5 | 52 of 52 → 52 of 52 |
| Route 9 | 0 of 3 → 0 of 3 | 0 → 0 | 5 of 5 → 5 of 5 |

The Before kit is unchanged (0, 3, 3, 2, 5 and 3 identical pairs, in the same street order). Only Fox Hollow's recipes changed, so only its numbers could move; one pair of houses that shared a recipe two lots apart now differs. Fox Hollow's pattern book has 8 same-form pairs instead of 6, which is expected: each row is one plan.

### Checks

- Headless Chrome (Chrome over the DevTools protocol, WebGL on Metal) loaded all 18 hashes (`#pelham`, `#larkin`, `#fox-hollow`, `#ashford-mills`, `#dunmore`, `#route-9`, each plain, `-before` and `-book`) and the four records hashes with no page errors and no console errors. A `<link rel="icon" href="data:,">` removed the only error, a 404 for the favicon.
- After the review fixes the variety numbers above were checked again and are unchanged.
- Every sample record found both its places. Tapping an end mark and a flag opened the right cards.
- Screenshots in [`screenshots/`](screenshots/): Fox Hollow at 1440 and 390 px (overview and a close look at back yards), the record overlay on all three streets at 1440 and 390 px, and a tapped record's card at 390 px.

### Reviews

Two subagents that hadn't seen the build looked at the screenshots and the source, in parallel.

**Accessibility (Sonnet 5.5, medium effort).** It ran Machado 2009 simulations (severity 1.0) of deuteranopia, protanopia and tritanopia on the overlay screenshots. It measured WCAG contrast and CIEDE2000 for each record colour against sampled roof, lawn and asphalt, and between every pair of record colours.
- **Bill and public service nearly merge for red-green colour blindness:** ΔE 4.9 for deuteranopes and 8.2 for protanopes, against 18.7 for typical vision. Both are long blue dashes, so mid-arc only the end mark (square or ring) separates them. *Not fixed here:* the colours and dashes are the viewer's record language (3.3), so a fix belongs there. The suggestions were public service `#9A6BFF` (ΔE to bill 17 deut, 20 prot) and a dash-dot pattern.
- **Failure on lawn goes grey-brown for protan and deutan eyes** (ΔE to lawn 4 to 6; WCAG 1.02:1 even for typical vision), so the navy casing carries it. *Fixed:* the failure line is a little wider (1.3×). The × and the flag already set it apart. A lighter crimson (`#FF6B81`) is another option for the viewer.
- **Ghosted paths at 30% nearly vanished** (as low as 1.02:1). *Fixed:* 45%.
- **The fps badge covered the card on phones.** *Fixed:* hidden below 700 px.
- **The card's Close and Show buttons were about 40 × 22 px.** *Fixed:* larger padding. The hit radius for records (22 px on touch) is fine.
- Fine as they are: the five end-mark shapes at 14 px, in every simulation; white legend text (9.2:1 or better); the card's outcome text (6.4:1); every core colour against the navy casing (7.6:1 or better, except failure 4.2:1). Income against bill for tritanopes is borderline (ΔE 10), but width and end mark differ.
- *Left:* there's no keyboard or screen-reader route to records on the canvas.

**Design and resident critique (Opus 5.5, high effort).** It found no matching neighbours. Owner changes are in the right places, the saturated record colours read clearly over the muted scene, the navy outline holds on every surface (8:30 p.m. included), ghosting works and the cards are plain. The drift houses are "subtle and dignified". Its findings:
- **Fences crossed in an X on the inside of the curve, and sheds stood in the neighbour's yard.** *Fixed:* the used yard is 15 m deep (above). *Left:* lot lines that follow the curve, and no doubled fences where two neighbours both fence (they stand about 2 to 5 m apart now, not 0.6 m).
- **The records camera cut off where the records go** (Larkin Drug off the right edge on a phone). *Fixed:* the camera projects every end and arc top and backs off until they fit, turning a quarter if that gets closer (on a phone, Larkin's 220 m of records only fit at about 900 m without the turn).
- **The failure's × lands on the wrong building.** On Larkin it sat on the church steeple and read as "a failure at the church", far from the drugstore's flag. *Not fixed:* stopping at 55% is the viewer's language (3.3). The suggestion was to stop at about 0.8 and ghost the rest of the path to the flag. That's for the viewer, and it should be decided there.
- **The samples sorted hardship by neighbourhood:** copays, laundry and declined cards downtown and on Larkin; pizza, smoothies, suits and a declined mattress in Fox Hollow. *Fixed:* Fox Hollow now has a dental-plan bill, a declined copay for a child's filling ("insufficient funds until payday") and a returned autopay. The mattress is gone, and both wages say part-time, which their amounts are.
- **The parkway median was copied and pasted**, and its staked saplings contradicted the grown builder trees. *Fixed* (above).
- **Trampolines read as holes; the wooden box read as a crate.** *Fixed* (above).
- **Porches, sunrooms and play sets were too common for owners of 25 years**, and the stumps beside replacement trees wouldn't stay visible for years. *Fixed:* fewer porches and sunrooms, half the play sets greyed, no stumps.
- **The legend's empty panel showed when records were off** (`display:grid` beat `hidden`). *Fixed.*
- **The strip had no empty bay.** *Fixed.*
- **Half of Fox Hollow looks fair or tired before any drift** (13 fair and 3 tired of 30), and each lot's lawn is its own hard-edged colour, a patchwork. *Not changed:* decision 2 keeps the condition mix. Narrowing Fox Hollow's lawn colours, or its weights to about kept 8 / fair 2 / tired 0.5, is Jason's call.
- **Ashford Mills' two tarps sit on neighbouring units and are the most saturated thing in the scene**, so they look singled out. *Not changed:* decision 2 keeps them. Bleaching them and spacing them two lots apart would keep them and soften the stare.
- *Left:* a collapsible legend on phones, and panning a tapped arc clear of the card. US spellings ("aluminum", "authorization", "story") against the project's house spelling.

### What's left

- For the viewer's record language (3.3), not the lab: separate bill and public service for red-green colour blindness; where a failure stops, so its × doesn't land on another building; possibly a lighter crimson on lawns.
- Jason's calls: Fox Hollow's condition weights and lawn patchwork; the Ashford tarps' colour and spacing.
- Lot lines that follow the curves in Fox Hollow, so yards don't overlap at all.
- Route 9's fields are still drawn as they look on 3 March (stubble and greening wheat) under trees in leaf. Season decision 1 may want them in growth.
- Keyboard and screen-reader access to records; a collapsible legend on phones.
- The records are static (every path drawn, as the viewer's reduced-motion mode does). Paths in flight, end marks that linger (3.9) and flags that come down belong with real records, not samples.
