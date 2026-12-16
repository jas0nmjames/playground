#!/usr/bin/env python3
"""Colour-blind check of the record colours, bill and public service first.

Simulates protanopia, deuteranopia and tritanopia (Machado, Oliveira and Fernandes 2009,
severity 1.0, applied in linear sRGB) and reports, for each palette:
  * CIEDE2000 between every pair of record kinds, for typical vision and each simulation;
  * WCAG 2.x contrast of each colour against the backgrounds it is drawn on.

Palettes are read from the source files, so the check follows the code:
  mini  H.REC[*].mini in index.html: paths, heads and end marks in both cities
  map   H.REC[*].map in index.html: map sheet, minimap, legends, feed icons, sheets
  explorer  .k-* swatches in explorer/index.html
  lens  --r-* record colours in systems-lens/index.html (no public service there)

Usage: python3 tools/colour_blind_check.py [--all-pairs]
Only numpy is needed. Pairs under FLAG (ΔE2000) or contrast under the given floor are marked "!".
"""
import re
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FLAG = 10.0  # ΔE2000 below this is too close for a thin line or a small head

# Machado 2009, severity 1.0 (linear RGB)
CVD = {
    'protan': np.array([[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]]),
    'deutan': np.array([[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]]),
    'tritan': np.array([[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]]),
}


def hex2rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255.0


def lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def simulate(rgb, kind):
    if kind == 'typical':
        return lin(rgb)
    return np.clip(CVD[kind] @ lin(rgb), 0, 1)


def lab(linrgb):
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = m @ linrgb / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > (6 / 29) ** 3, np.cbrt(xyz), xyz / (3 * (6 / 29) ** 2) + 4 / 29)
    return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])


def de2000(l1, l2):
    L1, a1, b1 = l1
    L2, a2, b2 = l2
    C1, C2 = np.hypot(a1, b1), np.hypot(a2, b2)
    Cb = (C1 + C2) / 2
    G = 0.5 * (1 - np.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)))
    a1p, a2p = a1 * (1 + G), a2 * (1 + G)
    C1p, C2p = np.hypot(a1p, b1), np.hypot(a2p, b2)
    h1p, h2p = np.degrees(np.arctan2(b1, a1p)) % 360, np.degrees(np.arctan2(b2, a2p)) % 360
    dLp, dCp = L2 - L1, C2p - C1p
    dhp = h2p - h1p
    if C1p * C2p == 0:
        dhp = 0
    elif dhp > 180:
        dhp -= 360
    elif dhp < -180:
        dhp += 360
    dHp = 2 * np.sqrt(C1p * C2p) * np.sin(np.radians(dhp / 2))
    Lbp, Cbp = (L1 + L2) / 2, (C1p + C2p) / 2
    if C1p * C2p == 0:
        hbp = h1p + h2p
    elif abs(h1p - h2p) <= 180:
        hbp = (h1p + h2p) / 2
    elif h1p + h2p < 360:
        hbp = (h1p + h2p + 360) / 2
    else:
        hbp = (h1p + h2p - 360) / 2
    T = 1 - 0.17 * np.cos(np.radians(hbp - 30)) + 0.24 * np.cos(np.radians(2 * hbp)) + 0.32 * np.cos(np.radians(3 * hbp + 6)) - 0.20 * np.cos(np.radians(4 * hbp - 63))
    dth = 30 * np.exp(-(((hbp - 275) / 25) ** 2))
    Rc = 2 * np.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7))
    Sl = 1 + 0.015 * (Lbp - 50) ** 2 / np.sqrt(20 + (Lbp - 50) ** 2)
    Sc, Sh = 1 + 0.045 * Cbp, 1 + 0.015 * Cbp * T
    Rt = -np.sin(np.radians(2 * dth)) * Rc
    return float(np.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh)))


def lum(h):
    return float(np.array([0.2126, 0.7152, 0.0722]) @ lin(hex2rgb(h)))


def contrast(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def palettes():
    src = (ROOT / 'index.html').read_text()
    rec = {k: (mini, mp) for k, mini, mp in re.findall(r"^\s*(\w+): \{ label: '[^']+', mini: '(#[0-9A-Fa-f]{6})', map: '(#[0-9A-Fa-f]{6})'", src, re.M)}
    ex = dict(re.findall(r"\.k-(\w+) \{ background:(#[0-9A-Fa-f]{6})", (ROOT / 'explorer/index.html').read_text()))
    ex['fail'] = re.search(r"--fail:(#[0-9A-Fa-f]{6})", (ROOT / 'explorer/index.html').read_text()).group(1)
    lens = dict(re.findall(r"--r-(\w+):(#[0-9A-Fa-f]{6})", (ROOT / 'systems-lens/index.html').read_text()))
    return {
        # name: (colours, backgrounds with their contrast floor)
        'mini': ({k: v[0] for k, v in rec.items()}, {'casing #0E1B2E': ('#0E1B2E', 3.0)}),
        'map': ({k: v[1] for k, v in rec.items()}, {'surface #FFFFFF': ('#FFFFFF', 3.0), 'page #F3F5F8': ('#F3F5F8', 3.0), 'map paper #FBF9F4': ('#FBF9F4', 3.0)}),
        'explorer': (ex, {'surface #FFFFFF': ('#FFFFFF', 3.0)}),
        'lens': (lens, {'surface #FFFFFF': ('#FFFFFF', 3.0)}),
    }


def main():
    all_pairs = '--all-pairs' in sys.argv
    modes = ['typical', 'protan', 'deutan', 'tritan']
    worst = []
    for name, (cols, bgs) in palettes().items():
        print(f'\n## {name}: ' + ', '.join(f'{k} {v}' for k, v in cols.items()))
        print(f"{'pair':<22}" + ''.join(f'{m:>9}' for m in modes))
        ks = list(cols)
        for i, a in enumerate(ks):
            for b in ks[i + 1:]:
                if not all_pairs and not ({a, b} & {'bill', 'service'}):
                    continue
                row = [de2000(lab(simulate(hex2rgb(cols[a]), m)), lab(simulate(hex2rgb(cols[b]), m))) for m in modes]
                bad = min(row[1:]) < FLAG
                print(f"{'!' if bad else ' '} {a + ' / ' + b:<20}" + ''.join(f'{x:9.1f}' for x in row))
                if bad:
                    worst.append((name, a, b, min(row[1:]), modes[1 + int(np.argmin(row[1:]))]))
        print('contrast (WCAG, non-text floor 3:1):')
        for k in ks:
            if not all_pairs and k not in ('bill', 'service'):
                continue
            cells = []
            for label, (bg, floor) in bgs.items():
                c = contrast(cols[k], bg)
                cells.append(f"{'!' if c < floor else ' '}{c:4.1f} on {label}")
            print(f'  {k:<10}' + '  '.join(cells))
    print('\nPairs under ΔE2000 %.0f for some colour-blind vision:' % FLAG)
    for w in worst:
        print(f'  {w[0]}: {w[1]} / {w[2]} {w[3]:.1f} ({w[4]})')
    if not worst:
        print('  none')


if __name__ == '__main__':
    main()
