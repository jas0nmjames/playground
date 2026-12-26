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

With COMMUTE_LEGS (written from a live run only, since shifts are on the Person objects) there is one more column, last:
org_id, the organization at the non-home end, on every leg that has one. Added legs:
  to_work, from_work  every resident working at an organization in the city that day, not from home, who does not go by
                      bus: when they set off, minutes (the schedule's commute, p.cm), miles one way, mode (car, carpool,
                      walk, bike, rideshare). record_id is empty. An errand on the way home ends from_work early.
  bus_ride            every transit_ride, commutes included, with the ride's record_id and org_id the place the ride was for
                      (the employer for a commute); end is home for a ride toward home, else place
Every bus ride with a record also gets its walk_to_stop and walk_from_stop. An errand run during a shift has no return_home
(the person goes back to work), and neither does one whose time on the way home would overlap a commute.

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


def _walk_miles(rid, salt, district):
    lo, hi = STOP_MILES.get(district, (.12, .45))
    return lo + (hi - lo) * _u(rid, salt)


def commutes(sim):
    """What legs.csv needs from the simulator (COMMUTE_LEGS): every trip to and from work at an organization in the city,
    and every bus ride. The records hold neither the commute nor which way a ride went; the Person objects and
    day_b.bus_ride do. Movement only: no record is made or changed, and a commute by bus points at its transit_ride.

    Returns (rides, commutes, at_work). rides: {record_id: (person_id, purpose, org_id, is the ride home)}.
    commutes: dicts, one per trip between home and work. at_work: {person_id: [(start, end), ...]}, shift pieces."""
    from . import jobs, mapmiles
    rid = sim.rid
    rides = {rid[i]: v for i, v in sim.rides.items()}
    ride_of = {}
    for i, (pid, purpose, oid, back) in sim.rides.items():
        if purpose == "commute":
            ride_of[(pid, "from_work" if back else "to_work")] = i
    late, early, gone = {}, {}, set()
    for r in sim.rows:
        kind = r[3]
        if kind == "work.late_or_missed_shift":
            if r[22] >= 420:
                gone.add(r[5])
            else:
                late[r[5]] = r[22]
        elif kind == "work.sent_home_early":
            early[r[5]] = r[22]
    org_d = {o.oid: o.district for o in sim.orgs}
    hh_d = {H.hid: H.district for H in sim.households}
    org_out = {}                       # a person's trips out to a place, by time: an errand on the way home ends the commute early
    for r in sim.rows:
        if r[11] == "in_person" and r[25] in MOVING and r[25] != "transit" and r[24] > 0 and r[5] and r[3] != "transportation.transit_ride":
            place = next((x for x in (r[8], r[7]) if x in org_d), None)
            if place:
                org_out.setdefault(r[5], []).append((r[1], place))
    out, at_work = [], {}
    for p in sim.persons:
        if not p.works or p.wfh or p.inpatient or not p.shift or p.pid in gone:
            continue
        org = jobs.workplace(p)
        if org is None or org.district == "EXT":
            continue
        if p.student in ("public_k12", "private_k12") and not sim.cfg.get("NIGHT_STUDENTS") and sim.cal["school_day"]:
            continue                   # without NIGHT_STUDENTS a pupil's shift holds the school day, not the job's hours
        H = p.hh
        at_work[p.pid] = list(p.shift)
        if sim.commute_mode(p) not in ("car", "carpool", "transit", "walk", "bike", "rideshare"):
            continue
        miles = mapmiles.one_way(sim, H, org)
        miles = sim.dist(H.district, org.district) if miles is None else miles
        shift = p.shift
        ends = []                      # (kind, minute of the shift start or end)
        if len(shift) > 1 and shift[0][0] == 0:          # overnight: home in the morning, back for the evening
            ends = [("from_work", shift[0][1]), ("to_work", shift[-1][0])]
        else:
            for s, e in shift:
                ends += [("to_work", s), ("from_work", e)]
        first, last = min(s for s, _ in shift), max(e for _, e in shift)
        for kind, m in ends:
            if (kind == "to_work" and m <= 0) or (kind == "from_work" and m >= 1439):
                continue
            mode, record = sim.commute_mode(p), ""
            minutes = p.cm
            if kind == "to_work":
                start = m - minutes + (late.get(p.pid, 0) if m == first else 0)
            else:
                start = m - (early.get(p.pid, 0) if m == last else 0)
            if mode == "transit":
                day_end = (kind == "to_work" and (m == first or shift[0][0] == 0)) or (kind == "from_work" and (m == last or shift[0][0] == 0))
                i = ride_of.get((p.pid, kind)) if day_end else None
                if i is not None:
                    record, start, minutes = rid[i], sim.rows[i][1], sim.rows[i][22]
                else:                  # no ride was made (no bus then, or a break in a split shift): another way, no record
                    alt = sim.no_bus.get((p.pid, kind))
                    mode = alt or ("walk" if miles <= .9 else "carpool")
            dist = miles
            if kind == "from_work" and mode != "transit":
                stop = next((x for x in sorted(org_out.get(p.pid, ())) if m <= x[0] <= start + minutes + 30), None)
                if stop is not None:   # an errand on the way home: the trip from work ends there, and the errand's leg goes on
                    cut = max(1, min(minutes, stop[0] - start))
                    other = mapmiles.one_way(sim, org, stop[1])
                    dist = sim.dist(org.district, org_d[stop[1]]) if other is None else other
                    minutes = cut
            out.append(dict(pid=p.pid, kind=kind, start=start, minutes=minutes, miles=dist, mode=mode, org=org.oid, record=record,
                            home=hh_d[H.hid], work=org.district))
    return rides, out, at_work


