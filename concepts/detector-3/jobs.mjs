// The pictures of the review page, always from the same viewpoints:
// node jobs.mjs <concept b.bbmodel> <version three.bbmodel> <today.bbmodel> <hall.bbmodel> <jobs.json>
import fs from 'node:fs';
const [b11, v, d, hall, out] = process.argv.slice(2);
const ON = { idle: [], run: ['beam', 'say_run'], weak: ['beam', 'spark', 'hit_w', 'say_weak'], strong: ['beam', 'spark', 'burst_big', 'hit_e', 'say_strong'], gold: ['beam', 'spark', 'burst', 'wafer_lit', 'say_gold'] };
const ALL = ['beam', 'wafer_lit', 'spark', 'burst', 'burst_big', 'hit_e', 'hit_w', 'say_run', 'say_weak', 'say_strong', 'say_gold'];
const shut = { jaw_e: [-7, 0, 0], jaw_w: [7, 0, 0], lift: [0, 8, 0] };
const now = (state, y = 0) => ({ id: 'd', at: [0, y, 0], yaw: 90, off: ALL.filter((n) => !ON[state].includes(n)), move: state === 'idle' ? {} : shut });
const OLD = { idle: ['beam', 'wafer_lit', 'spark', 'hit_e', 'hit_w'], gold: ['hit_e', 'hit_w'], strong: ['wafer_lit', 'hit_w'] }, before = (state) => ({ id: 'v', at: [0, 0, 0], yaw: 90, off: OLD[state], move: state === 'idle' ? {} : shut });
const beam = (y, u = 3.45) => [{ a: [0, y, u], b: [0, y, 17], tone: 'a', w: 0.24 }, { a: [0, y, -u], b: [0, y, -30], tone: 'a', w: 0.24 }], tree = (x, z) => ({ id: 'tree', at: [x, 0, z] });
const folk = [{ id: 'sam', at: [4.7, 0, 1.6], yaw: 250 }, { id: 'alix', at: [-3.4, 0, 5.2], yaw: 160 }], big = [1200, 900], mid = [900, 720];
const WIDE = { yaw: 74, pitch: 15, d: 20.5, at: [0.2, 2.45, 0] }, NEAR = { yaw: 74, pitch: 12, d: 9.6, at: [0, 2.6, 0] }, END = { yaw: 28, pitch: 12, d: 14, at: [0, 2.4, 0.5] }, FRONT = { yaw: 84, pitch: 10, d: 14.5, at: [0, 2.45, 0] }, BACK = { yaw: -80, pitch: 12, d: 14.5, at: [0, 2.45, 0] };
const scenes = {
  b_wide: { size: big, put: [{ id: 'b11', at: [0, 0, 0] }, ...folk, tree(-12, -10), tree(11, -13)], rays: beam(3.5, 0.2), cam: { ...WIDE, d: 23.5, at: [0.2, 3.3, 0] }, reach: 11 },
  b_near: { size: big, put: [{ id: 'b11', at: [0, 0, 0] }, tree(-12, -12), tree(4, -17)], rays: beam(3.5, 0.2), cam: { ...NEAR, d: 10.5, at: [0, 3.5, 0] }, reach: 8 },
  b_end: { size: big, put: [{ id: 'b11', at: [0, 0, 0] }, tree(-12, -10)], rays: beam(3.5, 0.2), cam: { ...END, d: 15.5, at: [0, 3.2, 0.5] }, reach: 9 },
};
for (const [p, m, go] of [['v', before, 'gold'], ['n', now, 'gold']]) Object.assign(scenes, {
  [`${p}_wide`]: { size: big, put: [m(go), ...folk, tree(-12, -10), tree(11, -13)], rays: beam(2.5), cam: WIDE, reach: 11 },
  [`${p}_near`]: { size: big, put: [m(go), tree(-12, -12), tree(4, -17)], rays: beam(2.5), cam: NEAR, reach: 8 },
  [`${p}_end`]: { size: big, put: [m('idle'), tree(-12, -10)], rays: beam(2.5), cam: END, reach: 9 },
  [`${p}_back`]: { size: big, put: [m(go), tree(12, -10)], rays: beam(2.5), cam: BACK, reach: 9 },
  [`${p}_gold`]: { size: big, put: [m('idle')], cam: { yaw: 52, pitch: 12, d: 4.8, at: [0.4, 2.6, -1] }, reach: 6, sky: 1.5 },
  [`${p}_mouth`]: { size: big, put: [m('idle')], cam: { yaw: 14, pitch: 8, d: 5.6, at: [0, 2.5, 2.9] }, reach: 6, sky: 1.3 },
  [`${p}_desk`]: { size: big, put: [m('idle')], cam: { yaw: 66, pitch: 30, d: 5.6, at: [1.1, 1.05, 0.2] }, reach: 6, sky: 1.6 },
});
for (const k of Object.keys(ON)) {
  const rays = k === 'idle' ? [] : beam(2.5), eye = { yaw: 82, pitch: -1.6, d: 18.5, at: [0, 2.4, 0], fov: 22 }; // eyes at 1.9 blocks, 16 blocks from the front, cropped as with a spyglass
  scenes[`s_${k}`] = { size: mid, put: [now(k)], rays, cam: FRONT, reach: 9 };
  scenes[`far_${k}`] = { size: [640, 480], put: [now(k)], rays, cam: eye, reach: 9 }; scenes[`night_${k}`] = { size: [640, 480], put: [now(k)], rays, cam: eye, reach: 9, night: 1 };
}
const real = { cam: { yaw: 82, pitch: -1.6, d: 18.5, at: [0, 2.4, 0], fov: 70 }, size: [1600, 900], reach: 12 };
scenes.real_day = { ...real, put: [now('strong'), tree(-12, -10), tree(-9, 12)], rays: beam(2.5) }; scenes.real_night = { ...real, put: [now('gold'), tree(-12, -10), tree(-9, 12)], rays: beam(2.5), night: 1 };
scenes.night = { size: [1600, 900], put: [now('gold'), ...folk, tree(-12, -10), tree(11, -13)], rays: beam(2.5), cam: { ...WIDE, d: 17 }, reach: 11, night: 1 };
scenes.eye = { size: [1600, 900], put: [{ id: 'hall', at: [-1.5, 0, 0] }, now('gold', 0.1875), { id: 'alix', at: [3.4, 0.1875, -4.6], yaw: 300 }, tree(-16, -6), tree(-15, 8)], rays: beam(2.6875), cam: { yaw: 66, pitch: -4, d: 9.4, at: [0, 2.45, 0.2], fov: 50 }, reach: 12, sky: 1.3 };
fs.writeFileSync(out, JSON.stringify({ models: { b11, v, d, hall }, scenes }));
