// BANANA ROB RUN - endless 3-lane runner through 4 banana worlds (Three.js)
// Speed: decor + bananas are InstancedMeshes (one draw call per prop part), the road segment is
// 3 merged meshes, adaptive pixel ratio keeps 60 fps on weak GPUs.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LANGS, T, lang, setLang } from './lang.js';

// ------------------------------------------------------------------ config
const LANE_W = 2.2, LANES = [-LANE_W, 0, LANE_W];
const SEG = 50, NSEG = 8;
const ROB_H = 1.3;
const START_SPEED = 13, MAX_SPEED = 36;
// banana bridge event: Rob stops on the bridge, dances 7 s while the cops surround him, then jumps over them on "GO"
// model is stretched: wider deck (room for 3 lanes + cops), lower rails (Rob is small)
const BRIDGE_LEN = 30, BRIDGE_WIDEN = 1.6, BRIDGE_FLAT = 0.7, BRIDGE_RISE = 0.113 * (30 / 1.902) * 0.7;
const BRIDGE_FIRST = 420, BRIDGE_EVERY = 750;
const DANCE_T = 7, JUMP_WINDOW = 2.0;
const GRAV = -38, JUMP_V = 13.2;
const $ = (id) => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const store = {   // localStorage may be missing or throw inside a sandboxed frame
  get: (k) => { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
};

// Each world: look + decor rows + its three obstacle kinds (jump over / slide under / change lane)
// row: kinds, size [min,max] (on axis), x [min,max], step, offset, sides, face, prob
const TRACKS = {
  city: {
    name: 'עיר הבננות', bg: 'city_skyline.jpg', sky: '#8ec9f2', fog: ['#b9dcef', 90, 330],
    ground: ['#4f9d2a', '#3e8a20'], walk: ['#e6b98a', '#cf9a6a'], hemi: ['#bfe3ff', '#d49a52', 1.15], sun: ['#ffe2b0', 3.1],
    rows: [
      { kinds: ['shop_teal', 'house_peach'], size: [7, 8.2], x: [10.6, 10.6], step: 12.5, face: 'side' },
      { kinds: ['tree'], size: [6.5, 9], x: [6.7, 6.7], step: 12.5, offset: 6.2, face: 'rand' },
      { kinds: ['tree'], size: [8.5, 12], x: [15, 19], step: 12.5, offset: 3, face: 'rand', prob: 0.6 },
      { kinds: ['lamp'], size: [4.3, 4.3], x: [4.85, 4.85], step: 16, offset: 4, face: 'lamp' },
      { kinds: ['market'], size: [3.4, 3.4], x: [6.9, 6.9], step: 25, offset: 9, face: 'side', prob: 0.35 },
      { kinds: ['tower'], size: [34, 58], x: [34, 60], step: 25, offset: 5, face: 'rand' },
      { kinds: ['arch'], size: [11.5, 11.5], axis: 'x', x: [0, 0], sides: [0], step: 50, offset: 25, face: 'none', prob: 0.17 },
    ],
    obs: { jump: ['crates', 1.2, 'y'], slide: ['duck_barrier', 7.6, 'x'], lane: ['police_car', 3.8, 'long'] },
  },
  underwater: {
    name: 'מתחת למים', bg: 'bg_underwater.jpg', sky: '#2fb2d3', fog: ['#38b4cf', 30, 190],
    ground: ['#e3c48d', '#cfa868'], walk: ['#d8b57c', '#c39a5c'], hemi: ['#a8f4ff', '#c9a46a', 1.35], sun: ['#e6fbff', 2.3],
    bubbles: true,
    rows: [
      { kinds: ['uw_house'], size: [6, 8], x: [11, 11], step: 12.5, face: 'side' },
      { kinds: ['uw_kelp'], size: [3.8, 5.5], x: [7.2, 7.8], step: 10, offset: 3, face: 'rand' },
      { kinds: ['uw_coral'], size: [2.2, 3.4], x: [6.8, 8.2], step: 10, offset: 8, face: 'rand' },
      { kinds: ['uw_kelp'], size: [8, 13], x: [15, 24], step: 16, offset: 4, face: 'rand' },
      { kinds: ['uw_coral'], size: [4, 7], x: [17, 26], step: 12.5, offset: 8, face: 'rand' },
      { kinds: ['uw_house'], size: [11, 17], x: [30, 55], step: 25, offset: 10, face: 'side' },
    ],
    obs: { jump: ['uw_chest', 1.2, 'y'], slide: ['uw_jelly', 2.3, 'x', 'perLane'], lane: ['uw_sub', 3.8, 'long'] },
  },
  lunapark: {
    name: 'לונה פארק', bg: 'bg_lunapark.jpg', sky: '#78bff0', fog: ['#bfe0f2', 90, 330],
    ground: ['#d9a77a', '#c48d62'], walk: ['#e9c39b', '#d4a77c'], hemi: ['#cfe8ff', '#d49a62', 1.2], sun: ['#ffe4b8', 3.1],
    rows: [
      { kinds: ['lp_booth', 'lp_cart'], size: [3.6, 4.6], x: [7.2, 7.2], step: 12.5, offset: 4, face: 'side' },
      { kinds: ['lp_carousel'], size: [6, 7.5], x: [13, 14], step: 25, offset: 12, face: 'rand' },
      { kinds: ['lamp'], size: [4.3, 4.3], x: [4.85, 4.85], step: 16, offset: 4, face: 'lamp' },
      { kinds: ['tree'], size: [7, 9.5], x: [17, 20], step: 12.5, offset: 8, face: 'rand', prob: 0.6 },
      { kinds: ['lp_wheel'], size: [30, 42], x: [38, 55], step: 50, offset: 20, face: 'side' },
    ],
    obs: { jump: ['lp_bumper', 1.1, 'y'], slide: ['lp_barrier', 7.6, 'x'], lane: ['lp_cart', 3.6, 'long'] },
  },
  beach: {
    name: 'חוף הים', bg: 'bg_beach.jpg', sky: '#5fb6f2', fog: ['#bfe6f5', 100, 360],
    ground: ['#f0cf8c', '#ddb46c'], walk: ['#e9c58a', '#d4ab6a'], hemi: ['#c9ecff', '#e0b070', 1.25], sun: ['#fff0c8', 3.3],
    sea: true,
    rows: [
      { kinds: ['bc_hut'], size: [5, 6.5], x: [10.5, 10.5], sides: [-1], step: 12.5, face: 'side' },
      { kinds: ['bc_umbrella'], size: [2.6, 3.2], x: [6.8, 7.4], step: 9, offset: 2, face: 'rand' },
      { kinds: ['tree'], size: [7, 10], x: [8.6, 9.4], step: 12.5, offset: 6, face: 'rand' },
      { kinds: ['bc_tower'], size: [5, 6], x: [11, 11], sides: [1], step: 25, offset: 14, face: 'side' },
      { kinds: ['tree'], size: [9, 13], x: [16, 22], sides: [-1], step: 10, offset: 3, face: 'rand' },
    ],
    obs: { jump: ['bc_castle', 1.25, 'y'], slide: ['bc_net', 7.6, 'x'], lane: ['bc_icetruck', 3.8, 'long'] },
  },
};
const TRACK_ORDER = ['city', 'underwater', 'lunapark', 'beach'];

// ------------------------------------------------------------------ renderer / scene
const MOBILE = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
const MAX_PR = MOBILE ? 1.25 : 1.5;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let pixelRatio = Math.min(devicePixelRatio, MOBILE ? 1 : 1.5);
renderer.setPixelRatio(pixelRatio);
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;   // keeps true, saturated hues (like the clip)
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#b9dcef', 90, 330);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 1200);
const hemi = new THREE.HemisphereLight('#bfe3ff', '#d49a52', 1.15);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffe2b0', 3.1);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(MOBILE ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 26, bottom: -14, near: 1, far: 90 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight('#fff1d6', 0.9);
scene.add(rim, rim.target);
window.__dbg = { renderer, scene, get: () => ({ state, dist, speed, runT, bridgeOn, bridgeZ, danceT }),
  toBridge: () => { clearItems(); dist = nextBridge - 60; nextSpawn = -dist - 40; segments.forEach((g, k) => placeSegment(g, Math.floor(dist / SEG) + k - 2)); },
  chase: () => { nextChase = 0; }, god: (v) => { window.__god = v; } };

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ------------------------------------------------------------------ procedural textures / meshes
function speckleTexture(base, spot, n = 260, size = 512, maxR = 10) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < n; i++) {
    g.fillStyle = spot; g.globalAlpha = 0.25 + Math.random() * 0.5;
    g.beginPath();
    g.ellipse(Math.random() * size, Math.random() * size, 1 + Math.random() * maxR, 1 + Math.random() * maxR * 0.6,
      Math.random() * 3, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

const PEEL_HALF = [[0, 0], [3.4, 0], [3.75, .06], [4.05, .28], [4.25, .62], [4.3, .95], [4.18, 1.18], [3.98, 1.22]];
function peelGeometry(len) {
  const prof = [...PEEL_HALF.slice(1).reverse().map(([x, z]) => [-x, z]), ...PEEL_HALF];
  const pos = [], uv = [], idx = [];
  const acc = [0];
  for (let i = 1; i < prof.length; i++) acc.push(acc[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
  for (let r = 0; r < 2; r++) prof.forEach(([x, y], k) => { pos.push(x, y, -r * len); uv.push(acc[k] / 4, r * len / 4); });
  const n = prof.length;
  for (let k = 0; k < n - 1; k++) idx.push(k, k + 1, n + k + 1, k, n + k + 1, n + k);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function dashesGeometry() {
  const parts = [];
  for (const x of [-LANE_W / 2, LANE_W / 2]) for (let z = 0; z < SEG; z += 3.2)
    parts.push(new THREE.BoxGeometry(0.09, 0.012, 1.4).translate(x, 0.008, -z - 0.7));
  return mergeGeometries(parts);
}
function walksGeometry() {
  return mergeGeometries([-1, 1].map((s) => new THREE.BoxGeometry(4, 0.2, SEG).translate(s * 6.2, -0.08, -SEG / 2)));
}

function bananaGeometry(length = 0.8) {
  const segs = 16, ring = 12, R = length / (110 * Math.PI / 180);
  const pos = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, a = (-55 + 110 * t) * Math.PI / 180;
    const c = new THREE.Vector3(R * Math.sin(a), -R * Math.cos(a) + R, 0);
    const nrm = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0), bi = new THREE.Vector3(0, 0, 1);
    const r = 0.105 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * t)), 0.7) + 0.012;
    for (let k = 0; k < ring; k++) {
      const th = 2 * Math.PI * k / ring;
      const p = c.clone().addScaledVector(nrm, Math.cos(th) * r).addScaledVector(bi, Math.sin(th) * r);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < segs; i++) for (let k = 0; k < ring; k++) {
    const a = i * ring + k, b = i * ring + (k + 1) % ring;
    idx.push(a, b, b + ring, a, b + ring, a + ring);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals(); g.center();
  return g;
}

const M = {
  flesh: new THREE.MeshStandardMaterial({ map: speckleTexture('#e6b86c', '#cf9443', 380, 512, 12), roughness: 0.62 }),
  lane: new THREE.MeshStandardMaterial({ color: '#d7943a', roughness: 0.7 }),
  walk: new THREE.MeshStandardMaterial({ roughness: 0.85 }),
  ground: new THREE.MeshStandardMaterial({ roughness: 0.95 }),
  gold: new THREE.MeshStandardMaterial({ color: '#ffc21a', emissive: '#ff9900', emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.35 }),
  sea: new THREE.MeshStandardMaterial({ color: '#19c2d6', roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.92 }),
};

// ------------------------------------------------------------------ asset loading
const loader = new GLTFLoader();
const ASSETS = {};
const BASE = ['rob', 'cop', 'bridge'];
function trackAssets(id) {
  const t = TRACKS[id], s = new Set();
  t.rows.forEach((r) => r.kinds.forEach((k) => s.add(k)));
  Object.values(t.obs).forEach((o) => s.add(o[0]));
  return [...s];
}
function loadGLB(name, onProgress) {
  if (ASSETS[name]) return Promise.resolve(ASSETS[name]);
  return new Promise((res, rej) => loader.load(`assets/${name}.glb`, (g) => { ASSETS[name] = g; onProgress && onProgress(); res(g); }, undefined, rej));
}
function loadMany(names, bar) {
  let n = 0;
  return Promise.all(names.map((nm) => loadGLB(nm, () => { n++; if (bar) bar.style.width = `${100 * n / names.length}%`; })));
}

// normalise a GLB scene: centred on X/Z, feet at y=0, given size on an axis
function normalised(src, size, axis = 'y', skinned = false) {
  const obj = skinned ? SkeletonUtils.clone(src) : src.clone(true);
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  const d = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const ref = axis === 'long' ? Math.max(d.x, d.z) : d[axis];
  const s = size / ref;
  const inner = new THREE.Group(); inner.add(obj);
  obj.position.set(-c.x, -box.min.y, -c.z);
  inner.scale.setScalar(s);
  const outer = new THREE.Group(); outer.add(inner);
  outer.userData.dims = d.clone().multiplyScalar(s);
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = !skinned; } });
  return outer;
}
const PROTOS = {};
function proto(name, size, axis) {
  const key = `${name}_${size}_${axis}`;
  if (!PROTOS[key]) PROTOS[key] = normalised(ASSETS[name].scene, size, axis);
  return PROTOS[key];
}
const make = (name, size, axis = 'y') => { const p = proto(name, size, axis); const o = p.clone(true); o.userData.dims = p.userData.dims; return o; };

