#!/usr/bin/env python3
"""Which Census occupation each Medianville job title belongs to, so simulator v3 can give every job its real share of workers.

    python3 sources/tools/v3_titles.py

One list of jobs comes out ("lines"): sector, title, usual full-time pay, usual schooling, shift, where the job is done, and how many
of every 1,000 workers hold it. The counts are the Census's for that occupation in that sector (ACS 2024). Pay for the jobs added here
is the BLS median (OEWS, May 2025). Where one Census occupation covers several Medianville titles in a sector, they share its count in
proportion to the hand-set numbers in config.OCC and jobs.RULES (estimates).

Reads  sources/derived/job_crosswalk.csv   Medianville title -> BLS occupation name (made for the jobs analysis, plan 2.6)
       sim/medianville_sim/v3_tables.json  the Census occupations (ACS 2024 PUMS codes, from v3_tables.py)
       sources/derived/oews_jobs_2025.csv  pay by BLS occupation
Writes sim/medianville_sim/v3_jobs.json     the lines, and {title: Census occupation code}
       sources/derived/job_crosswalk_v3.csv the BLS occupation of each title added here, for tools/job_mix.py

BLS and Census names mostly match word for word. FIX holds the ones that don't, decided by hand.
"""
import csv
import difflib
import json
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
sys.path.insert(0, os.path.join(ROOT, "sim"))
MIN_SHARE = .1          # a job added here needs this many of every 1,000 workers in its sector (about 5 people in Medianville)
MERGE = {"3601": "3602", "9825": "9830", "9800": "9830", "9810": "9830"}        # home health aides with personal care aides; military ranks together
FIX = {
    "Anesthesiologists": "3090", "Epidemiologists": "1650", "Instructional coordinators": "2555", "Motion picture projectionists": "4420",
    "Obstetricians and gynecologists": "3090", "Psychiatrists": "3090", "Radiologists": "3090", "Pediatricians, general": "3090", "Emergency medicine physicians": "3090",
    "Shampooers": "4525", "Welders, cutters, solderers, and brazers": "8140",
    "Adult basic education, adult secondary education, and English as a second language instructors": "2360",
    "Farmworkers and laborers, crop, nursery, and greenhouse": "6050", "Farmworkers, farm, ranch, and aquacultural animals": "6050",
    "Agricultural equipment operators": "6050", "Postmasters and mail superintendents": "440", "Tile and stone setters": "6240",
    "Audio and video technicians": "2905", "Broadcast technicians": "2905", "Bicycle repairers": "7640", "Community health workers": "2025",
    "Medical equipment preparers": "3655", "Painters, construction and maintenance": "6410", "Self-enrichment teachers": "2360", "Tire repairers and changers": "7260",
    "Amusement and recreation attendants": "4435", "Athletic trainers": "3550", "Career/technical education teachers, postsecondary": "2205",
    "Data scientists": "1240", "Health education specialists": "2025", "Lifeguards, ski patrol, and other recreational protective service workers": "3960",
    "Parking enforcement workers": "3840", "Paving, surfacing, and tamping equipment operators": "6305", "Social science research assistants": "1970",
    "Environmental science and protection technicians, including health": "1935", "Medical equipment repairers": "7430",
    "Middle school teachers, except special and career/technical education": "2310", "Elementary school teachers, except special education": "2310",
    "Industrial engineers": "1430", "Farm equipment mechanics and service technicians": "7220", "Labor relations specialists": "630", "Logging equipment operators": "6130",
    "Civil engineering technologists and technicians": "1555", "Buyers and purchasing agents": "530",
    "Molding, coremaking, and casting machine setters, operators, and tenders, metal and plastic": "8100",
}


