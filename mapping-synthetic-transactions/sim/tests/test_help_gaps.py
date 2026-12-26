"""The community help that was missing (help_gaps.py, behind the HELP_GAPS switch; reference/medianville-community-help-gaps-design.md).

The switch is on in the published days since decision 5.19; the comparisons here turn it off."""
import datetime as dt
import os
import re
from collections import Counter, defaultdict

import pytest

from conftest import BLOCKS, TEST_HOUSEHOLDS, read_csv
from test_checks import CHANNELS, FRICTION_TAGS, JOB_STATEMENT, LENS_TAGS, OUTCOMES, PAYMENT_METHODS, RECORD_TYPES, money

# existing records the stage may change, and in which columns (4 job statement, 8 to, 30 narrative)
MAY_CHANGE = {"community.volunteering": {4, 8, 30}, "transportation.ride_search": {4, 30}}
RIDE = "ride_from_family_or_friend"


def cfg(**k):
    from medianville_sim.config import PARAMS
    return dict(PARAMS, N_HOUSEHOLDS=TEST_HOUSEHOLDS, **dict(dict(HELP_GAPS=True), **k))


@pytest.fixture(scope="module")
def on(tmp_path_factory):
    """A 10% city with HELP_GAPS on, and more circles and missed appointments so one short run has them. Returns (sim, folder)."""
    import simulate
    from medianville_sim import help_gaps
    out = str(tmp_path_factory.mktemp("gaps10"))
    with pytest.MonkeyPatch.context() as m:
        m.setattr(help_gaps, "CIRCLE_RATE", {"immigrant": .60, "other": .06})
        m.setattr(help_gaps, "MISSED_A_YEAR", {k: v * 8 for k, v in help_gaps.MISSED_A_YEAR.items()})
        m.setattr(help_gaps, "AFTER_EVENT", 1.0)
        m.setattr(help_gaps, "AID_A_MONTH", 6.0)
        sim, _ = simulate.run_day(cfg(), out, overrides=None, blocks_path=BLOCKS, log=lambda *a: None)
    return sim, out


@pytest.fixture(scope="module")
def rows(on):
    return read_csv(os.path.join(on[1], "records.csv"))


def of(rows, kind):
    return [r for r in rows if r["job_category"].split(".", 1)[1] == kind]


def test_only_the_allowed_records_change(on):
    from medianville_sim import main
    quiet = lambda *a: None
    off, sim = main.simulate(main.build(cfg(HELP_GAPS=False), log=quiet), log=quiet), on[0]
    assert sim.gaps_start == len(off.rows) and len(sim.rows) > len(off.rows) + 50
    changed = Counter()
    for a, b in zip(off.rows, sim.rows):
        cols = {i for i in range(len(a)) if a[i] != b[i]}
        if cols:
            assert cols <= MAY_CHANGE.get(a[3], set()), (a[3], cols)
            changed[a[3]] += 1
    assert changed["transportation.ride_search"]


def test_vocabulary_and_text(on, rows):
    new = [r for r in on[0].rows[on[0].gaps_start:]]
    assert {r[3] for r in new} >= {"community.mutual_aid", "money_services.savings_circle_payment", "money_services.savings_circle_payout", "health.appointment_missed_no_ride"}
    for r in new:
        assert r[2] in RECORD_TYPES and r[11] in CHANNELS and r[12] in PAYMENT_METHODS and r[26] in OUTCOMES
        assert set(filter(None, r[27].split(";"))) <= FRICTION_TAGS and set(filter(None, r[28].split(";"))) <= LENS_TAGS
        assert JOB_STATEMENT.match(r[4]), r[4]
        assert r[30] and "{" not in r[30] and "  " not in r[30] and ".." not in r[30], r[30]


def test_money_reconciles(on):
    bad = [r["household_id"] for r in read_csv(os.path.join(on[1], "household_ledger.csv")) if r["reconciles"] != "yes"]
    assert not bad, bad[:5]


def test_a_driver_is_a_real_tie_with_a_car(on):
    from medianville_sim.help_gaps import kin_both_ways
    sim = on[0]
    by, kin, st = {p.pid: p for p in sim.persons}, kin_both_ways(sim), sim.help
    rides = [r for r in sim.rows[sim.gaps_start:] if "a ride to " in r[30] and r[3] in ("community.neighbor_help", "community.help_other_household")]
    assert len(rides) > 8
    assert len({r[5] for r in rides}) == len(rides), "one errand of driving a person"
    for r in rides:
        d, p, trip = by[r[5]], by[r[9]], sim.rows[r[29]]
        assert d.hh is not p.hh and d.hh.vehicles > 0 and 18 <= d.age <= 80 and trip[5] == p.pid and r[13] == 0
        if r[3] == "community.help_other_household":
            assert any(q is d for q, _ in kin[p.pid])
        else:
            assert d in st.nbr_rev.get(p.hh.hid, ()) or d.hh in st.nbr_hh.get(p.pid, ())
        if trip[25] == RIDE:
            assert p.hh.vehicles == 0 and trip[1] - 110 <= r[1] <= trip[1] + 60
    riders = {r[5] for r in sim.rows[:sim.gaps_start] if r[25] == RIDE and r[3].startswith("health.") and not by[r[5]].hh.vehicles and not by[r[5]].hh.gq}
    driven = {sim.rows[r[29]][5] for r in rides if sim.rows[r[29]][25] == RIDE}
    assert len(driven) >= .7 * len(riders)


