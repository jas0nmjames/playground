#!/usr/bin/env python3
"""Evidence checks: measure simulated days against sim/evidence_targets.csv (plan, sections 2 and 4).

    python3 evidence/checks.py run OUT_DIR [--households N] [--keep] [--label TEXT] [--jobs N]   simulate the typed-day set and report
    python3 evidence/checks.py measure RUN_DIR                         measure one existing output folder

`run` simulates every day in evidence/typed_days.py with the simulator in sim/, measures each day,
and writes to OUT_DIR:
    <date>/summary.md, <date>/metrics.json    per day (the large CSVs are deleted unless --keep)
    typed_day_metrics.csv                      one row per day and metric
    evidence_checks.md                         every target against the weighted year

The checks only read the simulator's output; they change nothing the simulator generates. They are
written to their own file rather than into summary.md so that v1 still reproduces byte for byte.
"""
import csv
import datetime as dt
import json
import os
import shutil
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
SIM_DIR = os.path.dirname(HERE)
for p in (SIM_DIR, HERE):
    if p not in sys.path:
        sys.path.insert(0, p)
import typed_days  # noqa: E402

TARGETS = os.path.join(SIM_DIR, "evidence_targets.csv")

ABSENT_KINDS = {  # T14: jobs the plan lists as truly absent, matched by substring of job_category
    "car_disabled_by_lender": "car_disabled_by_lender",
    "direct_express_failure": "direct_express",
    "called_in_on_day_off": "called_in",
    "snap_interview_call": "snap_interview",
}


def kind(r):
    return r["job_category"].split(".", 1)[1]


def money(s):
    return float(s) if s else 0.0


REPLACEMENT_RATE = 36.14   # dollars an hour for volunteer and help time (E106); an estimate, reported after the hours (D7)
# Task wages where the task is clear (plan 2.5; OEWS May 2025 medians, sources/derived/oews_task_wages_2025.csv, E184, A):
# help with a child is childcare workers' wage, a ride is shuttle drivers and chauffeurs', care of an older adult on a visit
# is home health and personal care aides'. Other help to adults and organizational volunteering keep $36.14, an average
# replacement cost by construction. These are wages for paid work, not what the help is worth to the people helped.
TASK_WAGE = {"child": 16.82, "ride": 17.93, "eldercare": 17.21}


def task_rate(r, age):
    """Dollars an hour for one completed help or volunteering record, by task (TASK_WAGE), else REPLACEMENT_RATE."""
    kd = kind(r)
    if kd == "caregiving_visit":
        return TASK_WAGE["eldercare"]
    if kd in ("help_other_household", "neighbor_help"):
        if age.get(r["beneficiary_person_id"], 99) < 16:
            return TASK_WAGE["child"]
        if "a ride to" in r["narrative"]:
            return TASK_WAGE["ride"]
    return REPLACEMENT_RATE
HELP_JOBS = ("caregiving_visit", "help_other_household", "neighbor_help", "mutual_aid")   # the jobs that count as help to another household
VOL_BANDS = ((15, 19), (20, 24), (25, 34), (35, 44), (45, 54), (55, 64), (65, 200))
WEEKEND_CLASSES = ("holiday_major", "holiday_minor", "saturday", "sunday")
# Help metrics pooled over the typed days that are Monday-Friday and not holidays (design section 7 states them for a weekday).
HELP_POOLED = ("help_hours_pp", "help_share", "help_hours_per_helper", "vol_hours_pp", "vol_share", "vol_u_shape")


def _est_travel_minutes(miles, mode):
    """Round-trip travel minutes from a record's travel_miles and travel_mode (the engine's trip model)."""
    base = miles / 2.0
    return 2 * min({"car": base * 2.1 + 4, "transit": base * 4.6 + 14, "walk": base * 19, "bike": base * 6 + 3}.get(mode, base * 2.1 + 12), 75)


