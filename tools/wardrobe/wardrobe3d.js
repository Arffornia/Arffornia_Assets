// Three.js side of the wardrobe: the player rig (from rig.mjs, the same boxes and poses the lint checks), worn
// items mounted on their anchor part, pets beside the player. Used by the headless stage (stage.js) and the
// gallery page (gallery.mjs copies this file and rewrites its imports).
import * as THREE from 'three';
import { buildModel, pose, loadImage } from '../../render/bbmodel.js';
import { parts, posed, ANCHORS } from './rig.mjs';

const PX = 1 / 16;
const deg = THREE.MathUtils.degToRad;

// A neutral Arffornia station worker (not a Mojang skin): plum overalls with an orange band, gunmetal trousers.
const SKIN = { skin: '#c98e66', skinDark: '#a8714f', hair: '#3d2f4e', suit: '#54456a', suitDark: '#3d2f4e', band: '#e57c32', trousers: '#323a44', boots: '#14171c', eye: '#3cc4b4', white: '#ece6f5' };
function canvasTex(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); paint(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t;
}
const fill = (col) => (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); };
// one material per box face, three.js order: +x, -x, +y, -y, +z (back), -z (front)
function faceMaterials(name, size) {
  const [w, h, d] = size; const M = (paint, fw, fh) => new THREE.MeshStandardMaterial({ map: canvasTex(fw, fh, paint), roughness: 0.85 });
  const side = (p) => M(p, d, h), front = (p) => M(p, w, h), top = (p) => M(p, w, d);
  if (name === 'head') {
    const hairSide = (x, W, H) => { fill(SKIN.skin)(x, W, H); x.fillStyle = SKIN.hair; x.fillRect(0, 0, W, 2); x.fillRect(W - 3, 0, 3, 5); };
    const face = (x, W, H) => { fill(SKIN.skin)(x, W, H); x.fillStyle = SKIN.hair; x.fillRect(0, 0, W, 2); x.fillStyle = SKIN.white; x.fillRect(1, 4, 2, 1); x.fillRect(5, 4, 2, 1); x.fillStyle = SKIN.eye; x.fillRect(2, 4, 1, 1); x.fillRect(5, 4, 1, 1); x.fillStyle = SKIN.skinDark; x.fillRect(3, 6, 2, 1); };
    return [side(hairSide), side((x, W, H) => { hairSide(x, W, H); }), top(fill(SKIN.hair)), top(fill(SKIN.skinDark)), front(fill(SKIN.hair)), front(face)];
  }
  if (name === 'body') {
    const suit = (x, W, H) => { fill(SKIN.suit)(x, W, H); x.fillStyle = SKIN.band; x.fillRect(0, 7, W, 1); x.fillStyle = SKIN.suitDark; x.fillRect(0, H - 1, W, 1); };
    const chest = (x, W, H) => { suit(x, W, H); x.fillStyle = SKIN.skin; x.fillRect(2, 0, W - 4, 1); };
    return [side(suit), side(suit), top(fill(SKIN.suit)), top(fill(SKIN.suitDark)), front(suit), front(chest)];
  }
  if (name.endsWith('arm')) {
    const sleeve = (x, W, H) => { fill(SKIN.suit)(x, W, H); x.fillStyle = SKIN.band; x.fillRect(0, 3, W, 1); x.fillStyle = SKIN.skin; x.fillRect(0, H - 3, W, 3); };
    return [side(sleeve), side(sleeve), top(fill(SKIN.suit)), top(fill(SKIN.skinDark)), front(sleeve), front(sleeve)];
  }
  const leg = (x, W, H) => { fill(SKIN.trousers)(x, W, H); x.fillStyle = SKIN.boots; x.fillRect(0, H - 3, W, 3); };
  return [side(leg), side(leg), top(fill(SKIN.trousers)), top(fill(SKIN.boots)), front(leg), front(leg)];
}

export function buildRig(variant = 'wide') {
  const root = new THREE.Group(); root.name = 'rig'; const groups = {};
  for (const [name, p] of Object.entries(parts(variant))) {
    const g = new THREE.Group(); g.name = name;
    const size = p.to.map((v, i) => v - p.from[i]);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0] * PX, size[1] * PX, size[2] * PX), faceMaterials(name, size));
    mesh.position.set(((p.from[0] + p.to[0]) / 2 - p.pivot[0]) * PX, ((p.from[1] + p.to[1]) / 2 - p.pivot[1]) * PX, ((p.from[2] + p.to[2]) / 2 - p.pivot[2]) * PX);
    mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); root.add(g); groups[name] = g;
  }
  const rig = { root, groups, variant };
  setPose(rig, 'idle');
  return rig;
}

export function setPose(rig, name) {
  const P = posed(name, rig.variant);
  for (const [part, p] of Object.entries(P)) {
    const g = rig.groups[part]; g.position.set(p.pivot[0] * PX, p.pivot[1] * PX, p.pivot[2] * PX);
    g.rotation.set(deg(p.rot[0]), deg(p.rot[1]), deg(p.rot[2]), 'ZYX');
  }
}

// a cosmetic or pet from its .bbmodel json and glowmask (data URL or path)
export async function loadItem(json, glowSrc, o = {}) {
  const model = await buildModel(json, { emissive: false, material: { roughness: 0.72, metalness: 0.0, alphaTest: 0.5 } });
  const glow = glowSrc ? await loadImage(glowSrc) : null;
  model.root.traverse((n) => {
    if (!n.isMesh) return; n.castShadow = true; n.receiveShadow = true;
    if (glow) for (const mm of [].concat(n.material)) {
      const t = new THREE.Texture(glow); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
      mm.emissiveMap = t; mm.emissive = new THREE.Color(1, 1, 1); mm.emissiveIntensity = o.glow ?? 1.8;
    }
  });
  const meta = json.arffornia || {};
  const holder = new THREE.Group(); holder.add(model.root);
  return { json, model, holder, kind: meta.kind, slot: meta.kind === 'pet' ? 'pet' : meta.slot, anim: (json.animations || [])[0]?.name, meta };
}

// Worn items follow their anchor part (the model is authored in player space: shift by the part's rest pivot).
// Pets stand beside the player (o.petAt, px) or alone at the origin.
export function mount(rig, item, o = {}) {
  if (item.kind === 'cosmetic') {
    const anchor = ANCHORS[item.slot];
    if (anchor) {
      const p = parts(rig.variant)[anchor].pivot; item.holder.position.set(-p[0] * PX, -p[1] * PX, -p[2] * PX);
      rig.groups[anchor].add(item.holder);
    } else rig.root.add(item.holder);
  } else {
    const at = o.petAt || [0, 0, 0]; item.holder.position.set(at[0] * PX, at[1] * PX, at[2] * PX);
    item.holder.rotation.y = deg(o.petYaw || 0);
    (o.scene || rig.root).add(item.holder);
  }
}

export function animate(item, t, animName) {
  pose(item.model, t, animName || item.anim);
}

export const animLengthOf = (item, name) => ((item.json.animations || []).find((a) => a.name === (name || item.anim)) || {}).length || 1;
