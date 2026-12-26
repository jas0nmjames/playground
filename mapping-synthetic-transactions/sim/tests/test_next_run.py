"""Plan 2.5: the evidence built for the next run, on since decision 5.19, and the disparity table that reads a run's tables."""
from medianville_sim import disparity
from medianville_sim.config import NEXT_RUN, PARAMS


def test_next_run_switches_differ_from_the_published_ones():
    assert set(NEXT_RUN) <= set(PARAMS)
    for k, v in NEXT_RUN.items():
        assert PARAMS[k] != v, k        # anything proposed for the next run stays off until a rebuild moves it into PARAMS


def test_the_first_release_rebuild_turned_the_waiting_switches_on():
    for k in ("HELP_BY_HOUSEHOLD", "HELP_KIN_SPLIT", "DEATHS_2024", "DIRECT_EXPRESS_CFPB", "TRUST", "BROAD_JOBS", "HELP_GAPS", "SUMMARY_DISPARITY", "WORKED_TAGS"):
        assert PARAMS[k], k
    assert PARAMS["ELDER_NONKIN"] == 0.24
    assert not PARAMS["BIRTH_AGES_2024"] and not PARAMS["LATE_BY_LOAN"]     # left out, decisions 5.17 and 5.19


def test_disparity_section(run10):
    _, out = run10
    L = disparity.section(out)
    text = "\n".join(L)
    for title in ("By race and ethnicity of the head", "By sex of the head", "By household type", "By district"):
        assert title in text
    assert "(small)" in text            # a 10% run has groups under 200 households, and they are marked
