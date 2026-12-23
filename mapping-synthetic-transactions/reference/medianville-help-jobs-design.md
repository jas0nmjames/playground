# Medianville help jobs: design (plan task U3)

December 15, 2026. Design only: nothing in `sim/`, the records or the tests changes here. Building the jobs is task U5.

This designs the jobs in which Medianville residents give time to people outside their own household: help to other households, organizational volunteering, informal help between neighbors and friends, and eldercare across households. It sets their Wednesday scale from research pass E (targets PE-01 to PE-12, findings E090 to E108) and from a new weekday cut of the ATUS microdata already in `sources/` (`sources/tools/atus_help_weekday.py`, section 2). Pass E itself is being added to `evidence/` separately; this file cites its ids and does not repeat its sources.

Figures marked *estimate* have no source behind them; they are proposals for Jason to confirm or replace.

---

## 1. Decisions to confirm

**Jason confirmed D4, D5, D6, D7 and D8 on Dec 15** (D5 on the condition that it is realistic: 79% is ATUS's own figure, E094, and it lands total eldercare at ATUS's 14% without tuning). He also asked for the weighting fix in section 8, which is done. D1–D3, D9 and D10 stand as proposed.

| # | Decision | Proposed | Why |
|---|---|---|---|
| D1 | Wednesday rate for help to other households (PE-01, PE-02) | **0.142 hours per person 15+, 7.15% helping** (≈11,350 hours and ≈5,710 helpers, counting travel) | 2025 level times the 2023–2025 weekday/all-days ratio (section 2) |
| D2 | Wednesday rate for organizational volunteering (PE-04, PE-05) | **0.108 hours per person 15+, 5.34% volunteering** (≈8,650 hours, ≈4,270 volunteers; travel recorded but not counted) | Same method. Replaces pass E's 9,400 hours, which was the rounded 7-day figure on 78,000 people |
| D3 | Day type to use | **Monday–Friday non-holiday**, not Wednesday alone | A Wednesday-only figure rests on 613 diaries in 2025 (2,233 pooled) and moves by ±25%; it is within noise of the weekday figure |
| D4 | Job categories | Keep `care_and_household.caregiving_visit` for eldercare across households; add `community.help_other_household` (relatives in another household), `community.neighbor_help` (friends and neighbors) and `community.volunteering` | Keeps the existing eldercare records and their links; splits pass E's single proposed category by relationship, so PE-07 and PE-09 can be checked |
| D5 | Eldercare ties | Raise the share of eldercare providers whose care crosses households from **49.5% now to 79%** (PE-08) by adding about 6,500 cross-household ties | Lands eldercare providers at ≈13.9% of people 15+, which matches ATUS's 14% (E094) without being tuned to it |
| D6 | Kin and non-kin split of informal help | *Estimate*: children 75% kin / 25% friends and neighbors; adults 60% / 40%; eldercare 89% / 11% (PE-09) | No source splits ATUS help by relationship (gap, section 9)  *Dec 23, 2026: ATUS who-was-there (gap F-d, `sources/derived/atus_help_who.csv`) gives 83% kin for children and 62% for adults; ATUS eldercare recipients are 76% relatives (all recipients) against AARP's 89% (main recipient).* |
| D7 | Replacement value (PE-11) | A context field on each record (`replacement_value`), **not** an amount column | Keeps every dollar total in the run unchanged and puts hours first, as plan principle 2 asks |
| D8 | Random stream | Draw help jobs from **their own seeded stream**, after the day's other jobs | Every existing record stays byte-identical, so v2's hand-written records and checks still line up |
| D9 | Annual checks (PE-06, PE-07) | Person-level yearly flags: 31% of residents 16+ are "volunteers this year", 54% "neighbor helpers this year" (10% of them frequent); only flagged people draw daily | One day can't show a yearly share; the flags make it checkable from persons.csv |
| D10 | Weekly shape over the typed-day year | Day-type factors from the same microdata: help ×0.94 weekdays, ×1.25 Saturday, ×0.95 Sunday; volunteering ×0.94, ×1.20, ×1.12 | The weighted year then returns the 7-day ATUS averages |

