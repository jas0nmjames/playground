---
status: done, Dec 16 2026 (analysis and screenshots only, no code changed)
---
# Fidelity 3 recheck: Full scale against the era kits lab

How close is Full scale (High) to the era kits lab now that the six district PRs ([#190](https://github.com/jas0nmjames/playground/pull/190) to [#195](https://github.com/jas0nmjames/playground/pull/195)), street lights ([#198](https://github.com/jas0nmjames/playground/pull/198)), the 2 m street camera ([#200](https://github.com/jas0nmjames/playground/pull/200)) and the M8 fixes ([#208](https://github.com/jas0nmjames/playground/pull/208)) are in? Compared item by item with [fidelity-3-scope.md](fidelity-3-scope.md), same cameras and minutes as then.

## How it was taken

`tools/capture_fidelity.cjs <dir> scope` (lab and Full scale, six districts, 1440 px, noon 12:00 and dusk 18:30, low 12° and mid 38° views) and `tools/capture_street.cjs` (Full scale at 2 m, `T=720` and `T=1110`) against the lab's own 1.7 m street view. Sheets in `screenshots/fidelity-3-recheck/`: `sheet-d1.jpg` to `sheet-d6.jpg` (left lab, right Full scale; rows low noon, mid noon, low dusk, mid dusk) and `streets.jpg` (rows D1 to D6; columns lab noon, Full scale noon, lab dusk, Full scale dusk). Software rendering: frame times say nothing about a phone. Judgements are from these frames only; what a frame does not show is marked "not seen".

Caveats: the lab and Full scale do not stand at the same place. The lab is a hand-laid street (Fox Hollow has a cul-de-sac, Dunmore a few lots, Route 9 a crossroads with a gas and grocery); Full scale aims at the plan's densest street of that kind. At street level the lab stands on the sidewalk beside one building, Full scale at the middle of the street looking along it, so facade detail is compared from different distances.

## Across all districts

- **Street light pools at dusk: better.** The lab has no lamp pools; Full scale has warm pools on road and sidewalk in all six districts (#198), and lamp posts, wires and poles in the 2 m view.
- **Windows at dusk: still behind.** Full scale still lights more windows, whiter and brighter, than the lab's fewer, warmer, dimmer ones. Clearest at Downtown and Inner suburbs. Light quality is unchanged on purpose.
- **Walkers at street level: still behind.** The lab's 1.7 m view has people on the sidewalk in D2 and D4 and a crowd on Pelham; Full scale's 2 m views show no walkers. Cars are present in every street view.
- **Condition wear: partly matched.** Not seen as clearly as in the lab at these distances.
- **Street-level camera: new.** The lab's street view had no Full scale counterpart at scope time; Full scale now stands at the same eye height, and reads as a street, but with less close detail (below).

## Scorecards

### Downtown (Pelham kit)
- Matched: brick colour mix (red, dark, buff, painted), bracketed and stepped parapets, upper-floor windows, street trees and lamps on the shop streets, cars along the kerb.
- Better: whole district rather than one block; lit lamp pools; real street grid with parked cars.
- Still behind: **walkers far sparser and cars about half** (paused, decision 1.1c); the big green lawn inside the rowhouse block (the plan's lot ground, a Light layer); roofline still more even than the lab's set-backs, ells and light wells; dusk windows brighter and more numerous; at 2 m the shopfronts, awnings and lettered boards of the lab's Pelham view are not seen in Full scale's frame (the aim looks along the street at mid-distance; a close look from the sidewalk is a follow-up).

### Inner suburbs (Larkin kit)
- Matched: bungalows and foursquares, garages and fences, mailbox and pole lines.
- Better: fuller, more regular street trees; lamp pools; overhead wires.
- Still behind: no walkers at street level; dusk windows brighter; the lab's backyard clutter (pool, sheds, play set) is thinner.

### Outer suburbs (Fox Hollow kit)
- Matched: mixed two-storey and ranch forms, panelled garage doors and drives, shrub beds, porticos, mix of condition.
- Better: lamp pools and street lights along the whole road; larger area of consistent housing.
- Still behind: lab's lots look more planted (denser canopy, curving walks); Full scale's lawns are larger and barer; dusk windows brighter; no walkers.

### Satellite city (Ashford kit)
- Matched: porches, owner colour divergence on duplexes, trees and overhead wires.
- Better: lamp pools; porch lights at dusk.
- Still behind: lab's clotheslines, chain-link and picket fences and veg plots are not seen in these frames; the mill-house rows read plainer; no walkers.

### Rural town (Dunmore kit)
- Matched: mix of I-houses, foursquares and cottages at varied setbacks, picket fences, small garden plots, conifers.
- Better: lamp pools and a few street lamps; mailboxes at the kerb.
- Still behind: lab's gravel drives and out-back sheds and barns are thinner; Full scale still reads as a regular grid at mid height; no walkers.

### Open country (Route 9 kit), the largest remaining gap
- Matched: pole line and wire fence along the road, windbreak conifers, tree lines, yard lights at dusk, farm lanes.
- Better: pole-mounted yard lights and lamp pools at dusk are stronger than the lab's.
- Still behind: the farmsteads in frame are a house and a small outbuilding, with no barns, silos or machine sheds seen; **fields are still flat stripes** where the lab has wheat, stubble, plowed ground and pasture with grass margins; no farm pond; the lab's crossroads hamlet (gas and grocery, chapel) is not in Full scale because the plan names no such places.

## Summary

| District | Overall | Biggest remaining gap |
|---|---|---|
| Downtown | Close, ahead on streetscape | Walkers and cars, lawn inside rowhouse blocks, rooflines |
| Inner suburbs | Matched or ahead | Walkers; backyard clutter |
| Outer suburbs | Matched, ahead at dusk | Planting density; walkers |
| Satellite city | Matched | Fences and clotheslines; walkers |
| Rural town | Matched | Outbuildings and drives; walkers |
| Open country | Behind | Farmstead groups and field variety |

Known and left alone on purpose: Downtown walkers and cars (paused, needs Jason), Light quality (unchanged by design). Walkers at street level apply to every district and come from the same decision (3.37).

## Follow-up: Open country (Dec 23)

Decision [3.69](../story/decisions.md#369-open-country-catches-up-fields-as-on-the-day-paddocks-bales-ponds-and-true-gambrels) closes the two gaps above. The barns, silos and machine sheds were already drawn: the scope camera looks along County Rd 12, the hamlet road, where most homes are rural houses with no outbuildings, so this recheck's frames missed them. A farmstead seen from 55 m over it (`screenshots/open-country/`) shows house, gambrel barn, silo, bins and shed as a group, now with a paddock, round bales and sometimes a pond. Fields now read by crop on Balanced and High, with grass headlands between them. Still not in Full scale: the crossroads hamlet (the plan names none), tractors and pickups (cars wait for M9).

## For the social recordings

Strongest looks: dusk at 40 to 100 m in Outer suburbs and Inner suburbs (street lamp pools plus lit windows); Downtown mid noon along East College Hill Avenue. Avoid: Open country low views, and any 2 m shot that needs people on the sidewalk.
