"""The daily-life switches (config PARAMS, on in NEXT_RUN), each on a 10% city."""
import datetime as dt
import os

import pytest

import simulate
from conftest import TEST_HOUSEHOLDS, read_csv
from medianville_sim import cardtiming, day_a, day_b, mapmiles, seasonal, trips
from medianville_sim.config import NEXT_RUN, PARAMS

SWITCHES = ("SEASONAL_BILLS", "HABITS", "MAP_MILES", "COMMUTE_LEGS", "TRANSIT_RULES", "CARD_TIMING", "NIGHT_STUDENTS")


def run(tmp_path_factory, name, date="2027-03-03", **switches):
    out = str(tmp_path_factory.mktemp(name))
    cfg = dict(PARAMS)
    cfg.update(N_HOUSEHOLDS=TEST_HOUSEHOLDS, SIM_DATE=dt.date.fromisoformat(date), **switches)
    sim, _ = simulate.run_day(cfg, out, overrides=None, blocks_path=None, log=lambda *a: None)
    return sim, out


@pytest.fixture(scope="module")
def all_on(tmp_path_factory):
    return run(tmp_path_factory, "daily_on", **NEXT_RUN)


def minute(ts):
    return int(ts[11:13]) * 60 + int(ts[14:16])


def test_switches_are_off_and_proposed():
    for k in SWITCHES:
        assert PARAMS[k] is False and NEXT_RUN[k] is True
    assert PARAMS["ADDRESSES_DIR"] is None and NEXT_RUN["ADDRESSES_DIR"]


def test_seasonal_shapes_average_one_and_peak_where_they_should():
    s = seasonal.shapes()
    for name, f in s.items():
        assert sum(f.values()) / 12 == pytest.approx(1.0), name
    assert max(s["gas"], key=s["gas"].get) in (1, 2)
    assert max(s["electric"], key=s["electric"].get) in (7, 8)
    assert s["electric_heat"][1] > s["electric"][1] + .2 and s["electric_heat"][1] > s["electric_heat"][4] + .2


def test_seasonal_bills_follow_the_month(tmp_path_factory):
    jul, _ = run(tmp_path_factory, "daily_jul", date="2027-07-22", SEASONAL_BILLS=True)

    def gas(sim):
        return {H.hid: b[2] for H in sim.households for b in H.bills if b[0] == "gas_bill"}
    plain, _ = run(tmp_path_factory, "daily_jul_off", date="2027-07-22")
    flat, summer = gas(plain), gas(jul)
    assert set(flat) == set(summer)
    level = [h for h in flat if flat[h] == summer[h]]
    assert .06 * len(flat) < len(level) < .2 * len(flat)          # budget billing keeps the flat bill
    assert all(summer[h] < .7 * flat[h] for h in flat if h not in level)


def test_habits_go_back_to_the_same_places(tmp_path_factory):
    days = ("2027-10-13", "2027-10-14", "2027-10-15")

    def rate(on):
        seen, back, n = {}, 0, 0
        for d in days:
            _, out = run(tmp_path_factory, "daily_h", date=d, HABITS=on)
            today = {}
            for r in read_csv(os.path.join(out, "records.csv")):
                if r["job_category"] == "transportation.gas_fill_up" and r["record_type"] == "purchase":
                    today.setdefault(r["household_id"], set()).add(r["to_party_id"])
            for h, orgs in today.items():
                if h in seen:
                    n += len(orgs)
                    back += len(orgs & seen[h])
                seen.setdefault(h, set()).update(orgs)
        return back / n
    off, on = rate(False), rate(True)        # a small city has few stations, so a chance return is likelier than in the full one
    assert on > off + .12 and on > .42, (off, on)


def test_map_miles_follow_the_map(all_on):
    sim, _ = all_on
    g = sim.geo
    assert g is not None and g.pos
    home = next(H for H in sim.households if H.hid in g.pos)
    near = [o for o in sim.orgs if o.oid in g.pos]
    for o in near[:200]:
        m, rec = g.street(home.hid, o.oid), g.miles(home.hid, o.oid)
        if m <= mapmiles.NEAR:
            assert rec == pytest.approx(m)
        else:
            assert rec >= mapmiles.NEAR
    assert mapmiles.one_way(sim, home, "O9999") is None          # no position: the district table


def test_commute_legs_and_usual_shift(all_on):
    _, out = all_on
    legs = read_csv(os.path.join(out, "legs.csv"))
    recs = {r["record_id"]: r for r in read_csv(os.path.join(out, "records.csv"))}
    assert list(legs[0])[-1] == "org_id"
    work = [x for x in legs if x["leg"] in ("to_work", "from_work")]
    assert work and all(x["org_id"] and x["person_id"] and not x["record_id"] for x in work)
    for x in work:
        assert x["mode"] in ("car", "carpool", "walk", "bike", "rideshare")
        assert x["end"] == ("place" if x["leg"] == "to_work" else "home")
    rides = {r for r, v in recs.items() if v["job_category"] == "transportation.transit_ride"}
    assert rides == {x["record_id"] for x in legs if x["leg"] == "bus_ride"}
    moving = {}
    for x in work:
        moving.setdefault(x["person_id"], []).append((minute(x["start_local"]), minute(x["start_local"]) + int(x["minutes"])))
    for x in legs:
        if x["leg"] == "return_home":
            a, b = minute(x["start_local"]), minute(x["start_local"]) + int(x["minutes"])
            assert not any(s < b and a < e for s, e in moving.get(x["person_id"], ())), x
    persons = read_csv(os.path.join(out, "persons.csv"))
    assert list(persons[0])[-1] == "usual_shift"
    assert {p["usual_shift"] for p in persons} == {"day", "evening", "night", "varies", "none"}


