import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createFx } from './fx.js';

const RAD = Math.PI / 180;
const SPREAD = 0.9;
const BACKDROP = '#a7a3b4';
export const VIEWS = { trois: null, face: [0, 6], cote: [90, 6], dos: [180, 6], dessus: [0, 86] };

function floorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d');
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const u = x % 16, v = y % 16, dark = ((x >> 4) + (y >> 4)) % 2;
    const tone = (dark ? 120 : 111) + (u === 0 || v === 0 ? -10 : u === 15 || v === 15 ? 6 : 0);
    ctx.fillStyle = `rgb(${tone},${tone - 3},${tone + 9})`;
    ctx.fillRect(x, y, 1, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(60, 60);
  texture.anisotropy = 8;
  return texture;
}

function mannequin() {
  const group = new THREE.Group();
  const box = (w, h, d, x, y, z, colour) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: colour, roughness: 1 }));
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  };
  box(0.45, 0.45, 0.45, 0, 1.575, 0, '#e4ddec');
  box(0.47, 0.13, 0.47, 0, 1.75, 0, '#40305a');
  box(0.45, 0.675, 0.225, 0, 1.0125, 0, '#6d4f8f');
  for (const side of [-1, 1]) {
    box(0.22, 0.675, 0.225, side * 0.3375, 1.0125, 0, '#cfc5da');
    box(0.22, 0.675, 0.225, side * 0.1135, 0.3375, 0, '#40305a');
    box(0.1, 0.055, 0.01, side * 0.11, 1.56, 0.228, '#40305a');
  }
  return group;
}

function blockGrid([w, h, d]) {
  const points = [];
  const line = (...p) => points.push(...p);
  for (let x = 0; x <= w; x++) for (const z of [0, d]) line(x, 0, z, x, h, z);
  for (let z = 1; z < d; z++) for (const x of [0, w]) line(x, 0, z, x, h, z);
  for (let y = 0; y <= h; y++) line(0, y, 0, w, y, 0, 0, y, d, w, y, d, 0, y, 0, 0, y, d, w, y, 0, w, y, d);
  const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: '#2b1d3d', transparent: true, opacity: 0.75 }));
  lines.position.set(-w / 2, 0.002, -d / 2);
  return lines;
}

