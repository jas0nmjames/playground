"""The community help that was missing (design, sources and targets: reference/medianville-community-help-gaps-design.md).

Named drivers for rides to health care, appointments missed because nobody could drive, help after a birth or a hospital
admission, savings circles and mutual aid; and three repairs: volunteers matched to the free tax returns prepared, no
home-delivered meals on days the senior center is closed, and the ride searches with a blank destination.
Switch: config HELP_GAPS, on since the rebuild of Dec 24, 2026 (decision 5.19).

Every draw comes from streams of its own (config.side_rng with a "help gaps" key) and the stage runs last, after the help
jobs and the trust records, so no other record's figures change. Four kinds of existing record change on purpose: some
volunteering at a free tax site moves to another organization, meals on closed days are taken out, and ride searches are
reworded (a blank destination filled in, and the driver named as the person who then drives).

No rate varies by race, language, religion or district. Savings circles are likelier in immigrant households, which is what
the study measured; missed appointments vary by having a car.
"""
import math

from .config import TRANSIT_SERVED, side_rng
from . import text as TX
from . import cardtiming
from . import help_jobs as HJ

# ---- rides to health care (2.1)
NO_DRIVER_JOBS = ("health.health_premium",)       # reached by nobody: a bill, not a trip
DEST = {"health.prescription_pickup": "the pharmacy", "health.over_the_counter_medicine": "the pharmacy", "health.prescription_abandoned_over_cost": "the pharmacy",
        "health.emergency_department_visit": "the emergency room", "health.emergency_visit_uncompensated": "the emergency room", "health.dental_visit": "the dentist"}
# ---- appointments missed for lack of a ride: Urban Institute, June 2022: 5% of adults a year, 13% without a car and 4% with one
MISSED_A_YEAR = {"no_car": .13, "car": .04}
WEEKDAYS = 255.0
# ---- help after a birth or an admission (2.5)
AFTER_EVENT = 1 / 3.0                              # estimate: no source sets it
# ---- volunteers at free tax sites (2.4)
RETURNS_PER_VOLUNTEER = 3.0                        # estimate: 34 returns a volunteer in a season (IRS), over about ten shifts
# ---- savings circles (2.7): amounts from the U.S. Financial Diaries, how many belong is an estimate
CIRCLE_RATE = {"immigrant": .10, "other": .01}
CIRCLE_SIZE = 10
CIRCLE_PAY = 100.0
CADENCE = ("weekly", "biweekly", "monthly")        # a third each: estimate
# ---- mutual aid (2.8): all estimates
AID_SHARE = .06                                    # of adults, half the 11-12% of a pandemic-year survey (E183)
AID_GROUP = 20
AID_A_MONTH = 1.0                                  # each member gives or receives about this often
OFFICE = (510, 990)

INVERSE = {"parent": "child", "child": "parent", "sibling": "sibling", "grandparent": "grandchild", "grandchild": "grandparent", "nibling": "aunt_uncle", "aunt_uncle": "nibling"}
REL_OF = {w: rel for rel, ws in HJ.KIN_WORD.items() for w in ws}
SEARCH_GOT = ("a neighbor", "a daughter on her lunch break", "a friend from church", "a coworker for gas money")     # day_c's made-up helpers
KIDS = lambda H: [m for m in H.members if m.age < 13 and not m.inpatient]


def run_day(sim):
    if not sim.cfg.get("HELP_GAPS") or getattr(sim, "help", None) is None:
        return 0
    seed, iso = sim.cfg["RANDOM_SEED"], sim.cal["iso"]
    saved = sim.rng, sim.trng
    sim.rng = side_rng(seed, "help gaps", "day", iso, sim.cfg["WEATHER"])
    sim.trng = side_rng(seed, "help gaps", "text", iso)
    start = sim.gaps_start = len(sim.rows)
    try:
        _Day(sim).run()
        n = len(sim.rows) - start
        drop_meals(sim)
    finally:
        sim.rng, sim.trng = saved
    return n


