"""When trust breaks, and who repairs it (trust.py, behind the TRUST switch; reference/medianville-trust-design.md).

The switch is on in the published days since decision 5.19; the comparisons here turn it off."""
import csv
import datetime as dt
import os
import re
from collections import Counter, defaultdict

import pytest

from conftest import BLOCKS, TEST_HOUSEHOLDS, read_csv
from test_checks import CHANNELS, FRICTION_TAGS, FUNDING_LEVELS, JOB_STATEMENT, LENS_TAGS, OUTCOMES, PAYMENT_METHODS, RECORD_TYPES, WHOLE_DAY, money

# existing records the stage may change, and in which columns (4 job statement, 27 frictions, 28 lens, 29 related, 30 narrative)
MAY_CHANGE = {"money_services.card_charge_dispute": {27, 28}, "money_services.scam_loss": {28, 30},
              "community.neighbor_help": {4, 28, 29, 30}, "food.snap_benefits_stolen": {28}, "money_services.scam_attempt_handled": {28}}
THEFTS = {"theft_from_home", "break_in", "car_stolen"}


def kind(r):
    return r["job_category"].split(".", 1)[1]


def trust_cfg(**k):
    from medianville_sim.config import PARAMS
    return dict(PARAMS, N_HOUSEHOLDS=TEST_HOUSEHOLDS, **dict(dict(TRUST=True, HELP_GAPS=False), **k))      # help_gaps.py runs after this stage and has its own tests


@pytest.fixture(scope="module")
def busy(tmp_path_factory):
    """A 10% city with TRUST on and the rare records made common, so one short run has all of them. Returns (sim, folder)."""
    import simulate
    from medianville_sim import trust
    out = str(tmp_path_factory.mktemp("trust10"))
    with pytest.MonkeyPatch.context() as m:
        more = {"theft_from_home": 15, "break_in": 80, "car_stolen": 120}
        m.setattr(trust, "THEFT", {k: v * more[k] for k, v in trust.THEFT.items()})
        m.setattr(trust, "SCAM", trust.SCAM * 6)
        m.setattr(trust, "CARD_FRAUD", trust.CARD_FRAUD * 4)
        m.setattr(trust, "BACK_PAY_A_YEAR", trust.BACK_PAY_A_YEAR * 500)
        for name in ("INTERRUPTED_A_DAY", "PACKAGES_A_DAY", "SAT_WITH_A_DAY", "CAME_BY_A_DAY"):
            m.setattr(trust, name, getattr(trust, name) * (30 if name == "INTERRUPTED_A_DAY" else 10))
        sim, _ = simulate.run_day(trust_cfg(), out, overrides=None, blocks_path=BLOCKS, log=lambda *a: None)
    return sim, out


@pytest.fixture(scope="module")
def rows(busy):
    return read_csv(os.path.join(busy[1], "records.csv"))


@pytest.fixture(scope="module")
def ours(rows):
    return [r for r in rows if "trust" in r["lens_tags"].split(";")]


def test_only_the_allowed_records_change(busy):
    from medianville_sim import main
    quiet = lambda *a: None
    off, on = main.simulate(main.build(trust_cfg(TRUST=False), log=quiet), log=quiet), busy[0]
    assert len(on.rows) > len(off.rows) + 50 and on.trust_start == len(off.rows)
    changed = Counter()
    for a, b in zip(off.rows, on.rows):
        cols = {i for i in range(len(a)) if a[i] != b[i]}
        if cols:
            assert cols <= MAY_CHANGE.get(a[3], set()), (a[3], cols)
            changed[a[3]] += 1
    assert changed["community.neighbor_help"] > 5


def test_every_kind_of_record_is_made(ours):
    want = THEFTS | {"fraud_alert", "card_charge_dispute", "dispute_answered", "replacement_card_set_up", "scam_loss", "scam_reported_to_bank", "scam_claim_answered",
                     "scam_interrupted", "police_report", "police_report_followup", "car_theft_claim", "car_theft_claim_paid", "pay_came_up_short", "back_pay", "neighbor_help"}
    missing = want - {kind(r) for r in ours}
    assert not missing, missing


def test_vocabularies_and_forms(rows, ours):
    for col, allowed in (("record_type", RECORD_TYPES), ("channel", CHANNELS), ("payment_method", PAYMENT_METHODS), ("outcome", OUTCOMES), ("funding_level", FUNDING_LEVELS)):
        assert {r[col] for r in ours} <= allowed, col
    for col, allowed in (("friction_tags", FRICTION_TAGS), ("lens_tags", LENS_TAGS)):
        assert {t for r in ours for t in r[col].split(";") if t} <= allowed, col
    assert all(JOB_STATEMENT.match(r["job_statement"]) for r in ours)
    ids = {r["record_id"] for r in rows}
    assert all(r["related_record_id"] in ids for r in ours if r["related_record_id"])


def test_households_reconcile(busy):
    assert all(r["reconciles"] == "yes" for r in read_csv(os.path.join(busy[1], "household_ledger.csv")))


def test_nobody_over_24_hours(busy, rows):
    load = defaultdict(float)
    for r in rows:
        if r["actor_person_id"] and r["channel"] == "in_person" and r["record_type"] != "public_service_encounter" and kind(r) not in WHOLE_DAY:
            load[r["actor_person_id"]] += money(r["time_minutes"]) + money(r["wait_minutes"])
    over = [p.pid for p in busy[0].persons if (sum(e - s for s, e in p.shift) if p.shift else 0) + load[p.pid] > 1440]
    assert not over


def test_a_car_is_gone_only_after_the_last_drive(busy):
    drives = defaultdict(int)
    for r in busy[0].rows:
        if r[25] == "car" and r[6]:
            drives[r[6]] = max(drives[r[6]], r[1])
    stolen = [r for r in busy[0].rows if r[3] == "transportation.car_stolen"]
    assert stolen and all(r[1] >= min(1410, drives[r[6]]) for r in stolen)


