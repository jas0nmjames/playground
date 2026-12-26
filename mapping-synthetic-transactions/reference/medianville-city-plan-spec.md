---
status: spec
version: spec-v3
date: 2026-12-26
---
# Medianville city plan spec

**Version `spec-v3`, 2026-12-26.** spec-v2 (2026-12-08) is kept, frozen, as [`medianville-city-plan-spec-v2.md`](medianville-city-plan-spec-v2.md) and [its JSON](medianville-city-plan-spec-v2.json); `plan-v2` was generated from it. spec-v1.1 (2026-12-01; first published as `spec-v1`, 2026-11-30) is kept, frozen, as [`medianville-city-plan-spec-v1.1.md`](medianville-city-plan-spec-v1.1.md) and [its JSON](medianville-city-plan-spec-v1.1.json); `plan-v1` was generated from it. The single source the next builds work from: the city plan as data, household addresses (wave 2), the Detailed city view, and the Miniature's district layout. It writes down decisions; it changes no code, no data run, no lab and no lens.

**Schema note.** The data is in [`medianville-city-plan-spec.json`](medianville-city-plan-spec.json), plain JSON, no code. Top-level keys: `version` (`"spec-v3"`), `date`, `changelog`, `schema_note`, `sources`, `totals`, `districts` (keyed `D1`–`D6`: names, era, era kit, form with the lab's generator parameters, `corners`, `counts`, `neighbourhoods_in_run`), `neighbourhoods` (where each run neighborhood sits), `geography` (polylines as the lab's control points, half-widths, names; the park as a polygon), `landmarks` (each with `orgs` and a `match` note, or `"org": "scenery"`), `areas` (the six mapped blocks' extents), `streets`, `lens_attachments` (keyed `block/id`, all 88), `lens_unplaced` (empty), `miniature`, `addressing` (with `mobile_home_parks` and `place_families` since spec-v1.1), and since spec-v1.1 `scale`, `county_line`, `airfield` and `toll_plaza`. **Since spec-v2:** `districts.D2.form` is `{"kind": "pieces"}` with six tracts (`pieces[]`: outline, grid, era, streets), `districts.D3.form` is `{"kind": "communities"}` (`communities`, `phase_styles`, `phases`, `sites`, `holdout_farms`, `rules`), D2 and D3 carry `outline` (a list of polygons) instead of `corners`, `streets.D2` is `by_piece`, and `geography` adds creeks, Weller Reservoir, Brannock Run's floodplain, the north bluff, `terrain`, three boulevards, `interchanges` and the `section-roads` rule. Conventions:

- **Coordinates** are the city plan lab's world meters: **+x east, −z north** (the lab's N button turns the camera to face −z), origin near Downtown. A polyline is the lab's control points; the lab smooths them (centripetal Catmull-Rom, resampled every 25–60 m) and the builds should too.
- **Grid positions** read "D1 block i11 j10": column *i*, row *j* of that district's lab grid, counted from the grid's north-west corner (row 0 is the northern edge). A block's center is `W((i − nx/2 + ½)·bx, (j − nz/2 + ½)·bz)`, where `W(u, v) = (cx + u·cos r − v·sin r, cz + u·sin r + v·cos r)` with the district's `cx, cz, r` (lab line 526). Street line *i* runs north–south at `u = (i − nx/2)·bx`; street line *j* runs east–west at `v = (j − nz/2)·bz`.
- **Organizations**: every `org_id` exists in the v2 `organizations.csv`, and every `org_name` is spelled exactly as there. The same 1,820 organizations, with the same ids, names and districts, are in all 19 v2 days. A place marked **`"scenery"` opens no record**: it may be drawn and may show lens history when tapped, but it never opens an organization or a record sheet.
- **Counts** are from the v2 baseline day (`data/runs/v2/medianville_2027-03-03.zip`) unless a row says otherwise. "Households" excludes group quarters; group-quarters units are one person each.

Sources, and what each was trusted for: the **city plan lab** (`labs/h6-city-plan/index.html`) for geography and layout; **`systems-lens/blocks.json`** (published) for history; the **era kits** (`labs/era-kits/index.html`) for street names, building eras and the look; the **v2 run** for every count, organization and district. Where they disagree, section 9 says what was chosen and why. Decisions read first: 2.4 (real federal names, invented local ones), 2.5 (the simulator is frozen), 2.7 (real and synthetic apart), 3.2, 3.12, 3.13, 4.5, 4.6.

## Changelog

**spec-v3, 2026-12-26: the 1965–90 growth era.** Jason's decisions of Dec 26 ([3.83](../story/decisions.md#383-the-196590-growth-era-is-built-along-the-roads)). Plan-v3 is plan-v2 as it stood, then the changes below, so everything they don't name keeps its place, its look, its building id and its address. The numbers and outlines are in the JSON's `growth_era`, written by [`screenshots/growth-era/src/build_spec_v3.py`](../screenshots/growth-era/src/build_spec_v3.py) from the frozen spec-v2. Sections 1 to 10 below still describe spec-v2 where this entry doesn't change it.

