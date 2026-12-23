// Space Elevator console (the controller block): the lectern of round r1, built as close to the c3 concept as the pixel
// scale allows (concepts/elevator-console-r1/cand/c3.jpg; Brian's option 2 on 2026-12-18: "c3 exactly, orange pad
// included", knowingly over the brief's ~15% orange guideline for this block). A two-step foot pad (graphite and grey
// plate, an orange tray slab with a peach rim), a white ceramic column, a graphite instrument desk tilted 22.5 degrees
// towards the player, and a heavy launch lever on the left thrown forward 22.5 degrees like the c1 desk's lever.
// Function sheet: space_elevator_console.process.md. Front is +z.
import { materials, shifted } from '../elev_console.mjs';
import { hsh } from '../pix.mjs';

export const meta = {
  title: 'Space Elevator console', concept: 'elevator-console-r1/c3', note: 'The Elevator interface: a lectern with a gauge and a launch lever.', footprint: [1, 1], height: 2, tier: 1,
  lint: { allow: [
    { a: 'desk#*', b: 'column_head', check: 'overlap', why: 'the tilted desk bracket is bolted into the column head; a 22.5 degree part cannot sit flush on a level one' },
    { a: 'lever_arm', b: 'lever_hub', check: 'overlap', why: 'the arm is keyed into its pivot hub' },
  ] },
};

// no glow on this block: keep the studio bloom low so white gauge faces do not read as lamps
export const look = { bloom: 0.12 };

