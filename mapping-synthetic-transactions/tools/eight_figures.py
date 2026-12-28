#!/usr/bin/env python3
"""Evals, check 2: does the city match eight national figures the simulator never read?

    python3 tools/eight_figures.py

Reads the 18 typed days and their legs in data/runs/v2/ and prints the eight values beside the national ones. It changes
nothing. The definitions were written down before any city value was computed; they are in evidence/evals/README.md.
Never adjust the simulator to improve these: a figure it was fitted to is no longer evidence.
"""
import csv
import gzip
import os
from concurrent.futures import ProcessPoolExecutor

from life_check import ROOT, table

V2 = os.path.join(ROOT, "data", "runs", "v2")
WEIGHTS = {"2027-07-05": 7, "2027-10-11": 5, "2027-10-09": 52, "2027-10-10": 52, "2027-03-02": 6,
           "2027-09-01": 11, "2027-11-03": 9, "2027-10-13": 12, "2027-10-20": 12, "2027-10-27": 12,
           "2027-10-08": 20, "2027-10-15": 20, "2027-03-16": 34, "2027-10-05": 31.79, "2027-10-14": 32.79,
           "2027-10-26": 38.79, "2027-01-19": 1.36, "2027-07-22": 8.27}
NOT_ORDINARY = {"2027-07-05", "2027-10-11", "2027-10-09", "2027-10-10", "2027-01-19", "2027-07-22"}  # holidays, weekend, storm, heat


def kinds(category, names):
    return {category + "." + n for n in names.split()}


FOOD_AT_HOME = kinds("food", "grocery_main_trip grocery_fill_in grocery_delivery_order grocery_pickup_order grocery_snap_purchase "
                             "grocery_wic_purchase farmers_market_purchase farmers_market_match convenience_store dollar_store warehouse_club")
EATING_OUT = kinds("food", "fast_food sit_down_restaurant coffee restaurant_delivery_order workplace_cafeteria_or_vending dining_hall_meal") \
    | {"discretionary.fine_dining", "children_education.school_meal_account_reload"}
PRESCRIPTIONS = kinds("health", "prescription_pickup prescription_mail_order")
RETAIL_GOODS = FOOD_AT_HOME | PRESCRIPTIONS | {"food.liquor_store", "health.over_the_counter_medicine", "housing.home_improvement",
                                              "giving_faith.gift_for_family", "care_and_household.caregiving_purchase_for_family_member"} \
    | kinds("children_education", "college_textbooks school_supplies") \
    | kinds("discretionary", "big_box_shopping clothing designer_handbag electronics furniture hobby_and_gifts jewelry_purchase "
                             "online_shopping_order pet_supplies thrift_store tobacco") \
    | kinds("transportation", "auto_parts tires gas_fill_up new_car_purchase used_car_dealer_purchase used_car_buy_here_pay_here")
WORKING = {"employed_full_time", "employed_part_time", "self_employed"}


def num(v):
    return float(v or 0)


def run(day):
    return os.path.join(V2, "medianville_%s.zip" % day)


def homes(day="2027-03-03"):
    """Households outside group quarters. They are the same people every day."""
    return {h["household_id"]: h for h in table(run(day), "households.csv") if h["housing_tenure"] != "group_quarters"}


def one_day(day):
    n = dict.fromkeys(("goods", "online", "mail_order", "at_home", "out", "commutes", "minutes", "before_7"), 0.0)
    ours = homes(day)
    for r in table(run(day), "records.csv"):
        kind = r["job_category"]
        if (r["record_type"] not in ("purchase", "benefit_redemption") or r["outcome"] not in ("completed", "partial")
                or kind not in RETAIL_GOODS | EATING_OUT or not (r["household_id"] in ours or not r["household_id"])):
            continue
        # A prescription's gross is a list price, and a partial purchase paid less than its gross.
        paid = num(r["amount_paid_by_user"]) + num(r["amount_paid_by_third_party"])
        amount = paid if kind in PRESCRIPTIONS or r["outcome"] == "partial" else num(r["amount_gross"])
        if kind in RETAIL_GOODS:
            net = amount - num(r["sales_tax"])
            n["goods"] += net
            if r["channel"] in ("online", "app"):
                n["online"] += net
            elif kind == "health.prescription_mail_order":
                n["mail_order"] += net
        n["at_home"] += amount if kind in FOOD_AT_HOME else 0
        n["out"] += amount if kind in EATING_OUT else 0
    if day not in NOT_ORDINARY:
        first = {}
        with gzip.open(os.path.join(V2, "legs", day + ".csv.gz"), "rt", encoding="utf-8", newline="") as f:
            for leg in csv.DictReader(f):
                who, start = leg["person_id"], leg["start_local"]
                if leg["leg"] == "to_work" and (who not in first or start < first[who][0]):
                    first[who] = (start, num(leg["minutes"]))
        n["commutes"] = len(first)
        n["minutes"] = sum(m for _, m in first.values())
        n["before_7"] = sum(s[11:16] < "07:00" for s, _ in first.values())
    return n


def gini(values):
    v = sorted(values)
    return 2 * sum(i * x for i, x in enumerate(v, 1)) / (len(v) * sum(v)) - (len(v) + 1) / len(v)


def main():
    with ProcessPoolExecutor(min(4, os.cpu_count() or 1)) as pool:
        days = list(pool.map(one_day, WEIGHTS))
    year = {k: sum(w * d[k] for w, d in zip(WEIGHTS.values(), days)) for k in days[0]}
    ours = homes()
    rents = [12 * num(h["monthly_housing_cost"]) / num(h["annual_income"]) for h in ours.values()
             if h["housing_tenure"] == "renter" and num(h["annual_income"]) > 0]
    workers = dict.fromkeys(ours, 0)
    for p in table(run("2027-03-03"), "persons.csv"):
        if p["household_id"] in workers and p["employment_status"] in WORKING and int(p["age"]) >= 16:
            workers[p["household_id"]] += 1
    rows = [("Trip to work, minutes", year["minutes"] / year["commutes"], 27.175, .15),
            ("Leaving for work before 7 AM", year["before_7"] / year["commutes"], .3228, .15),
            ("Renters paying 30% or more of income", sum(x >= .3 for x in rents) / len(rents), .5177, .15),
            ("Homes with two or more workers", sum(n >= 2 for n in workers.values()) / len(ours), .3710, .15),
            ("Income inequality (Gini)", gini(num(h["annual_income"]) for h in ours.values()), .490, .05),
            ("Retail dollars spent online", year["online"] / year["goods"], .1764, .15),
            ("Food dollars spent eating out", year["out"] / (year["out"] + year["at_home"]), .5042, .15),
            ("Food at home, dollars per household a day", year["at_home"] / sum(WEIGHTS.values()) / len(ours), 22.26, .15)]
    print("| Figure | City | US | Off by | |\n|---|---|---|---|---|")
    for name, city, us, mark in rows:
        print("| %s | %.4g | %.4g | %+.1f%% | %s |" % (name, city, us, 100 * (city / us - 1), "met" if abs(city / us - 1) <= mark else "**missed**"))
    print("\nOnline share with automatic mail-order prescriptions counted: %.1f%%" % (100 * (year["online"] + year["mail_order"]) / year["goods"]))


if __name__ == "__main__":
    main()