// unit-size prop as a list of {geometry (baked), material} parts for instancing
const PARTS = {};
function propParts(name, axis = 'y') {
  const key = name + axis;
  if (PARTS[key]) return PARTS[key];
  const root = normalised(ASSETS[name].scene, 1, axis);
  root.updateMatrixWorld(true);
  const parts = [];
  root.traverse((o) => { if (o.isMesh) parts.push({ geometry: o.geometry.clone().applyMatrix4(o.matrixWorld), material: o.material }); });
  return (PARTS[key] = parts);
}

// ------------------------------------------------------------------ world: road segments + instanced decor
const world = new THREE.Group(); scene.add(world);
const segments = [];
let decor = null;    // {meshes: {kind: [InstancedMesh]}, quota: {kind: n}}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const rowSides = (r) => r.sides || [-1, 1];
const rowSlots = (r) => rowSides(r).length * Math.ceil((SEG - (r.offset || 0)) / r.step);

function buildDecor(track) {
  if (decor) for (const list of Object.values(decor.meshes)) list.forEach((m) => { world.remove(m); m.dispose(); });
  // one InstancedMesh set per (row, kind): near rows cast shadows, far rows don't (cheap shadow pass)
  const quota = {}, meshes = {};
  track.rows.forEach((r, ri) => {
    for (const k of r.kinds) {
      const key = ri + ':' + k, q = rowSlots(r);
      quota[key] = q;
      meshes[key] = propParts(k, r.axis || 'y').map(({ geometry, material }) => {
        const im = new THREE.InstancedMesh(geometry, material, q * NSEG);
        im.castShadow = r.x[0] < 12; im.receiveShadow = r.x[0] < 25; im.frustumCulled = false;
        world.add(im); return im;
      });
    }
  });
  decor = { meshes, quota };
}
function placeDecor(slot, z0) {
  const next = {};
  const set = (k, mat) => {
    const i = slot * decor.quota[k] + (next[k] = (next[k] || 0) + 1) - 1;
    decor.meshes[k].forEach((im) => im.setMatrixAt(i, mat));
  };
  for (const [ri, r] of track.rows.entries()) for (const s of rowSides(r)) for (let z = r.offset || 0; z < SEG; z += r.step) {
    const k = ri + ':' + r.kinds[Math.floor(Math.random() * r.kinds.length)];
    if (Math.random() > (r.prob ?? 1)) { set(k, ZERO); continue; }
    const size = rnd(...r.size), x = s * rnd(...r.x);
    const ry = r.face === 'side' ? s * Math.PI / 2 + rnd(-0.1, 0.1) : r.face === 'lamp' ? (s > 0 ? 0 : Math.PI)
      : r.face === 'rand' ? rnd(0, 6.28) : 0;
    _p.set(x, 0, z0 - z - rnd(-0.8, 0.8)); _q.setFromEuler(_e.set(0, ry, 0)); _s.setScalar(size);
    set(k, _m.compose(_p, _q, _s));
  }
  for (const k in decor.quota) while ((next[k] || 0) < decor.quota[k]) set(k, ZERO);
  for (const list of Object.values(decor.meshes)) list.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
}
let roadGeo, dashGeo, walkGeo;
function buildSegments() {
  roadGeo = peelGeometry(SEG); dashGeo = dashesGeometry(); walkGeo = walksGeometry();
  for (let k = 0; k < NSEG; k++) {
    const g = new THREE.Group();
    const road = new THREE.Mesh(roadGeo, M.flesh); road.receiveShadow = true;
    const dash = new THREE.Mesh(dashGeo, M.lane); dash.receiveShadow = true;
    const walk = new THREE.Mesh(walkGeo, M.walk); walk.receiveShadow = true;
    g.add(road, dash, walk); g.userData.slot = k;
    segments.push(g); world.add(g);
  }
}
function placeSegment(g, i) {
  g.position.z = -i * SEG; g.userData.index = i;
  placeDecor(g.userData.slot, -i * SEG);
}

