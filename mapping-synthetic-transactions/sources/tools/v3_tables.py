#!/usr/bin/env python3
"""The measured tables simulator v3 draws its people from (reference/medianville-simulator-v3.md).

    python3 sources/tools/v3_tables.py --acs DIR --scf SCFP2025.csv --fdic hh2023_analys.csv [--out sim/medianville_sim/v3_tables.json]

Needs numpy and pandas (the simulator itself doesn't). Reads public-use microdata that isn't in git (sources/manifest.csv):
  --acs   ACS 2024 1-year PUMS: psam_husa/b.csv, psam_pusa/b.csv and the data dictionary (dict.csv), Census Bureau
  --scf   Survey of Consumer Finances 2025, summary extract, Federal Reserve Board
  --scf-full  the same survey's full public file (Stata)
  --fdic  FDIC National Survey of Unbanked and Underbanked Households 2023, household file

Only shares, medians and fitted coefficients leave this script: every cell stands on at least MIN_N survey records, and no
household or person from a survey is copied into Medianville (sources/README.md, "Real and synthetic stay apart").
"""
import argparse
import csv
import difflib
import json
import os

import numpy as np
import pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MIN_N = 30
RACES = ["white_non_hispanic", "hispanic", "black_non_hispanic", "asian_non_hispanic", "american_indian_alaska_native", "multiracial_or_other"]
HU = ["SERIALNO", "NP", "TYPEHUGQ", "TEN", "HINCP", "ADJINC", "WGTP"]
PU = ["SERIALNO", "SPORDER", "PWGTP", "AGEP", "SEX", "RAC1P", "HISP", "RELSHIPP", "SCHL", "NATIVITY", "YOEP", "ENG", "LANX", "DIS", "ESR", "COW",
      "SCH", "WAGP", "SEMP", "WKHP", "WKWN", "OCCP", "INDP", "MIL"]
KID_AGES = ((0, 4), (5, 11), (12, 17))
AGE5 = (18, 25, 35, 45, 55, 65, 75, 200)            # adult age bands: from, up to the next
HEAD_AGE = (15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 96)


def share(w):
    s = float(sum(w))
    return [round(float(x) / s, 5) for x in w] if s else [0.0] * len(w)


def wmedian(v, w, q=.5):
    v, w = np.asarray(v, float), np.asarray(w, float)
    o = np.argsort(v)
    c = w[o].cumsum()
    return float(v[o][min(len(v) - 1, np.searchsorted(c, q * c[-1]))])


def logit(X, y, w, ridge=1e-3, steps=30):
    """Weighted logistic regression by Newton's method."""
    w = w / w.mean()
    b = np.zeros(X.shape[1])
    for _ in range(steps):
        p = 1 / (1 + np.exp(-X @ b))
        g = X.T @ (w * (y - p)) - ridge * b
        h = (X * (w * p * (1 - p))[:, None]).T @ X + ridge * np.eye(len(b))
        d = np.linalg.solve(h, g)
        b += d
        if abs(d).max() < 1e-7:
            break
    return b


def load(acs):
    cache = os.path.join(acs, "v3_cache.pkl")
    if os.path.exists(cache):
        return pd.read_pickle(cache)
    H = pd.concat([pd.read_csv(os.path.join(acs, "psam_hus%s.csv" % x), usecols=HU, dtype={"SERIALNO": str}) for x in "ab"])
    P = pd.concat([pd.read_csv(os.path.join(acs, "psam_pus%s.csv" % x), usecols=PU, dtype={"SERIALNO": str}) for x in "ab"])
    P["race"] = np.select([P.HISP > 1, P.RAC1P == 1, P.RAC1P == 2, P.RAC1P == 6, P.RAC1P.isin([3, 4, 5])], [1, 0, 2, 3, 4], 5)
    s = P.SCHL.fillna(0)
    P["edu"] = np.select([s <= 15, s <= 17, s <= 19, s == 20, s == 21], [0, 1, 2, 3, 4], 5)
    D = P.merge(H[["SERIALNO", "TYPEHUGQ", "TEN", "HINCP", "ADJINC", "WGTP", "NP"]], on="SERIALNO")
    D = D[D.TYPEHUGQ == 1]
    pd.to_pickle(D, cache)
    return D


