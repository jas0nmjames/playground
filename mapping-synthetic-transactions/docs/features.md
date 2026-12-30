<!--
The one source for what Medianville does and what it isn't. Edit this file, then run `node scripts/build.js` from the
repository root: it writes the sections below into README.md and about/index.html (between their BEGIN/END markers),
and `node scripts/build.js --check` fails when either has drifted. Then run `python3 tools/build_agent_pages.py`,
which carries the About page into agents/about.md and llms-full.txt.

Format
- `## Title {#id readme=opening about=features}` starts a section. `#id` is its anchor in the About page. `readme=opening`
  puts it in the README's opening block (with the text before the first `##`); otherwise it goes in the README's body
  block. `about=features` or `about=real` puts it in that block of the About page; `about=none` (the default for a
  section with no `about=`) leaves it out of About.
- Only work done to date. Plans stay in story/ and the decision log.
- Image paths and repo links are written as seen from this folder (`../readme-media/…`, `../story/…`); the build rewrites
  them. About never loads a GIF: a GIF, and the italic caption under it, are left out of About.
- `<!-- llms: … -->` (one line, in the city section) is the sentence llms.txt uses for the viewer.
- Lines between a `more: Title` comment line and a `/more` comment line fold shut in About, under a heading with that
  title. README shows them in place. Keep what a visitor needs first outside the folds.
- A stretch of lines between an `only:readme` comment line and a `/only` comment line stays out of About (the two
  comment lines are written as an HTML comment with `only:readme` or `/only` inside).
-->

Medianville is a fictitious American city of about 100,000 people. Built with publicly available research, it simulates representative days of financial life and beyond, including government services and unpaid labor. It shows the human goal behind each transaction and maps the surrounding societal contexts.

**[Open the city](https://medianville.jasonjames.works/)** · Simulated city, no real people

![The Miniature at noon on September 1, the day the site opens on: the whole 24 × 18 board of the valley city seen from a little above, in full leaf, with the A to X and 1 to 18 grid along its edge, the six district names on chips pinned to the board by thin stems, smaller chips for communities, Downtown's towers in the middle between the Ash River and its creeks, small crimson flags where attempts stopped, the Key with the line "One home stands for about 150 households · one place for about 20 organizations", and the Flows, View settings and Sound buttons, beside the Activity panel.](../readme-media/00-miniature-board.jpg)

## One household's day {#household readme=opening}

A 34-year-old who lives alone starts March 3, 2027 with $37 in cash, $17.43 in SNAP and nothing in checking. After a 28-minute line at a food pantry, his card is declined for $29.20 of basics, and cash covers it. That leaves too little for gas. He returns something he bought for $36.28, then spends the last of his SNAP on groceries and can't cover the rest. At 8:18 p.m. he walks over to help a neighbor with a phone problem.

![Household H17413's declined $29.20 purchase at 1:30 p.m., open in the record sheet. The timeline is dragged into the evening, and the household's day then scrolls past: one person who lives alone, three failures, then the records, among them the neighbor helped at 8:18 p.m., the groceries abandoned at 3:58, the SNAP purchase just before, the abandoned gas and the declined card.](../readme-media/02-household.gif)

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#household=H17413)

## More than money {#more readme=opening}

Government services and unpaid labor are records too. On the baseline day, more than one record in four is a public service (38,145) or an unpaid job (22,906).

- An 88-year-old spends almost two hours helping her 85-year-old husband bathe and dress. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0042663)
- An 81-year-old who lives alone has a four-hour visit from a home care aide; Medicaid pays the $110. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0077895)
- A 52-year-old waits 72 minutes on the IRS phone line about a missing refund. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0085960)
- A 49-year-old drives 35 miles there and back to take a friend to an appointment. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0059874)

