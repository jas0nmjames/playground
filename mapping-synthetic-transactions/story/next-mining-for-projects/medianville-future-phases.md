# Medianville: future phases (the bucket)

*A claude.ai project doc, brought into the repo on Dec 16, 2026 as Jason pasted it. Kept as written; its status notes are as of Dec 1. The live plan and status are in [reference/medianville-project-plan.md](../../reference/medianville-project-plan.md), and group I and F's plan is [reference/medianville-equity-audit-and-data-gaps-plan.md](../../reference/medianville-equity-audit-and-data-gaps-plan.md).*

Written 2026-11-21. Parked work, not scheduled. Phase 5 (read and publish v2) is in progress; phase 6 is the lens dead-end fix in `claude/medianville-phase6-lens-dead-ends-handoff.md`. Pick from here only after both merge. Groups are in a sensible order, but each can be taken alone.

Update 2026-11-22: phases 5 and 6 merged. The sources and docs review (PR #86) moved all five evidence files into the repo's `evidence/` (every `E` id in `blocks.json` resolves) and rewrote the About page's sources for all four rounds of research. Still to do from B: `evidence_links.csv`.

Update 2026-11-26: Jason added group H (four new sub-projects). Later the same day: H4's direction was chosen (look 4), and H5 (tappable movers) and H6 (a one-to-one city) were added.

Update 2026-12-01: Jason added group I, the equity audit: whether the sources and the simulator capture inequality and its legacies (redlining, sex and property ownership). It is the next piece of the data work and extends H1's bias audit.

## A. Tagging correctness (republish as v2.1)

- Stable block households. `sim/medianville_sim/blocks.py` `Tagger` picks each block's households from that day's records, so in the typed days and the month a household can change blocks. Pick once (household attributes or the baseline day), carry in state, test `block_id` is constant per household across days.
- v2 jobs in `blocks.json`. No v2 job matches a pattern: title loans and repossessions, `car_disabled_by_lender`, shutoff notices and disconnections, `snap_interview_call`, Medicaid work reports, `called_in_on_day_off`, `kept_availability_open`, `direct_express_call`, `prescription_abandoned_over_cost`, `care_delayed_by_medical_debt`, `raise_declined_benefits_cliff`, H-2A. Link each to an existing circumstance where one fits (e.g. abandoned prescriptions → the Crossroads pharmacy closure). Keep existing pattern ids.
- Retag and republish the v2 zips; test that only `block_id`, `block_pattern`, `context_ids` changed. Records and hand-written text are unaffected (tagging draws no random numbers).
- Record deep links: the viewer accepts `#record-<id>` plus the run id, so the explorer's "Open the animation" lands on the record.

## B. Evidence into the systems layer

- Evidence files (report, sources, evidence, quotes, research prompt) into the repo's `evidence/`; build `evidence_links.csv` (data plan section 2). Files done 2026-11-22; `evidence_links.csv` still to build.
- `evidence_ids` on each circumstance in `blocks.json`; Jason reviews the composite figures against them.
- A district layer: a few circumstances per district so every record has its own context, not just its district's block. Done in phase 6.
- Fix two stale docs: the evidence report's section 2 and the generator prompt's friction section still reflect the 500-record sample. The repo copy of the report now carries a note saying so.

## C. Circumstances drive the simulator

- What-if runs: same seed, one setting changed, compared with the baseline.
- The three shock scenarios from the research: pharmacy closure, closed rural dialysis unit, transit operator shortage.

## D. Mining for projects (the project's goal)

- Rank v2 frictions by frequency, cost and who they hit; re-score findings F1–F6 against v2.
- Recheck the nine project leads in the evidence report; find new ones from the v2 jobs (title-loan repossession is now modeled).
- The eight field visits in the evidence report, section 5.

## E. Research, second pass (not repo work; any time)

CFPB complaint narratives, Propel ATL's full rider report, right-of-center sources (AEI, Manhattan Institute, Mercatus), newer figures for the old sources, and checking numbers read secondhand. Feeds B and D. Group I adds sources on race, sex, disability and immigration to this pass.

## F. Data gaps left from v2

Late payments by loan type (I5), energy bill sizes (I12), births and deaths (P5), outlet counts above CBP, rates with no counting source (lender shutoffs, abandoned prescriptions, benefits cliff, call-ins, Direct Express).

## G. v3 (the data plan's phase 6)

ACS PUMS households (and wage scale to growth alone), NHTS trip lengths, SIPP or JPMC income swings, a year at 10% scale, past and future snapshots. H6 part 3 (a simulator that uses the map) belongs here too.

## H. New sub-projects (added 2026-11-26)

### H1. Evaluate the generated data (evals + bias audit)

Two halves: does the output match reality, and whose reality does it encode.

- Fidelity evals: compare each run against its own targets (counts by category, spend distributions, time-of-day curves, household mix) and flag drift; a small scorecard per run so v2, v2.1 and v3 are comparable.
- Hand-written text: sample records the model wrote (jobs, notes, friction text) and grade them on a rubric: plausible, specific, not stereotyped, not sanitized.
- Bias audit (Jason's framing: Oveta Sampson's work on bias in models and their outputs): who is over- or under-represented, which groups get frictions vs. conveniences, whether names, neighborhoods and job types carry stereotypes, and what the model left out entirely (the "default American" problem). Check whether bias came from the sources, the simulator settings, or the model's own writing.
- Output: an evals page alongside About, plus a findings file that feeds D.
- Open question: which runs to evaluate first (the 2027-03-03 day is the natural start).
- Group I below is the sources-and-simulator half of this audit. Do I1 before H1's bias audit so the audit has group-level targets to test against.

### H2. Data labeler burden (an ode to data labelers)

Sits next to the carbon, water and energy notes: the human labor behind the models that made Medianville.

- Sources Jason named: Algorithmic Justice League; TIME's reporting on outsourced labelers (verify country and outlet details before citing); a recent Atlantic interview with a data labeler (find and confirm).
- Form: a short page or panel that credits the unseen work honestly, with sources; consider an estimate of labeling hours per model only if a defensible source exists, otherwise say it can't be counted.
- Tone: tribute and accountability, not guilt theatre. Ties to [[machine-and-its-makers]].

### H3. Feedback intake (text, voice, video)

- Entry point: "Leave feedback" in the hamburger menu.
- Cheapest first: a prefilled GitHub new-issue link with issue templates (suggestion, data error, bias concern). Works on a static site, public by default.
- Second: a private form (e.g. Netlify Forms) for people without GitHub accounts.
- Voice/video: needs upload storage, consent wording, moderation and a retention rule; scope after the text routes exist, or link to an external recorder.
- Decide: public (issues) vs. private (form) as the default, and whether bias reports feed H1.

### H4. More realistic miniature look

- Build on `claude/medianville-miniature-realism-lab.md`: tilt-shift depth of field, soft contact shadows and ambient occlusion, warm/cool time-of-day lighting, material texture (asphalt grain, roof shingles, grass), slight imperfection (uneven placement, weathering), and believable scale cues (people, cars, street furniture).
- Compare candidates side by side in the lab before touching the main viewer; watch performance on phones.
- Session 1 done 2026-11-26: `claude/medianville-h4-exploration.md`, lab at https://claude.ai/artifact/SC57cidwADmXqMJY8z516X.
- Direction chosen (Jason, 2026-11-26): look 4, "Photographed, alive": a real town seen from above, with weathered surfaces, half-full lots and loose placement, cloud shadows, light haze and a photographic grade, plus walking legs, trees in the wind and a handheld camera. Jason singled out the walking legs as what made it read as real. The tilt-shift lens is still open: try it on look 4.
- Build plan must include:
  - Port first, whatever else: the blur on the contact shadows (fixes v3's speckle on light walls), cloud shadows, loose placement and half-full lots drawn from the plan's seeded streams (determinism checks must still pass), tree sway and walking legs.
  - Then the costlier parts: procedural surfaces baked into small texture tiles made in code at load (no extra download); window frames, doors, curbs and signs as shared instanced pieces with simpler versions in the distance.
  - Quality levels. Full (everything), Balanced (no handheld camera, smaller texture tiles, softer shadows; keeps legs, trees, clouds, loose lots), Light (close to v3: simple grain, cheaper contact shadows, lower resolution; legs stay). Picked by a short frame test behind the intro overlay, stepped down and back up while running (extending the viewer's resolution stepping), and overridable with "Quality: Auto / Full / Light" in the menu, remembered per device.
  - Slow connections are about the 16 MB data file, not the look: show the placeholder day sooner and consider a smaller first sample of records; time the download itself (Chrome's connection hints don't exist in Safari).
  - Usability: redo the colour-blind checks on the new ground; give arcs, pins and flags an outline or boost if needed; camera drift off under reduced motion, when paused, and while hovering or with a record selected; haze thins as you zoom out; keep cloud shadows light.
  - Jason to name the oldest phone that has to run it smoothly.

### H5. Tappable people and cars (added 2026-11-26)

Tap a walker or car to see the record it's carrying out, with that household's day one tap away; buildings already open a household or business.

- Record movers first: the walkers and cars `onRecord` spawns already exist because of a record. Keep the record id on the mover, pick movers (nearest mover within a generous tap radius, since figures are a few pixels tall), highlight on hover, and optionally follow the selected mover for a moment.
- Then background traffic from real trips: most movers today are filler (`ambient`) with no record. Don't attach invented households to them. Instead drive more traffic from records that have a travel mode (car, walk, bus) and a time, so every visible mover is a real trip.
- The panel can name which member acted ("an adult from Household 0412"), since records carry `actor_person_id`. There is no person-level detail beyond that.
- Keyboards and screen readers can't reach moving 3D objects; the Activity list stays the accessible route to the same records.
- Works on today's board, but each home stands for about 190 households, so a tap on a building still opens a bundle. H6 removes that.

### H6. A one-to-one city (added 2026-11-26)

Make the Miniature big enough that each household has its own dwelling and each organization its own building. The v2 baseline has 43,499 households.csv rows (41,400 households plus 2,099 one-person group-quarters units), 99,743 people and 1,820 organizations (1,741 local); v1 had 43,450, 99,694 and 1,672 (updated Dec 23, 2026, gap F-n); the board has 225 homes and 101 business buildings.

1. Drawing it. Probably 15,000 to 25,000 buildings, since apartments hold many households. Split the city into chunks with levels of detail: full look 4 near the camera, simple boxes in the middle distance, flat colour far away (it reads like the Map when zoomed out). Generate the layout from the seed on the device, so it adds almost nothing to the download.
2. Placing the data. Assign each household a dwelling and each organization a building in its district, as a step after the simulation (like `blocks.json` tagging, drawing no random numbers from the simulator), so frozen runs stay valid. Every tap then lands on one household or business, and every mover can be one real trip (H5).
3. Making the map matter (v3, group G). Today trip distances come from a district-to-district table, so map and records don't fully agree. A simulator that routes trips on the map would make distance, bus coverage, grocery access and commute time come out of the geography. Distance, waits and missing transit are among the costliest frictions in the run, so this serves group D directly.

- Costs: detail only near the camera (H4's quality levels become essential on phones); people and cars only show once you're close, so the Miniature becomes a place you explore; it needs search and fly-to for a household or business.
- Step one, a lab: one district at one-to-one, with chunking and levels of detail, real households from the run placed in dwellings, tappable buildings, and real trips as movers; frame time checked on Jason's minimum phone.

## I. Equity audit: do the sources and the simulator capture inequality? (added 2026-12-01)

Jason asked whether the data represents the variety of the American experience, including how legacies of racism and sexism (redlining, male property ownership) still shape finances. This group is the next piece of the data work. It extends H1's bias audit and feeds B, D and E. The first findings are below.

What was checked (2026-12-01). The simulator code (`sim/medianville_sim/population.py`) and the published run (`data/medianville_2027-03-03.zip`, 99,694 residents; v2 keeps the same population):

- Race is assigned by district (`RACE_D`), and income comes from a hand-set district advantage (`Z_D`). Race does not enter homeownership, banking, wages or balances. Race gaps in the run appear only because groups live in different districts: median household income runs from $74.3k (Black heads) to $79.5k (white heads), and within a single district the ownership and balance gaps nearly vanish. The 2025 Survey of Consumer Finances puts median net worth near $37,000 for Black families against $332,000 for white families. The run's liquid balances differ by about 1.2 to 1, though the two measures aren't like-for-like.
- Sex enters in few places: Social Security amounts (0.90 for women, 1.07 for men), some purchase habits, and rules for women with young children. There is no sex term in wages. The single-mother gradient is captured through household type (female-headed single-parent households: 72% below the ALICE threshold, 26.5% own).
- The ledger tracks liquid money only (checking, cash, prepaid, savings, card debt). It has no home value, equity or retirement accounts, so the property channel of the wealth gap can't appear.
- The evidence base: by a reading of the 76 findings, only two (E010, E014) name race or ethnicity and none examines a gender gap. The tag vocabulary has no race, gender or immigration tag, and quotes record speakers by role, age and place.
- The unbanked rate is flat across groups in the run (3.4% to 4.1%), against the FDIC finding in E014 that Black and Hispanic households are more likely to be unbanked.

### I1. Bias audit of sources (do first)

- Add `sources/bias_audit.csv`: one row per downloadable dataset (51) and per evidence source (69). Columns: unit measured (household, person, transaction); who is undercounted or missing; whether it can be split by race and ethnicity, sex, disability, nativity or language, and place; who produced or funded it; how it was selected (survey, administrative, self-selected complaints, journalism); and a use rating: sets a rate by group, sets only an overall rate, or texture only.
- Add `race_ethnicity`, `gender` and `immigration` to the evidence tag vocabulary, and a "who is described / who is missing" note per finding. Record speaker race and gender in quotes only where the source states it.
- Count coverage across the 76 findings and 25 quotes for Black, Hispanic, Native, Asian and immigrant people, women, single mothers, and disabled people. Gaps feed E (second research pass).
- Group-level sources already in the plan: SCF 2025, SHED 2025, FDIC 2023, ACS PUMS, SIPP, ATUS (unpaid work by sex). Check each can be split by group.

### I2. Group-level checks in the evidence targets

- Add targets by race and ethnicity and by sex × household type to `evidence_targets.csv` (net worth and homeownership from SCF, $400-emergency from SHED, unbanked from FDIC, median income from Census), and report them in the run's evidence checks.
- Add the disparity table (outcomes by race, sex × household type, and by district) to `summary.md` as a standing check, so every run reports it. This is also H1's disparity scorecard.

### I3. Decide how to represent race and sex (Jason)

Two options:

- Calibrate by group: race and sex stay labels, and group targets are hit with explicit, documented adjustments. Quick, but reads as race being a cause.
- Model the mechanisms: district history affecting home value and equity; the price of credit by place and by group (mortgage, auto, insurance, overdraft); pay gaps by sex within occupation; account and title holder at the person level, not only the household; inheritance and gifts. Truer, but a phase of its own.
- Recommended: do I1 and I2 now, document the choice, and park the mechanisms (I4).

### I4. Mechanisms (parked; likely v3)

- Home value, equity and retirement accounts on the ledger, so a wealth gap can show.
- Redlining and district history as inputs to home value and credit prices (HOLC grades are in the lens as narrative only).
- Price of money by place and group: the same transaction costing more.
- Wage gaps by sex and race within occupation; intra-household ownership (who holds the account and the title).
- Oversample or report separately small groups (American Indian and Alaska Native residents number 568 in the run), so averages don't hide them.

### I5. Questions to keep asking

- Do the projects the data surfaces skew toward individual fixes (fee checks, alerts) over structural ones? The systems lens is the counterweight; check that D's project list includes structural leads.
- Who is in no dataset (unhoused, incarcerated, undocumented, people who avoid surveys or banks)? Say so on the About page.
- Whether the representation of race in the data needs a plain statement: it's there to make inequality visible, not to imply race causes outcomes.
