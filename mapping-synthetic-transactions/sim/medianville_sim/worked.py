"""Tag the records where something worked, the counterpart to friction_tags.

friction_tags says what got in the way. Until now the only sign that a job went right was outcome = completed, which
covers a cup of coffee as well as a renewal that went through on the second try. This pass adds one column,
worked_tags, naming what worked: only the patterns that answer a friction the simulator already models, never ordinary
completion. Rules, counts and what is left out: reference/medianville-worked-tags.md.

It runs after the day is simulated, reads only the record and the record it is linked to, and uses no random numbers,
so no other column changes. A record can carry a friction and something that worked at once (a paratransit ride that
came after a long wait). Switch: config.PARAMS["WORKED_TAGS"], on since the Dec 24, 2026 rebuild.

The rows are the engine's (or a records.csv row: its first 31 columns are in the same order).
"""
COL = "worked_tags"
TAGS = ("second_try_worked", "someone_helped", "program_paid", "service_filled_gap", "arrived_on_time", "paperwork_in",
        "savings_cushion", "scam_refused", "money_returned")

# column positions (engine.COLS)
RT, JC, GROSS, USER, THIRD, FUND, OUT, FR, REL = 2, 3, 13, 14, 15, 17, 26, 27, 29

PUBLIC = ("federal", "state", "local", "mixed")
PROGRAM_TYPES = ("insurance_claim", "benefit_redemption", "bill_payment", "purchase")

# Jobs whose linked failure really is an earlier try at the same thing. Other links between a failure and a completed
# record are not: an out-of-stock item is still missing from the trip it is linked to, and a second prescription filled
# at the same counter is a different prescription.
RETRY = {"work.weekly_unemployment_certification": "work.weekly_unemployment_certification",
         "civic_legal.medicaid_renewal": "civic_legal.medicaid_renewal",
         "civic_legal.snap_recertification": "civic_legal.snap_recertification",
         "civic_legal.medicaid_work_hours_report": "civic_legal.medicaid_work_hours_report",
         "money_services.atm_withdrawal": "money_services.atm_withdrawal",
         "transportation.transit_ride": "transportation.missed_bus"}

# Help that crosses households. Care inside a household (caregiving at home, covering a missed aide shift, taking a
# spouse to the doctor) is left out: the family absorbed the cost, which is not the same as the thing working.
HELP = {"community.help_other_household", "community.neighbor_help", "community.volunteering", "community.mutual_aid",
        "care_and_household.caregiving_visit", "care_and_household.pickup_arranged_with_someone_else",
        "transportation.jump_start_from_neighbor", "transportation.ride_search"}

# Services that exist to close a gap. Food pantries and shelter nights are left out: their use counts unmet need.
SERVICES = {"public_services.library_computer_session", "transportation.paratransit_ride", "food.home_delivered_meal",
            "money_services.free_tax_preparation", "money_services.tax_return_filed_free", "health.community_health_center_visit",
            "health.public_health_clinic_visit", "civic_legal.legal_aid_consultation", "utilities.energy_assistance_pledge",
            "food.farmers_market_match"}

ON_TIME = {"income.social_security_deposit", "income.paycheck_direct_deposit"}

PAPERWORK = {"civic_legal.medicaid_renewal", "civic_legal.snap_recertification", "civic_legal.renewal_resubmitted",
             "civic_legal.medicaid_work_hours_report", "work.weekly_unemployment_certification", "public_services.snap_interview_call"}


# Trust records (trust.py): a scam stopped before any money moved, and money that came back in full. A partial refund is left
# out, because the person is still short; so is a car claim, which pays less than the car was worth.
STOPPED = {"money_services.scam_attempt_handled", "money_services.scam_interrupted"}
RETURNED = {"money_services.dispute_answered", "money_services.scam_claim_answered"}


def _second_try(row, parent):
    if parent is None or parent[RT] != "failed_attempt":
        return False
    if RETRY.get(row[JC]) == parent[JC]:
        return True
    # a declined payment that went through another way, unless it went through by overdrawing the account
    return (parent[OUT] == "declined" and parent[JC] == row[JC] and float(parent[GROSS]) == float(row[GROSS])
            and "insufficient_funds" not in row[FR].split(";"))


def tag(row, parent=None):
    """The worked_tags value for one record. parent is the row its related_record_id names, or None."""
    if row[OUT] != "completed" or row[RT] == "failed_attempt":
        return ""
    job, out = row[JC], []
    if _second_try(row, parent):
        out.append("second_try_worked")
    if job in HELP or (job == "money_services.p2p_transfer" and parent is not None and parent[OUT] != "completed"):
        out.append("someone_helped")        # a linked p2p transfer is family money after a bill came up short
    if row[RT] in PROGRAM_TYPES and row[FUND] in PUBLIC and float(row[THIRD]) > 0 and float(row[USER]) == 0:
        out.append("program_paid")
    if job in SERVICES:
        out.append("service_filled_gap")
    if job in ON_TIME and "pending_hold" not in row[FR].split(";"):
        out.append("arrived_on_time")
    if job in PAPERWORK:
        out.append("paperwork_in")
    if job == "money_services.transfer_from_savings":
        out.append("savings_cushion")
    if job in STOPPED:
        out.append("scam_refused")
    if job == "income.back_pay" or (job in RETURNED and 0 < float(row[GROSS]) <= float(row[THIRD])):
        out.append("money_returned")
    return ";".join(out)
