"""The systems lens's text names the land only as the plan has it (M8 track C4): every river, creek, run or branch the lens's blocks name is a
water body in data/plan/v3/county.json, and no line names the creek plan-v1 had at Larkin's west end (Cutler Run is now a creek in
the south; Brannock Run is Larkin's). History stays in the lens; this only guards the names of places."""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
BLOCKS = json.load(open(os.path.join(ROOT, "systems-lens", "blocks.json"), encoding="utf-8"))
COUNTY = json.load(open(os.path.join(ROOT, "data", "plan", "v3", "county.json"), encoding="utf-8"))


def _strings(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for v in o.values():
            yield from _strings(v)
    elif isinstance(o, list):
        for v in o:
            yield from _strings(v)


def test_every_water_name_in_the_lens_is_in_the_plan():
    waters = {w["name"] for w in COUNTY["water"] if w.get("name")}
    found = set()
    for s in _strings(BLOCKS["blocks"]):
        found.update(re.findall(r"\b[A-Z][a-z]+ (?:Run|Creek|Branch|River|Reservoir)\b", s))
    assert found, "the lens names at least Ash River and Brannock Run"
    assert found <= waters, sorted(found - waters)


def test_larkin_names_brannock_run_not_cutler_run():
    larkin = [b for b in BLOCKS["blocks"] if b["id"] == "larkin"][0]
    text = " ".join(_strings(larkin))
    assert "Brannock Run" in text and "Cutler Run" not in text
