// Nailhaus subpage motion: word reveals, staggered entrances, hero drift, stacked menu cards,
// a pinned step story, scrubbed statement text, count-ups, tilt, reels and a reading bar.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('reducedMotion');
  const shot = location.search.includes('screenshot');
  const still = reduce || shot;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const prog = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

  // Word-by-word heading reveal
  $$('.split').forEach((h) => {
    const text = h.textContent.trim();
    h.setAttribute('aria-label', text);
    h.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--d:${i * 70}ms">${w}</span></span>`).join(' ');
  });
  // Stagger children
  $$('[data-stagger]').forEach((g) => [...g.children].forEach((c, i) => { c.classList.add('st'); c.style.setProperty('--i', i % 8); }));

  const targets = $$('.split, .st, [data-clip], [data-rise]');
  if (still || !('IntersectionObserver' in window)) targets.forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px 12% 0px' });
    targets.forEach((el) => io.observe(el));
  }
  // The page hero animates in on load
  requestAnimationFrame(() => document.querySelector('.page-hero')?.classList.add('ready'));

  // Count-ups: data-count="638" data-dec="0"
  $$('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (still) { el.textContent = fmt(end); return; }
    el.textContent = fmt(0);
    const o = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; o.disconnect();
      const t0 = performance.now();
      const tick = (t) => { const k = clamp((t - t0) / 1500); el.textContent = fmt(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    o.observe(el);
  });

  // Pointer tilt
  if (matchMedia('(pointer: fine)').matches && !reduce) {
    $$('[data-tilt]').forEach((card) => {
      const t = card.querySelector('[data-tilt-target]') || card;
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        t.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(14px)`;
      });
      card.addEventListener('pointerleave', () => { t.style.transform = ''; });
    });
  }

  // Reels: prev and next buttons for native scrollers
  $$('[data-reel]').forEach((wrap) => {
    const track = wrap.querySelector('[data-reel-track]');
    const step = (dir) => { const card = track.firstElementChild; const w = card ? card.getBoundingClientRect().width + 24 : 300; track.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' }); };
    wrap.querySelector('[data-reel-prev]')?.addEventListener('click', () => step(-1));
    wrap.querySelector('[data-reel-next]')?.addEventListener('click', () => step(1));
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
  });

  // Today's hours
  const day = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  $$('[data-day]').forEach((row) => row.classList.toggle('today', row.dataset.day === day));

  // Scroll-linked pieces
  const heroImg = document.querySelector('.page-hero .hero-img');
  const stacks = $$('[data-stack] > .stack-card');
  const chair = document.querySelector('[data-chair]');
  const chairSteps = chair ? $$('[data-chair-step]', chair) : [];
  const chairBar = chair?.querySelector('[data-chair-bar]');
  const chairNum = chair?.querySelector('[data-chair-num]');
  const scrubs = $$('[data-scrub]').map((p) => {
    const text = p.textContent.trim();
    p.setAttribute('aria-label', text);
    p.innerHTML = text.split(/\s+/).map((w) => `<span aria-hidden="true">${w}</span>`).join(' ');
    return { p, words: [...p.children] };
  });
  const parallax = $$('[data-parallax]');
  const readBar = document.querySelector('[data-read-bar]');
  const article = document.querySelector('.article-body');
  let lastStep = -1;

  function frame() {
    const narrow = innerWidth <= 760;
    if (heroImg && !reduce) {
      const y = Math.min(scrollY, innerHeight);
      heroImg.style.transform = `translate3d(0, ${(y * 0.25).toFixed(1)}px, 0) scale(${(1.06 + y / innerHeight * 0.08).toFixed(3)})`;
    }
    if (!reduce && !narrow) {
      stacks.forEach((c, i) => {
        const next = stacks[i + 1];
        if (!next) return;
        const nr = next.getBoundingClientRect(), cr = c.getBoundingClientRect();
        const k = clamp(1 - (nr.top - cr.top) / Math.max(1, cr.height));
        c.style.transform = `scale(${(1 - k * 0.06).toFixed(4)})`;
        c.style.filter = k > 0.01 ? `brightness(${(1 - k * 0.35).toFixed(3)})` : 'none';
      });
    }
    if (chair) chair.classList.toggle('static', still || narrow);
    if (chair && chairSteps.length) {
      const p = still || narrow ? 1 : prog(chair);
      const n = chairSteps.length;
      const idx = still || narrow ? n - 1 : Math.min(n - 1, Math.floor(p * n * 0.999));
      if (idx !== lastStep) {
        chairSteps.forEach((s, i) => { s.classList.toggle('on', i === idx || narrow || still); s.classList.toggle('past', i < idx); });
        if (chairNum) chairNum.textContent = String(idx + 1);
        lastStep = idx;
      }
      if (chairBar) chairBar.style.transform = `scaleY(${still || narrow ? 1 : p.toFixed(4)})`;
    }
    scrubs.forEach(({ p, words }) => {
      if (still) { words.forEach((w) => (w.style.opacity = 1)); return; }
      const r = p.getBoundingClientRect();
      const k = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.45));
      const lit = k * words.length;
      words.forEach((w, i) => { w.style.opacity = (0.16 + 0.84 * clamp(lit - i)).toFixed(3); });
    });
    if (!reduce) parallax.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.transform = `translate3d(0, ${(k * -parseFloat(el.dataset.parallax || 40)).toFixed(1)}px, 0) scale(1.12)`;
    });
    if (readBar && article) {
      const r = article.getBoundingClientRect();
      readBar.style.transform = `scaleX(${clamp((innerHeight * 0.3 - r.top) / Math.max(1, r.height - innerHeight * 0.4)).toFixed(4)})`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
