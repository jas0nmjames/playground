> Synthetic data from Medianville, a project by Jason James. Read https://medianville.jasonjames.works/llms.txt first.

The About page of https://medianville.jasonjames.works/about/ as plain Markdown, written from about/index.html by tools/build_agent_pages.py. Links into the repository point at its main branch.

Part 1 of 2, split to keep each page under about 8,000 tokens: https://medianville.jasonjames.works/agents/about.md, https://medianville.jasonjames.works/agents/about/part-2.md

# One day in Medianville

Medianville is a model of an ordinary day in an ordinary American city, made so that the jobs people do, and the systems around them, can be seen together.

Noon on Wednesday, September 1, the day the site opens on. [Open the city](https://medianville.jasonjames.works/)

## What this is

Medianville is a simulated American city of about 100,000 people, built to match the country as a whole. The site opens on one day there, Wednesday, September 1, 2027: about 259,000 transactions. Paychecks, bus fares, autopays, declined cards, hours of unpaid caregiving. A menu in the header opens 18 other days that together stand for the year (Saturdays and Sundays, paydays, holidays, a storm, a heat wave), and the first version of the day.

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

- Households, jobs and pay are drawn from shares and medians in the Census Bureau’s 2024 American Community Survey and other national surveys. No real household or person is copied ([how](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/reference/medianville-simulator-v3.md)).
- Race and ethnicity are one factor among many in how a household’s day goes. Income makes the biggest difference: over the year, 3.7% of attempts fail in the fifth of households with the lowest incomes, and 0.7% in the fifth with the highest. Race comes in where national surveys find a gap: the jobs people hold, their pay, owning a home, having a bank account, and savings and credit. The gaps come out close to the real ones or a little smaller: 1.9% of white households have no bank account, 9.0% of Black and 7.7% of Hispanic households, against 1.9%, 10.6% and 9.5% in 2023 ([FDIC](https://fdic.gov/household-survey/2023-fdic-national-survey-unbanked-and-underbanked-households-report)). No rule makes a purchase fail because of race. But with lower pay, fewer bank accounts and less money within reach, 2.0% of attempts fail in households headed by a Black person and 1.9% in Hispanic ones, against 1.1% in white ones. Among households with similar incomes that gap is smaller, but still there. The surveys say how large a gap is, not why it is there; the systems lens carries the history. Small groups, such as Native households (262 here), swing from run to run ([audit](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/reference/medianville-equity-audit.md#56-the-final-rebuild-dec-28)).
- The [source bias audit](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/reference/medianville-equity-audit.md) lists whom the sources miss: no finding covers Native people, nativity and language are thin, and some group cuts are used only as overall rates ([table](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sources/bias_audit.csv)).
- The trust records cover card fraud, scams, theft from homes and cars, and paychecks that come up short. They leave out violent crime, vandalism, accounts opened in someone’s name, store losses, check, investment, title and contractor fraud, people in group quarters, and any effect of discrimination on fraud, credit or policing. Theft differs only between urban, suburban and rural places, never by race, income or district. Shorted pay is a partial count: its rate covers pay below the minimum wage and misses unpaid overtime and tips. Police appear only as a place to report a theft ([5.17](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#517-what-the-crime-fraud-and-trust-work-covers)).
- Each typed day is simulated on its own; only the March month carries bills and loans forward.

### Smaller limits

- The items on a grocery receipt are not in the data. The city makes them up when a record opens, to match the record’s total, from 27 foods the Bureau of Labor Statistics published an average price for in November 2026 ([prices](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sources/derived/bls_average_prices_2026-11.csv)). Two estimates adjust those prices: a small package costs more per ounce, and prices follow the Department of Agriculture’s forecast to the day’s month ([how](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sources/derived/receipt_price_index.csv)). What those can’t fill is one line, "Everything else".
- Help between households is in v2: four kinds of unpaid help (caregiving visits, help to another household, neighbor help, volunteering), counted in hours, with a replacement value labeled as an estimate ([design](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/reference/medianville-help-jobs-design.md)). Since the Dec 23 rebuild, so are money from family after a bill falls short and a relative or neighbor covering a sick child’s day ([5.14](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#514-the-published-days-are-rebuilt-with-the-next-simulator-run-dec-23-2026)). Savings circles, mutual aid and appointments missed for lack of a ride joined them in the Dec 24 rebuild ([5.19](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)). No national count of savings circles or mutual aid groups exists, so how many people belong to one is an estimate, set low.
- Positions in the animated city are approximate: one home stands for about 150 households.
- Travel miles are estimated from the distance on the map between two addresses, so a trip’s drawn route can differ from its miles.
- The city has no stoplights, so cars queue only at corners, and at a few sharp forks a car swings round faster than it would in life.

### From the close reading

v2 began with the first run’s people. A [close reading](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/05-more-time/medianville-v2-close-reading.md) found households that didn’t hold up, and the final rebuild, on December 28, 2026, drew everyone again. Some things are still wrong. On March 3:

- Every renter with no income pays the same $380, or $50 with housing assistance.
- Coverage doesn’t always follow eligibility: 718 adults aged 19 to 64 with no household income are uninsured.
- Refundable credits reach some households earning over $70,000 (110 of the day’s 515).
- SSI goes to 448 people in homes with more than $60,000 a year, mostly because of other adults’ income.
- 811 trips run more than 60 miles there and back. The longest is 82.
- A record’s minutes count the wait but not the travel.
- The Medicare Part B premium is $209.50. The [official 2027 premium](https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles) is $209.40.

## How it was checked

Four checks ask whether the city holds up. Only the last one met its mark. The marks were set before the results, and nothing was adjusted to improve the national figures.

| Check | Result |
|---|---|
| Is each life possible? Nine marks on all 19 days, such as no parent too young for their child | **6 of 9 marks met.** Missed: some staff buy lunch at work outside opening hours, too many people were in two places at once on one day, and more people than expected get SSI in better-off homes. |
| Does it match figures it was never fitted to? Eight national figures the simulator never read | **5 of 8 are close.** Missed: people shop online and eat out too little, and spend too much on groceries. |
| Does the writing hold up to a fresh reader? 320 hand-written records and 120 generated ones | **425 of 440 are plausible.** Missed: 35 texts contradicted their own record. After corrections, 6 of 120 new ones did. |
| Can an AI agent answer from the data? 20 questions, four with no answer in the data | **19 of 20 are right.** Missed: the number of households. It said so each time the data had no answer. Two mistakes in the answer key were found and fixed along the way. |

Claude wrote the records and Claude also read them, so people reading them would be a stronger test. [All results, misses included](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/evidence/evals/README.md)

## What Medianville can’t see yet

Some of what shapes a day isn’t in the model. Naming it keeps the picture honest.

- **Help over time.** Unpaid help is in v2 (caregiving visits, help to another household, neighbor help and volunteering, counted in hours), and so are money from family after a bill falls short and a relative or neighbor covering a sick child’s day. Savings circles, mutual aid and rides to a doctor are in too, but each day’s help starts fresh, so it never adds up across months.
- **Costs to the planet.** Emissions, heat, flood and the air beside highways aren’t counted, so the systems lens’s heat, flood and air notes can’t be checked against the records. A storm day changes what households do, but nothing measures what it costs the place. [Externalities](https://medianville.jasonjames.works/externalities/) lists these harms beside the ones the records can count.
- **Wealth over time.** Households have savings, home equity and retirement accounts, but the model follows money through a day. It doesn’t show wealth growing, shrinking or being inherited over the years.
- **History as an input.** History lives in the systems lens, written by hand. It doesn’t feed the simulator, so the model doesn’t work out a street’s present from its past.
- **Time beyond one day.** Each typed day stands alone and only the March month carries anything forward. A week, a year or a childhood doesn’t add up here.
- **People in no dataset.** The rates come from public datasets, and people those datasets miss or count badly are missed here too.
- **Meaning and relationships.** A record says what someone did and what it cost, not why it mattered or who they were with.
- **Real places.** Every street, business and agency is invented, so Medianville can’t say what a real town needs. For that, ask the people who live there.

## The city

**One city in every view.** The Map, the Miniature, Full scale, the systems lens and Data describe the same valley city, drawn from one city plan: the same places, the same names, the six districts in their cells with the Ash River, the creeks, the rail, the interstate, the spur and the Parkway between them.

**Two cities: Miniature and Full scale.** The switch (or M) moves between two cities over the same day. The **Miniature** opens first: the valley city on a 24 × 18 board, where one home stands for about 150 households and one place for about 20 organizations, so the whole day fits on one board. **Full scale** puts every household in its own home and every organization at its own address, across the whole county: the six districts, the Ash River, the interstate, the farms. It downloads only when you first switch to it.

**People and cars are real trips.** Every walker, car and paratransit van is a record with a travel mode, routed along the plan’s streets, and no other car or van moves: there is no filler traffic in either city. Tap one to open its record; it shows the person’s age, and strollers, canes and wheelchairs appear only where the data calls for them.

**Records and households.** Open a record to see who paid whom, how, whether it worked and the job someone was trying to get done, then see the household’s whole day. Help from another household is in the same list, marked, with the person who gave it a tap away; a filter shows everything, the household’s own records or the help alone ([5.18](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#518-help-from-others-is-part-of-a-households-day)). "Something look off?" at the end of a record sends feedback about it, and **Feedback** beside About sends anything else ([6.11](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#611-feedback-opens-over-the-city-and-has-its-own-page)).

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#record=R0197562)

[Try it: Miniature →](https://medianville.jasonjames.works/?intro=0) · [Try it: Full scale →](https://medianville.jasonjames.works/?intro=0#view=full) · [Try it: the map →](https://medianville.jasonjames.works/?intro=0#view=map)

### The Miniature up close

**The board.** Each district is in its own era’s buildings (rowhouses and towers Downtown, ranches in the inner suburbs, builder plans in the outer suburbs, mill cottages in Ashford Mills, farm-town houses in Dunmore, farmsteads in the open country), and what each building stands for is printed on the board. The out-of-town places sit on the collar at the State Road, and a grid of A to X across and 1 to 18 down runs along the edge. A soft focus blur gives it the look of a tabletop model; View settings (bottom right) turns it off. A Flows button draws ribbons between the districts for the day so far, by records, money or failures. Turn, tilt and zoom it; trees sway in the wind, and clouds cast slow shadows by day.

**Names on the Miniature.** Districts, communities and landmarks are named on chips pinned to the board by thin stems. The chips scale with the board, from 6 to 40 px, and the lower-ranked names give way where they would overlap ([3.57](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#357-miniature-labels-scale-with-the-board-clamped-640-px-lower-ranks-give-way), [3.58](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#358-miniature-labels-pinned-chips)).

**Going between them.** Zoom the Miniature all the way in and “See this street in Full scale” takes you to that street; “Back to the Miniature” returns you to where you were. The clock, the day, the speed, the filters and whatever is open come with you, and the other city aims at the same part of town: choose a household in Full scale and the Miniature rings the home that stands for it ("This home stands for 150 households, including H00002"). Sound is off until you turn it on: a quiet city, and a pluck for each record. In Full scale it is the place you’re in, with the cars and buses near you, each on its own side, the river, the leaves, and birds or crickets by the date and the hour, all growing distant as you rise ([3.114](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#3114-in-full-scale-you-hear-the-place-you-stand-in)).

### How people, cars and buses move

**How they move.** In Full scale on Balanced and High the camera follows the one you tap for a few seconds, and walking legs are drawn ([3.37](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#337-movers-are-records-in-motion-in-both-cities)). Full scale also draws the walks a record implies but doesn’t list (the way home, the walk to and from a bus stop, the walk from a Downtown parking space), each as that record’s own person, so a tap opens the record and no one is invented ([#255](https://github.com/jas0nmjames/playground/pull/255)). Cars drive from the curb beside the home to the curb beside the place, round their corners, turn about their wheels and keep their distance; a driver who parks and walks parks first ([3.70](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#370-cars-drive-a-line-of-their-own-and-turn-about-their-wheels)). The one exception is Full scale’s **background crowd** on Balanced and High: people on the sidewalks who are not records, there so the streets don’t read as empty, as many as a district and hour suggest (a look, not data). Record walkers carry a small diamond in their record’s color, a tap on a crowd figure says what it is, and View settings turns the crowd off ([3.68](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour)).

**Buses keep a timetable.** Six city routes leave the Transit center every 30 minutes, from 5 a.m. until just before 11 p.m., and school buses run on school days. Tap a bus to see its route and the ride records that fit it. The bus itself is not a record: its route and times were designed for this city, and a ride’s record doesn’t say which bus it was, so riders are matched by the stop nearest their home and by time ([3.89](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#389-every-bus-meets-downtown-and-its-riders-are-matched-not-recorded)).

### Full scale: light, detail and moving around

**Full scale’s light and detail.** The sky follows the camera and lights the city with the sun: sky and hemisphere light, exposure and a grade on every quality level, the same look as the era kits lab, and cameras that keep the sun behind or beside you ([3.46](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#346-full-scale-takes-the-era-kits-labs-light), [3.47](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#347-cameras-keep-the-sun-behind-or-beside-them)). On Balanced and High, yard trees are the lab’s lobed trees ([3.48](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#348-full-scales-yard-trees-are-the-labs-lobed-trees-on-balanced-and-high)), buildings carry the name of the landmark or organization that is there, the same name as in the records ([3.85](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#385-the-street-at-eye-level-signs-name-who-is-there-and-cars-look-like-cars)), streets have name blades, failure flags stand at the door or bus stop when you are on the street ([3.86](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#386-on-the-street-failure-flags-are-real-flags)), cars come in seven kinds, parking lots are about half full, windows have sills and muntins, porches have their own forms, and wires run between the poles ([3.36](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires)). About half of Fox Hollow’s houses show owner changes (porches, sheds, fences, solar panels, new door colors) ([3.31](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#331-full-scale-the-sky-follows-the-camera-districts-frame-inside-the-detail-range-the-miniature-fades-out), [3.32](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#332-fox-hollow-owner-changes-and-grown-trees-on-balanced-and-high)). Era kit detail on Balanced and High: Downtown’s fronts, storefronts, street trees and warmer night windows; Open country’s farmsteads, barns and fence lines; Fox Hollow’s fronts and garage doors; Ashford Mills’ porches, owner colors and roof wear; Dunmore’s porches, garages and gardens; Larkin Avenue’s dormers, fences and back yards; street light pools at dusk ([3.60 to 3.66](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)).

**Moving around Full scale.** Drag (or swipe two fingers on a trackpad) to pan, scroll a mouse wheel or pinch to zoom, and turn and tilt with the right mouse button, with Shift held or with two fingers, as in the Miniature. Both cities zoom toward your fingers or cursor. Zoom past 40 m for street level: the zoom glides toward the spot you aim at and leaves you facing along the street, and there you walk. Drag down (one finger or the mouse) to go forward, up to go back and sideways to turn; a flick keeps you going, and buildings block the way. At eye level, zooming in walks on too. Two fingers, or a right-button or Shift drag, still look up and down. Back up (or B) lifts you out ([3.101](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#3101-a-street-landing-faces-somewhere-to-walk), [3.95](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#395-on-the-street-one-finger-walks), [3.72](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#372-one-set-of-movement-rules-for-both-cities-zooming-below-40-m-glides-toward-the-spot-under-the-cursor)). The district tabs along the top (a chip on smaller screens, or keys 1 to 6) fly to and frame Downtown, the Inner suburbs, the Outer suburbs, the Satellite city, the Rural town or Open country. Tap a building for its details: today’s records there by kind, failures and why, a histogram by hour, where its visitors came from, and a line of history from the systems lens. View settings (bottom right) set the quality (Light, Balanced or High) and the focus blur. If a record, a household or a place is open when you switch to Full scale, the camera goes there. The letter and number keys work while the city has the focus, not while you are on a button or in a field. Full scale opens on High. If the frame rate stays low it steps down a level and says so, for that visit only; only a choice you make in View settings is remembered, and a phone that crashed on its last visit opens on Light and says so ([3.59](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#359-full-scale-opens-on-high-automatic-drops-arent-remembered)).

### The map

**The map.** Each city has one map control in the same corner: in Full scale, a live minimap with your view as an orange box (a plain folded-map icon button on phones); in the Miniature, the same icon button. Both open the same full map sheet, drawn from the city plan as a printed sheet, with every record in flight at its real addresses, a small flag where an attempt stopped (larger, with the count, as you zoom in), the key, street names as you zoom in, the county line and "Distances not to scale". The day keeps playing while it’s open. Tap a place for Fly here; Esc, Back or the browser’s Back button returns you to where you were ([3.104](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#3104-the-browsers-back-button-closes-what-is-open)). By keyboard, Tab past the map’s buttons to a list of the failures showing now, nearest first, then the districts, neighborhoods and landmarks. A missed bus has a marker of its own, a bus sign, here and, up close, in Full scale: at a stop placed on the main street nearest the home, because the records don’t name a stop. Without WebGL, the map sheet is the page.

### Days, weather and playback speed

**Playback speed.** The day opens at 7:32 a.m. (a little later when the sun rises late), playing at 1×, which is real time ([3.100](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#3100-the-day-opens-at-732-am)). 10×, 100× and 1000× go faster from the moment you’re at; 1000× plays the whole day in about a minute and a half.

[Try it →](https://medianville.jasonjames.works/?intro=0)

**Change the day.** The baseline Wednesday plus 18 other typed days of 2027, including a winter storm, a heat wave, tax refunds and Social Security Wednesdays. With the keyboard, the arrow keys move through the list and Enter opens the day.

[Try it: winter storm →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-01-19)

**Each day’s own look.** Both cities follow the date: when the sun rises and sets, whether the trees are bare, green or turning, and what stands in the fields. The January storm brings snow, and the July heat wave brings haze and dry lawns ([3.87](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#387-each-day-has-its-own-sun-season-and-weather)). The simulator only says "storm" or "heat", so the snow, haze and leaves are drawing choices, not data.

**Lights that follow the records.** After dark, homes without power are dark for as long as their outage record says, businesses go dark when they close, and homes with a night worker keep other hours ([3.93](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#393-the-citys-lights-follow-the-records)). Which window is lit, and how many by the hour, are drawing choices.

### Finding and comparing

**Find.** Look up a transaction by its words ("missed bus"), a person by what they do ("nurse", "lawyer"), or a place, street or address, across the whole day. People have no names here ([3.76](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#376-find-looks-up-transactions-and-people-not-only-places)). Before you type, it offers two ways in: **What worked** (a second try that went through, help from someone, a scam that was spotted, money that came back) and **What got in the way** ([3.79](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#379-find-offers-what-worked-beside-what-got-in-the-way)).

**Compare the districts.** A district’s details say which reasons for failure are more or less common there than elsewhere, and open the data explorer grouped by district over the same hours ([3.77](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#377-a-districts-details-say-how-it-compares-by-reason)).

### Receipts, and records about trust

**What was in the cart.** A grocery record opens with an itemized receipt, and a trip paid partly with SNAP shows both halves on one receipt, with an S on what SNAP covered. The total is the record’s; the items are an estimate that adds up to it, at U.S. average prices from the Bureau of Labor Statistics, adjusted for small packages and for the date ([3.90](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#390-a-grocery-record-opens-with-an-itemized-receipt)).

**When trust breaks, and who repairs it.** Some records are about trust: a card charge nobody made, a scam, a theft from home, a paycheck that comes up short. Each opens as a ledger of what was lost and what came back, then what happened next. A loss nobody made good is shown that way ([3.80](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#380-a-trust-record-opens-as-a-ledger-then-what-happened-next)). What these records leave out is listed under "What’s real and what isn’t".

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#record=R0191276)

## Data explorer

Records, households, people, organizations and a summary, with filters, search, group-by and CSV download. *What worked* and *Trust* have filters of their own. *Didn’t work* counts what the run’s summary calls a failure, 7,006 on the baseline day: the 6,637 failed attempts (the Kind of record filter’s *Failed attempt*) plus 369 records of other kinds that ended declined, abandoned, failed or rescheduled, or that paid a scammer. The Activity panel’s Failures in the city count the same 7,006.

**Compare a day with an ordinary weekday.** The Summary says what was breaking and what was working more than usual on the open day, and which district changed most ([3.81](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#381-a-days-summary-sets-it-next-to-an-ordinary-weekday)). Below that, all 19 days show at once on one subject, such as *Not enough money*, and each opens its own comparison ([3.82](https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/decisions.md#382-all-19-days-at-once-one-subject-at-a-time)).

[Try it →](https://medianville.jasonjames.works/explorer/)
