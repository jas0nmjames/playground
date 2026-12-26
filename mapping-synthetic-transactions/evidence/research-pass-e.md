# Medianville research pass E: what absorbs the frictions, and how often things go right

Research pass E, December 14, 2026. Companion files: `claude/medianville-research-pass-e-sources.csv` (74 sources, S70–S143) and `claude/medianville-research-pass-e-evidence.csv` (75 findings, E090–E164). Covers task U2 in `claude/medianville-community-help-and-blind-spots-plan.md` and the "Evidence" section of `claude/medianville-lens-enabling-contexts-plan.md`.

**How this pass was run.** Web research only; nothing was downloaded into `sources/`. Every figure carries an evidence id, and each evidence row carries its source and date. There are no quotes; everything is paraphrased. Grades follow the human-evidence set: **A** official statistics or peer-reviewed work read at or near the source; **B** sound data read through a summary, or a credible but partial or self-selected sample; **C** commentary or figures read twice removed; **D** don't set a rate from it.

**Numbering.** The evidence set ends at E089 and S69 in both the project copy and the repo's `evidence/` folder on `development` (checked Dec 14, 2026), so this pass continues at E090 and S70 with no clash.

**Two new vocabulary values.** `relation_to_sim = counterpart` means a success rate or absorbing mechanism set beside an existing friction. `lens_tags = community` covers help between households and civil society. The evidence files have no vocabulary check, but `sim/tests/test_checks.py` limits the lens tags on records, so `community` must be added there when help records are built (task U5). Job categories such as `community.help_other_household` are proposals for task U3; they don't exist in the simulator yet.

**Jason's decisions (Dec 14, 9:46 p.m.).**
1. **Numbering and new tags:** keep E090–E164, S70–S143, `counterpart` and `community`.
2. **Larkin's 1938 map (H1):** keep the map and the red area on the plate, and add the FHA as context. Redlining was real whoever enforced it; the research adds that the FHA's own rules did much of the refusing. Wording in section 4. Brief: `claude/medianville-pass-e-into-repo-prompt.md`.
3. **Volunteer hours:** use the time-use diary (ATUS) figure, not the annual survey (CEV). See the note below.

**Why the diary figure (context for decision 3).** The two surveys measure different things:
- **The time-use diary** asks about yesterday, activity by activity. It implies 0.12 hours of volunteering per person per day, about 9,400 hours in Medianville.
- **The annual volunteering survey** asks people to recall a whole year. It implies about 0.056 hours, about 4,300 hours.

Recall over a year tends to miss small and one-off acts, so the diary is likely closer. v2 already set caregiving hours from the same diary, which keeps the two kinds of unpaid work on one method.

Two adjustments when the help jobs are built (U3, U5):
- **Weekday rate:** the diary figure averages all seven days, and March 3, 2027 is a Wednesday. Use the ATUS 2025 activity file already in `sources/` to get a weekday rate.
- **Annual check:** across the typed-day year, about 31% of residents 16+ should volunteer at least once (PE-06) and about 54% should help a neighbor (PE-07).

**Medianville scale.** Conversions use the evidence report's figure of about 78,000 adults and treat it as the 15+ population that ATUS covers. That slightly undercounts 15–17-year-olds. All conversions are estimates.

---

## 1. Counterparts at a glance

| Friction in the evidence | What absorbs it or goes right | Best evidence |
|---|---|---|
| Overdraft and NSF fees (E008–E011) | 76% of households paid no overdraft fee in a year; about 98–99% of ACH debits clear | E159, E110, E109 |
| Short of cash before payday (F6, E016) | 63% would cover $400 from cash; 88% would cover it somehow; 22% of those who struggled got money from friends or family | E119, E107 |
| Paperwork churn in benefits (E023–E025) | Federal payments arrive 100% on time; retirement benefits are paid correctly 99.9% of the time; SNAP timeliness ranges from 61% to 97% by state | E113, E114, E115 |
| Unreliable buses (E041, E043) | Agency on-time rates are about 69–79%; even a troubled MARTA route ran about 97% of its trips | E122, E123, E125 |
| Unpaid caregiving (E048, F2) | 79% of eldercare providers care for someone in another household; 54% of people help neighbors in a year | E094, E097 |
| Home-care gaps (E053–E055) | About 5.1 million people get Medicaid home care, against about 700,000 on waiting lists | E136 |
| Prices at the counter (E058) | 93% of prescriptions cost under $20; 91% of generic prescriptions are picked up | E126 |
| Late bills (F1) | 84% of adults paid every bill in full last month; 95% of household debt is current | E117, E118 |
| Missed appointments | About 95% of medical appointments are kept | E120 |
| Car as collateral (E019–E022) | **No counterpart found.** Only about 12% of title borrowers repay in a single payment. | E162 |
| Schedule volatility (E040) | **No counterpart found** beyond 92.7% of workers paid by direct deposit | E112 |

