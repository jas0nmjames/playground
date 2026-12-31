# Evidence checks: the typed-day set

Simulator: a trial with `MONEY_FITS` on (not the published days). 18 simulated days stand for 2027; each day's weight is the number of 2027 days in its class (`sim/evidence/typed_days.py`). Annual figures are weighted averages per day, or pooled shares. Targets are from `sim/evidence_targets.csv`; ranges and tolerances there are drafts until the evidence report's ids and grades are filled in.

## Targets against the weighted year

| Target | Item | Year (weighted) | Mar 3 | Target | Verdict | Status |
|---|---|---|---|---|---|---|
| T01 | Overdraft fees | 161.7 | 165.0 | 120 to 180 fees per day | in range | firm |
| T02 | New payday loans | 20.9 | 18.0 | 10 to 25 loans per day | in range | firm |
| T03 | Auto title loan payments | 8.0 | 9.0 | 5 to 10 payments per day | in range | firm |
| T04 | Title-loan repossessions | 0.2 | 0.0 | present (> 0) | present | firm |
| T05 | Utility disconnections | 12.4 | 10.0 | 11 to 12 disconnections per day | in range | firm |
| T16 | Utility disconnect notices | 46.1 | 33.0 | 40 to 55 notices per day | in range | firm |
| T06 | Medical care delayed by debt | 2.6 | 4.0 | present (> 0) | present | firm |
| T07 | Unpaid caregiving at home | 3,395 | 3,342 | 2900 to 4360 hours per day | in range | firm |
| T15 | Unpaid caregiving on visits | 2,607 | 2,492 | 1070 to 5160 hours per day | in range | provisional |
| T08 | Aide visits not completed | 8.0% | 7.9% | report only | reported | firm |
| T09 | Scam losses | 2.9% | 2.1% | report only | reported | provisional |
| T10 | Benefits-cliff job | 0.3 | 0.0 | present (> 0) | present | firm |
| T11 | Rural cash share | 17.9% | 16.5% | 19% (within 2 points) | in range | firm |
| T12 | Paid tax preparation | 55.6% | 54.1% | 0.49 to 0.59 share of returns filed | in range | firm |
| T13 | Pawn, check cashing, money orders | 124.8 | 113.0 | report only | reported | firm |
| T14 | Truly absent jobs | 134.4 | 143.0 | present (> 0) | present | firm |
| PE-01 | Help to other households, hands-on plus travel | 0.142 | 0.142 | 0.13 to 0.15 hours per person 15+, weekday | in range | provisional |
| PE-02 | People helping another household | 7.3% | 7.3% | 0.066 to 0.077 share of people 15+, weekday | in range | provisional |
| PE-03 | Hours per helper | 1.95 | 1.94 | 1.8 to 2.2 hours | in range | provisional |
| PE-04 | Organizational volunteering, no travel | 0.104 | 0.104 | 0.09 to 0.12 hours per person 15+, weekday | in range | provisional |
| PE-05 | People volunteering | 5.2% | 5.1% | 0.048 to 0.059 share of people 15+, weekday | in range | provisional |
| PE-06 | Residents 16+ flagged as volunteers this year | 30.7% | 30.7% | 0.28 to 0.31 share of people 16+ | in range | provisional |
| PE-07 | Residents 16+ flagged as neighbor helpers this year | 54.3% | 54.3% | 0.53 to 0.555 share of people 16+ | in range | provisional |
| PE-08 | Eldercare providers whose care crosses households | 80.1% | 80.1% | 0.79 to 0.81 share of providers | in range | provisional |
| PE-09 | Eldercare ties to a non-relative | 23.0% | 23.1% | 0.22 to 0.26 share of added ties | in range | provisional |
| PE-12 | Volunteering by age is U-shaped, weekday | yes | yes | U-shaped (15-19 and 65+ above 0.15 h; 25-34 below 0.07 h) | in range | provisional |
| TR-01 | Card disputes over a charge the person never made | 36.3 | 32.0 | 28 to 38 disputes per day | in range | provisional |
| TR-02 | Scam losses | 11.3 | 8.0 | 9 to 12.5 losses per day | in range | provisional |
| TR-03 | Scam claims not fully repaid | 61.8% | 41.2% | 0.48 to 0.6 share of claims answered | HIGH | provisional |
| TR-04 | Household thefts, three kinds | 12.7 | 11.0 | 10 to 13.5 thefts per day | in range | provisional |
| TR-05 | Urban theft rate over suburban | 1.89 | 0.59 | 1.6 to 2.2 ratio of rates per household | in range | provisional |
| TR-06 | Rural theft rate over suburban | 0.43 | 0.00 | 0.35 to 0.65 ratio of rates per household | in range | provisional |
| TR-07 | Thefts reported to police | 25.0% | 36.4% | 0.19 to 0.31 share of thefts | in range | provisional |
| TR-08 | Paychecks that came up short | 4.5% | 4.9% | 0.035 to 0.068 share of paychecks | in range | provisional |
| TR-09 | Short pay for each week a check covers | 102.1 | 101.3 | 95 to 125 dollars per week | in range | provisional |
| TR-10 | Card disputes not fully made whole | 16.2% | 10.9% | 0.09 to 0.19 share of disputes answered | in range | provisional |
| CG-01 | Rides to health care with a named driver | 94.0% | 94.0% | 0.85 to 1 share of riders from homes with no car | in range | provisional |
| CG-02 | Appointments missed for lack of a ride | 15.4 | 10.0 | 11 to 19 records per weekday | in range | provisional |
| CG-03 | Missed appointments, no car against a car | 4.01 | 3.99 | 2.4 to 4.2 ratio of rates | in range | provisional |
| CG-04 | Volunteers for each free tax return | 0.32 | 0.33 | 0.25 to 0.45 volunteers per return | in range | provisional |
| CG-05 | Home-delivered meals on a day with no volunteers | 0.0 | 0.0 | 0 to 0 meals per day | in range | provisional |
| CG-06 | Savings circles, paid in against paid out | 0.0 | 0.0 | 0 to 0 dollars per day | in range | provisional |
| CG-07 | Mutual aid exchanges | 84.1 | 82.0 | 50 to 100 exchanges per day | in range | provisional |
| LT-01 | Lottery tickets, spending per resident | 0.84 | 0.83 | 0.76 to 0.92 dollars per resident a day | in range | fitted |
| LT-02 | Lottery prizes paid in stores, share of ticket spending | 50.0% | 54.4% | none | reported | estimate |

