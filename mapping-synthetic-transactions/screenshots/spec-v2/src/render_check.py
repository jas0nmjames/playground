"""Draw spec-v2's geometry in the A5 sketch's style and frame, with A5's outlines dashed over it, to check the drift.

    python3 screenshots/spec-v2/src/render_check.py

Writes screenshots/spec-v2/spec-v2-check.svg. Reads reference/medianville-city-plan-spec.json and
screenshots/layout-exploration/src/a5_geometry.json. Standard library only.
"""
import json
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
S = json.load(open(os.path.join(ROOT, "reference", "medianville-city-plan-spec.json"), encoding="utf-8"))
A5 = json.load(open(os.path.join(ROOT, "screenshots", "layout-exploration", "src", "a5_geometry.json"), encoding="utf-8"))
OUT = os.path.join(ROOT, "screenshots", "spec-v2", "spec-v2-check.svg")

PAGE, LAND, INK, MUTED = "#FBF9F4", "#EEF0E2", "#0E1B2E", "#5B6676"
COL = dict(d1="#C9A27E", d2="#E6CF96", d3="#BFD3A6", d4="#C9B8DC", d5="#D8C3A5", water="#9CC3E0", lake="#A9CBE6")
STYLE_FILL = {"rows": "#BFD3A6", "loops": "#B0C794", "courts": "#C8D9B0", "estates": "#D7E3C4", "fox_hollow": "#9FBF7F"}
X0, X1, Z0, Z1 = -6500, 12500, -5000, 8500
W = 1200
k = 1140 / (X1 - X0)
TOP = 104
MAPH = (Z1 - Z0) * k


def P(x, z):
    return 30 + (x - X0) * k, TOP + (z - Z0) * k


def path(pts, close=False):
    d = "M" + "L".join("%.1f,%.1f" % P(x, z) for x, z in pts)
    return d + ("Z" if close else "")


o = []
o.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{int(TOP + MAPH + 120)}" viewBox="0 0 {W} {int(TOP + MAPH + 120)}" '
         'font-family="Figtree, \'Helvetica Neue\', Arial, sans-serif">')
o.append('<title>spec-v2 check: the spec\'s geometry drawn in the A5 sketch\'s frame</title>')
o.append(f'<defs><clipPath id="clip"><rect x="30" y="{TOP}" width="1140" height="{MAPH:.1f}"/></clipPath>'
         '<pattern id="farm" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#E7E5C8"/><path d="M0,2.5L5,2.5" stroke="#CFCB9F" stroke-width="1"/></pattern>'
         '<pattern id="flood" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#E4EEF2"/><path d="M0,0L0,6" stroke="#B8CFDB" stroke-width="1.2"/></pattern></defs>')
o.append(f'<rect width="{W}" height="{int(TOP + MAPH + 120)}" fill="{PAGE}"/>')
o.append(f'<text x="30" y="40" font-size="22" font-weight="700" fill="{INK}">spec-v2 · the valley city as spec data</text>')
o.append(f'<text x="30" y="62" font-size="12.5" fill="{MUTED}">The spec-v2 JSON\'s geometry in the A5 sketch\'s frame (km, north up). Red dashes: A5\'s own D2 tracts, communities, spur and runway, for the drift check.</text>')
o.append(f'<text x="30" y="80" font-size="12.5" fill="{MUTED}">D2 tracts in tan with their grid lines; D3 phases tinted by style; sites grey; holdout farms hatched; Brannock Run\'s floodplain hatched blue.</text>')
o.append(f'<g clip-path="url(#clip)"><rect x="30" y="{TOP}" width="1140" height="{MAPH:.1f}" fill="{LAND}"/>')

geo = {g["id"]: g for g in S["geography"]}
# D1, D4, D5 outlines
for d in ("D1", "D4", "D5"):
    c = S["districts"][d].get("corners")
    if c:
        o.append(f'<path d="{path(c, True)}" fill="{COL[d.lower()]}" stroke="#8C7A5C" stroke-width="0.6"/>')


def grid_path(f, outline_id):
    c, s = math.cos(f["rot"]), math.sin(f["rot"])
    W_ = lambda u, v: (f["cx"] + u * c - v * s, f["cz"] + u * s + v * c)
    U = lambda i: (i - f["nx"] / 2) * f["bx"]
    V = lambda j: (j - f["nz"] / 2) * f["bz"]
    d = []
    for i in range(f["nx"] + 1):
        d.append(path([W_(U(i), V(0)), W_(U(i), V(f["nz"]))]))
    for j in range(f["nz"] + 1):
        d.append(path([W_(U(0), V(j)), W_(U(f["nx"]), V(j))]))
    return "".join(d)


