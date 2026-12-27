> Synthetic data from Medianville, a project by Jason James. Read https://medianville.jasonjames.works/llms.txt first.

The About page of https://medianville.jasonjames.works/about/ as plain Markdown, written from about/index.html by tools/build_agent_pages.py. Links into the repository point at its main branch.

Part 1 of 2, split to keep each page under about 8,000 tokens: https://medianville.jasonjames.works/agents/about.md, https://medianville.jasonjames.works/agents/about/part-2.md

# One day in Medianville

Medianville is a model of an ordinary day in an ordinary American city, made so that the jobs people do, and the systems around them, can be seen together.

## What this is

Medianville is a simulated American city of about 100,000 people, built to match the country as a whole. The site opens on one day there, Wednesday, March 3, 2027: about 200,000 transactions. Paychecks, bus fares, autopays, declined cards, hours of unpaid caregiving. A menu in the header opens 18 other days that together stand for the year (Saturdays and Sundays, paydays, holidays, a storm, a heat wave), and the first version of the day.

Each one is a *job to be done*: something a person was trying to get done. A record can be a purchase or a bill, but it can also be a form, a wait, a wasted trip or an hour spent caring for a parent. Each says what the job was, who paid, who else paid, what it cost in time and effort, and whether it worked.

Seen together, the transactions show how they collide (a bill that drafts at 2 a.m. declines a card at 5 p.m.), and how people’s choices can be shaped by layers of history, policy, money and place. The goal is to find small, practical fixes for daily life at the margins.

## Where it came from

It began with a question Jason asked: which American city or town best matches the country’s mix of wealth, race, class, industry and gender? The published rankings each pick a different winner, and the places that score well tend to leave out rural and small-town life, where many of the hardest daily jobs are.

So the city is synthetic, weighted to the whole country.

The framing is Jason’s: every transaction is a job to be done, including the unpaid ones and the ones that fail.

There is a banking reason too. Transactions are the material product design works on, and Jason designs banking products. Looking across a city’s day of transactions is a way to see what people are trying to get done: the bill that drafts before the paycheck lands, the card that declines at the pharmacy, the errand that eats an afternoon.

