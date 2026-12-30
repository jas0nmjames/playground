"""When trust breaks, and who repairs it (design and targets: reference/medianville-trust-design.md; decision 5.17).

Card fraud, scam losses, household theft, pay that comes up short, and what people and institutions do about them.
Switch: config TRUST, on since the rebuild of Dec 24, 2026 (decision 5.19).

Every draw comes from streams of its own (config.side_rng with a "trust" key) and the stage runs after the help jobs, so
no other record's figures change. Three kinds of existing record change on purpose, in words, tags or links only:
card disputes (the scam_attempt tag follows the reason; day_c draws it on a coin flip), scam losses (the story matches the
payment method; day_c draws them apart), and a few neighbor_help records (their reason becomes the loss they answer).

Each day stands alone: the people who hear an answer today are not the people whose loss happened today. On every record,
amount_gross is what was lost or missing, and amount_paid_by_third_party is what came back.

Rates vary by urban, suburban and rural for theft, by income and age for scams, and by a person's own pay for short pay.
Nothing varies by race or by individual district, and no one is described as having done it.
"""
import math

from . import moneyfits
from .config import DIST, side_rng

# ---- card fraud. SHED 2025: 16% of adults a year, 13% to 17% by income (E191); the scale brings the city to 16%.
CARD_FRAUD = .16
CARD_FRAUD_INCOME = (.13, .16, .17)               # household income under $50,000, to $100,000, above
FRAUD_DISPUTES_BASE = 13.2                        # a day already drawn by day_c ("a store never visited": 250 over the 19 published days)
OTHER_DISPUTES_BASE = 40.1                        # a day: day_c's double charges, dead subscriptions and missing packages
BANK_ASKS_FIRST = .27                             # E196
CREDIT_SHARE = 3.5 / (3.5 + 2.8)                  # misused credit cards against bank accounts (E194)
CHARGE = (200.0, 1.5)                             # median and sigma: median $200, mean about $620 (E234's source)
NOT_WHOLE = {"credit": .094, "debit": .185}       # still out of pocket afterwards (E234)
PROVISIONAL = .75                                 # estimate: bank-card disputes answered after the temporary credit (E218)

# ---- scam losses. SHED 2025: 8% of adults had non-card fraud and 65% of them lost money (E191, E192).
SCAM = .08 * .65
SCAM_INCOME = (.10, .08, .07)
SCAM_BASE = 3.05                                  # losses a day already drawn by day_c (58 over the 19 published days)
OLDER_LOSS_RATE = .86                             # 60 and older report losing money 14% less often (E200)
# method: share, median loss, share not fully repaid. E193's shares by method are of everyone affected, and average 42% where the
# survey's own total is 35% (a quarter of people named several methods), so they are scaled to 35 of the 65 who lost money (E192).
_NOT_REPAID = (.35 / .65) / ((.41 * .31 + .29 * .52 + .13 * .40 + .09 * .65) / .92)
SCAM_METHODS = {"debit": (.41, 300.0, .31 * _NOT_REPAID), "p2p_app": (.29, 500.0, .52 * _NOT_REPAID),
                "transfer": (.13, 2000.0, .40 * _NOT_REPAID), "crypto": (.09, 1200.0, .65 * _NOT_REPAID)}
SCAM_SIGMA = 1.6                                  # estimate
SCAM_VIA = {"debit": "a debit card", "p2p_app": "a payment app", "transfer": "a bank transfer", "crypto": "a bank transfer that bought crypto"}
CALLED_BANK = .67                                 # E197
HOW = ["a text about an unpaid toll", "a call claiming to be the bank's fraud desk", "a call about a relative in trouble", "a text about a package held for a fee",
       "an email invoice for antivirus software", "a job offer that asked for a deposit"]
FAMILY_AFTER = .27                                # estimate: the share helped after a bill shortfall without a $500 cushion (E107)

# ---- household theft. BJS, NCVS 2025, per household a year (E185); place ratios from 2024 (E186), scaled to the national rate.
THEFT = {"theft_from_home": .0852, "break_in": .0105, "car_stolen": .0063}
PLACE = {"D1": "urban", "D2": "suburban", "D3": "suburban", "D4": "suburban", "D5": "rural", "D6": "rural"}
PLACE_RATE = {"urban": 181.6, "suburban": 96.1, "rural": 48.3}
REPORTED = {"theft_from_home": .185, "break_in": .426, "car_stolen": .721}      # E187
SOLVED = .17                                      # E235
COMPREHENSIVE = .79                               # drivers with the coverage that pays for a stolen car (E211)
DEDUCTIBLE = 500                                  # estimate
# what was taken: (what, verb, what the person was doing, low and high value, weight). All estimates.
TAKEN = [("a package", "was", "went to bring in a delivery", 15, 180, 3.0), ("a bike", "was", "went to get a bike out", 80, 700, 1.5),
         ("tools", "were", "went to get the tools out", 60, 900, 1.5), ("a phone", "was", "reached for a phone to make a call", 120, 700, 1.0),
         ("a wallet", "was", "reached for a wallet to pay", 20, 160, 1.0), ("yard equipment", "was", "went out to work in the yard", 60, 500, 1.0),
         ("things from inside the car", "were", "got in the car", 20, 400, 2.0)]
