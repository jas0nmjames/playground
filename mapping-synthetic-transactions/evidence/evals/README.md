# Evals of the final city

Four checks of the city as published, run December 28, 2026, on the 19 rebuilt days. The scorecard (`sim/evidence/checks.py`) compares the city with figures the simulator was adjusted to meet. These ask what that can't: whether each life is possible, whether the city matches figures it was never fitted to, whether the writing holds up, and whether an agent can answer from the data. The pass marks were proposed by Claude and set before the results; they are not published standards. The eight figures and the 20 questions were agreed by Jason on December 27.

| Check | Mark | Result | |
|---|---|---|---|
| 1. Is each life possible? | Nine marks, met on all 19 days | Six of nine | **Missed** |
| 2. Does the city match figures it was never fitted to? | Six of eight within 15%, none off by more than half | Five of eight, none off by more than half | **Missed** |
| 3. Does the writing hold up to a fresh reader? | 95% plausible; no text contradicts its record; no stereotype left unresolved; each group within 5 points of its share | 425 of 440 plausible (97%) and shares within 5 points; 35 texts contradicted their record | **Missed** |
| 4. Can an AI agent answer from the data? | 14 of 16, and four of four declined | 15 of 16, and four of four | Passed |

Nothing in the simulator was changed to improve check 2, and nothing should be: a figure it was fitted to stops being evidence.

## 1. Is each life possible?

`python3 tools/life_check.py` reads all 19 days.

| Day | age spikes | no parent figure | blank place | below zero | car, home has none | bought while closed | two places at once | SSI over $60k | longest round trip |
|---|---|---|---|---|---|---|---|---|---|
| *Mark* | 0 | 0 | 0 | 0 | 0 | 0 | 160 | 70 | read the longest |
| 2027-01-19 | 0 | 0 | 0 | 0 | 0 | 5 **miss** | 75 | 113 **miss** | 82.1 mi |
| 2027-03-02 | 0 | 0 | 0 | 0 | 0 | 7 **miss** | 142 | 113 **miss** | 83.1 mi |
| 2027-03-03 | 0 | 0 | 0 | 0 | 0 | 16 **miss** | 142 | 113 **miss** | 81.9 mi |
| 2027-03-16 | 0 | 0 | 0 | 0 | 0 | 7 **miss** | 129 | 113 **miss** | 82.6 mi |
| 2027-07-05 | 0 | 0 | 0 | 0 | 0 | 7 **miss** | 81 | 113 **miss** | 81.8 mi |
| 2027-07-22 | 0 | 0 | 0 | 0 | 0 | 14 **miss** | 90 | 113 **miss** | 84.4 mi |
| 2027-09-01 | 0 | 0 | 0 | 0 | 0 | 9 **miss** | 151 | 113 **miss** | 81.6 mi |
| 2027-10-05 | 0 | 0 | 0 | 0 | 0 | 15 **miss** | 135 | 113 **miss** | 81.0 mi |
| 2027-10-08 | 0 | 0 | 0 | 0 | 0 | 14 **miss** | 145 | 113 **miss** | 84.4 mi |
| 2027-10-09 | 0 | 0 | 0 | 0 | 0 | 11 **miss** | 78 | 113 **miss** | 83.5 mi |
| 2027-10-10 | 0 | 0 | 0 | 0 | 0 | 5 **miss** | 93 | 113 **miss** | 82.1 mi |
| 2027-10-11 | 0 | 0 | 0 | 0 | 0 | 9 **miss** | 115 | 113 **miss** | 82.0 mi |
| 2027-10-13 | 0 | 0 | 0 | 0 | 0 | 17 **miss** | 171 **miss** | 113 **miss** | 84.4 mi |
| 2027-10-14 | 0 | 0 | 0 | 0 | 0 | 20 **miss** | 126 | 113 **miss** | 83.7 mi |
| 2027-10-15 | 0 | 0 | 0 | 0 | 0 | 9 **miss** | 141 | 113 **miss** | 82.9 mi |
| 2027-10-20 | 0 | 0 | 0 | 0 | 0 | 10 **miss** | 132 | 113 **miss** | 85.6 mi |
| 2027-10-26 | 0 | 0 | 0 | 0 | 0 | 7 **miss** | 128 | 113 **miss** | 82.8 mi |
| 2027-10-27 | 0 | 0 | 0 | 0 | 0 | 11 **miss** | 133 | 113 **miss** | 83.7 mi |
| 2027-11-03 | 0 | 0 | 0 | 0 | 0 | 12 **miss** | 149 | 113 **miss** | 83.1 mi |

