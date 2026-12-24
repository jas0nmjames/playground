# What worked: the `worked_tags` column

December 24, 2026. The success patterns in the project plan's step 2.3 ("v2.1 retag with success patterns"). The stable-block half of v2.1 shipped earlier ([decision 4.8](../story/decisions.md#48-block-households-pinned-once-living-on-their-blocks)).

**Why:** a record already says what got in the way (`friction_tags`), but the only sign that something went right was `outcome` = completed, which covers a cup of coffee as well as a benefits renewal that went through on the second try. `worked_tags` names what worked, so it can be searched and counted the way frictions are.

**Status:** built and switched off (`WORKED_TAGS` in `sim/medianville_sim/config.py`). It is in `NEXT_RUN`, so the column arrives with the next rebuild. No published day changes until then. Find and the data explorer show the tags on any day that has the column, and leave the subject out on a day that doesn't ([decision 3.78](../story/decisions.md#378-find-offers-what-worked-beside-what-got-in-the-way)).

## The tags

A tag marks a pattern that answers a friction the simulator already models. Ordinary completion gets no tag. A record can carry several, and can carry a friction as well: a paratransit ride that came after a long wait has both. Counts are the published baseline day, Wednesday, March 3, 2027.

| Tag | What it means | Answers | Evidence | Records |
|---|---|---|---|--:|
| `second_try_worked` | An earlier try at the same thing failed that day, and this one went through: a declined payment made another way, a claims site that came back, the next bus | insufficient_funds, outage, wait | E110, E123 | 1,397 |
| `someone_helped` | Help that crossed households: a relative, neighbor or friend, volunteering, or family money after a bill came up short. Mostly on the record of the person giving it | caregiving_conflict, no_transit, insufficient_funds | E094, E097, E107 | 11,154 |
| `program_paid` | A public program paid the whole cost and the person owed nothing | insufficient_funds | E133, E136 | 5,171 |
| `service_filled_gap` | A service that exists to close a gap: library computers, paratransit, home-delivered meals, free tax filing, community and public health clinics, legal aid, energy assistance, market match | digital_barrier, no_transit, disability_access, fee | none cited | 648 |
| `arrived_on_time` | Social Security or a direct-deposit paycheck landed with no hold | pending_hold | E112, E113 | 4,384 |
| `paperwork_in` | A renewal, claim or report was filed, or the SNAP interview call was answered. Filed, not approved | paperwork, missing_document | E115, E116 | 248 |
| `savings_cushion` | Money moved from savings when checking ran low | insufficient_funds | E119 | 177 |
| `scam_refused` | A scam attempt was turned away with no loss | scam_attempt | none cited | 331 |

In all, 23,413 of 212,215 records (11.0%) carry a worked tag, 33,668 carry a friction tag and 4,368 carry both. The evidence column names findings on the same subject; the counts come from the simulator's existing rates, and nothing was tuned to them.

## What is left out, and why

- **Links that look like a second try but aren't.** An out-of-stock item is still missing from the grocery trip it is linked to. A prescription filled two minutes after one was refused is a different prescription. The same goes for items WIC rejected at the register.
- **Payments that went through by overdrawing the account.**
- **Care inside a household**: caregiving at home, covering a missed aide shift, taking a spouse to the doctor. The family absorbed the cost, which is not the same as the thing working.
- **Food pantries and shelter nights.** Their use counts unmet need.
- **Reconnection after a shutoff, and a tow after a breakdown.** The service came back, at a price.
- **SNAP, TANF and unemployment deposits** from `arrived_on_time`: the project has a source for federal payments and direct deposit, not for these.
- **Second tries on a later day.** Only links within the day are read, so in a run of several days `second_try_worked` is an undercount.

## By group

Share of households with at least one such record on March 3, from `python3 tools/worked_tags.py`, which reads any published day without changing it. Race is a label in v2, so gaps by race come from where people live and what they earn. A higher share of `second_try_worked` or `program_paid` also means more first tries failed, or more people qualified; it is not a ranking of who has it better.

**By race and ethnicity of the head**, % of households with at least one