# ------------------------------------------------------------------ households
def households(D):
    """Who lives together: (partner, own children under 18, grown children, grandchildren, parents, child-in-law, siblings and
    other relatives, other people), by the head's race and age."""
    r, a = D.RELSHIPP.values, D.AGEP.values
    kid = np.isin(r, (25, 26, 27, 35))
    flags = pd.DataFrame(dict(
        SERIALNO=D.SERIALNO.values, sp=np.isin(r, (21, 23)), up=np.isin(r, (22, 24)), k=kid & (a < 18), ak=kid & (a >= 18), g=(r == 30), pa=np.isin(r, (29, 31)),
        cl=(r == 32), sib=(r == 28), oth=(r == 33), non=np.isin(r, (34, 36))))
    n = flags.groupby("SERIALNO", sort=False).sum()
    head = D[r == 20].set_index("SERIALNO")
    hh = n.join(head[["race", "AGEP", "SEX", "WGTP", "NATIVITY", "TEN", "HINCP", "ADJINC", "NP"]], how="inner")

    def kind(x):
        fam = x.k + x.g > 0
        return np.select([
            x.NP == 1, (x.g > 0) & ((x.ak > 0) | (x.cl > 0)) | (x.pa > 0) & (x.k > 0), (x.sp > 0) & (x.k > 0), (x.up > 0) & (x.k > 0), x.k > 0,
            x.ak > 0, (x.g > 0) | (x.sib + x.oth + x.pa > 0) & (x.sp == 0), x.sp > 0],
            ["alone", "multigen", "married_kids", "cohab_kids", "single_parent", "adult_child", "other_family", "married_nokids"], "roommates") if fam is not None else None
    hh["type"] = kind(hh)
    cap = dict(sp=1, up=1, k=6, ak=4, g=4, pa=2, cl=1, sib=2, oth=3, non=4)
    for c, m in cap.items():
        hh[c] = np.minimum(hh[c], m).astype(int)
    hh["ab"] = np.searchsorted(HEAD_AGE, hh.AGEP.values, side="right") - 1
    out = {"head_age_from": list(HEAD_AGE[:-1]), "fields": list(cap), "types": {}, "race": share(hh.groupby("race").WGTP.sum().reindex(range(6)).values)}
    pats = hh[list(cap)].apply(tuple, axis=1)
    hh["pat"] = pats
    for t, x in hh.groupby("type"):
        T = {"by_race": [], "female": round(float(np.average(x.SEX == 2, weights=x.WGTP)), 4)}
        for g in range(6):
            y = x[x.race == g]
            tot = hh[hh.race == g].WGTP.sum()
            ages = y.groupby("ab").WGTP.sum().reindex(range(len(HEAD_AGE) - 1)).fillna(0).values
            c = y.groupby("pat").WGTP.agg(["sum", "size"])
            c = c[c["size"] >= MIN_N].sort_values("sum", ascending=False)
            if len(y) < 1500 or c.empty:              # too few to show the larger families: everyone's patterns
                c = x.groupby("pat").WGTP.agg(["sum", "size"])
                c = c[c["size"] >= MIN_N].sort_values("sum", ascending=False)
            T["by_race"].append(dict(share=round(float(y.WGTP.sum() / tot), 5), ages=share(ages), patterns=[[list(map(int, p)), s] for p, s in zip(c.index, share(c["sum"].values))],
                                     female=round(float(np.average(y.SEX == 2, weights=y.WGTP)), 4)))
        out["types"][t] = T
    out["real_mean_size"] = round(float(np.average(hh.NP, weights=hh.WGTP)), 3)
    # ages inside the family: parent minus child
    heads = head[["AGEP"]].rename(columns={"AGEP": "ha"})
    gaps = {}
    for name, sel in (("own_child", kid & (a < 18)), ("adult_child", kid & (a >= 18)), ("grandchild", r == 30), ("parent", np.isin(r, (29, 31))), ("partner", np.isin(r, (21, 22, 23, 24))),
                      ("sibling", r == 28), ("other", r == 33), ("nonrelative", np.isin(r, (34, 36)))):
        y = D[sel][["SERIALNO", "AGEP", "PWGTP"]].join(heads, on="SERIALNO")
        d = (y.ha - y.AGEP).values
        gaps[name] = [int(wmedian(d, y.PWGTP, q)) for q in np.arange(.025, 1, .05)]
    out["age_gap_quantiles"] = gaps
    # children's ages by the head's age, so young parents have young children
    y = D[kid & (a < 18)][["SERIALNO", "AGEP", "PWGTP"]].join(heads, on="SERIALNO")
    y["hb"] = np.searchsorted(HEAD_AGE, y.ha.values, side="right") - 1
    out["child_age_by_head_age"] = [share(np.bincount(z.AGEP, weights=z.PWGTP, minlength=18)) if len(z) >= MIN_N * 18 else None for z in (y[y.hb == b] for b in range(len(HEAD_AGE) - 1))]
    return out, hh


