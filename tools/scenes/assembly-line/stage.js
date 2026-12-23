// Draws the assembly line for render.mjs. window.LINE.init({ size, view, theme }), then window.LINE.frame(t, one) -> PNG or pixels.
// No glow and no bloom (owner's rule): fire and sparks are plain bright texels.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { create, END, T } from './scene.js';

// yaw 0 looks at the front, target and height in blocks
export const VIEWS = {
  wide: { yaw: 27, pitch: 32, target: [10.3, 1.9, 1.9], height: 14, offset: [0, -0.2] },
  early: { yaw: 27, pitch: 31, target: [10.3, 1.9, 1.9], height: 22, offset: [0, -4.2] },
  splash: { yaw: 27, pitch: 31, target: [10.3, 1.9, 1.9], height: 21.6, offset: [4.3, -1.7] },
  title: { yaw: 40, pitch: 30, target: [12.5, 1.5, 2.6], height: 20.5, offset: [-5.4, 5.6] },
  hero: { yaw: 40, pitch: 31, target: [11.5, 1.9, 2.2], height: 16, offset: [7.9, 0] },
  tall: { yaw: 40, pitch: 31, target: [11.5, 2.2, 2.2], height: 17 },
  login: { yaw: 52, pitch: 31, target: [11.5, 2.6, 2.6], height: 25, offset: [0, 1.6] },
  banner: { yaw: 27, pitch: 29, target: [10.3, 1.9, 1.9], height: 16, offset: [-0.2, 0.5] },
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
  for (const m of L.all) m.root.traverse((n) => { if (!n.isMesh) return; const lit = /flame|^glow|stream|^hot|ember/.test(n.name); n.material = [].concat(n.material).map((q) => { const c = lit ? new THREE.MeshBasicMaterial({ map: q.map }) : q.clone(); if (m.under) { c.clippingPlanes = [pit]; c.clipShadows = true; } return c; }); if (lit) n.castShadow = false; });
  for (const m of [L.M.oreHeld, L.M.ingot]) { m.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e3); m.root.traverse((n) => { if (n.isMesh) for (const q of n.material) q.clippingPlanes = [m.plane]; }); }
  merge(L.root); scene.add(new THREE.HemisphereLight(theme.sky, theme.ground, theme.hemi));
  const c = new THREE.Vector3(10.3, 0, 2.1), key = new THREE.DirectionalLight(theme.key, theme.keyI); key.position.set(c.x - 9, 16, c.z + 13); key.target.position.copy(c); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; Object.assign(key.shadow.camera, { left: -14, right: 14, top: 11, bottom: -11, near: 0.5, far: 60 }); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(theme.rim, theme.rimI); rim.position.set(c.x + 14, 7, c.z - 8); scene.add(rim, rim.target); rim.target.position.copy(c);
  const V = { ...VIEWS[o.view || 'wide'], ...o.camera }, yaw = V.yaw * Math.PI / 180, pitch = V.pitch * Math.PI / 180, H = V.height, W = H * w / h, tgt = new THREE.Vector3(...V.target);
  cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 200); cam.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(60).add(tgt); cam.lookAt(tgt);
  const [sx, sy] = [(V.offset || [0, 0])[0], (V.offset || [0, 0])[1]]; cam.left -= sx; cam.right -= sx; cam.top += sy; cam.bottom += sy; cam.updateProjectionMatrix();
  effects(); R.compile(scene, cam); return { T, END };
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
function effects() {
  fx = { chimneys: [], sparks: pool(26, true, '#ffd27a'), arc: pool(1, true, '#fff6df')[0], plume: pool(90, false, theme.steam), flame: pool(10, true, '#ffab3d') };
  const P = L.place, at = (p, [x, y, z]) => [p[0] + x, y, p[1] + z];
  for (const [at0, kind, who, n] of [[at(P.smelter, [17, 48, -17]), 'smoke', 'smelter', 14], [at(P.press, [10.3, 47, -16]), 'smoke', 'press', 12]]) fx.chimneys.push({ at: at0, who, puffs: pool(n, false, theme[kind]) });
  for (const f of L.M.vat.json.arffornia.fx || []) if ((f.anims || ['working']).includes('working') && f.kind !== 'ember') fx.chimneys.push({ at: at(P.vat, f.at), who: 'vat', rise: Math.min(40, f.rise || 30), when: f.when, size: f.size, puffs: pool(8, false, f.kind === 'steam' ? theme.steam : theme.smoke) });
}
function puffs(s) {
  for (const c of fx.chimneys) { const n = c.puffs.length, life = 4; c.puffs.forEach((m, i) => { const q = s / life + i / n, age = mod(q, 1), k = mod(Math.floor(q), 2) * 31 + i, born = s - age * life; m.visible = L.fx[c.who] && (!L.fx.one || born > 0) && (!c.when || c.when.some(([a, z]) => mod(born, T) >= a && mod(born, T) <= z)); const g = age * 1.1, r = (2.6 + age * 5.5) * Math.min(1.4, c.size || 1); m.position.set((c.at[0] + (hash(k) - 0.5) * 3 * (1 + g * 2) - age * age * 9) / 16, (c.at[1] + age * (c.rise || 40)) / 16, (c.at[2] + (hash(k + 9) - 0.5) * 3 * (1 + g * 2)) / 16); m.scale.setScalar(Math.max(0.01, r * Math.min(1, age * 7) * Math.min(1, (1 - age) * 2.2)) / 16); m.rotation.y = hash(k + 3) * 1.5; }); }
  for (const c of fx.chimneys) for (const m of c.puffs) if (m.scale.x < 0.07) m.visible = false;
  const w = L.fx.weld; fx.arc.visible = !!w; if (w) { const f = hash(Math.floor(s * 30)); fx.arc.position.set(w[0] / 16, w[1] / 16, w[2] / 16); fx.arc.scale.setScalar((1.6 + f * 1.6) / 16); fx.arc.rotation.y = f * 3; }
  fx.sparks.forEach((m, i) => { const life = 0.55, q = s / life + i / fx.sparks.length, age = mod(q, 1) * life, k = Math.floor(q) * 26 + i; m.visible = !!w; if (!w) return; const a = hash(k) * 6.28, v = 14 + hash(k + 5) * 34, out = [w[0] - L.place.s2[0], w[2] - L.place.s2[1]], o = Math.hypot(...out) || 1; m.position.set((w[0] + (Math.cos(a) * 0.7 + out[0] / o) * v * age) / 16, (w[1] + (20 * hash(k + 7) + 6) * age - 90 * age * age) / 16, (w[2] + (Math.sin(a) * 0.7 + out[1] / o) * v * age) / 16); m.scale.setScalar((1.25 * (1 - age / life) + 0.35) / 16); });
  const e = L.fx.launch, z0 = L.place.s3, y = (e > 0 ? 0.5 * 34 * e * e * (1 + 0.35 * e) : 0) + 9; const fire = e > -0.55 && y < 400;
  fx.flame.forEach((m, i) => { m.visible = fire; if (!fire) return; const u = i / fx.flame.length, len = Math.min(26, 8 + Math.max(0, e) * 16), f = hash(Math.floor(s * 24) * 11 + i), d = u * len * (0.8 + f * 0.4), yy = y - d; if (e < 0.35 && yy < 5) m.visible = false; m.position.set((z0[0] + (f - 0.5) * 2) / 16, yy / 16, (z0[1] + (hash(i * 7 + Math.floor(s * 24)) - 0.5) * 2) / 16); m.scale.setScalar((8.6 * (1 - u) + 1.8) / 16); m.material.color.set(u < 0.22 ? '#fff0b8' : u < 0.55 ? '#ffb84a' : '#ee7220'); });
  // blast on the pad: puffs run out along the deck, then a trail behind the rocket
  fx.plume.forEach((m, i) => { const pad = i < 56, born = pad ? -0.55 + (i / 56) * 2.1 : 0.6 + ((i - 56) / 34) * 1.9, life = pad ? 1.9 : 1.7, age = (e - born) / life; m.visible = age > 0 && age < 1; if (!m.visible) return; const a = hash(i) * 6.28, die = Math.max(0.01, Math.min(1, age * 8) * Math.min(1, (1 - age) * 1.8)); if (pad) { const r = 9 + 34 * (1 - (1 - age) ** 2) * (0.55 + hash(i + 40) * 0.6); m.position.set((z0[0] + Math.cos(a) * r) / 16, (4 + age * 20 * hash(i + 3)) / 16, (z0[1] + Math.sin(a) * r * 0.75) / 16); m.scale.setScalar(die * (3.2 + hash(i + 71) * 4 + age * 7) / 16); } else { const by = 9 + 0.5 * 34 * born * born * (1 + 0.35 * born) - 16; m.position.set((z0[0] + (hash(i) - 0.5) * 8 * (1 + age)) / 16, (by - age * 6) / 16, (z0[1] + (hash(i + 5) - 0.5) * 8 * (1 + age)) / 16); m.scale.setScalar(die * (4.2 + hash(i + 71) * 3.6 + age * 6) / 16); } m.rotation.y = a; if (m.scale.x < 0.07) m.visible = false; });
}
function draw(t, one) { L.pose(t, one); for (const m of [L.M.oreHeld, L.M.ingot]) m.plane.constant = m.clip ? -m.clip / 16 : 1e3; puffs(t); R.render(scene, cam); }
async function frame(t, one, type = 'image/png', q) { draw(t, one); const c = R.domElement, gl = R.getContext(); gl.finish(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); const blob = await new Promise((r) => c.toBlob(r, type, q)); const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }
window.LINE = { init, frame, draw, project: (p) => { const v = new THREE.Vector3(p[0] / 16, p[1] / 16, p[2] / 16).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; } };
