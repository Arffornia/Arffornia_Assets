#!/usr/bin/env node
// Close pictures of each module: three sides by day, the same work by night, at rest and at work.
// node c6_views.mjs <page.html> <outdir> [module,module] ; every picture is 960 x 720
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { timing } from './c5_motion.mjs';

const G = timing(1, 2), G3 = timing(1, 3), rest = { grade: null, fill: 1, load: 1, level: 2, sky: 0, flights: 6, stages: 2 }, at = (t, o = {}) => ({ ...rest, grade: 1, t, ...o }), night = { sky: 2 };
export const VIEWS = {
  legs: [['a', rest, [42, [16, 6, 8.5], [5, 9, 3]]], ['b', rest, [38, [17.5, 9, -7], [7, 8, -5]]], ['c', rest, [48, [2.5, 1.8, 13], [1, 13, 0]]], ['nuit', { ...rest, ...night }, [42, [-16, 6, 8.5], [-5, 9, 3]]], ['travail', at(G.F - 0.4, night), [46, [16, 4, 8], [4, 10.5, 2]]]],
  deck: [['a', rest, [40, [11, 25, 12], [4, 19.4, 1]]], ['b', rest, [40, [16, 21, 3], [3, 19, 0]]], ['c', rest, [42, [4, 14, 14], [3, 18.6, 2]]], ['nuit', { ...rest, ...night }, [42, [-10, 24, 12], [-3, 19.4, 1]]], ['travail', at(G.F - 0.9), [42, [10, 24, 13], [3, 19.6, 1]]], ['pince', rest, [36, [9.5, 23.5, 7], [3.2, 21.2, 3.2]]]],
  tower: [['a', rest, [38, [11, 48.5, -20], [0.5, 43, -9]]], ['b', rest, [44, [-1.5, 7, -19], [0, 6, -9]]], ['c', rest, [40, [5, 6.5, -18], [0, 5, -9]]], ['nuit', at(G.F + 0.8, night), [40, [12, 27, -17], [0, 22, -9]]], ['travail', { ...rest, load: 0.5 }, [36, [-6, 36, -17], [0, 33, -9]]]],
  crane: [['a', rest, [40, [11, 74, 0], [0, 69, -7]]], ['b', rest, [40, [-10, 71, -18], [0, 68, -9]]], ['c', { ...rest, load: 0.42 }, [38, [7, 67, 13], [0, 68, 2]]], ['nuit', { ...rest, ...night }, [42, [-11, 74, 1], [0, 69, -6]]], ['crochet', { ...rest, load: 0.1 }, 'hook']],
  arms: [['a', rest, [42, [-9, 47, -1], [0, 40, -5]]], ['b', at(G.C - 0.4), [36, [19, 59, 3], [7, 55, -4]]], ['c', at(G.C + 6), [38, [9, 63, 2], [6, 55.6, -5]]], ['nuit', at(G.C + 6, night), [42, [-17, 60, 8], [-7, 55, -4]]], ['berceau', at(G.S - 1.6), [44, [13, 66, -9], [1, 61, -3]]]],
  boosters: [['a', rest, [40, [15, 27, 11], [6, 26, 0]]], ['b', rest, [38, [16, 39, 8], [5.5, 38, 0]]], ['c', rest, [40, [15, 33, -11], [5.5, 33, 0]]], ['nuit', { ...rest, ...night }, [40, [-14, 36, 11], [-5.5, 35, 0]]], ['retour', at(G.C - 4, { flights: 12 }), 'booster']],
  ship: [['a', { ...rest, load: 0 }, [40, [8, 41, 14], [0, 39, 0]]], ['b', rest, [40, [9, 51, 11], [0, 47, 0]]], ['c', rest, [42, [11, 44, -9], [0, 43, 0]]], ['nuit', { ...rest, load: 0, ...night }, [42, [-7, 44, 14], [0, 41, 0]]], ['bas', rest, [40, [2, 30, 14], [0, 27, 0]]], ['retour', at(G.S - 14), 'ship']],
  engines: [['a', at(G.S + 22), 'bells'], ['b', at(G.F + 4.2), 'bells'], ['c', at(G.S + 5), 'bellsUp'], ['nuit', at(G.S + 4, night), 'bells'], ['propulseur', at(G.Ts + 6), 'bbell']],
  umbilicals: [['a', rest, [38, [6, 29, 1], [1.6, 27, -5]]], ['b', rest, [40, [-6, 30, -3], [-1.6, 27, -5]]], ['c', rest, [40, [7, 24.5, -2], [1.5, 27, -5]]], ['nuit', { ...rest, ...night }, [38, [6, 29, 0], [1.6, 27, -5]]], ['retrait', at(G.I + 0.4), [40, [9, 30, -7], [2.5, 27, -5]]]],
  lamppost: [['a', { ...rest, fill: 0.6 }, [62, [8.6, 1.62, 21.6], [11.5, 3.5, 17]]], ['b', { ...rest, fill: 0.6 }, [44, [13.6, 4.6, 21], [11, 4.2, 17.2]]], ['c', rest, [44, [12.9, 1.62, 19.4], [11, 1.3, 17]]], ['nuit', { ...rest, fill: 0.6, ...night }, [64, [8.4, 1.62, 21.4], [11, 3.4, 17]]]],
  quay: [['a', { ...rest, load: 0 }, [64, [-8.4, 1.62, 20], [-6.9, 1.9, 14.4]]], ['b', { ...rest, load: 0, fill: 0.5 }, [56, [12, 1.62, 19.4], [7.4, 1.6, 15]]], ['c', { ...rest, load: 0 }, [60, [-20, 1.62, 9.6], [-15, 1.7, 6]]], ['nuit', { ...rest, load: 0, ...night }, [64, [-8.4, 1.62, 20], [-6.9, 1.9, 14.4]]]],
  goods: [['a', { ...rest, load: 0 }, [52, [5.2, 1.62, 18.2], [7, 0.8, 15]]], ['b', { ...rest, load: 0 }, [52, [-4.6, 1.62, 18], [-7, 0.8, 15]]], ['c', { ...rest, load: 0 }, [52, [18.6, 1.62, 8.6], [15.4, 0.8, 6]]], ['d', { ...rest, load: 0 }, [52, [-18.6, 1.62, 8.6], [-15.4, 0.8, 6]]]],
  winch: [['a', rest, [66, [-27.6, 1.62, 15.6], [-25.6, 3.5, 8.6]]], ['b', rest, [56, [-29.6, 1.62, 12.8], [-25.6, 2.2, 8.4]]], ['nuit', { ...rest, ...night }, [66, [-27.6, 1.62, 15.6], [-25.6, 3.5, 8.6]]]],
  depot: [['a', rest, [70, [22.6, 1.62, 16.6], [25, 4, 8.4]]], ['b', rest, [58, [28.4, 1.62, 13.6], [25.4, 1.6, 9.8]]], ['c', rest, [52, [22, 7, 17], [25, 4.6, 9]]], ['nuit', { ...rest, ...night }, [70, [22.6, 1.62, 16.6], [25, 4, 8.4]]]],
  power: [['a', { ...rest, level: 3 }, [68, [-36.2, 1.62, 16.4], [-34, 3.4, 8.4]]], ['b', { ...rest, level: 3 }, [56, [-31, 1.62, 13.4], [-34, 2, 9.4]]], ['nuit', { ...rest, level: 3, ...night }, [68, [-36.2, 1.62, 16.4], [-34, 3.4, 8.4]]]],
  reserve: [['a', { ...rest, level: 3 }, [74, [35.6, 1.62, 17], [33, 5.4, 9]]], ['b', { ...rest, level: 3 }, [56, [31.4, 1.62, 14], [33.4, 2.4, 9]]]],
  pipes: [['a', rest, [66, [20.6, 1.62, 7.4], [18.4, 2.3, 1.2]]], ['b', rest, [60, [20.2, 1.62, -4.6], [17, 0.9, -6.4]]], ['c', rest, [60, [11.4, 1.62, -17.6], [5.6, 2.4, -12.6]]], ['d', rest, [44, [18.6, 1.62, -8.2], [16.4, 0.7, -6]]]],
  sol: [['a', rest, [64, [3, 1.62, 22], [-1, 0.2, 15]]], ['b', { ...rest, level: 0 }, [60, [-13.6, 3, 15.6], [-9, 0, 9]]], ['c', rest, [58, [18.6, 3.4, 13.4], [14, 0, 8.6]]]],
  fences: [['a', rest, [60, [17.6, 2.5, -4.2], [13.2, 0.9, -2.2]]], ['b', { ...rest, level: 0 }, [56, [-17.4, 1.62, 1.6], [-13.5, 1, -1]]], ['terrain', { ...rest, level: 2 }, [64, [-31.6, 1.62, 15.6], [-34, 1.4, 9.4]]], ['terrain2', { ...rest, level: 1 }, [64, [27.4, 1.62, 15.6], [25, 1.4, 9.4]]]],
  post: [['a', rest, [60, [1.4, 1.62, 13.4], [0, 2.9, 9.2]]], ['b', rest, [46, [-2, 1.62, 11.6], [0, 1.4, 9.4]]], ['nuit', { ...rest, ...night }, [60, [1.4, 1.62, 13.4], [0, 2.9, 9.2]]]],
  whole: [...[0, 1, 2, 3].map((l) => [`face${l}`, { ...rest, level: l, fill: 0.5, load: 0 }, [56, [0, 13, 74], [0, 25, 0]]]), ...[0, 1, 2, 3].map((l) => [`niveau${l}`, { ...rest, level: l, fill: 0.5, load: 0, flights: [2, 5, 8, 20][l], stages: l + 1 }, [36, [34, 34, 58], [0, 35 + l * 2, 0]]])],
  // the same eye for the four levels, from the arrival path and far enough back to see the whole tower
  growth: [0, 1, 2, 3].map((l) => [`${l}`, { ...rest, level: l, flights: [2, 5, 8, 20][l], stages: l + 1 }, [54, [0, 6, 104], [0, 43, 0]]]),
};
// follow cameras: [bone, fov, eye and target relative to the bone]
const FOLLOW = { hook: ['hook', 38, [3.5, 1.2, 4.5], [0, -0.8, 0]], booster: ['booster_r', 42, [7, 17.5, 7], [0, 14, 0]], ship: ['ship', 48, [15, 17, 2], [0, 5, -17]], bells: ['ship', 40, [4.5, -4.5, 6.5], [0, 0.2, 0]], bellsUp: ['ship', 42, [2.4, -5.5, 3.6], [0, 0, 0]], bbell: ['booster_r', 40, [3.6, -3.2, 4.6], [0, 0.4, 0]] };

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [page, out, only] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); void G3;
  const br = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-angle=vulkan', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb'] });
  const pg = await br.newPage({ viewport: { width: 960, height: 720 } }); pg.on('pageerror', (e) => console.log('!', e.message));
  await pg.addInitScript(() => { window.SHOT = true; }); await pg.goto('file://' + path.resolve(page)); await pg.waitForFunction(() => window.FUSEE?.ready, null, { timeout: 40000 });
  await pg.addStyleTag({ content: 'footer,#panel,#cam,#hud{display:none!important}' });
  for (const m of only ? only.split(',') : Object.keys(VIEWS)) for (const [n, S, cam] of VIEWS[m]) {
    const u = await pg.evaluate(([S, cam, F]) => { const f = window.FUSEE; if (typeof cam !== 'string') return f.snap({ S, cam, wear: 1 }); f.snap({ S, cam: [50, [0, 40, 60], [0, 40, 0]], wear: 1 }); const [b, fov, e, t] = F, M = f.model.bones.get(b); M.updateWorldMatrix(true, false); const o = [12, 13, 14].map((i) => M.matrixWorld.elements[i]), add = (v) => v.map((q, i) => q + o[i]); return f.snap({ S, cam: [fov, add(e), add(t)] }); }, [S, cam, typeof cam === 'string' ? FOLLOW[cam] : null]);
    fs.writeFileSync(path.join(out, `${m}-${n}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
  }
  await br.close();
}
