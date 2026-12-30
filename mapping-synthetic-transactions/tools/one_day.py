#!/usr/bin/env python3
"""Writes the two families' day into one-day/index.html (between its day-start and day-end marks) from one-day/families.json and the published day.

  python3 tools/one_day.py           write the page
  python3 tools/one_day.py --check   fail if the page is not what the day and families.json say
  python3 tools/one_day.py --find    list pairs that would suit it, for after a rebuild: families near the median for families with children,
                                     one whose mortgage goes through that evening and one whose mortgage doesn't
"""
import csv, html, io, json, os, sys, zipfile
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, "one-day", "index.html")
CFG = json.load(open(os.path.join(ROOT, "one-day", "families.json"), encoding="utf-8"))
KIND = {"bill_payment": ("#426B9D", "Bill"), "tax": ("#426B9D", "Bill"), "purchase": ("#A65300", "Purchase"), "income": ("#145A33", "Income"),
        "public_service_encounter": ("#4A3198", "Public service"), "non_monetary_job": ("#1A1A1A", "Unpaid care"), "failed_attempt": ("#BC2F52", "Didn’t go through")}
MARKS = ("<!-- day-start -->", "<!-- day-end -->")


def load():
    runs = json.load(open(os.path.join(ROOT, "data", "runs", "manifest.json"), encoding="utf-8"))["runs"]
    z = zipfile.ZipFile(os.path.join(ROOT, next(r["path"] for r in runs if r["id"] == CFG["run"])))
    base = next(n for n in z.namelist() if n.endswith("/records.csv"))
    rd = lambda f: csv.DictReader(io.TextIOWrapper(z.open(base.replace("records.csv", f)), "utf-8"))
    H = {r["household_id"]: r for r in rd("households.csv")}
    L = {r["household_id"]: r for r in rd("household_ledger.csv")}
    P, R = defaultdict(list), defaultdict(list)
    for p in rd("persons.csv"):
        P[p["household_id"]].append(p)
    n = 0
    for r in rd("records.csv"):
        n += 1
        R[r["household_id"]].append(r)
    kids = [h for h in H if not H[h]["household_type"].startswith("group") and any(int(p["age"]) < 18 for p in P[h])]
    return H, L, P, R, kids, n


def money(v):
    return "$" + format(float(v), ",.2f")


def failed(r):
    return r["outcome"] in ("declined", "partial", "abandoned") or r["record_type"] == "failed_attempt"


