"""Household money that fits together (switch MONEY_FITS; reference/medianville-money-that-fits.md).

What it replaces, each found by the check of December 30, 2026:
  1. Investment income was drawn with no investments behind it and never reached anyone. Here a household has savings first (retirement
     accounts and other investments, SCF 2025 by income, age and race), and only what those savings pay counts as income. Money taken out
     of a retirement account, and dividends and interest taken in cash, arrive as records.
  2. A mortgage payment ignored the home's value and what was owed. Here it is worked out from them: the loan's rate and age, then tax and
     insurance on the home's value.
  3. Everyone who worked was paid like the head of a household. Grown children, other relatives and roommates of the same age earn less.
  4. Too many homes had no income at all. People who aren't working now may have earned something earlier in the year, and most homes
     where nobody works have some regular help.

Every draw here is on its own random stream, so the people, their homes' members and their jobs are the same with the switch on or off.
"""
import json
import math
import os

from . import config as C

RI = {r: i for i, r in enumerate(["white_non_hispanic", "hispanic", "black_non_hispanic", "asian_non_hispanic", "american_indian_alaska_native", "multiracial_or_other"])}
PLACE = {"head": "head", "spouse": "partner", "unmarried_partner": "partner", "child": "child", "adult_child": "child", "roommate": "nonrelative"}
ACS_TO_2027 = 1.11      # 2024 dollars to 2027, the pay growth used for the city's other ACS comparisons (estimate)
SCF_TO_2027 = 1.05      # 2025 dollars to 2027, as people_v3.money
NO_INCOME = .0142       # share of homes with no income in the past year, ACS 2024: what the number of homes with regular help is set to
_T = None


def tables():
    global _T
    if _T is None:
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "money_tables.json"), encoding="utf-8") as f:
            _T = json.load(f)
    return _T


def at(qs, vals, u):
    """The value at quantile u, straight lines between the table's quantiles and flat beyond its ends."""
    if u <= qs[0]:
        return vals[0]
    for i in range(1, len(qs)):
        if u <= qs[i]:
            return vals[i - 1] + (u - qs[i - 1]) / (qs[i] - qs[i - 1]) * (vals[i] - vals[i - 1])
    return vals[-1]


def band(cuts, x):
    """Index of the last cut at or below x."""
    return max(i for i, c in enumerate(cuts) if x >= c)


def phi(z):
    return .5 * (1 + math.erf(z / math.sqrt(2)))


# ------------------------------------------------------------------ 3. pay by a worker's place in the home
def pay_ratio(p, workers):
    """What someone in this place in the home, with this many people there working, earns full time against everyone their age (ACS 2024)."""
    if p.hh.gq:
        return 1.0
    T = tables()["acs"]["pay_by_place_in_home"]
    return T["ratio"][PLACE.get(p.rel, "relative")][workers >= 3][band(T["age_from"], max(16, p.age))]


def part_time_share(p, u):
    """A part-timer's year of work as a share of a full-time year, from the ACS by age; u is the draw that set their hours before."""
    T = tables()
    x = T["acs"]["part_time_year"]
    return min(.8, max(.10, at(T["qs"], x["q"][band(x["age_from"], max(16, p.age))], u)))


def hourly(sim, p):
    """An hour's pay. Before the switch it was the year's pay over 2,080 hours, which gave part-timers less than the minimum wage."""
    return p.fte / 2080.0 if sim.cfg.get("MONEY_FITS") and p.fte else p.wage / 2080.0