# ------------------------------------------------------------------ people
def people(D):
    A = D[D.AGEP >= 18]
    out = {"age_from": list(AGE5[:-1])}
    ab = np.searchsorted(AGE5, A.AGEP.values, side="right") - 1
    sx = (A.SEX.values == 2).astype(int)
    w = A.PWGTP.values
    out["edu"] = [[[share(np.bincount(A.edu.values[m], weights=w[m], minlength=6)) for m in ((A.race.values == g) & (sx == s) & (ab == b) for b in range(7))] for s in (0, 1)] for g in range(6)]
    dis_from = (0, 5, 18, 35, 65, 75, 200)
    db = np.searchsorted(dis_from, D.AGEP.values, side="right") - 1
    out["dis_from"] = list(dis_from[:-1])
    out["disability"] = [[round(float(np.average(D.DIS.values[m] == 1, weights=D.PWGTP.values[m])), 4) for m in ((D.race.values == g) & (db == b) for b in range(6))] for g in range(6)]
    out["veteran"] = [[[round(float(np.average(A.MIL.values[m] == 2, weights=w[m])), 4) for m in ((A.race.values == g) & (sx == s) & (ab == b) for b in range(7))] for s in (0, 1)] for g in range(6)]
    # language and nativity, by the head
    h = D[D.RELSHIPP == 20]
    L = []
    for g in range(6):
        x = h[h.race == g]
        row = {"foreign_born": round(float(np.average(x.NATIVITY == 2, weights=x.PWGTP)), 4)}
        for nat, key in ((1, "native"), (2, "foreign")):
            y = x[x.NATIVITY == nat]
            z = y[y.LANX == 1]
            row[key] = dict(other_language=round(float(np.average(y.LANX == 1, weights=y.PWGTP)), 4), limited=round(float(np.average(z.ENG >= 3, weights=z.PWGTP)), 4) if len(z) >= MIN_N else 0.0)
        y = x[x.NATIVITY == 2]
        row["arrived_5_years"] = round(float(np.average(y.YOEP >= 2019, weights=y.PWGTP)), 4)
        L.append(row)
    out["language"] = L
    return out


WORK_AGE = (16, 18, 20, 25, 35, 45, 55, 60, 65, 70, 75, 80, 200)


def work_x(age, female, edu, race, dis, young_kid, married):
    """The columns of the work equations; population.py builds the same row."""
    n = len(age)
    X = np.zeros((n, 38))
    X[np.arange(n), np.searchsorted(WORK_AGE, age, side="right") - 1] = 1                 # 0-11 age band
    X[:, 12] = female
    for e in range(1, 6):
        X[:, 12 + e] = edu == e                                                          # 13-17
    for g in range(1, 6):
        X[:, 17 + g] = race == g                                                         # 18-22
        X[:, 22 + g] = (race == g) & (female == 1)                                       # 23-27
    X[:, 28] = dis
    X[:, 29] = dis * (age >= 65)
    X[:, 30] = young_kid * female
    X[:, 31] = young_kid * (1 - female)
    X[:, 32] = married * female
    X[:, 33] = married * (1 - female)
    X[:, 34] = (age >= 65) * female
    X[:, 35] = (age < 25) * (edu >= 2)
    X[:, 36] = (age < 25) * female
    X[:, 37] = young_kid * female * (edu >= 4)
    return X


