---
status: not chosen (decision 3.38); kept for reference
version: drawn against spec-v1.1 and plan-v1
date: 2026-12-07
---
# Medianville ring layout: options

**Not chosen.** [Decision 3.38](../story/decisions.md#338-the-three-ring-layout-drawings-are-a-no-go): none of these three goes ahead. They are kept as a design record.

**Decision 3.20, step 1.** [Decision 3.20](../story/decisions.md#320-a-ring-layout-for-the-city-in-a-later-plan-version) moves the city to a ring layout in a later plan version: Downtown at the center, the Inner suburbs as a ring around it, the Outer suburbs as a partial outer ring along Hollow Parkway. Its plan starts with a spec revision, then plan-v2. This record is input to that spec revision. It sets out three ways to draw the ring, checks each one against [spec-v1.1](medianville-city-plan-spec.md), the systems lens (`systems-lens/blocks.json`) and the spec's counts, sketches the Miniature's 24 × 18 board under each, and recommends one.

It changes no code, no plan data, no spec and no lens text. The sketches are indicative: positions are rounded and nothing here is plan data. Figures come from spec-v1.1 and from `data/plan/v1/` (`manifest.json` for counts, `county.json` for today's geometry). The option geometry was computed from `county.json` by growing bands outward from Downtown's outline, so every area and distance below is measured on the same ground the plan uses.

Coordinates are the spec's world meters (+x east, −z north, origin near Downtown; spec, schema note). The sketches use kilometers. Distances stay compressed as spec-v1.1 decided ("Distances not to scale", C20 and section 10, question 1).

## What every option keeps

- **Downtown (D1) as it is**: the same grid, the Ash River through it with Northside across, Pelham Street, the 1962 renewal blocks, the transit center and Ash River Park at the foot of Pelham (spec sections 2 and 3, D1). The Pelham Street block and its extent don't move.
- **The fixed geography**: the Ash River, Cutler Run, the freight main line, the old rail bed, the interstate, the State Road, Route 9, Ashford Road, County Rd 12, the section roads and the county line at x = −6000 keep their spec-v1.1 control points (spec section 2). So do the airfield's runway, terminal and hangars (x 5500–7500, z 2000–4000).
- **The other towns**: Satellite city (D4), Rural town (D5) and Route 9 Crossroads with its farms (D6) stay where they are, and so do the Mill Street, Main Street and Crossroads blocks.
- **Larkin Avenue at Ninth Street**: Larkin runs where spec-v1.1 puts it, from Cutler Run east to Ninth (z ≈ 1950). Its mapped block (`areas.d2-larkin-block`) falls wholly inside the new Inner suburbs in all three options and touches neither Downtown nor the Outer suburbs, so `systems-lens/block-households.csv` and Larkin's block extent stay valid.
- **The spur's west half**: the I-361 Spur still crosses Larkin at Ninth (922, 1976), dead-ending it, and still ends in Downtown at Exit 4. Only its east half moves (spec section 2 and C11). Its length inside the Inner suburbs stays about what it is in spec-v1.1 (1.9 km), so "about 300 homes cleared" still fits.
- **Hollow Parkway's order of things**: it leaves the interstate south of the spur, with the toll plaza about 1.3 km in from the interchange (spec-v1.1: about 15% along) and Fox Hollow farther out on it.
- **Every count**: households, group quarters, places, representative buildings and pads are spec sections 3 and 7's, unchanged.

One rule is proposed for all three, because a ring puts Fox Hollow within a short drive of the Inner suburbs: **the Outer suburbs reach the rest of the city only by the Parkway** and its interchanges. Their arterials end at the Parkway; no through street crosses the 300 m strip of fields and creek between the two rings. That keeps the toll as the way in, as the lens tells it (see "The lens" below).

## The three options at a glance

| | A · South-bank horseshoe | B · Full ring across the river | C · Full ring, three-quarter outer ring |
|---|---|---|---|
| Inner suburbs | West, south and east of Downtown, south of the river; 1.1 km deep | All round Downtown, both banks; 0.75 km deep | As B |
| Outer suburbs | A crescent from the interstate round the south to the State Road; 2.9 km deep | As A; 3.1 km deep | From the interstate round the south and west, across the river, to the north-west; 2.1 km deep |
| Hollow Parkway | 10.6 km, interstate to the State Road | 10.3 km, interstate to the State Road | 12.5 km, interstate to County Rd 10, across the river |
| Toll plaza | (3140, 4200) | (3120, 3920) | (3090, 3240) |
| Fox Hollow pod center (was (−1600, 6800)) | (−1680, 4480), 2.3 km north | (−1570, 4240), 2.6 km north | (−1330, 3680), 3.1 km north |
| Household-weighted center of D1–D3, from Downtown's center (spec-v1.1: 2.3 km south) | 1.2 km south | 1.0 km south | 0.6 km south |
| City, north to south (spec-v1.1: 9.7 km) | 7.0 km | 7.6 km | 8.5 km |
| Lens texts that read wrong | 1 loosely, 4 if the access rule fails, 1 farther stretched, 1 data field | 1, 4 if the access rule fails, 1 farther stretched, 1 data field | 1, 4 at risk even with the rule, 1 badly stretched, 1 data field |
| Spec bends beyond the shared ones | Fewest: D2's neighborhoods keep their sense | Millrace and Kettle Creek move north of the river | B's, plus the Parkway crosses the river and rail and the Outer suburbs straddle them |

## How to read the sketches

Each option has an SVG with three panels: the city in kilometers, the whole county (44 × 25 km), and the Miniature's 24 × 18 board, each with a north arrow, a scale and one legend. Nothing on the land carries history.

The text wireframes below use one character for 250 m east to west and one line for 500 m north to south, north up:

```
#  Downtown (D1)            :  Inner suburbs (D2)        o  Outer suburbs (D3)
A  airfield (D2 annex)      ~  Ash River                 =  freight main line
c  Cutler Run               I  Interstate                s  I-361 Spur
p  Hollow Parkway           T  toll plaza                *  Larkin Ave at Ninth St
F  Fox Hollow pod           P  Ash River Park            (blank)  Open country (D6)
```

The county strips use one character for 1 km and one line for 2.5 km: `4` Satellite city, `5` Rural town, `X` Route 9 Crossroads, `|` Route 9, `'` the county line (minimap only, never on the land), `I` the interstate, `~` the river.

The boards use one character a tile, columns A–X west to east and rows 1–18 north to south: `1`–`5` the districts, `c` the Route 9 Crossroads hamlet (D6), `a` the airfield annex (D2), `o` the out-of-town tile at (0, 9), `.` farms (D6). Spec-v1.1's board, for comparison:

```
    ABCDEFGHIJKLMNOPQRSTUVWX
  1 ..........11111111444444
  2 ..........11111111444444
  3 ..........11111111444444
  4 ..........11111111444444
  5 ..........11111111444444
  6 ..........11111111444444
  7 ..........11111111444444
  8 55555ccccc22222222......
  9 55555ccccc22222222......
 10 o5555ccccc22222222......
 11 55555ccccc22222222......
 12 55555ccccc22222222......
 13 55555ccccc22222222......
 14 ..........33333333......
 15 ..........33333333......
 16 ..........33333333......
 17 ..........33333333......
 18 ..........33333333......
```

## Spec bends shared by all three

Each option bends these parts of spec-v1.1 (and the same keys in its JSON). The option sections list only what they add.

- **Section 2, I-361 Spur**: new control points east of Ninth. It leaves the interstate at about z 2650 (A) or z 1900 (B, C) instead of z 3600, and enters the Inner suburbs from the south-east (A) or the east (B, C). The crossing at Ninth and the Downtown end are unchanged. C11's description changes with it.
- **Section 2, Hollow Parkway, and JSON `toll_plaza`**: new control points along the outer ring; the plaza moves from (2645, 5687) to the point 1.3 km from the interstate, with `travel_dir` following the road.
- **Section 2, Airfield, and JSON `airfield`**: Airport Road no longer runs "along D2's east edge (i13)" and turns east "at about z 3000". It leaves the Inner suburbs' east side and passes under the interstate north of the spur, at about z 1700 (A) or z 1300 (B, C), then runs south-east to the terminal.
- **Section 3, D2**: Position, grid corners and Form. The 13 × 26 grid of 300 × 84 m blocks becomes a curved band of the same blocks and lots; the generator needs sector grids or a curvilinear grid. Neighborhoods move from i/j ranges to arcs. Larkin Avenue keeps its ground but loses "j4", "i3" and "i10" as references.
- **Section 3, D3**: Position (the box x −5200…5200, z 4000…9600 becomes a crescent), Form ("filled nearest (0, 4000) first" becomes "along the crescent from the interstate"), Neighborhoods (the north and south halves by x range become an inner and an outer band by arc: Sycamore Ridge, Willow Bend, Stonebridge and Lakeshore inside; Prairie Crossing, Fox Hollow and Highland Meadows outside). Fox Hollow's pod moves, and "Hollow Parkway crosses the pod's south edge, with Hollow Commons on its south side" becomes its outer edge and outer side.
- **Section 3, D6, Form**: "None within 8.2 km of (300, 3000) unless x < −6000 or x > 9500" becomes a disc on Downtown, (300, 480), just past the Outer suburbs: about 7 km for A and B, 6 km for C, with the same x exceptions.
- **Section 4**: new positions or grid references for Fox Hollow, Hollow Commons, the toll plaza, Fox Hollow's elementary school, the Kettle and Yoder dairies, Wexford Commons (still in Stonebridge), the Kettle Creek Mobile Home Community, Maple Glen, the Medianville Works site, and the three areas named by D2's grid: within 500 ft of the spur, the Cutler Run floodplain (i2–4, all rows) and the red-rated blocks (i3–9, j2–9). The ground those three areas cover around Larkin is the same.
- **Section 5**: D2's street lists by grid line become radial and ring streets, with "Airport Road on the east edge" and "Cutler Road on the south edge" on the outer edges. D3's arterials, "Roads (north–south) and Parkways (east–west)", become radial Roads and ring Parkways; the JSON's 22 names are reassigned. No new names are needed.
- **Section 6**: none of the 88 attachments changes its target. The grid-named areas above move with the grid.
- **Section 7**: the whole layout (diagram, tile rectangles and features list).
- **Section 8**: rule 6's "D2 … from each grid's north-west corner" needs a ring rule (for example, radial streets numbered outward from Downtown and ring streets clockwise from the river); rule 8's Fox Hollow extent (`areas.d3-fox-hollow-pod`) moves.
- **Section 9**: C11's text; C20's lab measurement for Fox Hollow (3.8 miles from Downtown) becomes about 2.2–2.8 miles drawn. The label and the true miles don't change.

Not bent: section 1; the rows of section 2 for the river, Cutler Run, the freight line, the old rail bed, the interstate, the State Road, Route 9, Ashford Road, County Rd 12, the section roads and the county line; Ash River Park; section 3's D1, D4 and D5 and D6's neighborhoods; section 4's landmarks in D1, D4, D5, D6 and on Larkin Avenue; section 8 rules 1–5 and 7; the JSON's `scale`, `county_line` and `addressing`; the other four mapped blocks' areas.

## Option A · South-bank horseshoe

![Option A: the city, the county and the Miniature's board](../screenshots/ring-options/option-a.svg)

The Inner suburbs wrap Downtown on the west, south and east, and stop at the river: Northside stays Downtown's only ground on the north bank. The Outer suburbs are a crescent from the interstate round the south to the State Road, with Hollow Parkway along it.

```
x km  -6      -4      -2      0       2       4       6
      |   |   |   |   |   |   |   |   |   |   |   |   |   |
                                               I
 -2.0                                          I                Satellite city: 11 km east, on the river
                                              II
 -1.0                           ####        ~~I~~~~~~~~~~~~~~~  ~ Ash River; = freight line beside it
                 ~~~~~c~~~~~~~P~~~~~~~~~~~~~~=I=============    Northside (#) is Downtown north of the river
 +0.0      ~~~~~~~====cc================:      I                P Ash River Park at the foot of Pelham St
      ~~~~~~=====    ::cc:###########:::::     I
 +1.0 ===      oooooo ::c:#####ss####:::::     I
         oooopooooooo ::cc:##:::s*:::::::      I                * Larkin Ave meets Ninth St; s the I-361 Spur
 +2.0     oooopooooooo ::cc::::::sssssssss     I    AAAAAAAA    A Medianville Regional Airport (east of I)
          ooooppooooooo :c::::::   oooooossssssI    AAAAAAAA    Crossroads 9 km and Rural town 17 km west
 +3.0      oooopooooooooocccoooooooooooooooooo I    AAAAAAAA
           oooooppooooooooccoooooooooooooooopppI    AAAAAAAA
 +4.0       ooooopppoooFoocoooooooooooppppTpooII                T toll plaza on Hollow Parkway (p)
              oooooppppppoccoppppppppppoooooo I                 F Fox Hollow pod, on the Parkway
 +5.0           ooooooooppppppooooooooooooooo I
                   ooooooooooooooooooo        I
 +6.0                                         I                 Open country all around (blank)
z km (south is down)
```

```
x km  -24    -17     -9 -6    0          11       20
                     |  '         II
                     |  '         I
                     |  '         I
                     |  '         I         ~~~~~~
                     |  '~~::###:~I~~~~4444~
       ~~~~5555~~~~~~X~~~ooo::::: I
            555      |  'oooooooooI
                     |  '  ooooo  I
                     |  '         I
                     |  '         II
```

**What it adds to the shared spec bends.** Section 3, D2, Position: "south of Downtown, between Cutler Run (west) and the interstate (east)" becomes "west, south and east of Downtown, south of the river". The neighborhoods keep their sense: Millrace is the west arm, west of Cutler Run; Garfield Park is around Larkin and up the creek's east bank to the river; Kettle Creek (with its mobile home community) and Southgate are the outer half of the south arc; Eastgate and Airport Road are the east arm, which lies east of the spur as C11 says. The Outer suburbs cross the State Road at their west end, as Sycamore Ridge.

**The lens.** See "The lens" below for the full check. Under A:

- `larkin/H3` reads loosely. "The stamping plant at the north end of the district" is true of the south arc only: the horseshoe's arms reach about 2 km farther north, to the river. It can be made right within A by siting the Medianville Works at the east arm's north end, beside the freight line, at the cost of spec section 3's and section 4's "north of Larkin (i6–8, j2–3)".
- `foxhollow` summary, `foxhollow/P1`, `foxhollow/EC1` and the `foxhollow/F1` example read right only with the access rule above.
- `foxhollow/E1` ("no bus within 3 miles") is stretched further: the Route 6 stop at Larkin is drawn about 2.0 km (1.2 miles) from Fox Hollow, against 4.3 km in spec-v1.1.
- `foxhollow.plan` (`centre` and `extent` in `blocks.json`) goes stale: the pod moves 2.3 km.

**Capacity.** The Inner suburbs get 8.96 km², 8.29 km² clear of the river, rail, spur and creek, against the 7.52 km² that hold D2's counts in plan-v1 (10% spare). The Outer suburbs get 27.5 km² (26.9 km² clear), about 38 pods at 90% packing in the curve, against the 37 plan-v1 uses. D1, D4, D5 and D6 are unchanged. See "Capacity, side by side".

**The Miniature.** The city block takes 12 columns. Downtown keeps its 8 × 7 tiles, with Northside on its top row above the river. The Inner suburbs are two 2-tile arms and a 2-row south arc; the airfield annex is 2 × 2 tiles east of the interstate line. The Outer suburbs are a 4-row band with rounded corners. Satellite city narrows to 5 columns; Rural town and the out-of-town tile don't move.

```
    ABCDEFGHIJKLMNOPQRSTUVWX
  1 .........11111111.......
  2 .......22111111112244444
  3 .......22111111112244444
  4 .......22111111112244444
  5 .......22111111112244444
  6 .......22111111112244444
  7 .......22111111112244444
  8 55555cc222222222222aa...
  9 55555cc222222222222aa...
 10 o5555cc333333333333.....
 11 55555cc333333333333.....
 12 55555cc333333333333.....
 13 55555cc333333333333.....
 14 ........3333333333......
 15 ........................
 16 ........................
 17 ........................
 18 ........................
```

Tile rectangles (x, y, w, h): D1 (9, 0, 8, 7); D2 (7, 1, 2, 6), (17, 1, 2, 6) and (7, 7, 12, 2), with the airfield annex (19, 7, 2, 2); D3 (7, 9, 12, 4) and (8, 13, 10, 1); D4 (19, 1, 5, 6); D5 (0, 7, 5, 6) with the out-of-town tile (0, 9); the Crossroads (5, 7, 2, 6). Features: the Ash River under D1's top row and along D4's north edge, then down to the middle row in the west; the interstate on the line between the city and the east column; the spur from it across D2's south-east corner into D1 at Ninth; Hollow Parkway from the interstate west through D3 to the State Road; the State Road from D1 through D2's west arm and the Crossroads to D5 and the out-of-town tile; Route 9 down the middle of the Crossroads columns; Cutler Run up D2's west arm; Ashford Road east to D4; Ash River Park at the foot of Pelham on D1's river edge.

## Option B · Full ring across the river

![Option B: the city, the county and the Miniature's board](../screenshots/ring-options/option-b.svg)

The Inner suburbs wrap Downtown on every side, both banks, so the river runs through the middle of the built city. The Outer suburbs are the same southern crescent as in A, a little deeper.

```
x km  -6      -4      -2      0       2       4       6
      |   |   |   |   |   |   |   |   |   |   |   |   |   |
                                               I
 -2.0                                          I                Satellite city: 11 km east, on the river
                           :::::::::::        II                north arc of the Inner suburbs (:)
 -1.0                  ::::::::::##::::     ~~I~~~~~~~~~~~~~~~  ~ Ash River; = freight line beside it
                 ~~~~~c~~~~~~~P~~~~~~~~~~~~~~=I=============    Northside (#) is Downtown north of the river
 +0.0      ~~~~~~~====cc================       I                P Ash River Park at the foot of Pelham St
      ~~~~~~=====      cc:###########:::       I
 +1.0 ===      ooooooo :c:#####ss####:::       I
          ooooppooooooo cc:##:::s*:::ssssssssssI                * Larkin Ave meets Ninth St; s the I-361 Spur
 +2.0     ooooopooooooo :cc::::::ssss ooo      I    AAAAAAAA    A Medianville Regional Airport (east of I)
           ooooppooooooooc   oooooooooooooo    I    AAAAAAAA    Crossroads 9 km and Rural town 17 km west
 +3.0      oooooppooooooocccoooooooooooooooooo I    AAAAAAAA
            oooooppoooooooccooooooooooooopTppppI    AAAAAAAA
 +4.0        oooooopppoFoocoooooopppppppppooooII                T toll plaza on Hollow Parkway (p)
               oooooopppppccppppppooooooooooo I                 F Fox Hollow pod, on the Parkway
 +5.0            ooooooooooooooooooooooooo    I
                     ooooooooooooo            I
 +6.0                                         I                 Open country all around (blank)
z km (south is down)
```

```
x km  -24    -17     -9 -6    0          11       20
                     |  '         II
                     |  '         I
                     |  '         I
                     |  '         I         ~~~~~~
                     |  '~~~:##::~I~~~~4444~
       ~~~~5555~~~~~~X~~~ooo:##:: I
            555      |  'oooooooooI
                     |  '   ooo   I
                     |  '         I
                     |  '         II
```

**What it adds to the shared spec bends.** Section 3, D2, Position becomes "all round Downtown, on both banks of the Ash River". The band is 0.75 km deep, so Cutler Run runs near its outer edge on the west and there is no room for Millrace west of it. Two neighborhoods cross the river: **Millrace** takes the north-west arc (no longer "west of Cutler Run") and **Kettle Creek** the north-east arc, taking the Kettle Creek Mobile Home Community with it (section 4). Garfield Park holds the west arc and Larkin; Southgate moves to the south-west corner; Eastgate is the east arc; Airport Road is the south-east, north of the spur. Section 2's Ash River row gains the north arc beyond Northside. The north arc needs its own street bridges, and the freight line crosses the Inner suburbs twice.

**The lens.** As A, except:

- `larkin/H3` reads wrong rather than loosely: the district's north end is now across the river, and no siting of the Works fixes that without moving it away from Larkin.
- `foxhollow/E1` is stretched a little further: the Route 6 stop is drawn about 1.7 km (1.1 miles) from Fox Hollow.
- `foxhollow.plan` goes stale: the pod moves 2.6 km.

**Capacity.** The Inner suburbs get 9.03 km², 8.34 km² clear (11% spare). The Outer suburbs get 27.5 km² (26.9 km² clear), about 38 pods.

**The Miniature.** As A, with the Inner suburbs' north arc on the top row and a 1-row south arc. Downtown moves down one row; the airfield annex moves down one.

```
    ABCDEFGHIJKLMNOPQRSTUVWX
  1 .......222222222222.....
  2 .......22111111112244444
  3 .......22111111112244444
  4 .......22111111112244444
  5 .......22111111112244444
  6 .......22111111112244444
  7 .......22111111112244444
  8 55555cc221111111122.....
  9 55555cc222222222222aa...
 10 o5555cc333333333333aa...
 11 55555cc333333333333.....
 12 55555cc333333333333.....
 13 55555cc333333333333.....
 14 ........3333333333......
 15 ........................
 16 ........................
 17 ........................
 18 ........................
```

Tile rectangles: D1 (9, 1, 8, 7); D2 (7, 0, 12, 1), (7, 1, 2, 7), (17, 1, 2, 7) and (7, 8, 12, 1), with the airfield annex (19, 8, 2, 2); D3 (7, 9, 12, 4) and (8, 13, 10, 1); D4 (19, 1, 5, 6); D5 (0, 7, 5, 6) with the out-of-town tile (0, 9); the Crossroads (5, 7, 2, 6). Features as in A, except that the Ash River runs under D1's top row and through both D2 arms, with D2's north arc above it.

## Option C · Full ring and a three-quarter outer ring

![Option C: the city, the county and the Miniature's board](../screenshots/ring-options/option-c.svg)

The Inner suburbs are as in B. The Outer suburbs wrap the south, the west and the north-west, crossing the river and the freight line west of Downtown; Hollow Parkway runs the length of them and ends at County Rd 10. Only the east, where the interstate and the airfield are, and the north-east stay farmland.

```
x km  -6      -4      -2      0       2       4       6
      |   |   |   |   |   |   |   |   |   |   |   |   |   |
               oooooooooooo                    I                p Parkway runs on north to County Rd 10
 -2.0         ooppoooooooooo                   I                Satellite city: 11 km east, on the river
             ooopooooooo   :::::::::::        II                north arc of the Inner suburbs (:)
 -1.0       oooppoooo  ::::::::::##::::     ~~I~~~~~~~~~~~~~~~  ~ Ash River; = freight line beside it
            ooopo~~~~~c~~~~~~~P~~~~~~~~~~~~~~=I=============    Northside (#) is Downtown north of the river
 +0.0      ~~~~pp~====cc================       I                P Ash River Park at the foot of Pelham St
      ~~~~~~====pooooo cc:###########:::       I
 +1.0 ===    oooppoooo :c:#####ss####:::       I
              ooopooooo cc:##:::s*:::ssssssssssI                * Larkin Ave meets Ninth St; s the I-361 Spur
 +2.0         ooopooooo :cc::::::ssss oo       I    AAAAAAAA    A Medianville Regional Airport (east of I)
               ooppooooooc   oooooooooooooo    I    AAAAAAAA    Crossroads 9 km and Rural town 17 km west
 +3.0           oopppoooocccooooooooooooppTppppI    AAAAAAAA    T toll plaza on Hollow Parkway (p)
                 oooppppFoccoooppppppppppoooo  I    AAAAAAAA    F Fox Hollow pod, on the Parkway
 +4.0             ooooopppcpppppoooooooooo    II
                     oooooccoooooo            I
 +5.0                                         I
                                              I
 +6.0                                         I                 Open country all around (blank)
z km (south is down)
```

```
x km  -24    -17     -9 -6    0          11       20
                     |  '         II
                     |  '         I
                     |  '         I
                     |  ' ooo     I         ~~~~~~
                     |  'ooo:##::~I~~~~4444~
       ~~~~5555~~~~~~X~~~~oo:##:: I
            555      |  ' ooooooooI
                     |  '         I
                     |  '         I
                     |  '         II
```

**What it adds to the shared spec bends.** Everything in B, plus: section 2's Hollow Parkway crosses the Ash River and the freight main line west of Downtown on new bridges, crosses the State Road, and ends at County Rd 10 (z = −1609, named by section 5's rule). The Outer suburbs straddle the State Road, the freight line and the river; Sycamore Ridge and Prairie Crossing lie north-west, across the river. The two interchanges on the interstate are 1.6 km apart (the Parkway's at about z 3460, the spur's at z 1900). The Outer suburbs' west edge comes to x ≈ −4360, still east of the county line.

**The lens.** As B, except:

- The access rule is harder to hold: Fox Hollow is 0.75 km from the Inner suburbs and its pod is the ring's narrowest point, so the toll-road texts (`foxhollow` summary, `P1`, `EC1`, the `F1` example) are at risk even with the rule.
- `foxhollow/E1` is stretched furthest: the Route 6 stop is drawn about 1.1 km (0.7 miles) from Fox Hollow.
- `foxhollow.plan` goes stale: the pod moves 3.1 km.

**Capacity.** The Inner suburbs as B (11% spare). The Outer suburbs get 27.5 km² (26.3 km² clear: the river, rail and State Road take more of it), about 37 pods: no spare at all, and only 2.1 km (under three pods) deep.

**The Miniature.** The Outer suburbs need a 2-column west wing beside the Inner suburbs, so Rural town narrows to 4 columns and Satellite city to 4.

```
    ABCDEFGHIJKLMNOPQRSTUVWX
  1 ......33222222222222....
  2 ......332211111111224444
  3 ......332211111111224444
  4 ......332211111111224444
  5 ......332211111111224444
  6 ......332211111111224444
  7 ......332211111111224444
  8 5555cc332211111111224444
  9 5555cc33222222222222aa..
 10 o555cc33333333333333aa..
 11 5555cc33333333333333....
 12 5555cc33333333333333....
 13 5555cc..................
 14 ........................
 15 ........................
 16 ........................
 17 ........................
 18 ........................
```

Tile rectangles: D1 (10, 1, 8, 7); D2 (8, 0, 12, 1), (8, 1, 2, 7), (18, 1, 2, 7) and (8, 8, 12, 1), with the airfield annex (20, 8, 2, 2); D3 (6, 0, 2, 9) and (6, 9, 14, 3); D4 (20, 1, 4, 7); D5 (0, 7, 4, 6) with the out-of-town tile (0, 9); the Crossroads (4, 7, 2, 6). Features as in B, with the interstate on the line before column U, Route 9 down the middle of the Crossroads columns, and Hollow Parkway running up D3's west wing across the river.

## The lens

Every `blocks.json` text that names a place, a direction or a distance was checked against each option: titles, the short lines, bodies, the pattern examples, the plates' labels and each block's `plan` field. These read wrong, or are at risk:

| Lens item | Text | A | B | C |
|---|---|---|---|---|
| `larkin/H3`, body | "The stamping plant at the north end of the district closed in 1983." (spec section 4 quotes it for the Medianville Works site) | Loose: true of the south arc; can be made right by siting the Works at the east arm's north end | Wrong: the north end is across the river | Wrong, as B |
| `foxhollow` summary | "… reached by a private toll road …" | Right with the access rule | Right with the rule | At risk even with the rule |
| `foxhollow/P1`, title and body | "The Parkway: a private toll road"; "At the toll plaza cameras read plates and mail a bill …" | Right with the rule | Right with the rule | At risk |
| `foxhollow/EC1`, title, lines and body | "Jobs 13 miles away, two cars needed"; "Most jobs are downtown or along the interstate, 13 miles or more by the Parkway." | Right with the rule (the miles are true miles, C20) | Right with the rule | At risk |
| `foxhollow` pattern F1, example | "The camera read the plate on the way to work." | Right with the rule | Right with the rule | At risk |
| `foxhollow/E1`, lines | "Cul-de-sacs with no sidewalks / and no bus within 3 miles" | Stretched: Route 6 drawn 2.0 km away (spec-v1.1: 4.3 km, already under 3 miles drawn) | Stretched: 1.7 km | Badly stretched: 1.1 km |
| `foxhollow.plan` (data, not prose) | `"centre": [-1600.0, 6800.0]` and its `extent` | Stale: pod moves 2.3 km | Stale: 2.6 km | Stale: 3.1 km |

`foxhollow.plan` is written by the plan build, not by hand; 3.20 already lists block extents among plan-v2's outputs. Spec-v1.1 put Hollow Parkway's lens texts on Jason's lens review list once already (C1); `larkin/H3` would join them under any of the three.

Checked and still reading right in all three:

- **Larkin**: the summary ("split by the interstate spur in 1961"); `H2` ("It cleared about 300 homes and split the district. The nearest walkable crossing is now 0.6 miles from the Route 6 stop": the spur still cuts the district between Garfield Park and the east side, on a corridor as long as spec-v1.1's); `E1` (the floodplain by the creek, at Larkin's west end); `E2` and pattern R7 (homes beside the spur); `P3` and pattern R1 ("Walking around the spur to the next stop"); patterns R2 and R10 (Larkin doesn't move, so its distances to Downtown don't change); `S1`; `larkin.plan`, which stays valid.
- **Pelham**: `EC2` (the plasma center in the inner suburbs, "a bus ride from downtown": closer, still a bus ride); `DH1` (the spur still ends Downtown); `P1`, `S1`; `pelham.plan`.
- **Fox Hollow**: `H1` reads better ("families moving out from the inner suburbs"); `DH1` ("Interstate exits brought the city to the farms"); `DE1`; `P3` ("the county sheriff patrols from 13 miles away": Fox Hollow is drawn 10.8–11.4 km from Ashford Mills, against 12.4 km now); pattern F5 ("Half a mile, but no sidewalk on the Parkway frontage"), as long as the school moves with the pod and stays on the Parkway.
- **Ashford Mills, Dunmore, Route 9 Crossroads**: nothing moves. `ashford/P3` (Route 14 on Ashford Road), `dunmore/E1` and `P2` (the drive to Hospital Hill), `crossroads/E1` ("phones only to the east": the city stays east of the county line, as C23 needs, with its west edge at x −5220, −5020 or −4360), `crossroads/E2` and `P1`.
- **The plates** (`today` and each context's `draw`) are diagrams; spec-v1.1 already treats them so (C10), and none needs to change.

## Capacity, side by side

The spec's densities are its district forms (section 3), which the ring keeps, so the area a district needs is the area plan-v1 uses to hold its counts. "Clear" leaves out 70 m either side of the river, 25 m of the rail, and 40 m of the spur and of Cutler Run. A pod is 800 × 800 m (0.64 km²); in a curved band, 90% of the clear area is counted as usable for pods.

| District | Spec counts (section 3) | Lots and slots in plan-v1 (`manifest.json`) | Area that holds them in plan-v1 | A | B | C |
|---|---|---|---|---|---|---|
| D1 Downtown | 13,789 households, 190 in group quarters, 489 places | 9,285 house units + 4,504 apartment units = 13,789; 190 beds; 489 place slots | 5.81 km² grid | Unchanged | Unchanged | Unchanged |
| D2 Inner suburbs | 8,023 households, 220 in group quarters, 360 places | 6,013 house units + 1,904 apartment units + 120 pads = 8,037; 220 beds; 360 place slots | 7.86 km² (7.52 clear), plus the airfield annex | 8.96 km² (8.29 clear): 10% spare | 9.03 km² (8.34 clear): 11% spare | As B |
| D3 Outer suburbs | 8,352 households, 80 in group quarters, 410 places | 7,522 house units + 830 apartment units = 8,352; 80 beds; 410 place slots | 36 full pods and 3 partial ones, about 37 × 0.64 = 23.7 km² | 27.5 km² (26.9 clear): about 38 pods | 27.5 km² (26.9 clear): about 38 pods | 27.5 km² (26.3 clear): about 37 pods, none spare |
| D4 Satellite city | 5,397 households, 1,500 in group quarters, 278 places | 4,330 + 1,076 = 5,406; 1,500 beds; 278 place slots | 5.11 km² grid, plus the mill and campus annexes | Unchanged | Unchanged | Unchanged |
| D5 Rural town | 3,392 households, 60 in group quarters, 142 places | 2,712 + 528 + 160 pads = 3,400; 60 beds; 147 place slots | 4.37 km² grid, plus Prairie View and the elevator | Unchanged | Unchanged | Unchanged |
| D6 Open country | 2,447 households, 49 in group quarters (up to 71), 62 places | 2,163 + 236 + 48 pads = 2,447; 71 beds; 62 place slots | Farmsteads every 420 m on the section roads, outside 8.2 km of (300, 3000) | More farmland: exclusion about 7 km from Downtown | As A | Exclusion about 6 km |

D2 has room in every option. D3 is sized to fit in these sketches, with little to spare (about one pod in A and B, none in C); the spec revision should give the Outer suburbs about 10% more (deepen the band by about 250 m) for the streets a curve wastes. The places follow the land: D2's shops, churches and schools face its avenues, and D3's strip malls, big boxes and garden apartments come with its pods, so the place slots hold wherever the dwelling units do.

## The Miniature, side by side

Each district's buildings on the board are its representative homes, group-quarters buildings and representative places, plus a fixed tile for each section 4 landmark with an organization (spec section 7): D1 92 + 3 + 24 + 5 = 124, D2 53 + 2 + 18 + 6 = 79, D3 56 + 1 + 20 + 3 = 80, D4 36 + 4 + 14 + 8 = 62, D5 23 + 1 + 7 + 5 = 36, D6 16 + 3 + 3 + 7 = 29.

| District (buildings) | spec-v1.1 tiles, buildings per tile | A | B | C |
|---|---|---|---|---|
| D1 (124) | 56, 2.2 | 56, 2.2 | 56, 2.2 | 56, 2.2 |
| D2 (79) | 48, 1.6 | 52 with the airfield, 1.5 | 56, 1.4 | 56, 1.4 |
| D3 (80) | 40, 2.0 | 58, 1.4 | 58, 1.4 | 60, 1.3 |
| D4 (62) | 42, 1.5 | 30, 2.1 | 30, 2.1 | 28, 2.2 |
| D5 (36) | 29 + the out-of-town tile, 1.2 | 29, 1.2 | 29, 1.2 | 23, 1.6 |
| D6 (29): Crossroads, farms | 30, 186 | 12, 194 | 12, 190 | 12, 196 |

No district goes past Downtown's 2.2 buildings a tile, the densest in spec-v1.1. Satellite city's mill cottages carry the biggest change, from 1.5 to about 2.1. The board keeps its size, north up, the out-of-town tile at (0, 9) and every relative position spec section 7 checks: Satellite city east of Downtown and a little north, the Crossroads and then Rural town west, each a little south.

## Recommendation

**Option B, the full ring across the river.**

- **It is what 3.20 decided.** Downtown sits inside its Inner suburbs on every side, and the household-weighted center of the city comes within 1.0 km of Downtown's (2.3 km in spec-v1.1). A is a horseshoe that still leaves Downtown at the city's north edge; the river makes that look like a choice rather than a stack, but it is half of the problem 3.20 names.
- **It moves the least that matters.** The river, the rail, the interstate, the airfield, the other towns and five of the six mapped blocks don't move. Larkin Avenue, its block, its households and the spur's crossing at Ninth stay exactly where they are. Only Fox Hollow's pod moves, and it stays on the Parkway with its school, Hollow Commons and the dairies around it.
- **It fits.** The Inner suburbs have 11% spare; the Outer suburbs hold their pods, with the 10% margin the spec revision should add. The Miniature keeps Downtown's 8 × 7 tiles and Rural town's place, and no district gets denser than Downtown is today.
- **Its lens cost is small and known.** One phrase (`larkin/H3`'s "north end of the district") goes on Jason's lens review list, beside the Parkway texts already there. The toll-road texts hold with one rule the spec can state plainly.
- **C costs more for little gain.** It puts the Parkway across the river and the rail, leaves the Outer suburbs no spare land and under three pods deep, and brings Fox Hollow within 0.75 km of the Inner suburbs, where the toll-road story is hardest to keep.

**Risks of B, and what to do about them.**

- **Two neighborhoods move north of the river.** Millrace and Kettle Creek (with the Kettle Creek Mobile Home Community and its 120 pads) cross to the north bank. No lens text names them, but organizations whose names carry them (spec section 3's naming rule) go with them. Check `addressing.place_families` for Millrace and Kettle Creek before the spec revision fixes their arcs.
- **The access rule has to hold in the plan.** If plan-v2 lets local streets join the Outer suburbs to the Inner suburbs across the gap, four Fox Hollow texts read wrong. State it in spec section 3 (D3, Form) and test it in plan-v2's checks: no street from D3 to D2 except through the Parkway's interchanges.
- **D2 becomes a curved grid.** The generator's D2 grid is one rotated grid today. A band round Downtown needs sector grids that meet cleanly at the corners, or a curvilinear grid. That is plan-v2's largest new piece of work.
- **A denser center for Full scale.** The city shrinks from 9.7 to 7.6 km north to south, so a camera over Downtown has more buildings within draw distance. The byte cap (3.21) still bounds memory, but phone frame rates should be measured again on plan-v2.
- **Distances are more compressed.** Fox Hollow is drawn about 2.6 miles from Downtown against the lens's 13 miles by the Parkway, and Route 6 about a mile away against "no bus within 3 miles". The "Distances not to scale" label (C20) carries more weight; `foxhollow/E1` is worth a line at the lens review.
- **One more interchange on the interstate.** The spur's interchange moves 1.7 km north, to z 1900, and Airport Road's underpass moves with it. They are 0.6 km apart; plan-v2 should keep the underpass clear of the interchange's ramps.

Choose A instead if the river should stay the city's edge and the fewest spec bends matter more than a full ring: every D2 neighborhood keeps its meaning, and `larkin/H3` can be put right. Choose C only if the outer ring itself should read as a ring from above, accepting the river crossing and the thin, full Outer suburbs.

## Working assumptions

- The options keep Downtown exactly as in spec-v1.1 and build the rings outward from its outline, rather than redrawing Downtown round a new center. Downtown's grid, landmarks and mapped block are the most cited in the lens.
- Larkin Avenue is held in place in all three, so its mapped block, pinned households and lens attachments keep working. The rings were sized around it.
- The interstate and the airfield don't move. Moving the interstate east would let the outer ring wrap the east side too, but it would move the airfield, Ashford Road's junction and both interchanges, for little gain in how the city reads.
- The Outer suburbs' inner and outer bands keep spec-v1.1's north-half and south-half neighborhoods, in the same west-to-east order, so each keeps the same neighbors.
- The Inner and Outer suburbs are kept 300 m apart (fields and Cutler Run), which is what makes the access rule possible.
- The board sketches keep spec section 7's 24 × 18 size and give the city block 12 columns (14 in C), taken from the Crossroads and farm columns and from Satellite city.

## Next

Once Jason picks an option, the spec revision writes it into sections 2–9 and the JSON as listed above, with D3's 10% margin and the access rule. Plan-v2 then follows 3.20: new chunks, addresses, representative buildings, block extents and tag sidecars, and the Miniature's 24 × 18 layout. The lens texts in "The lens" go on Jason's lens review list; `blocks.json` is not edited.
