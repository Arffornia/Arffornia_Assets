// Three feet and mounts under the same seven plates. The orange pointer shows where the ray leaves: one notch is 15 degrees.
// The plates place themselves halfway between the sun and the pointer (spec 037), so the pointer carries the notches, not the plates.
import { K, around, make, metal, plated, px, rivets, silver, turned, wheel } from './base.mjs';

export const PIVOT = 30, SUN = [-0.52, 0.72, 0.62]; const RAD = Math.PI / 180, Y = PIVOT;
// aim: [notches sideways, notches up], sideways from the south towards the east
export const ray = ([h, v]) => { const a = h * 15 * RAD, p = v * 15 * RAD; return [Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)]; };
function halfway(aim) { const L = Math.hypot(...SUN), n = ray(aim).map((v, i) => v + SUN[i] / L), N = Math.hypot(...n); return { yaw: Math.atan2(n[0], n[2]) / RAD, tilt: -Math.asin(n[1] / N) / RAD }; }
const PLATES = [[0, 0], [-10.4, 0], [10.4, 0], [-5.2, 9.8], [5.2, 9.8], [-5.2, -9.8], [5.2, -9.8]];
const plates = (b) => PLATES.forEach(([x, y], i) => { const w = 4.8, h = 4.5;
  b.box(`plate${i}`, [x - w - 0.2, Y + y - h - 0.2, 0.5], [x + w + 0.2, Y + y + h + 0.2, 1.4], metal('st', 4, (s, f) => { if (f === 'north') s.shr(2, 2, s.w - 4, 1, -1.2).shr(2, s.h - 3, s.w - 4, 1, 0.8).shr(2, 3, 1, s.h - 6, -1.2).shr(s.w - 3, 3, 1, s.h - 6, 0.8); }));
  b.box(`silver${i}`, [x - w, Y + y - h, 1.4], [x + w, Y + y + h, 2.1], silver(Math.round(x) + 16, 15 - Math.round(y), 32)); });
