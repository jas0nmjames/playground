# Pass E follow-ups: figures checked at the source, right-of-center sources, help by household type

December 23, 2026. This is the plan's "Optional pass E follow-ups" and the two source gaps under "U5 follow-ups" in [reference/medianville-project-plan.md](../reference/medianville-project-plan.md). It adds sources S152–S161 and findings E172–E184 to [sources.csv](sources.csv) and [evidence.csv](evidence.csv), nine rows to [../sources/bias_audit.csv](../sources/bias_audit.csv), and two derived tables made by [../sources/tools/cev_help.py](../sources/tools/cev_help.py).

**Nothing in the simulator or the published days changed.** The days were being rebuilt in "Prepare the next simulator run" while this pass ran. Section 6 lists the rates a later run could change. Grades follow pass E: **A** read at the source or tabulated from official microdata; **B** sound but read through a summary or with methods not shown; **C** twice removed; **D** don't set a rate from it.

---

## 1. Checked at the source

| Finding | Before | Now | What changed |
|---|---|---|---|
| CEV 2025 formal volunteering (E098, PE-06) | 31%, about 84 million, 5.5 billion hours; B, read through press | **30.6%**, 83.8 million, 5.48 billion hours, half of volunteers gave 24 hours or more; **A** (E172) | AmeriCorps' research summary, read in full. The 31% was the rounded figure. PE-06's range (28–31%) already holds it. |
| CEV 2025 informal helping (E097, PE-07) | 54.2% (2022–23), "held steady" | **54.3%** in 2025; about 36% at least monthly and 10% a few times a week; 23.3% took action with neighbors; **A** (E173) | Same report. Confirms PE-07 and the design's 10% frequent helpers. |
| College Board, community college grant aid (E151) | B, read through NASFAA | **A** (E177): grant aid has covered tuition and fees for first-time full-time public two-year students since 2009-10; 2026-27 sticker price $4,210 | Read on the College Board's own page. |
| Nature FHA/VA study (E139) | B, read through UCSB news | **Not reached.** nature.com sends the request to a sign-in host this session cannot reach. | Stays B. |
| GAO crop insurance concentration (E156) | C, twice removed | **Not reached.** gao.gov refuses cloud sessions (Access Denied), like bls.gov. | Stays C. Try from a home connection. |

AARP's 11% (E096) was already read at the source on Dec 23 (PE-09 regraded A), and IQVIA (E170) stays B by design.

---

## 2. Right-of-center sources

Pass E had one right-of-center source (Heritage) and one center source (Niskanen). This pass adds four, all read at the source. Two add facts the model lacks, two argue against how Medianville frames a friction.

- **AEI Survey Center, *Disconnected* (2024; E178, E179; B).** Who you could call on. About two-thirds of adults have at least a couple of people who would give them a ride (66%) or help them move (65%); 60% could get a place to stay. Borrowing $200 from more than one person runs from 44% (high school or less) to 70% (college graduates). Living alone matters most when young: 18% of adults under 50 who live alone say no one would support them, against 4% of those who live with others. The report gives its sample (6,597 adults) but not its panel or weighting, so B.
- **AEI, Husock and Oleson, *Is Civil Society Becoming a Luxury Good?* (2021; E180; B).** Registered nonprofits are denser in upper-income neighborhoods in New York (about 67% more than in lower-income ones) and Texas (48% more), but not in California (lower-income areas have more) or Indiana (flat). County seats and isolated regional towns keep a full civil society at low incomes. That fits Medianville's Ashford and Crossroads better than a simple income gradient would.
- **Mercatus, Zywicki, *The Economics and Regulation of Bank Overdraft Protection* (2011; E181; C).** The case that an overdraft is also a bill that got paid: most customers never overdraw, most of those charged wanted the payment covered, and heavy users are marked by credit scores more than income. Its figures are bankers' polls and pre-2010 agency studies read through the paper, so C and no rate. It is filed as `contradicts` because every Medianville overdraft record is a friction.
- **Manhattan Institute, Winship (2016; E182; B).** The official poverty measure leaves out noncash benefits and tax credits, uses pre-tax income and counts cohabiting partners as two families; partly corrected, child poverty among single mothers in 2014 was 26%, not 45%. This is the right-of-center pair for CBPP's poverty figures that pass E section 6 flagged.

**Lens balance now.** Of the 160 sources: 55 government, 58 nonpartisan, 18 industry, 19 advocacy, 7 right, 3 center (counts from the `lens` column). Still light on the right, but each topic pass E called one-sided now has a counter-reading.

