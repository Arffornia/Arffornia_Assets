#!/usr/bin/env node
// Storyboard of the Smelter process, drawn before the model (agent-kit#21: process readability is a gate).
// A flat-shaded sketch of the planned parts, projected in the same four three-quarter views the model is judged in.
// Each panel shows one step and the dedicated part it uses; the last panel puts idle and working side by side.
//   CHROME_PATH=... node tools/pix/machines/smelter_beehive_s1.storyboard.mjs [outDir]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const OUT = process.argv[2] || 'docs/storyboards/smelter';
const C = {
  stone: '#7b7d80', brick: '#9e4229', dome: '#b0502f', iron: '#3d3833', wood: '#7a5230', ore: '#6e4a36', copper: '#c2703a',
  cable: '#2a2626', glass: '#2b2f33', hot: '#ffb347', molten: '#ff8a1e', ingotCold: '#9aa0a6', slag: '#3b4038', gen: '#556070', verd: '#4fa08b', ins: '#e8e2d0', lamp: '#bfe6ff', hole: '#121212',
};

// ------------------------------------------------------------------ geometry (px, 16 per block, y up)
const parts = [];
const box = (name, a, b, col, o = {}) => parts.push({ name, kind: 'box', a, b, col, ...o });
const prism = (name, c, r, y0, y1, col, o = {}) => parts.push({ name, kind: 'prism', c, r, y0, y1, n: 12, col, ...o });