for n, p in enumerate(S["districts"]["D2"]["form"]["pieces"]):
    cid = f"c2{n}"
    o.append(f'<clipPath id="{cid}"><path d="{path(p["outline"], True)}"/></clipPath>')
    o.append(f'<path d="{path(p["outline"], True)}" fill="{COL["d2"]}" stroke="#A88F55" stroke-width="0.8"/>')
    o.append(f'<path d="{grid_path(p["form"], cid)}" stroke="#FFFFFF" stroke-opacity="0.8" stroke-width="0.6" fill="none" clip-path="url(#{cid})"/>')
d3 = S["districts"]["D3"]["form"]
for c in d3["communities"]:
    o.append(f'<path d="{path(c["outline"], True)}" fill="#E3EBD6" stroke="#7F9A6A" stroke-width="0.8" stroke-dasharray="4 3"/>')
for ph in d3["phases"]:
    o.append(f'<path d="{path(ph["outline"], True)}" fill="{STYLE_FILL[ph["style"]]}" stroke="#7F9A6A" stroke-width="0.5"/>')
for f in d3["holdout_farms"]:
    o.append(f'<path d="{path(f["outline"], True)}" fill="url(#farm)" stroke="#A39878" stroke-width="0.6"/>')
for s in d3["sites"]:
    fill = {"school": "#E2CFA8", "apartments": "#E6CF96"}.get(s["kind"], "#C9C4BC")
    o.append(f'<path d="{path(s["outline"], True)}" fill="{fill}" stroke="#7A7264" stroke-width="0.5"/>')
af = S["airfield"]["box"]
o.append(f'<path d="{path([[af["x0"], af["z0"]], [af["x1"], af["z0"]], [af["x1"], af["z1"]], [af["x0"], af["z1"]]], True)}" fill="#E1E0D8" stroke="#8D8A7E" stroke-width="0.6"/>')
o.append(f'<path d="{path(S["airfield"]["runway"]["ends"])}" stroke="#6E6A60" stroke-width="3.2"/>')
for g in S["geography"]:
    if g.get("kind") == "floodplain":
        o.append(f'<path d="{path(g["polygon"], True)}" fill="url(#flood)" stroke="#8FB3CC" stroke-width="0.5"/>')
    if g.get("kind") == "reservoir":
        o.append(f'<path d="{path(g["polygon"], True)}" fill="{COL["lake"]}" stroke="#7FA8C9" stroke-width="0.7"/>')
    if g.get("kind") == "park":
        o.append(f'<path d="{path(g["polygon"], True)}" fill="#BFD7A8" stroke="#7F9A6A" stroke-width="0.4"/>')
