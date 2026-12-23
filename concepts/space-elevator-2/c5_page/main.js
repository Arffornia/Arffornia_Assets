import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildWorld, heightAt } from './world.js';
import { atlas, SITE, buildModel, applyPose } from './model.js';
import { env, puffs, show, flame, halo, cone, hotTrench } from './fx.js';
import { makeSound } from './sound.js';
import { film } from './film.js';
import { hud, stopsOf, wake } from './hud.js';
import { timing, unitsOf, idlePose, launchPose, ramp, mix } from '../c5_motion.mjs';
import { launchFx, idleFx, place, CAPS } from '../c5_fx.mjs';
import { PAD, BX, BELLS, BOOM, STANDS, LEVELS } from '../c5_spec.mjs';
import { WHEEL } from './site-const.js';
import { COLORS, EMBLEMS, paintLivery, cleanName } from '../c5_livery.mjs';

const $ = (q) => document.querySelector(q), data = (id) => JSON.parse($('#m-' + id).textContent), canvas = $('#c'), V = (...a) => new THREE.Vector3(...a);
const S = { level: 2, grade: null, t: 0, fill: 0.5, load: 0, more: 0, real: false, playing: true, speed: 1, sky: 1, view: 'large', guided: true, flights: 6, stages: 2, livery: { hull: 'white', band: 'orange', accent: 'teal', emblem: 'etoile', name: 'ARFFO' }, q: 'high', filling: false, next: null, clock: 0, hudOn: false };
// the three settings of the computer: puffs alive at once, sharpness, shadows, how many lamps light the scene
const QUALITY = { high: { cap: CAPS.high, idle: 1, px: 1.5, shadow: 4096, lamps: 9 }, medium: { cap: CAPS.medium, idle: 0.6, px: 1.15, shadow: 2048, lamps: 5 }, low: { cap: CAPS.low, idle: 0.3, px: 0.85, shadow: 0, lamps: 2 } }, Q = () => QUALITY[S.q];
const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.SHOT }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.06;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.15, 3000), free = new THREE.PerspectiveCamera(60, 1, 0.15, 3000), controls = new OrbitControls(free, canvas); let blend = 0; const from = { p: new THREE.Vector3(), q: new THREE.Quaternion(), f: 42 }; Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, maxPolarAngle: 1.9, minDistance: 3, maxDistance: 420, zoomSpeed: 0.8 });
const world = buildWorld(scene), json = data('c5'), A = json.arffornia.anchors, sound = makeSound(); let at, model, fxs = {}, idle, flames, halos = {}, spots, pts, hot, starList = [];

const tall = () => (PAD + 508 + LEVELS[S.level].top) / 16, VIEWS = { // name: fov, eye, target
  peint: () => [44, [30, tall() - 18, 44], [5, tall() - 20, 0]], large: () => [60, [-31, 7, 62 + S.level * 4], [0, tall() * 0.55, 0]], sol: () => [76, [8.5, 1.62, 27], [0, 27, 0]], tour: () => { const y = (PAD + 300 + LEVELS[S.level].top + LEVELS[S.level].lift) / 16; return [64, [22, y + 1, 34], [0, y, -3]]; }, loin: () => [34, [-14, 9, 190], [0, 45, 0]], quai: () => [64, [-1.6, 2.2, 25], [2.2, 6, 0]], parc: () => [60, [[0, 0, 0, -8][S.level], 11, 40 + S.level * 6], [[0, -7, 0, -4][S.level], 5, 9]],
};
const near = (k) => k === 'sol' || k === 'quai';
function view(k, keep = false) { S.view = k; if (!keep && S.grade !== null) S.guided = false; const [f, e, t] = VIEWS[k](), w = camera.aspect < 0.9 ? 1.5 : 1; free.fov = f; free.position.set(...e.map((v, i) => t[i] + (v - t[i]) * (near(k) ? 1 : w))); controls.target.set(...t); free.updateProjectionMatrix(); controls.update(); if (!window.SHOT && !keep) blend = 1; ui(); }

