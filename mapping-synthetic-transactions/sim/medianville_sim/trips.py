"""The trips a day's records imply but do not hold: the way home, the walk to and from a bus stop, and the walk from a
parked car (project plan, "Downtown walkers", option b).

The simulator records the errand, not the journey: a record ends where its job is done, so the city saw people arrive and
never leave, saw bus riders appear at their destination with no walk from the stop, and saw drivers vanish into Downtown
parking. Decision 3.37 makes every mover a record, so these legs are not new people or new trips: each one belongs to the
record whose journey it completes and carries its record_id. They are written to legs.csv beside records.csv, a sidecar
like the lens tags; records.csv and every other table are unchanged, and pack_runs.py does not pack the file.

Everything here follows from the records and a hash of each record_id: no random stream, so the day is the same with or
without it, and legs.csv can be made for any run, published or not (python3 -m medianville_sim.trips RUN_DIR).

Legs (leg column):
  return_home        from the record's place to the home, by the record's travel mode, after the record's time_minutes.
                     Left out when the same person's next trip starts before they could be home (a chain of errands:
                     they go straight on), and for an ambulance.
  walk_to_stop       transit: home to the stop before the ride out, and the place to the stop before the ride home
  walk_from_stop     transit: the stop to the place before the record's time, and the stop to the home at the end
  walk_from_parking  a car trip to an organization in Downtown and the core neighborhoods (D1): the walk from the car
  walk_to_parking    the same walk back, before the drive home

Columns: leg_id, record_id, person_id, leg, start_local, minutes, miles, mode, end (home | place: the end of the trip the
walk is at), district (where the leg starts: the place's district for a return home or a walk at the place, the home's for a walk at home).

Estimates, with no Medianville survey behind them (each is in assumptions in the run record when a run uses them):
  - one-way travel minutes from the record's travel_miles by the engine's own speeds (engine.trip), halved for a round trip;
  - the walk to a stop: the planning rule of a quarter mile (about 5 minutes) for a bus stop, drawn between the low and
    high ends below by district, longer where stops are sparser;
  - the walk from a parked car Downtown: 300 to 1,200 feet, the range downtown parking studies use as comfortable to
    the most people will walk (Smith and Butcher's 1,200 feet as the usual limit in a central business district).
"""
import csv
import hashlib
import os
import sys

WALK_MPH = 3.0
STOP_MILES = {"D1": (.08, .35), "D2": (.12, .45), "D3": (.2, .6), "D4": (.12, .45), "D5": (.2, .6), "D6": (.2, .6)}
PARK_MILES = (300 / 5280, 1200 / 5280)
PARK_DISTRICTS = ("D1",)
MOVING = {"car", "transit", "walk", "bike", "ride_from_family_or_friend", "carpool", "school_bus", "paratransit"}
CHAIN_GAP = 5          # minutes: a next trip that leaves sooner than this after the person could be home is a chain
COLS = ["leg_id", "record_id", "person_id", "leg", "start_local", "minutes", "miles", "mode", "end", "district"]


def _u(rid, salt):
    """A number in [0, 1) fixed by the record id."""
    return int.from_bytes(hashlib.blake2b(("%s|%s" % (rid, salt)).encode(), digest_size=8).digest(), "big") / 2.0 ** 64


def one_way_minutes(miles_round, mode):
    """The engine's travel minutes for one way (engine.trip), from the record's round-trip miles."""
    base = miles_round / 2.0
    m = {"car": base * 2.1 + 4, "carpool": base * 2.1 + 6, "transit": base * 4.6 + 14, "walk": base * 19, "bike": base * 6 + 3,
         "school_bus": base * 3.0 + 8, "paratransit": base * 2.6 + 15}.get(mode, base * 2.1 + 12)
    return max(1, int(min(m, 75)))


def _minute(ts):
    return int(ts[11:13]) * 60 + int(ts[14:16])