Two findings outside this task's scope are in section 8: the v2 caregiving and start-hour tables were built with a weight that is −1 for 2021–2025 (so they are unweighted), and the eldercare share above.

---

## 2. The weekday rate

### Method

`sources/tools/atus_help_weekday.py` (standard library only) reads the ATUS activity summary files already downloaded to `sources/raw/atus_microdata/` and writes `sources/derived/atus_help_weekday.csv`: hours per person per day, share doing any, hours per doer, and approximate standard errors, by activity group, day type and age band, for two samples:

- **2025 alone** (`atussum-2025.zip`, weight TUFINLWGT, 6,146 diaries). This is the year Jason chose on Dec 14.
- **2023–2025 pooled** (`atussum-0325.zip`, weight TUFNWGTP, 22,363 diaries). Three times the sample, used only for the weekday/all-days ratio.

The groups follow table A-1's rows, which the script reproduces for 2025:

| Group | ATUS codes | Script, 2025, all days | Table A-1 2025 (pass E) |
|---|---|---|---|
| Help to other households | 04 + travel 1804 | 0.1505 h, 7.62%, 1.975 h per helper | 0.15 h, 7.6%, 1.97 h (E090) |
| Volunteering (organizational and civic) | 15 + 1003, no travel | 0.1146 h, 5.34%, 2.147 h per volunteer | 0.12 h, 5.3%, 2.18 h (E091) |

The volunteering row lands 0.005 h under A-1's rounded 0.12; the "Volunteer activities" sub-row (code 15 only) matches exactly (0.1136 h, 5.24%, 2.17 h against A-1's 0.11, 5.2%, 2.17).

**Weekday adjustment.** The Wednesday figure is the 2025 level times the pooled ratio of Monday–Friday non-holiday days to all days:

| | 2025 all days | Pooled ratio, weekday ÷ all | **Wednesday target** | In Medianville (79,911 people 15+) |
|---|---|---|---|---|
| Help, hours per person | 0.1505 | 0.1539 ÷ 0.1631 = 0.944 | **0.142** | ≈11,350 hours |
| Help, share helping | 7.62% | 7.70 ÷ 8.21 = 0.938 | **7.15%** | ≈5,710 helpers |
| Help, hours per helper | 1.975 | | 1.99 | |
| Volunteering, hours per person | 0.1146 | 0.1073 ÷ 0.1136 = 0.945 | **0.108** | ≈8,650 hours |
| Volunteering, share volunteering | 5.34% | 4.93 ÷ 4.93 = 1.00 | **5.34%** | ≈4,270 volunteers |
| Volunteering, hours per volunteer | 2.147 | | 2.03 | |

The 2025 file read directly gives almost the same weekday answer (help 0.148 h and 7.15%; volunteering 0.114 h and 5.53%), so the pooled ratio mostly smooths noise.

**Range for the target rows.** Help 0.13–0.15 h (≈10,400–12,000 hours); volunteering 0.09–0.12 h (≈7,200–9,600 hours). The low end of volunteering is the Wednesday-only figure (pooled 0.091 ± 0.014 h); the high end is the 7-day figure. CEV's 0.056 h (≈4,500 hours) stays a floor, as pass E set it.

**Population.** The baseline run has 79,911 people 15+ (78,781 aged 16+), from `persons.csv` in `data/medianville_2027-03-03.zip`. Pass E used 78,000.

**Why not Wednesday alone.** The 2025 Wednesday diaries give help 0.166 ± 0.052 h and volunteering 0.095 ± 0.025 h: one is above the weekday figure and one below, and neither difference is larger than its standard error. Pooled Wednesdays are 0.147 and 0.091. Midweek has no known mechanism that would move help to other households; for volunteering, the lower Tuesday–Thursday figure (0.097 pooled) may reflect Monday and Friday school and church events, but it is within about one standard error. Section 9 lists it as a check for later.

**Standard errors.** Approximate: the replicate weights were not downloaded, so each SE is the weighted-mean SE with Kish's effective sample size.