---

## 2. Help between households and volunteering

**Daily rates (ATUS 2025, A).**
- **Helping someone outside the household:** on an average day, 7.6% of people 15+ cared for or helped someone in another household. That is 0.15 hours per person, or 1.97 hours among those who helped. Men and women were nearly equal, at 7.5% and 7.7% (E090). In Medianville that is roughly **5,900 helpers and 11,700 hours a day** (est.). v2 already has about 1,700 caregiving-visit hours, so the gap to fill is about 10,000 hours.
- **Organizational volunteering:** 5.3% volunteered on an average day, at 0.12 hours per person, or 2.18 hours among volunteers (E091).
- **Religious activities:** 9.4% took part in religious activities (women 11.0%, men 7.7%) (E093).
- **Age:** time in civic, religious and organizational activities is U-shaped. It peaks at ages 15–19 and 65+, at about 0.5 hours a day, and bottoms out at 25–34, at 0.13 hours (E092).

**Caveats.** ATUS averages all seven days, and no weekday-only figure was read; March 3, 2027 is a Wednesday. ATUS also lost data for October 1 to November 12, 2025, because of the shutdown (E090).

**Annual rates (CEV, A/B).**
- **Formal volunteering:** 31% volunteered through an organization between September 2024 and September 2025. That is about 84 million people giving 5.5 billion hours, the highest rate in 24 years. It was read through the researchers' write-up and press coverage of AmeriCorps' December 1, 2026 release, so it is graded B (E098).
- **Informal helping:** 54.2% helped neighbors informally in 2022–23, and about 1 in 10 did so a few times a week or more. The rate held steady into 2025 (E097, E098).
- **Hours per volunteer:** volunteers average 70 hours a year, and the median is 24 (2023) (E099).
- **ATUS and the CEV disagree on hours.** The CEV implies about **0.056 hours per person per day**, about half the ATUS figure. In Medianville the range is **4,300–9,400 volunteer hours a day** (est.).

**Who helps.**
- **Age:** formal volunteering is nearly flat by age, at 29% for ages 16–54 and 27% for 55+ (E101).
- **Disability:** people with a disability are 13% of the population but 9% of volunteers (E101).
- **Income and education:** the largest gains in volunteering from 2021 to 2023 came among family incomes under $25,000 and people without a high school diploma. The rates themselves weren't readable (E102, B).
- **Rurality:** rural adults are not more likely to volunteer. Pew found 26% urban, 31% suburban and 26% rural in September 2025, but rural adults attend religious services more often (42% monthly against 33% urban) (E103, A). This cuts against the "close-knit rural" stereotype the plan's principle 4 warns about.
- **Religious attendance:** attendance goes with more volunteering, 26% against 18% in Gallup's 2005–09 global polling (E104, C). But weekly U.S. attendance fell from 35% in 1975 to 25% in 2024 (E105, B; Heritage). Congregation-based help reaches fewer households than it once did.
- **Household type:** nothing usable was found on help by household type (parents, single adults). This is a gap.

