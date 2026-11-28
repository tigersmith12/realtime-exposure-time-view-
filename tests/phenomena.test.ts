import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dynamicFrame, firstSaturation, phenomenonMarkers, residual, WELL_DEPTH } from '../src/observation/phenomena';
import { accumulate, frame } from '../src/observation/session';
const off = { flare: false, streak: false, jitter: false };

test('scheduled transients add deterministic arrivals only at their marked seconds', () => {
  const options = { ...off, flare: true, streak: true };
  assert.deepEqual(phenomenonMarkers(0, 60, options), [{ time: 16, label: 'Satellite streak' }, { time: 23, label: 'Stellar flare' }, { time: 57, label: 'Satellite streak' }]);
  for (const [second, extra] of [[16, 475], [22, 0], [23, 550], [24, 0]]) {
    const base = frame(second, 0, 0);
    const events = dynamicFrame(base, second, 0, options);
    assert.equal(events.length - dynamicFrame(base, second, 0, off).length, extra);
    assert.deepEqual(events, dynamicFrame(base, second, 0, options));
    assert.ok(events.every((e, i) => e.t >= second && e.t < second + 1 && (!i || e.t >= events[i - 1].t)));
  }
});

test('binary resolves before cumulative well clipping; jitter conserves counts', () => {
  const frames = Array.from({ length: 60 }, (_, s) => dynamicFrame([], s, 0, off));
  const short = accumulate(frames.slice(0, 1));
  assert.equal(firstSaturation(frames.slice(0, 1), WELL_DEPTH), null);
  assert.ok(short[114 * 240 + 116] > short[114 * 240 + 118]);
  assert.ok(short[114 * 240 + 120] > short[114 * 240 + 118]);
  assert.ok(firstSaturation(frames, WELL_DEPTH)! > 1);
  const jittered = dynamicFrame([], 0, 0, { ...off, jitter: true });
  assert.equal(jittered.length, frames[0].length);
  assert.notDeepEqual(jittered, frames[0]);
});

test('residual is signed, rate-normalized, and uses the clipped display without mutating counts', () => {
  const short = new Uint32Array([10, 0]), full = new Uint32Array([160, 40]);
  assert.deepEqual([...residual(short, 1, full, 20, 120)], [4, -2]);
  assert.deepEqual([...residual(short, 1, full, 20, Infinity)], [2, -2]);
  assert.deepEqual([...residual(short, 0, full, 20, 120)], [0, 0]);
  assert.deepEqual([...full], [160, 40]);
});
