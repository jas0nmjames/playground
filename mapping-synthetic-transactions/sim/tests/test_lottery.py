"""Lottery tickets at the national level, and the prizes stores pay (config LOTTERY_2024, lottery.py)."""
import csv
import os

import pytest

from conftest import TEST_HOUSEHOLDS
from medianville_sim import day_b, lottery
from medianville_sim.config import PARAMS


@pytest.fixture(scope="module")
def day(tmp_path_factory):
    import simulate
    cfg = dict(PARAMS, N_HOUSEHOLDS=TEST_HOUSEHOLDS, LOTTERY_2024=True)
    out = str(tmp_path_factory.mktemp("lottery"))
    simulate.run_day(cfg, out, overrides=None, blocks_path=None, log=lambda *a: None)
    read = lambda name: list(csv.DictReader(open(os.path.join(out, name), encoding="utf-8", newline="")))
    return read("records.csv"), read("household_ledger.csv")


def test_only_the_lottery_line_changes():
    for r in day_b.SIMPLE:
        if r[0] == "lottery_ticket":
            n = lottery.row(r)
            assert n[2] == lottery.RATE and n[:2] == r[:2] and n[3:5] == r[3:5] and n[6:] == r[6:]


def test_wins_return_half_of_sales_on_average():
    assert lottery.WIN * sum(lottery.MULTIPLES) / len(lottery.MULTIPLES) == pytest.approx(.5)
    assert max(lottery.AMOUNTS) * max(lottery.MULTIPLES) <= lottery.STORE_MAX < 600


def test_each_prize_follows_a_ticket_bought_by_the_same_person(day):
    records, ledger = day
    by = {r["record_id"]: r for r in records}
    prizes = [r for r in records if r["job_category"] == "income.lottery_prize"]
    assert prizes
    for r in prizes:
        t = by[r["related_record_id"]]
        assert t["job_category"] == "discretionary.lottery_ticket" and t["outcome"] == "completed"
        assert t["actor_person_id"] == r["actor_person_id"] and t["to_party_id"] == r["from_party_id"]
        assert r["timestamp_local"] >= t["timestamp_local"] and 1 <= float(r["amount_gross"]) <= lottery.STORE_MAX and r["payment_method"] == "cash"
    assert len({r["related_record_id"] for r in prizes}) == len(prizes)
    assert all(r["reconciles"] == "yes" for r in ledger)
