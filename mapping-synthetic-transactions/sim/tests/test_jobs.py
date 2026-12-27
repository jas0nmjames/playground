"""The broader mix of jobs (medianville_sim/jobs.py): it changes titles and nothing else. Simulator v3 gives
people their titles itself, so these run with V3_PEOPLE off, the city BROAD_JOBS was made for."""
import os

import pytest

from conftest import REPO_DIR, TEST_HOUSEHOLDS, read_csv
from medianville_sim import jobs
from medianville_sim.config import OCC, PARAMS

OLD = {t for v in OCC.values() for t, *_ in v}


def test_rules_name_real_jobs():
    for kinds, _, old, new in jobs.RULES:
        assert set(old) <= OLD, old
        for job, count in new:
            jobs._wants(job)
            assert count > 0, job
    assert not OLD & set(jobs.JOBS)
    assert set(jobs.JOBS) == {j for *_, new in jobs.RULES for j, _ in new} - OLD      # none left without a rule


def test_every_job_counts_as_a_us_occupation():
    derived = os.path.join(REPO_DIR, "sources", "derived")
    to = {r["job"]: r["oews_occupation"] for r in read_csv(os.path.join(derived, "job_crosswalk.csv"))}
    us = {r["occupation"] for r in read_csv(os.path.join(derived, "oews_jobs_2025.csv"))}
    assert (OLD | set(jobs.JOBS)) - set(to) == {"active-duty service member", "solo practitioner"}
    assert set(to.values()) <= us


@pytest.fixture(scope="module")
def broad10(tmp_path_factory):
    import simulate
    from conftest import BLOCKS
    out = str(tmp_path_factory.mktemp("jobs10"))
    sim, _ = simulate.run_day(dict(PARAMS, N_HOUSEHOLDS=TEST_HOUSEHOLDS, BROAD_JOBS=True, V3_PEOPLE=False), out, overrides=None, blocks_path=BLOCKS, log=lambda *a: None)
    return sim, out


@pytest.fixture(scope="module")
def narrow10(tmp_path_factory):
    import simulate
    from conftest import BLOCKS
    out = str(tmp_path_factory.mktemp("narrow10"))
    sim, _ = simulate.run_day(dict(PARAMS, N_HOUSEHOLDS=TEST_HOUSEHOLDS, BROAD_JOBS=False, V3_PEOPLE=False), out, overrides=None, blocks_path=BLOCKS, log=lambda *a: None)
    return sim, out


def test_only_titles_workplaces_of_owners_and_job_text_change(narrow10, broad10):
    off, on = narrow10[1], broad10[1]

    def changed(name):
        a, b = read_csv(os.path.join(off, name)), read_csv(os.path.join(on, name))
        assert len(a) == len(b)
        return a, b, {k for x, y in zip(a, b) for k in x if x[k] != y[k]}

    a, b, cols = changed("persons.csv")
    assert cols == {"occupation", "employer_org_id"}
    for x, y in zip(a, b):
        if x["employer_org_id"] != y["employer_org_id"]:
            assert x["employment_status"] == "self_employed" and not x["employer_org_id"] and y["occupation"] in jobs.PRACTICE
    assert changed("records.csv")[2] <= {"narrative"}
    assert changed("organizations.csv")[2] <= {"notes"}
    assert len({p["occupation"] for p in b}) > len({p["occupation"] for p in a})


def test_new_titles_fit_the_person(broad10):
    sim, _ = broad10
    given = [p for p in sim.persons if p.title]
    assert given
    for p in given:
        assert jobs._fits(p, p.title, *jobs._wants(p.title)) is not None, (p.pid, p.title)


@pytest.mark.slow
def test_every_dental_office_has_a_dentist():
    from medianville_sim import main
    sim = main.build(dict(PARAMS, BROAD_JOBS=True, V3_PEOPLE=False), log=lambda *a: None)
    served = {jobs.workplace(p).oid for p in sim.persons if p.title == "dentist"}
    assert served == {o.oid for o in sim.by_kind["dental"] if o.district != "EXT"}
    assert not [p.pid for p in sim.persons if p.title and p.pid in jobs.KEEP]
