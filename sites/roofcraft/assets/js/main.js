// Roofcraft: shared interactions and scroll motion for every page.
(() => {
  const qs = (s, r = document) => r.querySelector(s);
  const qsa = (s, r = document) => [...r.querySelectorAll(s)];

  // Fit big outlined words to their box so they never clip on any screen.
  const fitEls = qsa('[data-fit]');
  const fit = () => fitEls.forEach((el) => {
    el.style.fontSize = '100px';
    const r = document.createRange(); r.selectNodeContents(el);
    const tw = r.getBoundingClientRect().width, w = el.clientWidth;
    if (tw > 0 && w > 0) el.style.fontSize = (100 * w * 0.97 / tw).toFixed(2) + 'px';
  });
  if (fitEls.length) { fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit); }
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const params = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('reducedMotion');
  const still = reduce || params.has('screenshot');
  if (still) document.documentElement.classList.add('still');
  const vh = () => window.innerHeight;
  const SELF = document.currentScript && document.currentScript.src;
  const progress = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh())); };
  const ticks = [];
  const onScroll = (fn) => ticks.push(fn);
  const visible = (el, cb, margin = '0px') => { const io = new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting, e)), { rootMargin: margin }); io.observe(el); return io; };

  /* ===== 3D configurator: three.js loads only when a stage is about to show ===== */
  const stages = qsa('[data-3d-stage]');
  if (stages.length && SELF) {
    const gl = (() => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } })();
    if (gl) {
      const start = () => setTimeout(() => {
        let done = false;
        const go = () => { if (done) return; done = true; io3.disconnect(); import(new URL('config3d.js', SELF).href).catch(() => {}); };
        const io3 = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) go(); }, { rootMargin: '250px' });
        stages.forEach((g) => io3.observe(g));
      }, 400);
      if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
    }
  }

  /* Header */
  const hdr = qs('.hdr');
  const darkSecs = qsa('[data-tone="dark"]');
  onScroll(() => {
    if (!hdr) return;
    hdr.classList.toggle('scrolled', scrollY > 30);
    let over = false;
    for (const s of darkSecs) { const r = s.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { over = true; break; } }
    hdr.classList.toggle('over-dark', over && scrollY > 30);
  });
  const first = qs('main > section, main > div');
  if (first && first.dataset.tone === 'dark') document.body.classList.add('top-dark');

  /* Menu + dropdown */
  const menu = qs('#menu');
  qsa('[data-menu-open]').forEach((b) => b.addEventListener('click', () => { menu.classList.add('open'); b.setAttribute('aria-expanded', 'true'); qs('[data-menu-close]', menu)?.focus(); }));
  qsa('[data-menu-close]').forEach((b) => b.addEventListener('click', () => { menu.classList.remove('open'); qsa('[data-menu-open]').forEach((x) => x.setAttribute('aria-expanded', 'false')); }));
  qsa('#menu a').forEach((a) => a.addEventListener('click', () => menu.classList.remove('open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu?.classList.remove('open'); qsa('.dd.open').forEach((d) => d.classList.remove('open')); } });
  qsa('.dd > button').forEach((b) => b.addEventListener('click', () => { const d = b.parentElement; const o = d.classList.toggle('open'); b.setAttribute('aria-expanded', String(o)); }));
  document.addEventListener('click', (e) => qsa('.dd.open').forEach((d) => { if (!d.contains(e.target)) { d.classList.remove('open'); qs('button', d).setAttribute('aria-expanded', 'false'); } }));

  /* Word split */
  qsa('.ws').forEach((h) => {
    const text = h.textContent.trim();
    h.setAttribute('aria-label', text);
    h.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  });

  /* Warm every lazy image once the first view has loaded, so sections never wait on a fetch. */
  const warm = () => qsa('img[loading="lazy"]').forEach((im) => { im.loading = 'eager'; });
  if (document.readyState === 'complete') warm(); else addEventListener('load', warm, { once: true });

  /* Reveals */
  const revealSel = '.rv, .clip, .ws, .ar-map, .sa-map, .c30';
  if (still) qsa(revealSel).forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 12% 0px' });
    qsa(revealSel).forEach((el) => io.observe(el));
  }

  /* Count-ups */
  qsa('[data-count]').forEach((el) => {
    const to = parseFloat(el.dataset.count); const dec = (el.dataset.count.split('.')[1] || '').length;
    const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (still) { el.textContent = fmt(to); return; }
    el.textContent = fmt(0);
    const io = visible(el, (on) => {
      if (!on) return; io.disconnect();
      const t0 = performance.now();
      const step = (t) => { const k = clamp((t - t0) / 1600); el.textContent = fmt(to * ease(k)); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, '0px 0px -10% 0px');
  });

  /* Today in hours tables (Houston time) */
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'America/Chicago' }).format(new Date());
  qsa('.hours tr[data-day]').forEach((tr) => tr.classList.toggle('today', tr.dataset.day === today));

  /* Lazy videos: load near view, play only while visible */
  qsa('video[data-src]').forEach((v) => {
    let loaded = false;
    visible(v, (on) => {
      if (on && !loaded) { loaded = true; v.src = v.dataset.src; v.load(); }
      if (still) return;
      if (on) v.play().catch(() => {}); else v.pause();
    }, '200px');
  });

  /* Elevation drawing (fifth facade) */
  qsa('[data-draw]').forEach((wrap) => {
    const paths = qsa('path', wrap);
    const groups = [qsa('.e-house path', wrap), qsa('.e-roof path', wrap), qsa('.e-dim path', wrap)];
    if (still) { paths.forEach((p) => p.style.setProperty('--d', 0)); return; }
    onScroll(() => {
      const r = wrap.getBoundingClientRect();
      const k = clamp((vh() - r.top) / (vh() * 0.9 + r.height * 0.3));
      groups.forEach((g, gi) => {
        const a = gi * 0.25, span = 0.55;
        g.forEach((p, i) => { const t = clamp((k - a - (i / Math.max(1, g.length)) * 0.15) / span); p.style.setProperty('--d', (1 - ease(t)).toFixed(4)); });
      });
    });
  });

  /* ===== Parallax hero (home) ===== */
  const pxh = qs('[data-ph]');
  if (pxh) {
    const scenes = qsa('.ph-scene', pxh);
    const copies = qsa('.ph-copy', pxh);
    const N = scenes.length, SEG = 1 / N, T = 0.36;
    const cfg = scenes.map((el) => ({
      el, frame: qs('.ph-frame', el), sc: qs('.z-scene', el), mid: qs('.z-mid', el), near: qs('.z-near', el),
      title: qs('.ph-title', el), fx: parseFloat(el.dataset.fx || '0.5'),
    }));
    const base = (img) => {
      const [tx = 0, ty = 0, s = 1, ox = 0.5, oy = 0.5] = (img?.dataset.b || '').split(',').map(Number);
      if (img) img.style.transformOrigin = `${ox * 100}% ${oy * 100}%`;
      return { tx, ty, s };
    };
    cfg.forEach((c) => { c.bm = base(c.mid); c.bn = base(c.near); });
    const forcedP = params.has('p') ? clamp(parseFloat(params.get('p')) || 0) : null;
    const fine = matchMedia('(pointer: fine)').matches && !reduce;
    let w = 0, h = 0, fw = 0, fh = 0, p = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
    const layout = () => {
      w = innerWidth; h = vh();
      fw = Math.max(w, (h * 16) / 9) * 1.1; fh = (fw * 9) / 16;
      cfg.forEach((c, i) => {
        c.frame.style.width = fw + 'px'; c.frame.style.height = fh + 'px';
        c.left = clamp(w / 2 - c.fx * fw, w - fw, 0);
        c.top = i === 0 ? Math.max(h - fh, -0.015 * fh) : (h - fh) / 2;
      });
      // size the cover title to the viewport, not the overscanned frame
      const t = cfg[0].title;
      if (t) {
        t.style.left = -cfg[0].left + 'px'; t.style.right = 'auto'; t.style.width = w + 'px'; t.style.fontSize = '100px';
        const rg = document.createRange(); rg.selectNodeContents(t); const tw = rg.getBoundingClientRect().width || 1;
        t.style.fontSize = Math.min((100 * w * (w < 760 ? 0.9 : 0.86)) / tw, h * 0.26) + 'px';
        t.style.top = (w < 760 ? -cfg[0].top + h * 0.17 : -cfg[0].top + Math.max(h * 0.1, 84)) + 'px';
      }
    };
    if (fine) addEventListener('pointermove', (e) => { tmx = (e.clientX / w) * 2 - 1; tmy = (e.clientY / h) * 2 - 1; }, { passive: true });
    const target = () => (forcedP !== null ? forcedP : progress(pxh));
    const render = () => {
      const m = reduce ? 0 : 1;
      let active = 0;
      for (let i = 0; i < N; i++) {
        const c = cfg[i];
        const start = i * SEG, end = (i + 1) * SEG;
        const enterStart = start - T * SEG, exitStart = end - T * SEG;
        const e = i === 0 ? 1 : clamp((p - enterStart) / (T * SEG));
        const x = i === N - 1 ? 0 : clamp((p - exitStart) / (T * SEG));
        const r = clamp((p - start) / SEG);
        const vis = (i === 0 || p > enterStart) && (i === N - 1 || x < 1);
        c.el.classList.toggle('on', vis);
        if (!vis) { c.el.style.clipPath = ''; continue; }
        if (e >= 1) active = i;
        const ee = easeIO(e), xx = easeIO(x);
        c.el.style.zIndex = String(i + 1);
        const px = mx * m, py = my * m, rest = (r - 0.5) * m;
        // the outgoing scene drifts up and pushes in slightly while the next one rises over it
        const push = 1 + xx * 0.08;
        c.frame.style.transformOrigin = `${w / 2 - c.left}px ${h / 2 - c.top}px`;
        c.frame.style.transform = `translate3d(${c.left}px, ${c.top}px, 0) scale(${push})`;
        if (i > 0 && e < 1) {
          // the incoming scene rises over a soft roofline: clip from the bottom up
          c.el.style.clipPath = `inset(${((1 - ee) * 100).toFixed(3)}% 0 0 0)`;
        } else c.el.style.clipPath = '';
        const sceneY = (-rest * (i === 0 ? 0.02 : 0.03) * h) - xx * 0.2 * h + (i > 0 ? (1 - ee) * 0.16 * h : 0);
        const midY = (-rest * (i === 0 ? 0.05 : 0.07) * h) - xx * 0.46 * h + (i > 0 ? (1 - ee) * 0.32 * h : 0);
        const nearY = (-rest * (i === 0 ? 0.1 : 0.12) * h) - xx * 1.1 * h + (i > 0 ? (1 - ee) * 0.62 * h : 0);
        c.sc.style.transform = `translate3d(${px * 6}px, ${sceneY + py * 4}px, 0) scale(${1.02 + r * 0.03 * m})`;
        if (c.mid) c.mid.style.transform = `translate3d(${-px * 12 + c.bm.tx * fw}px, ${midY - py * 6 + c.bm.ty * fh}px, 0) scale(${c.bm.s * (1 + r * 0.04 * m + xx * 0.08)})`;
        if (c.near) {
          c.near.style.transform = `translate3d(${-px * 26 + c.bn.tx * fw}px, ${nearY - py * 12 + c.bn.ty * fh}px, 0) scale(${c.bn.s * (1.03 + r * 0.06 * m + xx * 0.25)})`;
          const blur = xx * 6 + (i > 0 ? (1 - ee) * 6 : 0);
          c.near.style.filter = blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : 'none';
        }
        if (c.title) {
          const to = 1 - clamp((r - 0.12) / 0.4);
          c.title.style.transform = `translate3d(${-px * 8}px, ${-r * 0.12 * h * m}px, 0)`;
          c.title.style.opacity = to.toFixed(3);
        }
      }
      copies.forEach((el, i) => {
        const local = (p - i * SEG) / SEG;
        let o;
        if (i === 0) o = 1 - clamp((local - 0.18) / 0.22);
        else if (i === N - 1) o = clamp((local + 0.02) / 0.16);
        else o = Math.min(clamp((local + 0.02) / 0.16), 1 - clamp((local - 0.5) / 0.14));
        o = ease(o);
        el.style.opacity = o.toFixed(3);
        el.classList.toggle('vis', o > 0.01);
        el.style.translate = `0 ${((1 - o) * 24 * (local > 0.4 ? -1 : 1) * (reduce ? 0 : 1)).toFixed(1)}px`;
        el.inert = o < 0.5;
      });
      const rb = pxh.getBoundingClientRect();
      const inHero = rb.bottom > h - 4;
      document.body.classList.toggle('ph-in', inHero);
      document.body.classList.toggle('ph-cover', inHero && p < 0.012 && rb.top > -4);
      if (inHero) document.body.dataset.hdr = active === 1 || active === 3 ? 'ink' : 'light';
      else if (document.body.dataset.hdr) delete document.body.dataset.hdr;
    };
    const tick = () => {
      const tp = target();
      p = still ? tp : p + (tp - p) * 0.14;
      if (Math.abs(tp - p) < 0.00005) p = tp;
      mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
      render();
      requestAnimationFrame(tick);
    };
    layout(); p = target(); render();
    if (document.fonts) document.fonts.ready.then(() => { layout(); render(); });
    addEventListener('resize', () => { layout(); render(); });
    if (forcedP !== null && !params.has('screenshot')) requestAnimationFrame(() => scrollTo(0, pxh.offsetTop + forcedP * (pxh.offsetHeight - vh())));
    requestAnimationFrame(tick);
    addEventListener('load', () => qsa('.ph-scene img', pxh).forEach((im) => im.decode && im.decode().catch(() => {})));
  }


  /* ===== Roof configurator panel (works with or without WebGL) ===== */
  window.roofcraftCfg = window.roofcraftCfg || {};
  qsa('[data-config]').forEach((sec) => {
    const id = sec.id; const mats = JSON.parse(sec.dataset.mats); const by = Object.fromEntries(mats.map((m) => [m.key, m]));
    const chips = qs('[data-chips]', sec), cname = qs('[data-color-name]', sec), fb = qs('.cfg-fallback', sec);
    const state = { id, style: sec.dataset.lock ? 'modern' : 'modern', mat: sec.dataset.lock || qs(`[name="${id}-mat"]:checked`, sec)?.value || mats[0].key, color: 0 };
    const emit = () => {
      const m = by[state.mat]; const c = m.colors[state.color] || m.colors[0];
      state.hex = c[1]; cname.textContent = c[0];
      qsa('[data-r]', sec).forEach((el) => { el.textContent = m[el.dataset.r]; });
      window.roofcraftCfg[id] = { ...state };
      sec.dispatchEvent(new CustomEvent('roof:change', { detail: { ...state } }));
      if (fb && !sec.classList.contains('r3d') && sec.dataset.lock !== 'metal' && state.touched) { fb.srcset = ''; fb.src = fb.src.replace(/[^/]+\.webp$/, `m-${state.mat}.webp`); }
    };
    const buildChips = () => {
      const m = by[state.mat];
      chips.innerHTML = m.colors.map(([n, c], i) => `<label class="chip" style="--c:${c}"><input type="radio" name="${id}-color" value="${i}"${i === state.color ? ' checked' : ''}><span class="sr">${n}</span></label>`).join('');
    };
    sec.addEventListener('change', (e) => {
      const t = e.target; if (!t.name) return;
      if (t.name === `${id}-style`) state.style = t.value;
      else if (t.name === `${id}-mat`) { state.mat = t.value; state.color = 0; buildChips(); }
      else if (t.name === `${id}-color`) state.color = +t.value;
      else return;
      state.touched = true; emit();
    });
    emit();
  });

  /* ===== Weather: rain + dials ===== */
  qsa('[data-rain]').forEach((cv) => {
    if (still) return;
    const ctx = cv.getContext('2d'); let drops = [], on = false, W = 0, H = 0;
    const size = () => { const r = cv.getBoundingClientRect(); const d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); drops = Array.from({ length: Math.round(W / 7) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 9 + Math.random() * 9, l: 10 + Math.random() * 18 })); };
    const loop = () => {
      if (!on) return;
      ctx.clearRect(0, 0, W, H); ctx.strokeStyle = 'rgba(180,205,210,.35)'; ctx.lineWidth = 1; ctx.beginPath();
      for (const d of drops) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * 0.18, d.y + d.l); d.y += d.v; d.x -= d.v * 0.18; if (d.y > H) { d.y = -20; d.x = Math.random() * (W + 100); } }
      ctx.stroke(); requestAnimationFrame(loop);
    };
    size(); addEventListener('resize', size);
    visible(cv, (v) => { const was = on; on = v; if (v && !was) loop(); });
  });
  qsa('[data-dial]').forEach((d) => {
    const fg = qs('.d-fg', d); const len = parseFloat(fg.dataset.len); const v = parseFloat(d.dataset.dial);
    const set = () => fg.setAttribute('stroke-dasharray', `${(len * v).toFixed(1)} 999`);
    if (still) { fg.style.transition = 'none'; set(); return; }
    const io = visible(d, (on) => { if (on) { set(); io.disconnect(); } }, '0px 0px -15% 0px');
  });

  /* ===== Service slices ===== */
  qsa('.slices').forEach((ul) => {
    const items = qsa('.slice', ul);
    const pick = (li) => items.forEach((x) => x.classList.toggle('on', x === li));
    items.forEach((li) => { li.addEventListener('mouseenter', () => pick(li)); li.addEventListener('focusin', () => pick(li)); li.addEventListener('click', (e) => { if (!li.classList.contains('on')) { e.preventDefault(); pick(li); } }); });
  });

  /* ===== X-ray lens ===== */
  qsa('[data-xray]').forEach((sec) => {
    const f = qs('[data-xr-frame]', sec); const labs = qsa('.xr-lab', f); const leg = qsa('.xr-legend li', sec);
    let lx = 0.3, ly = 0.35, tx = 0.3, ty = 0.35, user = false, R = 0, tR = 0, on = false, t0 = performance.now();
    const apply = () => {
      const r = f.getBoundingClientRect();
      f.style.setProperty('--lx', (lx * 100).toFixed(2) + '%'); f.style.setProperty('--ly', (ly * 100).toFixed(2) + '%'); f.style.setProperty('--r', R.toFixed(1) + 'px');
      let best = -1, bd = 1e9;
      labs.forEach((l, i) => { const dx = (parseFloat(l.dataset.x) / 100 - lx) * r.width, dy = (parseFloat(l.dataset.y) / 100 - ly) * r.height; const dd = Math.hypot(dx, dy); if (dd < bd) { bd = dd; best = i; } });
      const near = bd < R * 1.05 ? best : -1;
      labs.forEach((l, i) => l.classList.toggle('on', i === near)); leg.forEach((l, i) => l.classList.toggle('on', i === near));
    };
    const size = () => { tR = Math.min(170, f.clientWidth * 0.16); };
    size(); addEventListener('resize', size);
    if (still) { R = tR; lx = 0.36; ly = 0.42; apply(); return; }
    f.addEventListener('pointermove', (e) => { const r = f.getBoundingClientRect(); user = true; tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; });
    f.addEventListener('pointerleave', () => { user = false; });
    const loop = (t) => {
      if (!on) return;
      if (!user) { const k = (t - t0) / 1000; tx = 0.5 + Math.sin(k * 0.45) * 0.34; ty = 0.42 + Math.sin(k * 0.9) * 0.16; }
      lx += (tx - lx) * 0.12; ly += (ty - ly) * 0.12; R += (tR - R) * 0.08; apply(); requestAnimationFrame(loop);
    };
    visible(f, (v) => { const was = on; on = v; if (v && !was) requestAnimationFrame(loop); });
  });

  /* ===== Storm before/after wipe ===== */
  qsa('[data-storm]').forEach((sec) => {
    const imgs = qs('.st-imgs', sec); const marks = qsa('.st-marks li', sec);
    const mobile = () => innerWidth <= 900;
    const render = () => {
      let k;
      if (still) k = 0.62;
      else if (mobile()) { const r = imgs.getBoundingClientRect(); k = clamp((vh() * 0.75 - r.top) / (vh() * 0.7)); }
      else k = clamp((progress(sec) - 0.08) / 0.8);
      imgs.style.setProperty('--p', ease(k).toFixed(4));
      marks.forEach((m, i) => m.classList.toggle('on', still || mobile() || k >= i / marks.length - 0.02));
    };
    onScroll(render); render();
  });

  /* ===== Project covers (coverflow) ===== */
  qsa('[data-covers]').forEach((deck) => {
    const cards = qsa('.cover', deck); const n = cards.length; const sec = deck.closest('section');
    const num = qs('[data-cv-n]', sec);
    let cur = 0;
    const render = () => {
      const narrow = innerWidth < 700;
      cards.forEach((c, i) => {
        let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
        const a = Math.abs(d);
        const tx = d * (narrow ? 62 : 44), rot = clamp(d, -1, 1) * -28, z = -a * 140;
        c.style.transform = `translateX(${tx}%) translateZ(${z}px) rotateY(${rot}deg)`;
        c.style.zIndex = String(50 - a);
        c.style.opacity = a > 3 ? '0' : String(1 - a * 0.12);
        c.style.filter = a ? `brightness(${1 - a * 0.16})` : 'none';
        c.tabIndex = a === 0 ? 0 : -1;
        c.setAttribute('aria-hidden', a === 0 ? 'false' : 'true');
      });
      if (num) num.textContent = `${cur + 1} / ${n}`;
    };
    const go = (k) => { cur = (cur + k + n) % n; render(); };
    qsa('[data-cv]', sec).forEach((b) => b.addEventListener('click', () => go(parseInt(b.dataset.cv, 10))));
    deck.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } });
    cards.forEach((c, i) => c.addEventListener('click', (e) => { if (i !== cur) { e.preventDefault(); let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n; go(d); } }));
    let sx = null, moved = false;
    deck.addEventListener('pointerdown', (e) => { sx = e.clientX; moved = false; });
    deck.addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { moved = true; go(dx < 0 ? 1 : -1); } });
    deck.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
    render(); addEventListener('resize', render);
  });

  /* ===== Blueprint ===== */
  qsa('[data-bp]').forEach((sec) => {
    const path = qs('.bp-path', sec); const steps = qsa('.bp-steps li', sec);
    if (still) { path?.style.setProperty('--d', 0); steps.forEach((s) => s.classList.add('on')); return; }
    /* Pinned on desktop: the section holds still until the drawing and every step are done. */
    const stick = qs('.bp-stick', sec); const sheet = qs('.bp-sheet', sec);
    let pinned = false, span = 1;
    const place = () => {
      sec.style.height = ''; stick.style.top = ''; sheet.style.removeProperty('--bpk'); sheet.style.marginBottom = '';
      pinned = innerWidth > 900;
      sec.classList.toggle('is-pinned', pinned);
      if (!pinned) return;
      /* The drawing sheet must fit between the header and the bottom of the screen: shrink it if needed. */
      const hdr = (qs('.hdr')?.offsetHeight || 76) + 12;
      const avail = vh() - hdr - 12;
      const sh0 = sheet.getBoundingClientRect().height;
      if (sh0 > avail) {
        const k = avail / sh0;
        sheet.style.setProperty('--bpk', k.toFixed(4));
        sheet.style.marginBottom = `${-Math.round(sheet.offsetHeight * (1 - k))}px`;
      }
      const h = stick.offsetHeight;
      const off = sheet.getBoundingClientRect().top - stick.getBoundingClientRect().top; const sh = sheet.getBoundingClientRect().height;
      span = Math.round(vh() * 1.3);
      sec.style.height = `${h + span}px`;
      /* Whole block fits: centre it under the header. Otherwise centre the sheet itself. */
      stick.style.top = `${h <= vh() - hdr ? hdr + (vh() - hdr - h) / 2 : -off + hdr + Math.max(0, (avail - sh) / 2)}px`;
    };
    place(); addEventListener('resize', place); addEventListener('load', place, { once: true });
    onScroll(() => {
      let k;
      if (pinned) {
        const r = sec.getBoundingClientRect(); const top = parseFloat(stick.style.top) || 0;
        k = clamp((top - r.top) / (span * 0.85));
      } else {
        const r = sheet.getBoundingClientRect();
        k = clamp((vh() * 0.9 - r.top) / (r.height * 0.7));
      }
      path?.style.setProperty('--d', (1 - k).toFixed(4));
      steps.forEach((s, i) => s.classList.toggle('on', k >= (i + 0.4) / steps.length * 0.92 || innerWidth <= 900));
    });
  });

  /* ===== Quote rotator ===== */
  qsa('[data-quotes]').forEach((stage) => {
    const qsx = qsa('.q', stage); const bars = qsa('.qt-bars > i', stage.parentElement);
    let i = 0, timer = null;
    const show = (k) => {
      i = (k + qsx.length) % qsx.length;
      qsx.forEach((q, j) => q.classList.toggle('on', j === i));
      bars.forEach((b, j) => { b.classList.remove('on'); b.classList.toggle('done', j < i); });
      if (bars[i]) { void bars[i].offsetWidth; bars[i].classList.add('on'); }
    };
    if (still) return;
    visible(stage, (on) => { clearInterval(timer); if (on) { show(i); timer = setInterval(() => show(i + 1), 6000); } });
    bars.forEach((b, j) => b.addEventListener('click', () => show(j)));
  });

  /* ===== Map and list sync ===== */
  const links = qsa('[data-area-link]');
  const sync = (k) => {
    qsa('.pt[data-area]').forEach((g) => g.classList.toggle('on', g.dataset.area === k));
    links.forEach((l) => l.classList.toggle('on', l.dataset.areaLink === k));
  };
  links.forEach((l) => { l.addEventListener('mouseenter', () => sync(l.dataset.areaLink)); l.addEventListener('focusin', () => sync(l.dataset.areaLink)); });
  qsa('.pt[data-area]').forEach((g) => {
    g.addEventListener('mouseenter', () => sync(g.dataset.area));
    g.addEventListener('click', () => { const li = qs(`li[id="${g.dataset.area}"]`); if (li) { li.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); sync(g.dataset.area); } else location.href = (qs(`[data-area-link="${g.dataset.area}"] a`)?.href) || location.href; });
  });
  if (location.hash) sync(location.hash.slice(1));

  /* ===== Forms (sample: nothing is sent) ===== */
  qsa('[data-form]').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      qsa('[required]', f).forEach((inp) => { const bad = !inp.value.trim(); inp.setAttribute('aria-invalid', String(bad)); if (bad && ok) { inp.focus(); ok = false; } });
      const em = qs('[type=email]', f); if (em && em.value && !/^\S+@\S+\.\S+$/.test(em.value)) { em.setAttribute('aria-invalid', 'true'); if (ok) em.focus(); ok = false; }
      if (!ok) return;
      let msg = qs('.est-ok', f);
      if (!msg) { msg = document.createElement('p'); msg.className = 'est-ok'; f.appendChild(msg); }
      msg.hidden = false; msg.setAttribute('role', 'status');
      msg.textContent = 'Thank you. A Roofcraft consultant will call you within one business day. (Sample site: nothing was sent.)';
    });
  });

  /* ===== Replacement estimator ===== */
  qsa('[data-calc]').forEach((f) => {
    const rate = { metal: [14, 22], shingle: [6.5, 9.5], clay: [18, 28], slate: [26, 40], concrete: [12, 18] };
    const fmt = (n) => '$' + (Math.round(n / 500) * 500).toLocaleString('en-US');
    const out = qs('[data-calc-out] b', f), note = qs('[data-calc-note]', f), sqEl = qs('[data-calc-sq]', f);
    const run = () => {
      const sq = +f.sq.value; const st = +(qs('[name=st]:checked', f)?.value || 2); const r = rate[f.mat.value] || rate.shingle;
      const roof = (sq / st) * 1.3 * (st === 1 ? 1.08 : 1) * (1 + (st - 1) * 0.06);
      sqEl.textContent = sq.toLocaleString('en-US');
      out.textContent = `${fmt(roof * r[0] * 0.92)} to ${fmt(roof * r[1] * 0.92)}`;
      note.textContent = `About ${Math.round(roof / 100)} squares of roof`;
    };
    f.addEventListener('input', run); f.addEventListener('submit', (e) => e.preventDefault()); run();
  });

  /* ===== Hotspot pins ===== */
  qsa('[data-hs]').forEach((fig) => {
    const pins = qsa('.pin', fig);
    pins.forEach((pin) => pin.addEventListener('click', () => {
      const open = pin.getAttribute('aria-expanded') !== 'true';
      pins.forEach((p) => { p.setAttribute('aria-expanded', 'false'); qs('#' + p.getAttribute('aria-controls')).classList.remove('on'); });
      if (open) { pin.setAttribute('aria-expanded', 'true'); qs('#' + pin.getAttribute('aria-controls')).classList.add('on'); }
    }));
  });

  /* ===== Wind gauge ===== */
  qsa('[data-gauge]').forEach((g) => {
    const v = clamp(parseFloat(g.dataset.gauge) / 160);
    if (still) { g.style.setProperty('--g', v); return; }
    const io = visible(g, (on) => { if (on) { requestAnimationFrame(() => g.style.setProperty('--g', v)); io.disconnect(); } });
  });

  /* ===== Tile profiles ===== */
  qsa('[data-profiles]').forEach((box) => {
    const notes = ['Barrel: the classic Mediterranean half-round. Deep shadows, about 11 lb per sq ft.', 'S-tile: one piece, faster to lay, a softer wave. About 10 lb per sq ft.', 'Flat: crisp lines for contemporary homes, in clay or concrete. About 9 lb per sq ft.'];
    const tabs = qsa('[data-pf]', box), paths = qsa('.pf', box), note = qs('[data-pf-note]', box);
    tabs.forEach((t) => t.addEventListener('click', () => {
      const k = +t.dataset.pf;
      tabs.forEach((x) => x.setAttribute('aria-selected', String(x === t)));
      paths.forEach((p, i) => p.classList.toggle('on', i === k));
      note.textContent = notes[k];
    }));
  });

  /* ===== Inspection scan ===== */
  qsa('[data-scan]').forEach((fig) => {
    const items = qsa('.scan-list i', fig);
    const set = (k) => { fig.style.setProperty('--s', k.toFixed(4)); items.forEach((it, i) => it.classList.toggle('on', k >= (i + 1) / (items.length + 1))); };
    if (still) { set(1); return; }
    let t0 = 0, on = false;
    const loop = (t) => { if (!on) return; if (!t0) t0 = t; const k = ((t - t0) / 5200) % 1.25; set(clamp(k)); requestAnimationFrame(loop); };
    visible(fig, (v) => { const was = on; on = v; if (v && !was) { t0 = 0; requestAnimationFrame(loop); } });
  });

  /* ===== Answer scrub (words light up on scroll) ===== */
  qsa('[data-scrub]').forEach((p) => {
    const words = p.textContent.trim().split(/\s+/);
    p.setAttribute('aria-label', p.textContent.trim());
    p.innerHTML = words.map((w) => `<span class="wd" aria-hidden="true">${w}</span>`).join(' ');
    const ws = qsa('.wd', p);
    if (still) { ws.forEach((w) => w.classList.add('on')); return; }
    onScroll(() => { const r = p.getBoundingClientRect(); const k = clamp((vh() * 0.85 - r.top) / (vh() * 0.5 + r.height * 0.4)); const n = Math.round(k * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < n)); });
  });

  /* ===== Points list and pins ===== */
  qsa('.pts').forEach((sec) => {
    const lis = qsa('[data-pt]', sec), pins = qsa('.ppin', sec);
    const pick = (k) => { lis.forEach((l, i) => l.classList.toggle('on', i === k)); pins.forEach((p, i) => p.classList.toggle('on', i === k)); };
    lis.forEach((l, i) => { qs('button', l).addEventListener('click', () => pick(i)); l.addEventListener('mouseenter', () => pick(i)); });
  });

  /* ===== Material compare ===== */
  qsa('[data-compare]').forEach((sec) => {
    const mats = JSON.parse(sec.dataset.mats); const by = Object.fromEntries(mats.map((m) => [m.key, m]));
    const A = qs('[data-a]', sec), B = qs('[data-b]', sec);
    const rows = qsa('.cmp-row', sec);
    const run = () => {
      const a = by[A.value], b = by[B.value];
      rows.forEach((r) => {
        const k = r.dataset.k, max = +r.dataset.max;
        qs('.a b', r).style.setProperty('--v', clamp(a[k] / max)); qs('.b b', r).style.setProperty('--v', clamp(b[k] / max));
        qs('[data-va]', r).textContent = a[k]; qs('[data-vb]', r).textContent = b[k];
      });
    };
    A.addEventListener('change', run); B.addEventListener('change', run);
    if (still) run(); else { const io = visible(sec, (on) => { if (on) { run(); io.disconnect(); } }, '0px 0px -20% 0px'); }
  });

  /* ===== Project filters ===== */
  qsa('[data-filters]').forEach((bar) => {
    const btns = qsa('[data-f]', bar); const cards = qsa('.pj-card');
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      cards.forEach((c) => { const show = b.dataset.f === 'all' || c.dataset.style === b.dataset.f; c.classList.toggle('hide', !show); if (show) c.classList.add('in'); });
    }));
  });

  /* ===== FAQ master-detail ===== */
  qsa('[data-faq]').forEach((sec) => {
    const btns = qsa('[data-q]', sec), arts = qsa('.fq-a', sec);
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'true');
      arts.forEach((a) => a.classList.toggle('on', a.id === 'ans-' + b.dataset.q));
      if (innerWidth <= 900) qs('.fq-panel', sec).scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    }));
  });

  /* ===== Consultation days and slots ===== */
  qsa('[data-days]').forEach((box) => {
    const btns = qsa('button', box);
    const d = new Date(); const out = [];
    while (out.length < btns.length) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) out.push(new Date(d)); }
    btns.forEach((b, i) => { const x = out[i]; b.innerHTML = `${x.toLocaleDateString('en-US', { weekday: 'short' })}<small>${x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small>`; b.setAttribute('aria-label', x.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })); });
  });
  qsa('.days, .slots').forEach((g) => {
    const btns = qsa('button', g);
    btns.forEach((b) => b.addEventListener('click', () => btns.forEach((x) => x.setAttribute('aria-checked', String(x === b)))));
  });
  qsa('[data-book]').forEach((a) => a.addEventListener('click', () => { const n = qs('[data-book-note]', a.parentElement); if (n) n.hidden = false; }));

  /* ===== Reading bar ===== */
  const rb = qs('.readbar');
  const art = qs('.art');
  if (rb && art) onScroll(() => { const r = art.getBoundingClientRect(); rb.style.setProperty('--rp', clamp(-r.top / Math.max(1, r.height - vh())).toFixed(4)); });

  /* ===== CTA band parallax ===== */
  qsa('.cta-bg').forEach((im) => { if (still) return; onScroll(() => { const r = im.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh()) return; const k = (r.top + r.height / 2 - vh() / 2) / vh(); im.style.setProperty('--py', (k * -8).toFixed(2) + '%'); }); });

  /* Scroll loop */
  let queued = false;
  const run = () => { queued = false; ticks.forEach((f) => f()); };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(run); } }, { passive: true });
  addEventListener('resize', run);
  run();

  /* Screenshot hook */
  if (params.has('screenshot')) {
    const ready = () => requestAnimationFrame(() => requestAnimationFrame(() => { document.body.id = 'screenshot-ready'; }));
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (document.readyState === 'complete') ready(); else addEventListener('load', ready, { once: true }); });
  }
})();
