// node --test tools/pix/visibility.test.mjs   (the process-visibility decision, on synthetic renders)
import test from 'node:test';
import assert from 'node:assert/strict';
import { erode, groupStats, processGroups, checkVisibility, RULES } from './visibility.mjs';

const W = 120, H = 120;
// a clay render (uniform shade, with rectangles drawn at other shades) and its mark render (rectangles in magenta)
function scene(rects) {
  const clay = new Uint8Array(W * H * 4).fill(180), mark = new Uint8Array(W * H * 4).fill(180);
  for (const { x, y, w, h, shade, marked = true } of rects) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    const k = (j * W + i) * 4;
    clay[k] = clay[k + 1] = clay[k + 2] = shade;
    if (marked) { mark[k] = 255; mark[k + 1] = 0; mark[k + 2] = 255; } else mark[k] = mark[k + 1] = mark[k + 2] = 180;
  }
  return groupStats(mark, clay, W, H, RULES);
}

test('process: a rail 2 px wide does not read, however long (space elevator loop 4)', () => {
  const s = scene([{ x: 50, y: 5, w: 2, h: 110, shade: 90 }]);

  assert.equal(s.pass, false);
});

test('process: a climber 10 x 10 px does not read: too small to recognise on the sheet (loop 4: 97 px core)', () => {
  const s = scene([{ x: 40, y: 40, w: 10, h: 10, shade: 90 }]);

  assert.equal(s.pass, false);
});

test('process: a part flush with clay of the same shade does not read, even when big', () => {
  const s = scene([{ x: 30, y: 30, w: 30, h: 30, shade: 182 }]);

  assert.equal(s.pass, false);
});

test('process: a rail 4 px wide standing out from its background reads', () => {
  const s = scene([{ x: 50, y: 5, w: 4, h: 110, shade: 110 }]);

  assert.equal(s.pass, true);
});

test('process: a part hidden behind another (not marked where covered) counts only what is visible', () => {
  const s = scene([{ x: 30, y: 30, w: 20, h: 20, shade: 90 }, { x: 30, y: 30, w: 20, h: 17, shade: 140, marked: false }]);

  assert.equal(s.pass, false);
});

test('process: groups come from meta.process globs', () => {
  const [g] = processGroups({ process: [{ name: 'rails', parts: ['rail_south*'] }] });

  assert.equal(g.parts[0].test('rail_south_r#3') && !g.parts[0].test('rail_east#1'), true);
});

// a fake renderer: clay is flat grey; a marked render paints, in magenta, the parts the scene says are visible
// from that yaw (name -> [x, y, w, h] in tile px), with a darker shade under them in clay
function fakeRenderer(scene) {
  const N = RULES.tilePx, calls = [];
  return {
    calls,
    async render(o) {
      calls.push(o);
      const buf = new Uint8Array(N * N * 4).fill(180);
      for (const [name, [x, y, w, h]] of Object.entries(scene[o.yaw] || {})) {
        if (o.mark && !o.mark.includes(name)) continue;
        for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
          const k = (j * N + i) * 4;
          if (o.mark) { buf[k] = 255; buf[k + 1] = 0; buf[k + 2] = 255; } else buf[k] = buf[k + 1] = buf[k + 2] = 90;
        }
      }
      return buf;
    },
    async close() {},
  };
}
const bb = (names, process) => ({ elements: names.map((name) => ({ name })), arffornia: { process } });

test('process gate: a part seen well from one concept view passes, a part hidden in every view fails', async () => {
  const model = bb(['rail_south#1', 'pod#1', 'mast#1'], [{ name: 'rails', parts: ['rail_south*'] }, { name: 'capsule', parts: ['pod#*'] }]);
  const r = fakeRenderer({ 38: { 'rail_south#1': [200, 20, 5, 300] }, 218: {} });

  const { findings } = await checkVisibility(model, { views: [[38, 24], [218, 24]], renderer: r });

  assert.deepEqual(findings.map((f) => f.parts[0]), ['capsule']);
});

test('process gate: each group marks exactly the elements its globs match, with AO and bloom off', async () => {
  const model = bb(['rail_south#1', 'rail_south_r#1', 'rail_east#1'], [{ name: 'rails', parts: ['rail_south*'] }]);
  const r = fakeRenderer({});

  await checkVisibility(model, { views: [[38, 24]], renderer: r });

  assert.deepEqual(r.calls.filter((o) => o.mark).map((o) => [o.mark, o.ao, o.bloom]), [[['rail_south#1', 'rail_south_r#1'], false, 0]]);
});

test('process gate: a group whose globs match no element is an error, not a silent pass', async () => {
  const model = bb(['mast#1'], [{ name: 'rails', parts: ['rail_south*'] }]);

  const { findings } = await checkVisibility(model, { views: [[38, 24]], renderer: fakeRenderer({}) });

  assert.match(findings[0].msg, /matches no element/);
});

test('erode: a 1 px line disappears, a 5 px block keeps its centre', () => {
  const w = 40, h = 40, mask = new Uint8Array(w * h);
  for (let x = 5; x < 35; x++) mask[10 * w + x] = 1;
  for (let y = 20; y < 25; y++) for (let x = 20; x < 25; x++) mask[y * w + x] = 1;

  const out = erode(mask, w, h, 1);

  assert.deepEqual([...out.keys()].filter((i) => out[i]).map((i) => [i % w, Math.floor(i / w)]), [[21, 21], [22, 21], [23, 21], [21, 22], [22, 22], [23, 22], [21, 23], [22, 23], [23, 23]]);
});