async function start() {
  at = await atlas(json); model = buildModel(json, at.tex); scene.add(model.root); paint();
  flames = { ship: BELLS.map(() => flame(0.84)), r: [flame(1.05)], l: [flame(1.05)] }; for (const f of [...flames.ship, ...flames.r, ...flames.l]) scene.add(f);
  halos.ship = halo('#ffb066', 30); halos.r = halo('#ffb066', 24); halos.l = halo('#ffb066', 24); halos.fire = [-1, 1].map((s) => { const h = halo('#ff8a3a', 26); h.position.set(s * 9.5, 18.5, 0); return h; }); scene.add(halos.ship, halos.r, halos.l, ...halos.fire);
  halos.red = [[-31, 229, 0], [-44, 12, 41], [44, 12, 41]].map((p) => { const h = halo('#ff4a30', 3.4); h.position.set(...p.map((v) => v / 16)); model.bones.get('tw_top').add(h); return h; }); halos.boom = halo('#ff4a30', 3.4); model.bones.get('boom').add(halos.boom); halos.boom.position.set(0, 0.1, BOOM / 16);
  dockLight = new THREE.PointLight('#ffdca8', 0, 0, 1.5); dockLight.position.set(0, 12.5, 8.5); scene.add(dockLight);
  halos.cd = [...Array(10)].map((_, i) => { const h = halo('#ffb347', 2.1), g = model.bones.get(`cd_on${i}`); h.position.set(0, 0, 0.35); g.add(h); return h; }); halos.tl = [...Array(10)].map((_, i) => { const h = halo('#4fe0cb', 3.2); h.position.set(0, 0, 0.3); model.bones.get(`tl_on${i}`).add(h); return h; }); halos.guide = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([x, z]) => { const h = halo('#7ff5e2', 3.4); h.position.set(x * 8, 21.4, z * 4.9); scene.add(h); return h; });
  halos.core = new THREE.PointLight('#5fe6d2', 0, 7, 1.4); halos.core.position.set(0, 1.3, 0); model.bones.get('sg_inter').add(halos.core); halos.stand = [0, 3].map((i) => { const l = new THREE.PointLight('#ffdca8', 0, 0, 1.6); l.userData.i = i; scene.add(l); return l; }); halos.yard = model.marks.map((m) => { const h = halo('#ffd9a0', 2.6); h.position.copy(m.at); m.bone.add(h); return h; });
  halos.arm = ['l', 'r'].map((k) => { const h = halo('#4fe0cb', 3); h.position.set(0, 1.9, -3); model.bones.get(`head_${k}`).add(h); return h; }); halos.lever = halo('#ffb347', 1.8); halos.lever.position.set(0, 1.4, 0); model.bones.get('lever').add(halos.lever);
  spots = A.floods.map((f, i) => { const up = f.on ? model.bones.get(f.on) : null, p = V(...f.at.map((v) => v / 16)), d = V(...f.dir), c = cone('#ffe2b0'); c.position.copy(p); c.lookAt(p.clone().add(d)); const h = halo('#ffe9c4', 3.2); h.position.copy(p); scene.add(c, h); const o = { up, base: p.clone(), c, h, low: f.at[1] < 300, dir: d, side: V(d.z, 0, -d.x).normalize() }; if (i % 2 === 0 || o.low) { const l = new THREE.SpotLight('#ffe6c0', 0, 110, o.low ? 0.36 : 0.5, 0.7, 1); l.position.copy(p); l.target.position.copy(p.clone().addScaledVector(d, 20)); scene.add(l, l.target); o.l = l; } return o; });
  pts = [0, 1, 2, 3, 4].map(() => { const l = new THREE.PointLight('#ff9450', 0, 0, 1.6); scene.add(l); return l; }); halos.hold = new THREE.PointLight('#ffd9a0', 0, 14, 1.6); model.bones.get('sg_top').add(halos.hold); halos.hold.position.set(0, 3.9, 2.9);
  hot = hotTrench(); scene.add(hot); for (let i = 0; i < 5; i++) { const h = halo('#bff7ee', 16), a = 0.35 + i * 0.16 + (i % 2) * 0.05, e = 0.92 - i * 0.075 + (i % 2) * 0.05; h.position.set(-Math.sin(a) * Math.cos(e) * 900, Math.sin(e) * 900, -Math.cos(a) * Math.cos(e) * 900); h.material.fog = false; scene.add(h); starList.push(h); }
  $('#load').hidden = true; quality(S.q); level(S.level); size(); view('large', true); blend = 0; controlsUi(); ui(); requestAnimationFrame(loop); window.FUSEE.ready = true;
}
function paint() { const d = new ImageData(new Uint8ClampedArray(at.base.data), at.canvas.width, at.canvas.height); paintLivery(d.data, at.canvas.width, json.arffornia.slots, S.livery); at.ctx.putImageData(d, 0, 0); at.tex.needsUpdate = true; wear(); }
function wear() { const f = S.flights, on = (k, v) => { S.wear = { ...S.wear, [k]: { s: v ? [1, 1, 1] : [0, 0, 0] } }; }; on('soot_ship', f >= 4); on('soot_l', f >= 2); on('soot_r', f >= 2); on('soot2_l', f >= 10); on('soot2_r', f >= 10); for (let i = 0; i < 10; i++) on(`mark${i}`, i < Math.min(10, f)); for (let i = 0; i < 5; i++) on(`badge${i}`, i < S.stages); }
function fxFor(g) { const k = `${g}${S.level}`; if (!fxs[k]) { drop(); fxs[k] = show(launchFx(g, Q().cap, S.level)); scene.add(fxs[k]); } return fxs[k]; }
function drop() { for (const [k, m] of Object.entries(fxs)) { scene.remove(m); for (const c of m.children) { c.geometry.dispose(); c.material.dispose(); } delete fxs[k]; } }
// one level of the site: everything shown or moved is in levelPose, only the paving, the lamps and the cold breath are set here
function level(n) {
  if (S.grade !== null || S.filling) { S.grade = null; S.filling = false; S.next = null; S.load = 0; S.more = 0; } S.level = n; S.fill = Math.round(S.fill * unitsOf(n)) / unitsOf(n); drop(); world.level(n); breathe(); halos.stand.forEach((l, i) => { const k = LEVELS[n].stands[i ? LEVELS[n].stands.length - 1 : 0]; l.position.set((STANDS[k][0] / 16) * 0.75, 4.2, STANDS[k][1] / 16 + 1.4); }); wake(4);
}
function breathe() { if (idle) { scene.remove(idle); idle.geometry.dispose(); idle.material.dispose(); } idle = puffs(idleFx(Q().idle, S.level), 8); scene.add(idle); }
function quality(k) {
  S.q = k; const q = Q(); drop(); breathe(); R.shadowMap.enabled = q.shadow > 0; world.sun.castShadow = q.shadow > 0; if (q.shadow) { world.sun.shadow.mapSize.set(q.shadow, q.shadow); world.sun.shadow.map?.dispose(); world.sun.shadow.map = null; }
  const lamps = [pts[0], dockLight, pts[1], pts[2], ...halos.stand, ...spots.filter((s) => s.l).map((s) => s.l), pts[3], pts[4], halos.hold, halos.core]; lamps.forEach((l, i) => { l.visible = i < q.lamps + (k === 'high' ? 99 : 0); }); scene.traverse((o) => { if (o.material) for (const m of [o.material].flat()) m.needsUpdate = true; }); size(); ui();
}

