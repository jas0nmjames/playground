# What helped, in the systems lens: wireframe lab

**Outcome (Dec 16, 2026):** Jason picked **B, the switch**, with the content in `systems-lens/blocks.json`, not a separate file (decision 4.10). The pairings were approved, and Pelham got its own entry (housing vouchers). The lens build supersedes this lab's `helped.json`, which is kept as the wireframes' data.

Plan step 1.4, "lens 'what helped' display". Wireframes first (decision 5.6): grey boxes, labels and taps between states. No layer colours (those wait on #121) and no change to the lens itself or to `systems-lens/blocks.json`.

Open locally: `python3 -m http.server` from `mapping-synthetic-transactions/`, then `/labs/lens-what-helped/`. Hashes: `#a-larkin`, `#b-dunmore-helped`, `#c-crossroads`, and `-sel-<id>` to open a sheet (for example `#a-larkin-sel-L1`).

## Content
`helped.json` is a lab copy of research pass E section 4 (the enabling-contexts list): 11 entries, each with what it did, who was left out, a "Contested" note where pass E marks one, and evidence ids with grades. Three are shared by every block (deposit insurance, Social Security, Medicare and Medicaid); the rest belong to one block. Pelham has no entry of its own in pass E, so it shows only the shared three.

`eases` sets each entry beside circumstances already in `blocks.json` (for example the CRA beside Larkin's 1938 grading and its closed bank branches). These pairings are my proposals, not findings from pass E.

## The three options
- **A · Beside.** Helps sit on their own layer as dashed tags beside the frictions. The rail gets a "What helped" list under Layers (block entries, then "Across Medianville"). A friction's sheet gains "Set beside it: what helped", and an empty row says "Nothing found yet", so a gap reads as a gap.
- **B · Switch.** A three-way switch over the stack: What hurt (the lens as now), What helped (frictions grey out, helps take their places), Both.
- **C · Ledger.** The stack gives way to a two-column ledger, one row per layer: what hurt, what helped. Tapping either side outlines what it's set beside. Reads best on a phone, but loses the exploded stack.

Every option uses the same sheet for a help: layer and year, what it did, **who was left out** (always shown, never folded away), Contested where it applies, and what it is set beside. Figures are national, from pass E, and the sheet says so.

## Rules kept
- History stays in the lens. Nothing here is drawn or labelled on the land in the Miniature, Map or Full scale.
- Hours-first and reciprocity framing apply to help records (U5); this display is about programs and places, not people helping people. The Today row says help records arrive with U5.

## Questions for Jason
1. A, B or C?
2. Where the content lives when it's built: a `helped` list added to each block in `blocks.json`, or a separate `systems-lens/helped.json` the lens reads beside it?
3. Are the "set beside" pairings right? They're editorial.
4. Pelham has only the shared three. Leave it, or research one for Downtown (for example public housing or the shelter's funding)?

Model / effort / fan-out: Opus 5.5 / high / none
