# Medianville equity audit (group I) and data gaps (group F): plan

December 15-16, 2026. Plan step 2.3, the last two data-quality items before v3 (group G). **Plan only:** nothing in `sim/`, the records, `evidence/` or the tests changes here, apart from two plain statements in About (decisions E1 and F2). Model / effort / fan-out: Opus 5.5, high, no subagents.

**The groups.** Both are defined in `medianville-future-phases.md` (the bucket, written Nov 21 and updated through Dec 1), which Jason pasted on Dec 16. It is now in the repo at [story/next-mining-for-projects/medianville-future-phases.md](../story/next-mining-for-projects/medianville-future-phases.md). Group I is the equity audit (I1 to I5, added Dec 1): do the sources and the simulator capture inequality and its legacies? Group F is the data gaps left from v2. A first version of this plan (Dec 15) guessed at both before the doc was in hand. This version follows the doc. What the first version found that the doc doesn't have is kept as section 4.

Sources read: the bucket's groups F, G, H1 and I; research pass E section 6 ([evidence/research-pass-e.md](../evidence/research-pass-e.md)); the evidence report's section 6 ([evidence/report.md](../evidence/report.md)); the U1 and F2 audits ([medianville-coverage-audits.md](medianville-coverage-audits.md), [medianville-help-audit.md](medianville-help-audit.md)); the help jobs design's gaps ([medianville-help-jobs-design.md](medianville-help-jobs-design.md) section 9); the data update plan's sections 9 and 10 ([medianville-data-update-plan.md](../story/03-grounding-in-evidence/medianville-data-update-plan.md)); and `sim/medianville_sim/population.py`.

---

## 1. Decisions

