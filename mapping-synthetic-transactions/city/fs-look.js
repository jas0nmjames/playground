// ===== Full scale · look 4 ("Photographed, alive", decision 3.12) =====
// The sky, the sun from the simulated time, the surface shader (procedural grain on one material for the whole city),
// and the post chain (contact shadows, filmic tone, grade, tilt-shift). Ported from the Miniature's pipeline in
// index.html and labs/h4-realism, trimmed for a city 44 km across. No Math.random anywhere.
import * as THREE from 'three';

const DEG = Math.PI / 180;
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
const col = (h) => new THREE.Color(h);

// ---------- light: the sun on the run's own date near 39° N, shared with the Miniature (city/day-look.js, decision 3.87) ----------
const DAY = window.MVDay;
export const solar = DAY.solar;
// The heading that keeps the sun behind or beside the camera (decision 3.47). The camera stands on the +(sin h, cos h) side of the point it looks at,
// and the sun's compass bearing az puts it on the +(sin az, -cos az) side, so the sun is exactly behind the camera at h = PI - az. `near` is the heading
// to stay close to (the camera's now, or a street's own): the result is the nearest heading, in turns of `near`, within `slack` radians (default 70
// degrees, so the sun is always in the rear half) of that. With the sun down it returns `near` (or 0). Derived from solar(t), nothing hard-coded.
export function sunHeading(t, near = 0, slack = 70 * DEG) {
  const { el, az } = solar(t); if (el <= 0.5) return near;
  const back = Math.PI - az * DEG, d = Math.atan2(Math.sin(near - back), Math.cos(near - back)), c = Math.max(-slack, Math.min(slack, d));
  return near - d + c;
}
// [elevation, zenith, horizon, sun colour, sun disc]
const SKYK = [
  [-30, '#010208', '#04060c', '#000000', 0.0], [-12, '#03050f', '#0a0d18', '#000000', 0.0], [-6, '#0d1636', '#2a2740', '#000000', 0.0],
  [-2, '#1d2c5e', '#7a5862', '#ff9a60', 0.3], [2, '#2c4a8e', '#d99a72', '#ffaa6a', 0.8], [7, '#3a62aa', '#e6b894', '#ffc08a', 1.0],
  [16, '#3e6cba', '#d2d4d2', '#ffe2bc', 1.0], [30, '#3a6fcc', '#c2d4e6', '#fff1dc', 1.0], [60, '#3870d4', '#bcd2ea', '#ffffff', 1.0],
];
function skyAt(el) {
  let i = 0; while (i < SKYK.length - 2 && el > SKYK[i + 1][0]) i++;
  const a = SKYK[i], b = SKYK[i + 1], f = sm(a[0], b[0], el);
  return { zen: col(a[1]).lerp(col(b[1]), f), hor: col(a[2]).lerp(col(b[2]), f), sunc: col(a[3]).lerp(col(b[3]), f), si: lerp(a[4], b[4], f) };
}

export const SKY = { zen: new THREE.Color(), hor: new THREE.Color(), gnd: new THREE.Color(), sunDir: new THREE.Vector3(0, 1, 0), sunCol: new THREE.Color(), day: 0, bounce: new THREE.Color() };
const PALE = new THREE.Color(), SKYMAP = { value: null };
const CLOUDS = `
float skN(vec2 p){ return .5*vn(p)+.25*vn(p*2.1+3.)+.125*vn(p*4.3+7.)+.0625*vn(p*8.7+1.)+.0625*vn(p*17.3+5.); }
vec3 mvSkyC(vec3 d, vec3 zen, vec3 hor, vec3 sd, vec3 sc, float si){ float h=max(d.y,0.); vec3 c=mix(hor,zen,pow(smoothstep(0.,1.,h),.5));
  vec2 q=d.xz/(h+.16)*1.15; float w=skN(q*.55+4.), n=skN(q+w*1.3), cv=smoothstep(.47,.74,n)*smoothstep(.02,.16,h), th=smoothstep(.55,.85,n);
  float s=max(0.,dot(d,sd)); vec3 lit=mix(hor*1.15+vec3(dot(zen,vec3(.33)))*.55, sc*(.55+.8*pow(s,4.)), .45*si), sh=mix(hor,zen,.45)*.95;
  c=mix(c,mix(lit,sh,th*.7),cv*.86); return c; }`;
