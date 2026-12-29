"""Trip miles from the map (config MAP_MILES, ADDRESSES_DIR).

The simulator otherwise takes miles from a district-to-district table with noise, unrelated to where the map puts the
home and the destination. Here: street miles m = straight-line miles x 1.2. The countryside and suburbs are drawn
compressed while records keep true miles (city plan decision C20), so only short trips use the map as it is: up to 0.9
miles is m itself; beyond that miles = 0.9 + (m - 0.9) x k, with k solved for each pair of districts so that the pair's
average is the table's (config.DIST and INTRA); within one district k is at most K_WITHIN, so there the average can
fall short of the table's. Households or organizations with no position in their district (small
test cities, other ids) fall back to the table.
"""
import csv
import os

import numpy as np

from .config import DIST, DISTRICTS

STREET = 1.2       # street miles per straight-line mile (estimate)
NEAR = 0.9         # miles the map is taken at face value, the engine's walking limit
METRES_PER_MILE = 1609.344
K_WITHIN = 3.0     # the most a same-district trip is stretched: no long tails in a compact town, at the cost of its average
LONG, PAST_LONG = 30.0, .28      # past 30 miles one way the stretch eases off, so the longest round trip is about the district table's 82
SAMPLE = 300       # households a district used to solve k
PROJECT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


class Geo:
    def __init__(self, sim, folder):
        folder = folder if os.path.isabs(folder) else os.path.join(PROJECT, folder)
        hh = {H.hid: H.district for H in sim.households}
        org = {o.oid: o.district for o in sim.orgs}
        self.pos, self.hood = {}, {}
        for name, key, want in (("addresses.csv", "household_id", hh), ("org_sites.csv", "org_id", org)):
            with open(os.path.join(folder, name), newline="", encoding="utf-8") as f:
                for r in csv.DictReader(f):
                    if want.get(r[key]) == r["district"]:
                        self.pos[r[key]] = (float(r["x"]), float(r["z"]), r["district"])
                        self.hood[r[key]] = r.get("neighbourhood")
        self.k = self._solve(sim)

    def _solve(self, sim):
        homes, orgs = {}, {}
        for d in DISTRICTS:
            h = [self.pos[H.hid] for H in sim.households if H.district == d and H.hid in self.pos]
            o = [(self.pos[x.oid], x.size ** .5) for x in sim.orgs if x.district == d and x.oid in self.pos]
            if h:
                h = h[::max(1, len(h) // SAMPLE)]
                homes[d] = np.array([p[:2] for p in h])
            if o:
                orgs[d] = (np.array([p[:2] for p, _ in o]), np.array([w for _, w in o]))
        k = {}
        for i, a in enumerate(DISTRICTS):
            for b in DISTRICTS[i:]:
                near = far = n = 0.0
                for x, y in ((a, b), (b, a)):
                    if x not in homes or y not in orgs:
                        continue
                    xy, w = orgs[y]
                    d = homes[x][:, None, :] - xy[None, :, :]
                    m = np.sqrt((d * d).sum(axis=2)) / METRES_PER_MILE * STREET
                    wt = w / w.sum() / len(homes[x])
                    near += float((np.minimum(m, NEAR) * wt).sum())
                    far += float((np.maximum(m - NEAR, 0.0) * wt).sum())
                    n += 1
                if n:
                    v = max(0.0, (DIST[(a, b)] - near / n) / (far / n)) if far else 1.0
                    k[(a, b)] = k[(b, a)] = min(v, K_WITHIN) if a == b else v
        return k

    def street(self, a, b):
        """Street miles between two located ids as the map draws them, or None."""
        p, q = self.pos.get(a), self.pos.get(b)
        if p is None or q is None:
            return None
        return ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) ** .5 / METRES_PER_MILE * STREET

    def miles(self, a, b):
        """One-way miles for the records between two located ids, or None."""
        m = self.street(a, b)
        if m is None:
            return None
        if m <= NEAR:
            return m
        v = NEAR + (m - NEAR) * self.k.get((self.pos[a][2], self.pos[b][2]), 1.0)
        return v if v <= LONG else LONG + (v - LONG) * PAST_LONG


def ident(x):
    """The id of a household, an organization, or an id."""
    return getattr(x, "hid", None) or getattr(x, "oid", None) or x


def one_way(sim, frm, to):
    geo = sim.geo
    if geo is None or frm is None or to is None:
        return None
    return geo.miles(ident(frm), ident(to))
