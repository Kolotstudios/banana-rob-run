// BANANA ROB RUN - endless 3-lane runner through 4 banana worlds (Three.js)
// Speed: decor + bananas are InstancedMeshes (one draw call per prop part), the road segment is
// 3 merged meshes, adaptive pixel ratio keeps 60 fps on weak GPUs.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LANGS, T, lang, setLang } from './lang.js';
import { unlock, addStat, buildAlbum, confetti, jingle, whoosh, engine } from './fun.js';
import * as meta from './meta.js';
const challenge = meta.challenge;   // ?c=<score>&w=<world> : a friend's score to beat

// ------------------------------------------------------------------ config
const LANE_W = 2.2, LANES = [-LANE_W, 0, LANE_W];
const SEG = 50, NSEG = 8;
const ROB_H = 1.3;
const START_SPEED = 13, MAX_SPEED = 36;
// a new speed level every 30 s of running
const LEVEL_EVERY = 30, LEVEL_SPEEDS = [13, 17, 21, 25, 28.5, 32, 34.5, 36];
// timeline (seconds of running): first dance bridge at ~1 min, the motorbike at ~1.5 min
// (planned ~250 m ahead: the bridge is reached ~16 s after, the bike ~9 s after)
const BRIDGE_AFTER = 44, BRIDGE_GAP = 75;
const BIKE_AFTER = 82, BIKE_GAP = 55, BIKE_RIDE = 30, BIKE_BOOST = 5;
// power-ups: seconds they last
const POWER = { speed: { t: 5, c: '#38d7ff', icon: '🚀' }, magnet: { t: 10, c: '#ff4d4d', icon: '🧲' }, gold: { t: 10, c: '#ffd21f', icon: '✨' } };
// banana bridge event: Rob stops on the bridge, dances 7 s while the cops surround him, then jumps over them on "GO"
// model is stretched: wider deck (room for 3 lanes + cops), lower rails (Rob is small)
const BRIDGE_LEN = 30, BRIDGE_WIDEN = 1.6, BRIDGE_FLAT = 0.7, BRIDGE_RISE = 0.113 * (30 / 1.902) * 0.7;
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
// Lite mode for weak phones. It only removes costs the eye barely notices: houses and far trees stop casting shadows
// (Rob, cops, obstacles and roadside trees still do), the cops behind animate at half rate, and the sharpness cap
// is 1.0 instead of 1.25. Colours, lighting, decor density and models stay the same. Turns on at start for
// low-core/low-memory phones, or mid-run when the frame rate is still low at resolution 1.0. ?lite / ?full force it for testing.
const QS = new URLSearchParams(location.search);
const WEAK = MOBILE && ((navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4));
let LITE = QS.has('lite') || (WEAK && !QS.has('full'));
let MAX_PR = MOBILE ? (LITE ? 1 : 1.25) : 1.5;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let pixelRatio = Math.min(devicePixelRatio, MOBILE ? 1 : 1.5);
renderer.setPixelRatio(pixelRatio);
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;   // keeps true, saturated hues (like the clip)
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = MOBILE ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;   // soft PCF = many more texture taps per pixel on phones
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
window.__dbg = { renderer, scene, get: () => ({ state, dist, speed, vel, level, runT, bridgeOn, bridgeZ, danceT, riding, rideT,
    bikeLane: bikeItem?.lane, dancerState, dancerLane, lane, active: { ...active } }),
  lane: (l) => { lane = l; }, pw: () => powerUps.map((p) => [p.kind, p.lane, p.z]), pose: (o) => { Object.assign(POSE_RIDE, o); }, cam: () => camera,
  toBridge: () => { nextBridgeT = 0; },
  chase: () => { nextChase = 0; }, god: (v) => { window.__god = v; },
  bike: () => { nextBikeT = 0; nextBridgeT = Math.max(nextBridgeT, runT + 200); },
  power: (k) => givePower(k), time: (s) => { runT = s; }, over: () => state === 'run' && gameOver(), lite: () => LITE, enableLite: () => enableLite() };