// ------------------------------------------------------------------ one frame of the show, from S alone
let dockLight, spin = 0, spinAt = 0; const TEAL = new THREE.Color('#35d8c4'), tmp = V(), P2 = (p) => tmp.set(p[0], p[1], p[2]);
function pose() {
  const fl = S.grade !== null, L4 = LEVELS[S.level], G = fl ? timing(S.grade, S.level) : null, p = fl ? launchPose(S.grade, S.t, S.more, S.level) : idlePose(S.fill, S.clock, S.load, S.level), g = p.sig, bones = { ...p.bones, ...S.wear, ...(g.grime ? { soot2_l: {}, soot2_r: {}, soot_l: {}, soot_r: {} } : {}) }, dark = world.night;
  for (let i = 0; i < 10; i++) { bones[`cd_on${i}`] = { s: i < g.cd ? [1, 1, 1] : [0, 0, 0] }; bones[`tl_on${i}`] = { s: i < g.wait ? [1, 1, 1] : [0, 0, 0] }; }
  // the flywheel turns the winch: slow at rest, fast when the tower works
  spin += Math.max(0, Math.min(0.1, S.clock - spinAt)) * (12 + 150 * g.work); spinAt = S.clock; bones.wheel = { r: [0, 0, spin] }; bones.pinion = { r: [0, 0, -spin * WHEEL] }; bones.portk_gear = { r: [0, 0, spin * WHEEL] };
  applyPose(model, bones);
  // the soot of the flight fades while the frost climbs, what is left is the wear of the rocket
  for (const k of ['l', 'r']) for (const [n, need] of [['soot_', 2], ['soot2_', 10]]) model.bones.get(n + k)?.traverse((o) => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = S.flights >= need ? 1 : g.grime; } });
  for (const m of model.frosts) { const n = m.parent.name, booster = /frost_[lr]$/.test(n); m.userData.level(/frost_t/.test(n) ? g.frost.tank : booster ? g.frost.boost : g.frost.ship); }
  env.uTime.value = fl ? S.t : -99; env.uClock.value = S.clock; env.uVent.value = fl ? (S.t < G.I ? 1 : 0) : g.vent * 0.95 + 0.02; idle.visible = !fl || S.t < G.I + 0.1;
  if (fl) { const f = fxFor(S.grade); f.visible = true; f.userData.at(S.t); } else for (const f of Object.values(fxs)) f.visible = false;
  // the stage opening burns teal: seen from far away, nobody takes it for another launch
  const teal = fl && S.grade === 2 ? 1 : 0, hue = teal ? '#46b3a4' : '#ffa050'; env.uTeal.value = teal; for (let i = 0; i < 5; i++) env.uC.value[i].set(hue); pts.forEach((p) => p.color.set(teal ? '#58e0cc' : '#ff9450'));
  // flames and the light they throw
  const L = env.uL.value; for (const v of L) v.w = 0; for (const l of pts) l.intensity = 0; for (const k of ['ship', 'r', 'l']) { for (const f of flames[k]) f.visible = false; halos[k].visible = false; }
  const flick = 0.92 + 0.08 * Math.sin(S.clock * 57) + 0.05 * Math.sin(S.clock * 31);
  for (const f of g.flames) { const i = ['ship', 'r', 'l'].indexOf(f.on), bone = f.on === 'ship' ? 'ship' : `booster_${f.on}`, tr = p.bones[bone], x0 = f.on === 'ship' ? 0 : f.on === 'r' ? BX : -BX, one = f.on === 'ship' && L4.bells === 1, bells = f.on === 'ship' ? (one ? [[0, 0]] : BELLS) : [[x0, 0]], big = Math.sqrt(L4.power);
    bells.forEach(([bx, bz], j) => { if (f.one && j) return; const q = place(bone, tr, [bx, PAD - 15, bz]), m = flames[f.on][j], alt = q[1], floor = Math.abs(q[0]) < 9 && Math.abs(q[2]) < 4.5 ? 17.6 : 0, full = (f.on === 'ship' ? 11 : 15) * (0.35 + 0.65 * f.k) * (1 + Math.min(1, Math.max(0, alt - 90) / 160) * 0.9) * (one ? 1.15 : 1) * big; m.scale.set(one ? 1.45 : 1, 1, one ? 1.45 : 1); m.position.set(...q); m.rotation.copy(model.bones.get(bone).rotation); m.userData.set(Math.min(full, Math.max(1.4, alt - floor + 0.6)), Math.min(1, f.k * 1.15) * flick, Math.min(1, Math.max(0, alt - 100) / 180)); });
    const c = place(bone, tr, [x0, PAD - 40, 0]), pw = f.k * flick, wide = (S.grade ? 1 : 0.75) * Math.min(1.2, big); L[i].set(c[0], Math.max(16, c[1] - 2), c[2], pw * 3.3 * wide); pts[i].position.set(c[0], Math.max(19.2, c[1] - 1), c[2]); pts[i].intensity = pw * (i ? 300 : 420) * wide; halos[f.on].visible = true; halos[f.on].position.set(...c); const far = camera.position.distanceTo(P2(c)); halos[f.on].scale.setScalar((i ? 13 : 17) * (0.6 + f.k * 0.5) + far * 0.035); halos[f.on].material.color.copy(teal ? TEAL : halos[f.on].userData.color).multiplyScalar(0.34 * pw * (0.28 + dark * 0.75)); }
  // fire thrown out of the trench ends lights the ground and the smoke from inside
  let blast = 0; if (fl) { const { I, F } = G; blast = (ramp(S.t, I, F) * (1 - ramp(S.t, F + 0.7, F + 2.4))) * [0.6, 1, 1.3][S.grade] * Math.min(1.2, L4.power); }
  [-1, 1].forEach((s, i) => { L[3 + i].set(s * 11, 15, 0, blast * flick * 3.6); pts[3 + i].position.set(s * 16, 11, 0); pts[3 + i].intensity = blast * flick * 300; halos.fire[i].visible = blast > 0.01; halos.fire[i].material.color.set(teal ? '#35d8c4' : '#ff8a3a').multiplyScalar(0.4 * blast * flick); });
  const glow = g.heat; L[5].set(0, 17, 0, blast ? 0 : glow * 0.9); hot.userData.set(glow);
  // lamps
  const flood = Math.max(g.flood * 0.9, dark > 0.45 ? 1 : 0) * (0.25 + 0.75 * dark), bl = (S.clock * 0.8) % 1 < 0.42 ? 1 : 0.06; for (const s of spots) { if (s.up) { s.h.position.y = s.c.position.y = s.base.y + L4.tow / 16; if (s.l) { s.l.position.y = s.h.position.y; s.l.target.position.copy(s.l.position).addScaledVector(s.dir, 20); } } s.c.visible = S.q !== 'low'; s.c.material.uniforms.k.value = flood * dark * (s.low ? 0.26 : 0.18); s.h.material.color.set('#ffe9c4').multiplyScalar(0.15 + flood * 0.7); if (s.l) s.l.intensity = flood * dark * (s.low ? 200 : 80); }
  L[6].set(5, 12, 12, flood * dark * 0.35); L[7].set(-5, 12, 12, flood * dark * 0.35); env.uC.value[6].set('#ffe0b8'); env.uC.value[7].set('#ffe0b8');
  for (const h of [...halos.red, halos.boom]) h.material.color.set('#ff4a30').multiplyScalar(bl * (0.4 + 0.6 * dark)); for (const h of halos.cd) h.material.color.set('#ffb347').multiplyScalar(0.35 + 0.5 * dark); const aL = g.armLight ? ((S.clock * 2.4) % 1 < 0.5 ? 1 : 0.1) : 0; for (const h of halos.arm) h.material.color.set('#4fe0cb').multiplyScalar(aL); halos.lever.material.color.set('#ffb347').multiplyScalar(g.ready ? 0.5 + 0.4 * Math.sin(S.clock * 5) : 0);
  dockLight.intensity = 46 * dark; for (const h of halos.yard) h.material.color.set('#ffd9a0').multiplyScalar(0.1 + 0.5 * dark); for (const l of halos.stand) l.intensity = 90 * dark; halos.core.intensity = 5 + 14 * dark; for (const h of halos.tl) h.material.color.set('#4fe0cb').multiplyScalar(0.22 + 0.42 * dark); const gd = g.guide * ((S.clock * 1.6) % 1 < 0.5 ? 1 : 0.12); for (const h of halos.guide) h.material.color.set('#7ff5e2').multiplyScalar(gd * (0.6 + 0.4 * dark));
  halos.hold.intensity = g.holdLight * (6 + 26 * dark);
  const K = { red: bl, cd: 1.1, fl: 0.45 + 0.75 * flood, arm: 0.25 + aL * 0.9, ca: 0.25 + aL * 0.9, lever: g.ready ? 0.6 + 0.5 * Math.sin(S.clock * 5) : 0.35, house: 0.5 + 0.6 * dark, dock: 0.4 + 0.8 * dark, sign: g.ready ? 0.85 + 0.35 * Math.sin(S.clock * 5) : 0.42, hold: 1, hook: 0.9, guide: 0.25 + gd, stand: 0.6 + 0.5 * dark, yard: 0.55 + 0.55 * dark, pict: 0.95, plot: 0.3, gauge: 0.45 + 0.5 * g.work, cap: 0.5 + 0.6 * g.work * (0.8 + 0.2 * Math.sin(S.clock * 9)), board: 0.95, bay: 0.35 + 0.5 * dark + g.heat, tl: 1, core: 0.9, port: 0.95 }, keys = Object.keys(K).sort((a, b) => b.length - a.length); for (const m of model.lits) { const n = m.name.slice(4); m.material.color.setScalar(K[keys.find((k) => n.startsWith(k))] ?? 1); }
  // sky things
  const hole = fl && S.grade === 2 ? ramp(S.t, G.F + 4.1, G.F + 6.4) * (1 - ramp(S.t, G.F + 14, G.F + 70)) * 20 : fl && S.grade === 1 ? ramp(S.t, G.F + 4.1, G.F + 6) * (1 - ramp(S.t, G.F + 12, G.F + 50)) * 9 : 0; world.cloudHole.hole.value = hole; const newStar = fl && S.grade === 2 ? ramp(S.t, G.F + 13, G.F + 14.5) : 0;
  starList.forEach((h, i) => { const on = i < S.stages ? 1 : i === S.stages ? newStar : 0, boost = i === S.stages && newStar ? 1 + 2.5 * Math.exp(-Math.max(0, S.t - G.F - 13.6)) : 1; h.visible = on > 0.01 && dark > 0.4; h.scale.setScalar((17 + 3 * Math.sin(S.clock * 1.3 + i)) * boost); h.material.color.set(i % 2 ? '#ffcf96' : '#a8f4e8').multiplyScalar(on * dark); });
  env.uSun.value.copy(world.sunColor); env.uAmb.value.copy(world.ambient); env.uDir.value.copy(world.dir); env.uGold.value = Math.max(0, 1 - Math.abs(S.sky - 1)) * 0.75; env.fogC.value.copy(scene.fog.color);
  return p;
}
// ------------------------------------------------------------------ two cameras: the visitor's own, always alive, and the guided one. Joining or leaving glides from one to the other.
const look = (e, t, f) => { camera.position.set(...e); camera.fov = f; camera.up.set(0, 1, 0); camera.lookAt(...t); };
const onFilm = () => S.guided && S.grade !== null;
function guide(on) { S.guided = on; blend = 1; from.p.copy(camera.position); from.q.copy(camera.quaternion); from.f = camera.fov; wake(3); ui(); }
function shoot(p, dt) {
  if (onFilm()) look(...((c) => [c[0], c[1], c[2]])(film(S.grade, S.t, S.level, p.bones, S.clock))); else { controls.update(); const h = heightAt(free.position.x, free.position.z) + 0.6; if (free.position.y < h) free.position.y = h; camera.position.copy(free.position); camera.quaternion.copy(free.quaternion); camera.fov = free.fov; }
  if (blend > 0) { blend = Math.max(0, blend - dt / 1.1); const u = 1 - blend, k = u * u * (3 - 2 * u); camera.position.lerpVectors(from.p, camera.position, k); camera.quaternion.slerpQuaternions(from.q, camera.quaternion, k); camera.fov = mix(from.f, camera.fov, k); } else { from.p.copy(camera.position); from.q.copy(camera.quaternion); from.f = camera.fov; }
  controls.enabled = !onFilm();
}
// The browser's own antialiasing drops whole meshes on some frames with the NVIDIA GL driver (595, Chrome 159): the picture is smoothed in a target of ours, then copied.
// isXRRenderTarget makes three.js tone map and encode into it exactly as it does for the canvas.
const target = new THREE.WebGLRenderTarget(4, 4, { samples: 4, colorSpace: THREE.SRGBColorSpace, internalFormat: 'RGBA8', depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); target.isXRRenderTarget = true;
const copyScene = new THREE.Scene(), copyCam = new THREE.Camera(), copyQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.RawShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: target.texture } }, vertexShader: 'attribute vec3 position; attribute vec2 uv; varying vec2 u; void main(){ u = uv; gl_Position = vec4(position, 1.); }', fragmentShader: 'precision highp float; uniform sampler2D t; varying vec2 u; void main(){ gl_FragColor = vec4(texture2D(t, u).rgb, 1.); }' })); copyQuad.frustumCulled = false; copyScene.add(copyQuad);
function render() { camera.near = Math.min(3, Math.max(0.1, (camera.position.length() - 25) * 0.02)); camera.updateProjectionMatrix(); R.setRenderTarget(target); R.render(scene, camera); R.setRenderTarget(null); R.render(copyScene, copyCam); }
const px = new THREE.Vector2();
function size() { const b = canvas.parentElement.getBoundingClientRect(); if (!b.width) return; R.setPixelRatio(window.SHOT ? 1 : Math.min(devicePixelRatio * (S.q === 'low' ? 0.85 : 1), Q().px, 2200 / b.width)); R.setSize(b.width, b.height, false); R.getDrawingBufferSize(px); if (target.width !== px.x || target.height !== px.y) target.setSize(px.x, px.y); camera.aspect = free.aspect = b.width / b.height; camera.updateProjectionMatrix(); }
// the wait is a few real minutes; the page runs it faster unless asked not to
function pace() { if (S.grade === null || S.real) return 1; const G = timing(S.grade, S.level), t = S.t, a = G.boosters ? G.C + 8 : G.F + 18, b = G.S - 19; return t > a && t < b ? Math.max(1, Math.min(12, (b - t) * 1.5, (t - a + 1) * 2)) : t > G.S + 5 && t < G.end - 4 ? (S.grade ? 3 : 1.5) : 1; }
let lastT = 0, slow = 0; function loop(now) {
  requestAnimationFrame(loop); if (window.SHOT) return; const real = (now - lastT) / 1000, d = Math.min(0.08, real); lastT = now; if (document.hidden) return;
  if (S.playing) { S.clock += d * S.speed; if (S.grade !== null) { const G = timing(S.grade, S.level); S.t += d * S.speed * pace(); if (S.t > G.W && S.t < G.S) S.more = Math.min(0.5, 0.55 * ramp(S.t, G.W, G.S)); if (S.t >= G.end) finish(); } else if (S.filling) { if (S.fill < 1) S.fill = Math.min(1, S.fill + (d * S.speed) / (S.next == null ? 24 : 5)); else S.load = Math.min(1, S.load + (d * S.speed) / (S.next == null ? 36 : 12)); if (S.load >= 1) { S.filling = false; if (S.next != null) launch(S.next); } ui(); } }
  draw(d); tick(); sound.frame(S.grade, S.t, S.grade === null ? S.fill : 0, camera.position, S.playing ? 1 : 0, pace(), S.level);
  // a computer that cannot follow gets the next lower setting by itself
  if (real > 0.034 && real < 0.5 && !S.fixed) { if (++slow > 90 && S.q !== 'low') { quality(S.q === 'high' ? 'medium' : 'low'); slow = 0; } } else slow = Math.max(0, slow - 1);
}
function draw(dt = 1) { world.set(S.sky); shoot(pose(), dt); render(); }
function finish() { if (S.grade === 2) S.stages = Math.min(5, S.stages + 1); S.flights++; const guided = onFilm(); S.grade = null; S.fill = Math.round(S.more * unitsOf(S.level)) / unitsOf(S.level); S.more = 0; S.load = 0; S.t = 0; S.speed = 1; wear(); if (guided) { view('large', true); blend = 1; } controlsUi(); ui(); }
function launch(g) { if (S.grade === null && S.load < 0.995 && !window.SHOT) { S.next = g; S.filling = true; S.playing = true; ui(); return; } S.next = null; S.guided = true; S.fill = 1; S.load = 1; S.more = 0; S.speed = 1; S.grade = g; S.t = 0; S.playing = true; S.filling = false; fxFor(g); if (S.guided) blend = 1; ui(); }

