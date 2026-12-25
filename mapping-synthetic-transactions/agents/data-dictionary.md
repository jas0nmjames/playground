> Synthetic data from Medianville, a project by Jason James. Read https://medianville.jasonjames.works/llms.txt first.

# Data dictionary

Every column of the tables in a Medianville run, what each value means, and where that is written down. Where only the simulator's code describes a column, the source is that code; a column nothing describes would be marked *undocumented*. Counts are from the baseline day, `v2-2027-03-03` (212,795 records), unless a column says otherwise. Every table is synthetic: no row describes a real person, household, business or place.

## The files in a run

A run is one zip (download links in https://medianville.jasonjames.works/agents/runs.md). Inside a v2 zip, under `medianville_<date>/`:

- `records.csv`: every record of the day, one job someone was trying to get done, in time order.
- `households.csv`, `persons.csv`, `organizations.csv`: who is in the city.
- `household_ledger.csv`: each household's opening and closing balances; the money reconciles.
- `public_services_context.csv`, `assumptions.csv`, `summary.md`: what public services cost, every estimate and its source, and the day in figures.
- `blocks.json`: the systems lens's mapped blocks (https://medianville.jasonjames.works/agents/districts.md).
- `simulate.py`, `medianville_sim/`: the simulator. `SHA256SUMS`: the SHA-256 of every file.
- The baseline day only: `detailed_overrides.csv` and `detailed_sample.csv`, the hand-written text and the hand-written records on their own.

The v1 zip keeps its tables under `medianville/out/` and its 500 hand-written records in `detailed_sample_500.csv`. The carried month adds `links.csv` to each day (https://medianville.jasonjames.works/agents/month.md).

## Units and formats

- Money: US dollars, two decimals in records.csv and household_ledger.csv, whole dollars for `annual_income` and `monthly_housing_cost`. Dollar figures are 2027 dollars where the summary says so (the median household income).
- Time: minutes (`time_minutes`, `wait_minutes`); `timestamp_local` is `YYYY-MM-DDTHH:MM:SS`, local to the city.
- Distance: miles (`travel_miles`).
- Lists inside a cell are separated by `;`. Empty means none.
- Text is UTF-8 CSV with a header row.

## Ids

| Id | Format | Example | Table |
|---|---|---|---|
| Record | `R` + 7 digits | `R0000001` | records.csv (restarts in every run and every day) |
| Household | `H` + 5 digits | `H05202` | households.csv |
| Person | `P` + 6 digits | `P011429` | persons.csv |
| Organization | `O` + 4 digits | `O1076` | organizations.csv (outside parties included) |
| Run | `v<version>-<date>` | `v2-2027-03-03` | data/runs/manifest.json |
| Block | a lowercase name | `larkin` | blocks.json `blocks[].id` |
| Pattern | letters and a number, per block | `R3` | blocks.json `patterns[].id` (unique within a block, not across blocks) |
| Circumstance | letters and a number, per block | `EC1`, `DH1` | blocks.json `contexts[].id`; the D… ids are the district tier |
| Evidence | `E` + 3 digits | `E009` | evidence/evidence.csv on GitHub (third-party material) |

## Districts

Shares are the prompt's targets; the baseline day's are in its summary (30.5 / 19.7 / 21.6 / 14.3 / 7.9 / 6.0%). Each district has one mapped block in the systems lens.

| Code | District | Share of residents | Character | Mapped block |
|---|---|---|---|---|
| D1 | Downtown and core neighborhoods | 31% | Dense, transit-served, renters, government offices, night shifts | Pelham Street (`pelham`) |
| D2 | Inner suburbs | 20% | Older housing and apartments, immigrant gateways, airport and service jobs | Larkin Avenue (`larkin`) |
| D3 | Outer suburbs | 22% | New-build subdivisions, car-dependent, big-box retail, long commutes | Fox Hollow (`foxhollow`) |
| D4 | Satellite city | 13% | Historic downtown, regional hospital, county seat, mixed old and new industry | Mill Street, Ashford Mills (`ashford`) |
| D5 | Rural town | 8% | County seat of a few thousand, dollar stores, thin services, long drives | Main Street, Dunmore (`dunmore`) |
| D6 | Open country | 6% | Farms, scattered homes, well water, distance to everything | Route 9 Crossroads (`crossroads`) |

Every published run has exactly these columns in each table, except v1, which has neither the five help columns at the end of persons.csv nor `worked_tags` in records.csv.

## records.csv

212,795 rows on the baseline day, 35 columns.

| Column | Meaning | Source |
|---|---|---|
| `record_id` | One row per transaction, encounter or job attempt. `R` and 7 digits; the table is in time order. Ids start again at R0000001 in every run (and every day of the month), so name a record by its run and id. | prompt, day README, month record |
| `timestamp_local` | When the record started (the explorer's "Started"), as `YYYY-MM-DDTHH:MM:SS` on the simulated date. The engine keeps every record inside the day's 1,440 minutes. | explorer, engine.py |
| `record_type` | One of 12 kinds (values below). The prompt lists them without defining each. | prompt |
| `job_category` | `category.kind`, for example `food.grocery_snap_purchase`. 383 distinct on the v2 baseline day (367 in v1). Categories below. | v1 README, summary |
| `job_statement` | "When [situation], I want to [motivation], so I can [outcome]." Written from the actor's point of view, in plain words. Templated, except the hand-written records. | prompt, v1 README |
| `actor_person_id` | A person id (`P…`). The prompt writes `job_statement` from the actor's point of view; no fuller definition is written down. | v1 README, prompt |
| `household_id` | A household id (`H…`), as in households.csv: the actor's household unless the record names another. Empty when no household takes part, mostly business-to-business records and business taxes. | v1 README, engine.py |
| `from_party_id` | The party the record goes from: `P…` people, `H…` households, `O…` organizations, including outside parties such as the Treasury, card networks and "Customers (general public)". The viewer draws each record as an arc from one party to the other. | v1 README, README |
| `to_party_id` | The party the record goes to; ids as in `from_party_id`. | v1 README, README |
| `beneficiary_person_id` | The person the job was done for, when the record names one: a child's school meal, a parent's prescription, the actor themselves. The record-reading tool labels it "For" when it differs from the actor. Empty on most records (about two in three on the baseline day). | sample_records.py, engine.py |
| `district` | District code, D1 to D6 (table below). | prompt |
| `channel` | in_person, online, app, phone, mail or automatic. | prompt |
| `payment_method` | cash, debit, credit, prepaid, ebt_snap, ebt_cash, wic, check, ach, p2p_app, bnpl, money_order, paycard, payroll_deduction, insurance or none. | prompt |
| `amount_gross` | The face amount, in dollars: the price including sales tax and before fees; for a transfer the amount moved; for a prescription the cash price; for a public service the full cost of providing it. | v1 README |
| `amount_paid_by_user` | What left the person's pocket, fees included (often 0). | v1 README, prompt |
| `amount_paid_by_third_party` | What an insurer, program or agency paid. | v1 README |
| `third_party_payer` | Names who paid `amount_paid_by_third_party`: the program, insurer or agency. | v1 README, prompt |
| `funding_level` | federal, state, local, mixed, private or philanthropic. | prompt |
| `imputed_public_cost` | The full cost of a public service whether or not anyone was charged; the estimates are in assumptions.csv. | v1 README, prompt |
| `sales_tax` | Included in `amount_gross`, at 7% on taxable goods (groceries and prescriptions exempt). | v1 README, config.py |
| `fee_type` | The kind of fee, such as `overdraft_fee` or `late_fee`; `+` joins two (`late_fee+postage`). | text.py |
| `fee_amount` | The fee in dollars. Fees include overdraft, late, ATM, check-cashing, money-order, convenience, delivery, card-interest and loan finance charges. A fee above 0 adds the `fee` friction tag. | summary, engine.py |
| `time_minutes` | Time spent, in minutes (the explorer's "Time spent"). It counts the wait but not the travel. | explorer, README, engine.py |
| `wait_minutes` | Waiting, in minutes (the explorer's "Waiting"). A wait of 20 minutes or more adds the `wait` friction tag. | explorer, engine.py |
| `travel_miles` | Travel, in miles. Distances come from a district-to-district table, so some single trips look long for the errand. 24 miles or more adds the `distance` friction tag. | explorer, v1 README, engine.py |
| `travel_mode` | The explorer's "Travel mode": how the person got there. `car` when the household has a vehicle and the person is 16 or over; otherwise walk for short trips, transit where the district is served, bike or walk for trips under about 2.5 miles, or a ride from family or a friend. Other values come from particular jobs (school bus, carpool, ambulance, paratransit). Empty when nobody travelled. | explorer, engine.py |
| `outcome` | completed, partial, declined, abandoned, rescheduled or failed. A record "didn't work" when it is a `failed_attempt` or ended declined, abandoned, failed or rescheduled; partial counts as worked. | prompt, README |
| `friction_tags` | What got in the way, `;`-separated, from the 24 tags below; empty for none. The engine adds `fee`, `wait` and `distance` by rule (above). `theft` and `short_pay` came with the trust records. | prompt, engine.py, trust.py |
| `lens_tags` | Which perspective would flag this record, `;`-separated (values below). `trust` marks a record about card fraud, a scam, a theft or shorted pay, and its answers. Not the systems lens: that is `block_id`, `block_pattern` and `context_ids`. | prompt, README, trust.py |
| `related_record_id` | Links records: every paycheck has linked rows for income tax withholding and FICA; a Social Security deposit shows the gross benefit and the Part B premium is a linked row; a retry points to the attempt that failed. | v1 README |
| `narrative` | One short sentence of context. Hand-written narratives start with `[detailed]` (320 on the v2 baseline day, 500 in v1). | prompt, day README |
| `block_id` | The block whose household made the record, or empty. | blocks.py |
| `block_pattern` | The first pattern in that block the record matches, or empty. | blocks.py |
| `context_ids` | The circumstances that pattern links to, separated by `;`. | blocks.py |
| `worked_tags` | What worked, `;`-separated, from the nine tags below; empty for none. Ordinary completion gets no tag. The rules are in `reference/medianville-worked-tags.md`. v1 has no such column. | worked.py |

**`record_type` values:** `purchase` 79,038, `public_service_encounter` 40,221, `bill_payment` 30,822, `non_monetary_job` 22,484, `transfer` 8,805, `income` 6,654, `failed_attempt` 5,847, `tax` 5,531, `insurance_claim` 5,387, `benefit_issuance` 3,649, `b2b` 3,163, `benefit_redemption` 1,194.

**`outcome` values:** `completed` 203,923, `partial` 2,195, `failed` 2,049, `declined` 1,882, `abandoned` 1,671, `rescheduled` 1,075.

**`friction_tags` values:** (empty) 178,877, `fee` 9,986, `distance` 8,261, `wait` 3,885, `insufficient_funds` 3,777, `caregiving_conflict` 2,653, `no_transit` 2,522, `other` 1,463, `schedule_volatility` 1,304, `digital_barrier` 688, `price_spike` 533, `pending_hold` 497, `out_of_stock` 474, `scam_attempt` 400, `disability_access` 368, `repeat_trip` 308, `paperwork` 267, `hours_mismatch` 175, `outage` 136, `language` 111, `short_pay` 102, `missing_document` 53, `eligibility_confusion` 28, `theft` 16, `benefits_cliff` 7.

**`lens_tags` values:** (empty) 77,945, `public_finance` 57,836, `aging` 23,072, `consumer_finance` 22,359, `land_use` 19,396, `family_care` 19,178, `labor` 17,519, `education` 16,937, `disability` 16,565, `rural` 12,649, `community` 9,948, `health_cost` 9,340, `housing` 6,521, `small_business` 3,671, `digital_access` 3,082, `trust` 721, `farmworker` 484.

**`channel` values:** `in_person` 144,406, `automatic` 40,995, `online` 13,874, `app` 9,150, `phone` 3,023, `mail` 1,347.

**`payment_method` values:** `none` 58,823, `credit` 41,463, `debit` 40,758, `ach` 22,812, `cash` 18,443, `prepaid` 11,649, `payroll_deduction` 7,425, `p2p_app` 4,135, `insurance` 2,876, `check` 2,558, `ebt_snap` 1,398, `wic` 178, `ebt_cash` 114, `paycard` 74, `money_order` 57, `bnpl` 32.

**`funding_level` values:** (empty) 159,271, `mixed` 30,035, `federal` 18,708, `private` 2,529, `local` 1,033, `state` 714, `philanthropic` 505.

**`travel_mode` values:** (empty) 99,320, `car` 84,945, `transit` 12,604, `school_bus` 7,295, `walk` 5,233, `ride_from_family_or_friend` 3,014, `bike` 153, `carpool` 128, `ambulance` 58, `paratransit` 45.

**`job_category` categories (the part before the dot):** `food` 61,714, `discretionary` 27,078, `transportation` 22,603, `children_education` 16,934, `income` 15,074, `health` 13,692, `money_services` 12,078, `care_and_household` 11,574, `community` 8,800, `utilities` 7,226, `housing` 6,455, `business` 4,009, `giving_faith` 2,103, `work` 1,641, `civic_legal` 988, `public_services` 826.

**`district` values:** `D1` 69,121, `D3` 43,292, `D2` 42,834, `D4` 30,121, `D5` 16,245, `D6` 11,182.

**`block_id` values:** (empty) 198,879, `foxhollow` 3,471, `pelham` 2,771, `larkin` 2,290, `crossroads` 2,106, `dunmore` 1,801, `ashford` 1,477.

**`worked_tags` values:** (empty) 189,168, `someone_helped` 11,260, `program_paid` 5,171, `arrived_on_time` 4,384, `second_try_worked` 1,397, `service_filled_gap` 648, `scam_refused` 332, `paperwork_in` 248, `savings_cushion` 177, `money_returned` 107.

## households.csv

43,499 rows on the baseline day, 16 columns.

| Column | Meaning | Source |
|---|---|---|
| `household_id` | `H` and 5 digits. | v1 README |
| `district` | D1 to D6. | prompt |
| `weight` | 1 for the full city and larger when you run a sample (written as 1 ÷ the run's scale). Every published run is the full city. | v1 README, output.py |
| `household_type` | Values below. People in nursing homes, the jail, dorms, shelters and group homes are one-person units with a type starting `group_quarters:`. The other codes are not defined one by one. | v1 README |
| `size` | The number of members. | output.py |
| `annual_income` | The household's annual income, rounded to the dollar; the summary gives its median in 2027 dollars. | output.py, summary |
| `income_source_mix` | Each source's share of income, `source:share` separated by `;`, largest first, sources under 0.5% left out; `none` with no income. Sources: wages, self_employment, social_security, ssi, pension, investments_and_retirement_draws, unemployment_insurance, va_compensation, child_support, tanf. | output.py |
| `alice_status` | poverty, alice or above. Below United For ALICE's survival-budget threshold means in poverty or employed but unable to afford basics. | prompt |
| `banked_status` | banked, underbanked or unbanked. | prompt |
| `housing_tenure` | owner_with_mortgage, owner_free_and_clear, renter, or group_quarters for the one-person units in group quarters. Owning is more likely with age and income; the chance of a mortgage falls with the head's age. | population.py |
| `monthly_housing_cost` | Whole dollars a month: rent for renters (30% of income for subsidized housing, noted `subsidized_housing`), the mortgage payment with taxes and insurance for owners with a mortgage, taxes and insurance for owners free and clear, lot rent for some mobile homes. 0 in group quarters. HOA dues are not included. | output.py, population.py |
| `vehicles` | The number of vehicles the household has. 0 is likelier downtown, in poverty and for heads 80 or over; anyone 16 or over in a household with a vehicle travels by car. | population.py, engine.py |
| `internet_at_home` | yes, no or mobile_only. | prompt |
| `primary_language` | The language spoken at home, drawn by the household's race and ethnicity and district. Households with a language other than English can be limited-English, which adds the `language` friction on some phone and in-person records. | population.py, engine.py |
| `notes` | Free text, often empty; households with SNAP carry `snap_monthly=<n>`. | output.py |
| `block_id` | The mapped block the household lives on, or empty. | v1 README |

**`household_type` values:** `alone` 11,382, `married_nokids` 10,635, `married_kids` 6,850, `adult_child` 3,488, `single_parent` 2,938, `roommates` 2,515, `multigen` 2,119, `group_quarters:college_dorm` 1,100, `cohab_kids` 1,030, `other_family` 443, `group_quarters:nursing_home` 370, `group_quarters:jail` 240, `group_quarters:group_home` 110, `group_quarters:shelter` 100, `group_quarters:assisted_living` 80, `group_quarters:residential_treatment` 50, `group_quarters:h2a_worker_housing` 49.

**`housing_tenure` values:** `owner_with_mortgage` 16,034, `renter` 14,589, `owner_free_and_clear` 10,777, `group_quarters` 2,099.

**`alice_status` values:** `above` 24,646, `alice` 13,572, `poverty` 5,281.

**`banked_status` values:** `banked` 35,970, `underbanked` 5,400, `unbanked` 2,129.

**`internet_at_home` values:** `yes` 35,632, `mobile_only` 4,676, `no` 3,191.

**`vehicles` values:** `1` 17,490, `2` 13,477, `0` 6,125, `3` 5,238, `4` 1,147, `5` 22.

**`primary_language` values:** `English` 36,306, `Spanish` 4,179, `Korean` 238, `Nepali` 234, `Hindi` 233, `Chinese` 227, `Tagalog` 226, `Vietnamese` 225, `Gujarati` 217, `Arabic` 170, `Russian` 161, `Portuguese` 147, `Polish` 146, `Bosnian` 138, `Ukrainian` 130, `Somali` 98, `French` 97, `Amharic` 85, `Haitian Creole` 73, `Swahili` 72, `Marshallese` 50, `Karen` 47.

## persons.csv

99,743 rows on the baseline day, 24 columns.

| Column | Meaning | Source |
|---|---|---|
| `person_id` | `P` and 6 digits. | v1 README |
| `household_id` | The person's household. | output.py |
| `age` | Age in whole years on the run's date (0 to 101 on the baseline day). | population.py |
| `birth_cohort` | The generation and birth year, for example `millennial_1987`. Generations by birth year: gen_alpha 2013 on, gen_z 1997, millennial 1981, gen_x 1965, baby_boomer 1946, silent 1928, greatest before. | v1 README, config.py |
| `sex` | F or M. The simulator draws two values only. | population.py |
| `race_ethnicity` | Drawn per household from the district's mix; a member can differ, and some are `multiracial_or_other`. Categories follow the Census's race and Hispanic origin (values below). | population.py |
| `relationship_to_head` | The person's relationship to the household's head, as in the Census household roster (values below). `resident` is a person in group quarters. | population.py |
| `education` | Highest level completed (values below); `not_applicable` for children, when none is set. | output.py, population.py |
| `disability` | none, or the type (values below). | prompt |
| `health_coverage` | The person's main health coverage (values below). Medicare, Medicare Advantage or dual Medicare and Medicaid at 65 and for most people on SSDI, unless still on their own full-time job's plan; Medicaid for SSI and by income; VA for some veterans; military for active-duty families; uninsured in the jail. | population.py |
| `employment_status` | Values below. `child` under 16; `student` for college students and those under 19; `retired`, `unemployed` or `not_in_labor_force` for other adults without a job. | population.py |
| `occupation` | The job title, in plain words, such as `line cook`; 558 titles on the baseline day. Empty with no job. | population.py, jobs.py |
| `employer_org_id` | The employer's organization id, or empty. For some self-employed people, such as a dentist, it is the practice they own. | output.py, jobs.py |
| `industry_sector` | The employer's sector: one of the 21 sectors of the prompt's economy table, or empty when none is set. | prompt |
| `union_member` | yes or no. | prompt |
| `work_schedule` | fixed, variable, night or none. | prompt |
| `pay_cadence` | weekly, biweekly, semimonthly, monthly, irregular or none. | prompt |
| `caregiver_for` | The person ids this person cares for, `;`-separated, or none. | prompt, output.py |
| `benefits_received` | `;`-separated, or none. Social Security and SSDI carry their pay day: `(pay:3rd)` for long-time beneficiaries, people who also get SSI and people whose Medicare premium the state pays; otherwise `(pay:wed2)`, `(pay:wed3)` or `(pay:wed4)`, the second, third or fourth Wednesday, by birthday (1st to 10th, 11th to 20th, 21st on). SSI and VA compensation `(pay:1st)`; SNAP `(issue_day:N)`, the day of the month it is loaded. | output.py, population.py, summary |
| `volunteer_year` | yes or no: whether the person volunteers through an organization this year (about 30% of people 16 and over). Only they get `community.volunteering` records. | help_jobs.py |
| `neighbor_helper_year` | no, yes or frequent: whether the person helps friends and neighbors this year (about 54% say yes or frequent). | help_jobs.py |
| `relatives_in_other_households` | Person ids of relatives in other households, `;`-separated, or none. Relatives are listed by both people; `help_other_household` records run between them. | help_jobs.py, help_gaps.py |
| `neighbor_households` | Household ids of neighbors this person knows: they help them, or could ask them, `;`-separated, or none. | help_jobs.py |
| `eldercare_cross_household` | `person_id:kin` or `person_id:friend` for each older person in another household this person visits to care for, `;`-separated, or none.. | help_jobs.py |

**`sex` values:** `F` 51,108, `M` 48,635.

**`race_ethnicity` values:** `white_non_hispanic` 55,989, `hispanic` 18,560, `black_non_hispanic` 12,618, `asian_non_hispanic` 6,669, `multiracial_or_other` 5,339, `american_indian_alaska_native` 568.

**`relationship_to_head` values:** `head` 41,400, `spouse` 21,173, `child` 20,693, `adult_child` 6,084, `unmarried_partner` 2,144, `resident` 2,099, `roommate` 2,074, `grandchild` 2,045, `parent` 1,211, `child_in_law` 444, `sibling` 251, `other_relative` 125.

**`education` values:** `not_applicable` 22,738, `high_school` 19,294, `some_college` 16,696, `bachelor` 16,100, `graduate` 10,383, `less_than_high_school` 7,998, `associate` 6,534.

**`disability` values:** `none` 85,629, `ambulatory` 3,842, `cognitive` 3,400, `hearing` 1,991, `independent_living` 1,594, `multiple` 1,442, `vision` 1,074, `self_care` 771.

**`health_coverage` values:** `employer` 46,064, `medicaid` 13,782, `uninsured` 10,055, `medicare_advantage` 8,627, `medicare` 7,472, `marketplace` 6,995, `other_private` 3,814, `medicare_medicaid_dual` 2,356, `va` 468, `military` 110.

**`employment_status` values:** `employed_full_time` 36,619, `child` 20,913, `retired` 16,428, `not_in_labor_force` 9,275, `employed_part_time` 8,418, `student` 3,298, `self_employed` 2,740, `unemployed` 2,052.

**`work_schedule` values:** `none` 51,966, `fixed` 33,516, `variable` 11,754, `night` 2,507.

**`pay_cadence` values:** `none` 51,966, `biweekly` 23,126, `weekly` 10,707, `semimonthly` 7,553, `monthly` 3,651, `irregular` 2,740.

## organizations.csv

1,820 rows on the baseline day, 9 columns.

| Column | Meaning | Source |
|---|---|---|
| `org_id` | `O` and 4 digits; outside parties included. | v1 README |
| `name` | Invented, like every business and local agency; federal programs and agencies keep their real names. | day README, v1 README |
| `org_type` | business, nonprofit, government, religious or financial. | prompt |
| `sector` | The sector (values below). | prompt |
| `district` | D1 to D6, or `outside` for parties outside the city. | output.py |
| `size_employees` | The organization's headcount, everyone on staff, not only the city's residents (those are in `notes`). Empty for outside parties. | output.py, orgs.py |
| `accepts` | The payment methods it takes, `;`-separated. | prompt |
| `hours` | Opening hours: `HH:MM-HH:MM` every day, or days first (`Mo-Fr 08:00-17:00`, `Su,We 08:00-21:00`), or `24h`. Records only start while the organization is open on the run's weekday. | orgs.py |
| `notes` | Free text; employers in the city carry `medianville_residents_on_staff=<n>`. | output.py |

**`org_type` values:** `business` 1,486, `religious` 120, `government` 97, `financial` 68, `nonprofit` 49.

**`district` values:** `D1` 489, `D3` 410, `D2` 360, `D4` 278, `D5` 142, `outside` 79, `D6` 62.

**`sector` values:** `Other services (repair, salons, religious organizations)` 337, `Accommodation and food services` 278, `Retail trade` 250, `Health care and social assistance` 223, `Construction` 148, `Professional, scientific and technical services` 123, `Finance and insurance` 111, `State and local government (including public schools)` 75, `Administrative and support services` 44, `Wholesale trade` 37, `Real estate` 34, `Manufacturing` 30, `Transportation and warehousing` 24, `Arts, entertainment and recreation` 23, `Private educational services` 21, `Federal government` 19, `Information` 19, `Agriculture, forestry and fishing` 11, `Many parties (not one organization)` 5, `Management of companies` 4, `Utilities and mining` 4.

## household_ledger.csv

43,499 rows on the baseline day, 20 columns.

| Column | Meaning | Source |
|---|---|---|
| `household_id` | The household. | output.py |
| `wallets` | The number of separate money pools in the household: one shared by the head, spouse or partner and children, and one more for each other adult who keeps their own (a roommate, an adult child, a parent). | output.py, finance.py |
| `open_checking` | Checking at the start of the day, in dollars, summed over the household's wallets; the same for each `open_` and `close_` column. | output.py |
| `open_cash` | Cash at the start of the day. | output.py |
| `open_prepaid` | Prepaid cards at the start of the day. | output.py |
| `open_savings` | Savings at the start of the day. | output.py |
| `open_card_debt` | Credit card balance owed at the start of the day. | output.py |
| `inflows` | Money in during the day. | output.py |
| `outflows` | Money out during the day. | output.py |
| `close_checking` | Checking at the end of the day. | output.py |
| `close_cash` | Cash at the end of the day. | output.py |
| `close_prepaid` | Prepaid cards at the end of the day. | output.py |
| `close_savings` | Savings at the end of the day. | output.py |
| `close_card_debt` | Credit card balance owed at the end of the day. | output.py |
| `open_net` | checking + cash + prepaid + savings − card debt, at the start of the day. | output.py |
| `close_net` | The same at the end of the day. | output.py |
| `reconciles` | yes when `open_net + inflows − outflows` equals `close_net` to within 6 cents. "The money reconciles." | output.py, day README |
| `snap_open` | The SNAP balance at the start of the day. | output.py |
| `snap_close` | The SNAP balance at the end of the day. | output.py |
| `could_cover_400_emergency` | yes or no. The SHED anchor: 63% of adults would cover a $400 emergency with cash or its equivalent; the run solves a liquid-funds threshold ($4,263 on the baseline day) or $400 free on a card paid in full. | output.py, summary |

## public_services_context.csv

47 rows on the baseline day, 5 columns.

| Column | Meaning | Source |
|---|---|---|
| `agency_or_service` | One row per agency or service, with its approximate daily operating cost and main funding source, so analysts can see the full public budget behind the day. | prompt |
| `level` | federal, state or local. | prompt |
| `daily_operating_cost_estimate` | The approximate daily operating cost, in dollars. | prompt |
| `main_funding_source` | The main funding source; free text. | prompt |
| `notes` | How the cost was worked out, and whether records.csv itemizes it (per meal, per child-day) or not; free text. | context.py |

## assumptions.csv

78 rows on the baseline day, 4 columns.

| Column | Meaning | Source |
|---|---|---|
| `assumption` | Every estimate, its value, a one-line rationale, and whether it is an anchor or an estimate. | v1 README |
| `value` | The value. | prompt |
| `rationale` | A one-line rationale. | v1 README |
| `source_or_estimate` | Whether it is an anchor or an estimate, and its source. | v1 README, prompt |

## Help between households

Help is a kind of record, not a separate table (designs: `reference/medianville-help-jobs-design.md` and `reference/medianville-community-help-gaps-design.md`). Hours are in `time_minutes`; the replacement value ($36.14 an hour, an estimate) is not stored.

- `community.help_other_household` (relatives elsewhere), `community.neighbor_help` (friends and neighbors), `community.volunteering` (through an organization), `community.mutual_aid` (through a neighborhood group) and `care_and_household.caregiving_visit`.
- `money_services.savings_circle_payment` and `money_services.savings_circle_payout`. How many people belong to a circle or a group is an estimate.
- `health.appointment_missed_no_ride`: a `failed_attempt`, because nobody could give a ride.
- A help record that answers another household's friction points to it with `related_record_id`.

## Sources

- **prompt**: the generator prompt the first run was made from, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/01-one-day/medianville-transaction-generator-prompt.md ("Output files")
- **v1 README**: the README.md inside the v1 zip, https://raw.githubusercontent.com/jas0nmjames/playground/main/mapping-synthetic-transactions/data/medianville_2027-03-03.zip ("Reading records.csv")
- **day README**: the README.md inside each v2 zip ("Files"); see https://medianville.jasonjames.works/agents/runs/v2-2027-03-03.md
- **summary**: the run's summary.md; the baseline day's is in https://medianville.jasonjames.works/agents/runs/v2-2027-03-03.md
- **README**: the project README, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/README.md
- **explorer**: the label the data explorer gives the column, https://medianville.jasonjames.works/explorer/
- **output.py**: the code that writes the tables, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/output.py
- **engine.py**: the code that writes each record, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/engine.py
- **blocks.py**: the code that tags records with the systems lens's blocks, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/blocks.py
- **population.py**: the code that makes the households and people, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/population.py
- **finance.py**: the code that opens each household's wallets and accounts, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/finance.py
- **orgs.py**: the code that makes the organizations, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/orgs.py
- **config.py**: https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/config.py
- **context.py**: the code that writes public_services_context.csv, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/context.py
- **text.py**: https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/text.py
- **sample_records.py**: the tool that prints records as cards for reading, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/tools/sample_records.py
- **trust.py**: the code that adds the trust records, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/trust.py
- **jobs.py**: the code that gives workers a more exact job title, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/jobs.py
- **worked.py**: the code that tags what worked, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/worked.py
- **help_jobs.py**: the code that adds help between households, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/help_jobs.py
- **help_gaps.py**: the code that adds circles, mutual aid and rides, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/help_gaps.py
- **month record**: https://medianville.jasonjames.works/agents/month.md
