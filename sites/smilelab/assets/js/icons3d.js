// SmileLab 3D icons. One canvas per [data-3d-group] renders every [data-3d] slot
// inside it through its own scissor viewport. Models are built from primitives,
// with canvas-drawn textures, physical materials and soft shadows.
import * as THREE from 'three';
import { RoomEnvironment } from './../vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './../vendor/RoundedBoxGeometry.js';

const params = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('reducedMotion');
const still = reduce || params.has('screenshot');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const TAU = Math.PI * 2;

/* ---------------- textures drawn in code ---------------- */
const ctex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const toothPath = (g, x, y, s) => {
  g.beginPath(); g.save(); g.translate(x, y); g.scale(s, s);
  g.moveTo(0, 10); g.bezierCurveTo(0, 0, 10, -2, 20, 4); g.bezierCurveTo(30, -2, 40, 0, 40, 10);
  g.bezierCurveTo(40, 22, 36, 28, 34, 40); g.bezierCurveTo(33, 48, 27, 48, 26, 40); g.lineTo(23, 28);
  g.bezierCurveTo(22, 25, 18, 25, 17, 28); g.lineTo(14, 40); g.bezierCurveTo(13, 48, 7, 48, 6, 40);
  g.bezierCurveTo(4, 28, 0, 22, 0, 10); g.closePath(); g.restore();
};
const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
const TX = {};
const tex = (k, f) => (TX[k] ||= f());
const T = {
  xray: () => tex('xray', () => ctex(512, 320, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.6); r.addColorStop(0, '#2b3a52'); r.addColorStop(1, '#070b12'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.filter = 'blur(2px)'; [[110, 70], [210, 60], [310, 70]].forEach(([x, y], i) => { toothPath(g, x, y, 2.4); g.fillStyle = `rgba(230,240,255,${0.75 - i * 0.08})`; g.fill(); });
    g.filter = 'none'; g.strokeStyle = '#ff6b4a'; g.lineWidth = 4; g.beginPath(); g.arc(258, 120, 30, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '600 18px Inter, Arial'; g.fillText('BW  L 2026-11-04', 24, h - 22); noise(g, w, h, 1800, 0.08);
  })),
  smile: () => tex('smile', () => ctex(512, 320, (g, w, h) => {
    g.fillStyle = '#f6f8fb'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(21,35,59,.08)'; g.lineWidth = 2;
    for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let i = 0; i < 8; i++) { const x = 70 + i * 48, y = 110 + Math.pow(i - 3.5, 2) * 4; g.fillStyle = '#fffdf8'; g.strokeStyle = 'rgba(21,35,59,.25)'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, 42, 70 - Math.abs(i - 3.5) * 5, 12); g.fill(); g.stroke(); }
    g.strokeStyle = '#ff6b4a'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 196); g.quadraticCurveTo(256, 260, 452, 196); g.stroke();
    g.fillStyle = '#15233b'; g.fillRect(60, 270, 392, 6); g.fillStyle = '#ff6b4a'; g.beginPath(); g.arc(300, 273, 13, 0, TAU); g.fill();
  })),
  kidTv: () => tex('kidTv', () => ctex(512, 288, (g, w, h) => {
    const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#8fd3ff'); r.addColorStop(1, '#dff3ff'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(430, 60, 34, 0, TAU); g.fill();
    toothPath(g, 186, 46, 3.5); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#15233b'; g.stroke();
    g.fillStyle = '#15233b'; g.beginPath(); g.arc(235, 110, 8, 0, TAU); g.arc(290, 110, 8, 0, TAU); g.fill();
    g.beginPath(); g.lineWidth = 6; g.arc(262, 128, 22, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = 'rgba(255,107,74,.6)'; g.beginPath(); g.arc(222, 132, 10, 0, TAU); g.arc(302, 132, 10, 0, TAU); g.fill();
  })),
  paper: () => tex('paper', () => ctex(512, 660, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, 0.03);
    g.fillStyle = '#15233b'; g.font = '800 46px "Bricolage Grotesque", Arial'; g.fillText('Your plan', 44, 92);
    g.font = '500 22px Inter, Arial'; g.fillStyle = '#55627a'; g.fillText('Written estimate, PPO applied', 44, 130);
    [['Exam and x-rays', '$0'], ['Cleaning', '$0'], ['Filling, lower left', '$49'], ['Night guard', '$185']].forEach(([a, b], i) => {
      const y = 200 + i * 86; g.strokeStyle = '#ff6b4a'; g.lineWidth = 4; g.strokeRect(44, y - 26, 32, 32);
      if (i < 3) { g.beginPath(); g.moveTo(50, y - 10); g.lineTo(58, y - 2); g.lineTo(72, y - 20); g.stroke(); }
      g.fillStyle = '#15233b'; g.font = '600 26px Inter, Arial'; g.fillText(a, 96, y); g.textAlign = 'right'; g.fillText(b, w - 44, y); g.textAlign = 'left';
      g.fillStyle = 'rgba(21,35,59,.12)'; g.fillRect(44, y + 28, w - 88, 2);
    });
    g.fillStyle = '#15233b'; g.font = '800 34px "Bricolage Grotesque", Arial'; g.fillText('Your share', 44, 600); g.textAlign = 'right'; g.fillStyle = '#c2412a'; g.fillText('$234', w - 44, 600);
  })),
  wood: () => tex('wood', () => ctex(256, 512, (g, w, h) => {
    g.fillStyle = '#b07a4a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${80 + Math.random() * 40},${45 + Math.random() * 20},20,${0.15 + Math.random() * 0.2})`; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); const x = Math.random() * w; g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y / 60 + i) * 6, y); g.stroke(); }
    noise(g, w, h, 2000, 0.05);
  })),
  cal: (k, title, big, mark) => tex('cal' + k, () => ctex(512, 560, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff6b4a'; g.fillRect(0, 0, w, 120);
    g.fillStyle = '#fff'; g.font = '800 54px "Bricolage Grotesque", Arial'; g.textAlign = 'center'; g.fillText(title, w / 2, 82);
    if (big) { g.fillStyle = '#15233b'; g.font = '800 200px "Bricolage Grotesque", Arial'; g.fillText(big[0], w / 2, 360); g.font = '600 38px Inter, Arial'; g.fillStyle = '#55627a'; g.fillText(big[1], w / 2, 440); }
    else {
      g.font = '600 30px Inter, Arial';
      for (let d = 1; d <= 30; d++) { const c = (d + 2) % 7, r = Math.floor((d + 2) / 7), x = 50 + c * 69, y = 190 + r * 80; if (mark.includes(d)) { g.fillStyle = '#ff6b4a'; g.beginPath(); g.arc(x, y - 10, 30, 0, TAU); g.fill(); g.fillStyle = '#fff'; } else g.fillStyle = '#15233b'; g.fillText(d, x, y); }
    }
    noise(g, w, h, 2500, 0.03);
  })),
  dial: () => tex('dial', () => ctex(512, 512, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; g.beginPath(); g.arc(256, 256, 256, 0, TAU); g.fill();
    g.strokeStyle = '#ffb8a6'; g.lineWidth = 46; g.beginPath(); g.arc(256, 256, 196, -Math.PI / 2, -Math.PI / 2 + TAU * (2 / 60) * 30 / 30 * 15); g.stroke();
    g.strokeStyle = '#ff6b4a'; g.beginPath(); g.arc(256, 256, 196, -Math.PI / 2, -Math.PI / 2 + TAU * 2 / 5); g.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, l = i % 5 ? 14 : 30; g.strokeStyle = '#15233b'; g.lineWidth = i % 5 ? 3 : 7; g.beginPath(); g.moveTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); g.lineTo(256 + Math.sin(a) * (236 - l), 256 - Math.cos(a) * (236 - l)); g.stroke(); }
    g.fillStyle = '#15233b'; g.font = '800 64px "Bricolage Grotesque", Arial'; g.textAlign = 'center'; g.fillText('2:00', 256, 350);
    g.strokeStyle = '#15233b'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(TAU * 0.4) * 180, 256 - Math.cos(TAU * 0.4) * 180); g.stroke();
    g.fillStyle = '#ff6b4a'; g.beginPath(); g.arc(256, 256, 16, 0, TAU); g.fill();
  })),
  citrus: () => tex('citrus', () => ctex(256, 256, (g) => {
    g.fillStyle = '#ffb347'; g.beginPath(); g.arc(128, 128, 128, 0, TAU); g.fill(); g.fillStyle = '#fff2d6'; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.fill();
    for (let i = 0; i < 10; i++) { const a0 = i / 10 * TAU + 0.05, a1 = (i + 1) / 10 * TAU - 0.05; const gr = g.createRadialGradient(128, 128, 10, 128, 128, 104); gr.addColorStop(0, '#ffcf6b'); gr.addColorStop(1, '#ff9a2e'); g.fillStyle = gr; g.beginPath(); g.moveTo(128 + Math.cos((a0 + a1) / 2) * 10, 128 + Math.sin((a0 + a1) / 2) * 10); g.arc(128, 128, 102, a0, a1); g.closePath(); g.fill(); }
    noise(g, 256, 256, 900, 0.1);
  })),
  knurl: () => tex('knurl', () => { const t = ctex(64, 256, (g, w, h) => { g.fillStyle = '#c9ced5'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { g.fillStyle = 'rgba(40,45,55,.35)'; g.fillRect(0, y, w, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }),
  sticker: () => tex('sticker', () => ctex(256, 256, (g) => {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 128, 0, TAU); g.fill(); g.fillStyle = '#ff6b4a'; g.beginPath(); g.arc(128, 128, 104, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.font = '800 46px "Bricolage Grotesque", Arial'; g.textAlign = 'center'; g.fillText('BRAVE', 128, 118); g.font = '700 30px Inter, Arial'; g.fillText('smile!', 128, 160);
  })),
};

/* ---------------- materials ---------------- */
const phys = (o) => new THREE.MeshPhysicalMaterial(o);
const M = {
  enamel: phys({ color: '#f5f1e8', roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') }),
  bright: phys({ color: '#fdfdfb', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06 }),
  root: phys({ color: '#eadcc0', roughness: 0.55 }),
  ceramic: phys({ color: '#f7f6f2', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }),
  coral: phys({ color: '#ff5430', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
  coralGloss: phys({ color: '#ff5430', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }),
  navy: phys({ color: '#24324f', roughness: 0.45, clearcoat: 0.4 }),
  dark: phys({ color: '#1b1e24', roughness: 0.4, clearcoat: 0.6 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#202227', roughness: 0.85 }),
  butter: phys({ color: '#ffd36a', roughness: 0.45, clearcoat: 0.4 }),
  mint: phys({ color: '#bfeee0', roughness: 0.35, clearcoat: 0.6 }),
  sky: phys({ color: '#cfe0f5', roughness: 0.4, clearcoat: 0.4 }),
  white: phys({ color: '#f4f6f8', roughness: 0.35, clearcoat: 0.6 }),
  steel: new THREE.MeshStandardMaterial({ color: '#d4d8de', metalness: 1, roughness: 0.22 }),
  ti: new THREE.MeshStandardMaterial({ color: '#aeb5be', metalness: 1, roughness: 0.32 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0.03 }),
  glass: phys({ color: '#ffffff', roughness: 0.04, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 }),
  clear: phys({ color: '#e6f2ff', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.8 }),
  gum: phys({ color: '#e8938c', roughness: 0.45, sheen: 0.6, sheenColor: new THREE.Color('#ffd1c9'), clearcoat: 0.35 }),
  acrylic: phys({ color: '#f58aa0', roughness: 0.2, clearcoat: 1, transparent: true, opacity: 0.86 }),
  bone: phys({ color: '#efe3cb', roughness: 0.7, transparent: true, opacity: 0.42, depthWrite: false }),
  leaf: phys({ color: '#5f9f5c', roughness: 0.5, clearcoat: 0.5, sheen: 0.3 }),
  juice: phys({ color: '#ff9b2f', roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.9 }),
  gel: phys({ color: '#bfe6ff', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.75 }),
  coffee: phys({ color: '#3a2214', roughness: 0.12, clearcoat: 1 }),
  blue: new THREE.MeshStandardMaterial({ color: '#7cc4ff', emissive: '#4aa8ff', emissiveIntensity: 1.6, roughness: 0.3 }),
};
const screenMat = (t) => new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.95, roughness: 0.25, metalness: 0 });
const mapMat = (t, o = {}) => phys({ map: t, roughness: 0.6, ...o });

/* ---------------- geometry helpers ---------------- */
const G = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; return m; };
const grp = (...a) => { const g = new THREE.Group(); a.forEach((m) => m && g.add(m)); return g; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); return o; };
const V2 = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
const box = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
const cyl = (rt, rb, h, s = 48) => new THREE.CylinderGeometry(rt, rb, h, s);
const lathe = (pts, s = 64) => new THREE.LatheGeometry(V2(pts), s);
const tube = (pts, r, seg = 64) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z))), seg, r, 16, false);
const extrude = (shape, depth, bevel = 0.04) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 32 }); g.center(); return g; };
function fixSeam(geo, segs) { // average lathe normals on the seam
  const n = geo.attributes.normal, cols = segs + 1, rows = n.count / cols;
  for (let j = 0; j < rows; j++) { const a = j, b = segs * rows + j; const x = (n.getX(a) + n.getX(b)) / 2, y = (n.getY(a) + n.getY(b)) / 2, z = (n.getZ(a) + n.getZ(b)) / 2; n.setXYZ(a, x, y, z); n.setXYZ(b, x, y, z); }
}
const CROWN = [[0.4, 0], [0.46, 0.14], [0.5, 0.36], [0.5, 0.58], [0.46, 0.76], [0.37, 0.88], [0.24, 0.94], [0.12, 0.9], [0, 0.89]];
let crownGeoCache;
function crownGeo() {
  if (crownGeoCache) return crownGeoCache;
  const segs = 72, g = lathe(CROWN, segs), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z); if (y > 0.6) p.setY(i, y + (y - 0.6) * 0.32 * Math.cos(4 * a + 0.4) * clamp(r / 0.3)); p.setZ(i, z * 0.86); }
  g.computeVertexNormals(); fixSeam(g, segs); return (crownGeoCache = g);
}
const rootGeo = lathe([[0, -1.05], [0.07, -1.0], [0.14, -0.7], [0.19, -0.3], [0.23, 0.04]], 32);
function tooth(mat = M.enamel, roots = true) {
  const g = grp(G(crownGeo(), mat));
  if (roots) { g.add(G(rootGeo, M.root, -0.17, 0, 0, 0, 0, -0.1)); g.add(G(rootGeo, M.root, 0.17, 0, 0, 0, 0, 0.1)); }
  return g;
}
const shapeRR = (w, h, r) => { const s = new THREE.Shape(); const x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
function bubbleShape(w, h, r, flip) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2, f = flip ? -1 : 1, tx = f * (-w / 2 + 0.32);
  s.moveTo(x + r, y);
  if (!flip) { s.lineTo(tx - 0.02, y); s.lineTo(tx - 0.12, y - 0.36); s.lineTo(tx + 0.3, y); }
  s.lineTo(x + w - r, y);
  if (flip) { s.lineTo(x + w - r, y); }
  s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
const heartShape = () => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.1, -0.38, -0.6, -0.1, -0.6, 0.18); s.bezierCurveTo(-0.6, 0.46, -0.22, 0.56, 0, 0.28); s.bezierCurveTo(0.22, 0.56, 0.6, 0.46, 0.6, 0.18); s.bezierCurveTo(0.6, -0.1, 0.1, -0.38, 0, -0.5); return s; };
const starShape = (n = 5, R = 1, r = 0.45) => { const s = new THREE.Shape(); for (let i = 0; i <= n * 2; i++) { const a = Math.PI / 2 + (i / (n * 2)) * TAU, rr = i % 2 ? r : R; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); } return s; };
const shieldShape = () => { const s = new THREE.Shape(); s.moveTo(0, 0.62); s.quadraticCurveTo(0.3, 0.5, 0.5, 0.52); s.lineTo(0.5, 0.05); s.quadraticCurveTo(0.48, -0.42, 0, -0.62); s.quadraticCurveTo(-0.48, -0.42, -0.5, 0.05); s.lineTo(-0.5, 0.52); s.quadraticCurveTo(-0.3, 0.5, 0, 0.62); return s; };
const leafShape = () => { const s = new THREE.Shape(); s.moveTo(0, -0.6); s.quadraticCurveTo(0.55, -0.1, 0, 0.6); s.quadraticCurveTo(-0.55, -0.1, 0, -0.6); return s; };
const moonShape = () => { const s = new THREE.Shape(); s.absarc(0, 0, 0.6, 1.2, TAU - 1.2, false); s.quadraticCurveTo(-0.18, 0, 0.6 * Math.cos(1.2), 0.6 * Math.sin(1.2)); return s; };
const horseshoe = (R, r, a = 0.25) => { const s = new THREE.Shape(); s.absarc(0, 0, R, a, Math.PI - a, false); s.absarc(0, 0, r, Math.PI - a, a, true); s.closePath(); return s; };

