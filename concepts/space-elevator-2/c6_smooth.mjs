#!/usr/bin/env node
// Nothing may jump, spin or be carried by nobody: every moving part at 60 pictures a second, over loading, flight and the return to rest.
// node c6_smooth.mjs [folder of another c6_motion.mjs] [level 2 or 3]
import path from 'node:path';
import * as THREE from 'three';

const HERE = path.dirname(new URL(import.meta.url).pathname), dir = path.resolve(process.argv[2] || HERE);
const { timing, launchPose, idlePose } = await import(path.join(dir, 'c6_motion.mjs')), { flight } = await import(path.join(dir, 'c5_motion.mjs')), { PAD, GRIP, BX, LEVELS } = await import(path.join(dir, 'c5_spec.mjs'));
const FPS = 60, LOAD = 36, AFTER = 3, DEG = 180 / Math.PI, NEXT = 1; // the stands stay full, so that only the motion can jump
// px and degrees by which a part may miss, in one picture, the place its own speed was taking it to
const JUMP = 4, TWIST = 2.2;
const BODY = { ship: { speed: 50, accel: 80, roll: 2 }, booster_r: { speed: 40, accel: 60, roll: 2 }, booster_l: { speed: 40, accel: 60, roll: 2 } };
// wheels, pumps and the rope over its pulley go round and round
const ROUND = /^(wheel|pinion|portk_gear|winch|sheave|pump|mv_pump|mv_fan|psi|rope_g)$/;
const SLIP = 1.5, OFF_AXIS = 6;

const bad = new Map(), fail = (key, t, v) => { const o = bad.get(key) || { a: t, z: t, v: 0 }; o.z = t; o.v = Math.max(o.v, v); bad.set(key, o); };
const quat = (r) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]).map((v) => v / DEG), 'ZYX'));
const spin = (a, b) => { const q = a.clone().invert().multiply(b); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); const s = Math.hypot(q.x, q.y, q.z), k = s < 1e-9 ? 2 : (2 * Math.atan2(s, q.w)) / s; return new THREE.Vector3(q.x, q.y, q.z).multiplyScalar(k * DEG); };
const hidden = (b) => !!b.s && b.s[0] < 0.01;
const sub = (a, b) => a.map((v, i) => v - b[i]);