### What the split looks like on a weekday (pooled 2023–2025, Monday–Friday non-holiday)

| Group | Hours per person | Share doing any | Hours per doer |
|---|---|---|---|
| Care and help for children of other households (0401–0403) | 0.054 | 2.8% | 1.91 |
| Care and help for adults of other households (0404–0405) | 0.058 | 5.2% | 1.12 |
| Travel for help (1804) | 0.042 | 6.0% | 0.70 |
| Volunteering (15) | 0.106 | 4.8% | 2.21 |
| Travel for volunteering (1815) | 0.013 | 2.7% | 0.50 |
| Religious activities (14), context only | 0.078 | 6.7% | 1.17 |

Help to adults is mostly short and frequent (about an hour), and help with children is longer (about two hours). Travel is a quarter of help time, so it has to count toward PE-01.

### By age (pooled, weekday)

| Age | Help: hours per person | Help: share | Volunteering: hours per person | Volunteering: share |
|---|---|---|---|---|
| 15–19 | 0.059 | 6.9% | 0.248 | 10.3% |
| 20–24 | 0.120 | 7.6% | 0.047 | 1.9% |
| 25–34 | 0.041 | 3.9% | 0.048 | 2.0% |
| 35–44 | 0.089 | 5.2% | 0.057 | 4.1% |
| 45–54 | 0.172 | 8.3% | 0.068 | 4.2% |
| 55–64 | 0.269 | 11.0% | 0.081 | 4.1% |
| 65+ | 0.243 | 10.1% | 0.204 | 7.9% |

Volunteering is U-shaped (PE-12, E092), and more so on weekdays: teenagers' school-linked service and retirees carry it. Help to other households rises with age and peaks at 55–64, when grandchildren and aging parents both live elsewhere. Age-band figures for 15–19 and 20–24 rest on 350–420 diaries each.

### When in the day (weekday episode start hours, pooled; `sources/derived/atus_help_start_hours.csv`)

| Start | 6–9 | 9–12 | 12–15 | 15–18 | 18–21 | 21–24 |
|---|---|---|---|---|---|---|
| Help to other households | 13% | 18% | 21% | 25% | 16% | 5% |
| Volunteering | 11% | 21% | 21% | 21% | 20% | 5% |

On weekends volunteering moves to the morning (52% start 6–12). Weekday help peaks after school, which is when other families' children are picked up and minded.

---

## 3. The four jobs

All four are `non_monetary_job` records with `lens_tags` including `community` (new; it must be added to `LENS_TAGS` in `sim/tests/test_checks.py` in U5) and, where relevant, `family_care` or `aging`. Each carries `time_minutes` for the hands-on time and its own travel (`travel_miles`, `travel_mode`, travel minutes in context), and counts toward PE-01 with its travel. Volunteering travel is recorded the same way but is not counted toward PE-04, because table A-1's volunteering row leaves it out.

### 3.1 Cross-household eldercare: `care_and_household.caregiving_visit` (existing, widened)