/* ---------------- reusable objects ---------------- */
function monitor(t, w = 2.2, h = 1.38) {
  const g = grp();
  const head = grp(G(box(w, h, 0.09, 0.05), M.dark), G(new THREE.PlaneGeometry(w - 0.12, h - 0.12), screenMat(t), 0, 0, 0.047));
  at(head, 0, 0.42 + h / 2, 0, -0.05); g.add(head);
  g.add(G(box(0.16, 0.55, 0.08, 0.03), M.steel, 0, 0.3, -0.12, -0.12));
  g.add(G(box(0.9, 0.05, 0.5, 0.025), M.steel, 0, 0.025, -0.05));
  return g;
}
function calendar(t) {
  const g = grp();
  const front = grp(G(box(1.3, 1.45, 0.05, 0.02), M.white), G(new THREE.PlaneGeometry(1.24, 1.38), mapMat(t, { roughness: 0.8 }), 0, 0, 0.027));
  at(front, 0, 0.7, 0.26, -0.34); g.add(front);
  g.add(G(box(1.3, 1.45, 0.05, 0.02), M.navy, 0, 0.7, -0.26, 0.34));
  [-0.4, 0.4].forEach((x) => g.add(G(new THREE.TorusGeometry(0.09, 0.022, 12, 32), M.steel, x, 1.37, 0, 0, Math.PI / 2)));
  return g;
}
function syringe() {
  const g = grp(G(cyl(0.13, 0.13, 1.3), M.glass), G(cyl(0.11, 0.11, 0.95), M.gel, 0, -0.15), G(cyl(0.035, 0.035, 0.6), M.white, 0, 0.85), G(cyl(0.2, 0.2, 0.05), M.coral, 0, 1.15), G(cyl(0.22, 0.22, 0.04), M.white, 0, 0.62), G(new THREE.ConeGeometry(0.13, 0.22, 32), M.white, 0, -0.76, 0, Math.PI), G(cyl(0.025, 0.035, 0.25), M.white, 0, -0.95));
  g.children[1].material = M.gel;
  return g;
}
function toothbrush(colA = M.coral, colB = M.butter) {
  const g = grp(G(tube([[-1.3, 0.1, 0], [-0.6, 0.12, 0], [0, 0.1, 0], [0.45, 0.16, 0]], 0.085), colA), G(tube([[0.45, 0.16, 0], [0.75, 0.2, 0], [0.98, 0.2, 0]], 0.05), colB), G(box(0.52, 0.08, 0.17, 0.035), colB, 1.15, 0.2, 0));
  const n = 30, bris = new THREE.InstancedMesh(cyl(0.018, 0.018, 0.2, 8), new THREE.MeshStandardMaterial({ roughness: 0.6 }), n);
  const m4 = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const r = i % 3, k = Math.floor(i / 3); m4.makeTranslation(0.94 + k * 0.047, 0.33, -0.05 + r * 0.05); bris.setMatrixAt(i, m4); bris.setColorAt(i, c.set(k % 3 === 1 ? '#7fc6ff' : '#f4f8fb')); }
  bris.castShadow = true; g.add(bris);
  return g;
}
function arch(n = 8, spread = 1.1, crooked = null) {
  const g = grp(), teeth = [];
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * 2 - 1, phi = u * spread, x = Math.sin(phi) * 1.6, z = Math.cos(phi) * 1.05 - 1.05;
    const front = 1 - Math.abs(u), t = tooth(M.enamel, false);
    t.scale.set(0.55 + (1 - front) * 0.25, 0.85 + front * 0.2, 0.38 + (1 - front) * 0.37);
    const base = { x, z, ry: phi }; t.userData.base = base; t.userData.off = crooked ? crooked(i) : { x: 0, z: 0, ry: 0, rz: 0 };
    t.position.set(x, 0, z); t.rotation.y = phi; g.add(t); teeth.push(t);
  }
  g.userData.teeth = teeth; return g;
}
function implant(h = 1.3) {
  const pts = [[0, 0], [0.12, 0.04]]; for (let k = 0; k < 9; k++) { const y = 0.1 + k * (h - 0.3) / 9; pts.push([0.2 + k * 0.008, y], [0.28 + k * 0.006, y + 0.06]); }
  pts.push([0.3, h - 0.12], [0.31, h], [0.18, h + 0.02], [0, h + 0.02]);
  return grp(G(lathe(pts, 48), M.ti), G(cyl(0.15, 0.15, 0.12, 6), M.ti, 0, h + 0.07));
}

