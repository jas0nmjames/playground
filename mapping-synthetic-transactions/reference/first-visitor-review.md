# First-visitor and humanities review (Dec 23, 2026)

Plan item: "A first-visitor and humanities review, and its cheap fixes" (Before promoting to main). The site was walked at 1440 × 900 and 390 × 844 (phone, touch) from the development branch, as the plan's "Why" audience: design leaders, and readers who care about history and dignity in how people and places are drawn. Panning, zooming, movement, car movement and the lens on the Miniature were left alone (other threads).

Model / effort / fan-out: Claude Opus 5.5, low effort, no subagents.

## Cheap fixes made (this PR)

1. **Public services named after the household itself.** In Activity and a household's day, 47,452 of the baseline's 211,974 records (school days, school meals, bus rides, library visits, food pantry visits) were titled "Household H20715" because a public service runs from its provider to the household. They now name the provider ("Medianville Area Transit", "Medianville Unified School District"). Only 5,690 stay on the household, all of them its own unpaid work at home. This was the first thing a visitor saw in the feed.
2. **"Public cost" read as the public's share.** It is the full cost of the service (dictionary: `imputed_public_cost`), so a $1.50 fare with a $7.77 subsidy showed "Public cost $9.27". Now labelled "Full public cost".
3. **Income tier words.** The household line said "ALICE" with no explanation and "in poverty". Now "ALICE (working, short of basic costs)" and "below the poverty line" (a measure, not who someone is); the explorer's tier filter says "Below the poverty line".
4. **Internal codes shown to visitors.** The systems lens menu and header showed "Larkin Avenue · D2" and "D2 Inner suburbs"; About said "One city, A5" and "drawn from plan-v2". Now district names only and "one city plan".
5. **One name per thing across views.** The explorer said "Downtown and core" (the city says "Downtown"), "Unpaid job" (the city says "Unpaid work") and "Open the animation ↗" (About says "The city"); the welcome said "unpaid labor" beside a legend that says "Unpaid work". All now match the city.
6. **Footer.** "Data" and "Data and method" sat side by side and went to different places; the second (the GitHub repo) is now "Code and data on GitHub".
7. **American spelling in visible text** (About's own "what's next" asks for it): colour, kerb and the map sheet's "Neighbourhoods" heading.
8. **The lens's honesty note** ("Composite circumstances on invented blocks… Loops are hypotheses, not findings") drew at about 8 px on a laptop; it is now about a quarter larger.

## Larger findings, ranked

1. **People appear as household numbers in the city, but as people in the explorer.** The explorer says "57-year-old cook"; the city's record card, feed and household day say "Household H20715 · Married couple · 2 people · $98,373 a year". For the humanities audience this is the biggest gap: the city is where people look, and it shows ids and incomes before anyone's age, work or role in the household. Suggest a "who" line on the record card and household day from the person fields the explorer already reads (age, occupation or role), with the id kept small. Needs the people table in the city's download, so not cheap.
2. **The site opens at 4:30 a.m., in the dark.** A first visitor's first minute is a night city and a feed of overnight autopays (IRS payroll taxes, insurance, Medicare buy-ins). The human jobs (school runs, the bus, the pharmacy) start after 6 a.m. Consider opening the first visit at about 7:30 a.m., or a "Start at morning" choice on the welcome card. A design decision for Jason. (Later, Dec 23: the 4:30 a.m. was the review's own clock, since the site opened on Live. Jason chose 7:30 a.m. for every visit without a time in its link; decision 3.74.)
3. **The welcome card says what, not why.** "It shows the human goal behind each transaction and maps the surrounding societal contexts" is abstract. One concrete sentence from About ("a bill that drafts at 2 a.m. declines a card at 5 p.m.") would carry the idea for design leaders in five seconds. Copy for Jason to approve, so not changed here.
4. **The systems lens diagram is small on a laptop.** The exploded layers fill about half the middle column with empty space below; labels inside are 7 to 8 px. History is the lens's strongest humanities content ("Red-rated in 1938, split by the interstate spur in 1961…"), and it reads as fine print. Let the diagram fill the column height. On a phone the same empty band sits under the diagram.
5. **Terms of art without a gloss.** "Red-rated in 1938" (HOLC maps), "ALICE", "societal context" and the decision numbers in About ("(3.57, 3.58)") assume the reader knows them. A one-line gloss on first use, or a tooltip, would help the history-minded reader who isn't a policy reader.
6. **About is long and builder-facing near the top.** "The city" section opens with camera controls, quality levels, muntins and cache caps before the reader learns what a record is or why it matters. Moving "What's real and what isn't" and "What Medianville can't see yet" (both strong, honest sections) above the feature tour would lead with the humanities case.
7. **"What's next" contradicts itself.** "Medianville is finished for now" sits under "That comes next" about cars. Rewrite when car movement lands.
8. **Record card direction.** A fare shows "From Medianville Area Transit · To Household" beside −$1.50, which reads backwards for money. For public services, "Provided by / For" would read better; left for Jason since it touches every service card.
9. **Desktop header crowding.** In the explorer, "For agents" wraps to a second line at 1440 px; in the city at 1440 px a district chip hides behind the turn buttons at top right.

Screens were taken from local renders (the live site isn't reachable from this environment); development is ahead of the v7 site, so a few items may already differ on the live site.
