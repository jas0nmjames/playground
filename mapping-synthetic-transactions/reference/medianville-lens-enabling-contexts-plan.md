# Systems lens: add the circumstances that helped (plan, Dec 1, 2026)

**Status:** plan for Jason to review. Lens content waits for his review (decisions 4.5 and 4.6), so the Claude Code brief gets written from this after he approves the draft list. **Target:** before the next big release (promoting `development` to `main` after wave 5). The humanities review in wave 5 should check this work.

## The problem (Jason, Dec 1)

The lens notes constraints on communities and people, but rarely benefits. Stable law, the financial system, steady government and regulation arguably created an environment where business and household wealth thrived, and the postwar boom built a middle class for many.

**Audit of `systems-lens/blocks.json` on `development` at 24826cf:** 88 circumstances across six blocks, nearly all constraints (closures, cuts, fees, distance, redlining, clearance). Almost every positive is a way of coping with a constraint:
- The balancing loops: savings circle, carpool, neighbor care, ride list, doubling up.
- Two exceptions: Dunmore P1 (the state pays Medicare premiums) and Larkin DW3 ("check cashers chosen on purpose", which shows people choosing, not just being acted on).

None of the institutions or policies that built wealth and stability appear.

**Why it happened:** the project looks for friction, and the first block was written by asking "what explains these failures?" Every later block followed that template. This is the H1 bias question ("which groups get frictions vs. conveniences") applied to the lens: some places are only ever explained by what went wrong.

**Why it matters for accuracy, not only balance:** the same policy often helped one place and excluded another. FHA mortgages and the GI Bill built Fox Hollow-style suburban equity, and the same lending rules produced Larkin's 1938 map. The interstates gave the suburbs and the warehouses their access and split Larkin. Told one way only, the history is wrong.

## Principles

1. **Every circumstance gets an effect:** `constrains`, `enables` or `both`. For `both`, say for whom each way.
2. **Same standard for both kinds:** composites of documented US patterns, `evidence_ids` where evidence exists, and a plain line on who was left out. Enabling entries describe documented effects, not boosterism.
3. **Contested claims are labeled as such.** "Stable institutions drove US prosperity" is a broadly supported view in economics, but its size and who it served are debated. Say "arguably" or name the debate where it applies.
4. **No block may be all constraint.** Each block gets at least three `enables` or `both` circumstances, and at least one upward loop where the data supports it.
5. **Display content only.** No `select` or `patterns` change, no tags change, no rerun. The tagger reads only `select` and `patterns`, so published tags stay valid.

## Draft content (for Jason to review and edit)

Ids are placeholders. Layer, then year, then the effect.

### Shared base (shown on every block, `scope: "nation"`)
- **Contracts and courts you can count on** (Political, ongoing, *enables*). Property and contract enforcement let households borrow, rent and start businesses. Unevenly enforced across history and groups.
- **Insured deposits** (Economic, 1933, *enables*). FDIC insurance ended bank runs for ordinary savers. It only helps those with an account, which ties it to the branch closures.
- **Social Security and Medicare** (Political, 1935 and 1965, *enables*). Halved old-age poverty and made aging in place possible. Early Social Security left out farm and domestic workers.

### Pelham Street (D1)
- **Jobs within walking distance** (Economic, today, *enables*). Downtown density keeps work reachable without a car.
- Recast **S1 "Services clustered downtown"** as *both*: help is close for downtown residents and far for everyone else.
- **Housing vouchers** (Political, 1974, *both*). Section 8 keeps rents within reach for holders; waitlists run years.

### Larkin Avenue (D2)
- **Fair Housing Act and Community Reinvestment Act** (Political, 1968 and 1977, *both*). Outlawed the lending rules behind the 1938 map and require banks to serve the places they draw deposits from. The branches still closed.
- **Tax refund season** (Economic, every spring, *enables*). Earned Income Tax Credit and Child Tax Credit refunds are the largest payment of the year for many households, and the simulated day (March 3) falls in it.
- **Immigrant-owned businesses on Larkin** (Social & cultural, 1990s on, *enables*). New arrivals' shops and restaurants refilled the strip after the plant closed.
- Recast **DE1 "Postwar houses getting old"** as *both*: once a step into ownership, now old stock.