// ?capture : no realtime loop; scripts/ad capture drives the game frame by frame (see scripts/capture_server.py)
const CAPTURE = new URLSearchParams(location.search).has('capture');
let simT = 0, autopilot = false;
addEventListener('resize', () => {
  if (CAPTURE) return;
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
const BASE = ['rob', 'cop', 'bridge', 'motorcycle', 'dancer'];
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
        im.userData.nearX = r.x[0];
        im.castShadow = r.x[0] < (LITE ? 8 : 12); im.receiveShadow = r.x[0] < 25; im.frustumCulled = false;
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

// --- hand-made poses on the (Meshy) skeleton: rest pose * small rotation per bone
function skeletonOf(root) {
  const b = {}; root.traverse((o) => { if (o.isBone) b[o.name] = { bone: o, rest: o.quaternion.clone() }; });
  // hip height above the feet in the rest pose: a sitting character is lowered by this so the hips meet the seat
  root.updateMatrixWorld(true);
  const v = new THREE.Vector3(); b.Hips.bone.getWorldPosition(v); b.hipY = v.y - root.position.y;
  Object.defineProperty(b, 'hipY', { enumerable: false });
  return b;
}
const _pq = new THREE.Quaternion(), _pe = new THREE.Euler();
function applyPose(sk, pose) {
  for (const n in sk) {
    const p = pose[n], s = sk[n];
    if (p) s.bone.quaternion.copy(s.rest).multiply(_pq.setFromEuler(_pe.set(p[0], p[1], p[2])));
    else s.bone.quaternion.copy(s.rest);
  }
}
// sitting on the motorbike, hands on the handlebar (tuned by eye in the preview)
const POSE_RIDE = {
  LeftUpLeg: [-1.45, 0, -0.12], RightUpLeg: [-1.45, 0, 0.12], LeftLeg: [1.5, 0, 0], RightLeg: [1.5, 0, 0],
  LeftFoot: [-0.3, 0, 0], RightFoot: [-0.3, 0, 0],
  Spine01: [0.22, 0, 0], Spine: [0.1, 0, 0],
  LeftArm: [0.9, 0, 0.55], RightArm: [0.9, 0, -0.55], LeftForeArm: [0.35, 0, 0.2], RightForeArm: [0.35, 0, -0.2],
};
const POSE_DUCK = { ...POSE_RIDE, Spine01: [0.7, 0, 0], Spine: [0.35, 0, 0], neck: [-0.5, 0, 0] };
// the dancer behind Rob: sits, one arm waving (animated in update)
const POSE_PASSENGER = {
  LeftUpLeg: [-1.4, 0, -0.25], RightUpLeg: [-1.4, 0, 0.25], LeftLeg: [1.45, 0, 0], RightLeg: [1.45, 0, 0],
  LeftArm: [0.6, 0, 0.5], RightArm: [0, 0, -2.2], RightForeArm: [0, 0, -0.6],
};

// --- Rob's banana motorbike (refs/motorcycle.png -> Meshy model): rideG = bike + rider + passenger
const BIKE_LEN = 1.85, SEAT = { y: 0.42, z: 0.12 };
let rideG, bikeItem = null, riding = false, rideT = 0, nextBikeT = BIKE_AFTER, robSk, invT = 0, flipRot = 0, bikeFall = null;
let bikeProto = null;
function bikeModel() {   // normalise once, then cheap clones (shared geometry/materials) so a spawn never stalls
  if (!bikeProto) {
    bikeProto = normalised(ASSETS.motorcycle.scene, BIKE_LEN, 'long');
    bikeProto.children[0].rotation.y = -Math.PI / 2;      // headlight (-X in the model) to the front (-Z)
  }
  const m = bikeProto.clone(true); m.userData.dims = bikeProto.userData.dims;
  return m;
}
function buildBike() {
  robSk = skeletonOf(rob);
  rideG = new THREE.Group(); rideG.add(bikeModel()); rideG.visible = false; scene.add(rideG);
}
// --- the hula dancer who waits by the road while Rob rides
let dancer, dancerMixer, dancerSk, dancerState = 'none', dancerLane = 1, dancerZ = 0, nextDancerT = 0;
function buildDancer() {
  dancer = normalised(ASSETS.dancer.scene, 1.25, 'y', true);
  dancer.children[0].rotation.y = 0;          // faces the camera / Rob coming towards her
  dancerMixer = new THREE.AnimationMixer(dancer.children[0].children[0]);
  dancerMixer.clipAction(ASSETS.dancer.animations[0]).play();
  dancerSk = skeletonOf(dancer);
  const glow = glowSprite('#ff5ea8'); glow.position.y = 0.6; glow.scale.setScalar(2.6); dancer.add(glow); dancer.userData.glow = glow;
  dancer.visible = false; scene.add(dancer);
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
// ------------------------------------------------------------------ power-ups (turbo banana, banana magnet, golden banana)
const GLOW_MAT = {};   // one texture + material per colour (a new canvas texture per spawn = a GPU upload hitch + a leak)
function glowSprite(color) {
  if (!GLOW_MAT[color]) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, color); gr.addColorStop(0.35, color + '88'); gr.addColorStop(1, color + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    GLOW_MAT[color] = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 });
  }
  const s = new THREE.Sprite(GLOW_MAT[color]);
  s.scale.setScalar(1.8); return s;
}
const PW_MAT = {
  speed: new THREE.MeshStandardMaterial({ color: '#7fe9ff', emissive: '#19b8ff', emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.3 }),
  gold: new THREE.MeshStandardMaterial({ color: '#ffe066', emissive: '#ffb300', emissiveIntensity: 0.9, roughness: 0.12, metalness: 0.9 }),
  red: new THREE.MeshStandardMaterial({ color: '#ff3b3b', emissive: '#a00000', emissiveIntensity: 0.4, roughness: 0.3 }),
  steel: new THREE.MeshStandardMaterial({ color: '#e8eef5', roughness: 0.2, metalness: 0.9 }),
};
function powerMesh(kind) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  if (kind === 'magnet') {          // classic red horseshoe magnet with steel tips (kids read it instantly)
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.13, 14, 28, Math.PI), PW_MAT.red); inner.add(arc);
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 16), PW_MAT.red); leg.position.set(sx * 0.34, -0.15, 0); inner.add(leg);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.14, 16), PW_MAT.steel); tip.position.set(sx * 0.34, -0.37, 0); inner.add(tip);
    }
    inner.scale.setScalar(1.25);
  } else {
    const b = new THREE.Mesh(bananaGeo, PW_MAT[kind]); b.scale.setScalar(1.9); b.rotation.z = 1.25; inner.add(b);   // stands up: not like the normal bananas
    if (kind === 'speed') {          // turbo: two speed rings around the banana
      for (const k of [0, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.55 + k * 0.1, 0.025, 8, 40), PW_MAT.speed); r.rotation.x = Math.PI / 2; r.position.y = -0.15 + k * 0.3; inner.add(r); }
    } else {                         // golden: sparkles
      for (let k = 0; k < 5; k++) {
        const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), PW_MAT.gold); const a = k / 5 * Math.PI * 2;
        s.position.set(Math.cos(a) * 0.6, Math.sin(a * 2) * 0.2, Math.sin(a) * 0.6); inner.add(s);
      }
    }
  }
  g.add(glowSprite(POWER[kind].c));
  inner.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
const PW_PROTO = {};
const powerProto = (kind) => PW_PROTO[kind] || (PW_PROTO[kind] = powerMesh(kind));   // geometry built once per kind
const powerUps = [];   // {obj, z, lane, kind}
let nextPowerT = 8;
function spawnPower(lane, z) {
  const r = Math.random(), kind = r < 0.38 ? 'speed' : r < 0.75 ? 'magnet' : 'gold';
  const obj = powerProto(kind).clone(true); obj.position.set(LANES[lane], 1.15, z); world.add(obj);
  powerUps.push({ obj, z, lane, kind });
}
const active = {};     // kind -> seconds left
let runPowers = 0, shield = 0;
function givePower(kind, label) {
  const first = !active[kind];
  active[kind] = POWER[kind].t;
  toast(label || T({ speed: 'pSpeed', magnet: 'pMagnet', gold: 'pGold' }[kind]));
  whoosh(); jingle([660, 880, 1320], 0.07);
  if (!label) { addStat('powers', kind); runPowers++; mission('powers', runPowers); meta.buzz('power'); }
  if (first) drawPowers();
}
// daily mission progress; toast + confetti the moment it completes
function mission(kind, v) { if (meta.missionReport(kind, v)) { setTimeout(() => { toast(T('missionDone', { n: meta.MISSION_REWARD })); confetti(120); jingle([523, 659, 784, 1047, 1319], 0.08); meta.buzz('win'); }, 600); } }

