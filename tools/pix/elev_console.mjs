// Shared materials for the Space Elevator console (the controller block in front of the Elevator base): the Elevator's
// own ramps (white ceramic, graphite, orange at joints and feet), no glow (Brian, 2026-12-16). Front is +z (south).
import { addRamp } from './pix.mjs';

addRamp('wht', ['#5f6368', '#9a9fa5', '#c9cdd1', '#e3e6e8', '#f7f8f9'], { clusters: 0.03, chips: 0.06 });
addRamp('gph', ['#0c0d10', '#181a1f', '#252830', '#353943', '#4b505b'], { clusters: 0.015, streaks: 0.02, chips: 0.04 });
addRamp('sig', ['#4f1c0b', '#a63d12', '#e0661c', '#f78c2f', '#ffbd5e'], { clusters: 0.03, chips: 0.1 });

// moves every part by `at` (px), so the console can be placed in front of the Elevator for in-context renders
export function shifted(b, at = [0, 0, 0]) {
  const add = (p) => p.map((v, i) => v + at[i]);
  return {
    box: (n, f, t, m, o = {}) => b.box(n, add(f), add(t), m, o.origin ? { ...o, origin: add(o.origin) } : o),
    prism: (n, c, r, len, axis, m, sides, o) => b.prism(n, add(c), r, len, axis, m, sides, o),
  };
}