TITLE_FIX = {
    "janitor": "4220", "school custodian": "4220", "church custodian": "4220", "window cleaner": "4220", "preschool teacher": "2300", "kindergarten teacher": "2300",
    "benefits caseworker": "5250", "rideshare and delivery driver": "9142", "general contractor": "220", "active-duty service member": "9830", "elected official": "10",
    "mental health counselor": "2004", "hand packer": "9640", "grocery deli worker": "4030", "high school teacher": "2320", "machine operator": "7950",
    "quarry equipment operator": "6305", "farm manager": "205",
}
# Titles for the Census occupations no Medianville job covered in some sector: (title, BLS occupation for its pay, usual schooling 0-5, shift).
NEW = {
    "10": ("executive", "Chief executives", 4, "day"), "20": ("operations manager", "General and operations managers", 3, "day"),
    "51": ("marketing manager", "Marketing managers", 4, "day"), "52": ("sales manager", "Sales managers", 3, "day"),
    "101": ("office services manager", "Administrative services managers", 3, "day"), "102": ("facilities manager", "Facilities managers", 2, "day"),
    "110": ("IT manager", "Computer and information systems managers", 4, "day"), "120": ("finance manager", "Financial managers", 4, "day"),
    "136": ("HR manager", "Human resources managers", 4, "day"), "150": ("purchasing manager", "Purchasing managers", 4, "day"),
    "140": ("production manager", "Industrial production managers", 2, "day"), "160": ("distribution manager", "Transportation, storage, and distribution managers", 2, "day"),
    "220": ("construction manager", "Construction managers", 2, "early"), "230": ("dean or program director", "Education administrators, postsecondary", 5, "day"),
    "300": ("engineering manager", "Architectural and engineering managers", 4, "day"), "310": ("food service manager", "Food service managers", 1, "var"),
    "350": ("health services manager", "Medical and health services managers", 4, "day"), "410": ("property manager", "Property, real estate, and community association managers", 2, "day"),
    "420": ("social services manager", "Social and community service managers", 4, "day"), "440": ("department manager", "Managers, all other", 3, "day"),
    "520": ("retail buyer", "Buyers and purchasing agents", 3, "day"), "530": ("purchasing agent", "Buyers and purchasing agents", 3, "day"),
    "540": ("claims adjuster", "Claims adjusters, examiners, and investigators", 3, "day"), "565": ("compliance officer", "Compliance officers", 4, "day"),
    "600": ("project estimator", "Cost estimators", 2, "day"), "630": ("HR specialist", "Human resources specialists", 4, "day"),
    "640": ("benefits specialist", "Compensation, benefits, and job analysis specialists", 4, "day"), "650": ("training specialist", "Training and development specialists", 4, "day"),
    "700": ("logistics coordinator", "Logisticians", 3, "day"), "705": ("project manager", "Project management specialists", 4, "day"),
    "710": ("management analyst", "Management analysts", 4, "day"), "735": ("marketing specialist", "Market research analysts and marketing specialists", 4, "day"),
    "750": ("business operations specialist", "Business operations specialists, all other", 3, "day"), "800": ("accountant", "Accountants and auditors", 4, "day"),
    "845": ("financial analyst", "Financial and investment analysts", 4, "day"), "850": ("financial advisor", "Personal financial advisors", 4, "day"),
    "960": ("financial operations specialist", "Financial specialists, all other", 3, "day"), "1006": ("systems analyst", "Computer systems analysts", 4, "day"),
    "1007": ("information security analyst", "Information security analysts", 4, "day"), "1010": ("computer programmer", "Computer programmers", 4, "day"),
    "1021": ("software developer", "Software developers", 4, "day"), "1022": ("software tester", "Software quality assurance analysts and testers", 4, "day"),
    "1050": ("IT support specialist", "Computer user support specialists", 2, "day"), "1065": ("database administrator", "Database administrators", 4, "day"),
    "1105": ("network administrator", "Network and computer systems administrators", 3, "day"), "1108": ("IT specialist", "Computer occupations, all other", 3, "day"),
    "1220": ("operations research analyst", "Operations research analysts", 4, "day"), "1240": ("data scientist", "Data scientists", 4, "day"),
    "1320": ("aerospace engineer", "Aerospace engineers", 4, "day"), "1350": ("chemical engineer", "Chemical engineers", 4, "day"),
    "1360": ("civil engineer", "Civil engineers", 4, "day"), "1410": ("electrical engineer", "Electrical engineers", 4, "day"), "1430": ("industrial engineer", "Industrial engineers", 4, "day"),
    "1450": ("materials engineer", "Materials engineers", 4, "day"), "1460": ("mechanical engineer", "Mechanical engineers", 4, "day"), "1530": ("engineer", "Engineers, all other", 4, "day"),
    "1555": ("engineering technician", "Engineering technologists and technicians, except drafters, all other", 2, "day"),
    "1560": ("surveying technician", "Surveying and mapping technicians", 1, "early"), "1650": ("medical researcher", "Medical scientists, except epidemiologists", 5, "day"),
    "1760": ("research scientist", "Physical scientists, all other", 5, "day"), "1825": ("therapist and psychologist", "Psychologists, all other", 5, "day"),
    "1920": ("lab chemist's technician", "Chemical technicians", 2, "shift3"), "1970": ("research assistant", "Life, physical, and social science technicians, all other", 3, "day"),
    "2002": ("academic advisor", "Educational, guidance, and career counselors and advisors", 5, "day"), "2004": ("mental health counselor", "Substance abuse, behavioral disorder, and mental health counselors", 5, "day"),
    "2006": ("counselor", "Counselors, all other", 4, "day"), "2014": ("family social worker", "Social workers, all other", 4, "day"),
    "2016": ("social services assistant", "Social and human service assistants", 1, "day"), "2050": ("religious education director", "Directors, religious activities and education", 4, "day"),
    "2060": ("church ministry worker", "Religious workers, all other", 2, "day"), "2100": ("staff attorney", "Lawyers", 5, "day"),
    "2205": ("college instructor", "Postsecondary teachers, all other", 5, "day"), "2300": ("preschool teacher", "Preschool teachers, except special education", 2, "day"),
    "2320": ("private high school teacher", "Secondary school teachers, except special and career/technical education", 4, "school"),
    "2330": ("special education teacher", "Special education teachers, kindergarten and elementary school", 4, "school"), "2350": ("tutor", "Tutors", 2, "eve"),
    "2360": ("class instructor", "Self-enrichment teachers", 2, "eve"), "2435": ("librarian", "Librarians and media collections specialists", 5, "day"),
    "2545": ("teaching assistant", "Teaching assistants, except postsecondary", 1, "school"), "2640": ("product designer", "Commercial and industrial designers", 4, "day"),
    "2722": ("coach", "Coaches and scouts", 2, "eve"), "2752": ("musician", "Musicians and singers", 1, "late"), "2825": ("public relations specialist", "Public relations specialists", 4, "day"),
    "3010": ("dentist", "Dentists, general", 5, "day"), "3050": ("hospital pharmacist", "Pharmacists", 5, "day"), "3090": ("public health doctor", "Physicians, all other", 5, "day"),
    "3245": ("behavior therapist", "Therapists, all other", 4, "day"), "3255": ("nurse case manager", "Registered nurses", 3, "day"),
    "3401": ("hospital emergency technician", "Emergency medical technicians", 1, "shift12"), "3402": ("hospital paramedic", "Paramedics", 2, "shift12"),
    "3421": ("hospital pharmacy technician", "Pharmacy technicians", 1, "day"), "3545": ("health technician", "Health technologists and technicians, all other", 2, "shift3"),
    "3550": ("health practitioner", "Healthcare practitioners and technical workers, all other", 4, "day"), "3602": ("personal care aide", "Home health and personal care aides", 0, "var"),
    "3603": ("nursing assistant", "Nursing assistants", 1, "shift3"), "3630": ("massage therapist", "Massage therapists", 1, "var"),
    "3870": ("federal police officer", "Police and sheriff's patrol officers", 2, "shift12"), "3930": ("security guard", "Security guards", 1, "shift3"),
    "3960": ("public safety aide", "Protective service workers, all other", 1, "day"), "4000": ("personal chef", "Chefs and head cooks", 1, "var"), "4020": ("cook", "Cooks, all other", 0, "var"),
    "4030": ("food prep worker", "Food preparation workers", 0, "var"), "4055": ("counter worker", "Fast food and counter workers", 0, "var"), "4110": ("server", "Waiters and waitresses", 0, "var"),
    "4120": ("food server", "Food servers, nonrestaurant", 0, "var"), "4200": ("cleaning supervisor", "First-line supervisors of housekeeping and janitorial workers", 0, "eve"),
    "4210": ("landscaping supervisor", "First-line supervisors of landscaping, lawn service, and groundskeeping workers", 0, "early"),
    "4220": ("janitor", "Janitors and cleaners, except maids and housekeeping cleaners", 0, "eve"), "4230": ("housekeeper", "Maids and housekeeping cleaners", 0, "day"),
    "4251": ("groundskeeper", "Landscaping and groundskeeping workers", 0, "early"), "4350": ("pet sitter", "Animal caretakers", 0, "var"),
    "4400": ("card dealer", "Gambling dealers", 0, "late"), "4521": ("nail technician", "Manicurists and pedicurists", 0, "var"), "4522": ("esthetician", "Skincare specialists", 1, "var"),
    "4600": ("child care worker", "Childcare workers", 1, "day"), "4621": ("fitness trainer", "Exercise trainers and group fitness instructors", 1, "var"),
    "4622": ("recreation worker", "Recreation workers", 1, "var"), "4710": ("sales team supervisor", "First-line supervisors of non-retail sales workers", 2, "day"),
    "4700": ("retail supervisor", "First-line supervisors of retail sales workers", 1, "var"), "4720": ("cashier", "Cashiers", 0, "var"), "4760": ("salesperson", "Retail salespersons", 0, "var"),
    "4810": ("insurance agent", "Insurance sales agents", 2, "day"), "4820": ("financial sales agent", "Securities, commodities, and financial services sales agents", 4, "day"),
    "4840": ("service sales representative", "Sales representatives of services, except advertising, insurance, financial services, and travel", 2, "day"),
    "4850": ("wholesale sales representative", "Sales representatives, wholesale and manufacturing, except technical and scientific products", 2, "day"),
    "4965": ("sales worker", "Sales and related workers, all other", 1, "var"), "5000": ("office supervisor", "First-line supervisors of office and administrative support workers", 2, "day"),
    "5100": ("collections agent", "Bill and account collectors", 1, "day"), "5110": ("billing clerk", "Billing and posting clerks", 1, "day"), "5120": ("bookkeeper", "Bookkeeping, accounting, and auditing clerks", 2, "day"),
    "5140": ("payroll clerk", "Payroll and timekeeping clerks", 1, "day"), "5165": ("financial clerk", "Financial clerks, all other", 1, "day"),
    "5240": ("customer service representative", "Customer service representatives", 1, "day"), "5250": ("eligibility interviewer", "Eligibility interviewers, government programs", 2, "day"),
    "5400": ("receptionist", "Receptionists and information clerks", 1, "day"), "5420": ("records clerk", "Information and record clerks, all other", 1, "day"),
    "5510": ("courier", "Couriers and messengers", 0, "var"), "5522": ("dispatcher", "Dispatchers, except police, fire, and ambulance", 1, "shift3"),
    "5600": ("production planner", "Production, planning, and expediting clerks", 2, "day"), "5610": ("shipping and receiving clerk", "Shipping, receiving, and inventory clerks", 1, "day"),
    "5710": ("executive assistant", "Executive secretaries and executive administrative assistants", 2, "day"),
    "5740": ("administrative assistant", "Secretaries and administrative assistants, except legal, medical, and executive", 1, "day"), "5810": ("data entry clerk", "Data entry keyers", 1, "day"),
    "5860": ("office clerk", "Office clerks, general", 1, "day"), "5940": ("office support worker", "Office and administrative support workers, all other", 1, "day"),
    "6200": ("site foreman", "First-line supervisors of construction trades and extraction workers", 1, "early"), "6230": ("carpenter", "Carpenters", 1, "early"),
    "6260": ("construction laborer", "Construction laborers", 0, "early"), "6305": ("equipment operator", "Operating engineers and other construction equipment operators", 1, "early"),
    "6355": ("electrician", "Electricians", 2, "early"), "6410": ("painter", "Painters, construction and maintenance", 0, "early"), "6442": ("plumber", "Plumbers, pipefitters, and steamfitters", 2, "early"),
    "7000": ("maintenance supervisor", "First-line supervisors of mechanics, installers, and repairers", 1, "day"), "7020": ("telecom equipment technician", "Telecommunications equipment installers and repairers, except line installers", 2, "early"),
    "7140": ("aircraft mechanic", "Aircraft mechanics and service technicians", 2, "shift3"), "7200": ("auto mechanic", "Automotive service technicians and mechanics", 1, "day"),
    "7210": ("diesel mechanic", "Bus and truck mechanics and diesel engine specialists", 1, "day"), "7220": ("heavy equipment mechanic", "Mobile heavy equipment mechanics, except engines", 1, "day"),
    "7260": ("tire technician", "Tire repairers and changers", 0, "day"), "7315": ("HVAC technician", "Heating, air conditioning, and refrigeration mechanics and installers", 2, "early"),
    "7340": ("maintenance worker", "Maintenance and repair workers, general", 1, "day"), "7330": ("maintenance mechanic", "Industrial machinery mechanics", 2, "shift3"),
    "7700": ("production supervisor", "First-line supervisors of production and operating workers", 1, "shift3"), "7750": ("assembler", "Miscellaneous assemblers and fabricators", 0, "shift3"),
    "7800": ("baker", "Bakers", 0, "early"), "7855": ("food processing worker", "Food processing workers, all other", 0, "shift3"), "8140": ("welder", "Welders, cutters, solderers, and brazers", 1, "day"),
    "8225": ("metal and plastic worker", "Metal workers and plastic workers, all other", 0, "shift3"), "8320": ("sewing machine operator", "Sewing machine operators", 0, "shift3"),
    "8640": ("chemical process operator", "Chemical equipment operators and tenders", 1, "shift3"), "8650": ("mixing machine operator", "Mixing and blending machine setters, operators, and tenders", 0, "shift3"),
    "8710": ("cutting machine operator", "Cutting and slicing machine setters, operators, and tenders", 0, "shift3"), "8740": ("quality checker", "Inspectors, testers, sorters, samplers, and weighers", 0, "day"),
    "8810": ("spray painter", "Coating, painting, and spraying machine setters, operators, and tenders", 0, "shift3"), "8990": ("production worker", "Production workers, all other", 0, "shift3"),
    "9005": ("warehouse supervisor", "First-line supervisors of transportation and material moving workers, except aircraft cargo handling supervisors", 1, "day"),
    "9030": ("airline pilot", "Airline pilots, copilots, and flight engineers", 4, "shift12"), "9050": ("flight attendant", "Flight attendants", 1, "shift12"),
    "9130": ("truck driver", "Heavy and tractor-trailer truck drivers", 1, "early"), "9365": ("gas station attendant", "Automotive and watercraft service attendants", 0, "var"),
    "9600": ("forklift operator", "Industrial truck and tractor operators", 0, "day"), "9610": ("vehicle cleaner", "Cleaners of vehicles and equipment", 0, "day"),
    "9620": ("material handler", "Laborers and freight, stock, and material movers, hand", 0, "var"), "9640": ("hand packer", "Packers and packagers, hand", 0, "var"),
    "9645": ("stock clerk", "Stockers and order fillers", 0, "var"), "9830": ("active-duty service member", None, 1, "day"),
}
SKIP = {("trans", "9142"), ("trans", "9121"), ("trans", "9122"), ("trans", "9141"), ("util", "6850")}      # no such workplace in Medianville (taxi company, charter bus line, mine)
# Where the added jobs are done, when it isn't every workplace in the sector.
SCHOOL, CARE, CITY = ("school_district",), ("child_care", "head_start"), ("city", "county")
WHERE = {
    ("health", "2300"): CARE, ("health", "2545"): CARE, ("health", "3010"): ("dental",), ("health", "3050"): ("hospital",), ("health", "3421"): ("hospital",), ("health", "3401"): ("hospital",),
    ("health", "3402"): ("hospital",), ("health", "2004"): ("hospital", "behavioral", "fqhc"), ("health", "2006"): ("behavioral", "hospital", "shelter", "community_action"),
    ("health", "2014"): ("hospital", "community_action", "shelter", "behavioral", "nursing_home", "food_bank"), ("health", "3245"): ("hospital", "behavioral", "pt_clinic"),
    ("health", "1825"): ("behavioral", "hospital"), ("health", "1650"): ("hospital",), ("health", "3550"): ("hospital", "physician"), ("health", "3545"): ("hospital", "physician"),
    ("health", "3602"): ("home_health",), ("health", "420"): ("community_action", "shelter", "food_bank", "child_care", "home_health", "behavioral", "hospital"), ("health", "3930"): ("hospital",),
    ("gov", "2300"): SCHOOL, ("gov", "4600"): SCHOOL, ("gov", "2722"): SCHOOL, ("gov", "2350"): SCHOOL, ("gov", "2360"): SCHOOL + ("community_college",), ("gov", "4030"): SCHOOL, ("gov", "2320"): SCHOOL,
    ("gov", "3602"): ("county", "health_dept", "senior_center"), ("gov", "3603"): ("county", "health_dept"), ("gov", "3090"): ("health_dept", "county"), ("gov", "350"): ("health_dept", "county"),
    ("gov", "2014"): ("benefits_office", "county", "school_district"), ("gov", "3930"): ("courthouse", "community_college", "city", "library"), ("gov", "3960"): CITY, ("gov", "9130"): ("city", "county", "water"),
    ("gov", "6260"): ("city", "county", "water"), ("gov", "9620"): ("city", "county"), ("gov", "10"): CITY, ("gov", "2205"): ("community_college",), ("gov", "1760"): ("community_college", "health_dept"),
    ("gov", "1970"): ("community_college", "health_dept"), ("gov", "4055"): SCHOOL, ("gov", "230"): SCHOOL,
    ("pedu", "2320"): ("private_school",), ("pedu", "2330"): ("private_school",), ("pedu", "2300"): ("private_school",), ("pedu", "4600"): ("private_school",), ("pedu", "230"): ("college_private", "private_school"),
    ("pedu", "1760"): ("college_private",), ("pedu", "2722"): ("private_school", "college_private"), ("pedu", "4220"): ("college_private", "private_school"), ("pedu", "5940"): ("college_private",),
    ("trans", "9030"): ("airport",), ("trans", "9050"): ("airport",), ("trans", "5510"): ("warehouse",),
    ("fed", "3870"): ("federal_office",), ("fed", "9830"): ("armory",), ("fed", "7140"): ("armory",), ("fed", "2100"): ("federal_office",),
    ("retail", "9365"): ("gas",), ("retail", "4020"): ("grocery_full", "supercenter", "gas", "grocery_indep"), ("retail", "4030"): ("grocery_full", "supercenter", "gas"), ("retail", "7260"): ("car_dealer", "auto_parts", "warehouse_club"),
    ("retail", "9600"): ("home_center", "warehouse_club", "supercenter"), ("retail", "1021"): ("supercenter", "department", "home_center"), ("retail", "7200"): ("car_dealer",), ("retail", "7800"): ("grocery_full", "supercenter"),
    ("food", "4720"): ("fastfood", "restaurant", "coffee"), ("food", "4220"): ("hotel", "restaurant", "fastfood"), ("food", "7800"): ("coffee", "restaurant"), ("food", "9130"): ("restaurant", "fastfood"),
    ("arts", "4400"): ("bowling", "country_club"), ("arts", "4720"): ("trampoline", "bowling", "museum", "theater", "youth_sports"), ("other", "8140"): ("repair_shop", "auto_repair"), ("other", "7210"): ("auto_repair",),
    ("other", "2050"): ("church",), ("other", "2060"): ("church",), ("other", "3602"): ("nonprofit",), ("other", "4710"): ("nonprofit", "auto_repair"), ("fin", "3255"): ("insurer_office",),
}
# Jobs from config.OCC that belong in some workplaces of their sector only (they used to land anywhere in it).
TECH = ("prof_firm",)
OCC_WHERE = {
    ("prof", "software developer"): TECH, ("prof", "engineer"): TECH, ("prof", "drafter"): TECH, ("prof", "management consultant"): TECH, ("prof", "marketing specialist"): TECH, ("prof", "graphic designer"): TECH,
    ("prof", "research analyst"): TECH, ("prof", "IT support specialist"): ("prof_firm", "law", "accounting"), ("prof", "accountant"): ("accounting", "accounting", "accounting", "tax_prep", "prof_firm"),
}
PROF_TECH = {"51", "52", "110", "300", "705", "710", "735", "750", "1006", "1007", "1010", "1021", "1022", "1050", "1065", "1105", "1108", "1220", "1240", "1320", "1350", "1360", "1410", "1430", "1450", "1460", "1530", "1555",
             "1560", "1650", "1760", "1920", "1970", "2640", "2825", "4840", "4850", "4965", "8740", "440", "530", "630"}
