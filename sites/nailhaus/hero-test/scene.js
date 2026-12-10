/* "From bare to glass": the whole hero scene is built here in three.js, no photos or video.
   Five nail tips on a travertine slab beside a cherry polish bottle, lit by a warm evening window.
   Everything is a pure function of the story progress v (0..1), so scrolling up plays it backwards. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../assets/vendor/RoundedBoxGeometry.js';

const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const C = (h) => new THREE.Color(h);

/* ---------- canvas textures ---------- */
function canvasTex(w, h, paint, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function travertine() {
  const r = rand(7);
  const map = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#ddd0bf'; g.fillRect(0, 0, w, h);
    // horizontal bedding bands
    for (let i = 0; i < 70; i++) {
      const y = r() * h, th = 2 + r() * 18;
      g.fillStyle = `rgba(${r() < 0.5 ? '240,230,216' : '190,170,146'},${0.1 + r() * 0.18})`;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 4 + (r() - 0.5) * 3);
      g.lineTo(w, y + th); g.lineTo(0, y + th); g.fill();
    }
    // pores, stretched along the bedding
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, rw = 0.8 + r() * 5, rh = 0.5 + r() * 1.2;
      g.fillStyle = `rgba(140,118,94,${0.18 + r() * 0.3})`;
      g.beginPath(); g.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2); g.fill();
    }
  });
  const bump = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    const r2 = rand(7);
    for (let i = 0; i < 70; i++) { r2(); r2(); r2(); }
    for (let i = 0; i < 900; i++) {
      const x = r2() * w, y = r2() * h, rw = 0.8 + r2() * 5, rh = 0.5 + r2() * 1.2; r2();
      g.fillStyle = '#2a2a2a'; g.beginPath(); g.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2); g.fill();
    }
  }, false);
  return { map, bump };
}

function plaster() {
  const r = rand(21);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#4a3326'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '90,64,48' : '40,27,20'},${0.08 + r() * 0.12})`;
      const s = 4 + r() * 26; g.fillRect(r() * w, r() * h, s, s * 0.6);
    }
  });
}

function sprite() {
  return canvasTex(64, 64, (g) => {
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,236,205,1)'); grd.addColorStop(0.4, 'rgba(255,220,180,0.45)'); grd.addColorStop(1, 'rgba(255,210,160,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  });
}

// Window gobo for the key light: four panes with mullions, slightly soft.
function windowGobo() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.filter = 'blur(5px)';
    g.fillStyle = '#fff';
    const m = 26, gap = 9, pw = (w - m * 2 - gap) / 2, ph = (h - m * 2 - gap) / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g.fillRect(m + i * (pw + gap), m + j * (ph + gap), pw, ph);
  });
}

function labelTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(244,236,226,0.94)';
    g.font = 'italic 600 112px "Bodoni Moda", Didot, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Nailhaus', w / 2, h * 0.46);
    g.font = '500 30px "Inter Tight", Arial, sans-serif';
    g.fillStyle = 'rgba(244,236,226,0.75)';
    g.fillText('No. 07  CHERRY', w / 2, h * 0.64);
  });
}