// ------------------------------------------------------------------ shop cosmetics: magic trail, bike neon glow, Rob's sunglasses
const TRAIL_N = 90;
let trail = null, trailEmit = 0;
function shapeTexture(shape) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 8;
  if (shape === 'star') { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 11 : 26, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); }
  else if (shape === 'heart') { g.beginPath(); g.moveTo(32, 52); g.bezierCurveTo(4, 32, 14, 8, 32, 22); g.bezierCurveTo(50, 8, 60, 32, 32, 52); g.fill(); }
  else if (shape === 'ring') { g.lineWidth = 5; g.beginPath(); g.arc(32, 32, 20, 0, 7); g.stroke(); g.globalAlpha = 0.5; g.beginPath(); g.arc(25, 25, 5, 0, 7); g.fill(); }
  else { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, '#fff'); gr.addColorStop(0.4, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function buildTrail(it) {
  if (trail) { scene.remove(trail.pts); trail.pts.geometry.dispose(); trail.pts.material.map.dispose(); trail.pts.material.dispose(); trail = null; }
  if (!it) return;
  const pos = new Float32Array(TRAIL_N * 3).fill(-999), col = new Float32Array(TRAIL_N * 4);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  const mat = new THREE.PointsMaterial({ size: it.shape === 'dot' ? 0.55 : 0.42, map: shapeTexture(it.shape), vertexColors: true, transparent: true,
    depthWrite: false, fog: false, toneMapped: false });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  trail = { pts, pos, col, life: new Float32Array(TRAIL_N), vel: new Float32Array(TRAIL_N * 3), hue: new Float32Array(TRAIL_N), i: 0,
    base: it.color === 'rainbow' ? null : new THREE.Color(it.color), rise: it.shape === 'ring' ? 1.6 : it.shape === 'dot' ? 1.1 : 0.4 };
}
const _tc = new THREE.Color();
function updateTrail(dt, t, robZ) {
  if (!trail) return;
  const T_ = trail, on = state === 'run' && rob.visible;
  if (on) {
    trailEmit += dt * (vel > 20 ? 70 : 52);
    while (trailEmit >= 1) {
      trailEmit--; const i = T_.i; T_.i = (i + 1) % TRAIL_N;
      T_.pos.set([x + rnd(-0.22, 0.22), y + (riding ? 0.55 : 0.45) + rnd(-0.15, 0.25), robZ + 0.35], i * 3);
      T_.vel.set([rnd(-0.4, 0.4), T_.rise * rnd(0.5, 1.2), rnd(0.5, 1.6)], i * 3);
      T_.life[i] = 1; T_.hue[i] = (t * 0.6 + i * 0.045) % 1;
    }
  }
  for (let i = 0; i < TRAIL_N; i++) {
    let l = T_.life[i];
    if (l <= 0) continue;
    l -= dt * 1.7; T_.life[i] = l;
    if (l <= 0) { T_.pos[i * 3 + 1] = -999; T_.col[i * 4 + 3] = 0; continue; }
    for (let k = 0; k < 3; k++) T_.pos[i * 3 + k] += T_.vel[i * 3 + k] * dt;
    if (T_.base) _tc.copy(T_.base); else _tc.setHSL(T_.hue[i], 1, 0.55);
    T_.col.set([_tc.r, _tc.g, _tc.b, Math.min(1, l * 1.8)], i * 4);
  }
  T_.pts.geometry.attributes.position.needsUpdate = true; T_.pts.geometry.attributes.color.needsUpdate = true;
}
let bikeGlow = null;
function buildBikeGlow(it) {
  if (bikeGlow) { rideG.remove(bikeGlow); bikeGlow = null; }
  if (!it || !rideG) return;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  bikeGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: it.color, transparent: true,
    opacity: 0.9, depthWrite: false, fog: false, toneMapped: false }));
  bikeGlow.rotation.x = -Math.PI / 2; bikeGlow.position.y = 0.04; bikeGlow.renderOrder = 2; rideG.add(bikeGlow);
}
// Rob's sunglasses (canon accessory from the character sheet): two dark rounded lenses + bridge, on the head bone
let glasses = null;
function buildGlasses() {
  const g = new THREE.Group();
  const lensShape = new THREE.Shape(); const w = 0.115, h = 0.075, r = 0.03;
  lensShape.moveTo(-w / 2 + r, -h / 2); lensShape.lineTo(w / 2 - r, -h / 2); lensShape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  lensShape.lineTo(w / 2, h / 2 - r); lensShape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); lensShape.lineTo(-w / 2 + r, h / 2);
  lensShape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); lensShape.lineTo(-w / 2, -h / 2 + r); lensShape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const lensGeo = new THREE.ExtrudeGeometry(lensShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, bevelSegments: 2, curveSegments: 8 });
  const lens = new THREE.MeshStandardMaterial({ color: '#0b0b0f', roughness: 0.08, metalness: 0.7, envMapIntensity: 1.6 });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(lensGeo, lens); m.position.x = s * 0.072; m.rotation.y = s * 0.18; g.add(m); }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.012), lens); bridge.position.set(0, 0.022, 0.006); g.add(bridge);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function attachGlasses() {
  let head = null; rob.traverse((o) => { if (o.isBone && o.name === 'Head') head = o; });
  if (!head) return;
  glasses = buildGlasses();
  head.add(glasses);
  rob.updateMatrixWorld(true);
  const ws = new THREE.Vector3(); head.getWorldScale(ws);
  glasses.scale.setScalar(GLASSES.scale / ws.x);
  glasses.position.set(0, GLASSES.y / ws.y, GLASSES.z / ws.z);
}
const GLASSES = { scale: 1.0, y: 0.1, z: 0.2 };   // world-units offsets from the Head bone (tuned by eye)
function applyCosmetics() {
  const e = meta.equip();
  buildTrail(e.trail);
  buildBikeGlow(e.glow);
  if (!glasses && rob) attachGlasses();
  if (glasses) glasses.visible = e.rob === 'glasses';
}
meta.setOnEquip(() => applyCosmetics());
function drawPowers() {
  $('powers').innerHTML = Object.keys(active).map((k) => `<div class="pw" style="--c:${POWER[k].c}">${POWER[k].icon}<i><u id="pw_${k}"></u></i></div>`).join('');
}
function tickPowers(dt) {
  let changed = false;
  for (const k in active) {
    active[k] -= dt;
    if (active[k] <= 0) { delete active[k]; changed = true; continue; }
    const el = $('pw_' + k); if (el) el.style.width = `${100 * active[k] / POWER[k].t}%`;
  }
  if (changed) drawPowers();
  $('hud').classList.toggle('turbo', !!active.speed);
}