def work(D):
    kids = D[(D.AGEP < 6) & np.isin(D.RELSHIPP, (25, 26, 27, 30))].groupby("SERIALNO").size()
    A = D[D.AGEP >= 16]
    A = A.sample(min(len(A), 900000), random_state=1)
    yk = A.SERIALNO.isin(kids.index).values & np.isin(A.RELSHIPP.values, (20, 21, 22, 23, 24, 25, 32))
    mar = np.isin(A.RELSHIPP.values, (21, 23)) | (A.RELSHIPP.values == 20) & A.SERIALNO.isin(D[np.isin(D.RELSHIPP, (21, 23))].SERIALNO).values
    X = work_x(A.AGEP.values, (A.SEX.values == 2).astype(float), np.where(A.AGEP.values < 18, 0, A.edu.values), A.race.values, (A.DIS.values == 1).astype(float), yk.astype(float), mar.astype(float))
    w = A.PWGTP.values.astype(float)
    emp = np.isin(A.ESR.values, (1, 2, 4, 5))
    out = {"age_from": list(WORK_AGE[:-1]), "employed": [round(float(x), 4) for x in logit(X, emp.astype(float), w)]}
    pt = (A.WKHP.values < 35)
    out["part_time"] = [round(float(x), 4) for x in logit(X[emp], pt[emp].astype(float), w[emp])]
    ne = ~emp & (A.AGEP.values < 75)
    out["unemployed_if_not_working"] = [round(float(x), 4) for x in logit(X[ne], (A.ESR.values[ne] == 3).astype(float), w[ne])]
    out["employed_share_of_residents"] = round(float(D.PWGTP[np.isin(D.ESR, (1, 2, 4, 5))].sum() / D.PWGTP.sum()), 4)
    return out


# ------------------------------------------------------------------ jobs and pay
def sector(D, names):
    """Medianville's 21 sectors from the worker's industry and class of worker."""
    pre = {c: n.split("-")[0] for c, n in names["INDP"].items()}
    ind = D.INDP.fillna(0).astype(int).values
    p = np.array([pre.get(i, "") for i in ind])
    s = np.select([p == "AGR", p == "EXT", p == "UTL", p == "CON", p == "MFG", p == "WHL", p == "RET", p == "TRN", p == "INF",
                   (p == "FIN") & (ind >= 7070), p == "FIN", (p == "PRF") & (ind == 7570), (p == "PRF") & (ind >= 7580), p == "PRF", p == "EDU",
                   (p == "MED") | (p == "SCA"), (p == "ENT") & (ind >= 8660), p == "ENT", p == "SRV", p == "ADM", p == "MIL"],
                  ["ag", "util", "util", "constr", "mfg", "whole", "retail", "trans", "info", "re", "fin", "mgmt", "admin", "prof", "pedu", "health", "food", "arts", "other", "gov", "fed"], "")
    cow = D.COW.fillna(0).values
    s = np.where(np.isin(cow, (3, 4)), "gov", s)
    s = np.where((cow == 5) & (s != ""), "fed", s)
    return np.where(np.isin(cow, (6, 7)) & (s != "ag"), "self", s)


def jobs(D, names):
    """For each Census occupation: how many workers, in which sectors, and who holds it."""
    W = D[np.isin(D.ESR, (1, 2, 4, 5)) & (D.OCCP > 0)].copy()
    W["sec"] = sector(W, names)
    W = W[W.sec != ""]
    out = {}
    tot = W.PWGTP.sum()
    for o, x in W.groupby(W.OCCP.astype(int)):
        if len(x) < MIN_N * 3:
            continue
        w = x.PWGTP.values
        sec = x.groupby("sec").PWGTP.agg(["sum", "size"])
        sec = sec[(sec["size"] >= MIN_N) | (sec["sum"] == sec["sum"].max())]["sum"]
        ab = np.searchsorted((16, 18, 25, 35, 55, 65), x.AGEP.values, side="right") - 1
        out[str(o)] = dict(name=names["OCCP"].get(o, ""), share=round(float(w.sum() / tot), 7), female=round(float(np.average(x.SEX == 2, weights=w)), 4),
                           sectors={k: round(float(v / sec.sum()), 4) for k, v in sec.items()}, edu=share(np.bincount(x.edu, weights=w, minlength=6)),
                           race=share(np.bincount(x.race, weights=w, minlength=6)), age=share(np.bincount(ab, weights=w, minlength=6)), part_time=round(float(np.average(x.WKHP < 35, weights=w)), 4))
    # everyone who works, the same shares: a person's fit for a job is the job's share over this one
    w = W.PWGTP.values
    ab = np.searchsorted((16, 18, 25, 35, 55, 65), W.AGEP.values, side="right") - 1
    base = dict(female=round(float(np.average(W.SEX == 2, weights=w)), 4), edu=share(np.bincount(W.edu, weights=w, minlength=6)), race=share(np.bincount(W.race, weights=w, minlength=6)),
                age=share(np.bincount(ab, weights=w, minlength=6)), part_time=round(float(np.average(W.WKHP < 35, weights=w)), 4))
    return dict(base=base, occupations=out, sectors={k: round(float(v / tot), 4) for k, v in W.groupby("sec").PWGTP.sum().items()}), W


