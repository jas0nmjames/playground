# Medianville impacts research: energy, carbon and water (I3)

Impacts plan step I3, Dec 23, 2026: what is published about the energy, carbon and water behind a model request, how wide the ranges are, and how the playground's three working factors (18 Wh per model API request, 0.386 kg CO₂ per kWh, 0.5 L per kWh) sit against them. Research only: nothing in the README tables changes here. The "not measured" rows wait for Jason's decision, and the proposals at the end are for him to accept or not.

Model / effort / fan-out: Claude Code on Opus 5.5, low effort, no subagents. Web search only: arxiv.org, simonpcouch.com and simonwillison.net could not be opened from this session, so figures from those sources come from their abstracts or from summaries, and are marked so.

## In short

- **Anthropic publishes no energy, carbon or water figure** for Claude: not per request, not per model, not in total. Its IPO filing describes power and water as business risks without numbers. The honest label for a Claude-specific figure is **undisclosed**. What Anthropic has published is a commitment about who pays for grid upgrades (Feb 11, 2026).
- **18 Wh per model request is a reasonable middle for Claude Code, and it is an estimate.** Published chat figures are far lower (about 0.24 to 0.34 Wh for a median chat prompt), but a Claude Code request re-reads a long context every turn. The one published reconstruction of heavy Claude Code use works out to about 5 to 24 Wh per model call, with a middle near 12 Wh. 18 Wh sits inside that range.
- **0.386 kg CO₂ per kWh is the US grid average from EPA's eGRID2021.** The newer eGRID2023 average is about 0.348. Both are location-based (the grid's actual mix); the cloud providers' own market-based figures, which count renewable purchases, would be far lower.
- **0.5 L per kWh fits water used at the data centre only.** Counting the water used to generate the electricity adds several litres per kWh at the US average, so the total could be about ten times the playground's figure. Which scope to show is a choice, and it should be said.
- **Making the chips is left out today.** Google's own study puts manufacturing at under 30% of a TPU's lifetime emissions; Mistral's put hardware at 11% of emissions and 5% of water for one model. Training the model is also left out, and its share for Claude is undisclosed.

## 1. Energy per request