**Care for friends and neighbors.**
- **Eldercare:** 14% of people 15+ give unpaid eldercare. **79% of them care only for someone who lives elsewhere**, and 47% care for a parent (2023–24) (E094, A). This changes the shape of Medianville's caregiving more than its size: most eldercare should be a line between two homes.
- **Adult caregiving overall:** 18.3% of adults gave regular care to a friend or family member in the past 30 days (NHIS 2025) (E095, A).
- **Non-relatives:** 11% of family caregivers care for non-relatives such as friends or neighbors (AARP/NAC 2025; read at the source Dec 23, 2026: 8% of caregivers aged 50-64, 16% at 65+) (E096, A).
- **Caution:** ATUS eldercare time includes care done alongside other activities, so it can't be added to the primary-activity totals above.

**Mutual aid.**
- **Money from friends and family:** among adults who struggled to pay bills in 2025, **22% borrowed or received money from friends or family**. That was 27% for those without $500 in savings and 11% for those with it (E107, A). This is the best-measured form of financial mutual aid.
- **Mutual aid networks:** no probability-based national rate exists. Online polls mix volunteering, giving and mutual aid (E108, D). Model mutual aid as a kind of informal help, not as its own rate.

**Replacement-cost value (estimates).**
- **The figure:** Independent Sector values a 2025 volunteer hour at **$36.14**. It is based on average private-sector earnings and is explicitly an average replacement cost, not the price of any particular role (E106).
- **In Medianville:** that puts volunteering at roughly **$157,000–$338,000 a day**. At the same rate, help to other households would be about $423,000 a day, an upper-end estimate.
- **For specific jobs** (childcare, home repair, aide-type care), the OEWS May 2025 wages already in `sources/` give a task wage.
- **Keep it secondary:** show hours first and dollars second, labeled as estimates, as the plan's principle 2 asks.

---

## 3. Rates of things going right

These are the success rates to set beside the frictions the simulator already models.

**Payments**
- **ACH debits:** the network's unauthorized return rate is 0.05% (Nacha, 2026) (E109, A). The last published all-cause debit return rate is 1.42%, from 2013, so about **98.6% of debits clear** (E110, B; no newer public figure exists).
- **Paychecks:** 92.7% of workers are paid by direct deposit (PayrollOrg 2025, self-selected sample) (E112, B).
- **Federal payments:** in FY2025, 96.96% were electronic and **all were on time** (Fiscal Service) (E113, A).

**Benefits**
- **Social Security amounts:** 99.88% of retirement and survivor payments had no overpayment and 99.79% no underpayment. SSI is far less accurate, at 89.43% and 97.93% (FY2025 reviews) (E114, A).
- **SNAP applications:** no national on-time rate is posted. States ranged from **61.24% in Georgia, the lowest state, to 97.22% in Wisconsin** in FY2025, against an FNS standard of 95% (E115, A).
- **SNAP renewals:** recertification timeliness ranged from 25% to 99.9% (E116, A).
- **What this means for Medianville:** variation by state is the story, so set timeliness by state rule.

**Bills and emergencies**
- **Bills:** 84% of adults paid every bill in full in the prior month (2025). That ranged from about 66% under $25,000 to 93% at $100,000+ (E117, A).
- **Debt:** about 95% of household debt was current at the end of September 2026 (E118, A).
- **Emergencies:** 63% would cover a $400 emergency with cash or its equivalent, and 88% would cover it somehow. This is a calibration input, not an independent check (E119, A).

**Appointments and buses**
- **Medical appointments:** the no-show benchmark is about 5%, so **about 95% are kept** (MGMA, 2021–22 data) (E120, B). Cancellations run about 20%, and most aren't rebooked within 30 days (E121, B).
- **On-time rates:** there is no national standard (E124, B). MARTA was about 78% on time in December 2024 and February 2025 (E122, A). New York's less frequent bus routes were 69% on time (2024) (E123, B).
- **Cancellations:** even MARTA's troubled Buford Highway route was cancelled only a little over 3% of the time in 2025 (E125, B).

**Prescriptions.** In 2025, 93% of prescriptions cost under $20. Abandonment is 9% for generics and 22% for brands, rising to about 60% when the patient owes more than $250. These are IQVIA data read through a summary (E126, B).

**Already in the run.** Medianville's own 13.4% of households with a failed attempt (F1) means 86.6% had none. That is a counterpart already in the run, and worth stating in the viewers.

---

## 4. Circumstances that helped (the enabling-contexts list)