// ------------------------------------------------------------------ environment per track
let ground, sea, backdrop, backdrop2, bubbles, track = TRACKS.city, trackId = 'city';
const texCache = {};
function bgTexture(file) {
  if (!texCache[file]) { const t = new THREE.TextureLoader().load('assets/' + file); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache[file] = t; }
  return texCache[file];
}
function buildEnvironment() {
  ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), M.ground);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.1; ground.receiveShadow = true; scene.add(ground);
  sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 1400), M.sea);
  sea.rotation.x = -Math.PI / 2; sea.position.set(363, -0.05, 0); scene.add(sea);
  const H = 330, W = H * 2.36;
  const bm = new THREE.MeshBasicMaterial({ fog: false, toneMapped: false });
  backdrop = new THREE.Mesh(new THREE.PlaneGeometry(W, H), bm); backdrop.renderOrder = -1; scene.add(backdrop);
  backdrop2 = backdrop.clone(); backdrop2.rotation.y = Math.PI; scene.add(backdrop2);
  // underwater bubbles
  const N = 500, bp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) bp.set([rnd(-30, 30), rnd(0, 18), rnd(-60, 20)], i * 3);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 4, 32, 32, 30);
  gr.addColorStop(0, 'rgba(255,255,255,0.05)'); gr.addColorStop(0.75, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.9, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  bubbles = new THREE.Points(bg, new THREE.PointsMaterial({ size: 0.35, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  scene.add(bubbles);
  buildSegments();
}
function applyTrack(id) {
  trackId = id; track = TRACKS[id];
  scene.background = new THREE.Color(track.sky);
  scene.fog.color.set(track.fog[0]); scene.fog.near = track.fog[1]; scene.fog.far = track.fog[2];
  hemi.color.set(track.hemi[0]); hemi.groundColor.set(track.hemi[1]); hemi.intensity = track.hemi[2];
  sun.color.set(track.sun[0]); sun.intensity = track.sun[1];
  M.ground.map?.dispose(); M.ground.map = speckleTexture(track.ground[0], track.ground[1], 500, 512, 14); M.ground.map.repeat.set(60, 60); M.ground.needsUpdate = true;
  M.walk.map?.dispose(); M.walk.map = speckleTexture(track.walk[0], track.walk[1], 300); M.walk.map.repeat.set(1, 12); M.walk.needsUpdate = true;
  backdrop.material.map = bgTexture(track.bg); backdrop.material.needsUpdate = true;
  sea.visible = !!track.sea; bubbles.visible = !!track.bubbles;
  buildDecor(track);
  clearItems();
  segments.forEach((g, k) => placeSegment(g, k - 2));
  $('trackName').textContent = T('t_' + trackId);
}

// ------------------------------------------------------------------ characters
let rob, robMixer, robActs = {}, robAction = null;
function buildRob() {
  rob = normalised(ASSETS.rob.scene, ROB_H, 'y', true);
  rob.userData.model = rob.children[0];
  rob.children[0].rotation.y = Math.PI;          // face the running direction (-Z)
  scene.add(rob);
  robMixer = new THREE.AnimationMixer(rob.children[0].children[0]);
  for (const clip of ASSETS.rob.animations) robActs[clip.name.replace(/^.*\|/, '')] = robMixer.clipAction(clip);
}
function play(name, { once = false, fade = 0.15, speed = 1, dur = null } = {}) {
  const a = robActs[name]; if (!a) return;
  a.reset(); a.enabled = true;
  a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
  a.clampWhenFinished = once;
  a.timeScale = dur ? a.getClip().duration / dur : speed;
  if (robAction && robAction !== a) a.crossFadeFrom(robAction, fade, false);
  a.play(); robAction = a;
}
const cops = [];
// where each cop stands around Rob during the bridge dance (dx, dz) and where it walks in from
const RING = [[-2.0, 0.7], [2.0, 0.7], [0, -2.6], [-2.1, -1.4], [2.1, -1.4]];
const RING_FROM = [null, null, [0, -16], [-2.6, -13], [2.6, -12]];
function buildCops() {
  for (let i = 0; i < 5; i++) {
    const c = normalised(ASSETS.cop.scene, 1.35, 'y', true);
    c.children[0].rotation.y = Math.PI;
    const mixer = new THREE.AnimationMixer(c.children[0].children[0]);
    const acts = {};
    for (const clip of ASSETS.cop.animations) acts[clip.name.replace(/^.*\|/, '')] = mixer.clipAction(clip);
    c.userData = { ...c.userData, mixer, acts, off: [-1.3, 1.3, 0, -2.3, 2.3][i], back0: [5.5, 6.5, 8, 10, 11][i], cur: null, mode: 'chase' };
    copPlay(c, 'Run');
    scene.add(c); cops.push(c);
  }
}
function copPlay(c, name, once = false) {
  const a = c.userData.acts[name]; if (!a || c.userData.cur === a) return;
  a.reset(); a.timeScale = 1; a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = once;
  if (c.userData.cur) a.crossFadeFrom(c.userData.cur, 0.15, false);
  a.play(); c.userData.cur = a;
}

// ------------------------------------------------------------------ obstacles & pickups
const items = [];   // obstacles {obj, z, lane, type, h}
const bananaGeo = bananaGeometry();
const BMAX = 160;
const bananaIM = new THREE.InstancedMesh(bananaGeo, M.gold, BMAX);
bananaIM.castShadow = true; bananaIM.frustumCulled = false; world.add(bananaIM);
const bananas = [];  // {z, lane, y, got, t, slot}
const freeSlots = [...Array(BMAX).keys()];
for (let i = 0; i < BMAX; i++) bananaIM.setMatrixAt(i, ZERO);

function spawnObstacle(type, lane, z) {
  const [name, size, axis, mode] = track.obs[type === 'jump3' ? 'jump' : type];
  let o, h;
  if (type === 'jump') { o = make(name, size, axis); o.position.set(LANES[lane], 0, z); h = o.userData.dims.y; }
  else if (type === 'jump3') {
    o = new THREE.Group(); for (const x of LANES) { const c = make(name, size, axis); c.position.x = x; o.add(c); h = c.userData.dims.y; }
    o.position.set(0, 0, z);
  } else if (type === 'slide') {
    if (mode === 'perLane') {   // floating things (jellyfish): one per lane, bottom at 1.0 m
      o = new THREE.Group();
      for (const x of LANES) { const c = make(name, size, axis); c.position.set(x, 1.0, 0); c.userData.bob = Math.random() * 6; o.add(c); }
    } else { o = make(name, size, axis); o.scale.y = 1.9 / o.userData.dims.y; }
    o.position.set(0, 0, z);
  } else {
    o = make(name, size, axis);
    const d = o.userData.dims; if (d.x > d.z) o.rotation.y = Math.PI / 2;
    o.position.set(LANES[lane], 0, z);
  }
  world.add(o); items.push({ obj: o, z, lane, type, h });
}
function spawnBananas(lane, z0, n = 6, arc = false) {
  for (let k = 0; k < n && freeSlots.length; k++) {
    const y = arc ? 0.9 + 2.0 * Math.sin(Math.PI * k / (n - 1)) : 0.9;
    bananas.push({ z: z0 - k * 2.6, lane, y, got: false, t: 0, slot: freeSlots.pop() });
  }
}
// ------------------------------------------------------------------ banana bridge
let bridge, bridgeZ = 0, bridgeOn = false, bridgeDone = false, nextBridge = BRIDGE_FIRST;
function buildBridge() {
  bridge = normalised(ASSETS.bridge.scene, BRIDGE_LEN, 'long');
  bridge.rotation.y = Math.PI / 2;                       // long axis along the road
  bridge.scale.set(1, BRIDGE_FLAT, BRIDGE_WIDEN);
  bridge.position.y = -bridge.userData.dims.y * 0.445 * BRIDGE_FLAT;   // deck ends level with the road (bunches hang below)
  bridge.visible = false; world.add(bridge);
}
// deck height above the road at world z (arched: 0 at the ends, BRIDGE_RISE in the middle)
function deckH(z) {
  if (!bridgeOn) return 0;
  const f = (bridgeZ + BRIDGE_LEN / 2 - z) / BRIDGE_LEN;
  return BRIDGE_RISE * Math.max(0, 1 - ((f - 0.5) / 0.4) ** 2);
}
const bridgeAt = () => -nextBridge;   // world z of the next bridge centre

let nextSpawn = -60, safeLane = 1;
function spawnAhead(robZ) {
  if (!bridgeOn && bridgeAt() > robZ - 230) {
    bridgeZ = bridgeAt(); bridgeOn = true; bridgeDone = false;
    bridge.position.z = bridgeZ; bridge.visible = true;
  }
  while (nextSpawn > robZ - 220) {
    const z = nextSpawn, r = Math.random(), lane = Math.floor(Math.random() * 3);
    const bz = bridgeAt();
    if (z < bz + BRIDGE_LEN / 2 + 35 && z > bz - BRIDGE_LEN / 2 - 25) { nextSpawn = bz - BRIDGE_LEN / 2 - 25; continue; }
    if (r < 0.22) { spawnObstacle('jump', lane, z); spawnBananas(lane, z + 6, 5, true); spawnBananas((lane + 1) % 3, z + 10, 5); }
    else if (r < 0.36) { spawnObstacle('jump3', 0, z); spawnBananas(safeLane, z + 6, 5, true); }
    else if (r < 0.52) { spawnObstacle('slide', 0, z); spawnBananas(safeLane, z + 12, 4); }
    else if (r < 0.80) {
      spawnObstacle('lane', lane, z);
      const other = (lane + 1 + Math.floor(Math.random() * 2)) % 3; spawnBananas(other, z + 8, 6); safeLane = other;
      if (Math.random() < 0.4) spawnObstacle('lane', 3 - lane - other, z - 14);
    } else spawnBananas(Math.floor(Math.random() * 3), z, 8);
    nextSpawn -= rnd(26, 40) * Math.min(1.6, 0.75 + speed / 30);
  }
}
function clearItems() {
  for (const it of items) world.remove(it.obj); items.length = 0;
  for (const b of bananas) { bananaIM.setMatrixAt(b.slot, ZERO); freeSlots.push(b.slot); } bananas.length = 0;
  bananaIM.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ game state & input
let state = 'loading', speed = START_SPEED, dist = 0, nb = 0, bonus = 0;
let lane = 1, x = 0, y = 0, vy = 0, sliding = 0, inAir = false, flipped = false, overT = 0;
const bestKey = () => 'brr_best_' + trackId;
// music: starts at 50 %, slider + mute button; goes through a Web Audio gain (iPhones ignore audio.volume)
const song = $('song');
const savedVol = (() => { try { return localStorage.getItem('brr_vol'); } catch (e) { return null; } })();
let musicVol = savedVol === null ? 0.5 : +savedVol / 100, musicDuck = 1, muted = false, musicGain = null;
function applyMusic() {
  const v = muted ? 0 : musicVol * musicDuck;
  if (musicGain) { musicGain.gain.value = v; song.volume = 1; } else song.volume = v;
  $('mute').textContent = muted || musicVol === 0 ? '🔇' : '🔊';
}
function connectMusic() {
  if (musicGain || !actx) return;
  try { const src = actx.createMediaElementSource(song); musicGain = actx.createGain(); src.connect(musicGain).connect(actx.destination); } catch (e) {}
}

function setLane(d) { if (state !== 'run') return; lane = Math.max(0, Math.min(2, lane + d)); }
function jump() {
  if (state === 'dance') { if (danceT >= DANCE_T) escapeBridge(); return; }
  if (state !== 'run') return;
  if (!inAir) { vy = JUMP_V; inAir = true; flipped = false; sliding = 0; play('Jump', { once: true, dur: 0.75 }); }
  else if (!flipped) { flipped = true; vy = Math.max(vy, JUMP_V * 0.75); play('Backflip', { once: true, fade: 0.08, dur: 0.95 }); toast(T('flip')); bonus += 50; }
}
function slide() {
  if (state !== 'run') return;
  if (inAir) { vy = Math.min(vy, -18); return; }
  sliding = 0.8; play('Slide', { once: true, fade: 0.08, dur: 0.8 });
}
addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'a', 'A'].includes(e.key)) setLane(-1);
  else if (['ArrowRight', 'd', 'D'].includes(e.key)) setLane(1);
  else if (['ArrowUp', 'w', 'W', ' '].includes(e.key)) { e.preventDefault(); jump(); }
  else if (['ArrowDown', 's', 'S'].includes(e.key)) slide();
  else if (e.key === 'Enter' && state !== 'run' && state !== 'loading') start();
});
let tx = 0, ty = 0;
addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', (e) => {
  if (state === 'dance') { jump(); return; }
  if (state !== 'run') return;
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) { jump(); return; }
  if (Math.abs(dx) > Math.abs(dy)) setLane(dx > 0 ? 1 : -1); else if (dy < 0) jump(); else slide();
});
$('play').onclick = start; $('again').onclick = start;
$('menu').onclick = () => showMenu();
// language switcher (top corner on the menu / game-over screens)
for (const [code, label] of LANGS) $('lang').add(new Option(label, code));
$('lang').value = lang; setLang(lang);
$('lang').onchange = (e) => {
  setLang(e.target.value);
  if (track) $('trackName').textContent = T('t_' + trackId);
  if (state === 'start') refreshPicker();
  else if (state === 'over') $('overStats').innerHTML = T('stats', { nb, score: Math.floor(dist) + nb * 10 + bonus, track: T('t_' + trackId), best: store.get(bestKey()) });
};
$('lang').addEventListener('keydown', (e) => e.stopPropagation());   // arrow keys pick a language, not a lane
$('mute').onclick = () => { muted = !muted; applyMusic(); };
$('vol').value = Math.round(musicVol * 100);
$('vol').oninput = (e) => { musicVol = e.target.value / 100; muted = false; store.set('brr_vol', e.target.value); applyMusic(); };
// touching the music controls must not jump / change lane
for (const ev of ['touchstart', 'touchend', 'keydown']) $('audio').addEventListener(ev, (e) => e.stopPropagation());
applyMusic();

