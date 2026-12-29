#!/usr/bin/env python3
"""Generate one simulated day (or several) of transactions for Medianville, a synthetic American city.

    python simulate.py                                  # Wednesday, March 3, 2027, full city, seed 20270303
    python simulate.py --date 2027-03-05 --out out_fri  # another day, same residents
    python simulate.py --weather storm                  # shock scenario
    python simulate.py --days 5 --out week              # move the city forward day by day, carrying balances and chains
    python simulate.py --date 2027-03-01 --days 31 --out month   # the month run (phase 4): see reference/medianville-2027-03-month-run-record.md
    python simulate.py --households 4000                # 10% sample for quick runs (weights in households.csv)
"""
import argparse
import csv
import datetime as dt
import json
import os
import time

from medianville_sim import blocks, cardtiming, carry, context, disparity, help_jobs, main, output, trips
from medianville_sim.config import NEXT_RUN, PARAMS

HERE = os.path.dirname(os.path.abspath(__file__))


def load_overrides(path):
    ov = {}
    if path and os.path.exists(path):
        with open(path, newline="", encoding="utf-8") as f:
            for r in csv.DictReader(f):
                ov[r["record_id"]] = (r["job_category"], r["actor_person_id"], r["job_statement"], r["narrative"])
    return ov


def save_state(sim, path):
    st = {"date": sim.cal["iso"], "wallets": {W.wid: [W.bank, W.cash, W.prepaid, W.cc_bal, W.savings] for W in sim.wallets},
          "benefits": {H.hid: [H.snap_bal, H.wic_bal] for H in sim.households if H.snap or H.wic}}
    if sim.carry is not None:
        st["carry"] = sim.carry.to_state()
    with open(path, "w") as f:
        json.dump(st, f)


def read_state(path):
    with open(path) as f:
        return json.load(f)


def load_state(sim, path):
    st = read_state(path)
    for W in sim.wallets:
        v = st["wallets"].get(W.wid)
        if v:
            W.bank, W.cash, W.prepaid, W.cc_bal, W.savings = v
            W.start = (W.bank, W.cash, W.prepaid, W.cc_bal, W.savings)
    for H in sim.households:
        v = st["benefits"].get(H.hid)
        if v:
            H.snap_bal, H.wic_bal = v
            if H.wallets:
                H.wallets[0].snap_start = H.snap_bal
    return st["date"]


def run_day(cfg, out, state_in=None, state_out=None, overrides=None, blocks_path=None, log=print, carried=False, block_households=None):
    """Simulate one day. With state_in, or carried=True on a run's first day, the day is carried: it starts from the
    balances and unfinished business of the day before (medianville_sim/carry.py). Otherwise it is a one-day run.
    block_households: a path to a household id -> block id file (systems-lens/block-households.csv); with it the
    mapped blocks' households are fixed instead of selected from the day."""
    t0 = time.time()
    log("Medianville %s (seed %s, %s households, weather %s)" % (cfg["SIM_DATE"], cfg["RANDOM_SEED"], cfg["N_HOUSEHOLDS"], cfg["WEATHER"]))
    sim = main.build(cfg, log=log)
    if state_in:
        log("  carried balances forward from %s" % load_state(sim, state_in))
        st = read_state(state_in).get("carry")
        c = carry.Carry.from_state(st) if st else carry.Carry(cfg["RANDOM_SEED"], sim.cal["iso"])
        c.start_day(sim)
    elif carried:
        carry.Carry(cfg["RANDOM_SEED"], sim.cal["iso"]).start_day(sim)
    main.simulate(sim, log=log)
    os.makedirs(out, exist_ok=True)
    tagger = None
    if blocks_path:
        pin = blocks.load_pinned(block_households) if block_households else None
        tagger = blocks.Tagger(sim, blocks.load(blocks_path), income_mix=output.income_mix, pinned=pin)
        log("  tagged %d households into %d mapped blocks from %s%s" % (len(tagger.block_of), len(tagger.doc["blocks"]), os.path.relpath(blocks_path),
                                                                    " (households pinned by %s)" % os.path.relpath(block_households) if pin else ""))
    output.write_tables(sim, out, tagger)
    # hand-written text belongs to the baseline day only (same date, seed, size, weather and prices, no carried state)
    baseline = sim.carry is None and all(cfg.get(k) == PARAMS.get(k) for k in PARAMS)
    ov = load_overrides(overrides) if baseline else {}
    n_ov = sim.write_records(os.path.join(out, "records.csv"), ov, tagger)
    if sim.carry is not None:
        sim.carry.after_write(sim, out)
    n_legs = trips.write(out, sim=sim) if cfg.get("TRIP_LEGS", True) else 0      # legs.csv: the way home, walks to stops and from parking (a sidecar)
    if cfg.get("CARD_TIMING"):
        log("  card_timing.csv: %d card payments" % cardtiming.write(sim, out))
    S = output.summarize(sim)
    context.write_context(sim, os.path.join(out, "public_services_context.csv"))
    context.write_assumptions(sim, os.path.join(out, "assumptions.csv"), S)
    with open(os.path.join(out, "summary.md"), "w", encoding="utf-8") as f:
        f.write(output.write_summary(sim, S, None, n_ov))
    if cfg.get("SUMMARY_DISPARITY"):
        disparity.append(out, cfg.get("V3_PEOPLE"))       # outcomes by group (equity audit I2c), read back from the tables just written
    if state_out:
        save_state(sim, state_out)
    log("  wrote %d records to %s (%d with hand-written text) and %d legs in %.0fs" % (len(sim.rows), out, n_ov, n_legs, time.time() - t0))
    return sim, S


