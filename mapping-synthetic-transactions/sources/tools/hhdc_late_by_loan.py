#!/usr/bin/env python3
"""Late payments by loan type, from the New York Fed Household Debt and Credit Report (2026 Q3). Standard library only.

    python3 -I sources/tools/hhdc_late_by_loan.py

Gap F-1 (data plan I5). The report's delinquency figures are mostly shares of balances, not counts of accounts, and the
simulator late-pays accounts, not dollars. This tool reads sources/raw/nyfed_hhdc/HHD_C_Report_2026Q3.xlsx and writes
sources/derived/late_payments_by_loan_2026.csv, one row per loan type, with the best per-account yearly rate of an account
newly going 30 or more days late and what it rests on:

- Mortgages are sourced per account: page 15's quarterly transition rate of current mortgage accounts into 30-60 days
  late, summed over the latest four quarters.
- Credit cards are an estimate: page 13's balance-based yearly rate (a 4-quarter moving sum of balances newly 30+ days
  late) times the ratio of accounts to balances among cards 30+ days past due at large banks (Philadelphia Fed FR Y-14M,
  2025 Q3: 1.71% of accounts and 3.29% of balances; read through a search summary, evidence E169), because a late card
  usually carries a larger balance than the average card.
- Auto, student and HELOC have only the balance-based rate here, kept as the per-account figure and marked `balance_proxy`.

Account counts (page 4) are not de-duplicated for joint accounts.
"""
import csv
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from xlsx import rows  # noqa: E402

SOURCES = os.path.dirname(HERE)
XLSX = os.path.join(SOURCES, "raw", "nyfed_hhdc", "HHD_C_Report_2026Q3.xlsx")
OUT = os.path.join(SOURCES, "derived", "late_payments_by_loan_2026.csv")
URL = "https://www.newyorkfed.org/medialibrary/interactives/householdcredit/data/xls/hhd_c_report_2026q3.xlsx"
# Philadelphia Fed, Large Bank Consumer Credit Card Balances, 30+ days past due, 2025 Q3 (FR Y-14M): accounts-based and
# balances-based. Read through a search summary of the FRED series RCCCBACTDPD30P and RCCCBBALDPD30P (evidence E169).
CARD_30P_ACCOUNTS, CARD_30P_BALANCES = 1.71, 3.29


def quarters(sheet):
    """Rows whose first cell is a quarter label like '26:Q3', as (label, [values])."""
    out = []
    for r in rows(XLSX, sheet):
        r = [c for c in r if c is not None]
        if len(r) > 1 and isinstance(r[0], str) and ":Q" in r[0]:
            out.append((r[0], r[1:]))
    return out


def main():
    new30 = quarters("Page 13 Data")            # AUTO, CC, MORTGAGE, HELOC, STUDENT LOAN, OTHER, Total (4-quarter moving sum)
    q, v = new30[-1]
    bal = dict(zip(["auto_loan", "credit_card", "mortgage", "heloc", "student_loan", "other", "all"], v))
    mtg = quarters("Page 15 Data")[-4:]          # current mortgage accounts: to 30-60 days late, to 90+ days late (quarterly)
    mtg_year = sum(x[1][0] for x in mtg)
    acct_q, acct = None, None
    for r in rows(XLSX, "Page 4 Data"):         # Auto Loan, Credit Card, Mortgage, HE Revolving (millions); last row is newest
        if r and isinstance(r[0], str) and ":Q" in r[0]:
            acct_q, acct = r[0], [c for c in r[1:] if c is not None]
    n = dict(zip(["auto_loan", "credit_card", "mortgage", "heloc"], acct))
    card_ratio = CARD_30P_ACCOUNTS / CARD_30P_BALANCES

    def row(loan, per_acct, basis, note):
        return dict(loan_type=loan, quarter=q, balance_new_30p_year_pct=round(bal[loan], 2),
                    account_new_30p_year_pct=round(per_acct, 2), account_new_30p_month_pct=round(per_acct / 12, 3), basis=basis,
                    accounts_millions=n.get(loan, ""), source=URL, note=note)

    out = [
        row("mortgage", mtg_year, "sourced_accounts",
            "page 15: current accounts to 30-60 days late, quarters %s to %s summed" % (mtg[0][0], mtg[-1][0])),
        row("credit_card", bal["credit_card"] * card_ratio, "estimate",
            "page 13 balance rate x %.2f, the accounts-to-balances ratio of cards 30+ days past due at large banks (Philadelphia Fed, 2025 Q3)" % card_ratio),
        row("auto_loan", bal["auto_loan"], "balance_proxy", "page 13 balance rate; no per-account flow published"),
        row("student_loan", bal["student_loan"], "balance_proxy", "page 13 balance rate; distorted by the re-reporting of defaulted federal loans since 2025"),
        row("heloc", bal["heloc"], "balance_proxy", "page 13 balance rate; no per-account flow published"),
    ]
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(out[0]))
        w.writeheader()
        w.writerows(out)
    print("wrote %s (%s; accounts %s)" % (os.path.relpath(OUT, os.path.dirname(SOURCES)), q, acct_q))
    for r in out:
        print("  %-13s %5.2f%% of accounts a year (%s)" % (r["loan_type"], r["account_new_30p_year_pct"], r["basis"]))


if __name__ == "__main__":
    main()