// track picker
function buildPicker() {
  const box = $('tracks');
  for (const id of TRACK_ORDER) {
    const t = TRACKS[id], b = document.createElement('button');
    b.className = 'track'; b.dataset.id = id;
    b.innerHTML = `<img src="assets/thumb_${id}.jpg" alt=""><span data-i18n="t_${id}">${T('t_' + id)}</span><small id="best_${id}"></small>`;
    b.onclick = () => selectTrack(id);
    box.appendChild(b);
  }
}
function refreshPicker() {
  document.querySelectorAll('.track').forEach((b) => b.classList.toggle('on', b.dataset.id === trackId));
  for (const id of TRACK_ORDER) { const v = store.get('brr_best_' + id); $('best_' + id).textContent = v ? T('best', { v }) : ''; }
}
async function selectTrack(id) {
  if (id === trackId && decor) return;
  $('loadingTrack').classList.remove('hidden');
  await loadMany(trackAssets(id));
  applyTrack(id); refreshPicker();
  // compile every obstacle's shaders now (an obstacle appearing mid-run would otherwise stall a frame)
  const warm = new THREE.Group();
  for (const [name, size, axis] of Object.values(track.obs)) warm.add(make(name, size, axis));
  warm.position.set(0, -50, 0); scene.add(warm);
  try { await renderer.compileAsync(scene, camera); } catch (e) {}
  scene.remove(warm);
  $('loadingTrack').classList.add('hidden');
  // warm up the next world in the background
  const nxt = TRACK_ORDER[(TRACK_ORDER.indexOf(id) + 1) % TRACK_ORDER.length];
  loadMany(trackAssets(nxt)).catch(() => {});
}

