# Next-run scorecard: the help text, the missing trips and the U5 follow-ups

December 23, 2026. Project plan: "U5 follow-ups", the help text seams the U7 review counted ([v2 run record](../../../../story/05-more-time/medianville-v2-run-record.md#the-u7-fresh-review-2026-12-23)), and option (b) under "Downtown walkers". A trial on branch `claude/project-thread-i4vgno` for the next simulator run. The published zips, records and hand-written text in `data/runs/v2` are not touched.

Model / effort / fan-out: Opus 5.5, one session, no subagents.

**Decision (Jason, Dec 23): all of it goes into the next published run.** Both switches are now on by default (`config.PARAMS`; `--no-family-money` and `--no-sick-child-cover` turn them off). Because the sick-child cover redraws the day, the hand-written sample was redone: 74 of the 300 records carry their text over under new ids (`tools/remap_overrides.py`), and 226 new records were drawn (`tools/sample_records.py`, salt 700, a quarter from kinds that moved) and written in `sim/detail_parts/part6.txt`. All 300 apply on the baseline day. A fresh reading of the 226, as U7 did, comes before the published days are rebuilt.

The work is in parts that were weighed separately, because they cost different amounts of the published run:

| Part | Switch | What it changes in a run | Hand-written records kept |
|---|---|---|---|
| A. Help text fits its record | always on | `narrative` and `job_statement` only, on help records and about 200 no-transit tails | 300 of 300 (same ids) |
| B. The missing trips (`legs.csv`) | on; `--no-legs` leaves it out | a new sidecar file; no table changes | 300 of 300 |
| C1. Money from family after a bill shortfall | on (was `--family-money`) | adds about 180 transfer records a day at the end of the run; every other field the same, ids move | 300 of 300 with `tools/remap_overrides.py` |
| C2. A sick child covered by a relative or neighbor | on (was `--sick-child-cover`) | the covered parents go to work, so their day and every record drawn after it moves | 74 of 300; 226 need new text and a new reading |

## A. Help text: seams on the Mar 3 baseline day

Counted by `tools/help_text_seams.py` over the generated text (hand-written records left out). Before is development at `230e82f9`; after is this branch. Every field other than the two text columns is identical (`records.csv` compared column by column), and the evidence numbers below are the same to the digit as the U5 run.

| Seam | Before | After |
|---|---|---|
| "them"/"their" for one named relative | 934 | 0 |
| a ride or "drove" on a walk | 368 | 0 |
| a school pickup or "after school" outside 2 to 6:30 p.m. | 313 | 0 |
| school, homework or practice for a child under 5 | 274 | 0 |
| a "neighbor" more than 5 miles there and back | 134 | 0 |
| "practice" before 2:30 p.m. | 108 | 0 |
| "for the evening" before 4 p.m. | 99 | 0 |
| a ride or "drove" by transit | 60 | 0 |
| "Drove over" when the helper got a ride | 30 | 0 |
| a ride given by a helper with a vision disability | 10 | 0 |
| "No bus goes there, so it took a ride" on a bike or walk | 45 | 0 |
| "a ride" in care at home, where there is no trip | 773 | 0 |
| **Total** | **3,148** | **0** |

How: the task is still drawn exactly as before, so no random number moves; then it is checked against the record's time, travel mode, the person's age, the day (school or not) and the helper's vision, and one that does not fit is swapped for one that does without a draw. A helper more than 5 miles away there and back is "a friend" (ATUS counts friends and neighbors together). "Drove over" says how the helper went. Files: `help_jobs.py`, `text.py`, `text_lib.py`, `day_c.py`; JSON counts beside this file.

Not fixed, because it changes the run: people with a vision disability still drive (`engine.trip` gives everyone in a household with a car the car). A no-draw fix moved 927 records' worth of the day when tried, so it waits for a run that redraws the hand-written sample.

## B. The missing trips: `legs.csv`

`medianville_sim/trips.py` writes the journeys the records imply but do not hold: the way home after each trip (unless the same person's next trip starts before they could be home), the walk to and from the bus stop on transit trips, and the walk from a parked car to an organization in Downtown and the core neighborhoods (D1). Each leg carries its `record_id`, so every mover is still a record (decision 3.37). It uses no random stream; it can be made for any run, published or not (`python3 -m medianville_sim.trips RUN_DIR`), and `pack_runs.py` does not pack it.

Mar 3 baseline: 190,632 legs (100,903 returns home, 24,865 walks from parking and 23,671 back, 20,643 walks to a stop and 20,550 from one); 15 MB as CSV, 2.6 MB compressed.

People walking in D1 at a given minute (walk records in motion, then with the walking legs added):

| Time | Records only | With legs |
|---|---|---|
| 8:00 | 12 | 302 |
| 10:00 | 23 | 202 |
| 12:00 | 23 | 317 |
| 14:00 | 20 | 325 |
| 17:00 | 18 | 378 |
| 19:00 | 21 | 414 |

Estimates, labelled in `trips.py`: the walk to a stop is drawn around the quarter-mile planning rule (0.08 to 0.35 miles in D1, up to 0.6 in the outer districts); the walk from Downtown parking is 300 to 1,200 feet, the range downtown parking studies use (1,200 feet as the usual limit in a central business district). One-way travel time uses the engine's own speeds. Still missing: commutes (work shifts are not trips in the records) and dwell.

The viewer does not read `legs.csv` yet; drawing these walkers (and deciding whether the background crowd of decision 3.68 then thins) is a viewer task.

## C. U5 follow-ups: the typed-day year with both switches on

`sim/evidence/checks.py run OUT --flag FAMILY_MONEY --flag SICK_CHILD_COVER`, 18 typed days plus Mar 3. Full report: [evidence_checks.md](evidence_checks.md). Before: [../v2_u5_help_typed_days_2027/evidence_checks.md](../v2_u5_help_typed_days_2027/evidence_checks.md), which development reproduces exactly.

Every target stays in range. The ones that moved most:

| Target | Item | Before | Trial |
|---|---|---|---|
| T01 | Overdraft fees | 139.4 | 137.3 |
| T04 | Title-loan repossessions | 1.2 | 0.8 |
| T12 | Paid tax preparation | 50.8% | 56.3% |
| PE-01 | Help to other households, hours per person 15+ | 0.141 | 0.143 |
| PE-03 | Hours per helper | 1.98 | 2.01 |

Most of these moves are the second switch redrawing the day, not the help itself.

**Sick-child cover (Mar 3).** Parents who stayed home or missed a shift for a sick child: 222 before, 162 with the switch; 44 relatives and neighbors recorded watching the child (`COVER_SHARE` .30 of the households that have a free relative or neighbor, an estimate: no source counts this).

**Money from family (PE-10, March month run).** PE-10 wants 22% of households short on a bill in a month to get money from family or friends (11 to 27%). With the monthly shares used as daily chances, the March 2027 month run gave 39.6% (5,052 of 12,742 short households): a short household is short on about 2.8 days of the month. The daily chances are now the monthly ones times .485 (fitted on that run), and the re-run of March gives **23.4%** (2,976 of 12,722), inside the range. Checked with a script over the 31 days, as the month run has no PE-10 measure in `evidence/month.py` yet.

**Not built:** a ride from a relative or neighbor in place of a missed appointment after a broken car or cancelled bus (design section 6). The run has no missed-appointment record to replace: a car that won't start leads to a jump, a tow, a ride-hail or a missed shift, and a missed bus to a wait. It needs that record first. Also not done: the volunteering weekend tuning, the shopping start-hour refit and the two sources (OEWS task wages, volunteering by kind of organization).