## Help between households

Help to other households counts caregiving visits, help to relatives and help between friends and neighbors (hands-on time plus travel); volunteering counts hands-on time only. Weekday means the typed weekdays (not weekends or holidays). The 7-day year weights every typed day, and should land in the ATUS 7-day ranges (help 0.14-0.16 h, volunteering 0.11-0.12 h) if the day-type factors are right.

| Figure | Weekday | 7-day year | Mar 3 | Design |
|---|---|---|---|---|
| Help, hours per person 15+ | 0.142 | 0.152 | 0.142 | 0.142 weekday, 0.14-0.16 over 7 days |
| Help, share of people 15+ | 7.28% | 7.67% | 7.30% | 7.15% weekday |
| Help, hours per helper | 1.95 | 1.98 | 1.94 | 1.99 |
| Volunteering, hours per person 15+ | 0.104 | 0.119 | 0.104 | 0.108 weekday, 0.11-0.12 over 7 days |
| Volunteering, share of people 15+ | 5.18% | 5.87% | 5.15% | 5.34% weekday |
| Volunteering, hours per volunteer | 2.01 | 2.03 | 2.03 | 2.03 |

- help records a day (weekday): 9,276; answering another record (counterpart): 633
- replacement value of the hands-on help and volunteering time, weekday (an estimate at $36.14 an hour, E106): $621,749
- the same at task wages where the task is clear (OEWS May 2025 medians, E184: childcare $16.82, rides $17.93, eldercare $17.21; other help and volunteering $36.14): $497,570

## Each day

