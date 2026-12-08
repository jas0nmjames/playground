"""Rough top-down layout sketches for Medianville layout exploration.
Coordinates in km: x east, y south (spec's z). Exploration only, not plan data.
Usage: python3 sketch.py CONCEPT_MODULE OUT.svg
"""
import math, sys, importlib.util

PAGE = "#FBF9F4"; LAND = "#EEF0E2"; INK = "#0E1B2E"; MUTED = "#5B6676"
COL = dict(d1="#C9A27E", d1n="#C9A27E", d2="#E6CF96", d3="#BFD3A6", d4="#C9B8DC",
           industry="#B9B4AA", renewal="#D8D2C6", park="#8DBF7A", airport="#CDD1D6",
           farm="#E4E2C4", leftover="#EEF0E2", lake="#A9CBE6")
ERAS = [(1, "to 1901", "Crossing, rail, Downtown core"),
        (2, "1902–37", "Mills; Downtown fills out"),
        (3, "1938–60", "Rated 1938; postwar grids"),
        (4, "1961–90", "Interstate, spur, renewal"),
        (5, "1991–2005", "Subdivisions on the dairies"),
        (6, "2006–today", "Toll Parkway; park, lofts")]

X0, X1, Y0, Y1 = -6.5, 12.5, -5.0, 8.5


def smooth(pts, s):
    """Catmull-Rom through pts -> SVG path (pts already in px)."""
    if len(pts) < 3:
        return "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    p = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(p) - 2):
        (x0, y0), (x1, y1), (x2, y2), (x3, y3) = p[i - 1], p[i], p[i + 1], p[i + 2]
        c1 = (x1 + (x2 - x0) / 6, y1 + (y2 - y0) / 6)
        c2 = (x2 - (x3 - x1) / 6, y2 - (y3 - y1) / 6)
        d += f"C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {x2:.1f},{y2:.1f}"
    return d


class View:
    def __init__(self, ox, oy, k):
        self.ox, self.oy, self.k = ox, oy, k

    def p(self, x, y):
        return (self.ox + (x - X0) * self.k, self.oy + (y - Y0) * self.k)

    def pts(self, pts):
        return [self.p(x, y) for x, y in pts]


def poly(v, pts):
    return "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in v.pts(pts)) + "Z"


def grid_lines(v, pts, ang, sx, sy):
    xs = [a for a, b in pts]; ys = [b for a, b in pts]
    cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
    R = max(math.hypot(a - cx, b - cy) for a, b in pts) + 0.3
    ca, sa = math.cos(ang), math.sin(ang)
    out = []
    n = int(R / sx) + 1
    for i in range(-n, n + 1):
        u = i * sx
        a = (cx + u * ca - (-R) * sa, cy + u * sa + (-R) * ca)
        b = (cx + u * ca - R * sa, cy + u * sa + R * ca)
        out.append((a, b))
    n = int(R / sy) + 1
    for j in range(-n, n + 1):
        w = j * sy
        a = (cx - R * ca - w * sa, cy - R * sa + w * ca)
        b = (cx + R * ca - w * sa, cy + R * sa + w * ca)
        out.append((a, b))
    return "".join(f"M{v.p(*a)[0]:.1f},{v.p(*a)[1]:.1f}L{v.p(*b)[0]:.1f},{v.p(*b)[1]:.1f}" for a, b in out)


