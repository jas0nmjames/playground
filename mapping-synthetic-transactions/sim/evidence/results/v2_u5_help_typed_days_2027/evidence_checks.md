# Evidence checks: the typed-day set

Simulator: v2 + U5 help jobs (branch claude/project-thread-wt0ydn; help adds no table). 18 simulated days stand for 2027; each day's weight is the number of 2027 days in its class (`sim/evidence/typed_days.py`). Annual figures are weighted averages per day, or pooled shares. Targets are from `sim/evidence_targets.csv`; ranges and tolerances there are drafts until the evidence report's ids and grades are filled in.

## Targets against the weighted year

| Target | Item | Year (weighted) | Mar 3 | Target | Verdict | Status |
|---|---|---|---|---|---|---|
| T01 | Overdraft fees | 139.4 | 148.0 | 120 to 180 fees per day | in range | firm |
| T02 | New payday loans | 17.8 | 14.0 | 10 to 25 loans per day | in range | firm |
| T03 | Auto title loan payments | 7.6 | 7.0 | 5 to 10 payments per day | in range | firm |
| T04 | Title-loan repossessions | 1.2 | 1.0 | present (> 0) | present | firm |
| T05 | Utility disconnections | 12.1 | 7.0 | 11 to 12 disconnections per day | in range | firm |
| T16 | Utility disconnect notices | 45.2 | 57.0 | 40 to 55 notices per day | in range | firm |
| T06 | Medical care delayed by debt | 2.7 | 1.0 | present (> 0) | present | firm |
| T07 | Unpaid caregiving at home | 3,297 | 3,357 | 2900 to 4360 hours per day | in range | firm |
| T15 | Unpaid caregiving on visits | 2,669 | 2,676 | 1070 to 5160 hours per day | in range | provisional |
| T08 | Aide visits not completed | 7.0% | 7.3% | report only | reported | firm |
| T09 | Scam losses | 1.0% | 2.4% | report only | reported | provisional |
| T10 | Benefits-cliff job | 0.8 | 1.0 | present (> 0) | present | firm |
| T11 | Rural cash share | 18.5% | 17.2% | 19% (within 2 points) | in range | firm |
| T12 | Paid tax preparation | 50.8% | 55.8% | 0.49 to 0.59 share of returns filed | in range | firm |
| T13 | Pawn, check cashing, money orders | 102.5 | 108.0 | report only | reported | firm |
| T14 | Truly absent jobs | 132.7 | 114.0 | present (> 0) | present | firm |
| PE-01 | Help to other households, hands-on plus travel | 0.141 | 0.142 | 0.13 to 0.15 hours per person 15+, weekday | in range | provisional |
| PE-02 | People helping another household | 7.1% | 7.2% | 0.066 to 0.077 share of people 15+, weekday | in range | provisional |
| PE-03 | Hours per helper | 1.98 | 1.98 | 1.8 to 2.2 hours | in range | provisional |
| PE-04 | Organizational volunteering, no travel | 0.107 | 0.107 | 0.09 to 0.12 hours per person 15+, weekday | in range | provisional |
| PE-05 | People volunteering | 5.3% | 5.3% | 0.048 to 0.059 share of people 15+, weekday | in range | provisional |
| PE-06 | Residents 16+ flagged as volunteers this year | 30.1% | 30.1% | 0.28 to 0.31 share of people 16+ | in range | provisional |
| PE-07 | Residents 16+ flagged as neighbor helpers this year | 53.0% | 53.0% | 0.52 to 0.54 share of people 16+ | in range | provisional |
| PE-08 | Eldercare providers whose care crosses households | 79.1% | 79.1% | 0.79 to 0.81 share of providers | in range | provisional |
| PE-09 | Eldercare ties to a non-relative | 10.2% | 10.2% | 0.09 to 0.13 share of added ties | in range | provisional |
| PE-12 | Volunteering by age is U-shaped, weekday | yes | yes | U-shaped (15-19 and 65+ above 0.15 h; 25-34 below 0.07 h) | in range | provisional |

## Help between households

Help to other households counts caregiving visits, help to relatives and help between friends and neighbors (hands-on time plus travel); volunteering counts hands-on time only. Weekday means the typed weekdays (not weekends or holidays). The 7-day year weights every typed day, and should land in the ATUS 7-day ranges (help 0.14-0.16 h, volunteering 0.11-0.12 h) if the day-type factors are right.

| Figure | Weekday | 7-day year | Mar 3 | Design |
|---|---|---|---|---|
| Help, hours per person 15+ | 0.141 | 0.152 | 0.142 | 0.142 weekday, 0.14-0.16 over 7 days |
| Help, share of people 15+ | 7.13% | 7.54% | 7.16% | 7.15% weekday |
| Help, hours per helper | 1.98 | 2.02 | 1.98 | 1.99 |
| Volunteering, hours per person 15+ | 0.107 | 0.122 | 0.107 | 0.108 weekday, 0.11-0.12 over 7 days |
| Volunteering, share of people 15+ | 5.31% | 5.96% | 5.28% | 5.34% weekday |
| Volunteering, hours per volunteer | 2.02 | 2.04 | 2.03 | 2.03 |

- help records a day (weekday): 8,586; answering another record (counterpart): 349
- replacement value of the hands-on help and volunteering time, weekday (an estimate at $36.14 an hour, E106): $596,164

## Each day

