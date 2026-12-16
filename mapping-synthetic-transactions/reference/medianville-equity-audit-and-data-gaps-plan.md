# Medianville equity audit (group I) and data gaps (group F): plan

December 15, 2026. Plan step 2.3, the last two data-quality items before v3. **Plan only:** nothing in `sim/`, the records, `evidence/` or the tests changes here. Model / effort / fan-out: Opus 5.5, high, no subagents.

**What "group I" and "group F" mean here.** Both groups are defined in `medianville-future-phases.md`, a claude.ai project doc that is not in the repo (the same gap the task file notes for group D). This plan reads them from what the repo does say: the project plan names them "equity audit (group I)" and "data gaps (group F)", the coverage audit F2 is the environment, and the plan's "triple bottom line overlay (F1-F10, framing first)" puts planet and profit under F. So group F here is the gaps in what the data can measure, with the environment first. **Jason: check this reading against the claude.ai doc (decision G1).** Dec 16: the claude.ai handoff Jason uploaded lists `future-phases`, `community-help-and-blind-spots-plan` and `lens-future-layer-plan` (the triple bottom line) by name but doesn't include them; its impacts plan uses I1-I8 for a different set (the impacts of making Medianville), so "group I" is not those.

Sources read: research pass E section 6 ([evidence/research-pass-e.md](../evidence/research-pass-e.md)), the evidence report's section 6 ([evidence/report.md](../evidence/report.md)), the U1 and F2 audits ([medianville-coverage-audits.md](medianville-coverage-audits.md), [medianville-help-audit.md](medianville-help-audit.md)), the help jobs design's gaps ([medianville-help-jobs-design.md](medianville-help-jobs-design.md) section 9), the data update plan's section 9 and "What the downloads can't settle" ([medianville-data-update-plan.md](../story/03-grounding-in-evidence/medianville-data-update-plan.md)), [agents/about.md](../agents/about.md) "What Medianville can't see yet", and `sim/medianville_sim/population.py`.

---

## 1. Decisions for Jason

| # | Decision | Recommended | Why |
|---|---|---|---|
| G1 | Are groups I and F what this plan says they are? | Check against `medianville-future-phases.md`; if it differs, this plan is rewritten, not built | The groups' own text isn't in the repo |
| E1 | How race and ethnicity enter the model (section 2.2) | **Decided Dec 16 (Jason: "I'm just trying to approximate reality"):** said plainly now in About, the README and docs/features.md; in v3, A-grade structural gaps reach households through their inputs (banked status, savings, home ownership, vehicles), never through behaviour | Today race is a label with no effect. That hides gaps the FDIC measures (unbanked: 1.9% white, 10.6% Black, 9.5% Hispanic, 12.2% American Indian or Alaska Native households, 2023) and says nothing false, but it also says nothing true. v2's population is frozen (data plan decision 1; help jobs D8) |
| E2 | Where the findings go | **Decided Dec 16:** `reference/medianville-equity-audit.md`, plus one paragraph in About's "What's real and what isn't" | A finding about who bears the frictions belongs where readers check the model's limits; a full public page waits for v3 |
| E3 | Cells too small to report | **Decided Dec 16:** report every group on its own, and mark any under 200 households (or 50 events) on one day as a small sample | American Indian or Alaska Native households are 259 on the baseline day |
| F1 | Which data gaps to close before v3 (section 3.3) | **Decided Dec 16:** the six in "close now" (F-c, F-d, F-g, F-h, F-m, F-n); the rest stay named in About until v3 or the triple bottom line overlay | Each closes with a download or a read, not a new run |
| F2 | The environment fields (heat, flood, air) | **Decided Dec 16: named in About now** ("Costs to the planet"); not simulated yet: put flood zone and distance to the spur on blocks as plan data in v3, with the triple bottom line framing first | The run has no environment variable (F2 audit); inventing one would make the lens's claims look checked when they aren't |

---

## 2. Equity audit (group I)

### 2.1 The question

Does Medianville put frictions, fees, failures, help and public services on the households the evidence says carry them, and only there? The audit looks both ways:

1. **Gaps the evidence shows that the run flattens** (a group carries more in life than in the run).
2. **Gaps the run makes that the evidence doesn't support** (an artifact or a stereotype).

