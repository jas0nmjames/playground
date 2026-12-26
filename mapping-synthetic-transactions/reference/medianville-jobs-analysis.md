# Medianville's jobs, against the country's (Dec 24, 2026)

Jason asked (Dec 24) for an analysis of the city's professions, and for all sorts of jobs to be there, not only dentists. This is the analysis, what was built, and what is still off. **Status:** built (`BROAD_JOBS`) and in the published days since the Dec 24 rebuild ([decision 5.19](../story/decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)).

## What was wrong

- The city had 221 job titles for 47,777 workers. Each industry picked from a list of 6 to 25 jobs (`config.OCC`).
- Common jobs had nobody: no dentists, optometrists, librarians, judges, chefs, barbers, bakers, preschool teachers, trash collectors, bookkeepers or therapists.
- Some workplaces had no one in their main job: 41 dental offices without a dentist, 12 eye-care offices without an optometrist or optician, 5 libraries without a librarian, a probation office without a probation officer.
- Some jobs had far too many people, because a short list has to hold everyone: 827 forklift operators where the US share would be about 220, and 632 machine operators where it would be about 50.

## What was built

[`sim/medianville_sim/jobs.py`](../sim/medianville_sim/jobs.py) gives about 9,600 workers a more exact title, chosen from people already at that kind of workplace whose schooling and pay fit the job. Race and sex are never used. Pay, hours, employers and the day itself do not change.

| | Today | Broader |
|---|---|---|
| Workers | 47,777 | 47,777 |
| Different job titles | 221 | 558 |
| Share of US jobs whose occupation someone here has | 67% | 89% |
| Workers who would have to change job to match the US mix | 40% | 29% |

- Every dental office now has a dentist. All 42 dentists own their practice. They come from people who already worked for themselves at high-paid work with no workplace named, and with 14 optometrists, doctors and chiropractors they are now shown at an office (`employer_org_id`).
- The counts in the rules are estimates, set by hand from each job's US share and from how many people a workplace has to give.
- `tools/job_mix.py RUN` makes the comparison again for any run.

## What it costs the published days

| Way | Hand-written records kept (of 300) | What moves |
|---|---|---|
| **Exact titles (built)** | **300** | The job title, the owner's office, and the job named in the text of 467 records on March 3 |
| Add jobs to the lists and draw everyone again (tried with dentists only) | 5 | Who works where, and with it nearly every record of the day |

Twelve people keep their old title because their hand-written record names it (`KEEP` in jobs.py).

## What is still off

Only drawing the city again can fix these, so they wait for simulator v3 (the plan's ["Waiting for the full redraw"](medianville-project-plan.md#waiting-for-the-full-redraw-simulator-v3-the-second-release)).

**Jobs with the most people missing**

| OEWS occupation | Expected | Today | Broader |
|---|---|---|---|
| General and operations managers | 1002 | 204 | 183 |
| First-line supervisors of office and administrative support workers | 411 | 0 | 64 |
| Project management specialists | 305 | 0 | 30 |
| Heavy and tractor-trailer truck drivers | 590 | 334 | 342 |
| Sales representatives of services, except advertising, insurance, financial services, and travel | 359 | 120 | 120 |
| Bookkeeping, accounting, and auditing clerks | 393 | 0 | 184 |
| First-line supervisors of food preparation and serving workers | 350 | 163 | 163 |
| Secretaries and administrative assistants, except legal, medical, and executive | 488 | 360 | 306 |
| Computer and information systems managers | 192 | 0 | 10 |
| Human resources specialists | 261 | 94 | 81 |

**Jobs with the most people too many**

| OEWS occupation | Expected | Today | Broader |
|---|---|---|---|
| Elementary school teachers, except special education | 397 | 1812 | 984 |
| Laborers and freight, stock, and material movers, hand | 844 | 974 | 1300 |
| Cutting, punching, and press machine setters, operators, and tenders, metal and plastic | 49 | 632 | 466 |
| Stockers and order fillers | 811 | 1503 | 1224 |
| Court, municipal, and license clerks | 51 | 644 | 458 |
| Childcare workers | 148 | 695 | 502 |
| Light truck drivers | 281 | 597 | 592 |
| Industrial truck and tractor operators | 222 | 827 | 493 |
| Healthcare social workers | 54 | 546 | 324 |
| Landscaping and groundskeeping workers | 273 | 501 | 533 |

- **Too few managers and office staff.** The industry lists hold few of them.
- **Odd pairs.** Law, accounting and veterinary offices still employ software developers and engineers, because professional services share one list.
- **Workplaces with nobody from the city on staff:** both youth sports groups, the food bank, the food pantries, the free clinic, the payday lenders and the plasma center, along with 7 of 10 physical therapy clinics and 30 of 61 doctors' offices.
- **No airline pilots, flight attendants or elected officials.**

## Where the numbers come from

BLS Occupational Employment and Wage Statistics, May 2025, table 1 (source S161), from the release PDF Jason downloaded: [`sources/derived/oews_jobs_2025.csv`](../sources/derived/oews_jobs_2025.csv), made by `sources/tools/oews_jobs.py`. [`sources/derived/job_crosswalk.csv`](../sources/derived/job_crosswalk.csv) matches each Medianville job to its closest BLS occupation, by hand. OEWS leaves out the self-employed and most farm work, so the comparison does too. A match is one to one, so a broad title such as "public school teacher" counts as elementary teachers and makes that line look fuller than it is.
