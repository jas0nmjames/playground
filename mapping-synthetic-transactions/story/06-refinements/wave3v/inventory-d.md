# Inventory D: households, places and file writers (Medianville)

Repo: /home/user/playground/mapping-synthetic-transactions
Baseline day: v2-2027-03-03 (data/runs/v2/medianville_2027-03-03.zip, per data/runs/manifest.json `default`)
All counts computed by python (zipfile/csv/json); no data file printed whole.

## 1. Spec (spec-v1.1)

Source: reference/medianville-city-plan-spec.md (md) and reference/medianville-city-plan-spec.json (JSON).

Totals (JSON `$.totals`, L36-42): households 41,400; group_quarters_units 2,099; households_csv_rows 43,499; persons 99,743; organizations 1,820 (1,741 local + 79 outside).

| District | Lens name | Households | GQ units | CSV rows | People in hh | Renters | Owners (mortgage) | Owners (free/clear) | Places | Households JSON path (line) | md table row (line) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| D1 | Downtown | 13,789 | 190 | 13,979 | 30,187 | 7,264 | 3,823 | 2,702 | 489 | `$.districts.D1.counts` L93 | L81 |
| D2 | Inner suburbs | 8,023 | 220 | 8,243 | 19,389 | 3,048 | 2,938 | 2,037 | 360 | `$.districts.D2.counts` L195 | L82 |
| D3 | Outer suburbs | 8,352 | 80 | 8,432 | 21,492 | 1,338 | 4,546 | 2,468 | 410 | `$.districts.D3.counts` L283 | L83 |
| D4 | Satellite city | 5,397 | 1,500 | 6,897 | 12,767 | 1,721 | 2,184 | 1,492 | 278 | `$.districts.D4.counts` L369 | L84 |
| D5 | Rural town | 3,392 | 60 | 3,452 | 7,845 | 838 | 1,406 | 1,148 | 142 | `$.districts.D5.counts` L473 | L85 |
| D6 | Open country | 2,447 | 49 | 2,496 | 5,964 | 380 | 1,137 | 930 | 62 | `$.districts.D6.counts` L550 | L86 |

Group quarters facilities (JSON `counts.group_quarters`; md section 3 GQ bullets):
- D1: Harbor House Shelter (O0614) 100; residential treatment 50; group homes 40 (md L98)
- D2: Maple Glen Nursing & Rehabilitation (O0557) 180; group homes 40 (md L107)
- D3: Wexford Commons Senior Living (O0560) 80 (md L116)
- D4: Wexley College (O1114) 1,100; Medianville County Detention Center (O1130) 240; Cedar Hollow Care Center (O0558) 130; group homes 30 (md L125)
- D5: Prairie View Manor (O0559) 60 (md L134)
- D6: H-2A worker housing, baseline 16+17+16 = 49, up to 23+24+24 = 71 (md L143; JSON counts.group_quarters)

Places by kind (md L89): business / financial / government / nonprofit / religious: D1 389/14/28/19/39; D2 311/8/12/5/24; D3 365/7/11/5/22; D4 233/3/16/10/16; D5 105/7/14/6/10; D6 49/2/2/0/9. Outside: 34/27/14/4/0.

Representative building counts: the spec gives no per-district building or unit totals (buildings appear only as per-feature counts, e.g. JSON lines 1494-3048). Building totals are in section 4 below (manifest/data md).

Neighbourhoods per district (md section 3 bullet, JSON `districts.Dn.neighbourhoods_in_run` keys):
| District | md line | Names | JSON key line |
|---|---|---|---|
| D1 | L99 | Northside, Riverfront, Old Depot, Foundry District, Courthouse Square, Downtown, Midtown, College Hill (8) | L135 |
| D2 | L108 | Millrace, Garfield Park, Eastgate, Kettle Creek, Airport Road, Southgate (6) | L230 |
| D3 | L117 | Sycamore Ridge, Willow Bend, Stonebridge, Lakeshore, Prairie Crossing, Fox Hollow, Highland Meadows (7) | L311 |
| D4 | L126 | Ashford Mills, Mill Street, Ashford East, Hospital Hill (4) | L418 |
| D5 | L135 | Dunmore Square, Dunmore (2) | L501 |
| D6 | L144 | Crossroads, Route 9, Tolliver Valley (3; plus "Open country" per md L144, which addresses use) | L591 |

Other spec anchors: district headings md L93/102/111/120/129/138; org neighbourhood rule md L91; JSON `$.neighbourhoods` L598.

## 2. Plan data (data/plan/v1)

manifest.json: keys plan_version, spec_version, generator, chunk_m (300), counts{buildings, by_district}, files (2,905 entries, each path/bytes/sha256/buildings).
Per-district counts (`counts.by_district`):

