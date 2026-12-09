// Tests for the cosmetics and pets lint: each check fails on a model built to break it and stays quiet on a
// clean one, and every shipped example passes.   node --test tools/wardrobe/lint.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Model } from '../da/kit.mjs';
import * as P from '../pix/pix.mjs';
import { registerHouse } from './palette.mjs';
import { mat } from './paint.mjs';
import { lintWearable, lintOutfit, RULES } from './lint.mjs';
import { simulate, TRACES } from './dangle.mjs';
import { buildItem, sources, exportGeckoLib } from './build.mjs';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';

registerHouse(P);
P.addRamp('neon', ['#ff00ff', '#ff22ff', '#ff44ff', '#ff66ff', '#ff88ff']);
const plum = P.mat('plum', {}, { clean: true });

// a wearable from a build function; returns { json, glowPng }
function make(meta, fn, anims) {
  const b = new Model(meta.id || 'fixture', { status: 'concept', texelsPerBlock: 16, atlasMin: 32, ...meta });
  fn(b); if (anims) anims(b);
  const { bbmodel, glowPng } = b.build();
  return { json: bbmodel, glowPng };
}
// the fixtures are flat-coloured on purpose: every check but `detail` runs without the benchmark's quality bar
const FIT_ONLY = { ...RULES, quality: {} };
const lint = ({ json, glowPng }, rules = FIT_ONLY) => lintWearable(json, rules, { glowPng });
const checks = (r, level = 'error') => r.findings.filter((f) => f.level === level).map((f) => f.check);
const HAT = { kind: 'cosmetic', slot: 'head', title: 'Test hat', fit: { helmet: 'hide' } };
const hat = (extra = () => {}, meta = {}, anims) => make({ ...HAT, ...meta }, (b) => b.group('head_root', [0, 24, 0], () => { b.box('cap', [-2, 32, -2], [2, 34, 2], plum); extra(b); }), anims);
const BACK = { kind: 'cosmetic', slot: 'back', title: 'Test pack' };
const pack = (from, to, meta = {}) => make({ ...BACK, ...meta }, (b) => b.group('back_root', [0, 24, 0], () => b.box('pack', from, to, plum)));

test('a small hat on the head passes every check', () => {
  // Arrange
  const m = hat();

  // Act
  const r = lint(m);

  // Assert
  assert.deepEqual(r.findings.filter((f) => f.level === 'error'), []);
});

test('bones: a model without the slot root group fails', () => {
  const m = make(HAT, (b) => b.group('hat', [0, 24, 0], () => b.box('cap', [-2, 32, -2], [2, 34, 2], plum)));
  assert.ok(checks(lint(m)).includes('bones'));
});

test('bones: a root pivot away from the anchor pivot fails', () => {
  const m = make(HAT, (b) => b.group('head_root', [0, 30, 0], () => b.box('cap', [-2, 32, -2], [2, 34, 2], plum)));
  assert.match(lint(m).findings.find((f) => f.check === 'bones').msg, /pivot/);
});

test('bones: duplicate bone names fail', () => {
  const m = hat((b) => { b.group('ring', [0, 33, 0], () => b.box('a', [-1, 34, -1], [1, 35, 1], plum)); b.group('ring', [0, 33, 0], () => b.box('b', [-1, 35, -1], [1, 36, 1], plum)); });
  assert.ok(lint(m).findings.some((f) => f.check === 'bones' && /duplicate/.test(f.msg)));
});

test('bones: cubes outside any group fail', () => {
  const m = make(HAT, (b) => { b.group('head_root', [0, 24, 0], () => b.box('cap', [-2, 32, -2], [2, 34, 2], plum)); b.box('loose', [-1, 34, -1], [1, 35, 1], plum); });
  assert.ok(lint(m).findings.some((f) => f.check === 'bones' && /outside any group/.test(f.msg)));
});

test('mixel: an element thinner than one pixel fails', () => {
  const m = hat((b) => b.box('thin', [-2, 34, -2], [2, 34.5, 2], plum));
  assert.ok(checks(lint(m)).includes('mixel'));
});

test('texel: a 32 px/block texture next to the 16 px skin fails', () => {
  const m = hat(() => {}, { texelsPerBlock: 32 });
  assert.ok(checks(lint(m)).includes('texel'));
});

test('palette: colours off the house ramps fail', () => {
  const m = hat((b) => b.box('pink', [-2, 34, -2], [2, 36, 2], P.mat('neon', {}, { clean: true })));
  assert.ok(checks(lint(m)).includes('palette'));
});

