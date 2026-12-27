// The Systems lens beside the live city, in Full scale (decision 4.15): which of a block's circumstances the panel lists,
// where each one touches the city, and the panel's HTML. Nothing here touches the page or the 3D city, so it runs in Node.
// The words come from systems-lens/blocks.json; the places from data/plan/v3/lens-places.json (tools/lens_places.py).
(function (root) {
  // the layers in the stack's order, with the lens's colors and the ink each takes (decisions 4.7 and 1.4f)
  const LAYERS = [
    { k: 'econ', l: 'E', name: 'Economic', pace: 'changes over years', c: '#A77D1E', ink: '#0E1B2E' },
    { k: 'pol', l: 'P', name: 'Political', pace: 'changes over decades', c: '#1F3B83', ink: '#fff' },
    { k: 'env', l: 'B', name: 'Built and natural', pace: '', c: '#38927D', ink: '#0E1B2E' },
    { k: 'soc', l: 'S', name: 'Social and cultural', pace: '', c: '#785D7F', ink: '#fff' },
    { k: 'hist', l: 'H', name: 'Historical', pace: 'lasts a century', c: '#6A3A04', ink: '#fff' },
  ];
  const layerOf = (c) => LAYERS.find((l) => l.k === (c.layer === 'cult' ? 'soc' : c.layer)) || LAYERS[0];
  const sideOf = (c) => c.side || 'hurt';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  // every circumstance that holds on the block: its own, its district's and the citywide ones
  function all(doc, block) {
    return block.contexts.map((c) => ({ ...c, scope: c.scope || 'block', beside: Array.isArray(c.beside) ? c.beside : [] }))
      .concat((doc.citywide || []).map((c) => ({ ...c, scope: 'city', beside: (c.beside || {})[block.id] || [] })));
  }
  // where an entry touches the city: its places' keys, 'told' (never drawn on the land), or its scope
  function whereOf(places, block, c) {
    const k = block.id + '/' + c.id;
    if (places && places.entries[k]) return { keys: places.entries[k] };
    if (places && places.told.includes(k)) return { told: true };
    return { scope: c.scope };
  }
  // what the panel lists. With a pattern: what it rests on, what helped beside that, and what else holds at the same
  // building; the rest waits under "more". In the district tier: the district's. Otherwise: the block's own, then the rest.
  function pick(doc, places, block, { pattern, district, side = 'both' }) {
    const list = all(doc, block), by = new Map(list.map((c) => [c.id, c]));
    const p = pattern && block.patterns.find((x) => x.id === pattern);
    let near;
    if (p) {
      near = new Set(p.links.filter((id) => by.has(id)));
      for (const id of near) for (const u of by.get(id).under || []) if (by.has(u)) near.add(u); // a Set grows as it is walked
      const at = (c) => (places && places.entries[block.id + '/' + c.id] || []).filter((k) => places.places[k].b && places.places[k].b.length === 1);
      const linked = new Set(p.links.filter((id) => by.has(id)).flatMap((id) => at(by.get(id))));
      for (const c of list) if (!near.has(c.id) && (c.beside.some((id) => near.has(id)) && c.scope !== 'city' || at(c).some((k) => linked.has(k)))) near.add(c.id);
    } else near = new Set(list.filter((c) => c.scope === (district ? 'district' : 'block')).map((c) => c.id));
    const seen = (c) => side === 'both' || sideOf(c) === 'mixed' || sideOf(c) === side;
    const order = (a, b) => LAYERS.indexOf(layerOf(a)) - LAYERS.indexOf(layerOf(b));
    const first = (c) => (p && p.links.includes(c.id) ? 0 : 1);
    return { main: list.filter((c) => near.has(c.id) && seen(c)).sort((a, b) => order(a, b) || first(a) - first(b)), more: list.filter((c) => !near.has(c.id) && seen(c)).sort(order) };
  }
  // the entry the panel opens on: the first one the pattern links to that has a place, else the first with a place
  function firstPick(places, block, main, pattern) {
    const p = pattern && block.patterns.find((x) => x.id === pattern), placed = main.filter((c) => whereOf(places, block, c).keys);
    const c = (p && placed.find((x) => p.links.includes(x.id))) || placed[0];
    return c ? c.id : null;
  }
  function whereText(places, block, c) {
    const w = whereOf(places, block, c);
    if (w.keys) return { pin: true, t: w.keys.map((k) => places.places[k].name).join(' · ') };
    if (w.told) return { t: 'Told here, not drawn on the city' };
    return { t: w.scope === 'city' ? 'Across Medianville' : w.scope === 'district' ? `Across ${block.districtName.replace(/^The /, 'the ')}` : `Covers all of ${block.name}` };
  }
  const chip = (l, cls = '') => `<span class="lb-sq ${cls}" style="background:${l.c};color:${l.ink}" aria-hidden="true">${l.l}</span>`;
  const PIN = '<svg width="11" height="13" viewBox="0 0 11 13" aria-hidden="true"><path d="M5.5 12C3 8.8 1.5 7 1.5 4.9a4 4 0 0 1 8 0C9.5 7 8 8.8 5.5 12z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  function entryHTML(places, block, c, open) {
    const l = layerOf(c), w = whereText(places, block, c), s = sideOf(c), city = c.scope === 'city', both = s === 'mixed';
    const year = c.year === 'today' ? 'Now' : String(c.year || '').replace(/^./, (m) => m.toUpperCase());
    const more = !open ? '' : `<div class="lb-body" id="lb-b-${esc(c.id)}"><p>${esc(c.body)}</p>${c.left ? `<p><b>${both ? 'The other side' : c.scope === 'district' ? 'What it left out' : 'Who was left out'}:</b> ${esc(c.left)}</p>` : ''}${c.contested ? `<p><b>Contested:</b> ${esc(c.contested)}</p>` : ''}</div>`;
    return `<li class="lb-e${open ? ' on' : ''}" style="--lc:${l.c}"><button type="button" data-lctx="${esc(c.id)}" aria-expanded="${!!open}"${open ? ` aria-controls="lb-b-${esc(c.id)}"` : ''}>${chip(l)}<span><small>${l.name}${l.pace ? ` · ${l.pace}` : ''}</small><b>${esc(c.title)}</b><small>${esc(year)}${s === 'hurt' ? '' : ` · <em>${both ? 'Hurt and helped' : 'Helped'}</em>`} · <span class="${w.pin ? 'lb-pin' : ''}">${w.pin ? PIN : ''}${esc(w.t)}</span></small></span></button>${more}</li>`;
  }
  // v: { id, pattern, district, side, ctx, more } · o: { about (the line over the list), subject (HTML of the record or household) }
  function html(doc, places, block, v, o) {
    const { main, more } = pick(doc, places, block, v), side = v.side || 'both', li = (c) => entryHTML(places, block, c, c.id === v.ctx);
    const radios = [['hurt', 'What hurt'], ['helped', 'What helped'], ['both', 'Both']].map(([k, t]) => `<input type="radio" name="lbside" id="lb-${k}" value="${k}"${k === side ? ' checked' : ''}><label for="lb-${k}">${t}</label>`).join('');
    return `<p class="eyebrow"><span>Systems lens</span></p><h2 id="sheet-title" tabindex="-1" class="title">${esc(block.name)}</h2>
      <p class="dim">${v.district ? `Across ${esc(block.districtName.replace(/^The /, 'the '))}. ${esc(block.name)} is its mapped block.` : esc(block.districtName)}</p>${o.subject || ''}
      <fieldset class="seg lb-side"><legend>Show</legend>${radios}</fieldset>
      <h3>${esc(o.about)}</h3>${main.length ? `<ul class="lb">${main.map(li).join('')}</ul>` : `<p class="dim">Nothing here ${side === 'helped' ? 'helped' : 'hurt'}. ${more.length ? 'The list below has more.' : ''}</p>`}
      ${more.length ? `<details class="lb-more"${v.more ? ' open' : ''}><summary>${more.length} more on this block, its district and the city</summary><ul class="lb">${more.map(li).join('')}</ul></details>` : ''}
      <button type="button" class="btn lb-full" data-lens-stack>Open the full stack</button>
      <p class="hist-note"><span class="composite">Composite</span>These circumstances are drawn from documented US patterns and set on an invented block. They surround people’s choices; they are not any one household’s history.</p>`;
  }

  // the middle of what a place covers, and how far across it is, in plan metres. near: for a long road, the stretch closest to this point
  function spotOf(p, near) {
    let pts = p.b ? p.b.map((q) => [q[1], q[2]]) : p.poly ? p.poly.flat() : null;
    if (!pts) {
      let best = null;
      for (let i = 1; i < p.line.length; i++) {
        const [ax, az] = p.line[i - 1], [bx, bz] = p.line[i], L = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((near[0] - ax) * (bx - ax) + (near[1] - az) * (bz - az)) / L));
        const x = ax + t * (bx - ax), z = az + t * (bz - az), d = Math.hypot(x - near[0], z - near[1]); if (!best || d < best.d) best = { x, z, d };
      }
      return { x: best.x, z: best.z, span: 500 };
    }
    const xs = pts.map((q) => q[0]), zs = pts.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, span: Math.max(x1 - x0, z1 - z0) };
  }
  // where the camera looks so a point sits in the middle of the part of the picture the panel leaves clear. below and right:
  // the shares of the picture's height and width it covers; pitch and heading in the camera's terms, fov in degrees
  function aim(pt, { h, pitch, heading, fov, aspect, below = 0, right = 0 }) {
    const D = Math.PI / 180, tan = Math.tan((fov * D) / 2), up = Math.atan(below * tan), back = h / Math.tan(pitch * D), far = h / Math.tan(Math.max(4, pitch - up / D) * D);
    const toCam = far - back, side = right * tan * aspect * Math.hypot(h, far), s = Math.sin(heading), c = Math.cos(heading);
    return { x: pt.x + s * toCam + c * side, z: pt.z + c * toCam - s * side };
  }
  const api = { LAYERS, layerOf, all, pick, firstPick, whereOf, whereText, html, spotOf, aim };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MVLensBeside = api;
})(typeof window !== 'undefined' ? window : globalThis);