let toastT = 0;
function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); toastT = 1.1; }

function resetRun() {
  clearItems(); speed = START_SPEED; dist = 0; nb = 0; bonus = 0; lane = 1; x = 0; y = 0; vy = 0; sliding = 0; inAir = false;
  nextSpawn = -60; segments.forEach((g, k) => placeSegment(g, k - 2));
  bridgeOn = false; bridgeDone = false; nextBridge = BRIDGE_FIRST; if (bridge) bridge.visible = false;
  runT = 0; nextFaster = 20; chaseT = 0; nextChase = rnd(14, 22);
  cops.forEach((c) => { const u = c.userData; u.backNow = u.back0; u.mode = 'chase'; c.rotation.y = 0; c.position.y = 0; });
  $('count').className = '';
}

// --- countdown / bridge dance
let danceT = 0, savedSpeed = 0, lastCount = 0;
function showCount(text, go = false) {
  const el = $('count'); el.textContent = text; el.className = ''; void el.offsetWidth; el.className = go ? 'pop go' : 'pop';
}
function startDance() {
  state = 'dance'; danceT = 0; lastCount = 0; savedSpeed = speed; lane = 1; sliding = 0;
  play('Dance', { fade: 0.3 });
  toast(T('dance'));
  const robZ = -dist;
  cops.forEach((c, i) => {
    const u = c.userData; u.mode = 'dance'; u.tgt = RING[i];
    if (RING_FROM[i]) c.position.set(RING_FROM[i][0], 0, robZ + RING_FROM[i][1]);
  });
}
function escapeBridge() {
  state = 'run'; speed = savedSpeed; bridgeDone = true;
  vy = JUMP_V * 1.25; inAir = true; flipped = true;
  play('Backflip', { once: true, fade: 0.06, dur: 1.05 });
  $('count').className = ''; toast(T('bridgeEscaped')); bonus += 200; siren(0.6);
  cops.forEach((c) => { c.userData.mode = 'fallen'; copPlay(c, 'Fall', true); });
}

