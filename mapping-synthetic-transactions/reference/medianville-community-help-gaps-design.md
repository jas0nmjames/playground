# The community help still missing: design

December 24, 2026. **Approved by Jason and built the same day** ([decision 5.18](../story/decisions.md#518-help-from-others-is-part-of-a-households-day)). The household's day is in the city and the data explorer; the new records (`HELP_GAPS`) are in the published days since the Dec 24 rebuild ([decision 5.19](../story/decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026))../sim/evidence/results/v2_help_gaps_trial_typed_days_2027/scorecard.md). It compares the Dec 2 plan ([help between households and blind spots](medianville-community-help-and-blind-spots-plan.md)) with what the simulator and the city have now, and says what to add in the release's one rebuild. The [project plan](medianville-project-plan.md) wins where the two disagree.

**Labels:** *counted* = read from the published days. *Sourced* = from a source, scaled to Medianville. *Estimate* = no source sets it.

**In short:** most of the Dec 2 plan is built. Two kinds of help are absent, savings circles and mutual aid. The rest is help the city already implies but doesn't show: who drove, who was helped, and what happened when nobody could drive. This design adds about 410 records to a weekday and mixes help from others into the household's day.

**Changed Dec 24 at Jason's direction:** savings circles and mutual aid are in (they were left out for lack of a national rate), and help received is part of the day with a filter, not a section of its own.

---

## 1. The Dec 2 plan against today

| The plan asked for | Now |
|---|---|
| Watching another family's children, sitting with a neighbor's parent | Built: `community.help_other_household`, `community.neighbor_help`, `care_and_household.caregiving_visit` |
| Tasks at another home | Built, as tasks inside those jobs: repairs, yard work, moving furniture, forms |
| Volunteering through an organization | Built: 4,205 shifts on March 3 (counted). Two mismatches with the services people receive (section 2.4) |
| Money between households after a shortfall | Built, on since the Dec 23 rebuild |
| **Rides** | **Half there.** People get rides; the driver isn't recorded (2.1) |
| **A "help given / help received" view per household** | **Missing.** A household's day lists only what its own people did (2.2) |
| Help after a bad event | Thin. 10% of help between relatives and neighbors on March 3 points to the event it answers, all of it school pickups (399 of 3,977, counted). The help jobs design aimed for about a third (2.5) |
| **Savings circles** | **Missing** from the records, though Larkin's lens describes them (2.7) |
| **Mutual aid: lending tools, meal trains, passing things along** | **Missing** (2.8, and 2.5 for meals) |
| Free professional skills | No separate job. The Dec 15 design folded it into general help, and no rate was found since. Leave it there |
| Reciprocity | Ties run one way: of 91,168 ties to relatives in `persons.csv`, 2 are listed by both people (2.3) |
| "What Medianville can't see yet" on About | Built. One line changes when this ships (section 6) |
| The people ledger in the triple bottom line overlay | Later, with that overlay. Not in this release |

---

## 2. What to add

### 2.1 Name the driver, and show the appointment nobody could drive to

**Today (counted, March 3).** 3,021 records were reached by "a ride from family or friend", and 2,456 people took one. Most live in a household with no car, so the driver came from somewhere else. The city never says who. When someone calls around for a ride, the text names "a daughter" or "a neighbor" whether or not the person has one.

And nobody ever misses an appointment for lack of a ride, which is why the plan's last open help item (a ride that saves an appointment) had nothing to attach to.

| Record | A weekday | Basis |
|---|---|---|
| `community.help_other_household` or `community.neighbor_help`, "a ride to…", linked to the trip | **about 215** | *Counted* from March 3: 197 people from homes with no car were ridden to health care or a pharmacy, and 177 have a relative or neighbor who could have driven; so do 37 of the 46 who found a ride by phone. Driver: a relative with a car if there is one, else a neighbor |
| `health.appointment_missed_no_ride`, a failed attempt | **about 15** | *Sourced:* 5% of adults went without needed care in a year for lack of transportation, 13% without a car and 4% with one ([Urban Institute, June 2022 survey](https://www.fiercehealthcare.com/payers/one-five-adults-without-car-transit-access-report-deferring-care-survey-finds)). 5% of 74,906 adults, once each, over about 255 weekdays |

- **Only errands like these count as help.** Someone sharing a ride to a restaurant or a store may just be going along, so shopping and meals keep their travel mode and get no driver record. About 90% of household riders to any errand have a relative or neighbor with a car in the data (1,994 of 2,185 households, counted). Where there is nobody, the record stays as it is.
- **If the rider's own household has a car,** the driver is assumed to live there and no record is added.
- **Hours stay in range.** Expect 150 to 250 hours of driving and waiting a weekday (*estimate*, from the trips' miles). Help stands at 0.144 hours a person against a ceiling of 0.15, which leaves about 480 for everything here. If a trial goes over, routine help to adults comes down to match.
- **Missed care varies only by car ownership.** Income and place follow from who has a car. Nothing varies by race. The survey asked about care people went without, not about a booked appointment, so 15 a day is the nearest measure and is labeled so.
- **Voice.** "Could not get to a clinic appointment: nobody was free to drive." The record doesn't say what it did to the person's health.

This closes the plan's open item without changing any existing appointment.

### 2.2 Show the help a household received

**Today (counted, March 3).** 5,554 of 43,499 households (13%) got unpaid help from another household. Their own day in the city, and their page in the data explorer, leave it out. It shows only on the page of the person helped.

**Proposal (Jason, Dec 24).** Help from others goes into the day's one list, in time order, marked "From another household" and linking to the person who gave it. A filter above the list offers *Everything*, *This household* and *Help from others*, and appears only when there is something to filter. The tiles keep counting only what the household did itself. The explorer's household page works the same way. Wireframe: [labs/help-received/](../labs/help-received/wireframes.html).

This needs no new data, so it can be built now, apart from the rebuild. It also makes help run both ways: household H05089 got two visits on the morning of March 3 and answered phones for free tax help that afternoon.

### 2.3 Let ties run both ways

If a woman's record lists her mother, her mother's should list her. `persons.csv` gets the missing half of each tie, worked out from the ties that exist, with no new random draw. Neighbor ties stay as they are: who you'd help and who'd help you can differ.

The day's draws keep using the old lists, so no existing help record moves. The new drivers (2.1) use both directions. A survey of people 50 and older in 17 European countries found high reciprocity in neighbor help (about 6% gave and 4% received; [abstract only](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8022689/)). It supports the direction, not a rate.

### 2.4 Match volunteers to the services they run

| Mismatch (counted) | Fix |
|---|---|
| **Too many tax volunteers.** 108 people volunteered at Free Tax Help on March 3, when it prepared 54 returns; on March 2, 151 for 43. Nationally [84,500 volunteers prepared nearly 2.9 million returns](https://www.irs.gov/newsroom/the-irs-seeks-community-partners-and-volunteers-to-support-free-tax-services) in the 2026 season, about 34 each | Cap the day at one volunteer for every three returns (*estimate*: about ten shifts a season), and move the rest to other open organizations. Total volunteering doesn't change |
| **Meals with no driver.** On four of the 19 days (July 5, October 9, 10 and 11) about 350 home-delivered meals arrive "by a volunteer driver" while Senior Services is closed and has no volunteers | No deliveries on days it is closed |

The 54 returns look high too: the national total scaled to 100,000 people is about 850 in a whole season. That is an existing rate, outside this design. Worth checking at the next evidence pass.

### 2.5 Link help to a birth or a hospital stay

About 22 households a day have a birth or a hospital admission (3 and 19 on March 3, counted). For about one in three, a relative or neighbor brings a meal or minds the children: **about 7 records a day**, each linked to the event. The one in three is an *estimate*; no survey found gives a rate. This is as close as the records come to a meal train.

### 2.6 Text repair

84 ride searches across the 19 days have a blank where the destination should be ("Could not find a ride to : there was not enough money to cover it"). They follow an empty gas tank, so the text should name work or the errand the person was leaving for.

### 2.7 Savings circles

A savings circle (tanda, susu, hui) is a group whose members each pay in on a schedule and take turns receiving the whole pot.

**How sure this is.** There is no national rate, so **how many households belong is an estimate**, set low on purpose. The amounts come from a real study. In the [U.S. Financial Diaries](https://www.usfinancialdiaries.org/blog/2015/3/5/creating-an-income-spike-part-ii-savings-groups), 22 of 244 low- and moderate-income households (9%) were in a savings group, about two-thirds of them immigrants. The typical payment was $100 and the typical payout $1,000. The study oversampled immigrants and says its shares likely run well above the country's.

| | Value | Basis |
|---|---|---|
| Households in a circle | **about 1,070, or 2.6%** | *Estimate:* 10% of the 7,261 immigrant households and 1% of the other 34,139. That keeps the study's two-thirds and stays well under its 9% |
| Circles | about 107, with 10 members each | $1,000 divided by $100 |
| Schedule | a third each weekly, every two weeks and monthly | The study names all three. The even split is an *estimate* |
| `money_services.savings_circle_payment` | **about 88 a day** | Follows from the rows above |
| `money_services.savings_circle_payout` | **about 9 a day** | One for each circle that meets |

- **It works within one day.** When a circle meets, its members pay in and one takes the pot, so the money out equals the money in, and the city shows the whole exchange. The text can say "round 4 of 10". The March month run could follow a circle from round to round.
- **Not a stereotype.** Membership doesn't vary by race, language, religion or neighborhood, and circles appear in every district. It isn't treated as a substitute for a bank: in one survey of African immigrants, 92% of members had bank accounts ([Ibrahim 2020, cited by Harvard's housing center](https://www.jchs.harvard.edu/sites/default/files/research/files/harvard_jchs_immigrant_homeownership_cornelissen_pack_2023.pdf)). The variation by immigrant household is the one the study measured.
- **Money still reconciles.** The organizer keeps the pot for the evening (another member does when it is the organizer's turn). A member who can't cover the payment has it fronted by the organizer, recorded as money between the two (*estimate*: only when the account is short).
- **In the lens:** Larkin's "Savings circle payments" pattern gets real records, so it no longer says "not in the simulator".

### 2.8 Mutual aid

Here, mutual aid means neighbors who keep a standing group, often a group chat, and pass help around it: someone asks, someone answers, and next time it goes the other way. It differs from neighbor help, which is one person helping another, and from a pantry, which is an organization serving people.

**How sure this is.** The best figure is weak: 11 to 12% of adults took part in a mutual aid network in the year before fall 2020, from an online survey with 152 participants in a pandemic year (E183, grade C). Two solid figures sit around it: 54.3% of people exchange favors with neighbors in a year, and 23.3% took action with neighbors for their community (E173, grade A). So **the size is an estimate**.

| | Value | Basis |
|---|---|---|
| Adults in a group | **6%, about 4,500** | *Estimate:* half the pandemic-year figure. Drawn from people already marked as neighbor helpers |
| Groups | about 225, of about 20 people who live near each other | *Estimate* |
| `community.mutual_aid` | **about 75 exchanges a day**, 150 people | *Estimate:* each member gives or receives about once a month |

- **What is passed along:** groceries or a cooked meal, a borrowed tool, children's clothes, a ride, an hour of child care. The mix is an *estimate*.
- **Both directions.** Any member is as likely to receive as to give, and the record names both. No one is cast as the helper or the helped.
- **Hours:** about 40 a day, inside the help total (section 5).
- **No difference by race or place.** The 2020 survey leaned younger, Southern and toward people of color, but 152 people is too few to set rates by group.

Pass E's rule was to give mutual aid no rate of its own. This replaces it, with the estimate labeled in the run's assumptions and on About.

---

## 3. What to leave out, and why

- **Church ride lists as their own job.** The rides in 2.1 cover the need. No record will say a church arranged one.
- **Community fridges, sharing shelves and group cash funds.** These are mutual aid too, but a fridge needs a place on the map and no source gives amounts for a cash fund. Good candidates for the next simulator version.
- **More help after storms.** Likely true, but no source gives a size. The storm day keeps the ordinary rate.
- **"Sending money to family" that goes to someone with no family tie.** On March 3 these payments go to random adults. Rerouting the money would change balances and move other records, so it waits for the next simulator version.

---

## 4. Where this meets the crime, fraud and trust work

Checked against the trust design (`reference/medianville-trust-design.md`, in [#280](https://github.com/jas0nmjames/playground/pull/280)) as of Dec 24.

| Shared ground | Who owns it |
|---|---|
| **A neighbor or relative helping after a loss** (up to 4 a day) and **a package taken in** (6) | Trust. It gives existing neighbor visits a new reason, so it adds no hours |
| **Family money after a scam** | Trust, using the family-money step that exists |
| **Rides, births, hospital stays, savings circles and mutual aid** | This design. It adds records, so it carries the hours check for both |
| **Showing the help** | The household's day (2.2) will also show help after a theft or scam. Trust's "What happened next" stays on the record of the loss |
| **A ride after a stolen car** | Neither, for now. At under one car a day, trust can call this design's driver step if it wants one |

**To avoid collisions:** this stage runs after trust's, on its own random streams, and never touches a help record that already has a link. Both must be in the same trial before the rebuild, because both draw on neighbors' free time.

---

## 5. How it would be built

- One switch, `HELP_GAPS`, off by default like the others, so the published days don't change until the rebuild.
- New records come from new random streams after everything else. Existing records change in four ways only: volunteer shifts moved off tax help, meals dropped on closed days, the blank ride text, and ride text renamed to match the driver.
- **Hand-written sample:** on March 3 it holds 3 volunteering records and 1 ride search that could be touched. The trial says which, if any.
- About a dozen of the new records, across every kind, get written by hand and read fresh, as before.

**Targets for the trial**

| Check | Target |
|---|---|
| Help to other households (PE-01) | stays in 0.13 to 0.15 hours a person on a weekday |
| People helping (PE-02) | stays in 6.6 to 7.7% |
| Volunteering (PE-04, PE-05) | unchanged |
| Health and pharmacy rides for people from homes with no car, with a named driver | 85% or more |
| Appointments missed for lack of a ride, weekday | 11 to 19, with the no-car rate about three times the rate with a car |
| Tax volunteers for each return | 0.25 to 0.45 |
| Meals delivered on a day with no volunteers | 0 |
| Savings circles | money paid in equals money paid out, every day and circle; 1.5 to 4% of households belong; 55 to 80% of them immigrant households |
| Mutual aid | 50 to 100 exchanges a day; over the typed-day year, no group's members give more than twice as often as they receive |
| Every new unpaid help record | two different people, no money |
| Equity table (`tools/equity_audit.py`) | no new gap by race or language beyond what car ownership explains; reported either way |

**Order:** the household's day any time after approval. Then the switch and a trial together with trust's, then the one rebuild.

---

## 6. What changes in words when it ships

- **About,** "What Medianville can't see yet": the ride that saves an appointment comes off the list. "Each day's help starts fresh, so it never adds up across months" stays.
- **About:** savings circles and mutual aid are in, and how many people take part is an estimate because no national count exists.
- **Lens:** Larkin's savings circle pattern points to real records.
- **Data dictionary:** relatives listed both ways, and the new missed-appointment kind.

## 7. How sure the sources are

The IRS page was read at the source. The Urban Institute, European, Financial Diaries and Harvard figures were read in search excerpts or news coverage, because those sites refuse this cloud session. The Urban and Financial Diaries figures set numbers here, so they have evidence ids (E236 and E237, added at the rebuild) that say so. Reading them at the source still waits for a session those sites allow. The CDC's [5.7% of adults without reliable transportation in 2022](https://www.cdc.gov/nchs/products/databriefs/db490.htm) was read at the source and is in line with them, though it covers work and errands as well as care.

Model / effort / fan-out: Opus 5.6, low effort, no subagents.
