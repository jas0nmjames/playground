# Medianville

Drafted from the project's README, the story and its docs. medianville-future-phases.md (group D) isn't in the repo, so Next is drawn from the city design and the evidence report: check it against group D before syncing.

## This week's order
1. Full scale fidelity 3 by district, plus the era kits critique leftovers
2. Help between households and research pass E, then data quality
3. Impacts, labeler note first

Last verified 2026-12-14: viewer 22/22, pytest --run-slow 194, links 0 broken

## Medianville · M6 Refinements
- [x] Run tools/github_milestones.sh: milestones, PR milestones, tags and releases
  Dry run first, then --apply, from the Mac, once the story/ and archive/ pull request has reached main.
- [ ] Add the Claude-app prompts to each milestone's prompts/ folder, word for word
  The story READMEs list each one as "To add".
- [ ] Write the "What I wanted" lines in each story README
  Each is a TODO(Jason) placeholder.
- [ ] Review the systems lens's new layer colours (decision 4.7)
- [ ] Let the explorer open a record or a moment in the animated city
  The viewer doesn't take a record or a time in its address yet.
- [ ] Measure the miniature's frame rate on real hardware
- [ ] Switch the About and archive pages' repo links from development to main once it's promoted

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
- [x] Add the board edge and labels lab (claude.ai lab, Dec 8; source in the claude.ai project as claude/medianville-edge-and-labels-lab.html) to mapping-synthetic-transactions/labs/board-edge-and-labels/index.html, alongside the other labs, and list it in labs/README.md.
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
- [ ] Full scale fidelity session from track E's E4 list
  Downtown's buildings first: cornices, storefronts, awnings, signs and brick colors.
- [ ] A lab for the systems lens's blocks drawn on the Miniature's cells
  Decision 3.45; after the next run.

## Medianville · Next: mining for projects
- [ ] Rank the frictions across the typed-day year and the March month
  Each run's summary.md ranks the ten costliest frictions for one day; rank them across v2's weighted year and the month, where chains across days change the cost.
- [ ] Recheck the evidence report's nine project leads against v2
  evidence/report.md, section 4: refund-day fee check, payday-timed low-balance alerts, renewal checklist, ghost-bus log, backup child care, call ahead to the pharmacy, home-care no-show fallback, title-pawn exit referrals, invoice follow-up nudges.
- [ ] Plan the eight field visits, one or two per district
  The city design's field visit plan, with the evidence report's prompts for each.
- [ ] Record field-visit notes in the record schema, tagged as observed
- [ ] Bring medianville-future-phases.md into story/next-mining-for-projects/
