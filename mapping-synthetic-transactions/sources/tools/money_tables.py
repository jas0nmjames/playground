#!/usr/bin/env python3
"""The measured tables behind households whose money fits together (sim/medianville_sim/money_v4.py; reference/medianville-money-that-fits.md).

    python3 sources/tools/money_tables.py --acs DIR --scf SCFP2025.csv --scf-full p25i6.dta [--out sim/medianville_sim/money_tables.json]

Needs numpy and pandas (the simulator itself doesn't). Reads public-use microdata that isn't in git (sources/manifest.csv):
  --acs       ACS 2024 1-year PUMS, the zips csv_hus.zip and csv_pus.zip, Census Bureau
  --scf       Survey of Consumer Finances 2025, summary extract, Federal Reserve Board
  --scf-full  the same survey's full public file (Stata)

As in v3_tables.py, only shares, medians, quantiles and fitted coefficients leave this script, each from at least 30 survey records.
"""
import argparse
import json
import os
import zipfile

import numpy as np
import pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
QS = (.02, .05, .1, .2, .3, .4, .5, .6, .7, .8, .9, .95, .98)
MIN_N = 30
HU = ["SERIALNO", "WGTP", "NP", "TYPEHUGQ", "ADJINC", "ADJHSG", "TEN", "VALP", "TAXAMT", "INSP", "BLD"]
PU = ["SERIALNO", "PWGTP", "AGEP", "WAGP", "SEMP", "OIP", "WKHP", "WKWN", "ESR", "RELSHIPP"]
REL = {"head": (20,), "partner": (21, 22, 23, 24), "child": (25, 26, 27), "relative": (28, 29, 30, 31, 32, 33), "nonrelative": (34, 35, 36)}
PAY_AGE = (16, 25, 35, 200)
AGE = (0, 45, 62, 75, 200)


def quant(v, w, qs=QS):
    v, w = np.asarray(v, float), np.asarray(w, float)
    assert len(v) >= MIN_N, len(v)
    o = np.argsort(v, kind="stable")
    c = (np.cumsum(w[o]) - w[o] / 2) / w.sum()
    return [float(x) for x in np.interp(qs, c, v[o])]


def sig(xs, n=4):
    return [float("%.*g" % (n, x)) for x in xs]


def read(path, cols):
    with zipfile.ZipFile(path) as z:
        return pd.concat([pd.read_csv(z.open(n), usecols=cols, dtype={"SERIALNO": str}) for n in sorted(z.namelist()) if n.endswith(".csv")], ignore_index=True)


def acs(folder):
    h = read(os.path.join(folder, "csv_hus.zip"), HU)
    h = h[(h.TYPEHUGQ == 1) & (h.NP > 0)].set_index("SERIALNO")
    p = read(os.path.join(folder, "csv_pus.zip"), PU)
    p = p[p.SERIALNO.isin(h.index)]
    adj = (p.SERIALNO.map(h.ADJINC) / 1e6).values
    p["earn"], p["oi"] = (p.WAGP.fillna(0) + p.SEMP.fillna(0)) * adj, p.OIP.fillna(0) * adj
    p["wk"] = p.ESR.isin([1, 2, 4, 5])
    out = {}
    # full-time, full-year earnings by a worker's place in the home and whether three or more people there work, over everyone the same age
    p["many"] = p.SERIALNO.map(p.groupby("SERIALNO").wk.sum()).values >= 3
    f = p[p.wk & (p.WKHP >= 35) & (p.WKWN >= 50) & (p.earn > 0)]
    allm = [quant(x.earn, x.PWGTP, [.5])[0] for x in (f[(f.AGEP >= a) & (f.AGEP < b)] for a, b in zip(PAY_AGE, PAY_AGE[1:]))]
    out["pay_by_place_in_home"] = dict(age_from=list(PAY_AGE[:-1]), ratio={k: [sig([quant(x.earn, x.PWGTP, [.5])[0] / m for x, m in (
        (f[f.RELSHIPP.isin(c) & (f.AGEP >= a) & (f.AGEP < b) & (f.many == many)], m) for a, b, m in zip(PAY_AGE, PAY_AGE[1:], allm))]) for many in (False, True)] for k, c in REL.items()})
    # part-time workers: hours worked in the year over a full-time year, so weeks without work count too
    f = p[p.wk & (p.WKHP < 35) & (p.earn > 0) & (p.WKWN > 0)]
    cut = (16, 20, 25, 55, 65, 200)
    out["part_time_year"] = dict(age_from=list(cut[:-1]), q=[sig(quant(x.WKHP * x.WKWN / 2080, x.PWGTP), 3) for x in (f[(f.AGEP >= a) & (f.AGEP < b)] for a, b in zip(cut, cut[1:]))])
    # people 18 to 61 not working now who earned something in the past 12 months
    n = p[~p.wk & p.AGEP.between(18, 61)]
    e = {}
    for k, code in (("unemployed", 3), ("not_in_labor_force", 6)):
        x = n[n.ESR == code]
        y = x[x.earn > 0]
        e[k] = dict(share=round(float(y.PWGTP.sum() / x.PWGTP.sum()), 4), q=sig(quant(y.earn, y.PWGTP), 3))
    out["earned_earlier"] = e
    # homes under 62 where nobody works: "all other income" (help from family, alimony, unemployment and veterans' payments)
    w = p.groupby("SERIALNO").agg(wk=("wk", "sum"), oi=("oi", "sum"))
    ha = p[p.RELSHIPP == 20].set_index("SERIALNO").AGEP
    x = h.join(w).join(ha.rename("ha"))
    y = x[(x.wk == 0) & (x.ha < 62) & (x.oi > 0)]
    out["other_income_no_worker"] = sig(quant(y.oi, y.WGTP), 3)
    # property tax and home insurance as a yearly share of the home's value (not mobile homes)
    y = x[(x.VALP > 0) & (x.BLD != 1) & (x.TAXAMT.notna()) & (x.INSP.notna())]
    s = (y.TAXAMT + y.INSP) * y.ADJHSG / 1e6 / y.VALP
    top = (150000, 300000, 500000, 1000000, 10 ** 9)
    t = {}
    for k, ten in (("mortgage", 1), ("free", 2)):
        t[k] = [sig(quant(s[m], y.WGTP[m]), 3) for m in ((y.TEN == ten) & (y.VALP >= lo) & (y.VALP < hi) for lo, hi in zip((0,) + top, top))]
    out["tax_and_insurance"] = dict(value_top=list(top[:-1]) + [None], q=t, tax_part=round(float((y.TAXAMT * y.WGTP).sum() / ((y.TAXAMT + y.INSP) * y.WGTP).sum()), 3))
    return out


