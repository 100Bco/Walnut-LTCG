// Roofline "Layer by layer": a real-time 3D roof section that assembles as you scroll.
// Rafters stay put; decking, ice and water shield, underlayment, metal panels and trim
// drop into place one at a time. Reduced motion and screenshot mode show an exploded view.
import * as THREE from 'three';
import { RoomEnvironment } from './../vendor/RoomEnvironment.js';

const root = document.querySelector('[data-roof3d]');
if (root) init();

function init() {
  const canvas = root.querySelector('canvas');
  const stage = root.querySelector('[data-roof-stage]');
  const steps = [...root.querySelectorAll('[data-roof-step]')];
  const numEl = root.querySelector('[data-roof-num]');
  const bar = root.querySelector('[data-roof-bar]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('reducedMotion');
  const still = reduce || location.search.includes('screenshot');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    stage.classList.add('no-webgl');
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  const sun = new THREE.DirectionalLight(0xfff1e0, 2.2); sun.position.set(-4, 7, 5); scene.add(sun);
  const fill = new THREE.DirectionalLight(0xdfe8f5, 0.6); fill.position.set(5, 2, -3); scene.add(fill);

  // Canvas textures
  const tex = (w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    t.anisotropy = 8;
    return t;
  };
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const woodTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#b88a5c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      g.strokeStyle = `rgba(${90 + rnd() * 40},${55 + rnd() * 25},${25 + rnd() * 15},${0.12 + rnd() * 0.2})`;
      g.lineWidth = 1 + rnd() * 3; g.beginPath();
      const y = rnd() * h; g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 6 + (rnd() - 0.5) * 3);
      g.stroke();
    }
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(80,45,20,0.35)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 8, 3 + rnd() * 4, 0, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = 'rgba(60,35,15,0.5)'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2);
  }, 2, 1.5);
  const feltTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#b4b9be'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.strokeStyle = 'rgba(40,80,140,0.55)'; g.lineWidth = 2;
    for (let y = 64; y < h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = 'rgba(194,111,61,0.7)'; g.lineWidth = 3;
    for (let y = 128; y < h; y += 256) { g.setLineDash([18, 12]); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, 2, 1.5);
  const iceTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#26292d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
  }, 4, 1);

  const M = {
    wood: new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.78 }),
    rafter: new THREE.MeshPhysicalMaterial({ color: 0xc9a374, map: woodTex, roughness: 0.8 }),
    ice: new THREE.MeshPhysicalMaterial({ map: iceTex, roughness: 0.55, clearcoat: 0.3 }),
    felt: new THREE.MeshPhysicalMaterial({ map: feltTex, roughness: 0.9 }),
    metal: new THREE.MeshPhysicalMaterial({ color: 0x3a4046, metalness: 0.85, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    copper: new THREE.MeshPhysicalMaterial({ color: 0xc0703f, metalness: 1, roughness: 0.28 }),
  };

  // Roof section built flat (Y is the roof normal, +Z is the eave), then pitched
  const W = 4.2, D = 3;
  const rig = new THREE.Group(); scene.add(rig);
  const roof = new THREE.Group(); roof.rotation.x = 0.42; rig.add(roof);
  const box = (w, h, d, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };

  const rafters = new THREE.Group();
  [-1.8, -0.6, 0.6, 1.8].forEach((x) => rafters.add(box(0.14, 0.34, D + 0.3, M.rafter, x, -0.2, 0.15)));
  const fascia = box(W + 0.1, 0.34, 0.08, M.rafter, 0, -0.2, D / 2 + 0.3);
  rafters.add(fascia);
  roof.add(rafters);

  const layers = [];
  const addLayer = (obj, base, spread) => { obj.position.y = base; roof.add(obj); layers.push({ obj, base, spread, mats: [] }); return obj; };

  addLayer(box(W, 0.06, D, M.wood), 0, 0);
  const ice = new THREE.Group(); ice.add(box(W, 0.014, 1.0, M.ice, 0, 0, D / 2 - 0.5)); ice.add(box(0.7, 0.014, D, M.ice, 0, 0, 0));
  addLayer(ice, 0.038, 0.5);
  addLayer(box(W, 0.012, D, M.felt), 0.05, 0.95);
  const panels = new THREE.Group();
  const n = 8, pw = W / n;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + pw * (i + 0.5);
    panels.add(box(pw - 0.01, 0.018, D, M.metal, x, 0, 0));
    panels.add(box(0.035, 0.11, D, M.metal, x + pw / 2, 0.05, 0));
    for (const dx of [-0.16, 0.16]) panels.add(box(0.01, 0.03, D, M.metal, x + dx, 0.015, 0));
  }
  addLayer(panels, 0.07, 1.45);
  const trim = new THREE.Group();
  trim.add(box(W + 0.12, 0.05, 0.07, M.copper, 0, 0.01, D / 2 + 0.02));
  trim.add(box(W + 0.12, 0.14, 0.03, M.copper, 0, -0.06, D / 2 + 0.06));
  const cap = box(W + 0.12, 0.06, 0.34, M.metal, 0, 0.13, -D / 2 + 0.12); cap.rotation.x = 0.12; trim.add(cap);
  addLayer(trim, 0.07, 1.95);

  layers.forEach((L) => L.obj.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; L.mats.push(o.material); } }));

  // Soft contact shadow
  const sh = document.createElement('canvas'); sh.width = sh.height = 256;
  const g2 = sh.getContext('2d'); const grd = g2.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(0,0,0,0.45)'); grd.addColorStop(0.6, 'rgba(0,0,0,0.12)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g2.fillStyle = grd; g2.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 4.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.15; rig.add(shadow);

  function size() {
    const r = stage.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / Math.max(1, r.height);
    const far = camera.aspect < 1 ? 13.5 : 10.5;
    camera.position.set(-far * 0.42, far * 0.42, far * 0.8);
    camera.lookAt(0, 0.1, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(stage);
  size();

  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { rootMargin: '200px' }).observe(root);

  // Drag to turn
  let drag = null, spin = 0, spinV = 0;
  stage.addEventListener('pointerdown', (e) => { drag = e.clientX; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => { if (drag === null) return; spinV = (e.clientX - drag) * 0.006; spin += spinV; drag = e.clientX; });
  stage.addEventListener('pointerup', () => { drag = null; });

  const N = steps.length;
  let last = -1;
  function frame(t) {
    requestAnimationFrame(frame);
    const r = root.getBoundingClientRect();
    const p = still ? 1 : clamp(-r.top / Math.max(1, r.height - innerHeight));
    root.classList.toggle('static', still);
    const idx = still ? N - 1 : Math.min(N - 1, Math.floor(p * N * 0.999));
    if (idx !== last) {
      steps.forEach((s, i) => { s.classList.toggle('on', still || i === idx); s.classList.toggle('past', i < idx); });
      if (numEl) numEl.textContent = String(idx + 1);
      last = idx;
    }
    if (bar) bar.style.transform = `scaleY(${p.toFixed(4)})`;
    if (!visible) return;

    layers.forEach((L, i) => {
      let y, o;
      if (still) { y = L.base + L.spread * 0.55; o = 1; } else {
        const k = ease(clamp(p * N * 1.05 - i + 0.15));
        const settle = clamp((p - 0.86) / 0.14);
        y = L.base + (1 - k) * 2.4 + L.spread * 0.55 * (1 - settle) * k;
        o = clamp(k * 1.6);
      }
      L.obj.position.y = y;
      L.obj.visible = o > 0.01;
      L.mats.forEach((m) => { m.opacity = o; m.depthWrite = o > 0.98; });
    });
    if (drag === null) spinV *= 0.94, spin += spinV;
    const turn = reduce ? 0 : Math.sin(t / 4200) * 0.08;
    rig.rotation.y = -0.35 + (still ? 0 : p * 0.5) + turn + spin;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
