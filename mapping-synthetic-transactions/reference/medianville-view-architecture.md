Medianville view architecture (draft, Nov 30, 2026)
Status: decided Nov 30. Jason's answers are under each item. The decision-log entries at the end go into `story/decisions.md` when the build lands.
Wave 1, last item, of `claude/medianville-build-plan-2026-11-30.md`. Started from `claude/medianville-view-architecture-handoff.md`. Read against the repo's `story/decisions.md` on `development` and the city plan spec (`reference/medianville-city-plan-spec.md`, PR #146), sections 1, 3, 7 and 8.
Model / effort / fan-out: Claude app on Opus 5.5, high effort; no subagents.
Method (Jason, Nov 30): layout and interaction questions in this session are settled with light inline wireframes in the chat, not full renders; only the chosen direction goes to a lab or the build. Logged as decision 5.6 in the repo (PR #147 into `development`), with a line in the README and About.
The shape in one paragraph
Two views of the land, one overlay, one page. The switch holds the two cities: Miniature | Full scale (M toggles, as today). The Systems lens stays what decision 4.4 made it: an overlay reached from a record's or place's details and the L key, not a third view in the switch. Data stays a header link to the explorer (6.5). Today's Map stops being a view and becomes the Full scale city's minimap, which expands into the full map sheet. Everything the day is (clock, day, speed, filters, selection) is shared, so switching changes only how the land is drawn.
1. Names and switcher
Recommendation:

* The switch reads Miniature | Full scale. "Full scale" says what is different (one home per household) without implying the Miniature is the wrong city; it fits two segments at 390 px, where "Detailed city" does not. Accessible names and tooltips spell it out: "Miniature: one home stands for about 150 households" and "Full scale: every household in its own home".
* Alternatives if "Full scale" doesn't land: Miniature | City, Miniature | One to one, Miniature | Detailed.
* The Miniature opens first (it loads fastest and shows the whole day at once). Deep links open the view they name.
* The switch stays where 7.6 put it: in the header at 1,280 px and wider, over the city's top-left corner below that, with Systems lens beside it. Data and About stay links (7.9).
* The Map retires as a view (supersedes 3.2's two views; its look from 7.5 carries over). It becomes the Full scale city's minimap, drawn in the map sheet's style from the plan, with "Distances not to scale", the county line and the camera's footprint. A button on the minimap expands it to the full sheet over the city; tapping a place on the sheet flies there and closes it. The Miniature needs no minimap: the whole board is on screen.

Jason (Nov 30): yes to the names and the Miniature opening first. On the minimap:

* The minimap and today's Map are one map at two sizes, regenerated from the city plan in today's sheet style (7.5). The old sheet follows v3's 20 × 20 board, so it is redrawn, not reused.
* Desktop: a live thumbnail (option A, about 180 px, bottom right of the city), with the camera's footprint as an orange box.
* Phone: a 44 px button with a static county outline (option C, top of the right-hand stack, above zoom). The outline is drawn once; a dot jumps to the district the camera is in. Accessible name: "Map: you're in Inner suburbs".
* Either one opens the same full sheet over the city's area: header and clock stay, centred on the camera's footprint, pinch and drag, street names on zoom. Close, Escape or back returns to the same spot and puts focus back on the minimap. Tapping a place shows a card with "Fly here", which closes the sheet, flies there and opens its details. The sheet is a dialog with its places as a list for screen readers.
* The day keeps playing while the sheet is open (Jason, Nov 30). Only the lens pauses playback (4.4).
* Compared as three inline wireframes (A live thumbnail, B plain button, C button with outline) rather than a lab; see "Method" above.

2. What carries across a switch
Recommendation:

* Always carries: clock, day, speed, play or pause, filters, the open record or household or place, the Activity list and its hold state (3.11), sound.
* Camera: each view keeps its own last camera, but a switch aims the other view at the same part of the city. Miniature → Full scale: the tile under the camera's target gives its district and neighbourhood (spec section 7's tile rectangles), and Full scale flies to that neighbourhood's centre at its default height. Full scale → Miniature: the tile that holds the camera's target, at the Miniature's default zoom.
* Selection in Full scale → Miniature: a household highlights its representative home with a ring, and its details say "This home stands for 150 households, including H12345". A place highlights its representative place, or its own fixed tile if it's a landmark. A record keeps its id and redraws its path between the representative buildings.
* Selection in Miniature → Full scale: a representative home stands for a group, so switching opens its neighbourhood with those households tinted and lists them in the details; it doesn't pick one at random. A record is the same record at its real addresses.
* This needs data from wave 2: each household's and place's representative building, computed once with the same SHA-256 ordering as the addresses, so both views and the explorer agree. Added to the wave 2 brief.
* URL: the hash already carries `view`, `record`, `household` and `lens`. Add `place`, `t` (minute) and `cam` (x, z, height, heading) so a link reopens the same moment in the same spot. `view=map` links redirect to `view=full` with the minimap open.

Jason (Nov 30): yes.
3. The Full scale city's chrome
Recommendation (sketch below):

* District tabs: the six district names (Downtown, Inner suburbs, Outer suburbs, Satellite city, Rural town, Open country) as a tab row along the city's top edge at 1,280 px and wider. Below that, one chip with the current district and a chevron ("Downtown ▾") opens the list. Keys 1–6 jump to a district. Tabs fly the camera; they don't filter records.
* Minimap (decided, see 1): a live thumbnail of about 180 px on desktop, bottom right above Sound and View settings; on a phone, a 44 px button with a static county outline at the top of the right-hand stack. Both open the full sheet. Hidden while a details sheet or the Activity drawer covers the city.
* Search and fly-to: a search field beside the district tabs ("Find a place, street or address"), an icon on a phone. It searches places, streets, neighbourhoods and addresses from the wave 2 lookup, and record or household ids. Choosing a result flies there and opens its details.
* Quality and tilt-shift: one View settings button on the city (beside Sound) with quality (Light, Balanced, High) and tilt-shift, remembered per view. Defaults: Miniature tilt-shift on, Full scale off (the 3.13 revision).
* Details rail and Activity: unchanged from today. On a phone both stay sheets over the city; the district chip and switch stay visible above a half-height sheet.
* Phone corners: top left the switch and Systems lens, with the district chip and search under them; top right the minimap outline button, then zoom and turn stacked down the right edge; bottom left Key; bottom right Sound and View settings.

Jason (Nov 30): yes, built on the recent decisions: the compact header below 1,280 px (7.6), the Key button where the legend strip doesn't fit (7.7), the day control in the header (7.8), Data and About as links (7.9, under review in item 5), Sound on the city's bottom-right corner (7.11), the Activity feed holding still while used (3.11), 44 px touch targets (7.10), and the minimap choice in item 1.
4. Tapped place → details → lens
Recommendation:

* A place's details show: name and kind; its organization; its address (Full scale) or "stands for N places in Garfield Park" (Miniature); today's records here so far, by kind, with failures in crimson and their count; the last few records as rows that open; one line of history from the lens circumstance attached to it (spec section 6), marked "Composite"; then Open in systems lens.
* Scenery (the river, Ash River Park, the elevator if it has no organization) opens a short sheet: name, and the history line if one is attached; no record counts.
* Round trip: opening the lens pauses playback (4.4) and stores the view, camera and selection. Back to the city or Esc returns to exactly that view and spot with the same sheet open, in either city. A place off the mapped blocks opens its district tier (4.6).
* Data: each place's details also get "Open in data explorer", filtered to that place (6.5).

Jason (Nov 30): fine for now; open to more. Additions accepted Nov 30: where today's visitors came from (a count by home district, the place-level version of the ribbons); a small histogram of the day's records here by hour, like the timeline; failure reasons grouped ("12 declined cards, 3 closed"); for a Miniature representative place, the list of places it stands for; and Copy for AI on a place, as records have (M7).
5. Systems lens and Data
Recommendation: keep both where they are. The lens is an overlay (4.4) reached from details and L; Data is a separate page linked from the header and from every record, household and place (5.1, 6.5). So "four views" is really two views, an overlay and a page, and only the two cities sit in the switch.
Jason (Nov 30): the lens stays an overlay. Data must not get lost: it should sit at the same level as the lens on desktop and phone. Follow-up proposal below ("Data at the lens's level").
6. Record language at two scales
Recommendation:

* Same language in both cities: the Miniature palette (the bright `mini` colours from `H.REC`) for paths and movers in both, since both are lit 3D scenes; the darker `map` inks go to the minimap and the full sheet. Line widths are set in screen pixels, so a path reads the same at both scales.
* Bills vs public services (red-green colour blindness): keep the hues; strengthen pattern and head. Bill stays long dashes with a square head. Public service gets dash-dot and a triangle head. Today both use long dashes, and public service's ring duplicates unpaid work's ring, so this fixes two clashes at once.
* Where a failure's × lands: at the place where the attempt stopped, which is the record's place (the store that declined the card, the closed office). The path runs there and ends at the ×, and the place's failure flag rises on the same spot. A failure with no trip (an autopay that bounced) puts its × at the home. This retires "stopping halfway" (3.3); crimson and the × still mark the failure without colour.
* Failures are never sampled (3.4), at either scale.

Jason (Nov 30): yes.
7. Flow ribbons in the Miniature
Recommendation: yes. Ribbons between the six districts, summed over the day so far, shown when the whole board is in view and fading as you zoom into a district. A switch in the Key picks the measure; default Records (each record counts once), with Money and Failures as the others. Records is the measure that gives unpaid work and public services the same weight as purchases; Money leaves them out by definition. Failures are exact counts, never sampled. If the board reads as cluttered with tilt-shift on, ribbons start off and the Key turns them on.
Jason (Nov 30): yes.
8. Load and performance
Recommendation:

* The Miniature loads first, as now (3.8). Full scale downloads nothing until it's needed, then: the plan and address lookup and a coarse layer for the whole county (ground, river, roads, massing boxes) on first switch; detail per 300 m chunk around the camera, era detail only within about 600 m (the era kits note).
* On desktop with a fast connection, prefetch the coarse layer once the day has loaded; never on a phone or with Save-Data.
* Quality defaults: Miniature Balanced on phones, High on desktop; Full scale Light on phones, Balanced on desktop. iPhone 14 floor: about 30 fps at Balanced in the Miniature and at Light in Full scale (revising 3.14, which named only the Miniature). If the frame rate stays under 24 for five seconds, drop one level and say so in a toast.

Jason (Nov 30): yes.
9. Accessibility
Recommendation:

* The Activity list stays the accessible route to every record, in both views.
* The switch is a two-option group of real buttons; M toggles. After a switch, focus stays on the switch and a polite live region says where you are: "Full scale. Downtown, Courthouse Square. 7:40 a.m. Record R1234 open."
* District tabs are a tablist (arrow keys, Home, End); 1–6 jump. Search is a combobox. The minimap is a button that opens the full sheet, whose places are a list for screen readers.
* Each city gives screen readers a district summary ("Downtown: 4,210 records so far, 31 failures"), updated at most once a minute.
* Reduced motion: camera moves cut with a short crossfade instead of flying; ribbons hold still and update once a minute; movers become end marks only.

Jason (Nov 30): yes.
10. Still open from the build plan
How people are drawn (recommendation): people appear only as records in motion: someone walking is a real walking trip. Their range follows the run's people (ages, and a mix of skin tones as decided in 3.1), with strollers, canes and wheelchairs where the person or trip calls for them. No faces at Miniature scale, nothing cartoonish, and the same care in Ashford Mills as in Fox Hollow.
Equal weight for unpaid work and public services (recommendation): same line width as purchases and bills (unpaid work is currently the same; income is wider and stays so); counted in "Records so far" and in the ribbons' default measure; their movers drawn like any other trip; listed in the Activity feed with their time and effort where money would be.
Jason (Nov 30): yes to both.
Information architecture check (Nov 30)
An audit of each part of the data (record, household, person, place, block, neighbourhood, district, minute, day, across days, history) against the views. Records, households, places, the clock and history each have a clear home. Neighbourhoods and districts had no summary, and comparing across days had no home.
Jason (Nov 30):

* Yes: district and neighbourhood details, a fourth kind of details beside record, household and place. Opened from the district tabs, the minimap and full sheet, and the Miniature's district tiles. Shows today's households, records so far, failures and their reasons, the top jobs, and links to the lens (district tier) and Data.
* No: record details keep the finance-app form, led by the amount, familiar to banking people, like a receipt (3.5 stands).
* No: failures are not singled out as the focus on arrival.
* Across days: later, in Data ("this household or place on other days"), as its own phase. Not decided.
* Next: a tree test of the navigation (see `claude/medianville-tree-test.md`).

Changes from the tree test, round 1 (Jason, Nov 30)
From `claude/medianville-tree-test.md`, run 1:

* Flow ribbons' switch moves out of the Key onto the Miniature itself (a ribbons control on the city), and its numbers also show in Activity's Money flows. Revises item 7's "a switch in the Key".
* Systems lens gets a subtitle, "History and causes", on the button (where it fits) and always in its tooltip and accessible name. At 390 px the button keeps "Systems lens"; the subtitle shows in the tooltip and the lens's own header.
* "One home stands for about 150 households" goes in the Key (Miniature) and at the top of Data's Households list.
* Activity is the hub (Jason, Nov 30). A search field above the tiles (records, places, households, neighbourhoods, streets), and a three-way switch above the feed: Latest (the default, today's feed), Places (districts, then neighbourhoods: records, failures and the most common reason so far; tapping one opens its details and moves the city), Money flows (the ribbons as a table by records, money or failures, with the Miniature's ribbon switch). Search replaces the panel while typing, grouped by kind. Wireframed inline Nov 30.

Data at the lens's level (follow-up to item 5; Jason: yes, Nov 30)

* Data becomes a button beside Systems lens, same size and weight, in the same group as the view switch: `[Miniature | Full scale] [Systems lens] [Data]`. About stays a text link. This revises 7.9, which made Data a link, and 7.6, which put it in the menu on phones, where it's easy to miss.
* It opens like the lens: the explorer as an overlay over the city (D key), with "Back to the city" and Esc returning to the same spot. The explorer page still works on its own at `explorer/`, and the overlay has "Open in a new tab".
* It opens in context: with a record, household or place selected, Data opens filtered to it; with nothing selected, to the day and filters on screen.
* In every details sheet, "Open in systems lens" and "Open in data explorer" are two equal rows, one above the other.
* Phone: both buttons fit on the top-left row with the switch (about 350 of 390 px). The overlay fills the screen below the header, and the explorer's own phone layout applies (below 900 px it already stacks each row and moves filters into a drawer).

Sketch: the switcher and both cities' chrome

```
DESKTOP ≥1,280 px
┌──────────────────────────────────────────────────────────────────────────────┐
│ Medianville          [Wed, Mar 3 ▾]  [Miniature | Full scale]  [Systems lens] │ Data  About
├──────────────────────────────────────────────────────────────┬───────────────┤
│ Downtown · Inner suburbs · Outer suburbs · …   [🔍 Find]     │  Activity     │
│                                              ┌────────────┐  │  Records so   │
│                                              │  minimap   │  │  far …        │
│                 FULL SCALE CITY              │  ▭ you     │  │  Latest rows  │
│                                              └────────────┘  │  …            │
│                                                              │  ─ or ─       │
│ [Key …………………………………………]                 [⚙ View] [♪ Sound]│  Details rail │
├──────────────────────────────────────────────────────────────┴───────────────┤
│ 7:40 a.m.  ▶  Live 1 5 20     ▁▂▃▅▇▅▃▂ timeline                               │
└──────────────────────────────────────────────────────────────────────────────┘
(Miniature: same, minus the district tabs, search and minimap; ribbons switch in the Key.)

PHONE 390 px
┌───────────────────────────┐
│ Medianville    Activity ☰ │
├───────────────────────────┤
│[Miniature|Full scale] [Systems lens]  [▦]│  ← ▦ minimap button (Full scale)
│[Downtown ▾] [🔍]          [+]│
│                           [–]│
│      FULL SCALE CITY      [↻]│
│                              │
│[Key]            [⚙] [♪]      │
├───────────────────────────┤
│ 7:40 a.m. ▶ Live 1 5 20    │
└───────────────────────────┘
Details and Activity open as sheets over the city; the switch and district chip stay above a half sheet.

```

Proposed decision-log entries (when the build lands)

* 3.2 superseded: two views of the land become Miniature and Full scale; the Map becomes the Full scale city's minimap and full sheet (live thumbnail on desktop, outline button on phones).
* 3.3 revised: public service gets dash-dot and a triangle head; a failure's × lands where the attempt stopped, not halfway.
* 3.13 revised: tilt-shift is set per view: on by default in the Miniature, off in Full scale.
* 3.14 revised: the iPhone 14 floor applies per view: Balanced in the Miniature, Light in Full scale.
* New 3.15: two cities over one dataset, sharing clock, day, filters and selection; each household and place has one representative building in the Miniature.
* New 3.16: Full scale's navigation: district tabs, minimap with "Distances not to scale", search and fly-to.
* New 3.17: a place's details carry its record counts, one line of history and the lens; history is never labelled on the land.
* New 3.18: flow ribbons between districts in the Miniature, measured by records by default.
* 4.4 reaffirmed: the lens stays an overlay; Back to the city returns to the same view and spot.
* New 3.19: Activity is the hub: search across records, places, households, neighbourhoods and streets, and Latest (default), Places and Money flows above the feed; selecting anything moves whichever city is open. From the tree test, round 1.
* 3.18 as built: the ribbons' switch sits on the Miniature and in Activity's Money flows, not in the Key.
* 6.5, 7.6 and 7.9 revised: Data is a button beside Systems lens at every width, opening the explorer as an overlay in context (D key); About stays a link.

For wave 2's brief (plan as data plus addresses)
Add to what the spec already asks (sections 7 and 8):

* Representative buildings: each household and each place gets its Miniature representative building, assigned once by the same SHA-256 order, stable across days. Output beside `addresses.csv`.
* Place ids for every building that opens a record, so `place=` links and search work in both views.
* A search index: places, streets, neighbourhoods and addresses with their coordinates in both views.