| District | buildings | house units | apartment units | pads | GQ beds | landmark bldgs |
|---|---|---|---|---|---|---|
| D1 | 10,553 | 9,285 | 4,504 | 0 | 190 | 27 |
| D2 | 6,619 | 6,013 | 1,904 | 120 | 220 | 66 |
| D3 | 7,972 | 7,522 | 830 | 0 | 80 | 12 |
| D4 | 4,693 | 4,330 | 1,076 | 0 | 1,500 | 32 |
| D5 | 3,058 | 2,712 | 528 | 160 | 60 | 18 |
| D6 | 5,282 | 2,163 | 236 | 48 | 71 | 13 |
| All | 38,177 | | | | | |

Place slots by kind (`counts.by_district.Dn.place_slots`):
| District | shop | office | church | school | industrial | farm | total |
|---|---|---|---|---|---|---|---|
| D1 | 210 | 187 | 39 | 18 | 35 | 0 | 489 |
| D2 | 154 | 103 | 25 | 14 | 64 | 0 | 360 |
| D3 | 162 | 152 | 22 | 22 | 52 | 0 | 410 |
| D4 | 108 | 100 | 16 | 15 | 39 | 0 | 278 |
| D5 | 67 | 41 | 11 | 6 | 20 | 2 | 147 |
| D6 | 20 | 10 | 9 | 2 | 12 | 9 | 62 |

D5 has 147 slots but 142 placed organizations (org_sites.csv), so 5 slots are unfilled.

assignment.json (printed in full via python; small): address_version, plan_version, spec_version, dates (19 days 2027-01-19 to 2027-11-03), universe {households 43,521; organizations 1,820}, by_district, blocks, place_fallbacks 0, neighbourhood_misses [].
- by_district (apartment / house / pad / gq; vacant apt): D1 4,504/9,285/0/190; D2 1,890/6,013/120/220 (vacant 14); D3 830/7,522/0/80; D4 1,067/4,330/0/1,500 (vacant 9); D5 520/2,712/160/60 (vacant 8); D6 236/2,163/48/71.
- blocks (pinned / in block / in GQ / overflow): pelham 520/459/56/5; larkin 420/419/0/1; foxhollow 420/181/0/239; ashford 480/6/469/5; dunmore 380/183/0/197; crossroads 360/358/2/0.

addresses.csv: 43,521 rows (one per household id, H-prefixed). Columns: household_id, district, neighbourhood, building_id, unit, address, x, z. No tenure or kind column; tenure is only in households.csv.
Rows per district: D1 13,979; D2 8,243; D3 8,432; D4 6,897; D5 3,452; D6 2,518. These equal house + apartment + pad + GQ units (non-vacant), with D6 using the 71 GQ max.
Unit column non-empty: D1 4,694; D2 2,110; D3 910; D4 2,567; D5 580; D6 307, which is apartment units plus GQ units (vacant units are not rows).

org_sites.csv: 1,820 rows. Columns: org_id, district, neighbourhood, building_id, address, x, z. Rows: D1 489; D2 360; D3 410; D4 278; D5 142; D6 62; outside 79.

rep_buildings.csv: 45,341 rows. Columns: party_id, party_kind, district, rep_id, rep_kind, tile_x, tile_y, stands_for, model_building_id. Rows per district: D1 14,468 (13,979 household + 489 org); D2 8,603; D3 8,842; D4 7,175; D5 3,594; D6 2,580; outside 79. rep_kind totals: home 41,400; gq 2,128; place 1,700; landmark 34; outside 79. party_id unique per row.

search_index.json: fields [t, name, district, x, z, tile_x, tile_y, ref]; 35,878 entries: address 33,409; place 1,741; street 608; landmark 83; neighbourhood 31; district 6.

## 3. Run data (baseline v2-2027-03-03)

Location: households.csv and organizations.csv are inside data/runs/v2/medianville_2027-03-03.zip (under medianville_2027-03-03/). Headers:
- households.csv (43,499 rows): household_id, district, weight, household_type, size, annual_income, income_source_mix, alice_status, banked_status, housing_tenure, monthly_housing_cost, vehicles, internet_at_home, primary_language, notes, block_id. Group quarters are housing_tenure = group_quarters (2,099 rows), facility in notes as `facility:<name>`.
- organizations.csv (1,820 rows): org_id, name, org_type, sector, district, size_employees, accepts, hours, notes.

Households by district and tenure (excluding GQ):
| District | Households | Renter | Owner mortgage | Owner free/clear | GQ rows | Orgs |
|---|---|---|---|---|---|---|
| D1 | 13,789 | 7,264 | 3,823 | 2,702 | 190 | 489 |
| D2 | 8,023 | 3,048 | 2,938 | 2,037 | 220 | 360 |
| D3 | 8,352 | 1,338 | 4,546 | 2,468 | 80 | 410 |
| D4 | 5,397 | 1,721 | 2,184 | 1,492 | 1,500 | 278 |
| D5 | 3,392 | 838 | 1,406 | 1,148 | 60 | 142 |
| D6 | 2,447 | 380 | 1,137 | 930 | 49 | 62 |
| outside | | | | | | 79 |
| Total | 41,400 | 14,589 | 16,034 | 10,777 | 2,099 | 1,820 |