function machine(state, o = {}) {
  parts.length = 0;
  const hot = state === 'working';
  box('plinth', [-24, 0, -24], [24, 3, 24], C.stone);
  // buttresses on the four diagonals, iron tie rods between them
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    box('buttress', [sx > 0 ? 10 : -15, 3, sz > 0 ? 10 : -15], [sx > 0 ? 15 : -10, 15, sz > 0 ? 15 : -10], C.stone);
    box('buttress_cap', [sx > 0 ? 10 : -14, 15, sz > 0 ? 10 : -14], [sx > 0 ? 14 : -10, 18, sz > 0 ? 14 : -10], C.stone);
  }
  prism('base', [0, 0], 16, 3, 20, C.brick);
  [[14.5, 20, 24], [12.5, 24, 28], [10, 28, 32], [7, 32, 35], [5, 35, 37]].forEach(([r, y0, y1]) => prism('dome', [0, 0], r, y0, y1, C.dome));
  for (const y of [9, 16, 23, 27]) prism('hoop', [0, 0], (y < 20 ? 16 : y < 24 ? 14.5 : 12.5) + 0.6, y, y + 1.2, C.iron);
  prism('mouth', [0, 0], 3.2, 37, 37.4, hot ? C.molten : C.slag, { glow: hot });
  // chimney on the north-east shoulder
  box('chimney', [5, 26, -14], [11, 46, -8], C.brick); box('chimney_cap', [4.5, 45, -14.5], [11.5, 47, -7.5], C.iron);

  // WEST: ore input. Hopper with ore heaped in it; the port collar on its outer face
  box('hopper_leg', [-23, 3, -5], [-21, 18, -3], C.wood); box('hopper_leg', [-23, 3, 3], [-21, 18, 5], C.wood);
  box('hopper', [-23.5, 18, -6.5], [-16, 34, 6.5], C.wood);
  box('ore', [-22.5, 34, -5.5], [-17, 35.5, 5.5], C.ore, { ore: true });
  box('port_in', [-24, 19, -6], [-23.5, 31, 6], C.iron, { label: 'port_in' });
  box('port_in_mouth', [-24.05, 21, -4], [-23.9, 29, 4], C.hole);
  box('funnel_lip', [-24, 19, -6], [-21, 20.5, 6], C.iron);
  box('funnel_side', [-24, 20.5, -6], [-21, 31, -5], C.iron); box('funnel_side', [-24, 20.5, 5], [-21, 31, 6], C.iron);
  box('charge_chute', [-16, 30, -3], [-11, 31, 3], C.iron);

  // crane: post at the north-west corner, jib swings between the hopper and the dome mouth
  box('crane_post', [-12, 3, -20], [-8, 47, -16], C.wood);
  box('crane_brace', [-12, 3, -22], [-8, 10, -20], C.wood);
  const jib = o.jibAngle ?? 0; // 0: over the hopper, 1: over the mouth
  const post = [-10, -18], R = 20.6;
  const angA = Math.atan2(0 - post[1], -20 - post[0]), angB = Math.atan2(0 - post[1], 0 - post[0]);
  const ang = angA + (angB - angA) * jib, end = [post[0] + R * Math.cos(ang), post[1] + R * Math.sin(ang)];
  parts.push({ name: 'jib', kind: 'beam', p0: [post[0], 44, post[1]], p1: [end[0], 44, end[1]], w: 3, h: 3, col: C.wood });
  const by = o.bucketY ?? 38;
  box('hook', [end[0] - 0.75, by + 6, end[1] - 0.75], [end[0] + 0.75, 44, end[1] + 0.75], C.iron);
  box('bucket', [end[0] - 3, by, end[1] - 3], [end[0] + 3, by + 6, end[1] + 3], C.iron, { label: 'bucket' });
  if (o.bucketOre) box('bucket_ore', [end[0] - 2.5, by + 6, end[1] - 2.5], [end[0] + 2.5, by + 6.6, end[1] + 2.5], C.ore, { ore: true });
  if (o.pour) box('ore_fall', [end[0] - 1.5, 37.4, end[1] - 1.5], [end[0] + 1.5, by, end[1] + 1.5], C.ore, { ore: true });

  // NORTH: power socket on the back, cable from a separate generator block, copper bus down into the heater
  box('port_energy', [-7, 17, -24], [7, 31, -23.4], C.iron, { label: 'port_energy' });
  box('socket_plate', [-5, 19, -24.5], [5, 26, -24.05], C.verd);
  box('cable_gland', [-2, 20.5, -25.3], [2, 24.5, -24.5], C.cable);
  box('terminal_box', [-6, 18, -23.4], [6, 30, -16], C.iron);
  for (const x of [-4, 2]) { box('insulator', [x, 30, -21.5], [x + 2, 31.2, -19.5], C.ins); box('insulator', [x + 0.3, 31.2, -21.2], [x + 1.7, 32.4, -19.8], C.ins); box('insulator', [x, 32.4, -21.5], [x + 2, 33.6, -19.5], C.ins); box('terminal_stud', [x + 0.5, 33.6, -21], [x + 1.5, 35, -20], C.verd); }
  box('bus', [-1.5, 6, -19], [1.5, 18, -16], C.verd);
  for (const y of [8, 12, 16]) box('insulator', [-2, y, -19.5], [2, y + 1, -15.6], C.ins);
  box('socket_lamp', [-1.5, 27, -24.5], [1.5, 29.5, -24.05], hot ? C.lamp : '#2a3036', { glow: hot });
  if (o.generator) {
    box('generator', [-46, 0, -52], [-30, 16, -36], C.gen);
    box('generator_rotor', [-43, 16, -49], [-33, 19, -39], C.iron);
    parts.push({ name: 'cable', kind: 'beam', p0: [-30, 14, -38], p1: [-12, 14, -30], w: 3, h: 3, col: C.cable });
    parts.push({ name: 'cable', kind: 'beam', p0: [-12, 14, -30], p1: [0, 22, -24.5], w: 3, h: 3, col: C.cable });
  }

  // SOUTH (controller side): heat window onto the coils, a dial, the nameplate
  box('window_frame', [-5, 6, 15.5], [5, 15, 16.6], C.iron);
  box('window', [-3.5, 7.5, 16.6], [3.5, 13.5, 16.9], hot ? C.hot : C.glass, { glow: hot, label: 'window' });
  box('dial', [-2.5, 16.5, 14.8], [2.5, 21.5, 15.6], C.iron);
  box('needle', hot ? [0, 19, 15.6] : [-2, 18.6, 15.6], hot ? [2, 19.6, 15.9] : [0, 19.2, 15.9], hot ? C.molten : C.ingotCold);

  // EAST: tap spout over the ingot mould; the ingot slides into the output port. Slag spout to a pot, north-east
  box('tap_frame', [11.5, 24.5, -3], [13.5, 31, 3], C.iron);
  box('tap_spout', [12.5, 26, -1.5], [19.5, 27.5, 1.5], C.iron);
  if (hot && o.tapping) box('metal_stream', [18.5, 24.4, -0.8], [19.5, 26, 0.8], C.molten, { glow: true });
  box('bench', [16.5, 3, -9], [23, 22, 9], C.stone);
  box('mould', [17, 22, -7.5], [21.5, 24, 7.5], C.iron, { label: 'mould' });
  for (const z of [-4.5, 0, 4.5]) {
    const k = z < 0 ? 0 : z === 0 ? 1 : 2, done = o.ingots ?? (hot ? 2 : 0);
    box('mould_cavity', [17.8, 24, z - 1.8], [20.7, 24.05, z + 1.8], C.hole);
    if (k < done) box('ingot', [18.1, 24.05, z - 1.5], [20.4, 24.9, z + 1.5], k === done - 1 && hot ? C.molten : C.ingotCold, { glow: k === done - 1 && hot });
  }
  // output rack: an iron tray at the port with finished ingots waiting, open to the east port
  box('rack', [21.5, 21, -6], [24, 22, 6], C.iron);
  box('rack_post', [21.5, 22, -6], [24, 28, -5], C.iron); box('rack_post', [21.5, 22, 5], [24, 28, 6], C.iron);
  box('rack_ingot', [21.8, 22, -3.5], [23.8, 23, -0.5], C.ingotCold); box('rack_ingot', [21.8, 22, 0.5], [23.8, 23, 3.5], C.ingotCold);
  box('rack_ingot', [21.8, 23, -1.5], [23.8, 24, 1.5], C.ingotCold);
  box('port_out', [23.6, 27, -6], [24, 28, 6], C.iron, { label: 'port_out' });
  box('slag_spout', [11, 19, -13.5], [19.5, 20.5, -11], C.iron);
  box('slag_pot', [16.5, 3, -17.5], [23, 10, -10.5], C.iron);
  box('slag_in_pot', [17.1, 10, -16.9], [22.4, 10.3, -11.1], C.slag);
  if (hot && o.tapping) box('slag_drip', [18.4, 10.3, -12.8], [19.4, 19, -11.8], '#2e332c');
  if (hot) for (const [i, y] of [[0, 50], [1, 56], [2, 63]].map(([i, y]) => [i, y])) box('smoke', [6 + i, y, -12 - i], [10 + i * 2, y + 4 + i, -8 + i], '#5a5a5a', { smoke: true });
  return parts.slice();
}

