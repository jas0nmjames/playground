# Evidence

The real-world research read beside Medianville. Nothing here goes into a record: real evidence enters the simulation only as numbers, and no real person's words or record appear in Medianville.

| File | What it is |
|---|---|
| [`report.md`](report.md) | The human-evidence report (first pass, November 17, 2026): the first day scored against 69 real sources, what it was missing (which became v2's new jobs), ten frictions with real voices, project leads and field-visit prompts. Kept as written. |
| [`research-pass-e.md`](research-pass-e.md) | Research pass E (December 14, 2026): what absorbs the frictions and how often things go right. Help between households, success rates, the circumstances that helped, and refreshed sources. Kept as written. Its rows are S70–S143 in `sources.csv` and E090–E164 in `evidence.csv`. |
| Dec 16 addition | Housing vouchers, Pelham's own "what helped" entry (decision 4.10): S144–S146 and E165–E167, read through search summaries and an abstract, graded B. |
| Dec 16 data gaps | The plan's "close now" gaps F-1, F-3, F-5a and F-5e ([plan](../reference/medianville-equity-audit-and-data-gaps-plan.md), section 3): S147–S151 and E168–E171. The NCHS reports and the CFPB complaint were read in full; the Philadelphia Fed series and IQVIA's summary through search summaries (their sites were not reachable), graded B. |
| [`research-pass-e-follow-ups.md`](research-pass-e-follow-ups.md) | Pass E follow-ups (December 23, 2026): CEV 2025 and College Board figures read at the source; AEI, Manhattan Institute and Mercatus added; volunteering and neighbor help by household type (CEV 2025 microdata); kinds of organization (CEV 2017); OEWS task wages from the May 2025 BLS release. Rows S152–S161 and E172–E184. |
| [`research-v9-trust-gaps.md`](research-v9-trust-gaps.md) | v9 evidence (December 24, 2026): the [v9 brief](../reference/medianville-v9-crime-fraud-trust-brief.md)'s section 4 gaps (a rate for shorted pay with its critics, how often protection works, theft insurance claims, views on policing, and the rest) and its cited sources checked, with four corrections. Research only; nothing for v9 built. Rows S162–S199 and E185–E233. |
| [`sources.csv`](sources.csv) | The 199 sources: title, publisher, year, URL, method, sample, population, geography and lens (nonpartisan, government, advocacy, industry, center, right). |
| [`evidence.csv`](evidence.csv) | The 220 findings, each tied to a source and to Medianville by job category, friction tags, household type and district type, with how it relates to the simulation and a strength grade (A to D). Their `E` ids are the `evidence_ids` in `../systems-lens/blocks.json`. |
| [`quotes.csv`](quotes.csv) | 25 short quotes (under 15 words, one per source), each with its speaker as the source described them and a "When…, I want…, so I can…" restatement in Medianville's form. |
| [`evals/`](evals/README.md) | Four checks of the finished city (December 28, 2026), with their marks, results and misses. |
| [`research-prompt.md`](research-prompt.md) | The prompt that produced the files above. |

`evidence.csv` now uses two new values from pass E:

- `relation_to_sim` **`counterpart`**: a success rate or absorbing mechanism set beside a friction.
- lens tag **`community`**: help between households.

`community` is not in `sim/tests/test_checks.py` yet; it waits until the simulator writes help records.

Dec 16 additions (equity audit step I1, [reference/medianville-equity-audit.md](../reference/medianville-equity-audit.md)):

- lens tags **`race_ethnicity`**, **`gender`** and **`immigration`** (the last covers nativity, citizenship, limited English proficiency and guest-worker status), on evidence files only; none is on a record. `sim/tests/test_checks.py` allows them in `evidence.csv` only (`EVIDENCE_ONLY_TAGS`); records are still checked against the record vocabulary. Set on 11, 4 and 4 findings where the finding itself speaks to the group.
- `evidence.csv` column **`who_described_missing`**: who the finding describes, which group splits it states, and who the source misses. Derived from the recorded fields and the audit in [`../sources/bias_audit.csv`](../sources/bias_audit.csv); sources were not re-read.
- `quotes.csv` columns **`speaker_race_ethnicity`** and **`speaker_gender`**: filled only where the source states it, never from a name. All 25 say "not stated in the record" until the articles are reread.

Equity audit I2 (Dec 16): [`group_targets.csv`](group_targets.csv) holds the group targets (race, sex and income cuts from the FDIC survey, SHED, Census and the SCF), marked `gap` because the run is expected to miss them until v3; [`equity-audit/`](equity-audit/) holds the disparity tables and the targets beside the run, made by [`../tools/equity_audit.py`](../tools/equity_audit.py).

Not built yet: `evidence_links.csv`, which will join findings to records ([data update plan](../story/03-grounding-in-evidence/medianville-data-update-plan.md), section 2).

The other research:

- **Calibration anchors** for the first run: the [run record](../story/01-one-day/medianville-2027-03-03-run-record.md) and the white paper, [Seeing the Margins](../story/00-the-idea/seeing-the-margins.md).
- **Downloaded datasets** that set v2's rates: [`../sources/manifest.csv`](../sources/manifest.csv) (52 rows: 42 fetched, 10 listed for later versions), with the derived tables in `../sources/derived/` and the targets in `../sim/evidence_targets.csv`.
- **District history** behind the systems lens: each circumstance's `source_note` in `../systems-lens/blocks.json`, checked as recorded in the [design record](../story/04-the-refined-city/medianville-systems-lens.md).