GQ rows per facility (from notes):
- D1: Harbor House Shelter 100; no facility name 90
- D2: Maple Glen Nursing & Rehabilitation 180; no name 40
- D3: Wexford Commons Senior Living 80
- D4: Wexley College 1,100; Medianville County Detention Center 240; Cedar Hollow Care Center 130; no name 30
- D5: Prairie View Manor 60
- D6: Rivera Produce Farm worker housing 17; Tolliver Valley Orchards worker housing 16; Bittersweet Greenhouse & Nursery worker housing 16
The 160 rows with no facility name (90+40+30) are the unnamed residential-treatment and group-home rows.

Union of household ids over all 19 day zips: 43,521 (per-day counts 43,477 to 43,521; 2027-03-02 and baseline day 43,499). This equals the assignment universe of 43,521. Difference from the baseline 43,499 is 22, the D6 GQ max vs baseline (71 vs 49).

## 4. systems-lens/block-households.csv and mapped-block table

systems-lens/block-households.csv: 2,580 data rows (plus header household_id,block_id), 2,580 distinct household ids. Rows per block: pelham 520; larkin 420; foxhollow 420; ashford 480; dunmore 380; crossroads 360. These match assignment.json `blocks.pinned`.

reference/medianville-city-plan-data.md, "The mapped blocks in plan-v1" (heading L115; overflow text L117; table L119-126):
| Block | Pinned | In block | In GQ | Overflow | Farthest | md line |
|---|---|---|---|---|---|---|
| Pelham Street | 520 | 459 | 56 | 5 | 16 m | L121 |
| Larkin Avenue | 420 | 419 | 0 | 1 | 568 m | L122 |
| Fox Hollow | 420 | 181 | 0 | 239 | 1,226 m | L123 |
| Mill Street | 480 | 6 | 469 | 5 | 29 m | L124 |
| Main Street, Dunmore | 380 | 183 | 0 | 197 | 157 m | L125 |
| Route 9 Crossroads | 360 | 358 | 2 | 0 | — | L126 |

Note: md L117 says the Fox Hollow pod "holds 181 houses for 419 pinned owners", while the table says 420 pinned.

## 5. Which tools write which files

Writers (plan generator and address step):
- tools/city_plan.mjs: default output dir data/plan/v1 (line 7 usage, line 17 OUTDIR). Writes via writeFile() (line 1331) for chunk files (line 1350) and the manifest (line 1384).
- tools/assign_addresses.py: defaults --out and --plan to data/plan/v1 (line 7 doc; lines 623-624). Writes addresses.csv, org_sites.csv, rep_buildings.csv (open(path,"w") line 556), search_index.json (line 674), assignment.json (line 681). Reads the plan from --plan, reads reference/medianville-city-plan-spec.json (line 33), and reads systems-lens/block-households.csv.

Grep hits for 'data/plan/v1' or 'plan/v1' (exact strings):
- tools/assign_addresses.py:7 (doc default), :623 and :624 (defaults)
- tools/city_plan.mjs:7 (usage), :17 (OUTDIR default)
- Viewer (outside data/, archive/, v1/, v3/, v4/, labs/):
  - city/search.js:2 (comment)
  - city/plan.js:3 (comment), :11 (BASE = 'data/plan/v1/'; read via fetch at lines 40-41)
  - city/route.js:2 (comment; reads county.json)
  - city/mapsheet.js:2 (comment)
  - index.html:1737 (fetch search_index.json)
- sim/tests:
  - sim/tests/test_city_plan.py:1 (docstring), :22 (skip-if-missing)
  - sim/tests/plan_common.py:3 (docstring), :19 (PLAN_DIR), readers at :48, :54, :61, :79, :84, :89, :94
- tests/viewer/search.test.cjs:4 (reads search_index.json)

Viewer code reads only, and the sim tests read only. The grep covered tools/*.py and tools/*.mjs, plus *.js/*.html outside the excluded dirs, sim/tests and tests/. No tool named in the grep wrote into a labs/ or archive/ path.

## Discrepancies to be aware of
1. D6 GQ: spec baseline 49 (md L143, JSON) vs plan/addresses/assignment 71 (max across v2 days). D6 addresses rows 2,518 vs baseline CSV rows 2,496.
2. D2 apartments: assignment 1,890 plus 14 vacant gives the manifest 1,904 (data.md L140-146 uses 1,904). Vacant units are not addresses rows.
3. D5 place slots 147 vs placed orgs 142.
4. D3 spec lists 7 neighbourhoods (incl. Prairie Crossing), but addresses use only 6 (no Prairie Crossing rows). D6 addresses also have "Open country" (md L144), which the spec lists in prose only.
5. Fox Hollow pinned: 420 in the table vs 419 in md L117.
