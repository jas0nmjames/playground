> Synthetic data from Medianville, a project by Jason James. Read https://medianville.jasonjames.works/llms.txt first.

Part 2 of the About page (https://medianville.jasonjames.works/about/) as plain Markdown; part 1 is https://medianville.jasonjames.works/agents/about.md.

Part 2 of 2, split to keep each page under about 8,000 tokens: https://medianville.jasonjames.works/agents/about.md, https://medianville.jasonjames.works/agents/about/part-2.md

## Systems lens

The lens builds on "societal context", which Donald Martin Jr. advocates for: people, places and problems are shaped by shifting social, cultural, historical, political, economic and environmental conditions. It maps one block per district, in six layers: today, economic, political, built and natural, social and cultural, historical. The circumstances are composites of documented US patterns, and the loops are hypotheses, not findings.

### How the lens works with the city

**What helped, and where the selected record sits.** A switch in the lens shows what hurt a place, what helped it, or both: each block lists housing vouchers, help between households and other things that absorbed a friction beside the ones that caused it ([4.10](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#410-what-helped-behind-a-switch-in-the-lens-dec-16-2026)). On a phone the lens is a full-height stack with a bottom sheet ([4.12](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#412-on-phones-the-lens-is-a-full-height-stack-with-a-bottom-sheet-dec-16-2026)). On a laptop its layers and loops sit in a drawer behind a Layers button, which leaves the drawing more room ([4.13](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#413-on-laptops-the-lenss-tools-ride-in-a-drawer-dec-23-2026)). A tablet gets the first when it is upright and the second on its side ([4.18](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#418-between-a-phone-and-a-laptop-the-lens-fits-the-windows-shape)). In the Miniature, the selected record’s or household’s block is outlined on the board, or its district’s cells when the record is off the blocks, and the Open in systems lens button shows the counts per layer ([4.11](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#411-lens-blocks-on-the-miniature-an-outline-for-the-selected-record-the-board-as-the-lenss-today-plate-dec-16-2026)).

**Beside the city, in Full scale.** Select a transaction or a household on a mapped block and the block’s homes are tinted inside an outline. Open in systems lens then opens a panel beside the street, a half-height sheet on a phone, and the city plays on. It lists the layers around that transaction. Pick one that touches a building, a road or an area, and the camera goes there and lights it in the layer’s color. History is told in the panel and never written on the streets, and Open the full stack brings up the whole drawing ([4.15](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#415-in-full-scale-the-lens-opens-beside-the-live-city)).

[Try it →](https://medianville.jasonjames.works/#lens=larkin/district)

## Externalities

**Externalities**, in the header, is about how a day’s transactions affect people and places that had no say in them: polluted air, lost sleep, less time for each other. It lists 34 harms in five groups (pollution, using up what can’t be replaced, relationships and community, health, and fair markets and power): who carries each, what could build it back up, a source where one has been checked, and links to the day’s records where there are any ([6.12](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#612-externalities-have-a-page-of-their-own)).

[Try it →](https://medianville.jasonjames.works/externalities/)

## How it was made

**Simulate, don’t write.** No one, human or model, can write 200,000 consistent records by hand: money wouldn’t reconcile, and people would be in two places at once. So code does it.

### The steps, from people to map

- People, households, employers and bills are generated from a seed. The same seed and options reproduce the files byte for byte.
- The day is settled minute by minute against each household’s money. Every action goes into one queue in time order, so a bill at 2 a.m. can decline a card at 5 p.m.
- The first run was calibrated to published anchors and checked: money reconciles for every household, nobody exceeds 24 hours in a day, and every paycheck has its withholding.
- Then 500 records were read and written by hand as a believability test. Reading them caught what the numeric checks passed, such as union dues paid to a charity and a 91-year-old schoolteacher.
- The second version (v2) started with the same people and set its rates from real evidence: first a pass of real accounts read beside the first day, then downloaded public datasets, 45 so far. The final rebuild, on December 28, 2026, drew every person, job and home again from tables of national surveys. Only strong evidence is allowed to move a rate, and the rates are checked against their targets across the year.
- v2 runs 18 typed days that stand for 2027 (weekends, paydays, benefit days, holidays, tax season, a winter storm, a heat wave) beside the same Wednesday. Before it was first frozen, two readers read 200 of its records. The baseline day now holds 320 records written by hand.
- The city’s map is drawn after the simulation, not before it. One step lays out the streets and buildings; another gives every household and organization a place in them, from facts that are the same on every day, so an address never changes between days and no random numbers are drawn. Every view draws it: Full scale and the map sheet as it is, and the Miniature on a 24 × 18 board with one building for each representative.

**Sketch before rendering.** Questions about layout and interaction are worked out first as quick wireframes in the conversation with Claude, a few options side by side. Only the direction Jason chooses is built as a full 3D lab or in the viewer. Wireframes cost a small fraction of the model time a rendered lab does; full renders are kept for how things look.

The city on this site opens on September 1, a Wednesday in late summer. The figures here are counted on v2’s March Wednesday, the baseline day. The day menu holds it, the 17 other days and the first version of the baseline day, for comparison. A whole month, March 2027, carried day to day so unpaid bills, shutoffs and loan rollovers chain across days, is a separate download the site doesn’t load.

The longer account is in [how the first day was built](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/01-one-day/medianville-build-approach.md), the [first run record](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/01-one-day/medianville-2027-03-03-run-record.md), the [data update plan](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/03-grounding-in-evidence/medianville-data-update-plan.md) and the [v2 run record](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/05-more-time/medianville-v2-run-record.md).

## Data sources

The research came in four rounds. Real evidence enters Medianville only as numbers: rates, shares and calendars. No real person’s words or record appear in a record.

### 1. Calibration anchors (the first run)

The first run was calibrated to these:

- [American Community Survey](https://www.census.gov/programs-surveys/acs) (Census Bureau): national shares of household types, income, tenure, language and more
- [Current Employment Statistics](https://www.bls.gov/ces/) (BLS): the industry mix of jobs
- [Diary of Consumer Payment Choice](https://www.atlantafed.org/research-and-data/surveys/survey-and-diary-of-consumer-payment-choice) (Federal Reserve): about 47 payments per adult a month in 2025, 14% of them in cash. The first run aimed at 43
- [Survey of Household Economics and Decisionmaking](https://www.federalreserve.gov/consumerscommunities/shed.htm) (Federal Reserve): 63% of adults could cover a $400 emergency
- [United For ALICE](https://www.unitedforalice.org/): about 4 in 10 households below the ALICE threshold. ALICE stands for Asset Limited, Income Constrained, Employed: households that earn above the poverty line but less than the cost of basics where they live
- [Consumer Expenditure Survey](https://www.bls.gov/cex/) (BLS): the order of spending, housing first, then transportation, then food
- 2027 program figures from [Social Security](https://www.ssa.gov/cola/), [SNAP](https://www.fns.usda.gov/snap) and [Medicare](https://www.medicare.gov/basics/costs/medicare-costs)

The thinking behind the city is in the white paper, [Seeing the Margins](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/00-the-idea/seeing-the-margins.md), and the [city design](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/00-the-idea/synthetic-mid-america-city-design-v0.1.md).

### 2. Real accounts beside the first day

Next, 69 sources were read beside the first day’s records: government reports and data, surveys, investigative and local journalism, and advocacy, industry and think-tank positions from left and right. They gave 76 findings on fees, high-cost loans, shutoffs, benefit paperwork, buses, schedules, caregiving, home care and distance to care. The [evidence report](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/evidence/report.md) scores the first day against them and lists what it was missing, which became v2’s new jobs and the district circumstances in the systems lens. The [evidence folder](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions/evidence) holds every source, finding and quote. The quotes stay there: none is given to a Medianville resident. Later rounds, on what helps, on trust and shorted pay, and on the 1965–90 suburbs, brought the folder to 214 sources and 236 findings.

### 3. Downloaded datasets that set v2’s rates

Then public datasets were downloaded, 45 so far, each logged in the [sources manifest](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sources/manifest.csv) with its publisher, vintage, files, checksums and terms:

**Time and care**

- [American Time Use Survey](https://www.bls.gov/tus/) (BLS): annual tables, the eldercare release and the 2003–2025 microdata, for caregiving hours and when in the day errands, care and shopping happen
- [National Database of Childcare Prices](https://www.dol.gov/agencies/wb/topics/featured-childcare) (Department of Labor): weekly child care prices
- [National Compensation Survey: Employee Benefits](https://www.bls.gov/ebs/) (BLS): paid sick leave by wage level
- Civic Engagement and Volunteering Supplement (AmeriCorps with the Census Bureau), [2025](https://data.americorps.gov/d/m6yw-8nvi) and [2017](https://data.americorps.gov/d/twy4-5nxu): who volunteers and helps neighbors, and for which kinds of organization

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

- [American Community Survey microdata](https://www.census.gov/programs-surveys/acs/microdata/access.html) (Census Bureau), 2024: who lives together, the jobs they hold, what those pay and who owns a home, kept only as shares and medians
- [Occupational Employment and Wage Statistics](https://www.bls.gov/oes/tables.htm) (BLS), May 2025
- [County Business Patterns](https://www.census.gov/programs-surveys/cbp/data/datasets.html) (Census Bureau), 2023: how many of each kind of business
- [National Agricultural Workers Survey](https://www.dol.gov/agencies/eta/national-agricultural-workers-survey/data) and [H-2A disclosure data](https://www.dol.gov/agencies/eta/foreign-labor/performance) (Department of Labor): farmworkers and guest workers
- [National Transit Database](https://www.transit.dot.gov/ntd/ntd-data) (FTA), [Food Access Research Atlas](https://www.ers.usda.gov/data-products/food-access-research-atlas/) and [Rural-Urban Continuum Codes](https://www.ers.usda.gov/data-products/rural-urban-continuum-codes/) (USDA ERS)

**Health, life events and weather**

- [Medical Expenditure Panel Survey](https://meps.ahrq.gov/mepsweb/data_stats/download_data_files.jsp) (AHRQ), 2024, and [dialysis facilities](https://data.cms.gov/provider-data/topics/dialysis-facilities) (CMS)
- [Births, deaths, marriages and divorces](https://www.cdc.gov/nchs/nvss/marriage-divorce.htm) (CDC NCHS) and [migration data](https://www.irs.gov/statistics/soi-tax-stats-migration-data) (IRS)
- [Storm Events Database](https://www.ncei.noaa.gov/stormevents/ftp.jsp) and [GHCN-Daily](https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily) for Atlanta’s airport (NOAA): how often storm and heat days come

The city is checked against them across the [typed-day year](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/evidence/results/v3_final_typed_days_2027/evidence_checks.md). The [March month](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/evidence/results/v2_month_2027-03/evidence_checks.md) was checked before the final rebuild.

### 4. History behind the systems lens

Each district’s historical and built circumstances name their own sources: the Housing Act of 1949 and the Federal-Aid Highway Act of 1956; the University of Richmond’s [Mapping Inequality](https://dsl.richmond.edu/panorama/redlining/) and [Renewing Inequality](https://dsl.richmond.edu/panorama/renewal/); the EPA on heat islands and brownfields; BLS manufacturing employment; the American Housing Survey and American Community Survey; the USDA Census of Agriculture and farm real estate values; American Farmland Trust; the NCES Digest of Education Statistics; and the UNC Sheps Center’s rural hospital closures. The [design record](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/04-the-refined-city/medianville-systems-lens.md) lists the figures that were checked and reworded.

No real household is copied into either version. The first run’s households were built by rule to match national shares. Today’s come from tables of shares and medians, many made from the Census Bureau’s 2024 microdata.

## What’s next

The latest version, from December 28, 2026, drew the city’s 19 days again with new households close to their real size, and with the gaps by race and sex that national surveys find. It added neighborhoods from 1965 to 1990, each day’s own sun, season and weather, city buses, streets you can walk along, and the systems lens beside the city in Full scale.

Most of what was once listed here is built, and [Externalities](https://medianville.jasonjames.works/externalities/) took the place of a planned triple bottom line overlay. For now the work is on what is already here: making the site easier to use, and correcting what its pages say.

## Who made it

**Jason James**

The idea and where it came from, the jobs-to-be-done framing, the systems lens, and every design decision: the visual direction, the views, the sound and the structure.

**Claude (Anthropic’s AI model)**

Researched the anchors and the real evidence, logged the downloaded datasets, wrote both simulators and generated the days (Claude Fable 5.2 for the first run, Claude Opus 5.5 for v2, and Claude Opus 5.6 for most of the simulator and data work since December 20, including the final rebuild), hand-wrote the 820 detailed records (500 in the first run, 320 in v2), and built the viewers, the systems lens and the explorer, working in Claude and Claude Code under Jason’s direction.

Every design decision, and why, is in the [decision log](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md).

What making it drew on, from energy and water to the people who labeled the data and the open work it rests on, is on [Environmental and societal impact](https://medianville.jasonjames.works/impact/). How a day’s transactions affect people and places that had no say in them is on [Externalities](https://medianville.jasonjames.works/externalities/).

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

Built by [Jason James](https://jasonjames.works) with [Claude](https://claude.ai) · [The city](https://medianville.jasonjames.works/) · [Data](https://medianville.jasonjames.works/explorer/) · [Externalities](https://medianville.jasonjames.works/externalities/) · [Impact](https://medianville.jasonjames.works/impact/) · [For agents](https://medianville.jasonjames.works/llms.txt)

Privacy-friendly analytics by [Plausible](https://plausible.io/)
