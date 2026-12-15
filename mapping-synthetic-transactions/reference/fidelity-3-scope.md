---
status: scope for the fidelity 3 run
---
# Fidelity 3: what Full scale lacks against the era kits

Goal: every district in Full scale is as rich as its era kit in `labs/era-kits/index.html`, or richer, at the same camera and time of day. This page lists the gaps per district, in the order a visitor notices them, and ranks the districts by how large the gap is.

## How the screenshots were taken

`tools/capture_fidelity.cjs <outdir> scope` takes each district in the lab and in Full scale (High), at 1440 px, at noon (12:00) and dusk (18:30):

- **low**: 12° pitch, looking across a street of the district's main kind of house; the lab at 240 m on its own street-eye heading, Full scale at 40 m height (its floor) across the street, the sun behind the camera.
- **mid**: 38° pitch; the lab at 200 m, Full scale at the same width of view (its camera is 30° wide, the lab's 24°, so the distance is scaled by 0.794).
- **street** (lab only): the lab's own 1.7 m street view, for reference; Full scale's camera cannot go below 40 m.

Full scale aims at the district's densest addressed street: Downtown at East College Hill Avenue, Inner suburbs at Larkin Avenue, Outer suburbs inside Fox Hollow, Satellite city inside Ashford Mills, Rural town at Buttonwood Street (Walnut Street block), Open country at County Rd 12. Files: `screenshots/fidelity-3/scope-<district>-<lab|full>-<view>-<noon|dusk>.jpg`, where d1 is Downtown, d2 Inner suburbs, d3 Outer suburbs, d4 Satellite city, d5 Rural town, d6 Open country. Frame times are software rendering (SwiftShader), 450 to 1,200 ms: they say nothing about a phone.

## Across all districts (seen first at dusk)

- **Windows at dusk**: Full scale lights about four in five windows near white; the lab lights fewer, warmer and dimmer ones. Every district looks like an office park at 18:30.
- **No street light pools**: the lab's lamps throw warm pools on the road; Full scale has dark streets with lit boxes.
- **Condition**: Full scale's tired houses are a duller body colour and nothing else; the lab shows wear as peeling trim, mismatched re-roofs, a tarp, a sagging gutter.

## Downtown (Pelham kit), largest gap

Seen first to last:

1. **Building forms and massing**: Full scale is flat-topped boxes of one height per block; the lab has two- to four-storey commercial fronts with set-back upper floors, rear ells, light wells, and a varied roofline along the street.
2. **Cornices and parapets**: Full scale has one plain white band; the lab has bracketed cornices, corbelled brick parapets, stepped and named parapets, and stripped or patched ones on tired buildings.
3. **Brick colours and materials**: Full scale uses one red-brown for every brick front; the lab mixes common red, dark purple-brown, buff, painted brick (cream, green, grey) and a few stone or cast-iron fronts.
4. **Storefronts**: Full scale's ground floor reads as the floors above; the lab has glazed shopfronts with bulkheads, transoms, recessed doors and pilasters, and upper-floor doors to stairs.
5. **Awnings**: none in Full scale; the lab has striped and plain canvas awnings at a slope over about half the shopfronts.
6. **Lettered signs**: Full scale signs only landmarks; the lab has sign boards over every shopfront, painted lettering on the frieze and a ghost sign on a party wall. In Full scale signs must use the plan's place names only, so unnamed shops get blank boards and house numbers.
7. **Street furniture and planting**: no street trees, lamps, meters or benches on the shop streets; the lab has trees in grates, acorn lamps, meters and benches.
8. **Yards**: rowhouse blocks in Full scale have large lawns inside the block; the lab has narrow back yards, sheds and alleys.
9. **Roofs and backs**: the lab has fire escapes, rear extensions, roof units and chimneys; Full scale has bare flat roofs.
10. **Cars**: Full scale has some curb cars; the lab has fuller parking lanes.
11. **Lighting at dusk**: see above; the lab's shop windows glow warm at street level while upper floors stay mostly dark.

## Open country (Route 9 kit)

1. **Massing and farmsteads**: Full scale's farmsteads are a house and a box barn far apart; the lab groups house, gambrel or gable barn, steel machine shed, silos (concrete stave and blue glass-lined), grain bins and a corn crib round a dirt yard, with a garden, propane tank, pickup and tractor.
2. **Fields**: Full scale's fields are bare stripes; the lab's fields on 3 March are wheat greening, corn and bean stubble, plowed ground and pasture, with grass margins between them.
3. **Trees and planting**: no windbreaks or tree lines in Full scale; the lab has an L of conifers on the farmstead's weather side, shade trees by the house, tree lines along field edges and trees round a farm pond.
4. **Fences and poles**: the lab has wire fence lines along the road and a pole line with wires; Full scale has neither along County Rd 12.
5. **Roofs and materials**: the lab's barns are red board-and-batten or weathered grey boards with tin roofs; Full scale's barns are flat-coloured boxes.
6. **Roadside and hamlet**: the lab has mailboxes at farm lanes and, at the crossroads, a gas and grocery, a brick chapel and a churchyard; Full scale's roadside is empty (the plan's own places are the only ones Full scale may name).
7. **Lighting at dusk**: the lab has one pole-mounted yard light per farmstead; Full scale is dark apart from lit windows.

