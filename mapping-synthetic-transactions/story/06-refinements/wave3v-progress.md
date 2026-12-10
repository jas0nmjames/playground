# Wave 3v progress (A5: spec-v2, plan-v2)

**State: done (2026-12-08).** Prompt: [prompts/wave3v-a5-spec-plan-v2.md](prompts/wave3v-a5-spec-plan-v2.md).
Branch: `medianville-a5-spec-plan-v2` (from origin/development at b682375).

The check-in scheduled into this session (moved after each step) was cancelled when the run finished.

## Steps
| Step | State | Commit |
|---|---|---|
| 0 Setup (branch, prompt, this file) | done | 9461955 |
| 1 Inventories (Haiku, low; a: src/a5_geometry.json; b–d: wave3v/inventory-*.md) | done | e38821e |
| 2 Spec-v2 (md+json, frozen v1.1 copies, screenshots/spec-v2/) | done | 938ac6e |
| 2b Draft PR | done | #170 |
| 3 Lens rewordings (blocks.json text + all six plan fields -> plan-v2; agent pages regenerated) | done | 3a71cdc |
| 4a Tests first (plan_common version switch, test_plan_v2.py) | done | e1af875 |
| 4b Builder A (Sonnet, worktree): city_plan.mjs -> data/plan/v2 | done | bf24bc4 |
| 4c Builder B (Sonnet, worktree): assign_addresses v2 tiles, building_id_map.py, tag comparison | done (tags unchanged: all 19 sidecars byte-identical, so no tags-v2.2) | 5dc892e |
| 4d Viewer pointer (city/plan.js PLAN, plan= in links, id-map translation) | done | 0ad008b |
| 4e Merge builders, fixes, addresses/id map on v2; plan/address/lens suites 62 passed | done | 97e951f |
| 5 Full suites (--run-slow), viewer tests, links, screenshots, deploy preview | done: --run-slow 182 passed + test_viewer (all 16 viewer files) after the last fix; links 0 broken; screenshots/wave3v/; preview https://deploy-preview-170--medianville.jasonjames.works | 0218d0a, bce9c8b, df1335d, 7b488bf |
| 6 Docs | done (decisions, references, README, About, agents; plan-data notes for connectors and Larkin) | a895c77, aa9346c, bce9c8b |
| 7 Review, ready for review | done: review by Opus 5.5 at max effort (Fable 5.2 needed usage credits); fixes in; PR #170 ready for review, not merged; check-in cancelled | 002131b, 7b488bf |

