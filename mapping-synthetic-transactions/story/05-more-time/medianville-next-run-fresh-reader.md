# Next run hand-written records: fresh reader

Written 2026-12-23 by a separate Claude agent that saw only the cards for the 226 records written for the next run (`sim/detail_parts/part6.txt`; no code, no repository, no web), as U7's reader did. Kept as written. What was done with it: Claude Code, which had seen the code, checked each item against the simulator's own line for the record. Details that come from that line (school names, SNAP balances, net pay, head counts, loan terms, causes of "other" frictions, payment app and restaurant names) read to this reader as invented and are kept, as in U7. Fixed: 55 records (every relationship, pronoun, purpose or cause written in without support, the four mixed-tense or circular statements, the "never" outcomes, three deficit openings that had nothing to do with the event, and the must-fix items not from the simulator's line). Distances are round trips (`engine.trip` doubles the one-way distance), so "round trip" stays. Section 3's record problems are left as the run's known limits.

Source: /tmp/reader/cards.md (226 cards, run6). I checked each card's Statement and Narrative against that card's fields and nothing else. "Unsupported" means the detail is not on the card. It does not mean the detail is wrong.

## 1. Must fix (text contradicts its own fields)

1. **Card 7, R0003209.** The household is "cohab kids, 3 people", which is two adults and one child, but the Statement says "the kids".
   - Statement: When the streaming charge comes around, I want to have the show subscription renew on the prepaid card, so I can give our child something to watch at home.

2. **Card 26, R0016182.** The record is one $241.07 payment to the IRS. The Narrative splits it into $176.43 federal and $64.64 state, and the Statement says state tax is withheld. State tax does not go to the IRS, and neither split figure is on the card. The Statement also says "my janitor's paycheck", which reads as if he employs a janitor.
   - Statement: When my paycheck from Sentinel Guard Services posts, I want to have federal income tax withheld, so I can avoid owing at filing time.
   - Narrative: [detailed] $241.07 in federal income tax came out of a 33-year-old janitor's paycheck.

3. **Card 27, R0016725.** The Money line shows Social Security paid $1,009.16. The Narrative says the deposit was $782.26 "before deductions", and no deduction appears on the card.
   - Narrative: [detailed] A 71-year-old man in a six-person household got his $1,009.16 Social Security retirement deposit.
   - Statement (awkward wording): When my Social Security comes on the third, I want to have it in the account, so I can put my share toward the household of six.

4. **Card 39, R0024338.** This card has the same error as card 26: $143.78 goes to the IRS, but the text splits it into $107.07 federal and $36.71 state.
   - Statement: When my 911 dispatcher paycheck posts, I want to have federal income tax withheld, so I can avoid a surprise at tax time.
   - Narrative: [detailed] $143.78 in federal income tax came out of a 19-year-old 911 dispatcher's paycheck.

5. **Card 48, R0030927.** The gross is $0.00 and the only money is a $348.50 fee, but the Narrative says she "got $6,452.24 in refundable credits". The Statement's "hard winter" is also unsupported.
   - Statement: When my tax refund is processed, I want to have the preparer's fees settled, so I can get the return for my family of four filed.
   - Narrative: [detailed] A 34-year-old nanny raising three children had no federal refund this time, and $348.50 in preparation and transfer fees was charged.

6. **Card 56, R0039522.** The gross refund is $819.36, but the Narrative says the refund "came to $7,074.15".
   - Statement: When our refund arrives, I want to have it deposited, so I can pay the preparer and keep the rest for the family.
   - Narrative: [detailed] A 27-year-old stock clerk's $819.36 federal refund was deposited; $274.76 in preparation and transfer fees came out.

7. **Card 105, R0098256.** He is "not in labor force", but the Statement says "my day off".
   - Statement: When I want lunch out, I want to eat at The Little Heron, so I can have a break from home.

8. **Card 107, R0101233.** The channel is phone and the household has "internet no", but the Narrative blames a website ("the state claims site would not load"). The fields give the friction only as outage and digital_barrier.
   - Narrative: [detailed] A 49-year-old man spent 28 minutes trying to certify for unemployment by phone, but the state's system was down.

9. **Card 153, R0133208.** The Narrative says 6,102 bushels at $4.55, but 6,102 × $4.55 = $27,764.10, not the $27,752.47 gross. Neither the bushel count nor the price is on the card.
   - Narrative: [detailed] Hollis Family Farms sold grain to Dunmore Farmers Cooperative Elevator for $27,752.47; $570.70 in drying and storage charges came out, leaving $27,181.77.

10. **Card 164, R0138973.** The gross is $376.96 ($94.24 paid by him plus $282.72 by Part D), but the Narrative prices the drug at $459.71. "Brand" is also unsupported.
    - Statement: When my prescription is ready, I want to pick it up with my plan, so I can afford the medicine.
    - Narrative: [detailed] A 70-year-old man drove to Dunmore Drug, 20.3 miles, for a $376.96 prescription; his Part D plan paid $282.72 and he paid $94.24.

11. **Card 193, R0166341.** The recipient is "man, 74", but the Statement says "stay even with her". The card also does not show that he is her roommate.
    - Statement: When I owe someone money, I want to send it by app, so I can stay even with him.

12. **Card 210, R0196660.** The card shows $25.68 plus a $6.14 delivery and service fee, which makes $31.82. The Narrative says "fees and tip", but no tip is recorded. The restaurant "Wokabout Express – Kettle Creek" is not on the card.
    - Narrative: [detailed] A 41-year-old hotel housekeeper ordered $25.68 of dinner on Forkly; $6.14 in delivery and service fees brought it to $31.82.

## 2. Should fix (unsupported details, awkward or unclear wording)

Several of these share one cause, so they are grouped where that helps. Each item still gives the card and a correction.

### 2a. Unsupported figures (net pay, totals, counts, percentages, list prices)

- **Card 5, R0002140.** The net pay of $1,478.76 is not on the card.
  - Narrative: [detailed] A 60-year-old bus operator's pay from Medianville Area Transit posted overnight: $2,273.87 gross.
- **Card 25, R0015603.** The figure "$1,926.34 after deductions" is not on the card.
  - Narrative: [detailed] A 34-year-old forklift operator's biweekly pay from Shopvale Fulfillment Center HV2 posted: $2,859.86 gross.
- **Card 11, R0007692.** The card does not show the number of employees ("my three people", "three staff").
  - Statement: When payroll is due for my crew, I want to have the bank's service run it overnight, so I can get everyone paid without doing it by hand.
  - Narrative: [detailed] Haddad Drywall & Paint ran payroll through First Medianville Bank's service; it cost a $49.05 service fee.
- **Card 15, R0010929.** The card shows neither "one staff member" nor a pastor.
  - Statement: When the church's payroll runs, I want to have the bank's service handle it, so I can keep church staff paid on time.
  - Narrative: [detailed] Garfield Park Church of Christ ran payroll through the bank's payroll service, with a $44.35 fee.
- **Card 28, R0016873.** "My one employee" and "one staff member" are not on the card.
  - Statement: When payroll comes due at the hardware store, I want to have it paid through the bank, so I can pay my staff on time.
  - Narrative: [detailed] Quintero Hardware & Supply ran payroll through the bank, with a $44.35 service fee.
- **Card 84, R0078924.** The terms "5.9% for 72 months" are not on the card. The $7,641 down payment is consistent ($8,340 paid minus the $699 fee).
  - Narrative: [detailed] A 19-year-old woman bought a new car from Castellan Auto Group – Tolliver Valley: $7,641 down plus a $699 documentation fee, with $47,403.01 financed through DriveLine Credit.
- **Card 106, R0100411.** "11 head" is not on the card.
  - Narrative: [detailed] A 37-year-old farmer drove 76 miles to Tolliver Sale Barn and sold cattle for $14,073.67; $582.32 in commission, yardage and checkoff came out, for $13,491.35.
- **Card 141, R0126696.** "15 head" and "calves" are not on the card.
  - Statement: When the livestock are ready for market, I want to sell them at the sale barn, so I can pay down the farm mortgage.
  - Narrative: [detailed] A 26-year-old farmer raising a child on her own sold livestock at Tolliver Sale Barn for $29,932.64; after $1,164.61 in commission and charges, the check was $28,768.03.
- **Card 132, R0122049.** The "$165 in court costs" total is not on the card.
  - Narrative: [detailed] A 22-year-old medical billing clerk drove 37.1 miles, waited 49 minutes, and set up a payment plan for court costs: $50 now plus a $30 setup fee.
- **Card 150, R0132339.** Neither the "parking ticket doubled" nor the "$85 owed" is on the card.
  - Statement: When I owe the municipal court, I want to set up a payment plan, so I can pay it off a little at a time.
  - Narrative: [detailed] A 59-year-old hospital housekeeper waited 45 minutes at Municipal Court to set up a payment plan; she paid $25 down in cash plus a $25 setup fee.
- **Card 223, R0211664.** "10% of card sales" is not on the card. The Statement also mixes tenses ("took ... I want").
  - Statement: When the salon has a cash advance to repay, I want to have the provider take its share of each day's sales, so I can pay off the advance.
  - Narrative: [detailed] TillStream Merchant Services took $58.45 from Tolbert Hair Studio's sales toward its merchant cash advance.
- **Card 224, R0211864.** "18%" is not on the card, and the Statement has the same tense mix.
  - Statement: When the shop has an advance on sales to repay, I want to have the provider take its daily cut, so I can clear the advance.
  - Narrative: [detailed] TillStream Merchant Services took $172.24 from Mwangi Automotive's sales toward its merchant cash advance.
- **Card 128, R0119209.** "Three-hour aide visit" and "on Wednesdays" are not on the card (Time is 0 min).
  - Statement: When my aide visit is billed, I want to have it charged to my card, so I can keep getting help at home.
  - Narrative: [detailed] A 68-year-old woman paid $102.00 by card for an aide visit from Hearthside Home Care – Lakeshore.
- **Card 90, R0081821.** "Sent two" applications is not on the card.
  - Narrative: [detailed] A 51-year-old woman spent an hour and a half on job applications online.
- **Card 116, R0112136.** Neither "45 days" nor "told the check is in the next run" is on the card (outcome failed).
  - Statement: When a customer is late paying, I want to follow up online, so I can get paid what we are owed.
  - Narrative: [detailed] Thornbury Fence & Deck followed up online on $1,065.96 a customer owes, but the follow-up did not get it paid.
- **Card 124, R0117213.** Neither "63 days" nor "nobody picked up" is on the card.
  - Statement: When a client is late paying, I want to call about the bill, so I can get paid.
  - Narrative: [detailed] Redcloud Accounting & Tax phoned about $15,990.37 a client owes, but the call did not get it paid.
- **Card 155, R0133691.** Neither "75 days" nor "nobody picked up" is on the card. The outcome is rescheduled.
  - Statement: When a customer is behind on an invoice, I want to call about it, so I can get paid what we are owed.
  - Narrative: [detailed] Ellery Heating & Air phoned about $6,437.50 a customer owes; the follow-up was put off to another day.

### 2b. Unsupported SNAP balances ("the last $X", "$X is left")

The card shows the purchase amount but never the card's remaining balance.

- **Card 66, R0061543.**
  - Narrative: [detailed] An 81-year-old woman drove 28.5 miles to Oxbow Supercenter – Fox Hollow and spent $15.34 in SNAP.
- **Card 75, R0076479.**
  - Narrative: [detailed] A 48-year-old woman took the bus to Oxbow Supercenter – Kettle Creek and paid $14.88 in SNAP.
- **Card 81, R0078564.** The Statement also contradicts itself: it uses "the last" of the balance and also says it will "stretch it to the end of the month".
  - Statement: When we need a little more food, I want to use our SNAP card, so I can stretch our food to the end of the month.
  - Narrative: [detailed] A 63-year-old woman spent $5.94 in SNAP at Tillbrook Foods – Dunmore.
- **Card 100, R0093495.**
  - Statement: When we need groceries, I want to use our SNAP at the tienda, so I can feed the kids until the next load.
  - Narrative: [detailed] A 28-year-old mother drove 19.1 miles to La Cosecha Tienda and spent $21.37 in SNAP.
- **Card 160, R0137999.**
  - Statement: When we need food, I want to use our SNAP, so I can feed the kids until next month.
  - Narrative: [detailed] A 33-year-old mother out of work drove 18 miles and spent $51.18 in SNAP at Pennywell Discount Grocery – Kettle Creek.
- **Card 172, R0146352.** "$116.33 is left" is worked out from the monthly allotment and assumes no other spending.
  - Narrative: [detailed] A 24-year-old student got a ride to Pennywell Discount Grocery – Hospital Hill, where no bus goes, and spent $82.67 in SNAP.
- **Card 189, R0160471.**
  - Narrative: [detailed] A 63-year-old man who lives alone spent $55.57 in SNAP at Marlow's Market – Airport Road.
- **Card 192, R0164702.**
  - Narrative: [detailed] A 65-year-old woman drove 20.5 miles to Oxbow Supercenter – Hospital Hill and spent $9.25 in SNAP.

### 2c. Unsupported places (school, clinic and store names not on the card)

- **Card 61, R0046749.** "Eastgate Middle School (Dunmore Square)" is not on the card.
  - Narrative: [detailed] An 11-year-old had the free breakfast at a Tolliver County school.
- **Card 62, R0050422.** "Northside High School" and "tenth grade" are not on the card.
  - Statement: When it is a school day, I want to take the bus to school, so I can keep up with my classes.
  - Narrative: [detailed] A 15-year-old rode the school bus 1.2 miles for a day at an Ashford Mills City school.
- **Card 63, R0056882.** The school name and "eighth grade" are not on the card.
  - Statement: When it is a school day, I want to be dropped off for class, so I can keep up in school.
  - Narrative: [detailed] A 13-year-old was driven 1.7 miles and spent the school day at a Tolliver County school.
- **Card 69, R0064471.** "Stonebridge Elementary School (Hospital Hill)" is not on the card.
  - Narrative: [detailed] A 7-year-old had the reduced-price breakfast at an Ashford Mills City school, paying 30 cents.
- **Card 71, R0071430.** "Lakeshore Elementary School" and "first grade" are not on the card.
  - Statement: When it is a school day, I want to ride the bus to school, so I can learn with my class.
  - Narrative: [detailed] A 6-year-old rode the school bus 2.6 miles to an Ashford Mills City school.
- **Card 72, R0072297.** "Mill Street Elementary School (Crossroads)" and "kindergarten" are not on the card.
  - Statement: When it is a school day, I want to ride the bus to school, so I can be with my class.
  - Narrative: [detailed] A 5-year-old rode the school bus 9 miles to a Tolliver County school.
- **Card 101, R0094900.** "Eastgate Middle School" is not on the card.
  - Narrative: [detailed] An 11-year-old had the free lunch at a Medianville Unified school.
- **Card 104, R0097660.** "Foundry Elementary School (Southgate)" is not on the card.
  - Narrative: [detailed] A 5-year-old had the free school lunch at a Medianville Unified school.
- **Card 110, R0103008.** "Sycamore High School" is not on the card.
  - Narrative: [detailed] A 17-year-old had the free lunch at a Medianville Unified high school.
- **Card 119, R0114079.** "Ashford High School (Dunmore)" is not on the card.
  - Narrative: [detailed] A 17-year-old had the free school lunch at a Tolliver County school.
- **Card 88, R0080209.** Neither "Sycamore Ridge Orthopedics" nor "orthopedic" is on the card; the card says only that the trip followed a doctor visit.
  - Statement: When my wife has a doctor's appointment, I want to drive her and wait, so I can hear what the doctor says.
  - Narrative: [detailed] A 74-year-old man drove his wife 26 miles to a doctor's appointment and waited 26 minutes.
- **Card 183, R0153221.** The app name "Palmo", "birthday or graduation", and "from a distance" are not on the card.
  - Statement: When I want to give someone a gift, I want to send money by app, so I can show I care.
  - Narrative: [detailed] A 74-year-old man sent $35.00 by app to a 35-year-old woman.

### 2d. Unsupported relationships and child's sex

- **Card 59, R0044600.** "A relative's birthday" and "birthday or graduation gift" are not on the card; it shows only a 33-year-old woman.
  - Statement: When I want to send a small gift, I want to send it by app, so I can show I remembered.
  - Narrative: [detailed] A 32-year-old home health aide sent $33.00 by app to a 33-year-old woman.
- **Card 60, R0045676.** "Sister" is not on the card. "5.9 miles round trip" reads more into the distance field than it says.
  - Statement: When the 13-year-old in our house needs to get to school, I want to drive her to middle school, so I can get her there on time.
  - Narrative: [detailed] An 18-year-old student drove a 13-year-old in her household to Prairie Crossing Middle School (Southgate), 5.9 miles.
- **Card 98, R0088766.** "My mother" is not on the card. "Pills and bills" is an unsupported detail and repeats the wording on card 207.
  - Statement: When an 85-year-old I care for needs help at home, I want to drive over and help, so I can make sure she is safe at home.
  - Narrative: [detailed] A 41-year-old janitor drove 12.5 miles to spend 53 minutes helping an 85-year-old woman he cares for.
- **Card 207, R0191090.** The Statement says "my mother", but the Narrative correctly says "family member". "Pills and bills" is not on the card.
  - Statement: When the family member I care for needs help, I want to help her at home, so I can make sure nothing is missed.
  - Narrative: [detailed] An 18-year-old student spent 41 minutes helping a 51-year-old woman he cares for at home.
- **Card 109, R0102500.** "A friend" and "pay back" are not on the card.
  - Statement: When I owe someone, I want to pay them by app, so I can stay square.
  - Narrative: [detailed] A 47-year-old woman sent $33.09 by app to a 36-year-old woman.
- **Card 125, R0117557.** "A neighbor" and "the pharmacy" are not on the card.
  - Statement: When I need to get somewhere with no bus, I want to find someone to drive me, so I can get there without a car.
  - Narrative: [detailed] A 65-year-old woman with no car spent 24 minutes on the phone lining up a ride; no bus goes there.
- **Card 94, R0085830.** The field is ride_from_family_or_friend, not "my neighbor". "Scratch-offs and a draw ticket" is not on the card.
  - Statement: When family or a friend drives me to the grocery, I want to buy lottery tickets, so I can try my luck this week.
- **Card 143, R0128567.** "Mother" is not on the card; it shows a woman of 23 caring for a boy of 1 in a multigenerational household.
  - Narrative: [detailed] A 23-year-old woman with a vision disability drove 27.6 miles to the County Health Department and waited 45 minutes for a 1-year-old boy's WIC weigh-in and nutrition visit.
- **Card 144, R0129344.** "My son" is not on the card; the child's sex is not shown.
  - Statement: When we need groceries, I want to pay with our SNAP card, so I can feed my child and me.
- **Card 157, R0134504.** "My son" is not on the card.
  - Statement: When our energy assistance is approved, I want to have the money sent to the power company, so I can keep the lights on for my child and me.
- **Card 218, R0206511.** "Rent or utilities" is a hedge.
  - Narrative: [detailed] A 20-year-old pet groomer sent $62.00 by app to a 73-year-old roommate for her share of the household bills.
- **Card 220, R0209700.** The Statement says "tutor" while the Narrative says "hairdresser or tutor"; the card supports neither.
  - Statement: When I owe someone for a service, I want to pay him by app, so I can stay square.
  - Narrative: [detailed] A 30-year-old police officer sent $77.00 by app to a 44-year-old man.
- **Card 146, R0130171.** "Pay her" gives the bookkeeper a sex the card does not show.
  - Statement: When the bookkeeper finishes our taxes, I want to pay by check, so I can have the chapel's books in order.

### 2e. Invented items, occasions, purposes and causes

- **Card 21, R0013345.** "The truck" is not on the card.
  - Statement: When the refund comes in, I want to have the tax credits for the kids arrive with it, so I can catch up on the house and other bills.
- **Card 24, R0014858.** "This winter" is not on the card.
  - Statement: When my federal refund comes through, I want to have it deposited straight to my account, so I can cover what driving did not.
- **Card 43, R0027429.** "On Wednesday" is not on the card.
  - Statement: When my weekly unemployment comes, I want to have it deposited, so I can cover my half of the bills while I look for work.
- **Card 58, R0042515.** "The chip would not read" is not on the card; the friction is "other".
  - Narrative: [detailed] A 44-year-old server's $148.18 debit card purchase at Oxbow Supercenter – Hospital Hill was declined.
- **Card 85, R0079263.** "A dead battery" is not on the card; the friction is "other".
  - Narrative: [detailed] A 30-year-old airport security officer's car would not start.
- **Card 200, R0183414.** "Prepaid card on file had expired" is not on the card; the friction is "other".
  - Narrative: [detailed] A 50-year-old line cook's $10.00 yard sale permit payment on her prepaid card was declined.
- **Card 212, R0197458.** "The bank flagged the charge for review" is not on the card.
  - Narrative: [detailed] A 36-year-old man's $5.34 purchase at PlayOrbit was declined.
- **Card 221, R0210231.** "Flagged by her bank for review" is not on the card, and "something from online" reads awkwardly.
  - Statement: When I need something, I want to order it online before bed, so I can have it this week.
  - Narrative: [detailed] A 38-year-old medical receptionist's $28.50 debit card order from Shelfline.com was declined.
- **Card 68, R0063901.** "Backyard shed" is not on the card.
  - Statement: When we plan a building project, I want to get the permit online, so I can build it the right way.
  - Narrative: [detailed] A 63-year-old deli worker applied online with the Town of Dunmore for a $160.00 building permit, plus a $4.00 convenience fee.
- **Card 73, R0073690.** "Water heater" is not on the card.
  - Statement: When a home project needs a permit, I want to get it online, so I can have it inspected and done right.
  - Narrative: [detailed] A 54-year-old man got a $110.00 building permit from the City of Medianville online, with a $2.75 convenience fee.
- **Card 77, R0077193.** "Extraction" and "pain" are not on the card.
  - Statement: When I need dental work, I want to see the dentist, so I can take care of my teeth.
  - Narrative: [detailed] A 72-year-old veteran walked to Castillo Dental Care; insurance paid $214.07 and he paid $53.52 by credit card.
- **Card 91, R0081866.** "Pest control" and "the next inspection" are not on the card. The job is a route service from a cleaning company.
  - Statement: When the pub is due for its regular service, I want to have it done and billed, so I can keep the place in shape.
  - Narrative: [detailed] Castellano Cleaning Services did its regular route service at Little Thimble Pub and billed $174.07; it has not been paid yet.
- **Card 114, R0109374.** "A flat in the driveway" is not on the card; the record follows a car that would not start. The tense is also mixed.
  - Statement: When my car will not start, I want to have it towed and fixed, so I can get back on the road.
- **Card 115, R0109864.** "Game console" is not on the card.
  - Statement: When I need cash before the next check, I want to pawn something, so I can cover what is due.
  - Narrative: [detailed] A 45-year-old mother drove 29.6 miles to Silver Anvil Pawn – Ashford Mills and took a $50 pawn loan, with an $11.00 monthly charge.
- **Card 161, R0138019.** "Old guitar" is not on the card.
  - Statement: When we need some cash, I want to sell something to the pawn shop, so I can cover a bill this week.
  - Narrative: [detailed] A 62-year-old man sold an item for $50 cash at Silver Anvil Pawn – Ashford Mills.
- **Card 170, R0145676.** "Game console" is not on the card.
  - Statement: When I need cash, I want to sell something to the pawn shop, so I can pay a bill without a bank account.
  - Narrative: [detailed] A 62-year-old landscaper rode the bus to Silver Anvil Pawn – Millrace and sold an item for $75.
- **Card 175, R0147739.** "Laptop" and "until payday" are only partly supported.
  - Statement: When money is tight before payday, I want to pawn something, so I can cover what is due this week.
  - Narrative: [detailed] A 34-year-old quality inspector took a $35 pawn loan at Silver Anvil Pawn – Northside, with a $7.70 monthly charge.
- **Card 174, R0147468.** "My spouse's birthday" is not on the card.
  - Statement: When I want to buy something special, I want to buy a designer bag, so I can treat my family.
- **Card 181, R0151099.** "Our anniversary" is not on the card.
  - Statement: When I want to mark a special occasion, I want to pick out a designer bag, so I can make the day special.
- **Card 92, R0084485.** "Something I want to give" and "mark something special" are vague, and the gift is not on the card.
  - Statement: When I find a piece I want, I want to buy the jewelry on my credit card, so I can have it now.
- **Card 95, R0085963.** "Mowing job today" and "trimmer line" are not on the card; this wording is a template shared with cards 151 and 168.
  - Statement: When I have landscaping work today, I want to buy supplies, so I can get the work done.
  - Narrative: [detailed] A 31-year-old landscaper and single mother spent $91.31 on work supplies at Old Depot Gas & Grocery.
- **Card 151, R0132340.** Same template.
  - Statement: When I have yard jobs lined up, I want to buy supplies, so I can get the work done.
  - Narrative: [detailed] A 62-year-old landscaper paid $38.22 in cash for work supplies at Lantern Fuel & Go – Midtown.
- **Card 168, R0143251.** Same template.
  - Statement: When I have yards to do, I want to buy supplies, so I can work through the afternoon.
  - Narrative: [detailed] A 54-year-old landscaper spent $128.08 on work supplies at Lantern Fuel & Go – Sycamore Ridge.
- **Card 127, R0118742.** "Proof of income" is not on the card; the friction is missing_document.
  - Narrative: [detailed] A 21-year-old father waited 38 minutes at the County Health Department, but a required document was missing, so the WIC appointment was rescheduled.
- **Card 130, R0120055.** "Generic" is not on the card, and "on the way" is unclear.
  - Statement: When my prescription is ready, I want to pick it up, so I can stay on my medicine.
  - Narrative: [detailed] A 59-year-old man picked up a prescription at Wellspring Pharmacy – Ashford Mills; his plan paid $6.63 and he paid $15.00.
- **Card 167, R0143024.** "Generic" is not on the card.
  - Narrative: [detailed] A 73-year-old woman paid an $8.00 copay for a prescription at Wellspring Pharmacy – Southgate; her Part D plan paid $8.98.
- **Card 178, R0150752.** "Generic" is not on the card.
  - Narrative: [detailed] A 76-year-old man picked up a prescription at Wellspring Pharmacy – Fox Hollow with no copay; his Part D plan paid $11.81.
- **Card 134, R0122755.** "Closed for lunch" is not on the card; the friction is hours_mismatch.
  - Narrative: [detailed] A 69-year-old woman drove 14 miles to Dunmore Drug, but the pharmacy counter was closed, so she will have to come back.
- **Card 139, R0125951.** "Counseling" is not on the card; the job is therapy_session.
  - Statement: When my therapy appointment is today, I want to go to the session, so I can keep working on my health.
  - Narrative: [detailed] A 92-year-old woman drove 66.3 miles for a session at Open Sky Therapy Group (Eastgate); Medicare Part B paid $79.46 and about $19.87 will be billed later.
- **Card 190, R0161860.** "Emergency department" is not on the card, and the Statement's wish to be admitted is odd.
  - Statement: When I need hospital care, I want to be admitted, so I can get the care I need.
  - Narrative: [detailed] A 76-year-old veteran was admitted to Medianville Regional Medical Center; Medicare Part A paid $14,354.26 and about $1,790 more will be billed.
- **Card 154, R0133412.** "Open Wednesday" and "canned goods, produce and bread" are not on the card.
  - Statement: When the pantry is open, I want to get food, so I can stretch my Social Security.
  - Narrative: [detailed] A 95-year-old woman who lives alone got a ride to Dunmore Ministerial Pantry and waited an hour for $66.10 worth of food.
- **Card 169, R0145411.** "The website would not work earlier" is not on the card; it shows only that an earlier certification failed.
  - Statement: When my earlier try did not go through, I want to certify by phone, so I can keep my unemployment coming.
- **Card 133, R0122362.** "Nonrefundable" is not on the card.
  - Narrative: [detailed] A 42-year-old mother paid a $35.00 rental application fee to Cornerstone Residential Management online.
- **Card 215, R0203303.** "Nonrefundable" is not on the card.
  - Narrative: [detailed] A 22-year-old program coordinator paid a $75.00 rental application fee to Eastgate Village Apartments online.
- **Card 177, R0150736.** "Drainage" is not on the card.
  - Statement: When the excavation work is done, I want to pay the contractor by check, so I can keep the property in shape for tenants.
- **Card 185, R0156520.** Neither the "pass", the "monthly pass", nor "save the car for the weekend" is on the card. The card shows $0 paid by her.
  - Statement: When I head home from work, I want to ride the bus, so I can get home without driving.
  - Narrative: [detailed] A 51-year-old benefits caseworker rode the bus 1.4 miles home at no charge to her.
- **Card 186, R0156740.** The grocery purpose is not on the card.
  - Statement: When I need to get across town, I want to take the bus, so I can get there without a car.
  - Narrative: [detailed] A 60-year-old man out of work paid $1.50 in cash at the farebox for a 1.4-mile bus ride.
- **Card 194, R0171722.** "Evening prayer" is not on the card.
  - Statement: When I go to the mosque, I want to give what I can, so I can support my community there.
- **Card 208, R0192915.** "Midweek service" is not on the card.
  - Statement: When I go to church, I want to put in an offering, so I can support my church.
- **Card 8, R0003234.** "A small mill" is not on the card.
  - Statement: When the mill's payroll goes out, I want to have the employer's payroll taxes paid the same night, so I can avoid penalties.
- **Card 34, R0020938.** "Sewer" is not on the card, and "so I can never have the water shut off" reads awkwardly.
  - Statement: When the water bill comes due, I want to have it paid from checking, so I can keep the water on.
  - Narrative: [detailed] A 66-year-old order clerk paid $110.62 to Ashford Mills Utilities by autopay.

### 2f. Awkward or unclear wording

- **Card 13, R0008746.** "So I can never think about it" is awkward.
  - Statement: When the electric bill is due, I want to have it paid from checking automatically, so I can stop having to think about it.
- **Card 57, R0041429.** "So I can never have to keep track of it" is awkward.
  - Statement: When the water bill comes due, I want to have it paid automatically, so I can stop keeping track of it.
- **Card 16, R0011042.** Wanting an interest charge to be posted is an odd goal.
  - Statement: When the card statement closes, I want to see the interest charge, so I can know what carrying the balance costs me.
- **Card 54, R0038293.** "Deposited by direct deposit" is redundant, and "put some away from the machine shop pay" is unclear.
  - Statement: When my refund comes back, I want to have it deposited, so I can put some of it away.
- **Card 67, R0063381.** "Tomorrow's job" clashes with "on my way in".
  - Statement: When today's job needs materials, I want to buy them on my way in, so I can start work without a delay.
- **Card 87, R0079772.** "A team or club" is a hedge.
  - Statement: When the high school needs volunteers, I want to help out, so I can give back to the community.
  - Narrative: [detailed] A 65-year-old veteran drove 28.3 miles to volunteer at Northside High School for 139 minutes.
- **Card 97, R0088669.** The tense is mixed ("When we sold ... I want").
  - Statement: When we sell a car, I want to transfer the title in person, so I can have it out of our name.
- **Card 99, R0089122.** The tense is mixed.
  - Statement: When we buy a car, I want to get the title in our name, so I can drive it legally.
- **Card 113, R0108703.** "Keep the chairs working" is unclear.
  - Statement: When the salon is low on supplies, I want to order them on the card, so I can keep serving clients.
- **Card 149, R0131632.** "What the chairs need" is unclear.
  - Statement: When the barbershop needs supplies, I want to order them on the card, so I can keep serving customers.
- **Card 117, R0112226.** The Statement repeats "before class".
  - Statement: When my card fails at lunch, I want to pay with cash instead, so I can eat before class.
- **Card 118, R0113727.** "So I can be able to travel" is circular.
  - Statement: When we hope to travel abroad, I want to apply for a passport at the post office, so I can have it in time.

## 3. Record problems (fields look implausible; not the text's fault)

1. **Card 2, R0000685.** Coverage is "uninsured", but a Medicaid HCBS waiver pays the day. Household income is $0.
2. **Card 4, R0001548.** Household income includes SSI at 0.35, but only SSDI is listed in benefits.
3. **Card 14, R0009398.** A 16-year-old nanny paid by "Customers (general public)" has income tax withheld through payroll.
4. **Card 17, R0011966.** She lives alone, yet she is "caregiver for P095510" with an unpaid_caregiver_in_household note. The MSP buy-in at $21,971 alone is also borderline.
5. **Cards 19, 52, 53, 64, 219.** Property tax escrow shows "paid by the person $0.00" even though it comes out of the person's mortgage payment.
6. **Card 21, R0013345.** EITC plus refundable CTC of $5,230.72 at $84,550 household income is implausible, because the EITC phases out well below that.
7. **Card 51, R0032562.** Credits of $6,331.14 for one child at $98,489 household income are implausible.
8. **Card 25, R0015603.** A $4,414 monthly mortgage on $87,270 income is 61% of gross income.
9. **Cards 27, 73, 207.** "Owner free and clear" sits with monthly housing costs of $4,705, $5,798 and $5,115.
10. **Cards 27, 88, 114.** SSI income appears in households above poverty ($148,982, $87,135, $98,147). Card 114 also has Medicaid at $98,147.
11. **Card 36, R0092471.** A crop farmworker employed by Dunmore Dairy is listed as full time and also as a seasonal farmworker.
12. **Card 45, R0094950.** The household language is Karen and the race is American Indian Alaska Native, which is an unlikely pairing.
13. **Card 48, R0030927.** A federal refund record has gross $0.00 but charges $348.50 in prep and transfer fees.
14. **Cards 61, 72, 119.** Free school meals appear at $141,122 (4 people), $91,907 (6 people) and $123,648 (5 people, above). Card 72's child is also uninsured.
15. **Card 78, R0077570.** A 99-year-old renews a driver's license online.
16. **Card 84, R0078924.** A 19-year-old not in the labor force gets a $47,403 auto loan.
17. **Card 92, R0084485.** Rent of $2,436 a month on $43,878 income.
18. **Cards 95, 151/170, 106.** Landscapers with 0 vehicles buy fuel for work. Card 106's farmer has 0 vehicles but drove 76 miles to sell cattle.
19. **Card 96, R0087023.** An unbanked household uses a debit card at a bank ATM.
20. **Card 196, R0176576.** A roommate household at $502,272 is unbanked.
21. **Card 125, R0117557.** An SSI recipient has Medicare only, not dual coverage.
22. **Card 140, R0126293.** A primary care visit grosses $1,178.93.
23. **Card 157, R0134504.** A LIHEAP pledge is paid, but energy_assistance is not in the person's benefits.
24. **Card 205, R0186494.** An $810.08 marketplace premium at $45,802 income with no subsidy is implausible.
25. **Card 212, R0197458.** SSDI and unemployment are received together, in a $209,318 household that "could not cover $400". Cards 134 ($144,937) and 206 ($148,423) also carry that note.
26. **Employer and occupation mismatches.** Card 26 is a janitor at Sentinel Guard Services. Card 85 is an airport security officer at Federal Building – Medianville. Card 98 is a janitor at Castellano Lawn & Landscape. Card 214 is a security guard at ClearPane Janitorial. Card 82 is airport ground crew at Crosswind Logistics Distribution Center.
27. **Card 91, R0081866.** A cleaning company bills a route service. If the service is meant to be pest control, the counterpart is the wrong kind of business.
28. **Card 139, R0125951.** A 92-year-old drives 66.3 miles for therapy, and the outcome is partial with nothing paid by the person.
29. **Card 194, R0171722.** A household in poverty is unbanked, has an EV, and gets all its income from investments.

## 4. Patterns

1. **Distance is always called "round trip"** (cards 60, 66, 72, 80, 87, 88, 98, 100, 106, 115, 118, 132, 134, 147, 156, 158, 160, 164, 181, 192, 194 and others). The card says only "X mi by car". If the field is one-way, every one of these is wrong. Confirm which it is and use one convention everywhere.
2. **Names made up for places and things not on the card.** Writers fill in school names and grades (cards 61, 62, 63, 69, 71, 72, 101, 104, 110, 119), a clinic (88), an app (183, "Palmo") and a restaurant (210). The school names also conflict with each other. "Eastgate Middle School" appears under Tolliver County (61), under Medianville Unified (101), and as an Outer suburbs school (159).
3. **Figures that are not on the card.** These include net pay (5, 25), federal and state splits (26, 39), sale head counts and bushel prices (106, 141, 153), loan terms (84), totals owed (132, 150), list prices (164), MCA percentages (223, 224), SNAP balances (66, 75, 81, 100, 160, 172, 189, 192) and day counts (116, 124, 155). Some of them do not add up (153, 164, 27).
4. **Explanations for "other" frictions are made up.** Examples are a chip that would not read (58), a dead battery (85), an expired card (200), a bank review (212, 221), proof of income (127) and closed for lunch (134). Either state only the outcome, or add the cause to the record.
5. **"X or Y" hedges show up in finished text.** Examples are "birthday or graduation" (59, 183), "team or club" (87), "rent or utilities" (218) and "hairdresser or tutor" (220). These read like template slots that were never filled.
6. **Repeated templates.** "Fuel and trimmer line" appears on cards 95, 151 and 168. "Pills and bills" is on 98 and 207. "So I can stay on my medicine" is on 130, 147 and 178. "So I can never ..." is on 13, 34 and 57. "So I can stay in good standing" is on 32, 80 and 148. "Mark the day/occasion" is on 92, 181 and 182. "Chairs" for salon supplies is on 113 and 149. "Nobody picked up" is on 124 and 155. "Generic" is on 130, 167 and 178. "Nonrefundable" is on 133 and 215. Pawned or sold items rotate through "game console" (115, 170), "guitar" (161) and "laptop" (175). The payroll-tax and escrow Statements are close copies of each other.
7. **The Statement form breaks in a few places.** Tense is mixed in cards 97, 99, 114, 223 and 224 ("When we sold ..., I want to ..."). Some purpose clauses are circular (118). Others say "want" about something nobody wants, such as an interest charge being posted (16) or being admitted through the ER (190).
8. **Tone.** Charity framing and stereotypes are mostly absent, and the tone is neutral. Two habits are worth fixing:
   - Narratives often open with a deficit that has nothing to do with the event. Examples are "who has a cognitive disability" on a disability deposit (4), "live on $10,000 a year and get SNAP" on a Social Security deposit (45), "lives alone on $14,000 a year" on escrow (52), "without a bank account" (46), "with no income" (83) and "with a cognitive disability" at probation (148). Keep a disability or an income figure only when it explains the event.
   - A few hardship add-ons are not on the card: "after a hard winter" (48), "a small mill cannot absorb" (8) and "this winter" (24).
9. **Relationship words are mostly well grounded.** Mother, father, wife, son and daughter usually match the household or For fields (80, 88, 89, 127, 158, 159, 162). They slip when the household type does not fix the relationship: sister (60), mother (98, 143, 207), son for a child whose sex is not shown (144, 157), friend (109) and neighbor (94, 125).

## Counts

| Section | Items |
|---|---|
| 1. Must fix | 12 |
| 2. Should fix | 103 |
| 3. Record problems | 29 |
| 4. Patterns | 9 |
