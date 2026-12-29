# Medianville run record: v2, the published days

**Rebuilt 2026-12-28, for the last time** (decision [5.23](../decisions.md#523-the-published-days-are-rebuilt-for-the-last-time-dec-28-2026)) with simulator v3; see "The final rebuild" at the end. The table below is that build. Everything here about earlier builds describes days that are no longer published.

**Rebuilt 2026-12-24 for the first release** (decision [5.19](../decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)) with the trust records, the missing community help, a broader mix of jobs, the "What worked" tags and plan 2.5's evidence; see "The Dec 24 rebuild" at the end. **Rebuilt 2026-12-23** (plan 2.4, decision [5.14](../decisions.md#514-the-published-days-are-rebuilt-with-the-next-simulator-run-dec-23-2026)) on the next simulator run: help text that fits its record, money from family after a bill shortfall, sick children covered by a relative or neighbor, and a hand-written sample redone; see "The Dec 23 rebuild" at the end. Earlier that day the **baseline day was repacked** with U7's fixes to 47 hand-written records; see "The U7 fresh review" at the end. **Rebuilt 2026-12-16** (plan U6, decision [5.11](../decisions.md#511-the-published-days-are-rebuilt-once-more-with-help-between-households-dec-16-2026)) on the simulator with help between households (U5), in a Claude Code cloud session on branch `claude/project-thread-6grm80`; see "The U6 rebuild" below. The first packing, described next, is kept for the record.

Packed 2026-11-21 in Claude Code on Jason's Mac, on branch `medianville-v2-phase5`, as the [data update plan](../03-grounding-in-evidence/medianville-data-update-plan.md)'s phase 5. Nineteen one-day runs of the same city: the baseline day, Wednesday, March 3, 2027, with 300 hand-written records, and the 18 typed days that stand for 2027 (`sim/evidence/typed_days.py`). Seed 20270303, full city (41,400 households plus group quarters, 99,743 residents), records tagged with the systems lens's mapped blocks. Each day is its own run: nothing carries from one to the next (the carried month is the [month run record](medianville-2027-03-month-run-record.md)).

## Where they are

`data/runs/v2/medianville_<date>.zip`, listed with v1 in `data/runs/manifest.json`, which the viewers read (`runs.js`). The latest viewer and the explorer open the baseline day; `?run=v2-<date>` or the day menu opens another. 353 MB together, 15.6 to 22.6 MB each (334 MB before the final rebuild, 321 MB before the Dec 24 rebuild and before the Dec 23 one; 283 MB before U6).

| Date | Kind of day | Weather | Weight (days of 2027) | Records | Zip | SHA-256 |
|---|---|---|---|---|---|---|
| Wed, Mar 3 | Baseline day | ordinary | — | 219,013 | 19.8 MB | `11782cd9dac0…` (was `d32acd682a48…`) |
| Mon, Jul 5 | Major holiday | ordinary | 7.00 | 137,481 | 15.6 MB | `88dee011baa1…` (was `2db133e600af…`) |
| Mon, Oct 11 | Minor holiday | ordinary | 5.00 | 173,124 | 16.9 MB | `d8c3a1e4bb6c…` (was `6ab3806d26e7…`) |
| Sat, Oct 9 | Saturday | ordinary | 52.00 | 146,166 | 15.9 MB | `e0f83d0432fb…` (was `26831f2c8346…`) |
| Sun, Oct 10 | Sunday | ordinary | 52.00 | 156,252 | 16.3 MB | `376163c0818e…` (was `e8ad4c548bc5…`) |
| Tue, Mar 2 | EITC refund wave | ordinary | 6.00 | 195,101 | 18.2 MB | `5938f9981d0f…` (was `5b65a8a94af0…`) |
| Wed, Sep 1 | SSI day | ordinary | 11.00 | 258,978 | 21.6 MB | `430c7cff1ae7…` (was `b52f8cd3aea3…`) |
| Wed, Nov 3 | Social Security on the 3rd | ordinary | 9.00 | 216,259 | 19.5 MB | `7c01c485114d…` (was `8a5e75199762…`) |
| Wed, Oct 13 | Social Security Wednesday | ordinary | 12.00 | 217,112 | 19.2 MB | `c396d4b9e21d…` (was `fe3a36169e56…`) |
| Wed, Oct 20 | Social Security Wednesday | ordinary | 12.00 | 222,902 | 19.5 MB | `9ba71ce17096…` (was `f4042764f321…`) |
| Wed, Oct 27 | Social Security Wednesday | ordinary | 12.00 | 215,972 | 19.2 MB | `cda57766ac73…` (was `95186fd77773…`) |
| Fri, Oct 8 | Friday payday | ordinary | 20.00 | 267,446 | 21.4 MB | `4544ba332e89…` (was `d5269c4dff78…`) |
| Fri, Oct 15 | Friday payday | ordinary | 20.00 | 293,141 | 22.5 MB | `394fa7471736…` (was `e3f8c1f28934…`) |
| Tue, Mar 16 | Tax-season weekday | ordinary | 34.00 | 198,747 | 18.2 MB | `dc959b8be0ed…` (was `28d7edfb6c89…`) |
| Tue, Oct 5 | Early-month weekday | ordinary | 31.79 | 200,773 | 18.5 MB | `1ef3ae085c5c…` (was `48f22fb7d30d…`) |
| Thu, Oct 14 | Mid-month weekday | ordinary | 32.79 | 206,536 | 18.7 MB | `7eab1ca91838…` (was `10a9e52eaba3…`) |
| Tue, Oct 26 | Late-month weekday | ordinary | 38.79 | 188,857 | 17.7 MB | `8e2cf010e316…` (was `190cfd5f3828…`) |
| Tue, Jan 19 | Storm | storm | 1.36 | 152,769 | 15.9 MB | `cb1dd1267714…` (was `f51776099f74…`) |
| Thu, Jul 22 | Heat | heat | 8.27 | 162,328 | 16.8 MB | `1ca4c061cc53…` (was `e220060db66f…`) |

The weights add up to 365. The full SHA-256 of each zip is in the manifest.

## What each zip holds

Under `medianville_<date>/`: the day's tables (`records.csv`, `households.csv`, `persons.csv`, `organizations.csv`, `household_ledger.csv`, `public_services_context.csv`, `assumptions.csv`, `summary.md`), the systems lens's `blocks.json`, the simulator (`simulate.py`, `medianville_sim/`), a `README.md` naming the day's class, weather and weight, and `SHA256SUMS`. The baseline day also carries `detailed_overrides.csv` and `detailed_sample.csv`, the hand-written text and the 300 finished records.

| | |
|---|---|
| Simulator | `sim/` at commit `dd0e6b6`, frozen for v2; hand-written text added at `55aa238` |
| Built with | Python 3.11.5 (python.org installer), numpy 2.4.6, zlib 1.2.12, macOS on arm64; about 20 s a day |
| Checks | Each zip's files pass its `SHA256SUMS` and each zip matches the manifest's SHA-256. Packing all 19 days twice gave the same zips and the same manifest. The baseline day holds exactly 300 hand-written records, and the rest of its columns match the run without them. Every day's record count matches the typed-day evidence run (`sim/evidence/results/v2_phase5_typed_days_2027`). |

## Rebuilding them

From a checkout at the commit that added this file, with the venv from the month run record:

```bash
cd mapping-synthetic-transactions/sim
"$HOME/medianville-venv/bin/python" simulate.py --out "$HOME/medianville-days/2027-03-03"
"$HOME/medianville-venv/bin/python" -c "import sys; sys.path.insert(0, 'evidence'); import typed_days; [print(r['date'], r['weather']) for r in typed_days.day_set()]" > /tmp/days.txt
while read d w; do "$HOME/medianville-venv/bin/python" simulate.py --date $d --weather $w --out "$HOME/medianville-days/$d$([ $w = ordinary ] || echo _$w)"; done < /tmp/days.txt
"$HOME/medianville-venv/bin/python" ../tools/pack_runs.py "$HOME/medianville-days" --commit "dd0e6b6 (hand-written text: 55aa238)"
```

`pack_runs.py` writes the zips and the manifest in place. A different zlib gives different zip bytes but the same `SHA256SUMS`; a different Python or numpy can change the records.

## Known limits

v2 keeps v1's people (decision 2.10), so the population's problems that the [close reading](medianville-v2-close-reading.md) found stay until v3 redraws it:
- SSI against income and spouse rules;
- coverage against eligibility;
- the $380 rent for every renter without income;
- refundable credits on high incomes;
- jobs paired with unrelated employers;
- some 60-80 mile trips.

Overdraft fees fall on fewer accounts than in life (plan section 9, item 6). `time_minutes` counts the wait but not the travel. Wages carry v1's boost: compare households, not occupations.


## The U6 rebuild (2026-12-16)

| | |
|---|---|
| Simulator | `sim/` at commit `4c4cfc44` on `claude/project-thread-6grm80`: U5's help jobs ([#209](https://github.com/jas0nmjames/playground/pull/209)), six organizations renamed (name check wave 5), and a helped pattern in every lens block |
| Built with | Python 3.13.18, numpy 2.5.3, zlib 1.3, Linux; about 30 s a day |
| Checks | Every day's record count matches the U5 evidence run (`sim/evidence/results/v2_u5_help_typed_days_2027`), made in another session: the build reproduces. The baseline day holds exactly 300 hand-written records. All 19 stable-block sidecars (`tags-v2.1/`) are header-only, because every day was tagged with the pinned block households. |

**The hand-written sample.** U5 changed records outside the help jobs (the at-home care share, the shopping and gas start hours), so the run's random draws moved and only 39 of the 300 old records came back with every field identical. 24 more differ only in their timestamp, by an amount their text does not mention. Those 63 keep their text under their new ids (one names an organization that was renamed, and says Shopvale now). The other 237 were drawn from the new baseline day with `tools/sample_records.py`'s stratified pick (salt 600, the 63 excluded), a quarter of them (65) from the four help jobs, and written for this run in `sim/detail_parts/part2.txt` to `part5.txt`; `part1.txt` holds the 63. Each line states only what the record and its household show.

**For U7's fresh review.** The help jobs' generated text has some seams a reader will notice; the hand-written lines avoid them, but the generated narratives on other help records still carry them:
- "a ride to an appointment" or "a ride to the pharmacy" on a record whose `travel_mode` is walk;
- "Drove over" on a caregiving visit made by transit;
- "watching them for the evening" on a record that starts in the morning, and "they/them" for one named child;
- unusual pairs, such as a 43-year-old helped as someone's "mother", a 25-year-old "granddaughter" given after-school care, or a reading-tutor shift at the labor council 28 miles away;
- "neighbors" 7 to 21 miles apart, which reads as normal in the open country but less so in the inner suburbs.

Rebuild as before, with the U6 commit in place of `dd0e6b6`:

```bash
python3 ../tools/pack_runs.py RUNS_DIR --commit "4c4cfc44 (U6: help between households and a new hand-written sample)"
python3 ../tools/retag_blocks.py
python3 ../tools/build_agent_pages.py
```

## The U7 fresh review (2026-12-23)

As [decision 2.12](../decisions.md#212-two-readers-and-a-second-reader-for-the-hand-written-text) did for the first 300, a separate Claude agent that saw only the cards (no code, no repository, no web) checked the 237 records written for U6 against their own fields. Its report is [medianville-v2-u7-fresh-reader.md](medianville-v2-u7-fresh-reader.md): 19 must-fix items, 26 should-fix, 27 on the help records and 22 record problems. Then Claude Code, which had seen the code, reran the baseline day without the hand-written text to see the simulator's own line for each record, and checked each finding against it and against `persons.csv` and `households.csv`.

**Kept.** Like 2.12's reader, this one saw only the hand-written narrative, so details that come from the simulator's own line read to it as invented: refundable credits on a refund, a SNAP balance after a purchase, a school's name, an invoice's age, a payroll's staff count, gallons of gas, net pay after withholding, "eaten in the car", "the bus never came", "the check includes the tip", "a long drive each way", and every relationship on the help records ("my granddaughter (13)"). These are kept. The spouses' sexes it questioned match `persons.csv`, and the 11-year-old in card 186 is the carer's own child, with an ambulatory disability the card didn't show.

**Fixed: 47 records, 71 edits** (`sim/detail_parts/part2.txt` to `part5.txt`):
- contradictions with the record: a nursing-home resident's statement in a child's voice; a hospital worker paid "from the nursing home"; "gas" for a student with no car; "we need groceries" for three women who live alone; a part-time assembler "after retiring from the line"; "my child's refill" for a mother's own prescription; TANF counted twice; "lot rent" not on the record; a full-time worker "between jobs"; an unemployed man going over "after work"; "a friend" on a neighbor-help record;
- help records that drove on a walk (two "rides" to the pharmacy and a doctor, 0.6 and 0.8 miles on foot), a woman with low vision who "drove", and "after school" or "for the afternoon" at 7:38 a.m., 8:31 a.m., 9:23 a.m., 1:18 p.m. and 8:06 p.m.;
- details no field and no generated line supports: "dementia", "heart pill", "generic", "the truck", "the warehouse" for a packaging plant, "a long month" and "the restaurant on the lake", "from my cart" (four food vendors) and "from my home" (a stylist), "each way" on four trips the simulator gives one distance for, "four-generation" for a household of four;
- "so I can not ...", which reads as "cannot", on 11 statements.

The fixed text was merged (`tools/merge_detailed.py`), the baseline day rerun with it, and only the baseline zip repacked (`pack_runs.pack_day`, the same zlib 1.3 and Python 3.13.18 as U6). Checks: repacking the published run with the old text reproduced the published zip byte for byte (`409176d5…`); the new run differs from it only in `job_statement` and `narrative`, on exactly the 47 records; every other table is identical; the stable-block sidecar is still header-only; `sim/tests/test_handwritten.py --run-slow` passes. The 18 typed days have no hand-written text and are not touched.

**Help records' generated text, across the whole day.** The seams the U6 notes listed are measured here on the baseline day's 10,751 help records (4,364 volunteering, 2,527 help to another household, 2,191 caregiving visits, 1,669 neighbor help). They come from the simulator's text, so they can be fixed only with the simulator, and stay as v2's known limits:

| Seam | Records |
|---|---|
| "them"/"their" for one named relative ("my son (8): watching them after school") | 934 |
| "a ride" or "drove" on a walk | 365 |
| a school pickup or "after school" outside 2 to 6:30 p.m. | 313 |
| school, homework or practice for a child under 5 ("my son (0): picking them up from school") | 199 |
| a neighbor more than 5 miles away (inner suburbs up to 8.4 mi, outer suburbs 12.5, satellite city 6.9, open country 25.5) | 182 |
| "practice" before 2:30 p.m. | 109 |
| "for the evening" before 4 p.m. | 99 |
| "a ride" or "drove" by transit | 67 |
| "Drove over" when the helper got a ride from someone | 35 |
| "a ride" given by a helper with a vision disability | 11 |
| "no bus goes there, so it took a ride" on a bike trip | 8 |

The ages behind the relationships now hold: every child is at least 20 years younger than a parent, every grandchild at least 40 years younger, and siblings are within 8 years, so the U6 notes' "43-year-old mother" and "25-year-old granddaughter" no longer occur. The care-at-home job also describes "a ride and an errand" on records with no trip (card 198 keeps it).

**Record problems the reading surfaced, listed as limits rather than hidden** (section 4 of the report): times too short for the distance (45.2 miles in 8 minutes; `time_minutes` still leaves out travel, as 2.12 found); help and caregiving at hours that clash with the school day; SSI, full Medicaid and free school meals at incomes that rule them out; property-tax escrow paid by no one; full-time health workers with no coverage; an 18-year-old with a veteran's benefit.

**Patterns.** As in 2.12, the text is samey within a record type: 76 of 237 statements end "so I can keep", nine school-day statements share one template, and "almost two hours" appears 15 times. The help records are framed without charity or stereotype, but reciprocity is said outright on only a few; varying both is left for the next hand-written sample.

To rebuild the baseline day: `python3 tools/merge_detailed.py`, `python3 sim/simulate.py --out RUN/medianville_2027-03-03`, `python3 tools/merge_detailed.py --sample RUN/medianville_2027-03-03`, then pack only that day with `tools/pack_runs.py`'s `pack_day` and the commit string `4c4cfc44 (U6: help between households and a new hand-written sample); hand-written text revised in U7`, and run `tools/retag_blocks.py` and `tools/build_agent_pages.py`.

## The Dec 23 rebuild (plan 2.4)

| | |
|---|---|
| Simulator | `sim/` at development `559c0cb1` ([#249](https://github.com/jas0nmjames/playground/pull/249)), with `FAMILY_MONEY` and `SICK_CHILD_COVER` on (`config.PARAMS`) |
| Built with | Python 3.13.18, zlib 1.3, Linux, in a Claude Code cloud session on branch `claude/project-thread-i4vgno`; about 40 s a day |
| Commit string | `559c0cb1 (next run: help text, sick-child cover, family money; hand-written text redone)` |
| Checks | Every day's record count matches a second, separate run of the typed-day evidence (`sim/evidence/results/v2_next_run_typed_days_2027`). The baseline day holds exactly 300 hand-written records, and `tools/merge_detailed.py --sample` on it leaves `sim/detailed_sample.csv` unchanged. All 19 stable-block sidecars are still header-only. |

**What changed in the days.** Each day gains a few dozen to a few hundred records (Mar 3: 211,974 to 212,215) and its ids are renumbered, so a link to a record id in an older day points elsewhere. Together the zips are about the same size (321 MB); the history grows by that much once more ([5.5](../decisions.md#55-the-typed-day-zips-go-in-the-repo-once)).

**The hand-written sample.** 74 of the 300 records came through with their fields unchanged and keep their text under new ids (`tools/remap_overrides.py`); 226 were drawn fresh (`tools/sample_records.py`, salt 700) and written in `sim/detail_parts/part6.txt`. A fresh reader then read the 226 as U7 did, and 55 were corrected ([report](medianville-next-run-fresh-reader.md)).

**Not in the zips.** The trip legs (`legs.csv`: ways home, walks to and from stops, walks from parking downtown) are written by every run but left out of the zips (Jason, Dec 23): the viewer doesn't read them yet, and they go in as separate files, about 50 MB, when it does.

To rebuild: run the 19 days as in "Rebuilding them" above at `559c0cb1`, then `python3 tools/merge_detailed.py --sample RUN/2027-03-03`, `python3 tools/pack_runs.py RUN --commit "<the commit string above>"`, `python3 tools/retag_blocks.py` and `python3 tools/build_agent_pages.py`.

## The Dec 24 rebuild for the first release

| | |
|---|---|
| Simulator | The commit named in the manifest's `simulator_commit`, with every waiting switch on (`config.PARAMS`): `TRUST`, `HELP_GAPS`, `BROAD_JOBS`, `WORKED_TAGS`, `HELP_BY_HOUSEHOLD`, `HELP_KIN_SPLIT`, `ELDER_NONKIN` 0.24, `DEATHS_2024`, `DIRECT_EXPRESS_CFPB` and `SUMMARY_DISPARITY` |
| Built with | Python 3.13.18, zlib 1.3, Linux, in a Claude Code cloud session on branch `claude/project-thread-334a2o`; about 50 s a day, four at a time |
| Checks | Every day's record count matches a second, separate run (`sim/evidence/results/v2_first_release_typed_days_2027`, [scorecard](../../sim/evidence/results/v2_first_release_typed_days_2027/scorecard.md)). Every household reconciles on every day. The baseline day holds exactly 320 hand-written records. All 19 stable-block sidecars are still header-only |

**What changed in the days.** March 3 goes from 212,215 records to 212,795, and `records.csv` gains one last column, `worked_tags`. Record ids are renumbered. The trip legs were written again beside the zips (`data/runs/v2/legs/`), since they name records by id.

**The hand-written sample.** 296 of the 300 records came through with their fields unchanged and keep their text under new ids (`tools/remap_overrides.py`). The other four (R0079772, R0086778, R0122228 and R0131398 in the old numbering) were volunteering or neighbor help that the new rates redrew, and were dropped. 24 were written in `sim/detail_parts/part7.txt`: 12 about trust and 12 about community help. Each was written from its record and its person's row. Claude read them once more against those fields and corrected five, but no separate fresh reader has read them.

**Found on the way.** On days when the senior center is closed, the community help step takes home-delivered meals out and the rows after them move up. In a carried run (the March month) the links between days still pointed at the old rows. Fixed in `carry.py`; one-day runs, which are what is published here, were never affected.

**Wording fixes, Dec 26.** Claude read all 320 hand-written records for how they sound and Jason approved rewording 19 of them. Only March 3 was rebuilt, with the same simulator: 19 records differ, each in its job statement or its narrative and nothing else. The day's zip therefore carries newer hand-written text than the manifest's `simulator_commit`.

To rebuild: as in "The Dec 23 rebuild" above at the manifest's commit, then run `python3 tools/pack_legs.py`, which writes each day's walks to `data/runs/v2/legs/<date>.csv.gz` from its zip and names them in the manifest.

## The final rebuild (Dec 28)

| | |
|---|---|
| Simulator | `596fdc66`, with every switch in `config.PARAMS` that was waiting: [simulator v3](../../reference/medianville-simulator-v3.md), `RECORD_FIXES`, `LOTTERY_2024`, `ONE_PLACE` and `SSI_PAY_OFFSET` |
| Built with | Python 3.11 and numpy 2.4.6 for the days, Python 3.13.18 and zlib 1.3 for the zips, Linux, in a Claude Code cloud session on branch `claude/project-thread-inu55c`; about 70 s a day, four at a time |
| Checks | [Scorecard](../../sim/evidence/results/v3_final_typed_days_2027/evidence_checks.md): every measured target is in range but one, rural thefts against suburban (0.26, target 0.35 to 0.65), which rests on very few records. All 43,521 households have a home in their own district on every day. The baseline day holds exactly 320 hand-written records, and only `records.csv` and `summary.md` differ from the same day without them. All 19 stable-block sidecars are header-only |

**What changed in the days.** March 3 goes from 212,795 records to 219,013. Everyone in the city is new: households are closer to their real size (102,282 residents, group quarters included), jobs and pay follow the Census Bureau's survey, and five gaps by race and sex that surveys find are in the run. School days missed for ordinary reasons are "excused" instead of failed (786 on March 3). Attempts that failed or were abandoned over the year go from 1.62% to 1.41% ([equity audit](../../reference/medianville-equity-audit.md#56-the-final-rebuild-dec-28)).

**The hand-written sample.** All 320 were drawn again and written from each record's facts. Two fresh readers checked every one against its facts; 15 were corrected. Their notes also led to two fixes in the simulator's own wording, made before the days were built: an eviction notice for people who own their home is now a foreclosure notice, and WIC formula is turned away at the register only for families with a baby.

**A second pass on the words.** After the days were first built, the evals' fresh reader found generated descriptions that contradicted their record. About 135 stock phrases and 15 hand-written texts were corrected and the 19 days simulated again: every other column of `records.csv`, and every other file, came out identical ([details](../../reference/medianville-final-rebuild.md)).

**Found on the way.** Visits planned for later in the day (legal aid, free tax help, energy assistance, the WIC clinic, market tokens) could be recorded at the wrong organization, and a divorce could retain an immigration firm. Both are fixed; `sim/tests/test_late_org.py` checks the first.

To rebuild: the steps are in [the final rebuild](../../reference/medianville-final-rebuild.md), from step 5.
