// SmileLab: shared interactions and scroll motion for every page.
(() => {
  const qs = (s, r = document) => r.querySelector(s);
  const qsa = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const params = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('reducedMotion');
  const still = reduce || params.has('screenshot');
  if (still) document.documentElement.classList.add('still');
  const vh = () => window.innerHeight;
  const SELF = document.currentScript && document.currentScript.src;

  /* ===== 3D icons: load three.js only when a 3D group is about to show ===== */
  const groups3d = qsa('[data-3d-group]');
  if (groups3d.length && SELF) {
    const gl = (() => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } })();
    if (gl) {
      const start = () => setTimeout(() => {
        let done = false;
        const go = () => { if (done) return; done = true; io3.disconnect(); import(new URL('icons3d.js', SELF).href).catch(() => {}); };
        const io3 = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) go(); }, { rootMargin: '250px' });
        groups3d.forEach((g) => io3.observe(g));
      }, 400);
      if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
    }
  }
  const progress = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh())); };
  const ticks = [];
  const onScroll = (fn) => ticks.push(fn);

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

  /* Menu + dropdown */
  const menu = qs('#menu');
  qsa('[data-menu-open]').forEach((b) => b.addEventListener('click', () => { menu.classList.add('open'); b.setAttribute('aria-expanded', 'true'); qs('[data-menu-close]', menu).focus(); }));
  qsa('[data-menu-close]').forEach((b) => b.addEventListener('click', () => { menu.classList.remove('open'); qsa('[data-menu-open]').forEach((x) => x.setAttribute('aria-expanded', 'false')); }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu?.classList.remove('open'); qsa('.dd.open').forEach((d) => d.classList.remove('open')); } });
  qsa('.dd > button').forEach((b) => b.addEventListener('click', () => { const d = b.parentElement; const o = d.classList.toggle('open'); b.setAttribute('aria-expanded', String(o)); }));
  document.addEventListener('click', (e) => qsa('.dd.open').forEach((d) => { if (!d.contains(e.target)) { d.classList.remove('open'); qs('button', d).setAttribute('aria-expanded', 'false'); } }));

  /* Word split */
  qsa('.ws').forEach((h) => {
    const text = h.textContent.trim();
    h.setAttribute('aria-label', text);
    h.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  });

  /* Reveals */
  const revealSel = '.rv, .clip, .ws, .stop, .fit-list li, .mosaic, .track li, .gc, .cad';
  if (still) qsa(revealSel).forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    qsa(revealSel).forEach((el) => io.observe(el));
  }

  /* Today in hours tables (Austin time) */
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'America/Chicago' }).format(new Date());
  qsa('.hours tr[data-day]').forEach((tr) => tr.classList.toggle('today', tr.dataset.day === today));

  /* ===== Parallax hero (home) ===== */
  const pxh = qs('[data-ph]');
  if (pxh) {
    const scenes = qsa('.ph-scene', pxh);
    const copies = qsa('.ph-copy', pxh);
    const N = scenes.length, SEG = 1 / N, T = 0.36;
    const DOOR = { x0: 0.47, x1: 0.531, y0: 0.661, y1: 0.902 }; // coral door in scene 1 (frame fractions)
    const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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
        // scene 1 keeps the door centred so the zoom lands on it
        const fx = i === 0 ? (DOOR.x0 + DOOR.x1) / 2 : c.fx;
        c.left = clamp(w / 2 - fx * fw, w - fw, 0);
        // wide screens crop the 16:9 frame top and bottom; the cover keeps its sky and title by anchoring near the top
        c.top = i === 0 ? Math.max(h - fh, -0.015 * fh) : (h - fh) / 2;
      });
      const t = cfg[0].title;
      if (t) pxh.style.setProperty('--tb', (cfg[0].top + t.offsetTop + t.offsetHeight) + 'px');
    };
    if (fine) addEventListener('pointermove', (e) => { tmx = (e.clientX / w) * 2 - 1; tmy = (e.clientY / h) * 2 - 1; }, { passive: true });
    const target = () => (forcedP !== null ? forcedP : progress(pxh));
    const render = () => {
      const m = reduce ? 0 : 1;
      let active = 0, doorScale = 1;
      for (let i = 0; i < N; i++) {
        const c = cfg[i];
        const start = i * SEG, end = (i + 1) * SEG;
        const enterStart = start - T * SEG, exitStart = end - T * SEG;
        const e = i === 0 ? 1 : clamp((p - enterStart) / (T * SEG));
        const x = i === N - 1 ? 0 : clamp((p - exitStart) / (T * SEG));
        const r = clamp((p - start) / SEG);
        const visible = (i === 0 || p > enterStart) && (i === N - 1 || x < 1);
        c.el.classList.toggle('on', visible);
        if (!visible) { c.el.style.clipPath = ''; continue; }
        if (e >= 1) active = i;
        const ee = easeIO(e), xx = easeIO(x);
        c.el.style.zIndex = String(i + 1);
        const px = mx * m, py = my * m, rest = (r - 0.5) * m;
        if (i === 0) {
          // walk up to the coral door: the whole frame zooms into it
          doorScale = Math.pow(18, xx);
          const ox = DOOR.x0 * 0.5 + DOOR.x1 * 0.5, oy = (DOOR.y0 + DOOR.y1) / 2;
          c.frame.style.transformOrigin = `${ox * fw}px ${oy * fh}px`;
          c.frame.style.transform = `translate3d(${c.left}px, ${c.top}px, 0) scale(${doorScale})`;
          c.oxv = c.left + ox * fw; c.oyv = c.top + oy * fh;
        } else {
          c.frame.style.transform = `translate3d(${c.left}px, ${c.top}px, 0)`;
        }
        if (i === 1 && e < 1) {
          // scene 2 shows through the open doorway, which grows with the zoom
          const d = cfg[0], s = doorScale;
          const L = d.oxv + (d.left + DOOR.x0 * fw - d.oxv) * s, R = d.oxv + (d.left + DOOR.x1 * fw - d.oxv) * s;
          const Tp = d.oyv + (d.top + DOOR.y0 * fh - d.oyv) * s, B = d.oyv + (d.top + DOOR.y1 * fh - d.oyv) * s;
          c.el.style.clipPath = `inset(${Math.max(0, Tp).toFixed(1)}px ${Math.max(0, w - R).toFixed(1)}px ${Math.max(0, h - B).toFixed(1)}px ${Math.max(0, L).toFixed(1)}px)`;
        } else if (i > 1 && e < 1) {
          c.el.style.clipPath = `inset(${((1 - ee) * 100).toFixed(3)}% 0 0 0)`;
        } else c.el.style.clipPath = '';
        const zoomIn = i === 1 ? (1 - ee) * 0.25 : 0; // scene 2 settles from slightly zoomed
        const sceneY = i === 0 ? -rest * 0.02 * h : (-rest * 0.03 * h) - xx * 0.22 * h + (i > 1 ? (1 - ee) * 0.16 * h : 0);
        const midY = i === 0 ? -rest * 0.05 * h : (-rest * 0.07 * h) - xx * 0.5 * h + (i > 1 ? (1 - ee) * 0.32 * h : 0);
        const nearY = i === 0 ? -rest * 0.1 * h : (-rest * 0.12 * h) - xx * 1.15 * h + (i > 1 ? (1 - ee) * 0.62 * h : 0);
        c.sc.style.transform = `translate3d(${px * 6}px, ${sceneY + py * 4}px, 0) scale(${1.02 + r * 0.03 * m + zoomIn})`;
        if (c.mid) c.mid.style.transform = `translate3d(${-px * 12 + c.bm.tx * fw}px, ${midY - py * 6 + c.bm.ty * fh}px, 0) scale(${c.bm.s * (1 + r * 0.04 * m + (i === 0 ? 0 : xx * 0.08) + zoomIn * 1.4)})`;
        if (c.near) {
          // scene 2's near layer is the door frame: it opens past the camera as we step inside
          const doorPass = i === 1 ? Math.min(1, r * 3 + ee * 0.25) : 0;
          const ns = i === 1 ? 1 + doorPass * 0.9 : 1.03 + r * 0.06 * m + (i === 0 ? 0 : xx * 0.25) + zoomIn * 2;
          c.near.style.transform = `translate3d(${-px * 26 + c.bn.tx * fw}px, ${(i === 1 ? 0 : nearY) - py * 12 + c.bn.ty * fh}px, 0) scale(${c.bn.s * ns})`;
          c.near.style.opacity = i === 1 ? String(1 - clamp((doorPass - 0.7) / 0.3)) : '';
          const blur = i === 0 ? xx * 4 : i === 1 ? doorPass * 8 : xx * 6 + zoomIn * 10;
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
      const inHero = rb.bottom > h - 4; // transparent header only while the stage is pinned
      document.body.classList.toggle('ph-in', inHero);
      document.body.classList.toggle('ph-cover', inHero && p < 0.012 && rb.top > -4);
      if (inHero) document.body.dataset.hdr = active === 3 ? 'dark' : 'light';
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

  /* ===== Worries chat ===== */
  const wor = qs('[data-worries]');
  if (wor) {
    const pairs = qsa('[data-pair]', wor).map((p) => ({ q: qs('.q', p), t: qs('.typing', p), a: qs('.a', p) }));
    const count = qs('.chat-count', wor);
    const body = qs('.chat-body', wor);
    qsa('.bub', wor).forEach((b) => body.appendChild(b)); // flatten into the thread
    const set = (el, on) => { if (on) { el.classList.add('on'); requestAnimationFrame(() => el.classList.add('show')); } else { el.classList.remove('show', 'on'); } };
    let last = -1;
    const render = () => {
      const p = still ? 1 : progress(wor);
      const n = pairs.length;
      const key = Math.floor(p * n * 3);
      if (key === last) return; last = key;
      let answered = 0;
      pairs.forEach((pr, i) => {
        const s = (i / n) * 0.94; const step = 0.94 / n;
        const showQ = p > s; const typing = p > s + step * 0.3 && p <= s + step * 0.6; const showA = p > s + step * 0.6;
        set(pr.q, showQ); set(pr.t, typing && !still); set(pr.a, showA || (still && showQ));
        if (showA || still) answered++;
      });
      count.textContent = `${Math.min(answered, n)} of ${n} answered`;
    };
    onScroll(render);
  }

  /* ===== Need finder ===== */
  qsa('[data-finder]').forEach((f) => {
    const data = JSON.parse(qs('script[type="application/json"]', f).textContent);
    const imgs = qsa('.fnd-imgs img', f); const swap = qs('.fnd-swap', f);
    const t = qs('[data-f-title]', f), l = qs('[data-f-line]', f), m = qs('[data-f-meta]', f), a = qs('[data-f-link]', f);
    let cur = 0;
    qsa('input[name="need"]', f).forEach((inp, i) => inp.addEventListener('change', () => {
      if (i === cur) return;
      imgs.forEach((im) => im.classList.remove('was'));
      imgs[cur].classList.remove('on'); imgs[cur].classList.add('was');
      imgs[i].classList.add('on'); cur = i;
      swap.classList.add('out');
      setTimeout(() => {
        const d = data[i];
        t.textContent = d.title; l.textContent = d.line; m.innerHTML = d.meta.map((x) => `<li>${x}</li>`).join('');
        a.href = a.dataset.pre + d.link; a.firstChild.textContent = d.cta ? d.cta + ' ' : d.key === 'pain' ? 'Book a same-day visit ' : `Explore ${d.label.toLowerCase().replace(/^a |^my |^just a /, '')} care `;
        swap.classList.remove('out');
      }, 220);
    }));
  });

  /* ===== Before / after ===== */
  qsa('.ba').forEach((ba) => {
    const r = qs('input', ba);
    const set = () => ba.style.setProperty('--x', r.value + '%');
    r.addEventListener('input', set); set();
    if (!still && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); let t0; const run = (t) => { t0 ??= t; const k = clamp((t - t0) / 1600); r.value = 50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k); set(); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); } }, { threshold: 0.5 });
      io.observe(ba);
    }
  });

  /* ===== Journey path ===== */
  const jr = qs('[data-journey]');
  if (jr) {
    const list = qs('.jr-list', jr), svg = qs('.jr-svg', jr), base = qs('.base', svg), draw = qs('.draw', svg);
    const stops = qsa('.stop-n', jr);
    let len = 0;
    const build = () => {
      const lr = list.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${lr.width} ${lr.height}`);
      const pts = stops.map((s) => { const r = s.getBoundingClientRect(); return [r.left - lr.left + r.width / 2, r.top - lr.top + r.height / 2]; });
      let d = `M${pts[0][0]} ${pts[0][1] - 80}`;
      d += ` L${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const mx = (x0 + x1) / 2; d += Math.abs(x1 - x0) < 4 ? ` L${x1} ${y1}` : ` C${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`; }
      base.setAttribute('d', d); draw.setAttribute('d', d);
      len = draw.getTotalLength(); draw.style.strokeDasharray = len;
    };
    const render = () => {
      const r = list.getBoundingClientRect();
      const p = still ? 1 : clamp((vh() * 0.6 - r.top) / r.height);
      draw.style.strokeDashoffset = len * (1 - p);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { build(); render(); });
    addEventListener('resize', () => { build(); render(); });
    addEventListener('load', () => { build(); render(); });
    onScroll(render);
  }

  /* ===== Team strips ===== */
  qsa('.strips').forEach((g) => {
    const items = qsa('.strip', g);
    const on = (el) => items.forEach((s) => s.classList.toggle('on', s === el));
    items.forEach((s) => { s.addEventListener('mouseenter', () => on(s)); s.addEventListener('focus', () => on(s)); s.addEventListener('click', (e) => { if (!s.classList.contains('on')) { e.preventDefault(); on(s); } }); });
  });

  /* ===== Insurance checker ===== */
  qsa('[data-ins-check]').forEach((w) => {
    const sel = qs('select', w), out = qs('.ins-result span:last-child', w);
    sel.addEventListener('change', () => {
      const v = sel.value;
      out.textContent = !v ? 'Pick your plan to see how we work with it.'
        : v === 'other' ? 'We will check your benefits for free before your visit. Most PPO plans let you see any dentist.'
          : v === 'none' ? 'No insurance? The SmileLab Membership covers your cleanings, exams and x-rays for a flat monthly fee.'
            : `Good news: we are in network with ${v}. We file the claim for you and show your share before treatment.`;
    });
  });
  qsa('[data-plan]').forEach((p) => {
    const data = JSON.parse(p.dataset.plan);
    const price = qs('[data-plan-price]', p), list = qs('[data-plan-list]', p);
    qsa('input[name="who"]', p).forEach((i) => i.addEventListener('change', () => {
      const d = data[i.value];
      const from = parseInt(price.firstChild.textContent.replace(/\D/g, ''), 10) || 0, to = d.price; let t0;
      const run = (t) => { t0 ??= t; const k = clamp((t - t0) / 500); price.firstChild.textContent = '$' + Math.round(from + (to - from) * ease(k)); if (k < 1 && !still) requestAnimationFrame(run); else price.firstChild.textContent = '$' + to; };
      price.firstChild.textContent = '$' + from; requestAnimationFrame(run);
      list.innerHTML = d.items.map((x) => `<li>${x}</li>`).join('');
    }));
  });

  /* ===== Review deck ===== */
  qsa('[data-deck]').forEach((dk) => {
    const deck = qs('.deck', dk);
    let cards = qsa('.card', deck);
    const layout = () => cards.forEach((c, i) => {
      c.style.zIndex = String(cards.length - i);
      c.style.transform = i === 0 ? 'none' : `translate(${i * 18}px, ${i * -14}px) rotate(${i * 2.5}deg) scale(${1 - i * 0.04})`;
      c.style.opacity = i > 3 ? '0' : '1';
      c.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
    });
    const next = (dir = 1) => {
      const top = cards[0];
      top.style.transform = `translate(${dir * 120}%, -40px) rotate(${dir * 18}deg)`;
      top.style.opacity = '0';
      setTimeout(() => { cards.push(cards.shift()); layout(); }, 320);
    };
    const prev = () => { cards.unshift(cards.pop()); layout(); };
    qs('[data-next]', dk).addEventListener('click', () => next(1));
    qs('[data-prev]', dk).addEventListener('click', prev);
    let sx = 0, dx = 0, drag = null;
    deck.addEventListener('pointerdown', (e) => { if (e.target.closest('.card') !== cards[0]) return; drag = cards[0]; sx = e.clientX; dx = 0; drag.classList.add('drag'); drag.setPointerCapture(e.pointerId); });
    deck.addEventListener('pointermove', (e) => { if (!drag) return; dx = e.clientX - sx; drag.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`; });
    const up = () => { if (!drag) return; drag.classList.remove('drag'); const d = drag; drag = null; if (Math.abs(dx) > 90) next(Math.sign(dx)); else { d.style.transform = 'none'; } };
    deck.addEventListener('pointerup', up); deck.addEventListener('pointercancel', up);
    layout();
  });

  /* ===== Fit meter ===== */
  qsa('[data-fit]').forEach((ul) => {
    const btns = qsa('button', ul), fm = ul.closest('.fit-grid')?.querySelector('.fm');
    if (!fm) return;
    const n = qs('[data-fm-n]', fm), l = qs('[data-fm-l]', fm);
    const upd = () => {
      const k = btns.filter((b) => b.getAttribute('aria-pressed') === 'true').length, f = k / btns.length;
      fm.style.setProperty('--fm', f.toFixed(3));
      n.textContent = `${k} of ${btns.length}`;
      l.textContent = k === 0 ? 'Tap anything that sounds like you' : k === 1 ? 'Worth a quick look at your next checkup' : k < btns.length ? 'Sounds like a good fit. Ask us at your visit' : 'A strong fit. Let us talk options';
    };
    btns.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); upd(); }));
    upd();
  });

  /* ===== Insurance: pay splitter ===== */
  qsa('[data-pay]').forEach((box) => {
    const data = JSON.parse(box.dataset.pay), tabs = qsa('.seg button', box);
    const h = qs('[data-ps-h]', box), bar = qs('[data-ps-bar]', box), mo = qs('[data-ps-mo]', box), note = qs('[data-ps-note]', box);
    const money = (v) => '$' + v.toLocaleString('en-US');
    const show = (k) => {
      const d = data.find((x) => x.k === k);
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.k === k)));
      h.textContent = d.h; note.textContent = d.note;
      bar.innerHTML = d.segs.map(([lab, v, c]) => `<div class="${c}" style="flex:${v} 1 0"><b>${money(v)}</b><small>${lab}</small></div>`).join('');
      mo.classList.toggle('on', d.months > 0);
    };
    tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.k)));
    box.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || !e.target.closest('.seg')) return;
      const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'), j = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tabs[j].focus(); show(tabs[j].dataset.k);
    });
    show(data[0].k);
  });

  /* ===== Step track progress ===== */
  qsa('.track').forEach((tr) => {
    const items = qsa('li', tr);
    onScroll(() => {
      const r = tr.getBoundingClientRect();
      const p = still ? 1 : clamp((vh() * 0.8 - r.top) / (r.height + vh() * 0.3));
      tr.style.setProperty('--tp', p.toFixed(3));
      items.forEach((li, i) => li.classList.toggle('on', p >= (i + 0.2) / items.length));
    });
  });

  /* ===== Related rows: flying photo ===== */
  qsa('.rows').forEach((rows) => {
    if (matchMedia('(hover: none)').matches) return;
    const fly = document.createElement('div'); fly.className = 'row-fly'; fly.innerHTML = '<img alt="">'; document.body.appendChild(fly);
    const im = qs('img', fly);
    qsa('.row', rows).forEach((r) => {
      r.addEventListener('mouseenter', () => { im.src = r.dataset.img; fly.classList.add('on'); });
      r.addEventListener('mouseleave', () => fly.classList.remove('on'));
      r.addEventListener('mousemove', (e) => { fly.style.left = e.clientX + 'px'; fly.style.top = e.clientY + 'px'; });
    });
  });

  /* ===== General: visit clock ===== */
  qsa('[data-clock]').forEach((c) => {
    const items = qsa('li', c), tm = qs('.tm', c), bar = qs('.clock-bar', c);
    const mins = items.map((li) => parseInt(li.dataset.min, 10));
    const total = 60;
    const show = (m) => {
      tm.textContent = `${String(Math.floor(m)).padStart(2, '0')} min`;
      bar.style.setProperty('--cp', (m / total).toFixed(3));
      let k = 0; mins.forEach((x, i) => { if (m >= x) k = i; });
      items.forEach((li, i) => li.classList.toggle('on', i === k));
    };
    if (still) { show(60); return; }
    let t0;
    const run = (t) => { t0 ??= t; const m = ((t - t0) / 1000 * 4) % (total + 8); show(Math.min(m, total)); requestAnimationFrame(run); };
    requestAnimationFrame(run);
  });

  /* ===== Whitening shade slider ===== */
  qsa('[data-shade]').forEach((w) => {
    const r = qs('input', w), img = qs('.shade-img', w), chips = qsa('.shade-scale i', w), out = qs('[data-shade-out]', w);
    const names = chips.map((c) => c.textContent);
    const set = () => {
      const v = +r.value; // 0 = darkest
      img.style.setProperty('--tint', (0.55 * (1 - v / 100)).toFixed(3));
      const k = Math.round((v / 100) * (chips.length - 1));
      const idx = k;
      chips.forEach((c, i) => c.classList.toggle('on', i === idx));
      out.textContent = names[idx];
    };
    r.addEventListener('input', set); set();
  });

  /* ===== Aligners weeks ===== */
  qsa('[data-weeks]').forEach((w) => {
    const fg = qs('.fg', w), num = qs('[data-wk-num]', w), st = qsa('.wk-stages li', w);
    const total = +w.dataset.weeks; const C = 2 * Math.PI * 45;
    fg.style.strokeDasharray = C;
    onScroll(() => {
      const mobile = innerWidth <= 860;
      const p = still ? 1 : mobile ? clamp((vh() - w.getBoundingClientRect().top) / (vh() * 1.4)) : progress(w);
      const wk = Math.max(1, Math.round(p * total));
      num.textContent = wk;
      fg.style.strokeDashoffset = C * (1 - p);
      if (window.__slWeeks !== p) { window.__slWeeks = p; dispatchEvent(new CustomEvent('sl:weeks', { detail: p })); }
      st.forEach((li) => li.classList.toggle('on', wk >= +li.dataset.from));
    });
  });

  /* ===== Kids stickers ===== */
  const stk = qsa('.stk');
  if (stk.length && !still) onScroll(() => stk.forEach((s, i) => s.style.setProperty('--sy', (scrollY * (0.15 + i * 0.08)).toFixed(1))));

  /* ===== Scrub statement ===== */
  qsa('[data-scrub]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    const ws = qsa('.w', el);
    onScroll(() => {
      const r = el.getBoundingClientRect();
      const p = still ? 1 : clamp((vh() * 0.85 - r.top) / (r.height + vh() * 0.35));
      ws.forEach((w, i) => w.classList.toggle('on', i / ws.length < p));
    });
  });

  /* ===== Team names: cursor photo ===== */
  const ph = qs('.cursor-ph');
  if (ph && matchMedia('(hover: hover)').matches) {
    const imgs = qsa('img', ph);
    qsa('.nm-list a').forEach((a, i) => {
      a.addEventListener('mouseenter', () => { imgs.forEach((im, k) => im.classList.toggle('on', k === i)); ph.classList.add('on'); });
      a.addEventListener('mouseleave', () => ph.classList.remove('on'));
      a.addEventListener('mousemove', (e) => { ph.style.left = e.clientX + 'px'; ph.style.top = e.clientY + 'px'; });
    });
  }

  /* ===== Cost estimator ===== */
  qsa('[data-est]').forEach((w) => {
    const data = JSON.parse(w.dataset.est);
    const tSel = qs('[name="treat"]', w), cSel = qs('[name="cover"]', w);
    const full = qs('[data-full]', w), you = qs('[data-you]', w), bi = qs('.est-bar .ins', w), bp = qs('.est-bar .pt', w), note = qs('[data-est-note]', w);
    const fmt = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const set = () => {
      const d = data.find((x) => x.key === tSel.value);
      let share;
      if (cSel.value === 'ppo') share = d.cover;
      else if (cSel.value === 'member') share = d.key === 'checkup' ? 1 : 0.15;
      else share = 0;
      const insPart = d.fee * share; const pt = d.fee - insPart;
      full.textContent = fmt(d.fee); you.textContent = fmt(pt);
      bi.style.width = (share * 100) + '%'; bp.style.width = ((1 - share) * 100) + '%';
      note.textContent = cSel.value === 'member' ? (d.key === 'checkup' ? 'Included in your membership.' : 'Members save 15% on this treatment.') : cSel.value === 'ppo' ? 'Typical PPO estimate. Deductibles and annual maximums change your exact share.' : 'Ask about CareCredit, Sunbit or an in-house plan to spread the cost.';
    };
    tSel.addEventListener('change', set); cSel.addEventListener('change', set); set();
  });

  /* ===== FAQ search ===== */
  const qinput = qs('[data-qsearch]');
  if (qinput) {
    const items = qsa('.qgroups details'), groups = qsa('.qgrp'), cnt = qs('.qcount');
    items.forEach((d) => { d.dataset.raw = qs('summary .qt', d).textContent; d.dataset.txt = d.textContent.toLowerCase(); });
    const run = () => {
      const v = qinput.value.trim().toLowerCase();
      let n = 0;
      items.forEach((d) => {
        const hit = !v || d.dataset.txt.includes(v);
        d.classList.toggle('hide', !hit); if (hit) n++;
        const qt = qs('summary .qt', d);
        qt.innerHTML = v && hit ? d.dataset.raw.replace(new RegExp(`(${v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>') : d.dataset.raw;
      });
      groups.forEach((g) => g.classList.toggle('hide', !qsa('details:not(.hide)', g).length));
      cnt.textContent = v ? `${n} ${n === 1 ? 'answer' : 'answers'} for "${qinput.value.trim()}"` : '';
    };
    qinput.addEventListener('input', run);
    qsa('.qtags button').forEach((b) => b.addEventListener('click', () => { qinput.value = b.textContent; run(); qinput.focus(); }));
  }

  /* ===== Booking steps ===== */
  qsa('[data-book]').forEach((f) => {
    const sets = qsa('fieldset', f), bars = qsa('.bk-steps i', f), back = qs('[data-back]', f), nxt = qs('[data-nextstep]', f), done = qs('.bk-done', f), sum = qs('.bk-sum', f);
    let i = 0;
    const pre = new URLSearchParams(location.search).get('service');
    if (pre) { const r = qs(`input[name="reason"][value="${pre}"]`, f); if (r) r.checked = true; }
    const show = () => {
      sets.forEach((s, k) => s.classList.toggle('on', k === i));
      bars.forEach((b, k) => b.classList.toggle('on', k <= i));
      back.style.visibility = i ? 'visible' : 'hidden';
      nxt.textContent = i === sets.length - 1 ? 'Request my visit' : 'Continue';
    };
    const valid = () => {
      const s = sets[i];
      const req = qsa('[required]', s);
      for (const el of req) { if (!el.checkValidity()) { el.reportValidity(); return false; } }
      const radios = [...new Set(qsa('input[type="radio"]', s).map((r) => r.name))];
      for (const n of radios) { if (!qs(`input[name="${n}"]:checked`, s)) { qs(`input[name="${n}"]`, s).focus(); qs(`input[name="${n}"]`, s).closest('label').animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 240); return false; } }
      return true;
    };
    nxt.addEventListener('click', () => {
      if (!valid()) return;
      if (i < sets.length - 1) { i++; show(); qs('legend', sets[i]).scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); return; }
      const v = (n) => qs(`[name="${n}"]:checked`, f)?.dataset.label || qs(`[name="${n}"]`, f)?.value || '';
      sum.textContent = `${v('reason')} · ${v('day')} at ${v('time')} · ${qs('[name="first"]', f).value}`;
      qsa('fieldset, .bk-steps, .bk-nav', f).forEach((el) => (el.hidden = true));
      done.hidden = false;
    });
    back.addEventListener('click', () => { if (i) { i--; show(); } });
    show();
  });

  /* Contact form (demo only) */
  qsa('form[data-demo]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); if (!f.checkValidity()) { f.reportValidity(); return; } f.classList.add('sent'); qs('.ok', f).focus(); }));

  /* Read bar */
  const rb = qs('.read-bar');
  if (rb) { const art = qs('.art-body'); onScroll(() => { const r = art.getBoundingClientRect(); rb.style.setProperty('--rp', clamp(-r.top / Math.max(1, r.height - vh() * 0.6)).toFixed(3)); }); }

  /* Loop */
  let queued = false;
  const frame = () => { queued = false; ticks.forEach((f) => f()); };
  const req = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  frame();
})();
