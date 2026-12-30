---
published: 2026-11-17
updated: 2026-12-28
tags: generative
url: https://medianville.jasonjames.works/
title: Medianville
summary: v9 (street by street, season by season: people and their odds in finer detail) is the latest: one simulated day in an invented American city of about 100,000 people, played back record by record (purchases, bills, paychecks, bus rides, failed attempts) in one valley city, A5, drawn as a 24 × 18 Miniature, a full-scale county and a printed map sheet, with a systems lens and a data explorer.
pinned: 1
status: active
issue: 115
---

# Medianville

[![Netlify Status](https://api.netlify.com/api/v1/badges/7162487b-5b7b-4cba-829f-bf319d02e97c/deploy-status)](https://app.netlify.com/projects/medianville/deploys)

<!-- BEGIN features-opening -->
Medianville is a fictitious American city of about 100,000 people. Built with publicly available research, it simulates representative days of financial life and beyond, including government services and unpaid labor. It shows the human goal behind each transaction and maps the surrounding societal contexts.

**[Open the city](https://medianville.jasonjames.works/)** · Simulated city, no real people

![The Miniature at noon on September 1, the day the site opens on: the whole 24 × 18 board of the valley city seen from a little above, in full leaf, with the A to X and 1 to 18 grid along its edge, the six district names on chips pinned to the board by thin stems, smaller chips for communities, Downtown's towers in the middle between the Ash River and its creeks, small crimson flags where attempts stopped, the Key with the line "One home stands for about 150 households · one place for about 20 organizations", and the Flows, View settings and Sound buttons, beside the Activity panel.](readme-media/00-miniature-board.jpg)

## One household's day

A 34-year-old who lives alone starts March 3, 2027 with $37 in cash, $17.43 in SNAP and nothing in checking. After a 28-minute line at a food pantry, his card is declined for $29.20 of basics, and cash covers it. That leaves too little for gas. He returns something he bought for $36.28, then spends the last of his SNAP on groceries and can't cover the rest. At 8:18 p.m. he walks over to help a neighbor with a phone problem.

![Household H17413's declined $29.20 purchase at 1:30 p.m., open in the record sheet. The timeline is dragged into the evening, and the household's day then scrolls past: one person who lives alone, three failures, then the records, among them the neighbor helped at 8:18 p.m., the groceries abandoned at 3:58, the SNAP purchase just before, the abandoned gas and the declined card.](readme-media/02-household.gif)

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#household=H17413)

## More than money

Government services and unpaid labor are records too. On the baseline day, more than one record in four is a public service (38,145) or an unpaid job (22,906).

- An 88-year-old spends almost two hours helping her 85-year-old husband bathe and dress. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0042663)
- An 81-year-old who lives alone has a four-hour visit from a home care aide; Medicaid pays the $110. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0077895)
- A 52-year-old waits 72 minutes on the IRS phone line about a missing refund. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0085960)
- A 49-year-old drives 35 miles there and back to take a friend to an appointment. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0059874)

