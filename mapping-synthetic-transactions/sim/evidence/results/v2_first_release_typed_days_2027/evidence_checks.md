# Evidence checks: the typed-day set

Simulator: The rebuild for the first release: every waiting switch on (decision 5.19). 18 simulated days stand for 2027; each day's weight is the number of 2027 days in its class (`sim/evidence/typed_days.py`). Annual figures are weighted averages per day, or pooled shares. Targets are from `sim/evidence_targets.csv`; ranges and tolerances there are drafts until the evidence report's ids and grades are filled in.

## Targets against the weighted year

| Target | Item | Year (weighted) | Mar 3 | Target | Verdict | Status |
|---|---|---|---|---|---|---|
| T01 | Overdraft fees | 137.8 | 169.0 | 120 to 180 fees per day | in range | firm |
| T02 | New payday loans | 18.3 | 20.0 | 10 to 25 loans per day | in range | firm |
| T03 | Auto title loan payments | 7.7 | 7.0 | 5 to 10 payments per day | in range | firm |
| T04 | Title-loan repossessions | 0.8 | 0.0 | present (> 0) | present | firm |
| T05 | Utility disconnections | 11.8 | 7.0 | 11 to 12 disconnections per day | in range | firm |
| T16 | Utility disconnect notices | 45.9 | 47.0 | 40 to 55 notices per day | in range | firm |
| T06 | Medical care delayed by debt | 2.4 | 1.0 | present (> 0) | present | firm |
| T07 | Unpaid caregiving at home | 3,310 | 3,277 | 2900 to 4360 hours per day | in range | firm |
| T15 | Unpaid caregiving on visits | 2,671 | 2,733 | 1070 to 5160 hours per day | in range | provisional |
| T08 | Aide visits not completed | 7.1% | 7.3% | report only | reported | firm |
| T09 | Scam losses | 2.9% | 2.6% | report only | reported | provisional |
| T10 | Benefits-cliff job | 0.9 | 1.0 | present (> 0) | present | firm |
| T11 | Rural cash share | 18.5% | 17.9% | 19% (within 2 points) | in range | firm |
| T12 | Paid tax preparation | 56.3% | 52.2% | 0.49 to 0.59 share of returns filed | in range | firm |
| T13 | Pawn, check cashing, money orders | 99.6 | 111.0 | report only | reported | firm |
| T14 | Truly absent jobs | 137.4 | 129.0 | present (> 0) | present | firm |
| PE-01 | Help to other households, hands-on plus travel | 0.148 | 0.149 | 0.13 to 0.15 hours per person 15+, weekday | in range | provisional |
| PE-02 | People helping another household | 7.4% | 7.5% | 0.066 to 0.077 share of people 15+, weekday | in range | provisional |
| PE-03 | Hours per helper | 1.99 | 1.99 | 1.8 to 2.2 hours | in range | provisional |
| PE-04 | Organizational volunteering, no travel | 0.106 | 0.107 | 0.09 to 0.12 hours per person 15+, weekday | in range | provisional |
| PE-05 | People volunteering | 5.3% | 5.3% | 0.048 to 0.059 share of people 15+, weekday | in range | provisional |
| PE-06 | Residents 16+ flagged as volunteers this year | 30.6% | 30.6% | 0.28 to 0.31 share of people 16+ | in range | provisional |
| PE-07 | Residents 16+ flagged as neighbor helpers this year | 54.4% | 54.4% | 0.53 to 0.555 share of people 16+ | in range | provisional |
| PE-08 | Eldercare providers whose care crosses households | 79.1% | 79.1% | 0.79 to 0.81 share of providers | in range | provisional |
| PE-09 | Eldercare ties to a non-relative | 23.7% | 23.7% | 0.22 to 0.26 share of added ties | in range | provisional |
| PE-12 | Volunteering by age is U-shaped, weekday | yes | yes | U-shaped (15-19 and 65+ above 0.15 h; 25-34 below 0.07 h) | in range | provisional |
| TR-01 | Card disputes over a charge the person never made | 34.6 | 30.0 | 28 to 38 disputes per day | in range | provisional |
| TR-02 | Scam losses | 10.9 | 9.0 | 9 to 12.5 losses per day | in range | provisional |
| TR-03 | Scam claims not fully repaid | 56.9% | 52.4% | 0.48 to 0.6 share of claims answered | in range | provisional |
| TR-04 | Household thefts, three kinds | 10.3 | 16.0 | 10 to 13.5 thefts per day | in range | provisional |
| TR-05 | Urban theft rate over suburban | 2.20 | 2.84 | 1.6 to 2.2 ratio of rates per household | HIGH | provisional |
| TR-06 | Rural theft rate over suburban | 0.29 | 1.49 | 0.35 to 0.65 ratio of rates per household | LOW | provisional |
| TR-07 | Thefts reported to police | 28.9% | 12.5% | 0.19 to 0.31 share of thefts | in range | provisional |
| TR-08 | Paychecks that came up short | 4.6% | 4.7% | 0.035 to 0.068 share of paychecks | in range | provisional |
| TR-09 | Short pay for each week a check covers | 109.7 | 108.9 | 95 to 125 dollars per week | in range | provisional |
| TR-10 | Card disputes not fully made whole | 15.4% | 8.5% | 0.09 to 0.19 share of disputes answered | in range | provisional |
| CG-01 | Rides to health care with a named driver | 95.0% | 94.0% | 0.85 to 1 share of riders from homes with no car | in range | provisional |
| CG-02 | Appointments missed for lack of a ride | 13.2 | 10.0 | 11 to 19 records per weekday | in range | provisional |
| CG-03 | Missed appointments, no car against a car | 3.30 | 2.36 | 2.4 to 4.2 ratio of rates | in range | provisional |
| CG-04 | Volunteers for each free tax return | 0.32 | 0.34 | 0.25 to 0.45 volunteers per return | in range | provisional |
| CG-05 | Home-delivered meals on a day with no volunteers | 0.0 | 0.0 | 0 to 0 meals per day | in range | provisional |
| CG-06 | Savings circles, paid in against paid out | 0.0 | 0.0 | 0 to 0 dollars per day | in range | provisional |
| CG-07 | Mutual aid exchanges | 75.2 | 69.0 | 50 to 100 exchanges per day | in range | provisional |