## Outer suburbs (Fox Hollow kit)

1. **Forms**: Full scale's houses are similar boxes with a hip or gable; the lab mixes split-levels, ranches with attached garages, two-storey colonials with garage wings.
2. **Garages and drives**: Full scale's garages have no doors and drives are faint; the lab has panelled garage doors and paved drives to each one.
3. **Facades and materials**: Full scale is dull, greyish siding; the lab mixes vinyl siding colours, brick-faced fronts, shutters.
4. **Entries**: the lab has porticos, front steps, lamp posts by the walk; Full scale has none.
5. **Planting**: the lab has foundation shrubs, mulch beds and young street trees; Full scale has lawn.
6. **Condition mix** (critique leftover): the lab's critique asks for mostly kept houses with a few fair and a rare tired one; Full scale's Fox Hollow reads as uniformly fair to tired. Ported in the Outer suburbs PR as a Balanced and High mix that keeps the plan's condition and stays respectful.
7. **Street furniture and lighting**: no street lights or mailboxes; dusk is lit windows only.

## Satellite city (Ashford kit)

1. **Porches**: Full scale has small or no porches; the lab's mill houses have full-width porches with posts and rails, some enclosed.
2. **Owner divergence**: the lab's duplexes and rows show different siding, trim and roof colours on each half; Full scale paints a building one colour.
3. **Roofs**: the lab has re-roofs in mismatched shingle and an occasional tarp (critique leftover: tarps bleached, rare, never next to each other); Full scale has none.
4. **Fences and yards**: the lab has chain-link and picket fences, clotheslines, small vegetable plots; Full scale has open lawn.
5. **Facades**: the lab has asbestos-shingle and asphalt siding textures; Full scale is plain siding.
6. **Lighting**: porch lights at dusk in the lab.

Full scale already has trees and overhead wires here, so this gap is smaller than Outer suburbs'.

## Rural town (Dunmore kit)

1. **Forms**: Full scale is a regular grid of similar houses; the lab mixes I-houses, foursquares, gabled ells and a few cottages, set at varied setbacks.
2. **Outbuildings and drives**: the lab has gravel drives to garages and sheds out back; Full scale has houses on lawns.
3. **Gardens and planting**: the lab has vegetable gardens, lilac and conifers; Full scale has one round tree type.
4. **Porches**: wraparound and front porches in the lab; few in Full scale.
5. **Fences**: Full scale already has picket fences; the lab adds woven wire behind the houses.
6. **Street furniture**: the lab has mailboxes and a few lamps; Full scale has none.

## Inner suburbs (Larkin kit), smallest gap

1. **Garages and alleys**: the lab has detached garages on back alleys; Full scale's back yards are empty.
2. **Trees**: the lab's street trees are fuller and more regular.
3. **Fences**: chain-link at the back, low hedges at the front, in the lab.
4. **Forms**: bungalows and foursquares are already there; the lab varies dormers and porch roofs more.

## Ranking

Downtown first (the brief asks for it), then by size of gap: **Open country, Outer suburbs, Satellite city, Rural town, Inner suburbs.** The cross-district dusk fixes (window share and warmth, Balanced and High only) go in with Downtown, since they are shared shader code.

## Rules for every district PR

Ported from the lab, instanced per chunk into Balanced and High layers only (`fine`, `cars`; Light is hashed by `tests/viewer/light-unchanged.test.cjs` and stays identical), derived from the plan (lots, streets, places, kits) with seeded streams, nothing placed by position or name, no new data files, signs with plan names only.
