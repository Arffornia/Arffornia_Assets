// The hero's 3D layers: every model of a factory.js scene (room blocks, machine, arms, conveyors, placed blocks,
// belt items) in one three.js scene, seen through an orthographic camera that matches factory.js projector()
// exactly, with Minecraft's face shading. One depth buffer for everything, so an arm's claw over a chest, a
// barrel in front of an arm's base or an item under a loader are always drawn in the right order.
import * as THREE from 'three';
import { buildModel, pose } from '../../../render/bbmodel.js';

// Minecraft's block shading: no tone mapping, no specular, each face lit by its direction only (top 100 %,
// north/south 80 %, east/west 60 %, bottom 50 % of the texture colour), so the machine and the parts sit among
// vanilla blocks. An ambient term plus one light per axis; three's lights deliver intensity / pi to a Lambert surface.
const SHADE = { up: 1, ns: 0.8, ew: 0.6, down: 0.5 }, GLOW = 1.2;
function lights(tint = '#ffffff') {
  const lin = (v) => Math.PI * Math.pow(v, 2.2); const a = lin(SHADE.down);
  const dir = (x, y, z, v) => { const l = new THREE.DirectionalLight(tint, lin(v) - a); l.position.set(x, y, z); return l; };
  return [new THREE.AmbientLight(tint, a), dir(0, 1, 0, SHADE.up), dir(0, 0, 1, SHADE.ns), dir(0, 0, -1, SHADE.ns), dir(1, 0, 0, SHADE.ew), dir(-1, 0, 0, SHADE.ew)];
}

const ROOT = new URL('../../../', import.meta.url);
const PARTS = new URL('scenes/website-hero/parts/', ROOT), BLOCKS = new URL('scenes/website-hero/blocks/', ROOT);
const getJson = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`missing model ${url}`); return r.json(); };

window.HERO3D = async function create(F, V6, comp, [W, H], tint) {
  const { P, U } = F.projector(V6, comp, [W, H]);
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(W, H, false); R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.SRGBColorSpace; R.setClearColor(0x000000, 0);

  // projector(): screen x = X0 + (x - y) * A, screen y = Y0 + (x + y) * B - z * Hz around the anchor `at`, with
  // A = U / sqrt 2 and B = A sin(pitch). An orthographic camera at yaw 45 deg and pitch C.PITCH with a view U px
  // per block gives the same map; the offset puts the anchor where projector() puts it.
  const f = V6.frames[comp]; const [ax, ay, az] = f.at;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  const pitch = F.C.PITCH; const dir = new THREE.Vector3(Math.SQRT1_2 * Math.cos(pitch), Math.sin(pitch), Math.SQRT1_2 * Math.cos(pitch));
  const target = new THREE.Vector3(ax, az, ay);
  cam.position.copy(target).addScaledVector(dir, 100); cam.up.set(0, 1, 0); cam.lookAt(target);
  const wb = W / U, hb = H / U, [X0, Y0] = P(ax, ay, az);
  const ox = X0 / W * wb, oy = Y0 / H * hb; // anchor in blocks from the top-left corner
  cam.left = -ox; cam.right = wb - ox; cam.top = oy; cam.bottom = oy - hb; cam.updateProjectionMatrix();

  const cache = new Map();
  const model = async (url) => {
    if (!cache.has(url)) cache.set(url, getJson(url));
    const json = await cache.get(url); const a = json.arffornia || {};
    const m = await buildModel(json, { emissive: a.emissive !== false });
    m.root.traverse((n) => { if (n.material) [].concat(n.material).forEach((mm) => {
      mm.metalness = 0; mm.roughness = 1; if (mm.emissiveMap) mm.emissiveIntensity = GLOW;
      if (a.cutout) { mm.alphaTest = 0.1; mm.needsUpdate = true; } // Minecraft's cutout threshold: lantern frame, tank windows
    }); });
    return m;
  };
  const place = (m, x, y, z = 0, yaw = 0) => { m.root.position.set(x, z, y); m.root.rotation.y = -yaw * Math.PI / 180; return m; };
  const layer = () => { const s = new THREE.Scene(); s.add(...lights(tint)); return s; };

  // the room: floor and walls, still, drawn once
  const floor = layer(), walls = layer();
  for (const b of F.placed(V6)) {
    if (!b.floor && !b.wall) continue;
    const m = await model(new URL(`${b.block}.bbmodel`, BLOCKS)); place(m, b.at[0] + 0.5, b.at[1] + 0.5, b.at[2]);
    (b.floor ? floor : walls).add(m.root);
  }

  // everything else
  const objects = layer(); const moving = [];
  const M = V6.machine; const machine = place(await model(new URL(M.model, ROOT)), M.center[0], M.center[1], 0, M.yaw);
  objects.add(machine.root); moving.push((T) => loop(machine, T));
  for (const b of V6.blocks) { const m = await model(new URL(`${b.block}.bbmodel`, BLOCKS)); objects.add(place(m, b.at[0] + 0.5, b.at[1] + 0.5, b.at[2] || 0).root); }
  const items = [];
  for (const ln of V6.lines) {
    for (const A of [ln.arm, ln.next]) if (A) { const m = place(await model(new URL(`${A.seq}.bbmodel`, PARTS)), A.at[0] + 0.5, A.at[1] + 0.5); objects.add(m.root); moving.push((T) => loop(m, T + A.off)); }
    for (const c of ln.cells) { const m = place(await model(new URL(`conv_${c.kind}.bbmodel`, PARTS)), c.x + 0.5, c.y + 0.5); objects.add(m.root); moving.push((T) => loop(m, T)); }
    const pool = [];
    for (let k = 0; k < F.C.L / F.C.ARM_T; k++) {
      const m = await model(new URL(`item_${ln.item}.bbmodel`, BLOCKS));
      m.root.traverse((n) => { if (n.material) n.material = [].concat(n.material).map((mm) => mm.clone()); });
      m.root.visible = false; objects.add(m.root); pool.push(m);
    }
    items.push((T) => {
      const at = F.beltItems(ln, T); pool.forEach((m, i) => {
        const it = at[i]; m.root.visible = !!it; if (!it) return;
        place(m, it.x, it.y, F.C.BELT_SURFACE);
        m.root.traverse((n) => { if (n.material) [].concat(n.material).forEach((mm) => { mm.transparent = it.alpha < 1; mm.opacity = it.alpha; }); });
      });
    });
  }

  const loop = (m, T) => { const an = (m.json.animations || []).find((a) => a.name === 'working'); if (an) pose(m, ((T % an.length) + an.length) % an.length, 'working'); };
  const shot = (scene) => { R.clear(); R.render(scene, cam); return canvas; };
  return {
    floor: () => shot(floor),
    walls: () => shot(walls),
    objects: (T) => { moving.forEach((g) => g(T)); items.forEach((g) => g(T)); return shot(objects); },
  };
};