| Date | Class | Weather | Weight | overdraft fees | payday loans new | title loans new | utility shutoff notices | utility disconnections | caregiving hours home | aide visits missed | scam losses | paid tax prep | free tax prep | records |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027-03-03 | Mar 3 baseline (not weighted) | ordinary | 0.0 | 165 | 18 | 5 | 33 | 10 | 3,341.9 | 60 | 8 | 217 | 52 | 220,167 |
| 2027-07-05 | holiday_major | ordinary | 7.0 | 151 | 0 | 0 | 60 | 16 | 3,360.3 | 60 | 10 | 0 | 0 | 136,858 |
| 2027-10-11 | holiday_minor | ordinary | 5.0 | 130 | 28 | 0 | 37 | 8 | 3,368.4 | 69 | 7 | 0 | 0 | 173,683 |
| 2027-10-09 | saturday | ordinary | 52.0 | 145 | 30 | 3 | 53 | 15 | 3,465.2 | 0 | 9 | 0 | 0 | 145,656 |
| 2027-10-10 | sunday | ordinary | 52.0 | 185 | 0 | 0 | 47 | 11 | 3,376.7 | 0 | 17 | 0 | 0 | 156,723 |
| 2027-03-02 | eitc_wave | ordinary | 6.0 | 155 | 23 | 4 | 38 | 6 | 3,350.8 | 63 | 12 | 220 | 38 | 194,569 |
| 2027-09-01 | ssi_first | ordinary | 11.0 | 262 | 28 | 4 | 42 | 14 | 3,366.3 | 52 | 12 | 0 | 0 | 259,630 |
| 2027-11-03 | ss_third | ordinary | 9.0 | 165 | 31 | 2 | 40 | 13 | 3,414.9 | 63 | 7 | 0 | 0 | 216,172 |
| 2027-10-13 | ss_wednesday | ordinary | 12.0 | 143 | 25 | 0 | 49 | 18 | 3,336.8 | 56 | 14 | 0 | 0 | 218,559 |
| 2027-10-20 | ss_wednesday | ordinary | 12.0 | 174 | 16 | 0 | 45 | 9 | 3,458.6 | 63 | 9 | 0 | 0 | 223,936 |
| 2027-10-27 | ss_wednesday | ordinary | 12.0 | 148 | 21 | 2 | 46 | 8 | 3,364.6 | 73 | 6 | 0 | 0 | 217,373 |
| 2027-10-08 | friday | ordinary | 20.0 | 138 | 16 | 4 | 38 | 15 | 3,400.3 | 63 | 8 | 0 | 0 | 267,642 |
| 2027-10-15 | friday | ordinary | 20.0 | 184 | 29 | 1 | 43 | 16 | 3,276.7 | 61 | 21 | 0 | 0 | 294,653 |
| 2027-03-16 | tax_season_weekday | ordinary | 34.0 | 145 | 20 | 0 | 58 | 7 | 3,419.2 | 61 | 7 | 207 | 38 | 198,386 |
| 2027-10-05 | weekday_early | ordinary | 31.8 | 171 | 22 | 4 | 39 | 9 | 3,441.5 | 50 | 11 | 0 | 0 | 200,399 |
| 2027-10-14 | weekday_mid | ordinary | 32.8 | 159 | 28 | 3 | 48 | 11 | 3,323.8 | 60 | 8 | 0 | 0 | 206,580 |
| 2027-10-26 | weekday_late | ordinary | 38.8 | 155 | 25 | 1 | 37 | 18 | 3,413.4 | 68 | 13 | 0 | 0 | 189,145 |
| 2027-01-19 | storm | storm | 1.4 | 144 | 28 | 4 | 35 | 11 | 3,427.9 | 125 | 5 | 0 | 0 | 153,038 |
| 2027-07-22 | heat | heat | 8.3 | 126 | 32 | 7 | 48 | 11 | 3,363.1 | 64 | 12 | 0 | 0 | 162,409 |

## Supporting figures (weighted year, per day)

- overdraft fee dollars: 4,557
- payday rollovers: 13.2
- payday repayments: 26.3
- title loans new: 1.9
- utility shutoff notices: 46.1
- utility reconnections: 12.7
- medical payment plans: 116.9
- caregiving hours visits: 2,607
- caregiving zero dollar records: 6,224
- aide visits: 548.7
- aide misses with linked record: 23.0
- scam attempts: 388.3
- scam loss dollars: 25,991
- benefits cliff tagged: 7.2
- pawn: 30.2
- check cashing: 62.4
- money orders: 32.2
- absent car disabled by lender: 1.1
- absent direct express failure: 8.2
- absent called in on day off: 51.6
- absent snap interview call: 5.5
- absent h2a households: 68.0
- largest single scam loss on any typed day: $27,087

## Limits

- Each day is simulated from the same opening balances; nothing carries between days (option A). Chains such as notice to shutoff, and the concentration of overdraft fees, need the month run (option B).
- Most classes are represented by October days. Heating-season (Nov-Mar) and cooling-season (Jun-Sep) effects are only in the days that fall in those months.
- Storm (1.36) and heat (8.27) weekdays a year are 2015-2025 averages for Medianville's counties (`sources/derived/weather_days.csv`); afternoon thunderstorms are not modeled.
- Wages follow national pay by occupation, carried to 2027 by wage growth alone (simulator v3).