## Judgment calls
- Name check: a few standard web searches, despite "no web search", because the prompt's own name-check method needs it. A5's Stone Creek is real near Fayetteville (subdivision, street) -> Shale Run; Little Kettle Creek is real (Wilkes Co.) -> Kettle Creek's tributary left unnamed. Fox Branch exists far away (Jeff Davis Co.), kept as Kettle Creek was. Generic street words (flowers, gems) not checked, as the method excludes them.
- New creek: Brannock Run (x about 1650-2250), its floodplain at Larkin's west end. Larkin moved south to z about 1975-2038 to fit 2.1 km from the floodplain (x 2000) to Ninth (x 4099). The spur re-routed: leaves the interstate at about (4400, 2900), crosses Larkin at Ninth (A5 left it at z 1850).
- Spec-v1.1's Parkway, interstate and toll plaza kept (A5 within about 200 m); A5's river meander adopted, rail moved west of x -1000 to clear it.
- Fox Hollow moved about 500 m west to (-2102, 6784): the x = -1609 mile road ran through the v1 pod, and phases may not cross mile roads.
- D3 communities drawn at 0.66-0.8 of A5's outlines so houses fit (8,417 capacity vs 7,522 needed); garden apartments = the 830-unit queue, not 1,338 renters.
- D2 non-Larkin tracts drawn at 0.86 of A5 (A5 had 44% spare); leftover blocks stay fields; fill nearest Downtown first.
- Landmark d2-cutler-run-floodplain replaced by d2-brannock-run-floodplain (to be mapped in the id map / docs).
- D3 arterial at x = -4 miles renamed from Sycamore Ridge Road to Hayfield Road (Sycamore Ridge is now north of the river).
- Miniature: cells are free rectangles on the same 24 x 18 board; D2 and D3 split across cells.
- Lens rewordings planned (step 3): larkin/E1 title + lines[0] Cutler -> Brannock Run; larkin/H3 "district" -> "neighborhood"; foxhollow summary "reached by" -> "reached fastest by"; EC1 "by the Parkway" -> "by the Parkway or the county roads". P1, F1 and plates unchanged (no only-way-in claim, no wrong direction).
- Decision numbers: 3.40 Larkin/Brannock Run, 3.41 county roads, 3.42 north community, 3.43 lens rewordings; 5.9 plan versions and id map.
- systems-lens/directions.html (the earlier directions, kept as history) still says "Cutler Run floodplain" and "north end of the district": left as it is, like the archive.
- All six blocks' plan_version set to plan-v2 (only larkin and foxhollow extents move); centre = mean of the area polygon's corners, as in v1.
- Viewer: new place links carry plan=v2; a place= link without plan= is a plan-v1 id and goes through building-id-map-v1.csv. Old cam= positions in links are not translated (D2/D3 moved).
- Miniature board: today's 20 x 20 v3 board stays (wave 4 rebuilds it); spec-v2 cells and rep tiles are ready for it.
- D3 phase streets: one name per street (a repeated name takes the next street word, then a number), so no address names two homes.
- Section roads: the "never bridge the river, stop at the State Road" rule applies near the city only (x -6000..9500); out in the country lines stop 150 m short of the river, so the Route 9 crossroads keeps its roads (spec-v2 section 2 says so).
- Spec fixes found in the build: interchange roads are County Rd 14 and 15 (not 15 and 16); Prairie Parkway -> Prairie Crossing Parkway (D5 has Prairie Avenue); D3 neighbourhood rule text moved to the "order" key.
- Tests adjusted (not weakened on purpose): D3 apartments are checked in the apartment sites (spec sends them there, outside phases); an area landmark of many assigned buildings (Water Street warehouses) checks its area, not each building; the id-map test skips outside organizations (no building).
- Builder A: reservoir in county.json water as a closed ring; toll plaza and site polygons added to D3's outline, holdout farms cut out; D1 Northside blocks need corners 62 m from the river (D1 has 171 fewer buildings than v1, units unchanged); 41 of 48 phases built.
- Rehousing vs v1 (in block / overflow / max m): larkin 419/1/2995 (v1 419/1/568; the one is a pad household, and the mobile home park is now in the Kettle Creek tract across the river); foxhollow 206/214/474 (v1 181/239/1226); dunmore 183/197/157 (unchanged); crossroads 347/11/379 (v1 358/0/0); pelham and ashford unchanged.
- Tags: all 19 sidecars recompute byte-identical, so no tags-v2.2.
- Road network (found in step 5 by the movers test): plan-v2's roads were 76 pieces for the viewer's router (plan-v1: 11), so cars couldn't reach most D3 phases, site drives, several D2 tract grids or Northside. Fixed in the generator, not the viewer: after the buildings stand, `connectIslands()` gives each piece one connector (a road record of one of its own streets, straight on from a dead end or the shortest clear line), 75 in all, 21-268 m, none through a building, limited-access road, runway, keep-out or the Ash River. Only county.json changes; buildings, numbers and addresses don't. Plan-v1's own ten small islands in D4/D5 are joined too (in plan-v2 only). New test: test_the_roads_are_one_network_for_the_viewers_router.
- Fox Hollow's school drives were named after the site id ("100 fox-hollow-school North Drive" was an organization's address): the site-name table now has Fox Hollow School; two org addresses change, no ids.
- Viewer, plan-v2 road kinds: the map sheet and Full scale had no style for `boulevard` and `ramp` (the map sheet threw); they get one, and an unknown kind falls back to a street.
- Viewer, `_firstCar` (Full scale's car pick helper for tests and the demo) now requires that no building is under the car's neighbouring rays, since a plan-v2 driveway car next to a house was picked as the place.
- Viewer tests that flew to plan-v1 spots (Fox Hollow at (-1617, 7865), Larkin at (-577, 1931)) now fly to plan-v2's ((-2102, 6784), (3048, 2048)); the movers test routes on plan-v2's county.
- Pre-existing, not fixed: tests/viewer/search.test.cjs and chapter-one.test.cjs time out navigating here on the base commit b682375 as well (the page never reaches "load" under software WebGL in this container).
- Larkin's east half was fields (found in the step 5 screenshots: the lens's centre (3048, 2048), where "Open over the city" lands, had 31 buildings within 250 m): D2's fill went nearest Downtown first and stopped at x 2900. The mapped block's blocks now fill with houses first (645 houses + the same 208 apartment units; v2 before: 257 + 208), so Larkin is built to Ninth as the lens and spec draw it. D2's building count (6,617) and the rehousing (419 / 1) are unchanged; D2's ids and addresses renumber, and the id map is rewritten.
- Final review (Fable 5.2 needed usage credits, so Opus 5.5 at max effort): no blockers; rules, reproducibility and the one road network confirmed. Fixed from it: an old Full-scale link with a place now looks at the plan-v2 building (the plan-v1 camera stood over other land) and every Full-scale camera link carries plan=; the place-link test now uses an organization whose building id really changed (O0124, D2-000241 -> D2-000013) and checks an old Full-scale link; the spec's placeholder phase names ("Fox Hollow Phase 8", "Highland Meadows Meadow", 70 addresses) are now Fox Hollow Heights and Highland Meadows Farms; a test guards Larkin's houses; the Miniature-to-Full-scale fallback aims at the district's nearest neighbourhood when its bounding box point falls in another district; spec text says six Fox Hollow courts (three named) and nine new creeks besides Brannock Run; C10/C11 point to C27 and 3.40; data-doc counts and timing; ramp signs; the connector loop's bound; a one-sided-street test hole. Left: all five plan-v1 hangars map to one plan-v2 building (landmark-only buildings never write place=).
- Two viewer tests (search, chapter-one) opened a bare page without the local three.js route and timed out here, on the base commit too; they now open through the helper. That showed a base-commit bug: a #place= link to a home lost place= when rewritten (it opens the household in the Miniature); fixed.
- Branch named as the prompt asks (`medianville-a5-spec-plan-v2`), not the session's default `claude/...` branch.

## Notes for a fresh start
- After builder A lands: `python3 tools/assign_addresses.py` then `python3 tools/building_id_map.py` (defaults to v2), then tests.
- If builders were lost: their briefs are in the session transcript; A = make tools/city_plan.mjs write plan-v2 from spec-v2 (D2 six tract grids, D3 communities of phases, section-road rule, creeks/greenbelts, interchanges); B = tools/assign_addresses.py v2 (spec by manifest spec_version, multi-cell tiles), tools/building_id_map.py, tag comparison. Contract: sim/tests/test_plan_v2.py + test_city_plan.py.
- Spec-v2 JSON is generated by screenshots/spec-v2/src/build_spec_v2.py (needs shapely, matplotlib); rerun it after any spec change. Check render: screenshots/spec-v2/src/render_check.py.
- Tests read the live spec (sim/tests/plan_common.py SPEC_JSON) and tools/city_plan.mjs reads it too: step 4 must make plan-v1 checks read reference/medianville-city-plan-spec-v1.1.json (pick spec by the plan's spec_version) so v1 stays checkable. Plan-v1 tests are expected to fail between step 2 and step 4.
- v1 regenerates from commit b682375 (blocks.json extents move to v2 in step 3).
