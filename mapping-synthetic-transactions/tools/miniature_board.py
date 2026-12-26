#!/usr/bin/env python3
"""The Miniature's board on A5 (M8, track A): writes data/plan/v3/miniature.js.

Everything comes from three sources, with no randomness:
  - reference/medianville-city-plan-spec.json: the 24 x 18 board and its cells (section 7);
  - data/plan/v3/rep_buildings.csv: every representative building and its tile;
  - data/plan/v3/chunks/*.json and county.json: each representative's model building (era kit, kind, height,
    neighbourhood, street) and the landmarks' names.

The river, rail, roads and creeks are routed along the gaps between the cells the spec names (Jason's choice 1B,
Dec 8): each feature has a source, a target and the corridors it prefers, all given as cell ids, and the route is
the cheapest path over the tiles. A feature may cross a tile that holds representatives only when no free way
exists; those representatives move to the nearest free lot tile of their own cell, and the file lists them.
Local streets join every lot tile to the network. The out-of-town organizations are not a tile (choice 2A): the
viewer prints them on the collar where the State Road leaves the board.

    python3 tools/miniature_board.py           write the file
    python3 tools/miniature_board.py --check   exit 1 if the file is stale
"""
import csv, glob, heapq, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SPEC = os.path.join(ROOT, 'reference', 'medianville-city-plan-spec.json')
PLAN = os.path.join(ROOT, 'data', 'plan', 'v3')
OUT = os.path.join(PLAN, 'miniature.js')

DNAMES = {}  # district names, filled from the plan's county.json in load()

# The proper-name rule of decision 3.36 (city/fs-fine.js, signText): history is never lettered on the land.
JOIN = {'and', 'of', 'the', 'at', 'on', 'in', '&', '–', '-'}
def proper(t):
    return bool(t) and ',' not in t and not re.search(r'\b1[89]\d\d\b|\b20\d\d\b', t) and all(
        (i > 0 and w in JOIN) or re.match(r'^[A-Z0-9]', w) for i, w in enumerate(t.split()))
def sign_text(name):
    name = name or ''
    if re.match(r'^former\b', name, re.I): return None
    m = re.search(r'"([^"]+)"', name)
    if m and proper(m.group(1)): return m.group(1)
    t = re.sub(r'\s*\([^)]*\)\s*', ' ', name).strip()
    return t if proper(t) else None

# ---------- the features, as the spec's section 7 names them, in cell ids ----------
# src / dst: 'edge:W|E|N|S', 'cell:<id>' (a tile beside the cell), 'feat:<id>' (a tile of a feature already routed),
# optionally narrowed by 'near' (a cell the end tile must touch). via: corridors between pairs of cell groups the
# route prefers; inside: cells it may run through cheaply. Order matters: later features cross earlier ones.
FEATURES = [
    dict(id='ash-river', name='Ash River', kind='river', src='edge:W', dst='edge:E',
         via=[(['farms-nw', 'farms-n'], ['dunmore', 'crossroads', 'millrace']), (['uplands'], ['downtown']),
              (['farms-ne'], ['kettle-creek', 'beyond-interstate', 'ashford'])]),
    dict(id='interstate', name='Interstate', kind='interstate', src='edge:N', dst='edge:S',
         via=[(['kettle-creek', 'garfield-park'], ['beyond-interstate']), (['stonebridge'], ['lakeshore'])], straight=True,
         cols=(16, 18)),  # east of the inner suburbs, whatever stands there: the representatives on it move
    dict(id='freight-rail', name='Freight main line', kind='rail', src='edge:E', dst='cell:millrace',
         beside='ash-river', inside=['downtown'], via=[(['farms-ne'], ['ashford', 'beyond-interstate', 'kettle-creek'])]),
    dict(id='freight-rail-west', name='Freight main line', kind='rail', src='feat:freight-rail', src_near='millrace',
         dst='edge:N', via=[(['farms-nw'], ['farms-n'])]),
    dict(id='state-road', name='State Road', kind='state', src='cell:downtown', dst='edge:W', dst_row='outside',
         inside=['crossroads', 'dunmore', 'millrace']),
    dict(id='route-9', name='Route 9', kind='route', src='edge:N', dst='edge:S',
         via=[(['crossroads'], ['millrace']), (['farms-nw'], ['farms-n']), (['farms-sw'], ['fox-branch'])], straight=True),
    dict(id='interstate-spur', name='I-361 Spur', kind='spur', src='feat:interstate', src_near='garfield-park',
         dst='cell:downtown', dst_rows_of='garfield-park', inside=['garfield-park']),
    dict(id='hollow-parkway', name='Hollow Parkway', kind='toll', src='feat:interstate', src_near='lakeshore',
         dst='edge:S', dst_between=['fox-branch', 'stonebridge'], via=[(['fox-branch'], ['stonebridge']), (['southgate'], ['lakeshore'])]),
    dict(id='ashford-road', name='Ashford Road', kind='state', src='feat:interstate', src_near='beyond-interstate',
         dst='cell:ashford', inside=['beyond-interstate']),
    dict(id='old-rail-bed', name='Old rail bed (Dunmore branch)', kind='rail', src='feat:freight-rail-west',
         dst='cell:dunmore', via=[(['farms-nw', 'farms-n'], ['dunmore', 'crossroads'])]),
    dict(id='cutler-run', name='Cutler Run', kind='creek', src='cell:fox-branch', dst='feat:ash-river',
         dst_west_of='downtown', via=[(['millrace'], ['southgate']), (['millrace'], ['downtown'])]),
    dict(id='brannock-run', name='Brannock Run', kind='creek', src='cell:southgate', dst='feat:ash-river',
         dst_east_of='downtown', via=[(['southgate'], ['garfield-park']), (['downtown'], ['garfield-park'])]),
]
WATER = {'river', 'creek', 'reservoir'}
ROADS = {'interstate', 'spur', 'toll', 'state', 'route', 'county', 'street'}


