"""Plan 2.5: the next run's evidence sits behind switches that are off, and the disparity table reads a run's tables."""
from medianville_sim import disparity
from medianville_sim.config import NEXT_RUN, PARAMS


def test_next_run_switches_exist_and_are_off():
    assert set(NEXT_RUN) <= set(PARAMS)
    for k, v in NEXT_RUN.items():
        assert PARAMS[k] != v, k        # the published days stay byte for byte until the rebuild moves NEXT_RUN into PARAMS


def test_disparity_section(run10):
    _, out = run10
    L = disparity.section(out)
    text = "\n".join(L)
    for title in ("By race and ethnicity of the head", "By sex of the head", "By household type", "By district"):
        assert title in text
    assert "(small)" in text            # a 10% run has groups under 200 households, and they are marked
