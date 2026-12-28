// ===== Full scale · the lettering atlases for signs (decision 3.36) =====
// Two small shared canvases of names, drawn on demand: one for shop and place signs, one for street-name blades. A name is drawn
// once, the first time a chunk that shows it is built, in the next free cell; pages (1024 × 512) are added when one is full. The
// text is only ever a name from the plan (fs-fine.js `planSigns`). Fonts: Figtree where the page has loaded it, else Arial.
import * as THREE from 'three';
import { shopStyle } from './fs-fine.js';

const SPEC = {
  shop: { cw: 512, ch: 64, pw: 1024, ph: 512, draw(g, x, y, w, h, text) { const [bg, fg] = shopStyle(text); frame(g, x, y, w, h, text, bg, fg, 40, 700); } },
  // house numbers: one digit a cell (brass on a dark plate), drawn once, so a number is its digits' quads, never a new cell
  num: { cw: 48, ch: 64, pw: 768, ph: 128, draw(g, x, y, w, h, text) { g.fillStyle = '#1d1f21'; g.fillRect(x, y, w, h); g.fillStyle = '#e3c88a'; g.font = '700 50px Figtree, "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x + w / 2, y + h / 2 + 3); } },
  street: { cw: 256, ch: 32, pw: 1024, ph: 512, draw(g, x, y, w, h, text) { frame(g, x, y, w, h, text, '#1f6b3f', '#ffffff', 22, 700); } },
};
function frame(g, x, y, w, h, text, bg, fg, px, wt) {
  g.fillStyle = bg; g.fillRect(x, y, w, h);
  g.strokeStyle = fg; g.globalAlpha = 0.85; g.lineWidth = Math.max(2, h / 16); g.strokeRect(x + h / 12, y + h / 12, w - h / 6, h - h / 6); g.globalAlpha = 1;
  const face = (p) => `${wt} ${p}px Figtree, "Helvetica Neue", Arial, sans-serif`; g.font = face(px);
  while (g.measureText(text).width > w - h * 0.7 && px > 8) { px -= 2; g.font = face(px); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x + w / 2, y + h / 2 + 1);
}
export class Atlas {
  constructor(name) { this.name = name; this.s = SPEC[name]; this.pages = []; this.map = new Map(); this.n = 0; this.cols = this.s.pw / this.s.cw; this.per = this.cols * (this.s.ph / this.s.ch); this.mats = []; }
  page(i) {
    let p = this.pages[i]; if (p) return p;
    const c = document.createElement('canvas'); c.width = this.s.pw; c.height = this.s.ph;
    const tex = new THREE.CanvasTexture(c); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 4;
    const mat = new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: this.name === 'street' ? 0.3 : 0.45 });
    mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -2;
    p = this.pages[i] = { c, g: c.getContext('2d'), tex, mat }; this.mats.push(mat); return p;
  }
  // the cell of a name: { atlas, page, u0, v0, u1, v1 } (v runs down the canvas)
  cell(text) {
    let e = this.map.get(text);
    if (!e) {
      const i = this.n++, pg = Math.floor(i / this.per), j = i % this.per, col = j % this.cols, row = Math.floor(j / this.cols), s = this.s, p = this.page(pg);
      s.draw(p.g, col * s.cw, row * s.ch, s.cw, s.ch, text); p.tex.needsUpdate = true;
      const eu = 1 / s.pw, ev = 1 / s.ph; // a pixel's inset, so a neighbour's colour does not bleed in at a distance
      e = { atlas: this.name, page: pg, u0: (col * s.cw + 1) * eu, u1: ((col + 1) * s.cw - 1) * eu, v0: (row * s.ch + 1) * ev, v1: ((row + 1) * s.ch - 1) * ev };
      this.map.set(text, e);
    }
    return e;
  }
  // texture bytes held: every page, RGBA with its mip chain
  get bytes() { return this.pages.length * this.s.pw * this.s.ph * 4 * (4 / 3); }
  // night: a shop sign glows a little (a lit sign), a blade barely
  setNight(k) { for (const m of this.mats) m.emissiveIntensity = this.name === 'street' ? 0.3 + 0.1 * k : 0.45 + 0.15 * k; } // a daytime floor, so a sign in shade still reads
  dispose() { for (const p of this.pages) { p.tex.dispose(); p.mat.dispose(); } this.pages = []; this.map.clear(); this.mats = []; this.n = 0; }
}