// ------------------------------------------------------------------ projection
function cam(yaw, pitch) {
  const Y = (yaw * Math.PI) / 180, P = (pitch * Math.PI) / 180;
  const c = [Math.sin(Y), 0, Math.cos(Y)], r = [Math.cos(Y), 0, -Math.sin(Y)];
  const V = [c[0] * Math.cos(P), Math.sin(P), c[2] * Math.cos(P)];
  return {
    V,
    p: ([x, y, z]) => [x * r[0] + z * r[2], -(y * Math.cos(P) - (x * c[0] + z * c[2]) * Math.sin(P))],
    depth: ([x, y, z]) => x * V[0] + y * V[1] + z * V[2],
  };
}
function faces(pt) {
  const out = [];
  const quad = (pts, n) => out.push({ pts, n });
  if (pt.kind === 'box') {
    const [x0, y0, z0] = pt.a, [x1, y1, z1] = pt.b;
    quad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]);
    quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]);
    quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]);
    quad([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]);
    quad([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]);
    quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]);
  } else if (pt.kind === 'prism') {
    const ring = (y) => Array.from({ length: pt.n }, (_, i) => { const a = ((i + 0.5) * 2 * Math.PI) / pt.n; return [pt.c[0] + pt.r * Math.sin(a), y, pt.c[1] + pt.r * Math.cos(a)]; });
    const lo = ring(pt.y0), hi = ring(pt.y1);
    quad(hi, [0, 1, 0]);
    for (let i = 0; i < pt.n; i++) { const j = (i + 1) % pt.n, a = ((i + 1) * 2 * Math.PI) / pt.n; quad([lo[i], lo[j], hi[j], hi[i]], [Math.sin(a), 0, Math.cos(a)]); }
  } else if (pt.kind === 'beam') {
    const [ax, ay, az] = pt.p0, [bx, , bz] = pt.p1, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz * pt.w / 2, nz = ux * pt.w / 2;
    const P = (s, side, y) => [ax + ux * s + nx * side, y, az + uz * s + nz * side];
    const y0 = ay - pt.h / 2, y1 = ay + pt.h / 2;
    quad([P(0, -1, y1), P(L, -1, y1), P(L, 1, y1), P(0, 1, y1)], [0, 1, 0]);
    quad([P(0, 1, y0), P(L, 1, y0), P(L, 1, y1), P(0, 1, y1)], [-uz, 0, ux]);
    quad([P(0, -1, y0), P(L, -1, y0), P(L, -1, y1), P(0, -1, y1)], [uz, 0, -ux]);
    quad([P(L, -1, y0), P(L, 1, y0), P(L, 1, y1), P(L, -1, y1)], [ux, 0, uz]);
    quad([P(0, -1, y0), P(0, 1, y0), P(0, 1, y1), P(0, -1, y1)], [-ux, 0, -uz]);
  }
  return out;
}
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

