import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectExposure } from '../src/observation/exposure';
import { accumulate } from '../src/observation/session';
import { summarizeExposure } from '../src/observation/telemetry';

const session = { elapsed: 2, frames: [[.1, .2], [1.05, 1.1, 1.25, 1.5, 1.95]].map(times => times.map((t, i) => ({ t, x: 0, y: 0, band: i % 2 ? 5.3 : .3 }))) };
test('masked telemetry matches map counts and uses effective duration', () => {
  const exposure = selectExposure(session, { start: 1, end: 2 }, [{ start: 1.5, end: 1.75 }]);
  const result = summarizeExposure(exposure, 0);
  assert.equal(result.events, accumulate(exposure.frames)[0]);
  assert.equal(result.bins.reduce((sum, n) => sum + n, 0), 4);
  assert.equal(result.bins[0], 3);
  assert.equal(result.bins[11], 1);
  assert.equal(result.shotNoise, 2);
  assert.equal(result.snr, 2);
  assert.equal(result.rate, 4 / .75);
});
test('zero usable time has no rate or SNR, and optical bands use nm', () => {
  const exposure = selectExposure(session, { start: 0, end: 2 }, [{ start: 0, end: 2 }]);
  const result = summarizeExposure(exposure, 1);
  assert.equal(result.rate, null);
  assert.equal(result.snr, null);
  assert.equal(result.events, 0);
  assert.equal(result.band.unit, 'nm');
});
