# Medianville v9 brief: crime, fraud and trust (Dec 23, 2026)

**Status:** section 8 answered by Jason on Dec 24, 2026; see [decision 5.17](../story/decisions.md#517-what-the-crime-fraud-and-trust-work-covers), which wins where this brief differs. The rest is kept as written on Dec 23; corrections to its figures are in [the evidence write-up](../evidence/research-v9-trust-gaps.md#7-what-this-changes-in-the-brief-for-jason-the-brief-itself-is-left-as-written) and [#266](https://github.com/jas0nmjames/playground/pull/266).

**Built from:** `medianville-crime-fraud-and-trust-plan.md` (Dec 6), Jason's Dec 23 update, the repo's `development` branch at `dab8a67`, all 19 published days, and web research on Dec 23.

**How to read the figures**
- **Counted:** read from the published days or the simulator.
- **Sourced:** from a source linked in section 4.
- **Estimate:** a sourced national rate scaled to Medianville's 77,005 adults, 41,400 households (group quarters left out) or 45,037 employees, divided by 365. It assumes Medianville matches the national average.
- **Inferred:** my judgment, with no source behind it.

---

## 1. Goal

v9 should help someone see that an ordinary transaction rests on trust, what it costs when that trust is broken, and who does the work of repairing it. Most days, most transactions hold. When one doesn't, the person harmed spends time as well as money, and whether they are made whole depends heavily on how they paid and who stood behind the payment. The subject is the attempt that was interrupted and what happened next, not the offender.

**The finding that shapes this brief:** Medianville already shows the justice system but almost none of the harm. On March 3 it has 240 jail days, 33 court appearances and 35 court fines paid, and no theft from a household (counted). It has 55 card disputes that day, all of them "credit pending", and none is ever resolved (counted). v9's biggest gap is the repair, not the crime.

---

## 2. The original plan, checked

### What still holds
- **Victimization, not arrests,** as the basis for rates.
- **No stereotyping by district or group,** and showing wage theft and white-collar harm beside street theft.
- **The cost falls on the victim,** with the loss and the recovery work both shown.
- **An offender is a party only when the evidence supports it,** such as an employer, a business or an unknown scammer.
- **No moralizing and no fear framing.** Crime stays in proportion to the rest of the day.
- **Prevention counts as a job,** though it is now a later step (section 7).

### What is out of date

| The Dec 6 plan says | Now |
|---|---|
| Check what exists (V1) | Done here for the simulator and published days; see the next table |
| No card fraud appears in the run | Partly wrong. Card disputes exist and some describe charges the person never made. They aren't labeled as fraud and never end |
| Large scam losses are for adults 60 and older | Losses are drawn for adults of any age, with larger typical losses at older ages |
| Stolen benefits aren't mentioned | `snap_benefits_stolen` exists: 13 records across the 19 days |
| Add supports to the "what helped" draft list | That list has shipped. The lens has a What hurt / What helped / Both switch, a "mixed" label, and citywide entries. v9 adds entries to that structure |
| Build beside help between households (U5) | Help between households is built and published. v9 builds on it |
| Planning sits with 4c and 4d, building with wave 8 | Replaced by v9 and the rule that published days are rebuilt only with a release |
| Add "crime and fraud beyond scams" to the About page (V7) | Not done. It isn't in the About page's or the README's list of what the model can't see. It could go out with v8 |

### What the published days hold today (counted)

| Record | March 3 | All 19 days | What's missing |
|---|---|---|---|
| Scam attempt handled, no loss | 331 | 6,839 | Nothing; this is protection that worked |
| Scam loss | 7 | 58, about 3 a day | Reporting, recovery, and any effect on later bills |
| Card charge dispute | 55, of which 14 describe a store the person never visited | 1,012, about 53 a day | An outcome, and a label for which ones are fraud |
| SNAP benefits stolen | 0 | 13 | What the household did next |
| Car disabled by the lender, some in error | 0 | 33 | An apology, a fix or a refund when it was the lender's error |
| Theft, burglary, car theft, vandalism | 0 | 0 | Everything |
| Shorted pay | 0 | 0 | Everything. A "wage theft complaint" is one possible topic of a legal aid visit |
| Police | 0 | 0 | Appears only as a daily city cost, "not itemized" |

**One fix is needed first.** A scam loss's payment method and its story are picked separately, so a record can say "wire" in the text and "debit" in the data. Recovery depends on the payment method, so the two have to agree before v9 can show it.

### What help between households already covers
- **Neighbors stepping in:** `community.neighbor_help` already records favors between households. Bringing in a package or sitting with someone while they call the bank fits there. It needs a new reason and a link to the event, not a new kind of job.
- **Relatives stepping in:** `community.help_other_household` covers a daughter helping a parent freeze a card.
- **Money after a loss:** money from family after a bill shortfall is in the rebuilt days. A theft or scam that causes a shortfall can lead into it.
- **Rides:** help getting to work after a car is stolen fits the existing help jobs.
- **Organizations:** volunteering already places people in congregations, youth leagues and nonprofits, which section 6 draws on.

Not covered: anything a bank, employer, insurer, store, landlord or agency does to put things right.

---

## 3. Transactions to add or change

Names are working names. "Core" is the smallest useful version in section 7.

### When trust breaks

| Transaction | Who is involved | Record it leaves | How often in Medianville | Ordinary attempt it interrupts | When |
|---|---|---|---|---|---|
| **Card charge the person didn't make** (change) | Cardholder, card issuer, store | A dispute labeled as fraud, separate from billing mistakes | About 34 a day (estimate, from 16% of adults a year) | Paying for groceries or gas with a card that now has to be replaced | Core |
| **Scam loss** (change) | The person, an unknown party, the bank or payment app | A loss with a payment method that matches its story | About 11 a day lose money, against about 3 now; about 6 a day don't get it all back (estimates) | Paying a toll, answering the bank, taking a job, helping family | Core |
| **Theft from a household** | Household; police or insurer only if contacted | The loss, what was taken in general terms, and the time spent | About 10 a day (estimate) | Getting to work, receiving a delivery, using a bike or tools | Core |
| **Burglary or trespassing** | Same, plus a landlord if renting | The loss and the repair | About 1 a day (estimate) | Coming home; sleeping | Core |
| **Car stolen** | Household, police, insurer, employer | The loss, a report, and the trips that changed | About 5 a week (estimate) | Getting to work, school or a clinic | Core |
| **Vandalism** | Household or business | Repair cost and time | About 1 a day (estimate) | Using a car or opening a shop | Later |
| **Shorted pay:** missing overtime, tips, or a last paycheck | Worker, employer | A paycheck below what was earned, with the gap shown | **Not known yet** (section 4, gaps) | Paying rent from an expected paycheck | Core, once it has a rate |
| **Account opened in someone's name** | The person, a lender, a credit bureau | A bill or denial for an unknown account | About 1 a day (estimate) | Applying for an apartment, a phone or a loan | Later |
| **SNAP benefits stolen** (change) | Household, store, state agency | The existing failed purchase, plus the call and the answer | Keep the current rate for now | Buying the month's groceries | Core: the follow-up only |
| **Car disabled in error** (change) | Driver, lender | The existing failure, plus the fix | Keep the current rate, about 2 a day including late payments | Driving to work after paying on time | Later |
| **Store losses, check fraud, refund fraud** | Businesses, sometimes a customer or bank | A business loss, with no invented person | Not known | Keeping a shop open and stocked | Later |
| **Investment, title and contractor fraud** | Household, a business, a court | A large, rare loss | Not known | Saving, buying or fixing a home | Later |
| **Benefits paid wrongly** | Agency, sometimes a household or provider | A correction or repayment notice | Not known at household level | Relying on a benefit amount | Later; always labeled "payment error", not fraud |

### What protects people

| Transaction | Who is involved | Record it leaves | How often | Attempt it protects | When |
|---|---|---|---|---|---|
| **Scam attempt handled** (keep) | The person | The existing record | 331 on March 3 (counted) | Keeping their money | Already there |
| **Fraud alert** | Bank, cardholder | A text or call and a yes or no | About a quarter of account-misuse victims first hear from their bank (sourced). How many alerts stop a loss, or turn out false, isn't known | The purchase in progress | Core |
| **Good purchase wrongly blocked** | Bank, cardholder, store | A declined card, then a retry | Not known | Buying dinner or a bus pass | Later; needs a rate |
| **Someone interrupts a scam** | Teller, cashier, relative or neighbor | A canceled payment and the time given | Not known | Protecting savings | Core, as a few labeled estimates |
| **Neighbor takes in a package** (change) | Two households | A neighbor-help record | Part of neighbor help's existing hours, not added on top | Receiving a delivery | Core |
| **Locks, cameras, alarms, credit freezes** | Household, store or bureau | A purchase or a few unpaid minutes | Not known | Feeling safe at home | Later |

### What repairs trust

| Transaction | Who is involved | Record it leaves | How often | What it restores | When |
|---|---|---|---|---|---|
| **Credit posted after a dispute** | Bank, cardholder | Money back, temporary or final, or a denial | Close to the number of fraud disputes on a typical day (inferred) | The balance | Core |
| **Replacement card** | Bank, cardholder | A card in the mail, and autopays to update | Follows card fraud | Bills that pay themselves | Core |
| **Scam money returned, partly or not at all** | Bank or app, the person | An amount recovered, including zero | Varies by payment method (section 4) | Savings; rent money | Core |
| **Report made** | The person; police, bank or federal agency | Time spent and a report number | About 2 in 10 property crimes reach police, about 7 in 10 car thefts (sourced) | Being heard; an insurance claim | Core |
| **Insurance claim for theft** | Household, insurer | A payment less the deductible, or a decision not to file | Not known | The car or the belongings | Core, for car theft only |
| **Refund or replacement from a store** (change) | Store, customer | The existing return, linked to a missing package | About half of recent package-theft victims were made whole in one survey (weak) | The thing they ordered | Later |
| **Back pay** | Employer, worker, Labor Department or a legal aid office | A payment for earlier work | About 1 a week through the federal agency (estimate) | Pay that was earned | Core, with shorted pay |
| **Family money or a neighbor's time after a loss** (change) | Two households | The existing help records, linked to the loss | Follows losses that cause a shortfall | Rent, a ride, company | Core |

**Showing repair in one day.** A dispute can take weeks, and each typed day stands alone. On any day, some people should be at the start of a dispute and others at the end, as separate stories (inferred). Following one person from loss to repair needs the March month run.

---

## 4. Evidence

Grades follow the project's scale: **A** solid, **B** usable with care, **C** weak or secondhand. Web sources were read on Dec 23, 2026, some only in part, as noted.

### Rates that can be used

| What | Figure | Source and year | How solid |
|---|---|---|---|
| Property crime, all types | 111.2 per 1,000 households in 2025, down from 138.0 in 2024 | [BJS, preliminary NCVS 2025](https://bjs.ojp.gov/document/pvencvs25.pdf), Oct 2026 | **A-.** National survey that counts unreported crime. Preliminary; October and November 2025 are missing; final figures are due in 2027 |
| By type, 2025 | Burglary or trespassing 10.5; car theft 6.3; other theft 85.2; vandalism 9.2, per 1,000 households | Same | **A-** |
| By place, 2024 | Urban 181.6; suburban 96.1; rural 48.3 per 1,000 households | [BJS property crime summary](https://bjs.ojp.gov/document/propertycrime_2024.pdf), 2025 | **B** here. It comes from the older questionnaire, whose levels can't be mixed with the 2025 ones. Use the ratios only |
| Reported to police, 2024 | 19% of property crime without vandalism; 72% of car thefts; 19% of other thefts | [BJS, comparing the two questionnaires](https://bjs.ojp.gov/document/verncvsi24.pdf) | **A-.** Read in excerpt. The older questionnaire gives 30% overall |
| Fraud in the past year | 20% of adults: 16% card fraud, 8% another kind | [Federal Reserve, SHED 2025](https://www.federalreserve.gov/publications/files/2025-report-economic-well-being-us-households-202605.pdf), May 2026 | **A.** National survey |
| Fraud by income | 19% under $50,000; 21% for both groups above | Same | **A.** Close to flat |
| Losing money to non-card fraud | 65% of those affected lost money; 35% didn't recover all of it | Same | **A-.** Confirm the 35% uses everyone affected as its base; I read it that way |
| Typical loss | Median $500 before recovery and $30 after | Same | **A-.** Covers each person's latest incident |
| Recovery by payment method, median before and after | Debit card $300 to $0; payment app $500 to $200; bank transfer $2,000 to $100; crypto $1,200 to $900 | Same | **B+.** People could name more than one method |
| Identity theft in 2021 | 9.1% of people 16 and older; 0.6% had a new account opened | [BJS, Victims of Identity Theft 2021](https://bjs.ojp.gov/document/vit21.pdf), 2023 | **A-**, but five years old. Overlaps with card fraud, so don't add the two |
| Time to fix it | Mean 3.9 hours, median 1 hour, among those who resolved it | Same | **A-** |
| First warning | 27% of existing-account victims were contacted by a financial institution | Same | **A-** |
| Reported fraud, 2025 | 3 million reports and $15.9 billion in losses | [FTC testimony](https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-testifies-joint-economic-committee-agencys-efforts-combat-fraud), Mar 2026 | **B** for rates. People choose to report. Good for loss sizes |
| Age and fraud, 2025 | Adults 60+ report losing money at a 14% lower rate than younger adults; their median loss is about $900, and $2,000 at 80+ | [FTC, Protecting Older Consumers](https://www.ftc.gov/system/files/ftc_gov/pdf/2026-older-adults-report-10192026.pdf), Oct 2026 | **B+.** Extends E160 |
| Back pay recovered | $259 million for 176,957 workers in fiscal 2025, about $1,465 each | [EPI, using Labor Department data](https://www.epi.org/publication/nearly-1-billion-in-stolen-wages-was-recovered-for-workers-in-2025/), 2026 | **A** for recoveries. It says nothing about how often pay is shorted |
| Dispute rules | A bank that needs more than 10 business days to look into an error generally has to credit the account meanwhile | [CFPB, Regulation E](https://www.consumerfinance.gov/rules-policy/regulations/1005/11/) | **A.** Check for changes before building |
| Stolen SNAP benefits | Federal money no longer replaces benefits stolen after Dec 20, 2024 | [USDA](https://www.fns.usda.gov/snap/sunset-stolen-benefits-replacement-plan), Dec 2024 | **A.** Check for changes; a card-security rule was proposed in Sept 2026 |
| Payment errors in federal programs | $186 billion in fiscal 2025, about 82% of it overpayments | [GAO](https://www.gao.gov/products/gao-26-108694), Apr 2026 | **A** for the total. It isn't a fraud figure |
| Social trust | 34% of adults say most people can be trusted | [Pew](https://www.pewresearch.org/2025/05/08/americans-trust-in-one-another/), 2025 | **A-.** [Another Pew survey](https://www.pewresearch.org/short-reads/2025/12/01/where-most-people-trust-others-and-where-they-dont-around-the-world/) the same year found 55%, so quote the survey with the number |
| Community groups and crime | Each 10 more community nonprofits per 100,000 people went with a 4% lower property crime rate and 6% lower violent crime rate, across 264 cities | [Sharkey and others](https://doi.org/10.1177/0003122417736289), 2017 | **B+.** Peer reviewed and designed to test cause; one study; abstract and summaries read |

### Where sources disagree
- **Package theft.** [One private survey](https://www.safewise.com/research/porch-pirate-package-theft/) puts it at about 104 million packages a year, and the Postal Service's inspector general is [cited](https://porchpirateprotection.com/2026/03/27/porch-pirate-statistics-2026/) as estimating at least 58 million. The victimization survey counts 11.4 million "other thefts" of every kind. The first two would mean roughly 50 to 90 stolen packages a day in Medianville, against about 10 thefts of any kind. **Recommendation:** keep packages inside the survey's total and label their share an estimate.
- **Refunds for stolen packages.** The "about half" in section 3 is a LendingTree survey (56% got a full refund or replacement), read [secondhand](https://conservativedailynews.com/2026/12/porch-pirates-took-an-estimated-7-7-billion-in-packages-but-most-victims-get-their-money-back/). Grade C.
- **Shoplifting.** The main retail group stopped publishing its yearly loss figure and [withdrew its claim](https://www.brennancenter.org/our-work/research-reports/myth-vs-reality-trends-retail-theft) about organized theft. Don't build store losses on it.
- **Shorted pay.** The $50 billion a year estimate applies a 2008 survey of low-wage workers in three big cities to the whole country. Don't use it to set a rate.

### Gaps
1. **A national rate for shorted pay.** This is the most important gap, because without it v9 shows theft from homes and not theft from paychecks. EPI's [2017 study](https://www.epi.org/publication/employers-steal-billions-from-workers-paychecks-each-year/) of minimum-wage violations is the place to start; look for newer academic work and for critics of the method.
2. **How often protection works:** scams stopped by a teller, cashier or relative, and losses stopped by an alert. Also how often good purchases are blocked.
3. **Insurance claims for theft,** and how many people decide not to file.
4. **Fraud by race, disability and language.** The Federal Reserve's fraud section doesn't break results out by race.
5. **Household spending on prevention.**
6. **Check, investment, title and contractor fraud** at household level.
7. **Theft from small businesses** measured by asking the businesses.
8. **Any 2026 change to bank refund rules for scams.** One website describes new rules, but I couldn't confirm it with an official source. Treat it as unverified.
9. **A range of views on policing and public safety,** which the original plan asked for. I didn't research this.
10. **People no survey reaches,** including people without housing, in jail, or wary of contact with authorities.

---

## 5. Risks

| Risk | Where it could happen | How to avoid it |
|---|---|---|
| **Marking a neighborhood as dangerous** | Downtown's survey rate is higher, and the city shows records in place | Set theft by broad type of place only, never by district character, income or race. Larkin and Fox Hollow get the same suburban rate. No heat map, no crime score, and no "safest" ranking |
| **Implying who commits crime** | Any offender shown or described | Household theft has an "unknown party". No figure, description or name. The background crowd never plays a part |
| **Race read as a cause** | Race is only a label in this simulator | Don't vary any v9 rate by race. Say on the About page that the model can't yet show how discrimination affects fraud, credit or policing |
| **Only street crime counts** | Wage and white-collar harm have weaker data | Don't ship household theft without shorted pay. If it still has no rate, show a small number of labeled estimates and say why |
| **Blaming the victim** | Scam text, and tips that sound like corrections | Keep the voice of today's job statement: the person was trying to do the right thing. No "fell for" or "should have". Not reporting is a choice people have reasons for |
| **Older people as easy marks** | Age and scam losses | Show that older adults report losing money less often but lose more when they do. Show them spotting scams, which the days already do |
| **Reading as a how-to** | Scam and theft text | Say what the person saw and what helped. Leave out scripts, tools, sequences, ways around checks, and which protections are weakest. Never explain how cards or benefits are copied |
| **Payment errors read as cheating** | Benefits records | Call them payment errors, and don't tie them to a type of household |
| **Fear** | Many red marks on one day | Keep proportion visible: about 13 household property crimes a day among 212,000 records. Show repair wherever harm appears |
| **Neighbor help turning into suspicion** | "Watching the street" | Neighbors help the person harmed. They don't watch or report strangers |
| **Accusing a business** | Shorted pay and lender errors | Only invented organizations, spread across industries as the evidence supports, with honest mistakes included |

---

## 6. What people would see

Words only. Wireframes come before any of this is built.

**In the city**
- A harm appears as an interrupted attempt at the person's home, shop or stop: "Tried to drive to work. The car was gone." It uses the failure mark people already know, with no new crime symbol.
- When repair is on the same day, the two are connected, so opening one shows the other: a card turned down at the pharmacy, a call to the bank, a neighbor's ride.
- Neighbor and family help keeps the look it has now. A package taken in next door is as visible as one taken.
- Nothing shades a street or a district by crime.

**In the data explorer**
- A filter for trust, with three plain choices: broke, held, repaired.
- On each record: what was being attempted, what was lost, what came back, and the minutes it took. "Not recovered" and "not reported" are written out.
- A person's day reads as one story, including the bill that went unpaid because of the loss.
- Estimates carry a label and their source.

**In the Systems lens**
- **What helped, citywide:** the right to dispute a charge, beside deposit insurance. It says who is left out, starting with people whose stolen SNAP benefits aren't replaced and people who paid in a way that is hard to reverse.
- **Mixed:** social trust. It makes everyday dealings easier, and where it is low there are often good reasons in how people and institutions have treated them.
- **What helped, by block:** community groups, congregations and youth leagues already in the city, with the research noted as one strong study.
- **What hurt:** weak odds of recovering lost pay, and distance from a bank branch, where a block's existing history supports them.
- Loops are labeled as hypotheses, one in each direction: a loss leads to a missed bill and a fee; a quick refund keeps the bill paid. People's choices stay visible, including the choice not to report.

---

## 7. Smallest useful version, then the rest

### Core: "What happens after"
1. **Card fraud from start to finish:** alert, dispute, credit or denial, new card.
2. **Scam losses at a realistic number,** with recovery that depends on how the person paid.
3. **Household theft:** the three theft types in section 3, with reporting and time spent.
4. **Shorted pay and back pay,** once there is a defensible rate or a clearly labeled small estimate.
5. **People stepping in,** using the help records that already exist.
6. **Three or four lens entries,** and the trust filter in the data explorer.
7. **About page:** what v9 covers and what it leaves out.

This is useful alone because it answers one question: when a transaction goes wrong, who makes it right, and who doesn't get made whole?

**Order of work:** close evidence gaps 1 to 3, get Jason's answers, write the design with targets, make wireframes, build, run a trial with everything switched off by default, rebuild all the days once, then have a fresh reader do the bias review (V6).

**Limits on the build**
- New records should come from their own random stream, as the help jobs did, so existing records and most of the hand-written sample stay as they are. Extra scam losses should be added there too, because changing today's scam odds would probably shift other records (inferred from the code).
- The v9 rebuild also carries the evidence already waiting. That set changes 4 of the 300 hand-written records.
- The new records need their own hand-written examples and a check for blame, stereotypes and how-to detail.

### Can wait
- Following one person through weeks of repair, in the March month run.
- Store losses, check fraud, vandalism, and accounts opened in someone's name.
- Investment, title and contractor fraud.
- Prevention spending and blocked good purchases.
- Police, court and insurance costs shared by everyone.
- Payment errors in benefits.
- Links to the people, planet, profit overlay.
- Race and unequal treatment as mechanisms, in v3 of the simulator.

---

## 8. Questions only Jason can answer

1. **Is v9 one big rebuild, with the fraud and trust work and the waiting evidence together?**
   Recommendation: yes. It is one change to the days, the samples and the captures. Leave out births by mother's age, since it would replace 133 hand-written records.

2. **Does v9 leave out violent crime?**
   Recommendation: yes, and say so on the About page. The survey rate would mean about 6 incidents a day in Medianville, most of them simple assault (estimate). It deserves its own research and care, and it doesn't fit a project about transactions as directly. Leaving it out silently would mislead people.

3. **Can theft vary by type of place?**
   Recommendation: yes, using three broad types: urban, suburban and rural. A flat rate would be wrong, and a finer one would invent differences between neighborhoods. You would also need to say whether Ashford counts as urban or suburban. I lean suburban, since it is a smaller satellite city.

4. **Does shorted pay have to ship with household theft?**
   Recommendation: yes, even if it holds up v9. Otherwise the city shows harm to homes and stays quiet about harm to workers.

5. **How should police appear?**
   Recommendation: as one place people may report to, with the time it takes and whether it led anywhere. No patrols and no arrests in the core.

6. **How far should the city go in showing a loss that is never repaired?**
   Recommendation: show it plainly, with no hopeful ending added. The evidence says many people don't get everything back.

7. **What should the theme be called in public?**
   Recommendation: lead with trust, for example "When trust breaks, and who repairs it". "Crime" in the title sets an expectation of a crime map.

8. **Should the About page name this gap now, with v8?**
   Recommendation: yes. One line, such as "theft, most fraud and unpaid wages", closes V7 and is honest about the version people will see first.
