// Jobs for one clip, read from the model itself: node loop.mjs <file.bbmodel> <jobs.json> [frames per second] [clip]
import fs from 'node:fs';
const [file, out, fps = 10, clip = 'working'] = process.argv.slice(2), m = JSON.parse(fs.readFileSync(file, 'utf8')), a = m.animations.find((q) => q.name === clip), scenes = {};
const at = (keys, t) => { const k = [...keys].sort((p, q) => p.time - q.time), i = k.findLastIndex((q) => q.time <= t + 1e-6), p = k[Math.max(0, i)], q = k[Math.min(k.length - 1, i + 1)], u = q.time > p.time ? (t - p.time) / (q.time - p.time) : 0; return ['x', 'y', 'z'].map((c) => +p.data_points[0][c] + (+q.data_points[0][c] - +p.data_points[0][c]) * u); };
for (let f = 0; f < a.length * fps; f++) {
  const put = { id: 'd', at: [0, 0, 0], yaw: 90, off: [], move: {}, pose: {}, grow: {} };
  for (const { name, keyframes } of Object.values(a.animators)) for (const ch of ['position', 'rotation', 'scale']) {
    const keys = keyframes.filter((k) => k.channel === ch); if (!keys.length) continue; const v = at(keys, f / fps);
    if (ch === 'scale') { if (v[0] < 0.49) put.off.push(name); else if (v[0] < 1) put.grow[name] = v[0]; } else if (ch === 'position') put.move[name] = [-v[0], v[1], v[2]]; else put.pose[name] = [-v[0], -v[1], v[2]]; // Blockbench's signs to the world's
  }
  scenes[`${clip}_${String(f).padStart(3, '0')}`] = { size: [720, 540], put: [put, { id: 'tree', at: [-12, 0, -10] }], rays: [{ a: [0, 2.5, 3.45], b: [0, 2.5, 17], tone: 'a', w: 0.24 }, { a: [0, 2.5, -3.45], b: [0, 2.5, -30], tone: 'a', w: 0.24 }], cam: { yaw: 70, pitch: 12, d: 14, at: [0, 2.45, 0] }, reach: 9 };
}
fs.writeFileSync(out, JSON.stringify({ models: { d: file }, scenes }));
