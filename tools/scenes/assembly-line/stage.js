// Draws the assembly line for render.mjs. window.LINE.init({ size, view, theme }), then window.LINE.frame(t) -> PNG or pixels.
// No glow and no bloom (owner's rule): fire, hot metal and sparks are plain bright texels.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildModel } from '../../../render/bbmodel.js';
import { DECK } from './layout.js';
import { ROOM, ROOMS } from './rooms.js';
import { create, smelt, T } from './scene.js';

// quiet: the room pales between these two parts of the width, since the page writes over the left side, and at the foot if the
// third number is 1. The line itself is never touched.
// yaw 0 looks at the front, target and height in blocks; offset moves the picture right and down, in blocks
const MID = [9.7, 1.6, 2.2];
// the angle of the other scenes of the site and the launcher (website-hero/factory.js PITCH); the banner follows its own drawn grid, 30 degrees on screen
const ISO = { yaw: 45, pitch: 31.7 };
export const VIEWS = {
  wide: { yaw: 27, pitch: 32, target: MID, height: 13 },
  early: { ...ISO, target: MID, height: 23.4, offset: [0, -4.2] },
  splash: { ...ISO, target: MID, height: 23, offset: [4.3, -1.7] },
  title: { ...ISO, target: MID, height: 23.6, offset: [-8.4, 3.8] },
  launcher: { ...ISO, target: MID, height: 23.2, offset: [11.2, -3.2], quiet: [0.3, 0.45, 0] },
  hero: { ...ISO, target: MID, height: 18, offset: [7.1, -1.3], quiet: [0.4, 0.56, 1] },
  tall: { ...ISO, target: MID, height: 17.6, offset: [0, -1.4], quiet: [-1, 0, 1] },
  login: { ...ISO, target: MID, height: 26, offset: [1.1, 0.4], quiet: [0, 0.2, 1] },
  banner: { yaw: 45, pitch: 35.264, target: MID, height: 19, offset: [-0.2, 0.3] },
  // close-ups for the launcher's "Did you know?" card
  card_smelter: { yaw: 8, pitch: 24, target: [3.6, 1.6, 0.6], height: 4.8 },
  card_assembler: { yaw: 12, pitch: 24, target: [9.3, 1.6, 0.6], height: 4.4 },
  card_crates: { yaw: -12, pitch: 32, target: [13.8, 1.3, 3.8], height: 3.9 },
};
const THEMES = {
  night: { sky: '#aebfd6', ground: '#4a3d36', hemi: 1.5, key: '#ffeedb', keyI: 3.0, rim: '#7fb0e8', rimI: 1.1, left: [12, 30], quiet: 0.45, smoke: '#8d8a88', steam: '#dfe5ea' },
  day: { sky: '#f4f1ea', ground: '#a88f70', hemi: 1.75, key: '#ffedcf', keyI: 3.9, rim: '#dfe6ee', rimI: 0.5, left: [7, 23], quiet: 0.85, smoke: '#8f857a', steam: '#cfc9c0' },
};
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, mod = (v, m) => ((v % m) + m) % m;
let R, scene, cam, L, fx, theme;

