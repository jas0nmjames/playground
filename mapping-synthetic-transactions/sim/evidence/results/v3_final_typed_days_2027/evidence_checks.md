# Evidence checks: the typed-day set

Simulator: the final rebuild (simulator v3), a59055ec (596fdc66 changes only text). 18 simulated days stand for 2027; each day's weight is the number of 2027 days in its class (`sim/evidence/typed_days.py`). Annual figures are weighted averages per day, or pooled shares. Targets are from `sim/evidence_targets.csv`; ranges and tolerances there are drafts until the evidence report's ids and grades are filled in.

## Targets against the weighted year

| Target | Item | Year (weighted) | Mar 3 | Target | Verdict | Status |
|---|---|---|---|---|---|---|
| T01 | Overdraft fees | 147.6 | 177.0 | 120 to 180 fees per day | in range | firm |
| T02 | New payday loans | 18.6 | 18.0 | 10 to 25 loans per day | in range | firm |
| T03 | Auto title loan payments | 7.6 | 9.0 | 5 to 10 payments per day | in range | firm |
| T04 | Title-loan repossessions | 0.4 | 0.0 | present (> 0) | present | firm |
| T05 | Utility disconnections | 14.7 | 7.0 | 11 to 12 disconnections per day | in range | firm |
| T16 | Utility disconnect notices | 48.1 | 49.0 | 40 to 55 notices per day | in range | firm |
| T06 | Medical care delayed by debt | 3.3 | 1.0 | present (> 0) | present | firm |
| T07 | Unpaid caregiving at home | 3,359 | 3,450 | 2900 to 4360 hours per day | in range | firm |
| T15 | Unpaid caregiving on visits | 2,557 | 2,462 | 1070 to 5160 hours per day | in range | provisional |
| T08 | Aide visits not completed | 8.5% | 9.9% | report only | reported | firm |
| T09 | Scam losses | 3.0% | 3.4% | report only | reported | provisional |
| T10 | Benefits-cliff job | 0.4 | 2.0 | present (> 0) | present | firm |
| T11 | Rural cash share | 18.1% | 16.8% | 19% (within 2 points) | in range | firm |
| T12 | Paid tax preparation | 50.2% | 55.9% | 0.49 to 0.59 share of returns filed | in range | firm |
| T13 | Pawn, check cashing, money orders | 115.9 | 113.0 | report only | reported | firm |
| T14 | Truly absent jobs | 132.7 | 127.0 | present (> 0) | present | firm |
| PE-01 | Help to other households, hands-on plus travel | 0.142 | 0.140 | 0.13 to 0.15 hours per person 15+, weekday | in range | provisional |
| PE-02 | People helping another household | 7.2% | 7.2% | 0.066 to 0.077 share of people 15+, weekday | in range | provisional |
| PE-03 | Hours per helper | 1.95 | 1.96 | 1.8 to 2.2 hours | in range | provisional |
| PE-04 | Organizational volunteering, no travel | 0.105 | 0.106 | 0.09 to 0.12 hours per person 15+, weekday | in range | provisional |
| PE-05 | People volunteering | 5.2% | 5.2% | 0.048 to 0.059 share of people 15+, weekday | in range | provisional |
| PE-06 | Residents 16+ flagged as volunteers this year | 30.7% | 30.7% | 0.28 to 0.31 share of people 16+ | in range | provisional |
| PE-07 | Residents 16+ flagged as neighbor helpers this year | 54.3% | 54.3% | 0.53 to 0.555 share of people 16+ | in range | provisional |
| PE-08 | Eldercare providers whose care crosses households | 80.3% | 80.3% | 0.79 to 0.81 share of providers | in range | provisional |
| PE-09 | Eldercare ties to a non-relative | 23.8% | 23.8% | 0.22 to 0.26 share of added ties | in range | provisional |
| PE-12 | Volunteering by age is U-shaped, weekday | yes | yes | U-shaped (15-19 and 65+ above 0.15 h; 25-34 below 0.07 h) | in range | provisional |
| TR-01 | Card disputes over a charge the person never made | 37.0 | 31.0 | 28 to 38 disputes per day | in range | provisional |
| TR-02 | Scam losses | 11.6 | 13.0 | 9 to 12.5 losses per day | in range | provisional |
| TR-03 | Scam claims not fully repaid | 55.2% | 53.8% | 0.48 to 0.6 share of claims answered | in range | provisional |
| TR-04 | Household thefts, three kinds | 11.0 | 14.0 | 10 to 13.5 thefts per day | in range | provisional |
| TR-05 | Urban theft rate over suburban | 1.82 | 1.58 | 1.6 to 2.2 ratio of rates per household | in range | provisional |
| TR-06 | Rural theft rate over suburban | 0.26 | 0.00 | 0.35 to 0.65 ratio of rates per household | LOW | provisional |
| TR-07 | Thefts reported to police | 20.4% | 21.4% | 0.19 to 0.31 share of thefts | in range | provisional |
| TR-08 | Paychecks that came up short | 4.5% | 4.6% | 0.035 to 0.068 share of paychecks | in range | provisional |
| TR-09 | Short pay for each week a check covers | 106.1 | 102.3 | 95 to 125 dollars per week | in range | provisional |
| TR-10 | Card disputes not fully made whole | 14.3% | 10.4% | 0.09 to 0.19 share of disputes answered | in range | provisional |
| CG-01 | Rides to health care with a named driver | 95.2% | 93.6% | 0.85 to 1 share of riders from homes with no car | in range | provisional |
| CG-02 | Appointments missed for lack of a ride | 14.6 | 10.0 | 11 to 19 records per weekday | in range | provisional |
| CG-03 | Missed appointments, no car against a car | 3.33 | 6.35 | 2.4 to 4.2 ratio of rates | in range | provisional |
| CG-04 | Volunteers for each free tax return | 0.33 | 0.32 | 0.25 to 0.45 volunteers per return | in range | provisional |
| CG-05 | Home-delivered meals on a day with no volunteers | 0.0 | 0.0 | 0 to 0 meals per day | in range | provisional |
| CG-06 | Savings circles, paid in against paid out | 0.0 | 0.0 | 0 to 0 dollars per day | in range | provisional |
| CG-07 | Mutual aid exchanges | 82.1 | 103.0 | 50 to 100 exchanges per day | in range | provisional |
| LT-01 | Lottery tickets, spending per resident | 0.84 | 0.83 | 0.76 to 0.92 dollars per resident a day | in range | fitted |
| LT-02 | Lottery prizes paid in stores, share of ticket spending | 49.7% | 49.9% | none | reported | estimate |

