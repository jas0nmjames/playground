# Help between households: coverage audit (U1)

December 15, 2026. Docs only: no simulator change. Scope: every unpaid job kind in the simulator, the 2027-03-03 run and the v2 typed days, and what the systems lens says about help that crosses households or reaches an organization.

## How this was counted

- **2027-03-03 run:** `data/runs/v2/medianville_2027-03-03.zip`, `records.csv` (202,402 records) with `persons.csv` for household ids.
- **v2 typed days:** the 19 v2 runs in `data/runs/manifest.json` (the 03-03 baseline plus 18 weighted typed days; classes in `sim/evidence/typed_days.py`). Totals below are **unweighted** sums over the 19 days.
- **Unpaid** means `record_type = non_monetary_job`. The run's own "Unpaid time" table (`sim/medianville_sim/output.py:295-300`) counts 13,234 such records and 12,395.08 hours (time plus wait) on 03-03, and 226,579 records and 213,327.2 hours over the 19 days.
- **Hours** are `time_minutes / 60`; waiting is shown apart.
- **Crosses households:** the beneficiary (or a person `to_party_id`) has a different `household_id` from the actor. **Reaches an organization:** `from_party_id` or `to_party_id` is an `O-` id.

## Coverage table: unpaid care and help

Files are under `sim/medianville_sim/`. Counts are records; hours are time spent, with wait in brackets where there is any.

| Job kind | 03-03: count, hours | 19 days: count, hours | Parties | Crosses households | Reaches an org | Defined at |
|---|---|---|---|---|---|---|
| `care_and_household.caregiving_at_home` | 4,020, 3,532.45 | 75,247, 65,951.22 | Caregiver and recipient, same household | 0 | No | `day_c.py:864` |
| `care_and_household.caregiving_visit` | 1,210, 1,801.78 | 22,111, 33,125.33 | Visitor and a relative in another household or a care facility | All (1,210; 22,111) | No | `day_c.py:876` |
| `care_and_household.escort_to_appointment` | 158, 334.72 (44.72) | 2,472, 5,267.87 (672.60) | Household member, or a `cared_by` person elsewhere | 47; 717 | Only in context, not as a party | `day_b.py:749`, `:1053`, `:1088` |
| `care_and_household.covered_missed_aide_shift` | 32, 87.00 | 519, 1,279.00 | Household member or a `cared_by` person | 7; 113 | No | `day_b.py:1133` |
| `care_and_household.hospital_bedside_time` | 17, 75.28 | 342, 1,450.07 | Kin | 1; 36 | Yes, hospital (all) | `day_e.py:165` |
| `care_and_household.hospital_visit_to_relative` | 36, 55.88 | 610, 980.07 | Relative | 6; 72 | Yes, hospital (all) | `day_e.py:177` |
| `care_and_household.at_hospital_for_a_birth` | 3, 22.65 | 49, 426.15 | Partner, same household | 0 | Yes, hospital | `day_e.py:128` |
| `care_and_household.school_dropoff` | 2,062, 913.52 (324.80) | 29,324, 13,043.75 (4,638.47) | Parent and child, same household; all by car | 0 | Yes, school | `day_c.py:241-247` |
| `care_and_household.school_pickup` | 1,962, 877.68 (307.08) | 28,249, 12,669.38 (4,465.93) | As drop-off | 0 | Yes, school | `day_c.py:241-247` |
| `care_and_household.pickup_arranged_with_someone_else` | 682, 90.40 | 9,253, 1,236.12 | Parent and school; whoever does the pickup is **not a party** | 0 recorded | Yes, school | `day_c.py:253` |
| `care_and_household.stayed_home_with_sick_child` | 181, 1,467.35 | 2,648, 21,211.42 | Parent and child, same household | 0 | No | `day_c.py:159` |
| `care_and_household.school_closure_child_care_scramble` | 0 | 2,329, 1,254.58 | Same household | 0 | No | `day_c.py:168` |
| `transportation.ride_search` | 45, 14.40 | 935, 299.43 | Rider only; the driver is named in the narrative, never a party | 0 recorded | No | `day_c.py:1080`, `engine.py:151` |
| `transportation.jump_start_from_neighbor` | 1, 0.32 | 129, 59.88 | Driver only; the neighbour is in the narrative | 0 recorded | No | `engine.py:155` |
| **Total** | **10,409, 9,273.43 (676.60)** | **174,217, 158,254.27 (9,777.00)** | | **1,271 records, 1,936.68 h; 23,049, 35,158.83 h** | **4,762 records, 2,035.42 h; 67,827, 29,805.53 h** | |

Nearly all recorded cross-household help is family care: `caregiving_visit` is 95% of the cross-household records on 03-03. Everything that reaches an organization is a school run or a hospital visit, where the organization is the place, not a group the person gives time to.

### Volunteering, church and giving that exist today