| Source | Figure | What it counts | Kind |
|---|---|---|---|
| Google, Gemini Apps, May 2025 ([paper](https://arxiv.org/abs/2508.15734), abstract read) | 0.24 Wh per median text prompt; 0.10 Wh counting active chips only | Chips, host, idle capacity, data centre overhead | Measured by the company |
| OpenAI, Sam Altman, *The Gentle Singularity* (June 2025, via [Epoch AI coverage](https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use)) | About 0.34 Wh per average ChatGPT query | Not stated | Company statement, no method |
| [Epoch AI](https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use) (Feb 2025) | About 0.3 Wh per GPT-4o query, likely high | 500 output tokens, pessimistic power and utilisation | Independent estimate |
| Jegham et al., "How Hungry is AI?" ([arXiv 2505.09598](https://arxiv.org/abs/2505.09598), v6, Nov 2025; abstract and summaries) | 0.42 Wh for a short GPT-4o query; over 29 Wh for the heaviest models on a long prompt; Claude 3.7 Sonnet about 0.95 Wh for a short prompt (as summarised) and the most "eco-efficient" model in its ranking | Modelled from API speed, assumed hardware, PUE | Independent estimate |
| Mistral Large 2 life cycle study with Carbone 4 and ADEME ([coverage](https://www.deeplearning.ai/the-batch/french-ai-startup-discloses-full-lifecycle-consumption-and-emissions-for-mistral-large-2)) | 1.14 g CO₂e and 45 mL water per 400-token reply (no energy figure given) | Whole life cycle, hardware included | Company study, peer-reviewed by two consultancies |
| Zeke Hausfather, eight weeks of his own Claude Code use, 2026 ([summary](https://www.neoteo.com/en/zeke-hausfather-estimated-170-kwh-for-eight-weeks-of-claude-code-use); original not found) | 170 kWh (range 70 to 330) over 1,138 typed prompts, about 14,000 model calls and 3.2 billion tokens; cache re-reads were 96% of tokens | Data centre electricity | Independent estimate |
| Simon Couch, "Electricity use of AI coding agents" ([post](https://simonpcouch.com/blog/2026-01-20-cc-impact/), Jan 2026; summaries only) | A median Claude Code session of about 41 Wh; a heavy day around the same as running a dishwasher | From his own session logs | Independent estimate |

Derived here (division only, labelled as such): Hausfather's figures come to about **12 Wh per model call** (5 to 24 Wh across his range) and about 150 Wh per typed prompt.

What the spread means:

- **The unit matters most.** A chat "prompt" and a Claude Code "model API request" are different things. A coding agent sends the whole conversation and the files it has read with every request, so a request costs tens of times a chat prompt. The playground counts model requests (deduplicated by message id), the same unit as Hausfather's model calls, which is why the comparison holds. The root README's footnote says "per prompt", which reads as the chat unit; the audit (I1) already flags the wording.
- **What is counted moves figures two- to threefold.** Google's own paper gives 0.10 Wh counting chips only and 0.24 Wh counting the whole data centre.
- **How cache re-reads are costed is the largest assumption** in the Claude Code estimates. Hausfather's central case costs a cached token at a tenth of a fresh one; most of his range comes from that choice.
- **The source of the playground's 18 Wh is not recorded** (I1). It lands within the published range for agentic requests, so it can stay as the middle, labelled an estimate, with a range beside it.

## 2. Carbon per kWh

| Source | Figure | Notes |
|---|---|---|
| EPA eGRID2021, US total output rate ([summary tables](https://www.epa.gov/system/files/documents/2023-01/eGRID2021_summary_tables.pdf)) | 852.3 lb CO₂/MWh = **0.387 kg/kWh** | Matches the playground's 0.386; almost certainly its origin |
| EPA eGRID2023, US ([summary tables rev 2](https://www.epa.gov/system/files/documents/2025-06/summary_tables_rev2.pdf)) | 767.2 lb CO₂/MWh = **0.348 kg/kWh** (770.9 lb CO₂e = 0.350) | The latest release; EPA recommends total output rates for electricity use |
| EPA eGRID2023, ERCOT (Texas) ([summary data](https://epa.gov/egrid/summary-data)) | 738.0 lb/MWh = 0.335 kg/kWh | Texas is one of Anthropic's own-build sites (section 5) |
| Amazon, 2025 ([sustainability](https://sustainability.aboutamazon.com/products-services/the-cloud)) | 100% of electricity matched with renewable energy, third year | Market-based: annual matching, not hour by hour. Amazon's total emissions still rose 16% in 2025, electricity-related emissions 34% ([DCD](https://www.datacenterdynamics.com/en/news/amazons-carbon-emissions-grow-by-16-percent-in-2025-on-the-back-of-record-data-center-capacity-additions/)) |
| Google, Gemini prompt (paper above) | 0.03 g CO₂e per median prompt; 44× drop in a year | Market-based, with Google's clean energy purchases |

The choice between **location-based** (what the local grid emitted) and **market-based** (after the company's renewable purchases) moves a figure by most of its size. The playground uses location-based, which is the more cautious one and needs no trust in contracts that are not public. Since no one outside Anthropic knows which data centre served a given request, the national average is a fair stand-in; it should say that.

## 3. Water per kWh

Two scopes, and the published numbers disagree on both:

| Scope | Source | Figure |
|---|---|---|
| On site (cooling) | AWS, 2025 ([AWS sustainability](https://aws.amazon.com/sustainability/)) | 0.12 L withdrawn per kWh of IT load; regions from 0.02 (Stockholm) to 2.85 (Jakarta) ([TechRadar](https://www.techradar.com/pro/amazon-reveals-exactly-how-much-water-its-data-centers-used-last-year-and-claims-its-2-5-billion-gallons-puts-it-below-the-industry-average)) |
| On site | Microsoft, fiscal 2025 (as reported by [Techzine](https://www.techzine.eu/news/infrastructure/142089/amazon-says-its-data-centers-use-significantly-less-water-than-its-competitors/)) | 0.27 L per kWh |
| On site | Google | No WUE published; secondary estimates near 1.1 to 1.25 L/kWh, unverified. Replenished about 78% of its 2025 freshwater consumption ([2026 report](https://sustainability.google/google-2026-environmental-report/)) |
| On site | LBNL, all US data centres, 2023 ([report](https://eta-publications.lbl.gov/publications/2024-lbnl-data-center-energy-usage-report), via [coverage](https://aihub.org/2025/09/24/data-centers-consume-massive-amounts-of-water-companies-rarely-tell-the-public-exactly-how-much)) | 64 billion L over 176 TWh: **about 0.36 L/kWh** (derived here) |
| From electricity | LBNL, same report and coverage | 800 billion L, about twelve times the on-site water: **about 4.5 L/kWh** (derived here) |
| Both, per reply | Mistral Large 2 (above) | 45 mL per 400-token reply, whole life cycle |
| Both, per prompt | Google, Gemini (above) | 0.26 mL per median prompt, on site only |

The playground's 0.5 L/kWh sits at the high end of the on-site figures and leaves out the electricity's water. Counting both at the US average would be roughly 5 L/kWh. Two cautions sit on the other side: AWS counts withdrawal while most studies count consumption, and the off-site figures count evaporation from hydro reservoirs, which some critics think inflates them ([David Mytton](https://davidmytton.blog/overestimating-ai-water-footprint/)). Andy Masley ([summary](https://simonwillison.net/tags/andy-masley/)) puts all US data centres at about 0.2% of US consumptive freshwater in 2023. Shaolei Ren, whose 2023 paper ([arXiv 2304.03271](https://arxiv.org/abs/2304.03271)) gave the "bottle of water" estimate, has reportedly revised it to about 15 mL per prompt, 5 mL of it on site (as quoted by Masley; not checked against Ren's own words). Where water matters most is local: a site in a dry basin costs a place more than the same litres elsewhere.

## 4. Making the hardware

- **Google, "Life-Cycle Emissions of AI Hardware"** ([arXiv 2502.01671](https://arxiv.org/abs/2502.01671); [blog](https://cloud.google.com/blog/topics/sustainability/tpus-improved-carbon-efficiency-of-ai-workloads-by-3x), Feb 2025): the first published cradle-to-grave study of an AI accelerator. Operational electricity is "the vast majority (70%+)" of a TPU's lifetime emissions, so manufacturing, transport and disposal are up to about 30%, a share that grows as grids get cleaner. Carbon per unit of compute improved 3× from TPU v4i to v6e.
- **Mistral Large 2** (above): hardware manufacturing, transport and end of life are 11% of emissions, 5% of water and 61% of materials use over training plus 18 months of use.
- **Claude's hardware** (Trainium, TPU and Nvidia GPUs, section 5) has no published life cycle figure from Anthropic. Amazon and Nvidia have not published one per chip either, as far as this search found.

A fair reading: adding manufacturing would raise the playground's carbon by somewhere between a tenth and two fifths of today's figure, taken from those two studies. That is an estimate from other companies' hardware, not a Claude figure.

## 5. What Anthropic and its cloud providers have said

**Anthropic.**
- **No figures.** Stanford's Foundation Model Transparency Index scored Anthropic's energy and emissions disclosure "not disclosed" for Claude 3 ([FMTI, May 2024](https://crfm.stanford.edu/fmti/May-2024/company-reports/Anthropic_Claude%203.html)). The S-1 filed in October 2026 ([SEC](https://www.sec.gov/Archives/edgar/data/0002130357/000162828026067168/anthropicpbc-sx1.htm)) "contains no quantitative information on Anthropic's greenhouse gas emissions, energy consumption, or water use", in the words of a Domini Impact Investments analyst ([Business Standard](https://www.business-standard.com/technology/artificial-intelligence/anthropic-ipo-filing-warns-of-power-water-and-climate-related-risks-126102601519_1.html)). No net-zero target or sustainability report was found.
- **Electricity costs pledge, Feb 11, 2026** ([Anthropic](https://www.anthropic.com/news/covering-electricity-price-increases)): pay 100% of grid upgrades to connect its data centres through its own electricity charges; work to bring new generation online to match its needs; cover demand-driven price rises where new generation isn't yet running; invest in curtailment at peak demand; water-efficient cooling. It applies to data centres built for Anthropic's own workloads; for leased capacity it is "exploring further ways". No carbon, water or renewable figures. Coverage called it short on detail ([Yahoo Finance](https://finance.yahoo.com/news/anthropic-vowed-pay-electricity-price-214000249.html)).
- **S-1 risk factors** (as reported): data centre development drawing "public controversy and regulatory scrutiny regarding environmental impact, land and water use"; the voluntary commitments raising operating costs; competition for natural gas supply as operators turn to gas generation; heat raising cooling needs.

**Where Claude runs** (no request can be traced to a site from outside):
- **AWS**, the primary cloud and training partner: Project Rainier in New Carlisle, Indiana, nearly 500,000 Trainium2 chips, air-cooled; served by AEP in the PJM grid, with no public source naming its generation ([Epoch AI](https://epoch.ai/data/data-centers/satellite-explorer/AnthropicAmazonProjectRainierNewCarlisleIndiana), [Black Ridge Research](https://blackridgeresearch.com/project-profiles/aws-project-rainier-new-carlisle-indiana-usa-data-center-supercluster-cost-contractors-timeline-latest-updates)).
- **Google Cloud TPUs**: up to a million TPUs, over 1 GW in 2026 ([Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/anthropic-signs-deal-with-google-cloud-to-expand-tpu-chip-capacity-ai-company-expects-to-have-over-1gw-of-processing-power-in-2026)); about 3.5 GW more from 2027 with Broadcom, mostly in the US ([ITPro](https://www.itpro.com/infrastructure/anthropic-pens-multi-gigawatt-tpu-deal-with-google-and-broadcom-as-claude-demand-picks-up)).
- **Microsoft Azure and Nvidia**: $30 billion of Azure compute and up to 1 GW on Nvidia systems, Nov 2025 ([Anthropic](https://www.anthropic.com/news/microsoft-nvidia-anthropic-announce-strategic-partnerships)).
- **Own builds with Fluidstack** in Texas and New York, coming online through 2026 ([ITPro](https://www.itpro.com/infrastructure/anthropic-pens-multi-gigawatt-tpu-deal-with-google-and-broadcom-as-claude-demand-picks-up)), the sites the electricity pledge covers directly.

**The providers' own reports** (each covers the whole company, not Claude): Amazon matched 100% of its electricity with renewables in 2025 at a PUE of 1.14 and AWS WUE 0.12; Google's fleet PUE was 1.09 in 2025; Microsoft's WUE was 0.27 in fiscal 2025. Sources in sections 2 and 3.

**The whole picture**: US data centres used 176 TWh in 2023, 4.4% of US electricity, and may use 325 to 580 TWh by 2028 ([LBNL](https://eta-publications.lbl.gov/publications/2024-lbnl-data-center-energy-usage-report)); worldwide, 415 TWh in 2024, about 945 TWh by 2030 ([IEA](https://www.iea.org/reports/energy-and-ai/executive-summary)).

## Proposals for Jason (nothing applied)

1. **Energy**: keep 18 Wh per model request as the middle, labelled "estimate", with a range of **5 to 25 Wh** beside it (from Hausfather's range, rounded). Say plainly that it is a Claude Code request, not a chat prompt, which also settles the "per prompt" wording.
2. **Carbon**: either keep 0.386 (eGRID2021) and name its source, or move to **0.348 kg/kWh (eGRID2023)**, which lowers every carbon figure by about 10%. Say it is location-based.
3. **Water**: keep 0.5 L/kWh and call it "on site", and show the water behind the electricity as its own row or note (about **4.5 L/kWh**, US average, derived from LBNL), or leave it out and say so.
4. **Hardware and training**: show both as "not included", with the 10 to 40% hardware share above as context, and training as undisclosed.
5. **Anthropic's own figures**: "undisclosed", with the electricity pledge quoted as what it has committed to.

Sources across the spectrum were sought on purpose: companies (Google, Amazon, Microsoft, Mistral, OpenAI, Anthropic), government (EPA, LBNL, IEA), academic preprints (Jegham, Ren, Google's hardware study), independent analysts (Epoch AI, Hausfather, Couch), critics of high estimates (Masley, Mytton) and of low disclosure (Domini, FMTI). None of these figures is Claude's own.
