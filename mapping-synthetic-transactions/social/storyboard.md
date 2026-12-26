# The social video: storyboard

One silent, square (1080 × 1080) video of Medianville's features for LinkedIn, rendered by [`tools/capture_social_video.mjs`](../tools/capture_social_video.mjs). The shots, their lengths and their captions are defined in that script; this page says what each is for. The brief is [here](../story/08-realistic-city/prompts/social-video.md).

## Render it

From `mapping-synthetic-transactions/`, with Node 22 or later, Google Chrome and ffmpeg (`brew install ffmpeg`):

```bash
node tools/capture_social_video.mjs
```

It writes to `social/out/`, which git ignores: `medianville-features-1080.mp4`, `medianville-features-no-text.mp4` (below), `thumbnail.jpg`, `captions.srt`, `alt-text.txt`, `contact-sheet.jpg`, `timeline.json` and one clip per shot in `clips/`. A headed Chrome opens for each shot; leave it alone. A full render takes about six minutes.

- Recapture some shots only: `node tools/capture_social_video.mjs 05 09b`
- Change captions or pacing without recapturing: `node tools/capture_social_video.mjs --compose` (each clip has a second of handle at each end)
- Only check the figures the captions state against the data: `node tools/capture_social_video.mjs --check`

When the next version ships: run it, look at the contact sheet and play the video. The script stops if the data no longer supports a figure; a moved button or a renamed id shows up as a failed shot.

## The cut without words

`medianville-features-no-text.mp4` is the same footage with the caption band cropped off (1080 × 810). It leaves out the opening card and ends before beat 14: the archive comparison and the closing cards make little sense without words. The app's own labels stay. `captions.srt`, `alt-text.txt` and the thumbnail describe the captioned video, not this one.

## The loops

`gifs/` holds nine short loops cut from the clips, page only, 720 px wide: dusk in Full scale, tapping a trip, the district tabs, following the household's drive, its car repair, the lens, beyond money, Copy for AI and the step-down. They're for the README, a portfolio page or replies under a post.

## What it's for

