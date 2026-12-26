# Triple bottom line overlay: people, planet, profit, and what accumulates (plan, Dec 1, 2026)

**Status:** idea and task list only; nothing to build yet (Jason, Dec 1). Companion to `claude/medianville-lens-enabling-contexts-plan.md`, which adds what helped to the systems lens. (File name kept from the first draft, when this was a layer inside the lens.)

## Decision (Jason, Dec 1)

**Its own overlay, not a plate in the systems lens.** The overlays become **Systems lens**, **Data** and this one (working name **Triple bottom line**; final name in F1). They sit at the same level beside the Miniature | Full scale switch (`claude/medianville-view-architecture.md`).
- The **systems lens** keeps past and present: the societal context behind today's records.
- The **new overlay** holds the three bottom lines for the day and how they accumulate into the future.
- The two link to each other. A circumstance in the lens can open its future in the overlay, and a planet cost in the overlay can open the circumstances behind it.

## The idea (Jason, Dec 1)

Jason studied the **triple bottom line** (people, planet, profit) in his MBA in sustainability. Medianville already counts two of the three:
- **Profit:** every transaction, fee and paycheck.
- **People:** frictions, unpaid work, public services and the societal-context lens.
- **Planet:** mostly missing. The lens shows environmental conditions as they constrain people today (Larkin's highway air and floodplain, Pelham's heat, Fox Hollow's driving), but not the costs today's choices push onto the planet and the future: externalities.

The overlay shows the day on all three ledgers side by side, then how the day's decisions add up over years: a day's driving becomes a decade of emissions, a deferred repair becomes a maintenance backlog, a savings circle becomes a down payment.

## Principles (draft)

1. **Projections, not predictions.** Show ranges and say what's assumed ("if this day repeated for 20 years"). No single doom number and no single rosy one.
2. **Both directions,** as in the enabling plan: futures that compound for good (equity, credentials, tree canopy, a paid-off car) as well as harm (emissions, debt, heat, deferred maintenance).
3. **Every item is tagged with its bottom line:** people, planet, profit, or more than one. The lens's circumstances get the same tag, so the two overlays share a vocabulary.
4. **Externality figures are estimates from published factors,** stated with their source and range. Contested values, such as the social cost of carbon, which has changed between administrations, are shown as contested, with the range.
5. **The simulator stays one day,** until a multi-day phase (G) exists. Accumulation is arithmetic on the day ("× 365 × years"), labeled as such, until then.
6. **No moralizing** (prompt rule 6): record what a choice costs and gains, not judgments of the people making it.

## Tasks

Planning tasks (F1 to F4) can happen in this phase; building (F5 onward) comes after the next big release.

| # | Task | Who / model | Output |
|---|---|---|---|
| **F1** | **Decide the framing.** The overlay's name; what it shows (the day's three ledgers, stocks that accumulate, scenario stories, or a mix); time horizons (for example 5, 20 and 50 years); how it links to the systems lens and Data; where the people / planet / profit tag shows in the lens. | Jason, with Opus | Decisions added to the build plan and the view architecture |
| **F2** | **Audit planet coverage.** Inventory what the run and the lens already say about the environment: trips and miles, fuel and utility spend, heat, floodplain, exhaust, land use, by district. | Haiku inventory, Opus summary | Coverage table and gaps |
| **F3** | **Research externality sources.** Emissions per dollar by spending category (EPA's supply-chain emission factors, USEEIO); electricity by grid region (eGRID); vehicle emissions per mile; heat and flood risk data; the social cost of carbon and its range; and sources across the spectrum on how to value externalities. | Opus research (deep-research skill) | Source table like the human-evidence set, with an evidence id per row |
| **F4** | **Data design, no rerun first.** A factor table joined onto records after the fact (for example `est_co2e_kg` by category and method of travel), shown in Data and the overlay. Note what would need the simulator later: trip distances from locations, fuel and kWh quantities, and multi-day stocks. | Opus spec | Spec section; candidate columns for the data dictionary |
| **F5** | **Wireframe the overlay** before any render (decision 5.6). Its entry point beside the switch; the day's three ledgers; how accumulation reads (gauges, growing stacks, or a time scrubber over years); city, district and record levels; links to the lens and Data; how projection labels and ranges show. Check it against the tree test's structure. | Opus lab with Jason | Wireframes in the project |
| **F6** | **Draft forward content for the six districts,** both directions, for Jason to review. Candidates: Fox Hollow's commute miles and the equity ladder; Larkin's floodplain, heat and the savings circle as a down payment; Pelham's heat island and walkable jobs; Ashford's brownfields and credentials; Dunmore's aging homes and steady Social Security; Crossroads' farmland, distance driving and broadband. | Opus draft, Jason review | Draft list, like the enabling-contexts plan |
| **F7** | **Loops that extend into the future.** Mark which of the lens's loops compound over years, and add planet loops (for example: more driving → more emissions → more heat → more air conditioning spend → less savings). Every loop stays a hypothesis. | Opus | Loop list with direction and bottom-line tags |
| **F8** | **Build brief,** self-contained for Claude Code, then build and a fresh Opus review. The overlay, the factor join, and the cross-links with the lens and Data. | Opus brief, Sonnet build | PR into `development` |
| **F9** | **Humanities and sustainability review:** read as a historian, a resident and a sustainability analyst would. Is it balanced, honest about uncertainty, and free of moralizing? | Fresh Opus | Review notes and fixes |
| **F10** | **Later, with the simulator (phases C and G):** externalities computed in the run, multi-day stocks, and what-if runs that show a change today paying off or costing later. | Later phase | — |

## Open questions for Jason

- The overlay's name: "Triple bottom line", "People, planet, profit", "Ledgers", "Ahead" or something else?
- Should Data get a "planet" column set before the overlay exists?
- Does the About page say plainly that the third bottom line was added late, and why?

Model / effort / fan-out for this plan: Opus 5.5, Claude app; no subagents.