- **Today.** 1,118 visits, 1,691 hours, from 2,277 people whose `care_for` crosses households; each visits with probability 0.34 a day (`day_c.py`, caregiving block).
- **Change.** Add about 6,500 cross-household eldercare ties at population time (D5), mostly adult children aged 45–70 to a parent 70+ living alone or with a spouse, and 11% to non-relatives (PE-09). Lower the daily visit probability for the new ties to about 0.15 (*estimate*; ATUS says 28% of eldercare providers give some eldercare on a given day, much of it by phone or alongside other activities, which the diary's primary-activity totals leave out).
- **Wednesday budget.** About **2,600 hands-on hours** (≈+900) from about 1,700 visitors.
- **Records.** Unchanged in form. Phone check-ins stay out of the hours (secondary care; pass E caution under E094).

### 3.2 Help to relatives in another household: `community.help_other_household`

- **What.** Minding grandchildren, nieces and nephews (after-school and sick-day cover); driving a relative to work or the shops; helping an adult child move, fix a car or fill in forms; cooking or shopping for a relative who is not frail enough to count as eldercare.
- **Who.** People 15+ drawn by the weekday age profile in section 2, from those with a kin tie to another household (section 5). Men and women at near-equal rates (E090: 7.5% and 7.7%). People with a disability at about 0.7 times the rate (E101: 13% of the population, 9% of volunteers; applied to help as an *estimate*).
- **Wednesday budget.** About **4,030 hands-on hours**: ≈2,990 with children (75% of the 3,990 child hours) and ≈1,040 with adults (60% of the 1,730 adult hours left after eldercare). About 2,500 helpers.
- **When.** Section 2's start-hour profile; child care anchored to the school day's end (14:30–18:30) and to a sick child's day where `stayed_home_with_sick_child` would otherwise have been the outcome (section 6).
- **Job statement (draft).** "When my family in another home needs a hand, I want to give them my time, so I can keep them going through the week."

### 3.3 Help between friends and neighbors: `community.neighbor_help`

- **What.** Short favors and longer help between non-relatives: a ride to an appointment or the pharmacy, a school pickup arranged with another parent, minding a neighbor's child for an hour, carrying groceries, shoveling or yard work, looking in on an older neighbor, helping with a phone, a form or a repair. Money lent or given goes in 3.5.
- **Who.** Only people flagged as neighbor helpers this year (D9). Mostly the same district, and the same block where the block model allows it; no rural multiplier (E103 finds rural adults no more likely to volunteer, and plan principle 4 warns against the "close-knit rural" stereotype).
- **Wednesday budget.** About **1,690 hands-on hours**: ≈1,000 with children, ≈690 with adults. About 1,590 helpers, many for under an hour.
- **Links.** The helper's side of `care_and_household.pickup_arranged_with_someone_else` (693 records on March 3, which record only the parent's call) becomes a `community.neighbor_help` record with `related_record_id` pointing to it, where the other adult is in another household.
- **Job statement (draft).** "When someone nearby is stuck, I want to lend a hand, so I can keep the street a place where people look out for each other."

### 3.4 Organizational volunteering: `community.volunteering`

- **What and where.** Volunteering through an organization that already exists in `orgs.py`. Wednesday anchors that the city already has:
  - about 110 congregations with a **midweek service Wednesday evening** (church hours `Su,We`): teaching, meals, music, set-up. ATUS religious activity is 0.090 h on pooled Wednesdays against 0.078 on weekdays overall.
  - the four **Wednesday food-pantry distributions** (10:00–18:00) and the Three Rivers Food Bank's sorting shifts.
  - **Medianville Free Tax Help** (VITA): March 3 is in tax season, Monday–Saturday.
  - **Senior Services** home-delivered meals (late-morning drivers), Gentle Harbor Hospice and the hospitals' volunteer desks.
  - schools, Head Start, the after-school clubs and the two volunteer youth leagues (16:00–20:00 coaching).
  - the civic and other nonprofits (United Fund, Homefront Builders, Literacy Council, Animal Rescue League, New Arrivals Welcome Center), plus civic participation (code 1003: board and council meetings).
- **Split by kind of organization.** *Estimate, unverified*: religious 33%, education and youth 25%, social and community service 15%, health and seniors 7%, civic and other 20%. These are the shares of volunteers by main organization from BLS's last volunteering supplement (September 2015) as recalled, not read in pass E; a research pass should check them before they set a rate.
- **Who.** Only people flagged as volunteers this year (D9), by the weekday age profile (U-shaped, PE-12). The share is near-flat by age in the CEV (E101: 29% for 16–54, 27% for 55+), so the yearly flag is near-flat and the daily draw carries the U shape: retirees and students volunteer more often, not more of them at all.
- **Wednesday budget.** **≈8,650 hours from ≈4,270 volunteers** (2.03 h each), plus ≈1,070 hours of travel recorded but not counted. Shifts of 1–4 hours, longer for pantry and VITA days.
- **Job statement (draft).** "When an organization I believe in needs hands, I want to give a few hours, so I can help the people it serves."

