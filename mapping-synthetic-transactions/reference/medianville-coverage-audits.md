# Medianville coverage audits: unpaid work (U1) and the environment (F2)

Two read-only audits of the v2 run and the simulator, made on 2026-12-07 to prepare later decisions. Nothing in the simulator, the records or the lens was changed. Both read the baseline day, Wednesday, March 3, 2027 (`data/runs/v2/medianville_2027-03-03.zip`, 202,402 records, 43,499 households), and cite code as `file:line` under `sim/medianville_sim/`.

## Summary

**U1, unpaid work.** The simulator has 14 unpaid job kinds, all under `care_and_household` plus two transportation kinds. Care at home, school runs and sick-child days stay inside the household. Caregiving visits (1,210 on the baseline day), escorts to appointments (47 of 158) and covered aide shifts (7 of 32) cross households, and only the hospital and school kinds name an organization as a party. The gaps:

- Help from neighbors, friends and relatives (rides, jump-starts) has no party: the helper exists only in the narrative text, so informal help between households can't be drawn or counted.
- Volunteering and household chores have no job kind; volunteer organizations are never doers.
- Cross-household care is drawn only for people who need care; ordinary childcare by grandparents or neighbors, and help for older adults who aren't disabled, aren't modeled.

**F2, the environment.** The run carries trips, miles by mode, fuel and utility spend by district, which show the expected gradient (mean trip 5.3 miles in Downtown, 18.6 in Open country). It has no measured environment variable. The gaps:

- No heat, flood-zone, air or distance-to-highway field, so the lens's heat (Pelham), floodplain and highway-air (Larkin) claims can't be checked against the run; the `land_use` tag sits on trips and shopping, not on land.
- Lens coverage is thin outside D1 and D2: heat only in D1, flood and air only in D2, none of the three in D4 to D6.
- Coverage artifacts to check against the generator: no water bills in D6 and no trash bills in D1 or D2; the spec's Detailed city says 41,400 households where the run has 43,499. *Checked Dec 23, 2026 (gaps F-m, F-n): both are by design. D6 is on wells and septic and D1-D2 trash is paid through taxes and rents (comment in `finance.py`, where the bills are set); 43,499 = 41,400 households + 2,099 group-quarters units.*

---

## Coverage audit U1: unpaid job kinds in the Medianville simulator and the v2 run

Scope: the project folder. Simulator code is `sim/medianville_sim/`. The bundled copy inside `data/runs/v2/medianville_2027-03-03.zip` matches the repo for day_b.py, day_c.py, day_e.py, engine.py and population.py, so the line numbers below apply to both.

Counts are from `medianville_2027-03-03/records.csv` (baseline day, v2) read with python zipfile. Records are grouped by `job_category` and `record_type`. "CROSS" means the beneficiary's household (from persons.csv `household_id`) differs from the actor's `household_id`.

Record layout: `actor_person_id`, `household_id` and `beneficiary_person_id` are the people; `to_party_id` is a person when it starts with P and an organization when it starts with O.

### Table

