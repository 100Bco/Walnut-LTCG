// Roofcraft configurator: a lit architectural model whose roof material and color change live.
// Four house styles on a Houston street lot, five roof materials drawn as canvas textures.
// Light: warm sun from the upper left with soft shadows, a sky/grass hemisphere light and a
// code-drawn sky used for reflections. Drag to turn; the camera leans with the pointer.
// Listens for the panel's "roof:change" event (main.js) and reads window.roofcraftCfg on start.
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('reducedMotion');
const still = reduce || location.search.includes('screenshot');
const PAPER = new THREE.Color('#efeee7');
document.querySelectorAll('[data-config]').forEach(init);

/* A soft sky for reflections on glass and metal, drawn once with no image file. */
function skyEnvironment(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(10, 32, 16);
  const ground = new THREE.Color('#7d8a6a'), horizon = new THREE.Color('#eceae0'), sky = new THREE.Color('#b9d0de');
  const pos = geo.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) / 10;
    if (t < 0) c.copy(horizon).lerp(ground, Math.min(1, -t * 3)); else c.copy(horizon).lerp(sky, Math.pow(t, 0.6));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const tex = pm.fromScene(s, 0.03).texture;
  pm.dispose(); geo.dispose();
  return tex;
}

function init(sec) {
  const stage = sec.querySelector('[data-3d-stage]');
  const canvas = stage.querySelector('canvas');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return; }
  sec.classList.add('r3d');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = skyEnvironment(renderer);
  scene.environmentIntensity = 0.45;
  scene.fog = new THREE.Fog('#e7ebe9', 60, 140);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 300);
  scene.add(new THREE.HemisphereLight('#f4f1e6', '#5c6a4d', 0.8));
  const sun = new THREE.DirectionalLight('#fff3dc', 2.4);
  sun.position.set(-14, 24, 18); sun.target.position.set(4, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 1, far: 90 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  /* ---------- canvas textures ---------- */
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const shade = (hex, k, a = 1) => { const [r, g, b] = rgb(hex); const f = (v) => Math.round(Math.min(255, Math.max(0, k >= 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgba(${f(r)},${f(g)},${f(b)},${a})`; };
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  // `m` is how many metres one texture tile covers ([u, v]); boxes, roofs and the lawn carry metre UVs.
  const canvasTex = (w, h, draw, m = [1, 1], srgb = true) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.repeat.set(1 / m[0], 1 / m[1]); return t;
  };
  const speckle = (g, w, h, n, a = 0.05) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } };

  // limestone: offset stones of mixed length, a light top edge and a soft shadow on each one
  const stoneTex = (base, tones, m) => canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      let x = -rnd() * 60;
      while (x < w) {
        const bw = 50 + rnd() * 80;
        g.fillStyle = tones[(rnd() * tones.length) | 0]; g.fillRect(x + 2, y + 2, bw - 3, 29);
        g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 2, y + 2, bw - 3, 4);
        g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x + 2, y + 27, bw - 3, 4);
        x += bw;
      }
    }
    speckle(g, w, h, 1800, 0.06);
  }, m);
  const stuccoTex = (base, m) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); speckle(g, w, h, 4000, 0.05); }, m);
  const sidingTex = (base, m) => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { const grd = g.createLinearGradient(0, y, 0, y + 32); grd.addColorStop(0, 'rgba(255,255,255,.06)'); grd.addColorStop(0.85, 'rgba(0,0,0,.04)'); grd.addColorStop(0.86, 'rgba(0,0,0,.28)'); grd.addColorStop(1, 'rgba(0,0,0,.1)'); g.fillStyle = grd; g.fillRect(0, y, w, 32); }
    speckle(g, w, h, 1500, 0.04);
  }, m);
  // grooved storefront cladding
  const cladTex = (base, m) => canvasTex(256, 64, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { g.fillStyle = shade(base, 0.1); g.fillRect(x, 0, 14, h); g.fillStyle = shade(base, -0.35); g.fillRect(x + 14, 0, 2, h); }
  }, m);
  const woodTex = (base, m) => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(80,50,25,${0.06 + rnd() * 0.12})`; g.lineWidth = 1 + rnd() * 1.5; g.beginPath(); const x = rnd() * w; g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 10, h / 3, x - rnd() * 10, (h * 2) / 3, x, h); g.stroke(); }
  }, m);
  // speckled lawn
  const lawnTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#7b955c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(60,85,40,.25)' : 'rgba(160,185,120,.2)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  }, [4, 4]);

  // Each roof pattern covers `size` metres of roof per tile ([u, v]); v runs up the slope.
  const ROOF = {
    metal: { size: [2.4, 2.4], rough: 0.34, metal: 0.75, draw: (g, w, h, c) => {
      g.fillStyle = shade(c, 0); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { const x = (i * w) / 4; const pan = g.createLinearGradient(x, 0, x + w / 4, 0); pan.addColorStop(0, shade(c, -0.08)); pan.addColorStop(0.5, shade(c, 0.05)); pan.addColorStop(1, shade(c, -0.04)); g.fillStyle = pan; g.fillRect(x, 0, w / 4, h); g.fillStyle = shade(c, 0.35); g.fillRect(x, 0, 3, h); g.fillStyle = shade(c, -0.45); g.fillRect(x + 3, 0, 4, h); }
    }, bump: (g, w, h) => { g.fillStyle = '#777'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = '#fff'; g.fillRect((i * w) / 4, 0, 8, h); } } },
    shingle: { size: [2, 1.4], rough: 0.92, metal: 0, draw: (g, w, h, c) => {
      g.fillStyle = shade(c, -0.15); g.fillRect(0, 0, w, h);
      const rows = 10, rh = h / rows;
      for (let r = 0; r < rows; r++) {
        let x = -rnd() * 60;
        while (x < w) { const tw = 40 + rnd() * 70; const k = (rnd() - 0.5) * 0.38; g.fillStyle = shade(c, k); g.fillRect(x, r * rh, tw - 2, rh * 0.94); if (rnd() > 0.5) { g.fillStyle = shade(c, k - 0.2); g.fillRect(x, r * rh + rh * 0.55, tw - 2, rh * 0.39); } x += tw; }
        for (let i = 0; i < 260; i++) { g.fillStyle = shade(c, (rnd() - 0.5) * 0.6, 0.6); g.fillRect(rnd() * w, r * rh + rnd() * rh, 2, 2); }
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, r * rh + rh * 0.92, w, 3);
      }
    }, bump: (g, w, h) => { const rows = 10, rh = h / rows; for (let r = 0; r < rows; r++) { const grd = g.createLinearGradient(0, r * rh, 0, (r + 1) * rh); grd.addColorStop(0, '#444'); grd.addColorStop(0.9, '#ddd'); grd.addColorStop(1, '#222'); g.fillStyle = grd; g.fillRect(0, r * rh, w, rh); } } },
    clay: { size: [1.6, 1.6], rough: 0.7, metal: 0, draw: (g, w, h, c) => {
      const cols = 7, rows = 5, cw = w / cols, rh = h / rows;
      g.fillStyle = shade(c, -0.5); g.fillRect(0, 0, w, h);
      for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
        const k = (rnd() - 0.5) * 0.3; const x = i * cw, y = r * rh;
        const grd = g.createLinearGradient(x, 0, x + cw, 0);
        grd.addColorStop(0, shade(c, k - 0.45)); grd.addColorStop(0.35, shade(c, k + 0.12)); grd.addColorStop(0.6, shade(c, k + 0.02)); grd.addColorStop(1, shade(c, k - 0.5));
        g.fillStyle = grd; g.fillRect(x + 1, y, cw - 2, rh * 0.96);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + rh * 0.9, cw, rh * 0.1);
      }
    }, bump: (g, w, h) => { const cols = 7, cw = w / cols; for (let i = 0; i < cols; i++) { const grd = g.createLinearGradient(i * cw, 0, (i + 1) * cw, 0); grd.addColorStop(0, '#111'); grd.addColorStop(0.5, '#fff'); grd.addColorStop(1, '#111'); g.fillStyle = grd; g.fillRect(i * cw, 0, cw, h); } } },
    slate: { size: [1.6, 1.2], rough: 0.6, metal: 0.05, draw: (g, w, h, c) => {
      const rows = 8, rh = h / rows; g.fillStyle = shade(c, -0.5); g.fillRect(0, 0, w, h);
      for (let r = 0; r < rows; r++) { let x = r % 2 ? -32 : 0; while (x < w) { const tw = 58 + rnd() * 12; g.fillStyle = shade(c, (rnd() - 0.5) * 0.3); g.fillRect(x + 2, r * rh, tw - 4, rh - 3); for (let i = 0; i < 30; i++) { g.fillStyle = shade(c, (rnd() - 0.3) * 0.4, 0.5); g.fillRect(x + rnd() * tw, r * rh + rnd() * rh, 3 + rnd() * 6, 1); } x += tw; } }
    }, bump: (g, w, h) => { const rows = 8, rh = h / rows; g.fillStyle = '#ccc'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; for (let r = 0; r < rows; r++) g.fillRect(0, r * rh + rh - 4, w, 4); } },
    concrete: { size: [1.8, 1.6], rough: 0.85, metal: 0, draw: (g, w, h, c) => {
      const rows = 5, rh = h / rows; g.fillStyle = shade(c, -0.4); g.fillRect(0, 0, w, h);
      for (let r = 0; r < rows; r++) for (let x = 0; x < w; x += w / 5) { g.fillStyle = shade(c, (rnd() - 0.5) * 0.2); g.fillRect(x + 2, r * rh, w / 5 - 4, rh - 6); }
    }, bump: (g, w, h) => { g.fillStyle = '#bbb'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; for (let r = 0; r < 5; r++) g.fillRect(0, r * (h / 5) + h / 5 - 6, w, 6); } },
  };
  const bumps = {};
  Object.entries(ROOF).forEach(([k, d]) => { bumps[k] = canvasTex(512, 512, d.bump, d.size, false); });
  const roofTex = {};
  const roofMat = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, roughness: 0.8, bumpScale: 2.2 });

  /* ---------- materials, each with its own roughness and metalness ---------- */
  const veil = []; // materials that fade toward paper while the roof is in focus
  const std = (o, v = true) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.85, ...o }); if (v) veil.push(m); return m; };
  const M = {
    limestone: std({ map: stoneTex('#b9a47c', ['#e4d6b4', '#d8c6a1', '#eadcbd', '#d2bf97', '#dfcfab', '#cdb88f'], [4, 2]), roughness: 0.92 }),
    waterTable: std({ map: stoneTex('#7d7462', ['#a89c84', '#9c907a', '#b1a68f', '#958a74'], [4, 2]), roughness: 0.95 }),
    quoin: std({ color: '#efe7d4', roughness: 0.9 }),
    stuccoWhite: std({ map: stuccoTex('#ebe8e1', [3, 3]), roughness: 0.95 }),
    stuccoSand: std({ map: stuccoTex('#e6d6b8', [3, 3]), roughness: 0.95 }),
    stuccoSand2: std({ map: stuccoTex('#d8c4a0', [3, 3]), roughness: 0.95 }),
    clad: std({ map: cladTex('#2f3538', [1.6, 1]), roughness: 0.55, metalness: 0.35 }),
    siding: std({ map: sidingTex('#7f8f80', [2, 2]), roughness: 0.8 }),
    sidingCream: std({ map: sidingTex('#ece5d4', [2, 2]), roughness: 0.8 }),
    trim: std({ color: '#f3efe6', roughness: 0.6 }),
    sill: std({ color: '#e4dccb', roughness: 0.8 }),
    lintel: std({ color: '#c8b48b', roughness: 0.85 }),
    darkFrame: std({ color: '#25292b', roughness: 0.45, metalness: 0.3 }),
    dark: std({ color: '#1f2426', roughness: 0.5 }),
    black: std({ color: '#2a2d2e', roughness: 0.35 }),
    metal: std({ color: '#8d9396', roughness: 0.4, metalness: 0.6 }),
    hvac: std({ color: '#c3c6c3', roughness: 0.5, metalness: 0.4 }),
    gold: std({ color: '#b8995a', roughness: 0.4, metalness: 0.5 }),
    door: std({ map: woodTex('#8a6440', [1, 2]), roughness: 0.6 }),
    doorPanel: std({ map: woodTex('#77553a', [0.6, 1]), roughness: 0.6 }),
    doorGreen: std({ color: '#1f3a33', roughness: 0.45 }),
    wood: std({ map: woodTex('#b98d5c', [1.5, 1.5]), roughness: 0.7 }),
    paver: std({ color: '#d6cebd', roughness: 0.95 }),
    concrete: std({ color: '#d3d0c7', roughness: 0.95 }),
    asphalt: std({ color: '#6f7370', roughness: 1 }),
    stripe: std({ color: '#f3f1ea', roughness: 0.9 }),
    mulch: std({ color: '#5d4a38', roughness: 1 }),
    edge: std({ color: '#b9b09c', roughness: 0.95 }),
    clay: std({ color: '#a8674a', roughness: 0.9 }),
    leaf: std({ color: '#6f8f52', flatShading: true }),
    leaf2: std({ color: '#587a40', flatShading: true }),
    trunk: std({ color: '#5b4a37' }),
    rail: std({ color: '#d9cfbb', roughness: 0.9 }),
    lawn: std({ map: lawnTex, roughness: 1 }),
    lamp: std({ color: '#fff3dc', emissive: '#ffc777', emissiveIntensity: 1.1 }, false),
    glass: new THREE.MeshPhysicalMaterial({ color: '#58737e', roughness: 0.06, metalness: 0.2, clearcoat: 1, reflectivity: 0.6 }),
  };
  veil.forEach((m) => { m.userData.base = m.color.clone(); });
  const roofTrim = new Set([M.metal, M.dark]); // gutters and ridge caps stay in color with the roof

  /* ---------- builders ---------- */
  const ROT = (lx, lz, ry) => [lx * Math.cos(ry) + lz * Math.sin(ry), -lx * Math.sin(ry) + lz * Math.cos(ry)];
  // box with metre UVs on every face, so stone, siding and grain keep their scale
  const box = (w, h, d, mat, x, y, z, parent) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const nx = Math.abs(nor.getX(i)), nz = Math.abs(nor.getZ(i));
      const u = nx > 0.5 ? pos.getZ(i) + z : pos.getX(i) + x;
      const v = nx > 0.5 || nz > 0.5 ? pos.getY(i) + y : pos.getZ(i) + z;
      uv.setXY(i, u + 50, v + 50);
    }
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const cyl = (r, h, mat, x, y, z, parent, seg = 14) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const unit = new THREE.BoxGeometry(1, 1, 1);
  // many copies of one box in one draw call: [x, y, z, sx, sy, sz, ry]
  const boxes = (list, mat, parent, shadow = true) => {
    if (!list.length) return null;
    const m = new THREE.InstancedMesh(unit, mat, list.length); const o = new THREE.Object3D();
    list.forEach(([x, y, z, sx, sy, sz, ry = 0], i) => { o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(0, ry, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
  };

  // Window parts collect into instanced lists per material and flush once per house.
  const W = { frame: [], darkFrame: [], glass: [], sill: [], lintel: [] };
  // y is the window centre. lites: 6 = one upright and two rails, 4 = one rail, 2 = one upright.
  const win = (x, y, z, w, h, ry = 0, lites = 6, frame = 'frame') => {
    const L = (list, lx, ly, lz, sx, sy, sz) => { const [dx, dz] = ROT(lx, lz, ry); list.push([x + dx, y + ly, z + dz, sx, sy, sz, ry]); };
    const F = W[frame];
    L(F, 0, 0, 0, w + 0.24, h + 0.24, 0.12);
    L(W.glass, 0, 0, 0.05, w, h, 0.06);
    if (lites === 6 || lites === 2) L(F, 0, 0, 0.09, 0.06, h, 0.08);
    if (lites === 6) { L(F, 0, h / 6, 0.09, w, 0.06, 0.08); L(F, 0, -h / 6, 0.09, w, 0.06, 0.08); }
    if (lites === 4) L(F, 0, 0, 0.09, w, 0.06, 0.08);
    if (frame === 'frame') { L(W.sill, 0, -h / 2 - 0.16, 0.08, w + 0.5, 0.1, 0.24); L(W.lintel, 0, h / 2 + 0.22, 0.02, w + 0.4, 0.18, 0.1); }
  };
  const flushWindows = (g) => {
    boxes(W.frame, M.trim, g); boxes(W.darkFrame, M.darkFrame, g); boxes(W.glass, M.glass, g, false);
    boxes(W.sill, M.sill, g); boxes(W.lintel, M.lintel, g);
    Object.keys(W).forEach((k) => { W[k] = []; });
  };

  // paneled wood door with frame, handle and transom, plus a glowing wall lantern
  const door = (g, x, z, { mat = M.door, panel = M.doorPanel, w = 0.96, lantern = true } = {}) => {
    box(w + 0.3, 2.42, 0.1, M.trim, x, 1.21, z + 0.02, g);
    box(w, 2.0, 0.08, mat, x, 1.02, z + 0.08, g);
    if (panel) [[-0.2, 0.5], [0.2, 0.5], [-0.2, 1.38], [0.2, 1.38]].forEach(([dx, dy]) => box(0.3, 0.68, 0.03, panel, x + dx, 0.02 + dy, z + 0.13, g));
    box(0.04, 0.22, 0.05, M.gold, x + w / 2 - 0.12, 1.08, z + 0.15, g);
    box(w, 0.24, 0.05, M.glass, x, 2.22, z + 0.06, g).castShadow = false;
    box(w + 0.6, 0.18, 0.1, M.lintel, x, 2.52, z + 0.03, g);
    if (lantern) {
      const lx = x - w / 2 - 0.5;
      box(0.05, 0.05, 0.14, M.dark, lx, 2.0, z + 0.07, g);
      box(0.13, 0.24, 0.13, M.lamp, lx, 1.92, z + 0.18, g).castShadow = false;
      box(0.19, 0.05, 0.19, M.dark, lx, 2.06, z + 0.18, g);
    }
  };

  // darker stone water table, and light quoins in alternating lengths, around a wall block
  const waterTable = (g, w, d, x, z, mat = M.waterTable, h = 0.42) => {
    box(w + 0.12, h, 0.06, mat, x, h / 2, z + d / 2 + 0.03, g); box(w + 0.12, h, 0.06, mat, x, h / 2, z - d / 2 - 0.03, g);
    box(0.06, h, d + 0.12, mat, x + w / 2 + 0.03, h / 2, z, g); box(0.06, h, d + 0.12, mat, x - w / 2 - 0.03, h / 2, z, g);
  };
  const quoins = (g, w, d, H, x, z, from = 0.58) => {
    const q = [];
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
      for (let k = 0; from + k * 0.3 < H - 0.2; k++) {
        const y = from + k * 0.3, a = k % 2 ? 0.34 : 0.56, b = k % 2 ? 0.56 : 0.34;
        q.push([x + sx * (w / 2 - a / 2 + 0.03), y, z + sz * (d / 2 + 0.03), a + 0.06, 0.26, 0.06]);
        q.push([x + sx * (w / 2 + 0.03), y, z + sz * (d / 2 - b / 2 + 0.03), 0.06, 0.26, b + 0.06]);
      }
    }));
    boxes(q, M.quoin, g);
  };

  /* ---------- roof planes with metre-scaled UVs ---------- */
  const roofGeo = (polys) => {
    const P = [], U = [];
    const v3 = (a) => new THREE.Vector3(...a);
    polys.forEach((poly) => {
      const pts = poly.map(v3);
      const e = pts[1].clone().sub(pts[0]).normalize();
      const n = pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize();
      const s = n.clone().cross(e).normalize(); if (s.y < 0) s.negate();
      const uv = (p) => { const d = p.clone().sub(pts[0]); return [d.dot(e), d.dot(s)]; };
      const tri = (a, b, c) => [a, b, c].forEach((p) => { P.push(p.x, p.y, p.z); U.push(...uv(p)); });
      tri(pts[0], pts[1], pts[2]); if (pts.length === 4) tri(pts[0], pts[2], pts[3]);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.computeVertexNormals(); return g;
  };
  // Ridge along x, with fascia, soffit, gutters, ridge cap and vent, and gable end walls.
  // userData.at(z) gives the roof surface height at a front/back offset z.
  const roof = ({ type = 'gable', W: w, D: d0, H, o = 0.6, k = 0.5, x = 0, z = 0, gable = M.stuccoWhite, gutters = true, vent = true }) => {
    const d = d0 / 2 + o, y0 = H - o * k, top = y0 + d * k, a = w / 2 + (type === 'hip' ? o : Math.min(o, 0.4)), L = Math.max(0.1, a - d);
    const polys = type === 'hip'
      ? [[[-a, y0, d], [a, y0, d], [L, top, 0], [-L, top, 0]], [[a, y0, -d], [-a, y0, -d], [-L, top, 0], [L, top, 0]], [[a, y0, d], [a, y0, -d], [L, top, 0]], [[-a, y0, -d], [-a, y0, d], [-L, top, 0]]]
      : [[[-a, y0, d], [a, y0, d], [a, top, 0], [-a, top, 0]], [[a, y0, -d], [-a, y0, -d], [-a, top, 0], [a, top, 0]]];
    const g = new THREE.Group();
    const m = new THREE.Mesh(roofGeo(polys), roofMat); m.castShadow = m.receiveShadow = true; g.add(m);
    [d, -d].forEach((zz) => {
      const s = Math.sign(zz);
      box(2 * a, 0.2, 0.06, M.trim, 0, y0 - 0.08, zz, g);                     // fascia
      box(2 * a - 0.1, 0.04, o, M.trim, 0, y0 - 0.14, s * (d0 / 2 + o / 2), g); // soffit
      if (gutters) box(2 * a + 0.04, 0.15, 0.15, M.metal, 0, y0 - 0.14, zz + s * 0.1, g);
    });
    if (type === 'hip') {
      [a, -a].forEach((xx) => {
        const s = Math.sign(xx);
        box(0.06, 0.2, 2 * d, M.trim, xx, y0 - 0.08, 0, g);
        box(o, 0.04, 2 * d - 0.1, M.trim, s * (w / 2 + o / 2), y0 - 0.14, 0, g);
        if (gutters) box(0.15, 0.15, 2 * d + 0.04, M.metal, xx + s * 0.1, y0 - 0.14, 0, g);
      });
      box(2 * L + 0.1, 0.14, 0.3, M.dark, 0, top + 0.04, 0, g);
    } else {
      box(2 * a + 0.04, 0.14, 0.3, M.dark, 0, top + 0.04, 0, g);              // ridge cap
      if (vent) box(2 * a - 1.2, 0.06, 0.16, M.dark, 0, top + 0.14, 0, g);    // ridge vent
      const hw = w / 2, hd = d0 / 2, rt = H + hd * k;
      const tri = new THREE.BufferGeometry();
      tri.setAttribute('position', new THREE.Float32BufferAttribute([hw, H, hd, hw, H, -hd, hw, rt, 0, -hw, H, -hd, -hw, H, hd, -hw, rt, 0], 3));
      tri.setAttribute('uv', new THREE.Float32BufferAttribute([hd, H, -hd, H, 0, rt, -hd, H, hd, H, 0, rt].map((v) => v + 50), 2));
      tri.computeVertexNormals();
      const gm = new THREE.Mesh(tri, gable); gm.castShadow = gm.receiveShadow = true; g.add(gm);
      const slope = Math.hypot(d, d * k);
      [a, -a].forEach((xx) => [1, -1].forEach((sz) => { const r = box(0.08, 0.2, slope + 0.02, M.trim, xx, (y0 + top) / 2 - 0.04, (sz * d) / 2, g); r.rotation.x = sz * Math.atan(k); }));
    }
    g.position.set(x, 0, z);
    g.userData.at = (lz) => top - Math.abs(lz) * k;
    return g;
  };
  // plumbing vents on a roof slope
  const pipes = (g, r, list) => list.forEach(([lx, lz]) => cyl(0.06, 0.5, M.dark, r.position.x + lx, r.userData.at(lz) + 0.15, r.position.z + lz, g, 12));
  // chimney with a stone band, a cap and two clay flues
  const chimney = (g, x, z, base, top, mat, w = 1.0) => {
    box(w, top - base, w, mat, x, (base + top) / 2, z, g);
    box(w + 0.1, 0.12, w + 0.1, M.lintel, x, top - 0.5, z, g);
    box(w + 0.2, 0.16, w + 0.2, M.dark, x, top + 0.08, z, g);
    [-0.2, 0.2].forEach((dx) => cyl(0.1, 0.38, M.clay, x + dx, top + 0.35, z, g, 12));
  };
  // a low-poly tree whose crown sits on a pivot so it can sway
  const crowns = [];
  const tree = (g, x, z, s) => {
    box(0.24 * s, 2.3 * s, 0.24 * s, M.trunk, x, 1.15 * s, z, g);
    const c = new THREE.Group(); c.position.set(x, 2.2 * s, z);
    [[0, 0.6, 0, 1.25], [-0.75, 0.1, 0.3, 0.9], [0.75, 0.2, -0.2, 0.95], [0.1, 1.35, 0.1, 0.85], [0.2, 0.3, 0.75, 0.8]].forEach(([dx, dy, dz, r], i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), i % 2 ? M.leaf2 : M.leaf);
      m.position.set(dx * s, dy * s, dz * s); m.castShadow = m.receiveShadow = true; c.add(m);
    });
    g.add(c); crowns.push(c);
  };
  // shrubs as one instanced mesh
  const shrubGeo = new THREE.IcosahedronGeometry(1, 1);
  const shrubs = (g, list) => {
    const im = new THREE.InstancedMesh(shrubGeo, M.leaf, list.length); const o = new THREE.Object3D();
    list.forEach(([x, z, r], i) => { o.position.set(x, r * 0.72, z); o.scale.set(r * 1.15, r, r * 1.15); o.rotation.set(0, i, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new THREE.Color().setHSL(0.26 + rnd() * 0.05, 0.3, 0.27 + rnd() * 0.08)); });
    im.castShadow = im.receiveShadow = true; g.add(im);
  };
  // porch: landing, step, posts (on stone piers if given), beam, ceiling and a small roof
  const porch = (g, x, z, w, { depth = 2.4, H = 3.0, piers = null } = {}) => {
    box(w, 0.3, depth, M.paver, x, 0.15, z + depth / 2, g);
    box(w * 0.6, 0.15, 0.45, M.paver, x, 0.075, z + depth + 0.22, g);
    const pz = z + depth - 0.3, base = piers ? 1.2 : 0.3;
    [-1, 1].forEach((s) => {
      const px = x + s * (w / 2 - 0.25);
      if (piers) box(0.55, 0.9, 0.55, piers, px, 0.75, pz, g);
      box(0.2, H - base, 0.2, M.trim, px, base + (H - base) / 2, pz, g);
    });
    box(w + 0.2, 0.22, 0.2, M.trim, x, H + 0.1, pz, g);
    box(w, 0.04, depth - 0.2, M.trim, x, H + 0.02, z + depth / 2, g);
    g.add(roof({ type: 'gable', W: w + 0.2, D: depth, H: H + 0.2, k: 0.32, o: 0.3, x, z: z + depth / 2, gable: M.trim, vent: false }));
  };

  /* ---------- the lot: lawn, street, studio wing, fence and trees ---------- */
  const lot = new THREE.Group(); scene.add(lot);
  const lawnGeo = new THREE.CircleGeometry(110, 72);
  { const p = lawnGeo.attributes.position, u = lawnGeo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getY(i)); }
  const lawn = new THREE.Mesh(lawnGeo, M.lawn);
  lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; lot.add(lawn);
  box(140, 0.06, 1.8, M.concrete, 4, 0.03, 12.4, lot);   // sidewalk
  box(140, 0.16, 0.2, M.concrete, 4, 0.08, 14.0, lot);   // curb
  box(140, 0.02, 9, M.asphalt, 4, 0.01, 18.6, lot);      // street
  boxes(Array.from({ length: 24 }, (_, i) => [-50 + i * 4.6, 0.025, 18.6, 2.2, 0.01, 0.14]), M.stripe, lot, false);
  // mailbox at the curb
  box(0.1, 1.05, 0.1, M.trim, -3.6, 0.525, 13.6, lot);
  box(0.26, 0.22, 0.5, M.black, -3.6, 1.15, 13.6, lot);
  cyl(0.13, 0.5, M.black, -3.6, 1.26, 13.6, lot, 16).rotation.x = Math.PI / 2;
  box(0.02, 0.22, 0.05, M.gold, -3.46, 1.32, 13.5, lot);
  // studio wing: flat roof, grooved cladding, storefront glass, rooftop units, parking and planters
  const sx = 15.5, sw = 7, sd = 8, sh = 4.0, sf = 3;
  box(sw, sh, sd, M.clad, sx, sh / 2, sf - sd / 2, lot);
  box(sw + 0.3, 0.3, sd + 0.3, M.dark, sx, sh + 0.15, sf - sd / 2, lot);
  box(sw - 1, 2.8, 0.08, M.glass, sx, 1.5, sf + 0.02, lot).castShadow = false;
  boxes([0, 1, 2, 3, 4].map((i) => [sx - (sw - 1) / 2 + i * (sw - 1) / 4, 1.5, sf + 0.05, 0.09, 2.8, 0.12]).concat([[sx, 2.9, sf + 0.05, sw - 1, 0.12, 0.14], [sx, 0.1, sf + 0.05, sw - 1, 0.12, 0.14]]), M.dark, lot);
  box(2, 0.06, 0.9, M.dark, sx - 1.5, 3.15, sf + 0.5, lot).rotation.x = 0.1;
  [[sx - 1.6, -3], [sx + 1.5, -1.6]].forEach(([x, z]) => { box(1.2, 0.7, 0.9, M.hvac, x, sh + 0.65, z, lot); cyl(0.3, 0.04, M.black, x, sh + 1.02, z, lot, 24); });
  box(sw + 0.6, 0.02, 5.6, M.asphalt, sx, 0.012, sf + 3.4, lot);
  boxes([0, 1, 2, 3, 4, 5].map((i) => [sx - sw / 2 + 0.2 + i * 1.32, 0.03, sf + 3.6, 0.08, 0.02, 3.6]), M.stripe, lot, false);
  box(3.4, 0.03, 2.4, M.concrete, sx - 1.6, 0.015, sf + 7.4, lot);
  [sx - sw / 2 + 0.4, sx + sw / 2 - 0.4].forEach((x) => { box(0.6, 0.5, 0.6, M.concrete, x, 0.25, sf + 0.55, lot); const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), M.leaf2); s.position.set(x, 0.78, sf + 0.55); s.castShadow = true; lot.add(s); });
  // back fence, and trees in front and behind for depth
  const rails = []; for (let x = -14; x <= 22; x += 1.6) rails.push([x, 0.55, -10.5, 0.12, 1.1, 0.12]);
  rails.push([4, 0.38, -10.5, 36.4, 0.08, 0.05], [4, 0.85, -10.5, 36.4, 0.08, 0.05]);
  boxes(rails, M.rail, lot);
  tree(lot, -11, 5.5, 1.2); tree(lot, -9.5, -8.5, 1.05); tree(lot, 8.5, -12.5, 1.25); tree(lot, 22, -5, 1.1); tree(lot, 24, 9, 0.95); tree(lot, -17, -2, 1);

  /* ---------- house styles (front faces +z) ---------- */
  const path = (g, x, z0, z1) => { const list = []; for (let z = z0, i = 0; z < z1; z += 0.8, i++) list.push([x + (i % 2 ? 0.08 : -0.06), 0.03, z, 0.95, 0.05, 0.5, ((i % 3) - 1) * 0.06]); boxes(list, M.paver, g); };
  const bed = (g, w, x, z) => { box(w, 0.05, 1.0, M.mulch, x, 0.025, z, g); box(w, 0.08, 0.06, M.edge, x, 0.04, z + 0.52, g); };
  const downspout = (g, x, z, H) => box(0.12, H - 0.3, 0.12, M.metal, x, (H - 0.3) / 2, z, g);
  const build = (style) => {
    const g = new THREE.Group();
    if (style === 'modern') {
      // stucco block with a low gable, a clad single-storey wing and big dark-framed glass
      const H = 6.2, w = 11, d = 7, x = -1.2;
      box(w, H, d, M.stuccoWhite, x, H / 2, 0, g);
      box(w + 0.1, 0.4, d + 0.1, M.darkFrame, x, 0.2, 0, g);
      const r = roof({ type: 'gable', W: w, D: d, H, k: 0.28, o: 0.9, x, gable: M.stuccoWhite }); g.add(r);
      box(6.5, 3.4, 6, M.clad, 6.4, 1.7, 0.9, g);
      g.add(roof({ type: 'gable', W: 6.5, D: 6, H: 3.4, k: 0.28, o: 0.8, x: 6.4, z: 0.9, gable: M.clad }));
      pipes(g, r, [[-3, -1.2], [1.5, -1.6]]);
      win(-4.6, 1.6, d / 2 + 0.02, 3.0, 2.3, 0, 2, 'darkFrame'); win(-1.0, 1.6, d / 2 + 0.02, 2.4, 2.3, 0, 2, 'darkFrame');
      win(-2.6, 4.5, d / 2 + 0.02, 6.0, 1.5, 0, 2, 'darkFrame'); win(6.4, 1.6, 3.92, 4.4, 2.1, 0, 2, 'darkFrame');
      win(x - w / 2 - 0.02, 3.4, 0, 2.6, 3.4, -Math.PI / 2, 2, 'darkFrame');
      door(g, 1.6, d / 2, { mat: M.wood, panel: null, w: 1.1 });
      box(2.4, 0.06, 1.4, M.darkFrame, 1.6, 2.8, d / 2 + 0.7, g);
      box(2.6, 0.14, 1.6, M.concrete, 1.6, 0.07, d / 2 + 0.8, g);
      path(g, 1.6, d / 2 + 1.9, 11.4);
      bed(g, 5.6, -4, d / 2 + 0.55);
      shrubs(g, [[-6.2, 4.05, 0.38], [-4.8, 4.05, 0.3], [-3.4, 4.05, 0.42], [-1.7, 4.05, 0.34], [9.2, 4.6, 0.4]]);
      chimney(g, -4.4, -1.4, 5.5, r.userData.at(-1.4) + 1.3, M.clad, 0.9);
      downspout(g, x - w / 2 + 0.2, d / 2 + 0.98, H);
    } else if (style === 'mediterranean') {
      // stucco villa with hipped roofs, tall six-lite windows and a projecting entry
      const H = 6, w = 13, d = 8;
      box(w, H, d, M.stuccoSand, 0, H / 2, 0, g);
      waterTable(g, w, d, 0, 0, M.stuccoSand2, 0.5);
      const r = roof({ type: 'hip', W: w, D: d, H, k: 0.36, o: 0.7 }); g.add(r);
      box(4, 3.6, 3, M.stuccoSand2, 0, 1.8, 5.5, g);
      g.add(roof({ type: 'hip', W: 4, D: 3, H: 3.6, k: 0.36, o: 0.5, z: 5.5 }));
      pipes(g, r, [[-3.8, -1.5], [2.5, -2]]);
      [-5, -2.8, 2.8, 5].forEach((x) => { win(x, 1.9, d / 2 + 0.02, 1.1, 2.0, 0, 6); win(x, 4.55, d / 2 + 0.02, 1.1, 1.4, 0, 4); });
      win(w / 2 + 0.02, 1.9, -1.5, 1.1, 2.0, Math.PI / 2, 6); win(w / 2 + 0.02, 4.55, -1.5, 1.1, 1.4, Math.PI / 2, 4);
      win(1.45, 1.9, 7.02, 0.6, 1.5, 0, 4); win(-1.45, 1.9, 7.02, 0.6, 1.5, 0, 4);
      door(g, 0, 7, { w: 1.0, lantern: false });
      box(2.4, 0.2, 1.2, M.paver, 0, 0.1, 7.6, g); path(g, 0, 8.6, 11.4);
      chimney(g, 3.8, -1.2, 5, r.userData.at(-1.2) + 1.4, M.stuccoSand2, 1.1);
      bed(g, 4.5, -4.5, d / 2 + 0.55); bed(g, 4.5, 4.5, d / 2 + 0.55);
      shrubs(g, [[-6, 4.55, 0.4], [-4.6, 4.55, 0.32], [-3.2, 4.55, 0.4], [3.2, 4.55, 0.4], [4.6, 4.55, 0.32], [6, 4.55, 0.4]]);
      downspout(g, w / 2 + 0.05, d / 2 - 0.2, H);
    } else if (style === 'craftsman') {
      // sage siding bungalow on a stone base, deep eaves and a gabled porch on stone piers
      const H = 4.6, w = 12, d = 8.5;
      box(w, H, d, M.siding, 0, H / 2, 0, g);
      waterTable(g, w, d, 0, 0, M.waterTable, 0.7);
      const r = roof({ type: 'gable', W: w, D: d, H, k: 0.5, o: 1.0, gable: M.sidingCream }); g.add(r);
      pipes(g, r, [[-2.5, -1.4], [3.4, -1.8]]);
      porch(g, -1.6, d / 2, 6, { H: 3.0, piers: M.waterTable });
      [-3.8, 0.6].forEach((x) => win(x, 2.2, d / 2 + 0.02, 1.4, 1.7, 0, 4)); win(3.9, 2.2, d / 2 + 0.02, 2.4, 1.7, 0, 6);
      win(w / 2 + 0.02, 2.2, -1.6, 1.3, 1.7, Math.PI / 2, 4); win(w / 2 + 0.02, 2.2, 1.8, 1.3, 1.7, Math.PI / 2, 4);
      door(g, -1.6, d / 2);
      path(g, -1.6, d / 2 + 2.9, 11.4);
      chimney(g, -w / 2 - 0.45, -1.5, 0, r.userData.at(-1.5) + 1.4, M.waterTable, 1.1);
      bed(g, 4.2, 3.9, d / 2 + 0.55);
      shrubs(g, [[2.4, 4.8, 0.36], [3.7, 4.8, 0.44], [5.2, 4.8, 0.36], [-5.2, 6.4, 0.5]]);
      downspout(g, w / 2 + 0.05, d / 2 + 0.6, H);
    } else {
      // colonial in limestone: quoins, stone water table, six-lite windows, dormers and a portico
      const H = 6.6, w = 13, d = 7.5;
      box(w, H, d, M.limestone, 0, H / 2, 0, g);
      waterTable(g, w, d, 0, 0);
      quoins(g, w, d, H, 0, 0);
      const r = roof({ type: 'gable', W: w, D: d, H, k: 0.72, o: 0.45, gable: M.limestone }); g.add(r);
      pipes(g, r, [[-1.6, -1.4]]);
      [-5, -2.6, 2.6, 5].forEach((x) => { win(x, 1.95, d / 2 + 0.02, 1.2, 1.8, 0, 6); win(x, 4.95, d / 2 + 0.02, 1.2, 1.6, 0, 6); });
      win(0, 4.95, d / 2 + 0.02, 1.2, 1.6, 0, 6);
      win(w / 2 + 0.02, 1.95, 0, 1.2, 1.8, Math.PI / 2, 6); win(w / 2 + 0.02, 4.95, 0, 1.2, 1.6, Math.PI / 2, 6);
      door(g, 0, d / 2, { mat: M.doorGreen, panel: M.doorGreen, w: 1.1 });
      [-1.1, 1.1].forEach((dx) => cyl(0.14, 2.9, M.trim, dx, 1.75, d / 2 + 1.3, g, 16));
      box(2.8, 0.24, 1.6, M.trim, 0, 3.3, d / 2 + 0.75, g);
      const ped = roof({ type: 'gable', W: 1.6, D: 2.8, H: 3.42, k: 0.5, o: 0.15, gable: M.trim, gutters: false, vent: false });
      ped.rotation.y = Math.PI / 2; ped.position.set(0, 0, d / 2 + 0.75); g.add(ped);
      box(3.0, 0.3, 1.9, M.paver, 0, 0.15, d / 2 + 0.95, g); box(1.8, 0.15, 0.45, M.paver, 0, 0.075, d / 2 + 2.1, g);
      path(g, 0, d / 2 + 2.6, 11.4);
      // dormers on the front slope
      [-3.4, 3.4].forEach((x) => {
        const dz = 1.6, base = r.userData.at(dz + 0.8);
        box(1.8, 1.8, 1.8, M.trim, x, base + 0.5, dz, g);
        const dr = roof({ type: 'gable', W: 1.8, D: 1.8, H: base + 1.4, k: 0.8, o: 0.15, gable: M.trim, gutters: false, vent: false });
        dr.rotation.y = Math.PI / 2; dr.position.set(x, 0, dz); g.add(dr);
        win(x, base + 0.6, dz + 0.92, 0.8, 0.9, 0, 6);
      });
      chimney(g, 5.4, -0.6, 4, r.userData.at(-0.6) + 1.5, M.limestone, 1.3);
      chimney(g, -5.4, -0.6, 4, r.userData.at(-0.6) + 1.5, M.limestone, 1.3);
      bed(g, 4.6, -3.9, d / 2 + 0.55); bed(g, 4.6, 3.9, d / 2 + 0.55);
      shrubs(g, [[-5.6, 4.3, 0.42], [-3.9, 4.3, 0.36], [-2.3, 4.3, 0.42], [2.3, 4.3, 0.42], [3.9, 4.3, 0.36], [5.6, 4.3, 0.42]]);
      downspout(g, -w / 2 - 0.08, d / 2 - 0.3, H);
    }
    flushWindows(g);
    return g;
  };

  /* ---------- state ---------- */
  let house = null;
  let yaw = still ? -0.62 : -0.9, tYaw = -0.62, pitch = 0.24, dist = 0, tDist = 48;
  let dirty = true, on = false, idle = 0, focus = 0, focusT = 0, veilK = 0, last = 0;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const lookHome = new THREE.Vector3(3.8, 3.1, -0.6), lookRoof = new THREE.Vector3(0.5, 4.6, 0), look = lookHome.clone();
  const keep = new Set([shrubGeo, unit]);
  const setStyle = (style) => {
    if (house) {
      scene.remove(house);
      house.traverse((o) => { if (o.geometry && !keep.has(o.geometry)) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); });
    }
    seed = 11; house = build(style); scene.add(house); dirty = true;
  };
  const setRoof = (mat, hex) => {
    const def = ROOF[mat] || ROOF.shingle; const key = mat + hex;
    if (!roofTex[key]) { seed = 29; roofTex[key] = canvasTex(1024, 1024, (g, w, h) => def.draw(g, w, h, hex), def.size); }
    roofMat.map = roofTex[key]; roofMat.bumpMap = bumps[mat] || null;
    roofMat.roughness = def.rough; roofMat.metalness = def.metal;
    roofMat.clearcoat = mat === 'metal' ? 0.5 : 0; roofMat.clearcoatRoughness = 0.3;
    roofMat.needsUpdate = true; dirty = true;
  };

  const st = window.roofcraftCfg?.[sec.id] || { style: 'modern', mat: sec.dataset.lock || 'metal', hex: '#33383d' };
  let curStyle = st.style;
  setStyle(curStyle); setRoof(st.mat, st.hex);
  // On a roof change the camera rises toward the roof and the rest of the lot fades toward paper.
  sec.addEventListener('roof:change', (e) => {
    const d = e.detail;
    if (d.style !== curStyle) { curStyle = d.style; setStyle(curStyle); }
    setRoof(d.mat, d.hex);
    if (!still) { focus = 1; focusT = 2.4; idle = 0; }
  });

  /* ---------- camera: drag to turn, lean with the pointer, smooth flights ---------- */
  const size = () => {
    const r = stage.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height;
    tDist = Math.max(37, 58 / camera.aspect); if (still || !dist) dist = tDist;
    camera.updateProjectionMatrix(); dirty = true;
  };
  new ResizeObserver(size).observe(stage); size();
  let dragging = false, sx0 = 0, sy0 = 0, sYaw = 0;
  stage.addEventListener('pointerdown', (e) => { dragging = true; sx0 = e.clientX; sy0 = e.clientY; sYaw = tYaw; idle = 0; });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still) return;
    const r = stage.getBoundingClientRect();
    ptr.tx = (e.clientX - r.left) / r.width - 0.5; ptr.ty = (e.clientY - r.top) / r.height - 0.5;
  });
  stage.addEventListener('pointerleave', () => { ptr.tx = 0; ptr.ty = 0; });
  addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - sx0;
    if (e.pointerType !== 'mouse' && Math.abs(e.clientY - sy0) > Math.abs(dx)) { dragging = false; return; }
    tYaw = sYaw + dx * 0.008; dirty = true;
  });
  addEventListener('pointerup', () => { dragging = false; });

  const frame = (t) => {
    if (!on) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (document.hidden) return;
    const k = still ? 1 : 1 - Math.exp(-dt * 2.6);
    if (!still) {
      if (!dragging) { idle += dt; if (idle > 2.5 && !focus) tYaw += dt * 0.08; }
      if (focusT > 0) { focusT -= dt; if (focusT <= 0) focus = 0; }
      const s = t / 1000; // a light breeze in the trees
      crowns.forEach((c, i) => { c.rotation.z = Math.sin(s * 0.9 + i * 1.7) * 0.02; c.rotation.x = Math.cos(s * 0.7 + i) * 0.012; });
      dirty = true;
    }
    ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k;
    yaw += (tYaw - yaw) * (still ? 1 : 1 - Math.exp(-dt * 6));
    pitch += ((focus ? 0.46 : 0.24) - pitch) * k;
    dist += ((focus ? tDist * 0.8 : tDist) - dist) * k;
    look.lerp(focus ? lookRoof : lookHome, k);
    const vk = focus && !still ? 0.55 : 0;
    if (Math.abs(vk - veilK) > 0.002) {
      veilK += (vk - veilK) * (1 - Math.exp(-dt * 5));
      veil.forEach((m) => { if (roofTrim.has(m)) return; m.color.copy(m.userData.base).lerp(PAPER, veilK * 0.6); m.emissive.copy(PAPER).multiplyScalar(veilK * 0.55); });
      dirty = true;
    }
    if (dirty) {
      const y = yaw + ptr.x * 0.12, p = pitch - ptr.y * 0.06;
      camera.position.set(look.x + Math.sin(y) * Math.cos(p) * dist, look.y + Math.sin(p) * dist, look.z + Math.cos(y) * Math.cos(p) * dist);
      camera.lookAt(look);
      renderer.render(scene, camera); dirty = false;
    }
  };
  new IntersectionObserver((es) => es.forEach((e) => { const was = on; on = e.isIntersecting; if (on && !was) { dirty = true; last = 0; requestAnimationFrame(frame); } })).observe(stage);
  window.roofcraft3d = window.roofcraft3d || {}; window.roofcraft3d[sec.id] = { setStyle, setRoof, renderer, scene, camera };
}