function drawScene(ps, { yaw, pitch = 28, scale = 7, cx, cy, focus = null, idle = false, only = null, center = null }) {
  const k = cam(yaw, pitch);
  if (center) { const [px, py] = k.p(center); cx -= px * scale; cy -= py * scale; }
  const L = [0.45, 0.8, 0.35];
  const all = [];
  for (const pt of ps.filter((q) => !only || only.test(q.name))) for (const f of faces(pt)) {
    const vis = f.n[0] * k.V[0] + f.n[1] * k.V[1] + f.n[2] * k.V[2];
    if (vis <= 0.001) continue;
    const d = f.pts.reduce((s, q) => s + k.depth(q), 0) / f.pts.length;
    all.push({ pt, f, d });
  }
  all.sort((a, b) => a.d - b.d);
  let svg = '';
  for (const { pt, f } of all) {
    const lit = 0.55 + 0.55 * Math.max(0, f.n[0] * L[0] + f.n[1] * L[1] + f.n[2] * L[2]);
    let col = pt.glow ? shade(pt.col, f.n[1] > 0.5 ? 1.15 : 1.0) : shade(pt.col, lit * (idle ? 0.85 : 1));
    const faded = focus && !focus.test(pt.name);
    const pts = f.pts.map((q) => k.p(q)).map(([x, y]) => `${(cx + x * scale).toFixed(1)},${(cy + y * scale).toFixed(1)}`).join(' ');
    svg += `<polygon points="${pts}" fill="${col}" stroke="${shade(pt.col, 0.45)}" stroke-width="0.6" ${faded ? 'opacity="0.38"' : ''} ${pt.glow ? 'filter="url(#glow)"' : ''} ${pt.smoke ? 'opacity="0.75"' : ''}/>`;
    if (pt.ore && f.n[1] > 0.5 && !faded) {
      // ore chunks on the top face: a few light and rust specks so it reads as raw ore, not a lid
      const [a, , c] = f.pts.map((q) => k.p(q));
      for (let i = 0; i < 9; i++) { const u = ((i * 37) % 10) / 10 + 0.05, v = ((i * 61) % 10) / 10 + 0.05; const x = a[0] + (c[0] - a[0]) * u, y = a[1] + (c[1] - a[1]) * v; svg += `<rect x="${(cx + x * scale - 3).toFixed(1)}" y="${(cy + y * scale - 3).toFixed(1)}" width="6" height="5" fill="${i % 3 ? '#e0a070' : '#a9a6a0'}"/>`; }
    }
  }
  return { svg, at: (q) => { const [x, y] = k.p(q); return [cx + x * scale, cy + y * scale]; } };
}