Full scale leads: about half the running time. One household carries the middle of the video so each feature shows up because its day needs it. The household is a working family, not the hardest case in the data: the point is a median kind of day (school, a search for more work, a car repair they can't cover), with public services and unpaid work counted beside the purchases. An opening card says what it is, and four closing cards say why and what it took, in Jason's words.

## Shots

Every shot but the end card has one layout: a full-width navy band at the top and the page below it (1080 × 810), so a caption never covers the page's own text. On the band, left-aligned at the 10% margin, a small uppercase section label holds for the whole shot (Full scale, One household, Systems lens…) and the caption sits under it in the system sans, 44 px semibold, with no box behind it. The opening and closing cards use the same margin and type. Pages are scaled per shot (`dsf` in the script) so their text reads on a phone. Full scale shots run on High with the automatic step-down off, except `13-smooth`.

| Beat | Shot | Length | What happens | Captions |
|---|---|---|---|---|
| 0 | `00-open` | 5.5 s | Card | Medianville · Every transaction of a fake, representative American city of 100,000 people. · 3,701,221 records over 19 simulated days, from public research and data, made with Claude Fable 5.2. |
| 1 | `01-full-noon` | 6.2 s | Full scale, Downtown at noon from mid-height, pushing in | One simulated American city · About 100,000 people. None of them real. |
| 2 | `02a-dusk-full`, `02b-dusk-mini` | 9.8 s | The Inner suburbs at 20 minutes a second from 5:25 p.m. into the night; then the Miniature over the same hours | From afternoon into night · The same hours on the Miniature |
| 3 | `03-full-tap` | 6.4 s | Downtown traffic at 12:15; tap the nearest car or walker and its record opens | Every walker and car is a real trip · Tap one to see its record |
| 4 | `04-districts` | 7.4 s | From the Satellite city, the district tabs fly to the Outer suburbs, then Downtown | Six districts, from towers to farms |
| 5 | `05-household` | 8.2 s | Household H20525's sheet at phone width, at 12:40 p.m.: who they are, then its job applications and a school lunch | One household: a working family of four · Each record is a job they needed done |
| 6 | `06-drive` | 7.4 s | Full scale at dusk: the camera waits at home, then follows their drive to the store (it arrives 6:07 p.m.), then rises over the neighbourhood | At dusk, a drive to the store · Home is in the Inner suburbs |
| 7 | `07-failures` | 6.6 s | The sheet at 4:30 p.m., the car repair row outlined | 3:28 p.m. An $855 car repair · They can’t cover it, so it waits |
| 8 | `08-lens` | 7.6 s | Open in systems lens from the household; What hurt, then What helped | What shapes days like theirs: what hurt · and what helped |
| 9 | `09-beyond-money` | 6.0 s | The Activity chips switch off all but public services and unpaid work | Public services and unpaid work count too · More than one record in four |
| 10 | `10-map` | 5.2 s | The map button opens the printed sheet; zoom and pan | The same city, as a printed map |
| 11 | `11-explorer` | 7.6 s | The data explorer: tick Didn't work, the CSV button, Group by | 212,795 records, explorable · Filter, group, download as CSV |
| 12 | `12a-agents`, `12b-copy` | 6.5 s | llms.txt, then Copy for AI on the car repair record | Readable by people and AI agents |
| 13 | `13-smooth` | 5.4 s | Chrome's CPU is slowed six times on purpose; Full scale steps down from High and says so | On a slower computer, it steps down to stay smooth |
| 14 | `14a-night-map`, `14b-chosen` | 6.6 s | The first viewer (the night map), then the Miniature | Claude’s first view. · The one I chose. |
| 15 | `15a-why`, `15b-how`, `15c-impact`, `15d-end` | 26 s | Four cards, in Jason's words | Medianville is fake, but built on real, public data and research. · A starting point for asking real people better questions about the financial products we create. / The newest tools can bring quantitative data to life. · Even in regulated industries, where writing publicly about sensitive data is often impractical. / Environmental and societal impact · Building with AI has real costs. Medianville tries to count them. · 34 kWh energy · 13 kg CO₂ · 17 L water · Estimated where measured, logged session by session in the README. · It also credits the people who labeled the data these models learned from, whose hours and pay labs don’t publish. / It’s SimCity™, for thoughtful consumer fintech. · Feel free to let me know what you think! · medianville.jasonjames.works · Designed by Jason James · built with Claude |

Shots crossfade over 0.25 s and captions fade over 0.3 s. There are no other effects. Exact times for a render are in `social/out/timeline.json` and `captions.srt`.

## Figures in the captions

The script checks each of these before it renders.

| Caption | Source |
|---|---|
| About 100,000 people | `persons.csv` has 99,743 rows; the About page says "about 100,000 people" |
| None of them real | The About page's chip: "Simulated city · no real people" |
| A working family of four, Inner suburbs | `households.csv`, H20525: `married_kids`, size 4, `alice` (above the poverty line, below what the area costs), D2, income all wages |
| Job applications, school lunch | `records.csv`, H20525: R0080828 (9:41 a.m., job applications online), R0095711 and R0115569 (school lunches) |
| At dusk, a drive to the store | R0169163 (big box store, by car, arriving 6:07 p.m.) |
| 3:28 p.m. an $855 car repair they can't cover | R0141833 (car repair, $855.10, abandoned, `insufficient_funds`) |
| 212,795 records | `data/runs/manifest.json` and `records.csv` |
| About 34 kWh, 13 kg CO₂ and 17 L, where measured | The README's "Total (countable)" row, rounded (34.380 kWh, 13.271 kg CO₂, 17.190 L); sessions marked "not measured" aren't in it. The labeler note is the README's "The people who labeled the data" |
| 3,701,221 records over 19 simulated days | The sum of `records` over the manifest's 19 v2 days (the March month download, from an earlier simulator, is not counted) |
| More than one record in four | 62,705 public service and unpaid records of 212,795 (29.5%) |

## Drawn for the camera only

The cursor and click ring; outlines on the household rows; larger type on `llms.txt`; and a stand-in clipboard, so Copy for AI shows its confirmation without overwriting yours. In `13-smooth` Chrome's CPU is slowed (`SLOW=6` by default; raise it if the step-down doesn't come within 20 seconds), so the step-down is the site's real one on a deliberately slow machine. Nothing on the site changes.