| kind (job_category.kind, record_type) | defined at | doer | beneficiary | crosses households? | reaches orgs? | count on baseline day |
|---|---|---|---|---|---|---|
| care_and_household.caregiving_at_home (non_monetary_job) | day_c.py:864 (gen_care, day_c.py:829); task lists day_c.py:13-18 | household adult (16+) | same-household person (ben = cared-for) | no (4020 same_hh) | no (to = person) | 4020 |
| care_and_household.caregiving_visit (non_monetary_job) | day_c.py:876 | adult caregiver | cared-for person in another household (`c.hh`) | yes (1210 of 1210 non-monetary; 1224 incl. failed) | no as a party (to = person); facility visits flagged only in ctx (`fac`) | 1210 (+14 failed_attempt, rescheduled) |
| care_and_household.escort_to_appointment (non_monetary_job) | day_b.py:749 (visit), day_b.py:1053 (ed_visit), day_b.py:1088 (dialysis) | cared_by caregiver or household adult | patient (ben = patient) | yes, 47 of 158 (111 same_hh) | no as a party; org only in ctx | 158 |
| care_and_household.covered_missed_aide_shift (non_monetary_job) | day_b.py:1133 (home_visit) | cared_by adult, or another household adult | patient | yes, 7 of 32 (25 same_hh) | no as a party; the aide's org is failed_attempt-only | 32 |
| care_and_household.hospital_bedside_time (non_monetary_job) | day_e.py:165 (life_events, day_e.py:101) | cared_by[0] or household adult | patient | yes, 1 of 17 | yes: to = hospital org (O) | 17 |
| care_and_household.hospital_visit_to_relative (non_monetary_job) | day_e.py:177 | cared_by[0] or household adult | census-listed relative (ben) | yes, 6 of 36 | yes: to = hospital org (O) | 36 |
| care_and_household.at_hospital_for_a_birth (non_monetary_job) | day_e.py:128 | parent | newborn in household | no (3 same_hh) | yes: to = hospital org (O) | 3 |
| care_and_household.school_dropoff (non_monetary_job) | day_c.py:247 | household adult | child in household | no | yes: to = school org (O) | 2062 |
| care_and_household.school_pickup (non_monetary_job) | day_c.py:247 | household adult | child in household | no | yes: to = school org (O) | 1962 |
| care_and_household.pickup_arranged_with_someone_else (non_monetary_job) | day_c.py:253 | household adult (fallback, ad[0]) | child in household | no | yes: to = school org (O) | 682 |
| care_and_household.stayed_home_with_sick_child (non_monetary_job) | day_c.py:159 | household adult | child in household | no | no (to blank) | 181 |
| care_and_household.school_closure_child_care_scramble (non_monetary_job) | day_c.py:168 | household adult | child in household | no | no (to blank) | 0 (only on closure day 2027-01-19: 2329) |
| transportation.ride_search (non_monetary_job) | engine.py:151 (car out of gas); day_c.py:1080 (rural or no-transit trips) | the person | none recorded (ben and to blank); helper named only in ctx text ("a neighbor", "a daughter", "a friend from church", "a coworker") | not recorded | no (to blank; 4 failed_attempts have to = rural transit org) | 45 non_monetary_job (+15 failed_attempt) |
| transportation.jump_start_from_neighbor (non_monetary_job) | engine.py:155 | the person | none recorded (ben and to blank) | not recorded (neighbor is in narrative only) | no | 1 |

Adjacent, not unpaid labor (listed for completeness):

| kind | defined at | count on baseline day | note |
|---|---|---|---|
| care_and_household.caregiving_purchase_for_family_member (purchase, 334; failed_attempt, 5) | day_c.py:876-890 (caregiving_visit shopping branch, approximate) | 339 | paid spending for the cared-for person, to = org (O). Its CROSS count is 339, so every one crosses households. |
| free_tax_preparation (public_service_encounter, volunteer-run VITA) | day_c.py:434 | not counted | volunteer labour appears only as an imputed cost (imputed=245.0, fund=philanthropic). It is not a volunteer job kind. |
| giving_faith (church_offering, crowdfunding, one-time donation) | day_c.py:1222-1232 | not counted | paid transfers, not unpaid work. |

Care links (who can be a caregiver for whom): population.py:1014-1032. A person needing care links to a household member 85% of the time when one is present (`inside`). Otherwise, with probability 0.25 times 0.62 (0.40 in group quarters), a caregiver is drawn from the district pool. That draw can be in another household (`q.hh is not H`, population.py:1030-1032). Daily care probabilities are CARE_AT_HOME_DAILY = .76 for same-household and .34 for cross-household links (day_c.py:11, day_c.py:845).

### Count across all v2 day zips

Counts from the same script run on all 19 v2 day zips. The baseline day is 2027-03-03.