// ------------------------------------------------------------------ words
// what the level on show really draws, hidden parts left out
function faces() { let fixed = 0, moving = 0, parts = 0; const walk = (o, still) => { if (!o.visible) return; if (o.isMesh && o.geometry.index && o.material.blending !== THREE.AdditiveBlending) { const n = o.geometry.index.count / 6; parts++; if (still) fixed += n; else moving += n; } for (const c of o.children) walk(c, still && (c.isMesh || SITE.test(c.name))); }; walk(model.root, true); return { fixed, moving, parts }; }
function tick() {
  const n = unitsOf(S.level), done = Math.round(S.fill * n), idle = S.load >= 0.999 ? { label: 'Prête à partir', next: 'baisse le levier du poste de tir', share: 1, count: `${n}/${n}` } : S.load > 0 || S.fill >= 0.999 ? { label: 'La grue charge la fusée', next: 'le départ', share: S.load, count: `${n}/${n}` } : { label: done ? 'Livraisons en cours' : 'Rien n\'est livré', next: 'quand tout est là, la grue charge', share: S.fill, count: `${done}/${n}` };
  hud({ grade: S.grade, t: S.t, level: S.level, idle, force: S.hudOn }); if (S.grade !== null) $('#bar').value = S.t;
  if (!tick.n || ++tick.n > 30) { tick.n = 1; const f = faces(), a = S.grade === null ? 0 : fxFor(S.grade).userData.alive(S.t); $('#cost').innerHTML = `En ce moment : <b>${a.toLocaleString('fr')}</b> bouffées de fumée, jamais plus de <b>${Q().cap.toLocaleString('fr')}</b>. À ce niveau : partie fixe <b>${f.fixed.toLocaleString('fr')}</b> faces, parties mobiles <b>${f.moving.toLocaleString('fr')}</b>.`; }
}
function ui() {
  const press = (sel, f) => { for (const b of document.querySelectorAll(sel)) b.setAttribute('aria-pressed', !!f(b.dataset)); }; press('[data-g]', (d) => +d.g === (S.grade ?? S.next)); press('[data-v]', (d) => !onFilm() && d.v === S.view); press('[data-sky]', (d) => +d.sky === S.sky); press('[data-q]', (d) => d.q === S.q);
  $('#fill').value = S.fill; $('#auto').textContent = S.filling ? 'Arrêter' : S.fill >= 0.999 && S.load < 0.999 ? 'Charger' : 'Livrer et charger'; $('#timeline').hidden = S.grade === null; $('#fillrow').hidden = S.grade !== null; if (S.grade !== null) $('#bar').max = timing(S.grade, S.level).end - 0.05; $('#play').textContent = S.playing ? 'Pause' : 'Lecture'; $('#slow').setAttribute('aria-pressed', S.speed < 1); $('#real').setAttribute('aria-pressed', S.real); $('#snd').setAttribute('aria-pressed', sound.on);
  $('#lvl').value = S.level; document.querySelectorAll('#levels li').forEach((l, i) => l.setAttribute('aria-current', i === S.level)); $('#cam').hidden = S.grade === null; $('#quit').hidden = !S.guided; $('#join').hidden = S.guided;
}
function controlsUi() {
  const L = S.livery, box = $('#swatches'); box.innerHTML = [['hull', 'Coque'], ['band', 'Bande'], ['accent', 'Accent']].map(([k, n]) => `<div class="sw"><span>${n}</span><div>${Object.entries(COLORS).map(([c, [t, r]]) => `<button title="${t}" aria-label="${n} : ${t}" data-c="${k}:${c}" aria-pressed="${L[k] === c}" style="--c:${r[2]}"></button>`).join('')}</div></div>`).join('');
  $('#emblems').innerHTML = Object.entries(EMBLEMS).map(([k, [n, a]]) => `<button title="${n}" aria-label="Emblème : ${n}" data-e="${k}" aria-pressed="${L.emblem === k}"><svg viewBox="0 0 12 12" shape-rendering="crispEdges">${[...a].map((c, i) => (c === '#' ? `<rect x="${i % 12}" y="${Math.floor(i / 12)}" width="1" height="1"/>` : '')).join('')}</svg></button>`).join('');
  $('#tname').value = L.name; $('#fl').value = S.flights; $('#flv').textContent = S.flights; $('#st').value = S.stages; $('#stv').textContent = S.stages;
}
document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.g) launch(+d.g); else if (d.v) view(d.v); else if (d.q) { S.fixed = true; quality(d.q); } else if (d.sky) { S.sky = +d.sky; ui(); } else if (d.c) { const [k, c] = d.c.split(':'); S.livery[k] = c; paint(); controlsUi(); } else if (d.e) { S.livery.emblem = d.e; paint(); controlsUi(); }
  else if (b.id === 'quit') guide(false); else if (b.id === 'join') guide(true); else if (b.id === 'bare' || b.id === 'exit') { const on = document.body.classList.toggle('bare'); $('#exit').hidden = !on; wake(5); } else if (b.id === 'play') { S.playing = !S.playing; ui(); } else if (b.id === 'slow') { S.speed = S.speed < 1 ? 1 : 0.3; ui(); } else if (b.id === 'stop') { S.grade = null; S.playing = true; S.speed = 1; S.load = 0; S.fill = 0; S.more = 0; if (S.guided) { view('large', true); blend = 1; } ui(); } else if (b.id === 'real') { S.real = !S.real; ui(); } else if (b.id === 'auto') { S.filling = !S.filling; S.next = null; if (S.load >= 0.999) { S.fill = 0; S.load = 0; } ui(); } else if (b.id === 'snd') sound.toggle(!sound.on).then(ui); else if (b.id === 'cust') { const p = $('#panel'); p.hidden = !p.hidden; b.setAttribute('aria-pressed', !p.hidden); if (S.grade === null) view(p.hidden ? 'large' : 'peint'); } });