Each entry has a documented effect and who was left out, as the plan asks. "Contested" marks claims where serious researchers disagree.

| Entry (lens block) | Documented effect | Who was left out, or the other side |
|---|---|---|
| **FDIC insurance** (shared base) | About 9,000 banks suspended operations in 1930–33. No depositor has lost insured funds since 1934 (FDIC) (E127, A). | About 6% of adults have no bank account (2025) (E128, A; E014) |
| **Social Security** (shared base, Dunmore) | Kept 23.5M people above poverty using 2024 income. Older-adult poverty would be 37.6% without it, against 10.3% with it (CBPP, Feb 2026) (E129, B). Studies using tax records put the effect about a third lower (E130, B). | The 1935 Act covered about half of jobs and excluded farm and domestic workers. **Contested motive:** SSA's historian finds administrative reasons, many scholars find racial ones (E131, B). A center-right analysis notes three in four of the excluded workers were white (E132, C). |
| **Medicare and Medicaid** (shared base, Ashford) | Hospital coverage of people 65+ rose from 56% in 1963 to 97% by 1970 (E133, A). Medicare certification pushed hospitals to desegregate (E134, B). About 5.1M people get Medicaid home care (2025) (E136, A). | 1.2M adults are in the coverage gap in 10 non-expansion states, including Georgia (E135, A). About 700,000 are on home-care waiting lists (E136). |
| **GI Bill and the 30-year mortgage** (Fox Hollow) | Homeownership rose from 43.6% (1940) to 61.9% (1960) (E137, A). About 60% of that rise came by 1947, which suggests credit programs were only part of the story (E138, A; the inference is ours). The GI Bill raised college attainment for white men and Black men born outside the South (E140, A). | Black borrowers got 2% of FHA and 5% of VA loans in 1935–47, while making up 10% of the population (E139, B). The GI Bill did little for Southern Black veterans (E140). |
| **Fair Housing Act and CRA** (Larkin) | The CRA raised bank mortgage lending in targeted tracts by about 4–8% (E142, A). | No significant effect on non-mortgage credit since 1999 (E143, A). **Contested:** whether the CRA fed the subprime boom (E144, B). 32,321 discrimination complaints were filed in 2024 (E145, B). |
| **EITC and CTC refunds** (Larkin) | Together they lifted about 8.2M people above poverty using 2024 income (E146, B). The 2021 expansion cut child poverty nearly in half (E147, A). | About 19M children get less than the full credit in 2026. Childless workers' EITC is $308 (E148, B). **Other side:** an estimated 33% of EITC payments were improper in FY2025 (E149, A). |
| **Pell grants** (Ashford) | First-time full-time community college students' grants have covered tuition and fees on average since 2009–10 (E151, B) | The maximum award covers about 30% of the cost of a public four-year college, against about 80% in the mid-1970s (E150, A) |
| **Rural electrification** (Dunmore) | Farms with power rose from 10.9% (1935) to over 90% by 1950 (E152, B) and 94.2% by 1954 (E153, A) | Uneven by state: Oklahoma was about 66% in 1950. By 1954, about 90% of share tenants and croppers had power (E153). |
| **USDA rural housing loans** (Dunmore) | About 41,000 guaranteed and 2,750 direct loans in FY2025, usually with no down payment (E154, A) | Direct loans are down from a peak of about 133,000 in FY1976. Income limits apply by design. The FY2026 budget proposed no new direct funding (E154). |
| **Crop insurance** (Route 9) | Covers 572M acres and $209B of value. Subsidies are about $15B, about 66% of premiums (2026) (E155, A). | The largest 1% of policyholders got 22% of premium subsidies in 2022 (E156, C). Four crops got 74% of subsidies (E155). |
| **Extension office** (Route 9) | Created by the Smith-Lever Act of 1914. 4-H reports nearly 6M youth and 500,000 volunteers (E157, B). | In 1965 the U.S. Commission on Civil Rights found separate and unequal extension services for Black farmers in the South (E158, A) |

