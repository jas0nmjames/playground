// ===== Full scale · fidelity 3: each era kit's own detail, on Balanced and High =====
// One module per era kit (city/fs-era-<kit>.js), so each district's pass is its own file. Two hooks, both called only when the quality
// is Balanced or High (tier >= 1), both writing into the chunk's `fine` and `cars` meshes (never `solid` or the flat layers, which Light
// draws and tests/viewer/light-unchanged.test.cjs holds fixed):
//   building(fine, cars, b, rec, county)  once per building, after the second pass (fs-fine.js); rec is what buildBuilding recorded
//   chunk(fine, cars, list, cx, cz, county)  once per 300 m chunk, after its buildings: street-side things that belong to no one lot
//   signs(plan, list, cx, cz, county)  once per chunk, after fs-fine.js's planSigns: may push lettered items onto plan.items (and their
//     posts onto plan.posts). Lettering is only ever the plan's own text (landmark names as signText reads them, street names, house numbers).
// Everything comes from the plan's records and seeded streams (mulberry32 of a hash of plan ids), never Math.random, never a position or
// a name written into the code. A kit with nothing of its own exports {}.
import { roofWear, roofChunk } from './fs-roof.js';
import pelham from './fs-era-pelham.js';
import larkin from './fs-era-larkin.js';
import fox from './fs-era-fox.js';
import ashford from './fs-era-ashford.js';
import dunmore from './fs-era-dunmore.js';
import route9 from './fs-era-route9.js';
import growth from './fs-era-growth.js';
import { PORCH } from './fs-fine.js';
import { roadLamps } from './fs-lights.js';

export const ERA = { pelham, larkin, fox, ashford, dunmore, route9, growth };
export function eraBuilding(fine, cars, b, rec, county) { roofWear(fine, b, rec); const e = ERA[b.era_kit]; if (e && e.building) e.building(fine, cars, b, rec, county); }
export function eraChunk(fine, cars, list, cx, cz, county) { const tarps = roofChunk(fine, list); for (const e of Object.values(ERA)) if (e.chunk) e.chunk(fine, cars, list, cx, cz, county); roadLamps(fine, list, cx, cz, county); return tarps; } // returns the ids that got a tarp (for the tests)
export function eraSigns(plan, list, cx, cz, county) { for (const e of Object.values(ERA)) if (e.signs) e.signs(plan, list, cx, cz, county); }
// fs-fine.js's generic porch forms stand aside for a house whose kit draws its own entry: a kit exports porchSkip(b) for that, and this is the one place PORCH.skip is set
PORCH.skip = (b) => { const e = ERA[b.era_kit]; return !!(e && e.porchSkip && e.porchSkip(b)); };
export { roofWear, roofChunk, ridgeOf, slopeLocal, wearOf, tarpZone, tarpNear, roofSlopes, slopeRect, slopePoint, slopeNormal, RATES, TARP } from './fs-roof.js'; // the shared roof wear (one helper for every kit)
