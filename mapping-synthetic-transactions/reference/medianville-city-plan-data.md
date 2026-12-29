---
status: design record
version: plan-v3, plan-v2 and plan-v1 (data format), address-v1 (assignment)
date: 2026-12-26
---
# Medianville city plan as data

**Plan `plan-v1` and addresses `address-v1`, from spec `spec-v1.1`, 2026-12-01.** Wave 2 of 6. This record says what is in `data/plan/v1/`, what every field means, how ids and chunks work, how big the files are, and how to make them again. Nothing here is drawn yet: wave 3 builds the Full scale city on it, and wave 4 rebuilds the Miniature on it.

**Plan `plan-v2`, from spec `spec-v2` (A5, the valley city), 2026-12-08 (wave 3v).** `data/plan/v2/` has the same files and format as plan-v1, written by the same tools, and was the plan the viewer read until plan-v3 (`PLAN` in `city/plan.js`, [decision 5.9](../story/decisions.md#59-plan-versions-side-by-side-and-a-building-id-map)). Plan-v1 stays in `data/plan/v1/`, untouched, with its frozen spec [spec-v1.1](medianville-city-plan-spec-v1.1.md); plan-v1 regenerates from the commit before wave 3v (`b682375`), plan-v2 from the viewer v8 release (`adee68a`). What differs in plan-v2:

- **`county.json`** gains `floodplains` (Brannock Run's) and `terrain` (spec-v2's terrain formula and the north bluff, as data; nothing is lifted by it yet). `water` lists the Ash River, Cutler Run, the ten new creeks (each with `greenbelt_m`) and Weller Reservoir (a closed ring, `kind: "reservoir"`). New road kinds: `boulevard` (D3's three), `ramp` (the interchanges) and D3 `arterial`s, which are the mile roads inside an outer-suburb community. D2's and D3's `districts[].outline` are lists of polygons (D2's six tracts and the airfield; D3's four communities with the toll plaza and the sites, the holdout farms cut out as D6).
- **One road network**: every road joins one network as the viewer's router (`city/route.js`) sees it. After the buildings stand, the generator gives each piece the router can't reach (a phase's separate streets, a site's drives, a tract grid cut by a creek, Northside cut off by the river margin, and plan-v1's ten small islands in Ashford and Dunmore) one short connector: a road record of one of its own streets, carried straight on from a dead end or run by the shortest clear line to the network. There are 75, from 21 to 268 m; none touches a building, the interstate, a ramp, the Parkway, a runway or a keep-out, and none crosses the Ash River (Northside joins the grid on its own bank through North Hawthorn Street, and that grid reaches the bridges). 53 are in D3, 9 in D2, 5 in D4, 2 each in D1 and D5, and 4 on county and section roads. They add road records only; no building, number or address changes. Check: `screenshots/wave3v/road-connectors-check.png`.
- **Larkin Avenue's houses**: the mapped block's blocks (Larkin from Brannock Run to Ninth, i0–6 j21–23) fill with houses before the rest of D2, so the houses run the avenue's whole 2.1 km (645 houses with the 208 apartment units on the Juniper Street rows); D2's other blocks then fill nearest Downtown first. Before this, the fill reached only the western 1 km and the block's centre, where the lens opens over the city, was fields.
- **`cell`**: in D2 it is `[i, j]` in the grid of the building's own tract (the neighbourhood says which tract); D3 buildings have no `cell` (phases replaced the 800 m pods).
- **Ids**: building ids are renumbered. **`building-id-map-v1.csv`** (`v1_building_id,v2_building_id,why`, `why` = `household`, `organization` or `landmark`) maps each of plan-v1's 35,156 buildings that hold a household, an organization or a landmark to the plan-v2 building that holds most of the same parties (or, for a landmark, its nearest building with the same landmark id; `d2-cutler-run-floodplain` is now `d2-brannock-run-floodplain`). It is written by `tools/building_id_map.py` and read by the viewer for `#place=` links without `plan=`.
- **Tag sidecars**: `data/runs/v2/tags-v2.1/` depends on the lens rules and `block-households.csv`, not on the plan; recomputed for plan-v2 it is byte-identical, so there is no new sidecar version.

**Plan `plan-v3`, from spec `spec-v3` (the 1965–90 growth era), 2026-12-26.** `data/plan/v3/` has the same files and format and is the plan the viewer reads. Plan-v2 stays in `data/plan/v2/`, untouched, because the archived viewers v6 and v7 read it. What differs in plan-v3:

- **How it is built**: `tools/city_plan.mjs` builds plan-v2's city draw for draw, then `growthEra()` takes away what the spec vacates and builds the new pieces. A building outside them keeps its id, look and place. New buildings get new ids after the last one plan-v2 used, so **an id never names two different buildings** in plan-v2 and plan-v3.
- **`era_kit: "growth"`** on the new homes, apartments and shops (`model`: `splitfoyer`, `ranch`, `contemporary`, `garagefront`, `townhouse_mansard`, `townhouse_gable`, `apartment`, `strip`), and a new `kind`, `townhouse`: one attached home, 6.2 m wide. `city/fs-era-growth.js` draws them.
- **Addresses**: `tools/assign_addresses.py` first keeps every household and organization whose building stands unchanged (`--previous`, default `data/plan/v2`), then places the rest, in their old neighborhood while it has room. `assignment.json`'s `kept_from` counts both.
- **Id maps**: `building-id-map-v1.csv` and `building-id-map-v2.csv` (`old_building_id,building_id,why`). The plan-v2 map lists only the 7,875 buildings that are gone; any other plan-v2 id is still right. The viewer reads the first for `#place=` links without `plan=`, the second for `plan=v2`.

The source of truth for geography, districts, landmarks, streets and the addressing rules is [`medianville-city-plan-spec.md`](medianville-city-plan-spec.md) and its JSON. This record covers only the data the build writes.

## Two steps, versioned apart from the runs

| Step | Tool | Reads | Writes | Randomness |
|---|---|---|---|---|
| 1. The plan | `tools/city_plan.mjs` (Node 20+, standard library only) | the spec JSON | `manifest.json`, `county.json`, `far.json`, `chunks/<cx>_<cz>.json` | the lab's seeded generator (mulberry32) only; no `Math.random`, no clock |
| 2. Addresses | `tools/assign_addresses.py` (Python 3, standard library only) | the plan, the 19 v2 zips (`households.csv` and `organizations.csv` only), `systems-lens/block-households.csv`, `systems-lens/blocks.json` (each block's `plan.extent`) | `addresses.csv`, `org_sites.csv`, `rep_buildings.csv`, `search_index.json`, `assignment.json` | none: every order and tie-break is `sha256("medianville-address-v1|" + id)` read as hex |
| 3. The Miniature's board (M8) | `tools/miniature_board.py` (Python 3, standard library only) | the spec JSON's `miniature.cells`, `rep_buildings.csv`, the chunks and `county.json` | `miniature.js` | none: a cheapest-path router with fixed tie-breaks |
| 4. The buses | `tools/transit_plan.mjs` (Node 20+; the site's own `route.js`, `transit.js` and `fflate.js`) | `county.json`, the chunks, `addresses.csv`, `org_sites.csv`, `rep_buildings.csv`, one day's zip (its school bus rides) | `transit.json` (six city routes: line, stops, seconds between stops), `school-runs.json` (one bus run per line: school building, bell, stops) | none; `--check` reports a stale file |

The plan is versioned separately from the runs (`plan-v1`), so a change to the plan doesn't mean a new run, and a new run doesn't move the city. Addresses are drawn **after** the simulation, from fields that are the same on every day, so a household's address is the same on every day it appears.

Records' `travel_miles` still come from the simulator's district table, not from the plan, so a record's miles can differ from the distance between two buildings on the map until trips are routed on the plan.

## Coordinates and rounding

The city plan lab's world meters: **+x east, −z north**, origin near Downtown. Every coordinate and size is rounded to 0.1 m and every angle to 0.001 rad before writing. JSON keys are written in a fixed order (the order listed below); keys that don't apply to an object are left out. Lists are written in a fixed order (by id unless a list says otherwise). Running a tool twice on the same inputs writes byte-identical files.

A building's footprint is the rectangle `w × d` centered on `(x, z)`, turned by `ry` the way the lab turns it: a local point `(u, v)` is at `(x + u·cos ry + v·sin ry, z − u·sin ry + v·cos ry)`, with `u` across the front (`w`) and `v` front to back (`d`).

## Files

### `manifest.json`

`plan_version`, `spec_version`, `generator`, `chunk_m` (300), `counts` (`buildings`, and per district `buildings`, `house_units`, `apartment_units`, `pads`, `gq_beds`, `place_slots` by family, `landmark_buildings`), and `files`: every other plan file (`county.json`, `far.json` and each chunk) with `path`, `bytes`, `sha256` and, for chunks, `buildings`. Sorted by path.

### `far.json`: every building, as seen from a distance

Written by `tools/far_city.mjs`, which `city_plan.mjs` calls with the chunks (plan-v2 onward). To add it to a plan that is already built: `node tools/far_city.mjs data/plan/v2`. One file of 2.5 MB (577 KB gzipped) in place of about 2,900 requests: Full scale draws, taps and walks round every building from it, and fetches chunk files only near the camera. It holds columns, not records: `chunks` is `cx, cz, count` for each chunk in turn, and every other list has one entry per building in the same order. `x` and `z` are tenths of a metre from the chunk's corner, `id` is the step from the chunk's previous id (`D2-004512` is 2004512), `scale` says what the other numbers are multiplied by, and text columns point into `names` (-1: none). `city/fs-far.js` turns it back into the chunk files' own field names. If the distant drawing (`massing()` in `city/fs-kits.js`) starts to read another field, add it to `tools/far_city.mjs`; `tests/viewer/far-city.test.cjs` compares the two drawings vertex by vertex.

### `county.json`: everything for a coarse view and the minimap

| Key | What |
|---|---|
| `plan_version`, `spec_version` | |
| `scale_note` | "Distances not to scale", for the minimap and the town-edge signs (spec-v1.1) |
| `bounds` | the county box: x −24000…20000, z −12000…13000 |
| `water` | the Ash River and Cutler Run: `id`, `name`, `kind` (`river`, `creek`), `half_width`, `pts` (smoothed) |
| `parks` | Ash River Park: `id`, `name`, `polygon` |
| `rail` | the freight main line and the old rail bed: `id`, `name`, `kind` (`rail`, `railbed`), `half_width`, `pts` |
| `roads` | every road and street: `road_id`, `street_id`, `name`, `kind`, `district` (or `null` for highways and county roads), `width`, `half_width` (the clearance buildings keep from the centerline), `pts`, and `viaduct` (deck height) for the interstate and the spur |
| `toll_plaza` | Hollow Parkway's plaza: `road_id`, `x`, `z`, `travel_dir` (unit vector along the Parkway's tangent there), `lanes`, `booths` (points in a row across the roadway), `canopy` (`x`, `z`, `ry`, `w` across the road, `d` along it), `building_id` (the authority's office, which opens O1151) |
| `airfield` | `runway` (`ends`, `width`), `terminal_building_id` (opens O1144), `hangar_building_ids`, `road_id` (Airport Road) |
| `districts` | `id`, `name`, `outline` (a list of polygons whose union is the district; D6 is the county box minus D1–D5, written `minus`) |
| `neighbourhoods` | `district`, `name`, `outline` (list of polygons). Within a district they are listed in first-fit order: a point belongs to the first neighborhood whose outline holds it |
| `landmarks` | every spec section 4 landmark: `landmark_id`, `name`, `district`, `neighbourhood`, `x`, `z`, `org` (`fixed`, `assigned` or `scenery`), `org_ids` (fixed ones), `building_ids` |
| `fields`, `woodlots` | farm fields (`x`, `z`, `w`, `d`, `crop`) and woodlots (`x`, `z`, `r`) |
| `county_line` | `x` −6000, `z0`, `z1`, `minimap_only: true` |

### `chunks/<cx>_<cz>.json`: buildings, 300 m at a time

`cx = floor(x / 300)`, `cz = floor(z / 300)` of the building's center. Each file is `{"plan_version", "chunk": [cx, cz], "buildings": [...]}` with one building per line, sorted by `building_id`, so wave 3 can stream the city by chunk.

Each building, keys in this order:

| Key | What |
|---|---|
| `building_id` | `<district>-<6 digits>`, e.g. `D2-004512`. Stable within a plan version. Viewer links carry it as `place=` |
| `district`, `neighbourhood` | |
| `kind` | `house`, `rowhouse`, `threeflat`, `midrise`, `tower`, `apartment`, `garden_apartment`, `millhouse`, `company_row`, `farmhouse`, `rural_house`, `mobile_home`, `pad`, `shop`, `strip_bay`, `bigbox`, `office`, `civic`, `church`, `school`, `clinic`, `warehouse`, `gas_station`, `bank`, `courthouse`, `jail`, `dorm`, `college`, `nursing_home`, `assisted_living`, `shelter`, `group_home`, `treatment_house`, `bunkhouse`, `barn`, `silo`, `shed`, `elevator`, `mill`, `terminal`, `hangar`, `garage`, `bus_terminal`, `water_tower`, … |
| `use` | `home` (holds households), `gq` (a group-quarters facility's building), `place` (holds one organization, or several in a strip), `landmark` (a fixed landmark building with organizations), `scenery` (opens no record), `outbuilding` (barns, silos, hangars: opens no record) |
| `x`, `z`, `ry`, `w`, `d`, `h` | center, turn, footprint and height |
| `era_kit`, `model`, `recipe` | the district's era kit (`pelham`, `larkin`, `fox`, `ashford`, `dunmore`, `route9`), the kit's model (e.g. `ranch`, `ashby-B`, `pyramid`, `ihouse`) and a 32-bit recipe seed for wave 3's parts |
| `street_id`, `street`, `number`, `side`, `along` | the street the building faces, its house number (spec section 8 rule 6), its side (`L`/`R` going away from the numbering origin) and its distance along the street from that origin. Every building that opens a record has them |
| `cell` | `[i, j]` in its district's grid, or the pod's index in D3 |
| `tenure_class` | homes and gq: `apartment`, `house`, `pad` or `gq` |
| `units` | homes and gq: unit labels. `[""]` for a single-family home, `["Apt 1", …]` for apartments, `["Room 101", …]` or `["Bed 1", …]` for group quarters |
| `park` | pads: the mobile home park |
| `facility` | gq: the facility, as `households.csv` names it (`facility:` in `notes`), or `D1 group homes`, `D1 residential treatment`, `D2 group homes`, `D4 group homes` |
| `family` | places: `shop`, `office`, `church`, `school`, `industrial` or `farm` |
| `landmark_id`, `org_ids`, `prefer_orgs` | the landmark the building belongs to, its fixed organizations, and for *assigned* places the candidates |

### `addresses.csv`

`household_id, district, neighbourhood, building_id, unit, address, x, z`: one row for each of the 43,521 household ids in the union of the 19 v2 days, sorted by id. `address` reads `‹number› ‹street›[, ‹unit›], ‹neighbourhood›, ‹postal town›` (the neighborhood left out where it is the town's own name). `x`, `z` are the building's center.

### `org_sites.csv`

`org_id, district, neighbourhood, building_id, address, x, z`: all 1,820 organizations, sorted by id. The 79 outside Medianville read `outside` with the rest empty.

### `rep_buildings.csv`

`party_id, party_kind, district, rep_id, rep_kind, tile_x, tile_y, stands_for, model_building_id`: every household id and every organization, sorted by id, with the one Miniature building that stands for it (spec section 7).

- **Homes** (`M-D1-H01`…): per district, households (group quarters aside) in street order (neighborhood, street, number, unit, id) cut into the spec's 92, 53, 56, 36, 23 and 16 runs, as equal as possible, so a representative home stands for neighbors.
- **Group quarters** (`M-D1-G01`…): one per facility, for its residents and the facility's own organization.
- **Landmarks** (`M-L-<landmark_id>`): fixed tiles for landmarks with fixed organizations, standing for the organizations sited there.
- **Places** (`M-D1-P01`…): the district's other organizations ordered by family, neighborhood and street order, cut into 24, 18, 20, 14, 7 and 3 runs.
- **Out of town** (`M-OUT`): the 79 organizations outside Medianville, tile (0, 9).

`tile_x`, `tile_y` place the representative building on the 24 × 18 board, inside its district's cells; `stands_for` is how many rows share its `rep_id`; `model_building_id` is the Full scale building whose era-kit model the Miniature borrows.

### `miniature.js`

The Miniature's board on A5 (M8, track A), as `window.MV_BOARD`, loaded by a plain script tag before the viewer builds its board. Written by `tools/miniature_board.py`; `python3 tools/miniature_board.py --check` fails when it is stale, and `sim/tests/test_miniature_board.py` checks it.

- `nx`, `ny`: 24 × 18. `cells`: spec section 7's cells, each with its name (a D2 or D3 cell's neighborhoods, else the district) and a label tile. `districts`: each district's name and the label tile of its largest cell.
- `tiles` (row-major): the cell, the kind (`lot`, `road`, `water`, `rail`, `farm`, `park`, `field`), the features on it, a road's name (a main road's own name; a local street takes the commonest street of its neighbors' model buildings), and on a lot the representatives standing there.
- `reps`: every representative building but `M-OUT`, with its tile, district, kind, the era kit, kind and height of its model building, how many it stands for, its neighborhood, and for a landmark its name when decision 3.36's proper-name rule letters it.
- `features`: the river, the creeks, the reservoir, the freight line and old rail bed, the interstate, the spur, the Parkway, the State Road, Route 9 and Ashford Road, as tile paths. Jason chose (Dec 8, 1B) that they run along the gaps between the cells the spec names rather than following the plan's own lines: the tool's `FEATURES` table names each feature's ends and the cells it runs between, all as cell ids, and the route is the cheapest path over the tiles. Where two cells touch, a feature takes a row or column of one of them.
- Each town cell of 4 × 4 tiles or more gets a main street through its middle along its long axis, and local streets join the lots to one road network, crossing water or rail on a bridge; every lot is within two tiles of a road (18 lots are not next to one).
- `moved`: the representatives whose tile differs from `rep_buildings.csv` because a feature or main street runs through it; each moves to the emptiest nearby lot of its own cell. The viewer uses `miniature.js`'s tiles.
- `toll`: the Parkway's toll plaza, placed along the board's Parkway at the same share of its length as in the plan. `outside`: the 79 organizations outside Medianville are not a tile (Jason, Dec 8, 2A); the viewer prints them on the collar where the State Road leaves the board.

### `search_index.json`

`{"plan_version", "spec_version", "fields": ["t", "name", "district", "x", "z", "tile_x", "tile_y", "ref"], "entries": [[…], …]}`. `t` is `district`, `neighbourhood`, `street`, `landmark`, `place` or `address`; `ref` is the district id, `D2/Garfield Park`, the street id, the landmark id, the organization id or the building id. Addresses are one entry per building (no unit), and household and record ids are not here: they are looked up through `addresses.csv` and the runs.

### `assignment.json`

What the address step did: counts per district and class, vacant units, each mapped block's pinned households (in the block, overflowed, in group quarters), and any fallbacks.

## How addresses are assigned

Spec section 8, step by step. `key(id)` is `sha256("medianville-address-v1|" + id)` as hex.

1. **The universe.** Every household id in any of the 19 v2 days, with only `district`, `household_type`, `size`, `housing_tenure`, `monthly_housing_cost` and the `facility:` note, which must be the same on every day (the step stops if not). Organizations: `org_id`, `name`, `org_type`, `sector`, `district`.
2. **Classes.** Group quarters by facility. Each district's renters sorted by (`size`, `key`) fill its apartment queue (spec: D1 4,504 … D6 236); the other renters and the owners are `house`, except that each district's owners sorted by (`monthly_housing_cost`, `key`) fill its mobile home park's pads first (Prairie View 160, Kettle Creek 120, Route 9 48).
3. **The mapped blocks first.** Households pinned to a block in `systems-lens/block-households.csv` take free units of their class inside the block's extent (`blocks.json` `plan.extent`), in `key` order, units in (`building_id`, unit) order. Those that don't fit take the free units of their class nearest the extent (distance, then `building_id`, unit). Pinned group-quarters residents live in their facility. The map is a frozen input (spec section 8 rule 8): it was selected from the baseline day's records when that day was simulated and is committed once; the step reads the file, never a record.
4. **Everyone else** in `key` order takes the remaining units of their class in (`building_id`, unit) order. Group-quarters residents take beds in household-id order, so the baseline day's H-2A workers keep their beds and seasonal arrivals take the later ones.
5. **Organizations.** Fixed landmark organizations go to their landmark's building in their own district. *Assigned* landmark buildings take their candidates, then organizations of their family in `key` order, preferring their neighborhood. The rest take a place of their family, in their named neighborhood if they have one, in `key` order.

### The mapped blocks in `plan-v2`

The same households (`block-households.csv` is unchanged), in each block's spec-v2 place (blocks.json's `plan.extent`).

| Block | Pinned | In the block | In group quarters | Overflowed | Farthest overflow |
|---|---|---|---|---|---|
| Pelham Street | 520 | 459 | 56 | 5 | 16 m |
| Larkin Avenue | 420 | 419 | 0 | 1 (a pad: D2's mobile home park is in the Kettle Creek tract, across the river) | 2,995 m |
| Fox Hollow | 420 | 206 | 0 | 214 | 474 m |
| Mill Street | 480 | 6 | 469 | 5 | 29 m |
| Main Street, Dunmore | 380 | 183 | 0 | 197 | 157 m |
| Route 9 Crossroads | 360 | 347 | 2 | 11 | 379 m |

### The mapped blocks in `plan-v1`

What `assignment.json` reports. Overflow is accepted where the lab's form can't hold a block's households: the Fox Hollow pod holds 181 houses for 419 pinned owners, and Dunmore's Main Street blocks hold 55 houses for 252. Mill Street's pinned households are almost all in the jail and the college dorms, which rule 4 keeps in their facilities (the dorms stand on the campus, 650–1,050 m from Mill Street).

| Block | Pinned | In the block | In group quarters | Overflowed | Farthest overflow |
|---|---|---|---|---|---|
| Pelham Street | 520 | 459 | 56 | 5 | 16 m |
| Larkin Avenue | 420 | 419 | 0 | 1 (a pad: D2's are in Kettle Creek) | 568 m |
| Fox Hollow | 420 | 181 | 0 | 239 | 1,226 m |
| Mill Street | 480 | 6 | 469 | 5 | 29 m |
| Main Street, Dunmore | 380 | 183 | 0 | 197 | 157 m |
| Route 9 Crossroads | 360 | 358 | 2 | 0 | — |

## Regenerating

```
node tools/city_plan.mjs                 # writes data/plan/v3/ (manifest, county, chunks)
python3 tools/assign_addresses.py        # writes the address files into data/plan/v3/
python3 tools/building_id_map.py         # writes data/plan/v3/building-id-map-v1.csv and -v2.csv
python3 tools/miniature_board.py         # writes data/plan/v3/miniature.js (the Miniature's board)
python3 tools/lens_footprints.py         # writes data/plan/v3/lens-footprints.json
python3 tools/lens_places.py             # writes data/plan/v3/lens-places.json (where the lens's entries touch Full scale)
node tools/transit_plan.mjs              # writes data/plan/v3/transit.json and school-runs.json (needs the addresses and the March 3 zip)
python3 -m pytest sim/tests -k "plan or address or rep or stable" --run-slow
```

The tests read plan-v3; `MEDIANVILLE_PLAN=v1` or `v2` points them at an older plan and its frozen spec. To regenerate an older plan, check out `b682375` (plan-v1) or `adee68a` (plan-v2) and run the commands there.

## Sizes

`plan-v3`: 38,000 buildings in 2,912 chunk files, plus `county.json` and `manifest.json`: 14.3 MB in all. Homes in each district are as in plan-v2; D2 has 6 fewer apartment units to spare and 16 fewer buildings. Generation takes about 12 seconds.

`plan-v2`: 38,016 buildings in 2,903 chunk files, plus `county.json` and `manifest.json`: 14.3 MB in all. Generation takes about 11 seconds (most of it joining the road islands, which rebuilds the viewer's road graph once per connector); the address step about 9 seconds.

| | Buildings | House units | Apartment units | Pads | GQ beds | Buildings, raw | Buildings, gzipped |
|---|---|---|---|---|---|---|---|
| D1 Downtown | 10,382 | 9,285 | 4,504 | 0 | 190 | 3.67 MB | 312 KB |
| D2 Inner suburbs | 6,617 | 6,013 | 1,896 | 120 | 220 | 2.40 MB | 197 KB |
| D3 Outer suburbs | 7,973 | 7,522 | 830 | 0 | 80 | 2.80 MB | 249 KB |
| D4 Satellite city | 4,694 | 4,330 | 1,072 | 0 | 1,500 | 1.71 MB | 147 KB |
| D5 Rural town | 3,058 | 2,712 | 528 | 160 | 60 | 1.08 MB | 89 KB |
| D6 Open country | 5,292 | 2,163 | 236 | 48 | 71 | 1.44 MB | 119 KB |
| **All** | **38,016** | | | | | **13.11 MB** | **1.11 MB** |

Other plan-v2 files: `far.json` 2.54 MB (577 KB gzipped), `county.json` 1.03 MB (206 KB gzipped), `manifest.json` 388 KB, `addresses.csv` 4.26 MB, `org_sites.csv` 165 KB, `rep_buildings.csv` 2.40 MB, `search_index.json` 3.39 MB (543 KB), `building-id-map-v1.csv` 1.06 MB (187 KB).

Plan-v1, as published:

`plan-v1`: 38,177 buildings in 2,904 chunk files, plus `county.json` and `manifest.json`: 14.6 MB in all. Generation takes about 2.5 seconds; the address step about 11 seconds.

| | Buildings | House units | Apartment units | Pads | GQ beds | Buildings, raw | Buildings, gzipped |
|---|---|---|---|---|---|---|---|
| D1 Downtown | 10,553 | 9,285 | 4,504 | 0 | 190 | 3.72 MB | 324 KB |
| D2 Inner suburbs | 6,619 | 6,013 | 1,904 | 120 | 220 | 2.31 MB | 197 KB |
| D3 Outer suburbs | 7,972 | 7,522 | 830 | 0 | 80 | 2.89 MB | 269 KB |
| D4 Satellite city | 4,693 | 4,330 | 1,076 | 0 | 1,500 | 1.70 MB | 148 KB |
| D5 Rural town | 3,058 | 2,712 | 528 | 160 | 60 | 1.08 MB | 90 KB |
| D6 Open country | 5,282 | 2,163 | 236 | 48 | 71 | 1.43 MB | 112 KB |
| **All** | **38,177** | | | | | **13.13 MB** | **1.14 MB** |

A district's "raw" is its buildings serialized as in the chunks; Netlify serves the files compressed, so wave 3 streams roughly the gzipped figures.

| File | Raw | Gzipped |
|---|---|---|
| `county.json` | 860 KB | 163 KB |
| `manifest.json` | 388 KB | 136 KB |
| `addresses.csv` | 4.27 MB | 736 KB |
| `org_sites.csv` | 163 KB | 33 KB |
| `rep_buildings.csv` | 2.41 MB | 185 KB |
| `search_index.json` | 3.40 MB | 521 KB |
| `assignment.json` | 2 KB | 1 KB |

The tag sidecars (`data/runs/v2/tags-v2.1/`) are 3.7 MB for the 19 days together, from 45 bytes (the baseline day, header only) to 287 KB.
