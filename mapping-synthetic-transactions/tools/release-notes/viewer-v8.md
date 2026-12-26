<!-- Paste into the GitHub release form for the tag viewer-v8 (tag the commit where development was promoted to main). It is not read by github_milestones.sh. -->
**Viewer v8: Work, trust and community, and a city refined.** Shipped 2026-12-26. Opens milestone [M9](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions/story/09-work-trust-and-community). The same A5 valley city as v7, with what the work since [#233](https://github.com/jas0nmjames/playground/pull/233) added: pull requests [#238](https://github.com/jas0nmjames/playground/pull/238) to [#291](https://github.com/jas0nmjames/playground/pull/291). v7 is now frozen in [the archive](https://medianville.jasonjames.works/archive/v7-city-with-crowd/).

## Summary

**In the city**
- The welcome card follows one household's real day, and the site opens in daylight.
- Cars drive and turn properly, and Full scale shows people's real walks. Downtown at noon goes from about 15 of those walkers in view to about 150.
- Touch and zoom work the same way in the Miniature and Full scale.
- Find searches transactions and people, including what worked and what got in the way.
- You can open a person's or an organization's day in the city, and see how a district compares with the others.
- Open country has more detail, the Systems lens has more room, and the map pins work from the keyboard.

**In the records**
- All 19 days are rebuilt, with 320 hand-written records.
- New crime, fraud and trust records show what came back and what didn't.
- There is more community help, such as savings circles and rides to the doctor.
- There are 558 job titles, up from 221.

**New pages**
- [Externalities](https://medianville.jasonjames.works/externalities/) lists 34 harms and who carries them.
- [Environmental and societal impact](https://medianville.jasonjames.works/impact/) covers the project's own footprint.
- Visitors can send feedback from the header or from any record.

## Full notes

**In the viewer**
- **A first minute that explains itself.** The welcome card shows what a line in the city is and follows one household's real day, from a tuition draft at 2:15 a.m. to a declined card at 4:26 p.m. A visit with no time in its link opens at 7:30 AM, in daylight. Zoomed all the way in on the Miniature, "See this street in Full scale" takes you there, with a way back to the same view ([#259](https://github.com/jas0nmjames/playground/pull/259), decisions 3.74 and 3.75).
- **Cars drive.** Each car follows a line of its own with rounded corners, turns about its wheels, starts and stops at rest at the kerb, slows for corners and keeps a gap behind the car ahead, in both cities; cars grow in and shrink away instead of popping ([#251](https://github.com/jas0nmjames/playground/pull/251), decision 3.70). Downtown drivers park where their walk starts, not at the door ([#258](https://github.com/jas0nmjames/playground/pull/258)).
- **The day's real walks.** Full scale draws the walking trips the simulator now writes: the way home, walks to and from bus stops, and Downtown walks from a parked car, each as its record's person, with its colour diamond and its record a tap away ([#255](https://github.com/jas0nmjames/playground/pull/255)). Downtown at noon goes from about 15 record walkers in view to about 150.
- **One set of movement rules** for the Miniature and Full scale: both zoom toward your fingers or cursor, one finger looks around at street level, and a flick glides on ([#241](https://github.com/jas0nmjames/playground/pull/241), decision 3.72); zooming down slowly, with pauses, lands on the same spot ([#268](https://github.com/jas0nmjames/playground/pull/268)).
- **People and organizations in the city.** "See their day in the city" on a person and "See it in the city" on an organization, and "Who lives here" on a household's day ([#248](https://github.com/jas0nmjames/playground/pull/248), decision 3.71).
- **Find transactions and people, not only places.** Search the whole day by what happened ("missed bus") or by what someone does ("nurse"), and open the record or that person's day. Everyday words such as "burglary" or "wage theft" work too, and Find says when something, such as violent crime, isn't in the records ([#271](https://github.com/jas0nmjames/playground/pull/271), [#288](https://github.com/jas0nmjames/playground/pull/288), decision 3.76).
- **What worked.** Find and the data explorer offer what went right (a second try, someone's help, a scam spotted, money that came back) beside what got in the way ([#277](https://github.com/jas0nmjames/playground/pull/277), decision 3.79).
- **Help from others in a household's day,** in the same list, with a filter ([#276](https://github.com/jas0nmjames/playground/pull/276)).
- **How a district compares.** Each district's details say which reasons for failure are more or less common there than elsewhere, with a link to all six side by side in the data explorer ([#272](https://github.com/jas0nmjames/playground/pull/272), decision 3.77).
- **The map sheet's failure pins open from the keyboard,** and a missed bus is marked with a bus sign at a stop on the main street nearest the home, on the map sheet and in Full scale ([#278](https://github.com/jas0nmjames/playground/pull/278), decision 3.78).
- **Send feedback** from the header or from any record, without leaving the city ([#281](https://github.com/jas0nmjames/playground/pull/281), decision 6.11).
- **Externalities.** A page on how a day's transactions affect people and places that had no say in them: 34 harms, from exhaust to help put off, with who carries each and the records behind them ([#282](https://github.com/jas0nmjames/playground/pull/282), [#286](https://github.com/jas0nmjames/playground/pull/286)).
- **Open country** caught up: fields drawn by crop as they look on the day, paddocks, round bales, ponds and true gambrel roofs ([#242](https://github.com/jas0nmjames/playground/pull/242)).
- **The lens** shows where its block is on the Miniature, and its tiles close up ([#245](https://github.com/jas0nmjames/playground/pull/245)); text on its lighter layer colours is dark for contrast ([#246](https://github.com/jas0nmjames/playground/pull/246)). On laptops its tools ride in a drawer behind a Layers button, so the drawing is larger ([#265](https://github.com/jas0nmjames/playground/pull/265), decision 4.13). Opened as its own page on a phone, it fits the screen ([#289](https://github.com/jas0nmjames/playground/pull/289)).
- **Side panels** close from any depth with a ✕, and Back says where it goes ([#256](https://github.com/jas0nmjames/playground/pull/256)).
- Cheap fixes from a first-visitor review ([#247](https://github.com/jas0nmjames/playground/pull/247)), and plain explanations of the 1938 loan map (HOLC) and ALICE where they appear ([#262](https://github.com/jas0nmjames/playground/pull/262)).

**In the data and the evidence**
- **All 19 published days rebuilt**, twice since v7. On Dec 23: help text that fits its record, money from family after a bill shortfall, sick children covered by a relative or neighbor, and the walking legs beside the records ([#249](https://github.com/jas0nmjames/playground/pull/249), [#253](https://github.com/jas0nmjames/playground/pull/253), decision 5.14). On Dec 24 to 26, once for this release: trust records, more community help, 558 job titles instead of 221, "What worked" tags and 320 hand-written records ([#285](https://github.com/jas0nmjames/playground/pull/285), [#287](https://github.com/jas0nmjames/playground/pull/287), decision 5.19). Record ids are renumbered, so older links to a record can open a different one.
- **When trust breaks, and who repairs it.** Card fraud, scams, theft from homes and cars, and paychecks that come up short, each with what came back and what didn't ([#280](https://github.com/jas0nmjames/playground/pull/280), decisions 5.17 and 3.80). About lists what these records leave out, violent crime included.
- **More community help:** savings circles, mutual aid, named drivers for rides to a doctor, and the appointments missed when nobody could drive ([#276](https://github.com/jas0nmjames/playground/pull/276), decision 5.18).
- **A broader mix of jobs,** matched to the real mix of US jobs, with a dentist in every dental office ([#279](https://github.com/jas0nmjames/playground/pull/279)).
- **Data gaps** F-c, F-d, F-g, F-h, F-m and F-n closed ([#239](https://github.com/jas0nmjames/playground/pull/239), [#261](https://github.com/jas0nmjames/playground/pull/261)); research pass E's follow-ups, with help by household type and BLS task wages ([#254](https://github.com/jas0nmjames/playground/pull/254)).
- **Evidence behind the rebuild:** help by household type, help rates from the time-use survey, task wages and outcomes by group ([#263](https://github.com/jas0nmjames/playground/pull/263)).
- **Checks and research:** the equity audit rerun before and after each rebuild ([#269](https://github.com/jas0nmjames/playground/pull/269)), and the evidence for the crime, fraud and trust work ([#270](https://github.com/jas0nmjames/playground/pull/270)).

**Impacts:** a page of its own, [Environmental and societal impact](https://medianville.jasonjames.works/impact/) ([#250](https://github.com/jas0nmjames/playground/pull/250), [#252](https://github.com/jas0nmjames/playground/pull/252)), with the energy, carbon and water research ([#238](https://github.com/jas0nmjames/playground/pull/238)) and usage per milestone ([#244](https://github.com/jas0nmjames/playground/pull/244)).

**Around the viewer:** the viewer tests passing on development again ([#243](https://github.com/jas0nmjames/playground/pull/243), [#257](https://github.com/jas0nmjames/playground/pull/257), [#260](https://github.com/jas0nmjames/playground/pull/260)), About now leads with what the city is and why it was made ([#267](https://github.com/jas0nmjames/playground/pull/267)), and the release prep itself, freezing v7 in the archive ([#264](https://github.com/jas0nmjames/playground/pull/264)).

**Known limits** are listed in the [README](https://github.com/jas0nmjames/playground/tree/main/mapping-synthetic-transactions). Nothing here is a new city or plan.