def _stamp(date, m):
    m = max(0, min(1439, int(m)))
    return "%sT%02d:%02d:00" % (date, m // 60, m % 60)


def build(run_dir):
    """Read a run directory's records, organizations and households; return the legs as rows (lists, in COLS order)."""
    org_d, hh_d = {}, {}
    with open(os.path.join(run_dir, "organizations.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            org_d[r["org_id"]] = r["district"]
    with open(os.path.join(run_dir, "households.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            hh_d[r["household_id"]] = r["district"]
    trips = {}
    date = None
    with open(os.path.join(run_dir, "records.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            mode = r["travel_mode"]
            if mode not in MOVING or r["channel"] != "in_person" or not r["actor_person_id"]:
                continue
            miles = float(r["travel_miles"] or 0)
            if miles <= 0:
                continue
            date = date or r["timestamp_local"][:10]
            t = _minute(r["timestamp_local"])
            place = next((org_d[x] for x in (r["to_party_id"], r["from_party_id"]) if x in org_d), None)
            home = hh_d.get(r["household_id"], r["district"])
            trips.setdefault(r["actor_person_id"], []).append(
                dict(rid=r["record_id"], t=t, stay=int(r["time_minutes"] or 0), miles=miles, mode=mode, place=place or home, home=home,
                     org=place is not None))
    out = []

    def leg(rid, pid, kind, start, minutes, miles, mode, end, d):
        if start < 0 or start + minutes > 1440:      # a leg that falls before midnight or after it belongs to another day
            return
        out.append([None, rid, pid, kind, start, int(round(minutes)), round(miles, 2), mode, end, d])

    for pid, lst in trips.items():
        lst.sort(key=lambda x: (x["t"], x["rid"]))
        for i, x in enumerate(lst):
            rid, mode, t = x["rid"], x["mode"], x["t"]
            travel = one_way_minutes(x["miles"], mode)
            leave = t + x["stay"]
            home_at = leave + travel
            nxt = lst[i + 1] if i + 1 < len(lst) else None
            chained = nxt is not None and nxt["t"] - one_way_minutes(nxt["miles"], nxt["mode"]) < home_at + CHAIN_GAP
            goes_home = not chained and leave < 1440
            if mode == "transit":
                lo, hi = STOP_MILES.get(x["place"], (.12, .45))
                hlo, hhi = STOP_MILES.get(x["home"], (.12, .45))
                w_place = lo + (hi - lo) * _u(rid, "stop-place")
                w_home = hlo + (hhi - hlo) * _u(rid, "stop-home")
                mp, mh = w_place / WALK_MPH * 60, w_home / WALK_MPH * 60
                leg(rid, pid, "walk_to_stop", t - travel - mh, mh, w_home, "walk", "home", x["home"])
                leg(rid, pid, "walk_from_stop", t - mp, mp, w_place, "walk", "place", x["place"])
                if goes_home:
                    leg(rid, pid, "walk_to_stop", leave, mp, w_place, "walk", "place", x["place"])
                    leg(rid, pid, "return_home", leave + mp, travel, x["miles"] / 2, mode, "home", x["place"])
                    leg(rid, pid, "walk_from_stop", leave + mp + travel, mh, w_home, "walk", "home", x["home"])
                continue
            park = mode in ("car", "carpool") and x["org"] and x["place"] in PARK_DISTRICTS
            wp = 0.0
            if park:
                wp = PARK_MILES[0] + (PARK_MILES[1] - PARK_MILES[0]) * _u(rid, "park")
                mp = wp / WALK_MPH * 60
                leg(rid, pid, "walk_from_parking", t - mp, mp, wp, "walk", "place", x["place"])
                if goes_home:
                    leg(rid, pid, "walk_to_parking", leave, mp, wp, "walk", "place", x["place"])
                    leave += mp
            if goes_home and mode != "ambulance":
                leg(rid, pid, "return_home", leave, travel, x["miles"] / 2, mode, "home", x["place"])
    out.sort(key=lambda r: (r[4], r[1], r[3]))
    rows = []
    for n, r in enumerate(out):
        r[0] = "L%07d" % (n + 1)
        r[4] = _stamp(date, r[4])
        rows.append(r)
    return rows


def write(run_dir, path=None):
    rows = build(run_dir)
    path = path or os.path.join(run_dir, "legs.csv")
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(COLS)
        w.writerows(rows)
    return len(rows)


if __name__ == "__main__":
    for d in sys.argv[1:]:
        print("%s: %d legs" % (d, write(d)))
