# Next-run scorecard: the new evidence (plan 2.5)

December 23, 2026. A trial on branch `claude/project-thread-gqvhbj` for the next simulator run. It brings in the rates that the evidence passes left "for the next run": help by household type and BLS task wages ([research pass E follow-ups](../../../../evidence/research-pass-e-follow-ups.md), sections 5 and 6), the ATUS help tables from gaps F-c and F-d, and the waiting rate changes and disparity table in the [equity audit and data gaps plan](../../../../reference/medianville-equity-audit-and-data-gaps-plan.md) (section 3, I2c). **The published days, records and hand-written text in `data/runs/v2` are not touched**, and every new switch is off in `config.PARAMS`, so this simulator still makes the published days byte for byte (`tests/test_carry.py` passes unchanged). `config.NEXT_RUN` is the set proposed for the next published run: `simulate.py --next-run`, or `checks.py run OUT --flag NEXT_RUN`.

Model / effort / fan-out: Opus 5.5, one session, no subagents.

## What each change costs the 300 hand-written records

Each switch was run alone on the Mar 3 baseline day and matched to development's day with `tools/remap_overrides.py` (every field but text and ids). The hand-written text belongs to that day only.

| Switch | What it does | Hand-written records kept | In `NEXT_RUN` |
|---|---|---|---|
| `HELP_BY_HOUSEHOLD` | Who volunteers and who helps neighbors in a year by household type (CEV 2025), and who helps relatives on a given day by household type (ATUS) | 296 of 300 | yes |
| `HELP_KIN_SPLIT` | Relatives' share of help time: children 73% to 82%, adults 59% to 62% (ATUS 83% and 62%) | 296 of 300 (the same 4) | yes |
| `ELDER_NONKIN=0.24` | Added eldercare ties to a non-relative, 11% to 24% | 300 of 300 | yes, as a trial |
| `DEATHS_2024` | 2.52 deaths a day to 2.48 (NCHS 2024 final, F-3) | 300 of 300 | yes |
| `DIRECT_EXPRESS_CFPB` | Direct Express calls from one per 550 cardholder-days to one per 104, 40% to 54% failing (F-5e) | 300 of 300 | yes |
| `SUMMARY_DISPARITY` | The disparity table in `summary.md` (I2c); output only | 300 of 300 | yes |
| Task wages | Replacement value at OEWS task wages; a figure in the evidence checks, no record field | 300 of 300 | always on in the checks |
| `BIRTH_AGES_2024` | Births by mother's age from NCHS (F-3): 15-19 and 40-44 at .14 of the 25-34 rate, where v2 uses .5 | **167 of 300** | **no** |
| `LATE_BY_LOAN` | Late fees on mortgages, car loans and cards from the NY Fed's 30+ day flow (F-1) | 300 of 300 | **no** |
| All of `NEXT_RUN` together | | **296 of 300** | |

The 4 records that move with the help switches are three volunteering shifts and one neighbor favor (R0079772, R0086778, R0122228, R0131398): any change to the help stage moves the help stream's later draws. Their text would need writing again, or they could be dropped from the sample with 296 carried over under new ids.

**Not worth the cost now:**

- **Birth ages** redraw 133 of the 300 for about three births a day: the mother who gives birth changes, and so does her day and everything drawn after it. Leave it for a run that redraws the sample anyway (v3).
- **Late fees by loan** cost nothing, but the measure doesn't fit. The NY Fed counts loans that became 30 days late; a late fee comes at 10 to 15 days, so the flow is a floor. Using it would cut loan late fees from 4.5% of manual payments to 0.3-0.7% (Mar 3: 50 loan late fees to 4), which undercounts as surely as 4.5% probably overcounts. Built and off until a per-payment late-fee source turns up.
- **F-5a** (abandoned prescriptions, 35% for households that could cover $400) is not built: the source covers new prescriptions, the rule covers refills too, and no refill figure exists to set it from.

How the cheap ones were kept cheap: the household factors reuse each person's existing draw, and the neighbor ties that a sick child's cover looks to (which runs before the day) stay the U5 set, so the people the factor adds get ties from a separate stream used only by the day's neighbor help. Direct Express keeps the old rule's calls and draws, and adds the extra calls from a stream of its own. A loan late fee that the new rule drops still draws its amount, so the stream doesn't move.

## The typed-day year with `NEXT_RUN`