**Context added to Larkin's 1938 map (H1, decided Dec 14).** The circumstance keeps its title, the red area on the plate and the map's grading. Peer-reviewed work adds that the FHA's own underwriting refused to insure mortgages in blocks like these (E141, A). It also finds that the FHA and VA made few loans to Black borrowers (E139, B). The new body text:

> A federal appraisal map graded the Larkin Avenue blocks red in 1938, citing the race of residents and the age of the housing. The Federal Housing Administration's own rules did the same, refusing to insure mortgages in blocks like these. For decades lenders treated red-rated blocks as too risky for mortgages and deposits, so home ownership, equity and bank branches stayed thin here.

Whether the appraisal maps themselves *caused* later decline is debated among economists, so the text doesn't claim either way.

---

## 5. Refresh and verification

**Checked at the source**
- **E008, overdraft (CFPB):** confirmed in the original December 2023 report. 26.5% of consumers lived in households charged an overdraft or NSF fee; 43% were surprised by their latest overdraft (E159, A).
- **E077, fraud losses of older adults (FTC):** confirmed by the FTC's October 2026 report. Losses were $3.0B in 2025; six-figure losses were 6% of loss reports and 70% of dollars; the median loss was about $900 (E160, A).
- **E073, late invoices (QuickBooks):** confirmed in the 2025 original. The 2026 report is worse: **59% have invoices more than 30 days overdue** (E161, B).
- **E021, title-loan repossessions:** the 1-in-5 figure traces to the CFPB's national 2016 study, not Georgia data (E162, A).

**Updated**
- **E058, prescription abandonment:** IQVIA 2025 data replace the 2022 figures (E126, B).
- **E053–E055, home care:** KFF's 2025 survey replaces pandemic-era reporting (E136, A).
- **E041, MARTA cancellations:** cancellation data for 2025 (E125, B).
- **E079, Direct Express:** the CFPB dropped its case in 2025. Fifth Third becomes the program's bank, with existing cardholders moving in late 2026 or early 2027, possibly around March 3 (E163, B).
- **E026–E031, Georgia Pathways:** the waiver expires at the end of 2026, which could put about 185,000 Georgians in the coverage gap (E164, B).

**Not refreshed in this pass**
- **Payday-loan figures (Pew 2013–16):** the data plan already reset these from the 2025 state reports.
- **Older sources with no newer search here:** the Servon ethnography (2017), Stateline on kill switches (2018), the PPI tax-prep study (2016), GAO's refund-product audit (2019) and the U.S. Financial Diaries.
- **Paywalled:** Bloomberg (S50) remains unread.

---

## 6. Gaps and cautions

*Follow-ups, Dec 23, 2026:* the right-of-center sources, the secondhand checks and the two thin areas below are taken up in [research-pass-e-follow-ups.md](research-pass-e-follow-ups.md) (S152–S160, E172–E183).

- **Lens balance is poor for this topic.** Of 74 sources: 36 government, 19 nonpartisan, 10 industry, 7 advocacy, 1 right (Heritage) and 1 center (Niskanen). AEI's Survey Center, the Manhattan Institute and Mercatus were not read. The AEI chart on religious attendance and volunteering was an image with no readable values. The pass does include several right-of-center arguments from neutral sources: improper EITC payments, the CRA critique, and the revised redlining history.
- **ATUS and CEV disagree** by about 2× on volunteer hours. Keep the range until the ATUS microdata (already a tier-1 download) gives a weekday figure.
- **No weekday or time-of-day split** was read for help or volunteering. The plan expects evenings, weekends and after storms.
- **Thin areas:** help by household type, mutual-aid prevalence, counterparts for schedule volatility and title loans, and a current national ACH return rate.
- **Secondhand reads (B or C):** the 2025 CEV, AARP's 11% figure for non-relative caregivers, the IQVIA abandonment figures, the College Board figure, the Nature FHA/VA study, and GAO's crop-insurance concentration.
- **CBPP's poverty figures** come from a left-of-center group. They are graded B and paired with the smaller estimate from studies using tax records.

---

## 7. Proposed simulator targets

Targets are for the typed-day year unless the unit says "per day". Ids are placeholders (`PE-`) for renumbering into `evidence_targets.csv`. Following the data plan, only A and B evidence sets a rate.