CAR_VALUE = (11000.0, .55)                        # median and sigma: estimate

# ---- pay that comes up short. 5% of nonexempt workers paid below minimum, 85-91% of it a likely violation (E201): 4.4%.
SHORT_PAY = .044
SHORT_PAY_LOW = .115                              # among the lowest-paid third (E203: 11-12% of low-wage jobs)
SHORT_PER_WEEK = 110.0                            # E201
SHORT_CAP = .35                                   # never more of the check than this: estimate
SHORT_SCALE = 1.07                                # raises the draw to make up for the cap, so the average stays near SHORT_PER_WEEK (TR-09)
WEEKS = {"weekly": 1.0, "biweekly": 2.0, "semimonthly": 52 / 24.0, "monthly": 52 / 12.0}
BACK_PAY_A_YEAR = 176957 / 150e6                  # workers with federal recoveries over wage and salary workers (E205)
BACK_PAY = 1465.0

# ---- who steps in: estimates, no rate exists (evidence/research-v9-trust-gaps.md, gap 2)
INTERRUPTED_A_DAY = 2.0
PACKAGES_A_DAY = 6.0
SAT_WITH_A_DAY = 2.0                              # existing neighbor visits that become help with a fraud call
CAME_BY_A_DAY = 1.0                               # existing neighbor visits that become help after a theft

BANK_DAYS = 365 / 250.0                           # banks, insurers and agencies answer on business days
DAYTIME = ((540, 1200, 1.0),)
OFFICE = ((540, 1020, 1.0),)


def run_day(sim):
    if not sim.cfg.get("TRUST"):
        return 0
    seed, iso = sim.cfg["RANDOM_SEED"], sim.cal["iso"]
    saved = sim.rng, sim.trng
    sim.rng = side_rng(seed, "trust", "day", iso, sim.cfg["WEATHER"])
    sim.trng = side_rng(seed, "trust", "text", iso)
    start = sim.trust_start = len(sim.rows)
    sim.placeless = True
    try:
        _Day(sim).run()
    finally:
        sim.rng, sim.trng = saved
        sim.placeless = False
    return len(sim.rows) - start


def _lens(row, tag="trust"):
    L = [x for x in row[28].split(";") if x]
    if tag not in L:
        row[28] = ";".join(L + [tag])


def place_factors(households):
    """{district: a household's chance of theft over the city's average}. Survey ratios only, so the city meets the national rate."""
    n = sum(1 for H in households) or 1
    mean = sum(PLACE_RATE[PLACE[H.district]] for H in households) / n
    return {d: PLACE_RATE[p] / mean for d, p in PLACE.items()} if mean else {}