function run(label, grade, level) {
  const G = timing(grade, level), L = LEVELS[level], n = Math.round((LOAD + G.end + AFTER) * FPS), past = new Map(), roll = {}, com = (GRIP - PAD + Math.max(0, L.top)) * 0.6, seen = {};
  const at = (t) => (t < 0 ? idlePose(1, t, 1 + t / LOAD, level) : t < G.end ? launchPose(grade, t, NEXT, level) : idlePose(NEXT, t, 0, level));
  for (let i = 0; i <= n; i++) {
    const t = i / FPS - LOAD, { bones, sig } = at(t);
    for (const [name, b] of Object.entries(bones)) {
      const p = b.p || [0, 0, 0], q = quat(b.r), old = past.get(name), now = { p, q, hid: hidden(b) }; past.set(name, now); if (now.hid || !old || old.hid) continue;
      now.v = sub(p, old.p); now.w = spin(old.q, q); if (!old.v) continue;
      const jump = Math.hypot(...sub(now.v, old.v)), turn = now.w.clone().sub(old.w).length(), body = BODY[name];
      if (jump > JUMP && !ROUND.test(name)) fail(`${label}: ${name} jumps (px)`, t, jump); if (turn > TWIST && !ROUND.test(name)) fail(`${label}: ${name} snaps round (degrees)`, t, turn);
      if (!body) continue;
      if (now.w.length() * FPS > body.speed) fail(`${label}: ${name} turns too fast (degrees/s)`, t, now.w.length() * FPS); if (turn * FPS * FPS > body.accel) fail(`${label}: ${name} starts or stops turning too hard (degrees/s2)`, t, turn * FPS * FPS);
      roll[name] = (roll[name] || 0) + now.w.y; if (Math.abs(roll[name]) > body.roll) fail(`${label}: ${name} rolls about its long axis (degrees)`, t, Math.abs(roll[name]));
    }
    if (!G.boosters || t < G.Ts) continue;
    for (const k of ['r', 'l']) {
      const s = k === 'r' ? 1 : -1, name = `booster_${k}`, b = past.get(name), up = new THREE.Vector3(0, 1, 0).applyQuaternion(b.q), c = b.p.map((v, j) => v + up.getComponent(j) * com), m = (seen[k] ||= []); m.push(c); if (m.length > 3) m.shift();
      const ship = past.get('ship'), C = G.C + (k === 'l' ? 0.45 : 0), claw = bones[`claw_${k}a`]?.r[1] || 0;
      if (t < C - 0.1 && t > G.Ts + 0.1 && m.length === 3) {
        const v = m[2].map((x, j) => ((x - m[0][j]) / 16) * FPS * 0.5), a = m[2].map((x, j) => ((x - 2 * m[1][j] + m[0][j]) / 16) * FPS * FPS), f = flight ? flight(G, k) : { g: 10, drag: 0 }, landing = t > C - 11;
        const push = new THREE.Vector3(a[0], a[1] + f.g + (landing ? 0 : f.drag * v[1]), a[2]), flame = sig.flames.find((x) => x.on === k);
        if (flame && push.length() > 1) { const off = push.angleTo(up) * DEG; if (off > OFF_AXIS) fail(`${label}: ${name} does not go where its engine pushes (degrees)`, t, off); }
        if (!flame && t > G.Ts + 1.2 && Math.hypot(push.x, push.z) > 1) fail(`${label}: ${name} is pushed sideways with the engine off (blocks/s2)`, t, Math.hypot(push.x, push.z));
      }
      if (t < C + 0.02) continue;
      // from the catch on, the claw or the clamps hold it, and what holds it does not slide
      const arm = handOf(bones, k), inClaw = claw * s < 1 && Math.abs(bones[`head_${k}`]?.p[2] || 0) < 1, gap = Math.hypot(...sub(b.p, arm)), clamp = bones[`clamp_${k}0`], tied = Math.hypot(...sub(b.p, ship.p)) < SLIP && !ship.hid && (!clamp || Math.abs(clamp.p[0]) < 0.5);
      if (inClaw && gap > SLIP) fail(`${label}: ${name} slides out of its closed claw (px)`, t, gap); if (!inClaw && !tied) fail(`${label}: ${name} is held by nothing (px from the ship)`, t, Math.hypot(...sub(b.p, ship.p)));
    }
  }
}
// the guided camera may not cut from the separation to the catch, nor from the landing of the ship until the rocket stands on its pad
function camera(label, grade, level) {
  const G = timing(grade, level); if (!G.boosters) return;
  for (const [what, a, z] of [['the return of the boosters', G.Ts, G.C + 10], ['the docking', G.S - 7, G.down[1] + 2]]) { let old = null, v = null; for (let i = 0; i <= (z - a) * FPS; i++) { const t = a + i / FPS, [e, q] = film(grade, t, level, launchPose(grade, t, NEXT, level).bones, 0), now = [...e, ...q]; if (old) { const w = sub(now, old), cut = v ? Math.hypot(...sub(w, v)) : 0; if (cut > 0.35) fail(`${label}: the camera cuts during ${what} (blocks)`, t, cut); v = w; } old = now; } }
}
// where the two links of an arm put the hand, from the docked place
function handOf(bones, k) { const s = k === 'r' ? 1 : -1, { HX, HZ, LINK } = spec, up = (ARM.up + s * bones[`arm_${k}`].r[1]) / DEG, fore = up + (ARM.fore - ARM.up + s * bones[`fore_${k}`].r[1]) / DEG; return [s * (HX + LINK * (Math.sin(up) + Math.sin(fore)) - BX), bones.carriage.p[1] - Math.max(0, bones.sg_top.p[1]), HZ + LINK * (Math.cos(up) + Math.cos(fore))]; }
const { film } = await import(path.join(dir, 'c5_page/film.js')), spec = await import(path.join(dir, 'c5_spec.mjs')), { ARM_REST: ARM } = await import(path.join(dir, 'c5_motion.mjs'));
for (const level of process.argv[3] ? [+process.argv[3]] : [0, 1, 2, 3]) for (const g of [0, 1, 2]) { const label = `L${level} ${['launch', 'launch_goal', 'launch_stage'][g]}`; run(label, g, level); camera(label, g, level); }
for (const [k, o] of [...bad].sort((a, b) => a[0].localeCompare(b[0]))) console.log(`${o.v.toFixed(1).padStart(8)}  ${o.a.toFixed(2)}-${o.z.toFixed(2)} s  ${k}`); console.log(`${bad.size} faults`); process.exitCode = bad.size ? 1 : 0;
