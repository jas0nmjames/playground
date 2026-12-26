// ===== Full scale · the far city: every building in the county, from one file =====
// data/plan/<version>/far.json (written by tools/far_city.mjs with the plan) holds what a building needs to be drawn from a distance, hit by a
// tap or walked round: its place, size, kind and the inputs of its colours. The full records (units, street names, organizations) stay in the
// 300 m chunk files, which fullscale.js fetches only near the camera, for the era kits' detail.
//
// Drawing: chunks are gathered into cells, one mesh (one draw call) each. A cell is built once. When a chunk near the camera gains its
// detail, its boxes are switched off by blanking its stretch of the cell's index (the vertices stay on the graphics card), and switched on
// again when the detail goes, so nothing is rebuilt or sent again as the camera moves.
import * as THREE from 'three';
import { Geo, massing } from './fs-kits.js';

const TEXT = ['kind', 'model', 'use', 'era_kit', 'side', 'street_id', 'landmark_id'], NUM = ['w', 'd', 'h', 'ry', 'along'];
// far.json → Map(chunk key → { cx, cz, list }), each building with the plan's own field names and values
export function decodeFar(j) {
  const out = new Map(), cells = j.chunks, m = j.chunk_m, sx = j.scale.x, sz = j.scale.z; let i = 0;
  for (let c = 0; c < cells.length; c += 3) {
    const cx = cells[c], cz = cells[c + 1], n = cells[c + 2], list = new Array(n), ox = cx * m * sx, oz = cz * m * sz; let id = 0;
    for (let k = 0; k < n; k++, i++) {
      id += j.id[i];
      const b = { building_id: 'D' + Math.floor(id / 1e6) + '-' + String(id % 1e6).padStart(6, '0'), x: (ox + j.x[i]) / sx, z: (oz + j.z[i]) / sz, recipe: j.recipe[i] };
      if (j.number[i] !== null) b.number = j.number[i];
      for (const f of NUM) if (j[f][i] !== null) b[f] = j[f][i] / j.scale[f];
      for (const f of TEXT) if (j[f][i] >= 0) b[f] = j.names[f][j[f][i]];
      list[k] = b;
    }
    out.set(cx + '_' + cz, { cx, cz, list });
  }
  return out;
}

const CELL = 8, SPLIT = 1400; // a cell is 8 × 8 chunks (2.4 km); one with more buildings than SPLIT is cut in four, and again, so building one never holds a frame up
export function farCells(far, chunkM) {
  const out = [], cut = (list, size) => {
    const by = new Map(); for (const c of list) { const k = Math.floor(c.cx / size) + '_' + Math.floor(c.cz / size); (by.get(k) || by.set(k, []).get(k)).push(c); }
    for (const l of by.values()) {
      if (size > 1 && l.reduce((n, c) => n + c.list.length, 0) > SPLIT) { cut(l, size / 2); continue; }
      let x = 0, z = 0; for (const c of l) { x += c.cx + 0.5; z += c.cz + 0.5; }
      out.push({ chunks: l, x: (x / l.length) * chunkM, z: (z / l.length) * chunkM });
    }
  };
  cut([...far.values()], CELL); return out;
}

// the meshes. add(mesh) puts one in the scene; toGeometry turns packed arrays into a geometry (fullscale.js's own)
export function makeFar({ far, chunkM, material, toGeometry, add }) {
  const todo = farCells(far, chunkM), spans = new Map(), off = new Set(); let near = null, built = 0;
  const blank = (s) => { const ix = s.index; s.kept = ix.array.slice(s.start, s.start + s.count); ix.array.fill(0, s.start, s.start + s.count); ix.addUpdateRange(s.start, s.count); ix.needsUpdate = true; };
  function buildCell(cell) {
    const g = new Geo(), at = [];
    for (const c of cell.chunks) { const start = g.idx.length; for (const b of c.list) if (b.use !== 'scenery' || b.h > 0) massing(g, b); if (g.idx.length > start) at.push([c.cx + '_' + c.cz, start, g.idx.length - start]); }
    if (g.empty) return;
    const m = new THREE.Mesh(toGeometry(g.pack()), material); m.renderOrder = 10; m.castShadow = true; m.receiveShadow = true; m.userData.layer = 'massing'; m.matrixAutoUpdate = false;
    for (const [k, start, count] of at) { const s = { index: m.geometry.index, start, count, kept: null }; spans.set(k, s); if (off.has(k)) blank(s); }
    built++; add(m);
  }
  return {
    // builds cells, the nearest to (x, z) first, for about `ms` milliseconds; false once every cell is in
    build(x, z, ms) {
      if (!todo.length) return false;
      if (!near || Math.hypot(x - near[0], z - near[1]) > 250) { near = [x, z]; todo.sort((a, b) => (b.x - x) ** 2 + (b.z - z) ** 2 - ((a.x - x) ** 2 + (a.z - z) ** 2)); } // the nearest last, to pop
      const t0 = performance.now(); do buildCell(todo.pop()); while (todo.length && performance.now() - t0 < ms);
      return true;
    },
    // whether a chunk's boxes are drawn (off while its detail stands in their place)
    show(k, on) {
      if (on === !off.has(k)) return; if (on) off.delete(k); else off.add(k);
      const s = spans.get(k); if (!s) return;
      if (!on) { blank(s); return; }
      s.index.array.set(s.kept, s.start); s.kept = null; s.index.addUpdateRange(s.start, s.count); s.index.needsUpdate = true;
    },
    stats: () => ({ cells: built, left: todo.length, chunks: spans.size, off: off.size }),
  };
}
