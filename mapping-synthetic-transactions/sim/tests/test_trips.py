"""legs.csv: the trips the records imply (medianville_sim/trips.py), on a hand-made run of a few records."""
import csv
import os

from medianville_sim import trips

HEAD = ["record_id", "timestamp_local", "record_type", "job_category", "job_statement", "actor_person_id", "household_id", "from_party_id",
        "to_party_id", "beneficiary_person_id", "district", "channel", "payment_method", "amount_gross", "amount_paid_by_user",
        "amount_paid_by_third_party", "third_party_payer", "funding_level", "imputed_public_cost", "sales_tax", "fee_type", "fee_amount",
        "time_minutes", "wait_minutes", "travel_miles", "travel_mode", "outcome", "friction_tags", "lens_tags", "related_record_id", "narrative"]


def rec(rid, hhmm, actor, hh, to, minutes, miles, mode, channel="in_person"):
    r = dict.fromkeys(HEAD, "")
    r.update(record_id=rid, timestamp_local="2027-03-03T%s:00" % hhmm, actor_person_id=actor, household_id=hh, to_party_id=to, channel=channel,
             time_minutes=str(minutes), travel_miles=str(miles), travel_mode=mode)
    return r


def write(d, name, head, rows):
    with open(os.path.join(d, name), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, head)
        w.writeheader()
        w.writerows(rows)


def make_run(tmp_path, records):
    d = str(tmp_path)
    write(d, "organizations.csv", ["org_id", "district"], [{"org_id": "O1", "district": "D1"}, {"org_id": "O2", "district": "D3"}])
    write(d, "households.csv", ["household_id", "district"], [{"household_id": "H1", "district": "D2"}])
    write(d, "records.csv", HEAD, records)
    return d


def legs_of(rows, rid):
    return [r for r in rows if r[1] == rid]


def test_a_car_trip_downtown_walks_from_parking_and_drives_home(tmp_path):
    d = make_run(tmp_path, [rec("R1", "12:00", "P1", "H1", "O1", 30, 6.0, "car")])
    rows = trips.build(d)
    kinds = [r[3] for r in legs_of(rows, "R1")]
    assert sorted(kinds) == ["return_home", "walk_from_parking", "walk_to_parking"]
    walk = next(r for r in rows if r[3] == "walk_from_parking")
    assert walk[4] < "2027-03-03T12:00:00" and 300 / 5280 <= walk[6] <= 1200 / 5280 + .01
    home = next(r for r in rows if r[3] == "return_home")
    assert home[4] >= "2027-03-03T12:30:00" and home[7] == "car" and home[6] == 3.0


def test_a_car_trip_outside_downtown_has_no_parking_walk(tmp_path):
    d = make_run(tmp_path, [rec("R1", "12:00", "P1", "H1", "O2", 30, 6.0, "car")])
    assert [r[3] for r in trips.build(d)] == ["return_home"]


def test_transit_walks_at_both_ends_both_ways(tmp_path):
    d = make_run(tmp_path, [rec("R1", "10:00", "P1", "H1", "O1", 20, 4.0, "transit")])
    kinds = sorted(r[3] for r in trips.build(d))
    assert kinds == ["return_home", "walk_from_stop", "walk_from_stop", "walk_to_stop", "walk_to_stop"]


def test_a_chain_of_errands_does_not_go_home_in_between(tmp_path):
    d = make_run(tmp_path, [rec("R1", "10:00", "P1", "H1", "O2", 15, 2.0, "car"), rec("R2", "10:30", "P1", "H1", "O2", 15, 2.0, "car")])
    rows = trips.build(d)
    assert not legs_of(rows, "R1") and [r[3] for r in legs_of(rows, "R2")] == ["return_home"]


def test_phone_records_and_records_with_no_trip_make_no_legs(tmp_path):
    d = make_run(tmp_path, [rec("R1", "10:00", "P1", "H1", "O1", 15, 2.0, "car", channel="phone"), rec("R2", "11:00", "P1", "H1", "O1", 15, 0, "")])
    assert trips.build(d) == []


def test_the_legs_are_the_same_every_time(tmp_path):
    d = make_run(tmp_path, [rec("R%d" % i, "%02d:10" % (8 + i), "P%d" % i, "H1", "O1", 20, 3.0, "transit") for i in range(5)])
    assert trips.build(d) == trips.build(d)
