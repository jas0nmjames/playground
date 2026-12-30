"""Simulator v3's people: households at their real size, and who does which job (switch V3_PEOPLE; reference/medianville-simulator-v3.md).

population.build_population calls these in place of its own sections 1 (who lives together), 3 (race, language, schooling,
disability) and 4 (work) when the switch is on. The rest of the population, and the whole day, run as before.

Everything is drawn from tables measured on the ACS 2024 public-use file (v3_tables.json, made by sources/tools/v3_tables.py)
and from one list of jobs (v3_jobs.json, made by sources/tools/v3_titles.py). They hold shares and fitted coefficients only:
no household or person from a survey is copied into Medianville.

How race, sex and place matter is modelled as separate, named mechanisms, each with its own switch, so a run can turn one off
and show what it does:
  V3_JOB_SORTING    who works in which occupation, by race and sex (ACS). Off: schooling and age alone decide.
  V3_PAY_GAP        pay within the same occupation, schooling, age and hours, by race and sex (ACS). Off: equal pay for the same work.
  V3_OWNING_GAP     owning a home, by race at the same income, age and family (ACS).
  V3_BANK_GAP       having a bank account, by race at the same income (FDIC 2023).
  V3_WEALTH_GAP     money within reach, credit cards and being turned down, by race at the same income (SCF 2025), in finance.py.
None of these says why a gap exists. They are what surveys find is left between people alike in the ways the survey can see.
"""
import json
import math
import os

import numpy as np

from . import config as C
from .moneyfits import part_time_share, pay_ratio

HERE = os.path.dirname(os.path.abspath(__file__))
RACES = ["white_non_hispanic", "hispanic", "black_non_hispanic", "asian_non_hispanic", "american_indian_alaska_native", "multiracial_or_other"]
RI = {r: i for i, r in enumerate(RACES)}
_T = {}


def tables():
    if not _T:
        with open(os.path.join(HERE, "v3_tables.json"), encoding="utf-8") as f:
            _T.update(json.load(f))
        with open(os.path.join(HERE, "v3_jobs.json"), encoding="utf-8") as f:
            _T["lines"] = json.load(f)["lines"]
    return _T


def band(cuts, x):
    """Which band x falls in: cuts are the bands' first values."""
    k = 0
    for i, c in enumerate(cuts):
        if x >= c:
            k = i
    return k


