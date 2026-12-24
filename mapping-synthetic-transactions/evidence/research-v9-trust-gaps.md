# v9 evidence: the brief's gaps and its cited sources checked

December 24, 2026. Research for the [v9 brief](../reference/medianville-v9-crime-fraud-trust-brief.md) (a draft; its section 8 waits on Jason). This pass works through the brief's section 4 gaps, gaps 1 to 3 first, and reads the sources the brief already cites. It adds sources S162–S199 and findings E185–E233 to [sources.csv](sources.csv) and [evidence.csv](evidence.csv), and one row per new source to [../sources/bias_audit.csv](../sources/bias_audit.csv).

**Nothing in the simulator or the published days changed, and nothing for v9 was built.** The Medianville figures below are estimates for the design to weigh, not targets. Grades follow pass E: **A** read at the source or from official tables; **B** sound but read through a summary or with methods not shown; **C** secondhand, vendor or small sample; **D** don't set a rate from it. Medianville scale is the brief's: 77,005 adults, 41,400 households, 45,037 employees.

**How it was read.** BJS, the Federal Reserve, Pew, the Cleveland Fed, the Brennan Center and SafeWise were read at the source after Jason allowed those hosts on Dec 24. EPI (a Cloudflare block), ftc.gov and gao.gov (refuse cloud sessions), dol.gov (403), the journal site for Sharkey (403), NBER, arXiv, Rutgers and Northwestern (not allowed) were read through search summaries, and their findings are graded down for it. Section 6 lists them.

---

## 1. The brief's cited sources, checked

