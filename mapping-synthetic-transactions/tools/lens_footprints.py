"""Where each systems-lens block stands on the Miniature's board (decision 4.11).

A block's tiles are the fewest board tiles, inside its own district's cells,
that hold at least three quarters of the block's households, taking the tiles
with the most households first. Each household stands at its representative
home (data/plan/v2/rep_buildings.csv); a block's households are
systems-lens/block-households.csv. Ties go to the northernmost, then the
westernmost tile. The tiles need not touch.

Writes data/plan/v2/lens-footprints.json, which the viewer reads to outline the
selected record's block on the Miniature. Deterministic: run it again after a
change to the board, the representatives or the block households.

    python3 tools/lens_footprints.py
"""
import csv, json, os, collections

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = lambda *a: os.path.join(ROOT, *a)
SHARE = 0.75
AX = 'ABCDEFGHIJKLMNOPQRSTUVWX'


def main():
    src = open(P('data/plan/v2/miniature.js')).read()
    board = json.loads(src[src.index('{'):src.rindex('}') + 1])
    cell_of = {}
    for c in board['cells']:
        for x in range(c['x'], c['x'] + c['w']):
            for y in range(c['y'], c['y'] + c['h']):
                cell_of[(x, y)] = c
    blocks = json.load(open(P('systems-lens/blocks.json')))['blocks']
    hh = collections.defaultdict(list)
    for r in csv.DictReader(open(P('systems-lens/block-households.csv'))):
        hh[r['block_id']].append(r['household_id'])
    rep = {}
    for r in csv.DictReader(open(P('data/plan/v2/rep_buildings.csv'))):
        if r['party_kind'] == 'household':
            rep[r['party_id']] = (int(r['tile_x']), int(r['tile_y']))
    out = {'note': 'Written by tools/lens_footprints.py; do not edit by hand.', 'plan_version': board['plan_version'],
           'share': SHARE, 'blocks': {}}
    for b in blocks:
        total = len(hh[b['id']])
        n = collections.Counter(rep[h] for h in hh[b['id']]
                                if h in rep and cell_of.get(rep[h], {}).get('district') == b['district'])
        tiles, k = [], 0
        for t, c in sorted(n.items(), key=lambda tc: (-tc[1], tc[0][1], tc[0][0])):
            if k >= SHARE * total:
                break
            tiles.append([t[0], t[1]]); k += c
        tiles.sort(key=lambda t: (t[1], t[0]))
        out['blocks'][b['id']] = {'district': b['district'], 'tiles': tiles,
                                  'ref': ', '.join(f'{AX[x]}{y + 1}' for x, y in tiles),
                                  'households': total, 'on_tiles': k}
        print(b['id'], out['blocks'][b['id']]['ref'], f'{k}/{total}')
    with open(P('data/plan/v2/lens-footprints.json'), 'w') as f:
        json.dump(out, f, indent=1)
        f.write('\n')


if __name__ == '__main__':
    main()
