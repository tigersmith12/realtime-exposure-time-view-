import { useEffect, useState } from 'react';
import {createRoot} from 'react-dom/client';
import {detectors, HISTORY, initialize, targets, tick} from './observation/session';
import { PairedViewport } from './components/PairedViewport';
import './style.css';

function App(){
 const [target,setTarget]=useState(0),[detector,setDetector]=useState(0),[live,setLive]=useState(true);
 const [session,setSession]=useState(()=>initialize(0,0));
 useEffect(()=>{if(!live)return;const id=setInterval(()=>setSession(s=>tick(s,target,detector)),1000);return()=>clearInterval(id);},[live,target,detector]);
 const total=session.frames.reduce((sum,b)=>sum+b.length,0);
 const rate=session.frames.at(-1)?.length??0;
 const low=session.elapsed-session.frames.length;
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
 <div className="grid"><PairedViewport key={`${target}:${detector}`} session={session} detector={detector} />
 <aside><section className="panel telemetry"><div className="eyebrow">02 / TELEMETRY</div><h2>Light curve</h2><p>Baseline photon arrivals · last 60 s · before masks and dynamic effects</p><svg viewBox="0 0 300 90" role="img" aria-label="Recent photon arrival rates"><defs><linearGradient id="fade" x2="0" y2="1"><stop stopColor="#aa91ff" stopOpacity=".35"/><stop offset="1" stopColor="#aa91ff" stopOpacity="0"/></linearGradient></defs>{[10,35,60,85].map(y=><path key={y} d={`M0 ${y}H300`} stroke="#222943"/>)}<polygon points={`0,85 ${line} 300,85`} fill="url(#fade)"/><polyline points={line} fill="none" stroke="#b39aff" strokeWidth="1.7"/></svg><div className="axis"><span>{session.elapsed-series.length}s</span><span>{session.elapsed}s</span></div></section>
 <section className="panel telemetry"><div className="eyebrow">03 / INTEGRATION</div><h2>Retained session metadata</h2><dl><div><dt>EXPTIME</dt><dd>{session.frames.length.toFixed(2)} s</dd></div><div><dt>Window start</dt><dd>{low.toFixed(2)} s</dd></div><div><dt>Window end</dt><dd>{session.elapsed.toFixed(2)} s</dd></div><div><dt>Active events</dt><dd>{fmt(total)}</dd></div></dl><p>Before masks and dynamic effects · rolling buffer up to {HISTORY} s</p></section></aside></div>
 <footer>NEBULA LAB <span>SIMULATED OBSERVATION · NOT CALIBRATED DATA</span></footer></main></>;
}
createRoot(document.getElementById('root')!).render(<App/>);
