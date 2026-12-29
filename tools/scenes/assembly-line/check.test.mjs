import test from 'node:test';
import assert from 'node:assert/strict';
import { check } from './check.mjs';
import * as THREE from 'three';
import { jumps } from './jumps.mjs';
import { LIGHT, solve, wristOf } from './arm.js';

test('nothing goes through anything, nothing teleports, cold steel stays cold and the loop closes', async () => assert.deepEqual(await check(), []));
test('the arm puts its wrist where the tool needs it', () => {
  const tip = [40, 20, -25], a = solve(LIGHT, 15, tip, 30, 45), w = wristOf(LIGHT, 15, tip, 30, 45), R = Math.PI / 180, u = (a.upper + 90) * R, f = (a.upper + a.fore) * R;
  const r = LIGHT.L1 * Math.cos(u) + LIGHT.L2 * Math.cos(f), y = LIGHT.hs + LIGHT.L1 * Math.sin(u) + LIGHT.L2 * Math.sin(f);
  assert.ok(Math.abs(r - Math.hypot(w[0], w[2])) < 1e-6 && Math.abs(y - w[1]) < 1e-6 && Math.abs(a.upper + a.fore + a.wrist) < 1e-9);
});
test('a point out of reach is refused', () => assert.throws(() => solve(LIGHT, 15, [120, 20, 0], 0, 0), /out of reach/));
test('an item that pops into view at the loop join is caught, one that comes from under the deck is not', () => {
  const m = { label: 'iron0', root: new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4)), bones: new Map(), under: true }, line = (y) => ({ all: [m], pose: (t) => { m.root.position.y = y(t); m.root.updateMatrixWorld(true); } }), o = { T: 2, fps: 40, kindOf: () => 'iron' };
  assert.deepEqual(jumps(line((t) => Math.sin(Math.PI * t)), o), []);
  const found = jumps(line((t) => t), o); assert.equal(found.length, 2); assert.match(found[0], /iron0 vanishes in plain view at 2\.000 s \(loop join\)/); assert.match(found[1], /iron0 appears in plain view at 2\.000 s \(loop join\)/);
  assert.equal(jumps(line((t) => -5 + t), o).length, 0);
  assert.equal(jumps(line((t) => t * 0.03), { ...o, fps: 400 }).length, 2);
});