def measure_help(records, persons):
    """Help to other households and volunteering (design sections 2, 4 and 5, targets PE-01 to PE-12)."""
    m = {}
    if not persons:
        return m
    age = {p["person_id"]: int(p["age"]) for p in persons}
    hh = {p["person_id"]: p["household_id"] for p in persons}
    n15 = sum(1 for a in age.values() if a >= 15)
    n16 = sum(1 for a in age.values() if a >= 16)
    hours, helpers = 0.0, set()
    vol_hours, volunteers = 0.0, set()
    band_h = [0.0] * len(VOL_BANDS)
    band_n = [0] * len(VOL_BANDS)
    for a in age.values():
        for i, (lo, hi) in enumerate(VOL_BANDS):
            if lo <= a <= hi:
                band_n[i] += 1
    for r in records:
        if r["record_type"] != "non_monetary_job" or r["outcome"] != "completed":
            continue
        kd = kind(r)
        if kd in HELP_JOBS:
            trav = _est_travel_minutes(money(r["travel_miles"]), r["travel_mode"])
            hours += (money(r["time_minutes"]) + trav) / 60.0
            helpers.add(r["actor_person_id"])
        elif kd == "volunteering":
            h = money(r["time_minutes"]) / 60.0
            vol_hours += h
            volunteers.add(r["actor_person_id"])
            a = age.get(r["actor_person_id"], 0)
            for i, (lo, hi) in enumerate(VOL_BANDS):
                if lo <= a <= hi:
                    band_h[i] += h
    m["people_15plus"] = n15
    m["help_hours"] = round(hours, 1)
    m["helpers"] = len(helpers)
    m["help_hours_pp"] = round(hours / n15, 4) if n15 else 0
    m["help_share"] = round(len(helpers) / n15, 4) if n15 else 0
    m["help_hours_per_helper"] = round(hours / len(helpers), 3) if helpers else 0
    m["vol_hours"] = round(vol_hours, 1)
    m["volunteers"] = len(volunteers)
    m["vol_hours_pp"] = round(vol_hours / n15, 4) if n15 else 0
    m["vol_share"] = round(len(volunteers) / n15, 4) if n15 else 0
    for i, (lo, hi) in enumerate(VOL_BANDS):
        m["vol_hours_%d_%s" % (lo, hi if hi < 200 else "up")] = round(band_h[i], 2)
        m["people_%d_%s" % (lo, hi if hi < 200 else "up")] = band_n[i]
    m["vol_u_shape"] = _u_shape(m)
    # persons.csv: the yearly flags and the eldercare ties
    flags = [p for p in persons if int(p["age"]) >= 16]
    m["volunteer_year_share"] = round(sum(1 for p in flags if p.get("volunteer_year") == "yes") / len(flags), 4) if flags else 0
    m["neighbor_helper_year_share"] = round(sum(1 for p in flags if p.get("neighbor_helper_year", "no") != "no") / len(flags), 4) if flags else 0
    prov, cross, new_n, new_friend = set(), set(), 0, 0
    for p in persons:
        pid = p["person_id"]
        targets = [] if p["caregiver_for"] == "none" else p["caregiver_for"].split(";")
        for t in targets:
            if age.get(t, 0) >= 65:
                prov.add(pid)
                if hh.get(t) != p["household_id"]:
                    cross.add(pid)
        extra = p.get("eldercare_cross_household", "none")
        if extra not in ("none", ""):
            for t in extra.split(";"):
                prov.add(pid)
                cross.add(pid)
                new_n += 1
                new_friend += t.endswith(":friend")
    m["eldercare_providers"] = len(prov)
    m["eldercare_cross_share"] = round(len(cross) / len(prov), 4) if prov else 0
    m["eldercare_nonrelative_share"] = round(new_friend / new_n, 4) if new_n else 0
    m["help_records"] = sum(1 for r in records if r["job_category"].startswith("community."))
    m["help_counterpart_records"] = sum(1 for r in records if r["job_category"].startswith("community.") and r["related_record_id"])
    m["help_replacement_value"] = round(sum(money(r["time_minutes"]) for r in records if r["record_type"] == "non_monetary_job"
                                            and r["outcome"] == "completed" and (kind(r) in HELP_JOBS or kind(r) == "volunteering")) / 60.0 * REPLACEMENT_RATE, 0)
    m["help_replacement_value_task"] = round(sum(money(r["time_minutes"]) / 60.0 * task_rate(r, age) for r in records if r["record_type"] == "non_monetary_job"
                                                 and r["outcome"] == "completed" and (kind(r) in HELP_JOBS or kind(r) == "volunteering")), 0)
    # every eldercare pair (care_for to someone 65+ plus the added ties), and the share to a non-relative: the older care_for
    # ties carry no kinship and are counted as relatives, so this is the city's floor (plan 2.5, eldercare 11% or 24%)
    pairs = sum(1 for p in persons for t in ([] if p["caregiver_for"] == "none" else p["caregiver_for"].split(";")) if age.get(t, 0) >= 65) + new_n
    m["eldercare_pairs"] = pairs
    m["eldercare_nonrelative_share_all"] = round(new_friend / pairs, 4) if pairs else 0
    return m


def _u_shape(m):
    """1 if volunteering by age is U-shaped (15-19 and 65+ above 0.15 hours per person, 25-34 below 0.07), else 0."""
    def pp(lo, hi):
        n = m.get("people_%d_%s" % (lo, hi), 0)
        return m.get("vol_hours_%d_%s" % (lo, hi), 0) / n if n else 0
    return int(pp(15, 19) > .15 and pp(65, "up") > .15 and pp(25, 34) < .07)


