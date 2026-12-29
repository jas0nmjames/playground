// ===== Medianville · how a day looks (decision 3.87) =====
// One place for what the calendar and the weather change in the picture, read by both cities (the Miniature in index.html, Full scale in
// fs-look.js and fullscale.js): the sun's path, how much leaf the trees hold and what colour it is, lawns, fields, snow, cloud and haze.
// It only reads a run's own date and weather (data/runs/manifest.json). The simulator says "storm" and "heat" and no more, so the snow, the
// haze and the state of the leaves are drawing choices, not data, and nothing here is counted or shown as a figure.
// A plain script (window.MVDay), no three.js at load. The surfaces' part is GLSL that both shaders include; nothing is added to the geometry.
(function () {
  const RAD = Math.PI / 180, LAT = 39;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lin = (hex) => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2)); // the surface shaders' own sRGB curve

  // ---------- the sun: declination and the equation of time (NOAA's short series), at 39° N ----------
  // The city stands 18 minutes of sun west of its time zone's meridian, which puts 3 March's noon at 12:30 and its sunrise and sunset at
  // 6:48 and 18:12, as the first version drew them. Daylight time runs from the second Sunday in March to the first Sunday in November.
  const WEST = 0.3;
  const parse = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? [+m[1], +m[2], +m[3]] : null; };
  const doyOf = ([y, m, d]) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5) + 1;
  const nthSunday = (y, m, n) => { const w = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); return 1 + ((7 - w) % 7) + (n - 1) * 7; };
  const summerTime = ([y, m, d]) => (m > 3 && m < 11) || (m === 3 && d >= nthSunday(y, 3, 2)) || (m === 11 && d < nthSunday(y, 11, 1));
  function sunOf(ymd) {
    const g = (2 * Math.PI / 365) * (doyOf(ymd) - 1 + 0.5);
    const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)); // minutes
    const noon = 12 + WEST - eot / 60 + (summerTime(ymd) ? 1 : 0), L = LAT * RAD;
    const half = Math.acos((Math.sin(-0.833 * RAD) - Math.sin(L) * Math.sin(dec)) / (Math.cos(L) * Math.cos(dec))) / RAD / 15; // the disc's top edge, with refraction
    return { dec, noon, rise: noon - half, set: noon + half };
  }

  // ---------- the season: hand-set stops through the year (day of the year), straight lines between them ----------
  const at = (stops, d) => { let i = 0; while (i < stops.length - 2 && d > stops[i + 1][0]) i++; const [a, x] = stops[i], [b, y] = stops[i + 1], t = clamp((d - a) / (b - a), 0, 1); return Array.isArray(x) ? x.map((v, k) => mix(v, y[k], t)) : mix(x, y, t); };
  const LEAF = [[1, 0], [74, 0], [85, 0.12], [110, 0.7], [130, 1], [284, 1], [299, 0.88], [307, 0.66], [324, 0.1], [335, 0], [366, 0]]; // share of the leaf still on the trees
  const TURN = [[1, 0], [263, 0], [274, 0.1], [281, 0.27], [288, 0.45], [293, 0.62], [300, 0.85], [307, 1], [334, 1], [335, 0], [366, 0]]; // how far the leaves have turned
  const DORM = [[1, 0.8], [62, 0.45], [75, 0.3], [100, 0], [175, 0], [203, 0.15], [244, 0.25], [265, 0.08], [290, 0.05], [307, 0.2], [340, 0.6], [366, 0.8]]; // straw in the lawns
  const LITTER = [[1, 0], [272, 0], [288, 0.25], [300, 0.6], [307, 0.85], [335, 0.5], [366, 0]]; // fallen leaves on the grass
  // the fields by crop, as [colour, how far toward it] from the colours of 3 March (fs-fields.js), which are the stops at 0
  const F = (hex, k) => [...lin(hex), k];
  const crop = (mar, jul, sep, oct, nov) => [[1, mar], [100, mar], [165, jul], [215, jul], [244, sep], [278, oct], [300, oct], [312, nov], [366, mar]];
  const CORN = crop(F('#4f7a35', 0), F('#587a42', 1), F('#8d9048', 1), F('#ab9768', 1), F('#a59570', 0.3));
  const SOY = crop(F('#5f8a3c', 0), F('#64874a', 1), F('#7f9445', 1), F('#a08a64', 0.9), F('#b3a47e', 0.2));
  const WHEAT = crop(F('#c9b26a', 0), F('#c6b06a', 1), F('#a99a68', 1), F('#86744f', 0.9), F('#7f8f50', 0.5));
  const GRAIN = crop(F('#a9b060', 0), F('#b3a765', 0.6), F('#9a9c60', 0.6), F('#93935a', 0.5), F('#a59a68', 0.3));
  const HAY = crop(F('#7d9a4c', 0), F('#789a48', 0.9), F('#83964c', 0.8), F('#7f9549', 0.8), F('#8b954f', 0.4));
  const ANY = crop(F('#a2916a', 0.75), F('#587f38', 0.75), F('#8a9148', 0.7), F('#aa9060', 0.75), F('#a3936c', 0.75)); // Light's fields, which carry one kind for every row crop

  const ROW = crop(F('#a2916a', 0.85), F('#5b8a3a', 0), F('#98974f', 0.5), F('#b0935e', 0.8), F('#a3936c', 0.85)); // the Miniature's field rows, whose own colours are summer's

  // shared by every surface shader that includes GLSL below; the objects stay the same, their values change with the day
  const U = {
    mvLeafy: { value: 1 }, mvTurn: { value: 0 }, mvDorm: { value: 0 }, mvLitter: { value: 0 }, mvSnow: { value: 0 },
    mvField: { value: new Float32Array(24) }, mvCrop: { value: [0, 0, 0, 0] }, mvRow: { value: [0, 0, 0, 0] },
  };
  const D = { iso: '', weather: 'ordinary', rise: 6.8, set: 18.2, noon: 12.5, dec: 0, leaf: 1, turn: 0, snow: 0, cloud: 0, haze: 0, bare: false, rev: 0 };

  // the day to draw: a run's date and weather, from its manifest row. Anything unreadable leaves the day as it was.
  function set(iso, weather) {
    const ymd = parse(iso); if (!ymd) return D;
    const w = weather || 'ordinary', d = doyOf(ymd); if (iso === D.iso && w === D.weather) return D;
    const cold = ymd[1] >= 11 || ymd[1] <= 3, storm = w === 'storm', heat = w === 'heat';
    Object.assign(D, sunOf(ymd), { iso, weather: w, leaf: at(LEAF, d), turn: at(TURN, d), cloud: storm ? 1 : 0, snow: storm && cold ? 1 : 0, haze: heat ? 1 : 0 });
    D.bare = D.leaf < 0.97; D.rev++;
    U.mvLeafy.value = D.leaf; U.mvTurn.value = D.turn; U.mvSnow.value = D.snow; U.mvLitter.value = at(LITTER, d);
    U.mvDorm.value = clamp(at(DORM, d) + (heat ? 0.4 : 0), 0, 1);
    [CORN, SOY, WHEAT, GRAIN, null, HAY].forEach((s, i) => U.mvField.value.set(s ? at(s, d) : [0, 0, 0, 0], i * 4));
    U.mvCrop.value = at(ANY, d); U.mvRow.value = at(ROW, d);
    return D;
  }

  // t: simulated minute of the day → the sun's height and compass bearing, in degrees
  function solar(t) {
    const h = (t / 60 - D.noon) * 15 * RAD, L = LAT * RAD, sd = Math.sin(D.dec), cd = Math.cos(D.dec);
    const el = Math.asin(clamp(Math.sin(L) * sd + Math.cos(L) * cd * Math.cos(h), -1, 1));
    const az = Math.atan2(-cd * Math.sin(h), Math.cos(L) * sd - Math.sin(L) * cd * Math.cos(h)) / RAD;
    return { el: el / RAD, az: (az + 360) % 360 };
  }
  // 0 by day to 1 by night, for lamps, windows and the map sheet's wash: from 1.2 h before sunrise to 0.6 h after it, and the reverse at sunset
  const dark = (m) => { const h = m / 60; return h < 12 ? 1 - sm(D.rise - 1.2, D.rise + 0.6, h) : sm(D.set - 0.6, D.set + 1.2, h); };

  // cloud and haze over the clear sky's colours: k is { zen, hor, sunc, si }, colours as { r, g, b }. Returns the share of the sun that gets through.
  function weatherSky(k) {
    if (D.cloud > 0) {
      const l = 0.3 * k.hor.r + 0.55 * k.hor.g + 0.15 * k.hor.b, c = D.cloud * 0.94;
      for (const [p, v] of [[k.zen, 0.72], [k.hor, 0.95]]) { p.r = mix(p.r, l * v * 0.95, c); p.g = mix(p.g, l * v, c); p.b = mix(p.b, l * v * 1.09, c); }
      k.si *= 1 - D.cloud;
    }
    if (D.haze > 0) {
      const l = 0.3 * k.hor.r + 0.55 * k.hor.g + 0.15 * k.hor.b, h = D.haze;
      for (const [p, v, c] of [[k.zen, 0.72, 0.5], [k.hor, 1.08, 0.6]]) { p.r = mix(p.r, l * v * 1.05, c * h); p.g = mix(p.g, l * v, c * h); p.b = mix(p.b, l * v * 0.88, c * h); }
      k.sunc.g *= 1 - 0.03 * h; k.sunc.b *= 1 - 0.12 * h;
    }
    return (1 - 0.93 * D.cloud) * (1 - 0.1 * D.haze);
  }

  // ---------- the surfaces ----------
  // Needs vn(vec2) and fbm(vec2) (each shader has its own). Colours are linear. With the leaves full and no snow every function returns its input.
  const GLSL = `
uniform float mvLeafy; uniform float mvTurn; uniform float mvDorm; uniform float mvLitter; uniform float mvSnow; uniform vec4 mvField[6]; uniform vec4 mvCrop; uniform vec4 mvRow;
float mvLum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
// a crown: r is a number that holds (or barely moves) across one tree, q one per part of it, so neighbours turn and drop at their own pace. An evergreen's green leans blue, and keeps.
float mvBare(float r){ return 1. - smoothstep(r * .5, r * .5 + .5, mvLeafy); }
vec3 mvLeafC(vec3 c, float r, float q){
  float l = mvLum(c), t = smoothstep(r * .85, r * .85 + .3, mvTurn * 1.15), k = fract(r * 1.7 + q * .3);
  vec3 a = k < .34 ? mix(vec3(1.5, .98, .16), vec3(1.65, .72, .1), k / .34) : k < .72 ? mix(vec3(1.65, .72, .1), vec3(1.75, .4, .1), (k - .34) / .38) : mix(vec3(1.1, .62, .3), vec3(1.35, .3, .14), (k - .72) / .28);
  c = mix(c, a * (min(l, .12) * 1.35 + .015), t * .92);
  return mix(c, vec3(.98, .82, .68) * (l * .7 + .075), mvBare(r) * .95); }
// a crown losing its leaves in fall, drawn with gaps (a tree with none left is modeled: city/trees.js). True where there is a gap; near is 1 close by and 0 where a gap would be under a pixel.
bool mvGap(vec3 p, float r, float near){
  float a = abs(vn(vec2(p.x + p.z * .6, p.y * .55)) - .5), b = abs(vn(vec2(p.z - p.x * .6, p.y * .55) * 1.7 + 9.) - .5);
  return min(a, b * 1.15) > mix(.6, .05, mvBare(r) * near); }
vec3 mvGrass(vec3 c, vec2 p, float near){
  float l = mvLum(c); c = mix(c, vec3(1.42, 1.0, .5) * l * 1.12, clamp(mvDorm * (.7 + .6 * vn(p * .05)), 0., .95) * .85);
  if (mvLitter > 0.) { float f = smoothstep(1. - mvLitter * .32, 1., vn(p * 2.7)) * smoothstep(.35, .7, vn(p * .09 + 4.)); c = mix(c, mix(vec3(.42, .2, .04), vec3(.36, .1, .03), vn(p * 1.3)), f * mix(.35, .8, near)); }
  return c; }
vec3 mvCropC(vec3 c, vec4 f){ return mix(c, f.rgb, f.a); }
// snow: cover is how much this surface can hold, up how far it faces the sky
vec3 mvSnowC(vec3 c, vec2 p, float cover, float up){
  float s = mvSnow * smoothstep(.35, .7, up) * cover; return mix(c, vec3(.78, .82, .88) * (.93 + .1 * fbm(p * .35)), clamp(s, 0., 1.)); }
`;

  // ---------- falling snow: one set of points in a box that rides with the camera ----------
  function makeFlakes(THREE, n = 1500) {
    const pos = new Float32Array(n * 3), rnd = new Float32Array(n); let s = 20270119;
    const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < n; i++) { pos[i * 3] = r(); pos[i * 3 + 1] = r(); pos[i * 3 + 2] = r(); rnd[i] = r(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aR', new THREE.BufferAttribute(rnd, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uAt: { value: new THREE.Vector3() }, uBox: { value: 40 }, uPx: { value: 3 }, uLight: { value: 1 } },
      vertexShader: `attribute float aR; uniform float uT; uniform vec3 uAt; uniform float uBox; uniform float uPx; varying float vA;
        void main(){ vec3 q = position + vec3(uT * .05 + sin(uT * .7 + aR * 40.) * .012, -uT * (.085 + .05 * aR), uT * .022 + cos(uT * .5 + aR * 60.) * .012);
          vec3 p = (fract(q - uAt / uBox) - .5) * uBox + uAt; vec4 v = viewMatrix * vec4(p, 1.); float d = -v.z / uBox;
          gl_Position = projectionMatrix * v; gl_PointSize = uPx * clamp(.75 / max(d, .12), .55, 2.4) * (.7 + .6 * aR); vA = smoothstep(.03, .2, d) * (1. - smoothstep(.8, 1.15, d)) * step(0., p.y); }`,
      fragmentShader: 'uniform float uLight; varying float vA; void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = (1. - smoothstep(.35, 1., r)) * vA * .8; if (a < .02) discard; gl_FragColor = vec4(vec3(.93, .96, 1.) * uLight, a); }',
      transparent: true, depthWrite: false, fog: false,
    });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.layers.set(2); o.renderOrder = 20; o.visible = false; o.userData.layer = 'snowfall';
    return o;
  }

  window.MVDay = { D, U, GLSL, set, solar, dark, weatherSky, makeFlakes, sunOf: (iso) => sunOf(parse(iso)) };
  // a page opened on a day by its link draws that day from the first frame; the weather follows with the manifest
  const m = /(\d{4}-\d{2}-\d{2})$/.exec(new URLSearchParams(location.search).get('run') || ''); set(m ? m[1] : '2027-09-01'); // the manifest's `opens`
})();