def render(C, v, era_max, detail, uid):
    o = []
    clipn = [0]

    def era_ok(f):
        return f.get("era", 0) <= era_max

    # section roads (rural mile grid)
    if detail and not getattr(C, "NO_BASE_GRID", False):
        d = ""
        m = 1.609
        i = math.floor(X0 / m)
        while i * m <= X1:
            a, b = v.p(i * m, Y0), v.p(i * m, Y1); d += f"M{a[0]:.1f},{a[1]:.1f}L{b[0]:.1f},{b[1]:.1f}"; i += 1
        j = math.floor(Y0 / m)
        while j * m <= Y1:
            a, b = v.p(X0, j * m), v.p(X1, j * m); d += f"M{a[0]:.1f},{a[1]:.1f}L{b[0]:.1f},{b[1]:.1f}"; j += 1
        o.append(f'<path d="{d}" stroke="#CFD2BD" stroke-width="1.3" fill="none"/>')
    T = getattr(C, "TERRAIN", None)
    if detail and T is not None:
        if not hasattr(C, "_contours"):
            import topo
            C._contours = topo.contours(T, X0, X1, Y0, Y1)
        d1 = ""; d2 = ""
        for lv, line in C._contours:
            pts = "M" + "L".join(f"{v.p(x, y)[0]:.1f},{v.p(x, y)[1]:.1f}" for x, y in line[::2])
            if round(lv) % 25 == 0:
                d2 += pts
            else:
                d1 += pts
        o.append(f'<path d="{d1}" stroke="#D3CFB4" stroke-width="0.6" fill="none"/><path d="{d2}" stroke="#C4BE9E" stroke-width="1" fill="none"/>')
    # patches
    for f in C.PATCHES:
        if not era_ok(f):
            continue
        cls = f["cls"]
        fill = COL[cls]
        extra = ""
        if cls == "leftover":
            extra = f' fill="url(#hatch{uid})"'
        elif cls == "farm":
            extra = f' fill="url(#farm{uid})"'
        else:
            extra = f' fill="{fill}"'
        stroke = "#8C8670" if cls in ("d1", "d2", "d4") else ("#7F9A6A" if cls == "d3" else "#B7B29A")
        sw = 0.8 if detail else 0.4
        o.append(f'<path d="{poly(v, f["pts"])}"{extra} stroke="{stroke}" stroke-width="{sw}" stroke-dasharray="{"3 2" if cls in ("leftover","farm") else "none"}"/>')
        if detail and "grid" in f:
            clipn[0] += 1
            cid = f"c{uid}_{clipn[0]}"
            ang, sx, sy = f["grid"]
            o.append(f'<clipPath id="{cid}"><path d="{poly(v, f["pts"])}"/></clipPath>')
            o.append(f'<path d="{grid_lines(v, f["pts"], ang, sx, sy)}" stroke="#FFFFFF" stroke-opacity="0.75" stroke-width="1.1" fill="none" clip-path="url(#{cid})"/>')
    # terrain-following subdivisions
    for f in getattr(C, "SUBDIVS", []):
        if not era_ok(f):
            continue
        kind = f.get("kind", "houses")
        fill = f.get("fill") or {"houses": COL["d3"], "apartments": "#A9C38F", "commercial": "#C9C6BC", "school": "#D9CFA8"}[kind]
        r = f.get("_streets")
        if r and r["footprint"]:
            dd = "".join("M" + "L".join(f"{v.p(x, y)[0]:.1f},{v.p(x, y)[1]:.1f}" for x, y in fp[::2]) + "Z" for fp in r["footprint"])
            o.append(f'<path d="{dd}" fill="{fill}" fill-rule="evenodd" stroke="#7F9A6A" stroke-width="{0.7 if detail else 0.3}"/>')
            if detail and "pts" in f:
                o.append(f'<path d="{poly(v, f["pts"])}" fill="none" stroke="#A39878" stroke-width="0.7" stroke-dasharray="2 3"/>')
        elif "pts" in f:
            o.append(f'<path d="{poly(v, f["pts"])}" fill="{fill}" stroke="#7F9A6A" stroke-width="{0.7 if detail else 0.3}"/>')
        if not detail or kind in ("commercial", "school"):
            continue
        def pl(a):
            return "M" + "L".join(f"{v.p(x, y)[0]:.1f},{v.p(x, y)[1]:.1f}" for x, y in a[::2] if True) + (f"L{v.p(*a[-1])[0]:.1f},{v.p(*a[-1])[1]:.1f}" if len(a) % 2 == 0 else "")
        d = "".join(pl(a) for a in r["streets"] + r["stems"] + r["spines"])
        o.append(f'<path d="{d}" stroke="#FFFFFF" stroke-width="{1.5*max(1,v.k/100):.1f}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')
        if r.get("collectors"):
            dc = "".join(pl(a) for a in r["collectors"])
            o.append(f'<path d="{dc}" stroke="#FFFFFF" stroke-width="{2.4*max(1,v.k/100):.1f}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')
        if v.k > 90 and r.get("houses"):
            hd = ""
            for (x, y, a) in r["houses"]:
                px, py = v.p(x, y)
                hd += f'<rect x="{px-1.3:.1f}" y="{py-1.0:.1f}" width="2.6" height="2.0" transform="rotate({math.degrees(a):.0f} {px:.1f} {py:.1f})"/>'
            o.append(f'<g fill="#6E8A58">{hd}</g>')
        for (x, y) in r["bulbs"]:
            px, py = v.p(x, y)
            o.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{max(2.0, 0.014*v.k):.1f}" fill="#FFFFFF"/>')
        for (x, y, a) in r["buildings"]:
            px, py = v.p(x, y)
            o.append(f'<rect x="{px-2.6:.1f}" y="{py-0.9:.1f}" width="5.2" height="1.8" fill="#6F8A5A" transform="rotate({math.degrees(a):.0f} {px:.1f} {py:.1f})"/>')
        for hp in f.get("holes", []):
            hx = sum(p[0] for p in hp) / len(hp); hy = sum(p[1] for p in hp) / len(hp)
            px, py = v.p(hx, hy); z = max(1, v.k / 80)
            o.append(f'<rect x="{px-2.2*z:.1f}" y="{py-2.2*z:.1f}" width="{4.4*z:.1f}" height="{4.4*z:.1f}" fill="#8A6F55"/><rect x="{px+3*z:.1f}" y="{py-1*z:.1f}" width="{5*z:.1f}" height="{3.4*z:.1f}" fill="#A0503C"/>')
        if r["pond"]:
            px, py = v.p(*r["pond"])
            z = max(1, v.k / 90)
            o.append(f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="{3.6*z:.1f}" ry="{2.6*z:.1f}" fill="#A9CBE6" stroke="#7FA8C9" stroke-width="0.5"/>')
    # pods
    for f in C.PODS:
        if not era_ok(f):
            continue
        for (x, y) in f["at"]:
            cx, cy = v.p(x, y)
            r = 0.27 * v.k
            if detail:
                o.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r*1.25:.1f}" fill="{COL["d3"]}" stroke="#7F9A6A" stroke-width="0.8"/>')
                o.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r*0.8:.1f}" fill="none" stroke="#FFFFFF" stroke-width="1.6"/>')
                seed = int(abs(x * 37 + y * 91)) % 360
                for t in range(4 + seed % 3):
                    a = math.radians(seed + t * (360 / (4 + seed % 3)) + (t * 17) % 30)
                    x1, y1 = cx + math.cos(a) * r * 0.8, cy + math.sin(a) * r * 0.8
                    x2, y2 = cx + math.cos(a) * r * 1.15, cy + math.sin(a) * r * 1.15
                    o.append(f'<path d="M{x1:.1f},{y1:.1f}L{x2:.1f},{y2:.1f}" stroke="#FFFFFF" stroke-width="1.3"/><circle cx="{x2:.1f}" cy="{y2:.1f}" r="2" fill="#FFFFFF"/>')
            else:
                o.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{max(r*1.25,2.2):.1f}" fill="{COL["d3"]}" stroke="#7F9A6A" stroke-width="0.4"/>')
    # water
    for f in C.WATER:
        if not era_ok(f):
            continue
        if f["kind"] == "lake":
            o.append(f'<path d="{poly(v, f["pts"])}" fill="{COL["lake"]}" stroke="#7FA8C9" stroke-width="0.6"/>')
        else:
            w = (f.get("w", 6) if detail else f.get("w", 6) * 0.35)
            if getattr(C, "WOODS", False) and detail:
                o.append(f'<path d="{smooth(v.pts(f["pts"]), 0)}" stroke="#8FAE7E" stroke-opacity="0.45" stroke-width="{max(7, 0.09 * v.k):.1f}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
            o.append(f'<path d="{smooth(v.pts(f["pts"]), 0)}" stroke="#9CC3E0" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
    # lines: rail, roads, highways
    style = {
        "rail": ("#3A3F47", 2.0, "6 3"), "bluff": ("#BDB291", 3.5, "0.8 3"), "railbed": ("#9A8F7A", 1.4, "2 3"),
        "road": ("#8E8E86", 2.2, "none"), "local": ("#A8A89E", 1.4, "none"),
        "interstate": ("#C0473A", 5.0, "none"), "spur": ("#C0473A", 3.4, "none"),
        "parkway": ("#6B4C9A", 3.2, "none"), "runway": ("#7D838C", 5, "none"),
    }
    order = ["bluff", "railbed", "local", "road", "rail", "runway", "parkway", "spur", "interstate"]
    for kind in order:
        for f in C.LINES:
            if f["kind"] != kind or not era_ok(f):
                continue
            c, w, da = style[kind]
            if not detail:
                w = max(w * 0.4, 0.7); da = "none" if da == "none" else "2 1.5"
            o.append(f'<path d="{smooth(v.pts(f["pts"]), 0)}" stroke="{c}" stroke-width="{w}" stroke-dasharray="{da}" fill="none" stroke-linecap="round"/>')
    # marks (toll, mill, etc.)
    for f in C.MARKS:
        if not era_ok(f):
            continue
        x, y = v.p(*f["at"])
        if f["kind"] == "toll":
            s = 5 if detail else 2.5
            o.append(f'<rect x="{x-s:.1f}" y="{y-s:.1f}" width="{2*s}" height="{2*s}" fill="#FFFFFF" stroke="#6B4C9A" stroke-width="{1.6 if detail else 0.8}"/>')
        elif f["kind"] == "mill":
            s = 6 if detail else 2.5
            o.append(f'<rect x="{x-s*1.6:.1f}" y="{y-s/2:.1f}" width="{3.2*s}" height="{s}" fill="#6E5E53"/>')
        elif f["kind"] == "exit":
            r = 6 if detail else 2
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="#FFFFFF" stroke="#C0473A" stroke-width="{2 if detail else 0.8}"/>')
        elif f["kind"] == "dot":
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{3 if detail else 1.4}" fill="#FFFFFF" stroke="{INK}" stroke-width="1"/>')
    if not detail:
        return "".join(o)
    # labels
    for f in C.LABELS:
        x, y = v.p(*f["at"])
        size, weight, color, italic = {
            "district": (13, 700, INK, False), "hood": (10, 500, "#3F4A58", True),
            "feature": (10, 500, MUTED, True), "note": (9.5, 400, "#6A5A4A", True),
        }[f["kind"]]
        anchor = f.get("anchor", "middle")
        lines = f["t"].split("\n")
        for n, ln in enumerate(lines):
            o.append(f'<text x="{x:.1f}" y="{y + n*(size+2):.1f}" font-size="{size}" font-weight="{weight}" fill="{color}" text-anchor="{anchor}"{" font-style=\"italic\"" if italic else ""} paint-order="stroke" stroke="{PAGE}" stroke-width="2.5" stroke-opacity="0.8">{ln}</text>')
    # scar callouts
    for f in C.SCARS:
        x, y = v.p(*f["at"])
        o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="8" fill="{INK}"/><text x="{x:.1f}" y="{y+3.6:.1f}" font-size="10" font-weight="700" fill="#FFFFFF" text-anchor="middle">{f["n"]}</text>')
    return "".join(o)


def defs(uid):
    return (f'<pattern id="hatch{uid}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
            f'<rect width="6" height="6" fill="#EEF0E2"/><path d="M0,0L0,6" stroke="#B9B39A" stroke-width="1.2"/></pattern>'
            f'<pattern id="farm{uid}" width="5" height="5" patternUnits="userSpaceOnUse">'
            f'<rect width="5" height="5" fill="#E7E5C8"/><path d="M0,2.5L5,2.5" stroke="#CFCB9F" stroke-width="1"/></pattern>')


def main(mod_path, out):
    import os
    sys.path.insert(0, os.path.dirname(os.path.abspath(mod_path)))
    spec = importlib.util.spec_from_file_location("concept", mod_path)
    C = importlib.util.module_from_spec(spec); spec.loader.exec_module(C)
    W = 1200
    if hasattr(C, "SUBDIVS"):
        import topo
        for n, f in enumerate(C.SUBDIVS):
            if f.get("kind") in ("commercial", "school") or "_streets" in f:
                continue
            if "rects" in f:
                import topo2, topo3
                if getattr(C, "TRACT_GEN", 2) == 3:
                    f["_streets"] = topo3.tract(C.TERRAIN, f["rects"], f.get("seed", n), lake=getattr(C, "LAKE", None),
                                                avoid=getattr(C, "AVOID", []), holes=f.get("holes", []), kind=f.get("kind", "houses"),
                                                family=f.get("family"))
                else:
                    f["_streets"] = topo2.tract(C.TERRAIN, f["rects"], f.get("seed", n), lake=getattr(C, "LAKE", None),
                                                avoid=getattr(C, "AVOID", []), holes=f.get("holes", []), kind=f.get("kind", "houses"))
            else:
                f["_streets"] = topo.subdivision(C.TERRAIN, f["pts"], f.get("seed", n), f.get("spacing", 0.14), f.get("kind", "houses"),
                                                 lake=getattr(C, "LAKE", None), entrances=f.get("entrances"), avoid=getattr(C, "AVOID", []), holes=f.get("holes", []))
    k = 1140 / (X1 - X0)
    mapH = (Y1 - Y0) * k
    top = 104
    import textwrap
    sub_lines = textwrap.wrap(C.SUB, 170)
    s = []
    s.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="__H__" viewBox="0 0 {W} __H__" font-family="Figtree, \'Helvetica Neue\', Arial, sans-serif">')
    s.append(f'<title>{C.TITLE}: Medianville layout exploration sketch</title>')
    s.append('<desc>Rough top-down sketch, north up, of a candidate organic layout for Medianville. Exploration only: not plan data.</desc>')
    s.append(f'<defs>{defs("m")}{defs("s")}<clipPath id="clipmap"><rect x="30" y="{top}" width="1140" height="{mapH:.1f}"/></clipPath></defs>')
    s.append(f'<rect width="{W}" height="__H__" fill="{PAGE}"/>')
    s.append(f'<text x="30" y="40" font-size="22" font-weight="700" fill="{INK}">{C.TITLE}</text>')
    for n, ln in enumerate(sub_lines[:2]):
        s.append(f'<text x="30" y="{62 + n*16}" font-size="12.5" fill="{MUTED}">{ln}</text>')
    s.append(f'<text x="30" y="97" font-size="11" font-weight="600" fill="{INK}">The city · km, north up · rough sketch, not plan data · numbered dots are the scars in the strip below</text>')
    v = View(30, top, k)
    s.append(f'<g clip-path="url(#clipmap)"><rect x="30" y="{top}" width="1140" height="{mapH:.1f}" fill="{LAND}"/>')
    s.append(render(C, v, 9, True, "m"))
    s.append('</g>')
    s.append(f'<rect x="30" y="{top}" width="1140" height="{mapH:.1f}" fill="none" stroke="{INK}" stroke-width="1"/>')
    # scale bar + north
    sx, sy = 50, top + mapH - 24
    s.append(f'<rect x="{sx}" y="{sy}" width="{2*k:.1f}" height="5" fill="{INK}"/><rect x="{sx+k:.1f}" y="{sy}" width="{k:.1f}" height="5" fill="#FFFFFF" stroke="{INK}"/>')
    s.append(f'<text x="{sx}" y="{sy-4}" font-size="10" fill="{INK}">0</text><text x="{sx+2*k:.1f}" y="{sy-4}" font-size="10" fill="{INK}" text-anchor="middle">2 km</text>')
    s.append(f'<path d="M1145,{top+40}l-7,18h14z" fill="{INK}"/><text x="1145" y="{top+32}" font-size="12" font-weight="700" text-anchor="middle" fill="{INK}">N</text>')
    # growth strip
    y0 = top + mapH + 30
    s.append(f'<text x="30" y="{y0}" font-size="13" font-weight="700" fill="{INK}">How it grew</text>')
    pw = 1140 / 6 - 8
    kk = pw / (X1 - X0)
    ph = (Y1 - Y0) * kk
    for n, (e, yrs, what) in enumerate(ERAS):
        px = 30 + n * (pw + 9.6)
        py = y0 + 12
        vv = View(px, py, kk)
        s.append(f'<clipPath id="cs{n}"><rect x="{px:.1f}" y="{py:.1f}" width="{pw:.1f}" height="{ph:.1f}"/></clipPath>')
        s.append(f'<g clip-path="url(#cs{n})"><rect x="{px:.1f}" y="{py:.1f}" width="{pw:.1f}" height="{ph:.1f}" fill="{LAND}"/>')
        s.append(render(C, vv, e, False, "s"))
        s.append('</g>')
        s.append(f'<rect x="{px:.1f}" y="{py:.1f}" width="{pw:.1f}" height="{ph:.1f}" fill="none" stroke="#9AA2AE" stroke-width="0.8"/>')
        s.append(f'<circle cx="{px+9:.1f}" cy="{py+ph+15:.1f}" r="7" fill="{INK}"/><text x="{px+9:.1f}" y="{py+ph+18.3:.1f}" font-size="9" font-weight="700" fill="#FFFFFF" text-anchor="middle">{e}</text>')
        s.append(f'<text x="{px+21:.1f}" y="{py+ph+19:.1f}" font-size="11" font-weight="700" fill="{INK}">{yrs}</text>')
        s.append(f'<text x="{px:.1f}" y="{py+ph+34:.1f}" font-size="10" fill="{MUTED}">{what}</text>')
        for m, ln in enumerate(C.STRIP[n]):
            s.append(f'<text x="{px:.1f}" y="{py+ph+49+m*13:.1f}" font-size="10" fill="#6A5A4A" font-style="italic">{ln}</text>')
    H = int(y0 + 12 + ph + 49 + 3 * 13 + 26)
    # legend
    leg = [("d1", "Downtown (D1)"), ("d2", "Inner suburbs (D2)"), ("d3", "Outer suburbs (D3)"), ("d4", "Satellite city (D4)"),
           ("farm", "Farms the city went around"), ("leftover", "Leftover land")]
    lx = 30
    for cls, t in leg:
        fill = f'url(#hatchm)' if cls == "leftover" else (f'url(#farmm)' if cls == "farm" else COL[cls])
        s.append(f'<rect x="{lx}" y="{H-20}" width="14" height="10" fill="{fill}" stroke="#8C8670" stroke-width="0.6"/><text x="{lx+19}" y="{H-11}" font-size="10" fill="{INK}">{t}</text>')
        lx += 26 + len(t) * 5.1
    for c, t, da in [("#C0473A", "Interstate, spur", "none"), ("#6B4C9A", "Hollow Parkway (toll)", "none"), ("#3A3F47", "Freight rail", "6 3"), ("#9CC3E0", "Ash River, creeks", "none")]:
        s.append(f'<path d="M{lx},{H-15}h18" stroke="{c}" stroke-width="3" stroke-dasharray="{da}"/><text x="{lx+23}" y="{H-11}" font-size="10" fill="{INK}">{t}</text>')
        lx += 30 + len(t) * 5.1
    H += 6
    svg = "\n".join(s) + "\n</svg>\n"
    svg = svg.replace("__H__", str(H))
    open(out, "w").write(svg)


def zoom(mod_path, out, box, title, sub):
    global X0, X1, Y0, Y1
    import os
    sys.path.insert(0, os.path.dirname(os.path.abspath(mod_path)))
    spec = importlib.util.spec_from_file_location("concept", mod_path)
    C = importlib.util.module_from_spec(spec); spec.loader.exec_module(C)
    import topo
    for n, f in enumerate(getattr(C, "SUBDIVS", [])):
        if f.get("kind") not in ("commercial", "school") and "_streets" not in f:
            if "rects" in f:
                import topo2, topo3
                if getattr(C, "TRACT_GEN", 2) == 3:
                    f["_streets"] = topo3.tract(C.TERRAIN, f["rects"], f.get("seed", n), lake=getattr(C, "LAKE", None),
                                                avoid=getattr(C, "AVOID", []), holes=f.get("holes", []), kind=f.get("kind", "houses"),
                                                family=f.get("family"))
                else:
                    f["_streets"] = topo2.tract(C.TERRAIN, f["rects"], f.get("seed", n), lake=getattr(C, "LAKE", None),
                                                avoid=getattr(C, "AVOID", []), holes=f.get("holes", []), kind=f.get("kind", "houses"))
            else:
                f["_streets"] = topo.subdivision(C.TERRAIN, f["pts"], f.get("seed", n), f.get("spacing", 0.14), f.get("kind", "houses"),
                                                 lake=getattr(C, "LAKE", None), entrances=f.get("entrances"), avoid=getattr(C, "AVOID", []), holes=f.get("holes", []))
    X0, X1, Y0, Y1 = box
    k = 1140 / (X1 - X0); H = (Y1 - Y0) * k
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="{H+150:.0f}" viewBox="0 0 1200 {H+150:.0f}" font-family="Figtree, \'Helvetica Neue\', Arial, sans-serif">',
         f'<title>{title}</title><desc>Close-up of a rough layout sketch. Exploration only: not plan data.</desc>',
         f'<defs>{defs("m")}<clipPath id="clipmap"><rect x="30" y="92" width="1140" height="{H:.1f}"/></clipPath></defs>',
         f'<rect width="1200" height="{H+150:.0f}" fill="{PAGE}"/>',
         f'<text x="30" y="40" font-size="22" font-weight="700" fill="{INK}">{title}</text>',
         f'<text x="30" y="64" font-size="12.5" fill="{MUTED}">{sub}</text>',
         f'<text x="30" y="84" font-size="11" font-weight="600" fill="{INK}">{getattr(C, 'ZOOM_KEY', 'Close-up · km, north up · white: streets · dashed: the old farm line each tract bought · blue dots: ponds')}</text>']
    v = View(30, 92, k)
    s.append(f'<g clip-path="url(#clipmap)"><rect x="30" y="92" width="1140" height="{H:.1f}" fill="{LAND}"/>{render(C, v, 9, True, "m")}</g>')
    s.append(f'<rect x="30" y="92" width="1140" height="{H:.1f}" fill="none" stroke="{INK}"/>')
    sy = 92 + H - 24
    s.append(f'<rect x="50" y="{sy:.1f}" width="{k:.1f}" height="5" fill="{INK}"/><text x="50" y="{sy-4:.1f}" font-size="10">0</text><text x="{50+k:.1f}" y="{sy-4:.1f}" font-size="10" text-anchor="middle">1 km</text>')
    for n, ln in enumerate(getattr(C, "ZOOM_NOTES", [])):
        s.append(f'<text x="30" y="{92+H+24+n*16:.1f}" font-size="11.5" fill="{INK}">{ln}</text>')
    open(out, "w").write("\n".join(s) + "\n</svg>\n")


if __name__ == "__main__":
    if len(sys.argv) > 3 and sys.argv[3] == "--zoom":
        b = [float(a) for a in sys.argv[4:8]]
        zoom(sys.argv[1], sys.argv[2], b, sys.argv[8], sys.argv[9])
    else:
        main(sys.argv[1], sys.argv[2])
