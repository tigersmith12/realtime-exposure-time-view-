import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accumulate, SIZE } from '../src/observation/session';
import { initialView, inspectPixel, pickPixel, position, zoomBy } from '../src/observation/viewport';

test('zoom anchors the center and panning clamps to the detector', () => {
  const view = zoomBy(initialView, 2);
  assert.deepEqual(pickPixel(view, { x: .5, y: .5 }), { x: 120, y: 120 });
  const panned = position({ ...view, x: 300, y: -10 });
  assert.deepEqual(pickPixel(panned, { x: 1, y: 0 }), { x: SIZE - 1, y: 0 });
});

test('pixel inspection agrees with accumulation and uses exposure seconds', () => {
  const frames = [[{ x: 2, y: 3, t: .1, band: 1 }], [{ x: 2, y: 3, t: 1.9, band: 1 }, { x: 3, y: 2, t: 1.95, band: 1 }], []];
  const pixel = { x: 2, y: 3 };
  const read = inspectPixel(frames, pixel);
  assert.equal(read.count, accumulate(frames)[pixel.y * SIZE + pixel.x]);
  assert.deepEqual(read.times, [.1, 1.9]);
  assert.equal(read.rate, 2 / 3);
  assert.equal(inspectPixel([], pixel).rate, null);
});
