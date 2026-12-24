> Synthetic data from Medianville, a project by Jason James. Read https://medianville.jasonjames.works/llms.txt first.

Part 2 of the About page (https://medianville.jasonjames.works/about/) as plain Markdown; part 1 is https://medianville.jasonjames.works/agents/about.md.

Part 2 of 2, split to keep each page under about 8,000 tokens: https://medianville.jasonjames.works/agents/about.md, https://medianville.jasonjames.works/agents/about/part-2.md

## What’s real and what isn’t

- **Real:** national rates and program rules, and federal program names such as the IRS, Medicare and SNAP.
- **Invented:** every person, household, business, local agency, church and street.
- **Composite:** the systems lens blocks.

Main limits:

- Help between households is in v2: four kinds of unpaid help (caregiving visits, help to another household, neighbor help, volunteering), counted in hours, with a replacement value labelled as an estimate ([design](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/reference/medianville-help-jobs-design.md)). Since the Dec 23 rebuild, so are money from family after a bill falls short and a relative or neighbor covering a sick child’s day ([5.14](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#514-the-published-days-are-rebuilt-with-the-next-simulator-run-dec-23-2026)).
- The [source bias audit](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/reference/medianville-equity-audit.md) lists whom the sources miss: no finding covers Native people, nativity and language are thin, and some group cuts are used only as overall rates ([table](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sources/bias_audit.csv)).
- Households are built by rule to match national shares, not drawn from Census microdata.
- Wages run about 14% high on purpose, to make up for households smaller than real ones. Compare households, not occupations.
- Race and ethnicity are drawn from each district’s mix and change nothing else, so there are no racial gaps within a district. Real ones are wider: in 2023, 1.9% of white households had no bank account, against 10.6% of Black and 9.5% of Hispanic households ([FDIC](https://fdic.gov/household-survey/2023-fdic-national-survey-unbanked-and-underbanked-households-report)). Compare incomes and districts, not groups. A later run will let these gaps reach households through bank access, savings and home ownership.
- Each typed day is simulated on its own; only the March month carries bills and loans forward.
- Positions in the animated city are approximate: one home stands for about 150 households.
- Travel miles come from the simulator’s district table, not from the city plan’s map, so a trip’s drawn route can differ from its miles.
- The city has no stoplights, so cars queue only at corners, and at a few sharp forks a car swings round faster than it would in life.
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

- **Help over time.** Unpaid help is in v2 (caregiving visits, help to another household, neighbor help and volunteering, counted in hours), and so are money from family after a bill falls short and a relative or neighbor covering a sick child’s day. A ride that saves a missed appointment isn’t yet, and each day’s help starts fresh, so it never adds up across months.
- **Costs to the planet.** Emissions, heat, flood and the air beside highways aren’t counted, so the systems lens’s heat, flood and air notes can’t be checked against the records. A storm day changes what households do, but nothing measures what it costs the place.
- **Wealth.** The model follows money moving through a day, not what a household has built or owes over years: savings, home equity, inheritance.
- **History as an input.** History lives in the systems lens, written by hand. It doesn’t feed the simulator, so the model doesn’t work out a street’s present from its past.
- **Time beyond one day.** Each typed day stands alone and only the March month carries anything forward. A week, a year or a childhood doesn’t add up here.
- **People in no dataset.** The rates come from public datasets, and people those datasets miss or count badly are missed here too.
- **Meaning and relationships.** A record says what someone did and what it cost, not why it mattered or who they were with.
- **Real places.** Every street, business and agency is invented, so Medianville can’t say what a real town needs. For that, ask the people who live there.

## What’s next

The latest passes made Full scale as rich as the era kits lab in every district, with street lights at dusk, a street-level camera and a background crowd on the sidewalks; added the lens’s “what helped” switch, a phone layout for the lens and the selected record’s block outlined on the Miniature; rebuilt the 19 days with help between households; and audited the sources for whom they miss. Since then, cars turn at their corners, start and park at the curb and keep their distance, and Full scale draws the walks home and to the bus.

This is what Jason would like to do with it next, in no particular order:

- A truer city plan, next: a 1965–90 growth era between the inner and outer suburbs, and inner suburbs that fit their ground.
- A triple bottom line overlay: people, planet, profit.
- A ride from a relative or neighbor that saves an appointment missed after a broken car or a cancelled bus, in a later simulator run.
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