// ------------------------------------------------------------------ banana bridge
// nextBridge = distance of the next bridge centre; 1e9 = none planned yet (planned by time: BRIDGE_AFTER, then BRIDGE_GAP)
let bridge, bridgeZ = 0, bridgeOn = false, bridgeDone = false, nextBridge = 1e9, nextBridgeT = BRIDGE_AFTER;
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
    } else {
      const l = Math.floor(Math.random() * 3); spawnBananas(l, z, 8);
      if (runT > nextPowerT) { spawnPower(l, z - 23); nextPowerT = runT + rnd(11, 18); }
    }
    nextSpawn -= rnd(26, 40) * Math.min(1.6, 0.75 + speed / 30);
  }
}
// keep a stretch of road clear (for the parked motorbike / the waiting dancer) and return its z
function clearStretch(len) { const z = nextSpawn - 12; nextSpawn = z - len; return z; }
function clearItems() {
  for (const it of items) world.remove(it.obj); items.length = 0;
  for (const p of powerUps) world.remove(p.obj); powerUps.length = 0;
  for (const b of bananas) { bananaIM.setMatrixAt(b.slot, ZERO); freeSlots.push(b.slot); } bananas.length = 0;
  bananaIM.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ game state & input
let state = 'loading', speed = START_SPEED, dist = 0, nb = 0, bonus = 0;
let lane = 1, x = 0, y = 0, vy = 0, sliding = 0, inAir = false, flipped = false, overT = 0;
let vel = START_SPEED, level = 0, flips = 0;   // vel = speed + motorbike / turbo boosts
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

function setLane(d) { if (state !== 'run') return; const l = Math.max(0, Math.min(2, lane + d)); if (l !== lane) meta.tutEvent('lane'); lane = l; }
function jump() {
  if (state === 'dance') { if (danceT >= DANCE_T) escapeBridge(); return; }
  if (state !== 'run') return;
  if (!inAir) { vy = JUMP_V; inAir = true; flipped = false; sliding = 0; if (!riding) play('Jump', { once: true, dur: 0.75 }); meta.tutEvent('jump'); }
  else if (!flipped) {
    flipped = true; vy = Math.max(vy, JUMP_V * 0.75);
    if (riding) flipRot = 0.001; else play('Backflip', { once: true, fade: 0.08, dur: 0.95 });
    toast(T('flip')); addBonus(50); meta.buzz('tap');
    if (++flips >= 10) unlock('flip10');
    mission('flips', flips);
  }
}
function slide() {
  if (state !== 'run') return;
  if (inAir) { vy = Math.min(vy, -18); return; }
  sliding = 0.8; if (!riding) play('Slide', { once: true, fade: 0.08, dur: 0.8 });
  meta.tutEvent('slide');
}
const addBonus = (n) => { bonus += n * (active.gold ? 2 : 1); };
addEventListener('keydown', (e) => {
  if (meta.anyModalOpen()) { if (e.key === 'Escape' || e.key === 'Enter') document.querySelectorAll('#album, .modal').forEach((m) => m.classList.add('hidden')); return; }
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
$('albumBtn').onclick = () => { buildAlbum(); $('album').classList.remove('hidden'); };
$('albumClose').onclick = () => $('album').classList.add('hidden');
for (const ev of ['touchstart', 'touchend', 'keydown']) { $('album').addEventListener(ev, (e) => e.stopPropagation()); $('corner').addEventListener(ev, (e) => e.stopPropagation()); }
$('shopBtn').onclick = () => meta.openShop();
$('clipsBtn').onclick = () => meta.openClips();
$('installBtn').onclick = () => meta.install();
$('shareBtn').onclick = async () => {
  const b = $('shareBtn'); if (b.disabled) return; b.disabled = true;
  try { await meta.shareChallenge(snapshot(), lastScore, trackId); } finally { b.disabled = false; }
};
for (const ev of ['touchstart', 'touchend']) $('over').addEventListener(ev, (e) => { if (e.target.closest('button')) e.stopPropagation(); });
meta.initMeta();
// the current 3D frame as a 2D canvas (must be read right after rendering: no preserveDrawingBuffer)
function snapshot() {
  renderer.render(scene, camera);
  const c = document.createElement('canvas'), src = renderer.domElement; c.width = src.width; c.height = src.height;
  c.getContext('2d').drawImage(src, 0, 0); return c;
}
let lastScore = 0;
// language switcher (top corner on the menu / game-over screens)
for (const [code, label] of LANGS) $('lang').add(new Option(label, code));
$('lang').value = lang; setLang(lang);
$('lang').onchange = (e) => {
  setLang(e.target.value);
  if (track) $('trackName').textContent = T('t_' + trackId);
  meta.drawMission(); meta.drawChallenge();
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
    b.innerHTML = `<img src="assets/thumb_${id}.jpg" alt=""><span data-i18n="t_${id}">${T('t_' + id)}</span><small id="best_${id}"></small><div class="lock hidden" id="lock_${id}"></div>`;
    b.onclick = () => (meta.isOpen(id) ? selectTrack(id) : showLock(id));
    box.appendChild(b);
  }
}
function refreshPicker() {
  document.querySelectorAll('.track').forEach((b) => b.classList.toggle('on', b.dataset.id === trackId));
  for (const id of TRACK_ORDER) {
    const v = store.get('brr_best_' + id), open = meta.isOpen(id), u = meta.UNLOCK[id];
    $('best_' + id).textContent = v && open ? T('best', { v }) : '';
    document.querySelector(`.track[data-id="${id}"]`).classList.toggle('locked', !open);
    const l = $('lock_' + id); l.classList.toggle('hidden', open);
    if (!open) l.innerHTML = `<b>🔒</b>${u.score.toLocaleString('en-US')}`;
  }
}
function showLock(id) {
  const u = meta.UNLOCK[id];
  $('lockTitle').textContent = T('lockTitle', { track: T('t_' + id) });
  $('lockBody').innerHTML = T('lockNeed', { score: u.score.toLocaleString('en-US'), from: T('t_' + u.from), best: store.get('brr_best_' + u.from).toLocaleString('en-US') })
    + `<div style="margin-top:8px">${T('lockOr')}</div>`;
  const b = $('lockBuy'); b.textContent = T('lockBuy', { price: u.price }); b.disabled = meta.wallet.n < u.price; b.style.opacity = b.disabled ? 0.5 : 1;
  b.onclick = () => { if (meta.buyWorld(id)) { $('lockBox').classList.add('hidden'); refreshPicker(); selectTrack(id); } };
  $('lockBox').classList.remove('hidden'); meta.buzz('tap');
}
async function selectTrack(id) {
  if (id === trackId && decor) return;
  $('loadingTrack').classList.remove('hidden');
  await loadMany(trackAssets(id));
  applyTrack(id); refreshPicker();
  await warmUp();
  $('loadingTrack').classList.add('hidden');
  // warm up the next world in the background
  const nxt = TRACK_ORDER[(TRACK_ORDER.indexOf(id) + 1) % TRACK_ORDER.length];
  loadMany(trackAssets(nxt)).catch(() => {});
}
// compile every obstacle's shaders now (an obstacle appearing mid-run would otherwise stall a frame)
// + the motorbike, power-ups, glows and dancer that only show up minutes into a run. One real render with them in
// front of the camera (hidden by the loading screen) also compiles the shadow shaders and uploads their textures.
async function warmUp() {
  const warm = new THREE.Group();
  for (const [name, size, axis] of Object.values(track.obs)) warm.add(make(name, size, axis));
  if (ASSETS.motorcycle) warm.add(bikeModel(), glowSprite('#ffd21f'));
  for (const k of ['speed', 'magnet', 'gold']) warm.add(powerProto(k).clone(true));
  warm.children.forEach((c, i) => c.position.set((i % 4 - 1.5) * 1.5, Math.floor(i / 4) * 1.2, 0));
  camera.updateMatrixWorld();
  warm.position.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(8));
  scene.add(warm);
  const dancerWasHidden = dancer && !dancer.visible;
  if (dancerWasHidden) { dancer.visible = true; dancer.position.copy(warm.position); }
  try { await renderer.compileAsync(scene, camera); } catch (e) {}
  renderer.render(scene, camera);
  scene.remove(warm);
  if (dancerWasHidden) dancer.visible = false;
}

let toastT = 0;
function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); toastT = 1.1; }