def test_ride_searches_say_where(rows):
    s = of(rows, "ride_search")
    assert s and all(re.search(r"ride to \w", r["narrative"]) and re.search(r"get to \w", r["job_statement"]) for r in s)


def test_ties_between_relatives_run_both_ways(on):
    ps = {p["person_id"]: p for p in read_csv(os.path.join(on[1], "persons.csv"))}
    n = 0
    for pid, p in ps.items():
        for q in p["relatives_in_other_households"].split(";"):
            if q != "none":
                assert pid in ps[q]["relatives_in_other_households"].split(";")
                n += 1
    assert n > 1000


def test_savings_circles_pay_out_what_comes_in(on, rows):
    sim = on[0]
    from medianville_sim.help_gaps import CIRCLE_SIZE, circle_round, circles
    met = [c for c in circles(sim) if circle_round(c, sim.cfg["SIM_DATE"]) is not None]
    pay, pot = of(rows, "savings_circle_payment"), of(rows, "savings_circle_payout")
    assert met and len(pot) == len(met) and len(pay) == CIRCLE_SIZE * len(met)
    into = defaultdict(float)
    for r in pay:
        if r["outcome"] == "completed":
            into[r["to_party_id"], ] += money(r["amount_gross"])
    out = defaultdict(float)
    for r in pot:
        assert r["from_party_id"] != r["to_party_id"] and r["to_party_id"] == r["actor_person_id"]
        out[r["from_party_id"], ] += money(r["amount_gross"])
    assert into == out
    homes = {m.hh.hid for c in circles(sim) for m in c["members"]}
    assert len(homes) == sum(len(c["members"]) for c in circles(sim)), "one membership a household"


def test_every_member_gets_one_turn():
    from medianville_sim.help_gaps import circle_round
    for cad, days in (("weekly", 70), ("biweekly", 140), ("monthly", 304)):
        c = dict(cadence=cad, offset=3, start=4)
        got = [circle_round(c, dt.date(2027, 1, 1) + dt.timedelta(days=i)) for i in range(days)]
        assert sorted(k for k in got if k is not None) == list(range(10)), cad


def test_circles_and_groups_at_full_size():
    """Shares at full size, from the standing state alone (no day is run)."""
    from medianville_sim import help_gaps, main
    from medianville_sim.config import PARAMS
    sim = main.build(dict(PARAMS, HELP_GAPS=True), log=lambda *a: None)
    homes = [H for H in sim.households if not H.gq]
    mem = [m.hh for c in help_gaps.circles(sim) for m in c["members"]]
    assert .015 <= len(mem) / len(homes) <= .04
    assert .55 <= sum(H.immigrant for H in mem) / len(mem) <= .80
    assert {H.district for H in mem} == {"D1", "D2", "D3", "D4", "D5", "D6"}
    groups = help_gaps.aid_groups(sim)
    adults = sum(1 for p in sim.persons if p.age >= 18 and not p.hh.gq)
    assert .055 <= sum(map(len, groups)) / adults <= .065
    assert all(len({p.hh.district for p in g}) == 1 and 10 <= len(g) <= 30 for g in groups)


def test_mutual_aid_goes_both_ways(on):
    sim = on[0]
    from medianville_sim.help_gaps import aid_groups
    of_group = {p.pid: i for i, g in enumerate(aid_groups(sim)) for p in g}
    aid = [r for r in sim.rows if r[3] == "community.mutual_aid"]
    assert len(aid) > 20
    for r in aid:
        assert r[5] != r[9] and of_group[r[5]] == of_group[r[9]] and r[13] == 0 and r[22] > 0


def test_no_meals_while_the_senior_center_is_closed():
    from medianville_sim import main
    quiet = lambda *a: None
    day = dt.date(2027, 10, 10)
    off = main.simulate(main.build(dict(cfg(SIM_DATE=day), HELP_GAPS=False), log=quiet), log=quiet)
    sim = main.simulate(main.build(cfg(SIM_DATE=day), log=quiet), log=quiet)
    meal = lambda s: [r for r in s.rows if r[3] == "food.home_delivered_meal"]
    assert meal(off) and not meal(sim)
    assert [r[0] for r in sim.rows] == list(range(len(sim.rows)))
    link = lambda s, n: Counter((r[3], s.rows[r[29]][3]) for r in s.rows[:n] if r[29] is not None)
    assert link(sim, sim.gaps_start) == link(off, len(off.rows)), "links still point at the same records"
    H = {h.hid: h for h in off.households}
    assert sum(W.outflow for h in sim.households for W in h.wallets) - sum(W.outflow for h in off.households for W in h.wallets) == pytest.approx(
        sum(r[14] for r in sim.rows[sim.gaps_start:] if r[2] == "transfer" and r[3] != "money_services.savings_circle_payout")
        + sum(r[13] for r in sim.rows[sim.gaps_start:] if r[3] == "money_services.savings_circle_payout") - sum(r[14] for r in meal(off)), abs=.5) and H
