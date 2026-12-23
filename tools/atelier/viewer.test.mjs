import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFx } from './src/fx.js';
import { movingBones, readEffects } from './src/loaders.js';

const visiblePuffs = (emitter, time, length, loops) => {
  const fx = createFx([{ kind: 'smoke', at: [0, 0, 0], count: 6, life: 3, clips: [], ...emitter }]);
  fx.update('clip', time, length, loops);
  return fx.group.children.filter((puff) => puff.visible).length;
};

test('smoke that starts late is absent from the first frame of a clip played once', () => {
  assert.equal(visiblePuffs({ when: [[0.8, 8]] }, 0, 8, false), 0);
});

test('smoke born at the end of a looping clip is still there on its first frame', () => {
  assert.ok(visiblePuffs({ when: [[0.8, 8]] }, 0, 8, true) > 0);
});

test('a puff born exactly on the edge of its window shows despite rounding', () => {
  assert.equal(visiblePuffs({ count: 5, when: [[1.6, 1.6]] }, 1.6000000000000008, 8, true), 1);
});

test('only bones whose value changes between keyframes move', () => {
  const key = (channel, time, x) => ({ channel, time, data_points: [{ x, y: 0, z: 0 }] });
  const animators = {
    a: { name: 'turns', keyframes: [key('rotation', 0, 0), key('rotation', 1, 90)] },
    b: { name: 'held', keyframes: [key('rotation', 0, 5), key('rotation', 1, '5'), key('position', 0, 2)] },
    c: { name: 'empty', keyframes: [] },
  };

  assert.deepEqual(movingBones({ animators }), ['turns']);
});

test('an effect whose periods are malformed is rejected', () => {
  for (const when of [5, [1, 2], [[1]], [[1, '2']], [[3, 1]], [null]]) assert.throws(() => readEffects([{ kind: 'steam', at: [0, 0, 0], when }]), /when/, JSON.stringify(when));
  for (const when of [undefined, null, [], [[1, 2], [4, 5.5]]]) assert.doesNotThrow(() => readEffects([{ kind: 'steam', at: [0, 0, 0], when }]), JSON.stringify(when));
});

test('an effect without a valid position is rejected', () => {
  for (const at of [undefined, [1, 2], [1, null, 3]]) assert.throws(() => readEffects([{ kind: 'steam', at }]), /position/);
});
