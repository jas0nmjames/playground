# Medianville credits: open source and data (I5)

Impacts plan step I5, Dec 16, 2026: every open-source library, font and downloaded dataset Medianville uses, with its licence, version and use. Walked from the code's imports and script tags and from [`sources/manifest.csv`](../sources/manifest.csv). The research sources cited in [`evidence/sources.csv`](../evidence/sources.csv) (143 of them) are credited there and on the About page, not here.

Model / effort / fan-out: Claude Code on Opus 5.5, low effort; no subagents. Nothing outside this file was changed.

## Code the pages load

| Library | Licence | Version | How it arrives | Used for |
|---|---|---|---|---|
| [three.js](https://threejs.org/) | MIT | 0.160.0 | Hosted with the site in [`vendor/three-0.160.0/`](../vendor/three-0.160.0/), with its license, through an import map (`three`, `three/addons/`); the labs load it from jsDelivr | The Miniature and Full scale cities in [`index.html`](../index.html), and the labs (era kits, H4 realism, H6 city plan, H6 one-to-one, board edge collar, board edge and labels) |
| three.js addon `RoundedBoxGeometry` | MIT (part of three.js) | 0.160.0 | Hosted with the site, as above; the labs load it from jsDelivr | Rounded building and kit forms in `index.html`, the era kits, H4 realism and board edge and labels labs |
| [fflate](https://github.com/101arrowz/fflate) | MIT | Not recorded: the minified [`fflate.js`](../fflate.js) has no version banner. Vendored Nov 17, 2026 with the first viewer | A copy in the repo | Unzipping each day's run in the browser, on every page that reads data |

Everything else in the pages is the project's own code, including the sound ([`sound.js`](../sound.js), generated with the Web Audio API) and the GIF encoder in `tools/capture_readme_gifs.mjs`. There are no third-party images, textures, models or audio files outside `archive/`.

## Fonts

All from [Google Fonts](https://fonts.google.com/), loaded from `fonts.googleapis.com`, under the [SIL Open Font License 1.1](https://openfontlicense.org/). Google serves the current release, so no version is pinned.

| Family | Where |
|---|---|
| Figtree | The viewer, the explorer, the About page, the systems lens and most labs (the project's UI face) |
| Source Serif 4 | The viewer and the explorer (record and sheet text) |
| Barlow Condensed | The systems lens; the board edge collar lab |
| Inter | The board edge collar lab |
| Archivo Black, Oswald, Playfair Display | The era kits lab (signs and storefronts) |
| Architects Daughter, IM Fell English SC, Public Sans | `systems-lens/directions.html`, the dated prototype |

The frozen first viewer in `archive/m1-night-map/` also loads IBM Plex Mono, IBM Plex Sans Condensed and Newsreader (OFL 1.1).

## Python

No requirements file pins these; versions are what the runs used where a record says so.

| Package | Licence | Version | Used for |
|---|---|---|---|
| [NumPy](https://numpy.org/) | BSD 3-Clause | 2.4.6 for the v2 runs (each run's README in `agents/runs/` records it); not pinned | The simulators' random streams and population draws (`sim/medianville_sim/`, `data/halvern/halvern_sim/`) |
| [pytest](https://pytest.org/) | MIT | Not pinned | `sim/tests/` and the repo's Python tests |
| [Matplotlib](https://matplotlib.org/) | Matplotlib licence (PSF-based, BSD-compatible) | Not pinned | Layout-exploration and spec-v2 drawings in `screenshots/layout-exploration/src/` and `screenshots/spec-v2/src/` (not the site) |
| [Shapely](https://shapely.readthedocs.io/) | BSD 3-Clause | Not pinned | Geometry in the same layout-exploration scripts |
| [ContourPy](https://contourpy.readthedocs.io/) | BSD 3-Clause | Not pinned | Terrain contours in the same layout-exploration scripts |

Everything else imported is the Python standard library (Python 3.11 on the Mac for v2) or the project's own modules, including the readers in `sources/tools/` (`dta.py`, `pdftext.py`, `xlsx.py`, `fetch.py`), which parse Stata, PDF and Excel files with the standard library alone.

## Node and tools for tests and media

| Tool | Licence | Version | Used for |
|---|---|---|---|
| [Node.js](https://nodejs.org/) | MIT | 22 or later (`tools/capture_social_video.mjs` asks for it) | The viewer tests (`tests/viewer/`), `scripts/build.js`, the capture scripts; built-in modules only |
| [Playwright](https://playwright.dev/) | Apache 2.0 | Not pinned (the cloud container's preinstalled copy) | Driving Chromium in `tests/viewer/helper.cjs` |
| [Chromium](https://www.chromium.org/) / Google Chrome | BSD 3-Clause and others (Chromium); Google Chrome terms | Not pinned | Headless tests, screenshots, GIFs and the social video |
| [FFmpeg](https://ffmpeg.org/) | LGPL 2.1 or later (GPL with some builds) | Not pinned (Homebrew on the Mac) | Encoding the social video in `tools/capture_social_video.mjs` |

## Datasets downloaded

From [`sources/manifest.csv`](../sources/manifest.csv): 45 datasets fetched and 9 listed for later. Licence text is the manifest's own, which summarizes each publisher's terms rather than copying a terms page. Federal work has no U.S. copyright (17 U.S.C. 105); the project still credits it.

| Id | Dataset | Publisher | Vintage used | Licence or terms | Used for |
|---|---|---|---|---|---|
| `atus_tables` | [American Time Use Survey: annual tables](https://www.bls.gov/tus/tables.htm) | BLS | 2025 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Caregiving hours (F2); time spent shopping and on household care |
| `atus_eldercare` | [Unpaid Eldercare in the United States (ATUS)](https://www.bls.gov/news.release/elcare.toc.htm) | BLS | 2023-24 (released 2025-09-25) | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Share of adults giving eldercare, days per week and hours per care day |
| `atus_microdata` | [ATUS microdata (respondent, activity, roster files)](https://www.bls.gov/tus/data.htm) | BLS | 2025; 2003-2025 multi-year | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Time-of-day profiles for errands, care, school pickup, shopping |
| `dcpc` | [Survey and Diary of Consumer Payment Choice](https://www.atlantafed.org/research-and-data/surveys/survey-and-diary-of-consumer-payment-choice) | Federal Reserve Bank of Atlanta | 2025 | Federal Reserve Bank of Atlanta public data; cite the SDCPC. Summarized; see the codebook and atlantafed.org for terms. | Cash share by income, age and rural; payments by day of week; payment counts |
| `shed` | [Survey of Household Economics and Decisionmaking](https://www.federalreserve.gov/consumerscommunities/shed_data.htm) | Federal Reserve Board | 2025 | Federal Reserve Board public data; U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Joint fragility: $400 emergency, behind on bills, skipped care, on the same households |
| `ssa_schedule_2027` | [Schedule of Social Security Benefit Payments 2027](https://www.ssa.gov/pubs/EN-05-10031-2027.pdf) | SSA | 2027 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Which SS cohort is paid on each date; SSI on the 1st |
| `federal_holidays_2027` | [Federal holidays 2027](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/) | OPM | 2027 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Holiday closures and shifted payment dates |
| `snap_issuance` | [SNAP issuance schedules by state](https://www.fns.usda.gov/snap) | USDA FNS and state agencies | current (retrieved 2026-11-18) | State agency pages; public information. Summarized. | Which SNAP households are loaded on each day of the month |
| `irs_refund_timing` | [Refund timing and PATH Act hold](https://www.irs.gov/refunds) | IRS | 2026 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | When EITC/ACTC refunds land in February-March |
| `ftc_sentinel` | [Consumer Sentinel Network Data Book](https://www.ftc.gov/data) | FTC | 2024 (no 2025 Data Book posted) | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Fraud reports and loss sizes by age; heavy tail of large losses |
| `payday_ca_dfpi` | [Annual Report of Payday Lending Activity (CDDTL)](https://dfpi.ca.gov/publications/payday-lenders-publications) | California DFPI | 2025 | California state publication. Summarized. | Payday loan counts, size, APR, repeat borrowing |
| `payday_title_tx_occc` | [Credit Access Business data reports](https://occc.texas.gov) | Texas OCCC | CY2025 (plus 2026 Q1-Q2) | Texas state publication. Summarized. | Payday and auto title: loans, refinances, repossessions |
| `payday_cfpb` | [CFPB data point: Payday lending](https://www.consumerfinance.gov/data-research/research-reports/cfpb-data-points-payday-lending/) | CFPB | 2014 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Loan sequences and rollovers |
| `title_state_reports` | [Title-loan regulator reports from other states](https://www.tn.gov/tdfi.html) | State regulators (e.g., Tennessee TDFI) | 2026 | Tennessee state publication. Summarized. | Title-loan volumes and repossession rates outside Texas |
| `ce_pumd` | [Consumer Expenditure Survey public-use microdata (Interview and Diary)](https://www.bls.gov/cex/pumd.htm) | BLS | 2025 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | What households buy, how often and for how much; the Diary is two weeks of purchases |
| `scf` | [Survey of Consumer Finances](https://www.federalreserve.gov/econres/scfindex.htm) | Federal Reserve Board | 2025 | Federal Reserve Board public data; U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Opening balances, debts and assets by household type |
| `meps` | [Medical Expenditure Panel Survey](https://meps.ahrq.gov/mepsweb/data_stats/download_data_files.jsp) | AHRQ | 2024 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. AHRQ asks users not to attempt to identify respondents. | Who pays what per visit, prescription and ER trip |
| `cbp` | [County Business Patterns](https://www.census.gov/programs-surveys/cbp/data/datasets.html) | Census Bureau | 2023 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | How many organizations of each kind and size for 100,000 people |
| `fdic_unbanked` | [National Survey of Unbanked and Underbanked Households](https://www.fdic.gov/household-survey) | FDIC | 2023 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Which households are unbanked or underbanked, and their cash use |
| `irs_soi_eitc` | [SOI tax stats: EITC and paid-preparer use](https://www.irs.gov/statistics/soi-tax-stats-individual-statistical-tables-by-size-of-adjusted-gross-income) | IRS Statistics of Income | TY2023 (SOI tables); TY2024 (EITC by state) | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Share of EITC filers using paid preparers; refund sizes |
| `ffiec_call_reports` | [Bank call reports (overdraft and NSF revenue)](https://cdr.ffiec.gov/public/PWS/DownloadBulkData.aspx) | FFIEC | 2025Q4-2026Q3 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Checks the overdraft fee rate against real revenue |
| `nyfed_hhdc` | [Household Debt and Credit Report](https://www.newyorkfed.org/microeconomics/hhdc) | Federal Reserve Bank of New York | 2026 Q3 | Federal Reserve Bank of New York; see newyorkfed.org terms of use. Summarized. | Delinquency rates by loan type |
| `recs` | [Residential Energy Consumption Survey](https://www.eia.gov/consumption/residential/data/2020/) | EIA | 2024 (v1) | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Energy insecurity: disconnection notices, skipped bills, unsafe temperatures |
| `utility_disconnections` | [Utility Disconnections Dashboard](https://utilitydisconnections.org/) | Energy Justice Lab (Indiana University) | 2024 (EIA); dashboard data not fetched | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. (EIA files). Dashboard: Indiana University Energy Justice Lab. | Real disconnection counts by state and month |
| `eviction_lab` | [Eviction Tracking System](https://evictionlab.org/eviction-tracking/) | Eviction Lab (Princeton) | weekly 2020-2021; monthly through latest (ETS v4.0) | Eviction Lab, Princeton University; free to use with the citation it gives (Hepburn et al., Eviction Tracking System: Version 4.0, 2026). Summarized. | Eviction filings per week, for a daily rate |
| `ahs` | [American Housing Survey](https://www.census.gov/programs-surveys/ahs/data.html) | Census Bureau / HUD | 2023 (v1.1) | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Housing costs, repairs, condition |
| `oews` | [Occupational Employment and Wage Statistics](https://www.bls.gov/oes/tables.htm) | BLS | May 2025 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Wages by occupation; fixes odd employer-occupation pairs |
| `ncs_benefits` | [National Compensation Survey: Employee Benefits](https://www.bls.gov/ebs/) | BLS | March 2026 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Paid sick leave by wage level |
| `ndcp` | [National Database of Childcare Prices](https://www.dol.gov/agencies/wb/topics/featured-childcare) | Department of Labor Women's Bureau | 2008-2022 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Child care prices by county and age |
| `snap_qc` | [SNAP Quality Control public data](https://snapqcdata.net/) | USDA FNS (hosted by Mathematica) | FY2024 | USDA FNS data hosted by Mathematica; public. Summarized. | SNAP household makeup and benefit amounts |
| `medicaid_renewals` | [Medicaid renewal and work-requirement reporting](https://data.medicaid.gov/) | CMS and state dashboards (Georgia Pathways) | Oct 2026 release (processing data); Oct 2024 final (renewal outcomes) | Public domain (data.medicaid.gov metadata: usa.gov/publicdomain/label/1.0). | Procedural denial rates; work-report failure rates |
| `ntd` | [National Transit Database](https://www.transit.dot.gov/ntd/ntd-data) | FTA | 2025 annual; monthly through Sep 2026 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Riders, service and cost per ride; subsidy per ride |
| `food_access_atlas` | [Food Access Research Atlas](https://www.ers.usda.gov/data-products/food-access-research-atlas/) | USDA ERS | 2025 (SRAM); 2019 (atlas) | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Distance to groceries for D5 and D6 |
| `rucc` | [Rural-Urban Continuum Codes](https://www.ers.usda.gov/data-products/rural-urban-continuum-codes/) | USDA ERS | 2023 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | How rural each district type is |
| `cms_dialysis` | [Dialysis facilities](https://data.cms.gov/provider-data/topics/dialysis-facilities) | CMS Provider Data | updated 2026-10-22 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Real distances to dialysis; dialysis-closure scenario |
| `naws` | [National Agricultural Workers Survey](https://www.dol.gov/agencies/eta/national-agricultural-workers-survey/data) | Department of Labor ETA | 1989-2022 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Farmworker households, pay and conditions |
| `h2a_disclosure` | [H-2A disclosure data](https://www.dol.gov/agencies/eta/foreign-labor/performance) | Department of Labor OFLC | FY2026 Q4 and FY2025 Q4 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Guest-worker counts by state and crop season |
| `nchs_vital` | [Births, deaths, marriages and divorces](https://www.cdc.gov/nchs/nvss/marriage-divorce.htm) | CDC NCHS | 2000-2024 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Daily life-event rates; fixes zero marriages and divorces |
| `irs_migration` | [SOI migration data](https://www.irs.gov/statistics/soi-tax-stats-migration-data) | IRS Statistics of Income | 2022-2023 | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Move-in and move-out rates |
| `noaa_storm_events` | [Storm Events Database](https://www.ncei.noaa.gov/stormevents/ftp.jsp) | NOAA NCEI | 2015-2025 (files compiled 2026-03-23 and 2026-11-18) | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | How often storm and heat days happen; typed-day weights |
| `noaa_ghcn_daily` | [GHCN-Daily station record: Atlanta Hartsfield-Jackson airport (USW00013874)](https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily) | NOAA NCEI | 1930-2026 (daily, through the file's last update) | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | How many heat days a year (Storm Events logs no heat for Medianville's counties) |
| `ic3_elder` | [Elder Fraud Report](https://www.ic3.gov/AnnualReport/Reports) | FBI IC3 | 2025 (annual); 2023 (elder report) | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Second source on large losses among adults 60+ |
| `acs_pums` | [American Community Survey 1-year PUMS (national)](https://www.census.gov/programs-surveys/acs/microdata/access.html) | Census Bureau | 2024 1-year | U.S. federal government work; no copyright in the U.S. (17 U.S.C. 105). Summarized, not copied from a terms page. | Household structures, jobs, pay and owning a home, as pooled tables only |
| `cev_2025` | [Current Population Survey Civic Engagement and Volunteering Supplement 2025](https://data.americorps.gov/d/m6yw-8nvi) | AmeriCorps with the Census Bureau | Sep 2025 | U.S. government work | Volunteering and help between neighbors by household type |
| `cev_2017` | [Current Population Survey Civic Engagement and Volunteering Supplement 2017](https://data.americorps.gov/d/twy4-5nxu) | AmeriCorps with the Census Bureau | Sep 2017 | U.S. government work | Kinds of organization volunteers serve |

Listed but not downloaded (`to_fetch`), so not credited as used: National Household Travel Survey 2022 (FHWA (ORNL)), Survey of Income and Program Participation (Census Bureau), Income and expense volatility research (JPMorgan Chase Institute), Consumer Complaint Database (CFPB), Panel Study of Income Dynamics (University of Michigan ISR), Health and Retirement Study (University of Michigan ISR), Demographic Outlook 2026-2056 (CBO), Distressed Communities Index (Economic Innovation Group), U.S. Climate Normals (NOAA NCEI).

### For Jason to check

- **Utility Disconnections Dashboard:** the manifest names the Energy Justice Lab (Indiana University) as publisher but gives the federal-work licence, which covers the EIA data in it and not necessarily the lab's dashboard and documentation.
- **fflate's version:** the copied file doesn't say. Replacing it with a release that carries its banner would settle it, but that changes a file every page loads, so it is left alone here.
- **Unpinned versions:** nothing pins the Python packages, Playwright or the fonts. A short `requirements.txt` for `sim/` (NumPy 2.4.6, pytest) would make the runs' environment explicit.
- **Where the credits show:** this file is a record. The README's file table already credits fflate and three.js's version; the About page's "Who made it" credits Jason and Claude only. A short open-source line on the About page would carry these credits to readers.
