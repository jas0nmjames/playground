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

`medianville-features-no-text.mp4` is the same footage with the caption band cropped off (1080 × 810, about 85 s). It ends after beat 13: the archive comparison and the end card make little sense without words. The app's own labels stay. `captions.srt`, `alt-text.txt` and the thumbnail describe the captioned video, not this one.

## Shots

Every shot but the end card has one layout: the caption in a dark band at the top, the page below it (1080 × 810), so a caption never covers the page's own text. Pages are scaled per shot (`dsf` in the script) so their text reads on a phone.

| Beat | Shot | At | Length | What happens | Captions |
|---|---|---|---|---|---|
| 1 | `01-miniature` | 0:00 | 8.6 s | The Miniature at noon, playing, turning slowly | One simulated day in an American city · About 100,000 people. No real people. · Built from public research. |
| 2 | `02-household` | 0:08 | 8.4 s | Household H22924's sheet at phone width; pans from who they are to the day's rows | One household: lives alone, in poverty · 11:23 a.m. Card declined for gas. Pays cash. · 6:05 p.m. Gives up on groceries. |
| 3 | `03-lens` | 0:16 | 6.6 s | Open in systems lens from the household; three layers lift | What shaped this household's day · Six layers, from today to history |
| 4 | `04-flows` | 0:23 | 7.0 s | Name chips on stems and the grid, tilt-shift on; Flows, Money | Named places on a lettered grid · Money moving between districts |
| 5 | `05-mover` | 0:29 | 6.0 s | Tap a moving car or walker; its record opens | Every walker and car is a real trip · Tap one to see why |
| 6 | `06-beyond-money` | 0:35 | 6.0 s | The Activity chips switch off all but public services and unpaid work | Public services and unpaid work too · More than one record in four |
| 7 | `07-playback` | 0:41 | 6.0 s | 5 then 20 minutes a second; drag the timeline into the night | 202,402 records in one day · Speed it up, or scrub to night |
| 8 | `08-map` | 0:46 | 5.4 s | The map button opens the printed sheet; zoom and pan | Same city, as a printed map |
| 9 | `09a-full-scale`, `09a2-street` | 0:52 | 6.4 s | Full scale on High: down from above the Satellite city to its homes, then a shop street in the outer suburbs | Full scale: every household in its own home · Storefronts, street lamps, parked cars |
| 10 | `09b-find` | 0:58 | 7.8 s | Search a street, fly there, tap the Penny Pine Dollar where the household gave up | Search a street, tap a building · Its day, failures and why |
| 11 | `10-day` | 1:05 | 5.7 s | The day menu; the winter storm day loads | Swap in another day of 2027 · Winter storm, heat wave, paydays |
| 12 | `11-explorer` | 1:11 | 8.0 s | The data explorer: tick Didn't work, the CSV button, Group by | Every record, explorable · Filter, group, download as CSV |
| 13 | `12a-agents`, `12b-copy` | 1:18 | 6.5 s | llms.txt, then Copy for AI on a record | Readable by people and AI agents |
| 14 | `13a-night-map`, `13b-chosen` | 1:24 | 6.6 s | The first viewer (the night map), then the Miniature | Claude's first view. · The one I chose. |
| 15 | `14-end` | 1:31 | 3.5 s | Static, dark | medianville.jasonjames.works · Designed by Jason James · built with Claude |

Shots crossfade over 0.25 s and captions fade over 0.3 s. There are no other effects. Exact times for a render are in `social/out/timeline.json` and `captions.srt`.

## Figures in the captions

The script checks each of these before it renders.

| Caption | Source |
|---|---|
| About 100,000 people | `persons.csv` has 99,743 rows; the About page says "about 100,000 people" |
| No real people | The About page's chip: "Simulated city · no real people" |
| 11:23 a.m. declined for gas, pays cash; 6:05 p.m. gives up on groceries | `records.csv`, household H22924: R0093156 (debit, declined), R0093554 (11:25, cash), R0160776 (18:05, abandoned) |
| Lives alone, in poverty | `households.csv`, H22924: `alone`, `poverty` |
| 202,402 records in one day | `data/runs/manifest.json`, `records.csv` and the viewer's header |
| More than one record in four | 40,071 public service and 13,234 unpaid records of 202,402 (26.3%) |
| Six layers | `docs/features.md`: today, economic, political, built and natural, social and cultural, historical |
| Another day of 2027: winter storm, heat wave, paydays | The manifest's 19 v2 days are all in 2027, with `storm`, `heat` and `friday` among their classes |

## Drawn for the camera only

The cursor and click ring; outlines on the household rows; the day menu (Chrome can't capture a native `<select>` menu); larger type on `llms.txt`; and a stand-in clipboard, so Copy for AI shows its confirmation without overwriting yours. Nothing on the site changes.
