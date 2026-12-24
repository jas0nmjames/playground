# Trial: the trust records on the typed days

December 24, 2026. 18 typed days plus March 3, full city, with the next run's switches (`NEXT_RUN`) and `TRUST` on. Design and targets: [medianville-trust-design.md](../../../../reference/medianville-trust-design.md). A trial only: the published days are unchanged and `TRUST` stays off.

**Result: 8 of 10 targets in range. The two misses are the place ratios, which rest on 188 thefts, 6 of them rural.**

| Target | Measured | Range | |
|---|---|---|---|
| TR-01 Fraud disputes a day | 34.6 | 28 to 38 | in range |
| TR-02 Scam losses a day | 10.9 | 9 to 12.5 | in range |
| TR-03 Scam claims not fully repaid | 56.9% | 48 to 60% | in range |
| TR-04 Household thefts a day | 10.3 | 10 to 13.5 | in range |
| TR-05 Urban theft rate over suburban | 2.20 | 1.6 to 2.2 | just over |
| TR-06 Rural theft rate over suburban | 0.29 | 0.35 to 0.65 | under |
| TR-07 Thefts reported to police | 28.9% | 19 to 31% | in range |
| TR-08 Paychecks that came up short | 4.6% | 3.5 to 6.8% | in range |
| TR-09 Short pay for each week | $110 | $95 to $125 | in range |
| TR-10 Disputes not fully made whole | 15.4% | 9 to 19% | in range |

- **The place ratios.** With so few thefts, a miss this size is ordinary chance. Drawn 200,000 times, the same code gives the survey's ratios within 5% for urban and 8% for rural (`sim/tests/test_trust.py`). The seed was not changed to make them land.
- **Changed after a first pass.** Scam claims came out at 66% not repaid, because the survey's shares by payment method average higher than its own total; they are now scaled to the total. The place ratios were first weighted by day class (2.65 and 0.37), which let a few thefts on common days decide them; days now count the same. No stolen-car claim was filed on any of the 19 days, because most cars were found gone in the evening; claims can now be filed at night.
- **Nothing else moved.** Against the same days with `TRUST` off, every other target is the same except T09 (scam losses as a share of attempts), which rises from 0.9% to 2.9% because losses now meet the survey. All households reconcile on all 19 days.
- **Size.** About 50 more records on a weekend day, 300 to 440 on most weekdays and 1,050 to 1,200 on a Friday payday.