/* ---------------- models: step name -> builder ---------------- */
const MODELS = {
  'Settle in': () => grp(
    G(lathe([[0, 0], [0.62, 0], [0.98, 0.07], [1.04, 0.13], [0.99, 0.14], [0.62, 0.08], [0, 0.09]]), M.coralGloss),
    G(lathe([[0, 0.1], [0.3, 0.1], [0.35, 0.14], [0.5, 0.5], [0.56, 0.92], [0.57, 0.97], [0.53, 0.97], [0.5, 0.92], [0.44, 0.5], [0.3, 0.2], [0, 0.2]]), M.ceramic),
    G(cyl(0.495, 0.495, 0.01), M.coffee, 0, 0.86),
    G(new THREE.TorusGeometry(0.21, 0.055, 16, 40, Math.PI * 1.25), M.ceramic, 0.55, 0.58, 0, 0, 0, -Math.PI * 0.625),
    G(tube([[-0.8, 0.13, 0.55], [-0.35, 0.18, 0.6], [0.05, 0.16, 0.66]], 0.03), M.steel),
  ),
  'Digital exam': () => monitor(T.xray()),
  'Gentle cleaning': () => grp(at(tooth(M.bright), 0, 1.05, 0, 0, 0.5, 0, 1.15),
    G(cyl(0.065, 0.065, 1.6, 24), mapMat(T.knurl(), { metalness: 1, roughness: 0.3, color: '#ffffff' }), 0.25, 0.07, 0.8, 0, 0, Math.PI / 2 - 0.05),
    G(tube([[1.04, 0.1, 0.8], [1.25, 0.14, 0.8], [1.35, 0.25, 0.8], [1.3, 0.33, 0.8]], 0.018), M.steel),
    G(tube([[-0.54, 0.06, 0.8], [-0.75, 0.08, 0.8], [-0.85, 0.16, 0.8]], 0.018), M.steel)),
  'Your plan': () => { const g = grp(G(box(1.5, 0.06, 2.0, 0.03), mapMat(T.wood(), { roughness: 0.55, clearcoat: 0.6 }), 0, 0.03, 0), G(new THREE.PlaneGeometry(1.34, 1.74), mapMat(T.paper(), { roughness: 0.9 }), 0, 0.064, 0.06, -Math.PI / 2), G(box(0.6, 0.1, 0.22, 0.04), M.steel, 0, 0.11, -0.86)); g.add(at(grp(G(cyl(0.05, 0.05, 1.2, 24), M.coralGloss), G(new THREE.ConeGeometry(0.05, 0.14, 24), M.steel, 0, -0.67), G(cyl(0.055, 0.055, 0.25, 24), M.navy, 0, 0.5)), 0.35, 0.13, 0.25, Math.PI / 2, 0, 0.9)); return { obj: g, view: { el: 1.25, az: 0.2 } }; },
  'Talk it through': () => grp(G(extrude(bubbleShape(1.7, 1.05, 0.3), 0.22, 0.06), M.white, -0.35, 1.0, 0), at(grp(G(extrude(heartShape(), 0.14, 0.05), M.coralGloss)), -0.35, 1.06, 0.2, 0, 0, 0, 0.55), G(extrude(bubbleShape(1.3, 0.85, 0.26, true), 0.22, 0.06), M.coral, 0.85, 0.78, -0.55)),
  'Scan and photos': () => grp(G(box(1.7, 1.05, 0.62, 0.12), M.navy, 0, 0.53, 0), G(box(0.7, 0.22, 0.5, 0.06), M.navy, -0.05, 1.12, 0), G(box(0.3, 0.12, 0.3, 0.04), M.white, -0.55, 1.1, 0),
    G(cyl(0.42, 0.44, 0.24), M.rubber, 0.05, 0.53, 0.38, Math.PI / 2), G(cyl(0.34, 0.36, 0.2), M.steel, 0.05, 0.53, 0.52, Math.PI / 2), G(new THREE.SphereGeometry(0.29, 48, 24, 0, TAU, 0, Math.PI / 3.2), phys({ color: '#0d1a2b', roughness: 0.02, clearcoat: 1, metalness: 0.2 }), 0.05, 0.53, 0.42, Math.PI / 2),
    G(cyl(0.1, 0.1, 0.08), M.coral, 0.58, 1.09, 0.12), G(box(0.22, 0.05, 0.4, 0.02), M.rubber, 0.62, 0.95, 0.12)),
  'Digital preview': () => monitor(T.smile()),
  'Treatment': () => { const a = arch(6, 1.0); const tray = grp(); a.userData.teeth.forEach((t) => { const s = G(crownGeo(), M.clear); s.position.copy(t.position); s.rotation.copy(t.rotation); s.scale.copy(t.scale).multiplyScalar(1.1); s.position.y = 0.42; tray.add(s); }); return { obj: grp(a, tray, G(extrude(starShape(4, 0.22, 0.07), 0.04, 0.02), M.butter, 1.4, 1.2, 0.2)), view: { el: 0.75 } }; },
  'Shade check': () => { const cols = ['#c8a66b', '#d6b47a', '#e1c491', '#ead3a8', '#f2e3c4', '#faf3e3']; const g = grp(G(box(2.3, 0.14, 0.3, 0.05), M.navy, 0, 0.07, 0)); cols.forEach((c, i) => { const a = (i - 2.5) * 0.17; const tab = grp(G(cyl(0.03, 0.03, 0.6, 12), M.steel, 0, 0.3), at(grp(G(crownGeo(), phys({ color: c, roughness: 0.25, clearcoat: 0.8 }))), 0, 0.6, 0, Math.PI, 0, 0, 1)); tab.children[1].scale.set(0.55, 0.75, 0.3); tab.position.set(Math.sin(a) * 0.4 + (i - 2.5) * 0.3, 0.14, 0); tab.rotation.z = -a; g.add(tab); }); return { obj: g, view: { el: 0.35 } }; },
  'Protect': () => grp(at(tooth(), -0.35, 1.05, 0, 0, 0.4, 0, 1.1), G(extrude(shieldShape(), 0.16, 0.06), M.coralGloss, 0.75, 0.7, 0.45, 0, -0.35)),
  'Whiten': () => grp(at(tooth(M.bright), -0.2, 1.05, 0, 0, 0.3, 0, 1.15), at(syringe(), 0.4, 0.14, 0.8, 0, 0.3, Math.PI / 2, 0.9), ...[[0.75, 1.9, 0.2, 0.22], [1.05, 1.45, 0.1, 0.13], [-1.0, 1.75, 0, 0.16]].map(([x, y, z, s]) => G(extrude(starShape(4, s, s * 0.3), 0.03, 0.015), new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#ffe08a', emissiveIntensity: 0.8 }), x, y, z))),
  'Keep it': () => grp(at(calendar(T.cal('keep', 'DECEMBER', null, [4, 18])), -0.3, 0, -0.2, 0, 0.25), at(syringe(), 0.55, 0.14, 0.85, 0, 0.6, Math.PI / 2, 0.85)),
  'Design': () => { const g = grp(); const tab = grp(G(box(2.0, 1.4, 0.07, 0.07), M.dark), G(new THREE.PlaneGeometry(1.88, 1.28), screenMat(T.smile()), 0, 0, 0.037)); g.add(at(tab, 0, 0.72, 0, -0.35)); g.add(G(box(0.12, 0.9, 0.5, 0.03), M.steel, 0, 0.42, -0.42, -0.5)); g.add(G(box(1.2, 0.04, 0.6, 0.02), M.steel, 0, 0.02, -0.25)); g.add(at(grp(G(cyl(0.035, 0.035, 1.1, 24), M.white), G(new THREE.ConeGeometry(0.035, 0.12, 24), M.navy, 0, -0.61)), 0.75, 0.06, 0.55, Math.PI / 2, 0, 1.0)); return g; },
  'Trial smile': () => { const head = grp(G(lathe([[0.62, -0.06], [0.72, -0.04], [0.76, 0], [0.72, 0.05], [0.62, 0.06]]), M.coralGloss), G(cyl(0.63, 0.63, 0.03, 64), new THREE.MeshStandardMaterial({ color: '#eef3f8', metalness: 1, roughness: 0.06 }), 0, 0.01, 0), G(cyl(0.62, 0.62, 0.03, 64), M.coral, 0, -0.03, 0)); return grp(at(head, 0, 1.25, 0, Math.PI / 2 - 0.3), G(cyl(0.07, 0.09, 0.55, 24), M.coralGloss, 0, 0.27, 0.02), G(cyl(0.22, 0.26, 0.05, 32), M.coralGloss, 0, 0.025, 0.02)); },
  'Prep and temps': () => { const stump = tooth(); stump.children[0].scale.set(0.82, 0.72, 0.82); const shell = G(crownGeo(), phys({ color: '#fff9ee', roughness: 0.22, clearcoat: 0.9, transparent: true, opacity: 0.88 })); return grp(at(stump, 0, 1.05, 0, 0, 0.4), at(grp(shell), 0, 1.85, 0, 0, 0.4, 0, 1.03)); },
  'Bond': () => { const v = new THREE.LatheGeometry(V2(CROWN.slice(0, 7)), 48, -Math.PI * 0.42, Math.PI * 0.84); v.scale(1.07, 1.03, 0.92); return grp(at(tooth(), -0.3, 1.05, 0, 0, 0.3, 0, 1.1), at(grp(G(v, phys({ color: '#fefdfb', roughness: 0.12, clearcoat: 1, side: THREE.DoubleSide }))), -0.3 + 0.2, 1.05, 0.35, 0, 0.3, 0, 1.1), at(grp(G(new THREE.CapsuleGeometry(0.13, 1.1, 8, 24), M.white), G(cyl(0.05, 0.05, 0.4, 24), M.steel, 0, 0.75, 0.0), G(cyl(0.07, 0.07, 0.03, 24), M.blue, 0, 0.96), G(cyl(0.09, 0.09, 0.16, 24), M.coral, 0, -0.2)), 0.95, 0.2, 0.55, Math.PI / 2, 0, 0.5, 1.5)); },
  '3D scan': () => { const a = arch(6, 1.0); a.scale.setScalar(0.85); const wand = grp(G(new THREE.CapsuleGeometry(0.17, 1.3, 8, 32), M.white), G(box(0.3, 0.42, 0.22, 0.08), M.white, 0, 0.95, 0.05), G(new THREE.PlaneGeometry(0.16, 0.24), M.blue, 0, 1.0, 0.162), G(cyl(0.12, 0.12, 0.08), M.coral, 0, -0.3)); return { obj: grp(a, at(wand, 0.15, 0.2, 0.95, 0, -0.45, Math.PI / 2)), view: { el: 0.75 } }; },
  'Preview': () => { const crook = (i) => [{ ry: 0.35, z: 0.12 }, { ry: -0.25, z: -0.1 }, { ry: 0, z: 0.0 }, { ry: 0.3, z: 0.14 }, { ry: -0.2, z: 0 }, { ry: 0.2, z: -0.08 }][i]; const a = arch(6, 1.0); const ghost = grp(); a.userData.teeth.forEach((t, i) => { const c = crook(i); const s = G(crownGeo(), M.clear); s.position.copy(t.position); s.rotation.copy(t.rotation); s.scale.copy(t.scale); ghost.add(s); t.rotation.y += c.ry; t.position.z += c.z; }); return { obj: grp(a, ghost), view: { el: 0.85 } }; },
  'Trays': () => { const one = () => { const g = grp(); arch(7, 1.05).userData.teeth.forEach((t) => { const s = G(crownGeo(), M.clear); s.position.copy(t.position); s.rotation.copy(t.rotation); s.scale.copy(t.scale).multiplyScalar(1.08); g.add(s); }); return g; }; return { obj: grp(at(one(), 0, 0, 0), at(one(), 0.1, 0.25, -0.15, 0, 0.12), at(one(), 0.22, 0.5, -0.3, 0, 0.24), G(box(0.9, 0.05, 0.5, 0.02), M.sky, 0.9, 0.025, 0.9, 0, -0.4)), view: { el: 0.7 } }; },
  'Retain': () => { const plate = G(extrude(horseshoe(1.0, 0.55), 0.08, 0.03), M.acrylic, 0, 0.08, 0, -Math.PI / 2); const wire = []; for (let i = 0; i <= 12; i++) { const a = 0.3 + (i / 12) * (Math.PI - 0.6); wire.push([Math.cos(a) * 1.05, 0.13, -Math.sin(a) * 1.05]); } return { obj: grp(plate, G(tube(wire, 0.028), M.steel), G(extrude(moonShape(), 0.2, 0.06), M.butter, 1.35, 0.75, -0.6, 0, -0.4)), view: { el: 0.7 } }; },
  '3D plan': () => { const g = grp(G(box(2.1, 1.1, 1.1, 0.18), M.bone, 0, 0.55, 0), at(implant(0.95), 0, 0.15, 0), G(new THREE.TorusGeometry(0.42, 0.025, 12, 64), new THREE.MeshStandardMaterial({ color: '#ff6b4a', emissive: '#ff6b4a', emissiveIntensity: 0.4 }), 0, 1.14, 0, Math.PI / 2)); g.add(at(grp(G(crownGeo(), M.enamel)), 0, 1.3, 0, 0, 0.4, 0, 0.9)); [[0, 1.14, 0, 1.4, 0.02, 0.02], [0, 1.14, 0, 0.02, 0.02, 1.4]].forEach(([x, y, z, w, h, d]) => g.add(G(new THREE.BoxGeometry(w, h, d), M.coral, x, y, z))); return g; },
  'Place the post': () => grp(at(implant(1.6), 0, 0.42, 0, 0, 0, 0.12), G(cyl(0.9, 1.0, 0.4, 64), M.gum, 0, 0.2, 0), G(cyl(0.34, 0.34, 0.02), phys({ color: '#b5605a', roughness: 0.6 }), 0.05, 0.41, 0)),
  'Heal': () => grp(at(calendar(T.cal('heal', 'HEALING', ['3-4', 'months'])), -0.25, 0, -0.2, 0, 0.25), G(extrude(leafShape(), 0.05, 0.04), M.leaf, 0.85, 0.08, 0.7, -Math.PI / 2, 0, 0.7)),
  'Crown': () => grp(at(implant(1.0), 0, 0, 0), G(cyl(0.16, 0.24, 0.45, 32), M.ti, 0, 1.25, 0), at(grp(G(crownGeo(), M.enamel)), 0, 1.75, 0, 0, 0.4, 0, 1.15)),
  'Ride the chair': () => { const g = grp(G(cyl(0.5, 0.6, 0.12), M.steel, 0, 0.06, 0), G(cyl(0.12, 0.12, 0.55), M.steel, 0, 0.38, 0), G(box(1.2, 0.2, 0.7, 0.09), M.coral, 0, 0.75, 0), G(box(0.95, 0.18, 0.66, 0.09), M.coral, -0.9, 1.17, 0, 0, 0, -0.9), G(box(0.36, 0.16, 0.42, 0.07), M.coral, -1.31, 1.7, 0, 0, 0, -0.9), G(box(0.7, 0.16, 0.6, 0.07), M.coral, 0.9, 0.55, 0, 0, 0, -0.5), G(tube([[-0.3, 0.3, -0.5], [-0.3, 2.2, -0.5], [0.3, 2.4, -0.25], [0.6, 2.15, 0]], 0.045), M.white), G(box(0.45, 0.14, 0.3, 0.06), M.white, 0.6, 2.06, 0.02, 0.3, 0, -0.3)); g.add(G(new THREE.PlaneGeometry(0.34, 0.2), M.blue, 0.6, 1.98, 0.02, Math.PI / 2 + 0.3, 0, -0.3)); g.add(at(grp(G(cyl(0.11, 0.11, 0.03), phys({ color: '#1c2738', roughness: 0.05, clearcoat: 1 }), -0.13, 0, 0), G(cyl(0.11, 0.11, 0.03), phys({ color: '#1c2738', roughness: 0.05, clearcoat: 1 }), 0.13, 0, 0), G(new THREE.TorusGeometry(0.12, 0.02, 8, 32), M.butter, -0.13, 0, 0, Math.PI / 2), G(new THREE.TorusGeometry(0.12, 0.02, 8, 32), M.butter, 0.13, 0, 0, Math.PI / 2)), 0.1, 0.9, 0.1, 0, 0.4)); return g; },
  'Tickle brush': () => ({ obj: grp(at(toothbrush(), 0, 0, 0, 0, 0.2), G(tube([[0.98, 0.44, 0], [1.08, 0.47, 0.02], [1.18, 0.45, -0.02], [1.28, 0.47, 0.01]], 0.05), phys({ color: '#ff9fb0', roughness: 0.25, clearcoat: 1 })), at(grp(G(new THREE.SphereGeometry(0.22, 32, 16), phys({ color: '#e8333f', roughness: 0.3, clearcoat: 1 }), 0, 0.2, 0), G(new THREE.ConeGeometry(0.12, 0.1, 6), M.leaf, 0, 0.42, 0)), -0.6, 0, 0.6, 0, 0, 0, 0.9)), view: { el: 1.1, az: 0.25 } }),
  'Show and tell': () => { return monitor(T.kidTv(), 2.4, 1.35); },
  'Prize wall': () => grp(G(box(0.95, 0.7, 0.95, 0.06), M.butter, 0.45, 0.35, 0), G(box(1.05, 0.18, 1.05, 0.06), phys({ color: '#ffc94a', roughness: 0.45, clearcoat: 0.4 }), 0.45, 0.78, 0), G(new THREE.BoxGeometry(0.16, 0.9, 1.07), M.coral, 0.45, 0.43, 0), G(new THREE.BoxGeometry(1.07, 0.9, 0.16), M.coral, 0.45, 0.43, 0), G(new THREE.TorusGeometry(0.16, 0.05, 12, 32), M.coralGloss, 0.3, 1.0, 0, 0, 0.6, 0.5), G(new THREE.TorusGeometry(0.16, 0.05, 12, 32), M.coralGloss, 0.6, 1.0, 0, 0, -0.6, -0.5), G(extrude(starShape(5, 0.55, 0.24), 0.16, 0.05), M.coralGloss, -0.75, 0.62, 0.15, 0, 0.35, 0.1), G(cyl(0.3, 0.3, 0.02), new THREE.MeshStandardMaterial({ map: T.sticker(), roughness: 0.4 }), -0.1, 0.01, 0.85)),
  // tips
  'tip-timer': () => ({ view: { az: 0.18, el: 0.35 }, obj: grp(G(cyl(0.78, 0.78, 0.3, 64), M.coralGloss, 0, 0.82, 0, Math.PI / 2), G(new THREE.TorusGeometry(0.74, 0.05, 16, 64), M.steel, 0, 0.82, 0.15), G(new THREE.CircleGeometry(0.7, 64), new THREE.MeshStandardMaterial({ map: T.dial(), roughness: 0.5 }), 0, 0.82, 0.152), G(new THREE.CircleGeometry(0.72, 64), M.glass, 0, 0.82, 0.19), G(cyl(0.11, 0.11, 0.18), M.steel, 0, 1.68, 0), G(new THREE.TorusGeometry(0.14, 0.035, 12, 32), M.steel, 0, 1.86, 0), G(cyl(0.07, 0.07, 0.14), M.steel, 0.58, 1.42, 0, 0, 0, -0.75)) }),
  'tip-floss': () => grp(G(box(0.8, 0.95, 0.4, 0.12), M.mint, -0.4, 0.475, 0), G(box(0.82, 0.25, 0.42, 0.1), M.white, -0.4, 1.0, 0), G(tube([[-0.25, 1.1, 0.1], [0.1, 1.15, 0.3], [0.5, 0.6, 0.45], [0.7, 0.02, 0.5]], 0.008), M.white), G(extrude(moonShape(), 0.22, 0.07), M.butter, 0.75, 0.62, -0.3, 0, -0.3)),
  'tip-cal': () => grp(at(calendar(T.cal('tips', 'EVERY 3 MONTHS', null, [1])), 0, 0, -0.35, 0, 0.2, 0, 0.9), at(toothbrush(M.navy, M.white), 0.05, 0, 0.75, 0, -0.25, 0, 0.62)),
  'tip-juice': () => grp(G(lathe([[0, 0], [0.42, 0], [0.47, 0.05], [0.52, 1.5], [0.49, 1.5], [0.44, 0.08], [0, 0.08]]), M.glass), G(lathe([[0, 0.08], [0.43, 0.08], [0.49, 1.15], [0, 1.15]]), M.juice), G(cyl(0.5, 0.5, 0.08, 48), [new THREE.MeshStandardMaterial({ color: '#ff9a2e', roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: T.citrus(), roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: T.citrus() })], 0.95, 0.04, 0.4)),
};
// The aligner hero: an upper arch whose teeth straighten with progress p.
function alignerHero() {
  const rnd = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const a = arch(12, 1.25, (i) => ({ x: rnd(i, 1) * 0.06, z: rnd(i, 2) * 0.16, ry: rnd(i, 3) * 0.45, rz: rnd(i, 4) * 0.12 }));
  const gp = []; for (let i = 0; i <= 24; i++) { const phi = (i / 24 * 2 - 1) * 1.32; gp.push([Math.sin(phi) * 1.6, 0, Math.cos(phi) * 1.05 - 1.05]); }
  const gum = G(tube(gp, 0.34, 96), M.gum); gum.scale.set(1, 0.55, 1); gum.position.y = 0.02;
  const shells = []; a.userData.teeth.forEach((t) => { const s = G(crownGeo(), M.clear.clone()); s.material.opacity = 0; shells.push(s); a.add(s); });
  const g = grp(a, gum);
  g.userData.update = (p) => {
    const k = 1 - easeOut(clamp(p * 1.15));
    a.userData.teeth.forEach((t, i) => { const b = t.userData.base, o = t.userData.off; t.position.set(b.x + o.x * k, 0, b.z + o.z * k); t.rotation.set(0, b.ry + o.ry * k, o.rz * k); const s = shells[i]; s.position.copy(t.position); s.rotation.copy(t.rotation); s.scale.copy(t.scale).multiplyScalar(1.07); s.material.opacity = 0.42 * clamp((p - 0.04) / 0.12) * (1 - clamp((p - 0.9) / 0.1) * 0.6); });
  };
  return { obj: g, view: { el: 0.95, az: 0, fit: 0.92 }, spin: false };
}
MODELS['aligner-hero'] = alignerHero;

/* ---------------- group renderer ---------------- */
function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap;
  r.setScissorTest(true); r.setClearColor(0x000000, 0);
  return r;
}
function buildSlot(name, env, dark) {
  const made = MODELS[name]?.(); if (!made) return null;
  const { obj, view = {}, spin = true } = made.isObject3D ? { obj: made } : made;
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = dark ? 0.75 : 0.5;
  // normalize: largest side = 2, sitting on y = 0
  obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj), size = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const s = 2 / Math.max(size.x, size.y, size.z);
  const holder = new THREE.Group(); obj.position.sub(new THREE.Vector3(c.x, b.min.y, c.z)); holder.add(obj); holder.scale.setScalar(s);
  const pivot = new THREE.Group(); pivot.add(holder); scene.add(pivot);
  const h = size.y * s;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: dark ? 0.6 : 0.34 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const key = new THREE.DirectionalLight(0xfff1e2, dark ? 2.6 : 1.7); key.position.set(-2.6, 5.2, 3.2); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 10; key.shadow.blurSamples = 18; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.5, far: 14 }); key.shadow.camera.updateProjectionMatrix();
  scene.add(key);
  scene.add(new THREE.HemisphereLight(0xe6eeff, dark ? 0x1a2440 : 0x8f8676, dark ? 0.55 : 0.35));
  const rim = new THREE.DirectionalLight(dark ? 0xa8c8ff : 0xdfe9ff, dark ? 1.6 : 0.8); rim.position.set(3, 2.5, -3.5); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  const el = view.el ?? 0.5, az = view.az ?? 0.42;
  const target = new THREE.Vector3(0, h * 0.46, 0);
  const R = Math.hypot(size.x, size.y, size.z) * s / 2 * (view.fit ?? 1);
  const dir = new THREE.Vector3(Math.sin(az), el, Math.cos(az)).normalize();
  return { name, scene, cam, pivot, target, R, dir, obj, spin, born: -1, upd: obj.userData.update };
}