def pay(W):
    """What the same work pays: log yearly wage of full-time, year-round employees on occupation, sector, schooling, age and hours, with a
    term for each group. The group terms are the gap left between people in the same job with the same schooling, age and hours."""
    F = W[(W.WKHP >= 35) & (W.WKWN >= 50) & (W.WAGP >= 12000) & W.COW.isin([1, 2, 3, 4, 5])].copy()
    y = np.log(F.WAGP.values.astype(float))
    w = F.PWGTP.values.astype(float)
    fem = (F.SEX.values == 2).astype(float)
    cols, names = [], []
    for g in range(6):
        for s, nm in ((0, "men"), (1, "women")):
            if (g, s) != (0, 0):
                cols.append((F.race.values == g) * (fem == s))
                names.append((g, s))
    for e in range(1, 6):
        cols.append(F.edu.values == e)
    a = (F.AGEP.values - 42) / 10.0
    cols += [a, a * a, a ** 3, np.log(F.WKHP.values / 40.0)]
    X = np.array(cols, float).T
    # occupation x sector fixed effects by demeaning
    key = pd.factorize(F.OCCP.astype(int).astype(str) + F.sec)[0]
    sw = np.bincount(key, weights=w)

    def dm(v):
        return v - (np.bincount(key, weights=w * v) / sw)[key]
    Xd, yd = np.column_stack([dm(X[:, j]) for j in range(X.shape[1])]), dm(y)
    b = np.linalg.solve((Xd * w[:, None]).T @ Xd, (Xd * w[:, None]).T @ yd)
    res = yd - Xd @ b
    raw = {}
    for g in range(6):
        for s in (0, 1):
            m = (F.race.values == g) & (fem == s)
            raw["%d%d" % (g, s)] = round(wmedian(F.WAGP.values[m], w[m]))
    k = len(names)
    return dict(gap=[[1.0 if (g, s) == (0, 0) else round(float(np.exp(b[names.index((g, s))])), 4) for s in (0, 1)] for g in range(6)],
                edu=[0.0] + [round(float(x), 4) for x in b[k:k + 5]], age=[round(float(x), 5) for x in b[k + 5:k + 8]], resid_sd=round(float(np.sqrt(np.average(res ** 2, weights=w))), 4),
                raw_median=raw, n=int(len(F)))


# ------------------------------------------------------------------ homes, money, banking
def owning(hh):
    """Owning a home, by age, income, household type and race (logit): the race terms are what income, age and family don't explain."""
    x = hh[hh.HINCP.notna() & (hh.HINCP > 0) & hh.TEN.notna()]
    inc = np.log(np.maximum(x.HINCP.values * x.ADJINC.values / 1e6, 4000) / 60000.0)
    types = ["alone", "married_kids", "married_nokids", "single_parent", "cohab_kids", "roommates", "multigen", "adult_child", "other_family"]
    a = (np.minimum(x.AGEP.values, 78) - 18) / 10.0
    X = np.column_stack([np.ones(len(x)), a, a * a, inc] + [x.type.values == t for t in types[1:]] + [x.race.values == g for g in range(1, 6)]).astype(float)
    b = logit(X, (x.TEN.values <= 2).astype(float), x.WGTP.values.astype(float))
    m = x.TEN <= 2
    return dict(types=types, coef=[round(float(v), 4) for v in b],
                owner_share=[round(float(np.average(hh.TEN[hh.race == g] <= 2, weights=hh.WGTP[hh.race == g])), 4) for g in range(6)],
                mortgage_share=round(float(np.average(x.TEN[m] == 1, weights=x.WGTP[m])), 4),
                median_income=[round(wmedian((hh.HINCP * hh.ADJINC / 1e6)[hh.race == g].fillna(0), hh.WGTP[hh.race == g])) for g in range(6)])


