# The final rebuild: December 28, 2026

All 19 published days were rebuilt with [simulator v3](medianville-simulator-v3.md) and everything else that was waiting ([decision 5.23](../story/decisions.md#523-the-published-days-are-rebuilt-for-the-last-time-dec-28-2026)). It was practiced the day before in a scratch copy, which is where most of the steps, times and fixes below come from. The build's own figures are in the [run record](../story/05-more-time/medianville-v2-run-record.md#the-final-rebuild-dec-28).

**Record ids are given in time order,** so any change to the people, organization names, homes or records renumbers the ones after it and voids the 320 hand-written texts. Wording and viewer changes don't.

## Steps and measured times

On a 4-core cloud machine, four days at a time, with Python 3.11 and numpy 2.4.6.

| Step | Time |
|---|---|
| 1. Simulate March 3 with `--block-households none`, and September 1 | 2 min for steps 1 to 4 |
| 2. Write `systems-lens/block-households.csv` from March 3's `block_id` | |
| 3. `tools/assign_addresses.py --fresh-households`, with `--zip` for March 3 **and** September 1 | |
| 4. `node tools/transit_plan.mjs --day ZIP` (the zip needs `records.csv`), then `python3 tools/miniature_board.py` | |
| 5. Simulate all 19 days | 8 min |
| 6. `tools/pack_runs.py`, `tools/retag_blocks.py`, `tools/pack_legs.py --runs` | 2 min |
| 7. `tools/build_agent_pages.py`, `node tools/compare_days.cjs`, `tools/externalities.py`; `tools/lens_places.py` | 1 min |
| 8. `tools/equity_audit.py`, `tools/equity_compare.py` | 1 min |
| 9. `sim/tests`, in four groups at once | 5 min |
| 10. Browser tests, one at a time | about 95 min |

The addresses, buses, block households and 320 records are in the repo. If nothing in the simulator changes, start at step 5. March 3 is simulated twice: once to draw the hand-written records, and again after `tools/merge_detailed.py` to put their text in.

**The block households are picked once.** The pick reads the day's records, and records depend on addresses, so picking again after step 3 gives different households. Don't repeat step 2.

**Run step 3 once more after step 6,** with `--fresh-households` and no `--zip`. The addresses come out the same, and `assignment.json` then names all 19 days (`sim/tests/test_addresses.py --run-slow` checks it).

**September 1 matters in step 3.** Seasonal farm workers' housing isn't occupied on March 3, so those households get no address from that day alone.

## What the build confirmed

- Adding the hand-written text to March 3 changes only `records.csv` and `summary.md`, and 320 of 320 records apply.
- All 43,521 households have a home in their own district on each of the 19 days.
- Evidence ([scorecard](../sim/evidence/results/v3_final_typed_days_2027/evidence_checks.md)): every measured target is in range but one. Rural thefts against suburban (TR-06) are 0.26, target 0.35 to 0.65; it is provisional and rests on very few records.
- Lottery spending averages $0.84 a resident a day over the year, the national figure it was fitted to.
- On March 3, 142 people are in two unrelated places at once, 692 before `ONE_PLACE`. Most are by design, such as a parent home with one sick child who drives another to school.

## What broke, and was fixed

- **People whose lives didn't add up:** grandchildren too old for their grandparents, take-home pay below zero after a health premium, SSI for people over its income limit, nursing visits paid by Medicare for people without it, people under 21 buying tobacco, and grocery pickup by car from homes without one.
- **More farm workers than beds.** Their number is now capped at the 71 beds.
- **Very long trips.** Miles past 30 are eased, and the longest round trip is about 82 miles.
- **SNAP balances below zero** after a purchase.
- **The order of the steps**, corrected above.
- **The data dictionary** was 7 characters under its limit. It now has the new columns and `card_timing.csv`, and splits into a second page.
- **Tests** that described the old city: the household counts by day, the pinned one-day run and those naming a switch as off.
- **Visits recorded at the wrong organization,** found while drawing the final 320. Legal aid, free tax help, energy assistance, the WIC clinic and market tokens are planned early and written later in the day, and took whichever organization came last. A divorce could also retain an immigration firm.
- **Stock phrases that contradicted their record.** The [evals](medianville-project-plan.md) had a fresh reader compare 120 generated descriptions with their records, and 26 didn't match: "paid in quarters" on a card payment, "forty dollars" on a $100 withdrawal, "evening of job applications" at 1:30 PM. About 135 phrases in `text_lib.py` now say only what is true for everyone they can be used for, talk of money running out is kept to homes under $60,000 a year, and a caregiver's words for the person they help follow the household list. Fifteen of the hand-written texts were corrected the same way. Only the two text columns changed on the 19 days. The 26 of 120 stays the evals' first result.
- **Three things the browser tests caught in the site.** The records' new reason `vehicle_lost` had no name there and is now "car taken by the lender". Finding "back pay" also brought up trips "there and back to pay" a bill. The Miniature could draw a few more figures than its limit of 90 once trips to work were on the board. Four tests also expected the old city's numbers or views.
- **Two wordings the fresh readers caught:** an eviction notice for people who own their home, and WIC formula turned away for families with no baby.

## Known and left alone

- One of 293 school buses spins quickly in a small turning circle on its way to school (three of 281 in the days before). `tests/viewer/buses.test.cjs` looks at one trip in 40 and passes.
- Some part-time workers lose very little when a shift is cut: on March 3, 18 of 207 lost hours work out to less than $7.25 an hour. The simulator divides a year's pay by 2,080 hours, whatever the person's hours are.
- A few organizations don't suit the job, such as a concrete company fixing an electrical panel.
- Rent, coverage, tax credits and SSI that don't fit a household are listed in the [README](../README.md) under "What the simulator still gets wrong".

## Wording that changed with the days

- Race now has an effect: About, the README, `docs/features.md` and the [equity audit](medianville-equity-audit.md#56-the-final-rebuild-dec-28).
- The welcome card's household, the examples in `docs/features.md`, and the record ids in `tools/capture_readme_gifs.mjs` and the browser tests.
- `tools/capture_social_video.mjs` still names a household of the earlier city. It checks its facts before filming, so it stops until a new household is chosen.
- The README's moving pictures were filmed in the earlier city and show its records.

## The seven name changes

Approved by Jason on December 26: ParcelPoint Delivery Hub is now Milepost Parcel Hub; Wellspring Pharmacy, Linden Pharmacy; Taco Rancho, Taco Zaguan; Comfort Keel Home Care, Porch Swing Home Care; Dog-Eared Books, Spine & Kettle Books; VaultBox, Keepcrate; Curry Up Truck, Curry Wagon. They are in `sim/medianville_sim/orgs.py`, and the search index and 320 records use them. Older versions and the archive keep the old names.

## The 320 hand-written records

Drawn from the final March 3 with

    python3 tools/sample_records.py RUN/2027-03-03 CARDS.md --n 320 --salt 1000 --compare OLD/records.csv --selection sim/detail_parts/selection.json --compact

where `OLD` is the published March 3 of December 26. They were written from each record's facts alone, and two fresh readers checked every one against them. The text lives in `sim/detail_parts/`; edit it there and run `tools/merge_detailed.py`.