// the clouds are ten layers of noise, too dear to work out again for every pixel of sky, window and car paint on a phone. Drawn into a 768 px picture
// when the light has moved, at most a few times a minute at street speed
export function makeSkyMap(post, sky) {
  const rt = new THREE.WebGLRenderTarget(768, 768, { type: THREE.HalfFloatType, depthBuffer: false }); SKYMAP.value = rt.texture; const u = sky.mat.uniforms, was = [];
  const mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uZen: u.uZen, uHor: u.uHor, uSunDir: u.uSunDir, uSunCol: u.uSunCol, uSunI: u.uSunI }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: NOISE + CLOUDS + 'uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uSunI; varying vec2 vUv; void main(){ vec2 p = (vUv - .5) / .49; float r = min(dot(p, p), 1.); p *= inversesqrt(max(1., dot(p, p))); gl_FragColor = vec4(mvSkyC(vec3(2. * p.x, 1. - r, 2. * p.y) / (1. + r), uZen, uHor, normalize(uSunDir), uSunCol, uSunI), 1.); }' });
  const map = { redo() { was.length = 0; }, update() {
    const now = [...SKY.zen.toArray(), ...SKY.hor.toArray(), ...SKY.sunDir.toArray(), ...SKY.sunCol.toArray(), u.uSunI.value]; if (was.length && now.every((v, i) => Math.abs(v - was[i]) < 0.006)) return false;
    was.splice(0, was.length, ...now); post.pass(mat, rt); return true; } };
  sky.redraw = () => { map.redo(); map.update(); }; return map; // makeEnv draws the sky in paler colours for a moment, clouds and all
}
export function makeSky(scene) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { uZen: { value: SKY.zen }, uHor: { value: SKY.hor }, uGnd: { value: SKY.gnd }, uSunDir: { value: SKY.sunDir }, uSunCol: { value: SKY.sunCol }, uSunI: { value: 0 }, uSkyMap: SKYMAP },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: NOISE + `
uniform sampler2D uSkyMap;
// the sky with its clouds, drawn once into a small picture of the half dome (makeSkyMap) and read from there by the sky, the windows and the cars
vec3 mvSky(vec3 d){ float h=max(d.y,0.); return texture2D(uSkyMap, d.xz/length(vec3(d.x,h,d.z))/(1.+h)*.49+.5).rgb; }

uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uGnd; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uSunI; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float h = d.y;
        vec3 c = h > 0.0 ? mvSky(d) : mix(uHor, uGnd, smoothstep(0.0, -0.2, h));
        float s = max(0.0, dot(d, normalize(uSunDir)));
        c += uSunCol * (pow(s, 900.0) * 30.0 + pow(s, 10.0) * 0.35 + pow(s, 3.0) * 0.12 * max(0.0, 1.0 - h * 3.0)) * uSunI;
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), mat); dome.frustumCulled = false; dome.renderOrder = -10; dome.layers.set(2);
  scene.add(dome);
  return { mat, dome };
}

// The sky as light, ported from the era kits lab (decision 3.46): the dome is drawn once into a small PMREM and set as scene.environment,
// so every shaded wall, roof and tree takes a soft blue fill from the whole sky, not only the hemisphere term. Redrawn when the sim clock has
// moved 5 minutes, and no more than once every ENV_GAP real milliseconds unless the clock jumped (a seek or a new day), so fast playback
// (20 sim-minutes a second) costs one redraw a second on a phone, not four. The cost is one 6-face draw of a sphere, the same on every
// quality level; if it throws, Full scale carries on without it.
const ENV_GAP = 1000;
export function makeEnv(renderer, scene, sky) {
  const envScene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); let rt = null, at = -1e9, real = -1e9, dead = false;
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), sky.mat));
  return {
    redo() { at = real = -1e9; dead = false; }, // the picture is gone (a lost graphics context): draw it at the next frame
    update(t, now = performance.now()) {
      const d = Math.abs(t - at);
      if (dead || d <= 5 || (d < 60 && now - real < ENV_GAP)) return; at = t; real = now;
      // What lights a wall in the shade at noon is mostly haze and the sunlit ground, not the deep blue overhead: the light image takes a paler sky and a
      // warm, bright ground by day, and the dome you see keeps its own colours (put back below)
      const keep = [SKY.zen, SKY.hor, SKY.gnd].map((c) => c.clone()), day = SKY.day; let n = null;
      SKY.zen.lerp(PALE.setScalar((keep[0].r + keep[0].g + keep[0].b) / 3 * 1.15), 0.6 * day); SKY.hor.lerp(PALE.setScalar((keep[1].r + keep[1].g + keep[1].b) / 3), 0.4 * day);
      SKY.gnd.lerp(PALE.copy(SKY.bounce), day);
      if (sky.redraw) sky.redraw();
      try { n = pm.fromScene(envScene, 0, 0.1, 50); } catch (e) { dead = true; scene.environment = null; console.warn('sky light off', e); }
      SKY.zen.copy(keep[0]); SKY.hor.copy(keep[1]); SKY.gnd.copy(keep[2]); if (sky.redraw) sky.redraw();
      if (n) { if (rt) rt.dispose(); rt = n; scene.environment = rt.texture; }
    },
    dispose() { if (rt) rt.dispose(); pm.dispose(); scene.environment = null; },
  };
}

// the shared state the surface shader reads
export const FID = { uNight: { value: 0 }, uLit: { value: 0 }, uLamp: { value: 0 }, uMinHalf: { value: 0 }, uPxM: { value: 0 }, /* metres a pixel covers, per metre of distance */ uSkyHor: { value: new THREE.Color() }, uWet: { value: 0 }, uMin: { value: 720 }, uHome: { value: 1 }, uZenF: { value: null }, uSunD: { value: null }, uSunK: { value: null }, uSunS: { value: 0 },
  uWindT: { value: 0 }, uCloud: { value: 0 }, uSway: { value: 0 }, uFid: { value: 0 } }; // wind clock (s), cloud-shadow strength, tree sway (0 on Light, 0 with reduced motion)

// t: simulated minute of day. Moves the sun, sky, hemisphere light and fog; returns the numbers the post chain uses.
export function light(t, L) {
  const { el, az } = solar(t), er = el * DEG, ar = az * DEG;
  const dk = sm(3, -8, el), golden = sm(22, 6, el) * (1 - sm(0, -5, el));
  const dir = new THREE.Vector3(Math.sin(ar) * Math.cos(er), Math.sin(er), -Math.cos(ar) * Math.cos(er));
  const k = skyAt(el), through = DAY.weatherSky(k), { cloud, haze, snow } = DAY.D, sunI = 3.9 * sm(-1, 7, el) * through, moonI = 0.32 * dk * (1 - 0.6 * cloud);
  if (sunI >= moonI) { L.sunDir.copy(dir); L.sun.color.copy(k.sunc); L.sun.intensity = sunI; }
  else { L.sunDir.set(-0.4, 0.85, 0.45).normalize(); L.sun.color.setRGB(0.55, 0.66, 1.0); L.sun.intensity = moonI; }
  // Fill light, ported from the era kits lab (decision 3.46): the hemisphere is the lab's (sky tint lifted toward white, a warm dark ground,
  // 0.62 by day at 0.78 gain), and the sky also lights every surface as an image (makeEnv, below). Night keeps Full scale's own.
  L.hemi.color.copy(k.zen).lerp(col('#ffffff'), lerp(0.62, 0.35, dk)); L.hemi.groundColor.copy(col('#75685a')).lerp(col('#141418'), dk);
  L.hemi.intensity = lerp(lerp(0.62, 0.12, dk) * 0.78, 0.4 + 0.18 * (1 - dk) + 0.25 * golden, dk) * (1 + 1.1 * cloud * (1 - dk));
  if (snow) L.hemi.groundColor.lerp(col('#a8adb8'), 0.7 * (1 - dk)); // light comes back up off the snow
  const gain = lerp(1.0, 0.06, dk);
  SKY.zen.copy(k.zen).multiplyScalar(gain * 0.9); SKY.hor.copy(k.hor).multiplyScalar(gain * 1.05); SKY.gnd.copy(col('#3a3a34')).multiplyScalar(gain * 0.5);
  SKY.day = 1 - dk; SKY.bounce.setRGB(0.2, 0.18, 0.15).multiplyScalar(0.25 + 0.75 * sm(0, 30, el) * through); if (snow) SKY.bounce.setRGB(0.42, 0.44, 0.48).multiplyScalar(sm(-4, 20, el));
  SKY.sunDir.copy(dir); SKY.sunCol.copy(k.sunc); L.sky.mat.uniforms.uSunI.value = k.si * (el > -3 ? 1 : 0);
  const ground = (sunI >= moonI ? sunI * Math.max(0.1, Math.sin(er)) : moonI * 0.8) / Math.PI + 0.45 * (SKY.zen.r + SKY.zen.g + SKY.zen.b + 2 * (SKY.hor.r + SKY.hor.g + SKY.hor.b)) / 9 + 0.004;
  FID.uNight.value = sm(0.12, 0.6, dk); FID.uLamp.value = sm(0.25, 0.55, dk); FID.uLit.value = 0.78 * sm(0.12, 0.6, dk);
  FID.uSkyHor.value.copy(SKY.hor); FID.uMin.value = ((t % 1440) + 1440) % 1440; FID.uHome.value = MVLights.home(t); FID.uSunS.value = L.sky.mat.uniforms.uSunI.value;
  return { dk, golden, exposure: lerp(lerp(1.0, 1.9, dk) * lerp(1, 1.12, golden) * 0.95 * (1 + 0.16 * cloud), Math.min(2.1, Math.max(0.7, 0.7 / Math.pow(ground, 0.8))), dk), sunUp: sm(-1, 7, el) * (1 - cloud) * (1 - 0.6 * haze), el, fog: 1 + 5 * cloud + 1.6 * haze };
}

// ---------- the surface: one material for the whole city ----------
// aP.x is a surface kind, aP.y a per-part random (0 to 255). Colours are stored as sRGB bytes.
export const KIND = { plain: 0, siding: 1, brick: 2, roof: 3, grass: 4, asphalt: 5, conc: 6, glass: 7, leaf: 8, water: 9, crop: 10, dirt: 11, metal: 12, lamp: 13, wood: 14, paint: 15, curtain: 16, stone: 17, flatroof: 18, cornStubble: 19, beanStubble: 20, wheat: 21, grainStubble: 22, plowed: 23, meadow: 24, bark: 25 };

// a curtain wall's panes (kind 16): width and floor height in metres, the spandrel's share of the floor, at its foot, and the share of panes lit against a punched window's (an office empties in the evening)
// coarse and fine: the anti-alias frequencies (per metre) for a pane or a floor's band, and for a mullion
const CURTAIN = { w: '1.5', h: '3.6', sill: '0.3', lit: '0.65', coarse: '0.25', fine: '12.0' };
const NOISE = `
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h12(i), h12(i + vec2(1, 0)), f.x), mix(h12(i + vec2(0, 1)), h12(i + 1.), f.x), f.y); }
float fbm(vec2 p){ return .53 * vn(p) + .27 * vn(p * 2.03 + 1.7) + .13 * vn(p * 4.01 + 3.1) + .07 * vn(p * 8.07 + 5.3); }`;

// three's own light loop, with the street lamps skipped while they are off
const LAMPS_LIT = (() => { const c = THREE.ShaderChunk.lights_fragment_begin, a = '#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )', i = c.indexOf(a), j = c.indexOf('#endif', c.indexOf('#pragma unroll_loop_end', i)); return i < 0 ? c : c.slice(0, i + a.length) + '\nif (uLamp > .004) {' + c.slice(i + a.length, j) + '}\n' + c.slice(j); })();
// a crown's ragged edge needs a shader that can throw pixels away, and this one shader draws the whole street: a phone's graphics chip then stops
// skipping what is hidden behind something nearer, so a phone keeps its crowns whole
const RAGGED = !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
function patch(sh, ribbon, leafy) {
  FID.uSkyMap = SKYMAP; FID.uZenF.value = SKY.zen; FID.uSunD.value = SKY.sunDir; FID.uSunK.value = SKY.sunCol;
  Object.assign(sh.uniforms, FID, DAY.U);
  sh.vertexShader = `attribute vec2 aP;
