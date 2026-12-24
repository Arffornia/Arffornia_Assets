// The feet of the tower as they were approved on 23 December, with one thing added: each leaning leg now goes on into the ground through a cast socket,
// so there is no wedge of daylight behind it.
import { mk, plate, conc } from './c6_kit.mjs';

// where the legs of tools/pix/machines/space_elevator.mjs meet the ground: distance to the axis, lean, half section of the shoe; then the top of the new socket
const PADS = [['se', 45], ['ne', 135], ['nw', -135], ['sw', -45]], foot = 127 * Math.SQRT2, tilt = -31.43, half = [19, 17], top = 20;
const collar = plate('gun', { s: 24 }), dial = plate('blk');
// the leg below its striped shoe: the same dark plates, scuffed and stained with cement where it enters the socket
const shaft = mk((d) => d.fill((x, y) => { if (!d.side) return ['gph', 1]; const u = x % 16, v = y % 10, q = (x * 7 + (y >> 1) * 5) % 23; if (v === 0) return ['gph', 3]; if (v === 9 || u === 15) return ['gph', 0]; return q < 2 && y > 8 ? ['conc', 2] : ['gph', q === 7 ? 2 : 1]; }));
export function approvedFeet(b) {
  // the orange straps lay under the edge of the leg and left the gap: the socket takes their place, the bolts and steps stay
  const gone = new Set(b.elements.filter((e) => /^foot_\w+_strap/.test(e.name) || /^leg_\w+_plinth/.test(e.name)).map((e) => e.uuid)), clean = (l) => l.filter((g) => typeof g !== 'string' || !gone.has(g)).map((g) => { if (typeof g !== 'string') g.children = clean(g.children); return g; });
  b.elements = b.elements.filter((e) => !gone.has(e.uuid)); b.root.splice(0, b.root.length, ...clean(b.root));
  for (const [k, yaw] of PADS) { const q = { origin: [0, 0, 0], rotation: [0, yaw, 0] };
    // the leg itself, longer by two blocks, straight on under its shoe
    b.group(`leg_${k}_root`, [0, 0, 0], () => b.group(`leg_${k}_shaft`, [0, 14, foot], () => { b.box(`leg_${k}_deep`, [-half[0] + 0.4, -18, foot - half[1] + 0.4], [half[0] - 0.4, 14, foot + half[1] - 0.4], shaft, { hide: ['up', 'down'] }); if (Math.abs(yaw) < 90) b.box(`leg_${k}_dial`, [-6, 15, foot + 17], [6, 36, foot + 19], dial, { hide: ['north', 'down'] }); }, [tilt, 0, 0]), [0, yaw, 0]);
    // socket: a block of concrete turned with the leg, a lower step round it, a steel frame where the leg goes in
    b.box(`leg_${k}_socket`, [-29, 5, foot - 26], [29, top, foot + 34], conc, { ...q, hide: ['down'] }); b.box(`leg_${k}_step`, [-34, 5, foot - 31], [34, 13, foot + 39], conc, { ...q, hide: ['down'] });
    for (const s of [-1, 1]) { b.box(`leg_${k}_lip${s}`, [s * 19.6, top - 1, foot - 23], [s * 26, top + 4, foot + 31], collar, { ...q, hide: ['down'] }); } b.box(`leg_${k}_lipf`, [-19.6, top - 1, foot + 24], [19.6, top + 3.6, foot + 31], collar, { ...q, hide: ['down', 'east', 'west'] }); b.box(`leg_${k}_lipb`, [-19.6, top - 1, foot - 23], [19.6, top + 3.6, foot - 16], collar, { ...q, hide: ['down', 'east', 'west'] });
    for (const s of [-1, 1]) for (const z of [-19, 27]) b.box(`leg_${k}_stud${s}${z}`, [s * 23 - 2.5, top + 4, foot + z - 2.5], [s * 23 + 2.5, top + 7, foot + z + 2.5], plate('stl'), { ...q, hide: ['down'] }); }
}