def build(run_dir, sim=None):
    """Read a run directory's records, organizations and households; return the legs as rows (lists, in COLS order).
    With `sim` and COMMUTE_LEGS, rows also carry org_id, and commutes and bus rides are added (commutes above)."""
    more = sim is not None and sim.cfg.get("COMMUTE_LEGS")
    rides, work, at_work = commutes(sim) if more else ({}, [], {})
    ridden = {(pid, oid, back) for pid, purpose, oid, back in rides.values() if purpose != "commute" and oid}
    other = {(pid, oid): mode for (pid, oid), mode in sim.no_bus.items()} if more else {}
    moving = {}                        # person -> (start, end) of each commute
    for c in work:
        moving.setdefault(c["pid"], []).append((c["start"], c["start"] + max(1, c["minutes"])))
    org_d, hh_d = {}, {}
    with open(os.path.join(run_dir, "organizations.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            org_d[r["org_id"]] = r["district"]
    with open(os.path.join(run_dir, "households.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            hh_d[r["household_id"]] = r["district"]
    trips = {}
    date = None
    rode = {}                          # bus ride records: record_id -> (minute, minutes, miles)
    with open(os.path.join(run_dir, "records.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            date = date or r["timestamp_local"][:10]
            if r["record_id"] in rides:        # the ride is its own leg below, not a trip out and back
                rode[r["record_id"]] = (_minute(r["timestamp_local"]), int(r["time_minutes"] or 0), float(r["travel_miles"] or 0))
                continue
            mode = r["travel_mode"]
            if mode not in MOVING or r["channel"] != "in_person" or not r["actor_person_id"]:
                continue
            miles = float(r["travel_miles"] or 0)
            if miles <= 0:
                continue
            t = _minute(r["timestamp_local"])
            place = next((org_d[x] for x in (r["to_party_id"], r["from_party_id"]) if x in org_d), None)
            home = hh_d.get(r["household_id"], r["district"])
            trips.setdefault(r["actor_person_id"], []).append(
                dict(rid=r["record_id"], t=t, stay=int(r["time_minutes"] or 0), miles=miles, mode=mode, place=place or home, home=home,
                     org=place is not None,
                     oid=next((x for x in (r["to_party_id"], r["from_party_id"]) if x in org_d), "")))
    out = []
    hh_d_of = {p.pid: p.hh.district for p in sim.persons} if more else {}

    def leg(rid, pid, kind, start, minutes, miles, mode, end, d, oid=""):
        if start < 0 or start + minutes > 1440:      # a leg that falls before midnight or after it belongs to another day
            return
        if kind == "return_home" and any(a < start + int(round(minutes)) and start < b for a, b in moving.get(pid, ())):
            return                                   # they are on the way to or from work then
        out.append([None, rid, pid, kind, start, int(round(minutes)), round(miles, 2), mode, end, d] + ([oid] if more else []))

    for pid, lst in trips.items():
        lst.sort(key=lambda x: (x["t"], x["rid"]))
        for i, x in enumerate(lst):
            rid, mode, t, oid = x["rid"], x["mode"], x["t"], x["oid"]
            travel = one_way_minutes(x["miles"], mode)
            leave = t + x["stay"]
            home_at = leave + travel
            nxt = lst[i + 1] if i + 1 < len(lst) else None
            chained = nxt is not None and nxt["t"] - one_way_minutes(nxt["miles"], nxt["mode"]) < home_at + CHAIN_GAP
            goes_home = not chained and leave < 1440
            # with commutes: an errand run from work goes back to work, not home; one just before work goes straight there
            if any(s <= leave < e for s, e in at_work.get(pid, ())) or any(a < home_at and leave < b for a, b in moving.get(pid, ())):
                goes_home = False
            if mode == "transit":
                lo, hi = STOP_MILES.get(x["place"], (.12, .45))
                hlo, hhi = STOP_MILES.get(x["home"], (.12, .45))
                w_place = lo + (hi - lo) * _u(rid, "stop-place")
                w_home = hlo + (hhi - hlo) * _u(rid, "stop-home")
                mp, mh = w_place / WALK_MPH * 60, w_home / WALK_MPH * 60
                out_ride, back_ride = (pid, oid, False) in ridden, (pid, oid, True) in ridden
                if not out_ride:               # a ride with a record carries its own walks
                    leg(rid, pid, "walk_to_stop", t - travel - mh, mh, w_home, "walk", "home", x["home"], oid)
                    leg(rid, pid, "walk_from_stop", t - mp, mp, w_place, "walk", "place", x["place"], oid)
                if goes_home and not back_ride:
                    if (pid, oid) in other:    # no bus at that hour: home another way
                        m2 = other[(pid, oid)]
                        leg(rid, pid, "return_home", leave, one_way_minutes(x["miles"], m2), x["miles"] / 2, m2, "home", x["place"], oid)
                        continue
                    leg(rid, pid, "walk_to_stop", leave, mp, w_place, "walk", "place", x["place"], oid)
                    leg(rid, pid, "return_home", leave + mp, travel, x["miles"] / 2, mode, "home", x["place"], oid)
                    leg(rid, pid, "walk_from_stop", leave + mp + travel, mh, w_home, "walk", "home", x["home"], oid)
                continue
            park = mode in ("car", "carpool") and x["org"] and x["place"] in PARK_DISTRICTS
            wp = 0.0
            if park:
                wp = PARK_MILES[0] + (PARK_MILES[1] - PARK_MILES[0]) * _u(rid, "park")
                mp = wp / WALK_MPH * 60
                leg(rid, pid, "walk_from_parking", t - mp, mp, wp, "walk", "place", x["place"], oid)
                if goes_home:
                    leg(rid, pid, "walk_to_parking", leave, mp, wp, "walk", "place", x["place"], oid)
                    leave += mp
            if goes_home and mode != "ambulance":
                leg(rid, pid, "return_home", leave, travel, x["miles"] / 2, mode, "home", x["place"], oid)
    # bus rides with a record: the walk to the stop, the ride itself (to_work, from_work or bus_ride) and the walk from it
    for rid, (pid, purpose, oid, back) in rides.items():
        if rid not in rode:
            continue
        t, minutes, miles = rode[rid]
        a_d, b_d = hh_d_of[pid], org_d.get(oid, hh_d_of[pid])
        if back:
            a_d, b_d = b_d, a_d
        w1, w2 = _walk_miles(rid, "stop-a", a_d), _walk_miles(rid, "stop-b", b_d)
        leg(rid, pid, "walk_to_stop", t - w1 / WALK_MPH * 60, w1 / WALK_MPH * 60, w1, "walk", "place" if back else "home", a_d, oid)
        leg(rid, pid, "bus_ride", t, max(1, minutes), miles, "transit", "home" if back else "place", a_d, oid)
        leg(rid, pid, "walk_from_stop", t + minutes, w2 / WALK_MPH * 60, w2, "walk", "home" if back else "place", b_d, oid)
    for c in work:
        if c["record"]:        # by bus: the ride above is the leg
            continue
        to = c["kind"] == "to_work"
        leg("", c["pid"], c["kind"], c["start"], max(1, c["minutes"]), c["miles"], c["mode"], "place" if to else "home",
            c["home"] if to else c["work"], c["org"])
    out.sort(key=lambda r: (r[4], r[1], r[3], r[2]))
    rows = []
    for n, r in enumerate(out):
        r[0] = "L%07d" % (n + 1)
        r[4] = _stamp(date, r[4])
        rows.append(r)
    return rows


def write(run_dir, path=None, sim=None):
    rows = build(run_dir, sim)
    path = path or os.path.join(run_dir, "legs.csv")
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(COLS + (["org_id"] if sim is not None and sim.cfg.get("COMMUTE_LEGS") else []))
        w.writerows(rows)
    return len(rows)


def from_simulator(path):
    """Is this a legs.csv the simulator wrote with COMMUTE_LEGS? Its commutes cannot be rebuilt from the tables."""
    if not os.path.exists(path):
        return False
    with open(path, newline="", encoding="utf-8") as f:
        return "org_id" in next(csv.reader(f), [])


def had_commutes(run_dir):
    """Was the run simulated with COMMUTE_LEGS (persons.csv then has usual_shift)?"""
    path = os.path.join(run_dir, "persons.csv")
    if not os.path.exists(path):
        return False
    with open(path, newline="", encoding="utf-8") as f:
        return "usual_shift" in next(csv.reader(f), [])


if __name__ == "__main__":
    for d in sys.argv[1:]:
        if from_simulator(os.path.join(d, "legs.csv")):
            print("%s: legs.csv was written by the simulator, with commutes; kept as it is" % d)
        elif had_commutes(d):
            sys.exit("%s: this run had commutes, which only the simulator can write; run it again to get legs.csv" % d)
        else:
            print("%s: %d legs" % (d, write(d)))