# ------------------------------------------------------------------ 1 and 4. income that isn't pay or benefits
def incomes(sim, HH):
    """Runs once pay and benefits are known and before households' incomes are added up. Sets on people `earlier` (earned earlier in the
    year) and `inv` (a month's share of what savings pay), and on households `support` (a month's regular help) and `nest`:
    retirement, investments, draw (a year's withdrawals), paid (a year's dividends and interest), lean (how well stocked, for the bank balance)."""
    T, seed = tables(), sim.cfg["RANDOM_SEED"]
    A, S, qs = T["acs"], T["scf"], T["qs"]
    gap = sim.cfg.get("V3_WEALTH_GAP", True)
    homes = [H for H in HH if not H.gq]
    for H in HH:
        H.nest = dict(retirement=0, investments=0, draw=0.0, paid=0.0, lean=0.0)
        if H.gq:                    # residents of care homes and the like keep what they had, now with the savings that would pay it
            H.nest["investments"] = int(round(sum(12 * p.inv for p in H.members) / .05, -2))
            continue
        rng = C.side_rng(seed, "earned_earlier", H.hid)
        for p in H.members:
            p.inv = 0.0
            u, v = rng.random(), rng.random()
            if 18 <= p.age < 62 and not p.wage and not p.ssi:
                e = A["earned_earlier"]["unemployed" if p.emp == "unemployed" else "not_in_labor_force"]
                if u < e["share"]:
                    p.earlier = round(at(qs, e["q"], v) * ACS_TO_2027, 0)
    base = {H.hid: sum(p.wage + p.earlier + 12 * (p.ss + p.ssi + p.pension + p.ui + p.va) for p in H.members) for H in homes}
    fifth = {H.hid: min(4, int(5 * i / len(homes))) for i, H in enumerate(sorted(homes, key=lambda H: (base[H.hid], H.hid)))}
    rho = S["corr"]
    for H in homes:
        H.nest["fifth"] = fifth[H.hid]
        rng = C.side_rng(seed, "nest_egg", H.hid)
        u = [rng.random() for _ in range(7)]
        z1, z2, z3 = (rng.gauss(0, 1) for _ in range(3))
        z2 = rho["retirement_investments"] * z1 + math.sqrt(1 - rho["retirement_investments"] ** 2) * z2
        couple = [p for p in H.members if p.rel in ("head", "spouse", "unmarried_partner")]
        if any(p.ssi for p in couple):          # SSI ends above $2,000 in savings ($3,000 for a couple)
            H.nest["lean"] = -1.0
            continue
        i, a, g = fifth[H.hid], band(S["age_from"], couple[0].age), RI[H.race]

        def draw(k, u, z, extra=0.0):
            t = S[k]
            x = t["has"][i][a] + (t["has_race"][g] if gap else t["has_race_mean"]) + extra
            if u >= 1 / (1 + math.exp(-x)):
                return 0
            return int(round(min(2.5e7, math.exp(t["log_amount"][i][a] + (t["amount_race"][g] if gap else t["amount_race_mean"]) + t["sd"] * max(-2.6, min(2.6, z))) * SCF_TO_2027), -2))
        r = H.nest["retirement"] = draw("retirement", u[0], z1)
        pr = 1 / (1 + math.exp(-(S["retirement"]["has"][i][a] + S["retirement"]["has_race_mean"])))
        o = S["investments"]["if_retirement"]        # families with a retirement account hold other investments more often; the cell's own share is kept
        v = H.nest["investments"] = draw("investments", u[1], z2, o * ((r > 0) - pr))
        H.nest["lean"] = max(-2.0, min(2.0, .5 * z1 * (r > 0) + .5 * z2 * (v > 0) + .5 * (r > 0) + .5 * (v > 0) - .5))
        old = max(couple, key=lambda p: (p.age, p.pid))
        w = S["withdrawals"][band([x["age_from"] for x in S["withdrawals"]], old.age)]
        if r and u[2] < w["share"]:
            H.nest["draw"] = round(r * at(qs, w["q"], u[3]), 0)
        if v and u[4] < S["yield"]["share_paid"]:
            H.nest["paid"] = round(v * at(qs, S["yield"]["q"], u[5]), 0)
        old.inv = (H.nest["draw"] + H.nest["paid"]) / 12.0
    # homes where nobody works and nothing comes in: regular help from family and the like, until the share left with none is the ACS's
    none = [H for H in homes if base[H.hid] + H.nest["draw"] + H.nest["paid"] + 12 * H.cs <= 0]
    young = [H for H in none if H.members[0].age < 62]
    rng = C.side_rng(seed, "regular_help")
    keep = max(0, int(round(NO_INCOME * len(homes))) - (len(none) - len(young)))
    rng.shuffle(young)
    for H in young[keep:]:
        H.support = round(at(qs, A["other_income_no_worker"], rng.random()) * ACS_TO_2027 / 12.0, 2)