def wealth(path):
    """SCF 2025 by the household's income group and race: liquid money, home equity, retirement accounts and net worth, as a ratio to the
    same income group's median, and turned down or afraid to apply for credit."""
    S = pd.read_csv(path).copy()
    q = [wmedian(S.INCOME, S.WGT, p) for p in (.2, .4, .6, .8)]
    S["ig"] = np.searchsorted(q, S.INCOME.values, side="right")
    # RACECL5: 1 White, 2 Black, 3 Hispanic, 4 Asian, 5 other or more than one; Medianville's order is white, hispanic, black, asian, native, multiracial
    S["g"] = S.RACECL5.map({1: 0, 2: 2, 3: 1, 4: 3, 5: 5})
    out = {"n": {}, "liquid": [], "networth_median": [], "home_equity_if_owner": [], "house_value_if_owner": [], "retirement_if_any": [], "has_retirement": [], "turned_down": [], "liquid_ratio": []}
    for g in (0, 1, 2, 3, 5):
        out["n"][str(g)] = int((S.g == g).sum() / 5)
    for ig in range(5):
        x = S[S.ig == ig]
        rows = {k: [] for k in out if k != "n"}
        for g in range(6):
            y = x[x.g == (5 if g == 4 else g)]           # the SCF puts American Indian families in "other or more than one"
            ok = len(y) / 5 >= MIN_N
            y = y if ok else x
            o, rr = y[y.HHOUSES == 1], y[y.RETQLIQ > 0]
            rows["liquid"].append(round(wmedian(y.LIQ, y.WGT)))
            rows["liquid_ratio"].append(round(wmedian(y.LIQ, y.WGT) / max(1, wmedian(x.LIQ, x.WGT)), 3))
            rows["networth_median"].append(round(wmedian(y.NETWORTH, y.WGT)))
            rows["home_equity_if_owner"].append(round(wmedian(o.HOMEEQ, o.WGT)))
            rows["house_value_if_owner"].append(round(wmedian(o.HOUSES, o.WGT)))
            rows["retirement_if_any"].append(round(wmedian(rr.RETQLIQ, rr.WGT)))
            rows["has_retirement"].append(round(float(np.average(y.RETQLIQ > 0, weights=y.WGT)), 3))
            rows["turned_down"].append(round(float(np.average(y.TURNFEAR, weights=y.WGT)), 3))
        for k, v in rows.items():
            out[k].append(v)
    out["income_cuts"] = [round(v) for v in q]
    out["all_networth"] = [round(wmedian(S.NETWORTH[S.g == (5 if g == 4 else g)], S.WGT[S.g == (5 if g == 4 else g)])) for g in range(6)]
    # accounts that can grow, inside each income group, where the spread sits: log sd of liquid money
    m = S.LIQ > 0
    out["liquid_log_sd"] = [round(float(np.sqrt(np.cov(np.log(S.LIQ[m & (S.ig == i)]), aweights=S.WGT[m & (S.ig == i)]))), 3) for i in range(5)]
    return out


