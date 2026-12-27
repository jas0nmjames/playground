"""Simulator v3 (config V3_PEOPLE and its companions): who lives here, what they do, and the gaps it models. A 10% city."""
import datetime as dt
import os
import statistics as st
from collections import Counter

import pytest

import simulate
from conftest import TEST_HOUSEHOLDS, read_csv
from medianville_sim import people_v3
from medianville_sim.config import NEXT_RUN, PARAMS

GAPS = ("V3_JOB_SORTING", "V3_PAY_GAP", "V3_OWNING_GAP", "V3_BANK_GAP", "V3_WEALTH_GAP")
WHITE, BLACK, HISPANIC = "white_non_hispanic", "black_non_hispanic", "hispanic"


def run(factory, name, **switches):
    out = str(factory.mktemp(name))
    cfg = dict(PARAMS)
    cfg.update(NEXT_RUN)
    cfg.update(N_HOUSEHOLDS=TEST_HOUSEHOLDS, SIM_DATE=dt.date(2027, 3, 3), ADDRESSES_DIR=None, **switches)
    sim, _ = simulate.run_day(cfg, out, overrides=None, blocks_path=None, log=lambda *a: None)
    return sim, out


@pytest.fixture(scope="module")
def city(tmp_path_factory):
    return run(tmp_path_factory, "v3")


@pytest.fixture(scope="module")
def no_gaps(tmp_path_factory):
    return run(tmp_path_factory, "v3_no_gaps", **{k: False for k in GAPS})


def homes(sim):
    return [H for H in sim.households if not H.gq]


def test_off_by_default_and_proposed():
    assert PARAMS["V3_PEOPLE"] is False and PARAMS["RECORD_FIXES"] is False and PARAMS["ACH_OVERDRAFT"] == 0
    assert NEXT_RUN["V3_PEOPLE"] and NEXT_RUN["RECORD_FIXES"] and NEXT_RUN["ACH_OVERDRAFT"] > 0


def test_households_are_a_real_size(city):
    hh = homes(city[0])
    assert 2.3 < sum(len(H.members) for H in hh) / len(hh) < 2.55       # ACS 2024: 2.46
    for H in hh:
        assert sum(p.rel == "head" for p in H.members) == 1 and max(p.age for p in H.members) >= 18


def test_nobody_under_18_holds_a_barred_job(city):
    kids = [p for H in city[0].households for p in H.members if p.age < 18 and p.occ]
    assert kids
    assert not [p.occ for p in kids if p.occ in people_v3.BARRED_OCC]
    assert not {p.occ for p in kids} & {"forklift operator", "roofer", "bartender", "public safety aide"}


def test_pay_is_national_pay_carried_to_2027(city):
    sim, out = city
    inc = st.median(float(h["annual_income"]) for h in read_csv(os.path.join(out, "households.csv")) if "group" not in h["household_type"])
    assert 74000 < inc < 100000                                         # SCF 2025 implies about 86,700


def owns(sim, race):
    hh = [H for H in homes(sim) if H.members[0].race == race]
    return sum(H.tenure.startswith("own") for H in hh) / len(hh)


def test_gaps_come_from_the_mechanisms(city, no_gaps):
    gap = {}
    for name, (sim, _) in (("on", city), ("off", no_gaps)):
        gap[name] = owns(sim, WHITE) - owns(sim, BLACK)
        unb = Counter(), Counter()
        for H in homes(sim):
            unb[0][H.members[0].race] += 1
            unb[1][H.members[0].race] += H.banked == "unbanked"
        gap[name + "_bank"] = unb[1][BLACK] / unb[0][BLACK] - unb[1][WHITE] / unb[0][WHITE]
    assert gap["on"] > .2 and gap["on"] > gap["off"] + .05               # ACS 2024: about 28 points apart
    assert gap["on_bank"] > gap["off_bank"] and gap["on_bank"] > .02     # FDIC 2023: 10.6% against 1.9%


def test_ordinary_absences_are_excused(city):
    sim, out = city
    missed = [r for r in read_csv(os.path.join(out, "records.csv")) if r["job_category"] == "children_education.public_school_day" and r["outcome"] != "completed"]
    assert missed
    by = Counter(r["outcome"] for r in missed)
    assert set(by) == {"excused", "failed"} and by["excused"] > 3 * by["failed"]


def test_homes_carry_a_value_and_savings(city):
    rows = read_csv(os.path.join(city[1], "households.csv"))
    own = [h for h in rows if h["housing_tenure"].startswith("own")]
    assert all(int(h["home_value"]) > 0 for h in own) and all(0 <= int(h["home_equity"]) <= int(h["home_value"]) for h in own)
    assert all(int(h["home_value"]) == 0 for h in rows if not h["housing_tenure"].startswith("own"))


def test_v2_files_are_untouched(run10):
    _, out = run10
    assert "home_value" not in read_csv(os.path.join(out, "households.csv"))[0]
    assert not [r for r in read_csv(os.path.join(out, "records.csv")) if r["outcome"] == "excused"]