function resetRun() {
  clearItems(); speed = START_SPEED; dist = 0; nb = 0; bonus = 0; lane = 1; x = 0; y = 0; vy = 0; sliding = 0; inAir = false;
  nextSpawn = -60; segments.forEach((g, k) => placeSegment(g, k - 2));
  bridgeOn = false; bridgeDone = false; nextBridge = 1e9; nextBridgeT = BRIDGE_AFTER; if (bridge) bridge.visible = false;
  runT = 0; chaseT = 0; nextChase = rnd(14, 22);
  vel = START_SPEED; level = 0; flips = 0; nextPowerT = 8; runPowers = 0; shield = 0;
  if (challenge) challenge.beaten = false;
  for (const k in active) delete active[k]; drawPowers(); $('hud').classList.remove('turbo'); $('level').textContent = '';
  if (riding) dismount(false);
  if (bikeItem) { world.remove(bikeItem.obj); bikeItem = null; }
  if (bikeFall) { scene.remove(bikeFall.obj); bikeFall = null; }
  nextBikeT = BIKE_AFTER; invT = 0; flipRot = 0;
  dancerState = 'none'; if (dancer) { scene.attach(dancer); dancer.visible = false; }
  if (rob) rob.visible = true;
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
  $('count').className = ''; toast(T('bridgeEscaped')); addBonus(200); siren(0.6);
  cops.forEach((c) => { c.userData.mode = 'fallen'; copPlay(c, 'Fall', true); });
  confetti(140); unlock('bridge'); meta.buzz('win'); mission('bridge', 1);
}

// --- motorbike: get on, ride (faster, crash = just fall off), pick up the dancer, get off
function mount() {
  world.remove(bikeItem.obj); bikeItem = null;
  riding = true; rideT = BIKE_RIDE; sliding = 0;
  rideG.visible = true; rideG.add(rob); rob.position.set(0, SEAT.y - robSk.hipY + 0.1, SEAT.z); rob.rotation.set(0, 0, 0);
  robMixer.stopAllAction(); robAction = null; applyPose(robSk, POSE_RIDE);
  toast(T('bikeGet')); jingle([392, 523, 659, 784], 0.07, 'square', 0.06); confetti(70);
  unlock('bike'); addBonus(100); meta.buzz('bike'); mission('bike', 1);
  nextDancerT = runT + 3.5;
}
// crash = true: the bike tumbles away and Rob lands running (a short blink of safety)
function dismount(crash) {
  if (!riding) return;
  riding = false; engine(false); flipRot = 0;
  const robWorld = new THREE.Vector3(); rob.getWorldPosition(robWorld);
  scene.add(rob); rob.rotation.set(0, 0, 0);
  if (crash) {
    const obj = bikeModel(); obj.position.copy(rideG.position); scene.add(obj);
    bikeFall = { obj, vy: 7, vx: (Math.random() < 0.5 ? -1 : 1) * 4, t: 0 };
    invT = 2; vy = JUMP_V * 0.8; inAir = true; flipped = true; play('RollFlip', { once: true, fade: 0.05, dur: 0.9 });
    toast(T('bikeLost')); whoosh(false);
  } else if (state === 'run') { vy = JUMP_V * 0.7; inAir = true; flipped = true; play('Jump', { once: true, dur: 0.75 }); toast(T('bikeEnd')); }
  rideG.visible = false; rideG.rotation.set(0, 0, 0);
  nextBikeT = runT + BIKE_GAP;
  if (dancerState === 'ride') {     // she hops off and waves goodbye by the road
    scene.attach(dancer); dancer.rotation.set(0, 0, 0);
    dancer.position.set(LANES[lane] + (lane === 2 ? -1.6 : 1.6), 0, rideG.position.z);
    dancerState = 'bye'; dancerMixer.clipAction(ASSETS.dancer.animations[0]).reset().play();
    if (state === 'run') toast(T('dancerBye'));
  } else if (dancerState === 'wait') dancerState = 'bye';
}