Following the data framing in the plan, each group also gets its counterpart: what goes right for it (pass E's success rates PE-13 to PE-27), so the audit is not a list of deficits.

### 2.2 What a first look at the baseline day shows

Counts from `data/runs/v2/medianville_2027-03-03.zip`, read in place; a household counts once if any of its records is `failed` or `abandoned`. These are first-look figures, not normalized for household size (bigger households make more attempts), and the audit redoes them properly (section 2.4).

- **Race and ethnicity has no effect anywhere.** `population.py` draws a household's race from its district's shares (`RACE_D`, line 100) and its latent income and assets (`H.z`, line 310) from the district alone, then never reads race again. So every racial gap in the run is a district-mix artifact, and within a district there is none:
  - households with a failed or abandoned record: 6.9% (Asian, multiracial) to 7.7% (Hispanic), 8.9% for the 259 American Indian or Alaska Native households;
  - unbanked households: 4.5% to 5.3% in every group, against the FDIC's 1.9% white and 9.5% to 12.2% for Hispanic, Black and American Indian households ([FDIC 2023](https://fdic.gov/household-survey/2023-fdic-national-survey-unbanked-and-underbanked-households-report)), a gap that holds within income bands (in the $50,000 to $75,000 band, 0.8% white, 3.5% Black, 4.5% Hispanic).
- **Income does carry the gaps**, as it should: 5.1% of households above ALICE had a failed or abandoned record, 8.7% ALICE, 15.2% in poverty.
- **Two results to check, not trust:** non-English-speaking households fail slightly *less* (7.1% against 7.5%) despite the `language` friction, and households with no internet fail less than those with it (5.8% against 7.5%). Both may be fewer attempts (no online tries to fail), which the per-attempt rates in 2.4 will show.
- **Language, immigrant status and sex do drive outcomes**: `lep`, `immigrant` and `recent` are read 23 times in the simulator, `sex` 12 times (Social Security amounts, group quarters, H-2A roster).

Decision E1 is about this. Making race do something must not mean writing "group X behaves like Y": the structural route (who has a bank branch nearby, who inherited a house, the 1938 map in Larkin's H1) is the only one that fits plan principle 4 and the history lens.

### 2.3 Axes and measures

**Axes** (all in the run today): income (`alice_status`, `annual_income`), district and block, race and ethnicity (of the householder, as FDIC and Census report), primary language and limited English, immigrant and recent arrival (in `notes`), disability (person), age, sex, household type, tenure, vehicles, internet at home, banked status. After U5: help given and help received.

**Measures**, each per household and per attempt, on the baseline day, the weighted typed-day year and the March month:

| Measure | From | Evidence to read it against |
|---|---|---|
| Failed, abandoned, declined or rescheduled attempts | `outcome` | Evidence report F1 (direction only); PE-20 bills paid in full by income (A) |
| Fees as a share of income | `fee_amount`, `annual_income` | Pass E E117; CFPB overdraft concentration (month only) |
| Each friction tag's rate | `friction_tags` | The evidence rows that tag it |
| Successes (the counterparts) | PE-13 to PE-27 | Pass E section 7 |
| Wait and travel time | `wait_minutes`, `time_minutes`, `travel_miles` | NHTS (gap, section 3) |
| Public services reached against eligibility | benefit records, `imputed_public_cost` | Close reading: SSI and refundable credits reaching ineligible households |
| Banked status, cash share, high-cost credit | `banked_status`, `payment_method`, payday and title records | FDIC 2023 by race and income (A); DCPC (A) |
| Help given and received (after U5) | U5's four jobs | ATUS by age (PE-12); no source by race or household type (pass E gap) |

### 2.4 Representation checks

Who is shown, and how, beside what the numbers say:

- **Samples and hand-written records:** the share of each group in `detailed_sample.csv` and the hand-written records against its share of households; whether any group appears only in failure stories (decision 3.4 says failures are never sampled on purpose, so this checks the text, not the sampling).
- **Narrative text:** read the narratives and job statements by language group and district for stereotype (a Haiku pass flags, Opus reads the flags). The name check (wave 4) covers names; this covers wording.
- **Systems lens:** whether districts with more households of color carry only "held back" blocks (the lens "what helped" display is the counterpart).
- **Viewer figures:** already settled by decision 3.37 part 5 (tones by id hash, no link to race or district); the audit only confirms it still holds.

### 2.5 Method and steps

| Step | Who | Output |
|---|---|---|
| I-a. A read-only script, `tools/equity_audit.py`, that computes 2.3's table for every axis, with E3's small-sample marks, over the baseline, the weighted typed-day year and the month | Sonnet, medium (Haiku for the counts) | CSVs under `sim/evidence/results/equity_v2/` |
| I-b. Read the tables against the evidence column; write each gap as "flattened", "made up" or "matches", with its grade | Opus, high | `reference/medianville-equity-audit.md` |
| I-c. Representation checks (2.4) | Haiku flags, Opus reads | Same file |
| I-d. Rerun I-a after U5 on the new run, beside H1's after-scorecard | Sonnet, medium | `equity_v3pre/` (or the U5 run's name) |
| I-e. Decision entries for anything Jason settles (E1 to E3) | Opus | `story/decisions.md` |

Guardrails: A and B evidence only sets an expected gap (data plan rule); gaps are written as structure, not as traits of a group; no per-group ranking is published as a claim about real people; the published runs are not touched (decisions 2.5, 5.5).

### 2.6 Dependencies

- **U5 (help jobs, being built now).** The audit's before half (I-a to I-c) can run on v2 today. Help given and received only exist after U5, so the after half (I-d) waits for its run. Ask U5 to keep the help jobs free of race and language multipliers (the design already has no rural multiplier, section 3.3) so I-d can test that help is not stereotyped. U5 should write `D9`'s yearly flags to `persons.csv`, which I-d reads.
- **H1 evals and bias audit.** H1's bias audit asks whether the records read true; this audit asks who carries what. Run both on the same before and after runs, and keep one shared run list.
- **v2.1 retag with success patterns** gives the counterparts per group; if it lands first, I-a reads its tags.
- **v3 (group G)** rebuilds the population from ACS PUMS (data plan decision 1). E1's structural gaps and F's household-structure gap both land there, so the audit's findings become v3's input list.

---

## 3. Data gaps (group F)

### 3.1 What a gap is here

Something a reader would expect the data to measure that it can't, or measures from weak evidence. Each gap gets one of four routes: **close now** (a download or read, no new run), **U5** (fits the help jobs run), **v3** (needs the population rebuilt or a new field), or **name it** (stays in About's "What Medianville can't see yet").

