import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildWorld, heightAt } from './world.js';
import { atlas, buildModel, applyPose } from './model.js';
import { env, puffs, flame, halo, cone, hotTrench } from './fx.js';
import { makeSound } from './sound.js';
import { GRADES, idlePose, launchPose, frostLevels, cues, ramp } from '../c5_motion.mjs';
import { launchFx, idleFx, place } from '../c5_fx.mjs';
import { PAD, BX, BELLS } from '../c5_spec.mjs';
import { COLORS, EMBLEMS, paintLivery, cleanName } from '../c5_livery.mjs';

const $ = (q) => document.querySelector(q), data = (id) => JSON.parse($('#m-' + id).textContent), canvas = $('#c'), V = (...a) => new THREE.Vector3(...a);
const S = { grade: null, t: 0, fill: 0.35, playing: true, speed: 1, sky: 1, view: 'large', film: true, flights: 6, stages: 2, livery: { hull: 'white', band: 'orange', accent: 'teal', emblem: 'etoile', name: 'ARFFO' }, c4: false, q: 1, filling: false, clock: 0 };
const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.SHOT }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.06;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.15, 3000), controls = new OrbitControls(camera, canvas); Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, maxPolarAngle: 1.9, minDistance: 3, maxDistance: 380, zoomSpeed: 0.8 });
const world = buildWorld(scene), json = data('c5'), A = json.arffornia.anchors, sound = makeSound(); let at, model, old, fxs = {}, idle, flames, halos = {}, spots, pts, hot, starList = [];

const VIEWS = { // name: fov, eye, target
  peint: [44, [30, 35, 44], [5, 33, 0]], large: [37, [74, 30, 104], [0, 41, 0]], sol: [76, [8.5, 1.62, 27], [0, 27, 0]], balcon: [70, [22, 47, 26], [0, 38, -3]], loin: [34, [-14, 9, 178], [0, 45, 0]], dos: [48, [-46, 56, -60], [0, 40, 0]], quai: [62, [-8.5, 2.6, 21], [0, 8.2, 4]],
};
function view(k) { S.view = k; S.film = false; const [f, e, t] = VIEWS[k], tall = camera.aspect < 0.9 ? 1.5 : 1; camera.fov = f; camera.position.set(...e.map((v, i) => t[i] + (v - t[i]) * (k === 'sol' || k === 'quai' ? 1 : tall))); controls.target.set(...t); camera.updateProjectionMatrix(); controls.enabled = true; controls.update(); ui(); }