// --- cops sprint up next to Rob now and then, then he leaves them behind
let runT = 0, chaseT = 0, nextChase = 18;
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
  if (!meta.isOpen(trackId)) { showLock(trackId); return; }
  resetRun(); state = 'run';
  $('start').classList.add('hidden'); $('over').classList.add('hidden'); $('hud').classList.remove('hidden'); $('audio').classList.remove('hidden');
  $('langBox').classList.add('hidden'); $('corner').classList.add('hidden');
  document.querySelectorAll('#album, .modal').forEach((m) => m.classList.add('hidden'));
  play('Run', { fade: 0.25 });
  cops.forEach((c) => copPlay(c, 'Run'));
  toast(T('t_' + trackId));
  addStat('worlds', trackId);
  meta.tutStart();
  if (!CAPTURE) {   // boosts bought in the shop: one of each is used now
    const bs = meta.takeBoosts();
    if (bs.includes('b_magnet')) setTimeout(() => state === 'run' && givePower('magnet', T('boostMagnet')), 1300);
    if (bs.includes('b_turbo')) setTimeout(() => state === 'run' && givePower('speed', T('boostTurbo')), bs.includes('b_magnet') ? 2600 : 1300);
    if (bs.includes('b_shield')) { shield = 1; setTimeout(() => state === 'run' && toast(T('boostShield')), 3800); }
  }
  try { actx = actx || new AudioContext(); actx.resume(); } catch (e) {}   // unlock sound inside the click
  connectMusic(); musicDuck = 1; applyMusic();
  song.currentTime = 0; song.play().catch(() => {});
}
function showMenu() {
  state = 'start'; resetRun(); play('Wave', { fade: 0.2 });
  $('over').classList.add('hidden'); $('hud').classList.add('hidden'); $('start').classList.remove('hidden');
  $('langBox').classList.remove('hidden'); $('corner').classList.toggle('hidden', CAPTURE);
  refreshPicker(); meta.drawMission(); meta.drawChallenge(); meta.drawWallet();
}
function gameOver() {
  state = 'over'; overT = 0;
  if (riding) dismount(false);
  engine(false);
  const score = Math.floor(dist) + nb * 10 + bonus;
  const prev = store.get(bestKey());
  const best = Math.max(score, prev);
  store.set(bestKey(), best);
  addStat('bananas', nb); unlock('first');
  if (score > prev && prev > 0) setTimeout(() => confetti(160), 1500);
  lastScore = score; meta.tutStop(); meta.buzz('crash');
  if (!CAPTURE) {
    meta.wallet.add(nb);
    mission('score', score); mission('bananas', nb); mission('level', level + 1);
    const opened = meta.checkUnlocks();
    if (opened.length) setTimeout(() => { toast(T('worldOpen', { track: T('t_' + opened[0]) })); confetti(160); jingle([392, 523, 659, 784, 1047], 0.08); meta.buzz('win'); }, 1700);
  }
  $('runReward').textContent = nb ? T('runReward', { nb }) : '';
  $('corner').classList.toggle('hidden', CAPTURE);
  $('overStats').innerHTML = T('stats', { nb, score, track: T('t_' + trackId), best });
  $('langBox').classList.remove('hidden');
  setTimeout(() => { if (state === 'over') $('over').classList.remove('hidden'); }, 1400);
  play('Wave', { fade: 0.2 });
  musicDuck = 0.55; applyMusic();   // quieter on the game-over screen
}

