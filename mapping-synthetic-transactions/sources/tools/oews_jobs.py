#!/usr/bin/env python3
"""National employment and pay by occupation, from the PDF of BLS's OEWS release for May 2025 (table 1, source S161).

    pdftotext -layout ocwage.pdf ocwage.txt
    python3 sources/tools/oews_jobs.py ocwage.txt     # writes sources/derived/oews_jobs_2025.csv

Keeps the detailed occupations (the lines with nothing nested under them). Blank pay means the release gives none: some jobs
have no hourly figure, and the best-paid have none above its top code. OEWS counts wage and salary jobs: the self-employed
and most farm work are not in it.
"""
import csv
import os
import re
import sys

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "derived", "oews_jobs_2025.csv")
ROW = re.compile(r"^(\s*)(.*?)\.{3,}\s+([\d,]+)\s+(\S+)\s+(\S+)\s+(\S+)")


def num(s):
    s = s.replace("$", "").replace(",", "")
    return s if re.fullmatch(r"\d+(\.\d+)?", s) else ""


def parse(text):
    rows, before = [], ""
    for line in text.split("\n"):
        m = ROW.match(line)
        if m:
            name, indent = m[2].strip(), len(m[1])
            if name[0].islower():                       # a long name that wrapped: its start is the line above
                name, indent = before.strip() + " " + name, len(before) - len(before.lstrip())
            rows.append((indent, name, int(m[3].replace(",", "")), num(m[4]), num(m[5]), num(m[6])))
        elif line.strip():
            before = line
    return [r[1:] for i, r in enumerate(rows) if i + 1 == len(rows) or rows[i + 1][0] <= r[0] + 1]      # the next page may sit a column further in


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as f:
        jobs = parse(f.read())
    with open(OUT, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["occupation", "employment", "mean_hourly", "mean_annual", "median_hourly"])
        w.writerows(jobs)
    print("%d occupations, %d jobs" % (len(jobs), sum(j[1] for j in jobs)))
