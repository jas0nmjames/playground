"""Help between households (plan task U5): the jobs, their separate random stream, the persons.csv flags and ties."""
import os

import pytest

from conftest import TEST_HOUSEHOLDS, read_csv
from test_checks import LENS_TAGS

HELP_KINDS = ("help_other_household", "neighbor_help", "volunteering")


def kind(r):
    return r["job_category"].split(".", 1)[1]


@pytest.fixture(scope="module")
def persons(run10):
    return read_csv(os.path.join(run10[1], "persons.csv"))


def test_help_jobs_do_not_touch_any_other_record():
    """D8: with the help jobs switched off, every row is the same as the run with them on, up to the rows they add at the end."""
    from medianville_sim import main
    from medianville_sim.config import PARAMS
    cfg = dict(PARAMS)
    cfg["N_HOUSEHOLDS"] = TEST_HOUSEHOLDS
    cfg["TRUST"] = cfg["HELP_GAPS"] = False     # stages that run after the help jobs; they have their own tests
    cfg["SICK_CHILD_COVER"] = False    # the one part of help that changes other records on purpose (Jason, Dec 23); tested below
    quiet = lambda *a: None
    off = main.simulate(main.build(dict(cfg, HELP_JOBS=False), log=quiet), log=quiet)
    on = main.simulate(main.build(dict(cfg), log=quiet), log=quiet)
    assert len(on.rows) > len(off.rows) + 300
    assert on.rows[:len(off.rows)] == off.rows
    assert [(p.pid, p.age, p.hh.hid, [c.pid for c in p.care_for]) for p in on.persons] == [(p.pid, p.age, p.hh.hid, [c.pid for c in p.care_for]) for p in off.persons]
    assert on.help_start == len(off.rows)


def test_the_new_categories_are_on_the_baseday(records):
    for k in HELP_KINDS:
        rows = [r for r in records if r["job_category"] == "community." + k and r["record_type"] == "non_monetary_job"]
        assert len(rows) > 50, k
        assert all("community" in r["lens_tags"].split(";") and r["outcome"] == "completed" and int(r["time_minutes"]) > 0 for r in rows), k
        assert all(r["amount_paid_by_user"] == "0.00" and r["channel"] == "in_person" for r in rows), k
    visits = [r for r in records if kind(r) == "caregiving_visit" and r["record_type"] == "non_monetary_job"]
    assert visits and any("community" in r["lens_tags"] for r in visits)
    assert {t for r in records for t in r["lens_tags"].split(";") if t} <= LENS_TAGS


def test_persons_columns_are_appended_and_flags_hit_their_targets(persons):
    cols = list(persons[0])
    assert cols[:19][-1] == "benefits_received"
    assert cols[19:] == ["volunteer_year", "neighbor_helper_year", "relatives_in_other_households", "neighbor_households", "eldercare_cross_household", "usual_shift"]
    adults = [p for p in persons if int(p["age"]) >= 16]
    vol = sum(p["volunteer_year"] == "yes" for p in adults) / len(adults)
    nbr = sum(p["neighbor_helper_year"] != "no" for p in adults) / len(adults)
    freq = sum(p["neighbor_helper_year"] == "frequent" for p in persons) / len(persons)
    assert .28 <= vol <= .31 and .52 <= nbr <= .56      # by household type since decision 5.19, so a 10% city can sit a little higher
    assert .07 <= freq <= .12
    assert all(p["volunteer_year"] == "no" and p["neighbor_helper_year"] == "no" for p in persons if int(p["age"]) < 16)


def test_ties_cross_households(persons):
    by = {p["person_id"]: p for p in persons}
    n_kin = n_nbr = 0
    for p in persons:
        if p["relatives_in_other_households"] != "none":
            for q in p["relatives_in_other_households"].split(";"):
                assert by[q]["household_id"] != p["household_id"]
                n_kin += 1
        if p["neighbor_households"] != "none":
            hs = p["neighbor_households"].split(";")
            assert 2 <= len(hs) <= 5 and p["household_id"] not in hs      # someone can have neighbors nearby and not be a helper this year
            n_nbr += len(hs)
    assert n_kin > 1000 and n_nbr > 1000


