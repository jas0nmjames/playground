<!-- Paste into the GitHub release form for the tag viewer-v9 (tag the commit where development was promoted to main). It is not read by github_milestones.sh. -->
**Viewer v9: Street by street, season by season: people and their odds in finer detail.** Shipped 2026-12-28. The second release of milestone [M9](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions/story/09-work-trust-and-community). The same A5 valley city as v8, with what the work since [#293](https://github.com/jas0nmjames/playground/pull/293) added: pull requests [#290](https://github.com/jas0nmjames/playground/pull/290) to [#318](https://github.com/jas0nmjames/playground/pull/318), and the release prep, [#319](https://github.com/jas0nmjames/playground/pull/319). v8 is now frozen in [the archive](https://medianville.jasonjames.works/archive/v8-work-trust-and-community/).

## Summary

**In the city**
- Each of the 19 days has its own sun, season and weather, from January snow to July haze. The site opens on September 1, over leafy streets.
- City buses and school buses run, and homes and businesses light up and go dark by the day's records.
- You can walk down a street with one finger, past signs that name each shop and office.
- Neighborhoods from 1965 to 1990 fill in the suburbs, and Full scale draws every distant building.
- In Full scale, the Systems lens opens beside the live city and lights the place an entry is about.
- Grocery records open as an itemized receipt, and card payments show when they were held, charged and posted.
- Changing days no longer crashes an iPhone.

**In the records**
- All 19 days are rebuilt, with new households, jobs and pay drawn from national surveys, and 320 new hand-written records.
- Race and sex now affect jobs and pay, and race affects owning a home, banking and savings, each by the gap a national survey measures.
- Bills follow the seasons, people go back to their usual stores, and trips to work are drawn.
- The data explorer compares any day with an ordinary weekday, and shows all 19 days at once.

**How it was checked**
- Four checks of the city are [on About](https://medianville.jasonjames.works/about/), misses included. One met its mark and three missed theirs.

## Full notes

**In the viewer**
- **Each day looks like its own.** Sunrise, sunset and the sun's height follow the date, and leaves, lawns and fields follow the season, with snow on January 19 and haze on July 22 ([#303](https://github.com/jas0nmjames/playground/pull/303), decision 3.87). Bare trees are modeled, with real limbs ([#310](https://github.com/jas0nmjames/playground/pull/310), decision 3.94).
- **The site opens on September 1,** with a first view in Full scale over the yards and rowhouses south of Downtown, and a welcome card that follows a household from that day. March 3 stays the baseline the project's figures are counted on ([#318](https://github.com/jas0nmjames/playground/pull/318), decision 3.98).
- **Buses.** Six city routes and 293 school bus runs, in both cities. Tap one for its route and the ride records that fit it. Riders are matched by stop and time, not recorded ([#302](https://github.com/jas0nmjames/playground/pull/302), decision 3.89).
- **Lights that follow the records.** A lit window belongs to a household or a business: homes in a power outage are dark for its hours, businesses go dark at closing time and night workers' homes keep other hours ([#306](https://github.com/jas0nmjames/playground/pull/306), decision 3.93).
- **The street at eye level.** Every building that holds an organization carries its name, cars have a real shape, and failure flags stand at the door or bus stop ([#301](https://github.com/jas0nmjames/playground/pull/301), decisions 3.85 and 3.86). One finger walks along the street instead of looking around ([#311](https://github.com/jas0nmjames/playground/pull/311), decision 3.95).
- **The 1965-90 growth era.** Four outer-suburb neighborhoods, two garden-apartment complexes and reshaped inner suburbs, drawn as they look fifty years on, in Full scale and the Miniature ([#300](https://github.com/jas0nmjames/playground/pull/300), [#307](https://github.com/jas0nmjames/playground/pull/307), decision 3.88), with ten sourced entries in the Systems lens ([#309](https://github.com/jas0nmjames/playground/pull/309), decision 4.14).
- **The distance, filled in.** About three distant buildings in four were missing from Full scale; all of them are drawn now, from one file ([#304](https://github.com/jas0nmjames/playground/pull/304), decision 3.83).
- **The Systems lens beside the live city.** In Full scale it opens in a panel, and picking an entry takes the camera to the building, road or area it touches ([#312](https://github.com/jas0nmjames/playground/pull/312), decision 4.15).
- **Receipts and card payments.** A grocery record opens with an itemized receipt. Its total is the record's; the items are an estimate, and the receipt says so ([#299](https://github.com/jas0nmjames/playground/pull/299), [#308](https://github.com/jas0nmjames/playground/pull/308), decision 3.90). A card payment shows when it was held, charged and posted ([#299](https://github.com/jas0nmjames/playground/pull/299), decision 3.91).
- **Playback in times real time:** 1×, 10×, 100× and 1000×, opening at 1×. "Live" is gone ([#313](https://github.com/jas0nmjames/playground/pull/313), decision 3.97).
- **Phones** open one day and one city at a time, which fixed a crash when changing days ([#313](https://github.com/jas0nmjames/playground/pull/313), decision 3.96).
- **Compare days** in the data explorer: a day next to an ordinary weekday, and all 19 days on one subject ([#292](https://github.com/jas0nmjames/playground/pull/292), [#295](https://github.com/jas0nmjames/playground/pull/295), decisions 3.81 and 3.82).

**In the data and the evidence**
- **All 19 published days rebuilt** on simulator v3 ([#298](https://github.com/jas0nmjames/playground/pull/298), [#305](https://github.com/jas0nmjames/playground/pull/305), [#314](https://github.com/jas0nmjames/playground/pull/314), decision 5.23, [how it was built](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions/reference/medianville-final-rebuild.md)). Record ids are renumbered and every household is new, so older links to a record or a household open a different one.
- **People, jobs and pay drawn again from national surveys:** 2.42 people a household, median household income of about $86,000 and about 650 job titles (decision 2.14, [simulator v3](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions/reference/medianville-simulator-v3.md)).
- **Five gaps by race or sex,** each with its own switch: who works in which job, pay, owning a home, having a bank account, and wealth. Each is the size a national survey finds between people alike in the ways it can see. None says why the gap is there (decision 2.15).
- **Seasonal bills, usual places, trip miles from the map and trips to work** by every way of getting there.
- **A sick day is not a failure.** A school absence for illness, an appointment or a family matter no longer counts as one ([#290](https://github.com/jas0nmjames/playground/pull/290), decision 5.21).
- **Four checks of the city** ([#317](https://github.com/jas0nmjames/playground/pull/317), decision 2.16, [results](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions/evidence/evals/README.md)). An AI agent answered 15 of 16 questions from the data and declined the four it couldn't, which passed. Lives being possible met 6 of 9 marks, five of eight national figures came within range where six were needed, and 35 of 440 descriptions contradicted their record. That wording was then corrected, and 6 of 120 new ones still did.

**Around the viewer:** a new image for shared links, release and milestone records ([#294](https://github.com/jas0nmjames/playground/pull/294), [#296](https://github.com/jas0nmjames/playground/pull/296), [#297](https://github.com/jas0nmjames/playground/pull/297), [#315](https://github.com/jas0nmjames/playground/pull/315)), and v8 frozen in the archive.

**Known limits** are listed in the [README](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions). Building detail by era on the Light quality setting was planned and left out. The README's GIFs still show earlier days of the city.
