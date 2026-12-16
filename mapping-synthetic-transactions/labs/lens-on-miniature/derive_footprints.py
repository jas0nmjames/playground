"""Where each systems-lens block sits on the Miniature's 24 x 18 board.

Rule (Jason, Dec 16: the size follows how spread out the households are): a
block's footprint is the fewest board tiles, inside its own district's cells,
that hold at least three quarters of the block's households, taking tiles with
the most households first (each household stands at its representative home,
data/plan/v2/rep_buildings.csv; the block's households are
systems-lens/block-households.csv). Ties go to the northernmost, then
westernmost tile. Tiles need not touch. Writes footprints.json beside this file.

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
SHARE = 0.75
out = {'note': 'Derived by derive_footprints.py; do not edit by hand.', 'rule': __doc__.split('\n\n')[1].replace('\n', ' '), 'share': SHARE, 'blocks': {}}
for b in blocks:
    total = len(hh[b['id']])
    n = collections.Counter(rep[h] for h in hh[b['id']] if h in rep and cell_of.get(rep[h], {}).get('district') == b['district'])
    tiles, k = [], 0
    for t, c in sorted(n.items(), key=lambda tc: (-tc[1], tc[0][1], tc[0][0])):
        if k >= SHARE * total:
            break
        tiles.append([t[0], t[1], c]); k += c
    out['blocks'][b['id']] = {
        'tiles': tiles, 'ref': ', '.join(f'{AX[x]}{y + 1}' for x, y, _ in sorted(tiles, key=lambda t: (t[1], t[0]))),
        'cells': sorted({cell_of[(x, y)]['id'] for x, y, _ in tiles}), 'households': total, 'inside': k, 'share': round(k / total, 3)}
    print(b['id'], out['blocks'][b['id']]['ref'], f'{k}/{total}')

json.dump(out, open(os.path.join(os.path.dirname(__file__), 'footprints.json'), 'w'), indent=1, ensure_ascii=False)