def credit(path, full):
    """Holding a credit card, by income group and race (SCF 2025), and what mortgages and car loans cost by race once income and age are
    counted. The loan gaps come with standard errors: none is clear of zero, so the simulator charges everyone the same rates."""
    m = pd.read_stata(full, columns=["y1", "x7973", "x816", "x2219"]).merge(pd.read_csv(path, usecols=["Y1", "WGT", "RACECL5", "INCOME", "AGE"]), left_on="y1", right_on="Y1")
    q = [wmedian(m.INCOME, m.WGT, p) for p in (.2, .4, .6, .8)]
    ig, g = np.searchsorted(q, m.INCOME.values, side="right"), m.RACECL5.map({1: 0, 2: 2, 3: 1, 4: 3, 5: 5}).values
    card = (m.x7973.values == 1).astype(float)
    out = {"has_card": [[round(float(np.average(card[(ig == i) & (g == (5 if k == 4 else k))], weights=m.WGT.values[(ig == i) & (g == (5 if k == 4 else k))])), 3) for k in range(6)] for i in range(5)], "rate_gap_points": {}}
    for col, nm in (("x816", "mortgage"), ("x2219", "car_loan")):
        x = m[(m[col] > 0) & (m[col] < 4000) & (m.INCOME > 0)]
        y, w = x[col].values / 100.0, x.WGT.values
        X = np.column_stack([np.ones(len(x)), np.log(x.INCOME.clip(lower=5000)), x.AGE / 10] + [x.RACECL5 == r for r in (2, 3, 4, 5)]).astype(float)
        A = np.linalg.inv((X * w[:, None]).T @ X)
        b = A @ ((X * w[:, None]).T @ y)
        M = X * (w * (y - X @ b))[:, None]
        se = np.sqrt(np.diag(A @ (M.T @ M) @ A) * 5)          # five implicates of each family
        out["rate_gap_points"][nm] = {r: [round(float(b[i]), 2), round(float(se[i]), 2)] for r, i in (("black", 3), ("hispanic", 4), ("asian", 5), ("other", 6))}
    return out


def banking(path):
    """Unbanked households by income band (2023 dollars) and race: a logit with both, so small groups lean on their overall gap. FDIC 2023."""
    F = pd.read_csv(path, usecols=["hhsupwgt", "hunbnk", "praceeth3", "hhincome"], low_memory=False)
    F = F[(F.hhsupwgt > 0) & F.hunbnk.isin([1, 2]) & F.hhincome.isin([1, 2, 3, 4, 5]) & F.praceeth3.isin([1, 2, 3, 4, 5, 6, 7])]
    g = F.praceeth3.map({6: 0, 2: 1, 1: 2, 3: 3, 4: 4, 5: 5, 7: 5}).values
    band, y, w = F.hhincome.values.astype(int) - 1, (F.hunbnk.values == 1).astype(float), F.hhsupwgt.values.astype(float)
    X = np.column_stack([band == i for i in range(5)] + [g == k for k in range(1, 6)]).astype(float)
    b = logit(X, y, w, ridge=.5)
    p = lambda i, k: round(float(1 / (1 + np.exp(-(b[i] + (b[4 + k] if k else 0))))), 4)
    return dict(band_top=[15000, 30000, 50000, 75000, None], rate=[[p(i, k) for k in range(6)] for i in range(5)], n=int(len(F)), all=round(float(np.average(y, weights=w)), 4),
                by_race=[round(float(np.average(y[g == k], weights=w[g == k])), 4) for k in range(6)])


def dictionary(path):
    out = {"OCCP": {}, "INDP": {}}
    with open(path, newline="", encoding="utf-8", errors="replace") as f:
        for r in csv.reader(f):
            if len(r) > 6 and r[0] == "VAL" and r[1] in out and r[4].strip().isdigit():
                out[r[1]][int(r[4])] = r[6]
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--acs", required=True)
    ap.add_argument("--scf", required=True)
    ap.add_argument("--scf-full", required=True, help="p25i6.dta, for who holds a credit card and what loans cost")
    ap.add_argument("--fdic", required=True)
    ap.add_argument("--out", default=os.path.join(ROOT, "sim", "medianville_sim", "v3_tables.json"))
    a = ap.parse_args()
    names = dictionary(os.path.join(a.acs, "dict.csv"))
    D = load(a.acs)
    T = {}
    T["households"], hh = households(D)
    T["people"] = people(D)
    T["work"] = work(D)
    T["jobs"], W = jobs(D, names)
    T["pay"] = pay(W)
    T["own"] = owning(hh)
    T["wealth"] = wealth(a.scf)
    T["credit"] = credit(a.scf, a.scf_full)
    T["banking"] = banking(a.fdic)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(T, f, separators=(",", ":"))
    print(os.path.getsize(a.out), "bytes")
    return T


if __name__ == "__main__":
    main()