## Help between households

Help to other households counts caregiving visits, help to relatives and help between friends and neighbors (hands-on time plus travel); volunteering counts hands-on time only. Weekday means the typed weekdays (not weekends or holidays). The 7-day year weights every typed day, and should land in the ATUS 7-day ranges (help 0.14-0.16 h, volunteering 0.11-0.12 h) if the day-type factors are right.

| Figure | Weekday | 7-day year | Mar 3 | Design |
|---|---|---|---|---|
| Help, hours per person 15+ | 0.148 | 0.157 | 0.149 | 0.142 weekday, 0.14-0.16 over 7 days |
| Help, share of people 15+ | 7.44% | 7.79% | 7.45% | 7.15% weekday |
| Help, hours per helper | 1.99 | 2.02 | 1.99 | 1.99 |
| Volunteering, hours per person 15+ | 0.106 | 0.121 | 0.107 | 0.108 weekday, 0.11-0.12 over 7 days |
| Volunteering, share of people 15+ | 5.31% | 5.97% | 5.28% | 5.34% weekday |
| Volunteering, hours per volunteer | 2.00 | 2.02 | 2.02 | 2.03 |

- help records a day (weekday): 8,859; answering another record (counterpart): 588
- replacement value of the hands-on help and volunteering time, weekday (an estimate at $36.14 an hour, E106): $604,605
- the same at task wages where the task is clear (OEWS May 2025 medians, E184: childcare $16.82, rides $17.93, eldercare $17.21; other help and volunteering $36.14): $482,659

## Each day

