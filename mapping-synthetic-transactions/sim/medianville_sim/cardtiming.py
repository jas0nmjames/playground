"""card_timing.csv: when a card payment was held, charged and posted (config CARD_TIMING).

A sidecar with one row per record, only for card payments where timing matters; records.csv keeps one final amount each.

  - Pay-at-the-pump (debit, prepaid and credit): the station first holds a flat amount, then the sale replaces it. Card
    networks allow a hold of up to $175 and expect it cleared within about two hours, though some banks keep it for a
    day or more (press reports; not opened at a primary source, so the hold amounts, release times and share of slow
    releases below are estimates). On debit and prepaid cards the hold really does take the money out of reach: a later
    card payment that day can be declined, or overdraw the account, because of it (led_to). Autopays and other bank
    debits are not affected.
  - Restaurant and bar tabs: the card is authorized before the tip, which is added afterwards. A sit-down meal's amount
    already holds a 19% tip (day_b.SIMPLE); a fine dining or bar tab is taken to hold 15-22% (estimate, from the record
    id). The record's amount is the final one.
  - Other debit purchases by accounts that ran low today (under LOW at the end of the day): they post the next business
    day (estimate), when a second debit may already be ahead of them.

Columns: record_id;
  held_amount   what was first authorized; empty if it was the final charge
  held_at       when (ISO, local); empty: at the record's own time
  charged_at    when the final amount was known: the pump stopped, the tip was added, or the sale itself
  tip_amount    dollars of tip already inside the record's amount
  posted_at     when the charge posts and any hold ends; on every row (a next-day posting is at 06:00, an estimate)
  led_to        the record_id of a later decline or overdraft this hold caused
Everything is derived after the day, from the records, the wallets and the holds taken during it.
"""
import csv
import datetime as dt
import os

from .config import bank_day, side_rng

COLS = ["record_id", "held_amount", "held_at", "charged_at", "tip_amount", "posted_at", "led_to"]
POSTS_AT = 360          # 06:00 (estimate)
HOLDS = ((75.0, .15), (100.0, .30), (125.0, .30), (175.0, .25))   # what stations hold (estimate)
SLOW_RELEASE = .15          # banks that keep the hold until the next business day (estimate)
FAST_MINUTES = (5, 120)     # the others clear it when the sale's final amount arrives
TIPPED = ("food.sit_down_restaurant", "discretionary.fine_dining", "food.bar_tab")
LOW = 50.0


def _family(m):
    return "prepaid" if m == "prepaid" else "bank"


def pump(sim, P, W, idx, method, t, amt):
    """Called when a card payment at a gas pump goes through: draw the hold, and keep it off the account for a while."""
    rng = side_rng(sim.cfg["RANDOM_SEED"], "pump", sim.cal["iso"], P.pid, idx)
    r, acc = rng.random(), 0.0
    for hold, share in HOLDS:
        acc += share
        if r < acc:
            break
    hold = max(hold, amt)
    release = None if rng.random() < SLOW_RELEASE else t + rng.randint(*FAST_MINUTES)     # None: next business day
    sim.pumps[idx] = dict(hold=hold, release=release)
    if method in ("debit", "prepaid"):
        # the sale already left the balance; the rest of the hold is held on top, up to what is there (partial approval)
        extra = min(hold - amt, max(0.0, W.avail(method)))
        if extra > 0:
            sim.holds.setdefault((W.wid, _family(method)), []).append((t, 1440 if release is None else release, extra, idx))


def held(sim, W, method, t):
    """Dollars a pump hold keeps off this account at minute t."""
    if method not in ("debit", "prepaid"):
        return 0.0
    return sum(x for a, b, x, _ in sim.holds.get((W.wid, _family(method)), ()) if a <= t < b)


def blame(sim, W, method, t, idx):
    """Record idx was declined or overdrew only because of a hold."""
    for a, b, _, p in sim.holds.get((W.wid, _family(method)), ()):
        if a <= t < b:
            sim.hold_caused.setdefault(p, idx)
            return


def moved(sim, new):
    """Rows were taken out of the day (help_gaps.drop_meals): new maps each kept row's old position to its new one."""
    sim.pumps = {new[i]: h for i, h in sim.pumps.items()}
    sim.hold_caused = {new[p]: new[i] for p, i in sim.hold_caused.items()}
    sim.holds = {k: [(a, b, x, new[p]) for a, b, x, p in v] for k, v in sim.holds.items()}


def _next_bank_day(d):
    d += dt.timedelta(days=1)
    while not bank_day(d):
        d += dt.timedelta(days=1)
    return d


def _stamp(d, m):
    return "%sT%02d:%02d:00" % (d.isoformat(), m // 60, m % 60)


def build(sim):
    """The sidecar's rows, after records.csv is written (sim.rid holds the record ids)."""
    today = sim.cal["date"]
    nxt = _next_bank_day(today)
    pmap = {p.pid: p for p in sim.persons}
    seed, rid, out = sim.cfg["RANDOM_SEED"], sim.rid, []
    for i, r in enumerate(sim.rows):
        t, kind, method, amt, outcome = r[1], r[3], r[12], r[14], r[26]
        if method not in ("debit", "credit", "prepaid") or outcome not in ("completed", "partial") or amt <= 0:
            continue
        held_amount, tip, led_to = "", "", ""
        posted = _stamp(nxt, POSTS_AT)
        charged = t
        if i in sim.pumps:
            h = sim.pumps[i]
            charged = min(1439, t + r[22])              # the pump stops: the record's minutes after it starts
            if h["hold"] - amt >= .005:
                held_amount = "%.2f" % h["hold"]
            if h["release"] is not None:
                posted = _stamp(today, min(1439, max(charged, h["release"])))
            if i in sim.hold_caused:
                led_to = rid[sim.hold_caused[i]]
        elif kind in TIPPED and r[11] == "in_person":
            rng = side_rng(seed, "tip", sim.cal["iso"], r[5], t, kind)
            food = max(0.0, r[13] - r[19])      # before sales tax
            share = .19 if kind == "food.sit_down_restaurant" else rng.uniform(.15, .22)
            x = round(min(amt, food - food / (1 + share)), 2)
            if x <= 0:
                continue
            held_amount, tip = "%.2f" % (amt - x), "%.2f" % x
            charged = min(1439, t + r[22] + rng.randint(5, 90))
        else:
            P = pmap.get(r[5])
            W = P.wallet if P is not None else None
            if not (method == "debit" and r[2] == "purchase" and r[11] == "in_person" and W is not None and W.bank is not None and W.bank < LOW):
                continue
        out.append([rid[i], held_amount, "", _stamp(today, charged), tip, posted, led_to])
    out.sort()
    return out


def write(sim, out):
    rows = build(sim)
    with open(os.path.join(out, "card_timing.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(COLS)
        w.writerows(rows)
    return len(rows)
