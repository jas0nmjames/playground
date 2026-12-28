"""Lottery tickets at the national level, and the small prizes stores pay (config LOTTERY_2024).

The table in day_b.py spends about $0.10 a resident a day. Americans spent about $0.84: $104.7 billion in state lottery tickets in
fiscal 2024 (Census Bureau, census.gov/library/stories/2026/04/state-lottery-ticket-sales-soar.html) over 340.1 million people.
RATE and AMOUNTS are fitted to that total, which is not carried to 2027. How it splits between more trips and bigger purchases is an estimate.

Prizes were $70.2 billion in the same story, 67% of sales. Stores commonly pay prizes under $600 (state lottery rules in Texas, Florida
and Massachusetts); larger ones are claimed from the lottery. No source was found for how much of the 67% is paid in stores, so WIN and
MULTIPLES are estimates: a quarter of purchases win something, twice their price on average, which returns 50% of sales. Prizes of $600
or more are not simulated, so players here lose about 50 cents on the dollar, not the 33 the national totals give.
"""
from .config import side_rng

RATE = .056                                        # purchases per adult a day, before the table's multipliers (.020 without the switch)
AMOUNTS = (5, 10, 10, 20, 20, 30, 50, 50)          # dollars (2 to 20 without the switch)
WIN = .25
MULTIPLES = (.5, 1, 1, 1, 2, 2, 3, 5.5)            # the prize over the price paid; mean 2
STORE_MAX = 599


def row(r):
    """day_b's lottery line with the fitted rate and amounts."""
    kind, cat, _, mult, kinds, _, *rest = r
    return (kind, cat, RATE, mult, kinds, lambda rng, P, H: float(rng.choice(AMOUNTS)), *rest)


def prize(sim, P, H, W, org, amt, dur):
    """What to do once the tickets are paid for: some win, and the store pays in cash before the buyer leaves."""
    def paid(t, i, outcome):
        if i is None or outcome != "completed":
            return
        r = side_rng(sim.cfg["RANDOM_SEED"], "lottery", sim.cfg["SIM_DATE"], P.pid, t)      # its own stream, so a win moves no one else's day
        if r.random() >= WIN:
            return
        won = float(min(STORE_MAX, max(1, round(amt * r.choice(MULTIPLES)))))
        sim.credit(W, won, "cash")
        sim.emit(t + dur, "income", "income", "lottery_prize", P, H, org, P, method="cash", gross=won, related=i, ctx=dict(org=org.name, amt="%.0f" % won))
    return paid