1. **Four new outer-suburb neighborhoods along the roads:** Bellwether (1966–78, west of Millrace on the State Road), Cobblers Green (1968–75, south of Southgate), Whippletree (1984–87, north of Kettle Creek below the bluff) and Windlass (1981–88, east of the interstate by the airport). 1,999 homes in all. Bellwether, Cobblers Green and Windlass each have a strip of eight shops across a parking lot from their mile road. Windlass has rows of six attached homes.
2. **Two garden-apartment complexes beyond the interstate,** in the inner suburbs: Carousel Court in Eastgate (1971, 480 homes) and Gaslight Terrace on Airport Road (1974, 520 homes). Until now those two neighborhoods had shops and offices but no homes.
3. **The inner suburbs fit their ground.** Garfield Park runs to the freight rail, the interstate and the spur; Southgate meets Downtown's streets; Millrace ends at the State Road and the half-mile line; Kettle Creek follows the river and the mile lines. Blocks vary from 150 to 280 m long. Larkin Avenue's own blocks don't move, because they are a mapped block of the Systems lens.
4. **Where the homes come from.** The number of homes in each district is the same as before. The 1,999 come from outer-suburb phases dated 1991–92 (but not Fox Hollow's, nor Stonebridge Walk) and 2006 on, which go back to fields. The 1,000 apartments come out of the inner suburbs' own total.
5. **Addresses move once.** A household or organization whose building still stands keeps its address: 34,131 households and 1,396 organizations. 9,390 households (1,999 in the outer suburbs, the rest in the inner suburbs) and 345 organizations move, all inside their district. No record of any day changes.
6. **The Miniature** has a cell for each new neighborhood.
7. **One street renamed:** Peachtree Street in Dunmore is now Medlar Street (it was waiting for a new plan version; see the [name check](medianville-name-check.md)).

**spec-v2, 2026-12-08.** The city's shape follows A5, the valley city ([3.39](../story/decisions.md#339-a5-the-valley-city-is-the-layout-direction)), which replaced the ring that [3.20](../story/decisions.md#320-a-ring-layout-for-the-city-in-a-later-plan-version) planned and [3.38](../story/decisions.md#338-the-three-ring-layout-drawings-are-a-no-go) turned down, with Jason's four decisions of Dec 8 (3.40–3.43). It changes where things are, not who lives there or what happened: every count stays as spec-v1.1 has it. The JSON carries the same list in `changelog`. How the new geometry was derived is in [`screenshots/spec-v2/src/build_spec_v2.py`](../screenshots/spec-v2/src/build_spec_v2.py); it is drawn, against A5, in [`spec-v2-check.svg`](../screenshots/spec-v2/spec-v2-check.svg).

1. **No more north–south stack** (3.20, 3.39). Downtown keeps its grid, place and blocks. The inner suburbs are six tracts round it on both banks, each on its own grid angle; the outer suburbs are four communities of phases, two south of the city, one on the north uplands and one round a reservoir east of the interstate.
2. **Geography** (section 2). Spec-v1.1's control points stay wherever A5 is within about 200 m: the river through and east of Downtown, the rail through Downtown, the interstate, Hollow Parkway and its toll plaza, the State Road, Ashford Road, Route 9 and County Rd 12. A5 is adopted where it really changes: the Ash River's meander west of Downtown (and the rail west of x −1000, to clear it), Cutler Run upstream of z 1050, nine new creeks besides Brannock Run (eight named, one unnamed), the north bluff, Weller Reservoir, terrain as build data, the spur's east half, the runway 650 m north, three boulevards, six interchanges and a section-road rule.
3. **Larkin and a new creek** (3.40). Larkin's tract stays east of Downtown, as A5 has it. A new creek, **Brannock Run**, runs north past Larkin Avenue's west end and gives it a floodplain. Larkin Avenue runs about 2.1 km from the floodplain east to Ninth Street, where the spur crosses and dead-ends it. The Works site is the tract's north end, by the rail.
4. **County roads into the outer suburbs stay** (3.41). They are not cut: inside a community a mile road is its arterial, toll-free. The Parkway is no longer the only way in, so the Fox Hollow texts that said so are reworded (section 6).
5. **Sycamore Ridge and Willow Bend move to the north uplands** (3.42), across the river.
6. **The smallest lens rewordings the new land needs** (3.43): `larkin/E1` names Brannock Run; `larkin/H3` says "neighborhood" for "district"; the foxhollow summary and `foxhollow/EC1` no longer say the Parkway is the only way in. Each old and new line is in the pull request.
7. **Landmarks** (section 4): the Works site, the Kettle Creek Mobile Home Community, Fox Hollow, Hollow Commons, the school and Wexford Commons move or are sited; Weller Reservoir, three schools, a town center and three holdout farms are added; Brannock Run's floodplain replaces Cutler Run's.
8. **The Miniature** (section 7): the 24 × 18 board's cells redrawn to A5's relative positions, D2 and D3 in several cells each; representative counts unchanged.
9. **Two new conflicts and the deferred items** (sections 9 and 10).

**spec-v1.1, 2026-12-01.** Jason's answers of Nov 30 to the open questions (section 10), two layout changes and the clarifications the wave 2 build needs. The JSON carries the same list in `changelog`.

1. **The countryside stays compressed** (question 1, answer a). "Distances not to scale" goes on the minimap and on the signs at each town's edge; true miles stay in records and tapped details (C20; JSON `scale`).
2. **Checking invented names against real places near the field visits** (question 2): yes, later. Not part of wave 2 (section 10).
3. **Era-kit names with no organization** (question 3, answer a): those buildings take run organizations of the same family in the same district (section 4, "assigned"); era-kit names stay only on closed or historic buildings, such as ghost signs and the Bank of Dunmore (C22).
4. **Run and lens history** (question 4, answer a): Dunmore's banks, grocery and dialysis, Ashford's hospital and the plasma center stay as they are on both sides. The lens text is reworded later, at Jason's lens review (C12, C14, C15).
5. **An airfield** (question 5, answer a): Medianville Regional Airport, east of the interstate opposite D2 (x 5500–7500, z 2000–4000), with one 2 km runway, a terminal and hangars on Airport Road. It opens O1144 Medianville Regional Airport Authority, and belongs to D2's Airport Road neighborhood (section 2; JSON `airfield`).
6. **The county line** (question 6, answer a): straight north–south at x = −6000, drawn on the minimap only, never on the land (C13; JSON `county_line`).
7. **C11, the 1961 spur, bent into Larkin.** It now enters D2 from the east at about z 3350, runs north-west and crosses Larkin Avenue at Ninth Street, so it splits the district as the lens's history says (about 300 homes cleared). No labels on the land.
8. **C1, a real toll plaza.** Booths span Hollow Parkway, with the lanes along its direction of travel at the plaza (the lab's plaza was turned about 30° the wrong way). It opens O1151 Three Rivers Tollway Authority. This contradicts blocks.json foxhollow P1 ("There are no booths"); that text goes on Jason's lens review list, and blocks.json is not edited. The landmark id `d3-toll-gantry` becomes `d3-toll-plaza`.
9. **Clarifications for wave 2:** an organization whose name *begins* with a neighborhood of its own district goes there too (D5's "Dunmore", the town's own name, excepted); D1's neighborhoods are read in a fixed order, with Midtown covering j8–15 outside the others; D6 buildings outside its three named neighborhoods take the district's name, "Open country"; the Kettle Creek and Route 9 mobile home parks have 120 and 48 pads; section 8 gains rule 8, the mapped blocks' pinned households and the frozen map they come from; and `addressing.place_families` counts the organizations by building family, district and neighborhood, so the plan can hold them (sections 3 and 8).

## 1. Summary

Medianville gets two cities over one dataset, and both are drawn from this plan.

**The Detailed city** is one to one: each of the 41,400 households in its own home, each of the 2,099 group-quarters residents in their facility, and each of the 1,741 local organizations in its own building, on the lab's ground: the Ash River, Cutler Run, the freight main line and the old Dunmore rail bed, the interstate and its 1961 spur, Hollow Parkway, the State Road, Route 9 and Ashford Road, at the lab's density. It uses every section of this spec: geography (2), districts and their forms (3), landmarks with their organization ids (4), street names (5) for addresses, lens attachments (6) for tapped details, and the addressing rules (8). Navigation is the lab's district tabs plus a minimap (the six districts, the river, rail and highways, and the camera's footprint).

**The Miniature** stays today's tidy, representative board, where a building stands for many, with tilt-shift on. It keeps a grid, but its six districts become the Detailed city's six, with the same names and the same relative positions, so switching views keeps people oriented. It uses sections 3 (names, counts), 4 (landmarks with organizations, as fixed tiles), 7 (the board) and 6 (lens attachments).

**History lives in the systems lens, not on the land.** Nothing in either city is labeled with its history. A place's history shows in its tapped details or in its lens view; section 6 records which `blocks.json` circumstance belongs to which place.

**New in this plan:** Ash River Park, Downtown's riverfront where Pelham Street meets the Ash River (section 2).

## 2. Geography

All from the lab (lines 486–495) unless noted. The JSON's `geography` holds every control point.

| Feature | Kind | Control points (x, z), first → last | Width | Notes |
|---|---|---|---|---|
| **Ash River** | river | (19000, −3000) → (11400, −1650) → (4500, −650) → (500, −230) → (−2700, 50) → (−3300, 450) → (−4200, 550) → (−5000, 300) → (−5800, 600) → (−7000, 950) → (−8000, 780) → (−15000, 1150) → (−23000, 2400) | half-width 60 m | Flows east to west across the county: past Ashford Mills' mill, along Downtown's north side (Northside is across it), then **since spec-v2** in A5's meander west of Downtown (x −2700 to −7000), and west past Tolliver Valley and north of Dunmore |
| **Cutler Run** | creek | (−200, 8600) → (−1000, 6200) → (−1350, 4000) → (−1550, 2000) → (−1450, 1050) → (−1850, −230); 10 points (spec-v2) | 9 m; greenbelt 75 m | **Since spec-v2** it rises in the south communities and runs north between Southgate and Millrace, its floodplain left unbuilt, into the Ash River west of Downtown (A5's course upstream of z 1050). Larkin's floodplain is now Brannock Run's |
| **Freight main line** | rail, active | (19000, −2000) → (11800, −1200) → (5000, −230) → (200, 110) → (−1000, 120) → (−2500, 720) → (−3800, 1000) → (−5200, 1000) → (−6500, 1250) → (−8200, 1250) → (−13000, −1500) → (−21000, −5600) | 9 m | Beside the river from the east, through Downtown south of the river (it crosses Pelham Street between 1st and 2nd Streets), then north-west out of the county. **Since spec-v2** A5's line between x −1000 and −6500, clear of the meander. Steel bridge where it crosses the river |
| **Old rail bed** (Dunmore branch) | rails lifted | (−8200, 1250) → (−10500, 2050) → (−13000, 2250) → (−15500, 2450) → (−17600, 2300) | 7 m, dirt | Leaves the main line at (−8200, 1250). Built 1879, abandoned 1979 (blocks.json dunmore H1), rails lifted 1983 (era kit line 1651). The elevator stands on it |
| **Interstate** | interstate | (5200, −12000) → (4300, −2500) → (4400, 2800) → (4100, 6000) → (5400, 13000); 8 points | 30 m, on a 6.2 m viaduct | North–south east of Downtown and the suburbs. Unnumbered in every source |
| **I-361 Spur** (1961) | interstate spur | (4400, 2900) → (4260, 2450) → (4099, 2038) → (3650, 1600) → (3050, 1210) → (2450, 960) → (1950, 840) → (1650, 790); 8 points (spec-v2) | 26 m | Name from the era kit's sign (line 1526), which also names its last exit: Exit 4, Downtown. **Since spec-v2** (A5, with 3.40): it leaves the interstate at about z 2900 (the first point snaps to the smoothed interstate), crosses Larkin Avenue at Ninth Street (4099, 2038), dead-ending it, runs north-west through Garfield Park, splitting it, and crosses Brannock Run to Exit 4 at Downtown's east edge |
| **Hollow Parkway** (toll) | toll road | (4150, 5300) → (2600, 5700) → (700, 6350) → (−1500, 7000) → (−3500, 7600) → (−6000, 8000) | 18 m | Name from blocks.json (foxhollow today layer). Leased to a private operator in 2006. **A toll plaza** (spec-v1.1, C1) at (2645, 5687), where the lab put its plaza (the smoothed road's point 31 of 211, about 15% along from the interstate): booths span the roadway under a canopy and the lanes run along the Parkway's direction of travel there. See C1 |
| **State Road** | two-lane state road | (−950, 480) → (−4500, 1500) → (−9000, 1750) → (−14000, 2450) → (−16300, 2650) | 9 m | Downtown's west side to Route 9 Crossroads to Dunmore, where it becomes Elm Street. Name from the era kit (line 1713). The "35 miles on a two-lane highway" of blocks.json dunmore E1 |
| **Route 9** | state route | (−9000, −11000) → (−9000, 12000), straight | 8 m | North–south through open country. Broadband follows it and stops (crossroads E1) |
| **Ashford Road** | old two-lane road | (4250, −900) → (6000, −1250) → (8000, −1450) → (9900, −1250) | 8 m | The lab's "old road east to Ashford Mills" (line 495), **named here**. Bus Route 14 ran on it to Medianville until 2015 (ashford P3) |
| **County Rd 12** | section road | z = 1609, x −24000 → 20000 | 7 m | The lab's one-mile line z = 1 × 1609. Named in blocks.json (crossroads). Crosses Route 9 at **Route 9 Crossroads, (−9000, 1609)**, 141 m south of the State Road. See C8 |
| **Airfield** (spec-v1.1) | regional airfield | runway (6950, 1350) → (6950, 3350); terminal (6420, 2350) (spec-v2) | runway 45 m | Medianville Regional Airport, east of the interstate, inside x 6200–7500, z 1250–3450: **since spec-v2** about 650 m north, with A5. One 2 km runway (18/36), a terminal and five hangars. Airport Road leaves the Airport Road tract and runs east to the terminal. An annex of D2's Airport Road neighborhood; the terminal opens O1144 |
| **County line** (spec-v1.1) | minimap only | x = −6000, z −12000 → 13000 | — | Tolliver County to the west (Dunmore, the crossroads, Tolliver Valley, Route 9), Medianville County to the east. Drawn on the minimap only, never on the land (C13) |
| Section roads | rural mile grid | every 1609.344 m in x and z over x −24000…20000, z −12000…13000 | 7 m | Cut where a 200 m cell is urban (lab lines 731–734): D1, D2, D4, D5, the airfield and Weller Reservoir. **Since spec-v2** not cut in D3: inside a community a mile road is that community's 16 m arterial, toll-free, and the phases stop at it (3.41). North–south lines no longer bridge the Ash River. Near the city (x −6000…9500), south of it a line runs north only to the first of the State Road, the rail or 150 m from the river, and north of it south only to the top of the north bluff; out in the country a line stops 150 m short of the river on each side, so the farms and the Route 9 crossroads keep their roads. Named by rule in section 5 |
| **Brannock Run** (spec-v2) | creek | (1650, 3550) → (1760, 2400) → (1800, 1950) → (1950, 1450) → (2120, 450) → (2250, −320); 8 points | 7 m; greenbelt 75 m | **New** (3.40). Rises south of Garfield Park and runs north past Larkin Avenue's west end, along Downtown's east edge, under the rail and into the Ash River. **Its floodplain** (polygon (1580, 1450), (2000, 1450), (2000, 2700), (1880, 2950), (1600, 2950), (1620, 2250)) is unbuilt lawn and woods; Larkin Avenue's west end touches it. Named here; the name check found no match near Fayetteville, Georgia |
| **Yoder Branch**, **Fox Branch**, **Prairie Run** (spec-v2) | creeks | Yoder (2300, 8600) → (−1000, 5500); Fox (−4600, 8600) → (−2900, 6600) → (−1150, 4900); Prairie (−6600, 5600) → (−2900, 6600) | 5–6 m; greenbelt 75 m | A5's creeks of the south-west community: Yoder Branch and Fox Branch into Cutler Run, Prairie Run into Fox Branch. Fox Branch passes Fox Hollow's north-west side |
| **Shale Run** (spec-v2) | creek | (1800, 3900) → (2900, 5300) → (3900, 7200) → (4400, 8600) | 6 m; greenbelt 75 m | A5's "Stone Creek", **renamed** because the name check found a Stone Creek subdivision in Fayetteville, Georgia. Flows south through the Stonebridge community |
| **Clabber Branch**, **Weller Creek**, **Weller Reservoir** (spec-v2) | creeks and a reservoir | Clabber (6400, 8600) → (5900, 5950); Weller (5900, 5950) → (7900, 3600) → (8700, −1100); reservoir round (5900, 5950), about 800 × 700 m | 6–7 m | A5's lake: Weller Creek dammed for water supply, fed from the south by Clabber Branch, flowing north past the airfield into the Ash River. Lakeshore sits round it. Scenery |
| **Kettle Creek**, **Sycamore Run** (spec-v2) | creeks | Kettle (2900, −5100) → (2300, −2400) → (2000, −330), with an unnamed tributary from (4000, −5100); Sycamore (−1900, −5100) → (−1450, −2400) → (−1500, −320) | 5–7 m | Down off the north uplands into the Ash River: Kettle Creek through the Kettle Creek tract, Sycamore Run (nudged 200 m west of A5 to clear Northside) past the north community's west side |
| **North bluff** (spec-v2) | terrain | (−6500, −1400) → (−2500, −1900) → (600, −2000) → (1200, −2600) → (3500, −2200) → (8000, −2300) → (12500, −3500) | — | The foot of the north uplands; the ground rises about 38 m across it. The north community sits on top. Section roads from the north stop at it |
| **Terrain** (spec-v2) | build data | `geography.terrain`: the formula, eleven knolls and one basin | — | A5's height field in meters: the river valley, the bluff, creek valleys 8 m deep, knolls and the reservoir's basin. Build data: the plan may shade it; it moves no building |
| **Founders, Heritage and Ridgeway Boulevards** (spec-v2) | boulevards | Founders (−4000, 6120) → (−1900, 5950); Heritage (0, 5050) → (3100, 5450); Ridgeway (−1300, −3550) → (2900, −3600) | 14 m, 6 m median | A5's collectors through the south-west, Stonebridge and north communities. Names checked |
| **Interchanges** (spec-v2) | ramps | the interstate at County Rd 14 (z 4828), County Rd 15 (z 6437), County Rd 9 (z −3219), Hollow Parkway, the spur and Ashford Road | ramps 9 m | Diamonds at the mile roads, trumpets at the Parkway and the spur. The land the ramps enclose stays empty |

### Ash River Park (new)

Downtown's riverfront park, **where Pelham Street meets the Ash River**. Jason added it on Nov 30; the name and its riverfront trail come from the era kit, which drew it on Nov 26 (line 1403).

- **Where:** between Water Street (D1 street line j5) and the river's south bank, from Franklin Avenue (i8) to Foundry Avenue (i16), centered on the foot of Pelham Street (i12). The D1 grid is turned 12.6° to the river, so Water Street closes on the bank as it runs east: the park is about 160 m deep at Franklin Avenue, 90 m at Pelham and 20 m at Foundry Avenue.
- **Polygon** (x, z): (−249, 39), (609, −153), then along the bank (605, −172), (493, −169), (382, −162), (271, −154), (160, −147), (49, −139), (−62, −132), (−174, −125), (−284, −117). The bank points take the river's control points linearly; the build clips to the smoothed river.
- **What it holds:** lawn and shade trees, a 3 m riverfront trail with lamps and benches every 40 m, and the Pelham Street bridge at its center. It replaces the warehouse lots the lab would put there; the households and organizations those lots would hold go elsewhere in D1, so no count changes.
- **Records:** scenery. Medianville Parks & Recreation (O1138) keeps its office downtown; the park itself opens no record.

## 3. Districts

Shared figures. Households and group quarters are from `households.csv`, people from `persons.csv`, places from `organizations.csv`, all from the baseline day. The lab's own table (`DIST`, line 452) matches every household and place count here.

| | Lens name | Households | GQ units | Rows in households.csv | People in households | Renters | Owners (mortgage) | Owners (free and clear) | Places |
|---|---|---|---|---|---|---|---|---|---|
| D1 | Downtown | 13,789 | 190 | 13,979 | 30,187 | 7,264 | 3,823 | 2,702 | 489 |
| D2 | Inner suburbs | 8,023 | 220 | 8,243 | 19,389 | 3,048 | 2,938 | 2,037 | 360 |
| D3 | Outer suburbs | 8,352 | 80 | 8,432 | 21,492 | 1,338 | 4,546 | 2,468 | 410 |
| D4 | Satellite city | 5,397 | 1,500 | 6,897 | 12,767 | 1,721 | 2,184 | 1,492 | 278 |
| D5 | Rural town | 3,392 | 60 | 3,452 | 7,845 | 838 | 1,406 | 1,148 | 142 |
| D6 | Open country | 2,447 | 49 | 2,496 | 5,964 | 380 | 1,137 | 930 | 62 |
| **All** | | **41,400** | **2,099** | **43,499** | **97,644** (+ 2,099 in GQ = 99,743) | | | | **1,741** (+ 79 outside = 1,820) |

Places by kind (business / financial / government / nonprofit / religious): D1 389 / 14 / 28 / 19 / 39; D2 311 / 8 / 12 / 5 / 24; D3 365 / 7 / 11 / 5 / 22; D4 233 / 3 / 16 / 10 / 16; D5 105 / 7 / 14 / 6 / 10; D6 49 / 2 / 2 / 0 / 9. Outside Medianville: 34 / 27 / 14 / 4 / 0.

The run's organization names carry **neighborhoods**, and each district's are placed below. An organization whose name ends "– Garfield Park" or "(Garfield Park)" goes in that neighborhood of its own district. Since spec-v1.1, so does one whose name begins with a neighborhood of its own district followed by a space ("Northside Fresh Mart"), the longest such name winning, except D5's "Dunmore", which is also the town's name. The JSON's `addressing.place_families` counts what this rule gives, by building family; each district's `neighbourhoods_in_run` is spec-v1's looser count, kept as published. Where a name carries another district's neighborhood (for example O1740 "Downtown Pediatrics – Crossroads", in D6), it is a brand, not a place, and the run's district wins.

### D1 Downtown (Pelham Street)

- **Era:** the old river grid, 1890s–1920s, with a 1962 civic center and towers from the 1980s. **Era kit:** `pelham` (1900s–1920s: commercial blocks, rowhouses, two-flats, corner stores, courtyard apartments).
- **Position:** the middle of the county, on the Ash River's south bank, with Northside across the river. Grid corners (NW, NE, SE, SW): (−1228, −305), (1348, −882), (1828, 1265), (−748, 1842).
- **Form:** lab grid center (300, 480), rotation −0.22 rad ("turned to the river"), 24 × 20 blocks of 110 × 110 m; avenues every fourth line (i % 4 = 0, j % 4 = 1) 20 m wide, local streets 14 m; signals, sidewalks everywhere. Filled from the center out: the core (within 230 m) towers and offices; to 560 m and on every avenue, shops (12–26 m frontages) and 3–7-story mid-rises; beyond, three-story rowhouses on 6–7.5 m lots (35% hold three flats); past 950 m, houses on 12 m lots; within 30 m of the rail, warehouses (lab lines 585–611).
- **Group quarters:** Harbor House Shelter (O0614), 100; residential treatment (unnamed), 50; group homes (unnamed), 40.
- **Neighborhoods:** Northside (north of the river, j0–4); Riverfront (j5, Water Street and the park); Old Depot (j6–7 west of Pelham, by the rail); Foundry District (j6–8 east of Pelham, by the rail); Courthouse Square (i10–13, j9–11); Downtown (the rest of the core within 560 m); Midtown (j12–15; since spec-v1.1, j8–15 outside the others); College Hill (j16–19). A cell takes the first of these, in this order, that fits.
- **Pelham Street** is the grid's north–south spine avenue, i12. It runs north from the core past Courthouse Square (the Civic Center on its west side, the Municipal Court on its east), the transit center, and the shelter and clinic, crosses the freight line between 1st and 2nd Streets, and meets the river at Ash River Park. The mapped block is Pelham from 2nd to 6th Street, both sides (blocks i11–12, j7–10). The 1962 renewal cleared eleven blocks west of the courthouse: i9–11 × j6–8 and i10–11 × j10.

### D2 Inner suburbs (Larkin Avenue)

- **Era:** postwar tracts of 1946–1963, red-rated in 1938 and cut by the spur in 1961. **Era kit:** `larkin` (1950s: ranch, Cape Cod, small two-story, split-level, duplex; a 2019 infill and a 2009 vacant lot).
- **Position (spec-v2, A5):** six tracts round Downtown, each on its own grid angle, where they were built one at a time: **Garfield Park** (Larkin's tract) east of Downtown between Brannock Run and the interstate; **Millrace** west across Cutler Run, south of the State Road; **Kettle Creek** on the north bank, either side of Kettle Creek below the bluff; **Southgate** up the south road, between the two floodplains; **Eastgate** and **Airport Road** beyond the interstate. The spur splits Garfield Park. The airfield is an annex of Airport Road. The JSON gives each tract an `outline` and the district an `outline` list; `corners` is gone.
- **Form:** each tract is a lab grid of 300 × 84 m blocks (two rows of lots back to back), as spec-v1.1's D2 grid, turned to its own angle; a block is kept when its center is inside the tract's outline and clear of water, rail and highways. North–south arterials every other line, east–west avenues every fourth, 18 m; local streets 12 m. Houses on 16 m lots (setback 6 m, driveways); shops, churches, schools and nursing homes face the avenues; 12–24-unit apartment buildings on the rows that back onto them. The tracts are filled block by block, nearest Downtown's center first (Garfield Park's blocks east of the spur early, so the spur splits a built tract), until the district's households are housed; blocks left over stay fields. A5 drew 44% more room than D2 needs, so the five tracts other than Garfield Park are drawn at 0.86 of A5's size.

| Tract (neighborhood) | Id | Era | Grid center | Turn (rad) | Blocks | Outline |
|---|---|---|---|---|---|---|
| Garfield Park | `garfield-park` | 1946–1958; the Works from 1922; cut by the spur 1961 | (3068, 1377) | 0.03 | 7 × 29 | 12-point outline |
| Millrace | `millrace` | 1948–1960; west of Cutler Run's floodplain, south of the State Road | (-2644, 1779) | 0.12 | 7 × 18 | 7-point outline |
| Kettle Creek | `kettle-creek` | 1950–1963; on the north bank, either side of Kettle Creek below the bluff | (2387, -1622) | -0.08 | 7 × 16 | 6-point outline |
| Eastgate | `eastgate` | 1955–1963; beyond the interstate, south of the rail | (5517, 317) | 0.15 | 6 × 15 | 5-point outline |
| Southgate | `southgate` | 1950–1962; up the south road from Downtown, between the two floodplains | (1029, 2772) | 0.0 | 5 × 19 | 5-point outline |
| Airport Road | `airport-road` | 1952–1963; beyond the interstate, by the airfield | (5528, 1915) | 0.03 | 6 × 16 | 4-point outline |

- **Group quarters:** Maple Glen Nursing & Rehabilitation (O0557), 180 (two buildings of 90), on an avenue row in Garfield Park south of Larkin; group homes (unnamed), 40.
- **Neighborhoods:** each tract is one neighborhood, named as in spec-v1.1; the airfield annex is Airport Road's.
- **Larkin Avenue** (3.40) is Garfield Park's east–west avenue j22. It runs about 2.1 km from line i0, at **Brannock Run's floodplain** on its west end, east to **Ninth Street** (i7, (4099, 2038)), where the spur crosses it and dead-ends it. Juniper Street (j23) backs onto it. The mapped block is Larkin from Brannock Run to Ninth, with Juniper Street (blocks i0–6, j21–23). The **Medianville Works site**, warehouses since 1983, is the tract's north end by the rail (blocks whose center is north of z 560), "at the north end of the neighborhood". The spur runs from Ninth north-west across the tract to Downtown's east edge, so Garfield Park lies on both sides of it.

### D3 Outer suburbs (Fox Hollow)

- **Era:** phases of 1991–2008 on the old dairy farms, with the Parkway from 2006. **Era kit:** `fox` (the builder's five plans, the Ashby, Brookfield, Carlisle, Dalton and Everett, each in elevations A–C, plus the owners' changes).
- **Position (spec-v2, A5):** four contiguous communities of phases. South of the city, threaded by Hollow Parkway: the **Fox Branch community** (Prairie Crossing west of x −3219, Fox Hollow east of it) and the **Stonebridge community** (Stonebridge north of z 5150, Highland Meadows south of it). Across the river on the uplands above the bluff: the **north community**, Sycamore Ridge west of x 1609 and Willow Bend east of it (3.42). East of the interstate: **Lakeshore**, round Weller Reservoir.
- **Form:** each community (JSON `communities`) is split into **phases** (JSON `phases`, 48 of them), each with an outline, a style, a year, a neighborhood and a fill order. A phase lays its own streets in its style (JSON `phase_styles`, below) and never crosses a mile road: the phases stop at the mile roads, which stay as the communities' toll-free arterials (3.41). Phases are built in fill order (by year, then nearer Downtown) until the district's houses and apartments are housed; a phase not reached stays a field. Capacity estimate at A5's measured densities: 8,417 houses for the 7,522 the district needs (8,352 households less the 830-unit apartment queue). A5 drew the communities at 0.6–0.7 of their outlines; spec-v2 draws them at 0.66–0.8 so the houses fit (C25).

| Style | Lot width (m) | Setback (m) | Street spacing (m) | Bend (m) | Fan (°) | Courts / cross streets (m) | What it is |
|---|---|---|---|---|---|---|---|
| rows | [22, 26] | [8, 10] | [80, 92] | [20, 90] | [0, 14] | [380, 520] | Levittown's banana rows: 6–10 parallel streets that bend together and may fan, cross streets every 400–500 m |
| loops | [21, 24] | [8, 10] | [78, 88] | [10, 50] | [0, 8] | [90, 160] | 2000s: rows paired into long loops, courts at the loose ends |
| courts | [24, 28] | [9, 11] | [86, 96] | [30, 120] | [0, 0] | [100, 180] | 1990s: a curving collector with cul-de-sacs both sides, bulbs of 7 pie lots |
| estates | [40, 50] | [14, 20] | [120, 140] | [40, 160] | [0, 0] | [140, 240] | big lots on long courts |

  Garden apartments: 24-unit, three-story buildings (44 × 16 m) round parking courts off one ring drive, in two sites (east by the interstate in Stonebridge; behind Hollow Commons in Fox Hollow). They take the 830-unit apartment queue; the district's other 508 renters rent houses, so its 1,338 renters fit.
- **The greenbelt rules:** no D3 building within a creek's half-width plus 75 m, within 45 m of Hollow Parkway's edge, within 100 m of Weller Reservoir, or within 120 m of the interstate. Phase outlines are drawn inside these already.
- **Sites** (JSON `sites`): Fox Hollow's school, Hollow Commons, three more school campuses, two town centers, five corner strips, two exit clusters of big boxes, the two garden-apartment sites and Wexford Commons. The district's 410 places stand in these sites, then along the boulevards and mile roads beside them; school-family places in the school sites. **Holdout farms** (JSON `holdout_farms`): three dairies that didn't sell, each a D6 farmstead inside its community.
- **Group quarters:** Wexford Commons Senior Living (O0560), 80 assisted-living units, one building, by the Stonebridge town center.
- **Fox Hollow** is the phase `d3-fox-hollow`, (−2470…−1690, 6470…7200), center about (−2100, 6780): a loop, **Fox Hollow Drive**, with six courts, three of them named in the lens: **Bramble Way**, **Thistle Court** and **Larkspur Court**, built from 1996. Hollow Parkway runs along its south side. **Hollow Commons** (2001) is on the Parkway's south side, facing it, about (−2010, 7315); Fox Hollow's elementary school is on the Parkway's north frontage west of the phase, about (−2655, 7155), with no sidewalk along it. Fox Hollow reaches the Parkway, and the Parkway the interstate at its own interchange; the mile roads (Yoder Road among them) reach Fox Hollow toll-free (3.41).

### D4 Satellite city (Mill Street, Ashford Mills)

- **Era:** a 1902 mill village, now the county seat and a college town. **Era kit:** `ashford` (1900s–1920s mill village: pyramid and gable-front cottages, mill duplexes, the 1906 company row on Spindle Street, a 1958 grocery, a 1911 church).
- **Position:** east of Downtown past the interstate, on the Ash River's south bank, reached by Ashford Road. Grid corners: (9958, −1806), (12616, −925), (12042, 806), (9384, −75).
- **Form:** lab grid center (11000, −500), rotation 0.32 rad, 28 × 24 blocks of 100 × 76 m; avenues i % 6 = 0 and j % 5 = 2, 16 m; local streets 11 m. Mill houses on 14 m lots (setback 4 m, no driveways). The mill (180 × 32 m, h 18, flue 55 m) stands at the smoothed river's vertex nearest (11200, −1500), which is (11181, −1616), plus (40, 150): **(11221, −1466)**. The weave shed is at mill + (−40, 60) = (11181, −1406), the jail at mill + (70, 95) = (11291, −1371). The college is at (12020, −370), on a campus of radius 300 m centered at (12100, −350), with dorms of up to 140 beds (lines 698–717).
- **Group quarters:** Wexley College (O1114), 1,100 dorm beds (eight dorms); Medianville County Detention Center (O1130), 240, one building; Cedar Hollow Care Center (O0558), 130 (two buildings); group homes (unnamed), 30.
- **Neighborhoods:** Ashford Mills (i0–13, j0–11: the mill village and the river); Mill Street (i14–16 along Mill Street, j0–11); Ashford East (i17–27: the college); Hospital Hill (i0–16, j12–23).
- **Mill Street** is the north–south street i15, which ends at the mill gate. The mapped block is Mill Street from the mill yard to County Avenue (i14–15, j0–8). On it stand the former hospital (urgent care) and the rent-to-own store; the county courthouse is at County Avenue (i14, j7).

### D5 Rural town (Main Street, Dunmore)

- **Era:** an 1870s–1920s grain-and-rail town whose rail branch ran 1879–1979. **Era kit:** `dunmore` (1870s–1920s farm town: I-house, gable-front-and-wing, foursquare, Queen Anne, Craftsman bungalow, a 1984 single-wide).
- **Position:** the far west, at the end of the State Road and the old rail bed, just south of the Ash River. Grid corners: (−18186, 1820), (−15548, 1925), (−15614, 3580), (−18252, 3475).
- **Form:** lab grid center (−16900, 2700), rotation 0.04 rad, 22 × 18 blocks of 120 × 92 m; avenues at i ∈ {3, 10, 17} and j ∈ {3, 9}, 15 m; local streets 11 m. Houses on 20 m lots (setback 8 m, driveways). The elevator (h 38–50 m) stands on the old rail bed's sixth point from its end, plus (40, −40): about **(−17360, 2277)**. Prairie View mobile home park is 160 pads (16 × 10 from (−15700, 2950), disc of radius 170 m at (−15630, 3070)) on the east edge (lines 719–728).
- **Group quarters:** Prairie View Manor (O0559), 60.
- **Neighborhoods:** Dunmore Square (i8–12, j7–11, around Main and Elm); Dunmore (the rest, with the elevator and Prairie View mobile home park).
- **Main Street** is the north–south avenue i10; **Elm Street** is the east–west avenue j9, which the State Road becomes as it enters town. The square is at Main and Elm. The mapped block is Main Street around the square (i9–10, j7–11), with the elevator and Prairie View.

### D6 Open country (Route 9 Crossroads)

- **Era:** farmsteads of the 1870s–1960s, consolidated 1980–95 ("four operations farm what forty families did"). **Era kit:** `route9` (farmsteads: I-house or 1966 ranch, gambrel and gable barns, machine sheds, corn crib, stave and blue silos, grain bins; the 1962 gas station; the 1889 chapel).
- **Position:** everything outside the five towns, in the box x −24000…20000, z −12000…13000. Its hamlet, Route 9 Crossroads, is west of the city: hamlet center (−9000, 1750), on the State Road; the crossroads itself, Route 9 × County Rd 12, at (−9000, 1609).
- **Form:** a farmstead every 420 m along the one-mile section roads, set 70 m off the road (farmhouse 10 × 12 m, barn 22 × 32 m, a silo on 70% of them). None within 8.2 km of (300, 3000) unless x < −6000 or x > 9500. The hamlet has a gas station, a church, three shops and a ring of up to 24 houses, 40% of them mobile homes (lines 730–760).
- **Group quarters:** H-2A worker housing on three farms. Rivera Produce Farm (O1583): 17 on the baseline day, up to 24. Tolliver Valley Orchards (O1584): 16, up to 24. Bittersweet Greenhouse & Nursery (O1586): 16, up to 23. That is 49 on the baseline day, 27 to 71 across the v2 days. The lab draws these as group homes at the hamlet (C6).
- **Neighborhoods:** Crossroads (within 1.5 km of the crossroads); Route 9 (the corridor beyond the hamlet: since spec-v1.1, within 2 km of Route 9); Tolliver Valley (the Ash River valley west of x = −6000, away from Route 9: since spec-v1.1, everything else west of x = −6000). Since spec-v1.1 the farms east of the county line, in no named neighborhood, take the district's own name, **Open country**; no organization names it.
- The mapped block is everything within 1.5 km of the crossroads.

## 4. Landmarks and named places

Every named place in the four sources, plus the run's organizations that a landmark needs. **Org** gives the organization id(s) that open records; **scenery** opens no record. **Match** says how an organization was tied to a place: *exact* (the place's name is the organization's), or *function* (the source names the place by what it is, such as "the transit center", and the run has exactly one organization that is that). A *candidate* is an organization that could stand in for a scenery place if Jason wants it to (open question 3). **Since spec-v1.1 (question 3, answer a)**, places marked **assigned** take run organizations of the same family in the same district: the candidates first when they are in the landmark's district, then others in sha256 order, preferring the landmark's neighborhood. Their era-kit shop names are not shown; a historic name in stone or a ghost sign stays. They are ordinary representative places in the Miniature, not fixed tiles. Positions are in the JSON (`landmarks[].at`); the table gives the short form.

| Name | District | Year | Where | Org | Source |
|---|---|---|---|---|---|
| **Civic Center** (civic center 80 × 60 m, h 16) | D1 | 1962 | 5th–6th Street, west side of Pelham; D1 block i11 j10; (258, 546) | O1122 City of Medianville (function: the city government's building (era kit sample record "City Clerk, Civic Center")) | lab line 593; blocks.json pelham H1; era kit line 1417 |
| **Medianville Municipal Court** (courthouse) | D1 | — | east side of Pelham, facing the Civic Center; D1 block i12 j10; (366, 522) | O1128 Medianville Municipal Court (function: the courthouse blocks.json names) | blocks.json pelham H1 ("west of the courthouse"); run |
| **The 1962 renewal blocks** (area: surface lots, the garage, the Civic Center plaza) | D1 | 1962 | D1 blocks i9–11 j6–8 and i10–11 j10 (eleven blocks) | — (an area or street: its buildings open their own records) | blocks.json pelham H1, E2 |
| **Five-level garage** (parking garage) | D1 | 1964 | D1 block i11 j8; (210, 331) | O1142 Medianville Parking Authority (function: the city's parking authority runs the county workers' garage) | blocks.json pelham E2 |
| **Transit center** (bus terminal) | D1 | — | Pelham Street at 3rd Street; D1 block i12 j8; (318, 307) | O1139 Medianville Area Transit, O1140 HAT Access Paratransit (function: the transit agency's terminal) | blocks.json pelham today layer, P1 |
| **Shelter, clinic and meal sites**. Blocks.json names two meal programs; the run has one (O0608 Loaves & Fishes Pantry at St. Brigid). The second is not drawn. (area) | D1 | 1988 | Pelham Street between 2nd and 3rd; D1 blocks i12–13 j7; (347, 188) | O0614 Harbor House Shelter, O0562 Good Neighbor Free Clinic, O0608 Loaves & Fishes Pantry at St. Brigid, O0943 St. Brigid Catholic Parish (function: the run's shelter, free clinic and church meal site in D1) | blocks.json pelham S1, H2 ("The shelter on Pelham opened in 1988") |
| **The old department store (plasma center)**. The run's only plasma center is in D2; see conflict C15 (four-story store building) | D1 | 2014 | Pelham Street, east side, 4th–5th; D1 block i12 j9; (342, 414) | scenery; candidate O0657 BioBridge Plasma Center (but it is in D2) | blocks.json pelham EC2 |
| **Office towers and lofts on the rooming-hotel blocks** (area) | D1 | 1979–86; lofts since 2018 | Market Street, 3rd–5th; D1 blocks i13 j8–9 | — (an area or street: its buildings open their own records) | blocks.json pelham H2, EC1 |
| **Pre-1950 walk-ups** (area) | D1 | pre-1950 | Market Street, 5th–7th; D1 blocks i13 j10–11 | — (an area or street: its buildings open their own records) | blocks.json pelham E1 |
| **Corner bank ("Pelham Savings")** (bank building) | D1 | 1909 | Pelham Street at 4th, west side; D1 block i11 j9 | assigned: a D1 bank (shop family); PELHAM SAVINGS stays carved over the door | era kit lines 1396, 1426 |
| **The Pelham (theater)** (theatre) | D1 | 1926 | Pelham Street, west side; D1 block i11 j9 | assigned: a D1 shop-family organization; THE PELHAM stays on the marquee | era kit lines 1396, 1432 |
| **Ellery Building**. Ellery Insurance Agency (O0691) is in D4, not here (12-story office building) | D1 | 1926 | Pelham Street, east side; D1 block i12 j9 | assigned: a D1 office-family organization (O0691, in D4, is not a candidate); ELLERY BUILDING stays carved over the door | era kit lines 1398, 1445 |
| **Branch bank ("First Valley Bank")** (drive-up bank) | D1 | 1974 | Pelham Street, east side; D1 block i12 j9 | assigned: O0630 First Medianville Bank – Courthouse Square | era kit lines 1398, 1461 |
| **Vacant lot (fire, 1978), Hanley's Flour ghost sign** (vacant lot) | D1 | 1978 | D1 block i11 j9 | scenery | era kit lines 1396, 1440 |
| **Public parking lot (Grand Hotel site)** (surface lot) | D1 | 1968 | D1 block i12 j9 | scenery | era kit lines 1398, 1457 |
| **Courtyard apartments**. A residential building: its households are addressed, the building itself opens no organization record (apartment building (homes, addressed in wave 2)) | D1 | 1924 | Market Street; D1 block i13 j9 | scenery | era kit line 1481 |
| **Water Street warehouses**. Those with run warehouse or wholesale tenants open those records; ghost signs Riverside Storage, Ash Valley Furniture, Monarch Seed Co. are scenery (warehouses, some lofts) | D1 | 1904–1924 | Water Street; D1 blocks i6–17 j5 (rail side) | assigned: D1 industrial-family organizations in the warehouses; the ghost signs stay | era kit line 1465; lab line 588 (rail-side warehouses) |
| **Bus shelter on Pelham**. Drawn as a Route 6 shelter (Pelham · Larkin); see conflict C17 (bus shelter) | D1 | — | D1 block i12 j9 | scenery | era kit line 1391 |
| **Ash River Park** (park with riverfront trail) | D1 | 2026 | Water Street from Franklin Avenue (i8) to Foundry Avenue (i16); the foot of Pelham Street | scenery | this spec; era kit line 1403 |
| **Water tower "Medianville"** (water tower) | D2 | — | Garfield Park, near Larkin Avenue (block i1 j21); (2451, 1947) | scenery | era kit line 1527 |
| **Larkin Avenue** (street) | D2 | 1950s; cut 1961 | Garfield Park avenue j22, from Brannock Run's floodplain (i0) east to Ninth Street (i7), about 2.1 km, dead-ended by the spur; (2000, 1975) to (4099, 2038) | — (an area or street: its buildings open their own records) | blocks.json larkin; era kit line 1507; Jason, on a proposal (3.40) |
| **Medianville Works site (warehouses)**. The plant is gone; warehouse buildings on the site carry run wholesale and warehousing tenants (warehouses on the old stamping plant) | D2 | closed 1983 | Works Street by the rail: the Garfield Park blocks north of z 560, the tract's north end | assigned: D2 industrial-family organizations | blocks.json larkin H3 ("at the north end of the neighborhood", 3.43), EC1; today layer "warehouses" |
| **Old Medianville Savings building** (former bank, now a check casher) | D2 | 2009 | Larkin Avenue, Garfield Park block i4 j22; (3348, 2057) | O0651 Greenleaf Check Cashing – Garfield Park (function: "The old Medianville Savings building is a check casher") | blocks.json larkin P1 |
| **The Larkin strip** (area: the only blocks zoned for shops) | D2 | 2011 | Garfield Park blocks i2–6 j21–22 (Larkin Avenue frontages) | O0041 Penny Pine Dollar – Garfield Park (function: the dollar store blocks.json P4 names) | blocks.json larkin P4 |
| **Larkin Drug strip** (four-storefront strip (Larkin Drug, Coin Laundry, Tax Service, Ninth St Barber)) | D2 | 1955 | Larkin Avenue at Ninth Street; Garfield Park block i6 j22 | assigned: four D2 shop-family organizations | era kit line 1517 |
| **Larkin Avenue Methodist** (church) | D2 | 1957 | Larkin Avenue at Ninth Street; Garfield Park block i6 j21 | assigned: O0967 Calvary United Methodist Church, or O0969 Cornerstone United Methodist Church if O0967 is placed elsewhere | era kit line 1518 |
| **Route 6 stop, Larkin at Ninth** (bus stop) | D2 | 2019 | Garfield Park block i6 j22 | O1139 Medianville Area Transit (function: the agency that runs Route 6) | blocks.json larkin H2, P3 |
| **Brannock Run floodplain** (area; spec-v2, was the Cutler Run floodplain) | D2 | — | Brannock Run from the rail to Garfield Park's south edge, x about 1600–2000; Larkin's first blocks back onto it | — (an area or street: its buildings open their own records) | blocks.json larkin E1 (reworded, 3.43); Jason, on a proposal (3.40) |
| **Within 500 ft of the spur** (area) | D2 | — | I-361 Spur ± 152 m inside D2 | — (an area or street: its buildings open their own records) | blocks.json larkin E2 |
| **The red-rated blocks** (area) | D2 | 1938 | Garfield Park blocks i0–6 j20–27 | — (an area or street: its buildings open their own records) | blocks.json larkin H1 |
| **Maple Glen Nursing & Rehabilitation** (nursing home, 180 beds (two buildings of 90)) | D2 | — | Garfield Park, an avenue row south of Larkin (blocks i1–2 j26) | O0557 Maple Glen Nursing & Rehabilitation | run |
| **Medianville Regional Airport** (spec-v1.1; was the authority's office). The airfield answers open question 5 (regional airfield: one 2 km runway, a terminal and hangars) | D2 | — | Airport Road, east of the interstate, an annex of the Airport Road tract; runway x 6950, z 1350–3350; terminal (6420, 2350) (spec-v2, A5: about 650 m north of spec-v1.1) | O1144 Medianville Regional Airport Authority | run; Jason, Nov 30; 3.39 |
| **Kettle Creek Mobile Home Community** (mobile home park, 120 pads) | D2 | — | the Kettle Creek tract, north of the river, on the rows nearest Kettle Creek's east bank | O1179 Kettle Creek Mobile Home Community | run |
| **Fox Hollow** (subdivision: Fox Hollow Drive loop, Bramble Way, Thistle Court, Larkspur Court) | D3 | 1994–2008 | phase `d3-fox-hollow`, x −2470…−1690, z 6470…7200; (−2102, 6784) | — (an area or street: its buildings open their own records) | blocks.json foxhollow; era kit; 3.39 |
| **Hollow Commons**. Its bays take run D3 tenants in the Detailed city; the era kit names (Hollow Pizza, Fox Hollow Cleaners, Smoothie Lab, Family Dental, Mattress Outlet, Tutoring Center) match no organization (seven-bay strip mall) | D3 | 2001 | south side of Hollow Parkway, facing it; site `hollow-commons`; (−2010, 7315) | assigned: seven D3 shop-family organizations; HOLLOW COMMONS stays on the pylon sign | blocks.json foxhollow today layer; era kit line 1585 |
| **Hollow Parkway toll plaza** (spec-v1.1; was a camera gantry) (booths across the roadway under a canopy, lanes along the Parkway, the authority's office beside it) | D3 | 2006 | (2645, 5687), unchanged | O1151 Three Rivers Tollway Authority (function: the run's toll operator) | lab line 829 (plaza position, turned to the road in spec-v1.1); era kit line 1587; Jason, Nov 30 (C1). Since spec-v2 the county roads also reach Fox Hollow toll-free (3.41); the toll, plaza, plate cameras and mailed bill stay |
| **Fox Hollow's elementary school**. O1081 "Fox Hollow Elementary School" is in D1 in the run; see conflict C16 (school) | D3 | — | Hollow Parkway frontage, north side, with no sidewalk along it; site `fox-hollow-school`; (−2655, 7154) | O1092 Mill Street Elementary School (Fox Hollow) (function: the D3 school whose name carries "Fox Hollow") | blocks.json foxhollow today layer, P3 |
| **Kettle and Yoder dairies (subdivided 1994–2008)** (area: history only, nothing drawn) | D3 | 1994–2008 | `d3-fox-hollow` and the Fox Hollow phases beside it | — (an area or street: its buildings open their own records) | blocks.json foxhollow H1 |
| **Stormwater pond** (pond) | D3 | — | Fox Hollow | scenery | era kit line 1576 |
| **Water tower "Fox Hollow"** (water tower) | D3 | — | Fox Hollow | scenery | era kit line 1588 |
| **Wexford Commons Senior Living** (assisted living, 80 units) | D3 | — | Stonebridge, by the town center; site `wexford-commons`; (2100, 4780) | O0560 Wexford Commons Senior Living | run |
| **Weller Reservoir** (spec-v2; reservoir with a greenbelt) | D3 | — | east of the interstate, Lakeshore round it; about (5900, 5950) | scenery | A5; 3.39 |
| **Three more elementary schools** (spec-v2: Stonebridge's, the uplands', Lakeshore's) | D3 | — | sites `stonebridge-school`, `uplands-school`, `lakeshore-school` | assigned: D3 school-family organizations | A5; 3.39 |
| **Stonebridge Town Center** (spec-v2; grocery-anchored center) | D3 | — | site `stonebridge-town-center` | assigned: D3 shop-family organizations | A5; 3.39 |
| **Holdout farms** (spec-v2; three dairies that didn't sell) | D6 | — | JSON `holdout_farms`, one in each of three communities | assigned: D6 farm-family organizations | A5; 3.39 |
| **Ashford Mills**. Closed; the ghost sign reads ASHFORD MILLS COTTON CO. (textile mill 180 × 32 m, h 18; weave shed; flue 55 m) | D4 | 1902–1998 | (11221, -1466) | scenery | lab lines 699–702 (name on 701); blocks.json ashford H1; era kit lines 1613–1614 |
| **Medianville County Detention Center** (jail 70 × 40 m, 240 beds) | D4 | 2004 | (11291, -1371) | O1130 Medianville County Detention Center | lab line 704; blocks.json ashford P1 |
| **Mill houses along the river** (area) | D4 | 1902–1925 | D4 blocks j0–3 near the mill | — (an area or street: its buildings open their own records) | blocks.json ashford H1 |
| **Company row, Spindle Street** (company row houses (homes, addressed in wave 2)) | D4 | 1906 | Spindle Street | scenery | era kit line 1172 |
| **Wexley College** (college 70 × 34 m and dorms of up to 140 beds (8 dorms for 1,100)) | D4 | — | (12020, -370); campus r 300 m at (12100, -350) | O1114 Wexley College | lab lines 707–710 (name "Ashford State College" on 710); blocks.json ashford EC1; run |
| **Ashford Arms Apartments** (apartment building) | D4 | — | near the campus, Ashford East | O1183 Ashford Arms Apartments | blocks.json ashford today layer; run |
| **Former hospital, urgent care** (60-bed hospital building, part in use) | D4 | 2017 | Mill Street; D4 block i15 j5; (11298, -922) | O0434 PromptCare Urgent Care – Ashford Mills (function: "An urgent care clinic stayed in part of the building") | blocks.json ashford E1 |
| **Rent-to-own store on Mill Street** (store) | D4 | 2010s | Mill Street; D4 block i15 j4 | O0125 EasyKeep Rent-to-Own (Ashford Mills) (function) | blocks.json ashford EC2 |
| **Pay-advance app kiosk on Mill Street** (kiosk) | D4 | 2010s | D4 block i15 j4 | scenery | blocks.json ashford EC2 |
| **Medianville Regional Medical Center**. See conflict C14 (hospital) | D4 | — | Hospital Hill, D4 blocks i4–8 j16–20; (10133, -267) | O0427 Medianville Regional Medical Center | run |
| **Medianville County Courthouse** (courthouse (county seat)) | D4 | — | County Avenue at Mill Hill Street; D4 block i14 j7; (11155, -809) | O1127 Medianville County Courthouse, O1125 Medianville County Government | run |
| **Cedar Hollow Care Center** (nursing home, 130 beds (two buildings)) | D4 | — | Hospital Hill | O0558 Cedar Hollow Care Center | run |
| **Mill Hill Grocery** (grocery) | D4 | 1958 | Mill Street | assigned: a D4 shop-family organization | era kit line 1627 |
| **Mill Hill Baptist** (church) | D4 | 1911 | Mill Hill Street | assigned: a D4 church | era kit line 1632 |
| **Water tower "Ashford"** (water tower) | D4 | — | — | scenery | era kit line 1620 |
| **Main Street** (street) | D5 | 1870s–1920s | D5 avenue i10 | — (an area or street: its buildings open their own records) | blocks.json dunmore; era kit line 1661 |
| **Dunmore Farmers Cooperative Elevator** (grain elevator, h 38–50 m; the FARMERS CO-OP office beside it) | D5 | 1949 | (-17360, 2277) | O1257 Dunmore Farmers Cooperative Elevator (function: the era kit and lab call it "Dunmore Co-op elevator"; the painted sign may still read DUNMORE CO-OP) | lab line 720; blocks.json dunmore H1, today layer; era kit line 1651 |
| **Prairie View mobile home park**. Not an organization in the run; Prairie View Manor (O0559) is the nursing home (mobile home park, 160 pads) | D5 | 2019 | (-15630, 3070) | scenery | lab lines 722–723 ("Meadowlark" on 723); blocks.json dunmore EC1 |
| **Former bank branch ("Bank of Dunmore")**. See conflict C12 (closed bank building) | D5 | 2016 | Main Street at Elm; D5 block i10 j9 | scenery | blocks.json dunmore EC2; era kit line 1662 sign |
| **Former independent grocery**. See conflict C12 (closed store) | D5 | 2014 | Main Street; D5 block i10 j10 | scenery | blocks.json dunmore EC3 |
| **The two dollar stores** (stores) | D5 | 2013 | Main Street (Dunmore Square) and Elm Street east (Dunmore) | O0048 Penny Pine Dollar – Dunmore Square, O0049 Penny Pine Dollar – Dunmore (function) | blocks.json dunmore EC3 |
| **The two ATMs** (ATMs) | D5 | — | Main Street | scenery | blocks.json dunmore EC2 |
| **Tolliver County Courthouse** (courthouse (county seat)) | D5 | — | Main Street at Elm (the square); D5 block i9 j9; (-17082, 2739) | O1129 Tolliver County Courthouse, O1126 Tolliver County Government | run |
| **Town of Dunmore** (town hall) | D5 | — | D5 block i9 j8; (-17078, 2647) | O1124 Town of Dunmore | run |
| **Prairie View Manor** (nursing home, 60 beds) | D5 | — | Dunmore, east side | O0559 Prairie View Manor | run |
| **First Lutheran** (church) | D5 | 1896 | Elm Street at Walnut Street | assigned: O1017 Bethel Lutheran Church (Dunmore) | era kit line 1654 |
| **Main Street shop signs (era kit)** (Dunmore Feed & Seed, Main Street Cafe, Bauer Hardware, VFW Post 3412, Prairie Pharmacy, Dollar Stop, The Gazette, Antiques) | D5 | — | Main Street | assigned: eight D5 shop-family storefronts, O0132 Dunmore Feed & Pet, O0261 Main Street Perk, O0161 Whitcomb Hardware and O0090 Dunmore Drug first | era kit line 1662 |
| **Water tower "Dunmore"** (water tower) | D5 | — | — | scenery | era kit line 1652 |
| **Route 9 Crossroads** (hamlet) | D6 | — | (-9000, 1609) | — (an area or street: its buildings open their own records) | blocks.json crossroads; lab line 737 |
| **Store and post office** (general store with a contract post office) | D6 | — | (-8960, 1790) | O0037 Crossroads General Store, O1160 U.S. Post Office – Crossroads (contract unit) | blocks.json crossroads today layer |
| **Crossroads Gas & Grocery** (gas station) | D6 | 1962 | (-8970, 1720) | assigned: O0196 Crossroads Quick Stop | era kit line 1710; lab line 737 |
| **Crossroads Chapel ("the church at the crossroads")** (church with cemetery) | D6 | 1889 | (-9040, 1710) | assigned: O1020 Covenant United Methodist Church; the 1889 date stone stays | blocks.json crossroads S1; era kit line 1711 |
| **Former crossroads pharmacy** (closed store) | D6 | 2018 | (-9045, 1795) | scenery | blocks.json crossroads EC2 |
| **Penny Pine Dollar – Crossroads** (store) | D6 | — | (-8920, 1718) | O0050 Penny Pine Dollar – Crossroads | run |
| **Route 9 Mobile Home Park** (mobile home park) | D6 | — | the lab's ring of hamlet houses, 40% mobile homes; (-9150, 1500) | O1185 Route 9 Mobile Home Park | blocks.json crossroads today layer; run |
| **Packing shed** (seasonal packing shed) | D6 | — | beside a farm on County Rd 12 | scenery; candidate O1592 Tolliver Valley Packing Co. (but it is in D5) | blocks.json crossroads EC1 |
| **Rivera Produce Farm and its worker housing** (farm; H-2A housing for up to 24) | D6 | — | County Rd 12 west of Route 9; (-11000, 1680) | O1583 Rivera Produce Farm | run (households.csv notes) |
| **Tolliver Valley Orchards and its worker housing** (orchard; H-2A housing for up to 24) | D6 | — | Tolliver Valley, on the Ash River's south bank; (-7200, 1250) | O1584 Tolliver Valley Orchards | run |
| **Bittersweet Greenhouse & Nursery and its worker housing** (greenhouses; H-2A housing for up to 23) | D6 | — | Route 9 south of the crossroads; (-8850, 2600) | O1586 Bittersweet Greenhouse & Nursery | run |
| **Halloran farm** (farmstead) | D6 | 1914 | on Route 9 | assigned: a D6 farm-family organization | era kit line 1703 |
| **Okafor farm** (farmstead) | D6 | 1931 | on Route 9 | assigned: O1589 Okafor Pastured Poultry | era kit line 1704 |
| **Redstone Quarry** (quarry) | D6 | — | (-12000, 4500) | O1172 Redstone Quarry | run |

## 5. Streets

The rule: names come from the sources where they exist (blocks.json first, then the era kits, then the lab). The rest are **proposed here**, from plain common words that read as American street names, and are **unchecked against real places** (open question 2). **No street name is used in two districts**, counting the name without its Street, Avenue or Road (the generator checks this). The JSON (`streets`) gives every grid line's name.

| District | From the sources | Proposed here |
|---|---|---|
| D1 | **Pelham Street** (i12, the spine avenue; blocks.json, era kit), **Water Street** (j5, the riverside avenue; era kit), **Market Street** (i13; era kit), **4th Street** (j9) and **5th Street** (j10; era kit) | North–south, west to east: Depot Avenue, Cedar, Locust, Chestnut, Union Avenue, Spruce, Poplar, Laurel, Franklin Avenue, Church, Mulberry, Court Street, *Pelham*, *Market*, Commerce, Hickory, Foundry Avenue, Beech, Magnolia, Catalpa, Lincoln Avenue, Hawthorn, Dogwood, Sassafras, East End Avenue. East–west, from the river south: *Water Street*, then **1st to 8th Streets** (j6–13), then College Avenue, Garden, Fairview, College Hill Avenue, Summit, Prospect, Hilltop. North of the river: River Street, North Water Street, North 1st to North 3rd |
| D2 | **Larkin Avenue** (Garfield Park j22; blocks.json, era kit), **Juniper Street** (j23; era kit), **Ninth Street** (Garfield Park i7; era kit) | Each tract names its own lines (JSON `streets.D2.by_piece`). Garfield Park keeps spec-v1.1's D2 names where it can: north–south Linden Avenue, Birch, Garfield Avenue, Hazel, Maplewood Avenue, Rowan, Aspen, *Ninth*; east–west, from the rail south, Rail Street, Clover, Works Street, Kettle Street, Fern, Primrose, Ironworks Avenue, Violet, Aster, Daisy, Garfield Park Avenue, Iris, Lilac, Peony, Midway Avenue, Tulip, Zinnia, Marigold, Overpass Avenue, Heather, Bluebell, Camellia, *Larkin*, *Juniper*, Dahlia, Gardenia, Clearview Avenue, Hyacinth, Jasmine, Brannock Road. Millrace Road, Eastgate Avenue, Kettle Creek Avenue, Southgate Avenue and Airport Road are each tract's first line; the other tracts take flowers, gems and sky words in turn, none used in spec-v1.1 outside D2 |
| D3 | **Fox Hollow Drive** (blocks.json "Fox Hollow Dr"), **Bramble Way**, **Thistle Court**, **Larkspur Court** (era kit), **Hollow Parkway** (blocks.json) | Each phase names its own streets: its loop or collector "‹neighbourhood› ‹phase word› Drive / Lane / Circle / Trail / Way", its courts for wildflowers and birds, rows-style phases "‹phase word› North / Middle / South Drive". The three boulevards are **Founders**, **Heritage** and **Ridgeway Boulevard**. A mile road inside a community is a D3 arterial, a Road (north–south: Hayfield, Crossing, Dairy, Yoder, Bramble, Stonebridge, Highland, Lakeshore, Far East) or a Parkway (east–west: Upland, Ridge Line, Stonebridge, Prairie Crossing, Meadows); outside the communities the same line is D6's County Rd or Township Rd |
| D4 | **Mill Street** (i15; blocks.json, era kit), **Spindle Street** (j1, the 1906 company row), **Cotton Street** (j3; era kit) | North–south: textile words near the mill (Bobbin, Loom, Shuttle, Card, Reel, Weave, Dye, Warp), conifers on Hospital Hill (Pine, Fir, Tamarack, Larch, Hemlock), Weaver Avenue (i12), Mill Hill Street (i14), Westside and Eastside Avenues at the edges, and campus words in Ashford East (Belltower Avenue, Campus Drive, Wexley Street, Scholar, Ivy, Commons, Quad, Gate). East–west: Riverside Street, *Spindle*, Front Avenue, *Cotton*, cloth names (Linen, Flax, Wool, Calico, Gingham, Muslin), County Avenue (j7), then hill words up Hospital Hill (Hillcrest, Ridge Avenue, Overlook, Crest, Vista, Bluff, Upland Avenue, Knoll, Terrace, Pleasant, Valley View, Glen Avenue, Orchard, Southview). No numbered streets |
| D5 | **Main Street** (i10; blocks.json, era kit), **Elm Street** (j9), **Oak Street** (j8), **Walnut Street** (i11; era kit) | West Street, Railroad Street (by the rail bed), Grain Street, Ironwood Lane, East Street, Prairie Avenue (j3), Maple Street, Ash Street, and tree names not used elsewhere (Box Elder, Cottonwood, Hackberry, Osage, Buckeye, Sumac, Redbud, Persimmon, Pawpaw, Basswood Lane) |
| D6 | **Route 9**, **County Rd 12** (blocks.json), **State Road** (era kit) | East–west section lines are County Rd (11 + z/1609): County Rd 4 in the north to County Rd 19 in the south, so z = 1609 is County Rd 12. North–south section lines are Township Rd (15 + x/1609), 1 in the west to 27 in the east |
| Highways | **I-361 Spur** (era kit), **Hollow Parkway**, **State Road**, **Route 9** | the **Interstate** (no number in any source); **Ashford Road** |
| Creeks (spec-v2) | **Cutler Run** (lab), **Kettle Creek** (run, a neighborhood's name) | **Brannock Run**, **Yoder Branch** (for the Yoder dairy), **Fox Branch**, **Prairie Run**, **Shale Run**, **Clabber Branch**, **Weller Creek** and **Weller Reservoir**, **Sycamore Run**; Kettle Creek's tributary is unnamed. Checked by [the name check's method](medianville-name-check.md#wave-3v-spec-v2-names) (3.40); A5's *Stone Creek* is a real subdivision and creek name near Atlanta and became Shale Run |

Not used, and why: *Fox Hollow Parkway* and *Fox Hollow Tollway* (era kit, lines 1585 and 1587) give way to blocks.json's Hollow Parkway (C1). The *BUS 7* sign (era kit line 1391) gives way to blocks.json's route numbers (C17). Downtown's numbered streets stop at 8th, so that D2's **Ninth Street** (era kit) is the only Ninth in the city, and no other district numbers its streets (C18).

**Addresses** read "‹number› ‹street›, ‹neighbourhood›" in the Detailed city, with the postal town: Medianville for D1, D2 and D3 (Fox Hollow is unincorporated, but its mail goes through Medianville), Ashford Mills for D4, Dunmore for D5, and Crossroads for D6, which has its own contract post office (O1160). Numbering is in section 8.

## 6. Lens circumstances by place

Every one of the 88 circumstances in `blocks.json` (54 on the blocks, 34 across their districts) is attached; **none is unplaced**. Attach kinds:

- **landmark**: shows in that place's tapped details.
- **area**: shows for every building in the area.
- **mapped block**: shows for every building in the block's extent (`areas` in the JSON).
- **geography**: shows when a road, rail line or river is tapped.
- **district**: shows for every place in the district, as the lens's district tier already does (decision 4.6).

A scenery landmark can still carry a circumstance: tapping it shows the history and no record. Nothing is ever drawn as a label on the land.

| Circumstance | Tier | Year | Title | Attaches to | Kind | Evidence |
|---|---|---|---|---|---|---|
| `pelham/H1` | block | 1962 | Urban renewal clears the Pelham rowhouses | The 1962 renewal blocks; Civic Center | area + landmark | — |
| `pelham/H2` | block | 1979–86 | The rooming hotels come down | Office towers and lofts on the rooming-hotel blocks | area | — |
| `pelham/EC1` | block | since 2018 | Rents up 40 percent as offices become lofts | Office towers and lofts on the rooming-hotel blocks | area | — |
| `pelham/EC2` | block | 2014 | A plasma center in the old department store | The old department store (plasma center) | landmark (scenery) | — |
| `pelham/P1` | block | 2021 | Night buses end at 11 p.m. | Transit center | landmark | — |
| `pelham/P2` | block | state law | Landlord law: late fees and fast evictions | mapped block d1-pelham-block | mapped block | — |
| `pelham/E1` | block | pre-1950 | Walk-ups with no laundry hookups | Pre-1950 walk-ups | area | — |
| `pelham/E2` | block | 1964 | Parking where the homes stood | Five-level garage; The 1962 renewal blocks | landmark + area | — |
| `pelham/S1` | block | 1988 on | Services clustered downtown | Shelter, clinic and meal sites | area | — |
| `pelham/S2` | block | today | Doubling up | mapped block d1-pelham-block | mapped block | — |
| `pelham/DW1` | district | 2025 | Fees fall on thin balances | all of D1 | district | E009, E011 |
| `pelham/DW2` | district | 2025 | Buses that don't come | all of D1; Transit center | district | E041, E043 |
| `pelham/DW3` | district | 2024 | Schedules with little notice | all of D1 | district | E040, E046 |
| `pelham/DH1` | district | 1949–1974 | Renewal and highways through downtown | all of D1; The 1962 renewal blocks; I-361 Spur | district | — |
| `pelham/DE1` | district | ongoing | Pavement holds the heat | all of D1 | district | — |
| `larkin/H1` | block | 1938 | Rated “hazardous” on the 1938 appraisal map | The red-rated blocks | area | — |
| `larkin/H3` | block | 1983 | Medianville Works closes | Medianville Works site (warehouses) | landmark (scenery) | — |
| `larkin/H2` | block | 1961 | The interstate spur goes through | I-361 Spur; Larkin Avenue | geography | — |
| `larkin/E1` | block | today | Brannock Run floodplain (spec-v2, 3.43; was Cutler Run floodplain) | Brannock Run floodplain | area | — |
| `larkin/E2` | block | today | Highway air | Within 500 ft of the spur | area | — |
| `larkin/P1` | block | 2009 | The last bank branches close | Old Medianville Savings building | landmark | — |
| `larkin/EC1` | block | today | Hourly work, short-notice schedules | Medianville Works site (warehouses) | area | — |
| `larkin/P2` | block | state law | State rules on check cashing and payday loans | mapped block d2-larkin-block | mapped block | — |
| `larkin/P3` | block | 2019 | Route 6 service cut | Route 6 stop, Larkin at Ninth | landmark | — |
| `larkin/P4` | block | 2011 | Zoning and the missing grocery | The Larkin strip | area | — |
| `larkin/S1` | block | 1990s on | An immigrant gateway | mapped block d2-larkin-block | mapped block | — |
| `larkin/S2` | block | today | Church savings circles | mapped block d2-larkin-block; Larkin Avenue Methodist | mapped block | — |
| `larkin/DW1` | district | 2016 | High-cost lenders fill the gap | all of D2; The Larkin strip | district | E019 |
| `larkin/DW2` | district | 2024 | Behind on the utility bill | all of D2 | district | E082 |
| `larkin/DW3` | district | 2017 | Check cashers chosen on purpose | all of D2; Old Medianville Savings building | district | E014, E015 |
| `larkin/DW4` | district | 2026 | Local routes thinned | all of D2; Route 6 stop, Larkin at Ninth | district | E067 |
| `larkin/DH1` | district | 1930s | Neighborhoods graded for lending | all of D2; The red-rated blocks | district | — |
| `larkin/DE1` | district | 1945–1970 | Postwar houses getting old | all of D2 | district | — |
| `foxhollow/H1` | block | 1994–2008 | The dairy farms are subdivided | Kettle and Yoder dairies (subdivided 1994–2008) | area | — |
| `foxhollow/P1` | block | 2006 | The Parkway: a private toll road | Hollow Parkway; Hollow Parkway toll plaza | geography + landmark | — |
| `foxhollow/P2` | block | 1996 | An HOA for every new subdivision | mapped block d3-fox-hollow-pod | mapped block | — |
| `foxhollow/P3` | block | today | Unincorporated: no city services | mapped block d3-fox-hollow-pod | mapped block | — |
| `foxhollow/EC1` | block | today | Jobs 13 miles away, two cars needed | Hollow Parkway | geography | — |
| `foxhollow/EC2` | block | 2026 | The reassessment raises escrow | mapped block d3-fox-hollow-pod | mapped block | — |
| `foxhollow/E1` | block | 1990s | Cul-de-sacs, no sidewalks or bus | mapped block d3-fox-hollow-pod | mapped block | — |
| `foxhollow/S1` | block | today | The activity economy | mapped block d3-fox-hollow-pod | mapped block | — |
| `foxhollow/DW1` | district | 2025 | Child care priced like rent | all of D3 | district | E081 |
| `foxhollow/DW2` | district | 2025 | Caring for parents from a distance | all of D3 | district | E048, E049 |
| `foxhollow/DW3` | district | 2025 | Errands that still need a counter | all of D3 | district | E084, E085, E086 |
| `foxhollow/DH1` | district | 1956 | Interchanges reach the farms | all of D3; Interstate | district | — |
| `foxhollow/DE1` | district | 2001–2016 | Zoned for driving | all of D3 | district | — |
| `ashford/H1` | block | 1998 | Ashford Mills closes | Ashford Mills; Mill houses along the river | landmark (scenery) + area | — |
| `ashford/P1` | block | 2004 | The county jail goes into the mill yard | Medianville County Detention Center | landmark | — |
| `ashford/P2` | block | contract | Jail phone and commissary contracts | Medianville County Detention Center | landmark | — |
| `ashford/P3` | block | 2015 | The bus to Medianville is cut | Ashford Road | geography | — |
| `ashford/EC1` | block | today | The college is the biggest employer | Wexley College | landmark | — |
| `ashford/EC2` | block | 2010s | Rent-to-own and pay advances on Mill Street | Rent-to-own store on Mill Street; Pay-advance app kiosk on Mill Street | landmark | — |
| `ashford/E1` | block | 2017 | The hospital closes; urgent care stays | Former hospital, urgent care | landmark | — |
| `ashford/S1` | block | today | Families who visit the jail | Medianville County Detention Center | landmark | — |
| `ashford/DW1` | district | 2027 | Paperwork that ends coverage | all of D4 | district | E023, E024, E025, E030 |
| `ashford/DW2` | district | 2025 | Hours that won't hold still | all of D4 | district | E026, E027, E031 |
| `ashford/DW3` | district | 2024 | Raises that cost more than they pay | all of D4 | district | E066 |
| `ashford/DW4` | district | 2018 | The car as collateral | all of D4 | district | E061, E063, E064 |
| `ashford/DH1` | district | 1979–2010 | The factories close | all of D4; Ashford Mills | district | — |
| `ashford/DE1` | district | ongoing | Empty mills and old ground | all of D4; Ashford Mills | district | — |
| `dunmore/H1` | block | 1979 | The railroad is abandoned | Old rail bed (Dunmore branch); Dunmore Farmers Cooperative Elevator | geography + landmark | — |
| `dunmore/EC1` | block | 2019 | The park is sold to an investor | Prairie View mobile home park | landmark (scenery) | — |
| `dunmore/EC2` | block | 2016 | The last bank branch closes | Former bank branch ("Bank of Dunmore"); The two ATMs | landmark (scenery) | — |
| `dunmore/EC3` | block | 2014 | Dollar stores replace the grocery | The two dollar stores; Former independent grocery | landmark | — |
| `dunmore/P1` | block | state program | The state pays Medicare premiums for low incomes | mapped block d5-main-street-block | mapped block | — |
| `dunmore/P2` | block | state rates | Medicaid home care rates | mapped block d5-main-street-block | mapped block | — |
| `dunmore/E1` | block | today | Thirty-five miles to the hospital | State Road | geography | — |
| `dunmore/S1` | block | today | Aging in place | mapped block d5-main-street-block | mapped block | — |
| `dunmore/DW1` | district | 2023 | Cash where the banks left | all of D5; Former bank branch ("Bank of Dunmore") | district | E011, E014 |
| `dunmore/DW2` | district | 2016 | Home care hours go unfilled | all of D5 | district | E053, E054, E055 |
| `dunmore/DW3` | district | 2024 | Called in on a day off | all of D5 | district | E040, E047 |
| `dunmore/DW4` | district | 2026 | Dialysis an hour away | all of D5 | district | E051, E052 |
| `dunmore/DH1` | district | 1935–today | Fewer, bigger farms | all of D5 | district | — |
| `dunmore/DE1` | district | ongoing | Homes on rented land | all of D5; Prairie View mobile home park | district | — |
| `crossroads/H1` | block | 1980–95 | The farm crisis | mapped block d6-crossroads-block | mapped block | — |
| `crossroads/EC1` | block | today | Patchwork work | mapped block d6-crossroads-block; Packing shed | mapped block | — |
| `crossroads/EC2` | block | 2018 | The pharmacy closes | Former crossroads pharmacy | landmark (scenery) | — |
| `crossroads/P1` | block | today | No public transit in the county | mapped block d6-crossroads-block | mapped block | — |
| `crossroads/P2` | block | 2009 | School districts consolidated | mapped block d6-crossroads-block | mapped block | — |
| `crossroads/E1` | block | today | Broadband stops at Route 9 | Route 9 | geography | — |
| `crossroads/E2` | block | today | Eleven miles to town | State Road | geography | — |
| `crossroads/S1` | block | today | Church ride lists | Crossroads Chapel ("the church at the crossroads") | landmark (scenery) | — |
| `crossroads/DW1` | district | 2024 | A pharmacy desert | all of D6; Former crossroads pharmacy | district | E056, E057 |
| `crossroads/DW2` | district | 2022 | Prices at the counter, debt after | all of D6 | district | E058, E059, E060 |
| `crossroads/DW3` | district | 2024 | Caregivers on the road | all of D6 | district | E050 |
| `crossroads/DW4` | district | 2025 | Seasonal guest workers | all of D6; Rivera Produce Farm and its worker housing; Tolliver Valley Orchards and its worker housing; Bittersweet Greenhouse & Nursery and its worker housing | district + landmarks | E087, E088 |
| `crossroads/DH1` | district | 1980s | The farm crisis | all of D6 | district | — |
| `crossroads/DE1` | district | 1940–today | Services consolidated far away | all of D6 | district | — |

Unplaced: none.

## 7. The Miniature layout

**Since spec-v2 (3.39)** the board stays **24 × 18 tiles**, north up, but its cells are no longer four columns by three rows: each is a free rectangle at A5's relative position (JSON `miniature.cells`). D2 and D3 take several cells each, one per tract or community, so Garfield Park sits east of Downtown, the north uplands across the river, and the three south communities below. A district's representative homes and places are shared among its cells in proportion to the households of the neighborhoods each cell lists (`neighbourhoods`); a district with one cell keeps them all. Tiles in no cell are fields. Spec-v1.1's layout is in [its frozen copy](medianville-city-plan-spec-v1.1.md#7-the-miniature-layout).

```
   x: 0         10        20
 0 ffffffffff333333ffffffff
 1 ffffffffff333333ffffffff
 2 ffffffffff333333ffffffff
 3 ffffffffff333333ffffffff
 4 ffffffffff1111122·224444
 5 55556666··1111122·224444
 6 555566662211111222224444
 7 555566662211111222224444
 8 555566662211111222224444
 9 555566662211111222224444
10 55556666··11111······fff
11 ffffff·····22····3333fff
12 ffffff·····22····3333fff
13 ffffff3333333333·3333fff
14 ffffff3333333333·3333fff
15 ffffff3333333333·3333fff
16 ffffff3333333333·····fff
17 ffffff3333333333·····fff
```

1–5: D1–D5; 6: the Crossroads (D6); f: D6 farms; ·: fields.

| Cell | District | Tiles (x, y, w, h) | What it is |
|---|---|---|---|
| `farms-nw` | D6 | (0, 0, 6, 5) | farms |
| `farms-n` | D6 | (6, 0, 4, 5) | farms |
| `uplands` | D3 | (10, 0, 6, 4) | town: the north uplands community |
| `farms-ne` | D6 | (16, 0, 8, 4) | farms |
| `dunmore` | D5 | (0, 5, 4, 6) | town |
| `crossroads` | D6 | (4, 5, 4, 6) | Route 9 Crossroads hamlet |
| `millrace` | D2 | (8, 6, 2, 4) | town: Millrace |
| `downtown` | D1 | (10, 4, 5, 7) | town |
| `kettle-creek` | D2 | (15, 4, 2, 2) | town: Kettle Creek |
| `garfield-park` | D2 | (15, 6, 3, 4) | town: Garfield Park (Larkin) |
| `beyond-interstate` | D2 | (18, 4, 2, 6) | town: Eastgate and Airport Road |
| `ashford` | D4 | (20, 4, 4, 6) | town |
| `southgate` | D2 | (11, 11, 2, 2) | town: Southgate |
| `fox-branch` | D3 | (6, 13, 5, 5) | town: Prairie Crossing and Fox Hollow |
| `stonebridge` | D3 | (11, 13, 5, 5) | town: Stonebridge and Highland Meadows |
| `lakeshore` | D3 | (17, 11, 4, 5) | town: Lakeshore |
| `farms-sw` | D6 | (0, 11, 6, 7) | farms |
| `farms-se` | D6 | (21, 10, 3, 8) | farms |

The features follow at board scale:

- **Ash River**: west to east across the board between the north uplands and Downtown, past Northside, on to D4.
- **Cutler Run**: from the Fox Branch community north between Millrace and Southgate into the river west of Downtown.
- **Interstate**: north–south between Garfield Park and the Eastgate–Airport Road cell, past Lakeshore's west side.
- **I-361 Spur**: from the interstate across Garfield Park (Larkin at Ninth) to Downtown's east edge.
- **Hollow Parkway**: from the interstate south-west between the two south communities, past Fox Hollow.
- **State Road**: from D1 west through the Crossroads cell to D5.
- **Route 9**: north–south through the centre-west column.
- **Freight main line**: beside the river from the east edge through D1, then north-west out of the board.
- **Old rail bed**: from the main line in the centre-west column west to D5.
- **Ashford Road**: from the interstate east to D4.
- **Ash River Park**: D1's river edge at the foot of Pelham Street.
- **out of town**: the 79 organizations outside Medianville keep one tile at the board's west edge on the State Road.
- **Brannock Run**: north between Southgate and Garfield Park, past Larkin Avenue's west end, into the river east of Downtown.

**Representative buildings, in proportion to households.** One representative home per 150 households (at least 8 a district). Every group-quarters facility gets its own building. One representative place per 20 organizations (at least 3), plus a fixed tile for every landmark in section 4 that has an organization. Tapped details say how many each building stands for. Since spec-v1.1, places marked *assigned* in section 4 are ordinary representative places, not fixed tiles, and the out-of-town tile is (0, 9), where the State Road leaves the board's west edge.

| | Households | Representative homes | Households per home | GQ buildings | Places | Representative places (before landmarks) |
|---|---|---|---|---|---|---|
| D1 | 13,789 | 92 | 149.9 | 3 | 489 | 24 |
| D2 | 8,023 | 53 | 151.4 | 2 | 360 | 18 |
| D3 | 8,352 | 56 | 149.1 | 1 | 410 | 20 |
| D4 | 5,397 | 36 | 149.9 | 4 | 278 | 14 |
| D5 | 3,392 | 23 | 147.5 | 1 | 142 | 7 |
| D6 | 2,447 | 16 | 152.9 | 3 | 62 | 3 |
| **All** | **41,400** | **276** | | **14** | **1,741** | **86** |

Each district's buildings follow its era kit at Miniature scale (rowhouses and towers in D1, ranches in D2, builder plans in D3, mill cottages in D4, farm-town houses in D5, farmsteads in D6), which replaces today's six v3 kinds (Courthouse Square, Millbank, Brookfield Commons, Route 9, Railside, Cutler Fields) and `real-day.js`'s fold of D1–D6 onto them. **Tilt-shift is on by default** in the Miniature, and still a setting (Jason, Nov 30; C19).

## 8. Addressing rules for wave 2

Addresses are assigned **after** the simulation, by a separate step that reads the published days and writes a lookup. It draws **no simulator random numbers** and changes no run (decision 2.5). It uses no randomness at all: every order and tie-break is by `sha256("medianville-address-v1|" + household_id)`, read as hex. It is **stable across every v2 day and the March month**.

The expansion handoff these rules come from isn't in the repository. They follow Jason's brief for this spec, the D2 one-to-one lab's precedent (`labs/h6-one-to-one-d2/index.html`, lines 467–518) and the city plan lab's queues (line 580).

1. **One universe, assigned once.** Assign over the union of household ids across all 19 v2 days: **43,521 ids**. That is the baseline's 43,499 plus 22 seasonal H-2A workers (H43500–H43521, all D6) who appear on the summer and autumn days. Days show only the ids they contain: 43,477 on Jan 19 (22 H-2A workers fewer), 43,499 on Mar 2, 3 and 16, 43,515 in July, 43,521 from Sep 1 to Oct 27, and 43,506 on Nov 3. The March month uses the baseline's 43,499 on every day (its run record: "People, households, jobs and bills stay the same all month"). **Checked for this spec:** every id has the same district, household type, tenure, size, monthly housing cost, income and group-quarters facility on every v2 day it appears, and the 1,820 organizations have the same ids, names, types and districts on all 19 days (three rows vary in employee count and notes, such as O1583 Rivera Produce Farm, 89 to 105 employees). So an address never moves between days. The assignment may read only those fields; it must never read balances, records or anything a day changes.
2. **Renters toward apartments.** In each district, 62% of renter households go to apartment units (the lab's queue: D1 4,504, D2 1,890, D3 830, D4 1,067, D5 520, D6 236). The smallest households go first, by size and then by hash order; the D2 lab used the same tilt by size. The other renters rent houses: rowhouses in D1, houses elsewhere, farmhouses and mobile homes in D6. Apartment buildings are the lab's: D1 towers, mid-rises and three-flat rowhouses; 12–24-unit buildings on the D2, D4 and D5 back rows; D3's garden apartments of 24 units.
3. **Owners toward houses.** Owners, with or without a mortgage, go to single-family homes: rowhouses (one unit) and the outer houses in D1, houses in D2, D3 and D5, mill houses and the company row in D4, farmsteads in D6. **Prairie View's 160 pads** take D5's owner households with the lowest monthly housing cost (owners of the home, renters of the lot; blocks.json dunmore EC1). The Route 9 Mobile Home Park (48 pads) and the Kettle Creek Mobile Home Community (120 pads) take their districts' lowest-cost owners in the same way (pad counts set in spec-v1.1).
4. **Group quarters in their own buildings.** Each named facility is one organization, on its own building or campus, and its record opens from any of its buildings: Harbor House (100, two buildings of 50), Maple Glen (180, two buildings of 90), Wexford Commons (80, one), Wexley College (1,100, eight dorms of up to 140), the Detention Center (240, one), Cedar Hollow (130, two), Prairie View Manor (60, one). Unnamed group homes go in houses of up to 10 (D1 4, D2 4, D4 3), and D1's residential treatment in five houses of 10, as the lab does. **H-2A worker housing** is a bunkhouse on each farm, sized to the most any v2 day has: Rivera 24, Tolliver Valley Orchards 24, Bittersweet 23 (71 in all). Beds are filled in household-id order, so the baseline's workers keep the same beds and seasonal arrivals take the later ones; on a day with fewer workers, the rest of the beds are empty. Residents' addresses are the facility's, with "Room" or "Bed" and a number.
5. **Places by kind.** Each of the 1,741 local organizations gets one building in its run district, in its named neighborhood if it has one, of a kind from its type and sector (shops on avenues and in strips; churches; schools; offices; clinics; farms; the same families as `real-day.js`'s `kindOf`: since spec-v1.1, shop, office, church, school, industrial and farm, counted by district and neighborhood in the JSON's `addressing.place_families`). Section 4's landmarks fix theirs; places marked *assigned* take organizations of their family. A store that holds two organizations (the Crossroads store and post office) is one building. The 79 organizations outside Medianville get no building.
6. **Numbers.** In the grid towns, house numbers run 100 to a block from the district's base lines (D1: north–south streets from Water Street, east–west streets from Pelham Street, "East" and "West" either side; D2, D4, D5: from each grid's north-west corner), even on one side and odd on the other. Apartment units are "Apt ‹n›". In D3, numbers run along each loop and court from its entrance. On section roads, Route 9, the State Road and Ashford Road, the number is the distance from the road's west or north end in thousandths of a mile, as rural addresses are. Since spec-v1.1 the plan writes each building's street and number; the address step adds the unit, the neighborhood and the postal town.
8. **The mapped blocks' households live on their blocks** (spec-v1.1, group A). Each block's households are fixed once, from the baseline day, in `systems-lens/block-households.csv` (`household_id, block_id`), and the Tagger uses that map instead of selecting from each day's records. The address step reads it as a **frozen input**: it was selected from the baseline day's records when that day was simulated, but it is committed once and never re-derived, so reading it reads no record and nothing a day changes. Within each class above, pinned households in hash order take free units of their class inside their block's extent (`blocks.json` `plan.extent`) first; those that don't fit take the free units of their class nearest the extent (distance, then building id, then unit). Pinned group-quarters residents live in their facility (rule 4 wins). The build reports, per block, how many are in the block, in group quarters and overflowed.
7. **Checks the build must pass.** Every id in the union is assigned exactly once. Every pinned household is in its block, in its facility, or overflowed to the nearest free unit of its class. Per-district counts match section 3. Every renter or owner rule above holds as stated. Group quarters sit in their facilities. Rerunning gives the same bytes. No household's address differs between any two days.

**Since spec-v2.** The rules hold as written; three things move with the land. (a) **D2's numbers** run from each tract's own north-west corner (rule 6), so Larkin Avenue's numbers start at Brannock Run. (b) **D3's numbers** run along each phase's loop and court from its entrance, and on a boulevard or mile-road arterial by thousandths of a mile, as the section roads. (c) **The pinned households move with their blocks** (rule 8): `block-households.csv` is unchanged (the same households, the same blocks), and the address step puts each block's households in that block's spec-v2 place. Plan-v2 is written to `data/plan/v2/` and plan-v1 stays as published; `data/plan/v2/building-id-map-v1.csv` maps every plan-v1 building that holds a household, an organization or a landmark to its plan-v2 building, so old `place=` links still open the right place.

## 9. Conflicts and what was chosen

Rule from Jason: on geography and layout the city plan lab wins, unless it contradicts `blocks.json`'s published history; every such conflict is flagged here, not resolved silently. Conflicts with the run can't be resolved by changing the run (decision 2.5), so the run's district and name always hold for addresses and records.

| # | Conflict | One side | Other side | Chosen |
|---|---|---|---|---|
| C1 | The toll road's booths and name | Lab draws a toll plaza (lines 492, 829); era kit draws a plaza signed "FOX HOLLOW TOLLWAY · CASH & TAG" (line 1587) and calls the road "Fox Hollow Parkway" (line 1585) | blocks.json foxhollow P1: "There are no booths: cameras read plates and mail a bill"; today layer: "Hollow Parkway (toll)" | **Jason, Nov 30 (spec-v1.1): a real toll plaza.** Booths span the roadway where the lab put its plaza, turned so the lanes run along the Parkway's direction of travel. The plaza opens O1151 Three Rivers Tollway Authority, the run's only toll organization; the name is Hollow Parkway. **This contradicts blocks.json foxhollow P1** ("There are no booths: cameras read plates and mail a bill"). The P1 text goes on Jason's lens review list; blocks.json is not edited. spec-v1 had chosen a camera gantry |
| C2 | The jail's year | Era kit: "County jail (1999)" (line 1618) | blocks.json ashford P1: the jail went into the mill yard in **2004** | **2004** |
| C3 | The college's name | Lab: "Ashford State College" (line 710) | blocks.json ashford EC1 and the run: **Wexley College** (O1114) | **Wexley College** |
| C4 | The mobile home park's name | Lab: "Meadowlark mobile home park" (line 723) | blocks.json dunmore EC1 and today layer: **Prairie View** mobile home park, sold to an investor in 2019 | **Prairie View** (history). It sits beside the run's Prairie View Manor (O0559), the nursing home; the shared local name stays |
| C5 | The mill's name | Lab: "Ashford Textile Mill (1902–1998)" (line 701) | blocks.json ashford H1 and era kit line 1614: **Ashford Mills** | **Ashford Mills**. The dates agree |
| C6 | D6's group quarters | Lab: 49 "group" residents in up to five group houses at the hamlet (lines 458, 738) | Run: 49 H-2A workers in employer housing on three named farms, up to 71 across the v2 days | **The run**: bunkhouses on Rivera Produce Farm, Tolliver Valley Orchards and Bittersweet Greenhouse & Nursery, sized 24, 24 and 23 |
| C7 | D3's group quarters | Lab: "nursing 80" (line 455) | Run: assisted living, Wexford Commons Senior Living (O0560) | **The run** |
| C8 | The crossroads' street | blocks.json crossroads: street "County Rd 12", today layer "Route 9 ; County Rd 12" | Era kit: the hamlet is "Route 9 at the state road" (lines 1707–1711); lab: the hamlet at Route 9 × the State Road (−9000, 1750) | **Both**: County Rd 12 is the lab's mile line z = 1609, 141 m south of the State Road, so the hamlet spans both and the crossroads is Route 9 × County Rd 12 |
| C9 | Pelham Street's orientation | Era kit: Pelham runs parallel to the river two blocks back, with Water Street and the park between it and the river, and the Civic Center on the river side (lines 1378, 1403, 1417) | Lab: the Civic Center on D1 block i11 j10, near the grid's center (line 593); blocks.json pelham H1: the renewal cleared blocks "west of the courthouse"; Jason: the park goes "where Pelham meets the Ash River" | **The lab, blocks.json and Jason**: Pelham is the north–south spine avenue i12, with the Civic Center on its west side and the courthouse on its east, running to the river. Water Street is the riverside avenue (j5) crossing Pelham at the park. The era kit's north frontage (bank, theater) maps to Pelham's west side, and its south frontage (Ellery Building, parking, branch bank) to the east. The era kit itself is unchanged |
| C10 | Larkin Avenue's orientation | Era kit: Cutler Run runs behind Larkin's north block, parallel to it, with the spur at the east end (lines 1498, 1521); blocks.json larkin plate: the spur on the west, the floodplain on the east | Lab: Cutler Run runs north–south along D2's west edge, and the spur crosses D2's north-east corner | **The lab**: Larkin is the east–west avenue j4, from Cutler Run at its west end (the floodplain blocks) to the spur at its east end. The plate and the vignette are diagrams; neither changes *Spec-v2 replaces this: see C27 and 3.40 (Brannock Run; Larkin is Garfield Park's avenue j22, from the floodplain to Ninth).* |
| C11 | "Split the district" | blocks.json larkin summary and H2: the spur "split the district", clearing about 300 homes | Lab: the spur crosses only D2's north-east corner (z 1750–2350) | **Jason, Nov 30 (spec-v1.1): bent further into D2.** The spur now enters D2 from the east at about z 3350, runs north-west and crosses Larkin Avenue at Ninth Street, which it dead-ends, so it splits the district as the lens's history says: Eastgate and Airport Road (i10–12) lie east of it. The corridor clears about 300 homes' worth of lots. No labels on the land. spec-v1 had kept the lab's corner crossing *Spec-v2 replaces this: see C27 and 3.40 (Brannock Run; Larkin is Garfield Park's avenue j22, from the floodplain to Ninth).* |
| C12 | Dunmore's banks, grocery and dialysis | blocks.json dunmore EC2 ("The last branch closed in 2016"), DW1 ("Cash where the banks left"), EC3 ("The independent grocery closed in 2014 … fresh food now means a 19-mile drive"), DW4 ("Dialysis an hour away"); era kit's "BANK OF DUNMORE" sign (line 1662) | Run, D5: First Medianville Bank (O0637, O1718, O1720) and Three Forks Credit Union (O1719, O1728) branches; Tillbrook Foods – Dunmore (O0014) and Dunmore Hometown Grocery (O0036); Clearwater Dialysis Center – Dunmore (O1819) | **The run** for buildings and records (frozen). The closed bank (with the Bank of Dunmore sign) and the closed grocery stand as scenery and carry the lens history. The lens text and the run disagree; open question 4. **Jason, Nov 30 (spec-v1.1): leave both as they are** (question 4, answer a); the lens text is reworded later, at Jason's lens review |
| C13 | Two counties | blocks.json speaks of one "county" (the jail, "unincorporated county land", "no public transit in the county") | Run: **Medianville County** (government, courthouse, detention center and EMS in D4; health department and senior services in D1) and **Tolliver County** (government, courthouse, schools, library and Tolliver County Rides in D5) | **The run**: Ashford Mills is the Medianville County seat and Dunmore the Tolliver County seat. The county line is straight north–south at x = −6000, on the minimap only (question 6, answered in spec-v1.1). "No public transit in the county" (crossroads P1) reads as Tolliver County, whose Tolliver County Rides (O1141) can be the van once a week |
| C14 | The hospital | blocks.json ashford E1: Ashford Mills' 60-bed hospital closed in 2017, and "Anything serious means a 19-mile trip to Medianville"; dunmore E1: "The nearest hospital and specialists are in Medianville, 35 miles on a two-lane highway", with the plate label "35 miles to Medianville Regional" | Run: Medianville Regional Medical Center (O0427) is in **D4**, the Hospital Hill neighborhood, with a Downtown Campus (O0428) in D1 | **The run**: O0427 on Hospital Hill, south of the mill village. The former 60-bed hospital is a separate building on Mill Street, now PromptCare Urgent Care (O0434). Open question 4. **Jason, Nov 30 (spec-v1.1): leave both as they are** (question 4, answer a); the lens text is reworded later, at Jason's lens review |
| C15 | The plasma center | blocks.json pelham EC2: a plasma center in the old department store on Pelham since 2014 | Run: the only plasma center, BioBridge Plasma Center (O0657), is in **D2** | **The run**: O0657 in D2. The old department store on Pelham is scenery and carries EC2. Open question 4. **Jason, Nov 30 (spec-v1.1): leave both as they are** (question 4, answer a); the lens text is reworded later, at Jason's lens review |
| C16 | School names that name another district | blocks.json foxhollow today layer: Fox Hollow's "elementary school" | Run: "Fox Hollow Elementary School" (O1081) is in D1; others likewise, e.g. Dunmore Elementary School (O1088) in D3, Ashford High School (O1105) in D1 | **The run's district.** A school is placed by its district, never by its name. Fox Hollow's school is O1092 "Mill Street Elementary School (Fox Hollow)", the D3 school whose name carries Fox Hollow |
| C17 | Bus route numbers | Era kit: a "BUS 7 · Pelham · Larkin" shelter (line 1391) | blocks.json: Route 3 (the last downtown bus, pelham A1), Route 6 (Larkin, P3), Route 14 (Ashford, cut 2015, P3) | **blocks.json**: the Pelham–Larkin route is Route 6. The era kit's sign is unchanged |
| C18 | Numbered streets in two districts | Era kit: 4th and 5th Streets in D1 (line 1378) | Era kit: Ninth Street in D2 (line 1504) | **Both kept, no repeats**: D1 numbers 1st–8th only, so Ninth, Tenth and Eleventh are D2's. No other district numbers its streets |
| C19 | Tilt-shift by default | Decision 3.13 (Nov 26): the lens blur returns as a setting, **off** by default | Jason's brief (Nov 30): the Miniature with "tilt-shift on" | **Jason's brief**, the later word: on by default, still a setting. 3.13 needs revising in the decision log when it's built |
| C20 | Distances | blocks.json: Ashford Mills 19 miles from Medianville (E1, P3), Fox Hollow's jobs 13 miles by the Parkway (EC1, P3), Dunmore 35 miles (E1, P2), the crossroads 11 miles from Dunmore and 25 from the city (E2) | Lab, drawn, measured between the lab's district labels (lines 1046–1048) from Downtown (300, 480): Ashford Mills 6.9 mi, Fox Hollow 3.8 mi, Dunmore 10.8 mi, the crossroads 5.8 mi, and the crossroads 5.0 mi from Dunmore; the lab's note: "Dunmore is really 35 miles out; the countryside is drawn closer" (line 1140) | **The lab's compressed layout** (Jason, Nov 30, spec-v1.1: question 1, answer a), labeled "Distances not to scale" on the minimap and on the signs at each town's edge, with the true miles in records and tapped details |
| C21 | The packing shed | blocks.json crossroads EC1: "seasonal work at the packing shed" | Run: Tolliver Valley Packing Co. (O1592) is in **D5** | **The run**: O1592 in D5. A packing shed by the crossroads is scenery |
| C22 | Era-kit names with no organization | Era kit storefronts and buildings (Pelham's shops, Larkin Drug, Hollow Commons' tenants, Dunmore's Main Street) | Run: none of those names is an organization; the Detailed city puts the run's own organizations in their buildings | **Jason, Nov 30 (spec-v1.1): assigned** (question 3, answer a). Those buildings take run organizations of the same family in the same district (section 4); era-kit names stay only on closed or historic buildings, such as ghost signs and the Bank of Dunmore |
| C23 | Broadband east of Route 9 | blocks.json crossroads E1: "The cable line follows Route 9 and stops. East of the highway, internet means a phone plan" | Lab: east of Route 9 lies toward the city | **Reconciled, flagged**: the cable runs along Route 9 only. The farms between Route 9 and the county line at x = −6000 have no cable, and the city's lines stop at the county line |
| C24 | Where this file lives | README (line 243): the project's documents moved from `reference/` to `story/` on 2026-11-24 | Jason's brief: write this spec in `reference/` | **The brief**: `reference/` now holds this spec and its JSON, as reference data for the builds, not story |
| C25 | D3's room | A5: about 8,240 homes drawn in four communities at 0.6–0.7 of their outlines (1.3% short), with about 1,650 garden-apartment units | Spec-v1.1 and the run: 8,352 households, 830 in the apartment queue (rule 2), 7,522 houses needed | **The run's counts**: spec-v2 draws the communities at 0.66–0.8 so about 8,400 houses fit, and the garden apartments hold the 830-unit queue; D3's other 508 renters rent houses |
| C26 | Fox Hollow and the mile road | Spec-v1.1: the pod at x −2000…−1200, centre (−1600, 6800) | Spec-v2's rule that phases stop at the mile roads: the x = −1609 line runs through that pod | **The mile roads**: Fox Hollow moves about 500 m west to centre (−2102, 6784), still on the Parkway's north side, with Hollow Commons facing it across the Parkway and the school on its frontage |
| C27 | The spur's east half | A5: leaves the interstate at about (4330, 1850) and meets Larkin at Ninth near (3120, 1060) | Jason's decision 1 (3.40): Larkin about 2.1 km, its west end at the new creek's floodplain | **3.40**: Larkin runs at z about 2000 from Brannock Run (x 2000) to Ninth (x 4099), so the spur leaves the interstate at about (4400, 2900) and crosses Larkin at Ninth. It still splits Garfield Park and dead-ends Larkin |
| C28 | Creek names | A5: Stone Creek, Kettle Creek's tributary | [The name check](medianville-name-check.md#wave-3v-spec-v2-names): Stone Creek is a subdivision and street near Fayetteville, Georgia; Little Kettle Creek is a real creek in Wilkes County, Georgia | **The name check**: Stone Creek becomes **Shale Run**; Kettle Creek's tributary is unnamed |
| C29 | The way into Fox Hollow | blocks.json foxhollow summary and EC1: the Parkway as the way in | A5: county roads reach the south communities toll-free | **Jason's decision 2 (3.41)**: the county roads reach the outer suburbs toll-free; the two lens lines are reworded (3.43); the toll, the plaza, the plate cameras and the mailed bill stay |
| C30 | Sycamore Ridge and Willow Bend | Spec-v1.1: pods in the south belt | A5: the north uplands across the river | **Jason's decision 3 (3.42)**: the north community, Sycamore Ridge west of x 1609 and Willow Bend east of it |

Not conflicts, and recorded so they aren't mistaken for one: the rail branch was abandoned in 1979 and its rails were lifted in 1983 (blocks.json and era kit). The elevator's painted sign may read DUNMORE CO-OP while its record is O1257 Dunmore Farmers Cooperative Elevator. blocks.json names two meal programs on Pelham and the run has one (O0608 Loaves & Fishes Pantry at St. Brigid); the second isn't drawn. The Larkin plate's "Medianville Savings" isn't an organization; it is the building that O0651 Greenleaf Check Cashing – Garfield Park now occupies.

## 10. Open questions for Jason

All six were answered by Jason on Nov 30 and applied in spec-v1.1 (changelog at the top). The questions are kept as asked, each with its answer.

**Spec-v2** asks no new questions: Jason's four decisions on A5 (3.40–3.43) settle what it would have asked. Two points are deferred to later waves and are not in this spec: a 1965–90 growth era between the inner and outer suburbs, and inner suburbs reshaped to fit their ground ([A5, logged for later](medianville-organic-layout-a5.md#logged-for-later)).

1. **The countryside: compressed with a label, or to scale?** Dunmore is really 35 miles out; the lab draws it 10.8 miles from Downtown. Ashford Mills is 6.9 for 19 and Fox Hollow 3.8 for 13, so the suburbs are compressed too. (a) Keep the lab's compressed layout, label it ("Distances not to scale" on the minimap and on the road signs at each town's edge), and give the true miles in tapped details and trip records. (b) Draw it to scale: a county about 60 × 40 miles, where the towns become specks in mostly empty farmland and the draw distance and memory cost grow severalfold. (c) Compress the Detailed city and draw the minimap to scale. **Recommendation: (a).** The records already carry the true miles, and the lab's density is what makes the Detailed city readable. **Answer (Nov 30): (a)**, compressed as the lab draws it.
2. **Should invented names be checked against real places near the field visits?** Decision 2.4 says every local name is invented so it doesn't point at real people or places, and the field visits are planned around Fayetteville, Georgia (Atlanta, Clayton County, Griffin, Zebulon, Barnesville, Fort Valley; city design v0.1). Some names already sit close to real ones: Pelham is a city in south Georgia, and Ashford Dunwoody Road runs through the Atlanta suburbs. (a) Check every distinctive name in this spec (towns, districts, neighborhoods, streets, landmarks, organizations) against federal place-name and street data for the counties within about 60 miles of Fayetteville, and rename the proposed ones that collide. (b) Check statewide. (c) Don't check. **Recommendation: (a)**, for distinctive names only, since common words like Elm or Main are everywhere. Rename only names first proposed in this spec. A collision with a name already published in blocks.json or the run comes back to you, because renaming those means republishing. **Answer (Nov 30): yes, later.** The check is deferred and is not part of wave 2 (the plan as data and addresses); the names here stay unchecked until it runs.
3. **Era-kit names with no organization: in the Detailed city, scenery or replaced?** The era kits name about forty shops, banks, churches and farms (Larkin Drug, Pelham Savings, Bauer Hardware, Crossroads Chapel and more) that aren't organizations in the run. (a) In the Detailed city, those buildings take run organizations of the same kind in the same district (the candidates in section 4), and keep the era-kit name only where the building is closed or historic (a ghost sign, the Bank of Dunmore). (b) Keep the era-kit names as extra scenery shops that open no record. (c) Rename run organizations to match: not possible, since the run is frozen. **Recommendation: (a)**, so that every open shop opens a record. **Answer (Nov 30): (a)**; section 4 marks those places *assigned*.
4. **Where the run and the lens's history disagree, which gives?** These are Dunmore's banks, grocery and dialysis center, Ashford's hospital, and the plasma center (C12, C14, C15). (a) Leave both. The lens says what it says, the city shows the run, and tapped details carry the lens text as written. (b) At your review of the lens content (decisions 4.5 and 4.6 say it waits for you), reword those circumstances to fit the run. For example: "the last locally owned bank, the Bank of Dunmore, closed in 2016; two regional chains kept branches", and "the 60-bed hospital closed when the system moved its beds to Hospital Hill". That is display text only: no tags change. (c) Move the organizations in the city against their run districts: not allowed, since addresses must follow the run. **Recommendation: (a) now, (b) at your lens review.** **Answer (Nov 30): leave both as they are now**; the lens text is reworded later, at the lens review.
5. **Does Medianville get an airfield?** The run has Medianville Regional Airport Authority (O1144) and an Airport Road neighborhood in D2; the lab draws no airport. (a) A small regional airfield (one 2 km runway, a terminal and hangars) east of the interstate opposite D2, around x 5500–7500, z 2000–4000, reached by Airport Road. (b) Only the authority's office on Airport Road, with the airfield off the map. **Recommendation: (a)**, because it fits the space and makes Airport Road mean something. **Answer (Nov 30): yes, (a)**, on Airport Road, opening O1144.
6. **Where is the line between Medianville County and Tolliver County?** The run has both (C13). (a) A straight north–south line at x = −6000, the lab's own edge for farms west of the city. Dunmore, the crossroads, Tolliver Valley and Route 9 are in Tolliver County; everything east, including Fox Hollow's unincorporated land, is in Medianville County. (b) The Ash River west of the city, with Tolliver County north of it: this puts Dunmore (south of the river) in the wrong county. (c) No line drawn, only named in tapped details. **Recommendation: (a), drawn on the minimap only**, never on the land. **Answer (Nov 30): (a)**, on the minimap only.