# ------------------------------------------------------------------ 1. who lives together
def skeletons(sim, HH, person, counts, type_d, race_d, agew):
    """The city's households: race by district as before; type, the head's age and who else lives there from the ACS."""
    T = tables()["households"]
    rng = C.side_rng(sim.cfg["RANDOM_SEED"], "v3_households")
    types, froms, fields = list(T["types"]), T["head_age_from"], T["fields"]
    tos = froms[1:] + [96]
    gaps, kid_ages = T["age_gap_quantiles"], T["child_age_by_head_age"]
    # each district leans toward some kinds of household; the factors f keep every race's city-wide mix at the measured one
    share = {t: [b["share"] for b in T["types"][t]["by_race"]] for t in types}
    f = {(t, g): 1.0 for t in types for g in range(6)}
    want = {d: [counts[d] * w / sum(race_d[d]) for w in race_d[d]] for d in counts}
    for _ in range(12):
        got = {k: 0.0 for k in f}
        for d in counts:
            for g in range(6):
                w = [share[t][g] * type_d[d].get(t, 1.0) * f[(t, g)] for t in types]
                s = sum(w)
                for t, x in zip(types, w):
                    got[(t, g)] += want[d][g] * x / s
        for (t, g) in f:
            n = sum(want[d][g] for d in counts)
            f[(t, g)] *= n * share[t][g] / max(1e-9, got[(t, g)])

    def gap(name):
        q = gaps[name]
        u = rng.random() * (len(q) - 1)
        i = int(u)
        return q[i] + (q[min(len(q) - 1, i + 1)] - q[i]) * (u - i)

    def aged(a, name, lo, hi, sign=1):
        """The age of someone in the family, from the measured gap to the head's age. A draw outside lo to hi is drawn again:
        moving it to the limit instead piled thousands of people up at exactly 18 and 99."""
        for _try in range(40):
            x = round(a - gap(name) * sign)
            if lo <= x <= hi:
                return x
        return rng.randint(lo, max(lo, min(hi, lo + 6)))

    def under(name, x):
        """The share of a relation's measured gaps that are at most x."""
        return sum(v <= x for v in gaps[name]) / len(gaps[name])

    mids = [(a + b) / 2 for a, b in zip(froms, tos)]
    joint = {}

    def families(t, g):
        """Who else lives there, given the head's age band. The tables hold the two apart, so a head of 25 could draw three grown
        children. This pairs them where the ages can be true, and keeps both measured totals."""
        if (t, g) not in joint:
            B = T["types"][t]["by_race"][g]
            pats, ages = [dict(zip(fields, p)) for p, _ in B["patterns"]], B["ages"]
            sp, sa = sum(w for _, w in B["patterns"]), sum(ages)
            m = []
            for p, (_, w) in zip(pats, B["patterns"]):
                row = []
                for x, y in zip(mids, ages):
                    can = under("adult_child", x - 18) if p["ak"] else 1.0
                    if p["pa"]:
                        can *= 1.0 - under("parent", x - 98)
                    if p["cl"] and not p["ak"]:
                        can *= under("adult_child", x - 18)
                    if p["g"]:
                        can *= under("grandchild", x)
                    row.append(w / sp * y / sa * max(can, 1e-4))
                m.append(row)
            for _round in range(60):
                for r, (_, w) in zip(m, B["patterns"]):
                    s = sum(r)
                    r[:] = [v * w / sp / s for v in r]
                for j, y in enumerate(ages):
                    s = sum(r[j] for r in m)
                    if s:
                        for r in m:
                            r[j] *= y / sa / s
            joint[(t, g)] = pats, [[r[j] for r in m] for j in range(len(ages))]
        return joint[(t, g)]

    def other(s):
        return ("F" if s == "M" else "M") if rng.random() > .015 else s

    for d in counts:
        for _ in range(counts[d]):
            g = rng.choices(range(6), race_d[d])[0]
            t = rng.choices(types, [share[t][g] * type_d[d].get(t, 1.0) * f[(t, g)] for t in types])[0]
            B = T["types"][t]["by_race"][g]
            k = rng.choices(range(len(froms)), [w * agew(d, a, b - 1) for w, a, b in zip(B["ages"], froms, tos)])[0]
            a = rng.randint(max(18, froms[k]), max(18, tos[k] - 1)) if k < len(froms) - 1 else min(97, 85 + int(rng.expovariate(1 / 4.0)))
            pats, fit = families(t, g)
            pat = rng.choices(pats, fit[k])[0]
            if pat["ak"] or pat["cl"]:
                a = a if a >= 34 else rng.randint(34, 44)      # the few the pairing cannot place
            if pat["g"]:
                a = a if a >= 38 else rng.randint(38, 50)
            H = sim.new_household(d, t)
            H.race = RACES[g]
            HH.append(H)
            sex = "F" if rng.random() < B["female"] else "M"
            person(H, a, sex, "head")
            if pat["sp"] or pat["up"]:
                person(H, aged(a, "partner", 18, 97, 1 if sex == "M" else -1), other(sex), "spouse" if pat["sp"] else "unmarried_partner")
            grown = []
            for _i in range(pat["ak"]):
                grown.append(aged(a, "adult_child", 18, a - 15))
                person(H, grown[-1], rng.choice("MF"), "adult_child")
            if pat["cl"]:
                x = grown[0] if grown else aged(a, "adult_child", 18, a - 15)
                y = next((v for v in (round(x + rng.gauss(0, 3)) for _try in range(40)) if v >= 18), x)
                person(H, y, rng.choice("MF"), "child_in_law")
            ages = []
            if pat["k"]:
                w = kid_ages[k] or next(x for x in kid_ages if x)
                ages.append(min(max(0, a - 15), rng.choices(range(18), w)[0]))
                for _i in range(pat["k"] - 1):
                    step = 0 if rng.random() < .03 else rng.choices([1, 2, 3, 4, 5], [.15, .32, .26, .16, .11])[0]
                    up, down = max(ages) + step, min(ages) - step
                    ok = [x for x in (up, down) if 0 <= x <= min(17, max(0, a - 15))]
                    ages.append(rng.choice(ok) if ok else rng.randint(0, min(17, max(0, a - 15))))
            for x in sorted(ages, reverse=True):
                person(H, x, rng.choice("MF"), "child")
            for _i in range(pat["g"]):
                person(H, aged(a, "grandchild", 0, min(25, a - 30)), rng.choice("MF"), "grandchild")
            for _i in range(pat["pa"]):
                person(H, aged(a, "parent", a + 16, max(a + 16, 98)), "F" if rng.random() < .72 else "M", "parent")
            for _i in range(pat["sib"]):
                person(H, aged(a, "sibling", 18, 95), rng.choice("MF"), "sibling")
            for _i in range(pat["oth"]):
                person(H, aged(a, "other", 0, 95), rng.choice("MF"), "other_relative")
            for _i in range(pat["non"]):
                person(H, aged(a, "nonrelative", 18, 95), rng.choice("MF"), "roommate")


# ------------------------------------------------------------------ 3. race, language, schooling, disability, service
LANGS = {"hispanic": ["Spanish"], "asian_non_hispanic": ["Chinese", "Vietnamese", "Tagalog", "Korean", "Hindi", "Gujarati", "Nepali"],
         "white_non_hispanic": ["Russian", "Arabic", "Polish", "Portuguese", "Ukrainian", "Bosnian"],
         "black_non_hispanic": ["Haitian Creole", "French", "Amharic", "Somali", "Swahili"]}
DIS_KIND = {0: (["cognitive", "hearing", "vision", "ambulatory", "self_care"], [.62, .1, .1, .1, .08]),
            18: (["cognitive", "ambulatory", "independent_living", "hearing", "vision", "self_care", "multiple"], [.30, .26, .12, .10, .08, .04, .10]),
            65: (["ambulatory", "hearing", "independent_living", "cognitive", "vision", "self_care", "multiple"], [.32, .20, .13, .10, .07, .06, .12])}