// --- cops sprint up next to Rob now and then, then he leaves them behind
let runT = 0, nextFaster = 20, chaseT = 0, nextChase = 18;
function siren(len = 1.4) {
  try {
    actx = actx || new AudioContext();
    const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime;
    o.type = 'square';
    for (let k = 0; k < len / 0.35; k++) o.frequency.setValueAtTime(k % 2 ? 620 : 860, t0 + k * 0.35);
    g.gain.setValueAtTime(0.05, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + len);
    o.connect(g).connect(actx.destination); o.start(); o.stop(t0 + len);
  } catch (e) {}
}
function start() {
  resetRun(); state = 'run';
  $('start').classList.add('hidden'); $('over').classList.add('hidden'); $('hud').classList.remove('hidden'); $('audio').classList.remove('hidden');
  $('langBox').classList.add('hidden');
  play('Run', { fade: 0.25 });
  cops.forEach((c) => copPlay(c, 'Run'));
  toast(T('t_' + trackId));
  try { actx = actx || new AudioContext(); actx.resume(); } catch (e) {}   // unlock sound inside the click
  connectMusic(); musicDuck = 1; applyMusic();
  song.currentTime = 0; song.play().catch(() => {});
}
function showMenu() {
  state = 'start'; resetRun(); play('Wave', { fade: 0.2 });
  $('over').classList.add('hidden'); $('hud').classList.add('hidden'); $('start').classList.remove('hidden');
  $('langBox').classList.remove('hidden');
  refreshPicker();
}
function gameOver() {
  state = 'over'; overT = 0;
  const score = Math.floor(dist) + nb * 10 + bonus;
  const best = Math.max(score, store.get(bestKey()));
  store.set(bestKey(), best);
  $('overStats').innerHTML = T('stats', { nb, score, track: T('t_' + trackId), best });
  $('langBox').classList.remove('hidden');
  setTimeout(() => { if (state === 'over') $('over').classList.remove('hidden'); }, 1400);
  play('Wave', { fade: 0.2 });
  musicDuck = 0.55; applyMusic();   // quieter on the game-over screen
}

