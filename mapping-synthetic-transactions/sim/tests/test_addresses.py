"""Wave 2, step 2: addresses and organization sites (tools/assign_addresses.py), spec section 8.

The step runs after the simulation, draws no simulator random numbers, uses no randomness at all and reads only the
fields section 8 allows. These tests check that by running it, not by reading it.
"""
import ast
import collections
import os
import re
import subprocess
import sys
import zipfile

import pytest

from conftest import REPO_DIR
from plan_common import (DISTRICTS, PLAN_DIR, POSTAL, addresses, assignment, buildings, by_id, county, natural, order_key, org_sites, orgs,
                         spec, universe, v2_zips)

TOOL = os.path.join(REPO_DIR, "tools", "assign_addresses.py")
OUTPUTS = ["addresses.csv", "org_sites.csv", "rep_buildings.csv", "search_index.json", "assignment.json"]
pytestmark = pytest.mark.skipif(not os.path.exists(os.path.join(PLAN_DIR, "addresses.csv")), reason="addresses not built")
HOUSEHOLD_FIELDS = {"household_id", "district", "household_type", "size", "housing_tenure", "monthly_housing_cost", "facility"}
ORG_FIELDS = {"org_id", "name", "org_type", "sector", "district"}
GROUP_HOMES = {("D1", "group_quarters:group_home"): "D1 group homes", ("D1", "group_quarters:residential_treatment"): "D1 residential treatment",
               ("D2", "group_quarters:group_home"): "D2 group homes", ("D4", "group_quarters:group_home"): "D4 group homes"}


def facility(h):
    return h["facility"] or GROUP_HOMES.get((h["district"], h["household_type"]))


def is_gq(h):
    return h["household_type"].startswith("group_quarters")


def tool_module():
    sys.path.insert(0, os.path.join(REPO_DIR, "tools"))
    try:
        import assign_addresses
        return assign_addresses
    finally:
        sys.path.pop(0)


# ---------- the universe ----------
def test_every_id_in_the_union_is_assigned_exactly_once():
    hh, days = universe()
    assert len(hh) == spec()["addressing"]["universe"]["household_ids"] == 43521
    rows = addresses()
    ids = [r["household_id"] for r in rows]
    assert len(ids) == len(set(ids)) and set(ids) == set(hh)
    assert ids == sorted(ids)
    for date, n in spec()["addressing"]["universe"]["rows_by_day"].items():
        assert len(days[date]) == n, date


def test_per_district_counts_match_the_spec():
    hh, _ = universe()
    rows = addresses()
    by = collections.Counter((r["district"], is_gq(hh[r["household_id"]])) for r in rows)
    for d in DISTRICTS:
        c = spec()["districts"][d]["counts"]
        assert by[(d, False)] == c["households"], d
        seasonal = 22 if d == "D6" else 0
        assert by[(d, True)] == c["group_quarters_units"] + seasonal, d
    for r in rows:
        assert r["district"] == hh[r["household_id"]]["district"], r["household_id"]


def test_each_home_unit_holds_one_household():
    seen = set()
    for r in addresses():
        k = (r["building_id"], r["unit"])
        assert k not in seen, k
        seen.add(k)
        b = by_id()[r["building_id"]]
        assert r["unit"] in b["units"], (r["household_id"], r["unit"])


def test_addresses_match_their_buildings():
    for r in addresses():
        b = by_id()[r["building_id"]]
        assert b["use"] in ("home", "gq") and b["district"] == r["district"] and b["neighbourhood"] == r["neighbourhood"], r["household_id"]
        assert (r["x"], r["z"]) == ("%.1f" % b["x"], "%.1f" % b["z"]), r["household_id"]
        town = POSTAL[r["district"]]
        parts = [str(b["number"]) + " " + b["street"]] + ([r["unit"]] if r["unit"] else []) + ([r["neighbourhood"]] if r["neighbourhood"] != town else []) + [town]
        assert r["address"] == ", ".join(parts), (r["household_id"], r["address"])
    full = [r["address"] for r in addresses()]
    assert len(full) == len(set(full)), "an address names one home"