// ------------------------------------------------------------------ main loop
const clock = new THREE.Clock();
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
let copAcc = 0, copTick = 0;
function update(dt) {
  simT += dt; const t = simT;
  robMixer.update(dt);
  if (state === 'run') meta.tutTick(dt);
  copAcc += dt;
  if (!LITE || (++copTick & 1) === 0) { cops.forEach((c) => c.userData.mixer.update(copAcc)); copAcc = 0; }

  const prevZ = -dist;
  if (state === 'run') {
    runT += dt;
    tickPowers(dt);
    // a new speed level every 30 s (eased in), plus the motorbike / turbo boosts on top
    const lv = Math.min(LEVEL_SPEEDS.length - 1, Math.floor(runT / LEVEL_EVERY));
    if (lv !== level) { level = lv; toast(T('level', { n: lv + 1 })); jingle([523, 659, 784, 1047], 0.08); if (lv + 1 >= 5) unlock('lvl5'); }
    $('level').textContent = '⚡ ' + (level + 1);
    speed = Math.min(MAX_SPEED, speed + (LEVEL_SPEEDS[level] - speed) * Math.min(1, dt * 0.7));
    const boost = (riding ? BIKE_BOOST : 0) + (active.speed ? 12 : 0);
    vel += (speed + boost - vel) * Math.min(1, dt * 3);
    dist += vel * dt;
    x += (LANES[lane] - x) * Math.min(1, dt * 14);
    const gy = deckH(-dist);
    if (inAir) { vy += GRAV * dt; y += vy * dt; if (y <= gy) { y = gy; vy = 0; inAir = false; if (!riding) play('Run', { fade: 0.12 }); } }
    else y = gy;
    if (sliding > 0) { sliding -= dt; if (sliding <= 0 && !inAir && !riding) play('Run', { fade: 0.15 }); }
    if (robActs.Run) robActs.Run.timeScale = 0.9 + vel / 28;
    if (invT > 0) invT -= dt;
    // bridge: planned by time (after 1 min, then every BRIDGE_GAP s), beyond everything already spawned
    if (!bridgeOn && nextBridge > 1e8 && runT >= nextBridgeT && !riding && !bikeItem) nextBridge = -nextSpawn + BRIDGE_LEN / 2 + 40;
    if (bridgeOn && !bridgeDone && !inAir && -dist <= bridgeZ) startDance();
    if (bridgeOn && -dist < bridgeZ - BRIDGE_LEN / 2 - 70) { bridgeOn = false; bridge.visible = false; nextBridge = 1e9; nextBridgeT = runT + BRIDGE_GAP; }
    // cop chase moments (not near a bridge, not while riding: the cops can't keep up with the bike)
    if (chaseT > 0) {
      chaseT -= dt;
      if (chaseT <= 0) { toast(T('copsEscaped')); addBonus(100); nextChase = runT + rnd(18, 30); unlock('chase'); }
    } else if (runT > nextChase && !riding && Math.abs(-dist - bridgeAt()) > 140) { chaseT = 5; toast(T('copsComing')); siren(); }
    // motorbike: parked on the road ahead after 1.5 min, then again BIKE_GAP s after each ride
    if (!riding && !bikeItem && runT >= nextBikeT && nextBridge > 1e8 && !bridgeOn) {
      const z = clearStretch(45), l = Math.floor(Math.random() * 3);
      const obj = new THREE.Group(), m = bikeModel(); obj.add(m);
      const glow = glowSprite('#ffd21f'); glow.position.y = 0.5; glow.scale.setScalar(3.2); obj.add(glow);
      obj.position.set(LANES[l], 0, z); world.add(obj); bikeItem = { obj, z, lane: l, m };
    }
    if (riding) {
      rideT -= dt; engine(true, vel);
      if (rideT <= 0) dismount(false);
    }
    // the dancer waits in a lane while Rob rides; drive into her lane to pick her up
    if (riding && dancerState === 'none' && runT >= nextDancerT && rideT > 9) {
      dancerLane = Math.floor(Math.random() * 3); dancerZ = clearStretch(30);
      scene.attach(dancer); dancer.position.set(LANES[dancerLane], 0, dancerZ); dancer.rotation.set(0, 0, 0);
      dancer.userData.glow.visible = true; dancer.visible = true; dancerState = 'wait';
      dancerMixer.clipAction(ASSETS.dancer.animations[0]).reset().play();
    }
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
  // true when something at world z was passed this frame (works at any frame rate / speed)
  const passed = (z, w) => z <= prevZ + w && z >= robZ - w;
  if (riding) {
    rideG.position.set(x, y, robZ);
    rideG.rotation.z = (LANES[lane] - x) * -0.13;                 // lean into the lane change
    if (flipRot > 0) { flipRot += dt / 0.7; rideG.rotation.x = Math.min(1, flipRot) * Math.PI * 2; if (flipRot >= 1) { flipRot = 0; rideG.rotation.x = 0; } }
    else rideG.rotation.x = inAir ? THREE.MathUtils.clamp(vy * 0.018, -0.3, 0.3) : Math.sin(t * 30) * 0.004;
    applyPose(robSk, sliding > 0 ? POSE_DUCK : POSE_RIDE);
    rob.visible = true;
  } else {
    rob.position.set(x, y, robZ);
    rob.userData.model.rotation.z = state === 'run' ? (LANES[lane] - x) * -0.08 : 0;
    rob.visible = !(invT > 0 && Math.floor(invT * 12) % 2);
  }
  // parked bike ahead: slowly turns on the spot; run into it to ride
  if (bikeItem) {
    bikeItem.m.rotation.y = t * 1.6;
    if (state === 'run' && bikeItem.lane === lane && y < 1.6 && passed(bikeItem.z, 1.2)) mount();
    else if (bikeItem.z - robZ > 10) { world.remove(bikeItem.obj); bikeItem = null; nextBikeT = runT + 12; }
  }
  if (bikeFall) {   // the bike tumbling away after a crash
    const b = bikeFall; b.t += dt; b.vy += GRAV * 0.6 * dt;
    b.obj.position.x += b.vx * dt; b.obj.position.y = Math.max(0, b.obj.position.y + b.vy * dt); b.obj.rotation.z += b.vx * dt * 1.2; b.obj.rotation.x -= dt * 4;
    if (b.t > 1.6) { scene.remove(b.obj); bikeFall = null; }
  }
  // the dancer
  if (dancerState !== 'none') {
    if (dancerState !== 'ride') dancerMixer.update(dt);
    if (dancerState === 'wait') {
      if (riding && lane === dancerLane && passed(dancerZ, 1.4)) {
        dancerState = 'ride'; dancer.userData.glow.visible = false;
        rideG.add(dancer); dancer.position.set(0, SEAT.y - dancerSk.hipY + 0.14, SEAT.z + 0.42); dancer.rotation.set(0, Math.PI, 0);
        toast(T('dancerUp')); addBonus(500); confetti(150); jingle([784, 988, 1175, 1568], 0.08); unlock('dancer'); meta.buzz('win'); mission('dancer', 1);
      } else if (dancerZ - robZ > 2) { dancerState = 'bye'; dancer.userData.glow.visible = false; }
    }
    if (dancerState === 'ride') applyPose(dancerSk, { ...POSE_PASSENGER, RightForeArm: [0, 0, -0.6 + Math.sin(t * 9) * 0.55] });
    if (dancerState === 'bye' && dancer.position.z - robZ > 30) { dancer.visible = false; dancerState = 'none'; nextDancerT = runT + 4; }
  }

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
  const magnet = state === 'run' && (active.magnet || active.speed);
  const collect = () => { nb++; blip(); if (active.gold) bonus += 10; if (nb === 100) unlock('b100'); };
  for (let i = bananas.length - 1; i >= 0; i--) {
    const b = bananas[i];
    if (b.x === undefined) b.x = LANES[b.lane];
    if (magnet && !b.got && b.z - robZ > -26 && b.z - robZ < 2) {     // fly to Rob
      const k = Math.min(1, dt * 7); b.x += (x - b.x) * k; b.y += (y + 0.8 - b.y) * k; b.z += (robZ - b.z) * k; b.mag = true;
      if (Math.hypot(b.x - x, b.z - robZ) < 1.0) { b.got = true; collect(); }
    }
    const dz = b.z - robZ;
    if (state === 'run' && !b.got && !b.mag && b.lane === lane && passed(b.z, 0.9) && Math.abs((y + 0.7) - b.y) < 1.2) { b.got = true; collect(); }
    let s = 0.9, yy = b.y;
    if (b.got) { b.t += dt; s = 0.9 * (1 + b.t * 6); yy += b.t * 4; }
    if (dz > 12 || b.t > 0.2) { bananaIM.setMatrixAt(b.slot, ZERO); freeSlots.push(b.slot); bananas.splice(i, 1); continue; }
    _p.set(b.x, yy, b.z); _q.setFromEuler(_e.set(0, t * 3 + b.z, 0)); _s.setScalar(s);
    bananaIM.setMatrixAt(b.slot, _m.compose(_p, _q, _s));
  }
  bananaIM.instanceMatrix.needsUpdate = true;

  if (state === 'run') {
    spawnAhead(robZ);
    if (autopilot) autoPlay(robZ);
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i], dz = it.z - robZ;
      if (it.type === 'slide' && it.obj.children[0]?.userData.bob !== undefined)
        it.obj.children.forEach((c) => { c.position.y = 1.0 + Math.sin(t * 2 + c.userData.bob) * 0.12; });
      if (it.fly) {      // smashed by the turbo banana: flies off the road
        const f = it.fly; f.vy += GRAV * 0.5 * dt;
        it.obj.position.x += f.vx * dt; it.obj.position.y += f.vy * dt; it.obj.position.z -= dt * 6; it.obj.rotation.x += dt * 7; it.obj.rotation.z += f.vx * dt * 0.6;
        if (it.obj.position.y < -8) { world.remove(it.obj); items.splice(i, 1); }
        continue;
      }
      if (passed(it.z, 0.75)) {
        let hit = false;
        if (it.type === 'jump') hit = it.lane === lane && y < it.h * 0.8;
        else if (it.type === 'jump3') hit = y < it.h * 0.8;
        else if (it.type === 'slide') hit = sliding <= 0 && !(y > 2.1);
        else hit = Math.abs(LANES[it.lane] - x) < 1.3 && y < 2.3;
        if (hit && !window.__god) {
          const fling = () => { it.fly = { vx: (x <= it.obj.position.x ? 1 : -1) * rnd(5, 9), vy: rnd(9, 13) }; };
          if (active.speed) { fling(); addBonus(20); whoosh(false); continue; }
          // first-run tutorial: obstacles bounce off (kids learn without losing); shop shield: one free hit
          if (meta.tutorialActive() && !riding) { fling(); whoosh(false); meta.buzz('pick'); continue; }
          if (shield > 0 && !riding && invT <= 0) { shield = 0; fling(); invT = 1.5; toast(T('shieldSaved')); whoosh(false); meta.buzz('crash'); continue; }
          if (invT > 0) { /* still blinking after a fall */ }
          else if (riding) dismount(true);
          else { gameOver(); break; }
        }
      }
      if (dz > 12) { world.remove(it.obj); items.splice(i, 1); }
    }
    for (let i = powerUps.length - 1; i >= 0; i--) {
      const p = powerUps[i];
      p.obj.children[0].rotation.y = t * 2.4; p.obj.position.y = 1.15 + Math.sin(t * 3 + p.z) * 0.15;
      if (p.lane === lane && passed(p.z, 1.0) && y < 2.6) { givePower(p.kind); world.remove(p.obj); powerUps.splice(i, 1); continue; }
      if (p.z - robZ > 12) { world.remove(p.obj); powerUps.splice(i, 1); }
    }
    for (const g of segments) if (g.position.z - SEG > robZ + 60) {
      placeSegment(g, Math.max(...segments.map((s) => s.userData.index)) + 1);
    }
    $('bcount').textContent = nb;
    const sc = Math.floor(dist) + nb * 10 + bonus;
    $('scount').textContent = sc;
    if (challenge && !challenge.beaten && trackId === challenge.world && sc > challenge.score) {
      challenge.beaten = true; toast(T('chBeaten')); confetti(160); jingle([523, 659, 784, 1047, 1319, 1568], 0.08); meta.buzz('win');
    }
  }

  updateTrail(dt, t, robZ);
  // camera
  if (state === 'run') {
    const back = riding ? 6.3 : 5.6;
    camPos.set(x * 0.65, (riding ? 2.95 : 2.7) + y * 0.35, robZ + back);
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
  const fov = 58 + (state === 'run' ? (active.speed ? 14 : 0) + (riding ? 4 : 0) : 0);
  if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  if (window.__camHook) window.__camHook(camera, { x, y, robZ, state, dt, t, danceT });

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
function enableLite() {   // no shader recompiles here: only shadow casting flags and caps change, so no hitch
  LITE = true; MAX_PR = 1;
  if (decor) for (const list of Object.values(decor.meshes)) list.forEach((im) => { im.castShadow = im.userData.nearX < 8; });
  if (pixelRatio > 1) { pixelRatio = 1; renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight); }
}
// Each change reallocates the canvas (a visible hitch), so: drop only after two slow windows in a row,
// climb only after five fast ones, and stop climbing once we have had to drop twice (no ping-pong on phones).
let fpsT = 0, fpsN = 0, slowN = 0, fastN = 0, drops = 0;
function adapt(dt) {
  if (state !== 'run' && state !== 'dance') { fpsT = 0; fpsN = 0; return; }   // menus/loading are not representative
  fpsT += dt; fpsN++;
  if (fpsT < 1.5) return;
  const fps = fpsN / fpsT; fpsT = 0; fpsN = 0;
  const maxPR = Math.min(devicePixelRatio, MAX_PR), minPR = MOBILE ? 0.6 : 0.75;
  slowN = fps < 50 ? slowN + 1 : 0;
  fastN = fps > 58 ? fastN + 1 : 0;
  // on a phone that is still slow at 1.0, try lite mode first: it keeps the picture sharper than dropping resolution
  if (slowN >= 2 && MOBILE && !LITE && pixelRatio <= 1) { enableLite(); slowN = 0; return; }
  if (slowN >= 2 && pixelRatio > minPR) { pixelRatio = Math.max(minPR, pixelRatio - 0.25); drops++; slowN = 0; }
  else if (fastN >= 5 && drops < 2 && pixelRatio < maxPR) { pixelRatio = Math.min(maxPR, pixelRatio + 0.25); fastN = 0; }
  else return;
  renderer.setPixelRatio(pixelRatio); renderer.setSize(innerWidth, innerHeight);
  const sm = pixelRatio < 1 || MOBILE ? 1024 : 2048;
  if (sun.shadow.mapSize.x !== sm) { sun.shadow.mapSize.setScalar(sm); sun.shadow.map?.dispose(); sun.shadow.map = null; }
}

