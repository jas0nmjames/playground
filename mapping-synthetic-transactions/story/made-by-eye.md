# Made by eye

This page gathers what Jason James noticed by using the city: on an iPhone, on a computer, and by reading it closely. Some are defects, some are about speed, and many are design calls: how it moves, how things are found, how it looks and what it says.

Each row was checked against the pull request, the [decision log](decisions.md) or Jason's own message at the time, and the words in quotation marks are Jason's. Claude built the changes. Findings from Claude's own reviews aren't here, and neither are choices between options Claude drew. Those are in the decision log.

## Five that show it best

**Cars that steer ([3.70](decisions.md#370-cars-drive-a-line-of-their-own-and-turn-about-their-wheels)).** Every test of the new car movement had passed. Jason watched it on an iPhone, said the turns didn't feel natural, and named the likely cause: "it might have to do more with how the cars rotate than the speed." That was right. The cars were spinning about their middles, and now they turn about their wheels.

**A way to a person ([3.71](decisions.md#371-people-and-organizations-open-in-the-city-and-a-person-can-be-reached-from-the-city-itself)).** The tests passed here too, because they all started from the data explorer. Jason started from the city: "From the miniature or full scale, I can't figure out how to get to a person link." The person's page also handed its main button to the household. Now a household lists who lives there, a record names who did it and for whom, and a person's day stays about that person.

**An empty Downtown ([3.68](decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour)).** Jason noticed that there were "not many people on the street walking, especially for a downtown area," and suspected why: every walker was tied to a record. That was the cause. When the first crowd still looked empty, Jason worked out when: the walkers "become invisible if the camera is tilted a certain degree" ([#220](https://github.com/jas0nmjames/playground/pull/220#issuecomment-7793098929)).

**Winter trees ([3.94](decisions.md#394-a-winter-tree-is-modeled-not-cut-out-of-its-summer-crown)).** Bare trees were summer trees with holes cut in them. Jason saw "weird circular balls as opposed to a proper tree with no leaves." Now they are modeled, with trunks that fork into branches.

![The same street on March 3. Before, bare trees are round balls of dark loops. After, they have trunks and branches](../screenshots/made-by-eye/winter-trees.jpg)

**From forecasts to externalities ([6.12](decisions.md#612-externalities-have-a-page-of-their-own)).** The plan was to project days into the future, and Claude had sketched it. Jason looked at the sketches, turned the idea down as not actionable, and asked for "externalities" and stakeholders instead, as "an extension of the 'unpaid labor' approach in this project." The first list started from transactions, and Jason turned it around to start from the harm. That became the Externalities page.

## Things that were broken

| Date | What Jason noticed | What changed | Where |
|---|---|---|---|
| Dec 2 | On the map sheet, a "single finger swipe seemed to also zoom in and out instead of only pan." | A new touch now starts clean, so one finger only pans. | [#150](https://github.com/jas0nmjames/playground/pull/150#issuecomment-7345041806) |
| Dec 2 | On a phone, tapping the search icon "taps a building on the map instead of the search button." | Taps on Find no longer reach the city behind it. | [#151](https://github.com/jas0nmjames/playground/pull/151#issuecomment-7350073285) |
| Dec 15 | At street level, "tilting and zooming with two fingers on mobile is buggy." | Two fingers now turn, tilt and zoom about where you stand. | [#200](https://github.com/jas0nmjames/playground/pull/200#issuecomment-7752410940), [3.67](decisions.md#367-full-scales-camera-comes-down-to-street-level) |
| Dec 16 | At a faster playback speed on the iPhone, "few of the buttons on the screen are interactive now." | The Activity feed was adding rows on every frame, which made the iPhone drop taps. It now holds still under a finger, and while its drawer is closed. | [#208](https://github.com/jas0nmjames/playground/pull/208#issuecomment-7786439317), fixed in [#217](https://github.com/jas0nmjames/playground/pull/217) |
| Dec 16 | Some buildings "become bright yellow at night, as if there's a single window on each side of the building." | Glass towers now light pane by pane. | [#220](https://github.com/jas0nmjames/playground/pull/220#issuecomment-7792274252), fixed in [#221](https://github.com/jas0nmjames/playground/pull/221) |
| Dec 16 | Two fingers could pan the Miniature without zooming, but in Full scale "two finger pan also zooms." | The gesture zooms only once the fingers have clearly spread or closed. | [#222](https://github.com/jas0nmjames/playground/pull/222), [3.67](decisions.md#367-full-scales-camera-comes-down-to-street-level) |
| Dec 16 | The numbers on failure flags were "upside down, sometimes." Once the Miniature was fixed, Full scale still had it. | The counts read upright in both cities. | [#227](https://github.com/jas0nmjames/playground/pull/227#issuecomment-7796068994) |
| Dec 26 | "In miniature, the buses don't have a windshield, which looks odd." | They have a windshield and a back window. | [#302](https://github.com/jas0nmjames/playground/pull/302#issuecomment-8104768156) |
| Dec 26 | After the first crash fix, the Miniature looked "blurry," and there were no buses to be seen in Full scale. | The Miniature stays sharp after a switch, and a bus far below carries a round marker. | [#302](https://github.com/jas0nmjames/playground/pull/302#issuecomment-8105960938), [3.89](decisions.md#389-every-bus-meets-downtown-and-its-riders-are-matched-not-recorded) |
| Dec 27 | Another day "initially plays for a few seconds, then pauses. It feels buggy." The playback speed also jumped as the page loaded. | Another day opens paused from the first frame, and the speed carries over. | [#313](https://github.com/jas0nmjames/playground/pull/313#issuecomment-8120211741), [3.96](decisions.md#396-a-phone-opens-one-day-and-one-city-at-a-time) |

![Downtown at night. Before, whole sides of some towers are solid yellow. After, they are lit window by window](../screenshots/made-by-eye/night-towers.jpg)

## Speed and crashes

| Date | What Jason noticed | What changed | Where |
|---|---|---|---|
| Dec 3 | The iPhone showed Full scale well on High, though the site started every phone on Light. | Phones start on High, with a guard that steps down to Light if a load fails. | [3.35](decisions.md#335-full-scale-starts-on-high-on-a-phone-with-a-crash-guard) |
| Dec 26 | The page "crashed several times" on an iPhone 16 Pro. | A phone now holds one city at a time. In a phone-sized test, memory held after moving around fell from about 970 MB to 660 MB. | [#302](https://github.com/jas0nmjames/playground/pull/302#issuecomment-8104780105), [3.92](decisions.md#392-a-phone-holds-one-city-at-a-time-and-one-copy-of-its-streets) |
| Dec 26 | It crashed again when changing days. | A phone gives back the old day and city before it opens the next. Jason confirmed the fix on the iPhone. | [#313](https://github.com/jas0nmjames/playground/pull/313), [3.96](decisions.md#396-a-phone-opens-one-day-and-one-city-at-a-time) |
| Dec 29 | A friend on a bad connection waited a very long time for even the opening day. | People can enter while the day downloads, they see how much is in, and a dropped download goes on from where it stopped. | [#327](https://github.com/jas0nmjames/playground/pull/327), [3.99](decisions.md#399-the-city-opens-while-the-day-downloads-and-a-dropped-download-goes-on) |
| Dec 29 | The first version of that fix still took "about 10 seconds" to show the welcome card on a phone. | The card no longer waits for the 3D city. On a simulated slow phone it shows after about 1 second, down from 7.5. | [#327](https://github.com/jas0nmjames/playground/pull/327), [3.99](decisions.md#399-the-city-opens-while-the-day-downloads-and-a-dropped-download-goes-on) |

## Getting around and finding things

| Date | What Jason noticed | What changed | Where |
|---|---|---|---|
| Dec 2 | In Full scale, "the tabs should navigate without the user having to close multiple overlays after every click." | A district tab only moves the camera. | [#150](https://github.com/jas0nmjames/playground/pull/150#issuecomment-7345041806), [3.18](decisions.md#318-full-scales-navigation) |
| Dec 16 | On a phone, each part of the Systems lens was "too small on the screen." In the first fix, "we're trying to hold too much in a single bottom sheet." | The lens fills the phone's height, with its details in a bottom sheet and the patterns on a card of their own. | [#206](https://github.com/jas0nmjames/playground/pull/206#issuecomment-7774144308), [#211](https://github.com/jas0nmjames/playground/pull/211#issuecomment-7775187662), [4.12](decisions.md#412-on-phones-the-lens-is-a-full-height-stack-with-a-bottom-sheet-dec-16-2026) |
| Dec 16 | Near the ground, the zoom "shifts from zooming in and moving towards a point on the ground, to panning upward towards the street." | The zoom keeps heading for the spot you point at, all the way down to the street. | [#222](https://github.com/jas0nmjames/playground/pull/222#issuecomment-7793479964), [#241](https://github.com/jas0nmjames/playground/pull/241), [3.72](decisions.md#372-one-set-of-movement-rules-for-both-cities-zooming-below-40-m-glides-toward-the-spot-under-the-cursor) |
| Dec 23 | Zooming straight through from the Miniature to Full scale was jarring, with no way back out on a phone. But of the people Jason had asked to try the site, at least one didn't realize Full scale was there. | Zooming through was dropped. A button up close goes to the same street in Full scale, and another comes back. | [3.72](decisions.md#372-one-set-of-movement-rules-for-both-cities-zooming-below-40-m-glides-toward-the-spot-under-the-cursor), [3.74](decisions.md#374-a-tap-each-way-between-the-cities-up-close-and-the-day-opens-at-730-am) |
| Dec 23 | Deep in the side panel, "you have to tap back a bunch before you can close the side menu." | A ✕ closes it from any depth, and Back says where it goes. | [#256](https://github.com/jas0nmjames/playground/pull/256), [3.73](decisions.md#373-a--closes-the-side-panel-from-any-depth-back-names-where-it-goes-and-the-trail-doesnt-loop) |
| Dec 23 | On the lens's laptop layout, blank color squares looked unrefined and icons with names repeated what was already on the page. | A plain drawer that lies over the drawing, which stays large. | [#265](https://github.com/jas0nmjames/playground/pull/265), [4.13](decisions.md#413-on-laptops-the-lenss-tools-ride-in-a-drawer-dec-23-2026) |
| Dec 23 | A small map in the corner of the lens made it too crowded. | Nothing sits over the lens's drawing. | [4.11](decisions.md#411-lens-blocks-on-the-miniature-an-outline-for-the-selected-record-the-board-as-the-lenss-today-plate-dec-16-2026) |
| Dec 24 | A second search bar under the Find button was "clunky." | Find has one field. | [#271](https://github.com/jas0nmjames/playground/pull/271#issuecomment-8039432284), [3.76](decisions.md#376-find-looks-up-transactions-and-people-not-only-places) |
| Dec 26 | At street level "you can't actually move around." You had to go back up to go anywhere. | One finger walks along the street. | [#311](https://github.com/jas0nmjames/playground/pull/311), [3.95](decisions.md#395-on-the-street-one-finger-walks) |

## How it looks

| Date | What Jason noticed | What changed | Where |
|---|---|---|---|
| Nov 23 | The first failure flag, larger and always numbered, was too loud. | A quieter flag that comes down, but stays longer than other marks. | [3.9](decisions.md#39-end-marks-that-linger-and-small-failure-flags-that-come-down) |
| Dec 2 | The districts, stacked north to south, made "the map feel less real." | The city was laid out again as a valley city, with neighborhoods around Downtown on both banks of the river. | [#150](https://github.com/jas0nmjames/playground/pull/150#issuecomment-7345041806), [3.39](decisions.md#339-a5-the-valley-city-is-the-layout-direction) |
| Dec 8 | Beside the project's own test scenes, Full scale's shaded walls and shadows went nearly black, and its trees were dark cones. | Full scale took on the test scenes' light and trees. | [#173](https://github.com/jas0nmjames/playground/pull/173), [the brief](08-realistic-city/prompts/m8-realistic-city.md) |
| Dec 16 | Two sets of gray grid lines lay over a white one on the map: "Too much going on here." | The county view shows one grid. The rest appears as you zoom in. | [#203](https://github.com/jas0nmjames/playground/pull/203#issuecomment-7774990496) |
| Dec 16 | The new crowd was "too many pedestrians for a city of 100,000 people." | Busy near landmarks and main streets, thin on side streets. | [#220](https://github.com/jas0nmjames/playground/pull/220#issuecomment-7793406077), [3.68](decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour) |
| Dec 28 | Few visitors change the day, and bare March trees make a plain first look. | The site opens on September 1, over leafy streets. | [#318](https://github.com/jas0nmjames/playground/pull/318), [3.98](decisions.md#398-the-site-opens-on-september-1-over-leafy-streets) |

**Failure flags (Dec 29).** Jason found the failure flags "too prominent," and picked a flag that is noticed and then settles. Then came two refinements: the settled marks couldn't be found in the Full scale pictures, and "instead of the red X for where it settled, couldn't it just be smaller flags?" ([#329](https://github.com/jas0nmjames/playground/pull/329), [3.111](decisions.md#3111-a-failure-is-noticed-then-settles))

![Downtown at noon. Before, thirteen large numbered flags. After, small flags and one full flag close by](../screenshots/failure-flags/full-scale-desktop.jpg)

## True to life

| Date | What Jason noticed | What changed | Where |
|---|---|---|---|
| Dec 24 | Searching for a lawyer found nobody: in a city of 100,000 people, "there's not a single lawyer as an occupation?" | The city had attorneys, but Find didn't know the everyday word. Now it does. Jason also asked for a review of every profession, and 221 job titles became 558. | [#271](https://github.com/jas0nmjames/playground/pull/271#issuecomment-8039432284), [#279](https://github.com/jas0nmjames/playground/pull/279), [3.76](decisions.md#376-find-looks-up-transactions-and-people-not-only-places) |
| Dec 26 | On a grocery receipt, "some of the food prices seemed a little low compared to today's prices." | Prices follow a published forecast, and small packages cost more per ounce. | [#299](https://github.com/jas0nmjames/playground/pull/299#issuecomment-8106159632), [3.90](decisions.md#390-a-grocery-record-opens-with-an-itemized-receipt) |
| Dec 27 | "This is a fake city. So it's not 'live'." | The speeds are 1×, 10×, 100× and 1000× real time, and "Live" is gone. | [#313](https://github.com/jas0nmjames/playground/pull/313), [3.97](decisions.md#397-the-day-opens-in-real-time-and-speeds-are-times-real-time) |

## What it says

| Date | What Jason noticed | What changed | Where |
|---|---|---|---|
| Dec 2 | British spellings in the copy. | American English everywhere. | [#151](https://github.com/jas0nmjames/playground/pull/151#issuecomment-7350073285), [3.27](decisions.md#327-american-english-in-prose) |
| Dec 23 | A line on the welcome card made the Systems lens sound like simple cause and effect: "it's not a simple causal flow," and people have agency too. | "See how people's choices can be shaped by layers of history, policy, money and place," in Jason's words. | [#259](https://github.com/jas0nmjames/playground/pull/259), [3.75](decisions.md#375-the-welcome-card-shows-the-key-and-one-households-real-morning-and-afternoon) |
| Dec 23 | The welcome card never said "transaction," and a sentence came between the household and its own button. | The card says it, and the button sits with its household. | [#259](https://github.com/jas0nmjames/playground/pull/259), [3.75](decisions.md#375-the-welcome-card-shows-the-key-and-one-households-real-morning-and-afternoon) |
| Dec 24 | "What the day wears down" was too vague a title, and "Costs" too close to the transactions themselves. | The page is called Externalities, with a plain explanation under the title. | [6.12](decisions.md#612-externalities-have-a-page-of-their-own) |
| Dec 26, 28 | "The city in motion" didn't describe enough of the v8 release. The name for v9 shouldn't call the city final, since it can always grow. | "Work, trust and community, and a city refined," then "Street by street, season by season." | [5.20](decisions.md#520-the-milestone-is-named-work-trust-and-community-and-a-city-refined), [5.24](decisions.md#524-v9-is-named-street-by-street-season-by-season-people-and-their-odds-in-finer-detail-and-v8-is-frozen) |
| Dec 29 | The wording about race could be read as over-weighting it: "race is one factor among many to determine outcomes." | The text names income, household, schooling, jobs and place beside race, and says how close the city comes to the surveys. | [#326](https://github.com/jas0nmjames/playground/pull/326) |

## Where the larger direction is

The ideas that shaped whole milestones are told in Jason's own words under "What I wanted" in each chapter: a city that reads as an American town instead of a constellation ([M2](02-miniature-and-map/)), a systems lens around each transaction ([M4](04-the-refined-city/)), and a city that agents can read ([M7](07-open-to-agents/)).

## Adding to this page

When Jason points out something new, the pull request that fixes it adds a row here: the date, what Jason noticed, in Jason's own words where they are written down, what changed, and a link. If a test, a review or Claude found it first, it goes in the decision log only. Dates are 2026, in Eastern time, so a few are a day earlier than in the log.