def traits(sim, HH, race_d, z_d):
    T = tables()["people"]
    rng = C.side_rng(sim.cfg["RANDOM_SEED"], "v3_traits")
    adults = []
    for H in HH:
        d = H.district
        if H.race is None:
            H.race = rng.choices(RACES, race_d[d])[0]
        H.z = rng.gauss(z_d[d], 1.15 if d == "D1" else 1.0)
        if H.gq == "college_dorm":
            H.z = rng.gauss(.4, .8)
        elif H.gq in ("jail", "shelter", "group_home", "residential_treatment"):
            H.z = rng.gauss(-1.0, .7)
        L = T["language"][RI[H.race]]
        H.immigrant = rng.random() < L["foreign_born"] * (.3 if H.gq else 1)
        x = L["foreign" if H.immigrant else "native"]
        H.lang, H.recent = "English", H.immigrant and rng.random() < L["arrived_5_years"]
        if rng.random() < x["other_language"] * (.3 if H.gq else 1):
            H.lang = rng.choice(LANGS.get(H.race, ["Spanish", "Arabic", "Karen", "Marshallese"]))
            H.lep = rng.random() < x["limited"]
        for p in H.members:
            p.race = H.race
            if p.rel in ("spouse", "unmarried_partner", "roommate", "child_in_law") and rng.random() < (.12 if p.rel != "roommate" else .45):
                p.race = rng.choices(RACES, race_d[d])[0]
        if len({p.race for p in H.members if p.rel in ("head", "spouse", "unmarried_partner")}) > 1:
            for p in H.members:
                if p.rel in ("child", "grandchild"):
                    p.race = "multiracial_or_other"
        for p in H.members:
            _health(p, H, T, rng)
            if p.age >= 18:
                if H.gq:
                    p.edu = _gq_edu(H, rng)
                else:
                    adults.append((.72 * H.z + .69 * rng.gauss(0, 1), p))
                p.vet = not H.gq == "college_dorm" and rng.random() < T["veteran"][RI[p.race]][p.sex == "F"][band(T["age_from"], p.age)]
    # schooling: people in better-off homes sit higher in their own group's measured distribution, so homes and schooling go together
    # while each race, sex and age keeps its real shares
    for g in RACES:
        rows = sorted(((s, p.pid, p) for s, p in adults if p.race == g), key=lambda x: x[:2])
        for i, (_, _, p) in enumerate(rows):
            w = list(T["edu"][RI[g]][p.sex == "F"][band(T["age_from"], p.age)])
            if p.age < 22:               # the survey's youngest band runs to 24; degrees come at its end
                w = [w[0], w[1], w[2] + w[4] + w[5], w[3] * (p.age >= 20), 0, 0]
            elif p.age < 25:
                k = 1 - 1.2 * (w[4] + w[5]) / max(1e-9, sum(w[:4]))
                w = [x * k for x in w[:4]] + [2.2 * w[4], 2.2 * w[5]]
            u, c = (i + .5) / len(rows) * sum(w), 0.0
            p.edu = 5
            for e, x in enumerate(w):
                c += x
                if u <= c:
                    p.edu = e
                    break


def _gq_edu(H, rng):
    if H.gq == "college_dorm":
        return 2
    if H.gq in ("nursing_home", "assisted_living"):
        return rng.choices(range(6), [.17, .37, .16, .07, .13, .10])[0]
    return rng.choices(range(3), [.33, .45, .22])[0]


def _health(p, H, T, rng):
    a = p.age
    pd = T["disability"][RI[p.race]][band(T["dis_from"], a)] * (1.35 if H.z < -.8 else (.75 if H.z > .8 else .98))
    if H.gq in ("nursing_home", "assisted_living"):
        pd = .97
    elif H.gq == "group_home":
        pd = 1.0
    elif H.gq in ("shelter", "residential_treatment"):
        pd = .42
    p.dis = "none"
    if rng.random() < pd:
        kinds, w = DIS_KIND[65 if a >= 65 else 18 if a >= 18 else 0]
        p.dis = rng.choices(kinds, w)[0]
        if H.gq == "nursing_home":
            p.dis = rng.choice(["self_care", "multiple", "cognitive", "ambulatory"])
        elif H.gq == "group_home":
            p.dis = rng.choice(["cognitive", "cognitive", "independent_living", "multiple"])


# ------------------------------------------------------------------ 4. work
def _work_x(P, age_from):
    """One row per person, the columns of the work equations in sources/tools/v3_tables.py (work_x)."""
    n = len(P)
    X = np.zeros((n, 38))
    for i, p in enumerate(P):
        H, a, f, g = p.hh, p.age, p.sex == "F", RI[p.race]
        e = p.edu if p.edu is not None and a >= 18 else 0
        dis = p.dis != "none"
        yk = any(k.age < 6 for k in H.members) and p.rel in ("head", "spouse", "unmarried_partner", "adult_child", "child_in_law")
        mar = p.rel == "spouse" or p.rel == "head" and any(q.rel == "spouse" for q in H.members)
        X[i, band(age_from, a)] = 1
        X[i, 12] = f
        if e:
            X[i, 12 + e] = 1
        if g:
            X[i, 17 + g] = 1
            X[i, 22 + g] = f
        X[i, 28:38] = (dis, dis and a >= 65, yk and f, yk and not f, mar and f, mar and not f, a >= 65 and f, a < 25 and e >= 2, a < 25 and f, yk and f and e >= 4)
    return X