// a drag on the picture takes the camera back; coming near the bottom edge brings the timeline back
canvas.addEventListener('pointerdown', () => { if (onFilm()) guide(false); }); $('#view').addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); if (e.clientY > r.bottom - 110) wake(2.5); }); addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('bare')) $('#exit').click(); });
$('#lvl').addEventListener('input', (e) => { const was = S.view; level(+e.target.value); if (!$('#panel').hidden) view('peint', true); else view(was === 'peint' ? 'large' : was, true); blend = 1; ui(); });
$('#bar').addEventListener('input', (e) => { S.t = +e.target.value; S.playing = false; const G = timing(S.grade, S.level); S.more = Math.min(0.5, 0.55 * ramp(S.t, G.W, G.S)); wake(3); ui(); }); $('#fill').addEventListener('input', (e) => { S.fill = Math.round(+e.target.value * unitsOf(S.level)) / unitsOf(S.level); S.load = 0; S.filling = false; S.next = null; ui(); });
$('#tname').addEventListener('input', (e) => { S.livery.name = cleanName(e.target.value); paint(); }); $('#fl').addEventListener('input', (e) => { S.flights = +e.target.value; $('#flv').textContent = S.flights; wear(); }); $('#st').addEventListener('input', (e) => { S.stages = +e.target.value; $('#stv').textContent = S.stages; wear(); });
document.addEventListener('visibilitychange', () => sound.pause(document.hidden));
new ResizeObserver(size).observe(canvas.parentElement);
// which faces of the model can be seen at all: ids drawn from many places, used by c5_seen.mjs to drop the others
function seen(o, cams) {
  const n = json.elements.length * 6 + 1, hit = seen.hit ||= new Uint32Array(n), rt = seen.rt ||= new THREE.WebGLRenderTarget(1400, 1000), px = seen.px ||= new Uint8Array(1400 * 1000 * 4), m = seen.m ||= new THREE.ShaderMaterial({ uniforms: { map: { value: at.tex } }, vertexShader: 'attribute float qid; varying float q; varying vec2 u; void main(){ q = qid; u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D map; varying float q; varying vec2 u; void main(){ if (texture2D(map, u).a < .4) discard; float v = floor(q + .5); gl_FragColor = vec4(mod(v, 256.) / 255., mod(floor(v / 256.), 256.) / 255., floor(v / 65536.) / 255., 1.); }' });
  Object.assign(S, o); pose(); const lone = seen.scene ||= new THREE.Scene(), cam = new THREE.PerspectiveCamera(75, 1.4, 0.1, 400); lone.add(model.root); lone.overrideMaterial = m; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = false; for (const f of model.frosts) f.visible = false;
  for (const [e, t] of cams) { const b = { ship: model.bones.get('ship'), r: model.bones.get('booster_r'), l: model.bones.get('booster_l') }[o.on], d = b ? b.position : V(0, 0, 0); cam.position.set(e[0] + d.x, e[1] + d.y, e[2] + d.z); cam.lookAt(t[0] + d.x, t[1] + d.y, t[2] + d.z); R.setRenderTarget(rt); R.setClearColor(0, 1); R.clear(); R.render(lone, cam); R.readRenderTargetPixels(rt, 0, 0, 1400, 1000, px); for (let i = 0; i < px.length; i += 4) { const v = px[i] + px[i + 1] * 256 + px[i + 2] * 65536; if (v && v < n) hit[v]++; } }
  R.setRenderTarget(null); return [...hit];
}
window.FUSEE = { S, R, scene, camera, get model() { return model; }, seen, view, launch, paint, wear, quality, level, stopsOf, timing, info: () => { R.info.autoReset = false; R.info.reset(); draw(); const i = { ...R.info.render }; R.info.autoReset = true; return i; }, puffs: () => (S.grade === null ? 0 : fxFor(S.grade).userData.alive(S.t)), quads: () => model.quads, faces,
  snap(o = {}) { const s = o.S || {}; if (s.q && s.q !== S.q) quality(s.q); if (s.level !== undefined && s.level !== S.level) level(s.level); if (s.grade === null) S.grade = null; Object.assign(S, s); S.guided = false; blend = 0; controls.enableDamping = false; if (o.livery) { Object.assign(S.livery, o.livery); paint(); } if (o.wear) wear(); size(); if (o.view) view(o.view, true); if (o.film) S.guided = true; if (o.cam) { const [f, e, t] = o.cam; free.fov = f; free.position.set(...e); controls.target.set(...t); } if (S.grade !== null) { const G = timing(S.grade, S.level); if (o.S?.more === undefined) S.more = Math.min(0.5, 0.55 * ramp(S.t, G.W, G.S)); fxFor(S.grade); } S.hudOn = !!o.hud; ui(); draw(); tick(); return o.page ? '' : canvas.toDataURL('image/jpeg', 0.93); } };
start().catch((e) => { $('#err').hidden = false; $('#err').textContent = 'La 3D ne démarre pas : ' + (e?.message || e) + '. Envoie-moi ce message.'; console.error(e); });