def test_theft_varies_only_by_kind_of_place(busy):
    from medianville_sim import trust
    f = trust.place_factors([H for H in busy[0].households if not H.gq])
    assert f["D2"] == f["D3"] == f["D4"] and f["D5"] == f["D6"]
    assert f["D1"] / f["D2"] == pytest.approx(181.6 / 96.1) and f["D5"] / f["D2"] == pytest.approx(48.3 / 96.1)
    with open(trust.__file__, encoding="utf-8") as fh:
        code = fh.read()
    assert not re.search(r"\.race|\.eth|\.hispanic|\.immigrant", code)


def test_theft_draws_meet_the_survey_ratios_in_the_long_run(busy):
    """A typed-day year has too few thefts to judge TR-05 and TR-06 closely, so draw 200,000 households the way the stage does."""
    import random
    from types import SimpleNamespace
    from medianville_sim import trust
    homes = [H for H in busy[0].households if not H.gq]
    fac, n = trust.place_factors(homes), Counter(trust.PLACE[H.district] for H in homes)
    day = SimpleNamespace(rng=random.Random(1), used=set())
    got, weights = Counter(), trust._Day.cum(fac[H.district] for H in homes)
    for _ in range(200000):
        day.used.clear()
        got[trust.PLACE[trust._Day.draw(day, homes, weights, 1)[0].district]] += 1
    rate = {p: got[p] / n[p] for p in n}
    assert 1.8 < rate["urban"] / rate["suburban"] < 1.98 and .46 < rate["rural"] / rate["suburban"] < .54


def test_the_dispute_tag_follows_the_reason(rows):
    for r in rows:
        if kind(r) == "card_charge_dispute" and r["record_type"] == "non_monetary_job":
            assert ("scam_attempt" in r["friction_tags"]) == ("a store never visited" in r["narrative"]), r["narrative"]


def test_scam_story_matches_the_payment(rows):
    words = {"debit": "debit card", "p2p_app": "payment app", "ach": "bank transfer", "cash": "cash"}
    lost = [r for r in rows if kind(r) == "scam_loss" and ", paid with " in r["narrative"]]
    assert lost and all(words[r["payment_method"]] in r["narrative"].split(", paid with ")[1] for r in lost)


def test_what_came_back_never_exceeds_what_was_lost(ours):
    for r in ours:
        if kind(r) in ("dispute_answered", "scam_claim_answered"):
            lost, back = money(r["amount_gross"]), money(r["amount_paid_by_third_party"])
            assert 0 <= back <= lost
            assert r["outcome"] == ("completed" if back == lost else "partial" if back else "declined")


def test_short_pay_points_at_its_check(rows, ours):
    by = {r["record_id"]: r for r in rows}
    short = [r for r in ours if kind(r) == "pay_came_up_short"]
    assert short
    for r in short:
        check = by[r["related_record_id"]]
        assert kind(check).startswith("paycheck_") and check["actor_person_id"] == r["actor_person_id"]
        assert 0 < money(r["amount_gross"]) <= .3501 * money(check["amount_gross"])
        assert "minimum" not in r["narrative"]


def test_words(ours):
    bad = re.compile(r"fell for|should have|thief|thieves|suspect|gang|arrest|patrol|\bviolen|robb|careless|lucky|hope", re.I)
    for r in ours:
        s = r["narrative"]
        assert not bad.search(s + r["job_statement"]), s
        assert s[0].isupper() or s[0] in "$", s
        assert "{" not in s and "  " not in s and " a a " not in s and s.endswith((".", "!")), s


def test_nothing_is_answered_on_a_sunday():
    from medianville_sim import main
    quiet = lambda *a: None
    sim = main.simulate(main.build(trust_cfg(SIM_DATE=dt.date(2027, 3, 7)), log=quiet), log=quiet)
    kinds = {r[3].split(".", 1)[1] for r in sim.rows[sim.trust_start:]}
    assert not kinds & {"dispute_answered", "scam_claim_answered", "police_report_followup", "car_theft_claim_paid", "back_pay", "replacement_card_set_up"}


def test_carried_days_reconcile(tmp_path):
    import simulate
    state = None
    for i in range(3):
        d = dt.date(2027, 3, 3) + dt.timedelta(days=i)
        out, st = str(tmp_path / d.isoformat()), str(tmp_path / ("state%d.json" % i))
        simulate.run_day(trust_cfg(SIM_DATE=d), out, state_in=state, state_out=st, overrides=None, blocks_path=None, log=lambda *a: None, carried=True)
        state = st
        assert all(r["reconciles"] == "yes" for r in read_csv(os.path.join(out, "household_ledger.csv"))), d
        assert any("trust" in r["lens_tags"] for r in read_csv(os.path.join(out, "records.csv")))


def test_targets_are_measured(busy):
    from evidence import checks
    from medianville_sim import output
    m = checks.measure_dir(busy[1], output.summarize(busy[0]))
    day = [dict(date="x", cls="x", weather="ordinary", weight=1.0, m=m)]
    with open(checks.TARGETS, newline="", encoding="utf-8") as f:
        targets = [t for t in csv.DictReader(f) if t["target_id"].startswith("TR-")]
    assert len(targets) == 10
    for t in targets:
        v = checks.year_value(t["metric"], day)
        assert v is not None and checks.verdict(t, v) != "?", t["metric"]


def test_assumptions_name_the_estimates(busy):
    from medianville_sim import context
    names = {a[0] for a in context.assumption_rows(busy[0])}
    assert {"card fraud", "scam losses", "household theft", "shorted pay", "people who step in"} <= names
