# Medianville: design decision log

Started 2026-11-20. One place for the decisions behind the project, gathered from the dated docs in this project, so the reasoning can be read, criticized or reversed without digging through ten files. It went into the repo as `reference/design-decisions.md` and moved to `story/decisions.md` on 2026-11-24, when the project's documents were sorted into milestones; the site's About page links to it.

**Each entry:** what was decided, why, what else was considered, and what it costs. **Who** says whose call it was: *Jason* (his direction or choice), *Build* (a method choice Claude made while building, recorded in the build notes), or *Jason, on a proposal* (Claude proposed it and Jason chose it). **Source** is the project doc that records it. **Milestone** is the chapter of [the story](README.md) the decision belongs to, by the date it was made or first shipped. Project docs written before the rename keep the old name, Halvern, in their file names; the ones copied into `reference/` were renamed with the city on 2026-11-20.

New decisions go at the end of their section with a date. A reversed decision stays in the log, marked *Superseded* with a pointer to the new entry. When a decision starts with something Jason noticed, or settles a design question from a lab, wireframes or sketches, it also gets a row in [Made by eye](made-by-eye.md), in the same pull request.

---

## 1. The idea and its framing

### 1.1 Every transaction is a job to be done
- **Milestone:** [M0 The idea](00-the-idea/)
- **Decided:** A record is anything someone did to get something done, not only money changing hands: a purchase, a bill, a benefit deposit, a form, a wait, a declined card, a wasted trip, an hour of unpaid care. Each record says what the job was, who paid, who else paid, what it cost in time and effort, and whether it worked.
- **Why:** The project exists to find small, practical projects that improve daily life at the margins. At the margins, the frustration is often in the non-monetary jobs and the failures, which a spending dataset would leave out.
- **Who:** Jason (the project's premise and title). **When:** before 2026-11-16. **Source:** `medianville-transaction-generator-prompt.md`.

### 1.2 A synthetic city, not a real one
- **Milestone:** [M0 The idea](00-the-idea/)
- **Decided:** Build a fictional city weighted to the whole country, and visit real places in the Atlanta area for examples and anecdotes.
- **Why:** The starting question was which American town is most like America. The published rankings (FiveThirtyEight, WalletHub) each pick a different winner, and every real metro that scores well underweights rural and small-town life, where many margin problems are. None of them measures industry mix.
- **Considered:** A real test-market city (Columbus, Indianapolis); "a synthetic Indianapolis".
- **Cost:** The city can't be checked against a real place. Real-world grounding has to come from national data and field visits.
- **Who:** Jason, on a proposal. **When:** 2026-11-16.
- *Note 2026-11-25:* the visits to real places in the Atlanta area are planned and haven't been made. The About page no longer mentions them, since the site describes only work done to date (see 6.8).

### 1.3 Six districts in national proportions
- **Milestone:** [M0 The idea](00-the-idea/)
- **Decided:** Downtown, inner suburbs, outer suburbs, a satellite city, a rural town and open country, sized so the rural share and drive distances come out at national rates.
- **Who:** Jason, on a proposal. **Source:** generator prompt.

### 1.4 A systems lens alongside the city
- **Milestone:** [M0 The idea](00-the-idea/)
- **Decided:** Show the circumstances that shape each job (social, cultural, historical, political, economic and environmental) and the feedback loops between jobs, as well as the jobs themselves.
- **Why:** After Donald Martin Jr.'s talk at the Reimagining AI conference (2025) and his definition of societal context. A day of transactions shows what happened. The lens is for showing why it keeps happening to the same people.
- **Who:** Jason. **When:** 2026-11-18. **Source:** `halvern-systems-lens-prototypes.md`.

### 1.5 The name: Medianville
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** The city was renamed from Halvern to Medianville, a nod to the Lynds' *Middletown* (1929) and the "typical town" studies that followed it.
- **Why:** The name should say what the city is for. Unlike the Lynds' Muncie, Medianville's typicality comes from weighting, not from leaving groups out. The README carries a naming note.
- **Considered:** Renaming right away, or after the v2 data was packaged. It was first held until after v2 so it would happen only once, across everything. Renaming between phase 3 and packaging still does it once, and before any v2 run or hand-written record exists, so none of them has to be renamed afterwards.
- **Who:** Jason. **When:** decided 2026-11-19; moved up on 2026-11-20 to run right after phase 3, so the v2 run and its hand-written records are made under the new name; done in [pull request #77](https://github.com/jas0nmjames/playground/pull/77). **Source:** `medianville-data-update-plan.md`, phase 3b.
- **Kept:** The frozen v1 run (`data/halvern_2027-03-03.zip` and `data/halvern/`) and the archived viewers (`v1/` and `v3/`) keep Halvern, as a record of what shipped. Past results in `sim/evidence/results/` keep it too. Decided 2026-11-20.

### 1.6 A renamed copy of v1 for the latest pages
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** `tools/rename_run.py` writes `data/medianville_2027-03-03.zip` from the frozen v1 zip with only the name changed: the case map is applied to every file's contents and paths, and every other byte, timestamp and permission is kept. The latest viewer, the explorer and the systems lens load the copy; the archived viewers keep loading the original.
- **Why:** Until v2 is packaged, the latest pages show v1's records, and those name the city's own places (its transit agency, its savings bank, its hospital) under the old name. Without the copy, every record sheet in the renamed pages would say the old name.
- **Considered:** Renaming the names in each page as the records load, which every page would have to repeat; waiting for v2, which leaves the old name on screen until then.
- **Cost:** A second 16 MB zip in the repo, and a copy that has to be kept honest. `sim/tests/test_rename_run.py` checks that mapping the copy back gives every file of the v1 zip byte for byte, in the same order, with the same timestamps and permissions. When v2 ships, the latest pages move to `data/runs/v2/` and the copy can go.
- **Who:** Jason. **When:** 2026-11-20. **Source:** `medianville-data-update-plan.md`, phase 3b.

### 1.7 Carried runs leave the one-day path untouched
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** Everything that carries from one day to the next lives in `sim/medianville_sim/carry.py` and runs only in a carried run (`--days` above 1, `--state-in`, or `--carry`). Every hook elsewhere is guarded before any random draw, decisions made only in carried runs draw from a stream of their own, and records keep their 31 columns. Chains that cross days go in a new `links.csv` beside each day's records: the chain, its step, and the earlier record (date and record id) it follows from.
- **Why:** The brief: the one-day path must not change. Each commit was rerun over the typed-day year and `v2_rates_typed_days_2027` came out byte for byte; `tests/test_carry.py` pins the 10% one-day run's hashes. Record ids start again each day, so a cross-day link has to name the date too, and a separate file keeps the records' schema the same for every viewer.
- **Considered:** A new column in `records.csv` (would change every one-day file); a burn-in of simulated February days (the month would not open on the SCF-matched balances).
- **Cost:** A carried day and a one-day run of the same date differ, by design. Two code paths to keep in step.
- **Who:** Jason (the rule), Build (the method). **When:** 2026-11-20. **Source:** `medianville-data-update-plan.md`, phase 4.

### 1.8 The month opens on March 1 with what was already in motion
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** The month starts from March 1's opening balances. It inherits, without records, what earlier days would have set going: shutoff notices sent in the ten days before, the payday loans and title loans already out (in steady state), and the tax season so far (who has filed or been refunded). The retry queue and overdraft chains start empty.
- **Why:** Without the inheritance, the first week would have no disconnections and no loans coming due. A burn-in of February days would drift the opening balances away from the SCF match.
- **Cost:** The first few days run a little light on retries and overdraft chains.
- **Who:** Build. **When:** 2026-11-20.

### 1.9 Retrying unpaid bills, and setting money aside for them
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** A bill not paid in full on its due day joins a retry queue. Lenders, card issuers, insurers and schools re-present a bounced autopay twice (3, then 5 business days later; NACHA allows two). Landlords and utilities do not: the household pays by hand on the next day money comes in, with part payments for rent and utilities and the minimum for a card. Merchants retry a declined card 2 and 5 days later, then the subscription lapses. Each retry carries the returned-payment fee and, after the grace period, the late fee from the bill's terms. On the morning a bill is due, a carried household moves money from savings for it, as far as savings go, and the move is recorded.
- **Why:** A one-day run's opening balances already include the money set aside for that day's autopays (`finance.build_finance`); without the same habit on later days, bills failed for want of the build-time top-up, and 39% of households missed a bill in March. With it, the share of adults with a bill still unpaid on their own account on March 31 lands near SHED 2025's 15.2% of adults who cannot pay all of this month's bills (`sources/tools/shed_bills.py`). It is read per adult, as SHED asks it; the share of households runs higher, since any one account in the household counts.
- **Cost:** The schedules are common practice, not counted. SHED's EF5C is read from its answers, because the codebook's text could not be extracted.
- **Who:** Build. **When:** 2026-11-20.

### 1.10 Shutoffs come only from notice timers
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** In a carried run a shutoff notice starts a timer. The day before the date the household pays (85% of those who can), sets up a payment plan (70% of those who can make a down payment), or asks the community action agency for crisis help (pledged four times in ten); otherwise a crew disconnects on a Monday-to-Thursday business day at or soon after the date. Reconnection takes the past-due amount or part of it, a $35-75 fee, a call or a trip to a payment counter, and the next business day; gas needs someone home for a four-hour window.
- **Why:** The notice and shutoff rates (T16, T05) are kept, and the share of notices that end in a shutoff falls out of the household's money. The response shares are fitted to about one notice in four on the full-city month (the first fit, with plans at 55% and pledges at 30%, shut off 35% of notices and ran 14.6 disconnections a day); EIA-112 2024's reconnection shares (85% electric, 71% gas) check the other end.
- **Cost:** The response shares are estimates fitted on the month, not measured.
- **Who:** Build. **When:** 2026-11-20.

### 1.11 Overdraft chains, and concentration left as measured
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** Carried, an overdrawn account stays below zero until money comes in, so one overdraft leads to more. Banks cap overdraft fees at three a day, cover no item past $400 below zero, and charge an extended fee after a week; someone already below zero tries a card that will not clear 10% of the time, against 35% in a one-day run. A rent payment missed within two weeks of a fee joins the overdraft's chain. Concentration is measured, not forced.
- **Why:** Without a total limit, the one-day rule (any item up to $260 short) let accounts sink without end and the month ran near 290 fees a day; with a $500 limit the full-city month still ran 187.5. The $400 limit and the 10% habit were fitted to T01 on the full-city month. The CFPB's 9% of accounts paying 79% of fees cannot be reached: only the 6.6% of accounts opted in to coverage can overdraw, and that is set by the one-day population.
- **Considered:** Letting banks pay ACH and recurring items into overdraft for accounts without the opt-in (Reg E's opt-in covers only ATM and one-time card payments), which would spread fees; it changes the one-day path, so it is left to Jason (plan section 9, item 6).
- **Cost:** Fees in the month fall on far fewer accounts than in life.
- **Who:** Build; the open question is Jason's. **When:** 2026-11-20.

### 1.12 Payday loans as sequences, counted with their renewals
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** Payday and online loans sit in a loan book, each due on the borrower's first payday a week or more away. A first loan is meant to be repaid 38% of the time, renewed 57% and defaulted 5%; later ones are renewed 84%, after CFPB's 2014 data point. What the account holds can turn a repayment into a renewal and a renewal into a bounce. A bounced loan is re-presented twice, then goes to collections. New sequences start at 1/4.56 of the one-day rate, and T02 is read in the month as loans plus renewals. Title loans carry too: rollovers pay the fee again, a missed payment raises the repossession risk, and a repossessed car stays gone.
- **Why:** The one-day draws of loans and repayments are unrelated to each other. The California and Texas reports behind T02 count loans and refinances together, and CFPB's sequence shape reproduces its 80% renewal share and long tail.
- **Cost:** Repaying and borrowing again the same day (common where rollovers are banned) is folded into renewals.
- **Who:** Build. **When:** 2026-11-20.

### 1.13 One refund a season, SNAP that runs down, and surplus moved to savings
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** In a carried run each account gets one federal and one state refund a season and each household files once. SNAP shopping comes more often the more of the month's benefit is left. On a day money comes in, an account above twice its opening balance plus $500 moves the excess over 1.5 times the opening balance to savings, recorded as a transfer.
- **Why:** Drawn fresh each day, refunds paid the same filers again and again (about $2,200 per ALICE household in a test March). SNAP was left a fifth unspent at month's end. And because the one-day simulator sets spending by counts and shares rather than dollars, households above ALICE take in more than they spend, so checking climbed about $3,400 a month instead of following the pay calendar.
- **Cost:** The SNAP pace and the sweep are estimates; the sweep hides the under-spending in savings rather than fixing it, which waits for v3's spending model.
- **Who:** Build. **When:** 2026-11-20.

### 1.14 Weekly hours swing for hourly and gig workers
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** Each hourly or gig worker gets a weekly hours factor (lognormal, mean 1; standard deviation .22 for variable schedules, .12 for other part-timers, .38 for gig work; each week correlated about .44 with the one before). It scales the days worked that week, the paycheck for the weeks it covers, and gig earnings.
- **Why:** The brief asked for week-to-week income volatility from SIPP or the JPMorgan Chase Institute if downloaded. Neither was (`sources/manifest.csv`: to_fetch), so the sizes are labeled estimates.
- **Cost:** Estimates until SIPP or JPMC figures are downloaded.
- **Who:** Build. **When:** 2026-11-20.

### 1.15 The month ships as a Release bundle, not on the site
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** The March 2027 month is packed by `tools/pack_month.py` into `data/medianville_2027-03_month.zip` (gitignored): each day's tables and `links.csv`, the last day's carried state, the month's summary and checks, and a `SHA256SUMS` file. It goes into the GitHub Release `medianville-v2-month-2027-03`, which Jason creates. The repo keeps only the run record, the month's `summary.md` and `evidence_checks.md`; the README links the Release as a download not needed to use the site.
- **Why:** At about half a gigabyte it is too big for the repo and the Pages site, and visitors should never download it. The zip is built the same way every time (sorted entries, fixed timestamps, fixed permissions, deflate level 9), so a rebuild with the same Python and zlib gives the same SHA-256, and `SHA256SUMS` compares the contents even when zlib differs.
- **Who:** Jason (where it lives), Build (the format). **When:** 2026-11-20. **Source:** [`05-more-time/medianville-2027-03-month-run-record.md`](05-more-time/medianville-2027-03-month-run-record.md).

---

## 2. Method: how the data is made

### 2.1 Simulate, don't write
- **Milestone:** [M1 One day](01-one-day/)
- **Decided:** Code generates the population, the finances and the day. The model writes only the job statements, the text templates and 500 records by hand.
- **Why:** No model can write 200,000 consistent records by hand. Money wouldn't reconcile, and people would be in two places at once.
- **Who:** Build. **When:** 2026-11-16. **Source:** `medianville-build-approach.md`.

### 2.2 Settle the day in time order against real wallets
- **Milestone:** [M1 One day](01-one-day/)
- **Decided:** Every action goes into one queue ordered by minute and is settled against the household's balance.
- **Why:** That's what makes a declined card at 5 p.m. depend on a bill that drafted at 2 a.m. Cascades are the point of the project.
- **Who:** Build. **Source:** build approach.

### 2.3 Calibrate to published anchors, and label every estimate
- **Milestone:** [M1 One day](01-one-day/)
- **Decided:** Calibrate to a fixed set of targets: about 100,000 residents, the BLS industry mix, 43 payments per adult per month, a 14% cash share, 63% of adults able to cover a $400 emergency, 4 in 10 households below the ALICE threshold, and the Consumer Expenditure Survey spending order. Every figure that isn't derived from an anchor goes in `assumptions.csv` with a reason.
- **Why:** A synthetic city can only be trusted where it can be checked.
- **Who:** Jason, on a proposal (the generator prompt). **Source:** run record.

### 2.4 Real federal names, invented local ones
- **Milestone:** [M1 One day](01-one-day/)
- **Decided:** The IRS, Treasury, Medicare, SNAP and the Postal Service keep their real names. Every person, business, agency, church and street is invented.
- **Why:** The program rules are real and national, and the jobs make no sense without them. Local names would point at real people and places.
- **Who:** Build, reconciling two rules in the prompt. **Source:** build approach.

### 2.5 Freeze the simulator before hand-writing
- **Milestone:** [M1 One day](01-one-day/)
- **Decided:** No change to the simulator once hand-written text exists. Later fixes are limited to text, and known problems are listed rather than fixed.
- **Why:** Any population change redraws the random numbers and the record ids, and then the 500 hand-written records land on the wrong rows.
- **Cost:** Some known oddities stay in v1: odd employer and occupation pairs, long errand trips, zero marriages and divorces.
- **Who:** Build. **Source:** build approach.

### 2.6 Read a sample closely, as a test
- **Milestone:** [M1 One day](01-one-day/)
- **Decided:** Reading 500 records one at a time counts as a validation step, alongside the automated checks.
- **Why:** It caught what the numeric checks passed: union dues paid to a charity, a 91-year-old schoolteacher, "cash only" text on a debit purchase.
- **Next time:** Do it earlier, on a smaller sample, and add a second reader that hasn't seen the code.
- **Who:** Build. **Source:** build approach.

### 2.7 Keep real and synthetic apart
- **Milestone:** [M1 One day](01-one-day/)
- **Decided:** No real quote or real person ever goes into a record. Real evidence enters only as numbers (targets, rates) and as links by job category, friction and household type.
- **Why:** Putting a real person's words in a fictional resident's mouth would be fabrication, and it would make the synthetic data look more real than it is.
- **Who:** Jason, on a proposal. **When:** 2026-11-17. **Source:** `halvern-human-evidence-research-prompt.md`, data update plan section 2.

### 2.8 Only strong evidence sets a rate
- **Milestone:** [M3 Grounding in evidence](03-grounding-in-evidence/)
- **Decided:** Only evidence graded A or B moves a rate in the simulator. Weaker evidence can add job kinds and texture, but not frequencies.
- **Who:** Jason, on a proposal. **When:** 2026-11-18. **Source:** data update plan.

### 2.9 Past one day: typical days first, then a month
- **Milestone:** [M3 Grounding in evidence](03-grounding-in-evidence/)
- **Decided:** After the baseline day, run a weighted set of 10 to 12 typical days that stand for a year, then one continuous month with balances carried forward.
- **Why:** One Wednesday can't balance annual spending shares. Rare events are too noisy to rank, and the most promising problems play out across days.
- **Who:** Jason, on a proposal. **When:** 2026-11-18. **Source:** data update plan section 4.

### 2.10 Same people for v2, real households in v3
- **Milestone:** [M3 Grounding in evidence](03-grounding-in-evidence/)
- **Decided (recommended; confirm):** v2 keeps v1's population so before-and-after comparisons stay clean. Drawing real household structures from ACS microdata waits for v3.
- **Note:** v1's households are built by rule to match national shares. They aren't drawn from ACS microdata, so site copy shouldn't say they are.
- **Source:** data update plan section 9.

### 2.11 Fix what v2 broke and what the records say wrong; leave the people for v3
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** Before the freeze, fix the one problem v2 made worse (owners' housing costs drawn apart from income), the records that don't add up or don't fit (claims, practices, invoices, payers, fees, waits), and text that doesn't fit the person or place. Leave the population's problems (SSI and Medicaid against income, coverage against eligibility, $0-income rent, jobs tied to the wrong employers, long trips) as v2's known limits.
- **Why:** The fixes change no one's identity, so 2.10's before-and-after comparison holds, and every typed-day target stayed in range after them. The population's problems are v1's and need the population redrawn, which v3 does from microdata anyway.
- **Considered:** Fixing the population's problems now as well (breaks comparability and means retuning); freezing as it was (keeps a regression v2 introduced).
- **Cost:** v2 still shows SSI where it couldn't be paid, refundable credits on high incomes and some 60-80 mile trips. The month was rebuilt, and its Release asset has to be replaced.
- **Who:** Jason, on a proposal. **When:** 2026-11-21. **Source:** [`05-more-time/medianville-v2-close-reading.md`](05-more-time/medianville-v2-close-reading.md).

### 2.12 Two readers, and a second reader for the hand-written text
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** The close reading had two readers for 200 records: Claude Code, which built the simulator and then measured each suspicion across the whole day, and a separate agent that saw only the record cards. After the freeze, 300 records were hand-written (40% from the job kinds new or changed since v1, the rest stratified), and a second reader that had not seen the code checked each one against its own fields.
- **Why:** 2.6's "next time": a reader who knows the code reads past what it expects. The outside reader found the $380 rent floor and the ignored travel time, which the first reader had missed.
- **Who:** Build, following 2.6. **When:** 2026-11-21. **Source:** close reading; `sim/detail_parts/`.

### 2.13 Addresses are drawn after the simulation, with no randomness
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Where each household and organization lives on the city plan is a separate step, `tools/assign_addresses.py`, run after the days are simulated. It reads only `households.csv` and `organizations.csv` from the 19 v2 zips, and from them only the fields that are the same on every day (district, household type, size, tenure, monthly housing cost and group-quarters facility; an organization's id, name, type, sector and district), and stops if any of them differ between days. It assigns once, over the union of the 43,521 household ids, and draws no random numbers: every order and tie-break is `sha256("medianville-address-v1|" + id)`. Renters fill apartments smallest household first, owners take houses, the lowest-cost owners take the three mobile home parks' pads, group quarters go to their facilities and H-2A beds fill in id order (spec section 8).
- **Why:** The simulator is frozen (2.5), so addresses can't come from it, and an address that moved between typed days would make the same household live in two places. Hashing by id gives a fixed, explainable order without any generator to keep in step.
- **Considered:** Drawing addresses inside the simulator (redraws its random numbers and breaks the hand-written records); a seeded shuffle (works, but needs its own seed and generator kept stable, and is harder to check).
- **Cost:** A record's `travel_miles` still come from the simulator's district table, so they can differ from the map's distances until trips are routed on the plan. Tests run the step under an import guard and against a spy on the zips, rather than trusting a read of the code.
- **Who:** Jason (the Nov 30 build plan, wave 2), Build (how). **When:** 2026-12-01. **Source:** [city plan spec](../reference/medianville-city-plan-spec.md) section 8; [the plan as data](../reference/medianville-city-plan-data.md).

### 2.14 The people, their jobs and their money are drawn again from national surveys
- **Milestone:** The second release, in the published days since the final rebuild ([5.23](#523-the-published-days-are-rebuilt-for-the-last-time-dec-28-2026))
- **Decided:** Simulator v3 draws households at their real size, gives every worker a job tied to a Census occupation, pays national wages with no boost, and gives homes a value. The tables come from the ACS 2024, SCF 2025 and FDIC 2023. The number of households, their districts and the 1,820 organizations stay the same, so the city plan still fits.
- **Why:** Medianville's households were too small (2.36 people) and paid too much (x 1.23) to make up for it, so one person's pay was wrong even where a household's money was right. Too many of some jobs and none of others came from one job list per industry.
- **Considered:** Copying whole households from the ACS file. It is more exact, and was rejected: Medianville never holds a real household's survey answers ([2.7](#27-keep-real-and-synthetic-apart)).
- **Cost:** Nearly everyone is a new person. All 320 hand-written records have to be written again at the rebuild, and all addresses drawn again.
- **Who:** Jason ("Yes get started please"), Build (how). **When:** 2026-12-26. **Source:** [simulator v3](../reference/medianville-simulator-v3.md).

### 2.15 Gaps by race and sex are modeled one mechanism at a time
- **Milestone:** The second release, in the published days since the final rebuild ([5.23](#523-the-published-days-are-rebuilt-for-the-last-time-dec-28-2026))
- **Decided:** Five measured gaps, each with its own switch: who holds which job, pay for the same job, owning a home, having a bank account, and money within reach, with cards and credit. Each is what a survey finds between people alike in income, age and schooling. Where a survey can't tell a gap from zero, as with mortgage and car-loan rates, there is none. Theft still never varies by race.
- **Why:** Jason, December 16: "I'm just trying to approximate reality." Without them the city said race makes no difference, which is not what surveys find. Separate switches let a run show what each one does.
- **Considered:** Setting each group's outcomes straight to its national totals. That would match the figures and explain nothing.
- **Cost:** The tables say how large a gap is, not why it is there. The Systems lens carries the history.
- **Who:** Jason (E1), Build (how). **When:** 2026-12-26. **Source:** [simulator v3](../reference/medianville-simulator-v3.md#the-five-gaps).

### 2.16 Four checks of the finished city, with the misses published
- **Milestone:** The second release
- **Decided:** Four checks run on the final days: whether each life is possible, eight national figures the simulator never read, a fresh reader on 440 records, and 20 questions to an agent. The results are a small table on About, under "How it was checked", with everything in [evidence/evals](../evidence/evals/README.md). Three of the four missed their mark, and About says so. The simulator is not adjusted to improve the eight figures.
- **Why:** The scorecard shows the city meets figures it was adjusted to meet. It can't show that the rest is realistic.
- **Considered:** An evals page beside About, which can wait until there is more to show; four lines of text, or a chart of the eight figures first, instead of the table.
- **Cost:** Claude proposed the marks, wrote the records and read them. People reading the records would be stronger evidence.
- **Who:** Jason (the table, from sketches; the figures and questions, agreed), Claude (the checks and the marks). **When:** 2026-12-28.

### 2.17 A household's money has to fit together
- **Milestone:** After the second release; waits for a rebuild of the published days
- **Decided:** Investment income comes only from savings a household has, a mortgage payment follows the loan and the home's value, pay depends on a person's place in the home, and fewer homes have no income. It is one switch, `MONEY_FITS`, off in the published days and tried on a copy of all 19.
- **Why:** Jason, December 30: "I want the data to be realistic." The city's totals held up against the Census, but a close look at one household could find a mortgage too small for its debt, or investment income with nothing saved.
- **Considered:** Leaving the days as they are and listing the flaws in the README, which was done first the same day.
- **Cost:** The middle mortgage is now 15% under the Census figure (it was 6% under), because the city's middle homes are worth less than the Census's and the payment follows the value. Using the switch means a full rebuild, with all 320 hand-written records done again.
- **Who:** Jason (to fix it), Build (how). **When:** 2026-12-30. **Source:** [money that fits](../reference/medianville-money-that-fits.md).

---

## 3. The viewer: how the day is shown

### 3.1 Three visual directions, prototyped, then Tabletop
- **Milestone:** [M2 Miniature and Map](02-miniature-and-map/)
- **Decided:** Of three briefs (Tiles, an isometric pixel city; Tabletop, a tilt-shift miniature; and Six Streets, a cut-paper cross-section), the Tabletop look was chosen. It was then revised with Tiles' range of buildings, flight-path arcs instead of flipping discs, a range of skin tones on the figures and softer shapes.
- **Why:** It had the strongest sense of a real place. Tiles and Six Streets each had a part worth keeping: building variety, and a per-district failure count.
- **Who:** Jason. **When:** 2026-11-17. **Source:** `halvern-visual-directions-prototypes.md`.

### 3.2 Two views of one city: Miniature and Map
- **Milestone:** [M2 Miniature and Map](02-miniature-and-map/)
- **Decided:** Two views of the same city: the Miniature, and an invented quadrangle map sheet. They share center, zoom, records, filters and selection, and the M key switches between them.
- **Why:** The Miniature makes the city feel lived in. The Map makes places and distance readable.
- **Who:** Jason. **When:** 2026-11-17. **Source:** `halvern-two-views-refinement-prompt.md`.
- *Partly superseded 2026-12-01:* the Map stops being a view of its own. Each view opens one full map sheet, redrawn from the city plan, and the old 20 × 20 map is removed. See [3.16](#316-one-map-control-per-view-all-opening-the-same-full-map-sheet).
- *Superseded 2026-12-01 (wave 3a, as built):* the two views of the land are the Miniature and Full scale ([3.17](#317-two-cities-over-one-dataset)). The Map is the full map sheet that each view's one map control opens (3.16): a live thumbnail with the camera's footprint in Full scale on desktop, an outline button on phones and in the Miniature.

### 3.3 One record language across both views
- **Milestone:** [M2 Miniature and Map](02-miniature-and-map/)
- **Decided:** Each record kind gets a color, a line pattern and a head shape: purchase amber with a circle, income green with a diamond, bill blue dashes with a square, unpaid work short dashes with a ring, and a failure plum, stopping halfway at an ×.
- **Why:** Pattern and shape carry the type as well as color, so the record kind still reads for color-blind viewers (checked against Machado 2009 simulations).
- **Source:** visual directions prototypes.
- *Partly superseded 2026-11-23:* failure is crimson now, not plum (or pink in the Miniature). See 3.10.
- *Revised 2026-12-01 (wave 3a):* public service is dash-dot with a triangle head; it had long dashes like a bill and the same ring as unpaid work, two clashes for red-green color-blind viewers. A failure's path no longer stops halfway: it runs to where the attempt stopped and ends at its ×, and the place's failure flag rises on the same spot. In person that's the place (the store that declined the card, the closed office); a missed bus, its stop (in the Miniature; the plan has no bus stops yet, so in Full scale and on the map sheet that × is at the home until wave 3b routes trips); with no trip (online, by phone or mail, an autopay that bounced), the home, which now raises a flag too, so every failure has one. Crimson and the × still mark a failure without color. Both cities draw paths in the bright Miniature colors; the map sheet and the minimap use the darker map inks. Source: [view architecture](../reference/medianville-view-architecture.md) item 6.
- *Revised 2026-12-15 (colour-blind check; confirmed by Jason Dec 16):* the colors of bill and public service move a little apart in lightness, which protan and deutan readers keep, so the color agrees with the new patterns. In the Miniature palette, bill `#8CC3FF` → `#A9D0FD` and public service `#B79CFF` → `#A48BF8`; in the map inks, bill `#1C5C9C` → `#426B9D` and public service `#5B3FA8` → `#4A3198`. ΔE2000 between the two, Machado 2009 at full severity: Miniature 8.2 → 16.9 for protanopes and 4.9 → 15.1 for deuteranopes; map inks 5.2 → 14.1 and 2.4 → 12.0. Each color moved about 5 to 6 ΔE for typical vision (hues kept: a light blue and a violet, a blue ink and a deep violet ink). No other record pair drops below 12 for any vision, and every map ink stays at 5:1 or more on white, the page and the map paper. The data explorer's public service swatch `#6B4FD8` takes the new map ink `#4A3198`: it sat 3.9 from the explorer's purchase blue for deuteranopes and is now 13.9. Check: `tools/colour_blind_check.py`; pictures: [screenshots/colour-blind-check/](../screenshots/colour-blind-check/).

### 3.4 Failures are never sampled
- **Milestone:** [M2 Miniature and Map](02-miniature-and-map/)
- **Decided:** At any zoom or speed, every failure is drawn. Failure pins are one per place with a count, so they don't pile up into clutter.
- **Why:** Failures are what the project is looking for.
- **Source:** visual directions briefs and prototypes.
- *Partly superseded 2026-11-23:* the miniature's pins became small crimson flags, and on both views a place's marker now comes down after a while instead of staying all day. Every failure is still drawn. See 3.9 and 3.10.

### 3.5 A finance-app interface
- **Milestone:** [M2 Miniature and Map](02-miniature-and-map/)
- **Decided:** Figtree with tabular figures, summary tiles, an Activity feed with signed amounts, transaction sheets and a timeline histogram, with a "Simulated city · no real people" chip in the header.
- **Why:** Most people already know how to read a banking app. The chip is there so no one mistakes the records for real people.
- **Source:** visual directions prototypes.

### 3.6 A photographic miniature, without lens blur
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** Keep the Light, Surface and Horizon iterations (filmic tone, sun and sky, contact shadows, night lights, materials, street detail, land past the board). Drop the tilted-plane lens blur. Add turning and tilting with mouse, touch and keys.
- **Who:** Jason. **When:** 2026-11-19. **Source:** `halvern-miniature-realism-lab.md`.

### 3.7 Sound: off by default, Mix A
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** Sound starts off. There are two layers: ambience for realism, and records as sound (a pluck pitched by record kind, a low thud for anything not completed, and a pluck cloud above 12 records a second). Ambience never scales with playback speed. The background stays low and the separate sounds stay up.
- **Who:** Jason. **When:** 2026-11-20. **Source:** `halvern-sound-lab.md`.

### 3.8 The real day preloaded
- **Milestone:** [M1 One day](01-one-day/)
- **Decided:** Every page loads the run from the repo when it opens. There's no upload step, and a placeholder day plays only while the file downloads.
- **Who:** Jason. **Source:** `halvern-in-motion-viewer.md`.

### 3.9 End marks that linger, and small failure flags that come down
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** A record's path still fades as it lands, but its end mark (the kind's icon, a little smaller; the × for a failure) stays where the record ended and fades over three simulated minutes. At Live the city shows where its last few minutes of activity went; at 5 or 20 min/s a mark is gone in a blink. A mark can be hovered, which draws its path again and shows the record, and clicked, which opens it; stacked marks open the chooser. Opening or scrubbing to a time draws the marks of the minutes before it, thinned to what playing at that speed would have drawn.
- **Decided:** In the Miniature, a failure raises a small flag at its place (in the failure color, with a notch, on a pale pole) instead of a pink pin. It rises out of the ground, runs its cloth back up the pole at each further failure there, and sinks once the place has gone eight simulated minutes without one, staying at least four real seconds so it can be seen and tapped at fast speeds. It turns to face the camera and doesn't flutter. The cloth carries the place's failure count for the day only once you zoom in far enough to read it; hovering a flag shows the place, the count and the latest failure's time, and clicking lists them. The Map's triangles follow the same timing and fade out. The on-scene legend adds "Recent failure at a place" in the Miniature.
- **Why:** The pins read as pink decoration, didn't match the plum used for failures elsewhere, and their counts were too small to read. They stayed all day while every record's path vanished in seconds, so the board showed the day's failures against almost none of its activity: at Live, about four paths were in flight at once. Failures hold longer than the end marks because they are what the project is looking for.
- **Considered:** Faint trails along the whole path for three minutes. They were tried and dropped the same day: they couldn't be clicked, since hundreds of them would catch clicks meant for buildings, so they added only noise, and on the Map they covered the sheet. A first flag, larger, unlit, with its number always on and a breeze, dominated the view, so it was cut to about two thirds of the size and lost the number at normal zoom. A count of only the recent failures on each flag was also considered; the day's count was kept because it matches the place's sheet ("N failures here so far today") and shows where failures pile up.
- **Who:** Jason, on a proposal (lingering activity came from a design critique; the red flag, failures that come down but stay longer than activity, lingering end marks instead of trails, and a quieter flag were his). **When:** 2026-11-23.
- *Partly superseded 2026-12-29:* a flag stands at full size for a few seconds, then draws in to a small one; it is full size again up close. In the Miniature the small flag stays three minutes, not eight. The Map's triangles are flags too. See [3.111](#3111-a-failure-is-noticed-then-settles).

### 3.10 Failure is crimson everywhere
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Failure has one color family across the viewer, the data explorer and the systems lens: crimson `#BC2F52` for ink (the Map, badges, the timeline's marks, text and legends; the CSS variable is `--fail`) and a lighter crimson `#E23E5A` for the Miniature's paths, × marks and flags. It replaces plum `#8E3B6D` for ink and pink `#F4A3DA` in the Miniature. The flag's cloth uses the Miniature color exactly, outside the scene's tone curve, as the paths do. Pale tints for chips and badges are `#FCEFF2` and `#F0C3CE`.
- **Why:** Failure had three colors (plum, pink and the flag's red), and plum and pink both sat next to public service's violet: ΔE2000 about 19 and 17 for typical vision, and down to 12 and 10 for protanopes. Crimson roughly doubles the gap from public service (31 and 36 for typical vision, 26 and 40 for protanopes) and joins the red flag. It also raises the weakest color-blind pairing on the Map from 9.8 to 12.6 and in the Miniature from 6.2 to 16.7. Text contrast stays AA: 5.7:1 on white, 5.4:1 on the map paper, and white on a crimson badge 5.7:1.
- **Considered:** Pure red. Against purchase's brown `#A65300` it measured 2.8 ΔE for deuteranopes, and against income's green `#145A33` 2.8 for protanopes, so a failure would look the same as either to them. A search of hues from 325° to 360° found crimson (about 345°) the best balance. Making the flag plum instead was dropped: it would have lost the red flag and left the public-service clash.
- **Costs:** For tritanopes (about 1 in 10,000), failure and purchase drop from 9.6 to 5.9 ΔE; the × and the path stopping halfway still mark a failure. In the explorer, crimson and its income green `#0A7A4B` measure 4.8 for deuteranopes (plum measured 19), but there both always come with a label, a sign or a key shape; its teal unpaid work against failure rises from 7.4 to 28. In the systems lens, crimson sits 8 ΔE from the Social layer's rose `#C2556A` (plum was 17). Moving Social toward magenta clears crimson but collides with the Cultural violet and Political blue for protanopes, and Social was already 4.3 from Built & natural for deuteranopes, so the lens's layer colors are left for a review of their own (4.7).
- **Who:** Jason, on a proposal. **When:** 2026-11-23.
- *Partly superseded 2026-12-29:* the flag's cloth is a softer crimson than the paths, and darker at night. See [3.111](#3111-a-failure-is-noticed-then-settles).

### 3.11 The Activity feed holds still while you use it
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The latest-records list stops taking in new rows while someone is using it: a mouse over the list or its heading, the list scrolled down from the top, keyboard focus inside it, a touch in the last six seconds, or, on a touch screen, the Activity drawer open. New records wait behind a blue "N new" button beside the "Latest records" heading; it brings them in and returns to the top (keyboard focus moves to the first row). Letting go of the feed brings them in too. The counters above keep running.
- **Why:** At Live the list took in new rows several times a second, so a row moved between seeing it and clicking it, and a different record opened (found in a design critique on a phone). Holding on hover is the usual pattern for live lists; a touch screen has no hover, so the drawer, which covers the city and is where people tap rows, holds the whole time it's open.
- **Considered:** Holding for any focus inside the list. A mouse click leaves focus on the clicked row, which kept the feed held after the mouse had left, so only keyboard focus (`:focus-visible`) counts.
- **Who:** Jason, on a proposal. **When:** 2026-11-23.

### 3.12 The Miniature's direction: look 4, "Photographed, alive"
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The Miniature moves toward look 4, "Photographed, alive": a real town seen from above. Jason singled out walking legs as what made it read as real. This fidelity pass is its first part: walking people, trees in the wind, softer contact shadows and cloud shadows. Surfaces, building variety, the city expansion and quality levels come later.
- **Who:** Jason. **When:** 2026-11-26.

### 3.13 The tilt-shift lens comes back as a setting, off by default
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The lens blur dropped in [3.6](#36-a-photographic-miniature-without-lens-blur) returns as a setting, off by default. This revises 3.6. Not built yet.
- **Who:** Jason. **When:** 2026-11-26.
- *Revised 2026-12-01:* tilt-shift is set per view: on by default in the Miniature, off in Full scale. In wave 3a it is built in Full scale's View settings (off); the Miniature keeps its Focus blur control until its refresh in wave 4. Source: [view architecture](../reference/medianville-view-architecture.md) items 3 and 8.

### 3.14 The minimum phone is an iPhone 14 or newer
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The Miniature targets an iPhone 14 or newer, at about 30 fps on the Balanced or Light quality level. The quality levels don't exist yet.
- **Who:** Jason. **When:** 2026-11-26.
- *Revised 2026-12-01:* the floor applies per view: about 30 fps at Balanced in the Miniature and at Light in Full scale. Full scale has the quality levels from wave 3a (Light on phones and Balanced on desktop by default, remembered per view), and drops one level with a note if it stays under 24 fps for five seconds. Source: [view architecture](../reference/medianville-view-architecture.md) item 8.

### 3.15 Representative buildings for the Miniature, from the same addresses
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Every household and organization is mapped to the one Miniature building that stands for it, in `data/plan/v1/rep_buildings.csv`. In each district, households are put in street order (neighborhood, street, number, unit) and cut into the spec's 92, 53, 56, 36, 23 and 16 representative homes, as equal as possible, so a representative home stands for neighbors. Each group-quarters facility has its own building, landmarks with organizations keep fixed tiles, and the remaining organizations are grouped by family into one representative place per 20. Each row carries the building's tile on the 24 × 18 board and how many it stands for.
- **Why:** The Nov 30 view architecture keeps two cities over one dataset. Deriving the Miniature from the Full scale addresses means a household tapped in one view is the same household, on the same street, in the other, and wave 4 can rebuild the Miniature without inventing its own placement.
- **Considered:** Hashing each household to a representative home (as `real-day.js` folds districts today): even but scatters neighbors across the board.
- **Who:** Jason (view architecture, Nov 30), Build (grouping rule). **When:** 2026-12-01. **Source:** spec section 7.

### 3.16 One map control per view, all opening the same full map sheet
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Each view has one map control, and every one of them opens the same full topographic map sheet.
  - **Miniature** (the default): no minimap. A 44 px map button (a folded-map icon; it was the county outline with a district dot until 3.34) sits at the top of the phone's right-hand stack, and in the minimap's corner on desktop; it opens the full sheet. Fly here stays in the Miniature and aims at the representative building (a ring, with its "stands for" details); the card's "See in Full scale" switches views and flies there.
  - **Full scale:** the minimap is the only map control and opens the full sheet: a live thumbnail of about 180 px with an orange footprint on desktop, a 44 px icon button on phones. There is no separate map button. The minimap draws no record paths.
  - **No WebGL:** the full sheet is the page, drawn in 2D. The view switch is replaced by "3D views off", there is no Close and no footprint, and Fly here becomes "Show details" / "Show in Activity".
- **The full sheet** works like today's Map, redrawn from the city plan: every record path in the shared record language (3.3) at wave 3a's real addresses, failure pins, the key, and clickable records and places. Today's record layer carries over to the new base map in wave 3a.
- **Also decided:** The old 20 × 20 map is removed in wave 3a; `view=map` links open the Miniature with the sheet open. The systems lens stays an overlay in all three (4.4).
- **Who:** Jason. **When:** 2026-12-01 (follow-up for wave 3a).

### 3.17 Two cities over one dataset
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The switch holds two cities, `Miniature | Full scale`, over the same day. Everything the day is carries across a switch: clock, day, speed, play or pause, filters, the open record, household or place, the Activity feed's hold, sound and whether the map sheet is open. Each city keeps its own camera, but a switch aims the other at the same part of the city. The Miniature opens first and Full scale downloads nothing until the first switch (or a link that names it). Every household and organization has one representative building in the Miniature (3.15): a household chosen in Full scale is ringed at its representative home, whose details say how many households it stands for; a home chosen in the Miniature opens its neighborhood in Full scale with the households it stands for tinted and listed, never one picked at random. Links carry `view`, `record`, `household`, `place`, `t` and `cam`, so a link reopens the same moment in the same spot; old `view=map` links open the Miniature with the map sheet open and don't start Full scale's download.
- **Why:** The Miniature shows the whole day at once; Full scale shows where it happened, one home per household. Sharing the day means switching changes only how the land is drawn.
- **Cost:** Until wave 4 rebuilds the Miniature on the spec's 24 × 18 board, today's 20 × 20 board shows the representative buildings through a fold: D1 and D2's representatives on Millbank's 180 rowhouses, one each; D3, D4 and D5's on Brookfield Commons' 44 houses, about three each; D6's on the one farm. A v3 building's details count everyone it shows.
- **Who:** Jason (view architecture item 2, Nov 30), Build (the fold). **When:** 2026-12-01. **Source:** [view architecture](../reference/medianville-view-architecture.md) items 1, 2 and 8.

### 3.18 Full scale's navigation
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Full scale has the six district names as tabs along the city's top edge at 1,280 px and wider, and one chip with the current district below that; keys 1 to 6 jump. A tab only flies the camera (if a district's details are open, they follow it); it never filters records and opens no overlay, so moving between districts on a phone needs no closing (Jason, on the preview, Dec 2). District details open from the map sheet's districts and from places' links. The minimap is Full scale's one map control (3.16), with the county line and "Distances not to scale"; true miles stay in records and details. Drag to pan, scroll or pinch to zoom, turn and tilt with the right button, Shift or two fingers, as in the Miniature. Search and fly-to follow in wave 3b.
- **Who:** Jason (view architecture item 3, Nov 30). **When:** 2026-12-01.

### 3.19 A place's details
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Tapping a place opens its details: name and kind, its organizations, its address (Full scale) or what its representative stands for (Miniature), today's records there so far by kind, failures in crimson with their reasons grouped, a small histogram by hour, where today's visitors came from by home district, the latest records as rows that open, and one line of history from the lens circumstance attached to it, marked Composite. Scenery (the river, Ash River Park, a landmark with no organization) gets only its name and history. Districts and neighborhoods get details of their own (households, records, failures and reasons, top jobs). Every details sheet ends with "Open in systems lens" and "Open in data explorer" as two equal rows. History is never labeled on the land.
- **Who:** Jason (view architecture item 4 and the information architecture check, Nov 30). **When:** 2026-12-01.

### 3.20 A ring layout for the city, in a later plan version
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The plan's Downtown, Inner suburbs and Outer suburbs, stacked north to south in spec-v1.1, make the city feel less real in Full scale. A later plan version moves to a ring layout: Downtown at the center, the Inner suburbs as a ring around it, the Outer suburbs as a partial outer ring along Hollow Parkway. Not built in wave 3a: it is its own wave (a spec revision, then plan-v2: new chunks, addresses, representative buildings, block extents and tag sidecars, and the Miniature's 24 × 18 layout in spec section 7 follows it).
- **Considered:** Bending the existing boundaries (cheapest), or a greenbelt and floodplain between the stacked districts.
- **Built:** as A5, the valley city, not as a ring: [3.38](#338-the-three-ring-layout-drawings-are-a-no-go) turned the ring down and [3.39](#339-a5-the-valley-city-is-the-layout-direction) chose A5. Spec-v2 and plan-v2 were built in wave 3v (2026-12-08).
- **Who:** Jason, on a proposal (his review of the wave 3a preview, [PR #150](https://github.com/jas0nmjames/playground/pull/150)). **When:** 2026-12-02.

### 3.21 A phone guard for Full scale: a byte budget and a light default
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Full scale's detail cache is capped by bytes, not by count, and evicts the least recently used chunks first (never the chunk just added or one on screen): about 120 MB on desktop and about 48 MB on a touch device with a small screen (a coarse pointer and a short side under 900 px). A chunk is counted as its packed geometry on the CPU plus about the same again on the GPU once shown; the surface is procedural, so chunks have no textures and that term is 0. On a touch device under 900 px wide, Full scale defaults to Light quality; a quality the person has chosen and the viewer remembered still wins. Full scale still downloads nothing until the first switch (or a link that names it).
- **Why:** The old cap of 90 chunks was a count, so a dense district could cost far more memory than an empty one, and phones were the likeliest place to run out. The Light default used to apply to any narrow window; a narrow desktop window has the memory for Balanced.
- **Who:** Jason (brief), Build. **When:** 2026-12-02.

### 3.22 Data is a button beside the Systems lens
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Data is a button at the same level as Systems lens, in both cities (in the header on a laptop, on the city's top-left corner below 1,280 px). It opens the data explorer as an overlay on the city, built the way the lens opens and closes: the city pauses, the overlay takes the city's place, **Back to the city**, Esc or the browser's Back close it, and focus returns to the button. The link keeps the open state as `#data`. The explorer reads `?embed=1` to drop its "Open the animation" link when it is inside the overlay; the explorer page itself is unchanged, and the footer's Data link still opens it as its own page.
- **Why:** Data was the one header item that took you away from the city. It is part of the same loop as the lens: look at the day, open the table behind it, go back to where you were.
- **Who:** Jason (view architecture, Nov 30; brief), Build. **When:** 2026-12-02.

### 3.23 Search and fly-to, on plan v1
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** "Find a place, street or address" opens from a button on the city (the `/` key too) in both cities. It searches wave 2's `search_index.json` (places, landmarks, streets, neighborhoods, districts and addresses) and also takes a household id (`H00012`) or a record id. Results are a keyboard-navigable list (arrows, Enter, Esc). In Full scale, choosing one flies the camera there and selects it (the place's details, the household's day, the record); in the Miniature it selects the representative building and offers "Open in Full scale". A chosen place is in the link as `place=`, so the link reopens it. It uses plan v1 positions: when the ring layout (3.20) arrives, search will remap through the v1 → v2 building id map, so a v1 link still lands on the same building.
- **Considered:** A server-side search; ruled out, the index is one 3.4 MB file the page already loads lazily, only on first use.
- **Who:** Jason (view architecture item 3, Nov 30; 3.18 deferred it to wave 3b), Build. **When:** 2026-12-02.
- *Revised 2026-12-24:* it also finds transactions and people ([3.76](#376-find-looks-up-transactions-and-people-not-only-places)).

### 3.24 The lens text agrees with the run and the plan
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** Display text in `systems-lens/blocks.json` was reworded where it contradicted the run or the city plan: Dunmore has branches, two groceries and a dialysis center; the regional hospital is on Hospital Hill in D4; the plasma center is in D2; Hollow Parkway has a toll plaza. Only titles, lines, bodies, labels and one summary changed. No tag, id or pattern did, so record tags and the published counts are unchanged. Each before and after was listed in the pull request for Jason to approve.
- **Why:** A lens that says a town has no bank, while the day shows five, reads as wrong to the first person who checks.
- **Who:** Jason, Build. **When:** 2026-12-02.

### 3.25 Full scale fidelity, first steps: cloud shadows and trees in the wind
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** On Balanced and High, one scrolling cloud shadow darkens the ground and roofs in daylight, and tree canopies (the leaf surface kind) sway with height; Light and reduced motion have neither. Both live in the one surface shader (`city/fs-look.js`), so they cost no new geometry or data. Flat detail layers also get a fixed per-chunk draw order, so where two chunks' flat surfaces overlap, the winner no longer flips as the camera moves. Street furniture, owner changes at Fox Hollow, lettered signs, street-name blades, car kinds, walking legs, half-full lots and grown builder trees are not built; they are listed under "What's next".
- **Who:** Jason (brief), Build. **When:** 2026-12-02.

### 3.26 Chapter one closes: a banking framing, what the model can't see, what's next
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The README and About say why a banking designer made this (transactions are the material product design works on), list what Medianville can't see yet (help between households, costs to the planet, wealth, history as an input, time beyond one day, people in no dataset, meaning and relationships, real places), and say what's next in a short, calm list rather than a backlog. The ring layout (3.20), wave 3b as planned and the Miniature rebuild (wave 4) are deferred, so this phase ends with Full scale, the Miniature, search and Data in place. Credits match everywhere: Claude Fable 5.2 for the first run, Claude Opus 5.5 for v2.
- **Who:** Jason, Build (draft for Jason to edit). **When:** 2026-12-02.

### 3.27 American English in prose
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Prose across the site, README, story, decision log, lens display text and UI strings uses American spellings (neighborhood, color, center, cancel*, gray, meter, and the rest of a fixed word list). Code identifiers, JSON keys, data fields, ids, URLs and file names are unchanged: `neighbourhood` in the plan data stays.
- **Who:** Jason (brief), Build. **When:** 2026-12-02.

### 3.28 "Explore the data" on the intro opens the Data overlay
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The intro's "Explore the data" closes the intro and opens the Data overlay, the same as the header's Data button (3.22), instead of leaving the city. It is still a link to the explorer, so it works without script and in a new tab.
- **Who:** Jason (brief), Build. **When:** 2026-12-02.

### 3.29 Street furniture in Full scale, on High
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** On High, each detail chunk also gets curbs on the road edge, utility poles and yard fences, ported from the era-kits lab. Fences use seven kinds (privacy, picket, chain, rail, wire, hedge, iron) chosen per district kit. It is built from the plan's buildings alone, so there is no new data file, and from its own random stream, so houses and the no-repeat rule are unchanged. It is one extra merged mesh per chunk, not GPU instancing, and Balanced and Light do not draw it. Poles have no wires yet. Owner changes at Fox Hollow stay in "What's next".
- **Who:** Jason (brief), Build. **When:** 2026-12-02.

### 3.30 Ashford hospital text, and the plasma center's "+" removed
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** Ashford E1 now says Medianville Regional on Hospital Hill is "a short trip… in Ashford Mills itself", because Hospital Hill is a neighborhood of D4. On the Pelham block the plasma center's "+" icon is removed, because the center is in D2 and the icon sat on a D1 block; its label, "bus to the plasma center", stays. Display text and one drawn icon only: no tag, id or link changed (A7 still links EC2).
- **Considered:** Moving the icon to the Larkin block (needs a tag check), or keeping it as a bus stop.
- **Who:** Jason (chose option A), Build. **When:** 2026-12-02.

### 3.31 Full scale: the sky follows the camera, districts frame inside the detail range, the Miniature fades out
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** (1) The sky dome rides with the camera, so it no longer goes black when you zoom far out, and the furthest zoom-out is capped from the county's bounds (three quarters of its longer side) so the county still fits. (2) The district tabs (1 to 6) fly to a height read from the current quality's detail range (Light 300 m, Balanced 600 m, High 800 m, camera distance about 90% of it), aimed at the district's center: no per-district heights; the link keeps its camera as before. (3) The Miniature's filler grid beyond the board is removed; the board ends in one soft ground fade, and the board itself is unchanged.
- **Who:** Jason (brief), Build. **When:** 2026-12-02.

### 3.32 Fox Hollow owner changes and grown trees, on Balanced and High
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** About half of Fox Hollow's houses show owner changes ported from the era-kits lab: a screened porch, a sunroom or a bigger deck out back; a shed or a wooden play set; a privacy or black aluminum fence (which replaces the street-furniture back fence on High); solar panels on the slope that faces south (not on a front slope with a cross gable, and none on houses facing east or west); a storm door; a new front-door color; a rock bed. Each house's set is a function of its building id (its own random stream), is part of `sigOf` and so counts in the no-repeat rule, and leaves the builder's own rule (plan and elevation, from `model`) untouched. Yard trees also grow by the era of the block's kit (Pelham 1.1, Fox Hollow 1.15, Larkin 1.25, Dunmore 1.3, Ashford 1.4, Route 9 none), as a taller trunk and fuller crown on top of the base tree. All of it is one more merged mesh per chunk that Light does not show; the cache is counted by bytes as before.
- **Considered:** The lab draws new trees at a size by era; the factors above are Build's reading of its sizes, for Jason to tune. The lab's other changes (driveway widened, repaint, replacement tree, shutters down, paver patio) are not ported.
- **Who:** Jason (brief), Build. **When:** 2026-12-02.

### 3.33 The Miniature ends in v3's board edge, printed as the map sheet's margin
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Nothing is drawn past the board: no land, no ground fade and no table (this replaces part 3 of 3.31). The Miniature ends in v3's pale board, `RoundedBoxGeometry(21, 0.2, 21, 3, 0.08)` with its top at y = 0, standing on its own in the sky's haze, which shows below the horizon. The board's top face is printed in the map sheet's paper, ink and Figtree: a neatline, a hairline, tile ticks, A–T and 1–20 on each tile, and corner crosses. At night it takes the sheet's own blue-grey wash. Details are in [the design record](../reference/medianville-board-edge.md).
- **Why:** v3's edge made the city read as a finished object. Land, or a ground fade, past the board made it look as if it were dissolving.
- **Considered:** The lab's taller rim, a deep base in chipboard or book cloth, and a rim lit only like the city ([`labs/board-edge-collar/`](../labs/board-edge-collar/)). v3's dark 60 × 60 table was built first, but zoomed fully out at a low tilt on a phone its far edge showed as a ledge. A table running to the horizon was rendered beside the board on its own, and Jason chose the board on its own (Dec 3). A title block, scale bar, north arrow, plinth and spotlight were left out of scope.
- **Who:** Jason (brief, lab choice and the board on its own), Build. **When:** 2026-12-02 and 03.
- **Not built:** Car kinds (the lab's seven ages and kinds) were skipped in this pass: `households.csv` does list vehicles, but a driveway can follow a household only by joining the addresses file and the household table inside Full scale, which loads neither at chunk time. They stay under "What's next".

---

### 3.34 The phone map button is a static icon, and one finger only pans the Miniature
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Revises [3.16](#316-one-map-control-per-view-all-opening-the-same-full-map-sheet) (the brief called it 8.2 and 8.3; those numbers are the agents section, and 3.16 holds the map control). Below 1,280 px the map button is a static inline SVG of a folded map, not a county outline with a district dot. It is the same 44 px button as the zoom and turn buttons under it, in the same 4 px card, so the border, background, radius, shadow and width match and the stack lines up. Its accessible name is still "Map: you're in <district>" and still follows the camera; there is still one map control per view, in the same corner. Full scale's live thumbnail from 1,280 px is unchanged. Also: the Miniature starts every touch gesture clean, so a pointer whose `pointerup` never arrived can't turn the next one-finger drag into a pinch (PR #66's behavior, lost again).
- **Why:** The miniature face looked unclean, and its width didn't match the stack.
- **Considered:** A smaller county outline and a thumbnail on phones; both stay a drawing of the land in a control that only needs to say "map".
- **Cost:** The button no longer shows where you are; the district name is in its label and the sheet opens centred there.
- **Who:** Jason. **When:** 2026-12-03.

### 3.35 Full scale starts on High on a phone, with a crash guard
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Revises the Light default in [3.21](#321-a-phone-guard-for-full-scale-a-byte-budget-and-a-light-default). A touch device under 900 px starts Full scale on High, like the best quality the device can show, and still steps down on its own below 24 fps. The byte cap on the detail cache stays. Because the step-down watches frame rate and cannot see a page killed for memory, Full scale sets a flag in `localStorage` when it starts loading and clears it after 10 s or on `pagehide`. If a load finds the flag still set, the last session probably died: it starts on Light, saves that, and says so in a toast. A remembered choice still wins.
- **Why:** Jason's iPhone renders High well, and the Light default was a guess about phones in general.
- **Cost:** An older phone can crash once before the guard moves it to Light.
- **Who:** Jason. **When:** 2026-12-03.

### 3.36 Full scale fidelity, second pass: car kinds, half-full lots, signs, mid detail and wires
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** Five things from the era-kits lab, all on Balanced and High, none on Light (Light's vertices are checked against the code before this pass, and the old box cars stay on Light only). (1) **Lettered signs** on a shared lettering atlas, only for proper names. The plan's landmark names mix names ("Hollow Commons") with descriptions and history ("The red-rated blocks", "Vacant lot (fire, 1978)"), and history is never labeled on the land. A name is lettered when, past small joining words, every word starts with a capital or a digit, with no comma and no year; a quoted name wins (`Branch bank ("First Valley Bank")` reads "First Valley Bank"), a parenthetical is dropped, and a place named "Former …" gets nothing. A building that is such a landmark gets a sign on its front; a scenery place with no building gets its name on two posts; scenery buildings get no sign. Street-name blades stand at the crossing of two differently named roads. A building with no landmark gets no sign, so no business is ever invented. Signs keep a soft glow by day, so one in a building's shade still reads. (2) **Car kinds**: the lab's seven kinds (sedan, compact, SUV, pickup, van, old, box truck) in three ages, mixed by the block's era kit (SUVs and vans on the 1990s plans, sedans and pickups on older streets); how old the cars are is the same in every district. Driveway and curb cars follow the household: the plan's addresses give a building's households, and the run's household table (`vehicles`, which `real-day.js` now keeps) gives their count, joined lazily by building id when a chunk is built, with no new file; with no households there, or before either has loaded, the builder's old decorative car stays and the chunk is rebuilt when the data arrives. (3) **Half-full lots**: parking lots get stalls (none within 2.5 m of a road's edge, where a lot's rectangle reaches the street), painted lines and a fill between 8% and 90% by kind, from a hash of the building id and the lot's index, so one lot is nearly empty and the next half full, always the same. (4) **Mid detail**: window sills and muntins (one pattern per house, by era), the lab's porch forms (portico, hip, shed, stoop with rails; rails and columns on the older porches), side wings and front bays, and condition shown as slightly dulled sills, a few faint stains and a grimy foundation band on the tired houses. Condition is the builder's existing draw, so it is the same in every district. Porch form and wing are part of `sigOf`, so the no-repeat rule can only get stronger. (5) **Wires** (High only): three wires, with a sag, between poles on the same street side that are 6 to 130 m apart. Each is one more mesh per chunk (signs, one per atlas page); a chunk's new parts are built when the quality needs them and are counted in the byte budget, with the atlas textures counted once against the same budget. Parked cars are only geometry: picking works on building footprints and never reads them, and a car stands for no household or record.
- **Why:** The first pass left these in "What's next". Households with no vehicles now show no driveway car and households with two show two, which says something true about the plan without making a car a record.
- **Considered:** Joining the household table at chunk time by loading the whole addresses file inside the chunk loader (it is already loaded for the records, so the lookup is a map get, but it can arrive after a chunk is built, hence the refresh). Drawing letters as geometry (heavy) instead of an atlas. Inventing shop names as the lab does (against 2.4 and the plan).
- **Not built:** Walking legs, which came with movers ([3.37](#337-movers-are-records-in-motion-in-both-cities)). Wires stop at a chunk's edge. Shop signs exist only for the plan's named landmarks, which is few; the other shops stay unnamed.
- **Who:** Jason (brief), Build. **When:** 2026-12-07.

### 3.37 Movers are records in motion, in both cities
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** Carries out the view architecture's H5. A figure on a street is a record with a travel mode and a time, going from the household's address to the record's place, and nothing else. (1) **Which records move.** `walk` becomes a walker; `car`, `carpool` and `ride_from_family_or_friend` become a car; `paratransit` becomes a white van. `transit`, `school_bus`, `ambulance` and `bike` are not drawn (no bus, ambulance or bicycle model yet); the Activity list still holds every one of them. The place is the record's organization in town (or, with none, another household's home); a trip from a home to itself, to somewhere outside the county or with no street route draws nothing. A trip arrives at its record's time (it leaves as long before as its route takes in Full scale), so a walker reaches the café when the coffee is bought, and is gone on arrival. (2) **Both cities.** The Miniature's filler people and cars (`amb`) are removed. Its walkers and cars are placed from the clock, like Full scale's: a figure is on the board while its trip is under way and arrives at its record's time, with the trip's length from the record's own `travel_miles` (walking about 3 mph, driving about 25), from the home's tile to the place's tile. So the board shows the trips in progress at any speed, paused or playing (the first build spawned a figure only as an arc's record passed, which at Live speed left the board nearly empty). In both cities walkers get the first share of the cap, up to 60%: there are about 20 car trips for each walk, and a nearest-first cap filled with cars. Figures draw after the flat ground layers, which have no depth test. Its buses (a missed bus at its stop) and the train stay as transit service (Build's call). They carry no household, cannot be tapped and never stand for anyone. Full scale gets walkers and cars, with no filler at all. (3) **Streets.** The shortest path on the plan's own roads, from `county.json`'s 767 roads, with no new data file. `city/route.js` splits roads where they cross or one ends on another (within 1 m) and joins pieces that end within 45 m (courts stop at a street's edge), which makes the 39,923-node graph one piece with 11 stragglers, then runs A* from the street nearest the address to the street nearest the place. The graph takes about 0.15 s to build in Node (in slices of 5,000 segments in the browser, so no frame stalls) and each route about 0.5 ms; routes are cached by trip. A small precomputed graph file would save the 0.15 s and cost a new file to keep in step with the plan, so there is none. Where a mover is follows from the simulated clock alone (leave at the record's time, walk 1.4 m/s or drive 11 m/s, about 25 mph, along the route), so pausing, seeking and rewinding need no stored state. Route length, not the record's `travel_miles`, sets how long a trip takes. (4) **Tap or click.** A mover opens its record (the Activity list's record sheet; the household is one tap further, as for any record) with a screen-space pick radius of 22 px for a finger and 14 px for a mouse, a ring on hover (with the record's chip) and a ring on the selected one. The camera follows a tapped mover for 7 seconds, then lets go; a drag, a pan or Escape stops it sooner. Parked cars are only geometry and are still never picked; place picking is unchanged where no mover is within reach. (5) **People.** Height follows the person's age from `persons.csv`. The run has no skin tone (race and ethnicity are not skin tone, and nothing here reads them), so each person gets one of eight evenly spaced tones by a hash of their id, which is even across districts and household types and has no link to any district. Clothes are chosen the same way. A **stroller** appears only for a walker aged 14 or more whose record's beneficiary is under 3 (one record in the baseline day). A walker whose disability field is `ambulatory` (serious difficulty walking; 134 walking records) gets a mobility aid: about one in four a **wheelchair** (aged 8 or more, seated with their legs drawn), the rest a **cane** (aged 12 or more), fixed per person. `multiple` alone draws no aid, because it doesn't say walking is hard. Nothing else gets an aid: `vision`, `hearing` and the rest have no visible sign we can honestly show, and a car shows nothing of who is inside. Forms are plain, with no faces and no caricature, the same in every district. Full scale's walkers have two swinging legs in a shared instanced mesh, as the Miniature's do, so "walking legs" is done. (6) **Reduced motion** (`prefers-reduced-motion`, the only setting the viewer has): no figure moves; each live trip is a still end mark at its place for 10 simulated minutes, and following is off. (7) **Caps.** Live movers at once: Light 30 in Full scale, Balanced 120, High 240; on a phone (a coarse pointer and a short side under 900 px, the test of [3.21](#321-a-phone-guard-for-full-scale-a-byte-budget-and-a-light-default)) 20, 40 and 80. Light's city is unchanged; its few movers are their own meshes, so a phone that steps down to Light still shows people on the street (Jason, on the preview, Dec 7). The Miniature allows 90 record-driven movers, 40 on a phone, inside its older limit of 150 agents. Movers are only drawn below a camera height of 1,500 m, and a figure is drawn at least about 7 px tall (a car 9 px long), so it can be found from a distance.
- **Why:** A figure that stands for no record had to be read as one. Cars and people in the Miniature were filler and a moving crowd that no record accounted for; now each one is somebody's trip, and tapping it is the quickest way into that record.
- **Considered:** Drawing buses with real riders (needs stops and schedules the plan does not have). Giving bikes a figure on a bicycle (154 records). A precomputed graph file (see above). Showing a wheelchair for any disability or for paratransit passengers (the passenger is inside a van). Mapping race to skin tone (a wrong inference).
- **Not built:** Buses with riders, bicycles, ambulances and school buses as vehicles; return trips; a figure's lateral weaving at corners. A walker's legs swing with the ground it has covered (one cycle per 1.4 m, in the figure's own scale), not with the animation clock, so they slow and stop with the figure, paused included; before, they swung at a fixed rate while the day's clock carried the figure along. In the Miniature a trip's duration comes from its path at a real pace (walker 1.4 m/s, car 25 mph, in the figures' own scale), so cars cross the board about eight times faster than walkers, and a walker's small bob is one per step, in time with the legs.
- **Who:** Jason (brief), Build. **When:** 2026-12-07.

### 3.38 The three ring layout drawings are a no-go
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** None of the three ring options drawn for [3.20](#320-a-ring-layout-for-the-city-in-a-later-plan-version) goes ahead, including the recommended B. The city should feel real: imperfect, and grown organically over time. Layout exploration continues. Nothing is built, and the spec and plan stay as they are.
- **Considered (all kept for reference):** [A, south-bank horseshoe](../screenshots/ring-options/option-a.svg), [B, full ring across the river](../screenshots/ring-options/option-b.svg), [C, full ring with a three-quarter outer ring](../screenshots/ring-options/option-c.svg); the full comparison is in [ring layout options](../reference/medianville-ring-layout-options.md).
- **Who:** Jason. **When:** 2026-12-07.

### 3.39 A5, the valley city, is the layout direction
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The spec revision that [3.20](#320-a-ring-layout-for-the-city-in-a-later-plan-version) called for works toward A5, the valley city, instead of a ring:
  - Downtown keeps its turned grid on the south bank.
  - The postwar tracts sit around it on both banks, each on its own grid angle.
  - The outer suburbs are four contiguous communities of phases on the dairies, the north uplands and a reservoir. They are threaded by the 2006 toll Parkway and stop at the mile roads.
  - The north-to-south stack is gone.
  - Nothing is built yet. The spec and plan stay as they are until that revision. (Built in wave 3v as spec-v2 and plan-v2, with [3.40–3.43](#340-larkin-keeps-its-tract-east-of-downtown-and-gains-its-own-creek).)
- **Why:** It reads as a city that grew imperfectly, era by era: grids that clash where eras meet, a floodplain left open, ramps that leave dead land, and holdout farms between the subdivisions. The suburbs follow Jason's reference images: a road hierarchy, uniform lots, Levittown's curving street families and a builder's phase map.
- **Considered (all kept):** round 01, [A valley city](../screenshots/layout-exploration/01-a-valley-city.svg), [B two towns grew together](../screenshots/layout-exploration/01-b-two-towns.svg) and [C fingers along the old roads](../screenshots/layout-exploration/01-c-fingers.svg); then revisions of A in [round 02](../screenshots/layout-exploration/02-a2-valley-city.svg) (contour-following streets), [round 03](../screenshots/layout-exploration/03-a3-valley-city.svg) (one designed tract per farm parcel) and [round 04](../screenshots/layout-exploration/04-a4-valley-city.svg) (communities of phases). The chosen one is [round 05, A5](../screenshots/layout-exploration/05-a5-valley-city.svg) ([close-up](../screenshots/layout-exploration/05-a5-valley-city-closeup.svg)). Notes on every round are in the [exploration notes](../screenshots/layout-exploration/README.md).
- **Costs:** The counts fit: D2 has room to spare, and D3 is about 1.3% short at sketch accuracy. But A5 changes spec sections 2–8 and puts several lens texts at risk: `larkin/E1` reads wrong, `larkin.plan` goes stale, `larkin/H3` is loose, and Fox Hollow's toll-road texts need the Parkway-only access rule. The full list is in [the A5 fit check](../reference/medianville-organic-layout-a5.md). A5 also adds new terrain, creeks, a bluff and a reservoir to the city's geography.
- **Later:** Two points from the round-05 review are logged for later, not this week: a 1965–90 growth era filling the corridors between the inner and outer suburbs, and inner-suburb pieces whose edges and grids fit the rail, the river and the mile roads ([logged for later](../reference/medianville-organic-layout-a5.md#logged-for-later)).
- **Who:** Jason, on a proposal. **When:** 2026-12-08.

### 3.40 Larkin keeps its tract east of Downtown, and gains its own creek
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** Larkin Avenue stays in A5's tract east of Downtown (Garfield Park). A new creek, **Brannock Run**, runs north past Larkin's west end into the Ash River, with an unbuilt floodplain beside it, so `larkin/E1`'s floodplain is true of the new land. Larkin runs about 2.1 km, as in spec-v1.1, from the floodplain east to Ninth Street, where the 1961 spur crosses it and dead-ends it. `larkin/E1` is reworded to name Brannock Run (3.43). The name was checked against real places near the field visits by [the name check's method](../reference/medianville-name-check.md#wave-3v-spec-v2-names); A5's Stone Creek, a real subdivision name near Fayetteville, became Shale Run.
- **Why:** It keeps the lens's floodplain story without moving Larkin across the city, and keeps Larkin's length.
- **Considered:** Moving Larkin to the Millrace tract beside Cutler Run; editing E1 to drop the creek.
- **Who:** Jason, on a proposal. **When:** 2026-12-08. **Source:** [spec-v2](../reference/medianville-city-plan-spec.md), sections 2–4.

### 3.41 County roads may reach the outer suburbs toll-free
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The mile roads reach the outer suburbs without a toll; inside a community they are its arterials, and the phases stop at them. The Fox Hollow texts that made the Parkway the way in are reworded as little as possible (3.43). The toll, the plaza, the plate cameras and the mailed bill stay true: the Parkway is the fast way in.
- **Why:** A5 draws the county roads running into the south communities, and a real outer suburb is reached by more than one road.
- **Considered:** The ring work's access rule (the south mile roads end at the farm belt and the Parkway is the only way in).
- **Who:** Jason, on a proposal. **When:** 2026-12-08. **Source:** [spec-v2](../reference/medianville-city-plan-spec.md), section 2 (section roads) and C29.

### 3.42 Sycamore Ridge and Willow Bend move to the north community
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The two neighborhoods become A5's north community on the uplands across the river: Sycamore Ridge west of x 1609, Willow Bend east of it. Their households and places stay in D3.
- **Why:** A5 puts a community on the north uplands, and these two had no fixed place in the lens.
- **Who:** Jason, on a proposal. **When:** 2026-12-08. **Source:** [spec-v2](../reference/medianville-city-plan-spec.md), section 3 (D3) and C30.

### 3.43 The smallest lens rewordings the new land needs
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** As [3.24](#324-the-lens-text-agrees-with-the-run-and-the-plan) did for the run, the lens is reworded only where the new land makes a line untrue, and only as much as that needs. Four lines change in `systems-lens/blocks.json`:
  - `larkin/E1`, title and first plate line: "Cutler Run floodplain" becomes "Brannock Run floodplain".
  - `larkin/H3`: "at the north end of the district" becomes "at the north end of the neighborhood" (D2 now has a tract across the river).
  - The `foxhollow` summary: "reached by a private toll road" becomes "reached fastest by a private toll road".
  - `foxhollow/EC1`: "13 miles or more by the Parkway" becomes "13 miles or more by the Parkway or the county roads".
  `foxhollow/P1` and pattern F1 say nothing about the only way in and stay. The plates (`today`, each context's `draw`) name no compass direction that became wrong, and stay. Each block's plan centre and extent now point at plan-v2.
- **Who:** Jason, on a proposal. **When:** 2026-12-08.

### 3.44 One city across every view before smooth car motion
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** M8's first job is that the Map, the Miniature, Full scale, the systems lens, Data, every day in the day menu and the docs describe the same A5 city, and that Full scale's light and trees match the era kits lab. Car movement (turns, cars that start at the kerb or fade in, spacing, the Miniature's turning) waits for the next run and is named as the known issue on the site and in the README until then.
- **Why:** After wave 3v the Miniature was still v3's 20 × 20 board while the map sheet and Full scale drew A5, so the two views of one dataset showed two cities. That is a bigger untruth than cars that turn badly.
- **Considered:** Fixing the cars first, as the morning's plan had it.
- **Who:** Jason. **When:** 2026-12-08 (the brief's revision at 1:50 p.m. ET). **Source:** [the M8 brief](08-realistic-city/prompts/m8-realistic-city.md).

### 3.45 The systems lens and the Miniature share one grid
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** As a direction: the systems lens and the Miniature share one grid, the board's 24 × 18 tiles with their collar (A–X / 1–18 as built, [3.53](#353-the-miniature-is-plan-v2s-board)). In M8 only a locator ties them (where a block sits on the board, as a grid reference), and only if there is time. Drawing the lens's blocks on the Miniature's cells is a lab after M8.
- **Why:** The lens describes places on the land; one grid lets a reader find a block on the board and the board's area in the lens without a second map.
- **Considered:** Keeping the lens as an overlay with no tie to the board ([4.4](#44-the-lens-as-an-overlay-on-the-city) stays: the lens is still an overlay).
- **Who:** Jason. **When:** 2026-12-08. **Source:** [the M8 brief](08-realistic-city/prompts/m8-realistic-city.md).

### 3.46 Full scale takes the era kits lab's light
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** Full scale's fill light, exposure and grade are the lab's, at the same sim time. Both pages run three.js 0.160 with the same sun (3.8 at noon, same colour), so the sun was never the difference. The differences were: the lab lights every surface from the sky as well (the sky dome drawn into a small image-based light, `scene.environment`, at 0.6), Full scale did not; the lab's hemisphere is the sky tint lifted 35% toward white over a warm ground (0.48 at noon), Full scale's was bluer and stronger but alone; the lab's exposure by day is 0.95, Full scale's was about 0.7; and the lab's grade is gentler (saturation 0.93, contrast 0.17, a 1% lift, split-tone 0.6) than Full scale's (1.12, 0.26, none, 0.7). All four are ported. The sky light and the hemisphere apply on every quality level, Light included; shadow map sizes, shadow type, bias and the sun are as they were, and night keeps Full scale's own values.
- **Why:** In Full scale a wall in shade got only the hemisphere term and was crushed by the contrast curve, so brick, windows and storefronts went nearly black. With the sky as a light, the same wall is a readable mid-tone.
- **Considered:** Raising the hemisphere alone (flat, and shaded sides still lose their blue). Porting the lab's shadow filter and bias (the lab's shadow box is 90 to 440 m across, Full scale's 840 m, so its bias would let acne through). Porting the lab's night values (Full scale's lamps and lit windows are tuned to its own). The Miniature does not share any of this: its `boardLight` and tone mapping in `index.html` are untouched.
- **Who:** Jason (brief), Build. **When:** 2026-12-08. **Source:** [#173](https://github.com/jas0nmjames/playground/pull/173).

### 3.47 Cameras keep the sun behind or beside them
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** A heading helper, `FullView.sunHeading(t, near)` (in `city/fs-look.js` as `sunHeading`), returns the heading that keeps the sun in the rear half of the view at sim minute `t`: the camera stands on the sun's side of what it looks at, so the sun is exactly behind it at heading π minus the sun's azimuth, and the helper allows 70 degrees either way (sun beside the camera) so it can stay near the heading the caller already has (`near`, default the camera's now). With the sun down it returns `near`. The district tabs and every other flight without an explicit heading use it, and so does Full scale's first view. A heading in the address bar is kept as given.
- **Why:** A view into the sun shows only the shaded sides of everything. Jason's two links (heading -3.11 at 1:44 p.m.) looked straight into it.
- **Considered:** A fixed heading per district (hard-coded, and wrong at another hour). Turning the camera as the clock runs (the view would swing under the reader).
- **Who:** Jason (brief), Build. **When:** 2026-12-08. **Source:** [#173](https://github.com/jas0nmjames/playground/pull/173).

### 3.48 Full scale's yard trees are the lab's lobed trees on Balanced and High
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** A yard tree is two meshes. Light keeps the old trunk and two faceted balls (its own mesh, the same vertices, hidden on Balanced and High). Balanced and High, inside the detail range, draw the lab's tree instead: a trunk and two to four round lobes (smooth icospheres, 80 faces), each with its own size, place and green from the lab's eight canopy greens, sized by the era of the block (3.31's growth factors). Beyond the detail range the county has no yard trees (woodlot mounds only, unchanged). No random draw was added, so no lot, street or colour moved; the number of trees is the same, and the phone guard, cache budget and Light-on-phones are unchanged. The grown-tree part of 3.31's own mesh is gone (the lobed tree is the grown tree); the owner changes in that mesh stay. `light-unchanged` now hashes the Light tree mesh with the rest and no longer the Balanced and High own mesh; its golden was recomputed from the code before this change over the meshes Light draws, so it still proves Light's vertices are the old ones.
- **Why:** The faceted balls read as dark cones; the lab's lobes read as trees.
- **Considered:** The lab's two-subdivision spheres (180 faces a lobe, about 2.3 times the memory for no visible gain at this distance). Keeping the old balls under the lobes (they poke through).
- **Who:** Jason (brief), Build. **When:** 2026-12-08. **Source:** [#173](https://github.com/jas0nmjames/playground/pull/173).
### 3.49 The map sheet's names and labels come from plan-v2
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The map sheet's district names sit on the plan's own rings (the ring nearest the area-weighted centre of each district's rings; Open country at a point of the county box), not on plan-v1's literals; the sheet's built-in outline for the controls is a copy of plan-v2's box, county line and rings, kept equal by a test. The reservoir is filled and named, Brannock Run's floodplain is tinted, the unnamed tributary gets no label. A neighbourhood name (Courthouse Square) is set on a paper plate, claims the space of landmark markers, and moves to a free spot inside its own neighbourhood rather than over another name.
- **Why:** The sheet still held plan-v1's district name spots and rings, and Downtown's neighbourhood name was struck through by streets and markers.
- **Considered:** Fetching the 860 KB plan for the thumbnail (no: the page stays light); dropping the county line from the sheet (kept: it is a flat map, the "never on the land" rule is for Full scale).
- **Who:** Claude, track C, on Jason's brief. **When:** 2026-12-08.

### 3.50 Full scale's first frame looks at Courthouse Square from low and oblique
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The Downtown tab, and Full scale's first frame when the aim is Downtown, look at the courthouse landmark of plan-v2 at a 24 degree pitch, as much of its neighbourhood as fits across the view, inside 0.9 of High quality's full-detail radius (720 m), with the sun behind or beside the camera. The heading comes from track E's `sunHeading` in `city/fs-look.js` ([3.47](#347-cameras-keep-the-sun-behind-or-beside-them)), the one function every flight without its own heading uses. A first frame elsewhere keeps its aim, low and oblique. Outer suburbs' tab moves off a thin spot (the north community's meadow) to where the district's buildings are thickest. The other four tabs were checked and stay.
- **Why:** The first frame showed the west end's rowhouse courts from 900 m up, outside full detail, which read flat and repetitive.
- **Considered:** Hard-coded camera positions (no: from the plan); framing every tab obliquely (not needed).
- **Who:** Claude, track C, on Jason's brief. **When:** 2026-12-08.

### 3.51 The explorer's "Didn't work" says what it counts
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** "Didn't work" (6,168 on the baseline day) stays, with its parts named where it appears: 5,009 failed attempts (the record kind, the published number) plus 1,159 records of other kinds that ended declined, abandoned, failed or rescheduled. The viewers' Failures count the same 6,168. README says so. No record or published number changes.
- **Why:** The explorer showed 6,168 beside a Failed attempt kind of 5,009 with nothing to say why.
- **Considered:** Making the two agree by counting only failed attempts (no: the summary's, the agent pages' and the viewers' 6,168 are the established count).
- **Who:** Claude, track C, on Jason's brief. **When:** 2026-12-08.

### 3.52 The lens needs no further rewording on plan-v2
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** A second pass over every line of `blocks.json` against plan-v2 (Larkin, the spur, the river, Brannock Run, the creeks, adjoining districts, Fox Hollow, the north community) finds nothing the new land makes untrue beyond [3.43](#343-the-smallest-lens-rewordings-the-new-land-needs)'s four lines. A test keeps every river or creek the lens names a water body of plan-v2. Left for Jason: Larkin's plate draws the spur at its west and the floodplain at its east, the land has them the other way (a diagram since spec-v1.1, C10 in the city plan spec).
- **Why:** 3.43's rule: change a line only where the new land makes it untrue.
- **Who:** Claude, track C. **When:** 2026-12-08.

### 3.53 The Miniature is plan-v2's board
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The Miniature is rebuilt on the A5 layout: 24 × 18 tiles from `data/plan/v2/miniature.js`, the six districts in their cells with their names (each district's name once at its largest cell, community names smaller), one building for each representative of `rep_buildings.csv` (one home for about 150 households, one place for about 20 organizations, landmarks on their tiles) drawn in its district's era kit at Miniature scale, with the river, creeks, rail, roads, spur and Parkway at board scale. Features run along the gaps between cells (A1 choice 1B); out of town is not a tile but a printed arrow and label on the collar at the State Road's west exit, "To other towns · 79 organizations", tappable like a place (2A); the collar's index is A–X across and 1–18 down, one label per tile (4A). `real-day.js` no longer folds D1 to D6 onto six v3 kinds: each household stands at its representative home's building, each organization at its representative's.
- **Why:** After wave 3v the Miniature was still v3's 20 × 20 town while the rest of the site drew A5 (see [3.44](#344-one-city-across-every-view-before-smooth-car-motion)). One city, one set of tiles, one set of names.
- **Considered:** Warping plan-v2's polylines onto the board through the cells (1A); giving out of town its own tile (2B); keeping the A–T / 1–20 collar as a sheet grid (4B).
- **Who:** Jason, on the A1 wireframe (1B, 2A, 3A, 4A). **When:** 2026-12-08. **Source:** [the A1 wireframe](08-realistic-city/a1-wireframe.md), [the spec](../reference/medianville-city-plan-spec.md) section 7.

### 3.54 What one building stands for is printed on the board
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** "One home stands for about 150 households · one place for about 20 organizations" is printed in the collar's south margin, repeated in the Key, and, below 1280 px where the Key is a button, shown as a small line on the board itself. The figures are the commonest `stands_for` among the representatives in the data, not typed in.
- **Why:** A reader who counts the homes on the board should not take them for the city's households. The line has to be on screen without opening anything.
- **Who:** Jason, on the A1 wireframe. **When:** 2026-12-08.

### 3.55 Flow ribbons between the districts, as built
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** A Flows button in the city's bottom-right controls opens Off · Records · Money · Failures (3.18 as revised: the switch is on the city, not in the Key). Ribbons join the six districts' centroids, their widths the day-so-far totals from the records loaded so far: Records (the default once on) counts every record between a household and a place in another district, Money sums the amounts the Money moved card counts, Failures counts failed records exactly (never sampled, [3.4](#34-failures-are-never-sampled)). They show with the whole board in view and fade as you zoom in; under reduced motion the widths change once a simulated minute. They start off. Activity has no Money flows panel yet, so the popover and the Key say the totals are the day so far from the records in Activity, and the popover lists the six largest; the panel is noted for 3b. Out-of-town places and flows within one district are not drawn.
- **Why:** The Miniature should show no number the rest of the site cannot explain.
- **Considered:** Starting with ribbons on; a segmented control printed on the board.
- **Who:** Jason (3A), Build. **When:** 2026-12-08.

### 3.56 Tilt-shift is on by default in the Miniature (revises 3.13)
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The Miniature's tilt-shift (the focus blur's band, grade and grain) is on by default and still a setting: Focus blur opens on Subtle and can be set to Off or Full. [3.13](#313-the-tilt-shift-lens-comes-back-as-a-setting-off-by-default) said off.
- **Why:** Jason's brief of Nov 30 (C19 in the spec): the Miniature with tilt-shift on.
- **Who:** Jason. **When:** 2026-12-08.

### 3.57 Miniature labels scale with the board, clamped 6–40 px, lower ranks give way
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The Miniature's floating names (districts, communities, landmarks) keep their look: Figtree 600 in ink with a paper halo. Their size now follows the board. Each frame, a label's on-screen font size is 0.62 × its world height (district 0.4, community 0.22, landmark 0.14) × the camera's focal length ÷ its depth, clamped to 6–40 CSS px. Zooming in grows the names until 40 px, then they hold; zooming out shrinks them to 6 px before their fades take them out. Lower ranks give way: by rank (district, community, landmark), and lower on screen first within a rank, a label that overlaps one already placed fades out over about 0.18 s (at once under reduced motion). Districts never hide. Canvases are drawn at 80 px or more and mipmapped, so a 40 px name is sharp at twice the pixel density. The board's edge is unchanged.
- **Why:** With fixed world sizes, names were too big up close and crowded each other. The board edge and labels lab compared the options, and this one kept the look while fixing size and overlap.
- **Considered:** Constant screen size; fixed world size as built in [3.53](#353-the-miniature-is-plan-v2s-board); moving Inner suburbs' label away from Downtown's (not needed: at the default camera they sit about 130 px apart at 1440 and do not touch at 390).
- **Who:** Jason, after the board edge and labels lab. **When:** 2026-12-08.

### 3.58 Miniature labels: pinned chips
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** Revises the look and the anchoring of [3.57](#357-miniature-labels-scale-with-the-board-clamped-640-px-lower-ranks-give-way); its size and give-way rules, the fades and the Inner suburbs handling are unchanged (em = clamp(0.62 × h × focal ÷ depth, 6, 40 px), by rank, lower on screen first, the overlap rectangle now the chip's). The names are chips: Figtree 600, a pill with padding 0.28 em × 0.75 em, a 1 px hairline (#DDE2EA) and a soft shadow. A district chip is navy (#0E1B2E) with white text; a community chip is white with ink text; a landmark's is a smaller paper chip (radius about 0.5 em, padding 0.22 em × 0.55 em, weight 500, text #2A3547) with no stem. Each district and community chip stands on a thin stem from a dot on the ground at its label tile (the tile top, y 0.04) up to its bottom centre: ink (#0E1B2E) for a district, #5B6676 for a community; the stem is 1.5 CSS px wide and the dot a white circle of radius 3.2 px with a 1.5 px stroke in the stem's colour. Both are sprites re-sized each frame, so they stay that width at every distance and angle, drawn like the labels (layer 1, no depth test, just under the chips). They take the chip's opacity, go when it gives way and count for nothing in the overlap rules. Chips are raised: a district chip's bottom stands at ground + 1.3 and a community chip's at ground + 0.75, plus whatever the label's old height stood above 0.3. The chip is the only part that is a label: as before, the names are not pick targets (only the out-of-town label on the collar is), and the stem and dot are never. The out-of-town label stays printed on the collar. Canvases are drawn at an 80 px font or more with mipmaps, so a chip at the 40 px ceiling is sharp at twice the pixel density.
- **Why:** Jason chose "Pinned" in the board edge and labels lab (Dec 8). A chip reads on any ground at any size, and a stem says which tile the name belongs to once the chip is lifted clear of the buildings.
- **Considered:** The halo text of 3.57 (a name read against busy roofs and fields); a chip standing on the tile with no stem (unclear which tile); world-space lines for the stems (they thin out as you zoom out).
- **Cost:** A chip is about 1.7 em tall, not 1, so a few more community and landmark names give way where they are crowded; each district and community chip adds two small sprites; the chip canvases are larger (about 33 MB of textures for the 31 chips, mipmaps included, up from about 13 MB).
- **Who:** Jason, after the board edge and labels lab. **When:** 2026-12-09.

### 3.59 Full scale opens on High; automatic drops aren't remembered
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** Revises the Balanced default of [3.14](#314-the-minimum-phone-is-an-iphone-14-or-newer) (as revised) and extends [3.35](#335-full-scale-starts-on-high-on-a-phone-with-a-crash-guard). With nothing saved, Full scale opens on High on a desktop as on a phone. The phone crash guard of 3.35 is as it was: a touch device whose last Full scale load never cleared its flag starts on Light, says so, and (as 3.35 decided) saves that, so a phone that is killed once stays on Light until its visitor chooses another level. The automatic step-down in `city/fullscale.js` (below 24 fps for 5 s, one level) and its toast stay, but a step-down lasts for that visit only. Only a choice made in View settings is saved, and only what was just set: changing the tilt-shift no longer saves the quality in force, which is how a step-down could be saved before. The setting moves to `medianville-view-settings-v2`. Migration: v1's saved quality could be a choice, a step-down saved by a later tilt change, or the default (a tilt change saved whatever quality was in force, Balanced on a desktop), and the saved values cannot tell them apart, so none is carried over: the tilt is, the quality is dropped, and everyone starts on High once. v1 is left in place and read only when v2 is absent.
- **Why:** Jason wants Full scale to open at its best everywhere. One slow stretch should not keep someone on a lower level for good.
- **Considered:** Carrying over a v1 quality of Light or Balanced as chosen (it would keep people on a level they never picked); carrying over only a v1 quality of High (the same as the new default, so no difference); saving the step-down but expiring it.
- **Cost:** A desktop that was comfortable on Balanced now starts on High and, if it is too slow, steps down by itself after about 7 s (the toast says so) on every visit. Someone who chose Balanced or Light before has to choose it again once. On a phone-sized window the default view's detail cache is over the phone cap of [3.21](#321-a-phone-guard-for-full-scale-a-byte-budget-and-a-light-default) on High (178.6 MB against 48 MB, because the cap evicts only chunks that are off screen; Balanced 106.3 MB, Light 21.9 MB). High has been the phone default since 3.35, so this change leaves that as it was and records it here; a real iPhone's frame time on High was not measured (no device here; the software renderer's 967 ms on High against 200 ms on Light says only that High costs about five times Light).
- **Who:** Jason. **When:** 2026-12-09.

### 3.60 Downtown frames the courthouse; era-kit detail per district, starting with Downtown
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** Three things, for Full scale's fidelity 3 pass. (1) The Downtown tab frames Courthouse Square, as [3.50](#350-full-scales-first-frame-looks-at-courthouse-square-from-low-and-oblique) meant. It aimed at the courthouse, but the sun rule of [3.47](#347-cameras-keep-the-sun-behind-or-beside-them) picked heading 0 at every hour and a 64 m tower stood on the sight line. `clearHeading` in `city/fs-frame.js` now turns, within the headings the sun rule allows, to the one the plan's buildings hide least (noon: 25° west, hidden height 33.6 m to 0); `tests/viewer/frame.test.cjs` checks 8, 12 and 16 h. (2) Each era kit gets its own module, `city/fs-era-<kit>.js`, with building, chunk and sign hooks that write only into the Balanced and High layers, so Light is unchanged (its hash test passes as it was). Everything comes from the plan (lots, streets, places, kits) through seeded streams; nothing is placed by position or name, and signs carry only the plan's own text. (3) Downtown's module ports the Pelham kit: brick fronts in the lab's twelve colours, painted brick and limestone; bracketed cornices, corbelled and stepped parapets and a stripped top on some tired buildings; storefronts with bulkheads, display glass, recessed doors and transoms; awnings on about three in ten; blank sign boards (a named place's name goes on its own board), house numbers from the plan's addresses, a landmark's name on its parapet, and the plan's one ghost sign on a party wall; street trees in grates, acorn lamps, meters, benches and curb parking; fire escapes, rear extensions and roof hatches; paved back yards behind rowhouses. On Balanced and High, about 45% of windows light at night (Light keeps its share), fewer at dusk, in a warmer amber.
- **Why:** Jason asked for every district to be as rich as its era kit at the same camera and time. A module per kit keeps each district's pass in one file and one pull request.
- **Considered:** Raising the Downtown camera above the towers (it would lose the street); new data files for shop names (the plan has no names for most shops, and signs must not invent businesses).
- **Cost:** A Downtown chunk's Balanced and High data grows from about 1.2 MB to about 1.9 MB (detail 1.13 to 1.6 MB, cars 0.11 to 0.32 MB), after a trim that made street trees and curb cars lighter. The phone guard's caps of [3.21](#321-a-phone-guard-for-full-scale-a-byte-budget-and-a-light-default) and the crash guard of [3.35](#335-full-scale-starts-on-high-on-a-phone-with-a-crash-guard) are unchanged, so a phone holds fewer Downtown chunks at once. The big lawns inside rowhouse blocks are the plan's lot ground, drawn on Light, and stay. Frame times were measured only in a software renderer, with other captures running (about 550 to 1,000 ms on High against 220 to 330 ms before), and say nothing about an iPhone.
- **Who:** Jason, on an overnight brief. **When:** 2026-12-15.

### 3.61 Open country gets the Route 9 kit's farmsteads, windbreaks and fence lines
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The second district of the fidelity 3 pass ([3.60](#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)). `city/fs-era-route9.js` adds, on Balanced and High only: barns in board-and-batten with sliding doors, tin roof ribs and a ridge cap, white trim on red barns (grey barns stay grey), hay hoods on gambrels and slats on corn cribs; silos with hoops, a dome and a ladder. A farmhouse and the outbuildings nearest it (by distance, within the chunk) make a farmstead: a gravel yard with ruts, two to four grain bins, a machine shed on about 4 in 10 and a corn crib on about 3 in 10, a garden plot, a propane tank and a yard light on a pole. Every farmhouse gets an L of 8 to 14 conifers on its north and west sides, shade trees, a gravel lane and a mailbox at the lane's mouth. County, section and route roads get post-and-wire fence lines on both sides and a pole line on one, broken at crossings, lanes and buildings; field edges get a darker grass margin and, on about 3 in 10, a hedgerow. The builder now records the colour it drew for a barn or silo (no new random draw), so Light is unchanged.
- **Why:** The scope ([reference/fidelity-3-scope.md](../reference/fidelity-3-scope.md)) put Open country's gap second: bare striped fields and box barns against the lab's farmsteads.
- **Considered:** Wires between the new poles (the High wire layer is built from the builder's own pole list, which the era hooks don't reach); placing outbuildings by the plan's building ids (ids say nothing about which farm a barn belongs to, and nothing may be placed by id).
- **Cost:** An Open country chunk's detail data grows from about 15 KB to about 320 KB, still under a dense Outer suburbs chunk (about 1.1 MB). The phone guard's caps are unchanged. A farm lane near a chunk edge can end at a fence drawn by the next chunk, and farmhouses with no outbuilding in range get no yard, bins or light. Frame times in the software renderer barely moved (about 310 to 370 ms on High at 1440 px, before and after).
- **Who:** Jason, on an overnight brief. **When:** 2026-12-15.

### 3.62 Outer suburbs gets the Fox Hollow kit's fronts, garage doors and entries; one condition mix
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The third district of the fidelity 3 pass ([3.60](#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)). `city/fs-era-fox.js` adds, on Balanced and High only: a facade skin on every Fox Hollow house in the lab's siding colours, chosen by street and lot so neighbours differ, with a brick or stone-veneer lower front on a share by elevation, corner boards, an eave fascia and shutters where the builder drew none; panelled garage doors with surrounds and, on some, a row of small panes; the lab's entries (a portico on the Ashby A, a full porch with columns and rails on the Ashby B, hip porches on the Ashby C and Everett, a shed porch on the Brookfield); mulch beds with shrubs along the foundation, a young street tree on about 3 in 10 lots, a lamp post by the walk on about 1 in 4, a mailbox at each drive, and street lights every 60 m on the collector roads. Condition comes only from each house's own draw, the same mix in every district (kept 62, fair 27, tired 11 in 100): kept is clean, fair is slightly faded, tired is faded with one quiet sign of age (a weathered garage door or faded shutters). Worn, not derelict: no boarding, nothing missing. The era kits lab's Fox Hollow now draws the same shared mix, a house that drifts keeps its weeds but no longer turns fair, and its lawns are one family of greens.
- **Why:** The lab's critique found half of Fox Hollow looked fair or tired and its lawns a patchwork, and Full scale's Fox Hollow read as uniformly dull grey. One condition mix everywhere keeps wear from being sorted by district.
- **Considered:** The critique's own suggestion, Fox Hollow weights of about kept 8 / fair 2 / tired 0.5 (it would make the outer suburb look better kept than the rest of the county by rule, the exaggeration by district the brief rules out); a fine lawn tint per lot (a full plate per lot, skipped for bytes).
- **Cost:** A Fox Hollow chunk's detail grows by about 0.4 MB (chunk 7_20: 0.59 to 1.02 MB of fine mesh, about 15% of its whole detail data); the phone guard's caps are unchanged. The plan sometimes lets two garages overlap or a house back onto a road, and the skins sit on those walls too. Frame times only in a software renderer, with other captures running: about 460 to 860 ms after against 450 to 750 ms before.
- **Who:** Jason, on an overnight brief. **When:** 2026-12-15.

### 3.63 Satellite city gets the Ashford kit's porches and owner colours; roof wear and tarps are shared by every district
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The fourth district of the fidelity 3 pass ([3.60](#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)). `city/fs-era-ashford.js` adds, on Balanced and High only: full-width porches on the mill houses (the deck, shed roof and posts run to the wall ends; posts square, iron or column; a front step on most), gable or hip porch roofs on gable-front cottages, a second front door on the mill duplexes still in two units; a siding skin in the lab's paint, vinyl and asbestos-shingle colours stepped by lot so neighbours differ, and on duplexes still in two units one colour per half and on about half of them a roof colour per half; chain-link or picket front fences with a gate at the walk, clotheslines in about 3 in 10 back yards and garden plots in about 2 in 10; window air conditioners, a few dishes, chimneys, rear lean-tos where there is room, and a porch light by each front door. Roof wear moves to one shared helper, `city/fs-roof.js`, called for every kit's houses so the rates are the same in every district and depend on each house's own condition draw only: kept roofs as they are, about 2 in 10 fair roofs and 35 in 100 tired roofs with a newer patch on one slope, and a tarp on about 6 in 100 tired roofs. The tarp is a bleached grey-blue (#7d8f9e) with tie-downs, and never on two houses within two and a half lots of each other. The era kits lab's company rows take the same tarp colour and never put a tarp next to or one unit from another.
- **Why:** The lab's critique found Ashford Mills' two tarps on neighbouring units, the most saturated thing in the scene, singling the street out. Full scale had neither tarps nor owner colours. Sharing the wear keeps it from being sorted by district.
- **Considered:** Tarps for Ashford Mills only, as in the lab (wear by district); the lab's saturated blue.
- **Cost:** The densest Ashford chunk's detail grows by about 0.5 MB (34_-1: 1.03 to 1.54 MB of fine mesh); the phone guard's caps are unchanged. Every district's tired and fair roofs change a little on Balanced and High. The 8 company rows get no per-unit treatment (their roofs come from a generic block). A tarp is only placed at least 30 m inside a chunk, so the rule holds across chunk edges. Frame times only in a software renderer, with other captures running: about 580 to 930 ms after.
- **Who:** Jason, on an overnight brief. **When:** 2026-12-15.

### 3.64 Rural town gets the Dunmore kit's forms, outbuildings and gardens
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The fifth district of the fidelity 3 pass ([3.60](#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)). `city/fs-era-dunmore.js` adds, on Balanced and High only, per plan model: end chimneys and, on about half where the lot has room, a one-storey rear ell on the I-houses; a wraparound porch and, on about 3 in 10, a six-sided corner tower with a pointed roof on the Victorians; a hip dormer on the foursquares; a front gable bay on the gabled ells; a deep porch on slim posts over brick piers on the bungalows. Every model has a porch with posts, a rail band and a roof, and the generic porch stands aside for them. Behind the houses: a gravel drive beside the house to a detached garage or shed (about 4 in 10 garages two-car, in clapboard, board or corrugated metal) with a pickup in front of some, vegetable gardens, a conifer row along the back, lilacs by the porch, extra shade trees, woven-wire back fences, clotheslines and propane tanks, each placed only where it clears neighbours, roads and the chunk edge; mailboxes on posts at the curb; lamps where one street ends on another. `city/fs-era.js` now owns the generic-porch override and asks each kit's `porchSkip(b)`, so two kits can't overwrite each other. Condition is colour only, from each house's own draw.
- **Why:** The scope put Rural town after Satellite city: a regular grid of similar houses on lawns against the lab's I-houses, foursquares and Victorians with drives, garages and gardens out back.
- **Considered:** Individual balusters (a slatted band reads the same at Full scale's distances for far fewer vertices); moving the plan's houses to vary the setbacks (the plan places them; only porch depth varies).
- **Cost:** About +0.49 MB of detail on the densest Rural town chunk (87 houses: 0.48 to 0.98 MB of fine mesh), after a trim of trees and porches; the phone guard's caps are unchanged. Because every yard feature must fit clear of its neighbours, drives reach about half the houses and back fences about a quarter, under the lab's rates. Frame times only in a software renderer, with other captures running.
- **Who:** Jason, on an overnight brief. **When:** 2026-12-15.

### 3.65 Inner suburbs gets the Larkin kit's forms, garages, fences and back yards
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The sixth and last district of the fidelity 3 pass ([3.60](#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)). `city/fs-era-larkin.js` adds, on Balanced and High only: dormers with windows on the capes; a picture window and brick wainscot on the ranches; a band and brick base on the split-levels; hoods on posts over stoops and a gable over porches; a siding, brick, asbestos-shingle or pink-brick skin on about 55% of houses, stepped by lot so neighbours differ; a detached garage at the back of capes and two-storeys with no attached garage, the drive run out to it; back chain-link on about half the houses, side fences (chain, privacy, picket or hedge) on about 45% and low front hedges on about 20%, each drawn on one side of a lot line only and past the furniture's own runs; sheds, swing sets, clotheslines, gardens and a big back tree on most lots; street trees on the avenues every 12 m, clear of walks, drives, poles and corners. `city/fs-kits.js` records yard trunks and the furniture's fence runs for the kit, without new draws. Condition is colour only, from each house's own draw.
- **Why:** The scope ranked Inner suburbs the smallest gap: the plan's houses were right, but backs, fences and street trees were thin against the lab.
- **Considered:** Moving the plan's houses to fit more garages (the plan places them); individual pickets (a 4 m spacing reads the same at Full scale's distances).
- **Cost:** About +0.5 MB of detail on the densest Inner suburbs chunk (125 houses: 0.87 to 1.37 MB of fine mesh), after back trees were cut to one lobe; the phone guard's caps are unchanged. Detached garages fit about 30% of the houses that could take one, under the lab's rate, because each must clear neighbours, roads and trees. Frame times only in a software renderer, with other captures running.
- **Who:** Jason, on an overnight brief. **When:** 2026-12-15.

### 3.66 Street lamps throw warm pools on the road and pavement at dusk, in every district
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The lab's lamps throw warm pools on the road; Full scale had dark streets with lit boxes (the scope's last open gap, [3.60](#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)). One shared path does it for all six districts, on Balanced and High only. `city/fs-lights.js` `lampPools` scans each chunk's geometry for the lit lamp material (kind 13: Downtown's acorn lamps, Rural town's corner lamps, Fox Hollow's lamp posts and collector lights, Satellite city's porch lamps, the yard lamps, Open country's yard lights) and emits one soft quad on the ground under each, radius from the lamp's height (about 1.7 times, 3.2 to 10.5 m, porch lamps weaker). The quads are one extra mesh per chunk drawn by one additive material (`makePool` in `fs-look.js`): no three.js lights, no per-lamp cost, strength is the existing lamp uniform (`FID.uLamp`), so it is 0 by day and rises through dusk with the lit windows. Its place in the ground's vertical order (see the city README) is after the lane markings (order 8.5, so the lines are lit too) and before every solid, so buildings, trees and cars hide it where they stand over it. Inner suburbs, Satellite city and Open country had no street lamps; `roadLamps` adds them as Fox Hollow's collector lights are placed (plan-derived, seeded from the road's id, every 60 m on streets and avenues, alternating sides, never in a lot or a crossing; on county roads every 90 m within 160 m of a farmstead). Light is byte-identical.
- **Why:** At dusk the lit windows and glowing lamp heads were the only light; the streets read as dark with bright boxes.
- **Considered:** Real-time point lights per lamp (hundreds a chunk, and far over the phone guard); a term in the shared ground shader fed per chunk (the ground layers are shared with Light, which must not change); lighting Light's lamps (the Light baseline is locked).
- **Cost:** One extra mesh a chunk of about 4 vertices a lamp (a few KB), counted in the detail cache. The phone guard (3.21) caps it at 24 pools a chunk and drops porch lamps; a desktop caps at 192. Frame times only in a software renderer.
- **Who:** Jason. **When:** 2026-12-15.

### 3.67 Full scale's camera comes down to street level
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The Full scale camera's floor goes from 40 m to an eye height of 2 m (`city/fullscale.js`). Below 40 m the pitch limit falls from 8° to 10° above the horizon, a descent pulls the pitch toward 2° and a rise lets it climb back to the default, and the lens widens from 30° to 58° so a street fills the frame. The eye (not the point it looks at) is kept out of every building it is lower than, with a 0.9 m margin, and slides along the wall; the ground is y = 0. Below 40 m a **Back up** button (44 px, named, keyboard reachable) and the B key fly the camera up to 140 m over where it stood, looking the way it was facing; scrolling or pinching out, and the district tabs and keys 1 to 6, also come back up. Under reduced motion every one of these is a cut with the short crossfade. Picking, movers, the minimap, the `cam` address (its height may now be below 40) and the quality step-down are unchanged. The era kits, the quality ladder and the phone guard's caps are untouched, and nothing in Light's mesh changes. Below 40 m, turning, tilting and pinch-zooming pivot about the eye, and a zoom keeps any tilt the visitor added (fixed after Jason's phone check on the preview: two-finger gestures had swung the eye along the street and snapped the tilt back). Above 40 m a tilt swings round the point looked at and keeps the camera's distance, as the Miniature's does, never tilting it below 40 m; and the two-finger gesture is applied once a frame with both fingers, zooming only once their spread has changed by 6% (fixed after Jason's check, Dec 17: a two-finger drag had read as a zoom). On a trackpad, in both cities and the map sheet, a two-finger swipe pans and a pinch zooms with the fingers; a mouse wheel still zooms in steps. The browser reports all three as scrolling, so the kind is judged at the start of each burst (a pinch carries ctrlKey; a mouse moves by lines, by 100 px or more, or by Safari's 4.000244140625 px steps; a trackpad starts small) and kept for the burst.
- **Why:** The era kits were drawn to be seen from the street, and the lab already has a street-level eye; Full scale could not get below 40 m, so the porches, shop fronts and signs could not be seen from where a person would stand.
- **Considered:** Walking along a road (the visitor places the camera freely instead); collision with trees, poles and cars (the eye can pass through them; only buildings and the ground stop it); a separate street mode (one camera with a lower floor keeps every gesture the same).
- **Cost:** Close up, more of the detail kit is in view at once; frame times are measured in a software renderer only, so the iPhone check decides whether Light needs less here. Nothing is saved or requested that was not before.
- **Who:** Jason, on a brief. **When:** 2026-12-15.

### 3.68 A background crowd on the sidewalks; record walkers carry a diamond in their record's colour
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** Full scale gets a background crowd: people on the sidewalks who are not records (`city/fs-movers.js`, `crowdSync`). It walks every street, avenue and arterial's sidewalks, up the block and back, as many per 100 m of street as the district calls for (Downtown 70 at the busiest hour, about the era kits lab's shop block, Satellite city 7, Inner suburbs 5, Rural town 3.5, Outer suburbs 2.5, Open country 0.6), each 50 m of a street taking its own district; within a district the busy places draw people, so those figures are the most a block gets: avenues and arterials take all of them, streets 60%, sections 50%, loops 35%, courts 30%, and a block takes all of that near a landmark (within about 140 m, falling off with distance) and a quarter far from any (Jason, Dec 16: the same crowd on every block felt too many for a city of 100,000; vacant lots, garages and parking lots draw no one); all of it scaled by the hour (few at night, the most at lunch, a second rise at five). These densities are a look, not data: they come from no source and nothing counts them. It is drawn on Balanced and High only (at most 450 figures on screen on High, 240 on Balanced, 90 on a phone, spread over the view with the nearer ones and the street the eye stands on first; each at least about 7 px tall, as record walkers are), never on Light, never with reduced motion, and only below 600 m. No one walks through a building that stands on the sidewalk's line (each 10 m of each side is tested against the chunk's footprints once it has loaded). **Background crowd** in View settings turns it off and is remembered. A tap on a crowd figure says what it is ("Background crowd: added for life on the street, not a record") instead of opening anything, and it never takes a hover ring. Record walkers keep everything they had and now carry a small diamond over the head in their record's colour, the legend's colours, so a walker who is a record can be told from the crowd at a glance. The crowd is drawn with the same figures, palette and care as record walkers and is never dimmed. Lingering: a record walker already goes inside on arrival (the figure ends at the door), which is kept; standing at benches, bus stops and porches for the record's time is not built.
- **Why:** Records hold only errand trips, so Downtown had about 36 walkers in motion at noon across the whole district, against 100 on one block of the era kits lab, and from the street-level camera ([3.67](#367-full-scales-camera-comes-down-to-street-level)) the streets read as empty. Revises [3.37](#337-movers-are-records-in-motion-in-both-cities) in Full scale only: cars, vans and the Miniature are still records alone.
- **Considered:** Muting the crowd's clothes, or clothes and skin, to set records apart (mocked up: greying people reads badly, and dimming the extras treats them as lesser); people lingering at their destinations (puts figures standing still on sidewalks, which reads as idle extras); adding the missing real trips, walks home and the walk legs of transit and car trips (needs a new simulator run; still the record-true route for later).
- **Cost:** Three instanced meshes and one more for the diamonds; a few hundred position updates a frame near the camera; no data, no requests. Light is unchanged (light-unchanged hash).
- **Who:** Jason, from mockups. **When:** 2026-12-16.

### 3.69 Open country catches up: fields as on the day, paddocks, bales, ponds and true gambrels
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The recheck ([reference/fidelity-3-recheck.md](../reference/fidelity-3-recheck.md)) left Open country the one district behind the era kits lab: flat striped fields and thin farmsteads. On Balanced and High only: (1) the fields (`city/fs-fields.js`, layer `fieldsHi`, built the first time Balanced or High is on) look as the plan's crop does on 3 March, the day of both the city and the lab: corn and soybean fields are last year's stubble in 30- and 15-inch rows, wheat is winter wheat greening in drilled rows with tramlines, `stubble` is cut small grain in combine swaths, `fallow` is plowed, hay and pasture are dormant grass with tussocks (surface kinds 19 to 24 in `city/fs-look.js`). Each field stands 3.5 m in from the plan's edges, so a grass headland runs between neighbours; its rows run along or across by a hash of its place and turn in a 12 m strip at each end. (2) `city/fs-era-route9.js`: a paddock with a board fence against the barn's side away from the house (or its back) on about 6 in 10 barns, a line of round bales along a barn wall on about 7 in 10, and a farm pond with a muddy bank and a few trees out in the field at about a third of farmsteads; gambrel barns get their two-slope roof (the builder's low gable stays inside it for Light), with the hay hood moved up under the ridge. (3) The kit's cones were wound inside out, so grain bin roofs did not show from above and windbreak cones were lit from within; fixed.
- **Why:** Jason asked for the open plan items to move; the recheck named Open country's two gaps, farmstead groups and field variety. The barns, silos and sheds were there all along (the recheck's frames looked along County Rd 12, the hamlet road, where most homes are rural houses without outbuildings), so the farmstead work adds what the lab's farms have and Full scale's lacked.
- **Considered:** Splitting the plan's 780 m fields into smaller ones with other crops (the plan gives one crop per field, and detail comes from plan data); the lab's crossroads hamlet (the plan names no such places); tractors and pickups in the yards (cars are left to M9); changing the old `fields` layer (Light must not change).
- **Cost:** About +15 KB of fine mesh on an average farm chunk (158 to 173 KB over 200 farm chunks; the largest 345 to 375 KB); the fields layer is about 14,000 vertices (under 0.5 MB), built once and never on Light. The phone guard's caps are unchanged. A pond sits in whatever field is there, crop or pasture. Frame times only in a software renderer.
- **Who:** Jason, on a brief to move the plan's open items. **When:** 2026-12-23.

### 3.70 Cars drive a line of their own and turn about their wheels
- **Milestone:** M9, car movement (plan 1.3)
- **Decided:** A car no longer follows its route's polyline. `MVRoute.Drive` (`city/route.js`) builds the line it drives: the lane offset and the centre line taken as a running mean over a window, so corners round off and a change of lane is a drift; a speed profile that starts and stops at rest and slows for corners; kerb to kerb, from beside the home's door to beside the place's. A car behind another in its lane keeps a 2.5 m gap and brakes rather than jumping back. Cars grow in and shrink away instead of popping. The Miniature's cars drive the same kind of line in tiles. Then, after Jason's look at the preview, the body turns about its wheels: its rear and front axles each run on the line and the body points from one to the other (a 2.8 m wheelbase in Full scale), and corners are taken a little quicker (3.2 m/s² sideways, from 2.5). Details: [known-issues-movers.md](06-refinements/known-issues-movers.md).
- **Why:** Cars turned a corner in one frame, flipped lane at each corner, stood on top of each other and appeared and vanished at the door.
- **A call made by eye (Jason, Dec 23):** With the first build, every check passed: no turn over 30° in a quarter second outside a few hairpins, every corner slowed, no overlaps. Jason watched it on his iPhone and said the turns were "almost too slow sometimes" and that something still didn't feel natural, and he named the likely cause himself: "it might have to do more with how the cars rotate than the speed." He was right, and Claude had not seen it. The body swung about its middle, following the line's direction at its centre point, so through a turn a car pivoted like a turntable instead of steering. A real car turns about its rear axle, with the nose leading and the tail following a tighter path. The tests measured how fast the heading changed and how fast the car went, but not how the body moved relative to its path, so they could not catch this. It is kept here as an example of the attention to detail the numbers missed. Any motion change gets the same check by eye on a phone before it ships.
- **Considered:** Slowing the turn further, or speeding it up only (the speed was not the problem); a full bicycle model with steering (more than the look needs: two axle points on the line give the same pose).
- **Cost:** A few more line lookups per car a frame (up to 240 cars). No data, no requests. Walkers unchanged.
- **Who:** Jason (the brief, and the rotation call); built by Claude. **When:** 2026-12-23.

### 3.71 People and organizations open in the city, and a person can be reached from the city itself
- **Milestone:** Plan 1.4p, after explorer to viewer ([#122](https://github.com/jas0nmjames/playground/issues/122), [#207](https://github.com/jas0nmjames/playground/pull/207))
- **Decided:** The viewer opens `#person=<id>` on that person's day (the household's day sheet, kept to the records where they act, benefit, pay or are paid) and `#org=<id>` on the organization's own sheet at its building. The explorer's person and organization sheets link there ([#248](https://github.com/jas0nmjames/playground/pull/248)). A person pauses on their last record, like a household. An organization pauses at the end of its busiest hour, because its last record is often a late-night settlement (the coordinator's pick, easy to change). After Jason's look, and his approval of wireframes (project files, people-in-city/), three more changes: a "Who lives here" list on the household's day; "Who" and "For" on a record's sheet; and on the person's day a "Lives in Household …" row with "Everyone's day ›" and a "Lives with" list, in place of a main button that pointed at the household. People are named as the explorer names them (age and occupation or work status), with their relationship to the household's head from the run (Spouse, Partner, Child…), which Jason asked for.
- **Why:** The explorer describes people. The city showed only households and records, so a person's day had no place in it.
- **A call made by eye: information architecture (Jason, Dec 23):** The first build passed every check: both links opened the right sheet, in place inside the Data overlay and standalone, on desktop and phone. Jason looked at it and found two things Claude had not. First, there was no way to reach a person from the Miniature or Full scale. The only way in was the explorer, and the tests started from the explorer or from the address, so they never asked how someone in the city would get there. Second, the person's sheet was titled "Person's day", but its one main button was "See the whole household's day". That put the household on the same level as the person and changed the sheet's subject. Claude had the screenshot in front of it and didn't flag either. Both are information architecture: how people find a thing, and what a screen treats as its subject. They are kept here as an example of the judgement the checks missed. A new kind of sheet or link gets the same review: how does someone reach it from where they already are, and does every main action keep the sheet's subject?
- **Considered:** Leaving people reachable only through the explorer (the city would still hide them). A separate people list or search (more than needed: households and records already lead to everyone). Renaming households after people (the first-visitor review's wider finding, [reference/first-visitor-review.md](../reference/first-visitor-review.md), still open with Jason).
- **Cost:** A person-to-household map, a short label and a relationship for each person, kept from the persons table the viewer already loads. No new files or requests.
- **Who:** Jason (the brief, and the information-architecture call); built by Claude. **When:** 2026-12-23.

### 3.72 One set of movement rules for both cities; zooming below 40 m glides toward the spot under the cursor
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** In Full scale, a scroll, pinch or zoom key below 40 m now moves the eye toward the ground spot under the cursor (or the fingers, or the screen's middle), instead of dropping straight down where it stood. Each step moves the eye along the line to the spot by the same share as the height falls, so it lands at 2 m a few metres short of the spot, facing it, and zooming out retraces the path. The spot is held for the rest of a wheel or pinch burst while the cursor stays within 24 px (1.5 s between steps at most at first; since Dec 24 also across a longer pause, as long as only the zoom has moved the camera, because a slow scroll slid the eye about 100 m on down the street), because the pitch lifting toward the horizon moves the ground under a still cursor further out; and it is taken no further than six camera heights (60 m at least) along the cursor's line, so an aim near the horizon arrives in stages. The pitch still eases toward the horizon as in [3.67](#367-full-scales-camera-comes-down-to-street-level); above 40 m, Back up, collision and every gesture are unchanged (`city/fullscale.js`, `zoomAt`).
- **Decided (movement rules, after Jason tried them on his phone, Dec 23):** Both cities zoom toward the fingers or cursor: the Miniature had zoomed about the middle of the screen and now keeps the point under them where it is, as Full scale does. At street level in Full scale (below 40 m, where Back up shows) a one-finger or mouse drag looks around about the eye, the scene following the finger as in Street View, instead of moving the map; higher up, and in the Miniature, it moves the map as before. A flick keeps the map gliding for about a third of a second after the finger lifts. Two-finger twist, tilt and pinch, the trackpad rules and the keys are unchanged (`index.html` scene input, `FullView.look`, `MiniView.zoomAt`; test `tests/viewer/move-rules.test.cjs`).
- **Why:** Jason, Dec 17: at 40 m the zoom stopped steering and lifted the view instead, which read as a mode change and left the visitor standing far from what they aimed at (about 48 m short in the street-camera test, now about 10 m from the look point and a few metres from the spot). Google Earth's auto-tilt and most game cameras keep heading for the cursor while tilting up.
- **Considered (movement):** Zooming through: pinching past the Miniature's closest view carried on into Full scale at that spot, and zooming out past Full scale's widest went back. Jason tried it: it helps people find Full scale (one tester didn't know it was there) but the switch is jarring and there is no easy way back out on a phone, so it was dropped; finding Full scale stays an open question.
- **Considered:** (B) a zoom floor at 40 m with double-click or double-tap to stand on a street (a mode to discover; still free to add on top); (C) free 3D zoom with no auto-tilt, as Cesium and Mapbox-style maps do (lands staring at pavement); keeping the straight drop. Wireframes: project files street-zoom/.
- **Cost:** Code only; nothing is saved, requested or drawn that was not before.
- **Who:** Jason picked A from the wireframes. **When:** 2026-12-23.

### 3.73 A ✕ closes the side panel from any depth, Back names where it goes, and the trail doesn't loop
- **Milestone:** After 3.71, which made the trails between records, people and households longer
- **Decided:** The side panel's top bar has a ✕ beside Back. It closes the whole trail at once; on a phone it also shuts the Activity drawer, back to the city. Back now names the sheet it goes to ("‹ Parking fee", "‹ Household H00639", "‹ Activity" at the first sheet), and its spoken label says "Back to …". Opening a sheet that is already in the trail goes back to that step instead of stacking it again, so person → household → the same person can't grow the trail without end. A new sheet starts at its top, and Back lands where you had scrolled. Esc still steps back one sheet.
- **Why:** Jason (Dec 23): after household → person → another person → a record, you had to tap Back again and again to close the panel. A real trail on the baseline day was five sheets deep, with Back as the only control, and on a phone the sheet covers the drawer's own Close, so getting back to the city took five taps.
- **Considered:** Wireframes for four options (project files, sheet-close/): A, the ✕ and a named Back; B, a list of the trail behind Back to jump to any step; C, breadcrumbs under the top bar (a line of height on a phone); D, the no-loop rule, which goes with any of them. Jason chose A + D. B stays an option if long trails still feel lost.
- **Cost:** A button and a few lines in the sheet's stack. No new files or requests. Test: tests/viewer/sheet-trail.test.cjs.
- **Who:** Jason (the problem and the pick); built by Claude. **When:** 2026-12-23.

### 3.74 A tap each way between the cities up close, and the day opens at 7:30 AM
- **Milestone:** After the first-visitor review ([first-visitor-review.md](../reference/first-visitor-review.md), finding 2) and 3.72, which left finding Full scale open
- **Decided (finding Full scale):** When the Miniature is zoomed in as far as it goes, a "See this street in Full scale →" button rises above the key. A tap flies Full scale to the street in the middle of the view, 70 m up and looking down about 24 degrees. There a "← Back to the Miniature" button sits in the same place and returns to the exact Miniature view that was left. The way back goes once the camera has moved about 900 m from that street, or on any other switch between the cities.
- **Decided (the first frame):** A visit with no time in its link opens at 7:30 AM, playing at 1 min/s, in daylight with the school walks and buses under way. It used to open on Live, at the visitor's own clock at real speed, so a visit at night opened on a dark city and a feed of overnight autopays (the review's 4:30 AM). Live is still in the speed menu. A link with `t=`, a record, a person, a household or an organization keeps its own time. One switch in the code, `OPEN_DARK_ONLY`, would keep Live for daytime visitors and open at 7:30 AM only when their clock is in the dark.
- **Why:** A tester didn't notice Full scale was there. Zooming through from the Miniature (3.72) helped with that but was jarring, with no easy way back on a phone. A button that appears where someone wants more detail, with an equally plain way back, keeps the switch deliberate.
- **Considered:** Captions on the view switch for a first visit ("1 home ≈ 150 households", "every household"); naming both cities as two doors on the welcome card; choosing the start time on the welcome card; opening at 7:30 AM only at night. Wireframes: project files first-minute/.
- **Cost:** Two buttons and a few lines in the view switch. No new files or requests. Test: tests/viewer/first-minute.test.cjs.
- **Who:** Jason picked both from the wireframes; the coordinator chose "always 7:30 AM" over "only when it's dark" from his words, easy to change. Built by Claude. **When:** 2026-12-23.

### 3.75 The welcome card shows the key and one household's real morning and afternoon
- **Milestone:** After the first-visitor review ([first-visitor-review.md](../reference/first-visitor-review.md), finding 3)
- **Decided:** The card now says what the city is in one sentence, then shows the key ("Each line in the city is a transaction") above "Enter the city" and "Explore the data". Below a rule, "Or start with one household" tells two real records from the baseline day: a 32-year-old packaging operator with two children has $717.05 in child care tuition draft at 2:15 a.m. (R0012317), and their card is declined for the week's groceries at 4:26 p.m. (R0149057). Each record carries its mark from the key. "Follow their day", inside the same box, opens that household (H40186), paused after its last record. Below a rule in the box, "See how people's choices can be shaped by layers of history, policy, money and place" leads to "Open the Systems lens", on the household's district (D6).
- **Why:** The old card was abstract ("financial life and beyond", "societal contexts"). About's line, that a bill at 2 a.m. can decline a card at 5 p.m., is what the project shows, and this household's day shows it nearly to the hour.
- **Considered:** Copy only, with About's line; the key alone; one household alone; and three ways to combine them, in the site's own styling (project files, first-minute/welcome-card/). Jason dropped the general "Watch how they collide" paragraph, since the household makes the point. The first build put a sentence about the Systems lens above a "Follow their day" button; Jason saw that this split the household from its own button. Four groupings, four variants of one, four button styles and four structures of the whole card followed. Jason tried the structure where both links are lines of the story, then went back to the version with the button inside the box and the lens under a rule: each action sits with what it acts on. An earlier line, "See what makes the same day easy for some and hard for others", was dropped: Jason saw that it made the lens sound like a simple chain from cause to effect. The lens shows layers that shape transactions, and people still make their own choices. The line is Jason's: "can be shaped" leaves room for both. Jason also saw that the card never said "transaction" (it said "one thing someone did today"), so the pill and the sentence above the key now do.
- **Cost:** The story is written by hand for one day. The page checks both records (time, amount, outcome) against the loaded day, and hides the story and its button on any other day or if a rebuilt run no longer holds them. A $45 phone bill at 3:59 a.m. isn't on the card; it took both bills to leave too little for the groceries. Test: tests/viewer/welcome-card.test.cjs.
- **Who:** Jason (the combination, the order and the words); Claude found the household. **When:** 2026-12-23.

### 3.76 Find looks up transactions and people, not only places
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), from the plan's "Activity as the hub" note
- **Decided:** The Find button (3.23) stays where it is and now reads "Find a transaction, person or place". Results come in groups: places and streets, people, and transactions. A few of each show first, and "Show all" opens one group, 50 at a time. Transactions are found by the words of their own story, what they were for, who they were with and, for one that failed, why ("missed bus"). They cover the whole day: the latest so far first, then "Later today". Choosing a later one moves the clock to it, as a record's id already did. People have no names, so they are found by what they do, with an age if wanted ("nurse", "34 nurse"), or by id; choosing one opens their day (1.4p). When a job is typed in full, people come before places that only start with the same letters, so "nurse" lists nurses before a plant nursery. Everyday names for a job work too: "lawyer" finds the attorneys and "doctor" the physicians. The button turns into the field in the same place, with a few searches to try before anything is typed and when nothing matches.
- **Why:** A visitor who wondered "who missed a bus today?" could look up only a place, a street, an address or an exact id. The rest had to be caught in the feed or searched for in the data explorer.
- **Considered:** Making Activity the hub, with search inside it and a Latest, Places and Money flows switch (the view architecture's note after the tree test); a search bar in the header; a full-screen board of the day. A second field below the button (the first build; Jason found it clunky, and "lawyer" finding nobody looked as if the city had none). Jason chose to improve the Find people already have, and to treat "how do the districts compare?" as its own question. Mockups: project files search-and-activity/.
- **Cost:** No new files or downloads. The first time Find opens, the page reads the day's 212,215 records into a word index in short slices, so the city keeps moving. That took about 0.9 s of work in a test container, and a search after that 1 to 3 ms. The index takes about 10 to 20 MB of memory, only for visitors who open Find. Matching is by whole words with light endings ("missed" finds "missing"); it doesn't know misspellings. The everyday job names are a short hand-written list (JOB_SAY in city/search.js), so a new occupation in the simulator may need a line there. Test: tests/viewer/find-transactions.test.cjs.
- **Who:** Jason, on Claude's mockups. Built by Claude. **When:** 2026-12-24.

### 3.77 A district's details say how it compares, by reason
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), with 3.76
- **Decided:** A district's details (3.19) gain "Compared with the other districts", under the counts. It says how many in 100 transactions have gone through, here and elsewhere, and then lists the reasons for failure that stand out: up to three that are more common than in the other districts and one that is less common, each with its count so far. "Compare all six districts" opens the data explorer with records grouped by district over the same whole hours, and a line there says which hours those are.
- **Why reasons, not rates:** On the baseline day to 4 p.m. the share that fails is 2.8% to 3.1% in every district, so ranking districts by failures would say almost nothing. The reasons differ: in Open country "too far" is about four times as common as elsewhere and "closed when they got there" about three times, while long waits are about half as common.
- **The bar for being listed:** at least half again as common on 10 or more failures here, or at most 0.6 times as common, and in both cases a gap of at least 2.5 standard errors on the log of the ratio. A reason that doesn't clear it isn't shown, "other" never is, and before a district has 500 records and 20 failures the section says it's too early to compare. These are patterns in a simulated day, not findings about real places.
- **Considered:** A separate view, or a full-screen board of districts by hour; both would mostly repeat the explorer's table. Mockups: project files search-and-activity/find-and-districts/.
- **Also changed:** A district's counts now go by each record's own district, as the explorer's do, so the two agree (Open country at 4 p.m. read 7,624 here and 7,680 there; records with no household were left out). Links from the city's sheets to the data explorer now keep the day that is open; on any day but the default they used to open the default day.
- **Cost:** No new files or downloads; five bytes a record in memory. Test: tests/viewer/district-compare.test.cjs.
- **Who:** Jason suggested the district's details and a summary in the data table with links from the city; Claude proposed joining the two and comparing reasons. Built by Claude. **When:** 2026-12-24.

### 3.78 A missed bus is marked at a stop on the nearest main street
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** On the map sheet and in Full scale, a missed bus's × and marker sit at a bus stop instead of at the person's home (they waited at home until "wave 3b", 3.3 as revised). The marker carries a bus sign: a rounded badge on the map sheet, a bus on the flag in Full scale. The records don't say which stop, so the stop is placed: on the main street (arterial, avenue, boulevard, or a state or county road) nearest the home, one about every 250 m, on the home's side, clear of crossings and water. The stop's card and details say "Placed on the nearest main street. The record doesn't name a stop."
- **Numbers:** On the baseline day 265 missed buses land at 159 stops, half within 91 m of the home and the farthest 294 m. On the January storm day, 911 land at 324 stops, half within 94 m and the farthest 774 m.
- **Considered:** The same place with the usual failure marker (nothing says "bus" until it is opened), and the nearest of the three stops the plan maps (half the homes are more than 900 m away). Mockups: project files missed-bus/.
- **Cost:** The Miniature keeps its own board stops (3.3), so it names a different stop for the same record than the map sheet and Full scale do.
- **Who:** Jason picked from three sketches; built by Claude. **When:** 2026-12-24.

### 3.79 Find offers what worked beside what got in the way
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), with 3.76
- **Decided:** Before anything is typed, Find offers "What worked" and "What got in the way", with how many of the day's transactions carry each. Either opens its reasons with their counts, and a reason opens its transactions: so far, then later today. Typing a reason's words ("second try") offers the same list. A transaction in Find says what worked, with a check. The data explorer gains a "What worked" filter after "Didn't work", and a record's details there name it. The words come from the simulator's `worked_tags` ([the tags](../reference/medianville-worked-tags.md)) and live once, in runs.js.
- **Why:** The project says to appreciate what's working as well as find what's breaking, but only failure could be looked up. Side by side, neither is the default story.
- **Considered:** Reaching the lists only by typing (B: people would have to guess the words), and an All, Worked, Got in the way switch above every result (C: a row taken from every search, and "Worked" would leave out ordinary purchases that went fine). Wireframes: project files what-worked-wireframes/.
- **Cost:** The published days have no `worked_tags` column until the next rebuild. Until then Find and the explorer leave the subject out, frictions included, so one side never shows alone. Test: tests/viewer/find-worked.test.cjs, on a copy of the day with the column added.
- **Who:** Jason chose A from the wireframes; Claude added the matching explorer filter. **When:** 2026-12-24.

### 3.80 A trust record opens as a ledger, then what happened next
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** A scam, a theft, a disputed charge or a short paycheck opens in the city as "What it cost" (lost, came back, time spent), then "What happened next", with links to the records that followed. An answer to an older loss uses the same layout. In the data explorer, a Trust filter with three parts (Broke, Held, Repair) shows a table of what was lost, what came back and how it ended.
- **Considered:** Steps from loss to repair in time order (mostly blank for an answer, since the earlier steps fall on days the record can't show), and three cards above every topic in the explorer. Jason compared the versions side by side at phone size (project files trust-wireframes/side-by-side/).
- **When it shows:** Only on days that carry the trust records, so nothing changes until the rebuild. The lens's four entries (the right to dispute a charge, social trust, congregations and youth leagues, weak odds of getting lost pay back) don't depend on the days and show once merged.
- **Who:** Jason, on Claude's recommendations. **When:** 2026-12-24.

### 3.81 A day's summary sets it next to an ordinary weekday
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** The data explorer's Summary opens with "Next to an ordinary weekday": how many records didn't work on the open day and on four ordinary weekdays, up to three reasons that were more common than usual beside what was working, and the district that changed most. Each row opens its records. The view of all 19 days (3.82) opens into this.
- **What counts as usual:** The four published weekdays with no holiday, payday, storm, heat or benefit date (March 16, October 5, 14 and 26). The default day isn't one of them: Social Security and tax refunds land on it. An ordinary weekday is compared with the other three.
- **The bar for being listed:** a quarter or more from the ordinary days' average, a tenth or more past their range, and at least 75 records apart. "Someone helped" is always shown, so there is something on the working side. "Other" never is.
- **Why counts, not rates:** Nearly the same households live every day, so counts compare directly. A payday adds so many deposits and tax records that its failure rate looks low while more things fail.
- **What it can't say:** Each day is simulated on its own, so nothing here is before and after, and the page says so. Only the March month carries days forward.
- **Considered:** All 19 days at once (built next, 3.82), and one household on two days (a second full download, and one family's day is partly chance). Wireframes: project files compare-days/.
- **Cost:** One small file, `data/runs/v2/compare.json` (17 KB), written by `tools/compare_days.cjs` after each rebuild. A day whose zip has changed since is left out. Test: tests/viewer/compare-day.test.cjs.
- **Who:** Jason chose "A first, then B" from the wireframes; built by Claude. **When:** 2026-12-26.

### 3.82 All 19 days at once, one subject at a time
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** Under 3.81's comparison, the Summary shows every published day's count for one subject: everything that didn't work, a reason, or something that worked. Days are grouped by kind, as columns on a wide screen and rows on a phone. Selecting a day opens its comparison with the same subject showing (`?run=<id>#compare=<subject>`). It starts on "Not enough money".
- **What stands out:** a day is coloured, and its number bold, when it clears 3.81's bar against the four ordinary weekdays: red for what was breaking, green for what was working. For money only September 1, the first of the month, does: 5,123 against 2,292 to 2,928.
- **What it can't say:** the days are samples of kinds of day, and most kinds have one or two. The card says so, and doesn't put them in date order or join them with a line.
- **Cost:** No new file; it reads 3.81's. Test: tests/viewer/compare-day.test.cjs.
- **Who:** Jason, "A first, then B", from the wireframes; built by Claude. **When:** 2026-12-26.

### 3.83 The far city comes from one file
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** Full scale draws every distant building from one file, `far.json` (577 KB on the wire), in place of about 2,900 chunk files. Full records are fetched only near the camera and where a flight will land. A chunk's boxes are switched off where its detail stands, not rebuilt. On a computer with a fast connection the file is fetched once the day is in and the page is idle; never on a phone or with Save-Data.
- **A bug it turned up:** since the first Full scale build, a 300 m chunk holding any building that isn't a house was missing from the distance (2,355 of 2,903 chunks, about three buildings in four), because the drawing code read a name that didn't exist and the error was swallowed. All of them are drawn now.
- **What stays the same:** the distant buildings' shapes and colours, vertex for vertex, and which people and cars are shown.
- **Cost:** One more plan file, written with the plan. Test: tests/viewer/far-city.test.cjs.
- **Who:** Jason, from the second release's list; built by Claude. **When:** 2026-12-26.

### 3.85 The street at eye level: signs name who is there, and cars look like cars
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** On Balanced and High, a building is lettered with its landmark's name, or else with the name of the organization at its address, the same name its records carry. This widens 3.36, where only landmarks were lettered: 137 of the 1,820 organizations stood in a named landmark, and the other storefronts were blank. All 1,736 buildings that hold an organization now have a sign. The branch is left off ("Copper Kettle Coffee", not "Copper Kettle Coffee – Eastgate"), and a chain has one look everywhere.
- **Where signs go:** on a shop's board, over an office's door, above a workshop's high windows, and on two posts beside the walk for churches, schools and clinics with a front yard. Shops are in color; offices, churches, schools and workshops are plainer.
- **Cars:** a parked car has two forms of the same size. The near one, about 120 triangles, has a shaped body, windows, wheels and lights, and is drawn within 110 m of the camera when it is below 90 m. The far one is about 20 triangles, less than most parked cars cost before. Moving cars take the near shape. A parked car's windows no longer light up at night.
- **Fixed on the way:** at eye height, grass could disappear in some views and leave the sky's color, because the ground was one 140 km square. It is now drawn in 5 km squares.
- **Cost:** No new file and no new data. Lettering uses about 25 MB more texture memory Downtown on a desktop, and a quarter of that per name on a phone; pages of names nobody nearby uses are freed. Light draws none of it, except the moving cars' shape. Test: tests/viewer/street-signs-cars.test.cjs.
- **Who:** Jason, "bring them into the ongoing work", on Claude's list of fidelity ideas; built by Claude. **When:** 2026-12-26.

### 3.86 On the street, failure flags are real flags
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** At eye level a failure's flag stands at its building's door or its bus stop, 3.4 m tall, so it gets smaller with distance, buildings hide the ones behind them, and none is drawn past 400 m. From above nothing changes: every flag that is up shows, at one size. Between 40 m and 12 m up, each flag moves from one form to the other.
- **Why:** Every flag in the county used to line up along the horizon and hide the street. On a Downtown street at 2:08 pm, 122 flags are up and 2 stand in sight.
- **Still counted:** The Failures number counts every failure, drawn or not, and all the flags are there again from above and on the map sheet.
- **Considered:** Far flags drawn small but through buildings; flags close together joined into one with their total.
- **Cost:** A sight line is worked out for flags within 420 m, again only when the eye has moved half a meter. Test: tests/viewer/street-flags.test.cjs.
- **Who:** Jason, option A from pictures of all three side by side; built by Claude. **When:** 2026-12-26.
- *Partly superseded 2026-12-29:* the street is as decided here, but from above most flags are small. See [3.111](#3111-a-failure-is-noticed-then-settles).

### 3.87 Each day has its own sun, season and weather
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** Both cities draw the date and weather of the day they show. Until now all 19 days were drawn as March 3. One file, `city/day-look.js`, reads the run's date and weather from the manifest and gives both cities the sun's path at 39° N (with daylight time), the leaves, lawns, crops and fallen leaves of that week, and the storm's or the heat wave's sky.
- **What changes:** January 19 has snow on the ground and roofs, falling snow and a gray sky, with sunset at 5:23 PM. July 22 has dry lawns, haze and sunset at 8:39 PM. The October days turn from green to orange as the month goes on. March 3 keeps its sun, but its trees are now bare, to match the winter fields it already had.
- **What is data and what isn't:** the date and "storm" or "heat" are the simulator's. The snow, the haze and how far the leaves have turned are drawing choices, and nothing is counted from them. Days marked ordinary get fair weather.
- **Opening time:** still 7:30 AM ([3.74](#374-a-tap-each-way-between-the-cities-up-close-and-the-day-opens-at-730-am)), or about 35 minutes after sunrise on days when the sun is up later than that.
- **Shade at noon:** in Full scale, walls in shade took their light from the deep blue overhead and looked like early evening. They now take it from haze and the sunlit ground.
- **Cost:** colours and light in the existing shaders, with no new shapes on Light. Only days with bare or thinning trees use a second material, for the gaps in the branches. Reduced motion shows the snow lying, not falling. Test: tests/viewer/day-look.test.cjs.
- **Who:** Jason, from the analysis of what would raise fidelity; built by Claude. **When:** 2026-12-26.

### 3.88 The 1965–90 growth era is built along the roads
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** The city gets the twenty-five years it skipped. Four new outer-suburb neighborhoods stand along the roads between the inner and outer suburbs (Bellwether, Cobblers Green, Whippletree, Windlass: 1,999 homes), and two garden-apartment complexes go up beyond the interstate (1,000 homes), where the inner suburbs had only shops. The inner suburbs are reshaped in the same pass to fit the rail, the interstate, the river and Downtown's streets.
- **A call made by eye:** Jason picked the layout along the roads over one belt to the south, and the colors of today, fifty years on, over the colors of the year they were built: original wood and brick beside homes that have since been painted, re-sided and re-roofed.
- **People move once, on paper:** 9,389 households change address, inside their own district, and none of their records change. Everyone whose building still stands keeps their address. That is more than the 3,000 homes, because reshaping the inner suburbs moves most of their households too; doing both at once means nobody moves twice.
- **What stays put:** the six mapped blocks of the Systems lens, Larkin Avenue included. The number of homes in each district is the same as before: the new homes come from outer-suburb phases dated 1991–92 and 2006 on, whose land goes back to fields.
- **Old links still work:** a link made on either earlier plan opens the building that now holds the same people or organization. Plan-v2 stays published for the archived viewers.
- **Not built:** the mall and the low offices of the time.
- **Cost:** The published days don't need a rebuild for this, since no day's file names a building.
- **Who:** Jason, from side-by-side sketches; built by Claude. **When:** 2026-12-26.

### 3.89 Every bus meets Downtown, and its riders are matched, not recorded
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** Buses run in both cities. Six routes leave the Transit center every 30 minutes, the last just before 11 p.m., with eight buses in all, and school buses run to 71 schools on days with school rides. Jason picked this shape, "Everything meets Downtown", over three long lines or a grid, from maps shown side by side.
- **What a bus is:** a vehicle on a timetable, not a record. The records are its riders. A ride's record names no route or stop, so riders are matched by the stop nearest their home and by time, and the bus's sheet says so. On March 3, 87% of the rides that start or end at a home fit a bus. The rest are left off rather than put on a bus that doesn't go there: Ashford, whose bus was cut in 2015, the outer suburbs, and rides outside bus hours.
- **From high up:** Full scale opens at 900 m after a switch, where a bus is a speck behind the roofs. While a bus is shorter than 26 px on screen it carries a round marker, teal for a city bus and yellow for a school bus; buses standing together share one. Jason couldn't find any bus in Full scale on an iPhone (2026-12-26).
- **What it follows:** the Systems lens. Route 6 goes to Larkin Avenue every 30 minutes, night buses end about 11 p.m., and no bus goes to Fox Hollow, Ashford or Dunmore.
- **Trips to work:** from the next simulator version, people drive and walk to work and home again. No money moves on the way, so they are drawn as movement and never as records, and their sheet says "Trip, not a transaction". Records fill the streets first.
- **No filler:** this keeps 3.37. The buses the Miniature used to send to a random street after a missed bus are gone, and a missed bus is now marked at the real stop nearest the home (3.78 still holds for homes far from any route).
- **Roads that stopped short:** 61 main roads ended a few yards before the street they should meet, so a drive from Downtown to Garfield Park took 7.5 miles instead of 1.9. They now meet, for cars as well as buses. No building moved.
- **Cost:** Two files (about 53 KB to download) and about half a millisecond a frame. No rebuild of the published days for the buses. Test: tests/viewer/buses.test.cjs.
- **Who:** Jason, the routes; built by Claude. **When:** 2026-12-26.

### 3.90 A grocery record opens with an itemized receipt
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** A grocery record shows what was in the cart as one paper receipt, in the place of its breakdown. A trip that SNAP and a card paid for together is two records; both show the whole trip, with an S on what SNAP covered. The items are made when the record opens, so no data file grows, and the same record always gives the same cart.
- **What's real:** The total and who paid are the record's. The items are an estimate, and the receipt says so. Every price starts from a U.S. average the Bureau of Labor Statistics published for November 2026, and is never bent to fit the total; the weight of the bananas or loose potatoes closes the gap to the cent. "Everything else" covers what those 27 foods can't fill. Household size sets how much of each; nothing else about a household does.
- **Prices, adjusted:** Jason read a receipt and some prices seemed a little low, and asked for an index that makes them realistic, even if not perfect. The averages cover every package size and count sale prices. So a package smaller than the amount the Bureau prices now costs more per ounce (half a gallon of milk is about $3.20, not $2.09), and every price follows the Department of Agriculture's 2027 forecast, 2.3% a year, to the record's month. Both are estimates; the figures and sources are in [`receipt_price_index.csv`](../sources/derived/receipt_price_index.csv). Brands aren't adjusted for.
- **Left out:** Delivery orders, whose total includes a tip the record doesn't separate, and warehouse clubs, where the trip may not be groceries.
- **Considered:** Items grouped by who paid, and a short summary that opens on a tap, which Claude recommended because the full list is long on a phone. Jason compared the three side by side at phone size (project files receipts-and-payments/).
- **Who:** Jason. **When:** 2026-12-26.

### 3.91 A card payment shows its steps: held, pending, posted
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** Where the timing matters, a card record lists dated steps (the hold, the final amount, the day it posts), then one line on how much more than the final charge was tied up and for how long, and a link to a decline or overdraft the hold caused.
- **When it shows:** Only on days whose zip carries `card_timing.csv`, from the next simulator version, so nothing changes until the rebuild.
- **Considered:** A small chart of the money tied up, and extra lines in the breakdown.
- **Who:** Jason, on Claude's recommendation. **When:** 2026-12-26.

### 3.92 A phone holds one city at a time, and one copy of its streets
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** On a touch device with a small screen: (1) a Full scale chunk's arrays are let go as they reach the GPU, and a chunk that leaves the view is built again if the camera comes back; (2) the budget of [3.21](#321-a-phone-guard-for-full-scale-a-byte-budget-and-a-light-default) is now 96 MB of that single copy (it was 48 MB of two) and also limits what is shown: chunks within 450 m of the camera's target are always drawn, and past that a chunk stays as far-city boxes until there is room; (3) 0.8 s after a switch between the Miniature and Full scale, the city left behind gives back its picture buffers and shadow map, and Full scale its street detail. The frames that rebuild them don't count toward the automatic drops in resolution or quality. (4) A phone forgets a saved Light once, since the crash guard of [3.35](#335-full-scale-starts-on-high-on-a-phone-with-a-crash-guard) may have saved it. A laptop is unchanged.
- **Why:** The page closed several times on Jason's iPhone 16 Pro. The old cap only dropped chunks that were out of view, so a phone Downtown stood at five to seven times its budget. In a phone-sized Chromium test, the memory held after moving around Full scale on High fell from about 970 MB to about 660 MB, and the highest total from about 1,400 MB to about 1,170 MB. `development` measured the same as this branch before the change, so the buses did not cause it.
- **Considered:** Starting phones on Balanced (a plainer picture for everyone, and the hidden city's buffers would stay), and a smaller shadow map (a visible change).
- **Cost:** Going back to Full scale on a phone fills the near streets in again over a second or more. Measured in Chromium, not on an iPhone. Test: `tests/viewer/fidelity2-browser.test.cjs`.
- **Who:** Jason (report), Build. **When:** 2026-12-26.

### 3.93 The city's lights follow the records
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** After dark, a lit window belongs to a household or a business in the day's records, in both cities. Until now each window was lit by chance and the hour alone. One file, `city/day-lights.js`, holds the rules.
- **What the records decide:** a home is dark while its power is out. On January 19 that is 3,995 homes, each for the start and length in its own record, porch lamp included. A business is lit while it is open that day of the week (`hours` in organizations.csv) and nearly dark once it closes. A home with a night worker (`usual_shift` in persons.csv, or `work_schedule` on days made before it) keeps other hours: dark in the late evening if they live alone, lit before a shift if they don't.
- **What stays a drawing choice:** which of a home's windows is lit, how many are lit at each hour, and the hours a night worker is up. The records don't say when anyone turns a light on.
- **In Full scale,** a building uses its own households and businesses. In a building with both, the ground floor is the business's. An office tower is lit while any of its businesses is open. Street lights stay on, because the records only have outages at homes.
- **In the Miniature,** one home stands for about 150 households, so each window belongs to one of them, and a home goes partly dark when some of them lose power.
- **Cost:** no new shapes. Four bytes for each corner of the detailed buildings near the camera, filled once when the day's records are in. Test: tests/viewer/day-lights.test.cjs.
- **Who:** Jason, from the analysis of what would raise fidelity; built by Claude. **When:** 2026-12-26.

### 3.94 A winter tree is modeled, not cut out of its summer crown
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** On a day with no leaves, both cities draw a modeled tree: a trunk that forks into limbs and branches, with no round crown. There are three shapes (spreading like an oak, a vase like an elm, upright like a tulip tree), mixed along a street, each turned and scaled its own way. They stand exactly where the summer trees do, sway less, and hold snow on their limbs. Hedges and foundation shrubs stay green in winter, as yews and boxwoods do. One file, `city/trees.js`.
- **Why:** A call made by eye. [3.87](#387-each-day-has-its-own-sun-season-and-weather) cut gaps in the summer crown, so a bare tree still read as a ball. Jason: "weird circular balls as opposed to a proper tree with no leaves."
- **What stays:** Spring, summer and fall. A tree is modeled bare only once nearly all its leaf is gone, so the published days from July to November are drawn as before.
- **Considered:** Flat branch cutouts (light to run, but flat up close and from above) and thinning the old pattern (still a ball). For the shape, one kind for every tree.
- **Cost:** On a bare day, about 3.5% more shape data over a spread of chunks, and 38.3 MB against 37.2 MB on a phone-sized screen in the Inner suburbs. No crown is cut by the shader any more in winter, and the frame there took no longer (Chromium, software drawing). Not measured on an iPhone. Tests: tests/viewer/winter-trees.test.cjs, day-look.test.cjs.
- **Who:** Jason; built by Claude. **When:** 2026-12-26.

### 3.95 On the street, one finger walks
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** At street level in Full scale (below about 40 m, where Back up shows) a one-finger or mouse drag walks: down pulls the road toward you and carries you forward, up takes you back, sideways turns you where you stand. A flick keeps you going for a moment. A trackpad swipe and the arrow keys do the same. Once at eye level, spreading two fingers, the + button and scrolling in walk on ahead, where they used to do nothing; the rest of the scroll or pinch that brought you down is let go, so you still stop at the spot you aimed for. Looking up or down takes two fingers, or a right-button or Shift drag. This replaces the one-finger look of [3.72](#372-one-set-of-movement-rules-for-both-cities-zooming-below-40-m-glides-toward-the-spot-under-the-cursor); the rest of 3.72 stands.
- **Why:** Jason (Dec 26): zoomed in on a street, "you can't actually move around"; you had to go back up to a top view. On a phone-sized touch screen no gesture went forward along the street.
- **How:** A drag the height of the screen is 50 m at every street height. The smaller direction of a drag is ignored until it is about a third of the larger, so a thumb pulled down the screen walks straight. Each step is at most a metre between checks for buildings, so a flick can't pass through a house (`walk` and `walkAhead` in `city/fullscale.js`, `walkDrag` in `index.html`; test `tests/viewer/move-rules.test.cjs`).
- **Considered:** (B) tapping the road to glide there, with dragging left as a look around: a near miss opens a car's or a house's record, and nothing shows that you can tap. (C) walk buttons at street level: one more control on a small screen, over the street. Wireframes: project files street-walk/.
- **Cost:** Code only; nothing is saved, requested or drawn that was not before.
- **Who:** Jason picked A from the wireframes; built by Claude. **When:** 2026-12-26.

### 3.96 A phone opens one day, and one city, at a time
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** On a touch device: (1) choosing another day, or leaving by any link, first gives back both cities' graphics memory and lets go of the day's records, and Back loads the page again; (2) a link into Full scale reads the day first and builds the city after it; (3) that link leaves the Miniature unbuilt until someone switches to it; (4) the crash guard of [3.35](#335-full-scale-starts-on-high-on-a-phone-with-a-crash-guard) holds until Full scale has been up for ten seconds, however long it took to load, and a page that was killed with a quality the visitor had chosen opens in the Miniature once, so the browser's own reload can't loop. A computer is unchanged by these. (5) On every device, another day opens paused at the same moment from the first frame; it used to play the sample day for a few seconds, then stop. Jason: "It feels buggy." The play button, speed and clock are right from the first paint, and the chosen speed carries over to the new day (it went back to 1 min/s, after showing Live while the page loaded).
- **Why:** Jason's iPhone 16 Pro closed the page several times when they changed days in Full scale. Changing the day opens a new page at the same spot, so the phone was reading a day and building two cities at once, sometimes with the old page's day and cities still in memory. In a phone-sized Chromium test, the highest total fell from about 1,700 MB to 1,124 MB for the first day opened. For a change of day it fell from between 1,605 and 2,102 MB (three runs) to 1,385 and 1,661 MB (two). Most of what was left was old memory the browser had not yet cleared. The winter trees did not cause it: the first day peaked at 1,787 MB without them, against 1,763 MB with them.
- **Considered:** Changing the day without a new page (a much larger change to the page's start), and starting phones on a lower quality.
- **Cost:** Back on a phone reloads the day. The first switch from a Full scale link to the Miniature waits while it is built. Measured in Chromium, which has no iPhone memory limit and can't show the crash; Jason confirmed on Dec 27 that the iPhone no longer closes the page. Tests: `tests/viewer/phone-memory.test.cjs`, `open-paused.test.cjs`.
- **Who:** Jason (report), Build. **When:** 2026-12-27.

### 3.97 The day opens in real time, and speeds are times real time
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** A visit with no time in its link still opens at 7:30 AM ([3.74](#374-a-tap-each-way-between-the-cities-up-close-and-the-day-opens-at-730-am)), but plays in real time, one minute a minute, instead of 1 min/s. The speeds are 1×, 10×, 100× and 1000×, in place of Live, 1, 5 and 20 min/s (1×, 60×, 300× and 1200×). They play the whole day in 24 hours, 2.4 hours, 14 minutes and a minute and a half. Picking 1× keeps the moment you're at; Live used to jump to the visitor's own clock.
- **Why:** Jason: "this is a fake city. So it's not 'live'." One unit says how fast every button is. On March 3, about 170 transactions a minute happen around 7:30 AM, so real time still shows about three new ones a second.
- **Considered:** Keeping 1 min/s as the opening speed; going back to Live at the visitor's clock (always, or only by day); renaming Live to Real time beside the minutes a second; and stopping at 10×, where the day still takes 2.4 hours.
- **Cost:** The clock barely moves at first, so seeing the day unfold takes a faster speed. The one-tap way to your own time of day is gone. The README's playback GIF still shows the old speeds.
- **Who:** Jason; the four steps were Claude's pick. **When:** 2026-12-27.

### 3.98 The site opens on September 1, over leafy streets
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** A link that names no day opens Wednesday, September 1, 2027, instead of March 3. March 3 stays the baseline day: the project's figures are counted on it, it holds the 320 hand-written records, and it is first in the day menu. The manifest says both (`opens` and `default`). Full scale's first view of Downtown looks over the yards and rowhouses of its south side to the towers, instead of down on the courthouse; the Downtown tab still frames the courthouse. The welcome card's household is a nurse, a hotel housekeeper and their two children (H34597): a $977 mortgage payment at 4:38 a.m. (R0047615) and a declined $181.45 grocery order at 6:21 p.m. (R0211321).
- **Why:** Jason: few visitors change the day, and March's bare trees make a plainer first look in Full scale. September 1 is a weekday with ordinary weather and full green trees. The view changed too because the old one had almost no trees in any season.
- **Considered:** October 5, whose leaves are starting to turn; July 5, a holiday, and July 22, a heat wave; and 18 other starting views, including the inner suburbs and the satellite city.
- **Cost:** The first load is 21.6 MB, 1.8 MB more. Older links that name no day now open September 1. The figures on About and in the docs are March 3's, so they don't match the first thing a visitor sees. The externalities page's links now name March 3.
- **Who:** Jason; the day, the view and the household were Claude's picks. **When:** 2026-12-28.

### 3.99 The city opens while the day downloads, and a dropped download goes on
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), after viewer v9
- **Decided:** The welcome card opens as soon as the page has text to show, before the city's scripts and the 3D library are in, and its button says "Enter the city" from the start. A line under it says how much of the day is in, in megabytes, and that a sample day plays until then; in the city, the header says the same, on phones too. A connection that drops, ends early or goes quiet for 20 seconds is tried again by itself, from the byte it reached. After six tries that bring nothing the page says so and offers "Try again", which also goes on from there. The data explorer does the same. The site now serves three.js itself, minified, instead of loading it from jsDelivr.
- **Why:** Jason was on a call with a friend on a bad connection, and even the opening day took a very long time. The button already let people in, but it read "Loading the day…", so nobody could know. At 1.5 megabits a second the city can be drawn after about 7 seconds and the day takes about 2 minutes. One dropped connection used to end the download for good. The card itself was the last thing to come up: trying the first version on their phone, Jason waited about 10 seconds for it. On a simulated slow phone it now shows after about 1 second instead of 7.5.
- **Considered:** Loading the opening day in two parts, or a smaller day file. Both wait until Jason has tried this.
- **Cost:** The day is still 21.6 MB. Someone who enters early may wait a few seconds for the Miniature, sees sample records first, then the counts change when the day lands. A phone that has already built Full scale reloads the page on "Try again", since it can't read a day beside it ([3.96](#396-a-phone-opens-one-day-and-one-city-at-a-time)).
- **Who:** Jason approved it; the words and the number of tries were Claude's picks. **When:** 2026-12-29.

### 3.100 The day opens at 7:32 a.m.
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** A visit with no time in its link opens at 7:32 a.m. instead of 7:30 ([3.74](#374-a-tap-each-way-between-the-cities-up-close-and-the-day-opens-at-730-am), [3.98](#398-the-site-opens-on-september-1-over-leafy-streets)). Days when the sun is up later still open about 35 minutes after sunrise.
- **Why:** On September 1, 4,213 records carry the time 7:30, and 3,827 of them (91%) are school days starting. At real-time speed ([3.97](#397-the-day-opens-in-real-time-and-speeds-are-times-real-time)) that minute lasts a minute, so nearly every row a newcomer saw said the same thing. The minutes around it hold about 200 mixed records each.
- **Considered:** Grouping identical rows in Activity, which is more work and changes how the list reads all day.
- **Cost:** School breakfasts are still the most common record at 7:32, about a third of them.
- **Who:** Jason, on the review's recommendation. **When:** 2026-12-29.

### 3.101 A street landing faces somewhere to walk
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** When a zoom ends at a person's height in Full scale, the camera looks at how far it is to the nearest building ahead. If the view is blocked it turns, by the smallest angle that opens it, to look along the street. If no direction is open, or the spot is a gap under 8 m wide between buildings, it steps out onto the nearest street first. A landing that already has room is left alone. The first time, one line says how to move: "Drag down to walk, sideways to turn." It shows once per browser.
- **Why:** In 5 of 8 landings Downtown on a computer, and both on a phone, the view ended against a wall, and a drag that should walk 23 m moved 1 to 4. Nothing said that walking was possible. After the change, the landings that had 0, 5 and 1 m ahead have 60.
- **Considered:** Moving the landing spot before the zoom starts, which breaks the rule that zooming goes to the spot under the cursor ([3.72](#372-one-set-of-movement-rules-for-both-cities-zooming-below-40-m-glides-toward-the-spot-under-the-cursor)).
- **Unchanged:** Walking is still by drag, or the arrow keys on a computer ([3.95](#395-on-the-street-one-finger-walks)). With no button for it on a phone, the site doesn't claim full WCAG 2.2 AA (2.5.7, dragging movements).
- **Who:** Jason asked for every finding in the review to be fixed; the how was Claude's. **When:** 2026-12-29.

### 3.102 The day menu waits for Enter
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** With the keyboard, arrow keys and letters move through the day menu without opening a day. A line under it names the day you are on and says to press Enter to open it, and screen readers hear it. Escape, or moving on, puts the open day back. Picking with a mouse or a finger opens the day at once, as before. On a Mac the browser opens the list first, so nothing changes there.
- **Why:** On Windows and Linux the first press of Down loaded another 20 MB day, so no one could read the list by keyboard.
- **Considered:** Also opening the day when focus leaves the menu. That would load a day for someone who only looked and tabbed on.
- **Also:** September 1's label is "1st of the month", not "SSI day", which nothing explained.
- **Who:** Jason asked for every finding in the review to be fixed; the how was Claude's. **When:** 2026-12-29.

### 3.103 On a very short screen, Activity scrolls as one column
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** Below 600 px tall, the whole Activity panel scrolls: totals, chips, records, credits. Above that only the list scrolls, as before.
- **Why:** With a phone held sideways, or at 400% browser zoom, the totals and chips used all the height and the list had none.
- **Who:** Jason asked for every finding in the review to be fixed; the how was Claude's. **When:** 2026-12-29.

### 3.104 The browser's Back button closes what is open
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** The systems lens, the data explorer, the map, and on a phone the Activity panel (with whatever record is open in it) each add one step to the browser's history. Back closes the top one, Forward opens it again, and closing by hand takes the step away. Tabs opened inside the explorer count as steps of their own while it is open. While something covers the city, what it covers can't be reached with Tab.
- **Why:** From the lens on a computer, or a record on a phone, Back left the site.
- **Who:** Jason asked for every finding in the review to be fixed; the how was Claude's. **When:** 2026-12-29.

### 3.105 Letter and number shortcuts act only on the city
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** L, S, M, B, the numbers and the other single-key shortcuts work when the city, or nothing, has the focus. They do nothing while a button, a link or a field has it. Escape works everywhere, including inside the data explorer.
- **Why:** Voice control types letters, so dictating near a button could open the lens or start the sound (WCAG 2.1.4, character key shortcuts).
- **Cost:** After clicking a button, a click on the city comes before the next shortcut.
- **Who:** Jason asked for every finding in the review to be fixed; the how was Claude's. **When:** 2026-12-29.

### 3.106 The explorer counts money and unpaid work the way the city does
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** In the data explorer, money moved leaves out attempts that didn't go through, and unpaid work is the hours of completed unpaid records, without waiting time. Both are the city's rules. For September 1, both now say $137.7M and 26,368 hours; the explorer said $142.6M and 27,484. A household's Money in and Money out are the sums of the rows under them.
- **Why:** The same words gave two numbers, and a careful visitor would trust neither.
- **Unchanged:** No record changed. Waiting time still has its own tile.
- **Who:** Jason asked for every finding in the review to be fixed; the how was Claude's. **When:** 2026-12-29.
- *Revised 2026-12-30:* of a bill still open, only what was paid counts, so September 1 is $132.0M; and unpaid hours do include waiting ([3.113](#3113-money-moved-counts-only-what-was-paid)).

### 3.107 At street level, record markers follow the flags' rule
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** At a person's height, a record's marker shows only when it is within about 400 m and no other building stands in front of the one it belongs to, fading over the last 80 m. This is the rule failure flags have had since [3.86](#386-on-the-street-failure-flags-are-real-flags). The record you have open always shows.
- **Why:** Markers from across the county lined up at the horizon like beads over the buildings.
- **Who:** Jason asked for every finding in the review to be fixed; the how was Claude's. **When:** 2026-12-29.

### 3.108 Focus blur moves into View settings
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** The Miniature's Focus blur (Off, Subtle, Full) leaves the top of the city for **View settings**, bottom right, which now shows in both cities. It keeps its settings and its default ([3.6](#36-a-photographic-miniature-without-lens-blur), [3.13](#313-the-tilt-shift-lens-comes-back-as-a-setting-off-by-default)).
- **Why:** It was the most prominent control over the Miniature, ahead of Flows and the map, for something most people set once or never.
- **Also:** The key gives way to Flows instead of running under it, and "Showing" in front of the six Activity chips says that they are all on until you switch one off.
- **Who:** Jason asked for every finding in the review to be fixed; the how was Claude's. **When:** 2026-12-29.

### 3.109 A record opens with what the person was trying to do
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** Under a record's status come the job, in the person's words, and what happened. Who paid whom, how, and the rest follow. An amount someone else paid in full shows without a minus sign.
- **Why:** The project is about jobs people are trying to get done, but the sentence that says so came after two tables and was cut off on a laptop screen.
- **Who:** Jason asked for every finding in the review to be fixed; the how was Claude's. **When:** 2026-12-29.

### 3.110 About shows first and folds the detail
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), fixes from the final review of viewer v9
- **Decided:** About opens with a picture of the city. The longer detail (how each view works, smaller limits, the steps behind the data, the sources) folds under headings that open it, as [Externalities](#612-externalities-have-a-page-of-their-own) does. Nothing was cut and the order of the sections is the same. The folds need no script; the README, `agents/about.md` and `llms-full.txt` still carry all of it.
- **Why:** The page was about 6,000 words, and the middle read like release notes. It now shows about 2,800.
- **Cost:** What is folded has to be opened to be found with the browser's own search in some browsers.
- **Who:** Jason asked for every finding in the review to be fixed; the how was Claude's. **When:** 2026-12-29.

### 3.111 A failure is noticed, then settles
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), viewer v9
- **Decided:** When something fails, its place raises a flag at full size for four real seconds, then the flag draws in to a small one. At most two stand at full size this way at once, however fast the day plays, and only for failures in view. A place's flag is full size, with its count, up close, while the place is open, and everywhere while Activity shows only failures. The rules are one file for the Miniature, Full scale and the map sheet, `city/fail-marks.js`.
- **The small flag** is six tenths of the full one's height in Full scale and seven tenths in the Miniature, with no count, and has a pale edge, so it reads on brick, grass and asphalt and at night. **In the Miniature** it stands three simulated minutes, as long as other records' marks last. **In Full scale** it stands eight, as flags did before, fading in the last two, and is smaller toward the horizon. **On the map sheet** flags replace the triangles, small until you zoom in. **At street level** nothing changes: real flags ([3.86](#386-on-the-street-failure-flags-are-real-flags)). A failure's × still ends its path, and gives way to the flag.
- **Also:** The cloth is a softer crimson, `#C63F5E` by day and `#962E48` at night, because it is drawn unlit. The timeline's failure bars are a line two pixels high, pale for the hours still to come.
- **Why:** Jason found the flags too prominent. Measured on September 1 at 9:06 p.m., failures were 1 in 18 of the last three minutes' records and 62% of the marker pixels in the Miniature, because a flag stood eight minutes at full strength while every other mark faded over three.
- **Considered:** Quieter flags with the same rules; one count for each neighborhood; flags only when asked for; marking what worked as well, which needs a second shape, since red and green flags look nearly the same to deuteranopes. The first build settled to a small × on a pale disc. Jason could not find those in the first Full scale pictures; when they were made larger, he asked for small flags instead. One symbol that shrinks is also easier to learn than a flag that turns into something else.
- **Still counted:** Nothing leaves the Failures number, Activity, the place's own list or the map sheet's keyboard list.
- **Fixed with it:** Turning Failures off in Activity took away the × marks and left every flag standing. It now hides both, in both cities and on the map sheet.
- **Cost:** From above, how many failures a place has had needs a closer look or a tap. Recordings made before this show the old flags. Test: tests/viewer/fail-marks.test.cjs.
- **Who:** Jason: "Notice, then settle", from pictures of six options side by side, and small flags in place of the ×. The sizes, the hours and the limit of two were Claude's. **When:** 2026-12-29.

### 3.112 The viewer is read line by line, and what that fixed
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), viewer v9
- **Decided:** Before viewer v9's last fixes went to the live site, all of its own code was read line by line and every suspected bug was tried out. What was confirmed is fixed. What would change the design, a settled decision or the published days was left, and asked about.
- **Rules a visitor can notice:**
  - **Back and Forward** ([3.104](#3104-the-browsers-back-button-closes-what-is-open)) now cover the feedback form, which keeps its message. Forward opens the map and the phone's Activity panel again, and a reload keeps them open. A link pasted while the city is open goes where it says. The data explorer opens again on the table it was closed on.
  - **Open details follow the clock.** Moving the timeline counts a household's day, a place or a district again at the new time.
  - **Figures say what the record says.** A bill paid in part is "Partly done", not "Completed". Something that failed with no money in it shows the time it took, not $0.00. The time a scam or a dispute took no longer counts the wait twice. A tax refund used up by its fee shows nothing coming in.
  - **Money that leaves town** runs to the county's west edge on the map and in Full scale. It used to end in a residential street in Dunmore.
  - **An organization's records in the Miniature** end at the building that stands for it, not at another one on the same lot.
  - **Sound** plays a pluck for each record at everyday speeds and a thud for each failure ([3.7](#37-sound-off-by-default-mix-a)); it had left out most of both.
  - **On short phones** the zoom, map and turn buttons sit two to a row, so none lies under another. On a phone held sideways, Play and the timeline stay on the screen.
  - **With no WebGL,** where the map is the page, Find lies on the map and moves it.
- **In Full scale:** Back up rises straight up, cars pass under the interstate, a busy place's flag settles after its four seconds, and walls, fences and cornices that shared a surface no longer flicker. **In the Miniature,** the picture stays sharp and keeps its shadows while paused.
- **Why:** Pull requests 326 to 329 changed much of the page in one day. One of them had left every choice in Flows and View settings impossible to click, and no test noticed, because the tests set those choices by script.
- **Left alone:** the published days; walking by drag ([3.95](#395-on-the-street-one-finger-walks)); how much of a part-paid bill counts as money moved (decided the same day, [3.113](#3113-money-moved-counts-only-what-was-paid)); the sound mix in Full scale.
- **Cost:** After a reload inside the data explorer, closing it can leave one press of Back that does nothing. Checked in Chromium only: not in Safari or Firefox, on a real phone, or with a screen reader. Tests: the `shell-*`, `explorer-tables`, `lens-keeps`, `full-camera`, `full-traffic`, `mini-upkeep`, `mapsheet-use`, `flags-and-plan`, `find-no3d` and `sound-rate` files in tests/viewer.
- **Who:** Jason asked for the read and for thoroughness; the fixes were Claude's. **When:** 2026-12-30.

### 3.113 Money moved counts only what was paid
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), viewer v9
- **Decided:** Of a bill still open, only the part paid that day counts as money moved, whoever paid it. A bill nobody has paid yet, such as an invoice due in 45 days, counts nothing, and nor does the school day of a child who was absent. The city's Money moved, the Flows ribbons and every total in the data explorer follow this rule, and so does a household's Money out: a bill it hasn't paid shows its amount with no minus. September 1 goes from $137.7M to $132.0M, and March 3 from $62.7M to $56.2M.
- **Also decided:** Unpaid hours include time spent waiting, as they always have; the explorer's caption and [3.106](#3106-the-explorer-counts-money-and-unpaid-work-the-way-the-city-does) said they didn't. September 1 stays at 26,368 hours, 988 of them waiting.
- **Why:** The label says the money moved, and on September 1 more than $5.7M of it had not. Waiting is part of the time unpaid work takes.
- **Considered:** Keeping the full bill amounts and saying so beside the total; taking waiting out of the hours.
- **Unchanged:** No record changed. A record still shows its full amount, with what the household and others paid under it.
- **Cost:** Pictures and recordings made before this show the older totals.
- **Who:** Jason, by choosing between two options for each, after the line-by-line read ([3.112](#3112-the-viewer-is-read-line-by-line-and-what-that-fixed)) raised them. **When:** 2026-12-30.

### 3.114 In Full scale you hear the place you stand in
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), viewer v9
- **Decided:** Sound in Full scale follows the camera, and there is more of it than in the Miniature. Until now it kept whatever mix the Miniature's zoom had left, on a street or 4 km up. Now:
  - **What moves near you** is heard one by one: the six nearest cars and buses on your street, each on its own side and fading as it goes, a bus letting go of its air as it stops, and the steps of the three people nearest you.
  - **Where you are** sets the rest: the streets around by their kind, a fast road from up to 1.6 km off, the river or the creek, leaves, wind, and voices where people are out.
  - **When it is** counts too: birds sing most at the day's own sunrise, cicadas buzz on a summer afternoon, crickets after dark, and none of them in January. A storm brings wind and snow muffles the street.
  - **How high you are:** clear and close on the street, dull and distant from above.
  - **Records** sound from where they happen, the near ones louder. Every one is still heard ([3.7](#37-sound-off-by-default-mix-a)).
- **Why:** Jason expected Full scale to sound richer than the Miniature, since you stand in it.
- **How:** `city/ear.js` works out what is around the camera from the city plan and the date; `sound.js` makes the sounds, still all in the browser with no recordings. How busy the day is still comes from its records. The levels themselves are a look, like the background crowd's ([3.68](#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour)): no source says how loud a street is, and nothing counts them.
- **Unchanged:** Sound starts off. The background never speeds up with playback: from 10× up, single cars blend into it. The Miniature's mix is the same, except that its birds now follow the day's own sunrise, and another day's traffic is picked up when you change the day.
- **Cost:** Balanced by measurement, not by ear: the levels were compared in rendered clips from 13 places.
- **Who:** Jason, answering a question from the line-by-line read ([3.112](#3112-the-viewer-is-read-line-by-line-and-what-that-fixed)). Claude chose the sounds. **When:** 2026-12-30.

### 3.115 Streets keep clear of the building across a section's edge
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), viewer v9
- **Decided:** Full scale draws the city in 300 m sections, and a building belongs to the section its middle is in. The lamps, back yards, back walls, fences and sheds of one section now also keep clear of the buildings that stand just across its edge. Before, they could end up inside one: 128 buildings had something of the next section's in them. Nine still do, all of them a tree's crown against a wall or flat ground cover, which happens within a section too.
- **How:** No new plan file was needed. The file that draws the distant city (`far.json`, [3.83](#383-the-far-city-comes-from-one-file)) already lists every building's footprint and is read before any section is drawn, so the order in which sections arrive changes nothing.
- **Unchanged:** The plan, every building, and Light, which draws none of this.
- **Who:** Jason, answering a question from the line-by-line read ([3.112](#3112-the-viewer-is-read-line-by-line-and-what-that-fixed)). **When:** 2026-12-30.

## 4. The systems lens

### 4.1 Exploded view; The Works and Section dropped
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** The lens is an exploded view: six aligned layers of the same blocks, with threads from a record down to what shaped it. The Section view folds into it (how slowly each layer changes). The Works, which drew one household as plumbing, is dropped.
- **Why:** Stacked layers show how circumstances pile up in the same places, such as a redline, a highway, missing banks and an exhaust zone on the same squares. The plumbing tied an abstract model to pipes the city doesn't have.
- **Who:** Jason. **When:** 2026-11-18. **Source:** systems lens prototypes.

### 4.2 "What if" waits for real model runs
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** No button to remove a circumstance until the circumstances drive the simulator. Then a "what if" becomes a second run with the same seed and one setting changed.
- **Why:** Today the links between records and circumstances are drawn by hand. A remove button would show an illustration as if it were a model result.
- **Who:** Jason, on a proposal. **When:** 2026-11-18. **Source:** systems lens prototypes.

### 4.3 One visual system, with Biesty in the structure only
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** The lens uses the viewer's design system. Stephen Biesty's influence survives in the structure (exploded layers, callouts with leader lines), not in an ink-and-watercolor rendering.
- **Who:** Jason. **When:** 2026-11-18.

### 4.4 The lens as an overlay on the city
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** A Map | Miniature switch, opening on Miniature, plus a separate Systems lens toggle (L). The lens grows out of a record's Details rail. Playback pauses, and Back to the city or Esc returns to the same record.
- **Considered:** The lens as a third view in the switch (option A on the IA canvas).
- **Who:** Jason. **When:** 2026-11-19. **Source:** `halvern-mapped-blocks.md`.

### 4.5 One mapped block per district, from one file
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** One composite block per district. `systems-lens/blocks.json` is the single source: the lens draws from it, and the simulator tags records from it after the day without drawing any random numbers.
- **Cost:** The circumstances and figures are Claude-drafted composites of documented US patterns. They're labeled composite on screen and are waiting for Jason's review.
- **Source:** mapped blocks.

### 4.6 A district tier, so no record is a dead end
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** Each mapped block also carries circumstances true across its whole district (`"scope": "district"`) and a district loop (`D1`, opened by `districtStart`). A record or household off the mapped blocks opens its district's block in district mode: the district tier is the story, each with an "Across" pill naming the district, the block's own circumstances fold away, and the bar above the lens says the record is from elsewhere in the district. The explorer links to the lens by the same rules, and its "Lens" filter becomes "Lens tags".
- **Why:** About 93% of records ended at a disabled "Not mapped yet" row. A district tier is honest about scale: it says what holds across the district without implying the record happened on the block.
- **Also decided:** Seasonal guest workers in open country go on the political layer, so every district has a political circumstance. The social layer stays empty downtown, in the satellite city and in the rural town for now.
- **Cost:** Display content only: no simulator change, no new or changed patterns or select rules, so every published run's tags stay valid. The district circumstances are Claude-drafted from the human-evidence report and national history, with figures checked against their sources; they wait for Jason's review like the blocks.
- **Who:** Jason. **When:** 2026-11-21. **Source:** `medianville-phase6-lens-dead-ends-handoff.md` and its district history addendum.

### 4.7 Layer colors in two lightness tiers
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** New layer colors, chosen so that every pair, and every layer against failure crimson `#BC2F52`, stays apart for typical, protan and deutan vision: Historical `#6A3A04` (dark brown), Political `#1F3B83` (navy), Economic `#A77D1E` (ochre), Built & natural `#38927D` (jade), Social & cultural `#785D7F` (dusty plum) and Cultural `#8D78C0` (soft violet). They replace `#8C6239`, `#3457A6`, `#B7832A`, `#3F8758`, `#C2556A` and `#7A5BB0`. Only the six `--c-*` variables in `systems-lens/index.html` change: `blocks.json` names the colors by variable, and the viewer shows the lens in an iframe, so nothing else keeps a copy. The earlier directions page, `systems-lens/directions.html`, keeps its own palette.
- **Why:** Protanopes and deuteranopes keep lightness and a blue–yellow axis but lose red–green. The old colors all sat at a similar lightness (L* 38–58), so they depended on red–green. Measured as CIEDE2000 on Machado (2009) simulations at full severity, eight of the 21 pairs fell under 12 for at least one of the three visions. The weakest were Built & natural against crimson (3.2 for deuteranopes), Political against Cultural (4.3 for protanopes), Social against Built & natural (4.3 for deuteranopes), Historical against crimson (5.0 for deuteranopes), and Social against crimson (8.2 for typical vision, 8.5 for protanopes, 7.2 for deuteranopes). The new colors sit in two lightness tiers: dark (Historical, Political, Social & cultural; L* 27–43) and mid (Economic, Built & natural, Cultural; L* 55). Within each tier, one color sits at the yellow end, one near neutral and one at the blue end. Crimson, which protanopes see as a dark gray and deuteranopes as a mid olive, falls in the gaps. The lowest pair goes from 8.2 to 15.6 for typical vision, 4.3 to 14.8 for protanopes, 3.2 to 14.8 for deuteranopes, and 8.5 to 16.5 for tritanopes. Social against crimson becomes 21.8, 14.8 and 26.7. Historical, the bedrock layer, is now the darkest. Every layer is also at least 8.8 from the record-kind colors and the loop blue `#1F5AF0`, where Political against the bill blue `#2F5E9E` was 2.2, Cultural 3.6, and Historical against purchase 7.5. Political no longer reads as a bill record.
- **Considered:** Moving only Social toward magenta (`#B04C8C`, `#B8509A`): that clears crimson, but for protanopes it lands 5–8 from Cultural and Political, and it leaves Built & natural 3.2 from crimson. Keeping Built & natural a true green: green and crimson both turn olive for deuteranopes, so capping its hue at 158° held the best set to 11.0, and at 165° to 12.2. The jade at 174° reaches 14.8. A dark berry for Social scored as well but read as a darker red beside crimson. A bright violet for Cultural clashed with the earthier colors. Taking every layer to 4.5:1 on white, so the white text on type pills passes AA, held the best set to 13.6. It also pushed Economic to an orange on top of purchase `#A65300` (4.6) and cut tritan to about 9.
- **Costs:** Economic, Built & natural and Cultural sit at the 3:1 floor: 3.75–3.77 on white and 3.0 on the darkest layer fill. That passes for swatches and plates, but the 12 px white text on their pills and badges fails AA. Economic improves from 3.34, Built & natural drops from 4.36, Cultural drops from 5.32, and Social rises from 4.37 to 5.72. Economic against purchase drops from 12.4 to 9.0 for deuteranopes, and Social against bill is 8.8 for protanopes. Built & natural reads bluer than the old green. The layers no longer share one lightness: three are dark, and the Political plate's outline and route line are now navy.
- **How:** A Node script converts sRGB to linear, applies the Machado matrices, clips, converts to CIELAB and takes CIEDE2000. It was checked against Sharma's test pairs and reproduces the lens figures in 3.10. An annealed search inside each layer's hue family then treated 3:1 against white and against every layer's 13% plate fill as a hard limit, and distance from the record-kind and loop colors as a soft one.
- **Reviewed (Dec 23, 2026):** Jason kept the six colours ([#121](https://github.com/jas0nmjames/playground/issues/121)). The AA cost above is fixed without a colour change: text on a colour fill in the lens (type pills, icons, plate badges) takes ink `#0E1B2E` or white, whichever contrasts more, so Economic, Built & natural and Cultural carry ink at 4.6:1. Shown and not taken: a darker slate Political `#373159`, which moves it from the bill blue for deuteranopes (9.8 to 14.1) but stops the plate reading as blue. The lens's bill `#2F5E9E` stays: a search of blues that pass 4.5:1 on white found none further from every layer, and the viewer's `#426B9D` would bring Social to 7.0 from it for protanopes.
- **Who:** Build, at Jason's request after 3.10; reviewed by Jason. **When:** 2026-11-23; reviewed 2026-12-23.

### 4.8 Block households pinned once, living on their blocks
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Each mapped block's households are chosen once, from the baseline day (Wednesday, March 3, 2027), and saved as `systems-lens/block-households.csv`. The Tagger takes that map and never re-selects (for the full city; a 10% test city still selects). The address step houses each pinned household inside its block's extent, by its renter or owner rule, and overflows to the nearest homes of its class when the block is full; each block in `blocks.json` gains its center and extent in plan coordinates (new fields only; no text changed). Optional new pattern links for jobs that match no pattern were left for a later wave: they change `patterns`, which every published run is checked against.
- **Why:** The Tagger picked each block's households from that day's records, so a household could change blocks between typed days, and the lens would say a family lived on Larkin Avenue one day and not the next. With the city plan, the lens and the land have to agree on who lives where.
- **How the 19 days were retagged:** not by rewriting the zips. Decision 5.5 commits each zip once, and rewriting all 19 would add about 280 MB to the repository's history. The tags that change are small sidecars, `data/runs/v2/tags-v2.1/<date>.csv` (only the rows that change), listed beside each day in `data/runs/manifest.json` and applied where records are read: `runs.js` loads them for the viewer (and so the systems lens) and for the explorer. The baseline day's sidecar is empty, because the map came from it.
- **Cost:** A reader of a zip alone sees the old tags; the sidecar and the manifest say so (each sidecar names the zip it was made for, and the readers ignore it for any other). Two read paths carry a few more lines. Not every block holds its households at the lab's density: Pelham Street, Larkin Avenue and the crossroads keep all but six, but 239 of Fox Hollow's 420 and 197 of Dunmore's 380 live on the nearest streets instead, and Mill Street's are nearly all in the jail and the college dorms ([the numbers](../reference/medianville-city-plan-data.md#the-mapped-blocks-in-plan-v1)).
- **Who:** Jason (group A in the Nov 30 build plan), Build (the sidecar). **When:** 2026-12-01.

### 4.9 Larkin's 1938 map keeps its grading and gains the FHA as context (Dec 14, 2026)
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Larkin's circumstance H1 keeps its red grading of the Larkin Avenue blocks. Its text now says the Federal Housing Administration's own rules refused to insure mortgages in blocks like these, beside the appraisal map. Only the display changes: the body, `evidence_ids` (E139, E141) and `source_note`. The block's select rules, patterns and tags are untouched, so tagging is identical.
- **Why:** Redlining was real whoever enforced it. Research finds the FHA's underwriting did much of the refusing: it did not insure mortgages in the low-income urban neighborhoods where most Black city residents lived (E141), and from 1935 to 1947 Black borrowers received 2% of FHA-insured loans and 5% of VA loans while making up about 10% of the population and of veterans (E139). Whether the maps themselves caused later decline is debated, so the text claims neither that they did nor that they did not.
- **Not changed:** `archive/` and `systems-lens/directions.html` (a dated prototype) keep their old wording.
- **Who:** Jason. **When:** 2026-12-14.

### 4.10 What helped, behind a switch in the lens (Dec 16, 2026)
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The lens gets a three-way switch, What hurt / What helped / Both, with Both as the default. Every circumstance in `systems-lens/blocks.json` now says which `side` it is on: `hurt`, `helped` or `mixed` (did both, shown either way). Each block has at least one researched entry that helped (ids `HL1`, `HL2`), and a top-level `citywide` list holds what helped in every block (`HC1`–`HC3`: deposit insurance, Social Security, Medicare and Medicaid). A helped entry always says who was left out (`left`), says what is contested where research disagrees (`contested`), and is set beside the circumstances it eased (`beside`), never in their chain (`under`). On its layer it wears a green "+".
- **Why:** What helped is more context on the same circumstances, not a separate kind of data, so it lives in the same file (Jason). The switch keeps the frictions readable on their own and lets the counterparts be read on their own. Content is research pass E section 4, plus housing vouchers for Pelham (E165–E167), so every block has its own.
- **Labelled on existing circumstances:** helped: Larkin's church savings circles, Route 9's church ride lists, Dunmore's state help with Medicare premiums. Mixed: Pelham's clustered services and doubling up, Larkin's immigrant gateway, Dunmore's aging in place and dialysis close by, Ashford's college as employer. The rest are hurt.
- **Considered:** Helps beside the frictions with no switch (A) and a two-column ledger in place of the stack (C), in the wireframe lab `labs/lens-what-helped/`; a separate `helped.json`.
- **Cost:** Figures are national, not Medianville's, and the sheet says so. The stack is still cramped on phones (a later task).
- **Who:** Jason. **When:** 2026-12-16.
- *Revised 2026-12-30:* most helped entries say who was left out, not all, and the lens now says so ([4.17](#417-most-of-what-helped-says-who-it-left-out-and-the-lens-says-most)).

---

### 4.11 Lens blocks on the Miniature: an outline for the selected record, the board as the lens's Today plate (Dec 16, 2026)
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Following [3.45](#345-the-systems-lens-and-the-miniature-share-one-grid), on the wireframes in `labs/lens-on-miniature/`: on the board, option A; once the lens opens, option C. Nothing from the lens is on the Miniature until a record is selected. Then only that record's block is outlined: its tiles tinted with one outline round them, no number and no name. Its details sheet carries the layers as counts and opens the lens. In the lens, the bottom Today plate is the board's own tiles (the block's tiles and a ring of neighbours) and the header carries a locator on the 24 × 18 board. A record off the block outlines its district's cells instead (4.6). The block's tiles follow how spread out its households are: the fewest tiles inside its district that hold three quarters of its households, most first (`derive_footprints.py`): one tile for Larkin and Mill Street, three for Pelham and the Crossroads, five for Fox Hollow, six for Dunmore. The tiles need not touch.
- **Why:** The lens describes places on the land, and one grid lets a reader find the block without a second map. Showing only the selected record's block keeps the board uncluttered, and history stays in the sheet and the lens, never on the land.
- **Considered:** Outlining all six blocks whenever the lens is on, with numbers and street names (A as drawn); the layers lifting off the tiles as a stack over the board (B); a fixed 2 × 2 footprint for every block.
- **Cost:** Wireframes only, so not built. On phones the details sheet can cover a block in the south rows (Fox Hollow, J–K 15–18), so the build has to pan the board to keep the outline above the sheet. Lens on phones is being rebuilt separately (B, the full stack with a bottom sheet), so the Today plate has to fit that layout.
- **Built (board half, Dec 16):** `tools/lens_footprints.py` writes `data/plan/v2/lens-footprints.json`; the Miniature outlines the selected record's or household's block from it (`MiniView.outline`), or its district's cells, lighter, when it is off the blocks; places get none. Under Open in systems lens, the details sheet counts the block's circumstances by layer ("2 economic · 3 political · …", or "Across the district: …"). The lens half waits for the lens-on-phones layout.
- **Built (lens half, Dec 23):** The real lens draws its Today plate as the block itself, and each layer below draws its circumstances over the same squares (the highway, the clearance, the bus route), which the wireframe's empty layers did not have. So the Today plate keeps its drawn block, and the board comes in beside it, in the block's section of the tools (the sheet on phones): a locator, the whole 24 × 18 board in its tile colours with the block's tiles inside one outline (as on the Miniature), and its tiles close up with a ring of neighbours and how many households live on them. A first try put the locator in the stack's top left corner; Jason found that too crowded (Dec 23), so nothing sits over the stack. The district tier shades the district's cells. Both come from `miniature.js` and `lens-footprints.json`, so the lens and the board can't disagree. On short laptop windows the close-up is left out, and the locator stays. The board half's "pan above the phone's sheet" turned out not to be needed: on phones the city's details cover the whole screen, and on tablets they sit beside the board. Jason saw a mockup of the Today plate as board tiles and chose to keep the drawn block (Dec 23).
- **Who:** Jason. **When:** 2026-12-16.

### 4.12 On phones, the lens is a full-height stack with a bottom sheet (Dec 16, 2026)
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Under 700px wide, the lens's stack fills the screen, under one row with the What hurt / What helped / Both switch and a Layers button. The details ride in a bottom sheet that rests at a peek, half or full height. While nothing is picked, the sheet holds the block, layers, loops and key, and "Pick a pattern to trace" is its own card above it, with a named chip for each pattern (Jason, on the preview: one sheet held too much, and the pattern row got in the way of the layers). Picking a pattern, on the stack or a chip, raises the sheet to half. A circumstance opened from the pattern stays at half, with "Back to pattern N", while the stack above shows its layer in the story. Drag the handle, or tap it to step peek, half, full. Layers opens the sheet at the layer list; the loops, the legend and the footnote follow in the sheet. Phones draw the stack cropped to the plates and their names, with no callout column. The sheet stops above the home bar and Safari's bottom toolbar where the browser reports the inset. Wider screens are unchanged.
- **Why:** Opened over the city on a 390px phone, the stack had about 250 of 844 px, a third or less of the screen, with the tools above and the details below (Jason). Now it has about 650 at the peek and about 300 at half.
- **Considered:** Tabs for Layers, Stack and Details (A, Jason's first idea) and a Pick / See / Read stepper (C), wireframed at 390px first ([5.6](#56-wireframes-in-the-chat-before-full-renders)).
- *Revised 2026-12-30:* upright tablets, and windows up to 1,099px that are taller than they are wide, get the sheet too ([4.18](#418-between-a-phone-and-a-laptop-the-lens-fits-the-windows-shape)).
- **Who:** Jason. **When:** 2026-12-16.

### 4.13 On laptops, the lens's tools ride in a drawer (Dec 23, 2026)
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** From 1,100 to 1,599px wide, the tools column gives its width to the stack and becomes a drawer behind a Layers button. The drawer holds the block, the layers with an icon each, and the loops. It stays open until it is closed (✕, Escape, or L on the lens's own page). The switch (What hurt / What helped / Both) moves to the block bar, or over the stage when the lens is open over the city. The names beside the stack are buttons at every width but a phone's: point at one to lift its layer, select it to see the layer alone. The open drawer lies over the left of the stack, which keeps its size. No type in the stack is under 11px on a laptop. Tablets, phones and wider windows keep their layouts, with the new icons in the list.
- **Why:** The first-visitor review found the drawing small on laptops. With its three columns, a 1280×800 window drew the stack at 58% of full size, so labels were 7 to 8px. It now draws at 73%, and at 11px or more.
- **A call made by eye:** The drawer went through four mock-ups. Jason saw that blank color squares on a side rail looked unrefined, that icons with names on the rail repeated the names already beside the stack, and that icons on the stack itself felt clunky but worked in the open drawer. Each call took something off the page, and the last one left the stack with its slim color bars and names, and nothing else. A build that shrank the stack to fit beside the open drawer was tried and dropped: Jason preferred the overlap, because the lens itself looks larger.
- **Considered:** An icon rail beside the stack (letters, icons, or icons with names); opening one layer at a time up close; larger type alone.
- *Revised 2026-12-30:* tablets on their side, and windows from 700px that are wider than they are tall, get the drawer too ([4.18](#418-between-a-phone-and-a-laptop-the-lens-fits-the-windows-shape)).
- **Who:** Jason. **When:** 2026-12-23.

### 4.14 The 1965–90 suburbs get entries for the whole district, and a mixed story
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** The growth era ([3.88](#388-the-196590-growth-era-is-built-along-the-roads)) comes into the lens as ten entries that hold across a whole suburb: four across the inner suburbs (on Larkin Avenue) and six across the outer suburbs (on Fox Hollow). They tell a mixed story: more people could choose the suburbs, on unequal terms, in homes that are now aging. Four helped, four did both and two hurt. An entry that helped or did both gives its other side, except New arrivals after 1965, whose source has none.
- **Why:** The sources tie decline to the suburbs of the 1950s and 60s, not these. Entries for a whole district need no rebuild, because no record is tagged with them.
- **Two lines rest on no source:** that jobs moving out left the city bus's reach (Offices move out), and that fewer homes come up for sale (Staying put). Both were marked as Claude's inference in the draft Jason read.
- **The lens changed a little:** a district circumstance that did both now shows its other side and wears the "±" the citywide ones have; What helped lists the district's entries under their own heading; and when there are more cards than the column beside the drawing holds, the citywide ones give up their cards.
- **Considered:** A seventh mapped block with its own households, which would wait for the final rebuild. It can still follow. Lead paint (the postwar houses entry is close to it) and two-paycheck families (the source couldn't be opened) were left out.
- **Who:** Jason approved the wording; the approach was Claude's recommendation. **When:** 2026-12-26.

### 4.15 In Full scale, the lens opens beside the live city
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** Selecting a record or household on a mapped block tints its homes in Full scale, inside one outline (the Miniature's outline, [4.11](#411-lens-blocks-on-the-miniature-an-outline-for-the-selected-record-the-board-as-the-lenss-today-plate-dec-16-2026), on the streets). Opening the lens there no longer covers the city. A panel takes the details' place, a half-height sheet on a phone, and the city plays on. It lists what the record's pattern rests on, what helped beside that, and what else holds at the same building, in the stack's order; everything else on the block waits under one line. Picking an entry with a place lights the place in the layer's color, tags it and brings the camera to it. The full stack is one tap away, and Back returns to the record and the view. The Miniature, and links to the lens, open the full stack as before.
- **Why:** The city plan already tied lens entries to buildings, roads and areas, and Full scale is the only view that has them. The panel puts a layer and the corner it touches on screen together.
- **What stays off the land:** The tag carries only what stands there today, so the 1962 renewal area reads "Civic Center and parking blocks". Three entries (the two about the 1930s lending maps, and the farms that became Fox Hollow) are told in the panel and never drawn. 49 of the 109 block and district entries have a place; the rest say they cover the block or its whole district.
- **Considered:** The full stack over the city, as in the Miniature (nothing connects a layer to a place); and the stack with a picture of the city's block as its top layer (the lower layers are drawn on an invented grid, so they wouldn't line up).
- **Cost:** No new 3D detail: a tint, a few flat lines and an 11 KB file (`tools/lens_places.py`). On a phone the streets stay loaded while the lens is open, inside the budget of [3.92](#392-a-phone-holds-one-city-at-a-time-and-one-copy-of-its-streets). Measured in Chromium, not on an iPhone. Test: `tests/viewer/lens-beside.test.cjs`.
- **Who:** Jason picked it from three sketches. **When:** 2026-12-26.

### 4.16 Where the lens and the records disagree, the lens changes
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), after viewer v9
- **Decided:** The lens's prices, fees, schedules and places match the city's records and organizations. A fact check on December 29 found seven entries that didn't: jail calls, the Parkway's tolls, Ashford's biggest employer, the Medicaid home care rate, the van in Tolliver County, the last bus and the plasma center. Their words changed, and in Full scale the plasma center's entry now goes to its building in Garfield Park. The same pass corrected outside facts against their sources.
- **Why:** In Full scale the lens opens beside the record ([4.15](#415-in-full-scale-the-lens-opens-beside-the-live-city)), so a visitor can see both. Changing the records instead would renumber them and void the 320 hand-written texts.
- **Tests:** The simulator reads a block's `select` and each pattern's `match`, never the words. `test_blocks.py` and `test_stable_blocks.py` now leave out a pattern's `example`, which is text for the lens; everything the tagger reads is still compared with every published day.
- **Who:** Claude checked and proposed; Jason reviews the wording. **When:** 2026-12-29.

### 4.17 Most of what helped says who it left out, and the lens says "most"
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), viewer v9
- **Decided:** The lens said every "helped" entry says who it left out. Four don't: Larkin's church savings circles and its new arrivals after 1965, Dunmore's state help with Medicare premiums, and the church ride lists at Route 9. The lens and the pages for agents now say "most". The entries themselves are unchanged.
- **Considered:** Writing the missing lines.
- **Who:** Jason, answering a question from the line-by-line read ([3.112](#3112-the-viewer-is-read-line-by-line-and-what-that-fixed)). **When:** 2026-12-30.

### 4.18 Between a phone and a laptop, the lens fits the window's shape
- **Milestone:** after [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), viewer v9
- **Decided:** From 700 to 1,099px wide, a window taller than it is wide gets the phones' layout, a full stack over a bottom sheet ([4.12](#412-on-phones-the-lens-is-a-full-height-stack-with-a-bottom-sheet-dec-16-2026)). One wider than it is tall gets the laptops', a stack beside its details with the tools in a drawer ([4.13](#413-on-laptops-the-lenss-tools-ride-in-a-drawer-dec-23-2026)). Turning a tablet changes the layout and keeps what was picked. The callout cards need 990px; narrower windows draw the layers without them, larger, and the details lead to the same circumstances, as on phones. Type stays at 11px or more. A phone held sideways has too little height for six layers, so its stack scrolls under the buttons.
- **Why:** These sizes were the last with the first layout: tools, stack and details as three strips, one above the other, each scrolling on its own. On a tablet held sideways over the city the stack's strip showed about one of the six layers.
- **Fixed with it:** Over the city on a 1,280px laptop, the note "One layer shown" lay on top of "What hurt". It now goes under the buttons.
- **Considered:** The phones' layout for both shapes; leaving the strips.
- **Unchanged:** Phones under 700px and windows from 1,600px.
- **Who:** Jason, from pictures of the options side by side. **When:** 2026-12-30.

## 5. Data access and the repo

### 5.1 A separate data explorer
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** A table-based explorer on its own page, with filters, search, group-by, detail sheets and CSV download. It isn't a Claude artifact.
- **Why:** Browsing the records directly is a different task from watching the day. An artifact can't fetch from GitHub Pages, so it would have to carry the 16 MB zip itself.
- **Source:** `halvern-data-explorer.md`.

### 5.2 Latest viewer at the root, archives frozen
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** The latest viewer lives at the folder root, v1 (the night map) and v3 (as first shipped) are frozen archives, and no viewer v2 shipped.
- **Who:** Jason. **When:** 2026-11-20. **Source:** `halvern-integration-plan.md`.

### 5.3 Design labs stay in the project
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** Design labs happen as artifacts in this project, and nothing reaches the repo on its own. Work merges into `development` first, and Jason promotes to `main`.
- **Source:** integration plan.

### 5.4 Days chosen from a manifest, each its own link
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** Both viewers read `data/runs/manifest.json` through `runs.js`, open its default run (v2's baseline day) and list every run, v1 included, in a day menu. Choosing a day reloads the page with `?run=<id>`, and the link to the other viewer carries it. Without the manifest the pages load v1's zip, as before.
- **Why:** A reload gives every day its own address and avoids resetting a loaded day in place. A manifest lets new runs ship without touching the pages.
- **Who:** Build, on the plan's section 7. **When:** 2026-11-21.

### 5.5 The typed-day zips go in the repo, once
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** The baseline day and the 18 typed days are committed as `data/runs/v2/medianville_<date>.zip` (about 280 MB together), only after the simulator was frozen and the hand-written text merged.
- **Why:** The site must serve them (Pages doesn't serve Git LFS), and a zip committed twice stays in the history twice.
- **Cost:** The repository grows by about 280 MB. The month stays a Release download (1.15).
- **Who:** Jason (plan section 7), Build (when). **When:** 2026-11-21.

### 5.6 Wireframes in the chat before full renders
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Layout and interaction questions are worked out first as light wireframes drawn inline in the Claude conversation: gray boxes, labels and a few taps between states, at the phone width they're meant for. Only the direction Jason picks goes on to a full-fidelity lab or into the viewer. Each wireframe is recorded in the project doc that settles the question, as a text sketch or a description of what was chosen.
- **Why:** A wireframe answers "where does this go and what happens when I tap it" for a small fraction of the tokens and time a three.js lab costs, so several options can be compared in one sitting, even from a phone. Full renders are saved for questions about how things look, such as materials, light and density. The view architecture session (2026-11-30) settled how the minimap opens into the full map sheet this way: three corner options compared side by side, then a live thumbnail on desktop and a small button with a static county outline on phones.
- **Considered:** Building every option as a lab, which is what the visual directions (3.1) and the era kits did. That stays right for look and feel, where a wireframe can't tell you anything.
- **Cost:** Wireframes don't test rendering, frame rate or legibility at street level. Those still need a lab or the build, checked on a real GPU and an iPhone 14 (3.14).
- **Who:** Jason. **When:** 2026-11-30. **Source:** `medianville-view-architecture.md`.

### 5.7 The city plan is data, versioned apart from the runs
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The city plan lab's generator is ported to `tools/city_plan.mjs`, which reads the spec's JSON and writes one deterministic plan to `data/plan/v1/`: a coarse `county.json` (water, rail, named roads, district and neighborhood outlines, landmarks, fields, the airfield, the toll plaza, the county line for the minimap) and every building in 300 m chunks, each with a stable id, district, neighborhood, footprint, kind, units and era-kit model. The plan has its own version (`plan-v1`), separate from the runs.
- **Why:** The Full scale city (wave 3) and the rebuilt Miniature (wave 4) need one shared ground to draw and to address, and it must be the same on every load. Versioning it apart from the runs means a plan change doesn't need a new run, and a new run doesn't move the city.
- **Considered:** Generating the layout in the browser at load, as the lab does (each viewer would have to reproduce it exactly, and addresses couldn't be checked); committing one big file (wave 3 couldn't stream it).
- **Cost:** The plan files add to the repository (sizes in the [data format record](../reference/medianville-city-plan-data.md)); regenerating them is a deliberate step, checked byte for byte.
- **Who:** Jason (the Nov 30 build plan, wave 2 of 6), Build (format). **When:** 2026-12-01. **Source:** [the plan as data](../reference/medianville-city-plan-data.md).

### 5.8 Two axes: viewer versions and milestones
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Two axes, kept apart. Viewer versions (v1, v3, v4, v5) name Git tags (`viewer-v4`, `viewer-v5`) and archive folders; milestones (M1 to M6) are the plan and the story. The version table maps one to the other and says which milestones have no release of their own (M3) or share one (M4 to M6 shipped as v4 and v5). No viewer v2 shipped, and the numbering skips it. The existing archive folders (`m1-night-map`, `m2-miniature-and-map`) and the `medianville-m*` release tags keep their names for now; renaming them is a follow-up.
- **Why:** Milestones turned out to be a poor name for a build. M4 to M6 ran side by side and produced two viewers, and a visitor who opens an old link wants "the build before Full scale", not a milestone. A version number says which build it is; a milestone says why it was made.
- **Considered:** Keeping milestone names only; numbering milestones and viewers together.
- **Cost:** Two names for each shipped build, so the table has to be kept current. Superseded: the 2026-11-30 rule that folders and tags use milestone names only, and the matching line in the story's version table.
- **Who:** Jason. **When:** 2026-12-02.


### 5.9 Plan versions side by side, and a building id map
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Plan-v2 (spec-v2, A5) is written to `data/plan/v2/` beside plan-v1, which stays published and untouched in `data/plan/v1/` with its frozen spec, [spec-v1.1](../reference/medianville-city-plan-spec-v1.1.md). `tools/city_plan.mjs` now builds plan-v2; plan-v1 regenerates from the commit before wave 3v. The viewer reads one plan, named by a single setting (`PLAN` in `city/plan.js`). Building ids are not stable across plans, so `data/plan/v2/building-id-map-v1.csv` maps every plan-v1 building that holds a household, an organization or a landmark to its plan-v2 building; a `#place=` link without `plan=` is read as plan-v1's and goes through the map, and new links carry `plan=v2`. The mapped blocks keep their households (`block-households.csv` is unchanged); only their places move.
- **Why:** Shared links and the agents' pages name buildings by id. A plan version that renumbers every building must not break them, and the published plan must stay reproducible.
- **Considered:** Keeping plan-v1's ids for the buildings that survive (most of D2 and D3 don't); replacing plan-v1 in place.
- **Cost:** Two plans in the repository; the id map is regenerated with each plan. Links name the plan (`plan=v2`) whenever they carry a place or a Full-scale camera. An older Full-scale link with a place looks at the place's plan-v2 building (its old camera stood over plan-v1's land); an older link with only a Full-scale camera still opens at those coordinates, which in D2 and D3 are now different streets or fields.
- **Who:** Build, on Jason's wave 3v brief. **When:** 2026-12-08. **Source:** [the plan as data](../reference/medianville-city-plan-data.md).

---

### 5.10 v6 is the latest in the archive, and gets its frozen copy only when v7 ships
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The archive's page and README list v6 first, marked Latest, and link it to the live viewer at the root, not to a copy. A build is frozen into `archive/` only when the next build replaces it, as [5.2](#52-latest-viewer-at-the-root-archives-frozen) decided; so v5, which v6 replaced on 2026-12-09, is frozen now as `archive/v5-full-scale/` (taken from the `viewer-v5` tag, with only its relative paths changed, its own README, a card, and `v5/` redirecting to it), and v6 waits for v7. The version tables in the project README, the story and the archive name v6 (commit `79726fb`, [#176](https://github.com/jas0nmjames/playground/pull/176)) for M8, with what [3.36 to 3.59](#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires) built.
- **Why:** A frozen copy of the latest viewer would be a second copy of the live one, and the next release would change it under the archive's feet.
- **Considered:** Freezing v6 at once (two identical copies until v7); leaving v5 unarchived (the release notes promised it, and `archive/` is where "earlier versions" are looked up).
- **Cost:** v5's frozen copy reads the live `data/`, so it draws plan-v1, which stays published ([5.9](#59-plan-versions-side-by-side-and-a-building-id-map)); until v7 ships, the archive's newest card links to something that keeps changing.
- **Who:** Jason. **When:** 2026-12-09.

### 5.11 The published days are rebuilt once more, with help between households (Dec 16, 2026)
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** All 19 published days in `data/runs/v2/` are rebuilt on the simulator with the help jobs (U5), and the baseline day gets a new hand-written sample of 300 (plan U6). 63 of the old 300 records came through U5 with every field the text describes unchanged and keep their text under their new ids; the other 237 were drawn fresh from the new day (`tools/sample_records.py`'s stratified pick, salt 600, a quarter from the four help jobs) and written for it. Every lens block gains a helped pattern for help between households. Six organizations whose names matched real ones are renamed (name check wave 5). The run record says how the days were built.
- **Why:** U5 changed records outside the help jobs (the at-home care share and the shopping and gas start hours), so the old hand-written records no longer sat on their rows ([2.5](#25-freeze-the-simulator-before-hand-writing)), and the published days showed no help between households, though the lens and the evidence now count it.
- **Considered:** Rebuilding only the baseline day (+16 MB, but the typed days would run on an older simulator than the day they are compared with), or the baseline now and the typed days with the next simulator phase.
- **Cost:** [5.5](#55-the-typed-day-zips-go-in-the-repo-once) put the zips in the repository once; this puts them in a second time, about 275 MB more history.
- **Who:** Jason. **When:** 2026-12-16.

### 5.12 v7 ships inside M8, and v6 is frozen
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The next release is viewer v7, and it stays in M8: between v6 and v7 the work was fidelity and data on the same city and plan (the background crowd in Full scale, the lens switch and its blocks on the Miniature, the lens on phones, the map sheet grid, help between households in the published days, the equity audit), not a new city, a new plan or a new data run. As [5.10](#510-v6-is-the-latest-in-the-archive-and-gets-its-frozen-copy-only-when-v7-ships) decided, v6 is frozen now as `archive/v6-realistic-city/` (taken from the `viewer-v6` tag, with only its relative paths and an "Archived version" link changed, its own README, a card, and `v6/` redirecting to it), and v7 is listed as the latest in the version tables and the archive, linked to the live viewer.
- **Why:** [5.8](#58-two-axes-viewer-versions-and-milestones) keeps viewer versions and milestones apart, and M5 to M7 already shipped on existing viewer lines.
- **Considered:** A new milestone, M9, for the polish and impact work; it would need its own story chapter for work that continues M8.
- **Cost:** v6's frozen copy reads the live `data/`, so it plays the rebuilt published days (U6), not the days v6 shipped with; v7 stays the archive's moving target until v8 ships.
- **Who:** Jason. **When:** 2026-12-17.

### 5.13 The baseline day is repacked with U7's text fixes (Dec 23, 2026)
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** After U7's fresh reader, 47 of the 237 records written for U6 get corrected text, and only the baseline day's zip is repacked with it. The records, ids and every other table are unchanged; the 18 typed days, which have no hand-written text, are not touched.
- **Why:** About 30 lines contradicted their own records (rides on walks, "after school" in the morning, a resident's statement in a child's voice), and 2.12 fixed every contradiction its reader found. Text-only changes don't redraw the simulator's random numbers, so the freeze ([2.5](#25-freeze-the-simulator-before-hand-writing)) holds.
- **Considered:** Leaving the zip as published and listing the fixes for the next run.
- **Cost:** A third copy of the baseline zip in the history, about 18 MB ([5.5](#55-the-typed-day-zips-go-in-the-repo-once)).
- **Who:** Jason, on a proposal. **When:** 2026-12-23. **Source:** [run record](05-more-time/medianville-v2-run-record.md#the-u7-fresh-review-2026-12-23).

### 5.14 The published days are rebuilt with the next simulator run (Dec 23, 2026)
- **Milestone:** [M5 More time](05-more-time/)
- **Decided:** All 19 published days are rebuilt on the simulator from plan 2.4: help text that fits its record, money from family after a bill shortfall, and sick children covered by a relative or neighbor. The baseline day's hand-written sample is redone (74 carried over, 226 new, read fresh and 55 corrected). The trip legs (`legs.csv`) stay out of the zips until the viewer draws them.
- **Why:** The help text seams U7 counted (3,148 on the baseline day) were in every published day, and the two new kinds of help change who goes to work and who pays a bill, so the days and the evidence should show them.
- **Considered:** Putting `legs.csv` inside the zips (about 360 MB more history instead of about 320), or holding the rebuild until more fixes were ready (the vision-driving fix, weekend volunteering, the shop-hours refit), which would save one copy of the zips.
- **Cost:** A third full copy of the zips in the history, about 321 MB ([5.5](#55-the-typed-day-zips-go-in-the-repo-once)); record ids renumber.
- **Who:** Jason. **When:** 2026-12-23. **Source:** [run record](05-more-time/medianville-v2-run-record.md#the-dec-23-rebuild-plan-24).

### 5.15 v8 opens M9, The city in motion, and v7 is frozen
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** The next release is viewer v8, and it opens a new milestone, M9 The city in motion, for the work since v7: cars that drive kerb to kerb and turn through their corners, the day's real walks, one set of movement rules for both cities, people and organizations in the city, Open country, the lens's half on the Miniature, the published days rebuilt on the next simulator run, and the impact page. As [5.10](#510-v6-is-the-latest-in-the-archive-and-gets-its-frozen-copy-only-when-v7-ships) decided, v7 is frozen now as `archive/v7-city-with-crowd/` (taken from the `viewer-v7` tag, with only its relative paths and an "Archived version" link changed, its own README, a card, and `v7/` redirecting to it), and v8 is listed as the latest.
- **Why:** M8 was closed on 2026-12-17 with v7, and the plan already filed car movement under M9.
- **Considered:** Reopening M8, as [5.12](#512-v7-ships-inside-m8-and-v6-is-frozen) kept v7 inside it; that would move M8's closing date and add a second round of work to its chapter.
- **Cost:** A new story chapter. v7's frozen copy reads the live `data/`, so it plays the days rebuilt by [5.14](#514-the-published-days-are-rebuilt-with-the-next-simulator-run-dec-23-2026), not the days it shipped with.
- **Who:** Draft, on a proposal in the release thread; Jason picks the milestone's name when the work is finished ([5.16](#516-one-big-release-instead-of-v8-and-then-v9)). **When:** 2026-12-23.

### 5.16 One big release instead of v8 and then v9
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** The work since v7 and the crime, fraud and trust work planned as v9 ship together, as viewer v8, in one merge of `development` into `main`. The published days are rebuilt once for it. The milestone is named when the work is finished, and the README's GIFs are retaken after it ships.
- **Cost:** `main` keeps showing v7 until all of it is ready.
- **Who:** Jason. **When:** 2026-12-24.
- *Extended later the same day:* the milestone gets two releases. The one above comes first, now with a review of the city's jobs, a visitor feedback form and the community help and lens work started on Dec 24; the 1965-90 growth era, left out of it, is the second, with simulator v3, comparing across days, the evals, and the viewer work that depends on which buildings stand. The research landscape goes with the case study. Making Activity the hub (passed over in [3.76](#376-find-looks-up-transactions-and-people-not-only-places)) and "H2 design" are dropped from the plan. The full split is in [the plan](../reference/medianville-project-plan.md#the-next-release-jason-dec-24-one-milestone-two-releases). **Who:** Jason.

### 5.17 What the crime, fraud and trust work covers
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** The eight questions in section 8 of [the brief](../reference/medianville-v9-crime-fraud-trust-brief.md):
  1. **One rebuild.** This work and the evidence already waiting share one rebuild of the published days. Births by mother's age stays out, because it would replace 133 of the 300 hand-written records.
  2. **No violent crime,** and the About page says so. It needs its own research and care.
  3. **Theft varies by broad type of place only:** urban, suburban and rural, with Ashford counted as suburban. Nothing varies by race, income or individual district.
  4. **Shorted pay ships alongside household theft.** The sourced range is 3.5 to 6.8% of covered workers paid below minimum wage. It misses unpaid overtime and tips, so it is labeled as partial.
  5. **Police appear only as a place people may report to,** with the time it takes and whether it led anywhere. About 1 in 4 property crimes is reported (the brief said 2 in 10). No patrols and no new arrests.
  6. **A loss that is never repaired is shown plainly,** with no hopeful ending added.
  7. **The public theme leads with trust,** such as "When trust breaks, and who repairs it". The final wording is still open.
  8. **No early line on the About page.** About says what is covered and what is left out when the release ships.
- **Why 8 differs from the brief:** The brief wanted a line in v8, ahead of v9. With one release ([5.16](#516-one-big-release-instead-of-v8-and-then-v9)), the line wouldn't go live before the work does.
- **Who:** Jason, on Claude's recommendations. **When:** 2026-12-24.

### 5.18 Help from others is part of a household's day
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** Two things, from [the community help design](../reference/medianville-community-help-gaps-design.md):
  1. **One list.** Help another household gave is mixed into the household's day in time order, marked, with the person who gave it a tap away. A filter (Everything, This household, Help from others) shows only on days when someone helped. The tiles count the household's own records.
  2. **Savings circles and mutual aid are in,** though no national count of either exists. How many people belong is set low and labeled an estimate.
- **Changed from the first design:** Claude had proposed a separate section for help received, and leaving both out for lack of a rate.
- **Cost:** The new records wait for the release's one rebuild, behind the `HELP_GAPS` switch.
- **Who:** Jason. **When:** 2026-12-24.

### 5.19 The published days are rebuilt once, for the first release (Dec 24, 2026)
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** All 19 published days are rebuilt with everything that was waiting: the trust records ([5.17](#517-what-the-crime-fraud-and-trust-work-covers)), the missing community help ([5.18](#518-help-from-others-is-part-of-a-households-day)), a broader mix of jobs, the "What worked" tags, and plan 2.5's evidence with 24% of cross-household eldercare going to non-relatives. Births by mother's age stay out: they would replace 133 of the hand-written records.
- **Hand-written records:** 320 on the baseline day, up from 300. 296 kept their text under new ids. The four whose figures changed were dropped, and 24 were written from the trust and community help records.
- **A ninth tag,** `money_returned`: a disputed charge refunded, a scam claim paid at least in part, or back pay.
- **Why:** One rebuild with the release instead of one per feature, so the zips, the tests and the hand-written sample change once (Jason, Dec 23 and 24).
- **Cost:** A fourth full copy of the zips in the history, about 334 MB ([5.5](#55-the-typed-day-zips-go-in-the-repo-once)), and record ids renumber again, so links to a record from before Dec 24 can open a different one.
- **Who:** Jason (the rebuild and its contents); Build (the ninth tag and the size of the hand-written sample). **When:** 2026-12-24. **Source:** [run record](05-more-time/medianville-v2-run-record.md#the-dec-24-rebuild-for-the-first-release).

### 5.20 The milestone is named Work, trust and community, and a city refined
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** M9 is "Work, trust and community, and a city refined". It replaces "The city in motion", the placeholder from [5.15](#515-v8-opens-m9-the-city-in-motion-and-v7-is-frozen), in the version tables, the archive, the release notes and the milestone script. The chapter's folder is renamed to match.
- **Why:** "The city in motion" didn't describe enough of the release. "Work, trust and community" names what's new in the records, and "a city refined" says that the cars, walks and zoom are fixes and added fidelity, not a new feature.
- **Considered:** About twenty names, among them "The people behind the transactions", "Who a transaction touches" and "Work, trust and community in a truer city". "Refined" echoes [M4](04-the-refined-city/), The refined city.
- **Who:** Jason. **When:** 2026-12-26.

### 5.21 An ordinary absence from school is not a failure
- **Milestone:** The second release
- **Decided:** A school day missed because a child is home sick, at a medical appointment or out for a family matter stays in the records but no longer counts as a failure. A day missed for want of a ride after missing the bus, or because the child was needed at home to help, still counts. It changes at the second release's rebuild; the first release keeps the count it was tested with.
- **Why:** Missed school days are the most common failure on March 3, 967 of about 7,000, and 819 of them have ordinary reasons: 498 home sick, 135 at a medical appointment, 186 out for a family matter. Counting those as "Failed" puts them beside declined cards and missed buses, and hides the 148 where something did go wrong.
- **Considered:** Excusing only the sick days.
- **Who:** Jason, on a finding from a newcomer’s review of the first release. **When:** 2026-12-26.

### 5.22 The second release is the last, and takes in the fidelity ideas
- **Milestone:** The second release
- **Decided:** The next release is Medianville's last, so its rebuild of the published days is the final one. Six ideas join it: each day drawn in its own season and weather (plan 1.7); bills that follow the season, regular places and trip miles from the map (2.8); a street that holds up at eye level (1.8); buses and the trip to work (1.9, 2.9); lights that follow the records (1.10); and itemized receipts with how a card payment settles (1.11, 2.9).
- **Why:** An analysis of what would raise fidelity further found that the biggest gaps are where the picture and the records disagree. All 19 days are drawn as March 3, the winter storm and the heat wave included; the median gas bill is about $132 in January, March and July; and a household's next main grocery trip lands at the same store 12% of the time.
- **Considered:** Adding only the top three, or those plus trips to work and card timing, which Claude recommended; Jason took the whole list. Photo-real textures and room interiors, left out because they cost the most speed and work against the model look.
- **Cost:** A bigger last release. Anything that needs new records and misses this rebuild is dropped.
- **Who:** Jason, on Claude's analysis. **When:** 2026-12-26. **Source:** [Raising Medianville's fidelity further](https://claude.ai/artifact/Gw59XKj6CXBaYvFXhJfNLm).

### 5.23 The published days are rebuilt for the last time (Dec 28, 2026)
- **Milestone:** The second release
- **Decided:** All 19 published days are rebuilt with simulator v3 ([2.14](#214-the-people-their-jobs-and-their-money-are-drawn-again-from-national-surveys), [2.15](#215-gaps-by-race-and-sex-are-modeled-one-mechanism-at-a-time)) and everything else that was waiting: ordinary school absences that aren't failures ([5.21](#521-an-ordinary-absence-from-school-is-not-a-failure)), lottery spending at the national level, nobody in two unrelated places at once, SSI that falls as pay rises, and seven new business names. Everyone in the city is new, so homes, school buses and the systems lens's block households were picked again, and all 320 hand-written records were drawn and written again.
- **Why:** This is the final rebuild ([5.22](#522-the-second-release-is-the-last-and-takes-in-the-fidelity-ideas)), done once, after the last change to the simulator.
- **Cost:** A fifth full copy of the zips in the history ([5.5](#55-the-typed-day-zips-go-in-the-repo-once)). Links to a person, household or record from before December 28 open a different one.
- **Who:** Jason (when to rebuild, and the seven names); Build (the order of the steps and the hand-written records). **When:** 2026-12-28. **Source:** [the final rebuild](../reference/medianville-final-rebuild.md).

### 5.24 v9 is named Street by street, season by season: people and their odds in finer detail, and v8 is frozen
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/), second release
- **Decided:** The milestone's second release is viewer v9, "Street by street, season by season: people and their odds in finer detail". The milestone keeps its own name ([5.20](#520-the-milestone-is-named-work-trust-and-community-and-a-city-refined)). As [5.10](#510-v6-is-the-latest-in-the-archive-and-gets-its-frozen-copy-only-when-v7-ships) decided, v8 is frozen now as `archive/v8-work-trust-and-community/`, from the `viewer-v8` tag. The image shown when the site's link is shared is replaced with the site as it opens in Full scale, Activity beside it.
- **Why:** Jason wanted the name to reflect the attention to detail and the decisions behind this build, without calling the city final, since it can always grow and change; and to include the unequal odds without leading with them. The old image dated from Nov 24 and showed the old city.
- **Considered:** "Unequal odds, and a city in every season", "New households, seasons and streets", "The finished city, checked" and "A closer look at people and place". For the image: Full scale without the controls, the whole Miniature, and the Miniature close on Downtown.
- **Left out:** building detail by era on the Light quality setting (plan 1.1d), so the release doesn't wait on a speed check (Jason, Dec 28).
- **Cost:** The image's text is too small to read in a feed. v8's frozen copy plays the rebuilt days, not the ones it shipped with.
- **Who:** Jason (the name, the image and what to leave out); Build (the frozen copy). **When:** 2026-12-28.

## 6. Explaining the project (2026-11-20)

### 6.1 A first-visit intro overlay
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** A dismissible overlay on first visit says what the city is, the goal, how it was made and who made it. It's remembered once dismissed, reopened from an About button, and skipped by deep links. It doubles as the loading moment.
- **Who:** Jason.
- *Partly superseded 2026-11-25:* the overlay is shorter now, with how it was made left to the About page and a one-line credit. See 6.6.

### 6.2 Plain credit, both ways
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** The overlay and the About page say plainly what Claude did (wrote the simulator, generated the day, hand-wrote 500 records, built the viewers) and what Jason did (the idea and where it came from, the framing, and the direction and decisions throughout).
- **Who:** Jason.

### 6.3 About gets its own page
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** `about/` is a page of its own, linked from the overlay, the viewer header and the explorer. It covers the goal, the origin, the method, the data sources, what's real and what isn't, the limits and the credits.
- **Who:** Jason.

### 6.4 The decision log is linked, not shown
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** This log lives in the docs and the repo. The About page links to it but doesn't reproduce it.
- **Who:** Jason, on a proposal.

### 6.5 Links to the data explorer
- **Milestone:** [M4 The refined city](04-the-refined-city/)
- **Decided:** "Data" goes in the viewer header (not in the view switch, since the explorer is a different page). The overlay carries a secondary button, and each record's Details rail gets an "Open in data explorer" link to that record.
- **Who:** Jason, on a proposal.

### 6.6 A shorter intro, with a one-line credit
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The first-visit overlay says in one paragraph what Medianville is: a fictitious American city of about 100,000 people, built with publicly available research, simulating representative days of financial life and beyond, with the human goal behind each transaction and the societal contexts around it. The buttons stay the same, followed by one line of credit: "By Jason James, built with Claude." The line for AI agents, the loading state, the dismissal memory, deep links that skip it and the About button are unchanged. The method, the sources and the full credit both ways (6.2) stay on the About page.
- **Why:** The site is being shared publicly. The old overlay asked a first visitor to read four paragraphs while the day loaded; one is enough to know what they're looking at.
- **Cost:** The overlay no longer names the day, the record count, the datasets or what Claude wrote; a visitor finds those on the About page.
- **Who:** Jason. **When:** 2026-11-25.

### 6.7 Features explained in the README, with GIFs
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The project README explains the features, each with a GIF and a "Try it" link into the live site, rather than a welcome wizard inside the viewer. The GIFs live in `readme-media/` and are regenerated by one command, `node tools/capture_readme_gifs.mjs`. No page on the site loads them. Two links were added to the viewer for it: `#record=<id>` and `#household=<id>`.
- **Why:** People who want a tour can get one without the city asking every visitor to click through steps. GIFs that no page loads leave the site's bandwidth as it was.
- **Considered:** An in-app welcome wizard.
- **Cost:** A visitor who lands on the site without the README gets no tour; the GIFs go stale when the viewer changes until they're retaken.
- **Who:** Jason. **When:** 2026-11-25.

### 6.8 The site describes only work done to date
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The served pages and the agent files describe what has been built and run, not what's planned: no third version, no later datasets, no visits that haven't happened, and loops called hypotheses rather than tests for a future run. Plans stay in [the story](README.md) and this log.
- **Why:** The site is being shared publicly, and a promise on it reads as part of the project.
- **Cost:** A reader of the site doesn't learn what might come next.
- **Who:** Jason. **When:** 2026-11-25.

### 6.9 The feature docs have one source
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** `docs/features.md` is the one source for the opening, the feature sections (the city, playback, the day, records and households, the data explorer, the systems lens, for agents), "What's real and what isn't" and the main limits. `scripts/build.js` (through `tools/features.js`) writes them into the README and the About page between their `features-` markers, with GIFs in the README and static images only in About, and into the viewer line of `llms.txt`; `build_agent_pages.py` then carries About into `agents/about.md` and `llms-full.txt`. `node scripts/build.js --check` fails when a generated block differs from the source. About keeps its own method, sources, credits and "what it can't see" sections. Describes work done to date only ([6.8](#68-the-site-describes-only-work-done-to-date)); what v6 added to the text is [3.36 to 3.59](#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires).
- **Why:** The README, the About page and the agent files each held their own copy of the same facts, and each had to be edited by hand when the city changed, as it did for v6.
- **Considered:** A script that only checks that the three agree (it can't say which one is right); keeping the README as the source and parsing it (its images, Try it links and repo detail are the README's, not About's).
- **Cost:** The generated blocks can't be edited in place; the About page's table of contents is still written by hand, so a new section needs an entry there.
- **Who:** Jason. **When:** 2026-12-09.

### 6.10 A short social video and README GIFs that show the city's quality, with the cost of making it
- **Milestone:** [M8 The realistic city](08-realistic-city/)
- **Decided:** The release has a recorded video and looping GIFs (`tools/capture_social_video.mjs`, shot list in `social/storyboard.md`, README GIFs from `tools/capture_readme_gifs.mjs`). They follow one ordinary, working-class household through its day in Full scale and the systems lens, with a full-width caption band, an opening card (every transaction of a simulated US city of 100,000, made with Claude from public research), a closing "What it took" card (energy and water where measured, and the people who labeled the data) and an invitation to give feedback. Counts on the cards are read from the run's manifest when rendered, not typed.
- **Why:** A visitor should see the work's quality and complexity in seconds, and the cost of making it belongs next to the result.
- **Considered:** A tagline about the age of AI (Jason rejected it); a household in poverty (the story household is median-ish, not a hardship case); typed-in record counts (they went stale when the baseline changed).
- **Cost:** The recordings run on Jason's Mac (Node 22+, Chrome, ffmpeg). Energy and water are estimates for measured sessions only; recent sessions are marked not measured.
- **Who:** Jason. **When:** 2026-12-17.

### 6.11 Feedback opens over the city, and has its own page
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** **Feedback** sits beside About in the header, inside the menu below 1,280 px, and each record ends with "Something look off?", which attaches the record's id and day; the form shows that line and can remove it. The form opens over the city, and the same form is a page at `/feedback/` for About, the data explorer, the impact page, new tabs and browsers without JavaScript. It asks for a message, and optionally what kind it is and an email for a reply. It says how the message is used: only to improve Medianville and to reply, never published, stored by Netlify with the sender's IP address and browser type, checked for spam by Akismet.
- **How it's sent:** Netlify Forms, with a field hidden from people that catches bots. There is one copy of the form, in `feedback/index.html`, which Netlify reads when it deploys; `feedback/feedback.js` lifts it from there into the dialog, and nothing of it loads until someone opens it. A message that fails to send stays in the form.
- **Why:** People can say what looks wrong while they are looking at it, without losing their place or loading the day again, and nothing is added on top of the city, which is already full on a phone.
- **Considered:** Only a page of its own (simpler, but visitors leave the city to write); a button on the city itself. Sketches: project files feedback-form/.
- **Cost:** Netlify's older plans include 100 messages a month, so a flood of spam could cost money. Renaming a field hides older messages' values in Netlify's list.
- **Who:** Jason asked for it and chose this version from sketches, on a proposal. **When:** 2026-12-24.

### 6.12 Externalities have a page of their own
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** A page at `/externalities/`, **Externalities**, says how a day's transactions affect people and places that had no say in them. It lists 34 harms in five groups: pollution, using up what can't be replaced, relationships and community, health, and fair markets and power. Each says who carries it, what could build it back up, what the baseline day's records can show, and a source. A harm with no records is listed and says so. A second part counts who carries several at once: a tight budget, caring for someone, night or changing hours, no car, and a disability in a city not built around it. The page starts from the harm, not the transaction.
- **Where it opens from:** **Externalities** in the header, beside About and Feedback (in the menu below 1,280 px), and in the header of Data, About and the other pages. At first it was linked only inside About, and Jason couldn't find it.
- **The name:** It was first "What the day wears down", with "Costs" in the header. Jason found the phrase too vague, and "costs" too close to the transactions themselves. He chose "Externalities" over "Side effects" and "Who else is affected", with a plain explanation under the title. The items are called harms, and "cost" is kept for money.
- **How the counts are kept right:** `tools/externalities.py` counts the default run and writes the page. Each count's link opens the data explorer on exactly those rows, through a new kind of address (`#records?job=…&outcome=…`), and a test compares the two.
- **Why:** The project counts unpaid labor, but other harms of a day were in none of its views. Only a page can hold all of them, including the ones the simulator can't see.
- **Considered:** Projecting days into the future (dropped: not actionable); "Who carries it" in the city's own details, which shows one moment but never noise or lost habitat, and could follow. Sketches: project files externalities-wireframes/.
- **Cost:** Race isn't in the overlap count, though intersectionality is where the question comes from: race changes nothing in the simulator yet, so a chart would make real gaps look small. The page says so. Only sources Claude could open and check are on the page, some only as a summary or an abstract, so 14 of the 34 harms have none and say so. Jason chose to drop the 16 unchecked ones and keep them in [a reference file](../reference/medianville-externalities-sources.md).
- **Added Dec 26, after the rebuild:** pay that comes up short and theft from homes, once the days had records of them. The page began with 32 harms.
- **Who:** Jason set the direction, the groups' starting point and the request for wider reading, and chose the page from sketches; Claude proposed the last two groups and the wording. **When:** 2026-12-24.

### 6.13 Two families' day is a small page to share
- **Milestone:** [M9 Work, trust and community, and a city refined](09-work-trust-and-community/)
- **Decided:** A page at `/one-day/` sets two simulated families side by side on September 1, over pictures of the city. Each tap moves both to their next moment. Both have four people and an income near the median for families with children ($111,454). One pays its mortgage that evening, and the other can't. A shared link, `/one-day/?at=mortgages`, opens it at that moment, and the end leads to either family in the city. It has its own link preview and a six-page swipe post for LinkedIn.
- **The site's own preview:** `share.jpg` is now the city with one line of words, in place of a screenshot of the whole site ([5.24](#524-v9-is-named-street-by-street-season-by-season-people-and-their-odds-in-finer-detail-and-v8-is-frozen)), whose small text couldn't be read in a feed.
- **Why:** Jason wanted something more accessible than a video, that people could interact with from a public post. LinkedIn doesn't run other sites' code inside a post, so the interaction in the feed is the swipe, and the rest is one tap away on a page with no 3D and no day to download. Two families with about the same income show what one can't: what they had in checking that morning made the difference.
- **Considered:** Turning one neighborhood in 3D and tapping through the hours of one block, sketched beside following one household, which Jason picked. The page then followed the welcome card's family, a nurse and a hotel housekeeper with $190,205 a year, until Jason didn't see how those jobs could earn that much. A family with $70,350 came next. Jason then asked for one in the middle of the data, and for both a day that goes through and one that doesn't, side by side. The other layout sketched was two columns to scroll.
- **Cost:** The page is a fixed copy of 13 records. `one-day/families.json` names them and `tools/one_day.py` fills in every figure from the day, but a rebuild renumbers records and changes what families have, so the pair has to be chosen again then (`tools/one_day.py --find`). `tests/viewer/one-day.test.cjs` fails until it is. The pictures need `tools/capture_one_day.cjs` whenever the city's look changes, and a LinkedIn document can't be changed once it is posted.
- **Who:** Jason asked for it, picked following a household and then the split screen, asked for a median family and for the two side by side, and caught the income that didn't fit; Claude drew the options, recommended both picks, and found the families. **When:** 2026-12-30.

## 7. Polish pass (2026-11-22)

### 7.1 The viewer opens in Live
- **Milestone:** [M6 Refinements](06-refinements/)
- *Superseded 2026-12-27:* the day opens at 7:30 AM in real time, and Live is now 1× ([3.97](#397-the-day-opens-in-real-time-and-speeds-are-times-real-time)).
- **Decided:** Playback starts at Live: the simulated day plays at the visitor's own time of day, one minute a minute. 1, 5 and 20 min/s are still one tap away. A visit at night opens on a quiet, dark city, and that's accepted.
- **Who:** Jason.

### 7.2 "Medianville", with a subtitle that says what it is
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The header reads **Medianville** with the subtitle "One day of transactions in a simulated American city", replacing "Medianville in Motion". Because the subtitle says "simulated", the header drops its "Simulated city · no real people" chip. The chip stays in the intro overlay and on About.
- **Who:** Jason, choosing from proposals.

### 7.3 "Sample day", not "placeholder" and "the real one"
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** While the run downloads, the chip reads "Sample day · loading the full simulation". "The real one" suggested real data, and nothing on the page is real.
- **Who:** Jason, on a proposal.

### 7.4 The board turns while paused
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Turning, tilting and north-up ease into place even while playback is paused. Only the city's motion (records, vehicles, people) stops.
- **Who:** Jason.

### 7.5 The map sheet joins the viewer's look
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The Map keeps its topographic drawing (contours, cased roads, creek, symbols) but takes the viewer's design system: Figtree instead of Barlow Condensed, navy ink (`#0E1B2E`) instead of black, lighter paper (`#FBF9F4`), and the slate page behind the sheet instead of warm gray, with a thin border and soft shadow like the viewer's cards. The italic serif stays only for the creek's name, as on printed maps. Street names use an en space between words, since a plain space nearly vanishes at map sizes.
- **Decided:** The margin below the frame is laid out in clear columns: the legend on the left, the scale and north arrow on the right, and the title block under them. It starts a clear gap below the outer frame line, which used to run through the LEGEND heading.
- **Who:** Jason, on a proposal.

### 7.6 A compact header below 1,280 px
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Below 1,280 px, where Activity already becomes a drawer, the header keeps only the title and subtitle, **Activity** and a menu button. The menu holds the status chip, the day menu, focus blur, **Sound**, **Data** and **About**. The Miniature/Map switch and **Systems lens** sit over the city's top-left corner. On a phone the zoom and turn buttons stack down the right edge below them, so the lens button keeps its full name: a bare "Lens" was unclear. On an iPhone the city gets about 630 px of height instead of about 340.
- **Decided:** At 1,280 px and wider, the header stays on one row: the subtitle sits under the title, the day menu moves to the footer beside the clock, and **Sound** shows only its icon below 1,440 px.
- **Decided:** The page sizes to the visible screen (`100dvh`) and keeps clear of the iPhone's home indicator and notch. On a phone the speed buttons read Live, 1, 5 and 20 min/s, so the clock, play button and speeds share one row.
- **Who:** Jason, choosing from proposals (option A).
- *Partly superseded 2026-11-23:* the status chip and the day menu are one control now, in the header at every width (see 7.8).
- *Partly superseded 2026-11-23:* **Sound** has left the header and the menu for the city's corner (see 7.11).

### 7.7 A Key button where the legend strip doesn't fit
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Below 760 px wide or 620 px tall, where the record legend strip along the bottom of the city is hidden, a **Key** button sits in its place at the bottom-left. It opens the same legend as a small two-column card above the button (with "Recent failure at a place" across both columns in the Miniature), and closes it again. It starts closed, and the choice is remembered in the browser (`medianville-key-v1`). The legend is now a labeled group ("Key") for screen readers rather than hidden from them.
- **Why:** On a phone nothing on screen said what the colors, line patterns, end marks and flags meant; the filter chips that double as a key are inside the Activity drawer. Found in a design critique on 2026-11-23.
- **Considered:** Putting the key in the header menu, which is easy to miss, and opening it by default on a phone, which covers the city on a first visit, and in landscape takes about half its height.
- **Who:** Jason, on a proposal. **When:** 2026-11-23.

### 7.8 The day and its size in one control
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** The status chip ("202,402 records · March 3, 2027") and the day menu become one control: the day on top ("Wed, Mar 3, 2027 · baseline"), its record count under it ("202,402 records in the day"), a calendar icon and a chevron. The native select lies invisibly over the whole box, so a click anywhere opens the list of days and keyboards and screen readers get a real select (the count is its description). While the run downloads it reads "Sample day" over "Loading the full simulation 42%". It sits in the header beside the title at 1,280 px and wider, and first in the menu below that; the footer keeps the clock, play, speeds and timeline. The tile above the Activity feed now reads "Records so far", so the two counts don't seem to disagree.
- **Why:** The chip looked like a control and wasn't one, while the menu that changed the day sat at the other end of the page. The day, its size and the way to change it belong together.
- **Who:** Jason, on a design critique. **When:** 2026-11-23.

### 7.9 Data and About read as links
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** In the header, **Data** and **About** lose their outlines: text links with their icons, underlined on hover, set apart from the view switch, **Systems lens** and **Sound** by a thin rule. In the menu below 1,280 px they are rows under a rule, each ending in a chevron. **About** still opens the project intro over the city.
- **Why:** They take you somewhere (the data explorer, the project intro) rather than change the view, and outlined like **Sound** they read as the same kind of control.
- **Who:** Jason, on a proposal. **When:** 2026-11-23.

### 7.10 Smaller fixes from the design critique
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** Category names keep their acronyms and compounds: "ATM withdrawal", "Grocery SNAP purchase", "Over-the-counter medicine", "Medicare Part B premium" (the same acronyms as the data explorer, plus 23 hyphenated or capitalized compounds from the run's 383 categories). A feed row's time moves under its amount, place names may wrap to a second line, and a failure's second line no longer repeats the word in its badge. The Map's "Power & Water" label moves above its building, clear of "Water Tank", and "ROUTE 9" moves off the building it crossed. Spoken labels lose a doubled full stop after "a.m." and "p.m.", the failure count gets its thousands comma, and the city's label is refreshed as soon as the full day loads rather than a minute later. On touch screens every control is at least 44 px on its shorter side; inline links in the credit line keep text spacing.
- **Who:** Jason, on a design critique. **When:** 2026-11-23.

### 7.11 Sound on the city
- **Milestone:** [M6 Refinements](06-refinements/)
- **Decided:** **Sound** moves out of the header (and out of the menu below 1,280 px) onto the city's bottom-right corner at every width: icon and label on wider screens, just the speaker icon below 760 px (its accessible name still says whether sound is on). Its panel opens upward from the button and is never taller than the city, scrolling inside in a short landscape window. Keys pressed inside it, such as arrows on a volume slider, stay out of the city's own keys, and pointer presses and the scroll wheel there no longer pan or zoom the map. **S** still toggles it.
- **Why:** Sound is the city's, a background that follows the hour and a pluck for each record, so it belongs with the city, across from the key. The header keeps only what applies to the whole page: the title, the day, the view, the lens, and the links to the data and the project.
- **Decided:** A second after sound is turned on, the panel checks that the browser's audio clock has moved. If it hasn't (the browser reports the audio as running but has no output, as in an embedded browser, or keeps it suspended), a note in the panel says the browser isn't playing audio and that another browser should work, and screen readers hear it. A hidden tab, which stops the clock on purpose, isn't checked.
- **Who:** Jason, with the proposal's details. **When:** 2026-11-23.

## 8. Agents (2026-11-24)

### 8.1 Agents bring their own compute
- **Milestone:** [M7 Open to agents](07-open-to-agents/)
- **Decided:** The site carries small, labeled files an agent can read: `llms.txt`, Markdown pages in `agents/` and `llms-full.txt`. The bulk files are pointed to on GitHub (`raw.githubusercontent.com` for the day zips, the Release for the month), where an agent that can run code downloads them and does its own analysis. No server of ours runs a query.
- **Why:** Medianville is a side project on Netlify's free plan. A query service would cost money and upkeep, and agent downloads from GitHub don't use Netlify's bandwidth.
- **Considered:** A hosted MCP server or API that answers questions about the data.
- **Cost:** An agent that can't run code can answer only what the summaries, the data dictionary and the district pages cover.
- **Who:** Jason, on a proposal. **When:** 2026-11-24.

### 8.2 Provenance once per session
- **Milestone:** [M7 Open to agents](07-open-to-agents/)
- **Decided:** The full note lives in `llms.txt`: the data is synthetic, grounded in real research, and Jason James's project; the systems lens's circumstances are composites; no what-if is modeled yet; and how to cite it. Every other agent file starts with a one-line header that points back to it, and `llms.txt` asks agents to say the note once, at the start of a session. The Copy for AI text carries the same line.
- **Why:** An agent can land on any file, so each one needs the pointer. Repeating the whole note in every answer is noise.
- **Considered:** Requiring the note in every answer.
- **Who:** Jason. **When:** 2026-11-24.

### 8.3 A readable layer before any protocol
- **Milestone:** [M7 Open to agents](07-open-to-agents/)
- **Decided:** Markdown at stable URLs comes first, written by `tools/build_agent_pages.py` from the repo's own files and committed, with a test that fails when a page is stale. Hugging Face, Parquet, a local MCP server and "Open in" links come later in M7, all built on it.
- **Who:** Jason, on a proposal. **When:** 2026-11-24.

### 8.4 Licenses
- **Milestone:** [M7 Open to agents](07-open-to-agents/)
- **Decided:** The code stays under the Mozilla Public License 2.0, the repository's license. The generated data, `blocks.json`, the hand-written records, the agent pages, the documents and the images are under CC BY 4.0 (`LICENSE-DATA`), with a `CITATION.cff`. `evidence/` is under neither, as third-party material; the public datasets in `sources/` keep their publishers' terms.
- **Considered:** CC BY-SA, CC BY-NC and CC0 for the data, and MIT for the code.
- **Cost:** No license can require the synthetic label; the provenance note asks for it instead.
- **Who:** Jason, on a proposal. **When:** 2026-11-24.

### 8.5 Bulk downloads on GitHub, crawlers kept off the zips
- **Milestone:** [M7 Open to agents](07-open-to-agents/)
- **Decided:** The agent files link the day zips on GitHub, not on the site. `robots.txt` lets every crawler and AI agent read the site except `/*.zip`. `_headers` caches `data/` for a day, not forever, because zips have been replaced under the same name before.
- **Why:** Every human visit already loads a 12–19 MB day from Netlify; agents and crawlers shouldn't add to it.
- **Who:** Jason, on a proposal. **When:** 2026-11-24.