## Help between households

Help to other households counts caregiving visits, help to relatives and help between friends and neighbors (hands-on time plus travel); volunteering counts hands-on time only. Weekday means the typed weekdays (not weekends or holidays). The 7-day year weights every typed day, and should land in the ATUS 7-day ranges (help 0.14-0.16 h, volunteering 0.11-0.12 h) if the day-type factors are right.

| Figure | Weekday | 7-day year | Mar 3 | Design |
|---|---|---|---|---|
| Help, hours per person 15+ | 0.142 | 0.151 | 0.140 | 0.142 weekday, 0.14-0.16 over 7 days |
| Help, share of people 15+ | 7.25% | 7.61% | 7.16% | 7.15% weekday |
| Help, hours per helper | 1.95 | 1.98 | 1.96 | 1.99 |
| Volunteering, hours per person 15+ | 0.105 | 0.120 | 0.106 | 0.108 weekday, 0.11-0.12 over 7 days |
| Volunteering, share of people 15+ | 5.20% | 5.91% | 5.18% | 5.34% weekday |
| Volunteering, hours per volunteer | 2.01 | 2.03 | 2.04 | 2.03 |

- help records a day (weekday): 9,285; answering another record (counterpart): 616
- replacement value of the hands-on help and volunteering time, weekday (an estimate at $36.14 an hour, E106): $621,702
- the same at task wages where the task is clear (OEWS May 2025 medians, E184: childcare $16.82, rides $17.93, eldercare $17.21; other help and volunteering $36.14): $498,502

## Each day