# The self-employed: which of the kinds of day the simulator knows (day_a, day_d) each added job has.
SELF_DAY = {"220": "general contractor", "6260": "general contractor", "6230": "general contractor", "6410": "general contractor", "6355": "general contractor", "6442": "general contractor", "7315": "general contractor",
            "4220": "house cleaner", "4230": "house cleaner", "4200": "house cleaner", "4210": "landscaper", "4251": "landscaper", "9142": "rideshare and delivery driver", "5510": "rideshare and delivery driver",
            "4521": "hair stylist", "4522": "hair stylist", "4000": "food vendor", "4020": "food vendor", "4110": "food vendor", "4720": "shop owner", "4760": "shop owner", "4700": "shop owner", "9130": "truck owner-operator",
            "10": "independent consultant", "710": "independent consultant", "440": "shop owner", "20": "shop owner", "800": "independent consultant", "1021": "independent consultant", "2640": "freelance designer",
            "1825": "solo practitioner", "2004": "solo practitioner", "4600": "home child care provider", "2360": "music and tutoring teacher", "2350": "music and tutoring teacher", "7200": "shop owner"}
PAID_LIKE = {("self", "10"): "General and operations managers", ("gov", "10"): "Managers, all other"}       # not a big company's chief executive (estimate)
TITLE_AS = {("self", "440"): "small business owner", ("self", "10"): "company owner", ("self", "20"): "small business owner", ("self", "6260"): "self-employed construction worker", ("self", "4220"): "self-employed cleaner",
            ("self", "4720"): "market stall seller", ("self", "4760"): "independent seller", ("self", "5510"): "delivery driver", ("gov", "10"): "elected official", ("gov", "440"): "city program manager", ("health", "2360"): "activities instructor",
            ("retail", "440"): "department manager", ("fed", "440"): "federal program manager", ("self", "4110"): "event server", ("self", "3255"): "private nurse", ("gov", "20"): "public works director", ("gov", "9130"): "city truck driver"}


