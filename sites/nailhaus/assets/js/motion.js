// Nailhaus homepage motion below the story: word reveals, a pinned sideways service reel,
// a 3D ring of looks, tilting 3D icons, a counting score and a clip-revealed storefront.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('reducedMotion');
  const shot = location.search.includes('screenshot');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Word-by-word heading reveal
  $$('.after h2.split').forEach((h) => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--d:${i * 70}ms">${w}</span></span>`).join(' ');
  });
  const io = new IntersectionObserver((ens) => ens.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px 12% 0px' });
  $$('.after h2.split, .icon-card, [data-reveal-img], .rev-score, .cs-panel > *').forEach((el) => (reduce || shot ? el.classList.add('in') : io.observe(el)));

  // Count-up score
  $$('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    if (reduce || shot) return;
    el.textContent = '0.0';
    const o = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; o.disconnect();
      const t0 = performance.now();
      const tick = (t) => { const k = clamp((t - t0) / 1400); el.textContent = (end * (1 - Math.pow(1 - k, 3))).toFixed(1); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    o.observe(el);
  });

  // Tilt on pointer for 3D icons
  if (matchMedia('(pointer: fine)').matches && !reduce) {
    $$('[data-tilt]').forEach((card) => {
      const im = card.querySelector('.icon-img');
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        im.style.transform = `perspective(700px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg) translateZ(20px)`;
      });
      card.addEventListener('pointerleave', () => { im.style.transform = ''; });
    });
  }

  // Scroll-linked pieces
  const hs = document.querySelector('[data-hscroll]');
  const track = hs?.querySelector('[data-hs-track]');
  const bar = hs?.querySelector('[data-hs-bar]');
  const ringSec = document.querySelector('[data-ring]');
  const ring = ringSec?.querySelector('[data-ring-el]');
  const icons = $$('.icon-card .icon-img img');
  const prog = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

  const hdr = document.querySelector('.corner-header');
  const toned = $$('.after [data-tone]');
  function frame() {
    if (hdr) {
      let tone = 'none';
      for (const sec of toned) { const r = sec.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { tone = sec.dataset.tone; break; } }
      if (hdr.dataset.over !== tone) hdr.dataset.over = tone;
    }
    if (hs && track) {
      const narrow = innerWidth <= 760;
      if (!narrow && !reduce) {
        const p = prog(hs);
        const max = track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft);
        track.style.transform = `translate3d(${-p * Math.max(0, max)}px,0,0)`;
        track.querySelectorAll('.hs-img img').forEach((im, i) => { im.style.transform = `translate3d(${(p * 60 - i * 12)}px,0,0) scale(1.18)`; });
        if (bar) bar.style.transform = `scaleX(${p})`;
      } else { track.style.transform = ''; }
    }
    if (ring && ringSec) {
      const p = reduce ? 0.2 : prog(ringSec);
      const n = ring.children.length;
      ring.style.transform = `translateZ(calc(var(--r) * -1)) rotateX(-6deg) rotateY(${-p * 360 * (n - 3) / n}deg)`;
    }
    icons.forEach((im) => {
      const r = im.getBoundingClientRect();
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      if (!reduce) im.style.translate = `0 ${(k * -26).toFixed(1)}px`;
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
