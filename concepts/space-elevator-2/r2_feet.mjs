// The feet of the tower as they were approved on 23 December, with one thing added: each leaning leg now goes on into the ground through a cast socket,
// so there is no wedge of daylight behind it.
import { plate } from './c6_kit.mjs';
import { X } from './lib.mjs';

// where the legs of tools/pix/machines/space_elevator.mjs meet the ground: distance to the axis, lean, half section of the shoe; then the top of the new socket
const PADS = [['se', 45], ['ne', 135], ['nw', -135], ['sw', -45]], foot = 127 * Math.SQRT2, tilt = -31.43, half = [19, 17], top = 15;
// the gauge of the leg sits above the striped band
export const RAISE = 26;
const dial = plate('blk');
export function approvedFeet(b, T) {
  // only the plate that floated under each shoe goes; the footing, its four orange straps and its bolts stay as they were
  const gone = new Set(b.elements.filter((e) => /^leg_\w+_plinth/.test(e.name)).map((e) => e.uuid)), clean = (l) => l.filter((g) => typeof g !== 'string' || !gone.has(g)).map((g) => { if (typeof g !== 'string') g.children = clean(g.children); return g; });
  b.elements = b.elements.filter((e) => !gone.has(e.uuid)); b.root.splice(0, b.root.length, ...clean(b.root));
  for (const [k, yaw] of PADS) { const q = { origin: [0, 0, 0], rotation: [0, yaw, 0] };
    // the leg itself, longer by two blocks, straight on under its shoe
    b.group(`leg_${k}_root`, [0, 0, 0], () => b.group(`leg_${k}_shaft`, [0, 14, foot], () => { b.box(`leg_${k}_deep`, [-half[0] + 0.4, -18, foot - half[1] + 0.4], [half[0] - 0.4, 14, foot + half[1] - 0.4], T.plate, { hide: ['up', 'down'] }); if (Math.abs(yaw) < 90) b.box(`leg_${k}_dial`, [-5, 15 + RAISE, foot + 17], [5, 36 + RAISE, foot + 19], dial, { hide: ['north', 'down'] }); }, [tilt, 0, 0]), [0, yaw, 0]);
    // socket: the concrete of the footing, poured round the leg with its corners left open for the four straps, and a thin orange frame
    b.box(`leg_${k}_socket`, [-24, 5, foot - 18], [24, top - 2, foot + 13], X.conc, { ...q, hide: ['down'] }); b.box(`leg_${k}_socketz`, [-16, 5, foot - 28], [16, top - 2.3, foot + 25], X.conc, { ...q, hide: ['down'] });
    for (const s of [-1, 1]) b.box(`leg_${k}_lip${s}`, [s * 19.4, top - 2, foot - 18], [s * 24.6, top + 0.9, foot + 13], T.orange, { ...q, hide: ['down'] });
    for (const [f, z0, z1] of [['f', 18.6, 25.6], ['b', -28.6, -21.5]]) b.box(`leg_${k}_lip${f}`, [-16, top - 2, foot + z0], [16, top + 0.7, foot + z1], T.orange, { ...q, hide: ['down'] }); }
}
