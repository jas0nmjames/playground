"""Pipeline: build the city, simulate one day, write the tables."""
import heapq
import random
import time

from .engine import Sim
from .orgs import build_orgs, index_orgs
from .population import build_population
from .finance import build_finance
from .mapmiles import Geo
from . import day_a, day_b, day_c, day_e, help_gaps, help_jobs, jobs, moneyfits, oneplace, people_v3, trust


def build(cfg, log=print):
    t0 = time.time()
    sim = Sim(cfg)
    sim.orgs = build_orgs(sim.rng, sim.cal, sim.scale)
    sim.by_kind, sim.by_kd = index_orgs(sim.orgs)
    sim.by_name = {o.name: o for o in sim.orgs}
    sim.X = {k: v[0] for k, v in sim.by_kind.items() if k.startswith("x_")}
    v3 = cfg.get("V3_PEOPLE")
    if v3:                         # simulator v3 staffs every workplace, so the added storefronts come first; 99,743 residents keeps the set the plan has places for
        from .orgs import add_cbp_outlets
        log("  added %d storefronts to reach County Business Patterns rates" % add_cbp_outlets(sim, 99743 * sim.scale))
    build_population(sim)
    if v3:
        jobs._practices(sim)       # simulator v3 draws exact jobs itself (people_v3.py); owners still get their offices
    elif cfg.get("BROAD_JOBS"):
        got = jobs.assign(sim)     # more exact job titles; its own streams, and nothing the day reads changes
        log("  broader jobs: %d of %d places filled" % (sum(g for _, _, g in got), sum(n for _, n, _ in got)))
    for o in sim.orgs:
        if o.district != "EXT" and not o.kind.startswith("school_e") and o.kind not in ("school_mid", "school_high"):
            o.size = max(1, int(round(o.emp * 1.045 + .3))) if o.emp else max(1, min(o.size, 2))
    log("  population: %d households, %d persons, %d orgs (%.1fs)" % (len(sim.households), len(sim.persons), len(sim.orgs), time.time() - t0))
    if v3:
        if cfg.get("MAP_MILES") and cfg.get("ADDRESSES_DIR"):
            sim.geo = Geo(sim, cfg["ADDRESSES_DIR"])
            log("  map positions for %d households and organizations" % len(sim.geo.pos))
        people_v3.ways_to_work(sim)
        people_v3.associations(sim, sim.households, sim.geo.hood if sim.geo is not None else {})
        people_v3.money(sim, sim.households)
        if cfg.get("MONEY_FITS"):
            moneyfits.owner_costs(sim, sim.households)
    build_finance(sim)
    log("  finance: %d wallets, %d recurring obligations (%.1fs)" % (len(sim.wallets), sim.n_bills, time.time() - t0))
    if not v3:
        from .orgs import add_cbp_outlets
        log("  added %d storefronts to reach County Business Patterns rates" % add_cbp_outlets(sim))
    if not v3 and cfg.get("MAP_MILES") and cfg.get("ADDRESSES_DIR"):
        sim.geo = Geo(sim, cfg["ADDRESSES_DIR"])
        log("  map positions for %d households and organizations" % len(sim.geo.pos))
    help_jobs.build_ties(sim)      # help ties and yearly flags: their own streams, so nothing above changes (decision D8)
    # everything above is date-independent given the seed; the day itself gets its own stream
    sim.rng = random.Random("%s|%s|%s" % (cfg["RANDOM_SEED"], sim.cal["iso"], cfg["WEATHER"]))
    sim.trng = random.Random("text|%s|%s" % (cfg["RANDOM_SEED"], sim.cal["iso"]))
    return sim


def simulate(sim, log=print):
    t0 = time.time()
    q = []
    sim.q = q
    sim.init_day()
    for H in sim.households:
        day_a.skeleton(sim, H)
    day_c.pre_day(sim)
    day_c.overnight_lenders(sim)
    if sim.carry is not None:
        sim.carry.begin_day(sim, q)
    # fixed commitments claim time first (appointments, school runs, care), then errands fit around them
    gens = [day_a.gen_income, day_a.gen_bills, day_b.gen_health, day_b.gen_skipped_care, day_c.gen_school, day_c.gen_care, day_b.gen_food, day_b.gen_shopping, day_b.gen_transport,
            day_c.gen_public, day_c.gen_money, day_c.gen_title_loans, day_c.gen_misc]
    for H in sim.households:
        for g in gens:
            g(sim, H, q)
    day_e.city_events(sim, q)
    log("  planned %d queued actions (%.1fs)" % (len(q), time.time() - t0))
    while q:
        t, _, fn = heapq.heappop(q)
        fn()
    day_e.end_of_day(sim)
    if sim.carry is not None:
        sim.carry.end_day(sim)
    try:
        from . import day_d
        day_d.business_day(sim)
    except ImportError:
        pass
    if sim.cfg.get("ONE_PLACE"):
        oneplace.settle(sim)
    n_help = help_jobs.run_day(sim)   # last, on its own streams: every record above is exactly as before
    if n_help:
        log("  help between households: %d records" % n_help)
    n_trust = trust.run_day(sim)     # off unless TRUST is set; after the help jobs, on its own streams
    if n_trust:
        log("  trust broken and repaired: %d records" % n_trust)
    n_gaps = help_gaps.run_day(sim)   # off unless HELP_GAPS is set; last of all, on its own streams
    if n_gaps:
        log("  rides, savings circles and mutual aid: %d records" % n_gaps)
    log("  settled: %d records (%.1fs)" % (len(sim.rows), time.time() - t0))
    return sim
