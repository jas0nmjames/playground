#!/usr/bin/env python3
"""Give every household an address and every organization a site on the Medianville city plan (spec section 8),
and write the Miniature's representative buildings and the search index (spec section 7).

    python3 tools/assign_addresses.py [--out DIR] [--plan DIR] [--spec PATH] [--blocks PATH] [--zip PATH ...]

Defaults: --plan and --out are data/plan/v3; --zip is every data/runs/v2/medianville_*.zip. The spec follows the plan's manifest
spec_version ("spec-v1.1": reference/medianville-city-plan-spec-v1.1.json, "spec-v2": reference/medianville-city-plan-spec-v2.json,
"spec-v3": reference/medianville-city-plan-spec.json);
--spec overrides that (a test aid: plan-v1's buildings with spec-v2's miniature cells).

Since plan-v3 an address stays put: a household or an organization whose building in the previous plan (--previous, default the
plan before this one) stands unchanged in this one, with the same id on the same spot, keeps it, unit and all. Only the others are
dealt a new home by the order below, in their own neighbourhood while it has room, so a new plan version moves the households it has to and no more.
--fresh-households deals every household a home again and still keeps the organizations where they are: for a run whose people are new
(simulator v3), where a household id no longer means the same family.

Standard library only, no randomness, no simulator. Every order and tie-break is key(id) = sha256("medianville-address-v1|" + id)
as hex, and everything is sorted explicitly, so the output depends on neither the order of --zip nor on dict or set order.
The step reads only the fields that are the same on every day: households.csv (district, type, size, tenure, housing cost and
the facility note) and organizations.csv (id, name, type, sector, district); it stops if a field differs between days.

Reads:  the plan (manifest.json, county.json, chunks/), the spec of the plan's spec_version (reference/),
        systems-lens/block-households.csv and systems-lens/blocks.json (each block's plan.extent).
Writes: addresses.csv, org_sites.csv, rep_buildings.csv, search_index.json, assignment.json.
"""
import argparse
import collections
import csv
import glob
import hashlib
import io
import json
import math
import os
import re
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SPEC_BY_VERSION = {"spec-v1.1": os.path.join(ROOT, "reference", "medianville-city-plan-spec-v1.1.json"),
                   "spec-v2": os.path.join(ROOT, "reference", "medianville-city-plan-spec-v2.json"),
                   "spec-v3": os.path.join(ROOT, "reference", "medianville-city-plan-spec.json")}
BLOCKS_JSON = os.path.join(ROOT, "systems-lens", "blocks.json")
BLOCK_HOUSEHOLDS = os.path.join(ROOT, "systems-lens", "block-households.csv")
ADDRESS_VERSION = "address-v1"
DISTRICTS = ["D1", "D2", "D3", "D4", "D5", "D6"]
POSTAL = {"D1": "Medianville", "D2": "Medianville", "D3": "Medianville", "D4": "Ashford Mills", "D5": "Dunmore", "D6": "Crossroads"}
RECORD_USES = ("home", "gq", "place", "landmark")
GROUP_HOMES = {("D1", "group_quarters:group_home"): "D1 group homes", ("D1", "group_quarters:residential_treatment"): "D1 residential treatment",
               ("D2", "group_quarters:group_home"): "D2 group homes", ("D4", "group_quarters:group_home"): "D4 group homes"}
FACILITY_ORGS = ("O0614", "O0557", "O0560", "O1114", "O1130", "O0558", "O0559")   # a facility's own organization (farms are not)
FAC_RE = re.compile(r"(?:^|;)facility:([^;]+)")
TYPE_ORDER = ["district", "neighbourhood", "street", "landmark", "place", "address"]

_KEYS = {}


def key(i):
    k = _KEYS.get(i)
    if k is None:
        k = _KEYS[i] = hashlib.sha256(("medianville-address-v1|" + i).encode("utf-8")).hexdigest()
    return k


def hyp(a, b):
    """sqrt(a*a + b*b): the same bits on every Python (math.hypot is not)."""
    return math.sqrt(a * a + b * b)


def fsum(it):
    """A plain left-to-right float sum (the built-in sum is compensated from Python 3.12, so it gives other bits)."""
    t = 0.0
    for v in it:
        t += v
    return t


