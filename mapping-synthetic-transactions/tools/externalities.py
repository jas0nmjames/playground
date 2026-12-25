#!/usr/bin/env python3
"""Write the Externalities page: how a day's transactions harm people and places that had no say in them, and who carries it.

    python3 tools/externalities.py           # count the default run and write externalities/index.html and externalities/externalities.csv
    python3 tools/externalities.py --check   # write nothing; exit 1 if either file is stale

The 32 harms, who carries them, what could build each back up, and their sources are the GROUPS list below: edit them here,
not in the page. Every count is taken from the default run's zip (data/runs/manifest.json), so run this again after a rebuild.
A harm's `pick` is a filter in the data explorer's own terms (view, facet ids, raw values); the count beside a link is made
with the same filter, so the explorer opens on exactly that many rows (tests/viewer/externalities.test.cjs checks each one).
"""
import csv
import html
import io
import json
import os
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "externalities")
GAS = 3.32  # dollars a gallon: the simulator's $3.29 plus the middle of its spread (sim/medianville_sim/day_b.py)
COL = {"records": {"job": "job_category", "outcome": "outcome", "fee": "fee_type", "travel": "travel_mode"},
       "people": {"sched": "work_schedule", "union": "union_member"}}
HELP = ["community.help_other_household", "community.volunteering", "community.neighbor_help", "care_and_household.caregiving_visit"]
CARE = ["health.dental_care_put_off_over_cost", "health.prescription_abandoned_over_cost", "health.care_delayed_by_cost", "health.care_delayed_by_medical_debt"]
SHORT = ("late_fee", "overdraft", "returned_payment", "payday", "finance_charge", "check_cashing", "rollover", "pawn", "reconnection")


def jobs(*names, outcome="completed"):
    return ("records", {"job": list(names), "outcome": [outcome]})


