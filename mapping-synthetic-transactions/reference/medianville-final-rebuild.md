# The final rebuild: practiced December 27, 2026

All 19 days were simulated with [simulator v3](medianville-simulator-v3.md) and the seven approved name changes, packed in a scratch copy and tested. **The published days have not changed.** This page is what to do when the real one runs.

The work is on the branch `claude/project-thread-inu55c`. It has the switches on, so it merges only together with the rebuilt days.

## Before starting

- **The simulator stays open for changes** (Jason, Dec 27). Freeze it, the addresses and the city plan only when the real rebuild starts.
- **The 320 hand-written records are drawn and written again after the last change**, if anything changed the people, organization names, homes or records. Record ids are given in time order, so adding or removing one record renumbers those after it. The current drafts fit only this practice run; use them as a model for tone and length.
- After such a change, start at step 1. Wording and viewer changes don't affect any of this.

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
| 7. `tools/build_agent_pages.py`, `node tools/compare_days.cjs`, `tools/externalities.py`; `tools/lens_places.py` once [#312](https://github.com/jas0nmjames/playground/pull/312) is merged | 1 min |
| 8. `tools/equity_audit.py`, `tools/equity_compare.py` | 1 min |
| 9. `sim/tests`, in four groups at once | 5 min |
| 10. Browser tests, one at a time (not run in this practice) | about 95 min, as measured on December 26 |

The addresses, buses, block households and 320 records are already on the branch. If nothing in the simulator changes, start at step 5.

**The block households are picked once.** The pick reads the day's records, and records depend on addresses, so picking again after step 3 gives different households. Don't repeat step 2.

**September 1 matters in step 3.** Seasonal farm workers' housing isn't occupied on March 3, so those households get no address from that day alone.

## What the practice confirmed

- Simulating March 3 twice gives the same files, byte for byte. With the hand-written text added, only `records.csv` and `summary.md` differ.
- All 43,521 households have a home in their own district on each of the 19 days.
- 320 of 320 hand-written records apply.
- Evidence ([scorecard](../sim/evidence/results/v3_rebuild_practice_typed_days_2027/evidence_checks.md)): every measured target is in range but three, all provisional and all resting on few records.
  - Card disputes over a charge the person never made (TR-01): 40.5 a day, target 28 to 38.
  - Rural thefts against suburban (TR-06): 0.28, target 0.35 to 0.65.
  - Missed appointments, no car against a car (CG-03): 2.19, target 2.4 to 4.2.

## What broke, and was fixed

- **People whose lives didn't add up:** grandchildren too old for their grandparents, take-home pay below zero after a health premium, SSI for people over its income limit, nursing visits paid by Medicare for people without it, people under 21 buying tobacco, and grocery pickup by car from homes without one.
- **More farm workers than beds.** Their number is now capped at the 71 beds.
- **Very long trips.** Miles past 30 are eased, and the longest round trip is about 82 miles.
- **SNAP balances below zero** after a purchase.
- **The order of the steps**, corrected above.
- **The data dictionary** was 7 characters under its limit. It now has the new columns and `card_timing.csv`, and splits into a second page.
- **Tests** that described the old city: the household counts by day, the pinned one-day run and those naming a switch as off.

## Known and left alone

- Four of 293 school buses spin quickly in a small turning circle (three of 281 in the published city). `tests/viewer/buses.test.cjs` looks at one in 40, and now meets one of them, so its "no snap turn" check fails until the turning circles are fixed.
- Some templated parking records say "by app" when the payment was cash.

## Built after the practice, off by default

Three switches in `config.NEXT_RUN`: `LOTTERY_2024`, `ONE_PLACE` and `SSI_PAY_OFFSET` ([what they do](medianville-simulator-v3.md#lottery-tickets-added-december-27-switch-off)). `simulate.py --next-run` turns them on. With them off, March 3 is byte for byte the practice run.

All 19 days ran with them on. Lottery spending averages $0.83 a resident a day over the year, against $0.84 nationally. People in two places at once are 65 to 157 on ordinary and hot days, and 88 on the storm day once power outages are left out (people can go out while the power is off). Two scorecard targets are out of range, both provisional and resting on few records: household thefts (TR-04, 13.8 a day, target 10 to 13.5) and rural thefts against suburban (TR-06, 0.23, target 0.35 to 0.65).

Turning them on changes the records, so start again at step 1, and Externalities' count of tobacco, lottery tickets and online bets will rise.

## Still to do at the real rebuild

- **Wording about race.** The published pages say race changes nothing in the run. That is no longer true. In the practice days, 2.10% of attempts fail or are abandoned in households headed by a Black person, 1.88% Hispanic and 1.11% white; the published days have 1.73, 1.65 and 1.58. About, the README, `docs/features.md` and the [equity audit](medianville-equity-audit.md) need new text.
- Read the Externalities page against its new counts.
- The welcome card's household story, the lens's people, the examples in `docs/features.md` and the capture scripts all name records or people who won't exist.
- Check that a receipt's payment steps show on a rebuilt day.
- `sim/tests/test_carry.py` is already pinned to this run.

## The seven name changes

Approved by Jason on December 26: ParcelPoint Delivery Hub is now Milepost Parcel Hub; Wellspring Pharmacy, Linden Pharmacy; Taco Rancho, Taco Zaguan; Comfort Keel Home Care, Porch Swing Home Care; Dog-Eared Books, Spine & Kettle Books; VaultBox, Keepcrate; Curry Up Truck, Curry Wagon. They are in `sim/medianville_sim/orgs.py`, and the search index and 320 records use them. Older versions and the archive keep the old names.

## The 320 hand-written records

Drawn from this run's March 3 and written from each record's facts alone. Two fresh readers checked every one against its facts, and 157 were corrected or made clearer. They live in `sim/detail_parts/`; edit them there and run `tools/merge_detailed.py`.
