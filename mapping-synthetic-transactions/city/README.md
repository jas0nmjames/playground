---
status: build notes
date: 2026-12-01
---
# `city/`: the two cities and the map sheet (wave 3a)

The modules that draw Medianville from the city plan (`data/plan/v3/` since the growth era; `data/plan/v2/` from wave 3v; `data/plan/v1/` from wave 2), and the contracts between them and the
app shell in `../index.html`. The design source is [the view architecture](../reference/medianville-view-architecture.md);
decision 3.16 (one map control per view) overrides it for the map controls.

| File | Kind | Loaded | Owns |
|---|---|---|---|
| `plan.js` | classic script, no WebGL | with the page | plan loaders, lookups, record ends on the plan, failure flags by building, the bridge to today's Miniature |
| `day-look.js` | classic script, no WebGL | with the page, before the city | how a day looks: the sun by date, season, snow, cloud and haze, and the shader code both cities include |
| `trees.js` | ES module, no three.js | with the Miniature, then shared with Full scale | bare winter trees: three habits grown once and stamped where the summer trees stand, and which trees are bare on a day |
| `fail-marks.js` | classic script, no WebGL | with the page, after `day-lights.js` | how a failure is marked in the Miniature, Full scale and the map sheet: a full flag for a few seconds, then a small one, and full size again up close ([decision 3.111](../story/decisions.md#3111-a-failure-is-noticed-then-settles)) |
| `day-lights.js` | classic script, no WebGL | with the page, after `day-look.js` | whose window is whose and whether it is lit: the day's power outages, opening hours and night shifts, and the shader code Full scale uses for it |
| `ear.js` | classic script, no WebGL, no audio | with the page, before `sound.js` | what you would hear from a place in Full scale: the roads, water, trees and people around it, and what the date and the hour add ([decision 3.114](../story/decisions.md#3114-in-full-scale-you-hear-the-place-you-stand-in)) |
| `transit.js` | classic script, no WebGL, runs in Node | with the page | the buses (plan 1.9): `MVTransit.day()` (today's trips), `place(trip, minute, Drive)` (where a bus is), `ridersOf(trip)` (the ride records that fit it), `stopNear(x, z)` |
| `fs-buses.js` | ES module | with `fullscale.js`, through `fs-movers.js` | Full scale's city and school buses and the bus stops, as instanced meshes |
| `fullscale.js` (+ helpers it imports) | ES module (three.js) | on the first switch to Full scale, never on first load | the Full scale 3D city |
| `mapsheet.js` | classic script, 2D only (SVG + Canvas 2D) | with the page (small); its data on first open | the full map sheet, the Full scale minimap, the Miniature's map button, the no-WebGL page |

`index.html` keeps the switch, the shared state, the URL, the details sheets and the hooks below.

## Coordinates

- **Plan meters** (`plan.js`, `fullscale.js`, `mapsheet.js`): +x east, −z north, as `county.json` and the chunks. Ground at y = 0.
- **Miniature world** (`index.html`'s Miniature): the plan's 24 × 18 board (`MV_BOARD`, `data/plan/v3/miniature.js`) in tile units, centered on 0 (`H.W2(tile)`).
- The bridge (`MVPlan.miniToPlan`, `MVPlan.planToMini`, `MVPlan.miniOfRep`) is the only place that converts. Wave 4 replaces it.

## `MVPlan` (`plan.js`)

```
MVPlan.loadRep()            → Promise<{ party: Map(party id → {rep, kind, district, tx, ty, n, model}), members: Map(rep → [ids]), info }>
MVPlan.load()               → Promise<county>     sets MVPlan.county, MVPlan.districts[D1…D6] {name, outline, bbox, centre, neighbourhoods[{name, outline, bbox, centre}]}, MVPlan.OUT
MVPlan.loadAddresses()      → Promise<{hh, org, bld}>   household / org id → {b (building id), address, x, z, d, nb}; bld: building id → {x, z, d, nb, address, households[], orgs[]}
MVPlan.chunk(cx, cz)        → Promise<building[]>       300 m chunk, cached; MVPlan.chunkKey(x, z)
MVPlan.loadFar()            → Promise<far.json>         every building as drawn from a distance; `fs-far.js` decodes it
MVPlan.building(id)         → Promise<building|null>    full chunk record of a record-bearing building
MVPlan.buildingInfo(id)     → {x, z, d, nb, address, households, orgs} | null   (after loadAddresses)
MVPlan.districtAt(x, z)     → 'D1'…'D6'                 MVPlan.neighbourhoodAt(x, z) → {district, name, centre, …}
MVPlan.partySite(party|id)  → {b, x, z, d, nb, address} | {outside: true, x, z} | null
MVPlan.partyXZ(party)       → [x, z]  (outside / unknown → MVPlan.OUT)
MVPlan.recordEnds(r)        → {a: [x, z], b: [x, z], at: null|'place'|'home'|'stop', place: building id|stop key|null}   cached on r._pe
MVPlan.stopFor(x, z)        → {key, x, z, street, name, d, nb}   the stop a missed bus from a home at x, z is marked at (placed, not recorded: decision 3.78)
MVPlan.stopInfo(key)        → the same, for a stop already in use | null
MVPlan.syncPins(S)          → Map(building id|stop key|'OUT' → {key, stop: stopInfo|null, x, z, recs[], last, born, vis})   call once a frame; every failure counted
MVPlan.failureTotal()       → number of failures in the flags (equals H.cum.fails[S.idx])
MVPlan.miniToPlan(wx, wz)   → {district, neighbourhood, x, z, rep?}   MVPlan.planToMini(x, z) → [wx, wz]
MVPlan.miniOfRep(rep)       → the Miniature party (v3 home or building) that shows a representative
MVPlan.repsOfBuilding(id)   → [rep ids]       MVPlan.repsAt(v3party) → [rep ids]
```

## The record language (shared, `H` in `index.html`)

`H.REC[kind]` gives `label`, `mini` (bright: both 3D cities), `map` (dark inks: the minimap and the full sheet), `dash`
(`solid`, `long`, `short`, `dashdot`), `head` (`circle`, `diamond`, `square`, `ring`, `triangle`, `x`), `w`. `H.DASH[dash]`
is an SVG / canvas dash array in px; `H.headSVG(head, colour, r)` and `H.keyLine(kind, ink)` draw heads and key samples.
Public service is dash-dot with a triangle head; a failure runs all the way to where the attempt stopped (`r._at`) and
ends at its ×. Line widths are in screen pixels in every view. Failures are never sampled.

Records (`H.records`, sorted by `_t`, the minute of day as a float) carry `_vk` (kind), `_from`, `_to`, `_hh` (parties),
`_at` and `_atParty` for failures, `record_id`, `household_id`. Parties have `id`, `type` (`household`/`org`), `name`,
`rep` (representative id), and in the Miniature `tile`, `anchor`, `home` or `v3`.

## View interface (`MiniView` today, `FullView` new)

The shell calls a view through the same methods; `FullView` adds the plan-only ones.

```
mount(container)                 frame(S, dtA, dt)            onRecord(r, sampled)
pickPlace(px, py, S) → {type: 'party', party} | {type: 'pin', pin} | {type: 'place', building: id} | {type: 'scenery', name, landmark_id?} | null
pickPin(px, py, S)               pathPoint(F, s) → [px, py]    project(x, y, z) → [px, py]
panPx(dx, dy)  zoomAt(f, px, py)  turn(rad, direct)  tilt(deg, direct)  northUp()  resetAngle()  angle() → {heading, pitch}
size() → [w, h]                  info()                        reset()
FullView only:
load() → Promise                 coarse layer ready (county + massing); the view can mount before it resolves
getCam() → {x, z, h, heading}    setCam(cam)                   flyTo({x, z, h?, heading?}, {instant?}) → Promise (reduced motion: cut with a short crossfade)
target() → [x, z]                footprint() → [[x, z] × 4]    (the camera's ground footprint, for the minimap)
setQuality('light'|'balanced'|'high')   quality()             setTiltShift(bool)
highlight({ring: building id|null, tint: [building ids or {id, x, z}], color, edge, lines: [{pts, closed, color, w}]})
onQualityDrop: set by the shell; FullView calls it with the new level after < 24 fps for 5 s (and has already stepped down)
```

A flight `F` (the shell's in-flight record) has `F.rec`, `F.kind`, `F.stop` (1 for every kind now), `F.steady`, `F.born`,
`F.dur`; Miniature ends are `F.a`, `F.b` (Miniature world). Full scale computes its own ends with `MVPlan.recordEnds(F.rec)`.

## `MapSheet` (`mapsheet.js`)

```
MapSheet.init({scene, page})                 scene: the #scene element; page: true when there is no WebGL (the sheet is the page)
MapSheet.mountControl(view, el)              draws the view's one map control into el: 'mini' → 44 px county-outline button;
                                             'full' → desktop live thumbnail (~180 px, orange footprint, ⤢) or phone 44 px outline button
MapSheet.updateControl({district, footprint}) district dot and accessible name ("Map: you're in Inner suburbs"), footprint box
MapSheet.open({opener, mode, centre, footprint}) → Promise   mode: 'mini' | 'full' | 'page'; centre: plan [x, z]
MapSheet.close()   MapSheet.isOpen()   MapSheet.frame(S)   (records, flags; called by the shell each frame while open)
```

Additions (builder b): `MapSheet.stats()` → `{paths, failures}` (paths drawn last frame; failures counted in the pins); `MapSheet.fit()`
(whole county); `MapSheet.enterPage()` (the no-WebGL page: sheet is the page, `#viewseg` replaced by "3D views off"; installed as `App.onNoWebGL`
when that is unset); `MapSheet.onChange = fn(open)` and `App.S.mapOpen` set on open/close. The sheet runs its own rAF loop while open, so
`MapSheet.frame(S)` is optional. Opening pushes a history state; Close calls `history.back()` (popstate also closes). The controls draw from
a built-in outline and fetch nothing until the sheet is opened (Full scale's thumbnail loads `county.json`).

The sheet calls back into the shell only through these `App` hooks:

```
App.flyToPlace(ref, {view})     ref: {building} | {district} | {neighbourhood: [d, name]} | {landmark}; view: 'mini' | 'full'
                                 Miniature: aim at the representative building with a ring and "stands for" details
App.openPlace(building id, opener)   App.openDistrict(d, opener)   App.openNeighbourhood(d, name, opener)
App.select(record id, opener)   App.showInActivity(record id)    App.setView('mini'|'full', opts)
App.toast(msg)   App.say(msg)   App.S (shared state)   App.camFull, App.cam
```

## Shared state across the switch (`App.S`)

`t`, `playing`, `speed`, `filters`, `selId`, `hhDay`, `place` (building id), `view` (`'mini'`, `'full'`), `mapOpen`, the
Activity hold state and sound. Each view keeps its own camera (`App.cam` for the Miniature, `App.camFull` for Full scale).

URL hash: `view` (`mini`, `full`; `map` opens the Miniature with the sheet open and never loads Full scale), `record`,
`household`, `place`, `t` (minute), `cam` (`x,z,h,heading`), `lens`.

## `fullscale.js` build notes (wave 3a, builder a)

Files: `fullscale.js` (the view, camera, streaming, picking), `fs-world.js` (the coarse county and the toll plaza), `fs-kits.js` (the six district era kits, massing, the no-repeat rule), `fs-far.js` (the far city: one file, one mesh per cell), `fs-era-growth.js` (the 1965–90 homes, apartments and shop strips), `fs-look.js` (sky, sun, surface shader, post), `fs-records.js` (arcs, heads, flags).

Additions to the view interface (nothing renamed):
- `getCam()` / `setCam(c)` also carry `pitch` (degrees; default 42). `heading` is radians, 0 = north up, as the Miniature's.
- `pr()` returns the pixel ratio (the records module needs it); `info()` adds `detail`, `chunks`, `quality`.
- `autoQuality` (boolean, default true): when false the view never steps its own quality down (tests, or a shell that owns it).
- Test hooks, prefixed `_`: `_layers()`, `_plaza()`, `_state()`, `_fps(dt)`, `_chunk(key)` (the full record, if fetched), `_far(key)`, `_massing()`.
- Chunk files (full records) are fetched only within the detail's reach plus 450 m of the camera's target, and where a flight will land. Anything that asks about buildings further off (taps, the crowd, keeping the eye out of walls) reads the far city.
- `flying()` is true while the camera flies; `canvasBox()` is the canvas's rectangle on the page.
- `highlight({ring, tint, color, edge, lines})` returns a Promise. The ring's building comes from `MVPlan.building`; tinted buildings come from the far city, so a whole block costs no fetch. `color` is the tint's (orange by default), `edge` draws a line round each tinted building, and `lines` are drawn flat on the ground: `w` is a width in metres, or left out for a line as wide on screen at any height. The Systems lens uses them (decision 4.15).

Vertical order of the ground (fs-world.js `LAYERS`): ground plane (writes depth), fields, woodlot floors, park, river banks, water, rail, building details (lawn, beds, paving, patio, parking, paint: 5.0 to 5.5), sidewalks, roads, the toll plaza apron, markings. Every flat layer has its own height and render order and is painted in that order with no depth test, so nothing can float above a road at any zoom. Only solid parts (buildings, trees, cars, viaduct decks) depth-test.

## App shell additions (wave 3a, builder c)

- `MiniView.ring(anchor | null)`: a flat ring on the ground at a v3 building (`anchor` is the party's `[x, y, z]`), drawn in the sharp record layer at every zoom; no pulse under reduced motion.
- `App.openScenery(name, landmark_id, opener)`, `App.camTo(x, z, zoom)` (a Miniature camera move; a cut under reduced motion), `App.jumpDistrict(i)` (Full scale, 0 to 5), `App.writeHash()` (write the address bar now), `App.Sheet`, `App.Hash`, `App.miniOfBuilding(id)`.
- The shell calls `MapSheet.init({scene, page: false})` once, `MapSheet.mountControl(view, #mapctl)` on every switch, `MapSheet.updateControl({district, footprint?})` four times a second while the sheet is shut, `MapSheet.open({opener, mode, centre, footprint})` to reopen the sheet over the other city on a switch, `MapSheet.close()`, `MapSheet.isOpen()` (polled each frame into `App.S.mapOpen`), `MapSheet.frame(S)` while open, and `MapSheet.enterPage()` when there is no WebGL (falling back to `open({mode: 'page'})`). The shell calls `MVPlan.syncPins(S)` once a frame in Full scale or while the sheet is open.
- Details sheets (`App.Sheet.stack` entries): `record`, `hhday`, `party`, `pin` (Miniature flags), `place` (`{b}` a plan building, or `{mini}` a v3 building with `b` its first place), `group` (a Miniature home or building's households or places, paged, tinted in Full scale), `district`, `nb`, `scenery`. Place history reads `reference/medianville-city-plan-spec.json` (`lens_attachments`) on first use.
- URL hash: `view` is written as `map` while the sheet is open over the Miniature. `place` is a plan building id in both cities (the Miniature writes its first place's building).
- Full scale view settings are remembered in `localStorage['medianville-view-settings-v2']` (`full: {quality?, tilt?}`): only what the visitor sets in View settings is saved, so a `quality` there is always a choice. With none, Full scale opens on High on every device (3.59); the automatic step-down below 24 fps lasts for that visit. `v1` is read once, by `VS.migrate()` in `index.html`, for its tilt (its quality is dropped). A phone whose last Full scale load never cleared `medianville-full-loading` starts on Light, and that is saved (3.35). If a quality was chosen, a link into Full scale opens the Miniature that once instead (3.96). On a touch device a link into Full scale waits for the day, leaves the Miniature unbuilt until it is asked for, and `App.leave()` gives back both cities' memory as the page goes, so a new city part that holds a lot should be let go of there too. Tilt-shift is off by default. A plain first load requests nothing for Full scale; once the day is in and the page is idle, `App.fetchAhead()` fetches `county.json` and `far.json` into the browser's cache, on a computer with a fast connection only (never on a phone or with Save-Data).
- Compass needle: the shell rotates `#compass-needle` from `FullView.angle().heading` (radians) in Full scale.