### 3.2 The list

| # | Gap | Where it was found | Route | What closes it |
|---|---|---|---|---|
| F-a | ATUS and CEV disagree about 2x on volunteer hours | Pass E 6 | **Done** in U3 (D2: ATUS weekday, CEV as floor) | — |
| F-b | No weekday or time-of-day split for help | Pass E 6 | **Done** in U3 (section 2, start hours) | — |
| F-c | Help by household type | Pass E 6; U3 9 | **Close now**, then U5 | ATUS microdata already in `sources/` (respondent and roster files) cut by household type, as U3 did by age |
| F-d | Kin and non-kin split of help; relatives in town | U3 9 (D6 is an estimate) | **Close now** | ATUS who-with file (`atuswho`), one more file beside the respondent, activity and roster files already in `sources/` (tier 1) |
| F-e | Mutual aid prevalence | Pass E 6 | **Name it** | No A or B source (pass E E108, grade D) |
| F-f | Counterparts for schedule volatility and title loans | Pass E 6 | Pass E follow-up | A read, not a download |
| F-g | Current national ACH return rate | Pass E 6 | **Close now** | Nacha's annual figures (PE-13 is graded B) |
| F-h | Secondhand figures (2025 CEV, AARP 11%, IQVIA, College Board, Nature FHA/VA, GAO crop insurance) | Pass E 6; report 6 | **Close now** for the ones that set a rate (AARP 11%, PE-09; IQVIA, PE-26) | Read at the source; regrade |
| F-i | Lens balance: one right and one center source in pass E | Pass E 6; report 6 | Pass E follow-up | AEI, Manhattan Institute, Mercatus (already in the plan) |
| F-j | Volunteering by kind of organization | U3 9 | U5 | CEV tables by organization type |
| F-k | Storm and heat days for help | U3 9 | **Name it** | ATUS has too few storm days |
| F-l | Heat, flood zone, air near the spur | F2 audit 1 | v3, as block fields in plan data (F2 decision) | FEMA NFHL zones and the plan's own spur geometry; heat from a source the overlay picks |
| F-m | No water bills in D6; no trash bills in D1 or D2 | F2 audit 2 | **Close now** (check the generator; a code note, not a run change) | Read `day_a.gen_bills` |
| F-n | Spec says 41,400 households, the run 43,499 | F2 audit notes | **Close now** (a spec note) | Fix the spec text |
| F-o | Overdraft fees fall on too few accounts | Data plan 9.6; close reading | v3 (recommended there) | Already decided: (c) |
| F-p | Household structure is rule-built | Data plan; About | v3 | ACS PUMS |
| F-q | Trip lengths from a district table, not NHTS | Data plan; About | v3 | NHTS 2022 |
| F-r | Income swings over months | Data plan | v3 | SIPP |
| F-s | Racial gaps in structural inputs (E1) | This plan, 2.2 | v3 | FDIC 2023 by race and income; SCF wealth by race; ACS PUMS tenure and vehicles |
| F-t | Wealth, emissions, history as an input, meaning, people in no dataset, real places | About "can't see yet" | **Name it** | These are the model's edges, not gaps to fill |

### 3.3 Order

1. **Close now** (one PR, Sonnet medium, docs and derived tables only): F-c, F-d (ATUS cuts that can feed U5 if they land before its run), F-g, F-h, F-m, F-n. If F-c and F-d land before U5's run, U5 uses them; if not, U5 keeps D6's estimates and the re-run after U7 picks them up.
2. **Pass E follow-ups** (already optional in the plan): F-f, F-i.
3. **Into v3's input list** (group G): F-l, F-o to F-s, with the equity audit's findings.
4. **About's "can't see yet"** keeps F-e, F-k and F-t, and gains one line on race (E1).

### 3.4 Dependencies

- U5 is being built in parallel. Nothing here blocks it. F-c and F-d help it only if they arrive first; F-j is a U5 question.
- F-l depends on the triple bottom line overlay's framing (plan "Later", F1-F10, framing first), so it is not built before that framing.

---

## 4. Status

Planned Dec 15. Next: Jason's answers to G1, E1 to E3, F1 and F2; then I-a to I-c on v2 and the "close now" PR, both of which can run while U5 is built.
