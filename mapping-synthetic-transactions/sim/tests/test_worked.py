"""worked_tags (plan 2.3): what worked, beside friction_tags. Output only; on since decision 5.19."""
import csv
import os

import pytest

from conftest import read_csv
from medianville_sim import worked
from medianville_sim.config import PARAMS
from medianville_sim.engine import COLS


@pytest.fixture(scope="module")
def tagged(run10, tmp_path_factory):
    """The 10% day's records written again with the switch on, as (row, parent) dicts."""
    sim, _ = run10
    path = str(tmp_path_factory.mktemp("worked") / "records.csv")
    before = sim.cfg
    sim.cfg = dict(before, WORKED_TAGS=True)
    try:
        sim.write_records(path)
    finally:
        sim.cfg = before
    rows = read_csv(path)
    by = {r["record_id"]: r for r in rows}
    return [(r, by.get(r["related_record_id"])) for r in rows]


def test_on_by_default_as_the_last_column(run10):
    assert PARAMS["WORKED_TAGS"] is True
    with open(os.path.join(run10[1], "records.csv"), newline="", encoding="utf-8") as f:
        assert next(csv.reader(f))[-1] == worked.COL


def test_only_adds_a_column(tagged, records):
    assert len(tagged) == len(records)
    for (r, _), old in zip(tagged, records):
        assert all(r[c] == old[c] for c in COLS)


def test_vocabulary_and_outcomes(tagged):
    seen = set()
    for r, _ in tagged:
        if r[worked.COL]:
            tags = r[worked.COL].split(";")
            assert set(tags) <= set(worked.TAGS) and len(tags) == len(set(tags))
            assert r["outcome"] == "completed" and r["record_type"] != "failed_attempt"
            seen.update(tags)
    assert seen == set(worked.TAGS)


def test_csv_rows_tag_the_same(tagged):
    """The rules give the same answer on a written records.csv, so tools/worked_tags.py can read a published zip."""
    row = lambda r: [r[c] for c in COLS] if r else None
    assert all(worked.tag(row(r), row(p)) == r[worked.COL] for r, p in tagged)


def test_links_that_are_not_a_second_try(tagged):
    for r, p in tagged:
        if "second_try_worked" in r[worked.COL].split(";"):
            assert p["record_type"] == "failed_attempt"
            assert "insufficient_funds" not in r["friction_tags"].split(";")
        if p and p["job_category"] in ("food.grocery_item_out_of_stock", "food.wic_item_rejected_at_register", "health.prescription_abandoned_over_cost"):
            assert "second_try_worked" not in r[worked.COL]


def test_program_paid_leaves_nothing_owed(tagged):
    for r, _ in tagged:
        if "program_paid" in r[worked.COL].split(";"):
            assert float(r["amount_paid_by_user"]) == 0 and r["funding_level"] in worked.PUBLIC


def test_need_and_household_care_are_not_called_working(tagged):
    left_out = {"food.food_pantry_visit", "housing.shelter_night", "care_and_household.caregiving_at_home", "care_and_household.covered_missed_aide_shift"}
    assert not [r for r, _ in tagged if r["job_category"] in left_out and r[worked.COL]]
