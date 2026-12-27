"""Help between households (plan task U5; design: reference/medianville-help-jobs-design.md).

Four jobs, all non_monetary_job records:
  care_and_household.caregiving_visit     eldercare across households (the existing job, widened with about 6,500 new ties)
  community.help_other_household          help to relatives in another household
  community.neighbor_help                 help between friends and neighbors
  community.volunteering                  organizational volunteering

Decision D8: every draw here comes from streams of its own (config.side_rng with a "help" key), and the day's help is
generated after every other job, so no existing person, household, tie, record or random number changes. The ties are
built after the city and before the day's stream starts (main.build); the day's draws run last (main.simulate). While the
help stage runs, sim.rng and sim.trng are swapped for the help streams, so the engine's own slot(), trip() and text
code draw from them and nothing else.

Record ids are assigned in time order when records.csv is written (engine.write_records), so adding help records
renumbers the ids that come after them; every other column of an existing record is untouched.

Help is context for the records the city already has, not a separate kind of data, so it adds no table (Jason, Dec 16):
travel is the record's travel_miles and travel_mode, a help record that answers another household's friction points to
it with related_record_id, and the replacement value is time_minutes times REPLACEMENT_RATE, an estimate the checks
report. The lens shows help as the citywide helped entry HC4 in systems-lens/blocks.json; tagging the records with a helped pattern waits for the next published run (project plan, "U5 follow-ups").
"""
import csv
import math
import os

from .config import DISTRICTS, DSHARE, draw_table, side_rng

REPLACEMENT_RATE = 36.14        # dollars per hour (E106); the checks also value help at OEWS task wages where the task is clear (E184, evidence/checks.py TASK_WAGE)
JOBS = ("care_and_household.caregiving_visit", "community.help_other_household", "community.neighbor_help", "community.volunteering")

# ---- yearly flags (design section 5; D9). Targets: PE-06 28-31%, PE-07 52-54% of residents 16+. Set inside the ranges.
VOL_FLAG = {"young": .312, "old": .276}      # share of 16-54 and of 55+ flagged as volunteers this year (near flat by age, E101)
NBR_FLAG = .53                                # neighbor helpers this year
NBR_FREQUENT = .19                            # of the flagged, a few times a week (about 10% of residents)
FREQUENT_RELATIVE_RATE = 12.5                 # a frequent helper's daily chance against an occasional one's

# ---- Wednesday scale (design sections 2 and 4), as shares of people 15+ who do the job on a weekday
HOH_SHARE = .0313            # help to relatives: about 2,500 of 79,911
NBR_SHARE = .0215            # friends and neighbors: about 1,590
VOL_SHARE = .0630            # volunteering: D2 is 5.34% of people 15+; the draw rate is higher because about 15% of draws find no open organization that fits free time
ELDER_TIES = 6500            # new cross-household eldercare ties at scale 1.0 (D5)
ELDER_DAILY = .15            # daily visit chance on a new tie
ELDER_NONKIN = .11           # of the new ties, to a non-relative (PE-09, AARP's main-recipient 11%); config ELDER_NONKIN overrides it

# ---- the next run's evidence (plan 2.5; evidence/research-pass-e-follow-ups.md sections 5 and 6; equity audit plan, gaps F-c and F-d).
# Each is a switch in config.PARAMS so its cost to the published days can be weighed on its own.
# HELP_BY_HOUSEHOLD: who volunteers and who helps neighbors in a year varies by household type (CEV 2025 microdata,
# sources/derived/cev_help_by_household_2025.csv, E174 and E175, grade A). The factor is the type's rate over the national
# rate; the flags are then scaled within each age group (16-54, 55+) to CEV's shares by age, so the city keeps about the
# national 30.6% and 54.3% (E172, E173) and the survey's age gap, and the household factor only moves people within an age group.
CEV_VOL = {"married_kids": 44.2, "married_nokids": 32.0, "single_parent": 29.7, "alone": 25.3, "cohab_kids": 22.9,
           "roommates": 20.7, "multigen": 20.4, "adult_child": 21.4, "other_family": 14.7}
CEV_NBR = {"married_kids": 61.8, "married_nokids": 60.6, "single_parent": 46.8, "alone": 51.3, "cohab_kids": 46.8,
           "roommates": 36.5, "multigen": 45.1, "adult_child": 38.0, "other_family": 38.6}
CEV_ALL = (30.6, 54.3)
CEV_AGE = {"young": (31.7, 50.2), "old": (28.8, 61.0)}     # 16-54 and 55+: volunteering, neighbor help (E172, E173)
# The daily chance of helping relatives by household type (ATUS 2023-2025, all days, share doing any help to other
# households, sources/derived/atus_help_by_household.csv, gap F-c): the type's share over its age group's share, 18-64
# for people under 65 and 65+ above it. Cells with fewer than 200 respondents take 1. The day's calibration keeps the
# city's total, so this only moves which households the help comes from.
ATUS_HELP_TYPE = {
    "young": {"alone": .0927, "married_nokids": .0885, "married_kids": .0524, "cohab_kids": .0623, "single_parent": .0795,
              "adult_child": .0803, "multigen": .0817, "other_family": .1010, "roommates": .0914, "_all": .0773},
    "old": {"alone": .1110, "married_nokids": .1012, "adult_child": .0742, "multigen": .0656, "_all": .0998},
}
# HELP_KIN_SPLIT: of help time with someone from outside the household there, ATUS finds kin in 83% for children and
# 62% for adults (sources/derived/atus_help_who.csv, gap F-d; D6's estimates were 75% and 60%). ATUS records who was
# present, not whom the help was for, so this is the nearest measure, not an exact one. Fit on the Mar 3 baseline day:
# fewer neighbor visits go to a child, more pickups a parent arranged go to a relative, and some neighbor help moves to
# relatives so the city's hours hold.
# Mar 3 with every switch on: children 82% kin, adults 63% (U5: 73% and 59%).
KIN_SPLIT = dict(nbr_child_pick=.60, nbr_kid_household=3.0, hoh_share=.0345, nbr_share=.0175, link_kin=.70)

# ---- day-type factors against the Monday-Friday figure (D10 gives them against the 7-day mean: help .94 / 1.25 / .95,
# volunteering .94 / 1.20 / 1.12; dividing by the weekday .94 makes the weekday the base). A weekday holiday takes
# Saturday's factor: the day off and closed schools move help and service toward the weekend pattern. Storm and heat days
# take no factor (no source).
HELP_DAY = {"wk": 1.0, "sat": 1.25 / .94, "sun": .95 / .94}
VOL_DAY = {"wk": 1.0, "sat": 1.20 / .94, "sun": 1.12 / .94}

