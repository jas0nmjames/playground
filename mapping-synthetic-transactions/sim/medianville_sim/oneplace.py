"""One place at a time (config ONE_PLACE).

The planner gives each person's errands separate free time, but three things broke that: a bus ride longer than the room left for it,
a missed bus, and events set at a fixed hour (a day home with a sick child, an aide's visit, a dining hall meal). With the switch, a trip
by bus gets room for the whole ride, and an errand that comes due while its person is still busy waits until they are free, as it would
for anyone running late. If the place would be closed by then, or the person at work, the errand keeps its time.
"""
SLACK = 4            # minutes two records may overlap: getting off the bus and through the door
ALL_DAY = 720        # a record this long is where someone lives (a group home, a treatment center), not something they are busy with
NOT_BUSY = ("power_outage",)          # people can leave home while the power is out
CHILD_HOME = ("stayed_home_with_sick_child", "missed_shift_for_sick_child")


def room(sim, mode, mins, cap):
    """Minutes to keep free around an errand for getting there and back, half on each side."""
    if mode == "transit" and sim.cfg.get("ONE_PLACE"):
        return 2 * int(9 + .7 * max(0, mins - 14))         # bus_ride's 8 minutes and 3.2 a mile, from engine.trip's 14 and 4.6
    return min(mins, cap)


def note(sim, P, kind, t, tmin):
    """Remember that P is busy from t (called for every in-person record)."""
    if 10 <= tmin < ALL_DAY and kind not in NOT_BUSY:
        sim.engaged.setdefault(P.pid, []).append((t, t + tmin, kind))


def free_at(sim, P, t, with_child):
    """The first minute from t on when P is done with what they are already doing."""
    spans = sim.engaged.get(P.pid, ())
    moved = True
    while moved:
        moved = False
        for s, e, kind in spans:
            if s <= t < e - SLACK and not (with_child and kind in CHILD_HOME):
                t, moved = e, True
    return t


def push_free(sim, q, t, P, fn, close=1440, with_child=False):
    """Queue fn(t) like day_a.push, but later if P is still busy at t. `with_child`: the sick child comes along (a doctor's visit)."""
    from .day_a import push      # here, because day_a imports engine, which imports this file
    if not sim.cfg.get("ONE_PLACE"):
        push(q, t, lambda: fn(t))
        return

    def at_work(m):
        return any(a <= m < b for a, b in P.busy)

    def due(now=t):
        u = free_at(sim, P, now, with_child)
        if u > now and u <= min(close - 5, 1430) and (at_work(now) or not at_work(u)):
            push(q, u, lambda: due(u))
        else:
            fn(now)
    push(q, t, due)


def settle(sim):
    """After the day has run and before help between households is planned: what people did is no longer free time."""
    from .day_a import subtract
    for P in sim.persons:
        spans = sim.engaged.get(P.pid)
        if spans:
            P.free = subtract(P.free, [(s, e) for s, e, _ in spans])
