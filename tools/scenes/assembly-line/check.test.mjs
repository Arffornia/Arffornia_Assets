import test from 'node:test';
import assert from 'node:assert/strict';
import { check } from './check.mjs';
import { LIGHT, solve, wristOf } from './arm.js';

test('nothing goes through anything and the loop closes', async () => assert.deepEqual(await check({ fps: 10 }), []));
test('the line that follows one rocket is clean too', async () => assert.deepEqual(await check({ fps: 5, one: true }), []));
test('the arm puts its wrist where the tool needs it', () => {
  const tip = [40, 20, -25], a = solve(LIGHT, 15, tip, 30, 45), w = wristOf(LIGHT, 15, tip, 30, 45), R = Math.PI / 180, u = (a.upper + 90) * R, f = (a.upper + a.fore) * R;
  const r = LIGHT.L1 * Math.cos(u) + LIGHT.L2 * Math.cos(f), y = LIGHT.hs + LIGHT.L1 * Math.sin(u) + LIGHT.L2 * Math.sin(f);
  assert.ok(Math.abs(r - Math.hypot(w[0], w[2])) < 1e-6 && Math.abs(y - w[1]) < 1e-6 && Math.abs(a.upper + a.fore + a.wrist) < 1e-9);
});
test('a point out of reach is refused', () => assert.throws(() => solve(LIGHT, 15, [120, 20, 0], 0, 0), /out of reach/));