${ribbon ? 'attribute vec3 aLat;' : ''}
uniform float uMinHalf; uniform float uPxM; uniform float uWindT; uniform float uSway; varying vec3 vWP; varying float vK; varying float vPh; varying float vShop;
${MVLights.GLSL}` + sh.vertexShader
    .replace('#include <color_vertex>', 'vColor = pow(color, vec3(2.2));')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vK = aP.x; vPh = aP.y / 255.0; vShop = aL.z > .5 && aL.z < 250.5 ? 1. : 0.; vLt = mvLight(aL); // whose light it is, and whether it is on (city/day-lights.js)
      if (uSway > 0. && aP.x > 7.5 && aP.x < 8.5) { // leaves (kind 8) sway with height: two slow waves, phased per tree and by place
        float hg = clamp(transformed.y / 9., 0., 1.), ph = vPh * 6.2832 + transformed.x * .07 + transformed.z * .05;
        transformed.x += (sin(uWindT * 1.3 + ph) * .16 + sin(uWindT * 2.9 + ph * 1.7) * .06) * hg * uSway;
        transformed.z += (cos(uWindT * 1.1 + ph) * .12 + sin(uWindT * 2.3 + ph * 1.3) * .05) * hg * uSway;
      }
      if (aP.x > 24.5) { // a bare tree (kind 25, trees.js): it bends less than a crown does, and its thin ends quiver. Far off, a branch is drawn no thinner than about half a pixel, so it neither breaks up nor flickers
        float hg = clamp(transformed.y / 9., 0., 1.), ph = vPh * 6.2832 + transformed.x * .07 + transformed.z * .05; hg *= hg;
        float vd = -(modelViewMatrix * vec4(transformed, 1.0)).z; transformed += normal * min(.09, uPxM * max(vd, 0.) * .45);
        transformed.x += (sin(uWindT * 1.3 + ph) * .07 + sin(uWindT * 3.7 + ph * 1.7) * .025) * hg * uSway;
        transformed.z += (cos(uWindT * 1.1 + ph) * .05 + sin(uWindT * 3.1 + ph * 1.3) * .02) * hg * uSway;
      }
      ${ribbon ? 'transformed += aLat * max(1.0, uMinHalf / max(length(aLat), 1e-3));' : ''}
      vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
  sh.fragmentShader = `uniform float uNight; uniform float uLit; uniform float uLamp; uniform vec3 uSkyHor; uniform float uWindT; uniform float uCloud; uniform float uFid; varying vec2 vLt;
varying vec3 vWP; varying float vK; varying float vPh; varying float vShop; uniform vec3 uZenF; uniform vec3 uSunD; uniform vec3 uSunK; uniform float uSunS;
${NOISE}
float mvH = 0., mvRo = -1.; vec3 mvEm = vec3(0.);
uniform sampler2D uSkyMap;
// the sky with its clouds, drawn once into a small picture of the half dome (makeSkyMap) and read from there by the sky, the windows and the cars
vec3 mvSky(vec3 d){ float h=max(d.y,0.); return texture2D(uSkyMap, d.xz/length(vec3(d.x,h,d.z))/(1.+h)*.49+.5).rgb; }


// what a pane or a car's paint mirrors: the sky with its clouds, and a soft skyline of the far side of the street
vec3 mvMirror(vec3 r, vec3 P){ vec3 up=vec3(r.x,abs(r.y)+.02,r.z); vec3 c=mvSky(normalize(up));
  float az=atan(r.z,r.x)*7.+floor((P.x+P.z)*.04)*1.7, e=r.y/max(length(r.xz),.01), top=.3+.38*h12(vec2(floor(az),2.)), k=1.-smoothstep(top-.03,top+.03,e);
  vec3 b=mix(vec3(.30,.17,.12),vec3(.42,.36,.28),h12(vec2(floor(az),5.)))*(uSkyHor*.75+uSunK*.12*uSunS); vec2 g=fract(vec2(az*4.,e*11.)); b*=mix(1.,.55,step(.3,g.x)*step(g.x,.72)*step(.3,g.y)*step(g.y,.75));
  b=mix(b,uSkyHor*.14,smoothstep(.03,-.05,e)); return mix(c,b,k); }