# ---------- section 8 rules 2 and 3 ----------
def test_renters_toward_apartments_smallest_first_and_owners_toward_houses():
    hh, _ = universe()
    A = spec()["addressing"]
    cls = {r["household_id"]: by_id()[r["building_id"]]["tenure_class"] for r in addresses()}
    for d in DISTRICTS:
        renters = sorted((h for h in hh.values() if h["district"] == d and h["housing_tenure"] == "renter" and not is_gq(h)),
                         key=lambda h: (int(h["size"]), order_key(h["household_id"])))
        q = A["apartment_queue"][d]
        assert {h["household_id"] for h in renters[:q]} == {h["household_id"] for h in renters if cls[h["household_id"]] == "apartment"}, d
        assert all(cls[h["household_id"]] == "house" for h in renters[q:]), d
        owners = [h for h in hh.values() if h["district"] == d and h["housing_tenure"] != "renter" and not is_gq(h)]
        assert all(cls[h["household_id"]] in ("house", "pad") for h in owners), d
    # each park's pads hold its district's lowest-cost owners
    park_of = {r["household_id"]: by_id()[r["building_id"]].get("park") for r in addresses()}
    for name, p in A["mobile_home_parks"].items():
        owners = sorted((h for h in hh.values() if h["district"] == p["district"] and h["housing_tenure"] != "renter" and not is_gq(h)),
                        key=lambda h: (int(h["monthly_housing_cost"]), order_key(h["household_id"])))
        want = {h["household_id"] for h in owners[:p["pads"]]}
        assert {i for i, k in park_of.items() if k == name} == want, name


def test_group_quarters_sit_in_their_facilities():
    hh, days = universe()
    beds = collections.defaultdict(list)
    for r in addresses():
        h = hh[r["household_id"]]
        b = by_id()[r["building_id"]]
        if is_gq(h):
            assert b["use"] == "gq" and b["facility"] == facility(h), (r["household_id"], b["facility"], facility(h))
            beds[b["facility"]].append((r["household_id"], b["building_id"], b["units"].index(r["unit"])))
        else:
            assert b["use"] == "home", r["household_id"]
    # beds fill in household-id order: the baseline's H-2A workers keep their beds, seasonal arrivals take the later ones
    for f, L in beds.items():
        order = sorted({bid for _, bid, _ in L})
        pos = [(order.index(bid), k) for _, bid, k in sorted(L)]
        assert pos == sorted(pos), f
    for f in ("Rivera Produce Farm worker housing", "Tolliver Valley Orchards worker housing", "Bittersweet Greenhouse & Nursery worker housing"):
        base = sorted(i for i, _, _ in beds[f] if i in days["2027-03-03"])
        allids = sorted(i for i, _, _ in beds[f])
        assert allids[:len(base)] == base, f


def test_no_household_address_differs_between_days():
    """One assignment over the union: every day's households are found in it with their own district, and the address
    depends only on fields that are the same on every day (the step stops if they aren't)."""
    hh, days = universe()
    A = {r["household_id"]: r for r in addresses()}
    for date, ids in days.items():
        missing = [i for i in ids if i not in A]
        assert not missing, (date, missing[:5])
    for p in v2_zips():
        from plan_common import zip_csv, facility_of
        for r in zip_csv(p, "households.csv"):
            h = hh[r["household_id"]]
            for k in ("district", "household_type", "size", "housing_tenure", "monthly_housing_cost"):
                assert r[k] == h[k], (p, r["household_id"], k)
            assert facility_of(r) == h["facility"], (p, r["household_id"])


# ---------- organizations ----------
def nb_of(o):
    nbs = [k for k in spec()["neighbourhoods"].get(o["district"], {}) if k not in ("order",)]
    m = re.search(r"(?:\s[–-]\s(.+)|\(([^()]+)\))\s*$", o["name"])
    if m:
        x = (m.group(1) or m.group(2)).strip()
        if x in nbs:
            return x
    for nb in sorted(nbs, key=len, reverse=True):
        if nb != {"D5": "Dunmore"}.get(o["district"]) and o["name"].startswith(nb + " "):
            return nb
    return None