# Jobs federal law closes to anyone under 18 (hazardous occupations orders, 29 CFR 570 subpart E; Labor Department fact sheet 43): driving
# on the job, forklifts and other lifting machines, power saws and metal-forming, meat-processing and baking machines, roofing,
# demolition, excavation, logging, mining. Census occupation codes; titles are checked too. Anything needing a license or a gun is out with them.
BARRED_OCC = {"6515", "6130", "6305", "6250", "6260", "6530", "6540", "6410", "6200", "6230", "6240", "6355", "6442", "6220", "6330", "6360", "6400", "6441", "6520", "6700", "6730", "6765", "6825", "6850",
              "7410", "7420", "7140", "7210", "7220", "7315", "7330", "7360", "7750", "7810", "7850", "7855", "7925", "7950", "8000", "8025", "8030", "8100", "8130", "8140", "8225", "8255", "8500", "8530",
              "8540", "8600", "8610", "8620", "8640", "8650", "8710", "8720", "8800", "8810", "8920", "8990", "9121", "9122", "9130", "9141", "9142", "9150", "9510", "9600", "9720", "9830", "5510", "5550",
              "3740", "3802", "3870", "3930", "4040", "4400", "3401", "3402", "4252", "4240", "6210", "7740"}
MINOR_MAX_EDU = 1         # and a job usually learned after high school isn't held by someone still in it
SEASONAL = ("crop farmworker", "landscaping worker", "golf course groundskeeper", "landscaper", "lifeguard")
# Every workplace of these kinds needs someone in this job, so its holders are spread over the workplaces first.
ESSENTIAL = {"dentist": "dental", "optometrist": "vision", "veterinarian": "vet", "attorney": "law", "pharmacist": "pharmacy", "physical therapist": "pt_clinic", "physician": "physician",
             "clergy": "church", "funeral director": "funeral", "restaurant manager": "restaurant", "store manager": "grocery_full", "child care center director": "child_care"}
# Who works at the places the draw leaves empty: jobs in order, the first always.
STAFF = {"youth_sports": ("coach", "recreation worker"), "food_bank": ("social services manager", "material handler", "social services assistant"), "free_clinic": ("nurse practitioner", "medical receptionist"),
         "payday": ("customer service representative",), "title_loan": ("customer service representative",), "check_casher": ("customer service representative",),
         "plasma": ("phlebotomist", "phlebotomist", "medical receptionist"), "pt_clinic": ("physical therapist", "physical therapist assistant", "medical receptionist"),
         "physician": ("physician", "medical assistant", "medical receptionist"), "home_health": ("registered nurse", "home health aide", "home health aide"), "dialysis": ("registered nurse", "medical assistant"),
         "vision": ("optometrist", "optician"), "dental": ("dentist", "dental assistant"), "towing": ("tow truck driver",), "ship_notary": ("shipping and receiving clerk",), "church": ("clergy",),
         "fastfood": ("fast food worker", "shift supervisor", "fast food worker"), "coffee": ("barista", "barista"), "hotel": ("hotel desk clerk", "hotel housekeeper"), "bar": ("bartender",),
         "food_truck": ("line cook",), "caterer": ("line cook",), "restaurant": ("restaurant manager", "line cook", "server"), "gym": ("fitness trainer",), "studio": ("fitness and dance instructor",),
         "car_dealer": ("car salesperson", "car salesperson", "auto mechanic"), "bhph_dealer": ("car salesperson",), "bank": ("bank teller", "personal banker"), "credit_union": ("bank teller",),
         "salon": ("hairdresser",), "nail": ("nail technician",), "pharmacy": ("pharmacist", "pharmacy technician"), "vet": ("veterinarian", "veterinary technician"), "law": ("attorney",),
         "construction": ("construction laborer",), "hospice": ("registered nurse",), "assisted_living": ("nursing assistant",), "community_action": ("social services assistant",), "shelter": ("social services assistant",),
         "free": ()}
NO_STAFF = {"ev_charging", "parking", "food_pantry", "vita", "farmers_market", "school_elem", "school_mid", "school_high", "sale_barn"}      # self-service, or run by volunteers