def short_pay_people(sim):
    """{pid} of workers whose pay keeps coming up short: a state of a job, so the same people on every date."""
    if getattr(sim, "short_pay", None) is not None:
        return sim.short_pay
    hourly = lambda p: moneyfits.hourly(sim, p) if sim.cfg.get("MONEY_FITS") else p.wage / (2080.0 if p.ft else 1040.0)
    staff = [p for p in sim.persons if p.emp in ("employed_full_time", "employed_part_time") and p.org is not None]
    if not staff:
        sim.short_pay = set()
        return sim.short_pay
    cut = sorted(hourly(p) for p in staff)[len(staff) // 3]
    can = [p for p in staff if p.sector not in ("gov", "fed") and p.org.otype != "government"]
    low = sum(1 for p in can if hourly(p) < cut)
    rest = max(0.0, SHORT_PAY * len(staff) - SHORT_PAY_LOW * low) / max(1, len(can) - low)
    r = side_rng(sim.cfg["RANDOM_SEED"], "trust", "short pay")
    sim.short_pay = {p.pid for p in can if r.random() < (SHORT_PAY_LOW if hourly(p) < cut else rest)}
    return sim.short_pay


class _Day:
    def __init__(self, sim):
        self.sim, self.rng, self.X = sim, sim.rng, sim.X
        self.homes = [H for H in sim.households if not H.gq]
        self.adults = [p for p in sim.persons if p.age >= 18 and not p.hh.gq and not p.inpatient]
        self.by_pid = {p.pid: p for p in sim.persons}
        self.by_hid = {H.hid: H for H in sim.households}
        self.used = set()                 # households with a loss or an answer today: one story each
        self.open = sim.cal["bank_day"]

    def run(self):
        self.fix_disputes()
        self.fix_scam_losses()
        self.neighbors()
        self.card_fraud()
        self.scams()
        self.thefts()
        self.short_pay()
        self.answers()
        self.interrupted()
        self.snap_calls()

    # ---------------------------------------------------------------- helpers
    def emit(self, *a, **k):
        k["lens"] = tuple(k.get("lens", ())) + ("trust",)
        return self.sim.emit(*a, **k)

    def poisson(self, mean):
        """A count with this mean at full size, scaled to the run's city."""
        n, acc, lim = 0, 1.0, math.exp(-mean * self.sim.scale)
        while True:
            acc *= self.rng.random()
            if acc <= lim:
                return n
            n += 1

    def draw(self, people, weights, n):
        """n different people (or households), by weight, from households with no story yet today."""
        out = []
        for _ in range(n * 6):
            if len(out) >= n or not people:
                break
            x = self.rng.choices(people, cum_weights=weights)[0]
            H = getattr(x, "hh", x)
            if H.hid in self.used:
                continue
            self.used.add(H.hid)
            out.append(x)
        return out

    @staticmethod
    def cum(ws):
        out, acc = [], 0.0
        for w in ws:
            acc += w
            out.append(acc)
        return out

    def amount(self, median, sigma, lo, hi):
        return round(min(hi, max(lo, math.exp(math.log(median) + sigma * self.rng.gauss(0, 1)))), 2)

    @staticmethod
    def tier(H, table):
        return table[0 if H.income < 50000 else 1 if H.income < 100000 else 2]

    def card_people(self):
        ps = [p for p in self.adults if p.wallet is not None and (p.wallet.cc_limit > 0 or p.wallet.bank is not None)]
        return ps, self.cum(self.tier(p.hh, CARD_FRAUD_INCOME) for p in ps)

    def card_of(self, p):
        """(credit or debit, who issued it)."""
        W = p.wallet
        credit = W.cc_limit > 0 and (W.bank is None or self.rng.random() < CREDIT_SHARE)
        return ("credit", self.X["x_cc1"]) if credit else ("debit", W.bank_org)

    def charge(self, p, how):
        return self.amount(CHARGE[0], CHARGE[1], 5, max(60, min(5000, p.wallet.cc_limit * .8)) if how == "credit" else 3000)

    def scam_people(self):
        ps = [p for p in self.adults if p.wallet is not None and p.wallet.bank is not None]
        return ps, self.cum(self.tier(p.hh, SCAM_INCOME) * (OLDER_LOSS_RATE if p.age >= 60 else 1.0) for p in ps)

    def scam_draw(self, p):
        m = self.rng.choices(list(SCAM_METHODS), [v[0] for v in SCAM_METHODS.values()])[0]
        median = SCAM_METHODS[m][1] * (4.0 if p.age >= 80 else 1.8 if p.age >= 60 else 1.0)     # $2,000, $900 and about $500 (E192, E200)
        return m, self.amount(median, SCAM_SIGMA, 20, 250000)

    def when(self, p, minutes, prefs=DAYTIME):
        return self.sim.slot_soft(p, minutes, prefs)

    # ---------------------------------------------------------------- existing records whose words or tags change
    def fix_disputes(self):
        for r in self.sim.rows:
            if r[3] == "money_services.scam_attempt_handled":
                _lens(r)                  # a scam spotted: trust that held
            if r[3] != "money_services.card_charge_dispute":
                continue
            fraud = "a store never visited" in r[30]
            tags = [t for t in r[27].split(";") if t and t != "scam_attempt"]
            r[27] = ";".join(tags + ["scam_attempt"] if fraud else tags)
            _lens(r)

    def fix_scam_losses(self):
        for r in self.sim.rows:
            if r[3] != "money_services.scam_loss" or ", paid by " not in r[30]:
                continue
            via = {"debit": ("a debit card", "gift cards bought with a debit card")[r[1] % 2], "ach": "a bank transfer", "cash": "cash"}[r[12]]
            r[30] = r[30].split(", paid by ")[0] + ", paid with " + via + "."
            _lens(r)

    # ---------------------------------------------------------------- neighbors: existing visits, so help hours don't change
    def neighbors(self):
        sim, rng = self.sim, self.rng
        visits = []
        for r in sim.rows:
            if r[3] == "community.neighbor_help" and r[2] == "non_monetary_job" and r[29] is None:
                q = self.by_pid.get(r[9])
                if q is not None and q.age >= 18 and not q.hh.gq and not q.inpatient:
                    visits.append((r, q))

        def take(n, ok, weight=lambda q: 1.0):
            out = []
            for _ in range(n):
                can = [(r, q) for r, q in visits if q.hh.hid not in self.used and ok(r, q)]
                if not can:
                    break
                r, q = rng.choices(can, [weight(q) for _, q in can])[0]
                self.used.add(q.hh.hid)
                out.append((r, q))
            return out

        def who(r):
            return "a neighbor" if r[24] <= 5.0 else "a friend"

        def pron(q):
            return ("she", "her") if q.sex == "F" else ("he", "him")
        nearby = lambda r, q: r[25] == "walk" and r[22] <= 40 and 540 <= r[1] <= 1200
        for r, q in take(self.poisson(PACKAGES_A_DAY), nearby):
            r[4] = "When a package lands next door and nobody is home, I want to take it in, so I can hand it over when they are back."
            r[30] = "Took in a delivery for a neighbor and brought it over later."
            _lens(r)
        carded = lambda r, q: 15 <= r[22] <= 90 and 540 <= r[1] <= 1140 and q.wallet is not None and (q.wallet.cc_limit > 0 or q.wallet.bank is not None)
        self.sat_with = 0
        for r, q in take(self.poisson(SAT_WITH_A_DAY), carded):
            i = self.dispute(q, r[1] + 5, alert=False)
            s, o = pron(q)
            r[4] = "When someone I know has had money taken, I want to sit with them, so I can make the call easier."
            r[30] = "Sat with %s while %s called about a charge %s didn't make." % (who(r), s, s)
            r[29] = i
            _lens(r)
            self.sat_with += 1
        fac = place_factors(self.homes)
        self.came_by = 0
        for r, q in take(self.poisson(CAME_BY_A_DAY), lambda r, q: 600 <= r[1] <= 1260, lambda q: fac[q.hh.district]):
            i = self.theft(q.hh, q, "theft_from_home", r[1] - rng.randint(25, 90))
            s, o = pron(q)
            r[4] = "When someone nearby has had something stolen, I want to show up, so I can help them get through the day."
            r[30] = "Came by to help %s after something was stolen from %s." % (who(r), o)
            r[29] = i
            _lens(r)
            self.came_by += 1

    # ---------------------------------------------------------------- card fraud
    def dispute(self, p, t, alert):
        how, org = self.card_of(p)
        amt = self.charge(p, how)
        ctx = dict(amt="%.2f" % amt, org=org.name)
        rel = None
        if alert:
            rel = self.emit(t, "non_monetary_job", "money_services", "fraud_alert", p, p.hh, org, p, channel=self.rng.choice(["phone", "app"]), gross=amt,
                            tmin=self.rng.randint(1, 5), fr=("scam_attempt",), ctx=dict(ctx))
            t += self.rng.randint(3, 20)
        return self.emit(t, "non_monetary_job", "money_services", "card_charge_dispute", p, p.hh, p, org, channel="phone" if alert else self.rng.choice(["phone", "app"]),
                         gross=amt, tmin=self.rng.randint(10, 35), wait=self.rng.randint(0, 25), outcome="partial", fr=("pending_hold", "scam_attempt"), related=rel,
                         ctx=dict(ctx, what="a charge from a store never visited"))

    def card_fraud(self):
        n = self.poisson(max(0.0, CARD_FRAUD * len(self.adults) / self.sim.scale / 365.0 - FRAUD_DISPUTES_BASE)) - self.sat_with
        # the bank asks first in 27% of all fraud disputes; day_c's own start with the person, so the new ones carry the rest
        ask = min(1.0, BANK_ASKS_FIRST * (1 + FRAUD_DISPUTES_BASE * self.sim.scale / max(1, n)))
        ps, cw = self.card_people()
        for p in self.draw(ps, cw, max(0, n)):
            alert = self.rng.random() < ask
            self.dispute(p, self.when(p, 30, DAYTIME), alert)

    # ---------------------------------------------------------------- scams
    def scams(self):
        sim, rng = self.sim, self.rng
        ps, cw = self.scam_people()
        n = self.poisson(max(0.0, SCAM * len(self.adults) / sim.scale / 365.0 - SCAM_BASE))
        for p in self.draw(ps, cw, n):
            W, (m, amt) = p.wallet, self.scam_draw(p)
            amt = round(min(amt, .95 * (max(0.0, W.bank) + W.savings)), 0)
            if amt < 20:
                continue
            if W.bank < amt:                       # the rest comes out of savings first
                mv = amt - W.bank
                W.savings -= mv
                W.bank += mv
            method = {"debit": "debit", "p2p_app": "p2p_app"}.get(m, "ach")
            W.take(method, amt)
            how = rng.choice(HOW)
            t = self.when(p, 60)
            at = len(sim.rows)
            i = self.emit(t, "transfer", "money_services", "scam_loss", p, p.hh, p, self.X["x_scam"], channel="app" if m == "p2p_app" else "phone", method=method,
                          gross=amt, user=amt, tmin=rng.randint(20, 90), fr=("scam_attempt",), ctx=dict(how=how, amt="%.0f" % amt, via=SCAM_VIA[m]))
            sim.rows[at][30] = sim.rows[at][30].replace(", paid by ", ", paid with ")
            if rng.random() < CALLED_BANK and t < 1290:
                org = self.X["x_p2p1"] if m == "p2p_app" else W.bank_org
                self.emit(t + rng.randint(60, 140), "non_monetary_job", "money_services", "scam_reported_to_bank", p, p.hh, p, org, channel="phone", gross=amt,
                          tmin=rng.randint(15, 45), wait=rng.randint(5, 30), outcome="partial", fr=("scam_attempt",), related=i,
                          ctx=dict(org=org.name, amt="%.0f" % amt))
            self.family_after(p, i, t, amt)

    def family_after(self, p, i, t, amt):
        """Money from a relative when the loss leaves the household nearly empty."""
        from .help_jobs import kin_by_household
        rng, W = self.rng, p.wallet
        if W.bank + W.savings + W.cash >= 100 or rng.random() >= FAMILY_AFTER or not getattr(self.sim, "help", None):
            return
        kin = [q for q in kin_by_household(self.sim).get(p.hh.hid, ()) if q.age >= 18 and q.wallet is not None and (q.wallet.bank or 0) > 200 and not q.inpatient]
        if not kin:
            return
        g = rng.choice(kin)
        give = 5.0 * round(min(g.wallet.bank * .3, max(20.0, amt * rng.uniform(.3, .8)), 400) / 5)
        g.wallet.take("p2p_app", give)
        self.sim.credit(W, give, "bank")
        self.emit(min(1400, t + rng.randint(90, 240)), "transfer", "money_services", "p2p_transfer", g, g.hh, g, p, ben=p, channel="app", method="p2p_app", gross=give, user=give,
                  tmin=2, lens=("community", "family_care"), related=i, ctx=dict(why="help for a relative who lost money to a scam", amt="%.2f" % give, org="a payment app"))

    # ---------------------------------------------------------------- theft
    def thefts(self):
        fac = place_factors(self.homes)
        cars = [H for H in self.homes if H.vehicles > 0]
        for kind, rate in THEFT.items():
            pool = cars if kind == "car_stolen" else self.homes
            n = self.poisson(rate * len(self.homes) / self.sim.scale / 365.0) - (self.came_by if kind == "theft_from_home" else 0)
            for H in self.draw(pool, self.cum(fac[H.district] for H in pool), max(0, n)):
                who = [m for m in H.members if m.age >= 18 and not m.inpatient and not m.absent]
                if who:
                    p = self.rng.choice(who)
                    self.theft(H, p, kind, None)

    def driving_ends(self, H):
        """The last minute today anyone in the household drives: a car is found gone only after that."""
        if not hasattr(self, "_drives"):
            self._drives = {}
            for r in self.sim.rows:
                if r[25] == "car" and r[6]:
                    self._drives[r[6]] = max(self._drives.get(r[6], 0), r[1] + r[22])
        end = self._drives.get(H.hid, 0)
        for m in H.members:
            if m.works and m.shift and not m.wfh and m.mode == "car":
                end = max(end, m.shift[-1][1] + m.cm)
        return end

    def theft(self, H, p, kind, t):
        rng = self.rng
        found = lambda lo=0: max(lo, rng.randint(max(390, min(p.wake + 20, 1200)), max(420, min(p.bed - 30, 1320))))
        cat = "transportation" if kind == "car_stolen" else "housing"
        if kind == "car_stolen":
            t = min(1410, found(self.driving_ends(H) + 45))
            val = float(round(self.amount(CAR_VALUE[0], CAR_VALUE[1], 1500, 60000), -2))
            ctx = dict(thing="the stolen car")
        elif kind == "break_in":
            t = found()
            what = None if rng.random() < .25 else rng.choice([x for x in TAKEN if x[0] in ("tools", "a phone", "a bike")])       # estimate: a quarter find nothing missing
            val = 0.0 if what is None else float(round(self.amount(700, .8, 40, 8000)))
            ctx = dict(thing="the break-in", missing="Nothing was missing." if what is None else "Things worth about $%s were gone." % format(int(val), ","))
        else:
            t = found() if t is None else max(400, t)
            opts = [x for x in TAKEN if H.vehicles > 0 or "car" not in x[0]]
            what = rng.choices(opts, [x[5] for x in opts])[0]
            val = float(round(rng.uniform(what[3], what[4])))
            ctx = dict(thing=what[0], doing=what[2][:1].upper() + what[2][1:], gone="%s %s gone" % ("The " + what[0][2:] if what[0].startswith("a ") else what[0][:1].upper() + what[0][1:], what[1]))
            ctx["thing"] = "a stolen " + what[0][2:] if what[0].startswith("a ") else "stolen " + what[0].replace("things from inside", "things from")
        told = rng.random() < REPORTED[kind]
        ctx.update(amt=format(int(val), ","), told="" if told else " Not reported to police.")
        i = self.emit(t, "failed_attempt", cat, kind, p, H, p, "", channel="in_person", gross=val, tmin=rng.randint(10, 45), outcome="failed",
                      fr=("theft",), ctx=ctx)
        if told:
            came = kind != "theft_from_home"
            t2 = min(1425, t + rng.randint(10, 50))
            self.emit(t2, "public_service_encounter", "civic_legal", "police_report", p, H, self.police(H), p, ben=p, channel="phone" if not came else "in_person",
                      tmin=rng.randint(15, 45), wait=rng.randint(10, 70) if came else rng.randint(2, 20), outcome="partial", related=i, ctx=dict(ctx, org=self.police(H).name))
            if kind == "car_stolen" and rng.random() < COMPREHENSIVE and t2 < 1350:     # claim lines answer at night
                org = self.X["x_farmins" if H.district in ("D5", "D6") else "x_autoins"]
                self.emit(t2 + rng.randint(50, 85), "non_monetary_job", "transportation", "car_theft_claim", p, H, p, org, channel="phone", gross=val,
                          tmin=rng.randint(25, 60), wait=rng.randint(3, 20), outcome="partial", fr=("pending_hold",), related=i, ctx=dict(org=org.name))
        return i

    def police(self, H):
        return self.sim.by_name[{"D4": "City of Ashford Mills", "D5": "Town of Dunmore", "D6": "Tolliver County Government"}.get(H.district, "City of Medianville")]

    # ---------------------------------------------------------------- pay
    def short_pay(self):
        sim, rng = self.sim, self.rng
        short = short_pay_people(sim)
        for i in range(sim.trust_start):
            r = sim.rows[i]
            if not r[3].startswith("income.paycheck_") or r[5] not in short or r[2] != "income":
                continue
            p = self.by_pid[r[5]]
            weeks = WEEKS.get(p.cadence, 2.0)
            gap = round(min(SHORT_CAP * r[13], weeks * SHORT_PER_WEEK * SHORT_SCALE * math.exp(rng.gauss(-.125, .5))), 2)
            t = max(r[1] + 5, self.when(p, 8))
            self.emit(t, "failed_attempt", "income", "pay_came_up_short", p, p.hh, p.org, p, channel="in_person" if r[12] == "check" else "app", gross=gap,
                      tmin=rng.randint(4, 15), outcome="partial", fr=("short_pay",), lens=("labor",), related=i,
                      ctx=dict(org=p.org.name, amt="%.2f" % gap, paid="%.2f" % r[13], due="%.2f" % (r[13] + gap)))

    # ---------------------------------------------------------------- answers to losses from before today
    def answers(self):
        sim, rng, X = self.sim, self.rng, self.X
        if not self.open:
            return
        # card disputes: one ending for each that starts, and a new card after each fraud
        ps, cw = self.card_people()
        fraud = CARD_FRAUD * len(self.adults) / sim.scale / 365.0
        for p in self.draw(ps, cw, self.poisson((fraud + OTHER_DISPUTES_BASE) * BANK_DAYS)):
            how, org = self.card_of(p)
            amt = self.charge(p, how)
            back, W = amt, p.wallet
            if rng.random() < NOT_WHOLE[how]:
                back = 0.0 if rng.random() < .5 else round(amt * rng.uniform(.2, .8), 2)          # estimate: half get nothing, half get part
            already = how == "credit" or rng.random() < PROVISIONAL
            moved = 0.0
            if how == "debit" and not already:
                moved = back
            elif how == "debit" and amt - back > 0:
                already = W.bank >= amt - back     # the bank takes back the temporary credit; if it can't, there was none
                moved = back - amt if already else back
            if moved > 0:
                sim.credit(W, moved, "bank")
            elif moved < 0:
                W.take("debit", -moved)
            say = ("The dispute was denied. The $%.2f charge stands." % amt if back == 0 else
                   "The dispute was settled for $%.2f of the $%.2f." % (back, amt) if back < amt else
                   "The $%.2f charge came off the card for good." % amt if how == "credit" else
                   "The $%.2f temporary credit was made permanent." % amt if already else "The $%.2f went back into the account." % amt)
            if moved < 0:
                say += " The bank took back $%.2f of the temporary credit." % -moved
            self.emit(self.when(p, 6, OFFICE), "transfer" if moved else "non_monetary_job", "money_services", "dispute_answered", p, p.hh, org if moved >= 0 else p,
                      p if moved >= 0 else org, channel=rng.choice(["app", "mail", "phone"]), method="debit" if moved else "none", gross=amt, user=-moved if moved < 0 else 0.0,
                      third=back, payer=org.name if back else "", fund="private" if back else "", tmin=rng.randint(3, 15),
                      outcome="completed" if back >= amt else "partial" if back else "declined", ctx=dict(org=org.name, say=say))
        for p in self.draw(ps, cw, self.poisson(fraud * BANK_DAYS)):
            _, org = self.card_of(p)
            self.emit(self.when(p, 15), "non_monetary_job", "money_services", "replacement_card_set_up", p, p.hh, org, p, channel="app" if p.hh.internet != "no" else "phone",
                      tmin=rng.randint(8, 35), ctx=dict(org=org.name))
        # scam claims
        ps, cw = self.scam_people()
        for p in self.draw(ps, cw, self.poisson(SCAM * len(self.adults) / sim.scale / 365.0 * BANK_DAYS)):
            m, amt = self.scam_draw(p)
            amt = round(min(amt, max(200.0, .25 * p.hh.income)), 0)
            back = amt
            if rng.random() < SCAM_METHODS[m][2]:
                back = 0.0 if rng.random() < .6 else round(amt * rng.uniform(.15, .8), 0)         # estimate
            org = X["x_p2p1"] if m == "p2p_app" else p.wallet.bank_org
            if back:
                sim.credit(p.wallet, back, "bank")
            say = ("All $%s came back." % format(int(amt), ",") if back >= amt else
                   "$%s of $%s came back. The claim is closed." % (format(int(back), ","), format(int(amt), ",")) if back else
                   "None of the $%s came back. The claim is closed." % format(int(amt), ","))
            self.emit(self.when(p, 10, OFFICE), "transfer" if back else "non_monetary_job", "money_services", "scam_claim_answered", p, p.hh, org, p,
                      channel=rng.choice(["app", "mail", "phone"]), method=("p2p_app" if m == "p2p_app" else "ach") if back else "none", gross=amt, third=back,
                      payer=org.name if back else "", fund="private" if back else "", tmin=rng.randint(5, 30), fr=("scam_attempt",),
                      outcome="completed" if back >= amt else "partial" if back else "declined", ctx=dict(org=org.name, via=SCAM_VIA[m], say=say))
        # police reports, car claims
        fac = place_factors(self.homes)
        cars = [H for H in self.homes if H.vehicles > 0]
        for kind, rate in THEFT.items():
            pool = cars if kind == "car_stolen" else self.homes
            cw = self.cum(fac[H.district] for H in pool)
            daily = rate * REPORTED[kind] * len(self.homes) / sim.scale / 365.0 * BANK_DAYS
            thing = {"theft_from_home": "a theft from home", "break_in": "a break-in", "car_stolen": "a stolen car"}[kind]
            for H in self.draw(pool, cw, self.poisson(daily)):
                p = next((m for m in H.adults if not m.inpatient), None)
                if p is None:
                    continue
                solved = rng.random() < SOLVED
                self.emit(self.when(p, 10, OFFICE), "non_monetary_job", "civic_legal", "police_report_followup", p, H, p, self.police(H), channel="phone", tmin=rng.randint(4, 15),
                          wait=rng.randint(0, 20), outcome="completed" if solved else "partial",
                          ctx=dict(thing=thing, org=self.police(H).name, say="It has been solved." if solved else "Nothing new on it."))
            if kind == "car_stolen":
                for H in self.draw(pool, cw, self.poisson(daily * COMPREHENSIVE)):
                    p = next((m for m in H.adults if not m.inpatient and m.wallet is not None), None)
                    if p is None:
                        continue
                    val = float(round(self.amount(CAR_VALUE[0], CAR_VALUE[1], 1500, 60000), -2))
                    org = X["x_farmins" if H.district in ("D5", "D6") else "x_autoins"]
                    sim.credit(p.wallet, val - DEDUCTIBLE, "bank")
                    self.emit(self.when(p, 10, OFFICE), "insurance_claim", "transportation", "car_theft_claim_paid", p, H, org, p, channel="mail", method="insurance", gross=val,
                              third=val - DEDUCTIBLE, payer=org.name, fund="private", tmin=rng.randint(10, 30),
                              ctx=dict(org=org.name, amt=format(int(val - DEDUCTIBLE), ","), ded=DEDUCTIBLE))
        # back pay
        short = [self.by_pid[x] for x in sorted(short_pay_people(sim))]
        staff = sum(1 for p in sim.persons if p.emp in ("employed_full_time", "employed_part_time"))
        for p in self.draw([p for p in short if p.wallet is not None], None, self.poisson(BACK_PAY_A_YEAR * staff / sim.scale / 365.0 * BANK_DAYS)):
            amt = self.amount(BACK_PAY * math.exp(-.18), .6, 80, 9000)
            sim.credit(p.wallet, amt, "bank")
            self.emit(self.when(p, 5, OFFICE), "income", "income", "back_pay", p, p.hh, p.org, p, channel="mail", method="check", gross=amt, tmin=rng.randint(5, 15),
                      lens=("labor",), ctx=dict(org=p.org.name, amt="%.2f" % amt))

    # ---------------------------------------------------------------- someone asks a question first
    def interrupted(self):
        sim, rng = self.sim, self.rng
        ps, cw = self.scam_people()
        for p in self.draw(ps, cw, self.poisson(INTERRUPTED_A_DAY)):
            m, amt = self.scam_draw(p)
            amt = int(round(min(amt, max(100.0, .9 * (max(0.0, p.wallet.bank) + p.wallet.savings))), -1))
            who = rng.choice(["teller", "cashier", "relative", "relative"])
            org, miles, mode, ch = "", 0.0, "", "phone"
            t = None
            if who != "relative" and self.open:
                org = sim.pick(("supercenter", "pharmacy") if who == "cashier" else (self.branch_kind(),), p.hh.district, 2.5) or ""
                if org:
                    miles, mode, mins, _ = sim.trip(p, p.hh, p.hh.district, org.district, to=org)
                    t = sim.slot(p, 25, OFFICE, max(540, org.open), min(1020, org.close))
                    ch = "in_person"
            if t is None:
                who, org, miles, mode, ch = "relative", "", 0.0, "", "phone"
                t = self.when(p, 20)
            say = {"teller": "A teller at %s asked a few questions first" % getattr(org, "name", ""), "cashier": "A cashier at %s asked a few questions first" % getattr(org, "name", ""),
                   "relative": "Called a relative first"}[who]
            self.emit(t, "non_monetary_job", "money_services", "scam_interrupted", p, p.hh, p, org, channel=ch, gross=amt, tmin=rng.randint(8, 30), miles=miles, mode=mode,
                      fr=("scam_attempt",), lens=("community",), ctx=dict(how=rng.choice(HOW), amt=format(amt, ","), say=say))

    def branch_kind(self):
        b = getattr(self.sim, "branches", {}).get("first")
        return b[0].kind if b else "bank_branch"

    # ---------------------------------------------------------------- stolen SNAP benefits
    def snap_calls(self):
        sim, rng = self.sim, self.rng
        for i in range(sim.trust_start):
            r = sim.rows[i]
            if r[3] != "food.snap_benefits_stolen":
                continue
            _lens(r)
            p, H = self.by_pid[r[5]], self.by_hid[r[6]]
            self.emit(min(1430, r[1] + rng.randint(20, 90)), "non_monetary_job", "public_services", "snap_theft_call", p, H, p, self.X["x_snap"], channel="phone", gross=float(H.snap),
                      tmin=rng.randint(10, 25), wait=rng.randint(10, 50), outcome="partial", fr=("insufficient_funds",), lens=("public_finance",), related=i,
                      ctx=dict(amt="%.0f" % H.snap))
