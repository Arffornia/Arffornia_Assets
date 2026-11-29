// Direction 6 hero scene, deterministic: render(t) for t in [0, 8).
// Every moving part is a frame sequence rendered from a Blockbench model with one fixed orthographic camera
// (pitch 31.7 deg, the Minecraft inventory icon angle): the S3 kiln or the beehive kiln ('working'),
// Create-style arms (2 s cycle) and conveyor segments (0.4 s). Periods divide 8 s, so the loop has no cut.
// Items on belts are placed from the arms' drop and pick times, so an ore leaves the chest in a claw, rides
// the belt, and is picked again exactly where it ends.
// Each scene has one framing per website layout ('wide' behind the desktop copy, 'tall' above the mobile copy);
// validate.mjs checks that every machine, arm, target and smoke plume stays inside the crops the site makes.
(function () {
  const ICON = window.HERO_ICONS || 'icons/', SPR = window.HERO_SPRITES || '../../../out/website-hero/sprites/';
  const SPRITE_U = window.HERO_SPRITE_U || 64; // sprite px per block (render-sprites camera)
  const PITCH = 31.7 * Math.PI / 180;
  const ICON_K = { a: 57 / 128, h: 67 / 128, top: 1 / 128 }; // inventory icon geometry: half width and height of the cube in a 128 px icon
  const TAU = Math.PI * 2, L = 8, V = 0.625, ARM_T = 2, PICK = 0.4, DROP = 1.4; // arm grab/release times, parts.mjs ARM
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const mod = (x, m) => ((x % m) + m) % m;

  // Chimney smoke, Minecraft style: square puffs on the block pixel grid. Each puff leaves the opening as wide as
  // it, near black, then rises with decaying buoyancy, grows, lightens to grey, drifts with the wind and fades.
  const SMOKE = { period: 0.2, life: 3.0, rise: 1.35, grow: 1.0, wind: [0.75, -0.55], spread: 0.4, alpha: 0.95 };
  const smokeColor = (q) => { // near black at the mouth, mid grey by a third, pale grey at the end
    const stops = [[0, [28, 24, 27]], [0.12, [52, 47, 52]], [0.4, [104, 98, 106]], [1, [172, 167, 176]]];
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
  // frame fraction `to`. Containers (chest, barrel) are the only blocks an arm may pick from or drop into.
  const SCENES = {
    kiln: {
      name: 'Smelter line', grid: [15, 9],
      frames: { wide: { size: [3840, 1600], u: 0.08, at: [9.2, 4.0, 1.1], to: [0.71, 0.47] }, tall: { size: [1248, 960], u: 0.091, at: [9.2, 4.0, 1.1], to: [0.5, 0.47] } },
      floor: (x, y) => ((x + y) % 5 === 0 ? 'minecraft_mud_bricks' : 'minecraft_packed_mud'),
      walls: { back: 'minecraft_deepslate_bricks', alt: 'minecraft_tuff_bricks', h: 3, lamps: [[3, -1, 2], [11, -1, 2], [-1, 6, 2]], pillars: [[0, -1], [7, -1], [14, -1], [-1, 3]] },
      machine: { seq: 'kiln', model: 'concepts/pix/smelter_kiln_s3/smelter_kiln_s3.bbmodel', yaw: 90, n: 120, period: 8, box: [5, 1, 8, 6], height: 3, center: [6.5, 3.5],
        glow: [[6.5, 6.2, 0.55, 1.1], [7.6, 3.5, 0.25, 0.8]], smoke: [{ at: [6.75, 5.375, 2.65625], w: 0.25, chimney: 'flue_cap' }] },
      blocks: [
        { at: [13, 1], icon: 'minecraft_chest' }, { at: [14, 1], icon: 'minecraft_barrel' }, { at: [14, 0], icon: 'minecraft_barrel' },
        { at: [13, 3], icon: 'minecraft_barrel' },
        { at: [9, 6], icon: 'minecraft_chest' },
        { at: [1, 0], icon: 'create_fluid_tank' }, { at: [1, 0, 1], icon: 'create_fluid_tank' }, { at: [2, 0], icon: 'create_fluid_tank' },
        { at: [0, 6], icon: 'minecraft_crafting_table' }, { at: [0, 7], icon: 'minecraft_barrel' },
        { at: [3, 7], icon: 'minecraft_lantern', small: true },
      ],
      lines: [
        // ore: chest (13,1) -> arm -> belt -> loader arm -> hopper on top of the kiln
        { arm: { seq: 'arm_in', at: [12, 1], off: 0 }, src: { block: [13, 1] }, belt: [[11, 1, 'in_xn'], [10, 1, 'xn'], [9, 1, 'out_xn']], path: [[11.5, 1.5], [9.5, 1.5]], icon: 'minecraft_raw_iron', next: { seq: 'arm_loader_kiln', at: [8, 1] }, sink: { inlet: [6.5, 1.5, 50 / 16] } },
        // coal: coal barrel (13,3) -> arm -> belt -> fuel port on the kiln's east face
        { arm: { seq: 'arm_coal_x', at: [12, 3], off: 1.0 }, src: { block: [13, 3] }, belt: [[11, 3, 'in_xn'], [10, 3, 'xn'], [9, 3, 'xn'], [8, 3, 'out_xn']], path: [[11.5, 3.5], [8.05, 3.5]], icon: 'minecraft_coal', into: true, sink: { port: [8.05, 3.5] } },
        // ingots: output port -> belt (with a turntable corner) -> arm -> chest (9,6), a quarter turn
        { from: { t0: 0.4 }, src: { port: [6.5, 6.0] }, belt: [[6, 6, 'in_z'], [6, 7, 'corner'], [7, 7, 'x'], [8, 7, 'out_x']], path: [[6.5, 6.0], [6.5, 7.5], [8.5, 7.5]], icon: 'minecraft_iron_ingot', next: { seq: 'arm_out_n', at: [9, 7] }, sink: { block: [9, 6] } },
      ],
    },
    beehive: {
      name: 'Beehive kiln', grid: [14, 9],
      frames: { wide: { size: [3840, 1600], u: 0.077, at: [8.0, 3.6, 1.0], to: [0.72, 0.535] }, tall: { size: [1248, 960], u: 0.082, at: [8.0, 3.6, 1.0], to: [0.5, 0.53] } },
      floor: (x, y) => ((x * 3 + y) % 7 === 0 ? 'minecraft_cobbled_deepslate' : 'minecraft_packed_mud'),
      walls: { back: 'minecraft_mud_bricks', alt: 'minecraft_deepslate_bricks', h: 3, lamps: [[5, -1, 2], [12, -1, 2], [-1, 5, 2]], pillars: [[0, -1], [8, -1], [13, -1], [-1, 2]] },
      machine: { seq: 'beehive', model: 'concepts/pix/smelter_beehive_s1/smelter_beehive_s1.bbmodel', yaw: 0, n: 60, period: 4, box: [4, 2, 7, 5], height: 46 / 16, center: [5.5, 3.5],
        glow: [[5.5, 5.1, 0.35, 0.9]], smoke: [{ at: [5.5, 2.65625, 2.875], w: 0.375, chimney: 'chimney#2' }] },
      blocks: [
        { at: [12, 1], icon: 'minecraft_chest' }, { at: [13, 1], icon: 'minecraft_barrel' },
        { at: [5, 7], icon: 'minecraft_barrel' }, { at: [6, 7], icon: 'minecraft_barrel' },
        { at: [11, 3], icon: 'minecraft_chest' }, { at: [12, 3], icon: 'minecraft_barrel' },
        { at: [0, 0], icon: 'minecraft_barrel' }, { at: [0, 1], icon: 'minecraft_barrel' }, { at: [0, 0, 1], icon: 'minecraft_barrel' },
        { at: [9, 0], icon: 'create_fluid_tank' }, { at: [10, 0], icon: 'create_fluid_tank' }, { at: [9, 0, 1], icon: 'create_fluid_tank' },
        { at: [0, 7], icon: 'minecraft_crafting_table' }, { at: [9, 7], icon: 'minecraft_lantern', small: true },
      ],
      lines: [
        { arm: { seq: 'arm_in', at: [11, 1], off: 0 }, src: { block: [12, 1] }, belt: [[10, 1, 'in_xn'], [9, 1, 'xn'], [8, 1, 'out_xn']], path: [[10.5, 1.5], [8.5, 1.5]], icon: 'minecraft_raw_copper', next: { seq: 'arm_loader_bh', at: [7, 1] }, sink: { inlet: [5.5, 3.5, 44 / 16] } },
        // coal: barrel (5,7) -> arm (quarter turn) -> belt -> fuel port on the beehive's south face
        { arm: { seq: 'arm_coal_en', at: [4, 7], off: 0.6 }, src: { block: [5, 7] }, belt: [[4, 6, 'in_zn'], [4, 5, 'out_zn']], path: [[4.5, 6.5], [4.5, 5.05]], icon: 'minecraft_coal', into: true, sink: { port: [4.5, 5.05] } },
        { from: { t0: 1.2 }, src: { port: [7.0, 3.5] }, belt: [[7, 3, 'in_x'], [8, 3, 'x'], [9, 3, 'out_x']], path: [[7.0, 3.5], [9.5, 3.5]], icon: 'minecraft_copper_ingot', next: { seq: 'arm_out', at: [10, 3] }, sink: { block: [11, 3] } },
      ],
    },
  };
  const CONTAINERS = ['minecraft_chest', 'minecraft_barrel'];
  const FLOOR_EXT = 10; // floor and side wall run past the frame edges, beyond the scene grid

  // projection of scene point (x east, y south, z up, blocks) into frame px, shared with validate.mjs
  function projector(V6, comp, size) {
    const f = V6.frames[comp]; const [W, H] = size || f.size;
    const U = f.u * H, A = U * Math.SQRT1_2, B = A * Math.sin(PITCH), Hz = U * Math.cos(PITCH), Hi = A * ICON_K.h / ICON_K.a;
    const [ax, ay, az] = f.at, X0 = f.to[0] * W, Y0 = f.to[1] * H;
    const P = (x, y, z) => [X0 + ((x - ax) - (y - ay)) * A, Y0 + ((x - ax) + (y - ay)) * B - (z - az) * Hz];
    const Pi = (x, y, z) => [X0 + ((x - ax) - (y - ay)) * A, Y0 + ((x - ax) + (y - ay)) * B - (z - az) * Hi]; // icon cubes stack with their own height
    return { W, H, U, A, B, Hz, P, Pi, S: A / ICON_K.a };
  }

  const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { console.error('missing', src); ok(null); }; i.src = src; });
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
  window.FACTORY6 = { SCENES, CONTAINERS, SMOKE, schedule, beltItems, frameIndex, projector, puff, smokeAlpha, C: { L, V, ARM_T, PICK, DROP, FPS: 15, ARM_FRAMES: 30, BELT_TOP: 5 / 16, PITCH } };

  window.buildFactory = async function (canvas, key, comp, size) {
    const V6 = SCENES[key];
    schedule(V6);
    const seqs = new Map(); const addSeq = (name, n) => seqs.set(name, n);
    addSeq(V6.machine.seq, V6.machine.n);
    for (const ln of V6.lines) { if (ln.arm) addSeq(ln.arm.seq, 30); if (ln.next) addSeq(ln.next.seq, 30); ln.cells.forEach((c) => addSeq('conv_' + c.kind, 6)); }
    const fr = {}; await Promise.all([...seqs].map(async ([name, n]) => { fr[name] = await Promise.all(Array.from({ length: n }, (_, i) => load(`${SPR}${name}/f${String(i).padStart(3, '0')}.png`))); }));
    const icons = new Set(['minecraft_shroomlight', 'create_copper_casing', 'minecraft_packed_mud', 'minecraft_mud_bricks', 'minecraft_cobbled_deepslate', 'minecraft_deepslate_bricks', 'minecraft_tuff_bricks']);
    V6.blocks.forEach((b) => icons.add(b.icon)); V6.lines.forEach((l) => icons.add(l.icon));
    const img = {}; await Promise.all([...icons].map(async (n) => { img[n] = await load(ICON + n + '.png'); }));

    const { W, H, U, A, B, P, Pi, S } = projector(V6, comp, size);
    canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d'); ctx.imageSmoothingQuality = 'high';
    const [gx0, gy0] = V6.grid; const gx = gx0 + FLOOR_EXT, gy = gy0 + FLOOR_EXT; const spr = U / SPRITE_U;
    // 128 px icons are pixel art: scale them up without smoothing so texels stay square and sharp
    const cube = (icon, x, y, z = 0, s = 1) => { const im = img[icon]; if (!im) return; const [X, Y] = Pi(x + (1 - s) / 2, y + (1 - s) / 2, z + s); const sz = S * s; ctx.imageSmoothingEnabled = sz < im.width; ctx.drawImage(im, X - sz / 2, Y - ICON_K.top * sz, sz, sz); ctx.imageSmoothingEnabled = true; };
    const sprite = (name, i, x, y) => { const im = fr[name][i]; if (!im) return; const [X, Y] = P(x, y, 0); const w = im.width * spr, hh = im.height * spr; ctx.drawImage(im, X - w / 2, Y - hh / 2, w, hh); };
    const frameAt = (name, t, period) => frameIndex(fr[name].length, t, period);
    const glow = (X, Y, r, k, col = '255,150,60') => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${col},${0.5 * k})`); g.addColorStop(0.45, `rgba(${col},${0.18 * k})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.fill(); ctx.restore(); };
    const pool = (x, y, r, k) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const [X, Y] = P(x, y, 0); ctx.translate(X, Y); ctx.scale(1, B / A); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * A); g.addColorStop(0, `rgba(255,140,50,${0.3 * k})`); g.addColorStop(1, 'rgba(255,140,50,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * A, 0, TAU); ctx.fill(); ctx.restore(); };

    const texel = Math.max(1, U / 16); // one Minecraft pixel at this scale
    function smoke(em, T) {
      const n = Math.round(L / SMOKE.period); const ps = [];
      for (let k = 0; k < n; k++) { const age = mod(T - k * SMOKE.period, L); if (age < SMOKE.life) ps.push({ k, age }); }
      ps.sort((p, q) => q.age - p.age); // oldest (highest, palest) first, fresh dark puffs over them
      for (const { k, age } of ps) {
        const p = puff(em, k, age); const [X, Y] = P(p.x, p.y, p.z); const al = smokeAlpha(p.q); if (al < 0.01) continue;
        const n2 = Math.max(2, Math.round(p.size * U / texel)), sz = n2 * texel; const x0 = Math.round(X - sz / 2), y0 = Math.round(Y - sz / 2);
        const [r, g, b] = smokeColor(p.q);
        ctx.fillStyle = `rgba(${r},${g},${b},${al})`; ctx.fillRect(x0, y0, sz, sz);
        // a few lighter and darker texels, like the 8x8 Minecraft smoke sprite
        for (let i = 0; i < n2; i++) for (let j = 0; j < n2; j++) { const hsh = hash(k * 97 + i * 13 + j * 7); if (hsh < 0.16) { ctx.fillStyle = `rgba(255,250,255,${al * 0.12})`; ctx.fillRect(x0 + i * texel, y0 + j * texel, texel, texel); } else if (hsh > 0.86) { ctx.fillStyle = `rgba(0,0,0,${al * 0.18})`; ctx.fillRect(x0 + i * texel, y0 + j * texel, texel, texel); } }
      }
    }

    const wide = comp === 'wide';
    function render(T) {
      T = mod(T, L);
      const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a1219'); bg.addColorStop(1, '#120d14'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      for (let k = 0; k < 40; k++) { const x = hash(k) * W, sp = 1 + (k % 3); const y = mod(hash(k + 50) * H - (T / L) * sp * H, H); const e = (2 + (k % 3)) * H / 780; ctx.fillStyle = `rgba(255,${170 + (k % 4) * 15},110,${0.05 + 0.04 * Math.sin(TAU * (T / L) * 2 + k)})`; ctx.fillRect(x, y, e, e); }
      const Wl = V6.walls;
      for (let z = 0; z < Wl.h; z++) { for (let x = gx - 1; x >= -1; x--) cube((x + z) % 4 === 0 ? Wl.alt : Wl.back, x, -1, z); for (let y = gy - 1; y >= 0; y--) cube((y + z) % 4 === 1 ? Wl.alt : Wl.back, -1, y, z); }
      for (const [x, y] of Wl.pillars) for (let z = 0; z < Wl.h; z++) cube('create_copper_casing', x, y, z);
      for (const [x, y, z] of Wl.lamps) cube('minecraft_shroomlight', x, y, z);
      for (let s = 0; s <= gx + gy; s++) for (let x = 0; x < gx; x++) { const y = s - x; if (y < 0 || y >= gy) continue; cube(V6.floor(x, y), x, y, -1); }
      ctx.fillStyle = 'rgba(18,13,20,.28)'; ctx.fillRect(0, 0, W, H);
      for (const [x, y] of Wl.lamps) pool(x < 0 ? 0.6 : x + 0.5, y < 0 ? 0.6 : y + 0.5, 2.4, 0.95);
      const M = V6.machine; for (const g of M.glow) pool(g[0], g[1] + 0.6, 2.2 * g[3], 0.9 + 0.1 * Math.sin(TAU * T / L * 4));
      V6.blocks.filter((p) => p.icon === 'minecraft_lantern').forEach((p) => pool(p.at[0] + 0.5, p.at[1] + 0.5, 1.6, 1));
      // conveyors (flat, under everything)
      const cellsAll = V6.lines.flatMap((l) => l.cells);
      cellsAll.sort((p, q) => (p.x + p.y) - (q.x + q.y)).forEach((c) => sprite('conv_' + c.kind, frameAt('conv_' + c.kind, T, 0.4), c.x + 0.5, c.y + 0.5));
      // objects with footprints, drawn back to front (A before B when A lies entirely behind B on x or y)
      const O = [];
      for (const bl of V6.blocks) O.push({ box: [bl.at[0], bl.at[1], bl.at[0] + 1, bl.at[1] + 1], z: bl.at[2] || 0, f: () => cube(bl.icon, bl.at[0], bl.at[1], bl.at[2] || 0, bl.small ? 0.6 : 1) });
      O.push({ box: M.box, f: () => { const i = frameAt(M.seq, T, M.period); sprite(M.seq, i, M.center[0], M.center[1]); for (const g of M.glow) { const [X, Y] = P(g[0], g[1], g[2]); glow(X, Y, A * 0.9 * g[3], 0.8 + 0.2 * Math.sin(TAU * T / L * 6) * Math.sin(TAU * T / L * 2 + 1)); } } });
      for (const ln of V6.lines) {
        for (const Ar of [ln.arm, ln.next]) if (Ar) O.push({ box: [Ar.at[0], Ar.at[1], Ar.at[0] + 1, Ar.at[1] + 1], f: () => sprite(Ar.seq, frameAt(Ar.seq, T + Ar.off, ARM_T), Ar.at[0] + 0.5, Ar.at[1] + 0.5), late: Ar.seq.includes('loader') });
        for (const { x, y, alpha } of beltItems(ln, T))
          O.push({ box: [x - 0.15, y - 0.15, x + 0.15, y + 0.15], item: true, f: () => { const [X, Y] = P(x, y, 0.33); const s = S * 0.44; ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = s < 128; ctx.drawImage(img[ln.icon], X - s / 2, Y - s * 0.82, s, s); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 1; } });
      }
      const behind = (p, q) => p.box[2] <= q.box[0] + 1e-6 || p.box[3] <= q.box[1] + 1e-6; // p entirely behind q
      const left = O.slice(), order = [];
      while (left.length) { let i = left.findIndex((p) => !left.some((q) => q !== p && behind(q, p) && !(q.late && !p.late))); if (i < 0) i = 0; order.push(left.splice(i, 1)[0]); }
      order.sort((p, q) => (p.late ? 1 : 0) - (q.late ? 1 : 0)); // loader arms reach over the kiln: draw them last
      order.forEach((o) => o.f());
      for (const [x, y, z] of Wl.lamps) { const [X, Y] = Pi(x + 0.5, y + 0.5, z + 0.5); glow(X, Y, A * 1.6, 0.9); }
      V6.blocks.filter((p) => p.icon === 'minecraft_lantern').forEach((p) => { const [X, Y] = P(p.at[0] + 0.5, p.at[1] + 0.5, 0.45); glow(X, Y, A * 1.1, 1); });
      M.smoke.forEach((em) => smoke(em, T));
      // light falls off away from the line; soft edges into the page background (the site shades the copy side)
      const shade = (g) => { ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
      const [fx, fy] = V6.frames[comp].to; ctx.save(); ctx.translate(fx * W, fy * H); ctx.scale(wide ? 1.7 : 1.35, 1);
      const rg = ctx.createRadialGradient(0, 0, H * 0.4, 0, 0, H * 1.05); rg.addColorStop(0, 'rgba(18,13,20,0)'); rg.addColorStop(1, 'rgba(18,13,20,.92)'); ctx.fillStyle = rg; ctx.fillRect(-W, -H, W * 2, H * 2); ctx.restore();
      if (wide) { const vg = ctx.createLinearGradient(0, 0, W, 0); vg.addColorStop(0, 'rgba(18,13,20,.9)'); vg.addColorStop(0.22, 'rgba(18,13,20,.55)'); vg.addColorStop(0.42, 'rgba(18,13,20,0)'); shade(vg); }
      const vb = ctx.createLinearGradient(0, H * 0.86, 0, H); vb.addColorStop(0, 'rgba(18,13,20,0)'); vb.addColorStop(1, 'rgba(18,13,20,.85)'); shade(vb);
      const vt = ctx.createLinearGradient(0, 0, 0, H * 0.08); vt.addColorStop(0, 'rgba(18,13,20,.85)'); vt.addColorStop(1, 'rgba(18,13,20,0)'); shade(vt);
    }
    return { L, name: V6.name, render };
  };
})();
