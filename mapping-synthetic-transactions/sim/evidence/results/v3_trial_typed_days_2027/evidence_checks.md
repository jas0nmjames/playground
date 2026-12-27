# Evidence checks: the typed-day set

Simulator: simulator v3 trial. 18 simulated days stand for 2027; each day's weight is the number of 2027 days in its class (`sim/evidence/typed_days.py`). Annual figures are weighted averages per day, or pooled shares. Targets are from `sim/evidence_targets.csv`; ranges and tolerances there are drafts until the evidence report's ids and grades are filled in.

## Targets against the weighted year

| Target | Item | Year (weighted) | Mar 3 | Target | Verdict | Status |
|---|---|---|---|---|---|---|
| T01 | Overdraft fees | 159.6 | 174.0 | 120 to 180 fees per day | in range | firm |
| T02 | New payday loans | 19.8 | 19.0 | 10 to 25 loans per day | in range | firm |
| T03 | Auto title loan payments | 7.3 | 8.0 | 5 to 10 payments per day | in range | firm |
| T04 | Title-loan repossessions | 0.3 | 0.0 | present (> 0) | present | firm |
| T05 | Utility disconnections | 10.7 | 13.0 | 11 to 12 disconnections per day | in range | firm |
| T16 | Utility disconnect notices | 50.1 | 51.0 | 40 to 55 notices per day | in range | firm |
| T06 | Medical care delayed by debt | 2.4 | 3.0 | present (> 0) | present | firm |
| T07 | Unpaid caregiving at home | 3,399 | 3,369 | 2900 to 4360 hours per day | in range | firm |
| T15 | Unpaid caregiving on visits | 2,571 | 2,427 | 1070 to 5160 hours per day | in range | provisional |
| T08 | Aide visits not completed | 7.9% | 7.7% | report only | reported | firm |
| T09 | Scam losses | 2.7% | 2.3% | report only | reported | provisional |
| T10 | Benefits-cliff job | 0.5 | 1.0 | present (> 0) | present | firm |
| T11 | Rural cash share | 18.0% | 16.7% | 19% (within 2 points) | in range | firm |
| T12 | Paid tax preparation | 57.1% | 51.6% | 0.49 to 0.59 share of returns filed | in range | firm |
| T13 | Pawn, check cashing, money orders | 117.5 | 122.0 | report only | reported | firm |
| T14 | Truly absent jobs | 133.6 | 114.0 | present (> 0) | present | firm |
| PE-01 | Help to other households, hands-on plus travel | 0.142 | 0.140 | 0.13 to 0.15 hours per person 15+, weekday | in range | provisional |
| PE-02 | People helping another household | 7.2% | 7.0% | 0.066 to 0.077 share of people 15+, weekday | in range | provisional |
| PE-03 | Hours per helper | 1.97 | 1.99 | 1.8 to 2.2 hours | in range | provisional |
| PE-04 | Organizational volunteering, no travel | 0.106 | 0.107 | 0.09 to 0.12 hours per person 15+, weekday | in range | provisional |
| PE-05 | People volunteering | 5.2% | 5.2% | 0.048 to 0.059 share of people 15+, weekday | in range | provisional |
| PE-06 | Residents 16+ flagged as volunteers this year | 30.7% | 30.7% | 0.28 to 0.31 share of people 16+ | in range | provisional |
| PE-07 | Residents 16+ flagged as neighbor helpers this year | 54.3% | 54.3% | 0.53 to 0.555 share of people 16+ | in range | provisional |
| PE-08 | Eldercare providers whose care crosses households | 79.4% | 79.4% | 0.79 to 0.81 share of providers | in range | provisional |
| PE-09 | Eldercare ties to a non-relative | 23.9% | 23.9% | 0.22 to 0.26 share of added ties | in range | provisional |
| PE-12 | Volunteering by age is U-shaped, weekday | yes | yes | U-shaped (15-19 and 65+ above 0.15 h; 25-34 below 0.07 h) | in range | provisional |
| TR-01 | Card disputes over a charge the person never made | 37.5 | 31.0 | 28 to 38 disputes per day | in range | provisional |
| TR-02 | Scam losses | 10.5 | 9.0 | 9 to 12.5 losses per day | in range | provisional |
| TR-03 | Scam claims not fully repaid | 57.4% | 58.3% | 0.48 to 0.6 share of claims answered | in range | provisional |
| TR-04 | Household thefts, three kinds | 12.8 | 12.0 | 10 to 13.5 thefts per day | in range | provisional |
| TR-05 | Urban theft rate over suburban | 1.34 | 1.13 | 1.6 to 2.2 ratio of rates per household | LOW | provisional |
| TR-06 | Rural theft rate over suburban | 0.38 | 0.00 | 0.35 to 0.65 ratio of rates per household | in range | provisional |
| TR-07 | Thefts reported to police | 21.8% | 25.0% | 0.19 to 0.31 share of thefts | in range | provisional |
| TR-08 | Paychecks that came up short | 4.6% | 4.2% | 0.035 to 0.068 share of paychecks | in range | provisional |
| TR-09 | Short pay for each week a check covers | 104.9 | 113.6 | 95 to 125 dollars per week | in range | provisional |
| TR-10 | Card disputes not fully made whole | 15.3% | 14.8% | 0.09 to 0.19 share of disputes answered | in range | provisional |
| CG-01 | Rides to health care with a named driver | 94.2% | 94.4% | 0.85 to 1 share of riders from homes with no car | in range | provisional |
| CG-02 | Appointments missed for lack of a ride | 14.3 | 17.0 | 11 to 19 records per weekday | in range | provisional |
| CG-03 | Missed appointments, no car against a car | 2.27 | 1.95 | 2.4 to 4.2 ratio of rates | LOW | provisional |
| CG-04 | Volunteers for each free tax return | 0.32 | 0.33 | 0.25 to 0.45 volunteers per return | in range | provisional |
| CG-05 | Home-delivered meals on a day with no volunteers | 0.0 | 0.0 | 0 to 0 meals per day | in range | provisional |
| CG-06 | Savings circles, paid in against paid out | 0.0 | 0.0 | 0 to 0 dollars per day | in range | provisional |
| CG-07 | Mutual aid exchanges | 81.5 | 79.0 | 50 to 100 exchanges per day | in range | provisional |

