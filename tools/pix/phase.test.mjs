import test from 'node:test';
import assert from 'node:assert/strict';
import { gateOf, statusOf, keepPhysics, PASS_SCORE, MAX_LOOPS } from './phase.mjs';

const phase = (errors, reviews = [], build = 'b1') => ({ build, checks: { errors }, reviews });
const review = (score, build = 'b1') => ({ score, pass: score >= PASS_SCORE, build });

test('gateOf: fit and physics gate the blockout, paint the texture phase, motion the rig phase', () => {
  assert.equal(gateOf({ check: 'envelope', msg: '' }), 1);
  assert.equal(gateOf({ check: 'stability', msg: '' }), 1);
  assert.equal(gateOf({ check: 'detail', msg: 'below the benchmark' }), 3);
  assert.equal(gateOf({ check: 'density', msg: '' }), 3);
  assert.equal(gateOf({ check: 'sweep', msg: '' }), 4);
});

test('gateOf: a pet off the ground is shape, a sliding foot is motion', () => {
  assert.equal(gateOf({ check: 'gait', msg: 'foot shin_fl is 0.6 px off the ground in the bind pose' }), 1);
  assert.equal(gateOf({ check: 'gait', msg: 'feet slide on the ground during stance' }), 4);
});

test('gateOf: an unknown check gates from the first phase, so a new rule is never skipped', () => {
  assert.equal(gateOf({ check: 'brand_new_rule', msg: '' }), 1);
});

test('statusOf: an error fails the phase whatever the review says', () => {
  assert.equal(statusOf(phase(1, [review(9)])), 'fail');
});

test('statusOf: a clean build waits for its review, and passes at the pass score', () => {
  assert.equal(statusOf(phase(0)), 'awaiting-review');
  assert.equal(statusOf(phase(0, [review(PASS_SCORE)])), 'pass');
  assert.equal(statusOf(phase(0, [review(PASS_SCORE - 1)])), 'revise');
});

test('statusOf: a review only holds for the build it saw', () => {
  assert.equal(statusOf(phase(0, [review(9, 'old')])), 'awaiting-review');
});

test('statusOf: the phase is blocked after the last allowed loop fails', () => {
  const low = Array.from({ length: MAX_LOOPS }, () => review(PASS_SCORE - 1));
  assert.equal(statusOf(phase(0, low)), 'blocked');
});

test('statusOf: extra loops granted on escalation reopen a blocked phase', () => {
  const low = Array.from({ length: MAX_LOOPS }, () => review(PASS_SCORE - 1, 'old'));
  assert.equal(statusOf({ ...phase(0, low), maxLoops: MAX_LOOPS + 2 }), 'awaiting-review');
});

test('keepPhysics: a worn item moving as one is not reported as coming loose', () => {
  // Arrange
  const hat = ['shell', 'goggles'];
  const findings = [
    { check: 'floating', level: 'error', msg: 'not connected to the ground', parts: hat },
    { check: 'sweep', level: 'error', msg: 'idle: shell, goggles come loose at 0.00 s', parts: [...hat].reverse() },
  ];

  // Act
  const kept = keepPhysics(findings, new Set(['sweep']));

  // Assert
  assert.deepEqual(kept, []);
});

test('keepPhysics: a part that leaves the item while animating is still reported', () => {
  // Arrange
  const findings = [
    { check: 'floating', level: 'error', msg: 'not connected to the ground', parts: ['shell', 'goggles'] },
    { check: 'sweep', level: 'error', msg: 'idle: goggles come loose at 1.00 s', parts: ['goggles'] },
  ];

  // Act
  const kept = keepPhysics(findings, new Set(['sweep']));

  // Assert
  assert.equal(kept.length, 1);
});