### 3.5 Money from friends and family (PE-10)

Not one of the four jobs, but it is the best-measured financial help between households (E107), and its home is with them: when a household in the run falls short on a bill, it gets money from a relative or friend with probability 22% a month (27% with no $500 cushion, 11% with one). The transfer is a person-to-person payment record (cash or a payment app) from the helper's household, linked to the shortfall by `related_record_id`. U5 should convert the monthly probability to a daily one against the run's shortfall records.

---

## 4. Wednesday budget at a glance

| Job | Hands-on hours | People | Counts toward |
|---|---|---|---|
| Cross-household eldercare (existing + widened) | ≈2,600 | ≈1,700 | PE-01, PE-02, PE-08, PE-09 |
| Help to relatives in another household | ≈4,030 | ≈2,500 | PE-01, PE-02 |
| Help between friends and neighbors | ≈1,690 | ≈1,590 | PE-01, PE-02, PE-07 |
| Travel for the three above | ≈3,030 | | PE-01 |
| **Help to other households, total** | **≈11,350** | **≈5,710** (some help twice) | PE-01 0.142 h, PE-02 7.15% |
| Organizational volunteering | ≈8,650 | ≈4,270 | PE-04 0.108 h, PE-05 5.34%, PE-06, PE-12 |
| Travel for volunteering (not counted) | ≈1,070 | | |

About 9,000–10,000 new records on March 3. Today's cross-household records already cover 1,804 hands-on hours from 1,141 people (1,691 of them caregiving visits).

**Replacement value (D7).** Each record carries `replacement_value` in context: hours times $36.14 (E106) for volunteering and general help, or the OEWS May 2025 task wage already in `sources/` where the task is clear (childcare worker, home health aide, maintenance). At $36.14 the day's volunteering is about $313,000 and help to other households about $410,000, both estimates. It is shown after the hours and labeled as an estimate.

---

## 5. Where the ties come from

The population has cross-household ties only through `care_for` (`population.py`). U5 adds, on the help stream (D8):

- **Kin ties.** For each adult, 0–3 relatives in other Medianville households: parents and adult children, grandparents and grandchildren, siblings. Most in the same district (60%, as the existing `care_for` code does), the rest anywhere. *Estimate*: no source on how many relatives live in the same town was read.
- **Neighbor ties.** For each person flagged as a neighbor helper (D9), 2–5 households in the same district, preferring the same block.
- **Yearly flags.** `volunteer_year` for 31% of residents 16+ (PE-06), and `neighbor_helper_year` for 54% (PE-07), of whom about 10% of residents are frequent helpers (a few times a week). The daily draw for flagged volunteers is then about 17% (4,270 of ≈24,400); this implies about 64 volunteer days and 130 hours a year per volunteer, against the CEV's 70 hours (E099). That is the ATUS–CEV gap pass E describes, kept on purpose under decision 3 of Dec 14.

These go in `persons.csv` as new columns so the yearly checks can read them.

---

## 6. Frictions and counterparts

Help is the counterpart pass E asks for (`relation_to_sim = counterpart`): it is what absorbs frictions the run already has. So about a third of help records (*estimate*) should be responses linked by `related_record_id`, the rest routine:

