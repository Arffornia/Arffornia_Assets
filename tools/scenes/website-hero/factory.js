// Direction 6 hero scene, deterministic: render(t) for t in [0, 8).
// Every moving part is a frame sequence rendered from a Blockbench model with one fixed camera
// (64 px per block, pitch 31.7 deg, which matches the Minecraft inventory icons used for blocks):
// the S3 kiln or the beehive kiln ('working'), Create-style arms (2 s cycle) and conveyor segments (0.4 s).
// Periods divide 8 s, so the loop has no cut. Items on belts are placed from the arms' drop and pick
// times, so an ore leaves the chest in a claw, rides the belt, and is picked again exactly where it ends.
(function () {
  const ICON = window.HERO_ICONS || 'icons/', SPR = window.HERO_SPRITES || '../../../out/website-hero/sprites/';
  const K = { a: 57 / 128, b: 30 / 128, h: 67 / 128, top: 1 / 128 };
  const NATIVE_A = 64 * Math.SQRT1_2; // sprite px per half block width
  const TAU = Math.PI * 2, L = 8, V = 0.625, ARM_T = 2, PICK = 0.4, DROP = 1.4; // arm grab/release times, models/parts.mjs ARM
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const mod = (x, m) => ((x % m) + m) % m;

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

  const SCENES = {
    kiln: {
      name: 'Smelter line', grid: [15, 10], view: { cx: 8.6, cy: 4.6, scale: 1.8 },
      floor: (x, y) => ((x + y) % 5 === 0 ? 'minecraft_mud_bricks' : 'minecraft_packed_mud'),
      walls: { back: 'minecraft_deepslate_bricks', alt: 'minecraft_tuff_bricks', h: 3, lamps: [[3, -1, 2], [11, -1, 2], [-1, 6, 2]], pillars: [[0, -1], [7, -1], [14, -1], [-1, 3], [-1, 9]] },
      machine: { seq: 'kiln', n: 120, period: 8, box: [5, 1, 8, 6], height: 3, center: [6.5, 3.5],
        glow: [[6.5, 6.2, 0.55, 1.1], [7.6, 3.5, 0.25, 0.8]], smoke: [{ at: [6.5, 5.6, 2.55], shade: 0.3, size: 0.5, period: 0.25, life: 3.2, rise: 1.2, drift: 0.55 }, { at: [6.5, 1.5, 3.2], shade: 0.62, size: 0.3, period: 0.5, life: 2.2, rise: 1, drift: 0.3 }] },
      blocks: [
        { at: [13, 1], icon: 'minecraft_chest' }, { at: [14, 1], icon: 'minecraft_barrel' }, { at: [14, 0], icon: 'minecraft_barrel' },
        { at: [13, 3], icon: 'minecraft_coal_block' }, { at: [14, 3], icon: 'minecraft_coal_block' }, { at: [14, 3, 1], icon: 'minecraft_coal_block' }, { at: [14, 4], icon: 'minecraft_coal_block' },
        { at: [10, 8], icon: 'minecraft_chest' }, { at: [11, 8], icon: 'minecraft_chest' }, { at: [10, 9], icon: 'minecraft_barrel' },
        { at: [1, 0], icon: 'create_fluid_tank' }, { at: [1, 0, 1], icon: 'create_fluid_tank' }, { at: [2, 0], icon: 'create_fluid_tank' },
        { at: [0, 6], icon: 'minecraft_crafting_table' }, { at: [0, 7], icon: 'minecraft_barrel' }, { at: [0, 8], icon: 'minecraft_chest' },
        { at: [3, 8], icon: 'minecraft_lantern', small: true },
      ],
      lines: [
        // ore: chest (13,1) -> arm -> belt -> loader arm -> hopper on top of the kiln
        { arm: { seq: 'arm_in', at: [12, 1], off: 0 }, src: { block: [13, 1] }, belt: [[11, 1, 'in_xn'], [10, 1, 'xn'], [9, 1, 'out_xn']], path: [[11.5, 1.5], [9.5, 1.5]], icon: 'minecraft_raw_iron', next: { seq: 'arm_loader_kiln', at: [8, 1] }, sink: { inlet: [6.5, 1.5, 50 / 16] } },
        // coal: coal bunker (13,3) -> arm -> belt -> fuel port on the kiln's north face
        { arm: { seq: 'arm_coal_x', at: [12, 3], off: 1.0 }, src: { block: [13, 3] }, belt: [[11, 3, 'in_xn'], [10, 3, 'xn'], [9, 3, 'xn'], [8, 3, 'out_xn']], path: [[11.5, 3.5], [8.05, 3.5]], icon: 'minecraft_coal', into: true, sink: { port: [8.05, 3.5] } },
        // ingots: output port -> belt (with a turntable corner) -> arm -> chest (10,8)
        { from: { t0: 0.4 }, src: { port: [6.5, 6.0] }, belt: [[6, 6, 'in_z'], [6, 7, 'z'], [6, 8, 'corner'], [7, 8, 'x'], [8, 8, 'out_x']], path: [[6.5, 6.0], [6.5, 8.5], [8.5, 8.5]], icon: 'minecraft_iron_ingot', next: { seq: 'arm_out', at: [9, 8] }, sink: { block: [10, 8] } },
      ],
    },
    beehive: {
      name: 'Beehive kiln', grid: [14, 11], view: { cx: 7.0, cy: 5.0, scale: 1.8 },
      floor: (x, y) => ((x * 3 + y) % 7 === 0 ? 'minecraft_cobbled_deepslate' : 'minecraft_packed_mud'),
      walls: { back: 'minecraft_mud_bricks', alt: 'minecraft_deepslate_bricks', h: 3, lamps: [[5, -1, 2], [12, -1, 2], [-1, 5, 2]], pillars: [[0, -1], [8, -1], [13, -1], [-1, 2], [-1, 9]] },
      machine: { seq: 'beehive', n: 60, period: 4, box: [4, 2, 7, 5], height: 46 / 16, center: [5.5, 3.5],
        glow: [[5.5, 5.1, 0.35, 0.9]], smoke: [{ at: [5.5, 2.6, 2.9], shade: 0.3, size: 0.45, period: 0.25, life: 3.0, rise: 1.2, drift: 0.5 }] },
      blocks: [
        { at: [12, 1], icon: 'minecraft_chest' }, { at: [13, 1], icon: 'minecraft_barrel' },
        { at: [4, 10], icon: 'minecraft_coal_block' }, { at: [3, 10], icon: 'minecraft_coal_block' }, { at: [5, 10], icon: 'minecraft_chest' },
        { at: [11, 3], icon: 'minecraft_chest' }, { at: [12, 3], icon: 'minecraft_barrel' },
        { at: [0, 0], icon: 'minecraft_barrel' }, { at: [0, 1], icon: 'minecraft_barrel' }, { at: [0, 0, 1], icon: 'minecraft_barrel' },
        { at: [9, 0], icon: 'create_fluid_tank' }, { at: [10, 0], icon: 'create_fluid_tank' }, { at: [9, 0, 1], icon: 'create_fluid_tank' },
        { at: [0, 8], icon: 'minecraft_crafting_table' }, { at: [9, 8], icon: 'minecraft_lantern', small: true },
      ],
      lines: [
        { arm: { seq: 'arm_in', at: [11, 1], off: 0 }, src: { block: [12, 1] }, belt: [[10, 1, 'in_xn'], [9, 1, 'xn'], [8, 1, 'out_xn']], path: [[10.5, 1.5], [8.5, 1.5]], icon: 'minecraft_raw_copper', next: { seq: 'arm_loader_bh', at: [7, 1] }, sink: { inlet: [5.5, 3.5, 44 / 16] } },
        { arm: { seq: 'arm_coal_z', at: [4, 9], off: 0.6 }, src: { block: [4, 10] }, belt: [[4, 8, 'in_zn'], [4, 7, 'zn'], [4, 6, 'zn'], [4, 5, 'out_zn']], path: [[4.5, 8.5], [4.5, 5.05]], icon: 'minecraft_coal', into: true, sink: { port: [4.5, 5.05] } },
        { from: { t0: 1.2 }, src: { port: [7.0, 3.5] }, belt: [[7, 3, 'in_x'], [8, 3, 'x'], [9, 3, 'out_x']], path: [[7.0, 3.5], [9.5, 3.5]], icon: 'minecraft_copper_ingot', next: { seq: 'arm_out', at: [10, 3] }, sink: { block: [11, 3] } },
      ],
    },
  };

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
  window.FACTORY6 = { SCENES, schedule, beltItems, frameIndex, C: { L, V, ARM_T, PICK, DROP, FPS: 15, ARM_FRAMES: 30, BELT_TOP: 5 / 16 } };

  window.buildFactory = async function (canvas, key, size) {
    const V6 = SCENES[key];
    // timing: each item is dropped at the arm's DROP moment, rides at V, and the next arm is phased to pick it on arrival
    schedule(V6);
    const seqs = new Map(); const addSeq = (name, n) => seqs.set(name, n);
    addSeq(V6.machine.seq, V6.machine.n);
    for (const ln of V6.lines) { if (ln.arm) addSeq(ln.arm.seq, 30); if (ln.next) addSeq(ln.next.seq, 30); ln.cells.forEach((c) => addSeq('conv_' + c.kind, 6)); }
    const fr = {}; await Promise.all([...seqs].map(async ([name, n]) => { fr[name] = await Promise.all(Array.from({ length: n }, (_, i) => load(`${SPR}${name}/f${String(i).padStart(3, '0')}.png`))); }));
    const icons = new Set(['minecraft_shroomlight', 'create_copper_casing', 'minecraft_packed_mud', 'minecraft_mud_bricks', 'minecraft_cobbled_deepslate', 'minecraft_deepslate_bricks', 'minecraft_tuff_bricks']);
    V6.blocks.forEach((b) => icons.add(b.icon)); V6.lines.forEach((l) => icons.add(l.icon));
    const img = {}; await Promise.all([...icons].map(async (n) => { img[n] = await load(ICON + n + '.png'); }));

    const [W, H] = size; canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d'); ctx.imageSmoothingQuality = 'high';
    const [gx, gy] = V6.grid;
    const a = Math.min(W * 0.62 / (gx + gy), H * 0.95 / ((gx + gy) * K.b / K.a + 5 * K.h / K.a)) * V6.view.scale;
    const S = a / K.a, b = S * K.b, h = S * K.h, spr = a / NATIVE_A;
    const ox = W * 0.66 - (V6.view.cx - V6.view.cy) * a, oy = H * 0.56 - (V6.view.cx + V6.view.cy) * b - h;
    const P = (x, y, z) => [ox + (x - y) * a, oy + (x + y) * b + (1 - z) * h];
    const cube = (icon, x, y, z = 0, s = 1) => { const im = img[icon]; if (!im) return; const [X, Y] = P(x + (1 - s) / 2, y + (1 - s) / 2, z + s); const sz = S * s; ctx.drawImage(im, X - sz / 2, Y - K.top * sz, sz, sz); };
    const sprite = (name, i, x, y) => { const im = fr[name][i]; if (!im) return; const [X, Y] = P(x, y, 0); const w = im.width * spr, hh = im.height * spr; ctx.drawImage(im, X - w / 2, Y - hh / 2, w, hh); };
    const frameAt = (name, t, period) => frameIndex(fr[name].length, t, period);
    const glow = (X, Y, r, k, col = '255,150,60') => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${col},${0.5 * k})`); g.addColorStop(0.45, `rgba(${col},${0.18 * k})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.fill(); ctx.restore(); };
    const pool = (x, y, r, k) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const [X, Y] = P(x, y, 0); ctx.translate(X, Y); ctx.scale(1, b / a); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * a); g.addColorStop(0, `rgba(255,140,50,${0.3 * k})`); g.addColorStop(1, 'rgba(255,140,50,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * a, 0, TAU); ctx.fill(); ctx.restore(); };

    function smoke(em, t) { const [x0, y0] = P(em.at[0], em.at[1], em.at[2]); const px = Math.max(2, Math.round(a * 0.05));
      for (let k = 0; k < L / em.period; k++) { const age = mod(t - k * em.period, L); if (age > em.life) continue; const q = age / em.life; const j1 = hash(k + em.at[0] * 31) - 0.5, j2 = hash(k * 7 + em.at[1] * 13) - 0.5;
        const sz = Math.round(a * em.size * (0.7 + q * 1.6) * (0.85 + j2 * 0.4) / px) * px;
        const x = Math.round((x0 + (em.drift * q + j1 * 0.25 * q) * a * 2) / px) * px, y = Math.round((y0 - em.rise * age * a * 0.6) / px) * px;
        const g = Math.round(40 + (em.shade + q * 0.25) * 200), al = Math.min(1, q * 8) * Math.pow(1 - q, 1.1) * 0.9;
        ctx.fillStyle = `rgba(${g},${g - 5},${g - 2},${al})`; ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
        ctx.fillStyle = `rgba(255,245,250,${al * 0.2})`; ctx.fillRect(x - sz / 2, y - sz / 2, sz, px); ctx.fillRect(x - sz / 2, y - sz / 2, px, sz);
        ctx.fillStyle = `rgba(0,0,0,${al * 0.3})`; ctx.fillRect(x - sz / 2, y + sz / 2 - px, sz, px); ctx.fillRect(x + sz / 2 - px, y - sz / 2, px, sz); } }

    function render(T) {
      T = mod(T, L);
      const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a1219'); bg.addColorStop(1, '#120d14'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      for (let k = 0; k < 40; k++) { const x = hash(k) * W, sp = 1 + (k % 3); const y = mod(hash(k + 50) * H - (T / L) * sp * H, H); ctx.fillStyle = `rgba(255,${170 + (k % 4) * 15},110,${0.05 + 0.04 * Math.sin(TAU * (T / L) * 2 + k)})`; ctx.fillRect(x, y, 2 + (k % 3), 2 + (k % 3)); }
      const Wl = V6.walls;
      for (let z = 0; z < Wl.h; z++) { for (let x = gx - 1; x >= -1; x--) cube((x + z) % 4 === 0 ? Wl.alt : Wl.back, x, -1, z); for (let y = gy - 1; y >= 0; y--) cube((y + z) % 4 === 1 ? Wl.alt : Wl.back, -1, y, z); }
      for (const [x, y] of Wl.pillars) for (let z = 0; z < Wl.h; z++) cube('create_copper_casing', x, y, z);
      for (const [x, y, z] of Wl.lamps) cube('minecraft_shroomlight', x, y, z);
      for (let s = 0; s <= gx + gy; s++) for (let x = 0; x < gx; x++) { const y = s - x; if (y < 0 || y >= gy) continue; cube(V6.floor(x, y), x, y, -1); }
      ctx.fillStyle = 'rgba(18,13,20,.28)'; ctx.beginPath(); [P(0, 0, 0), P(gx, 0, 0), P(gx, gy, 0), P(0, gy, 0)].forEach(([X, Y], i) => i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y)); ctx.fill();
      for (const [x, y] of Wl.lamps) pool(x < 0 ? 0.6 : x + 0.5, y < 0 ? 0.6 : y + 0.5, 2.4, 0.95);
      const M = V6.machine; for (const g of M.glow) pool(g[0], g[1] + 0.6, 2.2 * g[3], 0.9 + 0.1 * Math.sin(TAU * T / L * 4));
      V6.blocks.filter((p) => p.icon === 'minecraft_lantern').forEach((p) => pool(p.at[0] + 0.5, p.at[1] + 0.5, 1.6, 1));
      // conveyors (flat, under everything)
      const cellsAll = V6.lines.flatMap((l) => l.cells);
      cellsAll.sort((p, q) => (p.x + p.y) - (q.x + q.y)).forEach((c) => sprite('conv_' + c.kind, frameAt('conv_' + c.kind, T, 0.4), c.x + 0.5, c.y + 0.5));
      // objects with footprints, drawn back to front (A before B when A lies entirely behind B on x or y)
      const O = [];
      for (const bl of V6.blocks) O.push({ box: [bl.at[0], bl.at[1], bl.at[0] + 1, bl.at[1] + 1], z: bl.at[2] || 0, f: () => cube(bl.icon, bl.at[0], bl.at[1], bl.at[2] || 0, bl.small ? 0.6 : 1) });
      O.push({ box: M.box, f: () => { const i = frameAt(M.seq, T, M.period); sprite(M.seq, i, M.center[0], M.center[1]); for (const g of M.glow) { const [X, Y] = P(g[0], g[1], g[2]); glow(X, Y, a * 0.9 * g[3], 0.8 + 0.2 * Math.sin(TAU * T / L * 6) * Math.sin(TAU * T / L * 2 + 1)); } } });
      for (const ln of V6.lines) {
        for (const A of [ln.arm, ln.next]) if (A) O.push({ box: [A.at[0], A.at[1], A.at[0] + 1, A.at[1] + 1], f: () => sprite(A.seq, frameAt(A.seq, T + A.off, ARM_T), A.at[0] + 0.5, A.at[1] + 0.5), late: A.seq.includes('loader') });
        for (const { x, y, alpha } of beltItems(ln, T))
          O.push({ box: [x - 0.15, y - 0.15, x + 0.15, y + 0.15], item: true, f: () => { const [X, Y] = P(x, y, 0.33); const s = S * 0.44; ctx.globalAlpha = alpha; ctx.drawImage(img[ln.icon], X - s / 2, Y - s * 0.82, s, s); ctx.globalAlpha = 1; } });
      }
      const behind = (p, q) => p.box[2] <= q.box[0] + 1e-6 || p.box[3] <= q.box[1] + 1e-6; // p entirely behind q
      const left = O.slice(), order = [];
      while (left.length) { let i = left.findIndex((p) => !left.some((q) => q !== p && behind(q, p) && !(q.late && !p.late))); if (i < 0) i = 0; order.push(left.splice(i, 1)[0]); }
      order.sort((p, q) => (p.late ? 1 : 0) - (q.late ? 1 : 0)); // loader arms reach over the kiln: draw them last
      order.forEach((o) => o.f());
      for (const [x, y, z] of Wl.lamps) { const [X, Y] = P(x + 0.5, y + 0.5, z + 0.5); glow(X, Y, a * 1.6, 0.9); }
      V6.blocks.filter((p) => p.icon === 'minecraft_lantern').forEach((p) => { const [X, Y] = P(p.at[0] + 0.5, p.at[1] + 0.5, 0.45); glow(X, Y, a * 1.1, 1); });
      M.smoke.forEach((em) => smoke(em, T));
      const vg = ctx.createLinearGradient(0, 0, W, 0); vg.addColorStop(0, 'rgba(18,13,20,1)'); vg.addColorStop(0.3, 'rgba(18,13,20,.85)'); vg.addColorStop(0.5, 'rgba(18,13,20,0)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      const vb = ctx.createLinearGradient(0, H * 0.75, 0, H); vb.addColorStop(0, 'rgba(18,13,20,0)'); vb.addColorStop(1, 'rgba(18,13,20,1)'); ctx.fillStyle = vb; ctx.fillRect(0, 0, W, H);
      const vt = ctx.createLinearGradient(0, 0, 0, H * 0.12); vt.addColorStop(0, 'rgba(18,13,20,1)'); vt.addColorStop(1, 'rgba(18,13,20,0)'); ctx.fillStyle = vt; ctx.fillRect(0, 0, W, H);
    }
    return { L, name: V6.name, render };
  };
})();