def _fit(P, lines, T, sorting):
    """How well each person fits each job: the job's share of people like them over that share among all workers (ACS)."""
    from .population import SEC_DIST
    J, B = T["jobs"]["occupations"], T["jobs"]["base"]
    n = len(P)
    ages = (16, 18, 25, 35, 55, 65)
    e = np.array([p.edu if p.edu is not None else 0 for p in P])
    ab = np.array([band(ages, p.age) for p in P])
    g = np.array([RI[p.race] for p in P])
    f = np.array([int(p.sex == "F") for p in P])
    pt = np.array([int(not p.ft) for p in P])
    dd = np.array([C.DISTRICTS.index(p.hh.district) for p in P])
    old = np.array([p.age for p in P])
    from .jobs import MIN_AGE
    cols = {}
    A = np.empty((n, len(lines)), dtype=np.float32)
    for j, x in enumerate(lines):
        o = x["occ"]
        if o not in cols:
            v = J[o]
            r = lambda key: np.array([(a + 1e-5) / (b + 1e-5) for a, b in zip(v[key], B[key])])
            w = r("edu")[e] * r("age")[ab] * np.array([(1 - v["part_time"]) / (1 - B["part_time"]), v["part_time"] / B["part_time"]])[pt]
            if sorting:
                w = w * r("race")[g] * np.array([(1 - v["female"]) / (1 - B["female"]), v["female"] / B["female"]])[f]
            if o in BARRED_OCC:
                w = np.where(old < 18, 0, w)
            cols[o] = w
        near = SEC_DIST.get(x["s"], {})
        w = cols[o] * np.array([near.get(d, 1.0) for d in C.DISTRICTS])[dd]
        if x["edu"] >= 4:                       # licensed and degree jobs inside a broader Census occupation keep their own schooling
            w = w * np.where(e >= x["edu"], 1.0, np.where(e == x["edu"] - 1, .3, .02))
        if x["edu"] > MINOR_MAX_EDU:
            w = np.where(old < 18, 0, w)
        lo = 18 if x["t"] == "public safety aide" else MIN_AGE.get(x["t"], 26 if x["edu"] == 5 else 22 if x["edu"] == 4 else 0)
        A[:, j] = np.where(old < lo, 0, w) * x["w"]
    return A


def work(sim, HH, PP, adults):
    """Who works, where, at what, for how much. Returns the people with jobs, as section 4 does."""
    T, cfg = tables(), sim.cfg
    seed = cfg["RANDOM_SEED"]
    rng = C.side_rng(seed, "v3_work")
    nrg = np.random.default_rng(int(C.side_rng(seed, "v3_work_np").random() * 2 ** 32))
    W = T["work"]
    X = _work_x(adults, W["age_from"])
    z = np.array([p.hh.z - sim.zmean for p in adults])

    def prob(key, slope):
        """The equation's chance, with a lean by how well-off the home is that leaves the overall level where the survey puts it."""
        base = 1 / (1 + np.exp(-X @ np.array(W[key])))
        lg = np.log(base / (1 - base)) + slope * z
        lo, hi = -2.0, 2.0
        for _ in range(30):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if (1 / (1 + np.exp(-(lg + mid)))).mean() < base.mean() else (lo, mid)
        return 1 / (1 + np.exp(-(lg + lo)))
    pe, pp, pu = prob("employed", .12), prob("part_time", -.08), prob("unemployed_if_not_working", -.15)
    emp = []
    for i, p in enumerate(adults):
        q = p.hh.gq
        chance = pe[i] if not q else 0.0 if q in ("nursing_home", "assisted_living", "jail", "residential_treatment") else {"college_dorm": .33, "group_home": .15, "shelter": .28}.get(q, .3)
        if rng.random() < chance:
            p.ft = rng.random() > (.9 if q else pp[i])
            p.emp = "employed_full_time" if p.ft else "employed_part_time"
            emp.append(p)
        elif not q and p.age < 75 and rng.random() < pu[i]:
            p.emp = "unemployed"
    lines = T["lines"]
    A = _fit(emp, lines, T, cfg.get("V3_JOB_SORTING", True))
    tgt = np.array([x["w"] for x in lines], dtype=np.float64)
    tgt = tgt / tgt.sum() * len(emp)
    wv = np.ones(len(lines), dtype=np.float64)
    for _ in range(30):
        row = A @ wv
        got = (A.T @ (1.0 / row)) * wv
        wv *= tgt / np.maximum(got, 1e-9)
    cum = np.cumsum(A * wv[None, :].astype(np.float32), axis=1)
    u = nrg.random(len(emp)) * cum[:, -1]
    pick = (cum < u[:, None]).sum(1).clip(0, len(lines) - 1)
    line = {p.pid: lines[j] for p, j in zip(emp, pick)}
    _workplaces(sim, emp, line, rng)
    _pay(sim, emp, line, rng)
    for p in emp:
        x, H = line[p.pid], p.hh
        p.sector, p.occ, p.sched, p.tipped = x["s"], x["base"], x["sched"], bool(x["tip"])
        p.title = x["t"] if x["t"] != x["base"] else None
        p.seasonal = p.occ in SEASONAL
        hrs = 1.0 if p.ft else rng.uniform(.35, .72)
        if p.seasonal:
            hrs *= .8
        fits = cfg.get("MONEY_FITS")
        if fits and not p.ft:
            hrs = part_time_share(p, (hrs / (.8 if p.seasonal else 1.0) - .35) / .37)
        p.wage = max(p.fte * hrs, (1500 if p.age < 18 else 2500) if fits else 2500 if p.age < 18 else 4500)
        c = p.sector
        if c == "self":
            p.emp, p.org, p.cadence, p.wd = "self_employed", None, "irregular", H.district
            p.gig = p.occ == "rideshare and delivery driver"
        else:
            cw = C.CADENCE.get(c, C.CADENCE["default"])
            p.cadence = rng.choices(["weekly", "biweekly", "semimonthly", "monthly"], cw)[0]
            if p.cadence in ("weekly", "biweekly"):
                p.payday = (rng.choices([y[1] for y in C.PAY_WEEKDAY], [y[0] for y in C.PAY_WEEKDAY])[0], rng.randint(0, 1))
            elif p.cadence == "semimonthly":
                p.payday = rng.choices([(15, 31), (1, 16), (5, 20), (3, 18)], [.60, .25, .12, .03])[0]
            else:
                p.payday = rng.choices([(1,), (31,), (15,)], [.45, .45, .10])[0]
            strong = x["occ"] in ("2310", "2320", "2330", "3870", "3740", "5550", "9122", "7410", "6355")
            p.union = rng.random() < C.UNION.get(c, .03) * (1.7 if strong else 1.0) * (0 if x["occ"] in ("10", "20", "440") else 1)
        sk = p.sched
        if p.age < 18:                                     # still in school: no nights, whatever the workplace runs
            p.sched = sk = "var" if sk in ("shift3", "shift12", "night", "late", "eve") else sk
        p.slot = rng.choices([1, 2, 3], [.52, .28, .20])[0] if sk == "shift3" else rng.choices([1, 3], [.66, .34])[0] if sk == "shift12" else 3 if sk == "night" else 0
        p.wsched = "night" if p.slot == 3 or sk == "late" else "variable" if sk in ("var", "gig", "farm") else "fixed"
        if c in ("retail", "food", "admin", "self", "trans", "arts") and 18 <= p.age < 45 and not p.gig and rng.random() < .06:
            p.gig = True
    for p in adults:
        if p.emp.startswith("employed") or p.emp in ("self_employed", "unemployed"):
            continue
        H, a = p.hh, p.age
        if H.gq == "college_dorm":
            p.emp, p.student = "student", "college"
        elif H.gq in ("nursing_home", "assisted_living"):
            p.emp = "retired"
        elif H.gq == "jail":
            p.emp = "not_in_labor_force"
        elif a < 19:
            p.emp = "student"
        elif a < 25 and rng.random() < .55:
            p.emp, p.student = "student", "college"
        elif a >= 62 or (a >= 55 and p.dis == "none" and rng.random() < .35):
            p.emp = "retired"
        else:
            p.emp = "not_in_labor_force"
    return emp


