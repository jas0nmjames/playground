// ===== Medianville · the map sheet (wave 3a) =====
// A printed city sheet redrawn from the city plan (MVPlan.BASE, data/plan/v3), in the old Map view's paper, ink and key (decision 7.5):
//   - the full sheet: pan, pinch and zoom over the whole county, with the day's record paths and failure pins on top;
//   - the map controls: the Miniature's 44 px outline button, Full scale's live thumbnail (phones get the button);
//   - the no-WebGL page, where this sheet is the page.
// Classic script, 2D only (canvas and DOM): it never needs WebGL and never touches city/fullscale.js or the chunk files.
// The plan loads on first open (the controls draw from a small built-in outline, so the page downloads nothing extra).
// Coordinates are plan metres: +x east, −z north, so north is always up on the sheet.
(function () {
  const PAPER = '#FBF9F4', INK = '#0E1B2E', INK2 = '#5B6676', RED = '#C9402C', ROSE = '#EFD3CB', WOOD = '#CFE2BC', FIELD = '#E3EDCF';
  const BLUE = '#2F6DB0', WATER = '#A9CBE6', TABLE = '#E4DED0', BROWN = '#7E5124', ORANGE = '#E8710A', PIN = '#BC2F52';
  const UI = 'Figtree, "Hanken Grotesk", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const SERIF = '"Source Serif 4", Georgia, serif';
  const MS = (window.MapSheet = {});

  // ---------- a small built-in outline for the controls (plan-v2's county box and each district's rings, rounded to the metre) ----------
  // So the Miniature's button draws on every page load without fetching the 860 KB plan. Once the plan has loaded, everything below
  // is replaced by the plan's own (loadedPlan); sim/tests/test_mapsheet_builtin.py keeps this copy equal to data/plan/v3/county.json.
  const BOUNDS = { x0: -24000, x1: 20000, z0: -12000, z1: 13000 };
  let COUNTY_LINE_X = -6000;
  const PARTS = {
    D1: [[[-1228,-305],[1348,-882],[1828,1265],[-748,1842]]],
    D2: [[[4224,2330],[4300,2330],[4335,1700],[4240,500],[4205,-128],[2185,45],[2180,887],[2404,945],[2593,1010],[2795,1089],[3000,1184],[3256,1328],[3511,1496],[3737,1670],[3862,1780],[3964,1880],[4100,1880],[4100,2040],[4143,2108],[4175,2176]],[[2180,950],[2010,1450],[2010,1880],[3964,1880],[3780,1707],[3559,1531],[3308,1360],[3050,1210],[2898,1135],[2744,1068],[2404,945],[2180,887]],[[-1700,770],[-2262,922],[-2262,2414],[-1665,2414],[-1665,1900]],[[1625,-490],[2300,-560],[3205,-690],[3205,-1245],[1625,-1245]],[[20,1735],[1555,1385],[1555,2330],[20,2330]],[[1993,1881],[4112,1944],[4104,2216],[1985,2153]],[[4810,0],[5920,-220],[6230,430],[5320,860],[4810,560]],[[4790,1380],[5830,1290],[6000,2330],[4880,2450]],[[4565,95],[4805,95],[4805,700],[4565,700]],[[4565,1640],[4805,1640],[4805,2330],[4565,2330]],[[6200,1250],[7500,1250],[7500,3450],[6200,3450]]],
    D3: [[[-3600,5365],[-4050,5380],[-4050,7700],[-3600,7666]],[[-1610,7700],[-1140,7360],[-1330,6900],[-1300,6370],[-1490,5840],[-1870,5650],[-2360,5460],[-2900,5382],[-2900,7670],[-2510,7740]],[[-3600,5630],[-3600,7666],[-3120,7630],[-2900,7670],[-2900,5630]],[[390,7110],[800,7169],[800,4112],[160,4140],[10,5360],[320,6040],[160,6580]],[[1610,6925],[1680,6880],[1610,6685],[1610,5685],[2140,5320],[2750,5090],[2900,4710],[2440,4370],[1760,4070],[1610,4077]],[[1522,6440],[1490,6350],[1530,5740],[1610,5685],[1610,4077],[800,4112],[800,6440]],[[400,-2640],[1100,-2670],[1190,-2720],[1340,-2700],[2450,-2840],[2710,-3400],[2650,-4060],[1790,-4320],[860,-4290],[-130,-4320],[-800,-4296],[-800,-2892],[-320,-2740]],[[-1030,-4020],[-1120,-3530],[-920,-2930],[-800,-2892],[-800,-4020]],[[6920,6460],[7000,5500],[6440,4940],[5640,4700],[4920,4860],[4920,6220],[5400,6860],[6280,6940]],[[-2790,7040],[-2510,7040],[-2510,7245],[-2790,7290]],[[-2300,7300],[-1720,7140],[-1720,7330],[-2300,7490]],[[400,5300],[850,5300],[850,5650],[400,5650]],[[-550,-4450],[-200,-4450],[-200,-4150],[-550,-4150]],[[5400,4750],[5700,4750],[5700,5000],[5400,5000]],[[1450,4720],[1950,4720],[1950,5000],[1450,5000]],[[3300,4850],[3850,4850],[3850,5200],[3300,5200]],[[-3200,6460],[-3020,6460],[-3020,6600],[-3200,6600]],[[-1590,4850],[-1430,4850],[-1430,4980],[-1590,4980]],[[20,-3200],[200,-3200],[200,-3060],[20,-3060]],[[1630,-3200],[1800,-3200],[1800,-3080],[1630,-3080]],[[4850,4850],[5050,4850],[5050,5000],[4850,5000]],[[4500,6300],[5050,6300],[5050,6600],[4500,6600]],[[4750,-3450],[5250,-3450],[5250,-3150],[4750,-3150]],[[3050,4250],[3500,4250],[3500,4620],[3050,4620]],[[-1570,7380],[-1250,7380],[-1250,7700],[-1570,7700]],[[2000,4700],[2200,4700],[2200,4860],[2000,4860]],[[2745,5687],[2744,5700],[2742,5713],[2737,5725],[2732,5737],[2724,5748],[2716,5758],[2706,5766],[2695,5774],[2683,5779],[2671,5784],[2658,5786],[2645,5787],[2632,5786],[2619,5784],[2607,5779],[2595,5774],[2584,5766],[2574,5758],[2566,5748],[2558,5737],[2553,5725],[2548,5713],[2546,5700],[2545,5687],[2546,5674],[2548,5661],[2553,5649],[2558,5637],[2566,5626],[2574,5616],[2584,5608],[2595,5600],[2607,5595],[2619,5590],[2632,5588],[2645,5587],[2658,5588],[2671,5590],[2683,5595],[2695,5600],[2706,5608],[2716,5616],[2724,5626],[2732,5637],[2737,5649],[2742,5661],[2744,5674]],[[-3200,1135],[-4210,1433],[-4210,2424],[-3200,2424]],[[-20,2425],[815,2425],[815,3240],[-20,3240]],[[1590,-1605],[3238,-1605],[3238,-2165],[1590,-2165]],[[4840,2490],[6110,2490],[6110,3240],[4840,3240]]],
    D4: [[[9958,-1806],[12616,-925],[12042,806],[9384,-75]],[[11387,-1425],[11385,-1403],[11381,-1381],[11374,-1360],[11364,-1340],[11352,-1322],[11337,-1305],[11320,-1290],[11302,-1278],[11282,-1268],[11261,-1261],[11239,-1257],[11217,-1255],[11194,-1257],[11173,-1261],[11152,-1268],[11132,-1278],[11113,-1290],[11096,-1305],[11082,-1322],[11069,-1340],[11060,-1360],[11052,-1381],[11048,-1403],[11047,-1425],[11048,-1447],[11052,-1469],[11060,-1490],[11069,-1510],[11082,-1529],[11096,-1545],[11113,-1560],[11132,-1572],[11152,-1582],[11173,-1589],[11194,-1594],[11217,-1595],[11239,-1594],[11261,-1589],[11282,-1582],[11302,-1572],[11320,-1560],[11337,-1545],[11352,-1529],[11364,-1510],[11374,-1490],[11381,-1469],[11385,-1447]],[[12400,-350],[12397,-311],[12390,-272],[12377,-235],[12360,-200],[12338,-167],[12312,-138],[12283,-112],[12250,-90],[12215,-73],[12178,-60],[12139,-53],[12100,-50],[12061,-53],[12022,-60],[11985,-73],[11950,-90],[11917,-112],[11888,-138],[11862,-167],[11840,-200],[11823,-235],[11810,-272],[11803,-311],[11800,-350],[11803,-389],[11810,-428],[11823,-465],[11840,-500],[11862,-533],[11888,-562],[11917,-588],[11950,-610],[11985,-627],[12022,-640],[12061,-647],[12100,-650],[12139,-647],[12178,-640],[12215,-627],[12250,-610],[12283,-588],[12312,-562],[12338,-533],[12360,-500],[12377,-465],[12390,-428],[12397,-389]]],
    D5: [[[-18186,1820],[-15548,1925],[-15614,3580],[-18252,3475]],[[-15335,3067],[-15336,3088],[-15340,3108],[-15347,3128],[-15356,3147],[-15368,3164],[-15382,3180],[-15398,3194],[-15415,3206],[-15434,3215],[-15454,3222],[-15474,3226],[-15495,3227],[-15516,3226],[-15536,3222],[-15556,3215],[-15575,3206],[-15592,3194],[-15608,3180],[-15622,3164],[-15634,3147],[-15643,3128],[-15650,3108],[-15654,3088],[-15655,3067],[-15654,3046],[-15650,3026],[-15643,3006],[-15634,2987],[-15622,2970],[-15608,2954],[-15592,2940],[-15575,2928],[-15556,2919],[-15536,2912],[-15516,2908],[-15495,2907],[-15474,2908],[-15454,2912],[-15434,2919],[-15415,2928],[-15398,2940],[-15382,2954],[-15368,2970],[-15356,2987],[-15347,3006],[-15340,3026],[-15336,3046]],[[-17301,2277],[-17301,2285],[-17303,2293],[-17305,2300],[-17309,2307],[-17313,2314],[-17318,2320],[-17324,2325],[-17331,2329],[-17338,2332],[-17345,2335],[-17353,2337],[-17361,2337],[-17368,2337],[-17376,2335],[-17384,2332],[-17391,2329],[-17397,2325],[-17403,2320],[-17408,2314],[-17413,2307],[-17416,2300],[-17419,2293],[-17420,2285],[-17421,2277],[-17420,2269],[-17419,2262],[-17416,2254],[-17413,2247],[-17408,2241],[-17403,2235],[-17397,2230],[-17391,2225],[-17384,2222],[-17376,2219],[-17368,2218],[-17361,2217],[-17353,2218],[-17345,2219],[-17338,2222],[-17331,2225],[-17324,2230],[-17318,2235],[-17313,2241],[-17309,2247],[-17305,2254],[-17303,2262],[-17301,2269]]],
  };
  const area = (poly) => { let a = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1]; return Math.abs(a) / 2; };
  // where a district's name goes: on the ring (part of the district) whose centre is nearest the area-weighted centre of all its rings, so the name sits
  // over real land of the district, not between its parts. D6, the county minus the others, has no rings: a point in its north-west.
  const ringCentre = (r) => { let A = 0, X = 0, Z = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const f = r[j][0] * r[i][1] - r[i][0] * r[j][1]; A += f; X += (r[j][0] + r[i][0]) * f; Z += (r[j][1] + r[i][1]) * f; } return [X / (3 * A), Z / (3 * A)]; };
  function labelPoint(rings, b) {
    if (!rings || !rings.length) return [Math.round(b.x0 + 0.3 * (b.x1 - b.x0)), Math.round(b.z0 + 0.25 * (b.z1 - b.z0))];
    const cs = rings.map(ringCentre), as = rings.map(area), A = as.reduce((a, v) => a + v, 0);
    const mx = cs.reduce((a, c, i) => a + c[0] * as[i], 0) / A, mz = cs.reduce((a, c, i) => a + c[1] * as[i], 0) / A;
    let best = 0, bd = 1e18; cs.forEach((c, i) => { const d = (c[0] - mx) ** 2 + (c[1] - mz) ** 2; if (d < bd) { bd = d; best = i; } });
    return [Math.round(cs[best][0]), Math.round(cs[best][1])];
  }
  const DC = {};
  const setDC = (rings, b) => { for (const id of ['D1', 'D2', 'D3', 'D4', 'D5', 'D6']) DC[id] = labelPoint(rings[id], b); };
  setDC(PARTS, BOUNDS);
  // the plan, once loaded, is the truth: its box, county line and district rings replace the built-in copy
  function adoptPlan(c) {
    if (!c || c._adopted) return; c._adopted = true;
    Object.assign(BOUNDS, c.bounds); if (c.county_line) COUNTY_LINE_X = c.county_line.x;
    const rings = {}; for (const d of c.districts) if (!d.minus) rings[d.id] = d.outline;
    setDC(rings, BOUNDS);
  }
  const DNAME = { D1: 'Downtown', D2: 'Inner suburbs', D3: 'Outer suburbs', D4: 'Satellite city', D5: 'Rural town', D6: 'Open country' };
  // ---------- the index grid: A–X across and 1–18 down, as on the Miniature's collar (decision 4A) ----------
  // An even 24 × 18 grid over the county box (about 1.8 × 1.4 km a square). The Miniature is a diagram, not drawn to scale,
  // so a place's square on the sheet can differ from its tile on the board by a column or two.
  const GX = 24, GY = 18;
  const colName = (i) => String.fromCharCode(65 + i);
  MS.gridRef = function (x, z) {
    const B = (C && C.bounds) || BOUNDS;
    if (!(x >= B.x0 && x <= B.x1 && z >= B.z0 && z <= B.z1)) return null;
    const i = Math.min(GX - 1, Math.floor(((x - B.x0) / (B.x1 - B.x0)) * GX)), j = Math.min(GY - 1, Math.floor(((z - B.z0) / (B.z1 - B.z0)) * GY));
    return colName(i) + (j + 1);
  };
  const dname = (d) => (window.MVPlan && MVPlan.DNAME ? MVPlan.DNAME[d] : DNAME[d]) || d;

  // ---------- state ----------
  let C = null; // the county (plan.js)
  let scene = null, root = null, surface = null, bcv = null, rcv = null, bctx = null, rctx = null;
  let opened = false, openSeq = 0, pushed = 0, skipPop = false, mode = 'mini', opener = null, pageMode = false, loaded = false, loading = null;
  let W = 0, Hh = 0, dpr = 1;
  const V = { cx: 0, cz: 600, k: 0.1 };
  let fitK = 0.02, baseDirty = true, lastFrame = 0, raf = 0, hoverId = null, wash = -1, lastFp = null;
  let drawn = [], stat = { paths: 0, failures: 0 }, footprint = null, card = null, cardRef = null;
  let cardFrom = null, heldPin = null, pinListAt = 0; // the list button a card was opened from, the pin picked in the list (its key), and when the list was last checked
  const ctl = []; // mounted controls
  let ctlState = { district: null, footprint: null };
  let roadIdx = null, bldGrid = null, gridDone = false, nameCache = new Map();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sx = (x) => (x - V.cx) * V.k + W / 2, sy = (z) => (z - V.cz) * V.k + Hh / 2;
  const wx = (px) => (px - W / 2) / V.k + V.cx, wz = (py) => (py - Hh / 2) / V.k + V.cz;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const H = () => window.H, App = () => window.App || {};

  // ---------- styles (injected: the page's index.html stays untouched) ----------
  function injectCSS() {
    if (document.getElementById('mv-map-css')) return;
    const s = el('style'); s.id = 'mv-map-css';
    s.textContent = `
.mv-sheet { position:absolute; inset:0; z-index:20; background:${TABLE}; overflow:hidden; font-family:${UI}; color:${INK}; cursor:grab; touch-action:none; user-select:none; -webkit-user-select:none; }
.mv-sheet[hidden] { display:none; }
.mv-sheet.mv-drag { cursor:grabbing; } .mv-sheet.mv-hit { cursor:pointer; }
.mv-sheet canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
.mv-surface { position:absolute; inset:0; outline:none; }
.mv-surface:focus-visible { outline:3px solid var(--blue,#1F5AF0); outline-offset:-3px; }
.mv-wash { position:absolute; inset:0; background:#5D7393; opacity:0; pointer-events:none; mix-blend-mode:multiply; }
.mv-ui { position:absolute; z-index:2; cursor:default; touch-action:manipulation; user-select:text; -webkit-user-select:text; }
.mv-btn { min-width:44px; min-height:44px; border:1px solid var(--line,#DDE2EA); border-radius:12px; background:#fff; color:${INK}; font:600 15px ${UI}; display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:0 12px; cursor:pointer; box-shadow:var(--shadow,0 1px 2px rgba(14,27,46,.06),0 6px 20px rgba(14,27,46,.08)); }
.mv-btn:hover { background:#F3F5F8; } .mv-btn:focus-visible { outline:3px solid var(--blue,#1F5AF0); outline-offset:2px; }
.mv-btn.sq { padding:0; width:44px; font-size:22px; line-height:1; }
.mv-title { left:12px; top:12px; max-width:calc(100% - 150px); background:${PAPER}; border:1px solid var(--line,#DDE2EA); border-radius:12px; padding:8px 12px; box-shadow:var(--shadow); }
.mv-title h2 { margin:0; font:700 15px/1.2 ${UI}; letter-spacing:.01em; }
.mv-title p { margin:2px 0 0; font:600 10.5px/1.3 ${UI}; letter-spacing:.12em; text-transform:uppercase; color:${INK2}; }
.mv-tools { right:12px; top:12px; display:flex; flex-direction:column; gap:8px; align-items:flex-end; }
.mv-tools .zoom { display:flex; flex-direction:column; gap:0; border-radius:12px; box-shadow:var(--shadow); }
.mv-tools .zoom .mv-btn { box-shadow:none; border-radius:0; }
.mv-tools .zoom .mv-btn:first-child { border-radius:12px 12px 0 0; } .mv-tools .zoom .mv-btn:last-child { border-radius:0 0 12px 12px; }
.mv-tools .zoom .mv-btn + .mv-btn { border-top:0; }
.mv-key { left:12px; bottom:12px; max-width:min(420px, calc(100% - 24px)); background:${PAPER}; border:1px solid var(--line,#DDE2EA); border-radius:12px; box-shadow:var(--shadow); font-size:12.5px; }
.mv-key summary { list-style:none; cursor:pointer; min-height:44px; display:flex; align-items:center; gap:8px; padding:0 14px; font:700 11.5px ${UI}; letter-spacing:.16em; text-transform:uppercase; }
.mv-key summary::-webkit-details-marker { display:none; }
.mv-key summary:focus-visible { outline:3px solid var(--blue,#1F5AF0); outline-offset:-3px; border-radius:12px; }
.mv-key summary::after { content:'+'; margin-left:auto; font-size:16px; } .mv-key[open] summary::after { content:'−'; }
.mv-key .kb { display:grid; grid-template-columns:1fr 1fr; gap:4px 18px; padding:2px 14px 12px; max-height:min(52vh, 360px); overflow:auto; overscroll-behavior:contain; }
.mv-key .kb > div { display:flex; align-items:center; gap:8px; min-height:20px; white-space:nowrap; }
.mv-key .kb svg { flex:none; }
.mv-key h3 { grid-column:1 / -1; margin:6px 0 0; font:700 10.5px ${UI}; letter-spacing:.16em; text-transform:uppercase; color:${INK2}; }
@media (max-width:520px) { .mv-key .kb { grid-template-columns:1fr; } }
.mv-note { right:12px; bottom:12px; font:600 11px ${UI}; letter-spacing:.1em; text-transform:uppercase; color:${INK2}; background:${PAPER}; border:1px solid var(--line,#DDE2EA); border-radius:10px; padding:7px 10px; display:flex; gap:10px; align-items:center; pointer-events:none; }
.mv-note svg { flex:none; }
body.mv-open .sndwrap { z-index:25; } body.mv-open .mv-note { right:112px; }
@media (max-width:520px) { body.mv-open .mv-note { right:64px; } .mv-note svg { display:none; } }
.mv-load { left:50%; top:50%; transform:translate(-50%,-50%); background:${PAPER}; border:1px solid var(--line,#DDE2EA); border-radius:12px; padding:12px 16px; font:600 14px ${UI}; box-shadow:var(--shadow); }
.mv-card { width:272px; max-width:calc(100% - 16px); background:#fff; border:1px solid var(--line,#DDE2EA); border-radius:12px; box-shadow:0 10px 30px rgba(14,27,46,.22); padding:12px 14px 12px; }
.mv-card h3 { margin:0 28px 2px 0; font:700 15px/1.25 ${UI}; overflow-wrap:anywhere; }
.mv-card p { margin:2px 0 0; font:400 13px/1.4 ${UI}; color:${INK2}; overflow-wrap:anywhere; }
.mv-card .row { display:flex; gap:8px; margin-top:10px; flex-wrap:wrap; }
.mv-card .row .mv-btn { flex:1 1 auto; font-size:14px; }
.mv-card .mv-btn.pri { background:${INK}; color:#fff; border-color:${INK}; } .mv-card .mv-btn.pri:hover { background:#1c2e49; }
.mv-card .x { position:absolute; right:2px; top:2px; border:0; box-shadow:none; background:transparent; font-size:20px; }
.mv-places { position:absolute; width:1px; height:1px; margin:-1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
/* listed for screen readers; shown as a panel while a keyboard is in it, so its focus is visible */
.mv-places:focus-within { width:auto; height:auto; margin:0; clip:auto; overflow:auto; white-space:normal; left:12px; top:84px; max-width:min(320px, calc(100% - 24px)); max-height:calc(100% - 168px); padding:8px 12px; background:${PAPER}; border:1px solid ${INK}; border-radius:12px; z-index:7; }
.mv-places:focus-within h3 { margin:8px 0 4px; font:600 11px/1.3 ${UI}; letter-spacing:.08em; text-transform:uppercase; color:${INK2}; }
.mv-places:focus-within button { display:block; width:100%; min-height:36px; text-align:left; background:transparent; border:0; border-radius:8px; font:400 14px/1.3 ${UI}; color:${INK}; cursor:pointer; }
.mv-places:focus-within button:focus-visible { outline:2px solid ${ORANGE}; outline-offset:-2px; }
.mv-places ul { list-style:none; margin:0; padding:0; }
.mv-places:focus-within .none { font:400 14px/1.3 ${UI}; color:${INK2}; padding:4px 6px; }
/* the control: the Miniature's button, Full scale's thumbnail */
.mv-mapcard { background:var(--surface,#fff); border-radius:var(--r,12px); box-shadow:var(--shadow); padding:4px; display:flex; }
.mv-mapbtn { width:44px; height:44px; padding:0; border:1px solid var(--ctrl,#7D8797); border-radius:10px; background:#fff; color:${INK}; cursor:pointer; display:grid; place-items:center; }
.mv-mapbtn:hover { background:var(--page,#F3F5F8); } .mv-mapbtn:focus-visible, .mv-thumb:focus-visible { outline:3px solid var(--blue,#1F5AF0); outline-offset:2px; }
.mv-thumb svg { position:absolute; inset:0; width:100%; height:100%; }
.mv-thumb { position:relative; display:block; width:180px; padding:0; border:1px solid var(--line,#DDE2EA); border-radius:12px; background:${PAPER}; box-shadow:var(--shadow); cursor:pointer; overflow:hidden; }
.mv-thumb canvas { display:block; width:100%; height:auto; }
.mv-thumb .exp { position:absolute; right:4px; bottom:4px; width:22px; height:22px; border-radius:6px; background:rgba(251,249,244,.92); border:1px solid var(--line,#DDE2EA); display:grid; place-items:center; font:700 14px/1 ${UI}; color:${INK}; }
.mv-3doff { display:inline-flex; align-items:center; min-height:34px; padding:0 12px; border:1px solid var(--line,#DDE2EA); border-radius:10px; background:#fff; color:${INK2}; font:600 13px ${UI}; }
body.mv-page #scene { cursor:default; }
body.mv-page .findwrap[data-v] { z-index:24; top:76px; left:max(14px, env(safe-area-inset-left)); } /* with no 3D the map is the page: Find lies on it, under its title */
body.mv-page .mv-places:focus-within { top:132px; }
`;
    document.head.appendChild(s);
  }

  // ---------- plan indexes (once the plan has loaded) ----------
  const ROAD_CLS = {
    // kind → [draw order, min zoom (px per metre) to show, min fill px, ink casing?]
    section: [0, 0.09], county: [1, 0.018], service: [2, 0.4], court: [2, 0.4], street: [3, 0.1], loop: [3, 0.1], avenue: [4, 0.06],
    arterial: [5, 0.03], boulevard: [5, 0.03], state: [6, 0], route: [6, 0], toll: [7, 0], ramp: [8, 0.03], spur: [8, 0], interstate: [9, 0],
  };
  const ROAD_STYLE = [
    { cas: 'rgba(14,27,46,.30)', fill: null, min: 0.8, ex: 0 },        // section roads: faint grid lines, only once zoomed in (from k 0.09) so they don't double the index grid
    { cas: 'rgba(14,27,46,.62)', fill: null, min: 1.1, ex: 0 },        // county roads
    { cas: INK, fill: PAPER, min: 0.9, ex: 1.2 },                      // courts, service roads
    { cas: INK, fill: PAPER, min: 1.0, ex: 1.4 },                      // streets, loops
    { cas: INK, fill: PAPER, min: 1.4, ex: 1.6 },                      // avenues
    { cas: INK, fill: PAPER, min: 1.8, ex: 1.8 },                      // arterials
    { cas: INK, fill: '#F6E3B4', min: 2, ex: 1.8 },                    // state roads, Route 9
    { cas: INK, fill: '#E3A53B', min: 2.6, ex: 2 },                    // toll parkway
    { cas: INK, fill: RED, min: 3, ex: 2 },                            // the spur
    { cas: INK, fill: RED, min: 3.4, ex: 2 },                          // the interstate
  ];
  function indexPlan() {
    if (roadIdx) return;
    const groups = ROAD_STYLE.map(() => []);
    for (const r of C.roads) {
      const ci = (ROAD_CLS[r.kind] || [3])[0];
      let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
      for (const p of r.pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < z0) z0 = p[1]; if (p[1] > z1) z1 = p[1]; }
      const o = { r, ci, x0, z0, x1, z1, len: 0 };
      for (let i = 1; i < r.pts.length; i++) o.len += Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]);
      groups[ci].push(o);
    }
    roadIdx = groups;
  }
  // record-bearing buildings on a coarse grid (so a zoomed sheet draws and hits only the ones in view)
  const GC = 250;
  function indexBuildings() {
    if (gridDone || !MVPlan.addr) return;
    bldGrid = new Map();
    for (const b of MVPlan.addr.bld.values()) {
      const key = Math.floor(b.x / GC) + '_' + Math.floor(b.z / GC);
      (bldGrid.get(key) || bldGrid.set(key, []).get(key)).push(b);
    }
    gridDone = true; baseDirty = true;
  }
  function eachBld(x0, z0, x1, z1, fn) {
    if (!bldGrid) return;
    for (let i = Math.floor(x0 / GC); i <= Math.floor(x1 / GC); i++) for (let j = Math.floor(z0 / GC); j <= Math.floor(z1 / GC); j++) {
      const l = bldGrid.get(i + '_' + j); if (l) for (const b of l) if (b.x >= x0 && b.x <= x1 && b.z >= z0 && b.z <= z1) fn(b);
    }
  }

  // ---------- drawing helpers ----------
  const poly = (c, pts) => { c.moveTo(sx(pts[0][0]), sy(pts[0][1])); for (let i = 1; i < pts.length; i++) c.lineTo(sx(pts[i][0]), sy(pts[i][1])); };
  const width = (c, text) => { const k = c.font + '|' + text + '|' + (c.letterSpacing || ''); let w = nameCache.get(k); if (w == null) { w = c.measureText(text).width; if (nameCache.size > 4000) nameCache.clear(); nameCache.set(k, w); } return w; };
  const setSpacing = (c, px) => { if ('letterSpacing' in c) c.letterSpacing = px + 'px'; };
  function halo(c, text, x, y, fill, w = 3.2) { c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = PAPER; c.strokeText(text, x, y); c.fillStyle = fill; c.fillText(text, x, y); }
  const P_nbAt = (x, z) => (window.MVPlan && MVPlan.neighbourhoodAt ? MVPlan.neighbourhoodAt(x, z) : null);
  let placed = [];
  const freeBox = (x0, y0, x1, y1) => { for (const b of placed) if (x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]) return false; return true; };
  const claim = (x0, y0, x1, y1) => placed.push([x0, y0, x1, y1]);
  const inView = (x0, z0, x1, z1, pad = 0) => sx(x1) >= -pad && sx(x0) <= W + pad && sy(z1) >= -pad && sy(z0) <= Hh + pad;

  // text along a road: upright, at a few places, never over another label
  function roadLabel(c, o, text, size, weight, colour, repeat) {
    c.font = `${weight} ${size}px ${UI}`; setSpacing(c, 0.4);
    const tw = width(c, text), P = o.r.pts, S = [];
    for (const p of P) S.push([sx(p[0]), sy(p[1])]);
    const cum = [0]; for (let i = 1; i < S.length; i++) cum.push(cum[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
    const total = cum[cum.length - 1]; if (total < tw + 26) return;
    const at = (s) => { let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [S[i - 1][0] + (S[i][0] - S[i - 1][0]) * t, S[i - 1][1] + (S[i][1] - S[i - 1][1]) * t]; };
    const cand = []; if (repeat) for (let s = tw / 2 + 14 + ((o.len * 7) % repeat); s < total - tw / 2 - 10; s += repeat) cand.push(s); else cand.push(total * 0.5, total * 0.25, total * 0.75);
    for (const s of cand) {
      const a = at(s - tw / 2), b = at(s + tw / 2), m = at(s);
      if (m[0] < 6 || m[0] > W - 6 || m[1] < 6 || m[1] > Hh - 6) continue;
      if (Math.hypot(m[0] - (a[0] + b[0]) / 2, m[1] - (a[1] + b[1]) / 2) > 5) continue; // too bendy
      let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
      const hw = Math.abs(Math.cos(ang)) * tw / 2 + Math.abs(Math.sin(ang)) * size, hh = Math.abs(Math.sin(ang)) * tw / 2 + Math.abs(Math.cos(ang)) * size;
      if (!freeBox(m[0] - hw, m[1] - hh, m[0] + hw, m[1] + hh)) continue;
      claim(m[0] - hw, m[1] - hh, m[0] + hw, m[1] + hh);
      c.save(); c.translate(m[0], m[1]); c.rotate(ang); c.textAlign = 'center'; c.textBaseline = 'middle';
      halo(c, text, 0, 0, colour, 3.4); c.restore();
      if (!repeat) return;
    }
  }

  // ---------- the base map (redrawn only when the view changes) ----------
  function drawBase() {
    const c = bctx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = TABLE; c.fillRect(0, 0, W, Hh);
    if (!C) return;
    const k = V.k, B = C.bounds, vx0 = wx(-20), vx1 = wx(W + 20), vz0 = wz(-20), vz1 = wz(Hh + 20);
    placed = [];
    // the sheet: paper with a soft shadow, a double neatline
    const X0 = sx(B.x0), Y0 = sy(B.z0), X1 = sx(B.x1), Y1 = sy(B.z1);
    c.fillStyle = 'rgba(14,27,46,.10)'; c.fillRect(X0 + 3, Y0 + 5, X1 - X0, Y1 - Y0);
    c.fillStyle = PAPER; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    c.save(); c.beginPath(); c.rect(X0, Y0, X1 - X0, Y1 - Y0); c.clip();
    // fields and woodlots, lightly
    c.fillStyle = FIELD; c.globalAlpha = 0.7; c.beginPath();
    for (const f of C.fields) { const x0 = f.x - f.w / 2, z0 = f.z - f.d / 2; if (x0 > vx1 || x0 + f.w < vx0 || z0 > vz1 || z0 + f.d < vz0) continue; c.rect(sx(x0), sy(z0), f.w * k + 0.5, f.d * k + 0.5); } // the plan gives a field by its middle
    c.fill(); c.globalAlpha = 1;
    c.fillStyle = WOOD; c.beginPath();
    for (const w of C.woodlots) { if (w.x + w.r < vx0 || w.x - w.r > vx1 || w.z + w.r < vz0 || w.z - w.r > vz1) continue; c.moveTo(sx(w.x) + w.r * k, sy(w.z)); c.arc(sx(w.x), sy(w.z), Math.max(1.5, w.r * k), 0, 7); }
    c.fill();
    // districts: Downtown rose, the other built-up districts a warm tint, outlines dashed
    for (const d of C.districts) {
      if (d.minus) continue;
      c.fillStyle = d.id === 'D1' ? ROSE : '#F3EDDF'; c.beginPath(); for (const p of d.outline) { poly(c, p); c.closePath(); } c.fill();
    }
    // parks
    c.fillStyle = WOOD; c.strokeStyle = 'rgba(14,27,46,.35)'; c.lineWidth = 0.8;
    for (const p of C.parks) { c.beginPath(); poly(c, p.polygon); c.closePath(); c.fill(); c.stroke(); }
    // neighbourhood and district outlines
    c.setLineDash([2, 3]); c.strokeStyle = 'rgba(14,27,46,.38)'; c.lineWidth = 1;
    if (k >= 0.045) for (const n of C.neighbourhoods) { if (n.name === 'Open country') continue; c.beginPath(); for (const p of n.outline) { poly(c, p); c.closePath(); } c.stroke(); }
    c.setLineDash([7, 4]); c.strokeStyle = 'rgba(14,27,46,.7)'; c.lineWidth = 1.3;
    for (const d of C.districts) { if (d.minus) continue; c.beginPath(); for (const p of d.outline) { poly(c, p); c.closePath(); } c.stroke(); }
    c.setLineDash([]);
    // the index grid's lines (Jason's choice B, Dec 16): thin blue-grey hairlines across the land, under the water, rail and roads,
    // in the night wash's colour so they don't read as the grey section roads
    { const cw = (X1 - X0) / GX, ch = (Y1 - Y0) / GY; c.strokeStyle = 'rgba(93,115,147,.42)'; c.lineWidth = 0.8; c.beginPath();
      for (let i = 1; i < GX; i++) { const x = Math.round(X0 + i * cw) + 0.5; c.moveTo(x, Y0); c.lineTo(x, Y1); }
      for (let j = 1; j < GY; j++) { const y = Math.round(Y0 + j * ch) + 0.5; c.moveTo(X0, y); c.lineTo(X1, y); }
      c.stroke(); }
    // water: the river and the creek, then the rail line
    // floodplains (plan-v2: Brannock Run's, at Larkin's west end) as a faint tint under the water
    c.fillStyle = 'rgba(47,109,176,.13)'; for (const f of C.floodplains || []) { c.beginPath(); poly(c, f.polygon); c.closePath(); c.fill(); }
    for (const w of C.water) {
      if (w.kind === 'reservoir') { c.beginPath(); poly(c, w.pts); c.closePath(); c.fillStyle = WATER; c.fill(); c.strokeStyle = BLUE; c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke(); continue; }
      const real = w.half_width * 2 * k;
      c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); poly(c, w.pts);
      if (real < 3) { c.strokeStyle = BLUE; c.lineWidth = Math.max(1.4, real); c.stroke(); }
      else { c.strokeStyle = BLUE; c.lineWidth = real + 2; c.stroke(); c.strokeStyle = WATER; c.lineWidth = real; c.stroke(); }
    }
    for (const r of C.rail) {
      c.beginPath(); poly(c, r.pts); c.lineCap = 'butt';
      if (r.kind === 'railbed') { c.strokeStyle = 'rgba(14,27,46,.45)'; c.lineWidth = 1; c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]); continue; }
      c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); c.lineWidth = 6; c.setLineDash([1.4, 5.2]); c.stroke(); c.setLineDash([]);
    }
    // the airfield runway
    const rw = C.airfield && C.airfield.runway;
    if (rw) {
      const [a, b] = rw.ends, wpx = Math.max(3.5, rw.width * k * 1.2);
      c.lineCap = 'butt'; c.beginPath(); c.moveTo(sx(a[0]), sy(a[1])); c.lineTo(sx(b[0]), sy(b[1])); c.strokeStyle = INK; c.lineWidth = wpx + 2; c.stroke(); c.strokeStyle = '#D9D3C4'; c.lineWidth = wpx; c.stroke();
      if (wpx > 6) { c.setLineDash([6, 6]); c.strokeStyle = INK2; c.lineWidth = 1; c.stroke(); c.setLineDash([]); }
    }
    // roads: every casing first, then every fill, so crossings merge
    indexPlan();
    const vis = ROAD_STYLE.map(() => []);
    for (let ci = 0; ci < roadIdx.length; ci++) {
      for (const o of roadIdx[ci]) {
        const kd = o.r.kind; if (k < (ROAD_CLS[kd] || ROAD_CLS.street)[1]) continue;
        if (o.x1 < vx0 || o.x0 > vx1 || o.z1 < vz0 || o.z0 > vz1) continue;
        vis[ci].push(o);
      }
    }
    const paths = vis.map((list) => { const p = new Path2D(); for (const o of list) { const P = o.r.pts; p.moveTo(sx(P[0][0]), sy(P[0][1])); for (let i = 1; i < P.length; i++) p.lineTo(sx(P[i][0]), sy(P[i][1])); } return p; });
    // roads of a class share a width (their real width, floored): use the widest real width of the class
    const wOf = (ci) => { let hw = 0; for (const o of vis[ci]) hw = Math.max(hw, o.r.half_width); return hw * 2 * k; };
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let ci = 0; ci < paths.length; ci++) {
      if (!vis[ci].length) continue; const st = ROAD_STYLE[ci], real = wOf(ci);
      c.strokeStyle = st.cas; c.lineWidth = st.fill ? Math.max(st.min, real) + st.ex : Math.max(st.min, real); c.stroke(paths[ci]);
    }
    for (let ci = 0; ci < paths.length; ci++) {
      if (!vis[ci].length) continue; const st = ROAD_STYLE[ci], real = wOf(ci);
      if (!st.fill) continue; const fw = Math.max(st.min, real);
      if (ci <= 5 && real + st.ex < 3.2) continue; // too thin for a paper centre: the ink line stands alone
      c.strokeStyle = st.fill; c.lineWidth = fw; c.stroke(paths[ci]);
    }
    // the toll plaza: a bar across the parkway
    const tp = C.toll_plaza;
    if (tp && k >= 0.08) {
      const dx = tp.travel_dir[0], dz = tp.travel_dir[1], L = Math.max(12, 30 * k), x = sx(tp.x), y = sy(tp.z);
      c.lineCap = 'butt'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x - dz * L, y + dx * L); c.lineTo(x + dz * L, y - dx * L); c.stroke();
    }
    // the county line (the plan marks it for the sheet and the thumbnail)
    const cl = C.county_line;
    if (cl) { c.setLineDash([10, 5, 2, 5]); c.strokeStyle = 'rgba(14,27,46,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(sx(cl.x), sy(cl.z0)); c.lineTo(sx(cl.x), sy(cl.z1)); c.stroke(); c.setLineDash([]); }
    // buildings that hold records: dots once there is room for them
    if (k >= 0.3 && bldGrid) {
      const big = k >= 1.0;
      eachBld(vx0, vz0, vx1, vz1, (b) => {
        const x = sx(b.x), y = sy(b.z), r = big ? 3.2 : 2.2;
        if (b.orgs.length) { c.fillStyle = '#E4DDCD'; c.strokeStyle = INK; c.lineWidth = 1; c.fillRect(x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2); c.strokeRect(x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2); }
        else { c.fillStyle = INK; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
      });
    }
    c.restore();
    // landmarks: a square for the places the day touches, a ring for scenery
    c.lineWidth = 1.3;
    const lmShown = [], markBoxes = [];
    for (const l of C.landmarks) {
      const solid = l.org !== 'scenery', mk = solid ? 0.08 : 0.22; if (k < mk) continue;
      if (l.x < vx0 || l.x > vx1 || l.z < vz0 || l.z > vz1) continue;
      if (tp && /toll plaza/i.test(l.name) && Math.hypot(l.x - tp.x, l.z - tp.z) < 80) { lmShown.push(l); continue; }
      const x = sx(l.x), y = sy(l.z);
      c.fillStyle = PAPER; c.strokeStyle = INK;
      if (solid) { c.beginPath(); c.rect(x - 4.5, y - 4.5, 9, 9); c.fill(); c.stroke(); c.fillStyle = INK; c.fillRect(x - 2.2, y - 2.2, 4.4, 4.4); }
      else { c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); c.stroke(); }
      lmShown.push(l); markBoxes.push([x - 6, y - 6, x + 6, y + 6]);
    }
    // names, in order of rank: districts, big roads, neighbourhoods, avenues, landmarks, streets
    c.textBaseline = 'middle'; c.textAlign = 'center';
    if (k < 0.3) for (const d of Object.values(MVPlan.districts)) {
      const [x, z] = DC[d.id] || d.centre || [0, 0]; if (!inView(x, z, x, z, 200)) continue;
      c.font = `600 ${d.id === 'D6' ? 15 : 12.5}px ${UI}`; setSpacing(c, d.id === 'D6' ? 7 : 4); const t = d.name.toUpperCase(), tw = width(c, t);
      const bw = (d.bbox.x1 - d.bbox.x0) * k; if (tw > bw * 1.8 && d.id !== 'D6') continue;
      const X = sx(x); let Y = sy(z), at = null; // its own spot first, then a little above or below it
      for (const dy of [0, -22, 22, -44, 44]) if (freeBox(X - tw / 2, Y + dy - 9, X + tw / 2, Y + dy + 9)) { at = Y + dy; break; }
      if (at == null) continue; claim(X - tw / 2, at - 9, X + tw / 2, at + 9);
      halo(c, t, X, at, INK, 4);
    }
    for (const b of markBoxes) claim(b[0], b[1], b[2], b[3]); // no name is set over a landmark's square or ring
    const waterNames = k >= 0.012;
    if (waterNames) for (const w of C.water) {
      if (!w.name) continue; // the unnamed tributary
      if (w.kind === 'reservoir') { // the reservoir's name sits on it when it is big enough, else beside it
        if (k < 0.03) continue; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of w.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
        c.font = `500 12px ${UI}`; setSpacing(c, 0.4); const tw = width(c, w.name), X = sx((x0 + x1) / 2), Y = sy((z0 + z1) / 2), inside = tw < (x1 - x0) * k - 6, ty = inside ? Y : sy(z1) + 12;
        if (!freeBox(X - tw / 2, ty - 8, X + tw / 2, ty + 8)) continue; claim(X - tw / 2, ty - 8, X + tw / 2, ty + 8); halo(c, w.name, X, ty, '#245C99', 3.4); continue;
      }
      roadLabel(c, { r: w, len: 5000 }, w.name, 12, 500, '#245C99', 520);
    }
    for (const ci of [9, 8, 7, 6]) for (const o of vis[ci]) { if (o.r.name) roadLabel(c, o, o.r.name, ci >= 7 ? 11.5 : 11, 700, INK, 420); }
    c.font = `600 10.5px ${UI}`; setSpacing(c, 0.6);
    // a neighbourhood's name sits at its centre on a paper plate (so the streets under it do not strike it through); if that spot is taken by a
    // name, a landmark or a big road's label it tries a few places round it, and is left off rather than set over another name
    if (k >= 0.045) for (const d of Object.values(MVPlan.districts)) for (const n of d.neighbourhoods) {
      if (n.name === 'Open country' || n.name === 'Downtown') continue;
      const X = sx(n.centre[0]), Y = sy(n.centre[1]); if (X < 0 || X > W || Y < 0 || Y > Hh) continue;
      const t = n.name.toUpperCase(), tw = width(c, t), bw = (n.bbox.x1 - n.bbox.x0) * k; if (tw > bw * 1.35 || k > 1.4) continue;
      const step = Math.max(14, Math.min(tw * 0.35, 40));
      const cands = [[0, 0], [0, -step], [0, step], [-step, 0], [step, 0], [-step, -step], [step, step], [step, -step], [-step, step]];
      for (const [dx, dy] of cands) {
        const px = X + dx, py = Y + dy;
        if (!(px - tw / 2 > 4 && px + tw / 2 < W - 4 && py > 8 && py < Hh - 8)) continue;
        if (dx || dy) { const nb = P_nbAt(wx(px), wz(py)); if (nb !== n) continue; } // a moved name stays inside its own neighbourhood
        if (!freeBox(px - tw / 2 - 3, py - 9, px + tw / 2 + 3, py + 9)) continue;
        claim(px - tw / 2 - 3, py - 9, px + tw / 2 + 3, py + 9);
        c.fillStyle = 'rgba(251,249,244,.82)'; c.beginPath(); c.roundRect ? c.roundRect(px - tw / 2 - 3, py - 8, tw + 6, 16, 4) : c.rect(px - tw / 2 - 3, py - 8, tw + 6, 16); c.fill();
        halo(c, t, px, py, '#4A5568', 3.4); break;
      }
    }
    for (const ci of [5, 4]) if (k >= (ci === 5 ? 0.04 : 0.2)) for (const o of vis[ci]) if (o.r.name) roadLabel(c, o, o.r.name, 10, 600, INK, 380);
    // landmark names
    c.font = `500 10.5px ${UI}`; setSpacing(c, 0.2);
    for (const l of lmShown) {
      if (k < (l.org === 'scenery' ? 0.9 : 0.35)) continue;
      let t = l.name; if (t.length > 32) t = t.slice(0, 31) + '…';
      const X = sx(l.x) + 8, Y = sy(l.z), tw = width(c, t);
      if (!freeBox(X - 2, Y - 8, X + tw + 2, Y + 8)) continue; claim(X - 2, Y - 8, X + tw + 2, Y + 8);
      c.textAlign = 'left'; halo(c, t, X, Y, INK, 3.4);
    }
    c.textAlign = 'center';
    if (k >= 0.5) for (const ci of [3, 2, 1]) if (k >= (ci === 3 ? 0.5 : ci === 2 ? 1.3 : 0.5)) for (const o of vis[ci]) if (o.r.name && (ci !== 1 || o.len > 2000)) roadLabel(c, o, o.r.name, ci === 2 ? 8.5 : 9.5, 500, '#2A3547', 0);
    // the frame
    c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(X0 + 0.5, Y0 + 0.5, X1 - X0 - 1, Y1 - Y0 - 1);
    c.lineWidth = 0.7; c.strokeRect(X0 - 5.5, Y0 - 5.5, X1 - X0 + 11, Y1 - Y0 + 11);
    drawIndex(c, X0, Y0, X1, Y1);
    baseDirty = false;
  }

  // The index: ticks outward from the outer frame line at every square, and the letters and numbers in the margin beyond them.
  // When the margin is off screen (zoomed in), the letters stay pinned in a thin paper strip on the screen's top and left
  // edges, above the sheet's own cards (which start 12 px in), so the square under any point can always be read.
  const IDX = { tick: 5, gap: 13, strip: 15 };
  function drawIndex(c, X0, Y0, X1, Y1) {
    const cw = (X1 - X0) / GX, ch = (Y1 - Y0) / GY, o = 5.5, small = cw < 15;
    c.strokeStyle = INK; c.lineWidth = 0.8; c.beginPath();
    for (let i = 0; i <= GX; i++) { const x = Math.round(X0 + i * cw) + 0.5; c.moveTo(x, Y0 - o); c.lineTo(x, Y0 - o - IDX.tick); c.moveTo(x, Y1 + o); c.lineTo(x, Y1 + o + IDX.tick); }
    for (let j = 0; j <= GY; j++) { const y = Math.round(Y0 + j * ch) + 0.5; c.moveTo(X0 - o, y); c.lineTo(X0 - o - IDX.tick, y); c.moveTo(X1 + o, y); c.lineTo(X1 + o + IDX.tick, y); }
    c.stroke();
    const fs = small ? 8 : 10;
    c.font = `500 ${fs}px ${UI}`; c.fillStyle = INK2; c.textAlign = 'center'; c.textBaseline = 'middle'; setSpacing(c, 0);
    const pinTop = Y0 - o - IDX.gap < IDX.strip, pinLeft = X0 - o - IDX.gap < IDX.strip;
    // the letters in the margin, top and bottom; the numbers left and right
    const ty = Y0 - o - IDX.gap + 2, by = Y1 + o + IDX.gap - 1, lx = X0 - o - IDX.gap + 1, rx = X1 + o + IDX.gap - 1;
    for (let i = 0; i < GX; i++) { const x = X0 + (i + 0.5) * cw; if (x < -20 || x > W + 20) continue; if (!pinTop) c.fillText(colName(i), x, ty); if (by < Hh + 10) c.fillText(colName(i), x, by); }
    for (let j = 0; j < GY; j++) { const y = Y0 + (j + 0.5) * ch; if (y < -20 || y > Hh + 20) continue; if (!pinLeft) c.fillText(String(j + 1), lx, y); if (rx < W + 10) c.fillText(String(j + 1), rx, y); }
    // pinned strips, when the sheet runs past the screen's top or left edge
    if (pinTop || pinLeft) {
      c.font = `600 10px ${UI}`; c.fillStyle = 'rgba(251,249,244,.92)';
      if (pinTop) c.fillRect(0, 0, W, IDX.strip);
      if (pinLeft) c.fillRect(0, 0, IDX.strip, Hh);
      c.strokeStyle = 'rgba(14,27,46,.25)'; c.lineWidth = 1; c.beginPath();
      if (pinTop) { c.moveTo(0, IDX.strip - 0.5); c.lineTo(W, IDX.strip - 0.5); }
      if (pinLeft) { c.moveTo(IDX.strip - 0.5, 0); c.lineTo(IDX.strip - 0.5, Hh); }
      c.stroke(); c.fillStyle = INK;
      if (pinTop) for (let i = 0; i < GX; i++) {
        const a = Math.max(X0 + i * cw, pinLeft ? IDX.strip : 0), b = Math.min(X0 + (i + 1) * cw, W); if (b - a < 9) continue;
        c.fillText(colName(i), (a + b) / 2, IDX.strip / 2 + 0.5);
        if (i > 0 && X0 + i * cw > a - 1) { c.fillRect(Math.round(X0 + i * cw), IDX.strip - 4, 1, 4); }
      }
      if (pinLeft) for (let j = 0; j < GY; j++) {
        const a = Math.max(Y0 + j * ch, pinTop ? IDX.strip : 0), b = Math.min(Y0 + (j + 1) * ch, Hh); if (b - a < 9) continue;
        c.fillText(String(j + 1), IDX.strip / 2, (a + b) / 2);
        if (j > 0 && Y0 + j * ch > a - 1) { c.fillRect(IDX.strip - 4, Math.round(Y0 + j * ch), 4, 1); }
      }
    }
    c.textBaseline = 'alphabetic';
  }

  // ---------- records and pins (every frame) ----------
  const dashOf = (kind) => { const s = H().DASH[H().REC[kind].dash]; return s ? s.split(' ').map(Number) : []; };
  function head(c, shape, x, y, r, col, bg) {
    c.fillStyle = col; c.strokeStyle = col; c.beginPath();
    if (shape === 'circle') { c.arc(x, y, r, 0, 7); c.fill(); }
    else if (shape === 'diamond') { c.moveTo(x, y - r * 1.25); c.lineTo(x + r * 1.25, y); c.lineTo(x, y + r * 1.25); c.lineTo(x - r * 1.25, y); c.closePath(); c.fill(); }
    else if (shape === 'square') { c.rect(x - r, y - r, r * 2, r * 2); c.fill(); }
    else if (shape === 'triangle') { c.moveTo(x, y - r * 1.3); c.lineTo(x + r * 1.2, y + r * 0.9); c.lineTo(x - r * 1.2, y + r * 0.9); c.closePath(); c.fill(); }
    else if (shape === 'ring') { c.lineWidth = 2; c.arc(x, y, r, 0, 7); if (bg) { c.fillStyle = bg; c.fill(); } c.stroke(); }
    else if (shape === 'x') { c.lineWidth = 2.6; c.lineCap = 'round'; c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); c.lineCap = 'butt'; }
  }
  // a record's path: a flat curve bowed to the left of travel, in plan metres
  function curve(e) {
    const [ax, az] = e.a, [bx, bz] = e.b, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
    if (L < 1) return null;
    const k = 0.22 * L; return { ax, az, bx, bz, cx: (ax + bx) / 2 + (-dz / L) * k, cz: (az + bz) / 2 + (dx / L) * k, L };
  }
  const cpt = (q, s) => { const u = 1 - s; return [sx(u * u * q.ax + 2 * u * s * q.cx + s * s * q.bx), sy(u * u * q.az + 2 * u * s * q.cz + s * s * q.bz)]; };
  function strokePart(c, q, s0, s1, col, w, dash, alpha) {
    if (s1 <= s0) return;
    const n = Math.max(3, Math.ceil((s1 - s0) * 48));
    c.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = cpt(q, s0 + ((s1 - s0) * i) / n); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.globalAlpha = alpha; c.lineCap = 'round'; c.lineJoin = 'round';
    c.setLineDash([]); c.strokeStyle = PAPER; c.lineWidth = w + 2.4; c.stroke();
    c.setLineDash(dash); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.stroke();
    c.setLineDash([]); c.globalAlpha = 1;
  }
  function drawFlight(c, F, S) {
    const Hn = H(), st = Hn.REC[F.kind]; if (!st) return false;
    const e = MVPlan.recordEnds(F.rec); if (!e) return false;
    const q = curve(e), stop = F.stop || 1, rm = S.rm, steady = F.steady || rm;
    const p0 = q ? [sx(q.ax), sy(q.az)] : [sx(e.b[0]), sy(e.b[1])], p1 = q ? [sx(q.bx), sy(q.bz)] : p0;
    // off the sheet altogether: not drawn
    const mx0 = Math.min(p0[0], p1[0], q ? sx(q.cx) : 1e9) - 40, mx1 = Math.max(p0[0], p1[0], q ? sx(q.cx) : -1e9) + 40, my0 = Math.min(p0[1], p1[1], q ? sy(q.cz) : 1e9) - 40, my1 = Math.max(p0[1], p1[1], q ? sy(q.cz) : -1e9) + 40;
    if (mx1 < 0 || mx0 > W || my1 < 0 || my0 > Hh) return false;
    const h = steady ? 9 : (S.animNow - F.born) / F.dur, hh = Math.min(h, stop), hov = hoverId === F.id, dim = hoverId && !hov ? 0.4 : 1;
    const w = 2.3 * st.w * (hov ? 1.7 : 1), dash = dashOf(F.kind), col = st.map;
    const landed = !steady && h > stop, ling = App().linger ? App().linger(F) : 0, L = 0.3;
    let fade = 1, mark = 0;
    if (landed) { fade = Math.max(0, 1 - (h - stop) / (F.kind === 'fail' ? 0.55 : L * 1.6)); mark = Math.max(fade, ling); }
    if (landed && mark <= 0 && !hov) return false;
    if (q) {
      if (steady) strokePart(c, q, 0, stop, col, w, dash, 0.95 * dim);
      else if (landed && hov) strokePart(c, q, 0, stop, col, w, dash, 0.75);
      else if (fade > 0 && !landed || (landed && fade > 0)) {
        strokePart(c, q, 0, hh, col, w * 0.8, dash, 0.28 * fade * dim);
        for (let i = 0; i < 6; i++) {
          const a = Math.max(0, hh - L + (L * i) / 6), b = Math.max(0, hh - L + (L * (i + 1)) / 6);
          if (b > a) strokePart(c, q, a, Math.min(b, hh), col, w, dash, ((i + 1) / 6) * fade * dim);
        }
      }
    }
    const at = (s) => (q ? cpt(q, s) : p0), pts = [];
    if (q) for (let i = 0; i <= 16; i++) pts.push(cpt(q, (stop * i) / 16)); else pts.push(p0);
    const put = (x, y, r, col2, shape, ring) => { c.fillStyle = PAPER; c.beginPath(); c.arc(x, y, r + 1.8, 0, 7); c.fill(); head(c, shape, x, y, r, col2, PAPER); };
    let endXY = at(stop);
    if (F.kind === 'fail' && (h >= stop || steady)) { const [x, y] = endXY; c.globalAlpha = (hov || steady ? 1 : fade) * dim; head(c, 'x', x, y, 5, col); c.globalAlpha = 1; } // once its path has gone, its place's flag stands for it
    else if (steady) { const [x, y] = endXY; c.globalAlpha = dim; put(x, y, 4.3, col, st.head); c.globalAlpha = 1; }
    else if (landed) { const [x, y] = endXY, r = hov ? 7.5 : 4.4 + 1.8 * fade; c.globalAlpha = (hov ? 1 : 0.9 * mark) * dim; put(x, y, r * 0.75, col, st.head); c.globalAlpha = 1; }
    else if (h >= 0) { const [x, y] = at(hh); endXY = [x, y]; c.globalAlpha = dim; put(x, y, hov ? 5.5 : 4.3, col, st.head); c.globalAlpha = 1; }
    // what can be pointed at is what is on the sheet: once its path has gone a record is only its end mark, and a failure is its place's flag
    const gone = landed && fade <= 0; if (!gone || F.kind !== 'fail') drawn.push({ F, pts: gone ? [endXY] : pts, end: endXY });
    return true;
  }
  let busPath = null;
  function pinCount(c, p, x, y) {
    c.font = `700 10px ${UI}`; c.textAlign = 'left'; c.textBaseline = 'middle'; setSpacing(c, 0);
    const t = String(p.recs.length); c.lineWidth = 3; c.strokeStyle = PAPER; c.lineJoin = 'round'; c.strokeText(t, x, y); c.fillStyle = PIN; c.fillText(t, x, y);
  }
  // A place's failures are a flag, small and plain until you zoom in and then full size with its count, as in the city (city/fail-marks.js); a missed bus's is the bus sign
  function drawPin(c, p, S) {
    const held = p.key === heldPin, x = sx(p.x), y = sy(p.z); if (!(held || p.vis > 0) || x < -20 || x > W + 20 || y < -20 || y > Hh + 20) return;
    const up = held ? 1 : MVFail.up(S, 'sheet', p, clamp((V.k - 0.3) / 0.1, 0, 1)); // a pin picked from the list stays up while it's picked
    const small = up < 0.5, s = 0.62 + 0.38 * up;
    c.globalAlpha = held ? 1 : p.vis * (up + (1 - up) * MVFail.mark(S, 'sheet', p)); if (c.globalAlpha < 0.02) { c.globalAlpha = 1; return; }
    if (held) { for (const [w, col] of [[6, PAPER], [3, ORANGE]]) { c.beginPath(); c.arc(x, y - 1, p.stop ? 18 : 15, 0, 7); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }
    if (p.stop) { // a missed bus: the bus sign, at its stop
      c.save(); c.translate(x, y - 1); c.scale(s, s);
      for (const [r, col] of [[12, PAPER], [10, PIN]]) { c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(-r, -r, 2 * r, 2 * r, r / 2) : c.rect(-r, -r, 2 * r, 2 * r); c.fill(); }
      c.fillStyle = PAPER; c.fill(busPath || (busPath = new Path2D(MVPlan.BUS_PATH))); c.restore();
      if (!small) pinCount(c, p, x + 14, y);
      c.globalAlpha = 1; return;
    }
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [w, pole, cloth] of [[4, PAPER, PAPER], [0, '#5B6675', PIN]]) { // a paper edge first, then the flag
      c.strokeStyle = pole; c.lineWidth = 1.8 + w; c.beginPath(); c.moveTo(-5, 9); c.lineTo(-5, -8.5); c.stroke();
      c.beginPath(); c.moveTo(-4.4, -9); c.lineTo(9, -9); c.lineTo(6.4, -4.6); c.lineTo(9, -0.2); c.lineTo(-4.4, -0.2); c.closePath(); if (w) { c.lineWidth = w; c.stroke(); } c.fillStyle = cloth; c.fill();
    }
    c.restore(); if (!small) pinCount(c, p, x + 12, y - 4);
    c.globalAlpha = 1;
  }
  function drawRecords(S) {
    const c = rctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Hh);
    drawn = []; stat.paths = 0;
    if (!C || !MVPlan.addr || !H() || !H().records) { stat.failures = 0; return; }
    const pins = MVPlan.syncPins(S); let f = 0;
    MVFail.tick(S, 'sheet', pins, (p) => { const x = sx(p.x), y = sy(p.z); return x > 20 && x < W - 20 && y > 40 && y < Hh - 20; });
    for (const p of pins.values()) { f += p.recs.length; drawPin(c, p, S); }
    stat.failures = f;
    const fl = S.flights || [];
    if (hoverId && !fl.some((F) => F.id === hoverId)) { hoverId = null; root.classList.remove('mv-hit'); } // the record under a resting pointer has ended: the others go back to full strength
    for (const F of fl) if (F.id !== hoverId && drawFlight(c, F, S)) stat.paths++;
    const hf = hoverId && fl.find((F) => F.id === hoverId); if (hf && drawFlight(c, hf, S)) stat.paths++;
    // where the camera is looking (the footprint), in the camera's orange
    if (footprint && !pageMode) {
      c.beginPath(); footprint.forEach((p, i) => { const x = sx(p[0]), y = sy(p[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
      c.fillStyle = 'rgba(232,113,10,.14)'; c.fill(); c.strokeStyle = ORANGE; c.lineWidth = 2.2; c.setLineDash([]); c.stroke();
    }
  }

  // ---------- the loop ----------
  function frame(S) {
    if (!opened || !rctx) return;
    lastFrame = performance.now();
    S = S || App().S; if (!S) return;
    if (baseDirty) drawBase();
    drawRecords(S);
    const now = performance.now(); if (now - pinListAt > 1000) { pinListAt = now; syncPinList(); }
    const wsh = clamp(((S.dark || 0) - 0.25) / 0.5, 0, 1) * 0.3;
    if (Math.abs(wsh - wash) > 0.01) { root.querySelector('.mv-wash').style.opacity = wsh; wash = wsh; }
  }
  function loop() { raf = 0; if (!opened) return; if (performance.now() - lastFrame > 40) frame(); raf = requestAnimationFrame(loop); }

  // ---------- view ----------
  function limitView() {
    if (!C) return;
    const B = C.bounds, m = 0.25;
    V.cx = clamp(V.cx, B.x0 - (B.x1 - B.x0) * m, B.x1 + (B.x1 - B.x0) * m); V.cz = clamp(V.cz, B.z0 - (B.z1 - B.z0) * m, B.z1 + (B.z1 - B.z0) * m);
  }
  function setFit() { if (C && W) fitK = Math.min((W - 24 - 2 * IDXM) / (C.bounds.x1 - C.bounds.x0), (Hh - 24 - 2 * IDXM) / (C.bounds.z1 - C.bounds.z0)); }
  const KMAX = 3, IDXM = 20; // IDXM: room each side, at the fitted view, for the index in the margin
  MS.look = (x, z, k = 0.45) => { if (!C) return; V.k = clamp(k, fitK, 1.2); centreOn(x, z); baseDirty = true; }; // Find, on the page with no 3D
  MS.fit = () => { if (!C) return; setFit(); V.k = fitK; V.cx = (C.bounds.x0 + C.bounds.x1) / 2; V.cz = (C.bounds.z0 + C.bounds.z1) / 2; baseDirty = true; };
  function zoomAt(f, px, py) {
    if (px == null) { px = W / 2; py = Hh / 2; }
    const x = wx(px), z = wz(py); V.k = clamp(V.k * f, fitK * 0.9, KMAX);
    V.cx = x - (px - W / 2) / V.k; V.cz = z - (py - Hh / 2) / V.k; limitView(); baseDirty = true;
  }
  const panBy = (dx, dy) => { V.cx -= dx / V.k; V.cz -= dy / V.k; limitView(); baseDirty = true; };
  function centreOn(x, z, minK) { V.cx = x; V.cz = z; if (minK && V.k < minK) V.k = Math.min(minK, KMAX); limitView(); baseDirty = true; }
  function resize() {
    if (!root) return;
    const r = root.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width), h = Math.round(r.height); if (!w || !h || (w === W && h === Hh && d === dpr)) return;
    const first = !W; W = w; Hh = h; dpr = d;
    for (const cv of [bcv, rcv]) { cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
    setFit(); if (first && C) V.k = V.k; V.k = Math.max(V.k, fitK * 0.9); baseDirty = true;
    if (opened) frame();
  }

  // ---------- picking ----------
  function distSeg(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l2, 0, 1); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }
  function pickRecord(px, py, tol = 9) {
    let best = null, bd = 1e9;
    for (const d of drawn) {
      let m = Math.hypot(px - d.end[0], py - d.end[1]) - 4; // the end mark is a bigger target
      for (let i = 1; i < d.pts.length; i++) m = Math.min(m, distSeg(px, py, d.pts[i - 1], d.pts[i]));
      if (m < tol && m < bd) { bd = m; best = d.F; }
    }
    return best;
  }
  function pickPin(px, py) {
    let best = null, bd = 14;
    for (const p of MVPlan.pins.values()) { if (!(p.vis > 0.4)) continue; const d = Math.hypot(px - sx(p.x), py - sy(p.z) + 1); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  function pickLandmark(px, py) {
    if (!C) return null; let best = null, bd = 13;
    for (const l of C.landmarks) { if (V.k < (l.org === 'scenery' ? 0.22 : 0.08)) continue; const d = Math.hypot(px - sx(l.x), py - sy(l.z)); if (d < bd) { bd = d; best = l; } }
    return best;
  }
  function pickBuilding(px, py) {
    if (V.k < 0.3 || !bldGrid) return null; let best = null, bd = 11;
    const x = wx(px), z = wz(py), r = 14 / V.k;
    eachBld(x - r, z - r, x + r, z + r, (b) => { const d = Math.hypot(px - sx(b.x), py - sy(b.z)); if (d < bd) { bd = d; best = b; } });
    return best;
  }
  function pickArea(px, py) {
    const x = wx(px), z = wz(py), B = C.bounds; if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return null;
    const d = MVPlan.districtAt(x, z); if (!d) return null;
    for (const n of MVPlan.districts[d].neighbourhoods) if (n.name !== 'Open country' && n.outline.some((p) => MVPlan.inPoly([x, z], p))) return { t: 'nb', d, nb: n.name };
    return { t: 'dist', d };
  }

  // ---------- cards ----------
  const orgName = (id) => { const p = H() && H().party && H().party.get(id); return p ? p.name : id; };
  function refOf(r) {
    if (r.t === 'bld') return { building: r.id };
    if (r.t === 'lm') return { landmark: r.lm.landmark_id };
    if (r.t === 'nb') return { neighbourhood: [r.d, r.nb] };
    if (r.t === 'dist') return { district: r.d };
    return null;
  }
  const sq = (p) => { const g = p && MS.gridRef(p.x, p.z); return g ? ` · sheet ${g}` : ''; };
  function describe(r) {
    if (r.t === 'bld') {
      const b = MVPlan.buildingInfo(r.id) || {}, o = b.orgs || [], hh = b.households || [];
      const title = o.length ? orgName(o[0]) + (o.length > 1 ? ` and ${o.length - 1} more` : '') : b.address || 'A building';
      const parts = []; if (hh.length) parts.push(hh.length === 1 ? 'A home' : `${hh.length} homes`); if (o.length) parts.push(o.length === 1 ? 'An organization' : `${o.length} organizations`);
      return { title, lines: [(b.address ? b.address + ' · ' : '') + `${b.nb || ''}, ${dname(b.d)}`.replace(/^, /, '') + sq(b), parts.join(' and ').replace(' and An ', ' and an ')] };
    }
    if (r.t === 'lm') { const l = r.lm; return { title: l.name, lines: [`Landmark · ${l.neighbourhood}, ${dname(l.district)}` + sq(l)] }; }
    if (r.t === 'nb') return { title: r.nb, lines: [`Neighborhood in ${dname(r.d)}`] };
    if (r.t === 'dist') return { title: dname(r.d), lines: ['District'] };
    if (r.t === 'pin' && r.pin.stop) {
      const n = r.pin.recs.length, s = r.pin.stop;
      return { title: s.name, lines: [`${n.toLocaleString('en-US')} missed ${n === 1 ? 'bus' : 'buses'} here so far today`, `${s.nb ? s.nb + ', ' : ''}${dname(s.d)}` + sq(s), (s.route ? MVPlan.STOP_NOTE_ROUTE : MVPlan.STOP_NOTE)] };
    }
    if (r.t === 'pin') {
      const n = r.pin.recs.length, b = r.pin.key !== 'OUT' && MVPlan.buildingInfo(r.pin.key);
      const place = b ? ((b.orgs && b.orgs[0] && orgName(b.orgs[0])) || b.address) : 'Out of town';
      return { title: place, lines: [`${n.toLocaleString('en-US')} ${n === 1 ? 'failure' : 'failures'} here so far today`, b ? `${b.address} · ${dname(b.d)}` + sq(b) : ''] };
    }
    if (r.t === 'rec') {
      const rec = r.F.rec, st = H().REC[r.F.kind];
      return { title: st.label, lines: [`${(rec._from && rec._from.name) || 'Someone'} to ${(rec._to && rec._to.name) || 'someone'}`, H().fmt ? H().fmt(rec._t) : ''] };
    }
    return { title: '', lines: [] };
  }
  function showCard(r, px, py, focus) {
    closeCard();
    const d = describe(r), a = App();
    card = el('div', 'mv-ui mv-card'); card.setAttribute('role', 'group'); card.setAttribute('aria-label', d.title);
    card.innerHTML = `<h3>${esc(d.title)}</h3>${d.lines.filter(Boolean).map((l) => `<p>${esc(l)}</p>`).join('')}<div class="row"></div><button type="button" class="mv-btn x" aria-label="Close card">×</button>`;
    const row = card.querySelector('.row');
    const btn = (label, fn, pri) => { const b = el('button', 'mv-btn' + (pri ? ' pri' : ''), esc(label)); b.type = 'button'; b.addEventListener('click', fn); row.appendChild(b); return b; };
    const ref = r.t === 'pin' ? (r.pin.stop ? { stop: r.pin.key } : r.pin.key !== 'OUT' ? { building: r.pin.key } : null) : refOf(r);
    if (r.t === 'rec') {
      const id = r.F.id;
      btn('Show in Activity', () => { a.showInActivity && a.showInActivity(id); closeCard(); }, true);
      btn('Open record', () => { a.select && a.select(id, backTo()); closeCard(); });
    } else if (ref && pageMode) {
      btn('Show details', () => {
        if (ref.building || ref.stop) a.openPlace && a.openPlace(ref.building || ref.stop, backTo());
        else if (ref.landmark) { const l = r.lm, b0 = l.building_ids && l.building_ids[0]; if (b0 && a.openPlace) a.openPlace(b0, backTo()); else a.openNeighbourhood && a.openNeighbourhood(l.district, l.neighbourhood, backTo()); }
        else if (ref.neighbourhood) a.openNeighbourhood && a.openNeighbourhood(ref.neighbourhood[0], ref.neighbourhood[1], backTo());
        else if (ref.district) a.openDistrict && a.openDistrict(ref.district, backTo());
      }, true);
    } else if (ref) {
      btn('Fly here', () => { MS.close(); a.flyToPlace && a.flyToPlace(ref, { view: mode === 'full' ? 'full' : 'mini' }); }, true);
      // flyToPlace switches views itself and waits for Full scale to load before flying
      if (mode === 'mini') btn('See in Full scale', () => { MS.close(); if (a.flyToPlace) a.flyToPlace(ref, { view: 'full' }); else if (a.setView) a.setView('full'); });
    }
    card.querySelector('.x').addEventListener('click', () => closeCard(true));
    root.appendChild(card); cardRef = r;
    const cw = card.offsetWidth, ch = card.offsetHeight;
    let left = clamp(px - cw / 2, 8, Math.max(8, W - cw - 8)), top = py + 16; if (top + ch > Hh - 8) top = py - ch - 16; top = clamp(top, 8, Math.max(8, Hh - ch - 8));
    card.style.left = left + 'px'; card.style.top = top + 'px';
    if (focus) { const f = card.querySelector('.pri') || card.querySelector('.mv-btn'); f && f.focus(); }
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // focus goes back to where the card was opened from: its button in the list, or the map. The details opened from a card hand it back there too
  const backTo = () => (cardFrom && root.contains(cardFrom) ? cardFrom : surface);
  function closeCard(refocus) {
    if (!card) return;
    const to = backTo(); card.remove(); card = null; cardRef = null; cardFrom = null; heldPin = null;
    if (refocus) to.focus();
  }

  function click(px, py) {
    const a = App();
    const F = pickRecord(px, py);
    if (F) { if (pageMode) showCard({ t: 'rec', F }, px, py); else a.select && a.select(F.id, surface); return; }
    const pin = pickPin(px, py); if (pin) { showCard({ t: 'pin', pin }, px, py); return; }
    const l = pickLandmark(px, py); if (l) { showCard({ t: 'lm', lm: l }, px, py); return; }
    const b = pickBuilding(px, py); if (b) { showCard({ t: 'bld', id: b.id }, px, py); return; }
    const ar = pickArea(px, py); if (ar) { showCard(ar, px, py); return; }
    closeCard();
  }

  // ---------- the DOM ----------
  const SYM_ROWS = [
    ['road', `<svg width="26" height="10" viewBox="0 0 26 10"><path d="M1 5H25" stroke="${INK}" stroke-width="5"/><path d="M1 5H25" stroke="${RED}" stroke-width="2.6"/></svg>`, 'Interstate and spur'],
    ['road', `<svg width="26" height="10" viewBox="0 0 26 10"><path d="M1 5H25" stroke="${INK}" stroke-width="5"/><path d="M1 5H25" stroke="#E3A53B" stroke-width="2.6"/></svg>`, 'Toll parkway'],
    ['road', `<svg width="26" height="10" viewBox="0 0 26 10"><path d="M1 5H25" stroke="${INK}" stroke-width="4"/><path d="M1 5H25" stroke="#F6E3B4" stroke-width="2"/></svg>`, 'State road, Route 9'],
    ['road', `<svg width="26" height="10" viewBox="0 0 26 10"><path d="M1 5H25" stroke="${INK}" stroke-width="2"/></svg>`, 'Avenue, street'],
    ['road', `<svg width="26" height="10" viewBox="0 0 26 10"><path d="M1 5H25" stroke="${INK}" stroke-width="1.5"/><path d="M5 1.5V8.5M10 1.5V8.5M15 1.5V8.5M20 1.5V8.5" stroke="${INK}" stroke-width="1"/></svg>`, 'Railroad'],
    ['road', `<svg width="26" height="10" viewBox="0 0 26 10"><path d="M1 6Q7 2 13 5T25 4" fill="none" stroke="${BLUE}" stroke-width="3"/></svg>`, 'River, creek'],
    ['road', `<svg width="26" height="10" viewBox="0 0 26 10"><rect x="3" y="0.5" width="20" height="9" fill="${WOOD}" stroke="rgba(14,27,46,.4)"/></svg>`, 'Park, woods'],
    ['road', `<svg width="26" height="10" viewBox="0 0 26 10"><path d="M1 5H25" stroke="${INK}" stroke-width="1.4" stroke-dasharray="7 4"/></svg>`, 'District edge'],
    ['road', `<svg width="26" height="10" viewBox="0 0 26 10"><path d="M1 5H25" stroke="${INK}" stroke-width="1.6" stroke-dasharray="8 3 2 3"/></svg>`, 'County line'],
    ['road', `<svg width="26" height="10" viewBox="0 0 26 10"><rect x="8.5" y="1.5" width="9" height="7" fill="${PAPER}" stroke="${INK}" stroke-width="1.3"/><rect x="11" y="4" width="4" height="2" fill="${INK}"/></svg>`, 'Landmark'],
  ];
  function keyHTML() {
    const Hn = H(), recs = ['purchase', 'income', 'bill', 'service', 'unpaid', 'fail'].map((k) => `<div>${Hn.keyLine(k, 'map')}<span>${esc(Hn.REC[k].label)}</span></div>`).join('');
    const pin = `<div><svg width="26" height="14" viewBox="0 0 26 14"><path d="M8.5 1v12" stroke="#5B6675" stroke-width="1.6" stroke-linecap="round"/><path d="M9.2 1.4h9.6l-2 3 2 3H9.2z" fill="${PIN}"/></svg><span>Recent failure at a place</span></div><div><svg width="26" height="16" viewBox="0 0 26 16"><rect x="5" y="0" width="16" height="16" rx="4" fill="${PIN}"/><path transform="translate(13 8.5) scale(.75)" d="${MVPlan.BUS_PATH}" fill="${PAPER}"/></svg><span>Missed bus</span></div>`;
    return `<h3>The day’s records</h3>${recs}${pin}<h3>The map</h3>${SYM_ROWS.map((r) => `<div>${r[1]}<span>${r[2]}</span></div>`).join('')}`;
  }
  function build() {
    injectCSS();
    scene = scene || document.getElementById('scene') || document.body;
    root = el('section', 'mv-sheet'); root.hidden = true; root.id = 'mv-sheet';
    // a dialog, but not modal: the header and the clock stay live while it's open (decision 3.16)
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-labelledby', 'mv-sheet-h');
    root.innerHTML = `
      <div class="mv-surface" tabindex="0" role="group" aria-label="Map. Arrow keys move the map, plus and minus zoom, zero shows the whole county. The failures and places on it are listed after the map’s buttons."><canvas class="mv-base"></canvas><canvas class="mv-rec"></canvas><div class="mv-wash"></div></div>
      <div class="mv-ui mv-title"><h2 id="mv-sheet-h">Map of Medianville</h2><p>Simulated city sheet · 2027</p></div>
      <div class="mv-ui mv-tools"><button type="button" class="mv-btn mv-close" aria-label="Close the map"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Close</button>
        <div class="zoom" role="group" aria-label="Zoom"><button type="button" class="mv-btn sq" data-z="in" aria-label="Zoom in">+</button><button type="button" class="mv-btn sq" data-z="out" aria-label="Zoom out">−</button><button type="button" class="mv-btn sq" data-z="fit" aria-label="Show the whole county" title="Whole county"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2.5 6V2.5H6M12 2.5h3.5V6M15.5 12v3.5H12M6 15.5H2.5V12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div></div>
      <details class="mv-ui mv-key"><summary>Key</summary><div class="kb"></div></details>
      <div class="mv-ui mv-note"><svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true"><path d="M7 1L12 16 7 13 2 16Z" fill="${INK}"/></svg><span class="scale">Distances not to scale</span></div>
      <div class="mv-load mv-ui" role="status">Drawing the map…</div>
      <nav class="mv-places" aria-label="Failures and places on the map"></nav>`;
    scene.appendChild(root);
    surface = root.querySelector('.mv-surface'); bcv = root.querySelector('.mv-base'); rcv = root.querySelector('.mv-rec');
    bctx = bcv.getContext('2d'); rctx = rcv.getContext('2d');
    // the shell's own pointer, wheel and key handlers belong to the city under the sheet: keep them off it
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'wheel', 'contextmenu', 'dblclick']) root.addEventListener(t, (e) => e.stopPropagation());
    new ResizeObserver(resize).observe(root);
    const key = root.querySelector('details'); key.open = window.innerWidth >= 720;
    root.querySelector('.mv-close').addEventListener('click', () => MS.close());
    root.querySelector('.zoom').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const z = b.dataset.z; if (z === 'fit') MS.fit(); else zoomAt(z === 'in' ? 1.6 : 1 / 1.6); frame(); });
    bindPointer(); bindKeys();
  }
  // the same test as the scene's (index.html): a trackpad swipe pans, a trackpad pinch or a mouse wheel zooms
  function wheelKind(e, st) { // 'pinch' (trackpad pinch: the browser sends it with ctrlKey), 'swipe' (two fingers on a trackpad) or 'wheel' (a mouse)
    // decided at the start of each burst of events and kept for the burst, so a gesture never flips halfway
    const now = performance.now(), gap = now - st.t; st.t = now;
    if (e.ctrlKey) return (st.k = 'pinch');
    if (gap < 220 && st.k && st.k !== 'pinch') return st.k;
    const y = Math.abs(e.deltaY);
    // a mouse scrolls by lines, or by whole notches (100 or more px, or Safari and Firefox on a Mac in steps of 4.000244140625); a trackpad starts small and smooth
    st.k = e.deltaMode !== 0 ? 'wheel' : e.deltaX !== 0 ? 'swipe' : (y > 0 && y % 4.000244140625 === 0) ? 'wheel' : y < 50 ? 'swipe' : 'wheel';
    return st.k;
  }
  function bindPointer() {
    const ptrs = new Map(); let drag = null, pinch = null;
    const pos = (e) => { const r = surface.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    surface.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      // a new gesture starts clean: iOS can end a touch without a pointerup (a lost capture), and a stale second
      // pointer would turn the next one-finger drag into a pinch
      if (e.isPrimary) { ptrs.clear(); pinch = null; drag = null; }
      ptrs.set(e.pointerId, pos(e)); try { surface.setPointerCapture(e.pointerId); } catch (err) { /* already gone */ } closeCard();
      if (ptrs.size === 1) drag = { x: pos(e)[0], y: pos(e)[1], moved: false, t: performance.now() };
      else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; if (drag) drag.moved = true; }
      root.classList.add('mv-drag');
    });
    surface.addEventListener('pointermove', (e) => {
      const p = pos(e);
      if (!ptrs.has(e.pointerId)) { // hovering: a path under the pointer lights up
        if (e.pointerType === 'mouse') { const F = opened ? pickRecord(p[0], p[1], 7) : null, id = F ? F.id : null; if (id !== hoverId) { hoverId = id; } root.classList.toggle('mv-hit', !!id || !!(opened && C && (pickPin(p[0], p[1]) || pickLandmark(p[0], p[1])))); }
        return;
      }
      ptrs.set(e.pointerId, p);
      if (ptrs.size === 2 && pinch) {
        const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        panBy(m[0] - pinch.m[0], m[1] - pinch.m[1]); zoomAt(d / pinch.d, m[0], m[1]); pinch = { d, m };
      } else if (drag) {
        const dx = p[0] - drag.x, dy = p[1] - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 5) drag.moved = true;
        if (drag.moved) { panBy(dx, dy); drag.x = p[0]; drag.y = p[1]; }
      }
    });
    const up = (e) => {
      const was = ptrs.size; ptrs.delete(e.pointerId);
      if (was === 1 && drag && !drag.moved && e.type === 'pointerup') { const p = pos(e); click(p[0], p[1]); }
      if (ptrs.size < 2) pinch = null; if (!ptrs.size) { drag = null; root.classList.remove('mv-drag'); } else if (ptrs.size === 1) { const p = [...ptrs.values()][0]; drag = { x: p[0], y: p[1], moved: true, t: 0 }; }
    };
    surface.addEventListener('pointerup', up); surface.addEventListener('pointercancel', up); surface.addEventListener('lostpointercapture', up);
    surface.addEventListener('pointerleave', () => { if (hoverId) hoverId = null; });
    const wst = { t: 0, k: null };
    surface.addEventListener('wheel', (e) => {
      e.preventDefault(); const p = pos(e), k = wheelKind(e, wst);
      if (k === 'swipe') { panBy(-e.deltaX, -e.deltaY); return; } // two fingers on a trackpad pan; a pinch or a mouse wheel zooms
      zoomAt(Math.exp(-e.deltaY * (k === 'pinch' ? 0.01 : 0.0016)), p[0], p[1]);
    }, { passive: false });
  }
  function bindKeys() {
    root.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'Escape') { if (card) { closeCard(true); } else if (!pageMode) MS.close(); else return; e.preventDefault(); e.stopPropagation(); return; }
      // Space and Enter on the Key's toggle open it natively: keep the page's play/pause shortcut off them
      if (e.target.tagName === 'SUMMARY' && (k === ' ' || k === 'Enter')) { e.stopPropagation(); return; }
      // the district keys move the city under the sheet: not while it's open (M, L and S still work)
      if (/^[1-6]$/.test(k) && !pageMode) { e.stopPropagation(); return; }
      // Enter on a button presses that button: the city's own keys, which open the record stepped to with [ and ], hear it only from the map itself
      if (k === 'Enter' && e.target !== surface) { e.stopPropagation(); return; }
      // the keys that move the city stay on the sheet as well, and in the list or a card the arrows scroll it
      if (e.target !== surface && /^Page/.test(k)) { e.stopPropagation(); return; }
      if (e.target.closest && e.target.closest('.mv-card, .mv-key, .mv-places') && /^(Arrow|[-+=_[\]])/.test(k)) { e.stopPropagation(); return; }
      if (e.target.closest && e.target.closest('.mv-ui') && !/^(Arrow|\+|-|=|_|0)/.test(k)) return;
      if (e.target.closest && e.target.closest('.mv-card, .mv-key, .mv-places')) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const step = e.shiftKey ? 240 : 80; let used = true;
      if (k === 'ArrowLeft') panBy(step, 0); else if (k === 'ArrowRight') panBy(-step, 0); else if (k === 'ArrowUp') panBy(0, step); else if (k === 'ArrowDown') panBy(0, -step);
      else if (k === '+' || k === '=') zoomAt(1.4); else if (k === '-' || k === '_') zoomAt(1 / 1.4); else if (k === '0') MS.fit();
      else if (k === 'PageUp' || k === 'PageDown' || k === 'q' || k === 'e' || k === 'n' || k === 'Q' || k === 'E' || k === 'N') used = true; else used = false;
      if (used) { e.preventDefault(); e.stopPropagation(); }
    });
  }
  // The failure pins as buttons, first in the places list: the ones standing now, nearest the middle of the map first.
  // Checked once a second. Left alone while focus is in the list or on a card opened from it, so nothing moves under a
  // keyboard; a button is kept for as long as its pin stands, so a screen reader doesn't lose its place either.
  function syncPinList() {
    const ul = root.querySelector('.mv-pins'); if (!ul || cardFrom || ul.closest('.mv-places').contains(document.activeElement)) return;
    const far = (p) => Math.hypot(p.x - V.cx, p.z - V.cz), up = [...MVPlan.pins.values()].filter((p) => p.vis > 0.4).sort((a, b) => far(a) - far(b));
    const had = new Map([...ul.querySelectorAll('button')].map((b) => [b.dataset.id, b.parentNode])), want = up.map((p) => {
      let li = had.get(p.key);
      if (!li) { li = el('li'); const b = el('button'); b.type = 'button'; b.dataset.k = 'p'; b.dataset.id = p.key; li.appendChild(b); }
      const d = describe({ t: 'pin', pin: p }), i = p.stop || (p.key !== 'OUT' && MVPlan.buildingInfo(p.key)), n = p.recs.length;
      const name = d.title.replace(/, Medianville$/, ''), t = `${name}${i && !name.endsWith(', ' + dname(i.d)) ? `, ${dname(i.d)}` : ''}: ${n.toLocaleString('en-US')} ${p.stop ? (n === 1 ? 'missed bus' : 'missed buses') : n === 1 ? 'failure' : 'failures'} today`;
      if (li.firstChild.textContent !== t) li.firstChild.textContent = t;
      return li;
    });
    if (!want.length) { if (!ul.querySelector('.none')) ul.replaceChildren(el('li', 'none', 'None showing right now')); return; }
    if (want.length !== ul.children.length || want.some((li, i) => ul.children[i] !== li)) ul.replaceChildren(...want);
  }
  // the pins and places as buttons, for screen readers and keyboards
  function buildList() {
    const nav = root.querySelector('.mv-places'); if (nav.dataset.done) return; nav.dataset.done = '1';
    const sect = (title, items) => `<h3>${title}</h3><ul>${items.join('')}</ul>`;
    const b = (kind, id, text) => `<li><button type="button" data-k="${kind}" data-id="${esc(id)}">${esc(text)}</button></li>`;
    const ds = Object.values(MVPlan.districts).map((d) => b('d', d.id, d.name));
    const ns = []; for (const d of Object.values(MVPlan.districts)) for (const n of d.neighbourhoods) if (n.name !== 'Open country') ns.push(b('n', d.id + '|' + n.name, `${n.name}, ${d.name}`));
    const ls = C.landmarks.map((l) => b('l', l.landmark_id, `${l.name}, ${l.neighbourhood}`));
    nav.innerHTML = '<h3>Failures showing now</h3><ul class="mv-pins"></ul>' + sect('Districts', ds) + sect('Neighborhoods', ns) + sect('Landmarks', ls);
    nav.addEventListener('click', (e) => {
      const t = e.target.closest('button'); if (!t) return; const kd = t.dataset.k, id = t.dataset.id; let r, x, z;
      if (kd === 'p') {
        const pin = MVPlan.pins.get(id); if (!pin) return;
        centreOn(pin.x, pin.z, 0.15); showCard({ t: 'pin', pin }, sx(pin.x), sy(pin.z), true); cardFrom = t; heldPin = id; drawBase(); frame(); return;
      }
      if (kd === 'd') { r = { t: 'dist', d: id }; [x, z] = (MVPlan.districts[id].centre || DC[id]); }
      else if (kd === 'n') { const [d, name] = id.split('|'), n = MVPlan.neighbourhood(d, name); r = { t: 'nb', d, nb: name }; [x, z] = n.centre; }
      else { const l = C.landmarks.find((q) => q.landmark_id === id); r = { t: 'lm', lm: l }; x = l.x; z = l.z; }
      centreOn(x, z, kd === 'd' ? 0.04 : 0.15); drawBase(); frame(); showCard(r, W / 2, Hh / 2 - 30, true); cardFrom = t;
    });
    // the pin whose button has focus is ringed on the map
    nav.addEventListener('focusin', (e) => { heldPin = e.target.dataset.k === 'p' ? e.target.dataset.id : null; });
    nav.addEventListener('focusout', () => { if (!cardFrom) heldPin = null; });
    syncPinList();
  }

  // ---------- open and close ----------
  MS.init = function (o) { o = o || {}; if (o.scene) scene = o.scene; if (o.page) MS.enterPage(); };
  MS.isOpen = () => opened;
  MS.stats = () => ({ paths: stat.paths, failures: stat.failures });
  MS._view = () => ({ k: V.k, cx: V.cx, cz: V.cz }); // for tests
  MS.frame = frame;
  MS.onChange = null;
  const nav = (fn) => { const N = App().Nav; return N ? N.run(fn) : fn(); };
  function setOpen(v) {
    opened = v; document.body.classList.toggle('mv-open', v && !pageMode);
    // the city's own controls sit under the sheet: out of the tab order while it's open (Sound stays raised above it)
    for (const n of document.querySelectorAll('.scene-ctrls, .dtabs, .dchipwrap, .mapctl, .scene-key, .findwrap, .find-open, #vswrap, #flowwrap')) n.inert = v && !pageMode;
    const a = App(); if (a.S) a.S.mapOpen = v; if (a.syncInert) a.syncInert();
    for (const c of ctl) if (c.btn) c.btn.setAttribute('aria-expanded', String(v));
    if (typeof MS.onChange === 'function') { try { MS.onChange(v); } catch (e) { /* the shell's hook must not break the sheet */ } }
  }
  MS.open = async function (o) {
    o = o || {}; if (opened) return; const seq = ++openSeq;
    mode = o.mode || 'mini'; pageMode = mode === 'page'; opener = o.opener || null;
    if (!root) build();
    root.querySelector('.mv-close').hidden = pageMode;
    root.querySelector('.mv-load').textContent = 'Drawing the map…'; root.querySelector('.mv-load').hidden = false; root.hidden = false;
    footprint = pageMode || mode !== 'full' ? null : (o.footprint || ctlState.footprint || null); // the Miniature has none: the one kept is where Full scale last looked
    setOpen(true); resize();
    // its own step in the history, once a step back that is still on its way has landed (Nav in index.html)
    if (!pageMode && !pushed) nav(() => { if (!opened || pushed) return; try { const st = history.state || {}; if (!st.mvMap) history.pushState({ ...st, mvMap: 1 }, ''); pushed = 1; } catch (e) { /* no history: Close still works */ } });
    const centre = o.centre || (footprint && footprint.length ? [footprint.reduce((s, p) => s + p[0], 0) / footprint.length, footprint.reduce((s, p) => s + p[1], 0) / footprint.length] : [300, 900]);
    try {
      if (!loaded) {
        if (!loading) loading = (async () => { await MVPlan.load(); C = MVPlan.county; await MVPlan.loadAddresses(); loaded = true; })();
        await loading;
      }
    } catch (err) { // asked for again the next time the map is opened, or by the button here: with no 3D the map is the page, and is never opened again
      loading = null; if (!opened || seq !== openSeq) return;
      const box = root.querySelector('.mv-load'), b = el('button', 'mv-btn', 'Try again'); b.type = 'button'; b.style.marginLeft = '10px'; b.addEventListener('click', () => { surface.focus({ preventScroll: true }); opened = false; MS.open(o); });
      box.textContent = 'The map could not load. '; box.appendChild(b); return;
    }
    if (!opened || seq !== openSeq) return; // closed while it loaded, or opened again since
    C = MVPlan.county; adoptPlan(C); indexBuildings(); buildList();
    const kb = root.querySelector('.kb'); if (!kb.firstChild) kb.innerHTML = keyHTML();
    root.querySelector('.mv-load').hidden = true;
    resize(); setFit();
    let span = 7000; if (footprint && footprint.length) { const xs = footprint.map((p) => p[0]); span = clamp((Math.max(...xs) - Math.min(...xs)) * 3, 3000, 20000); }
    if (pageMode && !o.centre) span = 9000;
    V.k = clamp(W / span, fitK, 1.2); centreOn(centre[0], centre[1]); baseDirty = true;
    frame(); lastFrame = performance.now();
    if (!raf) raf = requestAnimationFrame(loop);
    // reopened over the other city by a switch, focus stays on the switch (o.focus === false)
    if (!pageMode && o.focus !== false) surface.focus({ preventScroll: true });
    const sayf = App().say; if (sayf && !pageMode && o.focus !== false) sayf('Map of Medianville opened. Arrow keys move the map; plus and minus zoom; Escape closes it.');
  };
  function teardown(noFocus) {
    if (!opened) return; closeCard(); hoverId = null; root.hidden = true; setOpen(false);
    const o = opener; opener = null;
    if (noFocus) return;
    if (o && document.contains(o) && o.focus) o.focus({ preventScroll: true }); else { const s = document.getElementById('scene'); s && s.focus && s.focus({ preventScroll: true }); }
  }
  // o.keepHistory: a switch is about to reopen the sheet over the other city, so its history entry stays (no back/push race);
  // o.noHistory: the lens writes its own address over the entry; o.noFocus: focus stays where it is (on the switch)
  MS.close = function (o) {
    o = o || {};
    if (!opened || pageMode) return;
    if (pushed && !o.keepHistory) { pushed = 0; if (!o.noHistory) { const N = App().Nav; if (N) N.back('mvMap'); else { skipPop = true; try { history.back(); } catch (e) { skipPop = false; } } } }
    teardown(o.noFocus);
  };
  window.addEventListener('popstate', () => {
    if (skipPop) { skipPop = false; return; }
    if (opened && pushed && !pageMode && ((history.state || {}).mvMap || 0) < pushed) { pushed = 0; teardown(); } // something opened over the map was closed: the map stays
  });

  // ---------- the no-WebGL page ----------
  MS.enterPage = function () {
    if (pageMode && opened) return;
    injectCSS(); document.body.classList.add('mv-page');
    const seg = document.getElementById('viewseg');
    if (seg && !document.getElementById('mv-3doff')) {
      seg.hidden = true; seg.style.display = 'none';
      const n = el('span', 'mv-3doff', '3D views off'); n.id = 'mv-3doff'; n.setAttribute('role', 'note'); n.title = 'This device cannot draw the 3D views, so the map shows the city';
      seg.insertAdjacentElement('afterend', n);
    }
    const hint = document.querySelector('.kbdhint'); if (hint) hint.hidden = true;
    MS.open({ mode: 'page', centre: [300, 900] });
  };
  if (window.App && !window.App.onNoWebGL) window.App.onNoWebGL = () => MS.enterPage();

  // ---------- the map controls ----------
  const kx = (x, w, x0 = BOUNDS.x0, x1 = BOUNDS.x1) => ((x - x0) / (x1 - x0)) * w, kz = (z, h) => ((z - BOUNDS.z0) / (BOUNDS.z1 - BOUNDS.z0)) * h;
  function centreOfFp(fp) { return fp && fp.length ? [fp.reduce((s, p) => s + p[0], 0) / fp.length, fp.reduce((s, p) => s + p[1], 0) / fp.length] : null; }
  function openFrom(c, btn) {
    if (opened) { MS.close(); return; }
    const fp = c.view === 'full' ? ctlState.footprint : null, ce = centreOfFp(fp) || (ctlState.district && DC[ctlState.district]) || [300, 900];
    MS.open({ opener: btn, mode: c.view === 'full' ? 'full' : 'mini', centre: ce, footprint: fp });
  }
  const MAP_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/></svg>';
  function mountOne(c) {
    c.el.innerHTML = ''; c.btn = null; c.fp = null;
    const wide = c.view === 'full' && window.matchMedia('(min-width:1280px)').matches; // only Full scale keeps the live thumbnail
    if (!wide) {
      // a plain icon button, built like the zoom and turn buttons under it (a 44 px button in a 4 px card): no live render
      const card = el('div', 'mv-mapcard'), b = el('button', 'mv-mapbtn'); b.type = 'button'; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', String(opened));
      b.innerHTML = MAP_ICON;
      b.addEventListener('click', () => openFrom(c, b)); card.appendChild(b); c.el.appendChild(card); c.btn = b;
    } else {
      const b = el('button', 'mv-thumb'); b.type = 'button'; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', String(opened));
      b.title = 'Open the full map. Distances not to scale'; b.setAttribute('aria-description', 'Distances not to scale');
      const w = 180, h = Math.round((w * (BOUNDS.z1 - BOUNDS.z0)) / (BOUNDS.x1 - BOUNDS.x0)), cv = el('canvas'); cv.width = w * 2; cv.height = h * 2; cv.style.aspectRatio = w + '/' + h;
      b.appendChild(cv); b.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><polygon class="fp" points="" fill="rgba(232,113,10,.2)" stroke="${ORANGE}" stroke-width="2"/></svg><span class="exp" aria-hidden="true">⤢</span>`);
      b.addEventListener('click', () => openFrom(c, b)); c.el.appendChild(b); c.btn = b; c.fp = b.querySelector('.fp'); c.w = w; c.h = h;
      drawThumb(cv, w, h);
      if (!C) Promise.resolve(MVPlan.load()).then(() => { C = MVPlan.county; adoptPlan(C); drawThumb(cv, w, h); }).catch(() => {});
    }
    c.wide = wide; applyControl(c);
  }
  // the thumbnail: base map only (water, park, rail, districts, the big roads), never a record
  function drawThumb(cv, w, h) {
    const g = cv.getContext('2d'), s = 2; g.setTransform(s, 0, 0, s, 0, 0);
    const X = (x) => kx(x, w), Y = (z) => kz(z, h); g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
    const trace = (pts) => { g.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) g.lineTo(X(pts[i][0]), Y(pts[i][1])); };
    const cn = window.MVPlan && MVPlan.county;
    if (cn) {
      g.fillStyle = FIELD; g.globalAlpha = 0.7; g.beginPath(); for (const f of cn.fields) g.rect(X(f.x - f.w / 2), Y(f.z - f.d / 2), f.w * w / (BOUNDS.x1 - BOUNDS.x0) + 0.4, f.d * w / (BOUNDS.x1 - BOUNDS.x0) + 0.4); g.fill(); g.globalAlpha = 1;
      for (const d of cn.districts) { if (d.minus) continue; g.fillStyle = d.id === 'D1' ? ROSE : '#EADFC8'; g.beginPath(); for (const p of d.outline) { trace(p); g.closePath(); } g.fill(); }
      g.fillStyle = WOOD; for (const p of cn.parks) { g.beginPath(); trace(p.polygon); g.fill(); }
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (const wt of cn.water) { g.beginPath(); trace(wt.pts); g.strokeStyle = BLUE; g.lineWidth = 1.3; g.stroke(); }
      for (const r of cn.rail) { if (r.kind === 'railbed') continue; g.beginPath(); trace(r.pts); g.strokeStyle = INK; g.lineWidth = 0.8; g.stroke(); }
      for (const r of cn.roads) { const kd = r.kind; if (kd !== 'interstate' && kd !== 'spur' && kd !== 'toll' && kd !== 'state' && kd !== 'route' && kd !== 'arterial') continue; g.beginPath(); trace(r.pts); g.strokeStyle = kd === 'interstate' || kd === 'spur' ? RED : kd === 'toll' ? '#C98A1E' : 'rgba(14,27,46,.7)'; g.lineWidth = kd === 'interstate' ? 1.6 : kd === 'arterial' ? 0.5 : 0.9; g.stroke(); }
    } else {
      g.fillStyle = ROSE; g.strokeStyle = INK; g.lineWidth = 0.8; for (const id in PARTS) for (const p of PARTS[id]) { g.beginPath(); trace(p); g.closePath(); g.fill(); g.stroke(); }
    }
    g.setLineDash([3, 2]); g.strokeStyle = INK; g.lineWidth = 0.8; g.beginPath(); g.moveTo(X(COUNTY_LINE_X), 0); g.lineTo(X(COUNTY_LINE_X), h); g.stroke(); g.setLineDash([]);
  }
  function applyControl(c) {
    if (!c.btn) return;
    const st = ctlState, name = st.district ? dname(st.district) : null;
    c.btn.setAttribute('aria-label', name ? `Map: you're in ${name}` : 'Map of Medianville');
    const fp = st.footprint, ce = centreOfFp(fp) || (st.district && DC[st.district]) || null;
    if (c.fp) {
      if (fp && fp.length) {
        let pts = fp.map((p) => [kx(p[0], c.w), kz(p[1], c.h)]);
        const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
        if (x1 - x0 < 8 || y1 - y0 < 5) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; pts = [[cx - 4, cy - 3], [cx + 4, cy - 3], [cx + 4, cy + 3], [cx - 4, cy + 3]]; } // never smaller than you can see
        c.fp.setAttribute('points', pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')); c.fp.style.display = '';
      } else c.fp.style.display = 'none';
    }
  }
  MS.mountControl = function (view, host) {
    injectCSS();
    let c = ctl.find((q) => q.el === host); if (!c) { c = { view, el: host }; ctl.push(c); } c.view = view;
    mountOne(c);
    if (view === 'full' && !c.mq) { c.mq = window.matchMedia('(min-width:1280px)'); const f = () => { if (document.contains(c.el)) mountOne(c); }; c.mq.addEventListener ? c.mq.addEventListener('change', f) : c.mq.addListener(f); }
    return c.btn;
  };
  MS.updateControl = function (o) {
    o = o || {}; if (o.district !== undefined) ctlState.district = o.district && /^D\d$/.test(o.district) ? o.district : (Object.keys(DNAME).find((k) => DNAME[k] === o.district) || o.district);
    if (o.footprint !== undefined) ctlState.footprint = o.footprint;
    for (const c of ctl) applyControl(c);
    if (opened && !pageMode && o.footprint !== undefined) footprint = o.footprint;
  };
})();