![The Activity panel's chips switch off purchases, income, bills and failures one at a time, until only public services (violet dashed paths) and unpaid work (white dotted paths) cross the miniature town on a September weekday morning.](readme-media/03-beyond-money.gif)
<!-- END features-opening -->

## Why I made this

The private sector often focuses on dollars, cents and quarterly profitability. My history and liberal arts background, and my MBA in sustainability with its triple bottom line, push me to look wider, including at unpaid labor and government services.

There is a banking reason too. Transactions are the material product design works on, and I design banking products. Looking across a city's day of transactions is a way to see what people are trying to get done: the bill that drafts before the paycheck lands, the card that declines at the pharmacy, the errand that eats an afternoon.

I hope it gives researchers, teams and historians ideas about what large language models can produce, and how to build richer views into the stories we tell.

This doesn't replace research with real people. It's a way to explore what public research says and find questions worth checking.

## How it was made

A simulator produces the records. People, households, employers and bills come from a seed, and each day is settled minute by minute against every household's money. Claude Fable 5.2 wrote the first simulator and generated the first day. Claude Opus 5.5 wrote v2, and Claude Opus 5.6 rebuilt it on December 28, 2026, for the days the site now shows. Its rates are set from 45 public datasets. Claude also hand-wrote 820 detailed records (500 in v1, 320 in v2). Jason James had the idea, framed it and made the design decisions; Claude built the viewers under his direction. Layout and interaction questions are settled first with quick wireframes in the conversation, and only the chosen direction is built at full fidelity, which keeps model use down ([decision 5.6](story/decisions.md#56-wireframes-in-the-chat-before-full-renders)).

The city's map comes after the simulation, not before it. A separate step lays out the streets and buildings ([the city plan as data](reference/medianville-city-plan-data.md)), and another gives every household and organization a place in it, using only facts that are the same on every day, so an address never changes between days and no random numbers are drawn ([decisions 2.13 and 5.7](story/decisions.md#213-addresses-are-drawn-after-the-simulation-with-no-randomness)). A record's travel miles come from the simulator's table of distances between districts, so they can differ from distances on the map until trips are routed on the plan. Every view draws the plan: Full scale and the map sheet as it is, and the Miniature on a 24 × 18 board with one building for each representative.

<!-- BEGIN features-body -->
## The city

**One city in every view.** The Map, the Miniature, Full scale, the systems lens and Data describe the same valley city, drawn from one city plan: the same places, the same names, the six districts in their cells with the Ash River, the creeks, the rail, the interstate, the spur and the Parkway between them.

**Two cities: Miniature and Full scale.** The switch (or M) moves between two cities over the same day. The **Miniature** opens first: the valley city on a 24 × 18 board, where one home stands for about 150 households and one place for about 20 organizations, so the whole day fits on one board. **Full scale** puts every household in its own home and every organization at its own address, across the whole county: the six districts, the Ash River, the interstate, the farms. It downloads only when you first switch to it.

![Full scale at noon on September 1, on High quality: Downtown's brick and glass towers among rowhouses, shops and a church, from above, with a small flag at each place where an attempt stopped in the last few minutes and one larger, numbered flag close by, the district tabs along the top with Downtown chosen, the minimap in the corner and the Activity panel on the right.](readme-media/08-full-scale.webp)

**People and cars are real trips.** Every walker, car and paratransit van is a record with a travel mode, routed along the plan's streets, and no other car or van moves: there is no filler traffic in either city. Tap one to open its record; it shows the person's age, and strollers, canes and wheelchairs appear only where the data calls for them.

**Records and households.** Open a record to see who paid whom, how, whether it worked and the job someone was trying to get done, then see the household's whole day. Help from another household is in the same list, marked, with the person who gave it a tap away; a filter shows everything, the household's own records or the help alone ([5.18](story/decisions.md#518-help-from-others-is-part-of-a-households-day)). "Something look off?" at the end of a record sends feedback about it, and **Feedback** beside About sends anything else ([6.11](story/decisions.md#611-feedback-opens-over-the-city-and-has-its-own-page)).

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#record=R0197562)

[Try it: Miniature →](https://medianville.jasonjames.works/?intro=0) · [Try it: Full scale →](https://medianville.jasonjames.works/?intro=0#view=full) · [Try it: the map →](https://medianville.jasonjames.works/?intro=0#view=map)

**The board.** Each district is in its own era's buildings (rowhouses and towers Downtown, ranches in the inner suburbs, builder plans in the outer suburbs, mill cottages in Ashford Mills, farm-town houses in Dunmore, farmsteads in the open country), and what each building stands for is printed on the board. The out-of-town places sit on the collar at the State Road, and a grid of A to X across and 1 to 18 down runs along the edge. A soft focus blur gives it the look of a tabletop model; View settings (bottom right) turns it off. A Flows button draws ribbons between the districts for the day so far, by records, money or failures. Turn, tilt and zoom it; trees sway in the wind, and clouds cast slow shadows by day.

**Names on the Miniature.** Districts, communities and landmarks are named on chips pinned to the board by thin stems. The chips scale with the board, from 6 to 40 px, and the lower-ranked names give way where they would overlap ([3.57](story/decisions.md#357-miniature-labels-scale-with-the-board-clamped-640-px-lower-ranks-give-way), [3.58](story/decisions.md#358-miniature-labels-pinned-chips)).

![The Miniature around noon with its names on chips: Flows opens and shows Records, ribbons run between the six districts as the board is zoomed out, and the folded-map button then opens the printed map sheet of Downtown over the city.](readme-media/01-city.gif)

**Going between them.** Zoom the Miniature all the way in and “See this street in Full scale” takes you to that street; “Back to the Miniature” returns you to where you were. The clock, the day, the speed, the filters and whatever is open come with you, and the other city aims at the same part of town: choose a household in Full scale and the Miniature rings the home that stands for it ("This home stands for 150 households, including H00002"). Sound is off until you turn it on: a quiet city, and a pluck for each record. In Full scale it is the place you're in, with the cars and buses near you, each on its own side, the river, the leaves, and birds or crickets by the date and the hour, all growing distant as you rise ([3.114](story/decisions.md#3114-in-full-scale-you-hear-the-place-you-stand-in)).

**How they move.** In Full scale on Balanced and High the camera follows the one you tap for a few seconds, and walking legs are drawn ([3.37](story/decisions.md#337-movers-are-records-in-motion-in-both-cities)). Full scale also draws the walks a record implies but doesn't list (the way home, the walk to and from a bus stop, the walk from a Downtown parking space), each as that record's own person, so a tap opens the record and no one is invented ([#255](https://github.com/jas0nmjames/playground/pull/255)). Cars drive from the curb beside the home to the curb beside the place, round their corners, turn about their wheels and keep their distance; a driver who parks and walks parks first ([3.70](story/decisions.md#370-cars-drive-a-line-of-their-own-and-turn-about-their-wheels)). The one exception is Full scale's **background crowd** on Balanced and High: people on the sidewalks who are not records, there so the streets don't read as empty, as many as a district and hour suggest (a look, not data). Record walkers carry a small diamond in their record's color, a tap on a crowd figure says what it is, and View settings turns the crowd off ([3.68](story/decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour)).

**Buses keep a timetable.** Six city routes leave the Transit center every 30 minutes, from 5 a.m. until just before 11 p.m., and school buses run on school days. Tap a bus to see its route and the ride records that fit it. The bus itself is not a record: its route and times were designed for this city, and a ride's record doesn't say which bus it was, so riders are matched by the stop nearest their home and by time ([3.89](story/decisions.md#389-every-bus-meets-downtown-and-its-riders-are-matched-not-recorded)).

**Full scale's light and detail.** The sky follows the camera and lights the city with the sun: sky and hemisphere light, exposure and a grade on every quality level, the same look as the era kits lab, and cameras that keep the sun behind or beside you ([3.46](story/decisions.md#346-full-scale-takes-the-era-kits-labs-light), [3.47](story/decisions.md#347-cameras-keep-the-sun-behind-or-beside-them)). On Balanced and High, yard trees are the lab's lobed trees ([3.48](story/decisions.md#348-full-scales-yard-trees-are-the-labs-lobed-trees-on-balanced-and-high)), buildings carry the name of the landmark or organization that is there, the same name as in the records ([3.85](story/decisions.md#385-the-street-at-eye-level-signs-name-who-is-there-and-cars-look-like-cars)), streets have name blades, failure flags stand at the door or bus stop when you are on the street ([3.86](story/decisions.md#386-on-the-street-failure-flags-are-real-flags)), cars come in seven kinds, parking lots are about half full, windows have sills and muntins, porches have their own forms, and wires run between the poles ([3.36](story/decisions.md#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires)). About half of Fox Hollow's houses show owner changes (porches, sheds, fences, solar panels, new door colors) ([3.31](story/decisions.md#331-full-scale-the-sky-follows-the-camera-districts-frame-inside-the-detail-range-the-miniature-fades-out), [3.32](story/decisions.md#332-fox-hollow-owner-changes-and-grown-trees-on-balanced-and-high)). Era kit detail on Balanced and High: Downtown's fronts, storefronts, street trees and warmer night windows; Open country's farmsteads, barns and fence lines; Fox Hollow's fronts and garage doors; Ashford Mills' porches, owner colors and roof wear; Dunmore's porches, garages and gardens; Larkin Avenue's dormers, fences and back yards; street light pools at dusk ([3.60 to 3.66](story/decisions.md#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)).

![Full scale on High quality at noon, Downtown: the camera comes down over leafy yards and rowhouse roofs to a person's eye height on Market Street, with cars parked along both curbs and activity paths overhead, and moves a little way along it.](readme-media/08-full-scale.gif)

**Moving around Full scale.** Drag (or swipe two fingers on a trackpad) to pan, scroll a mouse wheel or pinch to zoom, and turn and tilt with the right mouse button, with Shift held or with two fingers, as in the Miniature. Both cities zoom toward your fingers or cursor. Zoom past 40 m for street level: the zoom glides toward the spot you aim at and leaves you facing along the street, and there you walk. Drag down (one finger or the mouse) to go forward, up to go back and sideways to turn; a flick keeps you going, and buildings block the way. At eye level, zooming in walks on too. Two fingers, or a right-button or Shift drag, still look up and down. Back up (or B) lifts you out ([3.101](story/decisions.md#3101-a-street-landing-faces-somewhere-to-walk), [3.95](story/decisions.md#395-on-the-street-one-finger-walks), [3.72](story/decisions.md#372-one-set-of-movement-rules-for-both-cities-zooming-below-40-m-glides-toward-the-spot-under-the-cursor)). The district tabs along the top (a chip on smaller screens, or keys 1 to 6) fly to and frame Downtown, the Inner suburbs, the Outer suburbs, the Satellite city, the Rural town or Open country. Tap a building for its details: today's records there by kind, failures and why, a histogram by hour, where its visitors came from, and a line of history from the systems lens. View settings (bottom right) set the quality (Light, Balanced or High) and the focus blur. If a record, a household or a place is open when you switch to Full scale, the camera goes there. The letter and number keys work while the city has the focus, not while you are on a button or in a field. Full scale opens on High. If the frame rate stays low it steps down a level and says so, for that visit only; only a choice you make in View settings is remembered, and a phone that crashed on its last visit opens on Light and says so ([3.59](story/decisions.md#359-full-scale-opens-on-high-automatic-drops-arent-remembered)).

**The map.** Each city has one map control in the same corner: in Full scale, a live minimap with your view as an orange box (a plain folded-map icon button on phones); in the Miniature, the same icon button. Both open the same full map sheet, drawn from the city plan as a printed sheet, with every record in flight at its real addresses, a small flag where an attempt stopped (larger, with the count, as you zoom in), the key, street names as you zoom in, the county line and "Distances not to scale". The day keeps playing while it's open. Tap a place for Fly here; Esc, Back or the browser's Back button returns you to where you were ([3.104](story/decisions.md#3104-the-browsers-back-button-closes-what-is-open)). By keyboard, Tab past the map’s buttons to a list of the failures showing now, nearest first, then the districts, neighborhoods and landmarks. A missed bus has a marker of its own, a bus sign, here and, up close, in Full scale: at a stop placed on the main street nearest the home, because the records don't name a stop. Without WebGL, the map sheet is the page.

![The map sheet opened over the Miniature at noon: a printed sheet of Downtown with its neighborhoods (Northside, Riverfront, Foundry District, Old Depot, Midtown, College Hill), the Ash River, the rail, the I-361 spur toward Garfield Park in the inner suburbs, a small flag at each place where an attempt stopped in the last few minutes, with the key at the lower left and a Close button at the top right. The Activity panel and the timeline stay on screen.](readme-media/09-map-sheet.webp)

**Playback speed.** The day opens at 7:32 a.m. (a little later when the sun rises late), playing at 1×, which is real time ([3.100](story/decisions.md#3100-the-day-opens-at-732-am)). 10×, 100× and 1000× go faster from the moment you're at; 1000× plays the whole day in about a minute and a half.

![Playback at 1×, real time, at 7:41 a.m. on September 1, when the city is taking children to school; the pointer switches to 100× and then 1000×, and drags the timeline into the afternoon.](readme-media/04-speed.gif)

[Try it →](https://medianville.jasonjames.works/?intro=0)

**Change the day.** The baseline Wednesday plus 18 other typed days of 2027, including a winter storm, a heat wave, tax refunds and Social Security Wednesdays. With the keyboard, the arrow keys move through the list and Enter opens the day.

![The day menu opens under the day control and lists v2's 19 days and v1's March 3. Choosing Tuesday, January 19, the winter storm, takes the city from a green September to snow, with more failures by the same hour.](readme-media/05-days.gif)

[Try it: winter storm →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-01-19)

**Each day's own look.** Both cities follow the date: when the sun rises and sets, whether the trees are bare, green or turning, and what stands in the fields. The January storm brings snow, and the July heat wave brings haze and dry lawns ([3.87](story/decisions.md#387-each-day-has-its-own-sun-season-and-weather)). The simulator only says "storm" or "heat", so the snow, haze and leaves are drawing choices, not data.

**Lights that follow the records.** After dark, homes without power are dark for as long as their outage record says, businesses go dark when they close, and homes with a night worker keep other hours ([3.93](story/decisions.md#393-the-citys-lights-follow-the-records)). Which window is lit, and how many by the hour, are drawing choices.

**Find.** Look up a transaction by its words ("missed bus"), a person by what they do ("nurse", "lawyer"), or a place, street or address, across the whole day. People have no names here ([3.76](story/decisions.md#376-find-looks-up-transactions-and-people-not-only-places)). Before you type, it offers two ways in: **What worked** (a second try that went through, help from someone, a scam that was spotted, money that came back) and **What got in the way** ([3.79](story/decisions.md#379-find-offers-what-worked-beside-what-got-in-the-way)).

**Compare the districts.** A district's details say which reasons for failure are more or less common there than elsewhere, and open the data explorer grouped by district over the same hours ([3.77](story/decisions.md#377-a-districts-details-say-how-it-compares-by-reason)).

**What was in the cart.** A grocery record opens with an itemized receipt, and a trip paid partly with SNAP shows both halves on one receipt, with an S on what SNAP covered. The total is the record's; the items are an estimate that adds up to it, at U.S. average prices from the Bureau of Labor Statistics, adjusted for small packages and for the date ([3.90](story/decisions.md#390-a-grocery-record-opens-with-an-itemized-receipt)).

**When trust breaks, and who repairs it.** Some records are about trust: a card charge nobody made, a scam, a theft from home, a paycheck that comes up short. Each opens as a ledger of what was lost and what came back, then what happened next. A loss nobody made good is shown that way ([3.80](story/decisions.md#380-a-trust-record-opens-as-a-ledger-then-what-happened-next)). What these records leave out is listed under "What's real and what isn't".

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#record=R0191276)

## Data explorer

Records, households, people, organizations and a summary, with filters, search, group-by and CSV download. *What worked* and *Trust* have filters of their own. *Didn't work* counts what the run's summary calls a failure, 7,006 on the baseline day: the 6,637 failed attempts (the Kind of record filter's *Failed attempt*) plus 369 records of other kinds that ended declined, abandoned, failed or rescheduled, or that paid a scammer. The Activity panel's Failures in the city count the same 7,006.

**Compare a day with an ordinary weekday.** The Summary says what was breaking and what was working more than usual on the open day, and which district changed most ([3.81](story/decisions.md#381-a-days-summary-sets-it-next-to-an-ordinary-weekday)). Below that, all 19 days show at once on one subject, such as *Not enough money*, and each opens its own comparison ([3.82](story/decisions.md#382-all-19-days-at-once-one-subject-at-a-time)).

![The data explorer on the baseline day. Ticking Didn't work narrows 219,013 records to 7,006, and the first of them, a streaming subscription abandoned at 12:30 a.m. for lack of money, opens in a side sheet with its job statement, parties and money.](readme-media/06-explorer.gif)

[Try it →](https://medianville.jasonjames.works/explorer/)

## Systems lens

The lens builds on "societal context", which Donald Martin Jr. advocates for: people, places and problems are shaped by shifting social, cultural, historical, political, economic and environmental conditions. It maps one block per district, in six layers: today, economic, political, built and natural, social and cultural, historical. The circumstances are composites of documented US patterns, and the loops are hypotheses, not findings.

![From household H17413's day, Open in systems lens opens the lens over the paused city, on Larkin Avenue across the inner suburbs. The Layers button opens the list, and pointing at each of the six layers, from Today down to Historical, lifts it in the drawing.](readme-media/07-lens.gif)

**What helped, and where the selected record sits.** A switch in the lens shows what hurt a place, what helped it, or both: each block lists housing vouchers, help between households and other things that absorbed a friction beside the ones that caused it ([4.10](story/decisions.md#410-what-helped-behind-a-switch-in-the-lens-dec-16-2026)). On a phone the lens is a full-height stack with a bottom sheet ([4.12](story/decisions.md#412-on-phones-the-lens-is-a-full-height-stack-with-a-bottom-sheet-dec-16-2026)). On a laptop its layers and loops sit in a drawer behind a Layers button, which leaves the drawing more room ([4.13](story/decisions.md#413-on-laptops-the-lenss-tools-ride-in-a-drawer-dec-23-2026)). A tablet gets the first when it is upright and the second on its side ([4.18](story/decisions.md#418-between-a-phone-and-a-laptop-the-lens-fits-the-windows-shape)). In the Miniature, the selected record's or household's block is outlined on the board, or its district's cells when the record is off the blocks, and the Open in systems lens button shows the counts per layer ([4.11](story/decisions.md#411-lens-blocks-on-the-miniature-an-outline-for-the-selected-record-the-board-as-the-lenss-today-plate-dec-16-2026)).

**Beside the city, in Full scale.** Select a transaction or a household on a mapped block and the block's homes are tinted inside an outline. Open in systems lens then opens a panel beside the street, a half-height sheet on a phone, and the city plays on. It lists the layers around that transaction. Pick one that touches a building, a road or an area, and the camera goes there and lights it in the layer's color. History is told in the panel and never written on the streets, and Open the full stack brings up the whole drawing ([4.15](story/decisions.md#415-in-full-scale-the-lens-opens-beside-the-live-city)).

[Try it →](https://medianville.jasonjames.works/#lens=larkin/district)

## Externalities

**Externalities**, in the header, is about how a day's transactions affect people and places that had no say in them: polluted air, lost sleep, less time for each other. It lists 34 harms in five groups (pollution, using up what can't be replaced, relationships and community, health, and fair markets and power): who carries each, what could build it back up, a source where one has been checked, and links to the day's records where there are any ([6.12](story/decisions.md#612-externalities-have-a-page-of-their-own)).

[Try it →](https://medianville.jasonjames.works/externalities/)

## For agents and LLMs

Start at [llms.txt](https://medianville.jasonjames.works/llms.txt). Plain-markdown pages cover the method, data dictionary, runs and districts, and "Copy for AI" copies a record with context. Data is CC BY 4.0; cite it as synthetic.

How it's built: [`llms.txt`](llms.txt) is written by hand, with the provenance note to say once at the start of a session. [`agents/`](agents/) holds the Markdown pages (the About page, a data dictionary for every table, every run with its README and summary, the districts and the March month), and [`llms-full.txt`](llms-full.txt) is all of it in one file; every page starts with a line pointing back to `llms.txt`. `tools/build_agent_pages.py` (standard library only) writes `agents/`, `llms-full.txt` and the About page's schema.org Dataset from the About page, the run zips, the manifest, `systems-lens/blocks.json` and the month run record; run it after changing any of them and commit what it writes, since `sim/tests/test_agent_pages.py` fails when a page is stale. Agents bring their own compute: the day zips are linked on GitHub (`raw.githubusercontent.com`), not on this site, [`robots.txt`](robots.txt) keeps crawlers off the zips, and [`_headers`](_headers) serves the agent files as Markdown. Every page links `llms.txt` as **For agents** and in its head as `rel="alternate"`, and the viewer's intro ends with a line for agents.

## What's real and what isn't

- **Real:** national rates and program rules, and federal program names such as the IRS, Medicare and SNAP.
- **Invented:** every person, household, business, local agency, church and street.
- **Composite:** the systems lens blocks.

Main limits:
- Households, jobs and pay are drawn from shares and medians in the Census Bureau's 2024 American Community Survey and other national surveys. No real household or person is copied ([how](reference/medianville-simulator-v3.md)).
- Race and ethnicity are one factor among many in how a household's day goes. Income makes the biggest difference: over the year, 3.7% of attempts fail in the fifth of households with the lowest incomes, and 0.7% in the fifth with the highest. Race comes in where national surveys find a gap: the jobs people hold, their pay, owning a home, having a bank account, and savings and credit. The gaps come out close to the real ones or a little smaller: 1.9% of white households have no bank account, 9.0% of Black and 7.7% of Hispanic households, against 1.9%, 10.6% and 9.5% in 2023 ([FDIC](https://fdic.gov/household-survey/2023-fdic-national-survey-unbanked-and-underbanked-households-report)). No rule makes a purchase fail because of race. But with lower pay, fewer bank accounts and less money within reach, 2.0% of attempts fail in households headed by a Black person and 1.9% in Hispanic ones, against 1.1% in white ones. Among households with similar incomes that gap is smaller, but still there. The surveys say how large a gap is, not why it is there; the systems lens carries the history. Small groups, such as Native households (262 here), swing from run to run ([audit](reference/medianville-equity-audit.md#56-the-final-rebuild-dec-28)).
- The [source bias audit](reference/medianville-equity-audit.md) lists whom the sources miss: no finding covers Native people, nativity and language are thin, and some group cuts are used only as overall rates ([table](sources/bias_audit.csv)).
- The trust records cover card fraud, scams, theft from homes and cars, and paychecks that come up short. They leave out violent crime, vandalism, accounts opened in someone's name, store losses, check, investment, title and contractor fraud, people in group quarters, and any effect of discrimination on fraud, credit or policing. Theft differs only between urban, suburban and rural places, never by race, income or district. Shorted pay is a partial count: its rate covers pay below the minimum wage and misses unpaid overtime and tips. Police appear only as a place to report a theft ([5.17](story/decisions.md#517-what-the-crime-fraud-and-trust-work-covers)).
- Each typed day is simulated on its own; only the March month carries bills and loans forward.

- The items on a grocery receipt are not in the data. The city makes them up when a record opens, to match the record's total, from 27 foods the Bureau of Labor Statistics published an average price for in November 2026 ([prices](sources/derived/bls_average_prices_2026-11.csv)). Two estimates adjust those prices: a small package costs more per ounce, and prices follow the Department of Agriculture's forecast to the day's month ([how](sources/derived/receipt_price_index.csv)). What those can't fill is one line, "Everything else".
- Help between households is in v2: four kinds of unpaid help (caregiving visits, help to another household, neighbor help, volunteering), counted in hours, with a replacement value labeled as an estimate ([design](reference/medianville-help-jobs-design.md)). Since the Dec 23 rebuild, so are money from family after a bill falls short and a relative or neighbor covering a sick child's day ([5.14](story/decisions.md#514-the-published-days-are-rebuilt-with-the-next-simulator-run-dec-23-2026)). Savings circles, mutual aid and appointments missed for lack of a ride joined them in the Dec 24 rebuild ([5.19](story/decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)). No national count of savings circles or mutual aid groups exists, so how many people belong to one is an estimate, set low.
- Positions in the animated city are approximate: one home stands for about 150 households.
- Travel miles are estimated from the distance on the map between two addresses, so a trip's drawn route can differ from its miles.
- The city has no stoplights, so cars queue only at corners, and at a few sharp forks a car swings round faster than it would in life.

What the model can't see yet (money between households, the costs to the planet, wealth, history as an input, time beyond one day, people in no dataset, meaning and relationships, real places) is written out on the [About page](https://medianville.jasonjames.works/about/#blind).

The full list is on the [About page](https://medianville.jasonjames.works/about/).
<!-- END features-body -->

## What's next

Since v8, the city got closer. Each day has its own sun, season and weather ([3.87](story/decisions.md#387-each-day-has-its-own-sun-season-and-weather)), buses run ([3.89](story/decisions.md#389-every-bus-meets-downtown-and-its-riders-are-matched-not-recorded)), windows light up and go dark by the records ([3.93](story/decisions.md#393-the-citys-lights-follow-the-records)), one finger walks down a street ([3.95](story/decisions.md#395-on-the-street-one-finger-walks)), and the suburbs have their neighborhoods from 1965 to 1990 ([3.88](story/decisions.md#388-the-196590-growth-era-is-built-along-the-roads)). In Full scale the Systems lens opens beside the live city ([4.15](story/decisions.md#415-in-full-scale-the-lens-opens-beside-the-live-city)). Behind it, the 19 published days were rebuilt with households, jobs and pay drawn from national surveys ([2.14](story/decisions.md#214-the-people-their-jobs-and-their-money-are-drawn-again-from-national-surveys)) and with the gaps by race and sex those surveys measure ([2.15](story/decisions.md#215-gaps-by-race-and-sex-are-modeled-one-mechanism-at-a-time)). Four checks of the result are published, with what they missed ([2.16](story/decisions.md#216-four-checks-of-the-finished-city-with-the-misses-published)). What it cost to make is on [the impact page](impact/).

The current plan and its status table are in [the Medianville project plan](reference/medianville-project-plan.md).

This is what I'd like to do with it next, in no particular order:
- Rides home by car and bus drawn like the walks, and people who linger where they went.
- A triple bottom line overlay: people, planet, profit.

## History

The work is told as milestones, each with its own chapter in [the story](story/). How I directed the design, from labs and wireframes to the final picks, and what I noticed by using the city are in [Made by eye](story/made-by-eye.md). Two axes ([decision 5.8](story/decisions.md#58-two-axes-viewer-versions-and-milestones)): viewer versions (v1, v3 to v9) name tags and archive folders; milestones (M1 to M9) are the plan and the story, and the table maps one to the other. Data runs keep their own version numbers.

| Milestone | Shipped as | Viewer | Data run | Data plan phases |
|---|---|---|---|---|
| [M1 One day](story/01-one-day/) | v1 | v1, the first viewer ([archived](archive/)) | v1: `halvern_2027-03-03.zip` | — |
| [M2 Miniature and Map](story/02-miniature-and-map/) | v3 | v3 as first shipped ([archived](archive/m2-miniature-and-map/)) | v1 | — |
| [M3 Grounding in evidence](story/03-grounding-in-evidence/) | not released | — | v1, measured against evidence targets | 0, 1, 2 |
| [M4 The refined city](story/04-the-refined-city/) | v4 | v4, the refined city ([archived](archive/v4-refined-city/)) | v1 renamed: `medianville_2027-03-03.zip` | 3b (rename) |
| [M5 More time](story/05-more-time/) | v4 | v4, with the day menu | v2: 19 days and the March month | 3, 4, 5, "6"* |
| [M6 Refinements](story/06-refinements/) | v4 and v5 | v4, then v5 with Full scale ([release](https://github.com/jas0nmjames/playground/releases/tag/viewer-v5)) | v2 | — |
| [M7 Open to agents](story/07-open-to-agents/) | v4 and v5 | v4 and v5, with Copy for AI | v2, with pages for agents ([For agents](#for-agents-and-llms)) | — |
| [M8 The realistic city](story/08-realistic-city/) | v6 and v7 | v6, the realistic city ([archived](archive/v6-realistic-city/)): the Miniature on A5, one city across every view, Full scale lit like the era kits lab; then v7 ([archived](archive/v7-city-with-crowd/)), the same city with its crowd, the lens switch, help between households and the equity audit | v2, on plan-v2 | — |
| [M9 Work, trust and community, and a city refined](story/09-work-trust-and-community/) | v8 and v9 | v8, "Work, trust and community, and a city refined" ([archived](archive/v8-work-trust-and-community/)): cars that drive and turn, the day's real walks, one set of movement rules, people and organizations in the city, and when trust breaks and who repairs it; then v9, "Street by street, season by season: people and their odds in finer detail" | v2, rebuilt for each release | — |

\* [#82](https://github.com/jas0nmjames/playground/pull/82), the systems lens's district tier, shipped as "phase 6" of v2; the data update plan's own phase 6 is still to come.

No viewer v2 shipped; the numbering skips it. v4 to v9 are dated 2026-11-26, 2026-12-03, 2026-12-09, 2026-12-17, 2026-12-26 and 2026-12-28.

**Viewer builds.** Tags and archive folders are named for these; the milestones above are the plan and the story.

| Viewer | Commit | Shipped | What it is | Where |
|---|---|---|---|---|
| v1 | [`2379e72`](https://github.com/jas0nmjames/playground/commit/2379e72) ([#54](https://github.com/jas0nmjames/playground/pull/54)) | 2026-11-17 | The first viewer: the first day, drawn as lights on an abstract map | [Archive](archive/) · [`medianville-m1-one-day`](https://github.com/jas0nmjames/playground/releases/tag/medianville-m1-one-day) |
| v3 | [`9e0865e`](https://github.com/jas0nmjames/playground/commit/9e0865e) ([#57](https://github.com/jas0nmjames/playground/pull/57)) | 2026-11-17 | Miniature and Map as first shipped: two views of one small city | [Archive](archive/m2-miniature-and-map/) · [`medianville-m2-miniature-and-map`](https://github.com/jas0nmjames/playground/releases/tag/medianville-m2-miniature-and-map) |
| v4 | [`5e6fab7`](https://github.com/jas0nmjames/playground/commit/5e6fab7) ([#143](https://github.com/jas0nmjames/playground/pull/143)) | 2026-11-26 | The refined city: the photographic Miniature that turns and tilts, the Map, sound, the systems lens, the explorer and the day menu; the last build before Full scale | [Archive](archive/v4-refined-city/) · [`viewer-v4`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v4) |
| v5 | [`55b5d69`](https://github.com/jas0nmjames/playground/commit/55b5d69) ([#159](https://github.com/jas0nmjames/playground/pull/159)) | 2026-12-03 | Full scale, the map sheet, the board edge, the touch fix and the static phone map icon; latest until v6 | [Archive](archive/v5-full-scale/) · [`viewer-v5`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v5) |
| v6 | [`79726fb`](https://github.com/jas0nmjames/playground/commit/79726fb) ([#176](https://github.com/jas0nmjames/playground/pull/176)) | 2026-12-09 | One city, A5, the valley city, in every view; the Miniature on a 24 × 18 board with labels and Flows; movers made from real trips; Full scale lit, with signs, lobed trees and seven car types, opening on High; latest until v7 | [Archive](archive/v6-realistic-city/) · [`viewer-v6`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v6) |
| v7 | [`e8e3dca`](https://github.com/jas0nmjames/playground/commit/e8e3dca) ([#233](https://github.com/jas0nmjames/playground/pull/233)) | 2026-12-17 | The same city with its crowd: Full scale's background walkers (record walkers marked), glass towers lit pane by pane, the lens's What hurt / What helped / Both switch and its blocks on the Miniature, the lens stack on phones, the map sheet's A–X / 1–18 grid, help between households in the published days, and fixes for iPhone taps and two-finger drags; latest until v8 | [Archive](archive/v7-city-with-crowd/) · [`viewer-v7`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v7) |
| v8 | [`adee68a`](https://github.com/jas0nmjames/playground/commit/adee68a) ([#293](https://github.com/jas0nmjames/playground/pull/293)) | 2026-12-26 | The same city, refined: cars that drive kerb to kerb and turn through their corners, the day's real walks home, to bus stops and from parked cars, one set of movement rules for both cities, Open country's fields and farmsteads, a way from a person or an organization to their day in the city, the lens's locator on the Miniature, a welcome card that follows one household and a 7:30 AM opening, a way from the Miniature to the same street in Full scale, deep side panels that close from any depth, the impact page, Find for transactions and people, the Externalities page, a feedback form, records of when trust breaks and who repairs it, more community help, a broader mix of jobs, and the 19 published days rebuilt for it; latest until v9 | [Archive](archive/v8-work-trust-and-community/) · [`viewer-v8`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v8) |
| v9 | [`dba7d97`](https://github.com/jas0nmjames/playground/commit/dba7d97) ([#320](https://github.com/jas0nmjames/playground/pull/320)) | 2026-12-28 | The same city in finer detail: each day's own sun, season and weather, city and school buses, lights that follow the records, streets you can walk with a finger, neighborhoods from 1965 to 1990, the Systems lens beside the live city, itemized receipts, days compared side by side, and the 19 published days rebuilt with new households and with measured gaps by race and sex. **Latest.** It gets a frozen copy in the archive only if another version replaces it | [`viewer-v9`](https://github.com/jas0nmjames/playground/releases/tag/viewer-v9) · [the viewer](./) |

[M0 The idea](story/00-the-idea/) came before any of it, and [Next: mining for projects](story/next-mining-for-projects/) is the goal still ahead. No viewer v2 shipped: the second round was a set of visual-direction prototypes in the Claude app, and the chosen direction became v3. The [archive](archive/) keeps the frozen viewers; they change only in their relative paths and an "Archived version" link back to the latest. The city was called Halvern before 2026-11-20, and the archives keep that name.

### Data runs

| Data run | File | Status |
|---|---|---|
| v1: Wednesday, March 3, 2027 | `data/halvern_2027-03-03.zip` | Frozen as shipped. The archived viewers load it. |
| v1, renamed | `data/medianville_2027-03-03.zip` | The same run with only the city's name changed, written by `tools/rename_run.py`. The latest viewer and the explorer list it in their day menu as v1. |
| v2: the evidence update | `data/runs/v2/medianville_<date>.zip`, 19 days listed in `data/runs/manifest.json`; simulator in `sim/` (the `medianville_sim` package), with help between households (plan U5) | Current, rebuilt 2026-12-24 (first packed 2026-11-21 at `dd0e6b6`). The baseline day (Wednesday, March 3, 2027, with 320 hand-written records) and the 18 typed days that stand for 2027. The latest viewer and the explorer open the baseline day; `?run=<id>` or the day menu opens another. See the [data update plan](story/03-grounding-in-evidence/medianville-data-update-plan.md) and the [close reading](story/05-more-time/medianville-v2-close-reading.md). |
| v2, phase 4: March 1–31, 2027, carried day to day | GitHub Release `medianville-v2-month-2027-03`: [download (about 460 MB), not needed to use the site](https://github.com/jas0nmjames/playground/releases/download/medianville-v2-month-2027-03/medianville_2027-03_month.zip) | Built 2026-11-20 and rebuilt 2026-11-21 on the frozen simulator: 5.7 million records with the chains across days (unpaid bills, shutoffs, overdrafts, payday and title loans). The pages never load it. Checks and summary in `sim/evidence/results/v2_month_2027-03/`; see the [month run record](story/05-more-time/medianville-2027-03-month-run-record.md). |

## Running them locally

No build step. Serve the folder, then open `/` for the latest viewer, `/systems-lens/` for the systems lens, `/explorer/` for the data explorer and `/archive/` for the archived viewers:

```bash
python3 -m http.server 5181 --directory mapping-synthetic-transactions
```

Opening an `index.html` as a file can't fetch the data, so each animated page then plays its placeholder day, and the explorer says it couldn't load the run. The Miniature also needs internet access for its fonts.

The README's GIFs (`readme-media/`) are taken the same way, from a local server of this folder, with the Google Chrome on this computer and nothing to install. From this folder:

```bash
node tools/capture_readme_gifs.mjs
```

That retakes the eight GIFs (01 to 08, Full scale included) at 1280 × 800, written 800 px wide at 10 frames a second. Name some to retake only those (`node tools/capture_readme_gifs.mjs 02 05`), or name `stills` for the three still pictures and `preview` for the playground page's hover video, `preview.mp4`. `--frames DIR` saves about one frame a second of each GIF, read back from the file, to look at. No page on the site loads the GIFs.

A computer without a graphics card draws the city at about one frame a second. Add `--stepped` there: the page's clock then waits for each frame, so the recording is as smooth as on a fast computer (`preview` always needs it, and ffmpeg). In a cloud session on Linux:

```bash
CHROME_PATH=/path/to/chrome CHROME_FLAGS="--use-angle=swiftshader --enable-unsafe-swiftshader --no-sandbox" node tools/capture_readme_gifs.mjs --stepped gifs stills preview
```

Everything was last retaken on December 28, 2026, from viewer v9. Scenes about the city are on September 1, the day the site opens on; the household, the lens and the data explorer are on March 3, the day the figures here are counted on.

The social video (a silent, square cut of the features for LinkedIn, with captions and GIF loops) is rendered by `tools/capture_social_video.mjs`; it needs Node 22 or later, Google Chrome and ffmpeg, and takes about six minutes. From this folder:

```bash
node tools/capture_social_video.mjs
```

It writes `social/out/` (git ignores it); the shots and options are in [`social/storyboard.md`](social/storyboard.md).

The site's pages load [Plausible](https://plausible.io/) for privacy-friendly analytics (no cookies). The viewer tests stub it so a blocked request can't fail a page-error check.


## Running the simulator

The v2 simulator needs Python 3.10 or later and numpy. From `sim/`:

```bash
python3 simulate.py --out out
```

That is one day (Wednesday, March 3, 2027, the full city, seed 20270303). `--date`, `--weather storm|heat`, `--households N` and `--seed N` change it. With `--days N` the city is carried forward day by day: balances, unpaid bills waiting to be retried, shutoff notices running out, overdrafts, payday and title loans, SNAP balances and the weeks' hours all carry (`sim/medianville_sim/carry.py`), and each day also writes `links.csv`, which ties records into chains across days. `--state-out` and `--state-in` save and continue a carried run; `--carry` carries a single day.

The March 2027 month (phase 4), its checks and its bundle:

```bash
python3 simulate.py --date 2027-03-01 --days 31 --out month
```

```bash
python3 evidence/month.py month evidence/results/v2_month_2027-03
```

```bash
python3 ../tools/pack_month.py month evidence/results/v2_month_2027-03 ../data/medianville_2027-03_month.zip
```

The typed-day year: `python3 evidence/checks.py run OUT --label TEXT`. Tests: `python3 -m pytest tests --run-slow`.

The published days (phase 5, rebuilt in U6; see the [run record](story/05-more-time/medianville-v2-run-record.md)): run the baseline day and each typed day into one folder (`simulate.py --out runs/2027-03-03`, then `--date D [--weather W] --out runs/D` for each day `evidence/typed_days.py` lists), then

```bash
python3 ../tools/pack_runs.py runs --commit "4c4cfc44 (U6: help between households and a new hand-written sample)"
python3 ../tools/retag_blocks.py
```

which writes `data/runs/v2/medianville_<date>.zip` and `data/runs/manifest.json`, the same bytes every time. The baseline day picks up the hand-written text from `sim/detailed_overrides.csv` by itself. `tools/sample_records.py` draws a stratified sample of a run as readable cards (the close reading) or one line a record (for writing); `tools/merge_detailed.py` merges `sim/detail_parts/part*.txt` into the overrides.

## What's in this folder

| Path | What it is |
|---|---|
| `index.html` | The latest viewer (v9): the Miniature and Full scale over the city plan, the map sheet each opens, the activity panel, playback, the systems lens overlay and the first-visit intro |
| `about/index.html` | The About page: what the project is, where it came from, how it was made, sources, limits and credits. Plain HTML and CSS. Its feature and limits sections are generated from `docs/features.md`. |
| `impact/index.html`, `impact/milestones.csv` | Environmental and societal impact: energy, carbon and water with ranges, the labeler note, open-source and data credits, and tokens per milestone. Plain HTML and CSS; the table's data is the CSV. Each new milestone adds a row to both |
| `externalities/index.html`, `externalities/externalities.csv` | Externalities: 34 harms in five groups, who carries each, what could build it back up, its source where one has been checked, and links into the data explorer. Written by `tools/externalities.py` from its list, `externalities/page.template` and the default run; run it again after a rebuild |
| `share.jpg`, `thumbnail.webp` | The image shown when the site's link is shared (the city, with one line of words), and the one on the playground's own page (the site): both on September 1 at 8:15 a.m. in Full scale, taken by `tools/capture_one_day.cjs` |
| `one-day/`, `tools/one_day.py`, `tools/capture_one_day.cjs` | Two families, one day of transactions: a small page to share, a split screen of two simulated families with about the same income, one tap at a time, with pictures of the city and no 3D. `?at=mortgages` opens it at that moment. `one-day/families.json` names the households and records; the first script writes the page from them and the day's data (`--find` lists other pairs), and the second retakes its pictures, both link previews and the six-page LinkedIn post (`social/out/`, not committed) ([decision 6.13](story/decisions.md#613-two-families-day-is-a-small-page-to-share)) |
| `docs/features.md` | The one source for the feature docs: the opening, the city, the data explorer, the systems lens, what's real and the main limits. `node scripts/build.js` (from the repository root) writes it into this README and `about/index.html` between their `features-` markers and into the viewer line of `llms.txt`; `node scripts/build.js --check` fails when they drift. Edit it, not the generated blocks. `tools/features.js` does the writing ([decision 6.9](story/decisions.md#69-the-feature-docs-have-one-source)). |
| `real-day.js` | Loads the run for the latest viewer and folds it onto its town (see below) |
| `lens-beside.js` | The Systems lens beside the city in Full scale: which entries the panel lists, where each one touches the city, and the panel's HTML |
| `receipt.js` | The itemized receipt on a grocery record and the steps of a card payment, both worked out in the browser when a record opens |
| `runs.js` | Reads `data/runs/manifest.json` for both viewers: which day to open (the manifest's `opens`, or `?run=<id>`) and the day menu |
| `sound.js` | The latest viewer's sound, generated in the browser with Web Audio; in Full scale it plays what `city/ear.js` finds around the camera |
| `archive/` | The frozen viewers, one folder each (v1, the first viewer; v3 as first shipped with its `real-day.js`; v4, the refined city, the last build before Full scale; v5, Full scale; v6, the realistic city; the last three each with their own `systems-lens/` and `explorer/`), each with its own README, and an [index page](archive/) that shows them side by side |
| `v1/index.html`, `v3/index.html`, `v4/index.html`, `v5/index.html`, `v6/index.html` | Redirects to the archive, so old links and bookmarks still work |
| `systems-lens/index.html` | The systems lens: the layers, callouts, loops and details sheet, with its prototype content built in |
| `explorer/index.html` | The data explorer: loading, tables, filters, search, group-by, detail sheets and summary, in one page |
| `systems-lens/directions.html` | The three directions tried first (Section, Exploded view, The Works), in their original hand-drawn style |
| `vendor/three-0.160.0/` | [three.js](https://threejs.org/) 0.160.0 (MIT), the part both cities use, as published on npm: the minified library, one addon and the license. The labs and the archived viewers still load it from jsDelivr |
| `fflate.js` | [fflate](https://github.com/101arrowz/fflate) (MIT), used by every page to unzip the run in the browser |
| `data/halvern_2027-03-03.zip` | The v1 run, frozen exactly as delivered under the city's first name: the data tables, the simulator, and the hand-written records. The archived viewers load this file. |
| `data/medianville_2027-03-03.zip` | The same run with only the name changed, in every file's contents and paths (`medianville/`). The day menu lists it as v1. |
| `data/runs/manifest.json`, `data/runs/v2/medianville_<date>.zip` | v2's published days: the baseline day and the 18 typed days, each a zip of the day's tables, the systems lens's blocks, the simulator, a README and `SHA256SUMS` (the baseline day also carries the hand-written text). The manifest lists every run, v1 included, with its size and SHA-256. |
| `data/runs/v2/tags-v2.1/<date>.csv`, `systems-lens/block-households.csv` | The systems lens's block households, pinned once from the baseline day, and for each v2 day the records whose block tags change because of it. The zips are not rewritten ([decision 4.8](story/decisions.md#48-block-households-pinned-once-living-on-their-blocks)); `runs.js` applies the sidecars where the viewer and the explorer read records. |
| `data/runs/v2/compare.json`, `tools/compare_days.cjs` | Each v2 day's counts (reasons, what worked, districts), so the data explorer can compare days without a second download, and the script that writes them |
| `data/plan/v3/` (and `data/plan/v2/`, `data/plan/v1/`), `tools/city_plan.mjs`, `tools/assign_addresses.py`, `tools/building_id_map.py` | The city plan as data (`plan-v3`, the valley city with its 1965–90 growth era; `plan-v2` and `plan-v1` kept beside it, with building id maps for old links): `county.json` for the coarse view and the minimap, buildings in 300 m chunks, and, drawn after the simulation, every household's address, every organization's site, the Miniature's representative buildings and a search index. See [the format record](reference/medianville-city-plan-data.md). |
| `tools/rename_run.py` | Writes the renamed copy from the frozen zip. Mapping the copy back gives every file of the original byte for byte; `sim/tests/test_rename_run.py` checks it. |
| `data/halvern/` | The frozen v1 package unpacked so it can be read on GitHub, without the four large tables (`records.csv`, 77 MB; `persons.csv`; `households.csv`; `household_ledger.csv`), which are only in the zip |
| `data/halvern/out/summary.md` | Counts, calibration against the anchors, fees, public dollars and the costliest frictions |
| `data/halvern/detailed_sample_500.csv` | The 500 hand-written records |
| `data/halvern/simulate.py`, `halvern_sim/` | The v1 simulator, frozen (Python 3.10+ and numpy). The package's own [README](data/halvern/README.md) explains how to re-run it for another date, a storm, or several days in a row. `sim/tests` checks that it still reproduces the zip byte for byte. |
| `sim/detailed_overrides.csv`, `sim/detailed_sample.csv`, `sim/detail_parts/` | v2's 320 hand-written records: the text keyed to the baseline day's record ids, the finished rows on their own, and the parts they were written in |
| `tools/pack_runs.py`, `tools/sample_records.py`, `tools/merge_detailed.py` | Pack the published days and write the manifest; draw samples to read or write; merge the hand-written parts |
| `sim/simulate.py`, `sim/medianville_sim/` | The v2 simulator, frozen for v2's hand-written records, with its tests (`sim/tests/`), evidence targets (`sim/evidence_targets.csv`) and typed-day checks (`sim/evidence/`). See the [data update plan](story/03-grounding-in-evidence/medianville-data-update-plan.md). `medianville_sim/carry.py` is what a run of several days carries from one day to the next (phase 4). |
| `sim/evidence/month.py`, `sim/evidence/month_targets.csv` | The month's evidence checks: its targets, the chains across days, and the typed-day targets over the month |
| `sim/evidence/results/v2_month_2027-03/` | The March 2027 month's `summary.md` and `evidence_checks.md`. The month itself is a Release download (above), not in the repo. |
| `tools/pack_month.py` | Packs a carried month into one zip, the same bytes every time, with a `SHA256SUMS` file inside |
| `evidence/` | The real-accounts research that came before the downloads: the human-evidence report (the first day scored against 69 real sources), its 69 sources, 76 findings and 25 quotes, and the prompt that produced them, with the later rounds (214 sources and 236 findings in all). The findings' `E` ids are the `evidence_ids` in `systems-lens/blocks.json`. |
| `sources/` | The download manifest and log, the tools that build `sources/derived/` from the raw downloads, and the derived tables the simulator reads. Raw files stay out of git. |
| `story/` | How the project was made, one folder per milestone: the documents behind it, the decision log and the screenshots, listed below |
| `tools/check_links.py` | Checks every link in the project's documents and pages, relative or to this repo on GitHub, play.jasonjames.works and medianville.jasonjames.works |
| `llms.txt`, `llms-full.txt`, `agents/` | The pages for agents and LLMs (see [For agents and LLMs](#for-agents-and-llms)); `llms.txt` by hand, the rest written by `tools/build_agent_pages.py` |
| `readme-media/`, `preview.mp4`, `tools/capture_readme_gifs.mjs` | The GIFs in this README; three stills, of the Miniature, Full scale and the map sheet (the About page shows the last two); the short video the playground's own page plays on hover; and the script that takes them all (see [Running them locally](#running-them-locally)) |
| `social/`, `tools/capture_social_video.mjs` | The social video: its storyboard (`social/storyboard.md`) and the script that renders it, with captions, an opening card, closing cards and GIF loops, into `social/out/` (not committed) |
| `feedback/` | The feedback form: its page, which Netlify Forms reads at each deploy, and the script that opens the same form over the city |
| `robots.txt`, `_headers` | Crawlers welcome everywhere but the zips; Netlify's headers for the agent files and the data |
| `LICENSE-DATA`, `CITATION.cff` | The CC BY 4.0 notice for the data and documents, and how to cite them (see [License](#license)) |

### The story and its documents

[`story/`](story/) tells the project as milestones and holds the documents behind it, each in the milestone that produced it:

- [The story](story/README.md): the arc on one page, with the version table and a line per milestone.
- [Design decision log](story/decisions.md): every decision behind the project, with why, what else was considered, what it costs, whose call it was and its milestone.
- **M0 The idea:** [Seeing the Margins: What a Representative American Day Reveals](story/00-the-idea/seeing-the-margins.md), the research white paper (why no real city stands in for the US, and what fragility, payment habits and government look like in an ordinary day), and [Synthetic Mid-America: City Design v0.1](story/00-the-idea/synthetic-mid-america-city-design-v0.1.md), the design of the city: districts, economy, transaction model, field visits, and the lenses used to read it.
- **M1 One day:** [the transaction generator prompt](story/01-one-day/medianville-transaction-generator-prompt.md) that generated the data; [how the day was built](story/01-one-day/medianville-build-approach.md): the method, what close reading of the sample caught, and what was left unfixed; and the [run record](story/01-one-day/medianville-2027-03-03-run-record.md): what the run produced and how close it came to each anchor.
- **M3 Grounding in evidence:** the [data update plan](story/03-grounding-in-evidence/medianville-data-update-plan.md): how the evidence was folded in and the run went past one day, phase by phase, with each phase's status; and the [human evidence report](evidence/report.md): the first day scored against 69 real sources, kept as written, with its [sources](evidence/sources.csv), [findings](evidence/evidence.csv), [quotes](evidence/quotes.csv) and [research prompt](evidence/research-prompt.md).
- **M4 The refined city:** the [systems lens design record](story/04-the-refined-city/medianville-systems-lens.md): the directions tried, what was decided, and what waits for the next run; and the [miniature realism design record](story/04-the-refined-city/medianville-miniature-realism.md): the tilt-shift references, the iterations tried in the realism lab, what was kept and how it works.
- **M5 More time:** the [v2 run record](story/05-more-time/medianville-v2-run-record.md): the 19 published days (phase 5): kinds, weights, records, sizes, SHA-256, how they were checked and how to rebuild them; the [month run record](story/05-more-time/medianville-2027-03-month-run-record.md): the March 2027 month (phase 4, rebuilt in phase 5): dates, seed, records, size, SHA-256, how to rebuild it, and where to download it; and the [v2 close reading](story/05-more-time/medianville-v2-close-reading.md): 200 records read by two readers before v2 was frozen, what they found, what was fixed and what was left for v3. The second readers' reports on [the sample](story/05-more-time/medianville-v2-second-reader.md) and on [the hand-written records](story/05-more-time/medianville-v2-handwritten-second-reader.md) are kept as written.

- **M6 Refinements:** the [city plan spec](reference/medianville-city-plan-spec.md) (`spec-v3` since the growth era; A5 the valley city since `spec-v2`, with its [data](reference/medianville-city-plan-spec.json); [`spec-v2`](reference/medianville-city-plan-spec-v2.md) and [`spec-v1.1`](reference/medianville-city-plan-spec-v1.1.md) frozen beside it): the single source the next builds work from for the Detailed city and the Miniature: the geography, the six districts with their counts from the run, landmarks with their organization ids, street names, which lens circumstance belongs to which place, the Miniature's district layout, the rules for household addresses, the conflicts between the sources and Jason's answers to the open questions; and [the city plan as data](reference/medianville-city-plan-data.md) (`plan-v2`, with `plan-v1` kept), the format of the plan, the addresses and the Miniature's representative buildings in `data/plan/v2/`, and how to regenerate them.

The documents were in `reference/` until 2026-11-24. The frozen simulator in `sim/`, its targets and the packing tools still name them by their old `reference/` paths, because changing them would change the published zips; [the story's README](story/README.md#where-the-documents-were) maps each old path to its new one.

Everything in the data is synthetic. People, businesses and local agencies are invented. Federal programs keep their real names because the specification requires them. Synthetic data suggests where to look; it isn't evidence.

### Data sources

The research came in four rounds, and the [About page](https://medianville.jasonjames.works/about/#sources) lists every source:

1. **Calibration anchors** for the first run: the American Community Survey, Current Employment Statistics, the Diary of Consumer Payment Choice, SHED, United For ALICE, the Consumer Expenditure Survey and 2027 program figures ([run record](story/01-one-day/medianville-2027-03-03-run-record.md)).
2. **Real accounts** beside the first day: 69 sources, 76 findings and 25 quotes in [`evidence/`](evidence/), summed up in the [evidence report](evidence/report.md), which named what v2 had to add. Later rounds brought the folder to 214 sources and 236 findings.
3. **Downloaded datasets** that set v2's rates: 45 public datasets in [`sources/manifest.csv`](sources/manifest.csv), built into `sources/derived/` and named target by target in `sim/evidence_targets.csv`.
4. **District history** behind the systems lens: each circumstance's `source_note` in `systems-lens/blocks.json`.

**Wages follow national pay by occupation**, carried to 2027 by wage growth alone, and households are close to their real size (2.42 people; 2.46 nationally). Before the rebuild of December 28, 2026, pay was raised by about 14% to make up for smaller households. [Simulator v3](reference/medianville-simulator-v3.md) explains the change.

**What the simulator still gets wrong.** On March 3:
- Every renter with no income pays the same $380, or $50 with housing assistance.
- Coverage doesn't always follow eligibility: 718 adults aged 19 to 64 with no household income are uninsured.
- Refundable credits reach some households earning over $70,000 (110 of the day's 515).
- SSI goes to 448 people in homes with more than $60,000 a year, mostly because of other adults' income.
- 811 trips run more than 60 miles there and back. The longest is 82.
- `time_minutes` counts the wait but not the travel.
- Investment income is drawn apart from savings, and no record pays it out. It is about 9% of household income. Of the 11,100 households with more than $2,000 a year of it, 1,181 have no retirement account and under $1,000 in savings.
- Mortgage payments don't follow the home's value: about 2,860 of 16,316 are too low for what is owed.
- Households with three or more workers earn about 27% more than real ones (median $224,264).
- 1,535 households (3.7%) have no income at all; nationally it is about 1.4%.
- `could_cover_400_emergency` is `no` for many households holding more than $400. The simulator sets the bar at $3,370, or $400 free on a card paid in full, so that 63% of adults pass, as in the Federal Reserve's survey. Read it across a group, not for one household.

The last five come from a check of the city's incomes on December 30, 2026 against the [American Community Survey's 2024 public-use files](https://www2.census.gov/programs-surveys/acs/data/pums/2024/1-Year/), carried to 2027 dollars with an estimated 11% growth. City-wide, incomes hold up: the median household has $88,473, against about $90,000.

The [close reading](story/05-more-time/medianville-v2-close-reading.md) of the earlier days found most of these; the rebuild fixed the rest of its list.

## How the Miniature and the map sheet use the real day (since v3)

The figures in this section are for v1's March 3, the day v3 first loaded; v2's days differ a little (the explorer and each run's `summary.md` have their counts).

v3 was built as a Claude artifact around its own placeholder day: 4,130 records among 225 homes and 100 named buildings. `real-day.js` (once `v3/real-day.js`; the copy as first shipped is in [`archive/m2-miniature-and-map/`](archive/m2-miniature-and-map/)) swaps in the real run once it has downloaded. Records keep their real ids, names, amounts, districts, job statements and narratives. Only where they are drawn is approximate: since M8 the Miniature draws the run's six districts on A5's cells ([decision 3.53](story/decisions.md#353-the-miniature-is-plan-v2s-board)), at one building for each representative group rather than each address.

**Homes.** Since M8, each household is drawn at its own representative home on the A5 board (`data/plan/v3/rep_buildings.csv`, [decision 3.15](story/decisions.md#315-representative-buildings-for-the-miniature-from-the-same-addresses)): neighbors in street order share a representative, about 150 households each, and the representative stands in its district's cell, built in that district's era kit. The board itself is `data/plan/v2/miniature.js`, written by `tools/miniature_board.py` from the spec's cells, the representatives and plan-v2 (its [format](reference/medianville-city-plan-data.md#miniaturejs)).

| District | Representative homes | Households |
|---|---|---|
| D1 Downtown | 92 | 13,789 |
| D2 Inner suburbs | 53 | 8,023 |
| D3 Outer suburbs | 56 | 8,352 |
| D4 Satellite city (Ashford Mills) | 36 | 5,397 |
| D5 Rural town (Dunmore) | 23 | 3,392 |
| D6 Open country | 16 | 2,447 |

Group quarters have a building each (14). From wave 3a to M8, the representatives were folded onto v3's 20 × 20 town (D1 and D2 on Millbank's rowhouses, D3 to D5 on Brookfield Commons' houses, D6 on the farm in Cutler Fields); before wave 3a, a hash of each household's id picked a v3 home.

People are drawn at their household's home. Record sheets still name the real district, such as "Household H14044 · Inner suburbs".

**Places.** Organizations are drawn by representative place: each group of about 20 neighboring organizations of one family is one building in its district's cell (a group-quarters facility's own organization at its residents' building), and each landmark with an organization has its own building. Since M8 the 79 organizations outside Medianville are not on the land: an arrow on the board's west edge, where the State Road leaves, stands for them. From wave 3a to M8 the representative places were drawn at a v3 building of the kind most of them are. Before wave 3a, each of the 1,672 organizations was drawn at a v3 building of the closest kind, judged by its sector and name: diners (224), sheds for industry, construction, wholesale and transport (222), big-box stores, pharmacies and auto shops (178), office towers for finance, professional services and information (174), offices (166), the clinic (163), the church (121), corner shops, salons and barbers (108), the school, which also stands for child care and preschools (77), gas stations (40), city hall (39), the bank (32), grocery stores (31), the farm stand (11), the utility (6) and the transit center (2). The 78 parties outside Medianville, such as federal agencies, card networks and online services, sit at the east end of Route 9, "out of town".

**Kinds.** v3 had five record kinds. Public services were 39,000 of the day's records, so they get a sixth kind of their own rather than being drawn as purchases:

| Kind | Record types | Records |
|---|---|---|
| Purchase | purchase, benefit redemption, transfer, business to business | 90,797 |
| Income | income, benefit issuance | 10,258 |
| Bill | bill payment, tax, insurance claim | 41,785 |
| Public service (new: violet; dash-dot with a triangle head since wave 3a) | public service encounter | 38,975 |
| Unpaid work | non-monetary job | 13,042 |
| Failure | every failed attempt, plus anything declined, abandoned, failed or rescheduled | 6,896 |

**Volume.** The placeholder day had about 3 records a minute; the real one averages 140, with bursts in the hundreds. v3 now draws at most 28 new paths a second (14 on small screens) and caps the miniature's walking and driving figures (each one a real trip, with no filler traffic). The counters, the activity feed, the failure pins and the timeline still count every record. A household whose day is open always has all of its paths drawn.

**Failures.** Since wave 3a, a failure's path runs to where the attempt stopped and its flag rises there: in person, the building of the organization involved; a missed bus, the nearest bus stop; with no trip (online, by phone or mail, an autopay that bounced), the home. Every failure has a flag, so the Miniature, Full scale and the map sheet count the same failures ([3.3 as revised](story/decisions.md#33-one-record-language-across-both-views)). Since December 29, a flag stands at full size for a few seconds and then settles into a small one, and is full size again up close ([3.111](story/decisions.md#3111-a-failure-is-noticed-then-settles)). Before, failures were pinned only at a place, halfway along their path.

**Memory.** Each record is a small object; a sheet reads the rest of the record's row from the CSV bytes only when it opens. The whole day used about 180 MB of JavaScript memory in Chromium.

By midnight v3 shows $51.6 million moved (of a bill still open, only what was paid: [3.113](story/decisions.md#3113-money-moved-counts-only-what-was-paid)), 6,896 failures and 15,650 unpaid hours. The summary's 16,736 hours count all 13,201 non-monetary jobs, while v3 counts the 13,042 that didn't fail.

### How the miniature looks

The miniature's look came out of a realism lab built against tilt-shift photographs (see [the design record](story/04-the-refined-city/medianville-miniature-realism.md)). It keeps the town, the record language and the focus blur, and adds:

- **Sun and sky.** A solar path for March 3 near 39° N, with north up as on the map sheet: sunrise 6:48 a.m., sunset 6:12 p.m., the sun 44° high at noon. Sky colors follow the sun's height and light the town through an environment map, so shade takes the sky's color and glass and paint reflect it. Exposure adjusts to the light.
- **Filmic tone.** Highlights roll off instead of clipping, with the saturation, contrast, split toning and grain of a print.
- **Contact shadows.** Darkening where things meet the ground and each other, so nothing floats.
- **Night lights.** Windows glow in the same occupancy pattern as before, lamps throw pools of light, cars have headlights and tail lights, signals cycle, and bright light blooms.
- **Street detail.** Lane lines, a double yellow line on the main roads, crosswalks and stop bars, signals and stop signs, cars parked along the curbs, hydrants, manholes, street trees downtown, lamps on the local streets, and units and water tanks on flat roofs.
- **Materials.** Paint, glass and water reflect the sky; walls, roofs, pavement and grass carry grain; no two parts are exactly the same color.
- **The board's edge.** Nothing is drawn past the board: no table and no land. The Miniature ends in v3's pale edge, printed like the map sheet's margin (a black neatline, tile ticks and, since M8, the index letters A to X and numbers 1 to 18, one to a tile of the 24 × 18 board), standing on its own in the sky's haze ([decision 3.33](story/decisions.md#333-the-miniature-ends-in-v3s-board-edge-printed-as-the-map-sheets-margin)). Its south margin carries the line "One home stands for about 150 households · one place for about 20 organizations".
- **Windows on every side,** so the board can turn.

Until M8 the town itself was v3's, unchanged by the look. Since M8 the board is A5's, drawn from the plan's data, so the Miniature, Full scale and the map sheet show one city.

### Known limits

- Both cities need WebGL and load three.js 0.160.0 from this site (`vendor/`). If either is missing, the full map sheet becomes the page after 12 seconds ("3D views off"), with the records still drawn and every place's details a tap away.
- Positions are approximate, as described above, and a building's sheet lists the real places it stands for. The Miniature's district, community and landmark names, like the map sheet's, come from the city plan; a landmark is named only when its name is a proper name ([3.36](story/decisions.md#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires)).
- In this container's software rendering, the miniature ran at about one frame a second, as the unmodified artifact did. Frame rates on real hardware weren't measured. The new look draws the scene twice plus its shadows, about six million triangles a frame with the land past the board, and renders at no more than 1.5 times the screen's pixel density to pay for it.

## License

The code (the simulator in `sim/`, `tools/`, and the pages' HTML, JavaScript and CSS) is under the Mozilla Public License 2.0, the repository's [license](../LICENSE). The generated data, `systems-lens/blocks.json`, the hand-written records, the agent pages, the documents and the images are under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) ([`LICENSE-DATA`](LICENSE-DATA)). [`evidence/`](evidence/) is third-party material (quotes, sources and citations) and is under neither; the public datasets in `sources/` keep their publishers' terms. `fflate.js` is MIT.

Cite it as: James, J. (2026). Medianville: a simulated American city's transactions [synthetic dataset]. https://medianville.jasonjames.works/ Data under CC BY 4.0. [`CITATION.cff`](CITATION.cff) has the same. Please say that the data is synthetic; the license can't require it, so the project asks.

## Claude

The [Environmental and societal impact page](https://medianville.jasonjames.works/impact/) ([`impact/index.html`](impact/index.html)) puts this section's energy figures beside the labeler note, the open-source and data credits, and tokens per milestone ([`impact/milestones.csv`](impact/milestones.csv)).

The data was generated by Claude Fable 5.2 (`claude-fable-5-2`) in the Claude app, in one long session on November 16, 2026. That session is described in [How the Medianville day was built](story/01-one-day/medianville-build-approach.md). The research, the city design, the first viewer (now in the archive) and v3 were also made with Claude in the Claude app. None of those sessions can be counted from here.

The work in this repository was one Claude Code session (claude-opus-5-5) on November 17, 2026, in three passes:

1. **Moving the first viewer (now in the archive) here.** Matched the project to its artifact, copied the page and unzip library, unpacked the run, added the reference documents, made the page load the run on its own, added the footer, tested it in headless Chromium at desktop and phone sizes, fixed the caption overflow that showed, wrote this README, and opened the pull request into `development`.
2. **Finding v3.** Found v3, Miniature and Map, among the artifacts and checked what it needed to show the real day.
3. **v3 on the real day.** Read v3 in full, wrote `v3/real-day.js`, and changed v3 for real volumes: the public-service kind, the path budget, place-only pins, failure marks, real labels and sheets, and the header status. Fixed the garbled names and the failure count in both versions. Tested v3 in headless Chromium with three.js served locally: the day loaded in about 15 seconds with no errors, the counters matched the run's summary, and the record, household, building and pin sheets showed the right data. Took the screenshots, updated this README and the root README, and opened the pull request into `development`.

The systems lens was one Claude app session (claude-opus-5-5) on November 18, 2026, with the repository attached at the end. It explored three directions in the Biesty style, settled on the exploded view, added loops and callouts, restyled it to match v3, and then added the pages, the design record and the screenshot here, and opened the pull request into `development`. Its row is an estimate of about 90 model requests, counted from the session's tool calls rather than measured.

The data explorer was one Claude app session (claude-opus-5-5) on November 19, 2026. It read the run and v3's loader, wrote `explorer/index.html`, checked its counts against the run's summary, tested it in headless Chrome at desktop and phone sizes, took the screenshot, and wrote these README sections. That session couldn't push, so the change came to this repository as a patch. Its row is an estimate of about 70 model requests, counted from the session's tool calls rather than measured.

v2's first three phases were Claude Code sessions (claude-opus-5-5) from November 18 to 20, 2026, recorded here from their commits rather than measured. A cloud session copied the simulator, wrote the evidence targets and the typed-day set with their checks, and fetched the downloads that cloud machines could reach; another tagged records with the systems lens's blocks. A session on Jason's Mac fetched the rest from a home connection, set caregiving from ATUS, and made batches C (calendar and day weights), I (household inputs), J (the missing jobs), P (places and organizations) and R (rates tuned to the targets). Their rows have no figures, so the totals leave them out.

The intro, the About page and the data links were one Claude Code session (claude-opus-5-5) on November 20, 2026, from Jason's handoff and decision log. It checked the repository for the old name, wrote the intro over the viewer and the About page, added the Data and About links and the explorer links in the record and household sheets, added the decision log to `reference/`, tested it all in headless Chrome at desktop and phone sizes (51 checks, covering focus, keys, deep links, blocked storage and reduced motion), ran the simulator's tests, took the screenshots, updated this README and opened the pull request into `development`. Its row counts 56 model requests measured in the session transcript and about 10 more estimated for the README, the commit, the pull request and the reply.

The rename to Medianville was one Claude Code session (claude-opus-5-5) on November 20, 2026, from Jason's brief, between v2's phase 3 and packaging. Before changing anything it ran the v2 simulator over the typed-day set and kept every output outside git. It renamed the simulator package and every invented name, reran the year, and mapped every output back to the old name: all 181 files matched batch R byte for byte. It wrote `tools/rename_run.py` and the renamed copy of v1 with a round-trip test, renamed the pages, the sound setting's key and the reference docs, updated the decision log, the data update plan and this README, ran the simulator's tests, tested the pages in headless Chrome at desktop and phone sizes, retook six screenshots and opened the pull request into `development`. Its row counts 182 model requests measured in the session transcript and about 15 more estimated for the commit, the pull request and the reply; at the time of measuring, the session had used ≈ 50M tokens, about 99% of them cache reads.

Phase 4, the month, was one Claude Code session (claude-opus-5-5) on November 20, 2026, from Jason's brief. It set up Python 3.11 and numpy on the Mac and checked that the unchanged simulator reproduced the typed-day year byte for byte, then made the simulator carry consequences from one day to the next, one commit per change: a retry queue for unpaid bills, notice-to-shutoff timers, overdraft chains, payday and title rollovers, SNAP and checking balance paths, and week-to-week income, each with its tests. It reran the typed-day year after every commit (unchanged each time), fixed an old scam-loss branch that made money when carried balances triggered it, wrote two source tools (SHED bills, EIA-112 disconnections), ran March 2027 at full scale twice (fitting four carried-only terms after the first), wrote the month's evidence checks and packing tool, built the bundle, and updated the plan, the decision log and this README. Its row counts 205 model requests measured in the session transcript and about 10 more estimated for the commit, the pull request and the reply; at the time of measuring, the session had used ≈ 92M tokens, about 98% of them cache reads. The two full-city month runs, the typed-day reruns and the tests ran on the Mac's CPU and are not counted.

Phase 5, reading and publishing v2, was one Claude Code session (claude-opus-5-5) on November 21, 2026, from Jason's go-ahead.

1. **Groundwork.** It built the run packer, the manifest and the day menu for both viewers, and tested them in the browser at desktop and phone widths.
2. **Close reading.** It drew 200 fresh records as cards and read them, then measured each suspicion across the whole day against v1. A second Claude agent read the same cards without the code.
3. **Fixes.** On Jason's choice it made three fixes, one commit and one test file each: owner housing costs from AHS by income, the records, and the text. It reran the typed-day year and the month (every target held), and verified and recorded the month.
4. **Hand-written records.** It froze the simulator and wrote 300 hand-written records. A second agent checked them against their fields, and it fixed what that turned up.
5. **Publishing.** It packed and verified the 19 days and updated this README, the About page, the plan, the decision log and the run records.

Phase 6, removing the systems lens's dead ends, was one Claude Code session (claude-opus-5-5) on November 21, 2026, from Jason's handoff and its district history addendum. It wrote the district tier into `systems-lens/blocks.json` (34 circumstances and six district loops, every existing id kept), checked the figures in the twelve historical and built circumstances against their sources with three web-reading agents and the BLS, FDIC and Census data themselves, and reworded six (listed in the [design record](story/04-the-refined-city/medianville-systems-lens.md)). It added district mode to the lens, the fourth case to the viewer's record and household sheets, and the explorer's link and "Lens tags" label; extended the blocks test and added tests that every published run's tags hold; and checked it all in headless Chrome: 56 records and every household type on each of the 20 days (1,120 records and 339 households opened in the lens, with no disabled rows and no page errors), the explorer's link for a record of each kind on every day (60 links, each opening the right block in the right mode, on the same day), and the pages at desktop and phone widths. It updated this README, the About page, the design record and the decision log, and opened the pull request into `development`.


The polish pass was one Claude Code session (claude-opus-5-5) on November 22, 2026, from Jason's list of adjustments. It planned the work at medium effort, then made it in three phases, one commit each, checking every phase in the browser at phone, tablet and desktop widths: Live playback by default, turning the board while paused, the new title and subtitle, and the "Sample day" chip; the map's margin rebuilt and the sheet restyled in the viewer's type and colors; and the compact header with its menu, the view switch and lens over the city, the day menu beside the clock, and the footer fitted to a phone. It retook the miniature, map and intro screenshots, and updated this README and the decision log.

The sources and docs review was one Claude Code session (claude-opus-5-5) on November 22, 2026, from Jason's question about missing sources. It checked the About page, the intro, the explorer, the READMEs and the reference docs against the published v2 run, brought the human-evidence report and its 69 sources into `evidence/`, rewrote the About page's sources (all four rounds of research, every downloaded dataset), method, limits and credits for v2, and updated the sources and root READMEs.
The milestones pass was one Claude Code session (claude-opus-5-5) on November 24, 2026, from Jason's handoff. It moved the frozen viewers into `archive/` and the documents into `story/`, one folder per milestone, with a README for each, and tagged every entry in the decision log with its milestone. It took the first viewer off the live pages and the directory, wrote a link checker and the script for the GitHub milestones, tags and releases, and tested the pages in headless Chromium at desktop and phone widths. It retook the thumbnail and the preview, frame by frame on a paused clock because this container renders WebGL in software. In the same session it added a `status` to every project in the playground and wrote `scripts/sync-github.mjs` (pull request #91). Its row is an estimate of about 140 model requests, counted from the session's tool calls.

The first pass of M7, opening the site to agents, was one Claude Code session (claude-opus-5-5) on November 24 and 25, 2026, from Jason's brief. It saved the brief, wrote `tools/build_agent_pages.py` and the pages it writes (the About page as Markdown, the data dictionary, the runs and each run's README and summary, the districts, the month and `llms-full.txt`), `llms.txt` from Jason's draft, the head tags and JSON-LD, the data license and citation, `robots.txt` and `_headers`, and Copy for AI in the viewer and the explorer, and, at Jason's request, a visible For agents link on every page. It extended the link checker, added the agent pages' tests, and checked the five pages and the button in headless Chrome at desktop and phone widths, with three.js served locally because this container can't reach jsDelivr. It updated this README, the story and the decision log, and opened [#134](https://github.com/jas0nmjames/playground/pull/134) into `development`.

The public sharing pass was one Claude Code session (claude-opus-5-5) on November 25, 2026, from Jason's brief, saved as [`story/06-refinements/prompts/public-sharing-pass.md`](story/06-refinements/prompts/public-sharing-pass.md). It checked the brief's figures and record ids against the baseline day, shortened the intro, added the viewer's `#record=` and `#household=` links, took the lines about unfinished work out of the About page, the systems lens, `llms.txt` and the agent pages, wrote `tools/capture_readme_gifs.mjs` (with its own GIF encoder, since this Mac has no ffmpeg) and took the seven GIFs, rewrote this README around them, put Jason's words into the story and added 6.6 to 6.8 to the decision log. It checked the intro and every Try it link in headless Chrome at desktop and phone widths, and rebuilt the baseline day's households in a scratch run to explain one household's declined card, without changing any data. It opened [#138](https://github.com/jas0nmjames/playground/pull/138) into `development`.

The lens on laptops was one Claude Code session (claude-opus-5-5) on November 25, 2026, started by the public sharing pass. That pass had found that in the viewer the systems lens is 112 px narrower than the window, so at 1280 × 800 it fell under its 1,240 px breakpoint and stacked, cutting off three of its six layer buttons. Measuring every block in headless Chrome showed the same at 1366 × 768, where the lens kept three columns but its tools column ran past the frame. The session let the lens's side columns give way, so the three columns hold down to 1,100 px, and tightened the tools column's spacing when the lens is 720 px tall or less. It checked all six blocks at 1280 × 800 and 1366 × 768 in the viewer (every layer button in view, and a real pointer hover lifting each one), other desktop sizes, the standalone page, and 1024 px and phone widths (unchanged). It changed the 07 GIF's scene to lift all six layers, retook it, and opened [#139](https://github.com/jas0nmjames/playground/pull/139) into `development`, stacked on #138.

The chapter-one release was one Claude Code session (claude-sonnet-5-5) on December 2, 2026, from Jason's brief, to close the project's current phase after wave 3a. It added a phone guard to Full scale's detail cache, made Data an overlay beside the Systems lens, added search and fly-to in both cities, reworded the lens text that disagreed with the run, checked three lab defects in the code, wrote the banking framing, "What Medianville can't see yet" and "What's next", added cloud shadows and trees in the wind to Full scale, and switched the repository links to `main`. [Decisions 3.21 to 3.26](story/decisions.md#321-a-phone-guard-for-full-scale-a-byte-budget-and-a-light-default) record the choices.

The v6 docs pass was one Claude Code session (claude-sonnet-5-5) on December 9, 2026, from Jason's brief, saved as [`story/08-realistic-city/prompts/docs-pass-v6.md`](story/08-realistic-city/prompts/docs-pass-v6.md), after the `viewer-v6` release. It added v6 to the version tables and the archive, froze v5 into `archive/v5-full-scale/`, wrote `docs/features.md` as the one source for the feature docs and generated it into this README, the About page and `llms.txt` with a drift check in `scripts/build.js`, recorded decisions 5.10 and 6.9, fixed stale references, updated the playground README's entry, and retook the README's Miniature still. It used no subagents. It could not retake the GIFs: the container renders the city at under two frames a second.

| Created | Tool | Model | Estimated energy consumption[^claude] | Estimated carbon emissions | Estimated water usage |
|---|---|---|---|---|---|
| November 16, 2026 | Claude app | claude-fable-5-2 | not measurable from here | — | — |
| November 2026 | Claude app (research, city design, first viewer, v3) | (unknown) | not measurable from here | — | — |
| November 17, 2026 | Claude Code | claude-opus-5-5 | 0.702 kWh | 0.271 kg CO₂ | 0.351 L |
| November 17, 2026 | Claude Code | claude-opus-5-5 | 0.108 kWh | 0.042 kg CO₂ | 0.054 L |
| November 17, 2026 | Claude Code | claude-opus-5-5 | 1.008 kWh | 0.389 kg CO₂ | 0.504 L |
| November 18, 2026 | Claude app (systems lens) | claude-opus-5-5 | 1.620 kWh | 0.625 kg CO₂ | 0.810 L |
| November 19, 2026 | Claude app (data explorer) | claude-opus-5-5 | 1.260 kWh | 0.486 kg CO₂ | 0.630 L |
| November 18–19, 2026 | Claude Code, cloud (v2 phases 0–2: simulator copy, targets, typed days, downloads) | claude-opus-5-5 | not measured | — | — |
| November 19, 2026 | Claude Code, cloud (tagging records with the lens's blocks) | claude-opus-5-5 | not measured | — | — |
| November 19–20, 2026 | Claude Code, on the Mac (v2 phase 2 home downloads; phase 3 batches C, I, J, P and R) | claude-opus-5-5 | not measured | — | — |
| November 20, 2026 | Claude Code (intro, About page, data links) | claude-opus-5-5 | 1.188 kWh | 0.459 kg CO₂ | 0.594 L |
| November 20, 2026 | Claude Code (rename to Medianville) | claude-opus-5-5 | 3.546 kWh | 1.369 kg CO₂ | 1.773 L |
| November 20, 2026 | Claude Code (phase 4: the month) | claude-opus-5-5 | 3.870 kWh | 1.494 kg CO₂ | 1.935 L |
| November 21, 2026 | Claude Code (phase 5: read and publish) | claude-opus-5-5 | 5.400 kWh | 2.084 kg CO₂ | 2.700 L |
| November 21, 2026 | Claude Code (phase 6: the lens's dead ends) | claude-opus-5-5 | 3.258 kWh | 1.258 kg CO₂ | 1.629 L |
| November 22, 2026 | Claude Code (polish pass) | claude-opus-5-5 | 2.160 kWh | 0.834 kg CO₂ | 1.080 L |
| November 22, 2026 | Claude Code (sources and docs review) | claude-opus-5-5 | 0.810 kWh | 0.313 kg CO₂ | 0.405 L |
| November 24, 2026 | Claude Code (milestones, story and archive; the playground's status and GitHub sync) | claude-opus-5-5 | 2.520 kWh | 0.973 kg CO₂ | 1.260 L |
| November 24–25, 2026 | Claude Code (M7 first pass: open to agents) | claude-opus-5-5 | 2.970 kWh | 1.146 kg CO₂ | 1.485 L |
| November 25, 2026 | Claude Code (public sharing pass: intro, README and GIFs) | claude-opus-5-5 | 2.700 kWh | 1.042 kg CO₂ | 1.350 L |
| November 25, 2026 | Claude Code (the systems lens on laptops) | claude-opus-5-5 | 1.260 kWh | 0.486 kg CO₂ | 0.630 L |
| December 2, 2026 | Claude Code, cloud (chapter-one release) | claude-sonnet-5-5 | not measured | — | — |
| December 9, 2026 | Claude Code, cloud (v6 docs pass) | claude-sonnet-5-5 | not measured | — | — |
| November 27, 2026 | Claude Code (Miniature fidelity pass: [#142](https://github.com/jas0nmjames/playground/pull/142)) | claude-sonnet-5-5 | not measured | — | — |
| November 30, 2026 | Claude Code (the four labs from the Claude app: [#144](https://github.com/jas0nmjames/playground/pull/144)) | claude-sonnet-5-5 | not measured | — | — |
| November 30, 2026 | Claude Code (era kits lab, Nov 30 pass: [#145](https://github.com/jas0nmjames/playground/pull/145)) | claude-opus-5-5 | not measured | — | — |
| December 1, 2026 | Claude Code (city plan spec, decisions 5.6 and 3.16: [#146](https://github.com/jas0nmjames/playground/pull/146), [#147](https://github.com/jas0nmjames/playground/pull/147), [#149](https://github.com/jas0nmjames/playground/pull/149)) | claude-opus-5-5 | not measured | — | — |
| December 1, 2026 | Claude Code (wave 2: the city plan as data: [#148](https://github.com/jas0nmjames/playground/pull/148)) | claude-opus-5-5, claude-sonnet-5-5 | not measured | — | — |
| December 2, 2026 | Claude Code (wave 3a: the Full scale city: [#150](https://github.com/jas0nmjames/playground/pull/150)) | claude-opus-5-5, claude-sonnet-5-5 | not measured | — | — |
| December 2, 2026 | Claude Code (chapter two; Full scale fidelity: [#152](https://github.com/jas0nmjames/playground/pull/152), [#153](https://github.com/jas0nmjames/playground/pull/153)) | claude-sonnet-5-5 | not measured | — | — |
| December 3, 2026 | Claude Code (Miniature board edge: [#154](https://github.com/jas0nmjames/playground/pull/154)) | claude-opus-5-5 | not measured | — | — |
| December 3, 2026 | Claude Code (docs, phone fixes, archive v4: [#155](https://github.com/jas0nmjames/playground/pull/155), [#157](https://github.com/jas0nmjames/playground/pull/157), [#158](https://github.com/jas0nmjames/playground/pull/158), [#161](https://github.com/jas0nmjames/playground/pull/161)) | claude-sonnet-5-5 | not measured | — | — |
| December 8, 2026 | Claude Code (overnight research; layout exploration, A5: [#165](https://github.com/jas0nmjames/playground/pull/165), [#169](https://github.com/jas0nmjames/playground/pull/169)) | claude-opus-5-5 | not measured | — | — |
| December 8, 2026 | Claude Code (Full scale session 2; movers from real trips: [#166](https://github.com/jas0nmjames/playground/pull/166), [#167](https://github.com/jas0nmjames/playground/pull/167)) | claude-opus-5-5, claude-sonnet-5-5 | not measured | — | — |
| December 8, 2026 | Claude Code (ring options logged as no-go: [#168](https://github.com/jas0nmjames/playground/pull/168)) | claude-sonnet-5-5 | not measured | — | — |
| December 8, 2026 | Claude Code (wave 3v: A5, the valley city: [#170](https://github.com/jas0nmjames/playground/pull/170)) | claude-opus-5-5, claude-sonnet-5-5 | not measured | — | — |
| December 8–9, 2026 | Claude Code (M8 tracks A, C, D and E: [#171](https://github.com/jas0nmjames/playground/pull/171), [#172](https://github.com/jas0nmjames/playground/pull/172), [#173](https://github.com/jas0nmjames/playground/pull/173)) | claude-opus-5-5, claude-sonnet-5-5 | not measured | — | — |
| December 9, 2026 | Claude Code (lens colours in Firefox: [#174](https://github.com/jas0nmjames/playground/pull/174)) | claude-opus-5-5 | not measured | — | — |
| December 9, 2026 | Claude Code (pinned name chips; v6 GIFs: [#175](https://github.com/jas0nmjames/playground/pull/175), [#179](https://github.com/jas0nmjames/playground/pull/179)) | claude-sonnet-5-5 | not measured | — | — |
| December 10, 2026 | Claude Code (subdomain URLs: [#182](https://github.com/jas0nmjames/playground/pull/182)) | claude-opus-5-5 | not measured | — | — |
| December 10, 2026 | Claude Code (social video: [#185](https://github.com/jas0nmjames/playground/pull/185)) | claude-sonnet-5-5 | not measured | — | — |
| December 14–15, 2026 | Claude Code (help audit, labeler note, sweep: [#187](https://github.com/jas0nmjames/playground/pull/187), [#188](https://github.com/jas0nmjames/playground/pull/188), [#189](https://github.com/jas0nmjames/playground/pull/189)) | claude-opus-5-5 | not measured | — | — |
| December 15, 2026 | Claude Code (fidelity 3, six districts: [#190](https://github.com/jas0nmjames/playground/pull/190), [#191](https://github.com/jas0nmjames/playground/pull/191), [#192](https://github.com/jas0nmjames/playground/pull/192), [#193](https://github.com/jas0nmjames/playground/pull/193), [#194](https://github.com/jas0nmjames/playground/pull/194), [#195](https://github.com/jas0nmjames/playground/pull/195)) | claude-opus-5-5, claude-sonnet-5-5 | not measured | — | — |
| December 15, 2026 | Claude Code (research pass E into the repo; the plan into the repo: [#196](https://github.com/jas0nmjames/playground/pull/196), [#199](https://github.com/jas0nmjames/playground/pull/199)) | claude-sonnet-5-5 | not measured | — | — |
| December 15, 2026 | Claude Code (help jobs design; street lighting: [#197](https://github.com/jas0nmjames/playground/pull/197), [#198](https://github.com/jas0nmjames/playground/pull/198)) | claude-opus-5-5 | not measured | — | — |
| December 16, 2026 | Claude Code (explorer to viewer; impacts I1 and I5: [#207](https://github.com/jas0nmjames/playground/pull/207), [#210](https://github.com/jas0nmjames/playground/pull/210)) | claude-opus-5-5 | not measured | — | — |
| November 30 to December 16, 2026 | Claude app (labs, research pass E, the project plan) | (not recorded) | not measurable from here | — | — |
| **Total (countable)** | | | **34.380 kWh** | **13.271 kg CO₂** | **17.190 L** |

[^claude]: assuming 18 Wh per model API request; carbon at 0.386 kg CO₂ per kWh and water at 0.5 L per kWh, as across this playground; does not include estimate for foundation model training. The Claude Code rows are the three passes above: 39 and 6 requests measured in the session transcript, and 56 for the third, of which 41 were measured before this README was written and 15 are an estimate for the README, the commit, the pull request and the reply. The first pass was estimated at 32 requests when it shipped and measured at 39 afterwards. That's 101 requests in all; at the time of measuring, the session had used ≈ 24M tokens, about 97% of them cache reads. The phase 5 row is 300 requests: 285 measured in the session's transcript and its two reader agents' transcripts (deduplicated by message id; about 106M tokens, nearly all cache reads), and 15 estimated for the last commit, the pull request and the reply. The phase 6 row is 181 requests: 151 measured in the session's transcript and its three web-reading agents' transcripts (deduplicated by message id; about 42M tokens, 98% of them cache reads), and 30 estimated for the README, the commits, the pull request and the reply. The polish pass row is 120 requests: 104 measured in the session's transcript (deduplicated by message id; about 18M tokens, 98% of them cache reads), and 16 estimated for the README, the last commit and the reply. The sources and docs review is an estimate of about 45 requests, counted from the session's tool calls. The M7 first pass row is 165 requests: 157 measured in the session's transcript (deduplicated by message id; about 54M tokens, 98% of them cache reads), and 8 estimated for the last commit, the pull request's update and the reply. The public sharing pass row is 150 requests: 128 measured in the session's transcript (deduplicated by message id; about 34M tokens, 99% of them cache reads), and 22 estimated for the last edits, the commit, the pull request and the reply. The rows from November 27 on were added on December 16, 2026 from the pull requests' commits (the [impacts audit](reference/medianville-impacts-audit.md)); their sessions weren't counted, so they say "not measured" rather than guess. The lens on laptops row is 70 requests: 55 measured in the session's transcript (deduplicated by message id; about 8.5M tokens, 97% of them cache reads), and 15 estimated for the README, the commits, the pull request and the reply.

### The people who labeled the data

The table counts electricity and water. It leaves out people. The models that built Medianville were shaped by workers who labeled, ranked and moderated text, and they deserve credit.

How many people did this work for current Claude models, for how long and at what pay: **undisclosed**. Labs don't publish it, and this page won't fill the gap with an old number.

What is on record from earlier years:

- Workers in Kenya, employed through Sama, labeled toxic text for OpenAI for about $1.32 to $2 an hour ([TIME, Billy Perrigo, January 18, 2023](https://time.com/6247678/openai-chatgpt-kenya-workers/)).
- Annotation is done by an opaque, global workforce ([New York magazine with The Verge, Josh Dzieza, "AI Is a Lot of Work", June 20, 2023](https://nymag.com/intelligencer/article/ai-artificial-intelligence-humans-technology-business-factory.html)).
- Karya, a nonprofit in India, pays above-minimum wages and shares royalties when the data is resold, so a better model exists ([TIME, Billy Perrigo, July 27, 2023](https://time.com/6297403/the-workers-behind-ai-rarely-see-its-rewards-this-indian-startup-wants-to-fix-that/)).

What you can do: read workers' own reports, zines and films at the [Data Workers' Inquiry](https://data-workers.org), and look up how data-work employers rate at [Fairwork](https://fair.work).