def _workplaces(sim, emp, line, rng):
    """Give each worker an employer that has that job, nearer ones first; then see that no workplace stands empty."""
    by_kind = sim.by_kind
    codes = {C.SECNAME[c]: c for c, _, _ in C.SECTORS}
    sector_orgs = {}
    for o in sim.orgs:
        if o.district != "EXT" and o.kind not in NO_STAFF and o.sector in codes:
            sector_orgs.setdefault(codes[o.sector], []).append(o)
    outemp, customers = by_kind["x_outemp"][0], by_kind["x_customers"][0]
    cache = {}

    def places(x, d):
        k = (x["s"], tuple(x["kinds"]), x["match"], d)
        if k not in cache:
            words = x["match"].split("|") if x["match"] else ()
            c = [o for kind in x["kinds"] for o in by_kind.get(kind, []) if not words or any(w in (o.name + " " + o.notes).lower() for w in words)] or sector_orgs.get(x["s"], [])
            cache[k] = (c, [o.size * (1.0 if o.district == d else math.exp(-C.DIST[(d, o.district)] / 16.0) + .04) for o in c])
        return cache[k]
    need = {t: [o for o in by_kind.get(k, []) if o.district != "EXT"] for t, k in ESSENTIAL.items()}
    order = list(emp)
    rng.shuffle(order)
    for p in order:
        x, d = line[p.pid], p.hh.district
        if x["s"] == "self":
            continue
        if x["t"] == "nanny":
            p.org, p.wd = customers, rng.choice(["D3", "D3", "D1", d])
            continue
        if x["t"] in need and need[x["t"]]:
            q = need[x["t"]]
            p.org = min(q, key=lambda o: (C.DIST[(d, o.district)], o.oid))
            q.remove(p.org)
        elif rng.random() < .05 and not p.hh.gq:
            p.org, p.wd = outemp, "EXT"
            continue
        else:
            c, w = places(x, d)
            p.org = rng.choices(c, w)[0]
        p.wd = p.org.district
        p.org.emp += 1
    # the places left empty hire from the largest workplaces of their sector
    title = {}
    for x in _T["lines"]:
        title.setdefault((x["s"], x["t"]), x)
        title.setdefault(x["t"], x)
    pool = {}
    for p in order:
        if p.org is not None and p.org.district != "EXT" and p.org is not customers and line[p.pid]["s"] != "self":
            pool.setdefault(line[p.pid]["s"], []).append(p)
    for c, orgs in sorted(sector_orgs.items()):
        for o in orgs:
            if o.emp:
                continue
            for t in (STAFF.get(o.kind) or ("retail salesperson" if c == "retail" else "office clerk",))[:max(1, min(3, o.size))]:
                x = dict(title.get((c, t)) or title[t], s=c)
                ok = [p for p in pool.get(c, ()) if p.org.emp > 6 and p.age >= (26 if x["edu"] == 5 else 18) and (p.edu or 0) >= min(4, x["edu"]) and (p.edu or 0) - x["edu"] <= 2 and line[p.pid]["t"] not in ESSENTIAL]
                if not ok:
                    continue
                p = max(rng.sample(ok, min(len(ok), 60)), key=lambda p: (-C.DIST[(p.hh.district, o.district)], p.org.emp, p.pid))
                p.org.emp -= 1
                p.org, p.wd = o, o.district
                o.emp += 1
                line[p.pid] = x