def test_every_organization_has_one_site_in_its_district():
    O = orgs()
    rows = org_sites()
    assert [r["org_id"] for r in rows] == sorted(O) and len(rows) == 1820
    out = [r for r in rows if r["district"] == "outside"]
    assert len(out) == 79 and all(not r["building_id"] and not r["address"] and not r["x"] for r in out)
    for r in rows:
        o = O[r["org_id"]]
        assert r["district"] == o["district"], r["org_id"]
        if r["district"] == "outside":
            continue
        b = by_id()[r["building_id"]]
        assert b["district"] == o["district"] and b["neighbourhood"] == r["neighbourhood"], r["org_id"]
        assert b["use"] in ("place", "landmark", "gq"), r["org_id"]
        nb = nb_of(o)
        # section 4 fixes its landmarks' organizations, and assigned landmarks take their candidates, wherever their names point
        if nb and r["org_id"] not in b.get("org_ids", []) + b.get("prefer_orgs", []):
            assert r["neighbourhood"] == nb, (r["org_id"], o["name"], r["neighbourhood"])
        assert (r["x"], r["z"]) == ("%.1f" % b["x"], "%.1f" % b["z"])


def test_landmark_and_family_rules_for_places():
    S = spec()
    fam = S["addressing"]["place_families"]
    O = orgs()
    site = {r["org_id"]: r for r in org_sites()}
    fixed = {}
    for l in S["landmarks"]:
        for o in l.get("orgs", []):
            if O[o["org_id"]]["district"] == l["district"]:
                fixed.setdefault(o["org_id"], l["id"])
    for oid, lid in fixed.items():
        b = by_id()[site[oid]["building_id"]]
        assert b.get("landmark_id") == lid and oid in b.get("org_ids", []), (oid, lid)
    # every assigned landmark building is open, its candidates first
    taken = collections.Counter(r["building_id"] for r in org_sites() if r["building_id"])
    for b in buildings():
        if b["use"] == "place" and b.get("landmark_id"):
            assert taken[b["building_id"]] >= 1, b["building_id"]
    for l in S["landmarks"]:
        if l.get("org") != "assigned":
            continue
        for c in l["assign"]["candidates"]:
            if O[c]["district"] == l["district"] and c not in fixed:
                b = by_id()[site[c]["building_id"]]
                if c == "O0969" and by_id()[site["O0967"]["building_id"]].get("landmark_id") == l["id"]:
                    continue  # Larkin Avenue Methodist takes O0967 first; O0969 only if O0967 is elsewhere
                assert b.get("landmark_id") == l["id"], (l["id"], c)
    # the rest take a place of their own family
    kind_family = fam["kind_to_family"]
    for oid, r in site.items():
        if r["district"] == "outside" or oid in fixed:
            continue
        b = by_id()[r["building_id"]]
        if b["use"] == "place":
            assert b["family"] == family_of(O[oid], kind_family), (oid, O[oid]["name"], b["family"])
    assert assignment()["place_fallbacks"] == 0
    # a place that isn't a landmark holds one organization; only the spec's landmarks share a building
    for bid, n in taken.items():
        if not by_id()[bid].get("landmark_id"):
            assert n == 1, (bid, n)


def family_of(o, kind_family):
    sys.path.insert(0, os.path.join(REPO_DIR, "tools"))
    try:
        import assign_addresses
        return kind_family[assign_addresses.kind_of(o)]
    finally:
        sys.path.pop(0)


# ---------- no randomness, no day-varying fields: checked by running the step ----------
def test_loaders_read_only_the_allowed_tables_and_fields(monkeypatch):
    m = tool_module()
    opened = []
    real_open = zipfile.ZipFile.open

    def spy(self, name, *a, **k):
        opened.append(name if isinstance(name, str) else name.filename)
        return real_open(self, name, *a, **k)

    monkeypatch.setattr(zipfile.ZipFile, "open", spy)
    zips = v2_zips()
    hh, days = m.load_universe(zips)
    assert {os.path.basename(n) for n in opened} == {"households.csv"}
    assert len(hh) == 43521 and len(days) == 19
    for rec in list(hh.values())[:2000]:
        assert set(rec) <= HOUSEHOLD_FIELDS, set(rec) - HOUSEHOLD_FIELDS
    opened.clear()
    O = m.load_orgs(zips)
    assert {os.path.basename(n) for n in opened} == {"organizations.csv"}
    for rec in O.values():
        assert set(rec) <= ORG_FIELDS, set(rec) - ORG_FIELDS


def test_the_tool_imports_nothing_random_and_names_no_record_table():
    with open(TOOL, encoding="utf-8") as f:
        src = f.read()
    tree = ast.parse(src)
    mods = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Import):
            mods |= {a.name.split(".")[0] for a in n.names}
        elif isinstance(n, ast.ImportFrom):
            mods.add((n.module or "").split(".")[0])
    assert not mods & {"random", "secrets", "numpy", "uuid", "medianville_sim", "engine", "time"}, mods
    for table in ("records.csv", "household_ledger", "persons.csv", "state.json"):
        assert table not in src, table