// a room behind the glass, found by following the eye's ray into a box (no geometry): walls, floor, ceiling, a back wall
vec3 mvRoom(vec3 P, vec3 N, float shop, float ph, float lit, out float cur){
  vec3 V=normalize(P-cameraPosition), T=abs(N.x)>abs(N.z)?vec3(0,0,1):vec3(1,0,0); T=normalize(T-N*dot(T,N));
  float w=shop>.5?5.2:3.1, h=shop>.5?3.5:3.3, dp=shop>.5?6.:3.6; vec2 q=vec2(dot(P,T)/w,P.y/h), id=floor(q); vec2 p=(q-id)*vec2(w,h);
  vec3 d=vec3(dot(V,T),V.y,max(.001,-dot(V,N))); vec3 inv=1./(abs(d)+1e-4); float tx=(d.x>0.?w-p.x:p.x)*inv.x, ty=(d.y>0.?h-p.y:p.y)*inv.y, tz=dp*inv.z, t=min(tx,min(ty,tz)); vec3 at=vec3(p,0.)+d*t;
  float r1=h12(id+ph*31.), r2=h12(id*1.7+9.+ph*13.); vec3 wall=mix(vec3(.62,.55,.45),mix(vec3(.5,.56,.55),vec3(.68,.62,.55),r1),r2), c;
  if(t==ty) c=d.y>0.?vec3(.8,.78,.74):vec3(.26,.18,.12); else c=wall*(t==tz?1.:.8);
  if(shop>.5){ if(t==tz||t==tx){ float u=t==tz?at.x:at.z; vec2 s=vec2(u/.19,at.y/.46); float sh=fract(s.y); float gv=h12(floor(s)+1.); vec3 g=mix(vec3(.30,.20,.13),mix(vec3(.55,.45,.32),mix(vec3(.45,.14,.10),vec3(.16,.28,.32),step(.5,h12(floor(s)+41.))),step(.62,h12(floor(s)+17.))),smoothstep(.15,.9,gv))*(.6+.7*gv); if(at.y>.35&&at.y<2.6){ c=mix(g*.8,vec3(.35,.25,.17),step(sh,.12)); if(sh>.35+.55*h12(floor(s)+3.))c=wall*.45; } }
    if(t==ty&&d.y>0.){ vec2 l=abs(fract(vec2(at.x/2.6,at.z/2.))-.5); if(l.x<.3&&l.y<.09)c=vec3(3.2,3.,2.6); } }
  else if(t==tz){ vec2 b=vec2(at.x/w,at.y/h); if(b.x>.28&&b.x<.62&&b.y>.45&&b.y<.7)c=mix(vec3(.2,.26,.3),vec3(.5,.3,.2),r2); if(b.y<.3&&b.x>.15&&b.x<.8)c=mix(vec3(.25,.16,.1),vec3(.24,.28,.36),r1); }
  float ao=.45+.55*smoothstep(0.,.6,min(min(at.x,w-at.x),min(at.y,h-at.y))); c*=ao; float fall=mix(1.,.35,at.z/dp);
  cur=0.; if(shop<.5){ float cw=h12(vec2(ph*91.,3.)); if(cw>.35){ float fold=.9+.1*sin(dot(P,T)*27.+sin(P.y*1.3+ph*9.)*.8+3.*vn(vec2(dot(P,T)*3.,ph*50.))); vec3 cc=mix(vec3(.86,.83,.76),mix(vec3(.55,.6,.64),vec3(.7,.55,.42),r1),step(.8,cw)); cur=cw>.62?1.:step(.42+.2*r1,abs(fract(q.x*w/1.1)-.5)*2.); c=mix(c,cc*fold,cur*.92); fall=mix(fall,.95,cur); } }
  vec3 dayL=(uSkyHor*.55+uSunK*.10*uSunS)*fall, on=mix(vec3(1.,.62,.32),vec3(1.,.78,.52),fract(ph*37.))*(shop>.5?1.15:.8)*(.55+.45*(1.-at.z/dp))*lit; return c*(dayL+on); }