async function init(o) {
  if (o.room && !ROOMS[o.room]) throw new Error(`no room called ${o.room}: ${Object.keys(ROOMS).join(', ')}`);
  const [w, h] = o.size, ss = o.ss || 2, look = ROOMS[o.room]; theme = { ...THEMES[o.theme || 'night'], ...look?.[o.theme || 'night'] };
  R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true });
  R.setPixelRatio(1); R.setSize(w * ss, h * ss, false); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.localClippingEnabled = true; R.toneMapping = THREE.NoToneMapping;
  scene = new THREE.Scene(); const cache = new Map();
  const load = async (n) => { if (!cache.has(n)) cache.set(n, await (await fetch(new URL(`../../../scenes/assembly-line/${n}.bbmodel`, import.meta.url))).json()); return cache.get(n); };
  L = await create(load, { day: o.theme === 'day', material: { roughness: 0.85, metalness: 0 } }); scene.add(L.root);
  const pit = new THREE.Plane(new THREE.Vector3(0, 1, 0), 15.4 / 16);
  for (const m of L.all) m.root.traverse((n) => { if (!n.isMesh) return; const lit = /flame|^glow|stream|^hot|ember|coals|out_hot|hearth_glow/.test(n.name); n.material = [].concat(n.material).map((q) => { const c = lit ? new THREE.MeshBasicMaterial({ map: q.map }) : q.clone(); if (m.under) { c.clippingPlanes = [pit]; c.clipShadows = true; } return c; }); if (lit) n.castShadow = false; });
  // what a machine swallows is cut at its mouth, along y or along z
  for (const m of [L.M.iron, L.M.ingot]) { m.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e3); m.root.traverse((n) => { if (n.isMesh) for (const q of n.material) q.clippingPlanes = [m.plane]; }); }
  merge(L.root); if (look) await room(load, `${o.room}_${o.theme || 'night'}`, look, o.page || (o.theme === 'day' ? '#f0e4d0' : '#161017'), VIEWS[o.view || 'wide'].quiet || [-1, 0, 0], [w * ss, h * ss]); scene.add(new THREE.HemisphereLight(theme.sky, theme.ground, theme.hemi));
  const c = new THREE.Vector3(MID[0], 0, MID[2]), key = new THREE.DirectionalLight(theme.key, theme.keyI); key.position.set(c.x - 9, 16, c.z + 13); key.target.position.copy(c); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; Object.assign(key.shadow.camera, look ? { left: -18, right: 18, top: 14, bottom: -14, near: 0.5, far: 60 } : { left: -14, right: 14, top: 11, bottom: -11, near: 0.5, far: 60 }); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(theme.rim, theme.rimI); rim.position.set(c.x + 14, 7, c.z - 8); scene.add(rim, rim.target); rim.target.position.copy(c);
  const V = { ...VIEWS[o.view || 'wide'], ...o.camera }, yaw = V.yaw * Math.PI / 180, pitch = V.pitch * Math.PI / 180, H = V.height, W = H * w / h, tgt = new THREE.Vector3(...V.target);
  cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 200); cam.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(60).add(tgt); cam.lookAt(tgt);
  const [sx, sy] = [(V.offset || [0, 0])[0], (V.offset || [0, 0])[1]]; cam.left -= sx; cam.right -= sx; cam.top += sy; cam.bottom += sy; cam.updateProjectionMatrix();
  // the first picture on a busy graphics card can miss the room, whose shader is not ready: it is drawn once for nothing
  effects(); await R.compileAsync(scene, cam); draw(0); R.getContext().finish(); return { T };
}
// the room round the line. Only its fire moves, so it costs the video little more than one picture. `page` is the colour of the page it melts into
async function room(load, name, look, page, quiet, size) {
  const g = new THREE.Group(), add = async (n, at = [0, 0, 0]) => { const m = await buildModel(await load(n), { emissive: false, material: { roughness: 0.95, metalness: 0 } }); m.root.position.set(...at.map((v) => v / 16)); g.add(m.root); return m.root; };
  await add(`room_${name}`); for (const [x, z] of look.stock) await add('store', [x, ROOM.floor, z]);
  g.traverse((n) => {
    if (!n.isMesh) return; const lit = /^glow|^pane/.test(n.name), wide = /^(back|side|floor|far|foot|cap|pillarz|pillar_z|pier_z|w?[xz]\d|sill|ring|pz|grate|lamp_z)/.test(n.name);
    n.material = [].concat(n.material).map((q) => melt(lit ? new THREE.MeshBasicMaterial({ map: q.map, color: n.name.startsWith('pane') ? theme.pane : '#ffffff' }) : Object.assign(q.clone(), { color: new THREE.Color(theme.room) }), look.fade, page, quiet, size)); n.castShadow = !lit && !wide; n.receiveShadow = !lit;
  });
  merge(g); scene.add(g); if (look.hearth) hearth(look.hearth);
  for (const [at, colour, power, reach] of look.lamps) { const l = new THREE.PointLight(colour, power * (theme.lamps ?? 1), reach, 2); l.position.set(...at.map((v) => v / 16)); scene.add(l); }
}
// The fire of the hearth: tongues of 4 px that change 6 times a second and start again with the loop
let fire;
function hearth({ x, y, z, w, h }) {
  const cols = w / 4, rows = h / 4, d = new Uint8Array(cols * rows * 4), map = new THREE.DataTexture(d, cols, rows), m = new THREE.Mesh(new THREE.PlaneGeometry(w / 16, h / 16), new THREE.MeshBasicMaterial({ map })); map.colorSpace = THREE.SRGBColorSpace;
  m.position.set(x / 16, (y + h / 2) / 16, (z + 0.2) / 16); scene.add(m);
  fire = (t) => {
    const beat = mod(Math.round(t * 60), T * 60) / 10, k = Math.floor(beat);
    for (let i = 0; i < cols; i++) { const mid = Math.abs(i - (cols - 1) / 2), tip = 6.4 - mid * 0.9 + (hash(i * 7 + 1) - 0.5) * 2 + (hash(i * 13 + k * 31) - 0.5) * 3.4; for (let j = 0; j < rows; j++) d.set(j < tip * 0.35 ? [255, 198, 92, 255] : j < tip * 0.7 ? [238, 130, 38, 255] : j < tip ? [168, 60, 18, 255] : j > 9 ? [36, 16, 12, 255] : [58, 22, 14, 255], (j * cols + i) * 4); }
    map.needsUpdate = true;
  };
}
// Darker where two surfaces meet, then the room goes into the page colour towards the roof and far to the left, under the title
function melt(m, [low, high], page, quiet, size) {
  const [near, far] = theme.left;
  const c = new THREE.Color(page).convertLinearToSRGB(), box = (a, b, z0, z1) => `vec4(${[a, b, z0, z1].map((v) => (v / 16).toFixed(3)).join(',')})`;
  m.onBeforeCompile = (s) => {
    s.uniforms.uPage = { value: new THREE.Vector3(c.r, c.g, c.b) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRoom;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoom = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRoom; uniform vec3 uPage;
float gap(vec4 b) { return length(max(max(b.xz - vRoom.xz, vRoom.xz - b.yw), 0.0)); }
float meet(float d) { return 1.0 - 0.5 * exp(-max(d, 0.0) / 0.55); }`).replace('#include <color_fragment>', `#include <color_fragment>
float up = vRoom.y - ${(ROOM.floor / 16).toFixed(3)}, dx = vRoom.x - ${(ROOM.x / 16).toFixed(3)}, dz = vRoom.z - ${(ROOM.z / 16).toFixed(3)};
if (up < 0.02) diffuseColor.rgb *= meet(min(gap(${box(DECK.x0, DECK.step[0], DECK.z0, DECK.step[1])}), gap(${box(DECK.step[0], DECK.x1, DECK.z0, DECK.z1)}))) * meet(dx) * meet(abs(dz)); else diffuseColor.rgb *= meet(up) * (dz < 0.05 ? meet(dx) : 1.0) * (dx < 0.05 ? meet(dz) : 1.0);`).replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
gl_FragColor.rgb = mix(gl_FragColor.rgb, uPage, max(smoothstep(${low.toFixed(1)}, ${high.toFixed(1)}, up), smoothstep(${near.toFixed(1)}, ${far.toFixed(1)}, vRoom.z)));
vec2 at = gl_FragCoord.xy / vec2(${size.map((v) => v.toFixed(1)).join(', ')});
gl_FragColor.rgb = mix(gl_FragColor.rgb, uPage, ${theme.quiet} * max(1.0 - smoothstep(${quiet[0].toFixed(2)}, ${quiet[1].toFixed(2)}, at.x), ${quiet[2].toFixed(1)} * (1.0 - smoothstep(0.08, 0.24, at.y))));`);
  };
  m.customProgramCacheKey = () => `melt${low}${high}`; return m;
}
// one draw call per bone and material instead of six per cube: the frames come out many times faster
function merge(root) {
  const parents = []; root.traverse((n) => { if (n.children.some((c) => c.isMesh)) parents.push(n); });
  for (const p of parents) {
    const buckets = new Map();
    for (const c of p.children.filter((n) => n.isMesh)) {
      c.updateMatrix(); const mats = c.material, geo = c.geometry, groups = geo.groups.length ? geo.groups : [{ start: 0, count: geo.index.count, materialIndex: 0 }];
      for (const g of groups) { const q = mats[g.materialIndex] || mats[0]; if (!q || q.visible === false) continue; const key = [q.type, q.map?.uuid, q.color?.getHex(), q.side, q.transparent, q.alphaTest, c.castShadow, c.receiveShadow].join(); const part = geo.clone(); part.setIndex([...geo.index.array.slice(g.start, g.start + g.count)]); part.clearGroups(); part.applyMatrix4(c.matrix); if (!buckets.has(key)) buckets.set(key, { q, c, parts: [] }); buckets.get(key).parts.push(part); }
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
function draw(t) { L.pose(t); for (const m of [L.M.iron, L.M.ingot]) { m.plane.normal.set(0, 0, 0).setComponent(m.clip ? m.clip[0] : 1, 1); m.plane.constant = m.clip ? -m.clip[1] / 16 : 1e3; } puffs(t); fire?.(t); R.render(scene, cam); }
async function frame(t, type = 'image/png', q) { draw(t); const c = R.domElement, gl = R.getContext(); gl.finish(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); const blob = await new Promise((r) => c.toBlob(r, type, q)); const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }
window.LINE = { init, frame, draw, project: (p) => { const v = new THREE.Vector3(p[0] / 16, p[1] / 16, p[2] / 16).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; } };