def natural(s):
    return [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", s or "")]


# ---------- the universe: the only table fields the step may read ----------
def date_of(path):
    return re.search(r"(\d{4}-\d{2}-\d{2})", os.path.basename(path)).group(1)


def _member(z, name):
    return next(n for n in z.namelist() if n == name or n.endswith("/" + name))


def _rows(path, table):
    with zipfile.ZipFile(path) as z, z.open(_member(z, table)) as f:
        yield from csv.DictReader(io.TextIOWrapper(f, encoding="utf-8", newline=""))


def load_universe(zip_paths):
    """(households, days): per household id its stable fields, and per date the set of ids on that day."""
    hh, days = {}, {}
    for p in sorted(zip_paths, key=date_of):
        ids = set()
        for r in _rows(p, "households.csv"):
            m = FAC_RE.search(r.get("notes") or "")
            rec = {"household_id": r["household_id"], "district": r["district"], "household_type": r["household_type"], "size": r["size"],
                   "housing_tenure": r["housing_tenure"], "monthly_housing_cost": r["monthly_housing_cost"], "facility": m.group(1) if m else None}
            old = hh.setdefault(rec["household_id"], rec)
            if old != rec:
                raise ValueError("%s differs between days: %r vs %r" % (rec["household_id"], old, rec))
            ids.add(rec["household_id"])
        days[date_of(p)] = ids
    return dict(sorted(hh.items())), dict(sorted(days.items()))


def load_orgs(zip_paths):
    orgs = {}
    for p in sorted(zip_paths, key=date_of):
        for r in _rows(p, "organizations.csv"):
            rec = {k: r[k] for k in ("org_id", "name", "org_type", "sector", "district")}
            old = orgs.setdefault(rec["org_id"], rec)
            if old != rec:
                raise ValueError("%s differs between days: %r vs %r" % (rec["org_id"], old, rec))
    return dict(sorted(orgs.items()))


def kind_of(o):
    """real-day.js's kindOf, ported: what kind of building an organization is drawn as."""
    n, s, t = o["name"], o["sector"], o["org_type"]
    if o["district"] == "outside":
        return "outside"
    if t == "religious" or re.search(r"Church|Parish|Chapel|Temple|Mosque|Synagogue|Ministr|Fellowship|Congregation|Mission", n):
        return "church"
    if re.search(r"Transit|Bus Line|Paratransit", n):
        return "bushub"
    if re.search(r"Library", n):
        return "office"
    if re.search(r"School|Elementary|Academy|Preschool|Head Start|Pre-K|Montessori|Child ?care|Day ?care|Early Learning", n, re.I) or re.search(r"educational", s):
        return "school"
    if re.search(r"Pharmacy|Drug", n):
        return "bigbox"
    if re.search(r"Health care", s):
        return "clinic"
    if re.search(r"Bank|Credit Union|Savings|Check Cash|Cash Advance|Payday|Pawn|Title Loan|Lending|Loan", n, re.I):
        return "bank"
    if re.search(r"Utilities", s) or (re.search(r"Water|Power|Electric Co|Gas Co|Sanitation|Waste", n) and t == "government"):
        return "utility"
    if t == "government":
        return "cityhall"
    if re.search(r"Agriculture", s):
        return "silo" if re.search(r"Grain|Co-op|Elevator|Seed|Feed", n) else "farmstand"
    if re.search(r"Fuel|Gas & Go|Gas Station|Petro|Quick Stop|Truck Stop|Gas\b", n):
        return "gas"
    if re.search(r"Retail", s):
        if re.search(r"Market|Grocer|Foods|Supermarket|Fresh|Butcher|Bakery", n):
            return "grocery"
        if re.search(r"Corner|Mart\b|Mini|Bodega|Deli|Convenience|Smoke|Liquor", n):
            return "cornershop"
        return "bigbox"
    if re.search(r"Accommodation", s):
        return "diner"
    if re.search(r"Barber|Salon|Hair|Beauty|Nail|Laundr|Tailor|Cleaners", n):
        return "cornershop"
    if re.search(r"Auto|Collision|Garage|Tire|Car Wash", n):
        return "bigbox"
    if re.search(r"Manufacturing|Wholesale|Transportation|Construction", s):
        return "shed"
    if re.search(r"Finance|Professional|Information|Management", s):
        return "tower"
    return "office"


# ---------- geometry ----------
def in_poly(pt, poly):
    x, z = pt
    inside = False
    n = len(poly)
    for i in range(n):
        x1, z1 = poly[i]
        x2, z2 = poly[(i + 1) % n]
        if (z1 > z) != (z2 > z):
            xi = x1 + (z - z1) * (x2 - x1) / (z2 - z1)
            if xi > x:
                inside = not inside
    return inside


def pt_seg(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]
    L = dx * dx + dz * dz
    t = 0.0 if L == 0 else max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L))
    return hyp(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz)


def poly_dist(pt, polys):
    """0 inside any polygon, else the distance to the nearest edge."""
    if any(in_poly(pt, p) for p in polys):
        return 0.0
    return min(pt_seg(pt, p[i], p[(i + 1) % len(p)]) for p in polys for i in range(len(p)))


# ---------- the plan ----------
def load_plan(plan_dir):
    B = []
    for p in sorted(glob.glob(os.path.join(plan_dir, "chunks", "*.json"))):
        with open(p, encoding="utf-8") as f:
            B.extend(json.load(f)["buildings"])
    B.sort(key=lambda b: b["building_id"])
    with open(os.path.join(plan_dir, "county.json"), encoding="utf-8") as f:
        county = json.load(f)
    with open(os.path.join(plan_dir, "manifest.json"), encoding="utf-8") as f:
        manifest = json.load(f)
    return B, county, manifest


def addr_text(b, unit=""):
    town = POSTAL[b["district"]]
    parts = ["%s %s" % (b["number"], b["street"])] + ([unit] if unit else []) + ([b["neighbourhood"]] if b["neighbourhood"] != town else []) + [town]
    return ", ".join(parts)


def f1(v):
    return "%.1f" % v


# ---------- households ----------
def facility_of(h):
    return h["facility"] or GROUP_HOMES.get((h["district"], h["household_type"]))


def is_gq(h):
    return h["household_type"].startswith("group_quarters")