| Date | Class | Weather | Weight | overdraft fees | payday loans new | title loans new | utility shutoff notices | utility disconnections | caregiving hours home | aide visits missed | scam losses | paid tax prep | free tax prep | records |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027-03-03 | Mar 3 baseline (not weighted) | ordinary | 0.0 | 148 | 14 | 5 | 57 | 7 | 3,357.3 | 50 | 9 | 241 | 55 | 211,974 |
| 2027-07-05 | holiday_major | ordinary | 7.0 | 148 | 0 | 0 | 49 | 9 | 3,337.1 | 40 | 2 | 0 | 0 | 131,164 |
| 2027-10-11 | holiday_minor | ordinary | 5.0 | 108 | 22 | 4 | 46 | 8 | 3,279.6 | 40 | 1 | 0 | 0 | 167,342 |
| 2027-10-09 | saturday | ordinary | 52.0 | 127 | 27 | 1 | 41 | 15 | 3,346.2 | 0 | 6 | 0 | 0 | 139,753 |
| 2027-10-10 | sunday | ordinary | 52.0 | 139 | 0 | 0 | 46 | 12 | 3,393.6 | 0 | 6 | 0 | 0 | 150,060 |
| 2027-03-02 | eitc_wave | ordinary | 6.0 | 157 | 23 | 1 | 47 | 11 | 3,246.2 | 43 | 1 | 234 | 45 | 187,580 |
| 2027-09-01 | ssi_first | ordinary | 11.0 | 259 | 23 | 3 | 35 | 9 | 3,325.7 | 43 | 1 | 0 | 0 | 249,416 |
| 2027-11-03 | ss_third | ordinary | 9.0 | 152 | 25 | 1 | 50 | 10 | 3,264.9 | 47 | 3 | 0 | 0 | 209,177 |
| 2027-10-13 | ss_wednesday | ordinary | 12.0 | 112 | 15 | 4 | 41 | 16 | 3,233.8 | 42 | 5 | 0 | 0 | 209,939 |
| 2027-10-20 | ss_wednesday | ordinary | 12.0 | 144 | 17 | 2 | 47 | 9 | 3,218.9 | 47 | 3 | 0 | 0 | 215,224 |
| 2027-10-27 | ss_wednesday | ordinary | 12.0 | 141 | 20 | 0 | 57 | 16 | 3,304.8 | 56 | 3 | 0 | 0 | 208,459 |
| 2027-10-08 | friday | ordinary | 20.0 | 142 | 25 | 3 | 52 | 16 | 3,286.7 | 58 | 4 | 0 | 0 | 257,851 |
| 2027-10-15 | friday | ordinary | 20.0 | 147 | 19 | 1 | 46 | 13 | 3,308.4 | 42 | 6 | 0 | 0 | 281,949 |
| 2027-03-16 | tax_season_weekday | ordinary | 34.0 | 122 | 14 | 2 | 43 | 7 | 3,193.4 | 48 | 2 | 223 | 64 | 191,562 |
| 2027-10-05 | weekday_early | ordinary | 31.8 | 153 | 24 | 0 | 50 | 6 | 3,305.9 | 60 | 3 | 0 | 0 | 194,318 |
| 2027-10-14 | weekday_mid | ordinary | 32.8 | 128 | 13 | 2 | 49 | 12 | 3,236.3 | 47 | 2 | 0 | 0 | 197,673 |
| 2027-10-26 | weekday_late | ordinary | 38.8 | 135 | 25 | 1 | 37 | 17 | 3,285.1 | 40 | 3 | 0 | 0 | 181,792 |
| 2027-01-19 | storm | storm | 1.4 | 104 | 20 | 4 | 45 | 13 | 3,323.8 | 118 | 1 | 0 | 0 | 147,087 |
| 2027-07-22 | heat | heat | 8.3 | 142 | 23 | 1 | 52 | 8 | 3,261.8 | 50 | 0 | 0 | 0 | 154,441 |

## Supporting figures (weighted year, per day)

- overdraft fee dollars: 3,909
- payday rollovers: 9.7
- payday repayments: 27.6
- title loans new: 1.3
- utility shutoff notices: 45.2
- utility reconnections: 12.2
- medical payment plans: 113.1
- caregiving hours visits: 2,669
- caregiving zero dollar records: 6,163
- aide visits: 489.2
- aide misses with linked record: 19.6
- scam attempts: 367.2
- scam loss dollars: 10,114
- benefits cliff tagged: 6.8
- pawn: 26.8
- check cashing: 45.8
- money orders: 29.9
- absent car disabled by lender: 1.5
- absent direct express failure: 2.4
- absent called in on day off: 53.2
- absent snap interview call: 7.7
- absent h2a households: 67.8
- largest single scam loss on any typed day: $22,844

## Limits

- Each day is simulated from the same opening balances; nothing carries between days (option A). Chains such as notice to shutoff, and the concentration of overdraft fees, need the month run (option B).
- Most classes are represented by October days. Heating-season (Nov-Mar) and cooling-season (Jun-Sep) effects are only in the days that fall in those months.
- Storm (1.36) and heat (8.27) weekdays a year are 2015-2025 averages for Medianville's counties (`sources/derived/weather_days.csv`); afternoon thunderstorms are not modeled.
- Wages are boosted on purpose: every worker is paid 1.23 times the national pay for their occupation (about 14% above real 2027 pay) to make up for Medianville's smaller households. Household money is closer to right this way; pay for a single job is not. Kept for v2, dropped in v3 (see WAGE_SCALE in `sim/medianville_sim/config.py`).