| Date | Class | Weather | Weight | overdraft fees | payday loans new | title loans new | utility shutoff notices | utility disconnections | caregiving hours home | aide visits missed | scam losses | paid tax prep | free tax prep | records |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027-03-03 | Mar 3 baseline (not weighted) | ordinary | 0.0 | 177 | 18 | 0 | 49 | 7 | 3,449.7 | 73 | 13 | 226 | 39 | 219,013 |
| 2027-07-05 | holiday_major | ordinary | 7.0 | 132 | 0 | 0 | 43 | 10 | 3,286.9 | 74 | 6 | 0 | 0 | 137,481 |
| 2027-10-11 | holiday_minor | ordinary | 5.0 | 165 | 19 | 0 | 39 | 6 | 3,314.2 | 66 | 14 | 0 | 0 | 173,124 |
| 2027-10-09 | saturday | ordinary | 52.0 | 158 | 28 | 1 | 44 | 16 | 3,388.2 | 0 | 13 | 0 | 0 | 146,166 |
| 2027-10-10 | sunday | ordinary | 52.0 | 155 | 0 | 0 | 49 | 18 | 3,362.3 | 0 | 14 | 0 | 0 | 156,252 |
| 2027-03-02 | eitc_wave | ordinary | 6.0 | 166 | 15 | 3 | 37 | 15 | 3,357.5 | 77 | 11 | 227 | 50 | 195,101 |
| 2027-09-01 | ssi_first | ordinary | 11.0 | 238 | 22 | 2 | 49 | 16 | 3,305.2 | 45 | 13 | 0 | 0 | 258,978 |
| 2027-11-03 | ss_third | ordinary | 9.0 | 180 | 25 | 2 | 54 | 8 | 3,252.0 | 61 | 13 | 0 | 0 | 216,259 |
| 2027-10-13 | ss_wednesday | ordinary | 12.0 | 138 | 29 | 4 | 45 | 16 | 3,387.7 | 56 | 11 | 0 | 0 | 217,112 |
| 2027-10-20 | ss_wednesday | ordinary | 12.0 | 170 | 19 | 4 | 51 | 6 | 3,398.3 | 73 | 10 | 0 | 0 | 222,902 |
| 2027-10-27 | ss_wednesday | ordinary | 12.0 | 156 | 18 | 3 | 45 | 11 | 3,344.7 | 54 | 8 | 0 | 0 | 215,972 |
| 2027-10-08 | friday | ordinary | 20.0 | 150 | 14 | 2 | 50 | 13 | 3,317.2 | 62 | 12 | 0 | 0 | 267,446 |
| 2027-10-15 | friday | ordinary | 20.0 | 145 | 19 | 1 | 44 | 17 | 3,261.6 | 52 | 10 | 0 | 0 | 293,141 |
| 2027-03-16 | tax_season_weekday | ordinary | 34.0 | 117 | 24 | 4 | 57 | 14 | 3,337.4 | 58 | 12 | 185 | 41 | 198,747 |
| 2027-10-05 | weekday_early | ordinary | 31.8 | 139 | 22 | 1 | 49 | 14 | 3,381.9 | 64 | 8 | 0 | 0 | 200,773 |
| 2027-10-14 | weekday_mid | ordinary | 32.8 | 142 | 20 | 3 | 46 | 12 | 3,426.0 | 67 | 10 | 0 | 0 | 206,536 |
| 2027-10-26 | weekday_late | ordinary | 38.8 | 128 | 22 | 1 | 49 | 20 | 3,386.3 | 59 | 13 | 0 | 0 | 188,857 |
| 2027-01-19 | storm | storm | 1.4 | 151 | 22 | 2 | 47 | 13 | 3,377.3 | 104 | 5 | 0 | 0 | 152,769 |
| 2027-07-22 | heat | heat | 8.3 | 112 | 20 | 0 | 55 | 6 | 3,307.8 | 65 | 11 | 0 | 0 | 162,328 |

## Supporting figures (weighted year, per day)

- overdraft fee dollars: 4,173
- payday rollovers: 12.2
- payday repayments: 27.2
- title loans new: 1.7
- utility shutoff notices: 48.1
- utility reconnections: 14.8
- medical payment plans: 122.1
- caregiving hours visits: 2,557
- caregiving zero dollar records: 6,157
- aide visits: 517.9
- aide misses with linked record: 21.1
- scam attempts: 382.1
- scam loss dollars: 17,909
- benefits cliff tagged: 9.1
- pawn: 31.8
- check cashing: 56.3
- money orders: 27.8
- absent car disabled by lender: 1.1
- absent direct express failure: 7.3
- absent called in on day off: 50.3
- absent snap interview call: 6.0
- absent h2a households: 68.0
- largest single scam loss on any typed day: $44,599

## Limits

- Each day is simulated from the same opening balances; nothing carries between days (option A). Chains such as notice to shutoff, and the concentration of overdraft fees, need the month run (option B).
- Most classes are represented by October days. Heating-season (Nov-Mar) and cooling-season (Jun-Sep) effects are only in the days that fall in those months.
- Storm (1.36) and heat (8.27) weekdays a year are 2015-2025 averages for Medianville's counties (`sources/derived/weather_days.csv`); afternoon thunderstorms are not modeled.
- Wages follow national pay by occupation, carried to 2027 by wage growth alone (simulator v3).