${DAY.GLSL}
float aa(float freq){ float w = length(fwidth(vWP)) * freq; return 1. - smoothstep(.2, .65, w); }
` + sh.fragmentShader.replace('#include <lights_fragment_begin>', LAMPS_LIT)
    .replace('#include <color_fragment>', `#include <color_fragment>
    int fk = int(vK + 0.5);
    {
      vec3 P = vWP; vec3 N = normalize(cross(dFdx(P), dFdy(P))); bool top = abs(N.y) > .6;
      float along = abs(N.x) > abs(N.z) ? P.z : P.x; vec3 c = diffuseColor.rgb;
      bool mvEver = vColor.b >= vColor.r; float mvR = vn(P.xz * .05 + 3.); /* an evergreen's green leans blue; mvR holds across one crown */
      ${leafy ? 'if (fk == 8 && !mvEver && mvLeafy < .97 && mvGap(P * 1.35, mvR, aa(.55))) discard;' : ''}
      if (fk >= 19 && fk <= 24) c = mvCropC(c, mvField[fk - 19]); else if (fk == 10) c = mvCropC(c, mvCrop);
      c *= 1. + (vPh - .5) * .12;
      if (fk == 1) { if (!top) { float l = fract(P.y / .2); float fa = aa(5.); c *= mix(1., mix(.88, 1., smoothstep(0., .3, l)), fa); c *= mix(.8, 1., smoothstep(0., 1.4, P.y)); } }
      else if (fk == 2) { vec2 bu = vec2(along / .24 + floor(P.y / .075) * .5, P.y / .075); vec2 f = fract(bu); float m = max(step(f.x, .06), step(f.y, .13)); float fa = aa(13.);
        if (!top) { float lum = dot(c, vec3(.33)); vec3 mort = mix(vec3(lum), vec3(.55, .51, .45), .6) * (.75 + .5 * lum); float bn = h12(floor(bu)), b2 = h12(floor(bu) + 31.);
          vec3 bc = c * (.8 + .36 * bn) * mix(vec3(1.), vec3(1.06, .94, .86), b2); if (b2 > .95) bc *= .74; bc *= .9 + .2 * vn(vec2(along, P.y) * 38.);
          float e = smoothstep(.0, .09, min(f.x - .03, 1. - f.x)) * smoothstep(.06, .24, min(f.y, 1.1 - f.y)); c = mix(c, mix(mort, bc, e), fa); mvH = e * .007 * fa + vn(vec2(along, P.y) * 60.) * .0012 * fa;
          float st = vn(vec2(along * 1.4, P.y * .09)); c *= 1. - .2 * smoothstep(.55, .85, st); }
        c *= .84 + .3 * fbm((top ? P.xz : vec2(along, P.y)) * .22); c *= mix(.8, 1., smoothstep(0., 1.4, P.y)); }
      else if (fk == 3) { float row = P.y / .2 + (top ? P.z * .42 : 0.); float tab = along / .33 + floor(row) * .5; float v = h12(vec2(floor(tab), floor(row))); float f2 = fract(row); float fa = aa(4.);
        c *= mix(1., (.82 + .3 * v) * (.86 + .14 * smoothstep(0., .3, f2)), fa); c *= .88 + .2 * fbm((top ? P.xz : vec2(along, P.y)) * .45); }
      else if (fk == 4) { float b = h12(floor(P.xz * 20.)); float fa = aa(20.); c *= mix(1., .8 + .4 * b, fa);
        float dry = smoothstep(.52, .82, fbm(P.xz * .035)); c = mix(c, c * vec3(1.22, 1.04, .62), dry * .5);
        c *= .9 + .2 * fbm(P.xz * .6); c *= 1. + (step(.5, fract(P.x / 2.4)) - .5) * .05 * aa(.4); c = mix(c, vec3(dot(c, vec3(.33))), .08); c = mvGrass(c, P.xz, aa(2.)); }
      else if (fk == 5) { float g1 = vn(P.xz * 26.), g2 = vn(P.xz * 70.); float a1 = aa(20.), a2 = aa(45.);
        float worn = fbm(P.xz * .09), cr = 0.;
        float patchy = 0.;
        c *= .92 + .32 * worn; c *= 1. + (g1 - .5) * .34 * a1 + (g2 - .5) * .42 * a2; c *= 1. - .22 * patchy; c = mix(c, c * .35, cr);
        c *= 1. - .22 * smoothstep(.55, .8, fbm(P.xz * .5 + 7.)); c *= vec3(1.04, 1.01, .96);
        mvH = (g1 * .0045 * a1 + g2 * .0022 * a2) - cr * .012; mvRo = .9 - .22 * smoothstep(.5, .75, fbm(P.xz * .5 + 7.)) - .1 * patchy; }
      else if (fk == 6) { vec2 f3 = fract(P.xz / 1.5); float j = min(min(f3.x, 1. - f3.x), min(f3.y, 1. - f3.y)); float jl = (1. - smoothstep(0., .02, j)) * aa(2.);
        if (top) { c *= mix(1., .55, jl); c *= 1. + (h12(floor(P.xz / 1.5)) - .5) * .2; mvH = -jl * .01; } vec2 cp = top ? P.xz : vec2(along, P.y); c *= .84 + .3 * fbm(cp * .9 + 3.); c *= 1. + (vn(cp * 90.) - .5) * .2 * aa(60.); c *= 1. - .3 * smoothstep(.72, .8, vn(cp * 7.)) * step(.6, vn(cp * .7 + 5.)) * aa(7.); mvH += vn(cp * 70.) * .0016 * aa(60.); }
      else if (fk == 8) { float ny = normalize(vNormal * mat3(viewMatrix)).y; /* the lobes are smooth: shade by the interpolated normal, not the face's */ vec3 q3 = P * 5.5; float lf = vn(q3.xz + q3.y * .7) * .5 + vn(q3.xy * 1.1 + q3.z * .8 + 4.) * .5, l2 = vn(P.xz * 17. + P.y * 13.) * .6 + vn(P.zy * 19. + P.x * 11.) * .4;
        float fcg = abs(dot(normalize(vNormal), normalize(vViewPosition))); ${RAGGED ? 'if (lf * .55 + l2 * .45 < .56 - 1.05 * fcg && aa(3.) > .1) discard;' : ''}
        ${RAGGED ? 'if (lf * .5 + l2 * .5 < .335 && aa(3.) > .3) discard;' : ''}
        c *= .62 + .6 * vn(P.xz * .8 + P.y * 1.3); c *= mix(1., mix(.42, 1.45, smoothstep(.25, .75, lf * .6 + l2 * .4)), aa(2.)); c *= mix(.5, 1.15, smoothstep(-.6, .7, ny)); mvH = (lf + l2 * .5) * .11 * aa(4.); c *= vec3(1. + (vPh - .5) * .16, 1., 1. - (vPh - .5) * .1);
        if (!mvEver) { c = mvLeafC(c, mvR, vPh); } }
      else if (fk == 9) { c *= .85 + .25 * fbm(P.xz * .05); c = mix(c, uSkyHor * .5, .12); }
      else if (fk == 10) { float row = abs(fract(P.x / .76 + vPh * 3.) - .5); float fa = aa(1.3); c *= mix(1., mix(.78, 1.1, smoothstep(.1, .32, row)), fa); c *= .84 + .28 * fbm(P.xz * .03); }
      else if (fk >= 19 && fk <= 24) { /* fields on Balanced and High, as on 3 March (fs-world.js fieldsHi): the low bit of the part number turns the rows */
        float dr = mod(floor(vPh * 255. + .5), 2.); vec2 q = dr > .5 ? P.zx : P.xz; /* q.x runs across the rows */
        vec3 soil = vec3(.36, .27, .19);
        if (fk == 19) { /* corn stubble: 30-inch rows of cut stalks on pale residue */
          float row = abs(fract(q.x / .76) - .5); c *= mix(1., mix(.7, 1.08, smoothstep(.05, .2, row)), aa(1.3)); c *= 1. + (h12(floor(P.xz * 5.)) - .5) * .3 * aa(5.); }
        else if (fk == 20) { /* bean stubble: 15-inch rows, fine residue, soil showing through */
          float row = abs(fract(q.x / .38) - .5); c *= mix(1., mix(.84, 1.05, smoothstep(.08, .25, row)), aa(2.6)); c *= .9 + .16 * fbm(P.xz * .12); }
        else if (fk == 21) { /* winter wheat greening: drilled rows on soil, thin in patches, two tramlines every 24 m */
          float row = abs(fract(q.x / .19) - .5); c = mix(c, mix(soil, c, .55), (1. - smoothstep(.15, .3, row)) * aa(5.));
          c = mix(c, mix(soil, c, .4), smoothstep(.6, .85, fbm(P.xz * .025)) * .55);
          float tl = fract(q.x / 24.) * 24., tr = min(abs(tl - 11.1), abs(tl - 12.9)); c = mix(c, soil * 1.25, (1. - smoothstep(.22, .34, tr)) * aa(1.2) * .8); }
        else if (fk == 22) { /* small-grain stubble: straw rows, the combine's 9 m swaths a shade apart */
          float row = abs(fract(q.x / .19) - .5); c *= mix(1., mix(.86, 1.06, smoothstep(.1, .3, row)), aa(5.)); c *= mix(1., step(.5, fract(q.x / 9.)) > .5 ? 1.05 : .94, aa(.2)); }
        else if (fk == 23) { /* plowed: furrows of turned soil, a lit and a shaded face, clods */
          float f = fract(q.x / .42); c *= mix(1., .66 + .5 * smoothstep(0., .45, f) * (1. - smoothstep(.55, 1., f)), aa(2.4)); c *= 1. + (h12(floor(P.xz * 9.)) - .5) * .3 * aa(9.); c *= .9 + .2 * fbm(P.xz * .05); }
        else { /* hay and pasture: dormant grass, tussocks, worn and bare spots */
          float b = h12(floor(P.xz * 20.)); c *= mix(1., .82 + .36 * b, aa(20.)); c *= 1. - smoothstep(.55, .78, vn(P.xz * 1.1)) * .2 * aa(1.1);
          c = mix(c, c * vec3(1.18, 1.02, .7), smoothstep(.5, .8, fbm(P.xz * .03)) * .45); }
        c *= .88 + .24 * fbm(P.xz * .011); /* wetter and drier ground across a field */ }
      else if (fk == 11) { c *= .8 + .4 * fbm(P.xz * .6); c *= 1. + (h12(floor(P.xz * 14.)) - .5) * .2 * aa(14.); }
      else if (fk == 12) { mvRo = .34; c *= .92 + .12 * vn(vec2(along * 2., P.y * .3)); }
      else if (fk == 14) { mvRo = .7; float pl = floor(along / .16); c *= .84 + .26 * h12(vec2(pl, 3.)); }
      else if (fk == 25) { float ny = normalize(vNormal * mat3(viewMatrix)).y; c *= .8 + .3 * vn(vec2(P.x + P.z, P.y * .35) * 9.) * aa(4.); c *= mix(.78, 1.08, smoothstep(-.6, .7, ny)); } /* bark: shaded round, a little ridged up close */
      else if (fk == 17) { vec2 sp = top ? P.xz : vec2(along, P.y); c *= .8 + .34 * fbm(sp * .8); c *= 1. - .22 * smoothstep(.5, .85, vn(vec2(along * 1.8, P.y * .12))); mvH = vn(sp * 45.) * .002 * aa(40.); }
      else if (fk == 18) { vec2 f = fract(P.xz / vec2(1., 3.)); float seam = max(1. - smoothstep(0., .03, f.x), 1. - smoothstep(0., .01, f.y)) * aa(3.); c *= 1. + seam * .1; c *= .8 + .3 * fbm(P.xz * .25); }
      else if (fk == 7 && uFid > .5) { c *= .06; }
      else if (fk == 7 || fk == 16) { c *= 1. - .25 * smoothstep(.4, .9, vn(vec2(P.x + P.z, P.y) * .5));
        if (fk == 16 && !top && uFid > .5) { /* curtain wall on Balanced and High: mullions and a spandrel band per floor (the panes of CURTAIN, above) */
          vec2 f = fract(vec2(along / ${CURTAIN.w}, P.y / ${CURTAIN.h})); float mul = max(1. - step(.04, f.x) * step(f.x, .96), 1. - step(.02, f.y) * step(f.y, .98)), spd = 1. - step(${CURTAIN.sill}, f.y);
          c *= mix(1., mul > .5 ? 1.35 : 1., aa(${CURTAIN.fine})) * mix(1., spd > .5 ? .72 : 1., aa(${CURTAIN.coarse})); } }
      if (mvSnow > 0. && fk != 13) {
        float up = N.y, cover = .96;
        if (fk == 5) cover = mix(.3, .8, smoothstep(.35, .62, fbm(P.xz * .16))); /* driven roads: gray, with packed snow in patches */
        else if (fk == 6) cover = .6 + .36 * smoothstep(.3, .55, fbm(P.xz * .3 + 5.));
        else if (fk == 8) { up = normalize(vNormal * mat3(viewMatrix)).y; cover = mvEver ? .8 : .4; }
        else if (fk == 25) { up = normalize(vNormal * mat3(viewMatrix)).y + .3; cover = .9; } /* along the tops of the limbs */
        else if (fk == 9) cover = .35 * smoothstep(.45, .65, fbm(P.xz * .05)); /* the river stays open, with ice at places */
        else if (fk == 10 || (fk >= 19 && fk <= 23)) cover = .8 + .16 * smoothstep(.02, .12, mvLum(c)); /* stubble and furrows show through */
        c = mvSnowC(c, P.xz, cover, up);
      }
      if (uCloud > 0. && top) { // one scrolling cloud shadow over every ground and roof, in daylight only (strength set from the sun)
        float cl = smoothstep(.5, .7, fbm(P.xz * .0011 + vec2(uWindT * .0042, uWindT * .0016))); c *= 1. - uCloud * cl;
      }
      diffuseColor.rgb = c;
    }`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      if (fk == 7 || fk == 16) roughnessFactor = .2; else if (fk == 9) roughnessFactor = .1; else if (fk == 5) roughnessFactor = .92; if (mvRo > 0.) roughnessFactor = mvRo; if (fk == 7 && uFid > .5) roughnessFactor = 1.;`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); float hx = dFdx(mvH), hy = dFdy(mvH); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); vec3 gr = sign(dt) * (hx * r1 + hy * r2); normal = normalize(abs(dt) * normal - gr); }`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (fk == 7 || fk == 16) {
        float fr = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.);
        if (fk == 16 || uFid < .5) totalEmissiveRadiance += uSkyHor * (.05 + .22 * fr) * (1. - uNight);
        float ph = vPh, th = min(.98, (uFid > .5 ? uLit * .577 * smoothstep(.25, 1., uNight) : uLit) * vLt.y) * step(.5, vLt.x), lit = vPh < th ? 1. : 0.;
        if (fk == 16) { /* a curtain wall is one quad per face: light it pane by pane (each pane its own number), not the whole face from the building's one
          number; far off, where panes are under a pixel, it fades to the share that is lit */
          vec3 Nc = normalize(cross(dFdx(vWP), dFdy(vWP))); float al = abs(Nc.x) > abs(Nc.z) ? vWP.z : vWP.x;
          vec2 q = vec2(al / ${CURTAIN.w}, vWP.y / ${CURTAIN.h}), f = fract(q); ph = h12(floor(q) + vPh * 97.);
          float mx = mix(.92, step(.04, f.x) * step(f.x, .96), aa(${CURTAIN.fine})), sp = mix(.68, step(${CURTAIN.sill}, f.y) * step(f.y, .98), aa(${CURTAIN.coarse}));
          float tc = th * ${CURTAIN.lit}; lit = mix(clamp(tc, 0., 1.), (ph < tc ? 1. : 0.), aa(${CURTAIN.coarse})) * mx * sp;
        }
        if (uFid > .5 && fk == 7) { vec3 Ng = normalize(cross(dFdx(vWP), dFdy(vWP))), Vw = normalize(vWP - cameraPosition), Rw = reflect(Vw, Ng); float fz = .06 + .94 * pow(1. - clamp(-dot(Vw, Ng), 0., 1.), 5.);
          bool car = vPh > .775 && vShop < .5 && vLt.y > 0. && abs(vWP.y) < 1.9 && abs(Ng.y) > .12; float cur = 0.; float sp = vShop > .5 && vWP.y < 3.7 ? 1. : 0.;
          vec3 Nr = normalize(vNormal * mat3(viewMatrix)); if (dot(Nr, Vw) > 0.) Nr = -Nr; vec3 wob = Rw + .012 * vec3(vn(vWP.xy * 1.3 + vWP.z) - .5, vn(vWP.zy * 1.1) - .5, vn(vWP.xz * 1.7) - .5);
          vec3 rm = car ? uSkyHor * .035 : mvRoom(vWP, Nr, sp, floor(vPh * 255. + .5) / 255., sp > .5 ? max(lit, step(.5, vLt.x) * step(1., vLt.y)) * (.35 + .65 * uNight) : lit * uNight, cur);
          totalEmissiveRadiance += mix(rm, mvMirror(normalize(wob), vWP), clamp(fz + .1 * (1. - uNight), 0., 1.)); }
        else if (uFid > .5) totalEmissiveRadiance += mix(vec3(1., .5, .2), vec3(1., .66, .34), fract(ph * 37.)) * uNight * lit * (fk == 16 ? .8 : 1.0); /* Balanced and High: about 45% of windows lit, more of them as the evening deepens, in a warmer, dimmer amber */
        else totalEmissiveRadiance += mix(vec3(1., .6, .28), vec3(1., .85, .62), fract(ph * 37.)) * uNight * lit * (fk == 16 ? 1.3 : 1.7);
      }
      if (fk == 12 && uFid > .5) { vec3 Vw = normalize(vWP - cameraPosition), Nw = normalize(normal * mat3(viewMatrix)); float fz = .04 + .8 * pow(1. - clamp(-dot(Vw, Nw), 0., 1.), 4.); totalEmissiveRadiance += mvMirror(normalize(reflect(Vw, Nw)), vWP) * fz * .8; }
      if (fk == 13) totalEmissiveRadiance += vec3(1., .64, .32) * uLamp * 5. * vLt.x;
      if (fk == 9) totalEmissiveRadiance += uSkyHor * .12 * (1. - uNight);`);
}