IMPORT_GUARD = r"""
import sys
assert 'random' not in sys.modules
class Block:  # a meta path finder by protocol; importlib.abc itself would import random
    def find_spec(self, name, path, target=None):
        if name.split('.')[0] in ('random', 'secrets', 'numpy', 'medianville_sim', 'uuid'):
            raise ImportError('the address step may not import ' + name)
        return None
sys.meta_path.insert(0, Block())
sys.argv = ['assign_addresses.py'] + sys.argv[1:]
sys.path.insert(0, %r)
import runpy
runpy.run_path(%r, run_name='__main__')
for m in ('random', 'medianville_sim'):
    assert m not in sys.modules, m
"""


def run_tool(args, seed):
    env = dict(os.environ, PYTHONHASHSEED=str(seed))  # fixed, and different between the two runs: set order mustn't matter
    subprocess.run(args, check=True, cwd=REPO_DIR, capture_output=True, timeout=1800, env=env)


def same_outputs(out):
    for name in OUTPUTS:
        with open(os.path.join(PLAN_DIR, name), "rb") as a, open(os.path.join(out, name), "rb") as b:
            assert a.read() == b.read(), name


@pytest.mark.slow
def test_rerun_is_byte_identical_without_random_or_the_simulator(tmp_path):
    guard = tmp_path / "guard.py"
    guard.write_text(IMPORT_GUARD % (os.path.join(REPO_DIR, "tools"), TOOL))
    out = tmp_path / "out"
    run_tool([sys.executable, "-I", str(guard), "--fresh-households", "--out", str(out)], seed=0)
    same_outputs(out)


def scrambled_zip(src, dst):
    """A copy of a day holding only households.csv and organizations.csv, rows reversed, every column section 8 doesn't
    allow (and every note but the facility) replaced with noise. Any other table the step opened would be missing."""
    import csv as _csv
    import io as _io
    keep_h = {"household_id", "district", "household_type", "size", "housing_tenure", "monthly_housing_cost"}
    keep_o = {"org_id", "name", "org_type", "sector", "district"}
    with zipfile.ZipFile(src) as z, zipfile.ZipFile(dst, "w") as w:
        for table, keep in (("households.csv", keep_h), ("organizations.csv", keep_o)):
            name = next(n for n in z.namelist() if n.endswith("/" + table))
            rows = list(_csv.DictReader(_io.TextIOWrapper(z.open(name), encoding="utf-8", newline="")))
            cols = list(rows[0])
            out = _io.StringIO()
            wr = _csv.DictWriter(out, cols, lineterminator="\n")
            wr.writeheader()
            for k, r in enumerate(reversed(rows)):
                for c in cols:
                    if c == "notes" and table == "households.csv":
                        fac = [x for x in r[c].split(";") if x.startswith("facility:")]
                        r[c] = ";".join(["noise_%d" % k] + fac + ["more_noise"])
                    elif c not in keep:
                        r[c] = "noise_%d" % (k * 7919 % 1000)
                wr.writerow(r)
            w.writestr(name, out.getvalue())


@pytest.mark.slow
def test_scrambled_days_in_reverse_order_give_the_same_bytes(tmp_path):
    """The reviewer's mutation test: the step reads only the allowed tables and fields, in any day and row order."""
    args = [sys.executable, TOOL, "--fresh-households", "--out", str(tmp_path / "out")]
    for z in reversed(v2_zips()):
        dst = tmp_path / os.path.basename(z)
        scrambled_zip(z, dst)
        args += ["--zip", str(dst)]
    run_tool(args, seed=12345)
    same_outputs(tmp_path / "out")


def test_fields_that_differ_between_days_stop_the_step(tmp_path):
    m = tool_module()
    head = "household_id,district,household_type,size,housing_tenure,monthly_housing_cost,notes\n"
    for k, size in ((1, "2"), (2, "3")):
        with zipfile.ZipFile(tmp_path / ("medianville_2027-03-0%d.zip" % k), "w") as w:
            w.writestr("medianville_2027-03-0%d/households.csv" % k, head + "H00001,D1,alone,%s,renter,900,\n" % size)
    with pytest.raises(ValueError):
        m.load_universe(sorted(str(p) for p in tmp_path.glob("*.zip")))
