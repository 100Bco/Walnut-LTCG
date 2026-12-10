// Roofline motion for every page: word reveals, staggered entrances, hero drift, count-ups,
// tilt, a pinned service reel, a zoom-out project grid, stacked service cards, a pinned
// step story, scrubbed statement text, parallax images, map pins and a reading bar.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('reducedMotion');
  const shot = location.search.includes('screenshot');
  const still = reduce || shot;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const prog = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

  // Word-by-word heading reveal
  $$('.wsplit').forEach((h) => {
    const text = h.textContent.trim();
    h.setAttribute('aria-label', text);
    h.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--d:${i * 60}ms">${w}</span></span>`).join(' ');
  });
  $$('[data-stagger]').forEach((g) => [...g.children].forEach((c, i) => { c.classList.add('st'); c.style.setProperty('--i', i % 8); }));

  const targets = $$('.wsplit, .st, [data-clip], [data-rise], [data-map]');
  if (still || !('IntersectionObserver' in window)) targets.forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((el) => io.observe(el));
  }
  requestAnimationFrame(() => document.querySelector('.page-hero')?.classList.add('ready'));

  // Count-ups: data-count="3100" data-dec="0"
  $$('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    const plain = end > 1900 && end < 2100; // years read without a comma
    const fmt = (v) => (plain ? String(Math.round(v)) : v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }));
    if (still) { el.textContent = fmt(end); return; }
    el.textContent = fmt(plain ? end - 40 : 0);
    const o = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; o.disconnect();
      const t0 = performance.now(), from = plain ? end - 40 : 0;
      const tick = (t) => { const k = clamp((t - t0) / 1500); el.textContent = fmt(from + (end - from) * ease(k)); if (k < 1) requestAnimationFrame(tick); };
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
        t.style.transform = `perspective(800px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg) translateZ(18px)`;
      });
      card.addEventListener('pointerleave', () => { t.style.transform = ''; });
    });
  }

  // Project filter count
  const filter = document.getElementById('project-filter');
  const shown = document.querySelector('[data-count-shown]');
  if (filter && shown) filter.addEventListener('change', () => requestAnimationFrame(() => { shown.textContent = $$('.project').filter((p) => !p.hidden).length; }));

  // Today's hours
  const day = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  $$('[data-day]').forEach((row) => row.classList.toggle('today', row.dataset.day === day));

  // Scroll-linked pieces
  const heroImg = document.querySelector('.page-hero .hero-img');
  const hs = document.querySelector('[data-hscroll]');
  const track = hs?.querySelector('[data-hs-track]');
  const hsBar = hs?.querySelector('[data-hs-bar]');
  const zoom = document.querySelector('[data-zoom]');
  const zHero = zoom?.querySelector('[data-zoom-hero]');
  const zIn = zHero?.querySelector('.zt-in');
  const zOthers = zoom ? $$('.zoom-tile', zoom).filter((t) => t !== zHero) : [];
  const zHead = zoom?.querySelector('[data-zoom-head]');
  const stacks = $$('[data-stack] > .stack-card');
  const stepsSec = document.querySelector('[data-steps]');
  const steps = stepsSec ? $$('[data-step]', stepsSec) : [];
  const stepsBar = stepsSec?.querySelector('[data-steps-bar]');
  const stepsNum = stepsSec?.querySelector('[data-steps-num]');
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
    if (hs && track) {
      if (!narrow && !still) {
        const p = prog(hs);
        const max = track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft);
        track.style.transform = `translate3d(${(-p * Math.max(0, max)).toFixed(1)}px,0,0)`;
        track.querySelectorAll('.hs-img img').forEach((im, i) => { im.style.transform = `translate3d(${(p * 70 - i * 14).toFixed(1)}px,0,0) scale(1.2)`; });
        if (hsBar) hsBar.style.transform = `scaleX(${p.toFixed(4)})`;
      } else { track.style.transform = ''; }
    }
    if (zoom && zHero && zIn) {
      const k = still || narrow ? 1 : ease(clamp((prog(zoom) - 0.06) / 0.62));
      zoom.classList.toggle('flat', still || narrow);
      if (k < 1) {
        const r = zHero.getBoundingClientRect();
        const s = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.02;
        const dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight / 2 - (r.top + r.height / 2);
        zIn.style.transform = `translate3d(${(dx * (1 - k)).toFixed(1)}px, ${(dy * (1 - k)).toFixed(1)}px, 0) scale(${(s + (1 - s) * k).toFixed(4)})`;
      } else zIn.style.transform = '';
      zHero.classList.toggle('big', k < 0.9);
      zOthers.forEach((t, i) => { t.style.opacity = clamp(k * 1.4 - i * 0.06).toFixed(3); t.style.transform = `translate3d(0, ${((1 - k) * 60).toFixed(1)}px, 0)`; });
      if (zHead) zHead.style.opacity = clamp((k - 0.5) * 2).toFixed(3);
    }
    if (!still && !narrow) {
      stacks.forEach((c, i) => {
        const next = stacks[i + 1];
        if (!next) return;
        const nr = next.getBoundingClientRect(), cr = c.getBoundingClientRect();
        const k = clamp(1 - (nr.top - cr.top) / Math.max(1, cr.height));
        c.style.transform = `scale(${(1 - k * 0.05).toFixed(4)})`;
        c.style.filter = k > 0.01 ? `brightness(${(1 - k * 0.4).toFixed(3)})` : 'none';
      });
    }
    if (stepsSec && steps.length) {
      stepsSec.classList.toggle('static', still || narrow);
      const p = still || narrow ? 1 : prog(stepsSec);
      const n = steps.length;
      const idx = still || narrow ? n - 1 : Math.min(n - 1, Math.floor(p * n * 0.999));
      if (idx !== lastStep) {
        steps.forEach((s, i) => { s.classList.toggle('on', i === idx || narrow || still); s.classList.toggle('past', i < idx); });
        if (stepsNum) stepsNum.textContent = String(idx + 1);
        lastStep = idx;
      }
      if (stepsBar) stepsBar.style.transform = `scaleY(${p.toFixed(4)})`;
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
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.transform = `translate3d(0, ${(k * -parseFloat(el.dataset.parallax || 40)).toFixed(1)}px, 0) scale(1.14)`;
    });
    if (readBar && article) {
      const r = article.getBoundingClientRect();
      readBar.style.transform = `scaleX(${clamp((innerHeight * 0.3 - r.top) / Math.max(1, r.height - innerHeight * 0.4)).toFixed(4)})`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