const variants = {
  // A. the toothed crown: a fork, and a brass crown one can count, three fingers thick
  a(b, { yaw, tilt }, [h, v]) {
    b.box('base', [-8, 0, -8], [8, 2.6, 8], metal('gm', 3.6, plated(7))); for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(`nut${x}${z}`, [x * 6.6 - 1, 2.6, z * 6.6 - 1], [x * 6.6 + 1, 3.6, z * 6.6 + 1], metal('br', 5));
    wheel(b, 'drum', 'y', [0, 4.4, 0], 0, 6, 3.6, 8, metal('st', 3.4, rivets(3))); wheel(b, 'crown', 'y', [0, 7.4, 0], 0, 8.8, 2.4, 12, turned('br', 3.4)); around(b, 'tooth', [0, 6.2, 0], 8.4, 11, 1.4, 2.4, 24, (i) => metal(i % 6 ? 'br' : 'iv', i % 6 ? 4.4 : 5));
    b.group('aim', [0, 8.6, 0], () => { wheel(b, 'aimring', 'y', [0, 9.3, 0], 0, 6.6, 1.4, 8, turned('gm', 4)); b.box('aimarm', [-1.6, 8.7, 5], [1.6, 10.7, 12], metal('or', 3.6)); b.box('claw', [-0.65, 6.4, 11.1], [0.65, 8.7, 12.6], metal('or', 4));
      b.group('point', [0, 11.4, 9], () => { b.box('needle', [-1.5, 10.7, 6.8], [1.5, 13, 15], metal('or', 4)); b.box('tip', [-0.8, 11.1, 15], [0.8, 12.6, 17.4], metal('iv', 5)); }, [-v * 15, 0, 0]); for (const s of [-1, 1]) b.box(`cheek${s}`, [s * 1.6, 9.4, 7.2], [s * 2.6, 13.6, 10.8], metal('br', 4)); }, [0, h * 15, 0]);
    b.group('head', [0, 10, 0], () => {
      wheel(b, 'table', 'y', [0, 10.9, 0], 0, 5, 1.8, 8, metal('st', 4)); b.box('beam', [-14.2, 11.8, -5.6], [14.2, 15, -1.6], metal('gm', 3.6, plated(8))); b.box('beamcap', [-5, 11.7, -6.4], [5, 15.2, 1], metal('gm', 4.2, rivets(4)));
      for (const s of [-1, 1]) { b.box(`arm${s}`, [s * 11.2, 15, -4.4], [s * 14.2, Y - 1.6, -1.2], metal('gm', 3.6, rivets(5))); b.box(`brace${s}`, [s * 8, 15, -4], [s * 11.2, 18.4, -1.8], metal('gm', 4.4)); b.box(`ear${s}`, [s * 10.7, Y - 2.6, -4.8], [s * 14.7, Y + 1.8, -0.5], metal('br', 3.8, rivets(2))); }
      b.box('worm', [-3.4, 15, -7], [3.4, 19, -1], metal('st', 3.4, rivets(3))); b.box('shaft', [3.4, 16.2, -5], [6.2, 17.8, -3.4], metal('st', 5)); b.box('crank0', [6.2, 14.6, -6.6], [7.6, 19.4, -1.8], metal('br', 3.8)); b.box('crank1', [6.21, 13.4, -5.4], [7.59, 20.6, -3], metal('br', 4.2)); b.box('knob', [7.6, 18, -5.2], [10, 20, -3.2], metal('or', 4));
      b.group('tilt', [0, Y, 0], () => { plates(b); b.box('axle', [-15.2, Y - 1.2, -1.7], [15.2, Y + 1.2, 0.5], metal('st', 4, rivets(6))); for (const s of [-1, 1]) b.box(`rib${s}`, [s * 5.2 - 1.2, Y - 13.6, -1.1], [s * 5.2 + 1.2, Y + 13.6, 0.49], metal('gm', 4, rivets(5)));
        wheel(b, 'sector', 'x', [0, Y, 0], 7.4, 10.4, 2.4, 16, [metal('br', 4), metal('br', 3.5)], { skip: (i) => i < 8 || i > 13 }); for (const a of [195, 285]) b.box(`spoke${a}`, [-1, Y + 1, -1], [1, Y + 7.8, 1], metal('br', 3.4), { origin: [0, Y, 0], rotation: [a, 0, 0] }); }, [tilt, 0, 0]);
    }, [0, yaw, 0]);
  },
  // B. the pegs and the jack: four splayed legs, a ring of pegs the pointer falls between, a jack that pushes the plates up
  b(b, { yaw, tilt }, [h, v]) {
    for (let i = 0; i < 4; i++) { const o = { origin: [0, 0, 0], rotation: [0, 45 + i * 90, 0] }; b.box(`shoe${i}`, [-2.4, 0, 5.6], [2.4, 1.8, 10.6], metal('br', 3.8, rivets(3)), o); b.group(`leg${i}`, [0, 9.4, 0], () => b.box(`shin${i}`, [-1.7, -1.9, -1.7], [1.7, 9, 1.7], metal('gm', 4, rivets(4)), { origin: [0, 9.4, 0], rotation: [-40, 0, 0] }), [0, 45 + i * 90, 0]); }
    b.box('screw', [-2, 0.6, -2], [2, 9, 2], px((x, y) => ((x + y * 2) % 4 < 1 ? '#4d5762' : (x + y * 2) % 4 < 3 ? '#87918f' : '#d6d3c0'))); wheel(b, 'collar', 'y', [0, 4, 0], 0, 3.6, 2, 8, metal('or', 3.4));
    wheel(b, 'hub', 'y', [0, 8.6, 0], 0, 5, 3, 8, metal('gm', 4, rivets(3))); wheel(b, 'plateau', 'y', [0, 10.8, 0], 0, 10.8, 1.5, 12, turned('gm', 3.8, rivets(5))); around(b, 'peg', [0, 11.5, 0], 8.7, 10.4, 1.3, 2.6, 24, (i) => metal(i % 6 ? 'st' : 'or', i % 6 ? 5 : 4));
    b.group('aim', [0, 11.5, 0], () => { b.box('aimarm', [-0.6, 11.7, 3], [0.6, 13.4, 11.6], metal('or', 4)); b.group('point', [0, 14.4, 9.4], () => { b.box('needle', [-1.6, 13.5, 6], [1.6, 15.9, 14.4], metal('or', 4)); b.box('barb', [-2.8, 13.9, 14.4], [2.8, 15.5, 15.8], metal('or', 4.6)); b.box('tip', [-1.2, 14.1, 15.8], [1.2, 15.3, 17.4], metal('iv', 5)); }, [-v * 15, 0, 0]); }, [0, h * 15, 0]);
    b.group('head', [0, 11.5, 0], () => {
      wheel(b, 'table', 'y', [0, 12.7, 0], 0, 5.6, 2.4, 8, metal('gm', 4, rivets(3))); b.box('column', [-2.6, 13.9, -3.4], [2.6, Y - 1.6, -0.6], metal('st', 3.8, rivets(5))); b.box('yoke', [-3.6, Y - 3, -3.8], [3.6, Y + 1.7, -0.6], metal('gm', 4.2, rivets(3))); b.box('tail', [-2, 13.4, -10.4], [2, 15.6, -3], metal('gm', 3.6, rivets(4))); b.box('tailend', [-2.8, 13, -11.6], [2.8, 16.6, -8.6], metal('gm', 4.4, rivets(3)));
      // the jack goes from the tail to the upper cross bar, wherever the plates are
      const t = tilt * RAD, ay = 9.8, az = -1.6, top = [Y + ay * Math.cos(t) - az * Math.sin(t), ay * Math.sin(t) + az * Math.cos(t)], foot = [16, -10], L = Math.hypot(top[0] - foot[0], top[1] - foot[1]), lean = Math.atan2(top[1] - foot[1], top[0] - foot[0]) / RAD;
      b.group('jack', [0, foot[0], foot[1]], () => { b.box('body', [-2.1, 16, -12.1], [2.1, 16 + L * 0.55, -7.9], metal('or', 3.4, rivets(4))); b.box('gland', [-2.6, 16 + L * 0.55, -12.6], [2.6, 17.8 + L * 0.55, -7.4], metal('br', 4)); b.box('rod', [-1.2, 17.8 + L * 0.55, -11.2], [1.2, 16 + L, -8.8], metal('st', 5.2)); }, [lean, 0, 0]);
      b.group('tilt', [0, Y, 0], () => { plates(b); for (const y of [-9.8, 0, 9.8]) b.box(`cross${y}`, [-(y ? 9.2 : 14.4), Y + y - 1.1, -1.3], [y ? 9.2 : 14.4, Y + y + 1.1, 0.48], metal('st', 4, rivets(6))); b.box('spine', [-1.7, Y - 13, -2.1], [1.7, Y + 13, 0.45], metal('gm', 4, rivets(5))); b.box('eye', [-2.8, Y + 8, -2.9], [2.8, Y + 11.6, -0.6], metal('br', 4)); for (const s of [-1, 1]) b.box(`diag${s}`, [-0.9, Y - 11.8, -0.9], [0.9, Y + 11.8, 0.3], metal('st', 3.4, rivets(6)), { origin: [0, Y, 0], rotation: [0, 0, s * 47] }); }, [tilt, 0, 0]);
    }, [0, yaw, 0]);
  },
  // C. the clock: a full block of brick and iron, its square top engraved like a dial, one arm bent behind the plates
  c(b, { yaw, tilt }, [h, v]) {
    b.box('sole', [-8, 0, -8], [8, 1.6, 8], metal('gm', 3.4, plated(8))); K.brick(b, 'body', { from: [-7, 1.6, -7], to: [7, 10.6, 7], palette: 'orange', seed: 4 }); for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(`post${x}${z}`, [x * 8, 1.6, z * 8], [x * 5.8, 10.6, z * 5.8], metal('gm', 4, rivets(4)));
    b.box('plaque', [-3.4, 4, 6.9], [3.4, 8.4, 7.7], metal('gm', 3.4, (s, f) => { if (f === 'south') s.shr(1, 1, s.w - 2, 1, -1.5).shr(1, 3, s.w - 2, 1, -1.5); }));
    b.box('dial', [-8.6, 10.6, -8.6], [8.6, 12.8, 8.6], metal('st', 3.6)); b.box('face', [-7.8, 12.8, -7.8], [7.8, 13.1, 7.8], metal('gm', 3)); b.box('track', [-4.6, 13.1, -4.6], [4.6, 13.7, 4.6], metal('br', 3.6, (s, f) => { if (f === 'up') s.shr(1, 1, s.w - 2, s.h - 2, -1.6); }));
    for (let i = 0; i < 24; i++) { const a = i * 15 * RAD, r = 7.7 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))), big = i % 3 === 0, w = big ? 0.8 : 0.55; b.box(`mark${i}`, [-w, 13, r - (big ? 3 : 2)], [w, 13.5 + (big ? 0.2 : 0), r - 0.5], metal(big ? 'iv' : 'br', big ? 5 : 4.4), { origin: [0, 13, 0], rotation: i ? [0, i * 15, 0] : undefined }); }
    b.group('aim', [0, 13.2, 0], () => { b.box('aimarm', [-0.9, 13.55, 2], [0.9, 14.7, 9], metal('or', 4)); b.box('drop', [-1.4, 12.3, 9], [1.4, 15.2, 11], metal('or', 3.6)); b.group('point', [0, 15.4, 9.6], () => { b.box('needle', [-1.4, 14.6, 7.4], [1.4, 16.8, 15.4], metal('or', 4.2)); b.box('tip', [-0.8, 15, 15.4], [0.8, 16.4, 17.6], metal('iv', 5)); }, [-v * 15, 0, 0]); }, [0, h * 15, 0]);
    b.group('head', [0, 13.6, 0], () => {
      wheel(b, 'table', 'y', [0, 14.7, 0], 0, 5.4, 2, 8, turned('br', 3.8, rivets(3))); b.box('foot', [-3, 15.4, -9.6], [3, 18.2, 2.4], metal('gm', 3.8, plated(6))); for (const s of [-1, 1]) b.box(`mast${s}`, [s * 1.6, 17, -11.6], [s * 4, Y + 1, -7.4], metal('gm', 4, rivets(5))); b.box('screw', [-1.4, 18.2, -10.8], [1.4, Y - 1, -8.2], px((x, y) => ((x + y * 2) % 4 < 1 ? '#563614' : (x + y * 2) % 4 < 3 ? '#b5832c' : '#f3d67d'))); b.box('heel', [-2.4, 15.8, -12], [2.4, 18.8, -9.4], metal('br', 3.8)); b.box('elbow', [-4.6, Y - 2.6, -11], [4.6, Y + 2.6, -7], metal('st', 3.8, rivets(4))); b.box('dog', [-2.6, Y - 2.4, -7], [2.6, Y + 2.4, -4.8], metal('br', 4)); b.box('lamp', [-1.6, Y + 2.6, -10.6], [1.6, Y + 4, -7.6], metal('or', 4));
      b.group('tilt', [0, Y, 0], () => { plates(b); wheel(b, 'ball', 'z', [0, Y, -3.4], 0, 3.6, 3, 8, metal('st', 5)); wheel(b, 'hub', 'z', [0, Y, -1.1], 0, 5.2, 2.4, 6, metal('br', 3.8, rivets(3))); for (let i = 0; i < 6; i++) b.box(`star${i}`, [-1.3, Y + 4, -1.5], [1.3, Y + 12.4, 0.47], metal('gm', 4.2, rivets(4)), { origin: [0, Y, 0], rotation: [0, 0, 30 + i * 60] }); }, [tilt, 0, 0]);
    }, [0, yaw, 0]);
  },
};
// bare: the foot and its pointer without the mount, to look at the notches
export const mirrorId = (k, aim, bare) => { const id = `mirror_${k}${bare ? '_foot' : ''}@${aim.join('_')}`; make(id, {}, (b) => { if (bare) { const g = b.group.bind(b); b.group = (n, ...r) => (n === 'head' ? null : g(n, ...r)); } variants[k](b, halfway(aim), aim); }); return id; };