# --- when trust breaks, and who repairs it (TR- targets; reference/medianville-trust-design.md section 3) ---------------
THEFTS = ("theft_from_home", "break_in", "car_stolen")
PLACES = {"D1": "urban", "D2": "suburban", "D3": "suburban", "D4": "suburban", "D5": "rural", "D6": "rural"}
# pooled over the typed days: metric -> (numerator, denominator)
TRUST_RATIOS = {"scam_not_whole_share": ("scam_claims_short", "scam_claims"), "theft_reported_share": ("thefts_reported", "thefts"),
                "short_pay_share": ("short_pay", "paychecks"), "short_pay_per_week": ("short_pay_dollars", "short_pay_weeks"),
                "disputes_not_whole_share": ("dispute_answers_short", "dispute_answers")}
PAY_WEEKS = {"weekly": 1.0, "biweekly": 2.0, "semimonthly": 52 / 24.0, "monthly": 52 / 12.0}


def measure_trust(records, households, persons):
    """Counts for the TR- targets. All zero, apart from the disputes and scam losses the simulator always made, with TRUST off."""
    m = Counter()
    cadence = {p["person_id"]: p["pay_cadence"] for p in persons or ()}
    thefts = set()
    for r in records:
        k = kind(r)
        if k == "card_charge_dispute" and "scam_attempt" in r["friction_tags"]:
            m["fraud_disputes"] += 1
        elif k == "scam_claim_answered":
            m["scam_claims"] += 1
            m["scam_claims_short"] += r["outcome"] != "completed"
        elif k == "dispute_answered":
            m["dispute_answers"] += 1
            m["dispute_answers_short"] += r["outcome"] != "completed"
        elif k in THEFTS:
            thefts.add(r["record_id"])
            m["thefts"] += 1
            m["thefts_" + PLACES[r["district"]]] += 1
        elif k.startswith("paycheck_") and r["record_type"] == "income":
            m["paychecks"] += 1
        elif k == "pay_came_up_short":
            m["short_pay"] += 1
            m["short_pay_dollars"] += money(r["amount_gross"])
            m["short_pay_weeks"] += PAY_WEEKS.get(cadence.get(r["actor_person_id"]), 2.0)
    m["thefts_reported"] = sum(1 for r in records if kind(r) == "police_report" and r["related_record_id"] in thefts)
    for h in households:
        if not h["household_type"].startswith("group_quarters"):
            m["homes_" + PLACES[h["district"]]] += 1
    keys = ["fraud_disputes", "scam_claims", "scam_claims_short", "dispute_answers", "dispute_answers_short", "thefts", "thefts_urban", "thefts_suburban", "thefts_rural",
            "thefts_reported", "paychecks", "short_pay", "short_pay_dollars", "short_pay_weeks", "homes_urban", "homes_suburban", "homes_rural"]
    return {k: round(m[k], 2) for k in keys}


