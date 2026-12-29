// What the engine must draw besides the model: puffs, flames, halos, lamp cones, the hot trench.
import * as THREE from 'three';
const uL = { value: [...Array(8)].map(() => new THREE.Vector4()) }, uC = { value: [...Array(8)].map(() => new THREE.Color('#ffa050')) };
export const env = { uTime: { value: 0 }, uL, uC, uSun: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uDir: { value: new THREE.Vector3(0, 1, 0) }, uGold: { value: 0 }, uTeal: { value: 0 }, uVent: { value: 0 }, uClock: { value: 0 }, fogC: { value: new THREE.Color() } };
const VERT = `
attribute vec4 birth, vel, size, misc; uniform float uTime, uVent, uLoop, uGold, uTeal; uniform vec4 uL[8]; uniform vec3 uC[8]; uniform vec3 uSun, uAmb, uDir;
varying vec3 vCol; varying vec2 vUv; varying float vVis, vSeed, vDist, vGlow; varying vec3 vN;
float h(float n){ return fract(sin(n * 91.345) * 47453.5453); }
void main(){
  float age = uTime - birth.w; if (uLoop > 0.) age = mod(age, uLoop);
  float life = vel.w, u = age / life, kind = floor(misc.y + .5), sd = misc.x;
  if (age < 0. || u >= 1. || (uLoop > 0. && fract(sd * 7.31) > uVent)) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float d = size.z, k = (1. - exp(-d * age)) / d; vec3 p = birth.xyz + vel.xyz * k; float fall = .5 * size.w * age * age / (1. + age * abs(size.w) * .06); p.y -= fall;
  float s = mix(size.x, size.y, sqrt(u)) * (.7 + .6 * h(sd + 3.)); if (kind < 1.5 || kind > 5.5) s *= 1. - pow(smoothstep(.45, 1., u), 1.6);
  float fl = misc.z + s * (.28 + .4 * h(sd + 9.)); float hit = smoothstep(fl + 2.5, fl, p.y);
  if (misc.w > 0.) { vec2 o = normalize(vel.xz + vec2(h(sd) - .5, h(sd + 1.) - .5) * 9. + .0001); p.xz += o * misc.w * age * hit * 1.1; }
  p.y = max(p.y, fl); if (kind > 5.5 && kind < 6.5) { p.x += .22 * age + sin(age * .25 + birth.y * .05) * .5 * u; p.z += .09 * age; }
  if (kind == 3.) s *= 1. - smoothstep(.8, 1., u); if (kind == 4. || kind == 5.) s *= 1. - u * .5;
  float ang = kind == 3. ? (h(sd + 5.) - .5) * age * 9. : 0.; float ca = cos(ang), sa = sin(ang); vec3 q = position, n = normal; if (kind == 3.) { q.y *= .28; q.yz = vec2(ca * q.y - sa * q.z, sa * q.y + ca * q.z); n.yz = vec2(ca * n.y - sa * n.z, sa * n.y + ca * n.z); } if (kind == 2.) q.y *= 2.6; q.xz = vec2(ca * q.x - sa * q.z, sa * q.x + ca * q.z); n.xz = vec2(ca * n.x - sa * n.z, sa * n.x + ca * n.z);
  vec3 w = p + q * s; float tone = .86 + .1 * h(sd + 2.) + .07 * sin(p.x * .55 + p.y * .8) * sin(p.z * .6 - p.y * .5); vec3 a = vec3(.93, .915, .89);
  if (kind == 0.) a = mix(vec3(.95, .93, .9), vec3(.66, .645, .63), smoothstep(0., .8, u)); else if (kind == 1.) a = vec3(.95, .975, 1.); else if (kind == 2.) a = vec3(.62, .84, .95); else if (kind == 3.) a = vec3(.9, .97, 1.); else if (kind == 7.) a = vec3(.72, .67, .58); else if (kind == 6.) a = mix(vec3(.97, .95, .92), vec3(.8, .79, .79), u);
  a *= tone; float up = n.y * .5 + .5; vec3 bw = p * .42 + sd * .8; n = normalize(n + 1.1 * vec3(sin(bw.y * 1.3 + bw.z), .15 + .6 * sin(bw.x + bw.z * 1.2), sin(bw.x * 1.1 - bw.y))); up = clamp(n.y * .5 + .5, 0., 1.); vec3 lit = uAmb * mix(.36, .78, up) + uSun * (.6 * max(0., dot(n, uDir)) + .14);
  lit += vec3(1., .66, .36) * uGold * smoothstep(55., 170., p.y) * (.55 + .5 * max(0., dot(n, normalize(vec3(uDir.x, .1, uDir.z)))));
  vec3 glow = vec3(0.); for (int i = 0; i < 8; i++) { if (uL[i].w <= 0.) continue; vec3 r = uL[i].xyz - p; float dd = dot(r, r); glow += uC[i] * uL[i].w * (.66 + .34 * dot(n, r / sqrt(dd + .01))) / (1. + dd / 34.); }
  vCol = a * (lit + glow); vGlow = 0.;
  if (kind == 4.) { vCol = u < .3 ? mix(vec3(1.7, 1.5, 1.05), vec3(1.6, .82, .2), u / .3) : mix(vec3(1.6, .82, .2), vec3(.5, .13, .05), (u - .3) / .7); vCol = mix(vCol, vec3(vCol.b * 1.1 + .12, vCol.r * .92, vCol.r * .84), uTeal); vGlow = 1.; } if (kind == 5.) { vCol = mix(vec3(1.8, 1.35, .7), vec3(1.2, .35, .08), u); vGlow = 1.; }
  vVis = kind == 2. || kind == 3. || kind > 3.5 && kind < 5.5 ? 1. : 1. - .38 * smoothstep(.55, 1., u);
  vSeed = sd * 100.; vUv = uv; vN = n; vec4 mv = viewMatrix * vec4(w, 1.); vDist = -mv.z; gl_Position = projectionMatrix * mv; if (vDist < s * 1.2 + .5) gl_Position = vec4(2., 2., 2., 1.);
}`;
const FRAG = `
varying vec3 vCol; varying vec2 vUv; varying float vVis, vSeed, vDist, vGlow; varying vec3 vN; uniform vec3 fogC;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ vec2 c = floor(vUv * 6.); float r = h(c + floor(vSeed) + floor(vN.xy * 3.)); if (r > vVis) discard; vec3 col = vCol * (.94 + .1 * h(c + 7. + vSeed)); col = mix(col, fogC, (1. - vGlow) * .55 * smoothstep(200., 700., vDist)); gl_FragColor = vec4(col, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const cube = new THREE.BoxGeometry(1, 1, 1);
function puffMesh(data, from, to, loop) {
  const g = new THREE.InstancedBufferGeometry(); g.index = cube.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, cube.attributes[k]);
  for (const k of ['birth', 'vel', 'size', 'misc']) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(data[k].slice(from * 4, to * 4)), 4)); g.instanceCount = to - from;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...env, uLoop: { value: loop }, ...(loop ? { uTime: env.uClock } : {}) } })); m.frustumCulled = false; m.userData.count = to - from; return m;
}
export const puffs = (data, loop = 0) => puffMesh(data, 0, data.misc.length / 4, loop);
// a launch in slices of two seconds of births (the data is sorted): only the slices with a puff alive are drawn
export function show(data) {
  const n = data.misc.length / 4, root = new THREE.Group(), born = (i) => data.birth[i * 4 + 3]; let from = 0;
  while (from < n) { let to = from, end = 0; const t0 = born(from); while (to < n && (born(to) < t0 + 2 || to - from < 60)) { end = Math.max(end, born(to) + data.vel[to * 4 + 3]); to++; } const m = puffMesh(data, from, to, 0); m.userData.t = [t0, end]; root.add(m); from = to; }
  root.userData.at = (t) => { for (const m of root.children) m.visible = t >= m.userData.t[0] && t <= m.userData.t[1]; };
  root.userData.alive = (t) => { let k = 0; for (let i = 0; i < n && born(i) <= t; i++) if (t < born(i) + data.vel[i * 4 + 3]) k++; return k; }; return root;
}
// ------------------------------------------------------------------ flames: a soft orange sheath and a hot core with shock diamonds
const tube = new THREE.CylinderGeometry(1, 1, 1, 14, 40, true); tube.translate(0, -0.5, 0);
const flameMat = (core) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: env.uClock, len: { value: 6 }, rad: { value: 0.7 }, k: { value: 1 }, wide: { value: 0 }, teal: env.uTeal },
  vertexShader: `uniform float t, len, rad, k, wide; varying float v; varying vec3 n, e; varying float a; float h(float x){ return fract(sin(x * 91.7) * 43758.5); }
  void main(){ v = -position.y; float wob = 1. + .07 * sin(v * 26. - t * 38.) + .05 * sin(v * 11. - t * 61.); float r = rad * ${core ? '(.78 - .5 * v + .16 * cos(v * len * 1.9)) * (1. - v * .35)' : '(1. + (.55 + wide * 2.2) * smoothstep(0., .5, v) - .55 * smoothstep(.4, 1., v))'} * wob; a = atan(position.x, position.z); vec3 p = vec3(position.x * r, -v * len * (1. + .04 * sin(t * 47.)), position.z * r); vec4 mv = modelViewMatrix * vec4(p, 1.); n = normalize(normalMatrix * vec3(position.x, 0., position.z)); e = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float t, len, k, rad, teal; varying float v, a; varying vec3 n, e; float h(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5453); }
  void main(){ float px = 8.; vec2 c = vec2(floor(a * rad * px + 40.), floor((v * len) * px * .5 + t * 46.)); float ns = h(vec2(c.x, floor(c.y / 3.))), f = pow(abs(dot(normalize(n), normalize(e))), ${core ? '1.2' : '1.7'}); float V = floor(v * len * 8.) / (len * 8.);
  ${core ? `float dia = pow(.5 + .5 * cos(V * len * 1.9), 5.) * (1. - V); vec3 col = mix(vec3(.62, 1., .95), vec3(1., .86, .55), smoothstep(.0, .55, V)); col = mix(col, mix(vec3(.9, 1., .98), vec3(.35, 1., .9), smoothstep(.1, .7, V)), teal); col += vec3(1., .98, .9) * dia * 1.5; float al = (.95 - smoothstep(.45, 1., V + ns * .22)) * f;` : 'vec3 col = mix(vec3(1., .66, .26), vec3(1., .3, .06), smoothstep(.05, .8, V + ns * .15)); col = mix(col, mix(vec3(.35, 1., .9), vec3(.02, .62, .68), smoothstep(.05, .8, V + ns * .15)), teal); float al = .62 * (1. - smoothstep(.25, 1., V + ns * .3)) * f * (.75 + .25 * ns);'}
  gl_FragColor = vec4(col * al * k, al * k);
#include <colorspace_fragment>
}` });
export function flame(rad) { const g = new THREE.Group(), o = new THREE.Mesh(tube, flameMat(false)), c = new THREE.Mesh(tube, flameMat(true)); o.renderOrder = 6; c.renderOrder = 7; o.frustumCulled = c.frustumCulled = false; g.add(o, c); g.userData.set = (len, k, wide = 0) => { g.visible = k > 0.01; for (const [m, r, l] of [[o, 1.15, 1], [c, 0.8, 0.72]]) { const u = m.material.uniforms; u.len.value = Math.max(0.6, len * l); u.rad.value = rad * r; u.k.value = k * (m === c ? 1.15 : 0.95); u.wide.value = wide; } }; return g; }
// ------------------------------------------------------------------ halos and cones
const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), d = x.createImageData(64, 64); for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const r = Math.min(1, Math.hypot(i - 31.5, j - 31.5) / 31.5), v = (1 - r) ** 2.6 * 255, o = (j * 64 + i) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = v; d.data[o + 3] = 255; } x.putImageData(d, 0, 0); return new THREE.CanvasTexture(c); })();
export function halo(color, size) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.scale.setScalar(size); s.renderOrder = 8; s.userData = { size, color: new THREE.Color(color) }; return s; }
const coneGeo = new THREE.CylinderGeometry(0.42, 4.6, 34, 20, 1, true); coneGeo.translate(0, -17, 0); coneGeo.rotateX(-Math.PI / 2);
export function cone(color) { const m = new THREE.Mesh(coneGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, k: { value: 0 } }, vertexShader: 'varying float d; varying vec3 n, e; void main(){ d = position.z / 34.; vec4 mv = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; e = -mv.xyz; gl_Position = projectionMatrix * mv; }', fragmentShader: 'varying float d; varying vec3 n, e; uniform vec3 c; uniform float k; void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 2.2); gl_FragColor = vec4(c * k * f * pow(1. - clamp(d, 0., 1.), 1.7), 1.); }' })); m.renderOrder = 5; m.frustumCulled = false; return m; }
// ------------------------------------------------------------------ the trench floor glowing after a launch
export function hotTrench() { const g = new THREE.Group(), u = { h: { value: 0 }, t: env.uClock }; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 7.1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 p; uniform float h, t; float r(vec2 q){ return fract(sin(dot(q, vec2(12.98, 78.23))) * 43758.5453); } void main(){ vec2 c = floor(p * 16.); vec2 b = floor(p * vec2(1.4, 2.)); float n = r(floor(p * 5.)) * .16 + r(c) * .06 + r(b) * .38 + .1 * sin(t * 2. + r(b) * 6.3); float d = 1. - smoothstep(1., 4.4, length(p * vec2(1., 1.1))); float k = clamp(h * (1.5 + d) - n * .8, 0., 1.6); gl_FragColor = vec4(vec3(1.25, .4, .07) * k + vec3(.4, .5, .35) * max(0., k - .75), 1.); }` })); const a = Math.atan2(27, 122); m.rotation.set(-Math.PI / 2, 0, 0); const q = new THREE.Group(); q.add(m); q.position.set(s * 61 / 16, (262 + 24.6) / 16, 0); q.rotation.z = -s * a; g.add(q); } g.userData.set = (h) => { u.h.value = h; g.visible = h > 0.01; }; return g; }
