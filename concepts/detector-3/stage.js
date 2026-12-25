// Still pictures: the sun and the sky are sampled light by light and added up, so shadows are soft and corners dark. No glow.
import { THREE, RAD, ground, loadAll, rays, spawn } from './engine.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), SUN = V(-0.52, 0.72, 0.62).normalize();
await loadAll([...document.querySelectorAll('script[id^="m:"]')].map((s) => s.id.slice(2)));
await document.fonts.load('700 30px "Chakra Petch"');
const camera = (a, w, h) => { const c = new THREE.PerspectiveCamera(a.fov || 28, w / h, 0.3, 260), y = a.yaw * RAD, p = a.pitch * RAD, at = V(...a.at); c.position.set(at.x + a.d * Math.sin(y) * Math.cos(p), at.y + a.d * Math.sin(p), at.z + a.d * Math.cos(y) * Math.cos(p)); c.lookAt(at); return c; };
const renderer = (w, h) => { const gl = window.gl ||= new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.setSize(w, h, false); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; return gl; };
const place = (scene, put) => { for (const p of put) { const o = spawn(p.id); o.root.position.set(...p.at); o.root.rotation.y = (p.yaw || 0) * RAD; if (p.scale) o.root.scale.setScalar(p.scale); scene.add(o.root); for (const [k, v] of Object.entries(p.pose || {})) o.bones.get(k).rotation.set(...v.map((q) => q * RAD)); for (const k of p.off || []) o.bones.get(k).visible = false; for (const [k, v] of Object.entries(p.grow || {})) o.bones.get(k).scale.setScalar(v); for (const [k, v] of Object.entries(p.move || {})) o.bones.get(k).position.add(V(...v).multiplyScalar(1 / 16)); } };
window.still = async (S, w, h, N) => {
  const gl = renderer(w, h), scene = new THREE.Scene(); ground(scene); scene.background = new THREE.Color(S.night ? '#0a0f1f' : '#a9cfe8'); scene.fog = new THREE.Fog(S.night ? '#0a0f1f' : '#b9d8ea', 60, 130); place(scene, S.put);
  rays(scene).set((S.rays || []).map((r) => ({ tone: r.tone || 'white', from: V(...r.a), to: r.sun ? V(...r.a).addScaledVector(SUN, r.sun) : V(...r.b), w: r.w || 0.16 })));
  const cam = camera(S.cam, w, h), at = V(...S.cam.at), L = new THREE.DirectionalLight('#fff', 1), q = S.reach || 12; L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.bias = -0.0004; L.shadow.normalBias = 0.025; Object.assign(L.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 120 }); L.shadow.camera.updateProjectionMatrix(); L.target.position.copy(at); scene.add(L, L.target);
  const one = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }), sum = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(); qs.add(quad); quad.frustumCulled = false;
  const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', add = new THREE.ShaderMaterial({ uniforms: { t: { value: one.texture }, k: { value: 1 / N } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*k,1.);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false });
  const out = new THREE.ShaderMaterial({ uniforms: { t: { value: sum.texture } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb;c=mix(c,c*c*(3.-2.*min(c,1.)),.18);c=pow(clamp(c,0.,1.),vec3(1./2.2));gl_FragColor=vec4(c,1.);}', depthTest: false });
  gl.setRenderTarget(sum); gl.setClearColor('#000', 1); gl.clear(); gl.autoClear = true; const Ns = Math.round(N / 3), Nk = N - Ns;
  for (let i = 0; i < N; i++) {
    const g = (i * 0.61803398875) % 1, e = (i * 0.75487766 + 0.5) % 1; let dir;
    if (i < Ns) { dir = SUN.clone().add(V((g - 0.5) * 0.06, (e - 0.5) * 0.06, ((g * 7) % 1 - 0.5) * 0.06)).normalize(); L.color.set('#ffedcb'); L.intensity = (S.night ? 0.5 : 3.5) * N / Ns; if (S.night) L.color.set('#9db4e6'); }
    else { const u = (i - Ns + 0.5) / Nk, el = 0.06 + 0.94 * u, az = i * 2.39996, r = Math.sqrt(1 - el * el); dir = V(Math.cos(az) * r, el, Math.sin(az) * r); L.color.set('#d5e6ff').lerp(new THREE.Color('#fff6e6'), Math.max(0, dir.dot(SUN)) * 0.6); L.intensity = (S.night ? 0.42 : 3.3) * (S.sky || 1) * N / Nk; if (S.night) L.color.set('#7f95cc'); }
    L.position.copy(at).addScaledVector(dir, 50); cam.setViewOffset(w, h, g - 0.5, e - 0.5, w, h); cam.updateProjectionMatrix();
    gl.setRenderTarget(one); gl.render(scene, cam); gl.setRenderTarget(sum); gl.autoClear = false; quad.material = add; gl.render(qs, flat); gl.autoClear = true;
  }
  gl.setRenderTarget(null); quad.material = out; gl.render(qs, flat); cam.clearViewOffset(); cam.updateProjectionMatrix(); one.dispose(); sum.dispose();
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(gl.domElement, 0, 0); const u = h / 1000 * (S.big || 1); x.font = `700 ${40 * u}px "Chakra Petch"`; x.textBaseline = 'middle';
  for (const m of S.marks || []) { // a word and a line to the thing it names
    const p = V(...m.p).project(cam), X = (p.x + 1) / 2 * w, Y = (1 - p.y) / 2 * h, W = x.measureText(m.t).width + 28 * u, H = 58 * u, bx = Math.max(8, Math.min(w - W - 8, X + m.d[0] * u - W / 2)), by = Math.max(8, Math.min(h - H - 8, Y + m.d[1] * u - H / 2));
    if (m.d[0] || Math.abs(m.d[1]) > 40) { x.strokeStyle = '#120d18'; x.lineWidth = 6 * u; x.beginPath(); x.moveTo(X, Y); x.lineTo(bx + W / 2, by + H / 2); x.stroke(); x.fillStyle = '#120d18'; x.fillRect(X - 8 * u, Y - 8 * u, 16 * u, 16 * u); }
    x.fillStyle = '#120d18'; x.fillRect(bx, by, W, H); x.fillStyle = m.c || '#ece6f5'; x.fillText(m.t, bx + 14 * u, by + H / 2 + 2 * u);
  }
  return c.toDataURL('image/png');
};
// black shapes on white, for the comparison of silhouettes
window.shape = (S, w, h) => { const gl = renderer(w, h), scene = new THREE.Scene(); scene.background = new THREE.Color('#fff'); place(scene, S.put); scene.overrideMaterial = new THREE.MeshBasicMaterial({ color: '#000' }); gl.setRenderTarget(null); gl.render(scene, camera(S.cam, w, h)); return gl.domElement.toDataURL('image/png'); };
document.body.dataset.ready = 1;
