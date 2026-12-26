#!/usr/bin/env python3
"""Equity audit before and after a rebuild: set disparity_weighted_year.csv from two or more runs of tools/equity_audit.py side by side.

    python3 tools/equity_compare.py LABEL=DIR [LABEL=DIR ...] [--out FILE]

Each DIR is an --out folder of tools/equity_audit.py (the current one is evidence/equity-audit/). The first is read as
"before" and the last as "after"; the table gives each state's value and the change from first to last, and marks any
group whose change differs from the all-households change by more than the threshold for that column (a gap that opened
or closed, rather than the whole city moving together). Writes Markdown to --out (default: stdout). Reads only.
"""
import csv
import sys

CUTS = ["all households", "race (head)", "district", "primary language", "internet at home", "sex of head x household type"]
COLS = [  # column, header, threshold for "moved apart from the city" (points or units), format
    ("failed_per_attempt_pct", "Failed or abandoned per attempt %", 0.3, "%.2f"),
    ("any_failed_pct", "Households with a failed record %", 1.0, "%.1f"),
    ("fees_per_hh", "Fees per household $", 0.25, "%.2f"),
    ("attempts_per_hh", "Attempts per household", 0.15, "%.2f"),
    ("help_given_per_hh", "Help visits given per household", 0.03, "%.3f"),
    ("help_received_per_hh", "Help visits received per household", 0.03, "%.3f"),
    ("help_hours_received_per_hh", "Hours of help received per household", 0.03, "%.3f"),
    ("help_failed_pct", "Help attempts that fell through %", 2.0, "%.1f"),
    ("unbanked_pct", "Unbanked %", 0.3, "%.1f"),
    ("no400_pct", "Cannot cover $400 %", 1.0, "%.1f"),
]
SMALL = 200


def load(d):
    with open(d.rstrip("/") + "/disparity_weighted_year.csv", newline="") as f:
        return {(r["cut"], r["group"]): r for r in csv.DictReader(f)}


def main(argv):
    out = None
    if "--out" in argv:
        out = argv[argv.index("--out") + 1]
        argv = [a for a in argv if a not in ("--out", out)]
    states = [(a.split("=", 1)[0], load(a.split("=", 1)[1])) for a in argv]
    first, last = states[0][1], states[-1][1]
    city = ("all households", "all")
    lines = ["States compared (weighted year, 18 typed days): " + "; ".join(l for l, _ in states) + ".", "",
             "\"All\" is the change from the first state to the last; \"Last step\" is the change between the last two. A change marked "
             "**apart** differs from the whole city's change over the same span by more than the column's threshold: the group moved "
             "relative to everyone else, not with them. Groups under %d households are marked small, and their changes are mostly noise." % SMALL, ""]
    for col, head, thr, f in COLS:
        if not any(col in s.get(city, {}) for _, s in states):
            continue
        def val(s, k):
            v = s.get(k, {}).get(col, "")
            return float(v) if v != "" else None
        def diff(vs, i, j):
            return (vs[j] - vs[i]) if (vs[i] is not None and vs[j] is not None) else None
        cv = [val(s, city) for _, s in states]
        spans = [(0, len(states) - 1, "All")] + ([(len(states) - 2, len(states) - 1, "Last step")] if len(states) > 2 else [])
        lines += ["### %s" % head, "", "| Cut | Group | " + " | ".join(l for l, _ in states) + " | " + " | ".join(n for _, _, n in spans) + " |",
                  "|---|---|" + "---|" * (len(states) + len(spans))]
        for cut in CUTS:
            for k in sorted(k for k in last if k[0] == cut):
                vs = [val(s, k) for _, s in states]
                small = int(last[k]["households"]) < SMALL
                cells = []
                for i, j, _ in spans:
                    d, dc = diff(vs, i, j), diff(cv, i, j)
                    c = ("%+" + f[1:]) % d if d is not None else ""
                    if d is not None and dc is not None and k != city and abs(d - dc) > thr:
                        c += " **apart**"
                    cells.append(c)
                name = k[1] + (" (small)" if small else "")
                lines.append("| %s | %s | %s | %s |" % (cut, name, " | ".join((f % v) if v is not None else "" for v in vs), " | ".join(cells)))
        lines.append("")
    text = "\n".join(lines) + "\n"
    if out:
        open(out, "w").write(text)
    else:
        sys.stdout.write(text)


if __name__ == "__main__":
    main(sys.argv[1:])