test('palette: an item that is mostly glowing fails', () => {
  const m = hat((b) => b.box('lamp', [-3, 34, -3], [3, 38, 3], P.mat('lamp', {}, { flat: true })));
  assert.ok(lint(m).findings.some((f) => f.check === 'palette' && /glow/.test(f.msg)));
});

test('kinematics: a moving bone without a declared joint fails', () => {
  const m = hat((b) => b.group('fin', [0, 34, 0], () => b.box('fin_box', [-0.5, 34, -0.5], [0.5, 36, 0.5], plum)), {}, (b) => b.anim('idle', 2, { fin: { rotation: [[0, [0, 0, 0]], [1, [0, 0, 10]], [2, [0, 0, 0]]] } }));
  assert.ok(lint(m).findings.some((f) => f.level === 'error' && /no joint/.test(f.msg)));
});

test('loop: an idle that does not return to its start fails', () => {
  const m = hat((b) => b.group('fin', [0, 34, 0], () => b.box('fin_box', [-0.5, 34, -0.5], [0.5, 37, 0.5], plum)), { joints: { fin: { type: 'revolute', axis: 'z', min: -40, max: 40 } } },
    (b) => b.anim('idle', 2, { fin: { rotation: [[0, [0, 0, 0]], [2, [0, 0, 35]]] } }));
  assert.ok(checks(lint(m)).includes('loop'));
});

test('loop: a spinner making half a turn per loop fails', () => {
  const m = hat((b) => b.group('dish', [0, 34, 0], () => b.box('dish_box', [-2, 34, -2], [2, 35, 2], plum)), { joints: { dish: { type: 'revolute', axis: 'y', spin: true } } },
    (b) => b.anim('idle', 2, { dish: { rotation: [[0, [0, 0, 0]], [1, [0, 90, 0]], [2, [0, 180, 0]]] } }));
  assert.ok(lint(m).findings.some((f) => f.check === 'loop' && /whole number of turns/.test(f.msg)));
});

test('pivot: a spinner whose mass is off its axis fails', () => {
  const m = hat((b) => b.group('dish', [0, 34, 0], () => b.box('dish_box', [0, 34, -1], [3, 35, 1], plum)), { joints: { dish: { type: 'revolute', axis: 'y', spin: true } } },
    (b) => b.anim('idle', 2, { dish: { rotation: [[0, [0, 0, 0]], [1, [0, 180, 0]], [2, [0, 360, 0]]] } }));
  assert.ok(checks(lint(m)).includes('pivot'));
});

test('fit: a hat cube sunk into the head fails', () => {
  const m = hat((b) => b.box('plug', [-1, 30, -1], [1, 32, 1], plum));
  assert.ok(lint(m).findings.some((f) => f.check === 'fit' && /sinks/.test(f.msg)));
});

test('fit: a backpack wider than the body clips the swinging arms', () => {
  const m = pack([-7, 14, 2], [7, 20, 6]);
  assert.ok(lint(m).findings.some((f) => f.check === 'fit' && f.level === 'error' && /arm/.test(f.msg)));
});

test('fit: a backpack within the body width passes', () => {
  const m = pack([-3, 13, 2], [3, 19, 6]);
  assert.ok(!checks(lint(m)).includes('fit'));
});

test('helmet: a head item must say how it combines with a helmet', () => {
  const m = hat(() => {}, { fit: {} });
  assert.ok(checks(lint(m)).includes('helmet'));
});

test('helmet: a band inside the helmet shell fails when declared over the helmet', () => {
  const m = hat((b) => b.box('band', [-5, 30, -5], [5, 31, -4], plum), { fit: { helmet: 'over' } });
  assert.ok(lint(m).findings.some((f) => f.check === 'helmet' && /cuts into/.test(f.msg)));
});

test('face: a visor over the eyes fails', () => {
  const m = hat((b) => b.box('visor', [-4, 25, -6], [4, 30, -5], plum));
  assert.ok(checks(lint(m)).includes('face'));
});

test('envelope: an antenna far above the head fails', () => {
  const m = hat((b) => b.box('mast', [-0.5, 34, -0.5], [0.5, 50, 0.5], plum));
  assert.ok(checks(lint(m)).includes('envelope'));
});

test('budget: a hat with seventy cubes fails', () => {
  const m = hat((b) => { for (let i = 0; i < 70; i++) b.box(`stud${i}`, [-4 + (i % 8), 34 + Math.floor(i / 8) * 0.01, -4 + Math.floor(i / 8)], [-3 + (i % 8), 35, -3 + Math.floor(i / 8)], plum); });
  assert.ok(checks(lint(m)).includes('budget'));
});