def _pay(sim, emp, line, rng):
    """Full-time pay: the job's median, moved by schooling, age and chance as the ACS measures them inside an occupation, and (switch
    V3_PAY_GAP) by the gap the ACS finds between groups in the same occupation, sector, schooling, age and hours. Each occupation's
    middle stays at the job's own median, so turning the gap off moves pay between groups and not up or down."""
    P = tables()["pay"]
    gap = sim.cfg.get("V3_PAY_GAP", True)
    b1, b2, b3 = P["age"]
    lean, sd = .13, math.sqrt(max(.05, P["resid_sd"] ** 2 - .13 ** 2)) * .80      # .80: the survey's spread includes reporting error and job titles pooled in one occupation (estimate)
    eff = {}
    group = {}
    for p in emp:
        a = max(-2.2, min(2.6, (p.age - 42) / 10.0))
        v = P["edu"][p.edu if p.edu is not None else 0] + b1 * a + b2 * a * a + b3 * a ** 3
        if gap:
            v += math.log(P["gap"][RI[p.race]][p.sex == "F"])
        eff[p.pid] = v
        group.setdefault(line[p.pid]["occ"], []).append(v)
    mid = {o: sorted(v)[len(v) // 2] for o, v in group.items()}
    at_work = {}
    for p in emp:
        at_work[p.hh.hid] = at_work.get(p.hh.hid, 0) + 1
    for p in emp:
        x = line[p.pid]
        w = x["pay"] * C.WAGE_GROWTH * math.exp(eff[p.pid] - mid[x["occ"]] + lean * (p.hh.z - sim.zmean) + rng.gauss(0, sd))
        if x["pay"] >= 130000 and rng.random() < .12:
            w *= rng.uniform(1.3, 2.6)
        if sim.cfg.get("MONEY_FITS"):
            w *= pay_ratio(p, at_work[p.hh.hid])          # a grown child, relative or roommate earns less than a head of household the same age
        p.fte = max(w, C.FED_MIN_WAGE * 2080 if not x["tip"] else 14000)


# ------------------------------------------------------------------ 9. homes, bank accounts, the way to work
def own_logits(sim, reg, district_lean):
    """The chance of owning: ACS terms for age, income and kind of household, and (switch V3_OWNING_GAP) for race."""
    T = tables()["own"]
    c, types = T["coef"], T["types"]
    out = []
    for H in reg:
        a = (min(78, H.head.age) - 18) / 10.0
        x = c[0] + c[1] * a + c[2] * a * a + c[3] * math.log(max(H.income, 4000) / 60000.0)
        k = types.index(H.htype)
        x += c[3 + k] if k else 0.0
        g = RI[H.race]
        if g and sim.cfg.get("V3_OWNING_GAP", True):
            x += c[3 + len(types) - 1 + g]
        out.append(x + district_lean[H.district])
    return np.array(out)


def unbanked_rate(sim, H, dollars):
    """Chance of having no bank account: FDIC 2023 by income, and by race when V3_BANK_GAP is on."""
    B = tables()["banking"]
    inc = H.income / dollars
    k = next(i for i, hi in enumerate(B["band_top"]) if hi is None or inc < hi)
    return k, B["rate"][k][RI[H.race]] if sim.cfg.get("V3_BANK_GAP", True) else None


def ways_to_work(sim):
    """After homes and workplaces have places on the map: nobody walks or bikes to work farther than people do, buses only take people
    where the buses run, and people with a vision disability ride rather than drive."""
    rng = C.side_rng(sim.cfg["RANDOM_SEED"], "v3_ways")
    served = ({"D1", "D2"}, {"D4"})
    for p in sim.persons:
        if not (p.emp.startswith("employed") or p.emp == "self_employed") or p.mode == "work_from_home" or p.hh.gq == "h2a_worker_housing":
            continue
        H, wd = p.hh, p.wd
        miles = sim.geo.miles(H.hid, p.org.oid) if sim.geo is not None and p.org is not None else None
        if miles is None:
            miles = C.DIST.get((H.district, wd), 25.0) if wd != "EXT" else 25.0
        bus = any(H.district in s and wd in s for s in served)
        others = any(q is not p and q.age >= 18 and q.dis != "vision" for q in H.members)
        if p.dis == "vision" and p.mode == "car":
            p.mode = "transit" if bus and rng.random() < .4 else "carpool" if others or rng.random() < .5 else "rideshare"
        far = p.mode == "walk" and miles > 1.0 + rng.random() or p.mode == "bike" and miles > 2.5 + 2.5 * rng.random()
        if far or p.mode == "transit" and not bus:
            p.mode = "walk" if miles < 1 else "transit" if bus and rng.random() < .75 else "bike" if miles < 3 and rng.random() < .15 else "car" if H.vehicles and p.dis != "vision" and rng.random() < .55 else "carpool" if rng.random() < .8 else "rideshare"
        elif p.mode == "car" and miles < .6 and p.dis == "none" and rng.random() < .3:
            p.mode = "walk"


# ------------------------------------------------------------------ money: what the finance step reads
def _income_groups(HH):
    """Each household's fifth of the city's incomes, as the SCF tables are cut."""
    hs = sorted((H for H in HH if not H.gq), key=lambda H: (H.income, H.hid))
    return {H.hid: min(4, int(5 * i / len(hs))) for i, H in enumerate(hs)}


def _cell(row, mix, g, gap):
    """A group's own figure, or with the gap switched off everyone's average for the income group."""
    return row[g] if gap else sum(a * b for a, b in zip(row, mix)) / sum(mix)


def money(sim, HH):
    """What the SCF 2025 finds at the same income, by race, set on each household before finance.py runs:
      H.credit    how much likelier than others at this income to be turned down for credit or not to apply for fear of it (1 = the same);
                  it raises the odds of ending up with a payday lender, a title loan or a pay-weekly car lot
      H.has_card  the chance of holding a credit card
      H.liquid    money within reach, as a ratio to everyone at this income
      H.assets    home value, home equity and retirement savings, 2027 dollars
    Rates on mortgages and car loans are the same for everyone: the SCF's gaps are too small to tell from zero once income and age
    are counted (v3_tables.json, credit.rate_gap_points)."""
    T, gap = tables(), sim.cfg.get("V3_WEALTH_GAP", True)
    W, K = T["wealth"], T["credit"]["has_card"]
    ig = _income_groups(HH)
    rng = C.side_rng(sim.cfg["RANDOM_SEED"], "v3_money")
    mix = [[1e-9] * 6 for _ in range(5)]
    for H in HH:
        if not H.gq:
            mix[ig[H.hid]][RI[H.race]] += 1
    grow = 1.05                                    # 2025 to 2027 dollars, as finance.py's SCF medians
    for H in HH:
        i, g = ig.get(H.hid, 0), RI[H.race]
        draw = [rng.random() for _ in range(2)] + [rng.gauss(0, 1) for _ in range(3)]
        H.credit = _cell(W["turned_down"][i], mix[i], g, gap) / _cell(W["turned_down"][i], mix[i], g, False)
        H.has_card = _cell(K[i], mix[i], g, gap)
        H.liquid = W["liquid_ratio"][i][g] if gap else 1.0
        H.assets = dict(home_value=0, home_equity=0, retirement=0)
        if sim.cfg.get("MONEY_FITS"):              # drawn with the income they pay (moneyfits.py); seasonal farm workers arrive after that, with none
            H.nest = H.nest or dict(retirement=0, investments=0, draw=0.0, paid=0.0, lean=0.0)
            H.assets.update(retirement=H.nest["retirement"], investments=H.nest["investments"])
        if H.gq:
            continue
        if H.tenure in ("owner_with_mortgage", "owner_free_and_clear"):
            place = {"D1": 1.05, "D2": .92, "D3": 1.22, "D4": .85, "D5": .66, "D6": .74}[H.district]        # as the districts' owner costs run (estimate)
            if H.mobile_home:
                v = 62000 * math.exp(.45 * draw[2])
            else:
                v = _cell(W["house_value_if_owner"][i], mix[i], g, gap) * grow * place * math.exp(.48 * draw[2])
            own = _cell(W["home_equity_if_owner"][i], mix[i], g, gap) / _cell(W["house_value_if_owner"][i], mix[i], g, gap)
            e = 1.0 if H.tenure == "owner_free_and_clear" else min(.95, max(.03, own - .22 + min(.25, max(-.25, (H.head.age - 50) / 100.0)) + .17 * draw[3]))
            H.assets["home_value"], H.assets["home_equity"] = int(round(v, -3)), int(round(v * e, -3))
        if sim.cfg.get("MONEY_FITS"):
            if not H.nest["retirement"]:
                for p in H.members:
                    p.k401 = 0.0
            continue
        a = H.head.age
        ready = .35 if a < 30 else .8 if a < 45 else 1.1 if a < 75 else .9
        if draw[0] < min(.97, _cell(W["has_retirement"][i], mix[i], g, gap) * ready ** .3):
            m = _cell(W["retirement_if_any"][i], mix[i], g, gap) * grow * ready
            H.assets["retirement"] = int(round(m * math.exp(1.25 * draw[4]), -2))
        else:
            for p in H.members:
                p.k401 = 0.0                       # no account to pay into


# Homeowners' association dues by when the neighbourhood was built: AHS 2023, share of owner homes in an association,
# 7% before 1965, 24% from the growth years to 1990, 44% after.
GROWTH_YEARS = {"Bellwether", "Cobblers Green", "Whippletree", "Windlass"}


def associations(sim, HH, neighbourhood):
    rng = C.side_rng(sim.cfg["RANDOM_SEED"], "v3_hoa")
    for H in HH:
        u, dues = rng.random(), rng.choice([35, 45, 60, 85, 110, 140])
        condo = rng.choice([220, 310, 380, 460])
        H.hoa = 0.0
        if H.gq or H.tenure == "renter" or H.mobile_home:
            continue
        hood = neighbourhood.get(H.hid)
        share = .24 if hood in GROWTH_YEARS else .44 if H.district == "D3" else .07
        if u < share:
            H.hoa = condo if H.district == "D1" else dues
