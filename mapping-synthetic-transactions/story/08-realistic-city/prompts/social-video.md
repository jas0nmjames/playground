Repo jas0nmjames/playground, project mapping-synthetic-transactions (Medianville). Goal: ONE silent, square MP4 I can post natively on LinkedIn that walks through every user-facing feature of Medianville, plus a thumbnail. You script and render it end to end. I'm not narrating; all words are burned-in text overlays.

Ground rules
- Sonnet, no subagents. Never read index.html or other large files whole; grep -n and read ranges.
- Branch off `development`, one PR into `development` (never main; see CLAUDE.md). Save this prompt word for word under story/ in the current milestone's prompts/ folder (follow the existing pattern).
- Commit the tooling and storyboard. Do NOT commit the MP4 or raw frames: write them to mapping-synthetic-transactions/social/out/ and add that path to .gitignore. The script must be re-runnable when the next version ships.
- Describe only what exists today. If a feature in the storyboard below isn't in the code, or behaves differently, drop or adjust that beat and say so in the PR. Don't invent numbers: every figure in an overlay comes from the data or the live header, checked by you.

Step 0: what to film
- Find out what's live: compare main vs development for the viewer and check the canonical URL (medianville.jasonjames.works; medianville.netlify.app should still work). If v6 is on development but not main, film a local serve of development (the same build the site will get), and use the canonical URL in the end card.
- Read docs/features.md (or the README feature sections if that file doesn't exist yet) and list every feature. That list is the coverage checklist; each item gets a beat or a written reason it was cut.
- Verify the hook household on the current city and run: H22924 (lives alone, poverty; debit declined for gas 11:23 a.m., pays cash 11:25, abandons groceries 6:05 p.m.). If its IDs, times or district changed with A5, find the equivalent in records.csv and use that one.

Step 1: storyboard (social/storyboard.md), then build
Target 75–95 s total. Each beat is 5–9 s; overlays max ~8 words, each on screen ≥2.5 s. Suggested order (adjust to what Step 0 found):
1. 0:00 Miniature at noon, playing, slow turn. "One simulated day in an American city" → "About 100,000 people. Built from public research. No real people." (check the population and the "no real people" wording against About)
2. Household sheet for the hook household, cropped/zoomed so rows read on a phone. "11:23 a.m. Card declined for gas. Pays cash." → "6:05 p.m. Gives up on groceries."
3. Open in systems lens from that household; hover 2–3 layers so each lifts. "What shaped this household's day"
4. Miniature: labels on stems, A–X / 1–18 grid, tilt-shift; toggle Flows. "Money moving between districts"
5. Tap a mover (walker, car or paratransit van) to show its trip. "Every mover is a real trip in the data"
6. Playback: change speed, scrub into evening/night. "[N] records in one day" (N from the run you film)
7. Map view, then the full map sheet / minimap. "Same city, as a printed map"
8. Full scale on High, street level: signs, lighting, cars. "Every household in its own home"
9. Change the day (run picker), if present. "Swap in another simulated day"
10. Data explorer: filter or search records. "Every record, explorable"
11. For agents: llms.txt and the Open in Claude button. "Readable by people and AI agents"
12. Archive before/after: the v1 night map (Claude's default) vs the Miniature. "Claude's first view. The one I chose."
13. End card 3–4 s: canonical URL, "Designed by Jason James · built with Claude". Static, dark background.

Use deep links with ?intro=0 and #view= / #household= / &t= so every shot opens in a known state; use keyboard shortcuts where the app has them. Wait for full-scale tiles and fonts to load before a shot starts recording.

Step 2: capture
- Start from the existing capture tooling (scripts/capture-media.mjs / tools/); extend it rather than writing a parallel one.
- Headed Chromium via Playwright, viewport 1080×1080, deviceScaleFactor 1, cursor visible (inject a cursor dot if headed capture doesn't show one). Prefer CDP Page.startScreencast (PNG or JPEG quality ≥90, every frame, keep timestamps) or another method that gives clean ≥30 fps frames; Playwright recordVideo's default bitrate is too soft for text. Rebuild each shot to constant 30 fps from timestamps.
- Record each beat as its own clip, with ~1 s of handle on each end, so pacing can be tuned without recapturing.

Step 3: compose and encode (ffmpeg)
- Overlays: render text as PNGs (system sans, bold, ≥54 px at 1080, white on a ~70% black band with padding) and overlay them; keep all text inside the central 80% and out of the bottom 15%, where LinkedIn's UI sits. 0.3 s fades in and out, 0.25 s crossfades between beats, no other transitions or effects.
- Output social/out/medianville-features-1080.mp4: H.264 High, yuv420p, 30 fps, CRF 18–20, -movflags +faststart, a silent AAC stereo track, under 200 MB.
- Also write: social/out/thumbnail.jpg (1080×1080, under 2 MB, from the hook household or the Miniature, with one short title); social/out/captions.srt with the overlay text and times; social/out/alt-text.txt (one paragraph describing the video).

Step 4: check before you call it done
- Pull a frame from the middle of every beat into a contact sheet (social/out/contact-sheet.jpg) and look at it. Fix any blank WebGL frames, loading spinners, unloaded tiles, overlay text overlapping UI text, or an unreadable household sheet.
- ffprobe the MP4: duration, 1080×1080, 30 fps, codec, size.
- Coverage table in the PR: every feature from Step 0 → beat number and timestamp, or why it was cut.
- Every number in an overlay → where you verified it.

PR body: the storyboard, the contact sheet (attach or describe), ffprobe output, the coverage table, anything the code contradicted in this prompt, and the exact command to re-render.
