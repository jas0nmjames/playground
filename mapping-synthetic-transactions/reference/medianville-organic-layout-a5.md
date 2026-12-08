---
status: chosen direction (decision 3.39); built as spec-v2 and plan-v2 (wave 3v)
version: drawn against spec-v1.1 and plan-v1
date: 2026-12-08
---
# Medianville organic layout: A5, the valley city

**Chosen direction.** [Decision 3.39](../story/decisions.md#339-a5-the-valley-city-is-the-layout-direction) takes A5 as the layout the spec revision works toward. It replaces the ring that [3.20](../story/decisions.md#320-a-ring-layout-for-the-city-in-a-later-plan-version) planned and [3.38](../story/decisions.md#338-the-three-ring-layout-drawings-are-a-no-go) turned down. It fixes 3.20's actual problem: Downtown, the Inner suburbs and the Outer suburbs no longer sit stacked north to south.

**As built (wave 3v, 2026-12-08).** A5 is now [spec-v2](medianville-city-plan-spec.md) and plan-v2 (`data/plan/v2/`). It was built with Jason's four decisions on the proposal: Larkin keeps its tract east of Downtown and gains a new creek, Brannock Run, at its west end ([3.40](../story/decisions.md#340-larkin-keeps-its-tract-east-of-downtown-and-gains-its-own-creek)); county roads reach the outer suburbs toll-free ([3.41](../story/decisions.md#341-county-roads-may-reach-the-outer-suburbs-toll-free)); Sycamore Ridge and Willow Bend are the north community ([3.42](../story/decisions.md#342-sycamore-ridge-and-willow-bend-move-to-the-north-community)); and the smallest lens rewordings ([3.43](../story/decisions.md#343-the-smallest-lens-rewordings-the-new-land-needs)). Where the build departs from the sketch (the spur's east half, Fox Hollow about 500 m west so the mile road misses it, the communities drawn larger so the houses fit, Stone Creek renamed Shale Run), spec-v2's section 9 says why (C25–C30). The text below is the fit check as it was written before the build.

This record checks that the district counts fit A5 and lists what A5 would change in the lens text and in [spec-v1.1](medianville-city-plan-spec.md). It changes no code, plan data, spec or lens text. The sketches are rough and indicative, and nothing in them is plan data.

![A5: the whole city](../screenshots/layout-exploration/05-a5-valley-city.svg)

Close-up: [the south communities](../screenshots/layout-exploration/05-a5-valley-city-closeup.svg). Every round, rejected ones included, is in [screenshots/layout-exploration/](../screenshots/layout-exploration/), with a note of what Jason said about each.

## How A5 grew

Downtown stays on the south bank, on its grid turned to the river. Growth was held to the river terraces on both banks and stretched east toward Ashford Mills:

- The Works was built on the rail east of Downtown.
- The postwar tracts were laid on four different grid angles around Downtown: Garfield Park and Larkin to the east, Millrace across Cutler Run, Kettle Creek on the north bank, Eastgate and Airport Road beyond the interstate, and Southgate up the south road. The Cutler Run floodplain was left unbuilt.
- The 1961 spur cut Garfield Park and dead-ended Larkin at Ninth.
- From 1991 the outer suburbs leapfrogged onto the dairies. They form four contiguous communities split into phases, each phase with its own style and curve: two south of the city (on Fox Branch, Cutler Run, Yoder Branch and Stone Creek), one on the north uplands above a bluff, and Lakeshore around a reservoir east of the interstate.
- The 2006 toll Parkway threads the south communities together.

The suburb pattern follows the reference images in Jason's Perplexity research (2026-12-07 and 12-08; see the [exploration notes](../screenshots/layout-exploration/README.md#references)): a road hierarchy, uniform lots, separated uses, Levittown's curving street families and the Los Rios phase map.

## District counts

| District | Spec-v1.1 | Room in A5 | Fit |
|---|---|---|---|
| D1 Downtown | 13,789 households, 190 GQ units | Same grid, position and blocks as spec-v1.1. The sketch's ragged edge is drawing only | Fits, unchanged |
| D2 Inner suburbs | 8,023 households, 220 GQ units | Six pieces, 12.3 km² drawn, against the 8.5 km² of spec-v1.1's 13 × 26 grid of 300 × 84 m blocks | Fits with 44% to spare, so the pieces can shrink |
| D3 Outer suburbs | 8,352 households (1,338 renters), 80 GQ units, 410 places | About 6,580 drawn houses plus 69 garden-apartment buildings (about 1,650 units at 24 each): about 8,240 homes | Fits at sketch accuracy (1.3% short; a few more houses close it). Wexford Commons (80 units) still needs a site. Places sit on Hollow Commons, a town centre, seven corner strips, two big-box clusters at the exits, and four schools |
| D4 Satellite city | 5,397 households, 1,500 GQ units | Unchanged: Ashford Mills about 11 km east, on its own grid | Fits, unchanged |
| D5, D6 | as spec | Off the sketch and unchanged | Fits, unchanged |

## The lens

