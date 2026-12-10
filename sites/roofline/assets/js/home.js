// Roofline homepage parallax: every visual state is a pure function of scroll progress p.
(() => {
  const qs = new URLSearchParams(location.search);
  const SHOT = qs.has('screenshot');
  const FORCED_P = qs.has('p') ? Math.min(1, Math.max(0, parseFloat(qs.get('p')) || 0)) : null;
  const reduceMotion = qs.has('reducedMotion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches && !reduceMotion;

  const stage = document.querySelector('.stage');
  const scenes = [...document.querySelectorAll('.scene')];
  const copies = [...document.querySelectorAll('.copy')];
  const header = document.querySelector('.corner-header');
  const toned = [...document.querySelectorAll('.after [data-tone]')];
  const track = document.querySelector('.scroll-track');
  const loader = document.getElementById('stage-loader');
  const N = scenes.length;
  const SEG = 1 / N;
  const T = 0.34; // share of a segment spent transitioning out

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Per-scene config: focal x for narrow screens, base scale for mid layer, header ink
  const cfg = scenes.map((s) => ({
    el: s,
    frame: s.querySelector('.frame'),
    sceneL: s.querySelector('.z-scene'),
    mid: s.querySelector('.z-mid'),
    near: s.querySelector('.z-near'),
    title: s.querySelector('.cover-title'),
    fx: parseFloat(s.dataset.fx || '0.5'),
    midScale: parseFloat(s.dataset.midScale || '1'),
    nearDir: s.dataset.nearDir || 'up',
    light: s.dataset.header === 'light',
  }));

  let vw = innerWidth, vh = innerHeight, fw = 0, fh = 0;
  function layout() {
    vw = innerWidth; vh = innerHeight;
    const OVER = 1.1;
    fw = Math.max(vw, (vh * 16) / 9) * OVER;
    fh = (fw * 9) / 16;
    for (const c of cfg) {
      c.frame.style.width = fw + 'px';
      c.frame.style.height = fh + 'px';
      // keep focal x centred on narrow screens, clamped so frame edges never show
      const ideal = vw / 2 - c.fx * fw;
      c.left = clamp(ideal, vw - fw, 0);
      c.top = (vh - fh) / 2;
    }
  }

  let mx = 0, my = 0, tmx = 0, tmy = 0;
  if (finePointer) {
    addEventListener('pointermove', (e) => {
      tmx = (e.clientX / vw) * 2 - 1;
      tmy = (e.clientY / vh) * 2 - 1;
    }, { passive: true });
  }

  function targetP() {
    if (FORCED_P !== null) return FORCED_P;
    const max = track.offsetHeight - vh;
    return clamp(scrollY / Math.max(1, max));
  }

  let p = targetP();

  function render() {
    let activeIdx = 0;
    for (let i = 0; i < N; i++) {
      const c = cfg[i];
      const start = i * SEG, end = (i + 1) * SEG;
      const enterStart = start - T * SEG;
      const exitStart = end - T * SEG;
      const e = i === 0 ? 1 : clamp((p - enterStart) / (T * SEG));
      const x = i === N - 1 ? 0 : clamp((p - exitStart) / (T * SEG));
      const r = clamp((p - start) / SEG);
      const visible = (i === 0 || p > enterStart) && (i === N - 1 || x < 1);
      c.el.classList.toggle('active', visible);
      if (!visible) {
        c.el.style.clipPath = '';
        continue;
      }
      if (e >= 1) activeIdx = i;
      const ee = easeIO(e), xx = easeIO(x);
      const m = reduceMotion ? 0 : 1;

      // Incoming scene rises from below behind a clean horizontal edge (camera tilt up)
      c.el.style.clipPath = e < 1 ? `inset(${((1 - ee) * 100).toFixed(3)}% 0 0 0)` : '';
      c.el.style.zIndex = String(i + 1);

      c.frame.style.transform = `translate3d(${c.left}px, ${c.top}px, 0)`;

      const rest = (r - 0.5) * m;
      const sceneY = (-rest * 0.03 * vh) - xx * 0.22 * vh + (1 - ee) * 0.16 * vh;
      const midY = (-rest * 0.07 * vh) - xx * 0.5 * vh + (1 - ee) * 0.32 * vh;
      const nearY = (-rest * 0.12 * vh) - xx * 1.15 * vh + (1 - ee) * 0.62 * vh;
      const px = mx * m, py = my * m;

      c.sceneL.style.transform = `translate3d(${px * 6}px, ${sceneY + py * 4}px, 0) scale(${1.02 + r * 0.03 * m})`;
      if (c.mid) {
        const s = c.midScale * (1 + r * 0.04 * m + xx * 0.08);
        c.mid.style.transform = `translate3d(${-px * 12}px, ${midY - py * 6}px, 0) scale(${s})`;
      }
      if (c.near) {
        const s = 1.04 + r * 0.06 * m + xx * 0.25;
        c.near.style.transform = `translate3d(${-px * 26}px, ${nearY - py * 12}px, 0) scale(${s})`;
        const blur = xx * 6;
        c.near.style.filter = blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : 'none';
      }
      if (c.title) {
        const tY = -r * 0.1 * vh * m - xx * 0.3 * vh;
        const to = 1 - clamp((r - 0.18) / 0.5);
        c.title.style.transform = `translate3d(${-px * 8}px, ${tY}px, 0)`;
        c.title.style.opacity = to.toFixed(3);
      }
    }

    // Copy blocks
    copies.forEach((el, i) => {
      const start = i * SEG, end = (i + 1) * SEG;
      const local = (p - start) / SEG;
      let o;
      if (i === 0) o = 1 - clamp((local - 0.2) / 0.25);
      else if (i === N - 1) o = clamp((local + 0.02) / 0.16);
      else o = Math.min(clamp((local + 0.02) / 0.16), 1 - clamp((local - 0.5) / 0.14));
      o = ease(o);
      const y = (1 - o) * 24 * (local > 0.4 ? -1 : 1) * (reduceMotion ? 0 : 1);
      el.style.opacity = o.toFixed(3);
      el.classList.toggle('vis', o > 0.01);
      el.style.translate = `0 ${y.toFixed(1)}px`;
      el.inert = o < 0.5;
    });

    const showHeader = p > 0.012;
    header.classList.toggle('show', showHeader);
    header.inert = !showHeader;
    let light = cfg[activeIdx].light;
    for (const sec of toned) { const r = sec.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { light = sec.dataset.tone === 'light'; break; } }
    header.classList.toggle('on-light', light);
    header.classList.toggle('solid', !!toned[0] && toned[0].getBoundingClientRect().top <= 60);
  }

  function tick() {
    const tp = targetP();
    p = SHOT || reduceMotion ? tp : p + (tp - p) * 0.14;
    if (Math.abs(tp - p) < 0.00005) p = tp;
    mx += (tmx - mx) * 0.06;
    my += (tmy - my) * 0.06;
    render();
    requestAnimationFrame(tick);
  }

  layout();
  addEventListener('resize', () => { layout(); render(); });

  if (FORCED_P !== null && !SHOT) {
    // allow ?p= previews in a normal browser by scrolling there
    requestAnimationFrame(() => scrollTo(0, FORCED_P * (track.offsetHeight - vh)));
  }

  // Boot: wait for first-scene layers to load
  const bootImgs = [...scenes[0].querySelectorAll('img')];
  const loaded = (img) => new Promise((res) => {
    if (img.complete && img.naturalWidth > 0) return res();
    img.addEventListener('load', res, { once: true });
    img.addEventListener('error', res, { once: true });
    setTimeout(res, 8000);
  });

  if (SHOT && loader) loader.style.display = 'none';

  Promise.all([...bootImgs.map(loaded), document.fonts ? document.fonts.ready : Promise.resolve()]).then(() => {
    render();
    if (loader) loader.classList.add('done');
    // warm-decode the rest
    scenes.slice(1).forEach((s) => s.querySelectorAll('img').forEach((img) => img.decode && img.decode().catch(() => {})));
    requestAnimationFrame(tick);
    if (SHOT) {
      // when targeting a later scene, make sure its layers are decoded too
      const imgs = [...document.querySelectorAll('.scene.active img')];
      Promise.all(imgs.map(loaded)).then(() => {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          window.__QA_TEXT_BOXES__ = collectBoxes();
          document.body.id = 'screenshot-ready';
        }));
      });
    }
  });

  function collectBoxes() {
    const out = [];
    document.querySelectorAll('.copy.vis h2, .copy.vis p, .cover-title, .corner-header.show .wordmark').forEach((el) => {
      const cs = getComputedStyle(el);
      if (parseFloat(cs.opacity) < 0.5 || cs.visibility === 'hidden') return;
      const parentCopy = el.closest('.copy');
      if (parentCopy && parseFloat(getComputedStyle(parentCopy).opacity) < 0.9) return;
      if (el.closest('.scene') && parseFloat(cs.opacity) < 0.9) return;
      const b = el.getBoundingClientRect();
      if (b.width < 2 || b.bottom < 0 || b.top > vh) return;
      out.push({
        label: (el.textContent || '').trim().slice(0, 40),
        color: cs.color,
        fontSize: parseFloat(cs.fontSize),
        fontWeight: cs.fontWeight,
        x0: Math.max(0, Math.round(b.left)), y0: Math.max(0, Math.round(b.top)),
        x1: Math.min(vw, Math.round(b.right)), y1: Math.min(vh, Math.round(b.bottom)),
      });
    });
    return out;
  }
})();