// kind of material: 'solid' (depth tested, casts and receives shadow), 'flat' (the ground layers: painted in order, no
// depth test, so nothing on the ground can ever float above anything painted after it), 'ground' (the base plane, writes
// depth for the contact shadows), 'ribbon' (flat, widened to stay at least about a pixel wide when far away), 'leafy' (solid, with gaps in
// crowns that have dropped their leaves; its own program, because a shader that can discard is slower on phones).
export function makeSurface(kind) {
  const ribbon = kind === 'ribbon';
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, envMapIntensity: 0.8 }); // 0.6: the lab's sky-light strength
  if (ribbon) { m.defines = { RIBBON: '' }; }
  m.onBeforeCompile = (sh) => patch(sh, ribbon, kind === 'leafy');
  m.customProgramCacheKey = () => 'fs-surface' + (ribbon ? '-r' : kind === 'leafy' ? '-l' : '');
  if (kind === 'flat' || ribbon) { m.depthTest = false; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1; }
  return m;
}

// the shadow of a mesh that holds trees, on days their crowns are thin: the same gaps, so a thinning crown throws a net and not a disc
export function makeLeafyShadow() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, DAY.U);
    sh.vertexShader = 'attribute vec2 aP; attribute vec3 color; varying vec3 vWP; varying float vTree;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vTree = aP.x > 7.5 && aP.x < 8.5 && color.b < color.r ? 1. : 0.;`);
    sh.fragmentShader = 'varying vec3 vWP; varying float vTree;\n' + NOISE + DAY.GLSL + sh.fragmentShader.replace('void main() {', 'void main() {\n if (vTree > .5 && mvGap(vWP * 1.35, vn(vWP.xz * .05 + 3.), .85)) discard;');
  };
  m.customProgramCacheKey = () => 'fs-leafy-depth';
  return m;
}