def test_no_bus_outside_service(all_on):
    _, out = all_on
    times = [minute(r["timestamp_local"]) for r in read_csv(os.path.join(out, "records.csv")) if r["job_category"] == "transportation.transit_ride"]
    assert times and min(times) >= day_b.FIRST_BUS and max(times) <= day_b.LAST_BUS
    assert day_b.service_time(285) == 300 and day_b.service_time(1360) == 1350 and day_b.service_time(1375) is None and day_b.service_time(10) is None


def test_bus_only_where_served(all_on):
    sim, _ = all_on
    assert not sim.bus_ok("D3", "D3", "D3") and not sim.bus_ok("D1", "D1", "D4") and sim.bus_ok("D4", "D4", "D4") and sim.bus_ok("D2", "D1", "D2")
    home = {p.pid: p.hh.district for p in sim.persons}
    assert {home[v[0]] for v in sim.rides.values()} <= {"D1", "D2", "D4"}


def test_legs_from_the_simulator_are_kept(all_on):
    _, out = all_on
    assert trips.from_simulator(os.path.join(out, "legs.csv")) and trips.had_commutes(out)


def test_card_timing(all_on):
    sim, out = all_on
    rows = read_csv(os.path.join(out, "card_timing.csv"))
    recs = {r["record_id"]: r for r in read_csv(os.path.join(out, "records.csv"))}
    assert list(rows[0]) == cardtiming.COLS
    pumps = [x for x in rows if recs[x["record_id"]]["job_category"] == "transportation.gas_fill_up"]
    tips = [x for x in rows if x["tip_amount"]]
    assert pumps and tips and len({x["record_id"] for x in rows}) == len(rows)
    for x in rows:
        r = recs[x["record_id"]]
        assert r["timestamp_local"] <= x["charged_at"] <= x["posted_at"]
        assert not x["held_amount"] or float(x["held_amount"]) != float(r["amount_paid_by_user"])
        if x["led_to"]:
            assert recs[x["led_to"]]["household_id"] == r["household_id"]
    for x in pumps:
        assert not x["held_amount"] or float(x["held_amount"]) > float(recs[x["record_id"]]["amount_paid_by_user"])
    for x in tips:
        assert float(x["held_amount"]) + float(x["tip_amount"]) == pytest.approx(float(recs[x["record_id"]]["amount_paid_by_user"]), abs=.011)


def test_a_day_that_loses_rows_keeps_its_holds_and_rides_on_the_right_records(tmp_path_factory):
    """On a Saturday the closed senior center's meals are taken out after the day has run (help_gaps.drop_meals)."""
    sim, out = run(tmp_path_factory, "daily_sat", date="2027-10-09", **NEXT_RUN)
    recs = {r["record_id"]: r for r in read_csv(os.path.join(out, "records.csv"))}
    assert not any(r["job_category"] == "food.home_delivered_meal" for r in recs.values())
    rows = read_csv(os.path.join(out, "card_timing.csv"))
    holds = [x for x in rows if x["held_amount"] and not x["tip_amount"]]
    assert holds and all(recs[x["record_id"]]["job_category"] == "transportation.gas_fill_up" for x in holds)
    fills = {k for k, r in recs.items() if r["job_category"] == "transportation.gas_fill_up" and r["outcome"] == "completed"
             and r["payment_method"] in ("debit", "credit")
             and "pending_hold" not in recs.get(r["related_record_id"], {}).get("friction_tags", "")}     # the pump refused: paid inside, no hold
    assert fills <= {x["record_id"] for x in rows}
    for x in rows:
        if x["led_to"]:
            assert recs[x["led_to"]]["household_id"] == recs[x["record_id"]]["household_id"]
    legs = [x for x in read_csv(os.path.join(out, "legs.csv")) if x["leg"] == "bus_ride"]
    assert legs and all(recs[x["record_id"]]["travel_mode"] == "transit" for x in legs if x["record_id"])


def test_a_pump_hold_keeps_money_off_the_account():
    class W:
        wid = "W1"

    class P:
        pid = "P000001"

    class S:
        cfg = dict(RANDOM_SEED=1)
        cal = dict(iso="2027-03-03")
        holds, pumps, hold_caused = {}, {}, {}
    w = W()
    w.avail = lambda m: 200.0
    cardtiming.pump(S, P, w, 0, "debit", 600, 30.0)
    assert cardtiming.held(S, w, "debit", 601) == S.pumps[0]["hold"] - 30.0
    assert cardtiming.held(S, w, "debit", 599) == 0 and cardtiming.held(S, w, "credit", 601) == 0
    cardtiming.blame(S, w, "debit", 601, 7)
    assert S.hold_caused == {0: 7}


def test_school_children_keep_school_hours(all_on):
    sim, out = all_on
    ages = {p.pid: p.age for p in sim.persons}
    for r in read_csv(os.path.join(out, "records.csv")):
        if r["job_category"] == "children_education.public_school_day":
            assert minute(r["timestamp_local"]) >= 360
    for p in sim.persons:
        if ages[p.pid] < 18 or p.student in day_a.K12:
            assert not (p.works and p.night), p.pid
    cal = dict(month=3, dow=2)
    pupil = type("P", (), {"student": "public_k12"})
    assert day_a.pupil_shift(pupil, [(0, 360), (1320, 1440)], cal, True) == [(1020, 1320)]
    assert day_a.pupil_shift(pupil, [(0, 360), (1320, 1440)], dict(month=7, dow=2), False) == [(0, 360), (1320, 1440)]
