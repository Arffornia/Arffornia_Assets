import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { presentCatalogue } from './build.mjs';
import { readEffects } from './src/loaders.js';

const catalogue = JSON.parse(readFileSync(new URL('catalogue.json', import.meta.url), 'utf8'));
const path = (file) => new URL(`models/${file}`, import.meta.url);

test('every machine uses a known family and status and has at least one model file', () => {
  for (const model of catalogue.models) {
    assert.ok(catalogue.families.some((f) => f.id === model.family), `${model.id}: family`);
    assert.ok(catalogue.statuses.some((s) => s.id === model.status), `${model.id}: status`);
    for (const { id, status } of model.versions) assert.ok(!status || catalogue.statuses.some((s) => s.id === status), `${model.id} ${id}: status`);
    assert.ok(model.versions.some((v) => existsSync(path(v.file))), `${model.id}: file`);
  }
});

test('every animation has a French name', () => {
  for (const { file } of catalogue.models.flatMap((m) => m.versions).filter((v) => existsSync(path(v.file)))) {
    for (const { name } of JSON.parse(readFileSync(path(file), 'utf8')).animations) assert.ok(catalogue.clips[name], `${file}: ${name}`);
  }
});

test('the animations asked of multiblocks from tier 2 have a French name', () => {
  for (const name of ['packaged', 'deploy']) assert.ok(catalogue.clips[name], name);
});

test('every effect names animations that exist in its file', () => {
  for (const { file } of catalogue.models.flatMap((m) => m.versions).filter((v) => existsSync(path(v.file)))) {
    const { animations, arffornia } = JSON.parse(readFileSync(path(file), 'utf8'));
    for (const { clips } of readEffects(arffornia?.fx)) for (const clip of clips) assert.ok(animations.some((a) => a.name === clip), `${file}: effect on ${clip}`);
  }
});

test('moments match the steps and stay inside the working cycle', () => {
  for (const model of catalogue.models) for (const { moments, file } of model.versions.filter((v) => v.moments && existsSync(path(v.file)))) {
    assert.equal(moments.length, model.steps.length, file);
    const { length } = JSON.parse(readFileSync(path(file), 'utf8')).animations.find((a) => a.name === 'working');
    assert.ok(moments.every((at, i) => at > (moments[i - 1] ?? -1) && at < length), file);
  }
});

test('a version without its file is left out, and so is a machine without any version', () => {
  const { catalogue: result, missing } = presentCatalogue({ models: [{ id: 'a', versions: [{ file: '1' }, { file: '2' }] }, { id: 'b', versions: [{ file: '3' }] }] }, (file) => file === '1');
  assert.deepEqual(result.models, [{ id: 'a', versions: [{ file: '1' }] }]);
  assert.deepEqual(missing, ['2', '3']);
});
