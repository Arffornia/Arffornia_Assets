// The mechanical arms of the assembly line: one linkage, several sizes and heads. The model (parts.mjs), the scene (scene.js)
// and the checks (check.mjs) all read the geometry from here, so a joint is where the drawing says it is.
//
// Linkage, in px, at rest: a turret that turns on its base, an upper link that stands up from the shoulder, a forearm that
// points to +x from the elbow, a wrist kept level, a head that turns under it and a tool that tilts. Two hydraulic cylinders
// do the lifting: `cyl1` pushes the upper link from the turret, `cyl2` pulls the tail of the forearm from the upper link.
export const LIGHT = { hs: 22, L1: 44, L2: 44, drop: 10.5, b1: [-10, -7], q1: 12.5, q2: 19, tail: 10, barrel1: 12.4, rod1: 12.4, barrel2: 17.5, rod2: 17.4 };
export const HEAVY = { ...LIGHT, hs: 26, L1: 58, L2: 58, q2: 29, drop: 15, barrel2: 19, rod2: 18.8 };
// distance from the tilt axis to the point that works
export const TOOL = { jaw: 17, magnet: 15, torch: 19, driver: 19, yoke: 38 };

const D = 180 / Math.PI;
const rot = (a, [x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// where the wrist must be for the tool's tip to be at `tip` ([x, y, z] from the arm's foot), pointing down and then tilted by
// `tilt` towards the heading `head` (degrees, 0 = +x, 90 = -z)
export function wristOf(spec, len, tip, head, tilt) {
  const h = head / D, k = tilt / D;
  return [tip[0] - len * Math.sin(k) * Math.cos(h), tip[1] + len * Math.cos(k) + spec.drop, tip[2] + len * Math.sin(k) * Math.sin(h)];
}

// joint angles in degrees, in the sense of b.anim (world sense)
export function solve(spec, len, tip, head, tilt) {
  const [x, y, z] = wristOf(spec, len, tip, head, tilt), { hs, L1, L2 } = spec;
  const r = Math.hypot(x, z), yaw = Math.atan2(-z, x), h = y - hs, dist = Math.hypot(r, h);
  if (dist > L1 + L2 - 0.5 || dist < Math.abs(L1 - L2) + 14) throw new Error(`out of reach: ${dist.toFixed(1)} px for ${L1} + ${L2}`);
  const u = Math.atan2(h, r) + Math.acos((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)), a = u - Math.PI / 2;
  const E = [L1 * Math.cos(u), L1 * Math.sin(u)], f = Math.atan2(h - E[1], r - E[0]);
  const aim = (from, to) => ({ angle: Math.atan2(-(to[0] - from[0]), to[1] - from[1]), length: Math.hypot(to[0] - from[0], to[1] - from[1]) });
  const c1 = aim(spec.b1, rot(a, [0, spec.q1]));
  const q2 = rot(a, [0, spec.q2]), tail = rot(f, [-spec.tail, 0]).map((v, i) => v + E[i]), c2 = aim(q2, tail);
  return {
    turret: yaw * D, upper: a * D, fore: (f - a) * D, wrist: -f * D, head: head - yaw * D, tool: tilt,
    cyl1: c1.angle * D, rod1: (c1.angle - a) * D, cyl2: (c2.angle - a) * D, rod2: (c2.angle - f) * D, len1: c1.length, len2: c2.length,
  };
}
export const AXIS = { turret: 'y', upper: 'z', fore: 'z', wrist: 'z', head: 'y', tool: 'z', cyl1: 'z', rod1: 'z', cyl2: 'z', rod2: 'z' };