export function materials(mat) {
  const G0 = (ramp, design, o = {}) => mat(ramp, design, ramp === 'gph' ? o : { clean: true, ...o });
  const warn = (d, x, y, w, h, wd = 2) => d.stripes(x, y, w, h, ['gph', 1], ['sig', 2], { width: wd });
  // an unlit analogue gauge: graphite bezel, white face, tick marks, a dark needle and an orange red-line sector
  const dial = (d, x, y, s = 6, turn = 0) => {
    const m = (s - 1) / 2;
    d.fill((i, j) => {
      if (i < x || j < y || i >= x + s || j >= y + s) return null;
      const r = Math.hypot(i - x - m, j - y - m);
      if (r > m + 0.75) return null;
      if (r > m - 0.35) return ['wht', 1];
      return ['wht', j - y < m ? 4 : 3];
    });
    // the needle: a dark line from the hub towards the upper right (or upper left), and a red-line tick
    const dir = turn % 2 ? -1 : 1, c = Math.round(m);
    for (let k = 0; k < Math.ceil(m); k++) d.px(x + c + dir * k - (dir < 0 ? 1 : 0), y + c - k, 'gph', k ? 1 : 0);
    d.px(x + (dir > 0 ? 1 : s - 2), y + 1, 'sig', 2);
  };
  // push buttons: a graphite collar round a cap
  const buttons = (d, x, y, caps) => caps.forEach(([ramp, k], i) => { d.rect(x + i * 3, y, 2, 2, 'gph', 0); d.px(x + i * 3, y, ramp, k); d.px(x + i * 3 + 1, y + 1, ramp, Math.max(0, k - 2)); });
  const plates = (d) => {
    for (let y = 0; y < d.h; y++) if (y % 8 === 7) d.hline(0, y, d.w, 'gph', 0); else if (y % 8 === 0 && y) d.hline(0, y, d.w, 'gph', 3);
    for (let x = 7; x < d.w - 1; x += 8) for (let y = 0; y < d.h; y++) if (y % 8 !== 7) d.px(x, y, 'gph', 1);
    for (let y = 1; y < d.h; y += 8) for (let x = 1; x < d.w; x += 8) d.px(x, y, 'gph', 4);
  };
  // the front service panel: a white frame round a louvred vent
  const door = (d) => {
    d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]);
    d.rect(1, 1, d.w - 2, d.h - 2, 'gph', 1);
    for (let y = 1; y < d.h - 1; y += 2) d.hline(1, y, d.w - 2, 'wht', 3);
  };
  // the operator desk top, back at the top of the texture: one big dial, a level gauge, two push buttons and a guarded
  // launch button; laid out off-centre so it reads as an instrument panel, not a face
  const deskTop = (d) => {
    d.fill((x, y) => ['gph', x === 0 || y === 0 ? 4 : x === d.w - 1 || y === d.h - 1 ? 0 : 2]);
    d.rings(1, 1, d.w - 2, d.h - 2, [['gph', 1]]);
    dial(d, 1, 1, 7, 0); d.rect(9, 1, 2, 6, 'wht', 1); d.rect(9, 3, 1, 4, 'sig', 2); d.vline(10, 1, 6, 'gph', 0); d.px(10, 3, 'wht', 4);
    d.hline(2, 8, d.w - 4, 'gph', 3);
    buttons(d, 2, 9, [['wht', 4], ['wht', 4]]);
    d.rect(d.w - 3, 9, 2, 2, 'gph', 0); d.px(d.w - 3, 9, 'sig', 4);
  };
  // the cabinet shell: speckled white ceramic like the base, framed panels painted flush, graphite corner posts
  const shell = mat('wht', {
    side(d) {
      d.fill((x, y) => (x === 0 || x === d.w - 1 ? ['gph', x ? 1 : 3] : y === 0 ? ['wht', 4] : y === d.h - 1 ? ['gph', 1] : null));
      if (d.w >= 6) d.rings(2, 1, d.w - 4, d.h - 3, [['wht', 1], ['wht', 4]]);
      if (d.face === 'north' && d.w >= 8) d.vent(3, 3, d.w - 6, 3, 'gph');
      for (let x = 2; x < d.w - 2; x += 4) d.px(x, d.h - 2, 'gph', 2);
    },
    top(d) { d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 2); },
  });
  return {
    shell,
    dial, warn, door, deskTop, buttons,
    // levelling feet: graphite blocks with a lit edge and a bolt
    foot: G0('gph', { side(d) { d.fill((x, y) => ['gph', y === 0 ? 4 : y === d.h - 1 ? 0 : 2]); }, top(d) { d.bolt(0, 0, 'gph'); } }, { clean: true }),
    // the base frame: graphite with a lit top edge, an orange toe band (the Elevator's foot pads) and bolts
    plinth: G0('gph', {
      side(d) { d.fill((x, y) => ['gph', y === 0 ? 4 : y === d.h - 1 ? 0 : x % 8 === 0 ? 1 : 2]); if (d.h >= 3) { d.hline(1, d.h - 2, d.w - 2, 'sig', 2); for (let x = 3; x < d.w - 2; x += 5) d.px(x, 1, 'gph', 3); } },
      top(d) { d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 2); d.rings(0, 0, d.w, d.h, [['sig', 2], ['gph', 0]]); for (const [x, y] of [[2, 2], [d.w - 4, 2], [2, d.h - 4], [d.w - 4, d.h - 4]]) d.bolt(x, y, 'gph'); },
    }),
    // a stepped base like the Elevator's foot pads: orange top with chamfer bolts, a warning band on the front
    padTop: G0('sig', {
      top(d) { d.fill((x, y) => (x === 0 || y === 0 ? ['sig', 4] : (x + y) % 7 === 0 || x === d.w - 1 || y === d.h - 1 ? ['sig', 1] : null)); for (let x = 3; x < d.w - 2; x += 5) for (let y = 3; y < d.h - 2; y += 10) d.bolt(x, y, 'sig'); },
      side(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); if (d.face === 'south') warn(d, 1, 1, d.w - 2, d.h - 2); else for (let x = 2; x < d.w - 1; x += 4) d.px(x, 1, 'gph', 2); },
    }),
    // white ceramic panels on the cabinet: framed, seams, a vent, bolts
    panel: G0('wht', {
      all(d) {
        d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]);
        if (d.h >= 9) for (let y = 6; y < d.h - 3; y += 6) { d.hline(2, y, d.w - 4, 'wht', 1); d.hline(2, y + 1, d.w - 4, 'wht', 4); }
        if (d.w >= 8 && d.h >= 8 && d.face !== 'up') d.vent(2, d.h - 5, d.w - 4, 3, 'gph');
        for (let y = 2; y < d.h - 1; y += 4) { d.px(1, y, 'wht', 0); d.px(d.w - 2, y, 'wht', 0); }
      },
    }),
    // graphite frame and body: plate seams, rivets
    body: G0('gph', { side(d) { if (d.w >= 6 && d.h >= 6) plates(d); else d.fill((x, y) => (y === 0 ? ['gph', 4] : x === 0 ? ['gph', 3] : null)); }, top(d) { d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 2); d.rings(0, 0, d.w, d.h, [['gph', 4]]); } }),
    post: G0('gph', { all(d) { d.fill((x, y) => ['gph', x === 0 ? 4 : x === d.w - 1 ? 0 : y % 6 === 0 ? 3 : 2]); } }, { clean: true }),
    // steel trims: white with a lit top and a dark joint every 6 px
    trim: G0('wht', { all(d) { d.fill((x, y) => ['wht', y === 0 ? 4 : y === d.h - 1 ? 0 : x % 6 === 0 ? 1 : 2]); } }),
    // orange trim band: lit top, bolts
    band: G0('sig', { all(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 0 : x % 8 === 0 ? 1 : 2]); for (let x = 2; x < d.w - 1; x += 5) if (d.h >= 3) d.px(x, 1, 'gph', 2); } }),
    // the lever: graphite arm with a lit edge and grip ribs; orange grip
    arm: G0('gph', { all(d) { d.fill((x, y) => ['gph', x === 0 ? 4 : x === d.w - 1 ? 0 : y % 4 === 0 ? 1 : 2]); } }, { clean: true }),
    grip: G0('sig', { all(d) { d.fill((x, y) => ['sig', y === 0 || x === 0 ? 4 : y === d.h - 1 ? 1 : (x + y) % 2 ? 2 : 3]); } }),
    // the gated quadrant the lever throws in: graphite with a slot and two stops (SAFE and LAUNCH)
    quadrant: G0('gph', {
      // an arc slot round the lever pivot (bottom middle), a white SAFE stop and an orange LAUNCH stop at its ends
      side(d) {
        d.fill((x, y) => ['gph', y === 0 ? 4 : y === d.h - 1 ? 0 : x === 0 ? 3 : 2]);
        if (d.w < 6 || d.h < 6) return;
        const cx = (d.w - 1) / 2, cy = d.h - 2, R = Math.min(cx, cy) - 0.5;
        d.fill((x, y) => { const r = Math.hypot(x - cx, y - cy); return y < cy - 1 && Math.abs(r - R) < 0.6 ? ['gph', 0] : Math.abs(r - R - 1) < 0.5 && y < cy - 1 ? ['gph', 4] : null; });
        d.px(1, Math.round(cy - 2), 'wht', 4); d.px(d.w - 2, Math.round(cy - 2), 'sig', 3);
        d.bolt(Math.floor(cx), d.h - 3, 'gph');
      },
      top(d) { d.fill((x, y) => ['gph', x === Math.floor(d.w / 2) ? 0 : 3]); },
    }),
    // conduit: armoured graphite pipe, ribbed every 3 px
    conduit: G0('gph', { all(d) { d.fill((x, y) => ['gph', x === 0 ? 3 : x === d.w - 1 ? 0 : (d.side ? y : x) % 3 === 0 ? 1 : 2]); } }, { clean: true }),
    flange: G0('wht', { all(d) { d.fill((x, y) => ['wht', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); if (d.w >= 4) { d.px(1, Math.floor(d.h / 2), 'gph', 1); d.px(d.w - 2, Math.floor(d.h / 2), 'gph', 1); } } }),
  };
}
