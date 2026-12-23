// Plain stage for the ground modules: a .bbmodel, the page's own sky and light, a player for scale, lamps that really light at night.
import * as THREE from 'three';
import { buildWorld, player } from '../c5_page/world.js';
import { idlePose, lampBones } from '../c5_motion.mjs';
import { groundPose } from '../c6_ground_motion.mjs';

const RAD = Math.PI / 180, S = 1 / 16, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1.5, 0.05, 1500), R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
document.body.append(R.domElement); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.06;
const world = buildWorld(scene), quay = scene.children[1], one = player('#2f6f7a'), models = {}; scene.add(one); for (const p of world.crew) p.visible = false;
const pool = [...Array(8)].map(() => { const l = new THREE.PointLight('#ffc27a', 0, 11, 1.4); scene.add(l); return l; });
const QUAD = { south: [[0, 1, 1], [1, 1, 1], [0, 0, 1], [1, 0, 1]], north: [[1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]], east: [[1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0]], west: [[0, 1, 0], [0, 1, 1], [0, 0, 0], [0, 0, 1]], up: [[0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1]], down: [[0, 0, 1], [1, 0, 1], [0, 0, 0], [1, 0, 0]] };
const ORDER = ['north', 'south', 'east', 'west', 'up', 'down'];
const E = (r) => new THREE.Euler(...r.map((v) => v * RAD), 'ZYX');
// what the ground stands around: the c5 tower without its ground parts
const GROUND = /^(st_|port_|un\d|lv_|lit_(lever|sign|stand|board|yard|pict|gauge|plot|house_|cap\d|red_py)|fm_|frost_f|wn_|wh_|pn_|fu_|pw_|py\d|wr\d|pl_|plt_|rs_|yd3|[a-z-]*\d?_l(foot|pole|cap)$|lm_|fl_(case|hood)m|lit_flm|console|cons|(winch|fuel|power)_board|(wn|fu|pw)_)/;
async function load(id, json) {
  json.elements.forEach((e, i) => { e.at = i; });
  if (id === 'stage') json.elements = json.elements.filter((e) => !GROUND.test(e.name) || /^lit_(tl|cd)/.test(e.name)); json.elements.forEach((e, i) => { e.at = i; });
  const img = new Image(); img.src = json.textures[0].source; await img.decode(); const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true;
  const solid = new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.4, shadowSide: THREE.DoubleSide }), lit = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.4, toneMapped: false }), depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.4 });
  const W = json.resolution.width, H = json.resolution.height, by = new Map(json.elements.map((e) => [e.uuid, e])), root = new THREE.Group(), bones = new Map(), lamps = [], extra = {};
  const walk = (nodes, parent, o) => { const bin = { solid: { p: [], n: [], u: [], i: [], q: [] }, lit: { p: [], n: [], u: [], i: [], q: [] }, go: { p: [], n: [], u: [], i: [], q: [] }, warn: { p: [], n: [], u: [], i: [], q: [] } };
    for (const n of nodes) { if (typeof n !== 'string') { const O = n.origin || [0, 0, 0], g = new THREE.Group(); g.position.set(...O.map((v, i) => (v - o[i]) * S)); g.rotation.copy(E(n.rotation || [0, 0, 0])); g.userData = { p: g.position.clone(), r: n.rotation || [0, 0, 0] }; bones.set(n.name, g); parent.add(g); walk(n.children, g, O); continue; }
      const e = by.get(n); if (!e) continue; const c = e.origin || o, M = new THREE.Matrix4().makeTranslation(...c.map((v, i) => (v - o[i]) * S)).multiply(new THREE.Matrix4().makeRotationFromEuler(E(e.rotation || [0, 0, 0]))).multiply(new THREE.Matrix4().makeScale(S, S, S)).multiply(new THREE.Matrix4().makeTranslation(...c.map((v) => -v))), b = bin[/^lit_(go|warn)/.exec(e.name)?.[1] || (/^lit_/.test(e.name) ? 'lit' : 'solid')];
      if (/^lit_(yard|stand)/.test(e.name)) { const l = new THREE.Object3D(); l.position.copy(new THREE.Vector3(...e.from.map((v, i) => (v + e.to[i]) / 2)).applyMatrix4(M)); l.position.y -= 0.35; parent.add(l); lamps.push(l); }
      for (const [f, q] of Object.entries(QUAD)) { const F = e.faces[f]; if (!F || F.texture === null || F.texture === undefined) continue; const v = q.map((k) => new THREE.Vector3(...k.map((s, i) => (s ? e.to[i] : e.from[i]))).applyMatrix4(M)), nn = v[2].clone().sub(v[0]).cross(v[1].clone().sub(v[0])).normalize(), s = b.p.length / 3, [x0, y0, x1, y1] = F.uv; for (const w of v) { b.p.push(w.x, w.y, w.z); b.n.push(nn.x, nn.y, nn.z); const id = e.at * 6 + ORDER.indexOf(f) + 1; b.q.push((id & 255) / 255, ((id >> 8) & 255) / 255, ((id >> 16) & 255) / 255); } b.u.push(x0 / W, 1 - y0 / H, x1 / W, 1 - y0 / H, x0 / W, 1 - y1 / H, x1 / W, 1 - y1 / H); b.i.push(s, s + 2, s + 1, s + 1, s + 2, s + 3); } }
    for (const [k, b] of Object.entries(bin)) if (b.i.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute('fid', new THREE.Float32BufferAttribute(b.q, 3)); g.setIndex(b.i); const m = new THREE.Mesh(g, k === 'solid' ? solid : k === 'lit' ? lit : (extra[k] ||= lit.clone())); m.castShadow = m.receiveShadow = k === 'solid'; m.customDepthMaterial = depth; m.frustumCulled = false; parent.add(m); } };
  walk(json.outliner, root, [0, 0, 0]); root.visible = false; scene.add(root); models[id] = { root, bones, lamps, extra };
}
const pose = { c5: (s) => { const p = idlePose(s.fill ?? 0, s.t ?? 0, 0, s.level); return { ...p.bones, ...lampBones(p.sig) }; }, c6: groundPose };
function snap(o) {
  for (const [k, m] of Object.entries(models)) m.root.visible = k === o.id || (k === 'stage' && o.id === 'c6' && !o.bare); quay.visible = o.id === 'c5'; const m = models[o.id]; world.level(o.level ?? 3); for (const [q, id] of o.id === 'c6' && models.stage ? [[models.stage, 'c5'], [m, 'c6']] : [[m, o.id]]) { const B = pose[id]({ level: 3, fill: 0, t: 0, ...o, ...(q === models.stage ? { fill: 0 } : {}) });
  for (const [k, g] of q.bones) { const t = B[k] || {}, p = t.p || [0, 0, 0], r = t.r || [0, 0, 0], s = t.s || [1, 1, 1]; g.position.set(g.userData.p.x + p[0] * S, g.userData.p.y + p[1] * S, g.userData.p.z + p[2] * S); g.rotation.set(...g.userData.r.map((v, i) => (v + r[i]) * RAD), 'ZYX'); g.visible = s[0] > 0.02; if (g.visible) g.scale.set(...s); } }
  for (const [k, on] of [['go', (o.fill ?? 0) > 0.999], ['warn', o.cd !== undefined && o.cd !== null]]) m.extra[k]?.color.setScalar(on ? 1 : 0.28);
  const [w, h] = o.size || [1100, 760]; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = o.fov || 60; cam.position.set(...o.eye); cam.lookAt(...o.at); cam.updateProjectionMatrix(); world.set(o.sky ?? 0); const near = new THREE.Vector3(...o.at); world.sun.target.position.copy(near); world.sun.target.updateMatrixWorld(); const d = o.zone || 16; Object.assign(world.sun.shadow.camera, { left: -d, right: d, top: d, bottom: -d }); world.sun.shadow.camera.updateProjectionMatrix(); world.sun.shadow.normalBias = 0.02; world.sun.position.copy(world.dir).multiplyScalar(190).add(near);
  one.visible = !!o.man; if (o.man) { one.position.set(o.man[0], 0.06, o.man[1]); one.rotation.y = (o.man[2] || 0) * RAD; }
  scene.updateMatrixWorld(true); const v = new THREE.Vector3(), on = m.lamps.filter((l) => { for (let p = l; p; p = p.parent) if (!p.visible) return false; return true; }).map((l) => l.getWorldPosition(v).clone()).sort((a, b) => a.distanceTo(near) - b.distanceTo(near)); pool.forEach((l, i) => { l.visible = i < 8; l.intensity = on[i] ? 20 * Math.max(0, world.night - 0.2) : 0; if (on[i]) l.position.copy(on[i]); });
  R.render(scene, cam); R.render(scene, cam); return R.domElement.toDataURL('image/jpeg', 0.92);
}
// how many pixels of every face show from the places given: snap() sets the pose, then each [eye, target] is drawn with one colour per face
let ids, rt, buf; const hit = {};
function seen(o, cams, free) {
  snap({ ...o, eye: [0, 3, 40], at: [0, 1, 0], size: [320, 200] }); const m = models[o.id]; rt ||= new THREE.WebGLRenderTarget(800, 560, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); buf ||= new Uint8Array(800 * 560 * 4); let map; m.root.traverse((q) => { if (q.isMesh) map ||= q.material.map; });
  ids ||= new THREE.ShaderMaterial({ uniforms: { map: { value: map } }, vertexShader: 'attribute vec3 fid; varying vec3 c; varying vec2 w; void main(){ c = fid; w = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D map; varying vec3 c; varying vec2 w; void main(){ if (texture2D(map, w).a < .4) discard; gl_FragColor = vec4(c, 1.); }' });
  const lone = new THREE.Scene(), eye = new THREE.PerspectiveCamera(80, 800 / 560, 0.05, 300), down = new THREE.Raycaster(); lone.background = new THREE.Color(0); lone.add(m.root); lone.overrideMaterial = ids; const H = (hit[o.id] ||= new Map()); let n = 0;
  if (free) cams = cams.filter(([e]) => { down.set(new THREE.Vector3(e[0], 5, e[2]), new THREE.Vector3(0, -1, 0)); const h = down.intersectObject(m.root, true)[0]; return h && h.point.y < 0.45; });
  R.setRenderTarget(rt); for (const [e, a] of cams) { eye.position.set(...e); eye.lookAt(...a); R.render(lone, eye); R.readRenderTargetPixels(rt, 0, 0, 800, 560, buf); for (let i = 0; i < buf.length; i += 4) { const id = buf[i] | (buf[i + 1] << 8) | (buf[i + 2] << 16); if (id) H.set(id, (H.get(id) || 0) + 1); } n++; } R.setRenderTarget(null); scene.add(m.root); return n;
}
window.VIEW = { load, snap, seen, hits: (id) => [...hit[id]] };