# name, what adds to it, who carries it, what could build it back up, what the records say ({n} is the pick's count),
# the pick, what the evidence says, its source's name and address
GROUPS = [
    ("pollution", "Pollution", [
        ("Greenhouse gases", "Driving, heating, electricity, deliveries, food", "Everyone, and future residents most", "Transit, walking, insulation, clean power",
         "About {gallons} gallons of gas from {n} fill-ups", jobs("transportation.gas_fill_up"),
         "Transportation made 28% of US greenhouse gas emissions in 2022.", "EPA", "https://www.epa.gov/greenvehicles/fast-facts-transportation-greenhouse-gas-emissions"),
        ("Dirty air", "Traffic, gas heating, power plants", "People beside highways, children, people with asthma", "Cleaner buses and trucks, trees, homes and schools set back from highways",
         None, None, "Living, working or going to school near a major road is linked to more asthma and heart disease.", "EPA", "https://19january2021snapshot.epa.gov/sites/static/files/2015-11/documents/420f14044_0.pdf"),
        ("Noise", "Traffic, trucks, night deliveries", "People living beside busy roads", "Slower streets, quiet hours",
         None, None, "Traffic noise disturbs sleep and raises the risk of heart disease.", "World Health Organization guidelines", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5923855/"),
        ("Water pollution", "Road runoff, lawn and farm chemicals, sewage", "People and wildlife downstream", "Wetlands, planted strips, water treatment",
         None, None, "Rain carries fertilizer and pesticides from lawns and farms into streams.", "US Geological Survey", "https://pubs.usgs.gov/circ/circ1225/html/sources.html"),
        ("Trash and plastic", "Takeout, online orders, cheap goods", "People near landfills, future residents", "Reuse, secondhand, less packaging",
         "{n} fast food and delivered restaurant orders, but not what was thrown away", jobs("food.fast_food", "food.restaurant_delivery_order"),
         "Packaging was 28% of US household and business trash in 2018.", "EPA", "https://www.epa.gov/facts-and-figures-about-materials-waste-and-recycling/containers-and-packaging-product-specific"),
        ("Electronic waste", "Phones and devices replaced", "Recycling workers and their children, often overseas", "Repair, longer use",
         "{n} electronics purchases, but not what they replaced", jobs("discretionary.electronics"),
         "Only 22% of the world’s electronic waste in 2022 was recorded as properly collected and recycled.", "World Health Organization", "https://www.who.int/news-room/fact-sheets/detail/electronic-waste-%28e-waste%29"),
    ]),
    ("using-up", "Using up what can’t be replaced", [
        ("Oil and gas burned", "Fill-ups, heating, plastics", "Future residents", "Nothing brings it back; using less makes it last",
         "{n} heating and utility gas bills, in dollars only", jobs("utilities.gas_bill"),
         "Fossil fuels are nonrenewable: they form far more slowly than they’re used.", "US Energy Information Administration", "https://www.eia.gov/energyexplained/what-is-energy/sources-of-energy.php"),
        ("Groundwater drawn down", "Farming, lawns, household water", "Farms and towns on wells, future residents", "Shared limits on pumping, places for rain to soak in",
         "{n} water bills, but no gallons", jobs("utilities.water_bill"),
         "The High Plains aquifer has lost about 8% of its water since large-scale irrigation began.", "US Geological Survey, 2014", "https://www.usgs.gov/news/high-plains-aquifer-groundwater-levels-continue-decline"),
        ("Metals and minerals mined", "Phones, cars, batteries", "Mining communities, mostly elsewhere", "Recycling, repair",
         None, None, "A watchdog group has logged 834 allegations of abuse tied to battery and clean-energy minerals since 2010.", "Business & Human Rights Resource Centre", "https://www.business-humanrights.org/en/from-us/press-releases/new-research-reveals-rising-human-rights-risks-in-africas-transition-minerals-sector/"),
        ("Farmland lost", "New subdivisions and roads", "Future farmers and eaters", "Protected farmland, building within town",
         None, None, "About 11 million acres of US farm and ranch land were developed or broken up from 2001 to 2016.", "American Farmland Trust", "https://farmlandinfo.org/publications/farms-under-threat-state-of-the-states/"),
        ("Habitat lost", "Roads, housing, pesticides", "Wildlife, pollinators, farms that rely on them", "Connected green space, native plants",
         None, None, "Experts rank changes in land use and pesticides among the main threats to pollinators.", "Dicks and others, 2021", "https://hal.inrae.fr/hal-03432850"),
    ]),
    ("relationships", "Relationships and community", [
        ("Help put off", "Work or a full day leaves no time to get there", "Relatives, neighbors, volunteer groups", "Predictable hours, paid leave, relatives who share the visits",
         "{n} visits, favors and volunteer shifts put off; {help_work} say work got in the way", jobs(*HELP, outcome="rescheduled"),
         "People with more paid work spend less time volunteering and helping others.", "American Time Use Survey study", "https://ifp.nyu.edu/2011/journal-article-abstracts/the-determinants-of-formal-and-informal-volunteering-evidence-from-the-american-time-use-survey/"),
        ("Families on different clocks", "Night shifts and changing schedules", "Children, partners", "Steady schedules, shift swaps",
         "{n} people work nights or changing hours; {sched_kids} of them live with children", ("people", {"sched": ["variable", "night"]}),
         "Children sleep worse when a parent’s work schedule is unpredictable. The study shows a link, not a cause.", "The Shift Project", "https://shift.hks.harvard.edu/parental-exposure-to-work-schedule-instability-and-child-sleep-quality"),
        ("Friendships that fade", "Long hours, second jobs, long drives", "Friends, and the worker", "Free time, places to meet",
         None, None, "Time with friends in person fell from about 60 minutes a day in 2003 to 20 in 2020.", "US Surgeon General", "https://louisville.edu/envirome/healthyairwaterandsoil/ubn2/selected-literature/US%20Surgeon%20General%202023%20Our%20Epidemic%20of%20Loneliness%20and%20Isolation%20-Key%20Highlights.pdf"),
        ("Caregivers cut off from others", "Unpaid care on top of paid work", "Caregivers", "Time off from caring, relatives who share the work",
         "{n} times someone cared for a person at home, but not what they gave up", jobs("care_and_household.caregiving_at_home"),
         "About 63 million Americans care for a family member or friend, and many report isolation.", "AARP and the National Alliance for Caregiving, 2025", "https://www.aarp.org/press/releases/2025-07-24-new-report-reveals-crisis-point-for-americas-63-million-family-caregivers.html"),
        ("Fewer chances to know people", "Self-checkout, apps, delivery, closed local shops", "Older people, people living alone, neighbors", "Libraries, markets, congregations, being a regular",
         "{n} library visits; no record says whether anyone talked", jobs("public_services.library_visit"),
         "People who chatted with a barista felt happier than people who were quick.", "Sandstrom and Dunn, 2014", "https://journals.sagepub.com/doi/10.1177/1948550613502990"),
        ("Stress brought home", "Money worries, unpredictable pay", "Children, partners", "Steady pay, savings, someone to lean on",
         "{n} shifts canceled or cut short, but not the strain", ("records", {"job": ["work.sent_home_early", "work.shift_cancelled_short_notice"]}),
         "Money pressure is linked to conflict between parents, and to harder childhoods.", "Masarik and Conger, 2017", "https://scholarworks.boisestate.edu/psych_facpubs/236"),
        ("Community work nobody pays for", "Organizing, serving, raising money", "The people who do it. Economist Nina Banks shows how much of it Black women have done", "Pay, child care, more hands",
         "{n} volunteer shifts, about {vol_hours} hours; organizing isn’t recorded separately", jobs("community.volunteering"),
         "Black women’s community organizing is unpaid work that economics has mostly left out.", "Nina Banks", "https://www.stlouisfed.org/timely-topics/women-in-economics/nina-banks"),
        ("Places that are lost", "Clearance, closings, rising rents", "People who lose their neighbors along with the building", "Community ownership, a right to return",
         "No records, but the systems lens tells how about 900 households were moved from Pelham", "../?intro=0#lens=pelham", "Clearing a neighborhood breaks the web of relationships in it. Mindy Fullilove calls the harm “root shock”.", "Root Shock", "https://muse.jhu.edu/book/104028"),
        ("Languages that fade", "Work, school and services in one language", "Elders, children, newcomers", "Language classes, congregations, festivals",
         None, None, "About half of Latino parents whose families have been in the US three generations or more speak Spanish to their children.", "Pew Research Center, 2018", "https://www.pewresearch.org/short-reads/2018/04/02/most-hispanic-parents-speak-spanish-to-their-children-but-this-is-less-the-case-in-later-immigrant-generations"),
    ]),
    ("health", "Health", [
        ("Care put off over cost", "Copays, no coverage, old medical debt", "The person, their family, emergency rooms later", "Coverage, community clinics",
         "{n} times someone went without a dentist, a doctor or a prescription", ("records", {"job": CARE}),
         "36% of US adults said in 2025 that they skipped or postponed care over cost.", "KFF", "https://www.kff.org/health-costs/issue-brief/americans-challenges-with-health-care-costs/"),
        ("No time to see a doctor", "Clinic hours that match work hours", "The worker, and later their employer", "Paid sick time, evening clinics",
         "{n} appointments moved because there was no free time", ("records", {"job": ["health.appointment_rescheduled_no_free_time"]}),
         "Workers without paid sick leave were three times as likely to delay care.", "Florida Atlantic University, 2016", "https://www.fau.edu/newsdesk/articles/sickleave-study.php"),
        ("Lost sleep", "Night shifts, early starts, second jobs", "The worker, their family, others on the road", "Rest between shifts, steady schedules",
         "{n} people work nights; sleep isn’t recorded", ("people", {"sched": ["night"]}),
         "44% of night workers slept six hours or less, compared with 29% of day workers.", "CDC, 2010 data", "https://stacks.cdc.gov/view/cdc/183291"),
        ("Injury and strain at work", "Lifting, standing, repeating, rushing", "The worker, and family who step in", "Safe staffing, equipment, workers’ compensation",
         None, None, "Private employers reported 2.5 million injuries and illnesses in 2024, the fewest since 2003.", "Bureau of Labor Statistics", "https://www.bls.gov/news.release/archives/osh_01222026.htm"),
        ("Stress that wears the body down", "Years of money trouble, unequal treatment", "People who face it all their lives", "Security, fair treatment, close ties",
         None, None, "Signs of long-term stress on the body were higher among Black adults than white adults at every age studied.", "Geronimus and others, 2006", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1470581/"),
        ("Products that are hard to quit", "Tobacco, betting", "The person, their household", "Help quitting, limits on marketing",
         "{n} purchases of tobacco, lottery tickets and online bets", jobs("discretionary.tobacco", "discretionary.lottery_ticket", "discretionary.online_wagering_deposit"),
         "Smoking cost the US more than $600 billion in 2018, in health care and lost work.", "CDC", "https://www.cdc.gov/tobacco/php/data-statistics/economic-trends"),
    ]),
    ("markets", "Fair markets and power", [
        ("Few places to choose from", "Chains growing, small shops and branches closing", "Shoppers, small shops, suppliers", "Local shops, cooperatives, competition rules",
         "Three chains took {chains}% of the money spent on {n} grocery trips", ("records", {"job": ["food.grocery_main_trip", "food.grocery_fill_in", "food.grocery_snap_purchase", "food.grocery_pickup_order", "food.grocery_delivery_order", "food.grocery_wic_purchase"], "outcome": ["completed", "partial"]}),
         "US food retailing has grown more concentrated over three decades, and rural counties have the fewest choices.", "USDA, 2023", "https://ers.usda.gov/webdocs/publications/105558/err-314_summary.pdf?v=5358.9"),
        ("Penalties for running short", "Late, overdraft, payday and similar fees", "Households with the least room", "Credit unions, savings circles, limits on fees",
         "{n} such fees, about ${short_usd}. Households earning less than the basics cost were {short_ratio} as likely to be charged one", "short",
         "About a quarter of US consumers live in a household charged an overdraft or bounced-payment fee in the past year.", "Consumer Financial Protection Bureau, 2023", "https://www.consumerfinance.gov/about-us/newsroom/cfpb-issues-report-showing-many-americans-are-surprised-by-overdraft-fees"),
        ("The cost of taking cards", "Card networks and processors", "Shops, and everyone through prices", "Cash and bank payments, limits on fees",
         "{n} businesses’ card sales cost them ${card_usd} in fees that day", ("records", {"job": ["business.card_settlement_batch"]}),
         "Stores usually pass the cost of cards on to every customer, including those who pay cash.", "Federal Reserve Bank of Boston, 2020", "https://econpapers.repec.org/RePEc:fip:fedbwp:89226"),
        ("Trust worn thin", "Scams, junk fees, fine print", "Honest businesses, and people who stop answering", "Refunds, clear prices, keeping one’s word",
         "{n} scam attempts turned away, and {scam_lost} that took money", ("records", {"job": ["money_services.scam_attempt_handled"]}),
         "Relying only on self-interest can wear away the honesty that markets need.", "Samuel Bowles", "https://sites.santafe.edu/~simon/Bowles_Machiavelli.pdf"),
        ("Little say at work", "Schedules and pay set by someone else", "Workers", "Unions, worker ownership",
         "{n} people are in a union, {union_pct}% of employees", ("people", {"union": ["yes"]}),
         "10% of US wage and salary workers were in a union in 2025, down from 20% in 1983.", "Bureau of Labor Statistics", "https://www.bls.gov/news.release/archives/union2_02182026.htm"),
        ("Little say in the city", "Meetings during work hours, money in politics", "People without time, language or connections", "Evening meetings, organizing, voting",
         None, None, "People who speak at local housing meetings in Massachusetts were older, whiter and more often homeowners than their neighbors.", "Neighborhood Defenders, reviewed", "https://dev.planetizen.com/node/110079"),
    ]),
]


def tables():
    with open(os.path.join(ROOT, "data", "runs", "manifest.json"), encoding="utf-8") as f:
        m = json.load(f)
    run = next(r for r in m["runs"] if r["id"] == m["default"])
    out = {}
    with zipfile.ZipFile(os.path.join(ROOT, run["path"])) as z:
        for t in ("records", "persons", "households", "organizations"):
            name = min((n for n in z.namelist() if n.endswith("/" + t + ".csv") or n == t + ".csv"), key=len)
            out[t] = list(csv.DictReader(io.StringIO(z.read(name).decode("utf-8"))))
    return run, out


def num(n):
    return "{:,}".format(int(round(n)))


def about(n, step):
    return num(round(n / step) * step)


def measure(t):
    """Every number the page shows that isn't a pick's own count."""
    rec, per, org = t["records"], t["persons"], {o["org_id"]: o["name"] for o in t["organizations"]}
    hh = {h["household_id"]: h for h in t["households"]}
    f = lambda x: float(x or 0)
    done = lambda r: r["outcome"] == "completed"
    v = {}
    v["gallons"] = about(sum(f(r["amount_gross"]) for r in rec if r["job_category"] == "transportation.gas_fill_up" and done(r)) / GAS, 1000)
    late = [r for r in rec if r["job_category"] in HELP and r["outcome"] == "rescheduled"]
    v["help_work"] = num(sum("work" in r["narrative"].replace("workday", "work").lower() for r in late))
    kids = {p["household_id"] for p in per if int(p["age"]) < 18}
    v["sched_kids"] = num(sum(p["work_schedule"] in ("variable", "night") and p["household_id"] in kids for p in per))
    v["vol_hours"] = about(sum(f(r["time_minutes"]) for r in rec if r["job_category"] == "community.volunteering" and done(r)) / 60, 10)
    v["scam_lost"] = num(sum(r["job_category"] == "money_services.scam_loss" for r in rec))
    v["card_usd"] = num(sum(f(r["fee_amount"]) for r in rec if r["job_category"] == "business.card_settlement_batch"))
    chain, gro = {}, next(c for g in GROUPS for c in g[2] if c[0] == "Few places to choose from")[5]
    for r in rec:
        if matches(r, gro):
            k = org.get(r["to_party_id"], "").split(" – ")[0]
            chain[k] = chain.get(k, 0) + f(r["amount_gross"])
    v["chains"] = num(100 * sum(sorted(chain.values())[-3:]) / sum(chain.values()))
    fees = [r for r in rec if r["household_id"] in hh and any(k in r["fee_type"] for k in SHORT)]
    v["short_usd"] = about(sum(f(r["fee_amount"]) for r in fees), 100)
    tight = {h for h, x in hh.items() if x["alice_status"] in ("alice", "poverty")}
    charged = {r["household_id"] for r in fees}
    ratio = (len(charged & tight) / len(tight)) / (len(charged - tight) / (len(hh) - len(tight)))
    v["short_ratio"] = "about twice" if 1.8 <= ratio <= 2.2 else "%.1f times" % ratio
    v["short_n"] = len(fees)
    emp = [p for p in per if p["employment_status"] in ("employed_full_time", "employed_part_time")]
    v["union_pct"] = num(100 * sum(p["union_member"] == "yes" for p in emp) / len(emp))
    # who carries several at once: adults outside group quarters
    bad = {r["actor_person_id"] for r in rec if r["outcome"] in ("failed", "declined", "abandoned")}
    n, stop, place = [0] * 4, [0] * 4, {}
    for p in per:
        h = hh[p["household_id"]]
        if int(p["age"]) < 18 or h["housing_tenure"] == "group_quarters":
            continue
        k = min(3, (p["household_id"] in tight) + (p["caregiver_for"] not in ("", "none")) + (p["work_schedule"] in ("variable", "night"))
                + (h["vehicles"] == "0") + (p["disability"] not in ("", "none")))
        n[k] += 1
        stop[k] += p["person_id"] in bad
        d = place.setdefault(h["district"], [0, 0])
        d[0] += 1
        d[1] += k == 3
    v["adults"], v["three"], v["none"] = num(sum(n)), num(n[3]), num(n[0])
    v["bars"] = ["%.1f" % (100 * s / a) for s, a in zip(stop, n)]
    v["down"], v["outer"] = ("%.1f" % (100 * place[d][1] / place[d][0]) for d in ("D1", "D3"))
    v["least"] = min(place, key=lambda d: place[d][1] / place[d][0]) == "D3" and max(place, key=lambda d: place[d][1] / place[d][0]) == "D1"
    return v


def matches(row, pick):
    return all(row[COL[pick[0]][k]] in vals for k, vals in pick[1].items())


def short_pick(t):
    """The fee types counted as penalties, as an explorer filter."""
    hh = {h["household_id"] for h in t["households"]}
    kinds = sorted({r["fee_type"] for r in t["records"] if r["household_id"] in hh and any(k in r["fee_type"] for k in SHORT)})
    return ("records", {"fee": kinds})


def href(pick):
    esc = lambda s: s.replace("%", "%25").replace(",", "%2C").replace("+", "%2B").replace("&", "%26")
    return "../explorer/#" + pick[0] + "?" + "&".join("%s=%s" % (k, ",".join(esc(x) for x in vals)) for k, vals in pick[1].items())


def build():
    run, t = tables()
    v = measure(t)
    if not v["least"]:
        raise SystemExit("Downtown and the outer suburbs are no longer the highest and lowest: rewrite the sentence about where.")
    E = html.escape
    rows, sections, tiles, linked, total = [], [], [], 0, 0
    for gid, gname, harms in GROUPS:
        items, seen = [], 0
        for name, adds, who, repair, say, pick, fact, src, url in harms:
            total += 1
            text = link = ""
            if pick and pick[0] == ".":  # history in the systems lens: words to read, not records to count
                text, link = say, pick
                shown = '<p class="rec">%s. <a href="%s">Open Pelham in the lens</a></p>' % (E(text, False), E(link))
            elif pick:
                seen += 1
                if pick == "short":
                    pick = short_pick(t)
                n = sum(matches(r, pick) for r in t["records" if pick[0] == "records" else "persons"])
                text = say.format(n=num(n), **v)
                link = href(pick)
                what = "record" if pick[0] == "records" else "person"
                many = "records" if what == "record" else "people"
                shown = '<p class="rec">%s. <a href="%s" data-n="%d">See the %s</a></p>' % (E(text, False), E(link), n, "%s %s" % (num(n), many if n != 1 else what))
            else:
                shown = '<p class="rec"><span class="und">Medianville can’t show this yet</span></p>'
            items.append('''      <li>
        <h3>%s</h3>
        <p class="adds">%s</p>
        <dl><div><dt>Who carries it</dt><dd>%s</dd></div><div><dt>What could build it back up</dt><dd>%s</dd></div></dl>
        %s
        <p class="src">%s <a href="%s">%s</a></p>
      </li>''' % (E(name, False), E(adds, False), E(who, False), E(repair, False), shown, E(fact, False), E(url), E(src, False)))
            rows.append([gname, name, adds, who, repair, text, "https://medianville.jasonjames.works/" + link[3:] if link else "", fact, src, url])
        linked += seen
        sections.append('''  <details class="grp" id="%s"%s>
    <summary><h2>%s</h2><span>%d harms, %d with records</span></summary>
    <ul class="harms">
%s
    </ul>
  </details>''' % (gid, " open" if gid == "relationships" else "", E(gname, False), len(harms), seen, "\n".join(items)))
    lab = ["None of the five", "One", "Two", "Three or more"]
    top = max(map(float, v["bars"]))
    bars = "\n".join('      <tr><th scope="row">%s</th><td><i style="width:%.0f%%" aria-hidden="true"></i></td><td class="n">%s%%</td></tr>' % (l, 100 * float(b) / top, b) for l, b in zip(lab, v["bars"]))
    with open(os.path.join(OUT, "page.template"), encoding="utf-8") as f:
        page = f.read()
    for k, x in {"groups": "\n".join(sections), "bars": bars, "total": str(total), "linked": str(linked), "blank": str(total - linked), "adults": v["adults"],
                 "three": v["three"], "none": v["none"], "down": v["down"], "outer": v["outer"], "b0": v["bars"][0], "b3": v["bars"][3], "gas": "%.2f" % GAS, "help_work": v["help_work"]}.items():
        page = page.replace("{{%s}}" % k, x)
    if "{{" in page:
        raise SystemExit("externalities/page.template has a placeholder this script doesn't fill")
    page = page.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n<!-- Written by tools/externalities.py from externalities/page.template and %s. Edit those, not this file. -->\n" % run["path"], 1)
    s = io.StringIO()
    w = csv.writer(s, lineterminator="\n")
    w.writerow(["group", "harm", "what_adds_to_it", "who_carries_it", "what_could_build_it_back_up", "march_3_records", "records_link", "evidence", "source", "source_url"])
    w.writerows(rows)
    return {"index.html": page, "externalities.csv": s.getvalue()}, v


def main():
    files, v = build()
    stale = []
    for name, text in files.items():
        p = os.path.join(OUT, name)
        have = open(p, encoding="utf-8", newline="").read() if os.path.exists(p) else None
        if have != text:
            stale.append("externalities/" + name)
            if "--check" not in sys.argv:
                with open(p, "w", encoding="utf-8", newline="") as f:
                    f.write(text)
    if "--check" in sys.argv:
        print("stale: " + ", ".join(stale) if stale else "externalities/ is current")
        return 1 if stale else 0
    print(json.dumps(v, ensure_ascii=False))
    print("wrote " + (", ".join(stale) or "nothing"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
