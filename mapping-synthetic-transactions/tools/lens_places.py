"""Where each systems-lens entry touches the city in Full scale (decision 4.15).

The city plan spec's `lens_attachments` ties lens entries to landmarks, areas
and roads. This writes what the viewer needs to light them up: a name, and the
buildings, outline or road line of each place. An entry with no place of its
own is left out, and the panel says it covers the block or the whole suburb.

History is never written on the land, so an entry's place carries the name of
what stands there today (TODAY), and two places are never drawn: the blocks
rated red in 1938, and the farms that are gone (NOT_DRAWN).

It also writes each block's outline: the convex hulls of its households'
buildings, one for each cluster (homes within LINK metres of each other) that
holds at least SHARE of them, MARGIN metres out.

Writes data/plan/v3/lens-places.json. Deterministic: run it again after a
change to the plan, the attachments or the block households.

    python3 tools/lens_places.py
"""
import collections, csv, glob, json, math, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = lambda *a: os.path.join(ROOT, *a)
LINK, SHARE, MARGIN = 130, 0.06, 16
NOT_DRAWN = {'d2-red-rated-blocks', 'd3-kettle-yoder-dairies'}
# skip: a second name for a place its entry already has
SKIP = {'d5-atms', 'd2-spur-exhaust-zone'}
TODAY = {
    'd1-renewal-area': 'Civic Center and parking blocks',
    'd1-former-rooming-hotels': 'Office towers and lofts',
    'd1-walkups': 'Walk-ups on Market Street',
    'd4-mill-houses': 'Houses along the river',
    'org:O0657': 'Plasma center in Garfield Park',
    'd5-dollar-stores': 'Two of the three dollar stores',
    'd5-former-bank': 'Former bank branch',
    'd6-crossroads-chapel': 'Crossroads Chapel',
    'd6-rivera-produce': 'Rivera Produce Farm',
    'd6-tolliver-valley-orchards': 'Tolliver Valley Orchards',
    'd6-bittersweet': 'Bittersweet Greenhouse & Nursery',
    'd2-medianville-works-site': 'Warehouses on the Medianville Works site',
    'geo:interstate-spur': 'The I-361 Spur',
    'geo:old-rail-bed': 'Old rail bed',
}
# an entry whose attachment is only a zone round a road is shown by the road; the plasma center is shown where the city has it,
# in the inner suburbs, not at the Downtown store the plan spec named (`org:` is an organization's own building)
INSTEAD = {'d2-spur-exhaust-zone': 'geo:interstate-spur', 'd1-old-department-store': 'org:O0657'}


def hull(pts):
    pts = sorted(set(pts))
    if len(pts) < 3:
        return pts

    def half(ps):
        out = []
        for p in ps:
            while len(out) > 1 and (out[-1][0] - out[-2][0]) * (p[1] - out[-2][1]) - (out[-1][1] - out[-2][1]) * (p[0] - out[-2][0]) <= 0:
                out.pop()
            out.append(p)
        return out[:-1]
    return half(pts) + half(pts[::-1])


def clusters(pts):
    """Groups of points joined by steps of LINK metres or less."""
    grid = collections.defaultdict(list)
    for i, (x, z) in enumerate(pts):
        grid[(math.floor(x / LINK), math.floor(z / LINK))].append(i)
    seen, out = set(), []
    for s in range(len(pts)):
        if s in seen:
            continue
        seen.add(s)
        todo, group = [s], []
        while todo:
            i = todo.pop()
            group.append(i)
            gx, gz = math.floor(pts[i][0] / LINK), math.floor(pts[i][1] / LINK)
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    for j in grid.get((gx + a, gz + b), ()):
                        if j not in seen and math.dist(pts[i], pts[j]) <= LINK:
                            seen.add(j)
                            todo.append(j)
        out.append(group)
    return out


def outline(rows, size):
    """rows: (building_id, x, z), one for each household."""
    out = []
    for g in clusters([(x, z) for _, x, z in rows]):
        if len(g) < SHARE * len(rows):
            continue
        pts = []
        for i in g:
            b, x, z = rows[i]
            r = max(size.get(b, (12, 12))) / 2 + MARGIN
            pts += [(round(x + r * math.cos(k * math.pi / 4)), round(z + r * math.sin(k * math.pi / 4))) for k in range(8)]
        out.append([list(p) for p in hull(pts)])
    return sorted(out)


