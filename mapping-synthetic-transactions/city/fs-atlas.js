// ===== Full scale · the lettering atlases for signs (decision 3.36) =====
// Two small shared canvases of names, drawn on demand: one for shop and place signs, one for street-name blades. A name is drawn
// once, the first time a chunk that shows it is built, in the next free cell; pages (1024 × 512) are added when one is full. The
// text is only ever a name from the plan (fs-fine.js `planSigns`). Fonts: Figtree where the page has loaded it, else Arial.
import * as THREE from 'three';
import { shopStyle } from './fs-fine.js';

const SPEC = {
  shop: { cw: 512, ch: 64, pw: 1024, ph: 512, draw(g, x, y, w, h, text, look) { const [bg, fg] = shopStyle(text, look); frame(g, x, y, w, h, text, bg, fg, 40, 700); } },
  // house numbers: one digit a cell (brass on a dark plate), drawn once, so a number is its digits' quads, never a new cell
  num: { cw: 48, ch: 64, pw: 768, ph: 128, draw(g, x, y, w, h, text) { g.fillStyle = '#1d1f21'; g.fillRect(x, y, w, h); g.fillStyle = '#e3c88a'; g.font = '700 50px Figtree, "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x + w / 2, y + h / 2 + 3); } },
  street: { cw: 256, ch: 32, pw: 1024, ph: 512, draw(g, x, y, w, h, text) { frame(g, x, y, w, h, text, '#1f6b3f', '#ffffff', 22, 700); } },
};
function frame(g, x, y, w, h, text, bg, fg, px, wt) {
  g.fillStyle = bg; g.fillRect(x, y, w, h);
  g.strokeStyle = fg; g.globalAlpha = 0.85; g.lineWidth = Math.max(2, h / 16); g.strokeRect(x + h / 12, y + h / 12, w - h / 6, h - h / 6); g.globalAlpha = 1;
  const face = (p) => `${wt} ${p}px Figtree, "Helvetica Neue", Arial, sans-serif`; g.font = face(px);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const room = w - h * 0.7, words = text.split(' ');
  if (words.length > 1 && g.measureText(text).width > room * 1.5) { // a long name goes on two lines, split where they come out most even
    px = Math.round(h * 0.4); g.font = face(px); let best = null;
    for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), c = words.slice(i).join(' '), m = Math.max(g.measureText(a).width, g.measureText(c).width); if (!best || m < best.m) best = { a, c, m }; }
    while (Math.max(g.measureText(best.a).width, g.measureText(best.c).width) > room && px > 8) { px -= 1; g.font = face(px); }
    g.fillText(best.a, x + w / 2, y + h * 0.3 + 1); g.fillText(best.c, x + w / 2, y + h * 0.71 + 1); return;
  }
  while (g.measureText(text).width > room && px > 8) { px -= 2; g.font = face(px); }
  g.fillText(text, x + w / 2, y + h / 2 + 1);
}
export class Atlas {
  // k: the scale the cells are drawn at (0.5 on a phone: a quarter of the memory, on a screen a third as wide)
  constructor(name, k = 1) { this.name = name; this.s = SPEC[name]; this.k = k; this.pages = []; this.map = new Map(); this.cols = this.s.pw / this.s.cw; this.per = this.cols * (this.s.ph / this.s.ch); this.at = null; this.night = 0; }
  page(i) {
    let p = this.pages[i]; if (p) return p;
    const c = document.createElement('canvas'); c.width = this.s.pw * this.k; c.height = this.s.ph * this.k;
    const tex = new THREE.CanvasTexture(c); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 4;
    const mat = new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: this.glow() });
    mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -2;
    const g = c.getContext('2d'); g.scale(this.k, this.k);
    return (this.pages[i] = { c, g, tex, mat });
  }
  // the cell of a name in a look: { atlas, page, u0, v0, u1, v1 } (v runs down the canvas)
  cell(text, look = '') {
    const key = text + '|' + look; let e = this.map.get(key);
    if (!e) {
      if (!this.at || this.at.j >= this.per || !this.pages[this.at.page]) { let i = 0; while (this.pages[i]) i++; this.at = { page: i, j: 0 }; } // the first page number not in use
      const pg = this.at.page, j = this.at.j++, col = j % this.cols, row = Math.floor(j / this.cols), s = this.s, p = this.page(pg);
      s.draw(p.g, col * s.cw, row * s.ch, s.cw, s.ch, text, look); p.tex.needsUpdate = true;
      const eu = 1 / s.pw, ev = 1 / s.ph; // a pixel's inset, so a neighbour's colour does not bleed in at a distance
      e = { atlas: this.name, page: pg, u0: (col * s.cw + 1) * eu, u1: ((col + 1) * s.cw - 1) * eu, v0: (row * s.ch + 1) * ev, v1: ((row + 1) * s.ch - 1) * ev };
      this.map.set(key, e);
    }
    return e;
  }
  // let go of every page whose number is not in `used` (a Set): about 1,300 names are lettered in the whole county, and a visitor who roams
  // it would otherwise hold them all. A name on a dropped page is drawn again when a chunk next asks for it.
  release(used) {
    let n = 0;
    this.pages.forEach((p, i) => { if (!p || used.has(i)) return; p.tex.dispose(); p.mat.dispose(); this.pages[i] = null; n++; for (const [t, e] of this.map) if (e.page === i) this.map.delete(t); });
    return n;
  }
  // texture bytes held: every page, RGBA with its mip chain
  get bytes() { return this.pages.filter(Boolean).length * this.s.pw * this.s.ph * this.k * this.k * 4 * (4 / 3); }
  // night: a shop sign glows a little (a lit sign), a blade barely
  glow() { return this.name === 'street' ? 0.3 + 0.1 * this.night : 0.45 + 0.15 * this.night; } // a daytime floor, so a sign in shade still reads
  setNight(k) { this.night = k; for (const p of this.pages) if (p) p.mat.emissiveIntensity = this.glow(); }
  dispose() { this.release(new Set()); this.pages = []; this.map.clear(); this.at = null; }
}
