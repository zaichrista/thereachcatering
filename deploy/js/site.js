// Header menu, scroll reveals and the ?type= pre-selection on the enquiry form. Forms are submitted by forms.js.
(() => {
  const root = document.documentElement;
  const burger = document.querySelector('.burger');
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  };
  burger?.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  // Phones: each menu group opens like an accordion.
  document.querySelectorAll('.nav__t').forEach((t) => t.addEventListener('click', () => {
    t.setAttribute('aria-expanded', String(t.parentElement.classList.toggle('is-open')));
  }));
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (root.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
    else if (document.activeElement?.closest('.nav')) document.activeElement.blur(); // closes an open desktop dropdown
  });
  matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  const items = [...document.querySelectorAll('[data-reveal]')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -5% 0px' });
    items.forEach((el) => io.observe(el));
  }

  // Closing line: fixed behind the page, sized to span the window, revealed as the footer scrolls up off it.
  const closing = document.querySelector('.closing');
  const foot = document.querySelector('.ftr');
  if (closing && foot) {
    const line = closing.querySelector('p');
    const show = () => closing.classList.toggle('is-on', foot.getBoundingClientRect().bottom - 2 < innerHeight);
    const size = () => {
      const cs = getComputedStyle(closing);
      const avail = closing.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      line.style.fontSize = '100px';
      const w = line.firstElementChild.getBoundingClientRect().width;
      if (w > 0) line.style.fontSize = (100 * avail / w).toFixed(2) + 'px';
      root.style.setProperty('--closing-h', closing.offsetHeight + 'px');
      show();
    };
    addEventListener('scroll', show, { passive: true });
    addEventListener('resize', size);
    addEventListener('load', size);
    document.fonts?.ready.then(size);
    size();
  }

  // Scrolling band of services.
  document.querySelectorAll('[data-ticker]').forEach((el) => {
    const run = el.dataset.ticker.split('|').map((t) => `<span>${t}</span>`).join('');
    el.innerHTML = `<div class="ticker__run">${run}${run}</div><div class="ticker__run">${run}${run}</div>`;
  });

  // Photos drift a little slower than the page.
  const drift = [...document.querySelectorAll('.bhero__ph, .split__media .ph, .trio .ph, .card__ph')];
  if (drift.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let queued = false;
    const move = () => {
      queued = false;
      drift.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const from = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height); // -0.5 to 0.5
        el.style.setProperty('--drift', `${(from * -12).toFixed(2)}%`);
      });
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(move); } };
    drift.forEach((el) => el.classList.add('drift'));
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    move();
  }

  const type = new URLSearchParams(location.search).get('type');
  const select = document.querySelector('#contact-form [name="event"]');
  if (type && select) select.value = type;
})();