async function start() {
  at = await atlas(json); model = buildModel(json, at.tex); scene.add(model.root); paint();
  idle = puffs(idleFx(S.q), 8); scene.add(idle); flames = { ship: BELLS.map(() => flame(0.84)), r: [flame(1.05)], l: [flame(1.05)] }; for (const f of [...flames.ship, ...flames.r, ...flames.l]) scene.add(f);
  halos.ship = halo('#ffb066', 30); halos.r = halo('#ffb066', 24); halos.l = halo('#ffb066', 24); halos.fire = [-1, 1].map((s) => { const h = halo('#ff8a3a', 26); h.position.set(s * 9.5, 18.5, 0); return h; }); scene.add(halos.ship, halos.r, halos.l, ...halos.fire);
  halos.red = A.beacons.map((p) => { const h = halo('#ff4a30', 3.4); h.position.set(...p.map((v) => v / 16)); scene.add(h); return h; }); halos.boom = halo('#ff4a30', 3.4); model.bones.get('boom').add(halos.boom); halos.boom.position.set(0, 0.1, 17.4);
  dockLight = new THREE.PointLight('#ffdca8', 0, 0, 1.5); dockLight.position.set(0, 12.5, 8.5); scene.add(dockLight);
  halos.cd = [...Array(10)].map((_, i) => { const h = halo('#ffb347', 2.1), g = model.bones.get(`cd_on${i}`); h.position.set(0, 0, 0.35); g.add(h); return h; }); halos.arm = ['l', 'r'].map((k) => { const h = halo('#4fe0cb', 3); h.position.set(0, 1.7, 4); model.bones.get(`arm_${k}`).add(h); return h; }); halos.lever = halo('#ffb347', 1.8); halos.lever.position.set(0, 1.55, 0); model.bones.get('lever').add(halos.lever);
  spots = A.floods.map((f, i) => { const p = V(...f.at.map((v) => v / 16)), d = V(...f.dir), c = cone('#ffe2b0'); c.position.copy(p); c.lookAt(p.clone().add(d)); const h = halo('#ffe9c4', 3.2); h.position.copy(p); scene.add(c, h); const o = { c, h, low: f.at[1] < 300 }; if (i % 2 === 0 || o.low) { const l = new THREE.SpotLight('#ffe6c0', 0, 110, o.low ? 0.36 : 0.5, 0.7, 1); l.position.copy(p); l.target.position.copy(p.clone().addScaledVector(d, 20)); scene.add(l, l.target); o.l = l; } return o; });
  pts = [0, 1, 2, 3, 4].map(() => { const l = new THREE.PointLight('#ff9450', 0, 0, 1.6); scene.add(l); return l; }); halos.hold = new THREE.PointLight('#ffd9a0', 0, 14, 1.6); model.bones.get('ship').add(halos.hold); halos.hold.position.set(0, 18.5, 2.9);
  hot = hotTrench(); scene.add(hot); for (let i = 0; i < 5; i++) { const h = halo('#bff7ee', 16), a = 0.35 + i * 0.16 + (i % 2) * 0.05, e = 0.92 - i * 0.075 + (i % 2) * 0.05; h.position.set(-Math.sin(a) * Math.cos(e) * 900, Math.sin(e) * 900, -Math.cos(a) * Math.cos(e) * 900); h.material.fog = false; scene.add(h); starList.push(h); }
  $('#load').hidden = true; view('large'); S.film = true; size(); controlsUi(); ui(); requestAnimationFrame(loop); window.FUSEE.ready = true;
}
function paint() { const d = new ImageData(new Uint8ClampedArray(at.base.data), at.canvas.width, at.canvas.height); paintLivery(d.data, at.canvas.width, json.arffornia.slots, S.livery); at.ctx.putImageData(d, 0, 0); at.tex.needsUpdate = true; wear(); }
function wear() { const f = S.flights, on = (k, v) => { S.wear = { ...S.wear, [k]: { s: v ? [1, 1, 1] : [0, 0, 0] } }; }; on('soot_ship', f >= 4); on('soot_l', f >= 2); on('soot_r', f >= 2); on('soot2_l', f >= 10); on('soot2_r', f >= 10); for (let i = 0; i < 10; i++) on(`mark${i}`, i < Math.min(10, f)); for (let i = 0; i < 5; i++) on(`badge${i}`, i < S.stages); }
function fxFor(g) { if (!fxs[g]) { fxs[g] = puffs(launchFx(g, S.q)); fxs[g].visible = false; scene.add(fxs[g]); } return fxs[g]; }
async function toggleOld(v) { S.c4 = v; if (v && !old) { const j = data('c4'), a = await atlas(j); old = buildModel({ ...j, elements: j.elements.filter((e) => !/^lit_|^fpod/.test(e.name)) }, a.tex, { flat: true }).root; old.position.x = -46; scene.add(old); } if (old) old.visible = v; if (v && S.view !== 'sol') { VIEWS.duo = [40, [4, 30, 118], [-23, 34, 0]]; view('duo'); } else if (!v && S.view === 'duo') view('large'); ui(); }