// autopilot for recording gameplay: dodge what is ahead like a good player
function autoPlay(robZ) {
  const laneBlocked = (l, near, far) => items.some((it) => it.type === 'lane' && it.lane === l && it.z - robZ < -near && it.z - robZ > -far);
  for (const it of items) {
    const ahead = robZ - it.z;
    if (ahead < 0.5) continue;
    if (it.type === 'lane' && it.lane === lane && ahead < 26) {
      const opts = [lane - 1, lane + 1].filter((l) => l >= 0 && l <= 2 && !laneBlocked(l, -2, 30));
      if (opts.length) { const l = opts[Math.floor(Math.random() * opts.length)]; setLane(l - lane); }
    }
    const reach = vel * 0.33;
    if ((it.type === 'jump3' || (it.type === 'jump' && it.lane === lane)) && ahead < reach + 1 && ahead > reach - 3 && !inAir) jump();
    if (it.type === 'slide' && ahead < vel * 0.3 + 0.5 && sliding <= 0 && !inAir) slide();
  }
}
function captureSize(W, H) {
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
}
if (CAPTURE) window.__game = {
  selectTrack, start, showMenu, update, captureSize, renderer, camera, scene,
  render: () => renderer.render(scene, camera),
  set autopilot(v) { autopilot = v; }, get state() { return state; }, get dist() { return dist; },
  toBridge: () => window.__dbg.toBridge(), chase: () => { nextChase = runT; }, jump, setLane, flip: () => { jump(); },
  noChase: () => { nextChase = 1e9; }, get danceT() { return danceT; },
};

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

loadMany([...BASE, ...trackAssets('city')], $('bar').firstChild).then(async () => {
  buildEnvironment(); buildRob(); buildCops(); buildBridge(); buildBike(); buildDancer(); hudIcon(); buildPicker();
  applyCosmetics();
  $('walletIcon').src = $('bananaIcon').src;
  applyTrack('city');
  showMenu();
  await warmUp();
  if (!CAPTURE) {
    if (challenge && challenge.world !== 'city') selectTrack(challenge.world);
    setTimeout(() => meta.dailyGift(), 700);
  }
  $('loading').classList.add('hidden');
  if (CAPTURE) { window.__ready = true; $('start').classList.add('hidden'); $('langBox').classList.add('hidden'); $('corner').classList.add('hidden'); return; }
  loop();
  loadMany(trackAssets('underwater')).catch(() => {});
}).catch((e) => { $('loading').firstChild.textContent = T('loadErr') + e; console.error(e); });
