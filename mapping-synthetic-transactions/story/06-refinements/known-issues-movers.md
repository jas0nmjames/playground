# Known issues: car movement (noted Dec 8, not fixed)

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
