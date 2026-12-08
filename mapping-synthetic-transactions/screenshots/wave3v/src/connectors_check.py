"""Wave 3v: the road connectors (tools/city_plan.mjs connectIslands) drawn in red over plan-v2's roads and buildings.
Run from the site folder: python3 screenshots/wave3v/src/connectors_check.py BASE_COMMIT
(BASE_COMMIT: a commit whose data/plan/v2/county.json has no connectors, e.g. aa9346c)."""
import json, subprocess, sys, glob, math, os
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
base = sys.argv[1] if len(sys.argv) > 1 else "aa9346c"
new = json.load(open("data/plan/v2/county.json"))
old = json.loads(subprocess.check_output(["git", "show", f"{base}:mapping-synthetic-transactions/data/plan/v2/county.json"]))
oid = {r["road_id"] for r in old["roads"]}
B = []
for f in glob.glob("data/plan/v2/chunks/*.json"):
    for b in json.load(open(f))["buildings"]: B.append(b)
def corners(b):
    c, s, hw, hd = math.cos(b["ry"]), math.sin(b["ry"]), b["w"] / 2, b["d"] / 2
    return [(b["x"] + u * c + v * s, b["z"] - u * s + v * c) for u, v in ((-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd))]
views = [("Northside bridges", (-1100, 1600, -1000, 300)), ("The north community", (-1200, 2700, -4600, -2500)),
         ("Fox Hollow and Prairie Crossing", (-4200, -1000, 5300, 7500)), ("Stonebridge and Highland Meadows", (0, 2600, 3900, 6500)),
         ("Lakeshore", (4900, 6600, 4600, 5700)), ("Eastgate and the airport tracts", (4500, 6400, -400, 2500))]
fig, axs = plt.subplots(2, 3, figsize=(21, 14))
for ax, (title, (x0, x1, z0, z1)) in zip(axs.flat, views):
    for b in B:
        if x0 - 50 < b["x"] < x1 + 50 and z0 - 50 < b["z"] < z1 + 50: ax.add_patch(Polygon(corners(b), closed=True, fc="#b9b2a6", ec="none"))
    for r in new["roads"]:
        xs, zs = [p[0] for p in r["pts"]], [p[1] for p in r["pts"]]
        if max(xs) < x0 or min(xs) > x1 or max(zs) < z0 or min(zs) > z1: continue
        if r["road_id"] in oid: ax.plot(xs, zs, color="#555", lw=max(0.6, r["width"] / 12))
        else: ax.plot(xs, zs, color="#d62728", lw=2.2)
    for w in new.get("water", []):
        pts = w.get("pts") or w.get("polygon") or []
        if pts: ax.plot([p[0] for p in pts], [p[1] for p in pts], color="#4a90c2", lw=1.2, alpha=0.7)
    ax.set_xlim(x0, x1); ax.set_ylim(z1, z0); ax.set_aspect("equal"); ax.set_title(title); ax.tick_params(labelsize=7)
fig.suptitle(f"Plan-v2 road connectors (red, {len([r for r in new['roads'] if r['road_id'] not in oid])}) joining the islands to the network; +z south, north up", fontsize=13)
fig.tight_layout(); out = "screenshots/wave3v/road-connectors-check.png"; fig.savefig(out, dpi=80); print(out)