# ------------------------------------------------------------------ 2. what owning costs
def owner_costs(sim, HH):
    """After people_v3.money has set home values and equity. The payment is what the loan would cost: the balance, the rate for the year it
    was taken (SCF 2025) and the years left, plus tax and insurance as a share of the home's value (ACS 2024)."""
    T, seed = tables(), sim.cfg["RANDOM_SEED"]
    L, X, qs = T["scf"]["loans"], T["acs"]["tax_and_insurance"], T["qs"]
    gap = sim.cfg.get("V3_WEALTH_GAP", True)
    from .population import OWNER_COST_CAP
    for H in HH:
        if H.gq or H.tenure not in ("owner_with_mortgage", "owner_free_and_clear"):
            continue
        rng = C.side_rng(seed, "owner_cost_v4", H.hid)
        u = [rng.random() for _ in range(6)]
        kind = "mortgage" if H.mortgage else "free"
        V, owed = H.assets["home_value"], 0
        if H.mortgage:
            O = T["scf"]["owed"]
            x = O["level"][H.nest["fifth"]][band(T["scf"]["age_from"], H.head.age)] + (O["race"][RI[H.race]] if gap else O["race_mean"]) + O["sd"] * max(-2.5, min(2.5, rng.gauss(0, 1)))
            owed = int(round(V / (1 + math.exp(-x)), -3))
            H.assets["home_equity"] = V - owed
        share, floor = OWNER_COST_CAP[kind]
        cap = max(floor, share * H.income / 12.0)
        t = next(i for i, top in enumerate(X["value_top"]) if top is None or V / ACS_TO_2027 < top)
        tax = min(.05, at(qs, X["q"][kind][t], u[0])) * V / 12.0
        if H.mobile_home:
            if not H.mortgage:
                H.taxes = 0.0
                continue                          # lot rent, as before
            lot = 260 + 240 * u[1]
            r, left, tax = at(qs, L["rate"][-1], u[2]) + .02, int(4 + 16 * u[3]), .004 * V / 12.0
            cap = max(cap, lot + 120)
        else:
            lot = 0.0
            tax = min(tax, (.5 if H.mortgage else 1.0) * cap * (.75 + .25 * u[1]))        # old-age and low-income relief, or a bill no one could pay
            if H.mortgage:
                q = owed / max(1.0, V)
                b = next(i for i, top in enumerate(L["owed_top"]) if top is None or q < top)
                year = int(round(at(qs, L["year"][b], u[2])))
                r = at(qs, L["rate"][band(L["rate_year_from"], year)], u[3])
                left = max(3, (15 if u[4] < L["fifteen_year"] else 30) - (sim.cal["date"].year - year))
        if H.mortgage:
            f = (r / 12.0) / (1 - (1 + r / 12.0) ** (-12 * left))
            pay = owed * f
            room = cap * (.80 + .20 * u[5]) - tax - lot
            if pay > room:                        # more than the income could carry: they owe less, or no lender would have made the loan
                pay = max(60.0, room)
                owed = int(round(pay / f, -3))
                H.assets["home_equity"] = max(0, V - owed)
            H.housing_cost = round(pay + tax + lot, 0)
        else:
            H.housing_cost = round(max(1.0, tax), 0)
        H.taxes = tax * X["tax_part"]             # a month's share of the property tax


# ------------------------------------------------------------------ the day
def paydays(sim, H, q, push):
    """What savings pay and regular help, as the money arrives. How often is an estimate: most people who draw on a retirement account do so
    monthly, some once a year; dividends and interest are paid out each quarter to people 62 and over and stay in the account otherwise."""
    cal, X, n = sim.cal, sim.X, H.nest
    if H.gq or not cal["bank_day"] or not (n["draw"] or n["paid"] or H.support):
        return
    rng = C.side_rng(sim.cfg["RANDOM_SEED"], "savings_pay", H.hid)
    u, dom, month, t = rng.random(), rng.choice((1, 15)) if rng.random() < .4 else rng.randint(1, 28), rng.randint(1, 12), rng.randint(5, 380)
    late = rng.choice((1, 2, 15, 16, 20, 25, 28, 30))       # the day a quarter's dividends and interest are paid
    due = [cal["dom"]] + [d["dom"] for d in cal["ach_catchup"]]
    p = max((p for p in H.members if p.rel in ("head", "spouse", "unmarried_partner")), key=lambda p: (p.age, p.pid))
    W = p.wallet

    def pay(at_min, rtype, kind, who, gross, net, lens):
        def run():
            sim.credit(W, net, "bank")
            sim.emit(at_min, rtype, "income", kind, p, H, who, p, channel="automatic", method="ach" if W.bank is not None else "check", gross=gross, lens=lens,
                     ctx=dict(amt="%.2f" % gross, net="%.2f" % net))
        push(q, 6, run)
    if n["draw"]:
        times = 12 if u < .60 else 4 if u < .72 else 1
        if times == 12 or (times == 4 and cal["month"] % 3 == month % 3) or (times == 1 and cal["month"] == (12 if u < .86 else month)):
            if dom in due and n["draw"] / times >= 5:
                g = round(n["draw"] / times, 2)
                pay(t, "income", "retirement_withdrawal", X["x_broker"], g, round(g * .9, 2), ("aging",) if p.age >= 60 else ())
    if n["paid"] and p.age >= 62 and cal["month"] % 3 == 0 and late in due and n["paid"] / 4 >= 1:
        g = round(n["paid"] / 4, 2)
        pay(t + 7, "income", "investment_income", X["x_broker"], g, g, ())
    if H.support and dom in due:
        pay(t + 11, "transfer", "regular_family_support", X["x_outfam"], round(H.support, 2), round(H.support, 2), ("family_care",))