class Pool:
    """The free units of one class in one district, in (building_id, unit index) order, taken one at a time."""

    def __init__(self, units):
        self.units = units
        self.taken = set()
        self.ptr = 0

    def take_next(self):
        while self.ptr < len(self.units) and self.units[self.ptr] in self.taken:
            self.ptr += 1
        if self.ptr >= len(self.units):
            return None
        u = self.units[self.ptr]
        self.taken.add(u)
        return u

    def free(self):
        return [u for u in self.units if u not in self.taken]


def load_previous(prev_dir, B):
    """({household id: (building id, unit index)}, {org id: building id}) for everyone whose building in the previous plan still
    stands, and the neighbourhood every household lived in."""
    old = {b["building_id"]: b for b in load_plan(prev_dir)[0]}
    same = {}
    for b in B:
        o = old.get(b["building_id"])
        if o and all(o.get(k) == b.get(k) for k in ("x", "z", "kind", "use", "units", "family", "landmark_id")):  # a renamed street is still the same home
            same[b["building_id"]] = b
    homes, sites, was = {}, {}, {}
    with open(os.path.join(prev_dir, "addresses.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            was[r["household_id"]] = r["neighbourhood"]
            if r["building_id"] in same:
                homes[r["household_id"]] = (r["building_id"], same[r["building_id"]]["units"].index(r["unit"]))
    with open(os.path.join(prev_dir, "org_sites.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if r["building_id"] in same:
                sites[r["org_id"]] = r["building_id"]
    return homes, sites, was


def assign_households(hh, B, spec, blocks_doc, pinned, stay=None, was=None):
    A = spec["addressing"]
    bid = {b["building_id"]: b for b in B}
    cls = {}
    for d in DISTRICTS:
        mine = [h for h in hh.values() if h["district"] == d and not is_gq(h)]
        odd = sorted({h["housing_tenure"] for h in mine} - {"renter", "owner_with_mortgage", "owner_free_and_clear"})
        if odd:
            raise ValueError("unknown housing_tenure in %s: %s" % (d, odd))  # an unknown tenure must not quietly count as an owner
        renters = sorted((h for h in mine if h["housing_tenure"] == "renter"), key=lambda h: (int(h["size"]), key(h["household_id"])))
        q = A["apartment_queue"][d]
        for k, h in enumerate(renters):
            cls[h["household_id"]] = "apartment" if k < q else "house"
        owners = sorted((h for h in mine if h["housing_tenure"] != "renter"), key=lambda h: (int(h["monthly_housing_cost"]), key(h["household_id"])))
        pads = sum(p["pads"] for p in A["mobile_home_parks"].values() if p["district"] == d)
        for k, h in enumerate(owners):
            cls[h["household_id"]] = "pad" if k < pads else "house"
    for h in hh.values():
        if is_gq(h):
            cls[h["household_id"]] = "gq"
    pools = {}
    for d in DISTRICTS:
        for c in ("apartment", "house", "pad"):
            pools[(d, c)] = Pool([(b["building_id"], i) for b in B if b["use"] == "home" and b["district"] == d and b["tenure_class"] == c
                                  for i in range(len(b["units"]))])
    where = {}      # household id -> (building id, unit)
    # whoever's home still stands keeps it
    for i, u in (stay or {}).items():
        if i in hh and not is_gq(hh[i]):
            where[i] = u
            pools[(hh[i]["district"], cls[i])].taken.add(u)
    # group quarters: every resident of a facility, in household-id order, takes the facility's beds in order
    beds = collections.defaultdict(list)
    for b in B:
        if b["use"] == "gq":
            beds[b["facility"]].extend((b["building_id"], i) for i in range(len(b["units"])))
    residents = collections.defaultdict(list)
    for h in hh.values():
        if is_gq(h):
            f = facility_of(h)
            if f is None or f not in beds:
                raise ValueError("no facility for %s (%s)" % (h["household_id"], h["household_type"]))
            residents[f].append(h["household_id"])
    gq_vacant = collections.Counter()
    for f, ids in residents.items():
        ids.sort()
        if len(ids) > len(beds[f]):
            raise ValueError("%s has %d residents and %d beds" % (f, len(ids), len(beds[f])))
        for i, u in zip(ids, beds[f]):
            where[i] = u
    for b in B:
        if b["use"] == "gq":
            gq_vacant[b["district"]] += len(b["units"])
    for h in hh.values():
        if is_gq(h):
            gq_vacant[h["district"]] -= 1
    # the mapped blocks first
    report = {}
    for blk in blocks_doc["blocks"]:
        d, ext = blk["district"], blk["plan"]["extent"]
        mine = sorted((i for i, b in pinned.items() if b == blk["id"] and i in hh), key=key)
        for i in mine:
            if hh[i]["district"] != d:
                raise ValueError("%s is pinned to %s but lives in %s" % (i, blk["id"], hh[i]["district"]))
        gq = [i for i in mine if is_gq(hh[i])]
        homes = [i for i in mine if not is_gq(hh[i])]
        inside_n, over_n, over_max = 0, 0, 0.0
        for c in ("apartment", "house", "pad"):
            pool = pools[(d, c)]
            stayed = [i for i in homes if cls[i] == c and i in where]
            for i in stayed:
                far = poly_dist((bid[where[i][0]]["x"], bid[where[i][0]]["z"]), ext)
                inside_n += far == 0
                over_n += far > 0
                over_max = max(over_max, far)
            want = [i for i in homes if cls[i] == c and i not in where]
            if not want:
                continue
            ins = [u for u in pool.units if u not in pool.taken and any(in_poly((bid[u[0]]["x"], bid[u[0]]["z"]), p) for p in ext)]
            for i, u in zip(want, ins):
                pool.taken.add(u)
                where[i] = u
            rest = want[len(ins):]
            inside_n += len(want) - len(rest)
            if rest:
                free = sorted(((poly_dist((bid[u[0]]["x"], bid[u[0]]["z"]), ext), u[0], u[1]) for u in pool.free()))
                if len(free) < len(rest):
                    raise ValueError("%s: class %s ran out of units in %s" % (blk["id"], c, d))
                for i, (dist, b_id, k) in zip(rest, free):
                    pool.taken.add((b_id, k))
                    where[i] = (b_id, k)
                    over_n += 1
                    over_max = max(over_max, dist)
        report[blk["id"]] = {"pinned": len(mine), "in_group_quarters": len(gq), "in_block": inside_n, "overflow": over_n, "overflow_max_m": round(over_max, 1)}
    # everyone else, per district and class, in key order
    for d in DISTRICTS:
        for c in ("apartment", "house", "pad"):
            ids = sorted((i for i, h in hh.items() if h["district"] == d and cls[i] == c and i not in where), key=key)
            pool = pools[(d, c)]
            if was:     # a move stays in the neighbourhood when it has room
                near = collections.defaultdict(list)
                for u in pool.free():
                    near[bid[u[0]]["neighbourhood"]].append(u)
                for free in near.values():
                    free.reverse()
                for i in ids:
                    if near.get(was.get(i)):
                        where[i] = near[was[i]].pop()
                        pool.taken.add(where[i])
                ids = [i for i in ids if i not in where]
            for i in ids:
                u = pool.take_next()
                if u is None:
                    raise ValueError("%s ran out of %s units" % (d, c))
                where[i] = u
    stats = {}
    for d in DISTRICTS:
        s = {c: sum(1 for i, h in hh.items() if h["district"] == d and cls[i] == c) for c in ("apartment", "house", "pad", "gq")}
        s["vacant"] = {c: len(pools[(d, c)].units) - len(pools[(d, c)].taken) for c in ("apartment", "house", "pad")}
        s["vacant"]["gq"] = gq_vacant[d]
        stats[d] = s
    return where, report, stats


# ---------- organizations ----------
def named_neighbourhood(o, spec):
    nbs = [k for k in spec["neighbourhoods"].get(o["district"], {}) if k != "order"]
    m = re.search(r"(?:\s[–-]\s(.+)|\(([^()]+)\))\s*$", o["name"])
    if m:
        x = (m.group(1) or m.group(2)).strip()
        if x in nbs:
            return x
    for nb in sorted(nbs, key=lambda k: (-len(k), k)):
        if nb != {"D5": "Dunmore"}.get(o["district"]) and o["name"].startswith(nb + " "):
            return nb
    return None


def assign_orgs(orgs, B, spec, stay=None):
    """org id -> building id for every local organization, and the number of fallbacks."""
    family = spec["addressing"]["place_families"]["kind_to_family"]
    fam = {i: family[kind_of(o)] for i, o in orgs.items() if o["district"] != "outside"}
    nbn = {i: named_neighbourhood(o, spec) for i, o in orgs.items() if o["district"] != "outside"}
    site = {}
    # 1. fixed landmark organizations
    fixed = {}
    for l in spec["landmarks"]:
        for o in l.get("orgs", []):
            if o["org_id"] in orgs and orgs[o["org_id"]]["district"] == l["district"]:
                fixed.setdefault(o["org_id"], l["id"])
    holder = {}
    for b in B:
        if b.get("landmark_id") and b.get("org_ids"):
            for o in b["org_ids"]:
                holder.setdefault((b["landmark_id"], o), b["building_id"])
    for o, lid in sorted(fixed.items()):
        if (lid, o) not in holder:
            raise ValueError("no building at %s holds %s" % (lid, o))
        site[o] = holder[(lid, o)]
    # whoever's place still stands keeps it
    for o, b_id in sorted((stay or {}).items()):
        if o in fam and o not in site:
            site[o] = b_id
    held = set(site.values())
    # 2. assigned landmark buildings
    local = sorted((i for i in fam), key=key)
    for b in B:
        if b["use"] != "place" or not b.get("landmark_id") or b["building_id"] in held:
            continue
        d = b["district"]
        pick = next((c for c in b.get("prefer_orgs") or [] if c in orgs and orgs[c]["district"] == d and c not in site), None)
        if pick is None:
            pool = [i for i in local if orgs[i]["district"] == d and i not in site and fam[i] == b["family"] and nbn[i] in (None, b["neighbourhood"])]
            pool.sort(key=lambda i: (0 if nbn[i] == b["neighbourhood"] else 1, key(i)))
            pick = pool[0] if pool else None
        if pick is not None:
            site[pick] = b["building_id"]
    # 3. the rest, by key: organizations that name a neighbourhood first, then the others
    free = collections.defaultdict(list)
    used = set(site.values())
    for b in B:
        if b["use"] == "place" and not b.get("landmark_id") and b["building_id"] not in used:
            free[(b["district"], b["family"])].append(b)
    taken = set()
    fallbacks = 0
    nb_misses = []
    left = [i for i in local if i not in site]
    for named in (True, False):
        for i in left:
            if (nbn[i] is not None) != named:
                continue
            d = orgs[i]["district"]
            cands = [b for b in free[(d, fam[i])] if b["building_id"] not in taken and (not named or b["neighbourhood"] == nbn[i])]
            if not cands and named:      # its own family, but not in the neighbourhood it names
                nb_misses.append(i)
                cands = [b for b in free[(d, fam[i])] if b["building_id"] not in taken]
            if not cands:                # not even its own family
                fallbacks += 1
                cands = [b for f in sorted(free) if f[0] == d for b in free[f] if b["building_id"] not in taken]
                if not cands:
                    raise ValueError("no free place in %s for %s" % (d, i))
                cands.sort(key=lambda b: b["building_id"])
            site[i] = cands[0]["building_id"]
            taken.add(cands[0]["building_id"])
    return site, fixed, fallbacks, nb_misses


# ---------- the miniature ----------
class Tiles:
    """Miniature tiles. spec-v1.1: one cell per district on a 3 x 4 grid of cells. spec-v2: free rectangles (cells[].tiles, each with an
    id and, in a district with several cells, the neighbourhoods it shows); the v1.1 code path is unchanged."""
    X = [-24000, -13000, -2200, 4300, 20000]
    Z = [-12000, 1700, 3900, 13000]
    COLS = ["west", "centre-west", "centre", "east"]
    ROWS = ["north", "middle", "south"]
    D6_BOX = (-24000.0, 20000.0, -12000.0, 13000.0)     # spec-v2: the D6 box that is mapped linearly onto the 24 x 18 board
    BOARD = (24, 18)

    def __init__(self, spec, B, county):
        self.v2 = spec.get("version") in ("spec-v2", "spec-v3")
        self.cells = collections.defaultdict(list)
        self.by_pos = {}
        self.cell_by_id = {}
        for c in spec["miniature"]["cells"]:
            t = c["tiles"]
            cell = (t["x"], t["y"], t["w"], t["h"])
            self.cells[c["district"]].append(cell)
            if self.v2:
                self.cell_by_id[c["id"]] = (c, cell)
            else:
                self.by_pos[(c["row"], c["col"])] = (c["district"], c["role"], cell)
        self.box = {}
        self.cross = None
        lo = {}
        for b in B:
            if b["use"] not in RECORD_USES:
                continue
            for k, d in ((b["district"], None), (("D6x" if b["district"] == "D6" and b["neighbourhood"] == "Crossroads" else None), None)):
                if k is None:
                    continue
                r = lo.setdefault(k, [b["x"], b["x"], b["z"], b["z"]])
                r[0], r[1], r[2], r[3] = min(r[0], b["x"]), max(r[1], b["x"]), min(r[2], b["z"]), max(r[3], b["z"])
        self.box = {d: tuple(lo[d]) for d in DISTRICTS}
        self.cross = tuple(lo["D6x"])
        if self.v2:
            self._init_v2(spec, B)
        else:
            self.farm = sorted(((r, c) for (r, c), (d, role, cell) in self.by_pos.items() if d == "D6" and role == "farms"),
                               key=lambda rc: (self.ROWS.index(rc[0]), self.COLS.index(rc[1])))

    # ----- spec-v2 -----
    def _init_v2(self, spec, B):
        self.nb_cell = {}       # (district, neighbourhood) -> cell id, in a district with several cells
        self.multi = collections.defaultdict(list)      # district -> [cell id] of the cells that list neighbourhoods
        self.farm_ids = sorted(i for i, (c, _) in self.cell_by_id.items() if c["district"] == "D6" and c["role"] == "farms")
        self.cross_id = next(i for i, (c, _) in self.cell_by_id.items() if i == "crossroads")
        for i, (c, _) in sorted(self.cell_by_id.items()):
            for nb in c.get("neighbourhoods") or []:
                self.nb_cell[(c["district"], nb)] = i
                if i not in self.multi[c["district"]]:
                    self.multi[c["district"]].append(i)
        self.cbox = {}          # cell id -> bounding box of the record buildings it shows
        for b in B:
            if b["use"] not in RECORD_USES:
                continue
            cid = self._cell_id(b["district"], b["neighbourhood"], b["x"], b["z"])
            if cid in self.multi.get(b["district"], ()) or cid in self.farm_ids:
                r = self.cbox.setdefault(cid, [b["x"], b["x"], b["z"], b["z"]])
                r[0], r[1], r[2], r[3] = min(r[0], b["x"]), max(r[1], b["x"]), min(r[2], b["z"]), max(r[3], b["z"])

    def _farm_cell(self, x, z):
        """The farm cell nearest (by centre) to the point (x, z) of the D6 box mapped linearly onto the board."""
        x0, x1, z0, z1 = self.D6_BOX
        gx, gy = (x - x0) / (x1 - x0) * self.BOARD[0], (z - z0) / (z1 - z0) * self.BOARD[1]
        def dist(i):
            cx, cy, w, h = self.cell_by_id[i][1]
            return (hyp(cx + w / 2.0 - gx, cy + h / 2.0 - gy), i)
        return min(self.farm_ids, key=dist)

    def _cell_id(self, district, neighbourhood, x, z):
        if district == "D6":
            return self.cross_id if neighbourhood == "Crossroads" else self._farm_cell(x, z)
        ids = self.multi.get(district)
        if not ids:
            return next(i for i, (c, _) in sorted(self.cell_by_id.items()) if c["district"] == district)
        if (district, neighbourhood) in self.nb_cell:
            return self.nb_cell[(district, neighbourhood)]
        def gap(i):     # a point that names no neighbourhood: the cell whose buildings' box is nearest
            r = self.cbox.get(i)
            if r is None:
                return (float("inf"), i)
            return (hyp(max(r[0] - x, 0, x - r[1]), max(r[2] - z, 0, z - r[3])), i)
        return min(ids, key=gap)

    def _tile_v2(self, district, neighbourhood, x, z):
        cid = self._cell_id(district, neighbourhood, x, z)
        cell = self.cell_by_id[cid][1]
        if cid == self.cross_id:
            box = self.cross
        elif cid in self.cbox:
            box = tuple(self.cbox[cid])
        else:
            box = self.box[district]
        return (self._scale(x, box[0], box[1], cell[2], cell[0]), self._scale(z, box[2], box[3], cell[3], cell[1]))

    @staticmethod
    def _scale(v, lo, hi, n, base):
        f = 0.0 if hi <= lo else (v - lo) / (hi - lo)
        return base + min(n - 1, max(0, int(math.floor(f * n))))

    def tile(self, district, neighbourhood, x, z):
        if self.v2:
            return self._tile_v2(district, neighbourhood, x, z)
        if district == "D6":
            if neighbourhood == "Crossroads":
                cell, box = self.by_pos[("middle", "centre-west")][2], self.cross
            else:
                ci = sum(1 for s in self.X[1:4] if x >= s)
                ri = sum(1 for s in self.Z[1:3] if z >= s)
                row, col = self.ROWS[ri], self.COLS[ci]
                if (row, col) in self.farm:
                    cell = self.by_pos[(row, col)][2]
                else:
                    here = self.by_pos[(row, col)][2]
                    cx, cy = here[0] + here[2] / 2.0, here[1] + here[3] / 2.0
                    best = min(self.farm, key=lambda rc: (hyp(self.by_pos[rc][2][0] + self.by_pos[rc][2][2] / 2.0 - cx,
                                                                      self.by_pos[rc][2][1] + self.by_pos[rc][2][3] / 2.0 - cy),
                                                          self.ROWS.index(rc[0]), self.COLS.index(rc[1])))
                    cell = self.by_pos[best][2]
                box = (self.X[ci], self.X[ci + 1], self.Z[ri], self.Z[ri + 1])
        else:
            cell, box = self.cells[district][0], self.box[district]
        return (self._scale(x, box[0], box[1], cell[2], cell[0]), self._scale(z, box[2], box[3], cell[3], cell[1]))


def cut(seq, k):
    """seq as k consecutive runs as equal as possible, the first runs taking the extra one."""
    n = len(seq)
    q, r = divmod(n, k)
    out, p = [], 0
    for j in range(k):
        m = q + (1 if j < r else 0)
        out.append(seq[p:p + m])
        p += m
    return out


def build_reps(hh, orgs, where, site, fixed, B, spec, county, tiles):
    bid = {b["building_id"]: b for b in B}
    reps = {}       # party id -> (rep_id, rep_kind, model building or None)
    by = spec["miniature"]["representatives"]["by_district"]
    # group quarters: one per facility, in facility-name order within a district
    fac_org = {}
    for b in B:
        if b["use"] == "gq" and any(o in FACILITY_ORGS for o in b.get("org_ids") or []):
            fac_org.setdefault(b["facility"], [o for o in b["org_ids"] if o in FACILITY_ORGS][0])
    fac_first, fac_dist = {}, {}
    for b in B:
        if b["use"] == "gq":
            fac_first.setdefault(b["facility"], b["building_id"])
            fac_dist[b["facility"]] = b["district"]
    for d in DISTRICTS:
        for k, f in enumerate(sorted(f for f in fac_first if fac_dist[f] == d)):
            rid = "M-%s-G%02d" % (d, k + 1)
            for i, h in hh.items():
                if is_gq(h) and facility_of(h) == f:
                    reps[i] = (rid, "gq", fac_first[f])
            if f in fac_org:
                reps[fac_org[f]] = (rid, "gq", fac_first[f])
    # homes
    for d in DISTRICTS:
        ids = [i for i, h in hh.items() if h["district"] == d and not is_gq(h)]
        def hk(i):
            b = bid[where[i][0]]
            return (b["neighbourhood"], b["street"], b["number"], natural(b["units"][where[i][1]]), i)
        ids.sort(key=hk)
        for j, run in enumerate(cut(ids, by[d]["representative_homes"])):
            for i in run:
                reps[i] = ("M-%s-H%02d" % (d, j + 1), "home", bid[where[run[len(run) // 2]][0]]["building_id"])
    # landmarks
    lm_first = {}
    for l in county["landmarks"]:
        ok = [x for x in l.get("building_ids", []) if bid.get(x, {}).get("use") in RECORD_USES]
        if ok:
            lm_first[l["landmark_id"]] = ok[0]
    for o, lid in sorted(fixed.items()):
        if o in reps:
            continue
        reps[o] = ("M-L-" + lid, "landmark", lm_first.get(lid) or bid[site[o]]["building_id"])
    # places
    fam = spec["addressing"]["place_families"]["kind_to_family"]
    for d in DISTRICTS:
        ids = [i for i, o in orgs.items() if o["district"] == d and i not in reps]
        def pk(i):
            b = bid[site[i]]
            return (fam[kind_of(orgs[i])], b["neighbourhood"], b["street"], b["number"], i)
        ids.sort(key=pk)
        for j, run in enumerate(cut(ids, by[d]["representative_places"])):
            for i in run:
                reps[i] = ("M-%s-P%02d" % (d, j + 1), "place", site[run[len(run) // 2]])
    for i, o in orgs.items():
        if o["district"] == "outside":
            reps[i] = ("M-OUT", "outside", None)
    return reps


# ---------- writing ----------
def write_csv(path, header, rows):
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(rows)


def mid_of(pts):
    total = fsum(hyp(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) for k in range(1, len(pts)))
    half, run = total / 2.0, 0.0
    for k in range(1, len(pts)):
        seg = hyp(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])
        if seg and run + seg >= half:
            t = (half - run) / seg
            return pts[k - 1][0] + t * (pts[k][0] - pts[k - 1][0]), pts[k - 1][1] + t * (pts[k][1] - pts[k - 1][1])
        run += seg
    return tuple(pts[-1])


def search_index(B, county, manifest, orgs, site, where, tiles, hh):
    bid = {b["building_id"]: b for b in B}
    rec = [b for b in B if b["use"] in RECORD_USES]
    E = []

    def add(t, name, d, x, z, nb, ref):
        tx, ty = tiles.tile(d, nb, x, z)
        E.append((TYPE_ORDER.index(t), name, ref, [t, name, d, round(x, 1), round(z, 1), tx, ty, ref]))

    for d in county["districts"]:
        bs = [b for b in rec if b["district"] == d["id"]]
        add("district", d["name"], d["id"], (min(b["x"] for b in bs) + max(b["x"] for b in bs)) / 2, (min(b["z"] for b in bs) + max(b["z"] for b in bs)) / 2, None, d["id"])
    for n in county["neighbourhoods"]:
        bs = [b for b in rec if b["district"] == n["district"] and b["neighbourhood"] == n["name"]]
        if bs:
            x, z = (min(b["x"] for b in bs) + max(b["x"] for b in bs)) / 2, (min(b["z"] for b in bs) + max(b["z"] for b in bs)) / 2
        else:
            pts = [p for poly in n["outline"] for p in poly]
            x, z = (min(p[0] for p in pts) + max(p[0] for p in pts)) / 2, (min(p[1] for p in pts) + max(p[1] for p in pts)) / 2
        add("neighbourhood", n["name"], n["district"], x, z, n["name"], "%s/%s" % (n["district"], n["name"]))
    streets = {}
    for r in county["roads"]:
        L = fsum(hyp(r["pts"][k][0] - r["pts"][k - 1][0], r["pts"][k][1] - r["pts"][k - 1][1]) for k in range(1, len(r["pts"])))
        cur = streets.get(r["street_id"])
        if cur is None or (L, r["road_id"]) > (cur[0], cur[1]["road_id"]):
            streets[r["street_id"]] = (L, r)
    for sid in sorted(streets):
        r = streets[sid][1]
        x, z = mid_of(r["pts"])
        d = r.get("district")
        if not d:
            d = min(rec, key=lambda b: (b["x"] - x) ** 2 + (b["z"] - z) ** 2)["district"]
        add("street", r["name"], d, x, z, None, sid)
    for l in county["landmarks"]:
        add("landmark", l["name"], l["district"], l["x"], l["z"], l.get("neighbourhood"), l["landmark_id"])
    for i, o in orgs.items():
        if o["district"] == "outside":
            continue
        b = bid[site[i]]
        add("place", o["name"], o["district"], b["x"], b["z"], b["neighbourhood"], i)
    for b_id in sorted({u[0] for u in where.values()}):
        b = bid[b_id]
        add("address", addr_text(b), b["district"], b["x"], b["z"], b["neighbourhood"], b_id)
    E.sort(key=lambda e: (e[0], e[1], e[2]))
    return E


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default=os.path.join(ROOT, "data", "plan", "v3"))
    ap.add_argument("--plan", default=os.path.join(ROOT, "data", "plan", "v3"))
    ap.add_argument("--blocks", default=BLOCKS_JSON, help="blocks.json (default systems-lens/blocks.json; a test aid)")
    ap.add_argument("--spec", help="a spec file, instead of the one the plan's manifest spec_version names (a test aid)")
    ap.add_argument("--previous", help="the plan whose addresses to keep where the building still stands (default: data/plan/v2 for plan-v3, none for older plans)")
    ap.add_argument("--zip", action="append", help="a v2 run's zip (repeat); default every data/runs/v2/medianville_*.zip")
    ap.add_argument("--fresh-households", action="store_true", help="keep no household's address; organizations still keep theirs (for a run with new people)")
    a = ap.parse_args()
    zips = sorted(a.zip or glob.glob(os.path.join(ROOT, "data", "runs", "v2", "medianville_*.zip")), key=date_of)
    with open(a.blocks, encoding="utf-8") as f:
        blocks_doc = json.load(f)
    with open(BLOCK_HOUSEHOLDS, newline="", encoding="utf-8") as f:
        pinned = {r["household_id"]: r["block_id"] for r in csv.DictReader(f)}
    B, county, manifest = load_plan(a.plan)
    if a.spec is None and manifest["spec_version"] not in SPEC_BY_VERSION:
        raise SystemExit("no spec file for spec_version %r" % manifest["spec_version"])
    with open(a.spec or SPEC_BY_VERSION[manifest["spec_version"]], encoding="utf-8") as f:
        spec = json.load(f)
    bid = {b["building_id"]: b for b in B}
    hh, days = load_universe(zips)
    orgs = load_orgs(zips)
    if len(hh) != spec["addressing"]["universe"]["household_ids"]:
        print("warning: %d households, the spec says %d" % (len(hh), spec["addressing"]["universe"]["household_ids"]), file=sys.stderr)
    previous = a.previous or (os.path.join(ROOT, "data", "plan", "v2") if manifest["plan_version"] == "plan-v3" else None)
    homes, sites, was = load_previous(previous, B) if previous else ({}, {}, {})
    if a.fresh_households:
        homes, was = {}, {}
    where, report, stats = assign_households(hh, B, spec, blocks_doc, pinned, homes, was)
    site, fixed, fallbacks, nb_misses = assign_orgs(orgs, B, spec, sites)
    tiles = Tiles(spec, B, county)
    reps = build_reps(hh, orgs, where, site, fixed, B, spec, county, tiles)
    os.makedirs(a.out, exist_ok=True)
    rows = []
    for i in sorted(hh):
        b = bid[where[i][0]]
        unit = b["units"][where[i][1]]
        rows.append([i, b["district"], b["neighbourhood"], b["building_id"], unit, addr_text(b, unit), f1(b["x"]), f1(b["z"])])
    write_csv(os.path.join(a.out, "addresses.csv"), ["household_id", "district", "neighbourhood", "building_id", "unit", "address", "x", "z"], rows)
    rows = []
    for i, o in orgs.items():
        if o["district"] == "outside":
            rows.append([i, "outside", "", "", "", "", ""])
        else:
            b = bid[site[i]]
            rows.append([i, o["district"], b["neighbourhood"], b["building_id"], addr_text(b), f1(b["x"]), f1(b["z"])])
    write_csv(os.path.join(a.out, "org_sites.csv"), ["org_id", "district", "neighbourhood", "building_id", "address", "x", "z"], rows)
    n = collections.Counter(r[0] for r in reps.values())
    rows = []
    for i in sorted(set(hh) | set(orgs)):
        rid, kind, model = reps[i]
        if kind == "outside":
            tx, ty, d, mb = 0, 9, "outside", ""
        else:
            mbld = bid[model]
            d = hh[i]["district"] if i in hh else orgs[i]["district"]
            tx, ty = tiles.tile(mbld["district"], mbld["neighbourhood"], mbld["x"], mbld["z"])
            mb = model
        rows.append([i, "household" if i in hh else "organization", d, rid, kind, tx, ty, n[rid], mb])
    write_csv(os.path.join(a.out, "rep_buildings.csv"),
              ["party_id", "party_kind", "district", "rep_id", "rep_kind", "tile_x", "tile_y", "stands_for", "model_building_id"], rows)
    E = search_index(B, county, manifest, orgs, site, where, tiles, hh)
    with open(os.path.join(a.out, "search_index.json"), "w", encoding="utf-8", newline="") as f:
        f.write('{"plan_version":%s,"spec_version":%s,"fields":%s,"entries":[\n' % (json.dumps(manifest["plan_version"]), json.dumps(manifest["spec_version"]),
                                                                              json.dumps(["t", "name", "district", "x", "z", "tile_x", "tile_y", "ref"])))
        f.write(",\n".join(json.dumps(e[3], ensure_ascii=False, separators=(",", ":")) for e in E))
        f.write("\n]}\n")
    doc = {"address_version": ADDRESS_VERSION, "plan_version": manifest["plan_version"], "spec_version": manifest["spec_version"], "dates": sorted(days),
           "universe": {"households": len(hh), "organizations": len(orgs)}, "by_district": stats, "blocks": report, "place_fallbacks": fallbacks, "neighbourhood_misses": sorted(nb_misses)}
    if previous:
        kept = sum(1 for i, u in homes.items() if where.get(i) == u)
        doc["kept_from"] = {"plan": os.path.basename(os.path.normpath(previous)), "households_kept": kept, "households_moved": len(hh) - kept,
                            "organizations_kept": sum(1 for o, b in sites.items() if site.get(o) == b), "organizations_moved": sum(1 for o in site if sites.get(o) != site[o])}
    with open(os.path.join(a.out, "assignment.json"), "w", encoding="utf-8", newline="") as f:
        json.dump(doc, f, indent=1, ensure_ascii=False)
        f.write("\n")


if __name__ == "__main__":
    main()
