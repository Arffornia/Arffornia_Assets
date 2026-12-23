// The model lint checks. Each returns findings { check, level: 'error'|'warn'|'info', msg, parts, t }.
// Rules and their reasons: docs/MODEL-RULES.md. Thresholds: tools/lint/rules.json.
import { checkCantilevers, checkBelts, checkKinematics } from './mechanics.mjs';
import { PX, TOL, skeleton, poseAt, obbs, aabb, sat, contains, volume, faces, coplanarOverlap, hull, insideDistance, stemOf } from './geom.mjs';
import { density } from '../pix/density.mjs';
import { lintKit } from './kit.mjs';
import { hasBlock } from '../pix/blockpart.mjs';

const pct = (v) => `${Math.round(v * 100)}%`;

const glob = (pat) => new RegExp(`^${pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
const fmtT = (t) => `${t.toFixed(2)} s`;
const px = (blocks) => +(blocks / PX).toFixed(2);

export function lintModel(json, rules, { id = json.name } = {}) {
  const meta = json.arffornia || {};
  const fp = meta.footprint;
  const findings = [];
  const add = (check, level, msg, parts = [], extra = {}) => findings.push({ check, level, msg, parts, ...extra });
  const sk = skeleton(json);
  const waivers = ((meta.lint || {}).allow || []).map((w) => ({ ...w, ra: glob(w.a), rb: glob(w.b || '*'), used: 0 }));
  // a clip waiver (a part that runs through another while it moves) also covers their overlap at rest
  const waived = (a, b, check) => waivers.find((w) => (!w.check || w.check === check || (check === 'overlap' && w.check === 'clip')) && ((w.ra.test(a) && w.rb.test(b)) || (w.ra.test(b) && w.rb.test(a))));
  const waivedOne = (name, check) => { const w = waivers.find((x) => x.check === check && x.ra.test(name)); if (w) w.used++; return w; };
  // on a model of the kit a contact declared with its reason counts for the sweep too, so it is written once
  const contacts = (meta.kit ? meta.contacts || [] : []).filter((c) => c.why).map((c) => ({ from: c, ra: glob(c.a), rb: glob(c.b || '*'), used: 0 })), declared = (a, b) => contacts.find((c) => (c.ra.test(a) && c.rb.test(b)) || (c.ra.test(b) && c.rb.test(a)));
  const EMBED = rules.embedPx * PX;

  if (!fp) add('meta', 'error', 'arffornia.footprint is missing: the lint cannot check the block grid.');
  for (const w of waivers) if (!w.why) add('meta', 'error', `waiver ${w.a} / ${w.b || '*'} has no "why".`);

  // ---------------------------------------------------------------- rest pose
  // the bind pose (animation t=0 is not always the rest pose)
  for (const g of sk.bones.values()) { const r = g.userData.rest; g.position.copy(r.p); g.rotation.copy(r.r); g.scale.copy(r.s); }
  sk.root.updateMatrixWorld(true);
  const rest = obbs(sk);
  const n = rest.length;
  const boxes = rest.map(aabb);
  const near = (i, j, B = boxes, pad = TOL) => [0, 1, 2].every((k) => B[i].min[k] - pad <= B[j].max[k] && B[j].min[k] - pad <= B[i].max[k]);

  // parts under a joint marked light (fire, glow, fields) are not solid: no support, no seat, no loose check
  const jointsAll = meta.joints || {};
  const lightNames = new Set(sk.elements.filter((e) => { let n = e.obj.parent; while (n) { if (jointsAll[n.name]) return !!jointsAll[n.name].light; n = n.parent; } return false; }).map((e) => e.name));
  for (const nm of [...lightNames]) lightNames.add(stemOf(nm)); // a compound's stem names it in the cantilever report
  const solid = (grp) => grp.filter((nm) => !lightNames.has(nm));
  // 1. overlaps between parts (static relation), hidden parts
  const restPen = new Map();
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!near(i, j)) continue;
    const pen = sat(rest[i], rest[j]);
    restPen.set(`${i}:${j}`, pen);
    if (pen <= EMBED) continue;
    const a = rest[i].name, b = rest[j].name;
    if (lightNames.has(a) || lightNames.has(b)) continue;
    const sameStem = stemOf(a) === stemOf(b) && a.includes('#');
    if (contains(rest[j], rest[i]) || contains(rest[i], rest[j])) {
      const [inner, outer] = contains(rest[j], rest[i]) ? [a, b] : [b, a];
      if (/^glass/i.test(outer)) continue; // seen through the glass: not hidden
      add('hidden', 'warn', `${inner} is entirely inside ${outer}: invisible, costs triangles.`, [inner, outer]);
      continue;
    }
    if (sameStem) continue;
    const w = waived(a, b, 'overlap'); if (w) { w.used++; continue; }
    add('overlap', 'error', `${a} and ${b} interpenetrate by ${px(pen)} px (max ${rules.embedPx} px to seat one part on another). Model them apart, join them as one compound (name#n), or waive with a reason.`, [a, b], { depthPx: px(pen) });
  }

  const handBlock = (name) => (meta.ports || []).some((p) => p.block && stemOf(name).startsWith(`port_${p.id}`));
  // 2. z-fighting: coplanar faces with the same normal that overlap and are both drawn
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!near(i, j)) continue;
    const ei = rest[i].x.el, ej = rest[j].x.el;
    const fi = faces(rest[i]), fj = faces(rest[j]);
    for (const f of fi) for (const g of fj) {
      if (f.n.dot(g.n) < 0.9999) continue;
      if (Math.abs(f.n.dot(g.c.clone().sub(f.c))) > 1e-4 * PX) continue;
      if (f.n.y < -0.999 && Math.abs(f.c.y) <= TOL) continue; // bottom faces on the ground are never seen
      const drawn = (el, nm) => el.faces && el.faces[nm] && el.faces[nm].texture !== null && el.faces[nm].texture !== undefined;
      if (!drawn(ei, f.name) || !drawn(ej, g.name)) continue;
      const area = coplanarOverlap(f, g);
      if (area * 256 < rules.zfightMinPx2) continue;
      if (stemOf(rest[i].name) === stemOf(rest[j].name) && rest[i].name.includes('#')) {
        if (handBlock(rest[i].name)) continue; // the hand-placed block is judged where it is made
        add('zfight', 'warn', `${rest[i].name} and ${rest[j].name} (one compound) share a drawn ${f.name} face: hide one of the two faces.`, [rest[i].name, rest[j].name]);
      } else add('zfight', 'error', `${rest[i].name}.${f.name} and ${rest[j].name}.${g.name} are coplanar (${(area * 256).toFixed(1)} px²): they flicker in game. Offset one by 0.01 px or hide a face.`, [rest[i].name, rest[j].name]);
    }
  }

  // 3. connectivity: every part must be held by something that reaches the ground
  const grounded = (B) => B.map((b) => b.min[1] <= TOL);
  const components = (O, B) => {
    const par = O.map((_, i) => i); const f = (i) => (par[i] === i ? i : (par[i] = f(par[i])));
    for (let i = 0; i < O.length; i++) for (let j = i + 1; j < O.length; j++) if (near(i, j, B) && sat(O[i], O[j]) >= -TOL) par[f(i)] = f(j);
    const g = grounded(B); const ok = new Set(); O.forEach((_, i) => { if (g[i]) ok.add(f(i)); });
    const groups = new Map(); O.forEach((_, i) => { if (!ok.has(f(i))) { const r = f(i); groups.set(r, [...(groups.get(r) || []), O[i].name]); } });
    return [...groups.values()];
  };
  // levitating parts (a ring held by a field) are declared one by one: { a: 'halo_*', check: 'floating', why }. A group
  // with any undeclared part still fails, so a declaration never hides a missing bracket elsewhere.
  const levitating = (grp) => {
    const ws = grp.map((nm) => waivers.find((w) => w.check === 'floating' && w.ra.test(nm)));
    if (!ws.every(Boolean)) return false;
    ws.forEach((w) => w.used++);
    return true;
  };
  for (const grp0 of components(rest, boxes)) { const grp = solid(grp0); if (!grp.length || levitating(grp)) continue; add('floating', 'error', `not connected to the ground: ${grp.slice(0, 6).join(', ')}${grp.length > 6 ? ` (+${grp.length - 6})` : ''}. Add a support, bracket or mount.`, grp); }

  // 4. stability: the centre of mass must sit over the ground contact
  const base = []; let M = 0, cx = 0, cz = 0;
  rest.forEach((o, i) => {
    const v = volume(o); M += v; cx += o.c.x * v; cz += o.c.z * v;
    if (boxes[i].min[1] <= TOL) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      // footprint corners of a grounded box (its bottom face, approximated by its AABB)
      base.push([sx < 0 ? boxes[i].min[0] : boxes[i].max[0], sz < 0 ? boxes[i].min[2] : boxes[i].max[2]]);
    }
  });
  if (M > 0 && base.length) {
    const h = hull(base); const d = insideDistance(h, [cx / M, cz / M]);
    if (d < rules.comMarginBlocks) add('stability', 'error', `centre of mass (${(cx / M).toFixed(2)}, ${(cz / M).toFixed(2)}) is ${d < 0 ? 'outside' : 'at the edge of'} the ground contact: it would tip over. Widen the base or add legs.`);
  }

  // 5. footprint: everything inside the block grid it claims
  const anims = json.animations || [];
  const sampleTimes = (an, hz) => { const L = an.length || 0; const k = Math.max(1, Math.ceil(L * hz)); return Array.from({ length: k + 1 }, (_, i) => (i / k) * L); };
  const env = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  const grow = (B) => B.forEach((b) => { for (let k = 0; k < 3; k++) { env.min[k] = Math.min(env.min[k], b.min[k]); env.max[k] = Math.max(env.max[k], b.max[k]); } });
  grow(boxes);
  const out = new Map();
  const checkFoot = (O, B, t) => {
    if (!fp) return;
    const lim = { min: [-fp[0] / 2, 0, -fp[1] / 2], max: [fp[0] / 2, meta.height ?? Infinity, fp[1] / 2] };
    B.forEach((b, i) => {
      const over = [0, 1, 2].map((k) => Math.max(0, lim.min[k] - b.min[k], b.max[k] - lim.max[k]));
      const worst = Math.max(...over);
      const cur = out.get(O[i].name); if (worst > TOL && (!cur || worst > cur.worst + TOL)) out.set(O[i].name, { worst, t });
    });
  };
  checkFoot(rest, boxes, null);
  checkRelief({ rest, boxes, n, near, lightNames, rules, add, waivedOne });

  // 6. animation sweep: moving parts must not pass through anything, nor come loose.
  // A moving part inside a static one is a `clip` (press rod through the crown, 2026-12-18): only an explicit
  // motion waiver (`check: 'clip'` or `'sweep'`) allows it, because a rest-pose `overlap` waiver says nothing about
  // the travel. Samples: every 1/sweepHz s plus every keyframe time, so a step key between samples is seen too.
  const movers = new Set(sk.elements.map((e) => e.mover).filter(Boolean));
  const motionWaiver = (a, b) => waivers.find((w) => (w.check === 'clip' || w.check === 'sweep') && ((w.ra.test(a) && w.rb.test(b)) || (w.ra.test(b) && w.rb.test(a))));
  const keyTimes = (an) => Object.values(an.animators || {}).flatMap((x) => (x.keyframes || []).map((k) => Number(k.time))).filter((t) => t >= 0 && t <= (an.length || 0));
  for (const an of anims) {
    const hits = new Map();
    const uniform = sampleTimes(an, rules.sweepHz);
    const times = [...new Set([...uniform, ...keyTimes(an)].map((t) => +t.toFixed(6)))].sort((p, q) => p - q);
    for (const t of times) {
      poseAt(sk, Math.max(0, Math.min(t, (an.length || 0) - 1e-6)), an.name);
      const O = obbs(sk); const B = O.map(aabb); grow(B); checkFoot(O, B, t);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const mi = sk.elements[i].mover, mj = sk.elements[j].mover;
        if (mi === mj || (!mi && !mj)) continue; // no relative motion
        if (!near(i, j, B)) continue;
        const pen = sat(O[i], O[j]); if (pen <= EMBED) continue;
        const a = O[i].name, b = O[j].name;
        if (lightNames.has(a) || lightNames.has(b)) continue;
        if (stemOf(a) === stemOf(b) && a.includes('#')) continue;
        const clip = !mi || !mj;
        const w = clip ? motionWaiver(a, b) || declared(a, b) : waived(a, b, 'sweep') || waived(a, b, 'overlap') || declared(a, b); if (w) { w.used++; continue; }
        const key = `${a}|${b}`; const h = hits.get(key);
        if (!h || pen > h.pen) hits.set(key, { a, b, pen, t, first: h ? h.first : t, clip, moving: mi ? a : b, still: mi ? b : a });
      }
      if (Math.abs(t * rules.detachHz - Math.round(t * rules.detachHz)) < 1e-6) {
        for (const grp0 of components(O, B)) { const grp = solid(grp0); if (grp.length && !levitating(grp) && grp.some((nm) => sk.elements.find((e) => e.name === nm)?.mover)) {
          const key = `detach|${grp.join(',')}`;
          if (!hits.has(key)) hits.set(key, { detach: grp, t });
        } }
      }
    }
    for (const h of hits.values()) {
      if (h.detach) add('sweep', 'error', `${an.name}: ${h.detach.slice(0, 4).join(', ')} come loose at ${fmtT(h.t)} (no contact with the machine).`, h.detach, { t: h.t, anim: an.name });
      else if (h.clip) add('clip', 'error', `${an.name}: moving ${h.moving} passes through static ${h.still} (up to ${px(h.pen)} px at ${fmtT(h.t)}, first at ${fmtT(h.first)}). Move or cut the static part, or allow it with { a, b, check: 'clip', why } if it really runs through it (a rod in a bore).`, [h.a, h.b], { t: h.t, anim: an.name, depthPx: px(h.pen) });
      else add('sweep', 'error', `${an.name}: ${h.a} passes through ${h.b} (up to ${px(h.pen)} px at ${fmtT(h.t)}, first at ${fmtT(h.first)}).`, [h.a, h.b], { t: h.t, anim: an.name, depthPx: px(h.pen) });
    }
  }
  if (anims.length && !movers.size) add('sweep', 'warn', 'animations exist but no element is under an animated bone.');

  // thin moving parts (Brian, Nov 2026): a moving part thinner than minMovingPx reads as a wire. Prism slabs and
  // gear teeth are exempt: their compound (members turned about one shared origin) is the visible part.
  const same = (p, q) => p && q && p.every((v, k) => Math.abs(v - q[k]) < 1e-6);
  const sharedOrigin = (e) => sk.elements.some((o) => o !== e && stemOf(o.name) === stemOf(e.name) && same(o.el.origin, e.el.origin) && (o.el.rotation || e.el.rotation));
  for (let i = 0; i < n; i++) {
    const el = sk.elements[i]; if (!el.mover || sharedOrigin(el)) continue;
    const d = rest[i].e.map((v) => (v * 2) / PX).sort((a, b) => a - b), min = rules.minMovingPx ?? 2;
    const wire = d[1] < min, blade = d[0] < 1.5 && d[2] >= 4;
    if (!wire && !blade) continue;
    if (waivedOne(rest[i].name, 'thin')) continue;
    add('thin', 'warn', `${rest[i].name} moves and is ${d[0].toFixed(1)} x ${d[1].toFixed(1)} px in section: ${wire ? 'a wire' : 'a blade'}. Driving parts need ${min} px or more (3 px for cams, cranks, levers).`, [rest[i].name]);
  }

  // 6b. mechanics: cantilevers and seats, belts and gears, joint kinematics (tools/lint/mechanics.mjs)
  const mctx = { sk, json, meta, rest, boxes, rules, add, waivedOne, anims };
  checkCantilevers({ ...mctx, lightNames });
  checkBelts(mctx);
  checkKinematics(mctx);
  for (const [name, { worst, t }] of out) add('footprint', 'error', `${name} leaves the ${fp[0]}×${fp[1]}${meta.height ? `×${meta.height}` : ''} block grid by ${px(worst)} px${t !== null ? ` (during animation, ${fmtT(t)})` : ''}.`, [name]);
  if (fp && meta.height === undefined) add('meta', 'warn', 'arffornia.height is not set: the vertical size is not checked.');

  // 7. ports: on the boundary, centred on a block cell, with a collar element
  const ports = meta.ports || [];
  if (fp && !ports.length && meta.kind !== 'scenery') add('ports', 'warn', 'no ports declared: belts and pipes cannot be checked against this machine.');
  const FACE = { north: [2, -1], south: [2, 1], west: [0, -1], east: [0, 1], up: [1, 1], down: [1, -1] };
  for (const p of ports) {
    if (!fp || !FACE[p.face]) { add('ports', 'error', `port ${p.id}: unknown face ${p.face}.`); continue; }
    const [k, s] = FACE[p.face];
    const plane = k === 1 ? (s > 0 ? meta.height : 0) : s * fp[k === 0 ? 0 : 1] / 2;
    const cell = p.cell || [0, 0];
    // in-face axes: x/z faces use (other horizontal axis, y); up/down use (x, z)
    const centre = [0, 0, 0]; centre[k] = plane;
    const inPlane = k === 1 ? [0, 2] : [k === 0 ? 2 : 0, 1];
    inPlane.forEach((ax, q) => { centre[ax] = (ax === 1 ? 0 : -fp[ax === 0 ? 0 : 1] / 2) + cell[q] + 0.5; });
    const collar = rest.find((o) => o.name === `port_${p.id}` || o.name.startsWith(`port_${p.id}#`) || o.name.startsWith(`port_${p.id}_`));
    const whole = collar && rest.filter((o) => p.block && (o.name.startsWith(`port_${p.id}#`) || o.name.startsWith(`port_${p.id}_gear#`)));
    if (!collar) { add('ports', 'error', `port ${p.id} (${p.kind || 'item'}, ${p.face} [${cell}]) has no collar element named port_${p.id}.`); continue; }
    // the player's own port block stands in the wall (blockpart.mjs): the whole block is measured, not one collar
    const b = aabb(collar); for (const o of whole) { const q = aabb(o); b.min = b.min.map((v, i) => Math.min(v, q.min[i])); b.max = b.max.map((v, i) => Math.max(v, q.max[i])); }
    if (p.block && !hasBlock(p.block)) { add('ports', 'error', `port ${p.id}: no hand-placed block is called ${p.block}.`); continue; }
    const flush = s > 0 ? b.max[k] : b.min[k], inset = (plane - flush) * s;
    // a real block's front may lie a little behind its cell, and a lip that would leave the footprint is pulled in
    if (inset < -TOL * 5 || inset > (p.block ? rules.portBlockInsetPx * PX : TOL * 5)) add('ports', 'error', `port ${p.id}: collar is ${px(Math.abs(flush - plane))} px from the ${p.face} boundary; a neighbour's belt or pipe will not meet it.`, [collar.name]);
    const off = inPlane.map((ax) => (b.min[ax] + b.max[ax]) / 2 - centre[ax]);
    if (Math.max(...off.map(Math.abs)) > rules.portCentreTolPx * PX) add('ports', 'error', `port ${p.id}: collar centre is off the block cell centre by (${off.map(px).join(', ')}) px.`, [collar.name]);
    const size = inPlane.map((ax) => (b.max[ax] - b.min[ax]) / PX);
    if (Math.min(...size) < rules.portMinPx || Math.max(...size) > 16 + TOL) add('ports', 'error', `port ${p.id}: collar is ${size.map((v) => v.toFixed(1)).join('×')} px; ports are ${rules.portMinPx}-16 px so they read at a glance.`, [collar.name]);
  }

  // 8. texel density
  const res = json.resolution || { width: 16, height: 16 };
  const target = meta.texelsPerBlock || rules.texelsPerBlock;
  const dens = []; let bad = 0, warn = 0; const worstEl = new Map();
  for (const x of sk.elements) {
    const el = x.el; const sz = [0, 1, 2].map((k) => Math.abs(el.to[k] - el.from[k]) + 2 * (el.inflate || 0));
    const dims = { north: [0, 1], south: [0, 1], east: [2, 1], west: [2, 1], up: [0, 2], down: [0, 2] };
    for (const [fname, f] of Object.entries(el.faces || {})) {
      if (!f || f.texture === null || f.texture === undefined || !f.uv) continue;
      const tex = (json.textures || [])[Number(f.texture) || 0] || {};
      const sx = (tex.width || res.width) / (tex.uv_width || res.width), sy = (tex.height || res.height) / (tex.uv_height || res.height);
      let [w, h] = dims[fname].map((k) => sz[k]);
      if (f.rotation === 90 || f.rotation === 270) [w, h] = [h, w];
      if (w < rules.texelMinFacePx || h < rules.texelMinFacePx) continue;
      const du = Math.abs(f.uv[2] - f.uv[0]) * sx / (w / 16), dv = Math.abs(f.uv[3] - f.uv[1]) * sy / (h / 16);
      for (const d of [du, dv]) {
        dens.push(d); const r = d / target;
        if (r < 1 - rules.texelErr || r > 1 + rules.texelErr) { bad++; const cur = worstEl.get(el.name); if (!cur || Math.abs(Math.log(r)) > Math.abs(Math.log(cur))) worstEl.set(el.name, r); }
        else if (r < 1 - rules.texelWarn || r > 1 + rules.texelWarn) warn++;
      }
    }
  }
  dens.sort((a, b) => a - b);
  const med = dens.length ? dens[Math.floor(dens.length / 2)] : 0;
  if (bad) {
    const worst = [...worstEl.entries()].sort((a, b) => Math.abs(Math.log(b[1])) - Math.abs(Math.log(a[1]))).slice(0, 5);
    add('texel', 'error', `${bad} of ${dens.length} face axes are off ${target} px/block by more than ${rules.texelErr * 100}% (median ${med.toFixed(1)}). Worst: ${worst.map(([nm, r]) => `${nm} ${(r * target).toFixed(1)}`).join(', ')}.`, worst.map(([nm]) => nm));
  } else if (warn) add('texel', 'warn', `${warn} of ${dens.length} face axes are off ${target} px/block by more than ${rules.texelWarn * 100}%.`);

  // 8b. deploy (P6, Brian 2026-11-01): every multiblock machine from tier 2 unfolds, Oritech-style:
  // a `packaged` pose, a `deploy` animation (whose seams the kinematics check verifies), then idle/working
  const cells = fp ? fp[0] * fp[1] : 0;
  if (cells > 1 && meta.kind !== 'scenery') {
    if (typeof meta.tier !== 'number') add('deploy', 'warn', `arffornia.tier is not set: the deploy rule (multiblocks from tier ${rules.deployFromTier}) is not checked.`);
    else if (meta.tier >= rules.deployFromTier) {
      const has = (re) => anims.some((x) => re.test(x.name.split('.').pop()));
      if (!has(/^(packaged|folded|crated)/i)) add('deploy', 'error', `tier ${meta.tier} multiblock with no \`packaged\` animation: multiblocks from tier ${rules.deployFromTier} start packaged and deploy (P6).`);
      if (!has(/^(deploy|setup|assemble|unfold)/i)) add('deploy', 'error', `tier ${meta.tier} multiblock with no \`deploy\` animation: multiblocks from tier ${rules.deployFromTier} unfold when they form (P6).`);
    }
  }

  // 8b. texture density, for models that declare it (docs/TEXTURE-DENSITY.md)
  if (!meta.density && meta.kind === 'machine') add('density', 'warn', 'arffornia.density is not set: the texture is not checked against docs/TEXTURE-DENSITY.md. Every new machine declares `density: true`.');
  if (meta.density) {
    const d = density(json), top = rules.density;
    if (d.flat > top.flat) add('density', 'error', `${pct(d.flat)} of the texels lie in one-colour patches of more than 20 (max ${pct(top.flat)}): too smooth. Flattest: ${d.flattest.join(', ')}.`);
    if (d.repeat > top.repeat) add('density', 'error', `wide faces repeat themselves at ${pct(d.repeat)} (max ${pct(top.repeat)}): a wallpaper. Vary the tone, size or wear of each brick or plate.`);
    if (d.lone > top.lone) add('density', 'error', `${pct(d.lone)} of the texels stand alone (max ${pct(top.lone)}): noise. Group marks by two texels or more.`);
  }

  // 8c. the shared kit (docs/KIT.md): its rules bind a model as soon as it uses one part
  if (meta.kit) findings.push(...lintKit(json, rules, undefined, (w) => { const i = meta.lint?.allow?.indexOf(w) ?? -1; if (i >= 0) waivers[i].used++; else { const c = contacts.find((q) => q.from === w); if (c) c.used++; } }));
  else if (meta.density && meta.kind === 'machine') add('kit', 'warn', 'no part comes from the shared kit (docs/KIT.md), so its rules are not checked. See `node tools/lint/kit-report.mjs <file>`.');

  // 9. budget
  const facesDrawn = sk.elements.reduce((s, x) => s + Object.values(x.el.faces || {}).filter((f) => f && f.texture !== null && f.texture !== undefined).length, 0);
  const area = fp ? fp[0] * fp[1] : 1;
  const size = rules.budgets.find((b) => area <= b.maxArea) || rules.budgets[rules.budgets.length - 1], exception = rules.budgetExceptions?.[json.name], cls = exception ? { ...size, ...exception, name: json.name } : size;
  const texPx = (json.textures || []).reduce((s, t) => s + (t.width || res.width) * (t.height || res.height), 0);
  // the mod counts what the export holds: preview_* groups are review stand-ins that it leaves out
  const inPreview = (o) => { for (let n = o; n; n = n.parent) if (n.name?.startsWith('preview_')) return true; return false; };
  const cubes = sk.elements.filter((x) => !inPreview(x.obj)).length, body = json.outliner.some((c) => typeof c === 'string') ? 1 : 0, bones = [...sk.bones.values()].filter((g) => !inPreview(g)).length + body; // the export puts loose cubes in a bone of its own, `body`
  const stats = { elements: cubes, tris: facesDrawn * 2, bones, animatedBones: [...sk.animated].filter((n) => !inPreview(sk.bones.get(n))).length, texturePx: texPx, animations: anims.length, budgetClass: cls.name };
  const over = (val, max, what) => { if (val > max) add('budget', 'error', `${what} ${val} over the ${cls.name} budget (${max}).`); else if (val > max * 0.8) add('budget', 'warn', `${what} ${val} is above 80% of the ${cls.name} budget (${max}).`); };
  over(stats.tris, cls.tris, 'triangles'); over(stats.elements, cls.elements, 'cubes'); over(stats.bones, cls.bones, 'bones'); over(texPx, cls.texturePx, 'texture pixels');

  for (const w of waivers) if (!w.used) add('meta', 'warn', `waiver ${w.a} / ${w.b || '*'} matches nothing: remove it.`);
  for (const c of contacts) if (!c.used) add('meta', 'warn', `contact ${c.from.a} / ${c.from.b || '*'} matches nothing: remove it.`);
  stats.size = [0, 1, 2].map((k) => +(env.max[k] - env.min[k]).toFixed(3));
  stats.texelMedian = +med.toFixed(1);
  const gating = meta.status !== 'mock';
  const errors = findings.filter((f) => f.level === 'error').length, warnings = findings.filter((f) => f.level === 'warn').length;
  return { id, title: meta.title || id, status: meta.status || 'unknown', footprint: fp, height: meta.height, gating, pass: errors === 0, errors, warnings, stats, findings };
}