// ------------------------------------------------------------------ main loop
const clock = new THREE.Clock();
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function update(dt) {
  const t = clock.elapsedTime;
  robMixer.update(dt);
  cops.forEach((c) => c.userData.mixer.update(dt));

  if (state === 'run') {
    runT += dt;
    // keeps getting faster: quick at first, then slower, up to MAX_SPEED (~85 s)
    speed = Math.min(MAX_SPEED, speed + dt * (speed < 24 ? 0.38 : 0.22));
    if (runT > nextFaster && speed < MAX_SPEED) { nextFaster += 20; toast(T('faster')); }
    dist += speed * dt;
    x += (LANES[lane] - x) * Math.min(1, dt * 14);
    const gy = deckH(-dist);
    if (inAir) { vy += GRAV * dt; y += vy * dt; if (y <= gy) { y = gy; vy = 0; inAir = false; play('Run', { fade: 0.12 }); } }
    else y = gy;
    if (sliding > 0) { sliding -= dt; if (sliding <= 0 && !inAir) play('Run', { fade: 0.15 }); }
    if (robActs.Run) robActs.Run.timeScale = 0.9 + speed / 28;
    // bridge: stop in the middle and dance; hide it once far behind
    if (bridgeOn && !bridgeDone && !inAir && -dist <= bridgeZ) startDance();
    if (bridgeOn && -dist < bridgeZ - BRIDGE_LEN / 2 - 70) { bridgeOn = false; bridge.visible = false; nextBridge += BRIDGE_EVERY; }
    // cop chase moments (not near a bridge)
    if (chaseT > 0) {
      chaseT -= dt;
      if (chaseT <= 0) { toast(T('copsEscaped')); bonus += 100; nextChase = runT + rnd(18, 30); }
    } else if (runT > nextChase && Math.abs(-dist - bridgeAt()) > 140) { chaseT = 5; toast(T('copsComing')); siren(); }
  } else if (state === 'dance') {
    danceT += dt;
    x += (0 - x) * Math.min(1, dt * 6);
    y = deckH(-dist);
    const n = Math.ceil(DANCE_T - danceT);   // 3, 2, 1 during the last three seconds
    if (danceT > DANCE_T - 3 && danceT < DANCE_T && n !== lastCount) { lastCount = n; showCount(String(n)); blip(); }
    if (danceT >= DANCE_T && lastCount !== 0) { lastCount = 0; showCount(T('jumpNow'), true); siren(0.5); }
    if (danceT > DANCE_T + JUMP_WINDOW) { toast(T('caught')); gameOver(); }
  }
  const robZ = -dist;
  rob.position.set(x, y, robZ);
  rob.userData.model.rotation.z = state === 'run' ? (LANES[lane] - x) * -0.08 : 0;

  const chasing = state === 'run' && chaseT > 0;
  cops.forEach((c, i) => {
    const u = c.userData;
    if (u.mode === 'dance') {          // walk to a spot around Rob, then keep facing him
      const tx = x + u.tgt[0], tz = robZ + u.tgt[1];
      const dx = tx - c.position.x, dz = tz - c.position.z, d = Math.hypot(dx, dz);
      copPlay(c, 'Walk');
      if (d > 0.08) {
        const st = Math.min(d, dt * 3.4); c.position.x += dx / d * st; c.position.z += dz / d * st;
        c.rotation.y = Math.atan2(-dx, -dz); u.cur.timeScale = 1.2;
      } else { c.rotation.y = Math.atan2(-(x - c.position.x), -(robZ - c.position.z)); u.cur.timeScale = 0.3; }
      c.position.y = deckH(c.position.z);
      return;
    }
    if (u.mode === 'fallen') {         // lie on the bridge until Rob is far ahead, then rejoin the chase
      c.position.y = deckH(c.position.z);
      if (c.position.z - robZ > 45) { u.mode = 'chase'; u.backNow = 28; c.rotation.y = 0; copPlay(c, 'Run'); }
      return;
    }
    let back, cx;
    if (state === 'run') {
      const target = chasing && i < 2 ? (chaseT > 1.6 ? 1.4 : 9) : u.back0 + Math.min(14, dist / 25);
      back = u.backNow + (target - u.backNow) * Math.min(1, dt * (chasing ? 1.6 : 0.8));
      cx = chasing && i < 2 ? x + (i ? 1.75 : -1.75) : x * 0.7 + u.off;
      if (u.cur) u.cur.timeScale = chasing && i < 2 ? 1.5 : 1;
    } else if (state === 'over') {
      back = Math.max(1.6 + i * 0.5, (u.backNow ?? 6) - dt * 9);
      cx = x + [-1.1, 1.1, 0, -2, 2][i];
      if (back <= 1.7 + i * 0.5) copPlay(c, 'Walk');
    } else { back = u.back0; cx = x * 0.7 + u.off; }
    u.backNow = back;
    c.position.x += (cx - c.position.x) * Math.min(1, dt * 5);
    c.position.z = robZ + back; c.position.y = deckH(c.position.z);
  });

  // bananas (instanced)
  for (let i = bananas.length - 1; i >= 0; i--) {
    const b = bananas[i];
    const dz = b.z - robZ;
    if (state === 'run' && !b.got && Math.abs(dz) < 0.9 && b.lane === lane && Math.abs((y + 0.7) - b.y) < 1.2) { b.got = true; nb++; blip(); }
    let s = 0.9, yy = b.y;
    if (b.got) { b.t += dt; s = 0.9 * (1 + b.t * 6); yy += b.t * 4; }
    if (dz > 12 || b.t > 0.2) { bananaIM.setMatrixAt(b.slot, ZERO); freeSlots.push(b.slot); bananas.splice(i, 1); continue; }
    _p.set(LANES[b.lane], yy, b.z); _q.setFromEuler(_e.set(0, t * 3 + b.z, 0)); _s.setScalar(s);
    bananaIM.setMatrixAt(b.slot, _m.compose(_p, _q, _s));
  }
  bananaIM.instanceMatrix.needsUpdate = true;

  if (state === 'run') {
    spawnAhead(robZ);
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i], dz = it.z - robZ;
      if (it.type === 'slide' && it.obj.children[0]?.userData.bob !== undefined)
        it.obj.children.forEach((c) => { c.position.y = 1.0 + Math.sin(t * 2 + c.userData.bob) * 0.12; });
      if (Math.abs(dz) < 0.75) {
        let hit = false;
        if (it.type === 'jump') hit = it.lane === lane && y < it.h * 0.8;
        else if (it.type === 'jump3') hit = y < it.h * 0.8;
        else if (it.type === 'slide') hit = sliding <= 0 && !(y > 2.1);
        else hit = Math.abs(LANES[it.lane] - x) < 1.3 && y < 2.3;
        if (hit && !window.__god) { gameOver(); break; }
      }
      if (dz > 12) { world.remove(it.obj); items.splice(i, 1); }
    }
    for (const g of segments) if (g.position.z - SEG > robZ + 60) {
      placeSegment(g, Math.max(...segments.map((s) => s.userData.index)) + 1);
    }
    $('bcount').textContent = nb;
    $('scount').textContent = Math.floor(dist) + nb * 10 + bonus;
  }

  // camera
  if (state === 'run') {
    camPos.set(x * 0.65, 2.7 + y * 0.35, robZ + 5.6);
    camLook.set(x * 0.5, 1.0 + y * 0.3, robZ - 9);
  } else if (state === 'dance') {   // orbit around the dance, then back behind Rob for the countdown jump
    if (danceT < DANCE_T - 3.2) {
      const a = 0.4 + danceT * 0.75;
      camPos.set(x + Math.sin(a) * 3.7, y + 1.9, robZ + Math.cos(a) * 3.7);
      camLook.set(x, y + 0.7, robZ);
    } else { camPos.set(x, y + 3.1, robZ + 6.4); camLook.set(x, y + 0.9, robZ - 7); }
  } else {   // menu / caught: in front of Rob, see his face (and the cops)
    camPos.set(x + (state === 'start' ? Math.sin(t * 0.25) * 1.2 : 0) + 0.6, 1.5 + y, robZ - 4.6);
    camLook.set(x, 0.85 + y, robZ + 1.2);
    if (state === 'over') overT += dt;
  }
  camera.position.lerp(camPos, state === 'run' ? Math.min(1, dt * 10) : Math.min(1, dt * (state === 'dance' ? 4 : 3)));
  camera.lookAt(camLook);

  sun.position.set(x + 14, 30, robZ + 10); sun.target.position.set(x, 0, robZ - 6);
  rim.position.set(x - 6, 6, robZ - 10); rim.target.position.copy(rob.position);
  ground.position.z = robZ - 300; sea.position.z = robZ - 300;
  backdrop.position.set(0, -14 + 165, robZ - 560);
  backdrop2.position.set(0, -14 + 165, robZ + 560);
  if (bubbles.visible) {
    const p = bubbles.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let by = p.getY(i) + dt * (0.8 + (i % 7) * 0.15), bz = p.getZ(i);
      if (by > 18) by = 0;
      if (bz > robZ + 20) bz -= 80; else if (bz < robZ - 60) bz += 80;
      p.setY(i, by); p.setZ(i, bz);
    }
    p.needsUpdate = true;
  }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); }
}

