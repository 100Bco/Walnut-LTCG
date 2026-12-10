// Roofline shared interactions: menu, dialogs, forms, header state, reveals, filters
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Full-screen menu
  const panel = $('#menu-panel');
  const openers = $$('[data-menu-open]');
  function setMenu(open) {
    if (!panel) return;
    panel.classList.toggle('open', open);
    panel.inert = !open;
    openers.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) panel.querySelector('ul a')?.focus();
  }
  if (panel) panel.inert = true;
  openers.forEach((b) => b.addEventListener('click', () => setMenu(true)));
  $$('[data-menu-close]').forEach((b) => b.addEventListener('click', () => setMenu(false)));
  panel?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel?.classList.contains('open')) setMenu(false); });

  // Dialogs
  $$('[data-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const d = document.getElementById(btn.dataset.open);
      if (!d) return;
      e.preventDefault();
      setMenu(false);
      const sel = d.querySelector('select[name="service"]');
      if (sel && btn.dataset.service) sel.value = btn.dataset.service;
      d.showModal();
    });
  });
  $$('dialog.sheet').forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => d.close()));
    d.addEventListener('close', () => {
      const f = d.querySelector('form');
      if (f && f.classList.contains('sent')) { f.reset(); f.classList.remove('sent'); }
    });
  });

  // Demo forms: validate natively, then show a confirmation
  $$('form[data-demo]').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      f.classList.add('sent');
      const ok = f.querySelector('.form-success');
      if (ok) { ok.setAttribute('tabindex', '-1'); ok.focus(); }
    });
  });

  // Subpage header: solid once scrolled past the hero top
  const hdr = $('.site-header');
  if (hdr) {
    const onScroll = () => hdr.classList.toggle('is-solid', scrollY > 40 || !hdr.classList.contains('over-hero'));
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  // Reveal on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  // Project filter (segmented radios)
  const filter = $('#project-filter');
  if (filter) {
    filter.addEventListener('change', () => {
      const v = filter.querySelector('input:checked').value;
      $$('.project').forEach((p) => { p.hidden = !(v === 'all' || p.dataset.type === v); });
    });
  }
})();
