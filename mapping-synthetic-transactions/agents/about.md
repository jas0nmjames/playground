> Synthetic data from Medianville, a project by Jason James. Read https://medianville.jasonjames.works/llms.txt first.

The About page of https://medianville.jasonjames.works/about/ as plain Markdown, written from about/index.html by tools/build_agent_pages.py. Links into the repository point at its main branch.

# One day in Medianville

Medianville is a model of an ordinary day in an ordinary American city, made so that the jobs people do, and the systems around them, can be seen together.

## What this is

Medianville is a simulated American city of about 100,000 people, built to match the country as a whole. The site opens on one day there, Wednesday, March 3, 2027: about 200,000 transactions. Paychecks, bus fares, autopays, declined cards, hours of unpaid caregiving. A menu in the header opens 18 other days that together stand for the year (Saturdays and Sundays, paydays, holidays, a storm, a heat wave), and the first version of the day.

Each one is a *job to be done*: something a person was trying to get done. A record can be a purchase or a bill, but it can also be a form, a wait, a wasted trip or an hour spent caring for a parent. Each says what the job was, who paid, who else paid, what it cost in time and effort, and whether it worked.

Seen together, the jobs show how they collide (a bill that drafts at 2 a.m. declines a card at 5 p.m.) and the systems underneath that decide who they work for. The goal is to find small, practical fixes for daily life at the margins.

## The city

**One city, A5, in every view.** The Map, the Miniature, Full scale, the systems lens and Data describe the same valley city, drawn from plan-v2: the same places, the same names, the six districts in their cells with the Ash River, the creeks, the rail, the interstate, the spur and the Parkway between them.

**Two cities: Miniature and Full scale.** The switch (or M) moves between two cities over the same day. The **Miniature** opens first: the A5 valley city on a 24 × 18 board, where one home stands for about 150 households and one place for about 20 organizations, so the whole day fits on one board. Each district is in its own era’s buildings (rowhouses and towers Downtown, ranches in the inner suburbs, builder plans in the outer suburbs, mill cottages in Ashford Mills, farm-town houses in Dunmore, farmsteads in the open country), and what each building stands for is printed on the board. The out-of-town places sit on the collar at the State Road, and a grid of A to X across and 1 to 18 down runs along the edge. Tilt-shift is on by default. A Flows button draws ribbons between the districts for the day so far, by records, money or failures. Turn, tilt and zoom it; trees sway in the wind, and clouds cast slow shadows by day. **Full scale** puts every household in its own home and every organization at its own address, across the whole county: the six districts, the Ash River, the interstate, the farms. It downloads only when you first switch to it. The clock, the day, the speed, the filters and whatever is open come with you, and the other city aims at the same part of town: choose a household in Full scale and the Miniature rings the home that stands for it ("This home stands for 150 households, including H00002"). Sound is off until you turn it on.