**Not reached:** AEI's Survey Center site (americansurveycenter.org) sits behind a Cloudflare check; its reports are mirrored on aei.org, which works. The Manhattan Institute's full reports are on a media host this session doesn't allow (media4.manhattan-institute.org).

---

## 3. Help by household type (thin spot)

The 2025 CEV microdata ([`../sources/derived/cev_help_by_household_2025.csv`](../sources/derived/cev_help_by_household_2025.csv), E174, E175) gives the first usable cut. Household type is built from the CPS roster with Medianville's names. Rates are per person 16 and older, weighted, and the national rows reproduce AmeriCorps' published figures exactly.

| Household type | Share of people 16+ | Volunteered through an organization | Helped neighbors in the year | At least monthly | Weekly or more |
|---|---|---|---|---|---|
| All | 100% | 30.6% | 54.3% | 35.9% | 10.0% |
| married_kids | 20.9% | **44.2%** | 61.8% | 42.0% | 10.9% |
| married_nokids | 32.5% | 32.0% | 60.6% | 39.8% | 9.9% |
| single_parent | 5.8% | 29.7% | 46.8% | 29.4% | 10.5% |
| alone | 17.8% | 25.3% | 51.3% | 34.6% | 11.7% |
| cohab_nokids | 4.5% | 21.7% | 47.3% | 29.6% | 6.7% |
| cohab_kids (298 respondents) | 0.9% | 22.9% | 46.8% | 33.4% | 10.4% |
| roommates | 2.5% | 20.7% | 36.5% | 24.0% | 7.1% |
| multigen | 9.0% | 20.4% | 45.1% | 29.0% | 9.0% |
| adult_child | 4.5% | 21.4% | 38.0% | 23.8% | 6.3% |
| other_family | 1.6% | 14.7% | 38.6% | 26.6% | 6.8% |

Other cuts in the same file: parents of children under 18 volunteer at 40.9% against 27.5%; people 55 and older volunteer slightly less (28.8% against 31.7%) but help neighbors more (61.0% against 50.2%); people outside metro areas help neighbors more (58.5% against 53.6%) and volunteer about the same.

**Reading it.** Children pull adults into schools, teams and congregations, so married parents volunteer most. Single parents are at the average for volunteering but below it for neighbor favors, which fits less spare time rather than less willingness. People living alone help neighbors about as often as anyone, and a little more often weekly. The lowest rates are in shared and multigenerational homes, where help may stay inside the household and the survey doesn't count it. These are associations, not causes: age, income and education travel with household type.

**What it doesn't give.** The CEV counts whether someone helped in a year, not hours on a day. Daily hours by household type still need the ATUS microdata (gap F-c, `sources/tools/atus_help_by_household.py`, waiting for the Mac).

---

## 4. Mutual aid (thin spot)

Still no probability-based national rate for mutual aid networks. What exists now:

- **GivingTuesday (E183, C):** 11–12% of U.S. adults said they took part in a mutual aid network in the year before fall 2020, from an online survey with a subsample of 152; participants skewed younger, people of color and Southern. A pandemic-year ceiling, not a rate.
- **CEV 2025 (E173, A):** 23.3% "took action with neighbors to do something positive for the community", a record. That is collective neighborhood action, broader than mutual aid.
- **SHED 2025 (E107, A, from pass E):** 22% of adults who struggled with bills got money from friends or family. Still the best-measured form of financial mutual aid.
- **AEI 2024 (E178, B):** 57% have more than one person who would lend them $200.

Pass E's call stands: model mutual aid as a kind of informal help and money from family and friends (PE-10, built in 2.4), not as its own rate.

---

## 5. U5 source gaps

### Volunteering by kind of organization: sourced

The CEV last asked which kinds of organization a volunteer served in 2017 ([`../sources/derived/cev_volunteer_org_kinds_2017.csv`](../sources/derived/cev_volunteer_org_kinds_2017.csv), E176). People can name several, and 54% named just one; their split is the closest thing to a "main kind".

| Kind | Volunteers naming it | One-kind volunteers | One-kind volunteers' hours | `VOL_KIND` now |
|---|---|---|---|---|
| religious | 38.9% | 29.2% | 35.5% | .33 |
| education or youth service | 42.1% | 25.5% | 19.5% | .25 |
| social or community service | 35.6% | 16.1% | 14.6% | .15 |
| hospital, clinic or health | 11.9% | 5.3% | 6.1% | .07 |
| all other kinds (civic, sport and arts, environment, public safety, other) | | 23.9% | 24.3% | .20 |

