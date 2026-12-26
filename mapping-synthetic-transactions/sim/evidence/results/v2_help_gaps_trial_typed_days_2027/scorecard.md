# Trial: the community help records on the typed days

December 24, 2026. 18 typed days plus March 3, full city, with the next run's switches (`NEXT_RUN`), `TRUST` and `HELP_GAPS` on, so this is the set the rebuild would use. `TRUST` came from [#280](https://github.com/jas0nmjames/playground/pull/280), merged into this branch for the trial only. Design and targets: [medianville-community-help-gaps-design.md](../../../../reference/medianville-community-help-gaps-design.md). A trial only: the published days are unchanged and `HELP_GAPS` stays off.

**Result: 7 of 7 new targets in range, and help between households stays inside its national range, near the top.**

| Target | Measured | Range | |
|---|---|---|---|
| CG-01 Rides to health care with a named driver | 95.0% | 85% or more | in range |
| CG-02 Appointments missed for lack of a ride, weekday | 13.2 | 11 to 19 | in range |
| CG-03 No-car rate over the rate with a car | 3.30 | 2.4 to 4.2 | in range |
| CG-04 Volunteers for each free tax return | 0.32 | 0.25 to 0.45 | in range |
| CG-05 Meals on a day with no volunteers | 0 | 0 | in range |
| CG-06 Circle money in against money out | $0 apart | $0 | in range |
| CG-07 Mutual aid exchanges a day | 75.2 | 50 to 100 | in range |
| PE-01 Help to other households, weekday | 0.148 h | 0.13 to 0.15 | in range |
| PE-02 People helping, weekday | 7.4% | 6.6 to 7.7% | in range |
| PE-04, PE-05 Volunteering, weekday | 0.106 h, 5.3% | 0.09 to 0.12 h, 4.8 to 5.9% | in range |

- **Little room left.** Help stands at 0.148 hours a person against a ceiling of 0.15. Anything else that adds help between households has to replace some.
- **The trust targets don't move.** All ten TR- figures match that trial's own scorecard, including its two misses on where thefts happen.
- **Savings circles.** 1,060 households in 106 circles, 67% of them immigrant households, in every district. 3 to 14 circles meet on a day.
- **By race.** Nothing is drawn by race. Missed appointments follow car ownership: the expected yearly rate runs from 4.6% to 5.1% of adults across groups. Savings circles follow immigrant households, so 5.4% of Asian and 4.8% of Hispanic households belong, against 1.6% of white and 2.1% of Black households. That gap comes from the study's one measured difference, applied as an estimate; the full table (`tools/equity_audit.py`) is still to run on the rebuilt days.
- **Hand-written sample.** All 300 records on March 3 are found again with their figures unchanged (`tools/remap_overrides.py`, `HELP_GAPS` alone against the published day).
- **Money.** Every household reconciles on all 19 days.
