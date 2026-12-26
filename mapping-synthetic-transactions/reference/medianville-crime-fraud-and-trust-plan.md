# Crime, fraud and trust: the harms and supports Medianville leaves out (to-do, Dec 6, 2026)

**Status:** to-do list only; nothing to build yet (Jason, Dec 6). Sits beside `claude/medianville-lens-enabling-contexts-plan.md` (what helped), `claude/medianville-lens-future-layer-plan.md` (triple bottom line) and `claude/medianville-community-help-and-blind-spots-plan.md` (help between households, blind spots).

## What Jason asked for

1. **Negative externalities from crime and fraud** in the model: costs that fall on people who didn't choose them.
2. **More positive structural and cultural supports** alongside the ones already noted (law and order, the regulatory environment, a high-trust society): things that make an environment productive, such as the Protestant work ethic.

## Part 1: Crime and fraud

### What exists today (check in task V1)
As far as the project docs show, the run has:
- **Scam attempts handled**, with rare large losses for adults 60 and older.
- **Cars disabled by lenders**, including some disabled in error.
- **City-level life events** such as court, jail and police contact.

It appears to have no theft, burglary, car break-ins, package theft, identity theft, card fraud, check fraud, wage theft, business losses to theft, or the public cost of responding to any of these.

### What to add (draft)
- **Household victimization:** theft, burglary, vehicle break-ins and theft, package theft, identity theft and card fraud. Each with direct loss, the time spent recovering (police report, bank dispute, replacing cards and IDs), and money recovered or not.
- **Fraud against businesses and government:** shoplifting and inventory loss, chargebacks, check fraud, benefits fraud and the improper payments that agencies recover.
- **Wage theft:** unpaid overtime, tips and final paychecks. It is one of the largest property crimes by dollars, and its victims are workers.
- **White-collar and financial harms** beyond scams on older adults: investment fraud, real-estate and title fraud.
- **Public and shared costs:** police response, courts and insurance premiums, which spread the cost of crime to everyone.
- **Prevention as a job:** locks, cameras, alarm subscriptions, a trip to a farther store that feels safer, rides instead of walking at night. These are real spending and time costs even on days nothing happens.

### Principles
1. **Victimization, not arrests.** Set rates from victimization surveys (the National Crime Victimization Survey, FTC and FBI fraud reports), not arrest or police data, which reflect where policing happens as much as where crime does.
2. **No stereotyping by district or group** (H1 rubric, criterion 4). Rates vary by place and age in the evidence; follow the evidence, and show wealthier districts' crimes too (fraud, wage theft, white-collar).
3. **The cost falls on the victim.** Show the loss and the recovery work. Who committed it is a party only when the evidence supports it (a business, a scammer, an employer), never an invented individual drawn by type.
4. **No moralizing** (prompt rule 6) and no fear framing. Crime is a small share of a city's day; keep it in proportion.

### Tasks
| # | Task | Who / model | Output |
|---|---|---|---|
| **V1** | **Audit** every crime, fraud and safety-related job kind in the simulator and run. | Haiku inventory, Opus summary | Coverage table and gaps |
| **V2** | **Research** rates and costs: the NCVS; FTC Consumer Sentinel and the FBI's internet crime report; retail loss surveys; wage-theft studies; improper-payment reports; insurance premiums. Include sources across the spectrum, for example on policing and public safety. | Opus research | Rows in the human-evidence set, with evidence ids |
| **V3** | **Design** the job kinds, parties, losses, recovery time and prevention spending. | Opus spec | Generator spec section |
| **V4** | **Link it:** records in the city and Data; the systems lens (crime and safety as circumstances, for example a business that left after repeated theft, or a block association that formed); the triple bottom line overlay (people and profit costs). | Opus, with Jason | Notes in the plans and view architecture |
| **V5** | **Build and rerun** in the next simulator phase, beside help between households (U5). | Sonnet build, Opus review | PR into `development` |
| **V6** | **Bias review:** a fresh reader checks that crime isn't concentrated on stereotyped places or groups, and that white-collar crime is counted. | Fresh Opus | Review notes |
| **V7** | **About page:** add "crime and fraud beyond scams" to "What Medianville can't see yet" until V5 ships. | Sonnet | One line |

## Part 2: More supports that make a place productive

Add these to the draft list in `claude/medianville-lens-enabling-contexts-plan.md`, so Jason reviews them together. They're mostly **cultural and social**, while that plan's shared base is mostly legal and financial.

- **Social trust.** Being able to deal with strangers, lend and hire on a handshake, and leave a porch package lowers the cost of almost every transaction. Its *both* side: trust is lower where institutions failed people, often for good reason.
- **Work and saving norms,** including what Max Weber called the Protestant work ethic: a cultural value on diligent work, thrift and deferred gratification, carried by religious communities and families. Weber's thesis is influential and also contested: historians and economists dispute how much it explains, and similar norms appear in many traditions. Show it as a circumstance with "for whom" and the debate noted. Don't turn it into a judgment of people who struggle, because the model shows struggle has many structural causes.
- **Civic and religious institutions:** congregations, service clubs, PTAs, unions, volunteer fire departments. They carry trust, norms and mutual aid; this links to help between households (U1–U7).
- **Family stability and extended family nearby:** childcare, loans and housing in a pinch. Its *both* side: not everyone has it.
- **Entrepreneurial culture and ease of starting a business:** low barriers, access to small-business credit, immigrant business networks.
- **Public safety itself:** low crime as an enabling circumstance, the counterpart of Part 1.

Same standard as the other enabling circumstances: composites of documented patterns, evidence ids when sourced, contested claims labeled, sources across the spectrum.

## Where it goes in the plan
- **Planning (V1–V4) with 4c and 4d**, after release. Part 2 joins the 4b review.
- **Build (V5–V7) with wave 8,** the next simulator phase.

Model / effort / fan-out for this to-do: Opus 5.5, Claude app; no subagents.