// ------------------------------------------------------------------ panels
const W = 960, H = 760;
const defs = `<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#ffd166"/></marker>
<marker id="ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#7fd3ff"/></marker></defs>`;
const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${o.size || 20}" font-weight="${o.weight || 600}" fill="${o.fill || '#f2ede4'}" text-anchor="${o.anchor || 'start'}">${s}</text>`;
const callout = (from, to, label, side = 'right') => {
  const [x, y] = to, [fx, fy] = from;
  return `<line x1="${fx}" y1="${fy}" x2="${x}" y2="${y}" stroke="#ffd166" stroke-width="2"/><circle cx="${fx}" cy="${fy}" r="4" fill="#ffd166"/>` +
    `<rect x="${side === 'right' ? x : x - label.length * 11 - 16}" y="${y - 17}" width="${label.length * 11 + 16}" height="30" rx="3" fill="#1b1f24" stroke="#ffd166" stroke-width="1.5"/>` +
    text(side === 'right' ? x + 8 : x - 8, y + 5, label, { size: 18, anchor: side === 'right' ? 'start' : 'end' });
};
const flow = (pts, col = 'ah') => `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${col === 'ah' ? '#ffd166' : '#7fd3ff'}" stroke-width="4" stroke-dasharray="10 6" marker-end="url(#${col})"/>`;
const frame = (n, title, sub, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}
<rect width="${W}" height="${H}" fill="#23282e"/><rect y="${H - 150}" width="${W}" height="150" fill="#2c3238"/>
<circle cx="44" cy="44" r="24" fill="#ffd166"/>${text(44, 52, n, { anchor: 'middle', fill: '#1b1f24', size: 24, weight: 800 })}
${text(82, 52, title, { size: 30, weight: 800 })}${body}${sub.map((s, i) => text(30, H - 110 + i * 32, s, { size: 17, weight: 500, fill: '#d9d3c7' })).join('')}</svg>`;

function panels() {
  const out = {};
  // 1. ore in: seen from the south-west; bucket fills at the hopper, swings and drops ore into the dome mouth
  {
    const s = drawScene(machine('working', { jibAngle: 1, bucketY: 39, bucketOre: false, pour: true }), { yaw: 315, cx: 470, cy: 470, focus: /hopper|ore|port_in|bucket|hook|jib|crane|mouth/, scale: 7 });
    const ghost = drawScene(machine('working', { jibAngle: 0, bucketY: 35, bucketOre: true }), { yaw: 315, cx: 470, cy: 470, only: /bucket|hook|jib/, scale: 7 });
    const g = '<g opacity="0.6">' + ghost.svg + '</g>';
    out['1_ore_in'] = frame(1, 'Ore in: hopper, crane and bucket', ['Pipes or hoppers feed raw ore into the west port, it heaps in the open hopper (ore visible on top).', 'The crane bucket dips into the hopper, swings over the dome and drops the ore into the mouth.', 'Every cycle the bucket makes this trip: the player sees where ore goes.'],
      s.svg + g + flow([s.at([-20, 40, 0]), s.at([-13, 49, -2]), s.at([-3, 47, 0]), s.at([0, 41, 0])]) +
      callout(s.at([-24, 24, 0]), [90, 560], 'ore port (west)', 'right') + callout(s.at([-19.5, 35.5, 0]), [80, 150], 'ore hopper, ore heaped', 'right') +
      callout(s.at([0, 42, 0]), [640, 130], 'crane bucket pours here', 'right') + callout(s.at([-10, 30, -18]), [700, 300], 'crane post (swings)', 'right') + text(640, 430, 'faded = bucket over the hopper', { size: 16, weight: 500, fill: '#b8b2a6' }));
  }
  // 2. power: from the north-west; a separate generator block feeds a cable into the copper socket on the back
  {
    const s = drawScene(machine('working', { generator: true, jibAngle: 0.5 }), { yaw: 205, cx: 520, cy: 440, scale: 6, focus: /port_energy|terminal|bus|generator|cable|socket|window/ });
    out['2_power'] = frame(2, 'Power: socket on the back', ['Power comes from a separate generator block, by cable, Create-style: the kiln never makes its own.', 'The socket on the back (energy port): dark iron frame, verdigris plate, cable gland, white insulators, blue lamp.', 'A copper bus bar runs down into the base, to the heating coils under the crucible.'],
      s.svg + flow([s.at([-30, 18, -38]), s.at([-12, 18, -30]), s.at([-1, 24, -25])], 'ab') + flow([s.at([0, 18, -17.5]), s.at([0, 8, -17.5])], 'ab') +
      callout(s.at([-38, 8, -44]), [80, 620], 'generator block (separate)', 'right') + callout(s.at([0, 22, -24]), [80, 170], 'power socket: insulators, cable gland', 'right') +
      callout(s.at([2.5, 34, -20.5]), [620, 140], 'ceramic insulators + studs', 'right') + callout(s.at([0, 10, -17]), [660, 560], 'copper bus into heater', 'right'));
  }
  // 3. working: front (controller side) from the south-east; the window, the mouth and the chimney say it runs
  {
    const s = drawScene(machine('working', { jibAngle: 0.15, tapping: true }), { yaw: 38, cx: 470, cy: 470, scale: 6.6 });
    out['3_working'] = frame(3, 'Working: the kiln is hot', ['Window onto the coils glows amber, the dial needle swings to the hot zone, the mouth glows.', 'Smoke leaves the chimney, the crane keeps cycling, the tap pours.', 'Hoops, tie rods and buttresses hold the brick: it reads as a heavy furnace, not a pot.'],
      s.svg + callout(s.at([0, 10.5, 16.9]), [80, 600], 'heat window (glows)', 'right') + callout(s.at([0, 19, 15.6]), [80, 160], 'temperature dial', 'right') +
      callout(s.at([0, 37.4, 0]), [620, 120], 'glowing mouth', 'right') + callout(s.at([8, 52, -10]), [720, 210], 'smoke', 'right') +
      callout(s.at([12.5, 9, 12.5]), [680, 600], 'buttress + hoops', 'right'));
  }
  // 4. output: from the north-east; tap spout -> ingot mould -> output port; slag spout -> slag pot
  {
    const s = drawScene(machine('working', { jibAngle: 0.6, tapping: true, ingots: 2 }), { yaw: 40, pitch: 36, cx: 470, cy: 340, scale: 12, center: [16, 20, -2], focus: /tap|metal|mould|ingot|bench|port_out|slag/ });
    out['4_output'] = frame(4, 'Output: tap, mould, slag', ['The tap spout pours a thin stream of metal into the next cavity of the iron ingot mould.', 'A filled ingot glows, cools to grey, and slides onto the iron rack at the east port.', 'Slag runs from a spout on the back into a pot: black-green, cold, never warm like the ingots.'],
      s.svg + flow([s.at([16, 28.5, 0]), s.at([19, 28.5, 0]), s.at([19, 25.5, 0])]) + flow([s.at([20, 25.5, 4]), s.at([23.6, 25.5, 4]), s.at([23.6, 25.5, 1])]) +
      callout(s.at([16, 27.5, 0]), [60, 120], 'tap spout pours', 'right') + callout(s.at([19.5, 24, 6]), [80, 590], 'ingot mould (3 cavities)', 'right') +
      callout(s.at([23, 24, 0]), [640, 600], 'output rack + port (east)', 'right') + callout(s.at([19.5, 10, -14]), [660, 150], 'slag spout + pot (behind)', 'right'));
  }
  // 5. idle vs working, same view
  {
    const a = drawScene(machine('idle', { jibAngle: -0.45, bucketY: 38 }), { yaw: 38, cx: 240, cy: 420, scale: 4.8, idle: true });
    const b = drawScene(machine('working', { jibAngle: 0.55, tapping: true }), { yaw: 38, cx: 720, cy: 420, scale: 4.8 });
    out['5_idle_vs_working'] = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}<rect width="${W}" height="${H}" fill="#23282e"/>
<rect x="0" y="0" width="${W / 2}" height="${H}" fill="#1c2024"/>${text(240, 60, 'IDLE', { size: 34, weight: 800, anchor: 'middle', fill: '#9aa0a6' })}${text(720, 60, 'WORKING', { size: 34, weight: 800, anchor: 'middle', fill: '#ffb347' })}
${a.svg}${b.svg}<rect y="${H - 150}" width="${W}" height="150" fill="#2c3238"/>
${['Idle: window dark glass, mouth dark, dial at cold, socket lamp off, no smoke, crane parked beside the hopper.', 'Working: window, mouth and socket lamp glow, needle hot, smoke, crane cycling, tap pouring.', 'Nothing glows while idle: the only warm colour then is brick and copper.'].map((s, i) => text(30, H - 110 + i * 32, s, { size: 17, weight: 500, fill: '#d9d3c7' })).join('')}</svg>`;
  }
  {
    const a = drawScene(machine('idle', { jibAngle: -0.45, generator: true }), { yaw: 160, pitch: 24, cx: 240, cy: 330, scale: 6.5, idle: true, center: [-2, 22, -20] });
    const b = drawScene(machine('working', { jibAngle: 0.55, generator: true }), { yaw: 160, pitch: 24, cx: 720, cy: 330, scale: 6.5, center: [-2, 22, -20] });
    out['6_back_idle_vs_working'] = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}<rect width="${W}" height="${H}" fill="#23282e"/>