**Names on the Miniature.** Districts, communities and landmarks are named on chips pinned to the board by thin stems. The chips scale with the board, from 6 to 40 px, and the lower-ranked names give way where they would overlap ([3.57](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#357-miniature-labels-scale-with-the-board-clamped-640-px-lower-ranks-give-way), [3.58](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#358-miniature-labels-pinned-chips)).

**People and cars are real trips.** Every walker, car and paratransit van is a record with a travel mode, routed along the plan’s streets, and no other car or van moves: there is no filler traffic in either city. Tap one to open its record; it shows the person’s age, and strollers, canes and wheelchairs appear only where the data calls for them. In Full scale on Balanced and High the camera follows the one you tap for a few seconds, and walking legs are drawn ([3.37](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#337-movers-are-records-in-motion-in-both-cities)). The one exception is Full scale’s **background crowd** on Balanced and High: people on the sidewalks who are not records, there so the streets don’t read as empty, as many as a district and hour suggest (a look, not data). Record walkers carry a small diamond in their record’s colour, a tap on a crowd figure says what it is, and View settings turns the crowd off ([3.68](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour)).

**Full scale’s light and detail.** The sky follows the camera and lights the city with the sun: sky and hemisphere light, exposure and a grade on every quality level, the same look as the era kits lab, and cameras that keep the sun behind or beside you ([3.46](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#346-full-scale-takes-the-era-kits-labs-light), [3.47](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#347-cameras-keep-the-sun-behind-or-beside-them)). On Balanced and High, yard trees are the lab’s lobed trees ([3.48](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#348-full-scales-yard-trees-are-the-labs-lobed-trees-on-balanced-and-high)), shops and places carry lettered signs, streets have name blades, cars come in seven kinds, parking lots are about half full, windows have sills and muntins, porches have their own forms, and wires run between the poles ([3.36](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires)). About half of Fox Hollow’s houses show owner changes (porches, sheds, fences, solar panels, new door colors) ([3.31](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#331-full-scale-the-sky-follows-the-camera-districts-frame-inside-the-detail-range-the-miniature-fades-out), [3.32](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#332-fox-hollow-owner-changes-and-grown-trees-on-balanced-and-high)). Era kit detail on Balanced and High: Downtown’s fronts, storefronts, street trees and warmer night windows; Open country’s farmsteads, barns and fence lines; Fox Hollow’s fronts and garage doors; Ashford Mills’ porches, owner colours and roof wear; Dunmore’s porches, garages and gardens; Larkin Avenue’s dormers, fences and back yards; street light pools at dusk ([3.60 to 3.66](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)).

**Moving around Full scale.** Drag (or swipe two fingers on a trackpad) to pan, scroll a mouse wheel or pinch to zoom, and turn and tilt with the right mouse button, with Shift held or with two fingers, as in the Miniature. Zoom past 40 m for street level; Back up (or B) lifts you out. The district tabs along the top (a chip on smaller screens, or keys 1 to 6) fly to and frame Downtown, the Inner suburbs, the Outer suburbs, the Satellite city, the Rural town or Open country. Tap a building for its details: today’s records there by kind, failures and why, a histogram by hour, where its visitors came from, and a line of history from the systems lens. View settings (bottom right) set the quality (Light, Balanced or High) and tilt-shift. Full scale opens on High. If the frame rate stays low it steps down a level and says so, for that visit only; only a choice you make in View settings is remembered, and a phone that crashed on its last visit opens on Light and says so ([3.59](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#359-full-scale-opens-on-high-automatic-drops-arent-remembered)).

**The map.** Each city has one map control in the same corner: in Full scale, a live minimap with your view as an orange box (a plain folded-map icon button on phones); in the Miniature, the same icon button. Both open the same full map sheet, drawn from the city plan as a printed sheet, with every record in flight at its real addresses, failure markers, the key, street names as you zoom in, the county line and "Distances not to scale". The day keeps playing while it’s open. Tap a place for Fly here; Esc or Back returns you to where you were. Without WebGL, the map sheet is the page.

[Try it: Miniature →](https://medianville.jasonjames.works/?intro=0) · [Try it: Full scale →](https://medianville.jasonjames.works/?intro=0#view=full) · [Try it: the map →](https://medianville.jasonjames.works/?intro=0#view=map)

**Playback speed.** Live, or 1, 5 or 20 minutes a second.

[Try it →](https://medianville.jasonjames.works/?intro=0)

**Change the day.** The baseline Wednesday plus 18 other typed days of 2027, including a winter storm, a heat wave, tax refunds and Social Security Wednesdays.

[Try it: winter storm →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-01-19)

**Records and households.** Open a record to see who paid whom, how, whether it worked and the job someone was trying to get done, then see the household’s whole day.

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#record=R0093156)

## Data explorer

Records, households, people, organizations and a summary, with filters, search, group-by and CSV download. *Didn’t work* counts what the run’s summary calls a failure, 6,840 on the baseline day: the 5,677 failed attempts (the Kind of record filter’s *Failed attempt*) plus 1,163 records of other kinds that ended declined, abandoned, failed or rescheduled. The Activity panel’s Failures in the city count the same 6,840.

[Try it →](https://medianville.jasonjames.works/explorer/)

## Systems lens

The lens builds on "societal context", which Donald Martin Jr. advocates for: people, places and problems are shaped by shifting social, cultural, historical, political, economic and environmental conditions. It maps one block per district, in six layers: today, economic, political, built and natural, social and cultural, historical. The circumstances are composites of documented US patterns, and the loops are hypotheses, not findings.

**What helped, and where the selected record sits.** A switch in the lens shows what hurt a place, what helped it, or both: each block lists housing vouchers, help between households and other things that absorbed a friction beside the ones that caused it ([4.10](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#410-what-helped-behind-a-switch-in-the-lens-dec-16-2026)). On a phone the lens is a full-height stack with a bottom sheet ([4.12](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#412-on-phones-the-lens-is-a-full-height-stack-with-a-bottom-sheet-dec-16-2026)). In the Miniature, the selected record’s or household’s block is outlined on the board, or its district’s cells when the record is off the blocks, and the Open in systems lens button shows the counts per layer ([4.11](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#411-lens-blocks-on-the-miniature-an-outline-for-the-selected-record-the-board-as-the-lenss-today-plate-dec-16-2026)).

[Try it →](https://medianville.jasonjames.works/#lens=larkin/district)

## Where it came from

It began with a question Jason asked: which American city or town best matches the country’s mix of wealth, race, class, industry and gender? The published rankings each pick a different winner, and the places that score well tend to leave out rural and small-town life, where many of the hardest daily jobs are.

So the city is synthetic, weighted to the whole country.

The framing is Jason’s: every transaction is a job to be done, including the unpaid ones and the ones that fail.

There is a banking reason too. Transactions are the material product design works on, and Jason designs banking products. Looking across a city’s day of transactions is a way to see what people are trying to get done: the bill that drafts before the paycheck lands, the card that declines at the pharmacy, the errand that eats an afternoon.

The systems lens comes from Donald Martin Jr.’s idea of societal context: the social, cultural, historical, political, economic and environmental circumstances that surround and shape people, places and problems. Jason heard him speak at blackcomputeHER.org’s 2025 AI Summit, [Reimagining AI in Our Own Image](https://blackcomputeher.org/ai-summit/).

The name nods to Robert and Helen Lynd’s *Middletown* (1929), the study of Muncie, Indiana that started a long line of “typical town” research. Unlike their Muncie, Medianville’s typicality comes from weighting, not from leaving groups out.

The city was called Halvern until November 20, 2026. The first run as it shipped and the archived versions keep that name.

## How it was made

**Simulate, don’t write.** No one, human or model, can write 200,000 consistent records by hand: money wouldn’t reconcile, and people would be in two places at once. So code does it.

- People, households, employers and bills are generated from a seed. The same seed and options reproduce the files byte for byte.
- The day is settled minute by minute against each household’s money. Every action goes into one queue in time order, so a bill at 2 a.m. can decline a card at 5 p.m.
- The first run was calibrated to published anchors and checked: money reconciles for every household, nobody exceeds 24 hours in a day, and every paycheck has its withholding.
- Then 500 records were read and written by hand as a believability test. Reading them caught what the numeric checks passed, such as union dues paid to a charity and a 91-year-old schoolteacher.
- The second version (v2) keeps the same people and sets its rates from real evidence: first a pass of real accounts read beside the first day, then 42 downloaded public datasets. Only strong evidence is allowed to move a rate, and the rates are checked against their targets across the year.
- v2 runs 18 typed days that stand for 2027 (weekends, paydays, benefit days, holidays, tax season, a winter storm, a heat wave) beside the same Wednesday. Before it was frozen, two readers read 200 of its records, and 300 more of the baseline day were written by hand.
- The city’s map is drawn after the simulation, not before it. One step lays out the streets and buildings; another gives every household and organization a place in them, from facts that are the same on every day, so an address never changes between days and no random numbers are drawn. Every view draws it: Full scale and the map sheet as it is, and the Miniature on a 24 × 18 board with one building for each representative.

**Sketch before rendering.** Questions about layout and interaction are worked out first as quick wireframes in the conversation with Claude, a few options side by side. Only the direction Jason chooses is built as a full 3D lab or in the viewer. Wireframes cost a small fraction of the model time a rendered lab does; full renders are kept for how things look.

The city on this site opens on v2’s Wednesday. The day menu holds the 18 other days and the first version of the Wednesday, for comparison. A whole month, March 2027, carried day to day so unpaid bills, shutoffs and loan rollovers chain across days, is a separate download the site doesn’t load.

The longer account is in [how the first day was built](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/01-one-day/medianville-build-approach.md), the [first run record](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/01-one-day/medianville-2027-03-03-run-record.md), the [data update plan](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/03-grounding-in-evidence/medianville-data-update-plan.md) and the [v2 run record](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/05-more-time/medianville-v2-run-record.md).

## Data sources

The research came in four rounds. Real evidence enters Medianville only as numbers: rates, shares and calendars. No real person’s words or record appear in a record.

### 1. Calibration anchors (the first run)

The first run was calibrated to these:

- [American Community Survey](https://www.census.gov/programs-surveys/acs) (Census Bureau): national shares of household types, income, tenure, language and more
- [Current Employment Statistics](https://www.bls.gov/ces/) (BLS): the industry mix of jobs
- [Diary of Consumer Payment Choice](https://www.atlantafed.org/research-and-data/surveys/survey-and-diary-of-consumer-payment-choice) (Federal Reserve): about 43 payments per adult a month, 14% of them in cash
- [Survey of Household Economics and Decisionmaking](https://www.federalreserve.gov/consumerscommunities/shed.htm) (Federal Reserve): 63% of adults could cover a $400 emergency
- [United For ALICE](https://www.unitedforalice.org/): about 4 in 10 households below the ALICE threshold
- [Consumer Expenditure Survey](https://www.bls.gov/cex/) (BLS): the order of spending, housing first, then transportation, then food
- 2027 program figures from [Social Security](https://www.ssa.gov/cola/), [SNAP](https://www.fns.usda.gov/snap) and [Medicare](https://www.medicare.gov/basics/costs/medicare-costs)

The thinking behind the city is in the white paper, [Seeing the Margins](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/00-the-idea/seeing-the-margins.md), and the [city design](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/00-the-idea/synthetic-mid-america-city-design-v0.1.md).

### 2. Real accounts beside the first day

Next, 69 sources were read beside the first day’s records: government reports and data, surveys, investigative and local journalism, and advocacy, industry and think-tank positions from left and right. They gave 76 findings on fees, high-cost loans, shutoffs, benefit paperwork, buses, schedules, caregiving, home care and distance to care. The [evidence report](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/evidence/report.md) scores the first day against them and lists what it was missing, which became v2’s new jobs and the district circumstances in the systems lens. The [evidence folder](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions/evidence) holds every source, finding and quote. The quotes stay there: none is given to a Medianville resident.

### 3. Downloaded datasets that set v2’s rates

Then 42 public datasets were downloaded, each logged in the [sources manifest](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sources/manifest.csv) with its publisher, vintage, files, checksums and terms:

**Time and care**

- [American Time Use Survey](https://www.bls.gov/tus/) (BLS): annual tables, the eldercare release and the 2003–2025 microdata, for caregiving hours and when in the day errands, care and shopping happen
- [National Database of Childcare Prices](https://www.dol.gov/agencies/wb/topics/featured-childcare) (Department of Labor): weekly child care prices
- [National Compensation Survey: Employee Benefits](https://www.bls.gov/ebs/) (BLS): paid sick leave by wage level

**Money and payments**

- [Survey and Diary of Consumer Payment Choice](https://www.atlantafed.org/research-and-data/surveys/survey-and-diary-of-consumer-payment-choice) (Federal Reserve Bank of Atlanta), 2025: cash use by income, age and rural areas
- [Survey of Household Economics and Decisionmaking](https://www.federalreserve.gov/consumerscommunities/shed_data.htm) (Federal Reserve), 2025 microdata: bills unpaid and care skipped, on the same households
- [Survey of Consumer Finances](https://www.federalreserve.gov/econres/scfindex.htm) (Federal Reserve), 2025: balances, debts and assets
- [National Survey of Unbanked and Underbanked Households](https://www.fdic.gov/household-survey) (FDIC), 2023
- [Consumer Expenditure Survey microdata](https://www.bls.gov/cex/pumd.htm) (BLS), 2025: what households buy, how often and for how much
- [Bank call reports](https://cdr.ffiec.gov/public/PWS/DownloadBulkData.aspx) (FFIEC): overdraft and NSF revenue
- [Household Debt and Credit Report](https://www.newyorkfed.org/microeconomics/hhdc) (Federal Reserve Bank of New York): delinquency by loan type

**High-cost credit and fraud**

- [Payday lending annual report](https://dfpi.ca.gov/publications/payday-lenders-publications) (California DFPI), 2025
- [Credit Access Business reports](https://occc.texas.gov) (Texas OCCC), 2025: payday and title loans, refinances and repossessions
- [Data Point: Payday Lending](https://www.consumerfinance.gov/data-research/research-reports/cfpb-data-points-payday-lending/) (CFPB): loan sequences and rollovers
- [Title Pledge Report](https://www.tn.gov/tdfi.html) (Tennessee TDFI), 2026
- [Consumer Sentinel Network Data Book](https://www.ftc.gov/data) (FTC), 2024, and the [Elder Fraud Report](https://www.ic3.gov/AnnualReport/Reports) (FBI IC3): how large losses run

**Housing and utilities**

- [American Housing Survey](https://www.census.gov/programs-surveys/ahs/data.html) (Census Bureau and HUD), 2023: owners’ housing costs by income
- [Residential Energy Consumption Survey](https://www.eia.gov/consumption/residential/) (EIA), 2024: disconnect notices
- [Utility disconnections](https://utilitydisconnections.org/): EIA’s 2024 utility-level data and report, with the Energy Justice Lab’s documentation
- [Eviction Tracking System](https://evictionlab.org/eviction-tracking/) (Eviction Lab, Princeton)

**Benefits, taxes and the calendar**

- [Schedule of Social Security Benefit Payments 2027](https://www.ssa.gov/pubs/EN-05-10031-2027.pdf) (SSA) and [federal holidays 2027](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/) (OPM)
- SNAP issuance schedules from eight state agencies, and [SNAP Quality Control data](https://snapqcdata.net/) (USDA FNS), FY2024
- [Medicaid renewal and work-reporting data](https://data.medicaid.gov/) (CMS and Georgia Pathways)
- [Refund timing](https://www.irs.gov/refunds) and [Statistics of Income](https://www.irs.gov/statistics/soi-tax-stats-individual-statistical-tables-by-size-of-adjusted-gross-income) (IRS): when EITC refunds land and who uses a paid preparer

**Work, places and getting around**

- [Occupational Employment and Wage Statistics](https://www.bls.gov/oes/tables.htm) (BLS), May 2025
- [County Business Patterns](https://www.census.gov/programs-surveys/cbp/data/datasets.html) (Census Bureau), 2023: how many of each kind of business
- [National Agricultural Workers Survey](https://www.dol.gov/agencies/eta/national-agricultural-workers-survey/data) and [H-2A disclosure data](https://www.dol.gov/agencies/eta/foreign-labor/performance) (Department of Labor): farmworkers and guest workers
- [National Transit Database](https://www.transit.dot.gov/ntd/ntd-data) (FTA), [Food Access Research Atlas](https://www.ers.usda.gov/data-products/food-access-research-atlas/) and [Rural-Urban Continuum Codes](https://www.ers.usda.gov/data-products/rural-urban-continuum-codes/) (USDA ERS)

**Health, life events and weather**

- [Medical Expenditure Panel Survey](https://meps.ahrq.gov/mepsweb/data_stats/download_data_files.jsp) (AHRQ), 2024, and [dialysis facilities](https://data.cms.gov/provider-data/topics/dialysis-facilities) (CMS)
- [Births, deaths, marriages and divorces](https://www.cdc.gov/nchs/nvss/marriage-divorce.htm) (CDC NCHS) and [migration data](https://www.irs.gov/statistics/soi-tax-stats-migration-data) (IRS)
- [Storm Events Database](https://www.ncei.noaa.gov/stormevents/ftp.jsp) and [GHCN-Daily](https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily) for Atlanta’s airport (NOAA): how often storm and heat days come

v2 is checked against them across the [typed-day year](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/evidence/results/v2_phase5_typed_days_2027/evidence_checks.md) and the [March month](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/evidence/results/v2_month_2027-03/evidence_checks.md).

### 4. History behind the systems lens

Each district’s historical and built circumstances name their own sources: the Housing Act of 1949 and the Federal-Aid Highway Act of 1956; the University of Richmond’s [Mapping Inequality](https://dsl.richmond.edu/panorama/redlining/) and [Renewing Inequality](https://dsl.richmond.edu/panorama/renewal/); the EPA on heat islands and brownfields; BLS manufacturing employment; the American Housing Survey and American Community Survey; the USDA Census of Agriculture and farm real estate values; American Farmland Trust; the NCES Digest of Education Statistics; and the UNC Sheps Center’s rural hospital closures. The [design record](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/04-the-refined-city/medianville-systems-lens.md) lists the figures that were checked and reworded.

Households in both versions are built by rule to match national shares. They aren’t drawn from Census microdata.

## What’s real and what isn’t

- **Real:** national rates and program rules, and federal program names such as the IRS, Medicare and SNAP.
- **Invented:** every person, household, business, local agency, church and street.
- **Composite:** the systems lens blocks.

Main limits:

- Help between households is in v2: four kinds of unpaid help (caregiving visits, help to another household, neighbor help, volunteering), counted in hours, with a replacement value labelled as an estimate ([design](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/reference/medianville-help-jobs-design.md)). Money from family and friends after a shortfall is not.
- The [source bias audit](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/reference/medianville-equity-audit.md) lists whom the sources miss: no finding covers Native people, nativity and language are thin, and some group cuts are used only as overall rates ([table](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sources/bias_audit.csv)).
- Households are built by rule to match national shares, not drawn from Census microdata.
- Wages run about 14% high on purpose, to make up for households smaller than real ones. Compare households, not occupations.
- Race and ethnicity are drawn from each district’s mix and change nothing else, so there are no racial gaps within a district. Real ones are wider: in 2023, 1.9% of white households had no bank account, against 10.6% of Black and 9.5% of Hispanic households ([FDIC](https://fdic.gov/household-survey/2023-fdic-national-survey-unbanked-and-underbanked-households-report)). Compare incomes and districts, not groups. A later run will let these gaps reach households through bank access, savings and home ownership.
- Each typed day is simulated on its own; only the March month carries bills and loans forward.
- Positions in the animated city are approximate: one home stands for about 150 households.
- Travel miles come from the simulator’s district table, not from the city plan’s map, so a trip’s drawn route can differ from its miles.
- Car movement is rough in places: cars turn without easing, some start at the curb or fade in, and they can bunch up.
- On a phone, Full scale on High is over the detail cache cap at its default view; the crash guard is unchanged.

### From the close reading

v2 keeps the first run’s people so the two can be compared, and some of those households don’t hold up. The [close reading](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/05-more-time/medianville-v2-close-reading.md) lists them:

- Some SSI goes to people whose income or spouse rules it out, and coverage doesn’t always follow eligibility.
- Every renter with no income pays the same rent, and some refundable credits reach households earning well over the limit.
- A few jobs are paired with unrelated employers, and a few trips run 60 to 80 miles.
- Overdraft fees fall on fewer accounts than in life.
- Some 2027 figures, such as the Medicare Part B premium, are projections.

## What Medianville can’t see yet

Some of what shapes a day isn’t in the model. Naming it keeps the picture honest.

- **Money between households.** Unpaid help is in v2 (caregiving visits, help to another household, neighbor help and volunteering, counted in hours), but money from family and friends after a shortfall isn’t, and neither is a grandparent covering a sick child’s day.
- **Costs to the planet.** Emissions, heat, flood and the air beside highways aren’t counted, so the systems lens’s heat, flood and air notes can’t be checked against the records. A storm day changes what households do, but nothing measures what it costs the place.
- **Wealth.** The model follows money moving through a day, not what a household has built or owes over years: savings, home equity, inheritance.
- **History as an input.** History lives in the systems lens, written by hand. It doesn’t feed the simulator, so the model doesn’t work out a street’s present from its past.
- **Time beyond one day.** Each typed day stands alone and only the March month carries anything forward. A week, a year or a childhood doesn’t add up here.
- **People in no dataset.** The rates come from public datasets, and people those datasets miss or count badly are missed here too.
- **Meaning and relationships.** A record says what someone did and what it cost, not why it mattered or who they were with.
- **Real places.** Every street, business and agency is invented, so Medianville can’t say what a real town needs. For that, ask the people who live there.

## What’s next

The latest passes made Full scale as rich as the era kits lab in every district, with street lights at dusk, a street-level camera and a background crowd on the sidewalks; added the lens’s “what helped” switch, a phone layout for the lens and the selected record’s block outlined on the Miniature; rebuilt the 19 days with help between households; and audited the sources for whom they miss. Car movement is the known issue: cars don’t turn at corners but jump to the next road, they appear and vanish at the ends of their trips, and they can bunch up. That comes next.

Medianville is finished for now. This is what Jason would like to do with it next, in no particular order:

- Car movement, next: turns at corners, cars that start at the kerb or fade in, and spacing between them, in both cities.
- A truer city plan, next: a 1965–90 growth era between the inner and outer suburbs, and inner suburbs that fit their ground.
- The systems lens’s Today plate made of the Miniature’s tiles, with a locator on the board.
- A triple bottom line overlay: people, planet, profit.
- Money between households, and the swaps (a relative’s ride, a grandparent’s day) that change existing records, in the next simulator run.
- Evals of how realistic the records are.
- Clean-up: a sweep of all older text for British spellings, so it is American English throughout.

## Who made it

**Jason James**

The idea and where it came from, the jobs-to-be-done framing, the systems lens, and every design decision: the visual direction, the views, the sound and the structure.

**Claude (Anthropic’s AI model)**

Researched the anchors and the real evidence, logged the downloaded datasets, wrote both simulators and generated the days (Claude Fable 5.2 for the first run, Claude Opus 5.5 for v2), hand-wrote the 800 detailed records (500 in the first run, 300 in v2), and built the viewers, the systems lens and the explorer, working in Claude and Claude Code under Jason’s direction.

Every design decision, and why, is in the [decision log](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md).

What making it drew on, from energy and water to the people who labeled the data and the open work it rests on, is on [Environmental and societal impact](https://medianville.jasonjames.works/impact/).

## Links

- [For agents and LLMs](https://medianville.jasonjames.works/llms.txt) · what to read first, the data dictionary, every day’s summary and the downloads, as plain text
- [The repository](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions) · code, data and documents
- [README](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/README.md) · the views, how they work, and what Claude did
- [Decision log](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md)
- [First run record](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/01-one-day/medianville-2027-03-03-run-record.md) · the first day’s calibration and checks
- [v2 run record](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/05-more-time/medianville-v2-run-record.md) · the 19 published days, their weights and checks
- [Data update plan](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/03-grounding-in-evidence/medianville-data-update-plan.md) · how the evidence moved each rate
- [Evidence report](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/evidence/report.md) and [sources manifest](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sources/manifest.csv) · the real accounts and the downloaded datasets
- [Close reading](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/05-more-time/medianville-v2-close-reading.md) · two readers on 200 records before v2 was frozen, and what was fixed
- [How the first day was built](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/01-one-day/medianville-build-approach.md)
- Earlier versions are kept in the [archive](https://medianville.jasonjames.works/archive/), and how the project was made is in [the story](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions/story).

Built by [Jason James](https://jasonjames.works) with [Claude](https://claude.ai) · [The city](https://medianville.jasonjames.works/) · [Data](https://medianville.jasonjames.works/explorer/) · [Impact](https://medianville.jasonjames.works/impact/) · [For agents](https://medianville.jasonjames.works/llms.txt)

Privacy-friendly analytics by [Plausible](https://plausible.io/)
