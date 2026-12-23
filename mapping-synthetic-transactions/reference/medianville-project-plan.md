# Medianville project plan

**Rule for Claude Code sessions:** when a session finishes work on this plan, it updates the status table below in the same PR as the work.

Status as of Dec 17, 2026 (through PR 229). Kept in the repo so any Claude Code session can read it; the claude.ai project keeps a copy. Update the status table in the same PR as the work.

## Why (Jason)
Built for himself first: to stay motivated in an uncertain period for design ("do what makes you come alive"). For design leaders, it shows building with AI and applying new capabilities beyond polished UI to shaping data itself. Sitting on a city's worth of synthetic transactions shows fluency in finance: transactions are the material product design works on. The humanities lens (history, dignity in how people and places are drawn, unpaid labour and public services counted) is what sets it apart.

## Priorities this week (Jason, Dec 14)
1. UI fidelity. 2. Data updates. 3. Impacts.
Mining for projects (group D) is people's work and is out of Claude's plan.

## Status (Dec 17)

| Step | Status | Notes |
|---|---|---|
| 0. Sweep | Done | [#189](https://github.com/jas0nmjames/playground/pull/189) |
| 1.1 Fidelity 3, by district | Done | [#190](https://github.com/jas0nmjames/playground/pull/190)-[#195](https://github.com/jas0nmjames/playground/pull/195), merged and checked. iPhone preview: https://deploy-preview-195--medianville.netlify.app |
| 1.1a Street lighting at dusk | Done | [#198](https://github.com/jas0nmjames/playground/pull/198), merged. Branch medianville-street-light: pools of light on roads and sidewalks in all six districts; Light quality unchanged |
| 1.1b Street-level camera | Done | [#200](https://github.com/jas0nmjames/playground/pull/200), merged: about 2 m eye height in Full scale, with collision |
| 1.1c Downtown walkers | Done | Jason picked (Dec 16) a background crowd that can be turned off, in every district, with record walkers marked by a diamond in their record's colour (mockups in the project files, crowd never dimmed). [#220](https://github.com/jas0nmjames/playground/pull/220), merged Dec 16. Decision [3.68](../story/decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour); test tests/viewer/crowd.test.cjs. Downtown at the lab's density near landmarks and on avenues, falling to a quarter far from any and thinner on side streets. The missing real trips (b) stay for a later simulator run |
| 1.1e Recheck Full scale against the era kits lab | Done | [fidelity-3-recheck.md](fidelity-3-recheck.md): scorecard per district, noon and dusk, low, mid and 2 m street views. Matched or better in five districts; Open country still behind (farmstead groups, field variety); walkers and Downtown cars remain behind (1.1c). Screenshots in screenshots/fidelity-3-recheck/ |
| 1.1f Open country up to par | Done, in review | [#242](https://github.com/jas0nmjames/playground/pull/242), decision [3.69](../story/decisions.md#369-open-country-catches-up-fields-as-on-the-day-paddocks-bales-ponds-and-true-gambrels): the recheck's two gaps (1.1e). Balanced and High draw each field as it looks on 3 March by its plan crop (corn and bean stubble, greening wheat with tramlines, cut grain, plowed, dormant grass), set 3.5 m in from its edges so grass headlands show, rows both ways and turning at the ends; farmsteads get a paddock against the barn, round bales and, at about a third, a pond with trees; gambrel barns get their two-slope roof; bin roofs and windbreak cones no longer drawn inside out. Light unchanged. Before and after frames in screenshots/open-country/ |
| 1.1d Era detail on Light | Parked | Waits for iPhone frame-rate results |
| 1.2 Era kits critique leftovers | Done | Fox Hollow's condition mix: [#192](https://github.com/jas0nmjames/playground/pull/192) (decision [3.62](../story/decisions.md#362-outer-suburbs-gets-the-fox-hollow-kits-fronts-garage-doors-and-entries-one-condition-mix), one shared mix, not Fox Hollow's own weights). Ashford's tarps: [#193](https://github.com/jas0nmjames/playground/pull/193) (decision [3.63](../story/decisions.md#363-satellite-city-gets-the-ashford-kits-porches-and-owner-colours-roof-wear-and-tarps-are-shared-by-every-district), bleached grey-blue, rare, never adjacent) |
| 1.3 Car movement (M9, v7) | Parked | Turns, kerb starts, spacing |
| 1.4 The rest of the bucket | Not scheduled | See "Not scheduled" |
| 1.4m M8 small fixes ([#171](https://github.com/jas0nmjames/playground/pull/171)'s minor list) | Done | PR [#208](https://github.com/jas0nmjames/playground/pull/208). Fixed: sky light redraw throttled on fast playback; Flows ribbons once a minute under reduced motion; board places named from the real places they stand for; Light no longer builds the lobed trees (after #200 merged; Light cache 21.7 to 19.4 MB in the fidelity-2 check). Moving cars on 9-12 m streets drive nearer the centre so kerb-parked cars fit beside them (Jason's pick, Dec 16; avenues unchanged). Left: verge walkers (walkers paused) |
| 1.4a Map sheet grid and board edge level 3 | Done | [#203](https://github.com/jas0nmjames/playground/pull/203), merged. Jason's picks built (Dec 16): the map sheet gets A–X / 1–18 lines across the land, letters in the margin pinned when zoomed, and cards that name the square (B); the board's foot gets a scale of homes, a north arrow and a title block (A). [Design record](medianville-board-edge.md#level-3-the-foot-and-the-grid-on-the-map-sheet-dec-15) |
| 1.4e Colour-blind check of bill and service colours | Done | [#204](https://github.com/jas0nmjames/playground/pull/204), merged; bill and public service moved apart in lightness in both palettes, explorer service swatch matched. Confirmed by Jason (Dec 16) |
| 1.4f Lens layer colours ([#121](https://github.com/jas0nmjames/playground/issues/121)) | Done, in review | Jason reviewed decision [4.7](../story/decisions.md#47-layer-colors-in-two-lightness-tiers) (Dec 23) and picked option B: the six colours stay; text on a colour fill in the lens (type pills, icons, plate badges) takes ink or white, whichever contrasts more, so Economic, Built & natural and Cultural carry ink (4.6:1, was 3.75:1 in white). Not taken: a darker slate Political to clear the bill blue for deuteranopes (9.8 to 14.1), because the plate stopped reading as blue. Options: project files lens-layer-colours/. Model / effort / fan-out: Opus 5.5, low effort, no subagents. |
| 1.4b Lens "what helped" display | Done | [#206](https://github.com/jas0nmjames/playground/pull/206), merged: switch B (What hurt / What helped / Both) in the lens, decision [4.10](../story/decisions.md#410-what-helped-behind-a-switch-in-the-lens-dec-16-2026). Content in blocks.json: a `side` on every circumstance, entries per block, a `citywide` list; Pelham gets housing vouchers (E165–E167). Wireframes in [labs/lens-what-helped/](../labs/lens-what-helped/). Test: tests/viewer/lens-helped.test.cjs |
| 1.4c Lens stack on phones | Done | [#211](https://github.com/jas0nmjames/playground/pull/211), merged: option B, a full-height stack with a bottom sheet under 700px, decision [4.12](../story/decisions.md#412-on-phones-the-lens-is-a-full-height-stack-with-a-bottom-sheet-dec-16-2026). Desktop unchanged |
| 1.4 Explorer to viewer ([#122](https://github.com/jas0nmjames/playground/issues/122)) | Done | [#207](https://github.com/jas0nmjames/playground/pull/207): "See it in the city" on a record, "See their day in the city" on a household; inside the Data overlay it opens in place. Test: tests/viewer/explorer-to-city.test.cjs |
| 1.4l Lens blocks on the Miniature's cells | Board half done ([#216](https://github.com/jas0nmjames/playground/pull/216)); lens half waits | Decision [4.11](../story/decisions.md#411-lens-blocks-on-the-miniature-an-outline-for-the-selected-record-the-board-as-the-lenss-today-plate-dec-16-2026). Wireframes [#201](https://github.com/jas0nmjames/playground/pull/201), merged. Board half, merged: the selected record's or household's block outlined on the Miniature from `data/plan/v2/lens-footprints.json` (`tools/lens_footprints.py`), its district's cells when off the blocks, and layer counts under Open in systems lens. Lens half (Today plate made of board tiles, locator) waits for the lens-on-phones layout |
| 2.1 Help between households | U1 done ([#187](https://github.com/jas0nmjames/playground/pull/187)), U2 done ([#196](https://github.com/jas0nmjames/playground/pull/196)), U3 done ([#197](https://github.com/jas0nmjames/playground/pull/197)), U5 done ([#209](https://github.com/jas0nmjames/playground/pull/209)): four help jobs, CARE_AT_HOME .39, SHOP/GAS refit, PE targets all in range on the typed-day re-run. U6 done ([#215](https://github.com/jas0nmjames/playground/pull/215), merged Dec 16): the 19 published days rebuilt on the U5 simulator, a new hand-written sample of 300 (63 carried over, 237 new, 65 of them help records), help records tagged with a helped pattern in every lens block, six organizations renamed (name check wave 5). U7 done ([#240](https://github.com/jas0nmjames/playground/pull/240), Dec 23): a fresh cards-only reader checked the 237; 47 records' text fixed and only the baseline zip repacked (decision 5.13, Jason); the help jobs' generated-text seams counted across the day and left as v2's limits ([run record](../story/05-more-time/medianville-v2-run-record.md#the-u7-fresh-review-2026-12-23)) | [Scorecard](../sim/evidence/results/v2_u5_help_typed_days_2027/scorecard.md). Help adds no table: it rides on the existing records (Jason, Dec 16). Deferred parts are under "U5 follow-ups" |
| 2.2 Research pass E | Done | [#196](https://github.com/jas0nmjames/playground/pull/196) |
| 2.3 The rest of data quality | In progress | Data dictionary and name check done (see "What landed"); their help-job follow-ups done in U6 (persons.csv's five help columns described, name check wave 5). Equity audit and data gaps planned: [medianville-equity-audit-and-data-gaps-plan.md](medianville-equity-audit-and-data-gaps-plan.md) ([#205](https://github.com/jas0nmjames/playground/pull/205)); rewritten Dec 16 against the bucket doc (now [story/next-mining-for-projects/medianville-future-phases.md](../story/next-mining-for-projects/medianville-future-phases.md)); decisions made (race stays a label in v2, mechanisms in v3, said plainly in About). **I1 (source bias audit) done Dec 16 ([#214](https://github.com/jas0nmjames/playground/pull/214), merged):** [sources/bias_audit.csv](../sources/bias_audit.csv) (203 rows), new evidence tags and notes, and [reference/medianville-equity-audit.md](medianville-equity-audit.md); biggest gaps found: no Native people in any finding, thin nativity and language coverage, and group cuts in SHED, FDIC and SCF that the run uses only as overall rates. **I2a and I2b done Dec 16:** [group targets](../evidence/group_targets.csv) (17, outside `sim/` until U6 lands) and the disparity table ([tools/equity_audit.py](../tools/equity_audit.py), [results](../evidence/equity-audit/), reference doc section 5): the run is flat across race where FDIC and SHED are not, and household type, district and internet drive the gaps it does have. I2c (table in `summary.md`) waits for a run. Dec 16: group F's four "close now" gaps done (F-1 late payments by loan type, F-3 births and deaths, F-5a abandoned prescriptions, F-5e Direct Express): two derived tables in sources/derived/, NCHS 2024 final in the manifest, evidence S147-S151 and E168-E171; their rate changes wait for the next run. Dec 23: section 4's six gaps: F-g, F-h, F-m and F-n closed (PE-09 regraded to A; no record changes); F-c and F-d's script is written and waits for a run on Jason's Mac, where the ATUS raw files are. U5 before and after done: [U5 scorecard](../sim/evidence/results/v2_u5_help_typed_days_2027/scorecard.md). Still to do: the equity half of H1 on the U5 run, v2.1 retag |
| 1.5 Polish for release (Dec 16-17) | Done | Merged: two-finger drag pans without zooming, and a trackpad swipe pans ([#222](https://github.com/jas0nmjames/playground/pull/222)); taps work at fast playback on iPhone ([#217](https://github.com/jas0nmjames/playground/pull/217)); light glass towers at night, pane by pane ([#221](https://github.com/jas0nmjames/playground/pull/221)); failure flag counts the right way up in the Miniature and Full scale ([#227](https://github.com/jas0nmjames/playground/pull/227)); [Plausible](https://plausible.io/) analytics on every page, credited on the directory and About |
| 1.6 Showcase video and GIFs | Done, to record | Storyboard and `tools/capture_social_video.mjs` ([#223](https://github.com/jas0nmjames/playground/pull/223), [#226](https://github.com/jas0nmjames/playground/pull/226)): a silent square video of Full scale following one working household, an opening card, closing cards (including "What it took") and GIF loops; [social/storyboard.md](../social/storyboard.md). Jason records on his Mac. README GIFs to retake: `node tools/capture_readme_gifs.mjs` (08, 07 and 01 changed since they were taken) |
| 3.1 Labeler note | Done | [#188](https://github.com/jas0nmjames/playground/pull/188) |
| 3.2 Impacts I1 and I5 | Done | I1: [reference/medianville-impacts-audit.md](medianville-impacts-audit.md) (the energy table stops at Dec 9; 7 rows not measured; 43 PRs since Nov 25 with no row; the root README's row is stale). I5: [reference/medianville-credits.md](medianville-credits.md) (libraries, fonts and 42 downloaded datasets with licence, version and use). Then, at Jason's go-ahead: "not measured" rows for every session since Nov 27 in the README's table, and the root README's row synced |
| 3.3 Impacts I3 (energy, carbon, water research) | Done | [reference/medianville-impacts-energy-research.md](medianville-impacts-energy-research.md) (Dec 23): Anthropic publishes no energy, carbon or water figure; 18 Wh per model request sits inside the published 5-25 Wh range for Claude Code calls; 0.386 kg/kWh is eGRID2021 (eGRID2023 is 0.348); 0.5 L/kWh is on-site water only (electricity adds about 4.5 L/kWh). Five proposals for Jason; README tables unchanged |
| 3.4 Impacts I4 (usage and cost per milestone) | Done | [reference/medianville-impacts-usage.md](medianville-impacts-usage.md) and [its CSV](medianville-impacts-usage-sessions.csv) (Dec 23): 72 recorded sessions, about 2.26 billion tokens (97% cache reads), $795 at API list prices (not what was paid); per milestone with model mix. Not recorded: Claude app chats and the Claude Code sessions on the Mac (all of M5); README transcript counts shown beside, not added. README energy table unchanged |
| 3.5 Impacts I6 and I7 (the impact page) | In review | Jason picked option A of three wireframes (Dec 23): its own page, [impact/index.html](../impact/index.html), "Environmental and societal impact", linked from About, the README and llms.txt. Four sections (energy, carbon and water with ranges; the labeler note; open work; tokens per milestone) and the table's data in [impact/milestones.csv](../impact/milestones.csv). Energy shows only as the README's countable total (1,910 requests, about 34 kWh, 10 to 48 kWh); milestone rows say "not recorded" until request counts or a per-token factor exist. I8 (fresh review) is next |

### What landed (Dec 15)
- Research pass E ([#196](https://github.com/jas0nmjames/playground/pull/196)): sources S70-S143 and findings E090-E164 (143 sources, 151 findings), [evidence/research-pass-e.md](../evidence/research-pass-e.md). New values: relation_to_sim "counterpart" and the lens tag "community" (not yet in [sim/tests/test_checks.py](../sim/tests/test_checks.py)). Larkin H1 gets the FHA context (E139, E141) as decision [4.9](../story/decisions.md#49-larkins-1938-map-keeps-its-grading-and-gains-the-fha-as-context-dec-14-2026). archive/ and directions.html left alone.
- Help jobs design, U3 ([#197](https://github.com/jas0nmjames/playground/pull/197)): [reference/medianville-help-jobs-design.md](medianville-help-jobs-design.md).
  - Wednesday rates (weekdays, holidays out), over the run's 79,911 people aged 15+: help to other households 0.142 h per person, 7.15% helping (about 11,350 h a day); volunteering 0.108 h, 5.34% volunteering (about 8,650 h, replacing pass E's 9,400).
  - Four jobs: caregiving_visit, help_other_household, neighbor_help, volunteering. 79% of eldercare crosses households; kin split 75/25 for children and 60/40 for adults; replacement value as a context field; a separate random stream.
  - ATUS weighting fix: TU20FWGT is -1 for 2021-25, so the scripts use TUFNWGTP. T07 and T15 rebuilt; published runs still pass.

- Colour-blind check of bill and service colours ([#204](https://github.com/jas0nmjames/playground/pull/204)): `tools/colour_blind_check.py` (Machado 2009 protan, deutan and tritan; CIEDE2000 between record kinds; WCAG contrast). Bill and public service nearly merged for red-green colour blindness (deuteranopes: ΔE 4.9 in the Miniature colours, 2.4 in the map inks). New colours in `H.REC` move them apart in lightness, about 5-6 ΔE each for typical vision: now 15.1 and 12.0. The explorer's public service swatch takes the new map ink (it was 3.9 from the explorer's purchase blue). Revision note on decision [3.3](../story/decisions.md#33-one-record-language-across-both-views); before/after in [screenshots/colour-blind-check/](../screenshots/colour-blind-check/). Model / effort / fan-out: Opus 5.5, default effort, no subagents.
  - Left for Jason: the lens's bill `#2F5E9E` is 9.8 from the Political layer `#1F3B83` for deuteranopes (with [#121](https://github.com/jas0nmjames/playground/issues/121)); Jason kept it (1.4f, Dec 23): the record icon is a numbered circle and the layer icon a lettered square, so the pair never relies on colour alone; the explorer's kind colours differ from the viewer's (purchase blue, bill amber); known tritan pairs from [3.10](../story/decisions.md#310-failure-is-crimson-everywhere) unchanged.
- Data dictionary and name check, step 2.3: [agents/data-dictionary.md](../agents/data-dictionary.md) now gives a meaning, from the simulator's code, for the 19 columns that were marked undocumented (household language, tenure, housing cost, vehicles, person age, sex, race and ethnicity, relationship, education, coverage, employment, occupation, organization size and hours, wallets, travel mode and more); the generator is [tools/build_agent_pages.py](../tools/build_agent_pages.py). [reference/medianville-name-check.md](medianville-name-check.md) wave 4: no real brand, place or person in any published table; seven names for Jason to decide (Peachtree Street in Dunmore, Cesar Estrada High School, and five outside parties that share a name with a real company: PetParcel, Nestwell Home, Tandem Pay, Bazaaro, KindlyFund). Nothing renamed.
  - Follow-up with U5: the help jobs add job categories, kinds and organizations. Rerun `tools/build_agent_pages.py` after the re-run (the value counts update on their own; any new column needs a line in `DICT`), and run the name check on the new names. The renames, if Jason wants them, go in the same re-run (organizations) and the next plan version (Peachtree Street).

### Next
- U5 and U6 done. U6's run record: [story/05-more-time/medianville-v2-run-record.md](../story/05-more-time/medianville-v2-run-record.md).
- U7 done ([#240](https://github.com/jas0nmjames/playground/pull/240)): a fresh reader checked the 237 new hand-written records against their fields, as decision 2.12's second reader did; 47 fixed. The help records' generated text keeps its seams (counted in the run record) until the simulator's next phase.

### Decided Dec 16: sparse Downtown walkers (option a, see 1.1c)
- Cause: decision [3.37](../story/decisions.md#337-movers-are-records-in-motion-in-both-cities) made every mover a record, and the simulator records only errand trips. About 36 walkers in Downtown at noon, against 100 on one lab block.
- Options:
  - (a) A background crowd that can be turned off, using the era kits lab's looping movement and Full scale's figures. Partly reverses [3.37](../story/decisions.md#337-movers-are-records-in-motion-in-both-cities). Jason's current lean.
  - (b) Add the missing trips (walks home, park-and-walk).
  - (c) People linger at their destinations for the record's time_minutes.
- Suggested: (c) now, (b) with U5's re-run, (a) only if Downtown still feels empty. Jason decides.

### Not scheduled
- "See it in the city" for people and organizations in the explorer (after [#122](https://github.com/jas0nmjames/playground/issues/122)). Needs the viewer to open a person or an organization from its address first (no #person= or #org= yet). A time-only link isn't wanted: the timeline does that (Jason, Dec 16).
- Phone check of Balanced and High (about +0.5 MB per chunk per district).
- M8 small fixes (PR [#171](https://github.com/jas0nmjames/playground/pull/171)): five in PR [#208](https://github.com/jas0nmjames/playground/pull/208) (see 1.4m). Left: verge walkers, with the walkers.
- README GIFs: retake with `node tools/capture_readme_gifs.mjs` on the Mac (see 1.6).
- Systems lens blocks on the Miniature's cells (1.4l): the lens half, after the lens-on-phones layout lands.
- Explorer to viewer ([#122](https://github.com/jas0nmjames/playground/issues/122)), iPhone check ([#123](https://github.com/jas0nmjames/playground/issues/123)).

### U5 follow-ups (future tasks, Jason, Dec 16)
- Help records in the lens: done in U6. Every block has a helped pattern, "Help between households" (`side: "helped"`, links HC4, matches `^community\.`); Dunmore's N6 and Crossroads' C7 keep cross-household caregiving visits.
- Money from family and friends after a bill shortfall (help jobs design 3.5, target PE-10): a person-to-person payment linked to the shortfall, in the carried month.
- The substitutions in design section 6, which change existing records and so go with the next run: a grandparent or neighbor covers a sick child (fewer `stayed_home_with_sick_child`), and a ride from a relative or neighbor replaces some missed appointments after a broken car or cancelled bus.
- Small tuning, not urgent: volunteering over the 7-day year is 0.122 hours, on the top edge of its range (weekend factors); shopping start hours had one correction pass, not a full refit.
- Sources for two estimates: OEWS task wages for replacement value (everything uses $36.14 now), and volunteering by kind of organization.

### Optional pass E follow-ups (after the help jobs)
- Right-of-center sources (AEI, Manhattan Institute, Mercatus).
- Checking secondhand figures at their source.
- Thin spots: help by household type, mutual aid prevalence.

## The plan in full (Dec 14)

### 0. Sweep (Haiku, low)
Confirm the M8 checks (Data's 5,009 failed; Downtown's tab on Courthouse Square; flow ribbon totals); confirm viewer-v6; check the Firefox lens-swatch fix; add [labs/board-edge-and-labels/](../labs/board-edge-and-labels/); clean up the task file.

### 1. UI fidelity
The bar: every neighbourhood in Full scale is as rich as the era kits lab, or richer.
1. Full scale fidelity 3, by district, Downtown first. Opus (high) scopes each district against its era kit with side-by-sides from the same camera and time; Sonnet (medium) builds one district per PR, instanced per chunk, no new data files; each PR checked at noon and night, desktop and 390 px, within the phone guard.
2. Era kits critique leftovers (Sonnet, medium): Fox Hollow's condition mix; Ashford's tarps. Worn, not derelict.
3. Car movement (M9, ships as viewer v7): C1 a repro harness with no WebGL; C2 corner rounding; C3 pop-ins (ease at the camera radius and quality cap; start and end at the kerb); C4 spacing, reproduce first; C5 Miniature turning, reproduce first; C6 verify and docs. Sonnet medium builds; Opus for C4's design and C5's diagnosis. Details: [story/06-refinements/known-issues-movers.md](../story/06-refinements/known-issues-movers.md).
4. The rest of the bucket, in order: lens layer colours ([#121](https://github.com/jas0nmjames/playground/issues/121), Jason); lens "what helped" display; lens on the Miniature's grid (lab, then build); map sheet grid and title block; colour-blind check; explorer to viewer ([#122](https://github.com/jas0nmjames/playground/issues/122)); GIFs and archive media (Jason, on the Mac); iPhone check ([#123](https://github.com/jas0nmjames/playground/issues/123), Jason).

### 2. Data updates
Framing for all data work: balance "find what's breaking" with "appreciate what's working". Sources aren't chosen for political balance as such; each friction gets its counterpart where the evidence shows one (what absorbed it, what prevents it, what works).
1. Help between households (U1-U7): U1 audit; U2 research (pass E); U3 job design; U5 simulator re-run (Sonnet medium; Opus review); U6 hand-written sample and U7 fresh review (Opus high). Principles: two parties, no money; hours first, replacement value secondary and labelled as an estimate; reciprocity, not charity framing; no stereotyping by group or place.
2. Research pass E (done).
3. Then data quality, in order: H1 evals and bias audit (Opus high; Haiku counts), before and after the re-run; v2.1 retag with success patterns (Sonnet medium); data dictionary (Haiku); name check (Haiku); equity audit (group I) and data gaps (group F) (Opus high to plan); v3 (group G), later.

### 3. Impacts
1. Labeler note (done).
2. Then I1 (audit) and I5 (credits) (Haiku, low), and the rest of the impacts plan as time allows.

## Later, beyond this week
- 3b remainder: Activity as the hub (search; Latest, Places, Money flows), lens blocks in Full scale, the missed bus's × at its stop, keyboard access to the map sheet's pins, coarse massing and prefetch.
- Lens "what helped" content (enabling contexts), triple bottom line overlay (F1-F10, framing first), crime, fraud and trust (V1-V7), research landscape (R1-R6; R1 and R6 before the case study).
- Next simulator phase: crime and fraud (V5-V6) with any further help-job changes.
- A 1965-90 growth era and inner suburbs that fit their ground (logged with A5).
- H1 evals, H3 feedback form, H2 design, across days in Data.
- Mining for projects (people's work): rank the frictions, recheck the project leads, field visits.

## Before promoting to main as viewer v7
- [ ] Car movement fixed in both cities; movers tests updated.
- [ ] iPhone 14 performance ([#123](https://github.com/jas0nmjames/playground/issues/123)).
- [ ] README GIFs all on A5.
- [ ] A first-visitor and humanities review, and its cheap fixes.
- [ ] Milestone script (dry run first). Jason promotes (CLAUDE.md).

## Rules that hold
- No change to published zips, records or hand-written text without a new run ([2.5](../story/decisions.md#25-freeze-the-simulator-before-hand-writing), [5.5](../story/decisions.md#55-the-typed-day-zips-go-in-the-repo-once)); the U5 re-run is a new run.
- No real names, places or people ([2.4](../story/decisions.md#24-real-federal-names-invented-local-ones), [2.7](../story/decisions.md#27-keep-real-and-synthetic-apart)). History lives in the systems lens, never labelled on the land.
- Movers are records in motion ([3.37](../story/decisions.md#337-movers-are-records-in-motion-in-both-cities)); the one exception is Full scale's background crowd, labelled and switchable ([3.68](../story/decisions.md#368-a-background-crowd-on-the-sidewalks-record-walkers-carry-a-diamond-in-their-records-colour)).
- Failures are never sampled ([3.4](../story/decisions.md#34-failures-are-never-sampled)).
- Wireframes before full renders for layout questions ([5.6](../story/decisions.md#56-wireframes-in-the-chat-before-full-renders)).
- Derive city detail from plan data; Light quality stays light on phones; keep the phone guard.
- Build checks by eye: ground below roads and cars (Larkin); no flicker on coplanar surfaces (Fox Hollow); toll plaza booths across the roadway.

## Model roles
- Opus, high: specs, design, scoping, integration, independent review. Max effort only for a final review or a bug that survives two attempts.
- Sonnet, medium: most building, tests, docs.
- Haiku, low: inventories, counts, link checks.
- Subagents for inventories, independent modules in worktrees and independent review; not for look-and-adjust work.
- Long runs are resumable (a progress file and a self-scheduled check-in).
- Every run record carries a "Model / effort / fan-out" line.
