"""Where each systems-lens block sits on the Miniature's 24 x 18 board.

Rule: a block's footprint is the 2 x 2 window of board tiles, inside its own
district's cells, where the most of the block's households stand (each
household stands at its representative home, data/plan/v2/rep_buildings.csv;
the block's households are systems-lens/block-households.csv). Ties go to the
northernmost, then westernmost window. Writes footprints.json beside this file.

Run from mapping-synthetic-transactions/:  python3 labs/lens-on-miniature/derive_footprints.py
"""
import csv, json, os, collections

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
P = lambda *a: os.path.join(ROOT, *a)

src = open(P('data/plan/v2/miniature.js')).read()
board = json.loads(src[src.index('{'):src.rindex('}') + 1])
NX, NY = board['nx'], board['ny']
cell_of = {}
for c in board['cells']:
    for x in range(c['x'], c['x'] + c['w']):
        for y in range(c['y'], c['y'] + c['h']):
            cell_of[(x, y)] = c
blocks = json.load(open(P('systems-lens/blocks.json')))['blocks']
district = {b['id']: b['district'] for b in blocks}

hh = collections.defaultdict(list)
for r in csv.DictReader(open(P('systems-lens/block-households.csv'))):
    hh[r['block_id']].append(r['household_id'])
rep = {}
for r in csv.DictReader(open(P('data/plan/v2/rep_buildings.csv'))):
    if r['party_kind'] == 'household':
        rep[r['party_id']] = (int(r['tile_x']), int(r['tile_y']))

AX = 'ABCDEFGHIJKLMNOPQRSTUVWX'
def ref(x, y, w, h):
    cols = AX[x] if w == 1 else f'{AX[x]}–{AX[x + w - 1]}'
    rows = str(y + 1) if h == 1 else f'{y + 1}–{y + h}'
    return f'{cols} {rows}'

out = {'note': 'Derived by derive_footprints.py; do not edit by hand.', 'rule': __doc__.split('\n\n')[1].replace('\n', ' '), 'blocks': {}}
for b in blocks:
    n = collections.Counter(rep[h] for h in hh[b['id']] if h in rep)
    total = sum(n.values())
    best = None
    for y in range(NY - 1):
        for x in range(NX - 1):
            tiles = [(x + i, y + j) for j in range(2) for i in range(2)]
            if any(cell_of.get(t, {}).get('district') != b['district'] for t in tiles):
                continue
            k = sum(n[t] for t in tiles)
            if best is None or k > best[0]:
                best = (k, x, y)
    k, x, y = best
    out['blocks'][b['id']] = {
        'x': x, 'y': y, 'w': 2, 'h': 2, 'ref': ref(x, y, 2, 2),
        'cell': cell_of[(x, y)]['id'], 'households': total, 'inside': k,
        'share': round(k / total, 3)}
    print(b['id'], ref(x, y, 2, 2), cell_of[(x, y)]['id'], f'{k}/{total}')

json.dump(out, open(os.path.join(os.path.dirname(__file__), 'footprints.json'), 'w'), indent=1, ensure_ascii=False)