def words(s):
    return [w.rstrip("s") for w in re.sub(r"[^a-z ]", " ", s.lower()).split() if w not in ("and", "of", "all", "other", "the", "except", "or", "workers")]


def best(name, W):
    a = words(name)
    return max(W, key=lambda o: 2 * len(set(a) & set(W[o])) / (len(set(a)) + len(set(W[o])) + .01) + .3 * difflib.SequenceMatcher(None, " ".join(a), " ".join(W[o])).ratio())


def main():
    from medianville_sim import config as C, jobs as J, population as P
    folder = os.path.join(ROOT, "sim", "medianville_sim")
    T = json.load(open(os.path.join(folder, "v3_tables.json")))["jobs"]
    occ = T["occupations"]
    W = {o: words(v["name"].split("-", 1)[-1]) for o, v in occ.items()}
    code = {}
    for r in csv.DictReader(open(os.path.join(ROOT, "sources", "derived", "job_crosswalk.csv"), encoding="utf-8")):
        code[r["job"]] = TITLE_FIX.get(r["job"]) or FIX.get(r["oews_occupation"]) or best(r["oews_occupation"], W)
    code.update({t: c for t, c in TITLE_FIX.items()})
    known_titles, added = set(code), {"elected official": "Legislators", "active-duty service member": ""}
    known_titles -= set(added)
    pay = {}
    for r in csv.DictReader(open(os.path.join(ROOT, "sources", "derived", "oews_jobs_2025.csv"), encoding="utf-8")):
        h, m = r["median_hourly"], r["mean_annual"]
        pay[r["occupation"]] = round(float(h) * 2080 if h else float(m or 0), -2)
    # how many of every 1,000 workers each occupation has in each sector, scaled so sectors keep the shares in config.SECTORS
    cell = {}
    for o, v in occ.items():
        for c, s in v["sectors"].items():
            k = (c, MERGE.get(o, o))
            cell[k] = cell.get(k, 0) + 1000 * v["share"] * s
    # people call themselves managers more freely than employers do: the three broadest management occupations keep the Census's total in
    # each sector and are split among themselves as employers report them (OEWS: chief executives 5%, general managers 80%, others 15%)
    for c, _, _ in C.SECTORS:
        n = sum(cell.get((c, o), 0) for o in ("10", "20", "440"))
        if c != "self" and n:
            cell[(c, "10")], cell[(c, "20")], cell[(c, "440")] = .05 * n, .80 * n, .15 * n
    secn = {c: 10.0 * s for c, _, s in C.SECTORS}               # per 1,000 workers
    # the titles we already have: config.OCC's, and the more exact ones jobs.py gives at certain workplaces
    have, home = {}, {}
    for c, rows in C.OCC.items():
        tot = sum(r[2] for r in rows)
        for t, wage, w, edu, sched, tip in rows:
            home.setdefault(t, []).append(c)
            if t != "solo practitioner":
                kinds = OCC_WHERE.get((c, t)) or P.OCC_KINDS.get(t) or ()
                have[(c, t, "")] = dict(s=c, t=t, base=t, pay=wage, edu=edu, sched=sched, tip=tip, kinds=list(kinds), match="", occ=code[t], w=secn[c] * w / tot)
    for kinds, match, old, new in J.RULES:
        for t, n in new:
            c = next(k for k in home[old[0]] if ("self" in kinds) == (k == "self"))
            b = have.get((c, old[0], "")) or dict(sched="day", tip=0, w=1.0)
            wage, edu = J._wants(t)
            sched = b["sched"] if edu < 4 or b["sched"] in ("school", "shift12") else "day"
            k = (c, t, "|".join(kinds) + match)
            if k in have or c == "self" and (c, t, "") in have:
                continue
            have[k] = dict(s=c, t=t, base=old[0] if c == "self" else t, pay=wage, edu=edu, sched=sched, tip=b["tip"], kinds=[] if c == "self" else list(kinds), match=match, occ=code[t], w=n / 48.0)
            b["w"] = max(.1 * b["w"], b["w"] - n / 48.0)
    lines = list(have.values())
    known = {(x["s"], x["occ"]) for x in lines}
    missing = []
    for (c, o), n in sorted(cell.items()):
        if (c, o) in known or n < MIN_SHARE or (c, o) in SKIP or c not in secn:
            continue
        if o not in NEW:
            if n >= .3:
                missing.append((round(n, 2), c, occ[o]["name"]))
            continue
        t, bls, edu, sched = NEW[o]
        t = TITLE_AS.get((c, o), t)
        if bls and bls not in pay:
            b = best(bls, {n_: words(n_) for n_ in pay})
            print("  pay for %-32s %-60s <- %s" % (t, bls, b))
            bls = b
        if (c, o) in PAID_LIKE:
            bls = PAID_LIKE[(c, o)]
        old = next((x for x in lines if x["t"] == t), None)
        wage = old["pay"] if old else pay[bls]
        kinds = WHERE.get((c, o)) or (("prof_firm",) if c == "prof" and o in PROF_TECH else ())
        base = SELF_DAY.get(o, "independent consultant" if edu >= 4 else "shop owner") if c == "self" else t
        lines.append(dict(s=c, t=t, base=base, pay=wage, edu=edu, sched="gig" if base.startswith("rideshare") else sched, tip=0, kinds=list(kinds), match="", occ=o, w=n))
        code[t] = o
        if t not in known_titles:
            added.setdefault(t, NEW[o][1] or "")
        known.add((c, o))
    # each occupation's count in a sector, shared among its titles there; then each sector to its size
    by = {}
    for x in lines:
        by.setdefault((x["s"], x["occ"]), []).append(x)
    for k, xs in by.items():
        n = cell.get(k)
        s = sum(x["w"] for x in xs)
        n = n if n is not None else min(s, .25)                  # the survey saw almost nobody: a few people at most
        for x in xs:
            x["w"] = x["w"] / s * n
    # one Census occupation can hold several BLS ones (heavy and light truck drivers): across the city its titles follow their BLS numbers
    us = {r["occupation"]: float(r["employment"] or 0) for r in csv.DictReader(open(os.path.join(ROOT, "sources", "derived", "oews_jobs_2025.csv"), encoding="utf-8"))}
    names = {r["job"]: r["oews_occupation"] for r in csv.DictReader(open(os.path.join(ROOT, "sources", "derived", "job_crosswalk.csv"), encoding="utf-8"))}
    names.update(added)
    for _ in range(25):
        have = {}
        for x in lines:
            if x["s"] != "self":
                k = have.setdefault(x["occ"], {})
                k[names.get(x["t"], "")] = k.get(names.get(x["t"], ""), 0) + x["w"]
        for x in lines:
            k = have.get(x["occ"], {})
            m = names.get(x["t"], "")
            if x["s"] != "self" and len(k) > 1 and all(us.get(y) for y in k):
                x["w"] *= min(3.0, max(.33, us[m] / sum(us[y] for y in k) / (k[m] / sum(k.values()))))
        for k, xs in by.items():
            n = cell.get(k)
            s = sum(x["w"] for x in xs)
            n = n if n is not None else min(s, .25)
            for x in xs:
                x["w"] = x["w"] / s * n
    for c in secn:
        s = sum(x["w"] for x in lines if x["s"] == c)
        for x in lines:
            if x["s"] == c:
                x["w"] = round(x["w"] * secn[c] / s, 5)
        print("%-7s %4d jobs, %.0f%% of its workers in the survey covered" % (c, sum(x["s"] == c for x in lines), 100 * s / max(1e-9, sum(n for k, n in cell.items() if k[0] == c))))
    print("not covered:", sorted(missing, reverse=True)[:20])
    with open(os.path.join(folder, "v3_jobs.json"), "w", encoding="utf-8") as f:
        f.write('{"codes": %s,\n"lines": [\n%s\n]}\n' % (json.dumps(dict(sorted(code.items()))), ",\n".join(json.dumps(x) for x in lines)))
    with open(os.path.join(ROOT, "sources", "derived", "job_crosswalk_v3.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["job", "oews_occupation"])
        w.writerows(sorted((t, b) for t, b in added.items() if b))
    print("%d jobs, %d titles" % (len(lines), len({x["t"] for x in lines})))


if __name__ == "__main__":
    main()
