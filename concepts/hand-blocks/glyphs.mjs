// The port language shared by every direction. Kind = outline + colour: item square orange, fluid round blue,
// energy bolt yellow, kinetic cog steel, firebox barred grate. Way = relief + value: in is a deep dark mouth,
// out is a pale spout standing proud. Item, fluid and energy colours are those of the ports on the formed machines.
const OCT = ['..aaaaaa..', '.abbbbbbc.', 'abbddddbbc', 'abddddddbc', 'abddddddbc', 'abddddddbc', 'abddddddbc', 'abbddddbbc', '.abbbbbbc.', '..cccccc..'];
const BOLT = ['.....yy', '....yy.', '...yy..', '..yyyy.', '....yy.', '...yy..', '..yy...', '..y....'];
export const KIND = { item_in: 'orange', item_out: 'orange', fluid_in: 'blue', fluid_out: 'blue', energy_in: 'yellow', kinetic_in: 'steel' };
// c = depth of the collar, `collar: false` when the whole plate already carries the kind colour
export const G = {
  item_in(a, c, collar = true) {
    if (collar) a.ring(3, 3, 10, 10, 2, 'orange', c, [4, 2, 1]);
    const [x, n] = collar ? [5, 6] : [4, 8];
    if (!collar) a.ring(3, 3, 10, 10, 1, 'orange', null, [1, 2, 4]);
    a.rect(x, x, n, n, 'soot:0', 4);
  },
  // a stepped funnel going in: rim level with the recess, then two steps down to the mouth
  item_funnel(a) {
    a.ring(2, 2, 12, 12, 1, 'orange', 2, [4, 2, 2]).ring(3, 3, 10, 10, 1, 'orange', 3, [1, 2, 3]).rect(4, 4, 8, 8, 'soot:0', 4);
  },
  fluid_funnel(a) {
    a.map(2, 2, ['...aaaaaa...', '..accccccb..', '.accddddccb.', 'accddddddccb', 'acddddddddcb', 'acddddddddcb', 'acddddddddcb', 'acddddddddcb', 'accddddddccb', '.accddddccb.', '..bccccccb..', '...bbbbbb...'], { a: ['blue:4', 2], b: ['blue:2', 2], c: ['blue:2', 3], d: ['soot:0', 4] });
  },
  // round mouth cut straight into a plate that is already blue
  fluid_plate(a) {
    a.map(3, 3, ['..aaaaaa..', '.aaddddab.', 'aaddddddbb', 'addddddddb', 'addddddddb', 'addddddddb', 'addddddddb', 'aaddddddbb', '.abddddbb.', '..bbbbbb..'], { a: ['blue:1'], b: ['blue:1'], d: ['soot:0', 4] });
  },
  // Way, by shape: one plain arrow, down and light in the dark mouth (in), up and dark on the pale spout (out).
  way(a, kind) {
    const into = kind.endsWith('_in'), up = ['...aa...', '..aaaa..', '.aaaaaa.', '...aa...', '...aa...', '...aa...'];
    a.map(4, 5, into ? up.toReversed() : up, { a: into ? `${KIND[kind]}:4` : 'soot:1' });
  },
  item_out(a, c, collar = true) {
    if (collar) a.ring(2, 2, 12, 12, 2, 'orange', c, [4, 3, 2]);
    a.bevel(4, 4, 8, 8, 'steel', 0, [4, 4, 2]).rect(4, 4, 8, 1, 'bone:4').rect(4, 11, 8, 1, 'steel:1');
  },
  fluid_in(a, c, collar = true) {
    a.map(3, 3, OCT, collar ? { a: ['blue:4', c], b: ['blue:2', c], c: ['blue:1', c], d: ['soot:0', 4] } : { a: ['blue:1'], b: ['soot:0', 4], c: ['blue:4'], d: ['soot:0', 4] });
    a.rect(5, 9, 6, 1, 'blue:3').rect(5, 10, 6, 1, 'blue:1').px(5, 10, collar ? 'blue:2' : 'blue:1').px(10, 10, collar ? 'blue:2' : 'blue:1').px(7, 9, 'blue:4').px(8, 9, 'blue:4');
  },
  fluid_out(a, c, collar = true) {
    if (collar) a.map(3, 3, OCT, { a: ['blue:4', c], b: ['blue:2', c], c: ['blue:1', c], d: ['blue:2', c] });
    a.map(4, 4, ['..hhhh..', '.hhhhhm.', 'hhhhhhhm', 'hhhhhhhl', 'hhhhhhhl', 'hhhhhhhl', '.mhhhhl.', '..mlll..'], { h: ['steel:4', 0], m: ['steel:3', 0], l: ['steel:1', 0], o: ['soot:0', 2] });
  },
  energy_in(a, c, collar = true) {
    if (collar) { a.rect(2, 3, 12, 10, 'graph:0', 2).bevel(2, 2, 12, 2, 'yellow', c, [4, 2, 2]).bevel(2, 12, 12, 2, 'yellow', c, [3, 2, 1]); a.map(4, 4, BOLT, { y: ['yellow:3', 1] }); a.map(4, 4, ['.....y', '....y', '...y', '..yy', '....y', '...y', '..y', '..y'], { y: 'yellow:4' }); } else { a.map(3, 3, BOLT.map((r) => r), { y: ['graph:0', 2] }); a.map(4, 3, BOLT, { y: ['graph:0', 2] }); }
  },
  kinetic_in(a, c) {
    a.rect(2, 2, 12, 12, 'soot:0', 2);
    a.map(3, 3, ['...hhhh...', '.hh.mm.hh.', '.hmmmmmml.', '..mmmmmm..', 'hmmdssdmmm', 'hmmdssdmml', '..mmmmmm..', '.hmmmmmml.', '.ll.mm.ll.', '...llll...'], { h: ['steel:4', c], m: ['steel:3', c], l: ['steel:2', c], d: ['steel:1', c], s: ['soot:0', 4] }).rect(7, 6, 2, 1, 'steel:1').rect(7, 9, 2, 1, 'steel:1');
  },
  kinetic_side(a) { a.rect(3, 5, 10, 6, 'soot:0', 3); for (let x = 4; x < 13; x += 3) a.bevel(x, 6, 2, 4, 'steel', 1, [4, 3, 2]).px(x, 9, 'steel:2'); },
  grate(a, c, bar = 'iron') {
    a.map(3, 3, ['.hhhhhhhh.', 'hhoooooohm', 'hoooooooom', 'heEeeEeeem', 'hEEFEEFEEm', 'hEFFFEFFEm', 'hFFFFFFFFm', 'mmmmmmmmmm', 'mooooooool', 'mmllllllll'], { h: [`${bar}:4`, c], m: [`${bar}:3`, c], l: [`${bar}:1`, c], o: ['soot:0', 3], e: ['ember:0', 3], E: ['ember:1', 3], F: ['ember:3', 3] });
    for (const x of [5, 10]) a.rect(x, 5, 1, 5, `${bar}:2`, 1); a.rect(4, 6, 8, 1, `${bar}:3`, 1);
  },
};
// what the machine does, one 6x6 black and orange pictogram on a white enamel badge: only controllers carry white
export const PICTO = {
  smelter: ['..o...', '..oo..', '.ooon.', 'onoono', 'onnnno', '.nnnn.'], // flame
  assembler: ['nnnnn.', 'nnnnnn', 'nnnnn.', '..oo..', '..oo..', '..oo..'], // hammer
  tank: ['..b...', '..bb..', '.bbbb.', 'bbbbbb', 'bbbbbb', '.bbbb.'], kiln: ['.nnnn.', 'nn..nn', 'n....n', 'n.oo.n', 'noooon', 'noooon'],
};
const INK = { n: 'soot:0', o: 'orange:2', b: 'blue:2' };
export function badge(a, x, y, machine, d) {
  a.map(x, y, ['.wwwwww.', ...Array(6).fill('wwwwwwww'), '.vvvvvv.'], { w: ['white:4', d], v: ['white:2', d] });
  a.map(x + 1, y + 1, PICTO[machine], INK);
}
export function lever(a, x, y, w, d) { a.rect(x, y, w, 3, 'soot:0', 2); a.bevel(x, y, 1, 3, 'steel', d, [3, 3, 1]).bevel(x + w - 1, y, 1, 3, 'steel', d, [3, 3, 1]); a.rect(x + 1, y, w - 2, 1, 'orange:4', d).rect(x + 1, y + 1, w - 2, 1, 'orange:2', d); }
export { INK };
