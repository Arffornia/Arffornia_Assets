// Direction 6 hero scene, deterministic: render(t) for t in [0, 8).
// The scene data (SCENES), the item timing and the projection live here; scene3d.js draws every model of the scene
// in one three.js scene (Minecraft and Create blocks from blocks.mjs, the machine, the Create-style arms and
// conveyors from parts.mjs, items lying on the belts) through an orthographic camera at pitch 31.7 deg that
// matches projector(), with Minecraft's face shading. This file composes those layers with what is not a model:
// contact shadows, light pools and glows, chimney smoke and the edge shading. Periods divide 8 s, so the loop has no cut.
// Items on belts are placed from the arms' drop and pick times, so an ore leaves the chest in a claw, rides
// the belt, and is picked again exactly where it ends.
// Each scene has one framing per website layout ('wide' behind the desktop copy, 'tall' above the mobile copy);
// validate.mjs checks that every machine, arm, target and smoke plume stays inside the crops the site makes.
(function () {
  const PITCH = 31.7 * Math.PI / 180;
  const BELT_SURFACE = 3.8 / 16, ITEM_HANG = 1.2 / 16; // items lie on the belt slats; an arm's target is the item's resting surface + ITEM_HANG
  const TAU = Math.PI * 2, L = 8, V = 0.625, ARM_T = 2, PICK = 0.4, DROP = 1.4; // arm grab/release times, parts.mjs ARM
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const mod = (x, m) => ((x % m) + m) % m;

  // Chimney smoke, Minecraft style: square puffs on the block pixel grid. Each puff leaves the opening as wide as
  // it, near black, then rises with decaying buoyancy, grows, lightens to grey, drifts with the wind and fades.
  const SMOKE = { period: 0.2, life: 3.0, rise: 1.35, grow: 1.0, wind: [0.75, -0.55], spread: 0.4, alpha: 0.95 };
  // Two lightings of the same factory: 'night' (dark theme, lamp-lit) and 'day' (light theme, a daylit room whose
  // surroundings are the light page colour). `bg` is the void around the room and the colour every edge fades to.
  const THEMES = {
    night: { bg: [18, 13, 20], bgTop: '#1a1219', dust: true, lampLight: 1, machineGlow: 1, edge: 0.92, side: 0.9,
      smoke: [[0, [28, 24, 27]], [0.12, [52, 47, 52]], [0.4, [104, 98, 106]], [1, [172, 167, 176]]], ao: 'rgba(8,5,9,.55)' },
    day: { bg: [240, 228, 208], bgTop: '#f0e4d0', dust: false, lampLight: 0, machineGlow: 0.4, edge: 0.96, side: 0.96,
      smoke: [[0, [74, 66, 58]], [0.15, [98, 89, 80]], [0.45, [132, 122, 111]], [1, [170, 159, 146]]], ao: 'rgba(74,42,14,.42)', cast: 'rgba(74,42,14,.26)',
      sun: [255, 236, 205], warm: '#fff1dc' }, // warm: daylight colour of the 3D lights
  };
  const SUN = [0.62, -0.18]; // how far a shadow reaches on the floor, per block of height
  const smokeColor = (q, stops = THEMES.night.smoke) => { // near black at the mouth, grey as it rises
    let i = 1; while (i < stops.length - 1 && q > stops[i][0]) i++;
    const [q0, c0] = stops[i - 1], [q1, c1] = stops[i]; const k = Math.min(1, Math.max(0, (q - q0) / (q1 - q0)));
    return c0.map((c, j) => Math.round(c + (c1[j] - c) * k));
  };
  const smokeAlpha = (q) => SMOKE.alpha * Math.min(1, q / 0.03 + 0.55) * Math.pow(1 - q, 1.35);
  // world position (blocks) and edge size of puff k of emitter em at age (s)
  function puff(em, k, age) {
    const q = age / SMOKE.life, j1 = hash(k * 3 + em.at[0] * 31) - 0.5, j2 = hash(k * 7 + em.at[1] * 13) - 0.5, j3 = hash(k * 11 + 5);
    const lift = SMOKE.rise * (1 - Math.exp(-2.2 * q)) / (1 - Math.exp(-2.2)); // fast at the mouth, slowing as it cools
    const wind = Math.pow(q, 1.4);
    const x = em.at[0] + SMOKE.wind[0] * wind + j1 * SMOKE.spread * q, y = em.at[1] + SMOKE.wind[1] * wind + j2 * SMOKE.spread * q;
    const size = em.w + SMOKE.grow * Math.pow(q, 0.8) * (0.85 + j3 * 0.3);
    return { x, y, z: em.at[2] + size / 2 + lift, size, q };
  }

  // belt helper: cells along a path; kinds chosen from direction, first cell 'in', last 'out'
  function beltCells(path) {
    const cells = [];
    for (let i = 1; i < path.length; i++) {
      const [x0, y0] = path[i - 1], [x1, y1] = path[i]; const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
      const n = Math.round(Math.abs(x1 - x0) + Math.abs(y1 - y0));
      for (let k = 0; k < n; k++) { const cx = Math.floor(x0 + dx * (k + 0.5)), cy = Math.floor(y0 + dy * (k + 0.5)); cells.push({ x: cx, y: cy, axis: dx ? 'x' : 'z', neg: dx < 0 || dy < 0 }); }
    }
    return cells.map((c, i) => { const base = c.axis + (c.neg ? 'n' : ''); const corner = i > 0 && i < cells.length - 1 && cells[i + 1].axis !== c.axis;
      return { ...c, kind: corner ? 'corner' : i === 0 ? `in_${base}` : i === cells.length - 1 ? `out_${base}` : base }; });
  }

  // frames: framing per layout. size = rendered px; u = px per block / frame height; the scene point `at` lands on
  // frame fraction `to`. `blocks` are placed blocks (blocks.mjs names; at = [x, y, z], z > 0 stacks on the block
  // below). Containers (chest, barrel) are the only blocks an arm may pick from or drop into. Line `item`s are
  // Minecraft item names, drawn lying flat like Create draws them on belts.
  const SCENES = {
    kiln: {
      name: 'Smelter line', grid: [15, 9],
      frames: { wide: { size: [3840, 1600], u: 0.092, at: [9.2, 4.0, 1.1], to: [0.71, 0.499] }, tall: { size: [1248, 960], u: 0.098, at: [9.2, 4.0, 1.1], to: [0.51, 0.462] } },
      floor: (x, y) => ((x + y) % 5 === 0 ? 'minecraft_mud_bricks' : 'minecraft_packed_mud'),
      day: { floor: (x, y) => ((x * 3 + y) % 7 === 0 ? 'minecraft_smooth_stone' : 'minecraft_smooth_sandstone'),
        walls: { back: 'minecraft_quartz_bricks', alt: 'minecraft_calcite', pillar: 'minecraft_stripped_birch_log', lamp: 'minecraft_glass' } },
      walls: { back: 'minecraft_deepslate_bricks', alt: 'minecraft_tuff_bricks', h: 3, lamps: [[3, -1, 2], [11, -1, 2], [-1, 6, 2]], pillars: [[0, -1], [7, -1], [14, -1], [-1, 3]] },
      machine: { seq: 'kiln', model: 'concepts/pix/smelter_kiln_s3/smelter_kiln_s3.bbmodel', yaw: 90, box: [5, 1, 8, 6], height: 3, center: [6.5, 3.5],
        glow: [[6.5, 6.2, 0.55, 1.1], [7.6, 3.5, 0.25, 0.8]], smoke: [{ at: [6.75, 5.375, 2.65625], w: 0.25, chimney: 'flue_cap' }] },
      blocks: [
        { at: [12, 1], block: 'minecraft_chest' }, { at: [13, 1], block: 'minecraft_barrel' }, { at: [13, 0], block: 'minecraft_barrel' },
        { at: [12, 3], block: 'minecraft_barrel' },
        { at: [9, 6], block: 'minecraft_chest' },
        { at: [1, 0], block: 'create_fluid_tank_bottom' }, { at: [1, 0, 1], block: 'create_fluid_tank_top' }, { at: [2, 0], block: 'create_fluid_tank' },
        { at: [0, 6], block: 'minecraft_crafting_table' }, { at: [0, 7], block: 'minecraft_barrel' },
        { at: [5, 7], block: 'minecraft_lantern' },
      ],
      lines: [
        // ore: chest (12,1) -> arm -> belt -> loader arm -> hopper on top of the kiln
        { arm: { seq: 'arm_in', at: [11, 1], off: 0 }, src: { block: [12, 1] }, belt: [[10, 1, 'in_xn'], [9, 1, 'out_xn']], path: [[10.5, 1.5], [9.5, 1.5]], item: 'raw_iron', next: { seq: 'arm_loader_kiln', at: [8, 1] }, sink: { inlet: [6.5, 1.5, 50 / 16] } },
        // coal: coal barrel (12,3) -> arm -> belt -> fuel port on the kiln's east face
        { arm: { seq: 'arm_coal_x', at: [11, 3], off: 1.0 }, src: { block: [12, 3] }, belt: [[10, 3, 'in_xn'], [9, 3, 'xn'], [8, 3, 'out_xn']], path: [[10.5, 3.5], [8.05, 3.5]], item: 'coal', into: true, sink: { port: [8.05, 3.5] } },
        // ingots: output port -> belt (with a turntable corner) -> arm -> chest (9,6), a quarter turn
        { from: { t0: 0.4 }, src: { port: [6.5, 6.0] }, belt: [[6, 6, 'in_z'], [6, 7, 'corner'], [7, 7, 'x'], [8, 7, 'out_x']], path: [[6.5, 6.0], [6.5, 7.5], [8.5, 7.5]], item: 'iron_ingot', next: { seq: 'arm_out_n', at: [9, 7] }, sink: { block: [9, 6] } },
      ],
    },
    beehive: {
      name: 'Beehive kiln', grid: [14, 9],
      frames: { wide: { size: [3840, 1600], u: 0.085, at: [8.0, 3.6, 1.0], to: [0.727, 0.57] }, tall: { size: [1248, 960], u: 0.09, at: [8.0, 3.6, 1.0], to: [0.544, 0.538] } },
      floor: (x, y) => ((x * 3 + y) % 7 === 0 ? 'minecraft_cobbled_deepslate' : 'minecraft_packed_mud'),
      day: { floor: (x, y) => ((x * 3 + y) % 7 === 0 ? 'minecraft_smooth_stone' : 'minecraft_oak_planks'),
        walls: { back: 'minecraft_smooth_sandstone', alt: 'minecraft_cut_sandstone', pillar: 'minecraft_stripped_oak_log', lamp: 'minecraft_glass' } },
      walls: { back: 'minecraft_mud_bricks', alt: 'minecraft_deepslate_bricks', h: 3, lamps: [[5, -1, 2], [12, -1, 2], [-1, 5, 2]], pillars: [[0, -1], [8, -1], [13, -1], [-1, 2]] },
      machine: { seq: 'beehive', model: 'concepts/pix/smelter_beehive_s1/smelter_beehive_s1.bbmodel', yaw: 0, box: [4, 2, 7, 5], height: 48 / 16, center: [5.5, 3.5],
        glow: [[5.5, 5.1, 0.35, 0.9]], smoke: [{ at: [6.0, 2.8125, 2.875], w: 0.375, chimney: 'chimney#2' }] },
      blocks: [
        { at: [11, 1], block: 'minecraft_chest' }, { at: [12, 1], block: 'minecraft_barrel' },
        { at: [5, 7], block: 'minecraft_barrel' }, { at: [6, 7], block: 'minecraft_barrel' },
        { at: [10, 3], block: 'minecraft_chest' }, { at: [11, 3], block: 'minecraft_barrel' },
        { at: [0, 0], block: 'minecraft_barrel' }, { at: [0, 1], block: 'minecraft_barrel' }, { at: [0, 0, 1], block: 'minecraft_barrel' },
        { at: [9, 0], block: 'create_fluid_tank_bottom' }, { at: [10, 0], block: 'create_fluid_tank' }, { at: [9, 0, 1], block: 'create_fluid_tank_top' },
        { at: [0, 7], block: 'minecraft_crafting_table' }, { at: [9, 7], block: 'minecraft_lantern' },
      ],
      lines: [
        { arm: { seq: 'arm_in_cu', at: [10, 1], off: 0 }, src: { block: [11, 1] }, belt: [[9, 1, 'in_xn'], [8, 1, 'out_xn']], path: [[9.5, 1.5], [8.5, 1.5]], item: 'raw_copper', next: { seq: 'arm_loader_bh', at: [7, 1] }, sink: { inlet: [5.5, 3.5, 49 / 16] } },
        // coal: barrel (5,7) -> arm (quarter turn) -> belt -> fuel port on the beehive's south face
        { arm: { seq: 'arm_coal_en', at: [4, 7], off: 0.6 }, src: { block: [5, 7] }, belt: [[4, 6, 'in_zn'], [4, 5, 'out_zn']], path: [[4.5, 6.5], [4.5, 5.05]], item: 'coal', into: true, sink: { port: [4.5, 5.05] } },
        { from: { t0: 1.2 }, src: { port: [7.0, 3.5] }, belt: [[7, 3, 'in_x'], [8, 3, 'out_x']], path: [[7.0, 3.5], [8.5, 3.5]], item: 'copper_ingot', next: { seq: 'arm_out', at: [9, 3] }, sink: { block: [10, 3] } },
      ],
    },
  };
  const CONTAINERS = ['minecraft_chest', 'minecraft_barrel'];
  const FLOOR_EXT = 24; // floor and side wall run past the frame edges, beyond the scene grid

  // projection of scene point (x east, y south, z up, blocks) into frame px, shared with validate.mjs
  function projector(V6, comp, size) {
    const f = V6.frames[comp]; const [W, H] = size || f.size;
    const U = f.u * H, A = U * Math.SQRT1_2, B = A * Math.sin(PITCH), Hz = U * Math.cos(PITCH);
    const [ax, ay, az] = f.at, X0 = f.to[0] * W, Y0 = f.to[1] * H;
    const P = (x, y, z) => [X0 + ((x - ax) - (y - ay)) * A, Y0 + ((x - ax) + (y - ay)) * B - (z - az) * Hz];
    return { W, H, U, A, B, Hz, P };
  }

  const pathLen = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  const along = (p, d) => { for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= l) { const k = d / l; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; } d -= l; } return p[p.length - 1]; };

  function schedule(V6) {
    for (const ln of V6.lines) {
      ln.len = pathLen(ln.path); ln.cells = ln.belt.map(([x, y, kind]) => ({ x, y, kind }));
      // an arm shows its local time T + off: it releases at scene time DROP - off, and the next arm must reach PICK on arrival
      ln.t0 = ln.arm ? mod(DROP - ln.arm.off, ARM_T) : ln.from.t0;
      if (ln.next) ln.next.off = mod(PICK - (ln.t0 + ln.len / V), ARM_T);
    }
    return V6;
  }
  // one item per arm cycle, alive from its drop to the pick at the far end (or until it enters the port)
  function beltItems(ln, T) {
    const out = [];
    for (let k = 0; k < L / ARM_T; k++) { let age = mod(T - ln.t0 - k * ARM_T, L); if (age > L - 1e-6) age = 0; const d = age * V;
      if (ln.next ? d >= ln.len - 1e-6 : d > ln.len) continue; // at the belt end the next arm already holds it
      const [x, y] = along(ln.path, d); out.push({ d, x, y, alpha: ln.into ? Math.min(1, (ln.len - d) / 0.3) : 1 }); }
    return out;
  }
  const frameIndex = (n, t, period) => Math.floor(mod(t, period) / period * n + 1e-6) % n;
  // every placed block of a scene, walls and floor included: [{ block, at: [x, y, z] }]
  function placed(V6) {
    const [gx0, gy0] = V6.grid; const gx = gx0 + FLOOR_EXT, gy = gy0 + FLOOR_EXT; const Wl = V6.walls; const out = [];
    for (let z = 0; z < Wl.h; z++) { for (let x = gx - 1; x >= -1; x--) out.push({ block: (x + z) % 4 === 0 ? Wl.alt : Wl.back, at: [x, -1, z], wall: true }); for (let y = gy - 1; y >= 0; y--) out.push({ block: (y + z) % 4 === 1 ? Wl.alt : Wl.back, at: [-1, y, z], wall: true }); }
    for (const [x, y] of Wl.pillars) for (let z = 0; z < Wl.h; z++) out.push({ block: Wl.pillar || 'create_copper_casing', at: [x, y, z], wall: true });
    for (const [x, y, z] of Wl.lamps) out.push({ block: Wl.lamp || 'minecraft_shroomlight', at: [x, y, z], wall: true });
    for (let x = 0; x < gx; x++) for (let y = 0; y < gy; y++) if (V6.floor(x, y)) out.push({ block: V6.floor(x, y), at: [x, y, -1], floor: true });
    for (const b of V6.blocks) out.push({ block: b.block, at: [b.at[0], b.at[1], b.at[2] || 0] });
    const byPos = new Map(); for (const b of out) byPos.set(b.at.join(','), b);
    return [...byPos.values()];
  }
  // the scene as a theme shows it: the day room swaps the floor and wall blocks, nothing else
  const themed = (V6, theme) => (theme === 'day' ? { ...V6, floor: V6.day.floor, walls: { ...V6.walls, ...V6.day.walls } } : V6);
  window.FACTORY6 = { SCENES, CONTAINERS, SMOKE, schedule, beltItems, frameIndex, projector, puff, smokeAlpha, placed, themed, C: { L, V, ARM_T, PICK, DROP, FPS: 15, ARM_FRAMES: 30, BELT_TOP: 5 / 16, BELT_SURFACE, ITEM_HANG, PITCH } };


  window.buildFactory = async function (canvas, key, comp, size, theme = 'night') {
    const V6 = themed(SCENES[key], theme); const TH = THEMES[theme]; const BG = TH.bg.join(',');
    schedule(V6);
    const { W, H, U, A, B, P } = projector(V6, comp, size);
    canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d'); ctx.imageSmoothingQuality = 'high';
    const G = await window.HERO3D(window.FACTORY6, V6, comp, [W, H], TH.warm); // scene3d.js
    const M = V6.machine;
    const glow = (X, Y, r, k, col = '255,150,60') => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${col},${0.5 * k})`); g.addColorStop(0.45, `rgba(${col},${0.18 * k})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.fill(); ctx.restore(); };
    const pool = (x, y, r, k) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const [X, Y] = P(x, y, 0); ctx.translate(X, Y); ctx.scale(1, B / A); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * A); g.addColorStop(0, `rgba(255,140,50,${0.3 * k})`); g.addColorStop(1, 'rgba(255,140,50,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * A, 0, TAU); ctx.fill(); ctx.restore(); };
    // daylight through a wall window: a soft warm patch on the floor in front of it, stretched into the room
    const sunPatch = (x, y) => { const back = y < 0; const c = back ? [x + 0.5, 1.6] : [1.6, y + 0.5]; const [X, Y] = P(c[0], c[1], 0);
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(X, Y); ctx.rotate(back ? Math.atan2(B, -A) : Math.atan2(B, A)); ctx.scale(1, 0.42);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, A * 1.9); g.addColorStop(0, `rgba(${TH.sun},.42)`); g.addColorStop(0.6, `rgba(${TH.sun},.16)`); g.addColorStop(1, `rgba(${TH.sun},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, A * 1.9, 0, TAU); ctx.fill(); ctx.restore(); };

    const texel = Math.max(1, U / 16); // one Minecraft pixel at this scale
    function smoke(em, T) {
      const n = Math.round(L / SMOKE.period); const ps = [];
      for (let k = 0; k < n; k++) { const age = mod(T - k * SMOKE.period, L); if (age < SMOKE.life) ps.push({ k, age }); }
      ps.sort((p, q) => q.age - p.age); // oldest (highest, palest) first, fresh dark puffs over them
      for (const { k, age } of ps) {
        const p = puff(em, k, age); const [X, Y] = P(p.x, p.y, p.z); const al = smokeAlpha(p.q); if (al < 0.01) continue;
        const n2 = Math.max(2, Math.round(p.size * U / texel)), sz = n2 * texel; const x0 = Math.round(X - sz / 2), y0 = Math.round(Y - sz / 2);
        const [r, g, b] = smokeColor(p.q, TH.smoke);
        ctx.fillStyle = `rgba(${r},${g},${b},${al})`; ctx.fillRect(x0, y0, sz, sz);
        // a few lighter and darker texels, like the 8x8 Minecraft smoke sprite
        for (let i = 0; i < n2; i++) for (let j = 0; j < n2; j++) { const hsh = hash(k * 97 + i * 13 + j * 7); if (hsh < 0.16) { ctx.fillStyle = `rgba(255,250,255,${al * 0.12})`; ctx.fillRect(x0 + i * texel, y0 + j * texel, texel, texel); } else if (hsh > 0.86) { ctx.fillStyle = `rgba(0,0,0,${al * 0.18})`; ctx.fillRect(x0 + i * texel, y0 + j * texel, texel, texel); } }
      }
    }

    // The room never moves: floor, contact shadows and walls are drawn once. Each block, arm base, belt and the
    // machine darkens the floor along its edges, like Minecraft's smooth lighting, so it reads as standing on it.
    const room = document.createElement('canvas'); room.width = W; room.height = H;
    {
      const r = room.getContext('2d');
      r.drawImage(G.floor(), 0, 0);
      const feet = [M.box]; V6.blocks.filter((b) => !(b.at[2] > 0)).forEach((b) => feet.push([b.at[0], b.at[1], b.at[0] + 1, b.at[1] + 1]));
      for (const ln of V6.lines) { for (const Ar of [ln.arm, ln.next]) if (Ar) feet.push([Ar.at[0], Ar.at[1], Ar.at[0] + 1, Ar.at[1] + 1]); for (const c of ln.cells) feet.push([c.x, c.y, c.x + 1, c.y + 1]); }
      r.save(); r.filter = `blur(${(A * 0.16).toFixed(1)}px)`; r.fillStyle = TH.ao;
      for (const [x0, y0, x1, y1] of feet) { const e = 0.1; const q = [P(x0 - e, y0 - e, 0), P(x1 + e, y0 - e, 0), P(x1 + e, y1 + e, 0), P(x0 - e, y1 + e, 0)]; r.beginPath(); r.moveTo(...q[0]); q.slice(1).forEach((v) => r.lineTo(...v)); r.closePath(); r.fill(); }
      r.restore();
      if (TH.cast) { // by day the sun comes in over the left wall: everything throws a shadow to the right, as long as it is tall
        const tall = (x0, y0, x1, y1, h) => [[x0, y0], [x0, y1], [x1, y1], [x1 + SUN[0] * h, y1 + SUN[1] * h], [x1 + SUN[0] * h, y0 + SUN[1] * h], [x0 + SUN[0] * h, y0 + SUN[1] * h]];
        const cast = [tall(-1, 0, 0, V6.grid[1], V6.walls.h), tall(...M.box.map((v, i) => v + (i < 2 ? 0.3 : -0.3)), M.height * 0.8)];
        V6.blocks.filter((b) => !(b.at[2] > 0)).forEach((b) => { const top = Math.max(...V6.blocks.filter((q) => q.at[0] === b.at[0] && q.at[1] === b.at[1]).map((q) => q.at[2] || 0)); cast.push(tall(b.at[0], b.at[1], b.at[0] + 1, b.at[1] + 1, b.block === 'minecraft_lantern' ? 0.4 : top + 1)); });
        for (const ln of V6.lines) for (const Ar of [ln.arm, ln.next]) if (Ar) cast.push(tall(Ar.at[0] + 0.2, Ar.at[1] + 0.2, Ar.at[0] + 0.8, Ar.at[1] + 0.8, 1.2));
        r.save(); r.fillStyle = TH.cast; r.beginPath(); // one path, so shadows that meet do not add up
        for (const q of cast) { r.moveTo(...P(...q[0], 0)); q.slice(1).forEach((v) => r.lineTo(...P(...v, 0))); r.closePath(); }
        r.fill('nonzero'); r.restore();
      }
      r.drawImage(G.walls(), 0, 0);
    }
    const wide = comp === 'wide';
    function render(T) {
      T = mod(T, L);
      const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, TH.bgTop); bg.addColorStop(1, `rgb(${BG})`); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      if (TH.dust) for (let k = 0; k < 40; k++) { const x = hash(k) * W, sp = 1 + (k % 3); const y = mod(hash(k + 50) * H - (T / L) * sp * H, H); const e = (2 + (k % 3)) * H / 780; ctx.fillStyle = `rgba(255,${170 + (k % 4) * 15},110,${0.05 + 0.04 * Math.sin(TAU * (T / L) * 2 + k)})`; ctx.fillRect(x, y, e, e); }
      ctx.drawImage(room, 0, 0);
      if (TH.lampLight) for (const [x, y] of V6.walls.lamps) pool(x < 0 ? 0.6 : x + 0.5, y < 0 ? 0.6 : y + 0.5, 2.4, 0.95 * TH.lampLight);
      if (TH.sun) for (const [x, y] of V6.walls.lamps) sunPatch(x, y);
      for (const g of M.glow) pool(g[0], g[1] + 0.6, 2.2 * g[3], (0.9 + 0.1 * Math.sin(TAU * T / L * 4)) * TH.machineGlow);
      if (!TH.sun) V6.blocks.filter((p) => p.block === 'minecraft_lantern').forEach((p) => pool(p.at[0] + 0.5, p.at[1] + 0.5, 1.6, 1));
      ctx.drawImage(G.objects(T), 0, 0); // scene3d.js: machine, arms, conveyors, blocks and items, depth-tested together
      for (const g of M.glow) { const [X, Y] = P(g[0], g[1], g[2]); glow(X, Y, A * 0.9 * g[3], (0.8 + 0.2 * Math.sin(TAU * T / L * 6) * Math.sin(TAU * T / L * 2 + 1)) * TH.machineGlow); }
      if (TH.lampLight) for (const [x, y, z] of V6.walls.lamps) { const [X, Y] = P(x + 0.5, y + 0.5, z + 0.5); glow(X, Y, A * 1.6, 0.9 * TH.lampLight); }
      if (!TH.sun) V6.blocks.filter((p) => p.block === 'minecraft_lantern').forEach((p) => { const [X, Y] = P(p.at[0] + 0.5, p.at[1] + 0.5, (p.at[2] || 0) + 4 / 16); glow(X, Y, A * 1.1, 1); });
      M.smoke.forEach((em) => smoke(em, T));
      // light falls off away from the line; soft edges into the page background (the site shades the copy side)
      const shade = (g) => { ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
      const [fx, fy] = V6.frames[comp].to; ctx.save(); ctx.translate(fx * W, fy * H); ctx.scale(wide ? 1.7 : 1.35, 1);
      const rg = ctx.createRadialGradient(0, 0, H * 0.4, 0, 0, H * 1.05); rg.addColorStop(0, `rgba(${BG},0)`); rg.addColorStop(1, `rgba(${BG},${TH.edge})`); ctx.fillStyle = rg; ctx.fillRect(-W, -H, W * 2, H * 2); ctx.restore();
      if (wide) { const vg = ctx.createLinearGradient(0, 0, W, 0); vg.addColorStop(0, `rgba(${BG},${TH.side})`); vg.addColorStop(0.22, `rgba(${BG},.55)`); vg.addColorStop(0.42, `rgba(${BG},0)`); shade(vg); }
      const vb = ctx.createLinearGradient(0, H * 0.86, 0, H); vb.addColorStop(0, `rgba(${BG},0)`); vb.addColorStop(1, `rgba(${BG},.85)`); shade(vb);
      const vt = ctx.createLinearGradient(0, 0, 0, H * 0.08); vt.addColorStop(0, `rgba(${BG},.85)`); vt.addColorStop(1, `rgba(${BG},0)`); shade(vt);
    }
    return { L, name: V6.name, render };
  };
})();
