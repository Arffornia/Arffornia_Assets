// One tower on true-scale Minecraft ground with trees, clouds and a player. Day or dusk, no bloom.
// Extras of a clip come from arffornia.fx: puffs (square particles), lights (keys of [t, power]).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildModel, pose } from '../../../render/bbmodel.js';

let R, scene, camera, composer, model, anim, L = 1, loop = false, puffs = [], lights = [];
const hash = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
const tex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { x.fillStyle = fn(i, j); x.fillRect(i, j, 1, 1); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const pick = (a, i, j) => a[Math.floor(hash(i, j) * a.length)];
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 1, ...o });
const mesh = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };
function player() {
  const g = new THREE.Group(), part = (w, h, d, x, y, z, c) => g.add(mesh(w, h, d, x, y, z, std({ color: c })));
  part(0.47, 0.35, 0.47, 0, 1.53, 0, '#b98a6b'); part(0.48, 0.14, 0.48, 0, 1.765, 0, '#3d2a1c'); part(0.47, 0.7, 0.235, 0, 1.055, 0, '#2f6f7a');
  for (const s of [-1, 1]) { part(0.23, 0.25, 0.235, s * 0.352, 1.28, 0, '#2f6f7a'); part(0.23, 0.45, 0.235, s * 0.352, 0.93, 0, '#b98a6b'); part(0.232, 0.6, 0.235, s * 0.118, 0.4, 0, '#3b4270'); part(0.234, 0.1, 0.24, s * 0.118, 0.05, 0, '#45413d'); part(0.08, 0.06, 0.02, s * 0.11, 1.53, 0.24, '#27406e'); }
  return g;
}
function world(dusk) {
  const grass = tex(64, 64, (i, j) => pick(['#6d9b45', '#74a34a', '#689441', '#7bab50', '#628d3e'], i, j)), side = tex(16, 16, (i, j) => (j < 3 + hash(i, 4) * 2 ? pick(['#6d9b45', '#689441'], i, j) : pick(['#866043', '#79553a', '#93694a', '#6c4c34'], i, j)));
  grass.repeat.set(150, 150); const g = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), std({ map: grass })); g.rotation.x = -Math.PI / 2; g.position.set(0.5, -0.004, 0.5); g.receiveShadow = true; scene.add(g);
  const stone = tex(32, 32, (i, j) => { const u = i % 16, v = j % 16, k = ((i >> 4) + (j >> 4)) % 2, e = u === 0 || v === 0 ? -16 : u === 15 || v === 15 ? 8 : 0, c = (k ? 128 : 121) + e + (hash(i, j) - 0.5) * 9; return `rgb(${c | 0},${(c + 1) | 0},${(c + 3) | 0})`; });
  stone.repeat.set(13.5, 13.5); const s = new THREE.Mesh(new THREE.PlaneGeometry(27, 27), std({ map: stone })); s.rotation.x = -Math.PI / 2; s.position.y = 0.004; s.receiveShadow = true; scene.add(s);
  const bark = std({ map: tex(16, 16, (i, j) => pick(i % 4 === 0 ? ['#3f3120'] : ['#6a5232', '#5b462a', '#735a38'], i, j)) }), leafT = tex(32, 32, (i, j) => pick(['#3d6e22', '#467c28', '#33601b', '#28501a', '#4f8a2f'], i, j)); leafT.repeat.set(2.5, 1.5); const leaf = std({ map: leafT }), dirtT = side.clone(); dirtT.repeat.set(6, 1); const hillT = grass.clone(); hillT.repeat.set(2, 2);
  for (let i = 0; i < 90; i++) {
    const a = hash(i, 1) * 6.283, r = 44 + hash(i, 2) * 75, x = Math.round(Math.sin(a) * r), z = Math.round(Math.cos(a) * r); if (Math.abs(Math.atan2(Math.sin(a - 0.5), Math.cos(a - 0.5))) < 0.95 && r < 78) continue;
    const h = 4 + Math.floor(hash(i, 3) * 3); scene.add(mesh(1, h, 1, x + 0.5, h / 2, z + 0.5, bark), mesh(5, 2, 5, x + 0.5, h - 0.5, z + 0.5, leaf), mesh(3, 2, 3, x + 0.5, h + 1.5, z + 0.5, leaf));
  }
  for (let i = 0; i < 30; i++) { const a = hash(i, 11) * 6.283, r = 95 + hash(i, 12) * 90; for (let k = 0; k < 4; k++) { const w = 46 - k * 10; scene.add(mesh(w, 2, w * 0.8, Math.round(Math.sin(a) * r), 1 + k * 2, Math.round(Math.cos(a) * r), [std({ map: dirtT }), std({ map: dirtT }), std({ map: hillT }), std({ map: hillT }), std({ map: dirtT }), std({ map: dirtT })])); } }
  const cm = new THREE.MeshBasicMaterial({ color: dusk ? '#6a6388' : '#ffffff', transparent: true, opacity: dusk ? 0.55 : 0.82, fog: false });
  for (let i = 0; i < 46; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(12 + Math.floor(hash(i, 21) * 4) * 12, 4, 12 + Math.floor(hash(i, 22) * 3) * 12), cm); const a = hash(i, 23) * 6.283, r = 60 + hash(i, 24) * 330; c.position.set(Math.sin(a) * r, 118, Math.cos(a) * r); scene.add(c); }
  const top = new THREE.Color(dusk ? '#11152e' : '#5f97e0'), low = new THREE.Color(dusk ? '#5f5684' : '#c3dcf2'), sky = tex(1, 64, (i, j) => { const k = Math.min(1, Math.max(0, (32 - j) / (dusk ? 7 : 17))); return `#${low.clone().lerp(top, Math.pow(k, 0.7)).getHexString()}`; }); sky.magFilter = THREE.LinearFilter;
  const sp = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 32), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false, depthWrite: false })); scene.add(sp); scene.fog = new THREE.Fog(low, 140, 420);
  if (dusk) for (let i = 0; i < 160; i++) { const a = hash(i, 31) * 6.283, e = 0.35 + hash(i, 32) * 1.1, st = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), new THREE.MeshBasicMaterial({ color: '#dfe6ff', fog: false })); st.position.set(Math.sin(a) * Math.cos(e) * 600, Math.sin(e) * 600, Math.cos(a) * Math.cos(e) * 600); scene.add(st); }
}
const key = (ks, t) => { if (t <= ks[0][0]) return ks[0].slice(1); for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const a = ks[i - 1], b = ks[i], u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * u); } return ks.at(-1).slice(1); };
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), col = new THREE.Color();
function step(t) {
  pose(model, t, anim);
  for (const { e, im, ramp } of puffs) {
    const [a, b] = e.t, n = e.count;
    for (let i = 0; i < n; i++) {
      const born = a + ((b - a) * (i + hash(i, 5) * 0.8)) / n, life = (e.life || 1.5) * (0.7 + 0.6 * hash(i, 6)); let age = t - born; if (loop) age = ((age % L) + L) % L;
      const u = age / life; if (age < 0 || u >= 1) { im.setMatrixAt(i, M4.makeScale(0, 0, 0)); continue; }
      const o = e.track ? key(e.track, born) : e.at, sp = e.spread || 0, ang = hash(i, 7) * 6.283, f = (1 - Math.exp(-(e.drag || 0.01) * age)) / (e.drag || 0.01), v = e.dir || [0, 20, 0], c = e.cone || 0, rad = e.radial || 0, w = 0.6 + 0.8 * hash(i, 8);
      const p = [0, 1, 2].map((k) => o[k] + (hash(i, 20 + k) - 0.5) * 2 * (Array.isArray(sp) ? sp[k] : sp) + (v[k] * w + (hash(i, 30 + k) - 0.5) * 2 * c + (k === 0 ? Math.sin(ang) : k === 2 ? Math.cos(ang) : 0) * rad * w) * f); p[1] += -(e.gravity || 0) * age * age / 2 + (e.lift || 0) * age * age / 2; if (p[1] < 4) p[1] = 4 + hash(i, 9) * 6;
      const [s0, s1] = e.size, s = (s0 + (s1 - s0) * Math.sqrt(u)) * (u > 0.7 ? (1 - u) / 0.3 : 1) * (0.7 + 0.6 * hash(i, 10));
      im.setMatrixAt(i, M4.compose(P3.set(p[0] / 16, p[1] / 16, p[2] / 16), Q, S3.setScalar(Math.max(0.001, s / 16)))); const q = Math.min(ramp.length - 1.001, u * (ramp.length - 1) + (hash(i, 12) - 0.5) * 0.5), qi = Math.max(0, Math.floor(q)); im.setColorAt(i, col.copy(ramp[qi]).lerp(ramp[qi + 1], Math.max(0, q - qi)));
    }
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }
  for (const { e, l } of lights) { l.intensity = key(e.keys, t)[0]; const p = e.track ? key(e.track, t) : e.at; l.position.set(p[0] / 16, p[1] / 16, p[2] / 16); }
}
async function init(o) {
  const [w, h] = o.size, canvas = document.getElementById('c'); canvas.width = w; canvas.height = h;
  R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(w, h, false); R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene(); if (o.plain) { scene.background = new THREE.Color('#a9b4be'); const p = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std({ color: '#7d8084' })); p.rotation.x = -Math.PI / 2; p.receiveShadow = true; scene.add(p); } else world(o.dusk);
  model = await buildModel(o.model, { emissive: false, material: { roughness: 0.95, metalness: 0 } }); anim = o.anim; const an = o.model.animations.find((a) => a.name === anim); if (an) { L = an.length; loop = an.loop === 'loop'; }
  model.root.traverse((n) => { if (n.isMesh && /^lit_/.test(n.name)) { n.castShadow = false; n.material = [].concat(n.material).map((m) => new THREE.MeshBasicMaterial({ map: m.map, fog: false })); } }); scene.add(model.root);
  for (const e of o.model.arffornia.fx || []) { if (!e.anims.includes(anim)) continue; if (e.kind === 'light') { const l = new THREE.PointLight(e.color, 0, 0, 1.6); scene.add(l); lights.push({ e, l }); continue; }
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), e.lit ? new THREE.MeshBasicMaterial({ fog: false }) : std({}), e.count); im.castShadow = !e.lit; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); puffs.push({ e, im, ramp: e.colors.map((c) => new THREE.Color(c)) }); }
  for (const p of o.players || []) { const g = player(); g.position.set(p[0], p[3] || 0, p[1]); g.rotation.y = THREE.MathUtils.degToRad(p[2]); scene.add(g); }
  const D = o.dusk, reach = 62; scene.add(new THREE.HemisphereLight(D ? '#8d9ad6' : '#dfebfa', D ? '#5d4a4c' : '#8a8570', D ? 1.35 : 1.9));
  const k = new THREE.DirectionalLight(D ? '#ffb98c' : '#fff1da', D ? 1.5 : 2.6), ky = THREE.MathUtils.degToRad(o.sun ?? -25); k.position.set(Math.sin(ky) * 70, D ? 50 : 105, Math.cos(ky) * 70); k.target.position.set(0, 24, 0); k.position.y += 24; k.castShadow = true; k.shadow.mapSize.set(8192, 8192); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.05; Object.assign(k.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 320 }); scene.add(k, k.target);
  const cam = o.eye || (() => { const y = THREE.MathUtils.degToRad(o.yaw), p = THREE.MathUtils.degToRad(o.pitch); return [0, 1, 2].map((i) => o.target[i] + o.dist * [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)][i]); })();
  camera = new THREE.PerspectiveCamera(o.fov || 30, w / h, 0.2, 1500); camera.position.set(...cam); camera.lookAt(...o.target); step(o.t || 0);
  composer = new EffectComposer(R, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 })); composer.setSize(w, h); composer.addPass(new RenderPass(scene, camera));
  if (o.ao !== false) { const ao = new GTAOPass(scene, camera, w, h); ao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.4, thickness: 1.2, scale: 1, samples: 8 }); ao.blendIntensity = 0.7; composer.addPass(ao); }
  composer.addPass(new OutputPass());
}
window.VIEW = { init, frame(t) { if (t !== undefined) step(t); composer.render(); return document.getElementById('c').toDataURL('image/png'); } };
