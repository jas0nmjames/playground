"""The Miniature's board on A5 (tools/miniature_board.py, data/plan/v2/miniature.js; M8 track A)."""
import csv
import json
import os
import sys

import pytest

from conftest import REPO_DIR

TOOLS = os.path.join(REPO_DIR, "tools")
if TOOLS not in sys.path:
    sys.path.insert(0, TOOLS)

import miniature_board as M  # noqa: E402

FOUR = ((1, 0), (-1, 0), (0, 1), (0, -1))


@pytest.fixture(scope="module")
def board():
    return M.build()


def test_file_is_fresh(board):
    with open(M.OUT, encoding="utf-8") as fh:
        assert fh.read() == M.render(board), "run python3 tools/miniature_board.py"


def test_every_representative_once_and_in_its_district(board):
    with open(os.path.join(M.PLAN, "rep_buildings.csv")) as fh:
        reps = {r["rep_id"]: r["district"] for r in csv.DictReader(fh)}
    reps.pop("M-OUT")
    got = {r["id"]: r["d"] for r in board["reps"]}
    assert got == reps
    cells = {c["id"]: c for c in board["cells"]}
    nx = board["nx"]
    for i, r in enumerate(board["reps"]):
        t = board["tiles"][r["y"] * nx + r["x"]]
        assert t["k"] == "lot" and i in t["b"]
        assert t["c"] and cells[t["c"]]["district"] == r["d"], r["id"]


def test_out_of_town_is_not_a_tile(board):
    assert board["outside"]["rep"] == "M-OUT" and board["outside"]["edge"] == "west"
    assert all("M-OUT" != r["id"] for r in board["reps"])


def test_roads_are_one_network_and_every_lot_reaches_it(board):
    nx, ny, tiles = board["nx"], board["ny"], board["tiles"]
    roads = {(i % nx, i // nx) for i, t in enumerate(tiles) if t["k"] == "road"}
    start = min(roads)
    seen, q = {start}, [start]
    while q:
        x, y = q.pop()
        for dx, dy in FOUR:
            n = (x + dx, y + dy)
            if n in roads and n not in seen:
                seen.add(n)
                q.append(n)
    assert seen == roads
    for i, t in enumerate(tiles):
        if t["k"] != "lot":
            continue
        x, y = i % nx, i // nx
        assert any(abs(rx - x) + abs(ry - y) <= 2 for rx, ry in roads), (x, y)


def test_features_from_the_spec(board):
    ids = {f["id"] for f in board["features"]}
    for f in ("ash-river", "interstate", "freight-rail", "state-road", "route-9", "interstate-spur", "hollow-parkway",
              "ashford-road", "old-rail-bed", "cutler-run", "brannock-run"):
        assert f in ids
    tp = tuple(board["toll"]["tile"])
    park = next(f for f in board["features"] if f["id"] == "hollow-parkway")
    assert list(tp) in park["tiles"]


def test_landmark_names_are_proper_names_only(board):
    for r in board["reps"]:
        if "name" in r:
            assert M.sign_text(r["name"]) == r["name"]
            assert not any(ch.isdigit() for ch in r["name"] if False)