function cardTex() {
  return canvasTex(1024, 640, (g, w, h) => {
    g.fillStyle = '#f2ebe0'; g.fillRect(0, 0, w, h);
    const r = rand(3);
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(120,100,80,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.strokeStyle = 'rgba(126,21,38,0.55)'; g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
    g.fillStyle = '#2a1a18'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.font = 'italic 600 112px "Bodoni Moda", Didot, serif';
    g.fillText('Gel Manicure', 86, 250);
    g.font = '500 52px "Inter Tight", Arial, sans-serif'; g.fillStyle = '#5d4a44';
    g.fillText('60 minutes, LED cured', 90, 350);
    g.font = 'italic 600 150px "Bodoni Moda", Didot, serif'; g.fillStyle = '#7e1526';
    g.fillText('$52', 86, 540);
    g.font = '500 40px "Inter Tight", Arial, sans-serif'; g.fillStyle = '#5d4a44'; g.textAlign = 'right';
    g.fillText('South Congress', w - 90, 540);
  });
}

/* ---------- nail tip geometry ---------- */
const NAIL = { L: 2.5, W: 0.66, arch: 0.15, t: 0.045 };
// Surface point of a nail at (u in -1..1 across, v in 0..1 cuticle->tip), in nail local space.
function nailPoint(u, v, top = true) {
  const { L, W, arch, t } = NAIL;
  let hw;
  if (v < 0.55) hw = W * (0.9 + 0.1 * Math.sqrt(v / 0.55));
  else { const x = (v - 0.55) / 0.45; hw = W * Math.pow(Math.max(0, 1 - x * x), 0.62); }
  const z0 = -0.22 * (1 - u * u);               // rounded cuticle edge
  const z = z0 * (1 - v) + v * L - L * 0.45;
  const lift = 0.07 * Math.sin(Math.PI * Math.min(v, 1));
  const y = arch * Math.pow(hw / W, 0.7) * (1 - u * u) + lift + (top ? t : 0);
  return new THREE.Vector3(u * hw, y, z);
}
function nailGeometry(top) {
  const NU = 28, NV = 48, pos = [], paint = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const u = (i / NU) * 2 - 1, v = j / NV;
    const p = nailPoint(u, v, top);
    pos.push(p.x, p.y, p.z); paint.push(i / NU, v);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
    if (top) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aPaint', new THREE.Float32BufferAttribute(paint, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function nailRim() {
  // thin wall joining the top and bottom shells around the outline
  const N = 120, pos = [], idx = [];
  const outline = [];
  for (let k = 0; k <= N; k++) {
    const s = k / N; let u, v;
    if (s < 0.5) { const a = s / 0.5; u = 1; v = a; } else { const a = (s - 0.5) / 0.5; u = -1; v = 1 - a; }
    outline.push([u, v]);
  }
  outline.push([1, 0]);
  outline.forEach(([u, v]) => { const a = nailPoint(u, v, true), b = nailPoint(u, v, false); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); });
  for (let k = 0; k < outline.length - 1; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  // cuticle edge across u
  const base = pos.length / 3;
  for (let i = 0; i <= 20; i++) { const u = (i / 20) * 2 - 1; const a = nailPoint(u, 0, true), b = nailPoint(u, 0, false); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  for (let i = 0; i < 20; i++) { const a = base + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// Physical material with a painted-on polish: base coat, cherry colour, cure and a gold smile line,
// all driven by uniforms and swept from cuticle to tip.
function polishMaterial() {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.6, clearcoat: 0, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: C('#f3d6c6'), sheenRoughness: 0.6 });
  const u = {
    uBase: { value: 0 }, uFill: { value: 0 }, uDeep: { value: 0 }, uGlass: { value: 0 }, uLine: { value: 0 },
    uNude: { value: C('#d7b4a2') }, uWet: { value: C('#9a1c30') }, uCherry: { value: C('#6e0f20') }, uGold: { value: C('#d9b46a') },
  };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aPaint;\nvarying vec2 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = aPaint;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec2 vP;
uniform float uBase, uFill, uDeep, uGlass, uLine;
uniform vec3 uNude, uWet, uCherry, uGold;
float coat(float f) {
  float edge = f * 1.12 - 0.06 + 0.018 * sin(vP.x * 19.0 + f * 7.0);
  float m = 1.0 - smoothstep(edge - 0.035, edge, vP.y);
  float side = smoothstep(0.0, 0.07, 1.0 - abs(vP.x * 2.0 - 1.0));
  return m * smoothstep(0.012, 0.05, vP.y) * side * step(0.001, f);
}
float gline() {
  float x = vP.x * 2.0 - 1.0;
  float y = 0.6 + 0.2 * x * x;
  float d = abs(vP.y - y);
  float on = 1.0 - smoothstep(0.014, 0.024, d);
  return on * (1.0 - smoothstep(uLine * 1.04 - 0.04, uLine * 1.04, vP.x)) * step(0.001, uLine) * smoothstep(0.03, 0.1, 1.0 - abs(x));
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float bm = coat(uBase); float cm = coat(uFill); float gm = gline();
vec3 cherry = mix(uWet, uCherry, uDeep);
diffuseColor.rgb = mix(uNude * (1.0 - 0.06 * bm), cherry, cm);
diffuseColor.rgb = mix(diffuseColor.rgb, uGold, gm);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = mix(0.62, 0.3, bm);
roughnessFactor = mix(roughnessFactor, 0.2, cm);
roughnessFactor = mix(roughnessFactor, 0.05, uGlass * max(bm, cm));
roughnessFactor = mix(roughnessFactor, 0.22, gm);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
metalnessFactor = mix(metalnessFactor, 1.0, gm);`);
  };
  return m;
}

/* ---------- scene ---------- */
export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const BG = C('#140d0a');
  scene.background = BG;
  scene.fog = new THREE.Fog(BG, 16, 34);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);

  // Environment: a dark warm room with one bright window and a soft strip, so clearcoats catch a real window.
  {
    const env = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: C('#1f140f'), side: THREE.BackSide }));
    env.add(room);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(7, 9), new THREE.MeshBasicMaterial({ color: C('#ffd4a0').multiplyScalar(7) }));
    win.position.set(-12, 7, 6); win.lookAt(0, 0, 0); env.add(win);
    const bar = (x) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 9.2), new THREE.MeshBasicMaterial({ color: C('#1f140f') })); return b; };
    const mul = bar(); mul.position.copy(win.position).multiplyScalar(0.99); mul.lookAt(0, 0, 0); env.add(mul);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.2), new THREE.MeshBasicMaterial({ color: C('#fff0dc').multiplyScalar(2.2) }));
    strip.position.set(4, 12, -8); strip.lookAt(0, 0, 0); env.add(strip);
    const warm = new THREE.Mesh(new THREE.PlaneGeometry(10, 3), new THREE.MeshBasicMaterial({ color: C('#c8743c').multiplyScalar(1.2) }));
    warm.position.set(10, 2, 8); warm.lookAt(0, 0, 0); env.add(warm);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.02).texture;
    scene.environmentIntensity = 0.85;
    pm.dispose();
  }

  // Lights
  const hemi = new THREE.HemisphereLight(C('#6b4a38'), C('#0c0806'), 0.55);
  scene.add(hemi);
  const key = new THREE.SpotLight(C('#ffc98e'), 900, 0, 0.42, 0.55, 2);
  key.position.set(-11, 10, 5); key.target.position.set(1, 0, -0.5);
  key.map = windowGobo();
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0002; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
  key.shadow.camera.near = 6; key.shadow.camera.far = 30;
  scene.add(key, key.target);
  const rim = new THREE.PointLight(C('#ff9a5a'), 40, 18, 2); rim.position.set(8, 5, -6); scene.add(rim);
  const front = new THREE.PointLight(C('#ffe2c4'), 12, 20, 2); front.position.set(2, 6, 9); scene.add(front);

  // Travertine slab, plaster wall and a dark floor
  const tv = travertine();
  tv.map.wrapS = tv.map.wrapT = tv.bump.wrapS = tv.bump.wrapT = THREE.RepeatWrapping;
  tv.map.repeat.set(1.6, 1.2); tv.bump.repeat.set(1.6, 1.2);
  const slabMat = new THREE.MeshStandardMaterial({ map: tv.map, bumpMap: tv.bump, bumpScale: 0.4, roughness: 0.7, color: C('#efe4d8') });
  const slab = new THREE.Mesh(new RoundedBoxGeometry(18, 0.9, 8, 4, 0.08), slabMat);
  slab.position.set(1, -0.45, -0.4); slab.receiveShadow = true; scene.add(slab);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ map: plaster(), roughness: 0.95, color: C('#a2836c') }));
  wall.material.map.wrapS = wall.material.map.wrapT = THREE.RepeatWrapping; wall.material.map.repeat.set(6, 3);
  wall.position.set(0, 8, -7.5); wall.receiveShadow = true; scene.add(wall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ color: C('#1b120e'), roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.9; floor.receiveShadow = true; scene.add(floor);

  /* Nail tips */
  const topG = nailGeometry(true), botG = nailGeometry(false), rimG = nailRim();
  const underMat = new THREE.MeshStandardMaterial({ color: C('#d9bcae'), roughness: 0.55, transparent: true, opacity: 0.92 });
  const nails = [];
  const X = [-3.4, -1.7, 0, 1.7, 3.4];
  X.forEach((x, i) => {
    const pivot = new THREE.Group();            // pivot sits at the cuticle so the fan-out swings from there
    pivot.position.set(x, 0.004, -1.35);
    const g = new THREE.Group(); g.position.z = NAIL.L * 0.45 - 0.05; pivot.add(g);
    const mat = polishMaterial();
    const top = new THREE.Mesh(topG, mat); top.castShadow = true; top.receiveShadow = true;
    const bot = new THREE.Mesh(botG, underMat); const rimM = new THREE.Mesh(rimG, underMat); rimM.castShadow = true;
    g.add(top, bot, rimM);
    pivot.rotation.y = [0.05, -0.03, 0.02, -0.04, 0.03][i];
    scene.add(pivot);
    nails.push({ pivot, g, mat, x, rest: pivot.rotation.y });
  });
  // World position of a point on nail i's painted surface
  const nailWorld = (i, u, v) => { const p = nailPoint(u, v, true); nails[i].g.updateWorldMatrix(true, false); return p.applyMatrix4(nails[i].g.matrixWorld); };

  /* Polish bottle */
  const BOT = new THREE.Vector3(6.6, 0, -2.1);
  const bottle = new THREE.Group(); bottle.position.copy(BOT); bottle.rotation.y = -0.38; scene.add(bottle);
  const glass = new THREE.MeshPhysicalMaterial({ color: C('#ffffff'), roughness: 0.04, transmission: 0, transparent: true, opacity: 0.22, clearcoat: 1, clearcoatRoughness: 0.02, ior: 1.5, envMapIntensity: 1.6, depthWrite: false });
  const lacquer = new THREE.MeshPhysicalMaterial({ color: C('#6a0e1d'), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.3, sheenColor: C('#ff6a7a') });
  const BW = 2.3, BH = 2.9, BD = 1.5;
  const liquid = new THREE.Mesh(new RoundedBoxGeometry(BW - 0.22, BH - 0.5, BD - 0.22, 5, 0.3), lacquer);
  liquid.position.y = (BH - 0.5) / 2 + 0.3; liquid.castShadow = true; bottle.add(liquid);
  const shell = new THREE.Mesh(new RoundedBoxGeometry(BW, BH, BD, 6, 0.34), glass);
  shell.position.y = BH / 2; shell.renderOrder = 2; bottle.add(shell);
  const baseGlass = new THREE.Mesh(new RoundedBoxGeometry(BW - 0.1, 0.32, BD - 0.1, 4, 0.12), new THREE.MeshPhysicalMaterial({ color: C('#e9d6d0'), roughness: 0.08, transparent: true, opacity: 0.55, clearcoat: 1 }));
  baseGlass.position.y = 0.17; bottle.add(baseGlass);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.34, 32), glass); neck.position.y = BH + 0.15; bottle.add(neck);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: labelTex(), transparent: true, toneMapped: false, opacity: 0.92 }));
  label.position.set(0, BH * 0.5, BD / 2 + 0.006); bottle.add(label);
  const neckTop = new THREE.Vector3(0, BH + 0.3, 0);

  // Cap + brush: one group whose origin is the bottom of the cap
  const cap = new THREE.Group(); bottle.add(cap);
  const capMat = new THREE.MeshPhysicalMaterial({ color: C('#151214'), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  const capBody = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 2.6, 48), capMat); capBody.position.y = 1.3; capBody.castShadow = true; cap.add(capBody);
  const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), capMat); capTop.position.y = 2.6; capTop.scale.y = 0.18; cap.add(capTop);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.9, 16), new THREE.MeshStandardMaterial({ color: C('#e9e1d8'), roughness: 0.4 }));
  stem.position.y = -0.95; cap.add(stem);
  const bristle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.035, 0.5, 20, 1), new THREE.MeshPhysicalMaterial({ color: C('#7a1222'), roughness: 0.15, clearcoat: 1 }));
  bristle.scale.z = 0.55; bristle.position.y = -2.1; cap.add(bristle);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), lacquer); drop.position.y = -2.4; drop.scale.y = 1.35; cap.add(drop);
  const TIP = new THREE.Vector3(0, -2.36, 0);   // brush tip in cap space

  /* LED lamp: a dark bar with a violet-white strip that sweeps over the tips */
  const lamp = new THREE.Group(); scene.add(lamp);
  const lampBody = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.55, 4.4, 4, 0.2), new THREE.MeshPhysicalMaterial({ color: C('#2b2727'), roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 }));
  lampBody.castShadow = true; lamp.add(lampBody);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 4), new THREE.MeshBasicMaterial({ color: C('#c9b8ff').multiplyScalar(2.6), toneMapped: false }));
  strip.rotation.x = Math.PI / 2; strip.position.y = -0.26; lamp.add(strip);
  const lampLight = new THREE.PointLight(C('#a98cff'), 0, 6, 2); lampLight.position.y = -0.6; lamp.add(lampLight);

  /* Dust floating in the window light */
  const DUST = 260, dpos = new Float32Array(DUST * 3), dseed = [];
  const dr = rand(11);
  for (let i = 0; i < DUST; i++) { dseed.push([dr() * 16 - 7, dr() * 6 + 0.3, dr() * 8 - 4, dr() * 6.28]); }
  const dustG = new THREE.BufferGeometry(); dustG.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dustM = new THREE.PointsMaterial({ size: 0.07, map: sprite(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.3, sizeAttenuation: true });
  const dust = new THREE.Points(dustG, dustM); scene.add(dust);

  /* Chrome flakes that settle on the ring-finger tip (index 3) */
  const FL = 46, fr = rand(5);
  const flakeM = new THREE.MeshStandardMaterial({ color: C('#f1ece6'), metalness: 0.85, roughness: 0.28, side: THREE.DoubleSide, envMapIntensity: 3, emissive: C('#4a423c') });
  const flakes = new THREE.InstancedMesh(new THREE.CircleGeometry(0.036, 6), flakeM, FL);
  const fdata = [];
  for (let i = 0; i < FL; i++) {
    const u = (fr() * 2 - 1) * 0.7, v = 0.66 + fr() * 0.26;
    fdata.push({ u, v, sx: (fr() - 0.5) * 2.2, sy: 2.6 + fr() * 2.4, sz: (fr() - 0.5) * 1.6, t0: fr() * 0.6, spin: fr() * 9, s: 0.6 + fr() * 0.9, rz: fr() * 6.28 });
  }
  flakes.frustumCulled = false; scene.add(flakes);
  const dummy = new THREE.Object3D();

  /* Price card */
  const card = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.8), new THREE.MeshStandardMaterial({ map: cardTex(), roughness: 0.85, transparent: true, opacity: 0 }));
  card.rotation.x = -Math.PI / 2; card.rotation.z = 0.16; card.receiveShadow = true; scene.add(card);

  /* ---------- camera path ---------- */
  // [at, position, look-at] for a landscape stage. Subject is framed right of the copy via a view offset.
  const KEYS = [
    [0.00, [3.0, 4.3, 8.4], [5.4, 1.4, -1.6]],
    [0.10, [2.0, 10.2, 16.2], [1.8, 0.3, -0.6]],
    [0.24, [-0.4, 9.0, 12.8], [0.3, 0.0, -0.3]],
    [0.38, [1.0, 8.8, 12.2], [0.4, 0.2, -0.3]],
    [0.54, [-1.0, 7.6, 12.2], [0.3, 0.3, -0.3]],
    [0.66, [0.6, 4.8, 7.2], [0.2, 0.2, 0.0]],
    [0.78, [2.4, 3.9, 5.6], [1.8, 0.2, 0.2]],
    [0.86, [2.6, 3.7, 5.2], [1.8, 0.2, 0.25]],
    [0.92, [2.6, 8.4, 14.6], [2.4, 0.6, -0.6]],
    [1.00, [3.1, 8.7, 15.1], [2.4, 0.6, -0.6]],
  ];
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  function cameraAt(v, out, look) {
    let k = 0; while (k < KEYS.length - 2 && v > KEYS[k + 1][0]) k++;
    const [a0, pa, la] = KEYS[k], [a1, pb, lb] = KEYS[k + 1];
    const t = ss(a0, a1, v);
    out.set(lerp(pa[0], pb[0], t), lerp(pa[1], pb[1], t), lerp(pa[2], pb[2], t));
    look.set(lerp(la[0], lb[0], t), lerp(la[1], lb[1], t), lerp(la[2], lb[2], t));
  }

  /* ---------- state ---------- */
  let W = 1, H = 1, portrait = false, pointerX = 0, pointerY = 0, px = 0, py = 0;
  const capQ = new THREE.Quaternion(), e = new THREE.Euler();
  const homeQ = new THREE.Quaternion();
  function capTransform(v, time) {
    // returns {pos (bottle space), quat, spin}
    const lift = 0.62 * ss(0.03, 0.1, v) - 0.62 * ss(0.9, 0.95, v);
    const spin = -4 * Math.PI * (ss(0.03, 0.1, v) - ss(0.9, 0.95, v));
    const out = ss(0.1, 0.15, v) - ss(0.86, 0.9, v);          // brush drawn out of the bottle
    const away = ss(0.15, 0.21, v) - ss(0.82, 0.86, v);         // carried up out of frame
    const pos = neckTop.clone(); pos.y += lift + 2.5 * out + 9 * away;
    pos.x -= 1.2 * away;
    e.set(0, spin, 0); capQ.setFromEuler(e);
    // Painting: blend from the away pose into a brush pose over the current nail
    const pw = ss(0.36, 0.385, v) - ss(0.515, 0.54, v);
    if (pw > 0.0001) {
      const span = (0.515 - 0.385) / 5;
      const k = clamp(Math.floor((v - 0.385) / span), 0, 4);
      const local = clamp((v - 0.385 - k * span) / span);
      const f = ss(0.18, 0.82, local);                          // stroke from cuticle to tip
      const hover = 1 - ss(0.0, 0.18, local) + ss(0.82, 1.0, local);
      const target = nailWorld(k, 0, lerp(0.08, 0.86, f));
      target.y += 0.02 + 0.35 * hover;
      e.set(-0.62, 0.0, -0.42); const pq = new THREE.Quaternion().setFromEuler(e);
      // world brush pose -> bottle space
      bottle.updateWorldMatrix(true, false);
      const inv = bottle.quaternion.clone().invert();
      const q = inv.clone().multiply(pq);
      const tipW = TIP.clone().applyQuaternion(pq);
      const worldPos = target.sub(tipW);
      const localPos = bottle.worldToLocal(worldPos.clone());
      pos.lerp(localPos, pw);
      capQ.slerp(q, pw);
    }
    return { pos, quat: capQ };
  }

  function update(v, time) {
    // Nails: coats
    nails.forEach((n, i) => {
      const u = n.mat.userData.u;
      u.uBase.value = ss(0.24 + i * 0.014, 0.3 + i * 0.014, v);
      const span = (0.515 - 0.385) / 5, s0 = 0.385 + i * span;
      u.uFill.value = ss(s0 + span * 0.18, s0 + span * 0.82, v);
      // the lamp passes over each nail in turn
      const lx = lerp(-6.5, 6.5, ss(0.545, 0.63, v));
      u.uDeep.value = clamp((lx - n.x + 0.6) / 1.2);
      u.uGlass.value = ss(0.64, 0.7, v);
      u.uLine.value = i === 3 ? ss(0.8, 0.87, v) : 0;
      n.mat.clearcoat = 0.25 * u.uBase.value + 0.75 * u.uGlass.value;
      n.mat.clearcoatRoughness = lerp(0.3, 0.03, u.uGlass.value);
      n.mat.sheen = 0.4 * (1 - u.uBase.value);
      // fan out at the end
      const fan = ss(0.89, 0.96, v);
      n.pivot.rotation.y = lerp(n.rest, (2 - i) * 0.13, fan);
      n.pivot.position.x = lerp(n.x, n.x * 0.86 + 0.7, fan);
      n.pivot.position.z = lerp(-1.35, -1.35 + Math.abs(i - 2) * 0.28, fan);
    });
    // Cap and brush
    const ct = capTransform(v, time);
    cap.position.copy(ct.pos); cap.quaternion.copy(ct.quat);
    const inPaint = ss(0.36, 0.385, v) - ss(0.515, 0.54, v);
    drop.scale.setScalar(inPaint > 0.5 && v < 0.41 ? 1 : 0.001); drop.scale.y *= 1.35;
    // Lamp
    const lv = ss(0.53, 0.55, v) - ss(0.63, 0.655, v);
    lamp.visible = lv > 0.001;
    lamp.position.set(lerp(-6.5, 6.5, ss(0.545, 0.63, v)), lerp(4, 1.05, lv), -0.1);
    lampLight.intensity = 26 * lv;
    // Glass beat: slide the window reflection along the tips
    scene.environmentRotation.y = lerp(0, 1.1, ss(0.66, 0.77, v)) - 0.5 * ss(0.88, 1, v);
    // Dust
    dustM.opacity = 0.18 + 0.55 * (ss(0.05, 0.1, v) - ss(0.2, 0.26, v));
    for (let i = 0; i < DUST; i++) {
      const [x, y, z, ph] = dseed[i];
      dpos[i * 3] = x + Math.sin(time * 0.13 + ph) * 0.6;
      dpos[i * 3 + 1] = y + ((time * 0.05 + ph) % 1) * 0.6;
      dpos[i * 3 + 2] = z + Math.cos(time * 0.11 + ph * 2) * 0.5;
    }
    dustG.attributes.position.needsUpdate = true;
    // Flakes
    const fp = (v - 0.78) / 0.08;
    flakes.visible = fp > 0;
    if (flakes.visible) fdata.forEach((f, i) => {
      const t = ss(f.t0 * 0.6, f.t0 * 0.6 + 0.4, fp);
      const end = nailWorld(3, f.u, f.v); end.y += 0.006;
      const start = tmpA.set(end.x + f.sx, end.y + f.sy, end.z + f.sz);
      // fall with a little sway, landing flat
      dummy.position.lerpVectors(start, end, t);
      dummy.position.x += Math.sin(t * 9 + f.spin) * 0.18 * (1 - t);
      dummy.rotation.set(lerp(f.spin, -Math.PI / 2, t), lerp(f.spin * 0.7, 0, t), f.rz);
      dummy.scale.setScalar(f.s * (t > 0 ? 1 : 0.0001));
      dummy.updateMatrix(); flakes.setMatrixAt(i, dummy.matrix);
    });
    flakes.instanceMatrix.needsUpdate = true;
    // Card
    const cv = ss(0.91, 0.97, v);
    card.material.opacity = cv;
    card.visible = cv > 0.001;
    card.position.set(4.9, 0.012, lerp(3.0, 2.0, cv));
    // Camera
    cameraAt(v, camPos, camLook);
    if (portrait) {
      // tall stage: step back along the view line so the row of tips still fits
      const k = clamp(1.0 / camera.aspect, 1, 1.5);
      camPos.sub(camLook).multiplyScalar(k).add(camLook);
    }
    px += (pointerX - px) * 0.05; py += (pointerY - py) * 0.05;
    camPos.x += px * 0.35; camPos.y += py * 0.2;
    camPos.y += Math.sin(time * 0.4) * 0.03;
    camera.position.copy(camPos); camera.lookAt(camLook);
    const dist = camPos.distanceTo(camLook);
    scene.fog.near = dist + 3; scene.fog.far = dist + 22;
  }

  function resize(w, h, isPortrait) {
    W = w; H = h; portrait = isPortrait;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w * h > 2.2e6 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = portrait ? 40 : 32;
    // Landscape: frame the subject to the right of the copy
    if (!portrait) camera.setViewOffset(w, h, -w * 0.19, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  return {
    renderer, scene, camera,
    resize,
    pointer(x, y) { pointerX = x; pointerY = y; },
    render(v, time) { update(v, time); renderer.render(scene, camera); },
  };
}