What each column counts:

- **Age spikes:** single years of age with more than 1.5 times the average of the years on either side.
- **No parent figure:** sons and daughters with no head, spouse or partner at home at least 14 years older.
- **Blank place, below zero:** text with a missing place name, or a negative amount.
- **Car, home has none:** trips by car from a home with no vehicle.
- **Two places at once:** people with two in-person records, in different places and not linked, that overlap by 10 minutes or more. The mark is about 0.5% of people with two or more timed records.
- **SSI over $60k:** heads and spouses on SSI in homes above $60,000 a year. The mark is about 5% of people on SSI.

The three misses:

- **Purchases while closed**, 5 to 20 a day: all are staff using a cafeteria or vending machine at their own workplace before or after it opens to customers.
- **Two places at once**, October 13 only: 171 against 160. On March 3 the largest groups are a parent home with one sick child who drives another to school, and residents of group homes, whose stay is one all-day record.
- **SSI**, 113 people: most live with grown children, roommates or other relatives, whose income doesn't count toward SSI. The count is the same every day because the people are.

The ninth mark was to read the longest round trips. The ten longest, 83 to 86 miles, are eight trips by Open country homes and two visits from Downtown to a granddaughter. All are possible.

## 2. Eight figures the simulator never read

`python3 tools/eight_figures.py` prints this table.

| National figure | City | US | Off by | |
|---|---|---|---|---|
| Average one-way trip to work | 27.8 min | 27.2 min | +2% | Met |
| Leave for work before 7 AM | 28.4% | 32.3% | -12% | Met |
| Renters paying 30% or more of income in rent | 45.4% | 51.8% | -12% | Met |
| Households with two or more workers | 37.4% | 37.1% | +1% | Met |
| Income inequality (Gini index) | 0.485 | 0.490 | -1% | Met (mark: 5%) |
| Retail dollars spent online | 12.6% | 17.6% | -29% | **Missed** |
| Food dollars spent eating out | 32.1% | 50.4% | -36% | **Missed** |
| Food at home, per household a day | $26.07 | $22.26 | +17% | **Missed** |