# ---- age profiles, weekday (sources/derived/atus_help_weekday.csv, 2023-2025 pooled, help_other_households_a1 and volunteering_a1)
AGE_BANDS = (15, 20, 25, 35, 45, 55, 65, 200)
HELP_AGE = (.0697, .0803, .0392, .0514, .0830, .1119, .1002)            # share doing any help
VOL_AGE = (.1016, .0185, .0199, .0408, .0412, .0400, .0794)             # share volunteering
VOL_HOURS_AGE = (2.4, 2.5, 2.4, 1.4, 1.6, 2.0, 2.6)                     # hours per volunteer
# ---- hours per doer (minutes, mean of a lognormal): ATUS weekday, children 1.91 h and adults 1.12 h (with travel taken out)
CHILD_TIE_WEIGHT = 14.0      # help with children is about three quarters of the hours (design 3.2): a tie to a child is drawn this much more often
CHILD_TIE_PEOPLE = 3.0       # a person with a child among their relatives is this much more likely to be the one helping that day
NBR_KID_HOUSEHOLD = 5.0      # a neighbor household with children is this much more likely to be the one helped
DUR_MEAN = {"hoh_child": 168, "hoh_adult": 58, "nbr_child": 95, "nbr_adult": 60, "elder": 60}
VOL_HOURS_SCALE = 1.0

# ---- start hours (sources/derived/atus_help_start_hours.csv and atus_start_hours.csv, 2023-2025, TUFNWGTP)
HELP_START = {
    "weekday": {6: .022, 7: .063, 8: .049, 9: .064, 10: .062, 11: .052, 12: .061, 13: .076, 14: .074, 15: .098, 16: .077, 17: .070, 18: .066,
                19: .054, 20: .036, 21: .027, 22: .018},
    "weekend": {6: .019, 7: .040, 8: .060, 9: .060, 10: .066, 11: .060, 12: .083, 13: .064, 14: .078, 15: .077, 16: .074, 17: .071, 18: .066,
                19: .061, 20: .041, 21: .026, 22: .024}}
VOL_START = {
    "weekday": {6: .017, 7: .029, 8: .061, 9: .057, 10: .081, 11: .069, 12: .060, 13: .083, 14: .069, 15: .059, 16: .063, 17: .091, 18: .114,
                19: .053, 20: .034, 21: .032, 22: .010},
    "weekend": {6: .029, 7: .057, 8: .109, 9: .118, 10: .101, 11: .097, 12: .084, 13: .085, 14: .060, 15: .045, 16: .046, 17: .043, 18: .043,
                19: .033, 20: .021, 21: .013, 22: .005}}
ELDER_START = {   # physical care of adults in other households
    "weekday": {6: .02, 7: .123, 8: .102, 9: .106, 10: .066, 11: .029, 12: .069, 13: .059, 14: .019, 15: .037, 16: .062, 17: .049, 18: .054,
                19: .050, 20: .016, 21: .041, 22: .02},
    "weekend": {6: .077, 7: .060, 8: .121, 9: .052, 10: .054, 11: .041, 12: .048, 13: .031, 14: .036, 15: .019, 16: .053, 17: .077, 18: .086,
                19: .103, 20: .066, 21: .014, 22: .01}}

# ---- volunteering: kinds of organization, by main kind (design 3.4). Checked against CEV 2017 (E176): within four points of the
# one-kind volunteers' split (religious 29%, education or youth 26%, social service 16%, health 5%, other 24%), so kept
VOL_KIND = [("religious", .33), ("education_youth", .25), ("social_service", .15), ("health_seniors", .07), ("civic_other", .20)]
VOL_ORGS = {   # category -> [(org kind, weight, what the volunteer does)]
    "religious": [("church", 1.0, ["teaching a class", "setting up for the midweek meal", "singing with the choir", "running the sound board", "helping in the kitchen"])],
    "education_youth": [("school_elem", 2.0, ["reading with students", "helping in the classroom", "running the book fair table", "helping at a school event"]),
                        ("school_mid", .7, ["helping with a school club", "running a concession stand"]),
                        ("school_high", .9, ["helping with a team or club", "running a concession stand"]),
                        ("after_school", 1.0, ["helping with homework hour", "supervising games"]),
                        ("head_start", .4, ["helping in a classroom", "reading to the children"]),
                        ("youth_sports", 1.5, ["coaching practice", "working the field and the snack table", "keeping score"])],
    "social_service": [("food_pantry", 3.0, ["packing boxes", "handing out food", "greeting neighbors at the line"]),
                       ("food_bank", 2.0, ["sorting donations", "packing boxes", "loading a truck"]),
                       ("vita", 2.0, ["greeting taxpayers and checking documents", "preparing returns", "answering phones"]),
                       ("shelter", 1.0, ["serving a meal", "sorting clothing donations"]),
                       ("thrift", 1.0, ["sorting donations", "working the register"]),
                       ("community_action", .5, ["helping with intake"])],
    "health_seniors": [("senior_center", 2.0, ["driving home-delivered meals", "serving lunch", "calling a bingo game"]),
                       ("hospice", 1.0, ["sitting with a patient", "helping the volunteer coordinator"]),
                       ("hospital", 1.5, ["staffing the volunteer desk", "escorting visitors"]),
                       ("free_clinic", .5, ["checking in patients"])],
    "civic_other": [("nonprofit", 3.0, ["helping with a mailing", "working an event", "helping with a build day", "tutoring a reading student"]),
                    ("library", 1.0, ["shelving and helping at the desk"]),
                    ("parks", 1.0, ["working a clean-up day"]),
                    ("museum", .5, ["greeting visitors"]),
                    ("farmers_market", .5, ["working the market table"])]}

# ---- relatives: (relation, age difference low, high) from the helper's age, by helper age band
KIN_N = [(0, .34), (1, .30), (2, .20), (3, .16)]
KIN_REL = {"parent": (20, 45), "child": (-45, -20), "sibling": (-8, 8), "grandparent": (40, 70), "grandchild": (-70, -40),
           "nibling": (-35, -10), "aunt_uncle": (10, 35)}   # the relative's age minus the helper's, low and high