![The Activity panel's chips switch off purchases, income, bills and failures one at a time, until only public services (violet dashed paths) and unpaid work (white dotted paths) cross the miniature town on a September weekday morning.](../readme-media/03-beyond-money.gif)

## The city {#city about=features}

<!-- llms: the day played back on A5, the valley city, as a 24 × 18 Miniature board or a county-sized Full scale city, each opening a printed map sheet, with the systems lens over it; every walker, car and paratransit van is a real trip -->

**One city in every view.** The Map, the Miniature, Full scale, the systems lens and Data describe the same valley city, drawn from one city plan: the same places, the same names, the six districts in their cells with the Ash River, the creeks, the rail, the interstate, the spur and the Parkway between them.

**Two cities: Miniature and Full scale.** The switch (or M) moves between two cities over the same day. The **Miniature** opens first: the valley city on a 24 × 18 board, where one home stands for about 150 households and one place for about 20 organizations, so the whole day fits on one board. **Full scale** puts every household in its own home and every organization at its own address, across the whole county: the six districts, the Ash River, the interstate, the farms. It downloads only when you first switch to it.

![Full scale at noon on September 1, on High quality: Downtown's brick and glass towers among rowhouses, shops and a church, from above, with a small flag at each place where an attempt stopped in the last few minutes and one larger, numbered flag close by, the district tabs along the top with Downtown chosen, the minimap in the corner and the Activity panel on the right.](../readme-media/08-full-scale.webp)

**People and cars are real trips.** Every walker, car and paratransit van is a record with a travel mode, routed along the plan's streets, and no other car or van moves: there is no filler traffic in either city. Tap one to open its record; it shows the person's age, and strollers, canes and wheelchairs appear only where the data calls for them.

**Records and households.** Open a record to see who paid whom, how, whether it worked and the job someone was trying to get done, then see the household's whole day. Help from another household is in the same list, marked, with the person who gave it a tap away; a filter shows everything, the household's own records or the help alone ([5.18](../story/decisions.md#518-help-from-others-is-part-of-a-households-day)). "Something look off?" at the end of a record sends feedback about it, and **Feedback** beside About sends anything else ([6.11](../story/decisions.md#611-feedback-opens-over-the-city-and-has-its-own-page)).

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#record=R0197562)

[Try it: Miniature →](https://medianville.jasonjames.works/?intro=0) · [Try it: Full scale →](https://medianville.jasonjames.works/?intro=0#view=full) · [Try it: the map →](https://medianville.jasonjames.works/?intro=0#view=map)

<!-- more: The Miniature up close -->

**The board.** Each district is in its own era's buildings (rowhouses and towers Downtown, ranches in the inner suburbs, builder plans in the outer suburbs, mill cottages in Ashford Mills, farm-town houses in Dunmore, farmsteads in the open country), and what each building stands for is printed on the board. The out-of-town places sit on the collar at the State Road, and a grid of A to X across and 1 to 18 down runs along the edge. A soft focus blur gives it the look of a tabletop model; View settings (bottom right) turns it off. A Flows button draws ribbons between the districts for the day so far, by records, money or failures. Turn, tilt and zoom it; trees sway in the wind, and clouds cast slow shadows by day.

**Names on the Miniature.** Districts, communities and landmarks are named on chips pinned to the board by thin stems. The chips scale with the board, from 6 to 40 px, and the lower-ranked names give way where they would overlap ([3.57](../story/decisions.md#357-miniature-labels-scale-with-the-board-clamped-640-px-lower-ranks-give-way), [3.58](../story/decisions.md#358-miniature-labels-pinned-chips)).

![The Miniature around noon with its names on chips: Flows opens and shows Records, ribbons run between the six districts as the board is zoomed out, and the folded-map button then opens the printed map sheet of Downtown over the city.](../readme-media/01-city.gif)

**Going between them.** Zoom the Miniature all the way in and “See this street in Full scale” takes you to that street; “Back to the Miniature” returns you to where you were. The clock, the day, the speed, the filters and whatever is open come with you, and the other city aims at the same part of town: choose a household in Full scale and the Miniature rings the home that stands for it ("This home stands for 150 households, including H00002"). Sound is off until you turn it on: a quiet city, and a pluck for each record. In Full scale it is the place you're in, with the cars and buses near you, each on its own side, the river, the leaves, and birds or crickets by the date and the hour, all growing distant as you rise ([3.114](../story/decisions.md#3114-in-full-scale-you-hear-the-place-you-stand-in)).

<!-- /more -->

<!-- more: How people, cars and buses move -->

**How they move.** In Full scale on Balanced and High the camera follows the one you tap for a few seconds, and walking legs are drawn ([3.37](../story/decisions.md#337-movers-are-records-in-motion-in-both-cities)). Full scale also draws the walks a record implies but doesn't list (the way home, the walk to and from a bus stop, the walk from a Downtown parking space), each as that record's own person, so a tap opens the record and no one is invented ([#255](https://github.com/jas0nmjames/playground/pull/255)). Cars drive from the curb beside the home to the curb beside the place, round their corners, turn about their wheels and keep their distance; a driver who parks and walks parks first ([3.70](../story/decisions.md#370-cars-drive-a-line-of-their-own-and-turn-about-their-wheels)). The one exception is Full scale's **background crowd** on Balanced and High: people on the sidewalks who are not records, there so the streets don't read as empty, as many as a district and hour suggest (a look, not data). Record walkers carry a small diamond in their record's color, a tap on a crowd figure says what it is, and View settings turns the crowd off ([3.68](../story/decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour)).

**Buses keep a timetable.** Six city routes leave the Transit center every 30 minutes, from 5 a.m. until just before 11 p.m., and school buses run on school days. Tap a bus to see its route and the ride records that fit it. The bus itself is not a record: its route and times were designed for this city, and a ride's record doesn't say which bus it was, so riders are matched by the stop nearest their home and by time ([3.89](../story/decisions.md#389-every-bus-meets-downtown-and-its-riders-are-matched-not-recorded)).

<!-- /more -->

<!-- more: Full scale: light, detail and moving around -->

**Full scale's light and detail.** The sky follows the camera and lights the city with the sun: sky and hemisphere light, exposure and a grade on every quality level, the same look as the era kits lab, and cameras that keep the sun behind or beside you ([3.46](../story/decisions.md#346-full-scale-takes-the-era-kits-labs-light), [3.47](../story/decisions.md#347-cameras-keep-the-sun-behind-or-beside-them)). On Balanced and High, yard trees are the lab's lobed trees ([3.48](../story/decisions.md#348-full-scales-yard-trees-are-the-labs-lobed-trees-on-balanced-and-high)), buildings carry the name of the landmark or organization that is there, the same name as in the records ([3.85](../story/decisions.md#385-the-street-at-eye-level-signs-name-who-is-there-and-cars-look-like-cars)), streets have name blades, failure flags stand at the door or bus stop when you are on the street ([3.86](../story/decisions.md#386-on-the-street-failure-flags-are-real-flags)), cars come in seven kinds, parking lots are about half full, windows have sills and muntins, porches have their own forms, and wires run between the poles ([3.36](../story/decisions.md#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires)). About half of Fox Hollow's houses show owner changes (porches, sheds, fences, solar panels, new door colors) ([3.31](../story/decisions.md#331-full-scale-the-sky-follows-the-camera-districts-frame-inside-the-detail-range-the-miniature-fades-out), [3.32](../story/decisions.md#332-fox-hollow-owner-changes-and-grown-trees-on-balanced-and-high)). Era kit detail on Balanced and High: Downtown's fronts, storefronts, street trees and warmer night windows; Open country's farmsteads, barns and fence lines; Fox Hollow's fronts and garage doors; Ashford Mills' porches, owner colors and roof wear; Dunmore's porches, garages and gardens; Larkin Avenue's dormers, fences and back yards; street light pools at dusk ([3.60 to 3.66](../story/decisions.md#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)).

![Full scale on High quality at noon, Downtown: the camera comes down over leafy yards and rowhouse roofs to a person's eye height on Market Street, with cars parked along both curbs and activity paths overhead, and moves a little way along it.](../readme-media/08-full-scale.gif)

**Moving around Full scale.** Drag (or swipe two fingers on a trackpad) to pan, scroll a mouse wheel or pinch to zoom, and turn and tilt with the right mouse button, with Shift held or with two fingers, as in the Miniature. Both cities zoom toward your fingers or cursor. Zoom past 40 m for street level: the zoom glides toward the spot you aim at and leaves you facing along the street, and there you walk. Drag down (one finger or the mouse) to go forward, up to go back and sideways to turn; a flick keeps you going, and buildings block the way. At eye level, zooming in walks on too. Two fingers, or a right-button or Shift drag, still look up and down. Back up (or B) lifts you out ([3.101](../story/decisions.md#3101-a-street-landing-faces-somewhere-to-walk), [3.95](../story/decisions.md#395-on-the-street-one-finger-walks), [3.72](../story/decisions.md#372-one-set-of-movement-rules-for-both-cities-zooming-below-40-m-glides-toward-the-spot-under-the-cursor)). The district tabs along the top (a chip on smaller screens, or keys 1 to 6) fly to and frame Downtown, the Inner suburbs, the Outer suburbs, the Satellite city, the Rural town or Open country. Tap a building for its details: today's records there by kind, failures and why, a histogram by hour, where its visitors came from, and a line of history from the systems lens. View settings (bottom right) set the quality (Light, Balanced or High) and the focus blur. If a record, a household or a place is open when you switch to Full scale, the camera goes there. The letter and number keys work while the city has the focus, not while you are on a button or in a field. Full scale opens on High. If the frame rate stays low it steps down a level and says so, for that visit only; only a choice you make in View settings is remembered, and a phone that crashed on its last visit opens on Light and says so ([3.59](../story/decisions.md#359-full-scale-opens-on-high-automatic-drops-arent-remembered)).

<!-- /more -->

<!-- more: The map -->

**The map.** Each city has one map control in the same corner: in Full scale, a live minimap with your view as an orange box (a plain folded-map icon button on phones); in the Miniature, the same icon button. Both open the same full map sheet, drawn from the city plan as a printed sheet, with every record in flight at its real addresses, a small flag where an attempt stopped (larger, with the count, as you zoom in), the key, street names as you zoom in, the county line and "Distances not to scale". The day keeps playing while it's open. Tap a place for Fly here; Esc, Back or the browser's Back button returns you to where you were ([3.104](../story/decisions.md#3104-the-browsers-back-button-closes-what-is-open)). By keyboard, Tab past the map’s buttons to a list of the failures showing now, nearest first, then the districts, neighborhoods and landmarks. A missed bus has a marker of its own, a bus sign, here and, up close, in Full scale: at a stop placed on the main street nearest the home, because the records don't name a stop. Without WebGL, the map sheet is the page.

![The map sheet opened over the Miniature at noon: a printed sheet of Downtown with its neighborhoods (Northside, Riverfront, Foundry District, Old Depot, Midtown, College Hill), the Ash River, the rail, the I-361 spur toward Garfield Park in the inner suburbs, a small flag at each place where an attempt stopped in the last few minutes, with the key at the lower left and a Close button at the top right. The Activity panel and the timeline stay on screen.](../readme-media/09-map-sheet.webp)

<!-- /more -->

<!-- more: Days, weather and playback speed -->

**Playback speed.** The day opens at 7:32 a.m. (a little later when the sun rises late), playing at 1×, which is real time ([3.100](../story/decisions.md#3100-the-day-opens-at-732-am)). 10×, 100× and 1000× go faster from the moment you're at; 1000× plays the whole day in about a minute and a half.

![Playback at 1×, real time, at 7:41 a.m. on September 1, when the city is taking children to school; the pointer switches to 100× and then 1000×, and drags the timeline into the afternoon.](../readme-media/04-speed.gif)

[Try it →](https://medianville.jasonjames.works/?intro=0)

**Change the day.** The baseline Wednesday plus 18 other typed days of 2027, including a winter storm, a heat wave, tax refunds and Social Security Wednesdays. With the keyboard, the arrow keys move through the list and Enter opens the day.

![The day menu opens under the day control and lists v2's 19 days and v1's March 3. Choosing Tuesday, January 19, the winter storm, takes the city from a green September to snow, with more failures by the same hour.](../readme-media/05-days.gif)

[Try it: winter storm →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-01-19)

**Each day's own look.** Both cities follow the date: when the sun rises and sets, whether the trees are bare, green or turning, and what stands in the fields. The January storm brings snow, and the July heat wave brings haze and dry lawns ([3.87](../story/decisions.md#387-each-day-has-its-own-sun-season-and-weather)). The simulator only says "storm" or "heat", so the snow, haze and leaves are drawing choices, not data.

**Lights that follow the records.** After dark, homes without power are dark for as long as their outage record says, businesses go dark when they close, and homes with a night worker keep other hours ([3.93](../story/decisions.md#393-the-citys-lights-follow-the-records)). Which window is lit, and how many by the hour, are drawing choices.

<!-- /more -->

<!-- more: Finding and comparing -->

**Find.** Look up a transaction by its words ("missed bus"), a person by what they do ("nurse", "lawyer"), or a place, street or address, across the whole day. People have no names here ([3.76](../story/decisions.md#376-find-looks-up-transactions-and-people-not-only-places)). Before you type, it offers two ways in: **What worked** (a second try that went through, help from someone, a scam that was spotted, money that came back) and **What got in the way** ([3.79](../story/decisions.md#379-find-offers-what-worked-beside-what-got-in-the-way)).

**Compare the districts.** A district's details say which reasons for failure are more or less common there than elsewhere, and open the data explorer grouped by district over the same hours ([3.77](../story/decisions.md#377-a-districts-details-say-how-it-compares-by-reason)).

<!-- /more -->

<!-- more: Receipts, and records about trust -->

**What was in the cart.** A grocery record opens with an itemized receipt, and a trip paid partly with SNAP shows both halves on one receipt, with an S on what SNAP covered. The total is the record's; the items are an estimate that adds up to it, at U.S. average prices from the Bureau of Labor Statistics, adjusted for small packages and for the date ([3.90](../story/decisions.md#390-a-grocery-record-opens-with-an-itemized-receipt)).

**When trust breaks, and who repairs it.** Some records are about trust: a card charge nobody made, a scam, a theft from home, a paycheck that comes up short. Each opens as a ledger of what was lost and what came back, then what happened next. A loss nobody made good is shown that way ([3.80](../story/decisions.md#380-a-trust-record-opens-as-a-ledger-then-what-happened-next)). What these records leave out is listed under "What's real and what isn't".

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#record=R0191276)

<!-- /more -->

## Data explorer {#explorer about=features}

Records, households, people, organizations and a summary, with filters, search, group-by and CSV download. *What worked* and *Trust* have filters of their own. *Didn't work* counts what the run's summary calls a failure, 7,006 on the baseline day: the 6,637 failed attempts (the Kind of record filter's *Failed attempt*) plus 369 records of other kinds that ended declined, abandoned, failed or rescheduled, or that paid a scammer. The Activity panel's Failures in the city count the same 7,006.

**Compare a day with an ordinary weekday.** The Summary says what was breaking and what was working more than usual on the open day, and which district changed most ([3.81](../story/decisions.md#381-a-days-summary-sets-it-next-to-an-ordinary-weekday)). Below that, all 19 days show at once on one subject, such as *Not enough money*, and each opens its own comparison ([3.82](../story/decisions.md#382-all-19-days-at-once-one-subject-at-a-time)).

![The data explorer on the baseline day. Ticking Didn't work narrows 219,013 records to 7,006, and the first of them, a streaming subscription abandoned at 12:30 a.m. for lack of money, opens in a side sheet with its job statement, parties and money.](../readme-media/06-explorer.gif)

[Try it →](https://medianville.jasonjames.works/explorer/)

## Systems lens {#lens about=features}

The lens builds on "societal context", which Donald Martin Jr. advocates for: people, places and problems are shaped by shifting social, cultural, historical, political, economic and environmental conditions. It maps one block per district, in six layers: today, economic, political, built and natural, social and cultural, historical. The circumstances are composites of documented US patterns, and the loops are hypotheses, not findings.

![From household H17413's day, Open in systems lens opens the lens over the paused city, on Larkin Avenue across the inner suburbs. The Layers button opens the list, and pointing at each of the six layers, from Today down to Historical, lifts it in the drawing.](../readme-media/07-lens.gif)

<!-- more: How the lens works with the city -->

**What helped, and where the selected record sits.** A switch in the lens shows what hurt a place, what helped it, or both: each block lists housing vouchers, help between households and other things that absorbed a friction beside the ones that caused it ([4.10](../story/decisions.md#410-what-helped-behind-a-switch-in-the-lens-dec-16-2026)). On a phone the lens is a full-height stack with a bottom sheet ([4.12](../story/decisions.md#412-on-phones-the-lens-is-a-full-height-stack-with-a-bottom-sheet-dec-16-2026)). On a laptop its layers and loops sit in a drawer behind a Layers button, which leaves the drawing more room ([4.13](../story/decisions.md#413-on-laptops-the-lenss-tools-ride-in-a-drawer-dec-23-2026)). A tablet gets the first when it is upright and the second on its side ([4.18](../story/decisions.md#418-between-a-phone-and-a-laptop-the-lens-fits-the-windows-shape)). In the Miniature, the selected record's or household's block is outlined on the board, or its district's cells when the record is off the blocks, and the Open in systems lens button shows the counts per layer ([4.11](../story/decisions.md#411-lens-blocks-on-the-miniature-an-outline-for-the-selected-record-the-board-as-the-lenss-today-plate-dec-16-2026)).

**Beside the city, in Full scale.** Select a transaction or a household on a mapped block and the block's homes are tinted inside an outline. Open in systems lens then opens a panel beside the street, a half-height sheet on a phone, and the city plays on. It lists the layers around that transaction. Pick one that touches a building, a road or an area, and the camera goes there and lights it in the layer's color. History is told in the panel and never written on the streets, and Open the full stack brings up the whole drawing ([4.15](../story/decisions.md#415-in-full-scale-the-lens-opens-beside-the-live-city)).

<!-- /more -->

[Try it →](https://medianville.jasonjames.works/#lens=larkin/district)

## Externalities {#externalities about=features}

**Externalities**, in the header, is about how a day's transactions affect people and places that had no say in them: polluted air, lost sleep, less time for each other. It lists 34 harms in five groups (pollution, using up what can't be replaced, relationships and community, health, and fair markets and power): who carries each, what could build it back up, a source where one has been checked, and links to the day's records where there are any ([6.12](../story/decisions.md#612-externalities-have-a-page-of-their-own)).

[Try it →](https://medianville.jasonjames.works/externalities/)

## For agents and LLMs {#agents about=none}

Start at [llms.txt](https://medianville.jasonjames.works/llms.txt). Plain-markdown pages cover the method, data dictionary, runs and districts, and "Copy for AI" copies a record with context. Data is CC BY 4.0; cite it as synthetic.

<!-- only:readme -->
How it's built: [`llms.txt`](../llms.txt) is written by hand, with the provenance note to say once at the start of a session. [`agents/`](../agents/) holds the Markdown pages (the About page, a data dictionary for every table, every run with its README and summary, the districts and the March month), and [`llms-full.txt`](../llms-full.txt) is all of it in one file; every page starts with a line pointing back to `llms.txt`. `tools/build_agent_pages.py` (standard library only) writes `agents/`, `llms-full.txt` and the About page's schema.org Dataset from the About page, the run zips, the manifest, `systems-lens/blocks.json` and the month run record; run it after changing any of them and commit what it writes, since `sim/tests/test_agent_pages.py` fails when a page is stale. Agents bring their own compute: the day zips are linked on GitHub (`raw.githubusercontent.com`), not on this site, [`robots.txt`](../robots.txt) keeps crawlers off the zips, and [`_headers`](../_headers) serves the agent files as Markdown. Every page links `llms.txt` as **For agents** and in its head as `rel="alternate"`, and the viewer's intro ends with a line for agents.
<!-- /only -->

## What's real and what isn't {#real about=real}

- **Real:** national rates and program rules, and federal program names such as the IRS, Medicare and SNAP.
- **Invented:** every person, household, business, local agency, church and street.
- **Composite:** the systems lens blocks.

Main limits:
- Households, jobs and pay are drawn from shares and medians in the Census Bureau's 2024 American Community Survey and other national surveys. No real household or person is copied ([how](../reference/medianville-simulator-v3.md)).
- Race and ethnicity are one factor among many in how a household's day goes. Income makes the biggest difference: over the year, 3.7% of attempts fail in the fifth of households with the lowest incomes, and 0.7% in the fifth with the highest. Race comes in where national surveys find a gap: the jobs people hold, their pay, owning a home, having a bank account, and savings and credit. The gaps come out close to the real ones or a little smaller: 1.9% of white households have no bank account, 9.0% of Black and 7.7% of Hispanic households, against 1.9%, 10.6% and 9.5% in 2023 ([FDIC](https://fdic.gov/household-survey/2023-fdic-national-survey-unbanked-and-underbanked-households-report)). No rule makes a purchase fail because of race. But with lower pay, fewer bank accounts and less money within reach, 2.0% of attempts fail in households headed by a Black person and 1.9% in Hispanic ones, against 1.1% in white ones. Among households with similar incomes that gap is smaller, but still there. The surveys say how large a gap is, not why it is there; the systems lens carries the history. Small groups, such as Native households (262 here), swing from run to run ([audit](../reference/medianville-equity-audit.md#56-the-final-rebuild-dec-28)).
- The [source bias audit](../reference/medianville-equity-audit.md) lists whom the sources miss: no finding covers Native people, nativity and language are thin, and some group cuts are used only as overall rates ([table](../sources/bias_audit.csv)).
- The trust records cover card fraud, scams, theft from homes and cars, and paychecks that come up short. They leave out violent crime, vandalism, accounts opened in someone's name, store losses, check, investment, title and contractor fraud, people in group quarters, and any effect of discrimination on fraud, credit or policing. Theft differs only between urban, suburban and rural places, never by race, income or district. Shorted pay is a partial count: its rate covers pay below the minimum wage and misses unpaid overtime and tips. Police appear only as a place to report a theft ([5.17](../story/decisions.md#517-what-the-crime-fraud-and-trust-work-covers)).
- Each typed day is simulated on its own; only the March month carries bills and loans forward.

<!-- more: Smaller limits -->

- The items on a grocery receipt are not in the data. The city makes them up when a record opens, to match the record's total, from 27 foods the Bureau of Labor Statistics published an average price for in November 2026 ([prices](../sources/derived/bls_average_prices_2026-11.csv)). Two estimates adjust those prices: a small package costs more per ounce, and prices follow the Department of Agriculture's forecast to the day's month ([how](../sources/derived/receipt_price_index.csv)). What those can't fill is one line, "Everything else".
- Help between households is in v2: four kinds of unpaid help (caregiving visits, help to another household, neighbor help, volunteering), counted in hours, with a replacement value labeled as an estimate ([design](../reference/medianville-help-jobs-design.md)). Since the Dec 23 rebuild, so are money from family after a bill falls short and a relative or neighbor covering a sick child's day ([5.14](../story/decisions.md#514-the-published-days-are-rebuilt-with-the-next-simulator-run-dec-23-2026)). Savings circles, mutual aid and appointments missed for lack of a ride joined them in the Dec 24 rebuild ([5.19](../story/decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)). No national count of savings circles or mutual aid groups exists, so how many people belong to one is an estimate, set low.
- Positions in the animated city are approximate: one home stands for about 150 households.
- Travel miles are estimated from the distance on the map between two addresses, so a trip's drawn route can differ from its miles.
- The city has no stoplights, so cars queue only at corners, and at a few sharp forks a car swings round faster than it would in life.

<!-- /more -->

<!-- only:readme -->
What the model can't see yet (money between households, the costs to the planet, wealth, history as an input, time beyond one day, people in no dataset, meaning and relationships, real places) is written out on the [About page](https://medianville.jasonjames.works/about/#blind).

The full list is on the [About page](https://medianville.jasonjames.works/about/).
<!-- /only -->