| kind | 01-19 | 03-02 | 03-03 (baseline) | 03-16 | 07-05 | 07-22 | 09-01 | 10-05 | 10-08 | 10-09 | 10-10 | 10-11 | 10-13 | 10-14 | 10-15 | 10-20 | 10-26 | 10-27 | 11-03 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| caregiving_at_home | 3972 | 4026 | 4020 | 3949 | 3970 | 3963 | 3913 | 3904 | 3955 | 3927 | 3939 | 3991 | 3976 | 3936 | 3953 | 3993 | 3949 | 3951 | 3960 |
| caregiving_visit (non-monetary) | 1182 | 1212 | 1210 | 1176 | 1162 | 1140 | 1188 | 1119 | 1170 | 1132 | 1173 | 1177 | 1154 | 1171 | 1120 | 1191 | 1094 | 1191 | 1149 |
| escort_to_appointment | 163 | 144 | 158 | 147 | 137 | 142 | 157 | 136 | 129 | 26 | 11 | 141 | 144 | 133 | 140 | 146 | 116 | 147 | 155 |
| school_dropoff | - | 2113 | 2062 | 2133 | - | - | 2005 | 2039 | 2108 | - | - | 2208 | 2065 | 2088 | 2068 | 2097 | 2104 | 2104 | 2130 |
| school_pickup | - | 2011 | 1962 | 2006 | - | - | 1953 | 1947 | 2029 | - | - | 2212 | 1984 | 2013 | 1996 | 2036 | 2026 | 2016 | 2058 |
| school_closure_child_care_scramble | 2329 | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| pickup_arranged_with_someone_else | - | 698 | 682 | 708 | - | - | 640 | 672 | 725 | - | - | 417 | 650 | 673 | 675 | 704 | 667 | 686 | 656 |
| stayed_home_with_sick_child | - | 188 | 181 | 186 | - | - | 229 | 180 | 184 | - | - | 141 | 203 | 181 | 209 | 200 | 180 | 204 | 182 |
| covered_missed_aide_shift | 84 | 22 | 32 | 29 | 32 | 24 | 26 | 35 | 24 | - | - | 32 | 26 | 26 | 21 | 23 | 23 | 34 | 26 |
| hospital_bedside_time | 19 | 17 | 17 | 17 | 15 | 23 | 18 | 15 | 17 | 19 | 20 | 19 | 24 | 20 | 20 | 21 | 18 | 14 | 9 |
| hospital_visit_to_relative | 37 | 30 | 36 | 40 | 39 | 36 | 26 | 35 | 30 | 31 | 25 | 26 | 33 | 32 | 31 | 42 | 25 | 23 | 33 |
| at_hospital_for_a_birth | 3 | 3 | 3 | 2 | 3 | 3 | 3 | 2 | 2 | 3 | 3 | 2 | 2 | 2 | 2 | 2 | 3 | 3 | 3 |
| ride_search (non-monetary) | 54 | 51 | 45 | 51 | 54 | 48 | 66 | 32 | 44 | 46 | 52 | 57 | 51 | 41 | 43 | 48 | 50 | 47 | 55 |
| jump_start_from_neighbor | 14 | 5 | 1 | 5 | 6 | 16 | 5 | 10 | 5 | 6 | 10 | 7 | 3 | 7 | 3 | 7 | 7 | 5 | 7 |

The typed days differ mainly in the school-day rows. The 2027-01-19 closure day shows school_closure_child_care_scramble (2329) and no school_dropoff or school_pickup. The 2027-07-05 and 2027-07-22 holidays and summer days show no school rows. The 2027-10-09 and 2027-10-10 days have far fewer escorts (26 and 11) and no aide-shift cover rows. Care and caregiving counts are stable across days (caregiving_at_home 3904 to 4026).

### Gaps: unpaid help the model cannot express

1. Help from people outside the household is only partly recorded. Neighbors, friends and relatives who give rides (ride_search, day_c.py:1080; the `got` text is narrative only), jump-start a car (engine.py:155), or help when a car is out of gas are never given a party ID. Their `to_party_id` and `beneficiary_person_id` are blank, so the record has no actor-side helper. Cross-household help is therefore invisible for these kinds, and only the cared-for links in population.py:1014-1032 produce cross-household records.

2. Volunteer work and unpaid community labor have no kind. The only volunteer-run service (VITA, free_tax_preparation, day_c.py:434) records an imputed cost to the public, not a volunteer's hours. Volunteer orgs in orgs.py (free clinic line 268, food pantry line 275, youth leagues lines 340-341) are never the doer of an unpaid job. Chores and housework (`housework and laundry`, `a ride and an errand`, day_c.py:13-18) appear only as text labels on caregiving records, not as their own kinds, and self-care and household-maintenance labor for the household are not modeled at all.

3. Childcare and eldercare outside the disabled population and outside the household are not modeled as unpaid work. Cross-household care links are drawn only for people who need care (population.py:1014-1032 `need`; children are included only when they have a disability, line 1018). Grandparent or neighbor childcare for ordinary children, and the cooking, meal and grocery run done by a non-resident helper, have no kind. Their share is folded into the caregiving_visit 'errand' and 'meals' tasks at most, and the time spent is an ATUS-derived constant (CARE_AT_HOME_DAILY, day_c.py:11), not an event that a named helper performs.

