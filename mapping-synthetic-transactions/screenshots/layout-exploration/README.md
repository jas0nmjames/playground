# Medianville layout exploration

**Chosen: A5, round 05** ([decision 3.39](../../story/decisions.md#339-a5-the-valley-city-is-the-layout-direction)).

Rough top-down sketches for a layout that grew organically over time. They replace the ring options, which were rejected in decision 3.38. These are exploration only: they are not plan data and change no viewer, spec, plan or simulator. Files are numbered by round and are never overwritten. Each note records what Jason said about that sketch.

The source is in `src/`. To render a sketch, run `python3 src/sketch.py src/<concept>.py <out>.svg`.

## Round 01 (2026-12-07)

Brief: no streetcar; anything can bend; break up the north-to-south stack (decision 3.20).

- `01-a-valley-city.svg`: growth held to the river terraces on both banks; suburbs leapfrog to the north uplands and the south dairies. Jason: "feels real"; chosen to revise. But the suburbs shouldn't be identical neat circles: uniform like real suburbs, yet fitted to real topography.
- `01-b-two-towns.svg`: Medianville and Ashford Mills (moved 7 km east) grow together along Ashford Road; the interstate runs through the seam between them. Jason: not chosen.
- `01-c-fingers.svg`: fingers along the old roads, with floodplain, dairy and cemetery wedges left between them; subdivisions jump past the tips. Jason: not chosen.

## Round 02 (2026-12-07)

Revises A. Adds invented terrain (5 m contours, five named creeks, a reservoir). Each subdivision fills an old farm parcel: its streets follow the contours, courts run downhill and stop short of the creek, cross streets close the loops, a pond sits at the low corner, and some parcels keep the farmhouse as an outparcel.

- `02-a2-valley-city.svg`: A2, the whole city. Jason: suburbs too blocky and follow the contours too much; "does not feel real".
- `02-a2-valley-city-closeup.svg`: A2, close-up of the south dairies. Jason: as above.

(Unsaved intermediate, not kept as a file: a branching-walk generator whose streets wiggled like worms. Replaced before showing.)

## Round 03 (2026-12-07)

Revises A2 using the pattern points in Jason's Perplexity research (see References). Each tract is one to four farm pieces laid out as one designed plan: a collector from the mile road, gently curving parallel local streets two lot depths apart, closed into long loops or broken into courts, and houses at a steady 25 m rhythm. Terrain only sets the rows' direction and the pond's place. The generator is `src/topo3.py`.

- `03-a3-valley-city.svg`: A3, the whole city. Jason: no direct verdict; pasted the reference images themselves "for better reference".
- `03-a3-valley-city-closeup.svg`: A3, close-up of the south dairies. Jason: as above.

Count note: the A3 tracts hold about 2,400 drawn houses. D3 has 8,352 households (spec section 3), so the outer suburbs need roughly three times this much tract land.

## Round 04 (2026-12-08)

Revises A3 from the reference images Jason pasted (see References). The outer suburbs are now full size and form four contiguous communities: south-west, south-east, north and Lakeshore. Each community is split into irregular phases. Each phase has its own style (banana rows that bend and fan, long loops, a collector with courts, estates, or garden apartments) and its own curve, so phases meet back to back like a builder's phase map. The old county roads on the mile lines become the arterials, and boulevards, schools, a town centre and Hollow Commons sit inside. The generator is `src/topo4.py`.

- `04-a4-valley-city.svg`: A4, the whole city. Jason: "almost perfect"; asked for a final look for realistic tweaks, with sub-agents allowed.
- `04-a4-valley-city-closeup.svg`: A4, close-up of the south communities. Jason: as above.

Count note: the A4 phases hold about 7,570 drawn houses and 148 apartment bars. D3 is 8,352 households (spec section 3; 1,338 renters), so the houses are about right. At 24 units each, the apartment bars would hold about 3,500 units, which is too many. That gets checked properly after a choice.

## Round 05 (2026-12-08)

A final realism pass on A4. Changes from my own review and from a fresh-eyes reviewer agent (which saw only the round-04 images):

- Phases stop at the mile roads instead of crossing them, so the arterials stay straight and the built edges along them are square.
- The county road grid no longer bridges the river everywhere. Crossings are at downtown, the interstate and the rail only, and roads near the city end at State Road and Ashford Road.
- Creek greenbelts are about 150 m wide and wooded. Each phase has a pond at its low corner, and slivers with fewer than 35 houses are left open.
- Interchanges where the interstate meets the mile roads and the Parkway, with big boxes at the exits. There are gas-and-strip corners at busy intersections, and shallow shop strips on State Road and Ashford Road.
- Garden apartments sit in two complexes, by the interstate and behind Hollow Commons.

Not done, and raised with Jason instead, because each would add history or change counts. The reviewer pointed out (1) no 1965–90 growth fills the gaps between the inner and outer suburbs, and (2) the inner-suburb patches are stamped-on shapes whose edges don't follow the rail, the river or the mile roads.

- `05-a5-valley-city.svg`: A5, the whole city. Jason: **chosen.** "Move forward with A5", and log the two bigger points for the future ([decision 3.39](../../story/decisions.md#339-a5-the-valley-city-is-the-layout-direction)).
- `05-a5-valley-city-closeup.svg`: A5, close-up of the south communities. Jason: chosen with it.

Fit check and what A5 breaks: [reference/medianville-organic-layout-a5.md](../../reference/medianville-organic-layout-a5.md).

Count note: about 6,580 drawn houses and 69 apartment buildings (about 1,650 units at 24 each), against 8,352 D3 households, of which 1,338 are renters.

## References

- Jason's Perplexity research on suburban layout references, pasted into the session on 2026-12-07. Its pattern points, used from round 03 on:
  - **Hierarchy:** local streets feed collectors, which feed arterials; dead ends limit through traffic and connectivity.
  - **Uniform lots:** repeated lot sizes and setbacks make the rhythm seen from above.
  - **Separated uses:** housing, shopping and open space sit in distinct zones, linked by cars.
  - Levittown, New York and Levittown, Pennsylvania as the standard mass-produced suburbs (uniform houses, curving streets, a commercial center), and Peachtree City, Georgia, as a planned suburb known for its golf-cart paths.
- The research's "Sources" list came through empty, so no primary sources can be cited. Its images are linked below as given. They are not downloaded, and Claude could not open them from the session (the fetch failed), so the sketches draw only on the text above.
  - Cul-de-sac and curvilinear subdivisions: [1](https://d2u1z1lopyfwlx.cloudfront.net/thumbnails/413273f7-6bed-5a5d-84d3-6ea8ada9411e/0831c2a9-3a2b-5bf7-b70f-05f1d51f5cdb.jpg), [2](https://d2u1z1lopyfwlx.cloudfront.net/thumbnails/fd327284-87a6-59be-bf8a-2bb94c869607/10f1907b-2567-564d-b1ad-0ade96af1083.jpg), [3](https://d2u1z1lopyfwlx.cloudfront.net/thumbnails/1b7321e5-172f-5adb-bd3d-69c17af27c7e/0921fe6d-c4ea-54e0-ad1a-7b04fa349bb4.jpg)
  - Levittown: [1](https://st.perplexity.ai/estatic/0b226c450798410ac541646c86ec31afd840e5beab817a5d84fa821e7db61981ec84c3b4a3f072a7a2e1899c9fb06c6e4541848b191fe3f841e36bc2a4e2a4a9063122e3ebf6eaca87a5a254f824e284268501eb391501f7ec23c1b154c5a55309f0e3f8fdc2861be6c8597c5e8e2306), [2](https://d2u1z1lopyfwlx.cloudfront.net/thumbnails/d9a161a2-3266-543f-ae6a-9240fddc9738/39362451-4bda-5a22-b2f0-38ff5a7233c7.jpg), [3](https://st.perplexity.ai/estatic/0b226c450798410ac541646c86ec31afd840e5beab817a5d84fa821e7db61981ec84c3b4a3f072a7a2e1899c9fb06c6e8210b1e0c7eaf69b0a67844990505e33ef7af462df8e164f0cd7cf989ab1b0cae17fc53754fd0c2a975b35f79e9f242b651b5cab6d03620965102cb3652bf9da)
  - Maps and plans: [1](https://d2u1z1lopyfwlx.cloudfront.net/thumbnails/c3dd0c70-2aa4-567d-bdf7-1922c34baf91/059ac1be-c647-5521-9649-4d43ebaa29ec.jpg), [2](https://d2u1z1lopyfwlx.cloudfront.net/thumbnails/dc6aaa9a-9856-5bb0-af2d-18810417326c/10f1907b-2567-564d-b1ad-0ade96af1083.jpg), [3](https://st.perplexity.ai/estatic/0b226c450798410ac541646c86ec31afd840e5beab817a5d84fa821e7db61981ec84c3b4a3f072a7a2e1899c9fb06c6edcd3205cf8505539d32e4a30c833cced5cedb7461ae407cf270d57e5099fe65a09a1ca44ff2cd844d0605c7c0cb04df77ba07e8ab00a5239ec1c3be55bd105e5)
- The reference images themselves, pasted into the session by Jason on 2026-12-08. These are the images behind the links above, and Claude viewed them directly. They are stock or licensed images (watermarks from Alamy, VectorStock, Getty Images/iStock, Dreamstime, Fine Art America and mapgraphics.com), so they are linked above and not copied into this repository. What round 04 takes from them:
  - Levittown aerials: families of six to ten gently curving parallel streets that bend together and often fan; each tract with its own curve; straight arterials cutting through; the built edge meeting rectangular farm fields squarely.
  - The Los Rios Community plan map (mapgraphics.com): one contiguous community of named phases, each with its own pattern (long rows, curved rows, estates); boulevards; school campuses and a town centre inside; creek greenbelts and ponds at the edges.
  - 1990s–2000s cul-de-sac aerials: horseshoe loops with an inner court, pie-shaped lots round each bulb, and larger lots on the older cul-de-sacs.
