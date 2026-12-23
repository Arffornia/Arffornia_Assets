import * as THREE from 'three';

const COLOURS = { smoke: '#77716c', steam: '#f1f3f4', ember: '#ff9a3c' };
const PX = 1 / 16;
const ROUNDING = 1e-6;
const cube = new THREE.BoxGeometry(1, 1, 1);
const random = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// Puffs are a pure function of the time in the clip, so scrubbing and frame steps show the same picture every time.
export function createFx(emitters) {
  const group = new THREE.Group();
  const systems = emitters.map((e) => {
    const puffs = Array.from({ length: e.count || 8 }, () => {
      const material = new THREE.MeshStandardMaterial({ color: e.color || COLOURS[e.kind] || COLOURS.steam, transparent: true, depthWrite: false });
      const puff = new THREE.Mesh(cube, material);
      group.add(puff);
      return puff;
    });
    return { e, puffs, life: e.life || 2 };
  });

  function update(clip, time, length, loops) {
    for (const { e, puffs, life } of systems) {
      const active = !e.clips.length || e.clips.includes(clip);
      const cycles = Math.max(1, Math.round(length / life));
      const small = e.kind === 'ember' ? 0.45 : 1;
      puffs.forEach((puff, i) => {
        const phase = (time / length) * cycles + i / puffs.length;
        const age = phase % 1, cycle = Math.floor(phase) % cycles;
        const birth = ((phase - age - i / puffs.length) / cycles) * length;
        const born = loops ? (birth % length + length) % length : birth;
        puff.visible = active && (!e.when || e.when.some(([from, to]) => born >= from - ROUNDING && born <= to + ROUNDING));
        if (!puff.visible) return;
        const dir = e.dir || [0, 1, 0];
        const spread = (e.spread || 2) * PX * (1 + age * 2.5), rise = age * (e.rise || 24) * PX;
        puff.position.set(
          e.at[0] * PX + (random(i * 13 + cycle * 7) - 0.5) * spread + dir[0] * rise + age * (e.drift || 0) * PX,
          e.at[1] * PX + dir[1] * rise,
          e.at[2] * PX + (random(i * 29 + cycle * 3) - 0.5) * spread + dir[2] * rise,
        );
        puff.scale.setScalar((1.6 + age * 3.6) * (e.size || 1) * small * PX);
        puff.material.opacity = 0.8 * Math.min(1, age * 8) * (1 - age);
      });
    }
  }
  return { group, update, dispose: () => systems.forEach((s) => s.puffs.forEach((p) => p.material.dispose())) };
}