### Fox Hollow (D3)
- **The 30-year mortgage and the GI Bill** (Historical, 1934 and 1944, *both*). Made owning a home ordinary for millions and built the suburban middle class. Black veterans and families were largely shut out.
- **Mortgage interest deduction** (Political, ongoing, *enables*). A yearly tax break that grows with the size of the loan.
- **Schools funded by property tax** (Political, ongoing, *both*). Well-funded schools here; the same rule leaves poorer districts with less.
- Recast **DH1 "Interchanges reach the farms"** as *both*: highway access created the land value and home equity, along with the car dependence.

### Mill Street, Ashford Mills (D4)
- Recast **EC1 "The college is the biggest employer"** as *enables*: steady jobs and a way to retrain after the mills.
- **Pell grants** (Political, 1972, *enables*). Make community college tuition close to free for low-income students.
- **Medicaid** (Political, 1965, *enables*). Covers many of the town's children and older adults. Coordinate with the coverage-paperwork circumstance (DW1).

### Main Street, Dunmore (D5)
- Tag **P1 "The state pays Medicare premiums"** as *enables* (it already is one).
- **Social Security as the town's steady income** (Economic, today, *enables*). Monthly checks with cost-of-living raises keep stores and churches running.
- **Rural electrification** (Historical, 1935–36, *enables*). Brought power to farms that private utilities had skipped.
- **USDA rural housing loans** (Political, 1949 on, *enables*). Mortgages with no down payment for rural buyers.

### Route 9 Crossroads (D6)
- **Crop insurance and farm programs** (Political, 1938 on, *both*). Steady farm incomes through bad years. Most of the money goes to the largest operations.
- **The county extension office** (Social & cultural, 1914 on, *enables*). Land-grant advice on crops, food safety and 4-H.
- Tag **S1 "Church ride lists"** as *enables*.

## Loops that run upward (hypotheses, like every loop)

- **Equity ladder** (Fox Hollow, R, up): home equity → cheaper credit → tuition or a business → income → more equity.
- **Buffer builds buffer** (Larkin, R, up): pay that arrives on time → a savings cushion → fewer fees → more savings. The counterpart of the Fee spiral.
- **Refund reset** (Larkin, B): a tax refund → paying down the payday loan → less borrowing next month.
- **Skills ladder** (Ashford, R, up): a credential → steadier hours → room to finish the next one.
- **Steady checks** (Dunmore, B): Social Security with cost-of-living raises → a stable budget → staying at home longer.

## Display (small renderer change)

- New fields on each context: `effect` (`constrains` / `enables` / `both`), `for_whom` (text, when `both`), and `scope: "nation"` for the shared base. On loops: `direction` (`down` / `up`).
- Plates: a second marker style for `enables`, a split marker for `both`. Colour waits for the layer-colour review (#121); use shape as well as colour.
- Callouts and the details sheet show the effect, and "for whom" when `both`.
- The details sheet's lists split into "What held it back" and "What helped".
- Each block's balance shows in its sheet, for example "6 helped · 11 held back · 4 both".
- The shared base appears once per block, on its layer, marked "across the country".

## Tests

- Extend `test_blocks_file_is_consistent`: every context has a valid `effect`; `for_whom` present when `both`; every block has at least three `enables` or `both`; loop `direction` valid.
- Keep the tagging-identity test: tagging the 10-household test run with the old and new `blocks.json` gives identical records and households.

## Evidence

Most of these have no row in `evidence.csv` yet. Add them in research pass E (already planned to include right-of-center sources: AEI, Manhattan Institute, Mercatus), which suits this work. Until then, leave `evidence_ids` empty and say on the About page that the enabling circumstances are drafted from general history and are being sourced.

## Order

1. Jason reviews and edits the draft list above (can fold into the deferred lens review in `medianville-open-items.md`).
2. Write the self-contained Claude Code brief from the approved list (Opus high writes it; Sonnet medium builds; fresh Opus review).
3. The wave 5 humanities review checks the lens for balance as a historian and a resident would read it.
4. Later (phase C): when circumstances drive the simulator, enabling ones become real inputs too (for example, an equity line on the ledger, parked as I4).

Model / effort / fan-out for this plan: Opus 5.5, Claude app; no subagents.