# ------------------------------------------------------------------------------------------------ standing ties and groups: the same on every date
def kin_both_ways(sim):
    """pid -> [(relative, what the relative is to them)]: the ties in help_jobs, plus the missing half of each (2.3)."""
    st = sim.help
    if getattr(st, "kin_both", None) is None:
        by = {p.pid: p for p in sim.persons}
        both = {pid: list(lst) for pid, lst in st.kin.items()}
        for pid, lst in st.kin.items():
            for q, word in lst:
                back = both.setdefault(q.pid, [])
                if all(o.pid != pid for o, _ in back):
                    p = by[pid]
                    back.append((p, HJ.KIN_WORD[INVERSE[REL_OF[word]]][0 if p.sex == "F" else 1]))
        st.kin_both = both
    return st.kin_both


def circles(sim):
    """[{members, cadence, offset, minute}]: who belongs to a savings circle, in the order they take the pot."""
    if getattr(sim, "savings_circles", None) is None:
        r = side_rng(sim.cfg["RANDOM_SEED"], "help gaps", "circles")
        who = []
        for H in sim.households:
            if H.gq:
                continue
            ps = [p for p in H.adults if p.wallet is not None]
            u, v = r.random(), r.random()
            if ps and u < CIRCLE_RATE["immigrant" if H.immigrant else "other"]:
                who.append((H.district, r.random(), ps[int(v * len(ps))]))
        who.sort(key=lambda x: x[:2])                # mostly people of one district, never chosen by it
        out = []
        for k in range(len(who) // CIRCLE_SIZE):
            cad = CADENCE[k % 3]
            out.append(dict(members=[w[2] for w in who[k * CIRCLE_SIZE:(k + 1) * CIRCLE_SIZE]], cadence=cad,
                            offset=r.randrange({"weekly": 7, "biweekly": 14, "monthly": 28}[cad]), start=r.randrange(CIRCLE_SIZE), minute=r.randint(1050, 1200)))
        sim.savings_circles = out
    return sim.savings_circles


def circle_round(c, date):
    """The round (0 to 9) a circle is on if it meets on this date, else None."""
    if c["cadence"] == "monthly":
        return (date.year * 12 + date.month + c["start"]) % CIRCLE_SIZE if date.day == c["offset"] + 1 else None
    step = 7 if c["cadence"] == "weekly" else 14
    n = date.toordinal() - c["offset"]
    return (n // step + c["start"]) % CIRCLE_SIZE if n % step == 0 else None


def aid_groups(sim):
    """[[person]]: mutual aid groups of about 20 neighbors, drawn from people who help neighbors in a year."""
    if getattr(sim, "aid_groups", None) is None:
        st, r = sim.help, side_rng(sim.cfg["RANDOM_SEED"], "help gaps", "mutual aid")
        adults = sum(1 for p in sim.persons if p.age >= 18 and not p.hh.gq)
        pool = [p for p in sim.persons if p.age >= 18 and not p.hh.gq and p.pid in st.nbr]
        rate = AID_SHARE * adults / max(1, len(pool))
        by_d = {}
        for p in pool:                                # persons follow households, and households near each other in the list are neighbors (help_jobs)
            if r.random() < rate:
                by_d.setdefault(p.hh.district, []).append(p)
        out = []
        for d in sorted(by_d):
            lst = by_d[d]
            n = max(1, round(len(lst) / AID_GROUP))
            out += [lst[i * len(lst) // n:(i + 1) * len(lst) // n] for i in range(n)]
        sim.aid_groups = [g for g in out if len({p.hh.hid for p in g}) > 1]
    return sim.aid_groups


# ------------------------------------------------------------------------------------------------ the day
class _Day:
    def __init__(self, sim):
        self.sim, self.rng, self.st = sim, sim.rng, sim.help
        self.by_pid = {p.pid: p for p in sim.persons}
        self.kin = kin_both_ways(sim)
        self.drove = set()                            # one errand of driving a person a day
        self.weekday = sim.cal["weekday"] and not sim.cal["holiday"]

    def run(self):
        n = len(self.sim.rows)                        # rows from the earlier stages only
        self.ride_searches(n)
        self.rides(n)
        self.missed_appointments(n)
        self.after_events(n)
        self.tax_volunteers(n)
        self.savings_circles()
        self.mutual_aid()

    def poisson(self, mean):
        """A count with this mean, already at the run's size."""
        n, acc, lim = 0, 1.0, math.exp(-mean)
        while True:
            acc *= self.rng.random()
            if acc <= lim:
                return n
            n += 1

    def reword(self, r, kind, ctx):
        """New words for an existing record, from this stage's text stream. Nothing else on it moves."""
        r[4], r[30] = TX.make(self.sim.trng, kind, ctx, r[26], r[27].split(";") if r[27] else [], r[23], r[21], r[20], who=self.by_pid.get(r[5]),
                              hh=self.by_pid[r[5]].hh if r[5] in self.by_pid else None, mode=r[25])

    # ---------------------------------------------------------------- who could come over, or drive
    def helpers(self, p, ok):
        """[(person, what p is to them, or None for a neighbor, what they are to p)]: relatives in other homes first, then neighbors."""
        st, H = self.st, p.hh
        fine = lambda q: 18 <= q.age <= 80 and q.hh is not H and not q.hh.gq and not q.inpatient and not q.absent and ok(q)
        kin = [(q, HJ.KIN_WORD[INVERSE[REL_OF[w]]][0 if p.sex == "F" else 1], w) for q, w in self.kin.get(p.pid, ()) if fine(q)]
        seen = {q.pid for q, _, _ in kin}
        nb = [q for q in st.nbr_rev.get(H.hid, ()) if fine(q)] + [m for G in st.nbr_hh.get(p.pid, ()) for m in G.members if fine(m)]
        nb = [(q, None, None) for q in {q.pid: q for q in nb}.values() if q.pid not in seen]
        self.rng.shuffle(kin)
        self.rng.shuffle(nb)
        return kin + nb

    def lend_hand(self, q, word, p, t, tasks, tmin, related, miles, mode, fr=()):
        """One record of q helping p."""
        near = miles <= HJ.NBR_MILES
        who = "my " + word if word else "a neighbor" if near else "a friend"
        return self.sim.emit(t, "non_monetary_job", "community", "help_other_household" if word else "neighbor_help", q, q.hh, q, p, ben=p, tmin=tmin, miles=miles, mode=mode, fr=fr,
                             lens=("community",) + (("family_care",) if word else ()) + (("aging",) if p.age >= 65 else ()), related=related, ctx=dict(who=who, tasks=tasks, age=p.age))

    def drive(self, p, dest, lo, hi, stay, miles, related):
        """Find someone with a car who is free between lo and hi, and record the ride. Returns what the driver is to p, or None."""
        for q, word, back in self.helpers(p, lambda q: q.hh.vehicles > 0 and q.dis != "vision" and q.pid not in self.drove):
            one_way = int(min(75, miles / 2 * 2.1 + 4))
            t = self.sim.slot(q, stay + min(one_way, 50), ((lo, hi + stay + 50, 1.0),), max(0, lo), min(1440, hi + stay + 50))
            if t is None:
                continue
            self.drove.add(q.pid)
            self.lend_hand(q, word, p, t, "a ride to " + dest, stay, related, miles, "car")
            return "my " + back if word else "a neighbor" if miles <= HJ.NBR_MILES else "a friend"
        return None

    # ---------------------------------------------------------------- rides
    def rides(self, n):
        rng, seen = self.rng, set()
        self.riders = self.with_driver = 0
        for i in range(n):
            r = self.sim.rows[i]
            if r[25] != "ride_from_family_or_friend" or not r[3].startswith("health.") or r[3] in NO_DRIVER_JOBS or r[5] in seen:
                continue
            p = self.by_pid.get(r[5])
            if p is None or p.hh.vehicles or p.hh.gq:
                continue
            seen.add(p.pid)
            self.riders += 1
            dest = DEST.get(r[3], "an appointment")
            stay = rng.randint(10, 25) if dest == "the pharmacy" else max(15, int(min(r[22], 75) * rng.uniform(.5, 1.0)))
            one_way = int(min(75, r[24] / 2 * 2.1 + 4))
            if self.drive(p, dest, r[1] - one_way - 15, r[1] + 5, stay, r[24], i):
                self.with_driver += 1

    def ride_searches(self, n):
        rng, rows = self.rng, self.sim.rows
        for i in range(n):
            r = rows[i]
            if r[3] != "transportation.ride_search":
                continue
            p = self.by_pid[r[5]]
            gas = r[29] is not None                   # follows a car that would not start on an empty tank: the engine left the place blank
            if gas:
                where = "work" if "schedule_volatility" in rows[r[29]][27] else self.sim.trng.choice(["the grocery store", "the pharmacy"])
            else:
                where = r[4].rsplit(" get to ", 1)[-1].rstrip(".")
            fits = not (where == "work" and not p.works)     # day_c sends some people without a job to work
            if not fits:
                where = "the grocery store"
            got = None
            if r[26] == "completed":
                miles, _, _, _ = self.sim.trip(p, p.hh, p.hh.district, p.hh.district)
                got = self.drive(p, where, r[1] + r[22] + 10, r[1] + r[22] + 150, rng.randint(5, 20), miles, i)
            if gas:
                self.reword(r, "ride_search", dict(where=where, gas="1", got=got or "a coworker", reason="nobody was free to drive"))
            else:
                if not fits:
                    r[4], r[30] = r[4].replace("get to work", "get to " + where), r[30].replace("ride to work", "ride to " + where)
                for g in SEARCH_GOT if got else ():
                    r[30] = r[30].replace(g, got)

    def missed_appointments(self, n):
        if not self.weekday:
            return
        sim, rng = self.sim, self.rng
        seen = {r[5] for r in sim.rows[:n] if r[3].startswith("health.") and r[24] > 0}
        ps = [p for p in sim.persons if p.age >= 18 and not p.hh.gq and not p.inpatient and not p.absent and p.pid not in seen]
        cum, acc = [], 0.0
        for p in ps:
            acc += MISSED_A_YEAR["car" if p.hh.vehicles else "no_car"] / WEEKDAYS
            cum.append(acc)
        for _ in range(self.poisson(acc) if ps else 0):
            p = rng.choices(ps, cum_weights=cum)[0]
            org = sim.pick(("physician",), p.hh.district, 9.0, "adult_f" if p.sex == "F" else "adult_m")
            if org is None or p.pid in seen:
                continue
            seen.add(p.pid)
            tmin = rng.randint(8, 30)
            sim.emit(sim.slot_soft(p, tmin, ((OFFICE[0], OFFICE[1], 1.0),)), "failed_attempt", "health", "appointment_missed_no_ride", p, p.hh, p, org, ben=p, channel="phone",
                     tmin=tmin, outcome="failed", fr=("no_transit",) if TRANSIT_SERVED.get(p.hh.district, 0) < .5 else ("other",), lens=("land_use",), ctx=dict(org=org.name))

    # ---------------------------------------------------------------- after a birth or an admission
    def after_events(self, n):
        rng = self.rng
        for i in range(n):
            r = self.sim.rows[i]
            if r[3] not in ("health.childbirth_hospital_stay", "health.hospital_admission", "health.hospital_admission_uncompensated"):
                continue
            p = self.by_pid[r[5]]
            if p.hh.gq or rng.random() >= AFTER_EVENT:
                continue
            kids, home = KIDS(p.hh), [m for m in p.hh.adults if m is not p and not m.inpatient]
            if kids:
                c = rng.choice(kids)
                to, tasks, dur = c, "minding %s while %s in the hospital" % ("her" if c.sex == "F" else "him", "the baby came, with a parent" if "birth" in r[3] else "a grown-up in the family was"), rng.randint(90, 240)
            elif home:
                to, tasks, dur = home[0], "a meal to heat up, with someone at home in the hospital", rng.randint(20, 50)
            else:
                to, tasks, dur = p, "bringing in the mail and looking after the house during a hospital stay", rng.randint(15, 40)
            for q, word, _ in self.helpers(to, lambda q: q.dis == "none"):
                miles, mode, mins, tfr = HJ._trip(self.sim, q, q.hh, p.hh.district, near_walk=word is None and q.hh.district == p.hh.district, to=p.hh)
                lo = min(max(r[1] + 60, 480), 1230)   # an admission late in the evening is answered that night
                t = self.sim.slot(q, dur + min(mins, 50), ((lo, 1439, 1.0),), lo, 1440)
                if t is not None:
                    self.lend_hand(q, word, to, t + min(mins, 50) // 2, tasks, dur, i, miles, mode, tfr)
                    break

    # ---------------------------------------------------------------- volunteers matched to the returns prepared
    def tax_volunteers(self, n):
        sim, rng = self.sim, self.rng
        sites = {o.oid: o for o in sim.by_kind.get("vita", ())}
        returns, shifts = {}, {}
        for r in sim.rows[:n]:
            if r[3] == "money_services.free_tax_preparation" and r[26] == "completed":
                returns[r[7]] = returns.get(r[7], 0) + 1
            elif r[3] == "community.volunteering" and r[8] in sites:
                shifts.setdefault(r[8], []).append(r)
        share = dict(HJ.VOL_KIND)
        for oid in sorted(shifts):
            lst = shifts[oid]
            rng.shuffle(lst)
            for r in lst[max(1, round(returns.get(oid, 0) / RETURNS_PER_VOLUNTEER)):]:
                opts = [(o, roles, share[cat] * w * o.size ** .5) for cat, kds in HJ.VOL_ORGS.items() for kd, w, roles in kds if kd != "vita"
                        for o in sim.by_kind.get(kd, ()) if o.district == sites[oid].district and o.open is not None and o.open <= r[1] and r[1] + r[22] <= o.close]
                if not opts:
                    continue                          # nowhere else is open then: the shift stays
                o, roles, _ = rng.choices(opts, [x[2] for x in opts])[0]
                role = rng.choice(roles)
                if role.startswith("driving") and r[25] != "car":
                    role = "packing" + role[len("driving"):]
                r[8] = o.oid
                self.reword(r, "volunteering", dict(org=o.name, role=role))

    # ---------------------------------------------------------------- savings circles
    def savings_circles(self):
        sim, rng = self.sim, self.rng
        for c in circles(sim):
            k = circle_round(c, sim.cfg["SIM_DATE"])
            if k is None:
                continue
            ms, taker = c["members"], c["members"][k]
            keeper = next((m for m in ms if m is not taker and m.wallet.bank is not None), None)      # holds the pot for the evening; the organizer unless it is their turn
            if keeper is None:
                continue
            org, pot, words = keeper.wallet, 0.0, dict(round=k + 1, of=CIRCLE_SIZE, amt="%.0f" % CIRCLE_PAY)
            for m in ms:
                W = m.wallet
                t = rng.randint(540, c["minute"] - 10)
                how = "p2p_app" if (W.bank or 0) >= CIRCLE_PAY else "cash" if W.cash >= CIRCLE_PAY else None
                front = None
                if how is None:                       # short today: the organizer, or another member, fronts it (estimate)
                    front = next((x for x in [keeper] + sorted(ms, key=lambda x: -(x.wallet.bank or 0)) if x is not m and (x.wallet.bank or 0) >= 2 * CIRCLE_PAY), None)
                    if front is not None:
                        front.wallet.take("p2p_app", CIRCLE_PAY)
                        how = {"bank": "p2p_app", "prepaid": "prepaid", "cash": "cash"}[sim.credit(W, CIRCLE_PAY, "bank")]
                ctx = dict(words, own="Put in my own $%.0f too, as the one keeping the pot" % CIRCLE_PAY if m is keeper else "",
                           front="" if front is None else " The organizer covered it this time." if front is keeper else " Another member covered it this time.",
                           reason="there was not enough in the account and nobody could cover it")
                done = how is not None
                if done:
                    W.take(how, CIRCLE_PAY)
                    sim.credit(org, CIRCLE_PAY, "bank")
                    pot += CIRCLE_PAY
                i = sim.emit(t, "transfer" if done else "failed_attempt", "money_services", "savings_circle_payment", m, m.hh, m, keeper, channel="in_person" if how == "cash" else "app",
                             method=how or "p2p_app", gross=CIRCLE_PAY, user=CIRCLE_PAY if done else 0.0, tmin=rng.randint(2, 8), outcome="completed" if done else "declined",
                             fr=() if done and front is None else ("insufficient_funds",), lens=("community",), ctx=ctx)
                if front is not None:
                    sim.emit(t, "transfer", "money_services", "p2p_transfer", front, front.hh, front, m, ben=m, channel="app", method="p2p_app", gross=CIRCLE_PAY, user=CIRCLE_PAY, tmin=2,
                             lens=("community",), related=i, ctx=dict(why="covering a friend's savings circle payment", amt="%.2f" % CIRCLE_PAY, org="a payment app"))
            if pot:
                org.take("p2p_app", pot)
                sim.credit(taker.wallet, pot, "bank")
                sim.emit(c["minute"], "transfer", "money_services", "savings_circle_payout", taker, taker.hh, keeper, taker, ben=taker, channel="app", method="p2p_app", gross=pot,
                         tmin=rng.randint(3, 10), lens=("community",), ctx=dict(words, pot=format(int(pot), ",")))

    # ---------------------------------------------------------------- mutual aid
    def mutual_aid(self):
        sim, rng = self.sim, self.rng
        groups = aid_groups(sim)
        members = sum(len(g) for g in groups)
        if not members:
            return
        day = HJ.HELP_DAY[HJ._day_type(sim.cal)[1]]
        cum = _cum(len(g) for g in groups)
        for _ in range(self.poisson(members * AID_A_MONTH * 12 / 365.0 / 2 * day)):
            g = rng.choices(groups, cum_weights=cum)[0]
            for _try in range(6):                     # a member is as likely to give as to receive; the giver has to be free
                a, b = rng.sample(g, 2)
                if a.hh is b.hh or a.inpatient or a.absent or b.inpatient or a.pid in self.drove:
                    continue
                kids = [m for m in b.hh.members if 1 <= m.age < 12]
                opts = [("Brought over a pot of soup and bread", 20, 45, 3.0), ("Dropped off a bag of groceries", 15, 35, 3.0), ("Lent out a drill and a set of bits", 8, 20, 1.0), ("Lent out a ladder", 8, 20, 1.0)]
                if kids:
                    opts += [("Passed along a bag of children's clothes", 10, 25, 2.0), ("Watched the kids for an hour", 60, 75, 1.5)]
                if a.hh.vehicles and a.dis != "vision" and not b.hh.vehicles:
                    opts.append(("Gave a ride to the store", 20, 45, 3.0))
                did, lo, hi, _w = rng.choices(opts, [o[3] for o in opts])[0]
                dur = rng.randint(lo, hi)
                miles, mode, mins, tfr = (sim.trip(a, a.hh, a.hh.district, a.hh.district) if "ride" in did else HJ._trip(sim, a, a.hh, b.hh.district, near_walk=True, to=b.hh))
                t = sim.slot(a, dur + min(mins, 50), ((540, 1230, 1.0),), 480, 1290)
                if t is None:
                    continue
                sim.emit(t + min(mins, 50) // 2, "non_monetary_job", "community", "mutual_aid", a, a.hh, a, b, ben=b, tmin=dur, miles=miles, mode=mode, fr=tfr, lens=("community",), ctx=dict(did=did))
                break


def _cum(ws):
    out, acc = [], 0.0
    for w in ws:
        acc += w
        out.append(acc)
    return out


# ------------------------------------------------------------------------------------------------ no meals while the senior center is closed
def drop_meals(sim):
    """Take out home-delivered meals on a day the senior center, which delivers them, is closed (2.4). Runs last: rows after
    them move up, and the links between records move with them."""
    sc = sim.by_kind.get("senior_center")
    if not sc or sc[0].open is not None:
        return 0
    by = {p.pid: p for p in sim.persons}
    keep, new = [], {}
    for r in sim.rows:
        if r[3] == "food.home_delivered_meal":
            if r[14]:                                 # the donation goes back
                W = by[r[5]].wallet
                W.cash += r[14]
                W.outflow -= r[14]
            continue
        new[r[0]] = len(keep)
        keep.append(r)
    gone = len(sim.rows) - len(keep)
    for r in keep:
        r[0] = new[r[0]]
        if r[29] is not None:
            r[29] = new.get(r[29])
    if sim.carry is not None:
        sim.carry.moved(new)
    cardtiming.moved(sim, new)
    sim.rides = {new[i]: v for i, v in sim.rides.items()}
    for k in ("help_start", "trust_start", "gaps_start"):
        if hasattr(sim, k):
            setattr(sim, k, getattr(sim, k) - gone)
    sim.rows[:] = keep
    return gone
