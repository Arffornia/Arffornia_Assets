// Space Elevator console (the controller block): operator desk, the r1 tournament winner (concepts/elevator-console-r1). A white-panelled graphite cabinet on a plinth with corner feet,
// a 22.5 degree instrument desk on top, a heavy launch lever in a gated quadrant on the right, an armoured conduit
// down the back towards the bay. Function sheet: space_elevator_console.process.md. Front is +z.
import { materials, shifted } from '../elev_console.mjs';

export const meta = {
  title: 'Space Elevator console', concept: 'elevator-console-r1/c1', note: 'The Elevator interface: instrument desk and launch lever.', footprint: [1, 1], height: 2, tier: 1,
  lint: { allow: [
    { a: 'desk*', b: 'cab*', check: 'overlap', why: 'the sloped desk is seated on the cabinet top along its slope' },
    { a: 'desk*', b: 'door*', check: 'overlap', why: 'the desk front lip overhangs the door head' },
    { a: 'lever_arm', b: 'lever_hub', check: 'overlap', why: 'the arm is keyed into its pivot hub' },
  ] },
};

// no glow on this block: keep the studio bloom low so white gauge faces do not read as lamps
export const look = { bloom: 0.12 };

export function build(b0, { mat }, o = {}) {
  const b = shifted(b0, o.at), M = materials(mat);
  const desk = mat('gph', {
    top(d) { M.deskTop(d); },
    // the front lip: an orange edge with bolts; the sides: a lit rim and a seam
    south(d) { d.fill((x, y) => (y === d.h - 1 ? ['gph', 0] : ['sig', y === 0 ? 4 : x % 4 === 2 ? 1 : 2])); for (let x = 1; x < d.w - 1; x += 4) d.px(x, 1, 'wht', 3); },
    side(d) { if (d.face === 'south') return; d.fill((x, y) => ['gph', y === 0 ? 4 : y === d.h - 1 ? 0 : x % 6 === 5 ? 1 : 2]); for (let x = 2; x < d.w - 1; x += 6) d.px(x, 1, 'gph', 4); },
  }, { clean: true });
  const door = mat('wht', {
    south(d) { M.door(d); },
    side(d) { d.fill((x, y) => ['wht', y === 0 ? 4 : 2]); },
  }, { clean: true });

  for (const [x, z] of [[-8, -8], [6, -8], [-8, 6], [6, 6]]) b.box(`foot_${x}_${z}`, [x, 0, z], [x + 2, 1, z + 2], M.foot);
  b.box('plinth', [-8, 1, -8], [8, 3, 8], M.plinth);
  b.box('cab', [-7, 3, -6], [4, 12, 4], M.shell);
  b.box('door', [-6, 4, 4], [3, 11, 4.5], door);
  // the instrument desk, tilted 22.5 degrees towards the player (its back is lifted)
  b.box('desk', [-7.5, 11, -6], [4.5, 14, 6], desk, { origin: [0, 12.5, 0], rotation: [22.5, 0, 0] });
  // launch lever: a slotted quadrant plate on the right side, a 3 px arm pivoted low and thrown forward, a knob
  b.box('quadrant', [4, 4, -4], [5, 12, 4], M.quadrant);
  b.box('lever_hub', [5, 4.5, -2], [8, 7.5, 2], M.band);
  b.box('lever_arm', [5.01, 6, -1.5], [7.99, 15.5, 1.5], M.arm, { origin: [6.5, 6, 0], rotation: [22.5, 0, 0] });
  b.box('lever_knob', [5, 15.5, -2], [8, 18, 2], M.grip, { origin: [6.5, 6, 0], rotation: [22.5, 0, 0] });
  // armoured conduit down the back, into the plinth (towards the bay)
  b.box('conduit', [-4, 4, -8], [0, 10, -6], M.conduit);
  b.box('conduit_flange', [-4.5, 9, -7.99], [0.5, 10.5, -6.01], M.flange);
  b.box('conduit_gland', [-4.5, 3, -7.99], [0.5, 4, -6.01], M.flange);
}
