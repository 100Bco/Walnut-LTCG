/* Scroll driver for the "From bare to glass" hero. The section is pinned; scroll progress picks the
   story position v, the copy steps switch at their data-at value, and the three.js scene (scene.js,
   loaded after the page and poster) renders that exact moment. Scrolling up plays it in reverse. */
const story = document.querySelector('[data-story]');
// Header turns solid once the cream section reaches it
const header = document.querySelector('.nh-header'), afterSec = document.querySelector('.nh-after');
const paintHeader = () => header && afterSec && header.classList.toggle('on-light', afterSec.getBoundingClientRect().top <= header.offsetHeight);
addEventListener('scroll', paintHeader, { passive: true }); paintHeader();
const params = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('reducedMotion');
const posterMode = params.get('poster');            // QA hook: ?poster=1&v=0 renders a clean still

if (story && !calm) {
  const stage = story.querySelector('.nh-stage');
  const canvas = story.querySelector('.nh-canvas');
  const steps = [...story.querySelectorAll('.nh-step')];
  const rail = [...story.querySelectorAll('.nh-rail li')];
  const bar = story.querySelector('.nh-bar span');
  const after = story.nextElementSibling;
  const START = 0.03, END = 0.97;                    // share of the pinned scroll used by the story
  let target = 0, shown = 0, lastStep = -2, view = null, visible = true, raf = 0, clock = 0, last = performance.now();

  if (posterMode) { story.classList.add('is-poster'); document.body.classList.add('is-poster'); target = shown = Number(params.get('v') || 0); }

  const pinned = () => story.offsetHeight - stage.offsetHeight * 2;
  window.nhStory = { scrollFor: (v) => story.offsetTop + (START + v * (END - START)) * pinned() };

  function onScroll() {
    if (posterMode) return;
    const rect = story.getBoundingClientRect();
    const p = clamp(-rect.top / pinned());
    const v = clamp((p - START) / (END - START));
    target = v;
    story.classList.toggle('is-moving', p > 0.012);
    bar.style.transform = `scaleX(${v})`;
    let active = -1;
    if (p > 0.012) steps.forEach((s, i) => { if (v >= Number(s.dataset.at)) active = i; });
    if (active !== lastStep) {
      steps.forEach((s, i) => { s.classList.toggle('is-active', i === active); s.classList.toggle('is-past', i < active); s.inert = i !== active; });
      rail.forEach((r, i) => { r.classList.toggle('is-active', i === active); r.classList.toggle('is-done', i < active); });
      lastStep = active;
    }
    if (after) {
      const cover = clamp(1 - after.getBoundingClientRect().top / stage.offsetHeight);
      stage.style.transform = cover ? `scale(${1 - cover * 0.06})` : '';
      stage.style.filter = cover ? `brightness(${1 - cover * 0.5})` : '';
    }
    kick();
  }
  function clamp(x) { return Math.min(Math.max(x, 0), 1); }

  function size() {
    if (!view) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    view.resize(w, h, innerWidth / innerHeight < 0.8);
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    clock += dt;
    shown += (target - shown) * (posterMode ? 1 : 1 - Math.exp(-dt * 7));
    if (Math.abs(target - shown) < 0.0004) shown = target;
    view.render(shown, posterMode ? 0 : clock);
    if (visible && !posterMode) raf = requestAnimationFrame(frame);
  }
  function kick() { if (view && visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  steps.forEach((s) => { s.inert = true; });
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { size(); onScroll(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(story);
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { view?.pointer(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)); }, { passive: true });
  }

  // Load three.js only after the page (and the poster, the LCP image) is in, and fonts are ready for the label.
  const boot = async () => {
    try {
      await document.fonts.ready;
      const { createScene } = await import('./scene.js');
      view = createScene(canvas);
      size();
      view.render(shown, 0);
      requestAnimationFrame(() => { story.classList.add('has-canvas'); if (posterMode) document.body.id = 'screenshot-ready'; });
      kick();
    } catch (err) { console.error(err); }
  };
  if (document.readyState === 'complete') boot(); else addEventListener('load', boot, { once: true });
} else if (story) {
  story.classList.add('is-calm');
}