| # | Decision | Status |
|---|---|---|
| G1 | What groups I and F are | **Settled Dec 16** by the bucket doc (above) |
| E1 = bucket I3 | How race and sex are represented: calibrate by group, or model the mechanisms | **Decided Dec 16 (Jason: "I'm just trying to approximate reality"): model the mechanisms**, in v3 (I4), and say plainly now that race has no effect in the run. The plain statement is in About, the README and docs/features.md. Until v3, I1 and I2 run as the bucket recommends |
| E2 | Where the audit's findings go | **Decided Dec 16:** `reference/medianville-equity-audit.md`, plus one paragraph in About's "What's real and what isn't" |
| E3 | Small groups | **Decided Dec 16:** report every group on its own, and mark any under 200 households (or 50 events) on one day as a small sample. This matches I4's "report small groups separately so averages don't hide them" |
| F1 | Which gaps to close before v3 | **Decided Dec 16:** the six pass E gaps marked "close now" in section 4. Group F's own items are routed in section 3 by the same rule (close with a read or a download, no new run). **Jason: say if any route there is wrong** |
| F2 | Heat, flood and air | **Decided Dec 16:** named in About now ("Costs to the planet"); added as block fields in v3 after the triple bottom line framing |
| E4 | New evidence tags `race_ethnicity`, `gender`, `immigration` (I1): evidence files only, or record tags too | **Recommended: evidence files only.** Records describe what a household did, not who it is (that's on `persons.csv`), and a record tag would need a new run. Proceeding on this unless Jason says otherwise |
| E5 | The disparity table in `summary.md` (I2) | **Recommended: build it as a check script now** (reads the zips, as `sim/evidence/checks.py` does), and **write it into `summary.md` in U5's re-run** if U5 hasn't started its run when the script lands; otherwise in the next run. Writing it into `summary.md` changes simulator output, which only a new run may do (decisions 2.5, 5.5) |

---

## 2. Equity audit (group I)

### 2.1 What the bucket found on Dec 1, and what holds now

Checked again on Dec 15 against the v2 baseline day (`data/runs/v2/medianville_2027-03-03.zip`, 43,499 households):

- **Race has no effect.** `population.py` draws each household's race from its district's shares (`RACE_D`, line 100) and its income and assets from the district alone (`Z_D`, line 105; `H.z`, line 310), then never reads race again. Within a district there are no racial gaps. On the baseline day, households with a failed or abandoned record run 6.9% to 7.7% across groups (8.9% for the 259 American Indian or Alaska Native households). Unbanked households are 4.5% to 5.3% in every group (the bucket found 3.4% to 4.1% in v1). The FDIC's 2023 figures are 1.9% for white households, 10.6% for Black, 9.5% for Hispanic and 12.2% for American Indian or Alaska Native households, and the gap holds within income bands ([FDIC 2023](https://fdic.gov/household-survey/2023-fdic-national-survey-unbanked-and-underbanked-households-report)).
- **Income carries the gaps it should.** 5.1% of households above ALICE had a failed or abandoned record, 8.7% of ALICE households and 15.2% in poverty.
- **Sex enters in a few places only** (Social Security amounts, group quarters, the H-2A roster, some purchase habits). There is no sex term in wages.
- **The ledger is liquid money only**, so the property channel of the wealth gap can't appear (I4).
- **The evidence base has grown, but not on this.** The bucket counted 2 of 76 findings that name race or ethnicity, and none on a gender gap. Pass E added 75 findings (154 now), and its gaps list doesn't name race, sex or immigration. I1's count settles it.
- **Two results to check, not trust:** non-English-speaking households fail slightly less often (7.1% against 7.5%), and so do households with no internet (5.8% against 7.5%). Both may be fewer attempts. The audit's per-attempt rates will show it.

### 2.2 Steps

In the bucket's order: I1 before H1's bias audit, so that audit has group-level targets to test against.

| Step | What | Who | Output | Waits on |
|---|---|---|---|---|
| **I1a** | `sources/bias_audit.csv`: one row per dataset in `sources/manifest.csv` (52) and per evidence source (146, both passes). Columns as the bucket lists: unit measured; who is undercounted or missing; whether it splits by race and ethnicity, sex, disability, nativity or language, and place; who made or funded it; how it was selected; and a use rating (sets a rate by group / sets an overall rate / texture only) | Haiku, low (inventory), Opus, high, to check the ratings | The CSV, plus a short readme section in `sources/README.md` | Nothing |
| **I1b** | Add `race_ethnicity`, `gender` and `immigration` to the evidence tag vocabulary (E4: evidence only); a "who is described / who is missing" note per finding; speaker race and sex in quotes only where the source states it | Sonnet, medium | `evidence/evidence.csv`, `evidence/quotes.csv` and the vocabulary in `evidence/README.md` | Nothing. Doesn't touch `sim/tests/test_checks.py`, which U5 is editing |
| **I1c** | Count coverage across the 154 findings and 25 quotes: Black, Hispanic, Native, Asian and immigrant people, women, single mothers, disabled people | Haiku, low | A table in `reference/medianville-equity-audit.md` | I1b |
| **I1d** | Check that SCF 2025, SHED 2025, FDIC 2023, ACS PUMS, SIPP and ATUS (unpaid work by sex) split by group; gaps feed group E's second research pass | Sonnet, medium | Rows in `bias_audit.csv` | I1a |
| **I2a** | Group targets in `sim/evidence_targets.csv`: unbanked by race (FDIC), $400 emergency by race and sex (SHED), median income by race (Census), net worth and home ownership by race (SCF). Each marked as a *gap target*: the run is expected to miss it until v3's mechanisms, and the check reports the gap rather than failing | Sonnet, medium | New rows (status `gap`), and `checks.py` reporting them | I1d |
| **I2b** | The disparity table: outcomes by race, by sex × household type and by district, per household and per attempt, with E3's small-sample marks, over the baseline day, the weighted typed-day year and the March month | Sonnet, medium (script), Opus, high (reading) | `tools/equity_audit.py`, `sim/evidence/results/equity_v2/`, and `reference/medianville-equity-audit.md` (E2) | I2a for the targets; the table itself can start now |
| **I2c** | The disparity table into `summary.md` (E5) | Sonnet, medium, inside U5 or the next run | Every run reports it | U5's timing |
| **I3** | Decided (E1). Add a decision entry to `story/decisions.md`: race and sex stay as labels in v2, mechanisms in v3, the plain statement in About | Opus | One entry | Nothing |
| **I4** | Parked for v3 (group G): home value, equity and retirement on the ledger; district history (the 1938 grades) as an input to home value and the price of credit; the same transaction costing more by place and group; wage gaps by sex and race within occupation; who holds the account and the title | — | v3's input list | v3 |
| **I5** | Questions to keep asking. (a) Do the projects skew to individual fixes over structural ones? That is a check on group D's list, which is people's work, so it goes to Jason as a note. (b) Who is in no dataset: About's "People in no dataset" names the idea but not the people; add unhoused, incarcerated and undocumented people, and those who avoid surveys or banks. (c) The plain statement on race: done (E1) | Sonnet, low for (b) | About, one sentence | Nothing |

### 2.3 Representation checks (H1's half, listed so nothing falls between)

H1's bias audit does these, using I1 and I2's targets. They are listed here so the two plans meet: the share of each group in `detailed_sample.csv` and the hand-written records; whether any group appears only in failure stories; narrative wording by language group and district (a Haiku pass flags, Opus reads the flags); whether districts with more households of color carry only "held back" lens blocks. Viewer figures are settled (decision 3.37, part 5: skin tones by a hash of the person's id, no link to race or district).

### 2.4 Dependencies

- **U5 (help jobs, being built now).** I1 and I2a/b don't touch the simulator and can run now. Ask U5 to keep help jobs free of race and language multipliers (the design already has no rural multiplier, section 3.3) and to write D9's yearly flags to `persons.csv`. After U5's run, rerun I2b so help given and received get their own rows. I2c goes into U5's run only if it's ready in time.
- **H1** follows I1, as the bucket says, and runs before and after U5 on the same run list as I2b.
- **v2.1 retag (group A)** gives the success patterns per group; if it lands first, I2b reads its tags.
- **v3 (group G)** takes I4, the v3 items in section 3 and F2's block fields.

---

## 3. Data gaps left from v2 (group F)

The bucket's list, checked against the data update plan's status note (Nov 20) and pass E. Routes: **close now** (a read or a download, no new run; F1), **next run** (the fix needs a new run, so it waits for U5's or the one after), **v3**, or **wait** (no source yet).

| # | Gap | Where it stands | Route | What closes it |
|---|---|---|---|---|
| F-1 | Late payments by loan type (data plan I5) | **Read Dec 16.** [`late_payments_by_loan_2026.csv`](../sources/derived/late_payments_by_loan_2026.csv) (tool `hhdc_late_by_loan.py`) gives the yearly share of accounts newly 30+ days late: mortgages 3.42%, sourced per account (NY Fed page 15); cards 4.36%, an estimate (balance rate 8.39% times the large-bank accounts-to-balances ratio, E169); auto 7.96%, student 7.95%, HELOC 2.30% on balances only, marked `balance_proxy`. E168, E169. The simulator's rule (4.5% of manual payments draw a late fee) is a different measure and stays until the next run | **Closed** (read); rate change next run | The NY Fed Household Debt and Credit report's transition rates by loan type and the CFPB Consumer Credit Panel's share of accounts late, read for a per-account rate. If neither gives one, mark it "estimate" in code and say so |
| F-2 | Energy bill sizes (data plan I12) | RECS 2024 housing characteristics are out; its consumption and expenditure tables are due in spring 2027 ([EIA](https://www.eia.gov/consumption/residential/data/2024/index.php?view=consumption)) | **Wait** | RECS 2024 consumption and expenditures; until then v1's RECS 2020-based bills stay |
| F-3 | Births and deaths (data plan P5) | **Downloaded Dec 16** into `nchs_vital` (NVSR 75-2, Data Brief 548); [`nchs_vital_rates_2024.csv`](../sources/derived/nchs_vital_rates_2024.csv) (tool `nchs_vital_rates.py`). 2024 final: birth rate 10.7, the same as the simulator's 2.93 births a day; crude death rate 9.06 (derived), 2.48 deaths a day against the simulator's 2.52. Age-specific rates are in the table: births at 15-19 and 40-44 run about 0.14 of the 25-34 rate, where the simulator uses 0.5. S147, S148 | **Closed** (download); small rate and age-weight changes next run | NCHS natality and mortality summaries (2024 or 2025 final) into `sources/manifest.csv` |
| F-4 | Outlets above County Business Patterns: groceries, bars, salons, laundromats, churches | Removing outlets would redraw the population | **v3** | **Left out of v3** (Dec 26): it would empty buildings the city plan has placed. Note it in the data dictionary |
| F-5a | Abandoned prescriptions over $250 | **Read Dec 16**, but not at the report: iqvia.com is not reachable from Claude's sessions. IQVIA's own 2026 summary (S150, through search summaries) puts 2025 abandonment of new prescriptions near 60% above $250 (58% in one table), about 10% at $0. E170, graded B; the code comment in `day_b.py` now cites it. The simulator's 60%/35% split applies to refills too, so it may be low only for new prescriptions | **Closed** at B; the report itself if the host is allowed | Read IQVIA at the source (also on the pass E list, section 4 F-h), regrade, and change the code label from estimate to sourced |
| F-5b | Lender shutoffs (starter interrupt) | No counting source | **Wait**, labelled | A pass E follow-up read; stays an estimate |
| F-5c | Benefits cliff raises declined | No counting source | **Wait**, labelled | Same |
| F-5d | Call-ins and kept availability | No counting source; pass E lists schedule volatility counterparts as thin | **Wait**, labelled | Shift Project data if a public table exists; otherwise labelled |
| F-5e | Direct Express calls | **Read Dec 16.** No Treasury call-volume report was reachable; the CFPB's amended complaint against the program's bank (S151, read in full) says the main vendor dropped almost 25 million calls from April 2019 to June 2023, 3.5 million more than it answered: about 3.5 queued calls a year per cardholder (derived) and 54% dropped. Allegations, never ruled on, and the old bank. E171; the code comment in `day_a.py` now cites it. The simulator's one call per 550 cardholder-days (0.66 a year) and 40% failing are below it | **Closed** (read); rate change next run | Treasury's Direct Express program reports, if they give call volumes |

So the "close now" PR covers F-1, F-3, F-5a and F-5e, alongside section 4's six. The data that changes rates (F-1, F-3) only reaches the records in the next run.

**Dec 16:** F-1, F-3, F-5a and F-5e closed in one PR (reads, downloads, two derived tables, evidence S147-S151 and E168-E171, two code comments; no record changes). What each would change in the next run: late-payment rates by loan type (F-1), deaths 2.52 to 2.48 a day and the birth age weights (F-3), the 35% abandonment rate for households that are not fragile (F-5a, optional), Direct Express call and failure rates (F-5e). Section 4's six (F-c, F-d, F-g, F-h, F-m, F-n) are not in that PR.


**Dec 23:** section 4's six done as far as this session can take them. F-g, F-h, F-m and F-n closed (reads, regrades, a code comment and doc fixes; no record changes). F-c and F-d's script was run the same day on Jason's Mac, where the ATUS raw files are (bls.gov refuses cloud sessions); its three derived tables are committed and the numbers are in section 4. No TUWHO_CODE outside the codebook's list turned up. In `atus_eldercare_relation.csv`, TEELWHO has its own code list (40 there is a father-in-law), mapped by hand from `atusintcodebk0325.pdf`.

---

## 4. Other gaps found on the way (pass E and the audits)

Kept from the first version of this plan, because they aren't in the bucket: pass E's own gaps (section 6) and the U1, U3 and F2 audits'. F1's six are marked.

| # | Gap | Route | What closes it |
|---|---|---|---|
| F-a | ATUS and CEV disagree about 2× on volunteer hours | **Done** in U3 (D2) | — |
| F-b | No weekday or time-of-day split for help | **Done** in U3 (section 2) | — |
| F-c | Help by household type | **Closed Dec 23** (run on Jason's Mac): `sources/derived/atus_help_by_household.csv`. 2023-2025, all days, 15+: couples without children 0.23 h a day (9.4% help on a given day), people living alone 0.21 h (10.0%), married with children 0.085 h (5.2%), all 0.163 h (8.2%). Rates by type are for the next run | [`sources/tools/atus_help_by_household.py`](../sources/tools/atus_help_by_household.py) cuts the 2023-2025 ATUS summary file by Medianville's nine household types from the roster, for all days and non-holiday weekdays, 15+, 18-64 and 65+. Writes `sources/derived/atus_help_by_household.csv` |
| F-d | Kin and non-kin split of help; relatives in town (U3 D6 is an estimate) | **Closed Dec 23** (run on Jason's Mac): `sources/derived/atus_help_who.csv` and `atus_eldercare_relation.csv`. Of help minutes with someone from outside the household there, kin is 83% for children (D6 estimate 75%) and 62% for adults (D6 60%). Eldercare recipients in 2025 (unweighted, 1,429, all recipients): 76% relatives, 24% non-relatives (friends 10%, neighbors 7%), against D6's 89/11, which follows AARP's main-recipient 11%. Choosing between them is a next-run decision. Relatives in town: no ATUS field; stays an estimate | The same script classes each help episode by who from outside the household was there (kin, non-kin, both, nobody) and writes `sources/derived/atus_help_who.csv`; with `atusrostec-2025.zip` it also lists eldercare recipients' relationship codes. ATUS records who was present, not whom the help was for |
| F-e | Mutual aid prevalence | Name it | No A or B source (E108, grade D) |
| F-f | Counterparts for schedule volatility and title loans | Pass E follow-up | A read |
| F-g | A current national ACH return rate (PE-13 is B) | **Closed Dec 23: no public source.** PE-13 stays B | Nacha's 2025 return-rate infographic now needs a member sign-in, and no newer public network-wide overall or administrative rate exists; the 2013 figures (S83) stand. A Nacha account in Jason's name could reopen it |
| F-h | Secondhand figures: 2025 CEV, AARP's 11%, IQVIA, College Board, the Nature FHA/VA study, GAO crop insurance | **Closed Dec 23** for the two that set a rate. PE-09 now A; PE-26 stays B. The other four set no rate and stay as they are | PE-09: the AARP/NAC report read at the source confirms 11% (figure 3, n = 6,549) and adds 8% for caregivers aged 50-64, 16% at 65+ (E096 now cites S28, grade A). PE-26: IQVIA's own blog (S150, Sep 10, 2026) read at the source confirms about 10% brand abandonment at $0 rising toward 60% above $250 (E170, stays B: proprietary claims, a chart, no table); the 9% generic and 22% brand figures behind PE-26 (E126) are only in IQVIA's gated report, so B |
| F-i | Lens balance: one right and one center source in pass E | Pass E follow-up | AEI, Manhattan Institute, Mercatus |
| F-j | Volunteering by kind of organization | U5 | CEV tables by organization type |
| F-k | Storm and heat days for help | Name it | ATUS has too few storm days |
| F-l | Heat, flood zone, air near the spur | **v3** (F2) | Block fields in plan data, after the triple bottom line framing |
| F-m | No water bills in D6; no trash bills in D1 or D2 | **Closed Dec 23**: by design, no run change | The bills are set in `finance.py`, not `day_a.gen_bills`. D6 has no water utility (wells and septic) and 70% pay the private hauler; D1 and D2 have city water and sewer and no trash bill (pickup through taxes and rents). Now said in a comment there |
| F-n | The spec says 41,400 households, the run 43,499 (plus group quarters: the bucket's H6 counts 43,450) | **Closed Dec 23**: no mismatch | 43,499 rows = 41,400 households + 2,099 one-person group-quarters units, and the spec already names both. The bucket's H6 had v1's counts; updated to v2's, and the coverage audit's note marked resolved |
| F-o | Overdraft fees fall on too few accounts | v3 (data plan decision 6, option c) | — |
| F-p to F-r | Household structure, trip lengths, income swings | v3 (group G) | ACS PUMS, NHTS, SIPP or JPMC |

---

## 5. Order

1. **Now, in parallel with U5** (none of this touches `sim/`):
   - I1a to I1d, then I2a and I2b on v2, then H1's bias audit can start.
   - One "close now" PR: section 4's six (F-c, F-d, F-g, F-h, F-m, F-n) and group F's F-1, F-3, F-5a, F-5e, as reads, downloads and derived tables. F-c and F-d help U5 only if they land before its run.
   - I3's decision entry and I5(b)'s sentence in About.
2. **With U5's run or the next:** I2c (the disparity table in `summary.md`), F-1 and F-3's new rates, and I2b again with help given and received. F-c and F-d's tables, once run, set help rates by household type and the kin split for the next run.
3. **v3 (group G):** I4's mechanisms, F-o, F-p and F-q: built Dec 26, switches off ([simulator v3](medianville-simulator-v3.md)). F-4, F-l and F-r were left out; the reasons are there.
4. **Waiting on sources:** F-2 (RECS, spring 2027), F-5b to F-5d.

## 6. Status

Planned Dec 15, rewritten Dec 16 against the bucket doc. All decisions are made except E4 and E5, which proceed as recommended unless Jason says otherwise. I1 done Dec 16 ([medianville-equity-audit.md](medianville-equity-audit.md)). I2a and I2b done Dec 16 (section 5 of the audit doc). Next: the section 4 "close now" items, I5(b), and I2c with the next run. Dec 16: group F's four "close now" gaps (F-1, F-3, F-5a, F-5e) are done (section 3); section 4's six are still to do.

Dec 23 (plan 2.5, trial, not published): I2c built (`sim/medianville_sim/disparity.py`, `summary.md` gains "Outcomes by group"); F-3's deaths, F-5e's Direct Express rates and F-c/F-d's help rates built behind switches and proposed for the next run; F-3's birth ages and F-1's loan late fees built and left out (see the [scorecard](../sim/evidence/results/v2_evidence_run_trial_typed_days_2027/scorecard.md)); F-5a not built (no refill figure).