def main():
    spec = json.load(open(P('reference/medianville-city-plan-spec.json')))
    county = json.load(open(P('data/plan/v3/county.json')))
    doc = json.load(open(P('systems-lens/blocks.json')))
    built = {}
    for f in sorted(glob.glob(P('data/plan/v3/chunks/*.json'))):
        for b in json.load(open(f))['buildings']:
            built[b['building_id']] = b
    marks = {l['landmark_id']: l for l in county['landmarks']}
    at = {l['id']: l.get('at') or {} for l in spec['landmarks']}
    geo = {'geo:' + g['id']: g for g in spec['geography']}
    site = {'org:' + r['org_id']: r['building_id'] for r in csv.DictReader(open(P('data/plan/v3/org_sites.csv')))}

    def place(key):
        if key in geo:
            g = geo[key]
            return {'name': TODAY.get(key, g['name']), 'line': [[round(x), round(z)] for x, z in g['pts']], 'w': 2 * g['half_width']}
        if key in site:
            b = built[site[key]]
            return {'name': TODAY[key], 'b': [[b['building_id'], b['x'], b['z']]]}
        l, a = marks[key], at.get(key, {})
        out = {'name': TODAY.get(key, l['name'])}
        ids = [b for b in l['building_ids'] if b in built]
        polys = a.get('polygons') or ([a['polygon']] if a.get('polygon') else [])
        if ids:
            out['b'] = [[b, built[b]['x'], built[b]['z']] for b in ids]
        elif polys:
            out['poly'] = polys
        elif a.get('line'):
            out['line'], out['w'] = a['line'], 20
        elif a.get('radius'):
            (x, z), r = a['xz'], a['radius']
            out['poly'] = [[[round(x + r * math.cos(k * math.pi / 12)), round(z + r * math.sin(k * math.pi / 12))] for k in range(24)]]
        else:
            raise SystemExit(f'{key} has nothing to draw: give it a place in the spec, or name it in NOT_DRAWN or SKIP')
        return out

    known = {b['id'] + '/' + c['id'] for b in doc['blocks'] for c in b['contexts']}
    places, entries, told = {}, {}, []
    for k, v in spec['lens_attachments'].items():
        if k not in known:
            continue
        own = [x for x in v['attach'] if not x.startswith(('area:', 'district:'))]
        # an entry about a place that is never drawn stays in words, whatever else it is attached to
        if NOT_DRAWN & set(own):
            told.append(k)
            continue
        keys = [x for x in dict.fromkeys(INSTEAD.get(x, x) for x in own) if x not in SKIP]
        if not keys:
            continue
        for x in keys:
            places.setdefault(x, place(x))
        entries[k] = keys

    rows = collections.defaultdict(list)
    block_of = {r['household_id']: r['block_id'] for r in csv.DictReader(open(P('systems-lens/block-households.csv')))}
    for r in csv.DictReader(open(P('data/plan/v3/addresses.csv'))):
        if r['household_id'] in block_of:
            rows[block_of[r['household_id']]].append((r['building_id'], float(r['x']), float(r['z'])))
    size = {b: (v['w'], v['d']) for b, v in built.items()}
    out = {'note': 'Written by tools/lens_places.py; do not edit by hand.', 'plan_version': county['plan_version'],
           'blocks': {b['id']: {'outline': outline(rows[b['id']], size)} for b in doc['blocks']},
           'entries': dict(sorted(entries.items())), 'told': sorted(told), 'places': dict(sorted(places.items()))}
    with open(P('data/plan/v3/lens-places.json'), 'w') as f:
        json.dump(out, f, separators=(',', ':'), ensure_ascii=False)
        f.write('\n')
    print(len(entries), 'entries with a place,', len(told), 'told only in words, of', len(known))
    for b, v in out['blocks'].items():
        print(b, len(v['outline']), 'outlines')


if __name__ == '__main__':
    main()