- **Pickup arranged with someone else** → the other parent's `community.neighbor_help` record (3.3).
- **Sick child, parent must work** → a grandparent's or neighbor's `community.help_other_household` / `community.neighbor_help`; `stayed_home_with_sick_child` falls in proportion.
- **Car broken or bus cancelled** (PE-25's 3% of trips) → a ride from a relative or neighbor, where the run would otherwise record a missed appointment.
- **Bill shortfall** → money from family or friends (3.5).

Help also has its own frictions, as caregiving visits already do: a helper whose shift runs long gets a `failed_attempt` (`caregiving_conflict`, `schedule_volatility`), and travel over 24 miles takes `distance`. No new friction tags.

---

## 7. Targets for `evidence_targets.csv` (for U5 to add)

| Proposed | Metric | Unit | Low | High | Check | Evidence |
|---|---|---|---|---|---|---|
| PE-01 | help to other households, hands-on plus travel | hours per person 15+, weekday | 0.13 | 0.15 | range | E090; this file, section 2 |
| PE-02 | people helping another household | share of people 15+, weekday | 6.6% | 7.7% | range | E090 |
| PE-03 | hours per helper | hours | 1.8 | 2.2 | range | E090 |
| PE-04 | organizational volunteering, no travel | hours per person 15+, weekday | 0.09 | 0.12 | range; never below CEV's 0.056 | E091, E098 |
| PE-05 | people volunteering | share of people 15+, weekday | 4.8% | 5.9% | range | E091 |
| PE-06 | residents 16+ flagged as volunteers this year | share | 28% | 31% | persons.csv | E098, E101 |
| PE-07 | residents 16+ flagged as neighbor helpers this year | share | 52% | 54% | persons.csv | E097 |
| PE-08 | eldercare providers whose care crosses households | share | 79% | 81% | persons.csv | E094 |
| PE-09 | caregivers caring for a non-relative | share | 9% | 13% | persons.csv | E096 (A since Dec 23, 2026: read at the source) |
| PE-10 | households short on a bill that get money from family or friends | share per month | 11% | 27% | month run | E107 |
| PE-12 | volunteering by age, weekday | hours per person | U-shape: 15–19 and 65+ above 0.15; 25–34 below 0.07 | | shape | E092; section 2 |

Over the typed-day year, the D10 day-type factors should return the 7-day figures: help 0.14–0.16 h, volunteering 0.11–0.12 h.

---

## 8. Findings outside this task

1. **The v2 ATUS tables were unweighted (fixed Dec 15, Jason's go-ahead).** `sources/tools/atus_caregiving.py` and `atus_hours.py` weighted 2023–2025 rows by `TU20FWGT`, but in the 2003–2025 multi-year files that weight is −1 for every row from 2021 on (it is the 2020-only weight; `TUFNWGTP` is the one for those years). Each "weighted" mean was an unweighted one, which showed as a 65+ population share of 34.9% (now 21.9%). Both scripts now use `TUFNWGTP` and their tables are rebuilt. What moved:
   - **At-home caregiving (T07):** 2.58 → 2.73 minutes per person, so the target is now about 3,630 hours (range 2,900–4,360, was 2,750–4,130).
   - **Caregiving visits (T15):** the bounds fall from 1,220–6,250 to 1,070–5,160 hours.
   - **v2's published runs stay in range on both** (T07 3,469, T15 1,725 over the weighted year), so no verdict changes.
   - **Start hours:** profiles move by a total variation of 0.02–0.05 for shopping and gas and up to 0.18 for banking and care.
   - **Left for U5, because the v2 simulator is frozen for its published runs and hand-written records:** `CARE_AT_HOME_CARING_SHARE` in `day_c.py` should go from 0.44 to 0.39 (0304 doers ÷ 0304 + 0305 doers: 2.18% ÷ 5.58%), and `SHOP_HOURS` and `GAS_HOURS` in `config.py` should be refit to the reweighted start hours.
2. **Eldercare is half as cross-household as it should be.** 49.5% of eldercare providers in the run care for someone in another household, against 79% in ATUS (PE-08). D5 addresses it.

---

## 9. Gaps

- **Kin and non-kin split** of help (D6), and **how many relatives live in town**: no source read.
- **Volunteering by kind of organization** (3.4): recalled, not read; needs a source.
- **Help by household type** (pass E gap): none of the jobs vary by parents or single adults beyond what time slots allow.
- **Wednesday-specific volunteering**: the pooled Wednesday is 0.091 h against 0.107 for weekdays, within about one standard error. If later years keep it below, the target could move to the Tuesday–Thursday figure.
- **Storm and heat days**: the plan expects more help after storms; ATUS cannot show it (storm days are too few). The typed storm day could take a multiplier from a source a later pass finds.
- **ATUS 2025 shutdown gap**: diaries from October 1 to November 12, 2025 are missing (E090); the pooled ratio covers those months from 2023–2024.
