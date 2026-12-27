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
    assert not PARAMS["LATE_BY_LOAN"]     # left out, decision 5.19


def test_the_final_rebuild_turned_simulator_v3_on():
    for k in ("V3_PEOPLE", "RECORD_FIXES", "BIRTH_AGES_2024", "SEASONAL_BILLS", "HABITS", "MAP_MILES", "COMMUTE_LEGS", "TRANSIT_RULES", "CARD_TIMING", "NIGHT_STUDENTS"):
        assert PARAMS[k] is True, k
    assert PARAMS["ACH_OVERDRAFT"] == .10 and PARAMS["ADDRESSES_DIR"] == "data/plan/v3"


def test_disparity_section(run10):
    _, out = run10
    L = disparity.section(out)
    text = "\n".join(L)
    for title in ("By race and ethnicity of the head", "By sex of the head", "By household type", "By district"):
        assert title in text
    assert "(small)" in text            # a 10% run has groups under 200 households, and they are marked
