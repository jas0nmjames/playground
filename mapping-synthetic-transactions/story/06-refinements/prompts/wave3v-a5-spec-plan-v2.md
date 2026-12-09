Medianville wave 3v: A5, the valley city (decision 3.39). Spec-v2, plan-v2,
and everything on it, in one unattended overnight run.

You're working in jas0nmjames/playground, folder mapping-synthetic-transactions/
(Medianville: one simulated day, and 18 typed days, of every transaction in a
city of about 100,000, drawn as two cities: the Miniature and Full scale).
Read CLAUDE.md first: finished work merges into development; never open a PR
against main, and don't merge. Branch from the latest origin/development
(PR #169 is merged there) as medianville-a5-spec-plan-v2. One PR into
development.

RUNNING UNATTENDED
Jason is asleep. Never stop to ask. Where something is unclear, take the most
reasonable reading that keeps the lens's history true, record it under
"Judgment calls" in the PR, and carry on. Open the PR as a draft after step 2
and push after every step, so partial work survives. If time or budget runs
short, finish in this order and say where you stopped: spec-v2, plan-v2 data,
addresses and rehousing, the viewer pointer, tests, screenshots, docs.

RESUMING AFTER A USAGE LIMIT
This run may outlast the session's usage. Make it resumable, and resume it
yourself:
- Keep story/06-refinements/wave3v-progress.md: steps done (with commit
  hashes), the step in progress and how far it got, the next step, the
  judgment calls so far, and anything a fresh start would need to know.
  Update it and push at the end of every step, and before any long job
  (a full test suite, headless renders, a builder's run).
- At the start, check whether this session has a tool that schedules a
  message back into this same session (for example send_later, or a
  scheduled task bound to it). If it does, schedule a check-in about five
  hours ahead that says: "Resume wave 3v from
  story/06-refinements/wave3v-progress.md." Each time you finish a step,
  move it five hours ahead of now. When everything is done, cancel it.
- When a check-in arrives (or someone types "continue"): read the progress
  file, git status and log, and the draft PR, then carry on from the first
  unfinished step. Don't redo finished steps; rerun only the checks that
  prove where you are. If usage is still limited when it arrives, schedule
  the next check-in about two hours ahead and stop.
- If no scheduling tool exists, say so at the top of the progress file and
  the PR, so Jason knows to type "continue" after the reset.

USAGE: SPEND WHERE IT COUNTS
Run as efficiently as the work allows, and put the strongest model and the
highest effort only where a mistake would be expensive or hard to see.
- Strongest model and highest effort (Claude Fable 5.2 if this session can
  use it, otherwise Opus 5.5 at max effort): the final review, and any bug
  that survives two honest attempts (a determinism break, a test failing
  twice, a rehousing that won't balance).
- Opus 5.5, high effort (you): writing spec-v2 (above all the D2 piece and
  D3 phase-style parameters, which the generator will follow literally), the
  lens rewordings, the generator design, integration, and the viewer wiring.
- Sonnet 5.5, medium effort: the two builders. Give each a tight brief
  (files, tests to pass, what not to touch) and take back a short report.
- Haiku 5.5, low effort: inventories, counts, link checks, log and console
  scans. Tables only, no prose.
Habits that save usage:
- Find sections with grep and read line ranges; don't read whole large
  files (the spec, blocks.json, the viewer modules, the data CSVs). Never
  paste data into context: summarise it with a script.
- Write the tests first, run the fast ones while building, and run
  --run-slow, the headless renders and the screenshots once, near the end.
- Reuse the step-1 inventories instead of re-reading the sources.
- No web search. No full renders or screenshots before the plan passes
  its tests.

GOAL
Decision 3.20: the stacked Downtown, Inner and Outer suburbs feel unreal.
3.38: the ring drawings are a no-go. 3.39: A5, the valley city, is the
direction. This wave revises the spec to spec-v2, generates plan-v2 from it,
regenerates everything that hangs on building positions, points the viewer
at plan-v2, and makes the smallest lens rewordings the new land needs. It
changes where things are, not who lives there or what happened.

JASON'S DECISIONS (Dec 8; log them in story/decisions.md as "Jason, on a
proposal", with the next free numbers)
1. Larkin: keep A5's piece east of Downtown. Add a new creek that runs past
   Larkin Avenue's west end and gives it a floodplain. Lengthen Larkin to
   about 2.1 km, as in spec-v1.1. Reword larkin/E1 to name the new creek
   instead of Cutler Run. Name the creek yourself and run it through the
   name check.
2. Access: county roads may reach the outer suburbs toll-free. Don't cut
   them. Instead reword the Fox Hollow texts that say the Parkway is the way
   in, minimally: the summary ("reached by a private toll road"), P1, EC1
   ("13 miles or more by the Parkway") and pattern F1 if needed. Keep the
   toll, the plaza, the plate cameras and the mailed bill true.
3. Sycamore Ridge and Willow Bend move to the north community on the
   uplands, across the river.
4. Lens text: apply the smallest rewordings the new plan needs (decision
   3.24: the lens text agrees with the run and the plan). List every old and
   new line in the PR under "Lens rewordings" for Jason's review. Change
   only what is now false. The plates (`today` and `draw`) are diagrams; leave
   them alone unless one names a direction that is now wrong.

READ FIRST
- story/decisions.md: 3.20, 3.24, 3.38, 3.39, and 2.5 (simulator frozen),
  2.7, 3.4, 3.16 to 3.19, 4.5, 4.6, 5.5 (zips committed once), 5.6, and
  wave 2's entries (the plan as data, addresses as post-processing,
  representative buildings, stable block households).
- reference/medianville-organic-layout-a5.md: the A5 fit check. It is your
  brief for what changes: counts, lens items at risk, spec sections 2–8.
- screenshots/layout-exploration/: 05-a5-valley-city.svg, its close-up,
  README.md, and src/ (a5_valley.py imports common.py, a_valley.py,
  a2_valley.py and topo4.py; it needs numpy, contourpy and matplotlib).
  Sketch units are km with x east and y south, the spec's frame (+x east,
  +z south) divided by 1000. The sketch is indicative, not plan data.
- reference/medianville-city-plan-spec.md and .json (spec-v1.1),
  reference/medianville-city-plan-data.md, and the tools that write the
  plan: tools/city_plan.mjs, tools/assign_addresses.py, tools/retag_blocks.py,
  tools/merge_detailed.py, and the block-household and tag-sidecar steps.
- systems-lens/blocks.json: the history the land must agree with.
- The Full scale, minimap and map sheet modules, and how they find
  data/plan/v1/.

WHAT MUST STILL BE TRUE ON THE LAND (the lens's history, without labels)
- The Ash River runs through Downtown, with Ash River Park at the foot of
  Pelham Street and Northside across it; Ashford Mills is upriver on the
  river and the rail.
- The 1961 spur splits Larkin's piece (about 300 homes cleared) and crosses
  Larkin Avenue at Ninth Street, dead-ending it; the new creek's floodplain
  sits at Larkin's west end; the Works site (warehouses since 1983) is at the
  north end of Larkin's piece.
- Fox Hollow sits on Hollow Parkway, with the toll plaza (opens O1151)
  spanning the roadway, lanes along its direction of travel; Hollow Commons
  faces the Parkway on its south side; the school is on the Parkway
  frontage with no sidewalk.
- Pelham Street keeps its 1962 civic center and the warehouses on the rail.
- The airfield (opens O1144) stays east of the interstate; the county line
  stays a minimap-only line; Dunmore's lifted rail bed and grain elevator,
  the Route 9 crossroads and the compressed countryside ("Distances not to
  scale") stay. D4, D5 and D6 keep their form and place.
- No real names, places or people. History is never labelled on the land.

STEP 1: INVENTORIES (Haiku 5.5, low effort, in parallel; tables only, with
file and line references)
a. A5's geometry in metres: run src/a5_valley.py and dump the river, creeks,
   bluff, reservoir, rail, interstate, spur, Parkway, toll plaza, airfield,
   boulevards, section-road segments, interchanges, D1 and Northside, the
   six D2 pieces with grid angles, the four D3 communities with phases
   (style, era), schools, shops, holdout farms, apartment sites and label
   positions. Write screenshots/layout-exploration/src/a5_geometry.json.
b. Every row, paragraph and JSON key in spec sections 2–8 that A5 changes.
c. Every blocks.json text that names a place, a direction or a distance,
   with what A5 and Jason's decisions do to it.
d. Counts per district from spec-v1.1 and the run (households, group
   quarters, places, representative buildings).

STEP 2: SPEC-v2 (you, Opus 5.5, high effort)
Keep spec-v1.1 readable as a frozen copy (follow the repo's convention, for
example reference/medianville-city-plan-spec-v1.1.md and .json), then
revise both spec files to spec-v2, with a changelog entry citing 3.20, 3.38,
3.39 and Jason's four decisions:
- Section 2, Geography. Keep each spec-v1.1 control point where A5 is
  within about 200 m. Adopt A5 where it really changes: the meander west of
  Downtown, Cutler Run upstream, the new creeks (including Larkin's), the
  bluff, the reservoir, terrain as build data (bluff line, creek lines,
  knolls, basins), the spur's east half, the runway, the section-road cuts
  (the county roads into the outer suburbs stay, per decision 2), the
  boulevards and the interchanges.
- Section 3. D2 as six pieces, each with position, grid parameters,
  neighbourhood and era. Larkin Avenue is about 2.1 km, from the new creek
  east to Ninth. D3 as four communities of phases, with the phase styles
  as parameters (lot, setback, street spacing, curve and fan ranges), the
  greenbelt and the cut-at-mile-roads rules, and Fox Hollow as a loop with
  three courts so Fox Hollow Drive, Bramble Way, Thistle Court and Larkspur
  Court hold. Sycamore Ridge and Willow Bend go to the north community.
  Garden apartments sized so renters fit (1,338 in D3). D1, D4, D5 and D6
  change only where A5 forces it.
- Section 4. Move the Works and the Kettle Creek Mobile Home Community;
  site Wexford Commons; add the reservoir, schools, town centre, corner
  strips and exit clusters (org ids where the run has them, else
  "scenery").
- Section 5. Naming rules for boulevards, phase streets and creeks. Run
  every new name through reference/medianville-name-check.md's method,
  and rename on any collision.
- Section 6. Lens attachments at the new positions.
- Section 7. Redraw the 24 × 18 Miniature layout to A5's relative
  positions, with tile rectangles; representative counts stay.
- Section 8. Addressing for D2 pieces and D3 phases; renters toward
  apartments, owners toward houses; the "medianville-address-v1|" hash
  order; stable across every day and the March month.
- Sections 9 and 10. Conflicts with both sources. Questions only for later
  (the 1965–90 era and inner suburbs that fit their ground stay deferred).
Every count stays as spec-v1.1 has it. Render the spec-v2 JSON's geometry
to screenshots/spec-v2/spec-v2-check.svg in the A5 sketch's style and frame,
compare it with 05-a5-valley-city.svg, and fix the drift. Commit, push and
open the draft PR.

STEP 3: LENS REWORDINGS (you)
Apply Jason's decisions 1, 2 and 4 to systems-lens/blocks.json, plus each
block's centre and extent fields. Smallest change that makes each line true;
keep the voice. Then run the lens checks that exist (sim/tests,
test_stable_blocks.py) and fix what breaks.

STEP 4: PLAN-v2 AND EVERYTHING ON IT
- Generate data/plan/v2/ with tools/city_plan.mjs from spec-v2: same
  format, chunks and determinism rules as v1 (seeded generator only,
  coordinates to 0.1 m, fixed key order, byte-identical on a rerun). Teach
  the generator the D2 pieces and the D3 phase styles from spec-v2
  parameters (port topo4's ideas; don't import the sketch). Leave
  data/plan/v1/ untouched.
- Rerun the address step for v2 with the same rules and hash order:
  addresses.csv, org_sites.csv, rep_buildings.csv (same counts per district:
  92, 53, 56, 36, 23, 16, tiles from the new section 7), search_index.json.
- Stable block households: block-households.csv's membership doesn't
  change. Rehouse each block's households on its blocks in the new
  geography (Larkin and Fox Hollow move); overflow nearest by distance, as
  before; report the numbers against v1 (Fox Hollow 239 of 420 nearby,
  Dunmore 197 of 380).
- Tag sidecars: recompute and compare; if anything differs, write
  data/runs/v2/tags-v2.2/ and explain why in the PR. Add a test that says
  which is true.
- Old links: write data/plan/v2/building-id-map-v1.csv (v1 → v2 building
  ids, matched through the household or organization living there,
  landmarks by landmark id, scenery by name), and have the viewer translate
  an old place= link on load. Households, organizations and records keep
  their ids.
- Point the viewer at plan-v2 through one setting or manifest entry. Full
  scale, the minimap, the map sheet, place and district details, the lens's
  "Back to the city" and today's Miniature all read it. If the Miniature's
  board can't follow A5 without the wave 4 rebuild, leave the board and say
  so; the representative buildings and tiles are ready either way.

HOW TO WORK (model, effort, fan-out; see USAGE above)
- You, Opus 5.5 at high effort: steps 2 and 3, the tests (written first),
  merges and integration, the viewer wiring.
- Two Sonnet 5.5 builders at medium effort in separate worktrees, after step
  2: A, the generator changes for plan-v2 (Node); B, addresses,
  representative buildings, search index, block rehousing, the id map and
  the tag comparison (Python).
- Haiku 5.5 at low effort: step 1, counts per district, link checks, page
  errors and console warnings from headless runs.
- At the end, a fresh reviewer on the strongest model available (Claude
  Fable 5.2 if this session can use it, otherwise Opus 5.5 at max effort)
  that never saw the build: determinism and no path to the simulator's
  random numbers; the land against blocks.json and "What must still be
  true"; every lens rewording is minimal and true; the build checks. Fix
  what's cheap; list the rest.

TESTS
- Everything from wave 2 and wave 3a, against plan-v2: byte-identical rerun;
  no building on water, rail or a road; every building inside its district
  and neighbourhood; capacity per district; landmark organization ids; toll
  plaza lanes along the Parkway; the spur crosses Larkin at Ninth; the
  airfield with O1144; every household id assigned once; no address differs
  between days; representative counts and contiguity; block_id constant per
  household across the 19 days; failure counts equal in both cities and on
  the sheet; view=map and the hash round trip.
- New: no D3 building inside a creek greenbelt or the Parkway buffer; no
  phase street crosses a mile road; Larkin Avenue's west end is within
  100 m of the new creek's floodplain and it runs about 2.1 km; the Works
  is at the north end of Larkin's piece; Fox Hollow's four street names
  exist; Sycamore Ridge and Willow Bend are north of the river; every v1
  building id that held a household, organization or landmark maps to a v2
  id; an old place= link opens the right place.
- Existing suites green, including --run-slow; tools/check_links.py, 0
  broken.

BUILD CHECKS (by eye on the deploy preview, not only headless)
- No ground layer floats above roads or cars at any zoom (Larkin).
- No flicker while the camera moves (Fox Hollow).
- The toll plaza: booths span the roadway, lanes along it.

CHECKS AND PREVIEW
- Headless Chrome at 1440 and 390 px: no page errors, no horizontal scroll.
  Screenshots of each district in Full scale, the minimap, the map sheet
  over each city and the no-WebGL page, in screenshots/wave3v/.
- The Netlify deploy preview URL in the PR, with a short "what to look at"
  list: the city from above (no north–south stack), the spur through
  Larkin and the new creek, the Parkway and its plaza, Fox Hollow, the
  north community, an old place= link.

DOCS (same PR)
- story/decisions.md: 3.20 marked built as A5 (pointing to 3.38 and 3.39),
  Jason's four decisions, and an entry for plan versions and the building id
  map. Use the next free numbers.
- reference/medianville-city-plan-data.md: plan-v2 and the id map.
- reference/medianville-organic-layout-a5.md: a short "As built" note.
- README and about/index.html only where they describe the city's shape;
  regenerate agents pages and llms-full.txt with tools/build_agent_pages.py
  if you touch them.
- A row in story/06-refinements/README.md's running log, and this prompt
  word for word in story/06-refinements/prompts/ (#119).

DON'TS
- Don't change the simulator, any record or any published zip (2.5, 5.5).
- Don't edit blocks.json text beyond Jason's decisions 1, 2 and 4.
- Don't delete data/plan/v1/. Don't start wave 3b or wave 4 work, the
  1965–90 era, or the inner-suburb reshaping.

FINISH: mark the PR ready for review (don't merge), cancel any pending
check-in, mark the progress file done, then end with:
1. "Lens rewordings": every old and new line.
2. "Judgment calls": each with what you chose and why.
3. Usage: which steps used which model and effort, and any step that
   needed escalating.
4. A five-line summary for the claude.ai project: what was built, what A5
   bent, the rehousing numbers, model, effort and fan-out, and anything
   deferred or unfinished.
