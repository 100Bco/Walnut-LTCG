// Nailhaus Color Studio in real-time 3D: a glass polish bottle and a fan of five nail tips.
// Color, finish and shape update the materials and geometry; drag to turn, scroll to tilt.
import * as THREE from 'three';
import { RoomEnvironment } from './../vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './../vendor/RoundedBoxGeometry.js';

const root = document.getElementById('color-studio');
if (root) init();

function init() {
  const data = JSON.parse(document.getElementById('cs-data').textContent);
  const canvas = root.querySelector('[data-cs-canvas]');
  const wrap = root.querySelector('[data-cs-stage]');
  const nameEl = root.querySelector('[data-cs-name]');
  const detailEl = root.querySelector('[data-cs-detail]');
  const noteEl = root.querySelector('[data-cs-note]');
  const bookEl = root.querySelector('[data-cs-book]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('reducedMotion');
  const state = { color: 'cherry-lacquer', finish: 'gloss', shape: 'almond' };
  const byId = (arr, id) => arr.find((x) => x.id === id);

  function updateText() {
    const c = byId(data.palette, state.color), f = byId(data.finishes, state.finish), s = byId(data.shapes, state.shape);
    nameEl.textContent = c.name;
    detailEl.textContent = `${f.name}, ${s.name.toLowerCase()}`;
    noteEl.textContent = f.note;
    const q = `color=${c.id}&finish=${f.id}&shape=${s.id}`;
    const base = bookEl.getAttribute('href').split('?')[0];
    bookEl.setAttribute('href', `${base}?${q}`);
    try { sessionStorage.setItem('nh-look', q); } catch (e) { /* ignore */ }
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    wrap.classList.add('no-webgl');
    bindControls(() => {});
    updateText();
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.55, 7.2);

  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe9dc, 0.9); rim.position.set(4, 2, -3); scene.add(rim);

  const rig = new THREE.Group(); scene.add(rig);

  // Soft contact shadow from a radial canvas texture
  const sh = document.createElement('canvas'); sh.width = sh.height = 256;
  const g2 = sh.getContext('2d'); const grd = g2.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(0,0,0,0.55)'); grd.addColorStop(0.5, 'rgba(0,0,0,0.18)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g2.fillStyle = grd; g2.fillRect(0, 0, 256, 256);
  const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false });

  // Bottle: thick square glass, colored liquid, black cap
  const bottle = new THREE.Group(); bottle.position.set(-1.05, -0.35, 0); rig.add(bottle);
  const glass = new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.35, 1.25, 6, 0.16), new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.03, transmission: 1, thickness: 0.6, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.02, attenuationColor: new THREE.Color('#f4f7f6'), attenuationDistance: 3,
  }));
  bottle.add(glass);
  const liquidMat = new THREE.MeshPhysicalMaterial({ color: 0x4a0a14, roughness: 0.35, clearcoat: 0 });
  const liquid = new THREE.Mesh(new RoundedBoxGeometry(0.98, 1.02, 0.98, 4, 0.1), liquidMat);
  liquid.position.y = -0.1; bottle.add(liquid);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.22, 32), glass.material); neck.position.y = 0.78; bottle.add(neck);
  const capMat = new THREE.MeshPhysicalMaterial({ color: 0x0d0d0f, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 });
  const capPts = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24; capPts.push(new THREE.Vector2(0.34 + 0.035 * Math.sin(t * Math.PI * 3) - (t > 0.96 ? (t - 0.96) * 4 : 0), t * 1.25)); }
  capPts.push(new THREE.Vector2(0, 1.25));
  const cap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 64), capMat); cap.position.y = 0.86; bottle.add(cap);
  const bShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), shadowMat); bShadow.rotation.x = -Math.PI / 2; bShadow.position.y = -0.68; bottle.add(bShadow);

  // Nail tips: outline per shape, thin extrusion with bevel, bent into a C-curve
  const nailMat = new THREE.MeshPhysicalMaterial({ color: 0x7e1526, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03 });
  const LEN = { squoval: 1.15, almond: 1.5, coffin: 1.6, stiletto: 1.85 };
  function outline(shape, w) {
    const h = w * LEN[shape], a = w / 2, s = new THREE.Shape();
    s.moveTo(-a, 0);
    if (shape === 'squoval') { const r = w * 0.32; s.lineTo(-a, h - r); s.quadraticCurveTo(-a, h, -a + r, h); s.lineTo(a - r, h); s.quadraticCurveTo(a, h, a, h - r); s.lineTo(a, 0); }
    else if (shape === 'almond') { s.bezierCurveTo(-a, h * 0.62, -w * 0.3, h, 0, h); s.bezierCurveTo(w * 0.3, h, a, h * 0.62, a, 0); }
    else if (shape === 'coffin') { s.bezierCurveTo(-a, h * 0.45, -w * 0.36, h * 0.82, -w * 0.26, h); s.lineTo(w * 0.26, h); s.bezierCurveTo(w * 0.36, h * 0.82, a, h * 0.45, a, 0); }
    else { s.bezierCurveTo(-a, h * 0.5, -w * 0.12, h * 0.86, 0, h); s.bezierCurveTo(w * 0.12, h * 0.86, a, h * 0.5, a, 0); }
    s.quadraticCurveTo(0, w * 0.2, -a, 0);
    return s;
  }
  function nailGeo(shape, w) {
    const geo = new THREE.ExtrudeGeometry(outline(shape, w), { depth: 0.035, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.018, bevelSegments: 4, curveSegments: 40 });
    const p = geo.attributes.position, R = w * 0.95;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), ang = x / R, r = R - z;
      p.setXYZ(i, Math.sin(ang) * r, p.getY(i), Math.cos(ang) * r - R + (p.getY(i) * p.getY(i)) * 0.04);
    }
    geo.computeVertexNormals();
    return geo;
  }
  const nails = new THREE.Group(); nails.position.set(1.05, -0.55, 0.1); rig.add(nails);
  const widths = [0.36, 0.42, 0.45, 0.42, 0.34];
  const tips = widths.map((w, i) => {
    const m = new THREE.Mesh(nailGeo(state.shape, w), nailMat);
    const ang = (i - 2) * 0.24;
    m.position.set(Math.sin(ang) * 0.95, -Math.cos(ang) * 0.12 + 0.12, (2 - Math.abs(i - 2)) * 0.06);
    m.rotation.set(-0.18, 0, -ang);
    nails.add(m); return m;
  });
  const nShadow = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.6), shadowMat); nShadow.rotation.x = -Math.PI / 2; nShadow.position.set(0, -0.48, 0.2); nails.add(nShadow);

  // Material presets per finish; colors tween
  const target = new THREE.Color('#7e1526');
  const liqTarget = new THREE.Color();
  function applyFinish() {
    const f = state.finish;
    for (const m of [nailMat]) {
      m.metalness = f === 'chrome' ? 0.95 : 0;
      m.roughness = f === 'chrome' ? 0.12 : f === 'matte' ? 0.75 : 0.22;
      m.clearcoat = f === 'matte' ? 0 : 1;
      m.needsUpdate = true;
    }
    liquidMat.metalness = f === 'chrome' ? 0.6 : 0;
  }
  function applyShape() { tips.forEach((m, i) => { m.geometry.dispose(); m.geometry = nailGeo(state.shape, widths[i]); }); pop = 1; }
  let pop = 0;

  function resize() {
    const r = wrap.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.position.z = camera.aspect < 1 ? 9.4 : 7.2;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(wrap); resize();

  // Drag to turn (pointer), with inertia
  let yaw = -0.35, vel = 0, dragging = false, lastX = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); wrap.classList.add('grabbing'); });
  canvas.addEventListener('pointermove', (e) => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; vel = dx * 0.006; yaw += vel; });
  const endDrag = () => { dragging = false; wrap.classList.remove('grabbing'); };
  canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);

  let visible = false;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) loop(); }, { rootMargin: '100px' }).observe(wrap);

  const clock = new THREE.Clock();
  let running = false;
  function loop() {
    if (running) return; running = true;
    const step = () => {
      if (!visible) { running = false; return; }
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!dragging) { vel *= 0.93; yaw += vel + (reduce ? 0 : dt * 0.12); }
      const r = wrap.getBoundingClientRect();
      const sp = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
      rig.rotation.y = yaw;
      rig.rotation.x = reduce ? 0.08 : 0.08 + sp * 0.12;
      nailMat.color.lerp(target, 0.12); liquidMat.color.lerp(liqTarget.copy(target).multiplyScalar(0.5), 0.12);
      if (pop > 0) { pop = Math.max(0, pop - dt * 2.5); const k = 1 + Math.sin(pop * Math.PI) * 0.08; nails.scale.setScalar(k); }
      renderer.render(scene, camera);
      requestAnimationFrame(step);
    };
    clock.getDelta(); requestAnimationFrame(step);
  }

  function bindControls(onChange) {
    root.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'cs-color') state.color = t.value;
      if (t.name === 'cs-finish') state.finish = t.value;
      if (t.name === 'cs-shape') state.shape = t.value;
      onChange(t.name);
      updateText();
    });
  }
  bindControls((name) => {
    if (name === 'cs-color') target.set(byId(data.palette, state.color).hex);
    if (name === 'cs-finish') applyFinish();
    if (name === 'cs-shape') applyShape();
  });
  applyFinish(); updateText();
  renderer.render(scene, camera);
  if (location.search.includes('screenshot')) { visible = true; loop(); }
}