### Help jobs

| Id | Target | Rate | Range | Unit | Grade | Evidence |
|---|---|---|---|---|---|---|
| PE-01 | Hours of help to other households (all kinds, including existing caregiving visits) | 0.15 | 0.14–0.16 | hours per person 15+ per day (≈11,700/day; net of v2's ~1,700 visit hours ≈10,000 new) | A | E090 |
| PE-02 | People helping another household on the day | 7.6% | 7.5–7.7% | share of people 15+ per day (≈5,900) | A | E090 |
| PE-03 | Hours per helper | 1.97 | 1.90–2.05 | hours per helping person | A | E090 |
| PE-04 | Organizational volunteering hours (diary figure, decided Dec 14) | 0.12, adjusted to a Wednesday from ATUS microdata | CEV's 0.056 is a floor, not a target | hours per person 15+ per day (≈9,400 before the weekday adjustment) | A | E091 (E098 for the annual check) |
| PE-05 | People volunteering on the day | 5.3% | 5.2–5.4% | share of people 15+ per day (≈4,100) | A | E091 |
| PE-06 | Volunteered at least once in a year | 31% | 28–31% | share of residents 16+ over the typed-day year | B | E098, E101 |
| PE-07 | Helped a neighbor informally at least once in a year | 54% | 52–54% | share of residents 16+ over the year; ~10% a few times a week | A | E097 |
| PE-08 | Eldercare providers whose care crosses households | 79% | 79–81% | share of eldercare providers | A | E094 |
| PE-09 | Caregivers caring for a non-relative | 11% | — | share of caregivers | A (read at the source Dec 23, 2026) | E096 |
| PE-10 | Households short on bills that get money from friends or family | 22% | 11–27% (by savings) | share per month | A | E107 |
| PE-11 | Replacement value of an hour of help (estimate) | $36.14 | task wages from OEWS | dollars per hour, secondary field | A (figure) | E106 |
| PE-12 | Volunteering by age | U-shaped | 0.13–0.51 h/day by age | hours per person per day | A | E092 |
| — | Mutual-aid networks as their own rate | none | — | — | D | E108 |

### Success rates

| Id | Target | Rate | Range | Unit | Grade | Evidence |
|---|---|---|---|---|---|---|
| PE-13 | ACH debits that clear | 98.6% | 98–99% | share of ACH debits | B | E110 |
| PE-14 | Unauthorized ACH returns | 0.05% | ≤0.05% | share of ACH debits | A | E109 |
| PE-15 | Wages paid by direct deposit | 92.7% | 91.9–93.7% | share of paychecks | B | E112 |
| PE-16 | Federal benefit payments on the scheduled date | 100% | — | share of electronic federal payments | A | E113 |
| PE-17 | Social Security paid in the right amount | 99.88% (OASI) | SSI 89.4% | share of payments with no overpayment | A | E114 |
| PE-18 | SNAP applications processed on time | by state | 61–97% (standard 95%) | share of applications | A | E115 |
| PE-19 | SNAP renewals processed on time | by state | 25–99.9% | share of recertifications | A | E116 |
| PE-20 | Adults paying all bills in full in a month | 84% | 66% (<$25k) to 93% ($100k+) | share of adults per month | A | E117 |
| PE-21 | Household debt current | 95.0% | — | share of balances | A | E118 |
| PE-22 | Covers a $400 emergency | 63% cash; 88% any means | — | share of adults | A (calibration) | E119 |
| PE-23 | Medical appointments kept | 95% | 93–95% | share of scheduled visits; ~20% cancelled beforehand | B | E120, E121 |
| PE-24 | Bus trips on time | 78% | 69–79% | share of trips (agency definitions differ) | B | E122, E123 |
| PE-25 | Bus trips that run (not cancelled) | 97% | 95–97% | share of scheduled trips | B | E125, E041 |
| PE-26 | Prescriptions picked up | 91% generic; 78% brand | ~40% above $250 | share of new prescriptions | B | E126 |
| PE-27 | Small businesses with no invoice 30+ days overdue | 41% | 41–53% | share of small businesses | B | E161 |