test('export: a rotated face UV, which GeckoLib cannot read, fails', () => {
  const m = hat(); m.json.elements[0].faces.north.rotation = 90;
  assert.ok(checks(lint(m)).includes('export'));
});

test('ability: a cosmetic with an ability fails, abilities are for pets', () => {
  const m = hat(() => {}, { ability: { id: 'speed', fits: 'fast because it is a hat' } });
  assert.ok(checks(lint(m)).includes('ability'));
});

const PET = { kind: 'pet', title: 'Test pet', gait: { flies: true }, ability: { id: 'night_vision', fits: 'an owl sees in the dark' } };
const flier = (low, meta = {}, anims = (b) => b.anim('idle', 1, {})) => make({ ...PET, ...meta }, (b) => b.group('pet_root', [0, 0, 0], () => b.box('blob', [-2, low, -2], [2, low + 4, 2], plum)), anims);

test('gait: a flier hanging lower than the clearance fails', () => {
  assert.ok(checks(lint(flier(1))).includes('gait'));
  assert.ok(!checks(lint(flier(6))).includes('gait'));
});

test('ability: a pet without an ability fails', () => {
  const m = flier(6, { ability: undefined });
  assert.ok(checks(lint(m)).includes('ability'));
});

test('ability: an amplifier over the cap fails', () => {
  const m = flier(6, { ability: { id: 'speed', amplifier: 1, fits: 'a racing drone is fast' } });
  assert.ok(lint(m).findings.some((f) => f.check === 'ability' && /amplifier/.test(f.msg)));
});

test('ability: an id outside the allowlist fails', () => {
  const m = flier(6, { ability: { id: 'flight', fits: 'a drone lets you fly around' } });
  assert.ok(lint(m).findings.some((f) => f.check === 'ability' && /allowlist/.test(f.msg)));
});

test('detail: a flat-coloured hat fails the benchmark bar', () => {
  // Arrange
  const m = hat();

  // Act
  const r = lint(m, RULES);

  // Assert
  assert.ok(checks(r).includes('detail'));
});

test('detail: a hat shaded with the wardrobe painter passes the benchmark bar', () => {
  const brass = mat('brass', { side(d) { d.hline(0, 0, d.w, 'brass', 6); d.rivets(1, 1, d.w - 1, { step: 3 }); } }, { wear: 0.3 });
  const plumBand = mat('plum', { side(d) { d.gem(1, 0, 2, 2, 'enamel'); d.gem(5, 0, 2, 2, 'sig'); } });
  const trim = mat('gun', { side(d) { d.px(0, 0, 'ivory', 6); } });
  const m = make(HAT, (b) => b.group('head_root', [0, 24, 0], () => { b.box('crown', [-4, 32, -4], [4, 35, 4], brass); b.box('band', [-4, 35, -4], [4, 37, 4], plumBand); b.box('trim', [-3, 37, -3], [3, 38, 3], trim); }));
  assert.ok(!checks(lint(m, RULES)).includes('detail'), lint(m, RULES).findings.map((f) => f.msg).join(' | '));
});

test('detail: a pet with only its idle and its gait has no personality', () => {
  const m = flier(6, {}, (b) => b.anim('idle', 1, {}));
  assert.ok(lint(m, RULES).findings.some((f) => f.check === 'detail' && /personality/.test(f.msg)));
});

test('detail: a flier with only its idle and its fly loop has no personality', () => {
  // Arrange
  const m = flier(6, {}, (b) => { b.anim('idle', 1, {}); b.anim('fly', 1, {}); });

  // Act
  const r = lint(m, RULES);

  // Assert
  assert.ok(r.findings.some((f) => f.check === 'detail' && /personality/.test(f.msg)), r.findings.map((f) => f.msg).join(' | '));
});

const WALKER = { kind: 'pet', title: 'Test walker', gait: { anim: 'walk', speed: 4, feet: ['leg'], airborne: true }, ability: PET.ability };
const walker = (lift) => make(WALKER, (b) => b.group('pet_root', [0, 0, 0], () => {
  b.box('body', [-2, 5, -3], [2, 9, 3], plum);
  b.group('leg', [0, 5, 0], () => b.box('foot', [-1, lift, -1], [1, 5, 1], plum));
}), (b) => { b.anim('idle', 1, {}); b.anim('walk', 1, {}); });
const floatingFoot = (r) => r.findings.some((f) => f.check === 'gait' && /bind pose/.test(f.msg));