def fit(X, y, w, logistic):
    b = np.zeros(X.shape[1])
    w = w / w.mean()
    R = np.eye(X.shape[1]) * 1e-3
    if not logistic:
        return np.linalg.solve((X * w[:, None]).T @ X + R, (X * w[:, None]).T @ y)
    for _ in range(40):
        p = 1 / (1 + np.exp(-X @ b))
        b += np.linalg.solve((X * (w * p * (1 - p))[:, None]).T @ X + R, X.T @ (w * (y - p)) - 1e-3 * b)
    return b


def scf(path, full):
    S = pd.read_csv(path)
    S = S[["Y1", "WGT", "AGE", "RACECL5", "INCOME", "INTDIVINC", "KGINC", "PENACCTWD", "RETQLIQ", "LIQ", "HOUSES", "MRTHEL", "MORT1", "PAYMORT1"] + ["CDS", "NMMF", "STOCKS", "BOND", "SAVBND", "OTHMA"]].copy()
    S["other"] = S[["CDS", "NMMF", "STOCKS", "BOND", "SAVBND", "OTHMA"]].sum(axis=1)
    S["base"] = S.INCOME - S.INTDIVINC - S.KGINC - S.PENACCTWD       # income apart from what savings pay
    w = S.WGT.values
    cuts = quant(S.base, w, (.2, .4, .6, .8))
    ig = np.searchsorted(cuts, S.base.values, side="right")
    ab = np.searchsorted(AGE[1:-1], S.AGE.values, side="right")
    g = S.RACECL5.map({1: 0, 2: 2, 3: 1, 4: 3, 5: 5}).values                 # Medianville's order; the SCF puts American Indian families in "other"
    cell = ig * 4 + ab
    X = np.column_stack([cell == i for i in range(20)] + [g == k for k in (1, 2, 3, 5)]).astype(float)
    out = {"age_from": list(AGE[:-1]), "n": int(len(S) / 5)}
    resid = {}
    for col, k in (("RETQLIQ", "retirement"), ("other", "investments")):
        has = S[col].values > 0
        b = fit(X, has.astype(float), w, True)
        c = fit(X[has], np.log(S[col].values[has]), w[has], False)
        r = np.log(S[col].values[has]) - X[has] @ c
        resid[k] = pd.Series(r, index=S.index[has])
        rac = lambda v: [0.0, round(float(v[20]), 3), round(float(v[21]), 3), round(float(v[22]), 3), round(float(v[23]), 3), round(float(v[23]), 3)]
        out[k] = dict(has=[[round(float(b[i * 4 + a]), 3) for a in range(4)] for i in range(5)], has_race=rac(b), log_amount=[[round(float(c[i * 4 + a]), 3) for a in range(4)] for i in range(5)],
                      amount_race=rac(c), sd=round(float(np.sqrt(np.average(r ** 2, weights=w[has]))), 3))
    race_share = np.array([w[g == k].sum() for k in range(6)]) / w.sum()
    for k in ("retirement", "investments"):
        for f in ("has_race", "amount_race"):
            out[k][f + "_mean"] = round(float(np.dot(race_share, out[k][f])), 3)
    has = S.LIQ.values > 0
    c = fit(X[has], np.log(S.LIQ.values[has]), w[has], False)
    resid["liquid"] = pd.Series(np.log(S.LIQ.values[has]) - X[has] @ c, index=S.index[has])

    def corr(a, b):
        j = pd.concat([resid[a], resid[b]], axis=1, join="inner").dropna()
        m = np.cov(j.values.T, aweights=S.WGT[j.index])
        return round(float(m[0, 1] / np.sqrt(m[0, 0] * m[1, 1])), 3)
    out["corr"] = {"retirement_investments": corr("retirement", "investments"), "retirement_liquid": corr("retirement", "liquid"), "investments_liquid": corr("investments", "liquid")}
    # do the same families have both? odds of other investments with a retirement account over without, inside the cells
    Xb = np.column_stack([X, S.RETQLIQ.values > 0]).astype(float)
    out["investments"]["if_retirement"] = round(float(fit(Xb, (S.other.values > 0).astype(float), w, True)[-1]), 3)
    t = S[S.other > 0]
    y = t[t.INTDIVINC > 0]
    out["yield"] = dict(share_paid=round(float(np.average(t.INTDIVINC > 0, weights=t.WGT)), 3), q=sig(np.minimum(quant(y.INTDIVINC / (y.other + y.LIQ), y.WGT), .12), 3))
    r = S[S.RETQLIQ > 0]
    out["withdrawals"] = []
    for lo, hi in ((0, 60), (60, 65), (65, 73), (73, 200)):
        x = r[(r.AGE >= lo) & (r.AGE < hi)]
        z = x[x.PENACCTWD > 0]
        out["withdrawals"].append(dict(age_from=lo, share=round(float(np.average(x.PENACCTWD > 0, weights=x.WGT)), 3), n=int(len(z) / 5),
                                       q=sig(np.minimum(quant(z.PENACCTWD / z.RETQLIQ, z.WGT), 1.0), 3)))
    # first mortgages: when the loan was taken, its rate, and how much of the home's value is owed
    F = pd.read_stata(full, columns=["y1", "x802", "x806", "x816"])
    m = S.merge(F, left_on="Y1", right_on="y1")
    m = m[(m.MORT1 > 0) & (m.HOUSES > 0) & (m.x802 > 1980) & (m.x816 > 0)].copy()
    m["owed"], m["rate"] = m.MRTHEL / m.HOUSES, m.x816 / 10000.0
    # the share of the home's value still owed, on a logit scale, by income fifth, age and race
    o = S[(S.MRTHEL > 0) & (S.HOUSES > 0)]
    v = np.log(np.clip(o.MRTHEL / o.HOUSES, .02, .97) / (1 - np.clip(o.MRTHEL / o.HOUSES, .02, .97)))
    Xo = X[o.index]
    c = fit(Xo, v.values, o.WGT.values, False)
    out["owed"] = dict(level=[[round(float(c[i * 4 + a]), 3) for a in range(4)] for i in range(5)], race=[0.0] + [round(float(c[k]), 3) for k in (20, 21, 22, 23, 23)],
                       sd=round(float(np.sqrt(np.average((v.values - Xo @ c) ** 2, weights=o.WGT))), 3))
    out["owed"]["race_mean"] = round(float(np.dot(race_share, out["owed"]["race"])), 3)
    era = (0, 2012, 2017, 2020, 2022, 2023, 2100)
    out["loans"] = dict(owed_top=[.25, .5, .75, None], year=[sig(quant(x.x802, x.WGT), 6) for x in (m[(m.owed >= a) & (m.owed < b)] for a, b in ((0, .25), (.25, .5), (.5, .75), (.75, 9)))],
                        rate_year_from=list(era[:-1]), rate=[sig(quant(x.rate, x.WGT), 3) for x in (m[(m.x802 >= a) & (m.x802 < b)] for a, b in zip(era, era[1:]))],
                        fifteen_year=round(float(np.average(m.x806[m.x806 > 0] <= 15, weights=m.WGT[m.x806 > 0])), 3))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--acs", required=True)
    ap.add_argument("--scf", required=True)
    ap.add_argument("--scf-full", required=True)
    ap.add_argument("--out", default=os.path.join(ROOT, "sim", "medianville_sim", "money_tables.json"))
    a = ap.parse_args()
    T = dict(qs=list(QS), acs=acs(a.acs), scf=scf(a.scf, a.scf_full))
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(T, f, separators=(",", ":"))
    print(json.dumps(T, indent=None))


if __name__ == "__main__":
    main()
