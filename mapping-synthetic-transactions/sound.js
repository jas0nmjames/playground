// ===== Medianville in Motion v3 · sound: a quiet city in the background, a pluck for each record =====
// Ported from the project's sound lab (Mix A, chosen Nov 20, 2026). Everything is generated with the Web Audio API.
// Sound is off until the person turns it on (the speaker button or the S key). The mix is remembered in this browser.
// In the Miniature the camera's zoom picks the mix. In Full scale you stand somewhere, so you hear that place (city/ear.js, decision 3.114): the cars,
// buses and walkers you see, each on its own side; the roads, the river and the leaves near you; birds, cicadas and crickets by date and hour.
(function () {
  'use strict';
  const KEY = 'medianville-sound-v1';
  // The mix was saved under this key before the city was renamed (Nov 20, 2026). It's read once, copied to KEY and removed.
  const OLD_KEY = 'halvern-v3-sound-v1';
  const DEF = { master: 0.7, amb: { on: true, vol: 0.25 }, rec: { on: true, vol: 0.6 } };
  let set = JSON.parse(JSON.stringify(DEF));
  const load = () => {
    try {
      const v = localStorage.getItem(KEY);
      if (v !== null) return v;
      const old = localStorage.getItem(OLD_KEY);
      if (old !== null) { try { localStorage.setItem(KEY, old); localStorage.removeItem(OLD_KEY); } catch (e) {} }
      return old;
    } catch (e) { return null; }
  };
  try { const s = JSON.parse(load() || 'null'); if (s && s.amb && s.rec) set = { master: Number.isFinite(+s.master) ? +s.master : DEF.master, amb: { on: !!s.amb.on, vol: +s.amb.vol }, rec: { on: !!s.rec.on, vol: +s.rec.vol } }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) {} };

  // pitch by record kind (C major pentatonic); failures get their own low thud
  const NOTE = { purchase: 523.25, bill: 587.33, income: 783.99, service: 261.63, unpaid: 293.66 };
  const THRESH = 12; // records a second; above this, single plucks give way to a pluck cloud
  const CAM = {
    street: { traffic: 1, hiss: 1, veh: 1, bus: 1, cross: 1, birds: 1, wind: 0.55, voices: 1, verb: 0.12, lp: 10000 },
    tabletop: { traffic: 0.85, hiss: 0.45, veh: 0.5, bus: 0.6, cross: 0.35, birds: 0.7, wind: 0.8, voices: 0.55, verb: 0.28, lp: 4200 },
    skyline: { traffic: 0.7, hiss: 0.12, veh: 0.12, bus: 0.18, cross: 0, birds: 0.35, wind: 1.3, voices: 0.18, verb: 0.55, lp: 1300 },
  };
  const lerpCam = (A, B, f) => { const o = {}; for (const k in A) o[k] = A[k] + (B[k] - A[k]) * f; return o; };

  // the same three for Full scale, where the place adds the rest: on the street it is clear and close, high up it is far away
  const FULL = { street: { verb: 0.1, lp: 15000, veh: 0.3, bus: 0.3 }, low: { verb: 0.24, lp: 6500, veh: 0.3, bus: 0.35 }, high: { verb: 0.5, lp: 1500, veh: 0.05, bus: 0.08 } };

  // ---------- day curves (minutes 0–1439) ----------
  let SER = null;
  function smooth(a, w) { const n = a.length, o = new Float32Array(n), h = w >> 1; for (let i = 0; i < n; i++) { let s = 0; for (let j = -h; j <= h; j++) s += a[(i + j + n) % n]; o[i] = s / (2 * h + 1); } return o; }
  function norm(a, q = 0.95) { const s = Array.from(a).sort((x, y) => x - y), p = s[Math.floor(q * (s.length - 1))] || 1; return a.map((v) => Math.min(1.4, v / p)); }
  function build() {
    const sd = window.H && H.soundDensity;
    let car, bus, walk, inp;
    if (sd) ({ car, bus, walk, inp } = sd);
    else { // placeholder day: every record stands in for traffic and people out
      car = new Float32Array(1440); for (const r of (window.H && H.records) || []) car[Math.min(1439, Math.floor(r._t))]++;
      bus = car.map((v) => v * 0.15); walk = car.map((v) => v * 0.1); inp = car;
    }
    const D = (window.MVDay && MVDay.D) || { rise: 6.8, set: 18.2 }; // birds follow the day's own sunrise and sunset
    const birds = new Float32Array(1440).map((_, i) => { const h = i / 60; return Math.min(1, Math.exp(-Math.pow((h - D.rise - 0.3) / 0.7, 2)) + (h > D.rise + 0.7 && h < D.set - 0.6 ? 0.22 : 0) + 0.35 * Math.exp(-Math.pow((h - D.set + 0.3) / 0.45, 2))); });
    SER = {
      traffic: norm(smooth(car.map((c, i) => c + 2 * bus[i]), 41)).map((v) => 0.06 + 0.94 * v),
      bus: norm(smooth(bus, 41)), walk: norm(smooth(walk.map((w, i) => w + 0.15 * inp[i]), 31)),
      voices: norm(smooth(inp, 31)).map((v) => 0.04 + 0.96 * v), birds,
      src: sd, iso: D.iso,
    };
  }
  const at = (a, m) => { m = ((m % 1440) + 1440) % 1440; const i = Math.floor(m), f = m - i; return a[i] * (1 - f) + a[(i + 1) % 1440] * f; };

  // ---------- engine ----------
  let ctx = null, E = null, on = false;
  const poisson = (l) => { if (l <= 0) return 0; if (l > 30) return Math.max(0, Math.round(l + Math.sqrt(l) * (Math.random() * 2 - 1))); const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; };
  function engine(c) {
    const sr = c.sampleRate, e = { c, ends: [], voices: 0, acc: {}, rate: 0, tok: 1, cnt: {}, fails: 0, at: [], here: null, pl: null };
    const noise = (sec, brown) => { const b = c.createBuffer(2, sr * sec, sr); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w * 0.5; } } return b; };
    const ir = (sec, dec) => { const b = c.createBuffer(2, sr * sec, sr); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < d.length; i++) { lp = lp * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = lp * Math.pow(1 - i / d.length, dec); } } return b; };
    const G = (v = 0) => { const g = c.createGain(); g.gain.value = v; return g; };
    const F = (t, f, q = 0.7) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; };
    const loop = (buf) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, Math.random() * buf.duration); return s; };
    e.white = noise(3, false); const brown = noise(4, true); e.G = G; e.F = F; e.loop = loop;
    e.master = G(0); const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 3; lim.ratio.value = 18; lim.attack.value = 0.002; lim.release.value = 0.2;
    e.master.connect(lim); lim.connect(c.destination);
    e.amb = G(0); e.rec = G(0); e.amb.connect(e.master); e.rec.connect(e.master);
    e.ambLP = F('lowpass', 4200, 0.5); e.ambIn = G(1); e.ambIn.connect(e.ambLP); e.ambLP.connect(e.amb);
    const verb = c.createConvolver(); verb.buffer = ir(2.8, 3); e.verbRet = G(0.3); verb.connect(e.verbRet); e.verbRet.connect(e.ambIn); e.send = G(1); e.send.connect(verb);
    const rv = c.createConvolver(); rv.buffer = ir(1.3, 4); const rvg = G(0.22); rv.connect(rvg); rvg.connect(e.rec); e.rsend = G(1); e.rsend.connect(rv);
    const t1 = loop(brown); e.tLP = F('lowpass', 380, 0.4); e.gTraffic = G(0); t1.connect(e.tLP); e.tLP.connect(e.gTraffic); e.gTraffic.connect(e.ambIn);
    const t2 = loop(e.white), tBP = F('bandpass', 1100, 0.6); e.gHiss = G(0); t2.connect(tBP); tBP.connect(e.gHiss); e.gHiss.connect(e.ambIn);
    const w1 = loop(e.white); e.wBP = F('bandpass', 420, 1.3); e.gWind = G(0); w1.connect(e.wBP); e.wBP.connect(e.gWind); e.gWind.connect(e.ambIn); e.gWind.connect(e.send);
    const v1 = loop(brown); e.gVoices = G(0); e.vAM = G(0.5); v1.connect(e.vAM);
    [[520, 5, 1], [1250, 6, 0.7], [2400, 7, 0.35]].forEach(([f, q, a]) => { const b = F('bandpass', f, q), g = G(a); e.vAM.connect(b); b.connect(g); g.connect(e.gVoices); });
    e.gVoices.connect(e.ambIn); e.gVoices.connect(e.send);
    return e;
  }
  const ramp = (p, v, t, tc = 0.35) => p.setTargetAtTime(v, t, tc);
  const env = (g, t, a, pk, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(pk, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const track = (e, n, stop) => { e.ends.push(stop); e.voices++; n.stop(stop); };
  const nsrc = (e, t) => { const s = e.c.createBufferSource(); s.buffer = e.white; s.start(t, Math.random() * 2); return s; };
  const pan = (e, v) => { const p = e.c.createStereoPanner(); p.pan.value = v; return p; };

  function vehicle(e, t, big, lvl) {
    const c = e.c, d = big ? 5.2 : 2.4 + Math.random() * 2, dir = Math.random() < 0.5 ? -1 : 1, pk = (big ? 0.5 : 0.32) * lvl * (0.6 + Math.random() * 0.6);
    const p = c.createStereoPanner(); p.pan.setValueAtTime(-0.85 * dir, t); p.pan.linearRampToValueAtTime(0.85 * dir, t + d);
    const g = e.G(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pk, t + d * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    const n = nsrc(e, t), bp = e.F('bandpass', 380, 0.9); bp.frequency.setValueAtTime(big ? 260 : 360, t); bp.frequency.linearRampToValueAtTime(big ? 520 : 900 + Math.random() * 300, t + d * 0.5); bp.frequency.linearRampToValueAtTime(big ? 220 : 300, t + d); n.connect(bp); bp.connect(g);
    const o = c.createOscillator(); o.type = 'sawtooth'; const f0 = big ? 36 : 50 + Math.random() * 30; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 1.05, t + d * 0.5); o.frequency.linearRampToValueAtTime(f0 * 0.9, t + d);
    const olp = e.F('lowpass', big ? 200 : 160, 0.7), og = e.G(big ? 0.9 : 0.5); o.connect(olp); olp.connect(og); og.connect(g); o.start(t);
    g.connect(p); p.connect(e.ambIn); const s = e.G(0.12); g.connect(s); s.connect(e.send);
    track(e, n, t + d + 0.05); o.stop(t + d + 0.05);
    if (big && Math.random() < 0.55) { const h = nsrc(e, t + d * 0.62), hp = e.F('highpass', 2600, 0.7), hg = e.G(), hpn = pan(e, 0.2 * dir); env(hg, t + d * 0.62, 0.02, 0.16 * lvl, 0.7); h.connect(hp); hp.connect(hg); hg.connect(hpn); hpn.connect(e.ambIn); track(e, h, t + d * 0.62 + 0.8); }
  }
  function chirp(e, t, lvl) { const o = e.c.createOscillator(), g = e.G(), p = pan(e, -0.35); o.frequency.setValueAtTime(2700, t); o.frequency.exponentialRampToValueAtTime(3500, t + 0.035); env(g, t, 0.004, 0.05 * lvl, 0.05); o.connect(g); g.connect(p); p.connect(e.ambIn); o.start(t); track(e, o, t + 0.08); }
  function bird(e, t, lvl) {
    const c = e.c, kind = Math.floor(Math.random() * 3), n = 1 + Math.floor(Math.random() * 5), base = 2200 + Math.random() * 2200, p = pan(e, Math.random() * 1.6 - 0.8), bus = e.G(0.07 * lvl);
    bus.connect(p); p.connect(e.ambIn); const s = e.G(0.5); bus.connect(s); s.connect(e.send);
    let tt = t;
    for (let i = 0; i < n; i++) {
      const d = 0.05 + Math.random() * 0.1, o = c.createOscillator(), g = e.G();
      if (kind === 0) { o.frequency.setValueAtTime(base, tt); o.frequency.exponentialRampToValueAtTime(base * 1.5, tt + d); }
      else if (kind === 1) { o.frequency.setValueAtTime(base * 1.4, tt); o.frequency.exponentialRampToValueAtTime(base * 0.8, tt + d); }
      else { o.frequency.value = base; const m = c.createOscillator(), mg = e.G(base * 0.08); m.frequency.value = 28 + Math.random() * 14; m.connect(mg); mg.connect(o.frequency); m.start(tt); m.stop(tt + d + 0.02); }
      env(g, tt, 0.01, 1, d); o.connect(g); g.connect(bus); o.start(tt); track(e, o, tt + d + 0.03); tt += d + 0.04 + Math.random() * 0.1;
    }
  }
  // ---------- Full scale: the sounds of a place ----------
  // Eight seconds of insects are made once and looped, one buffer a step, so nothing holds up a frame.
  function insects(c, cicada) {
    const sr = 22050, sec = 8, b = c.createBuffer(1, sr * sec, sr), d = b.getChannelData(0), n = d.length;
    if (cicada) { // two of them: a buzz near 5 kHz that swells and falls away
      for (const [f, am, turns, ph] of [[4900, 172, 1, 0], [5600, 196, 2, 2.1]]) for (let i = 0; i < n; i++) {
        const t = i / sr, swell = Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * turns * t) / sec + ph), 1.5), a = 0.5 + 0.5 * Math.sin(2 * Math.PI * am * t);
        d[i] += 0.3 * swell * a * a * Math.sin(2 * Math.PI * f * t);
      }
    } else for (let k = 0; k < 7; k++) { // seven crickets, each with its own pitch, pace and distance: three or four short pulses a chirp
      const f = 4100 + ((k * 337) % 800), chirps = 15 + ((k * 5) % 9), pulses = 3 + (k % 2), amp = 0.4 / (1 + k * 0.6), off = (k * 0.37) % 1;
      for (let j = 0; j < chirps; j++) for (let p = 0; p < pulses; p++) {
        const s0 = Math.floor((((j + off) / chirps) * sec + p * 0.026) * sr), L = Math.floor(0.017 * sr);
        for (let i = 0; i < L; i++) d[(s0 + i) % n] += amp * Math.sin((Math.PI * i) / L) * Math.sin((2 * Math.PI * f * i) / sr);
      }
    }
    return b;
  }
  const CARS = 6; // cars and buses heard one by one, the nearest first
  function placeSounds(e) {
    const c = e.c, P = { out: e.G(1), cars: new Map(), pool: [], steps: new Map(), gust: 0.5, idle: 0, on: false }, to = (n, p) => { n.connect(p); p.connect(P.out); };
    const hw = e.loop(e.white), hb = e.F('bandpass', 620, 0.45); P.gHwy = e.G(0); P.pHwy = pan(e, 0); hw.connect(hb); hb.connect(P.gHwy); to(P.gHwy, P.pHwy);
    const wa = e.loop(e.white), wb = e.F('bandpass', 760, 0.5), wc = e.F('bandpass', 1900, 1.4); P.gWater = e.G(0); P.gCreek = e.G(0); P.pWater = pan(e, 0); wa.connect(wb); wb.connect(P.gWater); wa.connect(wc); wc.connect(P.gCreek); to(P.gWater, P.pWater); P.gCreek.connect(P.pWater);
    const le = e.loop(e.white), lh = e.F('highpass', 1700, 0.5), ll = e.F('lowpass', 6500, 0.5); P.gLeaves = e.G(0); le.connect(lh); lh.connect(ll); ll.connect(P.gLeaves); P.gLeaves.connect(P.out);
    P.gCic = e.G(0); P.gCri = e.G(0); P.gCic.connect(P.out); P.gCri.connect(P.out);
    const two = (buf, g) => { for (const v of [-0.55, 0.55]) { const s = e.loop(buf), p = pan(e, v); s.connect(p); p.connect(g); } }; // the same loop twice, from two starts, one on each side
    P.todo = [() => two(insects(c, true), P.gCic), () => two(insects(c, false), P.gCri)];
    return P;
  }
  // one car's or bus's own sound, kept while it is near: tires and an engine
  function motor(e) {
    const v = { id: null, x: 0, z: 0, d: 0, sp: 0, big: false, f: 52 + Math.random() * 26 }, c = e.c;
    v.g = e.G(0); v.p = pan(e, 0); v.bp = e.F('bandpass', 600, 0.8); v.o = c.createOscillator(); v.o.type = 'sawtooth'; v.o.frequency.value = v.f; v.lp = e.F('lowpass', 180, 0.7); v.og = e.G(0.45);
    v.ng = e.G(1); e.loop(e.white).connect(v.bp); v.bp.connect(v.ng); v.ng.connect(v.g); v.o.connect(v.lp); v.lp.connect(v.og); v.og.connect(v.g); v.g.connect(v.p); v.p.connect(e.pl.out); const s = e.G(0.1); v.g.connect(s); s.connect(e.send); v.o.start();
    return v;
  }
  const near = (d, half) => 1 / (1 + Math.pow(d / half, 1.6));
  // the movers around: { id, kind: 'car' | 'bus' | 'walk', x, z, d: metres walked (walkers) }. Heard only at a pace a street has: in fast playback they are a blur
  function movers(e, now, dt, here, list, playing) {
    const P = e.pl, H0 = here.h, dist = (m) => Math.hypot(m.x - here.x, m.z - here.z, H0), ride = [], walk = [];
    for (const m of list) { m.dist = dist(m); if (m.kind === 'walk') { if (m.dist < 14) walk.push(m); } else if (m.dist < 110) ride.push(m); }
    ride.sort((a, b) => a.dist - b.dist); ride.length = Math.min(ride.length, CARS);
    const ids = new Set(ride.map((m) => m.id));
    for (const [id, v] of P.cars) if (!ids.has(id)) { ramp(v.g.gain, 0, now, 0.25); P.cars.delete(id); v.free = now + 1; P.pool.push(v); }
    for (const m of ride) {
      let v = P.cars.get(m.id);
      if (!v) { const i = P.pool.findIndex((x) => x.free < now); v = i >= 0 ? P.pool.splice(i, 1)[0] : P.cars.size + P.pool.length < CARS + 3 ? motor(e) : null; if (!v) continue; Object.assign(v, { id: m.id, x: m.x, z: m.z, d: m.dist, sp: 0, big: m.kind === 'bus', still: 0 }); P.cars.set(m.id, v); continue; }
      const sp = Math.hypot(m.x - v.x, m.z - v.z) / dt, away = (m.dist - v.d) / dt, was = v.sp; v.sp += (sp - v.sp) * 0.4; v.x = m.x; v.z = m.z; v.d = m.dist;
      const fast = v.sp > 45, go = playing && !fast ? 0.14 + 0.86 * Math.min(1, v.sp / 10) : 0, back = MVEar.behind(here, m.x, m.z) ? 0.75 : 1;
      ramp(v.g.gain, (v.big ? 0.62 : 0.4) * go * near(m.dist, v.big ? 12 : 8) * back, now, 0.12); ramp(v.p.pan, MVEar.side(here, m.x, m.z), now, 0.1);
      ramp(v.bp.frequency, ((v.big ? 380 : 520) + 900 * near(m.dist, 14) * Math.min(1, v.sp / 12)) * back, now, 0.15); ramp(v.ng.gain, 0.15 + 0.85 * Math.min(1, v.sp / 8), now, 0.2);
      ramp(v.o.frequency, (v.big ? v.f * 0.65 : v.f) * (0.75 + Math.min(1, v.sp / 14) * 0.6) * (343 / (343 + Math.max(-40, Math.min(40, away)))), now, 0.12); v.lp.frequency.value = v.big ? 220 : 180;
      if (v.big && playing && !fast && was > 1.5 && v.sp <= 1.5 && m.dist < 60 && e.voices < 140) { const t = now + 0.1, h = nsrc(e, t), hp = e.F('highpass', 2600, 0.7), hg = e.G(), hp2 = pan(e, MVEar.side(here, m.x, m.z)); env(hg, t, 0.02, 0.2 * near(m.dist, 12), 0.8); h.connect(hp); hp.connect(hg); hg.connect(hp2); hp2.connect(P.out); track(e, h, t + 0.9); } // the brakes let go of their air as it stops
    }
    // the steps of the three nearest people walking by, one each 70 cm they cover
    walk.sort((a, b) => a.dist - b.dist); const seen = new Set();
    for (const m of walk.slice(0, 3)) {
      const k = Math.floor(m.d / 0.7), b = P.steps.get(m.id); seen.add(m.id); P.steps.set(m.id, k);
      if (b === undefined || !playing || Math.abs(k - b) !== 1 || e.voices > 130) continue;
      const t = now + Math.random() * 0.02, s = nsrc(e, t), f = e.F('bandpass', 850 + (k % 2) * 160, 1.6), g = e.G(), p = pan(e, MVEar.side(here, m.x, m.z)); env(g, t, 0.003, 0.3 * near(m.dist, 3.5), 0.055); s.connect(f); f.connect(g); g.connect(p); p.connect(P.out); track(e, s, t + 0.08);
    }
    for (const id of P.steps.keys()) if (!seen.has(id)) P.steps.delete(id);
  }
  // the place around the camera, each step; `here` is null in the Miniature, and the sounds fade and then stop
  function around(e, now, dt, cam, playing) {
    const here = cam.here; e.here = here || null;
    if (!here && !e.pl) return; const P = e.pl || (e.pl = placeSounds(e)), k = cam.hear || {};
    if (here && !P.on) { P.out.connect(e.ambIn); P.on = true; } P.idle = here ? 0 : P.idle + dt;
    if (!here && P.on && P.idle > 3) { P.out.disconnect(); P.on = false; }
    if (here && P.todo.length) P.todo.shift()();
    if (Math.random() < dt * 0.35) P.gust = 0.25 + Math.random() * 0.75; // the wind comes and goes, and the leaves with it
    ramp(P.gHwy.gain, 0.32 * (k.hwy || 0) * (cam.busy || 0), now, 0.6); ramp(P.gWater.gain, 0.14 * (k.water || 0) * (here && here.creek ? 0.5 : 1), now, 0.6);
    ramp(P.gCreek.gain, here && here.creek ? 0.08 * (k.water || 0) * (0.5 + Math.random()) : 0, now, 0.07); ramp(P.gLeaves.gain, 0.055 * (k.leaves || 0) * P.gust, now, 1.1);
    ramp(P.gCic.gain, 0.055 * (k.cicadas || 0), now, 1); ramp(P.gCri.gain, 0.062 * (k.crickets || 0), now, 1);
    if (here) { ramp(P.pHwy.pan, here.hwySide, now, 0.2); ramp(P.pWater.pan, here.waterSide, now, 0.2); }
    movers(e, now, dt, here || { x: 0, z: 0, h: 1e5, heading: 0 }, (on && set.amb.on && here && cam.movers) || [], playing);
  }

  function pluck(e, t, f, gain, pv) {
    const c = e.c, out = e.G(1), p = pan(e, pv); out.connect(p); p.connect(e.rec); const s = e.G(0.5); out.connect(s); s.connect(e.rsend);
    const o = c.createOscillator(), lp = e.F('lowpass', f * 6, 1), g = e.G(); o.type = 'triangle'; o.frequency.value = f;
    lp.frequency.setValueAtTime(f * 8, t); lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.25); env(g, t, 0.004, gain * 2.2, 0.3);
    o.connect(lp); lp.connect(g); g.connect(out); o.start(t); track(e, o, t + 0.4);
  }
  function thud(e, t, gain, pv) { const o = e.c.createOscillator(), g = e.G(), p = pan(e, pv); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.22); env(g, t, 0.004, gain * 2.2, 0.28); o.connect(g); g.connect(p); p.connect(e.rec); o.start(t); track(e, o, t + 0.35); }

  // how loud and on which side a record of this kind sounds: anywhere in the Miniature; in Full scale from its place, near ones louder
  // and far ones quieter, but always heard
  function whence(e, k) {
    const i = e.here ? e.at.findIndex((a) => a[0] === k) : -1; if (i < 0) return [e.here ? 0.7 : 1, Math.random() * 1.2 - 0.6];
    const [, x, z] = e.at.splice(i, 1)[0], h = e.here; return [0.6 + 0.8 * near(Math.hypot(x - h.x, z - h.z), 120 + h.h), MVEar.side(h, x, z)];
  }
  // one step: real seconds [now, now + dt), at day minute m
  function step(e, now, dt, m, cam, playing) {
    e.ends = e.ends.filter((x) => x > now); e.voices = e.ends.length;
    const L = { traffic: at(SER.traffic, m), bus: at(SER.bus, m), walk: at(SER.walk, m), voices: at(SER.voices, m), birds: at(SER.birds, m) };
    ramp(e.master.gain, on ? set.master : 0, now, 0.08);
    ramp(e.amb.gain, set.amb.on ? set.amb.vol : 0, now, 0.15);
    ramp(e.rec.gain, set.rec.on ? set.rec.vol : 0, now, 0.15);
    ramp(e.ambLP.frequency, cam.lp, now, 0.3); ramp(e.verbRet.gain, cam.verb, now, 0.3);
    // the background follows the time of day in real seconds, so it never speeds up with playback
    ramp(e.gTraffic.gain, 0.14 * L.traffic * cam.traffic, now, 0.8); ramp(e.tLP.frequency, 260 + 380 * L.traffic, now, 1);
    ramp(e.gHiss.gain, 0.025 * L.traffic * cam.hiss, now, 0.8);
    if (Math.random() < dt * 0.4) ramp(e.wBP.frequency, 280 + Math.random() * 500, now, 2);
    ramp(e.gWind.gain, (0.022 + 0.018 * Math.random()) * cam.wind, now, 1.5);
    cam.busy = L.traffic; around(e, now, dt, cam, playing);
    ramp(e.gVoices.gain, 0.055 * L.voices * cam.voices, now, 0.8);
    for (let k = 0; k < 3; k++) e.vAM.gain.setTargetAtTime(0.25 + Math.random() * 0.75, now + Math.random() * dt, 0.04);
    if (on && set.amb.on && e.voices < 140) {
      const n1 = poisson(dt * 0.55 * L.traffic * (cam.veh > 0 ? cam.often ?? 1 : 0)); for (let i = 0; i < n1; i++) vehicle(e, now + Math.random() * dt, false, cam.veh);
      const n2 = poisson(dt * 0.09 * L.bus * (cam.bus > 0 ? cam.often ?? 1 : 0)); for (let i = 0; i < n2; i++) vehicle(e, now + Math.random() * dt, true, cam.bus);
      const song = cam.song ?? L.birds;
      if (song > 0.02) { const n3 = poisson(dt * 1.6 * song); for (let i = 0; i < n3; i++) bird(e, now + Math.random() * dt, cam.birds); }
      const hr = m / 60;
      if (cam.cross > 0.02 && hr > 6 && hr < 22 && L.walk > 0.08) for (let k = Math.ceil(now * 1.6); k < (now + dt) * 1.6; k++) { const tt = k / 1.6; if (tt % 15 < 6) chirp(e, tt, cam.cross * Math.min(1, L.walk)); }
    }
    // records: the kinds counted since the last step
    let tot = 0; for (const k in e.cnt) tot += e.cnt[k];
    // how busy it is, over about a second: one step is a twentieth of one, where a single record already looks like twenty a second
    if (dt > 0) e.rate += (tot / dt - e.rate) * (1 - Math.exp(-dt));
    const rate = e.rate, go = on && set.rec.on && e.voices < 180;
    if (rate <= THRESH) {
      for (const k in e.cnt) { e.acc[k] = (e.acc[k] || 0) + e.cnt[k]; while (e.acc[k] >= 1) { e.acc[k] -= 1; const w = whence(e, k); if (go) pluck(e, now + Math.random() * dt, NOTE[k] || 523.25, 0.11 * w[0], w[1]); } }
    } else if (tot) { // pluck cloud: a sample that grows only a little busier and louder as the count climbs
      e.acc = {};
      const lg = Math.log10(1 + rate / THRESH), dens = Math.min(0.9, 0.45 + 0.15 * lg), cg = Math.min(0.085, 0.07 * (1 + 0.1 * lg)), ks = Object.keys(e.cnt), n = poisson(dt * THRESH * dens);
      for (let i = 0; i < n; i++) { let r = Math.random() * tot, k = ks[0]; for (const kk of ks) { r -= e.cnt[kk]; if (r <= 0) { k = kk; break; } } if (go) pluck(e, now + Math.random() * dt, NOTE[k] || 523.25, cg, Math.random() * 1.4 - 0.7); }
    }
    e.tok = Math.min(1, e.tok + 3 * dt); // records that didn't work: always heard, at most 3 a second
    if (e.fails && e.tok >= 1) { e.tok -= 1; const w = whence(e, 'fail'); if (go) thud(e, now + Math.random() * dt, 0.11 * w[0], w[1]); }
    e.cnt = {}; e.fails = 0; e.at.length = 0;
  }

  // Full scale: the place the camera stands in, looked at five times a second, and the cars, buses and people around it
  let spot = null, spotAt = 0; const about = [];
  function fullMix(at, m, list) {
    const here = MVEar.place(at), k = MVEar.hour(here, m), z = Math.log(Math.max(2, here.h) / 2) / Math.log(60), f = z < 1 ? lerpCam(FULL.street, FULL.low, z) : lerpCam(FULL.low, FULL.high, Math.min(1, Math.log(here.h / 120) / Math.log(20)));
    return { ...f, lp: f.lp * k.muffle, traffic: k.traffic, hiss: k.hiss, cross: k.cross, wind: k.wind, voices: k.voices, birds: 0.35 + 0.65 * here.near, song: k.birds, often: Math.min(1, here.road + here.hum * (1 - here.near)), here, hear: k, movers: list };
  }
  function fullCamera(S, F) {
    const now = performance.now(); if (!spot || now - spotAt > 200) { spotAt = now; spot = fullMix(MVEar.from(F), S.t, about); }
    about.length = 0; if (F.around && !S.rm && spot.here.h < 110) F.around(120, about);
    return spot;
  }

  // camera: zoom and tilt choose between street, tabletop and skyline
  function camera(S) {
    const F = S.view === 'full' && App.views && App.views.full; if (F && F.getCam && window.MVEar && window.MVPlan && MVPlan.county) return fullCamera(S, F);
    const z = Math.log(App.cam.zoom / App.ZMIN) / Math.log(App.ZMAX / App.ZMIN); // 0 far … 1 close
    let c = z < 0.45 ? lerpCam(CAM.skyline, CAM.tabletop, Math.max(0, z / 0.45) * 0.6 + 0.4) : lerpCam(CAM.tabletop, CAM.street, (z - 0.45) / 0.55);
    if (S.view === 'mini' && window.MiniView && MiniView.angle) { const p = MiniView.angle().pitch; if (p < 22) c = lerpCam(c, CAM.skyline, Math.min(1, (22 - p) / 14)); }
    return c;
  }

  // ---------- public hooks the app calls ----------
  let acc = 0;
  const Sound = (window.MedianvilleSound = {
    rec(vk, r) {
      if (!E || !on) return; if (vk === 'fail') E.fails++; else E.cnt[vk] = (E.cnt[vk] || 0) + 1;
      // in Full scale a record sounds from where it happens; when there are too many to hear one by one (the cloud) its place isn't looked up
      if (r && E.here && E.rate <= THRESH && window.MVPlan && MVPlan.addr && E.at.length < 40) { const p = MVPlan.recordEnds(r).b; E.at.push([vk, p[0], p[1]]); }
    },
    frame(dt) {
      if (!E) return; acc += dt; if (acc < 0.05) return; // schedule about 20 times a second
      if (!SER || (window.H && SER.src !== H.soundDensity) || (window.MVDay && SER.iso !== MVDay.D.iso)) build(); // the day came in, or another was picked
      const S = App.S; step(E, ctx.currentTime + 0.12, acc, S.t, camera(S), S.playing); acc = 0;
    },
    toggle(force) {
      const want = force === undefined ? !on : !!force;
      try {
        if (want && !ctx) { const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); build(); E = engine(ctx); }
        if (want && ctx.state !== 'running') ctx.resume().catch(() => {}); // not waited for: a browser that won't start its audio never answers, and watchOutput below says so
        on = want;
      } catch (err) { on = false; console.error(err); }
      ui(); say(on ? 'Sound on.' : 'Sound off.');
      watchOutput();
    },
    get on() { return on; },
  });
  function say(msg) { const l = document.getElementById('live'); if (!l) return; l.textContent = ''; setTimeout(() => (l.textContent = msg), 30); }
  // Some browsers report the audio as running but never start its clock (no output device, such as an embedded
  // browser), and some keep it suspended; either way nothing plays. A moment after sound is turned on, check that the
  // clock has moved, and say so in the panel if it hasn't. A hidden tab stops the clock on purpose, so it's not checked.
  let watchT = 0;
  function watchOutput() {
    clearTimeout(watchT);
    const note = document.getElementById('snd-note'); if (!note) return;
    if (!on || !ctx) { note.hidden = true; return; }
    const t0 = ctx.currentTime;
    watchT = setTimeout(() => {
      if (document.hidden) return;
      const stuck = on && ctx && ctx.currentTime - t0 < 0.2;
      if (stuck && note.hidden) say('No sound is playing: this browser isn’t playing audio from the page.');
      note.hidden = !stuck;
    }, 1200);
  }
  // a hidden tab stops the animation, so stop the sound with it
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });

  // ---------- controls: the speaker button and its panel ----------
  function ui() {
    const b = document.getElementById('snd-btn'); if (!b) return;
    b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on);
    b.querySelector('.snd-w').style.display = on ? '' : 'none'; b.querySelector('.snd-x').style.display = on ? 'none' : '';
    b.setAttribute('aria-label', on ? 'Sound on. Open sound settings' : 'Sound off. Open sound settings');
    const p = document.getElementById('snd-pop'); if (!p) return;
    p.querySelector('#snd-on').textContent = on ? 'Turn sound off' : 'Turn sound on';
    p.querySelector('#snd-on').setAttribute('aria-pressed', String(on));
    for (const k of ['amb', 'rec']) { const t = p.querySelector(`[data-snd-t="${k}"]`); t.setAttribute('aria-pressed', String(set[k].on)); t.textContent = set[k].on ? 'On' : 'Off'; }
    p.querySelector('[data-snd-r="master"]').value = set.master; p.querySelector('[data-snd-r="amb"]').value = set.amb.vol; p.querySelector('[data-snd-r="rec"]').value = set.rec.vol;
  }
  function mount() {
    const b = document.getElementById('snd-btn'), p = document.getElementById('snd-pop'); if (!b || !p) return;
    const open = (v) => { p.hidden = !v; b.setAttribute('aria-expanded', String(v)); };
    b.addEventListener('click', () => open(p.hidden));
    document.addEventListener('click', (e) => { if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) open(false); });
    p.parentElement.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !p.hidden) { e.stopPropagation(); open(false); b.focus(); } }); // from the button too, where the focus still is
    p.parentElement.addEventListener('focusout', (e) => { if (!p.hidden && e.relatedTarget && !p.parentElement.contains(e.relatedTarget)) open(false); });   // tabbing on closes it, as it does Flows and View settings
    p.querySelector('#snd-on').addEventListener('click', () => Sound.toggle());
    p.querySelectorAll('[data-snd-t]').forEach((t) => t.addEventListener('click', () => { const k = t.dataset.sndT; set[k].on = !set[k].on; save(); ui(); }));
    p.querySelectorAll('[data-snd-r]').forEach((r) => r.addEventListener('input', () => { const k = r.dataset.sndR; if (k === 'master') set.master = +r.value; else set[k].vol = +r.value; save(); }));
    p.querySelector('#snd-reset').addEventListener('click', () => { set = JSON.parse(JSON.stringify(DEF)); save(); ui(); });
    ui();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();

  // for tests: where Full scale's sound stands, and what it is playing one by one
  Sound._place = () => (E ? { here: E.here && { district: E.here.district, h: E.here.h, road: E.here.road }, cars: E.pl ? [...E.pl.cars.values()].map((v) => ({ id: v.id, d: v.d, sp: v.sp, gain: v.g.gain.value })) : [], walkers: E.pl ? E.pl.steps.size : 0, playing: !!(E.pl && E.pl.on), about: about.length } : null);

  // offline check for tests: renders a few seconds without speakers and reports the level
  // at: a place in Full scale ({ x, z, h, heading }) instead of the Miniature; movers(t): who is around it at second t; raw: the samples too
  Sound._offline = async (startMin, secs, minPerSec, { at = null, movers = () => [], raw = false, recs: withRecs = true } = {}) => {
    if (!SER || SER.src !== H.soundDensity) build();
    const oc = new OfflineAudioContext(2, 44100 * secs, 44100), e = engine(oc), was = on; on = true;
    const recs = H.records, T = (i) => recs[i]._t; let m = startMin, idx = H.indexAt ? H.indexAt(m) : 0;
    for (let t = 0; t < secs - 0.3; t += 0.05) {
      const m1 = m + 0.05 * minPerSec;
      while (idx < recs.length && T(idx) <= m1) { const vk = recs[idx]._vk; if (withRecs) { if (vk === 'fail') e.fails++; else e.cnt[vk] = (e.cnt[vk] || 0) + 1; if (at && window.MVPlan && MVPlan.addr && e.rate <= THRESH) { const p = MVPlan.recordEnds(recs[idx]).b; e.at.push([vk, p[0], p[1]]); } } idx++; }
      step(e, t + 0.05, 0.05, m, at ? fullMix(typeof at === 'function' ? at(t) : at, m, movers(t)) : CAM.tabletop, true); m = m1;
    }
    on = was;
    const r = await oc.startRendering(); let pk = 0, q = 0, n = 0;
    for (let ch = 0; ch < 2; ch++) { const d = r.getChannelData(ch); for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > pk) pk = a; q += d[i] * d[i]; n++; } }
    return { peak: +pk.toFixed(3), rmsDb: +(10 * Math.log10(q / n)).toFixed(1), ...(raw ? { data: [r.getChannelData(0), r.getChannelData(1)] } : {}) };
  };
})();