export class Stage {
  constructor(canvas, { interactive = true, shadowSize = 2048 } = {}) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !interactive });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(BACKDROP);
    this.scene.fog = new THREE.Fog(BACKDROP, 16, 44);
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
    this.target = new THREE.Vector3();
    this.options = { player: true, wire: false, grid: false, explode: 0 };
    this.dirty = true;

    this.scene.add(new THREE.HemisphereLight('#e6e6f6', '#6f625c', 1.9));
    const sun = new THREE.DirectionalLight('#fff0dc', 2.6);
    sun.position.set(-7, 17, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 50 });
    this.scene.add(sun);

    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 1 }));
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    this.scene.add(this.floor);
    this.player = mannequin();
    this.scene.add(this.player);

    if (interactive) {
      this.controls = new OrbitControls(this.camera, canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.12;
      this.controls.maxPolarAngle = 1.55;
      this.controls.minDistance = 1.5;
      this.controls.maxDistance = 30;
      this.target = this.controls.target;
      this.controls.addEventListener('change', () => { this.dirty = true; });
    }
  }

  setAsset(asset) {
    this.clear();
    this.asset = asset;
    this.group = new THREE.Group();
    this.fx = createFx(asset.fx);
    asset.root.traverse((node) => {
      if (!node.isMesh) return;
      node.castShadow = ![].concat(node.material).some((m) => m.transparent);
      node.receiveShadow = true;
    });
    this.grid = blockGrid(asset.size);
    this.group.add(asset.root, this.fx.group, this.grid);
    this.scene.add(this.group);
    const [w, , d] = asset.size;
    this.floor.position.set((w % 2) / 2, -0.002, (d % 2) / 2);
    this.player.rotation.y = 0.35;

    asset.pose(asset.clips[0]?.name, 0);
    this.parts = asset.root.children.map((part) => ({
      part, moves: Boolean(part.userData.rest), base: part.position.clone(),
      away: new THREE.Box3().setFromObject(part).getCenter(new THREE.Vector3()),
    }));
    this.edges = null;
    this.setOptions({});
  }

  clear() {
    if (!this.asset) return;
    // Optional: a broken model can stop setAsset before these exist.
    if (this.group) this.scene.remove(this.group);
    this.fx?.dispose();
    this.grid?.geometry.dispose();
    this.grid?.material.dispose();
    this.asset.dispose();
    this.asset = null;
  }

  setOptions(options) {
    Object.assign(this.options, options);
    this.player.visible = this.options.player;
    if (this.asset) {
      const [w, , d] = this.asset.size, spread = 1 + this.options.explode * SPREAD;
      this.player.position.set((w / 2) * spread + 0.85, 0, (d / 2) * spread - 0.45);
      this.grid.visible = this.options.grid;
      this.fx.group.visible = !this.options.wire && this.options.explode < 0.02;
      this.showEdges(this.options.wire);
    }
    this.dirty = true;
  }

  // Edges only, no triangle diagonals: a cuboid model reads as a drawing, with its moving parts in orange.
  showEdges(on) {
    if (on && !this.edges) {
      const fixed = new THREE.LineBasicMaterial({ color: '#f3eefa', transparent: true, opacity: 0.75 });
      const moving = new THREE.LineBasicMaterial({ color: '#ff7300' });
      const movingRoots = new Set(this.asset.movingParts(this.clip));
      this.edges = [];
      const visit = (node, isMoving) => {
        const nowMoving = isMoving || movingRoots.has(node);
        for (const child of [...node.children]) visit(child, nowMoving);
        if (!node.isMesh) return;
        const lines = new THREE.LineSegments(new THREE.EdgesGeometry(node.geometry), nowMoving ? moving : fixed);
        node.add(lines);
        this.edges.push({ node, lines, solid: node.material });
      };
      visit(this.asset.root, false);
      this.hidden = new THREE.MeshBasicMaterial({ visible: false });
    }
    for (const { node, lines, solid } of this.edges || []) {
      lines.visible = on;
      node.material = on ? this.hidden : solid;
    }
    this.scene.background.set(on ? '#1d1528' : BACKDROP);
    this.scene.fog.color.set(on ? '#1d1528' : BACKDROP);
    this.floor.visible = !on;
    this.grid.material.color.set(on ? '#2fd1c1' : '#2b1d3d');
  }

  pose(clip, time, length) {
    if (!this.asset) return;
    if (clip !== this.clip) {
      this.clip = clip;
      if (this.options.wire) this.rebuildEdges();
    }
    this.asset.pose(clip, time);
    const k = this.options.explode;
    for (const { part, moves, base, away } of this.parts) {
      if (!moves) part.position.copy(base);
      if (k) part.position.addScaledVector(away, k * SPREAD);
    }
    this.fx.update(clip, time, length, this.asset.clips.find((c) => c.name === clip)?.loop);
    this.dirty = true;
  }

  rebuildEdges() {
    this.showEdges(false);
    for (const { node, lines } of this.edges || []) { node.remove(lines); lines.geometry.dispose(); }
    this.edges = null;
    this.showEdges(true);
  }

  resize(width, height, pixelRatio) {
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  // Places the camera at the exact distance where the machine (and the player, if shown) fills the view.
  frame({ yaw, pitch, size = this.asset.size, margin = 1.08 }) {
    const [w, h, d] = size.map((blocks) => blocks * (1 + this.options.explode * SPREAD));
    const min = [-w / 2, 0, -d / 2], max = [w / 2, h, d / 2];
    if (this.options.player) max[0] += 1.35;
    const centre = new THREE.Vector3((min[0] + max[0]) / 2, h / 2, 0);
    const towards = new THREE.Vector3(Math.sin(yaw * RAD) * Math.cos(pitch * RAD), Math.sin(pitch * RAD), Math.cos(yaw * RAD) * Math.cos(pitch * RAD));
    const right = new THREE.Vector3(Math.cos(yaw * RAD), 0, -Math.sin(yaw * RAD));
    const up = new THREE.Vector3().crossVectors(towards, right);
    const tanV = Math.tan((this.camera.fov / 2) * RAD), tanH = tanV * this.camera.aspect;
    let distance = 0;
    for (const x of [min[0], max[0]]) for (const y of [min[1], max[1]]) for (const z of [min[2], max[2]]) {
      const corner = new THREE.Vector3(x, y, z).sub(centre);
      const depth = corner.dot(towards);
      distance = Math.max(distance, depth + Math.abs(corner.dot(right)) / tanH, depth + Math.abs(corner.dot(up)) / tanV);
    }
    this.target.copy(centre);
    this.camera.position.copy(centre).addScaledVector(towards, distance * margin);
    this.camera.lookAt(centre);
    this.scene.fog.near = distance * 1.4;
    this.scene.fog.far = distance * 1.4 + 26;
    this.controls?.update();
    this.dirty = true;
  }

  view(name, size) {
    const [yaw, pitch] = VIEWS[name] || [this.asset.hero.yaw, this.asset.hero.pitch];
    this.frame({ yaw, pitch, size });
  }

  follow(leader) {
    this.camera.position.copy(leader.camera.position);
    this.camera.quaternion.copy(leader.camera.quaternion);
    this.target.copy(leader.target);
    this.dirty = true;
  }

  render(force = false) {
    if (!this.dirty && !force) return;
    this.dirty = false;
    this.renderer.render(this.scene, this.camera);
  }
}
