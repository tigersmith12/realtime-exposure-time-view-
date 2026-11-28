import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { ExposureTelemetry } from './ExposureTelemetry';
import { accumulate, SIZE, type Session } from '../observation/session';
import { selectExposure, type Interval } from '../observation/exposure';
import { initialView, inspectPixel, pickPixel, position, zoomBy, type Point, type View } from '../observation/viewport';

const palette = [[5,8,19],[17,26,65],[49,45,119],[109,71,168],[196,111,178],[255,194,190],[255,246,223]];

function MapCanvas({ label, counts, peak, mono, stretch, view, pixel, pan, onPick, onMove }: {
  label: string; counts: Uint32Array; peak: number; mono: boolean; stretch: number;
  view: View; pixel: Point; pan: boolean; onPick: (point: Point) => void; onMove: (delta: Point) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const image = useMemo(() => {
    const source = document.createElement('canvas');
    source.width = source.height = SIZE;
    const ctx = source.getContext('2d');
    if (!ctx) return source;
    const data = ctx.createImageData(SIZE, SIZE);
    counts.forEach((count, i) => {
      const value = Math.min(1, count / peak) ** (1 - stretch * .008);
      const p = value * (palette.length - 1);
      const a = palette[Math.floor(p)], b = palette[Math.min(palette.length - 1, Math.ceil(p))];
      for (let k = 0; k < 3; k++) data.data[i * 4 + k] = mono ? value * 255 : a[k] + (b[k] - a[k]) * (p % 1);
      data.data[i * 4 + 3] = 255;
    });
    ctx.putImageData(data, 0, 0);
    return source;
  }, [counts, peak, mono, stretch]);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const span = SIZE / view.zoom;
    ctx.drawImage(image, view.x, view.y, span, span, 0, 0, SIZE, SIZE);
    const x = (pixel.x + .5 - view.x) * view.zoom, y = (pixel.y + .5 - view.y) * view.zoom;
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(x - 4, y - 4, 8, 8);
  }, [image, view, pixel]);
  function inspect(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    onPick(pickPixel(view, { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height }));
  }
  return <canvas ref={canvas} width={SIZE} height={SIZE} role="img" aria-label={label} className={pan ? 'pan-canvas' : ''}
    onPointerDown={e => {
      if (!pan || !e.isPrimary || e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }}
    onPointerMove={e => {
      const previous = drag.current;
      if (!previous || previous.id !== e.pointerId) return;
      const rect = e.currentTarget.getBoundingClientRect(), span = SIZE / view.zoom;
      onMove({ x: (previous.x - e.clientX) * span / rect.width, y: (previous.y - e.clientY) * span / rect.height });
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }}
    onPointerUp={e => { if (e.isPrimary && e.button === 0 && !pan) inspect(e); }}
    onLostPointerCapture={() => { drag.current = null; }} />;
}