`checks.py run OUT --flag NEXT_RUN`, 18 typed days plus Mar 3. Full report: [evidence_checks.md](evidence_checks.md). Before: development, which reproduces [the published run's checks](../v2_next_run_typed_days_2027/evidence_checks.md) exactly.

**Every target is in range except PE-09, which is out by design**: it holds AARP's 11% (9-13%) until Jason picks between 11% and 24%. The ones that moved:

| Target | Item | Before | Trial |
|---|---|---|---|
| PE-01 | Help to other households, hours per person 15+, weekday | 0.143 | 0.144 |
| PE-02 | People helping another household | 7.1% | 7.1% |
| PE-03 | Hours per helper | 2.01 | 2.03 |
| PE-06 | Residents 16+ flagged as volunteers | 30.1% | 30.6% (CEV 2025: 30.6%) |
| PE-07 | Residents 16+ flagged as neighbor helpers | 53.0% | 54.4% (CEV 2025: 54.3%; range moved to 53-55.5%) |
| PE-09 | Added eldercare ties to a non-relative | 10.2% | 23.7% |
| T01 | Overdraft fees a day | 137.3 | 137.8 |
| T14 | Truly absent jobs | 131.4 | 137.4 |

T01 and T14 moved because on a few days (the heat day, Oct 20) 2.48 deaths rounds to a different count than 2.52 did, which redraws that day. None of those days carries hand-written text.

## What each change does (Mar 3)

**Volunteering and neighbor help by household type.** Each household type's CEV rate over the national rate, scaled within each age group to CEV's shares by age, so a factor moves people within an age group and the survey's age gap holds.

| | Before | Trial | CEV 2025 |
|---|---|---|---|
| Volunteers, 16-54 / 55+ | 31.6% / 27.7% | 31.9% / 28.5% | 31.7% / 28.8% |
| Neighbor helpers, 16-54 / 55+ | 52.9% / 53.2% | 50.3% / 61.2% | 50.2% / 61.0% |
| Volunteers in married-with-children households | 31% | 45% | 44% |
| Neighbor helpers among roommates | 53% | 37% | 37% |

On a given day, help to relatives is weighted by household type from ATUS (share doing any help, 18-64 and 65+ separately, cells under 200 respondents left at 1): people living alone or married without children help most, married parents least (5.2% against 7.7% for all 18-64). The day's calibration keeps the city's total.

**Relatives' share of help.** Fewer neighbor visits go to a child, more pickups a parent arranged go to a relative, and some neighbor help moves to relatives so the hours hold. Children 73% to 82% relatives (ATUS 83%), adults 59% to 62% (ATUS 62%). ATUS records who was there, not whom the help was for, so this is the nearest measure.

**Eldercare to non-relatives: 11% or 24%.** The simulator applies the number only to the 6,500 cross-household ties U5 added. The 4,747 older eldercare pairs (care in the same household, and the population's cross-household carers) carry no kinship and count as relatives. So the city-wide share of eldercare pairs that go to a non-relative is much lower than the setting:

| Setting | Added ties to a non-relative | All 11,247 eldercare pairs |
|---|---|---|
| 0.11 (now) | 10.2% | 5.9% |
| 0.24 (trial) | 23.7% | 13.7% |
| needed for 11% city-wide | about 0.19 | 11% |
| needed for 24% city-wide | about 0.41 | 24% |

Both sources describe all caregivers, not only the cross-household ones: AARP counts caregivers whose *main* recipient is not a relative (11%), ATUS counts *every* recipient (24%, unweighted 2025 roster). So the fair comparison is the city-wide column. At 0.11 the city sits below both sources; at 0.24 it sits at 14%, just above AARP and well under ATUS. That supports 0.24 over 0.11. In the ATUS file, codes 20-30 (people in the respondent's own household, on this reading of the code list) are 15% of recipients; among recipients in other households, non-relatives are about 28%, which is close to the 24% the trial uses on the cross-household ties.

**Task wages.** Weekday replacement value over the typed year: $599,426 at $36.14 an hour for everything, $479,457 with OEWS medians where the task is clear (childcare $16.82 for help with a child, drivers $17.93 for a ride, aides $17.21 for eldercare visits). Hands-on help to other households alone falls by about 41% (Mar 3: $293,936 to $171,736); volunteering and help to adults that is not a ride keep $36.14. These are wages for paid work, not what the help is worth to the people helped (E184).

**Deaths.** 2.48 a day; Mar 3 still has 2. The assumptions file says 9.1 per 1,000 when the switch is on.

**Direct Express.** Mar 3: 3 calls (1 failed) to 16 (8 failed); the typed year's weekday failures rise from 2.3 to 8.4 a day. The complaint's figures are allegations that were never ruled on and include repeat calls, and the program moved to a new bank in late 2026; both are said in the code.

**The disparity table (I2c).** `summary.md` gains "Outcomes by group": households by race and ethnicity of the head, sex of the head, household type and district, with unbanked, ALICE or poverty, can't cover $400, median income, any failed record, failures per attempt and fees per household; groups under 200 households are marked small (E3). It reads the tables the run has just written, as `tools/equity_audit.py` reads a zip. Race stays a label in v2 (decision E1), and the table says so.

**Decided (Jason, Dec 23):** 0.24, and the rebuild waits for the next release, with everything else on the plan's list "Waiting for the next rebuild".

## Files

`medianville_sim/help_jobs.py` (household factors, kin split, `ELDER_NONKIN` from config), `day_a.py` (Direct Express, late fees by loan), `day_c.py` (deaths, birth ages), `disparity.py` (new), `config.py` (switches and `NEXT_RUN`), `simulate.py` (`--next-run`, `--set KEY=VALUE`), `context.py` (death rate in assumptions), `evidence/checks.py` (task wages, city-wide eldercare share, `--flag KEY=VALUE` and `--flag NEXT_RUN`), `evidence_targets.csv` (PE-06 and PE-07 to CEV 2025 at grade A; PE-09 notes the trial).

## To publish

Jason's yes is needed to rebuild the 19 published days (about 300 MB more history in the repo) and to choose 11% or 24%. Then: move `NEXT_RUN` into `PARAMS`, write or drop the 4 hand-written records, remap the other 296 with `tools/remap_overrides.py`, re-pin `tests/test_carry.py`, and rebuild.
