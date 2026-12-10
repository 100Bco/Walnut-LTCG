// Nailhaus homepage parallax. Every visual state is a pure function of scroll progress p.
// Scenes change with a horizontal "page turn": the next spread is revealed from the right edge
// while the outgoing layers drift left at depth-dependent speeds.
(() => {
  const qs = new URLSearchParams(location.search);
  const SHOT = qs.has('screenshot');
  const FORCED_P = qs.has('p') ? Math.min(1, Math.max(0, parseFloat(qs.get('p')) || 0)) : null;
  const reduceMotion = qs.has('reducedMotion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches && !reduceMotion;

  const scenes = [...document.querySelectorAll('.scene')];
  const copies = [...document.querySelectorAll('.copy')];
  const header = document.querySelector('.corner-header');
  const track = document.querySelector('.scroll-track');
  const loader = document.getElementById('stage-loader');
  const N = scenes.length;
  const SEG = 1 / N;
  const T = 0.34;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const off = (s) => (s ? s.split(',').map(Number) : [0, 0]);

  const cfg = scenes.map((s) => ({
    el: s,
    frame: s.querySelector('.frame'),
    sceneL: s.querySelector('.z-scene'),
    mid: s.querySelector('.z-mid'),
    near: s.querySelector('.z-near'),
    title: s.querySelector('.cover-title'),
    fx: parseFloat(s.dataset.fx || '0.5'),
    fy: parseFloat(s.dataset.fy || '0.5'),
    nearOff: off(s.dataset.nearOff),
    midOff: off(s.dataset.midOff),
    light: s.dataset.header === 'light',
  }));

  let vw = innerWidth, vh = innerHeight, fw = 0, fh = 0, narrow = false;
  function layout() {
    vw = innerWidth; vh = innerHeight;
    narrow = vw <= 760 || vw / vh <= 1;
    const OVER = 1.1;
    fw = Math.max(vw, (vh * 16) / 9) * OVER;
    fh = (fw * 9) / 16;
    for (const c of cfg) {
      c.frame.style.width = fw + 'px';
      c.frame.style.height = fh + 'px';
      const ideal = vw / 2 - c.fx * fw;
      c.left = clamp(ideal, vw - fw, 0);
      // wide screens crop the 16:9 frame top and bottom; the cover keeps its title by anchoring near the top
      c.top = c === cfg[0] ? Math.max(vh - fh, -0.015 * fh) : (vh - fh) * c.fy;
    }
    const t = cfg[0].title;
    if (t) document.documentElement.style.setProperty('--tb', (cfg[0].top + t.offsetTop + t.offsetHeight) + 'px');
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
      if (!visible) { c.el.style.clipPath = ''; continue; }
      if (e >= 1) activeIdx = i;
      const ee = easeIO(e), xx = easeIO(x);
      const m = reduceMotion ? 0 : 1;

      // Page turn: the incoming spread is uncovered from the right edge.
      c.el.style.clipPath = e < 1 ? `inset(0 0 0 ${((1 - ee) * 100).toFixed(3)}%)` : '';
      c.el.style.zIndex = String(i + 1);
      c.frame.style.transform = `translate3d(${c.left}px, ${c.top}px, 0)`;

      const rest = (r - 0.5) * m;
      // Horizontal travel in vw: outgoing layers slide left, incoming arrive from the right.
      const sceneX = -rest * 0.02 * vw - xx * 0.18 * vw + (1 - ee) * 0.22 * vw;
      const midX = -rest * 0.05 * vw - xx * 0.42 * vw + (1 - ee) * 0.4 * vw;
      const nearX = -rest * 0.09 * vw - xx * 0.95 * vw + (1 - ee) * 0.7 * vw;
      const px = mx * m, py = my * m;

      c.sceneL.style.transform = `translate3d(${sceneX + px * 6}px, ${py * 4}px, 0) scale(${1.02 + r * 0.03 * m})`;
      if (c.mid) {
        const [ox, oy] = c.midOff;
        const s = 1 + r * 0.04 * m + xx * 0.06;
        c.mid.style.transform = `translate3d(${(ox / 100) * fw + midX - px * 12}px, ${(oy / 100) * fh - rest * 0.03 * vh - py * 6}px, 0) scale(${s})`;
      }
      if (c.near) {
        const [ox, oy] = c.nearOff;
        const s = 1.04 + r * 0.05 * m + xx * 0.2;
        c.near.style.transform = `translate3d(${(ox / 100) * fw + nearX - px * 26}px, ${(oy / 100) * fh - rest * 0.05 * vh - py * 12}px, 0) scale(${s})`;
        const blur = xx * 7;
        c.near.style.filter = blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : 'none';
      }
      if (c.title) {
        const to = 1 - clamp((r - 0.04) / 0.3);
        const tX = -r * 0.06 * vw * m - xx * 0.3 * vw;
        c.title.style.transform = `translate3d(${tX - px * 8}px, ${-py * 3}px, 0)`;
        c.title.style.opacity = to.toFixed(3);
      }
    }

    copies.forEach((el, i) => {
      const start = i * SEG;
      const local = (p - start) / SEG;
      let o;
      if (i === 0) o = 1 - clamp((local - 0.2) / 0.25);
      else if (i === N - 1) o = clamp((local + 0.02) / 0.16);
      else o = Math.min(clamp((local + 0.02) / 0.16), 1 - clamp((local - 0.5) / 0.14));
      o = ease(o);
      const dx = (1 - o) * 32 * (local > 0.4 ? -1 : 1) * (reduceMotion ? 0 : 1);
      el.style.opacity = o.toFixed(3);
      el.classList.toggle('vis', o > 0.01);
      el.style.translate = `${dx.toFixed(1)}px 0`;
      el.inert = o < 0.5;
    });

    const showHeader = p > 0.012;
    header.classList.toggle('show', showHeader);
    header.inert = !showHeader;
    header.classList.toggle('on-light', cfg[activeIdx].light && !narrow);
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
  if (document.fonts) document.fonts.ready.then(() => { layout(); });
  addEventListener('resize', () => { layout(); render(); });
  if (FORCED_P !== null && !SHOT) requestAnimationFrame(() => scrollTo(0, FORCED_P * (track.offsetHeight - vh)));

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
    scenes.slice(1).forEach((s) => s.querySelectorAll('img').forEach((img) => img.decode && img.decode().catch(() => {})));
    requestAnimationFrame(tick);
    if (SHOT) {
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
        color: cs.color, fontSize: parseFloat(cs.fontSize), fontWeight: cs.fontWeight,
        x0: Math.max(0, Math.round(b.left)), y0: Math.max(0, Math.round(b.top)),
        x1: Math.min(vw, Math.round(b.right)), y1: Math.min(vh, Math.round(b.bottom)),
      });
    });
    return out;
  }
})();