test('gait: a foot floating 3 px above the ground in the bind pose fails', () => {
  // Arrange
  const m = walker(3);

  // Act
  const r = lint(m);

  // Assert
  assert.ok(floatingFoot(r), r.findings.map((f) => f.msg).join(' | '));
});

test('gait: a foot on the ground in the bind pose passes the contact check', () => {
  assert.ok(!floatingFoot(lint(walker(0))));
});

test('atlas: a face wider than the minimum atlas widens the texture instead of spilling off its edge', () => {
  // Arrange
  const m = make({ ...BACK, atlasMin: 64 }, (b) => b.group('back_root', [0, 24, 0], () => b.box('pack', [-36, 18, 2], [36, 20, 4], plum)));

  // Act
  const widest = Math.max(...m.json.elements.flatMap((e) => Object.values(e.faces).filter((f) => f.texture !== null).map((f) => Math.max(f.uv[0], f.uv[2]))));

  // Assert
  assert.ok(widest <= m.json.resolution.width, `max u ${widest} on a ${m.json.resolution.width} px wide texture`);
});

test('dangle: a weakly damped pendulum is still swinging after the stop', () => {
  // Arrange
  const d = { bone: 'x', axis: 'x', length: 3, stiffness: 0, damping: 0.3, min: -60, max: 60 };

  // Act
  const r = simulate(d, TRACES.sprint_start_stop, RULES.dangle);

  // Assert
  assert.ok(r.settleS > RULES.dangle.settleS);
});

test('dangle: a damped pendulum settles and lags behind the acceleration', () => {
  const r = simulate({ bone: 'x', axis: 'x', length: 3, damping: 16, min: -60, max: 60 }, TRACES.sprint_start_stop, RULES.dangle);
  assert.ok(r.settleS < RULES.dangle.settleS);
  assert.ok(r.minDeg < -10, 'a forward start swings the bob backwards (negative x)');
});

test('dangle: the lint reports an undamped dangle on a back item', () => {
  const m = make({ ...BACK, dangles: [{ bone: 'tag', axis: 'x', length: 2, damping: 0.2, min: -80, max: 80 }] },
    (b) => b.group('back_root', [0, 24, 0], () => { b.box('plate', [-3, 14, 2], [3, 20, 3], plum); b.group('tag', [0, 15, 3.5], () => b.box('tag_box', [-1, 12, 3], [1, 15, 4], plum)); }));
  assert.ok(checks(lint(m)).includes('dangle'));
});

test('outfit: a hat brim and a tall backpack meet when the player looks up', () => {
  const brim = hat((b) => b.box('brim', [-5, 24, 4], [5, 25, 8], plum));
  const tall = pack([-3, 18, 2], [3, 24, 8]);
  assert.ok(lintOutfit([brim.json, tall.json]).length > 0);
});

test('every example cosmetic and pet passes the lint', async () => {
  for (const f of sources()) {
    const { lint: r } = await buildItem(path.basename(f, '.mjs'));
    assert.equal(r.errors, 0, `${r.id}: ${r.findings.filter((x) => x.level === 'error').map((x) => x.msg).join(' | ')}`);
  }
});

test('the walking example keeps its feet planted, and fails at the wrong speed', async () => {
  const { bbmodel } = await buildItem('robot_fox');
  const wrong = structuredClone(bbmodel); wrong.arffornia.gait.speed *= 1.5;
  assert.ok(!checks(lintWearable(bbmodel)).includes('gait'));
  assert.ok(checks(lintWearable(wrong)).includes('gait'));
});

test('export: a failed GeckoLib export throws and leaves no stale export on disk', () => {
  // Arrange
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wardrobe-')), 'geckolib');
  fs.mkdirSync(dir); fs.writeFileSync(path.join(dir, 'fixture.geo.json'), '{"stale":true}');
  const { json, glowPng } = hat();
  const broken = structuredClone(json); broken.elements[0].type = 'mesh';

  // Act
  const run = () => exportGeckoLib(broken, 'fixture', dir, glowPng, glowPng);

  // Assert
  assert.throws(run, /only cubes export/);
  assert.ok(!fs.existsSync(dir), `stale export left in ${dir}: ${fs.existsSync(dir) ? fs.readdirSync(dir).join(', ') : ''}`);
  fs.rmSync(path.dirname(dir), { recursive: true, force: true });
});