export function build(b0, { mat }, o = {}) {
  const b = shifted(b0, o.at), M = materials(mat);

  // a round unlit gauge, 7 texels: a plain white dial on the dark desk, an orange red zone inside the rim at the top right,
  // a 1 px black needle from the centre pivot up to the rim (c3's dark centre bar)
  const gauge = (d, x0, y0) => {
    d.fill((i, j) => {
      const x = i - x0, y = j - y0;
      if (x < 0 || y < 0 || x > 6 || y > 6) return null;
      return Math.hypot(x - 3, y - 3) <= 3.3 ? ['wht', y < 3 ? 4 : 3] : null;
    });
    for (const [x, y] of [[4, 0], [5, 1], [6, 2]]) d.px(x0 + x, y0 + y, 'sig', 2);
    for (const [x, y] of [[3, 1], [3, 2], [3, 3]]) d.px(x0 + x, y0 + y, 'gph', 0);
    d.px(x0 + 3, y0 + 4, 'wht', 0);
  };

  // the desk: graphite top with a mid-grey inner frame round the gauge and one orange launch pixel, as in c3; the front
  // edge shows an orange row over a black one, the sides stay graphite
  const desk = mat('gph', {
    top(d) {
      d.fill((x, y) => ['gph', x === 0 || y === 0 ? 4 : x === d.w - 1 || y === d.h - 1 ? 0 : 2]);
      d.rings(1, 1, d.w - 2, d.h - 2, [['gph', 3]]);
      gauge(d, 3, 2);
      d.px(d.w - 3, d.h - 3, 'sig', 4);
    },
    south(d) { d.fill((x, y) => (y === 0 ? ['gph', 3] : y === 1 ? ['sig', x % 6 === 5 ? 1 : 2] : ['gph', 0])); },
    side(d) { if (d.face !== 'south') d.fill((x, y) => ['gph', y === 0 ? (x % 6 === 5 ? 2 : 3) : y === d.h - 1 ? 0 : x % 6 === 5 ? 0 : 1]); },
    down(d) {
      d.fill((x, y) => ['gph', x === 0 || y === 0 || x === d.w - 1 || y === d.h - 1 ? 3 : 1]);
      d.hline(2, Math.floor(d.h / 2), d.w - 4, 'gph', 3); d.vline(Math.floor(d.w / 2), 2, d.h - 4, 'gph', 3);
      for (const [x, y] of [[2, 2], [d.w - 4, 2], [2, d.h - 4], [d.w - 4, d.h - 4]]) d.bolt(x, y, 'gph');
    },
  }, { clean: true });

  // the column: white ceramic; the front keeps c3's light inner frame and orange block, with two short vent lines at mid
  // height and a white sill under them (a dark area down to the pad read as a doorway); light inset panels elsewhere
  const column = mat('wht', {
    side(d) {
      d.fill((x, y) => (x === 0 ? ['wht', 4] : x === d.w - 1 ? ['wht', 1] : y === d.h - 1 ? ['wht', 1] : null));
      d.rings(1, 0, d.w - 2, d.h - 1, [['wht', 2]]);
      if (d.face === 'south') {
        const m = Math.floor(d.w / 2);
        d.rect(m - 1, 1, 3, 2, 'sig', 3); d.hline(m - 1, 1, 3, 'sig', 4);
        d.hline(m - 1, 4, 3, 'gph', 2); d.hline(m - 1, 5, 3, 'wht', 1);
        return;
      }
      d.rect(2, 1, d.w - 4, d.h - 3, 'wht', 3); d.hline(2, 1, d.w - 4, 'wht', 2);
    },
    top(d) { d.checker(0, 0, d.w, d.h, 'wht', 2, 2, 3); },
  }, { clean: true });

  // the foot plate: a black base course, a clean mid-grey band, an orange ledge on top round the slab
  const foot = mat('gph', { all(d) { d.fill((x, y) => ['gph', y === 0 ? 1 : x % 8 === 7 ? 1 : 0]); } }, { clean: true });
  const plate = mat('wht', {
    side(d) { d.fill((x) => ['wht', x % 8 === 7 ? 1 : 0]); },
    top(d) { d.fill((x, y) => ['sig', x === 0 || y === 0 ? 4 : 3]); },
  }, { clean: true });
  // the orange tray slab: a peach rim and maze strokes in a darker orange on the top, a peach band over orange on the
  // sides with one small graphite mark near each corner (c3)
  const slab = mat('sig', {
    top(d) {
      d.fill((x, y) => {
        if (x === 0 || y === 0 || x === d.w - 1 || y === d.h - 1) return ['sig', 4];
        const cx = (x / 3) | 0, cy = (y / 3) | 0, k = Math.floor(hsh(cx, cy, 7) * 3);
        const hor = k === 0 && y % 3 === 1, ver = k === 1 && x % 3 === 1;
        return hor || ver ? ['sig', 1] : ['sig', 3];
      });
    },
    side(d) {
      d.fill((x, y) => (y === 0 ? ['sig', 4] : ['sig', y === d.h - 1 && x % 7 === 3 ? 1 : 2]));
      d.px(2, d.h - 1, 'gph', 0); d.px(d.w - 3, d.h - 1, 'gph', 0);
    },
  }, { clean: true });
  // lever hub: a dark grey cap over a black foot (Brian, 2026-12-19: dark grey, not c3's light grey)
  // (the white ramp's darkest step, so the shaded sides still read grey against the graphite arm, not black)
  const hub = mat('wht', {
    side(d) { d.fill((x, y) => (y === 0 ? ['wht', 0] : y === 1 ? ['gph', x % 4 === 3 ? 3 : 4] : ['gph', x % 4 === 3 ? 1 : 2])); },
    top(d) { d.fill((x, y) => ['wht', 0]); d.px(1, 1, 'gph', 3); },
  }, { clean: true });
  // the lever grip: orange with a lit top and left edge and a soft checker (c3's knob)
  const knob = mat('sig', { all(d) { d.fill((x, y) => ['sig', y === 0 || x === 0 ? 4 : y === d.h - 1 ? 2 : (x + y) % 3 === 0 ? 2 : 3]); } }, { clean: true });
  // a graphite cable port at the back (white rings read as a bracket from behind)
  const port = mat('gph', { all(d) { d.fill((x, y) => ['gph', y === 0 ? 4 : y === d.h - 1 ? 0 : x === 0 ? 3 : 2]); } }, { clean: true });

  b.box('pad_foot', [-8, 0, -8], [8, 1.5, 8], foot);
  b.box('pad_plate', [-8, 1.5, -8], [8, 2.5, 8], plate);
  b.box('pad_slab', [-7, 2.5, -7], [7, 4.25, 7], slab);

  b.box('column', [-2, 4.25, -3.5], [5, 11, 3.5], column);
  b.box('column_head', [-2.5, 11, -4], [5.5, 12, 4], M.body);
  // the desk and its tilting bracket, 22.5 degrees towards the player (the back is lifted)
  const tilt = { origin: [2, 13, 0], rotation: [22.5, 0, 0] };
  b.box('desk#1', [-4, 12.5, -6], [8, 15.5, 6], desk, tilt);
  b.box('desk#2', [0, 10, -5], [4, 12.6, -1], M.body, tilt);

  // launch lever on the left, as in c3: a hub on the slab, a 3 px arm thrown forward 22.5 degrees about its pivot
  // (the c1 desk's lever angle, which Brian liked), an orange grip beside the desk's front left corner. The mod draws
  // lever_arm and lever_knob with a renderer that swings them about this pivot at launch (blockmodel.mjs --only).
  const throwFwd = { origin: [-6, 5.75, -1], rotation: [22.5, 0, 0] };
  b.box('lever_hub', [-7.5, 4.25, -3.5], [-3.5, 6.75, 1.5], hub);
  b.box('lever_arm', [-7.49, 5.25, -2.5], [-4.5, 15, 0.5], M.arm, throwFwd);
  b.box('lever_knob', [-7.75, 15, -2.75], [-4.25, 18.5, 0.75], knob, throwFwd);

  // armoured conduit down the back of the column into the slab (towards the bay), with a graphite port at the column
  b.box('conduit', [0, 4.25, -5.5], [3, 9, -3.5], M.conduit);
  b.box('conduit_port', [-0.5, 8, -5.49], [3.5, 9.5, -3.51], port);
}
