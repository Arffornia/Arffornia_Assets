// The seam between file formats and the viewer. A loader takes a file name and its raw content and returns an asset:
//   { root, size: [x, y, z] in blocks, clips: [{ name, length, loop, fps }], pose(clipName, t), movingParts(clipName),
//     fx: [emitter], hero: { yaw, pitch, time }, partCount, dispose() }
// The machine stands on y = 0, centred on x and z, front towards +z. README.md lists what else a new format needs.
import * as THREE from 'three';
import { buildModel, pose } from '../../../render/bbmodel.js';

const GLASS = new THREE.Color('#cfe6ee');

// A bone held in one pose by equal keyframes is animated in the file but does not move.
export function movingBones(animation) {
  return Object.values(animation?.animators || {}).filter(({ keyframes = [] }) => {
    const values = {};
    for (const { channel, data_points: points } of keyframes) for (const { x, y, z } of points) (values[channel] ||= new Set()).add([x, y, z].map(Number).join());
    return Object.values(values).some((distinct) => distinct.size > 1);
  }).map((animator) => animator.name);
}

const isPeriod = (period) => Array.isArray(period) && period.length === 2 && period.every(Number.isFinite) && period[0] <= period[1];

export function readEffects(effects = []) {
  return effects.map((effect) => {
    if (effect.at?.length !== 3 || !effect.at.every(Number.isFinite)) throw new Error(`Effet « ${effect.id || effect.kind} » sans position valide.`);
    if (effect.when != null && !(Array.isArray(effect.when) && effect.when.every(isPeriod))) throw new Error(`Effet « ${effect.id || effect.kind} » : « when » doit être une liste de périodes [début, fin].`);
    return { ...effect, clips: [effect.clips ?? effect.anims ?? effect.clip ?? effect.anim ?? []].flat() };
  });
}

async function loadBlockbench(json) {
  const fx = readEffects(json.arffornia?.fx);
  const model = await buildModel(json, { emissive: false, material: { roughness: 0.95, metalness: 0 } });
  const info = json.arffornia || {};
  model.root.traverse((node) => {
    if (!node.isMesh) return;
    for (const material of [].concat(node.material)) if (material.transparent) { material.opacity = 0.25; material.color = GLASS; }
  });
  const clips = (json.animations || []).map((a) => ({ name: a.name, length: a.length || 1, loop: a.loop === 'loop', fps: a.snapping || 20 }));
  const [width, depth] = info.footprint || boundsOf(model.root);
  const hero = info.hero || {};
  return {
    root: model.root,
    size: [width, info.height || Math.ceil(new THREE.Box3().setFromObject(model.root).max.y), depth],
    clips,
    pose: (clip, t) => pose(model, t, clip),
    movingParts: (clip) => {
      const animation = (json.animations || []).find((a) => a.name === clip);
      return movingBones(animation).map((name) => model.bones.get(name)).filter(Boolean);
    },
    fx,
    hero: { yaw: hero.yaw ?? 30, pitch: hero.pitch ?? 25, time: info.shots?.[hero.shot ?? 0] ?? 0.5 },
    partCount: (json.elements || []).length,
    dispose: () => disposeTree(model.root),
  };
}

function boundsOf(root) {
  const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3());
  return [Math.ceil(size.x), Math.ceil(size.z)];
}

export function disposeTree(root) {
  root.traverse((node) => {
    node.geometry?.dispose();
    for (const material of [].concat(node.material || [])) { material.map?.dispose(); material.dispose(); }
  });
}

const LOADERS = {
  json: { read: (response) => response.json(), load: loadBlockbench },
  bbmodel: { read: (response) => response.json(), load: loadBlockbench },
};

const contents = new Map();

// In the single-page build each model sits in the page as a JSON script; on the self-hosted site it is a file in models/.
function readContent(file, loader) {
  const embedded = document.getElementById(`model:${file}`);
  if (embedded) return JSON.parse(embedded.textContent);
  return fetch(`models/${file}`).then((response) => {
    if (!response.ok) throw new Error(`models/${file} : ${response.status}`);
    return loader.read(response);
  });
}

export async function loadAsset(file) {
  const loader = LOADERS[file.split('.').pop().toLowerCase()];
  if (!loader) throw new Error(`Format non pris en charge : ${file}`);
  if (!contents.has(file)) contents.set(file, readContent(file, loader));
  try { return await loader.load(await contents.get(file)); } catch (error) { contents.delete(file); throw error; }
}

export async function loadCatalogue() {
  const embedded = document.getElementById('catalogue');
  if (embedded) return JSON.parse(embedded.textContent);
  const response = await fetch('catalogue.json');
  if (!response.ok) throw new Error(`catalogue.json : ${response.status}`);
  return response.json();
}