// ------------------------------------------------------------------ one frame of the show, from S alone
let dockLight; const TEAL = new THREE.Color('#35d8c4'), tmp = V(), P2 = (p) => tmp.set(p[0], p[1], p[2]);
function pose() {
  const fl = S.grade !== null, p = fl ? launchPose(S.grade, S.t) : idlePose(S.fill, S.clock), g = p.sig, bones = { ...p.bones, ...S.wear }, dark = world.night;
  if (g.cd !== undefined) for (let i = 0; i < 10; i++) bones[`cd_on${i}`] = { s: i < g.cd ? [1, 1, 1] : [0, 0, 0] };
  applyPose(model, bones); const fr = fl ? { ship: g.frost, boost: g.frost, tank: 0.4 } : frostLevels(g.frost);
  for (const m of model.frosts) { const n = m.parent.name, booster = /frost_[lr]$/.test(n), keep = fl && !GRADES[S.grade].boosters && booster; m.userData.level(/frost_t/.test(n) ? fr.tank : booster ? (keep ? 0.96 : fr.boost) : fr.ship); }
  env.uTime.value = fl ? S.t : -99; env.uClock.value = S.clock; env.uVent.value = fl ? (S.t < GRADES[S.grade].I ? 1 : 0) : g.vent * 0.95 + 0.02; idle.visible = !fl || S.t < GRADES[S.grade].I + 0.1;
  for (const k of Object.keys(fxs)) fxs[k].visible = fl && +k === S.grade; if (fl) fxFor(S.grade).visible = true;
  // the stage opening burns teal: seen from far away, nobody takes it for another launch
  const teal = fl && S.grade === 2 ? 1 : 0, hue = teal ? '#46b3a4' : '#ffa050'; env.uTeal.value = teal; for (let i = 0; i < 5; i++) env.uC.value[i].set(hue); pts.forEach((p) => p.color.set(teal ? '#58e0cc' : '#ff9450'));
  // flames and the light they throw
  const L = env.uL.value; for (const v of L) v.w = 0; for (const l of pts) l.intensity = 0; for (const k of ['ship', 'r', 'l']) { for (const f of flames[k]) f.visible = false; halos[k].visible = false; }
  const G = fl ? GRADES[S.grade] : null, flick = 0.92 + 0.08 * Math.sin(S.clock * 57) + 0.05 * Math.sin(S.clock * 31);
  for (const f of g.flames) { const i = ['ship', 'r', 'l'].indexOf(f.on), bone = f.on === 'ship' ? 'ship' : `booster_${f.on}`, tr = p.bones[bone], x0 = f.on === 'ship' ? 0 : f.on === 'r' ? BX : -BX, bells = f.on === 'ship' ? BELLS : [[x0, 0]];
    bells.forEach(([bx, bz], j) => { if (f.one && j) return; const q = place(bone, tr, [bx, PAD - 15, bz]), m = flames[f.on][j], alt = q[1], floor = Math.abs(q[0]) < 9 && Math.abs(q[2]) < 4.5 ? 17.6 : 0, full = (f.on === 'ship' ? 11 : 15) * (0.35 + 0.65 * f.k) * (1 + Math.min(1, Math.max(0, alt - 90) / 160) * 0.9); m.position.set(...q); m.rotation.copy(model.bones.get(bone).rotation); m.userData.set(Math.min(full, Math.max(1.4, alt - floor + 0.6)), Math.min(1, f.k * 1.15) * flick, Math.min(1, Math.max(0, alt - 100) / 180)); });
    const c = place(bone, tr, [x0, PAD - 40, 0]), pw = f.k * flick, wide = S.grade ? 1 : 0.75; L[i].set(c[0], Math.max(16, c[1] - 2), c[2], pw * 3.3 * wide); pts[i].position.set(c[0], Math.max(19.2, c[1] - 1), c[2]); pts[i].intensity = pw * (i ? 300 : 420) * wide; halos[f.on].visible = true; halos[f.on].position.set(...c); const far = camera.position.distanceTo(P2(c)); halos[f.on].scale.setScalar((i ? 13 : 17) * (0.6 + f.k * 0.5) + far * 0.035); halos[f.on].material.color.copy(teal ? TEAL : halos[f.on].userData.color).multiplyScalar(0.34 * pw * (0.28 + dark * 0.75)); }
  // fire thrown out of the trench ends lights the ground and the smoke from inside
  let blast = 0; if (fl) { const { I, F, S: D } = G; blast = (ramp(S.t, I, F) * (1 - ramp(S.t, F + 0.7, F + 2.4))) * [0.6, 1, 1.3][S.grade] + 0.4 * ramp(S.t, D - 1.4, D - 0.5) * (1 - ramp(S.t, D, D + 0.4)); }
  [-1, 1].forEach((s, i) => { L[3 + i].set(s * 11, 15, 0, blast * flick * 3.6); pts[3 + i].position.set(s * 16, 11, 0); pts[3 + i].intensity = blast * flick * 300; halos.fire[i].visible = blast > 0.01; halos.fire[i].material.color.set(teal ? '#35d8c4' : '#ff8a3a').multiplyScalar(0.4 * blast * flick); });
  const glow = g.heat; L[5].set(0, 17, 0, blast ? 0 : glow * 0.9); hot.userData.set(glow);
  // lamps
  const flood = Math.max(g.flood * 0.9, dark > 0.45 ? 1 : 0) * (0.25 + 0.75 * dark), bl = (S.clock * 0.8) % 1 < 0.42 ? 1 : 0.06; for (const s of spots) { s.c.material.uniforms.k.value = flood * dark * (s.low ? 0.2 : 0.13); s.h.material.color.set('#ffe9c4').multiplyScalar(0.15 + flood * 0.7); if (s.l) s.l.intensity = flood * dark * (s.low ? 130 : 50); }
  L[6].set(5, 12, 12, flood * dark * 0.35); L[7].set(-5, 12, 12, flood * dark * 0.35); env.uC.value[6].set('#ffe0b8'); env.uC.value[7].set('#ffe0b8');
  for (const h of [...halos.red, halos.boom]) h.material.color.set('#ff4a30').multiplyScalar(bl * (0.4 + 0.6 * dark)); for (const h of halos.cd) h.material.color.set('#ffb347').multiplyScalar(0.35 + 0.5 * dark); const aL = g.armLight ? ((S.clock * 2.4) % 1 < 0.5 ? 1 : 0.1) : 0; for (const h of halos.arm) h.material.color.set('#4fe0cb').multiplyScalar(aL); halos.lever.material.color.set('#ffb347').multiplyScalar(g.ready ? 0.5 + 0.4 * Math.sin(S.clock * 5) : 0);
  dockLight.intensity = 46 * dark;
  halos.hold.intensity = g.holdLight * (6 + 26 * dark);
  const K = { red: bl, cd: 1.1, fl: 0.45 + 0.75 * flood, arm: 0.25 + aL * 0.9, ca: 0.25 + aL * 0.9, lever: g.ready ? 0.6 + 0.5 * Math.sin(S.clock * 5) : 0.35, house: 0.5 + 0.6 * dark, dock: 0.4 + 0.8 * dark, sign: g.ready ? 0.85 + 0.35 * Math.sin(S.clock * 5) : 0.42, hold: 1, hook: 0.9 }; for (const m of model.lits) m.material.color.setScalar(K[m.name.slice(4)] ?? 1);
  // sky things
  const hole = fl && S.grade === 2 ? ramp(S.t, G.F + 4.1, G.F + 6.4) * (1 - 0.75 * ramp(S.t, G.F + 14, G.end)) * 20 : fl && S.grade === 1 ? ramp(S.t, G.F + 4.1, G.F + 6) * (1 - ramp(S.t, G.F + 12, G.end)) * 9 : 0; world.cloudHole.hole.value = hole; const newStar = fl && S.grade === 2 ? ramp(S.t, G.F + 13, G.F + 14.5) : 0;
  starList.forEach((h, i) => { const on = i < S.stages ? 1 : i === S.stages ? newStar : 0, boost = i === S.stages && newStar ? 1 + 2.5 * Math.exp(-Math.max(0, S.t - G.F - 13.6)) : 1; h.visible = on > 0.01 && dark > 0.4; h.scale.setScalar((17 + 3 * Math.sin(S.clock * 1.3 + i)) * boost); h.material.color.set(i % 2 ? '#ffcf96' : '#a8f4e8').multiplyScalar(on * dark); });
  env.uSun.value.copy(world.sunColor); env.uAmb.value.copy(world.ambient); env.uDir.value.copy(world.dir); env.uGold.value = Math.max(0, 1 - Math.abs(S.sky - 1)) * 0.75; env.fogC.value.copy(scene.fog.color);
  return p;
}
// ------------------------------------------------------------------ the film: a few honest cuts. In the game the camera stays the player's.
const look = (e, t, f) => { camera.position.set(...e); camera.fov = f; camera.up.set(0, 1, 0); camera.lookAt(...t); camera.updateProjectionMatrix(); controls.target.set(...t); };
function film(p) {
  const G = GRADES[S.grade], t = S.t, { F, I, C, Ts, S: D, end, g } = G, y = (k) => (p.bones[k].p[1] + PAD) / 16, sh = p.bones.ship.p.map((v) => v / 16), sway = Math.sin(S.clock * 0.35) * 0.6;
  if (t < I - (g ? 2 : 0.9)) return look([-26 + t * 0.9, 9 + t * 0.35, 48 - t * 0.6], [0, 33 + t * 0.4, 0], 58);
  if (t < I + (g ? 0.35 : 0.2)) return look([24, 23.5, 13 + sway], [0, 21.5, -1], 52);
  if (t < F + 1.7) return look([15 + sway, 1.62, 33 + (t - I) * 0.8], [0, 23 + sh[1] * 0.6, 0], 74);
  if (t < Ts - 0.5 || (!g && t < F + 5)) { const u = t - F; return look([-52, 6 + u, 84], [sh[0] * 0.5, 30 + sh[1] * 0.93, sh[2] * 0.7], 50); }
  if (!g) { if (t < D - 5) return look([-30, 12, 44], [0, 26 + (t - F - 5) * 3, 0], 56); if (t < D + 0.6) return look([-9, 1.62, 31], [sh[0] * 0.6, 26 + sh[1] * 0.62, sh[2] * 0.6], 78); const u = (t - D) * 0.09; return look([Math.sin(-0.5 + u) * 66, 26, Math.cos(-0.5 + u) * 66], [0, 34, 0], 46); }
  if (t < Ts + 4) { const u = t - Ts, yy = 187 + 36 + Math.min(70, u * 40); return look([-58, yy - 34 + u * 6, 62], [0, yy + u * 9, -12], 58); }
  if (t < C - 9) return look([-22 + (t - Ts) * 1.2, 27, 25], [0, 24 + Math.max(0, t - Ts - 6) * 2, 0], 60);
  if (t < C - 4.5) { const b = p.bones.booster_r.p.map((v) => v / 16); return look([b[0] + 14, b[1] + 62, b[2] + 16], [b[0] - 9, b[1] + 21, b[2] - 1], 62); }
  if (t < C - 1.7) { const b = y('booster_r'); return look([-14, 1.62, 40], [0, 24 + (b - 21) * 0.72, -4], 76); }
  if (t < C + 2.4) return look([sway * 2, 41, 47 - (t - C) * 0.8], [0, 37, -4], 58);
  if (t < D + 0.9) return look([13, 1.62, 34], [sh[0] * 0.4, 33 + Math.max(0, sh[1]) * 0.42, 0], 80);
  const u = (t - D) * 0.07; look([Math.sin(0.55 - u) * 78, 30 + u * 6, Math.cos(0.55 - u) * 78], [0, 36, 0], 44); void end;
}
// The browser's own antialiasing drops whole meshes on some frames with the NVIDIA GL driver (595, Chrome 159): the picture is smoothed in a target of ours, then copied.
// isXRRenderTarget makes three.js tone map and encode into it exactly as it does for the canvas.
const target = new THREE.WebGLRenderTarget(4, 4, { samples: 4, colorSpace: THREE.SRGBColorSpace, internalFormat: 'RGBA8', depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); target.isXRRenderTarget = true;
const copyScene = new THREE.Scene(), copyCam = new THREE.Camera(), copyQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.RawShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: target.texture } }, vertexShader: 'attribute vec3 position; attribute vec2 uv; varying vec2 u; void main(){ u = uv; gl_Position = vec4(position, 1.); }', fragmentShader: 'precision highp float; uniform sampler2D t; varying vec2 u; void main(){ gl_FragColor = vec4(texture2D(t, u).rgb, 1.); }' })); copyQuad.frustumCulled = false; copyScene.add(copyQuad);
function show() { camera.near = Math.min(3, Math.max(0.1, (camera.position.length() - 25) * 0.02)); camera.updateProjectionMatrix(); R.setRenderTarget(target); R.render(scene, camera); R.setRenderTarget(null); R.render(copyScene, copyCam); }
const px = new THREE.Vector2();
function size() { const b = canvas.parentElement.getBoundingClientRect(); if (!b.width) return; R.setPixelRatio(window.SHOT ? 1 : Math.min(devicePixelRatio, S.q < 0.5 ? 1 : 1.5, 2200 / b.width)); R.setSize(b.width, b.height, false); R.getDrawingBufferSize(px); if (target.width !== px.x || target.height !== px.y) target.setSize(px.x, px.y); camera.aspect = b.width / b.height; camera.updateProjectionMatrix(); }
let lastT = 0, slow = 0; function loop(now) {
  requestAnimationFrame(loop); if (window.SHOT) return; const real = (now - lastT) / 1000, d = Math.min(0.08, real); lastT = now; if (document.hidden) return;
  if (S.playing) { S.clock += d * S.speed; if (S.grade !== null) { S.t += d * S.speed; if (S.t >= GRADES[S.grade].end) finish(); } else if (S.filling) { S.fill = Math.min(1, S.fill + (d * S.speed) / (S.next == null ? 26 : 2.6)); if (S.fill >= 1) { S.filling = false; if (S.next != null) launch(S.next); } ui(); } }
  draw(); tick(); sound.frame(S.grade, S.t, S.grade === null ? S.fill : 0, camera.position, S.playing ? 1 : 0); // drop to fewer puffs if the machine cannot follow
  if (real > 0.034 && real < 0.5 && S.grade !== null) { if (++slow > 70 && S.q > 0.45) { quality(0.4); slow = 0; } } else slow = Math.max(0, slow - 1);
}
function quality(q) { S.q = q; for (const k of Object.keys(fxs)) { scene.remove(fxs[k]); fxs[k].geometry.dispose(); } fxs = {}; scene.remove(idle); idle = puffs(idleFx(q), 8); scene.add(idle); size(); ui(); }
function draw() { world.set(S.sky); const p = pose(); if (S.film && S.grade !== null) { controls.enabled = false; film(p); } else { controls.enabled = true; controls.update(); const h = heightAt(camera.position.x, camera.position.z) + 0.6; if (camera.position.y < h) camera.position.y = h; } show(); }
function finish() { if (S.grade === 2) S.stages = Math.min(5, S.stages + 1); S.flights++; const f = S.film; S.grade = null; S.fill = 0; S.t = 0; wear(); view(S.view === 'duo' ? 'duo' : f ? 'large' : S.view); if (!f) S.film = false; else S.film = true; controlsUi(); ui(); }
function launch(g) { if (S.grade === null && S.fill < 0.995 && !window.SHOT) { S.next = g; S.filling = true; ui(); return; } S.next = null; S.fill = 1; S.grade = g; S.t = 0; S.playing = true; S.filling = false; fxFor(g); ui(); }