The simulator's split, an estimate until now, sits within four points of the people split and between the people and hours splits for religious organizations. No change is needed; the comment in `help_jobs.py` can now cite E176 instead of "an estimate to be checked".

### OEWS task wages for replacement value: sourced

Every help hour is valued at Independent Sector's $36.14 (E106). The design (section 4, D7) asks for task wages where the task is clear. bls.gov refuses cloud sessions and api.bls.gov's keyless quota was spent, so Jason downloaded the BLS release *Occupational Employment and Wages, May 2025* (USDL-26-0725) at home and shared it; its table 1 gives national wages for every occupation (S161, E184, A). The table is in [`../sources/derived/oews_task_wages_2025.csv`](../sources/derived/oews_task_wages_2025.csv).

| Help task in `help_jobs.py` | Occupation (SOC) | Median hourly | Mean hourly |
|---|---|---|---|
| School pickups, minding, watching a sick child | Childcare workers (39-9011) | $16.82 | $16.84 |
| Rides to work, the store, an appointment, the pharmacy | Shuttle drivers and chauffeurs (53-3053) | $17.93 | $19.17 |
| Eldercare: meals and medications, sorting pills, an errand | Home health and personal care aides (31-1120) | $17.21 | $17.36 |
| Comparison: all occupations | (00-0000) | $24.51 | $33.54 |

Home repairs ($23.84) and yard work ($18.82) are in the file too, for tasks the help jobs don't have yet. OEWS combines home health aides and personal care aides into one line, so eldercare gets one wage.

Organizational volunteering keeps $36.14: by construction it is an average replacement cost, and volunteer tasks are too varied for one occupation.

**What it would do.** The task wages are about half of $36.14 (the medians are 47–50% of it). Hands-on help to other households would be valued at roughly half its current figure: an estimate from the ratio, not a run. Two cautions: these are wages for paid work, not what the help is worth to the people helped, and OEWS leaves out self-employed and household-paid workers, who do much of this work for pay.

---

## 6. Rates a later run could change (not changed here)

| What | Now in the simulator | What the evidence says | Source |
|---|---|---|---|
| Who volunteers in a year (`VOL_FLAG`) | By age only: 31.2% at 16–54, 27.6% at 55+ | Varies by household type from about 15–21% (roommates, multigen, adult_child, other_family) to 44% (married with children); 2025 ages 31.7% and 28.8% | E174, E172 |
| Who helps neighbors in a year (`NBR_FLAG`) | 53% for everyone | 37% (roommates) to 62% (married); 61% at 55+ against 50% younger | E175, E173 |
| Kinds of organization (`VOL_KIND`) | .33/.25/.15/.07/.20 | Within four points; keep | E176 |
| Kin and neighbor ties for people living alone under 50 | Drawn like everyone else's | Thinner: 18% have no one to turn to | E179 |
| Replacement value per task (`REPLACEMENT_RATE`) | $36.14 for every task | Childcare $16.82, eldercare $17.21, rides $17.93 (medians); volunteering stays $36.14 | E184; section 5 |
| PE-06 and PE-07 targets | 31% (B) and 54% | 30.6% and 54.3%, both A | E172, E173 |

A household-type factor on `VOL_FLAG` and `NBR_FLAG`, scaled to keep the overall 31% and 54%, would be the smallest change. It would not add any race or language multiplier (the equity audit's ask of U5 stands). It belongs with the next full run, after Jason's go-ahead.

**Dec 23 (plan 2.5):** built as switches for the next run (`HELP_BY_HOUSEHOLD`, task wages in `sim/evidence/checks.py`), scaled within CEV's age groups so the age gap holds too; `VOL_KIND`'s comment now cites E176. Not published until the days are rebuilt. See the [scorecard](../sim/evidence/results/v2_evidence_run_trial_typed_days_2027/scorecard.md).

---

## 7. Still blocked from this session

| Host | Needed for | Status |
|---|---|---|
| www.bls.gov | BLS's 2015 "main organization" table (OEWS came from Jason's download) | Refuses cloud sessions; auto mode blocks workarounds |
| api.bls.gov | Not needed now | Allowed, but keyless quota spent |
| www.gao.gov | GAO-24-106086 (E156) | Access Denied to cloud sessions |
| idp.nature.com | Nature FHA/VA paper (E139) | Sign-in redirect not allowed |
| www.americorps.gov, americansurveycenter.org | Press release; ASCS methods | Bot checks; the same documents came from data.americorps.gov and aei.org |
| media4.manhattan-institute.org | Winship's full report | Not on the allowed list |