## Help between households

Help to other households counts caregiving visits, help to relatives and help between friends and neighbors (hands-on time plus travel); volunteering counts hands-on time only. Weekday means the typed weekdays (not weekends or holidays). The 7-day year weights every typed day, and should land in the ATUS 7-day ranges (help 0.14-0.16 h, volunteering 0.11-0.12 h) if the day-type factors are right.

| Figure | Weekday | 7-day year | Mar 3 | Design |
|---|---|---|---|---|
| Help, hours per person 15+ | 0.142 | 0.151 | 0.140 | 0.142 weekday, 0.14-0.16 over 7 days |
| Help, share of people 15+ | 7.20% | 7.58% | 7.05% | 7.15% weekday |
| Help, hours per helper | 1.97 | 1.99 | 1.99 | 1.99 |
| Volunteering, hours per person 15+ | 0.106 | 0.121 | 0.107 | 0.108 weekday, 0.11-0.12 over 7 days |
| Volunteering, share of people 15+ | 5.20% | 5.87% | 5.24% | 5.34% weekday |
| Volunteering, hours per volunteer | 2.04 | 2.06 | 2.04 | 2.03 |

- help records a day (weekday): 9,214; answering another record (counterpart): 607
- replacement value of the hands-on help and volunteering time, weekday (an estimate at $36.14 an hour, E106): $623,958
- the same at task wages where the task is clear (OEWS May 2025 medians, E184: childcare $16.82, rides $17.93, eldercare $17.21; other help and volunteering $36.14): $500,852

## Each day