// ------------------------------------------------------------------ words
const SAY = { lever: ['Mise à feu', 'Quelqu\'un a baissé le levier du poste de tir. Les lampes s\'éteignent une à une.'], boom: ['Compte à rebours', 'La grue se dresse : de loin, c\'est le signe que ça part.'], arms: ['La tour ouvre les bras', 'Les deux propulseurs tiennent debout tout seuls, posés sur leurs appuis.'], water: ['L\'eau tombe', 'Elle protège le pas de tir et étouffe le bruit. Le feu suit de près.'], hoses: ['Les tuyaux se décrochent', 'La fusée est pleine, elle ne tient plus que par le pied.'], ignition: ['Allumage', 'Les moteurs poussent, les pinces retiennent. Le givre se casse et tombe.'], liftoff: ['Décollage', 'Les pinces lâchent. La fumée sort des deux côtés, tombe du pont et roule au sol.'], separation: ['Séparation', 'Une lumière devient trois. Le vaisseau continue seul.'], boostback: ['Demi-tour', 'Les propulseurs basculent, freinent et ouvrent leurs ailettes en grille.'], gone: ['Partie', 'La fosse est encore rouge. Tu peux déjà poser la suite sur le quai.'], boom2: ['Double détonation', 'Ils tombent moteurs éteints. Lève la tête.'], burn: ['Rallumage', 'Deux flammes, une de chaque côté de la tour.'], catch: ['Attrapés', 'Un propulseur dans chaque bras.'], catch2: ['Attrapés', 'Un propulseur dans chaque bras.'], shipback: ['Le vaisseau revient', 'Il tombe sur le ventre, se redresse et rallume ses moteurs.'], touchdown: ['Posé', 'Exactement là d\'où il est parti.'], restack: ['Tout se remet en place', 'La tour repose les propulseurs, la grue se rabaisse, les tuyaux se rebranchent.'], done: ['Prête', 'La soute se rouvre pour la prochaine livraison.'] };
const NAMES = ['Livraison ordinaire', 'Objectif difficile', 'Ouverture d\'étape'];
function tick() { let a, b; if (S.grade === null) { const f = S.fill; [a, b] = f >= 0.999 ? ['Prête à partir', 'Givre jusqu\'en haut, soute fermée. Le poste de tir clignote devant le quai : baisse le levier.'] : f <= 0.01 ? ['Vide', 'Pose des caisses sur le quai. La grue les monte dans la soute.'] : [`Remplie à ${Math.round(f * 100)} %`, 'Le givre monte avec l\'objectif de l\'équipe. On le lit de loin, sans écran. Glisse pour tourner, molette pour approcher.']; } else { const c = cues(S.grade).filter(([t]) => t <= S.t).at(-1), k = c[1] === 'restack' && S.grade === 0 ? ['Tout se remet en place', 'La grue se rabaisse, les tuyaux se rebranchent.'] : SAY[c[1]]; [a, b] = k; $('#bar').value = S.t; } if ($('#say').dataset.k !== a + b) { $('#say').dataset.k = a + b; $('#say b').textContent = a; $('#say span').textContent = b; } }
function ui() {
  for (const b of document.querySelectorAll('[data-g]')) b.setAttribute('aria-pressed', +b.dataset.g === (S.grade ?? S.next)); for (const b of document.querySelectorAll('[data-v]')) b.setAttribute('aria-pressed', !S.film && b.dataset.v === S.view); $('#film').setAttribute('aria-pressed', S.film); for (const b of document.querySelectorAll('[data-sky]')) b.setAttribute('aria-pressed', +b.dataset.sky === S.sky);
  $('#fill').value = S.fill; $('#auto').textContent = S.filling ? 'Arrêter' : 'Remplir'; $('#timeline').hidden = S.grade === null; $('#fillrow').hidden = S.grade !== null; if (S.grade !== null) $('#bar').max = GRADES[S.grade].end - 0.05; $('#play').textContent = S.playing ? 'Pause' : 'Lecture'; $('#slow').setAttribute('aria-pressed', S.speed < 1); $('#old').setAttribute('aria-pressed', S.c4); $('#snd').setAttribute('aria-pressed', sound.on); $('#light').setAttribute('aria-pressed', S.q < 0.5);
}
function controlsUi() {
  const L = S.livery, box = $('#swatches'); box.innerHTML = [['hull', 'Coque'], ['band', 'Bande'], ['accent', 'Accent']].map(([k, n]) => `<div class="sw"><span>${n}</span><div>${Object.entries(COLORS).map(([c, [t, r]]) => `<button title="${t}" aria-label="${n} : ${t}" data-c="${k}:${c}" aria-pressed="${L[k] === c}" style="--c:${r[2]}"></button>`).join('')}</div></div>`).join('');
  $('#emblems').innerHTML = Object.entries(EMBLEMS).map(([k, [n, a]]) => `<button title="${n}" aria-label="Emblème : ${n}" data-e="${k}" aria-pressed="${L.emblem === k}"><svg viewBox="0 0 12 12" shape-rendering="crispEdges">${[...a].map((c, i) => (c === '#' ? `<rect x="${i % 12}" y="${Math.floor(i / 12)}" width="1" height="1"/>` : '')).join('')}</svg></button>`).join('');
  $('#tname').value = L.name; $('#fl').value = S.flights; $('#flv').textContent = S.flights; $('#st').value = S.stages; $('#stv').textContent = S.stages;
}
document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.g) launch(+d.g); else if (d.v) view(d.v); else if (d.sky) { S.sky = +d.sky; ui(); } else if (d.c) { const [k, c] = d.c.split(':'); S.livery[k] = c; paint(); controlsUi(); } else if (d.e) { S.livery.emblem = d.e; paint(); controlsUi(); }
  else if (b.id === 'film') { S.film = !S.film; if (!S.film) view(S.view === 'duo' ? 'large' : S.view); ui(); } else if (b.id === 'play') { S.playing = !S.playing; ui(); } else if (b.id === 'slow') { S.speed = S.speed < 1 ? 1 : 0.3; ui(); } else if (b.id === 'stop') { S.grade = null; S.playing = true; view(S.view); ui(); } else if (b.id === 'auto') { S.filling = !S.filling; S.next = null; if (S.fill >= 0.999) S.fill = 0; ui(); } else if (b.id === 'old') toggleOld(!S.c4); else if (b.id === 'snd') sound.toggle(!sound.on).then(ui); else if (b.id === 'light') quality(S.q < 0.5 ? 1 : 0.4); else if (b.id === 'cust') { const p = $('#panel'); p.hidden = !p.hidden; b.setAttribute('aria-pressed', !p.hidden); if (S.grade === null) { if (!p.hidden) view('peint'); else { view('large'); S.film = true; ui(); } } } });