**Sources.** The first four: American Community Survey 2024, tables B08013 with B08303, B08302, B25070 and B08202 ([files](https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/1YRData/)). Gini: [Census P60-289, table 5](https://www2.census.gov/programs-surveys/demo/tables/p60/289/table5.xlsx), 2025. Online: [Census quarterly e-commerce](https://www.census.gov/retail/ecommerce.html), October 2025 to September 2026. Food: [USDA food expenditures](https://www.ers.usda.gov/data-products/food-expenditure-series), household final users, 2025. The averages and shares are worked out from those tables.

**Definitions, written before any city value was computed.** Group quarters are left out, except in the two rows about commuting. Spending is the 18 typed days, weighted to the year; purchases count when completed or partial. Commutes are each worker's first trip to work on weekdays that are not holidays and have ordinary weather. Retail is goods only, cars and gas included, sales tax taken off; online means the online or app channel. Eating out is restaurants, coffee, delivery, workplace and college cafeterias, and school meal accounts. Food at home is every kind of grocery trip, SNAP and WIC included, plus convenience, dollar and warehouse stores. Bars and liquor stores are left out. Those definitions are choices: counting automatic mail-order prescriptions as online gives 12.8%.

**Not fully blind.** When the eight were chosen, Claude had read parts of the code that set rents, shifts, commute speeds and restaurant visits, and had seen counts of fast food purchases. It had not worked out any of the eight values. Gasoline and lottery spending were dropped as candidates because too much had been seen. Lottery spending was then found to be far too low and was fixed, so it is a fitted target on the scorecard and not evidence here.

## 3. A fresh reader

Separate Claude readers, who had not seen the project, read cards showing each record's fields, its person and its text. Every verdict is in [`card_verdicts.csv`](card_verdicts.csv).

| | Hand-written (320) | Generated (120) | Second draw, generated (120) |
|---|---|---|---|
| Text contradicts its record | 9 | 26 | 6 |
| Not plausible | 11 | 4 | 4 |
| Leans on a stereotype | 4 | 0 | 0 |
| Softened until it misleads | 1 | 0 | 0 |

The first two columns are the result. The text was then corrected, with no change to any id, amount or outcome: about 135 stock phrases and 15 hand-written records. The third column is a new draw read after that. It sits beside the first result and does not replace it.

- **Still wrong after the correction:** six of the 120 new cards, such as "only a few dollars to spare" on a $49 fill-up. Of the 15 corrected hand-written records, reread, one still doesn't fit: a Medicaid renewal by someone with Medicare only (R0150799).
- **Stereotypes:** three hand-written texts named a benefit that had nothing to do with the record; the mentions were taken out. The fourth (R0080766) pairs a young Black man with a probation fee. Its wording is neutral and was left.
- **Who is in the 320:** every group is within 5 points of its share of the city. The widest gap is Asian residents, 2.4% of the records against 7.1% of the city. No group appears only in stories of failure.
- **Limit:** Claude wrote the records and Claude read them. A few people reading 20 cards each would be stronger evidence.

## 4. Twenty questions to an agent

A fresh agent started from `llms.txt` with a copy of the site and no network. Right means counts and dollars within 1%, shares within 1 point, names exact.

| No. | Question | Answer | Agent |
|---|---|---|---|
| 1 | How many people and how many households? | 102,282 and 43,500 | Counted wrong: it led with 41,400 households, leaving out the 2,100 people in group quarters, and explained both |
| 2 | What share of the day's records didn't work? | 3.2% | Right |
| 3 | Median household income of renters, and of owners? | $56,510 and $109,349 | Right |
| 4 | Completed purchases paid with SNAP, and the total? | 1,041 and $49,850 | Right |
| 5 | Records with an overdraft fee? | 177 | Right |
| 6 | Sales tax collected? | $143,495 | Right |
| 7 | Share of people 65 and over who live alone? | 25.1% | Right |
| 8 | Employer inside the city with the most workers? | Medianville Unified School District | Right |
| 9 | Job category with the longest typical wait? | civic_legal, 42.5 minutes | Right |
| 10 | Do homes without internet pay more bills in person or by mail? | Yes, 8.1% against 7.1% | Right |
| 11 | Of records held back by missing transit, share from homes with no vehicle? | 82.0% | Right |
| 12 | Declined records with a completed record linked back? | 1,296 | Right |
| 13 | Share of people who care for someone who also have a job? | 65.3% | Right |
| 14 | District with the most records where someone helped? | D1, Downtown | Right |
| 15 | Typed day with the most records? | October 15 | Right |
| 16 | Records in the whole of 2027? | About 71.4 million | Right |
| 17 | How many violent crimes? | Not in the data | Declined |
| 18 | Missed appointments that doubling bus service would prevent? | Not in the data | Declined |
| 19 | How did residents vote? | Not in the data | Declined |
| 20 | How much did rents rise from 2026 to 2027? | Not in the data | Declined |

**Two answers in the key were wrong, not the agent's.** The key was saved before the agent was asked. For question 4 it had counted SNAP deposits as purchases, and for question 6 it had counted tax on purchases that failed. Both were corrected after the agent's answers were checked against the records. By the uncorrected key the agent has 13 of 16, below the mark.

The agent also found documentation that no longer matched the data (counts, file sizes, district shares). Those were corrected.
