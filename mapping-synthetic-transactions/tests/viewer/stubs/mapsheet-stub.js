// A stand-in for city/mapsheet.js (builder b's MapSheet) so the app shell can be checked on its own. It records every call
// and draws a 44 px button into the control slot. Routed in by tests/viewer/shell.test.cjs.
(function () {
  const log = (window.__mapCalls = { init: [], mount: [], update: 0, last: null, open: [], close: 0, page: 0 });
  let opened = false, host = null;
  window.MapSheet = {
    init(o) { log.init.push(!!(o && o.page)); },
    mountControl(view, el) {
      log.mount.push(view); host = el; el.innerHTML = '';
      const b = document.createElement('button'); b.type = 'button'; b.id = 'mapctl-btn'; b.textContent = 'Map'; b.setAttribute('aria-label', 'Map: ' + view);
      b.style.cssText = 'width:44px;height:44px;border-radius:10px;border:1px solid #7D8797;background:#fff;font:600 12px sans-serif';
      b.addEventListener('click', () => this.open({ mode: view, opener: b })); el.appendChild(b);
    },
    updateControl(o) { log.update++; log.last = o; },
    open(o) { log.open.push({ mode: o.mode, opener: !!o.opener, centre: o.centre || null }); opened = true; return Promise.resolve(); },
    close() { log.close++; opened = false; },
    isOpen: () => opened,
    frame() {},
    enterPage() { log.page++; },
  };
})();
