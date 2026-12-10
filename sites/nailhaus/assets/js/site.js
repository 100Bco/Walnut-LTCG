// Nailhaus shared interactions: menu, header state, sticky book bar, demo forms, reveals
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const panel = $('#menu-panel');
  const openers = $$('[data-menu-open]');
  let lastFocus = null;
  function setMenu(open) {
    if (!panel) return;
    if (open) { lastFocus = document.activeElement; panel.hidden = false; }
    panel.classList.toggle('open', open);
    panel.inert = !open;
    openers.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) panel.querySelector('nav a')?.focus();
    else lastFocus?.focus?.();
  }
  if (panel) { panel.hidden = false; panel.inert = true; }
  openers.forEach((b) => b.addEventListener('click', () => setMenu(true)));
  $$('[data-menu-close]').forEach((b) => b.addEventListener('click', () => setMenu(false)));
  panel?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel?.classList.contains('open')) setMenu(false); });

  // Header: solid once scrolled past the top of a hero
  const hdr = $('.site-header');
  const sticky = $('[data-sticky-book]');
  const track = $('.scroll-track');
  const onScroll = () => {
    if (hdr) hdr.classList.toggle('is-solid', scrollY > 40 || !hdr.classList.contains('over-hero'));
    if (sticky) {
      const threshold = track ? track.offsetHeight - innerHeight * 0.6 : innerHeight * 0.5;
      sticky.classList.toggle('show', scrollY > threshold);
    }
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // Demo forms: validate natively, then show a note
  $$('form[data-demo]').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const note = f.querySelector('.form-note');
      if (note) { note.hidden = false; note.setAttribute('tabindex', '-1'); note.focus(); }
      f.querySelectorAll('input, textarea, select, button').forEach((el) => (el.disabled = true));
    });
  });

  // Fetch every lazy image as soon as the page has loaded, so nothing pops in late while scrolling
  const warm = () => document.querySelectorAll('img[loading="lazy"]').forEach((im) => { im.loading = 'eager'; });
  if (document.readyState === 'complete') warm(); else addEventListener('load', warm, { once: true });

  // Gentle reveal for below-the-fold blocks
  const targets = $$('.menu-rows, .why-grid, .rev-grid, .visit-grid, .cs-grid');
  targets.forEach((el) => el.classList.add('reveal'));
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px 12% 0px' }) : null;
  targets.forEach((el) => (io ? io.observe(el) : el.classList.add('in')));
  if (new URLSearchParams(location.search).has('screenshot')) targets.forEach((el) => el.classList.add('in'));
})();