// the lamp pools (decision 3.66, fs-lights.js): one soft warm quad on the ground under each lit lamp, added to the picture. Flat like the ground
// layers (no depth test, painted at order 8.5 after the markings and before every solid), strength = the lamp uniform, so it is 0 by day.
// aP.y is the pool's strength (0..255); the normal carries the corner (±1, ±1) in x and z.
export function makePool() {
  const m = new THREE.ShaderMaterial({
    uniforms: { uLamp: FID.uLamp, uMin: FID.uMin, uHome: FID.uHome },
    vertexShader: MVLights.GLSL + 'attribute vec2 aP; varying vec2 vC; varying float vS; void main(){ vC = normal.xz; vLt = mvLight(aL); vS = aP.y / 255.0 * vLt.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uLamp; varying vec2 vC; varying float vS; void main(){ float r2 = dot(vC, vC); if (r2 >= 1.0) discard; float f = 1.0 - r2; f = f * f * (0.55 + 0.45 * f); gl_FragColor = vec4(vec3(1.0, 0.60, 0.28) * (f * vS * uLamp * 0.17), 1.0); }',
    blending: THREE.AdditiveBlending, transparent: false, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  return m;
}

// ---------- post: contact shadows (High), filmic tone, the grade, tilt-shift (an option) ----------
const QVS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const VPOS = 'uniform mat4 uInvProj; vec3 vpos(vec2 uv, float d){ vec4 p = uInvProj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }';

export class Post {
  constructor(renderer) {
    this.r = renderer; this.w = 0; this.h = 0;
    const HALF = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.RT = {
      depth: new THREE.WebGLRenderTarget(4, 4, { depthTexture: new THREE.DepthTexture(4, 4) }),
      scene: new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 }),
      lit: new THREE.WebGLRenderTarget(4, 4, HALF), ao: new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }),
      a: new THREE.WebGLRenderTarget(4, 4, HALF), b: new THREE.WebGLRenderTarget(4, 4, HALF),
    };
    this.quadScene = new THREE.Scene(); this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.quadScene.add(this.quad);
    const sh = (uniforms, fs) => new THREE.ShaderMaterial({ uniforms, vertexShader: QVS, fragmentShader: fs, depthTest: false, depthWrite: false });
    this.depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });
    // contact shadows: hemisphere SSAO from depth, half resolution (the Miniature's, kernel from a fixed seed)
    const KERNEL = []; let s0 = 5;
    const rr = () => { s0 |= 0; s0 = (s0 + 0x6D2B79F5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < 12; i++) { const v = new THREE.Vector3(rr() * 2 - 1, rr() * 2 - 1, rr() * 0.9 + 0.1).normalize(); let s = i / 12; s = 0.15 + 0.85 * s * s; v.multiplyScalar(s * (0.6 + 0.4 * rr())); KERNEL.push(v); }
    this.aoMat = sh({ tDepth: { value: this.RT.depth.depthTexture }, uProj: { value: new THREE.Matrix4() }, uInvProj: { value: new THREE.Matrix4() }, uTexel: { value: new THREE.Vector2() }, uKernel: { value: KERNEL }, uRadius: { value: 1.0 } }, `
      uniform sampler2D tDepth; uniform mat4 uProj; uniform vec2 uTexel; uniform vec3 uKernel[12]; uniform float uRadius; varying vec2 vUv;
      ${VPOS}
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
      vec3 at(vec2 uv){ return vpos(uv, texture2D(tDepth, uv).x); }
      void main(){
        vec2 uv = (floor(vUv / uTexel) + 0.5) * uTexel;
        float d = texture2D(tDepth, uv).x; if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }
        vec3 P = vpos(uv, d);
        vec3 pr = at(uv + vec2(uTexel.x, 0.0)), pl = at(uv - vec2(uTexel.x, 0.0)), pu = at(uv + vec2(0.0, uTexel.y)), pd = at(uv - vec2(0.0, uTexel.y));
        vec3 dx = abs(pr.z - P.z) < abs(P.z - pl.z) ? pr - P : P - pl;
        vec3 dy = abs(pu.z - P.z) < abs(P.z - pd.z) ? pu - P : P - pd;
        vec3 n = normalize(cross(dx, dy));
        float a = ign(gl_FragCoord.xy) * 6.2831853; vec3 rv = vec3(cos(a), sin(a), 0.0);
        vec3 t = normalize(rv - n * dot(rv, n)); vec3 b = cross(n, t); mat3 tbn = mat3(t, b, n);
        float occ = 0.0;
        for (int i = 0; i < 12; i++) {
          vec3 s = P + tbn * uKernel[i] * uRadius;
          vec4 o = uProj * vec4(s, 1.0); vec2 suv = o.xy / o.w * 0.5 + 0.5;
          float sz = at(suv).z;
          occ += (sz >= s.z + 0.004 * uRadius ? 1.0 : 0.0) * smoothstep(0.0, 1.0, uRadius / max(1e-4, abs(P.z - sz)));
        }
        gl_FragColor = vec4(vec3(1.0 - occ / 12.0), 1.0);
      }`);
    this.litMat = sh({ tScene: { value: this.RT.scene.texture }, tDepth: { value: this.RT.depth.depthTexture }, tAO: { value: this.RT.ao.texture }, uAOTexel: { value: new THREE.Vector2() }, uAmt: { value: 0.9 } }, `
      uniform sampler2D tScene; uniform sampler2D tDepth; uniform sampler2D tAO; uniform vec2 uAOTexel; uniform float uAmt; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(tScene, vUv).rgb; float d = texture2D(tDepth, vUv).x;
        if (d < 0.99999) {
          vec2 a1 = uAOTexel * 1.5;
          float ao = 0.36 * texture2D(tAO, vUv).r
            + 0.11 * (texture2D(tAO, vUv + vec2(a1.x, 0.0)).r + texture2D(tAO, vUv - vec2(a1.x, 0.0)).r + texture2D(tAO, vUv + vec2(0.0, a1.y)).r + texture2D(tAO, vUv - vec2(0.0, a1.y)).r)
            + 0.05 * (texture2D(tAO, vUv + a1).r + texture2D(tAO, vUv - a1).r + texture2D(tAO, vUv + vec2(a1.x, -a1.y)).r + texture2D(tAO, vUv + vec2(-a1.x, a1.y)).r);
          c *= mix(1.0, pow(ao, 1.5), uAmt);
        }
        gl_FragColor = vec4(c, 1.0);
      }`);
    // tilt-shift: soft away from the middle band of the screen (the Miniature's v3 band)
    const bandFS = 'uniform sampler2D tex; uniform vec2 dir; uniform float band; uniform float ramp; uniform float maxR; varying vec2 vUv;' +
      'void main(){ float d = abs(vUv.y - 0.5) * 2.0; float r = maxR * smoothstep(band, band + ramp, d); vec4 c = vec4(0.0); float w = 0.0;' +
      'for (int i = -6; i <= 6; i++) { float fi = float(i); float g = exp(-fi * fi / 18.0); c += texture2D(tex, vUv + dir * fi * r / 6.0) * g; w += g; } gl_FragColor = c / w; }';
    const bu = () => ({ tex: { value: null }, dir: { value: new THREE.Vector2() }, band: { value: 0.5 }, ramp: { value: 0.45 }, maxR: { value: 4 } });
    this.bandH = sh(bu(), bandFS); this.bandV = sh(bu(), bandFS);
    const BL = (d) => new THREE.WebGLRenderTarget(4, 4, HALF); this.BL = [BL(), BL(), BL(), BL()];
    this.brightMat = sh({ tex: { value: null }, uE: { value: 1 }, uN: { value: 0 } }, 'uniform sampler2D tex; uniform float uE; uniform float uN; varying vec2 vUv; void main(){ vec3 c = min(texture2D(tex, vUv).rgb * uE, vec3(9.)); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(mix(1.1, .5, uN), mix(2.4, 1.6, uN), l), 1.); }');
    this.blurMat = sh({ tex: { value: null }, dir: { value: new THREE.Vector2() } }, 'uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv; void main(){ vec4 c = vec4(0.); float w = 0.; for (int i = -8; i <= 8; i++) { float f = float(i), g = exp(-f * f / 22.); c += texture2D(tex, vUv + dir * f) * g; w += g; } gl_FragColor = c / w; }');
    this.finalMat = sh({ tB1: { value: null }, tB2: { value: null }, uBloom: { value: .3 }, tIn: { value: null }, uExposure: { value: 1 }, uSat: { value: 1.0 }, uContrast: { value: 0.22 }, uLift: { value: 0.01 }, uSplit: { value: 0.6 }, uVig: { value: 0.2 }, uGrain: { value: 0.018 }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uWarm: { value: 0 } }, `
      uniform sampler2D tIn; uniform sampler2D tB1; uniform sampler2D tB2; uniform float uBloom; uniform float uExposure; uniform float uSat; uniform float uContrast; uniform float uLift; uniform float uSplit; uniform float uVig; uniform float uGrain; uniform float uTime; uniform vec2 uRes; uniform float uWarm; varying vec2 vUv;
      vec3 rrt(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
      vec3 aces(vec3 c){
        const mat3 IN = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
        const mat3 OUT = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
        c *= 1.0 / 0.6; c = IN * c; c = rrt(c); c = OUT * c; return clamp(c, 0.0, 1.0); }
      vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
      float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
      void main(){
        vec3 c = aces(texture2D(tIn, vUv).rgb * uExposure + (texture2D(tB1, vUv).rgb * .5 + texture2D(tB2, vUv).rgb * .7) * uBloom);
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = clamp(mix(vec3(l), c, uSat), 0.0, 1.0);
        c = mix(c, c * c * (3.0 - 2.0 * c), uContrast);
        vec3 tint = mix(vec3(0.94, 1.0, 1.07), vec3(1.05 + 0.03 * uWarm, 1.0, 0.92 - 0.04 * uWarm), smoothstep(0.05, 0.8, l));
        c *= mix(vec3(1.0), tint, uSplit);
        c = uLift + c * (1.0 - uLift);
        vec2 q = vUv - 0.5; float r = length(q * vec2(uRes.x / uRes.y, 1.0)) / length(vec2(uRes.x / uRes.y, 1.0) * 0.5);
        c *= 1.0 - uVig * smoothstep(0.45, 1.05, r);
        c = srgb(clamp(c, 0.0, 1.0));
        c += (hash(gl_FragCoord.xy + fract(uTime) * 317.0) - 0.5) * uGrain;
        gl_FragColor = vec4(c, 1.0);
      }`);
  }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.quadScene, this.quadCam); }
  bloom(src, exposure, night) {
    const B = this.BL, bl = (t, to, x, y) => { this.blurMat.uniforms.tex.value = t; this.blurMat.uniforms.dir.value.set(x, y); this.pass(this.blurMat, to); };
    this.brightMat.uniforms.tex.value = src; this.brightMat.uniforms.uE.value = exposure; this.brightMat.uniforms.uN.value = night; this.pass(this.brightMat, B[0]);
    bl(B[0].texture, B[1], 1 / B[0].width, 0); bl(B[1].texture, B[0], 0, 1 / B[0].height);
    bl(B[0].texture, B[2], 1 / B[2].width, 0); bl(B[2].texture, B[3], 0, 1 / B[2].height);
    this.finalMat.uniforms.tB1.value = B[0].texture; this.finalMat.uniforms.tB2.value = B[3].texture;
  }
  size(w, h, samples) {
    const R = this.RT;
    if (R.scene.samples !== samples) { R.scene.samples = samples; R.scene.dispose(); }
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    for (const k of ['depth', 'scene', 'lit', 'a', 'b']) R[k].setSize(w, h);
    this.BL.forEach((b, i) => b.setSize(Math.max(1, w >> (i < 2 ? 2 : 4)), Math.max(1, h >> (i < 2 ? 2 : 4))));
    R.ao.setSize(Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(h / 2)));
  }
  dispose() { for (const k of Object.keys(this.RT)) this.RT[k].dispose(); }
}
