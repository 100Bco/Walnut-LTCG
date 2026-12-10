// SmileLab 3D treatment model. Three teeth in a gum, with modes that show how
// whitening, veneers, clear aligners and implants work. Used on the home page
// (tabs) and on the implants page (scroll-driven assembly).
import * as THREE from 'three';
import { RoomEnvironment } from './../vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './../vendor/RoundedBoxGeometry.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const params = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('reducedMotion');
const still = reduce || params.has('screenshot');

document.querySelectorAll('[data-tooth3d]').forEach(init);

function init(root) {
  const stage = root.querySelector('.lab-stage');
  const canvas = stage.querySelector('canvas');
  const scrollMode = root.hasAttribute('data-scroll');
  const capEl = root.querySelector('[data-cap]');
  const parts = [...root.querySelectorAll('[data-at]')];

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { stage.classList.add('no-webgl'); return; }
  if (!renderer.getContext()) { stage.classList.add('no-webgl'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 1.5, 8.2);
  camera.lookAt(0, 0.15, 0);
  const key = new THREE.DirectionalLight(0xfff4ea, 1.6); key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xcfe0ff, 0.9); rim.position.set(4, 2, -4); scene.add(rim);
  const glow = new THREE.PointLight(0x9cc8ff, 0, 6); glow.position.set(0, 1.0, 2.2); scene.add(glow);

  const world = new THREE.Group(); scene.add(world);
  world.rotation.x = 0.08;

  // Tooth profile (premolar-like), radius by height. Crown above y=0, root below.
  const crownPts = [[0.33, 0], [0.37, 0.12], [0.43, 0.34], [0.45, 0.56], [0.43, 0.76], [0.36, 0.92], [0.24, 1.02], [0.12, 0.98], [0.0, 1.0]].map(([r, y]) => new THREE.Vector2(r, y));
  const rootPts = [[0.0, -1.62], [0.1, -1.56], [0.19, -1.3], [0.26, -0.9], [0.31, -0.4], [0.33, 0]].map(([r, y]) => new THREE.Vector2(r, y));
  const crownGeo = new THREE.LatheGeometry(crownPts, 64); crownGeo.scale(1, 1, 0.82); crownGeo.computeVertexNormals();
  const rootGeo = new THREE.LatheGeometry(rootPts, 48); rootGeo.scale(1, 1, 0.82);
  const veneerGeo = new THREE.LatheGeometry(crownPts.slice(0, 8), 48, -Math.PI * 0.4, Math.PI * 0.8); veneerGeo.scale(1.07, 1.02, 0.9);
  const trayGeo = new THREE.LatheGeometry([[0.36, 0.08], ...crownPts.slice(1).map((v) => [v.x + 0.035, v.y + 0.03])].map(([r, y]) => new THREE.Vector2(r, y)), 64); trayGeo.scale(1, 1, 0.84);

  const enamelA = new THREE.Color('#d8bd86'), enamelB = new THREE.Color('#f6f2ea');
  const enamel = () => new THREE.MeshPhysicalMaterial({ color: enamelB.clone(), roughness: 0.26, clearcoat: 0.7, clearcoatRoughness: 0.18, sheen: 0.4, sheenColor: new THREE.Color('#ffffff'), transparent: true });
  const rootMat = new THREE.MeshPhysicalMaterial({ color: '#e9dcc4', roughness: 0.5, transparent: true, opacity: 1 });
  const gumMat = new THREE.MeshPhysicalMaterial({ color: '#e7958f', roughness: 0.48, sheen: 0.6, sheenColor: new THREE.Color('#ffd1c9'), clearcoat: 0.25, transparent: true, opacity: 1 });
  const veneerMat = new THREE.MeshPhysicalMaterial({ color: '#fbfaf6', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide, transparent: true, opacity: 0 });
  const trayMat = new THREE.MeshPhysicalMaterial({ color: '#eef6ff', roughness: 0.06, transmission: 0.92, thickness: 0.08, ior: 1.45, clearcoat: 1, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const ti = new THREE.MeshPhysicalMaterial({ color: '#b9c0c9', metalness: 1, roughness: 0.28, clearcoat: 0.4, transparent: true, opacity: 0 });

  // Gum
  const gum = new THREE.Mesh(new RoundedBoxGeometry(3.7, 1.9, 1.35, 6, 0.42), gumMat);
  gum.position.y = -0.82; world.add(gum);

  const teeth = [];
  [-1.05, 0, 1.05].forEach((x, i) => {
    const g = new THREE.Group(); g.position.x = x; world.add(g);
    const crown = new THREE.Mesh(crownGeo, enamel()); g.add(crown);
    const root = new THREE.Mesh(rootGeo, rootMat.clone()); g.add(root);
    const s = i === 1 ? 1.08 : 0.96; g.scale.setScalar(s);
    g.rotation.y = (i - 1) * 0.12;
    teeth.push({ g, crown, root, x });
  });
  const mid = teeth[1];

  // Veneer on the middle tooth
  const veneer = new THREE.Mesh(veneerGeo, veneerMat); mid.g.add(veneer);
  // Aligner trays over all three
  const trays = teeth.map((t) => { const m = new THREE.Mesh(trayGeo, trayMat); t.g.add(m); return m; });

  // Implant: threaded titanium post, abutment
  const implant = new THREE.Group(); mid.g.add(implant);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, 1.4, 40), ti); core.position.y = -0.75; implant.add(core);
  const threads = [];
  for (let k = 0; k < 11; k++) {
    const r = 0.21 - k * 0.006;
    const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 10, 40), ti); t.rotation.x = Math.PI / 2; t.position.y = -0.12 - k * 0.12; t.rotation.y = k * 0.2; implant.add(t); threads.push(t);
  }
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.18, 32), ti); tip.rotation.x = Math.PI; tip.position.y = -1.53; implant.add(tip);
  const abut = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.42, 6, 1), ti.clone()); abut.position.y = 0.2; mid.g.add(abut);

  // Soft contact shadow
  const sh = document.createElement('canvas'); sh.width = sh.height = 128;
  const sg = sh.getContext('2d'); const grd = sg.createRadialGradient(64, 64, 4, 64, 64, 62); grd.addColorStop(0, 'rgba(21,35,59,.32)'); grd.addColorStop(1, 'rgba(21,35,59,0)'); sg.fillStyle = grd; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.85; world.add(shadow);

  // State
  let mode = root.querySelector('input[name="mode"]:checked')?.value || (scrollMode ? 'implant' : 'healthy');
  let seq = still ? 1 : 0, seqT0 = performance.now();
  const cur = { white: 1, ven: 0, tray: 0, gum: 1, glow: 0 };
  const caps = {};
  root.querySelectorAll('[data-capfor]').forEach((el) => (caps[el.dataset.capfor] = el.innerHTML));

  const setMode = (m) => { mode = m; if (m === 'whitening') cur.white = 0; seqT0 = performance.now(); seq = still ? 1 : 0; if (capEl && caps[m]) capEl.innerHTML = caps[m]; };
  root.querySelectorAll('input[name="mode"]').forEach((i) => i.addEventListener('change', () => setMode(i.value)));
  setMode(mode);

  // Drag to rotate
  let rotY = -0.35, vel = 0, dragging = false, lx = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!dragging) return; const d = (e.clientX - lx) / 140; rotY += d; vel = d; lx = e.clientX; });
  const end = () => { dragging = false; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  const resize = () => {
    const r = stage.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / Math.max(1, r.height);
    camera.position.z = camera.aspect < 0.9 ? 10.2 : 8.2;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage); resize();

  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(stage);

  const lerp = (a, b, k) => a + (b - a) * k;
  const scrollProgress = () => {
    const host = root.closest('.h-3d') || root;
    if (innerWidth <= 860) { const r = stage.getBoundingClientRect(); return clamp((innerHeight * 0.95 - r.top) / (innerHeight * 0.9)); }
    const r = host.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  };

  const apply = (dt) => {
    const k = still ? 1 : 1 - Math.pow(0.0015, dt);
    if (scrollMode) seq = still ? 0.55 : scrollProgress();
    else if (!still) seq = clamp((performance.now() - seqT0) / 2600);
    const tgt = { white: 1, ven: 0, tray: 0, gum: 1, glow: 0 };
    if (mode === 'whitening') { tgt.white = ease(clamp(seq * 1.15)); tgt.glow = Math.sin(clamp(seq) * Math.PI) * 6; }
    if (mode === 'veneer') tgt.ven = 1;
    if (mode === 'aligner') tgt.tray = 1;
    if (mode === 'implant') tgt.gum = 0.38;
    for (const key in cur) cur[key] = lerp(cur[key], tgt[key], k);
    if (mode === 'whitening') cur.white = tgt.white;
    teeth.forEach((t) => t.crown.material.color.copy(enamelA).lerp(enamelB, cur.white));
    glow.intensity = cur.glow;
    gumMat.opacity = cur.gum; gumMat.depthWrite = cur.gum > 0.95;

    // Veneer slides in from the front
    const vp = mode === 'veneer' ? ease(clamp(seq)) : 0;
    veneer.material.opacity = clamp(cur.ven * 1.4) * (mode === 'veneer' ? 1 : cur.ven);
    veneer.position.z = (1 - vp) * 1.4 + 0.012; veneer.position.y = (1 - vp) * 0.3;
    veneer.visible = veneer.material.opacity > 0.01;

    // Trays drop from above
    const tp = mode === 'aligner' ? ease(clamp(seq)) : 0;
    trays.forEach((m, i) => { m.material.opacity = cur.tray; m.position.y = (1 - tp) * (1.6 + i * 0.25); m.visible = cur.tray > 0.01; });

    // Implant sequence: 0 tooth, .2 crown lifts + root fades, .45 post in, .65 abutment, 1 crown seated
    const im = mode === 'implant';
    const s = im ? seq : 0;
    const lift = im ? ease(clamp(s / 0.22)) * (1 - ease(clamp((s - 0.72) / 0.28))) : 0;
    mid.crown.position.y = lift * 1.9;
    mid.root.material.opacity = im ? 1 - clamp(s / 0.2) : 1;
    mid.root.visible = mid.root.material.opacity > 0.02;
    const post = im ? ease(clamp((s - 0.2) / 0.28)) : 0;
    implant.position.y = (1 - post) * -2.4; ti.opacity = im ? clamp((s - 0.16) * 8) : lerp(ti.opacity, 0, k);
    implant.rotation.y = (1 - post) * 6;
    const ab = im ? ease(clamp((s - 0.48) / 0.2)) : 0;
    abut.material.opacity = ab; abut.position.y = 0.2 + (1 - ab) * 0.9; abut.visible = ab > 0.01;
    implant.visible = ti.opacity > 0.01;
    mid.crown.material.opacity = 1;

    parts.forEach((p) => p.classList.toggle('on', seq >= +p.dataset.at));
  };

  let last = performance.now();
  const loop = (t) => {
    requestAnimationFrame(loop);
    if (!visible) { last = t; return; }
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (!dragging) { vel *= 0.94; rotY += vel; if (!still && Math.abs(vel) < 0.002) rotY += Math.sin(t / 2600) * 0.0009; }
    world.rotation.y = rotY;
    apply(dt);
    renderer.render(scene, camera);
  };
  if (still) { apply(1); apply(1); world.rotation.y = rotY; renderer.render(scene, camera); requestAnimationFrame(() => { apply(1); renderer.render(scene, camera); }); requestAnimationFrame(loop); }
  else requestAnimationFrame(loop);
}
