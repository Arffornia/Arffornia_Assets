// Space Elevator console (the controller block): the lectern of round r1 (concepts/elevator-console-r1/c3, Brian's pick on
// 2026-12-18 over the operator desk). A white ceramic column on a stepped graphite foot pad with orange trims like the Elevator's legs, a
// graphite instrument desk tilted 22.5 degrees towards the player, a heavy launch lever on the left in its hub, an
// armoured conduit down the back towards the bay. Function sheet: space_elevator_console.process.md. Front is +z.
import { materials, shifted } from '../elev_console.mjs';

export const meta = {
  title: 'Space Elevator console', concept: 'elevator-console-r1/c3', note: 'The Elevator interface: a lectern with gauges and a launch lever.', footprint: [1, 1], height: 2, tier: 1,
  lint: { allow: [
    { a: 'desk#*', b: 'column_head', check: 'overlap', why: 'the tilted desk bracket is bolted into the column head; a 22.5 degree part cannot sit flush on a level one' },
    { a: 'lever_arm', b: 'lever_hub', check: 'overlap', why: 'the arm is keyed into its pivot hub' },
  ] },
};

// no glow on this block: keep the studio bloom low so white gauge faces do not read as lamps
export const look = { bloom: 0.12 };

export function build(b0, { mat }, o = {}) {
  const b = shifted(b0, o.at), M = materials(mat);

  // a round unlit dial: graphite bezel, white face, a dark needle at 10 o'clock and an orange red-line at the top right
  const roundDial = (d, x0, y0, s) => {
    const c = (s - 1) / 2;
    d.fill((i, j) => {
      const x = i - x0, y = j - y0;
      if (x < 0 || y < 0 || x >= s || y >= s) return null;
      const r = Math.hypot(x - c, y - c);
      if (r > s / 2) return null;
      if (r > s / 2 - 1) return ['gph', 0];
      return ['wht', y < c ? 4 : 3];
    });
    d.px(x0 + s - 3, y0 + 1, 'sig', 3); d.px(x0 + s - 2, y0 + 2, 'sig', 3);
    const h = Math.floor(c);
    d.px(x0 + h, y0 + h, 'gph', 0); d.px(x0 + h - 1, y0 + h - 1, 'gph', 0); d.px(x0 + h - 2, y0 + h - 2, 'gph', 0);
  };

  // the desk: graphite top carrying the instruments; its front and side edges show the orange layer under the graphite
  const desk = mat('gph', {
    top(d) {
      d.fill((x, y) => ['gph', x === 0 || y === 0 ? 4 : x === d.w - 1 || y === d.h - 1 ? 0 : 2]);
      roundDial(d, 1, 1, 8);
      // a vertical level gauge beside the dial: a graphite slot with an orange level and white scale marks
      d.rect(9, 1, 1, 8, 'gph', 0); d.rect(9, 5, 1, 4, 'sig', 3); for (const y of [2, 5, 8]) d.px(10, y, 'wht', 3);
      d.hline(1, 9, d.w - 2, 'gph', 3);
      // two white push buttons and the guarded orange launch button, at the player's edge
      d.rect(1, 10, 2, 1, 'wht', 4); d.rect(4, 10, 2, 1, 'wht', 3);
      d.rect(d.w - 4, 10, 3, 1, 'sig', 4); d.px(d.w - 4, 10, 'gph', 0);
    },
    south(d) { d.fill((x, y) => (y === 0 ? ['gph', 4] : y === 1 ? ['gph', 2] : ['sig', y === d.h - 1 ? 1 : x % 5 === 2 ? 1 : 3])); for (let x = 2; x < d.w - 1; x += 5) d.px(x, 2, 'gph', 2); },
    side(d) {
      if (d.face === 'south') return;
      d.fill((x, y) => (y === 0 ? ['gph', 4] : y === 1 ? ['gph', 2] : ['sig', y === d.h - 1 ? 1 : x % 4 === 3 ? 1 : 2]));
    },
    // the underside, seen from behind: a framed plate with a cross rib and four bolts
    down(d) {
      d.fill((x, y) => ['gph', x === 0 || y === 0 || x === d.w - 1 || y === d.h - 1 ? 3 : 1]);
      d.rings(1, 1, d.w - 2, d.h - 2, [['gph', 0]]);
      d.hline(2, Math.floor(d.h / 2), d.w - 4, 'gph', 3); d.vline(Math.floor(d.w / 2), 2, d.h - 4, 'gph', 3);
      for (const [x, y] of [[2, 2], [d.w - 4, 2], [2, d.h - 4], [d.w - 4, d.h - 4]]) d.bolt(x, y, 'gph');
    },
  }, { clean: true });

  // the column: white ceramic like the base's portal posts, graphite corner posts, an orange badge and a key slot
  const column = mat('wht', {
    side(d) {
      d.fill((x, y) => (x === 0 || x === d.w - 1 ? ['gph', x ? 1 : 3] : y === d.h - 1 ? ['gph', 1] : null));
      if (d.face === 'south') {
        // white ceramic, as in c3: a framed panel, a small orange badge and a key slot under it
        d.rings(1, 0, d.w - 2, d.h - 1, [['wht', 2]]);
        const m = Math.floor(d.w / 2);
        d.rect(m - 1, 1, 2, 2, 'sig', 3); d.px(m - 1, 1, 'sig', 4); d.px(m, 2, 'sig', 1);
        d.vline(m - 1, 4, Math.max(1, d.h - 6), 'gph', 0); d.vline(m, 4, Math.max(1, d.h - 6), 'wht', 2);
        return;
      }
      d.rings(2, 1, d.w - 4, d.h - 3, [['wht', 1], ['wht', 4]]);
      if (d.face === 'east') d.vent(3, 2, d.w - 6, 3, 'gph');
      for (let x = 2; x < d.w - 2; x += 3) d.px(x, d.h - 2, 'gph', 2);
    },
  }, { clean: true });

  // the foot pad: the Elevator legs' language (graphite plinth with orange hazard stripes, a stepped plate with an orange
  // edge, white clamps on the corners); orange stays a trim
  const slab = mat('gph', {
    side(d) { M.warn(d, 0, 0, d.w, d.h, 3); d.hline(0, 0, d.w, 'gph', 4); },
    top(d) { d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 2); },
  });
  const step = mat('gph', {
    top(d) {
      d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 3);
      d.rings(0, 0, d.w, d.h, [['sig', 2], ['gph', 0]]);
      for (const [x, y] of [[2, 2], [d.w - 4, 2], [2, d.h - 4], [d.w - 4, d.h - 4]]) d.bolt(x, y, 'gph');
    },
    side(d) { d.fill((x, y) => (y === 0 ? ['sig', 3] : ['gph', x % 5 === 0 ? 1 : 2])); for (let x = 2; x < d.w - 1; x += 5) d.px(x, d.h - 1, 'gph', 4); },
  });

  b.box('pad_foot', [-8, 0, -8], [8, 1, 8], M.plinth);
  b.box('pad_slab', [-8, 1, -8], [8, 3, 8], slab);
  b.box('step', [-7, 3, -7], [7, 4.5, 7], step);
  for (const [x, z] of [[-8, -8], [6.5, -8], [-8, 6.5], [6.5, 6.5]]) b.box(`clamp_${x}_${z}`, [x, 3, z], [x + 1.5, 4.5, z + 1.5], M.flange);

  b.box('column', [-2, 4.5, -4], [6, 10, 4], column);
  b.box('column_head', [-2.5, 10, -4.5], [6.5, 11, 4.5], M.body);
  // the desk and its tilting bracket, 22.5 degrees towards the player (the back is lifted)
  const tilt = { origin: [2.5, 13, 0], rotation: [22.5, 0, 0] };
  b.box('desk#1', [-3, 12, -6], [8, 14.5, 6], desk, tilt);
  b.box('desk#2', [-0.5, 9, -5], [5.5, 12, -1], M.body, tilt);

  // launch lever on the left, as in c3: a hub on the pad against the column, a 3 px arm standing at rest beside the desk
  // (upright, so it never crosses the gauges from the side), an orange grip above the desk edge
  b.box('lever_hub', [-6, 4.5, -3], [-2, 7, 1], M.band);
  b.box('lever_arm', [-6.5, 5, -2.5], [-3.5, 15, 0.5], M.arm);
  b.box('lever_knob', [-7, 15, -3], [-3.5, 18.5, 1], M.grip);

  // armoured conduit down the back of the column into the pad (towards the bay)
  b.box('conduit', [0, 5.5, -6], [3, 9, -4], M.conduit);
  b.box('conduit_flange', [-0.5, 8, -5.99], [3.5, 9.5, -4.01], M.flange);
  b.box('conduit_gland', [-0.5, 4.5, -5.99], [3.5, 6, -4.01], M.flange);
}
