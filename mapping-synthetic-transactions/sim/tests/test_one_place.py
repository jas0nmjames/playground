"""One place at a time, and SSI that shrinks as pay rises (config ONE_PLACE and SSI_PAY_OFFSET)."""
import csv
import os
import re
from collections import defaultdict
from types import SimpleNamespace

import pytest

from conftest import TEST_HOUSEHOLDS
from medianville_sim import oneplace
from medianville_sim.config import PARAMS, SSI_FBR
from medianville_sim.main import build

CHILD = {"care_and_household.stayed_home_with_sick_child", "work.missed_shift_for_sick_child"}
RUN = {"care_and_household.school_dropoff", "care_and_household.school_pickup"}


def minute(r):
    return int(r["timestamp_local"][11:13]) * 60 + int(r["timestamp_local"][14:16])


def day(tmp, **switches):
    import simulate
    out = str(tmp)
    simulate.run_day(dict(PARAMS, N_HOUSEHOLDS=TEST_HOUSEHOLDS, **switches), out, overrides=None, blocks_path=None, log=lambda *a: None)
    return {n: list(csv.DictReader(open(os.path.join(out, n + ".csv"), encoding="utf-8", newline=""))) for n in ("records", "persons", "households", "organizations", "household_ledger")}


def doubled(d):
    """People with two unrelated in-person records that share ten minutes or more, leaving out what oneplace.py allows."""
    by = defaultdict(list)
    for r in d["records"]:
        n = int(r["time_minutes"] or 0)
        if r["channel"] == "in_person" and r["record_type"] != "b2b" and 10 <= n < oneplace.ALL_DAY and r["actor_person_id"]:
            by[r["actor_person_id"]].append((minute(r), minute(r) + n, r))
    out = set()
    for pid, rows in by.items():
        for i, (s, e, r) in enumerate(rows):
            for s2, e2, r2 in rows[i + 1:]:
                kinds = {r["job_category"], r2["job_category"]}
                if min(e, e2) - max(s, s2) >= 10 and r["to_party_id"] != r2["to_party_id"] and r["related_record_id"] != r2["record_id"] \
                        and r2["related_record_id"] != r["record_id"] and not (kinds & CHILD and kinds & RUN):
                    out.add(pid)
    return out


@pytest.fixture(scope="module")
def days(tmp_path_factory):
    return day(tmp_path_factory.mktemp("off"), ONE_PLACE=False), day(tmp_path_factory.mktemp("on"), ONE_PLACE=True)


def test_far_fewer_people_are_in_two_places(days):
    off, on = days
    assert len(doubled(on)) <= .3 * len(doubled(off))
    assert .97 < len(on["records"]) / len(off["records"]) < 1.03          # errands wait their turn; they don't vanish
    assert all(r["reconciles"] == "yes" for r in on["household_ledger"])


def test_no_own_car_without_one(days):
    on = days[1]
    home = {h["household_id"]: h["vehicles"] for h in on["households"]}
    mine = {p["person_id"]: home[p["household_id"]] for p in on["persons"]}
    assert not [r["record_id"] for r in on["records"] if r["travel_mode"] == "car" and mine.get(r["actor_person_id"]) == "0"]


def test_caregivers_shop_while_the_store_is_open(days):
    on = days[1]
    hours = {o["org_id"]: o["hours"] for o in on["organizations"]}
    for r in on["records"]:
        if r["job_category"] == "care_and_household.caregiving_purchase_for_family_member" and re.fullmatch(r"\d\d:\d\d-\d\d:\d\d", hours.get(r["to_party_id"], "")):
            a, b = (int(x[:2]) * 60 + int(x[3:5]) for x in hours[r["to_party_id"]].split("-"))
            assert a <= minute(r) and (minute(r) <= b or b <= a)


def test_a_busy_person_is_free_after_the_last_thing():
    sim = SimpleNamespace(engaged={}, cfg=dict(ONE_PLACE=True))
    P = SimpleNamespace(pid="P1", busy=[])
    oneplace.note(sim, P, "transit_ride", 600, 30)
    oneplace.note(sim, P, "coffee", 628, 12)
    oneplace.note(sim, P, "group_home_residential_services", 1, 1440)      # lives there
    assert oneplace.free_at(sim, P, 610, False) == 640 and oneplace.free_at(sim, P, 635, False) == 640
    assert oneplace.free_at(sim, P, 590, False) == 590 and oneplace.free_at(sim, P, 627, False) == 627      # getting off the bus
    oneplace.note(sim, P, "power_outage", 300, 200)
    assert oneplace.free_at(sim, P, 310, False) == 310
    oneplace.note(sim, P, "stayed_home_with_sick_child", 700, 300)
    assert oneplace.free_at(sim, P, 800, False) == 1000 and oneplace.free_at(sim, P, 800, True) == 800


def test_ssi_falls_by_half_of_pay():
    sims = [build(dict(PARAMS, N_HOUSEHOLDS=TEST_HOUSEHOLDS, SSI_PAY_OFFSET=v), log=lambda *a: None) for v in (False, True)]
    seen = 0
    for p in sims[1].persons:
        if p.ssi and p.wage and p.hh.gq != "nursing_home":
            seen += 1
            assert p.ssi <= SSI_FBR - max(0, (p.wage / 12 - 65) / 2) + .01
    assert seen and sum(p.ssi for p in sims[1].persons) < sum(p.ssi for p in sims[0].persons)