// Relief: a face of 3 blocks or more that nothing breaks along its length reads as a flat slab in
// clay, whatever its texture will be (space elevator P2 loop 3: legs, deck and core "with no feature", 4/10). Along
// each long axis of a drawn face, a stretch is featured where another part sits on the face, stands within a few px
// of it or covers it; the longest bare stretch must stay under `reliefRunPx`. Faces narrower than `reliefMinFacePx`
// (posts, braces, rails) are lines, and faces pointing down are rarely seen: both are skipped. A warning here, so models
// made before the rule keep passing `npm run lint`; the phase runner makes it an error from P2 (tools/pix/phase.mjs).
export function checkRelief({ rest, boxes, n, near, lightNames, rules, add, waivedOne }) {
  const RUN = (rules.reliefRunPx ?? 48) * PX, MINW = (rules.reliefMinFacePx ?? 8) * PX, STEP = 2 * PX;
  const REACH = [0.5, 1.5, 2.5, 3.5].map((v) => v * PX);
  const inside = (o, p) => { const d = p.clone().sub(o.c); return Math.abs(d.dot(o.u[0])) <= o.e[0] + TOL && Math.abs(d.dot(o.u[1])) <= o.e[1] + TOL && Math.abs(d.dot(o.u[2])) <= o.e[2] + TOL; };
  const byStem = new Map();
  for (let i = 0; i < n; i++) {
    const o = rest[i], el = o.x.el;
    if (lightNames.has(o.name)) continue;
    let nb = null;
    for (const f of faces(o)) {
      if (f.n.y < -0.7) continue;
      const fc = el.faces && el.faces[f.name];
      if (!fc || fc.texture === null || fc.texture === undefined) continue;
      if (2 * Math.min(f.hu, f.hv) < MINW - TOL || 2 * Math.max(f.hu, f.hv) <= RUN + TOL) continue;
      nb ||= rest.filter((q, j) => j !== i && !lightNames.has(q.name) && near(i, j, boxes, 4 * PX));
      for (const [ax, h, ox, oh] of [[f.u, f.hu, f.v, f.hv], [f.v, f.hv, f.u, f.hu]]) {
        if (2 * h <= RUN + TOL) continue;
        // samples stay 1 px inside the face: a wider part stacked on its edge (a cap, a band) does not break the run
        const hi = h - PX, ohi = oh - PX, nu = Math.ceil((2 * hi) / STEP), nv = Math.max(1, Math.ceil((2 * ohi) / STEP));
        let start = null, worst = 0;
        for (let a = 0; a <= nu; a++) {
          const s = -hi + (2 * hi * a) / nu;
          let hit = false;
          for (let b = 0; b <= nv && !hit; b++) {
            const p = f.c.clone().addScaledVector(ax, s).addScaledVector(ox, -ohi + (2 * ohi * b) / nv);
            hit = REACH.some((r) => { const q = p.clone().addScaledVector(f.n, r); return nb.some((x) => inside(x, q)); });
          }
          // a bare run spans from the last hit before it to the first hit after it (or the face edge), not sample to sample
          if (hit) { if (start !== null) worst = Math.max(worst, s - start); start = null; } else if (start === null) start = a === 0 ? -h : s - (2 * hi) / nu;
        }
        if (start !== null) worst = Math.max(worst, h - start);
        if (worst <= RUN + TOL) continue;
        const stem = stemOf(o.name), cur = byStem.get(stem);
        if (!cur || worst > cur.worst) byStem.set(stem, { worst, part: o.name, face: f.name, parts: [...new Set([...(cur ? cur.parts : []), o.name])] });
        else if (!cur.parts.includes(o.name)) cur.parts.push(o.name);
      }
    }
  }
  for (const [stem, r] of byStem) {
    if (waivedOne(r.part, 'relief')) continue;
    add('relief', 'warn', `${r.part} ${r.face} face runs ${px(r.worst)} px with nothing on it (max ${rules.reliefRunPx ?? 48} px): break it with a band, rib, step, bracket, pipe or panel${r.parts.length > 1 ? ` (${r.parts.length} parts of ${stem})` : ''}.`, [...new Set(r.parts)].slice(0, 8), { runPx: px(r.worst) });
  }
}
