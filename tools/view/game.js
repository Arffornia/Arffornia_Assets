// The model lit as the game lights a block entity without shaders: two fixed lights on each face, no cast shadow, no
// ambient occlusion. Relief that only shows in tools/view (soft shadows) does not exist for a player: judge it here.
import * as THREE from 'three';
import { buildModel, pose } from '../../render/bbmodel.js';

const VERT = 'varying vec2 vUv; varying vec3 vN; varying float vD; void main() { vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 p = viewMatrix * modelMatrix * vec4(position, 1.0); vD = length(p.xyz); gl_Position = projectionMatrix * p; }';
const FRAG = `uniform sampler2D map, glow; uniform vec3 light, fog; uniform bool hasGlow; varying vec2 vUv; varying vec3 vN; varying float vD;
void main() {
  vec4 t = texture2D(map, vUv); if (t.a < 0.1) discard;
  float s = min(1.0, 0.4 + 0.6 * (max(0.0, dot(normalize(vec3(0.2, 1.0, -0.7)), vN)) + max(0.0, dot(normalize(vec3(-0.2, 1.0, 0.7)), vN))));
  vec3 c = t.rgb * s * light; if (hasGlow) { vec4 g = texture2D(glow, vUv); if (g.a > 0.5) c = g.rgb; }
  gl_FragColor = vec4(mix(c, fog, smoothstep(24.0, 60.0, vD)), 1.0);
}`;
const raw = (t) => { t.colorSpace = THREE.NoColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
function floorTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const u = i % 16, v = j % 16, g = 124 + (((i >> 4) + (j >> 4)) % 2 ? 7 : 0) - (u === 15 || v === 15 ? 26 : 0) + (u === 0 || v === 0 ? 10 : 0); x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(i, j, 1, 1); }
  const t = raw(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); return t;
}
let R, scene, camera, model, clip;
async function init(o) {
  const [w, h] = o.size, canvas = document.getElementById('c'), light = new THREE.Vector3(...(o.night ? [0.38, 0.4, 0.52] : [1, 1, 1])), sky = o.night ? '#0a0e1a' : '#a9c6f5', fog = new THREE.Vector3(...[1, 3, 5].map((i) => parseInt(sky.slice(i, i + 2), 16) / 255));
  R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.setSize(w, h, false); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; THREE.ColorManagement.enabled = false;
  scene = new THREE.Scene(); scene.background = new THREE.Color(sky);
  const glow = o.glowmask ? raw(await new THREE.TextureLoader().loadAsync(o.glowmask)) : null;
  const shader = (map, g) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { map: { value: map }, glow: { value: g }, hasGlow: { value: !!g }, light: { value: light }, fog: { value: fog } } });
  model = await buildModel(o.model, { emissive: false }); clip = o.anim;
  model.root.traverse((n) => { if (!n.isMesh) return; const one = (m) => { if (!m.map) return m; if (glow && glow.flipY !== m.map.flipY) { glow.flipY = m.map.flipY; glow.needsUpdate = true; } return shader(raw(m.map), glow); }; n.material = Array.isArray(n.material) ? n.material.map(one) : one(n.material); });
  scene.add(model.root);
  const t = floorTexture(), plane = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(light.x, light.y, light.z) })); plane.rotation.x = -Math.PI / 2; plane.position.set(0.5, -0.002, 0.5); scene.add(plane);
  const yaw = THREE.MathUtils.degToRad(o.yaw), pitch = THREE.MathUtils.degToRad(o.pitch), T = new THREE.Vector3(...o.target);
  camera = new THREE.PerspectiveCamera(o.fov || 50, w / h, 0.05, 200); camera.position.copy(T).add(new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(o.dist)); camera.lookAt(T);
  return {};
}
window.VIEW = { init, frame(t) { if (clip) pose(model, t || 0, clip); R.render(scene, camera); return document.getElementById('c').toDataURL('image/png'); } };
