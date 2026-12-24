---
published: 2026-04-22
updated: 2026-12-24
status: active
issue: 110
---

# Small as Voyager

A website that fits in a Voyager spacecraft's 69,632 bytes of computer memory: a tour of the planets, live flight paths, a playable record, a radio and a portfolio, in one hand-written HTML file.

## The idea

Build the richest site that would fit in Voyager's memory. Each spacecraft has three kinds of computer and two of each:

| Computer | Memory, each | Bytes for the pair |
|---|---|---|
| Command (CCS) | 4,096 words of 18 bits | 18,432 |
| Attitude (AACS) | 4,096 words of 18 bits | 18,432 |
| Flight data (FDS) | 8,192 words of 16 bits | 32,768 |
| **Total** | | **69,632** |

The budget covers `index.html` as served, uncompressed, comments and all. There are no images, fonts, libraries or build step. The one thing outside it is the Plausible analytics script, which the page says too. (`thumbnail.webp` is only for the directory and link previews.)

## Running it

No build step. Serve the folder and open it:

```bash
python3 -m http.server 5176 --directory small-as-voyager
```

`.claude/launch.json` starts the same server for the Claude desktop app's browser pane.

Check the size before committing; it has to stay under 69,632:

```bash
wc -c small-as-voyager/index.html
```

## How it works

- **Flight map**: the planets come from JPL's approximate orbital elements. The spacecraft start each leg from a stored position and velocity, and the page integrates the Sun's gravity from there. Those starting points were solved from the encounter dates. The last legs are fitted to Voyager 1 being one light-day from Earth on November 18, 2026, and to a published distance for Voyager 2 in December 2026. As a check, the model puts the heliopause crossings at 121.6 and 119.0 AU, matching the published figures. Distances are approximate, even though the counter shows single kilometers.
- **Tour**: one WebGL shader draws every planet, moon and ring from noise and math. Without WebGL, the words remain.
- **Record**: each sound is a function from time to a sample. Pictures really are turned into audio samples and decoded back from them.
- **Radio**: answers are matched by keyword. A message to Voyager 1 is kept in `localStorage` and answered after the real round-trip light time, about two days. Nothing is transmitted.
- **Memory**: the page fetches its own source and shows it as 136 squares of 512 bytes. `@@Name` comments in the source mark which section the bytes that follow belong to.
- **Headings** are drawn from a small pen-stroke alphabet, A to Z only, so a heading can't use digits or punctuation.

## Claude

The page was drafted with Claude Code in April 2026 and left as an untracked file inside a stray worktree. That session's transcript is gone, so its usage can't be counted. In November 2026, [Claude](https://claude.ai) (claude-opus-5-5) found the draft, removed the stray worktree, made the draft this project, moved two drawing labels that overlapped the dish and the RTG boom, corrected the size in the caption (it said ~5 KB and 1/14th), checked the page in a browser at desktop and phone widths, and wrote its first README. In December 2026, Claude rebuilt it from a 5.5 KB page into the version described here, keeping the portfolio text.

| Created | Tool | Model | Estimated energy consumption[^claude] | Estimated carbon emissions | Estimated water usage |
|---|---|---|---|---|---|
| April 2026 | Claude Code | (unknown) | not measurable from here | — | — |
| November 20, 2026 | Claude Code | claude-opus-5-5 | 0.594 kWh | 0.229 kg CO₂ | 0.297 L |
| December 24, 2026 | Claude Code | (not recorded) | 0.180 kWh | 0.069 kg CO₂ | 0.090 L |

[^claude]: assuming 18 Wh per model API request; does not include estimate for foundation model training. The November row counts the 33 API requests in that session's local transcript, including the commit and the merge into `development`. The December row counts about 10 requests, up to the commit.
