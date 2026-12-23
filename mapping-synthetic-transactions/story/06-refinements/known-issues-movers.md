# Known issues: car movement (noted Dec 8; fixed Dec 23, plan 1.3)

Reported after wave 3v, in both the Miniature and Full scale, on live view:

1. **Cars bunch up and overlap.** Each car is its own trip at a fixed speed with no knowledge of other cars, so two trips on the same street can sit on top of each other. Nothing keeps a gap or separates the directions of travel beyond a half-lane offset.
2. **Cars appear and disappear.** A car exists only for a record with a trip, so it starts at the door and ends at the door. It also drops out when it leaves the camera's radius or the quality level's cap (nearest first), and the Miniature has no ambient traffic to fill gaps (decision 3.37).
3. **Cars don't turn; they jump to the new road.** Full scale routes are straight polylines (`city/route.js`, `Router.at`): the heading changes at the vertex in one frame, and the lane offset is applied to inner legs only, so it flips at each corner. The Miniature moves along tile paths (`tripPath`, `pathPos` in `index.html`). I have not yet reproduced the jump there.

## Rough effort
- Turn rounding in Full scale (fillet the corners, blend the offset): about half a day.
- Spacing (follow-the-leader by speed along shared route legs): about a day, plus tuning.
- Fewer pop-ins (fade or ease at the radius, spawn and end at the kerb): about half a day.
- The Miniature's turning, which needs reproducing first: a few hours to a day.
- Verification is slow (software WebGL, and the movers test takes about 3 minutes).

Roughly 2 to 3 days in all: too big to fold into the wrap-up, so it is left for later. Tests that would need updating: `tests/viewer/movers.test.cjs` (pace, no-repeat) and any that read car positions.

## Fixed (Dec 23, plan 1.3, M9)

1. **Turns.** A car no longer follows the route's polyline. `MVRoute.Drive` (city/route.js) builds the line it drives: each leg's lane offset, with the centre line and the offset both taken as a running mean over a window (6 m in town, wider where the lane is far from the centre, as on the interstate). Corners round over about two windows, a change of lane is a smooth drift, and the metre-long pieces at junctions no longer fold the lane back on itself. The heading comes from the line, so it turns continuously. The no-browser harness (`tests/viewer/car-drive.test.cjs`, 160 trips on the real county, sampled every quarter second): the old polyline turned more than 45° in one step 2,069 times; the driven line turns more than 30° in a quarter second 16 times in 976,000 samples, all at hairpins where a route turns back at a sharp fork.
2. **Speed.** A speed profile over the line: at rest at both ends, 2 m/s² up and down, no more than 3.2 m/s² sideways (2.5 in the first build), so every town corner is taken well under the cruise speed. The trip's time comes from that profile, so trips are a little longer than the old length over 11 m/s.
3. **Pop-ins.** A car starts parked at the kerb on its home's side, pulls out into its lane on the right, and pulls in to the kerb on the place's side; where along the kerb is spread by the record's seed. A car that comes into the live set grows to size over 0.3 s, and one that leaves (it arrives, goes out of range or over the cap) shrinks away where it was. A car already on screen keeps its place against the cap a little longer than a newcomer.
4. **Spacing.** Reproduced first: Pelham at 8 AM, 10 pairs of cars closer than their lengths in one lane among 44 cars. A car that comes up behind another in its lane, going its way, is held back along its own line to keep 2.5 m; the hold lets go at a third of the distance driven and grows no faster than the car's own travel (it brakes rather than jumping back). Only where a car is drawn changes, never its record or time. With it on: 0 pairs among 170 cars over five district-hours.
5. **The Miniature.** Its cars moved tile centre to tile centre and turned in one frame. They now drive the same kind of line in tile units, kerb to kerb, in the time the trip took before. Found on the way: a seek cleared the board but not the trips map, so no car showed until the trips under way had ended.

6. **Turning about the wheels (after Jason's look at the preview, Dec 23).** Jason saw that turns still didn't feel natural and suspected the rotation rather than the speed. He was right: the body pivoted about its middle. A car now has a wheelbase (2.8 m in Full scale, 0.1 tile in the Miniature). Its rear and front axles each run on the line and the body points between them, so the nose leads through a turn and the tail follows inside it. Corners are taken a little quicker too (3.2 m/s² sideways, from 2.5). See decision [3.70](../decisions.md#370-cars-drive-a-line-of-their-own-and-turn-about-their-wheels).

7. **Parking short of the door (with the walks from legs.csv, Dec 23).** A driver whose journey has a walk from a parked car to the place's door now parks where that walk starts, at the moment it starts: the car's line is the route cut back by the walk's length, and its trip ends at the walk's start time instead of the record's. A walk from the home's door to the car before setting off cuts the start the same way. In the browser check, 960 such cars Downtown at 9 AM parked exactly when their walks began, a median 5.8 m from the walk's first step (the kerb beside it; at most 12.5 m on the widest avenue). Before, the car drove on to the door while its driver was already walking.

Not done: walkers keep the old polyline (their corners are on the sidewalk and slow); a hairpin at a sharp fork still swings fast; cars at a junction where many routes merge can queue a long way back.
