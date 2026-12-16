# Medianville equity audit: do the sources capture who they should?

December 16, 2026. This is plan step I1 (the source bias audit) from [the equity audit and data gaps plan](medianville-equity-audit-and-data-gaps-plan.md). It is the first section of the equity audit reference doc (decision E2); I2b adds the disparity table below it. Nothing in `sim/`, the records or the tests changed.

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
