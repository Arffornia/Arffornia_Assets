// .bbmodel to three.js, one mesh per bone and per surface class, so a whole tower is a few dozen draws.
import * as THREE from 'three';
const RAD = Math.PI / 180, F = {
  south: (a, b) => [[a[0], b[1], b[2]], [b[0], b[1], b[2]], [a[0], a[1], b[2]], [b[0], a[1], b[2]]], north: (a, b) => [[b[0], b[1], a[2]], [a[0], b[1], a[2]], [b[0], a[1], a[2]], [a[0], a[1], a[2]]],
  east: (a, b) => [[b[0], b[1], b[2]], [b[0], b[1], a[2]], [b[0], a[1], b[2]], [b[0], a[1], a[2]]], west: (a, b) => [[a[0], b[1], a[2]], [a[0], b[1], b[2]], [a[0], a[1], a[2]], [a[0], a[1], b[2]]],
  up: (a, b) => [[a[0], b[1], a[2]], [b[0], b[1], a[2]], [a[0], b[1], b[2]], [b[0], b[1], b[2]]], down: (a, b) => [[a[0], a[1], b[2]], [b[0], a[1], b[2]], [a[0], a[1], a[2]], [b[0], a[1], a[2]]] };
const FI = ['north', 'south', 'east', 'west', 'up', 'down'], klass = (n) => (/^lit_/.test(n) ? 'lit_' + n.slice(4).replace(/[-\d_].*/, '') : /^frost_/.test(n) ? 'frost' : /^soot_/.test(n) ? 'soot' : 'solid');
export async function atlas(json) {
  const img = new Image(); img.src = json.textures[0].source; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.anisotropy = 4;
  return { canvas: c, ctx: x, base: x.getImageData(0, 0, c.width, c.height), tex: t };
}
// Bones that ever move, scale or come with a level. Everything else is melted into its parent: one static mesh for the whole fixed part.
const MOVES = /^(ship|booster_|sg_|nm_|bell[13]$|b[xt]_|gridfin|gf_yaw|flap_[lr]$|door_|load\d|badge|mark|soot|frost|hold\d|tw_top|bay\d|carriage|arms$|arm_[lr]$|fore_|head_|jaw_|finger_|claw_|counterweight|winch$|cable|tl_on|cd_on|slew|boom|trolley|hang|rope|hook|sling|hose_|lever|stand\d|pal\d|unit|cur\d|in_|plot_|yard|wheel|pinion|portk|bst|fl_m|mv_)/;
// of those, the ones that only wait for a level and then stay where they are
export const SITE = /^(bst|bay\d|tw_top|in_|plot_|yard|stand\d)/;
export function buildModel(json, tex) {
  json.elements.forEach((e, i) => { e.at = i; });
  const W = json.resolution.width, H = json.resolution.height, by = new Map(json.elements.map((e) => [e.uuid, e])), root = new THREE.Group(), bones = new Map(), lits = [], frosts = [], marks = [];
  const solid = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.4 }), all = new Map(); let quads = 0;
  const cut = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.4 });
  const add = (el, origin, M, into, home) => {
    const k = klass(el.name), g = into.get(k) || into.set(k, { p: [], n: [], u: [], i: [], q: [], name: k }).get(k), R = new THREE.Matrix4(), o = el.origin || origin; R.makeTranslation(...o); if (el.rotation) R.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...el.rotation.map((v) => v * RAD), 'ZYX'))); R.multiply(new THREE.Matrix4().makeTranslation(-o[0], -o[1], -o[2])).premultiply(M);
    if (/^lit_(yard|stand)/.test(el.name)) marks.push({ bone: home, at: new THREE.Vector3(...el.from.map((v, i) => (v + el.to[i]) / 2)).applyMatrix4(R) });
    for (const [f, fn] of Object.entries(F)) { const q = el.faces?.[f]; if (!q || q.texture === null || q.texture === undefined) continue; const c = fn(el.from, el.to).map((v) => new THREE.Vector3(...v).applyMatrix4(R)), n = c[2].clone().sub(c[0]).cross(c[1].clone().sub(c[0])).normalize(), [a, b, d, e] = q.uv, s = g.p.length / 3, uv = [a / W, 1 - b / H, d / W, 1 - b / H, a / W, 1 - e / H, d / W, 1 - e / H]; quads++;
      for (const v of c) { g.p.push(v.x, v.y, v.z); g.n.push(n.x, n.y, n.z); } g.u.push(...uv); const id = el.at * 6 + FI.indexOf(f) + 1; g.q.push(id, id, id, id); g.i.push(s, s + 2, s + 1, s + 1, s + 2, s + 3); }
  };
  const flush = (into, parent) => { for (const [k, g] of into) { if (!g.p.length) continue; const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); ge.setIndex(g.i); if (window.SHOT) ge.setAttribute('qid', new THREE.Float32BufferAttribute(g.q, 1)); const lit = k.startsWith('lit_'), m = new THREE.Mesh(ge, lit ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : solid); m.name = k; m.castShadow = !lit && k === 'solid'; m.receiveShadow = !lit; m.customDepthMaterial = cut; if (lit) lits.push(m); if (k === 'frost' || k === 'soot') { m.material = solid.clone(); m.material.polygonOffset = true; m.material.polygonOffsetFactor = -1; m.material.polygonOffsetUnits = -1; } if (k === 'frost') frosts.push(m); parent.add(m); } };
  const walk = (nodes, parent, o, M, into, home) => { for (const n of nodes) { if (typeof n === 'string') { const e = by.get(n); if (e && e.visibility !== false) add(e, o, M, into, home); continue; }
    const O = n.origin || [0, 0, 0]; if (!MOVES.test(n.name)) { const m = M.clone().multiply(new THREE.Matrix4().makeTranslation(...O)); if (n.rotation) m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...n.rotation.map((v) => v * RAD), 'ZYX'))); m.multiply(new THREE.Matrix4().makeTranslation(-O[0], -O[1], -O[2])); if (n.children.some((c) => typeof c !== 'string' && MOVES.test(c.name)) && n.rotation?.some((v) => v)) throw new Error(`${n.name} turns and holds a moving bone`); walk(n.children, parent, o, m, into, home); continue; }
    const g = new THREE.Group(); g.name = n.name; g.position.set((O[0] - o[0]) / 16, (O[1] - o[1]) / 16, (O[2] - o[2]) / 16); g.rotation.order = 'ZYX'; if (n.rotation) g.rotation.set(...n.rotation.map((v) => v * RAD), 'ZYX'); g.userData.rest = { p: g.position.clone(), r: g.rotation.clone() }; bones.set(n.name, g); const mine = new Map(); walk(n.children, g, O, new THREE.Matrix4().makeScale(1 / 16, 1 / 16, 1 / 16).multiply(new THREE.Matrix4().makeTranslation(-O[0], -O[1], -O[2])), mine, n.name); flush(mine, g); parent.add(g); } };
  const top = new Map(); walk(json.outliner, root, [0, 0, 0], new THREE.Matrix4().makeScale(1 / 16, 1 / 16, 1 / 16), top); flush(top, root); void all;
  // frost: the texture hangs from the filling level, the shell is cut under it
  for (const m of frosts) { const p = m.geometry.attributes.position, u = m.geometry.attributes.uv; m.userData = { y: [...Array(p.count)].map((_, i) => p.getY(i)), v: [...Array(p.count)].map((_, i) => u.getY(i)) }; const y0 = Math.min(...m.userData.y), y1 = Math.max(...m.userData.y); m.userData.level = (f) => { m.visible = f > 0.01; if (!m.visible || m.userData.f === f) return; m.userData.f = f; const d = m.userData, top = y0 + (y1 - y0) * f; for (let q = 0; q < p.count; q += 4) { p.setY(q, top); p.setY(q + 1, top); u.setY(q + 2, d.v[q] + (d.v[q + 2] - d.v[q]) * f); u.setY(q + 3, d.v[q] + (d.v[q + 2] - d.v[q]) * f); } p.needsUpdate = u.needsUpdate = true; }; m.frustumCulled = false; }
  for (const m of marks) m.bone = bones.get(m.bone) || root; return { root, bones, lits, frosts, solid, quads, marks };
}
export function applyPose(model, bones) {
  for (const [k, g] of model.bones) { const r = g.userData.rest, t = bones[k] || {}; const p = t.p || [0, 0, 0], a = t.r || [0, 0, 0], s = t.s || [1, 1, 1]; g.position.set(r.p.x + p[0] / 16, r.p.y + p[1] / 16, r.p.z + p[2] / 16); g.rotation.set(r.r.x + a[0] * RAD, r.r.y + a[1] * RAD, r.r.z + a[2] * RAD, 'ZYX'); g.visible = s[0] > 0.001; if (g.visible) g.scale.set(...s); }
}
