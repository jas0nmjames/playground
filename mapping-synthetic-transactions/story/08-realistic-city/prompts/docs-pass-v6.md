Repo jas0nmjames/playground. Docs pass for the viewer-v6 release (https://github.com/jas0nmjames/playground/releases/tag/viewer-v6, commit 79726fb, PR #176, milestone M8 "The realistic city"). Usage is tight: Sonnet, no subagents, no plan mode. Never read index.html or other large files whole; grep -n and read only the ranges you need. One branch off `development`, one PR into `development` (never main; see CLAUDE.md). Save this prompt word for word under mapping-synthetic-transactions/story/ in the M8 milestone's prompts/ folder (follow the existing pattern).

Work in the order below. After each numbered step, commit. If you're running low, stop after any step, push and open the PR with what's done and a "Not done" list.

What v6 changed (use the release notes as the source; check details against the code before writing them):
- One city, A5 (a valley city from plan-v2), shared by Map, Miniature, Full scale, systems lens and Data.
- Miniature: 24×18 tile board, labeled buildings, out-of-town collar at the State Road, A–X / 1–18 grid, tilt-shift on by default, Flows button with ribbons between districts.
- Name chips on thin stems that scale with the board (6–40 px) and yield where they overlap.
- Movers are real trips only (walkers, cars, paratransit vans), on plan streets, tappable, showing ages. No filler traffic.
- Full scale: sky and hemisphere lighting, exposure and grade at every quality level, sun kept behind or beside the viewer, lobed trees, lettered shop signs, street-name blades, seven car types, parking lots, window and porch detail, overhead wires.
- Full scale opens on High; slow-frame step-down lasts only that visit; only a View settings choice is saved (new storage key).
- Firefox lens colours fixed. Decisions 3.36–3.59 recorded.
- Known issues: rough car movement (deferred on purpose); phone High exceeds the detail cache cap at Full scale's default view.

1) Version table and archive (mapping-synthetic-transactions/)
- Add v6 to every version/build table (project README, story/README.md, archive/README.md): commit 79726fb, Dec 9 2026, the one-line summary above, "Latest". Map milestone M8 → v6. Keep the note that no v2 shipped. Use real dates from git; don't guess.
- archive/index.html: add a v6 card at the top marked "Latest", linking to the live root, not a copy. Release rule: v6 gets a frozen copy only when v7 ships.
- If archive/ has no frozen v5 yet, create it the way v4 was done (git show viewer-v5:<path>, only relative paths changed, its own README, card, redirect stub if that pattern exists). If it exists, just check its card and links.

2) Single source for the feature docs
- Create mapping-synthetic-transactions/docs/features.md as the one source for the intro, the feature sections (The city: Map / Miniature / Full scale / movers / labels; playback; change the day; records and households; data explorer; systems lens; for agents), "What's real and what isn't" and the main limits. Start from the current README text; update it for v6; keep "Try it" links and the existing wording where it's still true. Describe only work done to date, nothing planned.
- Extend the existing build (tools/build_agent_pages.py or scripts/build.js, whichever fits better) to write that content between marker comments in README.md (with GIFs and Try it links) and about/index.html (static screenshots or none; About must not load GIFs). Feed the same facts into llms.txt / llms-full.txt if they repeat them.
- Make `node scripts/build.js --check` fail when the generated blocks drift from docs/features.md.
- About page: replace its overlapping feature and limits text with the generated block. Keep its own method, credits and why-I-made-this sections. Update anything describing the old city or the old Miniature.

3) Decisions and story
- story/decisions.md, next free numbers, Who: Jason, 2026-12-09: (a) feature docs have one source, docs/features.md, generated into README and About and checked in the build; (b) v6 is listed as the latest version in the archive, and gets its frozen copy only when v7 ships. Reference rather than repeat 3.36–3.59.
- The M8 milestone README: status shipped as v6, with the release link. Update the milestone index or table if there is one.
- Add this session's row to the environmental-impact table.

4) Doc references across the site and repo
- grep served pages (index, about/, explorer/, systems-lens/, archive/, agents/, llms*.txt) and READMEs for stale references: "v5" as latest, the old city or district names that A5 replaced, the old Miniature board size, old Full scale quality behaviour, and links to doc paths that moved. Fix them. List what you changed in the PR.

5) Playground root README (repo root)
- Update the Medianville entry: v6 is the latest, a one-line summary, links to the live site, the release and the project README. Touch nothing else there.

6) Media (do last; skip what doesn't fit the budget)
- Reuse the existing capture command (scripts/capture-media.mjs / tools/). Recapture only what v6 visibly changed: 01-city (Miniature with labels and Flows, then Map), a NEW Full scale clip (High quality, street level, signs and lighting), and 07-lens if the A5 districts changed it. Check that the other GIFs and the Try it record/household IDs still work on A5; recapture or re-point only the broken ones.
- Refresh the README/About static screenshots of the Miniature and Full scale.
- Same specs as before: 1280×800 capture, 800 px out, 10–12 fps, under 5 MB each (10 MB ceiling), no intro, visible cursor, alt text. Look at frames from every new GIF before committing.

Checks: node scripts/build.js --check; python3 tools/check_links.py; pytest sim/tests if anything near sim/ changed (nothing should); headless Chrome at 1440 and 390 px: About, archive index and the root load with no console errors, and every Try it link lands where it says. Nothing in sim/ or data/ changes.

PR body: what changed per step, the drift-check proof (edit the README block by hand → check fails), GIF sizes, stale references fixed, anything the code contradicted in this prompt, a "Not done" list if you stopped early, and a note that the new links work on the live site only after Jason promotes to main.