The `systems-lens/blocks.json` texts that name a place, a direction or a distance were checked against A5, using the same list as the [ring options](medianville-ring-layout-options.md#the-lens).

| Lens item | Text | A5 |
|---|---|---|
| `larkin/E1` | the floodplain by the creek at Larkin's west end | **Wrong.** Larkin's piece is east of Downtown, about 3.4 km from Cutler Run. The unbuilt floodplain lies between Millrace and Southgate. Fix: move Larkin to a piece that meets a creek at its west end, or edit the text |
| `larkin.plan` and `systems-lens/block-households.csv` | Larkin's block and its pinned households | **Stale.** Larkin at Ninth moves from (922, 1976) to about (3120, 1060). Larkin is drawn 1.2 km long, against about 2.1 km in spec-v1.1, so it needs lengthening |
| `larkin/H3` | "The stamping plant at the north end of the district closed in 1983." | **Loose.** The Works is at the north end of Garfield Park, but D2 now has a piece across the river (Kettle Creek) |
| `larkin` summary, `H2`, `E2`, `P3`; patterns R1, R7 | the spur splits the district; about 300 homes cleared; 0.6 miles to the walkable crossing | Right. The spur still cuts Garfield Park and dead-ends Larkin at Ninth. It runs about 2.2 km inside D2 (1.9 km in spec-v1.1) |
| `foxhollow` summary, `P1`, `EC1`; pattern F1 | reached by a private toll road; jobs 13 miles or more by the Parkway | **At risk as drawn.** The south road from Downtown and two county roads (x −3.2 and −4.8 km) reach the south communities toll-free. They read right if the ring work's access rule is adopted: the south mile roads end at the farm belt, and the Parkway is the only way in |
| `foxhollow/E1` | "no bus within 3 miles" | As in spec-v1.1: the nearest D2 edge is drawn 3.9 km away (4.3 km in spec-v1.1) |
| `foxhollow.plan` | `"centre": [-1600.0, 6800.0]` and its extent | Centre holds. The Parkway crosses about 190 m further south (z ≈ 7220, not 7030), and the extent changes because pods become phases |
| `foxhollow/H1`, `DH1`, `DE1`, `P3`; pattern F5 | families moving out; "Interstate exits brought the city to the farms"; sheriff 13 miles away; no sidewalk on the Parkway frontage | Right. Exits are now drawn, the school sits on the Parkway frontage, and Ashford Mills is drawn 14.6 km away |
| `pelham/*`, `ashford/*`, `dunmore/*`, `crossroads/*` | | Right: none of them moves |
| The plates (`today`, each context's `draw`) | diagrams | Unchanged, as C10 already treats them |

## Spec sections it would change

- **Section 2, Geography.**
  - The Ash River gains a meander west of Downtown, and Cutler Run extends upstream to about (−200, 8600).
  - The spur's east half moves: it leaves the interstate at about (4330, 1850) and meets Larkin at Ninth near (3120, 1060).
  - The airfield runway shifts about 650 m north.
  - Section roads stop bridging the river except at Downtown. They are cut at the communities and end at State Road and Ashford Road near the city.
  - New features: a north bluff and terrain contours; seven creeks (Yoder Branch, Fox Branch, Prairie Run, Stone Creek, Kettle Creek as a stream, Sycamore Run, and the reservoir's outlet); the reservoir; three boulevards; interchanges at the mile roads and the Parkway.
  - The interstate, Hollow Parkway and the toll plaza stay about where they are.
- **Section 3, D2.** Position and form change from one grid south of Downtown to six pieces on both banks and both sides of the interstate, each on its own grid angle. The neighborhood cell rules (i/j) no longer hold: Kettle Creek is north of the river, Eastgate is east of the interstate, and Garfield Park is east of Downtown. The Larkin Avenue paragraph and the Works' position change with them.
- **Section 3, D3.** Position, form and neighborhoods change: 800 m pods become four communities of phases, Sycamore Ridge and Willow Bend move to the north uplands, and Lakeshore moves to the reservoir. The "every third pod" apartment and big-box rules become two apartment complexes, corner strips and exit clusters. The Fox Hollow paragraph mostly holds if Fox Hollow is drawn as a loop with three courts.
- **Section 3, D1, D4, D5, D6.** No change.
- **Section 4, Landmarks.** The Medianville Works site and the Kettle Creek Mobile Home Community move, Wexford Commons needs a site, and the reservoir and the schools are new.
- **Section 5, Streets.** Naming rules are needed for the boulevards and phase streets.
- **Section 6, Lens circumstances by place.** Larkin's and Fox Hollow's positions change.
- **Section 7, The Miniature.** The 24 × 18 layout has to be redrawn.
- **Section 8, Addressing rules.** D2 is no longer one grid, and D3's pods become phases.
- **Sections 9 and 10.** New conflict entries and questions for the items above.

## Logged for later

Both points come from the fresh-eyes review in round 05. They are out of scope this week because each adds history or moves households between districts.

1. **A 1965–90 growth era.** Nothing from 1965–90 fills the gaps between the inner and outer suburbs. A real city would have split-level and early-loop tracts along the arterial corridors, apartments near the interstate, and farmhouses scattered along the county roads. It would need new history in the spec and the lens, and households moved between D2 and D3.
2. **Inner suburbs that fit their ground.** The D2 pieces are stamped-on convex shapes. Their edges should follow the rail, the river and the mile roads, and their grids should line up with the mile grid or extend Downtown's, with block sizes varying.
