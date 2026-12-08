Medianville M8, "The realistic city" (working title). Begin the milestone.
Revised Dec 8, 1:50 ET: one city across every view comes before smooth
car motion; the systems lens shares the Miniature's grid; Full scale's
light and trees match the era kits lab. Jason wants PRs from about
4:30 p.m. ET and to promote around 6:30; plan the order so the smaller
tracks (C, E) can merge even if the Miniature runs late.

Repo: jas0nmjames/playground, folder mapping-synthetic-transactions/. Read
CLAUDE.md first: branch from the latest origin/development, PRs into
development, never touch main, never merge. Jason will promote M8 to main
as viewer v6 when it's done; not in this session.

CONTEXT
- main is at #163 (viewer v5, Dec 3). Since then on development: fidelity
  2 (#166, 3.36), movers from real trips (#167, 3.37), the ring no-go and
  A5 (#168, #169, 3.38, 3.39), and wave 3v (#170: spec-v2, plan-v2,
  addresses, building id map, 3.40 to 3.43, 5.9). Jason checked the #170
  preview: good, apart from the known car issues.
- M8 = the Map, the Miniature, Full scale, the systems lens, Data, every
  day in the day menu and the docs describe the same A5 city; Full
  scale's light and trees match the era kits lab; and the milestone is
  ready to ship. Direction (Jason, Dec 8): the lens and the Miniature
  share one grid. Today only a locator ties them (C7, optional); drawing
  lens blocks on the Miniature's cells is a lab after M8. Car movement is
  a known issue for the next run; say so plainly, don't fix it here.
- Read: story/decisions.md (3.16 to 3.43, 5.6, 5.8, 5.9),
  story/06-refinements/known-issues-movers.md,
  story/06-refinements/wave3v-progress.md (judgment calls),
  reference/medianville-city-plan-spec.md section 7 (the Miniature's
  24 x 18 cells on spec-v2), reference/medianville-view-architecture.md
  (items 2, 6, 7 and the tree-test changes), reference/
  medianville-board-edge.md, the README's "What's next", and
  labs/era-kits (its renderer, lights and tree code) for track E.
- New decisions take the next free numbers (from 3.44). Grep and read line
  ranges; never read index.html or data files whole; summarise data with
  scripts.

RULES (all tracks)
No change to the simulator, any record, any published zip or hand-written
text (2.5, 5.5). No real names, places or people (2.4, 2.7). History never
labelled on the land. Derive everything from plan-v2 data and
rep_buildings.csv; no hard-coded positions or names. Light quality
unchanged on phones; keep the phone guard and crash guard. Movers stay
records in motion: no filler traffic, no invented households (3.37).
Failures are never sampled (3.4). Build checks, by eye on the preview:
ground layers below roads and cars (Larkin), no flicker on coplanar
surfaces (Fox Hollow), toll plaza booths across the roadway.

KEEP IT RESUMABLE
Keep story/08-realistic-city/m8-progress.md (steps done with commits, the
step in progress, next step, judgment calls). Push it after every step.
If this session can schedule a message back to itself, schedule a check-in
five hours ahead ("Resume M8 from story/08-realistic-city/m8-progress.md"),
move it after each step, and cancel it when done. Open each PR as a draft
early and push often.

ORDER
1. Track 0 (you, small).
2. Post A1's wireframe and stop for Jason on track A only.
3. Start track C's and track E's subagents at the same time; neither
   waits for A1.
4. A2 to A5 after Jason answers. If E changes lights the Miniature
   shares, merge E first and take A's before and after screenshots on
   the same lights.
5. C5's Miniature check on other days, once A merges.
6. C7 (optional) only if everything above is done. If time runs short,
   cut C7 first; then tell Jason before letting track A slip to
   tomorrow morning. Don't cut track E.
7. Track D (docs) last, once A's look is settled.
8. Review, checks, finish.

TRACK 0: THE MILESTONE (you, first, small; one commit on the track A
branch)
- story/08-realistic-city/README.md in the shape of the other milestones:
  When (Dec 3 onward), "What I wanted" with a TODO(Jason) line (don't
  write it for me), what I asked for, what came back, what I decided
  (link 3.36 to 3.43 and this milestone's new entries, including the
  noon change: one city before smooth motion, and the lens sharing the
  Miniature's grid as the direction), who did what.
- Move the running-log rows since #163 from 06-refinements into it, and
  link both ways. Add M8 to story/README.md, the README's history and
  version tables ("Shipped as: v6, planned"), and the task list in
  scripts/tasks/mapping-synthetic-transactions.md. M8 tasks: the
  Miniature rebuild, the map sheet check, Full scale's first frame, the
  Data count labels, Full scale's light and trees, the docs pass, Jason's
  iPhone check, promote and tag viewer-v6, archive v5. Next run (not
  M8): car movement (turns, kerb starts and fades, spacing, the
  Miniature's turning), board edge level 3, the A-T / 1-20 grid on the
  map sheet, README GIFs that can't be recorded headless, and a fidelity
  session from track E's E4 list (Downtown's buildings first). After
  that: a lab for lens blocks drawn on the Miniature's cells.
- Don't run the milestone script; list the command in the PR.

TRACK A: THE MINIATURE ON A5 (wave 4; branch medianville-m8-miniature)
A1. Wireframe, then STOP for Jason (decision 5.6). Before building, post
    in the chat a light text wireframe of the rebuilt 24 x 18 board from
    spec-v2 section 7's cells and rep tiles: where the six districts sit,
    the river, rail, interstate, spur, Parkway, Brannock Run, the north
    community, the out-of-town tile (it shared a tile with a Dunmore home
    before: fix that), and where the flow ribbons' switch goes on the
    city. If a choice is open, show two options and recommend one. Then
    wait for Jason's answer for this track only; carry on with tracks C
    and E and Track 0 meanwhile.
A2. After the answer: rebuild the Miniature board on spec-v2: the six
    districts in their cells with their names; one representative home
    per about 150 households and one place per 20 organizations, from
    rep_buildings.csv; landmarks on their fixed tiles; each district's
    era kit at Miniature scale (rowhouses and towers in D1, ranches in D2,
    builder plans in D3, mill cottages in D4, farm-town houses in D5,
    farmsteads in D6), replacing v3's six kinds; the river, rail, roads,
    spur, Parkway and creeks at board scale. Keep the board edge collar
    (neatline, ticks, A-T and 1-20 lined up with the new tiles), tilt-shift
    on by default, look 4, rotation and touch behaviour (3.34). The bar:
    at noon, full quality, the new board looks at least as good as v5's
    from the default camera (downtown towers, plaza, fields, parked cars).
    Take before and after screenshots at 1440 and 390 px from the same
    camera and time and put them in the PR.
A3. Selection across the switch keeps working through rep_buildings
    (a household rings its representative home; a representative home
    opens its neighbourhood in Full scale), and the hash round trip,
    search's Miniature results and place= links.
A4. Flow ribbons between the six districts (3.18 as revised): summed over
    the day so far, default measure records, with money and failures; the
    switch on the city, not in the Key; numbers also in Activity's Money
    flows if that panel exists. If it doesn't, say in the Key where the
    totals come from, so the Miniature shows no number the rest of the
    site can't explain, and note the panel for 3b. Failures exact.
A5. Key: "One home stands for about 150 households", visible where people
    will see it on desktop and phone, not only in a collapsed panel.
Cars on the Miniature: keep today's movement, adapted to the new tile
paths only as far as needed to stay on the roads. Don't attempt the
turning fix (old B4); note what you saw for the next run.
Model: you design A1 and the module plan (Opus, high); one Sonnet builder
(medium) in its own worktree builds A2 to A5; you integrate.

TRACK C: ONE CITY ON THE MAP, FULL SCALE, THE LENS AND DATA (branch
medianville-m8-consistency; one Sonnet subagent, medium, own worktree;
start right away; open as its own PR so it can merge even if track A runs
late)
C1. The map sheet and minimap show A5 faithfully: plan-v2 road kinds,
    Brannock Run and the other creeks, the reservoir, the north
    community's names, the county line, "Distances not to scale". Fix any
    leftover plan-v1 labels or positions. Downtown: street labels collide
    with "Courthouse Square" at the default zoom; place them so nothing
    overlaps.
C2. Full scale's first frame: the Downtown tab frames the west end's
    rowhouse courts from high up, which reads flat and repetitive. Frame
    Courthouse Square and its towers at a lower, oblique angle, derived
    from plan-v2 (the landmark's position and the district's extent), not
    hard-coded. Frame it inside High quality's full-detail range, so the
    first frame shows the full era kits, with the sun behind or beside
    the camera (E2). Check the other five tabs land on something
    characteristic of their district; adjust only if one is clearly off.
C3. Data overlay counts: the explorer's summary shows "Didn't work 6,168";
    the published number is 5,009 failed. Find what each counts (a
    script over the data, not by reading files whole). Then make the
    labels say what each is, or make them agree, consistent with the
    README and About. No change to records or published numbers.
C4. The systems lens on A5: grep the lens's text (blocks.json and the
    lens's district and place copy) for positions and neighbours that
    plan-v2 changed (where Larkin, the spur, the river, Brannock Run and
    the creeks run; which districts adjoin; Fox Hollow's move west;
    Sycamore Ridge and Willow Bend across the river). Fix wording that
    describes the old layout. Keep composite blocks and history as they
    are (history stays in the lens, never on the land). List every change
    under "Lens rewordings" in the PR.
C5. Every day in the day menu (the 19 days and the March month) opens on
    the new map and Full scale without errors; after track A merges,
    check the new Miniature on the same days, and that selection works
    on two of them.
C6. Report only, no build: list any other place where two views
    disagree about the city (names, district boundaries, counts,
    landmarks, the lens's text). Fix the cheap ones in this PR; list the
    rest.
C7. Optional, only after A2 to A5 and C1 to C6 are done and before the
    review: in the systems lens header, where the block sits on the
    Miniature, as a grid reference from the board's A-T / 1-20 collar
    (for example "Larkin Avenue · F-G 9-10") and a small locator of the
    board with that area ringed. Derived from rep_buildings and the
    board's cells, not hard-coded. The lens's note adds that its layers
    describe the area, not each tile. If there isn't time, skip it and
    list it for the lab.

TRACK E: FULL SCALE MATCHES THE ERA KITS LAB'S LIGHT AND TREES (branch
medianville-m8-light; one Sonnet subagent, medium, own worktree; start
right away with track C; its own PR so it can merge even if track A runs
late)
Jason compared Full scale (deploy-preview-170, cam=603,386,40,-3.11 and
cam=3090,1430,45,-3.11, about 1:44 p.m.) with labs/era-kits at noon. In
Full scale, shaded walls, roofs and ground shadows go nearly black, and
trees are dark faceted cones. In the lab, shaded sides stay a readable
mid-tone (brick, windows, storefronts visible) and trees are lobed,
lighter canopies with varied greens.
E1. Lighting parity. Diff the lab's and the viewer's renderer and lights:
    three.js version, useLegacyLights / physically based light units
    (r155 changed intensities by about pi), outputColorSpace and texture
    color spaces, toneMapping and exposure, hemisphere or ambient fill
    (sky and ground colors, intensity), the sun's intensity and color by
    time of day, shadow type, radius, bias and shadow darkness. Make Full
    scale match the lab at the same sim time; port values, don't invent
    a new look. Fill light applies on every quality level; shadow map
    sizes stay as they are on Light. If the Miniature shares the rig,
    check it against its v5 screenshots and keep it at least as good.
E2. Camera headings: the district tabs' and Full scale's default heading
    keep the sun behind or beside the camera at the current sim time,
    derived from the sun's azimuth, not hard-coded. Same for C2's
    Downtown frame.
E3. Trees: Full scale uses the lab's lobed canopy trees, with per-tree
    green and size variation, on High and Balanced within the detail
    range; the cone stand-ins only beyond it. Keep the tree count budget
    and the phone guard.
E4. Report only: screenshots side by side, lab vs Full scale, same
    street, camera height, angle and time, for Pelham, Larkin, Fox
    Hollow, Ashford Mills, Dunmore and Route 9, before and after E1 to
    E3, into the PR. List the remaining gaps, each marked never ported,
    lost in plan-v2, or capped for phones. Known: Downtown's buildings
    render as plain boxes with window grids where the lab has cornices,
    storefronts, awnings, signs and brick colors. Fix only one-line
    settings here; the rest becomes the next fidelity session.

TRACK D: DOCS DESCRIBE THE SITE AS IT IS (you or one Sonnet subagent,
medium; last, in the track A PR or a small PR after it)
D1. Find every stale description: grep the README, About, the agent pages
    and their sources, llms.txt, the data dictionary and story/README.md
    for "20 × 20", "20 x 20", "20×20", "viewer v5" as current, "plan-v1"
    and plan-v1 names, and old layout descriptions. Update anything that
    describes the current site; leave history and archived versions as
    they were.
D2. README media: a new hero still of the rebuilt Miniature (noon, full
    quality, whole city in frame); replace 08-full-scale.webp and
    09-map-sheet.webp from the A5 build, taken after track E merges.
    Re-record Miniature GIFs with the existing capture script if it
    renders headless; same size and naming (readme-media/NN-name.gif).
    Any GIF you can't re-record keeps its file and gets "Recorded on the
    earlier layout." in its caption. Fix every alt text that describes
    the old board.
D3. README and About: "What's next" and About say what M8 changed (one
    city across the Miniature, Full scale and the map; Full scale's light
    and trees) and say plainly that car movement (turns, pop-ins,
    spacing) is the known issue and comes next. History and version
    tables: M8, v6, planned. Keep published numbers: 202,402 records,
    5,009 failed, D1 Downtown 1,786.
D4. Run tools/build_agent_pages.py so the agent pages and llms.txt match
    the README and About. Check llms.txt and the agent pages describe the
    Miniature on A5.

REVIEW (after A, C, D and E are built: one fresh Opus 5.5 subagent at high
effort that never saw the builds)
Read the previews as a first-time visitor on desktop and phone, a
historian and a resident: is it one city across the Map, the Miniature,
Full scale, the systems lens, Data, every day in the day menu, and the
docs; does the new Miniature look at least as good as v5's; do Full
scale's light and trees match the era kits lab; anything broken or
confusing in the first 30 seconds; anything unfair in how people and
places are drawn; the three build checks in code. Fix what's cheap; list
the rest.

CHECKS (Haiku, low, per PR)
node tests/viewer/run.cjs, python3 tools/check_links.py (0 broken),
python3 -m pytest sim/tests -q (--run-slow once on the last PR). Published
numbers unchanged: 202,402 records, 5,009 failed, D1 Downtown 1,786.
Console clean in both cities. Agent pages regenerated after the last
README or About change.

EACH PR
Decisions (from 3.44), a row in story/08-realistic-city/README.md's log,
README and About only where they describe what changed, the Netlify deploy
preview link and a short "what to look at on your iPhone" list.

FINISH (your last message, under 25 lines)
1. PR links, done / skipped per step, and the merge order.
2. Judgment calls, one line each.
3. What to look at by eye first (start with the before and after
   Miniature screenshots and track E's side-by-sides).
4. What's left before M8 can ship as viewer v6 (Jason's checks, iPhone,
   milestone script, promote, tag viewer-v6, archive v5).
5. What the next run should fix (car movement, what you saw on the
   Miniature's cars, anything from C6 and the review), the fidelity
   session's list from E4, and notes for the lens-on-the-grid lab.
6. Model, effort and fan-out per track.
7. A five-line summary for the claude.ai project.