def test_new_eldercare_ties(persons):
    by = {p["person_id"]: p for p in persons}
    ties = [(p, t.split(":")) for p in persons if p["eldercare_cross_household"] != "none" for t in p["eldercare_cross_household"].split(";")]
    assert len(ties) > .9 * 6500 * TEST_HOUSEHOLDS / 41400
    for p, (parent, how) in ties:
        c = by[parent]
        assert c["household_id"] != p["household_id"] and int(c["age"]) >= 70 and how in ("kin", "friend")
        assert p["caregiver_for"] == "none"
        if how == "kin":
            assert 45 <= int(p["age"]) <= 70 and 20 <= int(c["age"]) - int(p["age"]) <= 45
    friends = sum(how == "friend" for _, (_, how) in ties) / len(ties)
    assert .20 <= friends <= .28      # ELDER_NONKIN, 24% (ATUS 2025; Jason, Dec 23)


def test_counterparts_point_to_the_record_they_answer(run10, records):
    """Help adds no table: a help record that answers another household's friction points to it with related_record_id."""
    assert not os.path.exists(os.path.join(run10[1], "help_context.csv"))
    ids = {r["record_id"]: r for r in records}
    counter = [r for r in records if r["job_category"].startswith("community.") and r["related_record_id"]]
    assert counter
    answers = ("care_and_household.pickup_arranged_with_someone_else", "health.", "children_education.childbirth", "housing.", "transportation.")
    for r in counter:
        assert ids[r["related_record_id"]]["job_category"].startswith(answers), r["record_id"]
        assert r["job_category"] in ("community.neighbor_help", "community.help_other_household")


def test_wednesday_scale(records, persons):
    n15 = sum(1 for p in persons if int(p["age"]) >= 15)
    done = [r for r in records if r["record_type"] == "non_monetary_job" and r["outcome"] == "completed"]
    vol = sum(int(r["time_minutes"]) for r in done if kind(r) == "volunteering") / 60.0 / n15
    helpers = {r["actor_person_id"] for r in done if kind(r) in ("caregiving_visit",) + HELP_KINDS[:2]}
    assert .09 <= vol <= .12
    assert .06 <= len(helpers) / n15 <= .08


def test_failed_attempts_use_the_existing_tags(records):
    f = [r for r in records if r["record_type"] == "failed_attempt" and r["job_category"].startswith("community.")]
    assert f
    assert all("caregiving_conflict" in r["friction_tags"] for r in f)


# ---------------------------------------------------------------- next run (plan "U5 follow-ups", U7's text seams)
def _sim(**flags):
    from medianville_sim import main
    from medianville_sim.config import PARAMS
    cfg = dict(PARAMS, N_HOUSEHOLDS=TEST_HOUSEHOLDS, **flags)
    quiet = lambda *a: None
    return main.simulate(main.build(cfg, log=quiet), log=quiet)


def test_family_money_only_adds_records_after_the_rest():
    """--family-money: a p2p transfer answers some bill shortfalls; every other row is as before, so the hand-written text can be remapped."""
    off, on = _sim(FAMILY_MONEY=False, TRUST=False, HELP_GAPS=False), _sim(FAMILY_MONEY=True, TRUST=False, HELP_GAPS=False)
    assert on.rows[:len(off.rows)] == off.rows
    new = on.rows[len(off.rows):]
    assert new and all(r[3] == "money_services.p2p_transfer" and r[29] is not None for r in new)
    for r in new:
        short = on.rows[r[29]]
        assert "insufficient_funds" in short[27] and short[6]
        assert r[1] >= 450        # an overnight autopay shortfall is answered after breakfast


def test_sick_child_cover_lowers_stay_home_and_adds_the_helper():
    off, on = _sim(SICK_CHILD_COVER=False), _sim(SICK_CHILD_COVER=True)
    count = lambda s, k: sum(1 for r in s.rows if r[3].endswith(k))
    assert count(on, "stayed_home_with_sick_child") + count(on, "missed_shift_for_sick_child") < count(off, "stayed_home_with_sick_child") + count(off, "missed_shift_for_sick_child")
    assert any("was sick, so" in r[30] for r in on.rows)


def test_help_text_fits_time_mode_and_age(run10, records):
    import sys
    tools = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "tools")
    sys.path.insert(0, tools)
    import help_text_seams
    seams = help_text_seams.count(run10[1])["seams"]
    assert all(v == 0 for v in seams.values()), seams
