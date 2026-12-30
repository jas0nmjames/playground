// Keeps the page still behind what covers it, on touch screens (decision 3.116). A finger that lands where nothing scrolls (a heading, a
// bar, a short list) hands its swipe to the page: on an iPhone the whole city slides, and pulling down far enough reloads it. A swipe inside
// one of the covers now either scrolls something in that cover or does nothing. What does scroll keeps its swipe to itself with
// overscroll-behavior: contain in the styles. Two fingers, a page zoomed in with them, and sliders are left alone.
//   holdPage('#rail, .menu')   the covers, as one selector
(function () {
  const scrolls = (el, axis) => { const s = getComputedStyle(el), y = axis === 'y';
    return /auto|scroll/.test(y ? s.overflowY : s.overflowX) && (y ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth) > 1; };
  window.holdPage = function (covers) {
    let from = null, stop = null; // where the finger landed; whether this swipe is held, decided on its first move
    document.addEventListener('touchstart', (e) => { stop = null; from = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
    document.addEventListener('touchmove', (e) => {
      if (!from || e.touches.length !== 1) return;
      if (stop === null) {
        const t = e.target, el = t && t.nodeType === 1 ? t : t && t.parentElement, cover = el && el.closest(covers); stop = false;
        if (cover && !el.closest('input[type=range]') && !(window.visualViewport && visualViewport.scale > 1.01)) {
          const axis = Math.abs(e.touches[0].clientX - from.x) > Math.abs(e.touches[0].clientY - from.y) ? 'x' : 'y'; stop = true;
          for (let n = el; n; n = n.parentElement) { if (scrolls(n, axis)) { stop = false; break; } if (n === cover) break; }
        }
      }
      if (stop && e.cancelable) e.preventDefault();
    }, { passive: false });
  };
})();
