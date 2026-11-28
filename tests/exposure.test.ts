import { test } from 'node:test';
import assert from 'node:assert/strict';
import {selectExposure} from '../src/observation/exposure';
const session = {elapsed: 12, frames: [[10,10.2,10.5,10.8,10.99],[11,11.2,11.5]].map(times => times.map(t => ({t,x:0,y:0,band:1})))};
test('10 ms selection includes the start and excludes the end', () => {
  const slice = selectExposure(session,{start:10.99,end:11},[]);
  assert.deepEqual(slice.frames.flat().map(e=>e.t),[10.99]);
  assert.ok(Math.abs(slice.seconds-.01)<1e-10);
});
test('overlapping masks deduct only their clipped union', () => {
  const slice = selectExposure(session,{start:0,end:13},[{start:9,end:10.5},{start:10.2,end:11.2}]);
  assert.ok(Math.abs(slice.seconds-.8)<1e-10);
  assert.deepEqual(slice.frames.flat().map(e=>e.t),[11.2,11.5]);
});
test('fully masked and expired windows are empty', () => {
  for(const slice of [selectExposure(session,{start:10,end:12},[{start:0,end:12}]),selectExposure(session,{start:1,end:2},[])]) {
    assert.equal(slice.seconds,0);
    assert.equal(slice.frames.flat().length,0);
  }
});
