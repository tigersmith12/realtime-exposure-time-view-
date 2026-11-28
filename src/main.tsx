import { useEffect, useMemo, useRef, useState } from 'react';
import {createRoot} from 'react-dom/client';
import {accumulate, detectors, HISTORY, initialize, SIZE, targets, tick} from './observation/session';
import './style.css';

function App(){
 const [target,setTarget]=useState(0),[detector,setDetector]=useState(0),[live,setLive]=useState(true);
 const [session,setSession]=useState(()=>initialize(0,0));
 const [mono,setMono]=useState(false),[stretch,setStretch]=useState(65);
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{if(!live)return;const id=setInterval(()=>setSession(s=>tick(s,target,detector)),1000);return()=>clearInterval(id);},[live,target,detector]);
 const counts=useMemo(()=>accumulate(session.frames),[session.frames]);
 const total=session.frames.reduce((sum,b)=>sum+b.length,0);
 const rate=session.frames.at(-1)?.length??0;
 const low=session.elapsed-session.frames.length;
 useEffect(()=>{
  const ctx=canvas.current?.getContext('2d');if(!ctx)return;
  const image=ctx.createImageData(SIZE,SIZE);
  const peak=Math.max(1,...counts);
  const stops=[[5,8,19],[17,26,65],[49,45,119],[109,71,168],[196,111,178],[255,194,190],[255,246,223]];
  counts.forEach((count,i)=>{
   const value=(count/peak)**(1-stretch*.008), p=value*(stops.length-1), a=stops[Math.floor(p)], b=stops[Math.min(stops.length-1,Math.floor(p)+1)];
   for(let k=0;k<3;k++) image.data[i*4+k]=mono?value*255:a[k]+(b[k]-a[k])*(p%1);
   image.data[i*4+3]=255;
  });ctx.putImageData(image,0,0);
 },[counts,mono,stretch]);
 const series=session.frames.slice(-60).map(b=>b.length), hi=Math.max(1,...series)*1.1;
 const line=series.map((n,i)=>`${i*300/Math.max(1,series.length-1)},${85-n*75/hi}`).join(' ');
 const fmt=(n:number)=>n.toLocaleString('en-US');
 const clock=[Math.floor(session.elapsed/3600),Math.floor(session.elapsed/60)%60,session.elapsed%60].map(v=>String(v).padStart(2,'0')).join(':');
 return <><header><div className="brand"><span className="logo">✦</span><div>NEBULA<span className="accent"> LAB</span><small>OBSERVATION WORKSPACE</small></div></div><span className="badge">◈ SYNTHETIC DATA</span></header>
 <main><div className="intro"><div className="eyebrow">/ OBSERVATORY / SESSION 01</div><h1>Observation workspace</h1><p>Explore a simulated, time-resolved nebula observation.</p></div>
 <section className="session panel" aria-label="Session controls">
 <label>TARGET<select value={target} onChange={e=>{const n=+e.target.value;setTarget(n);setSession(initialize(n,detector));}}>{targets.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>
 <label>DETECTOR MODE<select value={detector} onChange={e=>{const n=+e.target.value;setDetector(n);setSession(initialize(target,n));}}>{detectors.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>
 <div className="metric"><small>ARRIVAL RATE</small><strong>{fmt(live?rate:0)} <em>ph/s</em></strong></div><div className="metric"><small>ELAPSED</small><strong>{clock}</strong></div>
 <button className={live?'live':''} onClick={()=>setLive(!live)} aria-pressed={live}>{live?'● Live · Pause':'▶ Resume stream'}</button></section>
 <div className="grid"><section className="panel view"><div className="panelhead"><div><div className="eyebrow">01 / DETECTOR VIEW</div><h2>Photon accumulation</h2></div><button onClick={()=>setMono(!mono)} aria-pressed={mono}>{mono?'Grayscale':'False color'}</button></div>
 <div className="stage"><canvas width={SIZE} height={SIZE} ref={canvas} role="img" aria-label={`Synthetic photon accumulation map for ${targets[target]}`}/><span className="overlay">{SIZE} × {SIZE} PX</span><span className="cross">+</span></div>
 <div className="viewfoot"><label>Stretch <input aria-label="Display stretch" type="range" min="0" max="100" value={stretch} onChange={e=>setStretch(+e.target.value)}/></label><span>{low}s – {session.elapsed}s</span></div></section>
 <aside><section className="panel telemetry"><div className="eyebrow">02 / TELEMETRY</div><h2>Light curve</h2><p>Photon arrivals · last 60 s</p><svg viewBox="0 0 300 90" role="img" aria-label="Recent photon arrival rates"><defs><linearGradient id="fade" x2="0" y2="1"><stop stopColor="#aa91ff" stopOpacity=".35"/><stop offset="1" stopColor="#aa91ff" stopOpacity="0"/></linearGradient></defs>{[10,35,60,85].map(y=><path key={y} d={`M0 ${y}H300`} stroke="#222943"/>)}<polygon points={`0,85 ${line} 300,85`} fill="url(#fade)"/><polyline points={line} fill="none" stroke="#b39aff" strokeWidth="1.7"/></svg><div className="axis"><span>{session.elapsed-series.length}s</span><span>{session.elapsed}s</span></div></section>
 <section className="panel telemetry"><div className="eyebrow">03 / INTEGRATION</div><h2>Observation metadata</h2><dl><div><dt>EXPTIME</dt><dd>{session.frames.length.toFixed(2)} s</dd></div><div><dt>Window start</dt><dd>{low.toFixed(2)} s</dd></div><div><dt>Window end</dt><dd>{session.elapsed.toFixed(2)} s</dd></div><div><dt>Active events</dt><dd>{fmt(total)}</dd></div></dl><p>Rolling buffer · up to {HISTORY} s</p></section></aside></div>
 <footer>NEBULA LAB <span>SIMULATED OBSERVATION · NOT CALIBRATED DATA</span></footer></main></>;
}
createRoot(document.getElementById('root')!).render(<App/>);
