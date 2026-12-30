// The visitor feedback form (decision 6.11). One form, in feedback/index.html: that page works without this script, which sends the
// message without leaving the page and, on the city, opens the same form as a dialog from any [data-feedback] link.
(function () {
  const BASE = new URL('.', document.currentScript.src); // .../feedback/
  const THANKS = 'Thank you. It’s sent.', MAY_REPLY = 'If you left an email, Jason may write back.';

  // What the message is about: a record's id and its day. Shown in the form, where the visitor can take it off.
  function setAbout(form, rec, day) {
    const box = form.querySelector('.fb-about'), ok = /^[A-Z]\d{1,9}$/.test(rec || '');
    const dayOk = /^\d{4}-\d{2}-\d{2}$/.test(day || '') && !isNaN(new Date(day + 'T12:00:00Z'));
    const text = ok ? `Record ${rec}` + (dayOk ? ' · ' + new Date(day + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '') : '';
    box.hidden = !ok; box.querySelector('b').textContent = text; box.querySelector('input').value = text;
  }

  function wire(form, onSent) {
    const err = form.querySelector('.fb-error'), send = form.querySelector('.fb-send');
    let busy = false;
    form.querySelector('.fb-about button').addEventListener('click', () => { setAbout(form, null); form.elements.message.focus(); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); if (busy) return;
      err.textContent = '';
      if (!form.elements.message.value.trim()) { err.textContent = 'Please write a message first.'; form.elements.message.focus(); return; }
      busy = true; send.setAttribute('aria-disabled', 'true'); send.textContent = 'Sending…';
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
      try {
        const res = await fetch(BASE.pathname, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString(), signal: stop.signal });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        form.reset(); setAbout(form, null); onSent();
      } catch (x) {
        err.textContent = 'It didn’t send. Your message is still here, so please try again in a moment.';
      } finally {
        clearTimeout(timer); busy = false; send.removeAttribute('aria-disabled'); send.textContent = 'Send';
        if (err.textContent) send.scrollIntoView({ block: 'nearest' }); // the line above it can push the button off a small screen
      }
    });
  }

  // ---- the page itself
  const own = document.querySelector('form.fb-form');
  if (own) {
    const qs = new URLSearchParams(location.search);
    setAbout(own, qs.get('record'), qs.get('day'));
    wire(own, () => {
      const h = document.querySelector('h1'), p = document.querySelector('.fb-lede');
      own.remove(); h.textContent = THANKS; p.textContent = MAY_REPLY; h.tabIndex = -1; h.focus();
    });
    return;
  }

  // ---- over the city
  let dlg = null, loading = null, opener = null, last = null;
  const outside = () => document.querySelectorAll('header.top, main.body, footer.bar');
  const isOpen = () => !!dlg && !dlg.root.hidden;

  async function build() {
    const stop = new AbortController(), late = setTimeout(() => stop.abort(), 8000); // no answer: the link goes to the page instead
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('feedback.css', BASE);
    const styled = new Promise((ok, no) => { css.onload = ok; css.onerror = no; }); document.head.append(css);
    const res = await fetch(BASE, { signal: stop.signal }); if (!res.ok) throw new Error('HTTP ' + res.status);
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html'), form = document.adoptNode(doc.querySelector('form.fb-form'));
    const ask = doc.querySelector('.fb-lede').textContent, title = doc.querySelector('h1').textContent;
    await Promise.race([styled, new Promise((ok, no) => stop.signal.addEventListener('abort', no))]); clearTimeout(late);
    const root = document.createElement('div'); root.className = 'fb-dlg'; root.hidden = true;
    root.innerHTML = `<div class="fb-dim" data-fb-close></div>
      <section class="fb-card" role="dialog" aria-modal="true" aria-labelledby="fb-h">
        <button type="button" class="iconbtn fb-x" data-fb-close aria-label="Close"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4.5 4.5l9 9M13.5 4.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
        <h2 id="fb-h" tabindex="-1"></h2><p class="fb-lede"></p>
        <button type="button" class="fb-send" data-fb-close>Back to the city</button>
      </section>`;
    const card = root.querySelector('.fb-card'), head = root.querySelector('h2'), lede = root.querySelector('.fb-lede'), back = card.lastElementChild;
    back.before(form); document.body.append(root);
    const show = (sent) => { head.textContent = sent ? THANKS : title; lede.textContent = sent ? MAY_REPLY : ask; form.hidden = sent; back.hidden = !sent; };
    wire(form, () => { show(true); if (isOpen()) head.focus(); });
    root.addEventListener('click', (e) => { if (e.target.closest('[data-fb-close]')) close(); });
    dlg = { root, card, head, form, show };
  }

  // A message being written stays in the form when the dialog is closed and opened again.
  async function open(link) {
    const from = last = link.href;
    try { await (loading = loading || build()); } catch (e) { location.href = from; return; } // couldn't load it here: go to the page
    if (isOpen()) return;
    const qs = new URL(from).searchParams;
    opener = link.nodeType ? link : null; setAbout(dlg.form, qs.get('record'), qs.get('day')); dlg.show(false);
    dlg.root.hidden = false; dlg.card.scrollTop = 0;
    for (const el of outside()) el.inert = true;
    const N = window.App && App.Nav; if (N) N.show('feedback', location.href); // its own step, so the browser's Back closes it and keeps the message (decision 3.104)
    dlg.head.focus({ preventScroll: true });
  }
  function close(fromPop) {
    if (!isOpen()) return;
    dlg.root.hidden = true;
    for (const el of outside()) el.inert = false;
    if (window.App && App.syncInert) App.syncInert(); // what a panel still covers stays out of reach
    if (fromPop !== true && window.App && App.Nav) App.Nav.back('feedback');
    const shown = (el) => el && document.contains(el) && el.offsetParent !== null; // the menu that held the link is closed by now
    const back = [opener, document.getElementById('menu-btn'), document.getElementById('scene')].find(shown);
    opener = null; back && back.focus({ preventScroll: true });
  }

  window.MedianvilleFeedback = { isOpen, close, open: () => { if (last) open({ href: last }); } }; // for the city's history steps: Forward opens it again

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-feedback]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab gets the page
    e.preventDefault(); open(a);
  });
  // While it's open the city's shortcuts are off (its handlers never see the keys), and Tab stays inside.
  window.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...dlg.card.querySelectorAll('button, a[href], input, textarea')].filter((el) => !el.disabled && el.tabIndex >= 0 && el.type !== 'hidden' && el.offsetParent !== null);
    const first = f[0], last = f[f.length - 1], at = document.activeElement;
    if (e.shiftKey && (at === first || at === dlg.head || !dlg.card.contains(at))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (at === last || !dlg.card.contains(at))) { e.preventDefault(); first.focus(); }
  }, true);
  window.addEventListener('keyup', (e) => { if (isOpen()) e.stopImmediatePropagation(); }, true);
})();
