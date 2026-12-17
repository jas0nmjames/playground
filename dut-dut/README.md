---
published: 2026-07-20
updated: 2026-12-03
tags: generative
url: https://dutdut.jasonjames.works/
summary: Write, hear and learn from drumline cadences: paint hits onto a grid, read them as notation, play them on a synthesized drumline and export MIDI, audio or a score.
pinned: 2
status: done
issue: 111
---

# dut dut

[![Netlify Status](https://api.netlify.com/api/v1/badges/d7f2b1fe-d2ac-4c9d-852f-ca4ed86447a8/deploy-status)](https://app.netlify.com/projects/dutdut/deploys)

dut dut is a web app for writing, hearing and learning from drumline cadences, no notation skills needed. You paint hits onto a grid, one row per drum (a cymbal, a snare, six tenors, five basses), and the app draws the same pattern as percussion staff notation, plays it on a synthesized drumline and explains what you wrote.

**[Open dut dut](https://dutdut.jasonjames.works/)** · Runs in your browser, nothing to install

[Watch a 20-second tour](preview.mp4) (no sound): painting accents and flams, playing along with the score, pinning an insight, the Cadence tab, cycling a beat to triplets, the Preview page and Settings.

![dut dut's Editor on the Intro section while it plays: the Blocks grid on the left with hits painted for each drum, the Score in the middle with a blue playhead crossing the staff, and the Insights panel on the right listing cards such as "Flams thicken the attack" and "Backbeat accents".](assets/screenshots/02-editor-playing-with-insights.png)

## Start from a blank section

A project opens with three sections, Intro (2 measures), Verse (4) and Break (4), at 120 BPM in 4/4. Pick a tool (Hit, Accent, Flam, Diddle, Roll z or Erase) and click or drag across the grid. Each column is one slice of a beat, and clicking a beat number in the ruler cycles it from sixteenths to triplets to eighths. Press Space to pick a drum to tap along on. An empty section gets a "blank slate" card in Insights instead of an error.

![The Editor on an empty Intro section: every row of the Blocks grid is blank, the Score shows four empty staves in 4/4, and the Insights panel shows two cards, "The canvas: 4/4 time" and "A blank slate".](assets/screenshots/01-editor-blank-section.png)

[Try it →](https://dutdut.jasonjames.works/)

## Hear it and read it

Press Play and a blue playhead crosses the Score. The Preview tab shows the same score on a clean page with a large Stop button, for reading along.

![The Preview tab on the Intro section: the Score alone on a white page under a large blue Stop button, with cymbal, snare, tenor and bass staves and a blue playhead near the end of measure 2.](assets/screenshots/05-preview-score.png)

Notation covers hits, accents (>), flams (a small grace note), diddles (two strokes in one slot), buzz rolls (z) and tuplets. The same layout code draws the on-screen SVG and the exported score image.

## Insights

The Insights panel analyzes what you've written and explains it in plain words, with no account and no AI. The Learn button opens it. Hover a card to light up the matching hits on the score; click to pin it.

![Insights with the "Flams thicken the attack" card pinned in red. The matching flam is shaded red in the snare row of the Blocks grid and in the snare staff of the Score, where the playhead is also visible.](assets/screenshots/03-insight-pinned-flam.png)

The Section tab covers the section you're editing; the Cadence tab lists every section under Overall, Intro, Verse and Break headings. Each card links out to learn the concept, such as Flam, Diddle, Backbeat or the PAS 40 rudiments.

![Insights on the Cadence tab with the "Diddles double up" card highlighted in gold. Every diddle is shaded gold in the snare and bass rows of the grid and on the snare and bass staves of the Score.](assets/screenshots/04-cadence-insights-diddle.png)

[Try it →](https://dutdut.jasonjames.works/)

## Explain this pattern elsewhere

At the bottom of the Insights panel, "Explain this pattern elsewhere" builds a self-describing context document (notation legend, the pattern, per-voice subdivisions, live-take timing and what the built-in analyzer already found) and hands it to whichever assistant you already use.

**Why a handoff instead of a built-in AI button.** A Claude Pro/Max or ChatGPT Plus subscription can't be called from code; only separately-metered API credits can, and most people using this will never have an API key. Sending the text into the chat UI where you're already signed in is the only route that reaches the subscription you already pay for. It also means the app never calls an AI itself and makes no network requests of its own; nothing leaves your browser until you choose to send it. (The page does still load its two fonts from Google Fonts. Self-hosting them would make that guarantee absolute.)

Three tiers, because the one-click path is the least reliable: **copy** works with anything including a local model, **deep links** prefill Claude / ChatGPT / Gemini when the payload fits in a URL (their `?q=` parameters are undocumented and can break, so anything too long copies and opens an empty chat rather than silently truncating), and **download .md** suits Projects, NotebookLM, or emailing a band director.

Guardrails, not gates: you preview the exact text before it moves, and a first-run notice explains what's shared, that the cost falls on the assistant's free tier or your own account rather than the app's, and that assistants set their own minimum ages (claude.ai is 18+, most others 13+ or parental consent). Nothing is blocked; you decide.

Verified in the wild: ChatGPT's prefill works from a plain `localhost` page, and answers without requiring an account. Claude and Gemini prefills are not yet confirmed (TODO); if a parameter changes, that destination degrades to an empty chat with the text already on your clipboard.

## Settings, play-along and sections

The gear button opens Settings: tempo and a metronome click, a Desktop/Mobile preview, mutes for the four drum groups, swing, and the section list (add, resize in measures, delete).

![The Settings drawer over the Editor: Playback (120 BPM, metronome off, Desktop or Mobile preview), Play along (Exact or Auto-rhythm timing), Subdivisions, Feel (swing at 0%), Mute buttons for Cymbal, Snare, Tenors and Basses, the Intro, Verse and Break sections, and Save file and Load file buttons.](assets/screenshots/06-settings-drawer.png)

**Play along.** Hit Play, click a drum name in the grid, then tap Space in time. Exact keeps the moment you played; Auto-rhythm pulls each tap to the nearest subdivision. Taps use the current tool, so the accent tool taps accents.

**Per-part subdivisions.** The beat ruler sets every part at once. Turning on the per-part row (+) lets the snares play triplets while the basses stay in sixteenths on the same beat.

**Save and load.** Work autosaves in this browser as you edit. Save file downloads a project `.json` and Load file reads one back.

## Examples you can open

Two files exported from the app, both from the same three-section project (Intro, Verse and Break at 120 BPM, with only Intro painted):

- [`dut-dut.wav`](assets/examples/dut-dut.wav): the audio export, mono, 44.1 kHz, 16-bit, about 20.7 seconds (every section in order, rendered offline). GitHub doesn't play it in the page, so use the Download button on the file's page, or open the raw link in a new tab.
- [`dut-dut-project.json`](assets/examples/dut-dut-project.json): the project file from Save file. Load it with Load file in Settings.

The JSON's top-level fields, as written by `_serializeProject()` in `src/App.jsx` and repaired on load by `normalizeProject()` in `src/constants.js`:

| Field | What it holds |
|---|---|
| `v`, `app` | File version (`3`) and the app name (`"dut-dut"`) |
| `tempo` | Beats per minute, kept between 40 and 240 on load |
| `swing` | 0 to 100; applies to straight (even) beats only |
| `sections` | One `{ id, name, measures }` per section; measures run 1 to 16, four beats each |
| `beatSubs` | Per section, one number per beat: 2 (eighths), 3 (triplets) or 4 (sixteenths), the beat ruler |
| `groupSubs` | Per section, an array per drum group (`cymbal`, `snare`, `tenor`, `bass`) that overrides the ruler for that beat; `0` means follow the ruler |
| `notes` | Per section, per row (`cymbal`, `snare`, `tenor1` to `tenor6`, `bass1` to `bass5`), per beat, one value per slice: 0 empty, 1 hit, 2 accent, 3 flam, 4 diddle, 5 roll |
| `live` | The same shape as `notes`; marks how each play-along tap was placed (0 painted; the code comment in `src/constants.js` gives 1 snapped to the grid and 2 or more free timing) |
| `activeSectionId` | The section that was open when the file was saved |

The file keeps the tempo, swing, sections and notes. Mutes, the metronome and the Desktop/Mobile preview aren't in it.

## Export

Settings has three export buttons: **MIDI file** (`dut-dut.mid`, note numbers from the General MIDI percussion map), **Audio file** (`dut-dut.wav`, rendered offline) and **Score image** (`dut-dut-score.png`). TODO: add an example `.mid` and a score `.png` next to the `.wav` and `.json`.

## Why I made this

Hi there! *It's all Jason typing in this section.*

I've loved sharing the experience of mass consumer music creation software like [GarageBand](https://www.apple.com/mac/garageband/) with my kids, but it didn't have a great path into drumline music specifically.

The more advanced music making applications seem more oriented towards scoring (writing music notation) and lose the common person accessibility of a drum machine or beat maker.

What I love about this project is you can approach creating drumline cadences or 'beats' like a drum machine and not only get music notation as output, but be educated **in plain language** about that music notation output.

THIS is an application of [LLMs](https://www.ibm.com/think/topics/large-language-models) that enable a user experience that was not possible before.

### Oakton High School & The University of Virginia

My formative experiences in high school and college marching band drumline set the bar high for collaborative and organized creative endeavor:


<img width="604" height="365" alt="uva-drumline-2" src="https://github.com/user-attachments/assets/241848ef-58d0-4497-9857-cd31d0047f8f" />

UVa Drumline, 2006


<img width="604" height="453" alt="uva-drumline-1" src="https://github.com/user-attachments/assets/596c1209-76c7-4779-8d9b-ee2f4361356d" />

In the stands


<img width="1024" height="768" alt="UVa_Marching_Band_V_Scott_Stadium_2007" src="https://github.com/user-attachments/assets/f45f9469-0d48-416f-b34b-5f101f3c5dbc" />

I'm on this field (look for the biggest bass drum)

Credit: <a href="https://commons.wikimedia.org/wiki/File:UVa_Marching_Band_V_Scott_Stadium_2007.jpg">Terren</a>, <a href="https://creativecommons.org/licenses/by/2.0">CC BY 2.0</a>, via Wikimedia Commons

## How it was made

React 19 and Vite; one class component owns all state and everything else is presentational or pure. The design was made in Claude Design and ported to a React app with Claude Code ([Claude](#claude) has the passes). Audio, export and insights code load on demand, so the first page load doesn't include them.

## What's real and what isn't

- **Real:** the sounds are synthesized in your browser with the Web Audio API (oscillators and filtered noise), not recordings of a drumline. Everything in Insights is rule-based analysis of your own grid, not AI output.
- **Optional:** when the page runs somewhere that provides `window.claude.complete` (the code checks for it in `src/App.jsx`), Insights can show Claude's reply inline. TODO: confirm where that appears; it didn't show in the screenshots.

Known limits:
- The page loads two fonts from Google Fonts, so it isn't fully offline.
- Claude and Gemini deep-link prefills aren't confirmed (see above).
- TODO: `normalizeProject` only keeps `live` values below 3, while the comment in `src/constants.js` describes free timing as a fractional offset (2 or more); check which is intended.
- TODO: the Insights engine's rule list (rudiments, syncopation, hemiolas, call-and-response and more) is taken from the earlier README and the cards in the screenshots; it hasn't been re-verified rule by rule.

## What's next

TODO: no roadmap exists in the repo.

## Running it locally

```bash
cd dut-dut
npm install
npm run dev     # opens http://localhost:5174
```

To ship it:

```bash
npm run build   # outputs a self-contained dist/ with relative paths
```

It's live at https://dutdut.jasonjames.works: the Netlify project `dutdut` builds from `main` with base directory `dut-dut/`, runs `npm run build` and publishes `dist/`, as [netlify.toml](netlify.toml) says. `base: './'` in [vite.config.js](vite.config.js) keeps asset paths relative, so `dist/` also works from `/` on any static host, a subfolder or `file://`. The README's images and example exports are in `assets/` and aren't loaded by the app.

## What's in this folder

| Path | What it is |
|---|---|
| `src/App.jsx` | All state and actions (sections, notes, painting, transport, save/load/export), mirroring the Claude Design source almost line-for-line |
| `src/components/BlocksPanel.jsx` | The editable step grid: tool buttons, subdivision ruler (16th → triplet → 8th per beat), drag-to-paint cells |
| `src/components/StaffPanel.jsx` | Percussion staff notation as SVG, with playhead |
| `src/components/SettingsDrawer.jsx` | Tempo, metronome, swing, mutes, section management, project save/load, exports, about |
| `src/components/InsightsPanel.jsx` | The Insights cards (sidebar or bottom-strip layout), scope toggle, and the floating tooltip for score highlight bands |
| `src/components/ExplainModal.jsx`, `src/handoff.js` | "Explain this pattern elsewhere": builds the context document and hands it to the assistant you choose |
| `src/insights-engine.js` | Rule-based analysis (`analyzeProject`) producing cards with score-highlight targets and links, plus the context envelope (`buildCadenceContext`, `renderContextMarkdown`) |
| `src/staff.js` | Staff geometry (noteheads, stems, beams, flags, tuplets, accents, grace notes, buzz z's), shared by the on-screen SVG and the PNG export |
| `src/audio-engine.js` | Synthesized drum voices and a variable-duration lookahead scheduler, so beats can mix 16th, triplet and 8th subdivisions in one loop |
| `src/export-utils.js`, `src/download.js` | MIDI writer, offline WAV renderer, score-PNG renderer; `downloadBlob` lives in its own file so the eager bundle stays small |
| `src/constants.js` | Instrument and tool definitions, project validation (`normalizeProject`) |
| `assets/screenshots/` | The six screenshots in this README, taken 2026-12-03 |
| `assets/examples/` | The example `.wav` and `.json` exports (see [Examples you can open](#examples-you-can-open)) |
| `assets/process/` | Screenshots and screen recordings of the build sessions in July 2026 (not used in this README; TODO: caption them) |
| `assets/references/` | Local-only reference material, git-ignored (see [Attribution](#attribution-licenses--copyright)) |
| `thumbnail.webp`, `netlify.toml`, `vite.config.js` | The playground card's thumbnail, the Netlify config, the Vite config |

Anything shared with an eagerly-loaded module has to stay dependency-free or it drags the lazy chunks back into the main bundle, which is why `downloadBlob` has its own file and `ExplainModal` receives `LEVELS` as a prop instead of importing it.

## Attribution, licenses & copyright

Things to know about what this project contains and depends on:

- **This repo's license**: the playground repo is licensed [MPL-2.0](../LICENSE); this project inherits that unless you decide otherwise.
- **React & ReactDOM** (MIT, © Meta Platforms) and **Vite / @vitejs/plugin-react** (MIT) — permissive; the production bundle includes React, and bundlers preserve the required license notices. Nothing further to do.
- **Fonts**: [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) (© Braille Institute of America) and [IBM Plex Mono](https://github.com/IBM/plex) (© IBM) — both SIL Open Font License 1.1, loaded at runtime from Google Fonts, not bundled. If you ever self-host them, keep their OFL license files alongside. Privacy note: loading from Google Fonts sends visitor IPs to Google — a GDPR consideration if EU traffic matters to you; self-hosting avoids it. The staff/score rendering also names **Georgia** in font stacks — it's a system font that is referenced, not distributed, which is fine.
- **Audio scheduling pattern**: the lookahead scheduler follows Chris Wilson's ["A Tale of Two Clocks"](https://web.dev/articles/audio-scheduling) approach — a well-known public technique; attribution here is a courtesy, not a legal requirement.
- **MIDI mapping**: note numbers follow the General MIDI percussion map — an open spec, no license concerns.
- **Music notation conventions** (staff lines, flam/diddle/buzz symbols, tuplet marks) are not copyrightable — no concerns there.
- **Reference material caution**: the Claude Design project this app was built from contains an uploaded PDF (`2016 Part 1.pdf`) that appears to be real drumline sheet music. It is not in this repo — keep it that way unless you hold the rights to redistribute it. Cadences you *transcribe* from copyrighted arrangements and export/publish from this app could also raise rights questions; your own original patterns are yours.
- **AI authorship**: the design and code were generated with Claude (see below). Under Anthropic's terms, the outputs belong to you. One nuance worth knowing: purely AI-generated material may not qualify for copyright protection in some jurisdictions (per current US Copyright Office guidance, human authorship is required), which can matter if you ever want to enforce a license on this code.

## Claude

Built with Claude across four passes, all in July 2026:

1. **Scaffold** (July 20, claude-sonnet-5) — initial Vite + vanilla-JS project with a canvas step grid and Web Audio playback.
2. **Design import** (July 20, claude-sonnet-5) — full app implemented from the Claude Design project `Drumline App v2.dc.html`, ported to vanilla JS with a hand-rolled DOM layer.
3. **React rewrite from updated design** (July 20–21, claude-fable-5) — the design gained project save/load, localStorage autosave, and MIDI/WAV/PNG export; the app was reimplemented in React 19 (the design source is written as a React-style class component, so the port is nearly line-for-line) and the vanilla DOM layer, its focus-preservation workaround, and a drawer-transform workaround were all deleted. Design artifacts (`app` logic, `audio-engine.js`, `export-utils.js`, staff-geometry algorithm) come from the [Claude Design project](https://claude.ai/design/p/71d60cb1-de19-4900-b73f-0eb03a2a3519); Jason designed and iterated the app there.
4. **Insights import** (July 21, claude-fable-5) — the design gained the Learn/Insights feature: `insights-engine.js` (rule-based music-theory analysis, ported verbatim), the Insights panel with hover-to-highlight and pinning, staff highlight bands with tooltips, the mobile Learn tab, a footer credit bar, and the About section in settings.

### Consumption

| Created | Tool | Model | Estimated energy consumption[^claude] | Estimated carbon emissions | Estimated water usage |
|---|---|---|---|---|---|
| July 20, 2026 | Claude Code | claude-sonnet-5 | 0.018 kWh | 0.007 kg CO₂ | 0.009 L |
| July 20, 2026 | Claude Code | claude-sonnet-5 | 0.756 kWh | 0.292 kg CO₂ | 0.378 L |
| July 20–21, 2026 | Claude Code | claude-fable-5 | 2.232 kWh | 0.861 kg CO₂ | 1.116 L |
| July 21, 2026 | Claude Code | claude-fable-5 | 0.864 kWh | 0.334 kg CO₂ | 0.432 L |
| July 2026 | Claude Design | (unknown) | not measurable from here | — | — |

[^claude]: assuming 18 Wh per model API request; does not include estimate for foundation model training. Rows use the request counts from the measured token usage below (1, 42, 124, and 48 requests respectively).

### Token usage

Measured from the local Claude Code session transcripts for this project (one session, 14 user prompts, 215 API requests, July 20–21 2026):

| Category | Tokens |
|---|---|
| Input (uncached) | 417 |
| Cache creation | 1,753,781 |
| Cache read | 50,417,174 |
| Output | 288,883 |
| **Total** | **≈ 52.5M** |

Almost all of it is cache *reads* — the conversation context re-read on each of the 215 requests — which is far cheaper (in both cost and energy) than uncached input. The count excludes the final README-writing requests of the last session.

**Claude Design usage is not measurable from this machine** — the claude.ai/design service doesn't expose per-project token counts. As a floor estimate: the five generated artifacts total ≈ 128 KB of code (≈ 36K output tokens) if each had been generated exactly once; with design iteration, realistic totals are plausibly 100K–600K output tokens plus a few million context-input tokens, depending on how many revisions were run. Your claude.ai account usage page (if your plan shows it) is the authoritative source.
