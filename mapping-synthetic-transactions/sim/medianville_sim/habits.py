"""Usual places (config HABITS).

Without it every visit is a fresh draw, so a household rarely goes back to the same store. With it each household has a
usual grocery store, gas station (one for trips from home and one for trips from work), church and laundromat, and each
person a usual coffee shop, pharmacy, doctor's office and dentist. The usual place is drawn once, from the run seed and
the household or person alone, with the same size-and-distance weights Sim.pick uses, so no organization's share of
visits moves much. It is the same on every day. Each visit goes there with the probability in STICK and is otherwise
drawn as before; a usual place that is closed today, or does not take what the household must pay with, is skipped.

STICK is set so that a return visit on another day goes to the same place about as often as these targets, all
estimates with no counting source: grocery about 60% (main shops and fill-ins together; higher pulls the grocery
shares of the districts off their weights, D2 most), gas 45-55%, coffee 60-70%, pharmacy about 90%, doctor, dentist and
church about 95%.
"""
import bisect
import math

from .config import DIST, INTRA, side_rng

FILL_AT_MAIN = .25      # estimate: how often a fill-in that would go to another kind of store goes to the usual main one
STICK = {"grocery": .92, "gas": .70, "coffee": .89, "pharmacy": .95, "church": .975, "laundromat": .95, "doctor": .975, "dentist": .975}


def _draw(sim, rng, kinds, origin, scale, who, needs):
    """Sim.pick's weights over every outlet of these kinds, open today or not."""
    key = ("habit", kinds, origin, scale, who, needs)
    c = sim._pc.get(key)
    if c is None:
        lst, cum, tot = [], [], 0.0
        skip = sim.NOT_FOR.get(who, ())
        for k in kinds:
            for o in sim.by_kind.get(k, ()):
                if o.district == "EXT" or any(x in o.name for x in skip) or any(n not in o.acc for n in needs):
                    continue
                tot += (o.size ** .5) * math.exp(-DIST[(origin, o.district)] / scale)
                lst.append(o)
                cum.append(tot)
        c = sim._pc[key] = (lst, cum, tot)
    if not c[0]:
        return None
    return c[0][min(bisect.bisect(c[1], rng.random() * c[2]), len(c[0]) - 1)]


def favourite(sim, cat, key, origin, kinds, scale, who=None, needs=()):
    origin = origin if origin in INTRA else "D2"
    memo = (cat, key, origin, who)
    if memo not in sim.usual:
        rng = side_rng(sim.cfg["RANDOM_SEED"], "habit", cat, key, origin)
        sim.usual[memo] = _draw(sim, rng, kinds, origin, scale, who, needs)
    return sim.usual[memo]


def goes(sim, cat, key):
    """Does this visit go to the usual place? A stream per household or person, day and visit of the day."""
    n = sim.habit_n[(cat, key)] = sim.habit_n.get((cat, key), 0) + 1
    return side_rng(sim.cfg["RANDOM_SEED"], "habit_use", cat, key, sim.cal["iso"], n).random() < STICK.get(cat, STICK["grocery"])


def usual(sim, cat, key, origin, kinds, scale, who=None):
    """The usual place for this visit, or None to draw one as before."""
    o = favourite(sim, cat, key, origin, kinds, scale, who)
    if o is None or o.open is None or o.kind not in kinds or not goes(sim, cat, key):
        return None
    return o


def usual_grocery(sim, H, kindw, scale):
    """The household's usual grocery store for a main trip, or None to draw one as before. `kindw`: the household's
    (kind, weight) table for a main trip, from which the usual store's kind is drawn."""
    o = _grocer(sim, H, kindw, scale)
    if o is None or o.open is None or not goes(sim, "grocery", H.hid):
        return None
    return o


def _grocer(sim, H, kindw, scale):
    memo = ("grocery", H.hid)
    if memo not in sim.usual:
        rng = side_rng(sim.cfg["RANDOM_SEED"], "habit", "grocery", H.hid)
        k = rng.choices([x[0] for x in kindw], [x[1] for x in kindw])[0]
        if H.district in ("D5", "D6") and not sim.by_kd.get((k, H.district)) and rng.random() < .7:     # day_b.RURAL_LOCAL_SUB
            k = next((kk for kk in ("grocery_full", "grocery_indep", "grocery_discount", "dollar") if sim.by_kd.get((kk, H.district))), k)
        must = (("ebt_snap",) if H.snap else ()) + (("wic",) if H.wic else ())
        sim.usual[memo] = (_draw(sim, rng, (k,), H.district, scale, None, must) or _draw(sim, rng, (k,), H.district, scale, None, must[:1])
                           or _draw(sim, rng, (k,), H.district, scale, None, ()))
    return sim.usual[memo]


def same_kind(sim, H, drawn, kindw, scale, own_scale, kinds, needs=()):
    """For a fill-in, pickup or WIC trip that was going to `drawn`, one of `kinds`: the household's usual main store if it is
    one of those kinds (always when the kinds match, otherwise with FILL_AT_MAIN), else its usual store of drawn's kind,
    else `drawn`."""
    if drawn is None:
        return None
    o = _grocer(sim, H, kindw, scale)
    if o is None or o.kind not in kinds or (o.kind != drawn.kind and not (o.open is not None and side_rng(sim.cfg["RANDOM_SEED"], "habit_fill", H.hid, sim.cal["iso"]).random() < FILL_AT_MAIN)):
        # drawn with this trip's own distance weights (own_scale), so fill-ins stay as local as they were
        o = favourite(sim, "grocery_%s_%g" % (drawn.kind, own_scale), H.hid, H.district, (drawn.kind,), own_scale)
    if o is None or o.open is None or any(n not in o.acc for n in needs) or not goes(sim, "grocery", H.hid):
        return drawn
    return o
