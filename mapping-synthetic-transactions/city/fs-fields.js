// ===== Full scale · the farm fields on Balanced and High (fidelity 3, Open country, after fidelity-3-recheck.md) =====
// Built once with the county (fs-world.js, layer `fieldsHi`); kept apart from fs-world.js so the tests can build it without three.js.
import { rgb, season, h32 } from './fs-kits.js';

// The plan's crop for each field, as it looks on the day (3 March, the era kits lab's day too): corn and soybean fields are last year's
// stubble, wheat is winter wheat greening, `stubble` is cut small grain, `fallow` is plowed, hay and pasture are dormant grass. Each field
// stands 3.5 m in from its edges, so a grass headland shows between neighbours, and its rows run one of two ways (from a hash of its place).
// A row crop turns at both ends: a 12 m headland strip whose rows run across the field's. The surface kinds (19 to 24) are drawn in
// fs-look.js. Light draws the old `fields` layer above, unchanged.
export const FIELD_HI = { corn: ['#a59570', 19], soy: ['#b3a47e', 20], wheat: ['#6f8f45', 21], stubble: ['#b8a57a', 22], fallow: ['#7a6448', 23], hay: ['#8e9558', 24], pasture: ['#77924a', 24] };
const FIELD_INSET = 3.5, TURN = 12;
export function fieldsHi(g, fields, y = 0.02) {
  const q = (x0, z0, x1, z1, c, k, ph) => g.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0], c, k, ph);
  for (const fl of fields) {
    const [hx, k] = FIELD_HI[fl.crop] || ['#8a8f4a', 19], hh = h32('field ' + Math.round(fl.x) + ' ' + Math.round(fl.z)), dir = hh & 1;
    // ph: the low bit is the row direction (0: rows run along z, 1: along x), the rest a tint per field
    const ph = (hh >>> 8) & 254, c = rgb(season(hx)), x0 = fl.x - fl.w / 2 + FIELD_INSET, x1 = fl.x + fl.w / 2 - FIELD_INSET, z0 = fl.z - fl.d / 2 + FIELD_INSET, z1 = fl.z + fl.d / 2 - FIELD_INSET;
    if (x1 - x0 < 2 || z1 - z0 < 2) continue;
    const rows = k !== 24 && (dir ? x1 - x0 : z1 - z0) > TURN * 4;
    if (!rows) { q(x0, z0, x1, z1, c, k, ph | dir); continue; }
    if (dir) { q(x0, z0, x0 + TURN, z1, c, k, ph); q(x0 + TURN, z0, x1 - TURN, z1, c, k, ph | 1); q(x1 - TURN, z0, x1, z1, c, k, ph); } // rows along x, turning in strips at the x ends
    else { q(x0, z0, x1, z0 + TURN, c, k, ph | 1); q(x0, z0 + TURN, x1, z1 - TURN, c, k, ph); q(x0, z1 - TURN, x1, z1, c, k, ph | 1); }
  }
}