| Job kind | What it records | 03-03 | 19 days | Defined at |
|---|---|---|---|---|
| `money_services.free_tax_preparation` | A volunteer-run tax clinic serving a person (org → person) | 54, 119.47 h | 149, 317.68 h | `day_c.py:433`, org `orgs.py:279` |
| `food.home_delivered_meal` | Meals brought by a volunteer driver (volunteer only in the narrative) | 341, 17.05 h | 6,604, 330.20 h | `day_b.py:494`, `text_lib.py:90-91` |
| `food.food_pantry_visit` | Visit to a volunteer-run pantry | 376, 393.45 h | 2,257, 2,360.20 h | `day_b.py:475`, org `orgs.py:275` |
| `giving_faith.church_offering` | Paid transfer to a church, with 80 minutes of attendance | 824, $25,880 | 12,573, $382,475 | `day_c.py:1222` |
| `giving_faith.recurring_tithe` | Paid bill to a church | 462, $190,086.50 | 2,711, $1,094,307 | `finance.py:562` |
| `money_services.p2p_transfer` | Paid transfer; 2,761 of 3,068 on 03-03 go to a person in another household | 3,068, $255,684.19 | 57,831 (52,383 to another household), $4,823,198.21 | `day_e.py:76`, `:92` |

In all of these the volunteer is the organization's helper, not a person in the city whose time is recorded.

## Gaps

1. **No one volunteers.** There is no job kind or emitter for volunteering at a school, church, league, pantry, clinic or meal program. Volunteer-run organizations exist (`orgs.py:268`, `:275`, `:279`, `:340-341`) but their volunteers are never people in the records.
2. **Helpers outside the household are never parties.** Ride givers (03-03: friend 10, coworker 11, neighbor 9, daughter 6, church 5) and the person who does an arranged pickup appear only in narrative text. Over 19 days, 845 of 935 `ride_search` narratives name a helper, none recorded as a party.
3. **Savings circles have no record.** The lens describes them in detail; the sim has no kind, pool or payout.
4. **Mutual aid, carpools and ride lists have no record.** School runs are always one household by car.
5. **Help is one-way family care.** Nothing records neighbours trading favours, or a household giving time to another that isn't kin.

### Lens text with no record behind it

The systems lens's words live in `systems-lens/directions.html` and `systems-lens/blocks.json`; `systems-lens/index.html` has no such text.

| Where | Says | Record behind it |
|---|---|---|
| `directions.html:284-287`; `blocks.json:2369`, `2372-2373` | Church savings circles: each member pays in weekly and takes the pot in turn | None |
| `directions.html:305-306`, `:719`, `:1021`, `:1070`; `blocks.json:2756-2768` | A $100 payment in, a $1,000 payout, a "savings circle" label and buffer | None |
| `blocks.json:3010` | A shortfall sends the household to its savings circle instead of a lender | None |
| `blocks.json:4170`, `:4184`, `:4199`, `:4205` | Neighbors trade drop-offs; carpools cut trips | None: school runs are single-household; arranged pickups name no picker |
| City plan spec, `reference/medianville-city-plan-spec.md:396` (v1.1 `:352`) | "Church ride lists" landmark | None; only narrative mentions in `ride_search` |
| `directions.html:283` | Households send money home weekly | Partly: `remittance_sent` goes to an organization; `p2p_transfer` covers household-to-household money |
| `blocks.json:742` | A free clinic and two meal programs | Yes, as organizations serving people |
| `blocks.json:4015-4016` | School drop-off, unpaid | Yes, `school_dropoff` |

## Where a "help between households" family would sit

It would sit with the unpaid `care_and_household` kinds, beside the ones that already cross households:

- **`caregiving_visit`** (`day_c.py:876`): the model for time given to another household, with a beneficiary in that household.
- **`escort_to_appointment`** and **`covered_missed_aide_shift`** (`day_b.py:1088`, `:1133`): the only kinds where a helper from another household (`cared_by`) is chosen in code.
- **`transportation.ride_search`** and **`jump_start_from_neighbor`** (`day_c.py:1080`, `engine.py:151`, `:155`): the neighbour help that already happens in the narrative. A new family could make the helper a party here first.
- **`pickup_arranged_with_someone_else`** (`day_c.py:253`): the natural carpool hook.
- For organizations: a volunteering kind would mirror the volunteer-run services (`free_tax_preparation`, `home_delivered_meal`, `food_pantry_visit`) from the volunteer's side. Savings circles would sit beside `p2p_transfer` and `recurring_tithe` as money, not time.

## Cautions

- Totals over the 19 days are unweighted; the manifest's weights were not applied.
- `caregiving_visit` counts facility residents as another household.
- The v1 03-03 run (`data/medianville_2027-03-03.zip`) gives similar but not identical counts (1,170 cross-household records), so the numbers here are for v2 only.
