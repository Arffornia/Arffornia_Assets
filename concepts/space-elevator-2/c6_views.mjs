#!/usr/bin/env node
// Close pictures of each module: three sides by day, the same work by night, at rest and at work.
// node c6_views.mjs <page.html> <outdir> [module,module] ; every picture is 960 x 720
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { timing } from './c5_motion.mjs';

const G = timing(1, 2), G3 = timing(1, 3), rest = { grade: null, fill: 1, load: 1, level: 2, sky: 0, flights: 6, stages: 2 }, at = (t, o = {}) => ({ ...rest, grade: 1, t, ...o }), night = { sky: 2 };
export const VIEWS = {
  legs: [['a', rest, [40, [17, 4, 17], [6, 8, 4]]], ['b', rest, [38, [17.5, 9, -7], [7, 8, -5]]], ['c', rest, [48, [2.5, 1.8, 13], [1, 13, 0]]], ['nuit', { ...rest, ...night }, [40, [-15, 4, 17], [-5, 8, 4]]], ['travail', at(G.F - 0.4, night), [45, [16, 3, 14], [5, 11, 2]]]],
  deck: [['a', rest, [40, [11, 25, 12], [4, 19.4, 1]]], ['b', rest, [40, [16, 21, 3], [3, 19, 0]]], ['c', rest, [42, [4, 14, 14], [3, 18.6, 2]]], ['nuit', { ...rest, ...night }, [42, [-10, 24, 12], [-3, 19.4, 1]]], ['travail', at(G.F - 0.9), [42, [10, 24, 13], [3, 19.6, 1]]], ['trappe', at(G.F + 4), [46, [5, 27, 8], [1, 18, 0]]]],
  tower: [['a', rest, [38, [13, 47, -6], [1, 42, -9]]], ['b', rest, [38, [-13, 46, -14], [0, 43, -9]]], ['c', rest, [40, [5, 6.5, -18], [0, 5, -9]]], ['nuit', { ...rest, ...night }, [38, [10, 45, -16], [0, 43, -9]]], ['travail', { ...rest, load: 0.5 }, [40, [-7, 40, -17], [0, 36, -9]]]],
  crane: [['a', rest, [40, [11, 74, 0], [0, 69, -7]]], ['b', rest, [40, [-10, 71, -18], [0, 68, -9]]], ['c', { ...rest, load: 0.42 }, [38, [7, 67, 13], [0, 68, 2]]], ['nuit', { ...rest, ...night }, [42, [-11, 74, 1], [0, 69, -6]]], ['crochet', { ...rest, load: 0.1 }, 'hook']],
  arms: [['a', rest, [42, [-9, 47, -1], [0, 40, -5]]], ['b', at(G.C - 0.4), [40, [6, 61, 8], [7, 55.4, -5]]], ['c', at(G.C + 6), [38, [9, 63, 2], [6, 55.6, -5]]], ['nuit', at(G.C + 6, night), [42, [-17, 60, 8], [-7, 55, -4]]], ['berceau', at(G.S - 1.6), [42, [8, 68, 9], [0, 62, -4]]]],
  boosters: [['a', rest, [40, [15, 27, 11], [6, 26, 0]]], ['b', rest, [38, [16, 39, 8], [5.5, 38, 0]]], ['c', rest, [40, [15, 33, -11], [5.5, 33, 0]]], ['nuit', { ...rest, ...night }, [40, [-14, 36, 11], [-5.5, 35, 0]]], ['retour', at(G.C - 4, { flights: 12 }), 'booster']],
  ship: [['a', { ...rest, load: 0 }, [40, [8, 41, 14], [0, 39, 0]]], ['b', rest, [40, [9, 51, 11], [0, 47, 0]]], ['c', rest, [42, [11, 44, -9], [0, 43, 0]]], ['nuit', { ...rest, load: 0, ...night }, [42, [-7, 44, 14], [0, 41, 0]]], ['bas', rest, [40, [2, 30, 14], [0, 27, 0]]], ['retour', at(G.S - 14), 'ship']],
  engines: [['a', rest, [46, [6.6, 19, 1], [0, 20.8, 0]]], ['b', at(G.F + 4.2), 'bells'], ['c', at(G.F + 4.2), 'bellsUp'], ['nuit', at(G.F - 0.05, night), [46, [6.6, 19.2, -1], [0, 20.8, 0]]], ['propulseur', at(G.Ts + 6), 'bbell']],
  umbilicals: [['a', rest, [38, [6, 29, 1], [1.6, 27, -5]]], ['b', rest, [40, [-6, 30, -3], [-1.6, 27, -5]]], ['c', rest, [40, [7, 24.5, -2], [1.5, 27, -5]]], ['nuit', { ...rest, ...night }, [38, [6, 29, 0], [1.6, 27, -5]]], ['retrait', at(G.I + 0.4), [40, [9, 30, -7], [2.5, 27, -5]]]],
  whole: [0, 1, 2, 3].map((l) => [`niveau${l}`, { ...rest, level: l, fill: 0.5, load: 0, flights: [2, 5, 8, 20][l], stages: l + 1 }, [34, [42, 20, 72], [0, 36 + l * 2, 0]]]),
};
// follow cameras: [bone, fov, eye and target relative to the bone]
const FOLLOW = { hook: ['hook', 38, [3.5, 1.2, 4.5], [0, -0.8, 0]], booster: ['booster_r', 42, [7, 17.5, 7], [0, 14, 0]], ship: ['ship', 46, [11, 24, 13], [0, 19, 0]], bells: ['ship', 40, [4.5, -4.5, 6.5], [0, 0.2, 0]], bellsUp: ['ship', 44, [0.8, -6.5, 1.2], [0, 0, 0]], bbell: ['booster_r', 40, [3.6, -3.2, 4.6], [0, 0.4, 0]] };

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [page, out, only] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); void G3;
  const br = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb'] });
  const pg = await br.newPage({ viewport: { width: 960, height: 720 } }); pg.on('pageerror', (e) => console.log('!', e.message));
  await pg.addInitScript(() => { window.SHOT = true; }); await pg.goto('file://' + path.resolve(page)); await pg.waitForFunction(() => window.FUSEE?.ready, null, { timeout: 40000 });
  await pg.addStyleTag({ content: 'footer,#panel,#cam,#hud{display:none!important}' });
  for (const m of only ? only.split(',') : Object.keys(VIEWS)) for (const [n, S, cam] of VIEWS[m]) {
    const u = await pg.evaluate(([S, cam, F]) => { const f = window.FUSEE; if (typeof cam !== 'string') return f.snap({ S, cam, wear: 1 }); f.snap({ S, cam: [50, [0, 40, 60], [0, 40, 0]], wear: 1 }); const [b, fov, e, t] = F, M = f.model.bones.get(b); M.updateWorldMatrix(true, false); const o = [12, 13, 14].map((i) => M.matrixWorld.elements[i]), add = (v) => v.map((q, i) => q + o[i]); return f.snap({ S, cam: [fov, add(e), add(t)] }); }, [S, cam, typeof cam === 'string' ? FOLLOW[cam] : null]);
    fs.writeFileSync(path.join(out, `${m}-${n}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
  }
  await br.close();
}