---

## Coverage audit F2: environment by district (Medianville)

Scope: the baseline day run `v2-2027-03-03` (Wednesday, March 3, 2027) and the systems lens `systems-lens/blocks.json`. Read-only. No repo files were changed or extracted.

Sources
- Run: `data/runs/v2/medianville_2027-03-03.zip`, read in place with python `zipfile`. Members used: `medianville_2027-03-03/records.csv` (202,402 rows), `medianville_2027-03-03/households.csv` (43,499 households), `medianville_2027-03-03/blocks.json`.
- Manifest: `data/runs/manifest.json` (baseline entry `v2-2027-03-03`).
- Lens: `systems-lens/blocks.json` (6 blocks, one per district).
- Plan: `reference/medianville-city-plan-spec.md` (spec-v1.1, 2026-12-01), section 3 "Districts".

Method and definitions
- District list (spec section 3): D1 Downtown and core neighborhoods (Pelham Street); D2 Inner suburbs (Larkin Avenue); D3 Outer suburbs (Fox Hollow); D4 Satellite city (Mill Street, Ashford Mills); D5 Rural town (Main Street, Dunmore); D6 Open country (Route 9 Crossroads).
- District of a record: the `district` column of `records.csv`. For the 198,810 records whose `household_id` is in `households.csv`, the household's district matches the record's district in every case (0 mismatches). The other 3,592 records have no household and carry their own district.
- Trip: a record with a non-blank `travel_mode` and `outcome` in {completed, partial}. Miles = sum of `travel_miles`.
- Fuel spend: `transportation.gas_fill_up`, sum of `amount_paid_by_user`, outcome in {completed, partial}.
- Utility spend: `utilities.electric_bill`, `utilities.gas_bill` (plus `utilities.propane_budget_plan`, shown as its own column), `utilities.water_bill`. Trash, internet and phone are shown for context because the records carry them. Same outcome filter, `amount_paid_by_user`.
- All figures are for one day (Wed Mar 3, 2027), not a month.

### Table 1: run metrics by district (baseline day, v2-2027-03-03)

Households (households.csv): D1 13,979; D2 8,243; D3 8,432; D4 6,897; D5 3,452; D6 2,496; total 43,499.

| District | Trips | Total miles | Mean miles/trip | Car (trips / mi / mean) | Transit (trips / mi / mean) | Walk (trips / mi / mean) | School bus (trips / mi / mean) | Ride from family or friend (trips / mi / mean) | Other modes (bike, carpool, paratransit, ambulance) | Fuel spend | Electric | Natural gas (incl. propane) | Water | Trash | Internet | Phone |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D1 Downtown | 35,120 | 184,597 | 5.26 | 22,522 / 119,539 / 5.31 | 8,186 / 48,480 / 5.92 | 1,983 / 1,900 / 0.96 | 1,276 / 1,509 / 1.18 | 1,045 / 12,896 / 12.34 | 108 trips / 273 mi | $61,800 (2,073 fill-ups) | $57,533 (384) | $36,165 (271) | $25,289 (291) | none | $30,550 (393) | $46,543 (613) |
| D2 Inner suburbs | 21,010 | 133,132 | 6.34 | 15,512 / 104,117 / 6.71 | 2,843 / 18,985 / 6.68 | 559 / 515 / 0.92 | 1,498 / 3,541 / 2.36 | 522 / 5,287 / 10.13 | 76 trips / 688 mi | $41,798 (1,425) | $44,789 (282) | $23,229 (170) | $18,415 (212) | none | $16,355 (212) | $30,512 (381) |
| D3 Outer suburbs | 20,214 | 157,613 | 7.80 | 17,139 / 143,738 / 8.39 | 255 / 2,649 / 10.39 | 440 / 330 / 0.75 | 2,088 / 7,533 / 3.61 | 246 / 2,725 / 11.08 | 46 trips / 639 mi | $50,514 (1,657) | $47,886 (308) | $29,709 (191) | $23,661 (260) | $7,431 (236) | $19,304 (249) | $31,890 (364) |
| D4 Satellite city | 13,490 | 89,540 | 6.64 | 10,577 / 73,161 / 6.92 | 866 / 7,707 / 8.90 | 504 / 616 / 1.22 | 928 / 1,807 / 1.95 | 531 / 5,829 / 10.98 | 84 trips / 419 mi | $31,652 (1,056) | $24,870 (163) | $13,620 (102) | $14,228 (158) | $4,847 (153) | $13,728 (181) | $20,150 (273) |
| D5 Rural town | 7,633 | 57,947 | 7.59 | 6,367 / 52,637 / 8.27 | 12 / 74 / 6.20 | 308 / 449 / 1.46 | 724 / 979 / 1.35 | 172 / 3,237 / 18.82 | 50 trips / 570 mi | $18,951 (633) | $23,007 (122) | $8,489 (58: 45 gas + 13 propane) | $9,062 (107) | $3,093 (98) | $7,091 (97) | $9,907 (132) |
| D6 Open country | 5,265 | 97,984 | 18.61 | 4,259 / 87,604 / 20.57 | 2 / 38 / 18.95 | 55 / 41 / 0.74 | 771 / 6,458 / 8.38 | 136 / 3,142 / 23.10 | 42 trips / 702 mi | $16,578 (543) | $17,627 (82) | $3,579 (26: 14 gas + 12 propane) | none in run | $1,539 (45) | $5,996 (62) | $6,803 (87) |