export function PairedViewport({ session, detector }: { session: Session; detector: number }) {
  const [mono, setMono] = useState(false), [stretch, setStretch] = useState(65);
  const [view, setView] = useState(initialView), [pan, setPan] = useState(false);
  const [pixel, setPixel] = useState<Point>({ x: 120, y: 120 });
  const [active, setActive] = useState<'short' | 'full'>('short');
  const [duration, setDuration] = useState('10');
  const [cumulative, setCumulative] = useState(false);
  const [playhead, setPlayhead] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [masks, setMasks] = useState<Interval[]>([]);
  const [maskStart, setMaskStart] = useState(''), [maskEnd, setMaskEnd] = useState('');
  const [error, setError] = useState('');
  const origin = session.elapsed - session.frames.length;
  const end = Math.max(origin, Math.min(session.elapsed, playhead ?? session.elapsed));
  const width = Math.max(.01, Math.min(300, Number(duration) || .01));
  const start = cumulative ? origin : Math.max(origin, end - width);
  const atEdge = end >= session.elapsed;
  useEffect(() => {
    if (!playing) return;
    if (atEdge) { setPlaying(false); return; }
    const timer = setInterval(() => setPlayhead(t => (t ?? 0) + 1), 1000);
    return () => clearInterval(timer);
  }, [playing, atEdge]);
  const short = useMemo(() => selectExposure(session, { start, end }, masks), [session, start, end, masks]);
  const full = useMemo(() => selectExposure(session, { start: origin, end: session.elapsed }, masks), [session, origin, masks]);
  const shortCounts = useMemo(() => accumulate(short.frames), [short]);
  const fullCounts = useMemo(() => accumulate(full.frames), [full]);
  const peak = useMemo(() => fullCounts.reduce((max, count) => Math.max(max, count), 1), [fullCounts]);
  const shortPixel = useMemo(() => inspectPixel(short.frames, pixel, short.seconds), [short, pixel]);
  const fullPixel = useMemo(() => inspectPixel(full.frames, pixel, full.seconds), [full, pixel]);
  const maps = [
    { id: 'short', title: 'Selected exposure', exposure: short, counts: shortCounts, reading: shortPixel },
    { id: 'full', title: 'Full integration', exposure: full, counts: fullCounts, reading: fullPixel },
  ];
  function addMask() {
    const a = Number(maskStart), b = Number(maskEnd);
    if (!maskStart || !maskEnd || !Number.isFinite(a) || !Number.isFinite(b) || a < origin || b > session.elapsed || b <= a) {
      setError('Enter a start and a later end within retained history.'); return;
    }
    if (masks.length >= 100) { setError('Remove a mask before adding another (100 maximum).'); return; }
    setMasks([...masks, { start: a, end: b }]); setError(''); setMaskStart(''); setMaskEnd('');
  }
  return <section className="panel view" aria-label="Exposure comparison">
    <div className="panelhead"><div><div className="eyebrow">01 / DETECTOR VIEW</div><h2>Exposure comparison</h2></div>
      <button onClick={() => setMono(!mono)} aria-pressed={mono}>{mono ? 'Grayscale' : 'False color'}</button></div>
    <div className="map-controls">
      <button aria-label="Zoom out" disabled={view.zoom === 1} onClick={() => setView(v => zoomBy(v, 1 / 2))}>−</button>
      <button aria-label="Zoom in" disabled={view.zoom === 8} onClick={() => setView(v => zoomBy(v, 2))}>+</button>
      <button onClick={() => setView(initialView)}>Reset view</button>
      <button onClick={() => setPan(!pan)} aria-pressed={pan}>{pan ? 'Mode: Pan' : 'Mode: Inspect'}</button>
    </div>
    <div className="map-switch" role="group" aria-label="Visible map">
      <button aria-pressed={active === 'short'} onClick={() => setActive('short')}>Selected exposure</button>
      <button aria-pressed={active === 'full'} onClick={() => setActive('full')}>Full integration</button>
    </div>
    <div className="maps">{maps.map(m => <section key={m.id} className={`map ${active === m.id ? 'active-map' : ''}`}>
      <h3>{m.title}</h3><div className="stage"><MapCanvas label={`${m.title} photon count map`} counts={m.counts} peak={peak} mono={mono} stretch={stretch} view={view} pixel={pixel} pan={pan} onPick={setPixel}
        onMove={delta => setView(v => position({ ...v, x: v.x + delta.x, y: v.y + delta.y }))} /></div>
      <p className="map-bounds">{m.exposure.start.toFixed(2)}–{m.exposure.end.toFixed(2)} s · EXPTIME {m.exposure.seconds.toFixed(2)} s</p>
    </section>)}</div>
    <div className="viewfoot"><label>Stretch <input aria-label="Display stretch" type="range" min="0" max="100" value={stretch} onChange={e => setStretch(+e.target.value)} /></label><span>{view.zoom}× · shared count scale</span></div>
    <section className="inspection timeline" aria-label="Exposure timeline">
      <h3>Exposure timeline</h3><p>{playhead === null ? 'Following live edge' : playing ? 'Replaying retained data' : 'Scrubbing retained data'} · {end.toFixed(2)} s</p>
      <div className="timeline-track" aria-hidden="true">{masks.map((m, i) => {
        const a = Math.max(origin, m.start), b = Math.min(session.elapsed, m.end);
        return b > a && <span key={i} style={{ left: `${100 * (a - origin) / session.frames.length}%`, width: `${100 * (b - a) / session.frames.length}%` }} />;
      })}</div>
      <input aria-label="Window end time" type="range" min={origin} max={session.elapsed} step="0.01" value={end} onChange={e => { setPlaying(false); setPlayhead(+e.target.value); }} />
      <div className="axis"><span>{origin} s</span><span>{session.elapsed} s</span></div>
      <div className="coordinates">
        <button disabled={!playing && end >= session.elapsed} onClick={() => { setPlayhead(end); setPlaying(!playing); }}>{playing ? 'Pause replay' : 'Play replay'}</button>
        <button onClick={() => { setPlaying(false); setPlayhead(null); }}>Follow live edge</button>
        <label>Window (s) <input type="number" min="0.01" max="300" step="0.01" value={duration} disabled={cumulative} onChange={e => setDuration(e.target.value)} onBlur={() => setDuration(String(width))} /></label>
        <label><input type="checkbox" checked={cumulative} onChange={e => setCumulative(e.target.checked)} /> Cumulative to playhead</label>
      </div>
      {!cumulative && <label>Exposure duration <input aria-label="Exposure duration slider" type="range" min="0" max={Math.log10(30000)} step="0.001" value={Math.log10(width / .01)} onChange={e => setDuration(String(Math.round(10 ** (+e.target.value)) / 100))} /></label>}
      <details><summary>Bad-time masks ({masks.length})</summary>
        <div className="coordinates"><label>Start (s) <input type="number" step="0.01" value={maskStart} onChange={e => setMaskStart(e.target.value)} /></label>
        <label>End (s) <input type="number" step="0.01" value={maskEnd} onChange={e => setMaskEnd(e.target.value)} /></label><button onClick={addMask}>Add mask</button></div>
        {error && <p role="alert">{error}</p>}
        {masks.map((m, i) => <div className="coordinates" key={i}><span>{m.start}–{m.end} s {m.end <= origin ? '(expired)' : ''}</span><button onClick={() => setMasks(masks.filter((_, j) => i !== j))}>Remove mask {i + 1}</button></div>)}
      </details>
    </section>
    <ExposureTelemetry selected={short} full={full} detector={detector} />
    <div className="inspection"><h3>Pixel inspection</h3><p>Tap a map in Inspect mode or enter detector coordinates.</p>
      <div className="coordinates">{(['x', 'y'] as const).map(key => <label key={key}>{key.toUpperCase()} <input type="number" min="0" max={SIZE - 1} value={pixel[key]} onChange={e => setPixel(p => ({ ...p, [key]: Math.max(0, Math.min(SIZE - 1, Math.trunc(+e.target.value))) }))} /></label>)}</div>
      <div className="readings">{maps.map(m => <div key={m.id}><strong>{m.title}</strong><p>{m.reading.count} photons · {m.reading.rate?.toFixed(3) ?? '—'} ph/s</p>
        <details><summary>Arrival timestamps</summary><p>{m.reading.times.length ? `${m.reading.times.map(t => t.toFixed(4)).join(', ')} s` : 'No arrivals at this pixel.'}</p></details></div>)}</div>
    </div>
  </section>;
}