def measure_rows(records, households, S=None, persons=None):
    """Return {metric: value} for one simulated day. Counts are per day; shares carry numerator and denominator."""
    k = Counter(kind(r) for r in records)
    m = {}
    m["overdraft_fees"] = sum(1 for r in records if "overdraft_fee" in r["fee_type"])
    m["overdraft_fee_dollars"] = round(sum(money(r["fee_amount"]) for r in records if r["fee_type"] == "overdraft_fee"), 2)
    m["payday_loans_new"] = k["payday_loan_disbursed"]
    m["payday_rollovers"] = k["payday_loan_rollover"]
    m["payday_repayments"] = k["payday_loan_repayment"]
    m["title_loans_new"] = k["title_loan_disbursed"]
    m["title_loan_payments"] = sum(v for kk, v in k.items() if "title_loan_payment" in kk or "title_loan_rollover" in kk)
    m["title_repossessions"] = sum(v for kk, v in k.items() if "reposs" in kk)
    m["utility_disconnections"] = k["service_disconnected_for_nonpayment"]
    m["utility_shutoff_notices"] = k["shutoff_notice_received"]
    m["utility_reconnections"] = k["reconnection_payment"]
    m["care_delayed_by_debt"] = sum(v for kk, v in k.items() if "delayed" in kk and "debt" in kk)
    m["medical_payment_plans"] = k["medical_payment_plan"]
    m["caregiving_hours_home"] = round(sum(money(r["time_minutes"]) for r in records if kind(r) == "caregiving_at_home") / 60.0, 1)
    m["caregiving_hours_visits"] = round(sum(money(r["time_minutes"]) for r in records if kind(r) == "caregiving_visit") / 60.0, 1)
    m["caregiving_zero_dollar_records"] = sum(1 for r in records if r["job_category"].startswith("care_and_household.caregiving")
                                              and money(r["amount_paid_by_user"]) == 0)
    aide = [r for r in records if kind(r) == "personal_care_aide_visit"]
    missed = {r["record_id"] for r in aide if r["outcome"] != "completed"}
    linked = {r["related_record_id"] for r in records if r["related_record_id"] in missed}
    m["aide_visits"] = len(aide)
    m["aide_visits_missed"] = len(missed)
    m["aide_misses_with_linked_record"] = len(linked)
    m["scam_attempts"] = k["scam_attempt_handled"] + k["scam_loss"]
    m["scam_losses"] = k["scam_loss"]
    m["scam_loss_dollars"] = round(sum(money(r["amount_paid_by_user"]) for r in records if kind(r) == "scam_loss"), 2)
    m["scam_loss_max"] = max([money(r["amount_paid_by_user"]) for r in records if kind(r) == "scam_loss"] or [0.0])
    m["benefits_cliff_job"] = sum(v for kk, v in k.items() if "benefits_cliff" in kk)
    m["benefits_cliff_tagged"] = sum(1 for r in records if "benefits_cliff" in r["friction_tags"])
    m["paid_tax_prep"] = k["paid_tax_preparation"]
    m["free_tax_prep"] = k["free_tax_preparation"]
    m["self_tax_filing"] = k["tax_software_filing"] + k["tax_return_filed_free"]
    m["pawn"] = k["pawn_loan"] + k["pawn_redemption"] + k["sold_item_to_pawn_shop"]
    m["check_cashing"] = k["check_cashing"]
    m["money_orders"] = k["money_order_purchase"]
    for name, pat in ABSENT_KINDS.items():
        m["absent_" + name] = sum(v for kk, v in k.items() if pat in kk)
    m["absent_h2a_households"] = sum(1 for h in households if "h2a" in h["household_type"].lower())
    if S is not None:
        share, n = S["cash_rural"]
        m["rural_payments"], m["rural_cash_payments"] = n, round(share * n)
    lot = [money(r["amount_paid_by_user"]) for r in records if kind(r) == "lottery_ticket" and r["outcome"] == "completed"]
    m["lottery_dollars"], m["lottery_prizes"] = round(sum(lot), 2), round(sum(money(r["amount_gross"]) for r in records if kind(r) == "lottery_prize"), 2)
    m["residents"] = len(persons or ())
    m["records"] = len(records)
    m.update(measure_help(records, persons))
    m.update(measure_trust(records, households, persons))
    m.update(measure_gaps(records, households, persons))
    return m


# --- the community help that was missing (CG- targets; reference/medianville-community-help-gaps-design.md, section 5) --------
# pooled over the typed days: metric -> (numerator, denominator)
GAPS_RATIOS = {"ride_driver_share": ("health_riders_driven", "health_riders"), "tax_volunteers_per_return": ("tax_volunteers", "tax_returns_free")}


LOTTERY_RATIOS = {"lottery_per_resident": ("lottery_dollars", "residents"), "lottery_prize_share": ("lottery_prizes", "lottery_dollars")}


def measure_gaps(records, households, persons):
    """Counts for the CG- targets. Nothing here but riders, tax volunteers and closed-day meals happens with HELP_GAPS off."""
    m = Counter()
    cars = {h["household_id"]: int(float(h["vehicles"] or 0)) for h in households if not h["household_type"].startswith("group_quarters")}
    driven = {r["related_record_id"] for r in records if kind(r) in HELP_JOBS and r["related_record_id"] and "a ride to " in r["narrative"]}
    riders, helped, paid, pot = set(), set(), 0.0, 0.0
    for r in records:
        k = kind(r)
        if r["travel_mode"] == "ride_from_family_or_friend" and r["job_category"].startswith("health.") and k != "health_premium" and cars.get(r["household_id"]) == 0:
            riders.add(r["actor_person_id"])
            if r["record_id"] in driven:
                helped.add(r["actor_person_id"])
        elif k == "appointment_missed_no_ride":
            m["missed_no_ride"] += 1
            m["missed_no_ride_" + ("car" if cars.get(r["household_id"]) else "no_car")] += 1
        elif k == "free_tax_preparation" and r["outcome"] == "completed":
            m["tax_returns_free"] += 1
        elif k == "volunteering" and r["outcome"] == "completed":
            m["volunteer_shifts"] += 1
            m["tax_volunteers"] += "Free Tax Help" in r["narrative"]
        elif k == "home_delivered_meal":
            m["meals_delivered"] += 1
        elif k == "savings_circle_payment" and r["outcome"] == "completed":
            paid += money(r["amount_gross"])
        elif k == "savings_circle_payout":
            pot += money(r["amount_gross"])
            m["circles_met"] += 1
        elif k == "mutual_aid":
            m["mutual_aid"] += 1
    m["health_riders"], m["health_riders_driven"] = len(riders), len(helped)
    m["circle_gap"] = abs(round(paid - pot, 2))
    age = {p["person_id"]: int(p["age"]) for p in persons or ()}
    for p in persons or ():
        if age[p["person_id"]] >= 18 and p["household_id"] in cars:
            m["adults_" + ("car" if cars[p["household_id"]] else "no_car")] += 1
    senior = any(kind(r) == "volunteering" and "Senior Services" in r["narrative"] for r in records)
    m["meals_without_volunteers"] = 0 if senior else m["meals_delivered"]
    keys = ["health_riders", "health_riders_driven", "missed_no_ride", "missed_no_ride_car", "missed_no_ride_no_car", "adults_car", "adults_no_car", "tax_returns_free", "tax_volunteers",
            "volunteer_shifts", "meals_delivered", "meals_without_volunteers", "circles_met", "circle_gap", "mutual_aid"]
    return {k: m[k] for k in keys}