Notes on table 1
- Counts in parentheses are payment records (fuel: fill-ups).
- Mode totals reconcile to the trip totals (D1: 22,522 + 8,186 + 1,983 + 1,276 + 1,045 + 108 = 35,120).
- Spend in the run is one day. Multiply by about 30 only for a rough monthly feel; weekday and weekend mixes differ.
- Using `amount_gross` instead of `amount_paid_by_user` changes fuel and utility totals slightly; `amount_paid_by_user` is what the household paid.
- D6 has no water-bill records at all, and D1/D2 have no trash-bill records. These look like data-coverage facts, not district facts. Not verified against the generator.

### Table 2: lens coverage, district by topic (systems-lens/blocks.json)

Topic definitions: Heat = heat, heat island, cooling. Flood = floodplain, flood insurance. Exhaust / highway / air = highway, interstate, spur, exhaust, air, asthma. Land use = zoning, parking, land or lots, vacant or brownfield sites, sprawl or subdivision, service distance. Yes means a context or pattern in that district's block states the topic. "Highway only" means the topic is roads but not air or exhaust.

| District (lens block) | Heat | Flood | Exhaust / highway / air | Land use |
|---|---|---|---|---|
| D1 Downtown (`pelham`) | **yes**: `pelham/DE1` "Pavement holds the heat" (district tier) | no | highway only: `pelham/DH1` "Renewal and highways through downtown"; no air or exhaust | **yes**: `pelham/E2` "Parking where the homes stood"; `pelham/DH1` renewal of cleared blocks |
| D2 Inner suburbs (`larkin`) | no | **yes**: `larkin/E1` "Cutler Run floodplain"; pattern `larkin/R8` "Home and flood insurance bills" | **yes**: `larkin/E2` "Highway air" (asthma, exhaust within 500 ft of spur); `larkin/H2` "The interstate spur goes through" | **yes**: `larkin/P4` "Zoning and the missing grocery"; `larkin/H2` (about 300 homes cleared) |
| D3 Outer suburbs (`foxhollow`) | no | no | highway only: `foxhollow/DH1` "Interchanges reach the farms" | **yes**: `foxhollow/DE1` "Zoned for driving"; `foxhollow/E1` cul-de-sacs, no sidewalks; `foxhollow/H1` dairies subdivided |
| D4 Satellite city (`ashford`) | no | no | no | **yes**: `ashford/DE1` "Empty mills and old ground" (vacant mill sites, possible contamination) |
| D5 Rural town (`dunmore`) | no | no | no (`dunmore/E1` is a long drive on a two-lane highway, distance not air) | **yes**: `dunmore/DE1` "Homes on rented land"; `dunmore/EC1` park sold, lot rent up |
| D6 Open country (`crossroads`) | no | no | no | **partial**: `crossroads/E2` "Eleven miles to town"; `crossroads/DE1` "Services consolidated far away" (distance, no zoning or land-cover item) |

