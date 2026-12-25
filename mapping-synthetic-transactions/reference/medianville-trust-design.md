# When trust breaks, and who repairs it: design and targets

December 24, 2026. The design step for the crime, fraud and trust work ([decision 5.17](../story/decisions.md#517-what-the-crime-fraud-and-trust-work-covers), [brief](medianville-v9-crime-fraud-trust-brief.md)). It says which records the simulator will make, how many, and what each number rests on. Decision 5.17 wins over the brief, and the [evidence write-up](../evidence/research-v9-trust-gaps.md) corrects the brief's figures. The build sits behind one switch, `TRUST`, off by default, so the published days don't change until the one rebuild.

**Labels:** *sourced* = a rate from a source, scaled to Medianville. *Estimate* = no source sets it; it is a choice, and the record's assumptions row says so.

**Bases:** 74,906 adults outside group quarters, 41,400 households, 45,037 employees. No survey here covers people in jail, nursing homes, dorms or shelters, so they get none of these records, and About should say that.

---

## 1. Rules the build has to keep

1. **Existing records stay put.** Everything new comes from its own random streams and runs after the help jobs, the way the help jobs did (decision D8 there). Three kinds of existing record change on purpose, in their words, tags or links only: card disputes (the fraud tag follows the reason, not a coin flip), scam losses (the story matches how the person paid), and a few neighbor-help records a day (their reason becomes the loss they answer).
2. **Rates vary only by what 5.17 allows.** Theft varies by urban (Downtown), suburban (inner, outer and Ashford) and rural (Dunmore and open country). Nothing varies by race. Theft doesn't vary by income. Scam risk varies by income and age, because the survey measured it (E191, E200).
3. **No violent crime, no patrols, no arrests, no description of who did it.** Theft has no other party at all. Scams keep the existing "Unknown party".
4. **Money moves only when it moved today.** The value of a stolen bike is on the record as `amount_gross`, with nothing paid. A paycheck that came up short keeps the pay that arrived; the gap is a separate record. Refunds go into the person's account, and every household still reconciles.
5. **Beginnings and endings are different people.** A dispute takes weeks, so on any day some people start one and others hear the answer. No record claims to follow one person across days. Banks, insurers and agencies answer on business days only, so each has about 1.5 times the daily average.
6. **Voice.** The person was trying to do something ordinary. No "fell for" or "should have". Not reporting is a choice, stated without a reason we don't know. Nothing explains how a theft or scam is done.

---

## 2. The records

### Card fraud, start to finish

| Record | A day | Basis |
|---|---|---|
| `money_services.card_charge_dispute`, for a charge the person never made | **33** (about 14 exist now, 19 added) | *Sourced:* 16% of adults a year (E191) |
| `money_services.fraud_alert`: the bank asks first | **9** of those 33 | *Sourced:* 27% first heard from their bank (E196) |
| `money_services.dispute_answered`: money back for good, or not | **about 72**, one ending for each dispute of any kind that starts | *Inferred:* endings match beginnings. Not fully made whole: 9.4% on credit cards, 18.5% on bank cards (*sourced*, E234, applied to every dispute) |
| `money_services.replacement_card_set_up`: new card in the mail, autopays to move | **33** | *Inferred:* one for each fraud dispute |

Someone who waited more than 10 business days already has a temporary credit (E218), so most good endings move no money today. When a claim is denied, the temporary credit goes back out.

### Scam losses

| Record | A day | Basis |
|---|---|---|
| `money_services.scam_loss` | **10.7** (about 3 exist now, 8 added) | *Sourced:* 8% of adults had non-card fraud and 65% of them lost money (E191, E192) |
| `money_services.scam_reported_to_bank` | **about 5**, two thirds of the new losses | *Sourced:* 67% contacted their bank (E197). Losses that already existed get no call |
| `money_services.scam_claim_answered`: all, some or none came back | **10.7** | *Sourced:* 54% of people who lost money didn't get all of it back (35 of 65, E192) |

- **How people paid** (new losses): debit card 41%, payment app 29%, bank transfer 13%, crypto 9%, rescaled to 100% (E193).
- **Typical loss:** $300 debit, $500 payment app, $2,000 bank transfer, $1,200 crypto (brief section 4). A loss can't be more than the person has, so the city's median will land lower.
- **Not made whole, by payment:** debit 40%, payment app 66%, bank transfer 51%, crypto 83%. E193 gives these as shares of everyone affected (31, 52, 40 and 65%), and they average 42% where the survey's own total is 35%, because a quarter of people named several methods. They are scaled down together so the total is 35 of the 65 who lost money (E192). The first trial used them unscaled and came out at 66%.
- **Who:** 10, 8 and 7 in 100 by household income (under $50,000, to $100,000, above). Adults 60 and older lose money 14% less often, and more each time.

### Theft

| Record | A day | Basis |
|---|---|---|
| `housing.theft_from_home`: a bike, a package, tools, a phone | **9.7** | *Sourced:* 85.2 per 1,000 households a year (E185) |
| `housing.break_in` | **1.2** | *Sourced:* 10.5 (E185) |
| `transportation.car_stolen` | **0.7**, about 5 a week | *Sourced:* 6.3 (E185) |
| `civic_legal.police_report` | **2.8**, about 1 in 4 | *Sourced:* break-ins 43%, cars 72%, other theft 19% (E187) |
| `civic_legal.police_report_followup`: did it lead anywhere? | **2.8** | *Inferred* count. 17% solved is *sourced* (E235) |
| `transportation.car_theft_claim` | **0.4** filed, **0.4** paid (a claim follows a police report) | *Sourced:* 79% of drivers carry the coverage (E211). Claims for other theft are well under 1 in 20, so they are left out |

- **By place:** the survey's 181.6, 96.1 and 48.3 per 1,000 households, used only as ratios, then scaled so the city meets the national rate. Every household within a type has the same chance; only households with a car can lose one.
- **What was taken and its value** are *estimates*. Packages stay inside the survey's total.
- A car is found gone only when nobody in the household drives later that day, so no record contradicts it.

### Shorted pay

| Record | A day | Basis |
|---|---|---|
| `income.pay_came_up_short`, linked to the paycheck | **about 95 on March 3**, several hundred on a Friday payday | *Sourced range:* 3.5 to 6.8% of workers. Set at **4.4%**: 5% paid below minimum, 85 to 91% of that a likely violation (E201) |
| `income.back_pay` | **about 1 a week**, about $1,465 | *Sourced:* E205 |

- **How much:** an average of $110 for each week the check covers (E201), never more than 35% of the check.
- **Who:** weighted to the lowest-paid third, where the rate is about 11.5% (E203). Federal, state and local government employers are left out (*estimate*: the source doesn't split them).
- **Partial, and labeled so.** The source counts pay below the minimum wage. It misses unpaid overtime and kept tips.
- **One mismatch to say out loud.** Medianville's wages run about 14% high ([config.py](../sim/medianville_sim/config.py), `WAGE_SCALE`), so almost nobody's hourly rate is near a minimum wage. The city borrows the survey's *share of workers* and *dollars missing*, and shows the gap as hours worked but not paid. It never says "below minimum wage".
- What workers do about it has no source, so the record doesn't say.

### Who steps in

| Record | A day | Basis |
|---|---|---|
| `money_services.scam_interrupted`: a teller, a cashier or a relative | **2** | *Estimate.* No rate exists (gap 2) |
| `community.neighbor_help`, now answering a loss | **3** | *Estimate.* Existing visits get a new reason, so help hours don't change |
| `community.neighbor_help`, a package taken in | **6** | *Estimate.* Same |
| `money_services.p2p_transfer`, money from family after a scam empties the account | **under 1** | *Estimate,* borrowing the 27% used for bill shortfalls (E107) |

### Stolen SNAP benefits

`public_services.snap_theft_call` follows each existing `snap_benefits_stolen` record: a new card, and no replacement of the money (E219).

---

## 3. Targets

The evidence checks report these with the others (`TR-` rows in [evidence_targets.csv](../sim/evidence_targets.csv)), averaged over the typed-day year.

| Id | Measure | Target |
|---|---|---|
| TR-01 | Fraud disputes a day | 28 to 38 |
| TR-02 | Scam losses a day | 9 to 12.5 |
| TR-03 | Scam claims not fully repaid | 48 to 60% |
| TR-04 | Household thefts a day (three kinds) | 10 to 13.5 |
| TR-05 | Urban theft rate over suburban | 1.6 to 2.2 (survey 1.89) |
| TR-06 | Rural theft rate over suburban | 0.35 to 0.65 (survey 0.50) |
| TR-07 | Thefts reported to police | 19 to 31% (survey 25%) |
| TR-08 | Paychecks that came up short | 3.5 to 6.8% |
| TR-09 | Average gap for each week of pay | $95 to $125 |
| TR-10 | Card disputes not fully made whole | 9 to 19% |

Thefts are few on any one day, so TR-04 to TR-07 are checked on the whole year of typed days, not on March 3.

---

## 4. What this leaves out

Violent crime; vandalism; accounts opened in someone's name; store losses; check, investment, title and contractor fraud; prevention spending; good purchases wrongly blocked; benefit payment errors; people in group quarters; and any effect of discrimination on fraud, credit or policing. About lists these when the release ships.

## 5. Order

This design, then wireframes for Jason, then the simulator with `TRUST` off and a trial. The screens follow his picks (Dec 24: the ledger, then what happened next, and the Trust filter; [decision 3.80](../story/decisions.md#380-a-trust-record-opens-as-a-ledger-then-what-happened-next)).

**How the screens and counts sort them:** *Broke* is a loss, *Held* is something that stopped or caught one, and *Repair* is a report, an answer or a neighbor stepping in. A scam loss counts as a failure in the city, the explorer and the run's summary alike. On the March 3 trial that is 157, 348 and 216 records.

 The published days were rebuilt with it on Dec 24 ([decision 5.19](../story/decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)).
