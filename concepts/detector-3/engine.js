// Small world made of the page's models: one draw call per moving part, no light effect, drawn only while it is on screen.
import * as THREE from 'three';

const PX = 1 / 16, RAD = Math.PI / 180;
const CORNERS = {
  south: (a, b) => [[a[0], b[1], b[2]], [b[0], b[1], b[2]], [a[0], a[1], b[2]], [b[0], a[1], b[2]]], north: (a, b) => [[b[0], b[1], a[2]], [a[0], b[1], a[2]], [b[0], a[1], a[2]], [a[0], a[1], a[2]]],
  east: (a, b) => [[b[0], b[1], b[2]], [b[0], b[1], a[2]], [b[0], a[1], b[2]], [b[0], a[1], a[2]]], west: (a, b) => [[a[0], b[1], a[2]], [a[0], b[1], b[2]], [a[0], a[1], a[2]], [a[0], a[1], b[2]]],
  up: (a, b) => [[a[0], b[1], a[2]], [b[0], b[1], a[2]], [a[0], b[1], b[2]], [b[0], b[1], b[2]]], down: (a, b) => [[a[0], a[1], b[2]], [b[0], a[1], b[2]], [a[0], a[1], a[2]], [b[0], a[1], a[2]]],
};
export const nearest = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.anisotropy = 4; return t; };
const library = new Map();
async function load(id) {
  const m = JSON.parse(document.getElementById(`m:${id}`).textContent), img = new Image(); img.src = m.tex; await img.decode();
  const map = nearest(new THREE.Texture(img)); map.needsUpdate = true; m.solid = new THREE.MeshLambertMaterial({ map }); m.glass = new THREE.MeshLambertMaterial({ map, transparent: true, opacity: 0.3, depthWrite: false }); m.lamp = new THREE.MeshBasicMaterial({ map });
  // texels of the glow mask keep their own colour whatever the light, as in the game
  if (m.glow) { const g = new Image(); g.src = m.glow; await g.decode(); const mask = nearest(new THREE.Texture(g)); mask.needsUpdate = true; m.lamp = m.solid; m.solid.onBeforeCompile = (s) => { s.uniforms.mask = { value: mask }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D mask;').replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, step(0.5, texture2D(mask, vMapUv).a));\n#include <opaque_fragment>'); }; }
  m.cache = new Map(); library.set(id, m);
}
export const loadAll = (ids) => Promise.all(ids.map(load));
// the cubes that hang on one bone become one mesh
function mesh(m, key, list, pivot) {
  if (!m.cache.has(key)) {
    const pos = [], uv = [], nor = [], idx = [], q = new THREE.Vector3(), e = new THREE.Euler();
    for (const [, from, to, origin, rot, faces] of list) {
      const turn = rot ? new THREE.Matrix4().makeRotationFromEuler(e.set(rot[0] * RAD, rot[1] * RAD, rot[2] * RAD, 'ZYX')) : null;
      for (const [f, [u0, v0, u1, v1]] of Object.entries(faces)) {
        const n = pos.length / 3, c = CORNERS[f](from, to).map((p) => { q.set(p[0] - origin[0], p[1] - origin[1], p[2] - origin[2]); if (turn) q.applyMatrix4(turn); return [(q.x + origin[0] - pivot[0]) * PX, (q.y + origin[1] - pivot[1]) * PX, (q.z + origin[2] - pivot[2]) * PX]; });
        const nn = new THREE.Vector3(...c[2]).sub(new THREE.Vector3(...c[0])).cross(new THREE.Vector3(...c[1]).sub(new THREE.Vector3(...c[0]))).normalize(), [W, H] = m.r, i = 0.02;
        const U = [u0 + (u1 > u0 ? i : -i), u1 - (u1 > u0 ? i : -i)], V = [v0 + (v1 > v0 ? i : -i), v1 - (v1 > v0 ? i : -i)];
        c.forEach((p) => { pos.push(...p); nor.push(nn.x, nn.y, nn.z); }); uv.push(U[0] / W, 1 - V[0] / H, U[1] / W, 1 - V[0] / H, U[0] / W, 1 - V[1] / H, U[1] / W, 1 - V[1] / H); idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); m.cache.set(key, g);
  }
  return m.cache.get(key);
}
export function spawn(id) {
  const m = library.get(id), root = new THREE.Group(), bones = new Map();
  const walk = (list, parent, pivot, key) => {
    const own = [], glass = [];
    list.forEach((n) => { if (typeof n === 'string') { const e = m.e[n]; if (e) (/^glass/.test(e[0]) && id !== 'prism' ? glass : own).push(e); return; }
      const g = new THREE.Group(), o = n.origin; g.position.set((o[0] - pivot[0]) * PX, (o[1] - pivot[1]) * PX, (o[2] - pivot[2]) * PX); if (n.rotation) g.rotation.set(n.rotation[0] * RAD, n.rotation[1] * RAD, n.rotation[2] * RAD, 'ZYX');
      g.userData.rest = { p: g.position.clone(), r: g.rotation.clone(), s: g.scale.clone() }; bones.set(n.name, g); parent.add(g); walk(n.children, g, o, `${key}/${n.name}`); });
    if (own.length) { const x = new THREE.Mesh(mesh(m, key, own, pivot), /^(beam|spark|wafer_lit|hit|lamp_glass)/.test(own[0][0]) ? m.lamp : m.solid); x.castShadow = x.receiveShadow = true; parent.add(x); }
    if (glass.length) { const x = new THREE.Mesh(mesh(m, `${key}!`, glass, pivot), m.glass); x.renderOrder = 3; parent.add(x); }
  };
  walk(m.o, root, [0, 0, 0], ''); return { id, root, bones };
}

const canvas = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); paint((a, b, col, ww = 1, hh = 1) => { x.fillStyle = col; x.fillRect(a, b, ww, hh); }, x); return c; };
const noise = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
export function ground(scene) {
  const G = ['#6fa345', '#78ac4c', '#679a3f', '#80b454', '#6fa345'], N = 64, tile = (tones) => { const t = nearest(new THREE.CanvasTexture(canvas(N, N, (p) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) p(x, y, tones[Math.floor(noise(x, y) * tones.length)]); }))); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const grass = tile(G); grass.repeat.set(60, 60); const m = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshLambertMaterial({ map: grass })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m);
  const mat = new THREE.MeshLambertMaterial({ color: '#6c9a58' }), hills = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, 60), k = new THREE.Matrix4();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r = 74 + noise(i, 2) * 26, h = 1.5 + noise(i, 7) * 5; hills.setMatrixAt(i, k.compose(new THREE.Vector3(Math.cos(a) * r, h / 2 - 0.1, Math.sin(a) * r), new THREE.Quaternion(), new THREE.Vector3(14 + noise(i, 3) * 14, h, 12 + noise(i, 5) * 12))); } scene.add(hills);
  const tones = ['#679a3e', '#6fa444', '#7db04f'], tuft = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), 420), q = new THREE.Quaternion();
  for (let i = 0; i < 420; i++) { const a = noise(i, 11) * 6.283, r = 3 + noise(i, 12) * 30, h = 0.07 + noise(i, 13) * 0.1, w = 0.16 + noise(i, 14) * 0.2; tuft.setMatrixAt(i, k.compose(new THREE.Vector3(Math.cos(a) * r, h / 2, Math.sin(a) * r), q, new THREE.Vector3(w, h, w))); tuft.setColorAt(i, new THREE.Color(tones[i % 3])); } scene.add(tuft);
}
// ---- the ray: a square bar with a dark edge and marks that run along it, so it reads on grass and on brick
const TONES = { white: ['#c98a1c', '#ffe48a', '#fffbe0'], red: ['#8f2418', '#e8553f', '#ffc0ae'], green: ['#2c6b1f', '#69c04c', '#d6f7bf'], blue: ['#1d4c91', '#4b9af0', '#cfe6ff'], a: ['#4a2385', '#9a63e0', '#b78bee'], b: ['#0b5a54', '#2bb8aa', '#6fdccf'] };
export function rays(scene) {
  const T = Object.fromEntries(Object.entries(TONES).map(([k, [d, m, l]]) => { const t = nearest(new THREE.CanvasTexture(canvas(16, 4, (p) => { p(0, 0, m, 16, 4); p(0, 0, d, 16, 1); p(0, 3, d, 16, 1); p(2, 1, l, 5, 2); p(7, 1, l, 1, 1); }))); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; const o = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: t })); o.frustumCulled = false; scene.add(o); return [k, o]; }));
  const up = new THREE.Vector3(0, 1, 0);
  return {
    set(list) { // [{ tone, from, to, w }]
      for (const [k, o] of Object.entries(T)) {
        const pos = [], uv = [], idx = [];
        for (const s of list) { if (s.tone !== k) continue; const d = s.to.clone().sub(s.from), L = d.length(); if (L < 0.01) continue; d.normalize(); const x = d.clone().cross(up).normalize(), y = x.clone().cross(d), h = (s.w || 0.17) / 2, ring = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => x.clone().multiplyScalar(a).addScaledVector(y, b));
          for (let i = 0; i < 4; i++) { const n = pos.length / 3, a = ring[i], b = ring[(i + 1) % 4]; for (const [e, r] of [[s.from, a], [s.to, a], [s.from, b], [s.to, b]]) pos.push(e.x + r.x, e.y + r.y, e.z + r.z); uv.push(0, 0, L, 0, 0, 1, L, 1); idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); } }
        o.visible = idx.length > 0; if (!o.visible) continue; o.geometry.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); o.geometry = g; o.material.side = THREE.DoubleSide;
      }
    },
    run(t) { for (const o of Object.values(T)) o.material.map.offset.x = -((t * 1.6) % 1); },
  };
}
export { THREE, RAD };
