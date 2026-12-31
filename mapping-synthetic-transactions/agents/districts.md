> Synthetic data from Medianville, a project by Jason James. Read https://medianville.jasonjames.works/llms.txt first.

# Districts and circumstances

**Composite.** Every block, circumstance and loop here is a composite of documented US patterns on an invented block, not a real place. The district tier's figures are national or from documented cases and say so, and nothing local is named. The file's own note: "Composite circumstances on invented blocks, drawn from documented US patterns. Loops are hypotheses. The simulator reads 'select' and each pattern's 'match' to tag records; the lens reads everything else. Each circumstance's 'side' says whether it hurt, helped or did both; the 'citywide' list holds what helped, or did both, in every block."

Rendered from https://medianville.jasonjames.works/systems-lens/blocks.json (version 1), the file the systems lens (https://medianville.jasonjames.works/systems-lens/) draws and the simulator tags records from. Layers run from the fastest-changing to the slowest: Economic, Political, Built & natural, Social & cultural, Historical. Evidence ids (E…) are findings in the evidence folder on GitHub (https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/evidence/evidence.csv), third-party material that is not under this project's license. No what-if scenarios are modeled: a loop is a hypothesis, not a model result. Each circumstance is marked by what it did: unmarked ones made life harder, "helped:" ones helped, and most say who they left out, and "hurt and helped:" ones did both (decision 4.10).

| District | Name | Mapped block | Circumstances | Patterns | Loops |
|---|---|---|---|---|---|
| D1 | Downtown and core neighborhoods | Pelham Street (`pelham`) | 16 (5 district-wide) | 9 | R1, B1, D1 |
| D2 | Inner suburbs | Larkin Avenue (`larkin`) | 25 (10 district-wide) | 11 | R1, R2, R3, B1, D1 |
| D3 | Outer suburbs | Fox Hollow (`foxhollow`) | 20 (11 district-wide) | 9 | R1, B1, D1 |
| D4 | Satellite city | Mill Street, Ashford Mills (`ashford`) | 15 (6 district-wide) | 8 | R1, R2, D1 |
| D5 | Rural town | Main Street, Dunmore (`dunmore`) | 17 (6 district-wide) | 8 | R1, B1, D1 |
| D6 | Open country | Route 9 Crossroads (`crossroads`) | 16 (6 district-wide) | 8 | R1, B1, D1 |

## Across Medianville: what helped in every block

These circumstances helped in every district, or hurt and helped where marked. The lens shows them on each block, set beside that block's own circumstances.

- **HC1** · 1933 · helped: Deposit insurance. About 9,000 banks suspended operations in 1930–33, and their depositors lost savings. Since federal deposit insurance began in 1934, no depositor has lost an insured dollar.
  - Evidence: E014, E127, E128. Who was left out: About 6% of adults have no bank account, so the guarantee doesn't reach them. Set beside on `pelham`: DW1, Fees fall on thin balances. Set beside on `dunmore`: EC2, The hometown bank closes.
- **HC2** · 1935 · helped: Social Security. Monthly benefits keep about 23.5 million people above poverty. Poverty among older adults would be 37.6% without them, against 10.3% with them; a 2017 Census study using tax records put the effect about a third lower.
  - Evidence: E129, E130, E131, E132. Who was left out: The 1935 Act covered about half of jobs and left out farm and domestic workers. Contested: Why those workers were left out: the agency's historian finds administrative reasons, many scholars find racial ones, and a center-right analysis notes three in four of them were white. Set beside on `dunmore`: S1, Aging in place.
- **HC3** · 1965 · helped: Medicare and Medicaid. Hospital coverage of people 65 and over rose from 56% in 1963 to 97% by 1970, and Medicare's rules pushed hospitals to desegregate. About 5.1 million people get Medicaid home care.
  - Evidence: E133, E134, E135, E136. Who was left out: 1.2 million adults fall in the coverage gap in states that didn't expand Medicaid, and almost 650,000 people are on home-care waiting lists. Set beside on `ashford`: E1, The hospital closes; urgent care stays; DW1, Paperwork that ends coverage. Set beside on `dunmore`: P2, Medicaid home care rates; DW2, Home care hours go unfilled.
- **HC4** · today · helped: Help between households. On an average day 7.6% of people 15 and over care for or help someone in another household, about two hours each, and 5.3% volunteer through an organization. Of the people who give eldercare, 79% care only for someone who lives elsewhere. At $36.14 an hour, an average replacement cost and an estimate, a Medianville weekday's help and volunteering is worth about $600,000.
  - Evidence: E090, E091, E094, E097, E101, E106. Who was left out: Help follows ties, so people with no one nearby can go without. A national survey asks about this, but only of older adults. People with a disability are 13% of the population but 9% of formal volunteers. Set beside on `dunmore`: DW2, Home care hours go unfilled. Set beside on `crossroads`: DW3, Caregivers on the road.
- **HC5** · 1978 on · helped: The right to dispute a charge. If a bank needs more than 10 business days to look into an electronic payment you didn't make, it generally has to credit your account while it looks.
  - Evidence: E218, E219. Who was left out: People who sent the money themselves, even to a scammer: those payments generally aren't covered. Nor are stolen SNAP benefits, which federal money stopped replacing for thefts on or after December 21, 2024. Set beside on `pelham`: DW1, Fees fall on thin balances.
- **HC6** · today · hurt and helped: Social trust. In a 2023–24 Pew survey, 34% of adults said most people can be trusted, down from 46% in the 1972 General Social Survey. Trust can make it easier to lend, hire and leave a package on the porch.
  - Evidence: E221, E230. The other side: Where trust is low, people often have good reasons in how others and institutions have treated them. Contested: How low it is: a 2025 survey that asked the question differently found 55%.

One page per district, to keep each under about 8,000 tokens:

- D1 Downtown and core neighborhoods, Pelham Street: https://medianville.jasonjames.works/agents/districts/pelham.md
- D2 Inner suburbs, Larkin Avenue: https://medianville.jasonjames.works/agents/districts/larkin.md
- D3 Outer suburbs, Fox Hollow: https://medianville.jasonjames.works/agents/districts/foxhollow.md
- D4 Satellite city, Mill Street, Ashford Mills: https://medianville.jasonjames.works/agents/districts/ashford.md
- D5 Rural town, Main Street, Dunmore: https://medianville.jasonjames.works/agents/districts/dunmore.md
- D6 Open country, Route 9 Crossroads: https://medianville.jasonjames.works/agents/districts/crossroads.md
