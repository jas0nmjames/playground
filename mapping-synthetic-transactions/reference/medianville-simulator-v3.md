# Simulator v3

Built December 26, 2026, for the second and last release. **Everything here is behind switches that are off.** The published days don't change until the one final rebuild. With the switches off, the simulator writes the same files, byte for byte, as before.

Turn it all on with `python3 sim/simulate.py --next-run`. The switches are in `sim/medianville_sim/config.py`; `NEXT_RUN` lists what the final rebuild uses.

## What changes

| Area | Before (v2) | v3 | Source |
|---|---|---|---|
| Household size | 2.36 people | 2.42 | ACS 2024: 2.46 |
| Pay | National pay by occupation x 1.23, to make up for small households | x 1.08, wage growth to 2027 alone | OEWS May 2025 |
| Median household income | About $78,000 | About $86,000 | SCF 2025, carried to 2027: about $86,700 |
| Jobs | One list per industry, retitled afterwards | About 650 titles, each tied to a Census occupation and to the kinds of workplace that employ it | ACS 2024, OEWS May 2025 |
| Workers who would have to change job to match the US | 29% | 25% | `tools/job_mix.py` |
| Race, sex and place | Race had no effect of its own | Five measured gaps, each with its own switch | Below |
| Births | Any woman of childbearing age alike | By mother's age | NCHS 2024 |
| People with a vision disability | Some drove | They ride | |
| School absences | All failures | Sick, medical and family days are "excused" | Decision 5.21 |
| Teenagers | A few in jobs federal law bars | None | Child labor rules, by Census occupation |
| Homes | No value | Value, equity and retirement savings on `households.csv` | SCF 2025 |
| Association dues | By district | By when the neighborhood was built: 7%, 24%, 44% | AHS 2023 |
| Bills | Flat all year | Follow the month | EIA 2021-2025 |
| Shopping | A new store most trips | A usual store, station, pharmacy, church and doctor, with some switching | `habits.py` |
| Trip miles | A district table | The map | `mapmiles.py` |
| Trips to work | Only the bus, as records | Every way of getting there, as movement (`legs.csv`), not as records | `trips.py` |
| Card payments | One moment | Held, charged and posted times (`card_timing.csv`) | `cardtiming.py`, mostly estimates |

There are pilots, flight attendants and elected officials now, and every food pantry, clinic, payday lender and youth league that needs staff from the city has some. Schools' own staff are counted under the school district, as before.

## The five gaps

Decision E1 (Jason, December 16) was to model the mechanisms, because the aim is to approximate reality. Each one is what a national survey finds is left between people who are alike in the ways the survey can see. **None says why the gap is there.** The history behind them is in the Systems lens.

| Switch | What it does | Source |
|---|---|---|
| `V3_JOB_SORTING` | Who works in which occupation, by race and sex | ACS 2024 |
| `V3_PAY_GAP` | Pay in the same occupation, with the same schooling, age and hours, by race and sex | ACS 2024 |
| `V3_OWNING_GAP` | Owning a home at the same income, age and kind of household, by race | ACS 2024 |
| `V3_BANK_GAP` | Having a bank account at the same income, by race | FDIC 2023 |
| `V3_WEALTH_GAP` | Money within reach, credit cards, home value, retirement savings and being turned down for credit at the same income, by race | SCF 2025 |

Turn one off to see what it does, for example `python3 sim/simulate.py --next-run --set V3_BANK_GAP=false`. These are the switches a "what if" would use.

**Left equal on purpose.** Mortgage and car-loan rates are the same for everyone. Once income and age are counted, the SCF's differences are too small to tell from zero (Black mortgage holders: 0.27 points higher, give or take 0.34; car loans: 0.47, give or take 1.06). Theft still varies only by urban, suburban and rural.

**Small groups.** A group with fewer than 1,500 survey records uses everyone's patterns for the detail, and its own overall level. American Indian or Alaska Native households number about 270 of 41,400 here, so their figures move from run to run. The day's summary marks any group under 200 households.

## How the city compares

March 3, trial run. "Can't cover $400" and "no bank account" are shares of households.

| | White | Black | Hispanic | Asian | American Indian or Alaska Native |
|---|---|---|---|---|---|
| Median income | $92,300 | $61,500 | $80,600 | $133,200 | $59,100 |
| Own their home | 76% | 43% | 51% | 61% | 68% |
| No bank account, city | 1.9% | 9.3% | 7.9% | 2.1% | 10.9% |
| No bank account, FDIC 2023 | 1.9% | 10.6% | 9.5% | | 12.2% |
| Can't cover $400, city | 26% | 52% | 47% | 24% | |
| Can't cover $400, Federal Reserve 2025 | 27% | 60% | 54% | 23% | |

The gap in covering $400 is smaller here than in the survey for Black and Hispanic households.

## Checks

Eighteen typed days and March 3 were simulated with everything on ([scorecard](../sim/evidence/results/v3_trial_typed_days_2027/evidence_checks.md)). Every measured target is in range but two:

- **Urban thefts against suburban** (TR-05): 1.34, target 1.6 to 2.2. The rates themselves are the survey's and `sim/tests/test_trust.py` checks them over 200,000 draws. The typed days hold only about 230 thefts, so this looks like chance.
- **Missed appointments, no car against a car** (CG-03): 2.27, target 2.4 to 4.2. It rests on about 14 records a day.

Two settings were tuned after a first pass, which gave 203 overdraft fees a day (target 120 to 180) and 75% of eldercare crossing households (target 79 to 81%). Now they are 160 and 79%.

With every switch off, March 3 was simulated again in full. All its files match the simulator's output from before this work, byte for byte.

## Lottery tickets (added December 27, switch off)

Residents spend about $0.09 a day each on lottery tickets in the simulator. Nationally it is about $0.84: $104.7 billion in tickets in fiscal 2024 ([Census Bureau](https://www.census.gov/library/stories/2026/04/state-lottery-ticket-sales-soar.html)) over 340.1 million residents. `LOTTERY_2024` (`lottery.py`) raises both the number of purchases and their size to meet that total. The split between the two is an estimate.

It also adds small cash prizes, paid at the counter. All prizes were $70.2 billion, 67% of sales. No source was found for how much of that stores pay, so the simulator's 50% is an estimate, and prizes of $600 or more are left out. The scorecard's LT-01 is marked **fitted**: it is what the rate was set to, not an independent check.

## One place at a time (added December 27, switch off)

On the practice March 3, 692 people had two unrelated in-person records at the same time for ten minutes or more. Most were bus rides longer than the time left for them. With `ONE_PLACE` (`oneplace.py`) it is 136:

- A trip by bus gets room for the whole ride.
- An errand that comes due while its person is still busy waits until they are free, unless the place would be closed or they would be at work.
- What is left is mostly by design: a parent home with one sick child who still drives another to school, and people who live in a group home or treatment center, whose stay is one all-day record.

The switch also makes a caregiver skip a store that has closed, keeps funeral planning inside the funeral home's hours, and gives a caregiver whose own home has no car a ride instead. The 9 purchases still outside opening hours that day are staff buying something at their own workplace.

## SSI and pay (added December 27, switch off)

`SSI_PAY_OFFSET` lowers SSI by half of pay above $65 a month, the federal rule. Before, the payment stayed whole until income reached the limit, so 14 people living alone on more than $30,000 kept it. With the switch there are none.

## Rules the tables keep

- **No one is copied.** The scripts keep shares, medians and fitted coefficients, each from 30 or more survey records. No household's or person's answers are in Medianville.
- `sources/tools/v3_tables.py` makes `sim/medianville_sim/v3_tables.json` from the survey files, which aren't in the repo (`sources/manifest.csv`: `acs_pums`, `scf`, `fdic_unbanked`).
- `sources/tools/v3_titles.py` makes `sim/medianville_sim/v3_jobs.json` and `sources/derived/job_crosswalk_v3.csv`, which says which Census and BLS occupation each title belongs to.
- The number of households, their districts and the 1,820 organizations are the same as in the published days, so the city plan holds.

## Not in v3

- **Too many of some outlets** (gap F-4: groceries, bars, salons, laundromats, churches). Taking them out would empty buildings the city plan has already placed, in the release that adds the growth-era neighborhoods.
- **Heat, flood and air by block** (gap F-l). These are facts about places on the map, not about people or payments, so they don't need the simulator or a rebuild.
- **Higher upkeep for older homes.** AHS 2023 finds typical owner upkeep of about $520 a year whatever the home's age.
- **Prices that differ by place for the same purchase**, beyond the fees people already meet. No national figure was found for it.
- **Income swings** (gap F-r) keep v2's method.
- **Fewer fast-food workers and home health aides than BLS counts.** People describe their own jobs to the Census Bureau differently from how employers report them to BLS, and v3 follows the Census answers.

## At the final rebuild

**Practiced December 27:** [the final rebuild](medianville-final-rebuild.md) has the corrected steps, times and what is left. Items 1 to 4 below are done on the practice branch.

The plan's section "Waiting for the next rebuild" has the order of work. What v3 adds:

1. **Fresh addresses.** Everyone is new, so run `tools/assign_addresses.py --fresh-households --zip` on the first simulated day. It draws every household a new home on plan v3 and leaves all 1,820 organizations where they stand now. Tried on the trial March 3: every household found a home in its own district.
2. **A new hand-written sample.** All 320 hand-written records name people who won't exist.
3. **A new `systems-lens/block-households.csv`.** Its household ids will belong to other people. Check the lens's people and the welcome card too.
4. **Data dictionary:** `usual_shift`, `org_id` on legs, `card_timing.csv`, `home_value`, `home_equity`, `retirement_savings` and the outcome "excused" (home sick, a medical appointment or a family matter: neither worked nor failed). `agents/data-dictionary.md` is 7 characters under its size limit today, so trim or split it first.
5. **Words that go out of date.** About, the README and `docs/features.md` say race has no effect in the run. The equity audit does too.
