# M9 Work, trust and community, and a city refined

> Jason named the milestone on 2026-12-26 ([decision 5.20](../decisions.md#520-the-milestone-is-named-work-trust-and-community-and-a-city-refined)); until then it was "The city in motion".

## When

From 2026-12-17, the day viewer v7 reached `main` ([#233](https://github.com/jas0nmjames/playground/pull/233)) and closed [M8](../08-realistic-city/). The work resumed on 2026-12-22. **Shipped as viewer v8** on 2026-12-26 ([#293](https://github.com/jas0nmjames/playground/pull/293), commit [`adee68a`](https://github.com/jas0nmjames/playground/commit/adee68a)), and **as viewer v9** on 2026-12-28 ([#320](https://github.com/jas0nmjames/playground/pull/320), commit [`dba7d97`](https://github.com/jas0nmjames/playground/commit/dba7d97)) ([decision 5.15](../decisions.md#515-v8-opens-m9-the-city-in-motion-and-v7-is-frozen)).

## What I wanted

TODO(Jason)

## What I asked for

- [The project plan](../../reference/medianville-project-plan.md), the source of truth for this milestone's steps: car movement (1.3), one set of movement rules (1.1f), Open country (1.1f), the lens's half on the Miniature (1.4l), people and organizations in the city (1.4p), closing deep side panels (1.4q), the next simulator run (2.4), the rest of data quality (2.3) and the impacts (3.3 to 3.5).
- "Let's get cranking" on the plan (Dec 22), with one full usage reset to spend before Dec 25.

## What came back

The work in the log. Status by plan step is kept in [the plan's status table](../../reference/medianville-project-plan.md#status-dec-23).

## Running log

| Date | Where | What |
|---|---|---|
| 2026-12-22 | [#238](https://github.com/jas0nmjames/playground/pull/238) | Impacts I3: energy, carbon and water research ([reference](../../reference/medianville-impacts-energy-research.md)) |
| 2026-12-22 | [#239](https://github.com/jas0nmjames/playground/pull/239) | Data gaps F-g, F-h, F-m and F-n closed; a script for F-c and F-d |
| 2026-12-22 | [#240](https://github.com/jas0nmjames/playground/pull/240) | U7: a fresh reader checked the 237 hand-written records; 47 fixed ([5.13](../decisions.md#513-the-baseline-day-is-repacked-with-u7s-text-fixes-dec-23-2026)) |
| 2026-12-22 | [#242](https://github.com/jas0nmjames/playground/pull/242) | Open country up to par: fields by crop, paddocks, bales, ponds and gambrel roofs ([3.69](../decisions.md#369-open-country-catches-up-fields-as-on-the-day-paddocks-bales-ponds-and-true-gambrels)) |
| 2026-12-23 | [#243](https://github.com/jas0nmjames/playground/pull/243) | Development's viewer tests passing again |
| 2026-12-23 | [#246](https://github.com/jas0nmjames/playground/pull/246) | The lens's light layer colours carry dark text ([#121](https://github.com/jas0nmjames/playground/issues/121)) |
| 2026-12-23 | [#247](https://github.com/jas0nmjames/playground/pull/247) | A first-visitor review: cheap fixes and ranked findings |
| 2026-12-23 | [#250](https://github.com/jas0nmjames/playground/pull/250), [#252](https://github.com/jas0nmjames/playground/pull/252) | The environmental and societal impact page (I6, I7) and its review (I8) |
| 2026-12-23 | [#249](https://github.com/jas0nmjames/playground/pull/249) | The next simulator run prepared: help text that fits its record, `legs.csv`, money from family, sick children covered |
| 2026-12-23 | [#248](https://github.com/jas0nmjames/playground/pull/248) | "See their day in the city" for a person and "See it in the city" for an organization ([3.71](../decisions.md#371-people-and-organizations-open-in-the-city-and-a-person-can-be-reached-from-the-city-itself)) |
| 2026-12-23 | [#245](https://github.com/jas0nmjames/playground/pull/245) | The lens half of the Miniature's blocks: a locator and the block's tiles close up ([4.11](../decisions.md#411-lens-blocks-on-the-miniature-an-outline-for-the-selected-record-the-board-as-the-lenss-today-plate-dec-16-2026)) |
| 2026-12-23 | [#241](https://github.com/jas0nmjames/playground/pull/241) | One set of movement rules for both cities, down to street level ([3.72](../decisions.md#372-one-set-of-movement-rules-for-both-cities-zooming-below-40-m-glides-toward-the-spot-under-the-cursor)) |
| 2026-12-23 | [#253](https://github.com/jas0nmjames/playground/pull/253) | The 19 published days rebuilt on the next simulator run ([5.14](../decisions.md#514-the-published-days-are-rebuilt-with-the-next-simulator-run-dec-23-2026)) |
| 2026-12-23 | [#256](https://github.com/jas0nmjames/playground/pull/256) | Deep side panels close from any depth ([3.73](../decisions.md#373-a--closes-the-side-panel-from-any-depth-back-names-where-it-goes-and-the-trail-doesnt-loop)) |
| 2026-12-23 | [#255](https://github.com/jas0nmjames/playground/pull/255), [#257](https://github.com/jas0nmjames/playground/pull/257), [#260](https://github.com/jas0nmjames/playground/pull/260) | Full scale draws the day's real walks from `legs.csv`: walks home, to bus stops and from parked cars |
| 2026-12-23 | [#254](https://github.com/jas0nmjames/playground/pull/254) | Research pass E follow-ups: sources read at the source, help by household type, BLS task wages |
| 2026-12-23 | [#251](https://github.com/jas0nmjames/playground/pull/251), [#258](https://github.com/jas0nmjames/playground/pull/258) | Cars turn smoothly, keep a gap, and start and stop at the kerb; drivers park where their walk starts (plan 1.3, [3.70](../decisions.md#370-cars-drive-a-line-of-their-own-and-turn-about-their-wheels)) |
| 2026-12-23 | [#261](https://github.com/jas0nmjames/playground/pull/261) | ATUS help by household type and who was there (gaps F-c and F-d) |
| 2026-12-23 | [#244](https://github.com/jas0nmjames/playground/pull/244) | Usage and cost per milestone (impacts I4) |
| 2026-12-23 | [#264](https://github.com/jas0nmjames/playground/pull/264) | Release prep for viewer v8: v7 frozen in the archive, this milestone drafted |
| 2026-12-23 | [#263](https://github.com/jas0nmjames/playground/pull/263) | The next run's evidence as switches, all off: help by household type, time-use help rates, eldercare, task wages, outcomes by group (plan 2.5) |
| 2026-12-23 | [#259](https://github.com/jas0nmjames/playground/pull/259) | The first minute: a 7:30 AM opening, a way to Full scale and back from the Miniature ([3.74](../decisions.md#374-a-tap-each-way-between-the-cities-up-close-and-the-day-opens-at-730-am)), and a welcome card that follows one household ([3.75](../decisions.md#375-the-welcome-card-shows-the-key-and-one-households-real-morning-and-afternoon)) |
| 2026-12-24 | [#265](https://github.com/jas0nmjames/playground/pull/265) | The lens's tools in a drawer on laptops, so the drawing is larger ([4.13](../decisions.md#413-on-laptops-the-lenss-tools-ride-in-a-drawer-dec-23-2026)) |
| 2026-12-24 | [#262](https://github.com/jas0nmjames/playground/pull/262) | Plain explanations for the 1938 loan map (HOLC) and ALICE; About's feature text brought up to date |
| 2026-12-24 | [#266](https://github.com/jas0nmjames/playground/pull/266) | The draft v9 brief on crime, fraud and trust, and the four older plans it builds on |
| 2026-12-24 | [#267](https://github.com/jas0nmjames/playground/pull/267) | About leads with what the city is and why it was made |
| 2026-12-24 | [#268](https://github.com/jas0nmjames/playground/pull/268) | Release texts brought up to date, and a street zoom that holds its spot when you pause |
| 2026-12-24 | [#269](https://github.com/jas0nmjames/playground/pull/269) | The equity audit rerun before and after the rebuilds ([audit](../../reference/medianville-equity-audit.md)) |
| 2026-12-24 | [#270](https://github.com/jas0nmjames/playground/pull/270) | The crime, fraud and trust brief's evidence gaps researched and its sources checked ([write-up](../../evidence/research-v9-trust-gaps.md)) |
| 2026-12-24 | [#271](https://github.com/jas0nmjames/playground/pull/271) | Find looks up transactions and people, not only places ([3.76](../decisions.md#376-find-looks-up-transactions-and-people-not-only-places)) |
| 2026-12-24 | [#272](https://github.com/jas0nmjames/playground/pull/272) | A district's details say how it compares with the others, by reason ([3.77](../decisions.md#377-a-districts-details-say-how-it-compares-by-reason)) |
| 2026-12-24 | [#278](https://github.com/jas0nmjames/playground/pull/278) | The map sheet's failure pins open from the keyboard, and a missed bus is marked at a stop on the nearest main street ([3.78](../decisions.md#378-a-missed-bus-is-marked-at-a-stop-on-the-nearest-main-street)) |
| 2026-12-24 | [#273](https://github.com/jas0nmjames/playground/pull/273) | One big release instead of v8 and then v9 ([5.16](../decisions.md#516-one-big-release-instead-of-v8-and-then-v9)) |
| 2026-12-24 | [#274](https://github.com/jas0nmjames/playground/pull/274) | Jason's eight answers on the crime, fraud and trust work ([5.17](../decisions.md#517-what-the-crime-fraud-and-trust-work-covers)) |
| 2026-12-24 | [#279](https://github.com/jas0nmjames/playground/pull/279) | A broader mix of jobs, matched to the real mix of US jobs, switched off until the next rebuild ([analysis](../../reference/medianville-jobs-analysis.md)) |
| 2026-12-24 | [#281](https://github.com/jas0nmjames/playground/pull/281) | A visitor feedback form, over the city and on its own page ([6.11](../decisions.md#611-feedback-opens-over-the-city-and-has-its-own-page)) |
| 2026-12-24 | [#280](https://github.com/jas0nmjames/playground/pull/280) | The trust records behind a switch, their trial, the city ledger, the explorer's Trust filter and four lens entries ([3.80](../decisions.md#380-a-trust-record-opens-as-a-ledger-then-what-happened-next)) |
| 2026-12-24 | [#282](https://github.com/jas0nmjames/playground/pull/282) | Externalities: a page on how a day's transactions harm people and places that had no say in them, and who carries it ([6.12](../decisions.md#612-externalities-have-a-page-of-their-own)) |
| 2026-12-24 | [#275](https://github.com/jas0nmjames/playground/pull/275) | One milestone with two releases, and what goes in each |
| 2026-12-24 | [#277](https://github.com/jas0nmjames/playground/pull/277) | Tags for what worked, offered in Find and the data explorer beside what got in the way ([3.79](../decisions.md#379-find-offers-what-worked-beside-what-got-in-the-way)) |
| 2026-12-24 | [#276](https://github.com/jas0nmjames/playground/pull/276) | Community help that was missing: savings circles, mutual aid, rides to a doctor, and help from others in a household's day ([5.18](../decisions.md#518-help-from-others-is-part-of-a-households-day)) |
| 2026-12-24 | [#283](https://github.com/jas0nmjames/playground/pull/283), [#284](https://github.com/jas0nmjames/playground/pull/284) | Externalities' sources opened and checked; the 16 nobody could open come off the page |
| 2026-12-24 | [#285](https://github.com/jas0nmjames/playground/pull/285) | The 19 published days rebuilt once, for the first release, with everything that was waiting ([5.19](../decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)) |
| 2026-12-26 | [#286](https://github.com/jas0nmjames/playground/pull/286) | Shorted pay and theft from homes join the Externalities page |
| 2026-12-26 | [#287](https://github.com/jas0nmjames/playground/pull/287) | 19 hand-written records reworded, and March 3 repacked with only that text changed |
| 2026-12-26 | [#288](https://github.com/jas0nmjames/playground/pull/288) | Full refunds, district comparisons, spotted scams and Find's words for crime read more clearly |
| 2026-12-26 | [#289](https://github.com/jas0nmjames/playground/pull/289) | Release checks: the lens's own page fits a phone, and the release texts brought up to date |
| 2026-12-26 | [#291](https://github.com/jas0nmjames/playground/pull/291) | The milestone gets its name |
| 2026-12-26 | [#293](https://github.com/jas0nmjames/playground/pull/293), [#294](https://github.com/jas0nmjames/playground/pull/294) | Viewer v8 reaches `main`, and its commit and date are filled in |
| 2026-12-26 | [#290](https://github.com/jas0nmjames/playground/pull/290) | An ordinary absence from school isn't a failure ([5.21](../decisions.md#521-an-ordinary-absence-from-school-is-not-a-failure)) |
| 2026-12-26 | [#292](https://github.com/jas0nmjames/playground/pull/292), [#295](https://github.com/jas0nmjames/playground/pull/295) | The data explorer compares a day with an ordinary weekday, then all 19 days at once ([3.81](../decisions.md#381-a-days-summary-sets-it-next-to-an-ordinary-weekday)), ([3.82](../decisions.md#382-all-19-days-at-once-one-subject-at-a-time)) |
| 2026-12-26 | [#296](https://github.com/jas0nmjames/playground/pull/296), [#297](https://github.com/jas0nmjames/playground/pull/297) | M6 and M7 closed; the second release takes in six fidelity ideas ([5.22](../decisions.md#522-the-second-release-is-the-last-and-takes-in-the-fidelity-ideas)) |
| 2026-12-26 | [#304](https://github.com/jas0nmjames/playground/pull/304) | Every distant building in Full scale, from one file ([3.83](../decisions.md#383-the-far-city-comes-from-one-file)) |
| 2026-12-26 | [#300](https://github.com/jas0nmjames/playground/pull/300), [#307](https://github.com/jas0nmjames/playground/pull/307) | The 1965-90 growth era, in Full scale and the Miniature ([3.88](../decisions.md#388-the-196590-growth-era-is-built-along-the-roads)) |
| 2026-12-26 | [#298](https://github.com/jas0nmjames/playground/pull/298), [#305](https://github.com/jas0nmjames/playground/pull/305) | Simulator v3, switched off until the rebuild ([2.14](../decisions.md#214-the-people-their-jobs-and-their-money-are-drawn-again-from-national-surveys)), ([2.15](../decisions.md#215-gaps-by-race-and-sex-are-modeled-one-mechanism-at-a-time)) |
| 2026-12-26 | [#302](https://github.com/jas0nmjames/playground/pull/302) | City buses, school buses and trips to work ([3.89](../decisions.md#389-every-bus-meets-downtown-and-its-riders-are-matched-not-recorded)) |
| 2026-12-26 | [#303](https://github.com/jas0nmjames/playground/pull/303), [#306](https://github.com/jas0nmjames/playground/pull/306) | Each day's own sun, season and weather, and lights that follow the records ([3.87](../decisions.md#387-each-day-has-its-own-sun-season-and-weather)), ([3.93](../decisions.md#393-the-citys-lights-follow-the-records)) |
| 2026-12-26 | [#301](https://github.com/jas0nmjames/playground/pull/301) | The street at eye level: signs, cars and flags ([3.85](../decisions.md#385-the-street-at-eye-level-signs-name-who-is-there-and-cars-look-like-cars)), ([3.86](../decisions.md#386-on-the-street-failure-flags-are-real-flags)) |
| 2026-12-26 | [#299](https://github.com/jas0nmjames/playground/pull/299), [#308](https://github.com/jas0nmjames/playground/pull/308) | Itemized receipts and the steps of a card payment ([3.90](../decisions.md#390-a-grocery-record-opens-with-an-itemized-receipt)), ([3.91](../decisions.md#391-a-card-payment-shows-its-steps-held-pending-posted)) |
| 2026-12-26 | [#309](https://github.com/jas0nmjames/playground/pull/309) | Ten lens entries for the 1965-90 suburbs ([4.14](../decisions.md#414-the-196590-suburbs-get-entries-for-the-whole-district-and-a-mixed-story)) |
| 2026-12-26 | [#310](https://github.com/jas0nmjames/playground/pull/310) | Modeled winter trees ([3.94](../decisions.md#394-a-winter-tree-is-modeled-not-cut-out-of-its-summer-crown)) |
| 2026-12-26 | [#311](https://github.com/jas0nmjames/playground/pull/311) | One finger walks along the street ([3.95](../decisions.md#395-on-the-street-one-finger-walks)) |
| 2026-12-27 | [#312](https://github.com/jas0nmjames/playground/pull/312) | The Systems lens beside the live city ([4.15](../decisions.md#415-in-full-scale-the-lens-opens-beside-the-live-city)) |
| 2026-12-27 | [#315](https://github.com/jas0nmjames/playground/pull/315) | Westside Avenue's search spot fixed |
| 2026-12-28 | [#313](https://github.com/jas0nmjames/playground/pull/313) | The iPhone crash on changing days fixed, and speeds in times real time ([3.96](../decisions.md#396-a-phone-opens-one-day-and-one-city-at-a-time)), ([3.97](../decisions.md#397-the-day-opens-in-real-time-and-speeds-are-times-real-time)) |
| 2026-12-28 | [#314](https://github.com/jas0nmjames/playground/pull/314) | The 19 published days rebuilt on simulator v3 ([5.23](../decisions.md#523-the-published-days-are-rebuilt-for-the-last-time-dec-28-2026)) |
| 2026-12-28 | [#317](https://github.com/jas0nmjames/playground/pull/317) | Four checks of the city, with the misses published ([2.16](../decisions.md#216-four-checks-of-the-finished-city-with-the-misses-published)) |
| 2026-12-28 | [#318](https://github.com/jas0nmjames/playground/pull/318) | The site opens on September 1, over leafy streets ([3.98](../decisions.md#398-the-site-opens-on-september-1-over-leafy-streets)) |
| 2026-12-28 | [#319](https://github.com/jas0nmjames/playground/pull/319) | v8 frozen in the archive, the release named and its share image replaced |
| 2026-12-28 | [#320](https://github.com/jas0nmjames/playground/pull/320) | Viewer v9 reaches `main` |

## Who did what

**Jason James:** the plan and its priorities, the picks from each set of wireframes, the checks of each preview on his phone, and calls made by eye, such as how cars turn about their wheels (3.70) and the way to a person from either city (3.71). They are gathered in [Made by eye](../made-by-eye.md). **Claude:** in Claude Code, a session per plan step, run side by side from the project's threads.

## What it set up next

The milestone's second release, viewer v9, is "Street by street, season by season: people and their odds in finer detail" ([5.24](../decisions.md#524-v9-is-named-street-by-street-season-by-season-people-and-their-odds-in-finer-detail-and-v8-is-frozen)). Era detail on the Light quality setting was planned for it and left out. No further release is planned, and the city can still grow. The README's GIFs show earlier days of the city; Jason skipped retaking them for v8 (Dec 26).
