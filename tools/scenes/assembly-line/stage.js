// Draws the assembly line for render.mjs. window.LINE.init({ size, view, theme }), then window.LINE.frame(t) -> PNG or pixels.
// No glow and no bloom (owner's rule): fire, hot metal and sparks are plain bright texels.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { create, smelt, T } from './scene.js';

// yaw 0 looks at the front, target and height in blocks; offset moves the picture right and down, in blocks
const MID = [9.7, 1.6, 2.2];
export const VIEWS = {
  wide: { yaw: 27, pitch: 32, target: MID, height: 13 },
  early: { yaw: 27, pitch: 31, target: MID, height: 22, offset: [0, -4.2] },
  splash: { yaw: 27, pitch: 31, target: MID, height: 21.6, offset: [4.3, -1.7] },
  title: { yaw: 40, pitch: 30, target: MID, height: 23, offset: [-8.4, 3.8] },
  launcher: { yaw: 36, pitch: 31, target: MID, height: 22.2, offset: [11.2, -3.2] },
  hero: { yaw: 36, pitch: 31, target: MID, height: 17, offset: [7.1, -1.3] },
  tall: { yaw: 40, pitch: 31, target: MID, height: 17, offset: [0, -1.4] },
  login: { yaw: 52, pitch: 31, target: MID, height: 25, offset: [-0.4, -1.8] },
  banner: { yaw: 27, pitch: 29, target: MID, height: 16, offset: [-0.2, 0.5] },
  // close-ups for the launcher's "Did you know?" card
  card_smelter: { yaw: 8, pitch: 24, target: [3.6, 1.6, 0.6], height: 4.8 },
  card_assembler: { yaw: 12, pitch: 24, target: [9.3, 1.6, 0.6], height: 4.4 },
  card_crates: { yaw: -12, pitch: 32, target: [13.8, 1.3, 3.8], height: 3.9 },
};
const THEMES = {
  night: { sky: '#aebfd6', ground: '#4a3d36', hemi: 1.5, key: '#ffeedb', keyI: 3.0, rim: '#7fb0e8', rimI: 1.1, smoke: '#8d8a88', steam: '#dfe5ea' },
  day: { sky: '#eef4fb', ground: '#8f857a', hemi: 2.3, key: '#fff1dc', keyI: 3.3, rim: '#cfe2f7', rimI: 0.7, smoke: '#8f8b88', steam: '#c3ccd6' },
};
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, mod = (v, m) => ((v % m) + m) % m;
let R, scene, cam, L, fx, theme;

