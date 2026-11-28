export const SIZE = 240;
export const HISTORY = 300;
export const targets = ['Orion Nebula · M42', 'Crab Nebula · M1', 'Carina Nebula'] as const;
export const detectors = ['X-ray photon events', 'Narrowband optical', 'Infrared'] as const;
export type Event = {t:number; x:number; y:number; band:number};
export function frame(second:number, target:number, detector:number):Event[] {
  let seed = (12345 + second * 104729 + target * 997 + detector * 307) >>> 0;
  const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296;
  const normal = () => Math.sqrt(-2*Math.log(1-random()))*Math.cos(2*Math.PI*random());
  const count = Math.round((1100+detector*260)*(1+.13*Math.sin(second*.31)+.08*normal()+ (second%47===23?.75:0)));
  return Array.from({length: count}, () => {
    const t = second+random(), u=random(), a=random()*Math.PI*2, r=random();
    let x:number, y:number;
    if(u<.14){x=random()*SIZE;y=random()*SIZE;}
    else if(u<.4){x=117+normal()*17;y=115+normal()*12;}
    else {
      const theta=a+1.8*r, radius=20+72*r+5*Math.sin(7*a);
      x=120+radius*Math.cos(theta)*(target===1?.72:1.1)+normal()*5;
      y=120+radius*Math.sin(theta)*(.56+target*.15)-.33*(x-120)+normal()*5;
    }
    return {t,x:Math.max(0,Math.min(SIZE-1,Math.floor(x))),y:Math.max(0,Math.min(SIZE-1,Math.floor(y))),band:detector===0?.3+random()*5:detector===1?650+random()*12:900+random()*800};
  }).sort((a,b)=>a.t-b.t);
}
export type Session = {elapsed:number; frames:Event[][]};
export function initialize(target:number,detector:number):Session {
  return {elapsed:60,frames:Array.from({length:60},(_,i)=>frame(i,target,detector))};
}
export function tick(session:Session,target:number,detector:number):Session {
  return {elapsed:session.elapsed+1,frames:[...session.frames.slice(1-HISTORY),frame(session.elapsed,target,detector)]};
}
export function accumulate(frames:Event[][]){
  const counts=new Uint32Array(SIZE*SIZE);
  for(const batch of frames) for(const e of batch) counts[e.y*SIZE+e.x]++;
  return counts;
}
