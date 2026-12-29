// Several models on one true-scale block floor, with a player: same loader and light as tools/view, no glow, no bloom.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { buildModel, pose } from '../../../render/bbmodel.js';

let R, scene, camera, composer, items = [], fx = [];
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const tex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { x.fillStyle = fn(i, j); x.fillRect(i, j, 1, 1); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
// polished-stone blocks, two tones on a checker so blocks can be counted
const floorTex = () => tex(32, 32, (i, j) => { const u = i % 16, v = j % 16, k = ((i >> 4) + (j >> 4)) % 2, e = u === 0 || v === 0 ? -9 : u === 15 || v === 15 ? 5 : 0, n = Math.floor((hash(i * 7 + j * 131) - 0.5) * 5), g = (k ? 118 : 110) + e + n; return `rgb(${g},${g + 1},${g + 4})`; });
function player() {
  const g = new THREE.Group();
  const part = (w, h, d, x, y, z, col, face) => {
    const mk = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }); const m = Array(6).fill(mk(col)); if (face) m[4] = new THREE.MeshStandardMaterial({ map: face, roughness: 0.9 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b);
  };
  const S = '#b98a6b', H = '#3d2a1c'; const F = ['hhhhhhhh', 'hhhhhhhh', 'hssssssh', 'ssssssss', 'swbssbws', 'sssnnsss', 'ssmmmmss', 'ssssssss'];
  const face = tex(8, 8, (i, j) => ({ h: H, s: S, w: '#fff', b: '#3a5a8c', n: '#9c6c50', m: '#7c4a38' })[F[j][i]]);
  part(0.47, 0.35, 0.47, 0, 1.53, 0, S, face); part(0.48, 0.12, 0.48, 0, 1.765, 0, H);
  part(0.47, 0.7, 0.235, 0, 1.055, 0, '#2f6f7a'); for (const s of [-1, 1]) { part(0.23, 0.25, 0.235, s * 0.352, 1.28, 0, '#2f6f7a'); part(0.23, 0.45, 0.235, s * 0.352, 0.93, 0, S); part(0.232, 0.6, 0.235, s * 0.118, 0.4, 0, '#3b4270'); part(0.234, 0.1, 0.24, s * 0.118, 0.05, 0, '#45413d'); }
  return g;
}
function poseAll(t) {
  for (const it of items) if (it.anim) pose(it.model, it.t !== undefined ? it.t : t, it.anim);
  for (const { e, ps, life, g, len } of fx) {
    const tt = t % len, smoke = e.kind === 'smoke', [x, y, z] = e.at.map((v) => v / 16);
    // whole numbers of puffs per loop keep the loop seamless
    ps.forEach((m, i) => {
      const n = Math.max(1, Math.round(len / life)), ph = (tt / len) * n + i / ps.length, age = ph % 1, born = ((ph - age - i / ps.length) / n) * len, bt = ((born % len) + len) % len;
      const k = Math.floor(ph) % n; m.visible = !e.when || e.when.some(([a, b]) => bt >= a && bt <= b);
      const jx = hash(i * 13 + k * 7) - 0.5, jz = hash(i * 29 + k * 3) - 0.5, sp = (e.spread || 2) / 16, dir = e.dir || [0, 1, 0], d = age * (e.rise || 24) / 16;
      m.position.set(x + jx * sp * (1 + age * 2.5) + dir[0] * d + age * (e.drift || 0) / 16, y + dir[1] * d, z + jz * sp * (1 + age * 2.5) + dir[2] * d);
      m.scale.setScalar((1.6 + age * 3.6) * (e.size || 1) / 16); m.material.opacity = (smoke ? 0.75 : 0.85) * Math.min(1, age * 8) * (1 - age);
    });
  }
}
async function init(o) {
  const [w, h] = o.size, canvas = document.getElementById('c'); canvas.width = w; canvas.height = h;
  R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(w, h, false); R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene(); scene.background = new THREE.Color(o.bg || (o.night ? '#0b1020' : '#a9b4be')); if (!o.ortho) scene.fog = new THREE.Fog(o.bg || (o.night ? '#0b1020' : '#a9b4be'), 16, 48);
  for (const q of o.items) {
    const model = await buildModel(q.model, { emissive: false, material: { roughness: 0.95, metalness: 0 } });
    const glow = o.night && q.glowmask ? await new THREE.TextureLoader().loadAsync(q.glowmask) : null; if (glow) { glow.colorSpace = THREE.SRGBColorSpace; glow.magFilter = THREE.NearestFilter; }
    model.root.traverse((n) => { if (!n.isMesh) return; if (glow) for (const m of [].concat(n.material)) { m.emissiveMap = glow; m.emissive = new THREE.Color(1, 1, 1); m.emissiveIntensity = 1.5; m.needsUpdate = true; } n.castShadow = !/^glass/.test(n.name); for (const m of [].concat(n.material)) { if (m.transparent) { m.opacity = 0.25; m.color = new THREE.Color('#cfe6ee'); } if (o.clay) { m.map = null; m.color = new THREE.Color('#b9b2a6'); } } });
    const g = new THREE.Group(); g.add(model.root); g.position.set(q.at?.[0] || 0, 0, q.at?.[1] || 0); g.rotation.y = THREE.MathUtils.degToRad(q.yaw || 0); scene.add(g); items.push({ model, anim: q.anim, t: q.t });
    const an = q.model.animations.find((a) => a.name === q.anim);
    for (const e of (an && o.fx !== false ? q.model.arffornia.fx || [] : [])) { if (e.anims && !e.anims.includes(q.anim)) continue; const ps = []; for (let i = 0; i < (e.count || 8); i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: e.color || (e.kind === 'smoke' ? '#77716c' : '#f1f3f4'), roughness: 1, transparent: true, depthWrite: false })); m.renderOrder = 4; g.add(m); ps.push(m); } fx.push({ e, ps, life: e.life || 2, g, len: an.length }); }
  }
  for (const p of o.players || []) { const g = player(); g.position.set(p.at[0], 0, p.at[1]); g.rotation.y = THREE.MathUtils.degToRad(p.yaw || 0); scene.add(g); }
  poseAll(o.t || 0);
  const T = new THREE.Vector3(...(o.target || [0, 1.2, 0]));
  scene.add(new THREE.HemisphereLight(o.night ? '#7f97c9' : '#dfe8f2', o.night ? '#2a2830' : '#6d655c', o.night ? 0.75 : 1.9));
  const key = new THREE.DirectionalLight(o.night ? '#a9c0f0' : '#fff0dc', o.night ? 0.55 : 2.5), ky = THREE.MathUtils.degToRad(o.sun ?? -30); key.position.set(T.x + Math.sin(ky) * 14, T.y + 17, T.z + Math.cos(ky) * 14); key.target.position.copy(T); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 }); scene.add(key, key.target);
  const ft = floorTex(); ft.repeat.set(60, 60); const off = o.floorOffset || [0, 0]; const fl = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: ft, roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.position.set(off[0], -0.002, off[1]); fl.receiveShadow = true; scene.add(fl);
  const yaw = THREE.MathUtils.degToRad(o.yaw ?? 30), pit = THREE.MathUtils.degToRad(o.pitch ?? 22), dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit));
  if (o.ortho) { const H = o.ortho, W = H * w / h; camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 100); camera.position.copy(T).addScaledVector(dir, 40); }
  else { camera = new THREE.PerspectiveCamera(o.fov || 32, w / h, 0.1, 200); camera.position.copy(T).addScaledVector(dir, o.dist || 9); }
  camera.lookAt(T);
  composer = new EffectComposer(R); composer.setPixelRatio(1); composer.setSize(w, h); composer.addPass(new RenderPass(scene, camera));
  if (!o.ortho && o.ao !== false) { const ao = new GTAOPass(scene, camera, w, h); ao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.4, thickness: 1.2, scale: 1, samples: 12 }); ao.blendIntensity = 0.75; composer.addPass(ao); }
  composer.addPass(new OutputPass()); composer.addPass(new SMAAPass(w, h));
  return {};
}
window.VIEW = { init, frame(t) { if (t !== undefined) poseAll(t); composer.render(); return document.getElementById('c').toDataURL('image/png'); } };