def cli():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--date", default=PARAMS["SIM_DATE"].isoformat(), help="simulation date, YYYY-MM-DD")
    ap.add_argument("--seed", type=int, default=PARAMS["RANDOM_SEED"])
    ap.add_argument("--households", type=int, default=PARAMS["N_HOUSEHOLDS"], help="41400 is the full city")
    ap.add_argument("--weather", default=PARAMS["WEATHER"], choices=["ordinary", "storm", "heat"])
    ap.add_argument("--out", default="out")
    ap.add_argument("--days", type=int, default=1, help="simulate this many consecutive days, carrying balances and unfinished business forward")
    ap.add_argument("--state-in", help="balances and carried state saved by an earlier run (state.json); the day is carried")
    ap.add_argument("--state-out", help="where to save end-of-day balances and carried state")
    ap.add_argument("--carry", action="store_true", help="carry a single day even without --state-in (the first day of a run continued with --state-in)")
    ap.add_argument("--gas-price", type=float, default=PARAMS["GAS_PRICE"])
    ap.add_argument("--grocery-price-mult", type=float, default=PARAMS["GROCERY_PRICE_MULT"])
    ap.add_argument("--portal-outage", default="640-805", help="state benefits portal outage as START-END minutes after midnight, or 'none'")
    ap.add_argument("--blocks", default=blocks.find_blocks(HERE + "/medianville_sim/x"), help="the systems lens's mapped blocks (blocks.json); tags records with block_id, block_pattern and context_ids")
    ap.add_argument("--block-households", default="auto", help="fixed block households (systems-lens/block-households.csv): 'auto' uses it for the full 41,400-household city on the default seed when the file exists, 'none' selects from the day, or a path")
    ap.add_argument("--no-blocks", action="store_true", help="leave the block columns out")
    ap.add_argument("--no-family-money", action="store_true", help="leave out money from family or friends after a bill shortfall (plan, U5 follow-ups); it adds records at the end, so ids move but no other field does")
    ap.add_argument("--no-sick-child-cover", action="store_true", help="leave out sick children covered by a relative or neighbor (plan, U5 follow-ups); it changes the parents' days and so most of the run")
    ap.add_argument("--no-legs", action="store_true", help="leave out legs.csv, the trips the records imply (medianville_sim/trips.py)")
    ap.add_argument("--next-run", action="store_true", help="turn on the evidence proposed for the next published run (config.NEXT_RUN, plan 2.5)")
    ap.add_argument("--set", action="append", default=[], metavar="KEY=VALUE", help="change one setting in config.PARAMS for this run, e.g. ELDER_NONKIN=0.11 or DEATHS_2024=false (JSON values)")
    ap.add_argument("--overrides", default=os.path.join(HERE, "detailed_overrides.csv"), help="hand-written text for sampled records")
    a = ap.parse_args()
    cfg = dict(PARAMS)
    cfg.update(RANDOM_SEED=a.seed, N_HOUSEHOLDS=a.households, WEATHER=a.weather, GAS_PRICE=a.gas_price, GROCERY_PRICE_MULT=a.grocery_price_mult)
    cfg["TRIP_LEGS"] = not a.no_legs
    cfg["FAMILY_MONEY"] = not a.no_family_money
    cfg["SICK_CHILD_COVER"] = not a.no_sick_child_cover
    if a.next_run:
        cfg.update(NEXT_RUN)
    for kv in a.set:
        k, v = kv.split("=", 1)
        if k not in PARAMS:
            ap.error("--set: no setting %s in config.PARAMS" % k)
        cfg[k] = json.loads(v)
    cfg["BENEFITS_PORTAL_OUTAGE"] = (-1, -1) if a.portal_outage == "none" else tuple(int(x) for x in a.portal_outage.split("-"))
    bh = a.block_households
    if bh == "auto":
        cand = os.path.join(os.path.dirname(a.blocks), "block-households.csv") if a.blocks else None
        # the map is the default seed's full city: other seeds and sizes are other people, so they select from the day
        bh = cand if cand and a.households == 41400 and a.seed == PARAMS["RANDOM_SEED"] and os.path.exists(cand) else None
    elif bh == "none":
        bh = None
    day = dt.date.fromisoformat(a.date)
    state = a.state_in
    for i in range(a.days):
        cfg["SIM_DATE"] = day + dt.timedelta(days=i)
        out = a.out if a.days == 1 else os.path.join(a.out, cfg["SIM_DATE"].isoformat())
        st_out = a.state_out if a.days == 1 else os.path.join(a.out, "state_%s.json" % cfg["SIM_DATE"].isoformat())
        if a.days > 1:
            os.makedirs(a.out, exist_ok=True)
        run_day(cfg, out, state_in=state, state_out=st_out, overrides=a.overrides, blocks_path=None if a.no_blocks else a.blocks,
                carried=a.days > 1 or a.carry, block_households=bh)
        state = st_out


if __name__ == "__main__":
    cli()
