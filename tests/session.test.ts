import {test} from 'node:test';
import assert from 'node:assert/strict';
import {accumulate,frame,HISTORY,initialize,SIZE,tick} from '../src/observation/session';
test('deterministic sorted detector events inside frame bounds',()=>{
 const events=frame(23,0,0);assert.deepEqual(events,frame(23,0,0));assert.notDeepEqual(events,frame(23,1,0));
 assert.ok(events.every((e,i)=>e.t>=23&&e.t<24&&e.x>=0&&e.x<SIZE&&e.y>=0&&e.y<SIZE&&(!i||e.t>=events[i-1].t)));
});
test('rolling history drops oldest second and accumulation preserves counts',()=>{
 const initial=initialize(1,2);assert.equal(initial.elapsed,60);assert.equal(initial.frames.length,60);
 const session=tick({elapsed:HISTORY,frames:Array.from({length:HISTORY},()=>[])},1,2);
 assert.equal(session.frames.length,HISTORY);assert.equal(session.elapsed,HISTORY+1);
 assert.equal(accumulate(session.frames).reduce((a,b)=>a+b,0),session.frames.at(-1)?.length);
});
