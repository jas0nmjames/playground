# Household money that fits together

Built December 30, 2026, as a switch, `MONEY_FITS`, that waits in `config.NEXT_RUN`. **The published days don't use it.** With the switch off, March 3 comes out byte for byte as published. Using it means rebuilding all 19 published days, which is Jason's decision.

A check on December 30 found that the city's incomes hold up as a whole, but one household's figures often don't fit together ([README](../README.md), "What the simulator still gets wrong"). This is the fix, tried on a copy of the full city.

## What was wrong, and what changes

| Problem | Cause | Now | Source |
|---|---|---|---|
| Investment income with no investments behind it, and never paid in any record | Drawn from age and income alone | A household has savings first. Only what those savings pay counts as income, and it arrives as a record | SCF 2025 |
| Mortgage payments that don't follow the home's value | Drawn from income alone | Worked out from the balance, the rate for the year the loan began and the years left, plus tax and insurance on the home's value | SCF 2025, ACS 2024 |
| Homes with three or more workers earn too much | Grown children, other relatives and roommates were paid like the head of a household their age | Pay by a person's place in the home, from the survey | ACS 2024 |
| Too many homes with no income | People not working now had earned nothing all year, and nobody had regular help from family | Some earned money earlier in the year, and some homes get regular help | ACS 2024 |

Three smaller faults of the same kind are fixed behind the same switch: tax refunds wiped out by the fee for moving them, a flat $380 rent for every renter with no income, and part-time workers whose hourly pay came out under the minimum wage.

The people are the same people, with the same ages, families, schooling and jobs. Their money changes, and for some, whether they own or rent.

## Before and after

The full city, against the ACS 2024 public-use files carried to 2027 dollars (x 1.11, an estimate).

| | Census | Published days | Trial |
|---|---|---|---|
| Median household income | $90,200 | $88,500 | $87,200 |
| A quarter of homes are below | $45,300 | $43,700 | $44,200 |
| A quarter of homes are above | $160,000 | $164,700 | $159,300 |
| A tenth of homes are above | $259,200 | $277,500 | $268,200 |
| Homes with no income (set to the Census figure, so not a test) | 1.4% | 3.7% | 1.3% |
| Median income, homes with three or more workers | $176,400 | $224,300 | $193,100 |
| How closely mortgage cost follows home value (rank correlation; 1 is perfect) | 0.74 | 0.46 | 0.78 |
| Homes with a mortgage paying over 30% of income | 20% | 28.2% | 25.1% |
| Homes with a mortgage paying over 50% of income | 8.6% | 13.6% | 9.3% |
| Median monthly cost, homes with a mortgage | $1,887 | $1,782 | $1,598 |
| Median monthly cost, homes owned outright | $384 | $519 | $392 |
| Mortgages too small for what is owed (under 3% interest plus 0.5% of the value a year) | | 12.6% | 0.2% |
| Homes with over $2,000 of investment income and under $1,000 saved | | 1,185 | 0 |

## What is still off

- **The middle mortgage is further from the Census than before**, 15% low against 6%. Homes in the middle of the city's range are worth about 12% less than the Census's ($389,000 against $443,000), and the payment now follows the value. Raising it would mean raising home values, which this doesn't touch.
- **Homes with three or more workers** still earn about 9% more than real ones.
- **Median income** is 3% under the Census figure; it was 2% under.
- **Fewer homes have investment or retirement income** than in the Census: under 45, 7% against 12%; 45 to 61, 13% against 24%. Before, there were too many, with nothing behind them.
- **When the money arrives is an estimate**: monthly, quarterly or yearly withdrawals, and quarterly dividends. The surveys give yearly amounts.
- Growth from the survey years to 2027 is an estimate (ACS x 1.11, SCF x 1.05).

## Race

Race has an effect in the city on purpose, as one factor among many ([decision 2.15](../story/decisions.md#215-gaps-by-race-and-sex-are-modeled-one-mechanism-at-a-time)). This adds no rule about race and pay. What a home has saved and owes does differ by race in the survey's tables, under the existing switch `V3_WEALTH_GAP`.

| Median income as a share of White households' | Census | Published days | Trial |
|---|---|---|---|
| Black | 65.0% | 68.8% | 67.9% |
| Hispanic | 83.1% | 86.1% | 84.5% |
| Asian | 134.7% | 144.3% | 144.6% |
| American Indian or Alaska Native | 61.5% | 69.0% | 69.5% |

No share moves by more than two points. The Black and Hispanic ones move toward the Census figure without passing it; the other two barely move and stay above it. The Black and Hispanic medians fall a little more (1.8% and 2.3%) than the White one (0.5%). The likely reason, not tested, is that more of those homes have several workers or relatives living together.

On September 1, failed records go from 1.05% to 0.96% for Black households, 1.09% to 1.12% for Hispanic, 0.61% to 0.69% for White, and 1.31% to 0.75% for American Indian or Alaska Native, a small group.

## The trial

All 19 days, against the simulator's own targets: [scorecard](../sim/evidence/results/v3_money_trial_typed_days_2027/evidence_checks.md). One target leaves its range and one enters it, both on small counts and both provisional: scam claims not fully repaid go from 55% to 62% (target 48% to 60%), and rural thefts against suburban ones from 0.26 to 0.43 (target 0.35 to 0.65). Nothing was adjusted for either. The eight figures of [the evals](../evidence/evals/README.md) played no part in building this, and must not be used to adjust it.

September 1 gains 597 retirement withdrawals, 374 investment payments and 148 regular family support payments.

## If the days are rebuilt

1. Move `MONEY_FITS` into `config.PARAMS` and empty `NEXT_RUN`.
2. Draw the addresses again: `tools/assign_addresses.py` reads tenure and housing cost.
3. Records are numbered in time order, so all 320 hand-written records have to be chosen and written again.
4. Add the `investments` column, the two new income sources (`earned_earlier_in_the_year`, `regular_help_from_family`) and the three new kinds of record to the data dictionary and the explorer.
5. Run the evals, the tests and the browser tests again, update README, About and the pictures, and add the row to [made by eye](../story/made-by-eye.md).

Also reported and worth fixing in the same rebuild, since each also changes the records: 378 walks longer than 6 km, and 77 unpaid-work records of 0 minutes. Eight days with fewer households than the city plan may be by design and need a look first.

## Making the tables again

`python3 sources/tools/money_tables.py --acs DIR --scf SCFP2025.csv --scf-full p25i6.dta` writes `sim/medianville_sim/money_tables.json`. The survey files are in [sources/manifest.csv](../sources/manifest.csv) and not in git. Only pooled figures leave the script, each from at least 30 survey records. Tests: `sim/tests/test_money_fits.py`.