KIN_WEIGHTS = [(25, [("parent", .30), ("sibling", .30), ("grandparent", .25), ("aunt_uncle", .15)]),
               (45, [("parent", .27), ("sibling", .30), ("nibling", .25), ("child", .05), ("grandparent", .08), ("aunt_uncle", .05)]),
               (65, [("parent", .15), ("sibling", .25), ("nibling", .15), ("child", .22), ("grandchild", .18), ("aunt_uncle", .05)]),
               (200, [("child", .35), ("sibling", .22), ("grandchild", .30), ("nibling", .08), ("parent", .05)])]
KIN_WORD = {"parent": ("mother", "father"), "child": ("daughter", "son"), "sibling": ("sister", "brother"), "grandparent": ("grandmother", "grandfather"),
            "grandchild": ("granddaughter", "grandson"), "nibling": ("niece", "nephew"), "aunt_uncle": ("aunt", "uncle")}

# Each task is (text, test). The draw picks from the list exactly as before, so the help streams and every record's fields
# stay where they were; the test then checks the task against the record's own time, travel mode, age and day, and a task
# that does not fit is swapped for one that does (_fit_task, no draw). The text names one person with "her" or "him",
# not "them" (the U7 review counted 934 records with "them" for one named child, 365 rides on walks, 313 school
# pickups outside the afternoon; v2 run record).
_SCHOOLKID = lambda x: x["school"] and x["age"] >= 5
_DRIVES = lambda x: x["mode"] == "car" and not x["vision"]
HOH_CHILD_TASKS = [("picking {o} up from school and keeping {o} until {p} parent got home", lambda x: _SCHOOLKID(x) and 840 <= x["rt"] <= 1050),
                   ("watching {o} after school", lambda x: _SCHOOLKID(x) and 840 <= x["rt"] <= 1080),
                   ("watching {o} for the evening", lambda x: 960 <= x["rt"] <= 1320),
                   ("taking {o} to practice", lambda x: x["age"] >= 5 and 870 <= x["rt"] <= 1170),
                   ("getting {o} fed and into homework", lambda x: x["age"] >= 5 and x["school_night"] and 900 <= x["rt"] <= 1230)]
HOH_CHILD_ANY = [("watching {o} for the morning", lambda x: x["rt"] < 720), ("watching {o} for the afternoon", lambda x: 720 <= x["rt"] < 1020),
                 ("watching {o} for the evening", lambda x: x["rt"] >= 960), ("watching {o} for a few hours", lambda x: True)]
HOH_ADULT_TASKS = [("a ride to work", lambda x: _DRIVES(x) and x["q_works"]), ("a ride to the store", lambda x: _DRIVES(x) and 420 <= x["rt"] <= 1260),
                   ("moving furniture", lambda x: 480 <= x["rt"] <= 1200), ("a car problem", lambda x: x["q_car"]), ("filling in a form", lambda x: True),
                   ("cooking a meal", lambda x: True), ("grocery shopping", lambda x: 420 <= x["rt"] <= 1260), ("a repair", lambda x: 420 <= x["rt"] <= 1260)]
HOH_ADULT_ANY = [("help around the house", lambda x: True), ("filling in a form", lambda x: True), ("cooking a meal", lambda x: True)]
NBR_CHILD_TASKS = [("a school pickup", lambda x: _SCHOOLKID(x) and 840 <= x["rt"] <= 1080), ("an hour of minding", lambda x: True),
                   ("a ride home from practice", lambda x: _DRIVES(x) and x["age"] >= 5 and 900 <= x["rt"] <= 1230),
                   ("dinner and a ride", lambda x: _DRIVES(x) and 990 <= x["rt"] <= 1260)]
NBR_CHILD_ANY = [("an hour of minding", lambda x: True)]
NBR_ADULT_TASKS = [("a ride to an appointment", lambda x: _DRIVES(x) and 450 <= x["rt"] <= 1050), ("a ride to the pharmacy", lambda x: _DRIVES(x) and 480 <= x["rt"] <= 1260),
                   ("carrying groceries in", lambda x: True), ("yard work", lambda x: 420 <= x["rt"] <= 1140), ("looking in on {o}", lambda x: True),
                   ("a phone problem", lambda x: True), ("a form to fill in", lambda x: True), ("a small repair", lambda x: 420 <= x["rt"] <= 1260)]
NBR_ADULT_ANY = [("looking in on {o}", lambda x: True), ("a phone problem", lambda x: True), ("a form to fill in", lambda x: True)]
ELDER_TASKS = [("meals and medications", lambda x: True), ("a ride and an errand", _DRIVES), ("sorting pills and paying bills", lambda x: True),
               ("housework and laundry", lambda x: True), ("keeping company and a check on how {s} is doing", lambda x: True)]
ELDER_ANY = [("an errand", lambda x: True), ("meals and medications", lambda x: True)]
# a "neighbor" more than this many miles there and back is called a friend: the run has no street map, so a tie drawn from the
# rest of the district can be miles away (U7: inner suburbs up to 8.4 miles), and ATUS counts friends and neighbors together
NBR_MILES = 5.0


def _pro(q, text):
    f = getattr(q, "sex", "") == "F"
    return text.format(o="her" if f else "him", p="her" if f else "his", s="she" if f else "he")


def _facts(sim, p, q, rt, mode):
    cal = sim.cal
    return {"rt": rt, "mode": mode, "vision": p.dis == "vision", "age": q.age, "school": bool(cal.get("school_day")) and cal["weekday"] and not cal["holiday"],
            "school_night": cal["dow"] in (0, 1, 2, 3, 6) and not cal["holiday"], "q_works": bool(getattr(q, "works", False)), "q_car": q.hh.vehicles > 0}


def _fit_task(task, alts, x, q):
    """The drawn task if it fits the record, else the first alternative that does, starting from a place the record fixes (no draw)."""
    text, ok = task
    if ok(x):
        return _pro(q, text)
    n = len(alts)
    k = (x["rt"] + x["age"]) % n
    for i in range(n):
        text, ok = alts[(k + i) % n]
        if ok(x):
            return _pro(q, text)
    return _pro(q, alts[-1][0])


def _band(age, table):
    for i in range(len(AGE_BANDS) - 1):
        if AGE_BANDS[i] <= age < AGE_BANDS[i + 1]:
            return table[i]
    return table[-1]