async function init(o) {
  const [w, h] = o.size, ss = o.ss || 2; theme = THEMES[o.theme || 'night'];
  R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true });
  R.setPixelRatio(1); R.setSize(w * ss, h * ss, false); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.localClippingEnabled = true; R.toneMapping = THREE.NoToneMapping;
  scene = new THREE.Scene(); const cache = new Map();
  const load = async (n) => { if (!cache.has(n)) cache.set(n, await (await fetch(new URL(`../../../scenes/assembly-line/${n}.bbmodel`, import.meta.url))).json()); return cache.get(n); };
  L = await create(load, { material: { roughness: 0.85, metalness: 0 } }); scene.add(L.root);
  const pit = new THREE.Plane(new THREE.Vector3(0, 1, 0), 15.4 / 16);
  for (const m of L.all) m.root.traverse((n) => { if (!n.isMesh) return; const lit = /flame|^glow|stream|^hot|ember|coals|out_hot|hearth_glow/.test(n.name); n.material = [].concat(n.material).map((q) => { const c = lit ? new THREE.MeshBasicMaterial({ map: q.map }) : q.clone(); if (m.under) { c.clippingPlanes = [pit]; c.clipShadows = true; } return c; }); if (lit) n.castShadow = false; });
  // what a machine swallows is cut at its mouth, along y or along z
  for (const m of [L.M.iron, L.M.ingot]) { m.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e3); m.root.traverse((n) => { if (n.isMesh) for (const q of n.material) q.clippingPlanes = [m.plane]; }); }
  merge(L.root); scene.add(new THREE.HemisphereLight(theme.sky, theme.ground, theme.hemi));
  const c = new THREE.Vector3(MID[0], 0, MID[2]), key = new THREE.DirectionalLight(theme.key, theme.keyI); key.position.set(c.x - 9, 16, c.z + 13); key.target.position.copy(c); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; Object.assign(key.shadow.camera, { left: -14, right: 14, top: 11, bottom: -11, near: 0.5, far: 60 }); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(theme.rim, theme.rimI); rim.position.set(c.x + 14, 7, c.z - 8); scene.add(rim, rim.target); rim.target.position.copy(c);
  const V = { ...VIEWS[o.view || 'wide'], ...o.camera }, yaw = V.yaw * Math.PI / 180, pitch = V.pitch * Math.PI / 180, H = V.height, W = H * w / h, tgt = new THREE.Vector3(...V.target);
  cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 200); cam.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(60).add(tgt); cam.lookAt(tgt);
  const [sx, sy] = [(V.offset || [0, 0])[0], (V.offset || [0, 0])[1]]; cam.left -= sx; cam.right -= sx; cam.top += sy; cam.bottom += sy; cam.updateProjectionMatrix();
  effects(); R.compile(scene, cam); return { T };
}
// one draw call per bone and material instead of six per cube: the frames come out many times faster
function merge(root) {
  const parents = []; root.traverse((n) => { if (n.children.some((c) => c.isMesh)) parents.push(n); });
  for (const p of parents) {
    const buckets = new Map();
    for (const c of p.children.filter((n) => n.isMesh)) {
      c.updateMatrix(); const mats = c.material, geo = c.geometry, groups = geo.groups.length ? geo.groups : [{ start: 0, count: geo.index.count, materialIndex: 0 }];
      for (const g of groups) { const q = mats[g.materialIndex] || mats[0]; if (!q || q.visible === false) continue; const key = [q.type, q.map?.uuid, q.side, q.transparent, q.alphaTest, c.castShadow, c.receiveShadow].join(); const part = geo.clone(); part.setIndex([...geo.index.array.slice(g.start, g.start + g.count)]); part.clearGroups(); part.applyMatrix4(c.matrix); if (!buckets.has(key)) buckets.set(key, { q, c, parts: [] }); buckets.get(key).parts.push(part); }
      p.remove(c);
    }
    for (const { q, c, parts } of buckets.values()) { const m = new THREE.Mesh(mergeGeometries(parts), q); m.castShadow = c.castShadow; m.receiveShadow = c.receiveShadow; p.add(m); }
  }
}
// ------------------------------------------------------------------ smoke, sparks, exhaust: square puffs, a pure function of time
let puffTex; function puffMap() { if (puffTex) return puffTex; const n = 8, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const v = 238 + Math.round(hash(i * 3.7) * 2) * 8; d.set([v, v, v, 255], i * 4); } puffTex = new THREE.DataTexture(d, n, n); puffTex.colorSpace = THREE.SRGBColorSpace; puffTex.needsUpdate = true; return puffTex; }
function pool(n, basic, color) { return Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), basic ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshStandardMaterial({ color, map: puffMap(), roughness: 1, emissive: color, emissiveIntensity: 0.42 })); if (!basic) { const v = [1, 0.86, 0.94, 0.78][i % 4]; m.material.color.multiplyScalar(v); m.material.emissive.multiplyScalar(v); } m.visible = false; m.castShadow = false; scene.add(m); return m; }); }
// smoke and steam come from the machines' own files: where, how high, how wide, and when in their clip
function effects() {
  fx = { puffs: [], sparks: pool(24, true, '#ffd27a') };
  for (const who of ['smelter', 'assembler']) for (const f of L.M[who].json.arffornia.fx || []) {
    if (f.kind === 'ember' || !(f.anims || ['working']).includes('working')) continue;
    fx.puffs.push({ f, at: [L.place[who][0] + f.at[0], f.at[1], L.place[who][1] + f.at[2]], life: f.when ? 1 : 5, clip: who === 'smelter' ? smelt : (t) => mod(t, T), list: pool(Math.round((f.count || 6) * (f.when ? 1 : 1.2)), false, f.kind === 'steam' || f.id === 'engine_steam' ? theme.steam : theme.smoke) });
  }
}
function puffs(s) {
  for (const c of fx.puffs) c.list.forEach((m, i) => {
    const q = s / c.life + i / c.list.length, age = mod(q, 1), k = mod(Math.floor(q), T / c.life) * 31 + i, when = c.clip(s - age * c.life), g = age * 1.1, wide = 3 * (1 + g * 2), r = (2.6 + age * 5.5) * Math.min(1.4, c.f.size || 1) * Math.min(1, age * 7) * Math.min(1, (1 - age) * 2.2);
    m.visible = r > 1.1 && (!c.f.when || c.f.when.some(([a, z]) => when >= a && when <= z)); if (!m.visible) return;
    m.position.set((c.at[0] + (hash(k) - 0.5) * wide - age * age * 9) / 16, (c.at[1] + age * Math.min(40, c.f.rise || 40)) / 16, (c.at[2] + (hash(k + 9) - 0.5) * wide) / 16); m.scale.setScalar(r / 16); m.rotation.y = hash(k + 3) * 1.5;
  });
  // the tilt hammer strikes the hot ingot
  const age = L.fx.blow, x = L.place.assembler[0], z = L.place.assembler[1] + 8;
  fx.sparks.forEach((m, i) => { const k = L.fx.beat * 24 + i, life = 0.25 + hash(k + 2) * 0.3; m.visible = age < life; if (!m.visible) return; const a = hash(k) * 3.14, v = 16 + hash(k + 5) * 34; m.position.set((x + Math.cos(a) * v * age) / 16, (19 + (34 * hash(k + 7) + 8) * age - 110 * age * age) / 16, (z + Math.sin(a) * v * age) / 16); m.scale.setScalar((1.1 * (1 - age / life) + 0.35) / 16); });
}
function draw(t) { L.pose(t); for (const m of [L.M.iron, L.M.ingot]) { m.plane.normal.set(0, 0, 0).setComponent(m.clip ? m.clip[0] : 1, 1); m.plane.constant = m.clip ? -m.clip[1] / 16 : 1e3; } puffs(t); R.render(scene, cam); }
async function frame(t, type = 'image/png', q) { draw(t); const c = R.domElement, gl = R.getContext(); gl.finish(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); const blob = await new Promise((r) => c.toBlob(r, type, q)); const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }
window.LINE = { init, frame, draw, project: (p) => { const v = new THREE.Vector3(p[0] / 16, p[1] / 16, p[2] / 16).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; } };