def build(H, L, P, R, kids, n):
    out = []
    esc = html.escape
    for m in CFG["moments"]:
        out.append('<li class="step" data-at="%s" data-title="%s">' % (m["at"], esc(m["title"])))
        for f, x in zip(CFG["families"], m["halves"]):
            h = f["household"]
            by = {r["record_id"]: r for r in R[h]}
            missing = [i for i in x["records"] if i not in by]
            if missing:
                sys.exit("%s has no record %s on this day: choose again in one-day/families.json" % (h, ", ".join(missing)))
            rs = [by[i] for i in x["records"]]
            r = rs[0]
            hh, mm = r["timestamp_local"][11:16].split(":")
            clock = "%d:%s %s" % (int(hh) % 12 or 12, mm, "a.m." if int(hh) < 12 else "p.m.")
            total = sum(float(q["amount_gross"]) for q in rs)
            say = x["say"].replace("{checking}", money(L[h]["open_checking"])).replace("{fee}", money(r["fee_amount"]))
            if "{related}" in say:
                say = say.replace("{related}", money(by[r["related_record_id"]]["amount_gross"]).replace(".00", ""))
            ages = [p["age"] for p in P[h] if int(p["age"]) < 18]
            color, label = KIND[r["record_type"]]
            out.append('  <div class="half" style="--k:%s" data-hh="%s" data-rec="%s" data-t="%s:%s" data-amt="%s" data-out="%s" data-scene="%s" data-place="%s" data-h="%s" data-heading="%s"><img data-src="%s.webp" alt="%s"><noscript><img src="%s.webp" alt="%s"></noscript>'
                       % (color, h, " ".join(x["records"]), hh, mm, r["amount_gross"], r["outcome"], x["scene"], h if x["place"] == "home" else x["place"], x["h"], x["heading"], x["scene"], esc(x["alt"]), x["scene"], esc(x["alt"])))
            out.append('    <div class="who"><b>%s</b><span>$%s a year · children %s</span></div>' % (esc(f["work"]), format(round(float(H[h]["annual_income"])), ","), " and ".join(ages)))
            out.append('    <div class="rec"><div class="top"><i></i>%s<time datetime="%s:%s">%s</time></div><h2>%s</h2><p>%s</p></div></div>' % (label, hh, mm, clock, money(total) if total else "No pay", esc(say)))
        out.append("</li>")
    share = sum(any(failed(r) for r in R[k]) for k in kids) / len(kids)
    words = {3: "one in three", 4: "one in four", 5: "one in five", 6: "one in six"}.get(round(1 / share)) or sys.exit("say the share of families another way: %.3f" % share)
    a, b = CFG["moments"][-1]["halves"]
    f, g = CFG["families"]
    out.append('''<li class="step last" data-at="whole-city">
  <div class="half"><img data-src="%s.webp" alt=""></div>
  <div class="half"><img data-src="%s.webp" alt=""></div>
  <div class="end"><h2>About %s families with children had something not go through that day.</h2><p>The city has %s transactions that day. <a href="../systems-lens/">See how people’s choices can be shaped by layers of history, policy, money and place.</a></p>
  <div class="links"><a class="go" href="../#household=%s">%s</a><a class="go" href="../#household=%s">%s</a></div></div></li>''' % (a["scene"], b["scene"], words, format(n, ","), f["household"], esc(f["link"]), g["household"], esc(g["link"])))
    return '\n<ol id="day" data-run="%s">\n%s\n</ol>\n' % (CFG["run"], "\n".join(out))


def find(H, L, P, R, kids, n):
    inc = lambda h: float(H[h]["annual_income"])
    s = sorted(inc(h) for h in kids)
    mid = s[len(s) // 2]
    print("families with children: %s, median income %s" % (format(len(kids), ","), money(mid)))
    paid, not_paid = [], []
    for h in kids:
        # its money has to hang together: no investment income, and near the middle
        if H[h]["household_type"] != "married_kids" or int(H[h]["size"]) != 4 or abs(inc(h) / mid - 1) > .08 or "invest" in H[h]["income_source_mix"]:
            continue
        for r in R[h]:
            if r["job_category"] == "housing.mortgage" and r["timestamp_local"][11:13] >= "16" and len(R[h]) >= 7:
                (not_paid if failed(r) else paid).append((abs(inc(h) / mid - 1), h, r))
    for name, l in (("mortgage goes through", paid), ("mortgage doesn't", not_paid)):
        print("\n" + name)
        for _, h, r in sorted(l, key=lambda t: t[0])[:12]:
            print("  %s %s  %s  %s at %s  checking %s  home %s, owed %s  retirement %s  %d records, %d didn't go through  %s" % (h, H[h]["district"], money(inc(h)), money(r["amount_gross"]), r["timestamp_local"][11:16], money(L[h]["open_checking"]),
                  money(H[h]["home_value"] or 0), money(float(H[h]["home_value"] or 0) - float(H[h]["home_equity"] or 0)), money(H[h]["retirement_savings"] or 0), len(R[h]), sum(failed(q) for q in R[h]), "; ".join(p["occupation"] or p["age"] for p in P[h])))


if __name__ == "__main__":
    day = load()
    if "--find" in sys.argv:
        find(*day)
        sys.exit()
    s = open(PAGE, encoding="utf-8").read()
    i, j = s.index(MARKS[0]) + len(MARKS[0]), s.index(MARKS[1])
    new = s[:i] + build(*day) + s[j:]
    if "--check" in sys.argv:
        sys.exit(0 if new == s else "one-day/index.html is out of step with the day or families.json: run tools/one_day.py")
    open(PAGE, "w", encoding="utf-8").write(new)
    print("wrote one-day/index.html")
