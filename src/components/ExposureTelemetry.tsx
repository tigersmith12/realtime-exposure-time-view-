import { useMemo } from 'react';
import type { selectExposure } from '../observation/exposure';
import { summarizeExposure } from '../observation/telemetry';

type Exposure = ReturnType<typeof selectExposure>;
const format = (value: number | null, digits = 2) => value === null ? '—' : value.toLocaleString('en-US', { maximumFractionDigits: digits });

export function ExposureTelemetry({ selected, full, detector }: { selected: Exposure; full: Exposure; detector: number }) {
  const a = useMemo(() => summarizeExposure(selected, detector), [selected, detector]);
  const b = useMemo(() => summarizeExposure(full, detector), [full, detector]);
  const peak = Math.max(1, ...a.bins, ...b.bins);
  const rows = [
    ['Window bounds', `${selected.start.toFixed(2)}–${selected.end.toFixed(2)} s`, `${full.start.toFixed(2)}–${full.end.toFixed(2)} s`],
    ['Effective EXPTIME', `${selected.seconds.toFixed(2)} s`, `${full.seconds.toFixed(2)} s`],
    ['Active events', format(a.events, 0), format(b.events, 0)],
    ['Mean rate (ph/s)', format(a.rate), format(b.rate)],
    ['Shot noise (counts RMS)', format(a.shotNoise), format(b.shotNoise)],
    ['Read noise', 'Not modeled', 'Not modeled'],
    ['Est. shot-noise SNR', format(a.snr), format(b.snr)],
  ];
  return <section className="inspection exposure-telemetry" aria-label="Exposure telemetry">
    <h3>Exposure telemetry</h3>
    <p>Both columns use the entire detector and the same bad-time masks. SNR is a shot-noise-only estimate; it does not subtract background or simulate frame readout.</p>
    <table><thead><tr><th scope="col">Measurement</th><th scope="col">Selected</th><th scope="col">Full</th></tr></thead>
      <tbody>{rows.map(([label, x, y]) => <tr key={label}><th scope="row">{label}</th><td>{x}</td><td>{y}</td></tr>)}</tbody>
    </table>
    <details open><summary>{a.band.label} histogram</summary>
      <p>Events per bin · shared count scale · peak bin: {format(selected.seconds || full.seconds ? Math.max(...a.bins, ...b.bins) : 0, 0)}</p>
      <div className="hist-legend"><span>Selected</span><span>Full</span></div>
      <svg viewBox="0 0 360 105" role="img" aria-label={`${a.band.label} histogram comparing selected and full exposure event counts`}>
        <path d="M0 25H360 M0 60H360 M0 95H360" stroke="#313951" />
        {Array.from(a.bins, (count, i) => {
          const x = i * 30, y = count / peak * 84, z = b.bins[i] / peak * 84;
          return <g key={i}><title>{`${format(a.band.min + (a.band.max - a.band.min) * i / a.bins.length)} ${a.band.unit}: ${count} selected, ${b.bins[i]} full`}</title>
            <rect x={x + 3} y={95 - y} width="11" height={y} fill="#bc9dff" />
            <rect x={x + 15} y={95 - z} width="11" height={z} fill="#70cfe0" /></g>;
        })}
      </svg><div className="axis"><span>{a.band.min} {a.band.unit}</span><span>{a.band.max} {a.band.unit}</span></div>
    </details>
  </section>;
}