The systems lens comes from Donald Martin Jr.’s idea of societal context: the social, cultural, historical, political, economic and environmental circumstances that surround and shape people, places and problems. Jason heard him speak at blackcomputeHER.org’s 2025 AI Summit, [Reimagining AI in Our Own Image](https://blackcomputeher.org/ai-summit/).

The name nods to Robert and Helen Lynd’s *Middletown* (1929), the study of Muncie, Indiana that started a long line of “typical town” research. Unlike their Muncie, Medianville’s typicality comes from weighting, not from leaving groups out.

The city was called Halvern until November 20, 2026. The first run as it shipped and the archived versions keep that name.

## What’s real and what isn’t

- **Real:** national rates and program rules, and federal program names such as the IRS, Medicare and SNAP.
- **Invented:** every person, household, business, local agency, church and street.
- **Composite:** the systems lens blocks.

Main limits:

- Help between households is in v2: four kinds of unpaid help (caregiving visits, help to another household, neighbor help, volunteering), counted in hours, with a replacement value labelled as an estimate ([design](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/reference/medianville-help-jobs-design.md)). Since the Dec 23 rebuild, so are money from family after a bill falls short and a relative or neighbor covering a sick child’s day ([5.14](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#514-the-published-days-are-rebuilt-with-the-next-simulator-run-dec-23-2026)). Savings circles, mutual aid and appointments missed for lack of a ride joined them in the Dec 24 rebuild ([5.19](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)). No national count of savings circles or mutual aid groups exists, so how many people belong to one is an estimate, set low.
- The trust records cover card fraud, scams, theft from homes and cars, and paychecks that come up short. They leave out violent crime, vandalism, accounts opened in someone’s name, store losses, check, investment, title and contractor fraud, people in group quarters, and any effect of discrimination on fraud, credit or policing. Theft differs only between urban, suburban and rural places, never by race, income or district. Shorted pay is a partial count: its rate covers pay below the minimum wage and misses unpaid overtime and tips. Police appear only as a place to report a theft ([5.17](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#517-what-the-crime-fraud-and-trust-work-covers)).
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

- **Help over time.** Unpaid help is in v2 (caregiving visits, help to another household, neighbor help and volunteering, counted in hours), and so are money from family after a bill falls short and a relative or neighbor covering a sick child’s day. Savings circles, mutual aid and rides to a doctor are in too, but each day’s help starts fresh, so it never adds up across months.
- **Costs to the planet.** Emissions, heat, flood and the air beside highways aren’t counted, so the systems lens’s heat, flood and air notes can’t be checked against the records. A storm day changes what households do, but nothing measures what it costs the place. [Externalities](https://medianville.jasonjames.works/externalities/) lists these harms beside the ones the records can count.
- **Wealth.** The model follows money moving through a day, not what a household has built or owes over years: savings, home equity, inheritance.
- **History as an input.** History lives in the systems lens, written by hand. It doesn’t feed the simulator, so the model doesn’t work out a street’s present from its past.
- **Time beyond one day.** Each typed day stands alone and only the March month carries anything forward. A week, a year or a childhood doesn’t add up here.
- **People in no dataset.** The rates come from public datasets, and people those datasets miss or count badly are missed here too.
- **Meaning and relationships.** A record says what someone did and what it cost, not why it mattered or who they were with.
- **Real places.** Every street, business and agency is invented, so Medianville can’t say what a real town needs. For that, ask the people who live there.

## The city

**One city in every view.** The Map, the Miniature, Full scale, the systems lens and Data describe the same valley city, drawn from one city plan: the same places, the same names, the six districts in their cells with the Ash River, the creeks, the rail, the interstate, the spur and the Parkway between them.

**Two cities: Miniature and Full scale.** The switch (or M) moves between two cities over the same day. The **Miniature** opens first: the valley city on a 24 × 18 board, where one home stands for about 150 households and one place for about 20 organizations, so the whole day fits on one board. Each district is in its own era’s buildings (rowhouses and towers Downtown, ranches in the inner suburbs, builder plans in the outer suburbs, mill cottages in Ashford Mills, farm-town houses in Dunmore, farmsteads in the open country), and what each building stands for is printed on the board. The out-of-town places sit on the collar at the State Road, and a grid of A to X across and 1 to 18 down runs along the edge. Tilt-shift is on by default. A Flows button draws ribbons between the districts for the day so far, by records, money or failures. Turn, tilt and zoom it; trees sway in the wind, and clouds cast slow shadows by day. **Full scale** puts every household in its own home and every organization at its own address, across the whole county: the six districts, the Ash River, the interstate, the farms. It downloads only when you first switch to it. Zoom the Miniature all the way in and “See this street in Full scale” takes you to that street; “Back to the Miniature” returns you to where you were. The clock, the day, the speed, the filters and whatever is open come with you, and the other city aims at the same part of town: choose a household in Full scale and the Miniature rings the home that stands for it ("This home stands for 150 households, including H00002"). Sound is off until you turn it on.

**Names on the Miniature.** Districts, communities and landmarks are named on chips pinned to the board by thin stems. The chips scale with the board, from 6 to 40 px, and the lower-ranked names give way where they would overlap ([3.57](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#357-miniature-labels-scale-with-the-board-clamped-640-px-lower-ranks-give-way), [3.58](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#358-miniature-labels-pinned-chips)).

**People and cars are real trips.** Every walker, car and paratransit van is a record with a travel mode, routed along the plan’s streets, and no other car or van moves: there is no filler traffic in either city. Tap one to open its record; it shows the person’s age, and strollers, canes and wheelchairs appear only where the data calls for them. In Full scale on Balanced and High the camera follows the one you tap for a few seconds, and walking legs are drawn ([3.37](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#337-movers-are-records-in-motion-in-both-cities)). Full scale also draws the walks a record implies but doesn’t list (the way home, the walk to and from a bus stop, the walk from a Downtown parking space), each as that record’s own person, so a tap opens the record and no one is invented ([#255](https://github.com/jas0nmjames/playground/pull/255)). Cars drive from the curb beside the home to the curb beside the place, round their corners, turn about their wheels and keep their distance; a driver who parks and walks parks first ([3.70](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#370-cars-drive-a-line-of-their-own-and-turn-about-their-wheels)). The one exception is Full scale’s **background crowd** on Balanced and High: people on the sidewalks who are not records, there so the streets don’t read as empty, as many as a district and hour suggest (a look, not data). Record walkers carry a small diamond in their record’s color, a tap on a crowd figure says what it is, and View settings turns the crowd off ([3.68](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour)).

**Buses keep a timetable.** Six city routes leave the Transit center every 30 minutes, from 5 a.m. until just before 11 p.m., and school buses run on school days. Tap a bus to see its route and the ride records that fit it. The bus itself is not a record: its route and times were designed for this city, and a ride’s record doesn’t say which bus it was, so riders are matched by the stop nearest their home and by time ([3.89](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#389-every-bus-meets-downtown-and-its-riders-are-matched-not-recorded)).

**Full scale’s light and detail.** The sky follows the camera and lights the city with the sun: sky and hemisphere light, exposure and a grade on every quality level, the same look as the era kits lab, and cameras that keep the sun behind or beside you ([3.46](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#346-full-scale-takes-the-era-kits-labs-light), [3.47](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#347-cameras-keep-the-sun-behind-or-beside-them)). On Balanced and High, yard trees are the lab’s lobed trees ([3.48](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#348-full-scales-yard-trees-are-the-labs-lobed-trees-on-balanced-and-high)), buildings carry the name of the landmark or organization that is there, the same name as in the records ([3.85](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#385-the-street-at-eye-level-signs-name-who-is-there-and-cars-look-like-cars)), streets have name blades, failure flags stand at the door or bus stop when you are on the street ([3.86](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#386-on-the-street-failure-flags-are-real-flags)), cars come in seven kinds, parking lots are about half full, windows have sills and muntins, porches have their own forms, and wires run between the poles ([3.36](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires)). About half of Fox Hollow’s houses show owner changes (porches, sheds, fences, solar panels, new door colors) ([3.31](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#331-full-scale-the-sky-follows-the-camera-districts-frame-inside-the-detail-range-the-miniature-fades-out), [3.32](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#332-fox-hollow-owner-changes-and-grown-trees-on-balanced-and-high)). Era kit detail on Balanced and High: Downtown’s fronts, storefronts, street trees and warmer night windows; Open country’s farmsteads, barns and fence lines; Fox Hollow’s fronts and garage doors; Ashford Mills’ porches, owner colors and roof wear; Dunmore’s porches, garages and gardens; Larkin Avenue’s dormers, fences and back yards; street light pools at dusk ([3.60 to 3.66](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)).

**Moving around Full scale.** Drag (or swipe two fingers on a trackpad) to pan, scroll a mouse wheel or pinch to zoom, and turn and tilt with the right mouse button, with Shift held or with two fingers, as in the Miniature. Both cities zoom toward your fingers or cursor. Zoom past 40 m for street level: the zoom glides toward the spot you aim at, and there one finger or a mouse drag looks around, as in a street view, instead of moving the map. Back up (or B) lifts you out ([3.72](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#372-one-set-of-movement-rules-for-both-cities-zooming-below-40-m-glides-toward-the-spot-under-the-cursor)). The district tabs along the top (a chip on smaller screens, or keys 1 to 6) fly to and frame Downtown, the Inner suburbs, the Outer suburbs, the Satellite city, the Rural town or Open country. Tap a building for its details: today’s records there by kind, failures and why, a histogram by hour, where its visitors came from, and a line of history from the systems lens. View settings (bottom right) set the quality (Light, Balanced or High) and tilt-shift. Full scale opens on High. If the frame rate stays low it steps down a level and says so, for that visit only; only a choice you make in View settings is remembered, and a phone that crashed on its last visit opens on Light and says so ([3.59](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#359-full-scale-opens-on-high-automatic-drops-arent-remembered)).

**The map.** Each city has one map control in the same corner: in Full scale, a live minimap with your view as an orange box (a plain folded-map icon button on phones); in the Miniature, the same icon button. Both open the same full map sheet, drawn from the city plan as a printed sheet, with every record in flight at its real addresses, failure markers, the key, street names as you zoom in, the county line and "Distances not to scale". The day keeps playing while it’s open. Tap a place for Fly here; Esc or Back returns you to where you were. By keyboard, Tab past the map’s buttons to a list of the failures showing now, nearest first, then the districts, neighborhoods and landmarks. A missed bus has a marker of its own, a bus sign, here and in Full scale: at a stop placed on the main street nearest the home, because the records don’t name a stop. Without WebGL, the map sheet is the page.

[Try it: Miniature →](https://medianville.jasonjames.works/?intro=0) · [Try it: Full scale →](https://medianville.jasonjames.works/?intro=0#view=full) · [Try it: the map →](https://medianville.jasonjames.works/?intro=0#view=map)

**Each day’s own look.** Both cities follow the date: when the sun rises and sets, whether the trees are bare, green or turning, and what stands in the fields. The January storm brings snow, and the July heat wave brings haze and dry lawns ([3.87](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#387-each-day-has-its-own-sun-season-and-weather)). The simulator only says "storm" or "heat", so the snow, haze and leaves are drawing choices, not data.

**Lights that follow the records.** After dark, homes without power are dark for as long as their outage record says, businesses go dark when they close, and homes with a night worker keep other hours ([3.93](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#393-the-citys-lights-follow-the-records)). Which window is lit, and how many by the hour, are drawing choices.

**Playback speed.** The day opens at 7:30 a.m. (a little later when the sun rises late), playing at 1 minute a second. Live jumps to your own clock and plays at real speed; 5 and 20 minutes a second go faster.

[Try it →](https://medianville.jasonjames.works/?intro=0)

**Change the day.** The baseline Wednesday plus 18 other typed days of 2027, including a winter storm, a heat wave, tax refunds and Social Security Wednesdays.

[Try it: winter storm →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-01-19)

**Find.** Look up a transaction by its words ("missed bus"), a person by what they do ("nurse", "lawyer"), or a place, street or address, across the whole day. People have no names here ([3.76](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#376-find-looks-up-transactions-and-people-not-only-places)). Before you type, it offers two ways in: **What worked** (a second try that went through, help from someone, a scam that was spotted, money that came back) and **What got in the way** ([3.79](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#379-find-offers-what-worked-beside-what-got-in-the-way)).

**Compare the districts.** A district’s details say which reasons for failure are more or less common there than elsewhere, and open the data explorer grouped by district over the same hours ([3.77](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#377-a-districts-details-say-how-it-compares-by-reason)).

**Records and households.** Open a record to see who paid whom, how, whether it worked and the job someone was trying to get done, then see the household’s whole day. Help from another household is in the same list, marked, with the person who gave it a tap away; a filter shows everything, the household’s own records or the help alone ([5.18](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#518-help-from-others-is-part-of-a-households-day)). "Something look off?" at the end of a record sends feedback about it, and **Feedback** beside About sends anything else ([6.11](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#611-feedback-opens-over-the-city-and-has-its-own-page)).

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#record=R0149501)

**When trust breaks, and who repairs it.** Some records are about trust: a card charge nobody made, a scam, a theft from home, a paycheck that comes up short. Each opens as a ledger of what was lost and what came back, then what happened next. A loss nobody made good is shown that way ([3.80](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#380-a-trust-record-opens-as-a-ledger-then-what-happened-next)). What these records leave out is listed under "What’s real and what isn’t" below.

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#record=R0127604)

## Data explorer

Records, households, people, organizations and a summary, with filters, search, group-by and CSV download. *What worked* and *Trust* have filters of their own. *Didn’t work* counts what the run’s summary calls a failure, 7,012 on the baseline day: the 5,847 failed attempts (the Kind of record filter’s *Failed attempt*) plus 1,165 records of other kinds that ended declined, abandoned, failed or rescheduled, or that paid a scammer. The Activity panel’s Failures in the city count the same 7,012.

**Compare a day with an ordinary weekday.** The Summary says what was breaking and what was working more than usual on the open day, and which district changed most ([3.81](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#381-a-days-summary-sets-it-next-to-an-ordinary-weekday)). Below that, all 19 days show at once on one subject, such as *Not enough money*, and each opens its own comparison ([3.82](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#382-all-19-days-at-once-one-subject-at-a-time)).

[Try it →](https://medianville.jasonjames.works/explorer/)

## Systems lens

The lens builds on "societal context", which Donald Martin Jr. advocates for: people, places and problems are shaped by shifting social, cultural, historical, political, economic and environmental conditions. It maps one block per district, in six layers: today, economic, political, built and natural, social and cultural, historical. The circumstances are composites of documented US patterns, and the loops are hypotheses, not findings.

**What helped, and where the selected record sits.** A switch in the lens shows what hurt a place, what helped it, or both: each block lists housing vouchers, help between households and other things that absorbed a friction beside the ones that caused it ([4.10](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#410-what-helped-behind-a-switch-in-the-lens-dec-16-2026)). On a phone the lens is a full-height stack with a bottom sheet ([4.12](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#412-on-phones-the-lens-is-a-full-height-stack-with-a-bottom-sheet-dec-16-2026)). On a laptop its layers and loops sit in a drawer behind a Layers button, which leaves the drawing more room ([4.13](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#413-on-laptops-the-lenss-tools-ride-in-a-drawer-dec-23-2026)). In the Miniature, the selected record’s or household’s block is outlined on the board, or its district’s cells when the record is off the blocks, and the Open in systems lens button shows the counts per layer ([4.11](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#411-lens-blocks-on-the-miniature-an-outline-for-the-selected-record-the-board-as-the-lenss-today-plate-dec-16-2026)).

[Try it →](https://medianville.jasonjames.works/#lens=larkin/district)

## Externalities

**Externalities**, in the header, is about how a day’s transactions affect people and places that had no say in them: polluted air, lost sleep, less time for each other. It lists 34 harms in five groups (pollution, using up what can’t be replaced, relationships and community, health, and fair markets and power): who carries each, what could build it back up, a source where one has been checked, and links to the day’s records where there are any ([6.12](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#612-externalities-have-a-page-of-their-own)).

[Try it →](https://medianville.jasonjames.works/externalities/)

## How it was made

**Simulate, don’t write.** No one, human or model, can write 200,000 consistent records by hand: money wouldn’t reconcile, and people would be in two places at once. So code does it.

- People, households, employers and bills are generated from a seed. The same seed and options reproduce the files byte for byte.
- The day is settled minute by minute against each household’s money. Every action goes into one queue in time order, so a bill at 2 a.m. can decline a card at 5 p.m.
- The first run was calibrated to published anchors and checked: money reconciles for every household, nobody exceeds 24 hours in a day, and every paycheck has its withholding.
- Then 500 records were read and written by hand as a believability test. Reading them caught what the numeric checks passed, such as union dues paid to a charity and a 91-year-old schoolteacher.
- The second version (v2) keeps the same people and sets its rates from real evidence: first a pass of real accounts read beside the first day, then 42 downloaded public datasets. Only strong evidence is allowed to move a rate, and the rates are checked against their targets across the year.
- v2 runs 18 typed days that stand for 2027 (weekends, paydays, benefit days, holidays, tax season, a winter storm, a heat wave) beside the same Wednesday. Before it was first frozen, two readers read 200 of its records. The baseline day now holds 320 records written by hand.
- The city’s map is drawn after the simulation, not before it. One step lays out the streets and buildings; another gives every household and organization a place in them, from facts that are the same on every day, so an address never changes between days and no random numbers are drawn. Every view draws it: Full scale and the map sheet as it is, and the Miniature on a 24 × 18 board with one building for each representative.

**Sketch before rendering.** Questions about layout and interaction are worked out first as quick wireframes in the conversation with Claude, a few options side by side. Only the direction Jason chooses is built as a full 3D lab or in the viewer. Wireframes cost a small fraction of the model time a rendered lab does; full renders are kept for how things look.

The city on this site opens on v2’s Wednesday. The day menu holds the 18 other days and the first version of the Wednesday, for comparison. A whole month, March 2027, carried day to day so unpaid bills, shutoffs and loan rollovers chain across days, is a separate download the site doesn’t load.

The longer account is in [how the first day was built](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/01-one-day/medianville-build-approach.md), the [first run record](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/01-one-day/medianville-2027-03-03-run-record.md), the [data update plan](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/03-grounding-in-evidence/medianville-data-update-plan.md) and the [v2 run record](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/05-more-time/medianville-v2-run-record.md).