| Date | Class | Weather | Weight | overdraft fees | payday loans new | title loans new | utility shutoff notices | utility disconnections | caregiving hours home | aide visits missed | scam losses | paid tax prep | free tax prep | records |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027-03-03 | Mar 3 baseline (not weighted) | ordinary | 0.0 | 174 | 19 | 2 | 51 | 13 | 3,368.8 | 48 | 9 | 197 | 50 | 217,640 |
| 2027-07-05 | holiday_major | ordinary | 7.0 | 151 | 0 | 0 | 37 | 9 | 3,314.7 | 51 | 11 | 0 | 0 | 133,658 |
| 2027-10-11 | holiday_minor | ordinary | 5.0 | 136 | 29 | 0 | 53 | 9 | 3,441.5 | 60 | 10 | 0 | 0 | 171,743 |
| 2027-10-09 | saturday | ordinary | 52.0 | 162 | 37 | 4 | 54 | 7 | 3,429.2 | 0 | 12 | 0 | 0 | 142,305 |
| 2027-10-10 | sunday | ordinary | 52.0 | 174 | 0 | 0 | 39 | 12 | 3,437.6 | 0 | 9 | 0 | 0 | 152,260 |
| 2027-03-02 | eitc_wave | ordinary | 6.0 | 155 | 23 | 1 | 36 | 5 | 3,414.0 | 58 | 7 | 218 | 50 | 192,043 |
| 2027-09-01 | ssi_first | ordinary | 11.0 | 246 | 17 | 3 | 51 | 9 | 3,407.9 | 62 | 7 | 0 | 0 | 255,843 |
| 2027-11-03 | ss_third | ordinary | 9.0 | 182 | 24 | 1 | 43 | 8 | 3,380.4 | 68 | 7 | 0 | 0 | 213,819 |
| 2027-10-13 | ss_wednesday | ordinary | 12.0 | 129 | 22 | 0 | 44 | 13 | 3,441.0 | 45 | 13 | 0 | 0 | 214,545 |
| 2027-10-20 | ss_wednesday | ordinary | 12.0 | 148 | 22 | 3 | 45 | 13 | 3,433.3 | 41 | 7 | 0 | 0 | 220,775 |
| 2027-10-27 | ss_wednesday | ordinary | 12.0 | 145 | 21 | 1 | 61 | 16 | 3,458.6 | 53 | 9 | 0 | 0 | 214,782 |
| 2027-10-08 | friday | ordinary | 20.0 | 167 | 20 | 2 | 53 | 8 | 3,433.5 | 46 | 9 | 0 | 0 | 263,891 |
| 2027-10-15 | friday | ordinary | 20.0 | 159 | 22 | 2 | 56 | 8 | 3,393.8 | 49 | 9 | 0 | 0 | 287,812 |
| 2027-03-16 | tax_season_weekday | ordinary | 34.0 | 154 | 21 | 0 | 52 | 13 | 3,370.0 | 51 | 9 | 239 | 36 | 196,557 |
| 2027-10-05 | weekday_early | ordinary | 31.8 | 176 | 23 | 2 | 55 | 12 | 3,341.4 | 54 | 10 | 0 | 0 | 198,238 |
| 2027-10-14 | weekday_mid | ordinary | 32.8 | 157 | 20 | 3 | 51 | 6 | 3,381.5 | 55 | 12 | 0 | 0 | 203,001 |
| 2027-10-26 | weekday_late | ordinary | 38.8 | 127 | 17 | 0 | 52 | 17 | 3,337.7 | 57 | 14 | 0 | 0 | 186,311 |
| 2027-01-19 | storm | storm | 1.4 | 140 | 21 | 2 | 43 | 10 | 3,447.3 | 119 | 7 | 0 | 0 | 150,971 |
| 2027-07-22 | heat | heat | 8.3 | 133 | 24 | 1 | 63 | 11 | 3,443.9 | 52 | 17 | 0 | 0 | 158,574 |

## Supporting figures (weighted year, per day)

- overdraft fee dollars: 4,434
- payday rollovers: 12.6
- payday repayments: 29.3
- title loans new: 1.5
- utility shutoff notices: 50.1
- utility reconnections: 11.0
- medical payment plans: 115.0
- caregiving hours visits: 2,571
- caregiving zero dollar records: 6,252
- aide visits: 480.2
- aide misses with linked record: 19.9
- scam attempts: 385.6
- scam loss dollars: 34,046
- benefits cliff tagged: 9.1
- pawn: 27.4
- check cashing: 58.3
- money orders: 31.7
- absent car disabled by lender: 1.2
- absent direct express failure: 7.8
- absent called in on day off: 49.0
- absent snap interview call: 6.0
- absent h2a households: 69.6
- largest single scam loss on any typed day: $105,567

## Limits

- Each day is simulated from the same opening balances; nothing carries between days (option A). Chains such as notice to shutoff, and the concentration of overdraft fees, need the month run (option B).
- Most classes are represented by October days. Heating-season (Nov-Mar) and cooling-season (Jun-Sep) effects are only in the days that fall in those months.
- Storm (1.36) and heat (8.27) weekdays a year are 2015-2025 averages for Medianville's counties (`sources/derived/weather_days.csv`); afternoon thunderstorms are not modeled.
- Wages follow national pay by occupation, carried to 2027 by wage growth alone (simulator v3).