for g in S["geography"]:
    kind, pts = g.get("kind"), g.get("pts")
    if not pts:
        continue
    if kind == "river":
        o.append(f'<path d="{path(pts)}" stroke="{COL["water"]}" stroke-width="{max(2, 120 * k):.1f}" fill="none" stroke-linejoin="round"/>')
    elif kind == "creek":
        o.append(f'<path d="{path(pts)}" stroke="#8FAE7E" stroke-opacity="0.35" stroke-width="{(g["half_width"] + g["greenbelt_m"]) * 2 * k:.1f}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
        o.append(f'<path d="{path(pts)}" stroke="{COL["water"]}" stroke-width="2" fill="none" stroke-linejoin="round"/>')
    elif kind == "bluff":
        o.append(f'<path d="{path(pts)}" stroke="#A39878" stroke-width="1.4" stroke-dasharray="1 3" fill="none"/>')
for g in S["geography"]:
    kind, pts = g.get("kind"), g.get("pts")
    if not pts or kind in ("river", "creek", "bluff"):
        continue
    sty = {"rail": ("#4A4A4A", 1.6, "6 3"), "old rail bed": ("#9A8F7A", 1.0, "2 3"), "interstate": ("#D07A3A", 3.4, "none"),
           "interstate spur": ("#D07A3A", 2.6, "none"), "toll road": ("#C25A2A", 2.6, "none"), "boulevard": ("#FFFFFF", 2.6, "none")}.get(kind, ("#FFFFFF", 1.6, "none"))
    o.append(f'<path d="{path(pts)}" stroke="{sty[0]}" stroke-width="{sty[1]}" stroke-dasharray="{sty[2]}" fill="none" stroke-linejoin="round"/>')
for it in geo["interchanges"]["items"]:
    x, y = P(*it["at"])
    o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4" fill="#FFFFFF" stroke="#D07A3A" stroke-width="1.4"/>')
tx, ty = P(*S["toll_plaza"]["at"])
o.append(f'<rect x="{tx - 4:.1f}" y="{ty - 4:.1f}" width="8" height="8" fill="#FFFFFF" stroke="#6B4C9A" stroke-width="1.6"/>')

# A5's own outlines, red dashes
for p in A5["patches"]:
    if p.get("cls") in ("d2", "airport"):
        o.append(f'<path d="{path(p["pts"], True)}" fill="none" stroke="#C0473A" stroke-width="0.9" stroke-dasharray="3 3"/>')
for c in A5["communities"]:
    o.append(f'<path d="{path(c["polygon"], True)}" fill="none" stroke="#C0473A" stroke-width="0.9" stroke-dasharray="3 3"/>')
for kind, segs in A5["lines"].items():
    if kind in ("spur", "runway"):
        for sgm in segs:
            o.append(f'<path d="{path(sgm["pts"])}" fill="none" stroke="#C0473A" stroke-width="0.9" stroke-dasharray="3 3"/>')

# labels
def label(t, x, z, size=11, w=600, col=INK, anchor="middle", italic=False):
    px, py = P(x, z)
    o.append(f'<text x="{px:.1f}" y="{py:.1f}" font-size="{size}" font-weight="{w}" fill="{col}" text-anchor="{anchor}"'
             f'{" font-style=\"italic\"" if italic else ""} paint-order="stroke" stroke="{PAGE}" stroke-width="3">{t}</text>')


label("DOWNTOWN", 300, 1150, 13, 700)
for p in S["districts"]["D2"]["form"]["pieces"]:
    xs = [q[0] for q in p["outline"]]; zs = [q[1] for q in p["outline"]]
    label(p["neighbourhood"], sum(xs) / len(xs), sum(zs) / len(zs), 10.5, 600)
seen = {}
for ph in d3["phases"]:
    xs = [q[0] for q in ph["outline"]]; zs = [q[1] for q in ph["outline"]]
    seen.setdefault(ph["neighbourhood"], []).append((sum(xs) / len(xs), sum(zs) / len(zs)))
for nb, cs in seen.items():
    label(nb, sum(c[0] for c in cs) / len(cs), sum(c[1] for c in cs) / len(cs), 11, 700, "#3E5A2E")
for g in S["geography"]:
    if g.get("kind") == "creek" and g.get("name"):
        m = g["pts"][len(g["pts"]) // 2]
        label(g["name"], m[0] + 120, m[1], 9.5, 500, "#3F6F94", "start", True)
label("Weller Reservoir", 5900, 6500, 9.5, 500, "#3F6F94", "middle", True)
label("Larkin Ave", 3050, 1940, 9.5, 600, "#7A5A1E")
label("Ash River", -3300, -100, 10, 500, "#3F6F94", "middle", True)
label("airfield", 6850, 3650, 9.5, 500, MUTED)
label("Ashford Mills →", 9800, 900, 10, 600, MUTED, "start")
o.append('</g>')
o.append(f'<rect x="30" y="{TOP}" width="1140" height="{MAPH:.1f}" fill="none" stroke="{INK}" stroke-width="1"/>')
# scale bar, 2 km
sx, sy = 40, TOP + MAPH - 18
o.append(f'<rect x="{sx}" y="{sy}" width="{2000 * k:.1f}" height="5" fill="{INK}"/><rect x="{sx + 1000 * k:.1f}" y="{sy}" width="{1000 * k:.1f}" height="5" fill="#FFFFFF" stroke="{INK}"/>')
o.append(f'<text x="{sx}" y="{sy - 4}" font-size="10" fill="{INK}">0  1  2 km</text>')
y = TOP + MAPH + 24
key = [("D2 tract and its grid", COL["d2"]), ("D3 phase: rows", STYLE_FILL["rows"]), ("loops", STYLE_FILL["loops"]), ("courts", STYLE_FILL["courts"]),
       ("estates", STYLE_FILL["estates"]), ("Fox Hollow", STYLE_FILL["fox_hollow"]), ("site (school, centre, strip, apartments)", "#C9C4BC")]
x = 30
for t, c in key:
    o.append(f'<rect x="{x}" y="{y - 10}" width="14" height="10" fill="{c}" stroke="#7F9A6A" stroke-width="0.5"/><text x="{x + 18}" y="{y}" font-size="11" fill="{INK}">{t}</text>')
    x += 26 + 6.2 * len(t)
o.append(f'<text x="30" y="{y + 22}" font-size="11" fill="{MUTED}">Red dashes: A5 (screenshots/layout-exploration/05-a5-valley-city.svg). Orange: interstate and spur; rust: Hollow Parkway; purple square: the toll plaza; circles: interchanges.</text>')
o.append(f'<text x="30" y="{y + 40}" font-size="11" fill="{MUTED}">Drawn by screenshots/spec-v2/src/render_check.py from reference/medianville-city-plan-spec.json (spec-v2). Spec data, not the plan: plan-v2 is generated from it.</text>')
o.append('</svg>')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, "w", encoding="utf-8").write("\n".join(o))
print(OUT)