let actx;
function blip() {
  try {
    actx = actx || new AudioContext();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(880, actx.currentTime);
    o.frequency.exponentialRampToValueAtTime(1760, actx.currentTime + 0.08);
    g.gain.setValueAtTime(0.12, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.15);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.16);
  } catch (e) {}
}

// adaptive resolution: drop pixel ratio when the frame rate sags, raise it back when there is headroom
let fpsT = 0, fpsN = 0;
function adapt(dt) {
  fpsT += dt; fpsN++;
  if (fpsT < 2) return;
  const fps = fpsN / fpsT; fpsT = 0; fpsN = 0;
  const maxPR = Math.min(devicePixelRatio, MAX_PR), minPR = MOBILE ? 0.6 : 0.75;
  if (fps < 48 && pixelRatio > minPR) pixelRatio = Math.max(minPR, pixelRatio - 0.25);
  else if (fps > 58 && pixelRatio < maxPR) pixelRatio = Math.min(maxPR, pixelRatio + 0.25);
  else return;
  renderer.setPixelRatio(pixelRatio); renderer.setSize(innerWidth, innerHeight);
  sun.shadow.mapSize.setScalar(pixelRatio < 1 || MOBILE ? 1024 : 2048); sun.shadow.map?.dispose(); sun.shadow.map = null;
}

function loop() {
  const dt = Math.min(0.05, clock.getDelta());
  if (state !== 'loading') update(dt);
  renderer.render(scene, camera);
  if (!document.hidden) adapt(dt);
  requestAnimationFrame(loop);
}

function hudIcon() {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); r.setSize(76, 76);
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping;
  const s = new THREE.Scene(); s.add(new THREE.HemisphereLight('#fff', '#a66', 2)); const dl = new THREE.DirectionalLight('#fff', 2); dl.position.set(1, 2, 3); s.add(dl);
  const m = new THREE.Mesh(bananaGeo, M.gold); m.rotation.set(0.3, 0.4, 0.2); s.add(m);
  const c = new THREE.PerspectiveCamera(35, 1, 0.1, 10); c.position.set(0, 0, 1.9);
  r.render(s, c); $('bananaIcon').src = r.domElement.toDataURL(); r.dispose();
}

loadMany([...BASE, ...trackAssets('city')], $('bar').firstChild).then(() => {
  buildEnvironment(); buildRob(); buildCops(); buildBridge(); hudIcon(); buildPicker();
  applyTrack('city');
  showMenu();
  $('loading').classList.add('hidden');
  loop();
  loadMany(trackAssets('underwater')).catch(() => {});
}).catch((e) => { $('loading').firstChild.textContent = T('loadErr') + e; console.error(e); });