| Group | Households | `second_try_worked` | `someone_helped` | `program_paid` | `service_filled_gap` | `arrived_on_time` | `paperwork_in` | `savings_cushion` | `scam_refused` |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| White, non-Hispanic | 23,158 | 2.8 | 23.7 | 8.8 | 1.5 | 9.4 | 0.6 | 0.4 | 0.9 |
| Hispanic | 7,851 | 3.4 | 23.5 | 9.5 | 1.5 | 9.6 | 0.6 | 0.4 | 0.7 |
| Black, non-Hispanic | 5,449 | 3.8 | 22.8 | 9.1 | 1.4 | 9.1 | 0.6 | 0.5 | 0.7 |
| Asian, non-Hispanic | 2,858 | 4.0 | 21.9 | 8.5 | 1.4 | 9.8 | 0.7 | 0.5 | 0.6 |
| Multiracial or other | 1,841 | 3.2 | 24.3 | 8.7 | 1.4 | 9.2 | 0.5 | 0.5 | 0.8 |
| American Indian or Alaska Native | 243 | 3.7 | 22.2 | 12.8 | 2.5 | 10.3 | 0.8 | 0.8 | 1.2 |

**By household type**, % of households with at least one

| Group | Households | `second_try_worked` | `someone_helped` | `program_paid` | `service_filled_gap` | `arrived_on_time` | `paperwork_in` | `savings_cushion` | `scam_refused` |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| alone | 11,382 | 2.1 | 13.9 | 13.4 | 1.5 | 13.4 | 0.4 | 0.6 | 0.4 |
| married_nokids | 10,635 | 2.3 | 26.6 | 7.6 | 2.3 | 7.4 | 0.5 | 0.2 | 1.1 |
| married_kids | 6,850 | 3.2 | 27.2 | 6.3 | 0.8 | 8.0 | 0.7 | 0.2 | 0.8 |
| adult_child | 3,488 | 5.8 | 34.8 | 4.8 | 1.1 | 9.8 | 0.7 | 0.6 | 1.2 |
| single_parent | 2,938 | 3.0 | 18.6 | 12.9 | 0.8 | 5.4 | 0.7 | 0.6 | 0.4 |
| roommates | 2,515 | 6.1 | 20.3 | 4.1 | 0.8 | 7.7 | 1.0 | 0.8 | 0.7 |
| multigen | 2,119 | 5.5 | 38.4 | 10.0 | 2.4 | 10.6 | 0.5 | 0.4 | 1.2 |
| cohab_kids | 1,030 | 3.5 | 20.6 | 6.2 | 0.7 | 8.5 | 0.7 | 0.3 | 0.5 |
| other_family | 443 | 3.2 | 30.2 | 8.4 | 1.1 | 9.0 | 0.7 | 0.0 | 1.6 |

**By district**, % of households with at least one

| Group | Households | `second_try_worked` | `someone_helped` | `program_paid` | `service_filled_gap` | `arrived_on_time` | `paperwork_in` | `savings_cushion` | `scam_refused` |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| D1 | 13,789 | 4.1 | 21.3 | 8.5 | 1.3 | 9.1 | 0.7 | 0.5 | 0.7 |
| D3 | 8,352 | 2.4 | 24.3 | 6.5 | 1.5 | 8.4 | 0.5 | 0.2 | 0.9 |
| D2 | 8,023 | 3.3 | 24.0 | 10.7 | 1.4 | 10.5 | 0.5 | 0.5 | 0.8 |
| D4 | 5,397 | 2.7 | 24.5 | 9.2 | 1.7 | 9.6 | 0.4 | 0.4 | 0.9 |
| D5 | 3,392 | 2.4 | 25.3 | 11.8 | 2.0 | 10.4 | 0.6 | 0.4 | 0.9 |
| D6 | 2,447 | 1.6 | 26.1 | 9.9 | 1.7 | 9.7 | 0.6 | 0.7 | 0.8 |

## How it is built

`sim/medianville_sim/worked.py` runs after the day is simulated, reads each record and the record it is linked to, and uses no random numbers. With the switch on, a full March 3 run gives the published records plus this one last column, so all 300 hand-written records are kept; with it off, every table matches the published zip byte for byte. Tests: `sim/tests/test_worked.py`.

## At the rebuild

- Moving `NEXT_RUN` into `PARAMS` turns it on; change `test_off_by_default`, and add `worked_tags` to `DICT`, `VALUES` and `MULTI` in `tools/build_agent_pages.py`. Its column check needs to allow v1, which stays without the column.
- The crime, fraud and trust records will add their own things that worked (a refund, a returned item). Add those jobs to the rules in `worked.py` when they land.
- "What worked" appears in Find and the data explorer by itself. Add it to `docs/features.md` and the release notes. A new tag needs its words in `WORKED` in `runs.js`; the city keeps eight tags in one byte per record, so a ninth needs a wider array in `real-day.js` (`D.ok`).
