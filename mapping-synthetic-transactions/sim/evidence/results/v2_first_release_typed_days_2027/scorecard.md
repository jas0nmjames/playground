# The rebuild for the first release, on the typed days

December 24, 2026. A second, separate build of all 19 days with the published switches ([decision 5.19](../../../../story/decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)). Every target and figure is in [evidence_checks.md](evidence_checks.md).

- **The build reproduces.** All 19 record counts match the published days.
- **Targets.** 34 of the 36 targets with a range are in range. The two misses are where thefts happen: the urban rate is 2.20 times the suburban one (range 1.6 to 2.2, just over before rounding) and the rural rate 0.29 times (range 0.35 to 0.65). They rest on 188 thefts over the typed days, 6 of them rural, and `sim/tests/test_trust.py` checks that the long-run ratios are right.
- **On March 3 alone** the rural theft rate reads 1.49 times the suburban one, on 16 thefts in the whole city. Don't compare places by theft on a single day.
- **Little room left for more help.** Help between households is 0.148 hours a person on a weekday, against a ceiling of 0.15.
- **Money.** Every household reconciles on all 19 days.
- **Bias check.** No gap by race, district or language opened or closed: see [the equity audit, 5.5](../../../../reference/medianville-equity-audit.md).
