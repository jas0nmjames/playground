// Served in place of three.js by the Full scale tests that need its numbers and not its picture: the real library, with a renderer that draws nothing.
// Software WebGL takes a second or more a frame; with this, hundreds of the city's own frames run in a second. It keeps what the city relies on: an
// array counts as sent to the graphics card (its onUpload runs) the first time its mesh is drawn, and the shadow map is drawn when it is asked for.
export * from './three.module.min.js?drawn';
export class WebGLRenderer {
  constructor(o) { this.domElement = o.canvas; this.shadowMap = { enabled: false, needsUpdate: false }; this.info = { reset() {}, render: { calls: 0, triangles: 0 } }; this.pr = 1; this.sent = new WeakSet(); window.__drawn = { shadows: 0, sky: 0, scene: null, renderer: this }; }
  setPixelRatio(p) { this.pr = p; } setSize(w, h) { this.domElement.width = Math.floor(w * this.pr); this.domElement.height = Math.floor(h * this.pr); }
  setRenderTarget() {} setClearColor() {} clear() {} clearDepth() {} dispose() {} forceContextLoss() {}
  render(scene, cam) {
    if (scene.children.length > 5) window.__drawn.scene = scene;
    if (this.shadowMap.needsUpdate && this.shadowMap.enabled) { this.shadowMap.needsUpdate = false; window.__drawn.shadows++; }
    scene.traverse((m) => { if (!m.isMesh || !m.visible || !m.layers.test(cam.layers)) return; for (const a of [...Object.values(m.geometry.attributes), m.geometry.index]) if (a && !this.sent.has(a)) { this.sent.add(a); if (a.onUploadCallback) a.onUploadCallback(); } });
  }
}
export class PMREMGenerator { fromScene() { window.__drawn.sky++; return { texture: null, dispose() {} }; } dispose() {} }