function initGroup(root) {
  const canvas = document.createElement('canvas'); canvas.className = 'g3d'; canvas.setAttribute('aria-hidden', 'true'); root.prepend(canvas);
  let renderer; try { renderer = makeRenderer(canvas); } catch (e) { canvas.remove(); return; }
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const dark = root.dataset['3dTone'] === 'dark';
  const slots = [...root.querySelectorAll('[data-3d]')].map((el) => { const s = buildSlot(el.dataset['3d'], env, dark); if (s) s.el = el; return s; }).filter(Boolean);
  if (!slots.length) return;
  root.classList.add('r3d');
  let visible = false, dirty = true, W = 0, H = 0, raf = 0;
  const size = () => { const r = root.getBoundingClientRect(); W = r.width; H = r.height; renderer.setSize(W, H, false); canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; dirty = true; };
  size(); new ResizeObserver(size).observe(root);
  const state = { p: window.__slWeeks ?? (still ? 1 : 0) };
  addEventListener('sl:weeks', (e) => { state.p = e.detail; dirty = true; });
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  let px = 0, py = 0; root.addEventListener('pointermove', (e) => { const r = root.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5; dirty = true; });
  root.addEventListener('pointerleave', () => { px = py = 0; dirty = true; });
  const frame = (now) => {
    raf = visible ? requestAnimationFrame(frame) : 0;
    let anim = false;
    const rr = root.getBoundingClientRect();
    const live = slots.filter((s) => { const r = (s.r = s.el.getBoundingClientRect()); return !(r.bottom < 0 || r.top > innerHeight || r.width < 2); });
    live.forEach((s) => { if (s.born < 0) s.born = now; s.k = still ? 1 : easeOut(clamp((now - s.born) / 900)); if (s.k < 1) anim = true; });
    if (!dirty && !anim) return;
    for (const s of live) {
      const r = s.r, k = s.k;
      const mid = (r.top + r.height / 2) / innerHeight - 0.5;
      s.pivot.rotation.y = still || !s.spin ? 0 : -mid * 0.7 + px * 0.5 + (1 - k) * -0.6;
      s.pivot.scale.setScalar(0.82 + 0.18 * k);
      if (s.upd) s.upd(state.p);
      const aspect = r.width / r.height, fov = THREE.MathUtils.degToRad(s.cam.fov);
      const fitV = s.R / Math.sin(fov / 2), fitH = s.R / Math.sin(Math.atan(Math.tan(fov / 2) * aspect));
      s.cam.aspect = aspect; s.cam.position.copy(s.target).addScaledVector(s.dir, Math.max(fitV, fitH) * 1.04); s.cam.lookAt(s.target); s.cam.updateProjectionMatrix();
      const x = r.left - rr.left, y = H - (r.bottom - rr.top);
      renderer.setViewport(x, y, r.width, r.height); renderer.setScissor(x, y, r.width, r.height);
      renderer.render(s.scene, s.cam);
    }
    dirty = anim;
  };
  // clear areas outside slots once per frame is not needed: scissor keeps them transparent
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !raf) { dirty = true; raf = requestAnimationFrame(frame); } }, { rootMargin: '120px' }).observe(root);
  window.dispatchEvent(new CustomEvent('sl:3d-ready', { detail: root }));
}

document.querySelectorAll('[data-3d-group]').forEach(initGroup);
