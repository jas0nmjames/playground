"""MONEY_FITS: savings that pay the investment income, loans that make the mortgage payment, pay by place in the home, fewer homes with no income."""
import csv
import os
from statistics import median

import pytest

from conftest import BLOCKS, TEST_HOUSEHOLDS

from medianville_sim import main, moneyfits
from medianville_sim.config import PARAMS


@pytest.fixture(scope="module")
def fits(tmp_path_factory):
    import simulate
    out = str(tmp_path_factory.mktemp("moneyfits"))
    sim, _ = simulate.run_day(dict(PARAMS, N_HOUSEHOLDS=TEST_HOUSEHOLDS, MONEY_FITS=True), out, overrides=None, blocks_path=BLOCKS, log=lambda *a: None)
    return sim, out


def homes(sim):
    return [H for H in sim.households if not H.gq]


def test_the_same_people_with_the_same_jobs(fits, run10):
    if PARAMS["MONEY_FITS"]:
        pytest.skip("the switch is on for every run now")
    a = [(p.pid, p.hh.hid, p.age, p.sex, p.race, p.rel, p.edu, p.occ, p.emp) for p in run10[0].persons]
    assert a == [(p.pid, p.hh.hid, p.age, p.sex, p.race, p.rel, p.edu, p.occ, p.emp) for p in fits[0].persons]


def test_investment_income_has_savings_behind_it(fits):
    n = 0
    for H in homes(fits[0]):
        inv = 12 * sum(p.inv for p in H.members)
        if inv > 0:
            n += 1
            assert H.assets["retirement"] + H.assets["investments"] >= inv - 12, H.hid
        if any(p.ssi for p in H.members if p.rel in ("head", "spouse", "unmarried_partner")):
            assert not inv and not H.assets["retirement"] and not H.assets["investments"], H.hid
    assert n > 200


def test_a_mortgage_pays_its_interest(fits):
    low, n = 0, 0
    for H in homes(fits[0]):
        if H.tenure == "owner_with_mortgage" and not H.mobile_home:
            owed = H.assets["home_value"] - H.assets["home_equity"]
            n += 1
            low += 12 * H.housing_cost < .025 * owed
            assert 0 <= owed <= H.assets["home_value"], H.hid
    assert n > 1000 and low / n < .02


def test_homes_with_no_income_match_the_survey(fits):
    hs = homes(fits[0])
    assert .009 <= sum(H.income <= 0 for H in hs) / len(hs) <= .019


def test_homes_with_three_workers_are_near_the_survey(fits):
    got = median(H.income for H in homes(fits[0]) if sum(p.emp.startswith("employed") or p.emp == "self_employed" for p in H.members) >= 3)
    assert 150000 <= got <= 215000         # ACS 2024 carried to 2027: about $176,000


def test_income_is_the_sum_of_its_parts(fits):
    for H in homes(fits[0]):
        parts = sum(p.wage + p.earlier + 12 * (p.ss + p.ssi + p.pension + p.ui + p.va + p.inv) for p in H.members) + 12 * (H.cs + H.tanf + H.support)
        assert abs(parts - H.income) < 1, H.hid


def test_nobody_earned_earlier_and_now(fits):
    assert all(not (p.earlier and p.wage) for p in fits[0].persons)


def test_savings_arrive_as_records(fits):
    with open(os.path.join(fits[1], "records.csv"), newline="", encoding="utf-8") as f:
        rows = [r for r in csv.DictReader(f)]
    kinds = {r["job_category"] for r in rows}
    assert "income.retirement_withdrawal" in kinds
    with open(os.path.join(fits[1], "households.csv"), newline="", encoding="utf-8") as f:
        assert "investments" in next(csv.reader(f))


def test_no_refund_is_eaten_by_its_fee(fits):
    with open(os.path.join(fits[1], "records.csv"), newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    credit = {r["related_record_id"]: float(r["amount_gross"]) for r in rows if r["job_category"] == "income.refundable_tax_credit"}
    refunds = [r for r in rows if r["job_category"] == "income.federal_tax_refund"]
    assert refunds
    for r in refunds:
        fee = float(r["fee_amount"] or 0)
        assert not fee or 2 * fee <= float(r["amount_gross"]) + credit.get(r["record_id"], 0) + .01, r["record_id"]


def test_part_time_pay_is_at_least_the_minimum_by_the_hour(fits):
    sim = fits[0]
    for p in sim.persons:
        if p.wage and p.fte and not p.tipped and p.age >= 18:
            assert moneyfits.hourly(sim, p) >= 7.24, p.pid


def test_the_race_gap_in_savings_has_its_switch(fits):
    """V3_WEALTH_GAP still holds the whole gap in savings at the same income and age: with it off, more Black households have an account."""
    off = main.build(dict(PARAMS, N_HOUSEHOLDS=TEST_HOUSEHOLDS, MONEY_FITS=True, V3_WEALTH_GAP=False), log=lambda *a: None)

    def share(sim):
        hs = [H for H in homes(sim) if H.race == "black_non_hispanic"]
        return sum(H.assets["retirement"] > 0 for H in hs) / len(hs)
    assert share(off) > share(fits[0]) + .04
