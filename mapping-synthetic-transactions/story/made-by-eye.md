# Made by eye

Jason James directs Medianville's design in two ways: by deciding how each design question gets explored and settled, and by using the city closely and noticing what is wrong or could be better. This page gathers both.

- **[How Jason directs the design](#how-jason-directs-the-design):** [labs for how it looks](#labs-for-how-it-looks), [wireframes for how it works](#wireframes-for-how-it-works), [the city's layout, round by round](#the-citys-layout-round-by-round), [what Jason turned down](#what-jason-turned-down), and [effort where it counts](#effort-where-it-counts).
- **[What Jason noticed](#what-jason-noticed):** [five that show it best](#five-that-show-it-best), then [defects](#things-that-were-broken), [speed](#speed-and-crashes), [finding things](#getting-around-and-finding-things), [looks](#how-it-looks), [realism](#true-to-life) and [words](#what-it-says).

Claude drew the options, often recommended one, and built what was chosen. Each entry was checked against the pull request, the [decision log](decisions.md) or Jason's own message at the time. Words in quotation marks beside Jason's name are Jason's, unless the entry names another source. What Claude's own reviews found isn't here. It is in the decision log, where every decision says whose call it was.

## How Jason directs the design

The ideas that shaped whole milestones are told in Jason's own words under "What I wanted" in each chapter: a city that reads as an American town instead of a constellation ([M2](02-miniature-and-map/)), a systems lens around each transaction ([M4](04-the-refined-city/)), and a city that agents can read ([M7](07-open-to-agents/)). This part is about how the design gets from an idea to a choice.

### Labs for how it looks

When the question is how something should look, sound or feel, Jason asks for a lab first: a small working prototype, often with several versions side by side, made before the real city is touched. Eight of them set the look of Medianville. The later ones are kept in [`labs/`](../labs/).

| Date | The question | What was compared | Jason's call | Where |
|---|---|---|---|---|
| Nov 17 | What should the city look like? | Three working prototypes: Tiles, a pixel city; Tabletop, a tilt-shift miniature; Six Streets, a cut-paper cross-section. | Tabletop, for its sense of a real place, with Tiles' range of buildings, softer shapes and a range of skin tones added. | [3.1](decisions.md#31-three-visual-directions-prototyped-then-tabletop) |
| Nov 18 | How can one transaction show what shaped it? | Prototypes of the Systems lens: six layers pulled apart, a cross-section, and one household drawn as plumbing. | The layers pulled apart. The lens keeps the same visual style as the city. | [4.1](decisions.md#41-exploded-view-the-works-and-section-dropped), [4.3](decisions.md#43-one-visual-system-with-biesty-in-the-structure-only) |
| Nov 19 | How can the miniature look photographed? | Seven photographs from Jason, then a test block with each change on its own switch. | Keep the light, the materials and the haze, drop the lens blur, and let the board turn. | [3.6](decisions.md#36-a-photographic-miniature-without-lens-blur), [the record](04-the-refined-city/medianville-miniature-realism.md) |
| Nov 20 | What should a day sound like? | A sound lab, with the city and its transactions as separate layers. | Sound starts off. The background stays low, and the transactions can be heard over it. | [3.7](decisions.md#37-sound-off-by-default-mix-a) |
| Nov 26 | How real should the Miniature be? | [Four looks of one block](../labs/h4-realism/), pictured below. | Look 4, "Photographed, alive." Jason singled out the walking legs as what made it feel real. | [3.12](decisions.md#312-the-miniatures-direction-look-4-photographed-alive) |
| Nov 30 | What makes each district its own place? | [One street for each district](../labs/era-kits/), built the way its own era built. | Trees stay in leaf, some newer houses show what their owners changed, and history is never labeled on the land. | [the notes](../labs/era-kits/NOTES.md) |
| Dec 2, 3 | Where does the Miniature end? | [Edges for the board](../labs/board-edge-collar/), then a table under it, a table to the horizon, and no table. | The board on its own, with its edge printed like the margin of a map. | [3.33](decisions.md#333-the-miniature-ends-in-v3s-board-edge-printed-as-the-map-sheets-margin) |
| Dec 8 | How should places be named on the Miniature? | [Six label styles](../labs/board-edge-and-labels/), by day, dusk and night, on a computer and a phone. | Pinned labels, each with a stem down to its place. | [3.57](decisions.md#357-miniature-labels-scale-with-the-board-clamped-640-px-lower-ranks-give-way), [3.58](decisions.md#358-miniature-labels-pinned-chips) |

![Four looks of the same city block at noon, side by side: the viewer as it was, a built model, a photographed street, and the photographed street with walking people and moving trees](../screenshots/made-by-eye/four-looks.jpg)

The labs then became the standard for the real thing. On Dec 8, Jason's brief had Full scale compared with the district streets lab and brought up to its light and trees ([3.46](decisions.md#346-full-scale-takes-the-era-kits-labs-light)). A second brief, on Dec 15, did the same for the buildings and streets of every district, starting with Downtown ([3.60](decisions.md#360-downtown-frames-the-courthouse-era-kit-detail-per-district-starting-with-downtown)).

### Wireframes for how it works

When the question is where something goes, or what happens when you tap it, Jason asks for wireframes first: gray boxes and labels, at the width of a phone. Only the version Jason picks gets built. It has been the rule since Nov 30 ([5.6](decisions.md#56-wireframes-in-the-chat-before-full-renders)), and it does two jobs:

- **It's a way to design.** Several versions can be compared in one sitting, even from a phone.
- **It saves usage.** A wireframe takes a small fraction of the tokens and time of a working lab. Labs are kept for questions about looks, which a gray box can't answer.

Jason holds the work to it. On Dec 23, Claude was starting on new ways to reach a person's day and asked if Jason wanted a drawing first. "Let's see a wireframe first please," Jason said, and the building waited ([3.71](decisions.md#371-people-and-organizations-open-in-the-city-and-a-person-can-be-reached-from-the-city-itself)). On Dec 24, two versions were hard to compare the way Claude had drawn them, and Jason asked for them "in a more digestible side by side way" ([3.80](decisions.md#380-a-trust-record-opens-as-a-ledger-then-what-happened-next)). This is what came back:

![Two wireframes of the same stolen car, side by side at phone size. A, the ledger, lists what was lost, what came back and the time spent. B, the steps, runs from loss to repair](../screenshots/made-by-eye/wireframe-side-by-side.jpg)

| Date | The question | What was compared | Jason's call | Where |
|---|---|---|---|---|
| Nov 30 | Where does the map go in Full scale? | A live thumbnail, a plain button, and a button with the county's outline. | The thumbnail on a computer, and the outlined button on a phone. | [5.6](decisions.md#56-wireframes-in-the-chat-before-full-renders), [the record](../reference/medianville-view-architecture.md) |
| Dec 8 | How does the new city fit on the Miniature's board? | [A drawing in text](08-realistic-city/a1-wireframe.md), with four open questions. | Rivers and roads run cleanly between the tiles, though Claude recommended bending them to follow the plan. Out of town is a printed arrow, not a tile. | [3.53](decisions.md#353-the-miniature-is-plan-v2s-board) |
| Dec 16 | How should the Systems lens show what helped? | [Beside what hurt, behind a switch, or as two columns](../labs/lens-what-helped/). | The switch: What hurt, What helped, or Both. | [4.10](decisions.md#410-what-helped-behind-a-switch-in-the-lens-dec-16-2026) |
| Dec 16 | How does the lens fit on a phone? | Tabs, which were Jason's first idea; the full drawing with a bottom sheet; and a step-by-step version. | The full drawing with a bottom sheet, over the tabs. | [4.12](decisions.md#412-on-phones-the-lens-is-a-full-height-stack-with-a-bottom-sheet-dec-16-2026) |
| Dec 23 | How do you get out of a deep side panel? | Four options, from breadcrumbs to a list of every step. | Two of them together: a ✕ with a named Back, and a trail that never loops. | [3.73](decisions.md#373-a--closes-the-side-panel-from-any-depth-back-names-where-it-goes-and-the-trail-doesnt-loop) |
| Dec 24 | How should a theft or a scam read? | A ledger or a timeline, pictured above. | The ledger, which Claude also recommended. | [3.80](decisions.md#380-a-trust-record-opens-as-a-ledger-then-what-happened-next) |
| Dec 26 | How do you compare one day with another? | One day beside an ordinary weekday, all 19 days at once, or one household on two days. | "A first, then B." Both were built. | [3.81](decisions.md#381-a-days-summary-sets-it-next-to-an-ordinary-weekday), [3.82](decisions.md#382-all-19-days-at-once-one-subject-at-a-time) |
| Dec 26 | Where does the lens open in Full scale? | Three sketches: over the city, over a picture of the block, or beside the live city. | Beside the live city, so a layer and its street are seen together. | [4.15](decisions.md#415-in-full-scale-the-lens-opens-beside-the-live-city) |
| Dec 29 | What could people interact with from a public post? | Three tappable sketches: turn a neighborhood, follow one household, or tap through a day. | "Let's go with B," one household, which Claude also recommended. Then the images had to be "up to date." | [6.13](decisions.md#613-two-families-day-is-a-small-page-to-share) |
| Dec 30 | How do you show a day that goes through beside one that doesn't? | Jason's own idea, "show both families side by side and then show the failure in one and not the other," drawn as a split screen and as two columns. | The split screen, which Claude also recommended. | [6.13](decisions.md#613-two-families-day-is-a-small-page-to-share) |

### The city's layout, round by round

On Dec 2, Jason said that the districts, stacked north to south, made "the map feel less real" ([#150](https://github.com/jas0nmjames/playground/pull/150#issuecomment-7345041806)). A ring of suburbs around Downtown was the first answer, and three versions were drawn. On Dec 7 Jason turned down all three, including the one Claude recommended: a real city is imperfect and grows over time ([3.38](decisions.md#338-the-three-ring-layout-drawings-are-a-no-go)).

Five rounds of drawings followed in two days ([the notes on each round](../screenshots/layout-exploration/README.md)). The first valley city "feels real," Jason said, but its suburbs were too neat. The second "does not feel real." Jason then brought in research and reference images: the curving streets of Levittown, and a builder's map of a suburb drawn in phases. The fourth round was "almost perfect," and the fifth was chosen and built ([3.39](decisions.md#339-a5-the-valley-city-is-the-layout-direction)).

![Three drawings of the city's layout: the ring, turned down on Dec 7; the second round of the valley city, which Jason said does not feel real; and the fifth round, chosen on Dec 8](../screenshots/made-by-eye/layout-rounds.jpg)

On Dec 26 the city gained the years it had skipped, 1965 to 1990, from another set of sketches. Jason chose homes along the roads over one belt to the south, and houses as they would look today over the way they looked when new ([3.88](decisions.md#388-the-196590-growth-era-is-built-along-the-roads)).

### What Jason turned down

- **One household drawn as plumbing.** It tied the Systems lens to pipes the city doesn't have ([4.1](decisions.md#41-exploded-view-the-works-and-section-dropped)).
- **A faded crowd.** One way to make the people with transactions stand out was to gray or dim everyone else. In the mockups, that treated the others as lesser. Now the people with a transaction carry a small diamond instead ([3.68](decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour)).
- **A shorter receipt.** Claude recommended a summary that opens on a tap, because the full list is long on a phone. Jason chose the whole receipt ([3.90](decisions.md#390-a-grocery-record-opens-with-an-itemized-receipt)).
- **A smaller last release.** Claude recommended adding some of the ideas for a more lifelike city. Jason took the whole list ([5.22](decisions.md#522-the-second-release-is-the-last-and-takes-in-the-fidelity-ideas)).
- **A tagline about the age of AI,** for the project's video ([6.10](decisions.md#610-a-short-social-video-and-readme-gifs-that-show-the-citys-quality-with-the-cost-of-making-it)).

### Effort where it counts

Drawing before building is one way to save usage. Jason also decides what is worth building, in what order, and with how much effort.

- **Not yet.** The new layout was noted on Dec 2 and left for later: "let's not try to build it now because that's gonna be a big build" ([#150](https://github.com/jas0nmjames/playground/pull/150#issuecomment-7345587873)). The drawings came first, so the ring that Jason later turned down was never built.
- **First things first.** On Dec 8, Jason put one city across every view ahead of smoother cars. Two views showing two different cities was a bigger untruth than cars that turn badly ([3.44](decisions.md#344-one-city-across-every-view-before-smooth-car-motion)).
- **The right model for the job.** Jason's brief for the valley city saves the strongest model for places "where a mistake would be expensive or hard to see," and gives building and counting to smaller ones ([the brief](06-refinements/prompts/wave3v-a5-spec-plan-v2.md)). On Dec 15, Jason asked for a routine job to run "in Sonnet or something else you recommend to be efficient with usage."
- **One rebuild, not one per feature.** New kinds of records waited so that all 19 days could be rebuilt once, with the release ([5.19](decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)).
- **Knowing when to stop.** On thinning the crowd: "If this is a fairly easy solve, go for it. If it's more complicated, we don't have to worry about further refinement right now" ([#220](https://github.com/jas0nmjames/playground/pull/220#issuecomment-7793406077)).

What the work used is counted, milestone by milestone, in [the usage account](../reference/medianville-impacts-usage.md).

## What Jason noticed

These started with Jason using the city: on an iPhone, on a computer, and by reading it closely.

### Five that show it best

**Cars that steer ([3.70](decisions.md#370-cars-drive-a-line-of-their-own-and-turn-about-their-wheels)).** Every test of the new car movement had passed. Jason watched it on an iPhone, said the turns didn't feel natural, and named the likely cause: "it might have to do more with how the cars rotate than the speed." That was right. The cars were spinning about their middles, and now they turn about their wheels.

**A way to a person ([3.71](decisions.md#371-people-and-organizations-open-in-the-city-and-a-person-can-be-reached-from-the-city-itself)).** The tests passed here too, because they all started from the data explorer. Jason started from the city: "From the miniature or full scale, I can't figure out how to get to a person link." The person's page also handed its main button to the household. Now a household lists who lives there, a record names who did it and for whom, and a person's day stays about that person.

**An empty Downtown ([3.68](decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour)).** Jason noticed that there were "not many people on the street walking, especially for a downtown area, compared to the labs designs," and suspected why: every walker was tied to a record. That was the cause. When the first crowd still looked empty, Jason worked out when: the walkers "become invisible if the camera is tilted a certain degree" ([#220](https://github.com/jas0nmjames/playground/pull/220#issuecomment-7793098929)).

**Winter trees ([3.94](decisions.md#394-a-winter-tree-is-modeled-not-cut-out-of-its-summer-crown)).** Bare trees were summer trees with holes cut in them. Jason saw "weird circular balls as opposed to a proper tree with no leaves." Now they are modeled, with trunks that fork into branches.

![The same street on March 3. Before, bare trees are round balls of dark loops. After, they have trunks and branches](../screenshots/made-by-eye/winter-trees.jpg)

**From forecasts to externalities ([6.12](decisions.md#612-externalities-have-a-page-of-their-own)).** The plan was to project days into the future, and Claude had sketched it. Jason looked at the sketches, turned the idea down as not actionable, and asked for "externalities" and stakeholders instead, as "an extension of the 'unpaid labor' approach in this project." The first list started from transactions, and Jason turned it around to start from the harm. That became the Externalities page.

### Things that were broken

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
| Dec 29 | On the page to share, "I'm not understanding how a nurse and hotel housekeeper could earn $190,000 together." | The page now shows families near the middle of the data and says what they earn. A wider check of how realistic the data is, and a fix for household finances, started from the same question. | [#331](https://github.com/jas0nmjames/playground/pull/331), [6.13](decisions.md#613-two-families-day-is-a-small-page-to-share) |

![Downtown at night. Before, whole sides of some towers are solid yellow. After, they are lit window by window](../screenshots/made-by-eye/night-towers.jpg)

### Speed and crashes

| Date | What Jason noticed | What changed | Where |
|---|---|---|---|
| Dec 3 | The iPhone showed Full scale well on High, though the site started every phone on Light. | Phones start on High, with a guard that steps down to Light if a load fails. | [3.35](decisions.md#335-full-scale-starts-on-high-on-a-phone-with-a-crash-guard) |
| Dec 26 | The page "crashed several times" on an iPhone 16 Pro. | A phone now holds one city at a time. In a phone-sized test, memory held after moving around fell from about 970 MB to 660 MB. | [#302](https://github.com/jas0nmjames/playground/pull/302#issuecomment-8104780105), [3.92](decisions.md#392-a-phone-holds-one-city-at-a-time-and-one-copy-of-its-streets) |
| Dec 26 | It crashed again when changing days. | A phone gives back the old day and city before it opens the next. Jason confirmed the fix on the iPhone. | [#313](https://github.com/jas0nmjames/playground/pull/313), [3.96](decisions.md#396-a-phone-opens-one-day-and-one-city-at-a-time) |
| Dec 29 | A friend on a bad connection waited a very long time for even the opening day. | People can enter while the day downloads, they see how much is in, and a dropped download goes on from where it stopped. | [#327](https://github.com/jas0nmjames/playground/pull/327), [3.99](decisions.md#399-the-city-opens-while-the-day-downloads-and-a-dropped-download-goes-on) |
| Dec 29 | The first version of that fix still took "about 10 seconds" to show the welcome card on a phone. | The card no longer waits for the 3D city. On a simulated slow phone it shows after about 1 second, down from 7.5. | [#327](https://github.com/jas0nmjames/playground/pull/327), [3.99](decisions.md#399-the-city-opens-while-the-day-downloads-and-a-dropped-download-goes-on) |

### Getting around and finding things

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

### How it looks

| Date | What Jason noticed | What changed | Where |
|---|---|---|---|
| Nov 23 | The first failure flag, larger and always numbered, was too loud. | A quieter flag that comes down, but stays longer than other marks. | [3.9](decisions.md#39-end-marks-that-linger-and-small-failure-flags-that-come-down) |
| Dec 2 | The districts, stacked north to south, made "the map feel less real." | The city was laid out again as a valley city, with neighborhoods around Downtown on both banks of the river. | [#150](https://github.com/jas0nmjames/playground/pull/150#issuecomment-7345041806), [3.39](decisions.md#339-a5-the-valley-city-is-the-layout-direction) |
| Dec 8 | Beside the project's own labs, Full scale's shaded walls and shadows went nearly black, and its trees were dark cones. | Full scale took on the labs' light and trees. | [#173](https://github.com/jas0nmjames/playground/pull/173), [the brief](08-realistic-city/prompts/m8-realistic-city.md) |
| Dec 16 | Two sets of gray grid lines lay over a white one on the map: "Too much going on here." | The county view shows one grid. The rest appears as you zoom in. | [#203](https://github.com/jas0nmjames/playground/pull/203#issuecomment-7774990496) |
| Dec 16 | The new crowd was "too many pedestrians for a city of 100,000 people." | Busy near landmarks and main streets, thin on side streets. | [#220](https://github.com/jas0nmjames/playground/pull/220#issuecomment-7793406077), [3.68](decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour) |
| Dec 28 | Few visitors change the day, and bare March trees make a plain first look. | The site opens on September 1, over leafy streets. | [#318](https://github.com/jas0nmjames/playground/pull/318), [3.98](decisions.md#398-the-site-opens-on-september-1-over-leafy-streets) |

**Failure flags (Dec 29).** Jason found the failure flags "too prominent," and picked a flag that is noticed and then settles. Then came two refinements: the settled marks couldn't be found in the Full scale pictures, and "instead of the red X for where it settled, couldn't it just be smaller flags?" ([#329](https://github.com/jas0nmjames/playground/pull/329), [3.111](decisions.md#3111-a-failure-is-noticed-then-settles))

![Downtown at noon. Before, thirteen large numbered flags. After, small flags and one full flag close by](../screenshots/failure-flags/full-scale-desktop.jpg)

### True to life

| Date | What Jason noticed | What changed | Where |
|---|---|---|---|
| Dec 24 | Searching for a lawyer found nobody: in a city of 100,000 people, "there's not a single lawyer as an occupation?" | The city had attorneys, but Find didn't know the everyday word. Now it does. Jason also asked for a review of every profession, and 221 job titles became 558. | [#271](https://github.com/jas0nmjames/playground/pull/271#issuecomment-8039432284), [#279](https://github.com/jas0nmjames/playground/pull/279), [3.76](decisions.md#376-find-looks-up-transactions-and-people-not-only-places) |
| Dec 26 | On a grocery receipt, "some of the food prices seemed a little low compared to today's prices." | Prices follow a published forecast, and small packages cost more per ounce. | [#299](https://github.com/jas0nmjames/playground/pull/299#issuecomment-8106159632), [3.90](decisions.md#390-a-grocery-record-opens-with-an-itemized-receipt) |
| Dec 27 | "This is a fake city. So it's not 'live'." | The speeds are 1×, 10×, 100× and 1000× real time, and "Live" is gone. | [#313](https://github.com/jas0nmjames/playground/pull/313), [3.97](decisions.md#397-the-day-opens-in-real-time-and-speeds-are-times-real-time) |
| Dec 29 | On the shareable page about one family: "I’m not understanding how a nurse and hotel housekeeper could earn $190,000 together." Jason then asked if the data as a whole is realistic. | The city’s incomes were checked against the Census. The totals hold up. This family’s pay is possible but rare, and its investment income has no savings behind it. The README now lists that and four other limits. | [#332](https://github.com/jas0nmjames/playground/pull/332) |

### What it says

| Date | What Jason noticed | What changed | Where |
|---|---|---|---|
| Dec 2 | British spellings in the copy. | American English everywhere. | [#151](https://github.com/jas0nmjames/playground/pull/151#issuecomment-7350073285), [3.27](decisions.md#327-american-english-in-prose) |
| Dec 23 | A line on the welcome card made the Systems lens sound like simple cause and effect: "it's not a simple causal flow," and people have agency too. | "See how people's choices can be shaped by layers of history, policy, money and place," in Jason's words. | [#259](https://github.com/jas0nmjames/playground/pull/259), [3.75](decisions.md#375-the-welcome-card-shows-the-key-and-one-households-real-morning-and-afternoon) |
| Dec 23 | The welcome card never said "transaction," and a sentence came between the household and its own button. | The card says it, and the button sits with its household. | [#259](https://github.com/jas0nmjames/playground/pull/259), [3.75](decisions.md#375-the-welcome-card-shows-the-key-and-one-households-real-morning-and-afternoon) |
| Dec 24 | "What the day wears down" was too vague a title, and "Costs" too close to the transactions themselves. | The page is called Externalities, with a plain explanation under the title. | [6.12](decisions.md#612-externalities-have-a-page-of-their-own) |
| Dec 26, 28 | "The city in motion" didn't describe enough of the v8 release. The name for v9 shouldn't call the city final, since it can always grow. | "Work, trust and community, and a city refined," then "Street by street, season by season." | [5.20](decisions.md#520-the-milestone-is-named-work-trust-and-community-and-a-city-refined), [5.24](decisions.md#524-v9-is-named-street-by-street-season-by-season-people-and-their-odds-in-finer-detail-and-v8-is-frozen) |
| Dec 29 | The wording about race could be read as over-weighting it: "race is one factor among many to determine outcomes." | The text names income, household, schooling, jobs and place beside race, and says how close the city comes to the surveys. | [#326](https://github.com/jas0nmjames/playground/pull/326) |

## Adding to this page

Two things add a row here, in the same pull request as the work:

- **A design question settled from a lab, wireframes or sketches:** the date, the question, what was compared, Jason's call, and a link.
- **Something Jason noticed:** the date, what it was, in Jason's own words where they are written down, what changed, and a link. If a test, a review or Claude found it first, it goes in the decision log only.

Dates are 2026, in Eastern time, so a few are a day earlier than in the log.