| Date | Class | Weather | Weight | overdraft fees | payday loans new | title loans new | utility shutoff notices | utility disconnections | caregiving hours home | aide visits missed | scam losses | paid tax prep | free tax prep | records |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027-03-03 | Mar 3 baseline (not weighted) | ordinary | 0.0 | 169 | 20 | 4 | 47 | 7 | 3,277.1 | 53 | 9 | 206 | 54 | 212,795 |
| 2027-07-05 | holiday_major | ordinary | 7.0 | 148 | 0 | 0 | 49 | 9 | 3,337.1 | 40 | 10 | 0 | 0 | 131,280 |
| 2027-10-11 | holiday_minor | ordinary | 5.0 | 154 | 16 | 2 | 40 | 12 | 3,275.1 | 42 | 13 | 0 | 0 | 167,704 |
| 2027-10-09 | saturday | ordinary | 52.0 | 127 | 27 | 1 | 41 | 15 | 3,346.2 | 0 | 15 | 0 | 0 | 139,834 |
| 2027-10-10 | sunday | ordinary | 52.0 | 139 | 0 | 0 | 46 | 12 | 3,393.6 | 0 | 10 | 0 | 0 | 149,982 |
| 2027-03-02 | eitc_wave | ordinary | 6.0 | 125 | 27 | 2 | 47 | 14 | 3,168.3 | 42 | 8 | 210 | 43 | 187,959 |
| 2027-09-01 | ssi_first | ordinary | 11.0 | 233 | 20 | 0 | 46 | 12 | 3,310.9 | 50 | 9 | 0 | 0 | 251,434 |
| 2027-11-03 | ss_third | ordinary | 9.0 | 161 | 21 | 1 | 49 | 13 | 3,279.9 | 59 | 10 | 0 | 0 | 209,894 |
| 2027-10-13 | ss_wednesday | ordinary | 12.0 | 115 | 13 | 1 | 42 | 9 | 3,244.5 | 60 | 9 | 0 | 0 | 210,941 |
| 2027-10-20 | ss_wednesday | ordinary | 12.0 | 140 | 18 | 0 | 45 | 7 | 3,274.1 | 52 | 12 | 0 | 0 | 216,623 |
| 2027-10-27 | ss_wednesday | ordinary | 12.0 | 154 | 16 | 4 | 56 | 14 | 3,256.5 | 46 | 10 | 0 | 0 | 209,093 |
| 2027-10-08 | friday | ordinary | 20.0 | 120 | 23 | 1 | 37 | 7 | 3,304.7 | 42 | 10 | 0 | 0 | 259,043 |
| 2027-10-15 | friday | ordinary | 20.0 | 158 | 21 | 3 | 48 | 15 | 3,407.8 | 36 | 17 | 0 | 0 | 283,310 |
| 2027-03-16 | tax_season_weekday | ordinary | 34.0 | 110 | 19 | 2 | 45 | 13 | 3,240.4 | 51 | 6 | 269 | 53 | 192,772 |
| 2027-10-05 | weekday_early | ordinary | 31.8 | 165 | 24 | 1 | 73 | 8 | 3,331.9 | 57 | 8 | 0 | 0 | 194,421 |
| 2027-10-14 | weekday_mid | ordinary | 32.8 | 137 | 15 | 2 | 37 | 8 | 3,265.3 | 39 | 9 | 0 | 0 | 198,436 |
| 2027-10-26 | weekday_late | ordinary | 38.8 | 116 | 27 | 2 | 38 | 16 | 3,267.8 | 50 | 15 | 0 | 0 | 182,677 |
| 2027-01-19 | storm | storm | 1.4 | 104 | 20 | 4 | 45 | 13 | 3,323.8 | 118 | 11 | 0 | 0 | 147,752 |
| 2027-07-22 | heat | heat | 8.3 | 158 | 23 | 1 | 52 | 8 | 3,261.8 | 53 | 5 | 0 | 0 | 155,271 |

## Supporting figures (weighted year, per day)

- overdraft fee dollars: 3,854
- payday rollovers: 9.0
- payday repayments: 29.7
- title loans new: 1.3
- utility shutoff notices: 45.9
- utility reconnections: 12.0
- medical payment plans: 113.4
- caregiving hours visits: 2,671
- caregiving zero dollar records: 6,172
- aide visits: 489.8
- aide misses with linked record: 19.5
- scam attempts: 371.9
- scam loss dollars: 16,512
- benefits cliff tagged: 7.3
- pawn: 25.6
- check cashing: 44.4
- money orders: 29.6
- absent car disabled by lender: 1.5
- absent direct express failure: 8.4
- absent called in on day off: 52.9
- absent snap interview call: 6.8
- absent h2a households: 67.8
- largest single scam loss on any typed day: $24,564

## Limits

- Each day is simulated from the same opening balances; nothing carries between days (option A). Chains such as notice to shutoff, and the concentration of overdraft fees, need the month run (option B).
- Most classes are represented by October days. Heating-season (Nov-Mar) and cooling-season (Jun-Sep) effects are only in the days that fall in those months.
- Storm (1.36) and heat (8.27) weekdays a year are 2015-2025 averages for Medianville's counties (`sources/derived/weather_days.csv`); afternoon thunderstorms are not modeled.
- Wages are boosted on purpose: every worker is paid 1.23 times the national pay for their occupation (about 14% above real 2027 pay) to make up for Medianville's smaller households. Household money is closer to right this way; pay for a single job is not. Kept for v2, dropped in v3 (see WAGE_SCALE in `sim/medianville_sim/config.py`).