Lens coverage of the spec's environment district-tier items: `pelham/DE1`, `larkin/DE1`, `foxhollow/DE1`, `ashford/DE1`, `dunmore/DE1`, `crossroads/DE1` are present in blocks.json, so every district has an "env" district context. Those contexts are not the same as the four topics above (for example, `larkin/DE1` is postwar housing age).

### Gaps

1. The run has no measured environment variables, so most of the lens's environment claims cannot be checked against the run.
   - Heat: no temperature, heat-index, cooling-degree or heat-island field in any member. A word search of `records.csv` narratives and job statements for heat-related words finds only "keep the lights and heat on" in electric-bill rows (722 rows across all districts: D1 201, D2 155, D3 151, D4 82, D5 78, D6 55). That is not heat exposure. `pelham/DE1` (heat island, bus-stop waiting) rests on the lens text and EPA citation only. Electric spend in D1 ($57,533, 384 payments) is the nearest run figure and it does not show heat.
   - Flood: no flood-zone, floodplain or flood-insurance field. No record mentions flood. The `larkin/R8` example ("Household 0391's flood policy", $112 autopay) is not in `records.csv`. Only generic `housing.home_insurance` records exist (D2: 25). `block_id` in the run does tag larkin records (2,437), but there is no distance or floodplain variable to use with it.
   - Exhaust and air: the run has no air-quality, exhaust or distance-to-spur field. `larkin/E2` ("more asthma within 500 ft of the spur") and the `larkin/R7` example ("the family lives 200 feet from the spur") cannot be shown. No record mentions asthma. The run's trip miles measure trip length, not proximity to a highway. The spur is mentioned in run narratives (about 34 records), but not as a distance.
   - Land use: the run carries a `lens_tags` value `land_use` on 17,484 records in all six districts, but it is attached to trip and retail categories (transit rides, grocery trips, fast food, big-box shopping), not to parcels or zoning. So it cannot show zoning, vacancy or land cover. Parking fees (D1 337, D2 143, D3 182) and home-ownership and rent records give partial support to `pelham/E2` and `larkin/P4`.

2. Districts and topics the lens does not cover, and places where the run and the lens differ.
   - Heat is covered only for D1. Flood is covered only for D2. Exhaust or air is covered only for D2 (D1 and D3 have highway text but no air or exhaust claim). D4, D5 and D6 have no flood, heat or air topic at all.
   - Land use is well covered for D1 to D5. For D6 the lens has distance and service consolidation, not a land-use item.
   - Lot rent: the run has `housing.lot_rent` records in D2 (22), D5 (34) and D6 (32), not only in D5. The lens ties lot rent to Dunmore (`dunmore/N1`, `dunmore/EC1`) and says nothing about lot rent in Larkin or Crossroads. This is not a contradiction, but the lens's "rented land" story is narrower than the run.
   - Water: the run has no water-bill records in D6 (Crossroads). Trash: none in D1 or D2. These gaps affect "utility spend by district" and should be checked against the generator, not read as real-world facts.

3. Claims the lens makes that the run cannot show, or that the run can only partly show.
   - `larkin/E2` and `larkin/R7` (asthma and ER use near the spur): no asthma text in the run, no distance measure, so unverifiable from the run.
   - `pelham/DE1` (downtown runs hotter; cooling bills and bus-stop heat): no heat variable. Only the electric-bill spend is available.
   - `dunmore/E1` ("a routine appointment takes most of a day") and `crossroads/E2` ("eleven miles to town"): the run gives mean car trip length (D5 8.27 mi, D6 20.57 mi) and pharmacy-pickup distance (D5 mean 2.9 mi, D6 mean 18.7 mi). These support the direction of the claims, but no trip-duration or round-trip field is used to test "most of a day".
   - `larkin/DW2` ("one household in six is behind on utility bills") is national. The run has `utilities.shutoff_notice_received` and `utilities.service_disconnected_for_nonpayment` records, but I did not count them by district in this audit.

Other notes
- The spec's "Detailed city" paragraph (after the Schema note, around line 37) says 41,400 households. The run's `households.csv` has 43,499. This is not an environment finding but it should be reconciled before the Detailed city view is built. *Resolved Dec 23, 2026 (gap F-n): no mismatch. 43,499 rows are 41,400 households plus 2,099 one-person group-quarters units, and the spec's paragraph names both.*
- Household district mapping: `households.csv` column `district` (the run's own mapping). Record `district` agrees with it for every record with a household, so no re-mapping is needed.
