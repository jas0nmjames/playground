## 1. Spec .md heading outline (`reference/medianville-city-plan-spec.md`, 448 lines)

| Line | Heading |
|---|---|
| 6 | # Medianville city plan spec |
| 19 | ## Changelog |
| 33 | ## 1. Summary |
| 45 | ## 2. Geography |
| 66 | ### Ash River Park (new) |
| 75 | ## 3. Districts |
| 93 | ### D1 Downtown (Pelham Street) |
| 102 | ### D2 Inner suburbs (Larkin Avenue) |
| 111 | ### D3 Outer suburbs (Fox Hollow) |
| 120 | ### D4 Satellite city (Mill Street, Ashford Mills) |
| 129 | ### D5 Rural town (Main Street, Dunmore) |
| 138 | ### D6 Open country (Route 9 Crossroads) |
| 147 | ## 4. Landmarks and named places |
| 237 | ## 5. Streets |
| 255 | ## 6. Lens circumstances by place |
| 360 | ## 7. The Miniature layout |
| 391 | ## 8. Addressing rules for wave 2 |
| 406 | ## 9. Conflicts and what was chosen |
| 439 | ## 10. Open questions for Jason |

## 2. Sections 2–8 of the spec .md (`reference/medianville-city-plan-spec.md`)

| Lines | Kind | Item (first ~12 words) | What A5 changes |
|---|---|---|---|
| 45 | heading | “Geography” | unchanged |
| 47 | paragraph | “All from the lab (lines 486–495) unless noted. The JSON's geography holds” | unchanged |
| 49 | table row | “Feature Kind Control points (x, z), first → last Width Notes” | unchanged |
| 51 | table row | “**Ash River** river (19000, −3000) → (11400, −1650) → (4500, −650) →” | changed: meander west of Downtown |
| 52 | table row | “**Cutler Run** creek (−600, 4800) → (−1150, 2900) → (−1350, 1700) →” | changed: extends upstream to about (−200, 8600) |
| 53 | table row | “**Freight main line** rail, active (19000, −2000) → (11800, −1200) → (5000,” | unchanged |
| 54 | table row | “**Old rail bed** (Dunmore branch) rails lifted (−8200, 1250) → (−10500, 2050)” | unchanged |
| 55 | table row | “**Interstate** interstate (5200, −12000) → (4300, −2500) → (4400, 2800) → (4100,” | unchanged |
| 56 | table row | “**I-361 Spur** (1961) interstate spur (4330, 3600) → (3000, 3500) → (1900,” | changed: east half moves (leaves interstate near (4330, 1850); meets Larkin at Ninth near (3120, 1060)) |
| 57 | table row | “**Hollow Parkway** (toll) toll road (4150, 5300) → (2600, 5700) → (700,” | unchanged |
| 58 | table row | “**State Road** two-lane state road (−950, 480) → (−4500, 1500) → (−9000,” | unchanged |
| 59 | table row | “**Route 9** state route (−9000, −11000) → (−9000, 12000), straight 8 m” | unchanged |
| 60 | table row | “**Ashford Road** old two-lane road (4250, −900) → (6000, −1250) → (8000,” | unchanged |
| 61 | table row | “**County Rd 12** section road z = 1609, x −24000 → 20000” | changed: section roads stop bridging river except at Downtown; county road into outer suburbs stays |
| 62 | table row | “**Airfield** (spec-v1.1) regional airfield runway (6900, 2000) → (6900, 4000); terminal (6000,” | changed: runway shifts about 650 m north |
| 63 | table row | “**County line** (spec-v1.1) minimap only x = −6000, z −12000 → 13000” | unchanged |
| 64 | table row | “Section roads rural mile grid every 1609 m in x and z” | changed: cut at communities; end at State Road and Ashford Road |
| 66 | heading | “Ash River Park (new)” | unchanged |
| 68 | paragraph | “Downtown's riverfront park, where Pelham Street meets the Ash River. Jason added” | unchanged |
| 70 | bullet | “Where: between Water Street (D1 street line j5) and the river's south” | unchanged |
| 71 | bullet | “Polygon (x, z): (−249, 39), (609, −153), then along the bank (605,” | unchanged |
| 72 | bullet | “What it holds: lawn and shade trees, a 3 m riverfront trail” | unchanged |
| 73 | bullet | “Records: scenery. Medianville Parks & Recreation (O1138) keeps its office downtown; the” | unchanged |
| 75 | heading | “Districts” | unchanged |
| 77 | paragraph | “Shared figures. Households and group quarters are from households.csv, people from persons.csv,” | unchanged |
| 79 | table row | “Lens name Households GQ units Rows in households.csv People in households Renters” | unchanged |
| 81 | table row | “D1 Downtown 13,789 190 13,979 30,187 7,264 3,823 2,702 489” | unchanged |
| 82 | table row | “D2 Inner suburbs 8,023 220 8,243 19,389 3,048 2,938 2,037 360” | unchanged |
| 83 | table row | “D3 Outer suburbs 8,352 80 8,432 21,492 1,338 4,546 2,468 410” | unchanged |
| 84 | table row | “D4 Satellite city 5,397 1,500 6,897 12,767 1,721 2,184 1,492 278” | unchanged |
| 85 | table row | “D5 Rural town 3,392 60 3,452 7,845 838 1,406 1,148 142” | unchanged |
| 86 | table row | “D6 Open country 2,447 49 2,496 5,964 380 1,137 930 62” | unchanged |
| 87 | table row | “**All** **41,400** **2,099** **43,499** **97,644** (+ 2,099 in GQ = 99,743) **1,741**” | unchanged |
| 89 | paragraph | “Places by kind (business / financial / government / nonprofit / religious):” | unchanged |
| 91 | paragraph | “The run's organization names carry neighborhoods, and each district's are placed below.” | unchanged |
| 93 | heading | “D1 Downtown (Pelham Street)” | unchanged |
| 95 | bullet | “Era: the old river grid, 1890s–1920s, with a 1962 civic center and” | unchanged |
| 96 | bullet | “Position: the middle of the county, on the Ash River's south bank,” | unchanged |
| 97 | bullet | “Form: lab grid center (300, 480), rotation −0.22 rad ("turned to the” | unchanged |
| 98 | bullet | “Group quarters: Harbor House Shelter (O0614), 100; residential treatment (unnamed), 50; group” | unchanged |
| 99 | bullet | “Neighborhoods: Northside (north of the river, j0–4); Riverfront (j5, Water Street and” | unchanged |
| 100 | bullet | “Pelham Street is the grid's north–south spine avenue, i12. It runs north” | unchanged |
| 102 | heading | “D2 Inner suburbs (Larkin Avenue)” | changed: six pieces on own grid angles (name stays) |
| 104 | bullet | “Era: a 1946–1963 postwar grid, red-rated in 1938 and cut by the” | unchanged |
| 105 | bullet | “Position: south of Downtown, between Cutler Run (west) and the interstate (east).” | changed: position (six pieces, both banks and both sides of interstate) |
| 106 | bullet | “Form: lab grid center (−150, 2700), rotation 0.03 rad, 13 × 26” | changed: form (one grid becomes six pieces) |
| 107 | bullet | “Group quarters: Maple Glen Nursing & Rehabilitation (O0557), 180 (two buildings of” | changed: Maple Glen moves with Garfield Park (east of Downtown) |
| 108 | bullet | “Neighborhoods: Millrace (i0–1, west of Cutler Run); Garfield Park (i2–8, j2–9, around” | changed: neighbourhood cells (Kettle Creek north bank; Eastgate and Airport Road beyond interstate; Garfield Park east of Downtown) |
| 109 | bullet | “Larkin Avenue is the northern east–west avenue, j4 (z ≈ 1950). It” | changed: Larkin about 2.1 km; floodplain at west end; spur crosses at Ninth; Works moves |
| 111 | heading | “D3 Outer suburbs (Fox Hollow)” | unchanged |
| 113 | bullet | “Era: subdivisions of 1991–2008 on the old dairy farms, with the Parkway” | unchanged |
| 114 | bullet | “Position: south of the inner suburbs, from the interstate west, with Hollow” | changed: position (two south communities, one north uplands) |
| 115 | bullet | “Form: 800 m pods, filled nearest (0, 4000) first. Each pod has” | changed: 800 m pods become four communities of phases |
| 116 | bullet | “Group quarters: Wexford Commons Senior Living (O0560), 80 assisted-living units, one building” | changed: Wexford Commons needs a site |
| 117 | bullet | “Neighborhoods: north half (z 4000…6400), west to east: Sycamore Ridge (x −5200…−2800),” | changed: Sycamore Ridge and Willow Bend to north uplands; Lakeshore to reservoir |
| 118 | bullet | “Fox Hollow is the pod at x −2000…−1200, z 6400…7200 (center (−1600,” | mostly holds: Fox Hollow drawn as a loop with three courts |
| 120 | heading | “D4 Satellite city (Mill Street, Ashford Mills)” | unchanged |
| 122 | bullet | “Era: a 1902 mill village, now the county seat and a college” | unchanged |
| 123 | bullet | “Position: east of Downtown past the interstate, on the Ash River's south” | unchanged |
| 124 | bullet | “Form: lab grid center (11000, −500), rotation 0.32 rad, 28 × 24” | unchanged |
| 125 | bullet | “Group quarters: Wexley College (O1114), 1,100 dorm beds (eight dorms); Medianville County” | unchanged |
| 126 | bullet | “Neighborhoods: Ashford Mills (i0–13, j0–11: the mill village and the river); Mill” | unchanged |
| 127 | bullet | “Mill Street is the north–south street i15, which ends at the mill” | unchanged |
| 129 | heading | “D5 Rural town (Main Street, Dunmore)” | unchanged |
| 131 | bullet | “Era: an 1870s–1920s grain-and-rail town whose rail branch ran 1879–1979. Era kit:” | unchanged |
| 132 | bullet | “Position: the far west, at the end of the State Road and” | unchanged |
| 133 | bullet | “Form: lab grid center (−16900, 2700), rotation 0.04 rad, 22 × 18” | unchanged |
| 134 | bullet | “Group quarters: Prairie View Manor (O0559), 60.” | unchanged |
| 135 | bullet | “Neighborhoods: Dunmore Square (i8–12, j7–11, around Main and Elm); Dunmore (the rest,” | unchanged |
| 136 | bullet | “Main Street is the north–south avenue i10; Elm Street is the east–west” | unchanged |
| 138 | heading | “D6 Open country (Route 9 Crossroads)” | unchanged |
| 140 | bullet | “Era: farmsteads of the 1870s–1960s, consolidated 1980–95 ("four operations farm what forty” | unchanged |
| 141 | bullet | “Position: everything outside the five towns, in the box x −24000…20000, z” | unchanged |
| 142 | bullet | “Form: a farmstead every 420 m along the one-mile section roads, set” | unchanged |
| 143 | bullet | “Group quarters: H-2A worker housing on three farms. Rivera Produce Farm (O1583):” | unchanged |
| 144 | bullet | “Neighborhoods: Crossroads (within 1.5 km of the crossroads); Route 9 (the corridor” | unchanged |
| 145 | bullet | “The mapped block is everything within 1.5 km of the crossroads.” | unchanged |
| 147 | heading | “Landmarks and named places” | unchanged |
| 149 | paragraph | “Every named place in the four sources, plus the run's organizations that” | unchanged |
| 151 | table row | “Name District Year Where Org Source” | unchanged |
| 153 | table row | “**Civic Center** (civic center 80 × 60 m, h 16) D1 1962” | unchanged |
| 154 | table row | “**Medianville Municipal Court** (courthouse) D1 — east side of Pelham, facing the” | unchanged |
| 155 | table row | “**The 1962 renewal blocks** (area: surface lots, the garage, the Civic Center” | unchanged |
| 156 | table row | “**Five-level garage** (parking garage) D1 1964 D1 block i11 j8; (210, 331)” | unchanged |
| 157 | table row | “**Transit center** (bus terminal) D1 — Pelham Street at 3rd Street; D1” | unchanged |
| 158 | table row | “**Shelter, clinic and meal sites**. Blocks.json names two meal programs; the run” | unchanged |
| 159 | table row | “**The old department store (plasma center)**. The run's only plasma center is” | unchanged |
| 160 | table row | “**Office towers and lofts on the rooming-hotel blocks** (area) D1 1979–86; lofts” | unchanged |
| 161 | table row | “**Pre-1950 walk-ups** (area) D1 pre-1950 Market Street, 5th–7th; D1 blocks i13 j10–11” | unchanged |
| 162 | table row | “**Corner bank ("Pelham Savings")** (bank building) D1 1909 Pelham Street at 4th,” | unchanged |
| 163 | table row | “**The Pelham (theater)** (theatre) D1 1926 Pelham Street, west side; D1 block” | unchanged |
| 164 | table row | “**Ellery Building**. Ellery Insurance Agency (O0691) is in D4, not here (12-story” | unchanged |
| 165 | table row | “**Branch bank ("First Valley Bank")** (drive-up bank) D1 1974 Pelham Street, east” | unchanged |
| 166 | table row | “**Vacant lot (fire, 1978), Hanley's Flour ghost sign** (vacant lot) D1 1978” | unchanged |
| 167 | table row | “**Public parking lot (Grand Hotel site)** (surface lot) D1 1968 D1 block” | unchanged |
| 168 | table row | “**Courtyard apartments**. A residential building: its households are addressed, the building itself” | unchanged |
| 169 | table row | “**Water Street warehouses**. Those with run warehouse or wholesale tenants open those” | unchanged |
| 170 | table row | “**Bus shelter on Pelham**. Drawn as a Route 6 shelter (Pelham ·” | unchanged |
| 171 | table row | “**Ash River Park** (park with riverfront trail) D1 2026 Water Street from” | unchanged |
| 172 | table row | “**Water tower "Medianville"** (water tower) D2 — era kit draws it near” | changed: D2 redrawn (re-site) |
| 173 | table row | “**Larkin Avenue** (street) D2 1950s; cut 1961 D2 avenue j4, from Cutler” | changed: about 2.1 km, floodplain at west end |
| 174 | table row | “**Medianville Works site (warehouses)**. The plant is gone; warehouse buildings on the” | changed: Works moves |
| 175 | table row | “**Old Medianville Savings building** (former bank, now a check casher) D2 2009” | changed: moves with Larkin |
| 176 | table row | “**The Larkin strip** (area: the only blocks zoned for shops) D2 2011” | changed: moves with Larkin |
| 177 | table row | “**Larkin Drug strip** (four-storefront strip (Larkin Drug, Coin Laundry, Tax Service, Ninth” | changed: Larkin at Ninth moves (3120, 1060) |
| 178 | table row | “**Larkin Avenue Methodist** (church) D2 1957 Larkin Avenue at Ninth Street; D2” | changed: moves with Larkin |
| 179 | table row | “**Route 6 stop, Larkin at Ninth** (bus stop) D2 2019 D2 block” | changed: moves with Larkin |
| 180 | table row | “**Cutler Run floodplain** (area) D2 — D2 blocks i2–4, all rows —” | changed: new creek floodplain; Cutler Run extended |
| 181 | table row | “**Within 500 ft of the spur** (area) D2 — I-361 Spur ±” | changed: spur east half moves |
| 182 | table row | “**The red-rated blocks** (area) D2 1938 D2 blocks i3–9 j2–9 — (an” | changed: D2 pieces redrawn |
| 183 | table row | “**Maple Glen Nursing & Rehabilitation** (nursing home, 180 beds (two buildings of” | changed: moves with Garfield Park |
| 184 | table row | “**Medianville Regional Airport** (spec-v1.1; was the authority's office). The airfield answers open” | changed: runway about 650 m north; Airport Road beyond interstate |
| 185 | table row | “**Kettle Creek Mobile Home Community** (mobile home park) D2 — D2, Kettle” | changed: moves to Kettle Creek north bank |
| 186 | table row | “**Fox Hollow** (subdivision: Fox Hollow Drive loop, Bramble Way, Thistle Court, Larkspur” | mostly holds: loop with three courts |
| 187 | table row | “**Hollow Commons**. Its bays take run D3 tenants in the Detailed city;” | changed: pod strip mall becomes corner strip |
| 188 | table row | “**Hollow Parkway toll plaza** (spec-v1.1; was a camera gantry) (booths across the” | unchanged |
| 189 | table row | “**Fox Hollow's elementary school**. O1081 "Fox Hollow Elementary School" is in D1” | changed: re-site with D3 phase |
| 190 | table row | “**Kettle and Yoder dairies (subdivided 1994–2008)** (area: history only, nothing drawn) D3” | changed: pods replaced by phases |
| 191 | table row | “**Stormwater pond** (pond) D3 — Fox Hollow scenery era kit line 1576” | re-site with D3 phases |
| 192 | table row | “**Water tower "Fox Hollow"** (water tower) D3 — Fox Hollow scenery era” | re-site with D3 phases |
| 193 | table row | “**Wexford Commons Senior Living** (assisted living, 80 units) D3 — Stonebridge O0560” | changed: needs a site |
| 194 | table row | “**Ashford Mills**. Closed; the ghost sign reads ASHFORD MILLS COTTON CO. (textile” | unchanged |
| 195 | table row | “**Medianville County Detention Center** (jail 70 × 40 m, 240 beds) D4” | unchanged |
| 196 | table row | “**Mill houses along the river** (area) D4 1902–1925 D4 blocks j0–3 near” | unchanged |
| 197 | table row | “**Company row, Spindle Street** (company row houses (homes, addressed in wave 2))” | unchanged |
| 198 | table row | “**Wexley College** (college 70 × 34 m and dorms of up to” | unchanged |
| 199 | table row | “**Ashford Arms Apartments** (apartment building) D4 — near the campus, Ashford East” | unchanged |
| 200 | table row | “**Former hospital, urgent care** (60-bed hospital building, part in use) D4 2017” | unchanged |
| 201 | table row | “**Rent-to-own store on Mill Street** (store) D4 2010s Mill Street; D4 block” | unchanged |
| 202 | table row | “**Pay-advance app kiosk on Mill Street** (kiosk) D4 2010s D4 block i15” | unchanged |
| 203 | table row | “**Medianville Regional Medical Center**. See conflict C14 (hospital) D4 — Hospital Hill,” | unchanged |
| 204 | table row | “**Medianville County Courthouse** (courthouse (county seat)) D4 — County Avenue at Mill” | unchanged |
| 205 | table row | “**Cedar Hollow Care Center** (nursing home, 130 beds (two buildings)) D4 —” | unchanged |
| 206 | table row | “**Mill Hill Grocery** (grocery) D4 1958 Mill Street assigned: a D4 shop-family” | unchanged |
| 207 | table row | “**Mill Hill Baptist** (church) D4 1911 Mill Hill Street assigned: a D4” | unchanged |
| 208 | table row | “**Water tower "Ashford"** (water tower) D4 — — scenery era kit line” | unchanged |
| 209 | table row | “**Main Street** (street) D5 1870s–1920s D5 avenue i10 — (an area or” | unchanged |
| 210 | table row | “**Dunmore Farmers Cooperative Elevator** (grain elevator, h 38–50 m; the FARMERS CO-OP” | unchanged |
| 211 | table row | “**Prairie View mobile home park**. Not an organization in the run; Prairie” | unchanged |
| 212 | table row | “**Former bank branch ("Bank of Dunmore")**. See conflict C12 (closed bank building)” | unchanged |
| 213 | table row | “**Former independent grocery**. See conflict C12 (closed store) D5 2014 Main Street;” | unchanged |
| 214 | table row | “**The two dollar stores** (stores) D5 2013 Main Street (Dunmore Square) and” | unchanged |
| 215 | table row | “**The two ATMs** (ATMs) D5 — Main Street scenery blocks.json dunmore EC2” | unchanged |
| 216 | table row | “**Tolliver County Courthouse** (courthouse (county seat)) D5 — Main Street at Elm” | unchanged |
| 217 | table row | “**Town of Dunmore** (town hall) D5 — D5 block i9 j8; (-17078,” | unchanged |
| 218 | table row | “**Prairie View Manor** (nursing home, 60 beds) D5 — Dunmore, east side” | unchanged |
| 219 | table row | “**First Lutheran** (church) D5 1896 Elm Street at Walnut Street assigned: O1017” | unchanged |
| 220 | table row | “**Main Street shop signs (era kit)** (Dunmore Feed & Seed, Main Street” | unchanged |
| 221 | table row | “**Water tower "Dunmore"** (water tower) D5 — — scenery era kit line” | unchanged |
| 222 | table row | “**Route 9 Crossroads** (hamlet) D6 — (-9000, 1609) — (an area or” | unchanged |
| 223 | table row | “**Store and post office** (general store with a contract post office) D6” | unchanged |
| 224 | table row | “**Crossroads Gas & Grocery** (gas station) D6 1962 (-8970, 1720) assigned: O0196” | unchanged |
| 225 | table row | “**Crossroads Chapel ("the church at the crossroads")** (church with cemetery) D6 1889” | unchanged |
| 226 | table row | “**Former crossroads pharmacy** (closed store) D6 2018 (-9045, 1795) scenery blocks.json crossroads” | unchanged |
| 227 | table row | “**Penny Pine Dollar – Crossroads** (store) D6 — (-8920, 1718) O0050 Penny” | unchanged |
| 228 | table row | “**Route 9 Mobile Home Park** (mobile home park) D6 — the lab's” | unchanged |
| 229 | table row | “**Packing shed** (seasonal packing shed) D6 — beside a farm on County” | unchanged |
| 230 | table row | “**Rivera Produce Farm and its worker housing** (farm; H-2A housing for up” | unchanged |
| 231 | table row | “**Tolliver Valley Orchards and its worker housing** (orchard; H-2A housing for up” | unchanged |
| 232 | table row | “**Bittersweet Greenhouse & Nursery and its worker housing** (greenhouses; H-2A housing for” | unchanged |
| 233 | table row | “**Halloran farm** (farmstead) D6 1914 on Route 9 assigned: a D6 farm-family” | unchanged |
| 234 | table row | “**Okafor farm** (farmstead) D6 1931 on Route 9 assigned: O1589 Okafor Pastured” | unchanged |
| 235 | table row | “**Redstone Quarry** (quarry) D6 — (-12000, 4500) O1172 Redstone Quarry run” | unchanged |
| 237 | heading | “Streets” | unchanged |
| 239 | paragraph | “The rule: names come from the sources where they exist (blocks.json first,” | unchanged |
| 241 | table row | “District From the sources Proposed here” | unchanged |
| 243 | table row | “D1 **Pelham Street** (i12, the spine avenue; blocks.json, era kit), **Water Street**” | unchanged |
| 244 | table row | “D2 **Larkin Avenue** (j4; blocks.json, era kit), **Juniper Street** (j5; era kit),” | changed: six pieces, own grid per piece; street names per piece |
| 245 | table row | “D3 **Fox Hollow Drive** (blocks.json "Fox Hollow Dr"), **Bramble Way**, **Thistle Court**,” | changed: phases replace pods; phase-street naming |
| 246 | table row | “D4 **Mill Street** (i15; blocks.json, era kit), **Spindle Street** (j1, the 1906” | unchanged |
| 247 | table row | “D5 **Main Street** (i10; blocks.json, era kit), **Elm Street** (j9), **Oak Street**” | unchanged |
| 248 | table row | “D6 **Route 9**, **County Rd 12** (blocks.json), **State Road** (era kit) East–west” | unchanged |
| 249 | table row | “Highways **I-361 Spur** (era kit), **Hollow Parkway**, **State Road**, **Route 9** the” | changed: boulevards and interchanges need names |
| 251 | paragraph | “Not used, and why: Fox Hollow Parkway and Fox Hollow Tollway (era” | unchanged |
| 253 | paragraph | “Addresses read "‹number› ‹street›, ‹neighbourhood›" in the Detailed city, with the postal” | unchanged |
| 255 | heading | “Lens circumstances by place” | unchanged |
| 257 | paragraph | “Every one of the 88 circumstances in blocks.json (54 on the blocks,” | unchanged |
| 259 | bullet | “landmark: shows in that place's tapped details.” | unchanged |
| 260 | bullet | “area: shows for every building in the area.” | unchanged |
| 261 | bullet | “mapped block: shows for every building in the block's extent (areas in” | unchanged |
| 262 | bullet | “geography: shows when a road, rail line or river is tapped.” | unchanged |
| 263 | bullet | “district: shows for every place in the district, as the lens's district” | unchanged |
| 265 | paragraph | “A scenery landmark can still carry a circumstance: tapping it shows the” | unchanged |
| 267 | table row | “Circumstance Tier Year Title Attaches to Kind Evidence” | unchanged |
| 269 | table row | “`pelham/H1` block 1962 Urban renewal clears the Pelham rowhouses The 1962 renewal” | unchanged |
| 270 | table row | “`pelham/H2` block 1979–86 The rooming hotels come down Office towers and lofts” | unchanged |
| 271 | table row | “`pelham/EC1` block since 2018 Rents up 40 percent as offices become lofts” | unchanged |
| 272 | table row | “`pelham/EC2` block 2014 A plasma center in the old department store The” | unchanged |
| 273 | table row | “`pelham/P1` block 2021 Night buses end at 11 p.m. Transit center landmark” | unchanged |
| 274 | table row | “`pelham/P2` block state law Landlord law: late fees and fast evictions mapped” | unchanged |
| 275 | table row | “`pelham/E1` block pre-1950 Walk-ups with no laundry hookups Pre-1950 walk-ups area —” | unchanged |
| 276 | table row | “`pelham/E2` block 1964 Parking where the homes stood Five-level garage; The 1962” | unchanged |
| 277 | table row | “`pelham/S1` block 1988 on Services clustered downtown Shelter, clinic and meal sites” | unchanged |
| 278 | table row | “`pelham/S2` block today Doubling up mapped block d1-pelham-block mapped block —” | unchanged |
| 279 | table row | “`pelham/DW1` district 2025 Fees fall on thin balances all of D1 district” | unchanged |
| 280 | table row | “`pelham/DW2` district 2025 Buses that don't come all of D1; Transit center” | unchanged |
| 281 | table row | “`pelham/DW3` district 2024 Schedules with little notice all of D1 district E040,” | unchanged |
| 282 | table row | “`pelham/DH1` district 1949–1974 Renewal and highways through downtown all of D1; The” | changed: spur east half moves |
| 283 | table row | “`pelham/DE1` district ongoing Pavement holds the heat all of D1 district —” | unchanged |
| 284 | table row | “`larkin/H1` block 1938 Rated “hazardous” on the 1938 appraisal map The red-rated” | changed: Larkin / D2 position change |
| 285 | table row | “`larkin/H3` block 1983 Medianville Works closes Medianville Works site (warehouses) landmark (scenery)” | changed: Larkin / D2 position change |
| 286 | table row | “`larkin/H2` block 1961 The interstate spur goes through I-361 Spur; Larkin Avenue” | changed: Larkin / D2 position change |
| 287 | table row | “`larkin/E1` block today Cutler Run floodplain Cutler Run floodplain area —” | changed: floodplain moves to new creek at Larkin west end |
| 288 | table row | “`larkin/E2` block today Highway air Within 500 ft of the spur area” | changed: spur east half moves |
| 289 | table row | “`larkin/P1` block 2009 The last bank branches close Old Medianville Savings building” | changed: Larkin / D2 position change |
| 290 | table row | “`larkin/EC1` block today Hourly work, short-notice schedules Medianville Works site (warehouses) area” | changed: Larkin / D2 position change |
| 291 | table row | “`larkin/P2` block state law State rules on check cashing and payday loans” | changed: Larkin / D2 position change |
| 292 | table row | “`larkin/P3` block 2019 Route 6 service cut Route 6 stop, Larkin at” | changed: Larkin / D2 position change |
| 293 | table row | “`larkin/P4` block 2011 Zoning and the missing grocery The Larkin strip area” | changed: Larkin / D2 position change |
| 294 | table row | “`larkin/S1` block 1990s on An immigrant gateway mapped block d2-larkin-block mapped block” | changed: Larkin / D2 position change |
| 295 | table row | “`larkin/S2` block today Church savings circles mapped block d2-larkin-block; Larkin Avenue Methodist” | changed: Larkin / D2 position change |
| 296 | table row | “`larkin/DW1` district 2016 High-cost lenders fill the gap all of D2; The” | changed: Larkin / D2 position change |
| 297 | table row | “`larkin/DW2` district 2024 Behind on the utility bill all of D2 district” | unchanged |
| 298 | table row | “`larkin/DW3` district 2017 Check cashers chosen on purpose all of D2; Old” | changed: Larkin / D2 position change |
| 299 | table row | “`larkin/DW4` district 2026 Local routes thinned all of D2; Route 6 stop,” | changed: Larkin / D2 position change |
| 300 | table row | “`larkin/DH1` district 1930s Neighborhoods graded for lending all of D2; The red-rated” | changed: Larkin / D2 position change |
| 301 | table row | “`larkin/DE1` district 1945–1970 Postwar houses getting old all of D2 district —” | unchanged |
| 302 | table row | “`foxhollow/H1` block 1994–2008 The dairy farms are subdivided Kettle and Yoder dairies” | changed: dairy area sits in D3 phases |
| 303 | table row | “`foxhollow/P1` block 2006 The Parkway: a private toll road Hollow Parkway; Hollow” | unchanged |
| 304 | table row | “`foxhollow/P2` block 1996 An HOA for every new subdivision mapped block d3-fox-hollow-pod” | changed: Fox Hollow pod drawn as loop with three courts |
| 305 | table row | “`foxhollow/P3` block today Unincorporated: no city services mapped block d3-fox-hollow-pod mapped block” | changed: Fox Hollow pod drawn as loop with three courts |
| 306 | table row | “`foxhollow/EC1` block today Jobs 13 miles away, two cars needed Hollow Parkway” | unchanged |
| 307 | table row | “`foxhollow/EC2` block 2026 The reassessment raises escrow mapped block d3-fox-hollow-pod mapped block” | changed: Fox Hollow pod drawn as loop with three courts |
| 308 | table row | “`foxhollow/E1` block 1990s Cul-de-sacs, no sidewalks or bus mapped block d3-fox-hollow-pod mapped” | changed: Fox Hollow pod drawn as loop with three courts |
| 309 | table row | “`foxhollow/S1` block today The activity economy mapped block d3-fox-hollow-pod mapped block —” | changed: Fox Hollow pod drawn as loop with three courts |
| 310 | table row | “`foxhollow/DW1` district 2025 Child care priced like rent all of D3 district” | unchanged |
| 311 | table row | “`foxhollow/DW2` district 2025 Caring for parents from a distance all of D3” | unchanged |
| 312 | table row | “`foxhollow/DW3` district 2025 Errands that still need a counter all of D3” | unchanged |
| 313 | table row | “`foxhollow/DH1` district 1956 Interchanges reach the farms all of D3; Interstate district” | unchanged |
| 314 | table row | “`foxhollow/DE1` district 2001–2016 Zoned for driving all of D3 district —” | unchanged |
| 315 | table row | “`ashford/H1` block 1998 Ashford Mills closes Ashford Mills; Mill houses along the” | unchanged |
| 316 | table row | “`ashford/P1` block 2004 The county jail goes into the mill yard Medianville” | unchanged |
| 317 | table row | “`ashford/P2` block contract Jail phone and commissary contracts Medianville County Detention Center” | unchanged |
| 318 | table row | “`ashford/P3` block 2015 The bus to Medianville is cut Ashford Road geography” | unchanged |
| 319 | table row | “`ashford/EC1` block today The college is the biggest employer Wexley College landmark” | unchanged |
| 320 | table row | “`ashford/EC2` block 2010s Rent-to-own and pay advances on Mill Street Rent-to-own store” | unchanged |
| 321 | table row | “`ashford/E1` block 2017 The hospital closes; urgent care stays Former hospital, urgent” | unchanged |
| 322 | table row | “`ashford/S1` block today Families who visit the jail Medianville County Detention Center” | unchanged |
| 323 | table row | “`ashford/DW1` district 2027 Paperwork that ends coverage all of D4 district E023,” | unchanged |
| 324 | table row | “`ashford/DW2` district 2025 Hours that won't hold still all of D4 district” | unchanged |
| 325 | table row | “`ashford/DW3` district 2024 Raises that cost more than they pay all of” | unchanged |
| 326 | table row | “`ashford/DW4` district 2018 The car as collateral all of D4 district E061,” | unchanged |
| 327 | table row | “`ashford/DH1` district 1979–2010 The factories close all of D4; Ashford Mills district” | unchanged |
| 328 | table row | “`ashford/DE1` district ongoing Empty mills and old ground all of D4; Ashford” | unchanged |
| 329 | table row | “`dunmore/H1` block 1979 The railroad is abandoned Old rail bed (Dunmore branch);” | unchanged |
| 330 | table row | “`dunmore/EC1` block 2019 The park is sold to an investor Prairie View” | unchanged |
| 331 | table row | “`dunmore/EC2` block 2016 The last bank branch closes Former bank branch ("Bank” | unchanged |
| 332 | table row | “`dunmore/EC3` block 2014 Dollar stores replace the grocery The two dollar stores;” | unchanged |
| 333 | table row | “`dunmore/P1` block state program The state pays Medicare premiums for low incomes” | unchanged |
| 334 | table row | “`dunmore/P2` block state rates Medicaid home care rates mapped block d5-main-street-block mapped” | unchanged |
| 335 | table row | “`dunmore/E1` block today Thirty-five miles to the hospital State Road geography —” | unchanged |
| 336 | table row | “`dunmore/S1` block today Aging in place mapped block d5-main-street-block mapped block —” | unchanged |
| 337 | table row | “`dunmore/DW1` district 2023 Cash where the banks left all of D5; Former” | unchanged |
| 338 | table row | “`dunmore/DW2` district 2016 Home care hours go unfilled all of D5 district” | unchanged |
| 339 | table row | “`dunmore/DW3` district 2024 Called in on a day off all of D5” | unchanged |
| 340 | table row | “`dunmore/DW4` district 2026 Dialysis an hour away all of D5 district E051,” | unchanged |
| 341 | table row | “`dunmore/DH1` district 1935–today Fewer, bigger farms all of D5 district —” | unchanged |
| 342 | table row | “`dunmore/DE1` district ongoing Homes on rented land all of D5; Prairie View” | unchanged |
| 343 | table row | “`crossroads/H1` block 1980–95 The farm crisis mapped block d6-crossroads-block mapped block —” | unchanged |
| 344 | table row | “`crossroads/EC1` block today Patchwork work mapped block d6-crossroads-block; Packing shed mapped block” | unchanged |
| 345 | table row | “`crossroads/EC2` block 2018 The pharmacy closes Former crossroads pharmacy landmark (scenery) —” | unchanged |
| 346 | table row | “`crossroads/P1` block today No public transit in the county mapped block d6-crossroads-block” | unchanged |
| 347 | table row | “`crossroads/P2` block 2009 School districts consolidated mapped block d6-crossroads-block mapped block —” | unchanged |
| 348 | table row | “`crossroads/E1` block today Broadband stops at Route 9 Route 9 geography —” | unchanged |
| 349 | table row | “`crossroads/E2` block today Eleven miles to town State Road geography —” | unchanged |
| 350 | table row | “`crossroads/S1` block today Church ride lists Crossroads Chapel ("the church at the” | unchanged |
| 351 | table row | “`crossroads/DW1` district 2024 A pharmacy desert all of D6; Former crossroads pharmacy” | unchanged |
| 352 | table row | “`crossroads/DW2` district 2022 Prices at the counter, debt after all of D6” | unchanged |
| 353 | table row | “`crossroads/DW3` district 2024 Caregivers on the road all of D6 district E050” | unchanged |
| 354 | table row | “`crossroads/DW4` district 2025 Seasonal guest workers all of D6; Rivera Produce Farm” | unchanged |
| 355 | table row | “`crossroads/DH1` district 1980s The farm crisis all of D6 district —” | unchanged |
| 356 | table row | “`crossroads/DE1` district 1940–today Services consolidated far away all of D6 district —” | unchanged |
| 358 | paragraph | “Unplaced: none.” | unchanged |
| 360 | heading | “The Miniature layout” | unchanged |
| 362 | paragraph | “The Miniature keeps a tidy tile grid, now with the Detailed city's” | changed: 24 × 18 layout redrawn; tile grid rules restated |
| 366 | diagram | “north (7) farms farms D1 Downtown D4 Satellite city” | changed: diagram redrawn |
| 368 | diagram | “middle (6) D5 Rural town D6 Crossroads D2 Inner suburbs farms” | changed: diagram redrawn |
| 370 | diagram | “south (5) farms farms D3 Outer suburbs farms” | changed: diagram redrawn |
| 375 | paragraph | “Tile rectangles (x, y, w, h): D1 (10, 0, 8, 7), D4” | changed: tile rectangles redrawn |
| 377 | paragraph | “Representative buildings, in proportion to households. One representative home per 150 households” | unchanged |
| 379 | table row | “Households Representative homes Households per home GQ buildings Places Representative places (before” | unchanged |
| 381 | table row | “D1 13,789 92 149.9 3 489 24” | unchanged |
| 382 | table row | “D2 8,023 53 151.4 2 360 18” | unchanged |
| 383 | table row | “D3 8,352 56 149.1 1 410 20” | unchanged |
| 384 | table row | “D4 5,397 36 149.9 4 278 14” | unchanged |
| 385 | table row | “D5 3,392 23 147.5 1 142 7” | unchanged |
| 386 | table row | “D6 2,447 16 152.9 3 62 3” | unchanged |
| 387 | table row | “**All** **41,400** **276** **14** **1,741** **86**” | unchanged |
| 389 | paragraph | “Each district's buildings follow its era kit at Miniature scale (rowhouses and” | unchanged |
| 391 | heading | “Addressing rules for wave 2” | unchanged |
| 393 | paragraph | “Addresses are assigned after the simulation, by a separate step that reads” | unchanged |
| 395 | paragraph | “The expansion handoff these rules come from isn't in the repository. They” | unchanged |
| 397 | numbered item | “One universe, assigned once. Assign over the union of household ids across” | unchanged |
| 398 | numbered item | “Renters toward apartments. In each district, 62% of renter households go to” | changed: D2 and D3 apartment sites (D3 garden apartments become two complexes; D2 back-row buildings move) |
| 399 | numbered item | “Owners toward houses. Owners, with or without a mortgage, go to single-family” | changed: D2 and D3 house sites follow the new pieces and phases |
| 400 | numbered item | “Group quarters in their own buildings. Each named facility is one organization,” | changed: Wexford Commons needs a site; Maple Glen and Kettle Creek move |
| 401 | numbered item | “Places by kind. Each of the 1,741 local organizations gets one building” | changed: D2 shops on new avenues; D3 strips, big boxes and apartments become corner strips and exit clusters |
| 402 | numbered item | “Numbers. In the grid towns, house numbers run 100 to a block” | changed: D2 numbers from each piece’s corner; D3 numbering by phase |
| 403 | numbered item | “The mapped blocks' households live on their blocks (spec-v1.1, group A). Each” | changed: Larkin block pinned map is stale (Larkin lengthened) |
| 404 | numbered item | “Checks the build must pass. Every id in the union is assigned” | changed: pinned-block check for Larkin; per-district counts unchanged |
| — | new (not in spec) | New features: north bluff and contours; seven creeks (Yoder Branch, Fox Branch, Prairie Run, Stone Creek, Kettle Creek stream, Sycamore Run, reservoir outlet); reservoir; three boulevards; interchanges | new: A5 adds |
| — | new (not in spec) | Reservoir and schools (landmarks) | new: A5 adds |

## 3. JSON (`reference/medianville-city-plan-spec.json`): top-level and second-level keys

| Path | Type | Length or value preview (≤60) | A5 changes? |
|---|---|---|---|
| version | str | spec-v1.1 (9) | changed at revision (brief sets no new string) |
| date | str | 2026-12-01 (10) | changed at revision |
| changelog | list | [{"version": "spec-v1.1", "date": "2026-12-01", "changes": [… (2) | changed: new entry per revision |
| changelog[].version | str | spec-v1.1 (9) | see table 3c/3b |
| changelog[].date | str | 2026-12-01 (10) | see table 3c/3b |
| changelog[].changes | list | ["Open question 1 answered (a): the countryside stays compre… (9) | see table 3c/3b |
| schema_note | str | See the top of medianville-city-plan-spec.md. Coordinates ar… (431) | changed: new keys for creeks, reservoir, bluff, boulevards, interchanges |
| sources | dict | {"lab": "labs/h6-city-plan/index.html", "era_kits": "labs/er… (4) | unchanged |
| sources.lab | str | labs/h6-city-plan/index.html (28) | unchanged |
| sources.era_kits | str | labs/era-kits/index.html (24) | unchanged |
| sources.lens | str | systems-lens/blocks.json (24) | unchanged |
| sources.run | str | data/runs/v2/medianville_2027-03-03.zip (organizations.csv, … (128) | unchanged |
| totals | dict | {"households": 41400, "group_quarters_units": 2099, "househo… (7) | unchanged |
| totals.households | int | 41400 (-) | unchanged |
| totals.group_quarters_units | int | 2099 (-) | unchanged |
| totals.households_csv_rows | int | 43499 (-) | unchanged |
| totals.persons | int | 99743 (-) | unchanged |
| totals.organizations | int | 1820 (-) | unchanged |
| totals.organizations_local | int | 1741 (-) | unchanged |
| totals.organizations_outside | int | 79 (-) | unchanged |
| districts | dict | {"D1": {"id": "D1", "name": "Downtown", "lens_block": "pelha… (6) | changed (D2, D3 only) |
| districts.D1 | dict | {"id": "D1", "name": "Downtown", "lens_block": "pelham", "le… (13) | unchanged |
| districts.D2 | dict | {"id": "D2", "name": "Inner suburbs", "lens_block": "larkin"… (13) | changed |
| districts.D3 | dict | {"id": "D3", "name": "Outer suburbs", "lens_block": "foxholl… (13) | changed |
| districts.D4 | dict | {"id": "D4", "name": "Satellite city", "lens_block": "ashfor… (13) | unchanged |
| districts.D5 | dict | {"id": "D5", "name": "Rural town", "lens_block": "dunmore", … (13) | unchanged |
| districts.D6 | dict | {"id": "D6", "name": "Open country", "lens_block": "crossroa… (13) | unchanged |
| neighbourhoods | dict | {"D1": {"Northside": "blocks north of the Ash River (j0–4)",… (7) | changed (D2, D3 only) |
| neighbourhoods.D1 | dict | {"Northside": "blocks north of the Ash River (j0–4)", "River… (9) | unchanged |
| neighbourhoods.D2 | dict | {"Millrace": "i0–1, west of Cutler Run", "Garfield Park": "i… (7) | changed |
| neighbourhoods.D3 | dict | {"Sycamore Ridge": "x −5200…−2800, z 4000…6400", "Willow Ben… (7) | changed |
| neighbourhoods.D4 | dict | {"Ashford Mills": "i0–13, j0–11 (the mill village and the ri… (5) | unchanged |
| neighbourhoods.D5 | dict | {"Dunmore Square": "i8–12, j7–11 (around Main and Elm)", "Du… (2) | unchanged |
| neighbourhoods.D6 | dict | {"Crossroads": "within 1.5 km of Route 9 × County Rd 12", "R… (4) | unchanged |
| neighbourhoods.rule | str | An organization whose name ends in "– <neighbourhood>" or "(… (647) | unchanged |
| geography | list | [{"id": "ash-river", "name": "Ash River", "kind": "river", "… (12) | changed (see table 3b) |
| geography[].id | str | ash-river (9) | see table 3c/3b |
| geography[].name | str | Ash River (9) | see table 3c/3b |
| geography[].kind | str | river (5) | see table 3c/3b |
| geography[].half_width | int | 60 (-) | see table 3c/3b |
| geography[].smooth | str | centripetal Catmull-Rom, resampled every 50 m (45) | see table 3c/3b |
| geography[].pts | list | [[19000, -3000], [16000, -2500], [13500, -1900], [11400, -16… (22) | see table 3c/3b |
| geography[].source | str | lab line 486 (12) | see table 3c/3b |
| landmarks | list | [{"id": "d1-civic-center", "name": "Civic Center", "district… (83) | changed (see table 3c) |
| landmarks[].id | str | d1-civic-center (15) | see table 3c/3b |
| landmarks[].name | str | Civic Center (12) | see table 3c/3b |
| landmarks[].district | str | D1 (2) | see table 3c/3b |
| landmarks[].year | int | 1962 (-) | see table 3c/3b |
| landmarks[].at | dict | {"grid": "D1 block i11 j10", "xz": [258, 546], "street": "5t… (3) | see table 3c/3b |
| landmarks[].kind | str | civic center 80 × 60 m, h 16 (28) | see table 3c/3b |
| landmarks[].source | str | lab line 593; blocks.json pelham H1; era kit line 1417 (54) | see table 3c/3b |
| landmarks[].orgs | list | [{"org_id": "O1122", "org_name": "City of Medianville", "org… (1) | see table 3c/3b |
| landmarks[].match | str | function: the city government's building (era kit sample rec… (91) | see table 3c/3b |
| areas | dict | {"d1-pelham-block": {"grid": "D1 blocks i11–12 j7–10: Pelham… (6) | changed (d2-larkin-block, d3-fox-hollow-pod) |
| areas.d1-pelham-block | dict | {"grid": "D1 blocks i11–12 j7–10: Pelham Street from 2nd to … (2) | unchanged |
| areas.d2-larkin-block | dict | {"grid": "D2 blocks i3–9 j3–5: Larkin Avenue from Cutler Run… (2) | changed |
| areas.d3-fox-hollow-pod | dict | {"pod": "x −2000…−1200, z 6400…7200, with Hollow Commons acr… (2) | changed |
| areas.d4-mill-street-block | dict | {"grid": "D4 blocks i14–15 j0–8: Mill Street from the mill y… (2) | unchanged |
| areas.d5-main-street-block | dict | {"grid": "D5 blocks i9–10 j7–11: Main Street around the squa… (2) | unchanged |
| areas.d6-crossroads-block | dict | {"note": "everything within 1.5 km of Route 9 × County Rd 12… (3) | unchanged |
| streets | dict | {"rule": "Names come from the sources where they exist (bloc… (9) | changed (D2, D3, highways; boulevard and phase naming rules) |
| streets.rule | str | Names come from the sources where they exist (blocks.json, t… (237) | changed: rule text for boulevard and phase names |
| streets.D1 | dict | {"north_south_by_i": {"0": "Depot Avenue", "1": "Cedar Stree… (4) | unchanged |
| streets.D2 | dict | {"north_south_by_i": {"0": "Millrace Road", "1": "Alder Stre… (4) | changed |
| streets.D3 | dict | {"fox_hollow_pod": ["Fox Hollow Drive (the loop; blocks.json… (5) | changed |
| streets.D4 | dict | {"north_south_by_i": {"0": "Westside Avenue", "1": "Bobbin S… (4) | unchanged |
| streets.D5 | dict | {"north_south_by_i": {"3": "West Street", "8": "Railroad Str… (5) | unchanged |
| streets.D6 | dict | {"named": ["Route 9", "State Road", "County Rd 12"], "rule":… (3) | unchanged |
| streets.highways | list | ["Interstate (unnumbered)", "I-361 Spur", "Hollow Parkway", … (6) | changed: adds boulevards |
| streets.not_used | dict | {"Fox Hollow Parkway": "era kit name for the toll road; bloc… (3) | unchanged |
| lens_attachments | dict | {"pelham/H1": {"title": "Urban renewal clears the Pelham row… (88) | changed (see table 3d) |
| lens_attachments.pelham/H1 | dict | {"title": "Urban renewal clears the Pelham rowhouses", "scop… (7) | unchanged |
| lens_attachments.pelham/H2 | dict | {"title": "The rooming hotels come down", "scope": "block", … (7) | unchanged |
| lens_attachments.pelham/EC1 | dict | {"title": "Rents up 40 percent as offices become lofts", "sc… (7) | unchanged |
| lens_attachments.pelham/EC2 | dict | {"title": "A plasma center in the old department store", "sc… (7) | unchanged |
| lens_attachments.pelham/P1 | dict | {"title": "Night buses end at 11 p.m.", "scope": "block", "y… (7) | unchanged |
| lens_attachments.pelham/P2 | dict | {"title": "Landlord law: late fees and fast evictions", "sco… (7) | unchanged |
| lens_attachments.pelham/E1 | dict | {"title": "Walk-ups with no laundry hookups", "scope": "bloc… (7) | unchanged |
| lens_attachments.pelham/E2 | dict | {"title": "Parking where the homes stood", "scope": "block",… (7) | unchanged |
| lens_attachments.pelham/S1 | dict | {"title": "Services clustered downtown", "scope": "block", "… (7) | unchanged |
| lens_attachments.pelham/S2 | dict | {"title": "Doubling up", "scope": "block", "year": "today", … (7) | unchanged |
| lens_attachments.pelham/DW1 | dict | {"title": "Fees fall on thin balances", "scope": "district",… (7) | unchanged |
| lens_attachments.pelham/DW2 | dict | {"title": "Buses that don't come", "scope": "district", "yea… (7) | unchanged |
| lens_attachments.pelham/DW3 | dict | {"title": "Schedules with little notice", "scope": "district… (7) | unchanged |
| lens_attachments.pelham/DH1 | dict | {"title": "Renewal and highways through downtown", "scope": … (7) | changed |
| lens_attachments.pelham/DE1 | dict | {"title": "Pavement holds the heat", "scope": "district", "y… (7) | unchanged |
| lens_attachments.larkin/H1 | dict | {"title": "Rated “hazardous” on the 1938 appraisal map", "sc… (7) | changed |
| lens_attachments.larkin/H3 | dict | {"title": "Medianville Works closes", "scope": "block", "yea… (7) | changed |
| lens_attachments.larkin/H2 | dict | {"title": "The interstate spur goes through", "scope": "bloc… (7) | changed |
| lens_attachments.larkin/E1 | dict | {"title": "Cutler Run floodplain", "scope": "block", "year":… (7) | changed |
| lens_attachments.larkin/E2 | dict | {"title": "Highway air", "scope": "block", "year": "today", … (7) | changed |
| lens_attachments.larkin/P1 | dict | {"title": "The last bank branches close", "scope": "block", … (7) | changed |
| lens_attachments.larkin/EC1 | dict | {"title": "Hourly work, short-notice schedules", "scope": "b… (7) | changed |
| lens_attachments.larkin/P2 | dict | {"title": "State rules on check cashing and payday loans", "… (7) | changed |
| lens_attachments.larkin/P3 | dict | {"title": "Route 6 service cut", "scope": "block", "year": "… (7) | changed |
| lens_attachments.larkin/P4 | dict | {"title": "Zoning and the missing grocery", "scope": "block"… (7) | changed |
| lens_attachments.larkin/S1 | dict | {"title": "An immigrant gateway", "scope": "block", "year": … (7) | changed |
| lens_attachments.larkin/S2 | dict | {"title": "Church savings circles", "scope": "block", "year"… (7) | changed |
| lens_attachments.larkin/DW1 | dict | {"title": "High-cost lenders fill the gap", "scope": "distri… (7) | changed |
| lens_attachments.larkin/DW2 | dict | {"title": "Behind on the utility bill", "scope": "district",… (7) | unchanged |
| lens_attachments.larkin/DW3 | dict | {"title": "Check cashers chosen on purpose", "scope": "distr… (7) | changed |
| lens_attachments.larkin/DW4 | dict | {"title": "Local routes thinned", "scope": "district", "year… (7) | changed |
| lens_attachments.larkin/DH1 | dict | {"title": "Neighborhoods graded for lending", "scope": "dist… (7) | changed |
| lens_attachments.larkin/DE1 | dict | {"title": "Postwar houses getting old", "scope": "district",… (7) | unchanged |
| lens_attachments.foxhollow/H1 | dict | {"title": "The dairy farms are subdivided", "scope": "block"… (7) | changed |
| lens_attachments.foxhollow/P1 | dict | {"title": "The Parkway: a private toll road", "scope": "bloc… (7) | unchanged |
| lens_attachments.foxhollow/P2 | dict | {"title": "An HOA for every new subdivision", "scope": "bloc… (7) | changed |
| lens_attachments.foxhollow/P3 | dict | {"title": "Unincorporated: no city services", "scope": "bloc… (7) | changed |
| lens_attachments.foxhollow/EC1 | dict | {"title": "Jobs 13 miles away, two cars needed", "scope": "b… (7) | unchanged |
| lens_attachments.foxhollow/EC2 | dict | {"title": "The reassessment raises escrow", "scope": "block"… (7) | changed |
| lens_attachments.foxhollow/E1 | dict | {"title": "Cul-de-sacs, no sidewalks or bus", "scope": "bloc… (7) | changed |
| lens_attachments.foxhollow/S1 | dict | {"title": "The activity economy", "scope": "block", "year": … (7) | changed |
| lens_attachments.foxhollow/DW1 | dict | {"title": "Child care priced like rent", "scope": "district"… (7) | unchanged |
| lens_attachments.foxhollow/DW2 | dict | {"title": "Caring for parents from a distance", "scope": "di… (7) | unchanged |
| lens_attachments.foxhollow/DW3 | dict | {"title": "Errands that still need a counter", "scope": "dis… (7) | unchanged |
| lens_attachments.foxhollow/DH1 | dict | {"title": "Interchanges reach the farms", "scope": "district… (7) | unchanged |
| lens_attachments.foxhollow/DE1 | dict | {"title": "Zoned for driving", "scope": "district", "year": … (7) | unchanged |
| lens_attachments.ashford/H1 | dict | {"title": "Ashford Mills closes", "scope": "block", "year": … (7) | unchanged |
| lens_attachments.ashford/P1 | dict | {"title": "The county jail goes into the mill yard", "scope"… (7) | unchanged |
| lens_attachments.ashford/P2 | dict | {"title": "Jail phone and commissary contracts", "scope": "b… (7) | unchanged |
| lens_attachments.ashford/P3 | dict | {"title": "The bus to Medianville is cut", "scope": "block",… (7) | unchanged |
| lens_attachments.ashford/EC1 | dict | {"title": "The college is the biggest employer", "scope": "b… (7) | unchanged |
| lens_attachments.ashford/EC2 | dict | {"title": "Rent-to-own and pay advances on Mill Street", "sc… (7) | unchanged |
| lens_attachments.ashford/E1 | dict | {"title": "The hospital closes; urgent care stays", "scope":… (7) | unchanged |
| lens_attachments.ashford/S1 | dict | {"title": "Families who visit the jail", "scope": "block", "… (7) | unchanged |
| lens_attachments.ashford/DW1 | dict | {"title": "Paperwork that ends coverage", "scope": "district… (7) | unchanged |
| lens_attachments.ashford/DW2 | dict | {"title": "Hours that won't hold still", "scope": "district"… (7) | unchanged |
| lens_attachments.ashford/DW3 | dict | {"title": "Raises that cost more than they pay", "scope": "d… (7) | unchanged |
| lens_attachments.ashford/DW4 | dict | {"title": "The car as collateral", "scope": "district", "yea… (7) | unchanged |
| lens_attachments.ashford/DH1 | dict | {"title": "The factories close", "scope": "district", "year"… (7) | unchanged |
| lens_attachments.ashford/DE1 | dict | {"title": "Empty mills and old ground", "scope": "district",… (7) | unchanged |
| lens_attachments.dunmore/H1 | dict | {"title": "The railroad is abandoned", "scope": "block", "ye… (7) | unchanged |
| lens_attachments.dunmore/EC1 | dict | {"title": "The park is sold to an investor", "scope": "block… (7) | unchanged |
| lens_attachments.dunmore/EC2 | dict | {"title": "The last bank branch closes", "scope": "block", "… (7) | unchanged |
| lens_attachments.dunmore/EC3 | dict | {"title": "Dollar stores replace the grocery", "scope": "blo… (7) | unchanged |
| lens_attachments.dunmore/P1 | dict | {"title": "The state pays Medicare premiums for low incomes"… (7) | unchanged |
| lens_attachments.dunmore/P2 | dict | {"title": "Medicaid home care rates", "scope": "block", "yea… (7) | unchanged |
| lens_attachments.dunmore/E1 | dict | {"title": "Thirty-five miles to the hospital", "scope": "blo… (7) | unchanged |
| lens_attachments.dunmore/S1 | dict | {"title": "Aging in place", "scope": "block", "year": "today… (7) | unchanged |
| lens_attachments.dunmore/DW1 | dict | {"title": "Cash where the banks left", "scope": "district", … (7) | unchanged |
| lens_attachments.dunmore/DW2 | dict | {"title": "Home care hours go unfilled", "scope": "district"… (7) | unchanged |
| lens_attachments.dunmore/DW3 | dict | {"title": "Called in on a day off", "scope": "district", "ye… (7) | unchanged |
| lens_attachments.dunmore/DW4 | dict | {"title": "Dialysis an hour away", "scope": "district", "yea… (7) | unchanged |
| lens_attachments.dunmore/DH1 | dict | {"title": "Fewer, bigger farms", "scope": "district", "year"… (7) | unchanged |
| lens_attachments.dunmore/DE1 | dict | {"title": "Homes on rented land", "scope": "district", "year… (7) | unchanged |
| lens_attachments.crossroads/H1 | dict | {"title": "The farm crisis", "scope": "block", "year": "1980… (7) | unchanged |
| lens_attachments.crossroads/EC1 | dict | {"title": "Patchwork work", "scope": "block", "year": "today… (7) | unchanged |
| lens_attachments.crossroads/EC2 | dict | {"title": "The pharmacy closes", "scope": "block", "year": "… (7) | unchanged |
| lens_attachments.crossroads/P1 | dict | {"title": "No public transit in the county", "scope": "block… (7) | unchanged |
| lens_attachments.crossroads/P2 | dict | {"title": "School districts consolidated", "scope": "block",… (7) | unchanged |
| lens_attachments.crossroads/E1 | dict | {"title": "Broadband stops at Route 9", "scope": "block", "y… (7) | unchanged |
| lens_attachments.crossroads/E2 | dict | {"title": "Eleven miles to town", "scope": "block", "year": … (7) | unchanged |
| lens_attachments.crossroads/S1 | dict | {"title": "Church ride lists", "scope": "block", "year": "to… (7) | unchanged |
| lens_attachments.crossroads/DW1 | dict | {"title": "A pharmacy desert", "scope": "district", "year": … (7) | unchanged |
| lens_attachments.crossroads/DW2 | dict | {"title": "Prices at the counter, debt after", "scope": "dis… (7) | unchanged |
| lens_attachments.crossroads/DW3 | dict | {"title": "Caregivers on the road", "scope": "district", "ye… (7) | unchanged |
| lens_attachments.crossroads/DW4 | dict | {"title": "Seasonal guest workers", "scope": "district", "ye… (7) | unchanged |
| lens_attachments.crossroads/DH1 | dict | {"title": "The farm crisis", "scope": "district", "year": "1… (7) | unchanged |
| lens_attachments.crossroads/DE1 | dict | {"title": "Services consolidated far away", "scope": "distri… (7) | unchanged |
| lens_unplaced | list | [] (0) | unchanged |
| miniature | dict | {"board": {"tiles_x": 24, "tiles_y": 18, "north": "up (−z)",… (6) | changed (board, cells, diagram, features) |
| miniature.board | dict | {"tiles_x": 24, "tiles_y": 18, "north": "up (−z)", "column_w… (5) | changed |
| miniature.cells | list | [{"row": "north", "col": "west", "district": "D6", "tiles": … (12) | changed |
| miniature.diagram | list | ["        west      centre-west   centre        east", "nort… (4) | changed |
| miniature.features | dict | {"Ash River": "west to east along the top of the middle row … (12) | changed |
| miniature.representatives | dict | {"rule": "one representative home per 150 households (at lea… (3) | unchanged |
| miniature.tilt_shift | str | on by default in the Miniature (Jason, Nov 30); still a sett… (137) | unchanged |
| addressing | dict | {"universe": {"household_ids": 43521, "baseline_rows": 43499… (9) | changed (see rows below) |
| addressing.universe | dict | {"household_ids": 43521, "baseline_rows": 43499, "seasonal_o… (6) | unchanged |
| addressing.h2a_beds | dict | {"Rivera Produce Farm worker housing": 24, "Tolliver Valley … (3) | unchanged |
| addressing.order_key | str | sha256("medianville-address-v1/" + household_id), as hex; no… (107) | unchanged |
| addressing.apartment_share_of_renters | float | 0.62 (-) | unchanged |
| addressing.apartment_queue | dict | {"D1": 4504, "D2": 1890, "D3": 830, "D4": 1067, "D5": 520, "… (6) | unchanged |
| addressing.mobile_home_parks | dict | {"Prairie View": {"district": "D5", "pads": 160, "org": null… (3) | changed: Kettle Creek moves |
| addressing.place_families | dict | {"about": "Local organizations by building family, from the … (3) | changed: D2 and D3 neighbourhood counts |
| addressing.numbering_note | str | spec-v1.1: the plan writes each building's street and number… (151) | changed: D2 and D3 numbering |
| addressing.mapped_blocks | dict | {"map": "systems-lens/block-households.csv", "frozen_input":… (5) | changed: Larkin block map stale |
| scale | dict | {"layout": "compressed, as the city plan lab draws it (open … (4) | unchanged |
| scale.layout | str | compressed, as the city plan lab draws it (open question 1, … (69) | unchanged |
| scale.label | str | Distances not to scale (22) | unchanged |
| scale.label_on | list | ["the minimap", "the signs at each town's edge"] (2) | unchanged |
| scale.true_miles | str | records (the simulator's district table) and tapped details … (246) | unchanged |
| county_line | dict | {"x": -6000, "z": [-12000, 13000], "west": "Tolliver County … (5) | unchanged |
| county_line.x | int | -6000 (-) | unchanged |
| county_line.z | list | [-12000, 13000] (2) | unchanged |
| county_line.west | str | Tolliver County (Dunmore, the crossroads, Tolliver Valley, R… (67) | unchanged |
| county_line.east | str | Medianville County (Downtown, the suburbs including Fox Holl… (114) | unchanged |
| county_line.drawn | str | minimap only, never on the land (open question 6, answer a) (59) | unchanged |
| airfield | dict | {"name": "Medianville Regional Airport", "district": "D2", "… (9) | changed: runway about 650 m north |
| airfield.name | str | Medianville Regional Airport (28) | unchanged |
| airfield.district | str | D2 (2) | unchanged |
| airfield.neighbourhood | str | Airport Road (12) | unchanged |
| airfield.box | dict | {"x0": 5500, "x1": 7500, "z0": 2000, "z1": 4000} (4) | changed: runway shifts north ~650 m |
| airfield.runway | dict | {"ends": [[6900, 2000], [6900, 4000]], "length_m": 2000, "wi… (4) | changed: runway shifts north ~650 m |
| airfield.terminal | dict | {"at": [6000, 3000], "org": "O1144"} (2) | changed: runway shifts north ~650 m |
| airfield.hangars | str | a row of four to six hangars south of the terminal, west of … (70) | unchanged |
| airfield.road | str | Airport Road runs along D2's east edge (street line i13) and… (144) | unchanged |
| airfield.note | str | open question 5, answer a. It lies east of the interstate, o… (218) | unchanged |
| toll_plaza | dict | {"road": "hollow-parkway", "at": [2645, 5687], "orientation"… (8) | unchanged |
| toll_plaza.road | str | hollow-parkway (14) | unchanged |
| toll_plaza.at | list | [2645, 5687] (2) | unchanged |
| toll_plaza.orientation | str | the canopy and the row of booths run across the roadway, per… (151) | unchanged |
| toll_plaza.lanes | int | 6 (-) | unchanged |
| toll_plaza.booths | int | 5 (-) | unchanged |
| toll_plaza.canopy_m | list | [16, 40] (2) | unchanged |
| toll_plaza.org | str | O1151 (5) | unchanged |
| toll_plaza.lens_conflict | str | blocks.json foxhollow P1 says 'There are no booths: cameras … (209) | unchanged |

## 3b. JSON coordinate keys: river, creeks, rail, spur, interstate, parkway, toll plaza, airfield, section roads, districts, areas, miniature tiles

| JSON path | Current value (short) | A5 changes? |
|---|---|---|
| geography[id=ash-river].pts | 22 pts, [19000, -3000] → [-23000, 2400], half_width 60 | changed: meander west of Downtown |
| geography[id=cutler-run].pts | 9 pts, [-600, 4800] → [-1850, -230], half_width 9 | changed: extends upstream to about (−200, 8600) |
| geography[id=freight-rail].pts | 18 pts, [19000, -2000] → [-21000, -5600], half_width 9 | unchanged |
| geography[id=old-rail-bed].pts | 6 pts, [-8200, 1250] → [-17600, 2300], half_width 7 | unchanged |
| geography[id=interstate].pts | 8 pts, [5200, -12000] → [5400, 13000], half_width 30 | unchanged |
| geography[id=interstate-spur].pts | 8 pts, [4330, 3600] → [250, 1200], half_width 26 | changed: east half moves (near (4330, 1850) → (3120, 1060) at Ninth) |
| geography[id=hollow-parkway].pts | 6 pts, [4150, 5300] → [-6000, 8000], half_width 18 | unchanged |
| geography[id=state-road].pts | 8 pts, [-950, 480] → [-16300, 2650], half_width 9 | unchanged |
| geography[id=route-9].pts | 2 pts, [-9000, -11000] → [-9000, 12000], half_width 8 | unchanged |
| geography[id=ashford-road].pts | 4 pts, [4250, -900] → [9900, -1250], half_width 8 | unchanged |
| geography[id=county-rd-12].pts | 2 pts, [-24000, 1609] → [20000, 1609], half_width 3.5 | changed: river bridging stops except at Downtown; county road stays |
| geography[id=ash-river-park].polygon | [[-249, 39], [609, -153], [605, -172], [493, -169], [382, -1… | unchanged |
| geography (new entries) | — | new: creeks (Yoder Branch, Fox Branch, Prairie Run, Stone Creek, Kettle Creek, Sycamore Run, reservoir outlet), reservoir, bluff, boulevards, interchanges |
| geography[section roads] | rule: every 1609 m, x −24000…20000, z −12000…13000 (in districts.D6.form and streets) | changed: cut at communities; ends at State Road and Ashford Road |
| toll_plaza.at | [2645, 5687] | unchanged |
| toll_plaza.canopy_m / lanes / booths | [16, 40] / 6 / 5 | unchanged |
| airfield.box | {'x0': 5500, 'x1': 7500, 'z0': 2000, 'z1': 4000} | changed: shifts about 650 m north |
| airfield.runway.ends | [[6900, 2000], [6900, 4000]] | changed: shifts about 650 m north |
| airfield.terminal.at | [6000, 3000] | changed: shifts with the airfield |
| landmarks[id=d2-airfield].at.xz | [6000, 3000] | changed: shifts about 650 m north |
| county_line.x / z | -6000 / [-12000, 13000] | unchanged (minimap only) |
| districts.D1.corners | [[-1228, -305], [1348, -882], [1828, 1265], [-748, 1842]] | unchanged |
| districts.D1.centre | [300, 480] | unchanged |
| districts.D1.form | {"kind": "grid", "cx": 300, "cz": 480, "rot": -0.22, "nx": 2… | unchanged |
| districts.D2.corners | [[-2071, 1718], [1827, 1835], [1766, 3850], [-2132, 3733]] | changed |
| districts.D2.centre | [-150, 2700] | changed |
| districts.D2.form | {"kind": "grid", "cx": -150, "cz": 2700, "rot": 0.03, "nx": … | changed: six pieces / four phase communities |
| districts.D3.corners | [[-5200, 4000], [5200, 4000], [5200, 9600], [-5200, 9600]] | changed |
| districts.D3.centre | [0, 6800] | changed |
| districts.D3.form | {"kind": "pods", "pod": 800, "box": {"x0": -5200, "x1": 5200… | changed: six pieces / four phase communities |
| districts.D4.corners | [[9958, -1806], [12616, -925], [12042, 806], [9384, -75]] | unchanged |
| districts.D4.centre | [11000, -500] | unchanged |
| districts.D4.form | {"kind": "grid", "cx": 11000, "cz": -500, "rot": 0.32, "nx":… | unchanged |
| districts.D5.corners | [[-18186, 1820], [-15548, 1925], [-15614, 3580], [-18252, 34… | unchanged |
| districts.D5.centre | [-16900, 2700] | unchanged |
| districts.D5.form | {"kind": "grid", "cx": -16900, "cz": 2700, "rot": 0.04, "nx"… | unchanged |
| districts.D6.corners | [[-24000, -12000], [20000, -12000], [20000, 13000], [-24000,… | unchanged |
| districts.D6.centre | [-9000, 1750] | unchanged |
| districts.D6.form | {"kind": "section grid", "section": 1609, "box": {"x0": -240… | unchanged |
| districts.D3.form.box | {'x0': -5200, 'x1': 5200, 'z0': 4000, 'z1': 9600} | changed: four communities of phases |
| districts.D6.form.box | {'x0': -24000, 'x1': 20000, 'z0': -12000, 'z1': 13000} | unchanged |
| areas.d1-pelham-block.polygon | [[121, 182], [335, 134], [431, 563], [217, 611]] | unchanged |
| areas.d2-larkin-block.polygon | [[-1174, 1829], [925, 1892], [917, 2144], [-1182, 2081]] | changed |
| areas.d3-fox-hollow-pod.polygon | [[-2000, 6400], [-1200, 6400], [-1200, 7200], [-2000, 7200]] | changed |
| areas.d4-mill-street-block.polygon | [[11287, -1366], [11477, -1303], [11262, -654], [11072, -716… | unchanged |
| areas.d5-main-street-block.polygon | [[-17132, 2507], [-16893, 2516], [-16911, 2976], [-17151, 29… | unchanged |
| areas.d6-crossroads-block.centre / radius | [-9000, 1609] / 1500 | unchanged |
| miniature.cells[north/west].tiles | x0 y0 w5 h7 (D6) | changed: 24 × 18 layout redrawn |
| miniature.cells[north/centre-west].tiles | x5 y0 w5 h7 (D6) | changed: 24 × 18 layout redrawn |
| miniature.cells[north/centre].tiles | x10 y0 w8 h7 (D1) | changed: 24 × 18 layout redrawn |
| miniature.cells[north/east].tiles | x18 y0 w6 h7 (D4) | changed: 24 × 18 layout redrawn |
| miniature.cells[middle/west].tiles | x0 y7 w5 h6 (D5) | changed: 24 × 18 layout redrawn |
| miniature.cells[middle/centre-west].tiles | x5 y7 w5 h6 (D6) | changed: 24 × 18 layout redrawn |
| miniature.cells[middle/centre].tiles | x10 y7 w8 h6 (D2) | changed: 24 × 18 layout redrawn |
| miniature.cells[middle/east].tiles | x18 y7 w6 h6 (D6) | changed: 24 × 18 layout redrawn |
| miniature.cells[south/west].tiles | x0 y13 w5 h5 (D6) | changed: 24 × 18 layout redrawn |
| miniature.cells[south/centre-west].tiles | x5 y13 w5 h5 (D6) | changed: 24 × 18 layout redrawn |
| miniature.cells[south/centre].tiles | x10 y13 w8 h5 (D3) | changed: 24 × 18 layout redrawn |
| miniature.cells[south/east].tiles | x18 y13 w6 h5 (D6) | changed: 24 × 18 layout redrawn |
| miniature.board | 24 × 18, columns [5, 5, 8, 6], rows [7, 6, 5] | changed |

## 3c. JSON neighbourhoods (cell rules) and landmarks (coordinates, org ids)

| JSON path | Current value (short) | A5 changes? |
|---|---|---|
| neighbourhoods.D1.Northside | blocks north of the Ash River (j0–4) | unchanged |
| neighbourhoods.D1.Riverfront | j5 along Water Street and Ash River Park | unchanged |
| neighbourhoods.D1.Old Depot | j6–7 west of Pelham (i0–11), by the rail | unchanged |
| neighbourhoods.D1.Foundry District | j6–8 east of Pelham (i13–23), by the rail | unchanged |
| neighbourhoods.D1.Courthouse Square | i10–13, j9–11 | unchanged |
| neighbourhoods.D1.Downtown | the rest of the core within 560 m of (300, 480) | unchanged |
| neighbourhoods.D1.Midtown | j8–15 outside the cells above (spec-v1.1: j8–11 outside the … | unchanged |
| neighbourhoods.D1.College Hill | j16–19 | unchanged |
| neighbourhoods.D1.order | a cell takes the first that fits: Northside, Riverfront, Cou… | unchanged |
| neighbourhoods.D2.Millrace | i0–1, west of Cutler Run | changed |
| neighbourhoods.D2.Garfield Park | i2–8, j2–9 (Larkin Avenue) | changed |
| neighbourhoods.D2.Eastgate | i9–12, j2–13 | changed |
| neighbourhoods.D2.Kettle Creek | i2–8, j10–17 | changed |
| neighbourhoods.D2.Airport Road | i9–12, j14–25, and the airfield annex east of the interstate… | changed |
| neighbourhoods.D2.Southgate | i0–8, j18–25 | changed |
| neighbourhoods.D2.order | a cell takes the first that fits: Millrace, Garfield Park, E… | changed |
| neighbourhoods.D3.Sycamore Ridge | x −5200…−2800, z 4000…6400 | changed |
| neighbourhoods.D3.Willow Bend | x −2800…−400, z 4000…6400 | changed |
| neighbourhoods.D3.Stonebridge | x −400…2000, z 4000…6400 | changed |
| neighbourhoods.D3.Lakeshore | x 2000…5200, z 4000…6400 | changed |
| neighbourhoods.D3.Prairie Crossing | x −5200…−2800, z 6400…9600 | changed |
| neighbourhoods.D3.Fox Hollow | x −2800…−400, z 6400…9600 | changed |
| neighbourhoods.D3.Highland Meadows | x −400…5200, z 6400…9600 | changed |
| neighbourhoods.D4.Ashford Mills | i0–13, j0–11 (the mill village and the river) | unchanged |
| neighbourhoods.D4.Mill Street | i14–16 along Mill Street, j0–11 | unchanged |
| neighbourhoods.D4.Ashford East | i17–27 (the college) | unchanged |
| neighbourhoods.D4.Hospital Hill | i0–16, j12–23 | unchanged |
| neighbourhoods.D4.order | a cell takes the first that fits: Mill Street, Ashford Mills… | unchanged |
| neighbourhoods.D5.Dunmore Square | i8–12, j7–11 (around Main and Elm) | unchanged |
| neighbourhoods.D5.Dunmore | the rest of the town, with the elevator and Prairie View mob… | unchanged |
| neighbourhoods.D6.Crossroads | within 1.5 km of Route 9 × County Rd 12 | unchanged |
| neighbourhoods.D6.Route 9 | within 2 km of Route 9 (x = −9000), outside Crossroads | unchanged |
| neighbourhoods.D6.Tolliver Valley | west of x = −6000, outside Crossroads and Route 9 (the Ash R… | unchanged |
| neighbourhoods.D6.Open country | everything else in D6 (the farms east of the county line); t… | unchanged |
| neighbourhoods.rule | An organization whose name ends in "– <neighbourhood>" or "(… | unchanged |

| JSON path | Current value (short) | A5 changes? |
|---|---|---|
| landmarks[id=d1-civic-center] | at [258, 546]; orgs ['O1122'] | unchanged |
| landmarks[id=d1-courthouse] | at [366, 522]; orgs ['O1128'] | unchanged |
| landmarks[id=d1-renewal-area] | at no point; orgs scenery | unchanged |
| landmarks[id=d1-garage] | at [210, 331]; orgs ['O1142'] | unchanged |
| landmarks[id=d1-transit-center] | at [318, 307]; orgs ['O1139', 'O1140'] | unchanged |
| landmarks[id=d1-services-cluster] | at [347, 188]; orgs ['O0614', 'O0562', 'O0608', 'O0943'] | unchanged |
| landmarks[id=d1-old-department-store] | at [342, 414]; orgs scenery | unchanged |
| landmarks[id=d1-former-rooming-hotels] | at no point; orgs scenery | unchanged |
| landmarks[id=d1-walkups] | at no point; orgs scenery | unchanged |
| landmarks[id=d1-pelham-savings] | at no point; orgs assigned | unchanged |
| landmarks[id=d1-the-pelham] | at no point; orgs assigned | unchanged |
| landmarks[id=d1-ellery-building] | at no point; orgs assigned | unchanged |
| landmarks[id=d1-first-valley-bank] | at no point; orgs assigned | unchanged |
| landmarks[id=d1-fire-gap] | at no point; orgs scenery | unchanged |
| landmarks[id=d1-grand-hotel-lot] | at no point; orgs scenery | unchanged |
| landmarks[id=d1-courtyard-apartments] | at no point; orgs scenery | unchanged |
| landmarks[id=d1-water-street-warehouses] | at no point; orgs assigned | unchanged |
| landmarks[id=d1-bus-7-shelter] | at no point; orgs scenery | unchanged |
| landmarks[id=d1-ash-river-park] | at no point; orgs scenery | unchanged |
| landmarks[id=d2-water-tower] | at no point; orgs scenery | changed |
| landmarks[id=d2-larkin-avenue] | at no point; orgs scenery | changed |
| landmarks[id=d2-medianville-works-site] | at no point; orgs assigned | changed: moves |
| landmarks[id=d2-old-medianville-savings] | at [171, 1995]; orgs ['O0651'] | changed |
| landmarks[id=d2-larkin-strip] | at no point; orgs ['O0041'] | changed |
| landmarks[id=d2-larkin-drug-strip] | at no point; orgs assigned | changed |
| landmarks[id=d2-larkin-methodist] | at no point; orgs assigned | changed |
| landmarks[id=d2-route-6-stop] | at no point; orgs ['O1139'] | changed |
| landmarks[id=d2-cutler-run-floodplain] | at no point; orgs scenery | changed |
| landmarks[id=d2-spur-exhaust-zone] | at no point; orgs scenery | changed |
| landmarks[id=d2-red-rated-blocks] | at no point; orgs scenery | changed |
| landmarks[id=d2-maple-glen] | at no point; orgs ['O0557'] | changed |
| landmarks[id=d2-airfield] | at [6000, 3000]; orgs ['O1144'] | changed |
| landmarks[id=d2-kettle-creek-mhc] | at no point; orgs ['O1179'] | changed: moves to north bank |
| landmarks[id=d3-fox-hollow-pod] | at [-1600, 6800]; orgs scenery | changed |
| landmarks[id=d3-hollow-commons] | at [-1600, 7110]; orgs assigned | changed |
| landmarks[id=d3-toll-plaza] | at [2645, 5687]; orgs ['O1151'] | unchanged |
| landmarks[id=d3-elementary-school] | at [-1800, 6600]; orgs ['O1092'] | changed |
| landmarks[id=d3-kettle-yoder-dairies] | at no point; orgs scenery | changed |
| landmarks[id=d3-stormwater-pond] | at no point; orgs scenery | changed |
| landmarks[id=d3-water-tower] | at no point; orgs scenery | changed |
| landmarks[id=d3-wexford-commons] | at no point; orgs ['O0560'] | changed: needs a site |
| landmarks[id=d4-ashford-mills] | at [11221, -1466]; orgs scenery | unchanged |
| landmarks[id=d4-jail] | at [11291, -1371]; orgs ['O1130'] | unchanged |
| landmarks[id=d4-mill-houses] | at no point; orgs scenery | unchanged |
| landmarks[id=d4-spindle-street-row] | at no point; orgs scenery | unchanged |
| landmarks[id=d4-wexley-college] | at [12020, -370]; orgs ['O1114'] | unchanged |
| landmarks[id=d4-ashford-arms] | at no point; orgs ['O1183'] | unchanged |
| landmarks[id=d4-former-hospital] | at [11298, -922]; orgs ['O0434'] | unchanged |
| landmarks[id=d4-rent-to-own] | at no point; orgs ['O0125'] | unchanged |
| landmarks[id=d4-pay-advance-kiosk] | at no point; orgs scenery | unchanged |
| landmarks[id=d4-regional-medical-center] | at [10133, -267]; orgs ['O0427'] | unchanged |
| landmarks[id=d4-county-courthouse] | at [11155, -809]; orgs ['O1127', 'O1125'] | unchanged |
| landmarks[id=d4-cedar-hollow] | at no point; orgs ['O0558'] | unchanged |
| landmarks[id=d4-mill-hill-grocery] | at no point; orgs assigned | unchanged |
| landmarks[id=d4-mill-hill-baptist] | at no point; orgs assigned | unchanged |
| landmarks[id=d4-water-tower] | at no point; orgs scenery | unchanged |
| landmarks[id=d5-main-street] | at no point; orgs scenery | unchanged |
| landmarks[id=d5-elevator] | at [-17360, 2277]; orgs ['O1257'] | unchanged |
| landmarks[id=d5-prairie-view-park] | at [-15630, 3070]; orgs scenery | unchanged |
| landmarks[id=d5-former-bank] | at no point; orgs scenery | unchanged |
| landmarks[id=d5-former-grocery] | at no point; orgs scenery | unchanged |
| landmarks[id=d5-dollar-stores] | at no point; orgs ['O0048', 'O0049'] | unchanged |
| landmarks[id=d5-atms] | at no point; orgs scenery | unchanged |
| landmarks[id=d5-county-courthouse] | at [-17082, 2739]; orgs ['O1129', 'O1126'] | unchanged |
| landmarks[id=d5-town-hall] | at [-17078, 2647]; orgs ['O1124'] | unchanged |
| landmarks[id=d5-prairie-view-manor] | at no point; orgs ['O0559'] | unchanged |
| landmarks[id=d5-first-lutheran] | at no point; orgs assigned | unchanged |
| landmarks[id=d5-main-street-signs] | at no point; orgs assigned | unchanged |
| landmarks[id=d5-water-tower] | at no point; orgs scenery | unchanged |
| landmarks[id=d6-crossroads] | at [-9000, 1609]; orgs scenery | unchanged |
| landmarks[id=d6-store-and-post-office] | at [-8960, 1790]; orgs ['O0037', 'O1160'] | unchanged |
| landmarks[id=d6-gas-and-grocery] | at [-8970, 1720]; orgs assigned | unchanged |
| landmarks[id=d6-crossroads-chapel] | at [-9040, 1710]; orgs assigned | unchanged |
| landmarks[id=d6-former-pharmacy] | at [-9045, 1795]; orgs scenery | unchanged |
| landmarks[id=d6-dollar-store] | at [-8920, 1718]; orgs ['O0050'] | unchanged |
| landmarks[id=d6-route-9-mhp] | at [-9150, 1500]; orgs ['O1185'] | unchanged |
| landmarks[id=d6-packing-shed] | at no point; orgs scenery | unchanged |
| landmarks[id=d6-rivera-produce] | at [-11000, 1680]; orgs ['O1583'] | unchanged |
| landmarks[id=d6-tolliver-valley-orchards] | at [-7200, 1250]; orgs ['O1584'] | unchanged |
| landmarks[id=d6-bittersweet] | at [-8850, 2600]; orgs ['O1586'] | unchanged |
| landmarks[id=d6-halloran-farm] | at no point; orgs assigned | unchanged |
| landmarks[id=d6-okafor-farm] | at no point; orgs assigned | unchanged |
| landmarks[id=d6-redstone-quarry] | at [-12000, 4500]; orgs ['O1172'] | unchanged |
| landmarks (new entries) | — | new: reservoir, schools |

## 3d. JSON lens_attachments (keyed block/id, 88)

| JSON path | Current value (short) | A5 changes? |
|---|---|---|
| lens_attachments.pelham/H1 | Urban renewal clears the Pelham rowhouse…; attach ["d1-renewal-area", "d1-civic-center"] | unchanged |
| lens_attachments.pelham/H2 | The rooming hotels come down; attach ["d1-former-rooming-hotels"] | unchanged |
| lens_attachments.pelham/EC1 | Rents up 40 percent as offices become lo…; attach ["d1-former-rooming-hotels"] | unchanged |
| lens_attachments.pelham/EC2 | A plasma center in the old department st…; attach ["d1-old-department-store"] | unchanged |
| lens_attachments.pelham/P1 | Night buses end at 11 p.m.; attach ["d1-transit-center"] | unchanged |
| lens_attachments.pelham/P2 | Landlord law: late fees and fast evictio…; attach ["area:d1-pelham-block"] | unchanged |
| lens_attachments.pelham/E1 | Walk-ups with no laundry hookups; attach ["d1-walkups"] | unchanged |
| lens_attachments.pelham/E2 | Parking where the homes stood; attach ["d1-garage", "d1-renewal-area"] | unchanged |
| lens_attachments.pelham/S1 | Services clustered downtown; attach ["d1-services-cluster"] | unchanged |
| lens_attachments.pelham/S2 | Doubling up; attach ["area:d1-pelham-block"] | unchanged |
| lens_attachments.pelham/DW1 | Fees fall on thin balances; attach ["district:D1"] | unchanged |
| lens_attachments.pelham/DW2 | Buses that don't come; attach ["district:D1", "d1-transit-center"] | unchanged |
| lens_attachments.pelham/DW3 | Schedules with little notice; attach ["district:D1"] | unchanged |
| lens_attachments.pelham/DH1 | Renewal and highways through downtown; attach ["district:D1", "d1-renewal-area", "geo:interstate-spur"] | changed |
| lens_attachments.pelham/DE1 | Pavement holds the heat; attach ["district:D1"] | unchanged |
| lens_attachments.larkin/H1 | Rated “hazardous” on the 1938 appraisal …; attach ["d2-red-rated-blocks"] | changed |
| lens_attachments.larkin/H3 | Medianville Works closes; attach ["d2-medianville-works-site"] | changed |
| lens_attachments.larkin/H2 | The interstate spur goes through; attach ["geo:interstate-spur", "d2-larkin-avenue"] | changed |
| lens_attachments.larkin/E1 | Cutler Run floodplain; attach ["d2-cutler-run-floodplain"] | changed |
| lens_attachments.larkin/E2 | Highway air; attach ["d2-spur-exhaust-zone"] | changed |
| lens_attachments.larkin/P1 | The last bank branches close; attach ["d2-old-medianville-savings"] | changed |
| lens_attachments.larkin/EC1 | Hourly work, short-notice schedules; attach ["d2-medianville-works-site"] | changed |
| lens_attachments.larkin/P2 | State rules on check cashing and payday …; attach ["area:d2-larkin-block"] | changed |
| lens_attachments.larkin/P3 | Route 6 service cut; attach ["d2-route-6-stop"] | changed |
| lens_attachments.larkin/P4 | Zoning and the missing grocery; attach ["d2-larkin-strip"] | changed |
| lens_attachments.larkin/S1 | An immigrant gateway; attach ["area:d2-larkin-block"] | changed |
| lens_attachments.larkin/S2 | Church savings circles; attach ["area:d2-larkin-block", "d2-larkin-methodist"] | changed |
| lens_attachments.larkin/DW1 | High-cost lenders fill the gap; attach ["district:D2", "d2-larkin-strip"] | changed |
| lens_attachments.larkin/DW2 | Behind on the utility bill; attach ["district:D2"] | unchanged |
| lens_attachments.larkin/DW3 | Check cashers chosen on purpose; attach ["district:D2", "d2-old-medianville-savings"] | changed |
| lens_attachments.larkin/DW4 | Local routes thinned; attach ["district:D2", "d2-route-6-stop"] | changed |
| lens_attachments.larkin/DH1 | Neighborhoods graded for lending; attach ["district:D2", "d2-red-rated-blocks"] | changed |
| lens_attachments.larkin/DE1 | Postwar houses getting old; attach ["district:D2"] | unchanged |
| lens_attachments.foxhollow/H1 | The dairy farms are subdivided; attach ["d3-kettle-yoder-dairies"] | changed |
| lens_attachments.foxhollow/P1 | The Parkway: a private toll road; attach ["geo:hollow-parkway", "d3-toll-plaza"] | unchanged |
| lens_attachments.foxhollow/P2 | An HOA for every new subdivision; attach ["area:d3-fox-hollow-pod"] | changed |
| lens_attachments.foxhollow/P3 | Unincorporated: no city services; attach ["area:d3-fox-hollow-pod"] | changed |
| lens_attachments.foxhollow/EC1 | Jobs 13 miles away, two cars needed; attach ["geo:hollow-parkway"] | unchanged |
| lens_attachments.foxhollow/EC2 | The reassessment raises escrow; attach ["area:d3-fox-hollow-pod"] | changed |
| lens_attachments.foxhollow/E1 | Cul-de-sacs, no sidewalks or bus; attach ["area:d3-fox-hollow-pod"] | changed |
| lens_attachments.foxhollow/S1 | The activity economy; attach ["area:d3-fox-hollow-pod"] | changed |
| lens_attachments.foxhollow/DW1 | Child care priced like rent; attach ["district:D3"] | unchanged |
| lens_attachments.foxhollow/DW2 | Caring for parents from a distance; attach ["district:D3"] | unchanged |
| lens_attachments.foxhollow/DW3 | Errands that still need a counter; attach ["district:D3"] | unchanged |
| lens_attachments.foxhollow/DH1 | Interchanges reach the farms; attach ["district:D3", "geo:interstate"] | unchanged |
| lens_attachments.foxhollow/DE1 | Zoned for driving; attach ["district:D3"] | unchanged |
| lens_attachments.ashford/H1 | Ashford Mills closes; attach ["d4-ashford-mills", "d4-mill-houses"] | unchanged |
| lens_attachments.ashford/P1 | The county jail goes into the mill yard; attach ["d4-jail"] | unchanged |
| lens_attachments.ashford/P2 | Jail phone and commissary contracts; attach ["d4-jail"] | unchanged |
| lens_attachments.ashford/P3 | The bus to Medianville is cut; attach ["geo:ashford-road"] | unchanged |
| lens_attachments.ashford/EC1 | The college is the biggest employer; attach ["d4-wexley-college"] | unchanged |
| lens_attachments.ashford/EC2 | Rent-to-own and pay advances on Mill Str…; attach ["d4-rent-to-own", "d4-pay-advance-kiosk"] | unchanged |
| lens_attachments.ashford/E1 | The hospital closes; urgent care stays; attach ["d4-former-hospital"] | unchanged |
| lens_attachments.ashford/S1 | Families who visit the jail; attach ["d4-jail"] | unchanged |
| lens_attachments.ashford/DW1 | Paperwork that ends coverage; attach ["district:D4"] | unchanged |
| lens_attachments.ashford/DW2 | Hours that won't hold still; attach ["district:D4"] | unchanged |
| lens_attachments.ashford/DW3 | Raises that cost more than they pay; attach ["district:D4"] | unchanged |
| lens_attachments.ashford/DW4 | The car as collateral; attach ["district:D4"] | unchanged |
| lens_attachments.ashford/DH1 | The factories close; attach ["district:D4", "d4-ashford-mills"] | unchanged |
| lens_attachments.ashford/DE1 | Empty mills and old ground; attach ["district:D4", "d4-ashford-mills"] | unchanged |
| lens_attachments.dunmore/H1 | The railroad is abandoned; attach ["geo:old-rail-bed", "d5-elevator"] | unchanged |
| lens_attachments.dunmore/EC1 | The park is sold to an investor; attach ["d5-prairie-view-park"] | unchanged |
| lens_attachments.dunmore/EC2 | The last bank branch closes; attach ["d5-former-bank", "d5-atms"] | unchanged |
| lens_attachments.dunmore/EC3 | Dollar stores replace the grocery; attach ["d5-dollar-stores", "d5-former-grocery"] | unchanged |
| lens_attachments.dunmore/P1 | The state pays Medicare premiums for low…; attach ["area:d5-main-street-block"] | unchanged |
| lens_attachments.dunmore/P2 | Medicaid home care rates; attach ["area:d5-main-street-block"] | unchanged |
| lens_attachments.dunmore/E1 | Thirty-five miles to the hospital; attach ["geo:state-road"] | unchanged |
| lens_attachments.dunmore/S1 | Aging in place; attach ["area:d5-main-street-block"] | unchanged |
| lens_attachments.dunmore/DW1 | Cash where the banks left; attach ["district:D5", "d5-former-bank"] | unchanged |
| lens_attachments.dunmore/DW2 | Home care hours go unfilled; attach ["district:D5"] | unchanged |
| lens_attachments.dunmore/DW3 | Called in on a day off; attach ["district:D5"] | unchanged |
| lens_attachments.dunmore/DW4 | Dialysis an hour away; attach ["district:D5"] | unchanged |
| lens_attachments.dunmore/DH1 | Fewer, bigger farms; attach ["district:D5"] | unchanged |
| lens_attachments.dunmore/DE1 | Homes on rented land; attach ["district:D5", "d5-prairie-view-park"] | unchanged |
| lens_attachments.crossroads/H1 | The farm crisis; attach ["area:d6-crossroads-block"] | unchanged |
| lens_attachments.crossroads/EC1 | Patchwork work; attach ["area:d6-crossroads-block", "d6-packing-shed"] | unchanged |
| lens_attachments.crossroads/EC2 | The pharmacy closes; attach ["d6-former-pharmacy"] | unchanged |
| lens_attachments.crossroads/P1 | No public transit in the county; attach ["area:d6-crossroads-block"] | unchanged |
| lens_attachments.crossroads/P2 | School districts consolidated; attach ["area:d6-crossroads-block"] | unchanged |
| lens_attachments.crossroads/E1 | Broadband stops at Route 9; attach ["geo:route-9"] | unchanged |
| lens_attachments.crossroads/E2 | Eleven miles to town; attach ["geo:state-road"] | unchanged |
| lens_attachments.crossroads/S1 | Church ride lists; attach ["d6-crossroads-chapel"] | unchanged |
| lens_attachments.crossroads/DW1 | A pharmacy desert; attach ["district:D6", "d6-former-pharmacy"] | unchanged |
| lens_attachments.crossroads/DW2 | Prices at the counter, debt after; attach ["district:D6"] | unchanged |
| lens_attachments.crossroads/DW3 | Caregivers on the road; attach ["district:D6"] | unchanged |
| lens_attachments.crossroads/DW4 | Seasonal guest workers; attach ["district:D6", "d6-rivera-produce", "d6-tolliver-valley-orc… | unchanged |
| lens_attachments.crossroads/DH1 | The farm crisis; attach ["district:D6"] | unchanged |
| lens_attachments.crossroads/DE1 | Services consolidated far away; attach ["district:D6"] | unchanged |

## 4. Spec version string references (`spec-v1.1` / `spec-v1`)

| Location | Line or JSON path | Text (context) |
|---|---|---|
| .md | line 3 | version: spec-v1.1 (spec-v1.1) |
| .md | line 8 | **Version `spec-v1.1`, 2026-12-01** (first pu (spec-v1.1) |
| .md | line 8 | -12-01** (first published as `spec-v1`, 2026-11-30). The singl (spec-v1) |
| .md | line 10 | Top-level keys: `version` (`"spec-v1.1"`), `date`, `changelog`, (spec-v1.1) |
| .md | line 10 | s` and `place_families` since spec-v1.1), and since spec-v1.1 `s (spec-v1.1) |
| .md | line 10 | ` since spec-v1.1), and since spec-v1.1 `scale`, `county_line`, (spec-v1.1) |
| .md | line 21 | **spec-v1.1, 2026-12-01.** Jason's a (spec-v1.1) |
| .md | line 56 | 550) → (250, 1200); 8 points (spec-v1.1) / 26 m / Name from the (spec-v1.1) |
| .md | line 56 | , Downtown. **Bent into D2 in spec-v1.1 (C11):** it leaves the i (spec-v1.1) |
| .md | line 57 | or in 2006. **A toll plaza** (spec-v1.1, C1) at (2645, 5687), wh (spec-v1.1) |
| .md | line 62 | / **Airfield** (spec-v1.1) / regional airfield / r (spec-v1.1) |
| .md | line 63 | / **County line** (spec-v1.1) / minimap only / x = −6 (spec-v1.1) |
| .md | line 91 | od of its own district. Since spec-v1.1, so does one whose name (spec-v1.1) |
| .md | line 91 | 's `neighbourhoods_in_run` is spec-v1's looser count, kept as (spec-v1) |
| .md | line 99 | 60 m); Midtown (j12–15; since spec-v1.1, j8–15 outside the other (spec-v1.1) |
| .md | line 105 | the interstate (east). Since spec-v1.1 the spur cuts across it (spec-v1.1) |
| .md | line 109 | 1961; the spur crosses there (spec-v1.1). The mapped block is La (spec-v1.1) |
| .md | line 144 | idor beyond the hamlet: since spec-v1.1, within 2 km of Route 9) (spec-v1.1) |
| .md | line 144 | 000, away from Route 9: since spec-v1.1, everything else west of (spec-v1.1) |
| .md | line 144 | lse west of x = −6000). Since spec-v1.1 the farms east of the co (spec-v1.1) |
| .md | line 149 | to (open question 3). **Since spec-v1.1 (question 3, answer a)** (spec-v1.1) |
| .md | line 184 | dianville Regional Airport** (spec-v1.1; was the authority's off (spec-v1.1) |
| .md | line 188 | *Hollow Parkway toll plaza** (spec-v1.1; was a camera gantry) (b (spec-v1.1) |
| .md | line 188 | sition, turned to the road in spec-v1.1); era kit line 1587; Jas (spec-v1.1) |
| .md | line 377 | ch building stands for. Since spec-v1.1, places marked *assigned (spec-v1.1) |
| .md | line 399 | e same way (pad counts set in spec-v1.1). (spec-v1.1) |
| .md | line 401 | eal-day.js`'s `kindOf`: since spec-v1.1, shop, office, church, s (spec-v1.1) |
| .md | line 402 | as rural addresses are. Since spec-v1.1 the plan writes each bui (spec-v1.1) |
| .md | line 403 | holds live on their blocks** (spec-v1.1, group A). Each block's (spec-v1.1) |
| .md | line 412 | ay (toll)" / **Jason, Nov 30 (spec-v1.1): a real toll plaza.** B (spec-v1.1) |
| .md | line 412 | t; blocks.json is not edited. spec-v1 had chosen a camera gant (spec-v1) |
| .md | line 422 | 1750–2350) / **Jason, Nov 30 (spec-v1.1): bent further into D2.* (spec-v1.1) |
| .md | line 422 | lots. No labels on the land. spec-v1 had kept the lab's corne (spec-v1) |
| .md | line 423 | question 4. **Jason, Nov 30 (spec-v1.1): leave both as they are (spec-v1.1) |
| .md | line 424 | only (question 6, answered in spec-v1.1). "No public transit in (spec-v1.1) |
| .md | line 425 | question 4. **Jason, Nov 30 (spec-v1.1): leave both as they are (spec-v1.1) |
| .md | line 426 | question 4. **Jason, Nov 30 (spec-v1.1): leave both as they are (spec-v1.1) |
| .md | line 431 | ssed layout** (Jason, Nov 30, spec-v1.1: question 1, answer a), (spec-v1.1) |
| .md | line 433 | buildings / **Jason, Nov 30 (spec-v1.1): assigned** (question 3 (spec-v1.1) |
| .md | line 441 | ason on Nov 30 and applied in spec-v1.1 (changelog at the top). (spec-v1.1) |
| .json | version | spec-v1.1 (spec-v1.1) |
| .json | changelog.0.version | spec-v1.1 (spec-v1.1) |
| .json | changelog.1.version | spec-v1 (spec-v1) |
| .json | neighbourhoods.D1.Midtown | 8–15 outside the cells above (spec-v1.1: j8–11 outside the core (spec-v1.1) |
| .json | neighbourhoods.D2.Airport Road | annex east of the interstate (spec-v1.1) (spec-v1.1) |
| .json | neighbourhoods.D6.Open country | district's own name, added in spec-v1.1 so every building has a (spec-v1.1) |
| .json | neighbourhoods.rule | bourhood of its own district. spec-v1.1: otherwise, a name that (spec-v1.1) |
| .json | neighbourhoods.rule | ct's neighbourhoods_in_run is spec-v1's looser count and is ke (spec-v1) |
| .json | geography.5.source | 491, bent further into D2 in spec-v1.1 (C11); name from era kit (spec-v1.1) |
| .json | geography.6.note | a toll plaza (spec-v1.1, C1) where the lab put i (spec-v1.1) |
| .json | landmarks.35.source | sition, turned to the road in spec-v1.1); era kit line 1587; Jas (spec-v1.1) |
| .json | addressing.numbering_note | spec-v1.1: the plan writes each bu (spec-v1.1) |