<rect x="0" y="0" width="${W / 2}" height="${H}" fill="#1c2024"/><svg x="0" y="0" width="${W / 2}" height="${H}">${a.svg}</svg><svg x="${W / 2}" y="0" width="${W / 2}" height="${H}" viewBox="${W / 2} 0 ${W / 2} ${H}">${b.svg}</svg>
${text(240, 60, 'BACK, IDLE', { size: 30, weight: 800, anchor: 'middle', fill: '#9aa0a6' })}${text(720, 60, 'BACK, WORKING', { size: 30, weight: 800, anchor: 'middle', fill: '#bfe6ff' })}
<rect y="${H - 150}" width="${W}" height="150" fill="#2c3238"/>
${['The back face carries only the power socket: cable from the generator, insulators, a lamp.', 'Idle: lamp dark, no smoke. Working: blue-white lamp lit, smoke from the chimney above.'].map((s, i) => text(30, H - 110 + i * 32, s, { size: 17, weight: 500, fill: '#d9d3c7' })).join('')}</svg>`;
  }
  return out;
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
fs.mkdirSync(OUT, { recursive: true });
for (const [name, svg] of Object.entries(panels())) {
  const pg = await browser.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await pg.screenshot({ path: path.join(OUT, `${name}.png`) });
  await pg.close();
}
await browser.close();
console.log(`storyboard written to ${OUT}`);