$('#bar').addEventListener('input', (e) => { S.t = +e.target.value; S.playing = false; ui(); }); $('#fill').addEventListener('input', (e) => { S.fill = +e.target.value; S.filling = false; ui(); });
$('#tname').addEventListener('input', (e) => { S.livery.name = cleanName(e.target.value); paint(); }); $('#fl').addEventListener('input', (e) => { S.flights = +e.target.value; $('#flv').textContent = S.flights; wear(); }); $('#st').addEventListener('input', (e) => { S.stages = +e.target.value; $('#stv').textContent = S.stages; wear(); });
new ResizeObserver(size).observe(canvas.parentElement);
// which faces of the model can be seen at all: ids drawn from many places, used by c5_seen.mjs to drop the others
function seen(o, cams) {
  const n = json.elements.length * 6 + 1, hit = seen.hit ||= new Uint32Array(n), rt = seen.rt ||= new THREE.WebGLRenderTarget(1400, 1000), px = seen.px ||= new Uint8Array(1400 * 1000 * 4), m = seen.m ||= new THREE.ShaderMaterial({ uniforms: { map: { value: at.tex } }, vertexShader: 'attribute float qid; varying float q; varying vec2 u; void main(){ q = qid; u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D map; varying float q; varying vec2 u; void main(){ if (texture2D(map, u).a < .4) discard; float v = floor(q + .5); gl_FragColor = vec4(mod(v, 256.) / 255., mod(floor(v / 256.), 256.) / 255., floor(v / 65536.) / 255., 1.); }' });
  Object.assign(S, o); pose(); const lone = seen.scene ||= new THREE.Scene(), cam = new THREE.PerspectiveCamera(75, 1.4, 0.1, 400); lone.add(model.root); lone.overrideMaterial = m; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = false; for (const f of model.frosts) f.visible = false;
  for (const [e, t] of cams) { const b = { ship: model.bones.get('ship'), r: model.bones.get('booster_r'), l: model.bones.get('booster_l') }[o.on], d = b ? b.position : V(0, 0, 0); cam.position.set(e[0] + d.x, e[1] + d.y, e[2] + d.z); cam.lookAt(t[0] + d.x, t[1] + d.y, t[2] + d.z); R.setRenderTarget(rt); R.setClearColor(0, 1); R.clear(); R.render(lone, cam); R.readRenderTargetPixels(rt, 0, 0, 1400, 1000, px); for (let i = 0; i < px.length; i += 4) { const v = px[i] + px[i + 1] * 256 + px[i + 2] * 65536; if (v && v < n) hit[v]++; } }
  R.setRenderTarget(null); return [...hit];
}
window.FUSEE = { S, R, scene, camera, get model() { return model; }, seen, view, launch, toggleOld, paint, wear, quality, info: () => { R.info.autoReset = false; R.info.reset(); draw(); const i = { ...R.info.render }; R.info.autoReset = true; return i; }, quads: () => model.quads, snap(o = {}) { Object.assign(S, o.S || {}); if (o.livery) { Object.assign(S.livery, o.livery); paint(); } if (o.wear) wear(); if (o.view) view(o.view); if (o.film !== undefined) S.film = o.film; if (o.cam) { S.film = false; const [f, e, t] = o.cam; camera.fov = f; camera.position.set(...e); controls.target.set(...t); camera.updateProjectionMatrix(); controls.enableDamping = false; } if (S.grade !== null) fxFor(S.grade); size(); ui(); draw(); tick(); return canvas.toDataURL('image/jpeg', 0.93); }, look };
start().catch((e) => { $('#err').hidden = false; $('#err').textContent = 'La 3D ne démarre pas : ' + (e?.message || e) + '. Envoie-moi ce message.'; console.error(e); });