def load():
    spec = json.load(open(SPEC))
    m = spec['miniature']
    nx, ny = m['board']['tiles_x'], m['board']['tiles_y']
    cells = m['cells']
    county = json.load(open(os.path.join(PLAN, 'county.json')))
    DNAMES.update({d['id']: d['name'] for d in county['districts']})
    lm = {l['landmark_id']: l for l in county['landmarks']}
    pos = {}
    for f in sorted(glob.glob(os.path.join(PLAN, 'chunks', '*.json'))):
        for b in json.load(open(f))['buildings']:
            pos[b['building_id']] = b
    reps, order = {}, []
    with open(os.path.join(PLAN, 'rep_buildings.csv')) as fh:
        for r in csv.DictReader(fh):
            rid = r['rep_id']
            if rid not in reps:
                reps[rid] = dict(id=rid, kind=r['rep_kind'], d=r['district'], x=int(r['tile_x']), y=int(r['tile_y']),
                                 stands=0, model=r['model_building_id'])
                order.append(rid)
            reps[rid]['stands'] += 1
    return nx, ny, cells, county, lm, pos, reps, order


def build():
    nx, ny, cells, county, lm, pos, reps, order = load()
    C = {c['id']: c for c in cells}
    cell_at = [[None] * nx for _ in range(ny)]
    for c in cells:
        t = c['tiles']
        for y in range(t['y'], t['y'] + t['h']):
            for x in range(t['x'], t['x'] + t['w']):
                cell_at[y][x] = c['id']
    out_rep = reps.pop('M-OUT')
    order.remove('M-OUT')
    occ = {}
    for rid in order:
        r = reps[rid]
        occ.setdefault((r['x'], r['y']), []).append(rid)
    feat = {}      # (x, y) -> [feature ids]
    kind_of = {}   # feature id -> kind
    paths = {}
    moved = []

    def rect(cid):
        t = C[cid]['tiles']; return t['x'], t['y'], t['x'] + t['w'] - 1, t['y'] + t['h'] - 1

    def near_cell(x, y, cid, d=1):
        x0, y0, x1, y1 = rect(cid)
        return x0 - d <= x <= x1 + d and y0 - d <= y <= y1 + d

    def in_cell(x, y, cid):
        x0, y0, x1, y1 = rect(cid)
        return x0 <= x <= x1 and y0 <= y <= y1

    def corridor(x, y, A, B):
        if any(near_cell(x, y, a) for a in A) and any(near_cell(x, y, b) for b in B): return True
        # the box between the two groups' facing sides
        ra = [rect(a) for a in A]; rb = [rect(b) for b in B]
        ax0, ay0, ax1, ay1 = min(r[0] for r in ra), min(r[1] for r in ra), max(r[2] for r in ra), max(r[3] for r in ra)
        bx0, by0, bx1, by1 = min(r[0] for r in rb), min(r[1] for r in rb), max(r[2] for r in rb), max(r[3] for r in rb)
        if ax1 < bx0 or bx1 < ax0:   # side by side: the columns between them, over the rows either spans
            lo, hi = (ax1, bx0) if ax1 < bx0 else (bx1, ax0)
            return lo <= x <= hi and min(ay0, by0) <= y <= max(ay1, by1)
        if ay1 < by0 or by1 < ay0:
            lo, hi = (ay1, by0) if ay1 < by0 else (by1, ay0)
            return lo <= y <= hi and min(ax0, bx0) <= x <= max(ax1, bx1)
        return False

    out_row = 9  # spec-v1.1 / spec-v2: the out-of-town organizations at (0, 9), where the State Road leaves the board
    mtxt = json.load(open(SPEC))['miniature']['representatives'].get('spec_v1_1', '')
    mm = re.search(r'\((\d+), (\d+)\)', mtxt)
    if mm: out_row = int(mm.group(2))

    def ends(spec, which):
        e = spec[which]; near = spec.get(which + '_near')
        if e.startswith('edge:'):
            s = e[5:]
            pts = [(0, y) for y in range(ny)] if s == 'W' else [(nx - 1, y) for y in range(ny)] if s == 'E' else \
                  [(x, 0) for x in range(nx)] if s == 'N' else [(x, ny - 1) for x in range(nx)]
            if which == 'dst' and spec.get('dst_row') == 'outside': pts = [(0, out_row)]
            if which == 'dst' and spec.get('dst_between'):
                a, b = (rect(c) for c in spec['dst_between'])
                lo, hi = min(a[2], b[2]), max(a[0], b[0])
                lo, hi = min(lo, hi), max(lo, hi)
                pts = [p for p in pts if lo <= p[0] <= hi] or pts
            return pts
        if e.startswith('cell:'):
            cid = e[5:]; x0, y0, x1, y1 = rect(cid)
            pts = [(x, y) for y in range(max(0, y0 - 1), min(ny, y1 + 2)) for x in range(max(0, x0 - 1), min(nx, x1 + 2))]
            if spec.get(which + '_rows_of'):
                r = rect(spec[which + '_rows_of']); pts = [p for p in pts if r[1] <= p[1] <= r[3]] or pts
            return pts
        if e.startswith('feat:'):
            pts = list(paths[e[5:]])
            if near: pts = [p for p in pts if near_cell(p[0], p[1], near)] or pts
            if spec.get('dst_west_of'): pts = [p for p in pts if p[0] < rect(spec['dst_west_of'])[0] + 1] or pts
            if spec.get('dst_east_of'): pts = [p for p in pts if p[0] > rect(spec['dst_east_of'])[2] - 1] or pts
            return pts
        raise ValueError(e)

    def cost(spec, x, y, px, py):
        c = 1.0
        here = feat.get((x, y), [])
        if occ.get((x, y)): c += 30.0                        # displaces representatives: only if nothing else works
        cid = cell_at[y][x]
        inside = spec.get('inside') and any(in_cell(x, y, i) for i in spec['inside'])
        if cid and C[cid]['role'] != 'farms' and not inside: c += 2.0
        if spec.get('via') and any(corridor(x, y, A, B) for A, B in spec['via']): c *= 0.35
        if inside: c *= 0.5
        if spec.get('cols') and not spec['cols'][0] <= x <= spec['cols'][1]: c += 200.0
        if spec.get('beside'):
            if spec['beside'] in here: c += 6.0
            elif any(spec['beside'] in feat.get((x + dx, y + dy), []) for dx, dy in ((0, 1), (0, -1), (1, 0), (-1, 0))): c *= 0.3
        if here: c += 9.0                                      # crossing another feature: one tile, never running along it
        return c

    def route(spec):
        src, dst = ends(spec, 'src'), set(ends(spec, 'dst'))
        if spec['src'].startswith('cell:'):
            cid = spec['src'][5:]
            src = [p for p in src if not in_cell(p[0], p[1], cid) or not occ.get(p)]
        dist, prev, pq = {}, {}, []
        for p in src:
            d0 = cost(spec, p[0], p[1], None, None)
            if p not in dist or d0 < dist[p]:
                dist[p] = d0; prev[p] = None; heapq.heappush(pq, (d0, p, None))
        end = None
        while pq:
            d, p, dirn = heapq.heappop(pq)
            if d > dist.get(p, 1e18): continue
            if p in dst and p not in src: end = p; break
            if p in dst and spec['dst'].startswith('edge:') and p in src and len(src) == 1: end = p; break
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (p[0] + dx, p[1] + dy)
                if not (0 <= q[0] < nx and 0 <= q[1] < ny): continue
                nd = d + cost(spec, q[0], q[1], p[0], p[1]) + (0.6 if spec.get('straight') and dirn and dirn != (dx, dy) else 0.05 if dirn and dirn != (dx, dy) else 0)
                if nd < dist.get(q, 1e18):
                    dist[q] = nd; prev[q] = p; heapq.heappush(pq, (nd, q, (dx, dy)))
        if end is None: raise SystemExit('no route for ' + spec['id'])
        path = []
        p = end
        while p is not None: path.append(p); p = prev[p]
        path.reverse()
        # a feature that ends on a cell stops at the cell's edge: drop the tail inside the cell
        if spec['dst'].startswith('cell:'):
            cid = spec['dst'][5:]
            while len(path) > 1 and in_cell(path[-1][0], path[-1][1], cid) and in_cell(path[-2][0], path[-2][1], cid): path.pop()
        return path

    def free_lot(cid, x, y):
        # the nearest free lot tile of the cell; in a full cell, the lot tile with the fewest buildings, then the nearest
        x0, y0, x1, y1 = rect(cid)
        best = None
        for ty in range(y0, y1 + 1):
            for tx in range(x0, x1 + 1):
                if (tx, ty) in feat: continue
                d = (len(occ.get((tx, ty), [])), abs(tx - x) + abs(ty - y), ty, tx)
                if best is None or d < best[0]: best = (d, (tx, ty))
        return best[1]

    def lay(fid, kind, path):
        kind_of[fid] = kind
        paths[fid] = path
        for p in path:
            feat.setdefault(p, [])
            if fid not in feat[p]: feat[p].append(fid)
            if occ.get(p):
                for rid in occ.pop(p):
                    r = reps[rid]; cid = cell_at[r['y']][r['x']] or cell_at[p[1]][p[0]]
                    nxy = free_lot(cid, r['x'], r['y']) if cid else p
                    moved.append((rid, (r['x'], r['y']), nxy, fid))
                    r['x'], r['y'] = nxy
                    occ.setdefault(nxy, []).append(rid)

    for spec in FEATURES:
        lay(spec['id'], spec['kind'], route(spec))

    # the reservoir: the free 2 x 2 block beside Lakeshore that displaces no one, nearest the cell's centre
    lx0, ly0, lx1, ly1 = rect('lakeshore')
    cx, cy = (lx0 + lx1) / 2, (ly0 + ly1) / 2
    best = None
    for y in range(max(0, ly0 - 2), min(ny - 1, ly1 + 2)):
        for x in range(max(0, lx0 - 2), min(nx - 1, lx1 + 2)):
            blk = [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)]
            if any(b in feat or occ.get(b) for b in blk): continue
            d = (abs(x + 0.5 - cx) + abs(y + 0.5 - cy), y, x)
            if best is None or d < best[0]: best = (d, blk)
    if best:
        rname = next((w['name'] for w in county['water'] if w['kind'] == 'reservoir'), 'Reservoir')
        lay('weller-reservoir', 'reservoir', best[1])
        reservoir_name = rname
    else:
        reservoir_name = None

    # a main street through every town cell of 4 x 4 tiles or more, along its long axis at the middle, unless a road
    # already runs that way inside it; the representatives on it move to the nearest free lot of the cell
    kind_of['main-street'] = 'street'
    for c in cells:
        t = c['tiles']
        if c['role'] == 'farms' or c['id'] == 'crossroads' or min(t['w'], t['h']) < 4: continue
        x0, y0, x1, y1 = rect(c['id'])
        if t['h'] >= t['w']:
            mx = x0 + t['w'] // 2
            line = [(mx, y) for y in range(y0, y1 + 1)]
        else:
            my = y0 + t['h'] // 2
            line = [(x, my) for x in range(x0, x1 + 1)]
        if sum(1 for p in line if any(kind_of.get(f) in ROADS for f in feat.get(p, []))) >= len(line) // 2: continue
        line = [p for p in line if not any(kind_of.get(f) in WATER | {'rail'} for f in feat.get(p, []))]
        lay('main-street:' + c['id'], 'street', line)
    # local streets: every lot tile within reach of a road, by the cheapest way over free tiles (a street crosses water
    # or rail on a bridge, at a cost, and never runs on a tile that holds buildings)
    kind_of['street'] = 'street'
    def is_road(p): return any(kind_of[f] in ROADS for f in feat.get(p, []))
    def wet(p): return not is_road(p) and any(kind_of[f] in WATER | {'rail'} for f in feat.get(p, []))

    def connect(starts, goal):
        dist, prev, pq = {}, {}, []
        for s0 in starts:
            dist[s0] = 0; prev[s0] = None; heapq.heappush(pq, (0, s0))
        while pq:
            d, p = heapq.heappop(pq)
            if d > dist[p]: continue
            if goal(p): return p, prev
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                n2 = (p[0] + dx, p[1] + dy)
                if not (0 <= n2[0] < nx and 0 <= n2[1] < ny) or occ.get(n2): continue
                nd = d + (6 if wet(n2) else 1)
                if nd < dist.get(n2, 1e18): dist[n2] = nd; prev[n2] = p; heapq.heappush(pq, (nd, n2))
        return None, prev

    def pave(hit, prev, stop=()):
        n = 0
        p = prev[hit] if is_road(hit) else hit
        while p is not None and p not in stop:
            if not is_road(p): feat.setdefault(p, []).append('street'); n += 1
            p = prev[p]
        return n

    streets = 0
    for (x, y) in sorted(occ, key=lambda p: (p[1], p[0])):
        if any(is_road((x + dx, y + dy)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): continue
        start = [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                 if 0 <= x + dx < nx and 0 <= y + dy < ny and not occ.get((x + dx, y + dy))]
        if not start: continue  # a lot inside a block of lots: its door is the nearest road (the viewer's door search)
        hit, prev = connect(start, is_road)
        if hit is not None: streets += pave(hit, prev)

    # one network: join road pieces that don't reach the main one
    def comps():
        seen, out = set(), []
        for p in sorted([p for p in feat if is_road(p)], key=lambda p: (p[1], p[0])):
            if p in seen: continue
            comp, q = [], [p]; seen.add(p)
            while q:
                c = q.pop()
                comp.append(c)
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    n2 = (c[0] + dx, c[1] + dy)
                    if n2 in feat and is_road(n2) and n2 not in seen: seen.add(n2); q.append(n2)
            out.append(comp)
        return sorted(out, key=lambda c: (-len(c), min(c)))
    for _ in range(60):
        cs = comps()
        if len(cs) <= 1: break
        main = set(cs[0]); joined = False
        for small in cs[1:]:
            sm = set(small)
            hit, prev = connect(small, lambda p: p in main)
            if hit is not None:
                streets += pave(hit, prev, stop=sm); joined = True; break
        if not joined: break

    # ---------- the tiles ----------
    street_of = {}
    for rid in order:
        r = reps[rid]; b = pos.get(r['model'], {})
        if b.get('street'): street_of.setdefault((r['x'], r['y']), []).append(b['street'])
    names = {f['id']: f['name'] for f in FEATURES}
    tiles = []
    rep_index = {rid: i for i, rid in enumerate(order)}
    for y in range(ny):
        for x in range(nx):
            cid = cell_at[y][x]
            t = {'c': cid}
            fs = feat.get((x, y), [])
            if fs: t['f'] = fs
            if occ.get((x, y)):
                t['k'] = 'lot'; t['b'] = [rep_index[r] for r in sorted(occ[(x, y)], key=rep_index.get)]
            elif any(kind_of[f] in ROADS for f in fs):
                t['k'] = 'road'
                main = [f for f in fs if kind_of[f] in ROADS and kind_of[f] != 'street']
                if main: t['n'] = names[main[0]]
                else:
                    near = {}
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        for s in street_of.get((x + dx, y + dy), []): near[s] = near.get(s, 0) + 1
                    if near: t['n'] = sorted(near.items(), key=lambda kv: (-kv[1], kv[0]))[0][0]
            elif any(kind_of[f] in WATER for f in fs): t['k'] = 'water'
            elif any(kind_of[f] == 'rail' for f in fs): t['k'] = 'rail'
            elif cid and C[cid]['role'] == 'farms': t['k'] = 'farm'
            elif cid: t['k'] = 'park'
            else: t['k'] = 'field'
            tiles.append(t)
    # Ash River Park: Downtown's free tiles on the river (spec section 7)
    for y in range(ny):
        for x in range(nx):
            t = tiles[y * nx + x]
            if t['c'] == 'downtown' and t['k'] == 'park': t['k'] = 'park'

    # ---------- the representatives ----------
    out_reps = []
    for rid in order:
        r = reps[rid]; b = pos.get(r['model'], {})
        e = dict(id=rid, kind=r['kind'], d=r['d'], x=r['x'], y=r['y'], kit=b.get('era_kit'), bk=b.get('kind'),
                 h=round(b.get('h', 0) or 0, 1), stands=r['stands'], nb=b.get('neighbourhood'))
        if r['kind'] == 'landmark':
            lid = b.get('landmark_id') or rid[4:]
            l = lm.get(lid) or lm.get(rid[4:])
            if l and l.get('org') != 'scenery':
                s = sign_text(l.get('name'))
                if s: e['name'] = s
        out_reps.append(e)

    # ---------- cells, districts, labels ----------
    def label_of(cid):
        x0, y0, x1, y1 = rect(cid)
        cxy = ((x0 + x1) / 2, (y0 + y1) / 2)
        cand = [(abs(x - cxy[0]) + abs(y - cxy[1]), y, x) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
        free = [c for c in cand if tiles[c[1] * nx + c[2]]['k'] in ('park', 'farm', 'field')]
        best = min([c for c in free if c[0] <= 2] or cand)  # a free tile near the middle, else the middle
        return [best[2], best[1]]
    out_cells = []
    for c in cells:
        t = c['tiles']
        nbs = c.get('neighbourhoods')
        # a town cell without listed neighbourhoods takes its namesake in the plan: the neighbourhoods of its district whose
        # first word is the cell's id, the one with the most outline parts, then the plan's order (ashford: Ashford Mills)
        kin = [(-len(n['outline']), i, n['name']) for i, n in enumerate(county['neighbourhoods'])
               if n.get('district') == c['district'] and n['name'].lower().split()[0] == c['id']]
        town = min(kin)[2] if kin else None
        name = ' and '.join(nbs) if nbs else ('' if c['role'] == 'farms' else town or DNAMES.get(c['district'], ''))
        if c['id'] == 'crossroads': name = 'Route 9 Crossroads'
        out_cells.append(dict(id=c['id'], district=c['district'], role='farms' if c['role'] == 'farms' else
                              ('hamlet' if c['id'] == 'crossroads' else 'town'), name=name,
                              x=t['x'], y=t['y'], w=t['w'], h=t['h'], label=label_of(c['id'])))
    districts = {}
    for d in ['D1', 'D2', 'D3', 'D4', 'D5', 'D6']:
        own = [c for c in cells if c['district'] == d and (d == 'D6' and c['id'] == 'crossroads' or d != 'D6')]
        big = max(own, key=lambda c: (c['tiles']['w'] * c['tiles']['h'], c['id']))
        districts[d] = dict(name=DNAMES[d], label=label_of(big['id']))

    features = [dict(id=f['id'], name=f['name'], kind=f['kind'], tiles=[list(p) for p in paths[f['id']]]) for f in FEATURES]
    if reservoir_name: features.append(dict(id='weller-reservoir', name=reservoir_name, kind='reservoir', tiles=[list(p) for p in paths['weller-reservoir']]))

    # the toll plaza: where the plaza sits along the Parkway in the plan, as a share of its length
    tp = county['toll_plaza']
    road = next(r for r in county['roads'] if r['road_id'] == tp['road_id'])
    pts = road['pts']
    seg = [((pts[i][0] - pts[i - 1][0]) ** 2 + (pts[i][1] - pts[i - 1][1]) ** 2) ** 0.5 for i in range(1, len(pts))]
    tot = sum(seg) or 1
    bi = min(range(len(pts)), key=lambda i: (pts[i][0] - tp['x']) ** 2 + (pts[i][1] - tp['z']) ** 2)
    share = sum(seg[:bi]) / tot
    pk = paths['hollow-parkway']
    ti = min(len(pk) - 1, max(0, round(share * (len(pk) - 1))))
    # booths stand across the roadway, so the plaza takes the nearest straight tile (not a bend) to that share
    straight = [i for i in range(1, len(pk) - 1) if pk[i - 1][0] == pk[i + 1][0] or pk[i - 1][1] == pk[i + 1][1]]
    if straight: ti = min(straight, key=lambda i: (abs(i - ti), i))
    a, b2 = pk[max(0, ti - 1)], pk[min(len(pk) - 1, ti + 1)]
    toll = dict(tile=list(pk[ti]), along='x' if abs(b2[0] - a[0]) >= abs(b2[1] - a[1]) else 'y')

    outside = dict(rep='M-OUT', edge='west', row=out_row, label='To other towns', orgs=out_rep['stands'])
    return dict(plan_version='plan-v3', spec_version='spec-v3', generator='tools/miniature_board.py', nx=nx, ny=ny,
                districts=districts, cells=out_cells, tiles=tiles, reps=out_reps, features=features,
                outside=outside, toll=toll,
                moved=[dict(rep=m[0], was=list(m[1]), now=list(m[2]), by=m[3]) for m in moved],
                counts=dict(reps=len(out_reps), lot_tiles=sum(1 for t in tiles if t['k'] == 'lot'),
                            road_tiles=sum(1 for t in tiles if t['k'] == 'road'), streets_added=streets))


def render(board):
    body = json.dumps(board, ensure_ascii=False, separators=(',', ':'))
    return ('// The Miniature\'s board on A5: written by tools/miniature_board.py from spec-v3\'s cells, rep_buildings.csv and\n'
            '// plan-v3. Do not edit by hand; run the tool.\nwindow.MV_BOARD = ' + body + ';\n')


def main():
    board = build()
    text = render(board)
    if '--check' in sys.argv:
        cur = open(OUT, encoding='utf-8').read() if os.path.exists(OUT) else ''
        if cur != text: print('stale: run python3 tools/miniature_board.py'); sys.exit(1)
        print('fresh'); return
    open(OUT, 'w', encoding='utf-8').write(text)
    c = board['counts']
    print(f"wrote {os.path.relpath(OUT, ROOT)}: {c['reps']} representatives on {c['lot_tiles']} lot tiles, "
          f"{c['road_tiles']} road tiles ({c['streets_added']} local street tiles), {len(board['moved'])} representatives moved")
    if '--draw' in sys.argv:
        nx = board['nx']
        sym = {'lot': None, 'road': '=', 'water': '~', 'rail': '#', 'farm': ',', 'park': '.', 'field': '·'}
        for y in range(board['ny']):
            row = ''
            for x in range(nx):
                t = board['tiles'][y * nx + x]
                if t['k'] == 'lot': row += board['reps'][t['b'][0]]['d'][1]
                elif t['k'] == 'road':
                    fs = t.get('f', [])
                    row += 'I' if 'interstate' in fs else 'P' if 'hollow-parkway' in fs else 'S' if 'interstate-spur' in fs else '9' if 'route-9' in fs else '=' if fs != ['street'] else '-'
                else: row += sym[t['k']]
            print('%2d %s' % (y + 1, row))


if __name__ == '__main__':
    main()
