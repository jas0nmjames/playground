"""The files beside each published day (lens tags, walks) are there and were made from that day's zip."""
import hashlib
import json
import os

import pytest

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
with open(os.path.join(REPO, "data", "runs", "manifest.json"), encoding="utf-8") as f:
    RUNS = [r for r in json.load(f)["runs"] if r["version"] == "v2"]


def sha(path):
    with open(os.path.join(REPO, path), "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


@pytest.mark.parametrize("side", ["tags", "legs"])
@pytest.mark.parametrize("run", RUNS, ids=lambda r: r["id"])
def test_every_published_day_has_its_sidecar(run, side):
    assert run.get(side), "%s has no %s: run tools/retag_blocks.py or tools/pack_legs.py after a repack" % (run["id"], side)
    assert run[side + "_for"] == run["sha256"]
    assert sha(run[side]) == run[side + "_sha256"]
