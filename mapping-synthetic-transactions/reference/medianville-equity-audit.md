# Medianville equity audit: do the sources capture who they should?

December 16, 2026. This is plan step I1 (the source bias audit) from [the equity audit and data gaps plan](medianville-equity-audit-and-data-gaps-plan.md). It is the first section of the equity audit reference doc (decision E2); I2b's disparity table is section 5 below. Nothing in `sim/`, the records or the tests changed.

**What was done.** `sources/bias_audit.csv` has one row for each of the 52 downloadable datasets in `sources/manifest.csv` and each of the 151 evidence sources in `evidence/sources.csv` (203 rows). `evidence/evidence.csv` gained three tags and a "who is described / who is missing" note on each of the 158 findings. `evidence/quotes.csv` gained two speaker columns.

**How far to trust the ratings.** They come from each source's recorded fields (type, method, sample, population, lens) and from the published design of the large federal surveys. The raw files are not in git, and no source was re-read for this audit. Where a split could not be confirmed from either, the cell says `verify`, not yes or no. 71 of 151 evidence sources carry `verify` on race, because their method line doesn't say. Nothing here is a figure about a group; the one place a number appears, the counts, comes from the CSVs.

## 1. What the audit found

**What's working.**

- The household surveys behind the run's biggest anchors can be cut by group. Of the 42 downloaded datasets, 9 can be split by race and ethnicity (ATUS, SHED, the Consumer Expenditure Survey, the SCF, MEPS, the FDIC survey, RECS and the American Housing Survey) and 4 more partly, 6 by sex, 5 by disability, and 3 by nativity or language (SHED partly, SNAP quality control partly, NAWS fully). Fifteen of the 42 could set a rate by group; today almost all set only an overall rate. Many of the 'no' cells are calendars, price lists and weather files, which have no people to split.
- The evidence base leans on public and independent sources. Of 151 sources, 56 are nonpartisan and 52 government, against 19 advocacy and 18 industry. Industry and advocacy sources are marked `interested_party` in the CSV so a reader can weigh them.
- Five evidence sources already give rates by group: the ALICE report (S52), the volunteering supplement (S72, S75), the National Health Interview Survey on caregiving (S77) and the CBPP poverty analysis (S100).
- History is represented. E139 to E141 and E158 show race acting as a mechanism (who got FHA and VA loans, who got the GI Bill's benefit, who got extension services). That is the evidence v3's mechanisms (I4) will need; it doesn't need a new research pass.

**What's breaking.**

- **The group cuts exist but aren't used.** SHED, the FDIC survey, the SCF and ACS PUMS can all report by race, and the plan's group targets (I2a) come from them. The run uses SHED, SCF and others only as overall rates.
- **No downloaded source covers nativity or language well.** Only the farmworker survey (NAWS) covers it fully among the 42 fetched. ACS PUMS and SIPP would, and neither is fetched yet. Nobody in the data is described as limited-English except in E004 and E083.
- **Who a survey can't see.** The surveys here are built on households with addresses. People with no address, in institutions, with no credit file, or who avoid surveys and banks are outside most of them. The credit-panel and fraud-report sources (NY Fed, FTC, IC3) have no race or sex fields at all. Reported counts (FTC, IC3, CFPB complaints, housing complaints) are floors, because most harm is never reported.
- **Small groups.** Native households are folded into "other" in the SCF public file and carry wide margins in the FDIC survey. The run's 568 American Indian and Alaska Native residents (bucket I4) will only support rates from sources that publish them directly.
- **Interested parties in the rates.** Of 151 evidence sources, 19 are advocacy and 18 industry, and 9 are an agency reporting on itself (the MARTA punctuality KPI counts up to five minutes late as on time; Treasury reporting its own payments; the CFPB as plaintiff in S151, whose record holds allegations, not findings). Right and center policy groups are 6 of 151. Pass E's note on lens balance (gap F-i) stands.
- **Two sources aren't what they look like.** S143 (CivicScience) is a self-selected online poll, the weakest survey in the set. S40 (a rider survey) is not random, as its own record says; its bilingual design is a strength.

## 2. Coverage of the findings and quotes

Counted over all 158 findings (E168 to E171, added by PR 213, name no group) (the `finding_paraphrase`, the person type and the figure) and the 25 quotes. "Names" means the finding mentions the group; "gives a figure" means the finding records a number for that group.

| Group | Findings that name it | Findings that give a figure for it | Notes |
|---|---|---|---|
| Black people | 7 (E010, E014, E095, E139, E140, E141, E158) | 3 (E095, E139, E140) | E010 and E014 say Black households are more affected but record no group figure; the FDIC report has the rate, so a recorded addendum would fix E014 |
| Hispanic or Latino people | 3 (E014, E095, E102) | 1 (E095) | |
| Asian people | 2 (E095, E102) | 1 (E095) | |
| Native people (American Indian, Alaska Native) | 0 | 0 | The largest gap. No finding names them, though the run has 568 residents and the FDIC reports a group rate |
| White people, named as a group | 3 (E095, E132, E140) | 2 (E095, E140) | |
| Immigrant, limited-English or guest-worker people | 4 (E004, E083, E087, E088) | 1 (E083, a count) | Three of four are about language or the H-2A program; nothing on immigrants' own banking, fees or documents |
| Women | 4 (E053, E090, E093, E095) | 3 (E090, E093, E095) | |
| Men | 4 (E090, E093, E095, E140) | 3 | |
| Single parents or single mothers | 2 (E014, E081) | 1 (E081) | Phrased as household type, not by the parent's sex |
| Disabled people | 11 (E014, E041, E050, E051, E053, E054, E095, E101, E117, E136, E145) | 3 (E101, E145, E095) | |

New tags (evidence files only, decision E4): `race_ethnicity` on 11 findings (E010, E014, E095, E102, E131, E132, E134, E139, E140, E141, E158), `gender` on 4 (E090, E093, E095, E140) and `immigration` on 4 (E004, E083, E087, E088). `immigration` covers nativity, citizenship, limited English proficiency and guest-worker status. No tag went on a record.

**Quotes.** 0 of 25 quotes state the speaker's race or ethnicity, and 0 state their gender in the record. The new `speaker_race_ethnicity` and `speaker_gender` columns say "not stated in the record" for all 25. They are to be filled only where the source states it; names do not count. That means rereading the 25 articles, which is not done here.

## 3. What this means for the next steps

- **I2a (group targets).** Feasible now for unbanked by race (FDIC), the $400 emergency by race and sex (SHED), net worth and ownership by race (SCF). Median income by race needs ACS PUMS or the Census tables; PUMS is not fetched.
- **H1's representation checks (plan section 2.3)** can use the new `race_ethnicity`, `gender` and `immigration` tags to see which groups the evidence speaks to.
- **Second research pass (group E).** Priorities from this audit: Native households (FDIC and SHED group rates, tribal and reservation banking), immigrant and limited-English households' experience, and the experience of women within a household type. Industry and advocacy sources are already well represented; independent and academic ones for these groups are not.
- **Fetch next:** ACS PUMS (the only source with all five splits and pay gaps within an occupation), then SIPP. Both are marked `to_fetch` in the manifest.
- **Group findings still to read:** the 71 `verify` cells in the evidence sources need a source read to resolve; the 25 quotes need speaker details if the source gives them.

## 4. Columns in `sources/bias_audit.csv`

`kind` (dataset or evidence_source), `id`, `name`, `publisher`, `made_by` (publisher type for datasets, the lens from `sources.csv` for evidence), `unit_measured`, `how_selected`, `who_is_undercounted_or_missing`, five `splits_*` columns (yes, partly, no, or verify), `use_rating_now` and `use_rating_possible` (sets a rate by group, sets an overall rate, texture only, history or background, or rule or calendar), `interested_party`, `check_basis` and `notes`. `use_rating_possible` for an evidence source says whether its data could set a group rate (yes as "sets a rate by group", no, or verify).

## 5. Group targets and the disparity table (steps I2a and I2b)

Added Dec 16. Read the numbers as what the run says about itself: **the run these sections describe drew each household's race from its district and never read it again** (that changed on December 28; see [5.6](#56-the-final-rebuild-dec-28)), so every gap by race below comes from where each group lives and from income, not from a race term. That is the decision E1 baseline (race is a label in v2; mechanisms in v3). Nothing in `sim/`, the published runs or the records changed. The numbers come from `tools/equity_audit.py`, which only reads the published v2 zips, and are in [`evidence/equity-audit/`](../evidence/equity-audit/) (full tables in `disparity_tables.md`, the groups by cut in the two CSVs). The weighted year averages the 18 typed days by the number of 2027 days each stands for (365 in all). A household's race and sex are those of its head. Group quarters (dorms, nursing homes, jails, shelters) have no head and are reported on their own lines.

### 5.1 Group targets (I2a)

[`evidence/group_targets.csv`](../evidence/group_targets.csv) holds 17 targets, each marked `gap` (the run is expected to miss it until v3), `open` (the value still has to be read from a table) or `no_run_measure` (the ledger can't measure it). It lives outside `sim/` for now because the simulator and its target file are being changed in the U6 rebuild; moving the rows into `sim/evidence_targets.csv` and having `checks.py` report them is a small follow-up once U6 lands. `evidence/equity-audit/group_target_gaps.csv` sets each target beside the run.

| Measure (group) | Real figure | Run, weighted year | Run minus real |
|---|---|---|---|
| Unbanked households, White non-Hispanic | 1.9% (FDIC 2023) | 4.0% | +2.1 points |
| Unbanked, Black non-Hispanic | 10.6% | 4.1% | -6.5 |
| Unbanked, Hispanic | 9.5% | 4.5% | -5.0 |
| Unbanked, American Indian or Alaska Native | 12.2% | 2.5% (243 households) | -9.7 |
| Could not cover $400 in cash, White | 27% (SHED 2025, adults) | 34.9% | +7.9 |
| Could not cover $400, Black | 60% | 36.7% | -23.3 |
| Could not cover $400, Hispanic | 54% | 36.0% | -18.0 |
| Could not cover $400, Asian | 23% | 37.5% | +14.5 |
| Median household income, Hispanic | $70,950 (CPS ASEC, 2024 dollars) | $77,058 | +$6,108 |
| Median household income, all | $83,730 | $78,016 | -$5,714 |

How to read it. The FDIC figures are quoted in the plan doc, not re-read for this table. The SHED figures are 100 minus the share who could cover $400 (73, 40, 46, 77 and 63 for White, Black, Hispanic, Asian and all adults), read on Dec 16 from the Federal Reserve's published table by a summarising fetch tool, so check them against the table before they go in the evidence checks. SHED counts adults and cash or equivalent; the run counts households and liquid balances, so the comparison is close but not exact. The run is flat across groups where the real figures are not: **Black and Hispanic households, and American Indian and Alaska Native households, look better off in the run than in the surveys, and Asian households look worse.** Median net worth by race (the SCF's $332,000 for white families against $37,000 for Black families, as quoted in the bucket doc) cannot be tested at all, because the ledger holds liquid money only (I4).

Still open, with the source to read: unbanked for Asian households (FDIC table); $400 emergency by sex (SHED microdata, which isn't in git); median income for Asian, White non-Hispanic and Black households (Census P60-286 tables; the story page prints only percent changes); home ownership by race (SCF).

### 5.2 What the disparity table shows (I2b)

Weighted year, households headed by each group:

- **Race.** Unbanked is 2.5% to 4.7% in every group, "cannot cover $400" 34.6% to 37.5%, and the share of households with a failed or abandoned record 5.6% to 6.8%. Failed or abandoned records per attempt are 1.5% to 1.8%. The largest gap is ALICE or poverty: 43.7% of Black households and 40.5% of white households, and ownership 58.3% against 67.8%. Both come from district. American Indian or Alaska Native households number 243, above the 200-household small-sample line but thin; read their rates with care.
- **Sex and household type.** Household type matters far more than the head's sex. Single-parent households have the highest failure rates per attempt (2.5% with a woman at the head, 2.3% with a man) and the lowest incomes (median about $45,000 and $49,000), and 53% of them could not cover $400. Women living alone have the lowest median income ($39,217) and 56.5% in ALICE or poverty, against $45,615 and 49.0% for men living alone. I haven't traced the cause. The run has no wage gap by sex; its sex terms are Social Security amounts (0.90 for women and 1.07 for men), some purchase habits and rules for women with young children, and the age mix of each household type will matter too.
- **District.** D3 is the best off (median income $103,536; 29.1% cannot cover $400; 1.4% failed per attempt). D1 and D2 are the worst (about $71,500 and $72,600; 38.0% and 38.6%; 1.8%).
- **Language.** Households whose first language is not English fail at the same rate per attempt as English-speaking ones (1.7% each), and make the same number of attempts (4.1). The earlier note that they fail slightly less often (7.1% against 7.5% of households, section 2.1) does not show up per attempt.
- **Internet.** Households with no home internet or mobile-only fail more often per attempt (2.1% against 1.6% with internet), and make fewer attempts (3.5 for none, 3.9 for mobile-only, 4.2 with internet). That is why the earlier household-level figure showed them failing less often: fewer attempts, not fewer failures per attempt.
- **Group quarters.** Jails, shelters, residential treatment and H-2A housing are mostly small samples or have almost no records, so their rows tell us little about outcomes. They are shown so nobody concludes the audit left out the people with the least.

What's working: the run's failure rate by group is steady, and where it varies, it varies with income and household type in the direction the evidence shows (single parents, people living alone, and households without internet are the hardest hit). What's breaking: the same steadiness is the finding. A real city shows large gaps by race at the same income, and the run shows none.

### 5.3 What is not done

- The disparity table in `summary.md` (I2c, decision E5) is not written, because that changes simulator output and waits for a run.
- The March month is a release download (`data/runs/manifest.json`), so the table covers the baseline day and the weighted year only.
- Per-attempt and per-household columns are shown side by side because the plan asks for both; neither has a confidence interval.
- The disparity table should be run again on any later rebuild. It was run on the U6 rebuild and on the Dec 23 rebuild (PR 253) on Dec 24; see 5.4.

### 5.4 Before and after the rebuilds (Dec 24)

The published days have been rebuilt twice since 5.2 was written: on Dec 16 (U6, help between households) and on Dec 23 ([#253](https://github.com/jas0nmjames/playground/pull/253), plan 2.4: help text that fits its record, money from family after a bill shortfall, sick children covered by a relative or neighbor). The disparity table was run on all three states, and `tools/equity_audit.py` now also measures help between households by group (the equity half of H1 that the [U5 scorecard](../sim/evidence/results/v2_u5_help_typed_days_2027/scorecard.md) left to this audit). Nothing in `sim/`, the records or the published days changed.

Files: [`evidence/equity-audit/before_after.md`](../evidence/equity-audit/before_after.md) (every group, three states, made by `tools/equity_compare.py`), the current tables in `evidence/equity-audit/`, and the two earlier states in `evidence/equity-audit/history/`. The Dec 16 state reproduces the tables in 5.1 and 5.2 exactly. The earlier days were read from git (`git archive <commit> data/runs` into a folder, then `tools/equity_audit.py --root <folder>`): `c9e1a953` for Dec 16 and `e448ba7f^` for Dec 23 before the rebuild.

**What changed in PR 253: nothing by race, district or language beyond noise.** Every rate in the weighted year moved by less than a tenth of a point for every race, district and language group, except fees per household for American Indian or Alaska Native households ($7.20 before, $5.22 after; $3.76 on Dec 16). That group is 243 households, and its fee total on a day turns on two or three fees of a few hundred dollars, so its fee rate swings with each redraw; read it as noise, not a change. The other fee swings marked "apart" in `before_after.md` (Multiracial or other, some small household types) are the same kind. Unbanked, ALICE or poverty, ownership, cannot cover $400 and median income are identical across all three states: the rebuilds drew the same households and the same balances, so section 5.1's gaps against FDIC, SHED and Census stand as they were. "Cannot cover $400" did not move when PR 253 added money from family after a bill shortfall, because that column is read from the household ledger's balances, not from the day's records.

**What U6 changed (Dec 16 to Dec 23, before PR 253).** Help between households went from almost none (caregiving visits only, 0.03 visits given per household a day) to 0.27 given and 0.15 received, and every group gained the same amount:

| Group (weighted year, after PR 253) | Help visits given per household | Received | Hours received | Help that fell through |
|---|---|---|---|---|
| All households | 0.27 | 0.15 | 0.21 | 4.5% |
| By race of the head (range) | 0.24 to 0.27 | 0.14 to 0.15 | 0.19 to 0.21 | 4.2% to 5.5% |
| By district (D1 lowest, D6 highest) | 0.25 to 0.31 | 0.14 to 0.17 | 0.19 to 0.23 | 4.3% to 5.1% |
| English / another first language | 0.27 / 0.26 | 0.15 / 0.15 | 0.21 / 0.20 | 4.5% / 4.5% |

- **Race and language: flat, as built.** The help jobs carry no race or language terms (asked of U5 on Dec 16, and decision E1), so the run says that every group gives and gets the same help. The sources behind the help jobs can be cut by group: CEV publishes rates by group (S72 in `sources/bias_audit.csv`), and the ATUS microdata on Jason's Mac can cut unpaid help by race (the `atus_microdata` row there). The run uses only their overall and household-type rates. That is the same gap as 5.1, now for help: the run cannot show whether a group leans more on family, on neighbors or on organizations. It is left for v3 with the other mechanisms.
- **District: a small gradient, mostly from the household mix.** D1 gives and gets the least help: a third of its households are people living alone and a tenth are roommates (baseline day), the two types that give and receive least. D6 gives and gets the most. I haven't separated household mix from anything else that differs by district, such as distance to relatives.
- **Household type: the large differences, by design.** Households with grown children or several generations give the most help (about 0.44 to 0.46 visits a day); single parents give the least (0.12) and, with married parents, receive the most (about 0.20 visits, 0.29 to 0.39 hours a day), which is childcare from relatives and neighbors. People living alone and roommates receive the least (0.08 to 0.14 visits). That follows the ATUS and CEV rates by household type the run was built on.
- **Help that fell through** (a workday that ran long, or more than 24 miles away) is 4.5% of help attempts, similar in every group. Households with no home internet have the lowest rate (3.6%); I haven't traced why.
- **Per-attempt failure rates fell for everyone** (1.71% to 1.61% for all households) because U6 added help records, which almost always complete, to the count of attempts. The ordering of groups in 5.2 did not change; read 5.2's per-attempt figures as about 0.1 points lower today.

What's working: adding help between households and then rewriting it in PR 253 did not open or close any gap by race, district or language; the city's gaps are still the ones 5.2 describes, with single parents, people living alone and households without internet the hardest hit. What's breaking: help, like money, is flat across race in the run, where the surveys it rests on are not.

Next: run `tools/equity_audit.py` again on the next rebuild (plan 2.5's evidence, "Waiting for the next rebuild" in the plan), then `tools/equity_compare.py` with this state as "before". Plan 2.5 changes help by household type and the eldercare kin share, so the help columns are the ones to watch.

### 5.5 The rebuild for the first release (Dec 24)

The 19 days were rebuilt with the trust records, the missing community help, a broader mix of jobs and plan 2.5's evidence ([decision 5.19](../story/decisions.md#519-the-published-days-are-rebuilt-once-for-the-first-release-dec-24-2026)). `tools/equity_audit.py` was run on them and set beside the days they replace, which are kept in `evidence/equity-audit/history/2026-12-24-before-first-release/`.

**No gap by race, district or language opened or closed.** Failures per attempt, households with a failed record, fees, attempts and help each moved by less than the audit's threshold for every such group. Bank access, "cannot cover $400" and income are unchanged, because the households are the same.

**By household type, help moved toward its sources.** Married parents give more help (men heading them, 0.28 to 0.32 visits a day), and homes with grown children or several generations give less (0.44 to 0.38, and 0.46 to 0.41). That is what `HELP_BY_HOUSEHOLD` is for: it follows the Current Population Survey's volunteering supplement and the time-use survey by household type.

**The new records, per 1,000 households a day over the 19 days:**

| Group | Thefts | Card charges disputed | Scam losses | Paychecks short | Appointments missed, no ride | Savings circle payments |
|---|---|---|---|---|---|---|
| White, non-Hispanic | 0.24 | 1.78 | 0.21 | 3.89 | 0.24 | 1.43 |
| Hispanic | 0.26 | 1.79 | 0.40 | 4.02 | 0.19 | 4.20 |
| Black, non-Hispanic | 0.33 | 1.80 | 0.20 | 4.29 | 0.26 | 1.96 |
| Asian, non-Hispanic | 0.26 | 1.62 | 0.22 | 3.41 | 0.35 | 4.97 |
| Multiracial or other | 0.34 | 1.92 | 0.23 | 3.49 | 0.14 | 1.34 |
| Downtown (D1) | 0.44 | 1.66 | 0.25 | 3.72 | 0.24 | 2.54 |
| Inner suburbs (D2) | 0.16 | 1.80 | 0.20 | 4.33 | 0.26 | 2.92 |
| Outer suburbs (D3) | 0.19 | 1.89 | 0.34 | 3.61 | 0.20 | 1.50 |
| Satellite city (D4) | 0.25 | 1.81 | 0.16 | 4.40 | 0.21 | 1.97 |
| Rural town (D5) | 0.11 | 1.77 | 0.25 | 4.05 | 0.22 | 2.36 |
| Open country (D6) | 0.02 | 1.94 | 0.28 | 3.38 | 0.30 | 1.68 |

American Indian or Alaska Native households (243) are left out: they had no thefts at all in the 19 days, which is too few households to read.

- **Theft is higher for Black households (0.33 against 0.24) only because more of them live Downtown.** No race term exists. It rests on 34 thefts, so read it as an echo of the map, not a finding. In life these gaps have causes the run doesn't model.
- **The three suburban districts share one rate.** Their differences (0.16 to 0.25) are chance.
- **Savings circles follow immigrant households,** which is the one measured difference in the study they come from, applied as an estimate.
- **What the run cannot show:** any effect of discrimination on fraud, credit, pay or policing. The surveys behind the trust records do find some. That waits for v3 with the other mechanisms, and About says so.

### 5.6 The final rebuild (Dec 28)

The 19 days were rebuilt with [simulator v3](medianville-simulator-v3.md) ([decision 5.23](../story/decisions.md#523-the-published-days-are-rebuilt-for-the-last-time-dec-28-2026)). **Race now has an effect.** Five gaps that national surveys find between people alike in income, age and schooling are in the run: which jobs people hold, pay for the same job, owning a home, having a bank account, and savings and credit ([decision 2.15](../story/decisions.md#215-gaps-by-race-and-sex-are-modeled-one-mechanism-at-a-time)). Everyone in the city is new, so these are different households, not the same ones treated differently.

Weighted year, by the head of the household; the days before in parentheses:

| | White | Black | Hispanic | Asian | American Indian or Alaska Native |
|---|---|---|---|---|---|
| Households | 23,232 | 5,487 | 7,807 | 2,731 | 262 |
| No bank account | 1.9% (4.0%) | 9.0% (4.1%) | 7.7% (4.5%) | 2.0% (4.7%) | 10.3% (2.5%) |
| No bank account, FDIC 2023 | 1.9% | 10.6% | 9.5% | | 12.2% |
| Cannot cover $400 | 27.3% (34.9%) | 51.9% (36.7%) | 48.0% (36.0%) | 24.4% (37.5%) | 45.0% (35.4%) |
| Cannot cover $400, Federal Reserve 2025 | 27% | 60% | 54% | 23% | |
| Own their home | 75.6% (67.8%) | 43.8% (58.3%) | 51.6% (61.9%) | 61.5% (60.9%) | 69.1% (74.1%) |
| Median income | $94,476 | $64,968 | $81,323 | $136,373 | $65,172 |
| Failed or abandoned per attempt | 1.08% (1.58%) | 2.01% (1.73%) | 1.89% (1.65%) | 1.13% (1.72%) | 2.07% (1.37%) |

- **The city now shows gaps close to the surveys'.** The gap in covering $400 is still smaller than the survey's for Black and Hispanic households.
- **More things go wrong for Black and Hispanic households than for white ones, about 1.8 times as often per attempt.** No rule makes a purchase fail by race. It follows from less money within reach, fewer bank accounts and lower pay.
- **Income matters more than race.** Failures run from 3.7% of attempts in the lowest fifth of household incomes to 0.7% in the highest, about five times as often. By race of the head they run from 1.1% to 2.1%, about twice as often, and by kind of household from 0.9% to 2.1%. The tables have both cuts since December 29.
- **At similar incomes the gap by race is smaller, but it doesn't close.** Overall, Black households fail 1.9 times as often as white ones and Hispanic households 1.8 times. With incomes matched by fifth, that is 1.5 and 1.6 times. The rest follows from the other gaps above and from where and with whom people live.
- **Failures fell for the city as a whole** (1.62% to 1.41% of attempts), mostly because school days missed for ordinary reasons no longer count ([decision 5.21](../story/decisions.md#521-an-ordinary-absence-from-school-is-not-a-failure)). That is most of the drop for married parents (1.6% to 1.0%).
- **Language:** households that speak another language at home fail at 1.65% of attempts, against 1.32% for English speakers. The two were level before. Language now follows a household's race and ethnicity more closely, so this is mostly the same gap seen from another side.
- **Help between households, theft and fraud still have no race term.** Neither does any effect of discrimination on credit, fraud or policing. Mortgage and car-loan rates are equal on purpose: the survey can't tell those gaps from zero.
- **Native households number 262.** Read their figures as rough.

What's working: the run no longer says that race makes no difference. What's breaking: the tables say how large each gap is, not why. The reasons are in the systems lens, in words.

Files: the tables in [`evidence/equity-audit/`](../evidence/equity-audit/), all five states in [`before_after.md`](../evidence/equity-audit/before_after.md), and the days they replace in `evidence/equity-audit/history/2026-12-28-before-final-rebuild/`.
