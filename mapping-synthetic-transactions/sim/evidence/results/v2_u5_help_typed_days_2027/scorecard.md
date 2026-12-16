# U5 scorecard: the typed-day year before and after the help jobs

December 15, 2026. Plan task U5 (help between households) and the "before and after" asked of H1 (plan 2.3).

Model / effort / fan-out: Opus 5.5 (scoping, review, runs) with one Sonnet 5.5 medium subagent (build); no other fan-out.

There is no separate H1 eval suite in the repo yet, so this scorecard is the evidence checks (`sim/evidence/checks.py run`) over the 18 typed days plus the Mar 3 baseline, against `sim/evidence_targets.csv`, run twice:

- **Before:** development at `eaf7d34`, the simulator that made the published v2 runs. Its Mar 3 reproduces the published v2 baseline (202,402 records). Full report: [../v2_u5_before_typed_days_2027/evidence_checks.md](../v2_u5_before_typed_days_2027/evidence_checks.md).
- **After:** this branch, with the help jobs, `CARE_AT_HOME_CARING_SHARE` .39 and the refit `SHOP_HOURS` and `GAS_HOURS`. Full report: [evidence_checks.md](evidence_checks.md).

This is a new run for checking only. The published zips in `data/`, the hand-written records and their text are unchanged.

## Targets, weighted year

| Target | Item | Before | After | Verdict before / after |
|---|---|---|---|---|
| T01 | Overdraft fees | 139.3 | 139.4 | in range / in range |
| T02 | New payday loans | 15.4 | 17.8 | in range / in range |
| T03 | Auto title loan payments | 7.8 | 7.6 | in range / in range |
| T04 | Title-loan repossessions | 1.2 | 1.2 | present / present |
| T05 | Utility disconnections | 13.0 | 12.1 | in range / in range |
| T16 | Utility disconnect notices | 49.4 | 45.2 | in range / in range |
| T06 | Medical care delayed by debt | 2.4 | 2.7 | present / present |
| T07 | Unpaid caregiving at home (hours) | 3,469 | 3,297 | in range / in range |
| T15 | Unpaid caregiving on visits (hours) | 1,725 | 2,669 | in range / in range |
| T08 | Aide visits not completed | 7.9% | 7.0% | reported |
| T09 | Scam losses | 0.9% | 1.0% | reported |
| T10 | Benefits-cliff job | 0.8 | 0.8 | present / present |
| T11 | Rural cash share | 18.8% | 18.5% | in range / in range |
| T12 | Paid tax preparation | 53.5% | 50.8% | in range / in range |
| T13 | Pawn, check cashing, money orders | 99.4 | 102.5 | reported |
| T14 | Truly absent jobs | 128.2 | 132.7 | present / present |

T07 falls because `CARE_AT_HOME_CARING_SHARE` moved from .44 to .39; T15 rises because of the 6,500 new cross-household eldercare ties (D5). Both stay in range. The other moves are within day-to-day noise: step B changes the main stream's draws, so every typed day is a different sample of the same city.

## Help between households (new targets)

Before is the published v2 Mar 3 measured with the new checks (the only help on that day was caregiving visits).

| Target | Item | Before (Mar 3) | After, weekdays | After, Mar 3 | Range |
|---|---|---|---|---|---|
| PE-01 | Help to other households, hours per person 15+ | 0.034 | 0.141 | 0.142 | 0.13 to 0.15 |
| PE-02 | Share of people 15+ helping another household | 1.5% | 7.1% | 7.2% | 6.6% to 7.7% |
| PE-03 | Hours per helper | 2.30 | 1.98 | 1.98 | 1.8 to 2.2 |
| PE-04 | Volunteering, hours per person 15+ | 0 | 0.107 | 0.107 | 0.09 to 0.12 |
| PE-05 | Share volunteering | 0 | 5.3% | 5.3% | 4.8% to 5.9% |
| PE-06 | Residents 16+ flagged as volunteers this year | none | 30.1% | 30.1% | 28% to 31% |
| PE-07 | Residents 16+ flagged as neighbor helpers this year | none | 53.0% | 53.0% | 52% to 54% |
| PE-08 | Eldercare providers whose care crosses households | 49.5% | 79.1% | 79.1% | 79% to 81% |
| PE-09 | Eldercare ties to a non-relative (added ties) | none | 10.2% | 10.2% | 9% to 13% |
| PE-12 | Volunteering by age is U-shaped | no | yes | yes | yes |

Help travel is counted from each record's `travel_miles` and `travel_mode` with the engine's trip model; help adds no table of its own (Jason, Dec 16). The replacement value of a weekday's help and volunteering time, at $36.14 an hour, is about $596,000, an estimate.

Over the whole weighted year (all day types), help is 0.152 hours per person and volunteering 0.122, against ATUS's 7-day 0.14 to 0.16 and 0.11 to 0.12. Volunteering sits on the top edge of its 7-day range: the Saturday and Sunday factors (D10) may be slightly high once divided onto the weekday base.

## Not checked here

- PE-10 (money from family and friends after a bill shortfall) needs the carried month; section 3.5 of the design is not built yet.
- The equity half of H1 (help by district, race and language) is for the equity audit to run on this branch. The help jobs carry no race, language or place multipliers.
