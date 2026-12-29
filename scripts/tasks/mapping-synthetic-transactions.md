# Medianville

Drafted from the project's README, the story and its docs. medianville-future-phases.md (group D) isn't in the repo, so Next is drawn from the city design and the evidence report: check it against group D before syncing.

Project plan (status table, kept in step with this file): [reference/medianville-project-plan.md](../../mapping-synthetic-transactions/reference/medianville-project-plan.md)

## This week's order
1. Full scale fidelity 3 by district, plus the era kits critique leftovers (both done)
2. Help between households and research pass E, then data quality (U1 to U3 and pass E done; U5 next)
3. Impacts, labeler note first (labeler note done)

Done: research pass E, help jobs design and the labeler note (see the plan); M6's milestones, tags and releases (tools/github_milestones.sh); M8's board edge and labels lab, now in labs/board-edge-and-labels/.

Last verified 2026-12-14: viewer 22/22, pytest --run-slow 194, links 0 broken (fidelity 3's last run, Dec 15: viewer 28/28, pytest 194)

## Medianville · M6 Refinements
- [x] Write the "What I wanted" lines in each story README
  Each is a TODO(Jason) placeholder.
- [x] Review the systems lens's new layer colours (decision 4.7)
- [x] Let the explorer open a record or a moment in the animated city
  The viewer doesn't take a record or a time in its address yet.
- [x] Switch the About and archive pages' repo links from development to main once it's promoted

## Medianville · M9 Work, trust and community, and a city refined
Parked by Jason, Dec 29, 2026: not finished, not planned for now.
- [~] Add the Claude-app prompts to each milestone's prompts/ folder, word for word
  The story READMEs list each one as "To add".
- [~] Measure the miniature's frame rate on real hardware

## Medianville · M8 The realistic city
- [ ] Rebuild the Miniature on A5's 24 × 18 cells
  Track A: the six districts in spec-v2's cells, representative homes and places from rep_buildings.csv, each district's era kit at Miniature scale, the river, rail, roads and creeks at board scale, flow ribbons and the "stands for" key.
- [ ] Check the map sheet and minimap against plan-v2
  Track C1: road kinds, Brannock Run and the creeks, the reservoir, the north community, the county line, Downtown's labels.
- [ ] Frame Full scale's first frame on Courthouse Square
  Track C2: lower and oblique, inside High's full-detail range, with the sun behind or beside the camera.
- [ ] Make the Data overlay's count labels say what they count
  Track C3: "Didn't work 6,168" against the published 5,009 failed.
- [ ] Match Full scale's light and trees to the era kits lab
  Track E: fill light, sun and shadows, camera headings from the sun, the lab's lobed canopy trees.
- [ ] Docs pass: the site described as it is on A5
  Track D: README, About, agent pages, llms.txt, README media.
- [ ] Jason's iPhone check of the M8 previews
- [ ] Finished work merges to development; Jason promotes to main (CLAUDE.md)
- [ ] Archive viewer v5

## Medianville · Next run (after M8)
- [ ] Car movement: turns, kerb starts and fades, spacing, the Miniature's turning
  story/06-refinements/known-issues-movers.md, and what M8 saw on the Miniature's cars.
- [ ] The board edge, level 3
  reference/medianville-board-edge.md: a title block, a scale bar and a north arrow on the rim.
- [ ] The A–X / 1–18 grid on the map sheet
- [ ] Re-record the README GIFs that can't be recorded headless
- [x] Full scale fidelity session from track E's E4 list
  Downtown's buildings first: cornices, storefronts, awnings, signs and brick colors. Done as fidelity 3, PRs #190 to #195.
- [ ] A lab for the systems lens's blocks drawn on the Miniature's cells
  Decision 3.45; after the next run.

## Medianville · UI fidelity
- [x] Full scale fidelity 3, by district
  PRs #190 to #195, merged and checked.
- [x] Era kits critique leftovers: Fox Hollow's condition mix, Ashford's tarps
  Done in fidelity 3: #192 (decision 3.62) and #193 (decision 3.63).
- [ ] Street lighting at dusk
  Branch medianville-street-light, PR #198 open: pools of light on roads and sidewalks in all six districts; Light quality unchanged. Merge once checked on the iPhone.
- [ ] Street-level camera in Full scale
  Branch medianville-street-camera, no PR yet: about 2 m eye height, with collision. Merge once checked on the iPhone.
- [ ] Sparse Downtown walkers (Jason decides)
  Decision 3.37 made every mover a record and the simulator records only errand trips. Options: (a) a background crowd that can be turned off, (b) add the missing trips with U5's re-run, (c) people linger at destinations. See the plan's "Decision waiting".
- [ ] Era detail on Light
  Parked until Jason's iPhone frame-rate results.

## Medianville · Data updates
- [x] Help between households: U1 audit (#187), U2 research pass E (#196), U3 job design (#197)
- [ ] U5: build the help jobs in the simulator, then the re-run
  In the same pass: CARE_AT_HOME_CARING_SHARE from .44 to .39, refit SHOP_HOURS and GAS_HOURS, and add "counterpart" and "community" to sim/tests/test_checks.py (they are not there yet). Run H1's scorecard before and after.
- [ ] U6 hand-written sample, then U7 fresh review
- [ ] H1 evals and the rest of data quality
  Before and after the U5 re-run; then the v2.1 retag, data dictionary, name check, equity audit and data gaps.
- [ ] Equity audit (group I) and data gaps (group F)
  Planned in reference/medianville-equity-audit-and-data-gaps-plan.md (decisions made Dec 16). Next: I1 source bias audit, I2 disparity table on v2, and the "close now" gaps; none waits for U5.
- [ ] Pass E follow-ups (optional, after the help jobs)
  Right-of-center sources (AEI, Manhattan Institute, Mercatus); checking secondhand figures at their source; thin spots: help by household type, mutual aid prevalence.

## Medianville · Impacts
- [x] Labeler note (#188)
- [x] I1 audit and I5 credits (reference/medianville-impacts-audit.md, reference/medianville-credits.md)
- [x] Close the I1 audit's gaps: "not measured" rows after Nov 25, root README row synced
- [ ] Measure past sessions where transcripts allow; one wording for the 18 Wh unit

## Medianville · Not scheduled
- [ ] Phone check of Balanced and High
  About +0.5 MB per chunk per district.
- [ ] M8 small fixes (PR 171)
- [ ] Lens "what helped" display
- [ ] Colour-blind check of bill and service colours

## Medianville · Next: mining for projects
Parked by Jason, Dec 29, 2026: not started, not planned for now.
- [~] Rank the frictions across the typed-day year and the March month
  Each run's summary.md ranks the ten costliest frictions for one day; rank them across v2's weighted year and the month, where chains across days change the cost.
- [~] Recheck the evidence report's nine project leads against v2
  evidence/report.md, section 4: refund-day fee check, payday-timed low-balance alerts, renewal checklist, ghost-bus log, backup child care, call ahead to the pharmacy, home-care no-show fallback, title-pawn exit referrals, invoice follow-up nudges.
- [~] Plan the eight field visits, one or two per district
  The city design's field visit plan, with the evidence report's prompts for each.
- [~] Record field-visit notes in the record schema, tagged as observed
- [x] Bring medianville-future-phases.md into story/next-mining-for-projects/
