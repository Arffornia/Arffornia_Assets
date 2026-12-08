// Headless render stage for cosmetics and pets, driven by tools/wardrobe/render.mjs through tools/view/driver.mjs.
// window.VIEW.init(o) builds the scene; window.VIEW.frame(f) poses it at f = { t, yaw, pose } and returns a PNG.
//   o: { size, items: [{ model (bbmodel json), glowmask }], rig: 'wide'|'slim'|null, pose, yaw, pitch, t,
//        walk (px/s: the floor scrolls under a walking pet), petAt (px), zoom, frame: 'player'|'item',
//        clay: true (items untextured, one grey: a blockout is judged on its shape) | 'silhouette' (items flat black) }
// Yaw 180 looks at the player's face, 0 at the back.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { buildRig, setPose, loadItem, mount, animate } from './wardrobe3d.js';

let R, scene, camera, composer, rig, items = [], opts, floorTex, target, radius;

function floorTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#3b4048'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#4a5059'; x.fillRect(0, 0, 64, 2); x.fillRect(0, 0, 2, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

function place(yaw) {
  const pitch = THREE.MathUtils.degToRad(opts.pitch ?? 14), y = THREE.MathUtils.degToRad(yaw);
  const dir = new THREE.Vector3(Math.sin(y) * Math.cos(pitch), Math.sin(pitch), Math.cos(y) * Math.cos(pitch));
  const fov = 30, dist = (radius * (opts.zoom || 1.05)) / Math.sin(THREE.MathUtils.degToRad(fov / 2));
  camera.position.copy(target).addScaledVector(dir, dist); camera.lookAt(target);
}

export async function init(o) {
  opts = o; const [w, h] = o.size;
  const canvas = document.getElementById('c'); canvas.width = w; canvas.height = h;
  R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(w, h, false); R.outputColorSpace = THREE.SRGBColorSpace;
  // look 'mc' (default): what a player sees in game. Minecraft draws an entity texture times a fixed light (ambient
  // 0.4 plus two 0.6 lights from above, no tone mapping; three.js divides diffuse by pi, hence the factor); the 'studio' look (AgX, exposure 1.3, coloured lights)
  // washed the house orange out to peach and made the v2 textures read as mud.
  const mc = (o.look || 'mc') === 'mc';
  R.toneMapping = mc ? THREE.NoToneMapping : THREE.AgXToneMapping; R.toneMappingExposure = mc ? 1 : 1.3; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene(); scene.background = new THREE.Color(o.bg || '#1d2228');

  if (o.rig) { rig = buildRig(o.rig); scene.add(rig.root); setPose(rig, o.pose || 'idle'); }
  for (const it of o.items || []) {
    const item = await loadItem(it.model, o.clay ? null : it.glowmask, { glow: it.glow });
    if (o.clay) item.model.root.traverse((n) => { if (n.isMesh) n.material = o.clay === 'silhouette' ? new THREE.MeshBasicMaterial({ color: '#101215' }) : new THREE.MeshStandardMaterial({ color: '#b9b2a6', roughness: 0.9 }); });
    item.anim = it.anim || item.anim;
    if (rig) mount(rig, item, { petAt: o.petAt || [16, 0, 6], petYaw: o.petYaw || 0, scene });
    else { item.holder.rotation.y = THREE.MathUtils.degToRad(o.petYaw || 0); scene.add(item.holder); }
    items.push(item);
  }
  for (const it of items) animate(it, o.t || 0);

  // floor: one tile per block
  floorTex = floorTexture(); floorTex.repeat.set(40, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // framing: fixed for the whole render (a turntable must not breathe): the player, or the item alone
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3();
  if (rig && o.frame !== 'item') box.expandByObject(rig.root);
  for (const it of items) if (!rig || o.frame === 'item' || it.kind === 'pet') box.expandByObject(it.holder);
  if (box.isEmpty()) box.setFromCenterAndSize(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 2, 1));
  target = box.getCenter(new THREE.Vector3()); radius = box.getBoundingSphere(new THREE.Sphere()).radius;
  if (o.targetDy) target.y += o.targetDy;

  camera = new THREE.PerspectiveCamera(30, w / h, 0.02, 200); place(o.yaw ?? 215);
  if (mc) {
    scene.add(new THREE.AmbientLight('#ffffff', 0.4 * Math.PI));
    for (const dir of [[0.2, 1, -0.7], [-0.2, 1, 0.7]]) {
      const l = new THREE.DirectionalLight('#ffffff', 0.6 * Math.PI); l.position.set(target.x + dir[0] * 5, target.y + dir[1] * 5, target.z + dir[2] * 5); l.target.position.copy(target); scene.add(l, l.target);
    }
  } else {
    scene.add(new THREE.HemisphereLight('#c8d4e0', '#3a3530', 1.2));
    const key = new THREE.DirectionalLight('#ffe7cf', 3.0); key.position.set(target.x - 3, target.y + 6, target.z + 4); key.target.position.copy(target);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01;
    Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.1, far: 20 }); scene.add(key, key.target);
    const rim = new THREE.DirectionalLight('#8fc8ff', 1.5); rim.position.set(target.x + 4, target.y + 2, target.z - 4); scene.add(rim);
    const fillL = new THREE.DirectionalLight('#ffffff', 0.6); fillL.position.set(target.x + 4, target.y + 1, target.z + 3); scene.add(fillL);
  }
  composer = new EffectComposer(R); composer.setPixelRatio(1); composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), o.bloom ?? (mc ? 0.25 : 0.45), 0.4, 0.85));
  composer.addPass(new OutputPass());
  composer.addPass(new SMAAPass(w, h));
  return { radius, target: target.toArray() };
}

export function frame(f = {}) {
  if (f.pose && rig) setPose(rig, f.pose);
  if (f.t !== undefined) {
    for (const it of items) animate(it, f.t);
    if (opts.walk) floorTex.offset.y = ((f.t * opts.walk) / 16) % 1;
  }
  if (f.yaw !== undefined) place(f.yaw);
  composer.render();
  return document.getElementById('c').toDataURL('image/png');
}

window.VIEW = { init, frame };