class HelpState:
    """Standing help ties and flags. Built once per run, on streams of their own."""

    def __init__(self):
        self.vol = set()            # pids flagged as volunteers this year
        self.nbr = {}               # pid -> "yes" | "frequent"
        self.kin = {}               # pid -> [(person, relation word)] relatives in other households
        self.nbr_hh = {}            # pid -> [Household] households nearby
        self.nbr_rev = {}           # hid -> [Person] who list that household
        self.elder = []             # (helper, parent person, kin bool): the new cross-household eldercare ties
        self.elder_by = {}          # helper pid -> [(parent pid, "kin" | "friend")]
        self.w = []                 # per person weights, set by prepare()
        self.sums = (0.0, 0.0, 0.0)


def _pick_weighted(r, table):
    return draw_table(r.random(), table)


def build_ties(sim):
    """Kin ties, neighbor ties, yearly flags and the new eldercare ties, all on the "help" streams."""
    seed = sim.cfg["RANDOM_SEED"]
    st = HelpState()
    sim.help = st
    persons = [p for p in sim.persons if not p.hh.gq]
    by_da = {}
    for p in persons:
        by_da.setdefault(p.hh.district, {}).setdefault(p.age, []).append(p)
    dist_w = [(d, DSHARE[d]) for d in DISTRICTS]
    tot = sum(w for _, w in dist_w)
    dist_w = [(d, w / tot) for d, w in dist_w]

    # ---------- yearly flags
    r = side_rng(seed, "help", "flags")
    by_type = sim.cfg.get("HELP_BY_HOUSEHOLD")
    fv = fn = cv = cn = lambda p: 1.0
    if by_type:
        fv = lambda p: CEV_VOL.get(p.hh.htype, CEV_ALL[0]) / CEV_ALL[0]
        fn = lambda p: CEV_NBR.get(p.hh.htype, CEV_ALL[1]) / CEV_ALL[1]
        # scale within each age group to CEV 2025's shares by age (volunteering 31.7% at 16-54 and 28.8% at 55+, neighbor help
        # 50.2% and 61.0%), so the household factor moves people within an age group and the age gap stays the survey's.
        # No draw is used, so the stream is unchanged.
        young = [p for p in sim.persons if 16 <= p.age < 55]
        old = [p for p in sim.persons if p.age >= 55]
        sv = {k: CEV_AGE[k][0] / 100 * len(g) / max(1e-9, sum((VOL_FLAG[k]) * fv(p) for p in g)) for k, g in (("young", young), ("old", old))}
        sn = {k: CEV_AGE[k][1] / 100 * len(g) / max(1e-9, sum(NBR_FLAG * fn(p) for p in g)) for k, g in (("young", young), ("old", old))}
        cv = lambda p: sv["young" if p.age < 55 else "old"]
        cn = lambda p: sn["young" if p.age < 55 else "old"]
    # The household factors reuse each person's draw, so the stream is the same as U5's. The neighbor ties are still built for
    # the people U5 flagged (tie_set) and are what a sick child's cover and money from friends look to; people the factor adds
    # get ties of their own from a separate stream, used only by the day's neighbor help. That keeps the factor from moving the
    # sick-child cover, which runs before the day and would redraw it (and the hand-written sample with it).
    r_extra = side_rng(seed, "help", "flags", "household")
    tie_set, extra = set(), []
    for p in sim.persons:
        if p.age < 16:
            continue
        if r.random() < min(.95, (VOL_FLAG["young"] if p.age < 55 else VOL_FLAG["old"]) * fv(p) * cv(p)):
            st.vol.add(p.pid)
        u = r.random()
        if u < NBR_FLAG:
            tie_set.add(p.pid)
            freq = r.random() < NBR_FREQUENT
        else:
            freq = None
        if u < min(.95, NBR_FLAG * fn(p) * cn(p)):
            if freq is None:
                freq = r_extra.random() < NBR_FREQUENT
                extra.append(p)
            st.nbr[p.pid] = "frequent" if freq else "yes"

    # ---------- relatives in other households
    r = side_rng(seed, "help", "kin")
    for p in sim.persons:
        if p.age < 15 or p.hh.gq:
            continue
        n = _pick_weighted(r, KIN_N)
        if not n:
            continue
        rels = next(t for lim, t in KIN_WEIGHTS if p.age < lim)
        out = []
        for _ in range(n):
            rel = _pick_weighted(r, rels)
            lo, hi = KIN_REL[rel]
            d = p.hh.district if r.random() < .6 else _pick_weighted(r, dist_w)
            for _try in range(8):
                age = p.age + r.randint(lo, hi)
                lst = by_da.get(d, {}).get(age)
                if not lst:
                    continue
                q = lst[r.randrange(len(lst))]
                if q.hh is p.hh or any(q is o for o, _ in out):
                    continue
                out.append((q, KIN_WORD[rel][0 if q.sex == "F" else 1]))
                break
        if out:
            st.kin[p.pid] = out

    # ---------- neighbors: households of the same district, mostly from the same cluster of 40 (the sim has no street map;
    # a cluster stands in for a block until addresses are assigned from households.csv)
    r = side_rng(seed, "help", "neighbors")
    hh_by_d = {}
    for H in sim.households:
        if not H.gq:
            hh_by_d.setdefault(H.district, []).append(H)
    pos = {}
    for d, lst in hh_by_d.items():
        for i, H in enumerate(lst):
            pos[H.hid] = i
    def ties(p, r, rev):
        lst = hh_by_d.get(p.hh.district)
        if not lst or len(lst) < 8:
            return
        n = _pick_weighted(r, [(2, .3), (3, .3), (4, .25), (5, .15)])
        c0 = (pos[p.hh.hid] // 40) * 40
        got = []
        for _ in range(n * 12):
            if len(got) >= n:
                break
            H = lst[min(len(lst) - 1, c0 + r.randrange(40))] if r.random() < .7 else lst[r.randrange(len(lst))]
            if H is p.hh or H in got:
                continue
            got.append(H)
        if len(got) < 2:
            return
        st.nbr_hh[p.pid] = got
        if rev:
            for H in got:
                st.nbr_rev.setdefault(H.hid, []).append(p)

    for p in sim.persons:
        if p.pid in tie_set and not p.hh.gq:
            ties(p, r, True)
    r = side_rng(seed, "help", "neighbors", "household")
    for p in extra:
        if not p.hh.gq:
            ties(p, r, False)

    # ---------- new cross-household eldercare ties (D5)
    r = side_rng(seed, "help", "elder")
    want = int(round(ELDER_TIES * sim.scale))
    parents = []
    for H in sim.households:
        if H.gq or len(H.members) > 2 or any(m.age < 70 for m in H.members):
            continue
        parents += [m for m in H.members if not m.inpatient]
    r.shuffle(parents)
    taken, per_parent = set(), {}
    helpers_by_d = {}
    for p in persons:
        if 30 <= p.age <= 79 and p.dis == "none" and not p.care_for and not p.inpatient:
            helpers_by_d.setdefault(p.hh.district, {}).setdefault(p.age, []).append(p)
    i = 0
    while len(st.elder) < want and parents and i < len(parents) * 3:
        c = parents[i % len(parents)]
        i += 1
        if per_parent.get(c.pid, 0) >= 2 or (i > len(parents) and per_parent.get(c.pid, 0) >= 1 and r.random() < .5):
            continue
        kin = r.random() >= sim.cfg.get("ELDER_NONKIN", ELDER_NONKIN)
        d = c.hh.district if r.random() < (.6 if kin else .8) else _pick_weighted(r, dist_w)
        lo, hi = (max(45, c.age - 45), min(70, c.age - 20)) if kin else (30, 79)
        if lo > hi:
            continue
        pool = helpers_by_d.get(d, {})
        h = None
        for _try in range(10):
            lst = pool.get(r.randint(lo, hi))
            if not lst:
                continue
            q = lst[r.randrange(len(lst))]
            if q.pid in taken or q.hh is c.hh:
                continue
            h = q
            break
        if h is None:
            continue
        taken.add(h.pid)
        per_parent[c.pid] = per_parent.get(c.pid, 0) + 1
        st.elder.append((h, c, kin))
        st.elder_by.setdefault(h.pid, []).append((c.pid, "kin" if kin else "friend"))
    prepare(sim)
    return st


def prepare(sim):
    """Per person weights for the day's draws, and their sums for the calibration."""
    st = sim.help
    kin_only_n = 0.0
    w = []
    sh = sn = sv = 0.0
    for p in sim.persons:
        if p.age < 15 or p.hh.gq or p.inpatient:
            w.append((p, 0.0, 0.0, 0.0))
            continue
        ha = _band(p.age, HELP_AGE)
        if sim.cfg.get("HELP_BY_HOUSEHOLD"):
            t = ATUS_HELP_TYPE["young" if p.age < 65 else "old"]
            hf = t.get(p.hh.htype, t["_all"]) / t["_all"]
        else:
            hf = 1.0
        wh = ha * hf * (0.7 if p.dis != "none" else 1.0) * (CHILD_TIE_PEOPLE if any(q.age < 16 for q, _ in st.kin[p.pid]) else 1.0) if p.pid in st.kin else 0.0
        fl = st.nbr.get(p.pid)
        wn = ha * (FREQUENT_RELATIVE_RATE if fl == "frequent" else 1.0) if (fl and p.pid in st.nbr_hh) else 0.0
        wv = _band(p.age, VOL_AGE) if p.pid in st.vol else 0.0
        w.append((p, wh, wn, wv))
        sh, sn, sv = sh + wh, sn + wn, sv + wv
    st.w, st.sums = w, (sh, sn, sv)
    st.n15 = sum(1 for p in sim.persons if p.age >= 15 and not p.hh.gq)


# ------------------------------------------------------------------------------------------------ the day
def _prefs(profile, boost_child_afternoon=False):
    out = []
    for h, wt in sorted(profile.items()):
        if boost_child_afternoon and 14 <= h <= 18:
            wt *= 3.0
        out.append((h * 60, h * 60 + 60, wt))
    return out


def _dur(rng, mean, sigma=.5, lo=15, hi=360):
    return int(min(hi, max(lo, rng.lognormvariate(math.log(mean) - sigma * sigma / 2, sigma))))


def _day_type(cal):
    if not cal["weekday"] or cal["holiday"]:
        return "weekend", ("sat" if (cal["dow"] != 6) else "sun")
    return "weekday", "wk"


def run_day(sim):
    st = getattr(sim, "help", None)
    if st is None or not sim.cfg.get("HELP_JOBS", True):
        return 0
    seed, iso = sim.cfg["RANDOM_SEED"], sim.cal["iso"]
    saved = sim.rng, sim.trng
    sim.rng = side_rng(seed, "help", "day", iso, sim.cfg["WEATHER"])
    sim.trng = side_rng(seed, "help", "text", iso)
    start = sim.help_start = len(sim.rows)
    try:
        _day(sim, st)
    finally:
        sim.rng, sim.trng = saved
    return len(sim.rows) - start


def _trip(sim, p, H, d_to, near_walk=False, to=None):
    """(round-trip miles, mode, one-way minutes, friction tags)."""
    rng = sim.rng
    if near_walk:
        miles = round(rng.uniform(.2, .8), 1)
        return miles, "walk", int(miles / 2 * 19) + 2, []
    miles, mode, mins, tfr = sim.trip(p, H, H.district, d_to, to=to)
    return miles, mode, mins, tfr


def _failed(sim, p, H, target, kind, ben, tasks, why=None):
    rng = sim.rng
    if why is None:
        why = "work ran long and there was no time left to get there" if p.works else "the day filled up and there was no time left to get there"
    sim.emit(rng.randint(720, 1200), "failed_attempt", "community" if not kind.startswith("caregiving") else "care_and_household", kind, p, H, p,
             target, ben=ben, channel="phone", tmin=rng.randint(5, 15), outcome="rescheduled",
             fr=("caregiving_conflict", "schedule_volatility") if p.works else ("caregiving_conflict",),
             lens=("community", "family_care") if not kind.startswith("caregiving") else ("family_care",),
             ctx=dict(tasks=tasks, reason=why))


def _day(sim, st):
    rng, cal = sim.rng, sim.cal
    prof_key, dkey = _day_type(cal)
    hday, vday = HELP_DAY[dkey], VOL_DAY[dkey]
    pmap = {p.pid: p for p in sim.persons}
    school_day = cal.get("school_day")
    sh, sn, sv = st.sums
    n15 = max(1, st.n15)

    # ---- links: the other adult in a pickup a parent arranged with someone else (design section 6)
    n_link = 0
    oid_name = {o.oid: o.name for o in sim.orgs}
    link_rows = [(i, r) for i, r in enumerate(sim.rows) if r[3] == "care_and_household.pickup_arranged_with_someone_else" and r[2] == "non_monetary_job"]
    link_hoh = link_nbr = 0
    for i, row in link_rows:
        a, kid = pmap.get(row[5]), pmap.get(row[9])
        if a is None or kid is None:
            continue
        kin = [q for q, _ in st.kin.get(a.pid, ()) if q.age >= 18 and q.age <= 75 and not q.inpatient and not q.hh.gq]
        nb = [q for q in st.nbr_rev.get(a.hh.hid, ()) if q.age >= 18 and not q.inpatient]
        for H2 in st.nbr_hh.get(a.pid, ()):
            nb += [m for m in H2.members if m.age >= 18 and m.age <= 75 and not m.inpatient]
        if not kin and not nb:
            continue
        use_kin = bool(kin) and (not nb or rng.random() < _ks(sim, "link_kin", .45))
        q = rng.choice(kin if use_kin else nb)
        if sim.cfg.get("NIGHT_STUDENTS"):       # kid.shift is then a job, after school
            s, e = sim.school_hours.get(kid.pid, (480, 900))
        else:
            s, e = kid.shift[0] if kid.shift else (480, 900)
        dur = rng.randint(15, 40)
        t = sim.slot(q, dur + 10, ((e - 15, e + 50, 1.0),), e - 15, e + 60)
        if t is None:
            continue
        near = (not use_kin) and q.hh.district == a.hh.district and rng.random() < .55
        miles, mode, mins, tfr = _trip(sim, q, q.hh, a.hh.district, near, to=a.hh)
        school = row[8]
        kind = "help_other_household" if use_kin else "neighbor_help"
        idx = sim.emit(t + min(mins, 50) // 2, "non_monetary_job", "community", kind, q, q.hh, q, a, ben=kid, tmin=dur, miles=miles, mode=mode, fr=tfr,
                       lens=("community", "family_care"), related=i,
                       ctx=dict(who=("a relative's child" if use_kin else "a neighbor's child" if miles <= NBR_MILES else "a friend's child"), tasks="a school pickup that a parent could not make", age=kid.age,
                                school=oid_name.get(school, "the school")))
        n_link += 1
        link_hoh += use_kin
        link_nbr += not use_kin
    st.last_links = (link_hoh, link_nbr)

    # ---- people who help relatives, help neighbors or volunteer
    k_hoh = _ks(sim, "hoh_share", HOH_SHARE) * n15 / sh if sh else 0.0
    k_nbr = max(0.0, _ks(sim, "nbr_share", NBR_SHARE) * n15 - link_nbr) / sn if sn else 0.0
    k_vol = VOL_SHARE * n15 / sv if sv else 0.0
    fail_ran_long = .07      # a worker whose shift runs long loses the help (failed_attempt: caregiving_conflict, schedule_volatility)
    for p, wh, wn, wv in st.w:
        if not (wh or wn or wv) or p.inpatient or p.absent:
            continue
        H = p.hh
        if wh and rng.random() < min(.9, k_hoh * wh * hday):
            _hoh(sim, st, p, H, prof_key, school_day, fail_ran_long)
        if wn and rng.random() < min(.9, k_nbr * wn * hday):
            _nbr(sim, st, p, H, prof_key, fail_ran_long)
        if wv and rng.random() < min(.9, k_vol * wv * vday):
            _vol(sim, st, p, H, prof_key, fail_ran_long)

    # ---- new eldercare ties
    for h, c, kin in st.elder:
        if rng.random() > ELDER_DAILY * hday or c.inpatient or h.inpatient or h.absent:
            continue
        _elder(sim, st, h, c, kin, prof_key)

    if sim.cfg.get("SICK_CHILD_COVER"):
        _covers(sim, st)
    if sim.cfg.get("FAMILY_MONEY"):
        _family_money(sim, st)


# ---- money from family and friends after a bill shortfall (design 3.5, PE-10; plan "U5 follow-ups").
# Switch: FAMILY_MONEY, on from Dec 23 (simulate.py --no-family-money). It adds records: ids after them move, and the hand-written text must be remapped
# (tools/remap_overrides.py). E107: 22% of households short on a bill in a month get money from family or friends, 27%
# without a $500 cushion and 11% with one. Applied once a day to each household with a shortfall record. A short household
# is short on about 2.8 days of a month, so the monthly shares, used as daily chances, gave 39.6% on the March 2027 month
# run; the daily chances are the monthly ones times .485, fitted on that run to bring the month back to 22%.
FAMILY_MONEY = {"no_cushion": .27 * .485, "cushion": .11 * .485}
BILL_TOPS = ("housing.", "utilities.")
FAMILY_MONEY_AMT = (.5, 1.0)   # share of the unpaid part that comes back: an estimate


def _shortfalls(sim):
    """(row index, household, unpaid dollars) for each household's first bill shortfall of the day."""
    seen, out = set(), []
    for i, r in enumerate(sim.rows):
        if "insufficient_funds" not in r[27].split(";"):
            continue
        bill = r[2] == "bill_payment" and r[26] == "partial" or r[2] == "failed_attempt" and r[3].startswith(BILL_TOPS)
        if not bill or not r[6] or r[6] in seen:
            continue
        seen.add(r[6])
        unpaid = max(0.0, r[13] - r[14] - r[15])
        out.append((i, r[6], unpaid))
    return out


def _family_money(sim, st):
    rng = sim.rng
    hmap = {H.hid: H for H in sim.households}
    kin_rev = kin_by_household(sim)
    n = 0
    for i, hid, unpaid in _shortfalls(sim):
        H = hmap.get(hid)
        if H is None or unpaid < 5:
            continue
        liquid = sum((W.bank or 0.0) + W.savings + W.cash for W in H.wallets)
        if rng.random() >= FAMILY_MONEY["cushion" if liquid >= 500 else "no_cushion"]:
            continue
        givers = [q for q in kin_rev.get(hid, ()) if q.age >= 18 and not q.inpatient and q.wallet is not None and (q.wallet.bank or 0) > 50]
        fam = bool(givers)
        if not givers:
            givers = [q for q in st.nbr_rev.get(hid, ()) if q.age >= 18 and not q.inpatient and q.wallet is not None and (q.wallet.bank or 0) > 50]
        if not givers:
            continue
        g = rng.choice(givers)
        r = next((m for m in H.adults if not m.inpatient), None)
        if r is None:
            continue
        amt = round(min(g.wallet.bank * .5, max(20.0, unpaid * rng.uniform(*FAMILY_MONEY_AMT))) / 5) * 5
        if amt < 10:
            continue
        t = min(1380, max(sim.rows[i][1], 450) + rng.randint(20, 300))     # an overnight autopay shortfall is answered after breakfast
        g.wallet.take("p2p_app", amt)
        sim.credit(r.wallet, amt, "bank")
        why = "help with a bill my %s came up short on" % ("relative" if fam else "friend")
        sim.emit(t, "transfer", "money_services", "p2p_transfer", g, g.hh, g, r, ben=r, channel="app", method="p2p_app", gross=amt, user=amt, tmin=2,
                 lens=("community", "family_care") if fam else ("community",), related=i, ctx=dict(why=why, amt="%.2f" % amt, org="a payment app"))
        n += 1
    st.last_family_money = n
    return n


def kin_by_household(sim):
    """hid -> the people in other households who count someone there among their relatives."""
    st = sim.help
    if getattr(st, "kin_rev", None) is None:
        st.kin_rev = {}
        pmap = {p.pid: p for p in sim.persons}
        for pid, lst in st.kin.items():
            for q, word in lst:
                st.kin_rev.setdefault(q.hh.hid, []).append(pmap[pid])
    return st.kin_rev


# ---- a sick child covered by a relative or neighbor, so the parent can work (design section 6; plan "U5 follow-ups").
# With SICK_CHILD_COVER (on by default from Dec 23; simulate.py --no-sick-child-cover), day_c asks cover_sick_child before a parent stays home. COVER_SHARE is an estimate (no
# source counts how often a grandparent or neighbor takes a sick child); the evidence run reports how far
# stayed_home_with_sick_child and missed_shift_for_sick_child fall.
COVER_SHARE = .30


def cover_sick_child(sim, H, kid, r):
    """A relative or neighbor who is free today to watch a sick child in household H, or None. r: the cover stream."""
    st = getattr(sim, "help", None)
    if st is None:
        return None
    kin = [q for q in kin_by_household(sim).get(H.hid, ()) if q.age >= 35 and not q.works and not q.inpatient and q.dis == "none" and not q.hh.gq]
    nb = [q for q in st.nbr_rev.get(H.hid, ()) if q.age >= 18 and not q.works and not q.inpatient and q.dis == "none"]
    if not (kin or nb) or r.random() >= COVER_SHARE:
        return None
    use_kin = bool(kin) and (not nb or r.random() < .75)
    q = r.choice(kin if use_kin else nb)
    if q.pid in getattr(sim, "covering", {}):
        return None
    sim.covering = getattr(sim, "covering", {})
    sim.covering[q.pid] = (kid, use_kin, H)
    return q


def _covers(sim, st):
    rng = sim.rng
    for pid, (kid, kin, H) in sorted(getattr(sim, "covering", {}).items()):
        q = next(p for p in sim.persons if p.pid == pid)
        dur = rng.randint(300, 540)
        miles, mode, mins, tfr = _trip(sim, q, q.hh, H.district, near_walk=(not kin and q.hh.district == H.district), to=H)
        t = sim.slot(q, dur + min(mins, 50), ((420, 540, 1.0),))
        if t is None:
            continue
        tasks = _pro(kid, "watching {o} at home while {s} was sick, so {p} parent could go to work")
        sim.emit(t + min(mins, 50) // 2, "non_monetary_job", "community", "help_other_household" if kin else "neighbor_help", q, q.hh, q, kid, ben=kid, tmin=dur,
                 miles=miles, mode=mode, fr=tfr, lens=("community", "family_care"),
                 ctx=dict(who=("a relative's child" if kin else "a neighbor's child" if miles <= NBR_MILES else "a friend's child"), tasks=tasks, age=kid.age))


def _ks(sim, key, default):
    """A HELP_KIN_SPLIT setting when the switch is on, else the U5 value."""
    return KIN_SPLIT[key] if sim.cfg.get("HELP_KIN_SPLIT") else default


def _kinword_to(c, rel):
    return "my " + rel


def _hoh(sim, st, p, H, prof_key, school_day, fail):
    rng = sim.rng
    ties = st.kin[p.pid]
    wts = [CHILD_TIE_WEIGHT if q.age < 16 else 1.0 for q, _ in ties]
    q, rel = rng.choices(ties, wts)[0]
    if q.inpatient:
        return
    child = q.age < 16
    task = rng.choice(HOH_CHILD_TASKS if child else HOH_ADULT_TASKS)
    tasks = _pro(q, task[0])
    dur = _dur(rng, DUR_MEAN["hoh_child" if child else "hoh_adult"], .5, 20, 360)
    if p.works and rng.random() < fail:
        return _failed(sim, p, H, q, "help_other_household", q, tasks)
    miles, mode, mins, tfr = _trip(sim, p, H, q.hh.district, to=q.hh)
    t = sim.slot(p, dur + min(mins, 50), _prefs(HELP_START[prof_key], child and school_day and prof_key == "weekday"))
    if t is None:
        return _failed(sim, p, H, q, "help_other_household", q, tasks)
    tasks = _fit_task(task, HOH_CHILD_ANY if child else HOH_ADULT_ANY, _facts(sim, p, q, t + min(mins, 50) // 2, mode), q)
    idx = sim.emit(t + min(mins, 50) // 2, "non_monetary_job", "community", "help_other_household", p, H, p, q, ben=q, tmin=dur, miles=miles, mode=mode,
                   fr=tfr, lens=("community", "family_care") + (("aging",) if q.age >= 65 else ()), ctx=dict(who="my " + rel, tasks=tasks, age=q.age))


def _nbr(sim, st, p, H, prof_key, fail):
    rng = sim.rng
    hhs = st.nbr_hh[p.pid]
    hh = rng.choices(hhs, [_ks(sim, "nbr_kid_household", NBR_KID_HOUSEHOLD) if any(m.age < 16 for m in x.members) else 1.0 for x in hhs])[0]
    kids = [m for m in hh.members if m.age < 16]
    adults = [m for m in hh.members if m.age >= 16 and not m.inpatient]
    if kids and (not adults or rng.random() < _ks(sim, "nbr_child_pick", .7)):
        q, child = rng.choice(kids), True
    elif adults:
        q, child = rng.choice(adults), False
    else:
        return
    task = rng.choice(NBR_CHILD_TASKS if child else NBR_ADULT_TASKS)
    tasks = _pro(q, task[0])
    dur = _dur(rng, DUR_MEAN["nbr_child" if child else "nbr_adult"], .55, 10, 300)
    if p.works and rng.random() < fail:
        return _failed(sim, p, H, q, "neighbor_help", q, tasks)
    near = hh.district == H.district and rng.random() < .75
    miles, mode, mins, tfr = _trip(sim, p, H, hh.district, near, to=hh)
    t = sim.slot(p, dur + min(mins, 50), _prefs(HELP_START[prof_key]))
    if t is None:
        return _failed(sim, p, H, q, "neighbor_help", q, tasks)
    tasks = _fit_task(task, NBR_CHILD_ANY if child else NBR_ADULT_ANY, _facts(sim, p, q, t + min(mins, 50) // 2, mode), q)
    who = "a neighbor" if miles <= NBR_MILES else "a friend"
    idx = sim.emit(t + min(mins, 50) // 2, "non_monetary_job", "community", "neighbor_help", p, H, p, q, ben=q, tmin=dur, miles=miles, mode=mode, fr=tfr,
                   lens=("community",) + (("family_care",) if child else ()) + (("aging",) if q.age >= 65 else ()),
                   ctx=dict(who=(who + "'s child" if child else who), tasks=tasks, age=q.age))


def _pick_vol_org(sim, p, H, prof_key):
    rng = sim.rng
    cal = sim.cal
    kinds = [(c, w) for c, w in VOL_KIND]
    order = []
    r0 = rng.random()
    # the draw picks a kind of organization; if none of that kind is open today (weekend school, a closed pantry), the next kind by weight
    acc, first = 0.0, 0
    for i, (c, w) in enumerate(kinds):
        acc += w
        if r0 < acc:
            first = i
            break
    order = kinds[first:] + kinds[:first]
    for cat, _ in order:
        opts = []
        for kd, w, roles in VOL_ORGS[cat]:
            if kd == "vita" and not cal["tax_season"]:
                continue
            if not any(o.open is not None for o in sim.by_kind.get(kd, ())):
                continue
            opts.append((kd, w, roles))
        if not opts:
            continue
        kd, _, roles = rng.choices(opts, [w for _, w, _ in opts])[0]
        org = sim.pick((kd,), H.district, 6.0)
        if org is not None and org.open is not None:
            return org, kd, rng.choice(roles)
    return None, None, None


def _vol(sim, st, p, H, prof_key, fail):
    rng = sim.rng
    if p.works and rng.random() < fail:
        return _failed(sim, p, H, "", "volunteering", "", "a shift", why="the workday ran long and the shift could not be made")
    for _try in range(3):
        org, kd, role = _pick_vol_org(sim, p, H, prof_key)
        if org is None:
            return
        mean = _band(p.age, VOL_HOURS_AGE) * 60 * VOL_HOURS_SCALE * (1.2 if kd in ("food_pantry", "vita") else 1.0)
        dur = _dur(rng, mean, .4, 45, 300)
        near = org.district == H.district and rng.random() < .15
        miles, mode, mins, tfr = _trip(sim, p, H, org.district, near, to=org)
        t = sim.slot(p, dur + min(mins, 50), _prefs(VOL_START[prof_key]), max(org.open, 0), org.close)
        if t is not None:
            break
    else:
        return        # no free time that fits an open organization today: no shift (nothing is recorded)
    if role.startswith("driving") and (mode != "car" or p.dis == "vision"):
        role = "packing" + role[len("driving"):]          # a volunteer who came on foot or by bus packs the meals instead (no draw)
    idx = sim.emit(t + min(mins, 50) // 2, "non_monetary_job", "community", "volunteering", p, H, p, org, tmin=dur, miles=miles, mode=mode, fr=tfr,
                   lens=("community",), ctx=dict(org=org.name, role=role))


def _elder(sim, st, p, c, kin, prof_key):
    rng = sim.rng
    H = p.hh
    task = rng.choice(ELDER_TASKS)
    tasks = _pro(c, task[0])
    dur = _dur(rng, DUR_MEAN["elder"], .45, 25, 200)
    cd = c.hh.district
    miles, mode, mins, tfr = _trip(sim, p, H, cd)
    t = sim.slot(p, dur + min(mins, 50), _prefs(ELDER_START[prof_key]))
    rel = "parent" if kin else "friend"
    if t is None or rng.random() < .05:
        sim.emit(rng.randint(720, 1200), "failed_attempt", "care_and_household", "caregiving_visit", p, H, p, c, ben=c, channel="phone", tmin=rng.randint(5, 15),
                 outcome="rescheduled", fr=("caregiving_conflict", "schedule_volatility") if p.works else ("caregiving_conflict",), lens=("family_care",),
                 ctx=dict(tasks=tasks, rel=rel, age=c.age, friend="" if kin else "1", reason="work ran long and there was no time left to get there"))
        return
    tasks = _fit_task(task, ELDER_ANY, _facts(sim, p, c, t + min(mins, 50) // 2, mode), c)
    idx = sim.emit(t + min(mins, 50) // 2, "non_monetary_job", "care_and_household", "caregiving_visit", p, H, p, c, ben=c, tmin=dur, miles=miles, mode=mode, fr=tfr,
                   lens=("family_care", "community") + (("aging",) if c.age >= 65 else ()), ctx=dict(tasks=tasks, rel=rel, age=c.age, friend="" if kin else "1"))


# ------------------------------------------------------------------------------------------------ output
def person_columns(sim):
    """The persons.csv columns the help stage adds, at the end: ({pid: [values]}, header)."""
    st = getattr(sim, "help", None)
    head = ["volunteer_year", "neighbor_helper_year", "relatives_in_other_households", "neighbor_households", "eldercare_cross_household"]
    if st is None:
        return None, head
    out = {}
    kin = st.kin
    if sim.cfg.get("HELP_GAPS"):            # relatives listed by both people (help_gaps.kin_both_ways)
        from .help_gaps import kin_both_ways
        kin = kin_both_ways(sim)
    for p in sim.persons:
        ties = ";".join("%s:%s" % (cp, k) for cp, k in st.elder_by.get(p.pid, ()))
        out[p.pid] = ["yes" if p.pid in st.vol else "no", st.nbr.get(p.pid, "no"), ";".join(q.pid for q, _ in kin.get(p.pid, ())) or "none",
                      ";".join(H.hid for H in st.nbr_hh.get(p.pid, ())) or "none", ties or "none"]
    return out, head