def read_csv(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def measure_dir(run_dir, S=None):
    """Measure one output folder. persons.csv's help columns are read when present (runs before U5 have none)."""
    persons = read_csv(os.path.join(run_dir, "persons.csv")) if os.path.exists(os.path.join(run_dir, "persons.csv")) else None
    return measure_rows(read_csv(os.path.join(run_dir, "records.csv")), read_csv(os.path.join(run_dir, "households.csv")), S, persons)


# --- combining the typed days into a year -----------------------------------------------------

def year_value(metric, days):
    """Weighted value for the year (per-day average, or a pooled share)."""
    W = sum(d["weight"] for d in days)
    if metric in HELP_POOLED:
        wk = [d for d in days if d.get("cls") not in WEEKEND_CLASSES]
        P = lambda k: sum(d["weight"] * d["m"].get(k, 0) for d in wk)
        if metric == "vol_u_shape":
            return _u_shape({k: P(k) for k in wk[0]["m"] if k.startswith(("vol_hours_", "people_"))}) if wk and P("people_15plus") else None
        num, den = {"help_hours_pp": ("help_hours", "people_15plus"), "help_share": ("helpers", "people_15plus"),
                    "help_hours_per_helper": ("help_hours", "helpers"), "vol_hours_pp": ("vol_hours", "people_15plus"),
                    "vol_share": ("volunteers", "people_15plus")}[metric]
        return P(num) / P(den) if P(den) else None
    if metric in TRUST_RATIOS:
        num, den = (sum(d["weight"] * d["m"].get(k, 0) for d in days) for k in TRUST_RATIOS[metric])
        return num / den if den else None
    if metric in ("theft_urban_ratio", "theft_rural_ratio"):
        # every day counts the same: theft doesn't vary by kind of day, and there are too few a day to weight
        rate = lambda p: sum(d["m"].get("thefts_" + p, 0) for d in days) / max(1, days[0]["m"].get("homes_" + p, 0))
        return rate(metric.split("_")[1]) / rate("suburban") if rate("suburban") else None
    if metric in LOTTERY_RATIOS:
        num, den = (sum(d["weight"] * d["m"].get(k, 0) for d in days) for k in LOTTERY_RATIOS[metric])
        return num / den if den else None
    if metric in GAPS_RATIOS:
        num, den = (sum(d["weight"] * d["m"].get(k, 0) for d in days) for k in GAPS_RATIOS[metric])
        return num / den if den else 0.0
    if metric in ("missed_no_ride_weekday", "missed_no_ride_ratio"):
        wk = [d for d in days if d.get("cls") not in WEEKEND_CLASSES]
        P = lambda k: sum(d["weight"] * d["m"].get(k, 0) for d in wk)
        if metric == "missed_no_ride_weekday":
            return P("missed_no_ride") / sum(d["weight"] for d in wk) if wk else 0.0
        with_car = P("missed_no_ride_car") / max(1, P("adults_car"))
        return P("missed_no_ride_no_car") / max(1, P("adults_no_car")) / with_car if with_car else 0.0
    if metric == "cash_share_rural":
        num = sum(d["weight"] * d["m"]["rural_cash_payments"] for d in days)
        den = sum(d["weight"] * d["m"]["rural_payments"] for d in days)
        return num / den if den else None
    if metric == "paid_prep_share":
        num = sum(d["weight"] * d["m"]["paid_tax_prep"] for d in days)
        den = num + sum(d["weight"] * (d["m"]["free_tax_prep"] + d["m"].get("self_tax_filing", 0)) for d in days)
        return num / den if den else None
    if metric == "aide_visit_miss_share":
        num = sum(d["weight"] * d["m"]["aide_visits_missed"] for d in days)
        den = sum(d["weight"] * d["m"]["aide_visits"] for d in days)
        return num / den if den else None
    if metric == "scam_loss_share":
        num = sum(d["weight"] * d["m"]["scam_losses"] for d in days)
        den = sum(d["weight"] * d["m"]["scam_attempts"] for d in days)
        return num / den if den else None
    if metric == "fringe_services":
        return sum(d["weight"] * (d["m"]["pawn"] + d["m"]["check_cashing"] + d["m"]["money_orders"]) for d in days) / W
    if metric == "absent_jobs":
        return sum(d["weight"] * sum(v for kk, v in d["m"].items() if kk.startswith("absent_")) for d in days) / W
    return sum(d["weight"] * d["m"][metric] for d in days) / W


def verdict(t, v):
    if v is None:
        return "no data"
    lo = float(t["target_low"]) if t["target_low"] else None
    hi = float(t["target_high"]) if t["target_high"] else None
    c = t["check"]
    if c == "present":
        return "present" if v > 0 else "ABSENT"
    if c == "report":
        return "reported"
    if c == "range":
        return "in range" if lo <= v <= hi else ("LOW" if v < lo else "HIGH")
    if c == "range_tol":
        return "in range" if lo * .75 <= v <= hi * 1.25 else ("LOW" if v < lo else "HIGH")
    if c == "point_tol":
        return "in range" if abs(v - lo) <= .02 else ("LOW" if v < lo else "HIGH")
    return "?"


def fmt(metric, v):
    if v is None:
        return "-"
    if metric.endswith("_share") or metric == "cash_share_rural":
        return "%.1f%%" % (100 * v)
    if metric == "vol_u_shape":
        return "yes" if v >= 1 else "no"
    if metric.endswith("_pp"):
        return "%.3f" % v
    if metric.endswith(("_per_helper", "_per_return", "_ratio", "_per_resident")):
        return "%.2f" % v
    return "{:,.1f}".format(v) if abs(v) < 1000 else "{:,.0f}".format(v)


def per_day_value(metric, d):
    return year_value(metric, [dict(d, weight=1.0)])


def write_report(out, days, baseline=None, label="v2 in progress (`sim/`)", flags=()):
    targets = read_csv(TARGETS)
    L = ["# Evidence checks: the typed-day set", "",
         "Simulator: %s. %d simulated days stand for 2027; each day's weight is the number of "
         "2027 days in its class (`sim/evidence/typed_days.py`). Annual figures are weighted averages per day, or pooled "
         "shares. Targets are from `sim/evidence_targets.csv`; ranges and tolerances there are drafts until the evidence "
         "report's ids and grades are filled in." % (label, len(days)), "",
         "## Targets against the weighted year", "",
         "| Target | Item | Year (weighted) | Mar 3 | Target | Verdict | Status |", "|---|---|---|---|---|---|---|"]
    for t in targets:
        v = year_value(t["metric"], days)
        b = per_day_value(t["metric"], baseline) if baseline else None
        tgt = t["tolerance"] if t["check"] in ("present", "report") else "%s to %s %s" % (t["target_low"], t["target_high"], t["unit"])
        if t["check"] == "report" and t["target_high"]:
            tgt = "about %s %s (provisional)" % (t["target_high"], t["unit"])
        if t["check"] == "point_tol":
            tgt = "%.0f%% (%s)" % (100 * float(t["target_low"]), t["tolerance"])
        if t["metric"] == "vol_u_shape":
            tgt = "U-shaped (%s)" % t["tolerance"]
        L.append("| %s | %s | %s | %s | %s | %s | %s |" % (t["target_id"], t["item"], fmt(t["metric"], v), fmt(t["metric"], b), tgt,
                                                       verdict(t, v), t["status"]))
    L += help_section(days, baseline)
    L += ["", "## Each day", ""]
    show = ["overdraft_fees", "payday_loans_new", "title_loans_new", "utility_shutoff_notices", "utility_disconnections",
            "caregiving_hours_home", "aide_visits_missed", "scam_losses", "paid_tax_prep", "free_tax_prep", "records"]
    L.append("| Date | Class | Weather | Weight | " + " | ".join(s.replace("_", " ") for s in show) + " |")
    L.append("|---|---|---|---|" + "---|" * len(show))
    for d in ([baseline] if baseline else []) + days:
        L.append("| %s | %s | %s | %.1f | " % (d["date"], d["cls"], d["weather"], d["weight"]) +
                 " | ".join("{:,}".format(d["m"][s]) if isinstance(d["m"][s], int) else "{:,.1f}".format(d["m"][s]) for s in show) + " |")
    L += ["", "## Supporting figures (weighted year, per day)", ""]
    for s in ("overdraft_fee_dollars", "payday_rollovers", "payday_repayments", "title_loans_new", "utility_shutoff_notices",
              "utility_reconnections", "medical_payment_plans", "caregiving_hours_visits", "caregiving_zero_dollar_records",
              "aide_visits", "aide_misses_with_linked_record", "scam_attempts", "scam_loss_dollars", "benefits_cliff_tagged",
              "pawn", "check_cashing", "money_orders") + tuple("absent_" + a for a in ABSENT_KINDS) + ("absent_h2a_households",):
        L.append("- %s: %s" % (s.replace("_", " "), fmt(s, year_value(s, days))))
    mx = max(d["m"]["scam_loss_max"] for d in days)
    L.append("- largest single scam loss on any typed day: ${:,.0f}".format(mx))
    L += ["", "## Limits", "",
          "- Each day is simulated from the same opening balances; nothing carries between days (option A). Chains such as "
          "notice to shutoff, and the concentration of overdraft fees, need the month run (option B).",
          "- Most classes are represented by October days. Heating-season (Nov-Mar) and cooling-season (Jun-Sep) effects are "
          "only in the days that fall in those months.",
          "- Storm (%.2f) and heat (%.2f) weekdays a year are 2015-2025 averages for Medianville's counties (`sources/derived/weather_days.csv`); "
          "afternoon thunderstorms are not modeled." % (typed_days.STORM_DAYS, typed_days.HEAT_DAYS),
          "- Wages follow national pay by occupation, carried to 2027 by wage growth alone (simulator v3)." if any(f in ("NEXT_RUN", "V3_PEOPLE") for f in flags) else
          "- Wages are boosted on purpose: every worker is paid 1.23 times the national pay for their occupation (about 14% above "
          "real 2027 pay) to make up for Medianville's smaller households. Household money is closer to right this way; pay for a single "
          "job is not. Kept for v2, dropped in v3 (see WAGE_SCALE in `sim/medianville_sim/config.py`)."]
    with open(os.path.join(out, "evidence_checks.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(L) + "\n")


def help_section(days, baseline=None):
    """Report lines for help between households (design section 7): the weekday figures, and the 7-day year the D10 day-type factors should return."""
    def pool(ds, num, den):
        n = sum(d["weight"] * d["m"].get(num, 0) for d in ds)
        k = sum(d["weight"] * d["m"].get(den, 0) for d in ds)
        return n / k if k else None
    wk = [d for d in days if d["cls"] not in WEEKEND_CLASSES]
    L = ["", "## Help between households", "",
         "Help to other households counts caregiving visits, help to relatives and help between friends and neighbors (hands-on time plus travel); "
         "volunteering counts hands-on time only. Weekday means the typed weekdays (not weekends or holidays). The 7-day year weights every typed day, "
         "and should land in the ATUS 7-day ranges (help 0.14-0.16 h, volunteering 0.11-0.12 h) if the day-type factors are right.", "",
         "| Figure | Weekday | 7-day year | Mar 3 | Design |", "|---|---|---|---|---|"]
    base = [dict(baseline, weight=1.0)] if baseline else []
    rows = [("Help, hours per person 15+", "help_hours", "people_15plus", "%.3f", "0.142 weekday, 0.14-0.16 over 7 days"),
            ("Help, share of people 15+", "helpers", "people_15plus", "%.2f%%", "7.15% weekday"),
            ("Help, hours per helper", "help_hours", "helpers", "%.2f", "1.99"),
            ("Volunteering, hours per person 15+", "vol_hours", "people_15plus", "%.3f", "0.108 weekday, 0.11-0.12 over 7 days"),
            ("Volunteering, share of people 15+", "volunteers", "people_15plus", "%.2f%%", "5.34% weekday"),
            ("Volunteering, hours per volunteer", "vol_hours", "volunteers", "%.2f", "2.03")]
    for name, num, den, f, dsg in rows:
        pct = f.endswith("%%")
        def fm(v):
            return "-" if v is None else (f % (100 * v) if pct else f % v)
        L.append("| %s | %s | %s | %s | %s |" % (name, fm(pool(wk, num, den)), fm(pool(days, num, den)), fm(pool(base, num, den)), dsg))
    L += ["", "- help records a day (weekday): {:,.0f}; answering another record (counterpart): {:,.0f}".format(
        sum(d["weight"] * d["m"].get("help_records", 0) for d in wk) / max(1e-9, sum(d["weight"] for d in wk)),
        sum(d["weight"] * d["m"].get("help_counterpart_records", 0) for d in wk) / max(1e-9, sum(d["weight"] for d in wk)))]
    L.append("- replacement value of the hands-on help and volunteering time, weekday (an estimate at ${:,.2f} an hour, E106): ${:,.0f}".format(
        REPLACEMENT_RATE, sum(d["weight"] * d["m"].get("help_replacement_value", 0) for d in wk) / max(1e-9, sum(d["weight"] for d in wk))))
    L.append("- the same at task wages where the task is clear (OEWS May 2025 medians, E184: childcare ${:.2f}, rides ${:.2f}, eldercare ${:.2f}; other help and volunteering ${:.2f}): ${:,.0f}".format(
        TASK_WAGE["child"], TASK_WAGE["ride"], TASK_WAGE["eldercare"], REPLACEMENT_RATE,
        sum(d["weight"] * d["m"].get("help_replacement_value_task", 0) for d in wk) / max(1e-9, sum(d["weight"] for d in wk))))
    return L


def one_day(job):
    """Simulate and measure one typed day (a worker's share of `run`)."""
    row, out, households, keep, flags = job
    import simulate
    from medianville_sim.config import NEXT_RUN, PARAMS
    cfg = dict(PARAMS)
    cfg["SIM_DATE"] = dt.date.fromisoformat(row["date"])
    cfg["WEATHER"] = row["weather"]
    if households:
        cfg["N_HOUSEHOLDS"] = households
    for k in flags:          # trial switches, e.g. FAMILY_MONEY, SICK_CHILD_COVER; KEY=VALUE sets a value (ELDER_NONKIN=0.11, DEATHS_2024=false)
        if k == "NEXT_RUN":
            cfg.update(NEXT_RUN)
        elif "=" in k:
            k, v = k.split("=", 1)
            cfg[k] = json.loads(v)
        else:
            cfg[k] = True
    cfg.setdefault("TRIP_LEGS", False)
    d_out = os.path.join(out, row["date"] + ("" if row["weather"] == "ordinary" else "_" + row["weather"]))
    sim, S = simulate.run_day(cfg, d_out, overrides=None, log=lambda *a: None)
    m = measure_dir(d_out, S)
    with open(os.path.join(d_out, "metrics.json"), "w") as f:
        json.dump(dict(row, metrics=m), f, indent=1)
    if not keep:
        for name in os.listdir(d_out):
            if name.endswith(".csv"):
                os.remove(os.path.join(d_out, name))
    print("%s %-26s %-8s %6d records  overdraft %4d  payday %3d  disconnections %3d" % (
        row["date"], row["class"], row["weather"], m["records"], m["overdraft_fees"], m["payday_loans_new"], m["utility_disconnections"]), flush=True)
    return dict(date=row["date"], cls=row["class"], weather=row["weather"], weight=row["weight"], m=m)


def run(out, households=None, keep=False, label="v2 in progress (`sim/`)", flags=(), jobs=1):
    os.makedirs(out, exist_ok=True)
    ref = {"date": "2027-03-03", "class": "Mar 3 baseline (not weighted)", "weather": "ordinary", "weight": 0.0}
    work = [(row, out, households, keep, flags) for row in typed_days.day_set() + [ref]]
    if jobs > 1:                 # days don't depend on each other
        import multiprocessing
        with multiprocessing.Pool(jobs, maxtasksperchild=1) as pool:
            got = pool.map(one_day, work, chunksize=1)
    else:
        got = [one_day(w) for w in work]
    days, baseline = got[:-1], got[-1]
    with open(os.path.join(out, "typed_day_metrics.csv"), "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["date", "class", "weather", "weight", "metric", "value"])
        for d in days:
            for k2, v in d["m"].items():
                w.writerow([d["date"], d["cls"], d["weather"], "%.4f" % d["weight"], k2, v])
    write_report(out, days, baseline, label, flags)
    print("wrote", os.path.join(out, "evidence_checks.md"))


def main(argv):
    if argv[:1] == ["measure"]:
        print(json.dumps(measure_dir(argv[1]), indent=1))
    elif argv[:1] == ["run"]:
        hh = int(argv[argv.index("--households") + 1]) if "--households" in argv else None
        label = argv[argv.index("--label") + 1] if "--label" in argv else "v2 in progress (`sim/`)"
        flags = [argv[i + 1] for i, x in enumerate(argv) if x == "--flag"]
        run(argv[1], hh, "--keep" in argv, label, flags, int(argv[argv.index("--jobs") + 1]) if "--jobs" in argv else 1)
    else:
        print(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
