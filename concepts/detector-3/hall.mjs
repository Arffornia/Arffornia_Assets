// A plain Minecraft room for the picture at eye level: stone floor, pillars, a low wall. node hall.mjs <out.bbmodel>
import fs from 'node:fs';
import { make, made, px, rnd } from './world.mjs';
const brick = px((x, y, c) => { const row = y >> 2, u = (x + (row % 2) * 4) & 7; return y % 4 === 3 || u === 7 ? '#55575b' : ['#7c7e81', '#74767a', '#85878a', '#7f8184'][Math.floor(rnd((x + (row % 2) * 4) >> 3, row, c.seed) * 4)]; });
const slab = px((x, y, c) => { const i = x & 15, j = y & 15, t = rnd(x >> 4, y >> 4, c.seed); if (!i || !j) return '#a4a6a8'; if (i === 15 || j === 15) return '#6e7073'; return rnd(x >> 1, y >> 1, 3) < 0.12 ? '#8b8d90' : t < 0.5 ? '#959799' : '#909295'; });
const dark = px((x, y, c) => ((x & 15) === 0 || (y & 15) === 0 ? '#565a63' : (x & 15) === 15 || (y & 15) === 15 ? '#2b2d34' : rnd(x >> 1, y, c.seed) < 0.2 ? '#3a3d46' : '#40434d')), lamp = px((x, y) => ((x & 15) % 15 === 0 || (y & 15) % 15 === 0 ? '#6d4a22' : (x + y) % 5 ? '#ffd98a' : '#fff2c4'));
make('hall', { footprint: [19, 19], height: 7 }, (b) => {
  b.box('floor', [-112, 0, -152], [112, 3, 152], slab);
  for (const z of [-136, -72, 72, 136]) { b.box(`pillar${z}`, [-104, 3, z - 8], [-88, 99, z + 8], dark); b.box(`lamp${z}`, [-88, 67, z - 8], [-80, 83, z + 8], lamp); }
  b.box('wall', [-103, 3, -128], [-89, 35, 128], brick); b.box('beam', [-105, 99, -152], [-87, 112, 152], dark);
});
fs.writeFileSync(process.argv[2], JSON.stringify(made.hall));
