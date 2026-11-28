import type { selectExposure } from './exposure';

type Exposure = ReturnType<typeof selectExposure>;
export const bands = [
  { min: .3, max: 5.3, unit: 'keV', label: 'Photon energy' },
  { min: 650, max: 662, unit: 'nm', label: 'Optical wavelength' },
  { min: 900, max: 1700, unit: 'nm', label: 'Infrared wavelength' },
] as const;

export function summarizeExposure(exposure: Exposure, detector: number) {
  const band = bands[detector];
  const bins = new Uint32Array(12);
  let events = 0;
  for (const batch of exposure.frames) for (const event of batch) {
    events++;
    const index = Math.floor((event.band - band.min) / (band.max - band.min) * bins.length);
    bins[Math.max(0, Math.min(bins.length - 1, index))]++;
  }
  const shotNoise = Math.sqrt(events);
  return {
    events, bins, band, shotNoise,
    rate: exposure.seconds > 0 ? events / exposure.seconds : null,
    snr: exposure.seconds > 0 && events > 0 ? events / shotNoise : null,
  };
}