| Brief's claim (section 4) | What the source says | Verdict |
|---|---|---|
| Property crime 111.2 per 1,000 households in 2025, from 138.0; burglary 10.5, car theft 6.3, other theft 85.2, vandalism 9.2 (BJS preliminary NCVS 2025) | Exactly these. The total includes vandalism (the four sum to 111.2). October and November 2025 interviews are missing. 11,406,270 other thefts | **Holds** (A-, E185) |
| Urban 181.6, suburban 96.1, rural 48.3 (BJS 2024 key findings) | Exactly these, on the legacy questionnaire, whose total that year was 97.6 | **Holds** (B for levels; use ratios, E186) |
| **Reported to police: 19% of property crime without vandalism**; 72% of car thefts; 19% of other thefts | **25.0%** of property crime without vandalism was reported on the new questionnaire (31.0% on the old). "19%" is how much *smaller* the new share is. Car theft 72.1% and other theft 18.5% hold; burglary 42.6%; vandalism 30.5% | **Wrong.** Section 3's "about 2 in 10 property crimes reach police" should be about 1 in 4 (E187) |
| Fraud 20% of adults: 16% card, 8% other (SHED 2025) | Holds | **Holds** (A, E191) |
| Fraud by income 19% / 21% / 21%, "close to flat" | Holds for any fraud. But **non-card fraud, the kind v9's scams are, falls with income: 10% under $50,000, 8%, 7% at $100,000+**. Card fraud rises with income (card ownership) | **Holds, but misleads** for scams (E191) |
| 65% lost money, 35% didn't recover all; confirm the base | The base is adults with non-card fraud who know whether they lost money (footnote 54). The brief read it right | **Holds** (A, E192) |
| Median $500 before recovery, $30 after; latest incident | Holds. Among people who didn't get it all back, the median unrecovered loss was $500 (75th percentile $2,000). People under $50,000 lost a median $400 before recovery | **Holds** (A, E192) |
| Recovery by method; people could name more than one | Holds. 75% named one method, 17% two, 8% three or more | **Holds** (B+ → A-, E193) |
| Identity theft 9.1%; 0.6% new account; 3.9 hours mean, 1 hour median; 27% first warned by their bank (BJS 2021) | All hold. The 0.6% is "opened a new account" at least once, alone or with other misuse (0.3% new account only) | **Holds** (A-, E194–E196) |
| FTC: 3 million reports, $15.9 billion, Mar 2026 testimony | Confirmed through search (the testimony was Mar 25, 2026). ftc.gov refuses cloud sessions, so not read | **Holds** (B, E199) |
| FTC older adults: 60+ report losing money at a 14% lower rate; median about $900, $2,000 at 80+ | Confirmed through several summaries of the Oct 19, 2026 report. Also: they file no-loss reports at a 34% higher rate, and only about 46% of reports give an age | **Holds** (B+, E200). Already S136/E160 |
| EPI: $259 million for 176,957 workers in fiscal 2025 | Confirmed by the Cleveland Fed, citing the Labor Department's own figure. EPI's page blocks cloud sessions | **Holds** (A for the count, E205) |
| Regulation E: provisional credit if the bank needs more than 10 business days | Holds (12 CFR 1005.11(c)(2)). The CFPB page renders by script; read through the Fed's copy and the CFPB FAQ in search | **Holds** (A-, E218) |
| SNAP: no federal replacement after Dec 20, 2024; "a card-security rule was proposed in Sept 2026" | Replacement holds (thefts on or after Dec 21, 2024 aren't replaced federally). **The rule was published Oct 23, 2026**; comments closed Dec 22. It would require chip-and-tap cards, card locks, purchase alerts and 12 months of history, and doesn't restore replacement. The FNS page now carries the name "Food and Nutrition Administration" | **Date wrong** (E219) |
| GAO: $186 billion in fiscal 2025, about 82% overpayments | Confirmed through search: $153 billion of $186 billion, 64 programs, Apr 27, 2026. gao.gov refuses cloud sessions | **Holds** (B, E220) |
| Pew: 34% say most people can be trusted (2025); another survey 55% | The 34% is from a 2023-24 poll, published May 2025. The 55% is Pew's Feb 2025 survey of 9,544 adults, asked alongside 24 other countries | **Holds**; date the 34% to 2023-24 (E221, E230) |
| Sharkey and others: 10 more nonprofits per 100,000 went with 4% lower property crime and 6% lower violent crime, 264 cities | The paper is titled *The Causal Effect of Local Nonprofits on **Violent** Crime*. Summaries give 9% lower murder and 6% lower violent crime. **The 4% property figure wasn't found** in any summary; the journal site refuses cloud sessions | **Unconfirmed**; grade B- until the paper is read, and don't use it for theft (E222) |
| Package theft 104 million (SafeWise) | 104.3 million packages in the past year, $14.9 billion, Nov 2025; an online vendor survey | **Holds** as stated (C for rates, E223) |
| Retail group "stopped publishing its yearly loss figure and withdrew its claim" | The NRF **retracted** its organized-retail-crime claim and "no longer releases financial costs specific" to organized retail crime. It didn't stop publishing everything | **Overstated**; say "stopped publishing organized-retail-crime cost figures" (E224) |
| Porch-pirate blog and LendingTree via a news site | Hosts not allowed and not requested (C sources) | Not checked |

**Counts the brief scaled (checked):** card fraud 16% × 77,005 / 365 = 34 a day; non-card fraud with a loss 8% × 65% → 11 a day, not all back 8% × 35% → 6 a day; other theft 85.2 × 41.4 / 365 = 9.7 a day; burglary 1.2 a day; car theft 0.71 a day (5 a week); vandalism 1.0 a day; all property crime 12.6 a day; new accounts 0.6% → 1.3 a day; federal back pay about 1 a week. All hold.

---

## 2. Gap 1: a national rate for shorted pay

**Best figure now (A-, E201):** the Cleveland Fed's *A Fracturing Wage Floor?* (Kim and Fallick, Aug 24, 2026) extends EPI's 2017 method to 1996–2025 with CPS microdata. In the 10 most populous states:
- **5% of nonexempt wage and salary workers were paid below the applicable minimum in 2025**, the highest on record, and nearly double 2004.
- 85–91% of below-minimum pay is a likely violation; the rest is legal (tipped base wages, youth, disability certificates, exempt jobs).
- Scaled to the country, about **6.5 million workers were paid below minimum in 2025, 5.8 million of them likely violations**.
- Average underpayment among them: **more than $110 a week in 2023** (2025 dollars), about $5,720 a year.
- Retail has the most violations by count; personal services the highest rate. Violations rise after minimum-wage increases.
- They call it a lower bound: it ignores city minimums (which double or triple rates in some California cities) and treats tips and exemptions conservatively.

**Older and narrower figures, for range:**
- EPI 2017 (Cooper and Kroeger, through the Cleveland Fed; B, E202): 2.4 million workers, $8 billion a year, about $3,300 each, 10 states, 2013–15.
- Eastern Research Group for the Labor Department, Dec 2014 (B, E203): **3.5–6.8% of covered jobs** paid below minimum in California and New York (FY2011, CPS and SIPP); 11–12% of low-wage jobs.
- Bernhardt and others, 2009 (C for a national rate, E204): 4,387 workers in low-wage industries in Chicago, Los Angeles and New York, 2008: **76% of those who worked over 40 hours weren't paid the overtime owed**. The brief's warning stands: it is the source of the $50 billion figure and isn't national.

**Critics and the method's limits (gap 1 asked for these):**
- **Measurement error.** CPS wages and hours are self-reported, often by another household member, and rounded. EPI drops shortfalls within 25 cents for that reason. Autor, Manning and Smith (2016) modeled sub-minimum spikes in the CPS as reporting error.
- **The reply.** Clemens and Strain (*Labour Economics*, 2022; B, E206), one at AEI, test it and find sub-minimum pay rises after minimum-wage increases in a way reporting error doesn't explain: underpayment equals roughly 12–17% of the wage gains, more for young workers, less where enforcement is stronger. A right-of-center pair, then, confirms the phenomenon while framing it as employers' "evasion and avoidance" of a higher floor.
- **What no one measures nationally:** unpaid overtime, off-the-clock work, kept tips, missing last paychecks and misclassification. The CPS method sees only an hourly wage below the minimum. A national rate for those still doesn't exist.

**For Medianville (estimates, not targets):**
- If Medianville's wage floor behaves like the 10 states', **about 1,600–3,100 of 45,037 employees** (3.5–6.8%, ERG's range; 5.8 million of roughly 150 million wage and salary workers is about 3.9%, inside it) **are underpaid below the minimum at a given time**, about $110 a week each. That is a state of a job, not a daily event: on a payday it shows as a paycheck below what was earned.
- Federal back pay reaches about 1 worker a week (checked above). So recovered pay is roughly 1 in 30 to 1 in 60 a year of the people underpaid (inferred).
- The defensible core is the minimum-wage violation only, labeled as an estimate that misses overtime and tips. That answers the brief's question 4 with a rate, if Jason wants one.

---

## 3. Gap 2: how often protection works

There is **no national rate** for scams stopped by a teller, cashier or relative, or for good purchases wrongly blocked. What exists, from strongest to weakest:

| What | Figure | Grade |
|---|---|---|
| Identity theft found first by the bank (existing accounts) | 27% contacted by a financial institution; 21% noticed charges themselves; **8% told by family or friends**; 2% found out by a declined card or bounced check (BJS 2021) | A- (E196) |
| Non-card fraud that cost nothing | 35% of adults with non-card fraud lost no money (SHED 2025). Includes attempts that failed for any reason | A (E192) |
| What victims did | Just over two-thirds contacted their bank; 12% changed banks; nearly 4 in 10 reported to police, a credit bureau or an agency (SHED 2025) | A (E197) |
| Fraud reports with no loss | 62% of all 2024 FTC fraud reports (38% lost money; median loss $497); about 74% of older adults' 2025 reports. People choose to report | B (E198, E200) |
| Banks using hold laws | 54.5% of banks in states with "hold" laws had used one to stop suspected elder exploitation; half of those less than once a month (ABA Foundation, 158 banks, Sept 2024) | B- (E207) |
| Trained bank staff | Bank\*Safe pilot: 1,800 staff in 11 states stopped nearly $1 million leaving accounts in six months; trained staff reported over 4 times as many suspected cases (AARP, 2019) | C (E208) |
| Branch staff calling police (UK) | Banking Protocol: over £400 million stopped since 2016; early on about £6,700 per call (UK Finance) | C for the U.S. (E209) |
| Cards declined for suspected fraud | About 1 in 5 debit card holders had a card declined for suspected fraud in the past year; most prefer the bank to decline when unsure (J.D. Power, Nov 2025, read secondhand). How many were good purchases isn't reported | C (E210) |

**For Medianville:** "Someone interrupts a scam" stays a few labeled estimates, as the brief proposed. The 8% "told by family or friends" is the best anchor for a relative's role (inferred). A wrongly blocked purchase still has no rate; the 1 in 5 decline figure mixes real and false alarms.

---

## 4. Gap 3: insurance claims for theft

| What | Figure | Grade |
|---|---|---|
| Homeowners theft claims | About 1 in 700 insured homes a year has a theft claim, 2018–22 (Insurance Information Institute) | B- (E211) |
| Theft claim trend | Theft loss frequency fell 15.8% in 2023 (LexisNexis, industry data) | C (E211 note) |
| Cars stolen, police reports | 659,880 vehicles reported stolen in 2025, down 23% (NICB, from police data) | B (E212) |
| Comprehensive car coverage | 79% of drivers (Insurance Information Institute, 2020 data) | C (E211) |
| Renters insurance | 40% of renters (Lemonade, 2025); other surveys run 34–57% | C (E213) |
| Deciding not to file | About half of people with auto or home insurance skipped a claim they could have made; top reasons: higher premiums (24%) and a loss near the deductible (23%) (LendingTree, 2,000 online, Aug 2026) | C (E214) |

**For Medianville (estimates):**
- Household theft of all kinds is about 95 per 1,000 households a year (burglary plus other theft, E185); homeowners theft claims are about 1.4 per 1,000 insured homes. So **well under 1 in 20 thefts becomes an insurance claim** (inferred). Most losses are small, under the deductible, or the household has no coverage.
- That's at most about **1 theft claim a week** in Medianville (41,400 × 1/700 ÷ 52; fewer once renters without coverage are counted).
- Cars: NICB's count is 4.9 per 1,000 households, or about **4 cars stolen a week** in Medianville, against the brief's 5 (the NCVS counts attempts too). Close; keep the NCVS figure and note the range. With 79% carrying comprehensive coverage, about 3 a week could claim (estimate).
- The brief's "core, for car theft only" holds up: car theft is the one theft people usually report (72%) and usually insure.

---

## 5. The other gaps

**Gap 4: fraud by race, disability and language.**
- Identity theft (mostly card and bank misuse) was *higher* for white people (10.3%) than Black (8.2%), Hispanic (6.1%) or Asian (6.5%) people, and highest for people of other or multiple races (13.0%) (BJS 2021; A-, E195). Card ownership likely explains much of it (inferred).
- The FTC's 2021 *Serving Communities of Color* report (B, E215): reports from majority Black and Latino communities more often involved paying by cash, crypto, money orders and debit cards, which have few protections; majority Latino communities underreport. Credit-bureau problems were the top category in majority Black communities.
- Non-card fraud is more common at lower incomes (SHED; above).
- **Disability and language:** nothing national found. Still a gap.
- **For Medianville:** this supports the brief's rule of no rate by race. Recovery by payment method (SHED) already carries the mechanism the FTC describes, so v9 can show the unequal result through how people pay, not who they are.

**Gap 5: household spending on prevention.** No dollar figure found.
- 90% of people took at least one step against identity theft in 2021: 83% checked statements, 54% credit reports; 6% bought identity theft insurance or credit monitoring, 10% identity protection (BJS 2021; A-, E216).
- Home cameras: 61% of homes (SafeHome, 2026, vendor survey; C, E217); other surveys run 33–78%.
- The BLS Consumer Expenditure Survey would be the place for dollars; not tried here (bls.gov refuses cloud sessions).

**Gap 6: check, investment, title and contractor fraud.** No household rate. FTC 2025 reports: investment scams were the largest loss category at $7.9 billion; 3% of loss reports were $100,000 or more and made up about 69% of reported dollars (B, E199, E200). This supports keeping them "later" and rare.

**Gap 7: theft from small businesses, asked of the businesses.** No current national U.S. survey found. One Cincinnati survey of 314 owners: 64% had employee theft, 16% of those told police (C, E225). NFIB's 2024 *Problems and Priorities* list wasn't readable from here. Brennan's warning on industry shrink data stands (E224). Keep store losses "later".

**Gap 8: any 2026 change to bank refunds for scams.** **No official 2026 rule found.** Regulation E still covers unauthorized transfers; the CFPB's FAQ treats a transfer made after an impostor tricks someone into giving up their login as unauthorized, and consumer negligence can't widen liability (A-, E218). Paying a scammer yourself is generally "authorized" and not covered; Zelle's network has required banks to refund some impostor scams since June 2023 (B). The website claim of an Aug 1, 2026 rule could not be corroborated by any CFPB, Federal Reserve or Federal Register page. **Keep it unverified**, as the brief said.

**Gap 9: a range of views on policing and public safety.** Summaries of each side's strongest evidence:

| View | Evidence | Grade |
|---|---|---|
| Most people who call police are satisfied, with a gap by race | 19% of residents 16+ had police contact in 2022; 11% started it, and 46% of those did so to report a possible crime. **86% were satisfied** (white 88%, Black 82%, Hispanic 80%); 92% would call again (BJS 2022) | A (E226) |
| Most Black Americans want police to stay | 81% of Black Americans want police to spend the same time (61%) or more (20%) in their area; 19% less. All adults: 67% same (Gallup, 2020, over 30,000 online) | B (E227) |
| Trust differs by race and party | Local police confidence 74% overall, 77% white, 64% Black (Gallup, 2024 data, secondhand, no row of its own). Pew Feb 2025: 54% say police–Black relations are about the same as in 2020, 33% worse, 11% better; ratings of police accountability and equal treatment are higher than in 2016 | B-/B (E228) |
| More police reduce violent crime, and the costs fall unevenly | Each added officer prevents about 0.1 homicides, twice as much per capita for Black victims, but adds low-level arrests that fall disproportionately on Black residents: "over- and under-policed" (Chalfin and others, *AER: Insights* 2022) | B (E229) |
| Right of center | Across races, 9 in 10 oppose cutting police forces, and priorities are the same: violent and property crime (Cato, Ekins 2016). Manhattan Institute writers argue police numbers matter most; a Chattanooga poll (2024, read secondhand, no row) found half want more police, 1 in 10 fewer | B-/C (E231) |
| Alternatives for some calls | About 80% say mental health professionals, not police, should answer mental health crises; 72% view their local police favorably (NAMI/Ipsos, 2021, advocacy) | C (E232) |

**For Medianville:** this backs the brief's question 5 recommendation: police appear as one place people report to, with the time it takes. A report to police is a real, mostly satisfying transaction for most who make one, and most thefts aren't reported. People's reasons for not reporting, including distrust, stay their own choice. Rough count (estimate): 11% × 46% of about 77,000 adults is about **10 people a day reporting a possible crime** (a floor, since only the latest contact is counted). No patrols, stops or arrests in the core, which the evidence would make contested.

**Gap 10: people no survey reaches.** The NCVS and SHED interview households, so people without housing, in jail, in shelters or in group quarters (about 2,100 in Medianville) are outside them. Small studies find people without housing are victims of theft far more often (one UK study: 47 times the general rate; C, through the Australian Institute of Criminology, E233). No U.S. national rate. Medianville should say so rather than model it.

---

## 6. Still blocked from this session

| Host | Needed for | Status |
|---|---|---|
| www.epi.org, files.epi.org | EPI 2017 and 2026 pages | Cloudflare block / not allowed; figures confirmed through the Cleveland Fed |
| www.ftc.gov, consumer.ftc.gov | Testimony, older-adults report, 2025 data book, hold-law report | Refuse cloud sessions (403) / not allowed |
| www.gao.gov, www.dol.gov | GAO-26-108694, ERG 2014 report | Refuse cloud sessions (403) |
| journals.sagepub.com | Sharkey 2017 | Allowed but refuses cloud sessions (403) |
| www.nber.org, arxiv.org, smlr.rutgers.edu, www.ipr.northwestern.edu | Clemens and Strain, wage-reporting critics, Galvin | Not allowed |
| www.iii.org, nicb.org, news.gallup.com, www.cato.org | Insurance and policing figures | Not tried; read through search |

From a home connection, the most useful to read in full are Sharkey (does the property effect exist?), the FTC's 2025 data book, the ERG report and Clemens and Strain.

---

## 7. What this changes in the brief (for Jason; the brief itself is left as written)

1. **Reporting to police:** about 1 in 4 property crimes, not 2 in 10 (burglary 43%, other theft 19%, car theft 72%).
2. **SNAP card rule:** proposed Oct 23, 2026, not September.
3. **Sharkey:** don't cite a property-crime effect until the paper is read.
4. **Scams by income:** non-card fraud is more common at lower incomes (10% against 7%).
5. **Gap 1 now has a rate:** 3.5–6.8% of covered workers paid below minimum (Cleveland Fed 2025: 5% of nonexempt workers in the 10 largest states), about $110 a week; it misses overtime and tips.
6. **Gap 3:** well under 1 in 20 household thefts becomes an insurance claim; car theft is the case where claims are common.
7. **Gap 9:** a balanced set of sources now exists; it supports question 5's recommendation.
