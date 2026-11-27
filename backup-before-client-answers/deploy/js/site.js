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

  const type = new URLSearchParams(location.search).get('type');
  const select = document.querySelector('#contact-form [name="event"]');
  if (type && select) select.value = type;
})();
