# A1: the Miniature on A5, wireframe (posted for Jason, Dec 8)

One character per tile, north up. Columns A–X west to east, rows 1–18 north to south (24 × 18). Cells from spec-v2 section 7 (`miniature.cells`); building counts from `data/plan/v2/rep_buildings.csv` (404 buildings on 165 tiles: 276 homes, 86 places, 27 landmarks, 14 group quarters, 1 out of town). Features are drawn where the spec puts them; lines between rows are features that run along a cell edge.

```
      A B C D E F G H I J K L M N O P Q R S T U V W X
   1  , , , , , , , ┊ , , n n n n n n , ║ , , , , , ,    n  north community (D3): Sycamore Ridge | Willow Bend
   2  , , , , , , , ┊ , , n n n n n n , ║ , , , , , ,    ,  D6 farms (farmsteads)
   3  , , , , , , , ┊ , , n n n n n n , ║ , , , , , ,    ┊  Route 9           ║  interstate
   4  , , , , , , , ┊ , , n n n n n n , ║ , , , , , ,
                          ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Ash River; freight line ═ on its south bank
   5  , , , , , , , ┊ , , D D D D D k k ║ E E A A A A    D  Downtown (D1)   k  Kettle Creek (D2)
     ~~~~~~~~~~~~~~~~~~~~~ (river enters from the west here, steps north at K)
   6  5 5 5 5 x x x ┊ · · D D D D D k k ║ E E A A A A    5  Dunmore (D5)    x  Route 9 Crossroads (D6)
   7  5 5 5 5 x x x ┊ m m D D D D D g g ║ E E A A A A    m  Millrace (D2)   g  Garfield Park (D2, Larkin)
   8  5 5 5 5 x x x ┊ m m D D D D D g g ║ E E A A A A    E  Eastgate and Airport Road (D2)
   9  5 5 5 5 x x x ┊ m m D D D D D g g ═ ═ E A A A A    A  Ashford Mills (D4);  ═ at row 9: the I-361 spur, interstate to Downtown's east edge
  10  O=5=5=5=x=x=x=┊=m=m=D D D D D g g ║ E E A A A A    = State Road, Downtown west to the board's edge;  O out of town (see choice 2)
  11  5 5 5 5 x x x ┊ · · D D D D D · · ║ · · · , , ,
  12  , , , , , , · ┊ · · c s s b · · · ║ L L L L , , ,  s  Southgate (D2)   L  Lakeshore (D3)
  13  , , , , , , · ┊ · · c s s b · · · ║ L L L L , , ,  c  Cutler Run, north to the river west of Downtown
  14  , , , , , , f f f f c t t t t t · ║ L L L L , , ,  b  Brannock Run, north past Larkin's west end, into the river east of Downtown
  15  , , , , , , f f f f c t t t t t ╱ ║ L L L L , , ,  f  Prairie Crossing and Fox Hollow (D3)
  16  , , , , , , f f f f c t t t t ╱ · ║ · · · · , , ,  t  Stonebridge and Highland Meadows (D3)
  17  , , , , , , f f f f╱c t t t t t · ║ · · · · , , ,  ╱  Hollow Parkway (toll), interstate south-west between the two south communities, past Fox Hollow
  18  , , , , , , f f f╱f c t t t t t · ║ · · · · , , ,  ·  fields
```

Approximate in this text: the old rail bed (from the main line in the Route 9 column west to Dunmore, near row 6), Ashford Road (interstate east to Ashford, near row 7), Weller Reservoir (in or beside Lakeshore), Ash River Park (Downtown's river edge at the foot of Pelham Street) and the airfield (in the Eastgate cell). The landmarks stand on their own tiles from `rep_buildings.csv`.

**Districts and kits.** Each district's buildings use its era kit at Miniature scale: rowhouses and towers in Downtown (towers at the centre, the plaza at Courthouse Square), ranches in the inner suburbs' five cells, builder plans in the four outer-suburb communities, mill cottages in Ashford Mills, farm-town houses in Dunmore, farmsteads on the D6 farms and at the Crossroads. A tile holds 1 to 6 buildings (the reps that share it), set out on small lots facing the tile's road. Names: each district's name once, printed on the board at its largest cell, with the community names (Millrace, Garfield Park, Eastgate, Southgate, Lakeshore, Fox Hollow and the rest) smaller on their cells.

**Key line (A5).** "One home stands for about 150 households · one place for about 20 organizations" printed in the collar's south margin, so it is on the board at every width, and again in the Key.

## Open choices (recommendation first)

1. **How the river, rail, roads and creeks reach the board.**
   - **A (recommended):** warp plan-v2's own polylines onto the board through the cells. Each cell maps its buildings' plan extent onto its tile rectangle; between cells the map blends; then each line is smoothed and kept off tiles that hold buildings. Derived from the plan, keeps what crosses what. Risk: a bend where two cells sit far apart in the plan but side by side on the board; I'd check the result against this sketch.
   - **B:** route each feature along the gaps between the cells the spec names (a schematic, like a transit map). Cleaner lines, but the routes come from the spec's sentences, which is close to hard-coding.
2. **The out-of-town tile.** Today it is (0, 9), which it shares with a Dunmore home (M-D5-H14).
   - **A (recommended):** move it off the land onto the collar: a small printed arrow and label at the State Road's west exit, "To other towns · 79 organizations", tappable like a place. The home keeps its tile; no land past the board (3.33 holds; the collar is paper).
   - **B:** give it its own tile: the first tile along the State Road from the west edge that no representative uses, found by rule at load.
3. **The flow ribbons' switch (A4).**
   - **A (recommended):** a "Flows" button in the city's bottom-right controls, beside View settings and Sound, opening Off · Records · Money · Failures (default Records once on). Since Activity has no Money flows panel yet, the popover and the Key say the totals are the day so far from the Activity list's records, and the panel is noted for 3b.
   - **B:** a small segmented control printed at the board's top-left corner, always visible.
4. **The collar's index labels.** The board is now 24 × 18, so A–T / 1–20 can't line up with the tiles.
   - **A (recommended):** A–X across and 1–18 down, one label per tile, as v5 did for 20 × 20. C7's grid references ("Larkin Avenue · P–Q 7–9") and the next run's map-sheet grid use the same letters.
   - **B:** keep A–T / 1–20 as a sheet grid that doesn't follow the tiles.

Cars stay as they are, moved onto the new tile paths only as far as they need to stay on the roads.
