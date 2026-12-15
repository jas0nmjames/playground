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
- A stretch of lines between an `only:readme` comment line and a `/only` comment line stays out of About (the two
  comment lines are written as an HTML comment with `only:readme` or `/only` inside).
-->

Medianville is a fictitious American city of about 100,000 people. Built with publicly available research, it simulates representative days of financial life and beyond, including government services and unpaid labor. It shows the human goal behind each transaction and maps the surrounding societal contexts.

**[Open the city](https://medianville.jasonjames.works/)** · Simulated city, no real people

![The Miniature at noon on the baseline day: the whole 24 × 18 board of the A5 valley city seen from a little above, with the A to X and 1 to 18 grid along its edge, the six district names on chips pinned to the board by thin stems, smaller chips for communities and landmarks, Downtown's towers in the middle with the Ash River beside them, the Key with the line "One home stands for about 150 households · one place for about 20 organizations", and the Flows and Sound buttons, beside the Activity panel.](../readme-media/00-miniature-board.jpg)

## One household's day {#household readme=opening}

This household starts March 3, 2027 with $295.04 in checking and $49 in cash. Car insurance ($268.45) drafts at 1:46 a.m. At 11:23 a.m. the debit card is declined for $36.84 of gas, so they pay cash. At 6:05 p.m. they give up on the week's groceries ($56.81): there isn't enough on hand or on any card.

![Household H22924's declined $36.84 gas purchase at 11:23 a.m., open in the record sheet. The timeline is dragged into the evening, and the household's day then lists the abandoned groceries at 6:05 p.m., the cash fill-up, the declined card and the car insurance at 1:46 a.m.](../readme-media/02-household.gif)

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#household=H22924)

## More than money {#more readme=opening}

Government services and unpaid labor are records too. On the baseline day, more than one record in four is a public service (40,071) or an unpaid job (13,234).

- A 56-year-old spends four hours caring for his wife when the home care aide misses the visit. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0077959)
- County EMS helps a 77-year-old up after a fall; the county levy covers the $448 cost. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0201900)
- A 59-year-old waits 71 minutes on the IRS phone line about a missing refund. [Try it →](https://medianville.jasonjames.works/explorer/?run=v2-2027-03-03#record-R0188947)

![The Activity panel's chips switch off purchases, income, bills and failures one at a time, until only public services (violet dashed paths) and unpaid work (white dotted paths) cross the miniature town on a weekday morning.](../readme-media/03-beyond-money.gif)

## The city {#city about=features}

<!-- llms: the day played back on A5, the valley city, as a 24 × 18 Miniature board or a county-sized Full scale city, each opening a printed map sheet, with the systems lens over it; every walker, car and paratransit van is a real trip -->

**One city, A5, in every view.** The Map, the Miniature, Full scale, the systems lens and Data describe the same valley city, drawn from plan-v2: the same places, the same names, the six districts in their cells with the Ash River, the creeks, the rail, the interstate, the spur and the Parkway between them.

**Two cities: Miniature and Full scale.** The switch (or M) moves between two cities over the same day. The **Miniature** opens first: the A5 valley city on a 24 × 18 board, where one home stands for about 150 households and one place for about 20 organizations, so the whole day fits on one board. Each district is in its own era's buildings (rowhouses and towers Downtown, ranches in the inner suburbs, builder plans in the outer suburbs, mill cottages in Ashford Mills, farm-town houses in Dunmore, farmsteads in the open country), and what each building stands for is printed on the board. The out-of-town places sit on the collar at the State Road, and a grid of A to X across and 1 to 18 down runs along the edge. Tilt-shift is on by default. A Flows button draws ribbons between the districts for the day so far, by records, money or failures. Turn, tilt and zoom it; trees sway in the wind, and clouds cast slow shadows by day. **Full scale** puts every household in its own home and every organization at its own address, across the whole county: the six districts, the Ash River, the interstate, the farms. It downloads only when you first switch to it. The clock, the day, the speed, the filters and whatever is open come with you, and the other city aims at the same part of town: choose a household in Full scale and the Miniature rings the home that stands for it ("This home stands for 150 households, including H00002"). Sound is off until you turn it on.

**Names on the Miniature.** Districts, communities and landmarks are named on chips pinned to the board by thin stems. The chips scale with the board, from 6 to 40 px, and the lower-ranked names give way where they would overlap ([3.57](../story/decisions.md#357-miniature-labels-scale-with-the-board-clamped-640-px-lower-ranks-give-way), [3.58](../story/decisions.md#358-miniature-labels-pinned-chips)).

![The Miniature at noon with its names on chips: Flows opens and shows Records, ribbons run between the six districts as the board is zoomed out, and the folded-map button then opens the printed map sheet of Downtown over the city.](../readme-media/01-city.gif)

**People and cars are real trips.** Every walker, car and paratransit van is a record with a travel mode, routed along the plan's streets, and nothing else moves: there is no filler traffic in either city. Tap one to open its record; it shows the person's age, and strollers, canes and wheelchairs appear only where the data calls for them. In Full scale on Balanced and High the camera follows the one you tap for a few seconds, and walking legs are drawn ([3.37](../story/decisions.md#337-movers-are-records-in-motion-in-both-cities)).

![Full scale at noon on High quality, lit like the era kits lab: Downtown's grid of brick rowhouses, apartment blocks and towers from above, failure flags on the places where attempts stopped, the district tabs along the top with Downtown chosen, the minimap in the corner and the Activity panel on the right.](../readme-media/08-full-scale.webp)

**Full scale's light and detail.** The sky follows the camera and lights the city with the sun: sky and hemisphere light, exposure and a grade on every quality level, the same look as the era kits lab, and cameras that keep the sun behind or beside you ([3.46](../story/decisions.md#346-full-scale-takes-the-era-kits-labs-light), [3.47](../story/decisions.md#347-cameras-keep-the-sun-behind-or-beside-them)). On Balanced and High, yard trees are the lab's lobed trees ([3.48](../story/decisions.md#348-full-scales-yard-trees-are-the-labs-lobed-trees-on-balanced-and-high)), shops and places carry lettered signs, streets have name blades, cars come in seven kinds, parking lots are about half full, windows have sills and muntins, porches have their own forms, and wires run between the poles ([3.36](../story/decisions.md#336-full-scale-fidelity-second-pass-car-kinds-half-full-lots-signs-mid-detail-and-wires)). About half of Fox Hollow's houses show owner changes (porches, sheds, fences, solar panels, new door colors) ([3.31](../story/decisions.md#331-full-scale-the-sky-follows-the-camera-districts-frame-inside-the-detail-range-the-miniature-fades-out), [3.32](../story/decisions.md#332-fox-hollow-owner-changes-and-grown-trees-on-balanced-and-high)). Downtown has the Pelham kit's brick, painted and stone fronts, cornices and parapets, storefronts, awnings, house numbers, street trees, lamps and curb parking, and fewer, warmer windows light at night ([3.60](../story/decisions.md#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)). Open country's farms have yards with grain bins, board-and-batten barns, stave silos, windbreaks, lanes and mailboxes, and fence and pole lines along the roads ([3.61](../story/decisions.md#361-open-country-gets-the-route-9-kits-farmsteads-windbreaks-and-fence-lines)). Fox Hollow's houses have the lab's siding colours, brick and stone fronts, panelled garage doors, porticos and porches, planted beds, mailboxes and street lights, with one condition mix for every district ([3.62](../story/decisions.md#362-outer-suburbs-gets-the-fox-hollow-kits-fronts-garage-doors-and-entries-one-condition-mix)). Ashford Mills' houses have full porches, owners' own siding colours, fences, clotheslines and porch lights, and worn roofs get newer patches or, rarely, a faded tarp at the same rate in every district ([3.63](../story/decisions.md#363-satellite-city-gets-the-ashford-kits-porches-and-owner-colours-roof-wear-and-tarps-are-shared-by-every-district)). Dunmore's I-houses, foursquares and Victorians have their chimneys, ells, towers and porches, with gravel drives to garages and sheds, gardens, conifer rows and clotheslines out back ([3.64](../story/decisions.md#364-rural-town-gets-the-dunmore-kits-forms-outbuildings-and-gardens)). Larkin Avenue's capes, ranches and split-levels have dormers, picture windows and stoop hoods, varied siding and brick, garages, fences and hedges, sheds and swing sets out back, and street trees along the avenues ([3.65](../story/decisions.md#365-inner-suburbs-gets-the-larkin-kits-forms-garages-fences-and-back-yards)).

![Full scale on High quality at noon, Downtown: the camera drops from above to a street between brick towers and rowhouses, lit by the sun, with failure flags on the places where attempts stopped, a car on the street and an activity path crossing the block.](../readme-media/08-full-scale.gif)

**Moving around Full scale.** Drag to pan, scroll or pinch to zoom, and turn and tilt with the right mouse button, with Shift held or with two fingers, as in the Miniature. The district tabs along the top (a chip on smaller screens, or keys 1 to 6) fly to and frame Downtown, the Inner suburbs, the Outer suburbs, the Satellite city, the Rural town or Open country. Tap a building for its details: today's records there by kind, failures and why, a histogram by hour, where its visitors came from, and a line of history from the systems lens. View settings (bottom right) set the quality (Light, Balanced or High) and tilt-shift. Full scale opens on High. If the frame rate stays low it steps down a level and says so, for that visit only; only a choice you make in View settings is remembered, and a phone that crashed on its last visit opens on Light and says so ([3.59](../story/decisions.md#359-full-scale-opens-on-high-automatic-drops-arent-remembered)).

**The map.** Each city has one map control in the same corner: in Full scale, a live minimap with your view as an orange box (a plain folded-map icon button on phones); in the Miniature, the same icon button. Both open the same full map sheet, drawn from the city plan as a printed sheet, with every record in flight at its real addresses, failure markers, the key, street names as you zoom in, the county line and "Distances not to scale". The day keeps playing while it's open. Tap a place for Fly here; Esc or Back returns you to where you were. Without WebGL, the map sheet is the page.

![The map sheet opened over the Miniature at noon: a printed sheet of plan-v2's Downtown with its neighborhoods (Riverfront, Foundry District, Old Depot, Midtown, College Hill), the Ash River, the rail, the I-361 spur toward Garfield Park in the inner suburbs, and failure markers, with the key at the lower left and a Close button at the top right. The Activity panel and the timeline stay on screen.](../readme-media/09-map-sheet.webp)

[Try it: Miniature →](https://medianville.jasonjames.works/?intro=0) · [Try it: Full scale →](https://medianville.jasonjames.works/?intro=0#view=full) · [Try it: the map →](https://medianville.jasonjames.works/?intro=0#view=map)

**Playback speed.** Live, or 1, 5 or 20 minutes a second.

![Playback in Live at 7:41 a.m., when the city is taking children to school; the pointer switches to 5 and then 20 minutes a second, and drags the timeline into the evening.](../readme-media/04-speed.gif)

[Try it →](https://medianville.jasonjames.works/?intro=0)

**Change the day.** The baseline Wednesday plus 18 other typed days of 2027, including a winter storm, a heat wave, tax refunds and Social Security Wednesdays.

![The day menu opens under the day control and lists v2's 19 days and v1's March 3. Choosing Tuesday, January 19, the winter storm, reloads the city on that day, with power outages among the latest records.](../readme-media/05-days.gif)

[Try it: winter storm →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-01-19)

**Records and households.** Open a record to see who paid whom, how, whether it worked and the job someone was trying to get done, then see the household's whole day.

[Try it →](https://medianville.jasonjames.works/?intro=0&run=v2-2027-03-03#record=R0093156)

## Data explorer {#explorer about=features}

Records, households, people, organizations and a summary, with filters, search, group-by and CSV download. *Didn't work* counts what the run's summary calls a failure, 6,168 on the baseline day: the 5,009 failed attempts (the Kind of record filter's *Failed attempt*) plus 1,159 records of other kinds that ended declined, abandoned, failed or rescheduled. The Activity panel's Failures in the city count the same 6,168.

![The data explorer on the baseline day. Ticking Didn't work narrows 202,402 records to 6,168, and the first of them, a missed bus at midnight, opens in a side sheet with its job statement, parties and money.](../readme-media/06-explorer.gif)

[Try it →](https://medianville.jasonjames.works/explorer/)

## Systems lens {#lens about=features}

The lens builds on "societal context", which Donald Martin Jr. advocates for: people, places and problems are shaped by shifting social, cultural, historical, political, economic and environmental conditions. It maps one block per district, in six layers: today, economic, political, built and natural, social and cultural, historical. The circumstances are composites of documented US patterns, and the loops are hypotheses, not findings.

![From household H22924's day, What shaped this household's day opens the systems lens over the paused city, on Fox Hollow across the outer suburbs. Pointing at each of the six layers in the list, from Today down to Historical, lifts it in the drawing.](../readme-media/07-lens.gif)

[Try it →](https://medianville.jasonjames.works/#lens=larkin/district)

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
- Households are built by rule to match national shares, not drawn from Census microdata.
- Wages run about 14% high on purpose, to make up for households smaller than real ones. Compare households, not occupations.
- Each typed day is simulated on its own; only the March month carries bills and loans forward.
- Positions in the animated city are approximate: one home stands for about 150 households.
- Travel miles come from the simulator's district table, not from the city plan's map, so a trip's drawn route can differ from its miles.
- Car movement is rough in places: cars turn without easing, some start at the curb or fade in, and they can bunch up.
- On a phone, Full scale on High is over the detail cache cap at its default view; the crash guard is unchanged.

<!-- only:readme -->
What the model can't see yet (help between households, the costs to the planet, wealth, history as an input, time beyond one day, people in no dataset, meaning and relationships, real places) is written out on the [About page](https://medianville.jasonjames.works/about/#blind).

The full list is on the [About page](https://medianville.jasonjames.works/about/).
<!-- /only -->
